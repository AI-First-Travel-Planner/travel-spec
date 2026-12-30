# TASK-153: Thông báo đẩy — đăng ký máy nhận đẩy, xin quyền ở RD-05e

**Complexity**: M (công ≤8h, trần của `/task-write`; quy trình vẫn cỡ L theo rule 11, xem Trạng thái) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-153-day (1/3): **TASK-153 đăng ký máy, xin quyền, đẩy khi app ở nền** → TASK-154 bấm thông báo mở RD-05 → TASK-152 banner khi app đang mở (CR-017, ký 30/12/2026)
**Dependencies**: ADR-E12 (blocks, `Accepted` 28/12/2026 trong cùng PR spec này) · ADR-AP-02 (blocks, cùng PR) · `notification-api.md` v0.1 §2.5, §3.6 (contract, đã ký; staging có `PUT`, `DELETE /notification/devices/{deviceId}`, kiểm `/v3/api-docs` 28/12) · TASK-015 (blocks, đã merge) — `_signOut` ở `lib/app/app.dart` gọi `POST /account/sign-out` · TASK-149 (file) — cùng sửa `lib/features/notifications/presentation/notifications_screen.dart` (phiếu đó đổi danh sách, giữ khối "Bật thông báo"; phiếu này đổi khối đó) và `test/notifications_screen_test.dart` (phiếu đó đổi phần dựng `_Host`); phiếu nào vào sau thì rebase, TASK-149 không khai ngược lại · TASK-150 (file) — cùng sửa `lib/app/app.dart` (dọn bộ đếm khi đổi phiên) và `test/app/sign_out_test.dart`; phiếu nào vào sau thì rebase
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-153` (28/12, sau PR #185), chỉ kể phiếu chưa có mã ở `main`: `lib/core/di/data_overrides.dart` (030, 034, 035, 037, 038, 039, 040, 043, 094, 112, 113, 145, 148, 149, 151, 152) · `pubspec.yaml` (`pubspec.lock` đi theo, script không so file `.lock`; 030, 034, 035, 037, 038, 039, 040, 042, 043, 044, 138, 151, 152) · `lib/core/l10n/strings.dart` (030, 034, 040, 042, 149, 152) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 044, 151, 152) · `docs/tech-stack-deps.md` (138, 151, 152) · `lib/app/app.dart` (094, 150, 152, 154) · `android/app/src/main/AndroidManifest.xml` (035, 044, 152) · `scripts/ci/check-android.sh` (035, 044, 152) · `lib/features/notifications/presentation/notifications_screen.dart`, `test/notifications_screen_test.dart` (149) · `test/app/sign_out_test.dart` (150) · `firebase_push_client.dart`, `push_device.dart`, `test/support/fake_push_client.dart` (152, 154, cùng chuỗi). Các file chung chỉ thêm dòng (provider, package, chuỗi): phiếu vào sau rebase. `MainActivity.kt` chỉ trùng TASK-041 (đã merge)
**Trạng thái**: Nháp 28/12/2026. Sang chốt package, tách ba phiếu, ADR-E12 `Accepted` (journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`). Quy trình cỡ L (rule 11): thêm package, `AndroidManifest.xml`, token FCM nhạy cảm, Data safety.

## 1. Mục đích & Phạm vi

App chưa nhận được thông báo đẩy. Backend staging đã gửi FCM thật cho máy đã đăng ký (ADR-E12), nhưng app chưa đăng ký máy nào, và nút "Bật thông báo" ở RD-05 đang mở một hộp do app tự vẽ giống hộp của hệ điều hành, không xin quyền thật. Phiếu này cho app nhận đẩy khi đang ở nền hoặc đã tắt.

**Trong phạm vi**
- `deviceId` UUIDv7 sinh một lần, lưu ở kho bảo mật (`flutter_secure_storage`, Keystore).
- Lấy token FCM, đọc trạng thái quyền, `PUT /notification/devices/{deviceId}`: sau khi đăng nhập, khi FCM cấp token mới, sau khi hệ điều hành trả lời quyền, khi app trở lại foreground mà quyền đã đổi, khi đăng xuất lỗi và người dùng ở lại.
- RD-05e "Bật thông báo" mở **hộp xin quyền thật của Android** (RD-05f, Android 13+); bỏ hộp tự vẽ.
- Đăng xuất: `DELETE` trước `POST /account/sign-out`, rồi xoá token FCM trên máy dù `DELETE` lỗi. Phiên hết hạn, xoá tài khoản: chỉ xoá token trên máy.
- App ở nền hoặc đã tắt: hệ điều hành tự hiện thông báo từ phần `notification` của FCM; app không làm gì thêm.
- Khai quyền `POST_NOTIFICATIONS`; nới `scripts/ci/check-android.sh` cho đúng các quyền đo được trên manifest gộp; cập nhật rule 02 và `docs/tech-stack-deps.md` (ghim `firebase_messaging`, `flutter_secure_storage`).
- Ba bước thử của ADR-E12 chạy trên máy thật (TC-T153-12).

**Ngoài phạm vi**
- Bấm thông báo đánh dấu đã đọc, mở RD-05: TASK-154. Banner khi app đang mở, kênh, biểu tượng: TASK-152 (CR-017, ký 30/12/2026). Ở phiếu này bấm vào thông báo chỉ mở app như Android mặc định.
- Hộp thông báo đọc từ staging: TASK-149 (PR #185), số chưa đọc ở chuông: TASK-150. Khối "Bật thông báo" do phiếu này đổi, TASK-149 giữ nguyên khối đó.
- Công tắc từng loại thông báo (RD-39, `/notification/settings`): đã có ở TASK-102.
- Nhắc 30 phút trên màn khoá (RD-05g, FR-NN-90): Backend chưa gửi.
- Mở Cài đặt hệ thống khi người dùng đã từ chối hẳn: page spec không có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:1079`) | FR-KP-77: AC-KP-77.1 (chỉ xin khi bấm bật); AC-CD-53.4 (`PRD.md:807`, cùng ý). R-13.1, R-13.3 (đăng xuất). NFR-06 (quyền đúng lúc), NFR-02 (không log token) |
| FEATURE-LIST v1.6 | F-77 (Thông báo đẩy) |
| USERFLOW v1.2 | R-13.1 |
| Design | `afp-design/app/pages/rd-05-thong-bao.md`: "Bố cục" (khối "Nhắc trước 30 phút", hộp xin quyền của hệ điều hành), "Trạng thái" (Cho phép, không cho phép), "Tiêu chí hiển thị" dòng 1, mã khung RD-05e, 05f · export `afp-design/app/exports/screens/rd-05-thong-bao.png`, `rd-05-thong-bao@states.png` |
| Contract CONSUME | `afp-ecosystem/api-contracts/notification-api.md` v0.1 §1.3 (xin quyền đúng lúc), §2.5, §3.5 (`PushPermission`), §3.6, §4 · `account-api.md` §2.6 (đăng xuất) · thứ tự gỡ máy trước khi đăng xuất: `notification-api.md` §2.5 · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E12 (FCM, `Accepted` 28/12/2026) · ADR-E10 (mở `POST_NOTIFICATIONS`, sửa 28/12/2026) · ADR-E06 (Firebase đã có) · ADR-AP-02 (package) |
| Rule | 02 (kho bảo mật, Data safety) · 03 luật 2, 3, 4 · 04 (không log token; quyền đúng lúc) · 11 (dấu hiệu L) |
| Chain | TASK-154 thêm luồng bấm vào seam `firebase_push_client.dart` của phiếu này; TASK-152 thêm luồng đẩy lúc đang mở, kênh, biểu tượng |

## 3. Yêu cầu chức năng

**FR-T153-1: Mã máy.**
- Lần đầu cần, sinh `deviceId` bằng `generateUuidV7()` (`lib/core/network/uuid_v7.dart`), ghi vào kho bảo mật khoá `push.deviceId`; các lần sau đọc lại. Không ghi `shared_preferences`.
- Đăng xuất, đổi tài khoản, xoá tài khoản: **giữ** `deviceId` (contract: một máy một mã, `PUT` của tài khoản mới chuyển máy sang người đó).
- Kho bảo mật lỗi khi đọc hoặc ghi: không đăng ký lần đó, không báo người dùng; lần kích hoạt sau thử lại.

**FR-T153-2: Đăng ký máy (`PUT`).**
- Kích hoạt: (a) `GET /account/me` thành công lần đầu của mỗi phiên đăng nhập (gồm mở app khi đã đăng nhập); (b) FCM báo token mới; (c) hệ điều hành trả lời hộp quyền (FR-T153-3); (d) app trở lại foreground mà trạng thái quyền khác lần `PUT` thành công trước; (e) `POST /account/sign-out` thất bại, người dùng ở lại (FR-T153-4).
- Thân: `fcmToken` = token FCM hiện tại; `permission` đổi từ trạng thái của `firebase_messaging`: được phép (`authorized`, `provisional`) → `granted`, không được phép → `denied` nếu app đã từng xin quyền, `unknown` nếu chưa từng xin; `platform` = `android`; `appVersion` = `versionName` của gói (dạng `X.Y.Z`; phần `+build` nếu có thì bỏ).
- Cờ "đã từng xin": ghi `true` vào kho bảo mật khoá `push.permissionAsked` ngay khi gọi xin quyền ở FR-T153-3 (cùng seam với `push.deviceId`, không thêm file); không xoá khi đăng xuất. Lý do: trên Android `firebase_messaging` chỉ trả được phép hoặc bị từ chối, máy Android 13+ chưa hỏi cũng ra bị từ chối; cần cờ này mới gửi đúng `unknown` (contract §3.5).
- Một lúc chỉ một lời gọi; kích hoạt mới tới khi đang gọi ⇒ gọi lại một lần sau khi xong, với giá trị mới nhất.
- Lỗi (mạng, 5xx, 422): không báo người dùng, không thử lại ngay; lần kích hoạt sau gọi lại. Không có token FCM (Firebase chưa cấu hình, máy không có Google Play services): không gọi.
- Chưa đăng nhập: không gọi.

**FR-T153-3: Xin quyền ở RD-05e.**
- Khối "Nhắc trước 30 phút" hiện khi trạng thái quyền **thật** khác `granted` (đọc khi mở màn và khi app trở lại foreground), thay cho cờ `LaunchStore.notificationsOn` đang tự ghi.
- Bấm "Bật thông báo": gọi xin quyền của `firebase_messaging` ⇒ Android 13+ hiện hộp của hệ điều hành (RD-05f). Bỏ `AlertDialog` tự vẽ trong `_askPermission` và ba chuỗi chỉ hộp đó dùng (`noticePermissionAsk`, `noticePermissionAllow`, `noticePermissionDeny`).
- Kết quả `granted`: ẩn khối, snackbar "Sẽ nhắc bạn 30 phút trước mỗi hoạt động", `PUT` với `granted`. Kết quả khác: giữ khối, snackbar "Lịch trình vẫn dùng được như thường", `PUT` với `denied`.
- `LaunchStore.notificationsOn` ghi theo kết quả thật để các chỗ khác đang đọc cờ này không đổi hành vi.
- Phiếu này chỉ xin quyền ở RD-05e (AC-KP-77.1): không xin lúc mở app, lúc đăng nhập, lúc tạo chuyến. Hỏi quyền khi bật công tắc đầu tiên ở RD-39 (AC-TK-12.2) và dòng "Đang tắt" (AC-TK-12.3) không thuộc phiếu này, xem §11 Q5.

**FR-T153-4: Đăng xuất và kết thúc phiên.**
- `_signOut` (`lib/app/app.dart`): trước `authRepository.signOut()`, gọi `DELETE /notification/devices/{deviceId}` với hạn chờ 5 giây; `200` hoặc `404 NOTIFICATION_DEVICE_NOT_FOUND` coi như đã gỡ; lỗi khác, hết hạn chờ: vẫn đi tiếp. Sau đó xoá token FCM trên máy (`deleteToken`) trong mọi trường hợp.
- `POST /account/sign-out` thất bại, người dùng ở lại (`_cancelEnding`): gọi `PUT` ngay với token mới (kích hoạt (e) của FR-T153-2), để máy không mất đẩy tới lần mở app sau.
- Phiên hết hạn (`_closeSession`), xoá tài khoản (`_endClosedSession`): không gọi `DELETE` (không còn phiên); chỉ xoá token FCM trên máy.
- Sau khi đăng nhập lại (cùng hoặc khác tài khoản): FR-T153-2 (a) gọi `PUT` với token mới.

**FR-T153-5: Ranh giới package (rule 03 luật 4).**
- `lib/core/firebase/firebase_push_client.dart`: file **duy nhất** import `firebase_messaging`. Cung cấp: lấy token, xoá token, luồng token mới, đọc trạng thái quyền, xin quyền. Firebase chưa khởi tạo được: seam tự bắt lỗi của `FirebaseMessaging.instance` (không nhận cờ từ `initFirebase`, không sửa `lib/main*.dart`, không import `firebase_core`), mọi hàm trả "không có" và không ném lỗi.
- `lib/core/security/secure_key_value_store.dart`: file duy nhất import `flutter_secure_storage`.
- `lib/core/platform/app_version.dart` + `MainActivity.kt`: kênh `vn.travelconnect.app/app_info` trả `versionName` ở **mọi** flavor (kênh `debug_tools/device` hiện chỉ có ở dev, staging).

**FR-T153-6: Manifest, kiểm CI, tài liệu dependency.**
- `AndroidManifest.xml` khai `android.permission.POST_NOTIFICATIONS`.
- Build `devDebug`, đọc manifest gộp, liệt kê mọi quyền mới do `firebase_messaging` thêm; `scripts/ci/check-android.sh` cho phép đúng danh sách đó cộng `POST_NOTIFICATIONS`, không hơn.
- Rule 02: dòng "Thông báo đẩy FCM … chờ ADR-AP" đổi thành đã duyệt (ADR-E12, ADR-AP-02), ghi version ghim và danh sách quyền đo được. `docs/tech-stack-deps.md`: thêm dòng `firebase_messaging` (version, license, người duyệt), ghim `flutter_secure_storage`, dòng "Thông báo đẩy FCM" ở bảng ADR-AP ghi đã duyệt.

## 4. Giao diện & Trạng thái

Design page và export ở §2. Phiếu này chỉ đổi khối xin quyền ở thẻ Tất cả; phần còn lại của RD-05 giữ nguyên (dữ liệu mẫu). Token từ `AppColors`, `AppTypography`; chữ dùng chuỗi đã có ở `lib/core/l10n/strings.dart`, không thêm chuỗi mới.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-05e | Quyền chưa hỏi hoặc bị từ chối | Khối "Nhắc trước 30 phút", "Bật thông báo để không lỡ giờ đi.", nút "Bật thông báo" | Bấm ⇒ hộp của hệ điều hành |
| RD-05f | Hộp xin quyền | Hộp của **Android** (chữ do hệ điều hành) | Cho phép / Không cho phép |
| RD-05 | Đã cho phép | Không có khối; snackbar "Sẽ nhắc bạn 30 phút trước mỗi hoạt động" lúc vừa cho phép | — |
| RD-05e | Không cho phép | Giữ khối; snackbar "Lịch trình vẫn dùng được như thường" | Bấm lại được; Android đã từ chối hẳn thì hộp không hiện, kết quả vẫn là không cho phép |
| — | Android 12 trở xuống | Không có hộp; quyền theo cài đặt hệ thống (mặc định cho phép) ⇒ thường không có khối | — |
| — | Đang tải, rỗng, lỗi, mất mạng | Giữ nguyên hiện tại: hộp thông báo chưa đọc từ máy chủ ở phiếu này. Đăng ký máy chạy nền, không có trạng thái trên màn | — |

Trợ năng: nút "Bật thông báo" giữ vùng chạm ≥ 48dp như hiện tại.

## 5. Giao diện tích hợp & Dữ liệu

### `PUT /api/app/v1/notification/devices/{deviceId}` (`notification-api.md` v0.1 §2.5)

Auth Bearer. Không cần `Idempotency-Key` (PUT tự idempotent). Gọi bằng `ApiClient.put`.

| Vị trí | Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|---|
| path | `deviceId` | UUIDv7 | ✔ | | FR-T153-1 |
| body | `fcmToken` | string | ✔ | 1–4096 ký tự; nhạy cảm, không log | Token FCM |
| body | `permission` | enum `PushPermission` | ✔ | `granted` · `denied` · `unknown` | FR-T153-2 |
| body | `platform` | string | ✔ | `android` | `android` |
| body | `appVersion` | string | ✔ | `X.Y.Z` | `versionName` |

Response `200` `{ success, data: { deviceId: UUIDv7, permission: string, updatedAt: ISO UTC } }`. App chỉ cần `success`; không đọc `data`.

### `DELETE /api/app/v1/notification/devices/{deviceId}` (§2.5)

Auth Bearer, không thân. Response `200` `{ success, data: { deviceId, deleted: true } }`. App không đọc `data`.

### Thông điệp đẩy (§3.6)

App không đọc ở phiếu này: hệ điều hành hiện phần `notification` (câu cố định §3.3) khi app ở nền hoặc đã tắt.

## 5b. Data model & Migration

n/a: không có CSDL cục bộ. Hai khoá trong kho bảo mật: `push.deviceId` (chuỗi UUIDv7) và `push.permissionAsked` (`"true"` hoặc không có), cả hai giữ qua đăng xuất, nằm trong vùng đã loại khỏi sao lưu (`data_extraction_rules.xml` loại cả `sharedpref`, `file`).

## 6. Quy tắc nghiệp vụ & Biên

- Chưa từng bấm "Bật thông báo" ⇒ không bao giờ có hộp xin quyền (AC-KP-77.1), kể cả khi `PUT` gửi `unknown`.
- `PUT` với `unknown` hoặc `denied` vẫn gửi: Backend biết máy, không đẩy (contract §2.5).
- Đổi tài khoản trên cùng máy: cùng `deviceId`, token mới (đã xoá token cũ lúc đăng xuất) ⇒ Backend chuyển máy sang tài khoản mới.
- Token FCM không vào nhật ký gỡ lỗi, báo lỗi, Crashlytics: nhật ký gỡ lỗi (dev, staging) che `fcmToken` bằng mẫu `token` sẵn có ở `DebugLogRedactor`; TC-T153-9 kiểm. `deviceId` là mã ngẫu nhiên của lượt cài, không gắn người: được hiện trong path của §2.5 ở nhật ký gỡ lỗi dev, staging (bản prod không có nhật ký này); không đưa vào báo lỗi, Crashlytics.
- Người dùng tắt thông báo trong Cài đặt Android khi app ở nền ⇒ lúc trở lại foreground, trạng thái thành `denied` ⇒ `PUT` (kích hoạt d) và hiện lại khối RD-05e.
- `DELETE` không được làm đăng xuất chậm quá 5 giây.
- Firebase chưa cấu hình (máy dev không có `google-services.json`): app chạy như cũ, khối RD-05e bấm được, kết quả là không cho phép.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | (`account-api.md` §4.1) | | Không báo người dùng; không thử lại ngay |
| `NOTIFICATION_DEVICE_NOT_FOUND` | 404 | Máy này chưa đăng ký nhận thông báo. | This device isn't registered for notifications. | Ở `DELETE`: coi như đã gỡ |
| Mã 401 của phiên | 401 | | | Theo luồng phiên hiện có; `PUT` bỏ qua |
| Mất mạng, 5xx | — | | | Không báo; lần kích hoạt sau gọi lại |

## 8. NFR liên quan

- NFR-06: chỉ xin quyền khi bấm "Bật thông báo"; từ chối thì app dùng như thường.
- NFR-02, rule 04: không log token FCM (`deviceId` chỉ ở path, xem §6).
- Đăng xuất chậm thêm tối đa 5 giây.
- Google Play: Data safety khai "Mã thiết bị hoặc mã khác" chia sẻ với Google cho thông báo (`notification-api.md` §3.6) trước track đầu tiên có bản này; `POST_NOTIFICATIONS` xin đúng lúc.

## 9. Acceptance Criteria (EARS)

- AC-T153-1: WHEN người dùng đăng nhập xong (hoặc mở app khi đã đăng nhập) và có token FCM THE SYSTEM SHALL gọi `PUT /notification/devices/{deviceId}` với `deviceId` lưu ở kho bảo mật, token FCM, trạng thái quyền, `platform = android`, `appVersion` dạng `X.Y.Z`.
- AC-T153-2: WHEN FCM báo token mới THE SYSTEM SHALL gọi lại `PUT` với token mới.
- AC-T153-3: WHILE người dùng chưa bấm "Bật thông báo" THE SYSTEM SHALL không mở hộp xin quyền thông báo ở bất cứ đâu.
- AC-T153-4: WHEN người dùng bấm "Bật thông báo" ở RD-05 THE SYSTEM SHALL mở hộp xin quyền của hệ điều hành, rồi gọi `PUT` với `granted` hoặc `denied` theo câu trả lời và hiện snackbar tương ứng.
- AC-T153-5: WHEN người dùng đăng xuất THE SYSTEM SHALL gọi `DELETE /notification/devices/{deviceId}` trước `POST /account/sign-out` và xoá token FCM trên máy kể cả khi `DELETE` lỗi hoặc quá 5 giây.
- AC-T153-6: WHEN app trở lại foreground và trạng thái quyền khác lần `PUT` thành công trước THE SYSTEM SHALL gọi `PUT` với trạng thái mới.
- AC-T153-7: IF Firebase chưa khởi tạo được THEN THE SYSTEM SHALL không gọi `PUT`, không ném lỗi, và mọi màn chạy như trước.
- AC-T153-8: WHEN app ở nền hoặc đã tắt và Backend gửi đẩy cho máy `granted` THE SYSTEM SHALL để hệ điều hành hiện thông báo với câu cố định nhận được.
- AC-T153-9: WHEN phiên hết hạn hoặc tài khoản bị xoá THE SYSTEM SHALL xoá token FCM trên máy và không gọi `DELETE /notification/devices/{deviceId}`.
- AC-T153-10: IF `POST /account/sign-out` thất bại và người dùng ở lại THEN THE SYSTEM SHALL gọi lại `PUT` với token FCM mới.
- AC-T153-11: WHILE app chưa từng xin quyền thông báo THE SYSTEM SHALL gửi `permission = unknown` dù hệ điều hành báo không được phép.

## 10. Test Cases

Cỡ L (rule 11): commit `test(TASK-153)` đỏ trước, rồi `feat(TASK-153)`. Fake seam ở `test/support/fake_push_client.dart` (token, quyền, luồng token mới, đếm số lần xin quyền, xoá token). Repository dùng `ApiClient` với `HttpClientAdapter` giả như các test repository khác. Các ca cũ ở `test/notifications_screen_test.dart` đang dựng màn với `LaunchStore(notificationsOn: true)` (dòng 64) và hai ca "e" (dòng 204, 210): sau FR-T153-3 khối đi theo quyền thật, nên các ca này tiêm fake seam (mặc định `granted`, ca hiện khối thì `denied`); kỳ vọng không đổi, không phải Type B.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T153-1 | Kho bảo mật rỗng, gọi đăng ký hai lần | Lần đầu sinh UUIDv7 và ghi `push.deviceId`; lần hai đọc lại cùng giá trị; hai `PUT` cùng path | — |
| TC-T153-2 | Repository `PUT` | Đúng path, method `PUT`, thân đúng 4 field, không có `Idempotency-Key`; `permission` đổi đúng cho `authorized`, `provisional`, `denied`, `notDetermined` | — |
| TC-T153-3 | Controller: đăng nhập xong, có token | Một `PUT`; fake chưa bị gọi xin quyền (AC-KP-77.1) | — |
| TC-T153-4 | Controller: token mới; hai kích hoạt sát nhau | `PUT` với token mới; kích hoạt thứ hai chờ, gọi một lần với giá trị mới nhất | — |
| TC-T153-5 | Controller: trở lại foreground, quyền `granted` → `denied`; quyền không đổi | Đổi: một `PUT` `denied`; không đổi: không gọi | — |
| TC-T153-6 | Controller: Firebase chưa sẵn (fake trả "không có token") | Không `PUT`, không lỗi | — |
| TC-T153-7 | Widget RD-05: quyền `unknown`, bấm "Bật thông báo", fake trả `granted`; rồi lại với `denied` | `granted`: khối ẩn, snackbar "Sẽ nhắc bạn…", `PUT granted`, `LaunchStore.notificationsOn == true`. `denied`: khối còn, snackbar "Lịch trình vẫn dùng được…", `PUT denied`. Không có `AlertDialog` nào của app | SP-27 |
| TC-T153-8 | Đăng xuất (`test/app/sign_out_test.dart`): `DELETE` trả `200`; trả `404`; ném lỗi mạng; treo quá 5 giây | Cả bốn: `DELETE` gọi trước `POST /account/sign-out`; `deleteToken` được gọi; đăng xuất xong như cũ | SP-22 |
| TC-T153-9 | Trong `remote_push_device_repository_test.dart`: đưa thân `PUT` mẫu qua `DebugLogRedactor` | `fcmToken` thành `***`; `platform`, `appVersion` giữ nguyên (không sửa test của redactor, tránh đụng TASK-146, 151) | — |
| TC-T153-10 | Phiên hết hạn và xoá tài khoản | Không gọi `DELETE`; `deleteToken` được gọi | — |
| TC-T153-11 | staging (chỉ chạy khi có `API_BASE_URL`, `STAGING_ID_TOKEN`): `PUT` với `deviceId` mới và token thử `"tc-t153-staging"`, `unknown`; rồi `DELETE` hai lần | `PUT` `Ok`; `DELETE` lần một `Ok`, lần hai `NOTIFICATION_DEVICE_NOT_FOUND` (404) | — |
| TC-T153-12 | Máy thật Android 13+ (thủ công, ba bước thử của ADR-E12): bấm "Bật thông báo" → Cho phép; tài khoản khác thích bài của tài khoản này khi app ở nền, rồi khi đã tắt; gửi lặp cùng thông báo; gỡ app rồi gửi | Hiện thông báo cả hai lần; gửi lặp thay dòng cũ, không thêm dòng; sau khi gỡ, Backend ghi `UNREGISTERED` và gỡ máy (xem log staging). Cài lại, đăng nhập, đăng xuất rồi cho tài khoản kia thích lại: không nhận thông báo của tài khoản cũ (bước cuối SP-27). Ghi kết quả từng bước vào journal của phiếu | SP-27 |
| TC-T153-13 | `bash scripts/ci/check-android.sh devDebug` sau `flutter build apk --flavor dev --debug` | Thoát 0; quyền mới trong manifest gộp đúng danh sách ghi ở rule 02 | — |
| TC-T153-14 | Đăng xuất: `DELETE` `200`, `POST /account/sign-out` lỗi mạng | `deleteToken` gọi; người dùng ở lại; một `PUT` ngay sau đó với token mới | SP-22 |
| TC-T153-15 | Repository/controller: Android 13+ chưa từng xin (fake trả bị từ chối, `push.permissionAsked` rỗng); rồi sau khi xin và bị từ chối | Lần một `permission = unknown`; lần hai `denied` và `push.permissionAsked == true` | — |

**Map TEST_PLAN:** SP-22 (đăng xuất), SP-27 (mới: bật thông báo, nhận đẩy khi app ở nền).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** package `firebase_messaging` (+ `flutter_local_notifications` ở TASK-152), tách phiếu (sau lần chấm một: 153, 154, 152 cho đẩy; 151 cho ảnh; số 149, 150 cũ nhường cho hộp thông báo PR #185), ADR-E12 `Accepted` chưa thử máy thật; journal `2026-12-28-noi-day-va-tai-anh.md`.

- **Q1, đổi giá trị test cũ (Type B), Sang đã duyệt 28/12/2026** (journal `2026-12-28-noi-day-va-tai-anh.md`, mục "Lời chốt sau lần chấm một"; hard rule #3 treo theo `00-authority` §A, chỉ cho hai ca dưới; số dòng tính trên `main` `e8bf937`, nếu TASK-149 vào trước thì dò theo tên ca): hộp tự vẽ bị bỏ (FR-T153-3), nên hai ca đang kỳ vọng chữ của hộp đó:

| Test | Đang kỳ vọng | Đề xuất |
|---|---|---|
| `test/notifications_screen_test.dart:214` ("f: xin quyền chỉ hỏi khi bấm bật, cho phép thì lưu và ẩn thẻ") | Sau khi bấm "Bật thông báo" thấy `noticePermissionAsk`, `noticePermissionAllow`, `noticePermissionDeny`; bấm `noticePermissionAllow` | Không có `AlertDialog` của app; fake seam đếm một lần xin quyền và trả `granted`; giữ các kỳ vọng còn lại (`notificationsOn` true, khối ẩn, snackbar "Sẽ nhắc bạn…") |
| `test/notifications_screen_test.dart:226` ("f: không cho phép thì giữ tắt và vẫn hiện thẻ") | Bấm `noticePermissionDeny` | Fake trả `denied`; giữ các kỳ vọng còn lại |

  Lý do: page spec ghi hộp quyền "là của hệ điều hành" (Component); hộp tự vẽ chỉ là chỗ tạm.
- **Q2, cờ `LaunchStore.notificationsOn`:** đề xuất giữ cờ, ghi theo kết quả thật (FR-T153-3), vì `test/app/sign_out_test.dart:317` kỳ vọng cờ còn sau đăng xuất (quyền là của máy, không của tài khoản). Đường khác: bỏ cờ, đọc thẳng quyền ở mọi nơi (sửa thêm `launch_store.dart` và test sign-out). Không quyết thì giữ cờ.
- **Q3, quyền nội bộ do `firebase_messaging` thêm:** chưa đo; theo tài liệu FlutterFire có thể gồm `WAKE_LOCK`, `com.google.android.c2dm.permission.RECEIVE`, và chính SDK có thể đã khai `POST_NOTIFICATIONS`. Đo ở FR-T153-6 rồi ghi rule 02; quyền nào ngoài nhóm FCM ⇒ dừng, hỏi.
- **Q4, `appVersion`:** chọn kênh nền tảng ở source set `main` (ADR-AP-02) thay vì `--dart-define=APP_VERSION` (phải sửa mọi lệnh build và CI) hay `package_info_plus` (package mới). `versionName` theo tag `app-vX.Y.Z` (ADR-E10); bản dev có thể là `1.0.0`.
- **Giả định:** trên Android `firebase_messaging` chỉ trả `authorized` hoặc `denied` (Android 13+ chưa hỏi cũng `denied`), nên dùng cờ `push.permissionAsked` (FR-T153-2). Đo lại ở bước đầu khi code; nếu plugin có trả `notDetermined` thì vẫn đổi thành `unknown`.
- **Biểu tượng nhỏ của thông báo:** phiếu này chưa khai `default_notification_icon`, Android dùng biểu tượng app (có thể thành ô trắng trên thanh trạng thái). Biểu tượng đơn sắc và kênh mặc định đi cùng phiếu kênh, banner (TASK-152 FR-T152-3).
- **Q5, AC-TK-12.2, 12.3 (PRD.md:252-253), Sang chốt 28/12/2026 đi phiếu riêng sau phiếu này (dashboard J25):** TASK-102 dời hai AC này sang "làm cùng FR-KP-77". Phiếu này đã đủ 24 file nên không ôm thêm. Đề xuất phiếu riêng: dòng Thông báo ở RD-39 đọc quyền thật qua seam của phiếu này ("Đang tắt"), hỏi quyền khi bật công tắc đầu tiên (công tắc đang ẩn vì staging thiếu, B-19). Đã ghi `JOBS` J25.
- **Data safety:** khai trước track Google Play đầu tiên có bản này (rule 02); không chặn merge.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa
- `scripts/ci/check-android.sh` — sửa
- `docs/tech-stack-deps.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `lib/core/firebase/firebase_push_client.dart` — tạo mới
- `lib/core/security/secure_key_value_store.dart` — tạo mới
- `lib/core/platform/app_version.dart` — tạo mới
- `lib/core/shared/push_device/domain/push_device.dart` — tạo mới
- `lib/core/shared/push_device/data/push_device_api.dart` — tạo mới
- `lib/core/shared/push_device/data/remote_push_device_repository.dart` — tạo mới
- `lib/core/shared/push_device/state/push_registration_controller.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/app/app.dart` — sửa
- `lib/features/notifications/presentation/notifications_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa (bỏ ba chuỗi của hộp tự vẽ)
- `test/support/fake_push_client.dart` — tạo mới
- `test/core/shared/push_device/push_registration_controller_test.dart` — tạo mới
- `test/core/shared/push_device/remote_push_device_repository_test.dart` — tạo mới
- `test/notifications_screen_test.dart` — sửa
- `test/app/sign_out_test.dart` — sửa
- `test/staging/push_device_staging_test.dart` — tạo mới
