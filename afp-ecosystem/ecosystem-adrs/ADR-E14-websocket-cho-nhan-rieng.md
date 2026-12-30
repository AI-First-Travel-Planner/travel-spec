# ADR-E14 · WebSocket cho nhắn riêng

**Trạng thái** Proposed, chuyển Accepted khi PR này được duyệt và merge.

**Ngày** 31/12/2026.  
**Tham chiếu** [CR-026](../cr/CR-026-tin-nhan-websocket-fcm.md), [ADR-E02](ADR-E02-backend-stack-db-queue.md), [ADR-E12](ADR-E12-thong-bao-day-fcm.md), [realtime-api](../api-contracts/realtime-api.md).

## Bối cảnh

RD-03 đã đọc và gửi tin qua REST. TASK-136 hỏi tin mỗi hai giây khi cuộc đang mở. CQ-E22 đã chọn WebSocket với vé 30 giây. Tài liệu TECH-ARCHITECTURE cũ ghi STOMP tại mục 4.10; phần nhắn riêng của CR-026 dùng giao thức vé và JSON đã chọn.

## Quyết định

1. Backend dùng handler WebSocket của Spring Boot cùng dòng phiên bản đang được BOM quản lý. Handler chỉ đăng ký đường dẫn socket của `realtime`; vé dùng một lần, hết hạn 30 giây, kiểm và đổi trước HTTP `101`. Lỗi bắt tay trả HTTP và mã đóng chỉ áp dụng sau upgrade. Giới hạn kết nối và heartbeat theo contract. Không thêm broker hay hạ tầng mới.
2. Tái sử dụng luồng xác minh IdentityProvider và SessionGuard. Ticket endpoint dùng Bearer như REST. Đường dẫn upgrade có cơ chế xác thực bằng vé riêng theo đúng một path; các matcher và yêu cầu xác thực của API đang có giữ nguyên. Phiên socket không nhận dữ liệu khi chưa kiểm hợp lệ hoặc sau khi quyền truy cập mất. Thông tin xác thực dùng để kiểm lại chỉ giữ trong bộ nhớ theo tuổi thọ kết nối, tuyệt đối không ghi log.
3. Khi tin mới được lưu, phát sự kiện nội bộ trong giao dịch. Riêng thông báo chat, ghi hộp và outbox đồng bộ trước commit trong chính giao dịch đó; giữ listener và giao dịch của các loại thông báo cũ như hiện tại. Worker gửi FCM từ outbox sau commit. WebSocket nghe sau commit, chỉ phát tới thành viên còn được xem cuộc. Nếu biết có khung bị bỏ thì gửi `resync` hoặc đóng socket `1011` để App nối lại và bù. Socket và vé ở một tiến trình theo staging một replica của ADR-E02. Khi cần nhiều replica, phải thiết kế lại việc dùng vé và chuyển sự kiện giữa replica trước khi bật.
4. App mở tối đa một socket theo phiên foreground. Dùng `web_socket_channel` `3.0.3`, phiên bản đang có trong lockfile, qua một điểm tích hợp ở `core`. Package do tools.dart.dev xuất bản, giấy phép BSD-3-Clause. Kiểm lại lockfile khi thi công và ghi vào bảng dependency. [Tài liệu package](https://pub.dev/packages/web_socket_channel/versions/3.0.3)
5. REST vẫn gửi, đọc lịch sử và xác nhận mốc bù. Khi socket chưa sẵn sàng, app dự phòng bằng luồng hỏi tin đang có cho cuộc trên màn; ngừng hỏi định kỳ sau khi nhận `hello` và bù xong. Kênh socket ra nền thì đóng. FCM dùng ADR-E12 và xử lý riêng cho tin nhắn.
6. Không thêm quyền Android. Ghi chính sách về tin nhắn như [chat-api](../api-contracts/chat-api.md) §3.5 trước khi mở tính năng ra production.

## Phương án đã cân nhắc

- Giữ polling. Ưu điểm là ít thay đổi; tin mới phụ thuộc chu kỳ hỏi.
- STOMP và broker. Có mô hình subscription chuẩn nhưng thêm giao thức/phụ thuộc; bản đầu chỉ cần chuyển sự kiện cho thành viên của cuộc nhắn riêng.

## Kiểm chứng

Kiểm hai chiều trên hai máy, đo từ phản hồi gửi thành công tới lúc người nhận thấy tin ở foreground. Thử mất kết nối giữa hai tin, phát trùng, xử lý thẻ tắt thông báo, vé dùng lại, hết phiên và người ngoài cuộc. Thử bỏ khung cuối khi heartbeat còn tốt, vé hết hạn trước upgrade và phiên hết hạn sau upgrade. Trước khi bật staging, kiểm access log, reverse proxy và log app không chứa vé hoặc nội dung khung.
