# TASK-050: Thích, bình luận và báo cáo bài, bình luận
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (5/8) — xem danh sách ở TASK-047
**Dependencies**: TASK-048 (blocks) — `SharedTripAccess`, `SharedTripMapper` · TASK-046 (blocks) — `ReportTarget`, `CommunityProfileService`, chặn · `community-api.md` v0.1 (đã merge)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (`ApiPaths.java`, `ErrorCode.java`, `CommunityProfileService.java`, `SharedTripMapper.java`, `CommunityMockSeeder.java`)

> Viết 17/12/2026, tách từ bản đầu của TASK-047 theo yêu cầu của Bình. Bốn route (thích bài, bình luận, xoá bình luận, thích bình luận) vượt trần 3 endpoint một route: giữ chung vì cùng bảng, cùng kiểm quyền bài.

## 1. Mục đích & Phạm vi
Thích chuyến được chia sẻ, bình luận một tầng trả lời, thích bình luận, xoá bình luận; báo cáo bài và bình luận qua `POST /reports` của TASK-046.

**In-scope** (`community-api.md` v0.1 §2.8, §2.4, §3.6):
- `PUT`, `DELETE /community/posts/{postId}/like` · `GET`, `POST /community/posts/{postId}/comments` · `DELETE /community/posts/{postId}/comments/{commentId}` · `PUT`, `DELETE /community/posts/{postId}/comments/{commentId}/like`.
- `PostReportTarget`, `CommentReportTarget` (đăng ký vào `ReportTarget` của TASK-046).
- Điền `likeCount`, `commentCount`, `isLiked` trong `SharedTripMapper`; `Profile.likeCount` thật.
- Mock §5: `…c0001` có 2 bình luận gốc, 1 câu trả lời.

**Out-of-scope:** gửi bài cho bạn bè, nhóm (AC-KP-63.4) · ngưỡng `COMMON_RATE_LIMITED` (CQ-CM-05) · điều kiện bật bình luận cho người dùng (App, §1.3).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-63 · AC-KP-63.1, AC-KP-63.2 · FR-KP-71 (báo cáo bài, bình luận) · RD-09h · R-12.1 | |
| Contract | `community-api.md` v0.1 §2 (quyền), §2.4, §2.8, §3.1 (`likeCount`), §3.6, §3.13, §4, §5 | |
| Design (consumer) | RD-09, RD-10 | |
| Chain | CH-046-community 5/8 | |

## 3. Yêu cầu chức năng
- **FR-T050-1 — Quyền.** Mọi endpoint kiểm `SharedTripAccess.canView(viewer, postId)`; không ⇒ `404 COMMUNITY_POST_NOT_FOUND`.
- **FR-T050-2 — Thích bài, thích bình luận.** `INSERT … ON CONFLICT DO NOTHING` / `DELETE`; trả `{ isLiked, likeCount }` sau thao tác. Bình luận không thuộc bài, không có, hoặc tác giả chặn hai chiều với người gọi ⇒ `404 COMMUNITY_COMMENT_NOT_FOUND`.
- **FR-T050-3 — Viết bình luận.** `POST`, `Idempotency-Key` bắt buộc. `content` cắt khoảng trắng, 1–300 ký tự. `replyToCommentId` có: không có hoặc thuộc bài khác ⇒ `422 COMMUNITY_COMMENT_PARENT_INVALID`; là câu trả lời ⇒ gắn vào bình luận gốc của nó (`parentCommentId` = gốc). `201 Comment` (`replies = null` khi là câu trả lời, `[]` khi là gốc).
- **FR-T050-4 — Đọc bình luận.** `GET`: bình luận gốc cũ trước (`created_at, id`), `pagination` theo gốc; mỗi gốc `replies` tối đa 50, cũ trước. Lọc tác giả chặn hai chiều với người gọi và bình luận người gọi đã báo cáo (cả gốc lẫn trả lời; gốc bị lọc thì câu trả lời của nó cũng không hiện). `canDelete` = người gọi là tác giả hoặc chủ bài. `author` qua `CommunityAccess.summaries`.
- **FR-T050-5 — Xoá bình luận.** Người viết hoặc chủ bài; khác ⇒ `404 COMMUNITY_COMMENT_NOT_FOUND`. Xoá cứng; xoá gốc ⇒ câu trả lời bị xoá theo (FK cascade). `200 { deletedAt }`.
- **FR-T050-6 — Báo cáo, số đếm.** `PostReportTarget`: đối tượng là `sharedTripId` xem được; chủ = người gọi ⇒ `422 COMMUNITY_REPORT_SELF`. `CommentReportTarget`: bình luận trên bài xem được, tác giả không chặn hai chiều; tác giả = người gọi ⇒ `422 COMMUNITY_REPORT_SELF`. `target_account_id` = chủ bài / tác giả. `SharedTripMapper` điền `likeCount`, `commentCount` (gốc + trả lời), `isLiked` theo lô. `Profile.likeCount` = tổng lượt thích trên các chuyến `public` của người đó.

## 4. Giao diện & Trạng thái
App RD-09 (bình luận, trả lời một tầng, xoá, báo cáo), RD-10 (thích). Rỗng ⇒ `items = []`.

## 5. Giao diện tích hợp & Dữ liệu
| Endpoint | Request | Response |
|---|---|---|
| `PUT`·`DELETE /api/app/v1/community/posts/{postId}/like` | — | `200 { isLiked, likeCount }` |
| `GET /api/app/v1/community/posts/{postId}/comments` | `limit` 1–50 · `offset` ≥0 | `200 { items: Comment[], pagination }` |
| `POST /api/app/v1/community/posts/{postId}/comments` | `Idempotency-Key` · `content` string ✔ 1–300 · `replyToCommentId` UUID? | `201 Comment` |
| `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}` | — | `200 { deletedAt }` |
| `PUT`·`DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}/like` | — | `200 { isLiked, likeCount }` |

`Comment` (§3.6): `id` · `postId` · `parentCommentId?` · `author: ProfileSummary` · `content` · `likeCount` · `isLiked` · `canDelete` · `replies?: Comment[]` · `createdAt`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V22__community_post_interaction.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_post_like` | `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (shared_trip_id, account_id)` · index `(account_id)` |
| `community_comment` | `id uuid PK` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `author_id` → `account(id) ON DELETE CASCADE` · `parent_comment_id` → `community_comment(id) ON DELETE CASCADE` · `content varchar(300) NOT NULL` · `created_at timestamptz NOT NULL` | index `(shared_trip_id, parent_comment_id, created_at, id)` |
| `community_comment_like` | `comment_id` → `community_comment(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `created_at` | `PK (comment_id, account_id)` |

- Xoá tài khoản ⇒ xoá bình luận của người đó cả trên bài người khác, lượt thích (§3.13). Không lấy `post_comment`, `post_like` của nhánh `social-clean` (`timestamp` không múi giờ, gắn `community_post` tự do).

## 6. Quy tắc nghiệp vụ & Biên
- Sau khi chuyển `public` → `link`, bình luận và lượt thích của người mất quyền giữ trong bảng, không hiện với họ (họ nhận `404`), số đếm vẫn tính.
- Hai `PUT /like` song song: `PK` chặn dòng trùng.
- Log chỉ id; không log `content`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Không xem được bài |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. | Bình luận không có, không thuộc bài, không có quyền xoá |
| `COMMUNITY_COMMENT_PARENT_INVALID` | 422 | Không trả lời được bình luận này. | Cannot reply to this comment. | |
| `COMMUNITY_REPORT_SELF` | 422 | Bạn không thể báo cáo chính mình. | You cannot report yourself. | Báo cáo bài, bình luận của mình |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | `content`, phân trang |
| `COMMON_IDEMPOTENCY_*` | (chung) | | | `POST /comments` |

## 8. NFR liên quan
- `GET /comments` một truy vấn gốc + một truy vấn trả lời theo lô + một truy vấn số thích.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng thích một bài hai lần THE SYSTEM SHALL chỉ đếm một lượt.
- [ ] WHEN người dùng trả lời một câu trả lời THE SYSTEM SHALL gắn câu trả lời vào bình luận gốc.
- [ ] WHEN chủ bài hoặc người viết xoá bình luận gốc THE SYSTEM SHALL không còn hiện các câu trả lời của nó.
- [ ] WHEN người dùng đã báo cáo một bình luận THE SYSTEM SHALL không còn hiện bình luận đó với người dùng đó.
- [ ] WHEN người dùng không còn quyền xem bài THE SYSTEM SHALL trả `404 COMMUNITY_POST_NOT_FOUND` cho thích và bình luận.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PostInteractionIT` | Thích hai lần, bỏ thích hai lần | `likeCount` 1, 1, 0, 0 |
| TC-02 | Integration `PostInteractionIT` | Thích bài `link` chưa mở link | `404 COMMUNITY_POST_NOT_FOUND` |
| TC-03 | Integration `PostInteractionIT` | Bình luận gốc; trả lời; trả lời câu trả lời; `replyToCommentId` của bài khác | câu thứ ba có `parentCommentId` = gốc; `422 COMMUNITY_COMMENT_PARENT_INVALID` |
| TC-04 | Integration `PostInteractionIT` | `content` rỗng sau cắt; 301 ký tự; cùng `Idempotency-Key` hai lần | `422`; `422`; một bình luận |
| TC-05 | Integration `PostInteractionIT` | Người lạ xoá bình luận; chủ bài xoá bình luận gốc | `404 COMMUNITY_COMMENT_NOT_FOUND`; `200`, `GET` không còn gốc và trả lời |
| TC-06 | Integration `PostInteractionIT` | B báo cáo bình luận của C; B `GET`; C `GET` | B không thấy; C thấy |
| TC-07 | Integration `PostInteractionIT` | B báo cáo bài của chính B; bình luận của chính B | `422 COMMUNITY_REPORT_SELF` cả hai |
| TC-08 | Integration `PostInteractionIT` | Thích bình luận hai lần; bỏ thích | `likeCount` 1, 1, 0 |
| TC-09 | Integration `PostInteractionIT` | `GET /shared-trips/{id}` sau 2 thích, 3 bình luận | `likeCount = 2`, `commentCount = 3`, `isLiked` đúng |
| TC-10 | Integration `CommunityProfileIT` (TASK-046) thêm ca | Hồ sơ `public` có chuyến `public` được 2 lượt thích | `likeCount = 2` |
| TC-11 | Integration `PostInteractionIT` | Xoá tài khoản C đã bình luận trên bài A | Bình luận của C không còn, `commentCount` giảm |

## 11. Giả định & Câu hỏi mở
- Số đếm vẫn tính lượt của người mất quyền sau khi chuyển `public` → `link` (contract chỉ nói ẩn với họ).
- CQ-CM-05 ngưỡng bình luận: chưa áp.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V22__community_post_interaction.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/PostInteractionController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/CommentDtos.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostInteractionService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommentReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa (số thích, bình luận)
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — sửa (`likeCount`)
- src/main/java/com/aitravelplanner/community/persistence/PostInteractionRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa (bình luận mock)
- src/test/java/com/aitravelplanner/community/PostInteractionIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityProfileIT.java — sửa

Tham khảo (không chép thẳng): `PostInteractionService` nhánh `social-clean` 87484e5.
