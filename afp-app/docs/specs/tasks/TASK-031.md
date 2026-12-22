# TASK-031: RD-56 — Bản đồ chuyến đi và seam bản đồ `lib/core/map/` (Mapbox, dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.18 (bản đồ) và §2.1 (giờ, đánh giá, chặng) (contract nháp, chưa có backend) — chạy bằng `FakeTripMapRepository` · TASK-030 (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart` (tham số `tripId`), `lib/features/itinerary/presentation/itinerary_screen.dart`, `lib/core/di/data_overrides.dart`, `lib/core/l10n/strings.dart`, `pubspec.yaml` · TASK-028 (file) — cùng sửa `day_plan_view.dart`, `data_overrides.dart`, `strings.dart` · TASK-033, TASK-043 nhận seam `lib/core/map/` từ phiếu này (ở các phiếu đó ghi `TASK-031 (blocks)`). Dòng chặng ở RD-56c đọc từ dữ liệu bản đồ của phiếu này, không chờ repository chặng của TASK-030
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 032, 034, 035, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 032, 034, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/strings.dart` (028, 029, 030, 032, 033, 034, 040, 041, 042) · `test/fixtures_contract_test.dart` (028, 029, 030, 032, 034, 037, 038, 039) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 030, 032, 034, 039) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 041, 044) · `lib/features/itinerary/presentation/itinerary_screen.dart` (028, 030, 039, 040) · `test/core/di/data_overrides_test.dart` (028, 030) · `lib/core/map/mapbox_app_map.dart` (033) · `lib/core/map/app_map.dart` (033). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Ở RD-63, nút "Xem đường đi trên bản đồ" trên ảnh bìa đang hiện snackbar "Màn Bản đồ chuyến đi (RD-56) sẽ làm ở bước bản đồ." (`lib/features/itinerary/presentation/day_plan_view.dart:353`). App chưa có package bản đồ. Phiếu này:

- Thêm và ghim `mapbox_maps_flutter` 3.37.1 (đã duyệt ở ADR-E05, nay ghim; Sang gật 22/12).
- Dựng seam `lib/core/map/`: widget bản đồ dùng chung, bộ điều khiển camera, kiểu dữ liệu ghim và tuyến, giải mã `polyline5`. Chỉ một file import `mapbox_maps_flutter` (rule 03 luật 4). Test và bản dev không có khoá dùng bản đồ thay thế không cần SDK. Seam đủ cho TASK-033 (ghim một điểm) và TASK-043 (vẽ tuyến).
- Dựng RD-56 với dữ liệu giả theo khuôn master plan §2: các nơi trong ngày, nơi khác được chọn, danh sách chặng, cả chuyến, nơi không định vị được (RD-56, 56b → 56e), đủ 4 trạng thái.
- Lối vào từ ảnh bìa RD-63 (lịch đã lưu), mở đúng ngày đang xem.

**Ngoài phạm vi:**
- Nối backend staging, `remote_trip_map_repository.dart`. `remoteOverrides` trỏ bản giả, ghi `// chưa có backend`.
- Bản đồ cho phương án đang xem (RD-63 khi `saved = false`, nhãn "Ngày 1", nút "Sửa nơi này"): contract §2.18 chỉ cho lịch đã lưu. Nút trên ảnh bìa ở màn phương án giữ snackbar cũ (§11 Q4).
- Lối vào "Bản đồ chuyến đi" trong tấm Chỉ đường của RD-57: thuộc phiếu RD-57 (TASK-028), gọi `TripMapScreen` của phiếu này.
- "Chỉ đường" mở Google Maps: cần package mở liên kết ngoài chưa duyệt (§11 Q3). Nút vẫn hiện, khoá khi nơi không định vị được, chạm báo snackbar.
- Ảnh và địa chỉ đầy đủ của nơi: contract chưa có (design page: "Ẩn ảnh; địa chỉ ghi tên thành phố").
- Ghim lựa chọn lưu trú, ăn uống chưa xếp vào lịch: CQ-RT-01 còn mở.
- Vị trí người dùng trên bản đồ: không bật lớp vị trí, không xin quyền vị trí.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-35 (`PRD.md:584`, Must): AC-LT-35.1 → 35.5. R-05.10 (nơi không định vị được liệt kê riêng, không đặt điểm giả), BR-01 |
| Feature List v1.6 | F-35 (Must) · SCR-EU-56 (`FEATURE-LIST.md:86`) |
| Userflow v1.1 | RD-63 → RD-56 "Bản đồ · R-05.10" (`USERFLOW.md:255`) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md` (đọc hết): "Đi vào và đi ra", "Bố cục", "Trạng thái", "Dữ liệu hiển thị", "Tiêu chí hiển thị", mã khung RD-56, 56b → 56e. Export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png`, `rd-56-ban-do-chuyen-di@states.png`. Prototype `spikes/design/man-56.js` (`SCREEN.tripmap`, `card56`, `list56`, `pick56`, `fit56`, `ACT.step56`, `ACT.mday56`). `MASTER.md` §3 `color.map-day-1` → `7`, §4 `MapView`, `DayTabs`, `LegRow`, `BottomSheet`, §6, §7 (`không có dữ liệu`), §9 (bản đồ có danh sách thay thế) |
| Contract | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft: §1.1 dòng FR-LT-35 (app vẽ bằng SDK), §2.18 (giữ shape `ItineraryMap` của GĐ1, thứ tự theo `position`, `unlocatable`, ngày trống, chặng xe khách, tàu, máy bay `unavailable`), §2.1 (`Activity.startTime`, `Place.rating`, `ratingCount`, `Day.legs[]`), §3.5 |
| Stack | `.claude/rules/02-tech-stack.md` dòng `mapbox_maps_flutter` (ADR-E05); `docs/rd-spec/TECH-ARCHITECTURE.md:126` (`mapbox_maps_flutter` sau một seam), `:362` (Mapbox chỉ hiển thị) |
| Rule | 00-authority §C (gật package), 03 luật 3, 4, 04, 08, 09 (ngoại lệ ADR-E05: app gọi thẳng nhà cung cấp bản đồ hiển thị) |
| Master plan | `_MASTER-PLAN.md` §2, §3, §4 dòng "Bản đồ: RD-56 … cần seam `mapbox_maps_flutter`" |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |

## 3. Yêu cầu chức năng

- **FR-T031-1 — Thêm package `mapbox_maps_flutter`.** Sang gật 22/12 (`00-authority` §C, treo hard rule #5). Ghim `mapbox_maps_flutter: 3.37.1` trong `pubspec.yaml` (không dùng `^`), cập nhật `pubspec.lock` bằng `flutter pub get`. Trong `.claude/rules/02-tech-stack.md`: dòng `mapbox_maps_flutter` ở bảng "Dependency đã duyệt" điền pin `3.37.1 (ghim 22/12/2026)`, vì sao "Bản đồ hiển thị RD-56, seam `lib/core/map/` (ADR-E05)", license "plugin BSD-3-Clause; SDK native Mapbox theo điều khoản Mapbox (kiểm LICENSE trong pub cache)", bảo trì "Mapbox, phát hành đều", duyệt "Sang · 26/10/2026 (ADR-E05) · ghim Sang · 22/12/2026 (00-authority §C)"; dòng bảng "Dịch vụ phía app" đổi `<ghim khi scaffold>` thành `3.37.1`. Khoá truy cập đọc từ `--dart-define=MAPBOX_ACCESS_TOKEN=…` (`String.fromEnvironment`), đặt cho SDK một lần trong file seam; không ghi khoá vào repo, kể cả `config/staging.json` (file này được commit). Không thêm package khác.
- **FR-T031-2 — Seam bản đồ `lib/core/map/`.**
  - `map_types.dart` (thuần Dart, không import SDK): `MapLatLng`, `MapPin` (`id`, `position`, `label` số, `title` tên, `colorIndex`, `selected`), `MapRoute` (`id`, `points`, `colorIndex`), `MapInsets` (khoảng chừa trên, dưới để camera không đặt ghim dưới thanh trên và tấm dưới), `decodePolyline5(String) → List<MapLatLng>`.
  - `app_map.dart`: widget `AppMap(pins, routes, insets, onPinTap, onReady)`; interface `AppMapController` với `fitAll(List<MapLatLng>, MapInsets)`, `ensureVisible(MapLatLng, MapInsets)` (đứng yên nếu điểm đã thấy rõ trong vùng chừa, không thì lướt tới; tắt chuyển động khi hệ thống bật giảm chuyển động); `appMapBuilderProvider` chọn bản: có `MAPBOX_ACCESS_TOKEN` thì bản Mapbox, rỗng thì `PlaceholderAppMap`. `PlaceholderAppMap` (cùng file): nền trơn màu token, ghim vẽ theo phép chiếu phẳng trong khung các điểm, tuyến vẽ bằng `CustomPaint`, chạm ghim gọi `onPinTap`, controller ghi lại các lần gọi để test kiểm. Bản dev không có khoá vẫn chạy được, kèm dòng nhỏ "Bản đồ minh hoạ" ở góc.
  - `mapbox_app_map.dart`: file duy nhất import `mapbox_maps_flutter`. Vẽ ghim (vòng màu theo `colorIndex` lấy `AppColors.mapDay`, số `label`, tên `title`; ghim `selected` to hơn, nằm trên), vẽ tuyến (màu theo ngày, nét liền), báo chạm ghim, hiện thực `AppMapController` bằng camera của SDK. Kéo một ngón, phóng hai ngón do SDK. Giữ logo và ghi công Mapbox luôn thấy (dời lên trên tấm dưới theo `MapInsets`). Tắt thu thập telemetry của SDK nếu bản 3.37.1 có API tắt (§11 Q1).
  - Widget khác trong app không import SDK; test thay `appMapBuilderProvider` bằng bản thay thế, không cần máy thật.
- **FR-T031-3 — Domain, DTO, repository giả.** `TripMap` (`itineraryVersion`, `mapVersionMatches`, danh sách `TripMapDay`); `TripMapDay` (`date`, `dayNumber`, `stops` theo `order` gồm cả nơi không định vị được, `segments`); `TripMapStop` (`activityId`, `order`, `name`, `type`, `position?`, `startTime?`, `rating?`, `ratingCount?`); `TripMapSegment` (`fromActivityId`, `toActivityId`, `routePoints?` đã giải mã, `transportMode?`, `minutes?`, `meters?`). `TripMapRepository.load(tripId)` → `Result<TripMap>` (cả chuyến; app tự lọc ngày, nên đổi tab không gọi lại). DTO `freezed` trong `trip_map_dto.dart`: `ItineraryMapDto` (field §2.18 ở §5) và `MapItineraryDto` chỉ đọc phần §2.1 mà bản đồ cần (§5); field lạ bỏ qua; `type`, `transportMode` lạ đọc thành `null`. `trip_map_mapper.dart` ghép hai DTO theo `activityId` và `segments[].legId` ↔ `legs[].id`; `status = unavailable` thì `routePoints = null`. `FakeTripMapRepository` đọc `assets/fixtures/map/trip_map.json` (khoá `map` là `data` của §2.18, khoá `itinerary` là `data` rút gọn của §2.1) qua cùng DTO → mapper. Kịch bản `mockScenarioProvider`: `error`, `offline` trả `scenarioFailure`; `empty` trả các ngày với `points = []`, `unlocatable = []`. Có `failNextWith(Failure)` và `setItineraryVersionDrift()` cho test. Provider `tripMapRepositoryProvider` (mặc định ném `UnimplementedError`); trong `data_overrides.dart`, `devOverridesWith` và `remoteOverridesWith` trỏ bản giả (tự dựng `FixtureLoader(rootBundle, …)`), kèm `// chưa có backend`.
- **FR-T031-4 — Màn RD-56 và lối vào.** `TripMapScreen(tripId, title, initialDate?, initialActivityId?, onOpenActivity?)`. Bản đồ toàn màn qua `AppMap`. Thanh trên nổi: nút quay lại, tên điểm đến (`title`), nút "Thấy hết các nơi" (`fitAll`). Hàng ngày trượt ngang: "Tất cả" rồi từng ngày dạng "25 thg 12" (`monthName` đang có); tab đang chọn luôn thấy trọn. Ghim: nơi có toạ độ của ngày đang chọn, số thứ tự trong ngày theo `order`; "Tất cả" thì ghi "{ngày}·{thứ tự}" (vd "2·3"); màu theo ngày `AppColors.mapDay[(dayNumber − 1) % AppColors.mapDay.length]`; ghim đang chọn nổi hơn. Tuyến: chỉ đoạn có `routePoints`, cùng màu ngày; đoạn `unavailable` không vẽ, không nối thẳng. Mở màn và đổi ngày: `fitAll` các ghim đang hiện. Lịch đã lưu ở RD-63: `DayPlanView` nhận `tripId` (dùng lại nếu TASK-030 đã thêm), `itinerary_screen.dart` truyền `trip.id.toString()`; nút "Xem đường đi trên bản đồ" khi `saved = true` mở `TripMapScreen` với `initialDate` là ngày đang xem; `saved = false` giữ snackbar cũ.
- **FR-T031-5 — Tấm dưới thu gọn: một nơi (RD-56, 56b).** Dòng "{k}/{n} · Lịch trình" với nút "Nơi trước", "Nơi sau" (tắt ở đầu và cuối). Số màu, tên nơi, "Ngày {n} · {thứ, ngày} · {giờ}" (giờ từ `startTime`; thiếu thì bỏ phần giờ). "{điểm} ({số lượt})" hoặc "Đánh giá: chưa xác định", kèm loại nơi ("Điểm đến", "Ăn uống", "Chỗ ở"; loại lạ "chưa xác định"). Dòng địa chỉ: nơi định vị được ghi tên điểm đến của chuyến (contract chưa có địa chỉ); không định vị được ghi "Không định vị được trên bản đồ". Hai nút: "Xem chi tiết" (gọi `onOpenActivity(activityId)`; không truyền thì đóng màn về RD-63) và nút chính "Chỉ đường" (khoá khi không định vị được). Vuốt ngang tấm hoặc chạm "Nơi trước", "Nơi sau", chạm ghim: đổi nơi, gọi `ensureVisible` (AC-LT-35.1). Mở với `initialActivityId` thì chọn sẵn nơi đó.
- **FR-T031-6 — Tấm dưới mở: danh sách chặng (RD-56c, 56d, 56e) và trạng thái.** Kéo tay nắm lên mở, kéo xuống thu (tay nắm có nhãn đọc "Xem danh sách chặng" / "Thu gọn", chạm cũng mở hoặc thu). Mỗi nơi: số màu, tên, giờ. Giữa hai nơi liền nhau: "{phương tiện} · {n} phút · {quãng đường}"; thiếu thời gian ghi "thời gian chưa xác định" thay phần phút; đoạn không có tuyến ghi "Không có dữ liệu tuyến đường". "Tất cả" thì có tiêu đề từng ngày. Cuối danh sách: "Không định vị được ({số})", mỗi dòng "Nơi thứ {i} của ngày {n}"; chạm dòng này chọn nơi đó và thu tấm (thẻ hiện "Không định vị được trên bản đồ", "Chỉ đường" khoá). Chạm dòng nơi có ghim: chọn nơi, thu tấm, `ensureVisible`. Trạng thái: "Ngày này chưa có hoạt động." khi ngày không có nơi nào; "Chưa có địa điểm nào định vị được trên bản đồ." kèm danh sách và nút "Xem dạng danh sách" (đóng màn về RD-63) khi có nơi nhưng không nơi nào có toạ độ; đang tải, lỗi, mất mạng hiện trong tấm dưới (bản đồ nền vẫn hiện, không ghim). `mapVersionMatches = false` (`ItineraryMap.itineraryVersion` khác `Itinerary.version`): tải lại một lần; vẫn lệch thì dùng dữ liệu vừa tải, không lặp.

## 4. Giao diện & Trạng thái

Design page: `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md`, export `exports/screens/rd-56-ban-do-chuyen-di.png` và `@states.png`. Đối chiếu thêm prototype `spikes/design/man-56.js` (bản chạy `?man=56`, năm khung). Token, component theo `MASTER.md` (`MapView`, `DayTabs`, `LegRow`, `BottomSheet`, `StateView`); tấm dưới hai mức có vuốt ngang và ghim có tên kèm số chưa có trong MASTER, dựng trong `presentation/` của feature `map`, màu và chữ lấy token.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56 | Các nơi trong ngày | Ghim, tuyến của ngày, tấm dưới ở nơi đầu tiên | Đổi nơi, mở danh sách |
| RD-56b | Một nơi khác được chọn | Tấm dưới đổi sang nơi đó, ghim nổi lên | "Nơi trước", "Nơi sau", vuốt ngang |
| RD-56c | Danh sách chặng | Tấm dưới mở cao | Chạm một dòng để chọn nơi |
| RD-56d | Cả chuyến | "Tất cả" đang chọn, ghim mọi ngày, số "{ngày}·{thứ tự}", tiêu đề ngày trong danh sách | Chọn ngày |
| RD-56e | Có nơi không định vị được | Nơi đó không có ghim; danh sách có "Không định vị được ({số})"; đoạn nối tới ghi "Không có dữ liệu tuyến đường" | Chạm dòng để chọn |
| — | Rỗng: ngày chưa có hoạt động | Tấm dưới: "Ngày này chưa có hoạt động." | Chọn ngày khác |
| — | Không nơi nào định vị được | "Chưa có địa điểm nào định vị được trên bản đồ.", danh sách, nút "Xem dạng danh sách" | Về RD-63 |
| — | Lịch vừa đổi ở nơi khác | Tải lại im lặng một lần | Không |
| — | Đang tải | Tấm dưới: khung xương một thẻ, chỉ hiện sau 300 ms (MASTER §6); hàng ngày lấy từ dữ liệu khi có | Không |
| — | Lỗi | Tấm dưới: `StateView.failure` "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" gọi lại `load` |
| — | Mất mạng | Tấm dưới: `StateView.failure` với `OfflineFailure` "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |

Chữ dùng đúng design page: "Thấy hết các nơi", "Tất cả", "{k}/{n} · Lịch trình", "Nơi trước", "Nơi sau", "Ngày {n}", "Đánh giá: chưa xác định", "Không định vị được trên bản đồ", "Xem chi tiết", "Chỉ đường", "thời gian chưa xác định", "Không có dữ liệu tuyến đường", "Không định vị được ({số})", "Nơi thứ {i} của ngày {n}", "Ngày này chưa có hoạt động.", "Chưa có địa điểm nào định vị được trên bản đồ.", "Xem dạng danh sách". Tên phương tiện như TASK-030 ("Đi bộ", "Xe máy", "Ô tô", "Xe khách", "Tàu hoả", "Tàu thuỷ", "Máy bay", "Taxi, xe công nghệ"). Định dạng: giờ `08:30`, quãng đường `2,1 km`, thời gian `long()`.

Trợ năng (MASTER §9, rule 04): danh sách chặng là danh sách thay thế cho bản đồ; mỗi ghim có nhãn đọc "Nơi {i}, ngày {n}: {tên}"; bản đồ có nhãn "Bản đồ, kéo để di chuyển"; nút chỉ có icon đều có nhãn đọc; vùng chạm ≥48dp.

## 5. Giao diện tích hợp & Dữ liệu

Không có `remote`. Phần contract mà `FakeTripMapRepository` mô phỏng và DTO đọc. Bản thật sau này gọi hai endpoint dưới rồi dùng cùng mapper.

**`GET /api/app/v1/routing/trips/{tripId}/itinerary/map`** (§2.18, giữ shape `ItineraryMap` của GĐ1). Không gửi `date` (lấy cả chuyến). Response `200` `{ success: true, data: ItineraryMap }`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | không | Kiểm khớp |
| `itineraryVersion` | integer | không | So với `Itinerary.version` |
| `polylineEncoding` | `polyline5` | không | Chọn bộ giải mã; giá trị khác thì coi mọi đoạn như không có tuyến |
| `days[].date` | `YYYY-MM-DD` | không | Tab ngày, thứ tự ngày |
| `days[].points[]` | `{ order, activityId, placeId, name, type, coordinates{lat,lng} }` | không | Ghim, số thứ tự |
| `days[].unlocatable[]` | `{ order, activityId, placeId, name, type }` | không | Mục "Không định vị được", giữ `order` |
| `days[].segments[]` | `{ legId, fromActivityId, toActivityId, status, encodedPolyline }` | `encodedPolyline` có | Tuyến; `unavailable` không vẽ |

Không đọc: `placeId`.

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (§2.1). `MapItineraryDto` chỉ đọc:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `version` | integer | không | So với `itineraryVersion` của bản đồ |
| `days[].activities[].id` | UUIDv7 | không | Ghép với `activityId` |
| `days[].activities[].startTime` | `HH:mm` | không | Giờ trên thẻ và danh sách |
| `days[].activities[].place.rating`, `ratingCount` | number, integer | có | Đánh giá |
| `days[].legs[].id` | UUIDv7 | không | Ghép với `segments[].legId` |
| `days[].legs[].transportMode` | `TransportMode` | có | Tên phương tiện ở dòng chặng |
| `days[].legs[].duration` | `{ minutes, status }` | không | "{n} phút" hoặc "thời gian chưa xác định" |
| `days[].legs[].distance` | `{ meters, status }` | không | "{quãng đường}"; thiếu thì bỏ phần này |

Mọi field khác của §2.1 không đọc.

Lỗi contract (GĐ1 `route-api.md` §2.1 mà §2.18 giữ; §2.1): `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `422 ROUTING_DATE_NOT_IN_ITINERARY` (chỉ khi gửi `date`; app không gửi) · `401 AUTH_*`.

Fixture `assets/fixtures/map/trip_map.json`: chuyến mẫu `…0b0001` như `itinerary.md` §5 (3 ngày, ngày 2 trống), `itineraryVersion` = `version` = 7. Ngày 1: Bán đảo Sơn Trà, Bảo tàng Điêu khắc Chăm (toạ độ theo ví dụ §2.18), "Quán D" không định vị được ở `order` 3, Cầu Rồng; đoạn 1→2 có tuyến, 2→3 và 3→4 `unavailable`. Ngày 3: hai nơi, một đoạn có tuyến. `encodedPolyline` mã hoá 3–5 điểm thật giữa hai nơi (không dùng chuỗi mẫu của contract, chuỗi đó giải ra toạ độ ngoài Việt Nam). Chặng ngày 1: một chặng taxi đủ số, một chặng thiếu thời gian.

Gọi thẳng Mapbox chỉ để hiển thị bản đồ nền (ngoại lệ ADR-E05, rule 09). App không gửi toạ độ các nơi đi đâu khác ngoài việc SDK tải ô bản đồ cho vùng đang xem.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration. Bộ nhớ đệm ô bản đồ do SDK tự quản (§11 Q1 kiểm và khai Data safety nếu cần).

## 6. Quy tắc nghiệp vụ & Biên

- **Không đặt ghim giả** (AC-LT-35.3, R-05.10): nơi không có toạ độ không có ghim, vẫn giữ số `order` của nó trong chuỗi; số các ghim sau không dồn lại.
- **Không vẽ tuyến giả**: đoạn `unavailable` hoặc giải mã lỗi thì không vẽ, danh sách ghi "Không có dữ liệu tuyến đường"; các đoạn khác vẫn hiện.
- **Thứ tự** theo `order` của máy chủ (= `position`, CQ-C01), không sắp lại theo giờ.
- **Chặng xe khách, tàu, máy bay** (AC-LT-35.5): không ước tính theo quãng đường; app chỉ hiện `duration` máy chủ trả, thiếu thì "thời gian chưa xác định".
- **Dữ liệu thiếu** (rule 04): đánh giá `null` → "Đánh giá: chưa xác định"; không hiện 0.
- **Màu ngày**: lặp theo số màu của token; không chép mã màu.
- **Camera**: chọn nơi mà ghim đã thấy rõ trong vùng giữa thanh trên và tấm dưới thì đứng yên; bị che hoặc ra ngoài thì lướt tới (design "Bố cục").
- **Phiên bản**: tải lại tối đa một lần khi `itineraryVersion` lệch, không vòng lặp (rule 04 "thử lại tối đa 1 lần").
- **Khoá Mapbox**: chỉ qua `--dart-define`; không log khoá. Khoá rỗng: dùng bản đồ thay thế, không ném lỗi.
- **Quyền riêng tư**: không bật lớp vị trí, không xin quyền vị trí; không log toạ độ, tên nơi.
- **Rule 03**: chỉ `lib/core/map/mapbox_app_map.dart` import `mapbox_maps_flutter`; feature `map` không import feature `itinerary`. RD-63 mở `TripMapScreen` theo cách đang có của app (presentation import màn của feature khác, như `itinerary_screen.dart` mở `trip_info_screen.dart`); RD-56 quay về RD-57 qua callback `onOpenActivity`, không import ngược.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. (trip.md §4) | Trip not found. | Snackbar `messageVi`, đóng màn |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. (GĐ1 `itinerary-api.md` §4.1) | This trip has no itinerary yet. | Snackbar `messageVi`, đóng màn (lối vào chỉ có ở lịch đã lưu, nên hiếm) |
| `ROUTING_DATE_NOT_IN_ITINERARY` | 422 | Ngày này không có trong lịch trình. | This date is not in the itinerary. | App không gửi `date`; nếu gặp thì như lỗi chung |
| `AUTH_*` | 401 | theo README §1.3 | theo README §1.3 | Theo luồng phiên hết hạn đang có |
| Mất mạng (`OfflineFailure`) | — | — | — | Tấm dưới: trạng thái mất mạng + "Thử lại" |
| 5xx, body lạ (`ServerFailure`) | 5xx | — | — | Tấm dưới: câu lỗi chung + "Thử lại"; không lộ body |
| SDK không tải được ô bản đồ | — | — | — | Bản đồ nền trống do SDK; tấm dưới và danh sách vẫn dùng được |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho màn (rỗng = "Ngày này chưa có hoạt động."); vùng chạm ≥48dp; cỡ chữ 130% không vỡ thẻ và danh sách.
- MASTER §9: bản đồ có danh sách thay thế (danh sách chặng); không chỉ dùng màu để phân biệt ngày (số "{ngày}·{thứ tự}" và tiêu đề ngày đi kèm).
- Google Play (`00-authority` §D): Data safety khai đúng dữ liệu SDK Mapbox gửi; merged manifest không có quyền ngoài danh sách (`bash scripts/ci/check-android.sh devDebug` sau build).
- Rule 02, NFR-07: không thu analytics; telemetry của SDK tắt nếu SDK cho tắt, không thì ghi rõ ở §11 và Data safety.
- Kích thước bản cài tăng do SDK native: đo `flutter build apk --flavor dev --debug` trước và sau, ghi journal (chưa có ngưỡng trong PRD).
- Coverage dòng ≥70% toàn hệ; `trip_map_mapper.dart`, `decodePolyline5` ≥85%.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Xem đường đi trên bản đồ" ở lịch đã lưu THE SYSTEM SHALL mở RD-56 ở đúng ngày đang xem, ghim đánh số theo thứ tự trong ngày, tuyến nối hai nơi liền nhau, tấm dưới ở nơi đầu tiên (AC-LT-35.1).
- AC-2: WHEN người dùng vuốt ngang tấm dưới hoặc chạm "Nơi sau" THE SYSTEM SHALL chọn nơi kế tiếp, làm ghim đó nổi lên, và dời bản đồ tới ghim chỉ khi ghim bị che hoặc nằm ngoài vùng thấy (AC-LT-35.1).
- AC-3: WHEN người dùng chọn "Tất cả" THE SYSTEM SHALL hiện ghim mọi ngày, mỗi ngày một màu, số ghi "{ngày}·{thứ tự}" (AC-LT-35.2).
- AC-4: IF một nơi không có toạ độ THEN THE SYSTEM SHALL không đặt ghim cho nơi đó, giữ số thứ tự của nó, liệt kê trong "Không định vị được ({số})", và khoá "Chỉ đường" khi nơi đó được chọn (AC-LT-35.3).
- AC-5: IF một đoạn không có tuyến THEN THE SYSTEM SHALL không vẽ đoạn đó và ghi "Không có dữ liệu tuyến đường" trong danh sách, các đoạn khác vẫn vẽ.
- AC-6: IF ngày đang chọn không có hoạt động THEN THE SYSTEM SHALL hiện "Ngày này chưa có hoạt động." (AC-LT-35.4).
- AC-7: WHEN người dùng mở danh sách chặng THE SYSTEM SHALL hiện giữa hai nơi "{phương tiện} · {n} phút · {quãng đường}", thiếu thời gian thì "thời gian chưa xác định" (AC-LT-35.5).
- AC-8: IF tải dữ liệu bản đồ lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng trong tấm dưới kèm "Thử lại".
- AC-9: WHERE không có `MAPBOX_ACCESS_TOKEN` THE SYSTEM SHALL dùng bản đồ thay thế, vẫn hiện ghim, tuyến và tấm dưới, không lỗi.
- AC-10: THE SYSTEM SHALL chỉ import `mapbox_maps_flutter` trong `lib/core/map/mapbox_app_map.dart`.

## 10. Test Cases

Test mới theo TDD (`test(TASK-031)` đỏ trước `feat(TASK-031)`, trừ khi `00-authority` §B). Giữ nguyên expected của test cũ (hard rule #3). Widget test thay `appMapBuilderProvider` bằng `PlaceholderAppMap` (controller ghi lại lời gọi), không dựng SDK.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `decodePolyline5` với chuỗi chuẩn của tài liệu polyline (`_p~iF~ps\|U_ulLnnqC_mqNvxq@`) | Ba điểm (38.5, −120.2), (40.7, −120.95), (43.252, −126.453) | — |
| TC-02 | DTO + mapper với `trip_map.json` (thêm field lạ, một `type` lạ, một `transportMode` lạ) | Ngày 1 có 4 nơi theo `order`, "Quán D" `position = null` giữ `order` 3; đoạn 2→3 `routePoints = null`; đoạn 1→2 có điểm và phút, mét của chặng taxi; giá trị lạ → `null`; `mapVersionMatches = true` | — |
| TC-03 | `FakeTripMapRepository`: kịch bản `error`, `offline`, `empty` · `setItineraryVersionDrift()` | `Err(ServerFailure)` · `Err(OfflineFailure)` · mọi ngày không có nơi · `mapVersionMatches = false` | — |
| TC-04 | `ProviderContainer` với `devOverrides` và `remoteOverrides` | `tripMapRepositoryProvider` là `FakeTripMapRepository` ở cả hai | — |
| TC-05 | Kiểm mã nguồn: chỉ một file trong `lib/` chứa `package:mapbox_maps_flutter` | Đúng `lib/core/map/mapbox_app_map.dart` | — |
| TC-06 | Widget RD-63 lịch đã lưu đang ở ngày 3 → chạm "Xem đường đi trên bản đồ" | Mở RD-56, tab ngày 3 được chọn; ghim "1", "2"; một tuyến; `fitAll` được gọi | SP mới (§11 Q6) |
| TC-07 | Widget RD-56 ngày 1 | Ghim "1", "2", "4" (không có "3"); 1 tuyến; thẻ "1/4 · Lịch trình", "Bán đảo Sơn Trà", "Nơi trước" tắt | — |
| TC-08 | Widget: "Nơi sau" hai lần · vuốt ngang trái | Thẻ "3/4", "Quán D", "Không định vị được trên bản đồ", "Chỉ đường" tắt · thẻ đổi sang nơi kế; ghim chọn đổi; `ensureVisible` chỉ gọi khi ghim nằm ngoài vùng thấy (controller giả báo) | — |
| TC-09 | Widget: chạm "Tất cả" | Ghim "1·1", "1·2", "1·4", "3·1", "3·2"; danh sách mở có tiêu đề ngày | — |
| TC-10 | Widget: mở danh sách chặng ngày 1 | Dòng "Taxi, xe công nghệ · 25 phút · 11,8 km"; dòng "Không có dữ liệu tuyến đường" giữa nơi 2 và 3; dòng thiếu thời gian có "thời gian chưa xác định"; mục "Không định vị được (1)" với "Nơi thứ 3 của ngày 1" | — |
| TC-11 | Widget: 4 trạng thái — đang tải quá 300 ms, lỗi + "Thử lại", mất mạng + "Thử lại", ngày 2 trống | Khung xương trong tấm dưới · câu lỗi chung, "Thử lại" gọi lại `load` · câu mất mạng · "Ngày này chưa có hoạt động." | — |
| TC-12 | Widget: dữ liệu có nơi nhưng không nơi nào có toạ độ | "Chưa có địa điểm nào định vị được trên bản đồ.", danh sách, "Xem dạng danh sách" đóng màn | — |
| TC-13 | Widget: phiên bản lệch | `load` gọi đúng hai lần, không lặp thêm | — |
| TC-14 | Widget: "Thấy hết các nơi" · mở với `initialActivityId` của Cầu Rồng | `fitAll` gọi với các ghim đang hiện · thẻ "4/4", "Cầu Rồng" | — |
| TC-15 | Widget RD-63 phương án đang xem (`saved = false`) → chạm nút bản đồ | Snackbar cũ, không mở RD-56 | — |

Kiểm trên máy thật (rule 08): chạy `flutter run --flavor dev -t lib/main_dev.dart --dart-define-from-file=config/staging.json --dart-define=MAPBOX_ACCESS_TOKEN=<khoá>`, chụp RD-56, 56c, 56d, 56e đặt cạnh export; kéo, phóng bằng tay; logo và ghi công Mapbox không bị tấm dưới che. Build debug rồi `bash scripts/ci/check-android.sh devDebug`.

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** chỉ UI và dữ liệu giả; gật `mapbox_maps_flutter` 3.37.1; seam tên `lib/core/map/`.

**Cần kiểm về Mapbox khi implement (ghi kết quả vào journal):**
- **Q1 — Điều khoản, telemetry, Data safety:** SDK native Mapbox dùng theo điều khoản dịch vụ Mapbox, không phải BSD; phải giữ logo và ghi công. SDK có thu dữ liệu sử dụng (telemetry). Kiểm bản 3.37.1 có API tắt không; tắt được thì tắt ở file seam; không tắt được thì dừng, báo Sang vì trái NFR-07 "không thu analytics". Mục Data safety cần khai (dữ liệu SDK gửi về Mapbox: thông tin thiết bị, vùng bản đồ đang xem, chẩn đoán) ghi vào `RELEASE-GOOGLE-PLAY.md` ở phiếu phát hành; phiếu này ghi danh sách vào journal.
- **Q2 — Khoá tải SDK cho Gradle:** một số bản SDK Android của Mapbox cần khoá bí mật (`MAPBOX_DOWNLOADS_TOKEN` / `SDK_REGISTRY_TOKEN`) để Gradle tải từ kho Maven của Mapbox. Kiểm bản 3.37.1 còn cần không. Còn cần thì khoá đặt ở `~/.gradle/gradle.properties` của máy dev và secret CI, không ghi vào `android/gradle.properties` (file này được commit); nếu cách cấu hình buộc sửa file Gradle trong repo thì thêm file đó vào §12 và báo.
- **Q3 — Khoá truy cập (`pk.`):** Sang cấp khoá công khai, giới hạn theo ứng dụng nếu Mapbox cho; CI và máy dev truyền qua `--dart-define=MAPBOX_ACCESS_TOKEN`. Không thêm vào `config/staging.json` (đã commit). "Chỉ đường" mở Google Maps cần package mở liên kết ngoài (vd `url_launcher`) chưa duyệt; nút chạm báo snackbar "Chỉ đường sẽ có ở bản sau." tới khi Sang gật (cùng câu hỏi với TASK-030 Q3).
- **Q5 — Quyền và kích thước:** `check-android.sh` chỉ cho `INTERNET`, `ACCESS_NETWORK_STATE`. Nếu manifest gộp có quyền khác từ SDK (vd vị trí), gỡ bằng `tools:node="remove"` trong `android/app/src/main/AndroidManifest.xml` (khi đó thêm file vào §12, thành 25 file, báo người điều phối) và không bật lớp vị trí. Đo và ghi kích thước bản cài tăng thêm.

**Field contract nháp thiếu:**
- Địa chỉ và ảnh của nơi: không có trong §2.18, §2.1 (`Place` GĐ1 không có ảnh). Thẻ ghi tên điểm đến, ẩn ảnh (đúng design page).

**Cần Sang xác nhận khi duyệt:**
- **A1 — Nhãn đoạn không có tuyến:** design page dùng "Không có dữ liệu tuyến đường", MASTER §7 dùng "không có dữ liệu" (design page "Ghi chú" đã nêu). Phiếu theo design page.
- **A2 — Số màu ngày:** MASTER có 7 màu (`map-day-1` → `7`, "từ ngày 8 màu lặp lại"); `AppColors.mapDay` trong mã có 8 màu đều "⏳ chờ brand". Phiếu lặp theo `AppColors.mapDay.length`, không sửa token; khớp lại MASTER ở phiếu token.
- **Q4 — Bản đồ cho phương án đang xem:** design có, contract chưa có endpoint bản đồ cho phương án. Giữ snackbar cũ ở màn phương án.
- **Q6 — Smoke path:** `TEST_PLAN.md` chưa có luồng bản đồ. Đề xuất: "RD-63 (lịch đã lưu) → bản đồ → đổi nơi → Tất cả → danh sách chặng → nơi không định vị được".

**Giả định:**
- Bản giả trả một bản đồ mẫu cho mọi `tripId` (chuyến mẫu `…0b0001`), nên tên nơi trên bản đồ có thể khác lịch trong bộ nhớ ở RD-63 tới khi TASK-028 đưa lịch sang fixture cùng chuyến mẫu. Chấp nhận cho bản UI giả.
- "Xem chi tiết": RD-57 chưa có (TASK-028). RD-63 truyền `onOpenActivity` khi RD-57 có; trước đó nút đóng màn về RD-63.
- Seam cho TASK-033 (ghim một điểm) và TASK-043 (vẽ tuyến): dùng `AppMap` với một `MapPin` hoặc `MapRoute`; không cần đổi interface. Cần thêm khả năng (vd chạm vào bản đồ để chọn điểm) thì phiếu đó mở rộng seam, không sửa màn RD-56.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa (`mapbox_maps_flutter: 3.37.1`, dòng asset `assets/fixtures/map/`)
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa (bảng "Dependency đã duyệt" và "Dịch vụ phía app": pin, license, bảo trì, `Sang · 22/12/2026 (00-authority §C)`)
- `lib/core/map/map_types.dart` — tạo mới (`MapLatLng`, `MapPin`, `MapRoute`, `MapInsets`, `decodePolyline5`)
- `lib/core/map/app_map.dart` — tạo mới (`AppMap`, `AppMapController`, `appMapBuilderProvider`, `PlaceholderAppMap`)
- `lib/core/map/mapbox_app_map.dart` — tạo mới (file duy nhất import `mapbox_maps_flutter`)
- `lib/features/map/domain/trip_map.dart` — tạo mới
- `lib/features/map/domain/trip_map_repository.dart` — tạo mới
- `lib/features/map/data/dto/trip_map_dto.dart` — tạo mới (`ItineraryMapDto`, `MapItineraryDto`)
- `lib/features/map/data/dto/trip_map_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/map/data/dto/trip_map_dto.g.dart` — tạo mới (sinh)
- `lib/features/map/data/trip_map_mapper.dart` — tạo mới
- `lib/features/map/data/fake_trip_map_repository.dart` — tạo mới
- `lib/features/map/data/trip_map_repository_provider.dart` — tạo mới
- `lib/features/map/state/trip_map_controller.dart` — tạo mới (ngày đang chọn, nơi đang chọn, mức tấm dưới, tải lại khi lệch phiên bản)
- `lib/features/map/presentation/trip_map_screen.dart` — tạo mới (RD-56, 56d: bản đồ, thanh trên, hàng ngày)
- `lib/features/map/presentation/trip_map_sheet.dart` — tạo mới (tấm dưới: thẻ một nơi RD-56b, danh sách RD-56c, 56e, trạng thái)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (nút bản đồ ở ảnh bìa, tham số `tripId` nếu TASK-030 chưa thêm)
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (truyền `tripId` nếu TASK-030 chưa thêm)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `assets/fixtures/map/trip_map.json` — tạo mới
- `test/features/map/trip_map_data_test.dart` — tạo mới (TC-01 → TC-05)
- `test/features/map/trip_map_screen_test.dart` — tạo mới (TC-06 → TC-15)

Tổng 24 file, đúng trần 24. Hai file sinh ra từ `dart run build_runner build`. Test giải mã polyline, fixture và override gom vào `trip_map_data_test.dart` để không đụng `test/fixtures_contract_test.dart`, `test/core/di/data_overrides_test.dart`. Nếu §11 Q2 hoặc Q5 buộc sửa file Android trong repo, phiếu vượt trần một file: báo trước khi làm.
