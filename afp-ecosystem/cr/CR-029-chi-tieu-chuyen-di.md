# CR-029 · Chi tiêu của chuyến (bản gọn)

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md).

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 31/12/2026 |
| **Người lập** (BA/PM) | Backend |
| **Người yêu cầu** | Bình · 31/12/2026, theo travel-backend issue 118 |
| **Sức ép thời gian** | Không cần cho demo 31/12; không merge trước demo |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — tính năng của bộ RD, GĐ1 không có |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có, chỉ thêm: `expense-api.md` v0.1 (5 endpoint), `trip-api.md` v0.7 (1 field) |
| **Feature / mã liên quan** | RD PRD FR-CD-54 · màn RD-22, 22b–22g, 57h |

## 1. Cần gì

Trong chuyến, người đi ghi lại từng khoản đã chi, xem tổng theo ngày và theo nhóm, và biết khi nào sắp hết ngân sách.

## 2. Vì sao

App chỉ có chi phí ước tính của lịch, chưa có chỗ ghi tiền đã chi thật.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 31/12/2026. Module mới `expense`, một bảng, một cột ở `trip` |
| **Người đối trọng** | Sang duyệt PR |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | Additive, CASC-E-066 |
| **Phát hành / quyền riêng tư** | Mô tả khoản chi là dữ liệu riêng của nhóm: không log, không gửi AI, không vào bản chia sẻ. Xoá chuyến thì xoá theo; người ghi xoá tài khoản thì khoản chi ở lại chuyến chung, không còn tên người ghi |

## 4. Phương án

| | Nội dung | Rủi ro |
|---|---|---|
| **A** (chọn) | Ghi, sửa, xoá, tổng hợp, ngưỡng ngân sách. Chia tiền, Ví, hoá đơn làm sau bằng cách thêm field và endpoint | Khoản ghi trước khi có chia tiền sẽ chưa có người trả, phiếu chia tiền phải đặt mặc định |
| **B** | Làm đủ FR-CD-54, 55, 56 một lần | Lâu, phụ thuộc phần thành viên chuyến chưa lên `main` |

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Bình · 31/12/2026. Sang đồng ý 31/12/2026 (Bình báo lại) |
| **Delta hồ sơ** | `expense-api.md` v0.1 · `trip-api.md` v0.7 · `registry.md` +5 dòng · CASC-E-066 · `afp-backend` PRD FR-BE-71 · data-model §4.10 · TASK-219 |
| **Branch / PR** | `backend/spec/cr-029-chi-tieu` |
| **Đã ghi DECISIONS** | Có, dòng 31/12/2026 |
