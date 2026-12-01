# TASK-015: Job tạo phương án — tạo, chạy nền, theo dõi trạng thái
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (5/6)
**Dependencies**: TASK-011 (blocks) — job gọi `PlanPipeline`, ghi `PlanStage`, nhận `PlanGenerationException`; cùng sửa `src/main/resources/application.yaml` · TASK-005 (blocks, đã xong) — bảng `trip` (FK), `TripService.get` kiểm chủ sở hữu
**Parallel**: no — `blocks` bởi TASK-011; đụng `application.yaml` với TASK-008, TASK-011 · `ErrorCode.java`, `ApiPaths.java` với TASK-008 (đã xong) và TASK-012 · `PlanJobController.java` với TASK-012 (kế tiếp, `blocks` bởi task này) — đã kiểm bằng task-collision.sh 01/12/2026, trùng chỉ là thứ tự.

> Tách từ phiếu khung TASK-011 (13/11/2026) ở Bước 0 ngày 01/12/2026 vì vượt trần 24 file — Bình duyệt 01/12/2026. Task này giữ phần job + endpoint + lưu trữ của phiếu khung; `V6__plan_job.sql` giữ đúng số đã đặt ở sổ migration (đổi dòng TASK-011 → TASK-015). Test Cases `CreatePlanJobIT`, `PlanJobLifecycleIT` của phiếu khung giữ nguyên ở đây.

## 1. Mục đích & Phạm vi
Cho người dùng bấm "tạo lịch trình" và theo dõi tiến trình: `POST` tạo job, trả `202` ngay; job chạy nền gọi pipeline (TASK-011) qua 4 giai đoạn; `GET` đọc trạng thái. Kết quả (≤3 phương án) lưu bền để TASK-012 đọc. Đây là walking skeleton FL-07: lần đầu luồng tạo phương án chạy trọn từ `POST` tới phương án lưu được.

**In-scope:**
- `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`202`, `Idempotency-Key`, 1 job đang chạy / chuyến đi) và `GET /api/app/v1/planner/plan-jobs/{jobId}` (`itinerary-api.md` v0.1 §2.1, §2.2).
- Migration `V6__plan_job.sql`: bảng `plan_job`, `plan_option` theo `data-model.md` §4.2.
- Chạy nền bằng `ThreadPoolTaskExecutor` (ADR-E02 Decision 3); ghi `stage` theo pipeline; ngưỡng ⏳ 55 giây toàn job ⇒ `PLANNER_TIMEOUT`.
- Khởi động lại tiến trình ⇒ job `queued`/`running` thành `failed` (ADR-E02 §3).
- Lưu ≤3 phương án dạng bản chụp `jsonb` (Q-DB-03); tạo job mới ⇒ phương án chờ chọn của job trước bị xoá.

**Out-of-scope:**
- `GET …/options`, `Trip.planning`, huỷ job khi sửa chuyến đi ⇒ TASK-012.
- Huỷ do người dùng `POST …/cancel` (DX-03, §2.3) · `kind = regenerate` (chưa có module `itinerary`) · `report` (FR-BE-34) · `429 COMMON_RATE_LIMITED` (⏳ OQ-16).
- Bảng `generation_run` (FR-AI-04) — ⏳ TASK-011 §11.
- Kịch bản mock chậm `1000004` (10 giây/giai đoạn) và `1000008` (quá giờ sau 60 giây) — xem §11.

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-21 (AC-BE-21.1 → 21.5, 21.7) · FR-BE-22 (phần "lưu ≤3 phương án") · FR-AI-03 (AC-AI-03.6) · AC-BE-19.2 (xoá chuyến đi khi đang chạy) |
| Feature | F-GD1-14 (AC-F14.1, F14.4, F14.6, F14.8) · F-GD1-16 (AC-F16.5) · FL-07 |
| BRD | R-04 · BRULE-ATP-01, 10 · NFR-ATP-11 |
| ADR | ADR-E02 Decision 3 (Accepted — thread pool + bảng job; khởi động lại ⇒ `failed`) · ADR-E03 (*Proposed*) · ADR-E07 mock-first |
| Architecture | §1 bảng "Job nền" · §3 sơ đồ tuần tự · §4 dòng "Sinh lịch trình" |
| Data model | `data-model.md` §4.2 `plan_job`, `plan_option` · Q-DB-03 (bản chụp `jsonb`) |
| Contract | `itinerary-api.md` v0.1 §1.1, §2.1, §2.2, §3.1, §4.1, §4.2, §5 · `_conventions.md` §6 (thao tác chạy lâu) · registry dòng `POST plan-jobs`, `GET plan-jobs/{jobId}` |
| Consumer | afp-app màn `plan-generating` (`afp-design/app/pages/plan-generating.md`) |
| TEST_PLAN | SP-01 (staging + mock AI) |
| Chain | CH-008-plan-generation: TASK-008 (1/6) · TASK-009 (2/6) · TASK-010 (3/6) · TASK-011 (4/6) pipeline · **TASK-015 (5/6) job** · TASK-012 (6/6) danh sách phương án + nối `trip` |

## 3. Yêu cầu chức năng
- **FR-T015-1 — Tạo job.** `POST plan-jobs` cho chuyến đi của người gọi ⇒ `202 PlanJob` `status = queued`, `kind = initial`, `stage = null`; job và việc xoá phương án chờ chọn của job trước ghi cùng một giao dịch, giao cho thread pool **sau khi** giao dịch commit. Cùng `Idempotency-Key` ⇒ trả lại cùng job, không tạo lượt mới, không gọi AI lần hai (hạ tầng `@Idempotent` có sẵn, TASK-003).
- **FR-T015-2 — Một job đang chạy mỗi chuyến đi.** Đã có job `queued`/`running` ⇒ `409 PLANNER_JOB_ALREADY_RUNNING`, `details.activeJobId`. Bảo đảm bằng unique một phần trong CSDL; hai `POST` đồng thời ⇒ một `202`, một `409`. Chuyến đi không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`.
- **FR-T015-3 — Đọc trạng thái.** `GET plan-jobs/{jobId}` ⇒ `PlanJob` đủ field §3.1 (§5.2); job không có hoặc thuộc chuyến đi của người khác ⇒ `404 PLANNER_JOB_NOT_FOUND`.
- **FR-T015-4 — Chạy nền.** Runner chuyển `queued` → `running` (`startedAt`), ghi `stage` mỗi khi pipeline báo, gọi `PlanPipeline.run`; xong ⇒ lưu phương án + `succeeded`, `optionCount` 1–3, `finishedAt`; `PlanGenerationException` ⇒ `failed` + `failure` (mã + thông điệp §4.2); lỗi không lường ⇒ `failed PLANNER_INTERNAL_ERROR`. Mọi lần ghi của runner có điều kiện `WHERE status = 'running'` (hoặc `queued` khi bắt đầu) — job đã bị xoá thì bỏ kết quả, không lỗi.
- **FR-T015-5 — Ngưỡng thời gian.** Job chạy quá ⏳ 55 giây (`app.planner.job-timeout-seconds`, OQ-22) ⇒ `failed PLANNER_TIMEOUT`; kết quả pipeline về muộn bị bỏ.
- **FR-T015-6 — Khởi động lại.** Khi ứng dụng sẵn sàng (`ApplicationReadyEvent`), mọi job `queued`/`running` ⇒ `failed PLANNER_INTERNAL_ERROR`, `finishedAt = now` (ADR-E02 §3) ⇒ App thấy lỗi và cho tạo lại.

## 4. Giao diện & Trạng thái
Backend, không có màn. Consumer: App `plan-generating` (`afp-design/app/pages/plan-generating.md`) hỏi `GET` ⏳ mỗi 2 giây tới khi `status` ∈ `succeeded` · `failed` · `cancelled`; hiển thị chung "đang tạo" khi gặp `stage` lạ. Field §5.2 đủ cho bốn trạng thái của màn:
| Trạng thái màn | Từ `PlanJob` |
|---|---|
| Đang tải | `status` ∈ `queued` · `running` |
| Rỗng (0 phương án) | `status = failed`, `failure.code = PLANNER_NO_OPTION` |
| Lỗi | `status = failed`, mã khác (`PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, …) |
| Mất mạng | Phía App; job tiếp tục chạy trên máy chủ, mở lại chuyến đi đọc lại bằng `jobId` (AC-F14.8 — `Trip.planning` ở TASK-012) |
Xong ≥1 phương án ⇒ `succeeded` + `optionCount` ⇒ App chuyển `plan-compare` (TASK-012).

## 5. Giao diện tích hợp & Dữ liệu
Guard chung `/api/app`: thiếu token `401`, chưa có tài khoản ATP `403 ACCOUNT_NOT_REGISTERED`.

### 5.1 `POST /api/app/v1/planner/trips/{tripId}/plan-jobs`
- Header: `Authorization: Bearer` · `Idempotency-Key` bắt buộc.
- Path: `tripId` — UUID chuyến đi.
- Body: `{}` (mọi đầu vào lấy từ chuyến đi đã lưu và hồ sơ du lịch). Field lạ bị bỏ qua.
- Response `202` — envelope `{ success: true, data: PlanJob }`, `status = queued`.

### 5.2 `GET /api/app/v1/planner/plan-jobs/{jobId}` — response `200` `{ success: true, data: PlanJob }`

`PlanJob` (`itinerary-api.md` §3.1 — trích, không thêm field):
| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `tripId` | UUIDv7 | — | |
| `kind` | `initial` \| `regenerate` | — | Task này luôn `initial` |
| `status` | `queued` \| `running` \| `succeeded` \| `failed` \| `cancelled` | — | Task này không tạo `cancelled` |
| `stage` | `analyzing_request` \| `loading_place_data` \| `generating_candidates` \| `validating_and_costing` | ✔ | Chỉ khi `running` |
| `optionCount` | integer 1–3 | ✔ | Chỉ khi `succeeded` |
| `failure` | `{ code, messageVi, messageEn }` | ✔ | Chỉ khi `failed`; `code` ∈ §4.2 |
| `cancelReason` | `trip_changed` \| `user_request` | ✔ | Luôn `null` ở task này |
| `createdAt` | ISO UTC | — | |
| `startedAt`, `finishedAt` | ISO UTC | ✔ | |

Mọi field có mặt trong JSON kể cả khi `null`.

## 5b. Data model & Migration
- **Module sở hữu:** `planner` (rule 03). Đọc `trip` qua `TripService` (kiểm chủ sở hữu), không đọc thẳng bảng `trip`; FK `trip_id` chỉ để xoá dây chuyền.
- **Schema thật hiện có:** V1–V5 (`trip` ở V5). Chưa có bảng nào của `planner` ⇒ hai bảng mới, không sửa bảng cũ.
- **`plan_job`** (`data-model.md` §4.2): `id uuid PK` · `trip_id uuid NOT NULL REFERENCES trip(id) ON DELETE CASCADE` · `kind varchar(16) NOT NULL CHECK (kind IN ('initial','regenerate'))` · `status varchar(16) NOT NULL CHECK (status IN ('queued','running','succeeded','failed','cancelled'))` · `stage varchar(32) NULL CHECK (stage IN (…4 giá trị…))` · `option_count smallint NULL CHECK (option_count BETWEEN 1 AND 3)` · `failure_code varchar(64) NULL` · `cancel_reason varchar(16) NULL CHECK (cancel_reason IN ('trip_changed','user_request'))` · `created_at timestamptz NOT NULL` · `started_at timestamptz NULL` · `finished_at timestamptz NULL`. Unique một phần `uq_plan_job_active (trip_id) WHERE status IN ('queued','running')`. Index `ix_plan_job_trip_created (trip_id, created_at DESC)`. `messageVi`/`messageEn` không lưu — map từ `failure_code` theo `ErrorCode` lúc đọc.
- **`plan_option`**: `id uuid PK` · `job_id uuid NOT NULL REFERENCES plan_job(id) ON DELETE CASCADE` · `rank smallint NOT NULL CHECK (rank BETWEEN 1 AND 3)` · `kind varchar(16) NOT NULL CHECK (kind IN ('valid','alternative'))` · `snapshot jsonb NOT NULL` · `created_at timestamptz NOT NULL` · `UNIQUE (job_id, rank)`. `snapshot` = `PlanOption` §3.2 trừ `id`, `jobId`, `rank`, `kind`, `createdAt` (đã là cột) — dựng từ `GeneratedOption` của TASK-011 bằng `PlanOptionSnapshotFactory` (Jackson, camelCase, enum `value()`); `lodgingOptions = []`, `diningOptions = []`, `legs` chỉ có chặng liên tỉnh (thời lượng `unknown`).
- **Migration:** `src/main/resources/db/migration/V6__plan_job.sql`, forward-only, tự chạy khi `bootRun`/test (`05-commands.md`). Sổ `docs/db/MIGRATIONS.md` dòng V6: TASK-011 → TASK-015, trạng thái `PR #n`.
- **Xoá dây chuyền:** xoá chuyến đi ⇒ xoá `plan_job` ⇒ xoá `plan_option` (AC-BE-19.2 phần "không còn bản ghi"); runner ghi có điều kiện nên không tạo lại bản ghi.

## 6. Quy tắc nghiệp vụ & Biên
- **Thứ tự trong `POST`:** kiểm chuyến đi (`TripService.get` — `404`) → mở giao dịch: xoá `plan_option` của các job trước của chuyến đi (AC-BE-21.7 / AC-F16.5) → chèn `plan_job` `queued` → commit → giao runner. Vi phạm `uq_plan_job_active` ⇒ đọc job đang chạy ⇒ `409` + `activeJobId`.
- **Idempotency:** cùng key + cùng body ⇒ trả lại response `202` đã lưu, không tạo job; key đang xử lý ⇒ `409 COMMON_IDEMPOTENCY_IN_PROGRESS`; thiếu key ⇒ `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` (hạ tầng có sẵn).
- **Không đổi lịch trình đã lưu** khi job lỗi (AC-BE-21.4) — chain này chưa có lịch trình nên mặc nhiên đúng; job không ghi bảng nào ngoài `plan_job`, `plan_option`.
- **`stage`** đặt `null` khi job rời `running`.
- **Thread pool:** `ThreadPoolTaskExecutor` riêng `planJobExecutor` — ⏳ core 2, max 4, hàng đợi 50 (cấu hình `app.planner.executor.*`); hàng đợi đầy ⇒ job `failed PLANNER_INTERNAL_ERROR` ngay, không treo `queued`.
- **Thời điểm** lấy từ `Clock` bean (TASK-002), lưu UTC.
- **Log:** id job, id chuyến đi, trạng thái, thời lượng, mã lỗi; không log đầu vào/đầu ra AI (AC-AI-04.5).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX App |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | (theo `trip-api.md` §4) | | Quay về danh sách chuyến đi |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. | Chuyển sang theo dõi `details.activeJobId` |
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. | |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | (`account-api.md` §4.1) | | |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | (`account-api.md` §4.1) | | |

Mã thất bại job (`PlanJob.failure`, trong `200`) — nguyên văn §4.2: `PLANNER_AI_UNAVAILABLE` · `PLANNER_NO_OPTION` · `PLANNER_PLACE_DATA_UNAVAILABLE` (từ pipeline TASK-011) · `PLANNER_TIMEOUT` (FR-T015-5) · `PLANNER_INTERNAL_ERROR` (lỗi không lường, khởi động lại, hàng đợi đầy). Thêm vào `ErrorCode` cùng thông điệp §4.1, §4.2.

## 8. NFR liên quan
- NFR-ATP-11: job < 60 giây — ngưỡng ⏳ 55 giây ép bằng FR-T015-5.
- `POST` trả `202` không chờ pipeline (< 500 ms với mock).
- AC-AI-04.5: log không chứa prompt, đầu ra AI.

## 9. Acceptance Criteria (EARS)
- **AC-T015-1** (AC-BE-21.1) — WHEN người dùng `POST plan-jobs` cho chuyến đi của mình, không có job đang chạy THE SYSTEM SHALL trả `202`, `status = queued`, `kind = initial`.
- **AC-T015-2** (AC-BE-21.2) — WHEN chuyến đi đã có job `queued`/`running` và `POST` với key khác THE SYSTEM SHALL trả `409 PLANNER_JOB_ALREADY_RUNNING` có `details.activeJobId`; cùng key ⇒ trả lại cùng job, không gọi AI lần hai.
- **AC-T015-3** (AC-BE-21.3) — WHEN job chạy THE SYSTEM SHALL đi qua `stage` `analyzing_request` → `loading_place_data` → `generating_candidates` → `validating_and_costing`; xong ⇒ `succeeded` + `optionCount` 1–3 và đúng `optionCount` bản ghi `plan_option`.
- **AC-T015-4** (AC-BE-21.4) — WHEN dịch vụ AI lỗi sau số lần thử lại cho phép (mock `budgetVnd = 1000001`) THE SYSTEM SHALL đặt `failed`, `failure.code = PLANNER_AI_UNAVAILABLE`, không có `plan_option` nào.
- **AC-T015-5** (AC-BE-21.5) — WHEN job vượt ngưỡng thời gian THE SYSTEM SHALL đặt `failed PLANNER_TIMEOUT`; WHEN pipeline báo 0 phương án THE SYSTEM SHALL đặt `failed PLANNER_NO_OPTION`.
- **AC-T015-6** (AC-BE-21.7) — WHEN tạo job mới khi job trước `succeeded` còn phương án THE SYSTEM SHALL xoá phương án của job trước.
- **AC-T015-7** (ADR-E02 §3) — WHEN ứng dụng khởi động lại khi còn job `queued`/`running` THE SYSTEM SHALL đặt các job đó `failed PLANNER_INTERNAL_ERROR`.
- **AC-T015-8** (AC-BE-19.2) — WHEN chuyến đi bị xoá khi job đang chạy THE SYSTEM SHALL không còn bản ghi `plan_job`, `plan_option` nào của chuyến đi, kể cả sau khi runner kết thúc.
- **AC-T015-9** (R-03) — WHEN đọc job của người khác hoặc job không có THE SYSTEM SHALL trả `404 PLANNER_JOB_NOT_FOUND`; tạo job cho chuyến đi của người khác ⇒ `404 TRIP_NOT_FOUND`.

## 10. Test Cases
Giữ nguyên từ phiếu khung TASK-011:
- [ ] Write test: `CreatePlanJobIT` — `202 queued`; cùng key ⇒ cùng `id`; key khác khi đang chạy ⇒ `409` + `activeJobId`; chuyến người khác ⇒ `404`; thiếu key ⇒ `400`.
- [ ] Write test: `PlanJobLifecycleIT` — job đi qua 4 `stage` tới `succeeded` + `optionCount` 1–3; ngân sách mock `1000001` ⇒ `failed PLANNER_AI_UNAVAILABLE`; khởi động lại ⇒ `failed`; xoá chuyến đi khi đang chạy ⇒ không còn bản ghi nào của chuyến.

Bổ sung:
- [ ] `CreatePlanJobIT` — hai `POST` đồng thời key khác nhau ⇒ một `202`, một `409` (ràng buộc CSDL); `GET` job người khác ⇒ `404 PLANNER_JOB_NOT_FOUND`; `PlanJob` đủ 11 field kể cả `null`; job mới xoá `plan_option` của job trước (AC-T015-6).
- [ ] `PlanJobLifecycleIT` — ngưỡng thời gian cấu hình 1 giây + pipeline chặn ⇒ `failed PLANNER_TIMEOUT`, kết quả về muộn không ghi `plan_option`; mock `1000002` ⇒ `failed PLANNER_NO_OPTION`; `plan_option.snapshot` có `calendarDays`, `days`, `costEstimate` đúng §3.2.
- [ ] `FlywayMigrationVersionsTest` (có sẵn) xanh với V6.

Map TEST_PLAN: SP-01 (tạo chuyến đi 1 điểm đến → job → ≤3 phương án; xếp hạng kiểm ở TASK-012 khi đọc `options`).

## 11. Giả định & Câu hỏi mở
- **Mã thất bại khi khởi động lại:** contract §4.2 không có mã riêng ⇒ ⏳ quyết-định-tạm `PLANNER_INTERNAL_ERROR` ("Có lỗi khi tạo lịch trình, vui lòng thử lại."). Đường còn lại: thêm mã mới vào contract (bump `itinerary-api.md`, CASC-E).
- **OQ-22:** 55 giây/job (cấu hình). Job quá giờ nhưng đã có phương án hợp lệ thì trả các phương án đó (AC-BE-21.5) — pipeline TASK-011 chạy một mạch, chưa có điểm dừng giữa chừng ⇒ task này luôn `failed PLANNER_TIMEOUT`; làm khi có bản thật nhiều lần gọi.
- **Mock `1000004`, `1000008`** (`itinerary-api.md` §5): giai đoạn 10 giây và quá giờ sau 60 giây là kịch bản cho App thử màn chờ — ⏳ chưa làm ở backend thật (cần độ trễ giả trong `MockPlannerModel`); App dùng mock server của contract. Thêm khi App cần thử trên staging.
- **ADR-BE-03** (cách xử lý job khi khởi động lại) chưa mở — task này theo ADR-E02 §3 (`failed`); nhiều instance ⇒ cần `SKIP LOCKED` (architecture §1), ngoài GĐ1.
- **CQ-IT-07** (ngày đi đã qua) · **OQ-16** (giới hạn số lần tạo) — chưa chặn.
- `Trip.planning` vẫn `null` tới TASK-012.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V6__plan_job.sql` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanJob.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanJobService.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanJobRunner.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanJobRecovery.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlannerExecutorConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/PlanJobController.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/dto/PlanJobResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `docs/db/MIGRATIONS.md` — sửa
- `src/test/java/com/aitravelplanner/planner/api/CreatePlanJobIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/api/PlanJobLifecycleIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — tạo mới
- `docs/progress/journal/2026-12-01-task-015-plan-job.md` — tạo mới
