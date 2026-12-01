# TASK-016: Chọn phương án làm lịch trình và xem lịch trình đã lưu
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~10h · **Session**: 1 Claude Code session
**Chain**: none (nối tiếp CH-008-plan-generation đã xong 6/6)
**Dependencies**: TASK-012 (blocks, đã xong — PR #24) — `plan_option`, `PlanOptionService`, `TripPlanningPort` · TASK-015 (data, đã xong — PR #21) — bảng `plan_job`/`plan_option` · BUG-005 (file, đã xong — PR #26) — `TripService.lockForPlanning` · TASK-010 (code, đã xong) — `CostCalculator`
**Parallel**: no — đụng `TripService.java`, `TripController.java`, `TripResponse.java`, `TripSummaryResponse.java`, `PlanPipeline.java`, `ErrorCode.java`, `ApiPaths.java`, `IdempotentExecution.java`; không còn task đang mở nào trùng file (01/12/2026), chỉ là thứ tự.

> Viết 01/12/2026 theo kế hoạch 2 tuần việc 7. Schema bám `data-model.md` §4.3, thêm một cột `itinerary.source_option_id` (§5b) — cần để trả `200` khi chọn lại cùng phương án sau khi phương án chờ chọn đã bị xoá (contract §2.6 "Idempotency").

## 1. Mục đích & Phạm vi
Người dùng chọn một phương án ⇒ phương án đó thành lịch trình của chuyến đi, các phương án còn lại bị bỏ. Mở lại chuyến đi trên bất kỳ thiết bị nào ⇒ thấy cùng lịch trình, chi phí tính theo ngân sách và số người hiện tại, có cờ lệch khi chuyến đi đã đổi.

**In-scope:**
- `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/selection` (`itinerary-api.md` §2.6), `Idempotency-Key` bắt buộc.
- `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (§2.7).
- Module mới `itinerary`: bảng `itinerary`, `itinerary_day`, `itinerary_activity`, `itinerary_leg` (V8).
- `Trip.hasItinerary` / `TripSummary.hasItinerary` thật; `PATCH` chuyến đi đã có lịch trình bật `itineraryMismatch` (logic có sẵn từ TASK-007, nay có `hasItinerary` thật); chọn phương án xoá cờ lệch.

**Out-of-scope:** sửa tay `PUT …/activities` (FR-BE-38, 39), đánh dấu cố định (FR-BE-41), `kind = regenerate` khi tạo job (FR-BE-35, TASK-018), báo phương án (FR-BE-34), lưu trú/ăn uống/chặng nội thành (FR-BE-27, 28, 29 — vẫn rỗng hoặc `unknown`), bản đồ (`route-api.md`).

**Cách nối module:** `itinerary` gọi service của `trip` (`TripService`: khoá chuyến đi, xoá cờ lệch), `planner` (`PlanOptionService.takeForSelection`: kiểm job/phương án và bỏ phương án chờ chọn), `place` (`PlaceService`), `account` (`TravelProfileService` — phương tiện hiệu lực cho nhóm gửi xe), `costing` (hàm thuần). `trip` cần biết `hasItinerary` ⇒ port `trip/application/TripItineraryPort` (`hasItinerary`, `withItinerary`), `itinerary` implement — giống `TripPlanningPort` (TASK-012), không vòng phụ thuộc (rule 03 luật 4).

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-36 (AC-BE-36.1 → 36.6) · FR-BE-37 (AC-BE-37.1 → 37.5) · FR-BE-18 (AC-BE-18.4) · FR-BE-31 (chi phí khi đọc) |
| Feature | F-GD1-16 (AC-F16.4) · F-GD1-26 (AC-F26.1 → F26.5) · F-GD1-27 (AC-F27.4) · F-GD1-24 (AC-F28.8) · F-GD1-30 (AC-F30.2) |
| Contract | `itinerary-api.md` v0.3 §2.6, §2.7, §3.3 → §3.9, §4.1 · `trip-api.md` v0.1 §3.4 (`hasItinerary`, `itineraryMismatch`) · registry 2 dòng |
| Data model | `data-model.md` §4.3 (+ `source_option_id`) |
| Consumer | afp-app `plan-compare` (chọn), `itinerary` (xem), `trip-detail`, `trip-list` (`hasItinerary`) |
| TEST_PLAN | SP-01 (chọn phương án → lịch trình lưu), SP-02 (mở lại lịch trình) |

## 3. Yêu cầu chức năng
- **FR-T016-1** — `POST selection` `{ jobId, optionId }`: chuyến đi không có/của người khác ⇒ `404 TRIP_NOT_FOUND`. Lịch trình hiện có được tạo từ đúng `optionId` này ⇒ `200` + lịch trình hiện tại (không ghi gì). Ngược lại kiểm job: không có, id hỏng, hoặc không thuộc chuyến đi ⇒ `404 PLANNER_OPTION_NOT_FOUND`; `cancelled` ⇒ `410 PLANNER_OPTIONS_DISCARDED`; `queued`/`running`/`failed` ⇒ `409 PLANNER_JOB_NOT_COMPLETED`; `succeeded` mà không còn phương án nào ⇒ `410`; `optionId` không thuộc job ⇒ `404 PLANNER_OPTION_NOT_FOUND`. Thiếu field hoặc không phải UUID ⇒ `422 COMMON_VALIDATION_FAILED`.
- **FR-T016-2** — Chọn hợp lệ ⇒ trong **một giao dịch**: (a) khoá dòng chuyến đi (`FOR UPDATE`); (b) xoá mọi phương án chờ chọn của job (AC-F16.4); (c) chưa có lịch trình ⇒ tạo `version = 1`; có rồi ⇒ thay ngày/hoạt động/chặng, `version` cũ + 1, giữ `id` (AC-F30.2); (d) `trip.itinerary_mismatch = false`, lý do rỗng; (e) chốt `Idempotency-Key`. Trả `201 Itinerary`.
- **FR-T016-3** — Lịch trình lưu từ bản chụp phương án: ngày, hoạt động (giữ `id`, `place.id`, giờ, `isPinned`, `isManuallyEdited`), chặng (giữ `id`), `diningOptions`, `unscheduledSuggestions`, `lodgingOptions` (jsonb), `sourceOptionKind` = `kind` của phương án, `timezone`.
- **FR-T016-4** — `GET itinerary`: chuyến đi không có/của người khác ⇒ `404 TRIP_NOT_FOUND`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`. Trả `Itinerary` §3.9: `place` của hoạt động đọc từ dữ liệu địa điểm hiện tại theo `place.id`; `warnings` tính lại khi đọc (§6); `costEstimate` tính lại theo `budgetVnd`, `travelerCount` hiện tại của chuyến đi (AC-BE-37.3), `calculatedAt` = lúc đọc; `mismatch` lấy từ `trip.itinerary_mismatch*` (AC-BE-37.4); `days` theo phương án đã chọn, không đổi theo chuyến đi.
- **FR-T016-5** — `Trip.hasItinerary` (chi tiết, `PATCH`) và `TripSummary.hasItinerary` (danh sách, theo lô — không N+1) = chuyến đi có dòng `itinerary`. Sau khi chọn: `hasItinerary = true`, `itineraryMismatch = false`, `planning = null` (AC-BE-36.5).
- **FR-T016-6** — `PATCH` chuyến đi đổi ngày/điểm đến khi đã có lịch trình ⇒ `itineraryMismatch = true` + lý do (TASK-007, `ItineraryMismatch.merge`); lịch trình giữ nguyên. `PATCH` đọc chuyến đi bằng `FOR UPDATE` để không đua với chọn phương án (§6).
- **FR-T016-7** — Xoá chuyến đi ⇒ lịch trình mất theo FK cascade (AC-BE-19.2).

## 4. Giao diện & Trạng thái
Backend, không có màn. Consumer:
| Màn App | Dùng | Trạng thái |
|---|---|---|
| `plan-compare` | `POST selection` | `201`/`200` ⇒ mở `itinerary` · `410` ⇒ tải lại chuyến đi/lịch trình · `409` ⇒ về `plan-generating` |
| `itinerary` | `GET itinerary` | `404 ITINERARY_NOT_FOUND` ⇒ về chuyến đi · `mismatch.isMismatched` ⇒ banner lệch + gợi ý tạo lại |
| `trip-detail`, `trip-list` | `hasItinerary` | `true` ⇒ nút "Xem lịch trình" |

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/selection`
Header `Authorization: Bearer`, `Idempotency-Key`. Body `{ "jobId": UUIDv7, "optionId": UUIDv7 }`. Response `201` (chọn mới hoặc thay) / `200` (đã chọn đúng phương án này) — `{ success: true, data: Itinerary }`. Cùng key ⇒ phát lại đúng status + body cũ.

### 5.2 `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`
Response `200` — `{ success: true, data: Itinerary }`.

### 5.3 `Itinerary` (§3.9 — trích, không thêm field)
`tripId` · `version` ≥ 1 · `sourceOptionKind` `valid`\|`alternative` · `timezone` · `mismatch { isMismatched, reasons[] }` · `days` `Day[]` (§3.3: `date`, `dayIndex`, `destinationId`, `isIntercityTravelDay`, `activities`, `legs`, `diningOptions`) · `unscheduledSuggestions` · `lodgingOptions` · `costEstimate` (§3.8) · `selectedAt`, `updatedAt` ISO UTC. Mọi field có mặt kể cả khi `null`. `Activity` §3.4 (`warnings[] = { type, relatedActivityId }`), `Leg` §3.6.

## 5b. Data model & Migration
`V8__itinerary.sql` (module `itinerary`), bám `data-model.md` §4.3:
- `itinerary` — `id uuid PK` · `trip_id uuid NOT NULL UNIQUE → trip ON DELETE CASCADE` · `version integer NOT NULL CHECK ≥ 1` · `source_option_kind varchar(16)` CHECK `valid|alternative` · **`source_option_id uuid NOT NULL`** (không FK — phương án bị xoá ngay khi chọn) · `timezone varchar(64)` · `unscheduled_suggestions jsonb` · `lodging_options jsonb` · `selected_at`, `updated_at timestamptz`.
- `itinerary_day` — `id` · `itinerary_id → itinerary ON DELETE CASCADE` · `day_date date` · `day_index smallint CHECK ≥ 1` · `destination_id → destination` · `is_intercity_travel_day boolean` · `dining_options jsonb`. `UNIQUE (itinerary_id, day_date)`, `UNIQUE (itinerary_id, day_index)`.
- `itinerary_activity` — `id` · `day_id → itinerary_day ON DELETE CASCADE` · `place_id uuid NOT NULL` (chưa FK — chưa có bảng `place`) · `start_time`, `end_time time` CHECK `end_time > start_time` · `is_pinned`, `is_manually_edited boolean` · `created_at`, `updated_at`. Index `(day_id, start_time)`.
- `itinerary_leg` — `id` · `day_id → itinerary_day ON DELETE CASCADE` · `scope` CHECK `intracity|intercity` · `from_activity_id`, `to_activity_id → itinerary_activity ON DELETE CASCADE` (NULL được) · `from_destination_id`, `to_destination_id → destination` · `transport_mode varchar(32)` (NULL được — v0.3) · `duration_minutes`, `distance_meters integer`, `cost_vnd bigint` (NULL = chưa xác định) · `source varchar(64)` · `is_estimate boolean` · `source_updated_at timestamptz` · `route_status` CHECK `available|unavailable`.
- Không lưu chi phí và cảnh báo — tính khi đọc. `version` không dùng `@Version` của JPA: mọi lần ghi lịch trình giữ khoá dòng chuyến đi.

## 6. Quy tắc nghiệp vụ & Biên
- **Ba câu hỏi giao dịch:**
  1. *Chết giữa chừng* — mọi bước FR-T016-2 cùng một giao dịch với bản ghi idempotency (`IdempotentExecution`): commit đủ hoặc không có gì; phương án chờ chọn chỉ mất khi lịch trình đã ghi.
  2. *Hai request chồng nhau* — chọn phương án, `PATCH` chuyến đi, tạo job đều khoá dòng `trip` trước khi đọc ⇒ chạy lần lượt. Hai thiết bị chọn hai phương án khác nhau của cùng job: request sau thấy phương án đã bị xoá ⇒ `410`; cùng phương án ⇒ `200`. `PATCH` chạy trước chọn đổi ngày ⇒ phương án bị bỏ ⇒ chọn nhận `410`; chọn chạy trước ⇒ `PATCH` thấy `hasItinerary = true` ⇒ bật cờ lệch. `UNIQUE (trip_id)` chặn hai lịch trình nếu khoá bị bỏ qua.
  3. *Ghi lỗi* — lỗi CSDL bất kỳ ⇒ rollback cả giao dịch, bản ghi idempotency bị xoá (5xx) để gửi lại được; lịch trình cũ và phương án chờ chọn giữ nguyên.
- Chọn phương án **không** tăng `trip.version`, không đổi `trip.updated_at` (chỉ xoá cờ lệch).
- **Cảnh báo khi đọc** (cùng quy tắc bộ kiểm TASK-009, chỉ để cảnh báo): theo từng ngày, xếp theo `startTime`; bắt đầu trước giờ kết thúc muộn nhất của các hoạt động trước ⇒ `time_overlap` + `relatedActivityId` hoạt động đó; địa điểm đóng cửa ngày đó hoặc giờ đã biết không phủ khung giờ hoạt động ⇒ `outside_opening_hours`; giờ mở cửa `unknown` ⇒ `opening_hours_unknown`. Phương án thay thế có vi phạm ⇒ thành đúng các cảnh báo này (AC-BE-36.4).
- **Chi phí khi đọc** dùng chung cách dựng đầu vào với pipeline (TASK-011): lưu trú theo chuỗi ngày liền của từng điểm đến trong `days`, giá chưa có; ăn uống mỗi ngày giá chưa có; vé = giá vé/người của từng hoạt động; chặng nội thành = số cặp hoạt động liền kề, giá chưa có; nhóm gửi xe theo phương tiện hiệu lực (chuyến đi ⇒ hồ sơ); số người hiện tại (`null` ⇒ tạm tính 1).
- Chặng trong ngày: chặng `intercity` trước, rồi theo giờ bắt đầu của hoạt động đầu chặng.
- Địa điểm của hoạt động không còn trong dữ liệu (OQ-BE-12, chưa xảy ra với dữ liệu mock) ⇒ lỗi `500`, ghi log `placeId` — chờ OQ-BE-12.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX App |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | (`trip-api.md` §4) | | Về danh sách |
| `PLANNER_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án. | Option not found. | Tải lại chuyến đi |
| `PLANNER_JOB_NOT_COMPLETED` | 409 | Lịch trình chưa tạo xong. | The job has not completed yet. | Về `plan-generating` |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | These options are no longer available. Please reopen the trip. | Tải lại lịch trình |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Về chuyến đi |
| `COMMON_VALIDATION_FAILED` | 422 | (`account-api.md` §4.1) | | |

## 8. NFR liên quan
NFR-ATP-10 (p95 < 2 giây cho `GET itinerary`, `POST selection` và danh sách chuyến đi — `hasItinerary` lấy theo lô).

## 9. Acceptance Criteria (EARS)
- **AC-T016-1** (AC-BE-36.1) — WHEN chọn phương án 2 trong 3 THE SYSTEM SHALL trả `201`, lịch trình có đúng ngày/hoạt động của phương án 2 và không còn dòng `plan_option` nào của job.
- **AC-T016-2** (AC-BE-36.2) — WHEN chuyến đi chưa có lịch trình THE SYSTEM SHALL đặt `version = 1`; WHEN đã có và chọn phương án của job mới THE SYSTEM SHALL thay lịch trình, `version` cũ + 1.
- **AC-T016-3** (AC-BE-36.3) — WHEN gửi lại cùng `Idempotency-Key` THE SYSTEM SHALL phát lại `201` cũ; WHEN key khác cùng `optionId` đã chọn THE SYSTEM SHALL trả `200` lịch trình hiện tại, `version` không đổi.
- **AC-T016-4** (AC-BE-36.4) — WHEN phương án được chọn có hoạt động ngoài giờ mở cửa hoặc chồng giờ THE SYSTEM SHALL gắn cảnh báo `outside_opening_hours`/`time_overlap` lên hoạt động đó và `sourceOptionKind` theo phương án.
- **AC-T016-5** (AC-BE-36.5) — WHEN chọn xong THE SYSTEM SHALL trả `Trip.hasItinerary = true`, `itineraryMismatch = false`, `planning = null`.
- **AC-T016-6** (AC-BE-36.6) — WHEN chọn phương án khác của job đã có phương án được chọn THE SYSTEM SHALL trả `410`; job chưa xong ⇒ `409`; `optionId` không thuộc job ⇒ `404 PLANNER_OPTION_NOT_FOUND`.
- **AC-T016-7** (AC-BE-37.1, 37.2) — WHEN `GET` lịch trình đã lưu THE SYSTEM SHALL trả cùng ngày, hoạt động, giờ như lúc chọn, với bất kỳ phiên nào của cùng tài khoản.
- **AC-T016-8** (AC-BE-37.3) — WHEN đổi `travelerCount` 2 → 4 sau khi chọn THE SYSTEM SHALL giữ hoạt động và trả `costEstimate.travelerCountUsed = 4`.
- **AC-T016-9** (AC-BE-37.4) — WHEN đổi ngày chuyến đi sau khi có lịch trình THE SYSTEM SHALL trả `mismatch = { isMismatched: true, reasons: ["dates_changed"] }`, `days` vẫn theo phương án đã chọn.
- **AC-T016-10** (AC-BE-37.5) — WHEN chuyến đi chưa chọn phương án THE SYSTEM SHALL trả `404 ITINERARY_NOT_FOUND`; chuyến đi của người khác ⇒ `404 TRIP_NOT_FOUND`.

## 10. Test Cases
- [ ] `ItinerarySelectionIT` — chọn phương án 2 ⇒ `201`, `version = 1`, ngày/hoạt động khớp phương án, `plan_option` của job trống, chuyến đi `hasItinerary = true`, `planning = null`; danh sách chuyến đi `hasItinerary = true`.
- [ ] `ItinerarySelectionIT` — cùng key ⇒ `201` phát lại; key khác cùng `optionId` ⇒ `200`, `version = 1`; key khác `optionId` khác của cùng job ⇒ `410`.
- [ ] `ItinerarySelectionIT` — job `running` ⇒ `409`; job `cancelled` ⇒ `410`; `optionId` lạ ⇒ `404 PLANNER_OPTION_NOT_FOUND`; job của chuyến đi khác ⇒ `404 PLANNER_OPTION_NOT_FOUND`; chuyến đi người khác ⇒ `404 TRIP_NOT_FOUND`; body thiếu `optionId` ⇒ `422`.
- [ ] `ItinerarySelectionIT` — tạo job mới khi đã có lịch trình, chọn ⇒ `201`, `version = 2`, lịch trình cũ bị thay; cờ lệch đang bật ⇒ về `false`.
- [ ] `ItinerarySelectionIT` — hai request chọn hai phương án khác nhau cùng lúc ⇒ đúng một `201`, request kia `410`; chỉ một dòng `itinerary`.
- [ ] `ItinerarySelectionIT` — lỗi CSDL khi ghi lịch trình (trigger thử) ⇒ `500`, phương án chờ chọn còn nguyên, không có `itinerary`, gửi lại cùng key thành công.
- [ ] `ItineraryQueryIT` — `GET` sau khi chọn ⇒ cùng ngày, hoạt động, giờ; đủ field §3.9; `PATCH travelerCount` 2 → 4 ⇒ `costEstimate.travelerCountUsed = 4`, hoạt động giữ nguyên; `PATCH` ngày ⇒ `mismatch.isMismatched = true`, `reasons = ["dates_changed"]`, `days` cũ; chưa chọn ⇒ `404 ITINERARY_NOT_FOUND`; người khác ⇒ `404 TRIP_NOT_FOUND`; xoá chuyến đi ⇒ không còn dòng `itinerary`.
- [ ] `ActivityWarningsTest` — chồng giờ ⇒ `time_overlap` + `relatedActivityId`; ngoài giờ mở cửa đã biết ⇒ `outside_opening_hours`; ngày đóng cửa ⇒ `outside_opening_hours`; giờ chưa biết ⇒ `opening_hours_unknown`; trong giờ ⇒ rỗng.
- [ ] `PlanCostInputsTest` — chuỗi ngày 2 điểm đến ⇒ lưu trú theo từng điểm đến; số chặng nội thành = cặp hoạt động liền kề; pipeline cho cùng kết quả như trước khi tách.

Map TEST_PLAN: SP-01, SP-02.

## 11. Giả định & Câu hỏi mở
- **`source_option_id`** — cột thêm so với `data-model.md` §4.3 (cập nhật cùng PR spec): không có cột này thì không phân biệt được "chọn lại đúng phương án đã chọn" (`200`) với "phương án đã bị bỏ" (`410`) sau khi `plan_option` bị xoá.
- **Job không có/không thuộc chuyến đi** ⇒ `404 PLANNER_OPTION_NOT_FOUND` (contract §2.6 không liệt kê `PLANNER_JOB_NOT_FOUND`).
- **Job `failed`** ⇒ `409` như `GET options` (TASK-012 §11).
- **OQ-BE-12** — địa điểm của hoạt động bị gỡ khỏi dữ liệu: tạm `500`.
- **Phương tiện hiệu lực** cho nhóm gửi xe đọc lại từ chuyến đi + hồ sơ lúc đọc (không lưu) — đổi hồ sơ thì nhóm gửi xe theo hồ sơ mới.
- **`kind = regenerate`** khi tạo job lúc đã có lịch trình: TASK-018.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V8__itinerary.sql` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/SelectionRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ItineraryResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/SelectedOption.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/TripItineraryAdapter.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityWarnings.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/persistence/*` — tạo mới (4 entity + 4 repository)
- `src/main/java/com/aitravelplanner/costing/application/PlanCostInputs.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa (dùng `PlanCostInputs`)
- `src/main/java/com/aitravelplanner/planner/application/PlaceInputMapper.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa (`takeForSelection`)
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — sửa (`placesByIds`)
- `src/main/java/com/aitravelplanner/trip/application/TripItineraryPort.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/persistence/TripRepository.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/TripController.java`, `dto/TripResponse.java`, `dto/TripSummaryResponse.java` — sửa
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotentExecution.java` — sửa (status theo kết quả)
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java`, `ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySelectionIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityWarningsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/costing/application/PlanCostInputsTest.java` — tạo mới
- `docs/db/MIGRATIONS.md` — sửa (V8)
- `docs/progress/journal/2026-12-01-task-016-itinerary.md` — tạo mới
