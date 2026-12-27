# TASK-010: Ước tính chi phí và xếp hạng phương án theo ngân sách
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (3/5)
**Dependencies**: none — đầu vào là record riêng trong `costing/domain/CostEstimate.java` (giá + đơn vị + trạng thái từng khoản) và `PlanRanker` chỉ nhận `(CostEstimate, thứ tự sinh)`; nối với `Place` (TASK-008) và phương án đã xếp giờ (TASK-009) là việc của TASK-011 ⇒ gỡ dep bằng đổi ranh giới
**Parallel**: yes — §12 rời hoàn toàn mọi task Luồng AI (file mới trong `costing/` và `planner/domain/PlanRanker.java`); kiểm lại bằng task-collision.sh khi viết FRS đầy đủ

> ⏳ **Phiếu khung** (13/11/2026, duyệt tách chain). FRS đầy đủ viết bằng `/task-write TASK-010`, PASS `/task-review` trước khi thi công.

> ⚠️ **Thay một phần bởi [TASK-140](TASK-140.md) (27/12/2026, CR-015): phần `PlanRanker` và `PlanRankerTest` (xếp theo ngân sách) bị bỏ, thứ tự theo nhịp đi. Phần `CostCalculator` vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Hàm thuần (rule 03 luật 2, rule 07 "chi phí, xếp hạng tính bằng code"): `CostCalculator` ra `CostEstimate` theo công thức `itinerary-api.md` §3.8; `PlanRanker` xếp ≤3 phương án theo BRULE-ATP-17, 47.
**Out-of-scope:** chọn lựa chọn lưu trú/ăn uống (FR-BE-27, 28) — nhận vào lựa chọn `rank = 1` như tham số; chi phí chặng liên tỉnh (CQ-IT-04).

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-30 · FR-BE-31 · FR-BE-32 |
| Feature | F-GD1-24 (AC-F24.1 → F24.9) · F-GD1-15 (AC-F15.1 → F15.5) · F-GD1-13 (AC-F13.1) |
| BRD | BRULE-ATP-05, 11, 14, 17, 37, 38, 46, 47 |
| Contract | `itinerary-api.md` v0.1 §3.2 (`rank`), §3.8 (`CostEstimate`, công thức, ví dụ 6.237.000) |
| Chain | CH-008-plan-generation: TASK-008 (1/5) · TASK-009 (2/5) · **TASK-010 (3/5)** · TASK-011 (4/5) · TASK-012 (5/5) |

## 3. Yêu cầu chức năng
- **FR-T010-1** — Lưu trú = giá phòng lựa chọn 1 × (ngày lịch − 1) × ⌈người ÷ 2⌉; ăn uống = giá lựa chọn 1 × người × 3 bữa × số ngày; vé = giá × người; nội thành theo xe; dự phòng = 10% tổng đã biết làm tròn lên bội 1.000.
- **FR-T010-2** — Thiếu giá ⇒ `status` `partial`/`unknown`, `isIncomplete = true`, nhóm vào `notIncluded`; `parking` `not_applicable` không tính; không dùng 0 thay thiếu.
- **FR-T010-3** — `travelerCount = null` ⇒ `travelerCountUsed = 1`, `isTravelerCountAssumed = true`.
- **FR-T010-4** — `overBudgetVnd`, `isOverBudget` theo `budgetVnd`.
- **FR-T010-5** — `PlanRanker`: không vượt trước vượt; trong nhóm không vượt tổng cao đứng đầu; đều vượt thì vượt ít đứng đầu; hoà ⇒ ít khoản "chưa gồm" hơn, rồi thứ tự sinh.

## 4. Giao diện & Trạng thái
n/a — hàm thuần.

## 5. Giao diện tích hợp & Dữ liệu
n/a — không chạm API; kiểu `CostEstimate` khớp đúng field §3.8.

## 5b. Data model & Migration
n/a — không chạm lưu trữ.

## 6. Quy tắc nghiệp vụ & Biên
Mọi số là VND `long`. Chi tiết ở FRS đầy đủ.

## 7. Xử lý lỗi
n/a.

## 8. NFR liên quan
Coverage dòng ≥85% cho tính chi phí (rule 02).

## 9. Acceptance Criteria (EARS)
Viết ở FRS đầy đủ từ AC của FR-BE-30/31/32; giữ nguyên ví dụ contract §3.8 (3 người, 3 ngày, 600.000/đêm ⇒ 6.237.000).

## 10. Test Cases (≥3)
- [ ] Write test: `CostCalculatorTest` — ví dụ §3.8 ra đúng từng nhóm và `totalVnd = 6237000`, `isIncomplete = true`, `notIncluded = [attraction_tickets]`.
- [ ] Write test: `CostCalculatorTest` — `travelerCount = null` ⇒ tạm tính 1 người; vượt ngân sách ⇒ `overBudgetVnd`; làm tròn dự phòng.
- [ ] Write test: `PlanRankerTest` — các ca BRULE-ATP-17, 47 (không vượt / vượt / hoà).

## 11. Giả định & Câu hỏi mở
CQ-IT-04 (chặng liên tỉnh theo người hay theo xe) · giá chặng nội thành đến từ FR-BE-29 (chưa có — nhận `unknown`).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/costing/domain/CostEstimate.java` — tạo mới
- `src/main/java/com/aitravelplanner/costing/domain/CostCalculator.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanRanker.java` — tạo mới
- `src/test/java/com/aitravelplanner/costing/domain/CostCalculatorTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/PlanRankerTest.java` — tạo mới
- `docs/progress/journal/2026-11-13-task-010-costing-ranking.md` — tạo mới
