# TASK-186: Danh sách địa điểm xếp theo số lượt đánh giá
**Priority**: P1
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~1h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-008 (`PlaceService.search`) · `place-api.md` v0.9 (contract)
**Parallel**: yes — chỉ đổi thứ tự trong `PlaceService.search`

> Viết 30/12/2026. Bình chọn đổi thứ tự 30/12/2026, chờ Sang duyệt trên PR.

## 1. Mục đích & Phạm vi
App chỉ lấy một trang đầu cho mỗi loại: 50 nơi ở bản đồ RD-02 và chỗ chọn nơi, 30 nơi ở dải gợi ý khi không lấy được nơi quanh đó. Xếp theo điểm đánh giá thì trang đầu toàn nơi 4,9–5,0 sao ít lượt đánh giá, nơi nổi tiếng không tới được App. App có xếp lại theo số lượt (TASK-133) nhưng chỉ trong 50 nơi đã nhận.

Số nơi có ảnh trong trang đầu 50 nơi, cộng 6 điểm đến (300 nơi mỗi loại), tính trên bản sao dữ liệu staging 30/12/2026:

| Loại | Xếp theo điểm | Xếp theo số lượt |
|---|---|---|
| Quán ăn | 47 | 195 |
| Chỗ ở | 40 | 96 |
| Điểm tham quan | 26 | 34 |

**In-scope:** thứ tự kết quả của `GET /place/destinations/{destinationId}/places`.

**Out-of-scope:** nơi gần đó (§2.3, xếp theo khoảng cách); ứng viên gửi AI, chọn quán, chọn chỗ ở cho lịch (có thứ tự riêng); BRULE-ATP-29; sửa App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 · F-GD1-34 | |
| PRD hệ | FR-BE-40 (AC-BE-40.6) | v2.23 |
| Contract | `place-api.md` v0.9 §2.1, CQ-PL-01 | CASC-E-052, không đổi field |
| Design (consumer) | `afp-design/app/pages/rd-18-them-vao-lich.md` | Sửa một dòng ghi thứ tự |

## 3. Yêu cầu chức năng
- **FR-T186-1** — Xếp theo `ratingCount` giảm dần, rồi `rating` giảm dần, rồi `id` tăng dần. `null` xếp sau ở cả hai khoá đầu.
- **FR-T186-2** — Có hay không có `type`, `q` đều theo thứ tự này.
- **FR-T186-3** — Không đổi thứ tự ở chỗ khác.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi tham số, field, phân trang (`limit`, `offset`).

## 5b. Data model & Migration
n/a

## 6. Quy tắc nghiệp vụ & Biên
| Trường hợp | Kết quả |
|---|---|
| Cùng số lượt | Điểm cao hơn trước; cùng điểm thì theo `id` |
| Có điểm mà không có số lượt | Sau mọi nơi có số lượt, trước nơi thiếu cả hai |
| App đang tải trang 2 đúng lúc máy chủ đổi bản | Có thể trùng hoặc sót nơi trong lần xem đó; mở lại màn là đúng |

## 7. Xử lý lỗi
Không có mã lỗi mới.

## 8. NFR liên quan
Vẫn xếp trong bộ nhớ trên danh sách đã đọc, không thêm câu truy vấn.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T186-1** — WHEN App tìm địa điểm, THE SYSTEM SHALL trả theo thứ tự FR-T186-1.
- [ ] **AC-T186-2** — WHEN App đọc hết các trang, THE SYSTEM SHALL trả mỗi nơi đúng một lần.
- [ ] **AC-T186-3** — THE SYSTEM SHALL giữ nguyên thứ tự ứng viên gửi AI và nơi gần đó.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlaceServiceTest` | Nhiều lượt điểm thấp; ít lượt điểm cao; cùng số lượt; thiếu số lượt; thiếu cả hai | Đúng thứ tự FR-T186-1 |
| TC-02 | Unit `PlaceServiceTest` | Đọc từng trang 3 nơi tới hết | Đủ 10 nơi, không trùng, cùng thứ tự với đọc một lần |

**Test cũ đổi giá trị mong đợi** vì kiểm đúng thứ tự cũ, dữ liệu mẫu Hội An có ba nơi đầu đổi chỗ:
- `PlaceServiceTest.search_defaults_allTypes_sortedByRatingNullLast`: đổi tên và danh sách mong đợi.
- `PlaceSearchIT.noQuery_returnsAllTenPlaces_fullShape_sortedByRating`: đổi tên, danh sách mong đợi, và vị trí của hai nơi `…0301`, `…0306`. Giá trị từng trường giữ nguyên.

**Map TEST_PLAN:** không đổi.

## 11. Giả định & Câu hỏi mở
- **Q1 — Sang duyệt thứ tự mới.** Chờ trên PR.
- **A1 — Lùi lại.** Hoàn tác PR code rồi deploy; không có dữ liệu hay migration phải sửa.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceServiceTest.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — sửa
