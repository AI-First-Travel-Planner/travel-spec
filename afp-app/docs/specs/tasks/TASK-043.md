# TASK-043: RD-15 — Nhìn lại chuyến đi: phim trên bản đồ (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-043-nhin-lai-chuyen-di (1/2) — **TASK-043 phim trên bản đồ, trạng thái rỗng** → TASK-044 tuỳ chọn phim, xuất video
**Dependencies**: TASK-031 (blocks) — dùng seam bản đồ `lib/core/map/` (vẽ ghim, tuyến, điều khiển camera); không import `vietmap_flutter_gl` trực tiếp · TASK-041 (file) — cùng thêm lối vào trong menu chuyến ở `lib/features/trips/presentation/trips_screen.dart` (dòng "Xuất lịch trình" cạnh "Nhìn lại chuyến đi") · TASK-026, TASK-018 (file) — cùng sửa `trips_screen.dart` · các phiếu nhóm Chuyến đi (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb` và hai file sinh, `pubspec.yaml` (dòng asset) · `itinerary.md` v0.1-draft §2.1, §2.18 (contract nháp, chạy bằng bản giả)
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 037, 038, 039, 040, 041, 042, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 035, 037, 038, 039, 040) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 037, 038, 039, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 037, 038, 039, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 037, 038, 039, 044) · `lib/features/trips/presentation/trips_screen.dart` (035, 037, 041) · `lib/features/trip_recap/state/recap_controller.dart` (044) · `lib/features/trip_recap/presentation/recap_screen.dart` (044). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

RD-15 hiện chưa có trong app. Phiếu này dựng màn phim trên bản đồ, chạy bằng dữ liệu giả:

- La Cà đi lần lượt qua các nơi có toạ độ của lịch trình, theo đúng thứ tự trong ngày. Camera đi theo La Cà, tuyến đã đi hiện dần.
- Bốn khung phim: bắt đầu (RD-15), đang đi tới nơi kế (RD-15b), sang ngày mới (RD-15c), hết phim (RD-15d).
- Thanh điều khiển: Phát, Tạm dừng, Xem lại, thanh kéo thời gian, "{phút:giây} / {tổng}".
- Trạng thái rỗng "Chưa có gì để nhìn lại" (RD-15i) và đang tải, lỗi, mất mạng.
- Lối vào "Nhìn lại chuyến đi" từ menu một chuyến ở RD-11, chỉ khi chuyến đã có lịch trình.
- Domain `trip_recap` theo khuôn master plan §2: entity, repository abstract, dto đúng field contract nháp, mapper, repository giả đọc fixture, provider.

**Ngoài phạm vi:**
- Tấm "Tuỳ chọn phim" (RD-15e: tốc độ, chọn ngày), "Xuất video" (RD-15f), "Đang tạo video" (RD-15g), "Đã tạo video" (RD-15h): TASK-044. Phiếu này chưa hiện nút "Tuỳ chọn phim" ở thanh trên và nút "Xuất video" ở chân màn, để không có nút chạm vào không làm gì. TASK-044 thêm hai nút này.
- Màn Quản lý chuyến đi riêng (RD-11d, khối "Kể lại chuyến đi"): chưa có trong app. Phiếu này đặt lối vào ở menu chuyến hiện có (xem §11 Q3).
- Lối vào từ Chuyến được chia sẻ (RD-10): RD-10 chưa có.
- Gọi backend staging: chưa. `remoteOverrides` trỏ bản giả, có comment `// chưa có backend`. Không viết `remote_*`.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 (`docs/rd-spec/FEATURE-LIST.md:93`, `:229`) | Could · **Cần CR** (§11 Q1) |
| PRD | FR-CD-51 (`docs/rd-spec/PRD.md:785`): AC-CD-51.1 (rỗng, câu "Mở tab Lịch trình để thêm địa điểm có vị trí."), AC-CD-51.2 (tự phát, trừ khi giảm chuyển động) | AC-CD-51.3 (xuất video) thuộc TASK-044 |
| Userflow | UF-10 (`docs/rd-spec/USERFLOW.md:38`, `:427`) · R-10.1 (chuyến chưa có lịch trình thì chưa có gì để nhìn lại, `USERFLOW.md:434`) | |
| NFR | rule 04 (4 trạng thái, nhãn thiếu, không log vị trí) · accessibility (vùng chạm ≥48dp, chữ 130%) | |
| ADR | ADR-E05 (bản đồ hiển thị) qua seam TASK-031 | |
| Contract | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.1 (lịch trình), §2.18 (bản đồ chuyến, giữ shape `ItineraryMap` của GĐ1 `route-api.md` §2.1, §3.1); `share.md:13`, `README.md:188` (FR-CD-51 không có API riêng) | Bản giả mô phỏng hai GET |
| Design | `specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` (Bố cục, Trạng thái, Dữ liệu hiển thị, Tiêu chí hiển thị, Mã khung RD-15, 15b, 15c, 15d, 15i) · export `specs/afp-design/app/exports/screens/rd-15-nhin-lai-chuyen-di.png`, `rd-15-nhin-lai-chuyen-di@states.png` · prototype `spikes/design/man-15.js` · lối vào `rd-11-chuyen-di-cua-toi.md:35` | `MASTER.md`: `AppBar`, `MapView`, `Mascot`, `StateView`, `PlaceTile`, `IconButton`, `Snackbar` |
| Chain | TASK-043: dữ liệu, dòng thời gian, phim, rỗng, lối vào. TASK-044: tuỳ chọn phim, xuất video trên máy, seam `lib/core/video/` | |

## 3. Yêu cầu chức năng

- **FR-T043-1 — Domain và dữ liệu giả.** Feature `lib/features/trip_recap/`.
  - Entity `RecapFilm { days: List<RecapDay> }`, `RecapDay { dayIndex, date, destinationId?, stops: List<RecapStop>, moves: List<RecapMove> }`, `RecapStop { activityId, order, name, lat, lng, startTime?, endTime? }`, `RecapMove { fromActivityId, toActivityId, path: List<LatLng>? , transportMode?, distanceMeters?, durationMinutes? }`. `path = null` khi `segments[].status = unavailable`.
  - `RecapRepository.load(tripId)` → `Future<Result<RecapFilm>>`.
  - `FakeRecapRepository` đọc `assets/fixtures/trip_recap/itinerary_map.json` (chép ví dụ `ItineraryMap` §2.18, thêm ngày 2 và một nơi trong `unlocatable`, một đoạn `unavailable`) và `assets/fixtures/trip_recap/itinerary.json` (chép ví dụ §2.1, khớp `activityId` với fixture bản đồ), parse qua cùng dto rồi mapper. Kịch bản `mock_scenario`: `empty` trả phim không có nơi nào; `error`, `offline` trả `Failure` qua `scenarioFailure`.
  - Mapper ghép hai nguồn theo `activityId`: nơi trong `points[]` lấy `startTime`, `endTime` từ `Activity`; chặng lấy từ `legs[]` có cùng `fromActivityId`, `toActivityId`. Nơi trong `unlocatable[]` bị bỏ. Ngày có `points = []` bị bỏ khỏi phim. Không còn nơi nào ⇒ phim rỗng.
  - `lib/core/di/data_overrides.dart`: `recapRepositoryProvider` trỏ `FakeRecapRepository` ở cả `devOverridesWith` và `remoteOverridesWith`, comment `// chưa có backend`.
- **FR-T043-2 — Dòng thời gian của phim (hàm thuần).** `buildFilmTimeline(RecapFilm film, {int? dayIndex})` trả danh sách đoạn và tổng thời lượng `T` (giây):
  - Dừng ở mỗi nơi: 1,4 giây.
  - Đi tới nơi kế trong cùng ngày: `clamp(quãng đường mét ÷ 2500, 1,6, 3,2)` giây. Quãng đường lấy `distanceMeters` của chặng; thiếu thì độ dài `path`; không có `path` thì khoảng cách đường chim bay.
  - Sang ngày mới: 1,2 giây, giữa nơi cuối ngày trước và nơi đầu ngày sau, không có đoạn "đi".
  - `dayIndex` khác null: chỉ lấy các nơi của ngày đó (TASK-044 dùng).
  - `frameAt(timeline, t)` trả: đoạn hiện tại (dừng, đi, sang ngày), vị trí La Cà (trên `path` theo tỉ lệ đã làm mượt ease-in-out; không có `path` thì nội suy thẳng giữa hai nơi để dời camera, không vẽ đường), số ngày, nơi đang hiện ở thẻ, nhãn "Đã đến"/"Đang đến", giờ đồng hồ, tỉ lệ đã đi của từng tuyến, mức phóng camera.
  - Giải `encodedPolyline` (`polylineEncoding = polyline5`) bằng hàm thuần trong cùng file; `polylineEncoding` khác `polyline5` thì coi đoạn là không có đường (`path = null`).
- **FR-T043-3 — Màn phim RD-15, 15b, 15c, 15d.** `RecapScreen(trip: TripSummary)` (lấy `id`, `title`, `destinations`).
  - Thanh trên: nút quay lại, tiêu đề "Nhìn lại chuyến đi".
  - Khung phim qua seam bản đồ của TASK-031: ghim tròn đánh số theo thứ tự trong ngày, màu theo ngày; tuyến chưa đi là nét mờ, tuyến đã đi hiện dần bằng màu của ngày; tắt cử chỉ kéo, phóng của người dùng. La Cà (`AppMascot`) đặt cố định giữa khung, camera đi theo vị trí La Cà; dưới chân là ghim, khi đang đi thì đổi thành icon phương tiện.
  - Góc trên: thẻ "Ngày {n}" kèm tên thành phố; thẻ đồng hồ có icon mặt trời và giờ.
  - Sang ngày mới: camera thu nhỏ rồi phóng lại, giữa khung hiện chữ lớn "Ngày {n}".
  - Thẻ dưới khung: "Ngày {n}" và "Đã đến" (đang dừng) hoặc "{tên phương tiện} · {quãng đường}" cùng "Đang đến" (đang đi). Dưới là thẻ nơi: icon ghim (contract chưa có ảnh), tên, "Địa chỉ: chưa xác định".
  - Thanh điều khiển: nút Phát/Tạm dừng; hết phim thì nút "Xem lại" (chạm chạy lại từ 0); thanh kéo thời gian; "{m:ss} / {m:ss}".
- **FR-T043-4 — Phát, tạm dừng, kéo, giảm chuyển động.** Phim chạy theo `AnimationController`/`Ticker` của màn, tốc độ 1 (TASK-044 thêm hệ số). Mở màn và tải xong thì tự phát, trừ khi `MediaQuery.disableAnimationsOf(context)` là `true`: khi đó đứng ở khung đầu, chờ bấm Phát (AC-CD-51.2). Kéo thanh thời gian thì dừng phim và nhảy tới thời điểm đó. Tới `T` thì dừng ở nơi cuối. Rời màn, ứng dụng về nền thì dừng phim.
- **FR-T043-5 — Rỗng RD-15i và 4 trạng thái.** Đang tải, lỗi (có "Thử lại"), mất mạng (có "Thử lại") qua `AsyncStateView`. Phim rỗng: `StateView` với La Cà `MascotMood.think`, tiêu đề "Chưa có gì để nhìn lại", câu "Thêm vài địa điểm có vị trí vào lịch trình để La Cà cùng bạn đi lại chuyến này nhé.", nút "Mở lịch trình": về màn trước và snackbar "Mở tab Lịch trình để thêm địa điểm có vị trí." (AC-CD-51.1). Rỗng thì không có thanh điều khiển.
- **FR-T043-6 — Lối vào ở RD-11.** Trong tấm menu của một chuyến (`_menu` ở `trips_screen.dart`) thêm dòng "Nhìn lại chuyến đi", chỉ khi `scheduleStatus` là `saved` hoặc `mismatch` (R-10.1, `rd-11-chuyen-di-cua-toi.md:91`). Chạm thì mở `RecapScreen(trip: row)`. Không đổi các dòng khác của menu. TASK-041 đổi kiểu trả của tấm menu từ `bool` sang enum nội bộ (sửa, xuất, xoá hoặc rời): phiếu nào làm sau thì thêm giá trị "nhìn lại" vào enum đó; phiếu này làm trước thì tự đổi sang enum theo đúng cách TASK-041 mô tả.

## 4. Giao diện & Trạng thái

Màn: RD-15, khung RD-15, 15b, 15c, 15d, 15i (`specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` + export `rd-15-nhin-lai-chuyen-di.png`, `@states.png`; đối chiếu thêm prototype `spikes/design/man-15.js`: thời lượng các đoạn, cách tính giờ đồng hồ, camera giữa khung). Token, màu ngày, chữ theo `MASTER.md`; không chép mã màu từ ảnh export.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang gọi repository | `AsyncStateView` vòng chờ, tiêu đề "Nhìn lại chuyến đi" | Quay lại |
| Lỗi | `ServerFailure`, `ApiFailure` khác 404 | `l.stateErrorMessage` | "Thử lại" gọi lại `load` |
| Mất mạng | `OfflineFailure` | `l.stateOfflineMessage` | "Thử lại" |
| Không còn chuyến | `ApiFailure(TRIP_NOT_FOUND)` | Snackbar `l.tripNotFound`, đóng màn | Không |
| Rỗng (RD-15i) | Không nơi nào có toạ độ, hoặc `ITINERARY_NOT_FOUND` | La Cà suy nghĩ, "Chưa có gì để nhìn lại", câu hướng dẫn | "Mở lịch trình" |
| Bắt đầu (RD-15) | `t = 0` | La Cà ở nơi đầu, "Ngày 1", giờ của nơi đầu, "Đã đến" | Tự phát |
| Đang đi (RD-15b) | Đoạn "đi" | Tuyến hiện dần, "Đang đến", giờ chạy | Tạm dừng, kéo |
| Sang ngày mới (RD-15c) | Đoạn "sang ngày" | Chữ lớn "Ngày {n}", camera thu rồi phóng | Không |
| Hết phim (RD-15d) | `t = T` | Đứng ở nơi cuối, nút "Xem lại" | Xem lại |
| Giảm chuyển động | Hệ thống bật | Không tự phát, đứng ở khung đầu | Phát |

Nhãn đọc màn hình: nút "Phát", "Tạm dừng", "Xem lại"; thanh kéo "Thời điểm trong phim" (theo prototype); thẻ dưới khung đặt `liveRegion` để đọc khi đổi nơi. Bản đồ là hình trang trí, loại khỏi cây ngữ nghĩa.

Khác export: chưa có nút "Tuỳ chọn phim" và "Xuất video" (TASK-044 thêm).

## 5. Giao diện tích hợp & Dữ liệu

Không có `remote`. Bản giả **mô phỏng** hai endpoint dưới đây; dto chỉ đọc các field ghi trong bảng, field khác bỏ qua (rule 04).

**`GET /api/app/v1/routing/trips/{tripId}/itinerary/map`** (`itinerary.md` §2.18 → `ItineraryMap` GĐ1 `route-api.md` §2.1, §3.1). Không query `date` (cả chuyến). Response `200` `{ success: true, data: ItineraryMap }`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | — | Đối chiếu |
| `itineraryVersion` | integer | — | So với `Itinerary.version` |
| `polylineEncoding` | enum `polyline5` | — | Cách giải `encodedPolyline` |
| `days[].date` | `YYYY-MM-DD` | — | Khoá ngày |
| `days[].points[]` | `{ order, activityId, name, coordinates{lat,lng} }` | — | Nơi có toạ độ, theo `order` |
| `days[].unlocatable[]` | `{ order, activityId, name }` | — | Bỏ khỏi phim |
| `days[].segments[]` | `{ legId, fromActivityId, toActivityId, status, encodedPolyline }` | `encodedPolyline` null khi `unavailable` | Đường đi |

Không đọc: `placeId`, `type`.

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (`itinerary.md` §2.1, `Itinerary` §3.2). Response `200` `{ success: true, data: Itinerary }`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | So với `itineraryVersion` |
| `days[].date`, `days[].dayIndex` | `YYYY-MM-DD`, integer | — | Số ngày |
| `days[].destinationId` | UUIDv7 | — | Tên thành phố (đối chiếu `TripSummary.destinations`) |
| `days[].activities[].id` | UUIDv7 | — | Ghép với `points[].activityId` |
| `days[].activities[].startTime`, `endTime` | `HH:mm` | có | Giờ đồng hồ |
| `days[].legs[]` | `Leg`: `fromActivityId`, `toActivityId`, `transportMode`, `distance{meters,status}`, `duration{minutes,status}` | `transportMode`, `meters`, `minutes` có thể null | Phương tiện, quãng đường, thời gian chạy đồng hồ |

Không đọc: các field còn lại của `Activity`, `Place`, `unscheduledSuggestions`, `lodgingOptions`, `costEstimate`, `mismatch`.

Lỗi bản giả có thể trả: `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · lỗi chung qua kịch bản (`COMMON_INTERNAL_ERROR`, mất mạng).

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ. `RecapFilm` chỉ sống trong state của màn; rời màn là bỏ. Không có CSDL, không migration.

## 6. Quy tắc nghiệp vụ & Biên

- **Thứ tự:** theo `points[].order` trong ngày (contract §2.18: thứ tự theo `position`, không theo giờ).
- **Nơi không định vị được:** bỏ qua, không vẽ đường tới nơi đó. Chặng nối qua nơi đó không có trong `segments` của hai nơi còn lại liền kề ⇒ đoạn "đi" giữa hai nơi đó không có `path`, xử lý như `unavailable`.
- **Đoạn `unavailable`:** không vẽ tuyến, không vẽ đường thẳng giả (GĐ1 AC-F32.2). Camera lướt thẳng từ nơi này tới nơi kia cùng La Cà; nhãn "Đang đến" vẫn hiện. Cách thể hiện này design chưa vẽ (§11 A1).
- **Phương tiện, quãng đường:** "{tên} · {quãng đường}" dùng tên phương tiện có sẵn trong ARB nếu có, quãng đường dạng "1,2 km" hoặc "800 m". Thiếu `transportMode` hoặc không có chặng: nhãn "Di chuyển" với icon đường đi. `distance.status = unknown`: chỉ hiện tên phương tiện.
- **Giờ đồng hồ:** đang dừng = `startTime` của nơi đó. Đang đi = giờ rời nơi trước (`endTime`, thiếu thì `startTime`) cộng `tỉ lệ thời gian đã qua của đoạn (tuyến tính, không làm mượt) × duration.minutes`, làm tròn phút. `duration.status = unknown` hoặc không có chặng: tạm lấy 20 phút như prototype (§11 A2). `startTime` null (design ghi "không xảy ra"): ẩn thẻ đồng hồ.
- **Tên thành phố:** `TripSummary.destinations` khớp `destinationId` của ngày; không khớp thì `TripSummary.title`; cả hai null thì `l.notDetermined`.
- **Lệch phiên bản:** `itineraryVersion` khác `Itinerary.version` thì repository giả tải lại cả hai một lần; vẫn lệch thì trả lỗi (màn hiện trạng thái lỗi có "Thử lại").
- **Không lộ dữ liệu ngoài phim:** phim không hiện chi phí, người đi cùng.
- **Quyền riêng tư:** không xin quyền vị trí; toạ độ là của nơi trong lịch, không phải của máy. Không log toạ độ, tên nơi (rule 04).
- **Hiệu năng:** chỉ dựng lại phần thay đổi theo khung (thẻ, đồng hồ, tuyến đang đi, camera); không dựng lại toàn màn mỗi khung.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `l.tripNotFound`, đóng màn |
| `ITINERARY_NOT_FOUND` | 404 | theo GĐ1 `itinerary-api.md` §4.1 | theo GĐ1 `itinerary-api.md` §4.1 | Trạng thái rỗng RD-15i (R-10.1) |
| `COMMON_INTERNAL_ERROR` (kịch bản `error`) | 500 | Có lỗi xảy ra, vui lòng thử lại. | — | `l.stateErrorMessage` + "Thử lại" |
| Mất mạng (kịch bản `offline`) | — | — | — | `l.stateOfflineMessage` + "Thử lại" |
| `itineraryVersion` lệch sau một lần tải lại | — | — | — | `l.stateErrorMessage` + "Thử lại" |
| Body lạ, parse lỗi | — | — | — | `l.stateErrorMessage` + "Thử lại"; không lộ body thô |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: đủ 4 trạng thái; nhãn "Địa chỉ: chưa xác định", "chưa xác định" đúng chữ; không log vị trí.
- Accessibility: nút điều khiển ≥48dp; chữ hệ thống 130% không vỡ thẻ dưới khung và thanh điều khiển ở màn 360dp; giảm chuyển động thì không tự phát.
- Mục tiêu đề xuất, chưa có nguồn PRD: phim chạy mượt ≥50 khung/giây trên máy tầm trung; số đo ghi journal khi chạy máy thật.
- Coverage ≥70% dòng (toàn hệ, rule 02); `film_timeline.dart` và mapper nên ≥90% vì là logic thuần.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng mở menu của một chuyến đã có lịch trình ở RD-11 THE SYSTEM SHALL hiện dòng "Nhìn lại chuyến đi"; WHEN chuyến chưa có lịch trình THE SYSTEM SHALL không hiện dòng đó.
- AC-2: WHEN màn tải xong phim có ít nhất một nơi có toạ độ AND máy không bật giảm chuyển động THE SYSTEM SHALL tự phát phim từ nơi đầu tiên với thẻ "Ngày 1" (AC-CD-51.2).
- AC-3: WHILE máy bật giảm chuyển động THE SYSTEM SHALL đứng ở khung đầu và chỉ phát khi người dùng bấm "Phát".
- AC-4: WHEN phim chạy qua chuyến 2 ngày THE SYSTEM SHALL đưa La Cà qua các nơi có toạ độ đúng thứ tự lịch trình và hiện chữ lớn "Ngày 2" khi sang ngày thứ hai.
- AC-5: IF một nơi không định vị được hoặc một đoạn không có đường THEN THE SYSTEM SHALL bỏ qua nơi đó và không vẽ đường giả.
- AC-6: WHEN người dùng kéo thanh thời gian THE SYSTEM SHALL dừng phim và hiện đúng khung tại thời điểm đó; WHEN phim tới cuối THE SYSTEM SHALL đổi nút thành "Xem lại", chạm thì chạy lại từ đầu.
- AC-7: IF chuyến không có nơi nào có toạ độ THEN THE SYSTEM SHALL hiện "Chưa có gì để nhìn lại" kèm nút "Mở lịch trình", không có thanh điều khiển; WHEN chạm "Mở lịch trình" THE SYSTEM SHALL về màn trước và báo "Mở tab Lịch trình để thêm địa điểm có vị trí." (AC-CD-51.1).
- AC-8: IF tải lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại".

## 10. Test Cases

Test mới theo TDD (`test(TASK-043)` đỏ trước `feat(TASK-043)`, trừ khi `00-authority` §B). Seam bản đồ thay bằng bản giả theo cách TASK-031 cung cấp (override provider hoặc widget giả ghi lại lệnh camera, ghim, tuyến); không cần máy thật. Toàn bộ suite cũ phải xanh, không sửa expected (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Mapper với hai fixture (2 ngày, 1 nơi `unlocatable`, 1 đoạn `unavailable`) | Đúng số nơi mỗi ngày theo `order`; nơi `unlocatable` không có; đoạn `unavailable` có `path = null`; `startTime`, `transportMode` ghép đúng `activityId` | — |
| TC-02 | Mapper: mọi ngày `points = []` · fixture có field lạ | Phim rỗng · field lạ bị bỏ, không lỗi | — |
| TC-03 | Giải `encodedPolyline` ví dụ của contract (`_p~iF~ps\|U_ulLnnqC_mqNvxq\`@`) | Ra `[(38.5,-120.2),(40.7,-120.95),(43.252,-126.453)]` (ví dụ chuẩn của thuật toán) | — |
| TC-04 | `buildFilmTimeline`: 2 ngày, ngày 1 có 2 nơi cách 5 km, ngày 2 có 1 nơi | Đoạn: dừng 1,4 · đi 2,0 · dừng 1,4 · sang ngày 1,2 · dừng 1,4; `T = 7,4` | — |
| TC-05 | `buildFilmTimeline(dayIndex: 2)` | Chỉ các nơi của ngày 2, bắt đầu từ `t = 0` | — |
| TC-06 | `frameAt`: giữa đoạn đi có `duration.minutes = 30`, `endTime` nơi trước 10:00 · đoạn đi `unknown` | Nhãn "Đang đến", giờ 10:15 · giờ theo 20 phút tạm | — |
| TC-07 | `FakeRecapRepository` với kịch bản `empty`, `error`, `offline` | Phim rỗng · `Err(ServerFailure)` · `Err(OfflineFailure)` | — |
| TC-08 | Widget RD-15: đang tải → lỗi + "Thử lại" → mất mạng + "Thử lại" → rỗng | Đủ bốn trạng thái; "Thử lại" gọi lại `load`; rỗng có chữ và nút đúng design, không có thanh điều khiển | — |
| TC-09 | Widget: chạm "Mở lịch trình" | Màn đóng; snackbar "Mở tab Lịch trình để thêm địa điểm có vị trí." | — |
| TC-10 | Widget: mở với dữ liệu thường | Tự phát (nút có nhãn "Tạm dừng"); thẻ "Ngày 1", "Đã đến"; seam giả nhận đủ ghim, tuyến | — |
| TC-11 | Widget: `MediaQueryData(disableAnimations: true)` | Không tự phát; nút "Phát" | — |
| TC-12 | Widget: bơm thời gian tới giữa đoạn đi · tới đoạn sang ngày · tới `T` | "Đang đến" và nhãn phương tiện · chữ lớn "Ngày 2" · nút "Xem lại", chạm thì về `0:00` | — |
| TC-13 | Widget: kéo thanh thời gian khi đang phát | Phim dừng; khung khớp thời điểm kéo | — |
| TC-14 | Widget RD-11: menu chuyến `scheduleStatus = saved` · `none` | Có "Nhìn lại chuyến đi", chạm mở RD-15 · không có dòng đó | SP-xx (§11 A3) |
| TC-15 | `devOverrides`, `remoteOverrides` resolve `recapRepositoryProvider` | Đều là `FakeRecapRepository` | — |
| TC-16 | Widget 360dp, chữ 130% | Không tràn ở thẻ dưới khung, thanh điều khiển | — |

Không gọi AI, không cần eval case (rule 07). Ảnh máy thật đối chiếu export (rule 08) chụp khi có seam bản đồ thật và khoá bản đồ Vietmap.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** phiếu UI dữ liệu giả, chưa nối staging; viết xong commit luôn.

**Cần Sang xác nhận khi duyệt:**
- **Q1 (CR):** F-51 ghi "Could · Cần CR" (`FEATURE-LIST.md:229`) và page spec ghi "Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng". Chốt 17/12 đưa F-51 vào phạm vi (FL v1.6), nhưng phiếu CR với khách chưa thấy. Đề xuất: Sang xác nhận việc chốt 22/12 thay cho CR khi dựng (00-authority §A, rule 08 luật 1 cho phép khi chủ dự án chốt tại chỗ), PO lập CR song song.
- **A1:** đoạn không có đường (`unavailable`, hoặc nối qua nơi không định vị được): camera lướt thẳng cùng La Cà, không vẽ tuyến. Design ghi "cách thể hiện chưa vẽ trong mockup". Cách khác là nhảy cắt cảnh sang nơi kế. Đề xuất lướt thẳng, vì người xem vẫn thấy hướng đi mà không có nét vẽ giả.
- **A2:** thời gian chặng `unknown` lấy tạm 20 phút để chạy đồng hồ, theo prototype; design ghi "chưa có nguồn". Cách khác: ẩn đồng hồ trong đoạn đi đó.
- **A3:** chưa có SP cho RD-15 trong `TEST_PLAN.md`. Đề xuất thêm một dòng ở lượt `spec(TASK-043)`: "RD-11 → menu chuyến đã có lịch → Nhìn lại chuyến đi → phim tự phát, sang ngày 2, hết phim, Xem lại; chuyến không có nơi định vị được hiện rỗng".

**Còn mở (không chặn phiếu này):**
- **Q2 (contract):** `itinerary.md` §2.18 không tự ghi shape, chỉ trỏ về GĐ1 `route-api.md` §2.1. Phiếu trích shape từ đó. Khi Sang chốt contract với backend mà shape đổi thì chỉ sửa dto, fixture, mapper.
- **Q3 (lối vào):** design đặt "Nhìn lại chuyến đi" trong khối "Kể lại chuyến đi" ở màn Quản lý chuyến đi riêng (RD-11d). Màn đó chưa có; menu hiện tại mở thẳng RD-31. Phiếu đặt lối vào ở menu chuyến. Khi có phiếu dựng RD-11d thì chuyển dòng này vào khối "Kể lại chuyến đi".
- **Q4 (ảnh, địa chỉ):** contract chưa có ảnh và địa chỉ nơi trong `ItineraryMap` lẫn `Activity` mà phiếu đọc. Thẻ nơi hiện icon ghim và "Địa chỉ: chưa xác định" như design. Không tự chế field.
- **Q5 (trùng dto với RD-56):** TASK-031 cũng đọc `ItineraryMap`. Hai feature không import chéo (rule 03), nên phiếu này giữ dto con trong `trip_recap`, chỉ các field phim cần. Khi nối backend, nếu cả hai dùng chung thì gom về `lib/core/shared/itinerary_map/` ở phiếu nối backend.
- **Q6 (seam bản đồ):** phiếu cần seam TASK-031 có: đặt camera (tâm, mức phóng, có hoặc không chuyển động), ghim tròn có số và màu, tuyến nhiều điểm có màu và độ mờ, tắt cử chỉ. Seam thiếu một trong các thứ này thì DỪNG và báo, không sửa `lib/core/map/` trong phiếu này.
- **Rủi ro package:** không thêm package. Bản đồ thật cần khoá `public tile` của Vietmap (`VIETMAP_TILE_KEY`) qua `--dart-define` (TASK-031), không ghi khoá vào repo.

## 12. Files to Create/Modify

- `lib/features/trip_recap/domain/recap_film.dart` — tạo mới
- `lib/features/trip_recap/domain/recap_repository.dart` — tạo mới
- `lib/features/trip_recap/domain/film_timeline.dart` — tạo mới (`buildFilmTimeline`, `frameAt`, giải polyline5)
- `lib/features/trip_recap/data/dto/recap_dto.dart` — tạo mới
- `lib/features/trip_recap/data/dto/recap_dto.freezed.dart` — tạo mới
- `lib/features/trip_recap/data/dto/recap_dto.g.dart` — tạo mới
- `lib/features/trip_recap/data/recap_mapper.dart` — tạo mới
- `lib/features/trip_recap/data/fake_recap_repository.dart` — tạo mới
- `lib/features/trip_recap/data/recap_repository_provider.dart` — tạo mới
- `lib/features/trip_recap/state/recap_controller.dart` — tạo mới
- `lib/features/trip_recap/presentation/recap_screen.dart` — tạo mới
- `lib/features/trip_recap/presentation/film_frame.dart` — tạo mới (khung phim: bản đồ qua seam, La Cà, thẻ ngày, đồng hồ, thẻ dưới khung)
- `assets/fixtures/trip_recap/itinerary_map.json` — tạo mới
- `assets/fixtures/trip_recap/itinerary.json` — tạo mới
- `pubspec.yaml` — sửa (thêm dòng asset `assets/fixtures/trip_recap/`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `test/features/trip_recap/film_timeline_test.dart` — tạo mới
- `test/features/trip_recap/fake_recap_repository_test.dart` — tạo mới (mapper, fixture, kịch bản, resolve provider)
- `test/features/trip_recap/recap_screen_test.dart` — tạo mới (gồm lối vào RD-11)

Tổng 23 file, trong trần 24. Hai file `.freezed.dart`, `.g.dart` sinh từ `dart run build_runner build`; hai file `gen/` sinh từ `flutter gen-l10n`. Chữ mới trong ARB: `recapTitle` "Nhìn lại chuyến đi", `recapDay` "Ngày {n}", `recapArrived` "Đã đến", `recapHeading` "Đang đến", `recapMoving` "Di chuyển", `recapAddressUnknown` "Địa chỉ: chưa xác định", `recapPlay` "Phát", `recapPause` "Tạm dừng", `recapReplay` "Xem lại", `recapSeekLabel` "Thời điểm trong phim", `recapEmptyTitle` "Chưa có gì để nhìn lại", `recapEmptyBody`, `recapOpenItinerary` "Mở lịch trình", `recapOpenItineraryHint` "Mở tab Lịch trình để thêm địa điểm có vị trí.".
