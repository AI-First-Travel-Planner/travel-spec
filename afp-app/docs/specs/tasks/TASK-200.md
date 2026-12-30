# TASK-200 · Nối công tắc thông báo Tin nhắn

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 4h dự kiến · **Session**: 1 phiên  
**Chain**: CH-200-thong-bao-tin-nhan (1/2)  
**Dependencies**: TASK-203 (contract) — GET/PATCH notification/settings v0.2; ADR-AP-02 (contract) — quyền thông báo.  
**Parallel**: no — cùng `scripts/dashboard/data.mjs` với TASK-201; cùng DTO cài đặt với TASK-102 đã merge. Tích hợp dashboard sau khi chốt hai phiếu.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Hiện công tắc Tin nhắn nếu backend trả field messages, dùng luồng xin quyền thông báo hiện hành. Giữ hai công tắc cũ như trước.

## 2. Truy vết
FR-TK-12, FR-KP-77, CQ-CH-02, ADR-AP-02; RD-39e `afp-design/app/pages/rd-39-cai-dat.md`; [TEST_PLAN](../TEST_PLAN.md) SP-60 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T200-1 — Đọc messages mà vẫn chấp nhận response backend cũ thiếu field.
- FR-T200-2 — Chỉ gửi messages khi đổi công tắc Tin nhắn.
- FR-T200-3 — Nếu quyền máy chưa có thì dùng luồng hiện tại, không tự xin khi app khởi động.

## 4. Giao diện và trạng thái
RD-39e. Loading, vắng field, offline và lỗi lưu giữ cách hiển thị của cài đặt hiện có. Không thêm màn.

## 5. Giao diện tích hợp và dữ liệu
[notification-api](../../../../afp-ecosystem/api-contracts/notification-api.md) §2.6, §3.4. `messages` boolean, tùy chọn trong PATCH; field vắng ở server cũ thì không có công tắc.

## 5b. Lưu trữ và migration
Không migration. Cài đặt lưu Backend theo tài khoản.

## 6. Quy tắc nghiệp vụ và trường hợp biên
Tắt Tin nhắn không đổi hai công tắc còn lại. Dữ liệu quyết định theo giá trị response mới nhất.

## 7. Xử lý lỗi
Hiện lỗi PATCH theo luồng hiện có; không hiển thị đã lưu khi thất bại.

## 8. Yêu cầu phi chức năng
Không thêm quyền hoặc package.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN server trả messages THEN hệ thống SHALL hiện công tắc đúng giá trị server.
- AC-2 — WHEN bản máy chủ cũ thiếu messages THEN hệ thống SHALL giữ hai công tắc hiện có và ẩn Tin nhắn.
- AC-3 — WHEN người dùng đổi Tin nhắn THEN hệ thống SHALL gửi riêng messages và giữ các giá trị khác.

## 10. Kiểm thử
- TC-1 — SP-60 — kiểm response server cũ và mới.
- TC-2 — SP-60 — bật/tắt, từ chối quyền, offline và thử lại.
- TC-3 — Regression — hai công tắc cũ thay đổi và lưu như hiện tại.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `lib/features/profile/domain/notification_settings.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/data/dto/notification_settings_dto.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/data/dto/notification_settings_dto.freezed.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/data/dto/notification_settings_dto.g.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/data/notification_settings_api.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/data/remote_notification_settings_repository.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/state/notification_settings_controller.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `lib/features/profile/presentation/notifications_settings_screen.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/features/profile/data/remote_notification_settings_repository_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `test/features/profile/presentation/notifications_settings_screen_test.dart` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `scripts/dashboard/data.mjs` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/progress/journal/2026-12-31-task-200-cong-tac-tin-nhan.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
