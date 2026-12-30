# TASK-154: Thông báo đẩy — bấm thông báo thì đánh dấu đã đọc, mở RD-05

**Complexity**: S (công ~4h, trần của `/task-write`; quy trình cỡ L theo rule 11 vì cùng chuỗi FCM, token, xem Trạng thái) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-153-day (2/3): TASK-153 đăng ký máy, xin quyền, đẩy khi app ở nền → **TASK-154 bấm thông báo mở RD-05** → TASK-152 banner khi app đang mở (CR-017, ký 30/12/2026)
**Dependencies**: TASK-153 (blocks) — seam `lib/core/firebase/firebase_push_client.dart`, `lib/core/shared/push_device/`, `test/support/fake_push_client.dart` do 153 tạo · TASK-149 (blocks) — `notificationRepositoryProvider`, `NotificationRepository.markRead` (§2.2) và `test/support/fake_notification_repository.dart` do phiếu hộp thông báo tạo; phiếu này không viết API riêng (Sang chốt 28/12) · `notification-api.md` v0.1 §2.2, §3.6 (contract, đã ký; staging có `POST /notification/notifications/{notificationId}/read`, kiểm `/v3/api-docs` 28/12) · ADR-E12 (`Accepted` 28/12/2026) mục 7
**Parallel**: no — `blocks` bởi TASK-153, TASK-149. `task-collision.sh "Hoàn thiện" TASK-154` (28/12, sau PR #185), chỉ kể phiếu chưa có mã ở `main`: `lib/app/app.dart` (094, 150, 152, 153) · `firebase_push_client.dart`, `push_device.dart`, `test/support/fake_push_client.dart` (152, 153, cùng chuỗi) · `push_open_controller.dart` (152, cùng chuỗi). `app.dart` chỉ thêm chỗ gắn controller: phiếu vào sau rebase
**Trạng thái**: Nháp 28/12/2026, viết lại sau lần chấm một. Sang chốt tách phần chạm (phiếu này) khỏi phần banner (TASK-152, CR-017 ký 30/12/2026), và chấp nhận mở RD-05 khi hộp thông báo còn dữ liệu mẫu (journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`). Không thêm package, không sửa Gradle hay manifest.

## 1. Mục đích & Phạm vi

Sau TASK-153, bấm một thông báo đẩy chỉ mở app ở màn đang dừng. Phiếu này: bấm thông báo (app ở nền hoặc đã tắt) thì đánh dấu thông báo đó đã đọc ở máy chủ và mở hộp thông báo RD-05.

**Trong phạm vi**
- Nhận lần bấm từ FCM: `onMessageOpenedApp` (app ở nền), `getInitialMessage` (app đã tắt), qua seam của TASK-153.
- Gọi `POST /notification/notifications/{notificationId}/read`, rồi mở RD-05 bằng điều hướng gốc của `lib/app/app.dart`.

**Ngoài phạm vi**
- Banner khi app đang mở, kênh, biểu tượng, bấm banner cục bộ: TASK-152 (CR-017, ký 30/12/2026).
- Mở đúng đích của từng thông báo (`notification.target`: RD-62, RD-08…): logic mở đích nằm ở màn RD-05 của TASK-149, phải tách ra lớp dùng chung mới gọi được từ `app.dart`. Sang chốt 28/12: phiếu này mở RD-05; mở đích ở phiếu sau.
- Hộp thông báo RD-05 đọc từ staging: TASK-149. Số chưa đọc ở chuông (§2.4): TASK-150.
- Nhắc lịch trên màn khoá có nút (RD-05g): Backend chưa gửi.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:1079`, `:1069`) | FR-KP-77 (thông báo đẩy), FR-KP-76 (hộp thông báo, đánh dấu đã đọc §2.2). NFR-02 |
| FEATURE-LIST v1.6 | F-77, F-76 |
| Design | `afp-design/app/pages/rd-05-thong-bao.md`: "Đi vào và đi ra" dòng "Vào: … Chạm lời nhắc trên màn khoá"; "Tiêu chí hiển thị": "Người dùng chạm một dòng → dòng thành đã đọc và mở đúng chỗ của việc đó" (phiếu này làm phần "thành đã đọc", phần "mở đúng chỗ" để phiếu sau) · export `afp-design/app/exports/screens/rd-05-thong-bao.png` |
| Contract CONSUME | `afp-ecosystem/api-contracts/notification-api.md` v0.1 §2.2, §3.6 (phần `data` của đẩy), §4 · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E12 mục 7 (chạm thì hỏi Backend, không tin chữ trong đẩy) |
| Rule | 03 luật 2, 3, 4 · 04 (không log nội dung thông báo) · 11 |
| Chain | TASK-153 cấp seam FCM và `push_device`; phiếu này thêm luồng bấm và controller mở RD-05; TASK-152 dùng lại controller này cho lần bấm banner cục bộ |

## 3. Yêu cầu chức năng

**FR-T154-1: Nguồn lần bấm.**
- `lib/core/firebase/firebase_push_client.dart` thêm: luồng `onMessageOpenedApp`, hàm đọc `getInitialMessage` một lần lúc khởi động. Trả về `data.notificationId` (chuỗi, có thể thiếu). Không trả `title`, `body`.
- Firebase chưa khởi tạo được: luồng rỗng, hàm trả "không có", không lỗi.

**FR-T154-2: Đánh dấu đã đọc và mở RD-05.**
- Mốc tính giờ: lúc nhận lần bấm nếu app đã ở màn chính; với `getInitialMessage`, lúc app vào màn chính (`_Stage.home` ở `lib/app/app.dart`, không ở luồng đóng phiên). Màn chính không chờ `GET /account/me`, nên mất mạng vẫn tới được RD-05.
- Có `notificationId`: gọi `POST /notification/notifications/{notificationId}/read` qua `notificationRepositoryProvider` → `NotificationRepository.markRead` (TASK-149; không `Idempotency-Key`). Chờ tối đa 1 giây kể từ mốc; xong, lỗi bất kỳ (kể cả `404 NOTIFICATION_NOT_FOUND`) hoặc quá 1 giây ⇒ mở RD-05 (thẻ Tất cả). Lời gọi quá 1 giây vẫn chạy tiếp ở nền, kết quả bỏ qua.
- Thiếu `notificationId` (phòng thủ; contract §3.6 luôn gửi): mở RD-05, không gọi API.
- Lần bấm từ `getInitialMessage`: giữ lại tới khi app vào màn chính rồi mới xử lý; app vào luồng đăng nhập (phiên hết hạn) thì bỏ.

**FR-T154-3: Chặn trường hợp không nên mở.**
- Chưa đăng nhập hoặc đang ở luồng đăng nhập, đang đóng phiên: không gọi, không điều hướng; bỏ lần bấm đó.
- RD-05 do chính controller này mở còn ở trên cùng: không mở chồng thêm một RD-05; vẫn gọi §2.2. RD-05 mở từ nút chuông (`home_screen.dart`, route không tên) không nhận biết được: lần bấm khi đó mở thêm một RD-05 (chấp nhận, không sửa `home_screen.dart`; §11 Q3).

## 4. Giao diện & Trạng thái

Design page và export ở §2. Không thêm màn; RD-05 giữ 4 trạng thái theo TASK-149 (đọc từ máy chủ, MASTER §6).

| Tình huống | Hiển thị | Hành động |
|---|---|---|
| App ở nền, bấm thông báo | RD-05 mở trên màn đang dừng | Nút quay lại về màn cũ |
| App đã tắt, bấm thông báo | App mở, qua màn chính rồi mở RD-05 | Quay lại về Trang chủ |
| Bấm khi mất mạng, khi §2.2 lỗi hoặc chậm | Vẫn mở RD-05 trong ≤ 1 giây; không báo lỗi | — |
| Chưa đăng nhập | Màn đăng nhập như thường, không mở RD-05 | — |

## 5. Giao diện tích hợp & Dữ liệu

### `POST /api/app/v1/notification/notifications/{notificationId}/read` (`notification-api.md` v0.1 §2.2)

Auth Bearer. Không thân. **Không** gửi `Idempotency-Key` (contract §2: không endpoint nào của file cần; gọi lại cho cùng kết quả).

| Vị trí | Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|---|
| path | `notificationId` | UUIDv7 | ✔ | `data.notificationId` của đẩy |

Response `200` `{ success, data: { notification: Notification, unreadCount: integer } }`. Gọi qua `NotificationRepository.markRead` của TASK-149; phiếu này chỉ dùng kết quả thành công hay lỗi, không đọc `data` (đích mở ở phiếu sau).

### Phần `data` của đẩy (§3.6)

| Field | Kiểu | App dùng |
|---|---|---|
| `notificationId` | chuỗi UUIDv7 | Path của §2.2 |

Field khác của `data` và phần `notification`: không đọc ở phiếu này.

## 5b. Data model & Migration

n/a: không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

- Bấm hai lần cùng thông báo: gọi lại §2.2, Backend giữ `readAt` cũ (contract §2.2).
- Bấm thông báo của tài khoản cũ sau khi đăng xuất (còn trên thanh): chưa đăng nhập ⇒ bỏ qua; đã đăng nhập tài khoản khác ⇒ §2.2 trả `404`, vẫn mở RD-05.
- `notificationId` không vào báo lỗi, Crashlytics; ở nhật ký gỡ lỗi (dev, staging) chỉ hiện trong path của §2.2 như mọi request.
- RD-05 mở ra tải lại hộp từ máy chủ (TASK-149), nên thông báo vừa bấm hiện là đã đọc. Phiếu này gọi thẳng `markRead`, không đưa `unreadCount` của phản hồi vào chuông: chuông cập nhật khi TASK-150 gọi `refresh()` (quay về Trang chủ, app trở lại foreground). Chấp nhận, vì người dùng đang ở RD-05 chứ không nhìn chuông.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `NOTIFICATION_NOT_FOUND` | 404 | Thông báo này không còn. | This notification is no longer available. | Mở RD-05, không hiện lỗi (contract §2.2: chạm từ màn khoá gặp lỗi này ⇒ mở hộp thông báo) |
| `ACCOUNT_NOT_REGISTERED` | 403 | (`account-api.md` §4.1) | | Mở RD-05, không hiện lỗi |
| Mã 401 của phiên | 401 | | | Theo luồng phiên hiện có |
| Mất mạng, 5xx, quá 1 giây | — | | | Mở RD-05, không báo |

## 8. NFR liên quan

- NFR-02: không log `title`, `body`; `notificationId` chỉ ở path (§6).
- Bấm thông báo mở RD-05 trong ≤ 1 giây khi mạng chậm.
- Google Play: không thêm dữ liệu gửi đi, không thêm quyền.

## 9. Acceptance Criteria (EARS)

- AC-T154-1: WHEN người dùng bấm một thông báo đẩy có `notificationId` (app ở nền hoặc đã tắt) THE SYSTEM SHALL gọi `POST /notification/notifications/{notificationId}/read` và mở RD-05.
- AC-T154-2: IF lời gọi đánh dấu đã đọc lỗi, trả `404` hoặc quá 1 giây THEN THE SYSTEM SHALL vẫn mở RD-05 trong ≤ 1 giây kể từ mốc ở FR-T154-2 và không hiện lỗi.
- AC-T154-3: WHEN người dùng bấm thông báo lúc chưa đăng nhập THE SYSTEM SHALL không gọi API và không điều hướng.
- AC-T154-4: WHILE RD-05 do lần bấm trước mở còn ở trên cùng THE SYSTEM SHALL vẫn gọi đánh dấu đã đọc cho lần bấm mới nhưng không mở chồng thêm một RD-05.
- AC-T154-5: IF lần bấm không có `notificationId` THEN THE SYSTEM SHALL mở RD-05 và không gọi API.

## 10. Test Cases

Cỡ L (rule 11): `test(TASK-154)` đỏ trước `feat(TASK-154)`. Dùng `test/support/fake_push_client.dart` (TASK-153, thêm luồng bấm và tin lúc khởi động).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T154-1 | Controller với `FakeNotificationRepository` (TASK-149): bấm có `notificationId = "n1"` | `markRead("n1")` được gọi đúng một lần; không có lời gọi HTTP nào khác của phiếu này | — |
| TC-T154-2 | Controller: bấm (ở nền) có `notificationId` | Gọi `markRead` một lần, rồi yêu cầu mở RD-05 | SP-27 |
| TC-T154-3 | Controller: `getInitialMessage` có `notificationId`, đã đăng nhập; app vào màn chính khi mất mạng; app vào luồng đăng nhập | Chưa xử lý trước khi vào màn chính; vào màn chính (kể cả mất mạng) thì như TC-2, RD-05 mở ≤ 1 giây từ lúc đó; vào luồng đăng nhập thì bỏ | SP-27 |
| TC-T154-4 | Controller: `markRead` trả `404`; lỗi mạng; treo quá 1 giây (đồng hồ giả) | Cả ba: mở RD-05, không quá 1 giây | — |
| TC-T154-5 | Controller: lần bấm thiếu `notificationId` | Không gọi `markRead`; mở RD-05 | — |
| TC-T154-6 | Controller: chưa đăng nhập; đang đóng phiên | Không gọi, không điều hướng | — |
| TC-T154-7 | Widget (`test/app/push_open_test.dart`): đang ở Trang chủ, fake phát một lần bấm; phát lần hai khi đang ở RD-05 | `NotificationsScreen` mở; lần hai không mở chồng, vẫn gọi `markRead` | SP-27 |
| TC-T154-8 | Máy thật Android 13+ (thủ công): tài khoản khác thích bài; app ở nền, bấm thông báo; app đã tắt, bấm thông báo | Cả hai lần mở RD-05; thông báo thành đã đọc ở Backend (kiểm bằng `GET /notification/notifications` trên staging) | SP-27 |

**Map TEST_PLAN:** SP-27 (bước bấm thông báo mở RD-05).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** tách phần banner sang TASK-152; bấm thông báo mở RD-05; sau khi hộp thông báo có phiếu (TASK-149, PR #185), dùng `markRead` của phiếu đó và vẫn mở RD-05; journal `2026-12-28-noi-day-va-tai-anh.md`.

- **Q1, §2.4 số chưa đọc:** contract §2.4 ghi app gọi khi nhận đẩy lúc đang mở và khi mở lại app. Số ở chuông do TASK-150 (PR #185) đọc khi quay về Trang chủ và khi app trở lại foreground; gọi lại §2.4 lúc nhận đẩy khi đang mở thuộc TASK-152.
- **Q2, mở đúng đích:** contract §3.6 "chạm vào ⇒ app gọi §2.2 rồi mở đích". Phiếu này mở RD-05 (Sang chốt 28/12). Phiếu sau tách logic mở đích của RD-05 (TASK-149 FR-T149-4) ra lớp dùng chung, rồi đổi bước "mở RD-05" thành mở `notification.target` từ phản hồi §2.2.
- **Q3, RD-05 mở từ nút chuông:** route của chuông không có tên nên controller không biết RD-05 đang mở; lần bấm khi đó mở thêm một RD-05, quay lại vẫn về RD-05 cũ. Không sửa `home_screen.dart` (đụng nhiều phiếu); phiếu sau có thể đặt tên route (TASK-149 không đặt).
- **Giả định:** Backend gửi `data.notificationId` như contract §3.6 (`FcmPushSender.java` ở `travel-backend` origin/main `0334072`).

## 12. Files to Create/Modify

- `lib/core/firebase/firebase_push_client.dart` — sửa
- `lib/core/shared/push_device/domain/push_device.dart` — sửa
- `lib/core/shared/push_device/state/push_open_controller.dart` — tạo mới
- `lib/app/app.dart` — sửa
- `test/support/fake_push_client.dart` — sửa
- `test/core/shared/push_device/push_open_controller_test.dart` — tạo mới
- `test/app/push_open_test.dart` — tạo mới
