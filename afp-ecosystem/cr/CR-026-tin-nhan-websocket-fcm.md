# CR-026 · Tin nhắn riêng qua WebSocket và FCM

> Lối A, nấc L3. Phạm vi được xác nhận ngày 31/12/2026. Contract và ADR có hiệu lực sau khi PR spec được duyệt và merge.

| Trường | Nội dung |
|---|---|
| Nguồn | RD PRD FR-KP-73, FR-KP-77, FR-TK-12, AC-NN-89.1 và 89.2, R-12.5; CR-023; handoff phần trò chuyện, travel-backend #189 |
| Hệ | afp-backend và afp-app; RD-03, RD-05, RD-39e |
| Tác động | Chỉ nhắn riêng và thông báo tin nhắn; bổ sung contract tương thích với app cũ |
| Mốc | Duyệt spec trước khi triển khai; thử bằng mock và hai máy trước khi đưa vào bản demo |
| Lưu vết | CQ-CH-02 đã chọn công tắc Tin nhắn riêng; quyết định triển khai chỉ áp dụng cho chat riêng và thông báo của chat |

## 1. Cần gì

Khi hai người đang mở app, tin mới xuất hiện trong cuộc trò chuyện mà không phải đợi chu kỳ hỏi hai giây. Khi người nhận để app ở nền hoặc đã đóng app bình thường, máy đã cấp quyền có thể nhận thông báo chung. Bấm thông báo tin nhắn mở đúng cuộc; quyền xem và phiên hiện tại vẫn do Backend kiểm.

## 2. Vì sao

TASK-136 đang dùng REST với mốc `since` để bù tin. Luồng này đã hoạt động và là đường phục hồi khi kết nối rớt. Hệ thống FCM hiện có thiết bị, công tắc theo loại và outbox, nhưng chưa có loại thông báo tin nhắn.

## 3. Thẩm định

| Mục | Đánh giá |
|---|---|
| Phạm vi | Cấp vé và socket dành cho chat riêng; phát ba loại sự kiện chat; thêm công tắc, đích mở và phát thông báo cho tin nhắn |
| Bảo toàn | Không đổi request hoặc response của các API chat cũ; giữ hành vi, công tắc, điều hướng, giới hạn và quy tắc gộp của các loại thông báo cũ |
| Dữ liệu | Nội dung tin chỉ ở Backend và kênh WSS đã kiểm quyền; FCM nhận câu cố định và mã thông báo |
| Phát hành | Đợt đầu dev/staging; production giữ điều kiện chính sách quyền riêng tư cho chat của CR-023; không đổi quyền Android |
| Đối trọng | Review contract, ADR, ngân sách phiếu và ca bảo mật trước khi ký |

## 4. Phương án

| Phương án | Nội dung | Hệ quả |
|---|---|---|
| A · Đã chọn về phạm vi | WSS với vé 30 giây và khung JSON; REST gửi và lấy bù; FCM qua outbox đang có | Đủ hai trạng thái sử dụng; phải kiểm kết nối lại, quyền xem và tương thích bản cũ |
| B | Giữ polling, chỉ bổ sung FCM | Thông báo khi ở nền có, nhưng tin trong app vẫn phụ thuộc chu kỳ hỏi |
| C | STOMP và broker mới | Thêm giao thức, dependency và vận hành; khác hướng vé JSON đã chốt ở CQ-E22 |

## 5. Kết cục

- Chọn công tắc `messages` riêng, mặc định tắt; bật cùng luồng xin quyền thông báo hiện có. Tôn trọng tắt thông báo từng cuộc. Gộp theo cuộc và dùng câu “Bạn có tin nhắn mới” trên màn khóa.
- Contract [realtime-api](../api-contracts/realtime-api.md), [chat-api](../api-contracts/chat-api.md), [notification-api](../api-contracts/notification-api.md); ADR [ADR-E14](../ecosystem-adrs/ADR-E14-websocket-cho-nhan-rieng.md); CASC-E-056.
- Backend TASK-202 phát sự kiện tức thì, TASK-203 lưu công tắc, TASK-204 ghi hộp và gửi FCM. App TASK-199 nhận WebSocket, TASK-200 nối công tắc, TASK-201 mở thông báo tin nhắn. Ca thử Backend SP-14/15 và App SP-59/60.
- Quyết định được ghi ở [DECISIONS](../progress/DECISIONS.md). Phiếu vẫn chờ review và ký contract. Phạm vi mở rộng ngoài chat, realtime cho chat hoặc loại thông báo tin nhắn phải báo lại trước khi sửa.
