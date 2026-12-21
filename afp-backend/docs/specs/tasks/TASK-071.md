# TASK-071: Xem trước lịch trình sắp lại cho bớt thời gian đi đường
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: CR-010 · `itinerary-api.md` v0.11 §2.10, §3.12 · TASK-040 (`DayOrderOptimizer`, đã merge) · TASK-033 (tính lại chặng, đã merge)
**Parallel**: yes — chỉ thêm file trong `itinerary`, sửa `ApiPaths`, `ItineraryController`

> Viết 21/12/2026. Bình chốt 21/12/2026 trên thẻ quyết định trong thread backend: lượt đầu "Sắp lại + Gần hơn, chưa Rẻ hơn" (CR-010 phương án A).

## 1. Mục đích & Phạm vi
Người dùng xem lịch sắp lại theo từng ngày với thời gian đi đường trước và sau, rồi tự áp dụng bằng `PUT …/activities` (RD-65).

**In-scope:** endpoint §2.10; hàm thuần chọn thứ tự và giờ mới; tính thời gian chặng mới bằng `JobRoutes` ngoài giao dịch.

**Out-of-scope:** "Rẻ hơn", đổi quán, chỗ ở, phương tiện; chi phí chặng nội thành; lưu đề xuất; hoàn tác phía Backend (App gửi lại `PUT`); đổi `PUT …/activities`.

## 3. Yêu cầu chức năng
- **FR-T071-1 — Đầu vào.** `version` bắt buộc, `goal` chỉ nhận `less_travel_time`; sai ⇒ `422 COMMON_VALIDATION_FAILED`. Chuyến đi không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`; `version` khác ⇒ `409 ITINERARY_VERSION_CONFLICT` + `details.currentVersion`. Không ghi gì, không cần `Idempotency-Key`.
- **FR-T071-2 — Ngày được xét.** Ngày sau hôm nay theo `Itinerary.timezone`; khác ⇒ `skipped` `not_upcoming`. Ngày liên tỉnh ⇒ `skipped` `intercity_travel_day`. Có hoạt động thiếu toạ độ, hoặc cặp hoạt động liền kề (theo giờ) không có chặng `intracity` đã lưu có phút ⇒ `skipped` `route_data_missing`.
- **FR-T071-3 — Đoạn.** Hoạt động `isPinned` hoặc `isManuallyEdited` là được giữ. Mỗi dãy liền nhau các hoạt động còn lại là một đoạn, hai đầu là hoạt động được giữ (có thể không có). Thứ tự mới của đoạn: `DayOrderOptimizer.order(toạ độ đoạn, toạ độ hoạt động được giữ phía trước hoặc null)`.
- **FR-T071-4 — Giờ mới.** Giữ thời lượng từng hoạt động. Khoảng chờ ở vị trí k = giờ bắt đầu cũ của hoạt động ở vị trí k − giờ kết thúc của hoạt động trước nó − phút chặng đã lưu giữa hai hoạt động đó, nhỏ hơn 0 thì lấy 0. Vị trí đầu khi không có hoạt động được giữ phía trước bắt đầu đúng giờ cũ. Giờ mới = giờ kết thúc của hoạt động trước + khoảng chờ + phút chặng mới.
- **FR-T071-5 — Nhận đoạn.** Đoạn mới được nhận khi đủ cả: mọi chặng mới có phút; tổng phút chặng của đoạn (gồm chặng từ hoạt động được giữ phía trước và tới hoạt động được giữ phía sau) nhỏ hơn hẳn tổng cũ; không qua nửa đêm; giờ đến hoạt động được giữ phía sau (kết thúc + phút chặng mới) không muộn hơn max(giờ bắt đầu của nó, giờ đến theo lịch cũ); kết thúc không muộn hơn max(21:00, giờ kết thúc muộn nhất của lịch cũ trong ngày); không hoạt động nào có thêm loại cảnh báo `time_overlap` hay `outside_opening_hours` so với lịch cũ (`ActivityWarnings`). Không đạt ⇒ giữ đoạn cũ.
- **FR-T071-6 — Kết quả.** Ngày có đoạn được nhận ⇒ `changed`, `activities` là mọi hoạt động của ngày theo giờ mới, kèm `previousStartTime`, `isHeld`. Khác ⇒ `unchanged`, `after = before`, `activities` rỗng. `outcome`, `travelMinutes` gốc theo §2.10.
- **FR-T071-7 — Tuyến.** Đọc lịch trình trong giao dịch (như `GET`), gọi tuyến ngoài giao dịch bằng `RouteService.forJob(phương tiện hiệu lực)` như `ItineraryLegRecalculator`. Log `tripId`, số ngày đổi, số lần gọi tuyến; không log toạ độ.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN ngày mai có ba hoạt động không giữ đi vòng A → C → B mà A → B → C ngắn hơn THE SYSTEM SHALL trả ngày đó `changed` với thứ tự A, B, C, giờ mới và `after < before`.
- [ ] WHEN hoạt động được ghim hoặc đã sửa tay THE SYSTEM SHALL giữ nguyên giờ và vị trí của nó, `isHeld = true`.
- [ ] WHEN thứ tự mới làm một nơi rơi ra ngoài giờ mở cửa đã biết THE SYSTEM SHALL giữ đoạn cũ.
- [ ] WHEN ngày là hôm nay hoặc đã qua THE SYSTEM SHALL trả `skipped` `not_upcoming`; khi không còn ngày nào được xét THE SYSTEM SHALL trả `outcome = no_days_left`.
- [ ] WHEN gọi xem trước THE SYSTEM SHALL không đổi `version`, hoạt động, chặng của lịch trình.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ItineraryReorderTest` | 3 hoạt động không giữ đi vòng, chặng giả theo khoảng cách | Đổi thứ tự; giờ = kết thúc trước + khoảng chờ cũ + phút chặng mới; `after < before` |
| TC-02 | Unit | Hoạt động giữa được ghim; đoạn trước và sau nó | Ghim giữ giờ; mỗi đoạn sắp riêng, không vượt qua chỗ ghim |
| TC-03 | Unit | Thứ tự ngắn hơn làm một nơi ngoài giờ mở cửa | Giữ đoạn cũ, `unchanged` |
| TC-04 | Unit | Đoạn mới đến hoạt động ghim kế tiếp muộn; quá 21:00; qua nửa đêm | Giữ đoạn cũ |
| TC-04b | Unit | Lịch cũ chồng giờ; hai hoạt động cùng địa điểm | Khoảng chờ âm lấy 0; chặng cùng địa điểm 0 phút |
| TC-05 | Unit | Chặng mới không xác định | Giữ đoạn cũ |
| TC-06 | Unit | Chặng đã lưu thiếu phút; hoạt động thiếu toạ độ | `skipped` `route_data_missing` |
| TC-07 | Unit | Thứ tự đã tốt nhất; ngày có 2 hoạt động | `unchanged`, `after = before` |
| TC-08 | Unit | Bốn trường hợp `outcome` | `improved` · `no_improvement` · `insufficient_data` · `no_days_left` |
| TC-09 | Integration `ItineraryOptimizationIT` | Lịch trình đã chọn (tuyến mock), ngày đầu là hôm nay | `200`; ngày 1 `not_upcoming`; `version`, hoạt động, chặng trong DB không đổi |
| TC-10 | Integration | `goal` lạ, thiếu `version`; `version` cũ; chuyến của người khác; chưa có lịch trình | `422`; `409` + `currentVersion`; `404 TRIP_NOT_FOUND`; `404 ITINERARY_NOT_FOUND` |
| TC-11 | Integration | Áp dụng kết quả bằng `PUT …/activities` | `200`, giờ mới được lưu, `version` + 1 |

Eval: không gọi AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Ngày liên tỉnh được bỏ qua toàn bộ (RD-65 nói "có chuyến đi lại đã đặt giờ"; Backend chưa có giờ chặng liên tỉnh do người dùng đặt).
2. Hoạt động đầu ngày không có hoạt động được giữ phía trước thì giữ vị trí đầu, như TASK-040.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/domain/ItineraryReorder.java` — tạo mới (hàm thuần)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryOptimizationService.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/{OptimizationRequest,OptimizationResponse}.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — thêm endpoint
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — thêm đường dẫn
