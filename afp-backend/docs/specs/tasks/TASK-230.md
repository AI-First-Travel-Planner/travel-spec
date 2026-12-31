# TASK-230: Check-in ở nơi tự thêm tên khu vực đang đứng, nơi gần đó
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~7h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-187, 188 (bài check-in), TASK-220 (gắn chuyến), TASK-031 (khoá Vietmap) · CR-025 §5.1, §8 được Sang duyệt · App ACK CASC-E-068
**Parallel**: no — migration V62

> Viết 31/12/2026 theo CR-025 và yêu cầu của Bình cùng ngày. Chưa code khi Sang chưa duyệt.

## 1. Mục đích & Phạm vi
Ví dụ: Lan chụp ảnh ở Dĩ An, nơi app chưa có dữ liệu. Bước chọn nơi hiện "Phường Dĩ An, Thành phố Hồ Chí Minh"; Lan bấm vào và đăng. Dưới đó có "Highlands Coffee, 130 m" từ Vietmap, bấm cũng được. Lần sau Lan gõ "Cà phê Cô Ba" và đăng với tên đó.

**In-scope:** `community-api.md` v0.7: `currentArea`, `areaPlaces`, `custom` khi đăng, `CheckIn.place` có giá trị `null`; sửa trang chính sách quyền riêng tư phần vị trí, Vietmap.
**Out-of-scope:** hoàn tác xoá bài (CR-025 §5.2); màn của App; thêm địa điểm cho Dĩ An; đổi mức 2 km.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-62 (RD) | AC-KP-62.2, 62.3, 62.4 theo CR-025 §5.5 |
| PRD hệ | FR-BE-65 | AC-BE-65.16 → 65.20 |
| Contract | `community-api.md` v0.7 §2.12, §3.14, §3.17 | CASC-E-068, breaking |
| ADR | ADR-E05 S30 → S34 | |
| Design (consumer) | RD-50, RD-09 | |

## 3. Yêu cầu chức năng
- **FR-T230-1** — `AreaProvider` có `mock` và `vietmap`, chọn bằng `INTEGRATION_AREA`, mặc định `mock`. Khoá, toạ độ không có trong thông điệp lỗi, log.
- **FR-T230-2** — Chỉ gọi khi có `location`; làm tròn 3 chữ số trước khi gọi; chờ tối đa 2 giây cho cả lời gọi. Không có `q`: Reverse, rồi Search bằng tên phường. Có `q` từ 2 ký tự: chỉ Autocomplete. Reverse lỗi ⇒ `currentArea = null`, `areaPlaces = []`; Search, Autocomplete lỗi ⇒ `areaPlaces = []`.
- **FR-T230-3** — Mỗi API một bộ đếm ngày, giờ Việt Nam, mặc định 450.
- **FR-T230-4** — Đăng bằng `custom`; điểm đến tính trong lời gọi, từ nơi gần nhất trong 50 km.
- **FR-T230-5** — Mọi chỗ đọc bài xử lý được `place_id`, `destination_id` trống.
- **FR-T230-6** — `areaPlaces`: lọc lại theo khoảng cách Vietmap trả, bỏ tên trống hoặc quá 100 ký tự, bỏ trùng tên theo contract, gần trước, tối đa 10.

## 5b. Data model & Migration
V62, `data-model.md` §4.10. Dữ liệu cũ không phải sửa.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Gửi cả `placeId` và `custom`, hoặc thiếu cả hai | `422` tại `placeId` |
| Tên rỗng, quá 100 ký tự, có xuống dòng | `422` tại `custom.name` |
| `coordinates` thiếu `lat` hoặc `lng`, ngoài khoảng | `422` tại `custom.coordinates` |
| Vừa có `custom` vừa có `location` ở gần | `isVerified = false` |
| Ghim ở nơi cách mọi địa điểm hơn 50 km | Không có điểm đến |
| Vietmap chỉ có tỉnh, thành phố | `name` chỉ có tỉnh, thành phố |
| Vietmap thiếu tỉnh, thành phố | `null` |
| Vietmap trả nơi ngoài bán kính | Bỏ |
| Hai "Highlands Coffee" cách 128 m và 142 m | Giữ nơi 128 m |
| `q` có 1 ký tự | Không gọi Vietmap |
| Nơi từ Vietmap trùng tên nơi trong dữ liệu | Chỉ hiện nơi trong dữ liệu |
| Gắn chuyến, có chi phí | Khoản chi nhóm `other`, mô tả là tên nơi |

## 7. Xử lý lỗi
Không thêm mã lỗi. Vietmap lỗi không làm hỏng gợi ý.

## 9. Acceptance Criteria (EARS)
AC-BE-65.16 → 65.20 ở PRD.

## 10. Test Cases
| # | Loại | Tình huống |
|---|---|---|
| TC-01 | Unit `VietmapAreaProviderTest` | Câu trả lời mẫu của Dĩ An ra "Phường Dĩ An, Thành phố Hồ Chí Minh"; không có số nhà, tên đường |
| TC-02 | Unit `VietmapAreaProviderTest` | Rỗng, thiếu phường, thiếu thành phố, sai JSON, HTTP 401, 423, 500, quá giờ |
| TC-03 | Unit `VietmapAreaProviderTest` | Toạ độ gửi đi đã làm tròn; đủ 450 lượt thì ngừng, sang ngày gọi lại; lỗi không chứa khoá, toạ độ |
| TC-04 | Integration `CheckInSuggestionIT` | Có vị trí; không có vị trí; có `q` (chỉ Autocomplete); `q` 1 ký tự (không gọi); dịch vụ lỗi vẫn đủ ba nhóm |
| TC-05 | Integration `CheckInCustomPlaceIT` | Đăng có toạ độ, không có toạ độ, quá 50 km; đọc lại đúng; CSDL không có toạ độ |
| TC-06 | Integration `CheckInCustomPlaceIT` | Các dòng `422` ở §6; chấm đồ ăn ⇒ `422`; không tạo gì |
| TC-07 | Integration `CheckInCustomPlaceIT` | Gửi lại cùng `Idempotency-Key`; sửa, xoá bài |
| TC-08 | Integration `CheckInCustomPlaceIT` | Bảng tin, lọc theo điểm đến, trang cá nhân, Đã lưu, chia sẻ vào tin nhắn, thông báo thích và bình luận |
| TC-09 | Integration `CheckInCustomPlaceIT` | Gắn, chuyển, gỡ chuyến: Kỷ niệm có `placeName`, khoản chi nhóm `other` |
| TC-10 | Integration `CheckInCustomPlaceIT` | Log của lời gọi thành công và lỗi không có toạ độ, tên nơi, chữ đang gõ |
| TC-11 | Unit `VietmapAreaProviderTest` | Nơi gần đó: tham số gửi đi, tiếng Việt mã hoá UTF-8, lọc bán kính, bỏ trùng, thứ tự, tối đa 10; không có tên phường thì không gọi Search |
| TC-12 | Integration `CheckInSuggestionIT` | `areaPlaces` bỏ nơi trùng tên nơi trong dữ liệu; Search lỗi mà Reverse được thì vẫn có `currentArea` |

Eval: không có AI — không cần eval case (rule 07).

## 11. Điều kiện bật trên staging
1. Sang duyệt V1 → V6 ở CR-025 §8.
2. App đọc được `CheckIn.place` có giá trị `null`, đã phát bản đó cho nhóm thử.
3. Trang chính sách quyền riêng tư đã sửa (gộp với travel-backend issue #212).
4. Xem hạn mức Reverse, Search, Autocomplete của khoá trong Vietmap Console, rồi mới đặt `INTEGRATION_AREA=vietmap`.

Điều kiện 2 phải xong trước khi merge code, vì `custom` có hiệu lực ngay khi lên staging.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V62__check_in_custom_place.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/area/{AreaProvider,MockAreaProvider,VietmapAreaProvider,AreaIntegrationConfig}.java` — tạo mới
- `community/api/dto/{CheckInRequest,CheckInResponse}.java`, `community/api/CheckInController.java`, `community/application/{CheckInInput,CheckInService,CheckInQueryService,CheckInPlaceSuggestionService,TripMemoryService}.java`, `community/domain/CheckIn.java`, `community/persistence/CheckInRepository.java` — sửa
- Chỗ khác đọc bài check-in (`chat`, `notification`, bảng tin, Đã lưu) — rà, sửa khi cần
- `src/main/resources/application.yaml`, `.env.example`, `static/legal/privacy.html` — sửa
