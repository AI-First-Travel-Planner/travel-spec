# TASK-056: Bảng tin Khám phá
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (11/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-055 (blocks) — bài đã ẩn · TASK-054 (blocks) — `SharedTripMapper` · TASK-049 (blocks) — người đã ẩn · TASK-047 (blocks) — theo dõi
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `TripDirectory.java` (TASK-054); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-056`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Bảng tin hai tab: Dành cho bạn (mọi chuyến công khai) và Bạn bè (chuyến công khai của người mình theo dõi).

**In-scope:**
- `GET /community/feed` (§2.7).
- `TripDirectory.tripIdsWithDestination` cho lọc điểm đến.

**Out-of-scope:**
- Cá nhân hoá (CQ-CM-02).
- Bài check-in, tab "Nơi đang ở" (v0.2).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-61 · AC-KP-61.2, AC-KP-61.3 · R-12.1 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-53 | v2.0 §3.I |
| NFR | NFR-BE-02, NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.7, §3.7 (`FeedTab`, `FeedItemKind`), §3.8 |  |
| Design (consumer) | RD-60, RD-01 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 11/20 |  |

## 3. Yêu cầu chức năng
- **FR-T056-1 — Tab.** `tab` bắt buộc ∈ `for_you` · `following`. `for_you`: mọi dòng `level = public`. `following`: `public` của người mình theo dõi, bỏ chuyến của mình.
- **FR-T056-2 — Lọc.** Bỏ bài mình đã ẩn, người mình đã ẩn, chặn hai chiều với người đăng.
- **FR-T056-3 — Thứ tự.** `content_updated_at DESC, id DESC` (lần lên `public` hoặc đổi chia sẻ gần nhất; CQ-CM-02 tạm).
- **FR-T056-4 — Điểm đến.** `destinationId` có ⇒ lọc `trip_id = ANY(TripDirectory.tripIdsWithDestination(destinationId))`; điểm đến không có ⇒ rỗng.
- **FR-T056-5 — Item.** `{ kind: "shared_trip", sharedTrip: SharedTripSummary }` dựng theo lô bằng `SharedTripMapper`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-60, RD-01. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** `items = []`; App hiện lời mời theo dõi (tab Bạn bè) hoặc "Chưa có chuyến nào".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/feed` | `tab` ✔ · `destinationId` UUID? · `limit`, `offset` | `200 { items: FeedItem[], pagination }` |


## 5b. Data model & Migration
n/a — đọc bảng TASK-047 → 055.

## 6. Quy tắc nghiệp vụ & Biên
- Một truy vấn trang + một truy vấn đếm + dựng theo lô.
- Lọc điểm đến qua tập id của `trip`: đủ cho quy mô đồ án; lớn hơn thì thêm cột điểm đến (ghi §11).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- p95 ≤ 500 ms trên staging.
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng mở tab `for_you` THE SYSTEM SHALL trả chuyến `public` của mọi người, mới cập nhật chia sẻ trước.
- [ ] WHEN người dùng mở tab `following` THE SYSTEM SHALL chỉ trả chuyến `public` của người mình theo dõi, không có chuyến của mình.
- [ ] WHEN người dùng đã ẩn một bài hoặc một người THE SYSTEM SHALL bỏ bài, người đó khỏi bảng tin của người dùng.
- [ ] WHEN người đăng và người xem chặn nhau THE SYSTEM SHALL bỏ bài khỏi bảng tin của cả hai.
- [ ] WHEN `tab` thiếu hoặc sai THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityFeedIT` | Chuyến `public` A, C, D, `link` E; B theo dõi C | `for_you` của B: A, C, D; `following`: C |
| TC-02 | Integration `CommunityFeedIT` | B ẩn bài D, ẩn người A | `for_you` của B: C |
| TC-03 | Integration `CommunityFeedIT` | A chặn B | Hai người không thấy bài của nhau |
| TC-04 | Integration `CommunityFeedIT` | C đổi `caption` chuyến cũ nhất | Chuyến C lên đầu `for_you` |
| TC-05 | Integration `CommunityFeedIT` | `destinationId` Đà Lạt; điểm đến không có | Chỉ chuyến Đà Lạt; rỗng |
| TC-06 | Integration `CommunityFeedIT` | `tab` thiếu; `tab = x`; `limit = 51` | `422` |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- CQ-CM-02 thứ tự tab Dành cho bạn: tạm theo lần đổi chia sẻ.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/trip/application/TripDirectory.java — sửa (`tripIdsWithDestination`)
- src/main/java/com/aitravelplanner/community/api/CommunityFeedController.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/FeedTab.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityFeedService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityFeedRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityFeedIT.java — tạo mới
