# TASK-188: Bài check-in ở bảng tin, thích, bình luận, lưu, ẩn, báo cáo, thông báo
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~4h · **Session**: 1 phiên, chung với TASK-187
**Chain**: CH-187-check-in (2/2)
**Dependencies**: TASK-187 (blocks) — cần bảng `community_check_in`
**Parallel**: no — sửa chung các dịch vụ bài đăng

> Viết 30/12/2026, cùng TASK-187.

## 1. Mục đích & Phạm vi
`{postId}` ở mọi endpoint bài đăng nhận cả chuyến được chia sẻ lẫn bài check-in.

**In-scope:** `GET /community/posts/{postId}`; `check_in` ở `/community/feed`; thích, bình luận, thích bình luận, ẩn bài, báo cáo `post` và `comment`; `PUT`, `DELETE /community/me/saved/check-ins/{postId}`, `GET /community/me/saved?kind=check_in`; thông báo thích, bình luận, trả lời; `likeCount` ở hồ sơ.

**Out-of-scope:** thông báo "bài mới của người mình theo dõi"; đổi hành vi của chuyến được chia sẻ.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-61, 62, 63, 59, 71 (RD) | |
| PRD hệ | FR-BE-65 | AC-BE-65.6 → 65.8 |
| Contract | `community-api.md` v0.3 §2, §2.7, §2.8, §2.10, §2.12, §3.8, §3.9 | CASC-E-053 |
| Contract | `notification-api.md` v0.1.3 §3.3 | CASC-E-053 |

## 3. Yêu cầu chức năng
- **FR-T188-1 — Một chỗ hỏi quyền.** `VisiblePosts` trả loại, tác giả của bài người gọi xem được, cho cả hai loại; mọi dịch vụ bài đăng, báo cáo, thông báo dùng chỗ này.
- **FR-T188-2 — Bảng tin.** Một truy vấn gộp hai loại, xếp chung, phân trang chung; dựng mỗi loại một lô.
- **FR-T188-3 — Thích, bình luận.** Hành vi, mã lỗi, giới hạn như chuyến được chia sẻ.
- **FR-T188-4 — Lưu.** Bảng riêng; bài của mình ⇒ `COMMUNITY_SAVE_OWN_POST`; mất quyền ⇒ không hiện, dòng giữ.
- **FR-T188-5 — Thông báo.** Thích, bình luận, trả lời bài check-in tạo thông báo như chuyến, câu hiển thị riêng (`notification-api.md` v0.1.3 §3.3); bài mất ⇒ `target.available = false`.
- **FR-T188-6 — Hồ sơ.** `likeCount` cộng lượt thích trên bài check-in `public`.

## 5b. Data model & Migration
Cùng `V47`: `community_post_like`, `community_comment`, `community_hidden_post` thêm `check_in_id` (FK cascade), `shared_trip_id` cho phép `null`, đúng một cột có giá trị; cột sinh `post_id` để đọc và làm khoá. Bản máy chủ cũ vẫn ghi được khi đang chuyển bản. `community_saved_check_in` tạo mới. `notification` thêm `post_kind` (`null` ⇒ chuyến hoặc không phải bài) để chọn câu cả khi bài đã xoá.

## 6. Quy tắc nghiệp vụ & Biên
- Bài bị xoá giữa lúc kiểm và lúc ghi ⇒ khoá ngoại chặn ⇒ `404 COMMUNITY_POST_NOT_FOUND`.
- Sửa bài không đẩy bài lên đầu bảng tin.

## 7. Xử lý lỗi
Theo contract. Thêm: `COMMUNITY_SAVE_OWN_POST` 422.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN mở bảng tin THE SYSTEM SHALL xếp chung chuyến và bài check-in theo thời gian; các trang ghép lại không trùng, không sót.
- [ ] WHEN thích, bình luận, lưu, ẩn, báo cáo bài check-in xem được THE SYSTEM SHALL xử lý như chuyến được chia sẻ.
- [ ] IF người gọi không xem được bài THEN THE SYSTEM SHALL trả `404` ở mọi thao tác.
- [ ] WHEN xoá bài THE SYSTEM SHALL xoá bình luận, lượt thích, lượt lưu, lượt ẩn.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CheckInPostIT` | Bảng tin hai tab có cả hai loại; phân trang; lọc điểm đến; ẩn bài, ẩn người, chặn | Đúng tập, đúng thứ tự, đúng `total` |
| TC-02 | Integration | Mở bài theo id: hai loại; không có quyền | `kind` đúng; `404` |
| TC-03 | Integration | Thích, bỏ thích, bình luận, trả lời, thích bình luận, xoá bình luận | Số đếm đúng ở `CheckIn` |
| TC-04 | Integration | Bài `followers` với người không theo dõi; bỏ theo dõi sau khi thích; bài `private` | `404` mọi thao tác |
| TC-05 | Integration | Lưu, lưu lại, danh sách, bỏ lưu; lưu bài mình; bài chuyển `private` | Đúng; `422`; không hiện |
| TC-06 | Integration | Báo cáo bài, báo cáo bình luận | `201` |
| TC-07 | Integration | Thông báo thích, bình luận; xoá bài rồi đọc thông báo | Có thông báo; `available = false` |
| TC-08 | Integration | Xoá bài có thích, bình luận, lưu, ẩn | Mọi dòng mất |
| TC-09 | Integration | `likeCount` hồ sơ | Cộng cả hai loại, chỉ bài `public` |

Toàn bộ test bài đăng cũ (TASK-054 → 068) phải đạt, không sửa giá trị kỳ vọng.
Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-12

## 11. Giả định & Câu hỏi mở
1. App hiện tại bỏ qua mục bảng tin có `kind` lạ, nên thêm `check_in` không làm hỏng bản đang dùng.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/community/application/{VisiblePosts,PostReadService,SavedCheckInService}.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/persistence/{PostLike,PostComment,HiddenPost,CommunityFeed}Repository.java`, `SavedCheckInRepository.java` — sửa, tạo mới
- `src/main/java/com/aitravelplanner/community/application/{PostLike,PostComment,HiddenPost,CommunityFeed,SavedList}Service.java`, `PostReportTarget.java`, `CommunityNotificationQueries.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/…` — sửa
- `src/main/java/com/aitravelplanner/notification/…` (câu hiển thị, cột `post_kind`) — sửa
- `src/test/java/com/aitravelplanner/community/CheckInPostIT.java` — tạo mới
