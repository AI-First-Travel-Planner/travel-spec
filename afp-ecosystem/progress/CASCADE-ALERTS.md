# CASCADE-ALERTS.md — afp-ecosystem · seed 23/10/2026

> Mọi PR đổi `api-contracts/`, `design-tokens` hoặc PRD giai đoạn tạo một dòng tại đây.
> Hệ bị ảnh hưởng ACK ≤ 24h. Breaking ⇒ ACK **trước** merge. Một dòng ≤ 300 ký tự; mã `CASC-E-NNN` cấp sau `git grep`.

| ID | Ngày | Thay đổi | Từ → tới version | Breaking? | Hệ phải ACK | ACK |
|---|---|---|---|---|---|---|
| CASC-E-001 | 24/10/2026 | Tạo `account-api.md`: 9 endpoint (token IdP, đồng ý 18+, xác minh, đặt lại mật khẩu, đăng xuất, hồ sơ, xoá) + mã lỗi dùng chung §4.1 + enum §3.3; thêm dòng `registry.md` | — → v0.1 | Không (tạo mới) | afp-app | |
| CASC-E-002 | 24/10/2026 | Tạo `web-account-deletion.md`: 2 endpoint web (gửi yêu cầu + mã email, xác minh mã); xử lý thủ công ≤ 7 ngày ngoài contract | — → v0.1 | Không (tạo mới) | afp-backend (module `web`) | |
| CASC-E-003 | 24/10/2026 | Tạo `trip-api.md`: 6 endpoint (6 điểm đến, CRUD chuyến đi, `version` chống ghi đè, hiệu ứng sửa theo lifecycle §9) | — → v0.1 | Không (tạo mới) | afp-app | |
| CASC-E-004 | 24/10/2026 | Tạo `place-api.md`: 1 endpoint tìm địa điểm; kiểu `Place` dùng chung | — → v0.1 | Không (tạo mới) | afp-app | |
| CASC-E-005 | 24/10/2026 | Tạo `itinerary-api.md`: 9 endpoint (job tạo phương án 202 + hỏi trạng thái, huỷ chờ DX-03, phương án, báo, chọn, lịch trình, sửa tay, cố định); áp mặc định ⏳ `_conventions.md` §6 | — → v0.1 | Không (tạo mới) | afp-app | |
| CASC-E-006 | 24/10/2026 | Tạo `route-api.md`: 2 endpoint (bản đồ + đường vẽ tuyến lịch trình, đề xuất thứ tự điểm đến) | — → v0.1 | Không (tạo mới) | afp-app | |
