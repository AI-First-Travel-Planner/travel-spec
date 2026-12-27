# TASK-042: Lấp khoảng trống giữa ngày bằng địa điểm dự phòng do AI đề xuất
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-041 (blocks) — cùng sửa `PlanPipeline.java`, `PlannerModel.java`, prompt; đã merge 12/12/2026 (travel-backend#71)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-042` (12/12/2026): đụng TASK-023, 024, 036, 037, 039, 040, 041 ở `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `PlannerModel.java`, `GeminiPlannerModel.java`, `GeminiPlannerModelTest.java`, `prompts/README.md`, `evals/README.md`; các task này đều đã merge

> Viết 12/12/2026. Bình chốt Q1–Q5 ngày 12/12/2026, Q6 ngày 13/12/2026 (§11).

> ⚠️ **Thay một phần bởi [TASK-138](TASK-138.md) (27/12/2026, CR-015): ngừng chèn khi ngày đạt số nơi tối đa của nhịp đi. Cách tìm và lấp khoảng trống vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Nhiều ngày trong lịch có lúc trống từ 2 giờ trở lên giữa hai hoạt động. Từ TASK-039, hoạt động buổi chiều không bắt đầu trước 12:00, buổi tối không trước 17:00. AI chỉ chọn khoảng 3 địa điểm mỗi ngày và không tính giờ, nên buổi sáng hay xong lúc 9–10 giờ rồi chờ tới 12:00.

**Số đo** (EVAL-01 lượt `20261212-1443-lan1`, prompt v6, 20 chuyến, 165 ngày có từ 2 hoạt động; khoảng trống = giờ giữa hai hoạt động trừ thời gian chặng):

| Chỉ số | Giá trị |
|---|---|
| Ngày có khoảng trống ≥ 2 giờ | 80/165 (48%); prompt v5: 7–12% mỗi lượt |
| Số khoảng trống ≥ 2 giờ | 90 |
| — ngay trước mốc 12:00 | 52 (trung vị 147 phút, dài nhất 198 phút) |
| — ngay trước mốc 17:00 | 25 |
| — khác (chờ giờ mở cửa…) | 13 |

**Mô phỏng các cách sửa** trên đúng các lịch đó (tính lại bằng script từ dữ liệu thô của lượt chạy; chặng của địa điểm chèn thêm ước lượng theo đường chim bay, không gọi Vietmap):

| Cách | Ngày trống ≥ 2 giờ | Ngày giữa chuyến hết ≤ 13:00 | Hoạt động/ngày |
|---|---|---|---|
| Hiện tại | 48% | 9% | 3,04 |
| Cho buổi chiều bắt đầu sớm hơn 12:00, chừa 60 phút nghỉ | 26% | **33%** | 3,04 |
| Như trên, chừa 90 phút nghỉ | 23% | **20%** | 3,04 |
| Chèn tối đa 1 địa điểm/ngày | 24% (dữ liệu mới: 19%) | 9% | 3,43 (3,48) |
| Chèn tối đa 2 địa điểm/ngày | 15% (dữ liệu mới: 8%) | 9% | 3,57 (3,64) |
| Chèn không giới hạn | 10% (dữ liệu mới: 1%) | 9% | 3,62 (3,71) |

Đọc bảng: kéo giờ lên sớm chỉ dời chỗ trống về cuối ngày, làm mất một phần kết quả của TASK-039. Chèn thêm địa điểm giải quyết được mà ngày không hết sớm hơn. Số "chèn" là **mức tốt nhất có thể**: mô phỏng lấy địa điểm gần nhất trong toàn bộ dữ liệu, còn AI chỉ đưa vài địa điểm dự phòng nên thực tế sẽ kém hơn. "Dữ liệu mới" = `data/places` sau PR travel-backend#72. EVAL-01 chưa chạy với prompt v7.

**In-scope:**
- AI trả thêm vài địa điểm dự phòng cho mỗi ngày, trong cùng lần gọi.
- Code chèn địa điểm dự phòng vào khoảng trống dài, không dời hoạt động đã xếp.
- Prompt v8, v9 (Q6), eval tất định.

**Out-of-scope:**
- Đổi mốc buổi 12:00, 17:00 (Bình chốt ở TASK-039).
- Dời hoạt động để chừa giờ ăn trưa, xếp quán ăn vào lịch: phiếu riêng, có thể cần đổi contract.
- Khoảng trống đầu ngày và cuối ngày.
- Bổ sung thời lượng tham quan cho 88/179 điểm tham quan còn thiếu: việc dữ liệu, làm song song được và giúp phiếu này.
- Thêm lần gọi AI.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 · FR-ATP-55 | |
| PRD hệ | FR-BE-22, FR-BE-23 · AC-AI-02.2 | Thêm AC-BE-23.10; sửa AC-AI-02.2 để schema có danh sách dự phòng |
| NFR | NFR-AI-01 · NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 · ADR-E05 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.8 | Không đổi: request, response, mã lỗi và dữ liệu gửi AI (§3.11) giữ nguyên |
| Rule | `03-structure.md` luật lớp 2, 3 · `07-ai-project.md` | AI chọn địa điểm, code quyết chèn và xếp giờ |
| Chain | — | |

## 3. Yêu cầu chức năng
- **FR-T042-1 — Địa điểm dự phòng.** `DayChoice` thêm `extra`: danh sách ID, AI phải trả **đúng 3** mỗi ngày (Q6), xếp theo độ ưu tiên; số lượng khoá ở schema gửi nhà cung cấp AI. Máy chủ vẫn nhận đầu ra có ít hơn: thiếu hoặc `null` ⇒ coi như rỗng, không phải sai schema; nhiều hơn 3 ⇒ chỉ dùng 3 phần tử đầu. Lọc như địa điểm chính (ID lạ, sai điểm đến, không phải ATTRACTION, trùng hoạt động giữ lại); ID bị loại ghi vào `rejected`.
- **FR-T042-2 — Tìm khoảng trống.** Hàm thuần trong `planner/domain`: khoảng trống = giờ bắt đầu hoạt động sau − giờ kết thúc hoạt động trước − thời gian chặng giữa hai hoạt động (chưa biết ⇒ đệm 15 phút). Cần lấp khi **≥ 120 phút** (Q2).
- **FR-T042-3 — Chèn.** Xét khoảng trống từ sớm đến muộn. Với mỗi khoảng, lấy địa điểm dự phòng đầu tiên của ngày đó thoả mọi điều kiện: chưa có trong phương án; biết thời lượng; nằm trọn trong giờ mở cửa; vừa khoảng trống kể cả hai chặng trước và sau. Giờ bắt đầu là giờ sớm nhất có thể. Chèn xong thì tính lại khoảng trống. Tối đa **2 địa điểm mỗi ngày** (Q3).
- **FR-T042-3b — Giữ giờ ăn trưa.** Không chèn một địa điểm nếu trước khi chèn ngày còn ít nhất một khoảng trống 60 phút liền nhau trong 11:00–14:00 mà sau khi chèn không còn (Q5); thử địa điểm dự phòng kế tiếp. Khoảng trống tính từ lúc tới nơi (kết thúc hoạt động trước + chặng) tới giờ bắt đầu hoạt động sau, gồm cả phần trước hoạt động đầu và sau hoạt động cuối của ngày. Ngày vốn không còn 60 phút thì không áp điều kiện này.
- **FR-T042-4 — Không làm xáo trộn.** Hoạt động đã xếp, đã ghim hay sửa tay giữ nguyên giờ. Không có địa điểm vừa ⇒ để trống. Địa điểm dự phòng không dùng thì bỏ, không đưa vào `unscheduledSuggestions`.
- **FR-T042-5 — Độ khác nhau giữa các phương án.** `OptionDiversity` (TASK-041) vẫn đo trên địa điểm chính, không tính `extra`. Khi xét chèn thì so trên địa điểm chính cộng địa điểm đã chèn: không chèn nếu sau khi chèn có một cặp phương án khác nhau dưới 3 địa điểm **và** ít hơn trước khi chèn (Q4). Phương án xét theo thứ tự AI trả.
- **FR-T042-6 — Prompt và bản ghi.** Prompt v9 (thay v8) = v7 + yêu cầu mỗi ngày đưa đúng 3 địa điểm `extra`: có `visitDurationMinutes`, chưa dùng trong phương án đó, gần các địa điểm của ngày, ưu tiên mở cửa buổi sáng. Log `info` thêm số địa điểm đã chèn, không log ID. Commit riêng `spec(prompt): …`.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App thấy ngày có nhiều hoạt động hơn; shape response không đổi. Hoạt động được chèn trông như mọi hoạt động khác.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response. Chỉ đổi schema đầu ra AI nội bộ (TASK-011 §5.2): `options[].days[].extra` · mảng UUID · đúng 3 phần tử ở schema gửi AI; máy chủ nhận cả mảng thiếu hoặc rỗng.

## 5b. Data model & Migration
n/a — `generation_run.raw_output` là JSON, tự chứa thêm `extra`.

## 6. Quy tắc nghiệp vụ & Biên
- AI đề xuất địa điểm dự phòng; code quyết có chèn không, chèn vào đâu, lúc mấy giờ (rule 07).
- Chèn sau khi đã sắp thứ tự trong buổi (TASK-040) và xếp giờ. Địa điểm chèn không thuộc buổi nào nên không áp mốc 12:00, 17:00.
- Ngày có hoạt động giữ lại: chèn được vào khoảng trống quanh nó, không chạm nó.
- Ngày có 0 hoặc 1 hoạt động: không có khoảng trống giữa ngày, không chèn.
- Chi phí vé và chặng tính cả địa điểm được chèn. Phương án vẫn qua bộ kiểm sau khi chèn.
- **Lượt gọi Vietmap:** mỗi địa điểm chèn thay một chặng bằng hai chặng. Thử điều kiện "vừa" bằng ước lượng trước, chỉ gọi tuyến cho địa điểm sắp chèn; tuyến thật dài hơn làm không vừa ⇒ thử địa điểm kế tiếp. Lượt EVAL-01 12/12 có 331 chặng; chèn khoảng 100 địa điểm mỗi lượt có thể chạm trần 450 lượt/ngày nếu các chặng chưa có trong `route_cache`.
- Tất định: cùng đầu vào, cùng đầu ra AI ⇒ cùng kết quả (AC-BE-22.7).

## 7. Xử lý lỗi
Không thêm mã lỗi. `extra` hỏng không làm hỏng phương án. Tuyến lỗi ⇒ xử lý như hiện nay (đệm 15 phút, chặng `unknown`).

## 8. NFR liên quan
- NFR-AI-03: không thêm lần gọi AI; đầu ra dài hơn khoảng 3 ID mỗi ngày mỗi phương án. p95 đang là 8,8 giây.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Coverage ≥ 85% cho hàm tìm và lấp khoảng trống.

## 9. Acceptance Criteria (EARS)
- **AC-T042-1** — WHEN giữa hai hoạt động có khoảng trống từ 120 phút và có địa điểm dự phòng vừa giờ mở cửa và hai chặng, THE SYSTEM SHALL chèn địa điểm đó vào khoảng trống.
- **AC-T042-2** — WHEN chèn địa điểm, THE SYSTEM SHALL giữ nguyên giờ của mọi hoạt động đã có trong ngày.
- **AC-T042-3** — WHEN không có địa điểm dự phòng nào vừa, THE SYSTEM SHALL giữ lịch như cũ và không báo lỗi.
- **AC-T042-4** — WHEN một ngày đã chèn 2 địa điểm, THE SYSTEM SHALL không chèn thêm vào ngày đó.
- **AC-T042-5** — WHEN địa điểm dự phòng đã có trong phương án, thiếu thời lượng hoặc đóng cửa, THE SYSTEM SHALL không chèn địa điểm đó.
- **AC-T042-6** — WHEN chèn sẽ làm một cặp phương án giống nhau hơn và còn khác nhau dưới 3 địa điểm, THE SYSTEM SHALL không chèn địa điểm đó.
- **AC-T042-6b** — WHEN chèn sẽ làm ngày mất khoảng trống 60 phút cuối cùng trong 11:00–14:00, THE SYSTEM SHALL không chèn địa điểm đó.
- **AC-T042-7** — WHEN đầu ra AI không có `extra`, THE SYSTEM SHALL cho kết quả như trước phiếu này.
- Thêm vào PRD: **AC-BE-23.10** — Given giữa hai hoạt động có khoảng trống từ 2 giờ và AI có đề xuất địa điểm dự phòng vừa giờ mở cửa và hai chặng Then hệ thống chèn địa điểm đó, tối đa 2 địa điểm mỗi ngày, không dời hoạt động khác, không làm các phương án giống nhau hơn, không làm mất 60 phút trống cuối cùng trong 11:00–14:00 (TASK-042).

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-1 | Unit `GapFillerTest` | A 08:00–09:00, B 12:00–13:00; dự phòng X 60', mở 08:00–17:00; mọi chặng 15' | X 09:15–10:15; A, B giữ giờ |
| TC-2 | Unit | A kết thúc 09:00, B bắt đầu 11:14, chặng 15' (trống 119') | Không chèn |
| TC-3 | Unit | Như TC-2, B bắt đầu 11:15 (trống đúng 120') | Chèn X |
| TC-4 | Unit | Như TC-1, X 180' | Không vừa, lịch như cũ |
| TC-5 | Unit | Như TC-1, X mở từ 10:30 | X 10:30–11:30 |
| TC-6 | Unit | X thiếu thời lượng, Y hợp lệ | Chèn Y |
| TC-7 | Unit | Ba khoảng trống, ba địa điểm vừa | Chèn 2 |
| TC-8 | Unit | Khoảng trống cạnh hoạt động đã ghim | Hoạt động ghim giữ giờ |
| TC-8b | Unit | A 09:00–10:00, B 13:30–14:30, mọi chặng 15'; dự phòng X 150', Y 60', đều mở 08:00–17:00 | Không chèn X (chỉ còn trống 13:00–13:30); chèn Y 10:15–11:15 |
| TC-8c | Unit | Như TC-8b, X 120' | Chèn X 10:15–12:15 (còn trống đúng 60 phút, 12:30–13:30) |
| TC-9 | Pipeline `PlanPipelineGapTest` | `extra` có ID lạ và ID trùng địa điểm chính | ID lạ vào `rejected`; không chèn trùng |
| TC-10 | Pipeline | Chèn sẽ làm hai phương án chỉ còn khác 2 địa điểm | Không chèn |
| TC-11 | Pipeline | Đầu ra AI không có `extra` | Giống hệt kết quả trước phiếu |
| TC-12 | Pipeline | Ước lượng vừa nhưng tuyến thật dài hơn, không vừa | Thử địa điểm kế tiếp |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-gaps.json`: 2 ngày Đà Nẵng, mỗi ngày có khoảng trống trước 12:00 và có `extra` vừa giờ | Không còn khoảng trống ≥ 120 phút, 100% qua bộ kiểm. Viết và FAIL trước khi sửa code |

Sau khi deploy: chạy lại EVAL-01, so bảng §1. Kỳ vọng: ngày trống ≥ 2 giờ từ 48% xuống dưới 25%, ngày hết ≤ 13:00 không tăng, tỉ lệ cặp phương án giống nhau không tăng. Ngưỡng 25% là mục tiêu đề xuất, chưa đo. TEST_PLAN: Unit "Bộ xếp giờ" · gần SP-02.

## 11. Giả định & Câu hỏi mở
- **Q1 — Lấp bằng cách nào? Đã chốt 12/12/2026 (Bình): (a) AI đưa địa điểm dự phòng, code chèn.** Câu hỏi gốc:
  - (a) **AI đưa thêm địa điểm dự phòng, code chèn.** Đúng nguyên tắc AI chọn, code xếp. Không thêm lần gọi. Giá: đổi prompt và schema đầu ra AI, tốn thêm chút token; hiệu quả tuỳ chất lượng danh sách dự phòng.
  - (b) **Code tự chọn địa điểm còn trống trong danh sách đã cấp.** Hiệu quả cao nhất, không đụng prompt. Giá: code quyết người dùng đi đâu, trái nguyên tắc "AI đề xuất" (rule 07) mà TASK-041 cũng giữ; phải tự viết cách chấm sở thích.
  - (c) **Cho buổi chiều bắt đầu sớm hơn 12:00.** Rẻ nhất, vài dòng code. Giá: ngày hết sớm tăng từ 9% lên 20–33%, và phải đổi quyết định mốc 12:00 của TASK-039.
  - (d) **Chỉ sửa prompt, bảo AI chọn 4–5 địa điểm mỗi ngày.** Rẻ. Giá: AI không biết giờ thật nên chỗ thiếu vẫn thiếu, chỗ đủ bị thừa; địa điểm không vừa bị bỏ. Chưa đo.
  - **Đề xuất (a)**: gần hiệu quả của (b) mà không trái rule 07. Nguồn: mô phỏng §1.
- **Q2 — Trống bao lâu thì lấp? Đã chốt 12/12/2026 (Bình): 120 phút.** Câu hỏi gốc: (a) 120 phút: khớp số đo EVAL, vẫn chừa chỗ nghỉ. (b) 90 phút: lịch kín hơn, dễ mệt, tốn thêm lượt Vietmap. **Đề xuất (a).** Suy luận, chưa hỏi người dùng.
- **Q3 — Chèn tối đa mấy địa điểm mỗi ngày? Đã chốt 12/12/2026 (Bình): 2.** Câu hỏi gốc: (a) 1: còn 24% ngày trống (19% với dữ liệu mới). (b) 2: còn 15% (8%). (c) Không giới hạn: còn 10% (1%), có ngày quá dày. **Đề xuất (b).**
- **Q4 — Khi lấp chỗ trống làm hai phương án giống nhau hơn? Đã chốt 12/12/2026 (Bình): không chèn, giữ khác nhau.** FR-T042-5 hiểu "giống nhau hơn" theo ngưỡng 3 địa điểm của TASK-041: cặp vẫn khác nhau từ 3 địa điểm sau khi chèn thì được chèn. Câu hỏi gốc: (a) Không chèn, chấp nhận ngày đó còn trống. (b) Vẫn chèn, chấp nhận các phương án giống nhau hơn. **Đề xuất (a)** để không làm mất kết quả TASK-041.
- **Q5 — Có giữ giờ ăn trưa khi chèn không? Đã chốt 12/12/2026 (Bình): (a) giữ 60 phút trong 11:00–14:00.** Lượt EVAL-01 12/12 có 21/146 ngày đi qua buổi trưa (14%) không còn 60 phút trống liền nhau trong 11:00–14:00 (chưa trừ thời gian di chuyển). Chèn thêm địa điểm có thể làm số này tăng.
  - (a) Không chèn nếu việc đó làm mất 60 phút trống cuối cùng trong 11:00–14:00. Giá: lấp được ít khoảng trống hơn, chưa đo bao nhiêu.
  - (b) Không xét giờ ăn. Lấp được nhiều hơn, thêm ngày không có giờ ăn trưa.
  - **Đề xuất (a).**
  - Chọn quán ăn, cafe theo ngày là phiếu riêng.
- **Q6 — AI đưa bao nhiêu địa điểm dự phòng mỗi ngày? Đã chốt 13/12/2026 (Bình): đúng 3.** Bản đầu ghi "tối đa 3". EVAL-01 ngày 13/12 (`20261213-1810-lan1`, prompt v8): AI chỉ trả 0 hoặc 1 địa điểm mỗi ngày, khoảng 65% ngày không có; ngày trống ≥ 2 giờ là 94/180 (52%), không giảm so với 48%. Mô phỏng trên lượt đó với 3 địa điểm dự phòng lấy ngẫu nhiên mỗi ngày: còn khoảng 21% (18–25%); với 2 địa điểm: khoảng 27%.
- **A1** — Prompt v7 → v8 làm đỏ 3 test phiên bản prompt; schema đầu ra có thêm `extra` có thể làm đỏ test schema trong `GeminiPlannerModelTest`. Theo hard rule #3: liệt kê và dừng hỏi Bình.
- **A2** — Số đo lấy từ prompt v6 và dữ liệu cũ. EVAL-01 với prompt và dữ liệu mới chạy lúc nghiệm thu, không chặn việc code; khi so kết quả nhớ rằng prompt v7, dữ liệu địa điểm và phiếu này cùng thay đổi.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/planner/domain/GapFiller.java — tạo mới
- src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java — sửa
- src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java — sửa (`extra`)
- src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java — sửa (schema, prompt v8; v9 ở Q6)
- prompts/plan-options.v8.md, plan-options.v9.md (Q6) — tạo mới
- prompts/README.md — sửa
- evals/fixtures/planner/eval-gaps.json — tạo mới
- evals/README.md — sửa
- src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineGapTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java — sửa (thêm case)
- src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java — sửa
- docs/progress/journal/YYYY-MM-DD-task-042.md — tạo mới (ngày bắt đầu code)

PR spec kèm theo sửa `PRD.md` (AC-BE-23.10, AC-AI-02.2).
