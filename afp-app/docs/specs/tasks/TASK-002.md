# TASK-002: Nền dữ liệu giả và điểm đổi provider (client API chung, Failure, fixture, ProviderScope)
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none (master plan `_MASTER-PLAN.md` sóng 0; Sang chốt 20/12 làm tuần tự: phiếu sau viết khi phiếu này code xong)
**Dependencies**: none
**Parallel**: yes — §12 rời hoàn toàn mọi task cùng nhóm việc (đã kiểm bằng `task-collision.sh "Nền" TASK-002` ngày 20/12/2026: "không có"; lúc chạy chỉ có TASK-002 trong thư mục phiếu)

## 1. Mục đích & Phạm vi

Dựng phần nền để mọi màn sau lấy dữ liệu qua repository, chạy bằng dữ liệu giả, và khi có backend thì chỉ đổi **một chỗ**: `lib/core/di/data_overrides.dart`. Người dùng không thấy gì khác: giao diện giữ nguyên.

**In-scope:**
- Thêm và ghim 6 package đã có tên trong rule 02: `flutter_riverpod`, `dio`, `freezed` + `freezed_annotation`, `json_serializable` + `json_annotation`, `build_runner`, `mocktail`. Ghi license và tình trạng bảo trì vào `.claude/rules/02-tech-stack.md`.
- Client API chung (`dio`): gắn 4 header theo quy ước contract, đọc envelope, đổi mọi lỗi về một kiểu `Failure`. Repository không throw, trả `Result<T>`.
- Bộ đọc fixture JSON có độ trễ giả, công tắc kịch bản giả (bình thường, rỗng, lỗi, mất mạng, hết lượt AI).
- Điểm đổi provider: `fakeOverrides` và `remoteOverrides`; `bootstrap.dart` bọc app hiện có trong `ProviderScope`; `main_dev.dart` chạy bản giả, `main.dart` chạy bản thật.
- 248 test hiện có vẫn xanh, `flutter analyze` sạch, build debug được.

**Out-of-scope:**
- Endpoint nghiệp vụ, repository của feature nào, fixture của domain nào (từ TASK-004 trở đi).
- Đổi UI, chuyển `setState`/`AppScope` sang Riverpod (từng phiếu feature làm).
- `StateView` 4 trạng thái và ARB `vi` (phiếu sau, SCR-EU-S02).
- Lấy và làm mới token thật, lưu token vào `flutter_secure_storage`, tự thử lại sau khi làm mới phiên (R-00.1 phần làm mới) — thuộc phiếu đăng nhập (TASK-011).
- `job_poller.dart` (TASK-007), `go_router`, phát hiện mất mạng bằng `connectivity_plus` (chưa duyệt, TECH-ARCHITECTURE §3.2).

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature / màn | — | Phiếu nền, không có màn. Phục vụ mọi màn có dữ liệu máy chủ (UF-00) |
| PRD NFR | NFR-13 | POST tạo dữ liệu hoặc gọi AI gửi `Idempotency-Key`, thử lại giữ nguyên khoá |
| PRD NFR | NFR-02 | Không ghi log mật khẩu, token, email, vị trí ⇒ không gắn `LogInterceptor` ghi header |
| PRD NFR | NFR-10 | `Failure` tách được 4 nhánh mà `StateView` cần (lỗi có Thử lại, mất mạng) |
| PRD BR | BR-02 | `messageEn` trống thì dùng `messageVi`; không hiện chuỗi trống |
| USERFLOW | UF-00 · R-00.1 | Thử lại giữ đúng `Idempotency-Key` (phần tự làm mới phiên để TASK-011) |
| Kiến trúc | TECH-ARCHITECTURE v0.3 §3.1 | Riverpod · dio (4 interceptor header) · freezed + json_serializable · mocktail |
| Contract | `docs/rd-spec/api-contracts/README.md` v0.1-draft §1.1, §1.3, §1.6 | Envelope, header, mã lỗi chung, mock `Bearer mock:<tên>` |
| Contract | `docs/rd-spec/api-contracts/account.md` v0.1-draft §1.2, §3.6, §4, §5 | Bảng header, ví dụ `fieldErrors`, mã `AUTH_*`/`COMMON_*`, token giả `mock:user-a` |
| Contract | `docs/rd-spec/api-contracts/plan.md` §4 | Mã `PLANNER_QUOTA_EXCEEDED` cho kịch bản "hết lượt AI" |
| ADR | không căn cứ (Sang chốt 20/12) | Journal `2026-12-20-master-plan-ui-mock.md` |
| Design | n/a | Không có màn |
| Rule | 02 (stack, dependency), 03 (luật lớp, seam), 04 (lỗi về `Failure`, Idempotency), 00 §C (ghim version + license) | |
| Nguồn ghim | repo `travel-connect` commit `9c3e46d` | |

## 3. Yêu cầu chức năng

- **FR-T002-1 — Ghim package.** `pubspec.yaml` thêm đúng 6 package (8 tên) ở §5, ghim phiên bản cụ thể (không dùng `^`), `pubspec.lock` cập nhật. `.claude/rules/02-tech-stack.md`: điền cột Pin và License của các dòng `flutter_riverpod`, `dio`, `freezed`/`json_serializable` (+ `build_runner`), `mocktail` trong bảng "Dependency đã duyệt", kèm một câu tình trạng bảo trì. Không thêm package nào khác (hard rule #5). Sinh UUIDv7 tự viết, không thêm package `uuid`.
- **FR-T002-2 — Client API và 4 header.** `ApiClient` bọc `dio`, `baseUrl` lấy từ `--dart-define=API_BASE_URL`. Interceptor gắn cho mọi request:
  - `Authorization: Bearer <token>` khi `AccessTokenSource` trả token; trả `null` thì không gắn.
  - `X-Correlation-Id`: UUIDv7 mới cho mỗi request.
  - `Accept-Language: vi`.
  - `Idempotency-Key`: UUIDv7 cho mọi `POST`; nếu request đã có key (caller truyền vào, hoặc gửi lại cùng `RequestOptions`) thì **giữ nguyên, không sinh key mới**. `ApiClient.post` nhận tham số `idempotencyKey` tuỳ chọn để repository thử lại với cùng key.
  - Không gắn `LogInterceptor`, không in header hay body ra log (NFR-02).
- **FR-T002-3 — Envelope, Failure, Result.** `ApiClient` trả `Future<Result<T>>`, không throw qua lớp. `{success:true,data}` ⇒ `Ok(parse(data))`. Lỗi đổi về `sealed class Failure` theo bảng §7: `offline` · `network` · `api(code, messageVi, messageEn, fieldErrors)` · `server(code?, messageVi?)` · `unauthenticated(code, messageVi)`. `Failure` có `displayMessage`: `messageVi` nếu khác rỗng, không thì `messageEn` nếu khác rỗng, không thì `null` (BR-02; `null` để màn tự hiện câu chung). Field lạ trong envelope bỏ qua (rule 04). DTO lỗi (`ApiErrorDto`, `FieldErrorDto`) viết bằng `freezed` + `json_serializable`.
- **FR-T002-4 — Fixture và kịch bản giả.** `FixtureLoader.load(String path)` đọc `assets/fixtures/<path>.json` qua `AssetBundle` được tiêm vào, trả `Object?` đã `jsonDecode`, chờ độ trễ giả (`Duration`, mặc định 400 ms ở bản dev, test truyền `Duration.zero`). `MockScenario` (enum `normal`, `empty`, `error`, `offline`, `quotaExceeded`) giữ trong `mockScenarioProvider` (Notifier, đổi được lúc chạy). Hàm `scenarioFailure(MockScenario)` trả `Failure?` dùng chung cho mọi repository giả: `error` ⇒ `server(COMMON_INTERNAL_ERROR, "Có lỗi xảy ra, vui lòng thử lại.")`, `offline` ⇒ `offline`, `quotaExceeded` ⇒ `api(PLANNER_QUOTA_EXCEEDED, "Hết lượt lên lịch hôm nay.", "You have used all planning requests for today.")`, `normal`/`empty` ⇒ `null` (`empty` để repository tự trả danh sách rỗng).
- **FR-T002-5 — Điểm đổi provider và khởi động.** `lib/core/di/data_overrides.dart` là nơi duy nhất khai `fakeOverrides` và `remoteOverrides` (`List<Override>`). Provider nền (`accessTokenSourceProvider`, `fixtureLoaderProvider`, `apiClientProvider`) mặc định `throw UnimplementedError` để quên override là lỗi ngay. `fakeOverrides`: token giả `mock:user-a` (account.md §5), `FixtureLoader(rootBundle, 400 ms)`. `remoteOverrides`: token `null` kèm comment `// chưa có backend: TASK-011 thay bằng token Firebase`, `ApiClient` thật. `bootstrap(List<Override> overrides)` chạy `runApp(ProviderScope(overrides: overrides, child: const TravelConnectApp()))`. `main.dart` gọi `bootstrap(remoteOverrides)`, `main_dev.dart` gọi `bootstrap(fakeOverrides)`. `TravelConnectApp` không đổi chữ ký.
- **FR-T002-6 — Giữ nguyên hiện trạng.** 248 test hiện có xanh mà **không sửa giá trị kỳ vọng** (hard rule #3). `flutter analyze` không có cảnh báo mới (file sinh `*.g.dart`, `*.freezed.dart` loại khỏi phân tích). `flutter build apk --flavor dev --debug` thành công. File sinh bởi `build_runner` được commit vì lệnh CI ở rule 05 không chạy `build_runner`.

## 4. Giao diện & Trạng thái

n/a — phiếu không có màn, không đổi widget nào. Bốn trạng thái (đang tải · rỗng · lỗi · mất mạng) chưa hiện ở đây; phiếu này chỉ cung cấp `Failure` để `StateView` (SCR-EU-S02, phiếu sau) phân nhánh: `offline` ⇒ mất mạng; `network`, `server`, `api` ⇒ lỗi có Thử lại; `unauthenticated` ⇒ RD-71f (phiếu đăng nhập).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint nghiệp vụ nào. Phần trích contract chỉ là khung chung mà client phải đọc đúng.

**Header gửi đi** (README §1.1, account.md §1.2):

| Header | Khi nào | Giá trị |
|---|---|---|
| `Authorization` | Khi `AccessTokenSource.token()` khác `null` | `Bearer <token>`; bản giả `Bearer mock:user-a` |
| `X-Correlation-Id` | Mọi request | UUIDv7 mới, sinh ở app |
| `Accept-Language` | Mọi request | `vi` (app chỉ có tiếng Việt, OQ-08) |
| `Idempotency-Key` | Mọi `POST` | UUIDv7; thử lại giữ nguyên key (NFR-13) |

**Envelope thành công:** `{ "success": true, "data": <T> }`; danh sách có thêm `pagination {limit, offset, total}` hoặc `page {nextCursor, hasMore}` (README §1.5). Phiếu này chỉ đọc `data`; đọc phân trang để phiếu danh sách đầu tiên (TASK-004).

**Envelope lỗi** (README §1.1, §1.3; account.md §3.6) — DTO trích đúng field:

| Field | Kiểu | Nullable | Ghi chú |
|---|---|---|---|
| `success` | bool | không | `false` |
| `error.code` | String | không | UPPER_SNAKE |
| `error.messageVi` | String | không theo contract; app vẫn chịu `null` | Hiện cho người dùng |
| `error.messageEn` | String | có | BR-02 |
| `error.details.correlationId` | String | có | Không hiện, không log |
| `error.details.fieldErrors[]` | `{field: String, code: String, messageVi: String}` | có (mảng có thể vắng) | `field` là đường dẫn JSON của request |

**Package ghim** (kiểm trên pub.dev ngày 20/12/2026; ràng buộc SDK đều nhận Dart 3.13):

| Package | Loại | Pin | License (theo pub.dev, xác nhận khi ghim) | Bảo trì |
|---|---|---|---|---|
| `flutter_riverpod` | dependency | 3.5.0 | MIT | Nhóm Riverpod, phát hành đều |
| `dio` | dependency | 5.11.1 | MIT | cfug, phát hành đều |
| `freezed_annotation` | dependency | 3.1.0 | MIT | Cùng tác giả Riverpod |
| `json_annotation` | dependency | 4.12.0 | BSD-3-Clause | Nhóm Dart (google.dev) |
| `freezed` | dev | 4.0.3 | MIT | Cùng tác giả Riverpod |
| `json_serializable` | dev | 6.15.2 | BSD-3-Clause | Nhóm Dart (google.dev) |
| `build_runner` | dev | 2.17.2 | BSD-3-Clause | Nhóm Dart (tools.dart.dev) |
| `mocktail` | dev | 1.0.5 | MIT | felangel, ổn định |

**Fixture của phiếu này:** `assets/fixtures/common/error_profile_invalid.json` chép nguyên ví dụ JSON ở account.md §3.6 (dùng để test bộ đọc fixture và bộ đổi envelope lỗi). `pubspec.yaml` khai thêm thư mục asset `assets/fixtures/common/`.

## 5b. Data model & Migration

n/a — không lưu gì trên máy. Mô-đun `core` chỉ có DTO lỗi dùng chung, không có bảng hay CSDL cục bộ (kho lưu trên máy còn chờ duyệt, rule 02).

## 6. Quy tắc nghiệp vụ & Biên

- **Một điểm đổi:** state và UI chỉ biết interface; đổi giả ⇄ thật là sửa danh sách trong `data_overrides.dart`. Không file nào khác được import `fake_*` hay `remote_*` trực tiếp (master plan §2 luật 1).
- **Fixture chỉ cho bản dev:** `main.dart` không đọc `assets/fixtures/` (master plan §2 luật 3). `remoteOverrides` không chứa `FixtureLoader` thật; nếu sau này có domain chưa có backend thì trỏ bản giả kèm `// chưa có backend`.
- **Idempotency-Key:** sinh một lần cho mỗi lần người dùng bấm; repository giữ key khi tự thử lại hoặc khi người dùng bấm Thử lại cho cùng thao tác. `GET`, `PATCH`, `PUT`, `DELETE` không gắn key trong phiếu này (contract chỉ đòi ở POST).
- **Thử lại tự động:** phiếu này không tự thử lại. R-00.1 (tối đa 1 lần sau làm mới phiên) làm ở phiếu đăng nhập, dùng lại cơ chế giữ key ở đây.
- **Không lộ dữ liệu:** không log header, body, token, email; `correlationId` giữ trong `Failure` để gửi kèm góp ý sau này, không in ra.
- **Dữ liệu thiếu:** client không đổi `null` thành `0` hay chuỗi rỗng; mapper của từng feature lo nhãn thiếu (BR-01).
- **UUIDv7:** 48 bit thời gian mili giây + bit phiên bản `7` + variant `10` + phần ngẫu nhiên từ `Random.secure()`; chuỗi dạng `8-4-4-4-12` chữ thường.

## 7. Xử lý lỗi

Bảng đổi lỗi về `Failure` (một chỗ, trong `api_client.dart`). Mã và câu lấy nguyên từ README §1.3 / account.md §4; client không tự đặt mã mới.

| Tình huống | HTTP | `Failure` | Hành vi màn (phiếu sau) |
|---|---|---|---|
| `DioExceptionType.connectionError` hoặc lỗi socket | — | `offline` | Trạng thái mất mạng |
| Hết thời gian kết nối, gửi, nhận | — | `network` | Lỗi có Thử lại |
| `AUTH_TOKEN_MISSING` · `AUTH_TOKEN_INVALID` · `AUTH_TOKEN_EXPIRED` · `AUTH_SESSION_REVOKED` | 401 | `unauthenticated(code, messageVi)` | RD-71f (phiếu đăng nhập) |
| `COMMON_INTERNAL_ERROR` ("Có lỗi xảy ra, vui lòng thử lại.") · `COMMON_SERVICE_UNAVAILABLE` ("Dịch vụ tạm thời gián đoạn, vui lòng thử lại.") hoặc 5xx khác có envelope | 5xx | `server(code, messageVi)` | Lỗi có Thử lại (NFR-10) |
| 5xx, hoặc 4xx, mà body không phải envelope lỗi | 4xx/5xx | `server(code: null, messageVi: null)` | Lỗi có Thử lại, câu chung |
| Mọi 4xx khác có envelope (vd `COMMON_VALIDATION_FAILED`, `COMMON_RATE_LIMITED`, `COMMON_IDEMPOTENCY_IN_PROGRESS`, `ACCOUNT_SUSPENDED`, `*_INVALID` kèm `fieldErrors`) | 4xx | `api(code, messageVi, messageEn, fieldErrors)` | Feature tự xử lý theo `code` (báo tại ô, chờ `Retry-After`…) |
| `success:true` nhưng `parse(data)` ném lỗi | 2xx | `server(code: null, messageVi: null)` | Lỗi có Thử lại |

## 8. NFR liên quan

- **NFR-13:** 100% `POST` qua `ApiClient` có `Idempotency-Key`; gửi lại giữ đúng key (TC-02, TC-03).
- **NFR-02:** không có `LogInterceptor` hay `print`/`debugPrint` header, body trong `lib/core/network/` (reviewer kiểm bằng grep).
- **NFR-10:** `Failure` tách được mất mạng khỏi lỗi khác (TC-05).
- **BR-02:** `displayMessage` không bao giờ là chuỗi rỗng (TC-04).
- **Coverage** (rule 02): file mới trong `lib/core/network`, `lib/core/result`, `lib/core/mock`, `lib/core/di` đạt ≥70% dòng.

## 9. Acceptance Criteria (EARS)

- [ ] **AC-1** — WHEN `ApiClient` gửi bất kỳ request nào THE SYSTEM SHALL gắn `X-Correlation-Id` là một UUIDv7 mới và `Accept-Language: vi`; WHEN `AccessTokenSource` trả token `T` THE SYSTEM SHALL gắn `Authorization: Bearer T`, và WHEN token là `null` THE SYSTEM SHALL không gắn `Authorization`.
- [ ] **AC-2** — WHEN `ApiClient` gửi `POST` không kèm key THE SYSTEM SHALL gắn `Idempotency-Key` là UUIDv7; WHEN `POST` đó được gửi lại với cùng key (truyền `idempotencyKey` hoặc gửi lại cùng `RequestOptions`) THE SYSTEM SHALL giữ nguyên giá trị key, không sinh key mới; WHEN gửi `GET` THE SYSTEM SHALL không gắn `Idempotency-Key`.
- [ ] **AC-3** — WHEN máy chủ trả 422 với envelope lỗi có `code`, `messageVi`, `fieldErrors` THE SYSTEM SHALL trả `Err(Failure.api)` mang đúng `code`, `messageVi` và từng `{field, code, messageVi}` của `fieldErrors`, không throw.
- [ ] **AC-4** — WHEN envelope lỗi có `messageEn = null` và `messageVi` khác rỗng THE SYSTEM SHALL đặt `displayMessage = messageVi`; WHEN cả hai rỗng hoặc `null` THE SYSTEM SHALL đặt `displayMessage = null`, không bao giờ trả chuỗi rỗng.
- [ ] **AC-5** — WHEN request lỗi kiểu `connectionError` THE SYSTEM SHALL trả `Err(Failure.offline)`; WHEN máy chủ trả 401 `AUTH_TOKEN_EXPIRED` THE SYSTEM SHALL trả `Err(Failure.unauthenticated)`; WHEN máy chủ trả 500 không có envelope THE SYSTEM SHALL trả `Err(Failure.server)` với `code = null`.
- [ ] **AC-6** — WHEN `FixtureLoader.load('common/error_profile_invalid')` chạy THE SYSTEM SHALL trả JSON đã giải mã có `error.code = "ACCOUNT_PROFILE_INVALID"` sau đúng độ trễ cấu hình.
- [ ] **AC-7** — WHEN cùng một widget đọc provider nền chạy trong `ProviderScope(overrides: fakeOverrides)` rồi trong `ProviderScope(overrides: remoteOverrides)` THE SYSTEM SHALL dựng được cả hai mà không lỗi, bản giả có token `mock:user-a`, bản thật có token `null`; WHEN đọc provider nền mà không override THE SYSTEM SHALL ném `UnimplementedError`.
- [ ] **AC-8** — WHEN `bootstrap(fakeOverrides)` dựng app với trạng thái đã hướng dẫn và đã đăng nhập THE SYSTEM SHALL hiện Trang chủ y như trước (chữ `L10n.homeQuestion`), và WHEN chạy toàn bộ suite THE SYSTEM SHALL giữ 248 test cũ xanh mà không sửa giá trị kỳ vọng.

## 10. Test Cases (≥3)

Dùng `flutter_test` + `mocktail`; giả `HttpClientAdapter` của dio (adapter tự viết trong file test) để trả response và ghi lại `RequestOptions` đã gửi. Không gọi mạng thật.

- [ ] **TC-01** (AC-1) `api_interceptors_test.dart`: `GET /x` với token `mock:user-a` ⇒ header có `Authorization = "Bearer mock:user-a"`, `Accept-Language = "vi"`, `X-Correlation-Id` khớp regex UUIDv7 `^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`; hai request liên tiếp có `X-Correlation-Id` khác nhau; token `null` ⇒ không có `Authorization`.
- [ ] **TC-02** (AC-2) `api_interceptors_test.dart`: `POST /x` không key ⇒ có `Idempotency-Key` khớp regex UUIDv7; `GET /x` ⇒ không có `Idempotency-Key`.
- [ ] **TC-03** (AC-2) `api_interceptors_test.dart`: adapter trả 503 lần đầu; repository gọi lại `post('/x', idempotencyKey: k)` với `k` lấy từ lần đầu ⇒ hai request ghi lại có cùng `Idempotency-Key = k`; gửi lại cùng `RequestOptions` bằng `dio.fetch` ⇒ key không đổi.
- [ ] **TC-04** (AC-3, AC-4) `api_client_failure_test.dart`: adapter trả 422 với body đúng ví dụ account.md §3.6 nhưng `messageEn = null` ⇒ `Err(Failure.api)`, `code = "ACCOUNT_PROFILE_INVALID"`, `displayMessage = "Hồ sơ có trường chưa hợp lệ."`, `fieldErrors.length = 2`, phần tử 0 là `{field: "age", code: "ACCOUNT_PROFILE_AGE_OUT_OF_RANGE", messageVi: "Tuổi không hợp lệ."}`. Biến thể `messageVi = ""`, `messageEn = null` ⇒ `displayMessage = null`.
- [ ] **TC-05** (AC-5) `api_client_failure_test.dart`: adapter ném `DioException(type: connectionError)` ⇒ `Failure.offline`; 401 `AUTH_TOKEN_EXPIRED` ⇒ `Failure.unauthenticated` với `code = "AUTH_TOKEN_EXPIRED"`; 500 body `"<html>"` ⇒ `Failure.server` với `code = null`; `receiveTimeout` ⇒ `Failure.network`; 200 `{success:true,data:{"a":1}}` với `parse` đọc `a` ⇒ `Ok(1)`, có thêm field lạ `"b"` vẫn `Ok(1)`.
- [ ] **TC-06** (AC-6) `fixture_loader_test.dart`: `FixtureLoader(rootBundle, Duration.zero).load('common/error_profile_invalid')` ⇒ `error.code = "ACCOUNT_PROFILE_INVALID"`; với độ trễ 400 ms và `fakeAsync`, chưa xong trước 400 ms, xong sau 400 ms; đường dẫn không có ⇒ ném lỗi đọc asset (lỗi lập trình, không phải `Failure`). `scenarioFailure` trả đúng bảng FR-T002-4 cho 5 giá trị enum.
- [ ] **TC-07** (AC-7) `data_overrides_test.dart`: một `Consumer` hiện `ref.watch(accessTokenSourceProvider)` token ⇒ dưới `fakeOverrides` hiện `mock:user-a`, dưới `remoteOverrides` hiện chuỗi rỗng cho `null`; `ProviderContainer()` không override đọc `apiClientProvider` ⇒ `UnimplementedError`.
- [ ] **TC-08** (AC-8) `data_overrides_test.dart`: dựng `ProviderScope(overrides: fakeOverrides, child: TravelConnectApp(launch: LaunchStore(onboarded: true, signedIn: true)))` ⇒ thấy `L10n.homeQuestion`. Chạy `flutter test --coverage && bash scripts/ci/check-coverage.sh` ⇒ toàn bộ xanh (248 cũ + mới); `flutter analyze` sạch; `flutter build apk --flavor dev --debug` thành công.

**Map TEST_PLAN:** không căn cứ TEST_PLAN của travel-spec (Sang chốt 20/12); phiếu nền, không có SP-* tương ứng.
**Eval AI:** n/a — phiếu không gọi AI.

## 11. Giả định & Câu hỏi mở

- 🟡 **A1 — `flutter run` mặc định chạy bản thật.** Rule 05 ghi `flutter run` (flavor `dev`) nhưng master plan chốt `main.dart` = bản thật, `main_dev.dart` = bản giả. Ở phiếu này `remoteOverrides` chưa có repository nào nên hai bản chạy y hệt. Đề xuất: từ phiếu feature đầu tiên chạy dev bằng `flutter run -t lib/main_dev.dart`, và Mobile TL thêm dòng này vào rule 05. Không quyết thì: chặn phiếu sau ở chỗ dev mở app thấy dữ liệu giả. **Sang chốt 20/12: chạy dev bằng `flutter run -t lib/main_dev.dart`.** Dòng này thêm vào `.claude/rules/05-commands.md` bằng một commit `docs(rules)` riêng, ngoài §12 (§12 đã đủ 24 file).
- 🟡 **A2 — `API_BASE_URL` chưa có giá trị.** Contract không ghi địa chỉ máy chủ theo flavor. Phiếu này đọc `String.fromEnvironment('API_BASE_URL')`, để trống được vì chưa gọi API. Cần Sang cho URL staging/prod khi viết phiếu `remote_*` đầu tiên.
- 🟡 **A3 — Thời gian chờ của dio.** Nguồn im lặng. Đặt tạm kết nối 15 giây, nhận 30 giây (suy luận, chưa đo), khai một chỗ trong `api_client.dart`.
- 🟡 **A4 — Ghim chưa thử giải cùng nhau.** Bản ở §5 là bản mới nhất trên pub.dev ngày 20/12/2026, ràng buộc SDK đều nhận Dart 3.13; chưa chạy `flutter pub get` với cả bộ. Nếu `freezed`/`json_serializable`/`build_runner` vênh phiên bản `analyzer`: hạ xuống bộ mới nhất giải được, ghi số thật vào rule 02 và journal. License ở §5 lấy theo pub.dev; người làm xác nhận lại khi ghim (rule 00 §C).
- 🟡 **A5 — Commit file sinh.** `*.freezed.dart`, `*.g.dart` được commit vì CI (rule 05) chỉ chạy `flutter pub get --enforce-lockfile` rồi `flutter test`, không chạy `build_runner`. Nếu Mobile TL muốn CI tự sinh thì phải thêm bước vào `.github/workflows/` (ngoài phiếu này).
- 🟡 **A6 — Huỷ request.** `DioExceptionType.cancel` chưa có nhánh trong `Failure` (master plan liệt kê 5 nhánh). Phiếu này đổi nó về `network`; TASK-007 (huỷ lượt lên lịch) quyết có thêm nhánh `cancelled` hay không.
- 🟡 **A7 — Token giả.** Bản giả dùng `mock:user-a` theo account.md §5. Kịch bản phiên hết hạn (`mock:expired`) để phiếu đăng nhập.
- 🔴 **Q1 — Cổng ADR treo.** Theo journal 20/12, cổng "ADR `Accepted`" treo và nguồn đối chiếu contract đổi sang `docs/rd-spec/api-contracts/` (bản nháp). Contract nháp đổi thì chỉ sửa DTO lỗi và bảng §7 của phiếu này.

## 12. Files to Create/Modify

- pubspec.yaml — sửa
- pubspec.lock — sửa
- analysis_options.yaml — sửa
- lib/main.dart — sửa
- lib/main_dev.dart — tạo mới
- lib/bootstrap.dart — tạo mới
- lib/core/di/data_overrides.dart — tạo mới
- lib/core/network/api_client.dart — tạo mới
- lib/core/network/api_interceptors.dart — tạo mới
- lib/core/network/api_envelope.dart — tạo mới
- lib/core/network/api_envelope.freezed.dart — tạo mới (sinh bởi build_runner)
- lib/core/network/api_envelope.g.dart — tạo mới (sinh bởi build_runner)
- lib/core/network/uuid_v7.dart — tạo mới
- lib/core/result/failure.dart — tạo mới
- lib/core/result/result.dart — tạo mới
- lib/core/mock/fixture_loader.dart — tạo mới
- lib/core/mock/mock_scenario.dart — tạo mới
- assets/fixtures/common/error_profile_invalid.json — tạo mới
- test/core/network/api_interceptors_test.dart — tạo mới
- test/core/network/api_client_failure_test.dart — tạo mới
- test/core/mock/fixture_loader_test.dart — tạo mới
- test/core/di/data_overrides_test.dart — tạo mới
- .claude/rules/02-tech-stack.md — sửa
- docs/progress/journal/2026-12-20-task-002-nen-du-lieu-gia.md — tạo mới (đổi ngày theo ngày làm)
