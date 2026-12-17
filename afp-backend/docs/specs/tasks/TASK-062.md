# TASK-062: Lưu chuyến được chia sẻ
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (17/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-061 (blocks) — `SavedItemResponse` · TASK-054 (blocks) — `SharedTripAccess`, `SharedTripMapper`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-064) · `SharedTripMapper.java` (TASK-054, TASK-057, TASK-059, TASK-060) · `SavedTripRepository.java` (TASK-063); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-062`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Lưu, bỏ lưu chuyến được chia sẻ; điền số lượt lưu vào bài.

**In-scope:**
- `PUT`, `DELETE /community/me/saved/shared-trips/{sharedTripId}` (§2.10).
- Bảng `community_saved_trip`; `saveCount`, `isSaved` trong `SharedTripMapper`.

**Out-of-scope:**
- Danh sách đã lưu: TASK-063.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-59 (lưu chuyến) · AC-KP-59.3 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-56 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2 (quyền), §2.10 (saved shared-trips: PUT và DELETE kiểm quyền), §3.9 |  |
| Design (consumer) | RD-10 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 17/20 |  |

## 3. Yêu cầu chức năng
- **FR-T062-1 — Lưu.** `PUT`: `SharedTripAccess`, không ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`; của mình ⇒ `422 COMMUNITY_SAVE_OWN_TRIP`. `ON CONFLICT DO NOTHING`. `200 SavedItem`.
- **FR-T062-2 — Bỏ lưu.** `DELETE`: cùng kiểm quyền như `PUT` (contract §2.10); không quyền ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`. Có quyền ⇒ xoá dòng, `200 { isSaved: false }`.
- **FR-T062-3 — Số đếm.** `SharedTripMapper` điền `saveCount`, `isSaved` theo lô.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-10. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | — | `200 SavedItem` |
| `DELETE /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | — | `200 { isSaved: false }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V30__community_saved_trip.sql`.

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_saved_trip` | `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `saved_at timestamptz NOT NULL` | `PK (account_id, shared_trip_id)` · index `(account_id, saved_at DESC)` |
- Không lấy `saved_itinerary` của `social-clean` (lưu theo `itinerary_id`).

## 6. Quy tắc nghiệp vụ & Biên
- Mất quyền ⇒ dòng lưu giữ trong bảng, không hiện (TASK-063), quay lại khi có quyền; bỏ lưu khi mất quyền trả `404` theo contract.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không xem được (PUT và DELETE) |
| `COMMUNITY_SAVE_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | Chuyến của mình |

## 8. NFR liên quan
- NFR-BE-17, NFR-BE-18.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng lưu chuyến của mình THE SYSTEM SHALL trả `422 COMMUNITY_SAVE_OWN_TRIP`.
- [ ] WHEN người dùng lưu hoặc bỏ lưu chuyến không còn xem được THE SYSTEM SHALL trả `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`.
- [ ] WHEN hai người lưu một chuyến THE SYSTEM SHALL trả `saveCount = 2` khi xem chuyến.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SavedTripIT` | Lưu hai lần; bỏ lưu | Một dòng; `isSaved = false` |
| TC-02 | Integration `SavedTripIT` | Lưu chuyến của mình; chuyến `link` chưa mở link | `422 COMMUNITY_SAVE_OWN_TRIP`; `404` |
| TC-03 | Integration `SavedTripIT` | B lưu chuyến của A; A chặn B; B `DELETE` | `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`; dòng lưu còn |
| TC-04 | Integration `SavedTripIT` | `GET /shared-trips/{id}` sau 2 người lưu | `saveCount = 2`, `isSaved` đúng |
| TC-05 | Integration `SavedTripIT` | Xoá tài khoản B đã lưu chuyến | `saveCount` giảm 1; không còn dòng lưu của B |
| TC-06 | Integration `SavedTripIT` | A xoá chuyến B đã lưu | Không còn dòng lưu |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V30__community_saved_trip.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/SavedTripController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SavedTripService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SavedTripRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa
- src/test/java/com/aitravelplanner/community/SavedTripIT.java — tạo mới
