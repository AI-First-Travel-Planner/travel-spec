# TASK-106: API chi tiết địa điểm và nơi gần đó
**Priority**: P1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-106-chi-tiet-dia-diem (1/2) — phiếu 2 là dữ liệu: địa chỉ, loại nơi, bài giới thiệu cho 6 điểm đến; chưa viết, chưa cấp số
**Dependencies**: TASK-008 (file: `Place.java`, `PlaceResponse.java`, `PlaceSearchIT.java`) · TASK-020 (blocks: bảng `place`, tệp dữ liệu, lệnh `load`) · TASK-021 (blocks: đọc địa điểm từ CSDL) · TASK-029 (blocks: `retired_at` để loại nơi đã ngừng dùng) · TASK-054 (file: `SharedTripResponse.java`) · TASK-061 (file: `PlaceService.java`) · TASK-067 (file: `travel-backend.postman_collection.json`) · `place-api.md` v0.2 (contract, đã ký) — các phiếu này đều đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-106` (26/12/2026): đụng `ApiPaths.java` với TASK-035, 044 → 065; `ErrorCode.java` với TASK-035, 044 → 049, 051, 052, 054, 055, 057, 060, 061, 062, 064; `PlaceService.java` với TASK-061; `SharedTripResponse.java`, `SharedTripViewIT.java` với TASK-054; `travel-backend.postman_collection.json` với TASK-067. Các phiếu này đều đã merge. Phiếu 2 và phiếu của CR-014 nếu sửa `PlaceFile.java`, `PlaceStore.java` thì làm sau phiếu này

> Viết 25/12/2026. CR-013 phương án B đã duyệt 25/12/2026 (Bình, Sang).

## 1. Mục đích & Phạm vi
Màn RD-06 mở một địa điểm bất kỳ theo `id`, có địa chỉ, loại nơi, bài giới thiệu và các nơi gần đó. Phiếu này làm phần mã và chỗ lưu; dữ liệu nhập ở phiếu sau, nên lúc mới lên các field mới đều `null`.

**In-scope:**
- `GET /place/places/{placeId}` và `GET /place/places/{placeId}/nearby`.
- `address`, `category` trong mọi chỗ trả `Place`.
- Cột mới, tệp dữ liệu và bộ kiểm nhận ba field mới.

**Out-of-scope:**
- Nhập địa chỉ, loại nơi, bài giới thiệu vào `data/places/*.json`, và việc có người duyệt bài giới thiệu trước khi nạp (AC-F34.8): phiếu 2.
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
| Design (consumer) | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (RD-06) |

## 3. Yêu cầu chức năng
- **FR-T106-1** — Chi tiết: trả `PlaceDetail` của địa điểm đang dùng, ở bất kỳ điểm đến nào.
- **FR-T106-2** — Nơi gần: địa điểm đang dùng cách ≤ 15.000 m theo đường chim bay, kể cả điểm đến khác, không gồm chính nó. Xếp theo `distanceMeters` rồi `id`. Lọc `type`, phân trang.
- **FR-T106-3** — `Place` ở mọi response có thêm `address`, `category`, luôn có mặt kể cả khi `null`. Chuyến chia sẻ ẩn giá vẫn giữ hai field này.
- **FR-T106-4** — Tệp dữ liệu nhận `address`, `category`, `introduction {text, sourceUrl}`, đều không bắt buộc. `load` ghi đủ; nạp lại tệp đã bỏ field ⇒ cột về `NULL`.
- **FR-T106-5** — Dữ liệu mẫu (mock): nơi thứ 01 của mỗi điểm đến có đủ ba field, nơi khác `null`.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. Màn App dùng: RD-06. Trạng thái App cần nhận:
- **loading:** App chờ response; hai endpoint đồng bộ, không có trạng thái trung gian.
- **empty:** nơi gần trả danh sách rỗng, `total = 0` ⇒ App ẩn dải. `introduction = null` ⇒ ẩn phần giới thiệu. `address = null` ⇒ "Địa chỉ: chưa xác định". `category = null` ⇒ nhãn chung theo `type`.
- **error:** mã lỗi §7.
- **offline:** App không gọi, hiện theo `MASTER.md` §6.

## 5. Giao diện tích hợp & Dữ liệu
Trích `place-api.md` v0.2. Cả hai endpoint: Bearer, envelope `{ success, data }`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/place/places/{placeId}` | `placeId` UUID, bắt buộc | `200 PlaceDetail` |
| `GET /api/app/v1/place/places/{placeId}/nearby` | `placeId` UUID, bắt buộc · `type` enum, tuỳ chọn: `attraction`, `lodging`, `dining` · `limit` integer, tuỳ chọn, 1–30, mặc định 10 · `offset` integer, tuỳ chọn, ≥ 0, mặc định 0 | `200 NearbyPlace[]` + `pagination { limit, offset, total }` |

| Kiểu | Field | Kiểu dữ liệu | Null |
|---|---|---|---|
| `PlaceDetail` (§3.5) | `place` | `Place` | — |
| | `introduction` | `{ text: string, sourceUrl: string }` | ✔ |
| `NearbyPlace` (§3.6) | `place` | `Place` | — |
| | `distanceMeters` | integer, mét, đường chim bay | — |
| `Place` (§3.1), field thêm ở v0.2 | `address` | string ≤ 255 | ✔ |
| | `category` | enum: `beach`, `museum`, `temple_church`, `park_nature`, `market_shopping`, `bridge`, `entertainment`, `landmark`; chỉ cho `attraction` | ✔ |

Các field khác của `Place` giữ như v0.1.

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
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | App hiện bằng `Place` có sẵn trong lịch trình, ẩn bài giới thiệu và nơi gần đó |
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. | `fieldErrors` tại `type`, `limit`, `offset`; chỉ có ở nơi gần |

Mã chung `401 AUTH_*`, `403 ACCOUNT_NOT_REGISTERED`: theo `account-api.md` §4.1.

## 8. NFR liên quan
- NFR-BE-02: thao tác thường p95 < 2 giây.
- NFR-BE-16: mọi mã lỗi có `messageVi`.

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
| TC-14 | `SharedTripViewIT` | Chuyến chia sẻ có `showCost = false` | `place.price = null`; `address`, `category` giữ đúng giá trị (FR-T106-3) |

TC-13 đổi tập field mong đợi của test TASK-008 vì `place-api.md` v0.2 thêm hai field vào `Place`.

**Map TEST_PLAN:** SP-09

## 11. Giả định & Câu hỏi mở
- **A1** — Khoảng cách tính trong mã trên danh sách địa điểm đang dùng (411 nơi trong `data/places` ngày 25/12/2026), không truy vấn PostGIS, để bản mẫu và bản thật cùng một cách tính.
- **A2** — `address` và `introduction.text` được bỏ khoảng trắng hai đầu khi nạp.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V38__place_detail.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa
- `src/main/java/com/aitravelplanner/place/domain/GeoDistance.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceFile.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceFileValidator.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceLoadService.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/PlaceController.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceResponse.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceDetailResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/api/dto/NearbyPlaceResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/MockPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceDetailIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/api/PlaceDetailRealIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceFileValidatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/community/SharedTripViewIT.java` — sửa
- `postman/travel-backend.postman_collection.json` — sửa
