# TASK-038: Cờ chi phí chưa gồm chặng liên tỉnh
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-036 (chặng `intercity` của phương án — đã merge) · TASK-016 (lịch trình tính chi phí lúc đọc — đã merge)
**Parallel**: yes — không task nào đang mở

> Viết 10/12/2026. Đóng CQ-IT-04 theo chốt của Bình 09/12/2026 (thread backend): GĐ1 chưa tính tiền chặng liên tỉnh; chi phí ước tính phải nói rõ là chưa gồm khoản này thay vì để người dùng tưởng tổng đã đủ.

## 1. Mục đích & Phạm vi
Chặng `intercity` luôn có `cost = {null, unknown}` (TASK-012, 036), nhưng `CostEstimate` không cho biết điều đó: `transport` chỉ cộng chặng nội thành, nên chuyến hai điểm đến có thể hiện tổng "đủ" và "nằm trong ngân sách" dù thiếu cả vé máy bay. Phiếu này thêm cờ `excludesIntercityTransport` cho App hiển thị đúng.

**In-scope:**
- `CostEstimate` thêm `excludesIntercityTransport` (`itinerary-api.md` v0.7 §3.8, CASC-E-018).
- `GET /planner/plan-jobs/{jobId}/options`: tính cờ lúc đọc từ chặng trong bản chụp.
- `GET /itinerary/trips/{tripId}/itinerary` (và mọi response trả `Itinerary`): tính cờ lúc đọc từ chặng đã lưu.

**Out-of-scope:**
- Giá chặng liên tỉnh (theo người hay theo xe, nguồn giá) — GĐ1 không làm.
- Đổi `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded`, `PlanRanker` — giữ nguyên.
- Ghi cờ vào `plan_option.snapshot` — không ghi (tính lúc đọc).
- Màn App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-20 · F-GD1-24 | AC-F20.2, F24.1 |
| BRD | BRULE-ATP-33, 37 | |
| PRD hệ | FR-BE-29 (AC-BE-29.7) · FR-BE-31 (AC-BE-31.6) | PRD v1.5 |
| Contract | `itinerary-api.md` v0.7 §3.6, §3.8 | CASC-E-018 |
| Quyết định | CQ-IT-04 | Bình chốt 09/12/2026 · DECISIONS 09/12/2026 |

## 3. Yêu cầu chức năng
- **FR-T038-1** — `CostEstimate` có `excludesIntercityTransport` (boolean, luôn có trong response). `true` ⇒ `isIncomplete = true`.
- **FR-T038-2** — Phương án chờ chọn: cờ `true` khi `days[].legs[]` của bản chụp có ít nhất một chặng `scope = intercity` với `cost.amountVnd = null`; ngược lại `false`. Áp cả bản chụp tạo trước phiếu này.
- **FR-T038-3** — Lịch trình đã lưu: cờ `true` khi `itinerary_leg` của lịch trình có ít nhất một chặng `intercity` với `cost_vnd = null`; ngược lại `false`.
- **FR-T038-4** — Cờ không đổi `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded`, `categories`; không thêm `transport` vào `notIncluded`; thứ tự xếp hạng phương án không đổi.

## 4. Giao diện & Trạng thái
n/a — chỉ API. Ghi chú hiển thị cho App ở `itinerary-api.md` §3.8: cờ bật ⇒ "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng tiền và dòng ngân sách; `isOverBudget = false` ⇒ "Phần đã tính nằm trong ngân sách".

## 5. Giao diện tích hợp & Dữ liệu
`CostEstimate` (`itinerary-api.md` v0.7 §3.8), thêm sau `isIncomplete`:

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `excludesIntercityTransport` | boolean | — | Như FR-T038-1..3 |

App hiện chưa đọc `costEstimate` (repo App chưa có mã đọc field này, kiểm 10/12/2026) ⇒ thêm field không làm hỏng consumer; App cũ bỏ qua field lạ.

## 5b. Data model & Migration
n/a — không đổi schema, không đổi bản chụp đã lưu; cờ tính lúc đọc.

## 6. Quy tắc nghiệp vụ & Biên
- Bình chốt 09/12/2026: giữ tiền chặng liên tỉnh `unknown`; dùng cờ riêng, không dùng `notIncluded: ["transport"]`, không thêm enum; cờ bật ⇒ `isIncomplete = true`; áp cả phương án và lịch trình; dữ liệu cũ tính lúc đọc, không migration.
- Chuyến một điểm đến ⇒ không có chặng `intercity` ⇒ cờ `false`.
- Lịch trình lệch sau khi `PATCH` chuyến đi thêm điểm đến: cờ theo chặng đang lưu của lịch trình, không theo danh sách điểm đến mới (lịch trình đã có cảnh báo lệch).
- Chi phí là hàm thuần: cùng chặng ⇒ cùng cờ.

## 7. Xử lý lỗi
Không mã lỗi mới.

## 8. NFR liên quan
- Không thêm truy vấn: chặng đã được đọc sẵn ở cả hai đường.
- Data safety: không gửi dữ liệu mới ra ngoài.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN phương án có chặng `intercity` với `cost.amountVnd = null` THE SYSTEM SHALL trả `excludesIntercityTransport = true` và `isIncomplete = true` (AC-BE-31.6).
- [ ] WHEN phương án không có chặng `intercity` THE SYSTEM SHALL trả `excludesIntercityTransport = false` và giữ `isIncomplete` như hiện có.
- [ ] WHEN lịch trình đã lưu có chặng `intercity` chưa có tiền THE SYSTEM SHALL trả `excludesIntercityTransport = true`, `isIncomplete = true`.
- [ ] WHEN cờ bật THE SYSTEM SHALL giữ nguyên `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded`.
- [ ] WHEN đọc bản chụp phương án tạo trước v0.7 THE SYSTEM SHALL tính cờ từ chặng của bản chụp.

## 10. Test Cases (≥3)
- [ ] TC-01 Unit `CostEstimateTest`: `excludingIntercityTransport()` trên ước tính `isIncomplete = false` ⇒ cờ `true`, `isIncomplete = true`, `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded`, `categories` không đổi.
- [ ] TC-02 Unit `CostEstimateTest`: dựng `CostEstimate` với cờ `true` mà `isIncomplete = false` ⇒ `IllegalArgumentException`.
- [ ] TC-03 Integration `ListPlanOptionsIT`: job hai điểm đến (có chặng `intercity`) ⇒ `costEstimate.excludesIntercityTransport = true`, `isIncomplete = true`.
- [ ] TC-04 Integration `ListPlanOptionsIT`: bản chụp một điểm đến ⇒ cờ `false`.
- [ ] TC-05 Integration `ListPlanOptionsIT`: bản chụp lưu sẵn không có field cờ, có chặng `intercity` `cost.amountVnd = null` ⇒ cờ `true` (dữ liệu cũ).
- [ ] TC-06 Integration `ItineraryQueryIT`: lịch trình có chặng `intercity` ⇒ cờ `true`, `isIncomplete = true`, `totalVnd` bằng tổng khi không có cờ.
- [ ] TC-07 Integration `ItineraryQueryIT`: lịch trình một điểm đến ⇒ cờ `false`.
- [ ] TC-08 `ItineraryQueryIT` (test cũ đếm đúng field của `costEstimate`, dòng 101–104): thêm `excludesIntercityTransport` vào danh sách field kỳ vọng, không đổi giá trị nào khác — Type B do contract v0.7 thêm field; Bình chốt 10/12/2026 (luôn trả field), Sang xác nhận ở PR.
- [ ] Eval case: không đổi prompt, không đổi dữ liệu gửi AI — không cần (rule 07).
**Map TEST_PLAN:** SP-chi phí (FR-BE-30, 31)

## 11. Giả định & Câu hỏi mở
1. `PlanOptionSnapshotFactoryTest` đếm field của `costEstimate` trong bản chụp; bản chụp không đổi nên test giữ nguyên.
2. Báo phương án (TASK-019) chụp phương án qua cùng đường đọc ⇒ bản chụp báo cáo mới có cờ; báo cáo cũ giữ như đã lưu.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/costing/domain/CostEstimate.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ItineraryResponse.java` — sửa
- `src/test/java/com/aitravelplanner/costing/domain/CostEstimateTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa
- `docs/progress/journal/2026-12-10-task-038-intercity-cost-flag.md` — tạo mới
