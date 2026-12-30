# TASK-192: Ngân sách riêng của hoạt động vào chi phí
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~15 phút viết code và test, ước theo TASK-185; chưa tính chờ duyệt và chạy đủ bộ test · **Session**: 1 phiên làm việc
**Chain**: CR-022 (4/4) — TASK-189 → TASK-190 → TASK-191 → TASK-192
**Dependencies**: TASK-189 (blocks) — `budgetVnd` đã lưu · TASK-079 (file, đã xong) — xem trước chi phí của La Cà · `itinerary-api.md` v0.21 §3.8 (contract, **chưa ký**) · CR-022 câu 3 (contract), Bình chốt 30/12/2026
**Parallel**: no — `ItineraryService.java` trùng TASK-189, 190, 191. Làm lần lượt theo chain

> Viết 30/12/2026 theo travel-backend issue 114 và CR-022, đề xuất A của câu 1 và câu 2. **Cả hai câu: Bình chọn A, 30/12/2026; chờ Sang xác nhận.** Bình cho code trước ở nhánh trên máy, chưa push (31/12/2026); nếu Sang chọn khác thì sửa lại phần API. Chỉ mở PR code sau khi Sang xác nhận và contract v0.21 merge. Không merge trước buổi demo 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: nhóm 3 người, Lan đặt 450.000đ cho Bà Nà. Tổng chi phí phải cộng đúng 450.000đ, không phải 1.350.000đ, và không cộng thêm giá vé của Bà Nà.

**In-scope:** chi phí của lịch đã lưu; số tiền xem trước của La Cà.

**Out-of-scope:** chi phí của phương án chưa chọn; dùng ngân sách riêng khi AI tạo lịch; "Đã chi"; tách ngân sách thành nhóm chi phí mới.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-BE-66 (AC-BE-66.6) · FR-BE-31 · FR-LT-28 (AC-LT-28.2) | |
| CR | CR-022 câu 3 | Tiền cả nhóm |
| Contract | `itinerary-api.md` v0.21 §3.8 | CASC-E-054 |
| Rule | BRULE-ATP-11 · `03-structure.md` | |

## 3. Yêu cầu chức năng
- **FR-T192-1 — Thay giá vé.** Hoạt động có `budgetVnd` đóng góp đúng số đó vào `attraction_tickets`, không nhân số người.
- **FR-T192-2 — Xem trước của La Cà.** `previewCost` dùng cùng phép tính, theo hoạt động chứ không chỉ theo nơi.
- **FR-T192-3 — Chênh lệch của La Cà.** Nơi bị đổi mà hoạt động có ngân sách riêng thì không cần giá của nơi đó để nêu chênh lệch.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái ở app theo RD-57 (`rd-57-chi-tiet-hoat-dong.md`).

## 5. Giao diện tích hợp & Dữ liệu
Không đổi hình dạng `CostEstimate`. Chỉ đổi số ở `attraction_tickets`, `totalVnd`, khoản dự phòng, `isOverBudget`, `overBudgetVnd`, và trạng thái `known` / `partial` / `unknown`.

## 5b. Data model & Migration
n/a.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Công thức
`attraction_tickets` = tổng ngân sách riêng + (tổng giá vé của các hoạt động **không** có ngân sách riêng × số người).

| 3 người | Vé nơi A | Nơi B | `attraction_tickets` | Trạng thái |
|---|---|---|---|---|
| Chưa đặt | 40.000 | chưa có giá | 120.000 | `partial` |
| Đặt 450.000 cho B | 40.000 | — | 570.000 | `known` |
| Đặt 450.000 cho A | — | chưa có giá | 450.000 | `partial` |

- `sources[]` chỉ gồm nguồn của giá vé được dùng. Mọi hoạt động đều có ngân sách riêng thì `sources` rỗng.
- Số chặng chưa biết giá vẫn tính theo số hoạt động, không bớt khi có ngân sách riêng.
- Khoản dự phòng 10% tính trên tổng mới, theo công thức có sẵn.

### 6.2 La Cà
- `Variant` nhận hoạt động (id và nơi) thay cho danh sách nơi. Hoạt động giữ `id` thì mang theo ngân sách riêng; hoạt động mới hoặc bị xoá thì không.
- La Cà đổi nơi của một hoạt động có ngân sách riêng: tiền không đổi. Khớp với kết quả sau khi áp dụng, vì `PUT` giữ ngân sách.
- Số ngân sách chỉ dùng để tính ở máy chủ, không đưa vào lời gọi AI. Câu trả lời của La Cà có tổng tiền như hiện nay.

### 6.3 Ba câu hỏi giao dịch
n/a: chỉ tính khi đọc, không ghi.

## 7. Xử lý lỗi
Không thêm mã.

## 8. NFR liên quan
- Không thêm truy vấn. Tổng dùng `long`: 10 tỷ × vài trăm hoạt động còn rất xa giới hạn.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T192-1** — WHEN hoạt động có ngân sách riêng, THE SYSTEM SHALL cộng đúng số đó một lần, không nhân số người và không cộng giá vé của nơi.
- [ ] **AC-T192-2** — WHEN hoạt động thiếu giá có ngân sách riêng, THE SYSTEM SHALL không tính nó là chưa biết.
- [ ] **AC-T192-3** — WHEN bỏ ngân sách riêng, THE SYSTEM SHALL dùng lại giá vé nhân số người.
- [ ] **AC-T192-4** — WHEN La Cà xem trước một thay đổi, THE SYSTEM SHALL cho tổng tiền bằng đúng tổng sau khi áp dụng thay đổi đó.
- [ ] **AC-T192-5** — THE SYSTEM SHALL giữ nguyên chi phí của lịch không có ngân sách riêng nào.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `CostCalculatorTest` | Ba dòng của bảng §6.1 | Đúng số và trạng thái |
| TC-02 | Unit `CostCalculatorTest` | Mọi hoạt động có ngân sách riêng; không có hoạt động nào | `known`, `sources` rỗng; như hiện nay |
| TC-03 | Tích hợp `ItineraryBudgetCostIT` | 3 người, đặt 450.000; đổi thành 4 người; bỏ ngân sách | Phần ngân sách không đổi theo số người; bỏ thì về giá vé × 4 |
| TC-04 | Tích hợp `ItineraryBudgetCostIT` | Đặt 10.000.000.000 | Không tràn số, `isOverBudget = true`, `overBudgetVnd` đúng |
| TC-05 | Tích hợp `ItineraryBudgetCostIT` | La Cà đổi nơi, xoá, thêm hoạt động khi có ngân sách riêng; áp dụng | Tổng xem trước bằng tổng sau khi áp dụng, từng ca |
| TC-06 | Tích hợp `ItineraryBudgetCostIT` | La Cà đổi sang nơi chưa có giá, hoạt động có ngân sách riêng | Nêu chênh lệch 0, không phải chưa biết |
| TC-07 | Tích hợp `ItineraryBudgetCostIT` | Chia sẻ chuyến có bật "Chi phí" | Tổng gồm ngân sách riêng, không có chi tiết từng hoạt động |

Không có test cũ nào phải đổi giá trị mong đợi. Giữ constructor cũ của `CostInput` (nằm trong `CostCalculator.java`) và `DayCost` để test cũ không phải sửa.

- **Nơi chạy:** toàn bộ test trên máy ảo. Không dùng Docker trên máy Bình.
- Test cũ khác đỏ thì dừng và hỏi, không đổi giá trị mong đợi.

**Map TEST_PLAN:** SP-02, SP-08.

## 11. Giả định & Câu hỏi mở
- **Câu 3 (CR-022), đã chốt: Bình, 30/12/2026.** Tiền cả nhóm.
- **A1** — Ngân sách riêng của mọi loại hoạt động đều vào `attraction_tickets`, kể cả quán ăn được xếp giờ, vì giá của các hoạt động đó đang nằm ở nhóm này.
- **A2** — Tổng của phương án lúc xem có thể khác tổng sau khi chọn, vì phương án chưa tính ngân sách riêng được giữ lại.
- **A3, đã chốt: Bình, 31/12/2026.** Chuyến chia sẻ có bật "Chi phí" thì tổng gồm ngân sách riêng, không có số của từng hoạt động.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/costing/domain/CostCalculator.java` — sửa
- `src/main/java/com/aitravelplanner/costing/application/PlanCostInputs.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa
- `src/test/java/com/aitravelplanner/costing/domain/CostCalculatorTest.java` — sửa (chỉ thêm ca)
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryBudgetCostIT.java` — tạo mới
- `docs/progress/journal/2026-12-30-task-192-ngan-sach-vao-chi-phi.md` — tạo mới (ngày theo lúc làm)
