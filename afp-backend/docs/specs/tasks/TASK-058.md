# TASK-058: Thích bình luận
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (13/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-057 (blocks) — `community_comment`, `PostCommentService`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `PostCommentRepository.java` (TASK-057) · `PostCommentService.java` (TASK-057) · `PostCommentController.java` (TASK-057); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-058`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Thích, bỏ thích một bình luận; hiện số thích, `isLiked` trong danh sách bình luận.

**In-scope:**
- `PUT`, `DELETE /community/posts/{postId}/comments/{commentId}/like` (§2.8).
- Bảng `community_comment_like`; `likeCount`, `isLiked` trong `Comment`.

**Out-of-scope:**
- Thích bài: TASK-059.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-63 (thích bình luận) | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-54 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.8 (comment like), §3.6 |  |
| Design (consumer) | RD-09 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 13/20 |  |

## 3. Yêu cầu chức năng
- **FR-T058-1 — Thích.** `PUT`: bài xem được (không ⇒ `404 COMMUNITY_POST_NOT_FOUND`); bình luận thuộc bài, tác giả không chặn hai chiều (không ⇒ `404 COMMUNITY_COMMENT_NOT_FOUND`). `INSERT … ON CONFLICT DO NOTHING`. `{ isLiked: true, likeCount }`.
- **FR-T058-2 — Bỏ thích.** `DELETE`: cùng kiểm; xoá dòng. `{ isLiked: false, likeCount }`.
- **FR-T058-3 — Danh sách.** `GET /comments` điền `likeCount`, `isLiked` theo lô.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-09. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/posts/{postId}/comments/{commentId}/like` | — | `200 { isLiked: true, likeCount }` |
| `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}/like` | — | `200 { isLiked: false, likeCount }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V26__community_comment_like.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_comment_like` | `comment_id` → `community_comment(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (comment_id, account_id)` |

## 6. Quy tắc nghiệp vụ & Biên
- Tự idempotent.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Bài không xem được |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. | Bình luận không có, không thuộc bài, tác giả chặn |

## 8. NFR liên quan
- NFR-BE-18.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng thích một bình luận hai lần THE SYSTEM SHALL chỉ đếm một lượt.
- [ ] WHEN bình luận không thuộc bài trong đường dẫn THE SYSTEM SHALL trả `404 COMMUNITY_COMMENT_NOT_FOUND`.
- [ ] WHEN người dùng đọc danh sách bình luận THE SYSTEM SHALL trả `likeCount`, `isLiked` đúng cho từng bình luận.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommentLikeIT` | Thích hai lần, bỏ thích | `likeCount` 1, 1, 0 |
| TC-02 | Integration `CommentLikeIT` | Bình luận của bài khác; bài không xem được | `404 COMMUNITY_COMMENT_NOT_FOUND`; `404 COMMUNITY_POST_NOT_FOUND` |
| TC-03 | Integration `CommentLikeIT` | Xoá tài khoản C đã thích bình luận X | `likeCount` của X giảm 1 |
| TC-04 | Integration `CommentLikeIT` | `GET /comments` sau khi B, C thích bình luận X | X có `likeCount = 2`; `isLiked` đúng theo người gọi |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V26__community_comment_like.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/community/api/PostCommentController.java — sửa
- src/main/java/com/aitravelplanner/community/application/PostCommentService.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/PostCommentRepository.java — sửa
- src/test/java/com/aitravelplanner/community/CommentLikeIT.java — tạo mới
