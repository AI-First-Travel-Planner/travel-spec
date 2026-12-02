# TASK-011: Pipeline sinh phương án (AI mock)
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (4/6)
**Dependencies**: TASK-008 (blocks) — ứng viên lấy qua `PlaceService.placesOf` (đã trên `main`, PR #12) · TASK-009 (blocks) — `PlanScheduler`, `PlanValidator`, `TripFrame`, `SchedulablePlace` (đã trên `main`, PR #18) · TASK-010 (blocks) — `CostCalculator`, `PlanRanker` (đã trên `main`, PR #19). Cả ba đã xong ⇒ không còn chặn.
**Parallel**: no — đụng `src/main/resources/application.yaml` với TASK-008 (đã xong) và TASK-015 (kế tiếp, `blocks` bởi task này) — đã kiểm bằng task-collision.sh 01/12/2026; trùng chỉ là thứ tự.

> ➡️ **Con trỏ 02/12/2026 → TASK-018** (phiếu này đã ship, đóng băng). Bị thay: phần "`INTEGRATION_AI = real` ⇒ không khởi động" ở FR-T011-2, AC-T011-14, §10 `AiIntegrationConfigTest`; FR-T011-5, AC-T011-11 và §7 dòng `PLANNER_AI_UNAVAILABLE` — lỗi không thử lại được (4xx, bị chặn an toàn) thì không gọi lần hai. **Vẫn đúng**: schema §5.1/§5.2, `mock` + `prod` không khởi động, thử lại 1 lần với lỗi mạng/5xx/sai schema, mọi quy tắc pipeline còn lại.

> Viết lại từ phiếu khung 13/11/2026. Bước 0 (01/12/2026): phiếu khung ~28 file khi tính đủ file phải có ⇒ vượt trần 24 file ⇒ tách làm hai, Bình duyệt 01/12/2026: **TASK-011** pipeline sinh phương án chạy trọn trong bộ nhớ (task này) và **TASK-015** job tạo phương án (`POST`/`GET plan-jobs`, `V6__plan_job.sql`, chạy nền). Test Cases của phiếu khung giữ nguyên, chia theo phần việc: `PlanningInputFactoryTest`, `PlanPipelineEvalTest` ở đây; `CreatePlanJobIT`, `PlanJobLifecycleIT` sang TASK-015. Phiếu TASK-008/009/010 đã ship nên đóng băng, vẫn ghi chain `(i/5)`; TASK-012 cập nhật lên `(6/6)`.

## 1. Mục đích & Phạm vi
Lần đầu nối các mảnh của luồng tạo phương án (FL-07) thành một đường chạy được: từ chuyến đi đã lưu + hồ sơ du lịch ⇒ đầu vào lập lịch ⇒ danh sách ứng viên ⇒ AI (bản mock) chọn ID theo ngày/buổi ⇒ lọc ID lạ ⇒ xếp giờ ⇒ kiểm ⇒ tính chi phí ⇒ xếp hạng ⇒ 0–3 phương án. Chạy trọn trong bộ nhớ, đồng bộ, không endpoint, không CSDL. TASK-015 gọi pipeline này trong job nền và lưu kết quả.

**In-scope:**
- Hàm thuần `PlanningInputFactory` (FR-BE-20): `Trip` + `TravelProfile` ⇒ `PlanningInput` theo giá trị hiệu lực `trip-api.md` §3.3.
- Adapter AI `PlannerModel` (interface) + `MockPlannerModel` tất định trong `integrations/ai/` (ADR-E07 mock-first); chọn bản bằng `INTEGRATION_AI` (`mock` mặc định), `real` hoặc `mock` + profile `prod` ⇒ không khởi động.
- Schema vào/ra AI (FR-AI-02): vào = cột "Gửi" §3.11; ra = phương án → ngày → buổi → danh sách ID, không có giờ, giá, chi phí, cờ hợp lệ.
- `PlanPipeline` (FR-BE-22): nạp ứng viên → gọi AI (thử lại 1 lần) → lọc ID lạ + ghi lý do → xếp giờ (TASK-009) → kiểm (TASK-009) → chi phí (TASK-010) → xếp hạng (TASK-010) → ≤3 phương án `valid`; báo giai đoạn cho người gọi (để TASK-015 ghi `stage`).
- Eval tất định (rule 07): `PlanPipelineEvalTest` + fixture ở `evals/fixtures/`.

**Out-of-scope:**
- Endpoint, bảng `plan_job`/`plan_option`, chạy nền, ngưỡng 55 giây toàn job, khởi động lại ⇒ TASK-015.
- Bản thật `PlannerModel`, prompt trong `prompts/` ⇒ sau ADR-E03 `Accepted` (không SDK — hard rule #5).
- Lần gọi sửa khi vi phạm (AC-BE-22.5) và phương án thay thế (FR-BE-25) — chưa có ⇒ ứng viên không qua bộ kiểm bị bỏ.
- Bản ghi chạy AI `generation_run` (FR-AI-04) — ⏳ chờ ADR-E03 (xem §11); pipeline trả dấu vết trong bộ nhớ.
- Sắp ứng viên theo mức phù hợp sở thích (FR-BE-26), lưu trú/ăn uống (FR-BE-27, 28), chặng thật (FR-BE-29) ⇒ chặng, lưu trú, ăn uống `unknown`.
- `kind = regenerate`, hoạt động cố định/sửa tay (F-GD1-29, 30) — chưa có module `itinerary`.

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-20 (AC-BE-20.1 → 20.7) · FR-BE-22 (AC-BE-22.2 → 22.4, 22.6, 22.7) · FR-AI-01 (AC-AI-01.1, 01.2, 01.5) · FR-AI-02 (AC-AI-02.1 → 02.4) · FR-AI-03 (AC-AI-03.1, 03.3, 03.4, 03.6) |
| Feature | F-GD1-12, 13, 14 · FL-07 |
| BRD | R-01, R-02, R-06 · BRULE-ATP-05, 06, 07, 10, 27, 29 |
| NFR | NFR-AI-02 (dữ liệu gửi đi) · AC-AI-04.5 (log không chứa prompt/đầu ra AI) |
| ADR | ADR-E03 (*Proposed* — không SDK, chỉ mock) · ADR-E07 mock-first (*Proposed*) · ADR-E02 (Accepted) |
| Architecture | §2 module `planner`, `integrations` · §3 sơ đồ tuần tự tạo phương án · §5 bảng adapter dòng "AI sinh phương án — `PlannerModel`" |
| Contract | `itinerary-api.md` v0.1 §3.2 → §3.5, §3.8, §3.11 (đọc kèm v0.2 ở travel-spec PR #25 — định nghĩa phương án hợp lệ, công thức chi phí theo PRD-GD1 v2.2) · `trip-api.md` v0.1 §3.3 · `place-api.md` v0.1 §3.1, §5 |
| TEST_PLAN | SP-01 (staging + mock AI — phần pipeline) · (b) Eval tất định · (c) "Prompt gửi AI không chứa email, họ tên" |
| Eval | EVAL-02 (không phương án `valid` nào có vi phạm) · EVAL-03 (ID ngoài danh sách bị loại) |
| Chain | CH-008-plan-generation: TASK-008 (1/6) địa điểm mock · TASK-009 (2/6) xếp giờ + bộ kiểm · TASK-010 (3/6) chi phí + xếp hạng · **TASK-011 (4/6) pipeline + AI mock** · TASK-015 (5/6) job `plan-jobs` + lưu phương án · TASK-012 (6/6) danh sách phương án + nối `trip` |

## 3. Yêu cầu chức năng
- **FR-T011-1 — Đầu vào lập lịch (FR-BE-20).** `PlanningInputFactory.from(Trip, TravelProfile, Instant now)` là hàm thuần, không ghi gì. Ra `PlanningInput`: id chuyến đi, điểm đến theo thứ tự, ngày đi, số ngày lịch, múi giờ, ngân sách, giờ đi/về, thời điểm tạo theo giờ địa phương, số người dùng để tính + cờ tạm tính, sở thích hiệu lực + cờ "dùng địa điểm phổ biến", phương tiện hiệu lực (có thể rỗng). Giá trị hiệu lực theo `trip-api.md` §3.3: trường của chuyến đi thắng hồ sơ; chuyến đi trống thì lấy hồ sơ; cả hai trống ⇒ sở thích rỗng + cờ phổ biến, phương tiện rỗng; `travelerCount = null` ⇒ 1 người + cờ tạm tính.
- **FR-T011-2 — Adapter AI (FR-AI-01).** `integrations/ai/PlannerModel` là cửa duy nhất tới AI; module nghiệp vụ không import SDK. `MockPlannerModel` tất định (cùng yêu cầu ⇒ cùng đầu ra), chọn kịch bản theo `budgetVnd` (§6). `AiIntegrationConfig` chọn bản theo `app.integration.ai.mode` (`INTEGRATION_AI`, mặc định `mock`): `real` ⇒ không khởi động (chưa có bản thật — ADR-E03); `mock` + profile `prod` ⇒ không khởi động (AC-AI-01.2).
- **FR-T011-3 — Schema vào/ra (FR-AI-02).** Yêu cầu gửi AI chỉ gồm cột "Gửi" `itinerary-api.md` §3.11 (§5.1); không có email, mã tài khoản, mã danh tính IdP, tuổi, phong cách, id chuyến đi. Đầu ra (§5.2) chỉ gồm lựa chọn ID theo ngày → buổi; không có giờ, giá, chi phí, xếp hạng, cờ hợp lệ. Đầu ra sai schema (thiếu phương án, số ngày khác số ngày lịch, buổi lạ) tính là lỗi AI.
- **FR-T011-4 — Pipeline (FR-BE-22).** `PlanPipeline.run(PlanningInput, StageListener)`: (1) `loading_place_data` — lấy ứng viên mọi điểm đến qua `PlaceService.placesOf`; không có địa điểm tham quan nào ⇒ thất bại `PLANNER_PLACE_DATA_UNAVAILABLE`; (2) `generating_candidates` — gọi `PlannerModel`; (3) `validating_and_costing` — mỗi phương án AI: loại ID không thuộc danh sách ứng viên của **điểm đến của đúng ngày đó** (ghi lý do vào dấu vết), dựng `DaySelection` theo `PlanScheduler.splitDays` (ngày đổi điểm đến có chặng liên tỉnh `durationMinutes = null`), xếp giờ, kiểm; chỉ phương án `isValid` mới tính chi phí; xếp hạng ≤3. Báo `stage` qua `StageListener` đúng thứ tự `analyzing_request` → `loading_place_data` → `generating_candidates` → `validating_and_costing`.
- **FR-T011-5 — Lỗi AI (FR-AI-03).** `PlannerModel` ném lỗi hoặc trả sai schema ⇒ thử lại đúng 1 lần (⏳ OQ-22); vẫn lỗi ⇒ thất bại `PLANNER_AI_UNAVAILABLE`, không trả phương án nào. 0 phương án hợp lệ ⇒ thất bại `PLANNER_NO_OPTION` (⏳ tới khi có FR-BE-25). Thất bại là kết quả có kiểu (`PlanGenerationException` mang `code`), không phải phương án rỗng.
- **FR-T011-6 — Tất định và chặn dữ liệu (AC-BE-22.7, AC-AI-04.5).** Cùng `PlanningInput`, cùng ứng viên, cùng đầu ra AI, cùng `idSupplier` ⇒ kết quả giống hệt (thứ tự, giờ, chi phí). Không log yêu cầu gửi AI hay đầu ra AI; log chỉ có id chuyến đi, số ứng viên, số ID bị loại, số phương án.

## 4. Giao diện & Trạng thái
n/a — không có endpoint, không màn. Giai đoạn `stage` báo ra để TASK-015 ghi vào `PlanJob` (App màn `plan-generating` đọc qua `GET plan-jobs/{jobId}`).

## 5. Giao diện tích hợp & Dữ liệu
Không chạm API của App. Hai giao diện nội bộ dưới đây là schema vào/ra AI (FR-AI-02); bản thật sau ADR-E03 phải giữ đúng shape này (đổi ⇒ sửa phiếu + eval).

### 5.1 `PlannerRequest` — gửi AI (`itinerary-api.md` §3.11 cột "Gửi")
| Field | Kiểu | Ghi chú |
|---|---|---|
| `destinations` | `{ destinationId: UUID, name: string, order: integer }[]` | Theo thứ tự chuyến đi |
| `startDate`, `endDate` | `YYYY-MM-DD` | |
| `calendarDays` | integer | |
| `days` | `{ dayIndex: integer, date: YYYY-MM-DD, destinationId: UUID, windowStart: HH:mm \| null, windowEnd: HH:mm \| null }[]` | Điểm đến từng ngày theo `splitDays`; khung giờ theo `TripFrame.windowOf` (null = ngày không có giờ) |
| `budgetVnd` | integer | |
| `travelerCount` | integer | Số người dùng để tính (1 khi tạm tính) |
| `interests` | `Interest[]` | Sở thích hiệu lực, có thể rỗng |
| `usePopularPlaces` | boolean | `true` khi sở thích hiệu lực rỗng |
| `transportMode` | `TransportMode \| null` | Phương tiện hiệu lực |
| `candidates` | `{ id, destinationId, name, type, interestTags, openingHours, visitDurationMinutes, priceVnd }[]` | Chỉ địa điểm thuộc điểm đến của chuyến đi (AC-BE-22.6); `openingHours`, `visitDurationMinutes`, `priceVnd` thiếu ⇒ `null` |

Không có: email, mã tài khoản, mã danh tính IdP, tuổi, phong cách, id chuyến đi, lý do báo phương án, dữ liệu tài khoản khác.

### 5.2 `PlannerResponse` — AI trả
| Field | Kiểu | Ghi chú |
|---|---|---|
| `options` | `{ days: { dayIndex: integer, morning: UUID[], afternoon: UUID[], evening: UUID[] }[] }[]` | 1–3 phương án; mỗi phương án đúng `calendarDays` ngày; thứ tự xếp trong ngày = sáng → chiều → tối, giữ thứ tự trong từng buổi |

Không có giờ, giá, chi phí, xếp hạng, cờ hợp lệ (AC-AI-02.3). Field lạ bị bỏ qua.

### 5.3 Kết quả pipeline (nội bộ, TASK-015 lưu thành `PlanOption`)
`PipelineResult { options: GeneratedOption[0..3], rejectedPlaceIds: { placeId, dayIndex, reason }[] }` — `GeneratedOption { rank, kind = valid, plan: ScheduledPlan, costEstimate: CostEstimate, warnings }`. Ánh xạ `Place` ⇒ đầu vào TASK-009/010 (`PlaceInputMapper`): `visitDuration.status = unknown` ⇒ `visitMinutes = null`; `openingHours.status = unknown` ⇒ `openingPeriods = null`; ngày `isClosed` ⇒ không có ca ngày đó; giá `per_person` của địa điểm tham quan ⇒ vé; thiếu giá ⇒ `Price(null)`.

## 5b. Data model & Migration
n/a — task không chạm lưu trữ: pipeline chạy trong bộ nhớ, đọc dữ liệu qua `TripService`/`TravelProfileService` (người gọi truyền vào) và `PlaceService`. Bảng `plan_job`, `plan_option` (`V6__plan_job.sql`) thuộc TASK-015; `generation_run` ⏳ §11.

## 6. Quy tắc nghiệp vụ & Biên
- **AI đề xuất, code quyết** (rule 07): AI chỉ chọn ID; giờ do `PlanScheduler`, hợp lệ do `PlanValidator`, chi phí do `CostCalculator`, xếp hạng do `PlanRanker`. Mọi cờ hợp lệ hay thứ hạng AI trả (nếu có) bị bỏ (AC-BE-22.4).
- **ID lạ** (AC-BE-22.2): ID không có trong ứng viên, hoặc thuộc điểm đến khác điểm đến của ngày ⇒ loại khỏi ngày đó, ghi `{ placeId, dayIndex, reason }` (`unknown_place` · `wrong_destination`); không thay bằng địa điểm khác. Ứng viên loại `lodging`/`dining` AI chọn vào lịch ⇒ loại, lý do `not_attraction` (lưu trú, ăn uống ngoài phạm vi — FR-BE-27, 28).
- **Không phương án giả** (AC-BE-22.3, BRULE-ATP-10): ít hơn 3 phương án hợp lệ thì trả đúng số có; hai phương án AI trùng hệt (cùng ID cùng ngày cùng thứ tự) ⇒ giữ một.
- **Khoảng đệm khi chặng chưa biết** (⏳ OQ-BE-03): 15 phút, cấu hình `app.planner.unknown-leg-buffer-minutes`.
- **Chi phí khi thiếu dữ liệu**: chưa có lựa chọn lưu trú/ăn uống (FR-BE-27, 28) ⇒ giá phòng và giá ăn `null` ⇒ `lodging`/`dining` `unknown`; chặng nội thành chưa có giá (FR-BE-29) ⇒ mỗi chặng giữa hai hoạt động liền kề là một khoản `null` ⇒ `transport` `unknown` (ngày ≤1 hoạt động thì không có chặng); gửi xe theo phương tiện hiệu lực (TASK-010, ⏳ OQ-BE-08) ⇒ hầu hết phương án `isIncomplete = true`. Không bịa giá.
- **Mock chọn kịch bản theo `budgetVnd`** (`itinerary-api.md` §5 — phần thuộc pipeline):
  | `budgetVnd` | `MockPlannerModel` |
  |---|---|
  | `1000001` | Luôn ném lỗi ⇒ sau 1 lần thử lại ⇒ `PLANNER_AI_UNAVAILABLE` |
  | `1000002` | Trả 1 phương án mọi ngày rỗng ⇒ bộ kiểm loại ⇒ `PLANNER_NO_OPTION` |
  | `1000005` | Trả 2 phương án |
  | Khác | Trả 3 phương án: phương án `k` (1–3) lấy địa điểm tham quan của điểm đến theo thứ tự `id` tăng dần, xoay vòng bắt đầu từ vị trí `k − 1`, mỗi ngày tối đa 2 sáng + 1 chiều |
  Các dòng `1000003` (phương án thay thế — FR-BE-25), `1000004`, `1000008` (giai đoạn chậm, quá giờ — job), `1000006`, `1000007` (lịch trình sau khi chọn) không thuộc task này (§11).
- **Thời điểm**: `now` truyền vào; giờ địa phương theo `Trip.timezone` (BRULE-ATP-04). Id hoạt động từ `Supplier<UUID>` (TASK-015 truyền `UuidV7::next`).

## 7. Xử lý lỗi
Không có lỗi HTTP. Thất bại pipeline là `PlanGenerationException(code)`, TASK-015 ghi thành `PlanJob.failure` (mã + thông điệp nguyên văn `itinerary-api.md` §4.2):

| code | Khi nào | messageVi | messageEn |
|---|---|---|---|
| `PLANNER_AI_UNAVAILABLE` | `PlannerModel` lỗi hoặc sai schema sau 1 lần thử lại | Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên. | Could not generate itineraries: AI service error. Your saved itinerary is unchanged. |
| `PLANNER_NO_OPTION` | 0 phương án qua bộ kiểm | Chưa tạo được phương án nào cho chuyến đi này. Bạn thử đổi ngày hoặc điểm đến. | No itinerary option could be generated for this trip. |
| `PLANNER_PLACE_DATA_UNAVAILABLE` | Một điểm đến không có địa điểm tham quan nào | Điểm đến chưa đủ dữ liệu để tạo lịch trình. | Not enough place data for this destination yet. |

`PLANNER_TIMEOUT`, `PLANNER_INTERNAL_ERROR` do TASK-015 gán (ngưỡng toàn job, lỗi không lường).

## 8. NFR liên quan
- NFR-ATP-11 (job < 60 giây): phần pipeline với mock < 1 giây; ngưỡng toàn job ở TASK-015.
- NFR-AI-02: payload chỉ gồm §5.1.
- AC-AI-04.5: log không chứa prompt, đầu ra AI.
- Coverage dòng ≥85% cho `PlanPipeline`, `PlanningInputFactory` (rule 02 — phần logic lõi luồng AI).

## 9. Acceptance Criteria (EARS)
- **AC-T011-1** (AC-BE-20.2) — WHEN trường tuỳ chọn của chuyến đi khác hồ sơ THE SYSTEM SHALL lấy giá trị của chuyến đi.
- **AC-T011-2** (AC-BE-20.3) — WHEN chuyến đi không nhập sở thích và hồ sơ có `food` THE SYSTEM SHALL đặt sở thích hiệu lực = `[food]`.
- **AC-T011-3** (AC-BE-20.4) — WHEN cả chuyến đi và hồ sơ không có sở thích THE SYSTEM SHALL để sở thích hiệu lực rỗng, bật cờ dùng địa điểm phổ biến, không gán sở thích nào.
- **AC-T011-4** (AC-BE-20.5) — WHEN chuyến đi không có phương tiện và hồ sơ có THE SYSTEM SHALL dùng phương tiện của hồ sơ; cả hai trống ⇒ phương tiện hiệu lực rỗng.
- **AC-T011-5** (AC-BE-20.6) — WHEN `travelerCount = null` THE SYSTEM SHALL dùng 1 người và bật cờ tạm tính.
- **AC-T011-6** (AC-BE-22.2, EVAL-03) — WHEN đầu ra AI chứa ID không thuộc danh sách ứng viên đã cấp THE SYSTEM SHALL loại ID đó, ghi lý do, và ID đó không xuất hiện trong phương án trả về.
- **AC-T011-7** (AC-BE-22.4, EVAL-02) — WHEN pipeline trả phương án `valid` THE SYSTEM SHALL bảo đảm phương án qua `PlanValidator` không vi phạm nào.
- **AC-T011-8** (AC-BE-22.3) — WHEN số phương án hợp lệ ít hơn 3 THE SYSTEM SHALL trả đúng số thực có, không nhân bản.
- **AC-T011-9** (AC-BE-22.7) — WHEN chạy lại cùng đầu vào, cùng dữ liệu, cùng đầu ra AI mock THE SYSTEM SHALL trả phương án giống hệt (thứ tự, giờ, chi phí).
- **AC-T011-10** (AC-AI-02.1) — WHEN gửi yêu cầu tới AI THE SYSTEM SHALL chỉ gửi field §5.1, không có email, mã tài khoản, id chuyến đi.
- **AC-T011-11** (AC-AI-03.1) — WHEN `PlannerModel` lỗi hai lần liên tiếp THE SYSTEM SHALL thất bại `PLANNER_AI_UNAVAILABLE` và không trả phương án nào; lỗi lần đầu, lần thử lại thành công ⇒ chạy tiếp bình thường.
- **AC-T011-12** (FR-T011-4) — WHEN một điểm đến không có địa điểm tham quan nào THE SYSTEM SHALL thất bại `PLANNER_PLACE_DATA_UNAVAILABLE` mà không gọi AI.
- **AC-T011-13** (FR-T011-4) — WHEN pipeline chạy THE SYSTEM SHALL báo `stage` theo đúng thứ tự `analyzing_request` → `loading_place_data` → `generating_candidates` → `validating_and_costing`.
- **AC-T011-14** (AC-AI-01.2) — WHEN `INTEGRATION_AI = mock` với profile `prod`, hoặc `INTEGRATION_AI = real` THE SYSTEM SHALL không khởi động.

## 10. Test Cases
Giữ nguyên từ phiếu khung:
- [ ] Write test: `PlanningInputFactoryTest` — AC-BE-20.2 → 20.6 (sở thích/phương tiện hiệu lực, tạm tính 1 người).
- [ ] **Eval case** (rule 07, TDD-RED cho AI): `PlanPipelineEvalTest` — đầu ra mock có ID ngoài danh sách ⇒ bị loại, không có trong phương án (EVAL-03); cùng đầu vào + cùng đầu ra mock ⇒ phương án giống hệt (AC-BE-22.7); mọi phương án `valid` qua bộ kiểm không vi phạm (EVAL-02); payload gửi AI không có email/mã tài khoản (§3.11). Fixture ở `evals/fixtures/`.

Bổ sung:
- [ ] Write test: `PlanPipelineTest` — `stage` đúng thứ tự (AC-T011-13); lỗi AI lần 1 rồi thành công ⇒ có phương án, lỗi 2 lần ⇒ `PLANNER_AI_UNAVAILABLE` (AC-T011-11); điểm đến không có địa điểm tham quan ⇒ `PLANNER_PLACE_DATA_UNAVAILABLE`, `PlannerModel` không được gọi (AC-T011-12); mock `1000002` ⇒ `PLANNER_NO_OPTION`; mock `1000005` ⇒ đúng 2 phương án, `rank` 1–2 (AC-T011-8); ID thuộc điểm đến khác ngày ⇒ lý do `wrong_destination`; chuyến 2 điểm đến 3 ngày ⇒ ngày 3 là ngày liên tỉnh.
- [ ] Write test: `PlaceInputMapperTest` — thiếu thời lượng ⇒ `visitMinutes = null`; giờ mở cửa `unknown` ⇒ `openingPeriods = null`; ngày `isClosed` ⇒ không có ca; thiếu giá ⇒ `Price(null)`, không phải 0.
- [ ] Write test: `MockPlannerModelTest` — cùng yêu cầu ⇒ cùng đầu ra; `1000001` ném lỗi; mặc định 3 phương án khác nhau, chỉ dùng ID trong `candidates`.
- [ ] Write test: `AiIntegrationConfigTest` — `mock` mặc định ⇒ `MockPlannerModel`; `real` ⇒ không khởi động; `mock` + `prod` ⇒ không khởi động (AC-T011-14).

Map TEST_PLAN: SP-01 (phần pipeline với mock AI) · (b) eval tất định chạy trong CI bằng `./gradlew test` · (c) payload không có email, họ tên.

## 11. Giả định & Câu hỏi mở
- **ADR-E03 chưa Accepted** ⇒ không SDK/package AI (hard rule #5); chỉ `MockPlannerModel`; `prompts/` chưa có file (prompt viết cùng bản thật, commit `spec(prompt)`). Ghi `BLOCKERS.md` B-06 "INT-01 AI: chỉ mock". Nhà cung cấp đang cân nhắc: Gemini (Bình nêu 01/12/2026) — quyết ở ADR-E03.
- **`generation_run` (FR-AI-04)** — ⏳ quyết-định-tạm: chưa tạo bảng ở chain này vì `prompt_version`, `model_id` chỉ có nghĩa khi có bản thật; pipeline giữ `rejectedPlaceIds` trong `PipelineResult` để TASK-015/task bản thật lưu. Đường còn lại: TASK-015 tạo `generation_run` ngay với `model_id = "mock"` (thêm 2 file). Chốt khi viết bản thật ADR-E03.
- **AC-AI-01.2 "đầu ra đọc từ `evals/fixtures/`"**: ⏳ quyết-định-tạm — kịch bản mặc định của `MockPlannerModel` dựng tất định từ `candidates` (bảng §6) vì fixture cố định không biết trước chuyến đi; fixture `evals/fixtures/` dùng cho eval (đầu ra AI cố định, gồm ID lạ). Đường còn lại: mỗi tổ hợp điểm đến một fixture JSON.
- **OQ-22**: 1 lần thử lại; ngưỡng 25 giây/lần gọi áp ở bản thật (HTTP client), mock không chậm; 55 giây/job ở TASK-015.
- **OQ-BE-03**: khoảng đệm 15 phút khi chặng chưa biết (cấu hình được).
- **Mock §5 contract**: bảng contract mô tả kết quả App thấy ở mock server (vd "`rank 3` vượt ngân sách"); pipeline thật tính chi phí bằng `CostCalculator` nên phương án mock không bảo đảm có vượt ngân sách — App thử màn vượt ngân sách bằng ngân sách nhỏ.
- **AC-BE-22.5** (gọi sửa 1 lần) và FR-BE-25 (phương án thay thế) chưa có ⇒ phương án không qua bộ kiểm bị bỏ; 0 phương án ⇒ `PLANNER_NO_OPTION`.
- Spec dùng định nghĩa phương án hợp lệ và công thức chi phí PRD-GD1 v2.2 (travel-spec PR #25, chưa merge lúc viết) — TASK-009/010 trên `main` đã code theo bản này.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/PlanningInput.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/GeneratedOption.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanStage.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanningInputFactory.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlaceInputMapper.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/PlanGenerationException.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/MockPlannerModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/AiIntegrationConfig.java` — tạo mới
- `src/main/resources/application.yaml` — sửa
- `evals/fixtures/planner/eval-foreign-id.json` — tạo mới
- `evals/README.md` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanningInputFactoryTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlaceInputMapperTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/ai/MockPlannerModelTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/ai/AiIntegrationConfigTest.java` — tạo mới
- `docs/progress/BLOCKERS.md` — sửa
- `docs/progress/journal/2026-12-01-task-011-plan-pipeline.md` — tạo mới
