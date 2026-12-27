# TASK-086: RD-56 — Bản đồ chuyến đi đọc staging: ngày, cả chuyến, thẻ một nơi

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-031-ban-do-chuyen-di (2/4): TASK-031 seam `lib/core/map/` và Vietmap trên Android → **TASK-086 màn RD-56 đọc staging** → TASK-142 làm lại giao diện, chế độ tối → TASK-087 danh sách chặng, nơi không định vị được
**Dependencies**: TASK-031 (blocks) — dùng `AppMap`, `AppMapController`, `decodePolyline5` · `route-api.md` v0.2 §2.1, §3.1 và `itinerary-api.md` v0.11 §2.7, §3.3, §3.4, §3.6 (contract, đã ký, backend `47385e4` đã có) · TASK-026 (file) — cùng sửa `lib/core/di/data_overrides.dart`; làm sau khi TASK-026 merge · TASK-032 (file) — bản viết lại 24/12 cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart`, `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb` và hai file sinh; phiếu này chỉ đổi dòng `onMap`, thêm một hàm mở màn, thêm một override; phiếu nào merge sau thì rebase và sinh lại l10n
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-086` (24/12) ra: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035–039, 043, 044, 051, 052, 087) · `lib/core/di/data_overrides.dart` (028–030, 034, 035, 037–040, 043, 051) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 030, 032, 034, 039, 051, 052) · `lib/core/design_system/tokens/app_icons.dart` (052) · `test/support/trip_map_sample.dart`, `lib/features/map/state/trip_map_controller.dart`, `lib/features/map/presentation/trip_map_sheet.dart`, `lib/features/map/presentation/trip_map_screen.dart` (087). TASK-026 thuộc nhóm "Must còn lại" nên script không so; đối chiếu tay: trùng `data_overrides.dart`. 028, 029, 051, 052 đã merge nên không chặn
**Trạng thái**: Nháp 24/12, tách từ TASK-031. Sang chốt Q8, Q9 ngày 24/12 (§11). Chấm độc lập PASS (lần 3, 24/12)

## 1. Mục đích & Phạm vi

Ở RD-63, nút "Xem đường đi trên bản đồ" chỉ hiện snackbar "sẽ làm ở bước bản đồ" (`lib/features/itinerary/presentation/day_plan_view.dart:490`). Phiếu này mở bản đồ thật của lịch đã lưu trên máy chủ, để người đi thấy các nơi trong ngày nằm đâu và đi theo thứ tự nào.

**Trong phạm vi**
- Đọc `GET …/itinerary/map` và `GET …/itinerary` trên staging.
- RD-56, RD-56b, RD-56d: ghim đánh số, tuyến, tab ngày, "Tất cả", tấm dưới thu gọn cho một nơi.
- 4 trạng thái và trạng thái không nơi nào định vị được.
- Lối vào từ RD-63 nhánh máy chủ, mở đúng ngày đang xem.

**Ngoài phạm vi**
- Kéo tấm dưới lên, danh sách chặng, mục "Không định vị được": TASK-087. Phiếu này chưa hiện tay nắm kéo.
- Mở Google Maps: Sang chốt 24/12 nút "Chỉ đường" báo sẽ có ở bản sau.
- Bản đồ cho phương án đang xem: staging chưa có endpoint (§11 Handoff). Nút giữ snackbar cũ.
- Lối vào từ tấm Chỉ đường của RD-57.
- Vị trí người dùng, quyền vị trí.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must): AC-LT-35.1, 35.2, 35.4; phần không đặt ghim giả của 35.3. BR-01, R-05.10 |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:249`), R-05.10 (`:263`) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md`: "Đi vào và đi ra", "Bố cục", "Trạng thái", "Dữ liệu hiển thị", khung RD-56, 56b, 56d · export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png`, `rd-56-ban-do-chuyen-di@states.png` · `MASTER.md` §4 `MapView`, `DayTabs`; §6; §9 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/route-api.md` v0.2 §2.1, §3.1, §4 · `itinerary-api.md` v0.11 §2.7, §3.3, §3.4, §3.6 · `place-api.md` §3.1 (`rating`, `ratingCount`) · `registry.md:44` (`impl`) |
| Consumer | `afp-app` là consumer duy nhất của `route-api.md` |
| ADR | ADR-E05 mục 1 và "Sửa 09/12/2026" S10 |
| Rule | 03 luật 2, 3 · 04 · 08 · 09 |
| Chain | TASK-031: seam · TASK-087: danh sách chặng dùng dữ liệu của phiếu này |

## 3. Yêu cầu chức năng

**FR-T086-1: Dữ liệu.**
- `TripMapRepository.load(tripId)` trả `Result<TripMap>` cho cả chuyến. Đổi ngày lọc trong app, không gọi lại.
- `RemoteTripMapRepository` gọi song song hai endpoint ở §5, không gửi `date`. Một bên lỗi thì trả lỗi đó; cả hai lỗi thì trả lỗi của bản đồ.
- `trip_map_mapper.dart` ghép theo `activityId`:
  - `TripMapDay`: `date`, `dayNumber` (từ `dayIndex`), `stops` gộp `points` và `unlocatable` theo `order`.
  - `TripMapStop`: `activityId`, `order`, `name`, `type`, `position?`, `startTime?`, `rating?`, `ratingCount?`.
  - `TripMapSegment` cho mỗi cặp nơi liền nhau: `fromActivityId`, `toActivityId`, `routePoints?`, `mode?` (`StopTravel` của `core`), `minutes?`, `meters?`, `sourceName?`, `isEstimate`. Chặng tìm theo `segments[].legId`; không có đoạn, hoặc `legId` không khớp chặng nào, thì tìm `legs[]` cùng cặp `fromActivityId`, `toActivityId`. Hai lời gọi có thể rơi vào hai lần tính chặng khác nhau, lúc đó mã chặng đổi mà `version` không đổi.
  - `mapVersionMatches`: `ItineraryMap.itineraryVersion` bằng `Itinerary.version`.
- Đoạn vắng mặt, `unavailable`, polyline hỏng hoặc `polylineEncoding` khác `polyline5`: `routePoints = null`. `type`, `transportMode` lạ: `null`. Field lạ bỏ qua.
- Phút, mét, phương tiện, nguồn của chặng đọc ngay ở phiếu này để TASK-087 không phải sửa tầng dữ liệu.
- `data_overrides.dart` gắn `RemoteTripMapRepository` cho cả bản dev và bản thật.

**FR-T086-2: Màn và bản đồ.** `TripMapScreen(tripId, title, initialDate?, initialActivityId?, onOpenActivity)`.
- `AppMap` toàn màn. Thanh trên nổi: "Quay lại", tên điểm đến, "Thấy hết các nơi" (gọi `fitAll` với các ghim đang hiện).
- Hàng ngày trượt ngang: "Tất cả", rồi từng ngày dạng "25 thg 12". Tab đang chọn luôn thấy trọn.
- Ghim: nơi có toạ độ của ngày đang chọn, ghi `order`. "Tất cả" ghi "{ngày}·{thứ tự}". Màu theo `dayNumber − 1`.
- Tuyến: chỉ đoạn có `routePoints`, cùng màu ngày.
- Mở màn và đổi ngày: chọn nơi đầu tiên của ngày, gọi `fitAll`. Có `initialActivityId` thì chọn nơi đó.
- Mỗi lần `AppMap` gọi `onReady` (lần đầu, dựng lại sau "Thử lại", tự hồi phục): gọi `fitAll` một lần với các ghim đang hiện, giữ nguyên ngày và nơi đang chọn. Không giật camera người dùng đang xem, vì `onReady` chỉ đến một lần cho mỗi lần dựng và bản đồ vừa dựng chưa có camera nào do người dùng đặt.
- `onReady` đến trước dữ liệu: chưa gọi `fitAll`, gọi một lần khi dữ liệu về.
- Bản đồ đang hiện thì ngoài mở màn, đổi ngày và nút "Thấy hết các nơi", không gọi `fitAll`. Dữ liệu tự tải lại do lệch phiên bản hay lỗi tải ô đều giữ nguyên camera.

**FR-T086-3: Tấm dưới, thẻ một nơi.**
- "{k}/{n} · Lịch trình", nút "Nơi trước", "Nơi sau"; tắt ở đầu và cuối.
- Số màu, tên nơi, "Ngày {n} · {thứ, ngày} · {giờ}". Thiếu giờ thì bỏ phần giờ.
- "{điểm} ({số lượt})" hoặc "Đánh giá: chưa xác định", kèm loại nơi: "Điểm đến", "Ăn uống", "Chỗ ở"; loại lạ "chưa xác định".
- Dòng địa chỉ: tên điểm đến của chuyến, vì staging chưa có địa chỉ; nơi không có toạ độ ghi "Không định vị được trên bản đồ". Không có ảnh.
- "Xem chi tiết": gọi `onOpenActivity(activityId)`, RD-63 mở RD-57.
- "Chỉ đường": khoá khi nơi không có toạ độ; còn lại chạm hiện snackbar "Chỉ đường sẽ có ở bản sau.".
- Vuốt ngang tấm, chạm "Nơi trước", "Nơi sau" hoặc chạm ghim: đổi nơi. Ghim của nơi mới có `isVisible = false` thì gọi `ensureVisible`; nơi không có toạ độ thì camera đứng yên.

**FR-T086-4: Lệch phiên bản và thử lại.** "Thử lại" ở trạng thái lỗi hoặc mất mạng gọi lại `load` và tăng `reloadCount` của `AppMap`, để một lần chạm nạp lại cả dữ liệu lẫn bản đồ nền. "Thử lại" ở vùng bản đồ (TASK-031) chỉ nạp lại bản đồ nền. `mapVersionMatches = false`: tự tải lại đúng một lần, không hiện lỗi. Vẫn lệch thì dùng dữ liệu vừa tải.

**FR-T086-5: Lối vào.** Trong `day_plan_view.dart`, `onMap`:
- `saved` và `serverBacked`, có `tripId`: mở `TripMapScreen` với `title` là `city`, `initialDate` là ngày đang xem.
- `saved` mà không `serverBacked` (chuyến chỉ có trong máy): giữ nút, hiện snackbar "Chuyến này chưa có bản đồ.".
- Phương án đang xem (`saved = false`): giữ snackbar cũ.

Không sửa `itinerary_screen.dart` vì `DayPlanView` đã nhận đủ tham số.

## 4. Giao diện & Trạng thái

Design page và export ở §2. Token lấy từ `AppColors`, `AppRadius`, `AppSpace`, `AppShadows`; không chép mã màu từ ảnh. Icon thêm vào `AppIcons` cùng bộ Phosphor.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56 | Các nơi trong ngày | Ghim, tuyến của ngày, thẻ nơi đầu tiên | Đổi nơi |
| RD-56b | Một nơi khác được chọn | Thẻ đổi, ghim nổi lên | "Nơi trước", "Nơi sau", vuốt ngang |
| RD-56d | Cả chuyến | "Tất cả" đang chọn, ghim mọi ngày | Chọn ngày |
| — | Đang tải | Khung xương một thẻ trong tấm dưới, sau 300 ms | "Quay lại" |
| — | Rỗng | "Ngày này chưa có hoạt động." | Chọn ngày khác |
| — | Không nơi nào có toạ độ | "Chưa có địa điểm nào định vị được trên bản đồ.", thẻ vẫn xem được, nút "Xem dạng danh sách" | Về RD-63 |
| — | Lỗi | `StateView.failure` trong tấm dưới: "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| — | Mất mạng | `StateView.failure`: "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| — | Không có bản đồ | "Không tải được bản đồ." và nút "Thử lại" ở vùng bản đồ (TASK-031; thiếu khoá hoặc khoá bị từ chối thì không có nút), thẻ và tab ngày vẫn dùng | "Thử lại", đổi nơi, đổi ngày |

Trợ năng: mọi nút chỉ có icon có nhãn đọc và vùng chạm ≥48dp; đổi nơi có nút, không chỉ vuốt; cỡ chữ 130% không vỡ thẻ. Thẻ một nơi đọc "Nơi {i}, ngày {n}: {tên}".

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/routing/trips/{tripId}/itinerary/map` (`route-api.md` v0.2 §2.1)

Request: `tripId` (UUIDv7, path, bắt buộc); `date` (`YYYY-MM-DD`, query, tuỳ chọn), app không gửi. Response `200` `{ success, data: ItineraryMap }`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | — | Không dùng |
| `itineraryVersion` | integer | — | So phiên bản |
| `polylineEncoding` | enum `polyline5` | — | Chọn cách giải mã |
| `days[].date` | `YYYY-MM-DD` | — | Tab ngày |
| `days[].points[]` | `{ order, activityId, placeId, name, type, coordinates{lat,lng} }` | — | Ghim; không đọc `placeId` |
| `days[].unlocatable[]` | `{ order, activityId, placeId, name, type }` | — | Nơi không có toạ độ |
| `days[].segments[]` | `{ legId, fromActivityId, toActivityId, status, encodedPolyline }` | `encodedPolyline` ✔ | Tuyến |

`type`: `attraction` · `dining` · `lodging`. `status`: `available` · `unavailable`.

Hành vi thật, đọc ở `ItineraryMapService.java`, `ItineraryEditService.java` (`origin/main` `47385e4`):
- `order` đánh chung cho `points` và `unlocatable`, bắt đầu từ 1.
- Chặng liên tỉnh không có trong `segments`.
- Sau khi sửa lịch, chặng của ngày bị xoá rồi mới tính lại, `version` không tăng thêm. Vì vậy có lúc `segments` thiếu đoạn, không phải `unavailable`.

OpenAPI của staging trùng tên schema `Day`; dùng bảng trên, không sinh mã từ OpenAPI.

### `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (`itinerary-api.md` v0.11 §2.7)

Request: `tripId` (UUIDv7, path, bắt buộc). Response `200` `{ success, data: Itinerary }`, `MapItineraryDto` chỉ đọc:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | So phiên bản |
| `days[].date`, `days[].dayIndex` | `YYYY-MM-DD`, integer | — | Số ngày |
| `days[].activities[].id`, `startTime` | UUIDv7, `HH:mm` | — | Ghép nơi, giờ |
| `days[].activities[].place.rating`, `ratingCount` | number, integer | ✔ | Đánh giá |
| `days[].legs[].id` | UUIDv7 | — | Ghép với `legId` |
| `days[].legs[].fromActivityId`, `toActivityId` | UUIDv7 | ✔ | Ghép khi không có đoạn |
| `days[].legs[].transportMode` | `TransportMode` | ✔ | Phương tiện |
| `days[].legs[].duration` | `{ minutes, status }` | `minutes` ✔ | Phút |
| `days[].legs[].distance` | `{ meters, status }` | `meters` ✔ | Mét |
| `days[].legs[].source` | `{ name, isEstimate, updatedAt }` | `updatedAt` ✔ | `name`, `isEstimate` cho TASK-087; không đọc `updatedAt` |

Feature `map` có DTO riêng, không import DTO của feature `itinerary` (rule 03 luật 3).

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Nơi không có toạ độ: không có ghim, giữ `order`; số của ghim sau không dồn lại (R-05.10).
2. Không nối đường thẳng thay tuyến thiếu.
3. Thứ tự theo `order` của máy chủ, app không sắp lại.
4. Thiếu đánh giá ghi "Đánh giá: chưa xác định", không hiện 0 (BR-01).
5. Hoạt động có ở bản đồ mà không có ở lịch: vẫn hiện nơi, bỏ giờ và đánh giá.
6. Hai lần gọi là GET, không có `Idempotency-Key`; tự tải lại tối đa một lần.
7. Rời màn khi đang tải: bỏ kết quả, không báo lỗi.
8. Không log toạ độ, tên nơi. `lib/` không có bản giả.

## 7. Xử lý lỗi

| Mã, điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` (cả chuyến của người khác) | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `messageVi`, đóng màn |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Snackbar `messageVi`, đóng màn |
| `ROUTING_DATE_NOT_IN_ITINERARY` | 422 | Ngày này không có trong lịch trình. | This date is not in the itinerary. | App không gửi `date`; gặp thì như lỗi chung |
| `AUTH_*` | 401 | Theo `account-api.md` §4.1 | Theo `account-api.md` §4.1 | Luồng phiên hết hạn đang có |
| `OfflineFailure` | — | — | — | Trạng thái mất mạng, "Thử lại" |
| `ServerFailure`, `NetworkFailure` | 5xx, — | — | — | Trạng thái lỗi, "Thử lại"; không lộ body |

## 8. NFR liên quan

- Rule 04: đủ 4 trạng thái, vùng chạm ≥48dp, cỡ chữ 130%.
- MASTER §9: thẻ một nơi cùng "Nơi trước", "Nơi sau" là cách xem thay bản đồ ở phiếu này; danh sách đầy đủ ở TASK-087. Phân biệt ngày bằng số, không chỉ bằng màu.
- Rule 02: coverage ≥70% toàn hệ; `trip_map_mapper.dart` ≥85%.

## 9. Acceptance Criteria (EARS)

Giữ nguyên văn từ TASK-031 bản 22/12:

- AC-1: WHEN người dùng chạm "Xem đường đi trên bản đồ" ở lịch đã lưu THE SYSTEM SHALL mở RD-56 ở đúng ngày đang xem, ghim đánh số theo thứ tự trong ngày, tuyến nối hai nơi liền nhau, tấm dưới ở nơi đầu tiên (AC-LT-35.1).
- AC-2: WHEN người dùng vuốt ngang tấm dưới hoặc chạm "Nơi sau" THE SYSTEM SHALL chọn nơi kế tiếp, làm ghim đó nổi lên, và dời bản đồ tới ghim chỉ khi ghim bị che hoặc nằm ngoài vùng thấy (AC-LT-35.1).
- AC-3: WHEN người dùng chọn "Tất cả" THE SYSTEM SHALL hiện ghim mọi ngày, mỗi ngày một màu, số ghi "{ngày}·{thứ tự}" (AC-LT-35.2).
- AC-6: IF ngày đang chọn không có hoạt động THEN THE SYSTEM SHALL hiện "Ngày này chưa có hoạt động." (AC-LT-35.4).
- AC-8: IF tải dữ liệu bản đồ lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng trong tấm dưới kèm "Thử lại".

Thêm mới:

- AC-21: IF một nơi không có toạ độ THEN THE SYSTEM SHALL không đặt ghim, giữ số thứ tự của nơi đó và khoá "Chỉ đường" khi nơi đó được chọn.
- AC-22: IF một đoạn vắng mặt, `unavailable` hoặc giải mã lỗi THEN THE SYSTEM SHALL không vẽ đoạn đó và vẫn vẽ các đoạn khác.
- AC-23: IF phiên bản bản đồ khác phiên bản lịch THEN THE SYSTEM SHALL tải lại đúng một lần.
- AC-24: WHEN người dùng chạm "Chỉ đường" ở nơi có toạ độ THE SYSTEM SHALL hiện "Chỉ đường sẽ có ở bản sau." và không rời app.
- AC-25: WHEN người dùng chạm "Xem chi tiết" THE SYSTEM SHALL mở RD-57 của đúng hoạt động đó.
- AC-26: IF không tải được bản đồ nền THEN THE SYSTEM SHALL vẫn cho đổi ngày, đổi nơi và xem thẻ một nơi.
- AC-27: IF không nơi nào trong ngày có toạ độ THEN THE SYSTEM SHALL hiện "Chưa có địa điểm nào định vị được trên bản đồ." và nút "Xem dạng danh sách" đưa về RD-63.
- AC-28: WHEN người dùng chạm nút bản đồ ở chuyến chỉ có trong máy THE SYSTEM SHALL hiện "Chuyến này chưa có bản đồ." và không mở RD-56.
- AC-29: WHEN người dùng chạm "Thử lại" ở trạng thái lỗi hoặc mất mạng THE SYSTEM SHALL tải lại dữ liệu và nạp lại bản đồ nền nếu bản đồ nền đang lỗi.

## 10. Test Cases

Cỡ L: `test(TASK-086)` đỏ trước `feat(TASK-086)`. Widget test dùng `test/support/recording_app_map.dart` của TASK-031.

Dữ liệu mẫu ở `test/support/trip_map_sample.dart`, dạng JSON của hai endpoint §5, là "`trip_map.json`" mà TC cũ nhắc tới:
- 3 ngày, ngày 2 trống, hai phiên bản đều là 7.
- Ngày 1: Bán đảo Sơn Trà, Bảo tàng Điêu khắc Chăm, "Quán D" (không có toạ độ, `order` 3), Cầu Rồng. Đoạn 1→2 có tuyến, chặng taxi 25 phút, 11.800 m, nguồn "Vietmap". Đoạn 2→3 không có tuyến, không có chặng. Đoạn 3→4 không có tuyến, chặng taxi thiếu thời gian.
- Ngày 3: hai nơi, một đoạn có tuyến.

Giữ nguyên văn từ TASK-031 bản 22/12. ⚠️ Type B, Sang duyệt 24/12 (§11 Q9): TC-02, 03, 04, 06, 07, 08, 11, 13, 14.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-02 | DTO + mapper với `trip_map.json` (thêm field lạ, một `type` lạ, một `transportMode` lạ) | Ngày 1 có 4 nơi theo `order`, "Quán D" `position = null` giữ `order` 3; đoạn 2→3 `routePoints = null`; đoạn 1→2 có điểm và phút, mét của chặng taxi; giá trị lạ → `null`; `mapVersionMatches = true` | — |
| TC-03 | `FakeTripMapRepository`: kịch bản `error`, `offline`, `empty` · `setItineraryVersionDrift()` | `Err(ServerFailure)` · `Err(OfflineFailure)` · mọi ngày không có nơi · `mapVersionMatches = false` | — |
| TC-04 | `ProviderContainer` với `devOverrides` và `remoteOverrides` | `tripMapRepositoryProvider` là `FakeTripMapRepository` ở cả hai | — |
| TC-06 | Widget RD-63 lịch đã lưu đang ở ngày 3 → chạm "Xem đường đi trên bản đồ" | Mở RD-56, tab ngày 3 được chọn; ghim "1", "2"; một tuyến; `fitAll` được gọi | SP mới (§11 Q6) |
| TC-07 | Widget RD-56 ngày 1 | Ghim "1", "2", "4" (không có "3"); 1 tuyến; thẻ "1/4 · Lịch trình", "Bán đảo Sơn Trà", "Nơi trước" tắt | — |
| TC-08 | Widget: "Nơi sau" hai lần · vuốt ngang trái | Thẻ "3/4", "Quán D", "Không định vị được trên bản đồ", "Chỉ đường" tắt · thẻ đổi sang nơi kế; ghim chọn đổi; `ensureVisible` chỉ gọi khi ghim nằm ngoài vùng thấy (controller giả báo) | — |
| TC-11 | Widget: 4 trạng thái — đang tải quá 300 ms, lỗi + "Thử lại", mất mạng + "Thử lại", ngày 2 trống | Khung xương trong tấm dưới · câu lỗi chung, "Thử lại" gọi lại `load` · câu mất mạng · "Ngày này chưa có hoạt động." | — |
| TC-13 | Widget: phiên bản lệch | `load` gọi đúng hai lần, không lặp thêm | — |
| TC-14 | Widget: "Thấy hết các nơi" · mở với `initialActivityId` của Cầu Rồng | `fitAll` gọi với các ghim đang hiện · thẻ "4/4", "Cầu Rồng" | — |
| TC-15 | Widget RD-63 phương án đang xem (`saved = false`) → chạm nút bản đồ | Snackbar cũ, không mở RD-56 | — |

Thi công theo bảng đã duyệt ở §11 Q9; bảng trên giữ nguyên văn để tra. **TC-04 viết theo bản đã duyệt:** `tripMapRepositoryProvider` là `RemoteTripMapRepository` ở cả hai. TC còn lại giữ đúng giá trị kỳ vọng, chỉ đổi nơi đặt bản giả và mẫu dữ liệu. "SP mới (§11 Q6)" ở TC-06 là số câu hỏi của bản 22/12, nay là SP-05.

Thêm mới:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-21 | Widget: chạm "Tất cả" | `AppMap` nhận ghim "1·1", "1·2", "1·4", "3·1", "3·2"; ghim ngày 1 và ngày 3 khác `colorIndex` | SP-05 |
| TC-22 | Mapper: xoá đoạn 1→2 khỏi `segments`, giữ chặng trong `legs[]` · polyline hỏng · `polylineEncoding: "geojson"` · đoạn 1→2 có tuyến nhưng `legId` không khớp chặng nào, cặp hoạt động vẫn khớp | `routePoints = null` ở ba ca đầu; ca đầu vẫn có 25 phút, 11800 m · ca cuối có `routePoints`, taxi, 25 phút, 11800 m, `sourceName` "Vietmap", `isEstimate = true` | — |
| TC-23 | `RemoteTripMapRepository` với adapter HTTP giả: hai `200` · bản đồ `404 ITINERARY_NOT_FOUND` · lịch `500` | Gọi đúng hai đường dẫn §5, không có `date`; `Ok` · `ApiFailure` mã `ITINERARY_NOT_FOUND` · `ServerFailure` | — |
| TC-24 | Widget: `TRIP_NOT_FOUND` | Snackbar "Không tìm thấy chuyến đi.", màn đóng | — |
| TC-25 | Widget: ngày có nơi nhưng không nơi nào có toạ độ | "Chưa có địa điểm nào định vị được trên bản đồ."; "Xem dạng danh sách" đóng màn | SP-05 |
| TC-26 | Widget: "Chỉ đường" ở nơi 1 · "Xem chi tiết" ở nơi 2 | Snackbar "Chỉ đường sẽ có ở bản sau." · `onOpenActivity` nhận id của nơi 2 | — |
| TC-27 | Widget: token rỗng | "Không tải được bản đồ."; "Nơi sau" đổi thẻ sang "2/4" | SP-05 |
| TC-28 | Widget: cỡ chữ 1.3, màn 360×640 | `tester.takeException()` là `null` | — |
| TC-30 | Widget RD-63 với `saved = true`, `serverBacked = false` → chạm nút bản đồ | Snackbar "Chuyến này chưa có bản đồ."; không mở RD-56 | — |
| TC-42 | Widget: dữ liệu lỗi và bản đồ nền đang lỗi `STYLE` → chạm "Thử lại" trong tấm dưới | `load` gọi thêm một lần; bản đồ nền dựng lại một lần | SP-05 |
| TC-43 | Widget: dữ liệu có, bản đồ nền lỗi `STYLE` → chạm "Thử lại" ở vùng bản đồ, rồi bản ghi lời gọi báo nạp xong. Ca riêng: `onReady` đến trước, dữ liệu về sau | `load` không gọi thêm; bản đồ có ghim của ngày đang chọn; `fitAll` gọi đúng một lần sau khi dựng lại, với các ghim đang hiện; thẻ đang chọn không đổi · ca riêng: `fitAll` gọi đúng một lần, sau khi dữ liệu về | — |
| TC-29 | Staging, `test/staging/trip_map_staging_test.dart`: không token · có `STAGING_ID_TOKEN`, `STAGING_TRIP_ID` | `UnauthenticatedFailure` · đọc trọn, số nơi mỗi ngày bằng số hoạt động của lịch. Thiếu biến thì tự bỏ qua | SP-05 |

**Kiểm trên máy thật:** chạy SP-05 với staging; chụp RD-56, 56b, 56d đặt cạnh export; logo Vietmap và nút ghi công không bị tấm dưới che.

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Sang chốt 24/12/2026:** nối backend thật, không giả trong `lib/` · "Chỉ đường" báo sẽ có ở bản sau · thiếu token thì tấm dưới vẫn dùng.
- **Q8, nút bản đồ ở chuyến chỉ có trong máy:** (a) giữ nút, báo "Chuyến này chưa có bản đồ.".
- **Q9, đổi AC/TC cũ (Type B):** duyệt cả bảng.

| Mã | Đang ghi | Bản đã duyệt |
|---|---|---|
| TC-02 | Đọc `trip_map.json` trong `assets/fixtures/map/` | Giữ mọi giá trị; mẫu nằm ở `test/support/trip_map_sample.dart` |
| TC-03 | `FakeTripMapRepository` trong `lib/` | Giữ mọi giá trị; bản giả ở `test/support/fake_trip_map_repository.dart` |
| TC-04 | Cả hai bản gắn `FakeTripMapRepository` | Cả hai bản gắn `RemoteTripMapRepository` |
| TC-06, 07, 08, 11, 13, 14 | Thay bản đồ bằng `PlaceholderAppMap` trong `lib/` (câu mở đầu §10 bản cũ) | Giữ mọi giá trị; dùng `test/support/recording_app_map.dart` |

**Còn chờ Sang:** không còn.

**Handoff cho backend** (chưa ghi vào `docs/progress/cr-drafts/`; ghi khi thi công, trạng thái chờ Sang duyệt)
- Địa chỉ và ảnh của nơi: `Place` không có hai field này.
- Endpoint bản đồ cho phương án chưa chọn.
- Đường vẽ cho chặng đi bộ (ADR-E05 S10).
- Chặng liên tỉnh trong dữ liệu bản đồ.
- OpenAPI trùng tên schema `Day`.

**Ngân sách:** phiếu đang ở đúng trần 8h. Khi thi công thấy sẽ vượt 8h thì dừng và báo Sang, đề xuất cắt RD-56d ("Tất cả": AC-3, TC-21) sang phiếu riêng. TASK-087 có dùng "Tất cả" (AC-35, TC-09, TC-36), nên cắt thì phải sửa phụ thuộc của phiếu đó.

**Giả định**
- A1: "Lịch vừa đổi ở nơi khác" chỉ làm mới dữ liệu của RD-56. RD-63 phía dưới giữ cách đọc hiện có.
- A2: TASK-043 cũng đọc `ItineraryMap`. Khi làm phiếu đó mới quyết có đưa DTO lên `core` hay không.

## 12. Files to Create/Modify

- `lib/features/map/domain/trip_map.dart` — tạo mới
- `lib/features/map/domain/trip_map_repository.dart` — tạo mới
- `lib/features/map/data/dto/trip_map_dto.dart` — tạo mới
- `lib/features/map/data/dto/trip_map_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/features/map/data/dto/trip_map_dto.g.dart` — tạo mới (sinh mã)
- `lib/features/map/data/trip_map_api.dart` — tạo mới
- `lib/features/map/data/trip_map_mapper.dart` — tạo mới
- `lib/features/map/data/remote_trip_map_repository.dart` — tạo mới
- `lib/features/map/data/trip_map_repository_provider.dart` — tạo mới
- `lib/features/map/state/trip_map_controller.dart` — tạo mới
- `lib/features/map/presentation/trip_map_screen.dart` — tạo mới
- `lib/features/map/presentation/trip_map_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/features/map/trip_map_data_test.dart` — tạo mới
- `test/features/map/trip_map_screen_test.dart` — tạo mới
- `test/support/fake_trip_map_repository.dart` — tạo mới
- `test/support/trip_map_sample.dart` — tạo mới
- `test/staging/trip_map_staging_test.dart` — tạo mới
