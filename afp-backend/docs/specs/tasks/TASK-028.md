# TASK-028: Gợi ý lưu trú và ăn uống cho phương án
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — dữ liệu địa điểm (TASK-020, 021), bản chụp phương án (TASK-015), chọn phương án và lịch trình (TASK-016) đã merge
**Parallel**: yes — task-collision.sh (08/12/2026, nhóm "Luồng AI") chỉ ra file trùng với TASK-011, 012, 015, 016, 018, đều đã merge; không trùng task nào đang mở. Phiếu OQ-BE-12 (chưa viết) dự kiến ở module `place`, rời §12 này

> Viết 08/12/2026 sau khi Bình chốt OQ-BE-10 (travel-spec PR #44): code chọn top 3, AI không chọn. Bình chốt cùng ngày: khoá dự phòng là `place.id` (Q1 a); nơi ăn ưu tiên quán phù hợp chưa gợi ý ở ngày trước (Q2 a, bản Bình sửa).

## 1. Mục đích & Phạm vi
Mỗi phương án hiện trả `lodgingOptions` và `diningOptions` rỗng. Phiếu này điền chúng: mỗi điểm đến có tối đa 3 nơi ở, mỗi ngày có tối đa 3 nơi ăn, lấy từ dữ liệu điểm đến, do code xếp hạng (không hỏi AI). Lựa chọn hạng 1 dùng để tính chi phí lưu trú và ăn uống. Khi người dùng chọn phương án, các lựa chọn đi theo vào lịch trình (đã có từ TASK-016) và chi phí lúc mở lại lịch trình cũng tính theo lựa chọn hạng 1.

**In-scope:**
- Hàm thuần chọn và xếp hạng nơi ở theo điểm đến, nơi ăn theo ngày.
- Điền `lodgingOptions`, `days[].diningOptions` vào bản chụp phương án.
- Giá phòng/đêm của nơi ở hạng 1 và giá/người của nơi ăn hạng 1 đưa vào `CostCalculator`, cả trong pipeline lẫn khi đọc lịch trình.

**Out-of-scope:**
- `distance` của lựa chọn lưu trú: luôn `{ meters: null, status: "unknown" }` tới khi chốt CQ-IT-05.
- Gửi lựa chọn lưu trú/ăn uống cho AI hoặc đổi prompt: không (OQ-BE-10).
- Nhập đánh giá, thẻ sở thích, giá cho dữ liệu Hà Nội: việc dữ liệu, không thuộc phiếu.
- Giữ địa điểm bị gỡ ở lần nạp mới (OQ-BE-12): phiếu riêng. Phiếu này chỉ không làm hỏng việc đọc lịch trình khi thiếu địa điểm của lựa chọn (FR-T028-5).
- Người dùng đổi lựa chọn lưu trú/ăn uống: contract không có endpoint.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-22 (AC-F22.1 → F22.4) · F-GD1-23 (AC-F23.1 → F23.4) · F-GD1-24 (AC-F24.7) | Should · Luồng AI |
| BRD | FR-ATP-22, FR-ATP-24 · BRULE-ATP-28 | |
| PRD hệ | FR-BE-27 (AC-BE-27.1 → 27.5) · FR-BE-28 (AC-BE-28.1 → 28.6) · FR-BE-30 (AC-BE-30.1) | |
| ADR | ADR-E03 bổ sung 08/12/2026 "Lưu trú, ăn uống do code chọn" · ADR-E04 (đánh giá `NULL`) | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.5 §3.2, §3.3 (`diningOptions`), §3.7, §3.8 · `place-api.md` §3 (`Place`) | Không đổi contract |
| Rule | `03-structure.md` luật lớp 2, 3 · `04-conventions.md` "Thiếu ≠ 0" · `07-ai-project.md` (chi phí, xếp hạng tính bằng code) | |
| Design (consumer) | `afp-design/app/pages/plan-detail.md`, `itinerary.md`, `cost-breakdown.md` (khối lưu trú, ăn uống, chi phí) | afp-app |
| TEST_PLAN | (b) Unit cho hàm chọn · Integration "Module + lưu trữ" · gần SP-01 | |
| Chain | none | |

## 3. Yêu cầu chức năng
- **FR-T028-1 — Chọn nơi ở theo điểm đến.** Với mỗi điểm đến của phương án (thứ tự như `PlanningInput.destinations`), lấy các địa điểm `type = lodging` của điểm đến đó, xếp theo §6 "Thứ tự", lấy tối đa 3, gán `rank` 1..n. Điểm đến không có nơi ở nào ⇒ vẫn có phần tử `{ destinationId, choices: [] }`.
- **FR-T028-2 — Chọn nơi ăn theo ngày.** Với mỗi ngày của phương án, lấy các địa điểm `type = dining` thuộc `destinationId` của ngày, xếp theo §6 "Thứ tự", rồi lấy tối đa 3 theo §6 "Chia theo ngày", gán `rank` 1..n. Không có nơi ăn ⇒ `diningOptions: []`.
- **FR-T028-3 — Điền bản chụp phương án.** `PlanOptionSnapshotFactory` ghi `lodgingOptions` và `days[].diningOptions` theo §5. `isUsedForCost = true` chỉ ở `rank = 1`. `place` dùng đúng shape `Place` như hoạt động (`PlaceResponse`).
- **FR-T028-4 — Chi phí theo lựa chọn hạng 1 khi tạo phương án.** `PlanCostInputs.of` nhận thêm giá phòng/đêm của nơi ở hạng 1 theo điểm đến và giá/người của nơi ăn hạng 1 theo ngày, thay cho `null` hiện tại. Giá chỉ được dùng khi `price.status = known` và `unit` đúng (`per_room_night` cho lưu trú, `per_person` cho ăn uống); sai đơn vị hoặc không có lựa chọn ⇒ `Price(null)` (không bịa giá, không đổi đơn vị). Nguồn giá ghi vào `sources` như vé tham quan.
- **FR-T028-5 — Chi phí theo lựa chọn hạng 1 khi đọc lịch trình.** `ItineraryService` đọc `place.id` của lựa chọn `rank = 1` trong `lodging_options` và `dining_options` đã lưu, tra địa điểm hiện tại của điểm đến, rồi dựng giá như FR-T028-4. Không tìm thấy địa điểm ⇒ giá `null`, ghi log mức `warn` (không ném lỗi, không trả `500`).
- **FR-T028-6 — Tất định.** Cùng dữ liệu địa điểm và cùng chuyến đi ⇒ cùng lựa chọn, cùng thứ tự, ở mọi phương án của job (lựa chọn không phụ thuộc phương án AI).

## 4. Giao diện & Trạng thái
Không có màn hình mới. App đã hiển thị `lodgingOptions`, `diningOptions` theo design; trước phiếu này App luôn nhận mảng rỗng. Mảng rỗng vẫn hợp lệ (điểm đến không có dữ liệu).

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint. Ảnh hưởng response của:
- `GET /api/app/v1/planner/plan-jobs/{jobId}/options` — `PlanOption.lodgingOptions`, `PlanOption.days[].diningOptions`, `PlanOption.costEstimate` (§3.2, §3.3, §3.7, §3.8).
- `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` và response của `POST …/itinerary/selection`, `PUT …/itinerary/activities`, `PATCH …/activities/{activityId}` — `Itinerary.lodgingOptions`, `days[].diningOptions`, `costEstimate` (§3.9).

Trích `itinerary-api.md` §3.7 (không thêm field):

| Kiểu | Field | Kiểu dữ liệu | Nullable |
|---|---|---|---|
| `LodgingOptions` | `destinationId` | string (UUID) | không |
| | `choices` | `LodgingChoice[]`, 0–3 phần tử | không |
| `LodgingChoice` | `rank` | integer 1–3 | không |
| | `place` | `Place` (`place-api.md` §3) | không |
| | `distance` | `{ meters: integer \| null, status: "known" \| "unknown" }` | `meters` null |
| | `isUsedForCost` | boolean | không |
| `DiningOption` | `rank` | integer 1–3 | không |
| | `place` | `Place` | không |
| | `isUsedForCost` | boolean | không |

Bọc envelope `{ success, data }` như hiện có; JSON camelCase.

## 5b. Data model & Migration
n/a — không đổi schema. `plan_option.snapshot` (jsonb), `itinerary.lodging_options` (jsonb, V8) và `itinerary_day.dining_options` (jsonb, V8) đã có; chọn phương án đã sao chép hai trường này (TASK-016, `SelectedOption`). Module `planner` đọc địa điểm qua `PlaceSource` như hiện tại (luật lớp 4); `itinerary` đọc qua `PlaceService`/`PlaceSource` như với hoạt động.

## 6. Quy tắc nghiệp vụ & Biên
- **Thứ tự** (AC-BE-27.5, BRULE-ATP-28), so lần lượt:
  1. Mức khớp sở thích giảm dần = số sở thích hiệu lực của chuyến đi (`PlanningInput.interests`) có trong `place.interestTags`.
  2. `rating` giảm dần; `rating = null` xếp sau mọi giá trị có.
  3. `place.id` tăng dần (Q1 a: `id` giữ nguyên qua nạp lại theo AC-BE-44.6).
- **Quán phù hợp**: khớp ≥1 sở thích hiệu lực của chuyến đi. Không quán nào của điểm đến khớp (dữ liệu chưa có thẻ) ⇒ mọi quán của điểm đến coi là phù hợp.
- **Chia theo ngày** (Q2, Bình chốt 08/12/2026): xét các ngày của cùng điểm đến theo thứ tự ngày; "đã gợi ý" = xuất hiện ở ngày trước đó của cùng điểm đến. Mỗi ngày lấy đủ 3 theo thứ tự ưu tiên, trong mỗi nhóm giữ §6 "Thứ tự":
  1. quán phù hợp chưa gợi ý;
  2. quán phù hợp đã gợi ý;
  3. quán còn lại (không phù hợp), để vẫn có 3 khi dữ liệu có ≥3 (AC-BE-28.1).
  `rank` 1–3 theo thứ tự lấy ra. Ngày đầu của điểm đến = 3 quán đầu bảng. Hết quán phù hợp mới ⇒ nhóm 2 đứng đầu theo thứ hạng (ví dụ 12 quán ngang điểm: ngày 1–4 không trùng, ngày 5 lấy lại 3 quán đầu bảng).
- Ngày liên tỉnh vẫn có nơi ăn của điểm đến của ngày.
- Thiếu ≠ 0: giá, toạ độ, đánh giá thiếu giữ `null` + `unknown` trong `place` như `PlaceResponse` hiện có; không thay bằng 0.
- Chuyến 1 ngày: vẫn trả `lodgingOptions` (dữ liệu), còn chi phí lưu trú `not_applicable` như `CostCalculator` hiện có.
- Hoạt động ghim, tạo lại (TASK-023, 024): lựa chọn tính lại theo chuyến đi hiện tại, không giữ từ lịch trình cũ.

## 7. Xử lý lỗi
Không có mã lỗi mới, không đổi mã HTTP của các endpoint ở §5. Thiếu địa điểm của lựa chọn khi đọc lịch trình ⇒ giá `null` + log `warn` (FR-T028-5), không phải lỗi.

## 8. NFR liên quan
- NFR-ATP-11 (tạo phương án < 60 giây): phần chọn là hàm thuần trên dữ liệu đã nạp trong bộ nhớ, không thêm truy vấn, không thêm lượt gọi AI.
- NFR-BE "Thiếu ≠ 0" (rule 04).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN điểm đến có ≥3 nơi ở THE SYSTEM SHALL trả đúng 3 `choices`, `rank` 1–3 theo §6 "Thứ tự" (AC-BE-27.1).
- [ ] WHEN điểm đến có ít hơn 3 nơi ở THE SYSTEM SHALL trả đúng số nơi ở có, kể cả 0 (AC-BE-27.2).
- [ ] WHEN ngày thuộc điểm đến X THE SYSTEM SHALL chỉ trả nơi ăn thuộc X, tối đa 3 (AC-BE-28.1, 28.2, 28.5).
- [ ] WHEN có lựa chọn THE SYSTEM SHALL đặt `isUsedForCost = true` duy nhất ở `rank = 1` (AC-BE-27.4, 28.4).
- [ ] WHEN nơi ở/ăn hạng 1 có giá `known` đúng đơn vị THE SYSTEM SHALL dùng giá đó trong `costEstimate` ở cả phương án và lịch trình đã chọn; WHEN thiếu giá THE SYSTEM SHALL giữ khoản đó `unknown`/`partial`, không dùng 0 (AC-BE-28.3, 30.1).
- [ ] WHEN lựa chọn thiếu giá, đánh giá THE SYSTEM SHALL trả `null` + `unknown` trong `place`, và `distance = { meters: null, status: "unknown" }` (AC-BE-27.3).

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `StayChoicesTest` | 5 nơi ở, sở thích chuyến `food`, `culture_history`; nơi ở A khớp 2, B khớp 1 rating 4.5, C khớp 1 rating null, D, E khớp 0 | `choices` = A, B, C, `rank` 1, 2, 3 |
| TC-02 | Unit | 2 nơi ở cùng khớp 0, cùng rating null | xếp theo khoá dự phòng (Q1), 2 phần tử |
| TC-03 | Unit | Điểm đến không có nơi ở | `{ destinationId, choices: [] }` |
| TC-04 | Unit | Chuyến 3 ngày một điểm đến, 7 nơi ăn ngang điểm đã xếp d1..d7 | ngày 1: d1 d2 d3; ngày 2: d4 d5 d6; ngày 3: d7 d1 d2 |
| TC-04b | Unit | Chuyến 2 ngày, sở thích `food`; d1, d2, d3, d4 khớp, d5, d6 không khớp | ngày 1: d1 d2 d3; ngày 2: d4 d1 d2 (không lấy d5, d6) |
| TC-04c | Unit | Chuyến 2 ngày; chỉ d1 khớp; d2..d4 không khớp | ngày 1: d1 d2 d3; ngày 2: d1 d2 d3 (nhóm 2 rồi nhóm 3) |
| TC-05 | Unit | Chuyến 2 điểm đến X (ngày 1–2), Y (ngày 3) | nơi ăn ngày 3 chỉ thuộc Y; ngày 1 của X và ngày 3 của Y đều bắt đầu từ hạng 1 của điểm đến mình |
| TC-06 | Unit `PlanCostInputsTest` | Nơi ở hạng 1 giá 500.000 `per_room_night` known; nơi ăn hạng 1 giá 100.000 `per_person` known | `LodgingStay.roomPricePerNight = 500000`, `diningByDay` = 100000 mỗi ngày |
| TC-07 | Unit | Nơi ở hạng 1 giá `per_person`; nơi ăn hạng 1 giá `unknown` | cả hai `Price(null)` |
| TC-08 | Unit `PlanOptionSnapshotFactoryTest` | Phương án có lựa chọn | `lodgingOptions[0].choices[0].isUsedForCost = true`, các hạng khác `false`; `distance.status = "unknown"`, `meters = null`; `place` cùng shape `PlaceResponse` |
| TC-09 | Integration `ListPlanOptionsIT` (mock dữ liệu) | Tạo phương án cho chuyến mock Đà Nẵng | mọi phương án có `lodgingOptions` 1 phần tử/điểm đến, `diningOptions` mỗi ngày ≤3, giống nhau giữa các phương án |
| TC-10 | Integration `ItineraryQueryIT` | Chọn phương án rồi `GET` lịch trình; dữ liệu nơi ở hạng 1 có giá | `lodgingOptions` như phương án; `costEstimate` nhóm `lodging` dùng giá đó |
| TC-11 | Integration `ItineraryQueryIT` | Lịch trình đã lưu tham chiếu nơi ăn hạng 1 không còn trong dữ liệu | `GET` trả `200`, nhóm `dining` không dùng giá của nơi đó |
| EVAL-04 | Eval tất định (rule 07) `StayChoicesEvalTest` | Chuyến Hà Nội 2 ngày, dữ liệu thật `data/places/ha_noi.json` | mỗi phương án có 3 nơi ở, mỗi ngày 3 nơi ăn thuộc Hà Nội; không ID ngoài dữ liệu |

Map TEST_PLAN: SP-01 (tạo phương án → chọn → mở lại).

## 11. Giả định & Câu hỏi mở
- Q1, Q2 đã chốt (Bình, 08/12/2026) — xem §6. AC-BE-27.5 sửa chữ `sourceRef` → `place.id` cùng PR spec này.
- CQ-IT-05 (mốc đo `distance`) còn mở ⇒ `distance` luôn `unknown`.
- Dữ liệu Hà Nội hiện: 6 nơi ở, 12 nơi ăn, chưa có đánh giá, thẻ sở thích, giá ⇒ thứ tự thực tế theo khoá dự phòng và chi phí lưu trú/ăn uống vẫn `unknown` tới khi bổ sung dữ liệu.
- Địa điểm của lựa chọn chưa tính vào `PlaceUsagePort` (lệnh `load` chỉ chặn bỏ địa điểm của hoạt động) — để phiếu OQ-BE-12.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/StayChoices.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/GeneratedOption.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/main/java/com/aitravelplanner/costing/application/PlanCostInputs.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/StayChoicesTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/StayChoicesEvalTest.java` — tạo mới
- `evals/README.md` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa
- `src/test/java/com/aitravelplanner/costing/application/PlanCostInputsTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `docs/progress/journal/2026-12-08-task-028-lodging-dining-choices.md` — tạo mới
