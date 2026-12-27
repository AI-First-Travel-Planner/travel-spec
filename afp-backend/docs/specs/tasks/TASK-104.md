# TASK-104: Lấp khoảng trống cuối ngày bằng địa điểm dự phòng AI đã đề xuất
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-042 (file: `GapFiller.java`, `PlanPipeline.java`), TASK-080 (file: `GapFiller.java`, giờ ăn tối) — đều đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-104` (25/12/2026): đụng `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md` với TASK-023, 024, 036, 037, 039 → 043, 080 và `GapFiller.java` với TASK-042, 080; các task này đều đã merge

> Viết 25/12/2026. Bình chốt Q1–Q4 ngày 25/12/2026 (§11).

> ⚠️ **Thay một phần bởi [TASK-138](TASK-138.md), [TASK-140](TASK-140.md) (27/12/2026, CR-015): ngừng chèn khi ngày đạt số nơi tối đa của nhịp đi; mục tiêu ngày hết lịch ≤ 15:00 chỉ tính Khám phá nhiều và Vừa phải. Phần còn lại vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Nhiều ngày hết lịch từ đầu giờ chiều rồi để trống tới 21:00. TASK-042 chỉ chèn địa điểm vào giữa hai hoạt động, không chèn sau hoạt động cuối, và bỏ qua ngày chỉ có 1 hoạt động.

**Số đo** (EVAL-01 lượt `20261217-1808-lan1`, prompt v9, 20 chuyến; 133 ngày có hoạt động và có khung giờ tới 21:00, đã bỏ ngày cuối bị giờ về cắt ngắn):

| Chỉ số | Giá trị |
|---|---|
| Ngày hết lịch trước hoặc đúng 13:00 | 14/133 (11%) |
| Ngày hết lịch trước hoặc đúng 15:00 | 42/133 (32%) |
| Ngày hết lịch trước 17:00 | 52/133 (39%) |

**Vì sao 42 ngày hết trước hoặc đúng 15:00:**
- Cả 42 ngày AI đều có chọn địa điểm cho buổi chiều. 15 ngày AI để trống buổi tối.
- 30 ngày bị rớt ít nhất một địa điểm AI đã chọn, tổng 43 địa điểm: 27 thiếu thời lượng tham quan, 13 đóng cửa hoặc không vừa giờ, 3 không có trong danh sách địa điểm.
- Địa điểm dự phòng hay bị trùng: 252/594 địa điểm trong `extra` (42%) đã nằm trong chính phương án đó, dù prompt v9 cấm. 64/198 ngày trùng cả 3.

**Mô phỏng** trên đúng các lịch đó (script tính lại từ dữ liệu thô; chặng ước lượng theo đường chim bay, không gọi Vietmap, không gọi AI). Áp cùng luật với §3: tối đa 2 địa điểm chèn mỗi ngày, giữ giờ ăn, giữ các phương án khác nhau.

| Cách | Hết ≤ 13:00 | Hết ≤ 15:00 | Hoạt động/ngày | Địa điểm thêm |
|---|---|---|---|---|
| Hiện tại | 11% | 32% | 3,61 | 0 |
| (a) Dùng `extra` của ngày đó | 11% | 20% | 3,91 | 53 |
| **(b) Như (a), thêm `extra` của ngày khác trong cùng phương án** | 11% | **17%** | 3,96 | 62 |
| (c) Code tự chọn trong toàn bộ dữ liệu | 8% | 12% | 4,30 | 124 |
| Chỉ hạ mức lấp giữa ngày từ 120 xuống 90 phút | 11% | 32% | 3,68 | 13 |
| (b) và hạ mức giữa ngày xuống 90 phút | 11% | 18% | 3,99 | 68 |

Đọc bảng: phiếu này giảm khoảng một nửa số ngày hết trước 15:00, nhưng **không cứu được các ngày hết trước 13:00**. Phần lớn ngày đó không còn địa điểm dự phòng dùng được. Muốn cứu phải sửa đầu vào của AI (Q4).

**In-scope:** chèn địa điểm dự phòng sau hoạt động cuối của ngày, gồm cả ngày chỉ có 1 hoạt động.

**Out-of-scope:**
- Đổi prompt, đổi schema đầu ra AI, thêm lần gọi AI (Q4).
- Khoảng trống đầu ngày; ngày không có hoạt động nào (bộ kiểm đã loại, trừ ngày được miễn ở AC-BE-24.4).
- Dời hoạt động đã xếp; đổi mốc buổi 12:00, 17:00.
- Lịch đã chọn từ trước: chỉ áp cho phương án tạo mới hoặc tạo lại.
- Bổ sung thời lượng tham quan còn thiếu (69/181 điểm tham quan, đếm trên travel-backend `209f5b1`): việc dữ liệu, làm song song được.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 · BRULE-ATP-45 | Khung giờ ngày 08:00–21:00, giờ đi, giờ về |
| PRD hệ | FR-BE-23 | Thêm AC-BE-23.11, sửa `PRD.md` trong PR spec này |
| NFR | NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 · ADR-E05 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` | Không đổi request, response, mã lỗi |
| Rule | `03-structure.md` luật lớp 2 · `07-ai-project.md` | AI đề xuất địa điểm, code quyết có chèn không và lúc mấy giờ |
| Design (consumer) | màn So sánh phương án, Lịch trình | App không phải sửa |

## 3. Yêu cầu chức năng
- **FR-T104-1 — Khi nào lấp.** Xét ngày có ít nhất 1 hoạt động, sau khi đã lấp giữa ngày (TASK-042). Lấp khi hoạt động kết thúc muộn nhất của ngày xong **trước 17:00** và còn **ít nhất 120 phút** tới cuối khung giờ của ngày.
- **FR-T104-2 — Lấy địa điểm từ đâu.** Theo thứ tự: `extra` của chính ngày đó, rồi `extra` của các ngày khác trong cùng phương án theo thứ tự ngày, chỉ lấy địa điểm cùng `destinationId` với ngày đang xét (Q1). Mỗi địa điểm vẫn qua bộ lọc hiện có của `extra`.
- **FR-T104-3 — Chèn.** Chọn địa điểm đầu tiên thoả mọi điều kiện: chưa có trong phương án; biết thời lượng; không đóng cửa ngày đó; bắt đầu sớm nhất có thể sau hoạt động cuối cộng thời gian chặng (chưa biết ⇒ đệm 15 phút); nằm trọn trong giờ mở cửa và khung giờ của ngày. Chèn xong thì xét lại FR-T104-1.
- **FR-T104-4 — Giới hạn.** Tối đa **2 địa điểm chèn mỗi ngày, tính chung** với địa điểm lấp giữa ngày (Q2).
- **FR-T104-5 — Giữ giờ ăn.** Không chèn nếu làm ngày mất 60 phút trống cuối cùng trong 11:00–14:00 hoặc trong 17:00–21:00. Dùng đúng cách tính đang có (TASK-042 FR-T042-3b, TASK-080 FR-T080-3).
- **FR-T104-6 — Giữ các phương án khác nhau.** Áp FR-T042-5 như khi lấp giữa ngày. Lấp cuối ngày làm lịch trùng hệt một phương án khác ⇒ bỏ phần lấp cuối ngày của phương án đó, giữ phần đã lấp giữa ngày.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App nhận ngày có thêm hoạt động, hình dạng response không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response hay schema đầu ra AI.

## 5b. Data model & Migration
n/a — không đổi dữ liệu lưu.

## 6. Quy tắc nghiệp vụ & Biên
- **AI đề xuất / code kiểm:** mọi địa điểm được chèn đều do AI đưa ra trong `extra` của phương án đó. Code không tự chọn địa điểm ngoài danh sách này.
- **Thứ tự chạy:** lấp giữa ngày cho mọi ngày của phương án trước, lấp cuối ngày sau. Nhờ vậy `extra` ưu tiên cho khoảng trống giữa ngày và kết quả TASK-042 không đổi.
- **Hàm riêng:** viết hàm thuần mới trong `GapFiller`, không đổi kết quả của `GapFiller.fill`. Test hiện có của `GapFillerTest` giữ nguyên expected.
- **Ngày cuối có giờ về:** khung giờ kết thúc ở giờ về. Về lúc 18:00, lịch xong 16:30 ⇒ còn 90 phút ⇒ không lấp.
- **Ngày đầu, ngày liên tỉnh:** theo khung giờ và giờ tới nơi như `GapFiller.fill` đang làm.
- **Hoạt động giữ lại khi tạo lại:** không dời, không bỏ. Tính từ hoạt động kết thúc muộn nhất, kể cả hoạt động giữ lại.
- **Mốc buổi:** địa điểm chèn không thuộc buổi nào nên không áp mốc 12:00, 17:00.
- **Chi phí và gợi ý ăn uống** tính sau khi lấp, như hiện nay. Quán ăn tối đo khoảng cách tới hoạt động cuối ngày nên có thể đổi theo.
- **Lượt gọi Vietmap:** mỗi địa điểm chèn thêm một chặng. Loại sớm bằng ước lượng trước khi gọi tuyến, như TASK-042 §6. Theo mô phỏng, một lượt EVAL-01 thêm khoảng 62 chặng; trần là 450 lượt mỗi ngày.
- **Tất định:** cùng đầu vào và cùng đầu ra AI ⇒ cùng kết quả (AC-BE-22.7).
- **Log:** Log `info` tách số địa điểm lấp giữa ngày và cuối ngày. Không log ID.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi. Không có địa điểm vừa ⇒ giữ lịch như cũ. Tuyến lỗi ⇒ đệm 15 phút như hiện nay |

## 8. NFR liên quan
- NFR-AI-03: không thêm lần gọi AI.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Coverage ≥ 85% cho hàm mới.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T104-1** — WHEN hoạt động cuối của ngày xong trước 17:00, còn từ 120 phút tới cuối khung giờ và có địa điểm dự phòng vừa, THE SYSTEM SHALL chèn địa điểm đó sau hoạt động cuối.
- [ ] **AC-T104-2** — WHEN ngày chỉ có 1 hoạt động và thoả AC-T104-1, THE SYSTEM SHALL chèn như ngày có nhiều hoạt động.
- [ ] **AC-T104-3** — WHEN `extra` của ngày không còn địa điểm dùng được, THE SYSTEM SHALL thử `extra` của các ngày khác trong cùng phương án có cùng điểm đến.
- [ ] **AC-T104-4** — WHEN ngày đã được chèn 2 địa điểm, tính cả giữa ngày, THE SYSTEM SHALL không chèn thêm.
- [ ] **AC-T104-5** — IF chèn làm ngày mất 60 phút trống cuối cùng trong 11:00–14:00 hoặc 17:00–21:00 THEN THE SYSTEM SHALL không chèn địa điểm đó.
- [ ] **AC-T104-6** — IF chèn làm một cặp phương án giống nhau hơn và còn khác nhau dưới 3 địa điểm THEN THE SYSTEM SHALL không chèn địa điểm đó.
- [ ] **AC-T104-7** — WHEN chèn địa điểm, THE SYSTEM SHALL giữ nguyên giờ của mọi hoạt động đã có.
- [ ] **AC-T104-8** — WHEN không có địa điểm dự phòng nào vừa, THE SYSTEM SHALL giữ lịch như cũ và không báo lỗi.
- Thêm vào PRD: **AC-BE-23.11** — Given hoạt động cuối của ngày xong trước 17:00, còn từ 2 giờ tới cuối khung giờ của ngày và AI có đề xuất địa điểm dự phòng vừa giờ mở cửa và chặng Then hệ thống chèn địa điểm đó sau hoạt động cuối, tối đa 2 địa điểm chèn mỗi ngày tính chung với AC-BE-23.10, không dời hoạt động khác, không làm các phương án giống nhau hơn, không làm mất 60 phút trống cuối cùng trong 11:00–14:00 và 17:00–21:00 (TASK-104).

## 10. Test Cases
Mặc định: khung giờ 08:00–21:00, mọi chặng 15 phút, địa điểm dự phòng mở 08:00–21:00.

| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `GapFillerDayEndTest` | Hoạt động cuối 14:00–15:00; dự phòng X 60' | X 15:15–16:15; hoạt động cũ giữ giờ |
| TC-02 | Unit | Hoạt động cuối xong 16:59; rồi 17:00 | 16:59: chèn X 60' lúc 17:14. 17:00: không chèn |
| TC-03 | Unit | Ngày cuối về 18:00, hoạt động cuối xong 16:01; rồi 16:00; X 60' | 16:01: không chèn (còn 119'). 16:00: chèn 16:15–17:15 |
| TC-04 | Unit | Ngày có 1 hoạt động 08:00–09:00; X 60', Y 60' | X 09:15–10:15, Y 10:30–11:30 |
| TC-05 | Unit | Ngày đã lấp 1 địa điểm giữa ngày; X, Y đều vừa | Chỉ chèn X |
| TC-06 | Unit | Các hoạt động kín 08:00–13:00; X 60', mở cả ngày | Không chèn: X bắt đầu 13:15 làm mất giờ ăn trưa |
| TC-07 | Unit | Hoạt động cuối xong 16:30; X 200', Y 60' | Không chèn X (16:45–20:05, chỉ còn 55'); chèn Y 16:45–17:45 |
| TC-08 | Unit | `extra` của ngày đều đã dùng; ngày khác cùng điểm đến có Z; ngày khác điểm đến có W | Chèn Z, không bao giờ chèn W |
| TC-09 | Unit | X đóng cửa lúc 15:30, Y thiếu thời lượng, Z hợp lệ; hoạt động cuối xong 15:00 | Chèn Z |
| TC-10 | Pipeline `PlanPipelineDayEndTest` | Chèn làm hai phương án chỉ còn khác 2 địa điểm | Không chèn |
| TC-11 | Pipeline | Tạo lại, hoạt động giữ lại 13:00–14:30 là hoạt động cuối | Hoạt động giữ lại giữ giờ và cờ; chèn sau 14:30 |
| TC-12 | Pipeline | Ngày trống cả giữa ngày và cuối ngày, chỉ có 1 địa điểm dự phòng vừa cả hai chỗ | Chèn vào giữa ngày |
| TC-13 | Pipeline | Ước lượng vừa nhưng tuyến thật dài hơn, không vừa | Thử địa điểm kế tiếp |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-day-end.json`: 2 ngày, mỗi ngày xong trước 15:00 và có `extra` vừa | Không ngày nào xong trước 15:00; 100% qua bộ kiểm. Viết và FAIL trước khi sửa code |

Test đang có ở lớp pipeline có thể đổi expected vì ngày có thêm hoạt động. Theo hard rule #3: liệt kê và dừng hỏi Bình trước khi sửa.

**Nghiệm thu sau deploy:** chạy lại EVAL-01, so bảng §1. Mục tiêu đề xuất: ngày hết trước hoặc đúng 15:00 từ 32% xuống dưới 22%; ngày trống giữa ngày và tỉ lệ cặp phương án giống nhau không tăng.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Lấy địa điểm từ đâu? Đã chốt 25/12/2026 (Bình): (b).** Câu hỏi gốc:
  - (a) Chỉ `extra` của ngày đó: ngày hết ≤ 15:00 còn 20%.
  - (b) Thêm `extra` của ngày khác trong cùng phương án: còn 17%. Vẫn là địa điểm AI đề xuất, không đổi prompt. Địa điểm có thể xa hơn vì AI chọn nó cho ngày khác.
  - (c) Code tự chọn trong toàn bộ dữ liệu: còn 12%. Trái rule 07 và quyết định Q1 của TASK-042.
  - **Đề xuất (b).**
- **Q2 — Giới hạn 2 địa điểm mỗi ngày tính chung hay riêng? Đã chốt 25/12/2026 (Bình): (a) tính chung.** Câu hỏi gốc: (a) Tính chung với giữa ngày. (b) Cuối ngày có thêm 2 suất riêng: theo cách (a) của Q1 thì tỉ lệ hết ≤ 15:00 vẫn 20%, chỉ thêm 4 địa điểm. **Đề xuất (a)**, ngày không bị quá dày.
- **Q3 — Có hạ mức lấp giữa ngày từ 120 xuống 90 phút không? Đã chốt 25/12/2026 (Bình): giữ 120 phút.** Mô phỏng thêm 13 địa điểm, không giảm số ngày hết sớm, còn dùng bớt địa điểm dự phòng của cuối ngày (17% thành 18%). Hạ mức cũng đổi quyết định Q2 của TASK-042. **Đề xuất giữ 120 phút.**
- **Q4 — Có làm tiếp phiếu sửa đầu vào AI không? Đã chốt 25/12/2026 (Bình): có, thành phiếu riêng ngay sau phiếu này.** Hai nguyên nhân gốc nằm ở đó: AI chọn địa điểm thiếu thời lượng nên bị rớt khỏi lịch, và AI đưa địa điểm dự phòng trùng. Phiếu sau có thể yêu cầu mỗi buổi chọn địa điểm có thời lượng và xử lý `extra` trùng. Phải giữ AC-BE-23.5: địa điểm thiếu thời lượng vẫn hiện ở mục chưa xếp giờ. Hiệu quả chưa đo. **Đề xuất làm thành phiếu riêng ngay sau phiếu này**, để đo được tác dụng của từng phần.
- **A1 — Mốc 17:00** lấy theo mốc buổi tối của TASK-039. Mô phỏng với mốc 15:00 cho cùng tỉ lệ hết ≤ 15:00 (17%) nhưng thêm ít địa điểm hơn (51 so với 62).
- **A2 —** Số đo từ một lượt EVAL-01 ngày 17/12, trước TASK-080 và trước dữ liệu thời lượng đợt 3. Kết quả thật có thể khác; đo lại lúc nghiệm thu.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa (thêm hàm lấp cuối ngày)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerDayEndTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDayEndTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa (thêm case)
- `evals/fixtures/planner/eval-day-end.json` — tạo mới
- `evals/README.md` — sửa

`PRD.md` (AC-BE-23.11): đã sửa trong PR spec này.
