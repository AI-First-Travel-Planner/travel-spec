# TASK-108: Loại quán ăn và số điện thoại của địa điểm
**Priority**: P1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 phiên
**Chain**: none — ảnh địa điểm (CR-014 đợt 2) là phiếu riêng, viết sau khi sửa ADR-E11
**Dependencies**: TASK-020 (blocks: bảng `place`, tệp dữ liệu, lệnh `load`) · TASK-106 (file: `Place.java`, `PlaceFile.java`, `PlaceStore.java`, `PlaceDetailResponse.java`) · `place-api.md` v0.3 (contract) — hai phiếu đã merge
**Parallel**: no — cùng sửa các tệp của TASK-106 (đã merge)

> Viết 26/12/2026. CR-014 phương án B đã duyệt 26/12/2026 (Bình, Sang).

## 1. Mục đích & Phạm vi
App vẽ biểu tượng ghim theo loại quán ăn và cho gọi điện từ trang chi tiết RD-06.

**In-scope:**
- `Place.diningCategory` ở mọi chỗ trả `Place`; `PlaceDetail.phone`.
- Cột mới, tệp dữ liệu và bộ kiểm nhận hai field mới.
- Điền `diningCategory`, `phone` cho 6 điểm đến ở nơi có đủ căn cứ.

**Out-of-scope:**
- Ảnh: đợt 2 của CR-014.
- Các field ở CR-014 §5.5.
- Dùng `diningCategory` để xếp bữa trưa, tối, cà phê: cách xếp hiện tại giữ nguyên.
- Nạp dữ liệu lên staging: việc vận hành sau khi merge.

## 2. Truy vết
| Loại | ID |
|---|---|
| Feature | F-GD1-21, 22, 23 · F-GD1-34 |
| BRD | BRULE-ATP-50 |
| PRD hệ | FR-BE-58 (AC-BE-58.7) · FR-BE-44 (AC-BE-44.9) |
| Contract | `place-api.md` v0.3 §3.1, §3.5, §5 · CASC-E-036 |
| CR | CR-014 §5.1, §5.2, §5.4 |
| Design (consumer) | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (RD-06) |

## 3. Yêu cầu chức năng
- **FR-T108-1** — `Place` ở mọi response có thêm `diningCategory`, luôn có mặt kể cả khi `null`. Chuyến chia sẻ ẩn giá vẫn giữ field này.
- **FR-T108-2** — `PlaceDetail` có thêm `phone`, luôn có mặt kể cả khi `null`. `Place` không có `phone`.
- **FR-T108-3** — Tệp dữ liệu nhận `diningCategory`, `phone`, đều không bắt buộc. `load` ghi đủ; nạp lại tệp đã bỏ field ⇒ cột về `NULL`.
- **FR-T108-4** — Dữ liệu mẫu (mock): nơi thứ 09 của mỗi điểm đến có `diningCategory = restaurant`, `phone = "+842412345678"`; nơi khác `null`.
- **FR-T108-5** — Dữ liệu 6 điểm đến: `diningCategory` theo CR-014 §5.2; `phone` từ thẻ OpenStreetMap hoặc trang chính thức. Ghi nguồn từng nơi trong `data/places/sources/`.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App: `diningCategory = null` hoặc lạ ⇒ biểu tượng và nhãn chung của `dining`; `phone = null` ⇒ ẩn dòng. Các trạng thái khác như TASK-106 §4.

## 5. Giao diện tích hợp & Dữ liệu
Trích `place-api.md` v0.3. Không có endpoint mới, request không đổi.

| Kiểu | Field | Kiểu dữ liệu | Null |
|---|---|---|---|
| `Place` (§3.1) | `diningCategory` | enum: `restaurant`, `cafe`, `street_food`, `seafood`, `dessert_drinks`, `bar`; chỉ cho `dining` | ✔ |
| `PlaceDetail` (§3.5) | `phone` | string: `+84…` hoặc `1800…`, `1900…` | ✔ |

## 5b. Data model & Migration
`V39__place_dining_category_phone.sql`, chỉ thêm cột, đều cho `NULL`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `dining_category` | `varchar(32)` | Trong danh sách §5, chỉ khi `type = 'dining'` |
| `phone` | `varchar(16)` | |

## 6. Quy tắc nghiệp vụ & Biên
- `phone` hợp lệ: di động `+84` và 9 chữ số bắt đầu bằng 3, 5, 7, 8, 9; cố định `+842` và 9 chữ số; tổng đài `1800` hoặc `1900` và 4 đến 6 chữ số. Không có khoảng trắng hay dấu ngăn.
- Số kiểu cũ (đầu 11 số, mã vùng trước 2017) hoặc không rõ là mã vùng cũ hay di động ⇒ không nhập, ghi vào danh sách chưa nhập.
- Chỉ nhập số cơ sở kinh doanh tự công bố, không nhập số cá nhân.
- Chưa đủ căn cứ xếp loại quán ⇒ bỏ field, không đoán.
- Phương án đã sinh trước bản này được lưu dạng JSON nên chưa có `diningCategory`; App coi thiếu như `null`.
- Hai field mới không gửi cho AI.

## 7. Xử lý lỗi
Không có mã lỗi mới. Tệp dữ liệu sai: `validate` in lỗi theo từng nơi, `load` không ghi gì.

## 8. NFR liên quan
- NFR-BE-02: thao tác thường p95 < 2 giây.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T108-1** — WHEN trả `Place` của quán ăn có loại quán, THE SYSTEM SHALL trả `diningCategory` đúng giá trị; chưa có thì `null` (AC-BE-58.7).
- [ ] **AC-T108-2** — WHEN gọi chi tiết một nơi, THE SYSTEM SHALL trả `phone`; chưa có thì `null` (AC-BE-58.7).
- [ ] **AC-T108-3** — IF tệp có `diningCategory` lạ hoặc gán cho nơi không phải `dining`, hoặc `phone` không theo §6 THEN `validate` SHALL báo lỗi và `load` SHALL không ghi gì (AC-BE-44.9).
- [ ] **AC-T108-4** — WHEN `load` tệp có hai field mới, THE SYSTEM SHALL lưu và trả lại đúng giá trị; nạp lại tệp không có field đó thì trả `null`.
- [ ] **AC-T108-5** — THE SYSTEM SHALL có 6 tệp `data/places/*.json` qua `validate`, kèm tệp nguồn cho mọi giá trị mới.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | `PlaceDetailIT` (mock) | Chi tiết `…e0309` | `diningCategory = restaurant`, `phone = "+842412345678"` |
| TC-02 | `PlaceDetailIT` | Chi tiết `…e0302` | Hai field có mặt và là `null` |
| TC-03 | `PlaceDetailRealIT` (CSDL) | Nạp quán ăn có hai field, đọc chi tiết; nạp lại tệp bỏ field | Đúng giá trị; sau đó `null` |
| TC-04 | `PlaceFileValidatorTest` | Mỗi dạng số hợp lệ ở §6; đủ sáu loại quán | Qua |
| TC-05 | `PlaceFileValidatorTest` | Loại lạ; gán cho `attraction`; số có khoảng trắng, thiếu `+84`, thiếu chữ số, đầu số cũ, rỗng | Báo đúng field |
| TC-06 | `PlaceSearchIT` | Tìm địa điểm | Response có thêm `diningCategory`, không có `phone` |
| TC-07 | `SharedTripViewIT` | Chuyến chia sẻ có `showCost = false` | `diningCategory` giữ đúng giá trị |

TC-01, TC-06 đổi tập field mong đợi của test TASK-008, TASK-106 vì `place-api.md` v0.3 thêm field.

**Map TEST_PLAN:** SP-09

## 11. Giả định & Câu hỏi mở
- **A1** — Dùng sáu loại quán của CR-014 §5.1; Q2 (khớp biểu tượng App) chưa chốt, đổi danh sách thì phải sửa contract.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V39__place_dining_category_phone.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceFile.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceFileValidator.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceLoadService.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceResponse.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceDetailResponse.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/places/MockPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceDetailIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceDetailRealIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceFileValidatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/community/SharedTripViewIT.java` — sửa
- `data/places/*.json` — sửa
- `data/places/sources/loai-quan-va-dien-thoai-2026-12-26.json` — tạo mới
- `postman/travel-backend.postman_collection.json` — sửa
