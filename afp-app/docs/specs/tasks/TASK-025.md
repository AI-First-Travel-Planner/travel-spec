# TASK-025: RD-31 — Tạo chuyến đi qua POST /trip/trips

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-020-tao-sua-chuyen (2/3) — TASK-020 danh mục điểm đến → **TASK-025 tạo chuyến** → TASK-026 sửa chuyến (`PATCH /trip/trips/{id}`)
**Dependencies**: TASK-020 (blocks) — cần `Destination.id`, `destinationCatalogProvider` và `DestinationCatalog.searchIn` để gửi `destinationIds` · TASK-014, TASK-016 (file) — cùng thêm override vào `lib/core/di/data_overrides.dart`, cùng thêm hằng vào `lib/core/l10n/strings.dart` (TASK-016); phiếu nào làm sau thì rebase · TASK-026 (blocks) — phiếu sau dùng lại `TripInputDto`, mapper và bộ gửi của phiếu này · `trip-api.md` v0.2 (contract, đã ký; staging có route, `POST` không token trả 401) — test repository dựng `ApiClient` giả
**Parallel**: no — `task-collision.sh "Must còn lại" TASK-025` (22/12, thư mục phiếu gồm TASK-020 từ nhánh `app/spec/task-020`) ra: `lib/features/trip_create/presentation/trip_info_screen.dart` trùng TASK-020 (blocks, làm trước) · `lib/core/di/data_overrides.dart` trùng TASK-014, TASK-016 (đang làm ở phiên khác), TASK-020, cùng TASK-004, TASK-019 (đã xong) · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016 (mỗi phiếu thêm hằng riêng, rebase là xong) · `test/trip_create_widget_test.dart` trùng TASK-020, TASK-004 · `test/core/di/data_overrides_test.dart` trùng TASK-020, TASK-019. Làm sau TASK-020, không chạy song song với TASK-014, TASK-016
**Trạng thái**: Task-review PASS (22/12). Sang chốt 22/12: nút "Lên lịch với AI" gọi `POST` rồi chạy màn chờ AI giả; phương tiện mỗi nhóm chọn một; mất mạng thì chặn, hiện lỗi, có "Thử lại". Sang duyệt A1 (5 test cũ là Type B), A2, A3 ở §11 (22/12). Đã duyệt, đủ điều kiện `/implement-task` sau TASK-020 (ledger `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md`).

## 1. Mục đích & Phạm vi

RD-31 hiện tạo chuyến trong bộ nhớ máy (`AppState.addTrip`, `id` số nguyên). Chuyến này không lên máy chủ, nên không hiện ở RD-11 (RD-11 đọc staging từ TASK-019). Phiếu này cho hai nút của chuyến mới gọi `POST /trip/trips`:

- **"Lưu, lên lịch sau":** tạo chuyến trên máy chủ, báo "Đã lưu chuyến đi", mở RD-11.
- **"Lên lịch với AI":** tạo chuyến trên máy chủ, rồi mở màn chờ AI giả như hiện nay. Màn chờ không tự tạo chuyến cục bộ nữa. Lượt AI thật đến ở TASK-021.

Kèm theo: phương tiện chọn một trong mỗi nhóm để khớp contract; gán `id` cho điểm đến đến từ câu kể ở RD-01; lỗi theo trường hiện đúng dòng; mất mạng thì chặn và giữ nguyên dữ liệu đã nhập.

**Ngoài phạm vi:**
- Sửa chuyến đã có, `PATCH`, `409`, hộp "Bỏ phương án" (TASK-026). Nút "Lưu thay đổi" của chuyến đã có giữ nguyên hành vi cục bộ tới TASK-026.
- Lượt AI thật, kiểm hạn mức, hỏi số người trước khi lên lịch (RD-31m, AC-AI-16.6, 16.7): TASK-021.
- Dòng "Giờ đi và về" (AC-AI-17.4): màn hiện không có dòng này, nên phiếu gửi `departureTime`, `returnTime` = `null`. Xem §11 Q1.
- Hộp "Bỏ thông tin vừa nhập?" khi quay lại (AC-AI-17.8): chưa có ở màn hiện tại. Xem §11 Q2.
- Tạo chuyến từ câu kể ở Trang chủ (RD-01, `home_screen.dart`): vẫn đi luồng cục bộ cũ.
- Thời gian di chuyển, thứ tự đề xuất (`destination-order`): kế hoạch mục B.9.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-AI-17 (F-17, `PRD.md:324`): AC-AI-17.2 (nhiều nơi hơn số ngày thì không lưu, không lên lịch), AC-AI-17.5 (thiếu điểm đến, ngày hoặc ngân sách thì nút mờ), AC-AI-17.6 (lưu, mở Chuyến đi của tôi, báo "Đã lưu chuyến đi"), AC-AI-17.7 (lên lịch: kiểm lượt đang chạy), AC-AI-17.9 (tuỳ chọn trống lấy theo hồ sơ). AC-AI-16.5 (đang có lượt chạy thì không tạo chuyến). R-04.1, R-04.3 |
| Contract gốc | F-GD1-10 AC-F10.1 → F10.6, F10.8; F-GD1-11 AC-F11.1 → F11.3 (theo `trip-api.md` §2.2) |
| NFR | rule 04: `Idempotency-Key` cho POST, thử lại giữ key; lỗi về `Failure`; không log token |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md`: "Đi vào và đi ra", "Bố cục" (chân màn), tấm "Phương tiện", bảng Trạng thái (dòng "Lưu xong", "Lỗi theo trường", "Đang tải, lỗi, mất mạng", "AI đang lên lịch chuyến khác"), "Dữ liệu hiển thị", "Ghi chú" (phương tiện một giá trị, nhóm giữa các thành phố). Export `rd-31-thong-tin-chuyen.png`, `@states.png`. Màn chờ: `rd-61-ai-dang-len-lich-trinh.md` (chỉ đổi nguồn chuyến, không đổi giao diện) |
| Contract | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.2 §2.2, §3.2, §3.4, §4; `account-api.md` §3.3 (`Interest`, `TransportMode`), §4.1; `registry.md` dòng POST trips |
| Kiến trúc | TASK-002 (`ApiClient.post` bắt buộc `idempotencyKey`, `generateUuidV7()`, `ApiFailure.fieldErrors`), TASK-019 (khuôn `remote_*` + một dòng `data_overrides.dart`), TASK-020 (danh mục điểm đến) |
| Ledger | `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` |
| Chain | TASK-020: danh mục, `Destination.id`. TASK-025: `POST`, hai nút chuyến mới, phương tiện chọn một. TASK-026: mở chuyến đã có bằng `GET /trips/{id}`, `PATCH`, `409` |

## 3. Yêu cầu chức năng

- **FR-T025-1 — Client, DTO, repository.** Thêm `TripCreateApi` (paths gom ở `TripCreateApiPaths`) gọi `POST /api/app/v1/trip/trips` qua `ApiClient.post` với `idempotencyKey` bắt buộc. DTO `freezed`: `TripInputDto` (đủ field §3.2, `toJson` giữ khoá có giá trị `null`) và `TripCreatedDto` (chỉ đọc `id`, `version` của `Trip` §3.4; field khác bỏ qua). `TripCreateRepository.create(TripInput input, {required String idempotencyKey})` → `Result<CreatedTrip>` (`id`, `version`). `RemoteTripCreateRepository` hiện thực; mọi lỗi về `Failure`, `422` giữ `fieldErrors`.
- **FR-T025-2 — Đổi nháp thành `TripInput`.** Hàm thuần `tripInputFromDraft(TripDraft draft, List<Destination> catalog)` → `TripInputResult` (hoặc `TripInput`, hoặc danh sách nơi không có trong danh mục):
  - `destinationIds` theo đúng thứ tự nháp. Nơi có `id` dùng luôn. Nơi chưa có `id` (đến từ câu kể ở RD-01) tìm trong `catalog` theo tên đã bỏ dấu (`_bare` của TASK-020), khớp đúng một nơi thì lấy `id`. Không khớp thì trả về danh sách tên nơi đó, không gửi request.
  - `startDate`, `endDate` dạng `YYYY-MM-DD` theo ngày đã chọn (không đổi múi giờ). `budgetVnd` = `budget`. `travelerCount` = `people` hoặc `null`.
  - `interests`: chỉ số trong `likes` đổi sang `Interest` theo đúng thứ tự `TravelOptions.likes` ↔ `account-api.md` §3.3 (`food`, `nature`, `beach`, `culture_history`, `shopping`, `entertainment`, `photography`, `relaxation`). Không chọn thì `null` (contract cấm mảng rỗng). Không gửi giá trị lấy từ hồ sơ: máy chủ tự dùng hồ sơ khi trống (`trip-api.md` §3.3).
  - `preferredTransport` từ nhóm trong thành phố (`walking`, `motorbike`, `taxi_ride_hailing`, `private_car` theo thứ tự `TravelOptions.moveNear`). `intercityTransport` từ nhóm giữa các thành phố (`plane`, `train`, `coach`, `private_car` theo thứ tự `TravelOptions.moveFar`), chỉ khi có từ 2 điểm đến; dưới 2 nơi thì `null`. Không chọn thì `null`.
  - `departureTime`, `returnTime` = `null` (§1, §11 Q1).
- **FR-T025-3 — Bộ gửi.** `TripSubmitController` (Riverpod, `autoDispose`) giữ trạng thái `idle | submitting | failed(Failure hoặc nơi ngoài danh mục) | created(CreatedTrip)`.
  - Sinh `Idempotency-Key` bằng `generateUuidV7()` ở lần gửi đầu. "Thử lại" sau lỗi giữ nguyên key nếu `TripInput` không đổi. Người dùng sửa form sau khi lỗi thì lần gửi sau dùng key mới.
  - Đang `submitting` thì chạm lần nữa không gửi thêm.
  - Cần danh mục điểm đến cho FR-T025-2: đọc `destinationCatalogProvider`; danh mục lỗi hoặc mất mạng thì báo lỗi như `POST` lỗi, có "Thử lại".
- **FR-T025-4 — "Lưu, lên lịch sau".**
  - Nút chỉ bật khi đủ điểm đến, **đã chọn ngày đi và về**, có ngân sách và không có nhiều nơi hơn số ngày (AC-AI-17.2, 17.5). Bỏ cách tự đoán ngày từ `hintDays` cho chuyến mới.
  - Thành công: snackbar `L10n.tripSaved` "Đã lưu chuyến đi", rồi `Navigator.pushAndRemoveUntil(TripsScreen, (r) => r.isFirst)`. RD-11 mở mới nên đọc lại `GET /trip/trips`, chuyến vừa tạo có nhãn "Chưa có lịch trình". Không gọi `AppState.addTrip`.
  - Lỗi: theo §4 và §7. Dữ liệu đã nhập giữ nguyên.
- **FR-T025-5 — "Lên lịch với AI" của chuyến mới.**
  - Có lượt AI đang chạy (`AppState.isPlanning`): snackbar `L10n.planningOtherTrip` "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé", không gửi `POST` (AC-AI-16.5, 17.7).
  - Không có lượt chạy: gửi `POST` như FR-T025-4. Thành công thì mở `PlanningScreen(draft: …, serverTripId: created.id)`. Lỗi thì ở lại RD-31 như FR-T025-4.
  - `PlanningScreen` thêm tham số `serverTripId` (`String?`). Có `serverTripId` thì lượt giả dùng `AppState.previewTrip(draft)`, **không** gọi `addTrip`; chuyến chỉ có trên máy chủ. Không có `serverTripId` (luồng Trang chủ, mở lại lượt đang chạy) thì giữ nguyên hành vi cũ.
- **FR-T025-6 — Phương tiện chọn một mỗi nhóm.** Tấm "Phương tiện": mỗi nhóm chọn tối đa một mục; chạm mục khác trong cùng nhóm thì thay; chạm lại mục đang chọn thì bỏ. Nhóm "Đi giữa các thành phố" chỉ hiện khi nháp có từ 2 điểm đến. Bớt điểm đến còn 1 nơi thì bỏ lựa chọn của nhóm đó trong nháp. Dòng tóm tắt "Phương tiện" giữ cách gộp tên hiện có (`TravelOptions.moveNames`).

## 4. Giao diện & Trạng thái

Màn: RD-31 Thông tin chuyến, khung RD-31 / RD-31b / RD-31h (`rd-31-thong-tin-chuyen.md` + export). Màn chờ RD-61 không đổi giao diện. Không đổi token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Chưa đủ thông tin | Thiếu điểm đến, ngày hoặc ngân sách; nhiều nơi hơn số ngày | Hai nút mờ (nhiều nơi hơn số ngày thì kèm dòng đỏ đã có) | Điền |
| Đang gửi | `submitting` | Nút vừa chạm hiện vòng chờ (`AppButton(busy: true)`), cả hai nút tắt; form vẫn hiện | Không |
| Lưu xong | `201` từ "Lưu, lên lịch sau" | Snackbar "Đã lưu chuyến đi", mở RD-11 | Không |
| Lên lịch | `201` từ "Lên lịch với AI" | Mở RD-61 (màn chờ giả) | Như hiện nay |
| Lỗi theo trường | `422 TRIP_VALIDATION_FAILED` | `fieldErrors[].messageVi` hiện dưới đúng dòng (bảng ở §6); trường không khớp dòng nào thì gộp vào một banner lỗi trên hộp bắt buộc | Sửa rồi gửi lại |
| Nơi ngoài danh mục | Nơi từ câu kể không khớp danh mục | Banner lỗi dưới dải điểm đến: `L10n.destinationNotSupported(tên)` "{tên} chưa có trong danh sách điểm đến. Bỏ nơi này hoặc chọn nơi khác." | Mở Chọn điểm đến |
| Lỗi | 5xx, body lạ, `COMMON_IDEMPOTENCY_IN_PROGRESS`, danh mục lỗi | `AppBanner(tone: error)` trên chân màn với `l.stateErrorMessage`, `action` là nút "Thử lại" | "Thử lại" gửi lại cùng key |
| Mất mạng | `OfflineFailure` khi gửi hoặc khi tải danh mục | Banner `l.stateOfflineMessage`, nút "Thử lại"; không tạo chuyến, không vào màn chờ | "Thử lại" |
| AI đang chạy chuyến khác | `AppState.isPlanning` | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" | Đợi |

Trạng thái "rỗng" không áp cho màn nhập liệu này; danh sách rỗng của danh mục đã ở TASK-020.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`; `Authorization: Bearer` do interceptor gắn.

**`POST /trip/trips`** (§2.2). Header `Idempotency-Key` bắt buộc (`ApiClient.post`).

Request body `TripInput` (§3.2):

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `destinationIds` | UUIDv7[] | ✔ | 1–5, có thứ tự, ≤ số ngày lịch | `Destination.id` theo thứ tự nháp |
| `startDate` | `YYYY-MM-DD` | ✔ | không trước hôm nay | ngày đi đã chọn |
| `endDate` | `YYYY-MM-DD` | ✔ | ≥ `startDate`, ≤14 ngày lịch | ngày về đã chọn |
| `budgetVnd` | integer | ✔ | > 0 | `budget` |
| `departureTime` | `HH:mm` \| null | — | | `null` |
| `returnTime` | `HH:mm` \| null | — | | `null` |
| `travelerCount` | integer \| null | — | 1–20 | `people` hoặc `null` |
| `interests` | `Interest[]` \| null | — | 1–8, không trùng; rỗng thì gửi `null` | theo FR-T025-2 |
| `preferredTransport` | `TransportMode` \| null | — | một giá trị | nhóm trong thành phố |
| `intercityTransport` | `TransportMode` \| null | — | chỉ `plane`, `train`, `coach`, `private_car` | nhóm giữa các thành phố, khi ≥2 nơi |

Response `201`: `{ success: true, data: Trip }`. App chỉ đọc:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | `serverTripId` cho màn chờ; TASK-021 dùng để tạo lượt AI |
| `version` | integer | không | Giữ trong `CreatedTrip`; TASK-026 đọc lại bằng `GET` |

Lỗi: `422 TRIP_VALIDATION_FAILED` + `details.fieldErrors[]` (`field`, `code`, `messageVi`) · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package (`generateUuidV7()` đã có từ TASK-002). `TripDraft` giữ nguyên field; `Idempotency-Key` chỉ sống trong state của `TripSubmitController` khi đang mở màn.

## 6. Quy tắc nghiệp vụ & Biên

- **Idempotency (R-04, NFR-GD1-06):** cùng key thì máy chủ trả lại chuyến đã tạo, không tạo bản thứ hai. App giữ key cho "Thử lại" khi `TripInput` không đổi, kể cả khi lần trước quá giờ mà máy chủ thực ra đã tạo. Sửa form rồi gửi thì key mới.
- **Chạm hai lần:** chỉ một request.
- **Ngày:** chuyến mới phải chọn ngày đi và về (AC-AI-17.5). Lịch không cho chọn ngày đã qua; nếu qua nửa đêm mà ngày đi thành hôm qua, máy chủ trả `TRIP_START_DATE_IN_PAST` và app hiện ở dòng ngày.
- **Không suy diễn tuỳ chọn:** trường tuỳ chọn trống gửi `null`; nhãn "Theo hồ sơ: …" chỉ là hiển thị (AC-AI-17.9).
- **Map `fieldErrors` → dòng:**

| `field` | Dòng hiện lỗi |
|---|---|
| `destinationIds`, `destinationIds[i]` | Dưới dải điểm đến |
| `startDate`, `endDate` | Dưới dòng "Ngày đi và về" |
| `budgetVnd` | Dưới dòng "Ngân sách cả chuyến" |
| `travelerCount` | Dưới dòng "Số người" |
| `interests` | Dưới dòng "Sở thích" |
| `preferredTransport`, `intercityTransport` | Dưới dòng "Phương tiện" |
| khác | Banner lỗi trên hộp bắt buộc |

  Lỗi của một dòng mất khi người dùng sửa dòng đó.
- **Lượt AI đang chạy:** chặn trước khi gửi `POST`, để không có chuyến "mồ côi" chưa lên lịch.
- **Sau khi lên lịch giả:** chuyến có trên máy chủ với `hasItinerary = false`. Phương án chọn ở màn giả chỉ gắn vào chuyến xem trước trên máy, không lên máy chủ (Sang chốt 22/12); TASK-021 và TASK-022 thay.
- **Đổi tài khoản:** controller `autoDispose`, rời màn là bỏ key và trạng thái.
- **Không log** token, `Authorization`, nội dung body (rule 04).

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract) | App hiển thị |
|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | `fieldErrors[].messageVi` dưới đúng dòng theo §6 |
| `TRIP_START_DATE_IN_PAST` (fieldError) | 422 | Ngày đi không được trước hôm nay. | Dưới dòng ngày |
| `TRIP_END_BEFORE_START` (fieldError) | 422 | Ngày về không được trước ngày đi. | Dưới dòng ngày |
| `TRIP_TOO_MANY_DAYS` (fieldError) | 422 | Chuyến đi tối đa 14 ngày. | Dưới dòng ngày |
| `TRIP_DESTINATION_COUNT_INVALID`, `TRIP_DESTINATION_NOT_SUPPORTED`, `TRIP_DESTINATIONS_EXCEED_DAYS`, `TRIP_DESTINATION_DUPLICATED` (fieldError) | 422 | theo §4 contract | Dưới dải điểm đến |
| `TRIP_BUDGET_NOT_POSITIVE` (fieldError) | 422 | Ngân sách phải lớn hơn 0. | Dưới dòng ngân sách |
| `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` (fieldError) | 422 | Số người từ 1 đến 20. | Dưới dòng số người |
| `TRIP_INTERESTS_EMPTY`, `TRIP_ENUM_INVALID`, `TRIP_FIELD_REQUIRED`, `TRIP_FIELD_FORMAT_INVALID` (fieldError) | 422 | theo §4 contract | Dưới dòng tương ứng `field`; không khớp thì banner |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | theo `account-api.md` §4.1 | Banner `stateErrorMessage` + "Thử lại" (cùng key) |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | theo `account-api.md` §4.1 | Không xảy ra (`ApiClient.post` bắt buộc key); nếu có thì banner `stateErrorMessage` |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | Phiên hết hạn theo luồng TASK-015 |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo `account-api.md` §4.1 | Điều hướng như TASK-012 |
| Mất mạng, quá giờ | — | — | Banner `stateOfflineMessage` + "Thử lại" |
| 5xx, body lạ | 5xx | — | Banner `stateErrorMessage` + "Thử lại"; không lộ body thô |

## 8. NFR liên quan

- Rule 04: POST gửi `Idempotency-Key`, thử lại giữ key; ApiClient thử lại tối đa 1 lần sau refresh token.
- Coverage ≥85% dòng cho luồng tạo chuyến đi (rule 02, DECISIONS 25/10): mapper, bộ gửi, repository.
- Mục tiêu đề xuất, chưa có nguồn PRD: từ lúc chạm nút tới lúc mở RD-11 hoặc RD-61 ≤2 giây trên mạng di động bình thường. Số đo ghi journal.

## 9. Acceptance Criteria (EARS)

- AC-1: WHILE chuyến mới thiếu điểm đến, ngày đi và về hoặc ngân sách, hoặc có nhiều nơi hơn số ngày, THE SYSTEM SHALL tắt cả "Lên lịch với AI" và "Lưu, lên lịch sau".
- AC-2: WHEN người dùng chạm "Lưu, lên lịch sau" với thông tin hợp lệ THE SYSTEM SHALL gửi `POST /trip/trips` kèm `Idempotency-Key`, rồi báo "Đã lưu chuyến đi" và mở Chuyến đi của tôi có chuyến vừa tạo, không tạo chuyến cục bộ.
- AC-3: WHEN người dùng chạm "Lên lịch với AI" và không có lượt AI đang chạy THE SYSTEM SHALL tạo chuyến bằng `POST /trip/trips` trước, rồi mở màn chờ AI mà không tạo chuyến cục bộ.
- AC-4: IF có lượt AI đang chạy WHEN người dùng chạm "Lên lịch với AI" THEN THE SYSTEM SHALL báo "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" và không gửi `POST`.
- AC-5: IF máy chủ trả `422 TRIP_VALIDATION_FAILED` THEN THE SYSTEM SHALL hiện `messageVi` của từng `fieldErrors` dưới đúng dòng và giữ nguyên dữ liệu đã nhập.
- AC-6: IF mất mạng khi gửi THEN THE SYSTEM SHALL hiện trạng thái mất mạng kèm "Thử lại", không tạo chuyến, không mở màn khác, giữ nguyên dữ liệu đã nhập.
- AC-7: WHEN người dùng chạm "Thử lại" mà chưa sửa form THE SYSTEM SHALL gửi lại với cùng `Idempotency-Key`; WHEN người dùng đã sửa form THE SYSTEM SHALL dùng key mới.
- AC-8: WHEN nháp có nơi không có trong danh mục máy chủ THE SYSTEM SHALL báo "{tên} chưa có trong danh sách điểm đến. Bỏ nơi này hoặc chọn nơi khác." và không gửi `POST`.
- AC-9: WHEN người dùng chọn một phương tiện trong một nhóm THE SYSTEM SHALL bỏ lựa chọn cũ của nhóm đó; WHILE nháp có ít hơn 2 điểm đến THE SYSTEM SHALL ẩn nhóm "Đi giữa các thành phố" và gửi `intercityTransport = null`.
- AC-10: WHEN trường tuỳ chọn để trống THE SYSTEM SHALL gửi `null` cho trường đó, không gửi mảng rỗng.

## 10. Test Cases

Test mới theo TDD (`test(TASK-025)` đỏ trước `feat(TASK-025)`, trừ khi `00-authority` §B). Giữ nguyên expected của test cũ, trừ 5 test liệt kê ở §11 A1 và chỉ khi Sang nói rõ là Type B (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Mapper: nháp 2 nơi có `id`, ngày 01–03/12, ngân sách 10.000.000, không tuỳ chọn | `destinationIds` đúng thứ tự; `startDate` "2026-12-01"; `endDate` "2026-12-03"; `budgetVnd` 10000000; `travelerCount`, `interests`, `preferredTransport`, `intercityTransport`, `departureTime`, `returnTime` đều `null` | SP-02 |
| TC-02 | Mapper: nháp có "Đà Nẵng" không `id` (từ câu kể) và danh mục §2.1 | `id` của Đà Nẵng theo `trip-api.md` §2.1 | SP-02 |
| TC-03 | Mapper: nháp có "Huế" không `id`, danh mục 6 nơi | Trả danh sách ["Huế"], không có `TripInput` | — |
| TC-04 | Mapper: `likes` {0, 3}; `near` {1}; `far` {0} với 1 nơi, rồi với 2 nơi | `interests` ["food", "culture_history"]; `preferredTransport` "motorbike"; `intercityTransport` `null` khi 1 nơi, "plane" khi 2 nơi | — |
| TC-05 | `TripInputDto.toJson` khi tuỳ chọn `null` | Có đủ khoá, giá trị `null`; không có mảng rỗng | — |
| TC-06 | `RemoteTripCreateRepository.create`: 201 với body ví dụ §3.4 (có field lạ) | `Ok(CreatedTrip(id, version))`; request có header `Idempotency-Key` đúng giá trị truyền vào | — |
| TC-07 | `create`: 422 với 2 fieldError (`TRIP_START_DATE_IN_PAST`, `TRIP_FIELD_REQUIRED`) · 409 `COMMON_IDEMPOTENCY_IN_PROGRESS` · mất mạng · 500 · 401 | `Err(ApiFailure)` giữ 2 `fieldErrors` · `Err(ApiFailure COMMON_IDEMPOTENCY_IN_PROGRESS)` · `Err(OfflineFailure)` · `Err(ServerFailure)` · `Err(UnauthenticatedFailure)` | — |
| TC-08 | `TripSubmitController`: lỗi mạng rồi "Thử lại" không sửa form · sửa ngân sách rồi gửi | Hai request cùng key · request sau có key khác | — |
| TC-09 | `TripSubmitController`: gọi gửi hai lần liền khi đang `submitting` | Một request | — |
| TC-10 | Widget RD-31: chọn 2 nơi, ngày, ngân sách → "Lưu, lên lịch sau" (repository thật với `ApiClient` giả trả 201) | Một `POST`; snackbar "Đã lưu chuyến đi"; RD-11 hiện; `AppState.trips` rỗng | SP-02 |
| TC-11 | Widget RD-31: như TC-10 nhưng "Lên lịch với AI" | `POST` trước, sau đó màn `L10n.planning` hiện; `AppState.trips` rỗng; `PlanningScreen.serverTripId` = `id` trả về | SP-02 |
| TC-12 | Widget RD-31: `AppState.running` khác `null` → "Lên lịch với AI" | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé"; không có `POST` | — |
| TC-13 | Widget RD-31: 422 `TRIP_BUDGET_NOT_POSITIVE` ở `budgetVnd` và `TRIP_TOO_MANY_DAYS` ở `endDate` | Hai dòng lỗi dưới "Ngân sách cả chuyến" và "Ngày đi và về"; dữ liệu còn nguyên; sửa ngân sách thì lỗi dòng đó mất | — |
| TC-14 | Widget RD-31: mất mạng → banner + "Thử lại" → lần hai 201 | Banner mất mạng; không chuyển màn; "Thử lại" gửi lần hai cùng key rồi mở RD-11 | SP-07 |
| TC-15 | Widget RD-31: 500 → banner lỗi + "Thử lại" | Banner `stateErrorMessage`; dữ liệu còn nguyên | — |
| TC-16 | Widget RD-31: nháp từ câu kể có "Huế" (không trong danh mục) → "Lưu, lên lịch sau" | Banner "Huế chưa có trong danh sách điểm đến. Bỏ nơi này hoặc chọn nơi khác."; không có `POST` | — |
| TC-17 | Widget tấm Phương tiện: 1 nơi | Không có nhóm "Đi giữa các thành phố"; chọn "Đi bộ" rồi "Xe máy" thì chỉ còn "Xe máy" | — |
| TC-18 | Widget tấm Phương tiện: 2 nơi, chọn "Máy bay"; quay lại bỏ còn 1 nơi | Nhóm giữa các thành phố hiện khi 2 nơi; sau khi còn 1 nơi, `far` trong nháp rỗng | — |
| TC-19 | Widget RD-31: chọn nơi, ngân sách, chưa chọn ngày | Hai nút tắt | SP-02 |
| TC-20 | Widget `PlanningScreen` không có `serverTripId` (luồng Trang chủ) | `AppState.trips` có 1 chuyến như cũ | — |
| TC-21 | `data_overrides`: `devOverridesWith` và `remoteOverridesWith` resolve `tripCreateRepositoryProvider` thành `RemoteTripCreateRepository` | Đúng | — |
| TC-22 | Staging thật (`test/staging/trip_create_staging_test.dart`, bỏ qua khi không có `API_BASE_URL`) | Không token → 401; có token (nếu cung cấp) → 201, gửi lại cùng key trả cùng `id`, rồi `DELETE` dọn chuyến vừa tạo | — |

Không có AI thật (màn chờ vẫn giả), nên không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):**
- "Lên lịch với AI" gọi `POST` rồi chạy màn chờ giả; màn chờ không tự tạo chuyến cục bộ.
- Phương tiện mỗi nhóm chọn một; nhóm giữa các thành phố chỉ hiện khi có từ 2 nơi. Cần commit `design(rd-31)` sửa tấm "Phương tiện" và xoá hai ghi chú "cần chốt" tương ứng.
- Mất mạng: chặn, hiện lỗi, có "Thử lại", giữ form.

**Cần Sang xác nhận khi duyệt:**
- **A1 (hard rule #3, `00-authority` §A):** 5 test trong `test/trip_create_widget_test.dart` đang kỳ vọng hành vi cũ, trái các quyết định trên và AC-AI-17.5:
  - (1) "chọn điểm đến, ngân sách rồi nút lên lịch bật": kỳ vọng nút bật khi chưa chọn ngày.
  - (2) "phương tiện: chọn 3 mục chỉ hiện 2 đầu": kỳ vọng chọn nhiều mục.
  - (3) "phương tiện: hai nhóm riêng, Ô tô cá nhân chọn cả hai…": kỳ vọng nhóm giữa các thành phố hiện khi chưa có điểm đến.
  - (4) "nút lên lịch mở màn AI đang lên lịch": kỳ vọng mở màn chờ khi chưa chọn ngày và không gọi máy chủ.
  - (5) "lưu, lên lịch sau: báo đã lưu và quay lại": kỳ vọng `state.trips` có 1 chuyến và quay về màn mở.

  Đã duyệt 22/12: Sang chốt "ok, duyệt cả 3". Chỉ 5 test này được sửa kỳ vọng theo TASK-025; test khác đỏ thì dừng và hỏi, không tự sửa cho xanh.
- **A2:** sau khi lưu, app dùng `pushAndRemoveUntil(TripsScreen, r.isFirst)` để mở RD-11 từ mọi lối vào (RD-11, Trang chủ, Trang cá nhân), thay vì quay về màn trước. Cách này không phải sửa các màn gọi. Hệ quả: từ RD-11 bấm quay lại thì về màn gốc như trước khi tạo chuyến.

- **A3 (chữ mới, rule 08):** trạng thái "Nơi ngoài danh mục" và câu "{tên} chưa có trong danh sách điểm đến. Bỏ nơi này hoặc chọn nơi khác." chưa có trong design RD-31. Đề xuất thêm một dòng vào bảng Trạng thái của `rd-31-thong-tin-chuyen.md`, trong cùng commit `design(rd-31)` với tấm Phương tiện.

**Còn mở (không chặn phiếu này):**
- **Q1:** design có dòng "Giờ đi và về" (AC-AI-17.4), màn hiện chưa có. Phiếu gửi `null`. Thêm dòng này cần một phiếu riêng (có màn, tấm chọn giờ, `CQ-TR-06`).
- **Q2:** hộp "Bỏ thông tin vừa nhập?" (AC-AI-17.8) chưa có ở màn hiện tại. Đề xuất gộp vào TASK-026, vì phiếu đó cũng cần so "đã sửa gì".
- **Q3:** `TripInfoScreen` (feature `trip_create`) sẽ import `TripsScreen` (feature `trips`), trong khi `trips` đã import `trip_create`. Hai feature đã phụ thuộc chéo từ bản giao diện cũ, trái rule 03 luật 3. Phiếu không làm sâu thêm ngoài một import. Gỡ bằng router chung (`go_router`) là việc kiến trúc riêng, không thuộc chain này.
- **Q4 (shape có token):** gọi staging không token: `POST /trip/trips` trả 401. Chưa so được shape `201`, `422` thật; TC-22 kiểm khi có token.

## 12. Files to Create/Modify

- `lib/features/trip_create/domain/trip_input.dart` — tạo mới (`TripInput`, `CreatedTrip`, bảng đổi `Interest`, `TransportMode`)
- `lib/features/trip_create/domain/trip_create_repository.dart` — tạo mới
- `lib/features/trip_create/domain/trip_draft_mapper.dart` — tạo mới (`tripInputFromDraft`)
- `lib/features/trip_create/data/trip_create_api.dart` — tạo mới
- `lib/features/trip_create/data/dto/trip_input_dto.dart` — tạo mới
- `lib/features/trip_create/data/dto/trip_input_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/features/trip_create/data/dto/trip_input_dto.g.dart` — tạo mới (sinh tự động)
- `lib/features/trip_create/data/remote_trip_create_repository.dart` — tạo mới
- `lib/features/trip_create/state/trip_submit_controller.dart` — tạo mới
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa (hai nút, trạng thái gửi, lỗi theo dòng, tấm phương tiện)
- `lib/features/itinerary_options/presentation/planning_screen.dart` — sửa (tham số `serverTripId`)
- `lib/core/l10n/strings.dart` — sửa (`tripSaved`, `destinationNotSupported`)
- `lib/core/di/data_overrides.dart` — sửa
- `test/features/trip_create/trip_draft_mapper_test.dart` — tạo mới
- `test/features/trip_create/remote_trip_create_repository_test.dart` — tạo mới
- `test/features/trip_create/trip_submit_controller_test.dart` — tạo mới
- `test/features/trip_create/trip_info_create_remote_test.dart` — tạo mới
- `test/features/itinerary_options/planning_screen_server_trip_test.dart` — tạo mới
- `test/trip_create_widget_test.dart` — sửa (phần dựng: override repository; kỳ vọng 5 test ở §11 A1 chỉ đổi khi Sang chốt Type B)
- `test/core/di/data_overrides_test.dart` — sửa (thêm TC-21; giữ kỳ vọng cũ)
- `test/staging/trip_create_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` — sửa (ledger khi làm)

Tổng 22 file (2 file sinh tự động, 1 file journal), trong trần 24. Hai file sinh tự động ra từ một lệnh `dart run build_runner build`.
