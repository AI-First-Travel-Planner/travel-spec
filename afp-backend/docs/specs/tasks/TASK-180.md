# TASK-180: Ảnh ngoài cho địa điểm (bản demo nội bộ)
**Priority**: P2
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-115 (blocks: bảng `place_photo`, kiểu `Photo`) · `place-api.md` v0.8 (contract) · ADR-E11 mục 12 (Bình chọn 30/12/2026; Sang đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-180` (30/12/2026): `Place.java` với TASK-170 (PR travel-backend 175), và cùng giữ số migration kế tiếp. Các file còn lại trùng với TASK-034, 035, 037, 044, 052, 105, 106, 108, 115, 141, 161, 174, đều đã merge

> Viết 30/12/2026 theo [CR-020](../../../../afp-ecosystem/cr/CR-020-anh-google-maps-demo.md).
> Sửa 31/12/2026: thêm điểm tham quan (CR-020 §8; Bình chọn 31/12/2026; chờ Sang duyệt trên PR). Đổi FR-T180-2, AC-T180-2, AC-T180-4, TC-04 và một dòng ở §6.

## 1. Mục đích & Phạm vi
Quán ăn, chỗ ở và phần lớn điểm tham quan chưa có ảnh. Bản demo nội bộ cần hiện ảnh của chúng, lấy từ link Google Maps đã quét.

**In-scope:** bảng lưu link ngoài; đọc và ghép vào `Place`; cờ cấu hình mặc định tắt.

**Out-of-scope:** lệnh nạp trong repo (nạp bằng tệp SQL để ngoài git, có tệp hoàn tác); tải ảnh về kho; ảnh ngoài cho điểm đến; sửa App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-22, 23 | Gợi ý lưu trú, ăn uống |
| BRD | BRULE-ATP-50 | Dùng ngoại lệ cho bản demo nội bộ, CR-020 Q2 |
| PRD hệ | FR-BE-64 (AC-BE-64.1 → 64.3) | v2.27 |
| CR · ADR | CR-020 · ADR-E11 mục 12 | |
| Contract | `place-api.md` v0.10 §3.7 | CASC-E-048, CASC-E-060, không đổi field |
| Design (consumer) | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` | Không đổi |

## 3. Yêu cầu chức năng
- **FR-T180-1** — Cờ `PLACES_EXTERNAL_PHOTOS`, mặc định `false`. Tắt thì không đọc bảng ảnh ngoài. Bật thì ghi một dòng cảnh báo lúc khởi động.
- **FR-T180-2** — Cờ bật: địa điểm loại bất kỳ không có ảnh ở kho mà có link thì có đúng một ảnh ngoài ở `photos` và `coverPhoto`.
- **FR-T180-3** — Ảnh ngoài có `author = "Google Maps"`, `license = null`, `licenseUrl = null`, `sourceUrl` là trang nơi đó.
- **FR-T180-4** — Phương án, lịch đã lưu cũng có ảnh ngoài, vì `coverPhoto` điền lại lúc trả (TASK-115 FR-T115-2).

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App:

| Trạng thái | App hiện |
|---|---|
| Đang tải | Như ảnh địa điểm khác |
| Không có ảnh | Khung theo loại |
| Ảnh tải lỗi, mất mạng | Khung theo loại |

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint. Backend không gọi Google; App tải ảnh từ `lh3.googleusercontent.com`.

| Bản | Link trả về | Kích thước |
|---|---|---|
| `photos[0]` | link gốc + `=s1600` | `width`, `height` trong bảng, cạnh dài tối đa 1.600 px |
| `coverPhoto` | link gốc + `=w320-h320-c` | 320×320, cắt giữa |

## 5b. Data model & Migration
Bảng `place_external_photo`, số migration là số trống kế tiếp lúc merge (TASK-170 đã giữ V44):

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `place_id` | uuid | Khoá chính, trỏ `place`, xoá cùng địa điểm |
| `url` | varchar(1024) | Bắt đầu bằng `https://lh3.googleusercontent.com/`, không có dấu `=` |
| `width`, `height` | integer | 1–1600 |
| `source` | varchar(64) | Chỉ `Google Maps` |
| `source_url` | varchar(1024) | Bắt đầu bằng `https://` |

Gỡ hết: `DELETE FROM place_external_photo`.

## 6. Quy tắc nghiệp vụ & Biên
| Trường hợp | Kết quả |
|---|---|
| Có cả ảnh ở kho và link ngoài | Chỉ ảnh ở kho |
| Điểm tham quan có dòng trong bảng | Như quán ăn, chỗ ở |
| Lệnh `load-photos` chạy lại | Không đụng bảng ảnh ngoài |
| Link hết hạn | Backend không biết; App hiện khung theo loại |

## 7. Xử lý lỗi
Không có mã lỗi mới.

## 8. NFR liên quan
Cờ bật thì thêm một câu truy vấn mỗi lần đọc địa điểm của một điểm đến; tắt thì không thêm.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T180-1** — WHILE cờ tắt hoặc không đặt, THE SYSTEM SHALL không đọc bảng ảnh ngoài.
- [ ] **AC-T180-2** — WHEN cờ bật và địa điểm có link, THE SYSTEM SHALL trả ảnh theo FR-T180-2, FR-T180-3 và §5.
- [ ] **AC-T180-3** — WHEN nơi có ảnh ở kho, THE SYSTEM SHALL chỉ trả ảnh ở kho.
- [ ] **AC-T180-4** — WHEN cờ bật và điểm tham quan có link mà chưa có ảnh ở kho, THE SYSTEM SHALL trả ảnh ngoài như AC-T180-2.
- [ ] **AC-T180-5** — IF dòng ghi có máy chủ ảnh khác, nguồn khác hoặc thiếu trang nguồn, THEN THE SYSTEM SHALL từ chối ghi.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlaceSourceConfigTest` | Không đặt cờ; cờ bật | 0 lần đọc bảng ảnh ngoài; 1 lần đọc |
| TC-02 | Tích hợp `ExternalPlacePhotoIT` | Một quán, một chỗ ở có link | Đủ trường như §5, FR-T180-3 |
| TC-03 | Tích hợp `ExternalPlacePhotoIT` | Quán có thêm ảnh ở kho | Một ảnh, là ảnh ở kho |
| TC-04 | Tích hợp `ExternalPlacePhotoIT` | Điểm tham quan có dòng | Một ảnh ngoài ở `photos` |
| TC-05 | Tích hợp `ExternalPlacePhotoIT` | Ghi sai máy chủ, sai nguồn, thiếu trang nguồn | CSDL từ chối cả ba |

Bản 30/12 không đổi giá trị mong đợi nào của test cũ. Bản 31/12 đổi giá trị mong đợi của TC-04.

**Map TEST_PLAN:** SP-09, chạy khi cờ tắt nên không đổi kỳ vọng. Khi cờ bật thì kiểm tay ở bản demo: ảnh hiện, dòng nguồn ghi "Google Maps", mở được trang nguồn.

## 11. Giả định & Câu hỏi mở
- **Q1 — Nạp những nơi nào?** Chốt 30/12/2026: 300 ảnh Bình đã duyệt, 50 nơi mỗi điểm đến (CR-020 Q1).
- **Q2 — Ngoại lệ của BRULE-ATP-50.** Đã thêm vào BRD (CR-020 Q2). Sang đồng ý, Bình báo lại 30/12/2026; chờ duyệt trên PR. PR spec merge trước PR code.
- **A1 — Link còn dùng được tới lúc demo.** Chưa rõ hạn của link; mở thử lại vài ngày trước buổi demo.
- **A2 — App không phải sửa.** Đọc mã App ngày 30/12/2026: ẩn giấy phép khi `null`, mở được `sourceUrl`, ảnh tải lỗi thì hiện khung thay thế. Chưa chạy trên máy ảo hay máy thật.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V45__place_external_photo.sql` — tạo mới (xem lại số lúc merge)
- `src/main/java/com/aitravelplanner/place/persistence/PlacePhotoStore.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa (chú thích)
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSourceConfig.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `README.md` — sửa
- `src/test/java/com/aitravelplanner/integrations/places/PlaceSourceConfigTest.java` — sửa
- `src/test/java/com/aitravelplanner/place/persistence/ExternalPlacePhotoIT.java` — tạo mới
