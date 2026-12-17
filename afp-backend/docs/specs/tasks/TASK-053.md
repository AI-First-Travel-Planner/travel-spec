# TASK-053: Danh sách chuyến đang chia sẻ của mình
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~2h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (8/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-052 (blocks) — `community_shared_trip`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `SharedTripRepository.java` (TASK-052, TASK-054) · `TripShareService.java` (TASK-052) · `TripShareController.java` (TASK-052); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-053`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Liệt kê chuyến của mình đang ở `link` hoặc `public`, để App gắn nhãn mức xem và nhắc "Chuyến này đang chia sẻ, người xem sẽ thấy thay đổi" khi sửa lịch.

**In-scope:**
- `GET /community/me/shares` (§2.5).

**Out-of-scope:**
- Lời nhắc khi sửa lịch: App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-CD-48 · RD-36, RD-63 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-51 | v2.0 §3.I |
| NFR | NFR-BE-02 |  |
| Contract | `community-api.md` v0.1.1 §2.5 (me/shares) |  |
| Design (consumer) | RD-36, RD-63 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 8/20 |  |

## 3. Yêu cầu chức năng
- **FR-T053-1 — Danh sách.** `{ tripId, sharedTripId, level }` các dòng có `owner_id` = người gọi và `level ≠ private`, `updated_at DESC`, + `pagination`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-36, RD-63. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** `items = []`; App không gắn nhãn.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/me/shares` | `limit`, `offset` | `200 { items: { tripId, sharedTripId, level }[], pagination }` |


## 5b. Data model & Migration
n/a — đọc `community_shared_trip` (index `(owner_id, updated_at DESC)` có ở TASK-052).

## 6. Quy tắc nghiệp vụ & Biên
- Chỉ trả chuyến của người gọi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- p95 ≤ 300 ms.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng có chuyến `private`, `link`, `public` THE SYSTEM SHALL chỉ trả hai chuyến `link`, `public`, mới cập nhật trước.
- [ ] WHEN người dùng chưa chia sẻ chuyến nào THE SYSTEM SHALL trả danh sách rỗng.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `MySharesIT` | Ba chuyến `private`, `link`, `public` | Hai dòng, mới cập nhật trước |
| TC-02 | Integration `MySharesIT` | Chuyến của người khác đang `public` | Không có trong danh sách |
| TC-03 | Integration `MySharesIT` | Chưa chia sẻ; `limit = 0` | `items = []`; `422` |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- Không có.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/community/api/TripShareController.java — sửa
- src/main/java/com/aitravelplanner/community/application/TripShareService.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — sửa
- src/test/java/com/aitravelplanner/community/MySharesIT.java — tạo mới
