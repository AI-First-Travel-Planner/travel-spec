# TASK-052: Đã lưu — địa điểm và chuyến được chia sẻ
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (7/8) — xem danh sách ở TASK-047
**Dependencies**: TASK-048 (blocks) — `SharedTripAccess`, `SharedTripMapper` · `community-api.md` v0.1 (đã merge) · `place-api.md` §3.1 (kiểu `Place`)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (`ApiPaths.java`, `ErrorCode.java`, `SharedTripMapper.java`); TASK-053 dùng `PlaceService.activePlace` của phiếu này

> Viết 17/12/2026, tách từ bản đầu của TASK-047 theo yêu cầu của Bình.

## 1. Mục đích & Phạm vi
Người dùng lưu địa điểm kèm ghi chú và lưu chuyến được chia sẻ, xem lại danh sách đã lưu.

**In-scope** (`community-api.md` v0.1 §2.10, §3.9):
- `PUT`, `DELETE /community/me/saved/places/{placeId}` · `PUT`, `DELETE /community/me/saved/shared-trips/{sharedTripId}` · `GET /community/me/saved`.
- `PlaceService.activePlace(UUID)` (module `place`).
- Điền `saveCount`, `isSaved` trong `SharedTripMapper`.

**Out-of-scope:** lưu bài check-in (v0.2).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-59 · AC-KP-59.3 · RD-06, RD-36 | |
| BRD | FR-ATP-63 (lưu lịch, lưu địa điểm là hai thao tác) | CR-007 §2 |
| Contract | `community-api.md` v0.1 §2 (quyền), §2.10, §3.4 (`saveCount`, `isSaved`), §3.7 (`SavedKind`), §3.9, §3.13, §4 · `place-api.md` §3.1 | |
| Design (consumer) | RD-06 (nút Lưu địa điểm), RD-10 (Lưu chuyến), RD-36 (tab Đã lưu) | |
| Chain | CH-046-community 7/8 | |

## 3. Yêu cầu chức năng
- **FR-T052-1 — Lưu địa điểm.** `PUT …/places/{placeId}` `{ note }`: nơi phải đang dùng (`PlaceService.activePlace`), không ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`. `note` cắt khoảng trắng, ≤ 200, rỗng hoặc vắng ⇒ `null`. Chưa lưu ⇒ tạo; đã lưu ⇒ thay ghi chú, giữ `savedAt`. `200 SavedItem`. `DELETE` ⇒ `200 { isSaved: false }`, kể cả khi chưa lưu.
- **FR-T052-2 — Lưu chuyến.** `PUT …/shared-trips/{id}`: theo `SharedTripAccess`, không ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`; của mình ⇒ `422 COMMUNITY_SAVE_OWN_TRIP`. Lặp lại không thêm dòng. `200 SavedItem`. `DELETE` ⇒ `200 { isSaved: false }` (không kiểm quyền, để bỏ lưu được cả khi đã mất quyền).
- **FR-T052-3 — Danh sách.** `GET /me/saved?kind=` bắt buộc (`place` · `shared_trip`). Lưu gần nhất trước. `place`: bỏ nơi ngừng dùng; `place` theo `place-api.md` §3.1. `shared_trip`: chỉ chuyến người gọi còn xem được (về riêng tư, đổi link, bị chặn ⇒ không hiện, dòng vẫn giữ, có lại khi có quyền). `SavedItem` = `{ kind, savedAt, note, place, sharedTrip }` (`note` chỉ với `place`).
- **FR-T052-4 — Số đếm.** `SharedTripMapper` điền `saveCount`, `isSaved` theo lô.

## 4. Giao diện & Trạng thái
App RD-36 tab Đã lưu (hai nhóm), RD-06, RD-10 nút Lưu. Rỗng ⇒ `items = []`.

## 5. Giao diện tích hợp & Dữ liệu
| Endpoint | Request | Response |
|---|---|---|
| `PUT`·`DELETE /api/app/v1/community/me/saved/places/{placeId}` | PUT `note` string? ≤200 | PUT `200 SavedItem` · DELETE `200 { isSaved: false }` |
| `PUT`·`DELETE /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | — | PUT `200 SavedItem` · DELETE `200 { isSaved: false }` |
| `GET /api/app/v1/community/me/saved` | `kind` ✔ · `limit` 1–50 · `offset` ≥0 | `200 { items: SavedItem[], pagination }` |

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V24__community_saved.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_saved_place` | `account_id` → `account(id) ON DELETE CASCADE` · `place_id` → `place(id) ON DELETE CASCADE` · `note varchar(200)` · `saved_at timestamptz NOT NULL` | `PK (account_id, place_id)` · index `(account_id, saved_at DESC)` |
| `community_saved_trip` | `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `saved_at timestamptz NOT NULL` | `PK (account_id, shared_trip_id)` · index `(account_id, saved_at DESC)` |

- Không lấy `saved_itinerary` của nhánh `social-clean` (lưu theo `itinerary_id`, không qua chia sẻ).

## 6. Quy tắc nghiệp vụ & Biên
- `PUT` tự idempotent; hai `PUT` song song: `INSERT … ON CONFLICT DO UPDATE` (nơi) / `DO NOTHING` (chuyến).
- Log chỉ id; không log `note`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Nơi không có, ngừng dùng |
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không xem được |
| `COMMUNITY_SAVE_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | `kind`, `note`, phân trang |

## 8. NFR liên quan
- `GET /me/saved` một truy vấn trang + dựng theo lô.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng lưu lại một địa điểm đã lưu với ghi chú mới THE SYSTEM SHALL thay ghi chú và không tạo dòng thứ hai.
- [ ] WHEN người dùng lưu chuyến của mình THE SYSTEM SHALL trả `422 COMMUNITY_SAVE_OWN_TRIP`.
- [ ] WHEN chuyến đã lưu về riêng tư, đổi link hoặc người đăng chặn người dùng THE SYSTEM SHALL không hiện chuyến đó trong danh sách đã lưu.
- [ ] WHEN chuyến quay lại mức người dùng xem được THE SYSTEM SHALL hiện lại chuyến đó.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SavedItemIT` | Lưu nơi `note = "Đi buổi sáng"`, PUT lại `note = "Chiều"` | `200`, `note = "Chiều"`, một dòng, `savedAt` không đổi |
| TC-02 | Integration `SavedItemIT` | Lưu nơi không có; `note` 201 ký tự | `404 COMMUNITY_PLACE_NOT_FOUND`; `422` |
| TC-03 | Integration `SavedItemIT` | Lưu chuyến của mình; chuyến `link` chưa mở link | `422 COMMUNITY_SAVE_OWN_TRIP`; `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` |
| TC-04 | Integration `SavedItemIT` | B lưu chuyến `public` của A; A về `private`; B `GET ?kind=shared_trip`; A về `public` | rỗng; có lại |
| TC-05 | Integration `SavedItemIT` | B lưu chuyến của A; A chặn B | Danh sách của B rỗng; B `DELETE` vẫn `200` |
| TC-06 | Integration `SavedItemIT` | `kind` thiếu; `kind = x` | `422 COMMON_VALIDATION_FAILED` |
| TC-07 | Integration `SavedItemIT` | `GET /shared-trips/{id}` sau 2 người lưu | `saveCount = 2`, `isSaved` đúng |
| TC-08 | Integration `SavedItemIT` | A xoá chuyến B đã lưu | Không còn dòng lưu |

## 11. Giả định & Câu hỏi mở
- `DELETE` lưu chuyến không kiểm quyền để người mất quyền vẫn dọn được danh sách: suy luận, contract không nói.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V24__community_saved.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/place/application/PlaceService.java — sửa (`activePlace`)
- src/main/java/com/aitravelplanner/community/api/SavedItemController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SavedItemResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SavedItemService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa (`saveCount`, `isSaved`)
- src/main/java/com/aitravelplanner/community/persistence/SavedItemRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/SavedItemIT.java — tạo mới
