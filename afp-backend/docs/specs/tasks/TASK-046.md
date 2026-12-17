# TASK-046: Hồ sơ của mình và kiểm tên người dùng
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (1/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: none — `community-api.md` v0.1.1 (contract, đã ký qua #81 và PR này) · đầu chain
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityMockSeeder.java` (TASK-047, TASK-052, TASK-057, TASK-064) · `CommunityAccess.java` (TASK-047, TASK-048, TASK-049, TASK-055) · `CommunityProfileService.java` (TASK-047, TASK-050, TASK-059) · `CommunityProfileRepository.java` (TASK-050); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-046`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Dựng module `community` và hồ sơ cộng đồng của chính người dùng: tên hiển thị, tên người dùng duy nhất, giới thiệu, mức xem hồ sơ; kiểm tên ngay khi gõ.

**In-scope:**
- `GET`, `PUT /community/me/profile` · `GET /community/usernames/{username}/availability` (§2.1).
- Gói `community`, hằng `ApiPaths.COMMUNITY`, bảng `community_profile`, `CommunityAccess.summaries` (dựng `ProfileSummary` cho mọi phiếu sau).
- Mock §5: hồ sơ `mock:user-b` (`mock_user_2`, `public`); `mock:user-a` không có hồ sơ.

**Out-of-scope:**
- Số đếm theo dõi, lượt thích thật: TASK-047, TASK-059 (phiếu này trả `0`).
- Xem hồ sơ người khác: TASK-050.
- Ảnh đại diện, liên kết mạng xã hội (§1.2).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-68 · AC-KP-68.4 · R-12.4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-47 | v2.0 §3.I |
| NFR | NFR-BE-02, NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.1 (me/profile, availability), §3.1, §3.2, §3.7, §3.13, §4, §5 |  |
| Design (consumer) | RD-36 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community: 1/20 TASK-046 Hồ sơ của mình và kiểm tên người dùng · 2/20 TASK-047 Theo dõi, bỏ theo dõi · 3/20 TASK-048 Chặn, bỏ chặn, danh sách đã chặn · 4/20 TASK-049 Ẩn người đăng và báo cáo · 5/20 TASK-050 Xem hồ sơ người khác · 6/20 TASK-051 Danh sách người theo dõi, đang theo dõi · 7/20 TASK-052 Chia sẻ chuyến ba mức, đổi link · 8/20 TASK-053 Danh sách chuyến đang chia sẻ của mình · 9/20 TASK-054 Xem chuyến được chia sẻ và quyền xem chung · 10/20 TASK-055 Ẩn bài · 11/20 TASK-056 Bảng tin Khám phá · 12/20 TASK-057 Bình luận · 13/20 TASK-058 Thích bình luận · 14/20 TASK-059 Thích bài · 15/20 TASK-060 Chép chuyến được chia sẻ · 16/20 TASK-061 Lưu địa điểm · 17/20 TASK-062 Lưu chuyến được chia sẻ · 18/20 TASK-063 Danh sách đã lưu · 19/20 TASK-064 Viết, xoá đánh giá địa điểm · 20/20 TASK-065 Xem đánh giá, điểm chung, chuyến có ghé nơi này | Làm theo số; phiếu sau đọc lớp của phiếu trước |

## 3. Yêu cầu chức năng
- **FR-T046-1 — Đọc hồ sơ của mình.** `GET /me/profile` trả `Profile`; chưa có dòng ⇒ `displayName`, `username`, `bio` là `null`, `profileVisibility = private`. `isMe = true`, các cờ khác `false`. `followerCount`, `followingCount`, `likeCount` = `0` (TASK-047, TASK-059 thay bằng số thật).
- **FR-T046-2 — Ghi hồ sơ.** `PUT` thay cả hồ sơ: `displayName` cắt khoảng trắng hai đầu, 1–50 ký tự; `username` đổi chữ thường rồi kiểm `^[a-z0-9_]{3,30}$`; `bio` ≤ 280, vắng hoặc `null` ⇒ xoá; `profileVisibility` vắng ⇒ giữ giá trị cũ (mới: `private`). Sai ⇒ `422 COMMON_VALIDATION_FAILED` với `fieldErrors` `displayName`, `username`, `bio`.
- **FR-T046-3 — Tên trùng.** `username` đã thuộc người khác ⇒ `409 COMMUNITY_USERNAME_TAKEN`. Hai `PUT` song song cùng tên: ràng buộc `UNIQUE` quyết; bắt vi phạm, trả `409` cho request thua.
- **FR-T046-4 — Kiểm tên.** `GET /usernames/{username}/availability` đổi chữ thường; sai định dạng ⇒ `422`; tên của chính mình ⇒ `isAvailable = true`.
- **FR-T046-5 — Nền module.** Gói `com.aitravelplanner.community` (api, application, domain, persistence). `CommunityAccess.summaries(ids, viewer) → Map<UUID, ProfileSummary>` (chưa có hồ sơ ⇒ tên `null`; `isFollowing = false` tới TASK-047). Mã lỗi phiếu này thêm vào `ErrorCode`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-36. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** hồ sơ chưa lưu ⇒ các trường tên `null`; App hiện "Người dùng".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/me/profile` | — | `200 Profile` |
| `PUT /api/app/v1/community/me/profile` | `displayName` string ✔ 1–50 · `username` string ✔ 3–30 `[a-z0-9_]` · `bio` string? ≤280 · `profileVisibility` enum? (`private` · `public`) | `200 Profile` |
| `GET /api/app/v1/community/usernames/{username}/availability` | — | `200 { username, isAvailable }` |


`Profile` (§3.1): `accountId` · `displayName?` · `username?` · `bio?` · `profileVisibility` · `followerCount?` · `followingCount?` · `likeCount?` · `isMe` · `isFollowing` · `isFollowedBy` · `isBlocked` · `isAuthorHidden`. `ProfileSummary` (§3.2): `accountId` · `displayName?` · `username?` · `isFollowing`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V19__community_profile.sql` (số theo `main` lúc làm; `main` đang ở V18).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_profile` | `account_id uuid PK` → `account(id) ON DELETE CASCADE` · `display_name varchar(50)` · `username varchar(30)` · `bio varchar(280)` · `profile_visibility varchar(16) NOT NULL DEFAULT 'private'` · `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (username)` · `CHECK (username ~ '^[a-z0-9_]{3,30}$')` · `CHECK (profile_visibility IN ('private','public'))` |
- Cột thời điểm `timestamptz`, giá trị `Instant` (không `LocalDateTime`, lỗi review 17/12 của nhánh `social-clean`).
- Xoá tài khoản ⇒ cascade (§3.13). Không lấy `V17__social_tables.sql` của `social-clean` (trùng số V17 trên `main`, bảng `vote` thừa).
- Seeder chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- `PUT` tự idempotent.
- Log chỉ id; không log `displayName`, `username`, `bio`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_USERNAME_TAKEN` | 409 | Tên này đã có người dùng. | This username is taken. | FR-T046-3 |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- p95 ≤ 300 ms (NFR-BE-02).
- Không thêm thư viện; không gửi dữ liệu ra ngoài.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chưa từng lưu hồ sơ gọi `GET /me/profile` THE SYSTEM SHALL trả `displayName`, `username`, `bio` là `null` và `profileVisibility = private`.
- [ ] WHEN người dùng lưu `username` có chữ hoa THE SYSTEM SHALL lưu và trả bản chữ thường.
- [ ] WHEN người dùng lưu `username` đã thuộc người khác, khác hoa thường THE SYSTEM SHALL trả `409 COMMUNITY_USERNAME_TAKEN`.
- [ ] WHEN hai người lưu cùng một `username` đồng thời THE SYSTEM SHALL lưu cho đúng một người và trả `409` cho người kia.
- [ ] WHEN người dùng kiểm tên đang là của chính mình THE SYSTEM SHALL trả `isAvailable = true`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityMyProfileIT` | `GET /me/profile` của `mock:user-a` | `200`; tên `null`, `profileVisibility = private`, `isMe = true` |
| TC-02 | Integration `CommunityMyProfileIT` | `PUT { displayName: "  Bình  ", username: "Binh_Ng" }` | `200`; `displayName = "Bình"`, `username = "binh_ng"`, `profileVisibility = private` |
| TC-03 | Integration `CommunityMyProfileIT` | `PUT username = "MOCK_USER_2"` bằng `mock:user-a` | `409 COMMUNITY_USERNAME_TAKEN` |
| TC-04 | Integration `CommunityMyProfileIT` | `username` `"ab"`, `"bình"`; `displayName` 51 ký tự; `bio` 281 ký tự | `422` đúng `fieldErrors` |
| TC-05 | Integration `CommunityMyProfileIT` | Hai luồng `PUT` cùng `username` mới, chạy đồng thời | Một `200`, một `409`; bảng có một dòng tên đó |
| TC-06 | Integration `CommunityMyProfileIT` | `availability` `MOCK_USER_2`; tên của chính mình; `"a-b"` | `false`; `true`; `422` |
| TC-07 | Integration `CommunityMyProfileIT` | Xoá tài khoản có hồ sơ | Không còn dòng `community_profile` |
| TC-08 | Unit `UsernamesTest` | Chuẩn hoá, kiểm định dạng | Bảng ca đúng, sai |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- TEST_PLAN có SP-04 cho nhóm người; phiếu này phủ bước đặt hồ sơ.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V19__community_profile.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/CommunityProfileController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ProfileSummaryResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/UsernameAvailabilityResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/ProfileVisibility.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/Usernames.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityMyProfileIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/UsernamesTest.java — tạo mới

Tham khảo: `SocialProfileService` nhánh `social-clean`; sửa mã lỗi theo contract, `Instant`.
