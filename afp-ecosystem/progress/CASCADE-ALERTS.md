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
| CASC-E-008 | 26/10/2026 | Bỏ che email (AC-F03.2, F05.3): `account-api.md` đặt lại mật khẩu trả `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` (not_found, google_only, email_unverified); `web-account-deletion.md` email không có tài khoản trả `404` | account-api v0.1 → v0.2; web-account-deletion v0.1.1 → v0.2 | **Có** (thêm phản hồi lỗi) — ACK trước merge | afp-app; afp-backend (module `web`); afp-design | |
| CASC-E-007 | 26/10/2026 | PRD-GD1 v2.0 → v2.2: xoá qua web ≤ 7 ngày sau xác minh (AC-F09.4, NFR-GD1-05); F-GD1-39, 40 có mã BRD. Sửa chú thích `web-account-deletion.md` | PRD-GD1 v2.0 → v2.2; web-account-deletion v0.1 → v0.1.1 | Không | afp-backend (module `web`) | |
| CASC-E-009 | 01/12/2026 | `itinerary-api.md` đồng bộ PRD-GD1 v2.2: phương án hợp lệ miễn ngày còn dưới 2 giờ do giờ đi/về (AC-F14.9); lưu trú theo số đêm từng điểm đến, ăn uống cộng theo ngày, giá lựa chọn 1 cho 3 bữa (AC-F24.7). Không đổi shape | itinerary-api v0.1 → v0.2 | Không (làm rõ cách tính, không đổi shape) | afp-app | |
| CASC-E-010 | 01/12/2026 | `itinerary-api.md` §3.6: `Leg.transportMode` nullable với chặng `intercity` chưa có phương tiện đề xuất (FR-BE-29); App hiển thị "chưa xác định" | itinerary-api v0.2 → v0.3 | **Có** (field trước đây luôn có giá trị) — ACK trước merge | afp-app | |
| CASC-E-011 | 03/12/2026 | `itinerary-api.md` §2.5: đã có báo cáo cho `optionId` ⇒ `200` kèm báo cáo cũ kể cả khi phương án đã bị bỏ; báo lần đầu khi đã bị bỏ ⇒ `410`. Tạm áp CQ-IT-01, CQ-TR-05 | itinerary-api v0.3 → v0.4 | Không (làm rõ thứ tự, không đổi shape, mã lỗi) | afp-app | |
| CASC-E-012 | 08/12/2026 | `itinerary-api.md` §2.8, §7: chốt CQ-IT-02 (giờ bắt đầu bằng giờ kết thúc ⇒ `422` như hiện có) và CQ-IT-06 (hoạt động giữ lại rơi ngoài ngày mới ⇒ job `failed` `PLANNER_NO_OPTION`); không đổi shape, không mã mới | v0.4 → v0.5 | Không | afp-app | |
| CASC-E-014 | 09/12/2026 | `route-api.md` §2.2, §3.2: `GET /routing/destination-order` thêm tham số bắt buộc `intercityTransport`; thời gian theo bảng chặng liên tỉnh của phương tiện đó; thiếu ⇒ `insufficient_data` (OQ-12 đóng) | route-api v0.1 → v0.2 | **Có** (thêm tham số bắt buộc) — endpoint còn `scaffold`, App chưa dựng màn; ACK của Mobile TL ở PR | afp-app | |
| CASC-E-015 | 09/12/2026 | `trip-api.md` §3.2, §2.5: thêm `intercityTransport` nullable, phương tiện liên tỉnh riêng với `preferredTransport`; đóng CQ-TR-07 | trip-api v0.1 → v0.2 | Không (thêm field optional) | afp-app | |
| CASC-E-013 | 09/12/2026 | `account-api.md` §2.2, §2.4, §2.5, §2.10, §5: thư xác minh, đặt lại do Firebase gửi; liên kết mở trang hành động của Firebase; liên kết cũ còn hạn vẫn xác minh được; `429` khi Firebase báo vượt hạn mức; không đổi shape, không mã mới | account-api v0.2 → v0.3 | Không | afp-app | |
