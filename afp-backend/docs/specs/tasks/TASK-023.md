# TASK-023: Tạo lại lịch trình, giữ hoạt động cố định và đã sửa tay
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-023-regenerate (1/2) — TASK-023 phần tất định · TASK-024 (2/2) phần AI
**Dependencies**: TASK-015 (file, đã xong) — `PlanJobService`, `PlanJobRunner`, `PlanJobEntity` · TASK-011 (file, đã xong) — `PlanPipeline`, `PlanScheduler`, `PlanValidator` · TASK-016 (data, đã xong) — bảng `itinerary_activity` có `is_pinned`, `is_manually_edited`, luồng chọn phương án · F-GD1-28, F-GD1-29 (data, chưa có phiếu) — API sửa tay và ghim hoạt động; gỡ bằng fixture: test bật sẵn hai cờ trong CSDL, không cần hai API đó
**Parallel**: yes — đã kiểm bằng task-collision.sh 05/12/2026 với nhóm "Hoàn thiện": không trùng file. TASK-024 cùng chain đi sau (blocks), chưa có phiếu.

> Viết 05/12/2026. Khảo sát mã trên `travel-backend` main `c3eda0b` ước 12–16 giờ, 26 file cho toàn bộ FR-BE-35, vượt trần một phiếu. Bình chốt 05/12/2026 tách chain CH-023: phiếu này làm phần tất định (loại job, đọc hoạt động giữ lại, xếp giờ, kiểm hợp lệ, bản chụp phương án); TASK-024 làm phần AI (gửi hoạt động giữ lại cho AI theo §3.11, prompt mới, mock, adapter Gemini, eval). Ở phiếu này AI chưa biết hoạt động giữ lại; máy chủ lọc địa điểm AI chọn trùng với hoạt động giữ lại. Cùng ngày Bình duyệt phiếu, gồm tạm áp CQ-IT-06 đường (a) bằng `PLANNER_NO_OPTION` (FR-T023-6, chờ Sang chốt) và giả định A-T023-1.

## 1. Mục đích & Phạm vi
Người dùng đã có lịch trình, đổi thông tin chuyến đi (ngày, thứ tự điểm đến) rồi bấm tạo lại. Máy chủ tạo tối đa 3 phương án mới theo thông tin chuyến đi hiện tại. Hoạt động người dùng đã ghim hoặc đã sửa tay giữ nguyên ngày, giờ, địa điểm trong mọi phương án mới; phần còn lại được xếp lại. Lịch trình cũ chỉ bị thay khi người dùng chọn một phương án mới.

**In-scope:**
- Cùng endpoint `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`itinerary-api.md` §2.1): chuyến đi đã có lịch trình ⇒ job `kind = regenerate`.
- Đọc hoạt động giữ lại (`is_pinned` hoặc `is_manually_edited`) qua một cổng nội bộ từ `planner` sang `itinerary`, lúc tạo job.
- Chia ngày cho điểm đến theo thứ tự mới, có xét ngày đã có hoạt động giữ lại.
- Xếp giờ phần AI chọn vào khoảng trống quanh hoạt động giữ lại; lọc địa điểm AI chọn trùng với hoạt động giữ lại.
- Bộ kiểm hợp lệ kiểm phương án đã ghép và kiểm hoạt động giữ lại còn nguyên.
- Bản chụp phương án mang đúng hai cờ của hoạt động giữ lại, để lần chọn sau ghi lại cờ và lần tạo lại sau vẫn giữ.
- Xử lý tạm khi hoạt động giữ lại không còn chỗ trong chuyến đi mới (⏳ CQ-IT-06, §6).

**Out-of-scope:**
- Gửi hoạt động giữ lại cho AI, prompt mới, mock và adapter Gemini biết khoảng giờ đã chiếm, eval chất lượng — TASK-024.
- API sửa tay (`PUT …/itinerary`) và ghim (`PATCH …/activities/{id}/pin`) — phiếu của F-GD1-28, 29.
- Mã lỗi riêng cho xung đột ngày (cần đổi contract khi Sang chốt CQ-IT-06).
- Lưu trú, ăn uống, chặng nội thành trong phương án (chưa có ở pipeline hiện tại; AC-BE-35.4 chỉ nghiệm thu phần FR-BE-22 → 32 đã có).
- Nút tạo lại trên App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-30 (AC-F30.1 → F30.4) · F-GD1-29 (AC-F29.1, F29.2) · F-GD1-33 (AC-F33.5) · FL-20 | Could · Hoàn thiện |
| BRD | BRULE-ATP-01, 12, 15 · FR-ATP-33, 35 | |
| PRD hệ | FR-BE-35 (AC-BE-35.1 → 35.6; 35.7 ⏳ CQ-IT-06) · FR-BE-36 (thay lịch trình khi chọn) | |
| ADR | ADR-E02 Decision 3 (job nền, bảng `plan_job`) · ADR-E07 (mock-first) | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.4 §2.1, §3.1 (`PlanJob.kind`), §3.2, §4.2 · `registry.md` dòng `POST …/plan-jobs` | Không đổi endpoint, field, mã lỗi |
| Rule | `03-structure.md` luật lớp 2, 4 (hàm thuần; không đọc thẳng bảng module khác) · `07-ai-project.md` (AI đề xuất, code quyết) | |
| Design (consumer) | `afp-design/app/pages/` màn chờ tạo lịch trình, so sánh phương án | Không đổi màn |
| TEST_PLAN | (b) Unit (bộ xếp giờ, bộ kiểm) · Integration "Module + lưu trữ + adapter mock" · Eval tất định · gần SP-01, SP-02 | |
| Chain | TASK-023 (1/2) tất định — phiếu này · TASK-024 (2/2) AI — gửi hoạt động giữ lại cho AI, prompt, mock, Gemini, eval | TASK-024 cần phiếu này xong (blocks) |

## 3. Yêu cầu chức năng
- **FR-T023-1 — Loại job và hoạt động giữ lại.** Trong giao dịch tạo job, sau khi khoá chuyến đi (`lockForPlanning`), `planner` hỏi `itinerary` qua cổng `PlannerItineraryPort`. Chuyến đi chưa có lịch trình ⇒ job `initial`, như hiện nay. Đã có lịch trình ⇒ job `regenerate`, kể cả khi không có hoạt động nào cần giữ. Cổng trả danh sách hoạt động có `is_pinned` hoặc `is_manually_edited` bật: ngày lịch, `placeId`, giờ bắt đầu, giờ kết thúc, hai cờ. Danh sách này được chụp lúc tạo job và chuyển cho runner sau commit.
- **FR-T023-2 — Chia ngày theo thứ tự mới.** Ngày của hoạt động giữ lại tính theo ngày lịch, không theo `dayIndex` cũ. Điểm đến của hoạt động giữ lại là điểm đến của địa điểm. Chia ngày liền khối theo thứ tự điểm đến hiện tại, mỗi điểm đến ≥1 ngày, và mỗi ngày có hoạt động giữ lại phải thuộc đúng điểm đến của hoạt động đó. Trong các cách chia thoả điều kiện, chọn cách gần chia đều nhất (tổng chênh lệch số ngày so với `splitDays` hiện có nhỏ nhất; hoà thì chọn cách đứng trước theo thứ tự từ điển của số ngày từng điểm đến, giảm dần). Không có hoạt động giữ lại ⇒ kết quả đúng như `splitDays` hiện có.
- **FR-T023-3 — Xếp giờ quanh hoạt động giữ lại.** Mỗi phương án chép nguyên mọi hoạt động giữ lại (ngày, giờ, địa điểm, hai cờ). Địa điểm AI chọn được xếp theo thứ tự AI trả, vào khoảng trống của khung giờ ngày: không chồng hoạt động giữ lại, có khoảng đệm chặng (`unknownLegBufferMinutes`) trước và sau hoạt động liền kề, trong giờ mở cửa đã biết. Không có khoảng vừa ⇒ địa điểm bị loại với lý do `NO_FITTING_SLOT` như hiện nay. Địa điểm AI chọn trùng `placeId` của bất kỳ hoạt động giữ lại nào trong chuyến đi ⇒ loại, ghi lý do nội bộ, không đưa vào phương án.
- **FR-T023-4 — Kiểm hợp lệ lịch đã ghép.** Bộ kiểm nhận thêm danh sách hoạt động giữ lại. Phương án thiếu, lặp hoặc đổi ngày, giờ, địa điểm, cờ của một hoạt động giữ lại ⇒ không hợp lệ. Mọi kiểm tra hiện có (số ngày, ngày lịch, thứ tự điểm đến, chồng giờ, khung giờ, giờ mở cửa, ngày trống) áp lên hoạt động do AI chọn và quan hệ giữa chúng với hoạt động giữ lại. Vi phạm chỉ nằm giữa các hoạt động giữ lại với nhau, hoặc giữa một hoạt động giữ lại với khung giờ, giờ mở cửa, thời lượng chưa biết của chính nó, không làm phương án mất hợp lệ (người dùng đã chọn giữ, BRULE-ATP-01).
- **FR-T023-5 — Bản chụp, chi phí, vòng đời.** Chi phí và xếp hạng tính trên lịch đã ghép, gồm vé của hoạt động giữ lại. Bản chụp phương án ghi `isPinned`, `isManuallyEdited` đúng theo hoạt động giữ lại; hoạt động AI chọn mang hai cờ `false`. Hoạt động giữ lại nhận `id` mới trong phương án. Job `succeeded` hoặc `failed` không đổi lịch trình đang lưu; chỉ `POST …/itinerary/selection` thay lịch trình (FR-BE-36), và lịch trình sau khi chọn mang đúng hai cờ.
- **FR-T023-6 — Không còn chỗ cho hoạt động giữ lại (⏳ CQ-IT-06, tạm đường (a)).** Lúc runner chạy, có hoạt động giữ lại mà ngày không còn trong chuyến đi, hoặc địa điểm không còn trong dữ liệu điểm đến của chuyến đi, hoặc không có cách chia ngày nào thoả FR-T023-2 ⇒ job `failed` với `PLANNER_NO_OPTION`, không gọi AI, lịch trình giữ nguyên.

## 4. Giao diện & Trạng thái
Không có màn mới. App dùng lại màn chờ tạo lịch trình và so sánh phương án:
- **Loading:** job `queued`/`running` như lần tạo đầu; `kind = regenerate` trong `PlanJob`.
- **Empty:** không áp dụng (job luôn có kết quả hoặc `failure`).
- **Error:** job `failed` + `failure` (§4.2), lịch trình cũ vẫn mở được.
- **Offline:** như lần tạo đầu, App hỏi lại trạng thái khi có mạng.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, field hay mã lỗi. Trích `itinerary-api.md` v0.4:

**`POST /api/app/v1/planner/trips/{tripId}/plan-jobs`** (§2.1)
- Header: `Authorization: Bearer` (bắt buộc) · `Idempotency-Key` (bắt buộc).
- Request: `{}`.
- Response `202`: `{ success: true, data: PlanJob }`.

`PlanJob` (§3.1), field phiếu này chạm:

| Field | Kiểu | Nullable | Ghi chú |
|---|---|---|---|
| `id` | UUID | không | |
| `tripId` | UUID | không | |
| `kind` | `initial` \| `regenerate` | không | `regenerate` khi chuyến đi đã có lịch trình lúc tạo job |
| `status` | `queued` \| `running` \| `succeeded` \| `failed` \| `cancelled` | không | |
| `failure` | `{ code, messageVi, messageEn }` | có | Mã theo §4.2 |

`PlanOption.days[].activities[]` (§3.2) đã có `isPinned`, `isManuallyEdited` (boolean, không null); phiếu này ghi giá trị thật thay cho `false` cố định.

Cổng nội bộ (không phải API):
- `planner/application/PlannerItineraryPort` — `Optional<RetainedSnapshot> retainedFor(UUID tripId)`: rỗng ⇒ chưa có lịch trình; có ⇒ danh sách `RetainedActivity` (có thể rỗng).
- `planner/domain/RetainedActivity` — `record (LocalDate date, UUID placeId, LocalTime startTime, LocalTime endTime, boolean pinned, boolean manuallyEdited)`.
- `itinerary/application/PlannerItineraryAdapter` triển khai cổng bằng các repository sẵn có của `itinerary`.

## 5b. Data model & Migration
n/a — không đổi schema. `plan_job.kind` đã có CHECK `initial|regenerate` (V6); `itinerary_activity.is_pinned`, `is_manually_edited` đã có (V8). Module `planner` không đọc bảng `itinerary_*`; đọc qua cổng do `itinerary` triển khai (rule 03 luật 4).

## 6. Quy tắc nghiệp vụ & Biên
- Điều kiện `regenerate` xét tại lúc tạo job, trong khoá chuyến đi. Hoạt động đổi cờ sau khi tạo job không ảnh hưởng job đó.
- Idempotency như hiện nay: cùng key ⇒ cùng job, cùng `kind`.
- Hoạt động không ghim và chưa sửa tay (kể cả đã bỏ ghim) không được giữ; địa điểm của nó có thể được AI chọn lại (AC-BE-35.6).
- Thứ tự điểm đến lấy từ chuyến đi hiện tại, không từ lịch trình cũ (AC-BE-35.5).
- Chặng liên tỉnh và ngày liên tỉnh tính theo cách chia ngày mới như hiện nay. Hoạt động giữ lại trên ngày liên tỉnh vẫn giữ; AI chọn chỉ xếp sau chặng.
- Ngày chỉ có hoạt động giữ lại và AI không chọn gì: hợp lệ (không phải ngày trống).
- Khử trùng phương án AI giữ như hiện nay (theo lựa chọn thô của AI).
- **⏳ quyết-định-tạm CQ-IT-06** (Sang quyết). Đường (a), áp tạm: dừng lần tạo lại, job `failed` với `PLANNER_NO_OPTION` ("Bạn thử đổi ngày hoặc điểm đến"), lịch trình cũ giữ nguyên. Không đổi contract; khi Sang chốt (a) có thể thêm mã riêng (đổi contract, `CASC-E`). Đường (b): cho tạo lại khi người dùng đồng ý bỏ hoạt động ngoài ngày — cần đổi request và ngoại lệ AC-BE-35.1, làm phiếu riêng.
- Địa điểm của hoạt động giữ lại đã bị gỡ khỏi dữ liệu (OQ-BE-12 chưa chốt) xử lý như CQ-IT-06 đường (a).

## 7. Xử lý lỗi
Không có mã mới. Mã HTTP của endpoint giữ nguyên (§2.1). Mã thất bại của job dùng:

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `PLANNER_NO_OPTION` (`failure.code`) | `200` khi hỏi trạng thái | Chưa tạo được phương án nào cho chuyến đi này. Bạn thử đổi ngày hoặc điểm đến. | No itinerary option could be generated for this trip. | Báo lỗi, mở lại lịch trình cũ. Dùng cả cho FR-T023-6 (⏳ CQ-IT-06) |
| `PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, `PLANNER_PLACE_DATA_UNAVAILABLE`, `PLANNER_INTERNAL_ERROR` | `200` khi hỏi trạng thái | Theo §4.2 | Theo §4.2 | Như lần tạo đầu; lịch trình cũ giữ nguyên |
| `TRIP_NOT_FOUND` | 404 | Theo `trip-api.md` §4 | | |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Theo §4.1 | | App theo dõi job đang chạy |

## 8. NFR liên quan
- NFR-ATP-11 (tạo phương án < 60 giây): phần chia ngày và xếp giờ thêm là hàm thuần, không gọi dịch vụ ngoài; ngưỡng dừng chờ hiện có giữ nguyên.
- NFR-GD1-03 (chỉ đụng dữ liệu của chính mình): cổng chỉ đọc lịch trình của chuyến đi đã khoá và kiểm chủ.
- Coverage ≥85% cho bộ kiểm ràng buộc và bộ xếp giờ (`02-tech-stack.md`).

## 9. Acceptance Criteria (EARS)
- **AC-T023-1** — WHEN tạo job cho chuyến đi đã có lịch trình THE SYSTEM SHALL tạo job `kind = regenerate`; WHEN chưa có lịch trình THE SYSTEM SHALL tạo `kind = initial` (FR-T023-1).
- **AC-T023-2** — WHEN job `regenerate` `succeeded` THE SYSTEM SHALL đưa mọi hoạt động ghim hoặc sửa tay vào mọi phương án, đúng ngày, giờ bắt đầu, giờ kết thúc, địa điểm và hai cờ (AC-BE-35.1).
- **AC-T023-3** — WHILE job `regenerate` chưa được chọn, kể cả khi `succeeded` hoặc `failed`, THE SYSTEM SHALL giữ lịch trình đang lưu không đổi (AC-BE-35.2, 35.3).
- **AC-T023-4** — WHEN người dùng chọn một phương án của job `regenerate` THE SYSTEM SHALL thay lịch trình và giữ đúng hai cờ của hoạt động giữ lại.
- **AC-T023-5** — WHEN thứ tự điểm đến đã đổi THE SYSTEM SHALL chia ngày theo thứ tự mới và đặt mỗi ngày có hoạt động giữ lại vào đúng điểm đến của nó (AC-BE-35.5).
- **AC-T023-6** — WHEN hoạt động đã bỏ ghim và chưa sửa tay THE SYSTEM SHALL không giữ hoạt động đó (AC-BE-35.6).
- **AC-T023-7** — WHEN AI chọn địa điểm trùng một hoạt động giữ lại THE SYSTEM SHALL loại địa điểm đó khỏi phương án.
- **AC-T023-8** — WHEN phương án thiếu hoặc đổi một hoạt động giữ lại, hoặc hoạt động AI chọn chồng giờ hoạt động giữ lại THE SYSTEM SHALL coi phương án không hợp lệ (AC-BE-35.4).
- **AC-T023-9** — WHEN hoạt động giữ lại nằm ngoài ngày của chuyến đi, hoặc địa điểm không còn trong dữ liệu, hoặc không chia được ngày THE SYSTEM SHALL kết thúc job `failed` với `PLANNER_NO_OPTION`, không gọi AI, giữ lịch trình (⏳ CQ-IT-06, AC-BE-35.7).

## 10. Test Cases
**Unit — `PlanSchedulerTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | `splitDaysRetaining`: không có hoạt động giữ lại, 5 ngày, 2 điểm đến | Giống `splitDays` (3, 2) | T023-5 |
| TC-2 | 5 ngày, thứ tự mới [B, A], giữ lại của A ở ngày 2 · thêm giữ lại của B ở ngày 4 | (1, 4) · không chia được ⇒ báo xung đột | T023-5, T023-9 |
| TC-3 | 5 ngày, thứ tự [A, B], giữ lại của B ở ngày 3 | (2, 3), không phải (3, 2) | T023-5 |
| TC-4 | Ngày có giữ lại 10:00–12:00, AI chọn hai địa điểm 90 phút, đệm 30 phút, khung 08:00–20:00 | Địa điểm 1 08:00–09:30; địa điểm 2 12:30–14:00; giữ lại nguyên | T023-2 |
| TC-5 | Khoảng trống nhỏ hơn thời lượng + đệm | Địa điểm bị loại `NO_FITTING_SLOT`; giữ lại nguyên | T023-2 |

**Unit — `PlanValidatorTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-6 | Phương án thiếu một hoạt động giữ lại · đổi giờ · lặp | Không hợp lệ | T023-8 |
| TC-7 | Hoạt động AI chồng giờ hoạt động giữ lại | Không hợp lệ, `TIME_OVERLAP` | T023-8 |
| TC-8 | Hai hoạt động giữ lại chồng giờ nhau, hoạt động giữ lại ngoài giờ mở cửa, thời lượng chưa biết | Vẫn hợp lệ | T023-2 |

**Unit — `PlanPipelineTest`, `PlanOptionSnapshotFactoryTest`, `PlanningInputFactoryTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-9 | AI trả `placeId` trùng hoạt động giữ lại (cùng ngày và khác ngày) | Bị loại, không có trong phương án | T023-7 |
| TC-10 | Chi phí phương án có hoạt động giữ lại có vé | Tổng vé gồm vé hoạt động giữ lại | T023-2 |
| TC-11 | Bản chụp hoạt động giữ lại `pinned=true, manuallyEdited=false` và hoạt động AI | Cờ đúng theo nguồn; AI ⇒ cả hai `false` | T023-2 |
| TC-12 | `PlanningInputFactory` nhận danh sách rỗng | Đầu vào như hiện nay | T023-1 |

**Eval tất định — `PlanPipelineEvalTest`:** fixture đầu ra AI chọn lại địa điểm đã giữ và một ID lạ ⇒ mọi phương án còn nguyên hoạt động giữ lại, ID trùng và ID lạ bị loại (rule 07; chạy trong CI).

**Integration — `RegeneratePlanJobIT`** (Testcontainers PostGIS, AI mock, chọn phương án bằng `ItineraryTestSupport`, bật cờ bằng JDBC):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-13 | Chuyến đi chưa có lịch trình · đã có lịch trình | `kind = initial` · `kind = regenerate` | T023-1 |
| TC-14 | Có một hoạt động ghim, một hoạt động sửa tay ⇒ tạo lại ⇒ `GET …/options` | Mọi phương án chứa cả hai, đúng ngày, giờ, địa điểm, cờ | T023-2 |
| TC-15 | Job `succeeded` · job `failed` (AI mock lỗi) | `GET …/itinerary` y như trước khi tạo lại | T023-3 |
| TC-16 | Chọn phương án mới | Lịch trình thay; hai hoạt động giữ lại còn đúng cờ | T023-4 |
| TC-17 | Bỏ ghim (cờ `false`, chưa sửa tay) ⇒ tạo lại | Hoạt động không còn bắt buộc có | T023-6 |
| TC-18 | Đổi ngày chuyến đi để hoạt động ghim rơi ra ngoài | `failed` + `PLANNER_NO_OPTION`; lịch trình giữ nguyên; AI mock không được gọi | T023-9 |
| TC-19 | Đổi thứ tự điểm đến rồi tạo lại | Ngày theo thứ tự mới, hoạt động giữ lại đúng điểm đến | T023-5 |

Hồi quy: toàn bộ test planner và itinerary hiện có xanh, `kind = initial` không đổi hành vi.

## 11. Giả định & Câu hỏi mở
- ⏳ **CQ-IT-06** — Sang quyết. Áp tạm đường (a) bằng mã có sẵn `PLANNER_NO_OPTION` (§6). Chốt khác ⇒ sửa FR-T023-6 và TC-18.
- 🟡 **A-T023-1** — Vi phạm chỉ giữa các hoạt động giữ lại không chặn phương án (FR-T023-4). Lý do: sửa tay cho phép lưu chồng giờ, ngoài giờ mở cửa kèm cảnh báo (AC-F28.2, F28.3); chặn thì chuyến đi đó không bao giờ tạo lại được.
- 🟡 **A-T023-2** — Hoạt động giữ lại nhận `id` mới trong phương án; App so khớp theo ngày, giờ, địa điểm. Lịch trình bị thay toàn bộ khi chọn nên `id` cũ không còn.
- 🟡 **A-T023-3** — Ở phiếu này AI không biết hoạt động giữ lại, nên phương án có thể ít địa điểm mới hơn. TASK-024 sửa phần này.
- OQ-BE-12 (địa điểm bị gỡ khỏi dữ liệu) chưa chốt; tạm theo CQ-IT-06 đường (a).
- `registry.md` dòng `POST …/plan-jobs` ghi "`regenerate` chưa có": sửa ở PR spec riêng sau khi phiếu merge, ghi rõ AI chưa biết hoạt động giữ lại tới TASK-024.
- Kiểm qua API người dùng thật cần F-GD1-28, 29; phiếu này kiểm bằng cờ bật sẵn trong CSDL.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/application/PlannerItineraryPort.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/RetainedActivity.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/PlannerItineraryAdapter.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanJobEntity.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanJobService.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanJobRunner.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanningInputFactory.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanningInput.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanScheduler.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanValidator.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/ScheduledPlan.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/RegeneratePlanJobIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/PlanSchedulerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/PlanValidatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PipelineFixtures.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanningInputFactoryTest.java` — sửa
- `docs/progress/journal/2026-12-05-task-023-regenerate.md` — tạo mới
