# TASK-201 · Mở cuộc trò chuyện từ thông báo tin nhắn

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 8h dự kiến · **Session**: 1 phiên  
**Chain**: CH-200-thong-bao-tin-nhan (2/2)  
**Dependencies**: TASK-200 (file) — dashboard; TASK-204 (contract) — loại FCM và đích chat sau khi ký; TASK-136 (blocks) — màn chat thật; TASK-196 (file) — bộ điều khiển chat dùng chung; TASK-199 (file) — bộ điều khiển của màn chat.  
**Parallel**: no — cùng `lib/features/chat/state/chat_thread_controller.dart` với TASK-199 và `scripts/dashboard/data.mjs` với TASK-200.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Đọc target chat trong hộp RD-05 và khi bấm FCM để mở đúng cuộc RD-03c. Không thay cách nhận, hiện banner hoặc mở hộp của các loại cũ.

## 2. Truy vết
FR-KP-73, 76, 77, ADR-AP-02; RD-05 `afp-design/app/pages/rd-05-thong-bao.md` và Mẫu và export RD-03 `afp-design/app/pages/rd-03-tro-chuyen.md` và `exports/screens/rd-03-tro-chuyen.png`; [TEST_PLAN](../TEST_PLAN.md) SP-61 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T201-1 — Nhận type chat ở FCM, dùng notificationId để đọc target có kiểm quyền.
- FR-T201-2 — Mở cuộc chat theo conversationId và accountId từ HTTP; không tin đích do push tự gửi.
- FR-T201-3 — Khi không mở được đích, dùng hộp thông báo hiện có; tin ở foreground đồng bộ qua WebSocket.

## 4. Giao diện và trạng thái
RD-05 và RD-03c giữ bố cục. Khi app đang mở chat không hiện thêm banner cho loại tin nhắn. Khi lỗi mở hoặc đích không còn, về hộp và dùng trạng thái hiện hành. Không mở nhầm cuộc sau khi đổi tài khoản.

## 5. Giao diện tích hợp và dữ liệu
[notification-api](../../../../afp-ecosystem/api-contracts/notification-api.md) §2.2, §3.2, §3.6. FCM chỉ có `type`, `notificationId` và câu cố định. Đích chat trả `conversationId`, `accountId`, `available` từ HTTP. Đọc cuộc qua chat-api hiện có.

## 5b. Lưu trữ và migration
Không migration hoặc dữ liệu nhạy cảm lưu mới trên máy.

## 6. Quy tắc nghiệp vụ và trường hợp biên
Giữ nguyên giới hạn chờ xử lý thông báo và guard phiên của TASK-154. Nếu mở cuộc trả ID khác đích, không điều hướng vào cuộc đó. Vẫn mở hộp với các type FCM cũ.

## 7. Xử lý lỗi
404 NOTIFICATION_NOT_FOUND, target unavailable, timeout hoặc mất phiên ⇒ dùng hành vi dự phòng của hộp.

## 8. Yêu cầu phi chức năng
Không log tin, URL có vé hoặc token. Tái sử dụng Firebase client và local notification hiện có.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN người dùng bấm FCM tin nhắn ở nền hoặc từ khởi động lạnh với phiên hợp lệ THEN hệ thống SHALL mở đúng cuộc sau khi nhận target từ Backend.
- AC-2 — WHEN bấm thông báo cũ hoặc account khác THEN hệ thống SHALL không mở cuộc sai và vẫn mở hộp nếu hiện trạng cho phép.
- AC-3 — WHEN app nhận FCM chat khi foreground THEN hệ thống SHALL không hiện thêm banner và giữ xử lý của thông báo khác.

## 10. Kiểm thử
- TC-1 — SP-61 — FCM test từ nền hoặc khởi động lạnh, đọc đúng cuộc.
- TC-2 — SP-61 — đích bị chặn, logout/đổi account trong lúc gọi và bấm trùng.
- TC-3 — Regression — thông báo cũ vẫn mở hộp, vẫn có banner theo TASK-152; chat FCM ở foreground không có banner lặp.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `lib/core/firebase/firebase_push_client.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/push_device/domain/push_device.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/push_device/state/push_open_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/push_device/state/push_banner_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/notifications/domain/notification_models.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/notifications/data/dto/notification_dto.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/notifications/data/dto/notification_dto.freezed.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/notifications/data/dto/notification_dto.g.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/shared/notifications/data/remote_notification_repository.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/app/app.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/app/community_navigator.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/notifications/presentation/notifications_screen.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/chat/state/chat_thread_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/app/push_open_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/core/shared/push_device/push_open_controller_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/core/shared/push_device/push_banner_controller_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/features/notifications/notification_inbox_screen_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `scripts/dashboard/data.mjs` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/progress/journal/2026-12-31-task-201-mo-tin-tu-fcm.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
