# TASK-040: Sắp lại thứ tự địa điểm trong buổi để giảm đi lại
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-039-day-order (2/2) — TASK-039 (1/2) xếp giờ theo buổi · TASK-040 sắp lại thứ tự trong buổi (phiếu này)
**Dependencies**: TASK-039 (blocks) — cần buổi của từng địa điểm trong `DaySelection`; cùng sửa `PlanPipeline.java`
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-040` (11/12/2026): đụng TASK-039 ở `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md`; các task khác cùng file đã merge. Làm sau khi TASK-039 merge.

> Viết 11/12/2026, Bình duyệt 11/12/2026 (rule 01 #1, gate new-spec). Phiếu này **đổi mô tả FR-BE-23** ("theo thứ tự của buổi" ⇒ "theo buổi, thứ tự trong buổi do code sắp") nên PR spec phải sửa PRD cùng lượt.

## 1. Mục đích & Phạm vi
Hiện nay bộ xếp giờ giữ nguyên thứ tự AI trả. AI không biết toạ độ, nên thứ tự đi trong ngày dễ bị vòng vèo: đi xa rồi quay lại gần chỗ cũ. Phiếu này thêm một hàm thuần sắp lại các địa điểm **trong cùng một buổi** theo khoảng cách, trước khi xếp giờ. AI vẫn quyết chọn địa điểm nào và buổi nào; code quyết thứ tự đi.

**In-scope:**
- Hàm thuần `DayOrderOptimizer` sắp thứ tự trong buổi bằng khoảng cách đường chim bay (haversine) từ toạ độ đã có trong dữ liệu địa điểm.
- Chỉ nhận thứ tự mới khi nó không làm rơi thêm địa điểm so với thứ tự AI.

**Out-of-scope:**
- Gửi toạ độ cho Gemini (đổi prompt): phiếu riêng (mục 3 của đề xuất).
- Đổi địa điểm giữa các buổi hoặc giữa các ngày.
- Gọi thêm Vietmap/Valhalla để so thứ tự: không gọi (giới hạn `VIETMAP_DAILY_LIMIT` 450 lượt/ngày).
- Sắp hoạt động giữ lại (TASK-023): giữ nguyên.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07, FL-09 | |
| BRD | FR-ATP-20 · FR-ATP-21 | |
| PRD hệ | FR-BE-22 · FR-BE-23 | **Sửa mô tả FR-BE-23**, thêm AC-BE-23.9 (xem §9) |
| NFR | NFR-AI-04 · NFR-ATP-11 (< 60s) | |
| ADR | ADR-E05 (tuyến) | Không gọi thêm dịch vụ tuyến; không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.7 | Không đổi contract |
| Rule | `03-structure.md` luật lớp 2 (hàm thuần), 3 · `07-ai-project.md` (AI đề xuất, code quyết) | |
| Chain | TASK-039 (1/2) · TASK-040 (2/2) | |

## 3. Yêu cầu chức năng
- **FR-T040-1 — Hàm sắp thứ tự.** `planner/domain/DayOrderOptimizer` (hàm thuần, không I/O): nhận danh sách địa điểm của một buổi theo thứ tự AI, toạ độ theo id, và điểm xuất phát (địa điểm cuối của buổi trước trong ngày; buổi đầu ngày thì là địa điểm đầu tiên AI chọn, giữ ở vị trí đầu). Tiêu chí: tổng quãng đường haversine nhỏ nhất, tính từ điểm xuất phát. Buổi có **≤ 5 địa điểm** ⇒ duyệt hết hoán vị (≤ 120), liệt kê theo thứ tự AI, bằng nhau ⇒ chọn hoán vị gặp trước (thứ tự AI thắng khi hoà). Buổi có **nhiều hơn 5** ⇒ láng giềng gần nhất: từ điểm hiện tại, đi tới địa điểm chưa thăm gần nhất; khoảng cách bằng nhau ⇒ giữ thứ tự AI (Bình chốt 11/12/2026, §11 Q1).
- **FR-T040-2 — Thiếu toạ độ.** Buổi có ít nhất một địa điểm thiếu toạ độ ⇒ giữ nguyên thứ tự AI của buổi đó. Buổi có ≤ 2 địa điểm và không có điểm xuất phát từ buổi trước ⇒ giữ nguyên.
- **FR-T040-3 — Không làm tệ hơn.** Trong `PlanPipeline`, với mỗi phương án: xếp thử cả thứ tự AI và thứ tự mới bằng `LegTimes.UNKNOWN` (chỉ khoảng đệm, không gọi tuyến). Nhận thứ tự mới khi số hoạt động có giờ **không ít hơn** thứ tự AI và tổng quãng đường haversine trong ngày **ngắn hơn**; ngược lại giữ thứ tự AI. Sau đó xếp giờ thật một lần với `LegTimes` từ `JobRoutes` như hiện tại.
- **FR-T040-4 — Số lần gọi tuyến.** Số lần gọi `RouteService.route` mỗi job không tăng so với trước phiếu (mỗi cặp liền nhau của thứ tự cuối cùng, có nhớ theo cặp).
- **FR-T040-5 — Bản ghi chạy AI.** Ghi số ngày được sắp lại vào bản ghi chạy (`GenerationRunLog`, TASK-037) nếu cột hiện có cho phép; không có chỗ ⇒ chỉ log `info` số ngày sắp lại, không log toạ độ (rule 04: không log vị trí người dùng; toạ độ địa điểm không phải vị trí người dùng nhưng vẫn không cần log).

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App thấy thứ tự hoạt động trong ngày khác đi; shape response không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response hay đầu ra AI.

## 5b. Data model & Migration
n/a — không chạm lưu trữ (FR-T040-5 chỉ ghi vào bản ghi chạy nếu không cần cột mới; cần cột mới ⇒ bỏ, chỉ log).

## 6. Quy tắc nghiệp vụ & Biên
- Không đổi buổi của địa điểm (TASK-039) và không đổi ngày.
- Tất định (AC-BE-22.7): láng giềng gần nhất với hoà giữ thứ tự AI ⇒ cùng đầu vào cho cùng thứ tự.
- Haversine chỉ dùng để **so thứ tự**, không hiện cho người dùng và không dùng làm thời gian chặng (không đoán dữ liệu thiếu, rule 04).
- Ngày liên tỉnh: điểm xuất phát buổi đầu vẫn là địa điểm đầu AI chọn (chưa có toạ độ nơi ở; nơi ở chọn sau).
- Phương án trùng sau khi sắp (BRULE-ATP-10): bước so trùng `scheduleKey` hiện có chạy sau khi sắp, nên hai phương án AI khác thứ tự có thể trùng nhau và bị gộp. Chấp nhận.

## 7. Xử lý lỗi
Không thêm mã lỗi. Hàm sắp không ném lỗi nghiệp vụ; đầu vào sai (id không có trong danh sách) ⇒ `IllegalArgumentException` (lỗi lập trình).

## 8. NFR liên quan
- NFR-ATP-11: thêm một lần xếp thử mỗi phương án với `LegTimes.UNKNOWN`, tính toán thuần, ≤ vài ms. Không thêm gọi mạng.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Coverage ≥ 85% cho `DayOrderOptimizer` (thuộc nhóm bộ xếp giờ, DECISIONS 25/10).

## 9. Acceptance Criteria (EARS)
- **AC-T040-1** — WHEN một buổi có bốn địa điểm A, B, C, D theo thứ tự AI và đi A→C→B→D ngắn hơn A→B→C→D theo haversine, THE SYSTEM SHALL xếp giờ theo A→C→B→D.
- **AC-T040-2** — WHEN thứ tự mới làm một địa điểm không vừa giờ mở cửa mà thứ tự AI xếp được, THE SYSTEM SHALL giữ thứ tự AI.
- **AC-T040-3** — WHEN một địa điểm trong buổi thiếu toạ độ, THE SYSTEM SHALL giữ thứ tự AI của buổi đó.
- **AC-T040-4** — WHEN sắp lại, THE SYSTEM SHALL không chuyển địa điểm sang buổi khác hoặc ngày khác.
- **AC-T040-5** — WHEN chạy cùng đầu vào và cùng đầu ra AI hai lần, THE SYSTEM SHALL trả cùng thứ tự và cùng giờ.
- Thêm vào PRD: **AC-BE-23.9** — Given các địa điểm AI chọn trong một buổi có đủ toạ độ Then thứ tự đi trong buổi do code sắp theo khoảng cách, không làm giảm số hoạt động có giờ so với thứ tự AI.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-1 | Unit `DayOrderOptimizerTest` | 4 điểm trên một đường thẳng, AI trả xen kẽ (0 km, 3 km, 1 km, 2 km) | Thứ tự 0, 1, 2, 3 km |
| TC-2 | Unit | Hai thứ tự cho cùng tổng quãng đường (hai điểm đối xứng qua điểm xuất phát) | Giữ thứ tự AI giữa hai điểm đó |
| TC-3 | Unit | Một điểm thiếu toạ độ | Trả nguyên thứ tự AI |
| TC-4 | Unit | Buổi chiều, xuất phát từ địa điểm cuối buổi sáng | Thứ tự buổi chiều có tổng quãng đường từ địa điểm cuối buổi sáng ngắn nhất; điểm xuất phát không nằm trong kết quả |
| TC-4b | Unit | Buổi 4 điểm S (xuất phát, thứ tự AI đầu), A cách S 1 đơn vị về phía đông, B 1,5 về phía tây, C 3 về phía đông; AI trả S, A, C, B | Láng giềng gần nhất cho S, A, C, B (7,5 đơn vị); hoán vị cho S, B, A, C (6 đơn vị) ⇒ kỳ vọng S, B, A, C |
| TC-4c | Unit | Buổi 7 điểm (> 5) trên một đường thẳng, AI trả xen kẽ | Láng giềng gần nhất từ điểm đầu AI chọn |
| TC-5 | Pipeline `PlanPipelineOrderTest` | Thứ tự mới làm một điểm đóng cửa 11:00 bị rơi | Phương án giữ thứ tự AI |
| TC-6 | Pipeline | Đếm lời gọi `RouteService` (mock) trước và sau phiếu với cùng đầu vào | Không tăng |
| EVAL | Eval tất định (rule 07) | Fixture mới `evals/fixtures/planner/eval-order.json`: 1 ngày Đà Nẵng, AI trả 4 điểm buổi sáng theo thứ tự vòng vèo (toạ độ từ `MockPlaceSource`) | EVAL-02 đạt; tổng haversine của ngày nhỏ hơn thứ tự AI. Viết và FAIL trước khi sửa code |

TEST_PLAN: Unit "Bộ xếp giờ" · gần SP-02.

## 11. Giả định & Câu hỏi mở
- **Q1 — Đã chốt 11/12/2026 (Bình): hoán vị khi ≤ 5 điểm, láng giềng gần nhất khi nhiều hơn.** Câu hỏi gốc: Láng giềng gần nhất là cách đơn giản, không tối ưu toàn cục. Với ≤ 4 địa điểm mỗi buổi (prompt v5 quy tắc 7: 2–4 địa điểm mỗi ngày), có thể duyệt hết hoán vị (≤ 24) thay thế. Đề xuất: duyệt hết hoán vị khi ≤ 5 điểm, láng giềng gần nhất khi nhiều hơn. Bình chốt.
- **A1** — `MockPlaceSource` đã có toạ độ, nhưng sinh bằng độ lệch đều quanh tâm điểm đến (dòng 78), nên các điểm nằm trên một đường chéo. Fixture eval dùng được cho TC-1; nếu cần bố cục khác thì dựng `Place` riêng trong test, không sửa `MockPlaceSource`.
- **A2** — Test pipeline hiện có có thể đổi thứ tự hoạt động nếu dữ liệu mock có toạ độ. Theo hard rule #3, người làm **liệt kê test đỏ và dừng hỏi Bình** (Type B), không tự sửa expected.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/planner/domain/DayOrderOptimizer.java — tạo mới
- src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java — sửa
- evals/fixtures/planner/eval-order.json — tạo mới
- evals/README.md — sửa
- src/test/java/com/aitravelplanner/planner/domain/DayOrderOptimizerTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineOrderTest.java — tạo mới
- src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java — sửa (thêm case fixture mới, không sửa case cũ)
- docs/progress/journal/2026-12-11-task-040.md — tạo mới
