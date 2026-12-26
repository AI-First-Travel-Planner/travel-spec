# TASK-115: Ảnh địa điểm
**Priority**: P1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-070 (blocks: `MediaStorage`, ký URL) · TASK-108 (file: `Place.java`, `PlaceFile.java`, `PlaceResponse.java`, `PlaceDetailResponse.java`, `DbPlaceSource.java`) · `place-api.md` v0.4 (contract) · ADR-E11 mục 10 (chờ Sang duyệt)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-115` và so theo tên file (26/12/2026), các phiếu này đều đã merge: `Place.java`, `PlaceResponse.java`, `MockPlaceSource.java`, `PlaceSearchIT.java` với TASK-008, 106, 108; `PlaceFile.java` với TASK-020, 106, 108; `PlaceDetailResponse.java`, `PlaceDetailIT.java` với TASK-106, 108; `DbPlaceSource.java` với TASK-021, 029, 106, 108; `PlaceDataCommand.java` với TASK-020, 029; `PlaceDataCommandIT.java` với TASK-020; `PlaceSourceConfig.java`, `PlaceSourceConfigTest.java` với TASK-008, 021; `SharedTripResponse.java`, `SharedTripViewIT.java` với TASK-054, 106, 108; `MediaStorage.java` với TASK-070; `PlanOptionSnapshotFactory.java` với TASK-012, 015, 023, 028, 036, 043, 080; `PlanOptionSnapshotFactoryTest.java` với TASK-012, 015, 023, 028; `PlanOptionService.java` với TASK-012, 016, 019, 038, 080; `ItineraryChoiceWriter.java` với TASK-078, 081; `ItineraryService.java` với TASK-016, 025, 028, 038, 043, 079, 080, 081; `travel-backend.postman_collection.json` với TASK-067, 073, 106, 108. TASK-116, 117 chỉ trùng tên `README.md`

> Viết 26/12/2026. CR-014 phương án B đã duyệt 26/12/2026; Q4 do Bình chốt cùng ngày.

## 1. Mục đích & Phạm vi
App hiện ảnh thật ở trang chi tiết RD-06, thẻ địa điểm và lịch trình, có ghi tác giả và giấy phép.

**In-scope:**
- `Place.coverPhoto` ở mọi chỗ trả `Place`, gồm phương án và lịch trình đã lưu; `PlaceDetail.photos`.
- Lệnh kiểm và nạp ảnh từ tệp `data/places/photos/<code>.json`.
- Tệp ảnh của 85 điểm tham quan (98 ảnh), lấy từ Wikimedia Commons.

**Out-of-scope:**
- Ảnh quán ăn, chỗ ở, ảnh đội tự chụp, ảnh người dùng.
- Chạy lệnh nạp trên staging: việc vận hành sau khi merge.

## 2. Truy vết
| Loại | ID |
|---|---|
| Feature | F-GD1-21, 22, 23 · F-GD1-34 |
| BRD | BRULE-ATP-50 |
| PRD hệ | FR-BE-58 (AC-BE-58.8) · FR-BE-44 (AC-BE-44.10) |
| ADR | ADR-E11 mục 2, 5, 10 |
| Contract | `place-api.md` v0.4 §3.1, §3.5, §3.7, §5 · CASC-E-037 |
| Design (consumer) | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (RD-06) |

## 3. Yêu cầu chức năng
- **FR-T115-1** — `Place.coverPhoto` là bản thu nhỏ 320×320 của ảnh đầu, cùng tác giả và giấy phép, `null` khi chưa có. `PlaceDetail.photos` là bản lớn, theo thứ tự trong tệp, rỗng khi chưa có. Hai field luôn có mặt.
- **FR-T115-2** — Bản chụp phương án, `diningOptions`, `lodgingOptions`, `unscheduledSuggestions` lưu `coverPhoto = null`; khi trả thì điền theo `id` địa điểm. Bản đã lưu trước phiếu này cũng được điền.
- **FR-T115-3** — Lệnh `validate-photos` kiểm tệp, không cần kho. Lệnh `load-photos` kiểm tệp, tải ảnh chưa có vào kho, rồi ghi CSDL.
- **FR-T115-4** — Chạy lại `load-photos` với cùng tệp ⇒ không tải lại ảnh nào, dữ liệu không đổi.
- **FR-T115-5** — Ảnh không còn trong tệp ⇒ xoá dòng CSDL, sau đó xoá ở kho. Xoá ở kho lỗi ⇒ in mã ảnh, dữ liệu vẫn đúng.
- **FR-T115-6** — Dữ liệu mẫu (mock): nơi thứ 01 của mỗi điểm đến có một ảnh, nơi khác không có.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App: không có ảnh hoặc `url` không tải được ⇒ khung theo loại. Các trạng thái khác như TASK-106 §4.

## 5. Giao diện tích hợp & Dữ liệu
Trích `place-api.md` v0.4. Không có endpoint mới.

| Kiểu | Field | Kiểu dữ liệu | Null |
|---|---|---|---|
| `Place` | `coverPhoto` | `Photo` | ✔ |
| `PlaceDetail` | `photos` | `Photo[]`, tối đa 5 | — |
| `Photo` | `url`, `author` | string | — |
| | `width`, `height` | integer | — |
| | `license`, `licenseUrl`, `sourceUrl` | string | ✔ |

Tệp `data/places/photos/<code>.json`: `{ destination, photos: [{ sourceRef, imageUrl, author, license, licenseUrl, sourceUrl }] }`. `sourceRef` là mã địa điểm trong `data/places/<code>.json`; nhiều dòng cùng `sourceRef` thì theo thứ tự.

## 5b. Data model & Migration
`V40__place_photo.sql`, bảng `place_photo`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `place_id` | `uuid` | Khoá ngoại `place`, xoá theo; khoá chính cùng `position` |
| `position` | `smallint` | 0 → 4 |
| `public_id` | `varchar(255)` | Mã ảnh ở kho |
| `width`, `height` | `integer` | > 0 |
| `author` | `varchar(255)` | |
| `license` | `varchar(64)` | `NULL` được |
| `license_url`, `source_url` | `varchar(1024)` | `NULL` được |

## 6. Quy tắc nghiệp vụ & Biên
- Giấy phép nhận: `CC0`, `Public domain`, `CC BY <bản>`, `CC BY-SA <bản>` (có thể kèm mã nước). Có `NC`, `ND` hoặc loại khác ⇒ lỗi.
- `imageUrl` phải ở `upload.wikimedia.org` hoặc `thumb.wikimedia.org` (bản thu nhỏ), `sourceUrl` ở `commons.wikimedia.org`. `author`, `sourceUrl` bắt buộc; `licenseUrl` bắt buộc trừ `Public domain`.
- Tối đa 5 ảnh mỗi địa điểm; không trùng ảnh trong một địa điểm.
- `sourceRef` không có trong CSDL của điểm đến ⇒ lỗi, không nạp.
- Mã ảnh ở kho: `<MEDIA_FOLDER>/places/<mã băm của imageUrl>`, nên chạy lại không tạo bản trùng.
- Một ảnh tải lỗi ⇒ lệnh dừng, CSDL giữ nguyên. Ảnh đã lên kho được dùng lại ở lần chạy sau.
- Ảnh tải về tối đa 10 MB.
- Lệnh `load` dữ liệu địa điểm không đụng tới ảnh của nơi còn trong tệp.
- Không ghi URL ký vào log hay CSDL.

## 7. Xử lý lỗi
Không có mã lỗi API mới. Lệnh in lỗi theo từng dòng, mã thoát khác 0. `load-photos` với kho giả ⇒ từ chối, trừ khi chạy test.

## 8. NFR liên quan
- NFR-BE-02: thao tác thường p95 < 2 giây. Ký URL không gọi mạng; đọc ảnh thêm một câu truy vấn cho mỗi điểm đến.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T115-1** — WHEN trả `Place` hoặc `PlaceDetail` của nơi có ảnh, THE SYSTEM SHALL trả ảnh kèm tác giả, giấy phép; nơi không có ảnh thì `null`, rỗng (AC-BE-58.8).
- [ ] **AC-T115-2** — WHEN trả phương án hoặc lịch trình đã lưu, THE SYSTEM SHALL điền `coverPhoto` hiện tại; bản lưu trong CSDL SHALL không chứa URL ảnh.
- [ ] **AC-T115-3** — IF tệp ảnh vi phạm §6 THEN lệnh SHALL báo đúng field, không tải gì, không ghi gì (AC-BE-44.10).
- [ ] **AC-T115-4** — WHEN chạy `load-photos` lần hai với cùng tệp, THE SYSTEM SHALL không tải lại ảnh và giữ nguyên dữ liệu.
- [ ] **AC-T115-5** — IF một ảnh không tải được THEN CSDL SHALL giữ nguyên như trước khi chạy.
- [ ] **AC-T115-6** — WHEN ảnh bị bỏ khỏi tệp, THE SYSTEM SHALL xoá dòng CSDL rồi xoá ở kho.
- [ ] **AC-T115-7** — THE SYSTEM SHALL có mọi tệp `data/places/photos/*.json` qua kiểm, mọi `sourceRef` có trong tệp địa điểm.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | `PlaceDetailIT` (mock) | Chi tiết `…e0301`, `…e0302` | Có một ảnh; `coverPhoto` cùng tác giả, giấy phép, nguồn với `photos[0]`, khác `url`, cỡ 320×320; nơi kia `null`, rỗng |
| TC-02 | `PlaceSearchIT` | Tìm địa điểm | Response có thêm `coverPhoto` |
| TC-03 | `PlacePhotoFileTest` | Tệp đúng; từng lỗi ở §6 | Qua; báo đúng field |
| TC-04 | `PlacePhotoLoadIT` (CSDL) | Nạp hai ảnh, đọc chi tiết | Đúng thứ tự, tác giả, giấy phép, kích thước; `coverPhoto` là URL bản thu nhỏ |
| TC-05 | `PlacePhotoLoadIT` | Nạp lại cùng tệp | Không tải thêm |
| TC-06 | `PlacePhotoLoadIT` | Ảnh thứ hai tải lỗi | CSDL giữ nguyên |
| TC-07 | `PlacePhotoLoadIT` | Bỏ một ảnh; xoá ở kho lỗi | Dòng mất, ảnh ở kho mất; khi lỗi thì báo mã ảnh |
| TC-08 | `PlacePhotoLoadIT` | `sourceRef` lạ | Từ chối, không ghi |
| TC-09 | `CoverPhotosTest` | Bản chụp cũ thiếu field, bản mới `null`, nơi không có ảnh | Điền đúng; nơi không có ảnh là `null` |
| TC-10 | `CoverPhotoSnapshotIT` | Bản chụp phương án và lịch trình trong CSDL | Không chứa URL ảnh; response có ảnh |
| TC-11 | `SharedTripViewIT` | `showCost = false` | `coverPhoto` vẫn có |
| TC-12 | `PlacePhotoFileTest` | Mọi tệp trong `data/places/photos` | Qua |
| TC-13 | `HttpPhotoDownloaderTest` | Ảnh đúng 10 MB; ảnh lớn hơn 10 MB (§6) | Nhận; báo lỗi, không trả ảnh |
| TC-14 | `PlaceDataCommandIT` | `load-photos` khi kho ảnh là bản giả, không ở chế độ test (§7) | Từ chối, mã thoát khác 0, CSDL giữ nguyên |

TC-01, TC-02 đổi tập field mong đợi của test TASK-008, TASK-106 vì `place-api.md` v0.4 thêm field.

**Map TEST_PLAN:** SP-09

## 11. Giả định & Câu hỏi mở
- **A1** — Xoá địa điểm khỏi `data/places` thì dòng ảnh mất theo, ảnh ở kho còn lại. Chấp nhận vì là ảnh giấy phép tự do.
- **A2** — Response chọn lịch trình lưu để phát lại (idempotency) có thể chứa URL ký tới 24 giờ. Đề xuất chấp nhận vì là ảnh công khai. **Chờ Sang trả lời** (PR travel-spec 160, câu 2). Sang đồng ý thì ghi ngoại lệ này vào AC-T115-2 và §6; không đồng ý thì bỏ URL khỏi response được lưu.
- **A3** — Phiếu vượt trần 24 file của `/task-review` mục L: §12 có 44 file, gồm 24 file mã, 12 file test, 6 tệp dữ liệu, Postman và README. Giữ một phiếu, không tách: mã đã viết xong ở PR travel-backend 144, và hai phần (trả ảnh, nạp ảnh) dùng chung bảng `place_photo`. Bình chốt 26/12/2026, Sang xem ở PR.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V40__place_photo.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceFile.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlacePhotoFile.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlacePhotoLoadService.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceDataCommand.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/PlacePhotoStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceResponse.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceDetailResponse.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/CoverPhotos.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/api/dto/PhotoResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/PhotoDownloader.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/HttpPhotoDownloader.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSourceConfig.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/places/MockPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/media/MediaStorage.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/media/CloudinaryMediaStorage.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/media/MockMediaStorage.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryChoiceWriter.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceDetailIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/CoverPhotosTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlacePhotoFileTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlacePhotoLoadIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlaceDataCommandIT.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/places/HttpPhotoDownloaderTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/places/PlaceSourceConfigTest.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/media/CloudinaryUploadTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/CoverPhotoSnapshotIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/community/SharedTripViewIT.java` — sửa
- `data/places/photos/da_lat.json` — tạo mới
- `data/places/photos/da_nang.json` — tạo mới
- `data/places/photos/ha_noi.json` — tạo mới
- `data/places/photos/hoi_an.json` — tạo mới
- `data/places/photos/tp_hcm.json` — tạo mới
- `data/places/photos/vung_tau.json` — tạo mới
- `postman/travel-backend.postman_collection.json` — sửa
- `README.md` — sửa
