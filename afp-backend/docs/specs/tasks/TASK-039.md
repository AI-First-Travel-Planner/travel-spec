# TASK-039: Xếp giờ theo buổi sáng, chiều, tối mà AI đề xuất
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-039-day-order (1/2) — TASK-039 xếp giờ theo buổi (phiếu này) · TASK-040 (2/2) sắp lại thứ tự trong buổi để giảm đi lại
**Dependencies**: none
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-039` (11/12/2026): đụng TASK-040 ở `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md`; các task khác cùng file (TASK-023, 024, 036, 037) đã merge. Làm TASK-039 trước.

> Viết 11/12/2026, Bình duyệt 11/12/2026 (rule 01 #1, gate new-spec). Nguồn: đọc code `main` `abbef4d`: `PlanPipeline.selections` nối `morning + afternoon + evening` thành một dãy, nên `PlanScheduler` bỏ qua buổi AI đề xuất.

## 1. Mục đích & Phạm vi
Hiện nay AI chia địa điểm của mỗi ngày theo buổi sáng, chiều, tối, nhưng bộ xếp giờ nối ba buổi thành một dãy và xếp liền từ đầu ngày. Kết quả là địa điểm AI để buổi tối (chợ đêm, phố đi bộ) có thể bị xếp lúc 14:00. Phiếu này cho buổi AI chọn ảnh hưởng thật tới giờ xếp: một hoạt động không bắt đầu trước giờ mở của buổi nó thuộc về.

**In-scope:**
- Giữ buổi của từng địa điểm từ đầu ra AI đến bộ xếp giờ.
- Bộ xếp giờ áp giờ bắt đầu sớm nhất theo buổi.
- Prompt v6 nói rõ mốc giờ của từng buổi để AI chọn buổi khớp giờ mở cửa.

**Out-of-scope:**
- Sắp lại thứ tự địa điểm trong buổi: TASK-040.
- Xếp quán ăn vào lịch (bữa trưa, bữa tối): cần đổi contract, làm ở phiếu riêng.
- Đổi shape response: không thêm field "buổi" vào `Activity`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07, FL-14 | |
| BRD | FR-ATP-20 · FR-ATP-55 | |
| PRD hệ | FR-BE-22 ("chọn ID theo ngày/buổi") · FR-BE-23 ("theo thứ tự của buổi") · AC-AI-02.2 | Phiếu này làm đúng mô tả FR-BE-23 đã có. Thêm AC-BE-23.8 (xem §9) |
| NFR | NFR-AI-04 (tất định sau AI) · NFR-AI-01 (EVAL-01) | |
| ADR | ADR-E03 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.7 | Không đổi contract |
| Rule | `03-structure.md` luật lớp 2, 3 · `07-ai-project.md` (đổi prompt ⇒ `spec(prompt)` + chạy lại eval) | |
| Chain | TASK-039 (1/2) · TASK-040 (2/2) | TASK-040 dùng buổi mà phiếu này giữ lại |

## 3. Yêu cầu chức năng
- **FR-T039-1 — Giữ buổi.** `PlanPipeline.selections` ghi lại buổi (`morning`, `afternoon`, `evening`) của từng địa điểm được giữ, theo đúng thứ tự AI trả (sáng → chiều → tối, trong buổi giữ thứ tự). Địa điểm bị loại (ID lạ, sai điểm đến, không phải ATTRACTION, trùng hoạt động giữ lại) vẫn loại như hiện tại.
- **FR-T039-2 — Mốc buổi.** Mốc bắt đầu buổi: sáng = đầu khung ngày, chiều = **12:00**, tối = **17:00** giờ địa phương (Bình chốt cận dưới 11/12/2026, §11 Q1). Mốc đặt thành hằng số trong `planner/domain`, cạnh `TripFrame.DAY_START`.
- **FR-T039-3 — Xếp giờ theo buổi.** Với mỗi địa điểm, giờ bắt đầu sớm nhất = muộn nhất trong (con trỏ hiện tại + chặng, mốc bắt đầu buổi của địa điểm). Các ràng buộc khác giữ nguyên: khung ngày, giờ mở cửa, ngày đóng cửa, hoạt động giữ lại, thời gian chặng. Không xếp được ⇒ `dropped` với `NO_FITTING_SLOT` như hiện tại. Địa điểm buổi trước tràn sang giờ của buổi sau thì vẫn hợp lệ (mốc buổi chỉ là cận dưới, Bình chốt 11/12/2026).
- **FR-T039-4 — Tương thích.** Các overload hiện có của `PlanScheduler.schedule` không có buổi giữ hành vi cũ (mọi địa điểm coi như buổi sáng). Test `PlanSchedulerTest`, `PlanSchedulerLegTimesTest` không đổi giá trị kỳ vọng.
- **FR-T039-5 — Prompt v6.** `prompts/plan-options.v6.md` = v5 + quy tắc 8 nêu mốc buổi: sáng từ đầu khung giờ tới trước 12:00, chiều 12:00–17:00, tối từ 17:00; chọn buổi theo giờ mở cửa và tính chất địa điểm (chợ đêm, phố đi bộ ⇒ tối). `GeminiPlannerModel.PROMPT` trỏ v6. Commit riêng `spec(prompt): …`.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App thấy giờ hoạt động khác đi; shape response không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request hay response. Đầu ra AI giữ schema §5.2 (TASK-011).

## 5b. Data model & Migration
n/a — không chạm lưu trữ. Snapshot `plan_option` giữ nguyên shape.

## 6. Quy tắc nghiệp vụ & Biên
- Ngày có khung bắt đầu sau 12:00 (giờ đi muộn, tạo trong ngày): mốc buổi sáng, chiều nhỏ hơn con trỏ nên không có tác dụng; mốc tối vẫn áp.
- Ngày có khung kết thúc trước 17:00 (giờ về sớm): địa điểm buổi tối không vừa ⇒ `NO_FITTING_SLOT`.
- Hoạt động giữ lại (TASK-023) không có buổi; không đổi cách xử lý.
- Ngày liên tỉnh: con trỏ bắt đầu sau chặng liên tỉnh như hiện tại, rồi mới áp mốc buổi.
- Tất định (AC-BE-22.7): cùng đầu vào, cùng đầu ra AI ⇒ cùng giờ.
- Bộ kiểm `PlanValidator` không đổi: buổi là cách xếp, không phải ràng buộc hợp lệ mới.

## 7. Xử lý lỗi
Không thêm mã lỗi. Lỗi AI, sai schema xử lý như FR-AI-03.

## 8. NFR liên quan
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- NFR-ATP-11 (< 60s): không thêm lời gọi AI hay gọi tuyến.

## 9. Acceptance Criteria (EARS)
- **AC-T039-1** — WHEN AI đặt một địa điểm mở cửa cả ngày vào buổi tối và buổi sáng có một địa điểm 60 phút, THE SYSTEM SHALL xếp địa điểm buổi tối bắt đầu không sớm hơn 17:00.
- **AC-T039-2** — WHEN buổi sáng trống và buổi chiều có địa điểm, THE SYSTEM SHALL xếp địa điểm đầu của buổi chiều bắt đầu từ 12:00 (hoặc giờ mở cửa nếu muộn hơn).
- **AC-T039-3** — WHEN địa điểm buổi sáng kéo dài qua 12:00, THE SYSTEM SHALL xếp địa điểm buổi chiều tiếp theo sau khi địa điểm buổi sáng kết thúc cộng thời gian chặng.
- **AC-T039-4** — WHEN khung ngày kết thúc trước 17:00, THE SYSTEM SHALL không xếp địa điểm buổi tối vào lịch có giờ.
- **AC-T039-5** — WHEN bộ xếp giờ được gọi không kèm buổi, THE SYSTEM SHALL cho kết quả như trước phiếu này.
- Thêm vào PRD: **AC-BE-23.8** — Given AI đặt địa điểm vào buổi chiều/tối Then hoạt động bắt đầu không sớm hơn 12:00/17:00 (cận dưới).

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-1 | Unit `PlanSchedulerSlotTest` | Sáng: A 60'; tối: B mở 00:00–23:59, 60'; khung 08:00–21:00 | A 08:00–09:00, B 17:00–18:00 |
| TC-2 | Unit | Sáng trống; chiều: C mở 08:00–17:00, 90' | C 12:00–13:30 |
| TC-3 | Unit | Sáng: D 240' (08:00–12:00); chiều: E 60', chặng 20' | E 12:20–13:20 |
| TC-4 | Unit | Khung 08:00–16:00; tối: F 60' | F trong `dropped` lý do `NO_FITTING_SLOT` |
| TC-5 | Unit | Gọi overload cũ không có buổi | Giống hệt kết quả trước phiếu (so với `PlanSchedulerTest` hiện có, không sửa expected) |
| TC-6 | Pipeline `PlanPipelineSlotTest` | Đầu ra AI mock: ngày 1 `evening = [X]` | Hoạt động X bắt đầu ≥ 17:00 trong phương án trả về |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-slots.json`: 2 ngày Đà Nẵng, mỗi ngày có địa điểm ở cả ba buổi | EVAL-02 đạt; mọi hoạt động buổi chiều ≥ 12:00, buổi tối ≥ 17:00. Viết và FAIL trước khi sửa code |
| EVAL-01 | Người chấm | Chạy lại sau khi đổi prompt v6 | Không thấp hơn lần chạy 10/12/2026 |

TEST_PLAN: Unit "Bộ xếp giờ" · gần SP-02.

## 11. Giả định & Câu hỏi mở
- **Q1 — mốc buổi là cận dưới hay khung cứng? Đã chốt 11/12/2026 (Bình): (a) cận dưới.**
  - (a) **Cận dưới (đề xuất):** không bắt đầu trước mốc buổi; được tràn sang buổi sau. Ít địa điểm bị bỏ hơn.
  - (b) Khung cứng: phải bắt đầu trong buổi của nó (chiều trước 17:00, sáng trước 12:00); không vừa ⇒ bỏ. Đúng ý "buổi" hơn nhưng bỏ nhiều địa điểm hơn khi ngày đông.
  - Mốc 12:00 và 17:00 là suy luận, chưa đo; Bình đổi được khi duyệt phiếu.
- **A1** — Test pipeline hiện có (`PlanPipelineTest`, `PlanPipelineEvalTest`, `PlanPipelineRoutingTest`) có dùng `afternoon`/`evening` trong đầu ra AI mock; giờ kỳ vọng có thể đổi. Theo hard rule #3, người làm **liệt kê test đỏ và dừng hỏi Bình** (Type B), không tự sửa expected.
- **A2** — `dropped` hiện không xuất hiện trong snapshot phương án (`PlanOptionSnapshotFactory` chỉ ghi `unscheduledSuggestions`). Phiếu này không đổi điều đó.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/planner/domain/DaySlot.java — tạo mới
- src/main/java/com/aitravelplanner/planner/domain/DaySelection.java — sửa
- src/main/java/com/aitravelplanner/planner/domain/PlanScheduler.java — sửa
- src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java — sửa
- src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java — sửa
- prompts/plan-options.v6.md — tạo mới
- prompts/README.md — sửa
- evals/fixtures/planner/eval-slots.json — tạo mới
- evals/README.md — sửa
- src/test/java/com/aitravelplanner/planner/domain/PlanSchedulerSlotTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineSlotTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java — sửa (thêm case fixture mới, không sửa case cũ)
- docs/progress/journal/2026-12-11-task-039.md — tạo mới
