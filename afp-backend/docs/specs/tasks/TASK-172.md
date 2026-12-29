# TASK-172: Thêm nơi tự gõ tên, nơi ghim trên bản đồ; hoàn tác
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 phiên làm việc
**Chain**: CH-169-them-noi (5/5): 169 → 170 → 179 → 171 → 172
**Dependencies**: TASK-169 (blocks) — `POST …/activities` · TASK-170 (blocks) — chỗ lưu · TASK-171 (blocks), TASK-179 (blocks) — các chỗ che phải có trên `main` trước khi người dùng thêm được nơi riêng · `itinerary-api.md` v0.20 §2.8, 2.11 (contract, PR travel-spec 222)
**Parallel**: no — `ItineraryAddService.java`, `AddActivityRequest.java`, `ItineraryController.java`, `ErrorCode.java`, `ItineraryEditService.java`, `ItineraryAddIT.java`, `travel-backend.postman_collection.json` với TASK-169; `CustomPlaces.java`, `ItineraryEditService.java` với TASK-170, cả hai làm trước; `travel-backend.postman_collection.json` với TASK-174 (kiểm bằng `task-collision.sh` 29/12/2026; phiếu đã merge không kể)

> Viết 29/12/2026 theo CR-019 §5.8 dòng cuối. **Không merge trước TASK-171 và TASK-179.**

## 1. Mục đích & Phạm vi
Ví dụ: người dùng gõ "Homestay Mây", chọn Chỗ ở, ngày 1, 14:00, 30 phút. Hoặc giữ tay trên bản đồ để ghim "Nhà cô Ba" vào ngày 2. Lỡ bỏ khỏi lịch thì bấm Hoàn tác, nơi đó về đúng tên và vị trí cũ.

**In-scope:** `source = manual`, `pinned`; `PUT …/activities` nhận nơi tự thêm của chính chuyến.

**Out-of-scope:** sửa tên, vị trí nơi đã thêm; tìm địa chỉ từ toạ độ; tour (CR-019 §5.9).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.7, F28.10, F28.13) | |
| BRD | R-01 · BRULE-ATP-35 | |
| PRD hệ | FR-BE-59 (AC-BE-59.3, 59.5) · FR-BE-39 (AC-BE-39.1, 39.2) · FR-BE-60 (AC-BE-60.3, 60.4) | |
| CR | CR-019 §5.1, 5.2 | |
| ADR | n/a | |
| Contract | `itinerary-api.md` v0.20 §2.8, 2.11, 3.14 · `place-api.md` v0.7 §3.8 | |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` | Mở khoá App TASK-033, TASK-107 |

## 3. Yêu cầu chức năng
- **FR-T172-1 — Thêm nơi tự gõ tên.** Không có toạ độ.
- **FR-T172-2 — Thêm nơi ghim.** Có toạ độ người dùng chọn trên bản đồ.
- **FR-T172-3 — Kiểm dữ liệu nơi tự thêm** (§6.1).
- **FR-T172-4 — Đưa lại nơi đã bỏ.** `PUT` nhận `placeId` của nơi tự thêm thuộc chính chuyến, kể cả đã bỏ khỏi lịch.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái như TASK-169.

## 5. Giao diện tích hợp & Dữ liệu
`POST …/activities` (§2.11), thêm so với TASK-169:

| REQUEST | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `source` | enum | ✔ | Nhận thêm `manual`, `pinned` |
| `custom.name` | string | ✔ | 1–100 ký tự, không chỉ khoảng trắng |
| `custom.kind` | enum | ✔ | `attraction` · `dining` · `lodging` |
| `custom.address` | string \| null | — | ≤ 200 ký tự |
| `custom.coordinates` | `{ lat, lng }` \| null | khi `pinned` | `manual` ⇒ `null` hoặc vắng |

`placeId` gửi kèm `manual`, `pinned` thì bỏ qua. RESPONSE như TASK-169; `place.origin` là `user_manual` hoặc `user_pinned`.

## 5b. Data model & Migration
Không có migration. Mỗi lần thêm ghi một dòng `itinerary_custom_place` (TASK-170) trong cùng giao dịch với hoạt động.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Dữ liệu nơi tự thêm
| Gửi | Kết quả |
|---|---|
| Tên " Nhà cô Ba " | Nhận, trả đúng cả dấu cách |
| Tên 100 chữ có dấu; 101 chữ | Nhận; sai tại `custom.name` |
| Tên chỉ có dấu cách, xuống dòng, khoảng trắng không ngắt | Sai tại `custom.name` |
| Tên, địa chỉ có ký tự rỗng `\u0000` | Sai tại trường đó, vì CSDL không lưu được |
| `pinned` không có toạ độ, thiếu `lng`, `lat = 91` | Sai tại `custom.coordinates` |
| `manual` kèm toạ độ | Sai tại `custom.coordinates` |
| `lat = 0, lng = 0` | Nhận |
| Thiếu `custom`, thiếu hoặc sai `kind` | `COMMON_VALIDATION_FAILED` |

Độ dài đếm theo ký tự người dùng thấy ở mức mã Unicode, giống cách PostgreSQL đếm, nên biểu tượng cảm xúc không làm lỗi CSDL.

### 6.2 Vào đâu
Theo TASK-169 §6.1. Nơi tự thêm không bao giờ có sẵn thời lượng, nên có giờ mà không gửi thời lượng thì vào "Chưa xếp giờ".

Thêm hai lần cùng tên với hai key khác nhau thì là hai nơi khác nhau. Gửi lại cùng key thì vẫn một nơi.

### 6.3 `PUT …/activities`
| `placeId` | Kết quả |
|---|---|
| Nơi tự thêm của chuyến, đang trong lịch hoặc "Chưa xếp giờ" | Nhận |
| Nơi tự thêm của chuyến, đã bỏ khỏi lịch | Nhận, đúng tên và vị trí cũ (hoàn tác) |
| Nơi tự thêm của chuyến khác, kể cả cùng chủ | `ITINERARY_PLACE_NOT_ALLOWED` |
| Nơi tự thêm trong `meals`, `lodgingOptions` | `ITINERARY_PLACE_NOT_ALLOWED`, như nay |

Đưa từ "Chưa xếp giờ" vào lịch thì dòng đó mất, như nơi có sẵn. `destinationId` theo ngày mới. Đọc id trong lúc giữ khoá chuyến.

Không có phần AI. La Cà vẫn chỉ được thêm nơi có sẵn: danh sách nơi của La Cà không lấy từ bảng nơi tự thêm.

## 7. Xử lý lỗi
Như TASK-169 §7, thêm:

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `ITINERARY_CUSTOM_PLACE_INVALID` (mới) | 422, trong `fieldErrors` | Tên hoặc vị trí của nơi này chưa hợp lệ. | The name or location of this place is not valid. | Tại `custom.name`, `custom.address`, `custom.coordinates` |

Thông báo và nhật ký lỗi không nhắc lại giá trị đã gửi.

## 8. NFR liên quan
- NFR-GD1-06: gửi lại không tạo bản thứ hai.
- Nhật ký không có tên, địa chỉ, toạ độ, kể cả khi thân gửi lên sai định dạng.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T172-1** — WHEN thêm nơi `manual` hoặc `pinned` hợp lệ, THE SYSTEM SHALL trả `201`, `Place` theo `place-api.md` §3.8, tên và toạ độ đúng như đã nhận.
- [ ] **AC-T172-2** — IF dữ liệu sai theo §6.1 THEN THE SYSTEM SHALL trả đúng mã tại đúng trường, không lưu hoạt động, không lưu nơi.
- [ ] **AC-T172-3** — WHEN gửi lại cùng key, THE SYSTEM SHALL không tạo nơi thứ hai.
- [ ] **AC-T172-4** — WHEN bỏ nơi tự thêm rồi gửi lại danh sách cũ, THE SYSTEM SHALL trả nơi đó đúng tên, vị trí, `id`.
- [ ] **AC-T172-5** — IF `placeId` là nơi tự thêm của chuyến khác THEN THE SYSTEM SHALL trả `ITINERARY_PLACE_NOT_ALLOWED`, không lưu.
- [ ] **AC-T172-6** — WHEN xoá chuyến sau khi thêm nơi tự thêm, THE SYSTEM SHALL không còn tên, địa chỉ, toạ độ của nơi đó ở bất kỳ bảng nào.
- [ ] **AC-T172-7** — THE SYSTEM SHALL không ghi tên, địa chỉ, toạ độ vào nhật ký, kể cả khi yêu cầu bị từ chối.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItineraryAddCustomIT` | `manual` có giờ, 30 phút; `pinned` có giờ, 90 phút | `201`, đủ trường, tên và toạ độ không đổi; nơi ghim có chặng |
| TC-02 | Tích hợp `ItineraryAddCustomIT` | Không giờ; có giờ, không thời lượng | "Chưa xếp giờ" |
| TC-03 | Unit `CustomPlaceInputTest` | Mọi dòng của bảng §6.1 | Đúng bảng |
| TC-04 | Tích hợp `ItineraryAddCustomIT` | Gửi lại cùng key; chết trước commit; hai key cùng tên | Một nơi; không nơi nào; hai nơi |
| TC-05 | Tích hợp `ItineraryAddCustomIT` | Bỏ bằng `PUT`, rồi `PUT` lại danh sách cũ; bỏ dòng "Chưa xếp giờ" rồi đưa vào lịch bằng `PUT` | Đúng tên, vị trí, `id` cả hai |
| TC-06 | Tích hợp `ItineraryAddCustomIT` | `PUT` với nơi của chuyến khác cùng chủ, chuyến của người khác; đặt vào `meals` | `ITINERARY_PLACE_NOT_ALLOWED`, lịch không đổi |
| TC-07 | Tích hợp `ItineraryAddCustomIT` | Thêm, tạo phương án, xoá chuyến; quét mọi cột chữ và jsonb của CSDL | Không còn tên, địa chỉ; gửi lại cùng key nhận `404` |
| TC-08 | Tích hợp `ItineraryAddCustomIT` | Thu nhật ký khi thành công, sai trường, JSON hỏng, nguồn tuyến lỗi | Không có tên, địa chỉ, toạ độ |
| TC-09 | Tích hợp `ItineraryAddCustomIT` | Thêm nơi ghim, chia sẻ, hỏi La Cà, tạo lại | Không lộ ở cả ba chỗ (kiểm lại TASK-171, 179 qua API thật) |

**Đổi test của TASK-169:** ca `source = manual` nhận `422` trong TC-05 của phiếu đó hết đúng khi phiếu này xong. Đổi ca này sang giá trị lạ `tour`. Phiếu 169 đã báo trước nên không phải nới test; vẫn nêu trong mô tả PR để Sang xác nhận (hard rule #3).

**Map TEST_PLAN:** SP-11

## 11. Giả định & Câu hỏi mở
- **Q1 — Có giới hạn số nơi tự thêm mỗi chuyến không?** Contract chưa có và chưa có mã lỗi. Đề xuất chưa làm: đây là đồ án, và mỗi lần thêm đã phải gửi `version` mới. Không chặn việc code.
- **A1 — `registry.md`:** xong phiếu này thì `POST …/activities` chuyển thành đã làm.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (một mã)
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/AddActivityRequest.java` — sửa (`custom`)
- `src/main/java/com/aitravelplanner/itinerary/domain/CustomPlaceInput.java` — tạo mới (kiểm dữ liệu)
- `src/main/java/com/aitravelplanner/itinerary/application/CustomPlaces.java` — sửa (ghi)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryAddService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa (`allowed`)
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryAddCustomIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/domain/CustomPlaceInputTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryAddIT.java` — sửa (một ca, xem §10)
- `postman/travel-backend.postman_collection.json` — sửa
