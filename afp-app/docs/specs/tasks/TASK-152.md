# TASK-152: Thông báo đẩy — banner khi app đang mở, kênh và biểu tượng thông báo

**Complexity**: M (công ~6h, trần của `/task-write`; quy trình cỡ L theo rule 11, xem Trạng thái) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-153-day (3/3): TASK-153 đăng ký máy, xin quyền, đẩy khi app ở nền → TASK-154 bấm thông báo mở RD-05 → **TASK-152 banner khi app đang mở**
**Dependencies**: **CR-017 (contract, ký 30/12/2026)** — `notification-api.md` v0.1.2 §3.6 cho hiện thông báo khi app đang mở; ghim submodule `specs/` có bản này trước khi triển khai · TASK-153 (blocks) — seam FCM, `POST_NOTIFICATIONS` · TASK-154 (blocks) — `push_open_controller.dart` xử lý lần bấm, phiếu này đưa thêm lần bấm banner vào đó · TASK-150 (blocks) — `unreadCountControllerProvider.refresh()` gọi khi có đẩy lúc đang mở · ADR-AP-02 (cùng PR spec với TASK-153) · ADR-E12 (`Accepted` 28/12/2026) mục 5
**Parallel**: no — `blocks` bởi TASK-153, TASK-154, TASK-150 (cả ba đã vào `main`). `task-collision.sh "Hoàn thiện" TASK-152` (30/12, app `6db7b1f5`), chỉ kể phiếu chưa có mã ở `main`: `lib/core/di/data_overrides.dart` (034, 035, 037, 038, 039, 040, 043, 094, 162, 164) · `pubspec.yaml` (`pubspec.lock` đi theo, script không so file `.lock`; 034, 035, 037, 038, 039, 040, 042, 043, 044) · `lib/core/l10n/strings.dart` (034, 040, 042, 175) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 044) · `lib/app/app.dart` (094, 175) · `android/app/src/main/AndroidManifest.xml`, `scripts/ci/check-android.sh` (035, 044) · `planning_screen.dart` (182). `android/app/build.gradle.kts` không phiếu nào khai. Các file chung chỉ thêm dòng: phiếu vào sau rebase
**Trạng thái**: Viết 28/12/2026, sửa 30/12/2026 sau khi CR-017 ký và sau lần chấm lại (cờ màn chờ, màn chờ bị che, chưa đăng nhập). Tách từ TASK-154 sau lần chấm một (Sang chốt, journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`). Quy trình cỡ L (rule 11): thêm package, Gradle, `AndroidManifest.xml`.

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
| PRD v0.9 (`docs/rd-spec/PRD.md:1111`) | FR-KP-77 (thông báo đẩy). NFR-02 |
| FEATURE-LIST v1.6 | F-77 |
| Design | `afp-design/app/pages/rd-05-thong-bao.md` "Đi vào và đi ra" (chạm lời nhắc trên màn khoá) · export `afp-design/app/exports/screens/rd-05-thong-bao.png`. Banner là thông báo của hệ điều hành, không có design riêng |
| Contract CONSUME | `afp-ecosystem/api-contracts/notification-api.md` §3.6 **bản v0.1.2** (CR-017) · §2.4 `GET /notification/unread-count` (gọi qua bộ đếm của TASK-150, không gọi thẳng) · `registry.md` |
| CR | CR-017 (banner khi app đang mở; Sang chốt hướng A 28/12; Bình duyệt, Sang báo lại 30/12/2026) |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E12 mục 5 (`tag = notificationId`) · ADR-AP-02 (package) · ADR-E10 (danh sách quyền) |
| Rule | 02 · 03 luật 3, 4, 5 · 04 (không log nội dung thông báo) · 11 |
| Chain | TASK-153 cấp seam FCM; TASK-154 cấp controller bấm; phiếu này thêm nguồn đẩy lúc đang mở và nguồn bấm banner |

## 3. Yêu cầu chức năng

**FR-T152-1: Banner khi app đang mở (CR-017).**
- `firebase_push_client.dart` thêm luồng `onMessage` (trả `notification.title`, `data.type`, `data.notificationId`).
- Có phần `notification`: hiện thông báo cục bộ chỉ với tiêu đề = `notification.title` nguyên văn (câu cố định của §3.3). Contract không định nghĩa `body` và Backend chỉ đặt `title` (`FcmPushSender.toMessage`), nên không đọc `body`. `AndroidNotificationDetails(tag: notificationId)` và mã thông báo (`id`) tính ổn định từ `notificationId`. Không dùng chung mã `0`: package lấy `id` làm mã của `PendingIntent`, nên hai banner cùng mã thì bấm dòng cũ lại nhận payload của dòng mới. Trước khi hiện, gỡ dòng FCM đã hiện lúc app ở nền (mã `0`, cùng `tag`) ⇒ cùng thông báo tới lần hai lúc đang mở, hoặc tới lúc ở nền rồi lúc đang mở, chỉ còn một dòng. Ca ngược lại (hiện lúc đang mở, rồi FCM gửi lặp lúc ở nền) có thể ra hai dòng (§11 Q5). Gỡ dòng FCM lỗi thì vẫn hiện. Payload = `notificationId`. Thiếu `notificationId` (phòng thủ): không đặt `tag`, payload rỗng.
- Bỏ qua: `data.type == "plan.job.completed"` khi màn chờ lượt tạo (`planning_screen.dart`) đang hiện. Đẩy không mang `jobId`, nên đây là xấp xỉ: đang ở màn chờ thì bỏ mọi `plan.job.completed`, không riêng lượt đang chờ (§11 Q3, ghi cả ở CR-017). "Đang hiện" là màn chờ còn mở, ở trên cùng **và** còn tự báo được: bị RD-05 hoặc màn khác che, đã hết giờ chờ (`PlanRunning.timedOut`) hoặc lượt đã lỗi thì màn chờ không tự báo, nên vẫn hiện banner. Cách giữ: `Provider` trong `push_banner_controller.dart` trả một đối tượng thường, không phải provider có trạng thái, vì Riverpod 3.5 ném lỗi khi ghi provider trong `initState` và `dispose`. Đối tượng có `enter(bool Function() announces)` trả về một mã, `leave(mã)`, và getter `showing` (đúng khi có ít nhất một màn đang mở trả `announces() == true`). `planning_screen.dart` gọi `enter` ở `initState` với hàm kiểm `ModalRoute.of(context)?.isCurrent == true` và trạng thái lượt, gọi `leave` ở `dispose` qua biến `_container` đã có (`planning_screen.dart:73`). Giữ theo từng màn để màn cũ đóng muộn không tắt phần của màn mới. Quyền khác `granted`: bỏ qua (hệ điều hành cũng chặn).
- `onMessage` không có phần `notification`: không hiện banner.
- Chỉ xử lý `onMessage` khi app ở màn chính (`_Stage.home`, gồm mọi màn mở từ đó) và không đang đóng phiên, cùng mốc `enterHome()` / `close()` của `PushOpenController` (`lib/app/app.dart`, `_syncPushOpen`). Ngoài lúc đó (đang khởi động, chưa đăng nhập, đang đăng xuất hoặc xoá tài khoản): không hiện banner, không gọi `refresh()`.
- Mọi `onMessage` lúc ở màn chính (kể cả lúc không hiện banner): gọi `unreadCountController.refresh()` (`lib/core/shared/notifications/state/unread_count_controller.dart`, TASK-150) để chuông Trang chủ cập nhật (contract §2.4, §3.6). Lượt hỏi trước chưa xong thì `refresh()` tự bỏ lượt này, theo TASK-150.
- "Firebase sẵn sàng": suy từ `PushClient.authorization()` khác `null`; `null` thì không tạo kênh, không khởi tạo package banner. Không thêm hàm mới vào `PushClient` cho việc này.

**FR-T152-2: Bấm banner cục bộ.**
- Bấm lúc app đang chạy (`onDidReceiveNotificationResponse`) và lúc app được mở lại từ banner sau khi đã tắt (`getNotificationAppLaunchDetails`): đưa payload vào `push_open_controller.dart` (TASK-154), cùng quy tắc FR-T154-2, FR-T154-3.

**FR-T152-3: Kênh, biểu tượng.**
- Tạo kênh Android lúc khởi động: mã `general`, tên "Thông báo chung" qua `lib/core/l10n/strings.dart`, mức quan trọng **cao** (`Importance.high`): mức mặc định chỉ kêu và hiện biểu tượng trên thanh trạng thái, không trượt xuống đầu màn hình như CR-017 mục 1 yêu cầu. Kênh tạo rồi thì app không nâng mức được, nên phải đúng từ bản đầu. FCM dùng chung kênh nên thông báo lúc app ở nền cũng trượt xuống. Banner cục bộ dùng kênh này.
- `AndroidManifest.xml`: `com.google.firebase.messaging.default_notification_channel_id = general`; `com.google.firebase.messaging.default_notification_icon = @drawable/ic_stat_notification`.
- `android/app/src/main/res/drawable/ic_stat_notification.xml`: vector đơn sắc (trắng trên nền trong), vẽ lại từ lớp monochrome của biểu tượng app `android/app/src/main/res/drawable-xxxhdpi/ic_launcher_monochrome.png` (commit `02360f4` tweak(branding)), bỏ lề vùng an toàn của adaptive icon. MASTER không có biểu tượng app (§3.5 chỉ có icon Phosphor), nên Nhi (Mobile TL) duyệt hình trên PR (rule 08 luật 2). Không dùng ảnh nhiều màu (Android hiện thành ô trắng).
- Khởi tạo package: `AndroidInitializationSettings('@drawable/ic_stat_notification')` (bản 22.x bắt buộc biểu tượng).

**FR-T152-4: Ranh giới package, Gradle, quyền, tài liệu.**
- `lib/core/push/local_banner_client.dart`: file **duy nhất** import `flutter_local_notifications` (tạo kênh, hiện, luồng bấm, chi tiết lần mở app).
- `android/app/build.gradle.kts`: `isCoreLibraryDesugaringEnabled = true`, `coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:<bản package yêu cầu>")`.
- Quyền package thêm vào manifest gộp là `VIBRATE`: cho phép (§11 Q1), thêm vào danh sách của `check-android.sh` và rule 02; `check-android.sh devDebug` phải xanh.
- Rule 02, `docs/tech-stack-deps.md`: ghim `flutter_local_notifications`, ghi desugaring.

## 4. Giao diện & Trạng thái

Không thêm màn. Banner là thông báo của hệ điều hành; RD-05 giữ nguyên.

| Tình huống | Hiển thị | Hành động |
|---|---|---|
| App đang mở, có đẩy | Banner hệ thống, câu cố định nhận được | Bấm ⇒ như TASK-154 (đánh dấu đã đọc, mở RD-05) |
| Cùng `notificationId` tới hai lần | Một dòng trên thanh thông báo, trừ ca ở §11 Q5 | — |
| Màn chờ lượt tạo ở trên cùng và còn tự báo được, đẩy `plan.job.completed` | Không banner (màn chờ tự báo) | — |
| Màn chờ còn mở nhưng bị màn khác che, đã hết giờ chờ hoặc lượt đã lỗi, đẩy `plan.job.completed` | Có banner | Như trên |
| Đang khởi động, chưa đăng nhập, đang đóng phiên | Không banner, không gọi lại số chưa đọc | — |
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

- Một đẩy có thể tới hai lần (contract §3.6): dòng sau thay dòng trước, trừ ca lần đầu tới lúc app đang mở và lần lặp tới lúc app ở nền (§11 Q5).
- `title`, `notificationId` không vào nhật ký gỡ lỗi, báo lỗi, Crashlytics.
- Màn chờ lượt tạo ở trên cùng và còn tự báo được: chỉ bỏ `plan.job.completed`; loại khác vẫn hiện banner. Màn chờ bị che, hết giờ chờ hoặc lượt lỗi: hiện cả `plan.job.completed`.
- Phiên hết hạn mà token chưa xoá được: đẩy của tài khoản cũ còn tới được, nhưng app không hiện vì không ở màn chính.
- Bấm banner của tài khoản cũ sau khi đăng xuất: theo TASK-154 §6.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| (không gọi API mới) | — | | | Lỗi tạo kênh, hiện banner: bỏ qua, không báo người dùng |

## 8. NFR liên quan

- NFR-02: không log chữ thông báo, `notificationId`.
- Google Play: không thêm dữ liệu gửi đi. Quyền mới `VIBRATE` là quyền thường, không hỏi người dùng; ghi ở rule 02 và ADR-E10 (§11 Q1).
- Build release (`--obfuscate`, R8) phải giữ được lớp của package (TC-T152-8).

## 9. Acceptance Criteria (EARS)

- AC-T152-1: WHEN app đang ở màn chính (`_Stage.home`, gồm mọi màn mở từ đó), không đóng phiên, và nhận đẩy có phần `notification` THE SYSTEM SHALL hiện banner hệ thống với đúng `notification.title` nhận được.
- AC-T152-2: WHILE màn chờ lượt tạo ở trên cùng và còn tự báo được THE SYSTEM SHALL không hiện banner cho đẩy `plan.job.completed`.
- AC-T152-3: WHEN cùng một `notificationId` tới hai lần (đang mở, hoặc ở nền rồi đang mở) THE SYSTEM SHALL chỉ giữ một dòng trên thanh thông báo.
- AC-T152-4: WHEN người dùng bấm banner cục bộ (app đang mở hoặc đã tắt sau đó) THE SYSTEM SHALL xử lý như bấm thông báo FCM ở TASK-154.
- AC-T152-5: WHEN app khởi động và Firebase sẵn sàng THE SYSTEM SHALL có kênh "Thông báo chung" và dùng nó cho cả đẩy FCM lúc ở nền.
- AC-T152-6: WHEN app đang ở màn chính (`_Stage.home`, gồm mọi màn mở từ đó), không đóng phiên, và nhận một đẩy bất kỳ THE SYSTEM SHALL gọi `refresh()` của bộ đếm TASK-150 (bộ đếm gọi `GET /notification/unread-count`, bỏ lượt chồng).
- AC-T152-7: WHILE app đang khởi động, chưa đăng nhập hoặc đang đóng phiên THE SYSTEM SHALL không hiện banner và không gọi lại số chưa đọc khi nhận đẩy.
- AC-T152-8: WHILE màn chờ lượt tạo bị màn khác che, đã hết giờ chờ hoặc lượt đã lỗi THE SYSTEM SHALL hiện banner cho đẩy `plan.job.completed`.

## 10. Test Cases

Cỡ L (rule 11): `test(TASK-152)` đỏ trước `feat(TASK-152)`. Dùng `test/support/fake_push_client.dart` (thêm luồng `onMessage`) và `test/support/fake_local_banner.dart`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T152-1 | Controller: `onMessage` có `title`, `notificationId` | Fake banner nhận đúng `title`, `notificationId` đúng | — |
| TC-T152-2 | Controller: `onMessage` có `title`, thiếu `notificationId` | Banner có tiêu đề, không đặt `tag`, payload rỗng; bấm thì mở RD-05 không gọi API (TASK-154) | — |
| TC-T152-3 | Controller: hai lần cùng `notificationId` | Hai lần hiện cùng `notificationId` | — |
| TC-T152-4 | Controller: `plan.job.completed` khi cờ màn chờ bật; loại khác khi cờ bật; `plan.job.completed` khi cờ tắt | Không banner; có banner; có banner | — |
| TC-T152-5 | Controller: quyền `denied`; `onMessage` không có `notification` | Không banner | — |
| TC-T152-6 | Controller: fake banner phát lần bấm có payload; chi tiết lần mở app có payload | `push_open_controller` nhận đúng `notificationId` cả hai lần | SP-27 |
| TC-T152-7 | Controller: Firebase chưa sẵn | Không tạo kênh, không nghe, không lỗi | — |
| TC-T152-12 | Controller: `onMessage` có banner; `plan.job.completed` ở màn chờ; quyền `denied` | Cả ba: `refresh()` của bộ đếm (fake) được gọi một lần | — |
| TC-T152-10 | Controller: fake banner ném lỗi khi tạo kênh; khi hiện banner | Không ném ra ngoài, không báo người dùng; lần đẩy sau vẫn thử hiện | — |
| TC-T152-11 | Widget (`test/features/itinerary_options/planning_screen_push_flag_test.dart`): mở `PlanningScreen`, rồi đóng | `showing` là `true` khi đang hiện, `false` sau khi đóng; không ném lỗi | — |
| TC-T152-13 | Widget (cùng file TC-T152-11): mở `PlanningScreen`, đẩy một route đè lên, rồi đóng route đó | `showing` là `false` khi bị che, `true` khi hiện lại | — |
| TC-T152-14 | Controller: `onMessage` trước `enterHome()`; sau `close()`; sau `enterHome()` lần nữa | Hai lần đầu không banner, không `refresh()`; lần cuối có cả hai | — |
| TC-T152-15 | Controller: hai màn chờ cùng mở, màn cũ `leave` sau khi màn mới `enter` | `showing` vẫn `true` | — |
| TC-T152-16 | Widget (`test/app/push_open_test.dart`, dựng app thật): ở Trang chủ thì `onMessage` tới; chưa đăng nhập thì `onMessage` tới; bấm banner ở Trang chủ | Fake banner nhận một lần; không nhận; mở RD-05 | — |
| TC-T152-17 | Seam (`test/core/push/local_banner_client_test.dart`, chặn method channel của package): hiện hai thông báo khác nhau; hiện lại cùng thông báo; thiếu `notificationId`; tạo kênh; chi tiết lần mở app | Hai `id` khác nhau; cùng `id` và `tag`, mỗi lần có gỡ dòng mã `0` cùng `tag`; không `tag`, payload rỗng ra lần bấm không mã; kênh `general` mức cao; không có thân | — |
| TC-T152-18 | Widget (cùng file TC-T152-11): lượt tạo chạy quá giờ chờ | `showing` là `false` | — |
| TC-T152-8 | `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug`; `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=build/symbols` | Cả hai build xanh (desugaring); kiểm manifest thoát 0; manifest gộp có hai `meta-data` mặc định của FCM | — |
| TC-T152-9 | Máy thật Android 13+ (thủ công): app đang mở, tài khoản khác thích bài; bấm banner; gửi lặp cùng thông báo; app ở nền nhận đẩy rồi mở app nhận lặp; hai thông báo cùng lúc, bấm dòng cũ; mở app nguội bằng banner, để hệ điều hành đóng app rồi mở lại từ biểu tượng và từ màn Gần đây | Có banner với biểu tượng đơn sắc; bấm mở RD-05; lặp chỉ một dòng; bấm dòng nào đọc đúng dòng đó; mở lại không tự bật RD-05; kênh "Thông báo chung" có trong Cài đặt Android của app | SP-27 |

**Map TEST_PLAN:** SP-27 (bước banner khi app đang mở).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** banner khi app đang mở (mở CR-017); tách phiếu này khỏi TASK-154; journal `2026-12-28-noi-day-va-tai-anh.md`.

- **Q1, quyền `VIBRATE`: Sang chốt cho phép 30/12/2026.** `flutter_local_notifications` 22.3.3 khai `VIBRATE` và `POST_NOTIFICATIONS` trong manifest của package. Quyền thường, không có hộp hỏi người dùng, không thu dữ liệu; ADR-E10 đã sửa cùng ngày.
- **Q3, xấp xỉ `plan.job.completed`:** contract (sau CR-017) bỏ banner ở "màn chờ của lượt tạo đó"; đẩy không mang `jobId` nên app bỏ mọi `plan.job.completed` khi màn chờ ở trên cùng và còn tự báo được. CR-017 ghi xấp xỉ này; phiếu thu hẹp thêm: hết giờ chờ hoặc lượt lỗi thì vẫn hiện.
- **Q4, gọi lại §2.4:** CR-017 phương án A có "và gọi lại §2.4": phiếu này gọi `unreadCountController.refresh()` của TASK-150 mỗi khi `onMessage` tới lúc ở màn chính (FR-T152-1).
- **Q2, CR-017: đã ký 30/12/2026.** Contract lên v0.1.2 (v0.1.1 đã dùng cho ảnh đại diện, CASC-E-047). PR sửa contract merge thì ghim lại submodule `specs/` rồi mới `/implement-task`.
- **Q5, một thông báo ra hai dòng: Sang chốt chấp nhận 30/12/2026.** Máy chủ gửi lặp cùng `notificationId`, lần đầu lúc app đang mở, lần sau lúc app ở nền: dòng của app và dòng FCM khác mã nên không thay nhau. Contract §3.6 ghi "máy thay dòng cũ"; đây là ca lệch được chấp nhận, đổi lại bấm dòng nào ra đúng dòng đó.
- **Ghim package:** `flutter_local_notifications` **22.3.3** (`compileSdk` 36, desugaring `desugar_jdk_libs` 2.1.4). Không lên dòng 23.x: từ 23.0.0 package đòi `compileSdk` 37 và Android Gradle Plugin 9.1.1, còn app ghim `compileSdk` 36 (rule 02) và 9.1.0.
- **Giả định:** FCM khi app ở nền hiện thông báo với `tag = notificationId`, mã `0` (`FcmPushSender.java` ở `travel-backend` origin/main `0334072`); banner cục bộ gỡ đúng cặp này trước khi hiện dòng của mình.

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
- `test/app/push_open_test.dart` — sửa
- `test/core/push/local_banner_client_test.dart` — tạo mới
