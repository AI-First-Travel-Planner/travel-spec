# TASK-065: Xem đánh giá, điểm chung, chuyến có ghé nơi này
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (20/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-064 (blocks) — `community_review` · TASK-054 (blocks) — `SharedTripAccess`, `SharedTripMapper` · TASK-055 (blocks) — bài đã ẩn · TASK-049 (blocks) — người đã ẩn · TASK-048 (blocks) — chặn
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `PlaceReviewRepository.java` (TASK-064) · `PlaceReviewController.java` (TASK-064); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-065`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Xem đánh giá của người dùng app, điểm trung bình, và chuyến công khai có ghé nơi này (RD-06 "Có trong lịch trình của ai").

**In-scope:**
- `GET /community/places/{placeId}/reviews` · `GET …/review-summary` · `GET /community/places/{placeId}/shared-trips` (§2.11).
- `ItineraryPlaceUsage.tripIdsWithPlace(placeId)` (module `itinerary`).

**Out-of-scope:**
- Gộp điểm cộng đồng vào `Place.rating` hay xếp hạng phương án.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-60 · AC-KP-60.1, AC-KP-60.2, AC-KP-60.3 · R-12.1 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-57 | v2.0 §3.I |
| NFR | NFR-BE-02, NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.11 (reviews, review-summary, shared-trips), §3.5, §3.10, §3.11 |  |
| Design (consumer) | RD-06 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 20/20 |  |

## 3. Yêu cầu chức năng
- **FR-T065-1 — Nơi.** Như TASK-064: không có, ngừng dùng ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`.
- **FR-T065-2 — Danh sách đánh giá.** `Review` mới trước (`created_at DESC, id DESC`), `author` qua `CommunityAccess.summaries`, `isMine`; bỏ tác giả chặn hai chiều với người gọi.
- **FR-T065-3 — Điểm chung.** `count` = số đánh giá (cùng bộ lọc chặn); `averageStars` = trung bình làm tròn 1 chữ số `HALF_UP`, `null` khi `count = 0`; `myReview` hoặc `null`.
- **FR-T065-4 — Chuyến có ghé nơi.** `SharedTripSummary` của chuyến `public` có hoạt động ở nơi này trong lịch **hiện tại** (`ItineraryPlaceUsage.tripIdsWithPlace`), `content_updated_at DESC`; chuyến của người gọi chỉ khi `public`; bỏ chặn hai chiều, người đã ẩn, bài đã ẩn.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-06. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** chưa ai chấm ⇒ `count = 0`, `averageStars = null`, App ghi "Đánh giá: chưa xác định" (AC-KP-60.1); danh sách rỗng ⇒ `items = []`.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/places/{placeId}/reviews` | `limit`, `offset` | `200 { items: Review[], pagination }` |
| `GET /api/app/v1/community/places/{placeId}/review-summary` | — | `200 ReviewSummary` |
| `GET /api/app/v1/community/places/{placeId}/shared-trips` | `limit`, `offset` | `200 { items: SharedTripSummary[], pagination }` |


`ReviewSummary` (§3.11): `placeId` · `count` · `averageStars: number?` · `myReview: Review?`.

## 5b. Data model & Migration
n/a — đọc `community_review`, `community_shared_trip`; `itinerary` thêm hàm đọc, không đổi bảng.

## 6. Quy tắc nghiệp vụ & Biên
- Điểm chung tính bằng `COUNT`, `AVG` khi đọc.
- Điểm chung lọc theo chặn của người xem, nên hai người có thể thấy số khác nhau (R-12.1).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Nơi không có, ngừng dùng |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- p95 `review-summary` ≤ 200 ms.
- NFR-BE-17.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN nơi chưa có đánh giá THE SYSTEM SHALL trả `count = 0` và `averageStars = null`.
- [ ] WHEN người dùng xoá đánh giá THE SYSTEM SHALL tính lại `count`, `averageStars` ở lần đọc kế tiếp.
- [ ] WHEN tác giả đánh giá và người xem chặn nhau THE SYSTEM SHALL bỏ đánh giá đó khỏi danh sách và điểm chung của người xem.
- [ ] WHEN một chuyến `public` có hoạt động ở nơi này THE SYSTEM SHALL liệt kê chuyến đó; WHEN chuyến về `private` hoặc bỏ nơi đó khỏi lịch THE SYSTEM SHALL bỏ khỏi danh sách.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PlaceReviewReadIT` | `review-summary` `…e0101` (4, 5, 3 sao); `…e0102` | `count = 3`, `averageStars = 4.0`; `count = 0`, `null` |
| TC-02 | Integration `PlaceReviewReadIT` | Người gọi chấm 2 sao `…e0101` rồi xoá | `count = 4`, `3.5`; sau xoá `3`, `4.0` |
| TC-03 | Integration `PlaceReviewReadIT` | Tác giả một đánh giá chặn người gọi | `reviews`, `count` của người gọi bỏ đánh giá đó |
| TC-04 | Integration `PlaceReviewReadIT` | Nơi không có | `404` cả ba endpoint |
| TC-05 | Integration `PlaceSharedTripsIT` | Chuyến `public` A có X; `link` B có X; `public` C không có X | Chỉ chuyến A |
| TC-06 | Integration `PlaceSharedTripsIT` | A sửa tay bỏ X; A về `private`; người xem ẩn bài A | Danh sách không còn chuyến A |
**Map TEST_PLAN:** SP-06

## 11. Giả định & Câu hỏi mở
- Điểm chung lọc theo chặn của người xem: suy luận từ R-12.1, contract không nói riêng.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryPlaceUsage.java — sửa (`tripIdsWithPlace`)
- src/main/java/com/aitravelplanner/community/api/PlaceReviewController.java — sửa
- src/main/java/com/aitravelplanner/community/api/dto/ReviewSummaryResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PlaceReviewQueryService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PlaceSharedTripService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/PlaceReviewRepository.java — sửa
- src/test/java/com/aitravelplanner/community/PlaceReviewReadIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/PlaceSharedTripsIT.java — tạo mới
