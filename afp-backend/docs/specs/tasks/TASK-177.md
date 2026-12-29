# TASK-177: Ảnh đại diện ở tác giả, danh sách người, thông báo
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~2h · **Session**: 1 phiên, chung với TASK-176
**Chain**: CH-176-anh-dai-dien (2/2)
**Dependencies**: TASK-176 (blocks) — cần `avatar_media_id`, `MediaRef`
**Parallel**: no — cùng file `CommunityAccess` với TASK-176

> Viết 29/12/2026 theo issue travel-backend #141.

## 1. Mục đích & Phạm vi
**In-scope:** `avatar` ở `ProfileSummary` (tác giả chuyến chia sẻ, bình luận, đánh giá, danh sách theo dõi, danh sách chặn) và `Actor` của thông báo; không N+1; không lưu URL ký trong bản ghi idempotency của `POST …/comments`.

**Out-of-scope:** `AccountResponse`; ảnh trong thông báo đẩy FCM.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-68 (RD) | AC-KP-68.5 |
| PRD hệ | FR-BE-63 | AC-BE-63.5, 63.6 |
| Contract | `community-api.md` v0.2 §3.2 · `notification-api.md` v0.1.1 §3.1 · `media-api.md` §3.4 | CASC-E-047 |

## 3. Yêu cầu chức năng
- **FR-T177-1 — Một chỗ dựng.** `CommunityAccess.summaries` gắn `avatar` theo lô cho mọi nơi dùng `ProfileSummary`; `Actor` lấy từ đó. Tham chiếu ảnh hiện tại, không sao chép.
- **FR-T177-2 — Chặn.** Người xem và người kia có một bên chặn ⇒ `avatar = null` (kể cả `GET /me/blocks`). Hồ sơ `private` vẫn trả.
- **FR-T177-3 — Số truy vấn cố định.** Tối đa thêm hai truy vấn mỗi trang (ảnh theo lô, danh sách chặn), không truy vấn khi không ai trong trang có ảnh.
- **FR-T177-4 — Idempotency.** Bản ghi idempotency của `POST …/comments` lưu `author.avatar = null`; phát lại thì gắn ảnh hiện tại của tác giả. `media-api.md` §3.4: URL ký không lưu.

## 5b. Data model & Migration
n/a — dùng cột của TASK-176.

## 7. Xử lý lỗi
Không có mã lỗi mới.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tài khoản khác đọc bình luận, đánh giá, chuyến chia sẻ, danh sách người, thông báo THE SYSTEM SHALL trả ảnh đại diện hiện tại của người được nêu.
- [ ] WHEN người đó đổi ảnh THE SYSTEM SHALL trả ảnh mới ở lần đọc kế tiếp, mọi nơi.
- [ ] WHILE một bên đang chặn bên kia THE SYSTEM SHALL trả `avatar = null`.
- [ ] THE SYSTEM SHALL không lưu URL ký trong bản ghi idempotency.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityAvatarSummaryIT` | Đọc bình luận, chuyến chia sẻ, bảng tin, đánh giá, người theo dõi | `author.avatar`, `avatar` đúng ảnh; người chưa có ảnh ⇒ khoá có mặt, `null` |
| TC-02 | Integration | Đổi ảnh rồi đọc lại; bỏ ảnh rồi đọc lại | Ảnh mới; `null` |
| TC-03 | Integration | `GET /me/blocks` với người có ảnh | `null` |
| TC-04 | Integration | Thông báo theo dõi, thích | `actor.avatar` đúng ảnh |
| TC-05 | Integration | `POST …/comments`, gọi lại cùng key | Có `avatar`; bản ghi idempotency không có URL ảnh; phát lại có `avatar` |
| TC-06 | Unit `CommunityAccessAvatarTest` | 1 người và 20 người có ảnh; không ai có ảnh | Đọc ảnh đúng một lần; không đọc |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
Không có.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/community/application/CommunityAccess.java` — sửa
- `src/main/java/com/aitravelplanner/community/domain/ProfileSummary.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/ProfileSummaryResponse.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/CommentBodyCodec.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/api/PostCommentController.java` — sửa
- `src/main/java/com/aitravelplanner/notification/api/dto/NotificationResponse.java` — sửa
- `src/test/java/com/aitravelplanner/community/CommunityAvatarSummaryIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/community/application/CommunityAccessAvatarTest.java` — tạo mới
- `docs/progress/journal/2026-12-29-task-176-177-anh-dai-dien.md` — tạo mới (chung với TASK-176)
