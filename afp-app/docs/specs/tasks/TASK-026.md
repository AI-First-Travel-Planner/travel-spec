# TASK-026: RD-31 — Sửa chuyến đi qua GET và PATCH /trip/trips/{id}

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-020-tao-sua-chuyen (3/3) — TASK-020 danh mục điểm đến → TASK-025 tạo chuyến → **TASK-026 sửa chuyến**
**Dependencies**: TASK-025 (blocks) — dùng lại mapper nháp ↔ `TripInput`, bảng `fieldErrors` → dòng, tấm phương tiện chọn một · TASK-020 (blocks, qua TASK-025) — `Destination.id` · TASK-018, TASK-012 (file) — cùng sửa `lib/features/trips/presentation/trips_screen.dart` · TASK-014, TASK-016 (file) — cùng thêm override vào `lib/core/di/data_overrides.dart` · TASK-015, TASK-012, TASK-016, TASK-018 (file) — cùng thêm chữ vào `lib/core/l10n/strings.dart` · TASK-004 (file, đã xong) — `lib/core/network/api_client.dart` · `trip-api.md` v0.2 (contract, đã ký; staging có route, `PATCH` không token trả 401) — test repository dựng `ApiClient` giả
**Parallel**: no — còn dep `blocks` TASK-025 chưa xong; `task-collision.sh "Must còn lại" TASK-026` (22/12) ra: `lib/core/di/data_overrides.dart` (TASK-004, 014, 016, 019, 020, 025) · `lib/features/trips/presentation/trips_screen.dart` (TASK-004, 012, 018, 019) · `lib/core/l10n/strings.dart` (TASK-012, 015, 016, 018, 025) · `test/core/di/data_overrides_test.dart` (TASK-019, 020, 025) · `lib/features/trip_create/presentation/trip_info_screen.dart` (TASK-020, 025) · `lib/core/network/api_client.dart` (TASK-004). TASK-004, TASK-019 đã xong; còn lại xếp lượt sau TASK-025
**Trạng thái**: Task-review PASS (lần 2), Sang duyệt A1–A3 ngày 22/12. Sang chốt 22/12: tách chain 3 phiếu; mất mạng khi sửa thì chặn, hiện lỗi, có "Thử lại", giữ dữ liệu đã nhập; hộp "Bỏ thông tin vừa nhập?" gộp vào phiếu này (TASK-025 §11 Q2) (ledger `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md`).

## 1. Mục đích & Phạm vi

Ở RD-11, mục "Sửa thông tin" của một chuyến đang gọi `AppTripSource.resolve(id)` để tìm chuyến cục bộ. Chuyến đọc từ staging (TASK-019) không có bản cục bộ nên bấm vào không có tác dụng. Phiếu này:

- Mở RD-31 cho chuyến trên máy chủ theo `id`: đọc `GET /trip/trips/{id}` để có đủ thông tin và `version`.
- "Lưu thay đổi" gửi `PATCH /trip/trips/{id}` (merge patch, chỉ field đã đổi, kèm `version`).
- `409 TRIP_VERSION_CONFLICT` thì báo chuyến đã bị sửa ở thiết bị khác và cho tải lại.
- Cảnh báo trước khi lưu theo FR-AI-23: chuyến đã có lịch mà đổi ngày hoặc điểm đến (RD-31i); chuyến còn lượt AI hoặc phương án chờ (RD-31l).
- Hộp "Bỏ thông tin vừa nhập?" khi quay lại mà chưa lưu, cho cả chuyến mới và chuyến đang sửa (AC-AI-17.8).

**Ngoài phạm vi:**
- Chuyến cục bộ mở RD-31 từ Lịch trình (`itinerary_screen.dart`) và Trang chủ (`home_screen.dart`, lượt AI giả) vẫn sửa trong bộ nhớ như cũ, tới khi TASK-021 → TASK-023 đưa lịch trình lên máy chủ.
- Banner "chưa khớp" ở RD-63 và nút lên lịch lại (AC-AI-23.2, phần RD-63): thuộc phiếu lịch trình. Nhãn "Lịch trình chưa khớp" ở RD-11 đã có từ TASK-019 khi đọc lại danh sách.
- Thông tin chuyến chỉ đọc cho Người sửa, Người xem (AC-AI-23.7): staging chỉ có chuyến cá nhân, người gọi luôn là Chủ chuyến. Xem §11 Q2.
- Dòng "Giờ đi và về": chưa có trên màn (TASK-025 §11 Q1). `PATCH` không gửi `departureTime`, `returnTime`, nên giá trị trên máy chủ giữ nguyên.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-AI-23 (F-23, `PRD.md:411`): AC-AI-23.1 (cảnh báo khi đã có lịch), 23.4 (đổi ngân sách, số người, tuỳ chọn thì không cảnh báo), 23.5 (hỏi "Bỏ phương án đang có?"), 23.6 (chưa đổi gì thì nút mờ; lưu xong báo "Đã lưu"). FR-AI-17 AC-AI-17.8 (hỏi "Bỏ thông tin vừa nhập?"). R-03.12, R-04.4, R-04.5 |
| NFR | rule 04: lỗi về `Failure`; 4 trạng thái cho dữ liệu từ máy chủ; không log token. Rule 02: coverage ≥85% luồng tạo chuyến |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md`: "Đi vào và đi ra" (Quản lý chuyến ở RD-11), "Bố cục" (chân màn theo trạng thái lịch), bảng Trạng thái (dòng "Sửa chuyến đã có lịch trình", "Đổi khi còn phương án chờ hoặc AI đang chạy", "Quay lại khi chưa lưu", "Lưu xong", "Sửa ở máy khác", "Lỗi theo trường", "Đang tải, lỗi, mất mạng"); khung RD-31i, RD-31l. Export `rd-31-thong-tin-chuyen.png`, `@states.png`. `MASTER.md` §5 dòng "Sửa từ hai máy" (`MASTER.md:202`). Lối vào: `rd-11-chuyen-di-cua-toi.md` (menu Quản lý chuyến) |
| Contract | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.2 §2.4, §2.5, §3.2, §3.4, §4; `account-api.md` §3.3, §4.1; `registry.md` dòng GET, PATCH trips |
| Kiến trúc | TASK-002 (`ApiClient`, `Result`, `Failure`), TASK-019 (`TripSummary.id` ở RD-11), TASK-025 (mapper, bộ gửi, map lỗi theo dòng) |
| Ledger | `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` |
| Chain | TASK-020: danh mục, `Destination.id`. TASK-025: `POST`, hai nút chuyến mới, phương tiện chọn một. TASK-026: `GET` chi tiết, `PATCH`, `409`, cảnh báo FR-AI-23, hộp quay lại |

## 3. Yêu cầu chức năng

- **FR-T026-1 — Client, DTO, repository.** Thêm `TripEditApi` (paths gom ở `TripEditApiPaths`): `GET /api/app/v1/trip/trips/{tripId}` và `PATCH /api/app/v1/trip/trips/{tripId}`. DTO `freezed` `TripDetailDto` đọc các field `Trip` §3.4 mà app dùng (bảng §5); field khác bỏ qua; giá trị enum lạ trong `interests` hoặc phương tiện thì bỏ giá trị đó, không lỗi. `TripEditRepository`: `fetch(id)` → `Result<TripDetail>`, `update(id, TripPatch patch)` → `Result<TripDetail>`. `ApiClient.patch` thêm tham số tuỳ chọn `contentType` (không truyền thì như cũ); `RemoteTripEditRepository` gửi `application/merge-patch+json` (contract §2.5). `PATCH` không gửi `Idempotency-Key` (interceptor chỉ gắn cho `POST`).
- **FR-T026-2 — Mở RD-31 theo `id`.** `TripInfoScreen` thêm cách mở `TripInfoScreen.server(tripId: …)`. Màn gọi `fetch(id)` rồi dựng nháp: điểm đến theo `order` (có `id`), ngày, ngân sách, số người, `likes` từ `interests`, `near` từ `preferredTransport`, `far` từ `intercityTransport` (bảng đổi của TASK-025). Trạng thái tải: đang tải, lỗi, mất mạng (đều có "Thử lại"); `404 TRIP_NOT_FOUND` thì snackbar `l.tripNotFound` và đóng màn. RD-11 (`trips_screen.dart`), mục "Sửa thông tin": mở `TripInfoScreen.server(tripId: row.id)` thay cho `source.resolve`. Cách mở `existingTrip` cục bộ giữ nguyên cho Lịch trình và Trang chủ.
- **FR-T026-3 — "Lưu thay đổi".** Nút mờ khi nháp giống bản đã tải (AC-AI-23.6). Hàm thuần `tripPatchFrom(TripDetail loaded, TripDraft draft, …)` dựng merge patch: luôn có `version`; chỉ thêm field đã đổi; `destinationIds` gửi cả mảng khi đổi tập hoặc thứ tự; field tuỳ chọn bị bỏ chọn gửi `null`; không gửi `departureTime`, `returnTime`. Thành công: snackbar `L10n.saved` "Đã lưu", đóng màn; RD-11 đọc lại danh sách khi quay về (đã có ở `_push`). Lỗi `422`: hiện theo dòng như TASK-025. Mất mạng, 5xx: banner kèm "Thử lại", giữ nháp; "Thử lại" gửi lại đúng patch và `version` đó.
- **FR-T026-4 — Sửa ở thiết bị khác.** `409 TRIP_VERSION_CONFLICT`: hộp thoại hiện `messageVi` của máy chủ ("Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại."), nút `L10n.reload` "Tải lại". Chạm thì gọi lại `fetch(id)` và thay nháp bằng dữ liệu mới; thay đổi chưa lưu bị bỏ, không ghi đè (MASTER §5). `404 TRIP_NOT_FOUND` khi lưu: snackbar `l.tripNotFound`, đóng màn.
- **FR-T026-5 — Cảnh báo theo trạng thái lịch.**
  - `hasItinerary = true` và nháp đổi ngày hoặc điểm đến (gồm đổi thứ tự): hiện banner cảnh báo ngay, trước khi lưu, câu `L10n.itineraryWillMismatch` (đúng chữ AC-AI-23.1). Chỉ đổi ngân sách, số người hoặc tuỳ chọn thì không hiện (AC-AI-23.4).
  - `planning != null` và nháp đổi ngày, điểm đến, ngân sách hoặc số người: chạm "Lưu thay đổi" thì hỏi `L10n.discardOptionsTitle` "Bỏ phương án đang có?" kèm `L10n.discardOptionsBody` (đúng chữ AC-AI-23.5), hai nút "Không lưu" và "Lưu và bỏ phương án" (nút đỏ, `rd-31-thong-tin-chuyen.md:86`). "Không lưu" đóng hộp, giữ nháp, không gửi gì. Chỉ đổi sở thích, phương tiện thì không hỏi.
  - Chân màn: `hasItinerary` hoặc `planning != null` thì chỉ một nút chính "Lưu thay đổi"; còn lại có "Lên lịch với AI" và nút chữ "Lưu thay đổi". "Lên lịch với AI" ở chuyến chưa có lịch: kiểm lượt AI đang chạy như TASK-025; nháp có đổi thì `PATCH` trước, xong mới mở `PlanningScreen(draft, serverTripId: id)`; không đổi thì mở thẳng.
- **FR-T026-6 — Hộp "Bỏ thông tin vừa nhập?".** RD-31 (chuyến mới, chuyến cục bộ, chuyến trên máy chủ) bọc `PopScope`: nháp khác lúc mở mà người dùng quay lại (nút quay lại hoặc cử chỉ hệ thống) thì hỏi `L10n.discardDraftTitle` "Bỏ thông tin vừa nhập?", hai nút "Ở lại" và "Bỏ" (AC-AI-17.8). "Bỏ" đóng màn, không lưu. Nháp chưa đổi thì đóng ngay. Đang gửi thì không cho quay lại.

## 4. Giao diện & Trạng thái

Màn: RD-31 Thông tin chuyến ở chế độ chuyến đã có, khung RD-31i, RD-31l (`rd-31-thong-tin-chuyen.md` + export). Lối vào: menu Quản lý chuyến ở RD-11. Không đổi token, không dựng màn mới.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang gọi `GET /trips/{id}` | `AsyncStateView` vòng chờ, tiêu đề "Thông tin chuyến" | Không |
| Lỗi tải | 5xx, body lạ | `l.stateErrorMessage` | "Thử lại" gọi lại `GET` |
| Mất mạng khi tải | `OfflineFailure` | `l.stateOfflineMessage` | "Thử lại" |
| Không còn chuyến | `404 TRIP_NOT_FOUND` | Snackbar `l.tripNotFound`, đóng màn | Không |
| Chưa đổi gì | Nháp giống bản đã tải | "Lưu thay đổi" mờ | Sửa |
| Sẽ không khớp | `hasItinerary` + đổi ngày hoặc điểm đến | Banner cảnh báo câu AC-AI-23.1 dưới dải điểm đến | "Lưu thay đổi" |
| Bỏ phương án | `planning != null` + đổi ngày, điểm đến, ngân sách, số người, khi chạm lưu | Hộp thoại "Bỏ phương án đang có?" | "Không lưu" · "Lưu và bỏ phương án" |
| Đang lưu | Đang `PATCH` | `AppButton(busy: true)`, các nút khác tắt | Không |
| Lưu xong | `200` | Snackbar "Đã lưu", đóng màn | Không |
| Lỗi theo trường | `422` | `fieldErrors[].messageVi` dưới đúng dòng (bảng TASK-025 §6) | Sửa |
| Sửa ở máy khác | `409 TRIP_VERSION_CONFLICT` | Hộp thoại `messageVi` máy chủ | "Tải lại" |
| Lỗi lưu, mất mạng khi lưu | 5xx, `OfflineFailure` | `AppBanner(tone: error)` với `stateErrorMessage` hoặc `stateOfflineMessage`, `action` "Thử lại"; nháp giữ nguyên | "Thử lại" |
| Quay lại khi chưa lưu | Nháp đã đổi | Hộp thoại "Bỏ thông tin vừa nhập?" | "Ở lại" · "Bỏ" |

Trạng thái "rỗng" không áp: `GET /trips/{id}` trả một chuyến hoặc `404`.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`; `Authorization: Bearer` do interceptor gắn.

**`GET /trip/trips/{tripId}`** (§2.4). Không body. Response `200`: `{ success: true, data: Trip }`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá |
| `version` | integer ≥1 | không | Gửi lại trong `PATCH` |
| `destinations` | `{destinationId, name, order}[]` | không | Nháp theo `order`, `Destination.id = destinationId` |
| `startDate`, `endDate` | `YYYY-MM-DD` | không | Ngày |
| `budgetVnd` | integer | không | Ngân sách |
| `travelerCount` | integer | có | Số người |
| `interests` | `Interest[]` | có | `likes` |
| `preferredTransport` | `TransportMode` | có | `near` |
| `intercityTransport` | `TransportMode` | có | `far` |
| `hasItinerary` | boolean | không | FR-T026-5 |
| `itineraryMismatch` | boolean | không | Giữ trong `TripDetail`; banner RD-63 thuộc phiếu lịch trình |
| `planning` | `{jobId, jobStatus, optionsPending}` | có | FR-T026-5 |

Không đọc: `calendarDays`, `timezone`, `departureTime`, `returnTime`, `itineraryMismatchReasons`, `createdAt`, `updatedAt`.

Lỗi: `404 TRIP_NOT_FOUND` · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`.

**`PATCH /trip/trips/{tripId}`** (§2.5). `Content-Type: application/merge-patch+json`. Không cần `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `version` | integer | ✔ | `version` của lần `GET` gần nhất |
| `destinationIds` | UUIDv7[] | khi đổi | Cả mảng theo thứ tự mới |
| `startDate`, `endDate` | `YYYY-MM-DD` | khi đổi | Ngày mới |
| `budgetVnd` | integer | khi đổi | Số mới |
| `travelerCount` | integer \| null | khi đổi | Số mới hoặc `null` khi bỏ |
| `interests` | `Interest[]` \| null | khi đổi | Mảng mới, hoặc `null` khi bỏ hết |
| `preferredTransport` | `TransportMode` \| null | khi đổi | Giá trị mới hoặc `null` |
| `intercityTransport` | `TransportMode` \| null | khi đổi | Giá trị mới hoặc `null`; dưới 2 nơi thì `null` |
| `departureTime`, `returnTime` | — | — | Không gửi (giữ giá trị máy chủ) |

Response `200`: `Trip` sau khi sửa, `version` tăng 1. Lỗi: `422 TRIP_VALIDATION_FAILED` (+ `fieldErrors`) · `404 TRIP_NOT_FOUND` · `409 TRIP_VERSION_CONFLICT` (`details.currentVersion`, app không dùng) · `422 COMMON_VALIDATION_FAILED` (thiếu `version`, app luôn gửi nên không xảy ra).

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. `TripDetail` và nháp chỉ sống trong state của màn; rời màn là bỏ.

## 6. Quy tắc nghiệp vụ & Biên

- **Không tự đổi lịch trình** (FR-AI-23): app chỉ gửi thông tin chuyến; hiệu ứng lên lịch trình do máy chủ làm (contract §2.5 bảng hiệu ứng).
- **Cờ "chưa khớp" do máy chủ tính** (AC-AI-23.2, 23.3, 23.4): đổi ngày hoặc điểm đến thì máy chủ gắn `itineraryMismatch`; đổi lại đúng như lúc có lịch thì máy chủ gỡ cờ. App không tự tính, chỉ đọc `itineraryMismatch` từ `Trip` trả về (RD-11 đọc lại danh sách sau khi lưu). Banner ở RD-31 (FR-T026-5) chỉ là cảnh báo trước khi lưu, dựa trên nháp so với bản đã tải.
- **Khi nào cảnh báo, khi nào hỏi:**

| Đổi gì | `hasItinerary` | `planning != null` |
|---|---|---|
| Ngày, điểm đến (gồm thứ tự) | Banner AC-AI-23.1 trước khi lưu | Hộp "Bỏ phương án đang có?" khi lưu |
| Ngân sách, số người | Không cảnh báo (AC-AI-23.4) | Hộp "Bỏ phương án đang có?" khi lưu |
| Sở thích, phương tiện | Không cảnh báo | Không hỏi (contract §2.5: không huỷ lượt; CQ-TR-04) |

  Có cả `hasItinerary` lẫn `planning` thì hiện banner và vẫn hỏi khi lưu.
- **Merge patch:** chỉ field đã đổi; không đổi gì thì không gửi. Đổi rồi đổi lại như cũ thì coi như chưa đổi.
- **Xung đột phiên bản:** không tự gộp, không ghi đè. "Tải lại" bỏ thay đổi chưa lưu. Gửi lại sau timeout mà máy chủ đã nhận lần trước thì nhận `409`, xử lý như trên (contract §2.5 "Idempotency").
- **Ngày đã qua:** contract chỉ kiểm `TRIP_START_DATE_IN_PAST` khi request có `startDate` (CQ-TR-03). Không đổi ngày thì chuyến đang đi vẫn sửa được ngân sách, số người.
- **Chuyến bị xoá ở máy khác:** `404` khi tải hoặc khi lưu thì báo `l.tripNotFound`, đóng màn; RD-11 đọc lại danh sách.
- **Quay lại:** hộp "Bỏ thông tin vừa nhập?" so nháp với lúc mở màn (chuyến mới: nháp rỗng hoặc nháp truyền vào). Đang gửi thì chặn quay lại để không có request mồ côi.
- **Không log** token, `Authorization`, nội dung body (rule 04).

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract §4) | messageEn (contract §4) | App hiển thị |
|---|---|---|---|---|
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | Hộp thoại `messageVi` + "Tải lại" (FR-T026-4) |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `l.tripNotFound`, đóng màn |
| `TRIP_VALIDATION_FAILED` + fieldErrors | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. | `fieldErrors[].messageVi` dưới đúng dòng (TASK-025 §6, §7) |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Banner `stateErrorMessage` (app luôn gửi `version`) |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Phiên hết hạn theo luồng đăng nhập hiện có |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Điều hướng như TASK-012 |
| Mất mạng, quá giờ | — | — | — | Tải: `stateOfflineMessage` + "Thử lại". Lưu: banner + "Thử lại", giữ nháp |
| 5xx, body lạ | 5xx | — | — | Tải: `stateErrorMessage` + "Thử lại". Lưu: banner + "Thử lại"; không lộ body thô |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho màn tải dữ liệu (rỗng không áp, ghi ở §4); không log token.
- Coverage ≥85% dòng cho `tripPatchFrom`, `RemoteTripEditRepository`, controller (luồng tạo chuyến đi, rule 02).
- Mục tiêu đề xuất, chưa có nguồn PRD: mở RD-31 từ RD-11 hiện đủ thông tin ≤2 giây; lưu xong ≤2 giây trên mạng di động bình thường. Số đo ghi journal.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chọn "Sửa thông tin" ở RD-11 THE SYSTEM SHALL gọi `GET /trip/trips/{id}` và hiện RD-31 với đủ điểm đến theo thứ tự, ngày, ngân sách, số người, sở thích, phương tiện của chuyến.
- AC-2: IF tải chuyến lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại"; IF máy chủ trả `404` THEN THE SYSTEM SHALL báo "Không tìm thấy chuyến đi." và đóng màn.
- AC-3: WHILE nháp giống bản đã tải THE SYSTEM SHALL tắt "Lưu thay đổi" (AC-AI-23.6).
- AC-4: WHEN người dùng chạm "Lưu thay đổi" THE SYSTEM SHALL gửi `PATCH` dạng `application/merge-patch+json` chỉ gồm `version` và các field đã đổi; WHEN máy chủ trả `200` THE SYSTEM SHALL báo "Đã lưu" và đóng màn.
- AC-5: WHEN chuyến đã có lịch và người dùng đổi ngày hoặc điểm đến THE SYSTEM SHALL hiện ngay câu "Chuyến đi đã có lịch trình. Lịch trình hiện tại được giữ nguyên nhưng sẽ không khớp thông tin mới; bạn có thể tạo lại lịch trình sau." trước khi lưu; WHEN chỉ đổi ngân sách, số người hoặc tuỳ chọn THE SYSTEM SHALL không hiện câu đó.
- AC-6: IF chuyến còn lượt AI hoặc phương án chờ WHEN người dùng lưu thay đổi ngày, điểm đến, ngân sách hoặc số người THEN THE SYSTEM SHALL hỏi "Bỏ phương án đang có?" (Không lưu · Lưu và bỏ phương án), và chỉ gửi `PATCH` khi chọn "Lưu và bỏ phương án".
- AC-7: IF máy chủ trả `409 TRIP_VERSION_CONFLICT` THEN THE SYSTEM SHALL hiện "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." kèm "Tải lại", không ghi đè; WHEN người dùng chạm "Tải lại" THE SYSTEM SHALL đọc lại chuyến và thay nháp bằng dữ liệu mới.
- AC-8: IF mất mạng hoặc lỗi 5xx khi lưu THEN THE SYSTEM SHALL hiện lỗi kèm "Thử lại", giữ nguyên nháp, không đóng màn.
- AC-9: WHEN người dùng quay lại RD-31 khi nháp đã đổi mà chưa lưu THE SYSTEM SHALL hỏi "Bỏ thông tin vừa nhập?" (Ở lại · Bỏ); WHEN nháp chưa đổi THE SYSTEM SHALL đóng màn ngay (AC-AI-17.8).
- AC-10: WHEN người dùng chạm "Lên lịch với AI" ở chuyến chưa có lịch mà nháp đã đổi THE SYSTEM SHALL gửi `PATCH` trước, rồi mới mở màn chờ AI.

## 10. Test Cases

Test mới theo TDD (`test(TASK-026)` đỏ trước `feat(TASK-026)`, trừ khi `00-authority` §B). Giữ nguyên expected của test cũ (hard rule #3). Test cũ "chuyến đã có: nạp lại thông tin, lưu thay đổi, mở lịch trình" (`test/trip_create_widget_test.dart`) dùng chuyến cục bộ và vẫn phải xanh, vì cách mở `existingTrip` giữ nguyên. Hộp quay lại (FR-T026-6) có thể làm đỏ test cũ nào quay lại sau khi đã nhập: nếu kỳ vọng của test đó mâu thuẫn với AC-AI-17.8 thì dừng và hỏi Sang, không tự sửa kỳ vọng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `TripDetailDto` với JSON ví dụ §3.4 (có field lạ, một `interests` lạ) | Đúng `version`, điểm đến theo `order`, `planning.jobStatus`; field lạ và giá trị enum lạ bị bỏ | — |
| TC-02 | `tripPatchFrom`: không đổi gì | Không có patch (nút mờ) | — |
| TC-03 | `tripPatchFrom`: chỉ đổi `travelerCount` 3 → 4 (bản tải `version` 4) | `{version: 4, travelerCount: 4}` | — |
| TC-04 | `tripPatchFrom`: đảo thứ tự 2 điểm đến; bỏ hết sở thích; đổi rồi đổi lại ngân sách | `destinationIds` cả mảng theo thứ tự mới; `interests: null`; không có `budgetVnd` | — |
| TC-05 | `RemoteTripEditRepository.update` | Request `PATCH` có `Content-Type: application/merge-patch+json`, không có `Idempotency-Key`; 200 → `Ok(TripDetail)` với `version` mới | — |
| TC-06 | `update` lỗi: 409 `TRIP_VERSION_CONFLICT`, 404, 422 có fieldErrors, mất mạng, 500 | `Err(ApiFailure)` đúng `code` và `messageVi` · `Err(ApiFailure TRIP_NOT_FOUND)` · `fieldErrors` giữ nguyên · `Err(OfflineFailure)` · `Err(ServerFailure)` | — |
| TC-07 | `ApiClient.patch(contentType: …)` | Header `Content-Type` đúng giá trị; không truyền `contentType` thì như cũ | — |
| TC-08 | Widget RD-11 → "Sửa thông tin" một chuyến staging | `GET /trips/{id}` được gọi; RD-31 hiện tên điểm đến, ngày, ngân sách của chuyến | SP-11 |
| TC-09 | Widget RD-31 mở theo `id`: đang tải, lỗi + Thử lại, mất mạng + Thử lại, 404 | Đủ ba trạng thái, "Thử lại" gọi lại `GET`; 404 → snackbar "Không tìm thấy chuyến đi." và đóng | SP-11 |
| TC-10 | Widget: đổi ngân sách → "Lưu thay đổi" → 200 | Một `PATCH` với `version` và `budgetVnd`; snackbar "Đã lưu"; màn đóng | SP-11 |
| TC-11 | Widget: `hasItinerary = true`, đổi ngày · chỉ đổi số người | Banner câu AC-AI-23.1 hiện · không hiện | — |
| TC-12 | Widget: `planning` running, đổi ngân sách → lưu → "Không lưu" · lại lưu → "Lưu và bỏ phương án" | Không có `PATCH` · có một `PATCH` | — |
| TC-13 | Widget: `planning` running, chỉ đổi sở thích → lưu | Không hỏi; gửi `PATCH` | — |
| TC-14 | Widget: 409 → hộp thoại → "Tải lại" (GET lần hai trả `version` 5, ngân sách khác) | Hộp thoại có câu `messageVi`; sau "Tải lại", nháp hiện ngân sách mới, "Lưu thay đổi" mờ | SP-11 |
| TC-15 | Widget: mất mạng khi lưu → "Thử lại" → 200 | Banner mất mạng; nháp còn; lần hai gửi cùng patch, cùng `version`; "Đã lưu" | SP-11 |
| TC-16 | Widget: chuyến mới, chọn một nơi rồi quay lại · không chọn gì rồi quay lại | Hộp "Bỏ thông tin vừa nhập?"; "Ở lại" giữ màn, "Bỏ" đóng · đóng ngay | — |
| TC-17 | Widget: chuyến staging đã sửa rồi quay lại | Hộp "Bỏ thông tin vừa nhập?" | — |
| TC-18 | Widget: chuyến chưa có lịch, đổi ngân sách → "Lên lịch với AI" | `PATCH` trước, rồi màn chờ AI với `serverTripId` = `id` | — |
| TC-19 | Widget: chuyến `hasItinerary = true` | Chân màn chỉ có nút chính "Lưu thay đổi", mờ khi chưa đổi; không có "Lên lịch với AI" | — |
| TC-20 | `data_overrides`: `devOverridesWith` và `remoteOverridesWith` resolve `tripEditRepositoryProvider` thành `RemoteTripEditRepository` | Đúng | — |
| TC-21 | Staging thật (`test/staging/trip_edit_staging_test.dart`, bỏ qua khi không có URL) | Không token: `GET`, `PATCH` → 401. Có token (nếu cung cấp): tạo chuyến, `PATCH` đổi ngân sách → 200 và `version` tăng 1, `PATCH` lại với `version` cũ → 409, rồi `DELETE` dọn | — |

Không gọi AI, nên không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):**
- Tách chain 3 phiếu; phiếu này là phần sửa chuyến.
- Mất mạng khi sửa: chặn, hiện lỗi, có "Thử lại", giữ dữ liệu đã nhập.
- Hộp "Bỏ thông tin vừa nhập?" gộp vào phiếu này (TASK-025 §11 Q2).

**Cần Sang xác nhận khi duyệt:**
- **A1:** "Tải lại" sau `409` bỏ thay đổi chưa lưu, thay bằng dữ liệu mới từ máy chủ. MASTER §5 chỉ ghi "không ghi đè, có nút Tải lại", chưa nói thay đổi đang nhập đi đâu. Cách khác là tải lại rồi áp lại các thay đổi lên bản mới, nhưng đó là tự gộp, dễ sai khi máy kia sửa cùng field. Đề xuất bỏ, như FR-T026-4.
- **A2:** chữ mới trên màn: "Tải lại" (MASTER §5 đã có), câu AC-AI-23.1, AC-AI-23.5 và hai hộp thoại (PRD đã có nguyên văn). Không có chữ tự chế, nên không cần sửa design page.
- **A3:** thêm SP-11 vào `TEST_PLAN.md` (cùng commit `spec(TASK-026)`): "RD-11 (staging) → Sửa thông tin → đổi ngân sách → Lưu thay đổi → mở lại; sửa cùng chuyến ở hai máy" · F-23 (TASK-026) · "RD-31 hiện đúng thông tin chuyến; lưu xong báo "Đã lưu", mở lại còn đúng; máy lưu sau báo sửa ở thiết bị khác và Tải lại; mất mạng có thử lại, giữ dữ liệu đã nhập". SP-04 và SP-07 hiện có là sửa giờ trong lịch trình và mất mạng khi chờ AI, không khớp luồng này.

**Còn mở (không chặn phiếu này):**
- **Q1:** sửa chuyến từ Lịch trình và Trang chủ vẫn là chuyến cục bộ (lượt AI giả). Khi các phiếu lịch trình đưa lịch lên máy chủ, các lối vào đó chuyển sang `TripInfoScreen.server`.
- **Q2 (AC-AI-23.7):** staging chỉ có chuyến cá nhân, chưa có Người sửa, Người xem. Chế độ chỉ đọc làm cùng phiếu chuyến chung (nhóm D).
- **Q3 (shape có token):** gọi staging không token, `PATCH /trip/trips/{id}` trả 401. Chưa kiểm máy chủ có nhận `Content-Type: application/merge-patch+json` không; TC-21 kiểm khi có token. Máy chủ từ chối kiểu này thì dừng, ghi ESCALATION, không tự đổi sang `application/json`.

## 12. Files to Create/Modify

- `lib/features/trip_create/domain/trip_detail.dart` — tạo mới (`TripDetail`, `TripPatch`)
- `lib/features/trip_create/domain/trip_edit_repository.dart` — tạo mới
- `lib/features/trip_create/domain/trip_patch_builder.dart` — tạo mới (`tripPatchFrom`, nháp từ `TripDetail`)
- `lib/features/trip_create/data/trip_edit_api.dart` — tạo mới
- `lib/features/trip_create/data/dto/trip_detail_dto.dart` — tạo mới
- `lib/features/trip_create/data/dto/trip_detail_dto.freezed.dart` — tạo mới
- `lib/features/trip_create/data/dto/trip_detail_dto.g.dart` — tạo mới
- `lib/features/trip_create/data/remote_trip_edit_repository.dart` — tạo mới
- `lib/features/trip_create/state/trip_edit_controller.dart` — tạo mới
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `lib/core/network/api_client.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `test/features/trip_create/trip_detail_dto_test.dart` — tạo mới
- `test/features/trip_create/trip_patch_builder_test.dart` — tạo mới
- `test/features/trip_create/remote_trip_edit_repository_test.dart` — tạo mới
- `test/features/trip_create/trip_info_edit_remote_test.dart` — tạo mới
- `test/features/trip_create/trip_info_back_dialog_test.dart` — tạo mới
- `test/core/network/api_client_failure_test.dart` — sửa
- `test/core/di/data_overrides_test.dart` — sửa
- `test/staging/trip_edit_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` — sửa

Tổng 23 file, trong trần 24. Hai file sinh tự động ra từ một lệnh `dart run build_runner build`. Chữ mới trong `strings.dart`: `reload`, `itineraryWillMismatch`, `discardOptionsTitle`, `discardOptionsBody`, `discardOptionsConfirm`, `discardOptionsCancel`, `discardDraftTitle`, `discardDraftConfirm`.
