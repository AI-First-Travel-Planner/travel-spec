# TASK-203 · Công tắc đẩy Tin nhắn trong cài đặt

**Complexity**: M (quy trình L do chạm contract hoặc nhiều hệ) · **Nhóm việc**: Hoàn thiện · **Estimate**: 4h dự kiến · **Session**: 1 phiên  
**Chain**: CH-202-tin-nhan (2/3)  
**Dependencies**: TASK-068 (contract) — notification/settings đã có; notification-api v0.2 (contract).  
**Parallel**: no — cùng `src/main/java/com/aitravelplanner/notification/persistence/PushOutboxRepository.java` và `src/test/java/com/aitravelplanner/notification/NotificationIT.java` với TASK-204.  
**Trạng thái**: Chờ ký contract và đối chiếu file bằng `task-collision.sh`; chưa bắt đầu thi công.

## 1. Mục đích và phạm vi
Thêm công tắc Tin nhắn riêng, mặc định tắt. Cung cấp quy tắc bỏ dòng đẩy tin nhắn đang chờ khi người dùng tắt. Không đổi mặc định, validation hoặc kết quả ghi của các công tắc sẵn có.

## 2. Truy vết
FR-TK-12, FR-KP-77, CQ-CH-02; RD-39e; [TEST_PLAN](../TEST_PLAN.md) SP-15 · [CR-026](../../../../afp-ecosystem/cr/CR-026-tin-nhan-websocket-fcm.md) · CASC-E-056.

## 3. Yêu cầu chức năng
- FR-T203-1 — GET trả messages cho bản mới, kể cả tài khoản chưa có bản ghi.
- FR-T203-2 — PATCH nhận messages độc lập, không reset field không gửi.
- FR-T203-3 — Tắt chỉ bỏ đẩy tin nhắn đang chờ, không xoá hộp hoặc đẩy các loại khác.

## 4. Giao diện và trạng thái
Công tắc ở RD-39e do App TASK-200 sở hữu.

## 5. Giao diện tích hợp và dữ liệu
[notification-api](../../../../afp-ecosystem/api-contracts/notification-api.md) §2.6, §3.4. PATCH `messages` boolean tùy chọn, `null` không hợp lệ; GET/PATCH trả `messages` boolean cùng `tripChanges` và `community` như cũ.

## 5b. Lưu trữ và migration
Thêm notification_settings.messages boolean NOT NULL DEFAULT false bằng Flyway forward-only. Dùng V55: `main` đã có V51 và V54, V52 và V53 bỏ trống. Trước khi merge đối chiếu lại `docs/db/MIGRATIONS.md` và `main`; không sửa V34/V35.

## 6. Quy tắc nghiệp vụ và trường hợp biên
PATCH bỏ field thì giữ nguyên; áp dụng quyết định của CQ-CH-02. Khi tắt, hủy loại mới trong cùng phạm vi người dùng; test hai công tắc cũ.

## 7. Xử lý lỗi
422 COMMON_VALIDATION_FAILED với field sai; mã auth chung như cũ.

## 8. Yêu cầu phi chức năng
Không thêm thông tin cá nhân vào response, log hoặc cài đặt.

## 9. Tiêu chí nghiệm thu
- AC-1 — WHEN tài khoản chưa từng bật Tin nhắn THEN hệ thống SHALL trả messages=false, giữ mặc định cũ.
- AC-2 — WHEN tài khoản chỉ PATCH community THEN hệ thống SHALL giữ messages và tripChanges.
- AC-3 — WHEN người dùng tắt Tin nhắn THEN hệ thống SHALL bỏ riêng đẩy chat còn chờ và giữ hộp.

## 10. Kiểm thử
- TC-1 — SP-15 — GET tài khoản cũ và mới, PATCH từng field và kiểm vắng field, null.
- TC-2 — SP-15 — đổi messages nhiều lần, đăng nhập máy thứ hai thấy cùng cài đặt.
- Ca cũ của TASK-068 trong `NotificationIT` coi `messages` là field lạ (`422`). Contract v0.2 đã thêm field này, nên ca đó đổi sang một tên khác không có trong contract khi người quyết xác nhận.
- TC-3 — SP-15 — tắt khi có nhiều loại outbox; chỉ loại chat bị ảnh hưởng.

## 11. Giả định và câu hỏi mở
Review lại cổng contract và chạy `task-collision.sh` ở checkout ghim spec trước khi báo PASS. Phạm vi ngoài CR-026 phải dừng để báo.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/notification/domain/NotificationSettings.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/api/NotificationSettingsController.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/application/NotificationSettingsService.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/persistence/NotificationSettingsRepository.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/java/com/aitravelplanner/notification/persistence/PushOutboxRepository.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/test/java/com/aitravelplanner/notification/NotificationIT.java` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `src/main/resources/db/migration/V55__notification_messages_setting.sql` — tạo mới (số theo §5b)
- `docs/db/MIGRATIONS.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
- `docs/progress/journal/2026-12-31-task-203-cong-tac-tin-nhan.md` — tạo mới hoặc sửa theo hiện trạng ở commit triển khai
