# TASK-071: Xem trước lịch trình sắp lại cho bớt thời gian đi đường
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: `itinerary-api.md` v0.11 §2.10, §3.12 (contract) — cùng PR spec này, CR-010, CASC-E-032 · TASK-040 (blocks) — cần `DayOrderOptimizer`, đã merge · TASK-033 (blocks) — cần chặng được tính lại sau `PUT …/activities`, đã merge
**Parallel**: yes — `task-collision.sh "RD" TASK-071` (21/12/2026): không trùng file trong nhóm RD; `ApiPaths.java` cũng được TASK-068, 069, 070 sửa nhưng cả ba đã merge

> Viết 21/12/2026. Bình chốt 21/12/2026 trên thẻ quyết định trong thread backend: lượt đầu "Sắp lại + Gần hơn, chưa Rẻ hơn" (CR-010 phương án A).

## 1. Mục đích & Phạm vi
Người dùng xem lịch sắp lại theo từng ngày với thời gian đi đường trước và sau, rồi tự áp dụng bằng `PUT …/activities` (RD-65).

**In-scope:** endpoint §2.10; hàm thuần chọn thứ tự và giờ mới; tính thời gian chặng mới bằng `JobRoutes` ngoài giao dịch; field tuỳ chọn `isManuallyEdited` ở `PUT …/activities` để hoàn tác.

**Out-of-scope:** "Rẻ hơn", đổi quán, chỗ ở, phương tiện; chi phí chặng nội thành; lưu đề xuất; lưu lịch sử để hoàn tác phía Backend (App gửi lại `PUT`). Áp dụng, hết hạn xem trước, Hoàn tác phía App: phiếu App RD-65.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-37 · FL-19 (một phần) | FL-19 chỉ phần "gần hơn", chưa đổi quán; "rẻ hơn" ngoài phạm vi |
| BRD | FR-ATP-42 · FR-ATP-32 (một phần) | Chỉ giảm thời gian đi đường, chưa giảm chi phí |
| PRD hệ | — | Chưa có FR-BE cho tính năng GĐ2 này; nguồn là CR-010 |
| CR | CR-010 phương án A | Bình chốt 21/12/2026, DECISIONS |
| Contract | `itinerary-api.md` v0.11 §2.8, §2.10, §3.12 | Additive |
| Design (consumer) | `afp-design/app/pages/rd-65-toi-uu-lich-trinh.md` | RD-65, 65b, 65c, 65e → 65h |
| Rule | `03-structure.md` · `07-ai-project.md` | Thứ tự, giờ do code quyết, không gọi AI |

## 3. Yêu cầu chức năng
- **FR-T071-1 — Đầu vào.** `version` bắt buộc, `goal` chỉ nhận `less_travel_time`; sai ⇒ `422 COMMON_VALIDATION_FAILED`. Chuyến đi không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`; `version` khác ⇒ `409 ITINERARY_VERSION_CONFLICT` + `details.currentVersion`. Không đổi lịch trình, hoạt động, chặng đã lưu hay `version`; dịch vụ tuyến có thể ghi `route_cache`. Không cần `Idempotency-Key`.
- **FR-T071-2 — Ngày được xét.** Ngày sau hôm nay theo `Itinerary.timezone`; khác ⇒ `skipped` `not_upcoming`. Ngày liên tỉnh ⇒ `skipped` `intercity_travel_day`. Có hoạt động thiếu toạ độ, hoặc cặp hoạt động liền kề (theo giờ) không có chặng `intracity` đã lưu có phút ⇒ `skipped` `route_data_missing`.
- **FR-T071-3 — Đoạn.** Hoạt động `isPinned` hoặc `isManuallyEdited` là được giữ. Mỗi dãy liền nhau các hoạt động còn lại là một đoạn, hai đầu là hoạt động được giữ (có thể không có). Thứ tự mới của đoạn: `DayOrderOptimizer.order(toạ độ đoạn, toạ độ hoạt động được giữ phía trước hoặc null)`.
- **FR-T071-4 — Giờ mới.** Giữ thời lượng từng hoạt động. Khoảng chờ ở vị trí k = giờ bắt đầu cũ của hoạt động ở vị trí k − giờ kết thúc của hoạt động trước nó − phút chặng đã lưu giữa hai hoạt động đó, nhỏ hơn 0 thì lấy 0. Vị trí đầu khi không có hoạt động được giữ phía trước bắt đầu đúng giờ cũ. Giờ mới = giờ kết thúc của hoạt động trước + khoảng chờ + phút chặng mới.
- **FR-T071-5 — Nhận đoạn.** Đoạn mới được nhận khi đủ cả: mọi chặng mới có phút; tổng phút chặng của đoạn (gồm chặng từ hoạt động được giữ phía trước và tới hoạt động được giữ phía sau) nhỏ hơn hẳn tổng cũ; không qua nửa đêm; giờ đến hoạt động được giữ phía sau (kết thúc + phút chặng mới) không muộn hơn max(giờ bắt đầu của nó, giờ đến theo lịch cũ); kết thúc không muộn hơn max(21:00, giờ kết thúc muộn nhất của lịch cũ trong ngày); không hoạt động nào có thêm loại cảnh báo `time_overlap` hay `outside_opening_hours` so với lịch cũ (`ActivityWarnings`). Không đạt ⇒ giữ đoạn cũ.
- **FR-T071-6 — Kết quả.** Ngày có đoạn được nhận ⇒ `changed`, `activities` là mọi hoạt động của ngày theo giờ mới, kèm `previousStartTime`, `isHeld`. Khác ⇒ `unchanged`, `after = before`, `activities` rỗng. `outcome`, `travelMinutes` gốc theo §2.10. Hoàn tác: `PUT …/activities` nhận `isManuallyEdited` tuỳ chọn cho hoạt động có sẵn; có ⇒ lưu đúng giá trị, vắng ⇒ tự tính như cũ; hoạt động mới bỏ qua field.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App (RD-65) chọn trạng thái theo response:

| Trạng thái RD-65 | Dữ liệu |
|---|---|
| Đang tính (65b) | Đang chờ response |
| Gần hơn, Sắp lại điểm dừng (65c, 65f) | `outcome = improved`; mỗi ngày `changed` một thẻ |
| Bỏ một thay đổi (65e), tắt hết thay đổi | App tự tính lại từ `days[].travelMinutes`, không gọi lại |
| Không tìm được cách tốt hơn (65g) | `outcome = no_improvement` |
| Thiếu dữ liệu | `outcome = insufficient_data`; ngày thiếu có `skipReason = route_data_missing` |
| Không còn ngày phía trước | `outcome = no_days_left` |
| Dòng "nên giữ nguyên" của một ngày | `skipReason = intercity_travel_day` hoặc `route_data_missing` |
| Hôm nay, ngày đã qua | `skipReason = not_upcoming` |
| Lỗi, mất mạng | MASTER §6; mã lỗi ở §7 |

## 5. Giao diện tích hợp & Dữ liệu
Request `version`, `goal`; response `ItineraryOptimization` trong `{ success, data }` — đúng `itinerary-api.md` §2.10, §3.12, không thêm field. `PUT …/activities` thêm `isManuallyEdited` tuỳ chọn (§2.8).

**Tuyến:** đọc lịch trình trong giao dịch (như `GET`), gọi tuyến ngoài giao dịch bằng `RouteService.forJob(phương tiện hiệu lực)` như `ItineraryLegRecalculator`.

## 5b. Data model & Migration
n/a — không thêm bảng, cột. `route_cache` dùng như hiện có.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào | Hành động App |
|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Chuyến không có hoặc của người khác | Báo lỗi, về danh sách chuyến |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến chưa chọn phương án | Báo lỗi, về chuyến đi |
| `ITINERARY_VERSION_CONFLICT` | 409 | `version` cũ; `details.currentVersion` | Tải lại lịch trình rồi xem trước lại |
| `COMMON_BAD_REQUEST` | 400 | `isManuallyEdited` sai kiểu ở `PUT …/activities` | Lỗi lập trình phía App: màn lỗi chung MASTER §6 |
| `COMMON_VALIDATION_FAILED` | 422 | Thiếu `version`, `goal` lạ | Lỗi lập trình phía App: màn lỗi chung MASTER §6 |

Không thêm mã lỗi; `messageVi`, `messageEn` theo contract. Tuyến lỗi không thành lỗi HTTP: đoạn đó giữ như cũ (FR-T071-5).

## 8. NFR liên quan
- NFR-BE-05: chuyến của người khác trả `404` (TC-10).
- NFR-BE-08: log `tripId`, `version`, `outcome`, số ngày đổi, số lần gọi tuyến; không log toạ độ.
- NFR-BE-10: `version` cũ trả `409` (TC-10).
- Không giữ giao dịch CSDL khi gọi tuyến (§5).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN ngày mai có ba hoạt động không giữ đi vòng A → C → B mà A → B → C ngắn hơn THE SYSTEM SHALL trả ngày đó `changed` với thứ tự A, B, C, giờ mới và `after < before`.
- [ ] WHEN hoạt động được ghim hoặc đã sửa tay THE SYSTEM SHALL giữ nguyên giờ và vị trí của nó, `isHeld = true`.
- [ ] WHEN thứ tự mới làm một nơi rơi ra ngoài giờ mở cửa đã biết THE SYSTEM SHALL giữ đoạn cũ.
- [ ] WHEN ngày là hôm nay hoặc đã qua THE SYSTEM SHALL trả `skipped` `not_upcoming`; khi không còn ngày nào được xét THE SYSTEM SHALL trả `outcome = no_days_left`.
- [ ] WHEN gọi xem trước THE SYSTEM SHALL không đổi `version`, hoạt động, chặng của lịch trình.
- [ ] WHEN `PUT …/activities` gửi giờ cũ kèm `isManuallyEdited = false` sau khi áp dụng THE SYSTEM SHALL trả hoạt động về giờ cũ, `isManuallyEdited = false`, và không giữ nó khi tạo lại lịch trình; vắng field THE SYSTEM SHALL giữ cách tính cũ.
- [ ] (App — nghiệm thu ở phiếu App RD-65) WHEN ngày địa phương theo `Itinerary.timezone` đã đổi kể từ lúc xem trước và người dùng bấm "Áp dụng" THE SYSTEM SHALL xem trước lại trước khi gửi `PUT …/activities`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ItineraryReorderTest` | 3 hoạt động không giữ đi vòng, chặng giả theo khoảng cách | Đổi thứ tự; giờ = kết thúc trước + khoảng chờ cũ + phút chặng mới; `after < before` |
| TC-02 | Unit | Hoạt động giữa được ghim; đoạn trước và sau nó | Ghim giữ giờ; mỗi đoạn sắp riêng, không vượt qua chỗ ghim |
| TC-03 | Unit | Thứ tự ngắn hơn làm một nơi ngoài giờ mở cửa | Giữ đoạn cũ, `unchanged` |
| TC-04 | Unit | Đoạn mới kết thúc sau giờ bắt đầu của hoạt động ghim kế tiếp (chồng giờ) | Giữ đoạn cũ |
| TC-04 | Unit | Đoạn mới kết thúc kịp nhưng cộng phút chặng thì đến hoạt động ghim kế tiếp muộn | Giữ đoạn cũ |
| TC-04 | Unit | Đoạn mới kết thúc sau 21:00 | Giữ đoạn cũ |
| TC-04 | Unit | Đoạn mới qua nửa đêm | Giữ đoạn cũ |
| TC-04b | Unit | Lịch cũ chồng giờ; hai hoạt động cùng địa điểm | Khoảng chờ âm lấy 0; chặng cùng địa điểm 0 phút |
| TC-05 | Unit | Chặng mới không xác định | Giữ đoạn cũ |
| TC-06 | Unit | Chặng đã lưu thiếu phút; hoạt động thiếu toạ độ | `skipped` `route_data_missing` |
| TC-07 | Unit | Thứ tự đã tốt nhất; ngày có 2 hoạt động | `unchanged`, `after = before` |
| TC-08 | Unit | Bốn trường hợp `outcome` | `improved` · `no_improvement` · `insufficient_data` · `no_days_left` |
| TC-09 | Integration `ItineraryOptimizationIT` | Lịch trình đã chọn (tuyến mock), ngày đầu là hôm nay | `200`; ngày 1 `not_upcoming`; `version`, hoạt động, chặng trong DB không đổi |
| TC-10 | Integration | `goal` lạ, thiếu `version`; `version` cũ; chuyến của người khác; chưa có lịch trình | `422`; `409` + `currentVersion`; `404 TRIP_NOT_FOUND`; `404 ITINERARY_NOT_FOUND` |
| TC-11 | Integration | Áp dụng kết quả bằng `PUT …/activities` | `200`, giờ mới được lưu, `version` + 1 |
| TC-12 | Unit `ActivityEditsTest` + Integration | Áp dụng → hoàn tác kèm cờ cũ → danh sách hoạt động giữ khi tạo lại; hoàn tác vắng cờ; chỉ đổi cờ; hoạt động mới gửi `false` | Giờ và cờ về như trước, không bị giữ; vắng cờ ⇒ vẫn `true`; được lưu; bỏ qua cờ |
| TC-13 | Integration | `isManuallyEdited` sai kiểu (`"abc"`, `"false"`, `0`, `{}`) | `400 COMMON_BAD_REQUEST`, không lưu gì |

Eval: không gọi AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-07

## 11. Giả định & Câu hỏi mở
1. Ngày liên tỉnh được bỏ qua toàn bộ (RD-65 nói "có chuyến đi lại đã đặt giờ"; Backend chưa có giờ chặng liên tỉnh do người dùng đặt).
2. Hoạt động đầu ngày không có hoạt động được giữ phía trước thì giữ vị trí đầu, như TASK-040.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/domain/ItineraryReorder.java` — tạo mới (hàm thuần)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryOptimizationService.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/OptimizationRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/OptimizationResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa (thêm endpoint)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa (thêm đường dẫn; dùng chung với TASK-068, 069, 070, đã merge)
- `src/test/java/com/aitravelplanner/itinerary/domain/ItineraryReorderTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryOptimizationIT.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/json/StrictBoolean.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa (thêm `isManuallyEdited`)
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — sửa (giá trị gửi lên thắng giá trị tự tính)
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityEditsTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `docs/progress/journal/2026-12-21-task-071-toi-uu-lich-trinh.md` — tạo mới
