# TASK-043: RD-15 — Nhìn lại chuyến đi: phim trên bản đồ

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì hơn 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-043-nhin-lai-chuyen-di (1/2) — **TASK-043 phim trên bản đồ, trạng thái rỗng** → TASK-044 tuỳ chọn phim, xuất video
**Dependencies**: TASK-031 (blocks), đã vào `main`: seam bản đồ `lib/core/map/` · TASK-086 (blocks), đã vào `main`: hai GET của RD-56 đã chạy với staging · TASK-163 (blocks), đã vào `main`: màn Quản lý chuyến đi RD-11d, nơi đặt lối vào · các phiếu ở dòng Parallel (file): phiếu làm sau rebase
**Parallel**: no — đụng các phiếu cùng nhóm việc chưa có commit `feat` trên `main` ngày 30/12 (`task-collision.sh "Hoàn thiện" TASK-043`): `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 044, 094, 107, 162, 164, 165 · `lib/core/l10n/gen/app_localizations.dart` với TASK-035, 036, 037, 038, 039, 044, 094, 107, 162, 164, 165 · `lib/core/l10n/arb/app_vi.arb` với TASK-035, 036, 037, 038, 039, 044, 094, 107, 162, 164, 165 · `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 094, 152, 162, 164 · `lib/core/design_system/tokens/app_icons.dart` với TASK-165 · `lib/core/map/app_map.dart` với TASK-107, 165 · `test/support/recording_app_map.dart` với TASK-107, 165 · `lib/core/map/vietmap_app_map.dart` với TASK-107, 165 · `lib/features/trip_recap/state/recap_controller.dart` với TASK-044 · `lib/features/trip_recap/presentation/recap_screen.dart` với TASK-044
**Trạng thái**: viết lại 30/12/2026 để đọc staging thật, bỏ dữ liệu giả (Sang giao làm RD-15 ngày 30/12/2026: "Staging có dữ liệu bản đồ để dựng"). Bản 22/12 là phiếu UI dữ liệu giả. Chỗ đổi so với AC, TC cũ liệt kê ở §11.

> ⟨Δ 31/12⟩ TASK-222 thay thời lượng, mức phóng, tốc độ trôi (FR-T043-2, TC-04, TC-20), ghim, nền sáng tối và cảnh sang ngày (FR-T043-4); TASK-223 thay thẻ nơi; TASK-224 thêm bìa ở đầu và thẻ kết ở cuối (AC-2, TC-05, TC-10, TC-11, TC-12). Bảng đổi giá trị ở §11 của từng phiếu. Sang chốt 31/12/2026.

## 1. Mục đích & Phạm vi

Người dùng có lịch đã lưu nhưng chưa có cách xem lại cả chuyến. Phiếu này dựng phim ngắn trên bản đồ:

- La Cà đi lần lượt qua các nơi có toạ độ, đúng thứ tự trong ngày. Camera đi theo La Cà, tuyến đã đi hiện dần.
- Bốn khung phim: bắt đầu (RD-15), đang đi tới nơi kế (RD-15b), sang ngày mới (RD-15c), hết phim (RD-15d).
- Thanh điều khiển: Phát, Tạm dừng, Xem lại, thanh kéo thời gian, "{phút:giây} / {tổng}".
- Trạng thái rỗng (RD-15i), đang tải, lỗi, mất mạng.
- Lối vào "Nhìn lại chuyến đi" ở khối "Kể lại chuyến đi" của RD-11d, chỉ khi chuyến đã có lịch trình.
- Đọc hai GET của staging mà RD-56 đang dùng. Không có dữ liệu giả trong `lib/`.

**Ngoài phạm vi:**
- "Tuỳ chọn phim" (RD-15e), "Xuất video" (RD-15f → 15h): TASK-044. Phiếu này không hiện hai nút đó.
- Phim của chuyến người khác từ RD-10: vẫn mở màn chờ như hiện nay.
- Ảnh nơi trên thẻ: cần gọi thêm chi tiết từng nơi và staging chưa nạp ảnh (B-36). Thẻ hiện icon ghim như design ghi khi thiếu ảnh.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 (`docs/rd-spec/FEATURE-LIST.md`) | Could · Cần CR (§11 Q1) |
| PRD | FR-CD-51 (`docs/rd-spec/PRD.md`): AC-CD-51.1 (rỗng), AC-CD-51.2 (tự phát, trừ khi giảm chuyển động) | AC-CD-51.3 (xuất video) thuộc TASK-044 |
| Userflow | UF-10 · R-10.1 (chưa có lịch trình thì chưa có gì để nhìn lại) | |
| NFR | rule 04 (4 trạng thái, nhãn thiếu, không log vị trí) · vùng chạm ≥48dp, chữ 130% | |
| ADR | ADR-E05 (bản đồ hiển thị) qua seam TASK-031 | Thư mục feature mới: §11 A6 |
| Contract CONSUME | `route-api.md` v0.3 §2.1, §3.1 · `itinerary-api.md` v0.20 §2.7, §3.3 → §3.6, §3.9 · `place-api.md` §3.1 (`place.address`). Cả hai route `impl` trong `registry.md` | Không đổi contract |
| Design | `specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` (khung RD-15, 15b, 15c, 15d, 15i) · export `rd-15-nhin-lai-chuyen-di.png`, `rd-15-nhin-lai-chuyen-di@states.png` · prototype `spikes/design/man-15.js` · lối vào `rd-11-chuyen-di-cua-toi.md` dòng 35 | `MASTER.md`: `AppBar`, `MapView`, `Mascot`, `StateView`, `PlaceTile`, `IconButton`, `Snackbar` |
| Consumer | `afp-app` | |
| Chain | TASK-043: dữ liệu, dòng thời gian, phim, rỗng, lối vào. TASK-044: tuỳ chọn phim, xuất video | |

## 3. Yêu cầu chức năng

- **FR-T043-1 — Domain và dữ liệu.** Feature `lib/features/trip_recap/`.
  - Entity `RecapFilm { days }`, `RecapDay { dayNumber, destinationId?, stops, moves }`, `RecapStop { activityId, order, name, position, address?, startTime?, endTime? }`, `RecapMove { fromActivityId, toActivityId, path?, mode?, meters?, minutes? }`. `path = null` khi đoạn vắng, `unavailable`, polyline hỏng hoặc không phải `polyline5`.
  - `RecapRepository.load(tripId)` → `Future<Result<RecapFilm>>`. Bản thật `RemoteRecapRepository` gọi hai GET ở §5 song song. Một bên lỗi thì trả lỗi đó.
  - Mapper ghép theo `activityId`: nơi trong `points[]` theo `order`, lấy giờ và địa chỉ từ `Activity`. Nơi trong `unlocatable[]` bị bỏ. Ngày không còn nơi nào bị bỏ. Không còn nơi nào ⇒ phim rỗng.
  - `lib/core/di/data_overrides.dart` gắn `recapRepositoryProvider` vào `RemoteRecapRepository` ở mọi bản.
- **FR-T043-2 — Dòng thời gian (hàm thuần).** `buildFilmTimeline(RecapFilm film, {int? dayNumber})` trả danh sách đoạn và tổng thời lượng `T` (giây):
  - Dừng ở mỗi nơi: 1,4 giây.
  - Đi tới nơi kế trong cùng ngày: `clamp(quãng đường mét ÷ 2500, 1,6, 3,2)` giây. Quãng đường lấy `meters` của chặng; thiếu thì độ dài `path`; không có `path` thì khoảng cách đường chim bay.
  - Sang ngày mới: 1,2 giây, không có đoạn "đi".
  - `dayNumber` khác null: chỉ lấy các nơi của ngày đó (TASK-044 dùng).
  - `frameAt(timeline, t)` trả: loại đoạn, vị trí La Cà (đi trên `path` theo tỉ lệ ease-in-out; không có `path` thì nội suy thẳng để dời camera, không vẽ đường), số ngày, nơi trên thẻ, giờ đồng hồ, phần tuyến đã đi, mức phóng.
  - Mức phóng: 15 khi dừng. Khi đi, hạ mức phóng vừa đủ để tốc độ trôi trung bình của đoạn, tính ở mức phóng đó, không quá 260dp mỗi giây (thấp nhất 5), đổi êm ở 20% đầu và 20% cuối đoạn. Sang ngày: phóng thu lại rồi mở ra, đổi chỗ ở giữa đoạn.
- **FR-T043-3 — Bổ sung seam bản đồ `lib/core/map/`.** `AppMapController.moveTo(MapLatLng center, double zoom)` đặt camera ngay, không chuyển động. `AppMap.interactive` (mặc định `true`); `false` thì tắt kéo và phóng. `MapViewport { center, zoom, size }` có `project(MapLatLng)` đổi toạ độ sang dp theo phép chiếu Web Mercator (ô 512dp ở mức phóng 0). RD-56 và RD-02 không đổi hành vi.
- **FR-T043-4 — Màn phim RD-15, 15b, 15c, 15d.** `RecapScreen(trip: TripSummary)`.
  - Thanh trên: nút quay lại, tiêu đề "Nhìn lại chuyến đi".
  - Khung phim: `AppMap` không ghim, không tuyến, `interactive: false`, làm nền. Ghim tròn đánh số màu theo ngày, tuyến chưa đi nét mờ, tuyến đã đi màu ngày, La Cà giữa khung và ghim dưới chân (đang đi thì icon phương tiện) vẽ ở lớp trên bằng `MapViewport`, cùng tâm và mức phóng vừa đặt cho camera. Nhờ vậy TASK-044 vẽ lại được đúng lớp này vào video.
  - Lớp trên chỉ hiện khi bản đồ sẵn sàng (`onReady`). Bản đồ không tải được thì giữ thông báo và nút "Thử lại" của `AppMap`; thẻ, đồng hồ, thanh điều khiển vẫn dùng được.
  - Góc trên: thẻ "Ngày {n}" kèm tên thành phố; thẻ đồng hồ có icon mặt trời và giờ.
  - Sang ngày mới: giữa khung hiện chữ lớn "Ngày {n}", ẩn thẻ dưới khung.
  - Thẻ dưới khung: "Ngày {n}" và "Đã đến" (đang dừng), hoặc "{phương tiện} · {quãng đường}" cùng "Đang đến" (đang đi). Dưới là thẻ nơi: icon ghim, tên, địa chỉ.
  - Thanh điều khiển: nút Phát/Tạm dừng, hết phim là "Xem lại"; thanh kéo; "{m:ss} / {m:ss}".
- **FR-T043-5 — Phát, tạm dừng, kéo, giảm chuyển động.** Phim chạy theo `Ticker` của màn. Có dữ liệu và bản đồ sẵn sàng thì tự phát một lần, trừ khi `MediaQuery.disableAnimationsOf(context)` là `true` (AC-CD-51.2). Kéo thanh thời gian thì dừng phim và nhảy tới thời điểm đó. Tới `T` thì dừng ở nơi cuối. App về nền thì dừng phim.
- **FR-T043-6 — Rỗng RD-15i, 4 trạng thái và lối vào.** Đang tải, lỗi, mất mạng qua `AsyncStateView`. Phim rỗng: La Cà `MascotMood.think`, "Chưa có gì để nhìn lại", câu hướng dẫn, nút "Mở lịch trình" (về màn trước, snackbar "Mở tab Lịch trình để thêm địa điểm có vị trí."). Ở RD-11d, khối "Kể lại chuyến đi" có dòng "Nhìn lại chuyến đi" đứng trước "Xuất lịch trình", điều kiện hiện như khối đó (`hasItinerary`).

## 4. Giao diện & Trạng thái

Màn: RD-15, khung RD-15, 15b, 15c, 15d, 15i. Token, màu ngày, chữ theo `MASTER.md`; không chép mã màu từ ảnh export.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang gọi repository | `AsyncStateView` vòng chờ, tiêu đề "Nhìn lại chuyến đi" | Quay lại |
| Lỗi | `ServerFailure`, `NetworkFailure` (hết giờ chờ), `ApiFailure` khác 404 | `l.stateErrorMessage` | "Thử lại" gọi lại `load` |
| Mất mạng | `OfflineFailure` | `l.stateOfflineMessage` | "Thử lại" |
| Không còn chuyến | `ApiFailure(TRIP_NOT_FOUND)` | Snackbar `l.tripNotFound`, đóng màn | Không |
| Rỗng (RD-15i) | Không nơi nào có toạ độ, hoặc `ITINERARY_NOT_FOUND` | La Cà suy nghĩ, "Chưa có gì để nhìn lại", câu hướng dẫn | "Mở lịch trình" |
| Bản đồ nền lỗi | Khoá bản đồ thiếu, hết giờ nạp | "Không tải được bản đồ." của `AppMap`, không có La Cà, ghim, tuyến | "Thử lại" của `AppMap` nếu có |
| Bắt đầu (RD-15) | `t = 0` | La Cà ở nơi đầu, ngày đầu, giờ của nơi đầu, "Đã đến" | Tự phát |
| Đang đi (RD-15b) | Đoạn "đi" | Tuyến hiện dần, "Đang đến", giờ chạy | Tạm dừng, kéo |
| Sang ngày mới (RD-15c) | Đoạn "sang ngày" | Chữ lớn "Ngày {n}", camera thu rồi phóng | Tạm dừng, kéo |
| Hết phim (RD-15d) | `t = T` | Đứng ở nơi cuối, nút "Xem lại" | Xem lại |
| Giảm chuyển động | Hệ thống bật | Không tự phát, đứng ở khung đầu | Phát |

Nhãn đọc màn hình: nút "Phát", "Tạm dừng", "Xem lại"; thanh kéo "Thời điểm trong phim"; thẻ dưới khung đặt `liveRegion`. Lớp phim là hình trang trí, loại khỏi cây ngữ nghĩa; bản đồ nền cũng loại khi đã sẵn sàng (lúc lỗi thì giữ để đọc được nút "Thử lại").

Khác export: chưa có nút "Tuỳ chọn phim" và "Xuất video" (TASK-044 thêm); thẻ nơi chưa có ảnh.

## 5. Giao diện tích hợp & Dữ liệu

Hai GET, không `Idempotency-Key`. DTO chỉ đọc field trong bảng, field khác bỏ qua (rule 04). REQUEST: chỉ `tripId` trên đường dẫn; không gửi `date`.

**`GET /api/app/v1/routing/trips/{tripId}/itinerary/map`** (`route-api.md` §2.1). `200` `{ success: true, data: ItineraryMap }`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `itineraryVersion` | integer | — | So với `Itinerary.version` |
| `polylineEncoding` | enum `polyline5` | — | Cách giải `encodedPolyline` |
| `days[].date` | `YYYY-MM-DD` | — | Ghép với ngày của lịch |
| `days[].points[]` | `{ order, activityId, name, coordinates{lat,lng} }` | — | Nơi có toạ độ, theo `order` |
| `days[].segments[]` | `{ fromActivityId, toActivityId, status, encodedPolyline }` | `encodedPolyline` null khi `unavailable` | Đường đi |

`days[].unlocatable[]` không đọc: nơi ở đó không vào phim.

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (`itinerary-api.md` §2.7). `200` `{ success: true, data: Itinerary }`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | So với `itineraryVersion` |
| `days[].date`, `dayIndex` | `YYYY-MM-DD`, integer | — | Số ngày |
| `days[].destinationId` | UUIDv7 | — | Tên thành phố (đối chiếu `TripSummary.destinations`) |
| `days[].activities[].id` | UUIDv7 | — | Ghép với `points[].activityId` |
| `days[].activities[].startTime`, `endTime` | `HH:mm` | — | Giờ đồng hồ |
| `days[].activities[].place.address` | string | có | Dòng địa chỉ (`place-api.md` §3.1; RD-56 đã dùng, TASK-147) |
| `days[].legs[]` | `fromActivityId`, `toActivityId`, `transportMode`, `distance.meters`, `duration.minutes`, `source.name` | `transportMode`, `meters`, `minutes` có thể null | Phương tiện, quãng đường, thời gian chạy đồng hồ; nguồn để ghi công |

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ. `RecapFilm` chỉ sống trong state của màn.

## 6. Quy tắc nghiệp vụ & Biên

- **Thứ tự:** theo `points[].order` trong ngày.
- **Nơi không định vị được:** bỏ qua. Hai nơi còn lại liền kề không có `segments` chung ⇒ đoạn "đi" không có `path`.
- **Đoạn không có đường:** không vẽ tuyến, không vẽ đường thẳng giả (AC-F32.2). Camera lướt thẳng cùng La Cà; nhãn "Đang đến" vẫn hiện (§11 A1).
- **Phương tiện, quãng đường:** tên phương tiện dùng chữ có sẵn của RD-56, quãng đường theo `km()` ("0.6 km"). Thiếu `transportMode` hoặc không có chặng: "Di chuyển" với icon đường đi. Không có `meters`: chỉ hiện tên phương tiện.
- **Giờ đồng hồ:** đang dừng = `startTime` của nơi đó. Đang đi = giờ rời nơi trước (`endTime`, thiếu thì `startTime`) cộng `tỉ lệ thời gian đã qua của đoạn (tuyến tính) × minutes`, làm tròn phút. Không có `minutes`: tạm lấy 20 phút (§11 A2). `startTime` null: ẩn thẻ đồng hồ.
- **Tên thành phố:** `TripSummary.destinations` khớp `destinationId` của ngày; không khớp thì `TripSummary.title`; cả hai null thì `l.notDetermined`.
- **Lệch phiên bản:** `itineraryVersion` khác `Itinerary.version` thì tải lại cả hai đúng một lần; vẫn lệch thì dùng dữ liệu vừa tải, lần tải lại lỗi thì giữ kết quả lần đầu, như RD-56 (TASK-086 FR-T086-4). Mapper ghép theo `activityId` nên phần không khớp chỉ thiếu giờ hoặc phương tiện.
- **Một nơi duy nhất:** phim chỉ có một đoạn dừng, `T = 1,4`.
- **Không lộ dữ liệu ngoài phim:** không hiện chi phí, người đi cùng.
- **Ghi công** (ADR-E05 S8, S24): phim có chặng mà `source.name` chứa "OpenStreetMap" thì hiện dòng "© OpenStreetMap contributors" dưới khung phim, như RD-56. Logo Vietmap nằm ngay dưới hàng thẻ ngày, không bị thẻ nơi, La Cà hay chữ "Ngày {n}" che. Design chưa có dòng ghi công; thêm khi review mã 30/12/2026.
- **Tự phát một lần:** người dùng đã bấm Phát, Tạm dừng hoặc kéo trước khi bản đồ sẵn sàng thì không tự phát nữa.
- **Quyền riêng tư:** không xin quyền vị trí. Không log toạ độ, tên nơi.
- **Hiệu năng:** mỗi khung chỉ dựng lại lớp phim, đồng hồ, thanh thời gian; không dựng lại `AppMap`. Lệnh `moveTo` trước chưa xong thì chỉ giữ vị trí mới nhất, không xếp hàng.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `l.tripNotFound`, đóng màn |
| `ITINERARY_NOT_FOUND` | 404 | theo `itinerary-api.md` §4 | theo `itinerary-api.md` §4 | Trạng thái rỗng RD-15i (R-10.1) |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | `l.stateErrorMessage` + "Thử lại" |
| Mất mạng | — | — | — | `l.stateOfflineMessage` + "Thử lại" |
| Thân trả về sai dạng | — | — | — | `l.stateErrorMessage` + "Thử lại"; không lộ thân thô |

## 8. NFR liên quan

- Rule 04: đủ 4 trạng thái; nhãn "Địa chỉ: chưa xác định", "chưa xác định" đúng chữ; không log vị trí.
- Nút điều khiển ≥48dp; chữ hệ thống 130% không vỡ thẻ dưới khung và thanh điều khiển ở màn 360dp; giảm chuyển động thì không tự phát.
- Mục tiêu đề xuất, chưa có nguồn PRD: ≥50 khung/giây trên máy tầm trung; đo khi chạy máy thật.
- Coverage ≥70% dòng; `film_timeline.dart` và mapper nên ≥90%.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng mở Quản lý chuyến đi của một chuyến đã có lịch trình ở RD-11d THE SYSTEM SHALL hiện dòng "Nhìn lại chuyến đi"; WHEN chuyến chưa có lịch trình THE SYSTEM SHALL không hiện dòng đó.
- AC-2: WHEN màn tải xong phim có ít nhất một nơi có toạ độ AND bản đồ nền đã sẵn sàng AND máy không bật giảm chuyển động THE SYSTEM SHALL tự phát phim từ nơi đầu tiên với thẻ "Ngày 1" (AC-CD-51.2).
- AC-3: WHILE máy bật giảm chuyển động THE SYSTEM SHALL đứng ở khung đầu và chỉ phát khi người dùng bấm "Phát".
- AC-4: WHEN phim chạy qua chuyến 2 ngày THE SYSTEM SHALL đưa La Cà qua các nơi có toạ độ đúng thứ tự lịch trình và hiện chữ lớn "Ngày 2" khi sang ngày thứ hai.
- AC-5: IF một nơi không định vị được hoặc một đoạn không có đường THEN THE SYSTEM SHALL bỏ qua nơi đó và không vẽ đường giả.
- AC-6: WHEN người dùng kéo thanh thời gian THE SYSTEM SHALL dừng phim và hiện đúng khung tại thời điểm đó; WHEN phim tới cuối THE SYSTEM SHALL đổi nút thành "Xem lại", chạm thì chạy lại từ đầu.
- AC-7: IF chuyến không có nơi nào có toạ độ THEN THE SYSTEM SHALL hiện "Chưa có gì để nhìn lại" kèm nút "Mở lịch trình", không có thanh điều khiển; WHEN chạm "Mở lịch trình" THE SYSTEM SHALL về màn trước và báo "Mở tab Lịch trình để thêm địa điểm có vị trí." (AC-CD-51.1).
- AC-8: IF tải lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại".
- AC-9: IF bản đồ nền không tải được THEN THE SYSTEM SHALL hiện thông báo của bản đồ, không vẽ La Cà, ghim, tuyến trên nền trống, và vẫn cho xem thẻ nơi, giờ bằng thanh điều khiển.

## 10. Test Cases

TDD: `test(TASK-043)` đỏ trước `feat(TASK-043)`. Bản đồ thay bằng `test/support/recording_app_map.dart`; repository giả chỉ nằm trong `test/`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Mapper với JSON theo ví dụ contract (2 ngày, 1 nơi `unlocatable`, 1 đoạn `unavailable`) | Đúng số nơi mỗi ngày theo `order`; nơi `unlocatable` không có; đoạn `unavailable` có `path = null`; `startTime`, phương tiện ghép đúng `activityId` | — |
| TC-02 | Mapper: mọi ngày `points = []` · JSON có field lạ | Phim rỗng · field lạ bị bỏ, không lỗi | — |
| TC-03 | Đoạn có `encodedPolyline` ví dụ của contract | Ra `[(38.5,-120.2),(40.7,-120.95),(43.252,-126.453)]` | — |
| TC-04 | `buildFilmTimeline`: 2 ngày, ngày 1 có 2 nơi cách 5 km, ngày 2 có 1 nơi | Đoạn: dừng 1,4 · đi 2,0 · dừng 1,4 · sang ngày 1,2 · dừng 1,4; `T = 7,4` | — |
| TC-05 | `buildFilmTimeline(dayNumber: 2)` | Chỉ các nơi của ngày 2, bắt đầu từ `t = 0` | — |
| TC-06 | `frameAt`: giữa đoạn đi có 30 phút, `endTime` nơi trước 10:00 · đoạn đi không có số phút | Đang đi, giờ 10:15 · giờ theo 20 phút tạm (10:10) | — |
| TC-07 | `RemoteRecapRepository`: một GET trả 500 · mất mạng · lệch phiên bản một lần, lệch cả hai lần | `Err(ServerFailure)` · `Err(OfflineFailure)` · tải lại đúng một lần rồi dùng dữ liệu lần hai | — |
| TC-08 | Widget: đang tải → lỗi + "Thử lại" → mất mạng + "Thử lại" → rỗng | Đủ bốn trạng thái; "Thử lại" gọi lại `load`; rỗng có chữ và nút đúng design, không có thanh điều khiển | — |
| TC-09 | Widget: chạm "Mở lịch trình" | Màn đóng; snackbar "Mở tab Lịch trình để thêm địa điểm có vị trí." | — |
| TC-10 | Widget: mở với dữ liệu thường, bản đồ sẵn sàng | Tự phát (nút có nhãn "Tạm dừng"); "Ngày 1", "Đã đến"; bản đồ nhận `moveTo` vào nơi đầu, `interactive = false` | — |
| TC-11 | Widget: `MediaQueryData(disableAnimations: true)` | Không tự phát; nút "Phát" | — |
| TC-12 | Widget: bơm thời gian tới giữa đoạn đi · tới đoạn sang ngày · tới `T` | "Đang đến" và nhãn phương tiện · chữ lớn "Ngày 2" · nút "Xem lại", chạm thì về `0:00` | — |
| TC-13 | Widget: kéo thanh thời gian khi đang phát | Phim dừng; khung khớp thời điểm kéo | — |
| TC-14 | Widget RD-11d: chuyến có lịch · chưa có lịch | Có "Nhìn lại chuyến đi", chạm mở RD-15 · không có dòng đó | SP-51 |
| TC-15 | `devOverrides`, `remoteOverrides` resolve `recapRepositoryProvider` | Đều là `RemoteRecapRepository` | — |
| TC-16 | Widget 360dp, chữ 130% | Không tràn ở thẻ dưới khung, thanh điều khiển | — |
| TC-17 | `MapViewport.project`: tâm · điểm lệch 360/512 độ kinh ở mức phóng 0 · tăng mức phóng 1 | Giữa khung · lệch 1dp về phải · khoảng lệch gấp đôi | — |
| TC-18 | Widget: khoá bản đồ bị từ chối | Có "Không tải được bản đồ."; không có La Cà, ghim; không tự phát; bấm "Phát" thì thẻ vẫn đổi nơi | — |
| TC-19 | Widget: `TRIP_NOT_FOUND` · `ITINERARY_NOT_FOUND` | Đóng màn kèm snackbar · trạng thái rỗng | — |
| TC-20 | `frameAt`: đoạn đi 100 km | Mức phóng giữa đoạn thấp hơn lúc dừng, không dưới 5; hai đầu đoạn bằng mức lúc dừng | — |
| TC-21 | Widget: nơi không có `place.address` · app về nền khi đang phát | "Địa chỉ: chưa xác định" · phim dừng, nút "Phát" | — |

Không gọi AI, không cần eval case (rule 07). Khi có máy ảo hoặc máy thật và khoá bản đồ: đối chiếu export (rule 08), kiểm ghim nằm đúng chỗ trên nền bản đồ.

## 11. Giả định & Câu hỏi mở

**Đổi so với bản 22/12 (Sang duyệt cùng phiếu này):**

| Mục | Bản 22/12 | Bản này | Vì sao |
|---|---|---|---|
| Nguồn dữ liệu, TC-07, TC-15 | `FakeRecapRepository`, fixture trong `assets/` | `RemoteRecapRepository` | Staging đã có dữ liệu; không thêm giả trong `lib/` |
| AC-1, TC-14 | Menu một chuyến ở RD-11 | Khối "Kể lại chuyến đi" ở RD-11d | Đúng design; RD-11d có từ TASK-163 |
| Lệch phiên bản | Báo lỗi sau một lần tải lại | Dùng dữ liệu vừa tải | Cùng cách với RD-56 |
| Địa chỉ | Luôn "chưa xác định" | `place.address`, thiếu mới ghi "chưa xác định" | Staging đã trả (TASK-147) |
| TC-10 | Seam nhận ghim, tuyến | Seam nhận `moveTo`; ghim, tuyến ở lớp phim | FR-T043-3 |
| AC-2, FR-T043-5, TC-10 | Tải xong là tự phát | Chờ thêm bản đồ nền sẵn sàng; bản đồ lỗi thì không tự phát | Phim 20 giây chạy trên nền trống thì người xem mất phần đầu |
| §4, sang ngày mới | Hành động "Không" | Vẫn tạm dừng, kéo được | Thanh điều khiển luôn có trên màn |
| Quãng đường | "1,2 km", "800 m" | `km()`: "1.2 km", "0.8 km" | Cùng cách viết với RD-63, RD-56 và khung RD-15b |
| Sửa `lib/core/map/` | Seam thiếu thì dừng | Bổ sung `moveTo`, `interactive`, `MapViewport` | Seam hiện không đặt được tâm và mức phóng |
| TC-06 | Có nhãn "Đang đến" | Loại đoạn "đang đi"; nhãn kiểm ở TC-12 | Hàm thuần không trả chữ. Giá trị giờ giữ nguyên |
| TC-07 | Kịch bản `empty` ra phim rỗng | Kiểm phim rỗng ở TC-02, TC-08 | Không còn kịch bản giả |
| Thêm mới | — | AC-9, TC-17 → TC-21 | Bản đồ nền lỗi, phép chiếu, mức phóng, thiếu địa chỉ, về nền |
| Tham số ngày | `dayIndex` | `dayNumber` | Trùng tên với RD-56; giá trị vẫn là `dayIndex` của contract |

**Giá trị kỳ vọng đổi ở test đã có (Type B, hard rule #3, cần Sang chốt):** TASK-163 TC-03, AC-05 (`trip_manage_screen_test.dart`): RD-11d từ đúng 4 dòng thành 5 dòng, "Nhìn lại chuyến đi" ra khỏi danh sách chữ bị ẩn (6 còn 5 chữ). TASK-163 §11 Q1 đã ghi ẩn "tới khi có màn thật".

- **Q1 (CR):** F-51 ghi "Could · Cần CR". Sang giao làm ngày 30/12/2026 (`00-authority` §A, rule 08 luật 1); PO lập CR song song.
- **A1:** đoạn không có đường: camera lướt thẳng, không vẽ tuyến. Design ghi "cách thể hiện chưa vẽ trong mockup".
- **A2:** chặng không có số phút lấy tạm 20 phút để chạy đồng hồ, theo prototype.
- **A3:** thêm SP-51 vào `TEST_PLAN.md` trong cùng lượt.
- **A4:** DTO riêng của `trip_recap`, không import feature `map` (rule 03 luật 3), như TASK-086 đã làm với `itinerary`.
- **A5:** `moveTo` đi qua kênh nền tảng nên nền bản đồ có thể chậm hơn lớp phim một, hai khung khi camera chạy. Kiểm trên máy; thấy rõ thì làm trễ lớp phim bằng đúng khoảng đó.
- **A6:** thư mục `lib/features/trip_recap/` có từ bản 22/12, chưa có trong bảng ở rule 03. Bổ sung dòng đó theo ADR-AP, chờ Sang chốt, ở PR ghim spec của phiếu này, tách khỏi phần mã.

## 12. Files to Create/Modify

- `lib/core/map/app_map.dart` — sửa (`moveTo`, `interactive`)
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/core/map/map_viewport.dart` — tạo mới
- `lib/core/design_system/tokens/app_icons.dart` — sửa (phát, tạm dừng, xem lại, mặt trời)
- `lib/features/trip_recap/domain/recap_film.dart` — tạo mới (entity và `RecapRepository`)
- `lib/features/trip_recap/domain/film_timeline.dart` — tạo mới
- `lib/features/trip_recap/data/dto/recap_dto.dart` — tạo mới
- `lib/features/trip_recap/data/dto/recap_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/trip_recap/data/dto/recap_dto.g.dart` — tạo mới (sinh)
- `lib/features/trip_recap/data/remote_recap_repository.dart` — tạo mới (gọi API, mapper)
- `lib/features/trip_recap/state/recap_controller.dart` — tạo mới (provider repository, controller)
- `lib/features/trip_recap/presentation/recap_screen.dart` — tạo mới
- `lib/features/trip_recap/presentation/film_frame.dart` — tạo mới (lớp phim, thẻ ngày, đồng hồ, thẻ nơi)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `lib/features/trips/presentation/trip_manage_screen.dart` — sửa
- `test/core/map/map_viewport_test.dart` — tạo mới
- `test/features/trip_recap/film_timeline_test.dart` — tạo mới
- `test/features/trip_recap/recap_data_test.dart` — tạo mới
- `test/features/trip_recap/recap_screen_test.dart` — tạo mới
- `test/features/trips/presentation/trip_manage_screen_test.dart` — sửa
- `test/support/recording_app_map.dart` — sửa (ghi lời gọi `moveTo`)

Tổng 24 file, đúng trần. Chữ mới trong ARB: `recapTitle` "Nhìn lại chuyến đi", `recapDay` "Ngày {n}", `recapArrived` "Đã đến", `recapHeading` "Đang đến", `recapMoving` "Di chuyển", `recapPlay` "Phát", `recapPause` "Tạm dừng", `recapReplay` "Xem lại", `recapSeekLabel` "Thời điểm trong phim", `recapEmptyTitle` "Chưa có gì để nhìn lại", `recapEmptyBody` "Thêm vài địa điểm có vị trí vào lịch trình để La Cà cùng bạn đi lại chuyến này nhé.", `recapOpenItinerary` "Mở lịch trình", `recapOpenItineraryHint` "Mở tab Lịch trình để thêm địa điểm có vị trí.". Chữ đã có trong ARB thì dùng lại.
