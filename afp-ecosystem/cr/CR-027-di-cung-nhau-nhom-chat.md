# CR-027 · Đi cùng nhau và nhóm chat của chuyến

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). CR-025 dành cho check-in ở nơi tự thêm (PR 283).

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 31/12/2026 |
| **Người lập** (BA/PM) | Backend |
| **Người yêu cầu** | Bình · 31/12/2026: làm đi cùng nhau và nhóm chat trước. Phần nhóm chat: travel-backend issue 162 |
| **Sức ép thời gian** | Không cần cho demo 31/12; không merge trước demo |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng GĐ3 (FL-27) làm sớm |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có, chỉ thêm: `collab-api.md` v0.1 (17 endpoint); `trip-api` v0.6, `itinerary-api` v0.22, `chat-api` v0.3, `notification-api` v0.3, `realtime-api` v0.2 |
| **Feature / mã liên quan** | FL-27, FR-ATP-80, 81, BRULE-ATP-80, 83 · RD PRD FR-CD-45, FR-KP-72 · màn RD-13, RD-05, RD-03 |

## 1. Cần gì

Nhiều người cùng xem và sửa một chuyến: mời bằng tên người dùng, mã hoặc link, có vai trò, rời được. Người vào chuyến mặc định chỉ xem; Trưởng nhóm quyết ai được sửa. Mỗi chuyến có một nhóm chat.

## 2. Vì sao

Chuyến đang thuộc đúng một tài khoản. Nhóm chat, bình chọn, nhật ký thay đổi, chia tiền đều chờ phần thành viên này.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 31/12/2026. Mọi đường đọc, sửa chuyến đi qua `TripService`, nên kiểm quyền đổi ở một chỗ. `trip.account_id` giữ là Trưởng nhóm (Q-DB-05), thành viên ở bảng `trip_member` |
| **Người đối trọng** | Sang duyệt PR |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | Additive. App cũ vẫn chạy; chuyến được mời sẽ hiện trong danh sách của app cũ, nút sửa thông tin và xoá sẽ báo lỗi `403` |
| **Phát hành / quyền riêng tư** | Người trong chuyến thấy tên, ảnh, ghi chú, ngân sách của nhau trong chuyến đó. Chưa nhận lời thì không xem được gì |
| **Dependency** | Không thêm. App phải nhận đường dẫn mới `travelconnect://j/{code}` và có chỗ cấp quyền sửa |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** (chọn) | Thành viên và quyền trước, rồi nhóm chat. Bình chọn, nhật ký, La Cà trong nhóm làm phiếu sau | Người dùng chưa thấy ai vừa sửa gì |
| **B** | Làm đủ RD-13 một lần | Phiếu lớn, khó duyệt; bình chọn cần nối vào lịch trình |
| **C** | Chỉ làm nhóm chat, thành viên là người được thêm vào nhóm | Người trong nhóm không xem được chuyến; phải làm lại |

Sửa đồng thời giữ theo `version` của cả lịch trình như đang chạy (RD PRD AC-CD-47.3, Sang chốt 23/12).

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Bình · 31/12/2026 chọn làm hai phần này trước; cùng ngày chốt mặc định Người xem và có link mời; phần còn lại ở `collab-api.md` §7 theo cột Tạm. Sang đồng ý 31/12/2026 (Bình báo lại) |
| **Delta hồ sơ** | Các contract ở trên · `registry.md` +18 dòng · CASC-E-061, CASC-E-062 · `afp-backend` PRD FR-BE-68, FR-BE-69 · data-model §4.8 · TASK-212, 213, 214 |
| **Branch / PR** | `backend/spec/cr-027-di-cung-nhau`, PR 298 |
| **Đã ghi DECISIONS** | Có, dòng 31/12/2026 |
