# TASK-012: Danh sách phương án chờ chọn và nối ngược module trip
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (6/6)
**Dependencies**: TASK-015 (blocks) — bảng `plan_job`/`plan_option`, `PlanJobController`, `PlanJobRepository` · TASK-007 (file) — sửa `TripService.java`, `TripResponse.java`, `TripSummaryResponse.java` của module `trip` (TASK-007 đã xong, chỉ là thứ tự)
**Parallel**: no — `blocks` bởi TASK-015; đụng `PlanJobController.java`, `ErrorCode.java`, `ApiPaths.java` với TASK-015, `ErrorCode.java`, `ApiPaths.java` với TASK-008 (task-collision.sh 13/11/2026) và file `trip` với TASK-005/006/007 (nhóm Nền)

> ⏳ **Phiếu khung** (13/11/2026, duyệt tách chain). FRS đầy đủ viết bằng `/task-write TASK-012`, PASS `/task-review` trước khi thi công.

## 1. Mục đích & Phạm vi
`GET /api/app/v1/planner/plan-jobs/{jobId}/options` (`itinerary-api.md` v0.1 §2.4) và nối ngược vào `trip`: `Trip.planning`/`TripSummary.planning` lấy từ job thật; sửa ngày/điểm đến/ngân sách/số người khi đang tạo hoặc còn phương án chờ chọn ⇒ job `cancelled` `cancelReason = trip_changed`, phương án bị bỏ, cùng giao dịch (AC-BE-18.5); xoá chuyến đi khi job đang chạy ⇒ kết quả về sau bị bỏ (AC-BE-19.2).
**Cách nối (người dùng duyệt 13/11/2026):** port đặt trong `trip` — `trip/application/TripPlanningPort` (`planningOf`, `planningOfAll`, `cancelActive`), `planner` implement; gọi đồng bộ trong giao dịch của `TripService`. `planner` đọc `trip` qua `TripService`; `trip` không phụ thuộc lớp nào của `planner` ⇒ không vòng (rule 03 luật 4).
**Out-of-scope:** `hasItinerary` thật (cần module `itinerary`, FR-BE-36) — giữ `false`; `kind = regenerate`; `report`; chọn phương án.

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-33 (AC-BE-33.1 → 33.6) · FR-BE-18 (AC-BE-18.5, 18.7 phần CQ-TR-04) · FR-BE-19 (AC-BE-19.2) · FR-BE-21 (AC-BE-21.6, 21.7) |
| Feature | F-GD1-14 (AC-F14.8) · F-GD1-16 (AC-F16.1 → F16.3, F16.5) · F-GD1-27 |
| Contract | `itinerary-api.md` v0.1 §1.1, §2.4, §3.2 → §3.8, §4.1 · `trip-api.md` v0.1 §2.5 (bảng hiệu ứng), §3.4 `PlanningSummary` · registry dòng 31 |
| Chain | CH-008-plan-generation: TASK-008 (1/6) · TASK-009 (2/6) · TASK-010 (3/6) · TASK-011 (4/6) pipeline + AI mock · TASK-015 (5/6) job `plan-jobs` · **TASK-012 (6/6)** (chain từ 5 lên 6 task ngày 01/12/2026 khi tách TASK-011) |

## 3. Yêu cầu chức năng
- **FR-T012-1** — `GET options` ⇒ ≤3 `PlanOption` theo `rank`, `limit` 1–3, `offset` 0–2, `pagination`; job chưa `succeeded` ⇒ `409 PLANNER_JOB_NOT_COMPLETED`; phương án đã bị bỏ ⇒ `410 PLANNER_OPTIONS_DISCARDED`; job người khác ⇒ `404 PLANNER_JOB_NOT_FOUND`.
- **FR-T012-2** — Phương án chờ chọn không có hạn tự xoá (AC-BE-33.5); tạo job mới ⇒ phương án cũ bị bỏ (AC-BE-21.7).
- **FR-T012-3** — `Trip.planning` = job gần nhất chưa hết vòng đời (`queued`/`running`, hoặc `succeeded` còn phương án chờ chọn), `optionsPending` đúng; danh sách chuyến đi lấy theo lô (không N+1).
- **FR-T012-4** — `PATCH` đổi `startDate`/`endDate`/`destinationIds`/`budgetVnd`/`travelerCount` ⇒ huỷ job đang chạy (`trip_changed`) + bỏ phương án chờ chọn trong cùng giao dịch; đổi giờ đi/về, sở thích, phương tiện ⏳ không huỷ (CQ-TR-04).
- **FR-T012-5** — `DELETE` chuyến đi khi job đang chạy ⇒ bản ghi job/phương án mất theo FK, worker ghi có điều kiện nên không tạo lại gì (AC-BE-19.2).

## 4. Giao diện & Trạng thái
n/a (Backend). App `plan-compare`, `trip-detail` (chip "Có phương án mới"), `plan-generating` (mở lại thấy `planning.jobId`).

## 5. Giao diện tích hợp & Dữ liệu
Trích ở FRS đầy đủ: `itinerary-api.md` §2.4, §3.2 → §3.8; `trip-api.md` §3.4 `PlanningSummary`.

## 5b. Data model & Migration
Dùng bảng `plan_job`/`plan_option` của TASK-015. Đánh dấu "phương án đã bị bỏ" — cột mới (forward-only, additive) hoặc trạng thái trên `plan_job`: chốt ở FRS đầy đủ.

## 6. Quy tắc nghiệp vụ & Biên
Bảng hiệu ứng `trip-api.md` §2.5. Huỷ và sửa chuyến đi trong một giao dịch.

## 7. Xử lý lỗi
`PLANNER_JOB_NOT_FOUND` 404 · `PLANNER_JOB_NOT_COMPLETED` 409 · `PLANNER_OPTIONS_DISCARDED` 410 · `COMMON_VALIDATION_FAILED` 422 (`limit`/`offset`, ⏳ như TASK-005 §11).

## 8. NFR liên quan
NFR-ATP-10 (p95 < 2 giây cho `GET options`, danh sách chuyến đi).

## 9. Acceptance Criteria (EARS)
Viết ở FRS đầy đủ từ AC-BE-33.x, 18.5, 19.2, 21.6, 21.7.

## 10. Test Cases (≥3)
- [ ] Write test: `ListPlanOptionsIT` — job `succeeded` ⇒ phương án theo `rank`, đủ field §3.2; job `running` ⇒ `409`; job người khác ⇒ `404`; tạo job mới ⇒ job cũ `410`.
- [ ] Write test: `TripPlanningIT` — `GET /trip/trips/{id}` khi job chạy ⇒ `planning.jobStatus = running`; xong ⇒ `succeeded`, `optionsPending = true`; `PATCH budgetVnd` ⇒ job `cancelled` `trip_changed`, options `410`, `planning = null`; `PATCH interests` ⇒ không huỷ.
- [ ] Write test: `TripPlanningIT` — `DELETE` chuyến đi khi job `running` ⇒ `200`, sau khi worker xong không còn bản ghi nào của chuyến đi.

## 11. Giả định & Câu hỏi mở
CQ-TR-04 (đổi giờ/sở thích/phương tiện có huỷ job không) · CQ-TR-05 (xoá báo cáo phương án) · `hasItinerary` thật chờ module `itinerary` (FR-BE-36).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/trip/application/TripPlanningPort.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripResponse.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripSummaryResponse.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/TripPlanningAdapter.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/api/PlanJobController.java` — sửa
- `src/main/java/com/aitravelplanner/planner/api/dto/PlanOptionResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/TripPlanningIT.java` — tạo mới
- `docs/progress/journal/2026-11-13-task-012-plan-options.md` — tạo mới
