# TASK-047: Theo dõi, bỏ theo dõi
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (2/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-046 (blocks) — gói `community`, `CommunityProfileService`, `CommunityAccess`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityMockSeeder.java` (TASK-046, TASK-052, TASK-057, TASK-064) · `CommunityAccess.java` (TASK-046, TASK-048, TASK-049, TASK-055) · `CommunityProfileService.java` (TASK-046, TASK-050, TASK-059) · `CommunityFollowService.java` (TASK-048, TASK-051) · `CommunityFollowRepository.java` (TASK-051) · `CommunityFollowController.java` (TASK-051); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045) · `AccountService.java` (TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-047`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Theo dõi một chiều, không cần người kia đồng ý; điền số người theo dõi, đang theo dõi vào hồ sơ của mình. Dựng khoá theo cặp tài khoản dùng cho TASK-048.

**In-scope:**
- `PUT`, `DELETE /community/profiles/{accountId}/follow` (§2.2).
- Bảng `community_follow`; `PairLock` (khoá giao dịch theo cặp tài khoản).
- Số đếm `followerCount`, `followingCount` trong `GET /me/profile`; `isFollowing` trong `ProfileSummary`.
- Mock §5: `mock:user-b` theo dõi `mock:user-a`.

**Out-of-scope:**
- Kiểm chặn khi theo dõi: TASK-048 (thêm vào cùng service).
- Danh sách theo dõi: TASK-051.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-69 · CR-007 §5 điểm 4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-48 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.2 (follow), §3.1, §4 |  |
| Design (consumer) | RD-08, RD-36 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 2/20 |  |

## 3. Yêu cầu chức năng
- **FR-T047-1 — Theo dõi.** `PUT`: người kia phải có tài khoản (`AccountService.exists`), không ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`; chính mình ⇒ `422 COMMUNITY_FOLLOW_SELF`. Trong giao dịch: `PairLock.lock(caller, target)` rồi `INSERT … ON CONFLICT DO NOTHING`. Lặp lại không tăng số.
- **FR-T047-2 — Bỏ theo dõi.** `DELETE`: cùng khoá, xoá dòng nếu có; chưa theo dõi vẫn `200`.
- **FR-T047-3 — Response.** `{ isFollowing, followerCount }` của người kia sau thao tác; hồ sơ người kia `private` ⇒ `followerCount = null`.
- **FR-T047-4 — Khoá theo cặp.** `PairLock.lock(a, b)` gọi `pg_advisory_xact_lock` với khoá 64 bit tính từ cặp id đã sắp thứ tự (cùng khoá cho `(a, b)` và `(b, a)`), giữ tới hết giao dịch. TASK-048 dùng cùng khoá cho chặn.
- **FR-T047-5 — Số đếm.** `GET /me/profile` trả `followerCount`, `followingCount` bằng `COUNT` khi đọc. `CommunityAccess.summaries` điền `isFollowing` theo lô.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-08, RD-36. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp (không có danh sách).
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/profiles/{accountId}/follow` | — | `200 { isFollowing: true, followerCount: int? }` |
| `DELETE /api/app/v1/community/profiles/{accountId}/follow` | — | `200 { isFollowing: false, followerCount: int? }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V20__community_follow.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_follow` | `follower_id`, `followee_id uuid` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (follower_id, followee_id)` · `CHECK (follower_id <> followee_id)` · index `(followee_id, created_at DESC)` |
- Xoá tài khoản ⇒ cascade hai chiều; số đếm người khác giảm theo vì tính khi đọc (§3.13).
- Seeder chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- Không lưu cột đếm.
- `PUT`, `DELETE` tự idempotent.
- Log chỉ id.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Không có tài khoản |
| `COMMUNITY_FOLLOW_SELF` | 422 | Bạn không thể tự theo dõi mình. | You cannot follow yourself. | Theo dõi chính mình |

## 8. NFR liên quan
- NFR-BE-18: thao tác lặp không tạo dòng trùng.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN A theo dõi B hai lần THE SYSTEM SHALL chỉ đếm một lượt.
- [ ] WHEN A bỏ theo dõi B khi chưa theo dõi THE SYSTEM SHALL trả `200` với `isFollowing = false`.
- [ ] WHEN A theo dõi chính mình THE SYSTEM SHALL trả `422 COMMUNITY_FOLLOW_SELF`.
- [ ] WHEN B có hồ sơ `private` và A theo dõi B THE SYSTEM SHALL trả `followerCount = null`.
- [ ] WHEN tài khoản bị xoá THE SYSTEM SHALL xoá mọi dòng theo dõi của tài khoản đó và giảm số đếm của người khác.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityFollowIT` | `PUT` hai lần rồi `DELETE` hai lần (B `public`) | `followerCount` 1, 1, 0, 0 |
| TC-02 | Integration `CommunityFollowIT` | Theo dõi chính mình; id không có | `422 COMMUNITY_FOLLOW_SELF`; `404 COMMUNITY_PROFILE_NOT_FOUND` |
| TC-03 | Integration `CommunityFollowIT` | Theo dõi `mock:user-a` (`private`) | `followerCount = null` |
| TC-04 | Integration `CommunityFollowIT` | `GET /me/profile` của B sau khi A, C theo dõi | `followerCount = 2` |
| TC-05 | Integration `CommunityFollowIT` | Xoá tài khoản A | `followerCount` của B giảm 1 |
| TC-06 | Unit `PairLockTest` | Khoá của `(a, b)` và `(b, a)` | Bằng nhau |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V20__community_follow.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/account/application/AccountService.java — sửa (`exists`, nếu chưa có)
- src/main/java/com/aitravelplanner/community/api/CommunityFollowController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/FollowResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityFollowService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PairLock.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityFollowRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — sửa
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa
- src/test/java/com/aitravelplanner/community/CommunityFollowIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/PairLockTest.java — tạo mới

Tham khảo: `SocialFollowService` nhánh `social-clean`.
