# TASK-218: Danh sách và chi tiết tour
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~3h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-106, TASK-212 (V57, V58 lên trước)
**Parallel**: no — migration V59

> Viết 31/12/2026 theo CR-028.

## 1. Mục đích & Phạm vi
Ví dụ: Lan mở mục Tour của Đà Lạt, thấy 4 tour có ảnh, giá mỗi người, thời lượng, và chữ "Dữ liệu mẫu".

**In-scope:** `tour-api.md` v0.1 §2.1, §2.2; bộ tour mẫu.
**Out-of-scope:** thêm tour vào lịch; chấm điểm; quản trị nhập tour.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-36 (RD) | FR-LT-36, AC-LT-36.1, 36.2, 36.4 |
| PRD hệ | FR-BE-70 | |
| Contract | `tour-api.md` v0.1 | CASC-E-065 |
| Design (consumer) | RD-19, 19b | |

## 3. Yêu cầu chức năng
- **FR-T218-1** — Danh sách, tìm, phân trang, thứ tự theo contract §2.1. Tour ẩn không ra ở cả hai đường.
- **FR-T218-2** — Ảnh lấy từ địa điểm khai ở tour, theo mã nguồn; nơi đã ẩn hoặc chưa có ảnh thì bỏ qua.
- **FR-T218-3** — 24 tour mẫu, `is_sample = true`, nhà cung cấp "Nhà cung cấp mẫu", không có liên kết.

## 5b. Data model & Migration
V59 `tour` (`data-model.md` §4.9), kèm dữ liệu mẫu. Id mẫu cố định `…0d{điểm đến}{thứ tự}`.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Thiếu giá, thời lượng | `unknown`, giá trị `null`, không phải 0 |
| `q` toàn khoảng trắng | `TOUR_QUERY_INVALID` |
| `tripId` có và là thành viên | `isInItinerary = false` |

## 7. Xử lý lỗi
Theo contract §4.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T218-1** — WHEN mở danh sách của một trong 6 điểm đến THE SYSTEM SHALL trả 4 tour mẫu đúng thứ tự.
- [ ] **AC-T218-2** — IF tour bị ẩn THEN THE SYSTEM SHALL không trả trong danh sách và trả `404` ở chi tiết.
- [ ] **AC-T218-3** — IF tour thiếu giá hoặc thời lượng THEN THE SYSTEM SHALL trả `unknown` và `null`.
- [ ] **AC-T218-4** — WHEN tìm "thac" THE SYSTEM SHALL trả tour có "Thác" trong tên.
- [ ] **AC-T218-5** — IF người gọi không ở trong `tripId` THEN THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND`.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | Unit `TourServiceTest` | Tìm không dấu, phân trang, tham số sai, điểm đến lạ, thiếu giá và thời lượng, ảnh, tour không có |
| TC-02 | Unit `TourSeedTest` | Mã ảnh trong V59 có trong dữ liệu địa điểm đúng điểm đến và có ảnh |
| TC-03 | Integration `TourIT` | Dữ liệu mẫu, tour ẩn, `tripId` của mình và của người khác, chưa đăng nhập |

Eval: không có AI — không cần eval case (rule 07).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V59__tour.sql` — tạo mới
- `src/main/java/com/aitravelplanner/tour/**` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java`, `place/persistence/PlaceStore.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
