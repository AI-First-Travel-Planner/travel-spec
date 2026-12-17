# TASK-046: Trang cá nhân, theo dõi, chặn, ẩn người đăng, báo cáo
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (1/8) — 2/8 TASK-047 chia sẻ chuyến · 3/8 TASK-048 xem chuyến được chia sẻ · 4/8 TASK-049 bảng tin, ẩn bài · 5/8 TASK-050 thích, bình luận · 6/8 TASK-051 chép chuyến · 7/8 TASK-052 đã lưu · 8/8 TASK-053 chấm sao địa điểm
**Dependencies**: `community-api.md` v0.1 (đã merge, travel-spec #81, CASC-E-023) · CR-007 (cổng mở 17/12/2026)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (task khác cùng file đã merge); đầu chain, TASK-047 → TASK-053 đọc hồ sơ, chặn, `ProfileSummary` của phiếu này và cùng sửa `ApiPaths.java`, `ErrorCode.java`

> Viết 17/12/2026 theo CR-007 §5 (phạm vi Bình chốt 17/12/2026) và `community-api.md` v0.1. Vượt ngân sách skill task-write (10 endpoint, >6 FR-T): Bình giữ phần "người" trong một phiếu; phần chia sẻ, tương tác tách thành TASK-047 → TASK-052, chấm sao TASK-053.

## 1. Mục đích & Phạm vi
Dựng module `community` và phần "người" của cộng đồng: trang cá nhân có tên người dùng duy nhất, theo dõi một chiều, chặn, ẩn mọi bài của một người, báo cáo. Kèm quy tắc chặn hai chiều và hồ sơ riêng tư dùng chung cho TASK-047 → TASK-053.

**In-scope** (`community-api.md` v0.1):
- §2.1 `GET`, `PUT /community/me/profile` · `GET /community/usernames/{username}/availability` · `GET /community/profiles/{accountId}` · `GET /community/profiles/by-username/{username}`.
- §2.2 `PUT`, `DELETE /community/profiles/{accountId}/follow` · `GET …/followers` · `GET …/following`.
- §2.3 `PUT`, `DELETE /community/blocks/{accountId}` · `GET /community/me/blocks` · `PUT`, `DELETE /community/hidden-authors/{accountId}`.
- §2.4 `POST /community/reports` với `targetType = account`; điểm mở `ReportTarget` để TASK-050 thêm `post`, `comment`.
- `CommunityAccess` dùng chung: `isBlockedEitherWay`, `blockedIds(viewer)`, `summaries(ids, viewer)` cho `ProfileSummary`.
- Migration bảng hồ sơ, theo dõi, chặn, ẩn người đăng, báo cáo. Xoá tài khoản xoá hết theo §3.13 (FK cascade).
- Mock §5: hồ sơ `mock:user-2` (`mock_user_2`, `public`, theo dõi `mock:user`), `mock:user` không có hồ sơ (mặc định `private`).

**Out-of-scope:**
- `hidden-posts` — TASK-049. Báo cáo `post`, `comment`, `Profile.likeCount` thật — TASK-050. Phiếu này trả `likeCount = 0` khi được xem.
- Ảnh đại diện, liên kết mạng xã hội (contract §1.2).
- Xử lý báo cáo, khoá tài khoản (contract quản trị riêng).
- Giới hạn tần suất báo cáo (CQ-CM-05, OQ-16).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-68, FR-KP-69, FR-KP-70 (phần hồ sơ), FR-KP-71 · AC-KP-68.4, AC-KP-69.1, AC-KP-69.2, AC-KP-71.x · R-12.1, R-12.2, R-12.4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| BRD | FR-ATP-64 (báo cáo) · FL-25 | Chỉ đối chiếu |
| CR | CR-007 §5 điểm 4, 6, 7 | Theo dõi một chiều; xoá tài khoản xoá hết; hồ sơ mới riêng tư |
| Contract | `community-api.md` v0.1 §2 (quy tắc xem chung), §2.1–§2.4, §3.1, §3.2, §3.7, §3.13, §4, §5 | |
| Design (consumer) | RD-36, RD-08, RD-47, RD-08l | Màn App |
| Chain | CH-046-community 1/8; TASK-047 → TASK-053 dùng `CommunityAccess`, `ProfileSummary`; TASK-050 thêm `ReportTarget` | |

## 3. Yêu cầu chức năng
- **FR-T046-1 — Hồ sơ của mình.** `GET /me/profile` trả `Profile` (§3.1); chưa có dòng ⇒ `displayName`, `username`, `bio` là `null`, `profileVisibility = private`, số đếm thật. `PUT` thay cả hồ sơ: `displayName` cắt khoảng trắng hai đầu, 1–50 ký tự; `username` đổi chữ thường rồi kiểm `^[a-z0-9_]{3,30}$`; `bio` ≤ 280, vắng hoặc `null` ⇒ xoá; `profileVisibility` vắng ⇒ giữ giá trị cũ. `username` của người khác ⇒ `409 COMMUNITY_USERNAME_TAKEN` (kể cả hai PUT song song: dựa ràng buộc `UNIQUE`, bắt vi phạm và trả `409`). `GET /usernames/{username}/availability` đổi chữ thường, sai định dạng ⇒ `422`; tên của chính mình ⇒ `isAvailable = true`.
- **FR-T046-2 — Hồ sơ người khác.** Theo id hoặc username (đổi chữ thường). Không có tài khoản, đã xoá, hoặc người này chặn người gọi ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`. Tài khoản có nhưng chưa có dòng hồ sơ ⇒ trả như hồ sơ `private` rỗng (theo id; theo username thì không tìm được ⇒ `404`). Hồ sơ `private` và người gọi không phải chủ ⇒ `bio`, `followerCount`, `followingCount`, `likeCount` là `null`. Người gọi đã chặn người này ⇒ `Profile` rút gọn: `accountId`, `displayName`, `username`, `isBlocked = true`, số đếm `null`. Các cờ `isMe`, `isFollowing`, `isFollowedBy`, `isBlocked`, `isAuthorHidden` luôn có.
- **FR-T046-3 — Theo dõi.** `PUT` thêm quan hệ (lặp lại không thêm dòng), `DELETE` bỏ (chưa theo dõi vẫn `200`). Tự theo dõi ⇒ `422 COMMUNITY_FOLLOW_SELF`; người gọi đang chặn người kia ⇒ `409 COMMUNITY_BLOCKED`; người kia chặn người gọi hoặc không có ⇒ `404`. Response `{ isFollowing, followerCount }`; hồ sơ `private` (người gọi không phải chủ) ⇒ `followerCount = null`. Danh sách `followers`, `following`: `ProfileSummary`, theo dõi mới trước, lọc người có chặn hai chiều với người gọi; hồ sơ `private` và người gọi không phải chủ ⇒ `403 COMMUNITY_PROFILE_PRIVATE`.
- **FR-T046-4 — Chặn, ẩn người đăng.** `PUT /blocks/{id}` thêm dòng chặn và xoá theo dõi hai chiều trong cùng giao dịch (AC-KP-69.2); không báo cho người bị chặn. `DELETE` bỏ chặn, không theo dõi lại. Tự chặn ⇒ `422 COMMUNITY_BLOCK_SELF`. `GET /me/blocks`: `ProfileSummary`, chặn gần nhất trước. `PUT`, `DELETE /hidden-authors/{id}`: chỉ ảnh hưởng người gọi; người kia không có hoặc chặn người gọi ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`. Lặp lại không lỗi.
- **FR-T046-5 — Báo cáo.** `POST /reports`, `Idempotency-Key` bắt buộc. `targetType` ∈ `account` · `post` · `comment`, `reason` theo §3.7, sai ⇒ `422 COMMON_VALIDATION_FAILED`. Tìm đối tượng qua các `ReportTarget` đã đăng ký (phiếu này: `account`); không có resolver hoặc không thấy (gồm cả bị chặn hai chiều) ⇒ `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`; đối tượng là chính mình hoặc nội dung của mình ⇒ `422 COMMUNITY_REPORT_SELF`. Cùng người báo, cùng `(targetType, targetId)` lần hai ⇒ `200` với báo cáo cũ; lần đầu ⇒ `201 { reportId, createdAt }`, `status = pending`. Không lộ người báo cho ai.
- **FR-T046-6 — Nền dùng chung.** Module `community` (rule 03): đọc tài khoản qua `AccountService`, không đọc bảng `account`. `CommunityAccess` (bean công khai trong module) cho TASK-047 → TASK-053: `isBlockedEitherWay(a, b)`, `blockedEitherWay(viewer) → Set<UUID>`, `hiddenAuthors(viewer)`, `summaries(Collection<UUID>, viewer) → Map<UUID, ProfileSummary>` (tài khoản chưa có hồ sơ ⇒ `displayName`, `username` là `null`). Hằng đường dẫn trong `ApiPaths` (`COMMUNITY = APP_V1 + "/community"`); mã lỗi phiếu này thêm vào `ErrorCode`. Phân trang `limit`, `offset` theo `_conventions.md`. Thời điểm `Instant`, cột `timestamptz`.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App: RD-36 (hồ sơ của mình, kiểm tên ngay khi gõ), RD-08 (trang người khác: "Tài khoản riêng tư", hồ sơ rút gọn khi đã chặn kèm nút bỏ chặn), RD-47 (danh sách đã chặn), RD-08l (lý do báo cáo). Danh sách rỗng ⇒ `items = []`, không lỗi.

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1; mọi endpoint Bearer, chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`.

| Endpoint | Request | Response `200`/`201` |
|---|---|---|
| `GET /api/app/v1/community/me/profile` | — | `Profile` |
| `PUT /api/app/v1/community/me/profile` | `displayName` string ✔ 1–50 · `username` string ✔ 3–30 `[a-z0-9_]` · `bio` string? ≤280 · `profileVisibility` enum? | `Profile` |
| `GET /api/app/v1/community/usernames/{username}/availability` | — | `{ username, isAvailable }` |
| `GET /api/app/v1/community/profiles/{accountId}` · `…/profiles/by-username/{username}` | — | `Profile` |
| `PUT`·`DELETE /api/app/v1/community/profiles/{accountId}/follow` | — | `{ isFollowing, followerCount: int? }` |
| `GET /api/app/v1/community/profiles/{accountId}/followers` · `…/following` | `limit`, `offset` | `{ items: ProfileSummary[], pagination }` |
| `PUT`·`DELETE /api/app/v1/community/blocks/{accountId}` | — | `{ isBlocked }` |
| `GET /api/app/v1/community/me/blocks` | `limit`, `offset` | `{ items: ProfileSummary[], pagination }` |
| `PUT`·`DELETE /api/app/v1/community/hidden-authors/{accountId}` | — | `{ isHidden }` |
| `POST /api/app/v1/community/reports` | `Idempotency-Key` · `targetType` enum ✔ · `targetId` UUID ✔ · `reason` enum ✔ | `{ reportId, createdAt }` |

`Profile` (§3.1): `accountId` · `displayName?` · `username?` · `bio?` · `profileVisibility` · `followerCount?` · `followingCount?` · `likeCount?` · `isMe` · `isFollowing` · `isFollowedBy` · `isBlocked` · `isAuthorHidden`. `ProfileSummary` (§3.2): `accountId` · `displayName?` · `username?` · `isFollowing`.

## 5b. Data model & Migration
**Module sở hữu:** `community` (mới). `V19__community_profile.sql` (số theo `main` lúc làm: `main` đang ở V18; có migration khác vào trước thì đánh tiếp). Không lấy `V17__social_tables.sql` của nhánh `social-clean` (trùng số V17 trên `main`, dùng `timestamp` không múi giờ, có bảng `vote` thừa).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_profile` | `account_id uuid PK` → `account(id) ON DELETE CASCADE` · `display_name varchar(50)` · `username varchar(30)` · `bio varchar(280)` · `profile_visibility varchar(16) NOT NULL DEFAULT 'private'` · `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (username)` · `CHECK (username ~ '^[a-z0-9_]{3,30}$')` · `CHECK (profile_visibility IN ('private','public'))` |
| `community_follow` | `follower_id`, `followee_id uuid` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (follower_id, followee_id)` · `CHECK (follower_id <> followee_id)` · index `(followee_id, created_at DESC)` |
| `community_block` | `blocker_id`, `blocked_id uuid` → `account(id) ON DELETE CASCADE` · `created_at` | `PK (blocker_id, blocked_id)` · `CHECK` khác nhau · index `(blocked_id)` |
| `community_hidden_author` | `account_id`, `author_id uuid` → `account(id) ON DELETE CASCADE` · `created_at` | `PK (account_id, author_id)` |
| `community_report` | `id uuid PK` · `reporter_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `target_type varchar(16) NOT NULL` · `target_id uuid NOT NULL` · `target_account_id uuid` → `account(id) ON DELETE SET NULL` · `reason varchar(32) NOT NULL` · `status varchar(16) NOT NULL DEFAULT 'pending'` · `created_at timestamptz NOT NULL` | `UNIQUE (reporter_id, target_type, target_id)` · `CHECK` enum `target_type`, `reason`, `status IN ('pending')` · index `(status, created_at)` |

- `target_id` không FK: trỏ tới bảng của nhiều loại đối tượng (TASK-050 thêm `post`, `comment`).
- Xoá tài khoản: cascade xoá hồ sơ, theo dõi hai chiều, chặn, ẩn, báo cáo người đó gửi (§3.13). `AccountDeletionService` không đổi (đã xoá dòng `account` trong giao dịch).
- Mock: `CommunityMockSeeder` chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- Chặn hai chiều (R-12.1): A chặn B hoặc B chặn A ⇒ lọc khỏi mọi danh sách; gọi thẳng ⇒ `404`. Ngoại lệ duy nhất: người chặn xem hồ sơ người bị chặn ⇒ hồ sơ rút gọn (FR-T046-2).
- Hồ sơ `private` áp như nhau cho tra theo id, username và mọi danh sách; theo dõi không cần duyệt nên người theo dõi cũng chỉ thấy phần tối thiểu.
- Số đếm tính bằng `COUNT` khi đọc, không lưu cột đếm (không lệch khi xoá tài khoản, §3.13 "số đếm của người khác giảm theo").
- `PUT /follow` và `PUT /blocks` chạy song song: chèn bằng `INSERT … ON CONFLICT DO NOTHING`; chặn xoá theo dõi trong cùng giao dịch nên không còn dòng theo dõi sau khi cả hai xong. Theo dõi kiểm chặn trong cùng giao dịch ghi.
- Báo cáo trùng song song cùng người: dựa `UNIQUE`, bắt vi phạm ⇒ đọc lại và trả `200` báo cáo cũ.
- Log: chỉ id; không log `displayName`, `bio`, `username`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Không có, đã xoá, chặn người gọi |
| `COMMUNITY_PROFILE_PRIVATE` | 403 | Tài khoản này đang riêng tư. | This account is private. | Danh sách theo dõi của hồ sơ `private` |
| `COMMUNITY_USERNAME_TAKEN` | 409 | Tên này đã có người dùng. | This username is taken. | FR-T046-1 |
| `COMMUNITY_FOLLOW_SELF` | 422 | Bạn không thể tự theo dõi mình. | You cannot follow yourself. | |
| `COMMUNITY_BLOCK_SELF` | 422 | Bạn không thể tự chặn mình. | You cannot block yourself. | |
| `COMMUNITY_BLOCKED` | 409 | Bạn đã chặn người này. Bỏ chặn để tiếp tục. | You have blocked this user. Unblock to continue. | Theo dõi người mình chặn |
| `COMMUNITY_REPORT_TARGET_NOT_FOUND` | 404 | Không tìm thấy nội dung cần báo cáo. | Reported content not found. | |
| `COMMUNITY_REPORT_SELF` | 422 | Bạn không thể báo cáo chính mình. | You cannot report yourself. | |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, `limit`/`offset` sai |
| `COMMON_IDEMPOTENCY_*` | (chung) | | | `POST /reports` |

## 8. NFR liên quan
- p95 đọc hồ sơ, danh sách ≤ 300 ms trên dữ liệu staging (một truy vấn chặn + một truy vấn trang).
- Không thêm thư viện. Không gửi dữ liệu ra ngoài.
- Quyền riêng tư: xoá tài khoản xoá ngay dữ liệu cộng đồng (Luật 91/2025, CR-007 §5 điểm 6).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chưa từng lưu hồ sơ gọi `GET /me/profile` THE SYSTEM SHALL trả `displayName`, `username`, `bio` là `null` và `profileVisibility = private`.
- [ ] WHEN người dùng `PUT /me/profile` với `username` đã thuộc người khác (khác hoa thường) THE SYSTEM SHALL trả `409 COMMUNITY_USERNAME_TAKEN`.
- [ ] WHEN người khác xem hồ sơ `private` THE SYSTEM SHALL trả `bio` và mọi số đếm là `null`.
- [ ] WHEN B đã chặn A và A xem hồ sơ B THE SYSTEM SHALL trả `404 COMMUNITY_PROFILE_NOT_FOUND`; WHEN A đã chặn B và A xem hồ sơ B THE SYSTEM SHALL trả hồ sơ rút gọn có `isBlocked = true`.
- [ ] WHEN A chặn B THE SYSTEM SHALL xoá theo dõi hai chiều giữa A và B; WHEN A bỏ chặn THE SYSTEM SHALL không theo dõi lại.
- [ ] WHEN A theo dõi B hai lần THE SYSTEM SHALL chỉ đếm một lượt.
- [ ] WHEN cùng người báo cáo cùng đối tượng lần hai THE SYSTEM SHALL trả `200` với `reportId` của lần đầu.
- [ ] WHEN tài khoản bị xoá THE SYSTEM SHALL xoá hồ sơ, theo dõi hai chiều, chặn, ẩn và báo cáo người đó gửi, và số người theo dõi của người khác giảm theo.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityProfileIT` | `GET /me/profile` của `mock:user` | `200`; `displayName = null`, `username = null`, `profileVisibility = private`, `isMe = true` |
| TC-02 | Integration `CommunityProfileIT` | `PUT` `{ displayName: "  Bình  ", username: "Binh_Ng" }` | `200`; `displayName = "Bình"`, `username = "binh_ng"`, `profileVisibility = private` |
| TC-03 | Integration `CommunityProfileIT` | `PUT` `username = "mock_user_2"` bằng `mock:user`; `"ab"`; `"bình"`; `displayName` 51 ký tự; `bio` 281 ký tự | `409 COMMUNITY_USERNAME_TAKEN`; bốn ca còn lại `422` đúng `fieldErrors` |
| TC-04 | Integration `CommunityProfileIT` | `availability` `MOCK_USER_2`; tên của chính mình; `"a-b"` | `isAvailable = false`; `true`; `422` |
| TC-05 | Integration `CommunityProfileIT` | `mock:user-2` xem `mock:user` (`private`) theo id | `bio`, `followerCount`, `followingCount`, `likeCount` là `null` |
| TC-06 | Integration `CommunityProfileIT` | `mock:user` xem `mock:user-2` theo `by-username/MOCK_USER_2` | `200`; `isFollowedBy = true`; số đếm có giá trị |
| TC-07 | Integration `CommunityFollowIT` | `PUT /follow` hai lần rồi `DELETE` hai lần | `followerCount` 1, 1, 0, 0; `isFollowing` đúng |
| TC-08 | Integration `CommunityFollowIT` | Theo dõi chính mình; theo dõi id không có | `422 COMMUNITY_FOLLOW_SELF`; `404 COMMUNITY_PROFILE_NOT_FOUND` |
| TC-09 | Integration `CommunityFollowIT` | `followers` của hồ sơ `private` bởi người khác; bởi chủ | `403 COMMUNITY_PROFILE_PRIVATE`; `200` mới theo dõi trước |
| TC-10 | Integration `CommunityBlockIT` | A, B theo dõi nhau; A chặn B | Hai dòng theo dõi mất; `GET /me/blocks` của A có B |
| TC-11 | Integration `CommunityBlockIT` | Sau TC-10: B xem hồ sơ A; A xem hồ sơ B; A theo dõi B; B theo dõi A; `followers` của C không còn B với A | `404`; hồ sơ rút gọn `isBlocked = true`; `409 COMMUNITY_BLOCKED`; `404`; lọc đúng |
| TC-12 | Integration `CommunityBlockIT` | A bỏ chặn B | `isBlocked = false`; không có dòng theo dõi mới |
| TC-13 | Integration `CommunityBlockIT` | `PUT /hidden-authors/{B}` hai lần, `GET` hồ sơ B, `DELETE` | `isHidden = true`; `isAuthorHidden = true`; `isHidden = false` |
| TC-14 | Integration `CommunityReportIT` | Báo cáo `account` B lý do `spam`; lần hai cùng key khác; cùng `Idempotency-Key` | `201`; `200` cùng `reportId`; response cũ |
| TC-15 | Integration `CommunityReportIT` | Báo cáo chính mình; `targetType = post` (chưa có resolver); `reason = "x"` | `422 COMMUNITY_REPORT_SELF`; `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`; `422 COMMON_VALIDATION_FAILED` |
| TC-16 | Integration `CommunityProfileIT` | Xoá tài khoản `mock:user-2` (§2.9 account) | Không còn dòng của người đó trong năm bảng; `followerCount` của `mock:user` giảm 1 |
| TC-17 | Integration `FlywayMigrationVersionsTest` (sẵn có) | Chạy migration từ đầu | Xanh, số version liên tục |
**Map TEST_PLAN:** chưa có SP cho cộng đồng; thêm khi App làm màn (ghi ở §11).

## 11. Giả định & Câu hỏi mở
- ⏳ quyết-định-tạm — tên module: `community` theo segment đường dẫn (`_conventions.md` §2, rule 03 luật 6). CR-007 §3 ghi `social`; hai tên cùng chỉ một module. Đường khác: đặt `social` và để segment khác tên module.
- Hồ sơ theo username của tài khoản chưa có dòng hồ sơ không tìm được (chưa có username) ⇒ `404`. Suy luận từ contract, không có câu riêng.
- `likeCount` thật cần bảng thích của TASK-050; phiếu này trả `0` (hồ sơ được xem) và TASK-050 thay bằng tổng thật.
- CQ-CM-05 ngưỡng `COMMON_RATE_LIMITED` cho báo cáo: chưa áp.
- TEST_PLAN chưa có SP cộng đồng.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V19__community_profile.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/account/application/AccountService.java — sửa (đọc tồn tại tài khoản theo id, nếu chưa có)
- src/main/java/com/aitravelplanner/community/api/CommunityProfileController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/CommunityRelationController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/CommunityReportController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileSummaryResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReportRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityRelationService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityReportService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/ReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/AccountReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/ReportReason.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityRelationRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityReportRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityProfileIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityFollowIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityBlockIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityReportIT.java — tạo mới

Tham khảo (không chép thẳng): nhánh `backend/feat/social-clean` 87484e5 — `SocialProfileService`, `SocialFollowService`, `SocialAccessPolicy`, các test controller. Sửa lỗi review 17/12 (CR-007 §3): `Instant` thay `LocalDateTime`, mã lỗi theo contract, `limit`/`offset` thay `page`/`size`, `Idempotency-Key` cho `POST /reports`.
