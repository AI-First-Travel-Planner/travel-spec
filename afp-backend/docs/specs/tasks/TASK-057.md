# TASK-057: Bình luận
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (12/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-054 (blocks) — `SharedTripAccess`, `SharedTripMapper` · TASK-049 (blocks) — `ReportTarget`, bình luận đã báo cáo
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityMockSeeder.java` (TASK-046, TASK-047, TASK-052, TASK-064) · `SharedTripMapper.java` (TASK-054, TASK-059, TASK-060, TASK-062) · `PostCommentRepository.java` (TASK-058) · `PostCommentService.java` (TASK-058) · `PostCommentController.java` (TASK-058); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-057`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Bình luận một tầng trả lời trên chuyến được chia sẻ, xoá bình luận, báo cáo bình luận.

**In-scope:**
- `GET`, `POST /community/posts/{postId}/comments` · `DELETE …/comments/{commentId}` (§2.8).
- Bảng `community_comment`; `CommentReportTarget`; `commentCount` trong `SharedTripMapper`.
- Mock §5: `…c0001` 2 bình luận gốc, 1 câu trả lời.

**Out-of-scope:**
- Thích bình luận: TASK-058 (phiếu này trả `likeCount = 0`, `isLiked = false`).
- Ngưỡng bình luận (CQ-CM-05); điều kiện bật bình luận (App, §1.3).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-63 · AC-KP-63.1, AC-KP-63.2 · FR-KP-71 (báo cáo bình luận) · RD-09h | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-54, FR-BE-50 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.4 (`comment`), §2.8 (comments), §3.6, §4, §5 |  |
| Design (consumer) | RD-09 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 12/20 |  |

## 3. Yêu cầu chức năng
- **FR-T057-1 — Quyền.** Mọi endpoint kiểm `SharedTripAccess.canView(viewer, postId)`; không ⇒ `404 COMMUNITY_POST_NOT_FOUND`.
- **FR-T057-2 — Viết.** `POST`, `Idempotency-Key` bắt buộc. `content` cắt khoảng trắng, 1–300. `replyToCommentId` không có hoặc thuộc bài khác ⇒ `422 COMMUNITY_COMMENT_PARENT_INVALID`; là câu trả lời ⇒ gắn vào gốc của nó. `201 Comment` (`replies = []` với gốc, `null` với trả lời).
- **FR-T057-3 — Đọc.** Gốc cũ trước (`created_at, id`), `pagination` theo gốc; mỗi gốc tối đa 50 `replies` cũ trước. Bỏ tác giả chặn hai chiều với người gọi và bình luận người gọi đã báo cáo (gốc bị bỏ ⇒ trả lời của nó cũng không hiện). `canDelete` = người gọi là tác giả hoặc chủ bài.
- **FR-T057-4 — Xoá.** Người viết hoặc chủ bài; khác, không có, không thuộc bài ⇒ `404 COMMUNITY_COMMENT_NOT_FOUND`. Xoá cứng; gốc xoá ⇒ trả lời xoá theo (cascade). `200 { deletedAt }`.
- **FR-T057-5 — Báo cáo bình luận.** `CommentReportTarget` đăng ký `targetType = comment`: bình luận trên bài xem được, tác giả không chặn hai chiều; chủ = tác giả.
- **FR-T057-6 — Số đếm.** `SharedTripMapper` điền `commentCount` (gốc + trả lời) theo lô.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-09. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** chưa có bình luận ⇒ `items = []`; App hiện "Chưa có bình luận".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/posts/{postId}/comments` | `limit`, `offset` | `200 { items: Comment[], pagination }` |
| `POST /api/app/v1/community/posts/{postId}/comments` | `Idempotency-Key` · `content` string ✔ 1–300 · `replyToCommentId` UUID? | `201 Comment` |
| `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}` | — | `200 { deletedAt }` |


`Comment` (§3.6): `id` · `postId` · `parentCommentId?` · `author: ProfileSummary` · `content` · `likeCount` · `isLiked` · `canDelete` · `replies?` · `createdAt`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V25__community_comment.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_comment` | `id uuid PK` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `author_id` → `account(id) ON DELETE CASCADE` · `parent_comment_id` → `community_comment(id) ON DELETE CASCADE` · `content varchar(300) NOT NULL` · `created_at timestamptz NOT NULL` | index `(shared_trip_id, parent_comment_id, created_at, id)` |
- Xoá tài khoản ⇒ xoá bình luận người đó cả trên bài người khác (§3.13). Không lấy `post_comment` của `social-clean`.
- Seeder chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- Sau khi chuyển `public` → `link`, bình luận của người mất quyền giữ trong bảng, không hiện với họ, vẫn tính số đếm.
- Log chỉ id; không log `content`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Bài không xem được |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. | FR-T057-4 |
| `COMMUNITY_COMMENT_PARENT_INVALID` | 422 | Không trả lời được bình luận này. | Cannot reply to this comment. | FR-T057-2 |
| `COMMUNITY_REPORT_SELF` | 422 | Bạn không thể báo cáo chính mình. | You cannot report yourself. | Báo cáo bình luận của mình |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |
| `COMMON_IDEMPOTENCY_*` | (chung) | (chung) | (chung) | POST có `Idempotency-Key` |

## 8. NFR liên quan
- `GET` một truy vấn gốc + một truy vấn trả lời theo lô.
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng trả lời một câu trả lời THE SYSTEM SHALL gắn câu trả lời vào bình luận gốc.
- [ ] WHEN chủ bài hoặc người viết xoá bình luận gốc THE SYSTEM SHALL không còn hiện các câu trả lời của nó.
- [ ] WHEN người khác không phải chủ bài xoá bình luận THE SYSTEM SHALL trả `404 COMMUNITY_COMMENT_NOT_FOUND`.
- [ ] WHEN người dùng đã báo cáo một bình luận THE SYSTEM SHALL không hiện bình luận đó với người dùng đó.
- [ ] WHEN người dùng không xem được bài THE SYSTEM SHALL trả `404 COMMUNITY_POST_NOT_FOUND`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PostCommentIT` | Gốc; trả lời; trả lời câu trả lời; `replyToCommentId` bài khác | Câu ba có `parentCommentId` = gốc; `422 COMMUNITY_COMMENT_PARENT_INVALID` |
| TC-02 | Integration `PostCommentIT` | `content` rỗng sau cắt; 301 ký tự; cùng key hai lần | `422`; `422`; một bình luận |
| TC-03 | Integration `PostCommentIT` | Người lạ xoá; chủ bài xoá gốc | `404 COMMUNITY_COMMENT_NOT_FOUND`; `200`, gốc và trả lời không còn |
| TC-04 | Integration `PostCommentIT` | B báo cáo bình luận của C; B `GET`; C `GET` | B không thấy; C thấy |
| TC-05 | Integration `PostCommentIT` | B báo cáo bình luận của chính B | `422 COMMUNITY_REPORT_SELF` |
| TC-06 | Integration `PostCommentIT` | Bình luận trên bài `link` chưa mở link | `404 COMMUNITY_POST_NOT_FOUND` |
| TC-07 | Integration `PostCommentIT` | `GET /shared-trips/{id}` sau 3 bình luận | `commentCount = 3` |
| TC-08 | Integration `PostCommentIT` | Xoá tài khoản C đã bình luận trên bài A | Bình luận của C không còn |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- CQ-CM-05 ngưỡng bình luận: chưa áp.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V25__community_comment.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/PostCommentController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/CommentRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/CommentResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostCommentService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommentReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/PostCommentRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa
- src/test/java/com/aitravelplanner/community/PostCommentIT.java — tạo mới
