# TASK-078: Lưu lựa chọn quán ăn của ngày và chỗ ở của điểm đến
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (4/5): 074 → 073 → 075 → 078 → 079
**Dependencies**: TASK-025, 028, 043 (blocks: lưu lịch trình, chỗ ở, quán của ngày; đã merge) · TASK-075 (file: `ItineraryEditService.java`, `ActivitiesUpdateRequest.java`, `ItineraryController.java`) · `itinerary-api.md` v0.12 §2.8 (contract)
**Parallel**: no — trùng `ItineraryEditService.java`, `ActivitiesUpdateRequest.java`, `ItineraryController.java` với TASK-075; `AssistantIT.java` với TASK-073, 075, 079

## 1. Mục đích & Phạm vi
Cho phép đổi quán của một ngày và chỗ ở của một điểm đến trong cùng một lần lưu lịch trình, để đề xuất của La Cà áp dụng và hoàn tác được.

**In-scope:** hai field tuỳ chọn của `PUT …/itinerary/activities`: `days[].diningPlaceIds`, `lodgingOptions`.

**Out-of-scope:** endpoint mới; migration; biến quán thành hoạt động có giờ; tìm quán, chỗ ở.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 · FL-16 | |
| BRD | FR-ATP-30, 31 | |
| Contract | `itinerary-api.md` v0.12 §2.8 · §3.7 | |
| CR | CR-011 | B rút gọn |

## 3. Yêu cầu chức năng
- **FR-T078-1 — Quán của ngày.** Có `diningPlaceIds` ⇒ thay danh sách quán của ngày theo thứ tự gửi. Vắng hoặc `null` ⇒ giữ nguyên.
- **FR-T078-2 — Chỗ ở.** Mỗi phần tử `lodgingOptions` thay danh sách của một điểm đến; điểm đến không gửi thì giữ nguyên.
- **FR-T078-3 — Nơi được phép.** 0–3 nơi, không trùng, đúng loại, đúng điểm đến, chưa ẩn; hoặc đang nằm trong danh sách đó. Sai ⇒ `422` + `ITINERARY_PLACE_NOT_ALLOWED`, không lưu gì.
- **FR-T078-4 — Tính tiền.** Chỗ ở: hạng 1. Quán: quán đầu tiên không phải quán cà phê.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ.

## 5. Giao diện tích hợp & Dữ liệu
Contract §2.8.

## 5b. Data model & Migration
Không migration: ghi vào `itinerary_day.dining_options`, `itinerary.lodging_options` đang có.

## 6. Quy tắc nghiệp vụ & Biên
- Cùng giao dịch, cùng khoá, cùng kiểm `version` và `validUntil` với phần hoạt động.
- Nơi đang có trong danh sách giữ nguyên dữ liệu đã chụp (gồm khoảng cách của chỗ ở); nơi mới có `distance` là `unknown`.
- Chỉ đổi quán, chỗ ở thì không tính lại chặng.

## 7. Xử lý lỗi
| error_code | Khi nào | Hành động App |
|---|---|---|
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_PLACE_NOT_ALLOWED` | FR-T078-3 | Giữ lịch cũ, mời chọn lại |

## 8. NFR liên quan
NFR-BE-10: `version` cũ trả `409`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN gửi danh sách quán hoặc chỗ ở hợp lệ THE SYSTEM SHALL lưu đúng thứ tự, tăng `version` một lần và tính lại chi phí.
- [ ] WHEN không gửi hai field này THE SYSTEM SHALL giữ nguyên quán và chỗ ở.
- [ ] IF một nơi sai loại, sai điểm đến, trùng hoặc quá 3 THEN THE SYSTEM SHALL trả `422` và không đổi gì.
- [ ] WHEN gửi lại danh sách cũ THE SYSTEM SHALL trả lịch trình về như trước khi đổi.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `ItineraryEditIT` | Đổi quán ngày 1 và chỗ ở; ngày 2 không gửi | Đúng thứ tự, hạng, cờ tính tiền; ngày 2 giữ |
| TC-02 | Integration | Sai loại, sai điểm đến, trùng; chỗ ở là quán ăn | `422`, không đổi |
| TC-03 | Integration | Lưu lần sau không gửi hai field | Giữ lựa chọn đã đổi |
| TC-04 | Integration `AssistantIT` | Gửi lại danh sách cũ | Chỗ ở và chi phí như ban đầu |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
Không.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/domain/ChoiceLists.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryChoiceWriter.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryDayEntity.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryEntity.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryEditIT.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa, file do TASK-073 tạo
