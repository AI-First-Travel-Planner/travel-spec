# TASK-215: Tìm người theo một phần tên
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~2h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-047, TASK-050
**Parallel**: yes — không migration

> Viết 31/12/2026 theo travel-backend issue #185. Sang chốt hai điểm 30/12/2026: hồ sơ riêng tư, route riêng.

## 1. Mục đích & Phạm vi
Ví dụ: Lan gõ "binh" ở Tìm bạn bè, thấy "Bình Nguyễn" và "@binh_ng".

**In-scope:** `GET /community/profiles/search`.
**Out-of-scope:** tìm tổng hợp (RD-04); gợi ý bạn; đổi `by-username`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-65, F-69 (RD) | FR-KP-65, FR-KP-69, R-12.1 |
| PRD hệ | FR-BE-47 | AC-BE-47.4 → 47.6 |
| Contract | `community-api.md` v0.5 §2.1 | CASC-E-063 |
| Design (consumer) | RD-03 | |

## 3. Yêu cầu chức năng
- **FR-T215-1** — Khớp, loại trừ, thứ tự theo contract §2.1.
- **FR-T215-2** — Giới hạn 60 lượt trong 60 giây cho mỗi tài khoản, đếm trong bộ nhớ (một replica).
- **FR-T215-3** — Không log `q`, tên, tên người dùng.

## 5b. Data model & Migration
n/a.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| `q` là "@binh" | Tìm "binh" |
| `q` có "%", "_" | Là chữ thường, không phải ký tự đại diện |
| Chưa có hồ sơ cộng đồng | Coi như `private`, không có tên người dùng ⇒ không ra |

## 7. Xử lý lỗi
Không có mã mới.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T215-1** — WHEN tìm "binh" THE SYSTEM SHALL trả người tên hiển thị "Bình" và người có tên người dùng bắt đầu bằng "binh".
- [ ] **AC-T215-2** — IF hồ sơ `private` THEN THE SYSTEM SHALL chỉ trả khi `q` đúng cả tên người dùng.
- [ ] **AC-T215-3** — IF hai người chặn nhau THEN THE SYSTEM SHALL không trả người kia, cả hai chiều.
- [ ] **AC-T215-4** — WHEN quá giới hạn THE SYSTEM SHALL trả `429` kèm `Retry-After`.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 | Integration `ProfileSearchIT` | Tên hiển thị, tên người dùng, dấu, "@", "_"; thứ tự; phân trang |
| TC-02 | Integration | Riêng tư, chặn hai chiều, chính mình |
| TC-03 | Integration | `q` ngắn, dài; quá giới hạn |

Eval: không có AI — không cần eval case (rule 07).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/community/application/ProfileSearchService.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/CommunityProfileController.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/community/ProfileSearchIT.java` — tạo mới
