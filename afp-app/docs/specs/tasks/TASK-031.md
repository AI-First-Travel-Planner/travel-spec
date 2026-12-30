# TASK-031: RD-56 — Bản đồ chuyến đi và seam bản đồ `lib/core/map/` (Vietmap): phần 1, seam và Vietmap trên Android

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-031-ban-do-chuyen-di (1/4): **TASK-031 seam `lib/core/map/` và Vietmap trên Android** → TASK-086 màn RD-56 đọc staging → TASK-143 làm lại giao diện, chế độ tối → TASK-087 danh sách chặng, nơi không định vị được
**Dependencies**: ADR-E05 "Sửa 26/12/2026 lần 3" (blocks, đã merge PR #153) — nhà cung cấp bản đồ App là Vietmap · Khoá `public tile` của Vietmap (data) — Sang đã tạo 26/12 cho bản thử; cần thêm secret `VIETMAP_TILE_KEY` ở environment `staging` (§11 "Việc Sang làm"); bước kiểm K2 cần khoá trên máy thật, phần còn lại làm được trước
**Parallel**: no — `TASKS_DIR=<thư mục phiếu trên travel-spec 716f0d9> task-collision.sh "Hoàn thiện" TASK-031` (26/12) ra: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (032, 033, 035–039, 041, 043, 044, 051, 052, 086–096, 107) · `pubspec.yaml` (028–030, 034, 035, 037–044, 052, 082) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 044) · `docs/tech-stack-deps.md` (041, 082) · `android/app/src/main/AndroidManifest.xml` (035, 044) · `lib/core/map/app_map.dart`, `lib/core/map/map_types.dart`, `lib/core/map/vietmap_app_map.dart`, `test/core/map/app_map_test.dart`, `test/support/recording_app_map.dart` (107, có dep `blocks` vào phiếu này nên làm sau, không chạy song song). Phiếu 028, 029, 051, 052 đã merge nên không chặn. Không còn đụng `MainActivity.kt` (TASK-041) và `android/app/build.gradle.kts`
**Trạng thái**: Viết lại 26/12 từ bản Mapbox 24/12 sau khi Sang chốt dùng Vietmap (ADR-E05 sửa 26/12/2026 lần 3). Sang duyệt cả bảng Type B ở §11 Q10 và chấp nhận Q11 ngày 26/12. **Chưa chấm `/task-review`** (cần phiên độc lập). Bước K2, K3 cần khoá và máy thật

## 1. Mục đích & Phạm vi

App chưa có bản đồ thật. Phiếu này đưa Vietmap Tilemap vào app một lần cho mọi màn cần bản đồ: RD-56 (TASK-086), ghim vị trí RD-18h (TASK-107), phim RD-15 (TASK-043). Người dùng chưa thấy màn mới nào; kết quả đo được là bản dev và staging build được, vẽ được bản đồ trên máy thật, không thêm quyền, khoá bản đồ không lọt ra logcat bản release.

**Trong phạm vi**
- Kiểm rủi ro của SDK trên máy thật trước khi viết phần còn lại.
- Ghim package; luật R8; gỡ ba quyền SDK tự khai.
- Đường truyền khoá cho máy dev và CD staging.
- Seam `lib/core/map/`: kiểu dữ liệu, giải mã `polyline5`, widget `AppMap`, bộ điều khiển camera, bản Vietmap.
- Tự phát hiện khoá bị từ chối, mất mạng, hết hạn mức, kiểu bản đồ không nạp được (SDK không báo lỗi); trạng thái "Không tải được bản đồ.".

**Ngoài phạm vi**
- Màn RD-56, gọi API, lối vào từ RD-63: TASK-086, TASK-087.
- Bản đồ thay thế trong `lib/`: Sang chốt 24/12 không làm. Bản giả chỉ ở `test/support/`.
- Vị trí người dùng: không bật lớp vị trí, không xin quyền.
- Khai Data safety trên Play Console: phiếu phát hành. Phiếu này chỉ ghi danh sách cần khai vào journal.
- Sửa lời nhắc Mapbox ở TASK-043, 044, 086, 087, 107 và design page: §11 A1 (đã sửa).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must), phần ghim và tuyến của AC-LT-35.1, AC-LT-35.3; phụ thuộc E-05 (bản đồ hiển thị). NFR-07: không thu analytics, Data safety khai đúng mọi SDK |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:247`), R-05.10 (`:261`) |
| PRD-GD1 | AC-F31.3: dịch vụ bản đồ lỗi thì app báo lỗi, lịch trình vẫn xem được dạng danh sách (nêu lại ở `route-api.md` §1) |
| ADR | ADR-E05 mục 1 (seam duy nhất trong `core`, không quyền vị trí, **phần nhà cung cấp thay bởi S19**), **S19 đến S25 của "Sửa 26/12/2026 lần 3"** (Vietmap, khoá, quyền, báo lỗi, hạn mức, ghi công, Data safety) · ADR-E10 (kiểm manifest, khoá theo môi trường) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md` "Bố cục" (ghim, tuyến, chọn một nơi) · export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png` · `MASTER.md` §4 `MapView` |
| Contract | `route-api.md` v0.2 §3.1: `polylineEncoding = polyline5`. Phiếu này không gọi endpoint của Backend |
| Rule | 02 (stack, không analytics) · 03 luật 4 (một file import package) · 04 (không log token) · 00 §C, §D |
| Số đo | `docs/progress/journal/2026-12-26-thu-ban-do-vietmap.md` (nhánh `app/spike/vietmap`, bản thử có nhãn ở `spikes/vietmap`) |
| Consumer của seam | TASK-086, TASK-087 · TASK-107 (ghim vị trí RD-18h; mở rộng `app_map.dart`, `vietmap_app_map.dart`, làm sau phiếu này) · TASK-043. Lời nhắc ở phiếu 043, 107 đã sửa theo seam này (§11 A1) |
| Chain | TASK-086: màn và dữ liệu RD-56 · TASK-087: danh sách chặng |

## 3. Yêu cầu chức năng

**FR-T031-1: Kiểm rủi ro trước (làm đầu tiên).** Thêm package và cấu hình Android tối thiểu, chưa viết seam, rồi kiểm các điểm dưới. Ghi kết quả và số đo vào journal của phiếu.

| Bước | Cách kiểm | Đạt khi | Không đạt |
|---|---|---|---|
| K1 build | `flutter build apk --flavor dev --debug`, `flutter build apk --flavor staging --release`; chạy `check-android.sh` cho `devDebug`, `stagingRelease`. Không đặt khoá bản đồ. Mở manifest gộp của cả hai bản, đọc hết `<uses-permission>` bằng mắt và chép danh sách vào journal: `check-android.sh` dò từng dòng nên bỏ sót quyền có thẻ và tên nằm khác dòng | Hai bản build xong (bản release qua R8 với luật FR-T031-2), hai lần kiểm đều đạt, manifest gộp chỉ còn `INTERNET`, `ACCESS_NETWORK_STATE` và quyền nội bộ của app | Dừng, báo Sang kèm lỗi |
| K2 máy thật | Bản staging release trên **máy Android thật**, khoá `public tile` đúng, một màn tạm không commit dựng `VietmapGL` trần như bản thử. (a) Mở bản đồ, kéo, phóng, hiện đủ ô, logo, nút ghi công. (b) `adb logcat` suốt phiên: **không** có chuỗi `apikey=`. (c) Đặt proxy Wi-Fi tới một proxy ghi tên máy chủ của yêu cầu `CONNECT` (không giải mã); chép danh sách tên máy chủ vào journal. (d) Đổi Wi-Fi sang dữ liệu di động, bật rồi tắt chế độ máy bay lúc bản đồ đang mở và lúc đang nạp. (e) Bản build riêng với khoá sai: mở bản đồ. (f) Đọc số yêu cầu Tilemap trong Console Vietmap trước và sau **một** lần mở bản đồ. (g) Ghi thời gian từ lúc dựng tới khi nạp xong kiểu bản đồ, ít nhất 5 lần, cả Wi-Fi lẫn di động. (h) Xác nhận ô cố định của FR-T031-6 trả 200 với khoá đúng, 401 với khoá sai | (a) đủ. (b) không có `apikey=`. (c) có danh sách máy chủ. (d) không crash, nạp lại được khi có mạng. (e) kiểu nạp xong nhưng ô trả 401; ghi nhận để FR-T031-6 xử lý. (f) có hai con số. (g) có số đo để chốt giờ chờ. (h) đúng | (b) không đạt: dừng, hỏi Sang trước khi đổi cách (§11 A5). Còn lại: dừng và báo Sang |
| K3 dung lượng | So kích thước APK staging release (`--split-per-abi`, arm64-v8a) trước và sau khi thêm package, cùng lệnh, cùng commit gốc | Có hai số trong journal và trong báo cáo cho Sang | PRD chưa có ngưỡng nên không tự kết luận; Sang xem số. Bản thử cho +10.660.143 byte trên app rỗng |

Chỉ làm FR-T031-2 trở đi khi K1, K2 đạt (K3 chỉ báo số).

**FR-T031-2: Ghim package và luật R8.**
- `pubspec.yaml`: `vietmap_flutter_gl: 4.1.3`, không dùng `^`.
- `pubspec.lock` phải có đúng: `vietmap_flutter_gl` 4.1.3 · `vietmap_gl_platform_interface` 1.1.0-pre.2 · `vietmap_flutter_gl_web` 0.0.2-pre.2 (hai gói sau là bản `pre`, bị kéo theo; nâng plugin thì xem lại). Gói kéo theo còn lại: `turf` 0.0.14, `supercluster` 3.2.0, `geotypes`, `kdbush`, `rbush`, `turf_equality`, `turf_pip`, `sweepline_intersections`, `dart_sort_queue`, `benchmark`, `js` 0.7.2.
- `android/app/proguard-rules.pro` (tạo mới): `-dontwarn org.bouncycastle.jsse.**`, `-dontwarn org.conscrypt.**`, `-dontwarn org.openjsse.**`, kèm một dòng chú thích: OkHttp 4.10 đi kèm SDK tham chiếu các thư viện TLS tuỳ chọn mà app không dùng; thiếu luật này R8 báo "Missing classes" và bản release không build được (đã gặp ở bản thử).
- `docs/tech-stack-deps.md`: thay dòng `mapbox_maps_flutter` bằng dòng `vietmap_flutter_gl` (pin, license, bảo trì, Sang · 26/12/2026), thêm dòng cho hai gói `pre` và dòng cho SDK native `com.github.vietmap-company:maps-sdk-android` 4.1.1 (tải từ JitPack khi build). License: plugin và hai gói `pre` BSD-3-Clause; các gói kéo theo MIT, ISC hoặc BSD-3-Clause (theo tag giấy phép trên pub.dev, đọc 26/12/2026); **SDK native chưa đọc được giấy phép** (§11 A4). Bảo trì: Vietmap (`maps.vietmap.vn`), 4.1.3 phát hành 04/12/2026, ba bản từ 08/2026.
- `.claude/rules/02-tech-stack.md`, bảng "Dịch vụ phía app": thay dòng bản đồ bằng `vietmap_flutter_gl` `4.1.3`.
- **Mỗi lần nâng Vietmap** (plugin, hai gói `pre`, SDK native), ghi thành ghi chú ở dòng tương ứng của `docs/tech-stack-deps.md`: manifest gộp vẫn chỉ có quyền cho phép, R8 vẫn build, K2 (b), (c) chạy lại. Chưa kiểm thì không nâng.

**FR-T031-3: Quyền, log và dữ liệu gửi đi.**
- `AndroidManifest.xml` gỡ `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_WIFI_STATE` bằng `tools:node="remove"`, theo khuôn ba quyền đang gỡ. Không sửa danh sách cho phép trong `scripts/ci/check-android.sh`. `VietmapGL` luôn dựng với `myLocationEnabled: false`; không xin quyền vị trí. (Danh sách quyền gỡ, `check-android.sh`: xem AC-25 sửa 28/12/2026 theo ADR-AP-04.)
- Log: `proguard-rules.pro` thêm luật `-assumenosideeffects class android.util.Log` cho `v(...)` và `d(...)`, để URL kèm khoá mà SDK ghi (`Vmgl-HttpRequest`) không ra logcat bản release. Chỉ có tác dụng khi R8 chạy bước tối ưu; K2 (b) là phép thử. Không có tác dụng ⇒ dừng, hỏi Sang (§11 A5), không tự đổi cách.
- Không có API tắt telemetry: hàm bật/tắt của plugin là hàm rỗng và SDK Android không có lớp telemetry theo tên (bản thử, 637 lớp). **Chưa bắt được gói tin**; K2 (c) chỉ cho biết tên máy chủ SDK nối tới, không cho biết nội dung. Ghi vào journal cho người khai Data safety: yêu cầu ô bản đồ của vùng đang xem và địa chỉ IP gửi tới Vietmap; danh sách máy chủ từ K2 (c); chưa xác nhận nội dung thì ghi "chưa xác nhận", không khai theo suy đoán.
- SDK khai OpenGL ES 2.0 bắt buộc (Play lọc máy không hỗ trợ) và `android.hardware.wifi` `required=false`; ghi vào journal.
- Không thêm `MethodChannel`, không sửa `MainActivity.kt`.

**FR-T031-4: Khoá.**
- App đọc `String.fromEnvironment('VIETMAP_TILE_KEY')`. Khoá loại `public tile`, **không** dùng khoá `default` của Backend (ADR-E05 S20).
- Máy dev: file `config/vietmap.local.json` (`{"VIETMAP_TILE_KEY": "…"}`), thêm vào `.gitignore`, truyền bằng `--dart-define-from-file` thứ hai. Cập nhật dòng chạy máy thật ở `.claude/rules/05-commands.md`.
- CD staging: secret `VIETMAP_TILE_KEY` của environment `staging`, đưa vào `env` của bước "Build APK staging release" rồi truyền `--dart-define=VIETMAP_TILE_KEY="$VIETMAP_TILE_KEY"`; không viết `${{ secrets… }}` thẳng trong `run`. Thiếu secret thì CD in `::warning::` và vẫn build, vì app chạy được khi thiếu khoá.
- Khoá chỉ dùng ở hai nơi trong file seam: URL kiểu bản đồ và yêu cầu kiểm khoá (FR-T031-6). Không ghi khoá vào `config/staging.json`, journal, log hay báo lỗi.

**FR-T031-5: Seam `lib/core/map/`.**
- `map_types.dart`, thuần Dart: `MapLatLng`; `MapPin` (`id`, `position`, `label` dạng chữ, `title`, `colorIndex`, `selected`); `MapRoute` (`id`, `points`, `colorIndex`); `MapInsets` (vùng bị che ở trên, dưới); `decodePolyline5(String)` trả `List<MapLatLng>`, chuỗi hỏng ném `FormatException`.
- `app_map.dart`: widget `AppMap(pins, routes, insets, reloadCount, onPinTap, onReady)` và interface `AppMapController`:
  - `fitAll(points, insets)`: đưa mọi điểm vào vùng không bị che; một điểm thì canh giữa; danh sách rỗng thì không làm gì.
  - `isVisible(point, insets)`: điểm có nằm trong vùng không bị che không.
  - `ensureVisible(point, insets)`: lướt tới điểm; hệ thống bật giảm chuyển động thì nhảy thẳng.
- `MapPinMarker` (widget công khai trong `app_map.dart`, để test không cần SDK): ghim tròn đánh số, vùng chạm ≥48dp, `Semantics` nhãn "Điểm {label}, {title}", nút chạm gọi `onPinTap`.
- Nạp lại: màn tăng `reloadCount`, hoặc người dùng chạm "Thử lại". Chỉ có tác dụng khi đang ở trạng thái lỗi có thể thử lại: chạy lại kiểm khoá (FR-T031-6), **chờ kết quả mới**, rồi mới dựng lại `VietmapGL` bằng key mới. Không dùng kết quả cũ mà provider còn giữ lúc chạy lại. Trong lúc chờ hiện trạng thái đang tải và bỏ qua lần chạm thêm.
- `mapKeyProvider`, `mapKeyProbeProvider` và `appMapBuilderProvider`: test thay bằng bản ghi lại lời gọi ở `test/support/`, không dựng SDK.
- `vietmap_app_map.dart`: file duy nhất import `vietmap_flutter_gl`. Dựng `VietmapGL` trong một `Stack` cùng `MarkerLayer` (bắt buộc `trackCameraPosition: true`); ghim là `MapPinMarker` với vòng màu `AppColors.mapDay[colorIndex % độ dài]`, ghim `selected` to hơn và nằm trên; tuyến vẽ bằng `addPolyline` nét liền cùng màu ngày. Kéo một ngón, phóng hai ngón dùng cử chỉ của SDK; `rotateGesturesEnabled: false`, `tiltGesturesEnabled: false`.
- Logo và nút ghi công của Vietmap luôn thấy, dời lên trên phần bị che theo `MapInsets` (`logoViewMargins`, `attributionButtonMargins`), vẫn nằm trong bản đồ.
- `onStyleLoadedCallback` có thể chạy nhiều lần (Vietmap sửa lỗi liên quan ở 4.1.2, và SDK nạp lại kiểu bản đồ sau khi mất mạng): `onReady` chỉ chạy đúng một lần cho mỗi lần dựng `VietmapGL`. Plugin dựng lại bộ quản lý tuyến mỗi lần nạp kiểu bản đồ nên tuyến cũ mất theo: lần nạp sau lần đầu đặt lại danh sách tuyến đã vẽ rồi vẽ lại tuyến (Sang chốt 26/12/2026, theo review TASK-031 M3); ghim là widget Flutter nên không cần vẽ lại.
- Ghim, tuyến đổi theo props: lần đổi sau khi đã sẵn sàng xoá cái cũ rồi vẽ lại.

**FR-T031-6: Phát hiện lỗi và khi không có bản đồ.** SDK Vietmap không báo lỗi tải: khoá sai thì `style.json` vẫn trả 200, ô bản đồ trả 401, SDK vẫn báo "nạp xong" và ghim, tuyến hiện trên nền trống (bản thử). Vì vậy app tự kiểm.
- `map_probe.dart`, thuần Dart, không import SDK, dùng `dart:io` `HttpClient`, **không** dùng client `dio` của app (client đó gắn `Authorization` của người dùng, không được gửi cho Vietmap). `MapKeyProbe.check(key)`: (1) tải `style.json` (quá 5 giây là lỗi); lấy mẫu URL ô từ nguồn vector đầu tiên có `tiles`; (2) thay `{z}/{x}/{y}` bằng ô cố định `5/25/14` và tải (quá 5 giây là lỗi). Kết quả: `ok` · `keyRejected` (ô trả 401 hoặc 403) · `unavailable` (không có mạng, quá giờ, 404, 429, 5xx, kiểu bản đồ hỏng hoặc không có `tiles`). Không ghi URL hay khoá vào log, báo lỗi, ngoại lệ.
- Kết quả `ok` giữ trong cả phiên; kết quả khác không giữ. Mỗi phiên tốn tối đa hai yêu cầu cho việc kiểm (ADR-E05 S23).
- Giờ chờ nạp kiểu bản đồ: sau khi dựng `VietmapGL`, quá **15 giây** chưa có `onStyleLoadedCallback` là lỗi có thể thử lại. Giá trị 15 giây chốt theo số đo K2 (g): phải lớn hơn mọi lần đo; nếu lần đo nào vượt 10 giây thì báo Sang trước khi chốt.

| Nguyên nhân | Dựng SDK | "Thử lại" | Tự hồi phục |
|---|---|---|---|
| Khoá rỗng | Không, không gọi mạng | Không có nút, vì thử lại không đổi được kết quả | Không |
| `keyRejected` (401, 403) | Không | Không có nút, khoá đóng trong bản build | Không |
| `unavailable` | Không | Có | Không |
| Quá giờ chờ nạp kiểu bản đồ | Có, giữ `VietmapGL` bên dưới lớp báo lỗi | Có | Có: nhận `onStyleLoadedCallback` thì bỏ lớp báo lỗi, vẽ ghim, tuyến, gọi `onReady` |

- Kiểu bản đồ đã nạp xong thì giữ bản đồ. Ô bản đồ lỗi **sau** khi nạp xong (khoá bị thu hồi, hết hạn mức giữa phiên, mất mạng) SDK không báo nên app không phát hiện; bản đồ có thể trống từng phần. Đã nêu ở §11 Q11.
- `onReady` gọi đúng một lần cho mỗi lần dựng `VietmapGL`.
- `AppMap` hiện nền `AppColors.surfaceVariant` và dòng "Không tải được bản đồ." trong vùng không bị che; không ném lỗi; widget nằm trên bản đồ vẫn dùng được.

## 4. Giao diện & Trạng thái

Không có màn mới. Seam phục vụ vùng bản đồ của `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md` (export ở §2). 4 trạng thái của màn (đang tải, rỗng, lỗi, mất mạng) thuộc TASK-086. Trạng thái của riêng vùng bản đồ:

| Trạng thái | Khi nào | Hiển thị |
|---|---|---|
| Đang tải | Đang chờ kiểm khoá, hoặc SDK chưa nạp xong kiểu bản đồ | Nền `surfaceVariant`, chưa có ghim |
| Có bản đồ | `onReady` đã gọi | Bản đồ, ghim, tuyến, logo và nút ghi công |
| Rỗng | Không có ghim, tuyến | Bản đồ nền, không báo lỗi |
| Lỗi, mất mạng, hết hạn mức, quá giờ chờ | FR-T031-6 | "Không tải được bản đồ." và nút "Thử lại" (`stateRetry` đang có) |
| Thiếu khoá, khoá bị từ chối | FR-T031-6 | "Không tải được bản đồ.", không có nút |

Trợ năng: vùng chạm ghim ≥48dp; nhãn vùng bản đồ "Bản đồ, kéo để di chuyển". Ghim là widget Flutter (`MapPinMarker`) nên trình đọc màn hình đọc được từng ghim; danh sách thay thế vẫn ở TASK-086, 087 (MASTER §9).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi `travel-backend`. App gọi thẳng Vietmap chỉ để hiển thị bản đồ nền (ngoại lệ ADR-E05, rule 09), hai loại yêu cầu: kiểu bản đồ và ô bản đồ do SDK tải, và hai yêu cầu kiểm khoá của FR-T031-6. Không gửi `tripId`, tên nơi hay tài khoản cho Vietmap; Vietmap thấy vùng đang xem qua yêu cầu tải ô và địa chỉ IP.

Địa chỉ (hằng số trong file seam): kiểu bản đồ `https://maps.vietmap.vn/maps/styles/tm/style.json?apikey={VIETMAP_TILE_KEY}`.

`decodePolyline5` theo Encoded Polyline Algorithm, độ chính xác 1e-5 (`route-api.md` v0.2 §3.1), thứ tự lat rồi lng.

## 5b. Data model & Migration

n/a: app không tự lưu gì. Bộ nhớ đệm ô bản đồ do SDK quản lý.

## 6. Quy tắc nghiệp vụ & Biên

1. Widget và feature khác không import SDK (rule 03 luật 4).
2. `lib/` không có bản đồ giả, dữ liệu giả.
3. Không bật lớp vị trí, không thêm quyền nào vào manifest gộp.
4. Không ẩn logo, nút ghi công của Vietmap.
5. Không log khoá, toạ độ.
6. `ensureVisible` do màn gọi khi `isVisible` trả `false`; seam không tự dời camera khi đổi ghim đang chọn.
7. Chuỗi polyline rỗng trả danh sách rỗng.
8. Khoá `default` của Backend không bao giờ có trong app.

## 7. Xử lý lỗi

Không có mã lỗi contract vì không gọi backend.

| Điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| Khoá rỗng | — | Không tải được bản đồ. | — (app một ngôn ngữ `vi`) | FR-T031-6, không nút |
| Ô bản đồ trả 401, 403 | 401, 403 | Như trên | — | FR-T031-6, không nút, không dựng SDK |
| Không có mạng, quá giờ, 404, 429, 5xx, kiểu bản đồ hỏng | — | Như trên | — | FR-T031-6, có "Thử lại", không dựng SDK |
| Quá 15 giây chưa nạp xong kiểu bản đồ | — | Như trên | — | FR-T031-6, có "Thử lại", giữ SDK bên dưới |
| Polyline hỏng | — | — | — | `FormatException`; mapper của TASK-086 bắt và coi là không có tuyến |

## 8. NFR liên quan

- NFR-07 (PRD): không thu analytics. SDK Vietmap không có API telemetry; nội dung gói tin chưa xác nhận, phải ghi "chưa xác nhận" khi khai.
- ADR-E10: manifest gộp chỉ còn quyền trong danh sách cho phép.
- Rule 02: minSdk 26 (SDK cần 24), Flutter 3.47.9 (plugin cần 3.10 trở lên); coverage ≥70% toàn hệ. `map_types.dart` và `map_probe.dart` ≥85%.
- Rule 04: vùng chạm ≥48dp; không log khoá.
- Máy cũ: OpenGL ES 2.0 (nới hơn bản Mapbox 3.0). Thư viện native của SDK căn trang 16 KB (đo ở bản thử).

## 9. Acceptance Criteria (EARS)

Phần giữ nguyên văn từ bản 22/12 và 24/12:

- AC-9: WHERE không có `MAPBOX_ACCESS_TOKEN` THE SYSTEM SHALL dùng bản đồ thay thế, vẫn hiện ghim, tuyến và tấm dưới, không lỗi.
  - ⚠️ **Type B, Sang duyệt 24/12: thay bằng AC-11.** Nguyên văn giữ để tra, không thi công theo dòng này.
- AC-10: THE SYSTEM SHALL chỉ import `mapbox_maps_flutter` trong `lib/core/map/mapbox_app_map.dart`.
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-19.** Nguyên văn giữ để tra.
- AC-11: WHERE không có `MAPBOX_ACCESS_TOKEN` THE SYSTEM SHALL hiện "Không tải được bản đồ." ở vùng bản đồ, không ném lỗi, và giữ các widget nằm trên bản đồ dùng được.
  - ⚠️ **Type B, Sang duyệt 26/12:** chỉ đổi tên biến thành `VIETMAP_TILE_KEY`; hành vi giữ nguyên. Thi công theo AC-11 với tên biến mới.
- AC-12: IF SDK báo lỗi loại `STYLE` trước khi nạp xong kiểu bản đồ THEN THE SYSTEM SHALL hiện "Không tải được bản đồ." và nút "Thử lại"; các loại lỗi khác không đổi trạng thái.
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-20, AC-21** (SDK Vietmap không báo lỗi). Nguyên văn giữ để tra.
- AC-13: WHEN app khởi động THE SYSTEM SHALL tắt thu thập sự kiện telemetry của Mapbox trước khi dựng bản đồ đầu tiên.
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-22.** Nguyên văn giữ để tra.
- AC-14: WHEN `check-android.sh` chạy trên `devDebug` hoặc `stagingRelease` THE SYSTEM SHALL đạt mà không thêm quyền vào danh sách cho phép.
- AC-15: WHILE bản đồ đang hiện THE SYSTEM SHALL hiện logo và nút thông tin của Mapbox, không bị phần tử khác của app che.
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-23.** Nguyên văn giữ để tra.
- AC-16: WHEN kiểu bản đồ nạp xong sau khi đã báo lỗi THE SYSTEM SHALL tự bỏ dòng báo lỗi và hiện bản đồ, ghim, tuyến.
- AC-17: WHEN người dùng chạm "Thử lại" hoặc màn tăng `reloadCount` lúc vùng bản đồ đang lỗi THE SYSTEM SHALL thử tắt telemetry lại rồi dựng lại bản đồ.
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-24.** Nguyên văn giữ để tra.
- AC-18: IF không tắt được telemetry của Mapbox THEN THE SYSTEM SHALL vẫn mở app, không dựng bản đồ và hiện "Không tải được bản đồ." kèm "Thử lại".
  - ⚠️ **Type B, Sang duyệt 26/12: thay bằng AC-21.** Nguyên văn giữ để tra.

Thêm mới (26/12):

- AC-19: THE SYSTEM SHALL chỉ import `package:vietmap_flutter_gl` trong `lib/core/map/vietmap_app_map.dart`.
- AC-20: IF Vietmap từ chối khoá bản đồ (ô trả 401 hoặc 403) THEN THE SYSTEM SHALL không dựng bản đồ và hiện "Không tải được bản đồ." không kèm "Thử lại".
- AC-21: IF kiểm khoá gặp lỗi mạng, quá giờ, 404, 429, 5xx, hoặc kiểu bản đồ chưa nạp xong sau 15 giây THEN THE SYSTEM SHALL hiện "Không tải được bản đồ." kèm "Thử lại"; WHEN kiểm khoá lỗi THE SYSTEM SHALL không dựng bản đồ.
- AC-22: WHILE app chạy bản release THE SYSTEM SHALL không ghi khoá bản đồ vào logcat.
- AC-23: WHILE bản đồ đang hiện THE SYSTEM SHALL hiện logo Vietmap và nút ghi công, không bị phần tử khác của app che.
- AC-24: WHEN người dùng chạm "Thử lại" hoặc màn tăng `reloadCount` lúc vùng bản đồ đang lỗi có thể thử lại THE SYSTEM SHALL kiểm khoá lại, chờ kết quả mới rồi mới dựng lại bản đồ.
- AC-25: THE SYSTEM SHALL gỡ `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` và `ACCESS_WIFI_STATE` khỏi manifest gộp và không bật lớp vị trí của bản đồ.
  - **Sửa 28/12/2026 theo ADR-AP-04 (Sang duyệt, `architecture.md` §6):** phiếu đầu tiên dùng vị trí bỏ `ACCESS_COARSE_LOCATION` khỏi danh sách gỡ (RD-60 hoặc TASK-035); TASK-035 bỏ `ACCESS_FINE_LOCATION` (sửa 30/12/2026: TASK-191 hoặc TASK-035, phiếu nào làm trước thì bỏ). Vẫn gỡ `ACCESS_WIFI_STATE`, vẫn không bật lớp vị trí của bản đồ. Phiếu nào bỏ quyền nào thì sửa TC-49 (`test/android/vietmap_config_test.dart`) bỏ đúng quyền đó khỏi danh sách kiểm.

AC-1 → AC-8 của bản 22/12 chuyển nguyên văn: AC-1, 2, 3, 6, 8 sang TASK-086 §9; AC-4, 5, 7 sang TASK-087 §9.

## 10. Test Cases

Cỡ L: `test(TASK-031)` đỏ trước `feat(TASK-031)` (rule 11). FR-T031-1 là bước kiểm cấu hình, chạy trước. Số TC dùng chung cho cả chain; phiếu này dùng TC-46 → TC-54 cho phần thay mới.

Giữ nguyên văn:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `decodePolyline5` với chuỗi chuẩn của tài liệu polyline (``_p~iF~ps\|U_ulLnnqC_mqNvxq`@``, ký tự trước `@` là dấu backtick) | Ba điểm (38.5, −120.2), (40.7, −120.95), (43.252, −126.453) | — |
| TC-16 | `decodePolyline5` với chuỗi rỗng · với chuỗi cụt `_p~iF` | `[]` · ném `FormatException` | — |

Đổi (Type B, Sang duyệt 26/12; nguyên văn cũ ở `TASK-031.md` trên `travel-spec` `716f0d9`, tóm tắt ở bảng §11 Q10):

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-17 (đổi tên provider, kỳ vọng giữ nguyên) | Widget: `AppMap` khi `mapKeyProvider` là chuỗi rỗng, có một nút xếp chồng phía trên | Có "Không tải được bản đồ."; không có ngoại lệ; `onReady` không gọi; không có "Thử lại"; nút phía trên chạm được | SP-05 |
| TC-46 (thay TC-05) | Kiểm mã nguồn: chỉ một file trong `lib/` chứa `package:vietmap_flutter_gl` · không file nào trong `lib/` chứa `mapbox` (không phân biệt hoa thường) | Đúng `lib/core/map/vietmap_app_map.dart` · không có | — |
| TC-47 (thay TC-18) | Widget: `AppMap` với bản ghi lời gọi ở `test/support/`, kiểm khoá trả `keyRejected` · trả `unavailable` · trả `ok` rồi quá 15 giây chưa có tín hiệu nạp xong · trả `ok` rồi có tín hiệu nạp xong | Lỗi, **không** có "Thử lại", chưa dựng SDK · lỗi, có "Thử lại", chưa dựng SDK · lỗi, có "Thử lại", SDK vẫn giữ bên dưới · hiện bản đồ, không dòng báo lỗi | SP-05 |
| TC-48 (mới) | `MapKeyProbe` với máy chủ giả trong test (`HttpServer` cục bộ): kiểu bản đồ có `tiles` · ô trả 200 · 401 · 403 · 404 · 429 · 500 · kiểu bản đồ không có `tiles` · kiểu bản đồ không phải JSON · kết nối bị ngắt · ô không trả lời quá 5 giây | `ok` · `keyRejected` · `keyRejected` · `unavailable` ×7; URL ô yêu cầu có đúng `5/25/14` thay `{z}/{x}/{y}`; không có chuỗi khoá trong thông báo ngoại lệ hay log | — |
| TC-49 (thay TC-19) | Đọc tệp nguồn Android | Manifest có `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_WIFI_STATE` cùng `tools:node="remove"`; `proguard-rules.pro` có ba dòng `-dontwarn` (`org.bouncycastle.jsse`, `org.conscrypt`, `org.openjsse`) và luật `-assumenosideeffects class android.util.Log` cho `v`, `d`; `MainActivity.kt` không có `vn.travelconnect.app/map`; `build.gradle.kts` không có `com.mapbox` (danh sách quyền gỡ đổi theo AC-25 sửa 28/12, ADR-AP-04) | — |
| TC-50 (thay TC-20) | Đọc `pubspec.yaml`, `pubspec.lock`, `config/staging.json`, `.gitignore` | `vietmap_flutter_gl: 4.1.3` không có `^`; trong `pubspec.lock`: `vietmap_flutter_gl` 4.1.3, `vietmap_gl_platform_interface` 1.1.0-pre.2, `vietmap_flutter_gl_web` 0.0.2-pre.2; không còn `mapbox_maps_flutter`; `config/staging.json` không có khoá `VIETMAP_TILE_KEY`; `.gitignore` có `config/vietmap.local.json` | — |
| TC-51 (thay TC-39) | Widget: kiểm khoá `ok`, quá 15 giây báo lỗi, rồi có tín hiệu nạp xong | Dòng báo lỗi mất; ghim, tuyến được vẽ; `onReady` gọi đúng một lần, kể cả khi tín hiệu nạp xong đến hai lần | SP-05 |
| TC-52 (thay TC-40) | Widget: đang lỗi quá giờ → chạm "Thử lại" · đang lỗi → tăng `reloadCount` · đang có bản đồ → tăng `reloadCount` | Bản đồ dựng lại một lần · dựng lại một lần · không dựng lại | — |
| TC-53 (thay TC-41) | Widget: kiểm khoá trả `unavailable` · ném ngoại lệ · không trả lời quá 10 giây. Sau mỗi ca: chạm "Thử lại", kiểm khoá chưa trả lời, rồi trả `ok`. Ca riêng: lần đầu `ok`, quá giờ chờ nạp, chạm "Thử lại", kiểm khoá trả `keyRejected` | Cả ba: không dựng bản đồ, có "Không tải được bản đồ.", không có ngoại lệ · chưa trả lời thì chưa dựng, trả `ok` thì dựng một lần · ca riêng: không dựng lại, lỗi không có nút "Thử lại" | — |
| TC-54 (mới) | Widget: `MapPinMarker` có `label` "1", `title` "Hồ Gươm"; chạm; kích thước | Vùng chạm ≥48×48 dp; `Semantics` nhãn chứa "Điểm 1" và "Hồ Gươm"; chạm gọi `onPinTap` một lần với đúng `id` | SP-05 |

**Kiểm trên máy thật (bắt buộc, ghi journal):** K1 → K3 theo FR-T031-1; ghim, tuyến, chạm ghim, `fitAll`, `ensureVisible` bằng một màn tạm không commit; logo và nút ghi công thấy được; AC-22 (logcat bản release không có `apikey=`); bản build khoá sai báo "Không tải được bản đồ." không nút; mở màn lúc mất mạng rồi bật mạng, chạm "Thử lại".

TC-02 → TC-04, TC-06 → TC-15 của bản 22/12 chuyển nguyên văn: TC-02, 03, 04, 06, 07, 08, 11, 13, 14, 15 sang TASK-086 §10; TC-09, 10, 12 sang TASK-087 §10.

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Sang chốt 24/12/2026 (còn hiệu lực)**
- Tách chain ba phiếu: TASK-031, TASK-086, TASK-087.
- Không có bản đồ thay thế trong `lib/`; thiếu khoá thì báo không tải được bản đồ, tấm dưới vẫn dùng.
- Q9, đổi AC/TC cũ (Type B): duyệt cả bảng. Ở phiếu này là AC-9 → AC-11.

**Sang chốt 26/12/2026**
- "dung vietmap" → App hiển thị bản đồ bằng Vietmap thay Mapbox; ADR-E05 sửa lần 3 (PR #153 đã merge) và DECISIONS 26/12. Các chốt 24/12 về telemetry Mapbox, `ACCESS_WIFI_STATE` của Mapbox và API nội bộ `TelemetryUtils` hết đối tượng; ý chính còn lại (không thêm quyền, thiếu khoá thì báo lỗi) đã đưa sang FR-T031-3, FR-T031-6.
- "Duyệt cả bảng" (Q10, Type B) → áp bảng đổi AC/TC của §11 Q10, kèm TASK-107 TC-34; treo hard rule #3 cho đúng các dòng trong bảng. "Chấp nhận" (Q11) → không phát hiện lỗi tải giữa phiên, danh sách là đường lui. Sang yêu cầu gộp phần sửa Mapbox ở phiếu khác vào cùng PR.
- "Vẽ lại ở các lần nạp sau" (review M3, 26/12) → sửa FR-T031-5: lần nạp kiểu bản đồ sau lần đầu vẽ lại tuyến, `onReady` vẫn một lần; AC và TC không đổi (TC-51 vẫn kỳ vọng `onReady` một lần).

**Còn mở**
- **Q10, đổi AC/TC cũ (Type B, treo #3 theo `00-authority` §A): Sang duyệt cả bảng dưới đây ngày 26/12.** Giá trị kỳ vọng cũ không bị sửa cho khớp mã: mỗi mục thay đều có dòng thay thế kèm lý do.

| Mục | Bản cũ 24/12 (AC giữ nguyên văn ở §9; TC tóm tắt, nguyên văn ở `travel-spec` `716f0d9`) | Đổi thành | Vì sao |
|---|---|---|---|
| AC-10 | chỉ import `mapbox_maps_flutter` trong `mapbox_app_map.dart` | AC-19: `vietmap_flutter_gl` trong `vietmap_app_map.dart` | Đổi nhà cung cấp |
| AC-11 | WHERE không có `MAPBOX_ACCESS_TOKEN` … | Giữ hành vi, đổi tên biến `VIETMAP_TILE_KEY` | Đổi tên biến |
| AC-12 | SDK báo lỗi `STYLE` trước khi nạp xong → lỗi + "Thử lại"; loại khác không đổi | AC-20, AC-21: kiểm khoá, giờ chờ 15 giây | SDK Vietmap không có callback lỗi |
| AC-13 | tắt telemetry Mapbox trước bản đồ đầu tiên | AC-22: khoá không ra logcat bản release | Không có telemetry API để tắt; rủi ro còn lại là SDK ghi URL kèm khoá |
| AC-15 | logo và nút thông tin của Mapbox | AC-23: logo Vietmap và nút ghi công | Đổi nhà cung cấp |
| AC-17 | thử lại: tắt telemetry lại rồi dựng lại | AC-24: kiểm khoá lại rồi dựng lại | Không còn telemetry |
| AC-18 | không tắt được telemetry → lỗi + "Thử lại" | AC-21 (nhập chung) | Không còn telemetry |
| (mới) | — | AC-25: gỡ ba quyền SDK khai (FINE, COARSE đổi theo AC-25 sửa 28/12, ADR-AP-04) | Vietmap khai ba quyền (FINE, COARSE, WIFI), Mapbox chỉ WIFI |
| TC-17 | `AppMap` khi `mapAccessTokenProvider` là chuỗi rỗng; kỳ vọng như cũ | Cùng kỳ vọng, provider đổi tên `mapKeyProvider` | Đổi tên provider |
| TC-05 | một file chứa `package:mapbox_maps_flutter` là `mapbox_app_map.dart` | TC-46 | Đổi nhà cung cấp |
| TC-18 | SDK phát `STYLE` / `TILE`, `SPRITE`, `GLYPHS`, `SOURCE` trước và sau nạp xong | TC-47, TC-48 | Không có loại lỗi của SDK |
| TC-19 | đọc `MainActivity.kt`, kênh `vn.travelconnect.app/map`, `common-ndk27:24.37.1` | TC-49 | Không có mã Android riêng |
| TC-20 | `mapbox_maps_flutter: 3.37.1`, `mapbox_maps_flutter_mobile` 3.37.1, `.gitignore` `config/mapbox.local.json` | TC-50 | Đổi gói, tên file khoá |
| TC-39 | phát `STYLE` rồi nạp xong → mất dòng lỗi, vẽ, `onReady` một lần | TC-51 (thêm: tín hiệu nạp xong đến hai lần) | Lỗi do quá giờ chờ, không do SDK báo |
| TC-40 | thử lại / `reloadCount` | TC-52 | Cùng giá trị, đổi tên điều kiện |
| TC-41 | kênh `vn.travelconnect.app/map` trả `false`/ném lỗi/quá 3 giây | TC-53 (kiểm khoá thay kênh) | Không còn kênh Android |
| TASK-107 TC-34 | "ghim, nút chân, logo Mapbox không đè nhau" | "… logo Vietmap …" | Đổi nhà cung cấp; kỳ vọng khác giữ nguyên |

- **Q11, giới hạn đã biết, Sang chấp nhận ngày 26/12:** SDK không báo lỗi tải, nên app chỉ phát hiện lỗi **trước** khi dựng bản đồ và quá giờ nạp kiểu. Khoá bị thu hồi, hết hạn mức hay mất mạng **giữa** phiên: bản đồ trống từng phần, không có dòng báo lỗi. Đề xuất: chấp nhận cho GĐ hiện tại, danh sách ở TASK-086, 087 là đường lui (AC-F31.3). Đường khác: kiểm khoá lại theo chu kỳ, tốn thêm yêu cầu của hạn mức.
- **OQ-VM1 (ADR-E05, S23): hạn mức Tilemap của tài khoản Trial.** K2 (f) đo số yêu cầu một lần mở bản đồ; Sang xem bảng "Per-API Limits" trong Console. Chưa có số thì chưa bật cho người thử.
- **OQ-VM2, OQ-VM3, OQ-VM4:** hạn chế khoá theo ứng dụng, ghi công ngoài logo, nội dung gói tin của SDK. Ghi ở ADR-E05; không chặn thi công, chặn khai Data safety.

**Việc Sang làm**
1. Console Vietmap → bảng "Per-API Limits" của Tilemap: chép giới hạn mỗi ngày, mỗi phút vào PR hoặc journal (OQ-VM1).
2. Staging: GitHub → Settings → Environments → `staging` → secret `VIETMAP_TILE_KEY` (khoá `public tile`; dùng khoá riêng cho `staging` nếu Console cho tạo thêm, nếu không thì ghi lại là dùng chung). Chạy `gh secret set VIETMAP_TILE_KEY --env staging` rồi dán khi được hỏi; không dán khoá vào chat.
3. Máy dev: `config/vietmap.local.json` theo mẫu ở FR-T031-4, sau khi `.gitignore` đã có dòng này.
4. Lộ khoá hoặc thấy lượt dùng lạ: tạo khoá mới ở Console, thay ở hai nơi trên, phát hành lại, rồi xoá khoá cũ.
5. Một máy Android thật cắm USB, bật gỡ lỗi USB, có Wi-Fi và dữ liệu di động (K2). Bản thử chỉ chạy được trên giả lập, giả lập bị treo ở máy này.

**Dữ kiện đã đo ở bản thử 26/12** (giả lập Android 16 x86_64, khoá thật; app rỗng; chưa chạy trên máy thật)
- Thêm 10.660.143 byte vào APK arm64 release (15.058.932 → 25.719.075), cùng điều kiện đo chưa có với Mapbox.
- Manifest gộp sau khi gỡ ba quyền: chỉ `INTERNET`, `ACCESS_NETWORK_STATE`, quyền nội bộ của app.
- Bản release cần ba luật `-dontwarn` mới build.
- Khoá sai: `style.json` 200, ô 401, SDK vẫn báo nạp xong. Khoá đúng: 12 ô trả 200, kiểu bản đồ nạp xong sau 13,8 giây trên giả lập quá tải (không dùng để chọn giờ chờ).
- SDK in URL kèm khoá ra logcat bản release.
- Thư viện native căn trang 16 KB.

**Giả định**
- A1: Lời nhắc Mapbox ở các phiếu và tài liệu khác **đã sửa trong cùng PR này**: TASK-043 (§Dependencies, §11 "Rủi ro package", ghi chú ảnh máy thật), TASK-044 (§11 Q2), TASK-086 (chain, "Kiểm trên máy thật", bảng trạng thái), TASK-087 (chain), TASK-107 (§4, §7, §12, AC không đổi), `_MASTER-PLAN.md`, `afp-backend/docs/specs/architecture.md`, `afp-design/app/MASTER.md` §12, `afp-design/app/pages/rd-02-ban-do-kham-pha.md`, ADR-E01 (hai con trỏ), ADR-E10 (một con trỏ). Chỉ đổi tên nhà cung cấp, tên file, tên khoá; giá trị AC/TC không đổi, trừ một chữ ở TASK-107 TC-34 (dòng cuối bảng Q10). **Chưa sửa (kho khác):** `docs/rd-spec/PRD.md` (E-05) và `docs/rd-spec/TECH-ARCHITECTURE.md` ở `travel-connect`, đi PR riêng. TASK-043, 107 cần thêm ở seam việc đặt camera theo tâm và mức phóng, tắt cử chỉ, độ mờ của tuyến mà phiếu này chưa làm: mỗi phiếu tự mở rộng `app_map.dart`, `vietmap_app_map.dart` khi tới lượt (TASK-107 làm sau phiếu này). Không có `PlaceholderAppMap` trong `lib/` (Sang chốt 24/12: không bản đồ thay thế); bản giả chỉ ở `test/support/`. TASK-033 không còn dùng seam, vì ghim vị trí đã tách sang TASK-107. TASK-044 Q2 cần hàm chụp ảnh bản đồ, TASK-031 không làm.
- A2: `AppColors.mapDay` có 14 màu, MASTER §3 có 7 màu. Seam lặp theo độ dài danh sách trong mã; khớp lại MASTER là việc của phiếu token.
- A3: SDK native tải từ JitPack khi build (plugin tự khai kho `jitpack.io`, không cần sửa `android/build.gradle.kts`). JitPack không có khoá checksum do app ghim: nếu muốn khoá bản, cần phiếu riêng. Bản thử build được không cần token nào.
- A4: Giấy phép của SDK native `maps-sdk-android` 4.1.1 chưa đọc được (kho GitHub của Vietmap, JitPack). Cần đọc trước khi ghi vào `docs/tech-stack-deps.md`; chưa đọc được thì ghi "chưa xác nhận", không điền suy đoán.
- A5: Luật `-assumenosideeffects` chỉ hiệu lực khi R8 tối ưu. Nếu K2 (b) vẫn thấy `apikey=` trong logcat, các đường là: tắt `v`, `d`, `i` toàn bộ app, hoặc ghi nhận rủi ro và hỏi Sang. Không tự chọn.
- A6: Chọn kiểm khoá bằng hai yêu cầu `dart:io` thay vì dựa vào SDK, vì SDK không có tín hiệu lỗi. Đây là lựa chọn trong phạm vi phiếu (không đổi ADR); nếu K2 cho thấy ô `5/25/14` không ổn định, đổi sang ô khác và ghi journal.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `docs/tech-stack-deps.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `.claude/rules/05-commands.md` — sửa
- `.gitignore` — sửa
- `.github/workflows/cd-staging.yml` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `android/app/proguard-rules.pro` — tạo mới
- `lib/core/map/map_types.dart` — tạo mới
- `lib/core/map/map_probe.dart` — tạo mới
- `lib/core/map/app_map.dart` — tạo mới
- `lib/core/map/vietmap_app_map.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/core/map/map_types_test.dart` — tạo mới
- `test/core/map/map_probe_test.dart` — tạo mới
- `test/core/map/app_map_test.dart` — tạo mới
- `test/support/recording_app_map.dart` — tạo mới
- `test/android/vietmap_config_test.dart` — tạo mới
