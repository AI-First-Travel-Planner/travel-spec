# CR-028 · Tour quanh điểm đến

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md).

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 31/12/2026 |
| **Người lập** (BA/PM) | Backend |
| **Người yêu cầu** | Bình · 31/12/2026, theo travel-backend issue 117 mục 4 |
| **Sức ép thời gian** | Không cần cho demo 31/12; không merge trước demo |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng của bộ RD, GĐ1 không có |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có, chỉ thêm: `tour-api.md` v0.1 (2 endpoint) |
| **Feature / mã liên quan** | RD PRD FR-LT-36 · màn RD-19, 19b · App TASK-034 |

## 1. Cần gì

App xem được danh sách và chi tiết tour của từng điểm đến. Dữ liệu trước mắt là một bộ tour mẫu.

## 2. Vì sao

Mục Tour của App đang trống. Chưa có nguồn tour và chưa có màn quản trị nhập tour.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 31/12/2026. Module mới `tour`, một bảng, chỉ đọc; ảnh lấy từ địa điểm sẵn có |
| **Người đối trọng** | Sang duyệt PR |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | Additive, CASC-E-065 |
| **Phát hành / quyền riêng tư** | Không có dữ liệu cá nhân. Tour mẫu có cờ `isSample` để người xem không tưởng là tour đang bán |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** (chọn) | API đọc và 24 tour mẫu, nhà cung cấp ghi "Nhà cung cấp mẫu" | Giá chỉ để minh hoạ |
| **B** | Lấy tour của công ty có thật | Giá và nội dung dễ sai, phải kiểm từng tour |

Thêm tour vào lịch cần đổi `itinerary-api.md` (hoạt động không có `placeId`), làm phiếu sau.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Bình · 31/12/2026. Sang đồng ý 31/12/2026 (Bình báo lại) |
| **Delta hồ sơ** | `tour-api.md` v0.1 · `registry.md` +2 dòng · CASC-E-065 · `afp-backend` PRD FR-BE-70 · data-model §4.9 · TASK-218 |
| **Branch / PR** | `backend/spec/cr-028-tour` |
| **Đã ghi DECISIONS** | Có, dòng 31/12/2026 |
