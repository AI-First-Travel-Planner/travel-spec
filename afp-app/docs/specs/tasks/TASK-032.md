# TASK-032: RD-18 — Thêm vào lịch: tìm nơi tham quan, quán ăn, chỗ ở, gõ để tìm, nơi chưa có thời lượng

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (1/2) — **TASK-032 tấm tìm và thêm nơi có sẵn** → TASK-033 nhập thủ công, ghim vị trí
**Dependencies**: TASK-028 (blocks) — `ItineraryRepository`, `FakeItineraryRepository`, DTO, mapper lịch trình, `AppItinerarySource` (RD-63 vẫn là `Trip` cục bộ, ghi ngược về `Stop`) · TASK-029 (blocks) — `searchPlaces` (mô phỏng `itinerary.md` §2.2), `PlaceSearchResultDto`, `PlaceCandidate`, fixture `assets/fixtures/itinerary/places_trip_b0001.json`; phiếu này mở rộng chứ không viết DTO thứ hai cho cùng endpoint · TASK-028, TASK-029, TASK-030, TASK-031 (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart`, `lib/features/itinerary/domain/itinerary_repository.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart`, `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/fake_itinerary_repository.dart`, `lib/core/l10n/strings.dart` · TASK-033, TASK-034 (file) — sửa tiếp `add_to_itinerary_sheet.dart` và `schedule_sheet.dart` của phiếu này
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `lib/core/l10n/strings.dart` (028, 029, 030, 031, 033, 034, 040, 041, 042) · `test/fixtures_contract_test.dart` (028, 029, 034, 037, 038, 039) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 030, 031, 034, 039) · `lib/features/itinerary/data/fake_itinerary_repository.dart` (028, 029, 033) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (033, 034) · `lib/features/itinerary/domain/itinerary_repository.dart` (028, 029) · `lib/features/itinerary/data/itinerary_mapper.dart` (028, 029) · `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (028, 029) · `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` (028, 029) · `lib/features/itinerary/data/dto/itinerary_dto.dart` (028, 029) · `test/features/itinerary/add_to_itinerary_data_test.dart` (033) · `test/app_itinerary_source_test.dart` (028) · `lib/features/itinerary/domain/itinerary.dart` (028) · `lib/core/shared/schedule/schedule_sheet.dart` (033) · `lib/app/app_itinerary_source.dart` (028) · `assets/fixtures/itinerary/places_trip_b0001.json` (029). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).
**Ghi chú 23/12 (Sang chốt)**: nút cộng nổi RD-63 (vị trí, hình, nhãn "Thêm vào ngày {n}") do TASK-052 đặt, chạm mở tấm thêm cũ. Phiếu này thay nội dung chạm bằng menu RD-63l như FR-T032-2. Ledger `docs/progress/journal/2026-12-23-task-052-rd63-artboard.md`.

## 1. Mục đích & Phạm vi

Ở lịch đã lưu (RD-63), nút thêm hiện chỉ mở một tấm có bốn tên viết cứng (`_addActivitySheet`, `lib/features/itinerary/presentation/day_plan_view.dart:293`). Phiếu này thay bằng luồng của RD-18, chạy bằng dữ liệu giả:

- Nút cộng nổi "Thêm vào ngày {n}" và menu (RD-63l) mở tấm RD-18 đúng loại đã chọn.
- Tấm RD-18 theo loại: nơi tham quan (RD-18), quán ăn (RD-18b), chỗ ở (RD-18c). Gõ để tìm trong mọi loại (RD-18e), "Tìm gần đây", "Chưa xếp giờ".
- Chọn nơi tham quan hoặc quán ăn mở tấm "Thêm vào chuyến đi" (RD-63m, đặt ở `lib/core/shared/schedule/` để TASK-033, TASK-034 dùng lại), chọn ngày, giờ, thời lượng rồi thêm. Nơi chưa có thời lượng (RD-18f) phải chọn "Ở lại bao lâu?" hoặc "Chưa xác định ngày giờ".
- Chọn chỗ ở thì đổi chỗ ở của chuyến, snackbar có "Hoàn tác".
- Mục "Chưa xếp giờ" ở RD-63 (để nơi vừa thêm không ngày giờ có chỗ hiện, AC-LT-27.1).
- Repository lịch trình giả của TASK-028, TASK-029 thêm: tìm có chữ, thêm hoạt động, xếp gợi ý vào ngày, đổi chỗ ở.

**Ngoài phạm vi:**
- Nhập thủ công (RD-18g), ghim vị trí (RD-18h): TASK-033. Ở phiếu này hai nút chân tấm "Ghim vị trí", "Nhập thủ công" có mặt nhưng tắt.
- Tour (RD-18d), RD-19: TASK-034. Chip "Tour" và mục menu "Tìm tour" có mặt; chọn chip Tour thì hiện trạng thái "Loại chưa có dữ liệu"; dòng tour trong kết quả gõ để tìm chưa hiện.
- Mục "Dự phòng", "Loại địa điểm", "Bạn sẽ làm gì ở đây?" trong tấm RD-63m; hộp "Chọn giờ hoạt động" hai cột (RD-63n).
- Mục menu "Di chuyển", "Chi tiêu", "Quét hoá đơn", "Check-in" của nút cộng: phiếu RD-58, RD-22, RD-54, RD-50.
- Phương án đang xem (RD-63e, `saved = false`): giữ tấm cũ, vì chưa có lịch để thêm vào.
- Thêm từ ngoài chuyến (M02), nối backend staging.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-30 (`PRD.md:511`): AC-LT-30.1, 30.2, 30.3, 30.6, 30.7 · FR-LT-27 (`PRD.md:478`): AC-LT-27.1, 27.2, 27.3 · FR-LT-29 AC-LT-29.3 (đổi chỗ ở, Hoàn tác) · R-05.1, R-05.4, BR-01 |
| Feature List v1.6 | F-30 (Must), F-27 (Must), F-29 · SCR-EU-18, SCR-EU-M01 |
| USERFLOW v1.1 | UF-05 (sửa lịch trình) |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (khung RD-18, 18b, 18c, 18e, 18f; Trạng thái, Dữ liệu hiển thị, Tiêu chí hiển thị) · `rd-63-lich-tung-ngay-tuy-chinh.md` (RD-63l nút cộng, RD-63m tấm "Thêm vào chuyến đi", mục "Chưa xếp giờ") · export `exports/screens/rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png` · prototype `spikes/design/man-18.js` (`OVER.add18`, `row18`, `res18`, `keep18`, `bed18`) · `MASTER.md` §5, §6, §7 |
| Contract (nháp, mô phỏng) | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.1 (`unscheduledSuggestions`, `tourId`), §2.2, §2.3, §2.7, §2.10, §2.19, §3.1, §3.3, §3.4, §4, §5 |
| Kiến trúc | TASK-028 (`ItineraryRepository`, `AppItinerarySource`, `ItineraryEdit`, `undo`), TASK-029 (`searchPlaces`, `PlaceSearchResultDto`) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-032: tìm, thêm nơi có sẵn, đổi chỗ ở, "Chưa xếp giờ", tấm RD-63m dùng chung. TASK-033: nhập thủ công, ghim vị trí (dùng lại tấm RD-18, RD-63m, `addActivity`) |

## 3. Yêu cầu chức năng

- **FR-T032-1 — Mở rộng repository lịch trình giả.**
  - `searchPlaces` (TASK-029) thêm tham số tuỳ chọn `q`, `limit` (mặc định 20), `offset`, `includeTours` (mặc định `false`, giữ hành vi của TASK-029). `PlaceCandidate` thêm `ratingCount`, `openingHours`, `visitDuration`, `price`, và `tour` (dòng `kind = tour`, đọc `TourSummary` của `tour.md` §3.1) — DTO `PlaceSearchResultDto` thêm đúng các field đó, field lạ bỏ qua, `kind` lạ bỏ dòng. Có `q` thì bỏ `kind`, khớp không phân biệt hoa thường; `q` không dấu khớp tên có dấu, `q` có dấu so đúng dấu (AC-LT-30.2); `q` quá 100 ký tự trả `422 PLACE_QUERY_INVALID`. Chuyến cục bộ gọi không kèm `destinationId` thì đọc cùng fixture mẫu (§11 Q4); gọi kèm `destinationId` (tấm dự phòng của TASK-029) giữ hành vi rỗng như cũ.
  - `Itinerary` thêm `unscheduledSuggestions` (`id`, `place`, `reason`) và `ItineraryActivity` thêm `tourId`; DTO, mapper đọc hai field này (TASK-028 đang ghi "không đọc").
  - `ItineraryRepository` thêm `addActivity(tripId, NewActivity, {idempotencyKey})` (§2.3), `scheduleSuggestion(tripId, suggestionId, {date, startTime, durationMinutes, idempotencyKey})` (§2.7), `replaceActivityPlace(tripId, activityId, {version, placeId})` (§2.10); trả `Result<ItineraryEdit>`; `undo` dùng lại của TASK-028. `NewActivity` mang đủ field body §2.3: `source` (`catalog`·`manual`·`pinned`·`tour`), `placeId`, `tourId`, `custom`, `date`, `startTime`, `durationMinutes`. Bản giả: thời lượng thiếu và `startTime = null` thì vào `unscheduledSuggestions`, có `unscheduledSuggestionId`; `version` lịch +1; cùng `idempotencyKey` gọi lại trả đúng kết quả cũ, không thêm lần hai; `itineraryVersion` cũ trả `409 ITINERARY_VERSION_CONFLICT`.
  - `AppItinerarySource.write` (TASK-028) tạo `Stop` mới cho hoạt động mới (`StopKind` theo `kind`: `attraction`, `tour` → `spot`; `dining` → `eat`; `lodging` → `bed`) và đổi tên `Stop` khi nơi bị thay.
- **FR-T032-2 — Lối vào RD-63l.** Lịch đã lưu có nút cộng nổi góc dưới phải, nhãn trợ năng "Thêm vào ngày {n}". Chạm mở menu bốn mục "Địa điểm tham quan", "Tìm tour", "Khách sạn, nơi lưu trú", "Nhà hàng"; mỗi mục mở tấm RD-18 với chip Tham quan, Tour, Chỗ ở, Ăn uống. Nút "Thêm hoạt động vào ngày {n}" ở ngày còn trống (lịch đã lưu) mở cùng menu. Phương án đang xem giữ `_addActivitySheet` cũ.
- **FR-T032-3 — Tấm RD-18 theo loại (RD-18, 18b, 18c).** Đầu tấm "{Địa điểm | Quán ăn | Chỗ ở | Tour} tại {điểm đến}", dòng phụ "Thêm vào ngày {n}", nút đóng. Ô tìm "Nhập tên địa điểm", nút xoá chữ khi có chữ. Chưa gõ: bốn chip Tham quan, Ăn uống, Chỗ ở, Tour; tiêu đề "Nơi gợi ý", "Quán ăn gợi ý", "Chỗ ở gợi ý", "Tour gợi ý". Mỗi dòng: icon theo loại, tên, điểm đánh giá (thiếu thì ẩn); nơi tham quan, quán ăn: "Mở cửa 07:00–17:30" hoặc "Chưa có giờ mở cửa"; chỗ ở: "{giá} một đêm", giá thiếu "chưa xác định"; thiếu thời lượng thêm dòng "Chưa có thời lượng". Nơi đã có trong lịch ghi "Đã có trong ngày {n}" (so `place.id` với hoạt động trong lịch); chỗ ở đang dùng ghi "Đang chọn", không chạm được. Địa chỉ, ảnh, khoảng cách: contract không có, ẩn. Chân tấm: "Ghim vị trí", "Nhập thủ công" (tắt ở phiếu này).
- **FR-T032-4 — Gõ để tìm, Tìm gần đây, Chưa xếp giờ (RD-18e).** Gõ thì ẩn chip, chờ ngừng gõ 300 ms rồi tìm mọi loại, một danh sách chung; kết quả cũ bị bỏ khi gõ tiếp. Không có kết quả: nhân vật và "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." (AC-LT-30.3). "Tìm gần đây": tối đa bốn chip, nút "Xoá hết"; chỉ nhớ chữ đã dẫn tới một nơi được chọn (AC-LT-30.7); chạm chip điền lại chữ đó. Mục "Chưa xếp giờ" ở tấm (khi chip Tham quan hoặc Ăn uống) và ở RD-63 dưới danh sách ngày: mỗi dòng icon đồng hồ cát, tên, "Chọn ngày và giờ để đưa vào lịch" (ở RD-63 thêm nút "Đưa vào lịch"); chạm mở RD-63m, xác nhận gọi `scheduleSuggestion`. Không có gợi ý thì ẩn mục (AC-LT-27.3).
- **FR-T032-5 — Tấm "Thêm vào chuyến đi" (RD-63m, RD-18f), `lib/core/shared/schedule/schedule_sheet.dart`.** Vào: tên nơi, thời lượng sẵn có (có thể thiếu), giờ mở cửa có hay thiếu, danh sách ngày, ngày đang chọn, giờ gợi ý. Hiện: thẻ chuyến (tên, khoảng ngày); "Thêm thành" hai chip "Xếp vào ngày", "Chưa xác định ngày giờ"; "Chọn ngày" (chip mỗi ngày); "Giờ bắt đầu" (bước 15 phút; mặc định ngay sau hoạt động cuối của ngày, ngày trống 09:00); "Ở lại bao lâu?" (30 phút tới 4 giờ, nấc 15 phút). Giờ mở cửa thiếu: "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi". Thời lượng thiếu (RD-18f): "Chưa có thời lượng tham quan, bạn chọn giúp nhé.", nút "Thêm vào chuyến đi" khoá tới khi chọn thời lượng. "Chưa xác định ngày giờ" ẩn ngày, giờ, thời lượng và mở nút. Trả `ScheduleChoice { date?, startTime?, durationMinutes? }`; widget không biết repository. RD-18 nhận lựa chọn, gọi `addActivity` (`source = catalog`) với một `Idempotency-Key` UUIDv7 sinh mỗi lần xác nhận, "Thử lại" giữ key. Xong: đóng hai tấm, snackbar "Đã thêm vào {ngày}" (AC-LT-30.6); "Chưa xác định ngày giờ" thì nơi hiện ở mục "Chưa xếp giờ" (AC-LT-27.1). Lưu chữ đang tìm vào "Tìm gần đây".
- **FR-T032-6 — Đổi chỗ ở (RD-18c).** Chạm một chỗ ở không "Đang chọn": lịch có hoạt động `kind = lodging` trong ngày đang xem thì gọi `replaceActivityPlace` (§2.10); chưa có thì `addActivity` (`source = catalog`) vào ngày đang xem, `startTime` 21:00, thời lượng theo nơi hoặc 60 phút khi thiếu (§11 A5). Xong: đóng tấm, dòng "Đêm" ở RD-63 hiện tên chỗ ở mới (đọc `Stop` loại `bed` của ngày, không còn viết cứng "Khách sạn trung tâm"), snackbar "Đã đổi chỗ ở sang {tên}" kèm "Hoàn tác" gọi `undo` với `undoToken` vừa nhận. Lưu chữ đang tìm vào "Tìm gần đây".

## 4. Giao diện & Trạng thái

Màn: tấm RD-18 (khung RD-18, 18b, 18c, 18e, 18f) theo `specs/afp-design/app/pages/rd-18-them-vao-lich.md`, export `exports/screens/rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png`; tấm RD-63m, nút cộng RD-63l, mục "Chưa xếp giờ" theo `rd-63-lich-tung-ngay-tuy-chinh.md`. Đối chiếu prototype `spikes/design/man-18.js`. Lối vào: `lib/features/itinerary/presentation/day_plan_view.dart` (thay `_addActivitySheet` cho lịch đã lưu). Component theo MASTER: `BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `Button`, `IconButton`, `Snackbar`, `Mascot`, `StateView`. Chip "Tìm gần đây" có "Xoá hết" chưa có trong MASTER: `ChipGroup` + nút chữ, không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang tìm | Khung xương danh sách (MASTER §6) trong vùng danh sách | Không |
| Theo loại | Chưa gõ, có dữ liệu | Chip đang chọn, "Nơi gợi ý" / "Quán ăn gợi ý" / "Chỗ ở gợi ý" | Chọn nơi |
| Gõ để tìm | Có chữ | Danh sách chung, không chip | Chọn nơi |
| Loại chưa có dữ liệu (rỗng) | Chưa gõ, rỗng | "Chưa có dữ liệu của {điểm đến}. Bạn có thể nhập thủ công." | (Nhập thủ công: TASK-033) |
| Không thấy kết quả (rỗng) | Có chữ, rỗng | Nhân vật, "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | (Nhập thủ công: TASK-033) |
| Lỗi | `ServerFailure`, `ApiFailure` | `StateView.failure` trong vùng danh sách; ô tìm, chip, hai nút chân vẫn hiện | "Thử lại" |
| Mất mạng | `OfflineFailure` | `StateView.failure` mất mạng trong vùng danh sách | "Thử lại" |
| Nơi chưa có thời lượng (RD-18f) | RD-63m với nơi thiếu thời lượng | "Chưa có thời lượng tham quan, bạn chọn giúp nhé."; nút khoá | Chọn thời lượng hoặc "Chưa xác định ngày giờ" |
| Đang thêm | Đang ghi | Nút "Thêm vào chuyến đi" bận, các nút khác tắt | Không |
| Thêm lỗi, mất mạng khi thêm | `Failure` khi ghi | Banner lỗi trong RD-63m, giữ lựa chọn | "Thử lại" (cùng key) |
| Sửa ở máy khác | `409 ITINERARY_VERSION_CONFLICT` | "vừa được sửa ở thiết bị khác" (MASTER §5), nút "Tải lại" | Đọc lại lịch, giữ tấm |
| Đổi chỗ ở xong | Ghi xong | Snackbar "Đã đổi chỗ ở sang {tên}" | "Hoàn tác" |

## 5. Giao diện tích hợp & Dữ liệu

Không gọi mạng. Bản giả mô phỏng (trích `itinerary.md` v0.1-draft); bản thật về sau parse cùng DTO.

**`GET /api/app/v1/place/trips/{tripId}/places`** (§2.2). Query: `kind` (`attraction`·`dining`·`lodging`·`tour`, tuỳ chọn; có `q` thì không gửi), `destinationId` (UUIDv7, tuỳ chọn), `q` (1–100), `limit` (1–50, mặc định 20), `offset` (≥0). Response `200`: `{ success, data: PlaceSearchResult[], pagination }`.

| Field (`PlaceSearchResult`, §3.4) | Kiểu | Nullable | App dùng (phần thêm so với TASK-029) |
|---|---|---|---|
| `kind` | enum | không | Loại dòng, icon |
| `place.id`, `name`, `type` | UUIDv7, string, enum | không | Đã có (TASK-029) |
| `place.rating` | number | có | Đã có (TASK-029) |
| `place.ratingCount` | integer | có | Hiện cạnh điểm |
| `place.openingHours` | object có `status` | có | "Mở cửa …" / "Chưa có giờ mở cửa" (§11 Q1) |
| `place.visitDuration` | `{ minutes, status }` | có | Thời lượng; thiếu: "Chưa có thời lượng" |
| `place.price` | `{ amountVnd, status, unit, isEstimate }` | có | Chỗ ở: "{giá} một đêm"; thiếu: "chưa xác định" |
| `tour` | `TourSummary` (`tour.md` §3.1) | có | Parse; TASK-034 hiện |

**`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.3). Header `Idempotency-Key`. Body: `itineraryVersion` (✔), `source` (✔), `placeId` (✔ khi `catalog`), `tourId` (✔ khi `tour`), `custom` (✔ khi `manual`, `pinned`), `date` (✔), `startTime` (`HH:mm` | null), `durationMinutes` (5–1.440 | null). Response `201`: `ItineraryResult` (§3.1): `itinerary`, `changedActivityIds`, `unscheduledSuggestionId` (nullable), `undo` (nullable).

**`POST …/itinerary/unscheduled-suggestions/{suggestionId}/schedule`** (§2.7). Header `Idempotency-Key`. Body: `itineraryVersion`, `date`, `startTime` (✔), `durationMinutes` (✔ khi thiếu thời lượng). Response `201`: `ItineraryResult`.

**`POST …/itinerary/activities/{activityId}/replacement`** (§2.10). Body: `version` (✔), `placeId` (✔). Response `200`: `ItineraryResult` có `undo`.

**`POST …/itinerary/undo`** (§2.19): dùng lại của TASK-028.

Đọc thêm từ `Itinerary` (§2.1): `unscheduledSuggestions[] { id, place, reason, date }`, `days[].activities[].tourId`.

Fixture `assets/fixtures/itinerary/places_trip_b0001.json` (TASK-029) thêm dòng: "Biển Mỹ Khê" (mock `itinerary.md` §5: "bien") và "Biển An Bàng" (dòng phiếu thêm vào fixture để "bien" ra hơn một nơi, không lấy từ mock), một nơi thiếu `visitDuration`, một nơi thiếu `openingHours`, ba chỗ ở `lodging` (một thiếu giá, `price.unit = per_room_night`), hai quán ăn, một dòng `kind = tour` chép ví dụ `tour.md` §2.1. Fixture lịch `itinerary_trip_b0001.json` (TASK-028) đã có một gợi ý chưa xếp giờ theo ví dụ §2.1.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. "Tìm gần đây" giữ trong state của app (§11 Q3). Lịch giả nằm trong bộ nhớ của `FakeItineraryRepository` và `AppItinerarySource`.

## 6. Quy tắc nghiệp vụ & Biên

- **AI đề xuất, người dùng quyết:** chỉ thêm khi người dùng xác nhận ở RD-63m; không dời giờ nơi khác (R-05.1).
- **Nơi chưa có thời lượng (R-05.4):** không vào ngày có giờ khi chưa chọn thời lượng. "Chưa xác định ngày giờ" gửi `startTime = null`, `durationMinutes = null`.
- **Nhãn thiếu, đúng chữ design:** "Chưa có giờ mở cửa", "Chưa có thời lượng", giá thiếu "chưa xác định"; điểm thiếu thì ẩn. Không hiện 0.
- **Khớp không dấu (AC-LT-30.2):** bỏ dấu (NFD, `đ` → `d`) chỉ khi chữ gõ không có dấu nào.
- **Tìm gần đây (AC-LT-30.7):** lưu khi chữ dẫn tới một nơi được chọn (thêm, đổi chỗ ở); trùng thì đưa lên đầu; tối đa bốn.
- **Chỗ ở đang dùng** không chạm được; nơi đã có trong lịch vẫn chạm được (thêm lần nữa là hợp lệ).
- **Idempotency:** key UUIDv7 (`lib/core/network/uuid_v7.dart`), sinh mỗi lần chạm "Thêm vào chuyến đi", "Thử lại" giữ key.
- **Không log** chữ tìm, tên nơi (rule 04, contract §2.2).
- **Điều hướng:** đóng tấm RD-18 về RD-63, không đổi gì. Đóng RD-63m về lại tấm RD-18, giữ chữ tìm.

## 7. Xử lý lỗi

Bản giả trả các mã dưới đây qua `MockScenario` hoặc khi đầu vào không hợp lệ.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_QUERY_INVALID` | 422 | Từ khoá tìm chưa hợp lệ. | Invalid search query. | Ô tìm giới hạn 100 ký tự nên hiếm; gặp thì hiện dưới ô tìm |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng tấm, snackbar `messageVi` |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Đóng tấm, snackbar `messageVi` |
| `ITINERARY_VERSION_CONFLICT` | 409 | theo GĐ1 `itinerary-api.md` §4.1 (contract nháp dẫn tới) | như cột trái | Câu MASTER §5 "vừa được sửa ở thiết bị khác" + "Tải lại" |
| `ITINERARY_VALIDATION_FAILED` + fieldError `ITINERARY_DURATION_OUT_OF_RANGE` | 422 | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. | Dưới "Ở lại bao lâu?" |
| `ITINERARY_PLACE_NOT_ALLOWED` | 422 (fieldError) | Địa điểm không thuộc điểm đến của chuyến đi. (GĐ1 `itinerary-api.md` §4.1) | Place is not in this trip's destinations. | Thêm, đổi chỗ ở: snackbar `messageVi`, giữ tấm. Bản giả không trả (§11 Q5); gặp khi nối backend |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | Không tìm thấy hoạt động. (GĐ1 `itinerary-api.md` §4.1) | Activity not found. | Đổi chỗ ở: snackbar `messageVi`, đọc lại lịch |
| `ITINERARY_SUGGESTION_NOT_FOUND` | 404 | Gợi ý này không còn. | This suggestion is no longer available. | Snackbar, đọc lại lịch |
| `ITINERARY_ACTIVITY_VERSION_CONFLICT` | 409 | Hoạt động này vừa được người khác sửa. | This activity was just changed by someone else. | Khi đổi chỗ ở: snackbar, đọc lại lịch |
| `ITINERARY_UNDO_EXPIRED` | 410 | Đã quá thời gian hoàn tác. | The undo window has passed. | Snackbar |
| `ITINERARY_UNDO_CONFLICT` | 409 | Không hoàn tác được vì lịch đã đổi tiếp. | Cannot undo because the itinerary changed since. | Snackbar, giữ lịch |
| Mất mạng | — | — | — | Tìm: `StateView` mất mạng + "Thử lại". Ghi: banner + "Thử lại", giữ lựa chọn |
| 5xx | 5xx | — | — | Như trên với `stateErrorMessage`; không lộ body thô |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho vùng danh sách; Idempotency-Key giữ nguyên khi thử lại; không log chữ tìm, tên nơi.
- Trợ năng: vùng chạm ≥48dp cho chip, dòng, nút xoá chữ, nút cộng nổi; cỡ chữ 130% không vỡ dòng nơi; nhãn trợ năng "Thêm vào ngày {n}", "Xoá chữ đang tìm", "Đóng".
- Coverage ≥70% toàn hệ (rule 02); hàm bỏ dấu, phần thêm của bản giả, mapper có unit test.
- Mục tiêu đề xuất, chưa có nguồn PRD: kết quả tìm hiện trong 300 ms sau khi ngừng gõ, cộng độ trễ giả của `FixtureLoader`.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm nút cộng ở lịch đã lưu rồi chọn "Địa điểm tham quan", "Nhà hàng" hoặc "Khách sạn, nơi lưu trú" THE SYSTEM SHALL mở tấm RD-18 với chip Tham quan, Ăn uống hoặc Chỗ ở đang chọn và tiêu đề "{Địa điểm | Quán ăn | Chỗ ở} tại {điểm đến}".
- AC-2: WHILE ô tìm trống THE SYSTEM SHALL hiện danh sách theo loại đang chọn; WHEN người dùng gõ THE SYSTEM SHALL ẩn chip và tìm trong mọi loại (AC-LT-30.1).
- AC-3: WHEN người dùng gõ "bien" THE SYSTEM SHALL hiện "Biển Mỹ Khê" và "Biển An Bàng" (AC-LT-30.2).
- AC-4: IF tìm không ra kết quả THEN THE SYSTEM SHALL hiện "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." (AC-LT-30.3).
- AC-5: IF nơi thiếu thời lượng THEN THE SYSTEM SHALL ghi "Chưa có thời lượng" ở dòng, và ở tấm "Thêm vào chuyến đi" ghi "Chưa có thời lượng tham quan, bạn chọn giúp nhé." và khoá nút "Thêm vào chuyến đi" tới khi chọn "Ở lại bao lâu?" hoặc "Chưa xác định ngày giờ".
- AC-6: WHEN người dùng xác nhận thêm vào một ngày THE SYSTEM SHALL thêm hoạt động vào ngày đó và báo "Đã thêm vào {ngày}"; WHEN người dùng chọn "Chưa xác định ngày giờ" THE SYSTEM SHALL đưa nơi vào mục "Chưa xếp giờ" (AC-LT-30.6, AC-LT-27.1).
- AC-7: WHEN người dùng chọn một chỗ ở khác THE SYSTEM SHALL đổi chỗ ở, đóng tấm và báo "Đã đổi chỗ ở sang {tên}" kèm "Hoàn tác"; WHEN chạm "Hoàn tác" THE SYSTEM SHALL trả lại chỗ ở cũ.
- AC-8: THE SYSTEM SHALL chỉ đưa chữ tìm vào "Tìm gần đây" khi chữ đó dẫn tới một nơi được chọn, tối đa bốn mục (AC-LT-30.7).
- AC-9: IF tìm lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại" trong vùng danh sách, ô tìm vẫn dùng được.
- AC-10: WHEN người dùng xếp một nơi từ "Chưa xếp giờ" vào một ngày và chọn giờ THE SYSTEM SHALL đưa nơi vào ngày đó và bỏ khỏi mục; WHEN mục trống THE SYSTEM SHALL ẩn mục (AC-LT-27.2, 27.3).

## 10. Test Cases

Test viết trước theo TDD (`test(TASK-032)` đỏ trước `feat(TASK-032)`, trừ khi `00-authority` §B). Toàn bộ suite cũ phải xanh; test cũ đỏ vì đổi lối vào thì sửa phần dựng test, không sửa giá trị kỳ vọng (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `fixtures_contract_test`: `places_trip_b0001.json` (bản thêm dòng) và `itinerary_trip_b0001.json` qua DTO + mapper; bản sao có field lạ và một dòng `kind` lạ | Không lỗi; dòng `kind` lạ bị bỏ; nơi thiếu `visitDuration` là thiếu, không phải 0; dòng tour có `tour.name`; lịch có một `unscheduledSuggestions` | — |
| TC-02 | `searchPlaces(kind: lodging)` · `searchPlaces()` không `includeTours` | Chỉ chỗ ở · không có dòng tour (hành vi TASK-029 giữ nguyên) | — |
| TC-03 | `searchPlaces(q: 'bien')` · `q: 'biển'` · `q: 'BIỂN'` · `q` 101 ký tự | Có "Biển Mỹ Khê", "Biển An Bàng" ở cả ba · `Err(ApiFailure PLACE_QUERY_INVALID)` | — |
| TC-04 | `addActivity` nơi có thời lượng vào ngày 1 · nơi thiếu thời lượng `startTime = null` · gọi lại cùng `idempotencyKey` · `itineraryVersion` cũ | Ngày 1 có hoạt động mới, `version` +1 · vào `unscheduledSuggestions` · không thêm lần hai · `409 ITINERARY_VERSION_CONFLICT` | — |
| TC-05 | `scheduleSuggestion` · `replaceActivityPlace` rồi `undo` · `MockScenario.offline` | Gợi ý rời mục, vào ngày · chỗ ở đổi rồi về cũ · `Err(OfflineFailure)` | — |
| TC-06 | `AppItinerarySource`: thêm hoạt động `dining` vào chuyến cục bộ · thay nơi `lodging` | `Trip` có `Stop` mới loại `eat` đúng giờ · `Stop` loại `bed` đổi tên | — |
| TC-07 | Widget RD-63 lịch đã lưu: nút cộng → "Nhà hàng" | Tấm "Quán ăn tại {điểm đến}", chip Ăn uống, "Quán ăn gợi ý" | — |
| TC-08 | Widget RD-18: 4 trạng thái vùng danh sách (đang tải; `MockScenario.empty` → "Chưa có dữ liệu của …"; `error` + "Thử lại"; `offline` + "Thử lại") | Đủ bốn; "Thử lại" gọi lại `searchPlaces`; ô tìm nhập được khi lỗi | — |
| TC-09 | Widget RD-18: gõ "bien" (chờ 300 ms) · gõ "zzz" | Chip ẩn, hai bãi biển · "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | — |
| TC-10 | Widget RD-18: dòng nơi đã có ở ngày 1, dòng thiếu giờ mở cửa, dòng thiếu thời lượng, chỗ ở đang dùng, chỗ ở thiếu giá | "Đã có trong ngày 1" · "Chưa có giờ mở cửa" · "Chưa có thời lượng" · "Đang chọn", chạm không làm gì · "chưa xác định" | — |
| TC-11 | Widget RD-63m (`schedule_sheet_test`): nơi thiếu thời lượng · chọn 1 giờ · chọn "Chưa xác định ngày giờ" · nơi thiếu giờ mở cửa | Câu RD-18f, nút khoá · nút mở, trả `durationMinutes = 60` · nút mở, trả `startTime = null` · dòng "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" | — |
| TC-12 | Widget: gõ "bien" → Biển Mỹ Khê → "Thêm vào chuyến đi" | Snackbar "Đã thêm vào {ngày}"; RD-63 có Biển Mỹ Khê; mở lại tấm thấy chip "bien" ở "Tìm gần đây" | — |
| TC-13 | Widget: gõ "bien" rồi đóng tấm không chọn | "Tìm gần đây" không có "bien" | — |
| TC-14 | Widget: thêm khi `offline` → "Thử lại" ở `normal` | Banner mất mạng, lựa chọn còn; lần hai cùng `Idempotency-Key`; "Đã thêm vào {ngày}" | — |
| TC-15 | Widget: chọn chỗ ở khác → "Hoàn tác" | Snackbar "Đã đổi chỗ ở sang {tên}"; dòng "Đêm" đổi tên; sau Hoàn tác về tên cũ | — |
| TC-16 | Widget: lịch có một gợi ý chưa xếp giờ: chip Tham quan · chip Chỗ ở · RD-63 "Đưa vào lịch" → chọn giờ · lịch không có gợi ý | Mục hiện · ẩn · nơi vào ngày, mục ẩn · ẩn | — |

Không gọi AI, không cần eval case (rule 07). **Map TEST_PLAN:** chưa có SP cho RD-18 (§11 A2).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** UI dữ liệu giả, chưa nối staging; viết xong commit luôn.

**Cần Sang xác nhận khi duyệt:**
- **A1 (thứ tự phiếu):** phiếu chạy sau TASK-028 và TASK-029 vì dùng lại repository, DTO và fixture của `itinerary.md` §2.2; không dựng repository tìm nơi riêng (một endpoint một DTO, master plan §2 luật 2).
- **A2:** thêm SP vào `TEST_PLAN.md`: "RD-63 → nút cộng → Địa điểm tham quan → gõ không dấu → chọn → chọn giờ → Đã thêm vào {ngày}; nơi chưa có thời lượng phải chọn thời lượng hoặc vào Chưa xếp giờ".
- **A3 (chữ):** design có hai nhãn giờ mở cửa thiếu: dòng RD-18 "Chưa có giờ mở cửa", MASTER §7 "chưa rõ giờ mở cửa, kiểm trước khi đi" (`rd-18-them-vao-lich.md`, Ghi chú). Phiếu dùng "Chưa có giờ mở cửa" ở dòng, "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" ở RD-63m (export RD-18f; RD-63 bảng Trạng thái; TASK-028 dùng cùng câu).
- **A4 (chữ):** thêm vào "Chưa xếp giờ" chưa có câu snackbar trong design. Đề xuất không hiện snackbar riêng; nơi hiện ngay ở mục "Chưa xếp giờ" của RD-63.
- **A5 (contract, chỗ ở):** CQ-C04 chốt chỗ ở là hoạt động có giờ, nhưng contract không có cách "đổi chỗ ở của chuyến" từ RD-18 khi ngày chưa có chỗ ở. Đề xuất: có hoạt động `lodging` trong ngày thì thay (§2.10), chưa có thì thêm (§2.3) lúc 21:00. Cùng snackbar "Đã đổi chỗ ở sang {tên}".

**Còn mở (không chặn):**
- **Q1 (field contract):** `itinerary.md` §2.1 chỉ ghi "+ các field của Place GĐ1", rd-spec không mô tả cấu trúc con của `Place.openingHours`. Mapper chỉ đọc `status`; `known` mà không đọc được giờ thì hiện "Chưa có giờ mở cửa". Cần Sang chốt cho đọc GĐ1 `place-api.md` §3.1 hay bổ sung contract nháp. `price`, `visitDuration` theo khuôn `{amountVnd, status, unit, isEstimate}`, `{minutes, status}` của `tour.md`.
- **Q2 (field contract):** địa chỉ, ảnh, khoảng cách của nơi chưa có trong contract (`rd-18-them-vao-lich.md`, Dữ liệu hiển thị): ẩn; ảnh dùng icon theo loại.
- **Q3:** "Tìm gần đây" design ghi "Lưu trên máy"; phiếu giữ trong bộ nhớ app. Lưu bền cần chọn kho (`shared_preferences` chỉ cho cờ không nhạy cảm, rule 02).
- **Q4 (chuyến cục bộ):** chuyến ở RD-63 là `Trip` cục bộ, không có `destinationId`; TASK-029 cho tấm dự phòng của chuyến cục bộ rỗng. RD-18 gọi không kèm `destinationId` nên bản giả trả fixture mẫu (điểm đến của chuyến mẫu `…0b0001`), tên điểm đến ở tiêu đề lấy theo chuyến. Hết khi lịch trình lên máy chủ.
- **Q5 (contract):** §2.10 chỉ nhận `placeId` thuộc ba lựa chọn của §2.9, còn RD-18c cho chọn mọi chỗ ở. Bản giả nhận mọi chỗ ở trong kết quả §2.2. Khi nối backend cần contract nới §2.10; ghi ESCALATION lúc đó.
- **Q6:** `q` 1–100 ký tự theo contract §2.2; design ghi 2–100. Theo contract.
- **Q7:** giờ bắt đầu chỉnh bằng bước 15 phút; hộp hai cột RD-63n có ở TASK-028 (`activity_detail_sheets.dart`, "Chọn giờ hoạt động") nhưng thuộc feature `itinerary`, chưa ở `core`. Nếu muốn dùng chung thì chuyển hộp đó sang `lib/core/shared/schedule/` ở một phiếu sau.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa (`unscheduledSuggestions`, `tourId`)
- `lib/features/itinerary/domain/itinerary_repository.dart` — sửa (`searchPlaces` thêm `q`, `limit`, `offset`, `includeTours`; field thêm của `PlaceCandidate`; `NewActivity`; `addActivity`, `scheduleSuggestion`, `replaceActivityPlace`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/fake_itinerary_repository.dart` — sửa
- `lib/app/app_itinerary_source.dart` — sửa
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — tạo mới
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — tạo mới
- `lib/core/shared/schedule/schedule_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `assets/fixtures/itinerary/places_trip_b0001.json` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/itinerary/add_to_itinerary_data_test.dart` — tạo mới
- `test/features/itinerary/add_to_itinerary_sheet_test.dart` — tạo mới
- `test/core/shared/schedule_sheet_test.dart` — tạo mới
- `test/fixtures_contract_test.dart` — sửa
- `test/app_itinerary_source_test.dart` — sửa

Tổng 19 file, trong trần 24. Hai file sinh bằng `dart run build_runner build`. Không sửa file DI và file khai báo package: provider và dòng asset của thư mục fixture lịch trình đã có từ TASK-028. Chữ mới trong file chuỗi ở `core/l10n` (đúng chữ design page, PRD): "Thêm vào ngày", "Địa điểm tham quan", "Tìm tour", "Khách sạn, nơi lưu trú", "Nhà hàng", "Địa điểm", "Quán ăn", "Chỗ ở", "Tour", "tại", "Nhập tên địa điểm", "Xoá chữ đang tìm", "Tham quan", "Ăn uống", "Tìm gần đây", "Xoá hết", "Chưa xếp giờ", "Chọn ngày và giờ để đưa vào lịch", "Đưa vào lịch", "Nơi gợi ý", "Quán ăn gợi ý", "Chỗ ở gợi ý", "Tour gợi ý", "Mở cửa", "Chưa có giờ mở cửa", "Chưa có thời lượng", "một đêm", "Đã có trong ngày", "Đang chọn", "Ghim vị trí", "Nhập thủ công", "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}.", "Chưa có dữ liệu của {điểm đến}. Bạn có thể nhập thủ công.", "Thêm vào chuyến đi", "Thêm thành", "Xếp vào ngày", "Chưa xác định ngày giờ", "Chọn ngày", "Giờ bắt đầu", "Chưa có thời lượng tham quan, bạn chọn giúp nhé.", "Đã thêm vào", "Đã đổi chỗ ở sang", "Hoàn tác".
