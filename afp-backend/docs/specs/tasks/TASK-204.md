# TASK-204 · Ghi thông báo và đẩy FCM khi có tin riêng mới

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 8h dự kiến · **Session**: 1 phiên  
**Chain**: CH-202-tin-nhan (3/3)  
**Dependencies**: TASK-202 (blocks) — dùng sự kiện tin mới; TASK-203 (blocks) — công tắc messages và bỏ hàng chờ đúng loại.  
**Parallel**: no — cùng `src/main/java/com/aitravelplanner/notification/persistence/PushOutboxRepository.java` với TASK-203; cùng `ChatSender.java` và `ChatService.java` trong `src/main/java/com/aitravelplanner/chat/application/` với TASK-202.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Ghi hộp và enqueue FCM tin mới, mở đích qua target của hai API hộp thông báo cũ. Không thực hiện FCM trong giao dịch gửi tin. Không thêm loại đẩy nào ngoài chat.message.received.

## 2. Truy vết
FR-KP-73, 76, 77, FR-TK-12; ADR-E12; RD-05 và RD-03c; [TEST_PLAN](../TEST_PLAN.md) SP-15 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T204-1 — Gộp tin đến theo người nhận và cuộc, chỉ đẩy một lần khi đủ điều kiện trong nhóm.
- FR-T204-2 — Dựng câu cố định và đích chat đã kiểm quyền.
- FR-T204-3 — Dùng outbox, công tắc Tin nhắn, mute của cuộc, permission thiết bị, kiểm lại trước gửi.

## 4. Giao diện và trạng thái
RD-05 hiện thông báo tin mới. Khi bấm thông báo ở màn khóa, app mở RD-03c theo target hợp lệ. App TASK-201 chịu trách nhiệm điều hướng.

## 5. Giao diện tích hợp và dữ liệu
[notification-api](../../../../afp-ecosystem/api-contracts/notification-api.md) §2.1–2.2, §3.1–3.7. Thêm loại string `chat.message.received` và target `chat_conversation` với UUID conversationId/accountId. FCM vẫn gửi type và notificationId string cùng câu cố định. Sự kiện dùng khi POST tin hoặc share hiện có tạo tin thật.

## 5b. Lưu trữ và migration
Flyway forward-only mở constraint type và target_kind cho giá trị mới. Thêm trường đích cuộc, số tin gộp và `seq` cuối của nhóm chỉ dùng ở dòng chat. Tái sử dụng trigger xoá theo actor, notification và push_outbox. Dùng V56, ngay sau V55 của TASK-203.

## 6. Quy tắc nghiệp vụ và trường hợp biên
Ghi hộp và outbox đồng bộ trước commit trong chính giao dịch lưu tin mới; không dùng đường listener sau commit và giao dịch riêng đang phục vụ các loại thông báo cũ. WebSocket chỉ chuyển khung sau commit; worker FCM đọc outbox đã commit. Khoá dòng cuộc khi gửi và khi đọc để đối chiếu mốc đọc khi gộp, khoá người nhận khi ghi hộp; gửi nhiều người thì khoá người nhận theo thứ tự id để không khoá chết; mốc đọc đạt `seq` cuối thì đóng nhóm, bỏ đẩy chưa gửi, để tin sau mốc mở nhóm mới. Khi dispatch kiểm lại mốc đọc. Thử lại cùng mã tin, rollback, blocked và self không tạo đẩy. Giữ 90 ngày; cắt riêng 200 dòng chat và 200 dòng còn lại mỗi người; hạn mức đẩy của chat tính riêng. Không gửi text, tên, ID cuộc hoặc ID người gửi tới FCM.

## 7. Xử lý lỗi
404 NOTIFICATION_NOT_FOUND theo hợp đồng khi người gọi không có quyền. Thử lại/token chết và TTL outbox giữ ADR-E12.

## 8. Yêu cầu phi chức năng
MockPushSender cho kiểm thử tự động. Chỉ bật thử FCM thật với tài khoản thử khi có quyền chạy staging.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN có nhiều tin mới trong cùng cuộc chưa đọc và trong cửa sổ gộp THEN hệ thống SHALL giữ một notificationId, tăng số tin, xếp tối đa một lượt đẩy.
- AC-2 — WHEN tắt cuộc hoặc công tắc sau enqueue THEN hệ thống SHALL bỏ đẩy chat chưa gửi và giữ hộp.
- AC-3 — WHEN app xin đọc đích hợp lệ THEN hệ thống SHALL trả conversationId và accountId đúng mà payload FCM không mang hai giá trị.
- AC-4 — WHEN chat vượt giới hạn push THEN hệ thống SHALL không làm hụt hạn mức của thông báo cộng đồng và lượt lập lịch.
- AC-5 — WHEN người nhận đã đọc tới tin cuối nhóm khi app foreground, sau đó ra nền và có tin mới trong cùng 5 phút THEN hệ thống SHALL mở nhóm mới với ID riêng và xếp đẩy nếu đủ điều kiện.
- AC-6 — WHEN giao dịch lưu tin rollback sau khi đã ghi hộp và outbox THEN hệ thống SHALL không lưu tin, dòng hộp hay outbox, không phát WebSocket và không gửi FCM.
- AC-7 — WHEN một trong hai tập thông báo vượt 200 dòng THEN hệ thống SHALL cắt riêng tập đó, không làm mất dòng thuộc tập còn lại trong giới hạn giữ.

## 10. Kiểm thử
- TC-1 — SP-15 — A gửi ba tin, một nhóm, cài đặt bật/tắt; A retry, B chặn, người khác không đọc được đích.
- TC-2 — SP-15 — rollback, mute sau enqueue, token đổi chủ, thất bại FCM và gửi lại; kiểm payload chỉ có câu chung và ID thông báo.
- TC-3 — Regression — chạy NotificationIT, NotificationPushIT, ChatIT và ChatDiscoveryIT; so giá trị mong đợi cũ, thêm ca chat không chiếm quota/cap của loại cũ.
- TC-4 — SP-15 — A gửi, B đọc hết trong chat khi foreground, không đọc dòng hộp, rồi ra nền. A gửi tiếp trong 5 phút, kiểm có nhóm và lượt đẩy mới. Nếu B chỉ đọc một phần nhóm thì chưa đóng nhóm.
- TC-5 — SP-15 — ép rollback sau khi tạo dữ liệu; kiểm tin, hộp, outbox đều vắng và socket, FCM đều không nhận; giao dịch thành công đối chiếu thứ tự commit rồi mới phát/gửi.
- TC-6 — SP-15 — trộn 201 dòng chat với 200 dòng loại cũ, rồi vượt trần ở tập cũ. Mỗi tập giữ đúng 200 dòng mới nhất còn trong 90 ngày; tập còn lại không bị cắt.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/chat/application/ChatSender.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/chat/application/ChatService.java` — nối mốc đọc của cuộc chat với việc đóng nhóm đẩy tin nhắn.
- `src/main/java/com/aitravelplanner/notification/application/ChatNotificationRecorder.java` — tạo mới, ghi hộp trong giao dịch gửi tin
- `src/main/java/com/aitravelplanner/chat/application/ChatNotificationQueries.java` — tạo mới, mốc đọc, tắt thông báo, quyền xem cho module thông báo
- `src/main/java/com/aitravelplanner/chat/application/ChatShareService.java` — phát sự kiện theo thứ tự người nhận
- `src/main/java/com/aitravelplanner/chat/persistence/ChatConversationRepository.java` — đọc mốc và trạng thái tắt của thành viên
- `src/main/java/com/aitravelplanner/notification/application/NotificationRecorder.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/application/NotificationService.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/application/NotificationCleanupJob.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/application/PushEnqueuer.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/application/PushDispatcher.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/domain/NotificationType.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/domain/TargetKind.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/domain/NotificationRules.java` — khoảng gộp 5 phút của tin nhắn
- `src/main/java/com/aitravelplanner/notification/domain/NotificationTexts.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/persistence/NotificationRepository.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/persistence/PushOutboxRepository.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/api/dto/NotificationResponse.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/notification/NotificationIT.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/notification/NotificationPushIT.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/notification/ChatNotificationIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/notification/ChatNotificationRecorderTest.java` — tạo mới, không cần CSDL
- `src/test/java/com/aitravelplanner/notification/NotificationTextsTest.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/resources/db/migration/V56__notification_chat_message.sql` — tạo mới (số theo §5b)
- `docs/db/MIGRATIONS.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/progress/journal/2026-12-31-task-204-fcm-tin-nhan.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
