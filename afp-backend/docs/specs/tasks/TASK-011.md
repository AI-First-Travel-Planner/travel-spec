# TASK-011: Job tạo phương án và pipeline sinh phương án (AI mock)
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (4/5)
**Dependencies**: TASK-008 (blocks) — ứng viên lấy qua `PlaceService.placesOf`; cùng sửa `ErrorCode.java`, `ApiPaths.java`, `application.yaml` · TASK-009 (blocks) — `PlanScheduler`, `PlanValidator`, `SchedulablePlace` · TASK-010 (blocks) — `CostCalculator`, `PlanRanker`; task này map `Place` → đầu vào của 009/010
**Parallel**: no — `blocks` bởi TASK-008/009/010; đụng `ErrorCode.java`, `ApiPaths.java`, `application.yaml` với TASK-008 (kiểm lại bằng task-collision.sh khi viết FRS đầy đủ)

> ⏳ **Phiếu khung** (13/11/2026, duyệt tách chain). FRS đầy đủ viết bằng `/task-write TASK-011`, PASS `/task-review` trước khi thi công. Đây là **walking skeleton FL-07**: lần đầu luồng tạo phương án chạy trọn từ `POST` tới phương án lưu được.

## 1. Mục đích & Phạm vi
`POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`202`, `Idempotency-Key`, 1 job đang chạy / chuyến đi) và `GET /api/app/v1/planner/plan-jobs/{jobId}` (`itinerary-api.md` v0.1 §2.1, §2.2). Job chạy nền theo ADR-E02 Decision 3 (`ThreadPoolTaskExecutor` + bảng `plan_jobs`), đi qua 4 `stage`: phân tích yêu cầu (FR-BE-20, hàm thuần) → nạp ứng viên (TASK-008) → gọi `PlannerModel` (**chỉ bản mock**) → lọc ID lạ, xếp giờ, kiểm, tính chi phí, xếp hạng (TASK-009/010) → lưu ≤3 phương án chờ chọn.
**Out-of-scope:** `GET …/options` + nối ngược `trip` → TASK-012; huỷ do người dùng (DX-03, §2.3); phương án thay thế (FR-BE-25); lưu trú/ăn uống/chặng (FR-BE-27 → 29); `report` (FR-BE-34); bản thật `PlannerModel`.

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-20 · FR-BE-21 (AC-BE-21.1 → 21.5, 21.7) · FR-BE-22 (AC-BE-22.2 → 22.7) · FR-AI-01 (AC-AI-01.1, 01.2, 01.5) · FR-AI-02 · FR-AI-03 |
| Feature | F-GD1-12, 13, 14 · FL-07 |
| BRD | R-01, R-04, R-06 · BRULE-ATP-01, 10 · NFR-ATP-11 |
| ADR | ADR-E02 Decision 3 (Accepted) · ADR-E03 (*Proposed* — không SDK) · ADR-E07 mock-first |
| Contract | `itinerary-api.md` v0.1 §1.1, §2.1, §2.2, §3.1, §3.11, §4, §5 · registry dòng 28, 29 |
| TEST_PLAN | SP-01 (staging + mock AI) · (b) Eval tất định · (c) "Prompt gửi AI không chứa email, họ tên" |
| Chain | CH-008-plan-generation: TASK-008 (1/5) · TASK-009 (2/5) · TASK-010 (3/5) · **TASK-011 (4/5)** · TASK-012 (5/5) |

## 3. Yêu cầu chức năng
- **FR-T011-1** — `POST plan-jobs` ⇒ `202 PlanJob` `queued`, `kind = initial` (⏳ `regenerate` khi có lịch trình — chưa có module `itinerary`); job lưu cùng giao dịch; cùng key ⇒ cùng job, không gọi AI lần hai.
- **FR-T011-2** — Đã có job `queued`/`running` ⇒ `409 PLANNER_JOB_ALREADY_RUNNING` + `details.activeJobId` (bảo đảm bằng ràng buộc CSDL, không chỉ kiểm trong code); chuyến đi không có/của người khác ⇒ `404 TRIP_NOT_FOUND`.
- **FR-T011-3** — `GET plan-jobs/{jobId}` ⇒ `PlanJob` đủ field §3.1; job người khác/không có ⇒ `404 PLANNER_JOB_NOT_FOUND`.
- **FR-T011-4** — FR-BE-20: đầu vào lập lịch là hàm thuần từ `Trip` + `TravelProfile` (đọc qua service `trip`, `account`), giá trị hiệu lực theo `trip-api.md` §3.3; payload gửi `PlannerModel` chỉ gồm cột "Gửi" §3.11.
- **FR-T011-5** — Pipeline: ID ngoài danh sách ứng viên bị loại + ghi lý do; hợp lệ do bộ kiểm quyết; 0 phương án hợp lệ ⇒ `failed PLANNER_NO_OPTION` (⏳ tới khi có FR-BE-25); không có ứng viên ⇒ `PLANNER_PLACE_DATA_UNAVAILABLE`; AI lỗi sau 1 lần thử lại ⇒ `PLANNER_AI_UNAVAILABLE`; quá ngưỡng ⏳ OQ-22 ⇒ `PLANNER_TIMEOUT`. Lịch trình đã lưu không đổi.
- **FR-T011-6** — Khởi động lại tiến trình ⇒ job `queued`/`running` thành `failed` (ADR-E02 §3; architecture §1); prod với `INTEGRATION_AI=mock` ⇒ không khởi động (AC-AI-01.2).

## 4. Giao diện & Trạng thái
n/a (Backend). App `plan-generating`: hỏi `GET` mỗi ⏳ 2 giây tới `succeeded`/`failed`/`cancelled`.

## 5. Giao diện tích hợp & Dữ liệu
Trích ở FRS đầy đủ: `itinerary-api.md` §2.1, §2.2, §3.1 (request `{}`, response `PlanJob`).

## 5b. Data model & Migration
Module `planner`. Migration mới `V6__plan_job.sql`: `plan_job` (FK `trip_id → trip.id ON DELETE CASCADE` — AC-BE-19.2 phần "không tạo lại bản ghi", unique một phần `(trip_id) WHERE status IN ('queued','running')`), `plan_option` (bản chụp `PlanOption` dạng `jsonb`, FK `job_id ON DELETE CASCADE`). `generation_run` (FR-AI-04) ⏳ xem §11. Chi tiết cột ở FRS đầy đủ.

## 6. Quy tắc nghiệp vụ & Biên
Kết quả worker ghi có điều kiện (`WHERE status = 'running'`) — job đã huỷ/đã xoá thì kết quả bị bỏ. `@Version` (nếu dùng) khởi tạo field = giá trị đầu (ghi chú Hibernate 6.6 từ TASK-007).

## 7. Xử lý lỗi
`TRIP_NOT_FOUND` 404 · `PLANNER_JOB_NOT_FOUND` 404 · `PLANNER_JOB_ALREADY_RUNNING` 409 · `COMMON_IDEMPOTENCY_KEY_REQUIRED` 400 · `COMMON_IDEMPOTENCY_IN_PROGRESS` 409 · mã thất bại job §4.2 (`PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, `PLANNER_NO_OPTION`, `PLANNER_PLACE_DATA_UNAVAILABLE`, `PLANNER_INTERNAL_ERROR`). `429 COMMON_RATE_LIMITED` ⏳ OQ-16 — không làm.

## 8. NFR liên quan
NFR-ATP-11 (job < 60 giây) · NFR-AI-02 (dữ liệu gửi đi) · AC-AI-04.5 (log không chứa prompt/đầu ra AI).

## 9. Acceptance Criteria (EARS)
Viết ở FRS đầy đủ từ AC-BE-20.x, 21.x, 22.x, AC-AI-01/02/03.

## 10. Test Cases (≥3)
- [ ] Write test: `CreatePlanJobIT` — `202 queued`; cùng key ⇒ cùng `id`; key khác khi đang chạy ⇒ `409` + `activeJobId`; chuyến người khác ⇒ `404`; thiếu key ⇒ `400`.
- [ ] Write test: `PlanJobLifecycleIT` — job đi qua 4 `stage` tới `succeeded` + `optionCount` 1–3; ngân sách mock `1000001` ⇒ `failed PLANNER_AI_UNAVAILABLE`; khởi động lại ⇒ `failed`; xoá chuyến đi khi đang chạy ⇒ không còn bản ghi nào của chuyến.
- [ ] Write test: `PlanningInputFactoryTest` — AC-BE-20.2 → 20.6 (sở thích/phương tiện hiệu lực, tạm tính 1 người).
- [ ] **Eval case** (rule 07, TDD-RED cho AI): `PlanPipelineEvalTest` — đầu ra mock có ID ngoài danh sách ⇒ bị loại, không có trong phương án (EVAL-03); cùng đầu vào + cùng đầu ra mock ⇒ phương án giống hệt (AC-BE-22.7); mọi phương án `valid` qua bộ kiểm không vi phạm (EVAL-02); payload gửi AI không có email/mã tài khoản (§3.11). Fixture ở `evals/fixtures/`.

## 11. Giả định & Câu hỏi mở
- **ADR-E03 chưa Accepted** ⇒ không thêm SDK/package AI (hard rule #5); `PlannerModel` chỉ có `MockPlannerModel` trong `integrations/ai/` (ADR-E07, rule 03 luật 1); `INTEGRATION_AI=real` ⇒ không khởi động. Không có prompt thật ⇒ `prompts/` chưa có file (prompt viết cùng bản thật, commit `spec(prompt)`). Ghi BLOCKERS "INT-01 AI: chỉ mock".
- Mock chọn kịch bản theo `budgetVnd` (`itinerary-api.md` §5); các dòng §5 cần FR-BE-25 (`1000003` thay thế) ⏳ chưa làm.
- **`generation_run` (FR-AI-04)** — gộp vào task này hay task riêng: quyết khi viết FRS đầy đủ theo ngân sách file (đang ~23 file).
- Lưu trú/ăn uống (FR-BE-27, 28) chưa có ⇒ chi phí lưu trú/ăn uống `unknown` ⇒ `isIncomplete = true`; `lodgingOptions`/`diningOptions` rỗng; chặng (FR-BE-29) `unknown`. Ghi rõ ở FRS đầy đủ, không bịa.
- OQ-22 (ngưỡng thời gian, số lần thử lại) — ⏳ 25 giây/lần gọi, 1 lần thử lại, 55 giây/job (architecture §3).
- CQ-IT-07 (ngày đi đã qua) · OQ-16 (giới hạn số lần tạo).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V6__plan_job.sql` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/PlanJobController.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/dto/PlanJobResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanJobService.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanJobRunner.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanningInputFactory.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanJob.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanningInput.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/MockPlannerModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `src/test/java/com/aitravelplanner/planner/api/CreatePlanJobIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/api/PlanJobLifecycleIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanningInputFactoryTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — tạo mới
- `docs/progress/journal/2026-11-13-task-011-plan-job.md` — tạo mới
