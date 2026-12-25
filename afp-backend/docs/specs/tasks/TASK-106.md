# TASK-106: API chi tiết địa điểm và nơi gần đó
**Priority**: P1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h
**Chain**: CR-013 (1/2) — phiếu 2 là dữ liệu: địa chỉ, loại nơi, bài giới thiệu cho 6 điểm đến
**Dependencies**: TASK-020, TASK-021, TASK-029 (đều đã merge)
**Parallel**: không chạy cùng phiếu sửa `PlaceFile.java`, `PlaceStore.java`

> Viết 25/12/2026. CR-013 phương án B đã duyệt 25/12/2026 (Bình, Sang).

## 1. Mục đích & Phạm vi
Màn RD-06 mở một địa điểm bất kỳ theo `id`, có địa chỉ, loại nơi, bài giới thiệu và các nơi gần đó. Phiếu này làm phần mã và chỗ lưu; dữ liệu nhập ở phiếu sau, nên lúc mới lên các field mới đều `null`.

**In-scope:**
- `GET /place/places/{placeId}` và `GET /place/places/{placeId}/nearby`.
- `address`, `category` trong mọi chỗ trả `Place`.
- Cột mới, tệp dữ liệu và bộ kiểm nhận ba field mới.

**Out-of-scope:**
- Nhập địa chỉ, loại nơi, bài giới thiệu vào `data/places/*.json`.
- Ảnh, số điện thoại, loại quán ăn: CR-014.
- Gộp điểm đánh giá, "Có trong {n} lịch trình", trạng thái đã lưu (CR-013 §3).
- Báo cáo riêng số nơi dùng thời lượng theo loại (AC-BE-44.3, CR-012).

## 2. Truy vết
| Loại | ID |
|---|---|
| Feature | F-GD1-21, 22, 23 (AC-F21.5, F21.6) · F-GD1-34 (AC-F34.8) |
| BRD | BRULE-ATP-50 |
| PRD hệ | FR-BE-58 · FR-BE-44 (AC-BE-44.8) |
| Contract | `place-api.md` v0.2 §2.2, §2.3, §3.1, §3.5, §3.6, §4, §5 · CASC-E-035 |
| Design (consumer) | RD-06 |

## 3. Yêu cầu chức năng
- **FR-T106-1** — Chi tiết: trả `PlaceDetail` của địa điểm đang dùng, ở bất kỳ điểm đến nào.
- **FR-T106-2** — Nơi gần: địa điểm đang dùng cách ≤ 15.000 m theo đường chim bay, kể cả điểm đến khác, không gồm chính nó. Xếp theo `distanceMeters` rồi `id`. Lọc `type`, phân trang.
- **FR-T106-3** — `Place` ở mọi response có thêm `address`, `category`, luôn có mặt kể cả khi `null`. Chuyến chia sẻ ẩn giá vẫn giữ hai field này.
- **FR-T106-4** — Tệp dữ liệu nhận `address`, `category`, `introduction {text, sourceUrl}`, đều không bắt buộc. `load` ghi đủ; nạp lại tệp đã bỏ field ⇒ cột về `NULL`.
- **FR-T106-5** — Dữ liệu mẫu (mock): nơi thứ 01 của mỗi điểm đến có đủ ba field, nơi khác `null`.

## 5b. Data model & Migration
`V38__place_detail.sql`, chỉ thêm cột, đều cho `NULL`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `address` | `varchar(255)` | |
| `category` | `varchar(32)` | Trong danh sách `place-api.md` §3.1, chỉ khi `type = 'attraction'` |
| `introduction_text` | `varchar(1000)` | Có cùng lúc với `introduction_source_url` |
| `introduction_source_url` | `varchar(1024)` | |

## 6. Quy tắc nghiệp vụ & Biên
- `placeId` sai dạng, không có, hoặc đã ngừng dùng ⇒ cùng một lỗi `404`. Kiểm địa điểm trước, tham số sau.
- Địa điểm đang mở thiếu toạ độ ⇒ `200`, danh sách rỗng, `total = 0`. Tham số sai vẫn là `422`.
- `offset` quá tổng số ⇒ danh sách rỗng, `total` giữ đúng.
- Module `place` không gọi `community` (AC-BE-58.6).
- Phương án đã sinh trước khi lên bản này được lưu sẵn dạng JSON nên chưa có hai field mới; App coi thiếu như `null`.
- Ba field mới không gửi cho AI.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. |
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. |

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T106-1** — WHEN gọi chi tiết một nơi đang dùng, THE SYSTEM SHALL trả đủ `Place` và `introduction`; phần chưa có là `null` (AC-BE-58.1).
- [ ] **AC-T106-2** — IF nơi không có, sai dạng `id`, hoặc đã ngừng dùng THEN THE SYSTEM SHALL trả `404 PLACE_NOT_FOUND` ở cả hai endpoint (AC-BE-58.2).
- [ ] **AC-T106-3** — WHEN gọi nơi gần, THE SYSTEM SHALL trả nơi đang dùng trong 15 km, gần trước, không gồm chính nó, nơi thiếu toạ độ và nơi đã ngừng dùng (AC-BE-58.3).
- [ ] **AC-T106-4** — WHEN nơi đang mở không có toạ độ, THE SYSTEM SHALL trả `200` với danh sách rỗng (AC-BE-58.4).
- [ ] **AC-T106-5** — IF `type`, `limit` hoặc `offset` sai THEN THE SYSTEM SHALL trả `422 PLACE_QUERY_INVALID` kèm field sai (AC-BE-58.5).
- [ ] **AC-T106-6** — IF tệp có `address` quá 255 ký tự hoặc trống, `category` lạ hoặc gán cho nơi không phải `attraction`, `introduction` thiếu `text` hoặc `sourceUrl`, `text` quá 1000 ký tự, `sourceUrl` không phải https THEN `validate` SHALL báo lỗi và `load` SHALL không ghi gì (AC-BE-44.8).
- [ ] **AC-T106-7** — WHEN `load` tệp có ba field mới, THE SYSTEM SHALL lưu và trả lại đúng giá trị; nạp lại tệp không có field đó thì trả `null`.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | `PlaceDetailIT` (mock) | Chi tiết `…e0301` | `200`, đủ field; `category = landmark`; có `introduction` |
| TC-02 | `PlaceDetailIT` | Chi tiết `…e0302` | Ba field mới có mặt và là `null` |
| TC-03 | `PlaceDetailIT` | `id` lạ, `abc` ở cả hai endpoint | `404 PLACE_NOT_FOUND` |
| TC-04 | `PlaceDetailIT` | Nơi gần `…e0301` | 8 nơi, từ 0302 tới 0310, không có 0301 và 0305; khoảng cách tăng dần |
| TC-05 | `PlaceDetailIT` | `type=dining`; `limit=3&offset=3`; `offset=100` | Lọc, phân trang đúng; `total` không đổi theo trang |
| TC-06 | `PlaceDetailIT` | Nơi gần `…e0305` (không toạ độ) | `200`, rỗng, `total = 0` |
| TC-07 | `PlaceDetailIT` | `type=hotel`, `limit=0`, `31`, `abc`, `offset=-1` | `422`, đúng field |
| TC-08 | `PlaceDetailIT` | Không token; tài khoản chưa đăng ký | `401`; `403` |
| TC-09 | `PlaceDetailRealIT` (CSDL) | Nạp tệp có ba field, đọc chi tiết; nạp lại tệp bỏ field | Đúng giá trị; sau đó `null`, giữ `id` |
| TC-10 | `PlaceDetailRealIT` | Nơi điểm đến khác ở 14,9 km và 15,1 km | Có nơi đầu, không có nơi sau |
| TC-11 | `PlaceDetailRealIT` | Nơi đã ngừng dùng | Chi tiết `404`; không có trong nơi gần của nơi khác |
| TC-12 | `PlaceFileValidatorTest` | Từng lỗi ở AC-T106-6; đúng 255 và 1000 ký tự | Báo đúng field; đúng ngưỡng thì qua |
| TC-13 | `PlaceSearchIT` | Tìm địa điểm | Response có thêm `address`, `category` |

TC-13 đổi tập field mong đợi của test TASK-008 vì `place-api.md` v0.2 thêm hai field vào `Place`.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **A1** — Khoảng cách tính trong mã trên danh sách địa điểm đang dùng (dưới 400 nơi), không truy vấn PostGIS, để bản mẫu và bản thật cùng một cách tính.
- **A2** — `address` và `introduction.text` được bỏ khoảng trắng hai đầu khi nạp.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V38__place_detail.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java`, `place/domain/GeoDistance.java` (tạo mới)
- `src/main/java/com/aitravelplanner/place/application/{PlaceFile,PlaceFileValidator,PlaceLoadService,PlaceService}.java`
- `src/main/java/com/aitravelplanner/place/persistence/{PlaceStore,DbPlaceSource}.java`
- `src/main/java/com/aitravelplanner/place/api/PlaceController.java`, `api/dto/PlaceResponse.java`, `api/dto/{PlaceDetailResponse,NearbyPlaceResponse}.java` (tạo mới)
- `src/main/java/com/aitravelplanner/integrations/places/MockPlaceSource.java`
- `src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java`
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java`
- `src/test/java/com/aitravelplanner/place/api/{PlaceDetailIT,PlaceDetailRealIT}.java` (tạo mới), `PlaceSearchIT.java`, `place/application/PlaceFileValidatorTest.java`
