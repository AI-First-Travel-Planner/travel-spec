# TASK-055: Ẩn bài
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (10/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-054 (blocks) — `SharedTripAccess`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityAccess.java` (TASK-046, TASK-047, TASK-048, TASK-049); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-055`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Người dùng ẩn một bài khỏi bảng tin của mình và hoàn tác.

**In-scope:**
- `PUT`, `DELETE /community/hidden-posts/{postId}` (§2.3).
- Bảng `community_hidden_post`; `CommunityAccess.hiddenPosts(viewer)`.

**Out-of-scope:**
- Lọc ở bảng tin: TASK-056; ở chuyến có ghé nơi: TASK-065.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-71 (ẩn bài) · AC-KP-61.3 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-53 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.3 (hidden-posts), §4 |  |
| Design (consumer) | RD-10, RD-60 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 10/20 |  |

## 3. Yêu cầu chức năng
- **FR-T055-1 — Ẩn.** `PUT`: `postId` = `sharedTripId` người gọi xem được (`SharedTripAccess`), không ⇒ `404 COMMUNITY_POST_NOT_FOUND`. Chèn dòng (lặp lại không lỗi). `{ isHidden: true }`.
- **FR-T055-2 — Hoàn tác.** `DELETE`: xoá dòng, kể cả khi chưa ẩn. `{ isHidden: false }`. Chỉ ảnh hưởng người gọi.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-10, RD-60. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/hidden-posts/{postId}` | — | `200 { isHidden: true }` |
| `DELETE /api/app/v1/community/hidden-posts/{postId}` | — | `200 { isHidden: false }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V24__community_hidden_post.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_hidden_post` | `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (account_id, shared_trip_id)` |

## 6. Quy tắc nghiệp vụ & Biên
- Tự idempotent.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Bài không xem được |

## 8. NFR liên quan
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng ẩn một bài hai lần THE SYSTEM SHALL giữ một dòng và trả `isHidden = true`.
- [ ] WHEN người dùng ẩn bài không xem được THE SYSTEM SHALL trả `404 COMMUNITY_POST_NOT_FOUND`.
- [ ] WHEN người dùng hoàn tác ẩn THE SYSTEM SHALL xoá dòng ẩn của người đó, không ảnh hưởng người khác.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `HiddenPostIT` | `PUT` hai lần, `DELETE` hai lần | `true`, `true`, `false`, `false` |
| TC-02 | Integration `HiddenPostIT` | Ẩn bài `link` chưa mở link; id không có | `404 COMMUNITY_POST_NOT_FOUND` |
| TC-03 | Integration `HiddenPostIT` | Xoá tài khoản B đã ẩn bài | Không còn dòng ẩn của B |
| TC-04 | Integration `HiddenPostIT` | B ẩn bài X; C đọc dòng ẩn | C không có dòng ẩn bài X |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V24__community_hidden_post.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/HiddenPostController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/HiddenPostService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/HiddenPostRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — sửa
- src/test/java/com/aitravelplanner/community/HiddenPostIT.java — tạo mới
