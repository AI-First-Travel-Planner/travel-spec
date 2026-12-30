# TASK-199 · Nhận tin riêng tức thì và bù khi nối lại

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 8h dự kiến · **Session**: 1 phiên  
**Chain**: CH-135-tro-chuyen (6/7)  
**Dependencies**: TASK-136 (blocks) — cuộc chat REST; TASK-196 (file) — danh sách thật đang dùng chung controller và `sample_overrides`; TASK-202 (contract) — realtime-api v0.1 sau khi ký, dùng socket giả khi kiểm app.  
**Parallel**: no — cùng `lib/features/chat/state/chat_thread_controller.dart` với TASK-201 tại điểm mở cuộc từ thông báo; và cùng `lib/core/di/sample_overrides.dart`, `lib/features/chat/state/chat_thread_controller.dart` với TASK-196. Kiểm lại thứ tự trên main trước code.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Thay chu kỳ hỏi khi socket đang hoạt động. Giữ REST để gửi và bù tin. Mở một kết nối mỗi phiên app foreground; ưu tiên dev/staging giữ điều kiện production của CR-023.

## 2. Truy vết
FR-KP-73, AC-NN-89.1, 89.2, R-12.5; ADR-AP-06; Mẫu và export RD-03 `afp-design/app/pages/rd-03-tro-chuyen.md` và `exports/screens/rd-03-tro-chuyen.png`; [TEST_PLAN](../TEST_PLAN.md) SP-60 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T199-1 — Kết nối bằng vé, heartbeat và đóng khi rời foreground.
- FR-T199-2 — Cập nhật cuộc đang xem qua khung chat, ghép tin trùng theo ID và syncSeq.
- FR-T199-3 — Bù bằng REST sau hello và mất mạng, tiếp tục đường dự phòng khi socket lỗi.

## 4. Giao diện và trạng thái
Giữ bố cục RD-03c. Loading và empty như TASK-136. Rớt WebSocket không xoá nội dung. Offline giữ khả năng thử lại gửi. Phiên hết hạn dùng luồng đăng nhập hiện tại.

## 5. Giao diện tích hợp và dữ liệu
[realtime-api](../../../../afp-ecosystem/api-contracts/realtime-api.md) §2–3 và [chat-api](../../../../afp-ecosystem/api-contracts/chat-api.md) §2.4–2.5. App gửi UUID cài đặt, nhận ticket string/expiry integer/url WSS, xử lý các khung đã liệt kê, lấy trang tin qua `since`.

## 5b. Lưu trữ và migration
Tái sử dụng deviceId lưu bằng seam hiện hành, giữ vé và mốc bù trong bộ nhớ. Không có CSDL cục bộ mới.

## 6. Quy tắc nghiệp vụ và trường hợp biên
Không lấy REST checkpoint từ khung hoặc kết quả POST. Bản socket phải tôn trọng thoát phiên và tách app đang mở khỏi app ở nền. Có circuit retry theo contract, không tạo hai vòng poll.

## 7. Xử lý lỗi
Lỗi bắt tay trước `101` xử lý HTTP nếu thư viện đọc được mã. Nếu chỉ có lỗi kết nối, tiếp tục bù bằng REST, nối lại theo khoảng lùi và xin vé mới; không đăng xuất chỉ vì lỗi kết nối. Sau `101`, `4401` theo luồng xác thực hiện có, `1011` thì nối lại và bù. HTTP `409 CHAT_SYNC_TOO_OLD` tải trang mới nhất.

## 8. Yêu cầu phi chức năng
Không log raw frame, vé hoặc URL có query. Ghim web_socket_channel 3.0.3 sau khi ADR có hiệu lực.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN socket đã hello và lấy bù xong THEN hệ thống SHALL cập nhật tin mới mà không chờ lượt polling tiếp theo.
- AC-2 — WHEN mất mạng và có tin trong lúc rớt THEN hệ thống SHALL nối lại, bù đủ và hiện mỗi tin một lần.
- AC-3 — WHEN người dùng ra nền, đổi tài khoản hoặc thoát app THEN hệ thống SHALL huỷ socket và lịch hỏi của phiên cũ.
- AC-4 — WHEN App nhận `resync` hoặc socket đóng `1011` sau khi mất khung cuối THEN hệ thống SHALL lấy bù, kể cả khi không có khung tin mới nào tiếp theo.
- AC-5 — WHEN bắt tay thất bại mà thư viện không expose HTTP status THEN hệ thống SHALL tiếp tục đường REST và xin vé mới theo khoảng lùi; giữ phiên cho tới khi luồng xác thực xác nhận đã hết hiệu lực.

## 10. Kiểm thử
- TC-1 — SP-60 — hai thiết bị, đo độ trễ nhận, xác nhận không có polling định kỳ lúc WebSocket tốt.
- TC-2 — SP-60 — mạng rớt lúc A gửi nhiều tin, khung trùng hoặc không đúng thứ tự; không mất hay lặp; cursor chỉ đi qua REST.
- TC-3 — SP-60 — ra nền, mở lại, thay tài khoản, socket chưa có route và quá hạn heartbeat.
- TC-4 — SP-60 — bỏ khung của tin cuối mà không gửi thêm tin. Thử `resync`, đóng `1011` và REST lỗi lần đầu; App cuối cùng lấy bù đúng một tin.
- TC-5 — SP-60 — vé hết hạn trước `101` (HTTP `401`), lỗi bắt tay không kèm status và `4401` sau `101`; kiểm retry, bù và guard đăng xuất.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `pubspec.yaml` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `pubspec.lock` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/tech-stack-deps.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/realtime/realtime_socket.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/realtime/realtime_ticket_api.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/realtime/realtime_session_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/chat/state/chat_thread_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/core/di/sample_overrides.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/core/realtime/realtime_session_controller_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/features/chat/chat_thread_controller_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `scripts/dashboard/data.mjs` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/progress/journal/2026-12-31-task-199-websocket-tin-nhan.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
