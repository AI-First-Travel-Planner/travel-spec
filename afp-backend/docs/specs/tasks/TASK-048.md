# TASK-048: Chặn, bỏ chặn, danh sách đã chặn
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (3/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-047 (blocks) — `community_follow`, `CommunityFollowService`, `PairLock`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityAccess.java` (TASK-046, TASK-047, TASK-049, TASK-055) · `CommunityFollowService.java` (TASK-047, TASK-051); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-048`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Chặn hai chiều (R-12.1): chặn bỏ theo dõi cả hai chiều; theo dõi kiểm chặn. Chặn và theo dõi cùng cặp chạy đồng thời vẫn không để lại dòng theo dõi.

**In-scope:**
- `PUT`, `DELETE /community/blocks/{accountId}` · `GET /community/me/blocks` (§2.3).
- Bảng `community_block`; `CommunityAccess.isBlockedEitherWay`, `blockedEitherWay(viewer)` cho mọi phiếu sau.
- Kiểm chặn trong `PUT /follow` của TASK-047.
- Test đồng thời chặn + theo dõi.

**Out-of-scope:**
- Lọc chặn ở hồ sơ, danh sách, chuyến, bình luận, đánh giá: từng phiếu sở hữu đường đọc đó dùng `CommunityAccess`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-71 (chặn) · AC-KP-69.2 · R-12.1 · RD-47e | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-49 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2 (quy tắc chặn), §2.2 (`COMMUNITY_BLOCKED`), §2.3 (blocks), §4 |  |
| Design (consumer) | RD-08, RD-47 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 3/20 |  |

## 3. Yêu cầu chức năng
- **FR-T048-1 — Chặn.** `PUT`: người kia phải có tài khoản, không ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`; chính mình ⇒ `422 COMMUNITY_BLOCK_SELF`. Trong một giao dịch: `PairLock.lock(caller, target)`, chèn dòng chặn (`ON CONFLICT DO NOTHING`), xoá theo dõi cả hai chiều. Không báo người bị chặn. `200 { isBlocked: true }`.
- **FR-T048-2 — Bỏ chặn.** `DELETE`: xoá dòng chặn, không theo dõi lại. `200 { isBlocked: false }` kể cả khi chưa chặn.
- **FR-T048-3 — Theo dõi kiểm chặn.** `CommunityFollowService.follow` sau `PairLock.lock`: người gọi đang chặn người kia ⇒ `409 COMMUNITY_BLOCKED`; người kia chặn người gọi ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`. Kiểm sau khi giữ khoá nên giao dịch chặn và giao dịch theo dõi cùng cặp chạy tuần tự.
- **FR-T048-4 — Danh sách đã chặn.** `GET /me/blocks`: `ProfileSummary`, chặn gần nhất trước, + `pagination`.
- **FR-T048-5 — Truy vấn chặn dùng chung.** `CommunityAccess.isBlockedEitherWay(a, b)`, `blockedEitherWay(viewer) → Set<UUID>`; `summaries` bỏ qua id bị chặn khi được gọi với cờ lọc.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-08, RD-47. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** chưa chặn ai ⇒ `items = []`; App hiện "Bạn chưa chặn ai".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/blocks/{accountId}` | — | `200 { isBlocked: true }` |
| `DELETE /api/app/v1/community/blocks/{accountId}` | — | `200 { isBlocked: false }` |
| `GET /api/app/v1/community/me/blocks` | `limit`, `offset` | `200 { items: ProfileSummary[], pagination }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V21__community_block.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_block` | `blocker_id`, `blocked_id uuid` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (blocker_id, blocked_id)` · `CHECK (blocker_id <> blocked_id)` · index `(blocked_id)` · index `(blocker_id, created_at DESC)` |

## 6. Quy tắc nghiệp vụ & Biên
- Đồng bộ theo cặp: mọi giao dịch ghi theo dõi hoặc chặn của cùng cặp lấy `PairLock` trước khi đọc, ghi, nên ở mức READ COMMITTED vẫn tuần tự (NFR-BE-18).
- Chặn được người đã chặn mình (không lộ việc bị chặn).
- Log chỉ id.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Không có tài khoản; theo dõi người đã chặn mình |
| `COMMUNITY_BLOCK_SELF` | 422 | Bạn không thể tự chặn mình. | You cannot block yourself. | Chặn chính mình |
| `COMMUNITY_BLOCKED` | 409 | Bạn đã chặn người này. Bỏ chặn để tiếp tục. | You have blocked this user. Unblock to continue. | `PUT /follow` người mình đang chặn |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- NFR-BE-18: chặn và theo dõi đồng thời không để lại dòng theo dõi.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN A chặn B THE SYSTEM SHALL xoá theo dõi cả hai chiều giữa A và B.
- [ ] WHEN A chặn B và B theo dõi A đồng thời THE SYSTEM SHALL không còn dòng theo dõi nào giữa A và B sau khi cả hai giao dịch xong.
- [ ] WHEN A đang chặn B và A theo dõi B THE SYSTEM SHALL trả `409 COMMUNITY_BLOCKED`.
- [ ] WHEN B đã chặn A và A theo dõi B THE SYSTEM SHALL trả `404 COMMUNITY_PROFILE_NOT_FOUND`.
- [ ] WHEN A bỏ chặn B THE SYSTEM SHALL không tạo lại dòng theo dõi.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityBlockIT` | A, B theo dõi nhau; A chặn B | Hai dòng theo dõi mất; `GET /me/blocks` của A có B |
| TC-02 | Integration `CommunityBlockIT` | Sau đó A theo dõi B; B theo dõi A | `409 COMMUNITY_BLOCKED`; `404 COMMUNITY_PROFILE_NOT_FOUND` |
| TC-03 | Integration `CommunityBlockIT` | A bỏ chặn B (hai lần) | `isBlocked = false` cả hai; không có dòng theo dõi |
| TC-04 | Integration `CommunityBlockIT` | Chặn chính mình; id không có | `422 COMMUNITY_BLOCK_SELF`; `404` |
| TC-05 | Integration `BlockFollowConcurrencyIT` | 50 vòng: luồng 1 B theo dõi A, luồng 2 A chặn B, bắt đầu cùng lúc (`CountDownLatch`) | Mọi vòng: không còn dòng `community_follow` giữa A, B; luồng theo dõi trả `200` (trước chặn) hoặc `404` (sau chặn) |
| TC-06 | Integration `CommunityBlockIT` | Xoá tài khoản A đã chặn B | Không còn dòng `community_block` của A; B theo dõi lại được người khác bình thường |
| TC-07 | Integration `CommunityBlockIT` | `GET /me/blocks` có 3 người, `limit = 2` | Hai người chặn gần nhất; `pagination.total = 3` |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V21__community_block.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/CommunityBlockController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/BlockResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityBlockService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityBlockRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityFollowService.java — sửa
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — sửa
- src/test/java/com/aitravelplanner/community/CommunityBlockIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/BlockFollowConcurrencyIT.java — tạo mới

Lỗi review 17/12 cần tránh: kiểm chặn và ghi theo dõi trong cùng giao dịch nhưng không khoá theo cặp ⇒ còn dòng theo dõi sau khi chặn.
