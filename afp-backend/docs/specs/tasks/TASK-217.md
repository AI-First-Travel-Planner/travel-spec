# TASK-217: Thời lượng ước tính cho quán ăn và chỗ ở
**Complexity**: S · **Nhóm việc**: Dữ liệu · **Estimate**: ~1h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: CR-012
**Parallel**: yes — không migration, không đổi code

> Viết 31/12/2026 theo travel-backend issue #117 mục 6.

## 1. Mục đích & Phạm vi
Ví dụ: thêm một quán cà phê vào 15:00, lịch ghi 15:00–15:45 mà không hỏi số phút.

**In-scope:** điền `visit_minutes` cho `dining`, `lodging` đang trống, bằng script chạy trên CSDL.
**Out-of-scope:** đổi bộ tạo lịch; điểm tham quan; tệp `data/places/*.json` (lệnh `load` ghi đè cột này, nên chạy lại script sau mỗi lần `load`).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| CR | CR-012 §5.4 | Mức theo loại |
| PRD hệ | FR-BE-23 | AC-BE-23.5 |
| Contract | `place-api.md` v0.11 §3.3 | CASC-E-064 |

## 3. Yêu cầu chức năng
- **FR-T217-1** — Mức theo CR-012 §5.4, `visit_source` = "ước tính theo loại địa điểm".
- **FR-T217-2** — Chỉ điền dòng đang `NULL`, gồm cả nơi đã ẩn vì lịch cũ còn dùng. Chạy lại không đổi gì.
- **FR-T217-3** — Có chế độ chạy thử, sao lưu trước khi ghi, và hoàn tác đúng các dòng đã điền.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T217-1** — WHEN chạy script THE SYSTEM SHALL để mọi quán ăn, chỗ ở có thời lượng kèm nhãn ước tính.
- [ ] **AC-T217-2** — WHEN hoàn tác THE SYSTEM SHALL đưa đúng các dòng đó về trống; điểm tham quan không đổi.
- [ ] **AC-T217-3** — WHEN thêm quán vào lịch có `startTime`, thiếu `durationMinutes` THE SYSTEM SHALL xếp giờ theo mức này (`itinerary-api.md` §2.11).

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | SQL trên bản dữ liệu máy | Chạy thử, ghi, chạy lại, hoàn tác trong một giao dịch rồi huỷ |

Eval: đầu vào AI chỉ gồm điểm tham quan (TASK-158) — không cần eval case.
