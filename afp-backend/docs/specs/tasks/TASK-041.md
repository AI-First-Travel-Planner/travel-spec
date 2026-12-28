# TASK-041: Kiểm độ giống nhau giữa các phương án, gọi AI thêm một lần khi quá giống
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-040 (blocks) — cùng sửa `PlanPipeline.java`, đã merge 11/12/2026 (travel-backend#69)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-041` (12/12/2026): đụng TASK-023, 024, 036, 037, 039, 040 ở `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `PlannerModel.java`, `GeminiPlannerModel.java`, `GeminiPlannerModelTest.java`, `prompts/README.md`, `evals/README.md`; các task này đều đã merge

> Viết 12/12/2026. Bình chốt Q1–Q4 và giới hạn 20 giây (A3) ngày 12/12/2026 (§11).

> ⚠️ **Thay một phần bởi [TASK-139](TASK-139.md) (27/12/2026, CR-015): ngưỡng khác nhau 3 địa điểm, điều kiện 1 và 3 của FR-T041-2 và cách chọn giữa hai lần gọi. Giới hạn 2 lần gọi, 20 giây và cách xử lý lần hai lỗi vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

> ⚠️ **Thay một phần bởi [TASK-144](TASK-144.md) (28/12/2026): không gọi AI lần hai vì các phương án trùng nhau hay thiếu nhịp nữa; code thay địa điểm trùng. Chỉ gọi lại khi lần đầu lỗi, sai schema hoặc không ra phương án nào.** Áp dụng khi TASK-144 merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Người dùng nhận 3 phương án để chọn, nhưng nhiều phương án có cùng bộ địa điểm, chỉ đổi ngày hoặc thứ tự. Prompt đã cấm việc này (quy tắc 13) mà đầu ra vẫn lặp. Phiếu này để code tự đo độ giống nhau; quá giống thì gọi AI thêm đúng một lần, rồi code chọn bộ phương án khác nhau hơn.

**Số đo hiện trạng** (EVAL-01, 20 chuyến mỗi lượt, đếm trên địa điểm đã xếp giờ trong báo cáo):

| Chỉ số | Prompt v5, 3 lượt 10/12/2026 | Prompt v6 + TASK-039, 040, 1 lượt 12/12/2026 |
|---|---|---|
| Cặp phương án trùng hẳn bộ địa điểm | 71/166 (43%) | 21/57 (37%) |
| Cặp khác nhau dưới 3 địa điểm | 101/166 (61%) | 35/57 (61%) |
| Cặp có Jaccard ≥ 0,7 | 103/166 (62%) | 36/57 (63%) |
| Chuyến có ≥ 1 cặp khác dưới 3 địa điểm | 42/58 (72%) | 14/19 (74%) |
| Chuyến có ≥ 1 cặp Jaccard ≥ 0,7 | 40/58 (69%) | 14/19 (74%) |
| p95 thời gian tạo (giây) | 11,1 · 9,0 · 8,9 | 8,8 |

Cả 20 chuyến mẫu đều đủ địa điểm theo điều kiện của quy tắc 13 (≥ 2 × D + 2), nên thiếu dữ liệu không phải lý do chính. 58 và 19 là số lượt chuyến có từ 2 phương án trở lên (trên 60 và 20); lượt 12/12, chuyến EV01-17 chỉ có 1 phương án. Prompt v6 không giảm độ lặp: tỉ lệ trùng hẳn 37% nằm trong khoảng 35–55% của ba lượt v5.

**In-scope:**
- Hàm thuần đo độ giống nhau giữa các phương án và quyết có cần gọi thêm không.
- Gọi AI thêm tối đa một lần, nằm trong `MAX_ATTEMPTS = 2` hiện có.
- Chọn giữa đầu ra lần 1 và lần 2 bằng code.
- Prompt v7: giữ nguyên quy tắc 13, thêm cách đọc phản hồi của lần gọi trước.

**Out-of-scope:**
- Rút gọn quy tắc 13 của prompt (Q4): xét sau khi có số đo của phiếu này.
- Code tự thay địa điểm để làm phương án khác đi (trái nguyên tắc AI đề xuất địa điểm, rule 07).
- Trộn phương án của hai lần gọi.
- Tăng `MAX_ATTEMPTS` hoặc ngưỡng 55 giây của job.
- Lần gọi sửa khi phương án vi phạm bộ kiểm (AC-BE-22.5) — phiếu riêng.
- Bổ sung dữ liệu địa điểm.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 · BRULE-ATP-10 | Không nhân bản phương án |
| PRD hệ | FR-BE-22 · FR-AI-02, 03, 04 | Thêm AC-BE-22.8 (§9) |
| NFR | NFR-AI-01 · NFR-AI-03 (mỗi lần gọi ≤ 25 giây, job ≤ 55 giây) · NFR-AI-04 | |
| ADR | ADR-E03 | Không đổi nhà cung cấp, mô hình |
| Contract | `itinerary-api.md` v0.8 §3.11 | Endpoint và response không đổi; §3.11 thêm danh sách ID đã chọn ở lần gọi trước ⇒ v0.8, CASC-E-019 |
| Rule | `03-structure.md` luật lớp 2, 3 · `07-ai-project.md` | |
| Chain | — | |

## 3. Yêu cầu chức năng
- **FR-T041-1 — Đo độ giống nhau.** `planner/domain/OptionDiversity` (hàm thuần, không I/O): nhận bộ địa điểm của từng phương án, trả số cặp quá giống. Bộ địa điểm là tập ID hợp lệ sau khi lọc (bỏ ID lạ, sai điểm đến, không phải ATTRACTION, trùng hoạt động giữ lại), không tính ngày, buổi, thứ tự. Cặp quá giống khi **số địa điểm chỉ nằm ở một trong hai phương án < 3** (Q1). Đo ngay sau khi AI trả và lọc ID, trước khi xếp giờ (Q2).
- **FR-T041-2 — Điều kiện gọi thêm.** Gọi AI thêm một lần khi đủ cả bốn:
  1. lần gọi 1 thành công và có ≥ 1 cặp quá giống, hoặc ít hơn 3 phương án khác nhau;
  2. mới dùng 1 lần gọi (lần 1 lỗi rồi thử lại thì không gọi thêm);
  3. đủ địa điểm để làm khác: **với từng điểm đến**, số ATTRACTION có `visitDuration` đã biết, không nằm trong `retained`, ≥ 2 × (số ngày có khung giờ của điểm đến đó) + 2;
  4. lần gọi 1 xong trong **20 giây** (đo riêng lời gọi AI, đúng 20 giây vẫn tính là kịp); chậm hơn ⇒ dùng kết quả lần 1. Hằng số đặt cạnh `MAX_ATTEMPTS`; thời gian lấy từ nguồn thay được trong test.
- **FR-T041-3 — Nội dung lần gọi 2.** Gửi lại cùng yêu cầu, kèm bộ địa điểm của từng phương án lần 1 để AI tránh lặp (Q3). Không chờ `ai-retry-delay-ms` vì lần 1 không lỗi. Gọi `beforeModelCall` như mọi lần gọi khác, nên job đã bị dừng thì không gọi.
- **FR-T041-4 — Chọn kết quả.** Xếp thử cả hai đầu ra bằng `LegTimes.UNKNOWN` (không gọi tuyến) và qua bộ kiểm. Dùng trọn lần 2 khi số phương án hợp lệ khác nhau **không ít hơn** lần 1, và một trong hai: số cặp quá giống **ít hơn**, hoặc lần 1 có dưới 3 phương án hợp lệ khác nhau và lần 2 có **nhiều hơn**; ngược lại giữ trọn lần 1. Chỉ đầu ra được chọn mới xếp giờ thật với tuyến.
- **FR-T041-5 — Lần 2 hỏng.** Lần 2 lỗi, quá giờ hoặc sai schema ⇒ dùng lần 1, job vẫn `succeeded`.
- **FR-T041-6 — Bản ghi và prompt.** Mỗi lần gọi là một dòng `generation_run` (TASK-037); ID bị loại và vi phạm ghi vào dòng của **lần được chọn**. Log `info` thêm số cặp quá giống trước/sau và lần được chọn, không log ID hay nội dung. Prompt v7 = v6, quy tắc 13 giữ nguyên văn (Q4), thêm ý nghĩa `previousOptions` và yêu cầu tránh lặp bộ địa điểm của lần trước. Commit riêng `spec(prompt): …`.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App thấy các phương án khác nhau hơn; giai đoạn job vẫn là `generating_candidates` trong lần gọi 2. Shape response không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response hay schema đầu ra AI.

Yêu cầu nội bộ gửi AI (`PlannerRequest`): thêm `previousOptions` · mảng của mảng UUID · rỗng ở lần gọi 1. Chỉ chứa ID đã có trong `candidates`, không có dữ liệu người dùng. `itinerary-api.md` v0.8 §3.11 đã liệt kê ở cột "Gửi" (CASC-E-019, additive; không đổi request/response của App).

## 5b. Data model & Migration
n/a — `generation_run` đã cho nhiều dòng mỗi job (`UNIQUE (job_id, attempt)`), không thêm cột.

## 6. Quy tắc nghiệp vụ & Biên
- AI chọn địa điểm; code đo, quyết gọi thêm và chọn bộ kết quả (rule 07).
- Thời gian: lần 1 tối đa 20 giây thì mới có lần 2 (tối đa 25 giây), tức hai lần gọi ≤ 45 giây, còn khoảng 10 giây cho phần còn lại trong job 55 giây. EVAL-01 ngày 12/12: p95 cả job 8,8 giây.
- Lần 1 chỉ có 1 phương án ⇒ không có cặp nào, vẫn gọi thêm theo điều kiện 1 nếu đủ địa điểm.
- Tạo lại (`retained`): hoạt động giữ lại có ở mọi phương án nên không tính vào bộ địa điểm.
- Hai lần bằng nhau ⇒ giữ lần 1, để kết quả tất định với cùng đầu ra AI (AC-BE-22.7).
- Chi phí: theo số đo v5 và v6 (72%, 74%), khoảng ba phần tư lượt chuyến sẽ gọi thêm một lần ở ngưỡng đề xuất.

## 7. Xử lý lỗi
Không thêm mã lỗi. Lần 1 lỗi ⇒ theo AC-AI-03.1 như hiện nay. Lần 2 lỗi ⇒ FR-T041-5.

## 8. NFR liên quan
- NFR-AI-03: mỗi lần gọi ≤ 25 giây, job ≤ 55 giây; mục tiêu p95 ≤ 45 giây.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- NFR-AI-02: không gửi thêm dữ liệu người dùng.
- Số lần gọi tuyến mỗi job không tăng vì lần gọi 2.
- Coverage ≥ 85% cho `OptionDiversity`.

## 9. Acceptance Criteria (EARS)
- **AC-T041-1** — WHEN lần gọi 1 có ít nhất một cặp quá giống và mọi điểm đến đủ địa điểm, THE SYSTEM SHALL gọi AI đúng một lần nữa.
- **AC-T041-2** — WHEN không có cặp quá giống và có đủ 3 phương án khác nhau, THE SYSTEM SHALL không gọi thêm.
- **AC-T041-3** — WHEN một điểm đến không đủ địa điểm theo FR-T041-2, THE SYSTEM SHALL không gọi thêm.
- **AC-T041-3b** — WHEN lần gọi 1 thành công nhưng lâu hơn 20 giây, THE SYSTEM SHALL không gọi thêm và trả các phương án của lần 1.
- **AC-T041-4** — WHEN lần 2 có ít cặp quá giống hơn và không ít phương án hợp lệ hơn, THE SYSTEM SHALL trả các phương án của lần 2; ngược lại trả của lần 1.
- **AC-T041-4b** — WHEN lần 1 có dưới 3 phương án hợp lệ khác nhau và lần 2 có nhiều hơn, THE SYSTEM SHALL trả các phương án của lần 2.
- **AC-T041-5** — WHEN lần 2 lỗi, quá giờ hoặc sai schema, THE SYSTEM SHALL trả các phương án của lần 1 và job `succeeded`.
- **AC-T041-6** — WHEN lần gọi 1 lỗi và lần thử lại thành công, THE SYSTEM SHALL không gọi lần thứ ba.
- Thêm vào PRD: **AC-BE-22.8** — Given các phương án AI trả quá giống nhau và dữ liệu đủ để làm khác Then hệ thống gọi AI thêm tối đa một lần và trả bộ phương án khác nhau hơn; không nhân bản, không tự thay địa điểm (TASK-041).

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-1 | Unit `OptionDiversityTest` | {A,B,C,D} và {A,B,C,D} đổi ngày, đổi thứ tự | 1 cặp quá giống |
| TC-2 | Unit | {A,B,C,D} và {A,B,C,E} (khác 2 địa điểm) | 1 cặp quá giống |
| TC-3 | Unit | {A,B,C,D} và {A,B,E} (khác 3 địa điểm: C, D, E) | 0 cặp |
| TC-4 | Unit | Hai điểm đến, một điểm đến có 2 × D + 1 địa điểm | Không đủ điều kiện gọi thêm |
| TC-5 | Pipeline `PlanPipelineDiversityTest` | Lần 1 ba phương án cùng bộ; lần 2 khác nhau | 2 lần gọi; trả phương án lần 2 |
| TC-6 | Pipeline | Lần 1 đã đủ khác | 1 lần gọi |
| TC-6b | Pipeline | Lần 1 ba phương án cùng bộ, mất 20,001 giây (đồng hồ giả) | 1 lần gọi; trả phương án lần 1 |
| TC-6c | Pipeline | Như trên, mất đúng 20 giây | 2 lần gọi |
| TC-7 | Pipeline | Lần 2 ném lỗi; và lần 2 sai schema | Trả phương án lần 1; `generation_run` dòng 2 `failed`; ID bị loại, vi phạm nằm ở dòng 1 |
| TC-8 | Pipeline | Lần 2 khác hơn nhưng ít phương án hợp lệ hơn | Trả phương án lần 1 |
| TC-8b | Pipeline | Lần 1 chỉ có 1 phương án; lần 2 có 3 phương án, 1 cặp quá giống | Trả 3 phương án lần 2 |
| TC-9 | Pipeline | Lần 1 lỗi, thử lại ra ba phương án giống nhau | Đúng 2 lần gọi |
| TC-10 | Pipeline | Đếm lời gọi tuyến khi có lần gọi 2 | Bằng khi chỉ có đầu ra được chọn |
| TC-11 | Unit `GeminiPlannerModelTest` | Yêu cầu lần 2 | `previousOptions` chỉ gồm ID trong `candidates`; lần 1 là mảng rỗng |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-diversity.json`: chuyến Đà Nẵng, lần 1 ba phương án cùng bộ địa điểm, lần 2 khác nhau | Phương án trả về có 0 cặp quá giống, 100% qua bộ kiểm. Viết và FAIL trước khi sửa code |

Sau khi deploy: chạy lại EVAL-01, so bảng §1. TEST_PLAN: Unit "Pipeline" · gần SP-02.

## 11. Giả định & Câu hỏi mở
- **Q1 — Ngưỡng quá giống. Đã chốt 12/12/2026 (Bình): (a) khác dưới 3 địa điểm.** Câu hỏi gốc:
  - (a) Khác dưới 3 địa điểm. Khớp quy tắc 13 hiện có, dễ giải thích. Nhược: chuyến 1 ngày 3–4 địa điểm dễ đạt, chuyến dài thì 3 địa điểm là ít.
  - (b) Jaccard ≥ 0,7. Tự co theo độ dài chuyến. Nhược: khó giải thích, và khắt khe hơn với chuyến dài: hai phương án 12 địa điểm phải khác 6 địa điểm mới đạt (9 chung trên 15).
  - Hai ngưỡng bắt gần bằng nhau trên số đo v5 (101 và 103 cặp trên 166). **Đề xuất (a)** vì trùng yêu cầu prompt đang nêu. Cả hai đều có lúc không đạt được khi phương án đã dùng gần hết địa điểm (chọn 12 trên 13 thì khác nhiều nhất 2); khi đó lần gọi 2 không giúp và FR-T041-4 giữ lần 1.
- **Q2 — Đo trước hay sau khi xếp giờ. Đã chốt 12/12/2026 (Bình): (a) ngay sau khi AI trả, trước khi xếp giờ.** Câu hỏi gốc:
  - (a) Trên địa điểm AI chọn sau khi lọc ID. Đơn giản, đo đúng lỗi của AI.
  - (b) Trên lịch đã xếp thử. Đúng thứ người dùng thấy, vì địa điểm không vừa giờ đã bị bỏ; nhưng có thể gọi thêm vì lỗi xếp giờ chứ không phải do AI.
  - **Đề xuất (a).** Số đo §1 là trên địa điểm đã xếp giờ, tức gần (b), nên tỉ lệ gọi thêm thật có thể lệch.
- **Q3 — Báo cho AI lần 2 bằng gì. Đã chốt 12/12/2026 (Bình): (a) gửi kèm ID đã chọn ở lần 1.** Câu hỏi gốc:
  - (a) Gửi kèm ID địa điểm từng phương án lần 1. AI biết cần tránh gì. Phải thêm một dòng vào `itinerary-api.md` §3.11.
  - (b) Chỉ thêm câu nhắc "ba phương án trước quá giống nhau". Không đụng contract, nhưng AI không biết đã chọn gì nên dễ lặp lại.
  - **Đề xuất (a)** (suy luận, chưa đo).
- **Q4 — Rút gọn quy tắc 13 ngay trong phiếu này? Đã chốt 12/12/2026 (Bình): (b) giữ nguyên.** Câu hỏi gốc:
  - (a) Có. Bỏ cách chia phương án 1, 2, 3 và chỉ giữ yêu cầu "mỗi cặp khác ít nhất 3 địa điểm". Code đã kiểm nên prompt không cần dài.
  - (b) Giữ nguyên quy tắc 13, chỉ thêm phần đọc `previousOptions`. Dễ biết cải thiện đến từ đâu khi so EVAL.
  - **Đề xuất (b)**: đổi một thứ mỗi lần để số đo có nghĩa; rút gọn sau nếu EVAL cho thấy quy tắc 13 không giúp gì.
- **A1** — Đây là lần gọi thứ hai trong giới hạn `MAX_ATTEMPTS = 2` sẵn có. AC-BE-22.5 (gọi sửa khi vi phạm) cũng định dùng lượt này và chưa làm; khi làm phải định thứ tự ưu tiên.
- **A2** — `MockPlannerModel` sinh các phương án lệch nhau một vị trí, nên có thể bị coi là quá giống và kích hoạt lần gọi 2. Test có sẵn đếm số lần gọi hoặc số dòng `generation_run` có thể đỏ. Theo hard rule #3: liệt kê test đỏ và dừng hỏi Bình, không tự sửa expected. Test phiên bản prompt (`v6`) cũng cần Bình cho phép đổi sang `v7`.
- **A3 — Đã chốt 12/12/2026 (Bình): chỉ gọi thêm khi lần gọi 1 xong trong 20 giây.** Lý do: nếu hai lần gọi đều gần 25 giây thì chỉ còn khoảng 5 giây cho tuyến và lưu; quá 55 giây thì job `PLANNER_TIMEOUT` dù lần 1 đã có kết quả.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/planner/domain/OptionDiversity.java — tạo mới
- src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java — sửa
- src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java — sửa (`previousOptions`)
- src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java — sửa (prompt v7)
- prompts/plan-options.v7.md — tạo mới
- prompts/README.md — sửa
- evals/fixtures/planner/eval-diversity.json — tạo mới
- evals/README.md — sửa
- src/test/java/com/aitravelplanner/planner/domain/OptionDiversityTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiversityTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java — sửa (thêm case, không sửa case cũ)
- src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java — sửa
- docs/progress/journal/2026-12-12-task-041.md — tạo mới

PR spec kèm theo sửa `PRD.md` (AC-BE-22.8), `itinerary-api.md` §3.11 (v0.8) và `CASCADE-ALERTS.md` (CASC-E-019).
