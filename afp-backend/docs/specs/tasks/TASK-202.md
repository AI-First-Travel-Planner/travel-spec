# TASK-202 · Vé và WebSocket phát thay đổi của cuộc nhắn riêng

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 8h dự kiến · **Session**: 1 phiên  
**Chain**: CH-202-tin-nhan (1/3)  
**Dependencies**: TASK-193, TASK-194 (contract) — chat-api và luồng gửi/đổi tin đã có; ADR-E14 (contract) — vé và khung JSON.  
**Parallel**: no — cùng `src/main/java/com/aitravelplanner/chat/application/ChatSender.java` với TASK-204; TASK-204 triển khai sau để tái sử dụng sự kiện tin mới.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Cấp vé, xác thực socket, heartbeat và phát ba loại sự kiện cho thành viên cuộc chat riêng. Gửi, lịch sử, trả lời, cập nhật tim và đã đọc tiếp tục đi qua REST đang có. Đây là phần realtime của chat riêng.

## 2. Truy vết
AC-NN-89.1, 89.2, FR-KP-73, R-12.5; ADR-E14; RD-03; [TEST_PLAN](../TEST_PLAN.md) SP-14 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T202-1 — Vé 30 giây, dùng đúng một lần, gắn tài khoản và thiết bị.
- FR-T202-2 — Quản lý tối đa năm kết nối, thay kết nối cũ cùng thiết bị, dừng khi phiên hoặc quyền không hợp lệ.
- FR-T202-3 — Phát sau commit khung created, updated và changed theo từng tài khoản nhận.

## 4. Giao diện và trạng thái
Không thêm màn. App hiển thị trên RD-03c; tiêu chí các trạng thái ở phiếu App TASK-199.

## 5. Giao diện tích hợp và dữ liệu
[realtime-api](../../../../afp-ecosystem/api-contracts/realtime-api.md) §2–3. POST tickets nhận `deviceId` UUID bắt buộc; trả `ticket` string, `expiresInSeconds` integer, `url` WSS cùng backend. GET socket nâng cấp bằng `ticket` string. Chỉ nhận ping, phát các khung ở §3. Chat REST không đổi.

## 5b. Lưu trữ và migration
Vé và phiên chỉ ở bộ nhớ của một replica; dữ liệu tin dùng CSDL chat hiện có. Không migration.

## 6. Quy tắc nghiệp vụ và trường hợp biên
Luồng auth cho upgrade giới hạn đúng path socket, kiểm và đổi vé trước `101`: `SecurityConfig` chỉ mở `GET` ở đúng path socket, vì đường này không có Bearer; mọi matcher khác giữ nguyên. Kiểm lại phiên và quyền xem chat trước khi gửi. Phát sự kiện nội bộ trong giao dịch chat; chỉ listener WebSocket chuyển khung sau commit. Rollback thì không phát. Nếu biết khung bị bỏ hoặc không gửi được, gửi `resync`; nếu không bảo đảm phát được thì đóng socket `1011`. Không đưa khung chứa dữ liệu của một người vào hàng của người khác.

## 7. Xử lý lỗi
Trước `101` trả HTTP `401`, `403` hoặc `429` theo realtime-api §2.2. Sau `101` mới dùng mã đóng ở §3; phiên hết hạn hoặc bị thu hồi đóng `4401`. Không thêm mã lỗi cho API ngoài phạm vi.

## 8. Yêu cầu phi chức năng
Không log vé, URI đầy đủ, Bearer hoặc payload chat. Giới hạn khung 16 KiB, dùng hàng gửi có giới hạn. Một replica theo ADR-E14.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN hai client đổi cùng một vé THEN hệ thống SHALL chỉ cho đúng một client nhận hello.
- AC-2 — WHEN tin mới commit thành công THEN hệ thống SHALL phát cho thành viên còn quyền, và không phát nếu transaction rollback.
- AC-3 — WHEN thiết bị nối lại cùng tài khoản và cùng UUID THEN hệ thống SHALL đóng socket cũ với 4409.
- AC-4 — WHEN phiên hoặc quyền chat mất THEN hệ thống SHALL dừng trước khi phát dữ liệu cho người không còn quyền.
- AC-5 — WHEN Backend biết khung cuối bị bỏ sau commit THEN hệ thống SHALL gửi `resync` hoặc đóng `1011` để App lấy bù, kể cả khi không có tin tiếp theo.
- AC-6 — WHEN vé hết hạn trước upgrade hoặc phiên hết hạn sau upgrade THEN hệ thống SHALL lần lượt trả HTTP `401` trước `101` hoặc đóng `4401` sau `101`.

## 10. Kiểm thử
- TC-1 — SP-14 — vé đúng, hết hạn, dùng lại đồng thời và socket thứ sáu.
- TC-2 — SP-14 — A và B nhận đúng scope, C không nhận; thu hồi, tim, đọc và tắt thông báo có khung đúng; retry POST không phát trùng.
- TC-3 — SP-14 — rollback, chặn giữa phiên, thu hồi phiên, heartbeat và log đã che vé.
- TC-4 — SP-14 — ép bỏ khung cuối trong khi heartbeat còn tốt; kiểm `resync` và nhánh dự phòng đóng `1011` khi không thể gửi `resync`, không gửi thêm tin.
- TC-5 — SP-14 — vé hết hạn khi bắt tay trả HTTP `401`, chưa có frame đóng. Phiên đang mở hết hạn nhận `4401`; vượt số kết nối trước upgrade nhận HTTP `429` kèm `Retry-After`.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `build.gradle` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/api/RealtimeTicketController.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/api/RealtimeWebSocketConfig.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/api/RealtimeSocketHandler.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeTickets.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeSessions.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeChatEvents.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/chat/application/ChatEvents.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/chat/application/ChatSender.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/chat/application/ChatService.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/chat/application/ChatShareService.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/realtime/RealtimeTicketIT.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/realtime/RealtimeSocketIT.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/common/security/SecurityConfig.java` — mở `GET` đúng path socket
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — hai đường dẫn của `realtime`
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeSessionCheck.java` — tạo mới, kiểm phiên bằng IdentityProvider và SessionGuard đang có
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeConnection.java` — tạo mới, hàng gửi có giới hạn của một socket
- `src/main/java/com/aitravelplanner/chat/persistence/ChatConversationRepository.java` — đọc đã tiến, tắt thông báo có đổi hay không
- `src/test/java/com/aitravelplanner/realtime/RealtimeSocketTest.java` — tạo mới, WebSocket thật không cần CSDL
- `src/test/java/com/aitravelplanner/realtime/application/RealtimeTicketsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/realtime/application/RealtimeSessionsTest.java` — tạo mới
- `src/main/java/com/aitravelplanner/realtime/application/RealtimeSignOut.java` — tạo mới, đăng xuất thì đóng kết nối và bỏ vé của lần đăng nhập đó
- `src/main/java/com/aitravelplanner/account/application/SignOutService.java` — phát sự kiện đăng xuất
- `src/main/java/com/aitravelplanner/account/application/SignedOutEvent.java` — tạo mới
- `src/main/java/com/aitravelplanner/chat/application/ChatAccess.java` — tìm cuộc mà không ném lỗi
- `src/test/java/com/aitravelplanner/chat/ChatFixtures.java` — cho module khác dùng
- `.claude/rules/02-tech-stack.md` — thêm dòng `spring-boot-starter-websocket` (ADR-E14)
- `.claude/rules/03-structure.md` — thêm module `realtime`
- `docs/progress/journal/2026-12-31-task-202-websocket-tin-nhan.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
