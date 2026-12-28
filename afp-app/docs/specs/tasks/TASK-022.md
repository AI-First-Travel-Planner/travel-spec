# TASK-022: RD-62 — Phương án AI thật: xem, báo, chọn

**Complexity**: M (ngân sách task-write: 17 file, 6 FR-T, 3 endpoint, 1 màn) · quy trình cỡ L (rule 11) · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-021-luong-ai (2/4) — TASK-021 lượt AI (`POST plan-jobs`, hỏi trạng thái; đã xong) → **TASK-022 phương án (`GET …/options`, `POST …/report`, `POST …/itinerary/selection`)** → TASK-023 xem lịch từng ngày (`GET …/itinerary`) → TASK-024 sửa lịch (`PUT …/activities`, `PATCH …/activities/{id}`). Hai phiếu sau chưa viết
**Dependencies**: TASK-021 (blocks, đã xong, PR app #37) — cần `jobId` của lượt `succeeded` và `serverTripId` trong `PlanningJob` · `itinerary-api.md` v0.11 §2.4, §2.5, §2.6, §3.2, §3.8, §3.9, §4.1 (contract, đã ký; staging có ba route, gọi không token trả `401 AUTH_TOKEN_MISSING`) — test repository dựng `ApiClient` giả như `remote_planner_repository_test.dart`
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Must còn lại" TASK-022` (22/12): `lib/core/di/data_overrides.dart` trùng TASK-016, TASK-026 (chưa làm) và TASK-004, 014, 019, 020, 021, 025 (đã xong) · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-026 · `planner_api.dart`, `plan_job_controller.dart`, `plan_job_controller_test.dart`, `planning_screen_remote_test.dart` trùng TASK-021 (đã xong) · `lib/core/models/models.dart` trùng TASK-020 (đã xong). Mỗi phiếu thêm override, hằng hoặc field riêng; làm sau thì rebase. Không chạy song song với TASK-016, TASK-026
**Trạng thái**: Đã duyệt. Cỡ L theo Sang chốt 22/12 (nháp gọn vượt ngưỡng 12 file của cỡ M). Sang chốt §11 Q1–Q3, Q5–Q6 cùng ngày. Task-review lần 1 NEEDS-FIX 5 điểm, đã sửa. Ledger `docs/progress/journal/2026-12-22-task-022-phuong-an-that.md`. Task-review lần 2 PASS (22/12). Sang duyệt 22/12. Đủ điều kiện `/implement-task`.

> ⚠️ **Contract sắp đổi (27/12/2026, CR-015, CASC-E-038, chờ Sang duyệt và App ACK):** `itinerary-api.md` v0.14 thêm `PlanOption.pace`, `rank` là thứ tự theo nhịp đi. Tên đánh số "Phương án {rank}" chỉ còn dùng khi `pace` là `null` hoặc giá trị lạ. App cần phiếu riêng; phiếu này vẫn đúng tới lúc đó.

> ⚠️ **Đổi chữ (29/12/2026, BUG-036, Sang chốt):** FR-T022-5, dòng "Đã chọn" ở bảng trạng thái, AC 6: thông báo sau khi chọn phương án nay là "Đã thêm vào Chuyến đi của tôi.", thay cho "Đã lưu lịch trình". Nguồn: `docs/progress/bugs/BUG-036.md` ở travel-connect (PR app #200). Vẫn đúng: lúc báo, màn mở ra và mọi phần còn lại.

## 1. Mục đích & Phạm vi

Từ TASK-021, chuyến tạo ở RD-31 đã có lượt AI thật trên máy chủ. Khi lượt `succeeded`, RD-62 vẫn hiện ba phương án giả do `MockPlanner` sinh trên máy, nút cờ và nút "Chọn" không gửi gì lên máy chủ. Phiếu này cho RD-62 đọc phương án thật của lượt, gửi báo phương án và chọn phương án làm lịch trình của chuyến trên máy chủ.

**Trong phạm vi**
- Đọc phương án bằng `GET …/plan-jobs/{jobId}/options`, map sang thẻ RD-62: tên đánh số, chi phí, nhãn thiếu, vượt ngân sách, ba ngày đầu, phương án thay thế.
- Nút cờ gửi `POST …/options/{optionId}/report`.
- "Chọn" gửi `POST /itinerary/trips/{tripId}/itinerary/selection`, rồi chép phương án đã map vào chuyến trên máy (`savePlan`) và mở RD-63 (Q3, Q5).
- Đủ 4 trạng thái màn và `410 PLANNER_OPTIONS_DISCARDED`.
- Interface riêng `PlanOptionsRepository`, không thêm hàm vào `PlannerRepository` (đang có 5 bản giả trong test).

**Ngoài phạm vi**
- RD-63 đọc lịch từ máy chủ (TASK-023). "Xem và chỉnh" phương án trước khi chọn (`itinerary-api.md` §2.8): nút giữ hành vi hiện có trên dữ liệu đã map, không gửi lên máy chủ.
- Chip và ô chữ "Lên lịch lại" (contract chưa có field; nút "Lên lịch lại" vẫn gửi lượt mới như TASK-021 AC-13).
- Dòng "Có N phương án, chọn một" ở Trang chủ sau khi đóng RD-62 chưa chọn (OQ-17).
- Mở RD-62 cho chuyến tạo trước TASK-025 (không có `serverTripId`): giữ đường `MockPlanner` hiện có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md:362–392`) | FR-AI-20: AC-AI-20.1, 20.2, 20.4, 20.5, 20.7, 20.8 (20.3 ngoài phạm vi, 20.6 chờ OQ-17) · FR-AI-21: AC-AI-21.1, 21.3, 21.4 (21.2 chờ OQ-18; design ghi lý do "không bắt buộc") · R-03.8, R-03.9, R-03.11, BR-01 |
| NFR | NFR-09 (`PRD.md:1247`) chỉ liên quan gián tiếp · rule 04: 4 trạng thái, nhãn dữ liệu thiếu, Idempotency-Key, không log token |
| ADR | ADR-E07 (repository giả/thật đổi bằng override) · ADR-E03 (AI qua backend; staging `INTEGRATION_AI=real` theo `registry.md` dòng 35) |
| Design | `specs/afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` §Trạng thái, §Dữ liệu hiển thị, §Tiêu chí hiển thị, §Ghi chú · export khung RD-62, RD-62b, RD-62c |
| Contract (CONSUME) | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.4, §2.5, §2.6, §3.2–3.5, §3.8, §3.9, §4.1 · `place-api.md` §3.1, §3.4 · `registry.md` dòng 37–39 |
| Backend thật | `travel-backend` `origin/main` 47385e4: `PlanJobController` (options, report), `ItineraryController` (selection), `PlanOptionService.toPlanOption` trả `id, jobId, rank, kind` + bản chụp phương án + `createdAt`, khớp §3.2, không có tên |
| TEST_PLAN | SP-02 (tạo chuyến → chờ AI → ≤3 phương án, nhãn "chưa gồm" đúng chữ) |
| Chain | TASK-021 tạo lượt, giữ `jobId` · TASK-022 dùng `jobId` · TASK-023 bỏ bước chép `savePlan` khi RD-63 đọc máy chủ |

## 3. Yêu cầu chức năng

- **FR-T022-1 Đọc phương án.** Khi `PlanJobController` báo `PlanSucceeded(jobId)` cho chuyến có `serverTripId`, RD-62 gọi `GET /api/app/v1/planner/plan-jobs/{jobId}/options?limit=3&offset=0` và hiện đúng số phương án trả về theo `rank` tăng dần. Không bù phương án giả khi ít hơn 3. Không còn gọi `MockPlanner.plan` cho lượt có `jobId` máy chủ.
- **FR-T022-2 Map phương án sang thẻ.** Mỗi `PlanOption` thành một thẻ: tên "Phương án {rank}" (Q1); tổng `costEstimate.totalVnd` kèm "Ước tính"; "cho {travelerCountUsed} người" hoặc nhãn "Tạm tính 1 người" khi `isTravelerCountAssumed`; dòng vượt ngân sách theo `isOverBudget`, `overBudgetVnd`; dòng "Ước tính chưa gồm {nhóm}" theo `notIncluded`; khi `excludesIntercityTransport` thêm "Chưa gồm chi phí di chuyển liên tỉnh"; ba ngày đầu từ `days[0..2].activities[].place.name`; "Còn N ngày nữa" với `N = calendarDays − 3` khi > 0. Thiếu giá không hiện 0.
- **FR-T022-3 Phương án thay thế.** `kind = alternative`: tiêu đề màn "Lịch gần nhất", dòng "Chưa có lịch đúng hết yêu cầu", nhãn thẻ "Phương án thay thế", dòng "{N} chỗ chưa đúng yêu cầu" và từng vi phạm theo `violations[]` (ngày, tên địa điểm theo `activityId`, loại `outside_opening_hours` hoặc `time_overlap`). Câu hỏi lại khi chọn theo AC-AI-20.8. Dùng component có sẵn, không vẽ mới (Q2).
- **FR-T022-4 Báo phương án.** Gửi tấm RD-62c ⇒ `POST …/options/{optionId}/report` với `Idempotency-Key` mới cho mỗi lần gửi từ tấm, body `{"reason": <chữ đã cắt khoảng trắng> | null}`. `201` hoặc `200` ⇒ snackbar `optionsFlagSent`, cờ của phương án đó tắt, đọc "Đã báo phương án này"; phương án không đổi. Lỗi ⇒ snackbar lỗi, cờ vẫn bấm được.
- **FR-T022-5 Chọn phương án.** Đồng ý ở hộp RD-62b ⇒ `POST /api/app/v1/itinerary/trips/{serverTripId}/itinerary/selection` body `{jobId, optionId}`, `Idempotency-Key` sinh một lần cho cặp (jobId, optionId) và giữ nguyên khi thử lại. `201` hoặc `200` ⇒ chép phương án đã map vào chuyến trên máy bằng `AppState.savePlan` (Q3), đóng RD-62 về gốc rồi mở RD-63 (`ItineraryScreen(trip: …)`) của chuyến đó, snackbar "Đã lưu lịch trình." (AC-AI-20.5, Q5). Trong lúc gửi, nút "Chọn" khoá.
- **FR-T022-6 Phương án không còn.** `410 PLANNER_OPTIONS_DISCARDED` từ bất kỳ endpoint nào ⇒ màn hiện `messageVi` của máy chủ và nút "Mở lại chuyến" (design RD-62 §Trạng thái, Q6): đóng RD-62 về gốc rồi mở RD-11 (`TripsScreen`, đã đọc staging từ TASK-019); tắt "Chọn" và cờ.

## 4. Giao diện & Trạng thái

Màn: `lib/features/itinerary_options/presentation/options_screen.dart` (RD-62), giữ bố cục hiện có. Design: `rd-62-so-sanh-3-phuong-an.md`.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương ba thẻ (MASTER §6) | Không có |
| Rỗng | Không xảy ra theo contract (không có phương án hợp lệ ⇒ 1 phương án `alternative`); `data = []` xử lý như lỗi | Thử lại |
| Lỗi | Thông báo lỗi chung (MASTER §6) | "Thử lại" gọi lại `GET options` cùng `jobId` |
| Mất mạng | Thông báo mất mạng (MASTER §6) | "Thử lại" |
| Có dữ liệu | 1–3 thẻ, thẻ đầu mở sẵn; dòng phụ "{số thật} phương án cho {nơi}" | Mở thẻ, cờ, Chọn |
| Phương án thay thế | Như FR-T022-3 | Chọn được |
| Đã chọn | RD-63 của chuyến, snackbar "Đã lưu lịch trình." | Không có |
| Đã báo | Cờ tắt, đọc "Đã báo phương án này" | Không có |
| Đang chọn | Nút "Chọn" khoá, có vòng chờ | Không có |
| Phương án không còn (410) | `messageVi` + nút "Mở lại chuyến" | Mở RD-11 |

Hộp RD-62b: "Hai phương án còn lại" đổi theo số thật (1 phương án ⇒ bỏ câu sau; 2 ⇒ "Phương án còn lại"). Câu dòng phụ `optionsSub` hiện viết cứng "3 phương án cho", đổi theo số thật.

## 5. Giao diện tích hợp & Dữ liệu

Envelope `{success, data}` / `{success:false, error}` theo `_conventions.md`; lỗi chuẩn hoá về `Failure` bằng client typed hiện có.

**5.1 `GET /api/app/v1/planner/plan-jobs/{jobId}/options`** (§2.4). Query `limit=3`, `offset=0`. Response `200`: `PlanOption[]` + `pagination`. Field App đọc (§3.2–3.5, §3.8):

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `id`, `jobId` | UUIDv7 | — | Gửi report, selection |
| `rank` | int 1–3 | — | Thứ tự, tên "Phương án {rank}" |
| `kind` | `valid` \| `alternative` | — | FR-T022-3 |
| `violations[]` | `{activityId, type}` | — | `type` ∈ `outside_opening_hours`, `time_overlap` |
| `calendarDays` | int | — | "Còn N ngày nữa" |
| `days[]` | `{date, dayIndex, activities[]}` | — | Ba ngày đầu, map `PlanDay` |
| `activities[]` | `{id, date, startTime, endTime, place, isPinned}` | — | Map `Stop` |
| `place` | `{id, type, name, price}` | — | `type` ∈ `attraction`, `lodging`, `dining`; `price.amountVnd` nullable |
| `costEstimate` | `{totalVnd, budgetVnd, isOverBudget, overBudgetVnd, isIncomplete, excludesIntercityTransport, notIncluded[], travelerCountUsed, isTravelerCountAssumed}` | — | FR-T022-2 |

Field khác (`legs`, `diningOptions`, `lodgingOptions`, `unscheduledSuggestions`, `categories`, `timezone`, `warnings`…) bỏ qua an toàn, không parse (rule 04).

**5.2 `POST /api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report`** (§2.5). Header `Idempotency-Key` bắt buộc. Request: `reason` string | null, tuỳ chọn, ⏳ ≤1.000 ký tự. Response `201`/`200`: `{reportId, tripId, optionId, createdAt}`; App chỉ cần biết thành công.

**5.3 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/selection`** (§2.6). Header `Idempotency-Key` bắt buộc. Request: `jobId` UUIDv7 bắt buộc · `optionId` UUIDv7 bắt buộc. Response `201` (chọn mới hoặc thay) / `200` (đã chọn): `Itinerary` (§3.9). App không parse thân `Itinerary` ở phiếu này (TASK-023 đọc lịch); chỉ cần 2xx.

## 5b. Data model & Migration

n/a — không lưu cục bộ. Bước chép `savePlan` ghi vào `AppState` trong bộ nhớ như hiện nay, không có CSDL. `PlanOption` (lớp giao diện trong `lib/core/models/models.dart`) thêm field nullable: `serverId`, `jobId`, `rank`, `isAlternative`, `violations`, `overBudgetVnd`, `travelerCountAssumed`, `excludesIntercity`; `MockPlanner` không phải truyền các field này.

## 6. Quy tắc nghiệp vụ & Biên

- Thứ tự thẻ theo `rank` máy chủ; App không xếp lại (AC-AI-20.1).
- Chữ nhóm chi phí (MASTER `CostSummary`): `transport` di chuyển · `lodging` nơi ở · `dining` ăn uống · `attraction_tickets` vé tham quan · `parking` gửi xe · `contingency` dự phòng. Dòng "Ước tính chưa gồm {nhóm, nhóm}" ghép theo thứ tự `notIncluded`.
- `isIncomplete = true` ⇒ thêm nhãn "Ước tính chưa đủ" (MASTER bảng nhãn) cạnh tổng tiền; `false` thì không hiện.
- Map `Activity` → `Stop`: `time`, `length` tính từ `startTime`, `endTime` (phút trong ngày); `kind` theo `place.type` (`attraction` → điểm tham quan, `dining` → ăn, `lodging` → nghỉ); `entryFee = place.price.amountVnd` (null giữ null); `pinned = isPinned`; `address` để trống vì `Place` không có địa chỉ; `id` số nguyên cục bộ theo thứ tự trong phương án (Stop dùng `int`, chỉ sống trong bộ nhớ tới TASK-023).
- `Idempotency-Key` chọn: một key cho mỗi cặp (jobId, optionId) trong phiên màn; thử lại sau lỗi mạng dùng lại key (rule 04).
- Báo: mỗi lần gửi tấm là một key mới; máy chủ tự chống trùng theo (tài khoản, `optionId`) ⇒ `200` coi như thành công.
- Phương án đã báo trong phiên màn giữ cờ tắt khi mở/đóng thẻ; mở lại màn thì không biết đã báo (contract không trả) — chấp nhận.
- Không log `jobId`, `optionId` kèm token; không log `reason`.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract §4.1) | UX |
|---|---|---|---|
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Trạng thái lỗi, nút "Mở lại chuyến" như 410 |
| `PLANNER_JOB_NOT_COMPLETED` | 409 | Lịch trình chưa tạo xong. | Trạng thái lỗi kèm "Thử lại" |
| `PLANNER_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án. | Snackbar `messageVi`, thẻ giữ nguyên |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | FR-T022-6 |
| `PLANNER_REPORT_INVALID` / fieldError `PLANNER_REPORT_REASON_TOO_LONG` | 422 | Nội dung báo chưa hợp lệ. / Lý do quá dài. | Lỗi dưới ô lý do, tấm không đóng |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. (`trip-api.md` §4) | Snackbar `messageVi`, mở RD-11 |
| Chưa đăng nhập | 401 | — | `UnauthenticatedFailure` theo luồng chung |
| Mạng / 5xx | — | — | Snackbar lỗi chung; với chọn: giữ key, cho bấm lại |

`messageEn` null ⇒ dùng `messageVi` (rule 04).

## 8. NFR liên quan

- 4 trạng thái màn có test (rule 04 DoD).
- Vùng chạm ≥48dp cho cờ, nút Chọn; chữ 130% không vỡ thẻ; cờ có mô tả cho trình đọc màn hình "Báo phương án này" / "Đã báo phương án này".
- Không log token, `reason`.

## 9. Acceptance Criteria (EARS)

1. WHEN lượt `succeeded` có `serverTripId` mở RD-62 THE SYSTEM SHALL gọi `GET …/plan-jobs/{jobId}/options?limit=3` và hiện đúng số phương án trả về theo `rank`, không bù phương án giả.
2. WHILE đang tải THE SYSTEM SHALL hiện khung xương ba thẻ; WHEN lỗi hoặc mất mạng THE SYSTEM SHALL hiện thông báo kèm "Thử lại" gọi lại cùng `jobId`.
3. WHEN hiện chi phí THE SYSTEM SHALL dùng `costEstimate` với nhãn theo AC-AI-20.2, "Ước tính chưa đủ" khi `isIncomplete` và "Chưa gồm chi phí di chuyển liên tỉnh" khi `excludesIntercityTransport`, không hiện 0 thay cho giá chưa biết.
4. WHEN phương án có `kind = alternative` THE SYSTEM SHALL hiện "Phương án thay thế", "{N} chỗ chưa đúng yêu cầu" và từng vi phạm.
5. WHEN người dùng gửi báo THE SYSTEM SHALL gửi `POST …/report` kèm `Idempotency-Key` (`reason` trống ⇒ `null`); `201`/`200` ⇒ cờ tắt, đọc "Đã báo phương án này", phương án giữ nguyên.
6. WHEN người dùng xác nhận "Chọn" THE SYSTEM SHALL gửi `POST …/itinerary/selection` `{jobId, optionId}` kèm `Idempotency-Key` giữ nguyên khi thử lại; `201`/`200` ⇒ chép phương án vào chuyến trên máy, mở RD-63 của chuyến, snackbar "Đã lưu lịch trình."
7. WHEN máy chủ trả `410 PLANNER_OPTIONS_DISCARDED` THE SYSTEM SHALL hiện `messageVi`, tắt "Chọn" và cờ, nút "Mở lại chuyến" mở RD-11.
8. WHEN hộp hỏi lại hoặc dòng phụ hiện THE SYSTEM SHALL ghi số phương án theo số thật.

## 10. Test Cases

| TC | Lớp | Tình huống | Mong đợi | AC |
|---|---|---|---|---|
| TC-01 | repo | `200` 3 phương án, `rank` 2,1,3 trong body | Danh sách theo `rank` 1,2,3; đúng path, `limit=3` | 1 |
| TC-02 | repo | `200` 1 phương án | 1 phần tử | 1 |
| TC-03 | repo | Field lạ trong `days`, `place`, `costEstimate` | Bỏ qua, không lỗi | — |
| TC-04 | repo | `409 PLANNER_JOB_NOT_COMPLETED`, `410`, lỗi mạng | `Failure` đúng loại, có `messageVi` | 2, 7 |
| TC-05 | mapper | `totalVnd 6237000`, `travelerCountUsed 3`, `notIncluded [attraction_tickets]` (ví dụ §3.8) | "Ước tính 6.237.000 đ cho 3 người", "Ước tính chưa gồm vé tham quan" | 3 |
| TC-06 | mapper | `isTravelerCountAssumed true`, `excludesIntercityTransport true`, `isOverBudget true` `overBudgetVnd 500000` | "Tạm tính 1 người", "Ước tính chưa đủ", "Chưa gồm chi phí di chuyển liên tỉnh", "Vượt ngân sách của bạn 500.000 đ" | 3 |
| TC-07 | mapper | Activity `08:30–10:30`, `place.price.amountVnd null` | `Stop.time 510`, `length 120`, `entryFee null` | 3 |
| TC-08 | màn | Đang tải / lỗi + Thử lại / mất mạng / có dữ liệu | Đủ 4 trạng thái; Thử lại gọi lại cùng `jobId` | 2 |
| TC-09 | màn | Phương án `alternative` 2 vi phạm | Nhãn "Phương án thay thế", "2 chỗ chưa đúng yêu cầu", 2 dòng vi phạm | 4 |
| TC-10 | màn | Gửi báo không lý do | Body `{"reason": null}`, header có `Idempotency-Key`; cờ tắt | 5 |
| TC-11 | màn | Chọn → lỗi mạng → Chọn lại → `201` | Hai lần gửi cùng key; `savePlan` gọi một lần; RD-63 của chuyến mở; snackbar | 6 |
| TC-12 | màn | Chọn gặp `410` | `messageVi`; nút Chọn, cờ tắt; bấm "Mở lại chuyến" mở RD-11 | 7 |
| TC-13 | màn | 2 phương án | Dòng phụ "2 phương án cho …"; hộp hỏi lại "Phương án còn lại …" | 8 |
| TC-14 | staging · EV | Có token tài khoản thử: chuyến thật → lượt `succeeded` → `GET options` | Đọc được ≥1 phương án, map không lỗi (eval rule 07; bỏ qua khi không có token) | 1, 3 |

SP-02 (TEST_PLAN): sau phiếu này, đoạn "≤3 phương án, nhãn chưa gồm" chạy trên dữ liệu thật.

## 11. Giả định & Câu hỏi mở

- Q1 (Sang chốt 22/12): tên thẻ "Phương án {rank}". Không xin field tên.
- Q2 (Sang chốt 22/12): phương án thay thế hiện chữ theo AC-AI-20.7, 20.8 bằng component có sẵn; treo rule 08 §1 cho riêng trạng thái này.
- Q3 (Sang chốt 22/12): sau selection vẫn `savePlan` bản đã map; TASK-023 bỏ bước này.
- Q5 (Sang chốt 22/12): chọn xong mở RD-63 theo AC-AI-20.5 (PRD thắng design khi vênh). Design RD-62 "Đi vào và đi ra" dòng "Trang chủ, snackbar" cần sửa bằng commit `design(rd-62)` riêng.
- Q6 (Sang chốt 22/12): 410 và `PLANNER_JOB_NOT_FOUND` dùng nút "Mở lại chuyến" mở RD-11 theo design.
- A4: mở RD-63 và RD-11 theo tiền lệ có sẵn (`options_screen.dart` đã import `itinerary/presentation/detail_screen.dart`; `trip_create` đã mở `TripsScreen`). Cạnh `itinerary_options → trips` là cạnh import mới, trái rule 03 luật 3 như các cạnh có sẵn; không đổi cấu trúc ở phiếu này.
- A1: `Place` không có địa chỉ ⇒ `Stop.address` để trống; RD-63 hiện dòng địa chỉ trống như chuyến tự thêm.
- A2: `Stop.id` là số cục bộ theo thứ tự, không phải id máy chủ; RD-57 sửa lịch trên bản chép không gửi lên máy chủ cho tới TASK-023/024.
- A3: mở lại RD-62 không biết phương án nào đã báo (contract không trả) ⇒ cờ bật lại; báo lần hai được máy chủ trả `200`, không trùng.
- Q4 (mở): chưa có tài khoản thử staging để gọi có token (như TASK-021 Q10) ⇒ TC-14 bỏ qua khi thiếu token. Đề xuất cấp một tài khoản thử dùng chung cho test staging.

## 12. Files to Create/Modify

- `lib/features/itinerary_options/domain/plan_options_repository.dart` — tạo mới
- `lib/features/itinerary_options/data/remote_plan_options_repository.dart` — tạo mới
- `lib/features/itinerary_options/data/dto/plan_option_dto.dart` — tạo mới
- `lib/features/itinerary_options/data/dto/plan_option_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/itinerary_options/data/dto/plan_option_dto.g.dart` — tạo mới (sinh)
- `lib/features/itinerary_options/data/plan_option_mapper.dart` — tạo mới
- `lib/features/itinerary_options/data/planner_api.dart` — sửa
- `lib/features/itinerary_options/state/plan_options_controller.dart` — tạo mới
- `lib/features/itinerary_options/state/plan_job_controller.dart` — sửa
- `lib/features/itinerary_options/presentation/options_screen.dart` — sửa
- `lib/core/models/models.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `test/features/itinerary_options/remote_plan_options_repository_test.dart` — tạo mới
- `test/features/itinerary_options/plan_option_mapper_test.dart` — tạo mới
- `test/features/itinerary_options/options_screen_remote_test.dart` — tạo mới
- `test/staging/plan_options_staging_test.dart` — tạo mới
- `test/features/itinerary_options/plan_job_controller_test.dart` — sửa (Type B dòng 176: `job.options` rỗng sau succeeded, Sang chốt 22/12)
- `test/features/itinerary_options/planning_screen_remote_test.dart` — sửa (chỉ thêm repository phương án giả + override, không đổi kỳ vọng; Sang chốt 22/12)
