# architecture.md — afp-app · v0.1 (khung) · 23/10/2026

> Điền sau ADR-E01, E05, E06. Quyết định chỉ của app ghi ADR-AP-xx ở §6.

## 1. Stack
<!-- Tóm tắt ADR-E01; bản ghim ở .claude/rules/02-tech-stack.md -->

## 2. Kiến trúc app
<!-- Feature-first (rule 03); sơ đồ presentation → state → domain → data → core/network -->

## 3. Luồng dữ liệu chính
<!-- Tạo chuyến đi → gọi tạo lịch trình (chạy lâu: _conventions §6) → hiện ≤3 phương án → chọn → lưu -->

## 4. Điều hướng và deep link
<!-- Danh sách route; deep link (nếu có) -->

## 5. l10n và design
<!-- Ngôn ngữ giao diện; token từ afp-design/app/MASTER.md -->

## 6. ADR-AP

| ADR | Quyết định | Status |
|---|---|---|
| ADR-AP-01 | Bảng feature ở `travel-connect` `.claude/rules/03-structure.md` thêm các thư mục đã có (`trips`, `trip_export`, `explore`, `post`, `people`, `shared_trip`, `place`, `notifications`) và sáu thư mục mới (`search`, `event`, `checkin`, `contribution`, `explore_map`, `chat`), mỗi nhóm màn một thư mục. Luật lớp không đổi. Phương án bỏ: gộp cả sáu vào `explore`, vì một thư mục ôm quá nhiều màn và các phiếu đụng file nhau | Accepted · Sang chốt 27/12/2026 |
| ADR-AP-02 | Nhận thông báo đẩy (ADR-E12, `notification-api.md` v0.1 §2.5, §3.6). Package: **`firebase_messaging`** (FlutterFire, nhóm Firebase duy trì, BSD-3) lấy token FCM, xin quyền thông báo Android 13+ (`requestPermission`), nhận đẩy khi app ở nền hoặc đã tắt, báo lúc bấm vào thông báo; **`flutter_local_notifications`** (BSD-3, cộng đồng duy trì) hiện banner khi app đang mở, **chỉ dùng sau khi CR-017 ký** vì contract §3.6 hiện cấm; ghim **`flutter_secure_storage`** (đã duyệt 26/10/2026) giữ `deviceId`. License và tình trạng bảo trì xác nhận trên pub.dev khi ghim. Mỗi package một file seam ở `lib/core/` (rule 03 luật 4). `appVersion` lấy `versionName` qua kênh nền tảng ở source set `main`, không thêm package. Phương án bỏ: thêm `permission_handler` (một package nữa cho việc `firebase_messaging` đã làm); chỉ `firebase_messaging` không banner (Sang chọn có banner) | Accepted · Sang chốt 28/12/2026 |
| ADR-AP-03 | Chọn ảnh và bỏ EXIF trước khi tải (`media-api.md` v0.1.1 §1.3, §2.1; ADR-E11). Package: **`image_picker`** (nhóm Flutter duy trì, BSD-3): chọn từ thư viện bằng Photo Picker của Android, chụp bằng ứng dụng máy ảnh của hệ điều hành, không khai quyền `CAMERA`, đọc ảnh; **`flutter_image_compress`** (fluttercandies duy trì, MIT): mã hoá lại thành JPEG, bỏ EXIF và GPS (`keepExif: false`), thu cạnh dài về ≤2.048 px như kho, đổi HEIC sang JPEG. License và tình trạng bảo trì xác nhận trên pub.dev khi ghim. Byte ảnh tải thẳng lên `upload.url` bằng một `Dio` riêng không gắn `Authorization` và không qua nhật ký gỡ lỗi (ngoại lệ tải thẳng của ADR-E11). Phương án bỏ: package `image` thuần Dart (giải mã, mã hoá lại bằng Dart chậm với ảnh 12 MP). **Sửa 30/12/2026 (Sang chốt, journal app `2026-12-30-quyen-may-anh-thu-vien.md`), thay phần "không khai quyền" ở trên:** app xin quyền trước khi chụp và trước khi hiện ảnh trong máy, mỗi quyền có tấm giải thích đi trước (NFR-06). (1) Máy ảnh, TASK-177: khai `CAMERA`, vẫn chụp bằng ứng dụng máy ảnh của hệ điều hành; `image_picker` tự mở hộp xin quyền. Đọc trạng thái quyền qua kênh nền tảng ở `MainActivity`, không thêm package. Khai `uses-feature` máy ảnh `required="false"` để Play không loại máy không có máy ảnh. (2) Xem ảnh, TASK-178: thêm **`photo_manager`** `3.13.0` (fluttercandies, Apache-2.0) để hiện lưới ảnh trong app; khai `READ_MEDIA_IMAGES`, `READ_MEDIA_VISUAL_USER_SELECTED`, và `READ_EXTERNAL_STORAGE` tới Android 12; không khai quyền video, âm thanh, `ACCESS_MEDIA_LOCATION`. Từ chối thì dùng Photo Picker như cũ. Rủi ro Sang đã nhận: Google Play chỉ cho giữ `READ_MEDIA_IMAGES` khi trình chọn ảnh của hệ thống không đủ dùng, phải khai lý do trên Play Console và có thể bị từ chối; khi đó gỡ riêng phần (2). Phương án bỏ: chỉ xin quyền máy ảnh (đề xuất ban đầu); xin quyền rồi vẫn mở Photo Picker (quyền không dùng vào việc gì); `wechat_assets_picker` (kéo theo giao diện riêng); `photo_gallery` (2 năm không cập nhật); `permission_handler` (`image_picker` và `photo_manager` đã tự xin quyền) | Accepted · Sang chốt 28/12/2026, sửa 30/12/2026 |
| ADR-AP-04 | Vị trí máy cho tab "nơi đang ở" ở RD-60 (AC-KP-61.1, NFR-02, NFR-06, AC-TK-10.2, 10.3; CR-018). Dùng chung **`geolocator`** `14.2.0` (Baseflow, MIT) và seam `lib/core/location/geolocator_location_service.dart` với TASK-035. RD-60 chỉ đọc mức gần đúng: manifest thêm `ACCESS_COARSE_LOCATION`; `ACCESS_FINE_LOCATION` chỉ thêm khi TASK-035 (RD-66) lên; không bao giờ có quyền nền. Chỉ xin quyền khi bấm "Bật vị trí", không xin lúc vuốt sang tab; "Ngừng dùng vị trí" dùng cờ `locationOn` có sẵn; `request()` của seam tự bật cờ khi được cấp quyền, cho cả RD-60 và RD-66. Toạ độ chỉ ở bộ nhớ, không lưu, không log, làm tròn 2 chữ số trước khi gửi; tên nơi do Backend trả. Dự phòng khi không có vị trí: thành phố của chuyến đang đi (`for_you&destinationId`). **Thêm RD-02 (Sang chốt 29/12/2026, TASK-165):** bản đồ khám phá dùng cùng seam, cùng mức gần đúng, chỉ xin quyền khi bấm "Về vị trí của tôi" hoặc "Gần bạn". App không gửi toạ độ cho Backend; Vietmap nhận yêu cầu ô bản đồ quanh chỗ người dùng nên suy ra được vùng họ đang đứng, phải soát khi khai Data safety. Phương án bỏ: seam riêng cho RD-60; cả app chỉ `COARSE` (sửa TASK-035). Data safety: "Vị trí gần đúng", thu, không bắt buộc; "không chia sẻ" đúng cho RD-60, TASK-035 có thể đổi. Phiếu đầu tiên dùng vị trí (RD-60 hoặc TASK-035) gỡ service `com.baseflow.geolocator.GeolocatorLocationService` của plugin bằng `tools:node="remove"`. Seam thêm tham số độ chính xác cho RD-60. Phần RD-60 theo toạ độ (TASK-162) chỉ dùng sau khi CR-018 ký; TASK-160 (nền vị trí, RD-47) và TASK-161 (tab đầu theo chuyến đang đi, nút "Bật vị trí") không gọi route mới nên làm trước (Sang chốt 29/12/2026, journal app `2026-12-29-phieu-noi-dang-o.md`). Kèm sửa ADR-E10 28/12 | Accepted · Sang chốt 28/12/2026 |

## 7. Cascade dependencies
<!-- Contract consume + version pin -->

## 8. Kế hoạch phát hành
<!-- Track: internal → closed testing → production (nộp sau đủ 14 ngày closed testing). Chi tiết RELEASE-GOOGLE-PLAY.md -->
