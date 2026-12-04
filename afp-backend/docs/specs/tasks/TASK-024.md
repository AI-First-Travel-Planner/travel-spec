# TASK-024: Tạo lại lịch trình, AI biết hoạt động giữ lại
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-023-regenerate (2/2) — TASK-023 (1/2) phần tất định · TASK-024 phần AI (phiếu này)
**Dependencies**: TASK-023 (blocks, PR backend #40 chưa merge) — `RetainedActivity`, `PlanningInput.retained`, chia ngày theo hoạt động giữ lại, lọc `DUPLICATE_RETAINED`; phiếu này cắt nhánh sau khi #40 merge · TASK-018 (file, đã xong) — `GeminiPlannerModel`, prompt v3, `GeminiPlannerModelTest` · TASK-011 (file, đã xong) — `PlannerModel`, `MockPlannerModel`, `PlanPipelineEvalTest`
**Parallel**: no — đã kiểm bằng task-collision.sh 05/12/2026 với nhóm "Hoàn thiện": trùng TASK-023 ở `PlanPipeline.java`, `PlanPipelineTest.java`, `PlanPipelineEvalTest.java`, `PipelineFixtures.java`. Cùng chain, chạy sau TASK-023 (blocks); không trùng task nào khác.

> Viết 05/12/2026, theo chain CH-023 Bình chốt cùng ngày (TASK-023 banner). Prompt mới dựa trên v3, không dựa trên v4: v4 chỉ là vết thử (Bình chốt 02/12/2026, TASK-018 §11).

## 1. Mục đích & Phạm vi
Ở TASK-023, AI chưa biết người dùng đã ghim hoặc sửa tay những hoạt động nào. AI có thể chọn lại đúng địa điểm đó (máy chủ phải loại), hoặc chọn kín ngày khiến không còn khoảng trống (địa điểm bị loại vì không vừa). Kết quả là phương án tạo lại có ít địa điểm mới. Phiếu này gửi cho AI danh sách hoạt động giữ lại kèm giờ đã chiếm, để AI chọn địa điểm khác và vừa khoảng trống còn lại.

**In-scope:**
- `PlannerRequest` thêm `retained`: ngày (theo cách chia ngày mới), địa điểm, giờ bắt đầu, giờ kết thúc của từng hoạt động giữ lại. Job `initial` gửi mảng rỗng.
- Prompt `plan-options.v5.md` dựa trên v3: giải nghĩa `retained`, không chọn lại địa điểm giữ lại, chọn vừa khoảng trống, đếm hoạt động giữ lại vào số địa điểm mỗi ngày. Schema đầu ra không đổi.
- `GeminiPlannerModel` dùng v5.
- `MockPlannerModel` bỏ địa điểm giữ lại khỏi danh sách chọn và chọn ít hơn ở ngày đã có hoạt động giữ lại.
- Eval tất định (CI) và lượt gọi Gemini thật chạy tay, ghi số vào journal.

**Out-of-scope:**
- Mọi bước sau AI (chia ngày, xếp giờ, kiểm hợp lệ, lọc trùng, chi phí, xếp hạng): giữ nguyên như TASK-023. Máy chủ vẫn lọc `DUPLICATE_RETAINED` vì AI có thể không làm theo.
- Cảnh báo chồng giờ giữa hai hoạt động giữ lại trong phương án (journal TASK-023, nit 2): để phiếu sửa tay F-GD1-28.
- Đổi mã mô hình, đa dạng phương án nhiều điểm đến (vấn đề mở của TASK-018), dự phòng OpenAI.
- Đổi contract: §3.11 đã có dòng "hoạt động cố định/sửa tay khi tạo lại" ở cột Gửi.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-30 (AC-F30.1) · F-GD1-29 (AC-F29.1) · FL-20 | Could · Hoàn thiện |
| BRD | BRULE-ATP-12, 15 · FR-ATP-33, 35 | |
| PRD hệ | FR-BE-35 (AC-BE-35.1 "phần còn lại được tạo lại") · FR-AI-02 (AC-AI-02.1 → 02.4) · FR-AI-04 (prompt có version) · NFR-AI-02 · NFR-AI-04 | |
| ADR | ADR-E03 (Gemini, `gemini-3.5-flash-lite`) · ADR-E07 (mock-first) | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.4 §3.11 (cột Gửi: "hoạt động cố định/sửa tay khi tạo lại") | Không đổi endpoint, field, mã lỗi |
| Rule | `07-ai-project.md` (AI đề xuất, code quyết; prompt có version; ≥1 eval case) · `03-structure.md` luật lớp 1, 3 | |
| Design (consumer) | Không có màn mới | |
| TEST_PLAN | (b) Unit (adapter AI, mock) · Eval tất định EVAL-02, EVAL-03 · gần SP-01, SP-02 | |
| Chain | TASK-023 (1/2) tất định — loại job, đọc hoạt động giữ lại, chia ngày, xếp giờ, kiểm, lọc trùng · TASK-024 (2/2) AI — phiếu này | Phiếu này chạy sau TASK-023 (blocks) |

## 3. Yêu cầu chức năng
- **FR-T024-1 — Gửi hoạt động giữ lại cho AI.** `PlannerRequest` thêm field cuối `retained`: danh sách `{dayIndex, date, placeId, startTime, endTime}`, sắp theo ngày rồi giờ bắt đầu. `dayIndex` tính theo ngày lịch trên chuyến đi hiện tại (ngày đầu = 1), khớp `days`. `PlanPipeline` điền từ `PlanningInput.retained()` sau bước chia ngày. Chuyến đi không có hoạt động giữ lại, kể cả job `initial` ⇒ `retained = []`. Không gửi cờ `pinned`, `manuallyEdited`, id hoạt động, id lịch trình hay ghi chú.
- **FR-T024-2 — Prompt v5.** File mới `prompts/plan-options.v5.md`, chép v3 rồi thêm:
  - Ý nghĩa `retained`: hoạt động người dùng đã giữ, giờ của chúng đã bị chiếm; địa điểm của chúng có trong `candidates`.
  - Không chọn `placeId` của bất kỳ hoạt động giữ lại nào, ở mọi ngày.
  - Ngày có hoạt động giữ lại: chọn địa điểm vừa phần khung giờ còn trống, xếp buổi theo khoảng trống đó. Hoạt động giữ lại tính vào số 2–4 địa điểm mỗi ngày; ngày đã kín cho phép để ba buổi rỗng.
  - Đếm địa điểm cho quy tắc 11 (độ khác nhau) không tính địa điểm giữ lại.
  - Không trả hoạt động giữ lại trong đầu ra; schema đầu ra giữ nguyên v3.
  Front-matter: `version: v5`, `model: gemini-3.5-flash-lite`, `evals: [EVAL-02, EVAL-03]`. File v3 giữ nguyên.
- **FR-T024-3 — Adapter dùng v5.** `GeminiPlannerModel.PROMPT = "plan-options.v5.md"`; dòng log ghi `prompt=v5`. Mọi hành vi khác của adapter (thời gian chờ, thử lại, kiểm schema) không đổi.
- **FR-T024-4 — Mock biết hoạt động giữ lại.** `MockPlannerModel` bỏ mọi `placeId` có trong `retained` khỏi danh sách chọn của mọi ngày. Ngày có `r` hoạt động giữ lại chọn tối đa `max(0, 3 − r)` địa điểm (thay cho 3), chia buổi như cũ. `retained = []` ⇒ đầu ra đúng như hiện nay. Kịch bản theo `budgetVnd` giữ nguyên.
- **FR-T024-5 — Eval.** Eval tất định chạy trong CI chứng minh: (a) đầu ra AI làm đúng v5 (fixture) ⇒ mọi phương án hợp lệ và còn nguyên hoạt động giữ lại; (b) với mock, không còn địa điểm nào bị loại vì `DUPLICATE_RETAINED`. Lượt gọi Gemini thật chạy tay theo §10, ghi số vào journal.

## 4. Giao diện & Trạng thái
Không có màn mới, không đổi API. App thấy phương án tạo lại có nhiều địa điểm mới hơn; màn chờ, so sánh, lỗi như TASK-023.
- **Loading / Empty / Error / Offline:** như TASK-023 §4.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, field API hay mã lỗi.

**Dữ liệu gửi AI** (nội bộ, `integrations/ai/PlannerModel`), trích theo `itinerary-api.md` §3.11 cột Gửi:

| Field | Kiểu | Nullable | Ghi chú |
|---|---|---|---|
| `destinations`, `startDate`, `endDate`, `calendarDays`, `days`, `budgetVnd`, `travelerCount`, `interests`, `usePopularPlaces`, `transportMode`, `candidates` | như TASK-011 §5.1 | như cũ | Không đổi |
| `retained` | mảng `Retained` | không (rỗng khi không có) | Mới. "Hoạt động cố định/sửa tay khi tạo lại" |
| `retained[].dayIndex` | int ≥1 | không | Theo cách chia ngày mới, khớp `days[].dayIndex` |
| `retained[].date` | `YYYY-MM-DD` | không | Ngày lịch |
| `retained[].placeId` | UUID | không | Có trong `candidates` (TASK-023 đã đảm bảo, nếu không thì job `failed` trước khi gọi AI) |
| `retained[].startTime`, `endTime` | `HH:mm` | không | Giờ địa phương |

**Đầu ra AI:** `PlannerResponse` (TASK-011 §5.2), không đổi.

## 5b. Data model & Migration
n/a — không chạm lưu trữ. Hoạt động giữ lại đã được TASK-023 đọc qua cổng `PlannerItineraryPort`.

## 6. Quy tắc nghiệp vụ & Biên
- AI chỉ đề xuất. Máy chủ giữ mọi kiểm của TASK-023: AI vẫn chọn địa điểm giữ lại ⇒ bị loại `DUPLICATE_RETAINED`; chọn chồng giờ ⇒ `NO_FITTING_SLOT` hoặc phương án không hợp lệ.
- Phần giờ, buổi do AI trả chỉ là thứ tự gợi ý; giờ thật do bộ xếp giờ tính (rule 07).
- Hoạt động giữ lại trên ngày không có khung giờ (`windowStart = null`) vẫn gửi; AI để ba buổi rỗng như v3.
- Khử trùng phương án, số phương án (3, mock theo `budgetVnd`) giữ như hiện nay.
- Đổi prompt ⇒ chạy lại EVAL-02, EVAL-03 (front-matter) và ghi kết quả vào journal (`prompts/README.md`).

## 7. Xử lý lỗi
Không có mã mới, không đổi hành vi lỗi. AI lỗi, chậm, sai schema xử lý như FR-AI-03 (TASK-018): `PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, `PLANNER_NO_OPTION` theo `itinerary-api.md` §4.2. Lịch trình cũ giữ nguyên (TASK-023).

## 8. NFR liên quan
- NFR-AI-02 (quyền riêng tư): `retained` chỉ có ngày, giờ, địa điểm; test soát danh sách field gửi đi.
- NFR-AI-04 (100% phương án hợp lệ sau bộ kiểm, 100% địa điểm thuộc danh sách đã cấp): giữ nhờ bộ kiểm TASK-023; eval chạy trong CI.
- NFR-ATP-11 (< 60 giây): thêm vài chục byte vào request; ghi thời gian job ở lượt gọi thật.

## 9. Acceptance Criteria (EARS)
- **AC-T024-1** — WHEN pipeline gọi AI cho job có hoạt động giữ lại THE SYSTEM SHALL gửi `retained` gồm đúng `dayIndex`, `date`, `placeId`, `startTime`, `endTime` của từng hoạt động, `dayIndex` theo cách chia ngày mới (FR-T024-1).
- **AC-T024-2** — WHEN job không có hoạt động giữ lại THE SYSTEM SHALL gửi `retained = []` và mọi field khác như trước (FR-T024-1).
- **AC-T024-3** — WHEN gửi request tới Gemini THE SYSTEM SHALL chỉ gửi field cột Gửi của §3.11 và dùng prompt version v5 (FR-T024-2, 3; AC-AI-02.1).
- **AC-T024-4** — WHEN mock nhận `retained` THE SYSTEM SHALL không chọn địa điểm giữ lại và chọn tối đa `3 − r` địa điểm ở ngày có `r` hoạt động giữ lại (FR-T024-4).
- **AC-T024-5** — WHEN đầu ra AI tuân thủ v5 cho một chuyến tạo lại THE SYSTEM SHALL trả mọi phương án hợp lệ, chứa nguyên hoạt động giữ lại, không có địa điểm bị loại vì trùng (FR-T024-5; AC-BE-35.1).

## 10. Test Cases
**Unit — `PlanPipelineTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | Chuyến 3 ngày, hoạt động giữ lại ngày 2 lúc 10:00–11:00 (DN02 01) và ngày 3 lúc 09:00–10:30 (DN02 04), model ghi lại request | `retained` có 2 phần tử, `dayIndex` 2 và 3, đúng ngày, địa điểm, giờ, theo thứ tự ngày | T024-1 |
| TC-2 | Đổi thứ tự điểm đến làm ngày của hoạt động giữ lại đổi điểm đến (như TASK-023 TC-19) | `dayIndex` theo ngày lịch trên chuyến đi hiện tại, `days[dayIndex].destinationId` là điểm đến của địa điểm | T024-1 |
| TC-3 | Không có hoạt động giữ lại | `retained = []`, các field khác như trước | T024-2 |

**Unit — `GeminiPlannerModelTest`** (máy chủ HTTP giả):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-4 | Bộ field dữ liệu gửi đi | Đúng 12 field: 11 field cũ + `retained`; phần tử `retained` chỉ có `dayIndex`, `date`, `placeId`, `startTime`, `endTime` | T024-3 |
| TC-5 | Dòng log khi gọi thành công | Có `prompt=v5`, không có tên địa điểm, giờ hoạt động giữ lại | T024-3 |
| TC-6 | Đọc file prompt | `version = v5`, model `gemini-3.5-flash-lite`, chỉ dẫn có nhắc `retained` | T024-3 |

TC-4, TC-5, TC-6 thay kỳ vọng hiện có của TASK-018 (11 field, `prompt=v3`, `version = v3`) theo phiếu này. Đây là đổi spec có phiếu, viết test đỏ trước, không phải sửa giá trị cho test xanh.

**Unit — `MockPlannerModelTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-7 | Ngày 1 có 1 hoạt động giữ lại tại DN02 01 | Mọi phương án: ngày 1 có 2 địa điểm, không có DN02 01; ngày khác cũng không có DN02 01 | T024-4 |
| TC-8 | Ngày có 3 hoạt động giữ lại | Ngày đó ba buổi rỗng | T024-4 |
| TC-9 | `retained = []` | Đầu ra giống hệt hiện nay (so với kết quả trước khi đổi) | T024-4 |

**Eval tất định — `PlanPipelineEvalTest`** (rule 07; chạy trong CI; viết trước, phải đỏ trước khi sửa mock và pipeline):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-10 | Fixture `evals/fixtures/planner/eval-regenerate.json`: chuyến 2 ngày Đà Nẵng, giữ lại DN02 01 ngày 1 09:00–09:45; AI không chọn DN02 01, chọn vừa khoảng trống | 3 phương án `valid`, mỗi phương án có hoạt động giữ lại nguyên giờ, không có lý do `DUPLICATE_RETAINED` (EVAL-02) | T024-5 |
| TC-11 | Mock model, cùng chuyến, giữ lại DN02 01 ngày 1 09:00–09:45 và DN02 04 ngày 2 14:00–15:30 | Không có lý do `DUPLICATE_RETAINED` (đỏ ở TASK-023 vì mock chọn lại địa điểm giữ lại); mọi phương án trả về chứa nguyên hai hoạt động giữ lại và ≥1 địa điểm AI chọn | T024-4, T024-5 |
| TC-12 | Các ca EVAL-02, EVAL-03 hiện có | Xanh, không đổi | — |

**Lượt gọi Gemini thật** (chạy tay, `INTEGRATION_AI = real`, địa điểm mock; không chạy trong CI), ghi vào journal:

| Ca | Số đo |
|---|---|
| Đà Nẵng 2 ngày, 2 hoạt động giữ lại | Số lượt (≥3), số phương án AI trả → số `valid`, số địa điểm bị loại `DUPLICATE_RETAINED`, `NO_FITTING_SLOT`, thời gian job |
| 2 điểm đến, 4 ngày, đổi thứ tự điểm đến, 1 hoạt động giữ lại | Như trên |

Mục tiêu: 0 địa điểm bị loại `DUPLICATE_RETAINED` trên các lượt hoàn tất. Không đạt ⇒ ghi lại, không chặn merge (bộ kiểm vẫn bảo đảm hợp lệ); sửa prompt tiếp theo Bug Type C. Gemini 503 ⇒ ghi số lượt lỗi như TASK-018.

**Map TEST_PLAN:** SP-01, SP-02 (mock; không đổi).

## 11. Giả định & Câu hỏi mở
- 🟡 **A-T024-1** — Gửi cả `dayIndex` và `date` cho mỗi hoạt động giữ lại: `dayIndex` để AI ghép với `days`, `date` để đọc được khi soát bản ghi. Cả hai đều thuộc "ngày đi" và "hoạt động cố định/sửa tay" ở §3.11.
- 🟡 **A-T024-2** — Mock chọn tối đa `3 − r` địa điểm: bám số 3 mỗi ngày hiện có của mock, không mô phỏng giờ. Đủ để eval đo việc lọc trùng; chất lượng thật đo bằng lượt gọi Gemini.
- ⏳ **CQ-IT-06** — vẫn tạm đường (a) như TASK-023; phiếu này không đổi.
- Khi TASK-023 và phiếu này merge: sửa `registry.md` dòng `POST …/plan-jobs` bỏ ghi chú "`regenerate` chưa có" (PR spec riêng).
- OQ-27 (nhà cung cấp lưu dữ liệu bao lâu) chưa chốt; phiếu này chỉ thêm dữ liệu đã có ở cột Gửi §3.11.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockPlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `prompts/plan-options.v5.md` — tạo mới
- `prompts/README.md` — sửa
- `evals/README.md` — sửa
- `evals/fixtures/planner/eval-regenerate.json` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/MockPlannerModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PipelineFixtures.java` — sửa
- `docs/progress/journal/2026-12-05-task-024-regenerate-ai.md` — tạo mới
