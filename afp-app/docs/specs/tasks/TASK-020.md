# TASK-020: RD-31 — Danh mục điểm đến đọc từ backend staging

**Complexity**: S · **Nhóm việc**: Must còn lại · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-020-tao-sua-chuyen (1/3) — TASK-020 danh mục điểm đến → TASK-025 tạo chuyến (`POST /trip/trips`) → TASK-026 sửa chuyến (`PATCH /trip/trips/{id}`)
**Dependencies**: TASK-019 (file, đã xong) — cùng sửa `lib/core/di/data_overrides.dart` · TASK-016 (file) — cùng thêm một override vào `lib/core/di/data_overrides.dart`; phiếu nào làm sau thì rebase, không chạy song song · TASK-025, TASK-026 (blocks) — hai phiếu sau cần `Destination.id` và danh mục của phiếu này để gửi `destinationIds` · `trip-api.md` v0.2 (contract, đã ký; staging có route, gọi không token trả 401) — test repository dựng `ApiClient` giả như `remote_trip_manage_repository_test.dart`
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Must còn lại" TASK-020` (22/12) ra: `lib/core/di/data_overrides.dart` trùng TASK-016 (chưa làm; mỗi phiếu thêm một override, làm tuần tự để khỏi xung đột), TASK-004, TASK-019 (đã xong) · `test/trip_create_widget_test.dart` trùng TASK-004 (đã xong) · `test/core/di/data_overrides_test.dart` trùng TASK-019 (đã xong). Không trùng TASK-012, TASK-015, TASK-018
**Trạng thái**: Nháp. Task-review lần 1 (22/12): NEEDS-FIX 3 điểm (truy vết theo PRD v0.8, `_bare` bỏ dấu câu, kiểu lỗi TC-05), đã sửa. Sang chốt 22/12: điểm đến lấy hết từ `GET /trip/destinations`; tách 3 phiếu trong chain (ledger `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md`).

## 1. Mục đích & Phạm vi

Màn Chọn điểm đến của RD-31 đang đọc danh sách 17 nơi viết sẵn trong app (`DestinationCatalog.all`). Contract chỉ cho chọn các nơi ở `GET /trip/destinations` (6 nơi lúc ra mắt, dữ liệu nạp dần theo R-11.1). Phiếu này đổi màn Chọn điểm đến sang đọc danh mục từ staging ở cả hai bản (`main.dart`, `main_dev.dart`), và gắn `id` máy chủ vào mỗi điểm đến người dùng chọn để TASK-025, TASK-026 gửi `destinationIds`.

**Trong phạm vi:** client, DTO, repository danh mục; thêm `id`, `code` vào `Destination`; màn Chọn điểm đến đủ 4 trạng thái; tìm không dấu trên danh mục máy chủ; nối ở `data_overrides.dart`.

**Ngoài phạm vi:**
- Tạo chuyến, nút "Lên lịch với AI", "Lưu, lên lịch sau", phương tiện chọn một (TASK-025).
- Sửa chuyến, mở RD-31 từ RD-11 bằng `id`, `409` (TASK-026).
- Thời gian di chuyển và thứ tự AI đề xuất từ `GET /routing/destination-order` (kế hoạch 21/12 mục B.9). Phiếu này không sửa màn Thứ tự điểm đến.
- Nhận ra tên nơi trong câu kể ở Trang chủ (`TripDraft.fromPrompt`, RD-01): vẫn dùng danh sách trong app. Xem §11 Q2.
- `DestinationCatalog.find` và `coverFor`, đang dùng ở hồ sơ (`me_screen.dart`) và ảnh thẻ: giữ nguyên.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-AI-17 (F-17, nguồn RD-31, `PRD.md:324`): AC-AI-17.1 (chọn tối đa 5 điểm đến); phụ thuộc E-06 (danh sách nơi). R-11.1 (dữ liệu nạp dần, `PRD.md:880`). Các AC còn lại của FR-AI-17 (17.2 → 17.9) thuộc TASK-025, TASK-026 |
| Feature gốc | F-GD1-10 AC-F10.6 (chỉ chọn trong danh mục), F-GD1-34 AC-F34.2 (6 điểm đến) — theo `trip-api.md` §1 |
| NFR | rule 04 (4 trạng thái, nhãn dữ liệu thiếu, không log token) |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md` mục "Chọn điểm đến", bảng "Dữ liệu hiển thị" dòng "Danh sách nơi chọn được", "Ghi chú" dòng 1; export `rd-31-thong-tin-chuyen.png` khung RD-31c |
| Contract | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.2 §2.1, §3.1; mã chung `account-api.md` §4.1; `registry.md` dòng GET destinations |
| Kiến trúc | TASK-002 (`ApiClient`, `Result`, `Failure`), TASK-019 (khuôn `remote_*` + một dòng `data_overrides.dart`), rule 03 (dùng chung qua `core/shared`, luật lớp) |
| Ledger | `docs/progress/journal/2026-12-21-ke-hoach-noi-backend.md` mục A.2; `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` |
| Chain | TASK-020: danh mục, `Destination.id`. TASK-025: `POST`, nút AI gọi POST rồi chạy màn giả, phương tiện chọn một. TASK-026: `GET /trips/{id}` lấy `version`, `PATCH`, `409`, hộp "Bỏ phương án" |

## 3. Yêu cầu chức năng

- **FR-T020-1 — Client và DTO.** Thêm `DestinationApi` (paths gom ở `DestinationApiPaths`) gọi `GET /api/app/v1/trip/destinations?limit&offset`, đọc envelope đầy đủ để lấy `pagination`. DTO `freezed` `DestinationDto`: `id`, `code`, `name`, `timezone` (§3.1). Field lạ bỏ qua. `code` đọc như chuỗi, không ép vào enum 6 giá trị: danh mục sẽ thêm nơi (R-11.1), app không dùng `code` cho logic.
- **FR-T020-2 — Repository.** `DestinationCatalogRepository.fetchAll()` → `Result<List<Destination>>`. `RemoteDestinationCatalogRepository` gọi theo trang `limit=50`, tăng `offset` tới khi đủ `pagination.total`; giữ đúng thứ tự máy chủ trả. Gặp `total` đổi giữa hai trang, `offset` không khớp hoặc trùng `id` thì trả `Err(ServerFailure)` (cùng luật `loadTrips` của TASK-019). Mọi lỗi về `Failure` qua `ApiClient`, không throw.
- **FR-T020-3 — Model.** `Destination` (`lib/core/models/models.dart`) thêm `id` và `code`, cả hai `String?`, mặc định `null`. Bằng nhau: khi cả hai có `id` thì so `id`; còn lại so `name` như hiện nay. Mapper `DestinationDto → Destination`: `id`, `code`, `name` chuyển nguyên; `province = ''` vì contract không có tỉnh thành; `lat`, `lng` = `null`.
- **FR-T020-4 — State và tìm kiếm.** `destinationCatalogProvider` (Riverpod, `FutureProvider.autoDispose`) gọi `fetchAll()`; "Thử lại" là `ref.invalidate`. Thêm `DestinationCatalog.searchIn(List<Destination> list, String query)` dùng chung hàm bỏ dấu `_bare`; `search(query)` giữ hành vi cũ bằng cách gọi `searchIn(all, query)`. `_bare` hiện chỉ bỏ dấu thanh và đổi "đ" thành "d", không bỏ dấu câu, nên "tp hcm" không khớp "TP.HCM". Sửa `_bare`: sau khi bỏ dấu, thay mọi ký tự không phải chữ hoặc số bằng khoảng trắng rồi gộp khoảng trắng liền nhau. Áp cho cả từ khoá lẫn tên nơi. Kỳ vọng cũ của `search` ở `test/core_logic_test.dart` giữ nguyên.
- **FR-T020-5 — Màn Chọn điểm đến.** `WhereScreen` đọc `destinationCatalogProvider` qua `AsyncStateView` (đủ 4 trạng thái ở §4) và tìm bằng `searchIn` trên danh mục máy chủ. Dòng phụ dưới tên nơi: `province` rỗng thì ẩn (§11 A1). Nơi đã chọn đánh số theo phép so sánh ở FR-T020-3. Giữ nguyên: tối đa 5 nơi (snackbar `L10n.maxDestinations`), dải chip, nút "Xong" hoặc "Chọn {n} nơi", trạng thái "Chưa tìm thấy nơi này". Nơi đã có trong nháp mà không có `id` (đến từ câu kể ở RD-01) vẫn hiện ở dải chip và bỏ chọn được.
- **FR-T020-6 — Nối ở một điểm.** `lib/core/di/data_overrides.dart`: `devOverridesWith` và `remoteOverridesWith` cùng gắn `RemoteDestinationCatalogRepository(api: DestinationApi(ref.watch(apiClientProvider)))` cho `destinationCatalogRepositoryProvider`. Provider nền ném `UnimplementedError` khi chưa override, như các provider khác trong file.

## 4. Giao diện & Trạng thái

Màn: Chọn điểm đến (RD-31c, `rd-31-thong-tin-chuyen.md` + export `rd-31-thong-tin-chuyen.png`, `@states.png`). Không dựng màn mới, không đổi token, không đổi bố cục RD-31. Bốn trạng thái theo MASTER §6 qua `AsyncStateView` (`lib/core/widgets/async_state_view.dart`):

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang gọi `GET /destinations` | Vòng chờ của `AsyncStateView` thay chỗ danh sách; ô tìm và dải chip vẫn hiện | Không |
| Rỗng | `pagination.total = 0` | Mascot + `L10n.noPlace` "Chưa tìm thấy nơi này" | Không |
| Lỗi | 5xx, body lạ, `ServerFailure` | `l.stateErrorMessage` | "Thử lại" gọi lại `GET` |
| Mất mạng | `OfflineFailure` | `l.stateOfflineMessage` | "Thử lại" |
| Tìm không thấy | Có danh mục, `searchIn` ra rỗng | Như hiện nay: mascot, "Chưa tìm thấy nơi này", "Thử tên thành phố hoặc tỉnh gần đó." | Gõ lại |

Lỗi tải danh mục không xoá các nơi đã chọn trong nháp. `401` theo luồng phiên hết hạn đã có (TASK-015).

Ở màn Thông tin chuyến, dòng "Thứ tự điểm đến" hiện "Di chuyển chưa xác định" với điểm đến từ máy chủ, vì chưa có toạ độ (`MockPlanner.rideText(null)` đã trả "chưa xác định"). Đây là nhãn dữ liệu thiếu đúng rule 04, không phải lỗi. Xem §11 A2.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`; `Authorization: Bearer` do interceptor gắn; GET không gửi `Idempotency-Key`.

**`GET /trip/destinations`** (§2.1)

Request (query):

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `limit` | int | optional | 1–50, mặc định 20 | `50` |
| `offset` | int | optional | ≥0, mặc định 0 | `0`, rồi tăng theo trang |

Response `200`: `{ success: true, data: Destination[], pagination: { limit, offset, total } }`

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 (string) | không | `Destination.id`; TASK-025 gửi trong `destinationIds` |
| `code` | string (contract: enum `ha_noi`…`vung_tau`) | không | `Destination.code`, không dùng cho logic |
| `name` | string | không | Tên hiển thị, tìm kiếm |
| `timezone` | IANA string | không | Không đưa vào entity (luôn `Asia/Ho_Chi_Minh`) |
| `pagination.total` | int | không | Điều kiện dừng phân trang |

Lỗi: `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` (contract §2.1) · `422 COMMON_VALIDATION_FAILED` (chỉ khi `limit`, `offset` sai; app luôn gửi đúng).

**Vênh giữa design và contract:** design ghi danh sách nơi có "tỉnh thành"; contract không có field này. Không tự thêm field, không ESCALATION (Sang chốt 21/12 "field thiếu xử lý ở app"); xử lý ở FR-T020-5 và §11 A1.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package, không migration. Danh mục chỉ giữ trong state Riverpod suốt lúc mở màn. `Destination` là model trong bộ nhớ; hai field mới là additive và nullable, chỗ gọi cũ không phải sửa.

## 6. Quy tắc nghiệp vụ & Biên

- **Chỉ chọn trong danh mục** (AC-F10.6): màn Chọn điểm đến chỉ liệt kê nơi từ máy chủ. Nơi không có `id` trong nháp chỉ còn hiện ở dải chip để bỏ chọn.
- **Thứ tự máy chủ:** danh sách hiện đúng thứ tự `GET` trả (contract: "thứ tự cố định"), không tự sắp lại.
- **Phân trang:** danh mục có thể vượt 50 nơi (R-11.1). App gọi đủ các trang rồi mới hiện; dữ liệu không nhất quán giữa các trang thì báo lỗi, có "Thử lại".
- **Tìm không dấu:** "tp hcm" tìm ra "TP.HCM", "vung tau" tìm ra "Vũng Tàu". `_bare` bỏ dấu thanh và dấu câu theo FR-T020-4.
- **So sánh điểm đến:** cùng `id` là cùng nơi dù khác tên hiển thị; thiếu `id` thì so tên như cũ, để nháp từ RD-01 và test cũ không đổi hành vi.
- **Ảnh thẻ:** `DestinationCatalog.coverFor(name)` giữ nguyên. Tên máy chủ không khớp ảnh nào (vd "TP.HCM") thì dùng ô icon ghim như design. Field ảnh chờ CR (BLOCKERS B-06).
- **Đổi tài khoản:** danh mục giống nhau cho mọi tài khoản; provider `autoDispose` nên mở lại màn là gọi lại, không giữ dữ liệu qua phiên.
- **Không log** token, `Authorization` (rule 04).

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (máy chủ) | App hiển thị |
|---|---|---|---|
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | Phiên hết hạn theo luồng TASK-015, không làm màn lỗi riêng |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo `account-api.md` §4.1 | Điều hướng như TASK-012 |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | `stateErrorMessage` + "Thử lại" (app luôn gửi `limit` 1–50) |
| Mất mạng, quá giờ | — | — | `stateOfflineMessage` + "Thử lại" |
| 5xx, body lạ, phân trang không nhất quán | 5xx / — | — | `stateErrorMessage` + "Thử lại"; không lộ body thô |

## 8. NFR liên quan

- Mục tiêu đề xuất, chưa có nguồn PRD: danh mục hiện trong ≤2 giây trên mạng di động bình thường (1 request khi ≤50 nơi). Số đo thật ghi vào journal khi chạy trên máy.
- Rule 04: không log token; 4 trạng thái có test.
- Coverage ≥70% toàn hệ (rule 02); mapper, repository, `searchIn` ≥85% dòng.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN màn Chọn điểm đến mở ở bất kỳ bản nào THE SYSTEM SHALL gọi `GET /trip/destinations` và chỉ liệt kê các nơi máy chủ trả về, đúng thứ tự trả về.
- AC-2: WHILE danh mục đang tải THE SYSTEM SHALL hiện trạng thái đang tải và giữ nguyên các nơi đã chọn trong nháp.
- AC-3: IF gọi danh mục lỗi 5xx hoặc dữ liệu phân trang không nhất quán THEN THE SYSTEM SHALL hiện trạng thái lỗi kèm "Thử lại"; IF mất mạng THEN THE SYSTEM SHALL hiện trạng thái mất mạng kèm "Thử lại".
- AC-4: WHEN người dùng chạm "Thử lại" THE SYSTEM SHALL gọi lại `GET /trip/destinations`.
- AC-5: WHEN `pagination.total` lớn hơn số nơi trang đầu trả về THE SYSTEM SHALL gọi các trang tiếp theo tới khi đủ `total` rồi mới hiện danh sách.
- AC-6: WHEN người dùng gõ từ khoá không dấu THE SYSTEM SHALL lọc danh mục máy chủ theo tên đã bỏ dấu.
- AC-7: WHEN người dùng chọn nơi và chạm "Xong" hoặc "Chọn {n} nơi" THE SYSTEM SHALL trả về danh sách điểm đến theo thứ tự chọn, mỗi điểm đến mang `id` máy chủ.
- AC-8: WHEN nơi không có tỉnh thành THE SYSTEM SHALL ẩn dòng phụ, không hiện chuỗi trống hay chữ bịa.
- AC-9: WHEN điểm đến không có toạ độ THE SYSTEM SHALL hiện thời gian di chuyển là "chưa xác định" ở dòng "Thứ tự điểm đến".
- AC-10: WHEN đã chọn 5 điểm đến và người dùng chọn thêm một nơi từ danh mục máy chủ THE SYSTEM SHALL báo "Chọn tối đa 5 điểm đến." và không thêm (AC-AI-17.1).

## 10. Test Cases

Test mới theo TDD (`test(TASK-020)` đỏ trước `feat(TASK-020)`, trừ khi `00-authority` §B). Giữ nguyên toàn bộ expected của test cũ (hard rule #3). `test/trip_create_widget_test.dart` đang chọn "Huế" từ danh sách trong app: chỉ sửa phần dựng (override `destinationCatalogRepositoryProvider` bằng repository giả trả danh sách có các nơi test đang dùng), không sửa kỳ vọng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Mapper với JSON ví dụ §2.1, thêm một field lạ và một `code` ngoài 6 giá trị | 6 `Destination` đúng `id`, `code`, `name`; `province = ''`; `lat`, `lng` null; field lạ bị bỏ; `code` lạ vẫn đọc được | — |
| TC-02 | `fetchAll` một trang (`total = 6`) | Một request `limit=50&offset=0`; 6 nơi đúng thứ tự | SP-02 |
| TC-03 | `fetchAll` hai trang (`total = 55`: 50 + 5) | Hai request (`offset=0`, `offset=50`); 55 nơi đúng thứ tự | — |
| TC-04 | `fetchAll` khi `total` đổi giữa hai trang · trùng `id` | `Err(ServerFailure)` cả hai | — |
| TC-05 | `fetchAll` lỗi: 401, mất mạng, 500 | `Err(UnauthenticatedFailure)` · `Err(OfflineFailure)` · `Err(ServerFailure)` | — |
| TC-06 | `Destination` so sánh: cùng `id` khác tên · khác `id` cùng tên · một bên thiếu `id` cùng tên | bằng · khác · bằng | — |
| TC-07 | `searchIn` trên danh mục 6 nơi: "tp hcm", "tp.hcm", "vung tau", "", "zzz" | "TP.HCM" · "TP.HCM" · "Vũng Tàu" · đủ 6 nơi · rỗng | — |
| TC-08 | Widget Chọn điểm đến: đang tải, rỗng, lỗi + Thử lại, mất mạng + Thử lại (repository thật dựng bằng `ApiClient` giả) | Đủ 4 trạng thái; "Thử lại" gọi lại `GET` | SP-02 |
| TC-09 | Widget: chọn "Đà Nẵng" rồi "Hội An", chạm "Chọn 2 nơi" | Trả về `[Đà Nẵng, Hội An]` đúng thứ tự, mỗi phần tử có `id` theo §2.1 | SP-02 |
| TC-10 | Widget: danh mục máy chủ, dòng nơi | Không có dòng phụ tỉnh thành; không có chuỗi "Việt Nam" bịa | — |
| TC-11 | Widget: nháp có nơi không `id` ("Huế" từ câu kể) rồi mở Chọn điểm đến | "Huế" hiện ở dải chip, bỏ chọn được; danh sách chỉ có nơi máy chủ | — |
| TC-12 | Widget Thông tin chuyến: chọn 2 nơi từ máy chủ | Dòng "Thứ tự điểm đến" ghi "Di chuyển chưa xác định" | — |
| TC-13 | `data_overrides`: `devOverridesWith` và `remoteOverridesWith` đều resolve `destinationCatalogRepositoryProvider` thành `RemoteDestinationCatalogRepository` | Đúng | — |
| TC-14 | Staging thật (`test/staging/destinations_staging_test.dart`, bỏ qua khi không có `API_BASE_URL`) | Không token → 401; có token (nếu cung cấp) → 200, khớp DTO, `total ≥ 1` | — |
| TC-15 | Test cũ `test/core_logic_test.dart` nhóm `DestinationCatalog` và `test/trip_create_widget_test.dart` | Xanh, kỳ vọng không đổi | — |
| TC-16 | Widget: danh mục máy chủ 6 nơi, chọn 5 rồi chạm nơi thứ 6 | Snackbar "Chọn tối đa 5 điểm đến."; vẫn 5 nơi | SP-02 |

Không có AI, nên không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12, ledger `2026-12-22-task-020-tao-chuyen.md`):**
- Danh sách điểm đến ở RD-31 lấy hết từ `GET /trip/destinations`, bỏ danh sách trong app cho màn này.
- Tách 3 phiếu trong chain `CH-020-tao-sua-chuyen` (TASK-020, TASK-025, TASK-026).
- Mất mạng khi tạo, sửa chuyến: chặn, hiện lỗi, có "Thử lại" (áp ở TASK-025, TASK-026; phiếu này áp cho tải danh mục).

**Giả định cần Sang xác nhận khi duyệt:**
- **A1 (lệch design):** design ghi mỗi dòng nơi có "tỉnh thành (nơi trùng tên tỉnh ghi 'Việt Nam')". Contract không có tỉnh thành. Đề xuất ẩn dòng phụ. Phương án khác: ghi "Việt Nam" cho mọi nơi (đúng nhưng vô ích), hoặc mở CR thêm field (không làm theo quyết định 21/12). Cần commit `design(rd-31)` sửa mô tả nếu chọn ẩn.
- **A2:** điểm đến từ máy chủ không có toạ độ, nên thời gian di chuyển ở RD-31 và màn Thứ tự điểm đến ghi "chưa xác định", tab AI đề xuất rơi vào trạng thái "Chưa đủ dữ liệu để đề xuất" (design đã có trạng thái này). Phương án khác: lấy toạ độ từ `DestinationCatalog.all` theo tên, nhưng như vậy là dùng lại dữ liệu trong app mà Sang đã chốt bỏ. Số liệu thật đến khi nối `GET /routing/destination-order` (kế hoạch mục B.9).

**Còn mở (không chặn phiếu này):**
- **Q1 (shape có token):** đã gọi staging không token: `GET /trip/destinations` trả 401, tức route có. Chưa gọi được với token để so shape thật. TC-14 kiểm khi chạy với token; lệch contract thì dừng, ghi ESCALATION.
- **Q2 (cho TASK-025):** câu kể ở RD-01 (`TripDraft.fromPrompt`) nhận ra tên nơi bằng danh sách trong app, nên tạo ra điểm đến không `id`. TASK-025 phải gán `id` theo tên từ danh mục trước khi `POST`, và chặn nơi không có trong danh mục. Ghi ở phiếu TASK-025.
- **Q3:** `DestinationCatalog.all` còn dùng ở hồ sơ (`me_screen.dart`, thành phố đã đi) và `TripDraft.fromPrompt`. Bỏ hẳn hay giữ cần quyết ở phiếu của RD-36 và RD-01, không thuộc chain này.

## 12. Files to Create/Modify

- `lib/core/models/models.dart` — sửa (`Destination` thêm `id`, `code`, đổi phép so sánh)
- `lib/core/data/destination_catalog.dart` — sửa (thêm `searchIn`)
- `lib/core/shared/destinations/domain/destination_catalog_repository.dart` — tạo mới
- `lib/core/shared/destinations/data/destination_api.dart` — tạo mới
- `lib/core/shared/destinations/data/dto/destination_dto.dart` — tạo mới
- `lib/core/shared/destinations/data/dto/destination_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/core/shared/destinations/data/dto/destination_dto.g.dart` — tạo mới (sinh tự động)
- `lib/core/shared/destinations/data/remote_destination_catalog_repository.dart` — tạo mới
- `lib/core/shared/destinations/state/destination_catalog_provider.dart` — tạo mới
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa (`WhereScreen` đọc provider, 4 trạng thái, ẩn dòng phụ)
- `lib/core/di/data_overrides.dart` — sửa
- `test/core/shared/destinations/remote_destination_catalog_repository_test.dart` — tạo mới
- `test/core/shared/destinations/destination_model_test.dart` — tạo mới
- `test/core/data/destination_catalog_search_test.dart` — tạo mới
- `test/features/trip_create/where_screen_remote_test.dart` — tạo mới
- `test/trip_create_widget_test.dart` — sửa (chỉ phần dựng: override repository danh mục)
- `test/core/di/data_overrides_test.dart` — sửa (thêm case TC-13; giữ kỳ vọng cũ)
- `test/staging/destinations_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` — sửa (ledger khi làm)

Tổng 19 file (2 file sinh tự động, 1 file journal), trong trần 24. Hai file sinh tự động ra từ một lệnh `dart run build_runner build`.
