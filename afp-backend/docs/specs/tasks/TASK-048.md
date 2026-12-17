# TASK-048: Chấm sao, đánh giá địa điểm
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (3/3) — 1/3 TASK-046 hồ sơ, theo dõi, chặn, báo cáo · 2/3 TASK-047 chia sẻ chuyến, bảng tin, tương tác, chép, đã lưu
**Dependencies**: TASK-046 (blocks) — `CommunityAccess`, `ProfileSummary`, lọc chặn · TASK-047 (blocks) — `PlaceService.activePlace`, `SharedTripAccess`, `SharedTripSummary` cho §2.11 `shared-trips` · `community-api.md` v0.1 (đã merge, CASC-E-023)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain; cuối chain, sửa `ApiPaths.java`, `ErrorCode.java`, `CommunityMockSeeder.java` như TASK-046, TASK-047

> Viết 17/12/2026 theo CR-007 §5 và `community-api.md` v0.1. Vượt trần 3 endpoint của skill task-write (5 endpoint): Bình yêu cầu gom chấm sao địa điểm vào một phiếu.

## 1. Mục đích & Phạm vi
Cho người dùng chấm 1–5 sao và viết đánh giá cho địa điểm, xem đánh giá và điểm trung bình của người dùng app, xem chuyến công khai có ghé nơi đó. Điểm cộng đồng tách khỏi `Place.rating` (CR-007 §5 điểm 5).

**In-scope** (`community-api.md` v0.1 §2.11, §3.10, §3.11):
- `GET /community/places/{placeId}/reviews` · `GET /community/places/{placeId}/review-summary`.
- `PUT`, `DELETE /community/places/{placeId}/reviews/me`.
- `GET /community/places/{placeId}/shared-trips`.
- Mock §5: địa điểm `…0000000e0101` có 3 đánh giá cộng đồng; `…e0102` chưa có.

**Out-of-scope:**
- Báo cáo đánh giá (`ReportTargetType` v0.1 không có `review`).
- Gộp điểm cộng đồng vào `Place.rating`, `ratingCount`, xếp hạng phương án (không đổi `place-api.md`, không đổi `planner`).
- Ảnh trong đánh giá (v0.2).
- Chi phí trong đánh giá (CR-007 §2 FR-ATP-62 cũ): RD PRD v0.7 FR-KP-60 không có; không làm.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-60 · AC-KP-60.1, AC-KP-60.2, AC-KP-60.3 · R-12.1 | |
| BRD | FR-ATP-62 · AC-ATP-60 · FL-25 | Chỉ đối chiếu; ca "4 sao" giữ ở TC-01 |
| CR | CR-007 §5 điểm 5, 6 | Điểm tách riêng; xoá tài khoản xoá đánh giá |
| Contract | `community-api.md` v0.1 §2 (quy tắc xem chung), §2.11, §3.5, §3.10, §3.11, §3.13, §4, §5 · `place-api.md` §3.1 (`Place.rating` không đổi) | |
| Design (consumer) | RD-06 (chi tiết địa điểm: "Đánh giá", "Có trong lịch trình của ai") | |
| Chain | TASK-046, TASK-047 nền | |

## 3. Yêu cầu chức năng
- **FR-T048-1 — Nơi phải đang dùng.** Mọi endpoint của phiếu kiểm `placeId` qua `PlaceService.activePlace`; không có hoặc ngừng dùng ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`. `placeId` không phải UUID ⇒ `404` như không có.
- **FR-T048-2 — Viết, sửa đánh giá.** `PUT /reviews/me` `{ stars, content }`: `stars` số nguyên 1–5 (thiếu, số thực, ngoài khoảng ⇒ `422 COMMON_VALIDATION_FAILED`, `fieldErrors.stars`); `content` cắt khoảng trắng hai đầu, ≤ 1000, rỗng hoặc vắng ⇒ `null`. Chưa có ⇒ tạo, `201 Review`; có rồi ⇒ thay `stars`, `content`, `updatedAt`, `200 Review`. Mỗi người một đánh giá mỗi nơi.
- **FR-T048-3 — Xoá đánh giá.** `DELETE /reviews/me` ⇒ `200 { deletedAt }`; chưa có ⇒ `404 COMMUNITY_REVIEW_NOT_FOUND`. Điểm chung tính lại ở lần đọc kế tiếp (AC-KP-60.2).
- **FR-T048-4 — Xem đánh giá.** `GET /reviews`: `Review` mới trước (`created_at DESC, id DESC`), `author` qua `CommunityAccess.summaries`, `isMine`; lọc tác giả có chặn hai chiều với người gọi (R-12.1). `GET /review-summary`: `count` = số đánh giá của nơi (cùng bộ lọc chặn), `averageStars` = trung bình làm tròn 1 chữ số (`HALF_UP`), `null` khi `count = 0`; `myReview` của người gọi hoặc `null`.
- **FR-T048-5 — Có trong lịch trình của ai.** `GET /places/{placeId}/shared-trips`: `SharedTripSummary` của chuyến `public` có ít nhất một hoạt động ở nơi này trong lịch **hiện tại**, mới cập nhật trước; chuyến của người gọi chỉ khi đã `public`; lọc chặn hai chiều, người đã ẩn, bài đã ẩn như bảng tin. Tập chuyến có nơi lấy qua `ItineraryPlaceUsage` của module `itinerary` (đọc `trip_id` theo `place_id`), rồi lọc bằng `SharedTripAccess`, dựng bằng mapper của TASK-047.
- **FR-T048-6 — Đường dẫn, lỗi, mock.** Hằng đường dẫn trong `ApiPaths`; `COMMUNITY_REVIEW_NOT_FOUND` thêm vào `ErrorCode`. Seed mock 3 đánh giá cho `…e0101` (4, 5, 3 sao ⇒ `averageStars = 4.0`).

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App RD-06: `averageStars = null` ⇒ "Đánh giá: chưa xác định" (AC-KP-60.1); điểm cộng đồng hiện riêng với điểm nguồn (`Place.rating`). Danh sách rỗng ⇒ `items = []`.

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1; Bearer, chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; danh sách `limit` 1–50 (mặc định 20), `offset` ≥ 0.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/places/{placeId}/reviews` | `limit`, `offset` | `200 { items: Review[], pagination }` |
| `GET /api/app/v1/community/places/{placeId}/review-summary` | — | `200 ReviewSummary` |
| `PUT /api/app/v1/community/places/{placeId}/reviews/me` | `stars` int ✔ 1–5 · `content` string? ≤1000 | `201`/`200 Review` |
| `DELETE /api/app/v1/community/places/{placeId}/reviews/me` | — | `200 { deletedAt }` |
| `GET /api/app/v1/community/places/{placeId}/shared-trips` | `limit`, `offset` | `200 { items: SharedTripSummary[], pagination }` |

- `Review` (§3.10): `id` · `placeId` · `author: ProfileSummary` · `stars` · `content?` · `isMine` · `createdAt` · `updatedAt`.
- `ReviewSummary` (§3.11): `placeId` · `count` · `averageStars: number?` · `myReview: Review?`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V22__community_review.sql` (đánh tiếp sau TASK-047).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_review` | `id uuid PK` · `account_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `place_id uuid NOT NULL` → `place(id) ON DELETE CASCADE` · `stars smallint NOT NULL` · `content varchar(1000)` · `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (account_id, place_id)` · `CHECK (stars BETWEEN 1 AND 5)` · index `(place_id, created_at DESC)` |

- Không lấy bảng `review` của nhánh `social-clean` (`rating numeric(38,2)`, `timestamp` không múi giờ, không FK `place`).
- Không cột đếm, không cột trung bình: tính bằng `COUNT`, `AVG` khi đọc (đúng sau khi xoá tài khoản, §3.13).
- `ItineraryPlaceUsage` (module `itinerary`, đã có) thêm hàm đọc `tripIdsWithPlace(placeId)` nếu chưa có.

## 6. Quy tắc nghiệp vụ & Biên
- Hai `PUT` song song cùng người cùng nơi: `INSERT … ON CONFLICT (account_id, place_id) DO UPDATE … RETURNING (xmax = 0)` để biết tạo mới (`201`) hay thay (`200`) trong một câu.
- `PUT` tự idempotent (contract): gửi lại cùng body ⇒ cùng nội dung, `200`.
- Điểm cộng đồng không ghi vào `place`, không ảnh hưởng xếp hạng phương án.
- Log chỉ id; không log `content`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Nơi không có, ngừng dùng |
| `COMMUNITY_REVIEW_NOT_FOUND` | 404 | Bạn chưa đánh giá địa điểm này. | You have not reviewed this place. | `DELETE` khi chưa có |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | `stars`, `content`, phân trang |

## 8. NFR liên quan
- p95 `review-summary` ≤ 200 ms (một truy vấn `COUNT`, `AVG` có index `place_id`).
- Không thêm thư viện; không gửi dữ liệu ra ngoài.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chấm 4 sao một nơi chưa đánh giá THE SYSTEM SHALL tạo đánh giá và trả `201` có `stars = 4`.
- [ ] WHEN người dùng gửi lại đánh giá cho cùng nơi THE SYSTEM SHALL thay đánh giá cũ, trả `200` và không tạo đánh giá thứ hai.
- [ ] WHEN nơi chưa có đánh giá nào THE SYSTEM SHALL trả `count = 0` và `averageStars = null`.
- [ ] WHEN người dùng xoá đánh giá THE SYSTEM SHALL tính lại `count`, `averageStars` ở lần đọc kế tiếp.
- [ ] WHEN tác giả đánh giá và người xem chặn nhau THE SYSTEM SHALL bỏ đánh giá đó khỏi danh sách và điểm chung của người xem.
- [ ] WHEN người dùng đánh giá THE SYSTEM SHALL không đổi `Place.rating`, `Place.ratingCount`.
- [ ] WHEN một chuyến `public` có hoạt động ở nơi này THE SYSTEM SHALL liệt kê chuyến đó ở `shared-trips`; WHEN chuyến về `private` hoặc bỏ nơi đó khỏi lịch THE SYSTEM SHALL bỏ khỏi danh sách.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PlaceReviewIT` | `PUT` `…e0102` `{ stars: 4, content: "Đẹp" }` rồi gửi lại `{ stars: 5 }` | `201 stars = 4`; `200 stars = 5`, `content = null`; chỉ một dòng |
| TC-02 | Integration `PlaceReviewIT` | `stars` 0; 6; 4.5; thiếu; `content` 1001 ký tự | `422 COMMON_VALIDATION_FAILED` đúng `fieldErrors` |
| TC-03 | Integration `PlaceReviewIT` | `review-summary` `…e0101`; `…e0102` chưa ai chấm | `count = 3`, `averageStars = 4.0`; `count = 0`, `averageStars = null`, `myReview = null` |
| TC-04 | Integration `PlaceReviewIT` | Người gọi chấm 2 sao `…e0101` rồi xoá; xoá lần hai | summary `count = 4`, `averageStars = 3.5`; sau xoá `count = 3`, `4.0`; `404 COMMUNITY_REVIEW_NOT_FOUND` |
| TC-05 | Integration `PlaceReviewIT` | Tác giả một đánh giá `…e0101` chặn người gọi | `reviews` và `count` của người gọi bỏ đánh giá đó |
| TC-06 | Integration `PlaceReviewIT` | Nơi không có; nơi ngừng dùng | `404 COMMUNITY_PLACE_NOT_FOUND` cả năm endpoint |
| TC-07 | Integration `PlaceReviewIT` | Sau TC-01 đọc `GET /places/{id}` (`place-api.md`) | `rating`, `ratingCount` như trước |
| TC-08 | Integration `PlaceReviewIT` | Xoá tài khoản người đã chấm `…e0101` | Không còn dòng của người đó; `count` giảm |
| TC-09 | Integration `PlaceSharedTripsIT` | Chuyến `public` A có hoạt động ở nơi X; chuyến `link` B có X; chuyến `public` C không có X | Chỉ chuyến của A |
| TC-10 | Integration `PlaceSharedTripsIT` | A sửa tay bỏ X khỏi lịch; A về `private` | Danh sách không còn chuyến A |
**Map TEST_PLAN:** chưa có SP cho cộng đồng.

## 11. Giả định & Câu hỏi mở
- Điểm chung (`count`, `averageStars`) lọc theo chặn của người xem như danh sách, nên hai người có thể thấy số khác nhau. Suy luận từ R-12.1 ("đánh giá của nhau" không thấy); contract không nói riêng.
- Làm tròn `HALF_UP` một chữ số (contract chỉ ghi "làm tròn 1 chữ số").
- Id mock `…e0101`, `…e0102` theo `place-api.md` §5; `main` hiện chưa nạp hai nơi này khi chạy mock. Seeder chỉ chèn đánh giá khi nơi tồn tại; test tự nạp nơi của mình qua bộ nạp dữ liệu sẵn có.
- Báo cáo đánh giá sai sự thật: chưa có trong `ReportTargetType` v0.1; thêm cần đổi contract.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V22__community_review.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryPlaceUsage.java — sửa (`tripIdsWithPlace`, nếu chưa có)
- src/main/java/com/aitravelplanner/community/api/PlaceReviewController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReviewRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReviewResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReviewSummaryResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PlaceReviewService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PlaceSharedTripService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/PlaceReviewRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa (3 đánh giá mock)
- src/test/java/com/aitravelplanner/community/PlaceReviewIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/PlaceSharedTripsIT.java — tạo mới

Tham khảo (không chép thẳng): nhánh `backend/feat/social-clean` 87484e5 — `ReviewService`, `ReviewController`, `SocialPlaceDatasetReviewIT`. Sửa lỗi review 17/12 (CR-007 §3): `stars` số nguyên thay `numeric`, `Instant`, `limit`/`offset`, mã lỗi theo contract.
