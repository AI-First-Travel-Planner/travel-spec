# TASK-174: Ảnh điểm đến
**Priority**: P1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-115 (blocks: `MediaStorage.upload`, `PhotoDownloader`, luật giấy phép) · `trip-api.md` v0.5 (contract) · ADR-E11 mục 11 (Sang đồng ý, Bình báo lại 29/12/2026)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-174` (29/12/2026): `PlacePhotoFile.java`, `PlacePhotoLoadService.java`, `README.md` với TASK-115; `travel-backend.postman_collection.json` với TASK-067, 106, 108, 115; `MIGRATIONS.md` với TASK-037. Các phiếu này đều đã merge. Phiếu CR-019 chưa viết sẽ cùng sửa `DestinationResponse.java` (thêm `coordinates`)

> Viết 29/12/2026 theo [travel-backend issue 119](https://github.com/AI-First-Travel-Planner/travel-backend/issues/119). Cách làm do Backend đề xuất; Sang đồng ý, Bình báo lại 29/12/2026.

## 1. Mục đích & Phạm vi
Màn chờ AI (RD-61), so sánh phương án (RD-62), lịch từng ngày (RD-63) và trang chủ cần ảnh của điểm đến. Danh mục điểm đến chưa trả ảnh nên App chỉ có ảnh đóng gói sẵn.

**In-scope:**
- `Destination.photos`, `Destination.coverPhoto` ở `GET /trip/destinations`.
- Lệnh kiểm và nạp ảnh từ tệp `data/destinations/photos.json`.
- Tệp ảnh của 6 điểm đến, mỗi nơi 2 đến 4 ảnh, lấy từ Wikimedia Commons.
- Tách phần dùng chung với ảnh địa điểm (luật giấy phép, đưa ảnh vào kho); lệnh của TASK-115 giữ nguyên hành vi.

**Out-of-scope:**
- `Destination.coordinates` (CR-019).
- Ảnh trong `Trip.destinations`, `TripSummary.destinations`: App ghép theo `destinationId`.
- Hiện ảnh trên App (phiếu của App).
- Chạy lệnh nạp trên staging: việc vận hành sau khi merge và sau khi ảnh được duyệt.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-10, 34 | Danh mục điểm đến |
| BRD | BRULE-ATP-08 | 6 điểm đến |
| PRD hệ | FR-BE-62 (AC-BE-62.1 → 62.5) · FR-BE-14 | v2.19 |
| ADR | ADR-E11 mục 2, 5, 11 | |
| Contract | `trip-api.md` v0.5 §2.1, §3.1, §5 · `place-api.md` §3.7 (kiểu `Photo`) | CASC-E-046, chỉ thêm field |
| Design (consumer) | `afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md`, `rd-62-so-sanh-3-phuong-an.md`, `rd-63-lich-tung-ngay-tuy-chinh.md` | |

## 3. Yêu cầu chức năng
- **FR-T174-1** — `photos` là ảnh bản lớn theo thứ tự trong tệp, tối đa 4, rỗng khi chưa có. `coverPhoto` là bản 320×320 của `photos[0]`, cùng tác giả và giấy phép, `null` khi `photos` rỗng. Hai field luôn có mặt.
- **FR-T174-2** — Lệnh `validate` kiểm tệp, không gọi mạng, không cần kho ảnh.
- **FR-T174-3** — Lệnh `load` kiểm tệp, tải ảnh chưa có vào kho, kiểm cỡ ảnh ở kho, rồi thay toàn bộ ảnh trong CSDL bằng một giao dịch. Chạy lại cùng tệp thì không tải lại ảnh nào.
- **FR-T174-4** — Ảnh không còn trong tệp ⇒ xoá dòng CSDL, sau đó xoá ở kho. Xoá ở kho lỗi ⇒ in mã ảnh, dữ liệu vẫn đúng.
- **FR-T174-5** — URL ký sinh lúc trả; không lưu vào CSDL, không ghi log.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App:

| Trạng thái | App hiện |
|---|---|
| Đang tải | Theo từng màn, không chờ ảnh |
| `photos` rỗng | Ảnh đóng gói, không có thì cảnh vẽ |
| `url` không tải được, mất mạng | Như `photos` rỗng |
| Có ảnh | Ảnh, kèm chỗ xem tác giả và giấy phép (`trip-api.md` §3.1) |

## 5. Giao diện tích hợp & Dữ liệu
`GET /api/app/v1/trip/destinations`: không đổi tham số, phân trang, mã lỗi.

| Kiểu | Field | Kiểu dữ liệu | Null |
|---|---|---|---|
| `Destination` | `photos` | `Photo[]`, tối đa 4 | — |
| | `coverPhoto` | `Photo` | ✔ |
| `Photo` | `url`, `author` | string | — |
| | `width`, `height` | integer | — |
| | `license`, `sourceUrl` | string | Contract cho `null`; ảnh điểm đến luôn có |
| | `licenseUrl` | string | ✔ |

Tệp `data/destinations/photos.json`, một tệp cho cả 6 nơi: `{ photos: [{ destination, imageUrl, author, license, licenseUrl, sourceUrl }] }`. `destination` là `Destination.code`; nhiều dòng cùng `destination` thì theo thứ tự.

## 5b. Data model & Migration
`V41__destination_photo.sql`, bảng `destination_photo`, module `trip`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `destination_id` | `uuid` | Khoá ngoại `destination`; khoá chính cùng `position` |
| `position` | `smallint` | 0 → 3 |
| `public_id` | `varchar(255)` | Mã ảnh ở kho; không trùng trong một điểm đến |
| `width`, `height` | `integer` | > 0, `width > height` |
| `author` | `varchar(255)` | |
| `license` | `varchar(64)` | |
| `license_url` | `varchar(1024)` | `NULL` được |
| `source_url` | `varchar(1024)` | |

## 6. Quy tắc nghiệp vụ & Biên
- Giấy phép, trang nguồn, tác giả: như TASK-115 §6. Nhận `CC0`, `Public domain`, `CC BY <bản>`, `CC BY-SA <bản>`; `NC`, `ND` hoặc loại khác ⇒ lỗi. `imageUrl` ở `upload.wikimedia.org` hoặc `thumb.wikimedia.org`, `sourceUrl` ở `commons.wikimedia.org`.
- Tối đa 4 ảnh mỗi điểm đến, không trùng ảnh trong một điểm đến. `destination` ngoài danh mục ⇒ lỗi.
- Điểm đến không có trong tệp ⇒ không có ảnh sau khi nạp.
- Cỡ ảnh lấy từ bản lưu ở kho, không lấy theo tệp. Rộng dưới 1.200 px, hoặc rộng không lớn hơn cao ⇒ từ chối cả tệp, CSDL giữ nguyên. Ảnh vừa tải lên mà không đạt thì xoá lại ở kho.
- Mã ảnh ở kho: `<MEDIA_FOLDER>/destinations/<mã băm của imageUrl>`.
- Một ảnh tải lỗi ⇒ lệnh dừng, CSDL giữ nguyên. Ảnh đã lên kho được dùng lại ở lần chạy sau.
- Không chạy hai lệnh nạp cùng lúc trên một môi trường.

## 7. Xử lý lỗi
Không có mã lỗi API mới. Lệnh in lỗi theo từng dòng, mã thoát khác 0. `load` với kho giả ⇒ luôn từ chối.

## 8. NFR liên quan
- NFR-BE-02: thao tác thường p95 < 2 giây. Ký URL không gọi mạng; danh mục thêm một câu truy vấn, không theo số điểm đến.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T174-1** — WHEN gọi danh mục, THE SYSTEM SHALL trả `photos` đúng thứ tự trong tệp và `coverPhoto` 320×320 của ảnh đầu, kèm tác giả, giấy phép; nơi chưa có ảnh thì rỗng và `null` (AC-BE-62.1).
- [ ] **AC-T174-2** — IF tệp vi phạm §6 THEN lệnh SHALL báo đúng field, không tải gì, không ghi gì (AC-BE-62.2).
- [ ] **AC-T174-3** — IF ảnh ở kho không ngang hoặc rộng dưới 1.200 px THEN lệnh SHALL từ chối, giữ nguyên CSDL và không để lại ảnh vừa tải; kho lỗi lúc xoá thì in mã ảnh cần xoá tay (AC-BE-62.3).
- [ ] **AC-T174-4** — WHEN nạp lại cùng tệp, THE SYSTEM SHALL không tải lại ảnh và giữ nguyên dữ liệu (AC-BE-62.4).
- [ ] **AC-T174-5** — IF một ảnh không tải được THEN CSDL SHALL giữ nguyên như trước khi chạy.
- [ ] **AC-T174-6** — WHEN ảnh bị bỏ khỏi tệp, THE SYSTEM SHALL xoá dòng CSDL rồi xoá ở kho (AC-BE-62.4).
- [ ] **AC-T174-7** — THE SYSTEM SHALL có `data/destinations/photos.json` qua kiểm, mỗi điểm đến 2 đến 4 ảnh.
- [ ] **AC-T174-8** — THE SYSTEM SHALL không lưu URL ký vào CSDL (AC-BE-62.5).
- [ ] **AC-T174-9** — THE SYSTEM SHALL giữ nguyên mọi test của TASK-115 khi tách phần dùng chung.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | `DestinationPhotoLoadIT` | Chưa nạp ảnh, gọi danh mục | Cả 6 nơi: `photos` rỗng, `coverPhoto` có mặt và là `null` |
| TC-02 | `DestinationPhotoLoadIT` | Nạp hai ảnh Hà Nội, một ảnh Hội An (1600×900, 1200×800), gọi danh mục | Đúng thứ tự, tác giả, giấy phép, kích thước; `coverPhoto` 320×320, `url` khác `photos[0].url`; nơi khác rỗng; phân trang vẫn đúng |
| TC-03 | `DestinationPhotoLoadIT` | Nạp lại cùng tệp | Không tải thêm, dòng CSDL như cũ |
| TC-04 | `DestinationPhotoLoadIT` | Ảnh thứ hai tải lỗi | CSDL giữ nguyên; lần sau dùng lại ảnh đã lên kho |
| TC-05 | `DestinationPhotoLoadIT` | Bỏ một ảnh; xoá ở kho lỗi | Dòng mất, ảnh ở kho mất; khi lỗi thì báo mã ảnh |
| TC-06 | `DestinationPhotoLoadIT` | Ảnh 1199×800; 1200×1200; 1200×1600 | Từ chối, CSDL giữ nguyên, ảnh vừa tải không còn ở kho; kho lỗi lúc xoá ⇒ lỗi trả về có mã ảnh |
| TC-07 | `DestinationPhotoLoadIT` | Tệp sai | Từ chối trước khi tải |
| TC-08 | `DestinationPhotoLoadIT` | Đọc bảng sau khi nạp | Không cột nào chứa `http` ngoài `license_url`, `source_url` |
| TC-09 | `DestinationPhotoFileTest` | Tệp đúng; từng lỗi ở §6; 5 ảnh; trùng ảnh; field lạ | Qua; báo đúng field |
| TC-10 | `DestinationPhotoFileTest` | `data/destinations/photos.json` | Qua; đủ 6 nơi, mỗi nơi 2 đến 4 ảnh |
| TC-11 | `DestinationPhotoCommandIT` | Chạy lệnh như một lượt khởi động: `validate`, `load` với kho giả, lệnh lạ, thiếu tệp | Mã thoát 0, 1, 2, 2; kho giả bị từ chối, CSDL giữ nguyên |
| TC-12 | Các test TASK-115 | Sau khi tách phần dùng chung | Xanh, không sửa giá trị mong đợi |

**Map TEST_PLAN:** SP-10

## 11. Giả định & Câu hỏi mở
- **Q1 (đã chốt: Sang đồng ý, Bình báo lại 29/12/2026)** — Nguồn ảnh: Wikimedia Commons, bốn loại giấy phép ở §6, người duyệt từng ảnh. Trả lời câu 1 của issue. CQ-E11 chỉ nói ảnh địa điểm nên không trái.
- **Q2 (đã chốt: Sang đồng ý, Bình báo lại 29/12/2026)** — Dùng `Photo` thay `MediaRef` mà issue nêu, vì `MediaRef` không có tác giả và giấy phép. App phải hiện hai thông tin này. Trả lời câu 2 của issue. `mediaId` không có vì ảnh không nằm trong bảng `media`; `thumbUrl` chỉ có cho ảnh đầu, ở `coverPhoto`.
- **A1** — Danh mục là 6 điểm đến lúc ra mắt. Nơi ngoài danh mục mà issue nhắc tới chưa có bản ghi `Destination`, App tiếp tục dùng cảnh vẽ.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V41__destination_photo.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/media/CuratedPhotoRules.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/media/CuratedPhotoStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlacePhotoFile.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlacePhotoLoadService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/domain/DestinationPhoto.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/DestinationPhotoStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/DestinationPhotoFile.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/DestinationPhotoLoadService.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/DestinationPhotoCommand.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/DestinationPhotoService.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/DestinationPhotoResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/DestinationResponse.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — sửa
- `src/test/java/com/aitravelplanner/trip/application/DestinationPhotoFileTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/application/DestinationPhotoLoadIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/application/DestinationPhotoCommandIT.java` — tạo mới
- `data/destinations/photos.json` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/PhotoDownloader.java` — sửa chú thích
- `docs/progress/journal/2026-12-29-task-174-anh-diem-den.md` — tạo
- `build.gradle` — sửa (test chạy lại khi `data/destinations` đổi)
- `docs/db/MIGRATIONS.md` — sửa
- `postman/travel-backend.postman_collection.json` — sửa
- `README.md` — sửa
