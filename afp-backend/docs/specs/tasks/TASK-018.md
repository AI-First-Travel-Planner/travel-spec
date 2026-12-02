# TASK-018: Adapter Gemini thật cho `PlannerModel`
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-011 (file, đã xong) — `PlannerModel`, `AiIntegrationConfig`, `PlanPipeline`, schema §5.1/§5.2 · TASK-015 (data, đã xong) — job nền, ngưỡng 55 giây, lưu kết quả · ADR-E03 `Accepted` (nhà cung cấp đã chọn)
**Parallel**: no — đã kiểm bằng task-collision.sh 02/12/2026: trùng TASK-011 (`PlannerModel.java`, `AiIntegrationConfig.java`, `AiIntegrationConfigTest.java`, `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `application.yaml`), TASK-016 (`PlanPipeline.java`), TASK-008/015 (`application.yaml`). Các task này đã ship; trùng chỉ là thứ tự.

> Viết 02/12/2026, sau khi code đã có ở local theo mô tả miệng của Bình (00-authority §A; AC trong journal `2026-12-02-gemini-planner-model.md`). Phiếu ghi lại hành vi đã chốt; hiện trạng và số đo ở §11. Thay **AC-T011-14 phần "`INTEGRATION_AI = real` ⇒ không khởi động"** (viết lúc ADR-E03 chưa `Accepted`; xem bảng delta); phần "`mock` + `prod` ⇒ không khởi động" giữ nguyên.

**Delta so với TASK-011 (đã ship, đóng băng):**

| Chỗ trong TASK-011 | Bản cũ | Bản đang chạy |
|---|---|---|
| FR-T011-2, AC-T011-14, §10 `AiIntegrationConfigTest` | `INTEGRATION_AI = real` ⇒ không khởi động | `real` ⇒ Gemini; chỉ không khởi động khi thiếu khoá hoặc mã mô hình không ghim |
| FR-T011-5, AC-T011-11, §7 `PLANNER_AI_UNAVAILABLE` | Mọi lỗi `PlannerModel` được thử lại 1 lần | Chỉ lỗi mạng, quá giờ, 5xx, sai schema được thử lại 1 lần; 4xx và bị chặn an toàn thất bại ngay (AC-AI-03.1) |

## 1. Mục đích & Phạm vi
Thay bản mock bằng lời gọi AI thật khi cấu hình `INTEGRATION_AI = real`: gửi đúng `PlannerRequest` (TASK-011 §5.1) tới Gemini, nhận về `PlannerResponse` (§5.2). Mọi bước sau AI (lọc ID, xếp giờ, kiểm, chi phí, xếp hạng) không đổi.

**In-scope:**
- `GeminiPlannerModel` gọi REST `generateContent`, structured output, không thêm thư viện (ADR-E03).
- `INTEGRATION_AI = real` chọn Gemini; thiếu khoá hoặc mã mô hình không ghim ⇒ không khởi động.
- Prompt có version trong `prompts/`, bản đang dùng `plan-options.v3.md`; schema yêu cầu đúng 3 phương án.
- Phân loại lỗi thử lại được / không thử lại được; pipeline chỉ thử lại loại thứ nhất (AC-AI-03.1).
- Ghim `gemini-3.5-flash-lite` ở `application.yaml` và rule 02.

**Out-of-scope:**
- Bản ghi chạy AI `generation_run` (FR-AI-04: AC-AI-04.1 → 04.3) và phần "bản ghi lưu mã mô hình" của AC-AI-01.3 ⇒ task sau; trước khi chạy EVAL-01.
- Nhà cung cấp dự phòng OpenAI (ADR-E03: chưa dựng).
- Lần gọi sửa khi vi phạm (AC-BE-22.5) và phương án thay thế (FR-BE-25).
- Giãn cách giữa hai lần thử, ngưỡng hàng đợi job (hành vi TASK-015).
- Code tự chia địa điểm cho từng phương án — đổi hành vi spec, cần Sang quyết (§11).
- EVAL-01 (cần người chấm), đo M1–M7.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | R-01, R-06 · BRULE-ATP-10 | Lọc ID lạ, bộ kiểm và "không phương án giả" vẫn do pipeline giữ |
| PRD hệ | FR-AI-01 (AC-AI-01.1, 01.2, 01.3 phần ghim, 01.5) · FR-AI-02 (AC-AI-02.1 → 02.4) · FR-AI-03 (AC-AI-03.1, 03.2 phần 25 giây, 03.3, 03.5, 03.6) · FR-AI-04 (AC-AI-04.4, 04.5) | AC-AI-02.5 không áp dụng: schema không có câu lý do |
| NFR | NFR-AI-02 | Dữ liệu gửi đi |
| ADR | ADR-E03 (Accepted, "Nhà cung cấp đã chọn") · ADR-E07 · ADR-E02 | |
| Contract | `itinerary-api.md` §3.11 cột "Gửi" | Không đổi contract |
| Task trước | TASK-011 §5.1, §5.2 (schema vào/ra giữ nguyên) | Thay phần `real` của AC-T011-14 |
| Eval | EVAL-02, EVAL-03 | Tất định, chạy trong `./gradlew test` |
| TEST_PLAN | SP-01 | Staging vẫn mock; chạy `real` là lượt riêng |
| Design (consumer) | n/a | Không đổi màn |

## 3. Yêu cầu chức năng
- **FR-T018-1 — Chọn bản.** `INTEGRATION_AI`: `mock` (mặc định) ⇒ `MockPlannerModel` như cũ, kể cả khi có `GEMINI_API_KEY`; `real` ⇒ `GeminiPlannerModel`. `real` thiếu khoá, hoặc mã mô hình trống / kết thúc bằng `latest` ⇒ không khởi động, thông báo không chứa khoá.
- **FR-T018-2 — Lời gọi.** Một lần `POST …/v1beta/models/{mã mô hình}:generateContent`; khoá ở header `x-goog-api-key`, không ở URL. Chỉ dẫn ở `systemInstruction`; `PlannerRequest` là JSON trong phần `contents` riêng (AC-AI-02.4). Bộ lọc an toàn 4 nhóm ở mức `BLOCK_MEDIUM_AND_ABOVE` (AC-AI-03.5). Adapter không tự thử lại. Mỗi lời gọi tối đa 25 giây, tính cả lúc đọc thân phản hồi; kết nối tối đa 5 giây.
- **FR-T018-3 — Structured output.** `responseSchema` theo TASK-011 §5.2, mỗi phương án đúng `calendarDays` ngày; `options` có `minItems = maxItems = 3`. Pipeline vẫn nhận 1–3 phương án và bỏ bản trùng hệt (BRULE-ATP-10): schema chỉ yêu cầu AI, không thay quy tắc hợp lệ. Chuỗi không phải UUID ⇒ `null` ⇒ pipeline loại riêng ID đó như ID lạ (AC-BE-22.2), giữ phần còn lại.
- **FR-T018-4 — Phân loại lỗi.** Thử lại được: mạng, quá giờ, 5xx, phản hồi không phải JSON, sai schema, `finishReason` khác `STOP` (trừ nhóm bị chặn nội dung). Không thử lại: mọi 4xx (gồm 429), bị chặn nội dung (`promptFeedback.blockReason`; `finishReason` là `SAFETY`, `PROHIBITED_CONTENT`, `BLOCKLIST`, `SPII`, `RECITATION`). Pipeline gặp lỗi không thử lại được thì dừng ngay, job `failed` `PLANNER_AI_UNAVAILABLE`.
- **FR-T018-5 — Prompt.** Đọc từ `prompts/` (classpath); file phải có front-matter `version`, thiếu ⇒ không tạo được adapter. Đổi prompt = file version mới (AC-AI-04.4).
- **FR-T018-6 — Log.** Mỗi lời gọi một dòng: mã mô hình, version prompt, kết quả, độ trễ, số token. Không có khoá, yêu cầu, đầu ra AI, chữ tự do của phản hồi lỗi (AC-AI-04.5).

## 4. Giao diện & Trạng thái
n/a — không endpoint mới, không đổi màn. App vẫn đọc `PlanJob` như TASK-015.

## 5. Giao diện tích hợp & Dữ liệu
Vào `PlannerRequest`, ra `PlannerResponse`: nguyên TASK-011 §5.1, §5.2, không đổi field. Phía Gemini:

| Phần | Nội dung |
|---|---|
| Header | `x-goog-api-key` |
| `systemInstruction` | Nội dung prompt sau front-matter |
| `contents[0]` (`role = user`) | `PlannerRequest` dạng JSON |
| `safetySettings` | `HARASSMENT`, `HATE_SPEECH`, `SEXUALLY_EXPLICIT`, `DANGEROUS_CONTENT` ⇒ `BLOCK_MEDIUM_AND_ABOVE` |
| `generationConfig` | `responseMimeType = application/json`, `responseSchema` (FR-T018-3), `maxOutputTokens = 16384`, `thinkingLevel = low` |
| Đọc phản hồi | `promptFeedback.blockReason`, `candidates[0].finishReason`, ghép `parts[].text` (bỏ phần `thought`) |

Cấu hình: `app.integration.ai.mode` (`INTEGRATION_AI`) · `app.integration.ai.gemini.api-key` (`GEMINI_API_KEY`, mặc định trống, không commit giá trị) · `app.integration.ai.gemini.model`.

## 5b. Data model & Migration
n/a — không chạm lưu trữ; kết quả job lưu như TASK-015.

## 6. Quy tắc nghiệp vụ & Biên
- **AI đề xuất:** ID địa điểm theo ngày → buổi. **Code kiểm và quyết:** ID hợp lệ, giờ, hợp lệ, chi phí, xếp hạng (rule 07, AC-AI-02.3).
- **Prompt v3, về đa dạng** — đa dạng ngoài "không trùng hệt" không có trong spec, đây chỉ là chỉ dẫn cho AI, code không loại phương án vì kém đa dạng:
  - Đủ địa điểm (số địa điểm tham quan có thời lượng ≥ 2 × số ngày có khung giờ + 2): mỗi cặp phương án có ≥3 địa điểm chỉ nằm ở một trong hai.
  - Không đủ: được dùng lại địa điểm, mỗi cặp phải khác cách chia ngày hoặc thứ tự.
- Ít hơn 3 phương án hợp lệ sau bộ kiểm ⇒ trả đúng số có (AC-BE-22.3).
- Không có đường lui bằng thuật toán khi AI lỗi (AC-AI-01.5).

## 7. Xử lý lỗi
Không thêm mã lỗi; bảng TASK-011 §7 giữ nguyên.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLANNER_AI_UNAVAILABLE` | — (`PlanJob.failure`) | theo TASK-011 §7 | theo TASK-011 §7 | Lỗi thử lại được hai lần liên tiếp, hoặc một lỗi không thử lại được |

## 8. NFR liên quan
- NFR-AI-02: payload chỉ gồm TASK-011 §5.1.
- NFR-ATP-11: mỗi lời gọi ≤25 giây, hai lời gọi vẫn dưới 55 giây của job (OQ-22).
- AC-AI-04.5: log sạch.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T018-1** — WHEN `INTEGRATION_AI = mock` THE SYSTEM SHALL chạy `MockPlannerModel`, kể cả khi có `GEMINI_API_KEY`.
- [ ] **AC-T018-2** (AC-AI-01.3) — WHEN `INTEGRATION_AI = real` và thiếu khoá, hoặc mã mô hình trống / kết thúc bằng `latest` THE SYSTEM SHALL không khởi động.
- [ ] **AC-T018-3** (AC-AI-02.1, 02.4) — WHEN gọi Gemini THE SYSTEM SHALL gửi khoá chỉ ở header, chỉ dẫn ở `systemInstruction`, dữ liệu chuyến đi tách riêng và chỉ gồm field TASK-011 §5.1.
- [ ] **AC-T018-4** (AC-AI-02.2, 02.3, 03.5) — WHEN gọi Gemini THE SYSTEM SHALL gửi schema không có giờ, giá, chi phí, xếp hạng, cờ hợp lệ, `options` đúng 3, mỗi phương án đúng `calendarDays` ngày, và bật bộ lọc an toàn.
- [ ] **AC-T018-5** (AC-AI-03.2) — WHEN lời gọi quá 25 giây, dù chậm ở header hay ở thân THE SYSTEM SHALL huỷ và báo lỗi thử lại được.
- [ ] **AC-T018-6** (AC-AI-03.1) — WHEN lỗi mạng, 5xx hoặc sai schema THE SYSTEM SHALL báo lỗi thử lại được; WHEN 4xx hoặc bị chặn an toàn THE SYSTEM SHALL báo lỗi không thử lại và pipeline chỉ gọi đúng 1 lần.
- [ ] **AC-T018-7** (AC-BE-22.2, AC-AI-03.3) — WHEN một ID AI trả không phải UUID THE SYSTEM SHALL loại riêng ID đó và giữ phần còn lại của phương án.
- [ ] **AC-T018-8** (AC-AI-04.5) — WHEN lời gọi thành công hoặc lỗi THE SYSTEM SHALL không ghi khoá, yêu cầu hay đầu ra AI vào log hoặc thông điệp ngoại lệ.
- [ ] **AC-T018-9** (AC-AI-04.4) — WHEN tạo adapter THE SYSTEM SHALL đọc prompt có `version` trong front-matter; version đó có trong dòng log mỗi lời gọi.

## 10. Test Cases (≥3)
- [ ] Write test: `AiIntegrationConfigTest` — mock mặc định; mock + `prod` không khởi động; real thiếu khoá / mã mô hình trống / alias `latest` không khởi động; real có khoá ⇒ Gemini; mock bỏ qua khoá (AC-T018-1, 2).
- [ ] Write test: `GeminiPlannerModelTest` (máy chủ HTTP giả, không gọi ra ngoài) — khoá chỉ ở header, mã mô hình trong path (AC-T018-3); dữ liệu tách chỉ dẫn, chỉ field contract (AC-T018-3); schema và bộ lọc an toàn (AC-T018-4); chậm header, chậm thân (AC-T018-5); thử lại được: 5xx, quá giờ, lỗi mạng, sai schema; không thử lại: 4xx, chặn an toàn (AC-T018-6); ID hỏng (AC-T018-7); log sạch khi thành công và khi lỗi (AC-T018-8); prompt có version và version nằm trong dòng log, prompt thiếu version ⇒ lỗi (AC-T018-9); phản hồi không phải JSON, bị cắt, sai schema.
- [ ] Eval case: `PlanPipelineEvalTest` — ID hỏng bị loại, phần còn lại giữ (EVAL-03); lỗi không thử lại ⇒ gọi đúng 1 lần; các ca EVAL-02 cũ giữ nguyên.
- [ ] Test context (`TravelBackendApplicationTests`, `WebLayerTest`) ép `mock` để máy có `.env` `real` không gọi ra ngoài khi chạy test.

Không có test nào trong CI gọi Gemini thật. Lượt gọi thật chạy tay, ghi số vào journal.

**Map TEST_PLAN:** SP-01 (mock; không đổi)

## 11. Giả định & Câu hỏi mở
**Hiện trạng (local, nhánh `backend/feat/gemini-planner-model`, chưa commit):** đủ FR-T018-1 → 6; `./gradlew test` 456 test, 0 lỗi. Đủ test §10.

**Số đo lượt gọi thật** (`gemini-3.5-flash-lite`, prompt v3, địa điểm mock; chỉ tính job hoàn tất):

| Ca | Kết quả |
|---|---|
| Đà Nẵng 2 ngày, 12 điểm | 3/3 lượt: 3 → 3 hợp lệ, mỗi cặp khác 8 địa điểm |
| Đà Nẵng 2 ngày, 6 điểm | 3/3 lượt: 3 → 3 hợp lệ |
| Đà Nẵng 14 ngày | 1 lượt đạt (job 10,2 giây), 1 lượt lỗi 503 |
| 3 điểm đến, 6 ngày | 2 lượt 3 → 3 hợp lệ, nhưng cùng bộ địa điểm, chỉ khác thứ tự (trái chỉ dẫn v3) |
| 5 điểm đến, 14 ngày | 2 lượt 3 → 3 hợp lệ, job 11,1–12,1 giây |
| 3 điểm đến × 12 điểm | Chưa có số liệu: 4/4 request 503 |

**Đã chốt và câu hỏi mở:**
- **Gemini 503 UNAVAILABLE** lặp lại khi gọi thử: hai lần thử liền nhau không giãn cách ⇒ dễ lỗi cả hai. Giãn cách hoặc dự phòng OpenAI là task riêng. 429 hiện xếp vào 4xx nên không thử lại, đúng chữ AC-AI-03.1.
- **Mã mô hình (đã chốt):** Bình chốt ghim chính thức `gemini-3.5-flash-lite` 02/12/2026; `gemini-3.8-flash` gọi thử 2 job đều lỗi (503/quá 25 giây).
- **Chuyến nhiều điểm đến kém đa dạng:** prompt v4 thử không cải thiện, quay về v3. Hướng code chia sẵn địa điểm cho từng phương án là đổi hành vi spec ⇒ Sang quyết; đang hoãn.
- **File prompt v1, v2, v4 (đã chốt):** không được dùng; Bình chốt giữ làm vết thử 02/12/2026.
- **OQ-27, Q-19 (L5):** chưa đọc điều khoản gói trả phí về thời gian lưu, vùng xử lý; phải xong trước khi khai Data safety.
- **OQ-22:** 25 giây/lần gọi theo AC-AI-03.2, số chờ chốt chính thức.
- **Hàng đợi job:** 55 giây tính từ lúc giao job (TASK-015) ⇒ khi AI chậm, job xếp hàng có thể `PLANNER_TIMEOUT` trước khi chạy. Không sửa ở đây.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerPrompt.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/AiIntegrationConfig.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `prompts/README.md` — tạo mới
- `prompts/plan-options.v1.md` — tạo mới
- `prompts/plan-options.v2.md` — tạo mới
- `prompts/plan-options.v3.md` — tạo mới
- `prompts/plan-options.v4.md` — tạo mới
- `build.gradle` — sửa
- `.env.example` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `CLAUDE.md` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/ai/AiIntegrationConfigTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/TravelBackendApplicationTests.java` — sửa
- `src/test/java/com/aitravelplanner/support/WebLayerTest.java` — sửa
- `src/test/resources/prompt-without-version.md` — tạo mới
- `src/test/resources/prompt-without-front-matter.md` — tạo mới
- `docs/progress/BLOCKERS.md` — sửa
- `docs/progress/journal/2026-12-02-gemini-planner-model.md` — tạo mới
