# TASK-037: Bản ghi chạy AI `generation_run`
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: không — phiếu đứng một mình
**Dependencies**: TASK-018 (adapter Gemini, ghim mô hình, prompt có version — đã merge; `generation_run` là out-of-scope của TASK-018, "task sau; trước khi chạy EVAL-01") · TASK-015 (job nền — đã merge)
**Parallel**: yes — không task nào đang mở

> Viết 10/12/2026. Bình chốt 09/12/2026 làm `generation_run` trước khi chạy nghiệm thu EVAL-01, để báo cáo AC-BE-45.6 (commit, version prompt, mã mô hình) lấy từ bản ghi máy chủ thay vì đoán từ `origin/main`.

## 1. Mục đích & Phạm vi
Mỗi lần job tạo phương án gọi AI, máy chủ lưu một bản ghi: prompt nào, mô hình nào, bản build nào, ứng viên gửi đi, đầu ra AI, ID bị loại, vi phạm, độ trễ. Bản ghi dùng để chấm EVAL-01 (FR-BE-45) và sửa lỗi Type C (rule 07).

**In-scope:**
- Bảng `generation_run` (migration V16) theo §5.
- `PlannerModel` báo mã mô hình và version prompt đang dùng.
- `PlanPipeline` gom bản ghi cho từng lần gọi AI (gồm lần thử lại); `PlanJobRunner` lưu khi job xong hoặc thất bại.
- Tự xoá bản ghi quá 30 ngày (việc định kỳ mỗi giờ).

**Out-of-scope:**
- Endpoint đọc bản ghi — không có; đội dự án đọc bằng truy vấn CSDL (không đổi contract).
- Lần gọi sửa khi vi phạm (AC-BE-22.5) — chưa có trong pipeline; khi có sẽ là thêm một `attempt`.
- Báo cáo EVAL-01 đọc bảng — script `evals/eval-01/` làm riêng.
- Ghi văn bản thô của phản hồi HTTP — xem §6.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| PRD hệ | FR-AI-04 (AC-AI-04.1 → 04.3, 04.5) · AC-AI-01.3 · FR-BE-45 (AC-BE-45.6) | |
| ADR | ADR-E03 Decision 3 · ADR-E02 Decision 1 (`@Scheduled`) | |
| Dữ liệu | `data-model.md` `generation_run` | sửa cột theo §5 |
| Contract | — | không đổi API |

## 3. Yêu cầu chức năng
- **FR-T037-1** — Mỗi lần gọi `PlannerModel.plan` trong một job (lần đầu và mỗi lần thử lại) tạo một dòng `generation_run`, `attempt` đánh số từ 1 theo thứ tự gọi.
- **FR-T037-2** — Dòng ghi: `prompt_version`, `model_id` do adapter báo; `app_commit` của bản build đang chạy; ID ứng viên đã gửi; đầu ra AI đã parse (hoặc `null` khi lỗi) kèm mã lỗi; `status`; độ trễ lần gọi.
- **FR-T037-3** — Dòng của lần gọi thành công cuối cùng ghi thêm ID bị loại kèm lý do, vi phạm của các phương án không qua bộ kiểm, và độ trễ từng bước của pipeline.
- **FR-T037-4** — Lưu khi job `succeeded` và khi job `failed` do pipeline; job bị huỷ hoặc bị xoá giữa chừng ⇒ không lưu. Lưu lỗi ⇒ ghi log cảnh báo, job vẫn kết thúc như cũ (bản ghi là phụ, không làm hỏng lượt tạo).
- **FR-T037-5** — Việc định kỳ xoá dòng có `created_at` cũ hơn 30 ngày.

## 4. Giao diện & Trạng thái
n/a — không có giao diện, không có endpoint.

## 5. Giao diện tích hợp & Dữ liệu
`generation_run` (V16):

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | UUIDv7 |
| `job_id` | uuid NOT NULL → `plan_job(id)` ON DELETE CASCADE | xoá chuyến đi ⇒ xoá job ⇒ xoá bản ghi; xoá tài khoản ⇒ xoá chuyến đi (AC-AI-04.2) |
| `attempt` | smallint NOT NULL ≥ 1 | `UNIQUE (job_id, attempt)` |
| `prompt_version` | varchar(32) NOT NULL | `version` trong front-matter của prompt đang dùng; mock ⇒ `mock` |
| `model_id` | varchar(64) NOT NULL | mã đã ghim, vd `gemini-3.5-flash-lite`; mock ⇒ `mock` |
| `app_commit` | varchar(64) NOT NULL | `RAILWAY_GIT_COMMIT_SHA` khi chạy trên Railway, không có ⇒ `unknown` |
| `candidate_place_ids` | uuid[] NOT NULL | thứ tự như đã gửi |
| `raw_output` | jsonb NULL | `PlannerResponse` đã parse; `null` khi lỗi |
| `error` | varchar(128) NULL | thông điệp lỗi của adapter (đã chuẩn hoá mã, không chứa chữ của phản hồi), vd `http 503 UNAVAILABLE` |
| `rejected` | jsonb NULL | `[{ "placeId", "reason" }]` — chỉ ở lần gọi thành công cuối |
| `violations` | jsonb NULL | `[{ "option": n, "codes": [...] }]` — phương án AI không qua bộ kiểm; chỉ ở lần gọi thành công cuối |
| `latency_ms` | jsonb NOT NULL | `{ "model": n }`; lần thành công cuối thêm `loadingPlaceData`, `validatingAndCosting`, `total` |
| `status` | varchar(16) NOT NULL | `succeeded` (AI trả đúng schema) · `failed` |
| `created_at` | timestamptz NOT NULL | chỉ mục để xoá theo hạn |

Cấu hình: `app.build.commit: ${RAILWAY_GIT_COMMIT_SHA:unknown}` · `app.planner.generation-run-retention-days: 30` · `app.planner.generation-run-cleanup-cron: "0 37 * * * *"`.

## 6. Quy tắc nghiệp vụ & Biên
- "Đầu ra thô" (AC-AI-04.1) lưu ở dạng đã parse theo schema `PlannerResponse` (TASK-011 §5.2): đủ để biết AI chọn ID nào cho ngày, buổi nào. Không lưu văn bản HTTP: phần ngoài schema không dùng được cho chấm hay sửa lỗi, và có thể chứa chữ tự do của nhà cung cấp.
- Không lưu yêu cầu gửi AI ngoài danh sách ID ứng viên: phần còn lại dựng lại được từ chuyến đi và dữ liệu địa điểm.
- Không có email, họ tên, mã danh tính IdP, mã tài khoản trong bảng (AC-AI-04.3). Liên kết tới người dùng chỉ qua `job_id → trip`.
- Không ghi prompt hay đầu ra AI vào log ứng dụng (AC-AI-04.5) — giữ như hiện có.
- Job bị huỷ khi đang gọi AI: dòng không được lưu (job có thể đã bị xoá, FK hỏng). Chấp nhận mất bản ghi của lượt bị huỷ.

## 7. Xử lý lỗi
Không mã lỗi mới. Lưu bản ghi lỗi ⇒ log `warn` (không kèm nội dung), job giữ kết quả.

## 8. NFR liên quan
- NFR-GD1-05: xoá ≤30 ngày; xoá cùng tài khoản qua FK.
- Hiệu năng: 1–2 câu `INSERT` mỗi job.
- Data safety: không gửi dữ liệu mới ra ngoài.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN job gọi AI thành công ngay lần đầu THE SYSTEM SHALL lưu đúng một dòng `attempt = 1`, `status = succeeded`, có `prompt_version`, `model_id`, `app_commit`, ID ứng viên, `raw_output`, độ trễ các bước (AC-AI-04.1, AC-AI-01.3).
- [ ] WHEN lần gọi đầu lỗi có thể thử lại và lần sau thành công THE SYSTEM SHALL lưu hai dòng: `attempt = 1` `failed` có `error`, `raw_output = null`; `attempt = 2` `succeeded`.
- [ ] WHEN AI trả ID ngoài danh sách THE SYSTEM SHALL ghi ID đó và lý do vào `rejected` của dòng thành công.
- [ ] WHEN job thất bại vì không có phương án hợp lệ hoặc AI lỗi THE SYSTEM SHALL vẫn lưu các dòng đã gọi.
- [ ] WHEN chuyến đi bị xoá THE SYSTEM SHALL xoá các dòng của job thuộc chuyến đi đó (AC-AI-04.2).
- [ ] WHEN dòng cũ hơn 30 ngày THE SYSTEM SHALL xoá dòng đó ở lần chạy định kỳ kế tiếp; dòng mới hơn giữ nguyên.
- [ ] THE SYSTEM SHALL không có cột chứa email, họ tên, mã danh tính, mã tài khoản trong `generation_run` (AC-AI-04.3).

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlanPipeline` | AI mock trả đúng schema lần 1 | `runLog` một lần gọi `succeeded`, có ID ứng viên, `raw_output`, độ trễ `model`, `total` |
| TC-02 | Unit `PlanPipeline` | Lần 1 ném lỗi thử lại được, lần 2 thành công | hai lần gọi: `failed` có `error`, rồi `succeeded` |
| TC-03 | Unit `PlanPipeline` | AI trả ID lạ | `rejected` có ID và lý do |
| TC-04 | Unit `PlanPipeline` | Không phương án hợp lệ / AI lỗi hết lượt | `PlanGenerationException` mang `runLog` đủ các lần gọi |
| TC-05 | Integration `PlanJob` (Testcontainers) | Job thật với AI mock | bảng có 1 dòng đúng `job_id`, `prompt_version = mock`, `model_id = mock`, `app_commit` |
| TC-06 | Integration | Xoá chuyến đi | dòng `generation_run` của job bị xoá |
| TC-07 | Integration | Dòng 31 ngày trước và dòng hôm nay, chạy dọn | chỉ còn dòng hôm nay |
| TC-08 | Integration migration | Cột của bảng | không có cột tên chứa `email`, `name`, `uid`, `account` |

Eval: không đổi prompt, không đổi dữ liệu gửi AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Railway đặt `RAILWAY_GIT_COMMIT_SHA` cho bản deploy từ GitHub; deploy kiểu khác ⇒ `unknown`.
2. Báo cáo F-GD1-40 (lưu báo cáo người dùng) đã có ở `plan_option_report`, không liên quan bảng này.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V16__generation_run.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java`, `GeminiPlannerModel.java`, `MockPlannerModel.java` — sửa (mã mô hình, version prompt)
- `src/main/java/com/aitravelplanner/planner/application/GenerationRunLog.java` — tạo mới (application: mang `PlannerResponse` của `integrations`)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java`, `PlanGenerationException.java`, `PlanJobRunner.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/GenerationRunStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/GenerationRunCleanupJob.java` — tạo mới
- `src/main/resources/application.yaml` — sửa
- test tương ứng · `docs/db/MIGRATIONS.md` · `docs/progress/journal/2026-12-10-task-037-generation-run.md`
