# TASK-068: Hộp thông báo trong app
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: CR-009, `notification-api.md` v0.1 (contract: cùng PR spec này, CASC-E-030) · TASK-047, 057, 059 (file: theo dõi, bình luận, thích — đã merge) · TASK-015 (file: `PlanJobRunner` — đã merge)
**Parallel**: no — đụng `CommunityFollowService`, `PostLikeService`, `PostCommentService`, `PlanJobRunner`, `PlanOptionService`; không chạy song song với task mới chạm `community/application`, `planner/application`

> Viết 20/12/2026. Bình chốt 20/12/2026 trong thread backend: làm hộp thông báo trước, đẩy FCM sau; thông báo cộng đồng luôn vào hộp, công tắc chỉ cho đẩy (giống các mạng xã hội lớn); "làm gộp luôn đi" (gộp lượt thích làm ngay); "mấy phần còn lại tôi oke" (câu màn khoá cố định, máy nhận đẩy ở domain `notification`, giữ 90 ngày/200).

## 1. Mục đích & Phạm vi
Người dùng thấy trong app khi có người theo dõi, thích, bình luận, trả lời mình, hoặc khi lịch trình AI tạo xong; đánh dấu đã đọc; xem số chưa đọc trên chuông.

**In-scope:** module `notification`; §2.1–2.4 hộp thông báo; §2.6 công tắc (lưu, chưa có tác dụng vì chưa đẩy); ghi 5 loại §1.1 từ sự kiện của `community`, `planner`; chống lặp, gộp lượt thích, chặn, quyền xem bài (§1.3); giữ 90 ngày/200, xoá theo tài khoản (§3.7).

**Out-of-scope:** §2.5 máy nhận đẩy, §3.6 gửi FCM, hàng chờ đẩy, giới hạn 60 lần/giờ (task sau, cùng ADR-E12); loại §1.2.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | RD FR-KP-76, FR-TK-12 | CR-009 phương án B trước, rồi A |
| Contract | `notification-api.md` v0.1 §1.3, §2.1–2.4, §2.6, §3.1–3.4, §3.7, §4 | CASC-E-030, additive |
| Data model | `notification`, `notification_actor`, `notification_settings` | V34 |
| Rule | `03-structure.md` luật 4 (gọi service `community`, `planner`, `trip`, `account`) · `04-conventions.md` (không log tên) | |

## 3. Yêu cầu chức năng
- **FR-T068-1 — Sự kiện.** `community` phát `FollowCreated` (chỉ khi thêm dòng theo dõi mới), `PostLiked` (chỉ khi thêm lượt thích mới), `CommentCreated` (kèm tác giả bình luận được trả lời); `planner` phát `PlanJobSucceeded` trong giao dịch lưu phương án. `notification` nghe sau khi giao dịch commit, ghi trong giao dịch riêng; lỗi ⇒ log id, không làm hỏng việc gốc.
- **FR-T068-2 — Luôn ghi hộp.** Mọi loại ghi hộp bất kể công tắc (CQ-NT-01).
- **FR-T068-3 — Quy tắc §1.3.** Không tự báo mình; chặn hai chiều ⇒ không tạo; trả lời ⇒ người viết bình luận được trả lời (còn xem được bài) nhận `feed.reply.received`; chủ bài nhận `feed.comment.received` trừ khi đã nhận trả lời của chính bình luận đó; chống lặp 24 giờ cho thích, theo dõi.
- **FR-T068-4 — Gộp lượt thích.** Lượt thích cùng bài trong 5 phút kể từ thông báo đầu, thông báo đó chưa đọc ⇒ thêm người vào thông báo đó; `groupedCount` = số người, `actor` = người gần nhất.
- **FR-T068-5 — Đọc.** §2.1 (mới trước, `unreadOnly`, `limit` 1–50, `offset`), §2.2 (giữ `readAt` cũ), §2.3 (đánh dấu tới lúc gọi), §2.4. Người làm bị chặn hai chiều ⇒ ẩn khỏi nhóm; không còn ai ⇒ ẩn thông báo, không tính chưa đọc, §2.2 trả `404`; bỏ chặn ⇒ hiện lại.
- **FR-T068-6 — Đích.** `target.available`: bài còn xem được; hồ sơ còn và không chặn; job còn phương án chờ chọn.
- **FR-T068-7 — Giữ.** Đọc bỏ thông báo quá 90 ngày; việc định kỳ mỗi giờ xoá; mỗi lần ghi cắt còn 200 mới nhất.
- **FR-T068-8 — Xoá tài khoản.** Hộp, công tắc đi theo khoá ngoại; người làm bị xoá khỏi nhóm gộp, thông báo cộng đồng không còn người làm thì xoá (trigger).
- **FR-T068-9 — Công tắc.** §2.6: chưa lưu ⇒ `tripChanges = true`, `community = false`; PATCH field vắng giữ nguyên; `null`, không phải boolean, field lạ ⇒ `422` tại field đó.

## 5b. Data model & Migration
`V34__notification.sql`: `notification` (người nhận FK cascade, `type`, `target_kind`, id đích không FK, `option_count`, `destination_label` cho chữ của lượt tạo phương án, `created_at`, `read_at`); `notification_actor` (PK thông báo + người làm, cả hai FK cascade, `acted_at`); trigger xoá thông báo cộng đồng hết người làm; `notification_settings`.

## 6. Quy tắc nghiệp vụ & Biên
- Ghi một người nhận chạy lần lượt (khoá advisory theo người nhận) để gộp, chống lặp, cắt 200 không đua.
- Thông báo ghi sau commit: máy chủ tắt đúng lúc đó có thể mất thông báo; việc gốc không mất. Khác ghi chú "cùng giao dịch" của CR-009: lỗi thông báo không được làm lượt tạo phương án thất bại.
- Bỏ thích, bỏ theo dõi không gỡ thông báo đã tạo.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `NOTIFICATION_NOT_FOUND` | 404 | §2.2: không có, sai dạng id, của người khác, quá 90 ngày, bị ẩn vì chặn |
| `COMMON_VALIDATION_FAILED` | 422 | §2.1 `limit`/`offset` ngoài khoảng; §2.6 body sai |

## 9. Acceptance Criteria (EARS)
- [ ] WHEN B theo dõi A THE SYSTEM SHALL ghi `profile.follower.new` vào hộp A dù A chưa bật công tắc `community`.
- [ ] WHEN B rồi C thích bài của A trong 5 phút và A chưa đọc THE SYSTEM SHALL giữ một thông báo `groupedCount = 2`, `actor` = C.
- [ ] WHEN C trả lời bình luận của B trên bài của A THE SYSTEM SHALL ghi `feed.reply.received` cho B và `feed.comment.received` cho A.
- [ ] WHEN A chặn B THE SYSTEM SHALL ẩn thông báo do B tạo khỏi hộp và số chưa đọc; WHEN A bỏ chặn THE SYSTEM SHALL hiện lại.
- [ ] WHEN lượt tạo phương án `succeeded` THE SYSTEM SHALL ghi `plan.job.completed` cho chủ chuyến.
- [ ] WHEN tài khoản bị xoá THE SYSTEM SHALL xoá hộp của người đó và bỏ người đó khỏi thông báo của người khác.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `NotificationIT` | B theo dõi A, công tắc mặc định | Hộp A 1 thông báo, chữ, `actor`, `target` profile; `unreadCount` 1 |
| TC-02 | Integration | Theo dõi, theo dõi lại, bỏ, theo dõi; rồi lùi 25 giờ | 1; rồi 2 |
| TC-03 | Integration | A tự thích; B thích, bỏ, thích; C thích | Một thông báo, `groupedCount` 2, "Google New và 1 người khác" |
| TC-04 | Integration | Lùi 6 phút; hoặc đã đọc, rồi C thích | Thông báo mới |
| TC-05 | Integration | Bình luận, trả lời các cặp | Mỗi người nhận một thông báo đúng loại |
| TC-06 | Integration | Chặn, bỏ chặn | Ẩn, `404`, hiện lại |
| TC-07 | Integration | §2.2 hai lần, của người khác, sai id; §2.3 hai lần | `readAt` giữ; `404`; `markedCount` 1 rồi 0 |
| TC-08 | Integration | `limit=1&offset=1`; `limit=51`; `offset=-1` | Trang đúng; `422` |
| TC-09 | Integration | Quá 91 ngày; 200 có sẵn + 1 | Ẩn, dọn xoá 1; còn 200, mới nhất ở đầu |
| TC-10 | Integration | Xoá tài khoản C | Hộp C rỗng; nhóm gộp còn B; thông báo theo dõi của C xoá |
| TC-11 | Integration | GET/PATCH công tắc, body sai | Mặc định; đổi từng field; `422` tại field |
| TC-12 | Integration | Lượt tạo phương án mock thành công; xoá phương án | `plan.job.completed`, chữ "Chuyến Đà Nẵng…"; `available = false` |
| TC-13 | Integration | Chưa đăng ký | `403 ACCOUNT_NOT_REGISTERED` |
| TC-14, 15 | Unit `NotificationTextsTest` | Chữ hộp, chữ màn khoá | Theo §3.3 |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. `community` mặc định tắt giữ theo nháp RD; giờ chỉ ảnh hưởng đẩy. Sang xem ở PR.
2. Thông báo ghi sau commit thay vì cùng giao dịch (§6).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V34__notification.sql` — tạo mới
- `src/main/java/com/aitravelplanner/notification/**` — tạo mới (domain, persistence, application, api)
- `src/main/java/com/aitravelplanner/community/domain/CommunityEvents.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/CommunityNotificationQueries.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/{CommunityFollowService,PostLikeService,PostCommentService}.java` — sửa
- `src/main/java/com/aitravelplanner/community/persistence/{CommunityFollowRepository,PostLikeRepository}.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanJobSucceeded.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/application/{PlanJobRunner,PlanOptionService}.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
- `src/test/java/com/aitravelplanner/notification/{NotificationIT,NotificationTextsTest}.java` — tạo mới
- `docs/db/MIGRATIONS.md` — thêm V34
- `docs/progress/journal/2026-12-20-task-068-thong-bao.md` — tạo mới
