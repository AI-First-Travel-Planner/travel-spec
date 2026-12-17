# TASK-063: Danh sách đã lưu
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (18/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-061, TASK-062 (blocks) — bảng lưu nơi, lưu chuyến
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `SavedTripRepository.java` (TASK-062) · `SavedPlaceRepository.java` (TASK-061); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-063`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Xem danh sách địa điểm hoặc chuyến đã lưu; mục không còn xem được không hiện.

**In-scope:**
- `GET /community/me/saved` (§2.10).

**Out-of-scope:**
- Lưu bài check-in (v0.2).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-59 · AC-KP-59.3 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-56 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.10 (me/saved), §3.7 (`SavedKind`), §3.9 |  |
| Design (consumer) | RD-36 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 18/20 |  |

## 3. Yêu cầu chức năng
- **FR-T063-1 — Danh sách.** `kind` bắt buộc ∈ `place` · `shared_trip`. Lưu gần nhất trước, + `pagination`.
- **FR-T063-2 — Lọc.** `place`: bỏ nơi ngừng dùng; `place` theo `place-api.md` §3.1. `shared_trip`: chỉ chuyến người gọi còn xem được (`SharedTripAccess.visibleSql`); về riêng tư, đổi link, bị chặn ⇒ không hiện, dòng vẫn giữ.
- **FR-T063-3 — Item.** `SavedItem`: `note` chỉ với `place`; `sharedTrip` dựng bằng `SharedTripMapper`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-36. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** `items = []`; App hiện "Chưa lưu gì".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/me/saved` | `kind` ✔ · `limit`, `offset` | `200 { items: SavedItem[], pagination }` |


## 5b. Data model & Migration
n/a — đọc bảng TASK-061, TASK-062.

## 6. Quy tắc nghiệp vụ & Biên
- `pagination.total` đếm sau khi lọc.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chuyến đã lưu về riêng tư, đổi link hoặc người đăng chặn người dùng THE SYSTEM SHALL không hiện chuyến đó trong danh sách.
- [ ] WHEN chuyến quay lại mức người dùng xem được THE SYSTEM SHALL hiện lại chuyến đó.
- [ ] WHEN `kind` thiếu hoặc sai THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SavedListIT` | B lưu chuyến `public` của A; A về `private`; A về `public` | Rỗng; có lại |
| TC-02 | Integration `SavedListIT` | B lưu 3 nơi, một nơi ngừng dùng | Hai nơi, lưu gần nhất trước, có `note` |
| TC-03 | Integration `SavedListIT` | `kind` thiếu; `kind = x` | `422` |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/community/api/SavedListController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SavedListService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SavedPlaceRepository.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/SavedTripRepository.java — sửa
- src/test/java/com/aitravelplanner/community/SavedListIT.java — tạo mới
