# TASK-051: RD-63, RD-57 — Đọc lịch trình đã lưu từ máy chủ qua GET itinerary

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-051-lich-trinh-that (1/2): **TASK-051 đọc lịch trình thật (RD-63, RD-57)** → phiếu 2/2 sửa lịch trình thật (viết khi backend có route ở `HANDOFF-backend-lich-trinh-rd.md` mục B, BLOCKERS B-13)
**Dependencies**: TASK-028, TASK-029 (blocks, đã merge): repository, DTO, mapper, màn RD-57 · TASK-022 (blocks, đã merge): chọn phương án ghi lịch trình lên máy chủ · `itinerary-api.md` v0.11 §2.7, §3.3, §3.4, §3.9 (contract, đã ghim, backend `47385e4` đã chạy) · TASK-018 (file): cùng sửa `lib/app/app.dart`, `lib/features/trips/presentation/trips_screen.dart`, `lib/core/l10n/arb/app_vi.arb` và hai file sinh; làm sau khi TASK-018 merge · các phiếu Hoàn thiện cùng sửa file (xem Parallel)
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-051` (23/12) ra: `lib/core/di/data_overrides.dart` (030, 031, 034, 035, 037–040, 043) · `lib/core/l10n/arb/app_vi.arb` và hai file sinh (035–039, 043, 044) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 031, 032, 034, 039) · `lib/features/itinerary/presentation/itinerary_screen.dart` (030, 031, 039, 040) · `lib/features/trips/presentation/trips_screen.dart` (035, 037, 041, 043) · `itinerary_dto.dart` và hai file sinh, `itinerary_mapper.dart` (032) · `activity_detail_screen.dart`, `lib/app/app.dart` (chỉ 028, 029 đã merge). Các phiếu 030–044 chưa code. Đề xuất làm TASK-051 trước, để các phiếu đó dựng trên repository thật; trùng với 028, 029 không chặn vì hai phiếu đã merge
**Trạng thái**: Task-review PASS (lần 2, 23/12), Sang duyệt 23/12. Ledger: `docs/progress/journal/2026-12-23-plan-noi-backend-luong-chuyen.md` (plan 1.1, ba câu Sang chốt khi viết phiếu)

> ⚠️ **Đổi chữ (29/12/2026, BUG-036, Sang chốt):** câu cuối FR-T051-3 ("Thanh báo … giữ nguyên"): thông báo sau khi chọn phương án nay là "Đã thêm vào Chuyến đi của tôi.", thay cho "Đã lưu lịch trình". Nguồn: `docs/progress/bugs/BUG-036.md` ở travel-connect (PR app #200). Vẫn đúng: mọi phần còn lại.

## 1. Mục đích & Phạm vi

Sau khi chọn phương án, server đã lưu lịch trình (TASK-022, `POST …/selection` → `201`). Nhưng app chưa đọc lại lịch này. RD-11 mở chuyến trên server chỉ ra màn trống ghi "chưa xác định" (`ItineraryScreen.summary`). Sau khi chọn phương án, app mở lịch dựng từ `AppState`. RD-57 đọc qua `FakeItineraryRepository` trong bộ nhớ.

Phiếu này làm cho RD-63 (lịch đã lưu) và RD-57 (chi tiết hoạt động) của chuyến trên server đọc lịch trình thật qua `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`.

**Trong phạm vi**
- Repository lịch trình nối backend, chỉ đọc. DTO đọc đúng shape v0.11 mà backend đang trả.
- RD-63 lịch đã lưu cho chuyến trên server, mở từ RD-11 và ngay sau khi chọn phương án ở RD-62. Đủ 4 trạng thái.
- RD-57 đọc hoạt động từ lịch thật. Phần backend chưa có (ghi chú, ngân sách riêng, nơi dự phòng) thì ẩn.
- Hàm sửa của repository thật trả lỗi "chưa hỗ trợ", không gọi route nào.
- `data_overrides.dart` gắn repository thật cho mọi bản. Bản giả thôi gắn vào app.

**Ngoài phạm vi**
- Mọi thao tác sửa: phiếu 2/2.
- Chặng giữa hai nơi (quãng đường, giờ đi theo `Day.legs`): TASK-030 RD-58. RD-63 giữ cách vẽ chặng hiện có.
- Chi phí ước tính RD-64, "gợi ý chưa xếp giờ", ba lựa chọn quán, chỗ ở, dải "Lịch trình chưa khớp": phiếu sau.
- Lối vào RD-63 từ Trang cá nhân, thông báo, ngoại tuyến, RD-31 (đang truyền `Trip` của `AppState`): giữ nguyên.
- Gỡ `FakeItineraryRepository`, `LocalItinerarySource`, `AppItinerarySource` khỏi `lib/`: thuộc B-12.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md:432`) | FR-LT-24: AC-LT-24.1 (giờ, tên từng hoạt động), AC-LT-24.3 (ngày trống vẫn hiện), AC-LT-24.4 (thiếu ⇒ "chưa xác định", không hiện 0). BR-01. FR-LT-25 chỉ phần xem của RD-57 |
| FEATURE-LIST v1.6 | F-24 (Must) · F-25 (Must), phần xem |
| USERFLOW v1.1 | UF-05 xem và sửa lịch trình: bước mở lịch đã lưu |
| Design | `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md`: "Đi vào và đi ra", bảng Trạng thái, "Dữ liệu hiển thị" · `specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`: bảng Trạng thái · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh.png`, `rd-63-lich-tung-ngay-tuy-chinh@states.png`, `rd-57-chi-tiet-hoat-dong.png`, `rd-57-chi-tiet-hoat-dong@states.png` · `MASTER.md` §6 (4 trạng thái), §7 (nhãn) |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.7, §3.3, §3.4, §3.9, §4.1 · `place-api.md` §3 (`Place`). Field thêm của RD `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.1, §3.3 đọc là **tuỳ chọn** (FR-T051-1) |
| Backend thật | `travel-backend` `origin/main` `47385e4`: `ItineraryController.get`, `ItineraryResponse` (khớp v0.11). Staging 22/12: `GET itinerary` → `200` (`2026-12-22-staging-luong-ai.md`) |
| Consumer | `afp-app` là consumer duy nhất của §2.7 |
| Kiến trúc | Master plan §2 (đổi bản giả sang backend bằng một dòng override) · rule 03 (luật lớp) · rule 04 (dữ liệu thiếu, 4 trạng thái) |
| Chain | 1/2 TASK-051 đọc · 2/2 sửa (chờ B-13) |

## 3. Yêu cầu chức năng

**FR-T051-1: Đọc lịch trình từ máy chủ.** `RemoteItineraryRepository.load(tripId)` gọi `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` qua `ApiClient`. DTO đọc shape v0.11 mà backend đang trả:
- `Activity` trong v0.11 không có `version`, `position`, `kind`, `durationMinutes`, `backup`, `note`, `budgetVnd`. Các field này nằm ở RD §3.3, nên DTO đọc chúng là **tuỳ chọn**.
- Khi vắng, mapper suy ra như sau:
  - `kind` lấy từ `place.type` (`attraction`, `dining`, `lodging`); giá trị lạ thì là `unknown`.
  - `position` là thứ tự trong `activities` (backend xếp theo `startTime`, v0.11 §3.3), đếm từ 1.
  - `version` của hoạt động lấy `Itinerary.version`.
  - `durationMinutes` lấy `endTime − startTime`.
  - `backup`, `note`, `budgetVnd` là `null`.
- Field ngoài v0.11 và ngoài RD §3.3 thì bỏ qua (rule 04).

**FR-T051-2: RD-63 cho chuyến trên server.** Mọi dòng ở RD-11 đều là chuyến trên server (danh sách đọc `GET /trip/trips`, TASK-019). Vì vậy `_open` ở `lib/features/trips/presentation/trips_screen.dart` đổi thứ tự như sau:
- Chuyến đang có lượt AI chạy hoặc đang chờ chọn phương án trong `AppState`: giữ như cũ, mở RD-61 hoặc RD-62.
- Chuyến chưa có ngày đi (`_range(row) == null`): giữ như cũ, mở RD-31.
- Còn lại: **luôn** mở RD-63 nhánh server (`ItineraryScreen.summary`), kể cả khi `AppTripSource.resolve(row.id)` tìm thấy chuyến cục bộ cùng id. Lịch trong `AppState` không còn được dùng ở lối vào này.

RD-63 nhánh server đọc lịch qua FR-T051-1 rồi vẽ bằng `DayPlanView`, `saved = true`:
- Mỗi `Day` là một ngày.
- Mỗi `Activity` là một nơi: giờ bắt đầu, giờ kết thúc, tên nơi, cố định, cảnh báo.
- Ngày không có hoạt động vẫn hiện (AC-LT-24.3).
- Ngày bắt đầu lấy `days[0].date`. Số người lấy `TripSummary.travelerCount`; nếu thiếu thì hiện 1, đúng dòng "Chưa có số người" ở page spec.
- Tên thành phố lấy từ tên điểm đến của chuyến trên `TripSummary`.

**FR-T051-3: Sau khi chọn phương án.** Ở RD-62, chọn phương án xong (`select` → `Ok`), app mở RD-63 theo FR-T051-2 bằng `tripId` trên server, không mở lịch dựng từ `AppState` nữa. Lời gọi `AppScope.savePlan` vẫn giữ: hàm này xoá `AppState.results` (`lib/app/app_state.dart:503`), nhờ vậy RD-11 không mở lại RD-62 cho chuyến vừa chọn. Bản chép trong `AppState` chỉ còn phục vụ các lối vào ngoài phạm vi (A3). Thanh báo "Đã lưu lịch trình" giữ nguyên.

**FR-T051-4: RD-57 đọc hoạt động thật.** Chạm một nơi ở RD-63 (FR-T051-2) mở RD-57 với `activityId` là `Activity.id` (UUID) của server. RD-57 tìm hoạt động trong `load(tripId)`. Ở nhánh server, RD-57 ẩn hàng Ghi chú khi `note = null`, ẩn hàng Ngân sách khi `budgetVnd = null`, ẩn hàng Nơi dự phòng khi `backup = null`. Không cần phân biệt field vắng với field `null`. Lý do: ở phiếu này cả ba hàng đều không sửa được (FR-T051-5), nên hàng rỗng cũng không có gì để thêm vào. Backend hiện chưa gửi ba field này, nên ba hàng đang ẩn. Khi backend gửi giá trị theo handoff mục A, hàng nào có giá trị sẽ tự hiện, không cần sửa app. Cách hiện hàng rỗng để thêm mới thuộc phiếu 2/2.

**FR-T051-5: Sửa chưa hỗ trợ.** Các hàm `updateActivity`, `reorderDay`, `deleteActivity`, `undo`, `searchPlaces`, `swapBackup` của repository thật không gọi mạng. Chúng trả `Err(UnsupportedFailure())`. Ở RD-63 và RD-57, lỗi này hiện snackbar "Chưa sửa được lịch trình trên máy chủ. Tính năng sẽ có ở bản sau." (§11 Q1), và giá trị trên màn giữ như cũ.

**FR-T051-6: Gắn bản thật.** `devOverridesWith`, `remoteOverridesWith` trong `lib/core/di/data_overrides.dart` gắn `RemoteItineraryRepository`, bỏ `itineraryRepositoryOverride` giả khỏi app. `lib/app/app.dart` không override lại repository trong `ProviderScope` con nữa. `FakeItineraryRepository` chỉ còn test dùng.

## 4. Giao diện & Trạng thái

Màn RD-63 lịch đã lưu (`specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md`, export `rd-63-lich-tung-ngay-tuy-chinh.png` và `@states.png`) và RD-57 (`rd-57-chi-tiet-hoat-dong.md`, export `rd-57-chi-tiet-hoat-dong.png` và `@states.png`). Không đổi bố cục. Phiếu này đổi nguồn dữ liệu, thêm trạng thái tải, lỗi và mất mạng cho nhánh server của RD-63. Trạng thái dùng `AsyncStateView` của `core` (TASK-003, MASTER §6).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang `load` | Khung xương sau 300 ms (MASTER §6) | Không |
| Có lịch | `200` | `DayPlanView` đủ ngày, nơi, cảnh báo | Chạm nơi mở RD-57 |
| Rỗng: chuyến chưa có lịch | `404 ITINERARY_NOT_FOUND` | Khối hiện có của RD-63 khi chuyến chưa có lịch: biểu tượng, `L10n.tripIdle`, nút "Thông tin chuyến" | Nút mở RD-31 của chuyến |
| Ngày còn trống (RD-63g) | `Day.activities = []` | Đúng trạng thái ngày trống hiện có của `DayPlanView` | Không đổi |
| Lỗi | `ServerFailure`, `ApiFailure` khác, body lạ | `messageVi` của server; body lạ thì "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" gọi lại `load` |
| Chuyến không còn | `404 TRIP_NOT_FOUND` | "Không tìm thấy chuyến đi." | Không có "Thử lại"; nút quay lại |
| Mất mạng | `OfflineFailure`, `NetworkFailure` | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| Hết phiên | `UnauthenticatedFailure` | Theo luồng hết phiên của `AccountScope` | Không đổi |
| Bấm sửa | `UnsupportedFailure` | Snackbar §11 Q1 | Không |
| Thiếu giờ mở cửa, đánh giá | `openingHours.status = unknown`, `rating = null` | "chưa xác định" như RD-57i hiện có (AC-LT-24.4) | Không |

Cỡ chữ 130%, vùng chạm ≥48dp: giữ như `DayPlanView` và RD-57 hiện có.

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (v0.11 §2.7)

**Request**

| Vị trí | Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| path | `tripId` | UUIDv7 | ✔ | Chuyến của người đang đăng nhập |
| header | `Authorization` | `Bearer <ID token>` | ✔ | Do interceptor gắn |

Không có body, không cần `Idempotency-Key`.

**Response `200`**: `{ success: true, data: Itinerary }`. Trong bảng dưới, "RD" là field của RD §3.3, đọc khi có (FR-T051-1). Field v0.11 mà app không dùng (`sourceOptionKind`, `timezone`, `mismatch`, `unscheduledSuggestions`, `lodgingOptions`, `costEstimate`, `selectedAt`, `updatedAt`, `isIntercityTravelDay`, `diningOptions`, `isManuallyEdited`) thì không đọc.

| Field | Kiểu | Null | Nguồn | App dùng |
|---|---|---|---|---|
| `tripId` | UUIDv7 | — | v0.11 §3.9 | khoá |
| `version` | integer ≥ 1 | — | v0.11 §3.9 | `version` của hoạt động khi vắng |
| `days[]` | `Day[]` | — | v0.11 §3.9 | |
| `days[].date` | `YYYY-MM-DD` | — | v0.11 §3.3 | ngày |
| `days[].dayIndex` | integer | — | v0.11 §3.3 | |
| `days[].destinationId` | UUIDv7 | — | v0.11 §3.3 | |
| `days[].activities[]` | `Activity[]` | — | v0.11 §3.3 | theo `startTime` tăng dần |
| `days[].legs[]` | `Leg[]` | — | v0.11 §3.3 | DTO giữ `id`, `fromActivityId`, `toActivityId`, `transportMode` như TASK-028; vẽ chặng thuộc TASK-030 |
| `…activities[].id` | UUIDv7 | — | v0.11 §3.4 | mở RD-57 |
| `…activities[].date` | `YYYY-MM-DD` | — | v0.11 §3.4 | |
| `…activities[].startTime`, `endTime` | `HH:mm` | — | v0.11 §3.4 | giờ |
| `…activities[].place` | `Place` | — | v0.11 §3.4, `place-api.md` §3 | `id`, `destinationId`, `type`, `name`, `rating`, `ratingCount`, `openingHours`, `price`, `providerUrl` như DTO hiện có |
| `…activities[].isPinned` | boolean | — | v0.11 §3.4 | cố định |
| `…activities[].warnings[]` | `{ type, relatedActivityId }` | — | v0.11 §3.4 | `type` ∈ `time_overlap` · `outside_opening_hours` · `opening_hours_unknown` |
| `…activities[].version` | integer | vắng | RD | |
| `…activities[].position` | integer | vắng | RD | |
| `…activities[].kind` | enum | vắng | RD | |
| `…activities[].durationMinutes` | integer | ✔ / vắng | RD | |
| `…activities[].backup` | `{ place }` | ✔ / vắng | RD | |
| `…activities[].note` | string, PII | ✔ / vắng | RD | không log |
| `…activities[].budgetVnd` | integer | ✔ / vắng | RD | |
| `…warnings[].suggestedStartTime` | `HH:mm` | ✔ / vắng | RD | |
| `place.origin` | enum | vắng | RD | |

**Lớp app**
- `lib/features/itinerary/data/itinerary_api.dart`: `ItineraryApi.getItinerary(tripId)` cùng đường dẫn hằng `ItineraryApiPaths.itinerary(tripId)`.
- `lib/features/itinerary/data/remote_itinerary_repository.dart`: `RemoteItineraryRepository implements ItineraryRepository`.
- `lib/features/itinerary/state/saved_itinerary_controller.dart`: provider theo `tripId`, trả `AsyncValue<Itinerary>` cho RD-63 nhánh server.
- `lib/features/itinerary/presentation/itinerary_plan_days.dart`: đổi `Itinerary` → `List<PlanDay>` cho `DayPlanView`. `Stop` thêm `String? activityId` để giữ UUID của server.

## 5b. Data model & Migration

n/a: phiếu không lưu gì trên máy, chỉ đọc server rồi giữ trong bộ nhớ của provider.

## 6. Quy tắc nghiệp vụ & Biên

1. Server là nguồn chân lý. RD-63 nhánh server không ghi gì vào `AppState`.
2. Thiếu không hiện 0: giờ mở cửa, đánh giá, giá thiếu thì ghi "chưa xác định" (BR-01, rule 04).
3. Ngày trống hợp lệ và vẫn hiện (AC-LT-24.3).
4. Thứ tự trong ngày theo mảng server trả. Không tự sắp lại.
5. `kind` suy từ `place.type`. `type` lạ thì là `unknown` và thẻ hiện như nơi tham quan, đúng cách mapper hiện có xử lý giá trị lạ.
6. Mỗi lần mở RD-63 và mỗi lần bấm "Thử lại" đều gọi lại `GET`. Không cache giữa hai lần mở.
7. Không log `note`, tên nơi hay toạ độ.
8. Không có dữ liệu giả: mọi trạng thái đến từ phản hồi thật, hoặc từ `Failure` của `ApiClient`.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Trạng thái Rỗng §4 (không hiện thông báo lỗi) |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | "Chuyến không còn" §4 |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Hết phiên |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. | Hết phiên |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | Lỗi + "Thử lại" |
| (mất mạng) | — | Không có kết nối mạng. Kiểm tra kết nối rồi thử lại. | — | Mất mạng + "Thử lại" |
| (app) `UnsupportedFailure` | — | §11 Q1 | — | Snackbar, giữ giá trị cũ |

## 8. NFR liên quan

- Rule 04: đủ 4 trạng thái; `messageEn` null thì dùng `messageVi`.
- Quyền riêng tư (§D rule 00): không log `note`, token, vị trí.
- Coverage: RD-63 ngay sau khi chọn phương án thuộc luồng tạo chuyến, ngưỡng ≥85% (rule 02) cho các file mới ở `data/`, `state/`.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN RD-63 mở một chuyến trên server, THE SYSTEM SHALL gọi `GET /itinerary/trips/{tripId}/itinerary` một lần và hiện đủ ngày, nơi, giờ theo phản hồi.
- **AC-02** WHEN phản hồi có `Activity` không kèm `version`, `position`, `kind`, `note`, `budgetVnd`, `backup` (shape v0.11), THE SYSTEM SHALL đọc thành công, suy `kind` từ `place.type`, `position` theo thứ tự mảng, `version` từ `Itinerary.version`.
- **AC-03** WHEN một ngày có `activities = []`, THE SYSTEM SHALL vẫn hiện ngày đó ở trạng thái ngày còn trống.
- **AC-04** WHEN server trả `404 ITINERARY_NOT_FOUND`, THE SYSTEM SHALL hiện khối chuyến chưa có lịch kèm nút "Thông tin chuyến", không hiện thông báo lỗi.
- **AC-05** WHEN `load` thất bại vì mất mạng hoặc lỗi server, THE SYSTEM SHALL hiện trạng thái tương ứng có "Thử lại", và bấm "Thử lại" gọi lại `GET`.
- **AC-06** WHEN người dùng chọn xong phương án ở RD-62, THE SYSTEM SHALL mở RD-63 đọc từ server theo `tripId` đã chọn.
- **AC-07** WHEN người dùng chạm một nơi ở RD-63 nhánh server, THE SYSTEM SHALL mở RD-57 với `Activity.id` của server, và ẩn từng hàng Ghi chú, Ngân sách, Nơi dự phòng khi giá trị tương ứng (`note`, `budgetVnd`, `backup`) là `null`.
- **AC-08** WHEN người dùng thực hiện một thao tác sửa ở RD-63 hoặc RD-57 nhánh server, THE SYSTEM SHALL không gọi mạng, hiện snackbar "chưa hỗ trợ", và giữ nguyên giá trị trên màn.
- **AC-09** WHERE app chạy bản dev, staging hay prod, THE SYSTEM SHALL dùng `RemoteItineraryRepository`, không dùng `FakeItineraryRepository`.
- **AC-10** WHEN người dùng mở từ RD-11 một chuyến đã có ngày đi, không có lượt AI đang chạy hay chờ chọn, THE SYSTEM SHALL mở RD-63 đọc từ server, kể cả khi `AppState` có chuyến cục bộ cùng id.

## 10. Test Cases

Smoke path liên quan trong `specs/afp-app/docs/specs/TEST_PLAN.md`: **SP-03** "Chọn và lưu → tắt app → mở lại · lịch trình còn nguyên" (FL-15) và **SP-08** "Mở Chuyến đi của tôi (staging)". TC-07, TC-11, TC-12, TC-13 là phần tự động của SP-03.

| ID | Lớp | Mô tả | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, `test/features/itinerary/data/remote_itinerary_repository_test.dart` | Parse một body đúng shape `ItineraryResponse` của `47385e4` (activity không có `version`, `position`, `kind`) | Ra `Itinerary`: `kind = attraction` khi `place.type = attraction`, `position = 1, 2` theo mảng, `version` hoạt động = `version` lịch, `note`, `budgetVnd`, `backup` = `null` | AC-02 |
| TC-02 | unit, cùng file | Body có thêm field RD (`kind = dining`, `note = "Đặt bàn"`, `budgetVnd = 200000`) | Ưu tiên giá trị server gửi: `kind = dining`, `note`, `budgetVnd` đúng | AC-02, FR-T051-4 |
| TC-03 | unit, cùng file | Ngày có `activities: []` và `place.type` lạ (`"spa"`) | Ngày vẫn có trong danh sách; `kind = unknown`, không lỗi | AC-03 |
| TC-04 | unit, cùng file (adapter HTTP giả trong `test/`) | `load` gọi đúng `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` | Đúng một request, đúng method và path, không gửi body | AC-01 |
| TC-05 | unit, cùng file | `404 ITINERARY_NOT_FOUND` · `404 TRIP_NOT_FOUND` · mất mạng · `500` | Lần lượt `ApiFailure(code: ITINERARY_NOT_FOUND)` · `ApiFailure(code: TRIP_NOT_FOUND)` · `OfflineFailure` · `ServerFailure` | AC-04, AC-05 |
| TC-06 | unit, cùng file | Gọi `updateActivity`, `deleteActivity`, `reorderDay`, `undo`, `searchPlaces`, `swapBackup` | Mỗi hàm trả `Err(UnsupportedFailure())`, adapter không nhận request nào | AC-08 |
| TC-07 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` | RD-63 nhánh server: đang tải → có lịch; lỗi → "Thử lại" gọi lại; mất mạng; `ITINERARY_NOT_FOUND` → khối chưa có lịch | Đủ 4 trạng thái theo §4; "Thử lại" gọi `load` lần 2 | AC-01, AC-04, AC-05, rule 04 · SP-03 |
| TC-08 | widget, cùng file | Chạm nơi đầu tiên → RD-57; hoạt động có `note = null`, `budgetVnd = null`, `backup = null` | RD-57 mở đúng `Activity.id`; không có hàng Ghi chú, Ngân sách, Nơi dự phòng | AC-07 |
| TC-09 | widget, cùng file | Ở RD-57 nhánh server, đổi giờ | Snackbar "chưa hỗ trợ", giờ trên màn giữ nguyên | AC-08 |
| TC-10 | unit, cùng file | Đọc `itineraryRepositoryProvider` từ `devOverrides` và `remoteOverrides` | Là `RemoteItineraryRepository` | AC-09 |
| TC-11 | staging, `test/staging/itinerary_staging_test.dart` | Không token: `GET` → `UnauthenticatedFailure`. Có `STAGING_ID_TOKEN` + `STAGING_TRIP_ID` (chuyến đã chọn phương án): `load` → `Ok`, ≥1 ngày, mọi hoạt động có `id`, giờ, tên nơi | Đúng như mô tả; thiếu biến thì bỏ qua | AC-01, AC-02 · SP-03 · eval (rule 07): lịch trình do AI tạo đọc được trọn |
| TC-12 | widget, `test/features/itinerary_options/options_screen_remote_test.dart` (sửa) | Chọn phương án → `Ok` | Màn kế là RD-63 nhánh server với đúng `tripId`; `AppState.results = null` | AC-06 · SP-03 |
| TC-13 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` | RD-11 có một dòng đã có ngày đi; `AppState` có chuyến cục bộ mà `resolve(row.id)` trả về; không có lượt chạy hay chờ chọn. Chạm dòng đó | Mở RD-63 nhánh server, `load` được gọi với `row.id`; không mở `ItineraryScreen(trip:)` | AC-10 · SP-08 |

## 11. Giả định & Câu hỏi mở

- **Q1 (chờ Sang):** Câu snackbar khi bấm sửa, đề xuất "Chưa sửa được lịch trình trên máy chủ. Tính năng sẽ có ở bản sau." Design chưa có câu này. Không chốt thì dùng câu đề xuất.
- **Q2 (chờ Sang):** TC-11 cần biến `STAGING_TRIP_ID` mới (chuyến đã chọn phương án của tài khoản thử). Biến chỉ truyền qua `--dart-define`, không commit.
- **A1:** Field RD đọc là tuỳ chọn (FR-T051-1). Đây không phải tự thêm field: RD `itinerary.md` §3.3 là contract nền của dự án (CLAUDE.md), backend sẽ thêm theo handoff mục A.
- **A2:** `UnsupportedFailure` là một lớp con mới của `Failure` sealed trong `lib/core/result/failure.dart`, chỉ dùng ở app, không phải mã lỗi của contract. Nếu reviewer coi đây là đổi kiến trúc `core` thì dùng `ApiFailure` với mã nội bộ; nêu lại khi review.
- **A3:** Nhánh `ItineraryScreen(trip:)` từ `AppState` giữ nguyên cho các lối vào ngoài phạm vi (§1). Chuyến tạo từ RD-31 sau TASK-025 luôn có trên server, nên RD-11 đi nhánh server.
- **A4:** `Stop.activityId` là field thêm, nullable, trong `lib/core/models/models.dart`. Các phiếu khác không bị ảnh hưởng.
- **EB-1:** Handoff backend `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` · BLOCKERS B-13. Dòng ESC trong `afp-ecosystem/progress/ESCALATION.md` cần thêm qua PR travel-spec.

## 12. Files to Create/Modify

- lib/features/itinerary/data/itinerary_api.dart — tạo mới
- lib/features/itinerary/data/remote_itinerary_repository.dart — tạo mới
- lib/features/itinerary/state/saved_itinerary_controller.dart — tạo mới
- lib/features/itinerary/presentation/itinerary_plan_days.dart — tạo mới
- lib/features/itinerary/data/dto/itinerary_dto.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.freezed.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.g.dart — sửa
- lib/features/itinerary/data/itinerary_mapper.dart — sửa
- lib/features/itinerary/presentation/itinerary_screen.dart — sửa
- lib/features/itinerary/presentation/day_plan_view.dart — sửa
- lib/features/itinerary/presentation/activity_detail_screen.dart — sửa
- lib/features/itinerary_options/presentation/options_screen.dart — sửa
- lib/core/models/models.dart — sửa
- lib/core/result/failure.dart — sửa
- lib/core/di/data_overrides.dart — sửa
- lib/app/app.dart — sửa
- lib/core/l10n/arb/app_vi.arb — sửa
- lib/core/l10n/gen/app_localizations.dart — sửa
- lib/core/l10n/gen/app_localizations_vi.dart — sửa
- test/features/itinerary/data/remote_itinerary_repository_test.dart — tạo mới
- test/features/itinerary/presentation/itinerary_server_screen_test.dart — tạo mới
- test/staging/itinerary_staging_test.dart — tạo mới
- lib/features/trips/presentation/trips_screen.dart — sửa
- test/features/itinerary_options/options_screen_remote_test.dart — sửa
- test/core/di/data_overrides_test.dart — sửa (Type B TC-15 hai ca: kỳ vọng `RemoteItineraryRepository`, bỏ scope con của app theo AC-09; Sang chốt 23/12)
- test/itinerary_flow_test.dart — sửa (Type B ba ca: RD-11 mở nhánh server theo AC-10, màn summary đọc máy chủ theo FR-T051-2; Sang chốt 23/12)
