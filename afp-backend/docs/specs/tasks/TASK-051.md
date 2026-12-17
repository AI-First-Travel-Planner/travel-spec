# TASK-051: Danh sách người theo dõi, đang theo dõi
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (6/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-050 (blocks) — quy tắc hồ sơ riêng tư · TASK-048 (blocks) — lọc chặn
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityFollowService.java` (TASK-047, TASK-048) · `CommunityFollowRepository.java` (TASK-047) · `CommunityFollowController.java` (TASK-047); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-051`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Danh sách người theo dõi, đang theo dõi của một hồ sơ.

**In-scope:**
- `GET /community/profiles/{accountId}/followers` · `GET …/following` (§2.2).

**Out-of-scope:**
- Giữ dòng sau khi bỏ theo dõi (AC-KP-69.1): việc của App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-69 · AC-KP-69.1 · R-12.4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-48 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.2 (followers, following), §3.2, §4 |  |
| Design (consumer) | RD-36 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 6/20 |  |

## 3. Yêu cầu chức năng
- **FR-T051-1 — Danh sách.** `followers`: người theo dõi người đó; `following`: người người đó theo dõi. `ProfileSummary`, mới theo dõi trước (`created_at DESC`), + `pagination`.
- **FR-T051-2 — Quyền.** Người đó không có hoặc chặn người gọi ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`; hồ sơ `private` và người gọi không phải chủ ⇒ `403 COMMUNITY_PROFILE_PRIVATE`.
- **FR-T051-3 — Lọc.** Bỏ người có chặn hai chiều với người gọi; `isFollowing` theo người gọi.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-36. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** `items = []`; App hiện "Chưa có ai".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/profiles/{accountId}/followers` | `limit`, `offset` | `200 { items: ProfileSummary[], pagination }` |
| `GET /api/app/v1/community/profiles/{accountId}/following` | `limit`, `offset` | `200 { items: ProfileSummary[], pagination }` |


## 5b. Data model & Migration
n/a — đọc `community_follow`, `community_block`, `community_profile`.

## 6. Quy tắc nghiệp vụ & Biên
- Một truy vấn trang + một truy vấn đếm.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Không có, chặn người gọi |
| `COMMUNITY_PROFILE_PRIVATE` | 403 | Tài khoản này đang riêng tư. | This account is private. | Hồ sơ `private`, không phải chủ |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người khác xem danh sách theo dõi của hồ sơ `private` THE SYSTEM SHALL trả `403 COMMUNITY_PROFILE_PRIVATE`.
- [ ] WHEN chủ hồ sơ `private` xem danh sách của mình THE SYSTEM SHALL trả danh sách, mới theo dõi trước.
- [ ] WHEN một người trong danh sách có chặn hai chiều với người xem THE SYSTEM SHALL bỏ người đó khỏi danh sách.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityFollowListIT` | `followers` của hồ sơ `private` bởi người khác; bởi chủ | `403`; `200` mới trước |
| TC-02 | Integration `CommunityFollowListIT` | C `public` có A, B theo dõi; A chặn D, D xem `followers` của C | D chỉ thấy B |
| TC-03 | Integration `CommunityFollowListIT` | `following` của C, `limit = 1` | Một dòng, `pagination.total` đúng |
| TC-04 | Integration `CommunityFollowListIT` | Id không có | `404` |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/CommunityFollowController.java — sửa
- src/main/java/com/aitravelplanner/community/application/CommunityFollowService.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/CommunityFollowRepository.java — sửa
- src/test/java/com/aitravelplanner/community/CommunityFollowListIT.java — tạo mới
