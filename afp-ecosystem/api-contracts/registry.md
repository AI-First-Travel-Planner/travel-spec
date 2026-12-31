# registry.md — một endpoint một dòng · trạng thái thi công

> Chỗ sửa DUY NHẤT cho trạng thái của endpoint. Shape nằm ở file domain.
> **Status:** `planned` (chưa có contract) · `scaffold` (contract có, chưa build) · `mock` (chạy bằng magic value) · `impl` (code thật).
> Đóng task backend ⇒ đổi status tại đây **trong cùng PR**. Mọi path trong file domain phải có ở đây và ngược lại.
> 09/12/2026: gỡ 2 endpoint `/api/web/v1/account/deletion-requests…` — `web-account-deletion.md` Withdrawn theo CR-001 Q2 (CASC-E-017).
> 18/12/2026: gỡ `POST /api/app/v1/planner/plan-jobs/{jobId}/cancel` — DX-03 chốt GĐ1 không cho người dùng huỷ (`itinerary-api.md` v0.10, CASC-E-026).
> Cột "Màn (App)" là tên màn tạm theo PRD-GD1 — `afp-design/app/pages/` chưa có page spec (24/10/2026); đổi theo tên page spec khi có.

| Method | Path | File domain | Status | GĐ | Feature | Màn (App) | Ghi chú |
|---|---|---|---|---|---|---|---|
| GET | `/api/app/v1/account/legal` | `account-api.md` v0.1 | impl | 1 | F-GD1-39, 36 | Đăng ký · Cài đặt | Không cần đăng nhập (TASK-003) |
| POST | `/api/app/v1/account/me` | `account-api.md` v1.2 | impl | 1 | F-GD1-01, 04, 39, 02 | Đồng ý 18+ khi đăng ký | `Idempotency-Key`; tạo tài khoản ATP sau IdP (TASK-003) |
| GET | `/api/app/v1/account/me` | `account-api.md` v1.2 | impl | 1 | F-GD1-03, 04, 02 | Khởi động · Tài khoản | `403 ACCOUNT_NOT_REGISTERED` ⇒ màn đồng ý (TASK-003) |
| POST | `/api/app/v1/account/me/email-verification` | `account-api.md` v0.3 | impl | 1 | F-GD1-02 | Lời nhắc xác minh email | Thư do Firebase gửi, liên kết mở trang hành động của Firebase; thời hạn liên kết theo Firebase; `429` khi Firebase báo vượt hạn mức (TASK-034, travel-backend #60) |
| POST | `/api/app/v1/account/password-reset-requests` | `account-api.md` v0.3 | impl | 1 | F-GD1-05 | Quên mật khẩu | Không cần đăng nhập; `409` báo rõ lý do (v0.2); thư do Firebase gửi, đặt mật khẩu mới trên trang hành động của Firebase (TASK-034, travel-backend #60) |
| POST | `/api/app/v1/account/sign-out` | `account-api.md` v0.2 | impl | 1 | F-GD1-06 | Tài khoản | Thu hồi theo dấu băm token tới hết hạn; thiết bị khác không bị ảnh hưởng (TASK-017) |
| GET | `/api/app/v1/account/me/travel-profile` | `account-api.md` v0.1 | impl | 1 | F-GD1-07 | Hồ sơ du lịch | TASK-004 |
| PUT | `/api/app/v1/account/me/travel-profile` | `account-api.md` v0.1 | impl | 1 | F-GD1-07 | Hồ sơ du lịch | TASK-004 |
| PATCH | `/api/app/v1/account/me` | `account-api.md` v1.2 | impl | 1 | — | Hồ sơ · đổi tên | Đổi tên hiển thị, cũng là tên cộng đồng (TASK-067, travel-backend #99) |
| DELETE | `/api/app/v1/account/me` | `account-api.md` v1.2.1 | impl | 1 | F-GD1-08 | Xác nhận xoá tài khoản | Xoá dữ liệu một giao dịch rồi xoá danh tính IdP; `503` gọi lại chạy tiếp (TASK-017), không gọi lại thì máy chủ tự xoá tiếp danh tính (TASK-184, travel-backend #179); ⏳ xác thực lại CQ-AC-04 (đường 1: không) |
| POST | `/api/app/v1/account/phone-registrations` | `account-api.md` v1.2 | impl | 1 | ADR-E06 P1–P3 | Đăng ký bằng SĐT (sau màn OTP) | Token `phone`; số lấy từ token; `Idempotency-Key`; TASK-044, travel-backend #78 |
| POST | `/api/app/v1/account/sessions` | `account-api.md` v1.0.1 | impl | 1 | ADR-E06 P2 | Đăng nhập (ô Email/SĐT là số) | Không cần đăng nhập; khoá 15' sau 5 lần sai; trả custom token; TASK-044, travel-backend #78 |
| POST | `/api/app/v1/account/phone-password-resets` | `account-api.md` v1.3 | impl | 1 | ADR-E06 P2 | Quên mật khẩu (ô là số, sau OTP) | Token `phone`; thu hồi phiên cũ; `customToken` cấp trước đó hết tác dụng (v1.3, TASK-185, travel-backend #182); TASK-044, travel-backend #78 |
| PUT | `/api/app/v1/account/me/contact-email` | `account-api.md` v1.3 | impl | 1 | ADR-E06 P4 | Hồ sơ · email liên hệ | Chỉ tài khoản SĐT; Firebase gửi thư xác minh; trả `customToken`, `verificationEmailSent`, `account`; TASK-045, travel-backend #80; v1.3 ở TASK-185, travel-backend #182 |
| DELETE | `/api/app/v1/account/me/contact-email` | `account-api.md` v1.3 | impl | 1 | ADR-E06 P4 | Hồ sơ · email liên hệ | Trả ba khoá như dòng trên; TASK-045, travel-backend #80; v1.3 ở TASK-185, travel-backend #182 |
| POST | `/api/app/v1/account/me/contact-email/verification` | `account-api.md` v1.3 | impl | 1 | ADR-E06 P4 | Hồ sơ · email liên hệ | Gửi lại thư bằng phiên mở từ `customToken` mới; `Idempotency-Key`; TASK-045, travel-backend #80; v1.3 ở TASK-185, travel-backend #182 |
| GET | `/api/app/v1/trip/destinations` | `trip-api.md` v0.5 | impl | 1 | F-GD1-10, 34 | Tạo chuyến đi · RD-61, 62, 63 | 6 điểm đến, id cố định; ảnh điểm đến `photos`, `coverPhoto` (v0.5, TASK-174, travel-backend #167); toạ độ trung tâm `coordinates` (v0.4, TASK-169, travel-backend #168) |
| POST | `/api/app/v1/trip/trips` | `trip-api.md` v0.2 | impl | 1 | F-GD1-10, 11 | Tạo chuyến đi | `Idempotency-Key`; `intercityTransport` (v0.2, TASK-035) |
| GET | `/api/app/v1/trip/trips` | `trip-api.md` v0.1 | impl | 1 | F-GD1-27, 26 | Danh sách chuyến đi | Phân trang |
| GET | `/api/app/v1/trip/trips/{tripId}` | `trip-api.md` v0.2 | impl | 1 | F-GD1-26, 14 | Chi tiết chuyến đi | `planning` cho AC-F14.8 |
| PATCH | `/api/app/v1/trip/trips/{tripId}` | `trip-api.md` v0.2 | impl | 1 | F-GD1-27, 33, 13, 28 | Sửa chuyến đi · Nhắc số người | `version` chống ghi đè; `intercityTransport` không làm lệch lịch (v0.2) |
| DELETE | `/api/app/v1/trip/trips/{tripId}` | `trip-api.md` v0.1 | impl | 1 | F-GD1-27 | Danh sách / chi tiết chuyến đi | |
| GET | `/api/app/v1/place/destinations/{destinationId}/places` | `place-api.md` v0.4 | impl | 1 | F-GD1-28 | Thêm hoạt động | Phân trang (TASK-008); ảnh (TASK-115, chưa lên); `INTEGRATION_PLACES=real` đọc CSDL đã nạp theo ADR-E04 (TASK-020, 021), `mock` là 60 địa điểm mẫu; staging chạy `real` từ 07/12/2026, dữ liệu 6 điểm đến nạp đợt 2 ngày 12/12/2026 |
| GET | `/api/app/v1/place/places/{placeId}` | `place-api.md` v0.4 | impl | 1 | F-GD1-21, 22, 23 | RD-06 | Chi tiết và bài giới thiệu (TASK-106); số điện thoại (TASK-108); ảnh (TASK-115, chưa lên); điểm đánh giá lấy riêng ở `community-api.md` §2.11 · CR-013 |
| GET | `/api/app/v1/place/places/{placeId}/nearby` | `place-api.md` v0.4 | impl | 1 | F-GD1-21, 22, 23 | RD-06 | Trong 15 km, phân trang (TASK-106); ảnh (TASK-115, chưa lên) · CR-013 |
| POST | `/api/app/v1/planner/trips/{tripId}/plan-jobs` | `itinerary-api.md` v0.2 | impl | 1 | F-GD1-14, 30 | Chi tiết chuyến đi → Chờ tạo lịch trình | `202` + job; 1 job đang chạy / chuyến (TASK-011, TASK-015); `INTEGRATION_AI=real` gọi Gemini (ADR-E03, TASK-018), staging chạy `real` từ 07/12 (khoá gói miễn phí, travel-backend #45); `kind = regenerate` giữ hoạt động ghim/sửa tay (TASK-023), AI nhận hoạt động giữ lại qua prompt v5 (TASK-024); hoạt động giữ lại không còn chỗ ⇒ `failed` + `PLANNER_NO_OPTION` (CQ-IT-06 chốt 08/12/2026) |
| GET | `/api/app/v1/planner/plan-jobs/{jobId}` | `itinerary-api.md` v0.9 | impl | 1 | F-GD1-14 | Chờ tạo lịch trình | Hỏi trạng thái ⏳ 2 giây; đang áp tạm 55 giây toàn job, 25 giây mỗi lần gọi AI, 1 lần thử lại (⏳ OQ-22, TASK-015, BUG-008) |
| GET | `/api/app/v1/planner/plan-jobs/{jobId}/options` | `itinerary-api.md` v0.7 | impl | 1 | F-GD1-14 → 24 | So sánh phương án | ≤ 3 phương án (TASK-012); AI và địa điểm theo `INTEGRATION_AI`, `INTEGRATION_PLACES`; có lưu trú, ăn uống (TASK-028; ưu tiên nơi có giá: TASK-141, chờ duyệt, code chưa merge), chặng nội thành theo Vietmap (TASK-031), chặng liên tỉnh theo bảng (TASK-036); `pace`, `rank` theo nhịp đi (v0.14) chờ TASK-140 |
| POST | `/api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report` | `itinerary-api.md` v0.5 | impl | 1 | F-GD1-40 | So sánh phương án | `Idempotency-Key`; không trùng theo (tài khoản, phương án): đã báo ⇒ `200` kèm báo cáo cũ, báo lần đầu khi phương án đã bị bỏ ⇒ `410`; giữ bản chụp phương án (TASK-019) |
| POST | `/api/app/v1/itinerary/trips/{tripId}/itinerary/selection` | `itinerary-api.md` v0.3 | impl | 1 | F-GD1-16, 26, 30 | So sánh phương án | `Idempotency-Key`; `201` chọn mới/thay, `200` đã chọn (TASK-016) |
| GET | `/api/app/v1/itinerary/trips/{tripId}/itinerary` | `itinerary-api.md` v0.7 | impl | 1 | F-GD1-26, 24, 27 | Lịch trình | Chi phí, cảnh báo tính khi đọc theo ngân sách, số người hiện tại (TASK-016); `excludesIntercityTransport` khi có chặng liên tỉnh chưa tính tiền (TASK-038) |
| PUT | `/api/app/v1/itinerary/trips/{tripId}/itinerary/activities` | `itinerary-api.md` v0.12 | impl | 1 | F-GD1-28, 29 | Sửa lịch trình | `version` (lệch ⇒ `409` + `currentVersion`); cảnh báo không chặn; thêm, sửa, xoá trong một lần lưu (TASK-025); nhận địa điểm từ gợi ý chưa xếp giờ rồi bỏ khỏi danh sách gợi ý (TASK-026); giờ bắt đầu bằng giờ kết thúc bị chặn (CQ-IT-02 chốt 08/12/2026); `isManuallyEdited` tuỳ chọn cho Hoàn tác (TASK-072) |
| PATCH | `/api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` | `itinerary-api.md` v0.21 | impl | 1 | F-GD1-29 · FR-LT-28 (RD) | Lịch trình · RD-57 | Ghim/bỏ ghim, không tính là sửa tay; `version` + 1 (TASK-027). `note`, `budgetVnd`, `backupPlaceId` (CR-022, TASK-189, 191, travel-backend #193) |
| POST | `/api/app/v1/itinerary/trips/{tripId}/itinerary/optimizations` | `itinerary-api.md` v0.11 | impl | — | FL-37, FL-19 (một phần) | RD-65 | Xem trước sắp lại cho bớt thời gian đi đường, không lưu; áp dụng qua `PUT …/activities` · CR-010 (TASK-071) |
| POST | `/api/app/v1/itinerary/trips/{tripId}/itinerary/activities` | `itinerary-api.md` v0.20 | impl | 1 | F-GD1-28, 19 | Thêm hoạt động | `Idempotency-Key`; nơi có sẵn, tự gõ tên, ghim trên bản đồ; chưa có giờ thì vào "Chưa xếp giờ" · CR-019: `source = catalog` (TASK-169, travel-backend #168), `manual`, `pinned` (TASK-172, travel-backend #181) |
| DELETE | `/api/app/v1/itinerary/trips/{tripId}/itinerary/unscheduled-suggestions/{suggestionId}` | `itinerary-api.md` v0.20 | impl | 1 | F-GD1-19 | Lịch trình | Bỏ một dòng "Chưa xếp giờ"; `version` · CR-019 (TASK-169, travel-backend #168) |
| POST | `/api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}/backup-swap` | `itinerary-api.md` v0.21 | impl | 1 | FR-LT-28 (RD) | RD-57 | Đổi sang nơi dự phòng, `version`, không cần `Idempotency-Key` (CR-022, TASK-191, travel-backend #193) |
| GET | `/api/app/v1/routing/trips/{tripId}/itinerary/map` | `route-api.md` v0.1 | impl | 1 | F-GD1-31, 32 | Bản đồ | Đường vẽ `polyline5` lưu cùng chặng khi chọn phương án, không đọc `route_cache` (TASK-032, travel-backend #56); lịch lưu trước V14 ⇒ đoạn `unavailable` |
| GET | `/api/app/v1/routing/destination-order` | `route-api.md` v0.3 | impl | 1 | F-GD1-33 | Tạo / sửa chuyến đi | Should · Hoàn thiện; theo `intercityTransport` (v0.2), bảng chặng liên tỉnh; TASK-035, travel-backend #61; số phút từng chặng `inputLegs`, `suggestedLegs` (v0.3) TASK-173, travel-backend #166; staging đã nạp bảng 09/12/2026 |
| GET | `/api/app/v1/community/me/profile` | `community-api.md` v0.2 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | CR-007 (TASK-046, travel-backend #84); `avatar` (v0.2, TASK-176, travel-backend #170) |
| PUT | `/api/app/v1/community/me/profile` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | Tên người dùng duy nhất · CR-007 (TASK-046, travel-backend #84) |
| PUT | `/api/app/v1/community/me/profile/avatar` | `community-api.md` v0.2 | impl | — | FR-KP-68 (RD) | RD-36 | Đặt, đổi ảnh đại diện; ảnh `kind = avatar` đã `ready` · TASK-176, travel-backend #170 |
| DELETE | `/api/app/v1/community/me/profile/avatar` | `community-api.md` v0.2 | impl | — | FR-KP-68 (RD) | RD-36 | Về hình mặc định · TASK-176, travel-backend #170 |
| GET | `/api/app/v1/community/usernames/{username}/availability` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | CR-007 (TASK-046, travel-backend #84) |
| GET | `/api/app/v1/community/profiles/{accountId}` | `community-api.md` v0.2 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 | CR-007 (TASK-050, travel-backend #88); `avatar`, cả hồ sơ riêng tư; đã chặn thì `null` (v0.2, TASK-176, travel-backend #170) |
| GET | `/api/app/v1/community/profiles/by-username/{username}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-13 | CR-007 (TASK-050, travel-backend #88) |
| GET | `/api/app/v1/community/profiles/search` | `community-api.md` v0.5 | impl | — | FR-KP-65, 69 (RD) | RD-03 | Tìm người theo một phần tên; hồ sơ riêng tư chỉ ra khi đúng cả tên người dùng · TASK-215 |
| PUT | `/api/app/v1/community/profiles/{accountId}/follow` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-36 | Một chiều · CR-007 (TASK-047, travel-backend #85; `409 COMMUNITY_BLOCKED` TASK-048, travel-backend #86) |
| DELETE | `/api/app/v1/community/profiles/{accountId}/follow` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-36 | CR-007 (TASK-047, travel-backend #85) |
| GET | `/api/app/v1/community/profiles/{accountId}/followers` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | CR-007 (TASK-051, travel-backend #89) |
| GET | `/api/app/v1/community/profiles/{accountId}/following` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | CR-007 (TASK-051, travel-backend #89) |
| PUT | `/api/app/v1/community/blocks/{accountId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 | Bỏ theo dõi hai chiều · CR-007 (TASK-048, travel-backend #86) |
| DELETE | `/api/app/v1/community/blocks/{accountId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-47 | CR-007 (TASK-048, travel-backend #86) |
| GET | `/api/app/v1/community/me/blocks` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-47 | CR-007 (TASK-048, travel-backend #86) |
| PUT | `/api/app/v1/community/hidden-posts/{postId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-60 · RD-10 | CR-007 (TASK-055, travel-backend #93) |
| DELETE | `/api/app/v1/community/hidden-posts/{postId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-60 · RD-10 | CR-007 (TASK-055, travel-backend #93) |
| PUT | `/api/app/v1/community/hidden-authors/{accountId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-60 | CR-007 (TASK-049, travel-backend #87) |
| DELETE | `/api/app/v1/community/hidden-authors/{accountId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-60 | CR-007 (TASK-049, travel-backend #87) |
| POST | `/api/app/v1/community/reports` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-09 · RD-10 | `Idempotency-Key`; vào hàng chờ quản trị · CR-007 (TASK-049, travel-backend #87; `account`, `post` ở TASK-054, `comment` ở TASK-057) |
| GET | `/api/app/v1/community/trips/{tripId}/share` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-14 | CR-007 (TASK-052, travel-backend #90) |
| PUT | `/api/app/v1/community/trips/{tripId}/share` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-14 | Riêng tư · Chỉ link · Công khai; bài khớp lịch hiện tại · CR-007 (TASK-052, travel-backend #90) |
| POST | `/api/app/v1/community/trips/{tripId}/share/link-rotation` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-14 | `Idempotency-Key` · CR-007 (TASK-052, travel-backend #90) |
| GET | `/api/app/v1/community/me/shares` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 · RD-63 | CR-007 (TASK-053, travel-backend #91) |
| GET | `/api/app/v1/community/shared-trips/{sharedTripId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-10 | CR-007 (TASK-054, travel-backend #92) |
| GET | `/api/app/v1/community/shared-trips/by-link/{linkToken}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-10 | Mở từ link · CR-007 (TASK-054, travel-backend #92) |
| GET | `/s/{linkToken}` | `community-api.md` v0.4 §3.12 | impl | — | FR-CD-48 (RD) | Trình duyệt | Trang HTML công khai, ngoài `/api`; mở app bằng `travelconnect://s/{linkToken}` (TASK-207, travel-backend #197) |
| GET | `/j/{code}` | `collab-api.md` v0.1 | impl | 3 | FL-27 | Trình duyệt | Trang HTML công khai, ngoài `/api`; link mời vào chuyến, mở app bằng `travelconnect://j/{code}` · TASK-213 |
| GET | `/api/app/v1/community/profiles/{accountId}/shared-trips` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-08 · RD-36 | CR-007 (TASK-054, travel-backend #92) |
| GET | `/api/app/v1/community/feed` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-60 · RD-01 | Tab Dành cho bạn, Bạn bè · CR-007 (TASK-056, travel-backend #94) |
| PUT | `/api/app/v1/community/posts/{postId}/like` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 · RD-10 | CR-007 (TASK-059, travel-backend #97) |
| DELETE | `/api/app/v1/community/posts/{postId}/like` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 · RD-10 | CR-007 (TASK-059, travel-backend #97) |
| GET | `/api/app/v1/community/posts/{postId}/comments` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 | CR-007 (TASK-057, travel-backend #95) |
| POST | `/api/app/v1/community/posts/{postId}/comments` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 | `Idempotency-Key`; một tầng trả lời · CR-007 (TASK-057, travel-backend #95) |
| DELETE | `/api/app/v1/community/posts/{postId}/comments/{commentId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 | CR-007 (TASK-057, travel-backend #95) |
| PUT | `/api/app/v1/community/posts/{postId}/comments/{commentId}/like` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 | CR-007 (TASK-058, travel-backend #96) |
| DELETE | `/api/app/v1/community/posts/{postId}/comments/{commentId}/like` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-09 | CR-007 (TASK-058, travel-backend #96) |
| POST | `/api/app/v1/community/shared-trips/{sharedTripId}/copies` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-10 | `Idempotency-Key`; không tạo bản trùng · CR-007 (TASK-060, travel-backend #97) |
| PUT | `/api/app/v1/community/me/saved/places/{placeId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | CR-007 (TASK-061, travel-backend #97) |
| DELETE | `/api/app/v1/community/me/saved/places/{placeId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 · RD-36 | CR-007 (TASK-061, travel-backend #97) |
| PUT | `/api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-10 | CR-007 (TASK-062, travel-backend #97) |
| DELETE | `/api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-10 · RD-36 | CR-007 (TASK-062, travel-backend #97) |
| GET | `/api/app/v1/community/me/saved` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-36 | CR-007 (TASK-063, travel-backend #97) |
| GET | `/api/app/v1/community/places/{placeId}/reviews` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | CR-007 (TASK-065, travel-backend #97) |
| GET | `/api/app/v1/community/places/{placeId}/review-summary` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | Tách khỏi `Place.rating` · CR-007 (TASK-065, travel-backend #97) |
| PUT | `/api/app/v1/community/places/{placeId}/reviews/me` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | 1–5 sao · CR-007 (TASK-064, travel-backend #97) |
| DELETE | `/api/app/v1/community/places/{placeId}/reviews/me` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | CR-007 (TASK-064, travel-backend #97) |
| GET | `/api/app/v1/community/places/{placeId}/shared-trips` | `community-api.md` v0.1.3 | impl | — | FR-KP / FR-CD-48 (RD) | RD-06 | CR-007 (TASK-065, travel-backend #97) |
| POST | `/api/app/v1/community/checkin/place-suggestions` | `community-api.md` v0.7 | impl | — | FR-KP-62 (RD) | RD-50 | Gợi ý nơi; vị trí không lưu, không log · TASK-187; `coverPhoto` (v0.5, TASK-216); `currentArea`, `areaPlaces` (v0.7, TASK-230, chưa code) |
| POST | `/api/app/v1/community/posts` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-50 | `Idempotency-Key`; ảnh `kind = checkin` · TASK-187 |
| GET | `/api/app/v1/community/posts/{postId}` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-09 · RD-10 | Mở bài theo id, cả hai loại · TASK-188 |
| PATCH | `/api/app/v1/community/posts/{postId}` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-09 | `version` · TASK-187 |
| DELETE | `/api/app/v1/community/posts/{postId}` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-09 | TASK-187 |
| GET | `/api/app/v1/community/profiles/{accountId}/check-ins` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-08 · RD-36 | TASK-187 |
| PUT | `/api/app/v1/community/posts/{postId}/trip` | `community-api.md` v0.6 | impl | — | FR-KP-62 (RD) | RD-50 · RD-09 | Gắn bài vào chuyến · TASK-220 |
| DELETE | `/api/app/v1/community/posts/{postId}/trip` | `community-api.md` v0.6 | impl | — | FR-KP-62 (RD) | RD-09 | Gỡ chuyến · TASK-220 |
| GET | `/api/app/v1/trip/trips/{tripId}/memories` | `community-api.md` v0.6 | impl | — | FR-CD-44 (RD) | RD-11h | Kỷ niệm từ bài check-in · TASK-220 |
| PUT | `/api/app/v1/community/me/saved/check-ins/{postId}` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-09 | TASK-188 |
| DELETE | `/api/app/v1/community/me/saved/check-ins/{postId}` | `community-api.md` v0.3 | impl | — | FR-KP-62 (RD) | RD-09 · RD-36 | TASK-188 |
| POST | `/api/app/v1/media/uploads` | `media-api.md` v0.1.1 | impl | — | FR-NN-87 (RD) | Mọi màn có ảnh | `Idempotency-Key`; trả chữ ký tải thẳng lên kho ảnh · CR-008, ADR-E11 · TASK-070 |
| POST | `/api/app/v1/media/uploads/{mediaId}/complete` | `media-api.md` v0.1.1 | impl | — | FR-NN-87 (RD) | Mọi màn có ảnh | `Idempotency-Key`; kiểm lại, kiểm nội dung · CR-008 · TASK-070 |
| GET | `/api/app/v1/media/{mediaId}` | `media-api.md` v0.1.1 | impl | — | FR-NN-87 (RD) | Mọi màn có ảnh | Hỏi 2 giây khi `processing` · CR-008 · TASK-070 |
| DELETE | `/api/app/v1/media/{mediaId}` | `media-api.md` v0.1.1 | impl | — | FR-NN-87 (RD) | Mọi màn có ảnh | Chỉ ảnh chưa gắn · CR-008 · TASK-070 |
| GET | `/api/app/v1/notification/notifications` | `notification-api.md` v0.2 | impl | — | FR-KP-76 (RD) | RD-05 | Gồm loại tin nhắn `chat.message.received` · CR-026 (TASK-204, travel-backend #198) |
| POST | `/api/app/v1/notification/notifications/{notificationId}/read` | `notification-api.md` v0.2 | impl | — | FR-KP-76 (RD) | RD-05 | Trả `target` để mở màn; gồm đích chat · CR-026 (TASK-204, travel-backend #198) |
| POST | `/api/app/v1/notification/notifications/read-all` | `notification-api.md` v0.1 | impl | — | FR-KP-76 (RD) | RD-05 | AC-KP-76.1 · CR-009 · TASK-068 |
| GET | `/api/app/v1/notification/unread-count` | `notification-api.md` v0.1 | impl | — | FR-KP-76 (RD) | Chuông | Gọi khi trở lại màn hình, không hỏi định kỳ · CR-009 · TASK-068 |
| PUT | `/api/app/v1/notification/devices/{deviceId}` | `notification-api.md` v0.1 | impl | — | FR-KP-77 (RD) | RD-05e, 05f | Token FCM + trạng thái quyền; ADR-E12 · CR-009 · TASK-069 |
| DELETE | `/api/app/v1/notification/devices/{deviceId}` | `notification-api.md` v0.1 | impl | — | FR-KP-77 (RD) | — | Gọi trước khi đăng xuất · CR-009 · TASK-069 |
| GET | `/api/app/v1/notification/settings` | `notification-api.md` v0.2 | impl | — | FR-TK-12 (RD) | RD-39e | Ba công tắc; `messages` mặc định tắt · CR-026 (TASK-203, travel-backend #198) |
| PATCH | `/api/app/v1/notification/settings` | `notification-api.md` v0.2 | impl | — | FR-TK-12 (RD) | RD-39e | Chỉ gửi công tắc cần đổi, gồm `messages` · CR-026 (TASK-203, travel-backend #198) |
| POST | `/api/app/v1/assistant/messages` | `assistant-api.md` v0.1 | impl | 2 | FL-21 | RD-28 | `Idempotency-Key`; `202`, trừ một lượt · CR-011 · TASK-073 |
| GET | `/api/app/v1/assistant/messages/{messageId}` | `assistant-api.md` v0.1 | impl | 2 | FL-21 | RD-28 | Hỏi mỗi 2 giây khi `pending`; tối đa 60 giây · CR-011 · TASK-073 |
| GET | `/api/app/v1/assistant/quota` | `assistant-api.md` v0.1 | impl | 2 | OFL-39 | RD-28h, 28k | 30 lượt mỗi ngày, cấu hình được · CR-011 · TASK-073 |
| GET | `/api/app/v1/assistant/trips` | `assistant-api.md` v0.6 | impl | 2 | FL-21 | RD-03 | `limit`, `offset` · CR-024 (TASK-206, travel-backend #196) |
| GET | `/api/app/v1/assistant/trips/{tripId}/messages` | `assistant-api.md` v0.6 | impl | 2 | FL-21 | RD-28 | `before`, `limit` · CR-024 (TASK-206, travel-backend #196) |
| GET | `/api/app/v1/chat/conversations` | `chat-api.md` v0.1 | impl | — | FR-KP-72, 73 (RD) | RD-03 | `unread`, `limit`, `offset` · TASK-193 · CR-023 |
| POST | `/api/app/v1/chat/direct` | `chat-api.md` v0.1 | impl | — | FR-KP-73 (RD) | RD-08 · RD-03g | Một cặp một cuộc · TASK-193 · CR-023 |
| GET | `/api/app/v1/chat/contacts` | `chat-api.md` v0.1 | impl | — | FR-KP-73 (RD) | RD-03l | `q` · TASK-194 · CR-023 |
| GET | `/api/app/v1/chat/conversations/{conversationId}/messages` | `chat-api.md` v0.1 | impl | — | FR-KP-72, 73 (RD) | RD-03c | `before` hoặc `since` · TASK-193 · CR-023 |
| POST | `/api/app/v1/chat/conversations/{conversationId}/messages` | `chat-api.md` v0.1 | impl | — | FR-KP-72, 73 (RD) | RD-03c | `Idempotency-Key`; ảnh `kind = chat_image` · TASK-193 · CR-023 |
| DELETE | `/api/app/v1/chat/conversations/{conversationId}/messages/{messageId}` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03h, 03i | Thu hồi · TASK-193 · CR-023 |
| PUT | `/api/app/v1/chat/conversations/{conversationId}/messages/{messageId}/heart` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03j | TASK-193 · CR-023 |
| DELETE | `/api/app/v1/chat/conversations/{conversationId}/messages/{messageId}/heart` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03k | TASK-193 · CR-023 |
| POST | `/api/app/v1/chat/conversations/{conversationId}/read` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03c | `upToSeq` · TASK-193 · CR-023 |
| PUT | `/api/app/v1/chat/conversations/{conversationId}/mute` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03m, 03n | TASK-193 · CR-023 |
| GET | `/api/app/v1/chat/search` | `chat-api.md` v0.1 | impl | — | FR-KP-72 (RD) | RD-03m | `q` không dấu · TASK-194 · CR-023 |
| POST | `/api/app/v1/chat/shares` | `chat-api.md` v0.1 | impl | — | FR-KP-63, 73 (RD) | M04 | `Idempotency-Key`; tới 10 người · TASK-194 · CR-023 |

| POST | `/api/app/v1/realtime/tickets` | `realtime-api.md` v0.1 | impl | — | FR-NN-89 (RD) | RD-03 | Cấp vé một lần, TTL 30 giây · CR-026 (TASK-202, travel-backend #198) |
| GET | `/api/app/v1/realtime/socket` | `realtime-api.md` v0.1 | impl | — | FR-NN-89 (RD) | RD-03 | WebSocket Upgrade bằng vé · CR-026 (TASK-202, travel-backend #198) |
| GET | `/api/app/v1/trip/trips/{tripId}/members` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Thành viên, lời mời, người xin vào · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/members` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13b | `Idempotency-Key`; người chỉ có tên · CR-027 · TASK-212 |
| PATCH | `/api/app/v1/trip/trips/{tripId}/members/{memberId}` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Đổi vai trò · CR-027 · TASK-212 |
| DELETE | `/api/app/v1/trip/trips/{tripId}/members/{memberId}` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Đưa ra khỏi chuyến · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/leave` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Rời chuyến · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/ownership-transfer` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Chuyển quyền Trưởng nhóm · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/invitations` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13c | `Idempotency-Key`; `accountId` hoặc `username` · CR-027 · TASK-212 |
| DELETE | `/api/app/v1/trip/trips/{tripId}/invitations/{invitationId}` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Thu hồi lời mời · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/join-code` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13d | Mã 6 ký tự, 7 ngày; `renew` · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/join-requests/{requestId}/approve` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Đồng ý cho vào · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/trips/{tripId}/join-requests/{requestId}/reject` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13 | Từ chối · CR-027 · TASK-212 |
| GET | `/api/app/v1/trip/invitations` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-05 | Lời mời của tôi · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/invitations/{invitationId}/accept` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-05 | Nhận lời · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/invitations/{invitationId}/decline` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-05 | Từ chối · CR-027 · TASK-212 |
| POST | `/api/app/v1/trip/join-requests` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13k | `Idempotency-Key`; xin vào bằng mã · CR-027 · TASK-212 |
| GET | `/api/app/v1/trip/join-requests` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-05 · RD-11 | Yêu cầu của tôi · CR-027 · TASK-212 |
| DELETE | `/api/app/v1/trip/join-requests/{requestId}` | `collab-api.md` v0.1 | impl | 3 | FL-27 | RD-13l | Thu hồi yêu cầu · CR-027 · TASK-212 |
| POST | `/api/app/v1/chat/trips/{tripId}/group` | `chat-api.md` v0.3 | impl | — | FR-KP-72 (RD) | RD-03 | Mở nhóm của chuyến · CR-027 · TASK-214 |
| GET | `/api/app/v1/tour/tours` | `tour-api.md` v0.1 | impl | — | FR-LT-36 (RD) | RD-19 | Tour của một điểm đến · CR-028 · TASK-218 |
| GET | `/api/app/v1/tour/tours/{tourId}` | `tour-api.md` v0.1 | impl | — | FR-LT-36 (RD) | RD-19b | Chi tiết tour · CR-028 · TASK-218 |
| GET | `/api/app/v1/expense/trips/{tripId}/summary` | `expense-api.md` v0.1 | impl | — | FR-CD-54 (RD) | RD-22 · 22b | Tổng chi, ngân sách · CR-029 · TASK-219 |
| GET | `/api/app/v1/expense/trips/{tripId}/expenses` | `expense-api.md` v0.1 | impl | — | FR-CD-54 (RD) | RD-22 · 57h | Danh sách khoản chi · CR-029 · TASK-219 |
| POST | `/api/app/v1/expense/trips/{tripId}/expenses` | `expense-api.md` v0.1 | impl | — | FR-CD-54 (RD) | RD-22c–22g · 57h | Ghi khoản chi · CR-029 · TASK-219 |
| PATCH | `/api/app/v1/expense/trips/{tripId}/expenses/{expenseId}` | `expense-api.md` v0.1 | impl | — | FR-CD-54 (RD) | RD-22e | Sửa khoản chi · CR-029 · TASK-219 |
| DELETE | `/api/app/v1/expense/trips/{tripId}/expenses/{expenseId}` | `expense-api.md` v0.1 | impl | — | FR-CD-54 (RD) | RD-22e | Xoá khoản chi · CR-029 · TASK-219 |

<!-- Thêm dòng khi viết contract. Không thêm path chưa có trong file domain. -->
