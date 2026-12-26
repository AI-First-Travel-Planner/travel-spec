# TASK-031: RD-56 — Bản đồ chuyến đi và seam bản đồ `lib/core/map/` (Mapbox): phần 1, seam và Mapbox trên Android

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-031-ban-do-chuyen-di (1/3): **TASK-031 seam `lib/core/map/` và Mapbox trên Android** → TASK-086 màn RD-56 đọc staging → TASK-087 danh sách chặng, nơi không định vị được
**Dependencies**: Token công khai Mapbox (data, Sang tạo theo §11 "Việc Sang làm") — bước kiểm K2, K3 ở FR-T031-1 cần token trên máy thật; phần còn lại làm được trước
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-031` (24/12) ra: `pubspec.yaml` (028–030, 034, 035, 037–044, 052, 082) · `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (035–039, 043, 044, 051, 052, 086, 087) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 041, 044) · `android/app/src/main/AndroidManifest.xml` (035, 044) · `lib/core/map/app_map.dart`, `lib/core/map/mapbox_app_map.dart` (033) · `docs/tech-stack-deps.md` (082). 028, 029, 051, 052 đã merge nên không chặn. Không đụng file nào của TASK-026. TASK-032 bản viết lại 24/12 (nhánh `app/spec/task-032`, chưa merge) cùng sửa `app_vi.arb` và hai file sinh
**Trạng thái**: Nháp, viết lại 24/12 từ bản dữ liệu giả 22/12. Sang chốt 24/12: tách ba phiếu, tắt telemetry, gỡ `ACCESS_WIFI_STATE`, nơi để token, hành vi khi thiếu token (§11), tắt telemetry bằng hàm nội bộ, bảng đổi AC/TC cũ (Type B). Chấm độc lập PASS (lần 3, 24/12). Bước K2, K3 cần token (§11)

## 1. Mục đích & Phạm vi

App chưa có bản đồ thật. Phiếu này đưa Mapbox vào app một lần cho mọi màn cần bản đồ: RD-56 (TASK-086), ghim vị trí RD-18h (TASK-107), phim RD-15 (TASK-043). Người dùng chưa thấy màn mới nào; kết quả đo được là bản dev và staging build được, vẽ được bản đồ trên máy thật, không thêm quyền và không gửi telemetry tuỳ chọn.

**Trong phạm vi**
- Kiểm rủi ro của SDK trên máy thật trước khi viết phần còn lại.
- Ghim package; tắt telemetry; gỡ quyền thừa.
- Đường truyền token cho máy dev và CD staging.
- Seam `lib/core/map/`: kiểu dữ liệu, giải mã `polyline5`, widget `AppMap`, bộ điều khiển camera, bản Mapbox.
- Trạng thái "Không tải được bản đồ." khi thiếu token hoặc SDK báo lỗi tải.

**Ngoài phạm vi**
- Màn RD-56, gọi API, lối vào từ RD-63: TASK-086, TASK-087.
- Bản đồ thay thế trong `lib/`: Sang chốt 24/12 không làm. Bản giả chỉ ở `test/support/`.
- Vị trí người dùng: không bật lớp vị trí, không xin quyền.
- Khai Data safety trên Play Console: phiếu phát hành. Phiếu này chỉ ghi danh sách cần khai vào journal.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must), phần ghim và tuyến của AC-LT-35.1, AC-LT-35.3; phụ thuộc E-05 (bản đồ hiển thị Mapbox). NFR-07: không thu analytics, Data safety khai đúng mọi SDK |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:249`), R-05.10 (`:263`) |
| PRD-GD1 | AC-F31.3: dịch vụ bản đồ lỗi thì app báo lỗi, lịch trình vẫn xem được dạng danh sách (nêu lại ở `route-api.md` §1) |
| ADR | ADR-E05 mục 1 (seam duy nhất trong `core`, không quyền vị trí), mục 2 (chỉ token công khai trong app), mục 6 (ghi công) · ADR-E10 (kiểm manifest) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md` "Bố cục" (ghim, tuyến, chọn một nơi) · export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png` · `MASTER.md` §4 `MapView` |
| Contract | `specs/afp-ecosystem/api-contracts/route-api.md` v0.2 §3.1: `polylineEncoding = polyline5`. Phiếu này không gọi endpoint |
| Rule | 02 (stack, không analytics) · 03 luật 4 (một file import package) · 00 §C, §D |
| Consumer của seam | TASK-086, TASK-087 · TASK-107 (tách từ TASK-033; mở rộng `app_map.dart`, `mapbox_app_map.dart`, làm sau phiếu này) · TASK-043. Phiếu 043 phải sửa theo seam này trước khi thi công (§11 A1) |
| Chain | TASK-086: màn và dữ liệu RD-56 · TASK-087: danh sách chặng |

## 3. Yêu cầu chức năng

**FR-T031-1: Kiểm rủi ro trước (làm đầu tiên).** Thêm package và cấu hình Android tối thiểu, chưa viết seam, rồi kiểm ba điểm. Ghi kết quả và số đo vào journal của phiếu.

| Bước | Cách kiểm | Đạt khi | Không đạt |
|---|---|---|---|
| K1 build | `flutter build apk --flavor dev --debug`, `flutter build apk --flavor staging --release`; chạy `check-android.sh` cho `devDebug`, `stagingRelease`. Không đặt `SDK_REGISTRY_TOKEN` | Hai bản build xong, hai lần kiểm đều đạt. Mở manifest gộp của cả hai bản, đọc hết `<uses-permission>` bằng mắt và chép danh sách vào journal: `check-android.sh` dò từng dòng nên bỏ sót quyền có thẻ và tên nằm khác dòng | Dừng, báo Sang kèm lỗi |
| K2 gỡ quyền và telemetry | Bản staging release trên máy thật, có token, đã gỡ quyền. Dùng mã tạm, không commit: gọi thẳng hàm tắt ở `onCreate`, ghi log kết quả callback và `getEventsCollectionState()`, dựng một `MapWidget` trần. Mở app, mở bản đồ, kéo, phóng; đổi Wi-Fi sang dữ liệu di động, bật rồi tắt chế độ máy bay; đọc `adb logcat`. Thử thêm một bản ép lệnh tắt ném lỗi | Callback báo thành công và `getEventsCollectionState()` là `false`; bản ép lỗi vẫn mở app, không sập; bản đồ vẽ được ở cả hai loại mạng, không crash, không có `SecurityException` nhắc `ACCESS_WIFI_STATE` | **Dừng và hỏi lại Sang.** Không tự thêm quyền vào danh sách cho phép (Sang chốt 24/12) |
| K3 dung lượng | So kích thước APK staging release trước và sau khi thêm package, cùng lệnh, cùng commit gốc | Có hai số trong journal và trong báo cáo cho Sang | PRD chưa có ngưỡng nên không tự kết luận; Sang xem số |

Chỉ làm FR-T031-2 trở đi khi K1, K2 đạt.

**FR-T031-2: Ghim package.**
- `pubspec.yaml`: `mapbox_maps_flutter: 3.37.1`, không dùng `^`.
- `android/app/build.gradle.kts`: `implementation("com.mapbox.common:common-ndk27:24.37.1")`. Đây là bản mà SDK 11.37.1 của plugin đang kéo; nâng plugin thì nâng cùng lúc.
- `pubspec.lock`: `mapbox_maps_flutter_mobile` phải là 3.37.1. Plugin chính khai gói này bằng `^3.37.1`, mà chính gói này kéo SDK native, nên ghim ở `pubspec.yaml` là chưa đủ.
- **Mỗi lần nâng Mapbox** (plugin, gói mobile hoặc `common`), ghi thành ghi chú ở dòng `com.mapbox.common` của `docs/tech-stack-deps.md`: hàm tắt telemetry còn tồn tại, còn đúng chữ ký, còn trả trạng thái tắt; chạy lại K1, K2 và phép kiểm bộ đếm ở FR-T031-3. Chưa kiểm thì không nâng.
- `docs/tech-stack-deps.md`: điền pin, license, bảo trì cho `mapbox_maps_flutter` và thêm dòng `com.mapbox.common` (Sang · 24/12/2026). License: plugin BSD-3-Clause; SDK native theo Mapbox Terms of Service. Bảo trì: Mapbox, 3.37.1 phát hành 15/12/2026.
- `.claude/rules/02-tech-stack.md`, bảng "Dịch vụ phía app": thay `<ghim khi scaffold>` ở dòng bản đồ bằng `3.37.1`.

**FR-T031-3: Quyền và telemetry.**
- `AndroidManifest.xml` thêm `ACCESS_WIFI_STATE` với `tools:node="remove"`, theo khuôn ba quyền đang gỡ. Không sửa danh sách cho phép trong `scripts/ci/check-android.sh`.
- Hàm tắt là `TelemetryUtils.setEventsCollectionState(false, callback)` của `com.mapbox.common`. Đây là **API nội bộ**: có `@RestrictTo(LIBRARY_GROUP_PREFIX)`, không có tài liệu, plugin không có API Dart. `getEventsCollectionState()` cũng vậy. Sang chốt dùng (24/12). Hàm Kotlin gọi chúng ghi `@SuppressLint("RestrictedApi")` kèm một dòng nêu lý do.
- `MainActivity` có một hàm `disableMapTelemetry(onDone)`:
  - Bọc `try/catch (Throwable)`, vì thiếu lớp, hàm hay thư viện native ném `Error`, không phải `Exception`.
  - Kết quả về qua callback. Báo `true` chỉ khi callback trả thành công **và** đọc lại `getEventsCollectionState()` là `false`; còn lại báo `false`. Trả lời trên luồng chính, đúng một lần.
- Gọi hàm ở hai chỗ: `onCreate` sau `super.onCreate` (bỏ qua kết quả, app luôn mở tiếp), và khi Dart gọi `disableTelemetry` qua `MethodChannel` `vn.travelconnect.app/map`, đăng ký cạnh kênh `legal` đang có. Gọi lại không gây hại và cho phép thử lại.
- Phía Dart: `mapTelemetryOffProvider` (`FutureProvider<bool>`) trong `app_map.dart` gọi kênh. Lỗi kênh hoặc quá 3 giây thì là `false`. `AppMap` chỉ dựng Mapbox khi giá trị là `true`; `false` thì theo FR-T031-6; đang chờ thì hiện trạng thái đang tải. Lỗi kênh gồm `PlatformException` và `MissingPluginException`. Không thêm file nào ngoài §12.
- SDK tự khởi tạo qua `androidx.startup` mỗi lần mở app, trước `onCreate`, kể cả khi người dùng không mở bản đồ. Lệnh tắt vì vậy chắc chắn chạy trước bản đồ, nhưng không chắc trước mọi việc SDK làm lúc khởi tạo.
- Manifest gộp có thêm `com.mapbox.common.location.LocationUpdatesReceiver` (`exported=false`). App không có quyền vị trí và không bật lớp vị trí; ghi vào journal để người khai Data safety biết, không gỡ ở phiếu này.
- Sự kiện đếm người dùng (turnstile) vẫn gửi; Sang chấp nhận 24/12.
- **Trước khi khai Data safety:** khi telemetry đã tắt, kiểm trên máy thật SDK còn gửi gì tới máy chủ sự kiện của Mapbox (turnstile, bộ đếm tính năng `FeatureTelemetryCounter`). Ghi cách đo và kết quả vào journal; chưa đo được thì ghi "chưa xác nhận", không khai theo suy đoán. Danh sách tạm: turnstile, thông tin thiết bị kèm theo, yêu cầu tải ô bản đồ của vùng đang xem.

**FR-T031-4: Token.**
- App đọc `String.fromEnvironment('MAPBOX_ACCESS_TOKEN')`, truyền cho SDK bằng `MapboxOptions.setAccessToken` trong file seam, chỉ sau khi `mapTelemetryOffProvider` trả `true` và trước khi dựng bản đồ đầu tiên. Chưa có `true` thì không gọi hàm nào của plugin.
- Máy dev: file `config/mapbox.local.json` (`{"MAPBOX_ACCESS_TOKEN": "…"}`), thêm vào `.gitignore`, truyền bằng `--dart-define-from-file` thứ hai. Cập nhật dòng chạy máy thật ở `.claude/rules/05-commands.md`.
- CD staging: secret `MAPBOX_ACCESS_TOKEN` của environment `staging`, đưa vào `env` của bước "Build APK staging release" rồi truyền `--dart-define=MAPBOX_ACCESS_TOKEN="$MAPBOX_ACCESS_TOKEN"`; không viết `${{ secrets… }}` thẳng trong `run`. Thiếu secret thì CD in `::warning::` và vẫn build, vì app chạy được khi thiếu token.
- Không ghi token vào `config/staging.json`, journal, log hay báo lỗi.

**FR-T031-5: Seam `lib/core/map/`.**
- `map_types.dart`, thuần Dart: `MapLatLng`; `MapPin` (`id`, `position`, `label` dạng chữ, `title`, `colorIndex`, `selected`); `MapRoute` (`id`, `points`, `colorIndex`); `MapInsets` (vùng bị che ở trên, dưới); `decodePolyline5(String)` trả `List<MapLatLng>`, chuỗi hỏng ném `FormatException`.
- `app_map.dart`: widget `AppMap(pins, routes, insets, reloadCount, onPinTap, onReady)` và interface `AppMapController`:
  - `fitAll(points, insets)`: đưa mọi điểm vào vùng không bị che; một điểm thì canh giữa; danh sách rỗng thì không làm gì.
  - `isVisible(point, insets)`: điểm có nằm trong vùng không bị che không.
  - `ensureVisible(point, insets)`: lướt tới điểm; hệ thống bật giảm chuyển động thì nhảy thẳng.
- Nạp lại: màn tăng `reloadCount`, hoặc người dùng chạm "Thử lại" ở vùng bản đồ. Chỉ có tác dụng khi đang ở trạng thái lỗi: chạy lại `mapTelemetryOffProvider`, **chờ kết quả mới** (`ref.refresh(….future)`), rồi mới dựng lại `MapWidget` bằng key mới. Không dùng giá trị cũ mà provider còn giữ lúc chạy lại. Trong lúc chờ hiện trạng thái đang tải và bỏ qua lần chạm thêm. Không dùng `loadStyleURI`: plugin 3.37.1 báo hỏng Future với mọi loại lỗi tải, kể cả lỗi một ô.
- Bản dựng bản đồ báo về `AppMap` hai sự kiện: nạp xong kiểu bản đồ; lỗi tải kèm loại (`style` hoặc `other`).
- `mapAccessTokenProvider`, `mapTelemetryOffProvider` và `appMapBuilderProvider`: test thay bằng bản ghi lại lời gọi ở `test/support/`, không dựng SDK.
- `mapbox_app_map.dart`: file duy nhất import `mapbox_maps_flutter`. Vẽ ghim (vòng màu `AppColors.mapDay[colorIndex % độ dài]`, `label` bên trong, `title` cạnh ghim; ghim `selected` to hơn và nằm trên), tuyến nét liền cùng màu, báo chạm ghim. Kéo một ngón, phóng hai ngón dùng cử chỉ của SDK; không cho xoay, nghiêng.
- Logo và nút thông tin Mapbox luôn thấy, dời lên trên phần bị che theo `MapInsets`, vẫn nằm trong bản đồ.

**FR-T031-6: Khi không có bản đồ.** `AppMap` hiện nền `AppColors.surfaceVariant` và dòng "Không tải được bản đồ." trong vùng không bị che; không ném lỗi; widget nằm trên bản đồ vẫn dùng được. Xét token trước: thiếu token thì không gọi kênh tắt telemetry và không có "Thử lại".

| Nguyên nhân | Dựng SDK | "Thử lại" | Tự hồi phục |
|---|---|---|---|
| Token rỗng | Không | Không có nút, vì thử lại không đổi được kết quả | Không |
| Không tắt được telemetry | Không | Có; tắt được thì dựng bản đồ | Không |
| Lỗi loại `STYLE` khi chưa nạp xong kiểu bản đồ | Có, giữ `MapWidget` bên dưới lớp báo lỗi | Có | Có: nhận sự kiện nạp xong thì bỏ lớp báo lỗi, vẽ ghim, tuyến, gọi `onReady` |

- Lỗi `SPRITE`, `SOURCE`, `GLYPHS`, `TILE` không đổi trạng thái, dù đến trước hay sau khi nạp xong.
- Kiểu bản đồ đã nạp xong thì giữ bản đồ, kể cả khi có lỗi `STYLE` đến sau.
- `onReady` gọi đúng một lần cho mỗi lần dựng `MapWidget`.

## 4. Giao diện & Trạng thái

Không có màn mới. Seam phục vụ vùng bản đồ của `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md` (export ở §2). 4 trạng thái của màn (đang tải, rỗng, lỗi, mất mạng) thuộc TASK-086. Trạng thái của riêng vùng bản đồ:

| Trạng thái | Khi nào | Hiển thị |
|---|---|---|
| Đang tải | Đang chờ tắt telemetry, hoặc SDK chưa nạp xong kiểu bản đồ | Nền `surfaceVariant`, chưa có ghim |
| Có bản đồ | `onReady` đã gọi | Bản đồ, ghim, tuyến, logo và nút thông tin |
| Rỗng | Không có ghim, tuyến | Bản đồ nền, không báo lỗi |
| Lỗi, mất mạng, không tắt được telemetry | FR-T031-6 | "Không tải được bản đồ." và nút "Thử lại" (`stateRetry` đang có) |
| Thiếu token | FR-T031-6 | "Không tải được bản đồ.", không có nút |

Trợ năng: vùng chạm ghim ≥48dp; nhãn vùng bản đồ "Bản đồ, kéo để di chuyển". Ghim do SDK vẽ nên trình đọc màn hình không đọc được từng ghim; danh sách thay thế ở TASK-086, 087 (MASTER §9).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi `travel-backend`. App gọi thẳng Mapbox chỉ để hiển thị bản đồ nền (ngoại lệ ADR-E05, rule 09). Không gửi `tripId`, tên nơi hay tài khoản cho Mapbox; Mapbox thấy vùng đang xem qua yêu cầu tải ô.

`decodePolyline5` theo Encoded Polyline Algorithm, độ chính xác 1e-5 (`route-api.md` v0.2 §3.1), thứ tự lat rồi lng.

## 5b. Data model & Migration

n/a: app không tự lưu gì. Bộ nhớ đệm ô bản đồ do SDK quản lý.

## 6. Quy tắc nghiệp vụ & Biên

1. Widget và feature khác không import SDK (rule 03 luật 4).
2. `lib/` không có bản đồ giả, dữ liệu giả.
3. Không bật lớp vị trí, không thêm quyền nào vào manifest gộp.
4. Không ẩn logo, nút thông tin của Mapbox.
5. Không log token, toạ độ.
6. `ensureVisible` do màn gọi khi `isVisible` trả `false`; seam không tự dời camera khi đổi ghim đang chọn.
7. Chuỗi polyline rỗng trả danh sách rỗng.

## 7. Xử lý lỗi

Không có mã lỗi contract vì không gọi backend.

| Điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| Token rỗng | — | Không tải được bản đồ. | — (app một ngôn ngữ `vi`) | FR-T031-6 |
| Không tắt được telemetry | — | Như trên | — | FR-T031-6; không dựng SDK |
| SDK lỗi loại `STYLE` (token sai, mất mạng) | — | Như trên | — | FR-T031-6 |
| SDK lỗi loại khác | — | — | — | Giữ nguyên trạng thái |
| Polyline hỏng | — | — | — | `FormatException`; mapper của TASK-086 bắt và coi là không có tuyến |

## 8. NFR liên quan

- NFR-07 (PRD): không thu analytics. Telemetry tuỳ chọn tắt; turnstile được chấp nhận và phải khai.
- ADR-E10: manifest gộp chỉ còn quyền trong danh sách cho phép.
- Rule 02: minSdk 26 (plugin cần 21), Flutter 3.47.9 (plugin cần 3.44.2 trở lên); coverage ≥70% toàn hệ. `map_types.dart` ≥85%.
- Rule 04: vùng chạm ≥48dp.

## 9. Acceptance Criteria (EARS)

Phần giữ nguyên văn từ bản 22/12:

- AC-9: WHERE không có `MAPBOX_ACCESS_TOKEN` THE SYSTEM SHALL dùng bản đồ thay thế, vẫn hiện ghim, tuyến và tấm dưới, không lỗi.
  - ⚠️ **Type B, Sang duyệt 24/12: thay bằng AC-11.** Nguyên văn giữ để tra, không thi công theo dòng này.
- AC-10: THE SYSTEM SHALL chỉ import `mapbox_maps_flutter` trong `lib/core/map/mapbox_app_map.dart`.

Thêm mới:

- AC-11: WHERE không có `MAPBOX_ACCESS_TOKEN` THE SYSTEM SHALL hiện "Không tải được bản đồ." ở vùng bản đồ, không ném lỗi, và giữ các widget nằm trên bản đồ dùng được.
- AC-12: IF SDK báo lỗi loại `STYLE` trước khi nạp xong kiểu bản đồ THEN THE SYSTEM SHALL hiện "Không tải được bản đồ." và nút "Thử lại"; các loại lỗi khác không đổi trạng thái.
- AC-13: WHEN app khởi động THE SYSTEM SHALL tắt thu thập sự kiện telemetry của Mapbox trước khi dựng bản đồ đầu tiên.
- AC-14: WHEN `check-android.sh` chạy trên `devDebug` hoặc `stagingRelease` THE SYSTEM SHALL đạt mà không thêm quyền vào danh sách cho phép.
- AC-15: WHILE bản đồ đang hiện THE SYSTEM SHALL hiện logo và nút thông tin của Mapbox, không bị phần tử khác của app che.
- AC-16: WHEN kiểu bản đồ nạp xong sau khi đã báo lỗi THE SYSTEM SHALL tự bỏ dòng báo lỗi và hiện bản đồ, ghim, tuyến.
- AC-17: WHEN người dùng chạm "Thử lại" hoặc màn tăng `reloadCount` lúc vùng bản đồ đang lỗi THE SYSTEM SHALL thử tắt telemetry lại rồi dựng lại bản đồ.
- AC-18: IF không tắt được telemetry của Mapbox THEN THE SYSTEM SHALL vẫn mở app, không dựng bản đồ và hiện "Không tải được bản đồ." kèm "Thử lại".

AC-1 → AC-8 của bản 22/12 chuyển nguyên văn: AC-1, 2, 3, 6, 8 sang TASK-086 §9; AC-4, 5, 7 sang TASK-087 §9.

## 10. Test Cases

Cỡ L: `test(TASK-031)` đỏ trước `feat(TASK-031)` (rule 11). FR-T031-1 là bước kiểm cấu hình, chạy trước. Số TC dùng chung cho cả chain.

Giữ nguyên văn:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `decodePolyline5` với chuỗi chuẩn của tài liệu polyline (``_p~iF~ps\|U_ulLnnqC_mqNvxq`@``, ký tự trước `@` là dấu backtick) | Ba điểm (38.5, −120.2), (40.7, −120.95), (43.252, −126.453) | — |
| TC-05 | Kiểm mã nguồn: chỉ một file trong `lib/` chứa `package:mapbox_maps_flutter` | Đúng `lib/core/map/mapbox_app_map.dart` | — |

Thêm mới:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-16 | `decodePolyline5` với chuỗi rỗng · với chuỗi cụt `_p~iF` | `[]` · ném `FormatException` | — |
| TC-17 | Widget: `AppMap` khi `mapAccessTokenProvider` là chuỗi rỗng, có một nút xếp chồng phía trên | Có "Không tải được bản đồ."; không có ngoại lệ; `onReady` không gọi; không có "Thử lại"; nút phía trên chạm được | SP-05 |
| TC-18 | Widget: `AppMap` với bản ghi lời gọi ở `test/support/`, trước khi nạp xong phát lỗi `STYLE` · trước khi nạp xong phát lỗi `TILE`, `SPRITE`, `GLYPHS`, `SOURCE` · sau khi nạp xong phát lỗi `STYLE` | Hiện "Không tải được bản đồ.", "Thử lại" · không hiện dòng báo lỗi · giữ bản đồ | SP-05 |
| TC-19 | Đọc tệp nguồn Android | Manifest có `ACCESS_WIFI_STATE` với `tools:node="remove"`; `MainActivity.kt` có `@SuppressLint("RestrictedApi")`, `TelemetryUtils.setEventsCollectionState(false`, `getEventsCollectionState()`, `catch (_: Throwable)` hoặc `catch (e: Throwable)`, và kênh `vn.travelconnect.app/map`; `build.gradle.kts` ghim `common-ndk27:24.37.1` | — |
| TC-20 | Đọc `pubspec.yaml`, `pubspec.lock`, `config/staging.json`, `.gitignore` | `mapbox_maps_flutter: 3.37.1` không có `^`; trong `pubspec.lock`, `mapbox_maps_flutter` và `mapbox_maps_flutter_mobile` đều là `3.37.1`; `config/staging.json` không có khoá `MAPBOX_ACCESS_TOKEN`; `.gitignore` có `config/mapbox.local.json` | — |
| TC-39 | Widget: phát lỗi `STYLE`, rồi phát nạp xong | Dòng báo lỗi mất; ghim, tuyến được vẽ; `onReady` gọi đúng một lần | SP-05 |
| TC-40 | Widget: đang lỗi `STYLE` → chạm "Thử lại" · đang lỗi → tăng `reloadCount` · đang có bản đồ → tăng `reloadCount` | Bản đồ dựng lại một lần · dựng lại một lần · không dựng lại | — |
| TC-41 | Widget: kênh `vn.travelconnect.app/map` trả `false` · ném `PlatformException` · ném `MissingPluginException` · không trả lời quá 3 giây. Sau mỗi ca: chạm "Thử lại", kênh chưa trả lời, rồi trả `true`. Ca riêng: lần đầu `true`, bản đồ lỗi `STYLE`, chạm "Thử lại", kênh trả `false` | Cả bốn: không dựng bản đồ, có "Không tải được bản đồ.", không có ngoại lệ · chưa trả lời thì chưa dựng, trả `true` thì dựng một lần · ca riêng: không dựng lại, vẫn báo lỗi | — |

**Kiểm trên máy thật (bắt buộc, ghi journal):** K1 → K3; ghim, tuyến, chạm ghim, `fitAll`, `ensureVisible` bằng một màn tạm không commit; logo và nút thông tin thấy được; `TelemetryUtils.getEventsCollectionState()` trả `false` sau khi mở app (log tạm, gỡ trước khi commit); kênh `vn.travelconnect.app/map` trả `true` trước khi bản đồ đầu tiên dựng; bản tạm ép lệnh tắt ném lỗi (không commit) thì vùng bản đồ báo "Không tải được bản đồ.", chưa gọi `setAccessToken`; mở màn lúc mất mạng rồi bật mạng, chạm "Thử lại".

TC-02 → TC-04, TC-06 → TC-15 của bản 22/12 chuyển nguyên văn: TC-02, 03, 04, 06, 07, 08, 11, 13, 14, 15 sang TASK-086 §10; TC-09, 10, 12 sang TASK-087 §10.

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Sang chốt 24/12/2026**
- Tách chain ba phiếu: TASK-031, TASK-086, TASK-087.
- Telemetry: tắt bằng mã Android, ghim thêm `com.mapbox.common`; turnstile vẫn gửi và khai ở Data safety. Sau khi biết hàm tắt là API nội bộ: "Dùng hàm nội bộ — Tắt trước khi bản đồ chạy. Ghim cứng phiên bản, bọc lỗi để app không sập, tắt không được thì không mở bản đồ. Mỗi lần nâng Mapbox phải kiểm lại."
- `ACCESS_WIFI_STATE`: gỡ bằng `tools:node="remove"`; SDK lỗi thì dừng và hỏi lại.
- Token: secret GitHub và file cục bộ không commit. Thiếu token thì báo không tải được bản đồ, tấm dưới vẫn dùng; không có bản đồ thay thế trong `lib/`.

- **Q9, đổi AC/TC cũ (Type B):** duyệt cả bảng. Ở phiếu này là AC-9 → AC-11.

**Còn chờ Sang:** không còn câu hỏi. Còn việc tạo token dưới đây.

**Việc Sang làm: tạo token**
1. Đăng ký hoặc đăng nhập ở `account.mapbox.com`, đọc và chấp nhận Mapbox Terms of Service.
2. Mở trang Access tokens, tạo token mới đặt tên riêng cho app Android. Chỉ để các quyền công khai, không chọn quyền bí mật nào. Token đúng bắt đầu bằng `pk.`.
3. Không đặt giới hạn theo URL: tài liệu Mapbox nói giới hạn này không dùng được với SDK di động.
4. Trên GitHub, repo travel-connect, Settings → Environments → `staging` → thêm secret `MAPBOX_ACCESS_TOKEN`.
5. Trên máy dev, tạo `config/mapbox.local.json` theo mẫu ở FR-T031-4, sau khi `.gitignore` đã có dòng này.
6. Lộ token hoặc thấy lượt dùng lạ: tạo token mới, thay ở hai nơi trên, phát hành lại, rồi xoá token cũ.

Bậc miễn phí theo trang giá Mapbox: 25.000 người dùng hoạt động mỗi tháng. Có đòi thẻ thanh toán khi đăng ký hay không: chưa xác nhận.

**Dữ kiện Mapbox đã đọc 24/12** (trang chính thức, gói 3.37.1 và các AAR đi kèm; chưa build thử)
- Tải SDK không cần token bí mật: AAR 11.37.1 tải ẩn danh trả HTTP 200. K1 xác nhận bằng build.
- AAR thêm `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`; không có quyền vị trí. SDK cũng khai `glEsVersion` 3.0 là bắt buộc, nên Play sẽ ẩn app với máy không hỗ trợ OpenGL ES 3.0.
- Telemetry mặc định bật. Trong mã SDK, turnstile được gửi trước khi xét trạng thái tắt; SDK có riêng trạng thái `TURNSTILE_EVENTS_ONLY`.
- Loại lỗi tải của plugin: `STYLE`, `SPRITE`, `SOURCE`, `GLYPHS`, `TILE`.

**Giả định**
- A1: TASK-033 dựa vào `PlaceholderAppMap` đã viết lại 26/12, phần ghim ở TASK-107. TASK-043 phải sửa trước khi thi công. TASK-043 (§11 Q6) cần seam có đặt camera theo tâm và mức phóng, độ mờ của tuyến, tắt cử chỉ, mà phiếu này không làm; phiếu đó cũng cấm mình sửa `lib/core/map/` và còn dùng dữ liệu giả trong `lib/`.
- A2: `AppColors.mapDay` có 14 màu, MASTER §3 có 7 màu. Seam lặp theo độ dài danh sách trong mã; khớp lại MASTER là việc của phiếu token.
- A3: Nếu Gradle không tìm thấy `com.mapbox.common` cho module `app` (kho Maven do plugin khai), khai kho ở `android/build.gradle.kts`, thêm file này vào §12 (thành 21 file) và báo trong journal.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `docs/tech-stack-deps.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `.claude/rules/05-commands.md` — sửa
- `.gitignore` — sửa
- `.github/workflows/cd-staging.yml` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa
- `android/app/build.gradle.kts` — sửa
- `lib/core/map/map_types.dart` — tạo mới
- `lib/core/map/app_map.dart` — tạo mới
- `lib/core/map/mapbox_app_map.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/core/map/map_types_test.dart` — tạo mới
- `test/core/map/app_map_test.dart` — tạo mới
- `test/support/recording_app_map.dart` — tạo mới
- `test/android/mapbox_config_test.dart` — tạo mới
