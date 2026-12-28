# TASK-152: Thông báo đẩy — banner khi app đang mở, kênh và biểu tượng thông báo

**Complexity**: M (công ~6h, trần của `/task-write`; quy trình cỡ L theo rule 11, xem Trạng thái) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-153-day (3/3): TASK-153 đăng ký máy, xin quyền, đẩy khi app ở nền → TASK-154 bấm thông báo mở RD-05 → **TASK-152 banner khi app đang mở**
**Dependencies**: **CR-017 (contract, chưa ký)** — `notification-api.md` v0.1 §3.6 hiện ghi "App đang mở: không hiện thông báo hệ thống"; ADR-AP-02 chỉ cho dùng `flutter_local_notifications` sau khi CR-017 ký; **không triển khai phiếu này tới khi CR-017 ký và contract lên v0.1.1** · TASK-153 (blocks) — seam FCM, `POST_NOTIFICATIONS` · TASK-154 (blocks) — `push_open_controller.dart` xử lý lần bấm, phiếu này đưa thêm lần bấm banner vào đó · TASK-150 (blocks) — `unreadCountControllerProvider.refresh()` gọi khi có đẩy lúc đang mở · ADR-AP-02 (cùng PR spec với TASK-153) · ADR-E12 (`Accepted` 28/12/2026) mục 5
**Parallel**: no — `blocks` bởi TASK-153, TASK-154, TASK-150, chờ CR-017. `task-collision.sh "Hoàn thiện" TASK-152` (28/12, sau PR #185), chỉ kể phiếu chưa có mã ở `main`: `lib/core/di/data_overrides.dart` (030, 034, 035, 037, 038, 039, 040, 043, 094, 112, 113, 145, 148, 149, 151, 153) · `pubspec.yaml` (`pubspec.lock` đi theo, script không so file `.lock`; 030, 034, 035, 037, 038, 039, 040, 042, 043, 044, 138, 151, 153) · `lib/core/l10n/strings.dart` (030, 034, 040, 042, 149, 153) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 044, 151, 153) · `docs/tech-stack-deps.md` (138, 151, 153) · `lib/app/app.dart` (094, 150, 153, 154) · `android/app/src/main/AndroidManifest.xml` (035, 044, 153) · `scripts/ci/check-android.sh` (035, 044, 153) · `firebase_push_client.dart`, `push_device.dart`, `test/support/fake_push_client.dart` (153, 154, cùng chuỗi) · `push_open_controller.dart` (154, cùng chuỗi). `planning_screen.dart` chỉ trùng 082, 084, 098 (đã merge); `android/app/build.gradle.kts` không phiếu nào khai. Các file chung chỉ thêm dòng: phiếu vào sau rebase
**Trạng thái**: Nháp 28/12/2026, tách từ TASK-154 sau lần chấm một (Sang chốt, journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`). Quy trình cỡ L (rule 11): thêm package, Gradle, `AndroidManifest.xml`.

## 1. Mục đích & Phạm vi

Sau TASK-153 và TASK-154, đẩy chỉ hiện khi app ở nền hoặc đã tắt. Phiếu này hiện đẩy thành banner hệ thống cả khi app đang mở (theo CR-017), và cho mọi thông báo của app một kênh, một biểu tượng đơn sắc chung.

**Trong phạm vi**
- App đang mở: hiện banner bằng `flutter_local_notifications` với đúng câu nhận được, `tag = notificationId` để thay dòng cũ.
- Bấm banner cục bộ (app đang mở, ở nền, hoặc đã tắt sau đó): đưa `notificationId` vào `push_open_controller.dart` của TASK-154.
- Một kênh Android "Thông báo chung", khai làm kênh mặc định của FCM; biểu tượng đơn sắc khai làm biểu tượng mặc định của FCM.
- Bật core library desugaring ở Gradle (package yêu cầu); ghim package; quyết quyền `VIBRATE` (§11 Q1).

**Ngoài phạm vi**
- Mở đúng đích của thông báo: phiếu sau (như TASK-154).
- Nhắc lịch trên màn khoá có nút (RD-05g): Backend chưa gửi.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:1079`) | FR-KP-77 (thông báo đẩy). NFR-02 |
| FEATURE-LIST v1.6 | F-77 |
| Design | `afp-design/app/pages/rd-05-thong-bao.md` "Đi vào và đi ra" (chạm lời nhắc trên màn khoá) · export `afp-design/app/exports/screens/rd-05-thong-bao.png`. Banner là thông báo của hệ điều hành, không có design riêng |
| Contract CONSUME | `afp-ecosystem/api-contracts/notification-api.md` §3.6 **bản v0.1.1 sau CR-017** (bản v0.1 đang ký cấm banner) · §2.4 `GET /notification/unread-count` (gọi qua bộ đếm của TASK-150, không gọi thẳng) · `registry.md` |
| CR | CR-017 (banner khi app đang mở; Sang chốt hướng A 28/12, chờ Bình) |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E12 mục 5 (`tag = notificationId`) · ADR-AP-02 (package, chỉ sau CR-017) · ADR-E10 (danh sách quyền) |
| Rule | 02 · 03 luật 3, 4, 5 · 04 (không log nội dung thông báo) · 11 |
| Chain | TASK-153 cấp seam FCM; TASK-154 cấp controller bấm; phiếu này thêm nguồn đẩy lúc đang mở và nguồn bấm banner |

## 3. Yêu cầu chức năng

**FR-T152-1: Banner khi app đang mở (chỉ sau khi CR-017 ký).**
- `firebase_push_client.dart` thêm luồng `onMessage` (trả `notification.title`, `data.type`, `data.notificationId`).
- Có phần `notification`: hiện thông báo cục bộ chỉ với tiêu đề = `notification.title` nguyên văn (câu cố định của §3.3). Contract không định nghĩa `body` và Backend chỉ đặt `title` (`FcmPushSender.toMessage`), nên không đọc `body`. `AndroidNotificationDetails(tag: notificationId)` và mã thông báo cố định `0`, giống FCM khi app ở nền ⇒ cùng thông báo tới lần hai, hoặc tới lúc ở nền rồi lúc đang mở, chỉ còn một dòng. Payload = `notificationId`. Thiếu `notificationId` (phòng thủ): không đặt `tag`, payload rỗng.
- Bỏ qua: `data.type == "plan.job.completed"` khi màn chờ lượt tạo (`planning_screen.dart`) đang hiện. Đẩy không mang `jobId`, nên đây là xấp xỉ: đang ở màn chờ thì bỏ mọi `plan.job.completed`, không riêng lượt đang chờ (§11 Q3, ghi cả ở CR-017). Cờ "màn chờ đang hiện": `StateProvider<bool>` trong `push_banner_controller.dart`; `planning_screen.dart` (StatefulWidget) bật ở `initState`, tắt ở `dispose` qua biến `_container` đã có (`planning_screen.dart:73`, lấy trong `initState`), không tra lại `context` lúc huỷ. Riverpod 3.5: `StateProvider` ở `package:flutter_riverpod/legacy.dart`; có thể thay bằng `NotifierProvider<bool>` cho khỏi dùng API cũ. Quyền khác `granted`: bỏ qua (hệ điều hành cũng chặn).
- `onMessage` không có phần `notification`: không hiện banner.
- Mọi `onMessage` (kể cả lúc không hiện banner): gọi `unreadCountController.refresh()` (`lib/core/shared/notifications/state/unread_count_controller.dart`, TASK-150) để chuông Trang chủ cập nhật (contract §2.4, §3.6).

**FR-T152-2: Bấm banner cục bộ.**
- Bấm lúc app đang chạy (`onDidReceiveNotificationResponse`) và lúc app được mở lại từ banner sau khi đã tắt (`getNotificationAppLaunchDetails`): đưa payload vào `push_open_controller.dart` (TASK-154), cùng quy tắc FR-T154-2, FR-T154-3.

**FR-T152-3: Kênh, biểu tượng.**
- Tạo kênh Android lúc khởi động: mã `general`, tên "Thông báo chung" qua `lib/core/l10n/strings.dart`, mức quan trọng mặc định. Banner cục bộ dùng kênh này.
- `AndroidManifest.xml`: `com.google.firebase.messaging.default_notification_channel_id = general`; `com.google.firebase.messaging.default_notification_icon = @drawable/ic_stat_notification`.
- `android/app/src/main/res/drawable/ic_stat_notification.xml`: vector đơn sắc (trắng trên nền trong), vẽ lại từ lớp monochrome của biểu tượng app `android/app/src/main/res/drawable-xxxhdpi/ic_launcher_monochrome.png` (commit `02360f4` tweak(branding)), bỏ lề vùng an toàn của adaptive icon. MASTER không có biểu tượng app (§3.5 chỉ có icon Phosphor), nên Nhi (Mobile TL) duyệt hình trên PR (rule 08 luật 2). Không dùng ảnh nhiều màu (Android hiện thành ô trắng).
- Khởi tạo package: `AndroidInitializationSettings('@drawable/ic_stat_notification')` (bản 22.x bắt buộc biểu tượng).

**FR-T152-4: Ranh giới package, Gradle, quyền, tài liệu.**
- `lib/core/push/local_banner_client.dart`: file **duy nhất** import `flutter_local_notifications` (tạo kênh, hiện, luồng bấm, chi tiết lần mở app).
- `android/app/build.gradle.kts`: `isCoreLibraryDesugaringEnabled = true`, `coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:<bản package yêu cầu>")`.
- Quyền package thêm vào manifest gộp (dự kiến `VIBRATE`): xử lý theo §11 Q1; `check-android.sh devDebug` phải xanh.
- Rule 02, `docs/tech-stack-deps.md`: ghim `flutter_local_notifications`, ghi desugaring.

## 4. Giao diện & Trạng thái

Không thêm màn. Banner là thông báo của hệ điều hành; RD-05 giữ nguyên.

| Tình huống | Hiển thị | Hành động |
|---|---|---|
| App đang mở, có đẩy | Banner hệ thống, câu cố định nhận được | Bấm ⇒ như TASK-154 (đánh dấu đã đọc, mở RD-05) |
| Cùng `notificationId` tới hai lần | Một dòng trên thanh thông báo | — |
| Đang ở màn chờ lượt tạo, đẩy `plan.job.completed` | Không banner (màn chờ tự báo) | — |
| Quyền chưa cấp | Không banner | — |
| Firebase chưa khởi tạo được | Không nghe, không tạo kênh, không lỗi | — |

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint trực tiếp. Lần bấm dùng `POST …/read` qua TASK-154; `GET /api/app/v1/notification/unread-count` (§2.4, không thân; `data` là `{ "unreadCount": 3 }` trong envelope chung) gọi qua `unreadCountController.refresh()` của TASK-150.

### Thông điệp đẩy (§3.6)

| Phần | Field | Kiểu | App dùng |
|---|---|---|---|
| `notification` | `title` | string (câu cố định §3.3) | Tiêu đề banner |
| `data` | `type` | string | Bỏ qua `plan.job.completed` ở màn chờ; giá trị lạ hiện như thường |
| `data` | `notificationId` | chuỗi UUIDv7 | `tag` của banner, payload khi bấm |

## 5b. Data model & Migration

n/a: không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

- Một đẩy có thể tới hai lần (contract §3.6): `tag` giống nhau ⇒ dòng sau thay dòng trước.
- `title`, `notificationId` không vào nhật ký gỡ lỗi, báo lỗi, Crashlytics.
- Đang ở màn chờ lượt tạo: chỉ bỏ `plan.job.completed`; loại khác vẫn hiện banner.
- Bấm banner của tài khoản cũ sau khi đăng xuất: theo TASK-154 §6.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| (không gọi API mới) | — | | | Lỗi tạo kênh, hiện banner: bỏ qua, không báo người dùng |

## 8. NFR liên quan

- NFR-02: không log chữ thông báo, `notificationId`.
- Google Play: không thêm dữ liệu gửi đi. Quyền mới (nếu giữ `VIBRATE`) là quyền thường, không hỏi người dùng; ghi danh sách ở rule 02 và ADR-E10 (§11 Q1).
- Build release (`--obfuscate`, R8) phải giữ được lớp của package (TC-T152-8).

## 9. Acceptance Criteria (EARS)

- AC-T152-1: WHEN app đang mở và nhận đẩy có phần `notification` THE SYSTEM SHALL hiện banner hệ thống với đúng `notification.title` nhận được (chỉ sau khi CR-017 ký).
- AC-T152-2: WHILE màn chờ lượt tạo đang hiện THE SYSTEM SHALL không hiện banner cho đẩy `plan.job.completed`.
- AC-T152-3: WHEN cùng một `notificationId` tới hai lần (đang mở, hoặc ở nền rồi đang mở) THE SYSTEM SHALL chỉ giữ một dòng trên thanh thông báo.
- AC-T152-4: WHEN người dùng bấm banner cục bộ (app đang mở hoặc đã tắt sau đó) THE SYSTEM SHALL xử lý như bấm thông báo FCM ở TASK-154.
- AC-T152-5: WHEN app khởi động và Firebase sẵn sàng THE SYSTEM SHALL có kênh "Thông báo chung" và dùng nó cho cả đẩy FCM lúc ở nền.
- AC-T152-6: WHEN app đang mở và nhận một đẩy bất kỳ THE SYSTEM SHALL gọi lại `GET /notification/unread-count` qua bộ đếm của TASK-150.

## 10. Test Cases

Cỡ L (rule 11): `test(TASK-152)` đỏ trước `feat(TASK-152)`. Dùng `test/support/fake_push_client.dart` (thêm luồng `onMessage`) và `test/support/fake_local_banner.dart`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T152-1 | Controller: `onMessage` có `title`, `notificationId` | Fake banner nhận đúng `title`, không có thân, `tag = notificationId`, mã `0`, payload `notificationId` | — |
| TC-T152-2 | Controller: `onMessage` có `title`, thiếu `notificationId` | Banner có tiêu đề, không đặt `tag`, payload rỗng; bấm thì mở RD-05 không gọi API (TASK-154) | — |
| TC-T152-3 | Controller: hai lần cùng `notificationId` | Hai lần hiện cùng `tag`, cùng mã | — |
| TC-T152-4 | Controller: `plan.job.completed` khi cờ màn chờ bật; loại khác khi cờ bật; `plan.job.completed` khi cờ tắt | Không banner; có banner; có banner | — |
| TC-T152-5 | Controller: quyền `denied`; `onMessage` không có `notification` | Không banner | — |
| TC-T152-6 | Controller: fake banner phát lần bấm có payload; chi tiết lần mở app có payload | `push_open_controller` nhận đúng `notificationId` cả hai lần | SP-27 |
| TC-T152-7 | Controller: Firebase chưa sẵn | Không tạo kênh, không nghe, không lỗi | — |
| TC-T152-12 | Controller: `onMessage` có banner; `plan.job.completed` ở màn chờ; quyền `denied` | Cả ba: `refresh()` của bộ đếm (fake) được gọi một lần | — |
| TC-T152-10 | Controller: fake banner ném lỗi khi tạo kênh; khi hiện banner | Không ném ra ngoài, không báo người dùng; lần đẩy sau vẫn thử hiện | — |
| TC-T152-11 | Widget (`test/features/itinerary_options/planning_screen_push_flag_test.dart`): mở `PlanningScreen`, rồi đóng | Cờ màn chờ `true` khi đang hiện, `false` sau khi đóng | — |
| TC-T152-8 | `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug`; `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=build/symbols` | Cả hai build xanh (desugaring); kiểm manifest thoát 0; manifest gộp có hai `meta-data` mặc định của FCM | — |
| TC-T152-9 | Máy thật Android 13+ (thủ công): app đang mở, tài khoản khác thích bài; bấm banner; gửi lặp cùng thông báo; app ở nền nhận đẩy rồi mở app nhận lặp | Có banner với biểu tượng đơn sắc; bấm mở RD-05; lặp chỉ một dòng; kênh "Thông báo chung" có trong Cài đặt Android của app | SP-27 |

**Map TEST_PLAN:** SP-27 (bước banner khi app đang mở).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** banner khi app đang mở (mở CR-017); tách phiếu này khỏi TASK-154; journal `2026-12-28-noi-day-va-tai-anh.md`.

- **Q1, quyền `VIBRATE`, hỏi Sang khi CR-017 ký:** `flutter_local_notifications` (dòng 22.x) khai `VIBRATE` trong manifest của package (đo lại khi ghim). Đề xuất cho phép: quyền thường, không có hộp hỏi người dùng, không thu dữ liệu; thêm vào danh sách `check-android.sh`, rule 02 và một dòng sửa ADR-E10 (cần thêm `afp-ecosystem/ecosystem-adrs/ADR-E10-environments-cicd-app-signing.md` vào PR spec của lượt đó). Đường khác: gỡ bằng `tools:node="remove"`, banner không rung trên máy cũ. Không quyết thì phiếu dừng ở FR-T152-4.
- **Q3, xấp xỉ `plan.job.completed`:** contract (sau CR-017) bỏ banner ở "màn chờ của lượt tạo đó"; đẩy không mang `jobId` nên app bỏ mọi `plan.job.completed` khi đang ở màn chờ. CR-017 ghi cùng câu này.
- **Q4, gọi lại §2.4:** CR-017 phương án A có "và gọi lại §2.4": phiếu này gọi `unreadCountController.refresh()` của TASK-150 mỗi khi `onMessage` tới (FR-T152-1).
- **Q2, CR-017 chưa ký:** cả phiếu chờ. Bình xác nhận và PR sửa contract v0.1.1 merge thì ghim lại submodule `specs/` rồi mới `/implement-task`.
- **Giả định:** bản 22.3.x của package dùng `coreLibraryDesugaringEnabled` với `desugar_jdk_libs` 2.1.4 (`build.gradle` của package); ghim theo bản thật lúc làm.
- **Giả định:** FCM khi app ở nền hiện thông báo với `tag = notificationId`, mã `0` (`FcmPushSender.java` ở `travel-backend` origin/main `0334072`); banner cục bộ dùng đúng cặp này để thay được dòng đó.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `android/app/build.gradle.kts` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `android/app/src/main/res/drawable/ic_stat_notification.xml` — tạo mới
- `scripts/ci/check-android.sh` — sửa
- `docs/tech-stack-deps.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `lib/core/push/local_banner_client.dart` — tạo mới
- `lib/core/firebase/firebase_push_client.dart` — sửa
- `lib/core/shared/push_device/domain/push_device.dart` — sửa
- `lib/core/shared/push_device/state/push_banner_controller.dart` — tạo mới
- `lib/core/shared/push_device/state/push_open_controller.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/app/app.dart` — sửa
- `lib/features/itinerary_options/presentation/planning_screen.dart` — sửa
- `test/support/fake_push_client.dart` — sửa
- `test/support/fake_local_banner.dart` — tạo mới
- `test/core/shared/push_device/push_banner_controller_test.dart` — tạo mới
- `test/features/itinerary_options/planning_screen_push_flag_test.dart` — tạo mới
