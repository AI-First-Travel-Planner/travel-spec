# TASK-216: Ảnh nơi trong gợi ý check-in
**Complexity**: XS · **Nhóm việc**: RD · **Estimate**: ~30 phút · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-115, TASK-187
**Parallel**: yes — không migration

> Viết 31/12/2026 theo travel-backend issue #191 mục 2.

## 1. Mục đích & Phạm vi
Ví dụ: Minh mở check-in, thấy ảnh Hồ Gươm cạnh tên thay cho icon.

**In-scope:** thêm `coverPhoto` vào `PlaceSuggestion`.
**Out-of-scope:** các mục khác của issue #191.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-62 (RD) | FR-KP-62 |
| PRD hệ | FR-BE-65 | AC-BE-65.10 |
| Contract | `community-api.md` v0.5 §3.16 | CASC-E-063 |

## 3. Yêu cầu chức năng
- **FR-T216-1** — Cả ba nhóm gợi ý có `coverPhoto`, cùng cách lấy với `Place.coverPhoto`; chưa có ảnh ⇒ `null`.

## 5b. Data model & Migration
n/a.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T216-1** — WHEN gọi gợi ý THE SYSTEM SHALL trả `coverPhoto` cho nơi có ảnh, `null` cho nơi chưa có.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | Integration `CheckInSuggestionIT` | Nơi có ảnh, nơi chưa có ảnh |

Eval: không có AI — không cần eval case (rule 07).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/community/application/CheckInPlaceSuggestionService.java` — sửa
- `src/main/java/com/aitravelplanner/place/api/dto/PhotoResponse.java` — sửa
- `src/test/java/com/aitravelplanner/community/CheckInSuggestionIT.java` — sửa
