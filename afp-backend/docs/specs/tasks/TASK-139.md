# TASK-139: Prompt v13 theo ba nhịp đi và cách dùng lại địa điểm giữa các phương án
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-138-ba-nhip-di (2/4) — TASK-138 nhịp đi trong pipeline → **TASK-139 prompt v13 và cách dùng lại địa điểm** → TASK-144 thay địa điểm trùng → TASK-140 thứ tự và `pace` qua API
**Dependencies**: TASK-138 (blocks) — cần `OptionPace`, `PaceSelector` · TASK-117 (blocks) — v13 viết trên nền v11 và mã ngắn · TASK-116 (blocks) — đo bằng EVAL-06
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-139` (27/12/2026, gồm cả TASK-141 ở PR riêng): đụng `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md`, `PRD.md` với TASK-138, 140; `GapFiller.java`, `GapFillerTest.java`, `GapFillerDayEndTest.java`, `MockPlannerModelTest.java` với TASK-138; `itinerary-api.md` với TASK-140; `PRD.md` với TASK-141; `GeminiPlannerModel.java`, `prompts/README.md`, `GeminiPlannerModelTest.java` với TASK-117; `PlannerModelLiveEval.java`, `evals/README.md` với TASK-116, 117; `PlannerOutputScorer.java`, `PlannerOutputScorerTest.java`, `compare.mjs` với TASK-116; 13 file với TASK-144, liệt kê ở dòng Parallel của TASK-144 (28/12/2026); các phiếu còn lại đã đóng ⇒ chạy tuần tự sau TASK-116, 117, 138, 141, trước TASK-144, 140

> Viết 27/12/2026 theo CR-015. Bình chốt hướng 27/12/2026. **Sang duyệt 28/12/2026** bản phiếu theo CR-015 (prompt v12), trước các phần sửa dưới đây.
>
> **Sửa 28/12/2026.** Bình chọn hướng, **Sang duyệt, Bình báo lại 28/12/2026**: (1) FR-T139-1 gửi số nơi kèm tên phương án thay mảng ba số, prompt v13 thay v12; (2) điều kiện merge ở §10 chấm lịch cuối cùng thay câu trả lời thô của AI. Lý do (1): AI đọc `[4, 3, 2]` thành số nơi của ngày 1, 2, 3 (EVAL-06, v12). Bản v12 chỉ dùng để đo, chưa phát hành.

> ⚠️ **Thay một phần bởi [TASK-144](TASK-144.md) (Sang duyệt theo đề xuất, Bình báo lại 28/12/2026):** không gọi AI lần hai vì thiếu nhịp hay vì các phương án trùng nhau nữa (FR-T139-4, FR-T139-5, AC-T139-2, AC-T139-3, AC-T139-5, TC-06, TC-07, TC-09, case EVAL; cả ý "điều kiện gọi AI lần hai theo nhịp" ở §1, câu "không gọi vì lý do 1" ở §6.3 và biên "thừa một lần gọi" ở §6.4); code thay địa điểm trùng. Chỉ gọi thêm khi lần đầu lỗi, sai schema hoặc không ra phương án nào (TASK-144 §6.3). Số nhịp có thể đạt ở §6.3 vẫn tính, nay chỉ để biết dữ liệu có ra được phương án nào không. Prompt v13 chỉ merge cùng TASK-144.

## 1. Mục đích & Phạm vi
Prompt v11 xin "2 đến 4 địa điểm mỗi ngày" cho cả ba phương án, nên AI cho cả ba khoảng 4 nơi. Code cắt được phương án dày thành thưa, nhưng không tự làm thưa thành dày. Phiếu này nói cho AI biết mỗi phương án cần bao nhiêu nơi, và thay thước đo "giống nhau" cũ vốn không còn nghĩa khi số nơi khác nhau.

**In-scope:**
- Prompt v13; gửi kèm số nơi mục tiêu của từng ngày.
- Thước đo dùng lại địa điểm mới; điều kiện gọi AI lần hai theo nhịp.
- Cập nhật chỉ số EVAL-06 theo nhịp.

**Out-of-scope:**
- Tăng số lần gọi AI (vẫn tối đa 2) hoặc giới hạn thời gian.
- AI tự gắn tên nhịp; đổi schema đầu ra AI.
- Trộn phương án của hai lần gọi.
- Thứ tự và response (TASK-140).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14, 15 · FL-07 | |
| BRD | BRULE-ATP-10, 51 · FR-ATP-20 | |
| PRD hệ | FR-BE-22 (AC-BE-22.8, 22.9) · FR-AI-02 (AC-AI-02.3, 02.7) · FR-AI-04 (AC-AI-04.4, 04.6) | Đã sửa trong PR spec này |
| NFR | NFR-AI-02, 03, 04 | |
| ADR | ADR-E03 | Không đổi nhà cung cấp, mô hình |
| Contract | `itinerary-api.md` v0.14 §3.11 | Thêm "số nơi mục tiêu mỗi ngày" vào cột Gửi |
| Rule | `07-ai-project.md` | Đổi prompt = version mới, commit `spec(prompt)`, chạy lại eval |
| Design (consumer) | `plan-compare.md`, `rd-62-so-sanh-3-phuong-an.md` | Không đổi ở phiếu này |

## 3. Yêu cầu chức năng
- **FR-T139-1 — Số nơi mục tiêu.** Mỗi phần tử `days` gửi AI thêm `targetPlaces` gồm `option1`, `option2`, `option3`: số nguyên, lần lượt là trần của `packed`, `balanced`, `relaxed` cho ngày đó (TASK-138 §6.1), **đã trừ** số nơi giữ lại của ngày, không âm.
- **FR-T139-2 — Prompt v13.** Nội dung theo §6.1. Schema đầu ra không đổi.
- **FR-T139-3 — Thước đo dùng lại.** Với mỗi cặp phương án, đếm số địa điểm chung trên bộ địa điểm chính (không tính `extra`, không tính nơi giữ lại). Cặp **dùng lại quá nửa** khi số chung lớn hơn một nửa số địa điểm của phương án ít địa điểm hơn. Chỉ xét khi đủ địa điểm theo §6.2.
- **FR-T139-4 — Gọi AI lần hai.** Thay điều kiện 1 và 3 của TASK-041 FR-T041-2; các điều kiện còn lại (mới dùng 1 lần gọi, lần đầu xong trong 20 giây) giữ nguyên. Gọi thêm khi có một trong hai:
  1. xếp thử lần đầu ra ít nhịp hơn số nhịp có thể đạt với dữ liệu (§6.3);
  2. đủ địa điểm mà có ít nhất một cặp dùng lại quá nửa.
- **FR-T139-5 — Chọn kết quả.** Lấy trọn đầu ra của lần có nhiều nhịp hơn. Bằng nhau thì lần có ít cặp dùng lại quá nửa hơn. Vẫn bằng thì giữ lần đầu. Lần hai lỗi hoặc sai schema ⇒ giữ lần đầu (như FR-T041-5).
- **FR-T139-6 — Khi chèn hoặc thay địa điểm.** Đủ địa điểm: bỏ qua ứng viên làm một cặp thành dùng lại quá nửa. Không đủ: không xét điều kiện này. Thay `wouldBeTooSimilar` ở `GapFiller` và `RepeatedPlaces`. Vẫn cấm hai phương án có lịch trùng hệt.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. Giai đoạn job vẫn là `generating_candidates` trong lần gọi hai.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, response hay schema đầu ra AI.

Dữ liệu gửi AI, một phần tử `days`:

```json
{ "dayIndex": 1, "date": "2027-03-02", "destinationId": "d1", "windowStart": "08:00", "windowEnd": "21:00", "targetPlaces": { "option1": 4, "option2": 3, "option3": 2 } }
```

`targetPlaces` tính từ khung giờ, không phải dữ liệu người dùng.

## 5b. Data model & Migration
n/a — `generation_run` không đổi cột; `prompt_version` ghi `v13`.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Thay đổi của prompt v13 so với v11
| Quy tắc v11 | v13 |
|---|---|
| Ý nghĩa dữ liệu | Thêm `targetPlaces`: số địa điểm cần chọn trong ngày, `option1` cho phương án 1, `option2` cho phương án 2, `option3` cho phương án 3 |
| 7 "Mỗi ngày có 2 đến 4 địa điểm" | Phương án thứ i chọn **đúng** số ở `option{i}` địa điểm cho ngày đó; chỉ ít hơn khi không còn địa điểm mở cửa vừa khung giờ. Đã trừ `retained`. Ngày có mục tiêu 0 để ba buổi rỗng |
| 12 "đúng 3 phương án" | Giữ; thêm: phương án 1 dày nhất, phương án 3 thưa nhất |
| 13 (chia nguồn địa điểm, mỗi cặp khác ≥ 3 địa điểm) | Phương án 1 chọn nơi phù hợp nhất. Phương án 2 và 3 lấy ít nhất một nửa từ nơi phương án khác chưa dùng, khi còn địa điểm. Thiếu địa điểm thì được dùng lại |
| 14, 15 | Bỏ; ba phương án đã khác số nơi |
| 16 (`previousOptions`) | Giữ ý tránh chép lại; thay "3 địa điểm" bằng "ít nhất một nửa"; nhắc lại phải đủ `targetPlaces` |
| Mới | Ngày có mục tiêu 2: chọn hai nơi ở hai buổi khác nhau, một sáng một chiều hoặc tối, để ngày thong thả không dồn hết vào buổi sáng |
| Không lặp địa điểm | Nhắc kỹ hơn: trong một phương án, địa điểm đã dùng ở ngày khác thì không chọn lại |
| 17 (`extra`) | Giữ: đúng 3 `extra` mỗi ngày ở cả ba phương án; nhắc thêm không lấy địa điểm đã dùng ở ngày trước hay ngày sau |

Các quy tắc khác giữ nguyên văn. AI không trả tên nhịp; code tự đếm.

### 6.2 Đủ địa điểm để làm khác
Với **từng** điểm đến, số điểm tham quan có thời lượng, không nằm trong nơi giữ lại, ≥ T(`packed`) + ⌈T(`balanced`) / 2⌉, T tính trên các ngày của điểm đến đó theo `targetPlaces`. Ngày từ 8 giờ là 5,5 địa điểm mỗi ngày: 3 ngày cần 17, 5 ngày cần 28.

### 6.3 Số nhịp có thể đạt với dữ liệu
Một nhịp tính là có thể đạt khi trần của nó khác nhịp thưa hơn (TASK-138 §6.3) và tổng địa điểm dùng được, cộng theo từng điểm đến và mỗi điểm đến không quá trần của nhịp tại đó, cộng nơi giữ lại, ≥ mức tối thiểu của nhịp. Không thể đạt thì gọi lại cũng vô ích nên không gọi vì lý do 1.

### 6.4 Biên
- Xếp thử không gọi tuyến và không lấp chỗ trống, nên có thể đếm thiếu nhịp mà bước lấp sau đó bù được. Hậu quả chỉ là một lần gọi AI thừa.
- Điểm đến không đủ địa điểm: dùng lại tự do, kể cả khi phương án thưa nằm trọn trong phương án dày.
- `targetPlaces` hai nhịp bằng nhau (ngày ngắn): AI vẫn trả 3 phương án, TASK-138 gộp nhịp.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. Lần một lỗi: như AC-AI-03.1. Lần hai lỗi: giữ lần một |

## 8. NFR liên quan
- NFR-AI-02: không gửi thêm dữ liệu người dùng.
- NFR-AI-03: tối đa 2 lần gọi, job ≤ 55 giây.
- NFR-AI-04: EVAL-02, EVAL-03 đạt 100%.
- Coverage ≥ 85% cho phần sửa ở `OptionDiversity`.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T139-1** — WHEN gọi AI, THE SYSTEM SHALL gửi `targetPlaces` đủ `option1`, `option2`, `option3` cho mỗi ngày, đã trừ nơi giữ lại, không âm.
- [ ] **AC-T139-2** — WHEN đủ địa điểm và một cặp dùng lại quá nửa, THE SYSTEM SHALL gọi AI thêm đúng một lần.
- [ ] **AC-T139-3** — WHEN đầu ra lần một có ít nhịp hơn số nhịp có thể đạt với dữ liệu, THE SYSTEM SHALL gọi AI thêm đúng một lần.
- [ ] **AC-T139-4** — WHEN không đủ địa điểm và số nhịp đã bằng số có thể đạt, THE SYSTEM SHALL không gọi thêm dù các phương án dùng lại địa điểm của nhau.
- [ ] **AC-T139-5** — WHEN có hai đầu ra, THE SYSTEM SHALL chọn đầu ra nhiều nhịp hơn, bằng nhau thì đầu ra ít cặp dùng lại quá nửa hơn, vẫn bằng thì đầu ra lần một.
- [ ] **AC-T139-6** — IF chèn hoặc thay một địa điểm làm cặp phương án thành dùng lại quá nửa trong khi đủ địa điểm THEN THE SYSTEM SHALL thử địa điểm kế tiếp.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `OptionDiversityTest` | 8 và 4 địa điểm, chung 2; rồi chung 3 | Không quá nửa; quá nửa |
| TC-02 | Unit | 3 địa điểm (phương án ít hơn), chung 1; rồi chung 2 | Không; có |
| TC-03 | Unit | 5 ngày thường: 28 địa điểm; rồi 27 | Đủ; không đủ |
| TC-04 | Unit | Hai điểm đến, một điểm đến thiếu 1 địa điểm | Không đủ |
| TC-05 | Adapter `GeminiPlannerModelTest` | Ngày thường; ngày giữ 3 nơi; ngày không khung giờ | `option1`/`2`/`3` = 4/3/2; 1/0/0; 0/0/0 |
| TC-06 | Pipeline `PlanPipelineDiversityTest` | Lần một ba phương án 2 nơi mỗi ngày, đủ dữ liệu; lần hai 4, 3, 2 | 2 lần gọi; dùng lần hai; ba nhịp |
| TC-07 | Pipeline | Lần một 4, 3, 2 nhưng phương án thưa nằm trọn trong phương án dày, đủ địa điểm | Gọi lần hai |
| TC-08 | Pipeline | Như TC-07, không đủ địa điểm | 1 lần gọi; giữ cả ba nhịp |
| TC-09 | Pipeline | Lần hai nhiều nhịp hơn nhưng dùng lại nhiều hơn; rồi hai lần bằng nhau | Dùng lần hai; giữ lần một |
| TC-10 | Pipeline | Lần hai lỗi; lần hai sai schema | Giữ lần một, job thành công |
| TC-11 | Pipeline | Điểm đến chỉ đủ dữ liệu cho `relaxed`, lần một ra `relaxed` | Không gọi thêm |
| TC-12 | Pipeline `PlanPipelineGapTest`, `PlanPipelineRepeatTest` | Ứng viên đầu làm cặp thành quá nửa; đủ địa điểm, rồi không đủ | Lấy ứng viên kế; lấy ứng viên đầu |
| TC-13 | Unit `PlannerOutputScorerTest` | Đầu ra đúng 4, 3, 2; đầu ra 4, 4, 4; đầu ra 2, 2, 2 | `pace_ok` đạt; trượt; trượt |
| TC-14 | Unit `PlanOutcomeScorerTest` | Lịch cuối đủ ba nhịp; thiếu một nhịp; cặp chung 1/2 rồi 2/2 địa điểm; một địa điểm ở hai ngày; ngày quá trần một nơi; có nơi giữ lại | Đếm đúng bốn chỉ số lịch cuối cùng; nơi giữ lại không tính khi so cặp và so trần |
| EVAL | Eval tất định (rule 07), `PlanPipelineEvalTest` case `evalPaceReuse_…` | Fixture mới `evals/fixtures/planner/eval-pace-reuse.json`: lần một phương án 2, 3 nằm trọn trong phương án 1; lần hai dùng nơi mới | Trả lần hai, ba nhịp, không cặp nào dùng lại quá nửa, 100% qua bộ kiểm. **Viết trước và FAIL** |
| EVAL-06 | Gemini thật, 30 tình huống × 2 lần | v13 so với v11, chấm lại v11 bằng cùng bộ chỉ số mới | Bảng dưới |

**Chỉ số EVAL-06 đổi theo nhịp:**
- `pace_ok` (mới): không ngày nào có nhiều địa điểm chính hơn `targetPlaces`, và tổng của phương án 1, 2 đạt mức tối thiểu của `packed`, `balanced`. Chỉ tính khi dữ liệu cho phép đủ ba nhịp.
- `options_differ`: đổi sang "không cặp nào dùng lại quá nửa", chỉ tính khi đủ địa điểm.
- Chỉ số khác giữ cách tính.

**Điều kiện merge (28/12/2026).** Bình chọn hướng, **Sang duyệt, Bình báo lại 28/12/2026** (Q1 (a), Q2 (a)). Thay điều kiện cũ ở cuối mục này.

Chấm lịch cuối cùng sau khi code cắt, thay và lấp địa điểm, vì đó là thứ người dùng nhận. Câu trả lời thô của AI chỉ chặn ở phần code không sửa được.

*Lịch cuối cùng.* "Mốc v11" là đầu ra v11 đã lưu, chạy qua code của phiếu này. Merge chặn theo cột **bù tắt**, vì `PLANNER_CATALOG_FILL` mặc định tắt. Cột bù bật luôn đo và báo cáo; nó chỉ thành điều kiện chặn khi muốn bật mặc định.

| Chỉ số | Bù tắt (**chặn merge**) | Bù bật (chặn việc bật mặc định) | Mốc v11, tắt / bật | v12, tắt / bật | v13 thử, tắt / bật |
|---|---|---|---|---|---|
| Đủ ba nhịp, trên lượt đủ dữ liệu cho ba nhịp | **≥ 90%** | ≥ 95% | 101/116 (87,1%) / 115/116 (99,1%) | 43/49 (87,8%) / 48/49 (98,0%) | 9/10 / 10/10 |
| Cặp dùng lại quá nửa, trên lượt đủ địa điểm (§6.2) | **≤ 25%** | ≤ 25% | 198/305 (64,9%) / 211/334 (63,2%) | 31/130 (23,8%) / 32/142 (22,5%) | 8/28 (28,6%) / 9/30 (30,0%) |
| Phương án có địa điểm lặp | **≤ 5%** | ≤ 2% | 23/338 (6,8%) / 13/355 (3,7%) | 15/142 (10,6%) / 3/149 (2,0%) | 0/29 / 0/30 |
| Ngày vượt trần của nhịp | **0** | 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Lý do chọn ngưỡng:
- **Đủ ba nhịp 90%:** phải hơn v11 khi bù tắt, nếu không thì đổi prompt không cho người dùng thêm phương án nào. Khi bật, v11 đã gần 100% nên đòi 95%, để phát hiện bản kém đi rõ rệt.
- **Cặp quá nửa 25%:** đây là lợi ích chính của phiếu. Bốn cặp có tối đa một cặp giống nhau, so với gần hai phần ba ở v11. Ngưỡng này **chặt hơn số của lượt thử v13**.
- **Địa điểm lặp 5% và 2%:** TASK-105 FR-T105-4 cho giữ chỗ lặp khi bỏ sẽ hỏng lịch, nên không đòi 0. Bù tắt có ít địa điểm thay hơn.
- **Trần nhịp 0:** code bảo đảm, có một ngày vượt là lỗi code.

*Câu trả lời thô của AI:*

| Chỉ số | Yêu cầu | Chặn |
|---|---|---|
| `well_formed` | ≥ 98% phản hồi nhận được | Có |
| `ids_valid` | Tối đa 1 phản hồi trượt | Có |
| `right_place`, `no_empty_day` | Không kém v11 quá 5 điểm phần trăm | Có |
| Độ trễ p95 một lần gọi | Không cao hơn v11 quá 10% | Có |
| `pace_ok`, `options_differ`, `no_repeat`, `extra_ok`, `no_retained` | Ghi lại, so với v11 | Không. Code sửa được; hậu quả còn lại đã nằm trong bảng trên |
| Tỉ lệ lượt gọi AI lần hai; tổng thời gian AI mỗi lượt, p95 | Ghi lại, so với v11 | Không, nhưng PR phải nêu |

*Lỗi mạng:* gồm mất kết nối, quá thời gian chờ, HTTP 408, 429 và 5xx, tức không có phản hồi của AI. HTTP 4xx khác (vd `400 INVALID_ARGUMENT`) là yêu cầu của mình sai, tính là trượt `well_formed` và `ids_valid`. Lỗi mạng không tính vào `well_formed`, `ids_valid`, nhưng phải ghi số lần. Phản hồi rỗng, bị cắt hoặc bị chặn nội dung **không** phải lỗi mạng, tính là trượt `well_formed`. Lượt gặp lỗi mạng được chạy lại đúng một lần; vẫn lỗi thì loại khỏi bảng lịch cuối cùng và ghi tên.

*Mẫu và cách đo:*
1. 30 tình huống EVAL-06 × 2 lần. Chạy xong cả 30 tình huống lần 1 rồi mới sang lần 2. Không gộp 10 lượt thử v13.
2. Prompt và ngưỡng giữ nguyên từ lúc duyệt tới lúc đo xong. Chỉ đo **một** lượt đủ; không đạt thì không đo lại để lấy kết quả khác.
3. Thiếu quá 3 trong 60 lượt (hết trần lần gọi hoặc lỗi mạng) ⇒ chưa kết luận, không merge.
4. Mỗi lượt gọi Gemini một lần rồi cho cùng đầu ra qua pipeline hai lần: bù tắt, bù bật. Việc gọi AI lần hai xét trước bước bù nên hai cấu hình dùng chung đầu ra.
5. "Đủ dữ liệu cho ba nhịp": tình huống có `pace_ok` (§6.3), hiện 29/30, thiếu `EV06-23`. "Đủ địa điểm": tình huống có `options_differ`, hiện 28/30, thiếu `EV06-22`, `EV06-23`. Địa điểm giữ lại không tính khi so cặp và khi so trần.
6. Không gọi Vietmap: mọi chặng dùng đệm 15 phút.
7. Công cụ: `./gradlew evalAi` ghi cả lịch cuối cùng; `./gradlew evalAi -Preplay=<lượt>` chấm lại lượt đã lưu, không gọi AI. Số v11, v12, v13 trong bảng lấy từ lệnh này.

*Nhược điểm phải chấp nhận nếu duyệt:*
- **Đổi điều kiện sau khi đã thấy kết quả.** v12 đạt `pace_ok` 22%, lượt thử v13 đạt 30%, đều trượt mức 80% cũ. Bản đầu của phiếu có ghi mức 80% được chỉnh sau lượt đo đầu nếu cần, nhưng đây vẫn là đổi điều kiện khi đã biết số. Bù lại: ngưỡng mới chốt trước khi đo đủ, và v12 vẫn trượt hai trong bốn ngưỡng chặn ở cột bù tắt.
- **Mẫu v13 mới có 10 lượt.** Với cặp quá nửa, khoảng tin cậy 95% là 11–50% (bù tắt), nên chưa biết v13 có đạt hay không.
- **Mẫu 60 lượt vẫn nhỏ.** 90% nghĩa là tối đa 5 trong 58 lượt thiếu nhịp. Nếu tỉ lệ thật đúng bằng 90% thì cơ hội đạt chỉ khoảng một nửa. Nới xuống 85% (tối đa 8 lượt) thì cơ hội đó là 88%, nhưng thấp hơn cả v11.
- **Phụ thuộc cấu hình bù.** Muốn bật mặc định thì phải làm riêng: chạy EVAL-01 bật và tắt trên staging theo TASK-105 §10 (3 nhóm, 3 ngày, vì trần Vietmap 450 lượt mỗi ngày), đạt cột bù bật ở trên, Sang duyệt, đặt `PLANNER_CATALOG_FILL=true` và ghi DEPLOYS. Bật làm số lượt gọi tuyến tăng khoảng 67%. Bù tắt trượt mà bù bật đạt thì vẫn **không merge**, trừ khi các bước này xong trước.
- **Gọi AI nhiều hơn hiện nay.** Theo luật cũ v11 gọi lần hai ở 69/120 lượt (57,5%). Theo luật của phiếu này: v11 104/120 (86,7%), v12 36/50 (72%), v13 7/10. Với 72%, số lần gọi mỗi chuyến tăng từ khoảng 1,58 lên 1,72, tức tiền AI tăng khoảng 9%. Tổng thời gian AI p95 mỗi lượt: v11 7,5 giây, v12 7,1 giây.
- **Mốc v11 có chỗ thiếu.** 41/120 lượt v11 cần gọi lần hai theo luật mới nhưng không có đầu ra lưu, nên dùng lần đầu.
- **Chưa đo với tuyến thật.** Chặng dài hơn 15 phút có thể làm rớt thêm địa điểm. EVAL-01 trên staging sau merge kiểm phần này.

Không đạt thì không merge, ghi kết quả vào phiếu và bàn lại.

### Kết quả đo đủ v13, 28/12/2026: không đạt, không merge

Lượt `20261228-052243-v13`, 30 tình huống × 2 lần, 98 lần gọi, không lỗi mạng.

| Lịch cuối cùng, bù danh mục tắt | Ngưỡng | v11 | v13, đủ 60 lượt | |
|---|---|---|---|---|
| Đủ ba nhịp, trên lượt đủ dữ liệu | ≥ 90% | 101/116 (87,1%) | 52/58 (89,7%) | không đạt, thiếu 1 lượt |
| Cặp dùng lại quá nửa | ≤ 25% | 198/305 (64,9%) | 46/160 (28,8%) | **không đạt** |
| Phương án có địa điểm lặp | ≤ 5% | 23/338 (6,8%) | 10/173 (5,8%) | **không đạt** |
| Ngày vượt trần của nhịp | 0 | 0/1214 | 0/637 | đạt |

| Câu trả lời thô | Yêu cầu | v11 | v13 | |
|---|---|---|---|---|
| `well_formed`, `ids_valid` | ≥ 98%; tối đa 1 lần trượt | 189/189 | 98/98 | đạt |
| `right_place` | Không kém v11 quá 5 điểm | 189/189 (100%) | 92/98 (93,9%) | **không đạt** (−6,1) |
| `no_empty_day` | Không kém v11 quá 5 điểm | 100% | 98/98 (100%) | đạt |
| Độ trễ p95 một lần gọi | Không cao hơn v11 quá 10% | 4,1 giây | 4,1 giây | đạt |
| `pace_ok`, lần gọi một | chỉ ghi | 0/116 | 26/58 (44,8%) | |
| `no_repeat` · `extra_ok` · `options_differ` | chỉ ghi | 78,3% · 42,9% · 10,9% | 79,6% · 40,8% · 43,6% | |
| Lượt gọi AI lần hai | chỉ ghi | 104/120 (86,7%) | 38/60 (63,3%) | |

Khi **bật** bù danh mục: đủ ba nhịp 56/58 (96,6%, đạt), cặp dùng lại quá nửa 43/164 (26,2%, cần ≤ 25%), phương án lặp 5/177 (2,8%, cần ≤ 2%), vượt trần 0. Cũng chưa đạt.

- **Lần gọi hai ít sửa được lặp giữa các phương án.** 25 lượt có cặp dùng lại quá nửa; ở 20 lượt, cả hai lần AI trả về đều có cặp như vậy. 10 lượt có cả ba cặp trùng, chiếm 30 trong 46 cặp.
- **Chuyến từ 5 ngày kéo kết quả xuống.** Chuyến 1–4 ngày: đủ ba nhịp 43/46, cặp trùng 28/132 (21%), không phương án nào lặp. Chuyến từ 5 ngày: 9/12, 18/28 (64%), 10/38. Cách chia này làm sau khi thấy số, nên chỉ để tìm nguyên nhân, không dùng để kết luận đạt.
- **Địa điểm lặp** nằm ở `EV06-23` (Hà Nội 14 ngày), `EV06-28` (Vũng Tàu 5 ngày), `EV06-18` lần 1 (TP.HCM, Đà Lạt).
- **`right_place`:** 5 trong 6 lần trượt ở lần gọi hai, chủ yếu đặt địa điểm của điểm đến này vào ngày của điểm đến kia; có lần chọn cả khách sạn, quán cà phê.
- **`pace_ok`:** phương án 2 vượt số nơi ở 31 trong 32 lần gọi một bị trượt.

Hướng xử lý tiếp: TASK-144, để code thay địa điểm trùng. Bình chọn, Sang duyệt theo đề xuất, Bình báo lại 28/12/2026. Kết quả sau khi làm: TASK-144 §10.

<details><summary>Điều kiện cũ (27/12/2026), đã thay</summary>

| Chỉ số | Yêu cầu với bản prompt mới |
|---|---|
| `well_formed` | ≥ 98% |
| `ids_valid` | Tối đa 1 lần gọi trượt |
| `pace_ok` | ≥ 80% lần gọi một |
| `options_differ` | Cao hơn v11 chấm theo cách mới |
| `right_place`, `no_retained`, `no_repeat`, `no_empty_day`, `extra_ok` | Không kém v11 quá 5 điểm phần trăm; kém hơn thì chạy thêm một lượt mỗi bản, gộp lại rồi kết luận |
| Độ trễ p95 | Không cao hơn v11 quá 10% |

v12 (50 lượt): `pace_ok` 11/49 (22,4%), `no_repeat` 61,2% so với 78,3% của v11, `extra_ok` 36,5% so với 42,9% ⇒ không đạt. v13 mới thử 10 lượt: `pace_ok` 3/10.

</details>

**Test có sẵn đổi nghĩa, cần Sang duyệt cùng phiếu (hard rule #3):** `OptionDiversityTest` (ngưỡng 3 địa điểm và 2 × ngày + 2), các case so độ giống ở `PlanPipelineDiversityTest`, `PlanPipelineGapTest`, `PlanPipelineRepeatTest`, `PlanPipelineCatalogTest`, eval `evalDiversity_…`, `GapFillerDayEndTest.tooSimilarToOtherOption_notInserted`, và mọi chỗ kiểm chuỗi version `v11`. PR liệt kê từng dòng trước và sau.

`tooSimilarToOtherOption_notInserted`: phương án {1}, phương án kia {2, 3}, chèn nơi 3. Ngưỡng cũ (khác nhau từ 3 địa điểm) không cho chèn. Theo FR-T139-3, sau khi chèn hai phương án chung 1 trong 2 địa điểm, không quá nửa, nên được chèn. `GapFillerTest.ac6_wouldMakePairTooSimilar_skipped` giữ nguyên kết quả khi đủ địa điểm.

**Map TEST_PLAN:** SP-01 · Eval tất định

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ (a). Điều kiện merge.** **Sang duyệt, Bình báo lại 28/12/2026**. Đề xuất ngày 28/12/2026, thay câu hỏi cũ về ngưỡng 80%.
  - (a) **Chấm lịch cuối cùng** theo bảng đề xuất ở §10, `pace_ok` thô chỉ ghi lại. Đo đủ v13 một lượt, khoảng 100 lần gọi Gemini, tối đa 120.
  - (b) **Giữ `pace_ok` ≥ 80%** và làm thêm một vòng prompt. Tốn thêm khoảng 20 lần gọi để thử, rồi tối đa 120 lần để đo đủ. Lỗi còn lại chủ yếu là phương án 2 chép số nơi của phương án 1. Ưu điểm: không đổi điều kiện giữa chừng, AI đúng hơn thì ít phải cắt và ít gọi lần hai. Rủi ro: hai bản prompt mới đạt 22% và 30%, còn xa 80%, có thể tốn tiền mà vẫn trượt.
  - (c) **Dừng phần prompt, giữ v11** với code của TASK-138 và luật dùng lại ở phiếu này. Không tốn tiền đo, nhưng gần hai phần ba số cặp phương án vẫn giống nhau quá nửa và gọi lần hai nhiều nhất (86,7%).
  - **Đề xuất (a).** Người dùng nhận lịch sau khi code sửa, và điều kiện này vẫn có thể đánh trượt v13.
- **Q2 — ✅ (a). Chấm ở cấu hình nào.** **Sang duyệt, Bình báo lại 28/12/2026**. (a) Chặn merge theo bù tắt, là mặc định hiện nay; bật là việc riêng theo TASK-105 §10. (b) Chặn theo bù bật, và chỉ merge cùng lúc với bật mặc định: lịch đủ ba nhịp hơn, nhưng phải chờ EVAL-01 trên staging trước. **Đề xuất (a).**
- **A1 —** Dùng lại tối đa một nửa: phương án thưa vẫn giữ được điểm nổi bật nhất của nơi đến, mà không phải bản rút gọn của phương án dày.
- **A2 —** Cần nhiều địa điểm khác nhau hơn nên lượt gọi tuyến có thể tăng ở `packed` và giảm ở `relaxed`. Trần Vietmap 450 lượt mỗi ngày: chạy EVAL-01 theo nhóm như TASK-105 §10.
- **A3 —** Kiểm số dư Gemini trước khi chạy EVAL-06.
- **A4 — ⏳ chờ Sang duyệt. Vượt trần 24 file của `/task-review` mục L.** §12 có 27 file: 6 file mã, 3 file `prompts/`, 15 file test và công cụ chấm trong `src/test`, 3 file `evals/`. Bản Sang duyệt đầu tiên có 24; ba file thêm (`plan-options.v12.md` để so, `PlanOutcomeScorer`, `PlanOutcomeScorerTest`) phục vụ điều kiện merge mới ở §10. Đề xuất giữ một phiếu: mã đã viết xong và merge cùng TASK-144 trong một PR; tách nữa chỉ đổi giấy tờ. Không đồng ý thì chuyển hai file `PlanOutcomeScorer*` và `compare.mjs`, vốn đã có trong §12 của TASK-144, sang hẳn phiếu đó: còn 24.

## 12. Files to Create/Modify
- `prompts/plan-options.v13.md` — tạo mới (commit riêng `spec(prompt)`)
- `prompts/plan-options.v12.md` — tạo mới, chỉ dùng để đo và so
- `prompts/README.md` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — sửa (`targetPlaces`)
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/OptionDiversity.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/RepeatedPlaces.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/OptionDiversityTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java` — sửa (thêm điều kiện đủ địa điểm; giữ expected)
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerDayEndTest.java` — sửa (thêm điều kiện đủ địa điểm; 1 case đổi nghĩa, §10)
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/MockPlannerModelTest.java` — sửa (dựng `Day` có `targetPlaces`)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiversityTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineGapTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineRepeatTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineCatalogTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlannerOutputScorer.java` — sửa (`pace_ok`, `options_differ`)
- `src/test/java/com/aitravelplanner/planner/application/PlannerOutputScorerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlannerModelLiveEval.java` — sửa (ghi thêm lịch cuối cùng, bù tắt và bật)
- `src/test/java/com/aitravelplanner/planner/application/PlanOutcomeScorer.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanOutcomeScorerTest.java` — tạo mới
- `evals/eval-06/compare.mjs` — sửa (thêm bảng lịch cuối cùng)
- `evals/fixtures/planner/eval-pace-reuse.json` — tạo mới
- `evals/README.md` — sửa

`docs/specs/PRD.md` (AC-BE-22.8, 22.9, AC-AI-02.7) và `../afp-ecosystem/api-contracts/itinerary-api.md` §3.11: đã sửa trong PR spec này.
