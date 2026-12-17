# TASK-061: Lưu địa điểm
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (16/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-046 (blocks) — gói `community` · `place-api.md` §3.1
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-062, TASK-064) · `SavedPlaceRepository.java` (TASK-063); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-061`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Lưu địa điểm kèm ghi chú, bỏ lưu.

**In-scope:**
- `PUT`, `DELETE /community/me/saved/places/{placeId}` (§2.10).
- Bảng `community_saved_place`; `PlaceService.activePlace(UUID)`.

**Out-of-scope:**
- Danh sách đã lưu: TASK-063.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-59 (lưu địa điểm) · FR-ATP-63 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-56 | v2.0 §3.I |
| NFR | NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.10 (saved places), §3.9, §4 · `place-api.md` §3.1 |  |
| Design (consumer) | RD-06 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 16/20 |  |

## 3. Yêu cầu chức năng
- **FR-T061-1 — Lưu.** `PUT { note }`: nơi đang dùng (`PlaceService.activePlace`), không ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`. `note` cắt khoảng trắng, ≤ 200, rỗng hoặc vắng ⇒ `null`. Chưa lưu ⇒ tạo; đã lưu ⇒ thay ghi chú, giữ `savedAt`. `200 SavedItem` (`kind = place`, `place`, `sharedTrip = null`).
- **FR-T061-2 — Bỏ lưu.** `DELETE` ⇒ `200 { isSaved: false }`, kể cả khi chưa lưu; nơi không có ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`.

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
| `PUT /api/app/v1/community/me/saved/places/{placeId}` | `note` string? ≤200 | `200 SavedItem` |
| `DELETE /api/app/v1/community/me/saved/places/{placeId}` | — | `200 { isSaved: false }` |


`SavedItem` (§3.9): `{ kind, savedAt, note?, place: Place?, sharedTrip: SharedTripSummary? }`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V29__community_saved_place.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_saved_place` | `account_id` → `account(id) ON DELETE CASCADE` · `place_id` → `place(id) ON DELETE CASCADE` · `note varchar(200)` · `saved_at timestamptz NOT NULL` | `PK (account_id, place_id)` · index `(account_id, saved_at DESC)` |

## 6. Quy tắc nghiệp vụ & Biên
- `INSERT … ON CONFLICT DO UPDATE SET note`.
- Log chỉ id; không log `note`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Nơi không có, ngừng dùng |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- NFR-BE-18.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng lưu lại địa điểm đã lưu với ghi chú mới THE SYSTEM SHALL thay ghi chú, giữ `savedAt` và không tạo dòng thứ hai.
- [ ] WHEN người dùng lưu địa điểm không có hoặc ngừng dùng THE SYSTEM SHALL trả `404 COMMUNITY_PLACE_NOT_FOUND`.
- [ ] WHEN người dùng bỏ lưu địa điểm chưa lưu THE SYSTEM SHALL trả `200` với `isSaved = false`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SavedPlaceIT` | Lưu `note = "Đi buổi sáng"`, PUT lại `note = "Chiều"` | `note = "Chiều"`, một dòng, `savedAt` giữ |
| TC-02 | Integration `SavedPlaceIT` | Nơi không có; `note` 201 ký tự | `404`; `422` |
| TC-03 | Integration `SavedPlaceIT` | Xoá tài khoản đã lưu nơi | Không còn dòng `community_saved_place` của tài khoản |
| TC-04 | Integration `SavedPlaceIT` | `DELETE` hai lần | `isSaved = false` cả hai |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V29__community_saved_place.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/place/application/PlaceService.java — sửa (`activePlace`)
- src/main/java/com/aitravelplanner/community/api/SavedPlaceController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SavedItemResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SavedPlaceService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SavedPlaceRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/SavedPlaceIT.java — tạo mới
