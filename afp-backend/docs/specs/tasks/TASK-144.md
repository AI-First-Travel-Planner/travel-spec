# TASK-144: Thay địa điểm trùng giữa các phương án bằng code
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 phiên
**Chain**: CH-138-ba-nhip-di (3/4) — TASK-138 → TASK-139 → **TASK-144** → TASK-140
**Dependencies**: TASK-139 (blocks) — cần thước đo dùng lại, prompt v13 · TASK-138 (blocks) — cần nhịp đi
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-144` (28/12/2026): đụng `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md` với TASK-138, 139, 140; `GapFiller.java`, `GapFillerTest.java` với TASK-138, 139; `PlanPipelineDiversityTest.java`, `PlanPipelineRepeatTest.java`, `PlanPipelineGapTest.java`, `PlanOutcomeScorer.java`, `PlanOutcomeScorerTest.java`, `PlannerModelLiveEval.java`, `compare.mjs`, `eval-pace-reuse.json` với TASK-139; các phiếu còn lại đã đóng ⇒ làm sau TASK-139, trước TASK-140

> Viết 28/12/2026. **Bình chọn 28/12/2026. Sang duyệt theo đề xuất, Bình báo lại 28/12/2026** (Q1 → Q4). Tách khỏi TASK-139 vì phiếu đó đã có 6 FR và 27 file, quá trần 24 file mỗi phiếu. Prompt v13 chỉ được merge cùng phiếu này.

## 1. Mục đích & Phạm vi
Prompt v13 đo đủ ngày 28/12/2026 trượt sát ba ngưỡng merge (TASK-139 §10). Gọi AI lần hai ít sửa được: 20 trong 25 lượt còn cặp trùng thì cả hai lần AI đều trả về cặp trùng. Phiếu này để code thay địa điểm trùng, và thôi gọi AI lần hai vì lý do đó. Theo Q3 (a), cũng thôi gọi lần hai vì thiếu nhịp.

**In-scope:** thay địa điểm dùng chung khi cặp phương án trùng quá nửa; thay địa điểm lặp trong một phương án; điều kiện gọi AI lần hai; hai chỉ số theo dõi trong EVAL-06.

**Out-of-scope:** đổi prompt, ngưỡng merge, số nơi mỗi nhịp; bật `PLANNER_CATALOG_FILL`; thứ hạng và response (TASK-140); độ nổi tiếng của địa điểm.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14, 15 · FL-07 | |
| BRD | BRULE-ATP-10, 51 · FR-ATP-20 | Không đổi |
| PRD hệ | FR-BE-22 (AC-BE-22.8) · FR-BE-23 (AC-BE-23.13, 23.15) | Sửa trong PR spec này |
| NFR | NFR-AI-03, 04 | |
| ADR | ADR-E03 | Không đổi |
| Contract | `itinerary-api.md` §3.11 | Không đổi dữ liệu gửi đi, xem A3 |
| Rule | `07-ai-project.md` | AI đề xuất, code quyết |

## 3. Yêu cầu chức năng
- **FR-T144-1 — Thay nơi dùng chung.** Sau khi gắn nhịp, nếu đủ địa điểm (TASK-139 §6.2) và còn cặp phương án dùng lại quá nửa, thay từng nơi chung bằng một địa điểm chưa phương án nào dùng. Dừng ngay khi không còn cặp nào quá nửa, hoặc không thay được nơi nào nữa.
- **FR-T144-2 — Thay nơi lặp.** Nơi lặp trong cùng phương án được thay như AC-BE-23.13, với danh mục luôn dùng được, kể cả khi `PLANNER_CATALOG_FILL` tắt. Lần lặp còn sót sau khi gắn nhịp được thử thay thêm một lần theo §6.2. Không cần đủ địa điểm.
- **FR-T144-3 — Thay tại chỗ.** Mỗi lần thay giữ nguyên giờ của mọi hoạt động khác, số nơi, nhịp, tổng số phương án. Địa điểm thay phải thoả hết §6.2.
- **FR-T144-4 — Không thay được thì giữ nguyên.** Không có địa điểm thoả §6.2, hoặc bản thay không qua bộ kiểm ⇒ giữ bản cũ. Không báo lỗi, không bỏ phương án. **Nguồn tuyến hỏng thì dừng thay:** khi nguồn tuyến lỗi hoặc hết hạn mức trong job, bỏ lần thay đang thử và không thay thêm nơi nào ở bước này; giữ lịch đang có, gồm các lần thay đã xong. Bình chọn 28/12/2026; Sang duyệt, Bình báo lại 28/12/2026. "Nguồn tuyến lỗi" là khi đã ngừng hỏi nguồn theo FR-T030-9; chỉ một cặp lỗi thì không nhận nơi thay có chặng vừa lỗi, vẫn thử nơi khác (BUG-014, 29/12/2026).
- **FR-T144-5 — Gọi AI lần hai.** Bỏ cả hai lý do ở FR-T139-4 (thiếu nhịp, cặp dùng lại quá nửa). Vẫn gọi lại theo §6.3. Tối đa 2 lần gọi mỗi job như cũ.
- **FR-T144-6 — Hai chỉ số theo dõi.** EVAL-06 ghi thêm, không chặn: `interest_match`, tỉ lệ nơi khớp ít nhất một sở thích của chuyến (bỏ nơi giữ lại, bỏ chuyến không có sở thích); `days_end_by_15`, tỉ lệ ngày có hoạt động mà hoạt động cuối xong lúc 15:00 hoặc sớm hơn.

## 4. Giao diện & Trạng thái
n/a — không đổi giai đoạn job.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response, dữ liệu gửi AI. Log của pipeline thêm số nơi đã thay; không ghi tên hay id địa điểm.

## 5b. Data model & Migration
n/a — không đổi bảng.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Chọn nơi bị thay
Trong các nơi chung của cặp còn quá nửa, theo thứ tự: nơi gỡ được nhiều cặp hơn; nơi không khớp sở thích; ở phương án nhiều nơi hơn; ngày rồi giờ sớm hơn. Nơi đầu tiên có địa điểm thay hợp lệ thì thay, rồi tính lại các cặp.

Không bao giờ thay: hoạt động giữ lại (ghim, sửa tay); hoạt động không phải điểm tham quan.

### 6.2 Địa điểm được thay vào
Thử `extra` AI đề xuất cho ngày đó trước, rồi danh mục theo thứ tự TASK-105 FR-T105-2 (khớp sở thích, rồi gần). Lấy địa điểm đầu tiên thoả mọi điều kiện:
1. điểm tham quan cùng điểm đến với ngày, có thời lượng, mở cửa ngày đó, không trùng nơi giữ lại;
2. chưa có trong phương án này. Thay nơi chung: cũng chưa có trong phương án nào khác. Thay nơi lặp khi đủ địa điểm: không làm cặp nào thành dùng lại quá nửa;
3. nơi cũ khớp sở thích thì nơi mới cũng khớp;
4. vừa khoảng giữa hoạt động trước và sau, tính cả hai chặng; bắt đầu từ giờ cũ, không được thì sớm hơn;
5. không làm mất 60 phút trống cho bữa trưa hoặc bữa tối đang có;
6. không nằm trong gợi ý chưa xếp giờ của chính phương án này;
7. ngày không dài thêm quá 1 km theo đường chim bay, không hết sớm hơn quá 30 phút, không thêm khoảng trống từ 135 phút (2 giờ và 15 phút đi đường).

Điều kiện 1 km xét trước khi hỏi tuyến, nên địa điểm quá xa không tốn lượt hỏi.

### 6.3 Khi nào vẫn gọi AI lần hai
| Trường hợp | Gọi lại | Theo |
|---|---|---|
| Lần đầu lỗi mạng, 5xx, hoặc sai schema | Có | AC-AI-03.1, không đổi |
| Xếp thử không ra phương án nào, dù dữ liệu cho ra được | Có | A4 |
| Có phương án nhưng ít nhịp hơn dữ liệu cho phép | **Không** | Q3 (a) |
| Các phương án trùng nhau hoặc lặp địa điểm | **Không** | FR-T144-5 |
| Đã dùng 2 lần gọi, hoặc lần đầu lâu hơn 20 giây | Không | TASK-041, không đổi |

Xếp thử chạy trước bước thay và lấp. Gọi thêm vì không ra phương án nào thì dùng lần hai nếu lần đó ra phương án; không thì giữ lần đầu.

### 6.4 Biên
- Điểm đến không đủ địa điểm: không thay nơi chung, vẫn thay nơi lặp.
- Nguồn tuyến hỏng: các phương án có thể còn trùng quá nửa hoặc còn nơi lặp. Đổi lại, chặng đang có giờ thật không bị thay bằng chặng chưa xác định. Hết hạn mức trong ngày thì mọi lịch tạo sau đó, tới khi hạn mức mở lại, không được bước này thay nơi trùng, nếu lịch đó phải hỏi tuyến mới. Không cấu hình nguồn tuyến thì vẫn thay như thường.
- Cùng đầu vào và cùng đầu ra AI cho cùng kết quả. Nơi bị thay bằng nhau ở mọi tiêu chí §6.1 thì theo thứ tự phương án AI trả về; địa điểm thay bằng nhau thì theo thứ tự danh mục của TASK-105.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-AI-03: tối đa 2 lần gọi AI, job ≤ 55 giây. Chỉ hỏi tuyến cho địa điểm đã qua ước lượng chim bay.
- NFR-AI-04: EVAL-02, EVAL-03 đạt 100%. Coverage ≥ 85% cho lớp mới.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T144-1** — WHEN đủ địa điểm và một cặp dùng lại quá nửa sau khi gắn nhịp, THE SYSTEM SHALL thay nơi chung tới khi cặp không còn quá nửa hoặc hết địa điểm thay hợp lệ.
- [ ] **AC-T144-2** — WHEN thay một nơi, THE SYSTEM SHALL giữ nguyên giờ của hoạt động khác, số nơi và nhịp của phương án.
- [ ] **AC-T144-3** — IF nơi chung là hoạt động giữ lại THEN THE SYSTEM SHALL không thay.
- [ ] **AC-T144-4** — IF không địa điểm nào thoả §6.2 THEN THE SYSTEM SHALL giữ nguyên phương án và vẫn trả nó.
- [ ] **AC-T144-5** — WHEN một phương án có địa điểm lặp và danh mục còn địa điểm hợp lệ, THE SYSTEM SHALL thay lần lặp, kể cả khi `PLANNER_CATALOG_FILL` tắt.
- [ ] **AC-T144-6** — WHEN đầu ra AI đủ số nhịp có thể đạt mà các phương án trùng nhau, THE SYSTEM SHALL không gọi AI thêm.
- [ ] **AC-T144-7** — WHEN đầu ra AI có phương án nhưng ít nhịp hơn dữ liệu cho phép, THE SYSTEM SHALL không gọi AI thêm.
- [ ] **AC-T144-8** — WHEN lần gọi đầu xong trong 20 giây, đúng schema, không xếp được phương án nào mà dữ liệu cho phép ra ít nhất một nhịp, THE SYSTEM SHALL gọi AI thêm đúng một lần (§6.3).
- [ ] **AC-T144-9** — IF nguồn tuyến lỗi hoặc hết hạn mức trong bước thay THEN THE SYSTEM SHALL bỏ lần thay đang thử, không thay thêm và giữ lịch đang có.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DuplicateSwapperTest` | Hai phương án chung 2 trong 2 nơi, có địa điểm mới | Thay đúng 1 nơi, ở phương án nhiều nơi hơn |
| TC-02 | Unit | Như TC-01, không đủ địa điểm | Không đổi |
| TC-03 | Unit | Nơi chung là hoạt động giữ lại | Không đổi |
| TC-04 | Unit | Một nơi chung ở cả ba phương án, một nơi chung ở hai | Thay nơi chung ở cả ba trước |
| TC-05 | Unit | Nơi cũ khớp sở thích; ứng viên đầu không khớp, ứng viên sau khớp | Lấy ứng viên sau; chỉ có ứng viên không khớp ⇒ không đổi |
| TC-06 | Unit | Ứng viên làm ngày dài thêm hơn 1 km; hết sớm hơn 31 phút, rồi 30 phút; thêm khoảng trống dài | Không; không, có; không |
| TC-07 | Unit | Một nơi ở hai ngày của cùng phương án | Thay lần sau, giữ lần đầu; không cần đủ địa điểm |
| TC-08 | Unit `GapFillerTest` | Thay ở đầu, giữa, cuối ngày; nơi đóng cửa; không vừa giờ cũ nhưng vừa giờ sớm hơn; mất bữa trưa | Hoạt động khác giữ giờ; bỏ ứng viên; bắt đầu sớm hơn; bỏ ứng viên |
| TC-09 | Pipeline `PlanPipelineDuplicateTest` | Đầu ra 4, 3, 2, phương án thưa nằm trọn trong phương án dày, đủ địa điểm, bù danh mục tắt | 1 lần gọi; ba nhịp; không cặp nào quá nửa; số nơi giữ nguyên |
| TC-10 | Pipeline | Như TC-09, danh mục không còn nơi vừa giờ mở cửa | 1 lần gọi; giữ ba phương án |
| TC-11 | Pipeline | Có địa điểm lặp, `extra` rỗng, bù danh mục tắt | Không còn lặp |
| TC-12 | Pipeline | Lần đầu thiếu nhịp; lần đầu sai schema; lần đầu không ra phương án | 1 lần gọi; 2; 2 |
| TC-13 | Unit `PlanOutcomeScorerTest` | Nơi khớp, không khớp, giữ lại; ngày xong 15:00, 15:01, ngày rỗng | Đếm đúng `interest_match`, `days_end_by_15` |
| TC-14 | Unit `DuplicateSwapperTest` | Ứng viên làm ngày dài thêm quá 1 km | 0 lượt hỏi tuyến cho ứng viên đó |
| TC-15 | Unit | Ứng viên nằm trong gợi ý chưa xếp giờ của phương án | Bỏ, lấy ứng viên kế |
| TC-16 | Pipeline | Nguồn tuyến hết hạn mức khi đang thử nơi thay đầu tiên | Lịch như khi không có bước thay; mọi chặng còn giờ thật; đủ ba phương án |
| EVAL | Eval tất định `evalPaceReuse_…` | Fixture `eval-pace-reuse.json` với luật mới | 1 lần gọi; ba nhịp; không cặp nào quá nửa; 100% qua bộ kiểm |

**Kết quả, 28/12/2026.** Bản thử và bản code chính thức cho cùng số, chạy trên đầu ra AI đã lưu (`evalAi -Preplay`), không gọi AI. Luật ở §6.2 điều 3 và 7 được chọn trên tình huống mã lẻ rồi mới kiểm trên mã chẵn.

| Lịch cuối cùng, bù danh mục tắt | Ngưỡng | v13, chưa thay | **v13 + thay** | mã chẵn | v11 + thay |
|---|---|---|---|---|---|
| Đủ ba nhịp | ≥ 90% | 52/58 (89,7%) | **55/58 (94,8%)** | 29/30 | 101/116 (87,1%) |
| Cặp dùng lại quá nửa | ≤ 25% | 46/160 (28,8%) | **5/162 (3,1%)** | 5/82 | 25/306 (8,2%) |
| Phương án có địa điểm lặp | ≤ 5% | 10/173 (5,8%) | **4/176 (2,3%)** | 0/89 | 9/341 (2,6%) |
| Ngày vượt trần | 0 | 0 | **0** | 0 | 0 |
| `interest_match` | theo dõi | 64,9% | 65,9% | 60,7% | 71,5% |
| `days_end_by_15` | theo dõi | 72,2% | 72,4% | 70,7% | 54,7% |
| Lượt gọi AI lần hai | ghi | 38/60 | **11/60** | | 35/120 |

- Bốn ngưỡng lịch cuối cùng đạt. Khi bật bù danh mục: 96,6%, 3,0%, 2,3%; chỉ số cuối còn trượt mức 2%.
- **`right_place` chưa đạt.** Tính trên các lần gọi còn lại theo luật mới: 67/71 (94,4%), kém v11 5,6 điểm, phiếu chỉ cho kém 5. Code loại các địa điểm này trước khi xếp lịch nên người dùng không thấy, nhưng ngày đó có thể thiếu nơi. Xem Q3.

**Sau khi bỏ lần gọi hai vì thiếu nhịp (Q3 (a)), chấm lại cùng đầu ra: đạt mọi điều kiện merge đã đo.** Bù danh mục tắt: đủ ba nhịp 54/58 (93,1%), cặp dùng lại quá nửa 5/160 (3,1%), phương án lặp 4/175 (2,3%), vượt trần 0/651. Câu trả lời đầu: `right_place` 59/60 (98,3%, v11 120/120), `well_formed`, `ids_valid`, `no_empty_day` 60/60. `interest_match` 65,7%, `days_end_by_15` 71,4%. Gọi lần hai 0/60 lượt; không lượt nào ra lịch rỗng nên A4 không ảnh hưởng số đo. Khi bật bù danh mục: 96,6%, 3,0%, 2,3%; chỉ số cuối vẫn trượt mức 2%.

**Nhược điểm đã đo**
- So với v11 cùng code thay, v13 khớp sở thích thấp hơn khoảng 6 điểm, và số ngày xong lúc 15:00 hoặc sớm hơn cao hơn khoảng 18 điểm phần trăm. Xem Q2.
- Ngày có khoảng trống từ 2 giờ: 42,7% → 44,5%.
- Số lượt hỏi tuyến xe mỗi lần tạo lịch tăng từ trung bình 19 lên 25, nhiều nhất từ 44 lên 81; trước khi xét quãng đường trước (TC-14) là 29 và 114. Đo bằng tuyến giả (đường chim bay × 1,35, 30 km/h), lưu đệm trống. Trần Vietmap 450 lượt mỗi ngày khi đó đủ khoảng 18 lần tạo lịch, trước phiếu này khoảng 23; lưu đệm dùng chung làm số thật thấp hơn. Bốn ngưỡng không đổi khi dùng tuyến giả này.
- Chuyến dài thay nhiều nơi: chuyến 14 ngày thay tới hơn 60 nơi, chủ yếu là nơi lặp.

**Chưa đo**
- Tuyến đường Vietmap thật. EVAL-01 trên staging sau merge kiểm phần này.
- Chất lượng địa điểm thay: code không biết nơi nào nổi tiếng. Trong một phương án thử, biển Mỹ Khê bị thay bằng cầu Thuận Phước, vì chuyến chọn "thiên nhiên" còn Mỹ Khê chỉ gắn "biển", "chụp ảnh". Nhãn dữ liệu "biển" và "thiên nhiên" cần rà riêng.

**Test có sẵn đổi nghĩa, cần duyệt cùng phiếu (hard rule #3):** các test đang đòi gọi AI lần hai chỉ vì các phương án trùng nhau, ở `PlanPipelineDiversityTest` và `PlanPipelineEvalTest` (`evalDiversity_…`, `evalPaceReuse_…`); test đòi giữ hoặc bỏ nơi lặp khi `extra` hết và bù danh mục tắt, ở `PlanPipelineRepeatTest`; `PlanPipelineEvalTest.evalSlots_…`, đang ghi nhớ buổi của địa điểm chung cho mọi phương án. Tổng cộng 23 test, duyệt cùng phiếu (Bình báo lại 28/12/2026).

**Thêm 4 test (Sang duyệt, Bình báo lại 28/12/2026)**, tìm ra sau khi bỏ lần gọi hai vì thiếu nhịp; Bình chốt 28/12/2026 16:14, code đã sửa ở PR travel-backend 150:

| Test | Cũ | Mới |
|---|---|---|
| `PlanPipelineDiversityTest.tc8b_firstHasOneOption_…` | Lần đầu 1 phương án: gọi thêm, lấy lần hai | 1 lần gọi, trả 1 phương án |
| `PlanPipelineDiversityTest.task139_tc06_…` | Chỉ ra nhịp thưa: gọi thêm, ra ba nhịp | 1 lần gọi, trả 1 phương án nhịp thưa |
| `PlanPipelineDuplicateTest.tc12_…` | Thiếu nhịp và sai schema đều 2 lần gọi | Thiếu nhịp 1 lần; sai schema 2; lịch rỗng 2 |
| `PlanPipelineGapTest.extraNotSentAsPreviousOption` | Lần đầu ra hai phương án, gọi thêm | Lần đầu ra lịch rỗng, gọi thêm; vẫn không gửi `extra` |

Bảng trước và sau của cả 27 test ở journal của PR travel-backend 150.

**Map TEST_PLAN:** SP-01 · Eval tất định

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ Đồng ý luật thay.** **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026**. Bình chọn 28/12/2026. Danh mục được dùng để **thay** kể cả khi `PLANNER_CATALOG_FILL` tắt; cờ này vẫn chỉ điều khiển việc **lấp** chỗ trống. **Đề xuất** đồng ý.
- **Q2 — ✅ (a). Có chấp nhận v13 kém v11 ở hai chỉ số theo dõi không.** **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026**. (a) Chấp nhận, theo dõi tiếp; giờ hết lịch xử lý ở CR-016. (b) Không, giữ v11 và dùng code thay: khi đó chỉ 87,1% lượt đủ ba nhịp nếu không bật bù danh mục. **Đề xuất (a)**: đủ ba nhịp là mục tiêu của CR-015.
- **Q3 — ✅ (a). `right_place`.** **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026**. (a) Giữ ngưỡng, bỏ luôn lần gọi AI thứ hai vì thiếu nhịp: 59/60 đạt, đổi lại đủ ba nhịp còn 54/58 (93,1%). (b) Giữ lần gọi hai, và `right_place` chuyển sang chỉ ghi, vì code đã loại các địa điểm này. (c) Giữ cả hai như hiện nay: v13 chưa merge được. **Đề xuất (a)**: không phải nới ngưỡng sau khi thấy số, và bớt tiền AI.
- **Q4 — ✅ (a). Chấm lại có đủ để kết luận không.** **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026**. (a) Nhận kết quả chấm lại trên đầu ra v13 đã lưu, vì prompt không đổi. (b) Đo mới 60 lượt, khoảng 70 lần gọi Gemini, cần Bình cho thêm hạn mức. **Đề xuất (a)**, rồi chạy EVAL-01 trên staging sau merge.
- **A1 —** 1 km, 30 phút, 135 phút là hằng số trong code, đổi được mà không đổi luật.
- **A2 —** Thứ tự làm trong chuỗi: xong phiếu này mới tới TASK-140.
- **A3 —** `itinerary-api.md` §3.11 đang ghi id của lần gọi trước được gửi "khi gọi thêm vì các phương án quá giống nhau". Sau phiếu này lý do là lần đầu không ra phương án nào. Dòng 17 của `prompts/plan-options.v13.md` cũng còn lý do cũ. Dữ liệu gửi và kết quả không đổi, nên không sửa ở phiếu này. Hẹn: câu ở contract sửa trong lần bump `itinerary-api.md` kế tiếp (bản v0.14 của TASK-140 đã merge trước khi có phiếu này); câu ở prompt sửa trong bản v14, vì đổi prompt phải đo lại EVAL-06.
- **A4 —** Q3 (a) chỉ nói bỏ lần gọi hai "vì thiếu nhịp". Lần đầu không ra phương án nào thì vẫn gọi lại, như trước phiếu này: bỏ luôn thì người dùng nhận lỗi thay vì lịch. **Sang duyệt, Bình báo lại 28/12/2026.**

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DuplicateSwapper.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa (thay tại chỗ)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/routing/application/JobRoutes.java` — sửa (báo nguồn tuyến đã hỏng)
- `src/test/java/com/aitravelplanner/planner/domain/DuplicateSwapperTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDuplicateTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiversityTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineRepeatTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineGapTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanOutcomeScorer.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanOutcomeScorerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlannerModelLiveEval.java` — sửa
- `evals/eval-06/compare.mjs` — sửa
- `evals/fixtures/planner/eval-diversity.json` — sửa
- `evals/fixtures/planner/eval-pace-reuse.json` — sửa
- `evals/README.md` — sửa
