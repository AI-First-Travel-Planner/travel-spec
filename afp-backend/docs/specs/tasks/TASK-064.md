# TASK-064: Viết, xoá đánh giá địa điểm
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (19/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-061 (blocks) — `PlaceService.activePlace` · TASK-046 (blocks) — `ProfileSummary`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062) · `CommunityMockSeeder.java` (TASK-046, TASK-047, TASK-052, TASK-057) · `PlaceReviewRepository.java` (TASK-065) · `PlaceReviewController.java` (TASK-065); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-064`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Chấm 1–5 sao và viết đánh giá; xoá đánh giá. Điểm cộng đồng tách khỏi `Place.rating` (CR-007 §5 điểm 5).

**In-scope:**
- `PUT`, `DELETE /community/places/{placeId}/reviews/me` (§2.11).
- Bảng `community_review`.
- Mock §5: 3 đánh giá `…e0101` (4, 5, 3 sao) khi nơi tồn tại.

**Out-of-scope:**
- Đọc đánh giá, điểm chung: TASK-065.
- Báo cáo đánh giá (không có trong `ReportTargetType` v0.1).
- Chi phí trong đánh giá (RD không có).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-60 · AC-KP-60.2 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-57 | v2.0 §3.I |
| NFR | NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.11 (reviews/me), §3.10, §3.11, §4, §5 |  |
| Design (consumer) | RD-06 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 19/20 |  |

## 3. Yêu cầu chức năng
- **FR-T064-1 — Nơi.** `PlaceService.activePlace`; không có, ngừng dùng ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`.
- **FR-T064-2 — Viết, sửa.** `PUT { stars, content }`: `stars` nguyên 1–5 (thiếu, số thực, ngoài khoảng ⇒ `422`, `fieldErrors.stars`); `content` cắt khoảng trắng, ≤ 1000, rỗng hoặc vắng ⇒ `null`. `INSERT … ON CONFLICT (account_id, place_id) DO UPDATE … RETURNING (xmax = 0)`: tạo ⇒ `201 Review`; thay ⇒ `200 Review`.
- **FR-T064-3 — Xoá.** `DELETE` ⇒ `200 { deletedAt }`; chưa có ⇒ `404 COMMUNITY_REVIEW_NOT_FOUND`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-06. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/places/{placeId}/reviews/me` | `stars` int ✔ 1–5 · `content` string? ≤1000 | `201`/`200 Review` |
| `DELETE /api/app/v1/community/places/{placeId}/reviews/me` | — | `200 { deletedAt }` |


`Review` (§3.10): `id` · `placeId` · `author: ProfileSummary` · `stars` · `content?` · `isMine` · `createdAt` · `updatedAt`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V31__community_review.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_review` | `id uuid PK` · `account_id` → `account(id) ON DELETE CASCADE` · `place_id` → `place(id) ON DELETE CASCADE` · `stars smallint NOT NULL` · `content varchar(1000)` · `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (account_id, place_id)` · `CHECK (stars BETWEEN 1 AND 5)` · index `(place_id, created_at DESC)` |
- Không lấy `review` của `social-clean` (`rating numeric(38,2)`, không FK `place`).
- Không ghi vào `place`; `Place.rating` giữ nguyên.
- Seeder chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- Mỗi người một đánh giá mỗi nơi.
- Log chỉ id; không log `content`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Nơi không có, ngừng dùng |
| `COMMUNITY_REVIEW_NOT_FOUND` | 404 | Bạn chưa đánh giá địa điểm này. | You have not reviewed this place. | `DELETE` khi chưa có |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- NFR-BE-18.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chấm 4 sao một nơi chưa đánh giá THE SYSTEM SHALL tạo đánh giá và trả `201` có `stars = 4`.
- [ ] WHEN người dùng gửi lại đánh giá cho cùng nơi THE SYSTEM SHALL thay đánh giá cũ, trả `200` và không tạo đánh giá thứ hai.
- [ ] WHEN người dùng xoá đánh giá chưa có THE SYSTEM SHALL trả `404 COMMUNITY_REVIEW_NOT_FOUND`.
- [ ] WHEN người dùng đánh giá THE SYSTEM SHALL không đổi `Place.rating`, `Place.ratingCount`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PlaceReviewWriteIT` | `PUT` `…e0102` `{ stars: 4, content: "Đẹp" }`, rồi `{ stars: 5 }` | `201 stars = 4`; `200 stars = 5`, `content = null`; một dòng |
| TC-02 | Integration `PlaceReviewWriteIT` | `stars` 0; 6; 4.5; thiếu; `content` 1001 ký tự | `422` đúng `fieldErrors` |
| TC-03 | Integration `PlaceReviewWriteIT` | `DELETE` rồi `DELETE` lần hai | `200`; `404 COMMUNITY_REVIEW_NOT_FOUND` |
| TC-04 | Integration `PlaceReviewWriteIT` | Nơi không có | `404 COMMUNITY_PLACE_NOT_FOUND` |
| TC-05 | Integration `PlaceReviewWriteIT` | `GET /places/{id}` (`place-api.md`) trước, sau khi chấm | `rating`, `ratingCount` giữ nguyên |
| TC-06 | Integration `PlaceReviewWriteIT` | Xoá tài khoản đã đánh giá | Không còn dòng `community_review` của tài khoản |
| TC-07 | Integration `PlaceReviewWriteIT` | Hai luồng `PUT` cùng người cùng nơi đồng thời | Một dòng; một `201`, một `200` |
**Map TEST_PLAN:** SP-06

## 11. Giả định & Câu hỏi mở
- Id mock `…e0101`, `…e0102` theo `place-api.md` §5; `main` chưa nạp hai nơi này khi chạy mock: seeder chỉ chèn khi nơi tồn tại, test tự nạp nơi.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V31__community_review.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/PlaceReviewController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReviewRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReviewResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PlaceReviewService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/PlaceReviewRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa
- src/test/java/com/aitravelplanner/community/PlaceReviewWriteIT.java — tạo mới
