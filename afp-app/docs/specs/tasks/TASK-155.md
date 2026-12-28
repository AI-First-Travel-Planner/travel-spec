# TASK-155: Quyền thông báo ở Cài đặt — dòng "Đang tắt", khối "Bật thông báo", hỏi quyền khi bật công tắc đầu

**Complexity**: M (công ~5h; quy trình cỡ L theo rule 11 vì chạm quyền máy) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: none. Phiếu này nối tiếp CH-153-day nhưng không thuộc chuỗi đó: dùng seam và luồng xin quyền của TASK-153 (1/3); TASK-154, TASK-152 không liên quan
**Dependencies**: TASK-153 (blocks) — seam `lib/core/firebase/firebase_push_client.dart` (đọc và xin quyền), khoá `push.permissionAsked`, `PUT /notification/devices/{deviceId}` sau khi hệ điều hành trả lời (kích hoạt c), `test/support/fake_push_client.dart`. Tất cả do 153 tạo · TASK-102 (blocks, đã merge) — màn con Thông báo RD-39e, `notificationSettingsControllerProvider`, `PATCH /notification/settings` · TASK-149 (file) — cùng sửa `lib/features/notifications/presentation/notifications_screen.dart` (chỉ khi phải chuyển luồng xin quyền, §11 Q2) và `lib/core/l10n/strings.dart`; phiếu nào vào sau thì rebase · `notification-api.md` v0.1 §1.3, §2.5, §2.6 (contract, đã ký; staging có `GET`, `PATCH /notification/settings` và `PUT /notification/devices/{deviceId}`, kiểm `/v3/api-docs` 28/12)
**Parallel**: no — `blocks` bởi TASK-153. `task-collision.sh "Hoàn thiện" TASK-155` (28/12), chỉ kể phiếu chưa có mã ở `main`: `push_registration_controller.dart` (153) · `notifications_screen.dart` (149, 153; chỉ sửa khi phải chuyển luồng xin quyền, §11 Q2) · `lib/core/l10n/strings.dart` (030, 034, 040, 042, 149, 152, 153; chỉ thêm hai hằng, phiếu vào sau rebase). `settings_screen.dart`, `notifications_settings_screen.dart` và test của nó chỉ trùng TASK-102, 103 đã merge
**Trạng thái**: Nháp 28/12/2026. Sang chốt bốn điểm trong phiên (journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`, mục "Phiếu J25"): gộp design và PRD ở AC-TK-12.2; "Đang tắt" khi quyền khác `granted`; từ chối hẳn thì xử lý như TASK-153; phiếu nằm trong PR spec #186. Không thêm package, không sửa manifest, Gradle hay mã native.

## 1. Mục đích & Phạm vi

TASK-153 cho nút "Bật thông báo" ở hộp thông báo (RD-05e) mở hộp xin quyền thật của Android. Ở Cài đặt (RD-39) người dùng vẫn chưa biết máy đang chặn thông báo, và màn con Thông báo cũng chưa có chỗ xin quyền. Phiếu này làm hai AC còn lại của FR-TK-12 mà TASK-102 đã dời sang phiếu sau:
- AC-TK-12.3: chưa có quyền thì dòng "Thông báo" ở RD-39 ghi "Đang tắt".
- AC-TK-12.2: bật công tắc đầu tiên lúc chưa có quyền thì mới hỏi quyền. Màn con cũng có khối "Thông báo đang tắt" kèm nút "Bật thông báo" như design.

**Trong phạm vi**
- Một trạng thái quyền dùng chung ở `core`: đọc khi mở, khi app trở lại foreground, sau mỗi lần xin quyền.
- Dòng "Thông báo" ở RD-39 ghi "Đang tắt" theo trạng thái đó.
- Màn con Thông báo (RD-39e): khối "Thông báo đang tắt" có nút "Bật thông báo"; công tắc vẫn bấm được; bật công tắc lúc chưa từng xin quyền thì hỏi quyền.
- Sau mỗi lần hệ điều hành trả lời: `PUT /notification/devices/{deviceId}` theo luồng của TASK-153 (không viết lời gọi riêng).

**Ngoài phạm vi**
- Bốn công tắc chưa có trong contract (Nhắc lịch, Trễ giờ và thời tiết, Lời mời và yêu cầu, Tin nhắn): vẫn ẩn như TASK-102 (B-19).
- Mở trang thông báo của app trong Cài đặt Android khi đã bị từ chối hẳn: không làm (Sang chốt 28/12, điểm 3).
- Khối RD-05e ở hộp thông báo: TASK-153. Phiếu này chỉ chuyển luồng xin quyền lên `core` nếu lúc đó luồng còn nằm trong màn RD-05 (FR-T155-1), không đổi hành vi RD-05.
- Nhãn "Đang bật" hoặc "Đang tắt" ở Quyền riêng tư (RD-47, TASK-102 FR-4): nhãn đó nói về công tắc trong app, không về quyền của máy (TASK-102 §11 A3). Giữ nguyên.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:246-257`) | FR-TK-12: AC-TK-12.2, AC-TK-12.3. R-13.1 (xin quyền đúng lúc) |
| PRD v0.9 (`docs/rd-spec/PRD.md:1079-1087`) | FR-KP-77: AC-KP-77.1 (chỉ xin khi người dùng bấm bật) |
| FEATURE-LIST v1.6 | F-12 (loại thông báo), F-77 (thông báo đẩy) |
| NFR | NFR-06 (quyền đúng lúc, từ chối vẫn dùng được), NFR-02 (không log token), NFR-11 (trình đọc màn hình) |
| Design | `afp-design/app/pages/rd-39-cai-dat.md`: "Bố cục" dòng "Thông báo", bên phải ghi "Đang tắt" khi chưa có quyền; "Màn con Thông báo" khối "Thông báo đang tắt", "Bật để không lỡ giờ đi.", nút "Bật thông báo"; "Tiêu chí hiển thị" dòng cuối (vênh với FR-T155-4, xem §11 Q1); mã khung RD-39, RD-39e · export `afp-design/app/exports/screens/rd-39-cai-dat.png`, `rd-39-cai-dat@states.png` · prototype `spikes/design/man-39.js:41`, `:53-54` · snackbar sau khi xin quyền lấy từ `afp-design/app/pages/rd-05-thong-bao.md` mục "Trạng thái" dòng "Cho phép, không cho phép" |
| Contract CONSUME | `afp-ecosystem/api-contracts/notification-api.md` v0.1 §1.3 (xin quyền đúng lúc), §2.5 (`PUT` khi trạng thái quyền đổi), §2.6, §3.4, §3.5 (`PushPermission`) · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E12 (đẩy qua FCM) · ADR-AP-02 (`firebase_messaging`, seam) |
| Rule | 03 luật 2, 3, 4, 5 · 04 (quyền đúng lúc, 4 trạng thái, trợ năng) · 08 · 11 (dấu hiệu L: quyền máy) |
| Phiếu liên quan | TASK-153 cấp seam, cờ `push.permissionAsked`, luồng xin quyền và `PUT`; TASK-102 cấp màn con và công tắc |

## 3. Yêu cầu chức năng

**FR-T155-1: Trạng thái quyền dùng chung.**
- Tạo `lib/core/shared/push_device/state/push_permission_controller.dart`. Controller này giữ hai giá trị: quyền của máy là `granted` hay chưa (theo cách đổi của TASK-153 FR-T153-2: `authorized`, `provisional` là `granted`), và app đã từng xin quyền chưa (khoá `push.permissionAsked`).
- Đọc khi tạo, khi app trở lại foreground (`AppLifecycleState.resumed`) và sau mỗi lần xin quyền. Seam trả "không có" (Firebase chưa cấu hình) hoặc lỗi: coi là chưa `granted`, không ném lỗi. Đọc cờ lỗi: coi là đã từng xin, để công tắc không tự mở hộp quyền (§6).
- Hàm xin quyền chỉ có **một** cho cả RD-05 và RD-39, theo đúng FR-T153-3: ghi cờ, gọi xin quyền của seam, báo `push_registration_controller.dart` gọi `PUT` (kích hoạt c), đọc lại trạng thái, trả về `granted` hay không.
  - Nếu TASK-153 đã đặt hàm này trong `push_registration_controller.dart`: controller mới gọi lại hàm đó, không viết lại.
  - Nếu hàm còn nằm trong `notifications_screen.dart`: chuyển nó vào controller mới, rồi RD-05 gọi controller. Hành vi RD-05 giữ nguyên: TC-T153-7 vẫn xanh, không sửa kỳ vọng.
- Màn gọi xin quyền ghi `LaunchStore.notificationsOn` theo kết quả, như RD-05 (TASK-153 §11 Q2).

**FR-T155-2: Dòng "Thông báo" ở RD-39.**
- Quyền khác `granted`, gồm cả lúc chưa từng hỏi, thì bên phải dòng ghi "Đang tắt" (`L10n.settingsNotificationsOff`, đã có). Sang chốt 28/12, điểm 2.
- `granted` thì không ghi gì. Đang đọc lần đầu cũng không ghi gì.
- Cập nhật khi quay lại từ màn con Thông báo và khi app trở lại foreground. Không cần mạng.

**FR-T155-3: Khối "Thông báo đang tắt" ở màn con.**
- Quyền khác `granted` thì đầu màn con có khối: nhân vật, tiêu đề "Thông báo đang tắt", câu "Bật để không lỡ giờ đi.", nút "Bật thông báo" (`L10n.noticePermissionTurnOn`, đã có).
- Khối hiện trong cả bốn trạng thái của phần công tắc (đang tải, rỗng, lỗi, mất mạng), vì quyền của máy không cần mạng. `granted` thì không có khối.
- Bấm nút thì gọi hàm xin quyền ở FR-T155-1.
  - `granted`: ẩn khối, snackbar "Sẽ nhắc bạn 30 phút trước mỗi hoạt động" (`L10n.noticePermissionOnToast`).
  - Kết quả khác: giữ khối, snackbar "Lịch trình vẫn dùng được như thường" (`L10n.noticePermissionOffToast`).
  - Android đã từ chối hẳn thì hộp không hiện và kết quả là không cho phép. Xử lý như kết quả khác (Sang chốt 28/12, điểm 3).
- Công tắc **không mờ, không khoá** khi chưa có quyền (Sang chốt 28/12, điểm 1; lệch chữ design, xem §11 Q1). Khoá khi đang lưu vẫn theo TASK-102.
- Dựng khối bằng component của `lib/core/widgets/` (`Mascot`, `AppButton`). Không import `_PermissionCard` hay widget nào của `lib/features/notifications/` (rule 03 luật 3).

**FR-T155-4: Bật công tắc đầu tiên thì hỏi quyền (AC-TK-12.2).**
- Người dùng đổi một công tắc từ tắt sang bật, quyền khác `granted` và app **chưa từng xin** quyền (cờ rỗng). Khi đó app gửi `PATCH` như TASK-102 rồi gọi hàm xin quyền một lần. Hai kết quả độc lập: lỗi lưu không huỷ hộp quyền, từ chối quyền không huỷ lời lưu.
- "Công tắc đầu tiên" nghĩa là lần bật đầu tiên lúc app chưa từng xin, bất kể công tắc nào. Sau đó cờ đã ghi, nên các lần bật sau không hỏi nữa.
- Không hỏi quyền khi tắt công tắc, khi quyền đã `granted`, khi app đã từng xin (kể cả đã bị từ chối). Các trường hợp này chỉ `PATCH`.
- Thứ tự: gửi `PATCH` trước, không chờ kết quả, rồi mở hộp quyền ngay. Mất mạng không làm hộp hiện trễ.
- Bật công tắc lúc controller chưa đọc xong quyền hoặc cờ lần đầu: `PATCH` gửi ngay; việc có hỏi quyền hay không chờ lần đọc đó xong rồi quyết theo kết quả (đọc là việc trên máy, không cần mạng).
- Snackbar kết quả quyền như FR-T155-3. `PATCH` lỗi thì snackbar lỗi có "Thử lại" (TASK-102) thay snackbar quyền, vì lỗi lưu cần người dùng làm tiếp. Snackbar còn lại cuối cùng là snackbar lỗi, dù kết quả quyền về trước hay sau lỗi `PATCH`.

## 4. Giao diện & Trạng thái

Design page, export và prototype ở §2. Token lấy từ `AppColors`, `AppTypography`, `AppSpace`, `AppSize`. Chữ qua `lib/core/l10n/strings.dart`; thêm hai chuỗi mới cho khối (§12), các chuỗi còn lại dùng lại.

| Mã khung | Tình huống | Hiển thị | Hành động |
|---|---|---|---|
| RD-39 | Quyền khác `granted` | Dòng "Thông báo", bên phải "Đang tắt" | Chạm mở màn con |
| RD-39 | `granted`, hoặc đang đọc | Dòng "Thông báo", bên phải trống | Chạm mở màn con |
| RD-39e | Quyền khác `granted` | Khối "Thông báo đang tắt" ở đầu, rồi các nhóm công tắc (bấm được) | "Bật thông báo", hoặc bật một công tắc khi chưa từng xin ⇒ hộp của hệ điều hành |
| RD-39e | Cho phép | Khối ẩn; snackbar "Sẽ nhắc bạn 30 phút trước mỗi hoạt động" | — |
| RD-39e | Không cho phép, hoặc đã từ chối hẳn | Giữ khối; snackbar "Lịch trình vẫn dùng được như thường" | Bấm lại được |
| RD-39e | Android 12 trở xuống | Quyền theo cài đặt hệ thống (mặc định cho phép) ⇒ thường không có khối | — |

**4 trạng thái phần công tắc** (đọc từ máy chủ, giữ theo TASK-102 và MASTER §6): đang tải · rỗng (không loại nào, ẩn các nhóm) · lỗi có "Thử lại" · mất mạng. Khối quyền nằm trên cùng ở cả bốn trạng thái khi quyền khác `granted`.

**Trợ năng:** nút "Bật thông báo" có vùng chạm ≥ 48dp. Chữ 130% ở 360×800, 393×852, 400×650, 430×932 không tràn. Khối đọc được bằng trình đọc màn hình theo thứ tự tiêu đề, câu, nút. Nhãn "Đang tắt" đọc cùng tên dòng.

## 5. Giao diện tích hợp & Dữ liệu

Phiếu này không thêm lời gọi API mới. Hai endpoint dưới đây đã có lớp data, phiếu chỉ gọi lại.

### `PATCH /api/app/v1/notification/settings` (`notification-api.md` v0.1 §2.6) — qua `NotificationSettingsController.setKind` (TASK-102)

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `tripChanges` | boolean | optional | Chỉ gửi công tắc vừa đổi |
| `community` | boolean | optional | Như trên; `null` hoặc field lạ ⇒ `422` |

Response `200` `{ success, data: NotificationSettings }`: `tripChanges: boolean`, `community: boolean` (không nullable; field vắng thì ẩn công tắc, §3.4).

### `PUT /api/app/v1/notification/devices/{deviceId}` (§2.5) — qua luồng của TASK-153 (kích hoạt c)

| Field | Kiểu | Bắt buộc | Giá trị |
|---|---|---|---|
| `fcmToken` | string | ✔ | Token FCM hiện tại |
| `permission` | enum `PushPermission` | ✔ | `granted` · `denied` theo câu trả lời; `unknown` chỉ khi chưa từng xin (§3.5) |
| `platform` | string | ✔ | `android` |
| `appVersion` | string | ✔ | `X.Y.Z` |

Response `200` `{ success, data: { deviceId, permission, updatedAt } }`. Phiếu này không đọc `data`.

## 5b. Data model & Migration

n/a: không có CSDL cục bộ, không thêm khoá. Chỉ đọc khoá `push.permissionAsked` mà TASK-153 tạo trong kho bảo mật. Ghi khoá đó vẫn theo luồng của TASK-153.

## 6. Quy tắc nghiệp vụ & Biên

- **Chưa bấm gì thì không có hộp quyền (AC-KP-77.1):** mở RD-39 hay màn con không tự hỏi. Chỉ hỏi khi bấm "Bật thông báo" hoặc khi bật công tắc lúc chưa từng xin.
- **Quyền là của máy, không của tài khoản:** đổi tài khoản không đặt lại trạng thái hay cờ (TASK-153 FR-T153-2).
- **Bật công tắc khi chưa đọc xong quyền:** không hỏi ngay, chờ đọc xong rồi quyết (FR-T155-4). Đọc cờ lỗi thì coi là đã từng xin, không hỏi; đọc quyền lỗi thì coi là chưa `granted` (FR-T155-1).
- **Bấm nhanh hai công tắc:** TASK-102 khoá cả hai khi đang lưu, nên chỉ lần bật đầu tiên có thể hỏi quyền.
- **Người dùng đổi quyền trong Cài đặt Android khi app ở nền:** lúc trở lại foreground, dòng RD-39 và khối cập nhật theo. `PUT` theo kích hoạt (d) của TASK-153, phiếu này không gọi thêm.
- **Firebase chưa cấu hình** (máy dev không có `google-services.json`): dòng ghi "Đang tắt", khối hiện, bấm nút cho kết quả không cho phép, app không lỗi.
- **Không đọc được cờ:** coi là đã từng xin. Công tắc không tự hỏi, nút "Bật thông báo" vẫn hỏi được.
- **Công tắc và quyền độc lập:** tắt cả hai công tắc khi quyền đã `granted` không làm dòng ghi "Đang tắt". Dòng RD-39 chỉ nói về quyền của máy (§1 ngoài phạm vi).
- **Không log:** trạng thái quyền và token không vào log hay Crashlytics (NFR-02).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | (`account-api.md` §4.1) | | `PATCH`: công tắc về như cũ, snackbar `messageVi` (TASK-102) |
| Mất mạng, 5xx (`PATCH`) | — | | | Công tắc về như cũ, snackbar câu mất mạng hoặc lỗi chung kèm "Thử lại" (TASK-102) |
| Lỗi bất kỳ của `PUT` | — | | | Không báo người dùng; lần kích hoạt sau gọi lại (TASK-153 FR-T153-2) |
| Seam không đọc được quyền | — | | | Coi là chưa `granted`; không báo |
| Mã 401 của phiên | 401 | | | Theo luồng phiên hiện có |

## 8. NFR liên quan

- NFR-06: chỉ hỏi quyền khi người dùng bấm "Bật thông báo" hoặc bật công tắc; từ chối thì công tắc vẫn lưu, app dùng như thường.
- NFR-02: không log token, trạng thái quyền.
- NFR-11 và rule 04: vùng chạm ≥ 48dp, chữ 130% không vỡ bố cục, trình đọc màn hình đọc đúng.
- Google Play: không thêm quyền, không thêm dữ liệu gửi đi (`POST_NOTIFICATIONS` đã khai ở TASK-153).

## 9. Acceptance Criteria (EARS)

- AC-T155-1 (AC-TK-12.3): WHILE quyền thông báo của máy khác `granted` THE SYSTEM SHALL ghi "Đang tắt" bên phải dòng "Thông báo" ở RD-39.
- AC-T155-2: WHILE quyền là `granted` hoặc chưa đọc xong THE SYSTEM SHALL không ghi gì bên phải dòng "Thông báo".
- AC-T155-3: WHEN app trở lại foreground hoặc người dùng quay lại RD-39 từ màn con Thông báo THE SYSTEM SHALL đọc lại quyền và cập nhật dòng "Thông báo".
- AC-T155-4: WHILE quyền khác `granted` THE SYSTEM SHALL hiện khối "Thông báo đang tắt" có nút "Bật thông báo" ở đầu màn con Thông báo và giữ các công tắc bấm được.
- AC-T155-5: WHEN người dùng bấm "Bật thông báo" ở màn con THE SYSTEM SHALL mở hộp xin quyền của hệ điều hành, gọi `PUT /notification/devices/{deviceId}` theo câu trả lời và hiện snackbar tương ứng.
- AC-T155-6 (AC-TK-12.2): WHEN người dùng bật một công tắc lúc quyền khác `granted` và app chưa từng xin quyền THE SYSTEM SHALL lưu công tắc lên máy chủ và mở hộp xin quyền đúng một lần.
- AC-T155-7: IF app đã từng xin quyền, quyền đã `granted` hoặc người dùng tắt công tắc THEN THE SYSTEM SHALL chỉ lưu công tắc, không mở hộp xin quyền.
- AC-T155-8 (AC-KP-77.1): WHILE người dùng chưa bấm "Bật thông báo" và chưa bật công tắc nào THE SYSTEM SHALL không mở hộp xin quyền ở RD-39 và màn con.

## 10. Test Cases

Cỡ L (rule 11): commit `test(TASK-155)` đỏ trước, rồi `feat(TASK-155)`. Dùng `test/support/fake_push_client.dart` của TASK-153 (đặt quyền, đếm số lần xin) và `test/support/fake_notification_settings_repository.dart` của TASK-102.

Hàm dựng màn ở `test/features/profile/presentation/notifications_settings_screen_test.dart` tiêm fake seam trả `granted` mặc định. Lý do: TC-01 đến TC-13 của TASK-102 không hỏi quyền và không đụng kho bảo mật thật. Kỳ vọng của các ca đó không đổi, nên không phải Type B.

Các bộ test cũ khác dựng RD-39 hay màn con mà không ghi đè seam (TC-T155-13) chạy với seam thật. Không có Firebase thì seam trả "không có" và không ném lỗi (TASK-153 FR-T153-5), nên các màn đó hiện "Đang tắt" và khối quyền, nhưng không mở hộp quyền vì các ca này không bật công tắc lúc cờ rỗng. Bộ nào đỏ vì khối mới thì tiêm fake `granted` ở hàm dựng (không sửa kỳ vọng), thêm file đó vào §12 và chạy lại `task-collision.sh`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T155-1 | Controller: fake trả `authorized`; `denied`; "không có" (Firebase chưa sẵn); seam ném lỗi | `granted` · chưa `granted` · chưa `granted` · chưa `granted`, không lỗi | — |
| TC-T155-2 | Controller: app `resumed`, quyền `denied` → `authorized`; rồi `resumed` mà không đổi | Lần một trạng thái thành `granted`; lần hai giữ nguyên | — |
| TC-T155-3 | Controller: gọi xin quyền, fake trả `authorized`; rồi với `denied`; cờ đọc lỗi | Fake đếm một lần xin mỗi lượt; `push.permissionAsked == "true"`; `push_registration_controller` nhận đúng một kích hoạt (c) mỗi lượt; trạng thái theo kết quả. Cờ đọc lỗi: "đã từng xin" | — |
| TC-T155-4 | Widget RD-39: quyền `granted`; `denied`; chưa từng hỏi (fake `denied`, cờ rỗng); đang đọc | Không "Đang tắt" · "Đang tắt" · "Đang tắt" · không nhãn | SP-20 |
| TC-T155-5 | Widget RD-39: vào màn con, bấm "Bật thông báo", fake trả `authorized`, quay lại; rồi fake đổi `denied`, phát `resumed` | Quay lại: hết "Đang tắt". Sau `resumed`: "Đang tắt" | SP-20 |
| TC-T155-6 | Widget màn con: quyền `denied`; phần công tắc **đang tải** · **rỗng** (`data: {}`) · **lỗi** 500 · **mất mạng**; rồi quyền `granted` | Bốn trạng thái: khối hiện trên cùng, phần dưới đúng TASK-102 (`StateView`, "Thử lại"). Trạng thái có dữ liệu: `Switch.onChanged != null`. `granted`: không khối | SP-20 |
| TC-T155-7 | Widget màn con: bấm "Bật thông báo", fake trả `authorized`; rồi `denied`; rồi `denied` không có hộp (từ chối hẳn) | `authorized`: khối ẩn, snackbar "Sẽ nhắc bạn…", `LaunchStore.notificationsOn == true`. Hai ca sau: khối còn, snackbar "Lịch trình vẫn dùng được như thường". Không có `AlertDialog` nào của app | SP-27 |
| TC-T155-8 | Widget màn con: quyền `denied`, cờ rỗng; bật "Người theo dõi và bài mới"; tắt "Thay đổi trong chuyến" rồi bật lại | Lần bật đầu: một `PATCH` `{"community": true}` và fake đếm một lần xin. Tắt rồi bật lại: hai `PATCH`, không xin thêm | SP-20 |
| TC-T155-9 | Widget màn con: cờ đã có, quyền `denied`, bật công tắc; quyền `granted`, bật công tắc; cờ rỗng, tắt công tắc | Cả ba: một `PATCH`, fake không bị gọi xin | — |
| TC-T155-10 | Widget màn con: cờ rỗng, bật công tắc, `PATCH` trả 500, fake trả `authorized`; chạy hai thứ tự: (a) quyền trả trước, `PATCH` lỗi sau; (b) `PATCH` lỗi trước, quyền trả sau | Cả hai thứ tự: công tắc về như cũ; snackbar còn lại là snackbar lỗi có "Thử lại" (không phải snackbar quyền); khối ẩn | — |
| TC-T155-11 | Widget: mở RD-39 rồi màn con, không bấm gì | Fake không bị gọi xin (AC-KP-77.1) | — |
| TC-T155-12 | Widget: RD-39 và màn con khi quyền `denied`, ở 360×800, 393×852, 400×650, 430×932, chữ 130%, sáng và tối | Không tràn; nút "Bật thông báo" ≥ 48dp; dòng ≥ 48dp | — |
| TC-T155-13 | Các ca cũ: `test/features/profile/presentation/notifications_settings_screen_test.dart` TC-01 → TC-13, `test/settings_screen_test.dart`, `test/notifications_screen_test.dart` (TC-T153-7), `test/privacy_delete_test.dart` (ca "d", mở RD-39e từ RD-47), `test/features/profile/presentation/settings_legal_documents_test.dart`, `test/settings_row_alignment_test.dart`, `test/features/profile/presentation/settings_account_card_test.dart`, `test/app/sign_out_test.dart` | Xanh, không sửa kỳ vọng | — |
| TC-T155-14 | Máy thật Android 13+ (thủ công, staging), cài mới. (1) Cài đặt; (2) Thông báo, bật "Người theo dõi và bài mới"; (3) bấm Cho phép, quay lại; (4) tắt thông báo của app trong Cài đặt Android, trở lại app; (5) cài lại, vào Thông báo, bấm "Bật thông báo", chọn Không cho phép | (1) dòng ghi "Đang tắt". (2) hộp quyền của Android hiện. (3) khối ẩn, dòng hết "Đang tắt". (4) dòng ghi "Đang tắt", khối hiện lại. (5) snackbar "Lịch trình vẫn dùng được như thường", công tắc vẫn đổi được. Ghi kết quả từng bước vào journal của phiếu | SP-20, SP-27 |
| TC-T155-15 | Widget màn con: cờ rỗng, quyền `denied`. (a) Fake đọc quyền treo, bật công tắc, rồi cho đọc xong; (b) `PATCH` treo (chưa trả lời), bật công tắc | (a) `PATCH` gửi ngay; fake chưa bị gọi xin khi còn đang đọc, đọc xong thì xin đúng một lần. (b) Fake bị gọi xin ngay, không chờ `PATCH` | — |

**Map TEST_PLAN:** SP-20 (thêm bước: dòng "Thông báo" ghi "Đang tắt" khi chưa có quyền, bật công tắc đầu tiên thì hỏi quyền) · SP-27 (bật thông báo).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026** (bảng hỏi trong phiên, journal mục "Phiếu J25"):
1. **Gộp design và PRD ở AC-TK-12.2:** giữ khối và nút "Bật thông báo" như design. Công tắc không khoá. Bật công tắc lúc chưa từng xin thì hỏi quyền. Đã bị từ chối thì không hỏi lại, công tắc vẫn lưu.
2. "Đang tắt" khi quyền khác `granted`, gồm cả lúc chưa từng hỏi.
3. Từ chối hẳn: như TASK-153, không mở Cài đặt Android.
4. Phiếu nằm trong PR spec #186, commit riêng.

- **Q1, lệch design (đã chốt, ghi vết):** phiếu này đi theo AC-TK-12.2 vì PRD thắng khi vênh (CLAUDE.md "Phạm vi"). Ba dòng design bị treo:
  - `rd-39-cai-dat.md:36`: công tắc "mờ và khoá" khi chưa có quyền (prototype `man-39.js:54` cũng vậy). Phiếu này để công tắc bấm được.
  - `rd-39-cai-dat.md:102`: hộp xin quyền "chỉ hiện khi bấm 'Bật thông báo'". Phiếu này mở thêm khi bật công tắc đầu tiên (FR-T155-4).
  - `rd-05-thong-bao.md:44`: hộp quyền RD-05f "Chỉ mở khi bấm 'Bật thông báo'". Như trên.
  Đề xuất sửa page spec RD-39 và RD-05 cho khớp trong một commit `design(rd-39)` riêng. Chưa sửa thì code đi theo phiếu này; người review mã không sửa ngược theo ba dòng trên.
- **Q2, chỗ đặt luồng xin quyền của TASK-153:** phiếu đó chưa có mã. FR-T155-1 xử lý cả hai khả năng: luồng ở `push_registration_controller.dart` thì gọi lại; luồng ở màn RD-05 thì chuyển lên `core`. Hai file đó ghi ở §12 là "sửa nếu cần". Không đổi thì để nguyên. Khi TASK-153 merge, chốt hai dòng đó thành "sửa" hoặc bỏ, rồi chạy lại lệnh kiểm đụng file trước `/implement-task`.
- **Q3, B-19:** staging chỉ có `tripChanges`, `community`. "Công tắc đầu tiên" áp cho hai công tắc này; bốn công tắc còn lại thêm sau thì tự theo FR-T155-4, không cần sửa thêm.
- **Giả định:** trên Android `firebase_messaging` chỉ trả `authorized` hoặc `denied` (TASK-153 §11). Phiếu này không cần phân biệt "chưa hỏi" để hiện "Đang tắt"; chỉ dùng cờ `push.permissionAsked` cho FR-T155-4.

## 12. Files to Create/Modify

- `lib/core/shared/push_device/state/push_permission_controller.dart` — tạo mới
- `lib/core/shared/push_device/state/push_registration_controller.dart` — sửa (nếu cần, FR-T155-1, §11 Q2)
- `lib/features/notifications/presentation/notifications_screen.dart` — sửa (chỉ khi luồng xin quyền còn trong màn, FR-T155-1, §11 Q2)
- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `lib/features/profile/presentation/notifications_settings_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa (thêm "Thông báo đang tắt", "Bật để không lỡ giờ đi.")
- `test/core/shared/push_device/push_permission_controller_test.dart` — tạo mới
- `test/features/profile/presentation/notifications_settings_screen_test.dart` — sửa
- `test/features/profile/presentation/settings_push_permission_test.dart` — tạo mới

## Kết quả `task-collision.sh`

`TASKS_DIR=<travel-spec>/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-155`, 28/12/2026, nhánh spec của PR #186:

```
# File TASK-155 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-034 TASK-040 TASK-042 TASK-082 TASK-083 TASK-084 TASK-085 TASK-099 TASK-100 TASK-101 TASK-102 TASK-103 TASK-120 TASK-123 TASK-149 TASK-152 TASK-153 TASK-155
- lib/features/profile/presentation/settings_screen.dart → TASK-102 TASK-103 TASK-155
- lib/features/notifications/presentation/notifications_screen.dart → TASK-149 TASK-153 TASK-155
- test/features/profile/presentation/notifications_settings_screen_test.dart → TASK-102 TASK-155
- lib/features/profile/presentation/notifications_settings_screen.dart → TASK-102 TASK-155
- lib/core/shared/push_device/state/push_registration_controller.dart → TASK-153 TASK-155
```

Trong số đó, phiếu chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (kiểm `git log origin/main -E --grep="(feat|fix)\(TASK-NNN"`, 28/12): TASK-030, 034, 040, 042, 149, 152, 153. Các phiếu còn lại đã có mã ở `main` (TASK-123: `0656da0`, PR #169).
