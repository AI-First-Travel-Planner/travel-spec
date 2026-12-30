# TASK-035: RD-66 — Hôm nay trên đường đi: nơi kế tiếp, thời tiết, gần bạn, xin quyền vị trí, hôm nay đi xong

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-035-hom-nay-tren-duong (1/2) — **TASK-035 khung xem + quyền vị trí** → TASK-036 sắp trễ, điều chỉnh khi trễ, cách đổi khi mưa
**Dependencies**: TASK-002, TASK-003 (blocks, đã xong) — `Result`, `Failure`, `FixtureLoader`, `MockScenario`, `AsyncStateView`, ARB · `ontrip.md` v0.1-draft (contract, chưa pin, chưa có backend → chạy bằng repository giả) · các phiếu cùng nhóm sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb`, `pubspec.yaml` (file) — xếp lượt khi code
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 037, 038, 039, 040, 043) · `lib/core/l10n/gen/app_localizations_vi.dart` (036, 037, 038, 039, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (036, 037, 038, 039, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (036, 037, 038, 039, 043, 044) · `.claude/rules/02-tech-stack.md` (031, 034, 040, 041, 044) · `lib/features/trips/presentation/trips_screen.dart` (037, 041, 043) · `scripts/ci/check-android.sh` (044) · `lib/features/on_trip/state/today_controller.dart` (036) · `lib/features/on_trip/presentation/today_screen.dart` (036) · `lib/features/on_trip/domain/today.dart` (036) · `lib/features/on_trip/data/today_mapper.dart` (036) · `lib/features/on_trip/data/fake_today_repository.dart` (036) · `assets/fixtures/on_trip/today.json` (036) · `android/app/src/main/AndroidManifest.xml` (044). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`). **28/12 (ADR-AP-04):** làm trước hay sau phiếu RD-60 đều phải sửa phiếu theo khối "Theo ADR-AP-04" ở §11, nâng cỡ L (rule 11: manifest, quyền vị trí) và chạy lại `/task-review` trước khi code. RD-60 làm trước thì theo câu cuối khối đó và bỏ các phần FR-T035-1 đã có (ghim `geolocator`, dòng `02-tech-stack.md`, seam, dòng gỡ quyền nền).

## 1. Mục đích & Phạm vi

Dựng màn RD-66 "Hôm nay" cho chuyến đang đi, chạy bằng dữ liệu giả theo `ontrip.md` §2.1. Người dùng thấy nơi kế tiếp và giờ nên đi, thời tiết theo giờ, nơi gần (khi đã cho dùng vị trí). Màn xin quyền vị trí đúng lúc người dùng bấm "Cho phép vị trí", từ chối thì mọi phần khác vẫn chạy. Hết hoạt động trong ngày thì báo "Hôm nay đi xong rồi".

**In-scope:**
- Khung RD-66 (nơi kế tiếp, thời tiết, gần bạn), RD-66b (chưa cho phép vị trí), RD-66c (xin quyền vị trí, SCR-EU-M05), RD-66g (hôm nay đi xong).
- Feature mới `on_trip` theo khuôn master plan §2: entity, repository giả đọc fixture, DTO `freezed` đúng field `TodayView` (§3.1, gồm cả `delay`, `rainAlerts` để TASK-036 chỉ việc hiển thị), state, màn.
- Thêm và ghim `geolocator` 14.2.0; seam vị trí `lib/core/location/`; quyền vị trí lúc dùng trong `AndroidManifest.xml`, chặn quyền vị trí nền (OQ-07).
- Lối vào từ thẻ chuyến "Đang đi" ở RD-11.
- Làm mới: kéo xuống, 5 phút một lần khi màn đang mở và app ở trước mặt (contract §2.1, CQ-D24).

**Out-of-scope:**
- Thẻ sắp trễ, tấm "Điều chỉnh lịch", khối mưa và tấm cách đổi khi mưa (RD-66d, 66e, 66f): TASK-036.
- Công tắc "Báo trễ khi không mở ứng dụng": bỏ theo OQ-07 (Sang chốt 15/12, không xin vị trí nền). Không dựng.
- Nhắc 30 phút (FR-CD-53): Backend đẩy qua FCM (CQ-D21), thuộc nhóm thông báo, cần ADR-AP FCM.
- Nút "Đã tới nơi", mục "Sau đó", nút "+" thêm nơi gần vào hôm nay, tấm "Đi bằng gì?": contract chưa có dữ liệu hoặc thao tác tương ứng (§11 Q1–Q4). Không hiện.
- Lối vào từ thẻ chuyến đang đi ở RD-01 và dải "Hôm nay trên đường đi" ở RD-63: §11 Q7.
- Gọi backend thật (`remote_today_repository.dart`): phiếu nối backend sau.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-52 · SCR-EU-66, SCR-EU-M05 | `docs/rd-spec/FEATURE-LIST.md:230`, `:127` |
| PRD | FR-CD-52: AC-CD-52.1, 52.4, 52.5, 52.6 | `docs/rd-spec/PRD.md:795`. AC-CD-52.2, 52.3 ở TASK-036 |
| PRD | AC-TK-10.3 (không dùng vị trí khi app không mở, không xin vị trí nền) · OQ-07 đã chốt · OQ-15 còn mở · NFR-06 (xin quyền đúng lúc) · BR-01 (không hiện 0 thay cho chưa biết) | `PRD.md:224`, `:1492`, `:1500`, `:1244` |
| Userflow | UF-09, R-09.1 | `docs/rd-spec/USERFLOW.md:376`, `:402` |
| Contract | `docs/rd-spec/api-contracts/ontrip.md` v0.1-draft §1.2, §1.5, §2.1, §3.1, §3.4, §4, §5 | Chỉ mô phỏng, không gọi máy chủ |
| Design | `specs/afp-design/app/pages/rd-66-hom-nay-tren-duong-di.md` khung RD-66, 66b, 66c, 66g · export `specs/afp-design/app/exports/screens/rd-66-hom-nay-tren-duong-di.png`, `rd-66-hom-nay-tren-duong-di@states.png` · prototype `spikes/design/man-66.js` · `MASTER.md` §4 (`PlaceTile`, `Switch`), §5 (Xin quyền), §6, §7, §8 | Lối vào: `rd-11-chuyen-di-cua-toi.md:16` |
| Rule | 02 (package, Data safety), 03 (seam ở `core`, không import chéo feature), 04 (4 trạng thái, không log vị trí, xin quyền đúng lúc), 08 | |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` | Gật `geolocator` 14.2.0, treo hard rule #5 (`00-authority` §C) |
| Chain | TASK-035: domain, DTO, repository giả, seam vị trí, màn xem. TASK-036: hiển thị `delay`, `rainAlerts`; gọi §2.2 và hoàn tác | |

## 3. Yêu cầu chức năng

- **FR-T035-1 — Thêm package `geolocator` và seam vị trí.** Ghim `geolocator: 14.2.0` (không `^`) trong `pubspec.yaml`. Thêm dòng bảng "Dependency đã duyệt" ở `.claude/rules/02-tech-stack.md`: pin `14.2.0`, vì sao "Đọc vị trí lúc dùng app cho RD-66 (F-52); xin quyền qua chính plugin, không dùng `permission_handler`", license MIT, bảo trì Baseflow, phát hành đều, `Sang · 22/12/2026 (00-authority §C)`. Dòng "Camera, chọn ảnh, vị trí" ở "Hạng mục cần ADR-AP" sửa thành: vị trí đã duyệt `geolocator` (TASK-035), camera và chọn ảnh vẫn chờ. Seam ở `lib/core/location/`:
  - `location_service.dart`: `enum LocationAccess { granted, denied, deniedForever, serviceDisabled }`, `class GeoPoint { lat, lng }` (`toString` không in toạ độ), `abstract interface class LocationService { Future<LocationAccess> check(); Future<LocationAccess> request(); Future<GeoPoint?> current(); }`, `locationServiceProvider` mặc định ném `UnimplementedError`.
  - `geolocator_location_service.dart`: **file duy nhất** import `package:geolocator`. `check()` không bật hộp thoại; `request()` gọi `Geolocator.requestPermission()`; `whileInUse` và `always` → `granted`; dịch vụ vị trí tắt → `serviceDisabled`. `current()` đọc một lần, độ chính xác cao, giới hạn 10 giây; lỗi hoặc quá giờ trả `null`, không throw.
  - `AndroidManifest.xml`: thêm `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`; thêm `ACCESS_BACKGROUND_LOCATION` với `tools:node="remove"` để merged manifest không bao giờ có quyền nền. `scripts/ci/check-android.sh`: thêm hai quyền lúc dùng vào danh sách cho phép, giữ quyền nền ngoài danh sách.
  - `data_overrides.dart`: cả `devOverridesWith` và `remoteOverridesWith` gắn `GeolocatorLocationService`.
- **FR-T035-2 — Domain, DTO, repository giả.** `lib/features/on_trip/domain/today.dart`: entity `TodayView` (đủ field §3.1: `tripId`, `date`, `dayIndex`, `serverTime`, `status`, `next`, `delay`, `weather`, `rainAlerts`, `nearby`) và `abstract class TodayRepository { Future<Result<TodayView>> fetch(String tripId, {String? date, GeoPoint? position}); }`. DTO `freezed` ở `data/dto/today_dto.dart` đọc đúng field contract; field lạ bỏ qua; giá trị enum lạ (`status`, `travelSource`, `travelMode`, `options[]`) thành `unknown` hoặc bị bỏ khỏi danh sách, không lỗi. Mapper `null` giữ `null` (không thành 0). `FakeTodayRepository` đọc `assets/fixtures/on_trip/today.json` (một file, mỗi khoá là một envelope chép từ ví dụ và bảng Mock ở contract §2.1, §5): `leg` (không `position`: `travelSource = leg`, `travelMinutes = 15`, `warn = false`), `position` (có `position`: `travelSource = position`, `nearby` 3 nơi, `warn = false`), `tomorrow` (`date` ngày mai, `status = not_started`, `next` là hoạt động đầu ngày), `day_done` (`status = day_done`, `next = null`), `weather_down` (`weather.available = false`, `hours = []`), `no_plan`. Chọn khoá theo: `MockScenario` lỗi, mất mạng → `Err`; `empty` → `no_plan`; `date` là ngày mai → `tomorrow`; có `position` → `position`; còn lại → `leg`. Biến thể `dayDone`, `weatherDown`, `notOngoing` (trả `409 TRIP_NOT_ONGOING`) đặt qua tham số dựng `variant`, dùng trong test. Bản giả **không lưu, không in** `position`. `today_repository_provider.dart` mặc định ném `UnimplementedError`; `data_overrides.dart` gắn `FakeTodayRepository` cho cả hai danh sách, kèm comment `// chưa có backend`.
- **FR-T035-3 — Mở màn và tải.** `TodayScreen(args: TodayArgs(tripId, title, calendarDays, canEdit, onOpenItinerary, onOpenMap?, onOpenActivity?))`. Màn không import feature khác; điều hướng ra ngoài đi qua callback. Khi mở: `check()` quyền; đã `granted` thì đọc `current()` rồi gọi `fetch` kèm `position`; chưa thì gọi không `position` (contract §1.5). Kéo xuống để làm mới. Màn mở và app ở trước mặt thì 5 phút gọi lại một lần, mỗi lần đọc lại vị trí nếu quyền còn. App vào nền (`AppLifecycleState.paused`) thì dừng hẹn giờ và không đọc vị trí; quay lại thì gọi lại ngay (AC-CD-52.1, AC-TK-10.3). Rời màn thì huỷ hẹn giờ, bỏ toạ độ khỏi bộ nhớ.
- **FR-T035-4 — Thẻ nơi kế tiếp và thời tiết (RD-66).** Thanh trên: quay lại; "Hôm nay", dòng nhỏ "{tên chuyến}, ngày {dayIndex}/{calendarDays}" (`calendarDays` null → "chưa xác định"); nút lịch "Xem cả lịch trình" gọi `onOpenItinerary`. Thẻ: "Tiếp theo, còn {thời gian}" (= `next.activity.startTime` − giờ hiện tại theo `serverTime` đổi sang giờ Việt Nam, UTC+7); giờ bắt đầu cỡ lớn; tên nơi; "Địa chỉ chưa xác định" (contract chưa có địa chỉ); đường kẻ chỗ đang đứng → ghim với icon theo `travelMode` và "{thời gian}" hoặc "chưa xác định" khi `travelMinutes = null`; dòng gợi ý "Từ chỗ bạn, nên đi lúc {giờ}" khi `travelSource = position`, "Từ nơi trước, nên đi lúc {giờ}" khi `leg` (§11 A2), `{giờ}` là `leaveBy` làm tròn xuống mốc 5 phút; `leaveBy` hoặc `travelMinutes` null thì "Thời gian đi chưa xác định". Bấm vùng tên nơi gọi `onOpenActivity(activityId)` khi có; nút "Chỉ đường" chỉ hiện khi có `onOpenMap`. Mục "Thời tiết hôm nay": dải trượt ngang các ô từ giờ hiện tại tới 21 giờ, ô đầu "Bây giờ", ô khác "{h} giờ", icon theo xác suất mưa (≥60% mưa, ≥30% mây, ≥10% mây và nắng, còn lại nắng; sau 17 giờ dưới 30% là trăng, theo `man-66.js` `PH66`), "{c}°C", "{p}%"; ô từ 60% tô màu mưa. `weather.available = false`: "Chưa lấy được dự báo cho {tên chuyến}." và nút "Thử lại" gọi lại §2.1; vẫn chưa có thì snackbar "Vẫn chưa có dự báo. Thử lại sau nhé"; không hiện ô 0% (AC-CD-52.4).
- **FR-T035-5 — Quyền vị trí và gần bạn (RD-66b, 66c).** Quyền chưa `granted` và còn nơi kế tiếp: khối "Báo khi sắp trễ giờ", "Ứng dụng cần vị trí của bạn để tính giờ tới nơi.", nút "Cho phép vị trí". Chỉ khi bấm nút mới gọi `request()` (hộp thoại hệ điều hành: "Khi dùng ứng dụng", "Chỉ lần này", "Không cho phép"). `granted` → snackbar "Sẽ báo khi bạn có thể trễ từ 15 phút", đọc vị trí, gọi lại §2.1 kèm `position`, ẩn khối. `denied`, `deniedForever`, `serviceDisabled` → snackbar "Lịch trình và chỉ đường vẫn dùng được", giữ khối, màn vẫn đủ phần (R-09.1). Đã `granted` mà `current()` trả `null` thì gọi không `position`, không báo lỗi. Mục "Gần bạn" chỉ hiện khi lần gọi gần nhất có `position` và `nearby` khác rỗng: tiêu đề "Gần bạn", dòng nhỏ "Nhanh nhất xếp trước", dải thẻ giữ đúng thứ tự máy chủ trả (AC-CD-52.5): khung theo `PlaceTile` (không ảnh, không mượn ảnh nơi khác), tên, icon phương tiện và "{thời gian}"; không hiện sao, địa chỉ, nút "+" (MASTER `PlaceTile`; §11 Q3, Q4).
- **FR-T035-6 — Hôm nay đi xong (RD-66g), ngày trống, lối vào RD-11.** `status = day_done`: nhân vật vui, "Hôm nay đi xong rồi"; app gọi thêm §2.1 với `date` = ngày sau `TodayView.date`: có `next` → "Mai bắt đầu lúc {startTime} ở {placeName}."; `status = no_plan` hoặc lỗi `TRIP_NOT_ONGOING`, `ONTRIP_DATE_OUT_OF_RANGE` → "Chuyến đi đã tới nơi cuối cùng."; mất mạng hoặc lỗi khác → chỉ hiện dòng đầu. Không hiện khối xin vị trí. Thời tiết vẫn hiện. `status = no_plan` hôm nay: `StateView.empty` câu mặc định (§11 Q6). `not_started` hiển thị như `in_progress`. RD-11 (`trips_screen.dart`): thẻ nhóm "Đang đi" có `scheduleStatus` là `saved` hoặc `mismatch` thêm nút icon chỉ đường, tooltip và nhãn trình đọc màn hình "Hôm nay trên đường đi", vùng chạm ≥48dp, đặt cạnh nút ba chấm; bấm mở `TodayScreen` với `tripId`, `title`, `calendarDays`, `canEdit` (role `owner` hoặc `editor`), `onOpenItinerary` = cách mở trang chuyến hiện có. Chạm thân thẻ giữ nguyên (mở trang chuyến, `rd-11-chuyen-di-cua-toi.md:16`).

## 4. Giao diện & Trạng thái

Design: `specs/afp-design/app/pages/rd-66-hom-nay-tren-duong-di.md`, khung RD-66, RD-66b, RD-66c, RD-66g; export `rd-66-hom-nay-tren-duong-di.png`, `@states.png`. Đối chiếu thêm prototype `spikes/design/man-66.js` (`next66`, `sky66`, `OVER.loc66`, `SCREEN.today`). Token, nhân vật, `StateView` lấy từ `MASTER.md`; không chép mã màu từ ảnh.

Component mới (MASTER chưa có, page spec mục Component): thẻ nơi kế tiếp có đường đi và giờ nên đi; dải thời tiết theo giờ. Đặt trong `today_screen.dart`, dùng token có sẵn.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Lần đầu gọi §2.1 | `AsyncStateView` khung xương (MASTER §6, sau 300 ms) | Không |
| Rỗng | `status = no_plan` | `StateView.empty` câu mặc định "Chưa có gì ở đây" (§11 Q6) | Không |
| Lỗi | 5xx, body lạ | "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| Mất mạng | `OfflineFailure` | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| Đang làm mới | Kéo xuống, hẹn giờ 5 phút | Giữ dữ liệu cũ; kéo xuống có vòng làm mới. Làm mới lỗi thì giữ dữ liệu cũ, snackbar câu lỗi hoặc mất mạng | Không |
| RD-66 | `in_progress`, `not_started`; quyền `granted` | Thẻ nơi kế tiếp "Từ chỗ bạn…", thời tiết, Gần bạn | "Xem cả lịch trình", "Chỉ đường" (khi có) |
| RD-66b | Quyền chưa `granted` | Thẻ "Từ nơi trước…", khối "Báo khi sắp trễ giờ", thời tiết; không có Gần bạn | "Cho phép vị trí" |
| RD-66c | Bấm "Cho phép vị trí" | Hộp thoại hệ điều hành | Cho phép → snackbar "Sẽ báo khi bạn có thể trễ từ 15 phút" · Từ chối → snackbar "Lịch trình và chỉ đường vẫn dùng được" |
| Chưa có dự báo | `weather.available = false` | "Chưa lấy được dự báo cho {tên chuyến}." | "Thử lại"; vẫn chưa có → snackbar "Vẫn chưa có dự báo. Thử lại sau nhé" |
| RD-66g | `status = day_done` | Nhân vật vui, "Hôm nay đi xong rồi", "Mai bắt đầu lúc {giờ} ở {nơi}." hoặc "Chuyến đi đã tới nơi cuối cùng." | Không |
| Không còn đang đi | `409 TRIP_NOT_ONGOING` | Snackbar `messageVi`, đóng màn về RD-11 | Không |
| Không tìm thấy | `404 TRIP_NOT_FOUND` | Snackbar "Không tìm thấy chuyến đi.", đóng màn | Không |

Trợ năng: cỡ chữ 130% không vỡ thẻ và ô thời tiết (ô giãn cao, dải trượt ngang); ô thời tiết có nhãn đọc "{h} giờ, {c} độ C, khả năng mưa {p}%"; mọi nút ≥48dp.

## 5. Giao diện tích hợp & Dữ liệu

Không có bản `remote`. Bản giả **mô phỏng** endpoint dưới đây (trích `ontrip.md` v0.1-draft), cùng DTO để phiếu nối backend chỉ viết `remote_today_repository.dart`.

**`POST /api/app/v1/trip/trips/{tripId}/today`** (§2.1). `POST` để vị trí không nằm trong URL; không cần `Idempotency-Key`.

Request (body):

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `date` | `YYYY-MM-DD` | — | Hôm nay hoặc ngày mai | Không gửi khi xem hôm nay; ngày sau `TodayView.date` ở RD-66g |
| `position` | `{lat, lng}` \| null | — | `lat` −90..90, `lng` −180..180; **nhạy cảm** | Chỉ khi quyền `granted` và đọc được vị trí |
| `nearbyKind` | enum | — | `food` · `cafe` · `attraction` · `any` | Không gửi (mặc định `any`; §11 Q4) |
| `nearbyLimit` | integer | — | 1–20 | Không gửi (mặc định 10) |

Response `200`: `{ success: true, data: TodayView }` (§3.1):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | không | Khoá |
| `date` | `YYYY-MM-DD` | không | Tính ngày mai ở RD-66g |
| `dayIndex` | integer ≥1 | không | "ngày {n}/{tổng}" |
| `serverTime` | ISO UTC | không | Giờ hiện tại (đổi UTC+7), "còn {thời gian}", ô "Bây giờ" |
| `status` | `in_progress` · `day_done` · `not_started` · `no_plan` | không | Chọn bố cục |
| `next.activity` | `{activityId, placeName, startTime, isIndoor}` | có | Thẻ nơi kế tiếp |
| `next.travelMinutes` | integer | có | Thời gian đi; null → "chưa xác định" |
| `next.travelMode` | `Leg.transportMode` (8 giá trị) | có | Icon phương tiện |
| `next.travelSource` | `position` · `leg` | có | "Từ chỗ bạn" / "Từ nơi trước" |
| `next.leaveBy` | `HH:mm` | có | Giờ nên đi |
| `delay` | `{expectedLateMinutes?, warn, options[]}` | có | Đọc vào entity; hiển thị ở TASK-036 |
| `weather` | `{available, hours[{time, tempC, rainProbabilityPercent}]}` | không | Dải thời tiết |
| `rainAlerts[]` | `{activityId, placeName, startTime, rainProbabilityPercent, options[]}` | không | Đọc vào entity; hiển thị ở TASK-036 |
| `nearby[]` | `{place{placeId, name, origin}, travelMinutes, travelMode}` | không | Mục Gần bạn |

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không CSDL, không migration. `TodayView` và toạ độ chỉ sống trong state của màn; rời màn là bỏ. Không ghi toạ độ vào `shared_preferences` hay tệp.

## 6. Quy tắc nghiệp vụ & Biên

- **Quyền vị trí (R-09.1, NFR-06, MASTER §5):** chỉ xin khi bấm "Cho phép vị trí". Không xin lúc mở màn, không xin lúc mở app. Không xin quyền nền (OQ-07, AC-TK-10.3). "Chỉ lần này" là quyền một lần của Android: lần mở app sau khối "Báo khi sắp trễ giờ" hiện lại, đúng hành vi.
- **Không có vị trí vẫn đủ màn** (AC-CD-52.1): nơi kế tiếp, thời tiết, RD-66g chạy như nhau; chỉ thiếu mục Gần bạn.
- **Không log, không lưu vị trí** (rule 04, contract §1.2, §3.4): không in `GeoPoint`, không đưa `position` vào log, snackbar, crash report, tên route. `GeoPoint.toString()` không chứa số.
- **Giờ hiện tại theo máy chủ** (contract §1.2, CQ-D24): mọi phép tính "còn bao lâu", "Bây giờ", 21 giờ lấy từ `serverTime` đổi UTC+7, không lấy giờ máy. Giữa hai lần gọi, đồng hồ hiển thị cộng thêm thời gian đã trôi kể từ lần gọi.
- **Làm tròn:** giờ nên đi làm tròn xuống mốc 5 phút (page spec "Bố cục"). Thời gian dạng "9 phút", "2 giờ", "1 giờ 35" (MASTER §8).
- **Dữ liệu thiếu (BR-01, rule 04):** `travelMinutes` null → "chưa xác định"; `leaveBy` null → "Thời gian đi chưa xác định"; không có địa chỉ → "Địa chỉ chưa xác định"; không có dự báo → không hiện ô 0%.
- **Thứ tự nơi gần:** giữ đúng thứ tự máy chủ (đã xếp theo phút đi, AC-CD-52.5); app không xếp lại theo khoảng cách.
- **Tần suất gọi:** mở màn, bật vị trí, kéo xuống, 5 phút một lần (CQ-D24). Không gọi dồn: đang có lượt gọi thì lượt mới bị bỏ.
- **`ONTRIP_POSITION_INVALID`:** bỏ `position`, gọi lại đúng một lần.
- **Người xem:** xem được đủ màn (contract §1.2). `canEdit` truyền sang để TASK-036 ẩn thao tác đổi lịch.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar, đóng màn |
| `TRIP_NOT_ONGOING` | 409 | Chuyến này chưa hoặc không còn đang đi. | This trip isn't in progress. | Snackbar `messageVi`, đóng màn về RD-11. Ở lượt gọi ngày mai (RD-66g): hiện "Chuyến đi đã tới nơi cuối cùng." |
| `ONTRIP_DATE_OUT_OF_RANGE` | 422 | Chỉ xem được hôm nay và ngày mai. | You can only view today and tomorrow. | Lượt gọi hôm nay: trạng thái lỗi + "Thử lại". Lượt gọi ngày mai: như `TRIP_NOT_ONGOING` |
| `ONTRIP_POSITION_INVALID` | 422 | Vị trí chưa hợp lệ. | Invalid position. | Bỏ `position`, gọi lại một lần, không báo |
| `ONTRIP_WEATHER_UNAVAILABLE` | 200 | — | — | Không phải lỗi: `weather.available = false` → "Chưa lấy được dự báo cho {tên chuyến}." |
| `AUTH_*` | 401 | theo `account.md` | theo `account.md` | Theo luồng phiên hết hạn hiện có |
| Mất mạng | — | — | — | Lần đầu: trạng thái mất mạng + "Thử lại". Làm mới: giữ dữ liệu cũ, snackbar câu mất mạng |
| 5xx, body lạ | 5xx | — | — | Lần đầu: trạng thái lỗi + "Thử lại". Làm mới: giữ dữ liệu cũ, snackbar câu lỗi |

Bản giả trả được: `COMMON_INTERNAL_ERROR` (`MockScenario.error`), `OfflineFailure` (`offline`), `TRIP_NOT_ONGOING` (biến thể `notOngoing`). `messageEn` null thì dùng `messageVi`.

## 8. NFR liên quan

- Rule 04: 4 trạng thái; không log vị trí; xin quyền đúng lúc kèm giải thích (khối "Báo khi sắp trễ giờ").
- **Data safety (rule 02, ADR-E10):** thêm "Vị trí chính xác" và "Vị trí gần đúng", mục đích "Chức năng ứng dụng", không bắt buộc (người dùng tự bật), chỉ khi app đang mở. Bản giả không gửi vị trí ra khỏi máy. Khi nối backend: vị trí gửi Backend và Backend gửi toạ độ thuần cho dịch vụ tuyến đường (contract §3.4, CQ-D23), nên khai thêm "chia sẻ với bên cung cấp dịch vụ tuyến đường". Cập nhật Data safety trước bản phát hành có phiếu này.
- Merged manifest (`bash scripts/ci/check-android.sh devDebug`): chỉ có `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`; không có `ACCESS_BACKGROUND_LOCATION`.
- Coverage dòng ≥70% toàn hệ (rule 02).
- Mục tiêu đề xuất, chưa có nguồn PRD: mở màn từ RD-11 thấy thẻ nơi kế tiếp ≤2 giây (bản giả có trễ 400 ms).

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng bấm nút "Hôm nay trên đường đi" trên thẻ chuyến "Đang đi" ở RD-11 THE SYSTEM SHALL mở RD-66 với tiêu đề "Hôm nay" và dòng "{tên chuyến}, ngày {n}/{tổng}".
- AC-2: WHILE quyền vị trí chưa được cấp THE SYSTEM SHALL gọi màn Hôm nay không kèm vị trí, hiện thẻ nơi kế tiếp với thời gian đi theo chặng trong lịch, thời tiết, khối "Báo khi sắp trễ giờ", và không xin quyền cho tới khi người dùng bấm "Cho phép vị trí" (AC-CD-52.1).
- AC-3: WHEN người dùng bấm "Cho phép vị trí" và cho phép THE SYSTEM SHALL báo "Sẽ báo khi bạn có thể trễ từ 15 phút", gọi lại kèm vị trí và hiện mục "Gần bạn" theo đúng thứ tự máy chủ trả; IF người dùng từ chối THEN THE SYSTEM SHALL báo "Lịch trình và chỉ đường vẫn dùng được" và giữ các phần khác.
- AC-4: THE SYSTEM SHALL không xin quyền vị trí nền, không đọc vị trí khi app ở nền, và không ghi vị trí vào log hay bộ nhớ lâu dài (OQ-07, AC-TK-10.3).
- AC-5: IF máy chủ trả `weather.available = false` THEN THE SYSTEM SHALL hiện "Chưa lấy được dự báo cho {tên chuyến}." kèm "Thử lại", không hiện ô 0%; WHEN thử lại vẫn chưa có THE SYSTEM SHALL báo "Vẫn chưa có dự báo. Thử lại sau nhé" (AC-CD-52.4).
- AC-6: IF `travelMinutes` là `null` THEN THE SYSTEM SHALL hiện "chưa xác định" trên đường kẻ và "Thời gian đi chưa xác định" ở dòng gợi ý.
- AC-7: WHEN `status = day_done` THE SYSTEM SHALL hiện "Hôm nay đi xong rồi" và "Mai bắt đầu lúc {giờ} ở {nơi}." nếu ngày mai có hoạt động, ngược lại "Chuyến đi đã tới nơi cuối cùng." (AC-CD-52.6).
- AC-8: WHILE màn đang mở và app ở trước mặt THE SYSTEM SHALL gọi lại màn Hôm nay 5 phút một lần; WHEN app vào nền THE SYSTEM SHALL dừng gọi và dừng đọc vị trí.
- AC-9: IF tải lần đầu lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại"; IF máy chủ trả `409 TRIP_NOT_ONGOING` THEN THE SYSTEM SHALL báo `messageVi` và về RD-11.

## 10. Test Cases (≥3)

Test theo TDD (`test(TASK-035)` đỏ trước `feat(TASK-035)`, trừ khi `00-authority` §B). Test thay `LocationService` bằng bản giả viết trong file test, không cần máy thật. Giữ nguyên expected của test cũ (hard rule #3); test RD-11 cũ đỏ vì thêm nút thì sửa phần dựng, không sửa kỳ vọng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `today_dto_test`: parse mọi khoá trong `assets/fixtures/on_trip/today.json` qua DTO + mapper | Không lỗi; `leg`: `travelSource = leg`, `travelMinutes = 15`; `weather_down`: `available = false`, `hours` rỗng; `day_done`: `next = null` | — |
| TC-02 | DTO gặp field lạ, `status` lạ, `travelMode` lạ, `options` có giá trị lạ; `travelMinutes = null` | Field lạ bỏ qua; enum lạ thành `unknown` hoặc bị bỏ khỏi danh sách; `travelMinutes` giữ `null`, không thành 0 | — |
| TC-03 | `FakeTodayRepository`: không `position` · có `position` · `date` ngày mai · `MockScenario.error` · `offline` · `empty` · biến thể `notOngoing` | Đúng khoá `leg` · `position` · `tomorrow` · `Err(ServerFailure)` · `Err(OfflineFailure)` · `no_plan` · `Err(ApiFailure TRIP_NOT_ONGOING)` | — |
| TC-04 | Widget 4 trạng thái: đang tải · `empty` · `error` + "Thử lại" · `offline` + "Thử lại" | Khung xương · "Chưa có gì ở đây" · câu lỗi chung, "Thử lại" gọi lại `fetch` · câu mất mạng, "Thử lại" gọi lại | — |
| TC-05 | Widget RD-66b: quyền `denied` lúc mở (serverTime 09:30, next 11:30, `leaveBy` 11:22) | `request()` chưa được gọi; thấy "Tiếp theo, còn 2 giờ", "11:30", "Địa chỉ chưa xác định", "Từ nơi trước, nên đi lúc 11:20", khối "Báo khi sắp trễ giờ"; không có "Gần bạn" | — |
| TC-06 | Widget RD-66c: bấm "Cho phép vị trí", bản giả trả `granted` · trả `denied` | `request()` gọi đúng một lần; snackbar "Sẽ báo khi bạn có thể trễ từ 15 phút", `fetch` lần hai có `position`, mục "Gần bạn" đúng thứ tự fixture, khối xin quyền ẩn · snackbar "Lịch trình và chỉ đường vẫn dùng được", khối còn, thẻ và thời tiết còn | — |
| TC-07 | Widget: quyền `granted` sẵn nhưng `current()` trả `null` | `fetch` gọi không `position`; không báo lỗi; không có "Gần bạn" | — |
| TC-08 | Widget thời tiết: serverTime 09:30 · biến thể `weatherDown` → "Thử lại" vẫn `available = false` | Ô đầu "Bây giờ", ô cuối "21 giờ", ô 70% có màu mưa · "Chưa lấy được dự báo cho {tên chuyến}.", không có chữ "0%"; sau "Thử lại" snackbar "Vẫn chưa có dự báo. Thử lại sau nhé" | — |
| TC-09 | Widget `travelMinutes = null`, `leaveBy = null` | "chưa xác định" trên đường kẻ, "Thời gian đi chưa xác định" | — |
| TC-10 | Widget RD-66g: biến thể `dayDone` + ngày mai có hoạt động · ngày mai `TRIP_NOT_ONGOING` · ngày mai mất mạng | "Hôm nay đi xong rồi" và "Mai bắt đầu lúc 08:00 ở {nơi}." · "Chuyến đi đã tới nơi cuối cùng." · chỉ dòng đầu; không có khối xin vị trí | — |
| TC-11 | Widget hẹn giờ: pump 5 phút · chuyển `AppLifecycleState.paused` rồi pump 10 phút · `resumed` | `fetch` thêm một lần · không thêm lần nào, `current()` không được gọi · gọi ngay một lần | — |
| TC-12 | Widget `409 TRIP_NOT_ONGOING` lúc mở | Snackbar "Chuyến này chưa hoặc không còn đang đi.", màn đóng | — |
| TC-13 | Widget RD-11: chuyến "Đang đi" `scheduleStatus = saved` · chuyến "Sắp đi" | Có nút nhãn "Hôm nay trên đường đi", bấm mở RD-66 với tên chuyến · không có nút | — |
| TC-14 | `data_overrides`: `devOverrides` và `remoteOverrides` resolve `todayRepositoryProvider` thành `FakeTodayRepository`, `locationServiceProvider` thành `GeolocatorLocationService` | Đúng | — |
| TC-15 | Máy thật (người làm): `bash scripts/ci/check-android.sh devDebug` sau build · ảnh `adb exec-out screencap -p` RD-66, 66b, 66c, 66g | Đạt, không có quyền nền · khớp export | — |

**Map TEST_PLAN:** chưa có SP cho RD-66 (§11 A3). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** UI dữ liệu giả; gật `geolocator` 14.2.0 trong phiếu; không dùng `permission_handler`; seam `lib/core/location/`; cả `fakeOverrides` và `remoteOverrides` trỏ bản giả (`// chưa có backend`). Bản thật vì vậy đọc fixture cho domain này tới khi nối backend, khác master plan §2 luật 3; đây là quyết định của brief nhóm, ghi lại để phiếu nối backend gỡ.

**Theo ADR-AP-04 (Sang duyệt 28/12/2026, `architecture.md` §6, ADR-E10 sửa 28/12, CR-018):** RD-60 dùng chung seam `lib/core/location/` với phiếu này. Nếu TASK-035 là phiếu đầu tiên dùng vị trí (làm trước phiếu RD-60), phiếu này nhận thêm:
- `request()` tự đặt `LaunchStore.locationOn = true` khi hệ điều hành cấp quyền. Khi `locationOn = false`, `check()` trả `denied` (dù hệ điều hành vẫn còn quyền; cờ bật thì `deniedForever`, `serviceDisabled` giữ nguyên) và `current()` không đọc vị trí; RD-66 hiện lại khối "Cho phép vị trí". Nhờ vậy nút "Ngừng dùng vị trí" (RD-47) có hiệu lực. Seam ở `core` không import `lib/app/`: đưa cờ vào seam qua provider, cách làm chốt khi nhận phiếu.
- Seam có tham số độ chính xác (RD-66 cao, RD-60 thấp).
- `AndroidManifest.xml`: bỏ hai dòng `tools:node="remove"` của `ACCESS_FINE_LOCATION` và `ACCESS_COARSE_LOCATION` hiện có (`android/app/src/main/AndroidManifest.xml:9-10`), vì dòng `remove` thắng `uses-permission` và merged manifest sẽ không có quyền. Dòng gỡ `ACCESS_BACKGROUND_LOCATION` chưa có trên main: thêm theo FR-T035-1, là dòng gỡ vị trí duy nhất còn lại. Sửa chú thích `AndroidManifest.xml:8` ("app không bật lớp vị trí") cho đúng: vị trí lúc dùng qua `geolocator` (ADR-AP-04), Wi-Fi state vẫn gỡ. Thêm `<service android:name="com.baseflow.geolocator.GeolocatorLocationService" tools:node="remove" />` (service của plugin, không phải lớp Dart `GeolocatorLocationService` của seam). `check-android.sh`: báo lỗi nếu service này, `ACCESS_BACKGROUND_LOCATION` hoặc `FOREGROUND_SERVICE_LOCATION` còn trong manifest gộp.
- Nút "Cho phép vị trí" ở RD-47 (`lib/features/profile/presentation/privacy_screen.dart:231-240`, hiện chỉ bật cờ) gọi `request()` của seam, đúng `rd-47-quyen-rieng-tu.md:30`; bỏ `..locationOn = true` hiện có (`privacy_screen.dart:236`), cờ chỉ do seam bật khi được cấp quyền. Bị từ chối thì tấm "Vị trí" giữ trạng thái "Đang tắt", không gọi `onAllowed`.
- Test thêm: sau "Ngừng dùng vị trí", mở lại màn không tự gọi `request()`, không tự bật lại cờ; thử trên máy thật đọc được vị trí sau khi gỡ service.
- Các việc trên đổi: FR-T035-1 (manifest, seam, cờ); §8 dòng merged manifest (thêm: không có `FOREGROUND_SERVICE_LOCATION`, không có service plugin; bỏ chữ "chỉ có" vì phiếu khác có thể thêm quyền, vd `POST_NOTIFICATIONS`); §10 TC-15 (kiểm service, `FOREGROUND_SERVICE_LOCATION`, đọc được vị trí) và TC mới cho cờ; §11 "Rủi ro package" (chốt chặn gồm cả service plugin); §12 (file giữ cờ hoặc provider, `privacy_screen.dart`, vượt trần 24 file). Sửa phiếu, nâng cỡ L, chạy lại `/task-review` trước khi code. Nếu phiếu RD-60 làm trước thì phiếu đó nhận các việc này (trừ FINE), TASK-035 dùng lại seam nhưng vẫn phải: bỏ dòng gỡ `ACCESS_FINE_LOCATION` (`AndroidManifest.xml:9`; RD-60 chỉ bỏ dòng `COARSE`), thêm `ACCESS_FINE_LOCATION` vào danh sách cho phép của `check-android.sh`, và TC-15 kiểm merged manifest có `ACCESS_FINE_LOCATION`. Thiếu bước này thì RD-66 chỉ đọc được vị trí gần đúng mà TC-15 vẫn đạt.
- TC-49 của TASK-031 (`test/android/vietmap_config_test.dart:27-43`) đang đòi gỡ cả `FINE`, `COARSE`: sửa danh sách kiểm theo AC-25 sửa 28/12 của TASK-031 (căn cứ hard rule #3). TASK-035 làm trước: bỏ cả `ACCESS_FINE_LOCATION` lẫn `ACCESS_COARSE_LOCATION`, chỉ còn `ACCESS_WIFI_STATE`. RD-60 làm trước: phiếu RD-60 bỏ `COARSE`, TASK-035 bỏ `FINE` (sửa 30/12/2026: TASK-191 làm trước thì TASK-191 bỏ `FINE`, phiếu này chỉ kiểm lại). Thêm file test này vào §12.

**Cần Sang xác nhận khi duyệt:**
- **A1 — Lối vào ở RD-11.** Page spec RD-11 ghi chạm thẻ "Đang đi" mở trang chuyến; RD-66 mở từ thẻ ở Trang chủ và dải trên RD-63. Trang chủ trong app chưa có thẻ chuyến đang đi, còn file RD-63 đang được các phiếu RD-57, RD-58, RD-18 sửa. Phiếu chọn thêm một nút icon trên thẻ "Đang đi" ở RD-11, giữ nguyên chạm thân thẻ. Đây là thêm vào bố cục RD-11 chưa có trong design: cần Sang gật, hoặc chọn sửa `rd-11-chuyen-di-cua-toi.md` trước (`design(rd-11)`).
- **A2 — "Từ nơi trước".** Design viết "Từ {chỗ bạn | nơi trước}", export dùng tên nơi trước ("Từ Ngũ Hành Sơn"). `TodayView` không có tên nơi trước. Tạm hiện chữ "Từ nơi trước, nên đi lúc {giờ}".
- **A3 — Smoke path.** Đề xuất thêm SP cho RD-66 vào `TEST_PLAN.md`: "RD-11 → Hôm nay trên đường đi → từ chối vị trí → cho phép vị trí → thấy Gần bạn", F-52.

**Field contract thiếu (không tự chế; màn dùng nhãn thiếu hoặc ẩn):**
- **Q1:** mục "Sau đó" (các nơi còn lại trong ngày, chặng tới từng nơi): `TodayView` không có. Ẩn. Đề xuất thêm `rest[]` vào §3.1, hoặc khi nối backend thì đọc thêm `itinerary.md` §2.1.
- **Q2:** nút "Đã tới nơi" và trạng thái "Đã tới {nơi}" + Hoàn tác: contract không có thao tác đánh dấu đã tới. Ẩn.
- **Q3:** thẻ nơi gần: `Place` trong ví dụ chỉ có `placeId`, `name`, `origin`; không có ảnh, điểm đánh giá, địa chỉ. Ẩn theo MASTER `PlaceTile`. Nút "+" thêm vào hôm nay thuộc RD-18; ẩn tới khi nối RD-18.
- **Q4:** chip phương tiện và tấm "Đi bằng gì?": request §2.1 không có tham số phương tiện (`nearbyKind` là loại nơi). Ẩn chip.
- **Q5:** dòng nhỏ "{khu vực}, dự báo lúc {giờ}" của mục thời tiết: contract không có khu vực và thời điểm dự báo. Ẩn dòng.
- **Q6:** `status = no_plan` (ngày trống): design không có trạng thái riêng. Tạm `StateView.empty` câu mặc định.
- **Q7:** lối vào từ RD-01 (thẻ chuyến đang đi) và dải "Hôm nay trên đường đi" trên RD-63: làm ở phiếu sau, khi Trang chủ có thẻ chuyến đang đi và các phiếu RD-63 xong.
- **Q8:** RD-66g ngày cuối chuyến: contract không nói gọi `date` ngày mai khi chuyến kết thúc hôm nay trả gì (`409 TRIP_NOT_ONGOING`, `422` hay `no_plan`). App coi cả ba là "Chuyến đi đã tới nơi cuối cùng."
- **Q9:** "Chỉ đường" mở RD-56 (TASK-031), bấm tên nơi mở RD-57: màn nhận callback, RD-11 chưa truyền nên hai lối này ẩn. Phiếu nối sau khi TASK-031 và phiếu RD-57 xong.
- **OQ-15** (nguồn dự báo) còn mở: không chặn phiếu này vì dùng dữ liệu giả.

**Rủi ro package:**
- `geolocator` 14.2.0, MIT, Baseflow bảo trì đều. Trên Android kéo `com.google.android.gms:play-services-location` (thêm vài trăm KB vào AAB); không nằm trong danh sách thư viện cấm của `check-android.sh`. Kiểm lại cây phụ thuộc khi build.
- Plugin có thể tự khai quyền trong manifest của nó; `tools:node="remove"` cho `ACCESS_BACKGROUND_LOCATION` là chốt chặn. `check-android.sh` báo lỗi nếu quyền nền lọt vào.
- Không có token hay khoá API.

## 12. Files to Create/Modify

- `lib/features/on_trip/domain/today.dart` — tạo mới (`TodayView` và các lớp con, `TodayRepository`)
- `lib/features/on_trip/data/dto/today_dto.dart` — tạo mới
- `lib/features/on_trip/data/dto/today_dto.freezed.dart` — tạo mới
- `lib/features/on_trip/data/dto/today_dto.g.dart` — tạo mới
- `lib/features/on_trip/data/today_mapper.dart` — tạo mới
- `lib/features/on_trip/data/fake_today_repository.dart` — tạo mới
- `lib/features/on_trip/data/today_repository_provider.dart` — tạo mới
- `lib/features/on_trip/state/today_controller.dart` — tạo mới
- `lib/features/on_trip/presentation/today_screen.dart` — tạo mới
- `lib/core/location/location_service.dart` — tạo mới
- `lib/core/location/geolocator_location_service.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `assets/fixtures/on_trip/today.json` — tạo mới
- `pubspec.yaml` — sửa (ghim `geolocator: 14.2.0`, thêm asset `assets/fixtures/on_trip/`)
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `test/features/on_trip/today_dto_test.dart` — tạo mới (TC-01 → TC-03, TC-14)
- `test/features/on_trip/today_screen_test.dart` — tạo mới (TC-04 → TC-13)

Tổng 24 file, đúng trần. Để vừa trần: entity và interface repository chung một file `domain/today.dart`; thẻ nơi kế tiếp và dải thời tiết nằm trong `today_screen.dart`; fixture gom một file nhiều khoá. Ba file sinh tự động (`*.freezed.dart`, `*.g.dart`, `gen/*`) ra từ `dart run build_runner build` và `flutter gen-l10n`. Khoá ARB mới: `todayTitle`, `todaySubtitle`, `todaySeeItinerary`, `todayNextIn`, `todayAddressUnknown`, `todayLeaveFromYou`, `todayLeaveFromPrevious`, `todayTravelUnknown`, `todayDirections`, `todayLocationTitle`, `todayLocationBody`, `todayLocationAllow`, `todayLocationGranted`, `todayLocationDenied`, `todayWeatherTitle`, `todayWeatherNow`, `todayWeatherHour`, `todayWeatherCellLabel`, `todayWeatherUnavailable`, `todayWeatherStillUnavailable`, `todayNearbyTitle`, `todayNearbySub`, `todayDayDoneTitle`, `todayDayDoneTomorrow`, `todayDayDoneLast`, `durationMinutes`, `durationHours`, `durationHoursMinutes`, `tripsTodayEntry` (khoá đã có trong ARB thì dùng lại, không tạo trùng).
