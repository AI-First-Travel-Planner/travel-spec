# TASK-219: Chi tiêu của chuyến
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-212, 213 (vai trò trong chuyến), TASK-218 (V59 lên trước)
**Parallel**: no — migration V60

> Viết 31/12/2026 theo CR-029.

## 1. Mục đích & Phạm vi
Ví dụ: Lan đặt ngân sách chi tiêu 5.000.000 đ. Tổng chi đang 3.900.000 đ, Minh (Người sửa) ghi thêm bữa tối 150.000 đ: khoản chi được lưu và App báo đã dùng 80% ngân sách.

**In-scope:** `expense-api.md` v0.1; `spendingBudgetVnd` ở `trip-api.md` v0.7.
**Out-of-scope:** chia tiền, ai đưa ai, Ví, ảnh và quét hoá đơn.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-CD-54 (RD) | AC-CD-54.1 → 54.5 |
| PRD hệ | FR-BE-71 | |
| Contract | `expense-api.md` v0.1, `trip-api.md` v0.7 | CASC-E-066 |
| Design (consumer) | RD-22, 22b–22g, 57h | |

## 3. Yêu cầu chức năng
- **FR-T219-1** — Ghi, sửa, xoá theo contract §2.3–2.5, quyền theo vai trò trong chuyến.
- **FR-T219-2** — Mọi lần ghi khoá dòng chuyến trước, để hai người ghi cùng lúc không cùng nhận hoặc cùng mất cảnh báo ngưỡng.
- **FR-T219-3** — Tổng hợp tính từ khoản chi lúc đọc, không lưu số tổng.
- **FR-T219-4** — `spendingBudgetVnd` sửa qua `PATCH` chuyến, không huỷ lượt tạo phương án.
- **FR-T219-5** — Không log mô tả, số tiền.

## 5b. Data model & Migration
V60: bảng `expense`, cột `trip.spending_budget_vnd` (`data-model.md` §4.10).

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Ngưỡng | So bằng số nguyên: `tổng × 100 ≥ ngân sách × 80` |
| Sửa làm tổng giảm hoặc vẫn cùng ngưỡng | `crossed = null` |
| Từ dưới 80% lên thẳng trên 100% | `crossed = exceeded_100` |
| Đổi nhóm, mô tả đang là tên nhóm cũ | Mô tả đổi theo |
| Hoạt động bị xoá, lịch tạo lại | Khoản chi giữ, `activityId = null` |
| Người ghi xoá tài khoản | Khoản chi giữ, `createdBy = null` |

## 7. Xử lý lỗi
Theo contract §4.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T219-1** — WHEN mô tả hoặc ngày trống THE SYSTEM SHALL lưu tên nhóm, ngày hôm nay giờ Việt Nam.
- [ ] **AC-T219-2** — WHEN khoản chi làm tổng vừa chạm ngưỡng THE SYSTEM SHALL lưu và trả `crossed` đúng một lần.
- [ ] **AC-T219-3** — IF chưa đặt ngân sách THEN THE SYSTEM SHALL trả `budget = null`.
- [ ] **AC-T219-4** — IF người gọi là Người xem THEN THE SYSTEM SHALL trả `403 TRIP_NOT_EDITOR`, không ghi.
- [ ] **AC-T219-5** — IF `version` cũ THEN THE SYSTEM SHALL trả `409` kèm khoản chi hiện tại.
- [ ] **AC-T219-6** — WHEN gửi lại cùng `Idempotency-Key` THE SYSTEM SHALL không ghi khoản thứ hai.
- [ ] **AC-T219-7** — WHEN sửa `spendingBudgetVnd` THE SYSTEM SHALL không huỷ lượt tạo phương án đang chạy.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | Unit `ExpenseSummaryTest` | Ngưỡng 79,99%, 80%, 100%; phần trăm làm tròn xuống; còn lại âm; chưa đặt ngân sách; xếp ngày, nhóm |
| TC-02 | Unit `ExpenseInputTest` | Mặc định, giới hạn số tiền, sai kiểu, mô tả dài, merge-patch |
| TC-03 | Integration `ExpenseIT` | Ghi, sửa, xoá, lọc, vai trò, `409`, gửi lại cùng key, hoạt động không thuộc lịch, xoá tài khoản người ghi, hai người ghi cùng lúc |
| TC-04 | Integration `UpdateTripIT` | `spendingBudgetVnd`: đặt, xoá, ≤ 0 |

Eval: không có AI — không cần eval case (rule 07).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V60__expense.sql` — tạo mới
- `src/main/java/com/aitravelplanner/expense/**` — tạo mới
- `src/main/java/com/aitravelplanner/trip/**` — sửa (`spendingBudgetVnd`)
- `src/main/java/com/aitravelplanner/itinerary/application/TripPlaceQueries.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
