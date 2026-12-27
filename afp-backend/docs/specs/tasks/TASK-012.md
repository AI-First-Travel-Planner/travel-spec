# TASK-012: Danh sách phương án chờ chọn và nối ngược module trip
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (6/6)
**Dependencies**: TASK-015 (blocks, đã xong — PR #21) — bảng `plan_job`/`plan_option`, `PlanJobController`, `PlanJobRepository`, `PlanOptionSnapshotFactory` · BUG-003 (đã xong — PR #22) — `POST plan-jobs` chạy qua `IdempotentExecution` · TASK-007 (file, đã xong) — sửa `TripService.java`, `TripController.java`, `TripResponse.java`, `TripSummaryResponse.java`
**Parallel**: no — đụng `ErrorCode.java`, `ApiPaths.java`, `PlanJobController.java`, `PlanOptionSnapshotFactory.java` với TASK-008/015 (đã xong) và file `trip` với TASK-005/006/007 (nhóm Nền, đã xong) — đã kiểm bằng task-collision.sh 01/12/2026; không còn task đang mở nào trùng, chỉ là thứ tự.

> Viết lại từ phiếu khung 13/11/2026 (01/12/2026). Test Cases của phiếu khung giữ nguyên, chỉ bổ sung. Quyết định Bình chốt 01/12/2026: ngày liên tỉnh có chặng liên tỉnh với phương tiện `unknown` ⇒ `itinerary-api.md` v0.3 (CASC-E-010, `transportMode` nullable với chặng `intercity`).

> ⚠️ **Thay một phần bởi [TASK-140](TASK-140.md) (27/12/2026, CR-015): `rank` ở FR-T012-1 đổi nghĩa sang thứ tự theo nhịp đi, `PlanOption` thêm `pace`. Phần còn lại vẫn đúng.** Áp dụng khi phiếu mới được Sang duyệt và merge; tới lúc đó phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
App đọc được các phương án sau khi job xong và thấy trạng thái tạo phương án ngay trên chuyến đi. Sửa thông tin cốt lõi của chuyến đi (ngày, điểm đến, ngân sách, số người) khi đang tạo hoặc còn phương án chờ chọn thì huỷ lượt tạo và bỏ phương án, để người dùng không chọn phải phương án lệch thông tin.

**In-scope:**
- `GET /api/app/v1/planner/plan-jobs/{jobId}/options` (`itinerary-api.md` §2.4): ≤3 `PlanOption` theo `rank`.
- `Trip.planning` / `TripSummary.planning` (`trip-api.md` §3.4 `PlanningSummary`) lấy từ job thật; danh sách lấy theo lô.
- `PATCH /trip/trips/{id}` đổi `startDate`/`endDate`/`destinationIds`/`budgetVnd`/`travelerCount` ⇒ job đang chạy `cancelled` (`trip_changed`), phương án chờ chọn bị bỏ, cùng giao dịch (`trip-api.md` §2.5).
- Ngày liên tỉnh có một chặng `intercity` trong `legs` với `transportMode = null`, thời lượng/khoảng cách/chi phí `unknown` (v0.3 §3.6).

**Out-of-scope:** `hasItinerary` thật (module `itinerary`, FR-BE-36) — giữ `false`; `kind = regenerate`; chọn phương án; `report` (FR-BE-34); huỷ do người dùng (DX-03); chặng nội thành (FR-BE-29).

**Cách nối (người dùng duyệt 13/11/2026):** port đặt trong `trip` — `trip/application/TripPlanningPort` (`planningOf`, `planningOfAll`, `cancelActive`), `planner` implement (`TripPlanningAdapter`); gọi đồng bộ trong giao dịch của `TripService`. `trip` không phụ thuộc lớp nào của `planner` ⇒ không vòng (rule 03 luật 4).

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-33 (AC-BE-33.1 → 33.6) · FR-BE-18 (AC-BE-18.5, 18.7 phần CQ-TR-04) · FR-BE-19 (AC-BE-19.2) · FR-BE-21 (AC-BE-21.6, 21.7) |
| Feature | F-GD1-14 (AC-F14.8) · F-GD1-16 (AC-F16.1 → F16.3, F16.5) · F-GD1-20 (AC-F20.2) · F-GD1-27 |
| Contract | `itinerary-api.md` **v0.3** §1.1, §2.4, §3.2 → §3.8, §4.1 · `trip-api.md` v0.1 §2.5 (bảng hiệu ứng), §3.4 `PlanningSummary` · registry dòng `GET …/options` |
| Consumer | afp-app `plan-compare`, `trip-detail`, `trip-list`, `plan-generating` |
| TEST_PLAN | SP-01 (tạo chuyến đi → ≤3 phương án hợp lệ, xếp đúng BRULE-ATP-17) |
| Chain | CH-008-plan-generation: TASK-008 (1/6) · TASK-009 (2/6) · TASK-010 (3/6) · TASK-011 (4/6) pipeline + AI mock · TASK-015 (5/6) job `plan-jobs` · **TASK-012 (6/6)** (chain từ 5 lên 6 task ngày 01/12/2026 khi tách TASK-011) |

## 3. Yêu cầu chức năng
- **FR-T012-1** — `GET options` ⇒ ≤3 `PlanOption` theo `rank`, `limit` 1–3 (mặc định 3), `offset` 0–2, `pagination`; job `queued`/`running`/`failed` ⇒ `409 PLANNER_JOB_NOT_COMPLETED`; phương án đã bị bỏ (job `cancelled`, hoặc `succeeded` mà không còn phương án nào vì đã tạo job mới) ⇒ `410 PLANNER_OPTIONS_DISCARDED`; job không có/của người khác ⇒ `404 PLANNER_JOB_NOT_FOUND`.
- **FR-T012-2** — Phương án chờ chọn không có hạn tự xoá (AC-BE-33.5); tạo job mới ⇒ phương án cũ bị bỏ (AC-BE-21.7, đã có từ TASK-015).
- **FR-T012-3** — `Trip.planning` = job gần nhất chưa hết vòng đời: `queued`/`running`, hoặc `succeeded` còn phương án; `optionsPending = true` khi `succeeded` còn phương án; không có ⇒ `null`. Danh sách chuyến đi lấy `planning` của cả trang trong một truy vấn (không N+1).
- **FR-T012-4** — `PATCH` đổi `startDate`/`endDate`/`destinationIds` (kể cả đổi thứ tự)/`budgetVnd`/`travelerCount` ⇒ job `queued`/`running` thành `cancelled` (`cancelReason = trip_changed`, `finishedAt`) + xoá phương án chờ chọn của chuyến đi, trong cùng giao dịch với việc sửa chuyến đi. Giá trị gửi lên trùng giá trị cũ ⇒ không huỷ. Đổi giờ đi/về, sở thích, phương tiện ⏳ không huỷ (CQ-TR-04).
- **FR-T012-5** — `DELETE` chuyến đi khi job đang chạy ⇒ bản ghi job/phương án mất theo FK; runner ghi có điều kiện nên không tạo lại gì (AC-BE-19.2; cơ chế từ TASK-015).
- **FR-T012-6** — Bản chụp phương án: ngày `isIntercityTravelDay = true` có đúng một `Leg` `scope = intercity`, `fromActivityId = toActivityId = null`, `from/toDestinationId` theo chặng, `transportMode = null`, `duration`/`distance`/`cost` `null` + `unknown`, `source = { name: "Chưa có dữ liệu tuyến", isEstimate: true, updatedAt: null }`, `routeStatus = unavailable` (v0.3 §3.6; AC-F20.2).

## 4. Giao diện & Trạng thái
Backend, không có màn. Consumer:
| Màn App | Dùng | Trạng thái |
|---|---|---|
| `plan-compare` | `GET options` | Tải: đang gọi · Rỗng: không xảy ra (job `succeeded` luôn ≥1) · Lỗi: `410` ⇒ mở lại chuyến đi; `409` ⇒ quay về `plan-generating` · Mất mạng: phía App |
| `trip-detail`, `trip-list` | `planning` | `null` ⇒ không chip · `queued`/`running` ⇒ "Đang tạo" · `succeeded` + `optionsPending` ⇒ "Có phương án mới" |
| `plan-generating` | `planning.jobId` khi mở lại chuyến đi (AC-F14.8) | — |

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `GET /api/app/v1/planner/plan-jobs/{jobId}/options`
Header `Authorization: Bearer`. Query: `limit` integer optional 1–3 (mặc định 3) · `offset` integer optional 0–2 (mặc định 0); ngoài khoảng ⇒ `422 COMMON_VALIDATION_FAILED` (như TASK-005 §11).
Response `200` — `{ success: true, data: PlanOption[], pagination: { limit, offset, total } }`. `PlanOption` (§3.2 — trích, không thêm field): `id` UUIDv7 · `jobId` UUIDv7 · `rank` 1–3 · `kind` `valid`\|`alternative` · `violations` `Violation[]` · `calendarDays` integer · `timezone` IANA · `days` `Day[]` (§3.3) · `unscheduledSuggestions` (§3.5) · `lodgingOptions` (§3.7) · `costEstimate` (§3.8) · `createdAt` ISO UTC. Mọi field có mặt kể cả khi `null`. Lưu trú/ăn uống chưa có (FR-BE-27, 28) ⇒ `lodgingOptions = []`, `diningOptions = []`.

### 5.2 `PlanningSummary` trong `Trip`, `TripSummary` (`trip-api.md` §3.4)
`planning`: `{ jobId: UUIDv7, jobStatus: "queued" | "running" | "succeeded", optionsPending: boolean }` \| `null`.

## 5b. Data model & Migration
n/a — không migration. Dùng `plan_job`/`plan_option` (V6, TASK-015). "Phương án đã bị bỏ" suy từ dữ liệu có sẵn, không thêm cột: job `cancelled`, hoặc job `succeeded` mà không còn dòng `plan_option` (TASK-015 xoá khi tạo job mới; task này xoá khi sửa chuyến đi). `planner` đọc/ghi bảng của mình; `trip` chỉ gọi port.

## 6. Quy tắc nghiệp vụ & Biên
- Bảng hiệu ứng `trip-api.md` §2.5; huỷ và sửa chuyến đi trong một giao dịch (port chạy trong `tx.execute` của `TripService.update`).
- Job bị huỷ khi runner đang chạy: các lần ghi của runner có điều kiện `status = 'running'` ⇒ kết quả về sau bị bỏ (TASK-015).
- `GET options` phát lại đúng bản chụp đã lưu; không tính lại chi phí khi đọc (chi phí theo ngân sách hiện tại chỉ áp cho lịch trình đã lưu — FR-BE-31.5, ngoài task).
- Bản chụp của job tạo trước task này không có chặng liên tỉnh (`legs = []`) — dữ liệu dev, không chuyển đổi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX App |
|---|---|---|---|---|
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. | Về chuyến đi |
| `PLANNER_JOB_NOT_COMPLETED` | 409 | Lịch trình chưa tạo xong. | The job has not completed yet. | Về `plan-generating` |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | These options are no longer available. Please reopen the trip. | Mở lại chuyến đi |
| `COMMON_VALIDATION_FAILED` | 422 | (`account-api.md` §4.1) | | |

## 8. NFR liên quan
NFR-ATP-10 (p95 < 2 giây cho `GET options` và danh sách chuyến đi — `planning` lấy theo lô).

## 9. Acceptance Criteria (EARS)
- **AC-T012-1** (AC-BE-33.1) — WHEN job `succeeded` có n phương án THE SYSTEM SHALL trả n `PlanOption` theo `rank` tăng dần, `pagination.total = n`.
- **AC-T012-2** (AC-BE-33.2, 33.3, 33.6) — WHEN trả phương án THE SYSTEM SHALL có đủ field §3.2, `costEstimate.totalVnd`, `overBudgetVnd`, `isIncomplete`, `violations = []` với `kind = valid`, giờ `HH:mm` kèm `timezone`.
- **AC-T012-3** (AC-BE-33.4) — WHEN job chưa `succeeded` THE SYSTEM SHALL trả `409 PLANNER_JOB_NOT_COMPLETED`; phương án đã bị bỏ ⇒ `410 PLANNER_OPTIONS_DISCARDED`; job của tài khoản khác ⇒ `404 PLANNER_JOB_NOT_FOUND`.
- **AC-T012-4** (AC-BE-21.6, AC-F14.8) — WHEN đọc chuyến đi đang tạo THE SYSTEM SHALL trả `planning.jobId` đúng job, `jobStatus` hiện tại; xong ⇒ `succeeded`, `optionsPending = true`.
- **AC-T012-5** (AC-BE-18.5) — WHEN sửa ngày, điểm đến, ngân sách hoặc số người khi đang tạo hoặc còn phương án chờ chọn THE SYSTEM SHALL đặt job `cancelled`, `cancelReason = trip_changed`, bỏ phương án, cùng giao dịch; `planning = null`.
- **AC-T012-6** (AC-BE-18.7 / CQ-TR-04) — WHEN chỉ sửa giờ đi/về, sở thích hoặc phương tiện THE SYSTEM SHALL không huỷ job.
- **AC-T012-7** (AC-BE-19.2) — WHEN xoá chuyến đi khi job đang chạy THE SYSTEM SHALL không còn bản ghi job/phương án nào của chuyến đi sau khi runner kết thúc.
- **AC-T012-8** (v0.3 §3.6) — WHEN một ngày là ngày liên tỉnh THE SYSTEM SHALL có đúng một chặng `intercity` với `transportMode = null` và thời lượng, khoảng cách, chi phí `unknown`.

## 10. Test Cases
Giữ nguyên từ phiếu khung:
- [ ] Write test: `ListPlanOptionsIT` — job `succeeded` ⇒ phương án theo `rank`, đủ field §3.2; job `running` ⇒ `409`; job người khác ⇒ `404`; tạo job mới ⇒ job cũ `410`.
- [ ] Write test: `TripPlanningIT` — `GET /trip/trips/{id}` khi job chạy ⇒ `planning.jobStatus = running`; xong ⇒ `succeeded`, `optionsPending = true`; `PATCH budgetVnd` ⇒ job `cancelled` `trip_changed`, options `410`, `planning = null`; `PATCH interests` ⇒ không huỷ.
- [ ] Write test: `TripPlanningIT` — `DELETE` chuyến đi khi job `running` ⇒ `200`, sau khi worker xong không còn bản ghi nào của chuyến đi.

Bổ sung:
- [ ] `ListPlanOptionsIT` — `limit=4` / `offset=3` ⇒ `422`; `limit=1&offset=1` ⇒ đúng phương án `rank = 2`, `pagination.total` = số phương án; job `failed` ⇒ `409`.
- [ ] `TripPlanningIT` — danh sách chuyến đi có `planning` đúng từng chuyến; `PATCH` cùng giá trị `budgetVnd` ⇒ không huỷ.
- [ ] `PlanOptionSnapshotFactoryTest` — chuyến 2 điểm đến 3 ngày ⇒ ngày 3 có một chặng `intercity`, `transportMode = null`, `duration.status = unknown`, `routeStatus = unavailable`; ngày không liên tỉnh `legs = []`.

Map TEST_PLAN: SP-01 (job → `GET options` ≤3 phương án theo `rank`).

## 11. Giả định & Câu hỏi mở
- **CQ-TR-04** — đổi giờ đi/về, sở thích, phương tiện không huỷ job (theo `trip-api.md` §2.5, chờ chủ dự án xác nhận).
- **CQ-TR-05** — xoá báo cáo phương án cùng chuyến đi: chưa có `report`.
- **`hasItinerary`** thật chờ module `itinerary` (FR-BE-36) — giữ `false`.
- **Phân biệt 409/410:** job `cancelled` ⇒ `410` (phương án bị bỏ do sửa chuyến đi — AC-BE-33.4); job `failed` ⇒ `409` (job không `succeeded`, không có phương án nào để bỏ).
- **CASC-E-010** (`transportMode` nullable) cần App ACK trước merge (rule 09 — field trước đây luôn có giá trị).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/trip/application/TripPlanningPort.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/domain/PlanningSummary.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripResponse.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripSummaryResponse.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/TripPlanningAdapter.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobRepository.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — sửa
- `src/main/java/com/aitravelplanner/planner/api/PlanJobController.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/TripPlanningIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa
- `docs/progress/journal/2026-12-01-task-012-plan-options.md` — tạo mới
