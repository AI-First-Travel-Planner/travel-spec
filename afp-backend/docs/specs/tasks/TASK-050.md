# TASK-050: Xem hồ sơ người khác
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (5/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-049 (blocks) — cờ `isAuthorHidden` · TASK-048 (blocks) — chặn · TASK-047 (blocks) — theo dõi
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `CommunityProfileService.java` (TASK-046, TASK-047, TASK-059) · `CommunityProfileRepository.java` (TASK-046); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-050`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Xem hồ sơ người khác theo id hoặc tên người dùng, áp hồ sơ riêng tư và chặn hai chiều.

**In-scope:**
- `GET /community/profiles/{accountId}` · `GET /community/profiles/by-username/{username}` (§2.1).

**Out-of-scope:**
- `likeCount` thật: TASK-059 (phiếu này trả `0` khi được xem).
- Chuyến trên trang người khác: TASK-054.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-70 (hồ sơ) · R-12.1, R-12.4 · AC-KP-68.4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-47 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2 (quy tắc xem chung), §2.1 (profiles), §3.1, §4 |  |
| Design (consumer) | RD-08 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 5/20 |  |

## 3. Yêu cầu chức năng
- **FR-T050-1 — Tìm người.** Theo id: tài khoản phải tồn tại; theo username (đổi chữ thường): phải có dòng hồ sơ có tên đó. Không có, hoặc người này chặn người gọi ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`. Người gọi là chính họ ⇒ như `GET /me/profile`.
- **FR-T050-2 — Hồ sơ riêng tư.** Hồ sơ `private` (gồm tài khoản chưa có dòng hồ sơ) và người gọi không phải chủ ⇒ `bio`, `followerCount`, `followingCount`, `likeCount` là `null`, `profileVisibility = private`.
- **FR-T050-3 — Người gọi đã chặn.** `Profile` rút gọn: `accountId`, `displayName`, `username`, `isBlocked = true`; số đếm, `bio` là `null`; các cờ khác `false`.
- **FR-T050-4 — Cờ.** `isMe`, `isFollowing`, `isFollowedBy`, `isBlocked`, `isAuthorHidden` tính trong một truy vấn theo cặp.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-08. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/profiles/{accountId}` | — | `200 Profile` |
| `GET /api/app/v1/community/profiles/by-username/{username}` | — | `200 Profile` |


## 5b. Data model & Migration
n/a — đọc bảng của TASK-046 → 049; không thêm bảng, cột.

## 6. Quy tắc nghiệp vụ & Biên
- Quy tắc `private` áp như nhau cho tra theo id và theo username.
- Log chỉ id; không log username tra cứu.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | FR-T050-1 |

## 8. NFR liên quan
- NFR-BE-17.
- p95 ≤ 300 ms.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người khác xem hồ sơ `private` THE SYSTEM SHALL trả `bio` và mọi số đếm là `null`.
- [ ] WHEN B đã chặn A và A xem hồ sơ B THE SYSTEM SHALL trả `404 COMMUNITY_PROFILE_NOT_FOUND`.
- [ ] WHEN A đã chặn B và A xem hồ sơ B THE SYSTEM SHALL trả hồ sơ rút gọn có `isBlocked = true`.
- [ ] WHEN A tra hồ sơ theo username khác hoa thường THE SYSTEM SHALL trả đúng hồ sơ đó.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityProfileViewIT` | `mock:user-b` xem `mock:user-a` (`private`, chưa có hồ sơ) theo id | `bio`, ba số đếm `null`; `isFollowing = true`, `isFollowedBy = false` (sửa 18/12/2026: user-b theo dõi user-a, xem từ phía user-b) |
| TC-02 | Integration `CommunityProfileViewIT` | `mock:user-a` xem `by-username/MOCK_USER_2` | `200`; số đếm có giá trị; `isFollowing = false`, `isFollowedBy = true` |
| TC-03 | Integration `CommunityProfileViewIT` | B chặn A; A xem B theo id, theo username | `404` cả hai |
| TC-04 | Integration `CommunityProfileViewIT` | A chặn B; A xem B | Rút gọn, `isBlocked = true`, số đếm `null` |
| TC-05 | Integration `CommunityProfileViewIT` | A ẩn B; A xem B | `isAuthorHidden = true` |
| TC-06 | Integration `CommunityProfileViewIT` | Id không có; username không có | `404` |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- Tài khoản chưa có dòng hồ sơ không tra được theo username (chưa có tên): suy luận từ contract.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/community/api/CommunityPublicProfileController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java — sửa
- src/test/java/com/aitravelplanner/community/CommunityProfileViewIT.java — tạo mới
