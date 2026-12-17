# TASK-059: Thích bài
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (14/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-054 (blocks) — `SharedTripAccess`, `SharedTripMapper` · TASK-050 (blocks) — `Profile.likeCount`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `SharedTripMapper.java` (TASK-054, TASK-057, TASK-060, TASK-062) · `CommunityProfileService.java` (TASK-046, TASK-047, TASK-050); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-059`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Thích, bỏ thích chuyến được chia sẻ; điền số thích vào bài và tổng lượt thích vào hồ sơ.

**In-scope:**
- `PUT`, `DELETE /community/posts/{postId}/like` (§2.8).
- Bảng `community_post_like`; `likeCount`, `isLiked` trong `SharedTripMapper`; `Profile.likeCount`.

**Out-of-scope:**
- Thích bình luận: TASK-058.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-63 (thích bài) · RD-08 (tổng lượt thích) | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-54, FR-BE-47 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.8 (like), §3.1 (`likeCount`), §3.4 |  |
| Design (consumer) | RD-10, RD-08 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 14/20 |  |

## 3. Yêu cầu chức năng
- **FR-T059-1 — Thích.** `PUT`: bài xem được, không ⇒ `404 COMMUNITY_POST_NOT_FOUND`. `INSERT … ON CONFLICT DO NOTHING`. `{ isLiked: true, likeCount }`.
- **FR-T059-2 — Bỏ thích.** `DELETE`: cùng kiểm; xoá dòng. `{ isLiked: false, likeCount }`.
- **FR-T059-3 — Số đếm.** `SharedTripMapper` điền `likeCount`, `isLiked` theo lô. `Profile.likeCount` = tổng lượt thích trên chuyến `public` của người đó (khi được xem).

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-10, RD-08. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/posts/{postId}/like` | — | `200 { isLiked: true, likeCount }` |
| `DELETE /api/app/v1/community/posts/{postId}/like` | — | `200 { isLiked: false, likeCount }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V27__community_post_like.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_post_like` | `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (shared_trip_id, account_id)` · index `(account_id)` |
- Không lấy `post_like` của `social-clean`.

## 6. Quy tắc nghiệp vụ & Biên
- Tự idempotent.
- Sau khi chuyển `public` → `link`, lượt thích của người mất quyền vẫn tính.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Bài không xem được |

## 8. NFR liên quan
- NFR-BE-18.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng thích một bài hai lần THE SYSTEM SHALL chỉ đếm một lượt.
- [ ] WHEN người dùng thích bài không xem được THE SYSTEM SHALL trả `404 COMMUNITY_POST_NOT_FOUND`.
- [ ] WHEN người khác xem hồ sơ `public` có chuyến `public` được thích THE SYSTEM SHALL trả `likeCount` bằng tổng lượt thích các chuyến đó.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PostLikeIT` | Thích hai lần, bỏ thích hai lần | `likeCount` 1, 1, 0, 0 |
| TC-02 | Integration `PostLikeIT` | Thích bài `link` chưa mở link | `404` |
| TC-03 | Integration `PostLikeIT` | `GET /shared-trips/{id}` sau 2 lượt thích | `likeCount = 2`, `isLiked` đúng |
| TC-04 | Integration `PostLikeIT` | Xoá tài khoản B đã thích bài | `likeCount` của bài giảm 1 |
| TC-05 | Integration `PostLikeIT` | Hồ sơ `public` có hai chuyến `public` được 2 và 1 lượt thích, một chuyến `link` được 1 | `Profile.likeCount = 3` |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V27__community_post_like.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/community/api/PostLikeController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostLikeService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/PostLikeRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — sửa
- src/test/java/com/aitravelplanner/community/PostLikeIT.java — tạo mới
