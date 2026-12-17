# TASK-047: Chia sẻ chuyến, bảng tin, thích, bình luận, chép chuyến, đã lưu
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~16h (2 phiên) · **Session**: phiên 1 = §2.5, §2.6, §2.7, ẩn bài; phiên 2 = §2.8, §2.9, §2.10, báo cáo bài, bình luận
**Chain**: CH-046-community (2/3) — 1/3 TASK-046 hồ sơ, theo dõi, chặn, báo cáo · 3/3 TASK-048 chấm sao địa điểm
**Dependencies**: TASK-046 (blocks) — cần module `community`, `CommunityAccess`, `ProfileSummary`, `ReportTarget` · `community-api.md` v0.1 (đã merge, CASC-E-023)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (task khác cùng file đã merge); sửa `ApiPaths.java`, `ErrorCode.java`, `CommunityProfileService.java` của TASK-046; TASK-048 cần `PlaceService.activePlace` và bảng `community_shared_trip` của phiếu này

> Viết 17/12/2026 theo CR-007 §5 và `community-api.md` v0.1. Vượt ngân sách skill task-write (25 endpoint, ~16h): Bình yêu cầu chia cộng đồng thành ba phiếu theo nhóm nghiệp vụ; phiếu này làm trong hai phiên như dòng **Session**, mỗi phiên một commit `test(` + `feat(` riêng.

## 1. Mục đích & Phạm vi
Cho người dùng chia sẻ chuyến theo ba mức, xem chuyến được chia sẻ, xem bảng tin Khám phá, thích, bình luận một tầng trả lời, chép nguyên lịch thành chuyến của mình, lưu địa điểm và chuyến được chia sẻ. Bài chia sẻ dựng thẳng từ chuyến: luôn khớp lịch trình và mức xem hiện tại (R-08.2), không chụp bản sao.

**In-scope** (`community-api.md` v0.1):
- §2.5 `GET`, `PUT /community/trips/{tripId}/share` · `POST …/share/link-rotation` · `GET /community/me/shares`.
- §2.6 `GET /community/shared-trips/{sharedTripId}` · `GET /community/shared-trips/by-link/{linkToken}` · `GET /community/profiles/{accountId}/shared-trips`.
- §2.7 `GET /community/feed`.
- §2.3 phần bài: `PUT`, `DELETE /community/hidden-posts/{postId}`.
- §2.8 `PUT`, `DELETE /community/posts/{postId}/like` · `GET`, `POST /community/posts/{postId}/comments` · `DELETE …/comments/{commentId}` · `PUT`, `DELETE …/comments/{commentId}/like`.
- §2.9 `POST /community/shared-trips/{sharedTripId}/copies`.
- §2.10 `PUT`, `DELETE /community/me/saved/places/{placeId}` · `PUT`, `DELETE /community/me/saved/shared-trips/{sharedTripId}` · `GET /community/me/saved`.
- §2.4 thêm `ReportTarget` cho `post`, `comment`. `Profile.likeCount` thật (TASK-046 trả `0`).
- "Quyền trên chuyến được chia sẻ" (§2) một chỗ: `SharedTripAccess`.
- Mock §5: chuyến chia sẻ `…c0001`, `…c0002`, `…c0003`.

**Out-of-scope:**
- `GET /community/places/{placeId}/shared-trips` — TASK-048.
- Bài check-in, ảnh, tab "Nơi đang ở", mức xem "Bạn bè" (v0.2).
- Trang web `/s/{linkToken}` (contract trang web riêng, CQ-CM-04); phiếu này chỉ dựng `linkUrl` từ `WEB_BASE_URL`.
- Nhờ AI chỉnh chuyến được chia sẻ (AC-KP-64.3).
- Bật, tắt mức `public`, `link` cho người dùng: việc của App theo §1.3; Backend không chặn.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-CD-48 · FR-KP-59, FR-KP-61, FR-KP-63, FR-KP-64, FR-KP-70 (chuyến trên trang), FR-KP-71 (ẩn bài, báo cáo bài, bình luận) · R-08.1–R-08.5, R-08.7 · AC-CD-48.4, AC-CD-48.5 · AC-KP-59.3, AC-KP-61.2, AC-KP-61.3, AC-KP-63.1, AC-KP-63.2 | |
| BRD | FR-ATP-60, FR-ATP-61, FR-ATP-63 · FL-25 | Chỉ đối chiếu |
| CR | CR-007 §5 điểm 2, 3, 6, 8 | Bài khớp lịch hiện tại; ngày, chi phí mặc định tắt; xoá hết; điều kiện bật |
| Contract | `community-api.md` v0.1 §2 (quy tắc xem chung), §2.3 (ẩn bài), §2.4, §2.5–§2.10, §3.3–§3.9, §3.12, §3.13, §4, §5 · `trip-api.md` §2 (kiểm hợp lệ khi chép) · `itinerary-api.md` §3 · `place-api.md` §3.1 | |
| Design (consumer) | RD-14, RD-10, RD-09, RD-60, RD-01, RD-36, RD-06 | |
| Chain | TASK-046 (1/3) nền; TASK-048 (3/3) đọc `community_shared_trip` qua `SharedTripAccess` | |

## 3. Yêu cầu chức năng
- **FR-T047-1 — Chia sẻ chuyến (§2.5).** Chỉ chủ chuyến (đọc qua `TripService.get`, không phải chủ ⇒ `404 TRIP_NOT_FOUND`). Chưa có dòng ⇒ `GET` trả `level = private`, `sharedTripId = null`, `showDates = false`, `showCost = false`. `PUT`: lần đầu tạo dòng với `sharedTripId` mới; `showDates`, `showCost` vắng ⇒ giữ giá trị cũ (lần đầu `false`); `caption` ≤ 300, `null` ⇒ xoá. `level` `link`/`public` khi chuyến chưa có lịch trình ⇒ `409 COMMUNITY_TRIP_NOT_SHAREABLE`. Từ `private` sang `link`/`public` ⇒ `linkToken` mới (≥ 128 bit `SecureRandom`, base64url không đệm). Về `private` ⇒ `linkToken = null`, mọi quyền theo link hết. `public` lần đầu ⇒ `publishedAt = now`. `linkUrl = {WEB_BASE_URL}/s/{linkToken}`. `link-rotation` (`Idempotency-Key`): `level = private` ⇒ `409 COMMUNITY_SHARE_PRIVATE`; khác ⇒ token mới. `GET /me/shares`: `{ tripId, sharedTripId, level }` các chuyến của mình có `level ≠ private`.
- **FR-T047-2 — Quyền trên chuyến được chia sẻ (§2).** Một hàm `SharedTripAccess.canView(viewer, sharedTrip)`: chủ chuyến; hoặc `public`; hoặc `link` và có dòng quyền `(sharedTripId, viewer)` với `link_token` bằng token hiện tại. Thêm: chặn hai chiều với chủ ⇒ không có quyền. Không quyền ⇒ `404` theo mã của endpoint (`COMMUNITY_SHARED_TRIP_NOT_FOUND` ở §2.6, §2.9, §2.10; `COMMUNITY_POST_NOT_FOUND` ở §2.3, §2.8). Mọi đường đọc, thích, bình luận, chép, lưu, báo cáo bài đi qua hàm này. Danh sách lọc bằng cùng điều kiện trong SQL.
- **FR-T047-3 — Xem chuyến được chia sẻ (§2.6, §3.4).** `by-link/{token}` token hiện tại ⇒ ghi quyền `(sharedTripId, viewer, token)` (upsert) rồi trả `SharedTrip`; token cũ hoặc chuyến `private` ⇒ `404`. `SharedTrip` đọc từ lịch **hiện tại** qua `itinerary` (`SharedItineraryReader`), chuyến qua `trip` (`TripDirectory`): `destinations` theo thứ tự chuyến, `dayCount`, `activityCount`, `travelerCount`, `stopCountsByType` (theo `Place.type`, nhiều trước). `showDates = false` ⇒ `startDate`, `endDate`, mọi `date` là `null`; `showCost = false` ⇒ `costEstimate = null`, `place.price = null`; có chi phí ⇒ chỉ `{ totalVnd, isIncomplete }`. Không bao giờ trả ghi chú, việc cần làm, tên thành viên, từng khoản chi, email, số điện thoại, `version` (R-08.7). Chuyến không còn lịch ⇒ `itinerary = null`. Kèm `likeCount`, `commentCount`, `saveCount`, `isLiked`, `isSaved`, `copiedTripId`, `isMine`, `author` (`CommunityAccess.summaries`). `profiles/{id}/shared-trips`: `public` của người đó (chính họ ⇒ cả `link`), mới cập nhật trước; hồ sơ `private` và người gọi không phải chủ ⇒ `403 COMMUNITY_PROFILE_PRIVATE`.
- **FR-T047-4 — Bảng tin, ẩn bài (§2.7, §2.3).** `tab` bắt buộc (`for_you` · `following`), `destinationId` tuỳ chọn. `for_you`: mọi chuyến `public`; `following`: `public` của người mình theo dõi, bỏ chuyến của mình. Lọc bài đã ẩn, người đã ẩn, chặn hai chiều. Thứ tự `content_updated_at DESC, id DESC`. `content_updated_at` = lần gần nhất của: lên `public`, đổi chia sẻ, đổi lịch trình (FR-T047-6). `PUT`, `DELETE /hidden-posts/{postId}` chỉ ảnh hưởng người gọi; không có quyền xem ⇒ `404 COMMUNITY_POST_NOT_FOUND`.
- **FR-T047-5 — Thích, bình luận, báo cáo bài (§2.8, §2.4).** Thích bài, thích bình luận: `INSERT … ON CONFLICT DO NOTHING` / `DELETE`, trả số đếm sau thao tác. Bình luận: 1–300 ký tự sau khi cắt; `replyToCommentId` thuộc bài khác hoặc không có ⇒ `422 COMMUNITY_COMMENT_PARENT_INVALID`; trả lời một câu trả lời ⇒ gắn vào bình luận gốc của nó. `GET` bình luận gốc cũ trước, mỗi gốc tối đa 50 `replies` cũ trước; lọc tác giả có chặn hai chiều và bình luận người gọi đã báo cáo (RD-09h). `DELETE` bởi người viết hoặc chủ bài, khác ⇒ `404 COMMUNITY_COMMENT_NOT_FOUND`; xoá gốc ⇒ xoá câu trả lời (cascade). `canDelete` theo cùng điều kiện. `PostReportTarget`, `CommentReportTarget`: đối tượng phải xem được (FR-T047-2), chủ đối tượng là người gọi ⇒ `422 COMMUNITY_REPORT_SELF`. `Profile.likeCount` = tổng lượt thích trên chuyến `public` của người đó.
- **FR-T047-6 — Lịch đổi thì bài đổi theo.** Module `itinerary` phát `ItineraryChangedEvent(tripId, at)` khi chọn phương án, sửa tay, ghim, tính lại chặng, bỏ lịch; `community` nghe trong cùng giao dịch và cập nhật `content_updated_at` của chuyến đang chia sẻ. Không chép lịch sang bảng cộng đồng.
- **FR-T047-7 — Chép chuyến (§2.9).** `Idempotency-Key` bắt buộc. Chuyến của mình ⇒ `422 COMMUNITY_COPY_OWN_TRIP`. Đã chép (dòng `community_trip_copy` còn chuyến) ⇒ `200 { tripId, isNew: false }`, bỏ qua body. Khác ⇒ trong một giao dịch: tạo chuyến qua `TripService.create` (điểm đến theo thứ tự gốc, `startDate`, `endDate = startDate + dayCount − 1`, `budgetVnd`, `travelerCount` của request hoặc của chuyến gốc), lỗi hợp lệ trả nguyên lỗi của `trip-api.md` §2 (`422 TRIP_VALIDATION_FAILED`, `TRIP_START_DATE_IN_PAST`); chép lịch qua `ItineraryCopier` (ngày thứ i → `startDate + i − 1`, cùng điểm đến, cờ ngày liên tỉnh, hoạt động cùng nơi, cùng giờ, không ghim, không đánh dấu sửa tay; gợi ý lưu trú, ăn uống, chưa xếp giờ chép theo; chặng tính lại bằng `ItineraryLegRecalculator`); ghi `community_trip_copy`. Chuyến mới `private`. `201 { tripId, isNew: true }`.
- **FR-T047-8 — Đã lưu (§2.10).** Lưu địa điểm: nơi phải đang dùng (`PlaceService.activePlace`), không ⇒ `404 COMMUNITY_PLACE_NOT_FOUND`; `note` ≤ 200, `PUT` lại thay ghi chú. Lưu chuyến: theo FR-T047-2; của mình ⇒ `422 COMMUNITY_SAVE_OWN_TRIP`. `GET /me/saved?kind=` bắt buộc; lưu gần nhất trước; chuyến không còn xem được (về riêng tư, đổi link, bị chặn) ⇒ không hiện nhưng giữ dòng (quay lại khi có quyền); nơi ngừng dùng ⇒ không hiện. `SavedItem` §3.9.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App: RD-14 (chia sẻ, công tắc ngày, chi phí, đổi link), RD-10 (chuyến được chia sẻ, chép), RD-09 (bình luận), RD-60, RD-01 (bảng tin), RD-36, RD-06 (đã lưu). Danh sách rỗng ⇒ `items = []`. Lời nhắc "Chuyến này đang chia sẻ…" dùng `GET /me/shares`.

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1; mọi endpoint Bearer, chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; danh sách có `limit` 1–50 (mặc định 20), `offset` ≥ 0.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/trips/{tripId}/share` | — | `200 TripShare` |
| `PUT /api/app/v1/community/trips/{tripId}/share` | `level` enum ✔ · `showDates` bool? · `showCost` bool? · `caption` string? ≤300 | `200 TripShare` |
| `POST /api/app/v1/community/trips/{tripId}/share/link-rotation` | `Idempotency-Key` | `200 TripShare` |
| `GET /api/app/v1/community/me/shares` | `limit`, `offset` | `200 { items: { tripId, sharedTripId, level }[], pagination }` |
| `GET /api/app/v1/community/shared-trips/{sharedTripId}` · `…/by-link/{linkToken}` | — | `200 SharedTrip` |
| `GET /api/app/v1/community/profiles/{accountId}/shared-trips` | `limit`, `offset` | `200 { items: SharedTripSummary[], pagination }` |
| `GET /api/app/v1/community/feed` | `tab` ✔ · `destinationId` UUID? · `limit`, `offset` | `200 { items: FeedItem[], pagination }` |
| `PUT`·`DELETE /api/app/v1/community/hidden-posts/{postId}` | — | `200 { isHidden }` |
| `PUT`·`DELETE /api/app/v1/community/posts/{postId}/like` | — | `200 { isLiked, likeCount }` |
| `GET /api/app/v1/community/posts/{postId}/comments` | `limit`, `offset` | `200 { items: Comment[], pagination }` |
| `POST /api/app/v1/community/posts/{postId}/comments` | `Idempotency-Key` · `content` string ✔ 1–300 · `replyToCommentId` UUID? | `201 Comment` |
| `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}` | — | `200 { deletedAt }` |
| `PUT`·`DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}/like` | — | `200 { isLiked, likeCount }` |
| `POST /api/app/v1/community/shared-trips/{sharedTripId}/copies` | `Idempotency-Key` · `startDate` `YYYY-MM-DD` ✔ · `budgetVnd` int ✔ · `travelerCount` int? | `201`/`200 { tripId, isNew }` |
| `PUT`·`DELETE /api/app/v1/community/me/saved/places/{placeId}` | PUT `note` string? ≤200 | PUT `200 SavedItem` · DELETE `200 { isSaved: false }` |
| `PUT`·`DELETE /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | — | PUT `200 SavedItem` · DELETE `200 { isSaved: false }` |
| `GET /api/app/v1/community/me/saved` | `kind` ✔ · `limit`, `offset` | `200 { items: SavedItem[], pagination }` |

- `TripShare` (§3.3): `tripId` · `sharedTripId?` · `level` · `linkToken?` · `linkUrl?` · `showDates` · `showCost` · `caption?` · `publishedAt?` · `updatedAt`.
- `SharedTrip` (§3.4): `id` · `author` · `isMine` · `level` · `caption?` · `destinations` · `dayCount` · `activityCount` · `travelerCount?` · `startDate?` · `endDate?` · `costEstimate?` · `itinerary?` (`{ timezone, days: SharedDay[] }`) · `stopCountsByType` · `likeCount` · `commentCount` · `saveCount` · `isLiked` · `isSaved` · `copiedTripId?` · `publishedAt?` · `updatedAt`. `SharedTripSummary` (§3.5) = bỏ `itinerary`.
- `Comment` (§3.6) · `FeedItem` (§3.8) `{ kind: shared_trip, sharedTrip }` · `SavedItem` (§3.9) `{ kind, savedAt, note?, place?, sharedTrip? }` (`place` theo `place-api.md` §3.1).
- Cấu hình mới: `WEB_BASE_URL` (mặc định dev `http://localhost:8080`).

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V20__community_share.sql` (đánh tiếp sau TASK-046). `V21__itinerary_source_copy.sql` (module `itinerary`).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_shared_trip` | `id uuid PK` · `trip_id uuid NOT NULL` → `trip(id) ON DELETE CASCADE` · `owner_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `level varchar(16) NOT NULL` · `link_token varchar(43)` · `show_dates`, `show_cost boolean NOT NULL` · `caption varchar(300)` · `published_at timestamptz` · `content_updated_at`, `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (trip_id)` · `UNIQUE (link_token)` · `CHECK level IN ('private','link','public')` · `CHECK ((level = 'private') = (link_token IS NULL))` · index `(level, content_updated_at DESC)` · index `(owner_id)` |
| `community_link_access` | `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `link_token varchar(43) NOT NULL` · `granted_at timestamptz NOT NULL` | `PK (shared_trip_id, account_id)` |
| `community_hidden_post` | `account_id` → `account` CASCADE · `shared_trip_id` → `community_shared_trip` CASCADE · `created_at` | `PK (account_id, shared_trip_id)` |
| `community_post_like` | `shared_trip_id` CASCADE · `account_id` CASCADE · `created_at` | `PK (shared_trip_id, account_id)` |
| `community_comment` | `id uuid PK` · `shared_trip_id` CASCADE · `author_id` → `account` CASCADE · `parent_comment_id` → `community_comment(id) ON DELETE CASCADE` · `content varchar(300) NOT NULL` · `created_at timestamptz NOT NULL` | index `(shared_trip_id, parent_comment_id, created_at)` |
| `community_comment_like` | `comment_id` → `community_comment` CASCADE · `account_id` CASCADE · `created_at` | `PK (comment_id, account_id)` |
| `community_saved_place` | `account_id` CASCADE · `place_id` → `place(id) ON DELETE CASCADE` · `note varchar(200)` · `saved_at timestamptz NOT NULL` | `PK (account_id, place_id)` |
| `community_saved_trip` | `account_id` CASCADE · `shared_trip_id` CASCADE · `saved_at` | `PK (account_id, shared_trip_id)` |
| `community_trip_copy` | `account_id` CASCADE · `shared_trip_id` CASCADE · `trip_id` → `trip(id) ON DELETE CASCADE` · `created_at` | `PK (account_id, shared_trip_id)` · `UNIQUE (trip_id)` |

- `V21`: nới `ck_itinerary_source_option_kind` thêm `'copy'`; lịch chép có `source_option_kind = 'copy'`, `source_option_id = sharedTripId`. `itinerary-api.md` không trả trường này ra ngoài (kiểm lại lúc làm; trả ra ⇒ dừng, hỏi vì đổi contract).
- Xoá chuyến ⇒ cascade xoá chia sẻ, link, bình luận, thích, lưu, bản ghi chép (chuyến đã chép của người khác giữ nguyên) (§3.13). Xoá tài khoản ⇒ cascade qua `account` (gồm bình luận trên bài người khác).
- Cột `timestamptz`, giá trị `Instant`. Không lấy `community_post`, `saved_itinerary`, `vote` của nhánh `social-clean` (bài viết tự do, lưu theo `itinerary_id`, bảng thừa).

## 6. Quy tắc nghiệp vụ & Biên
- Bài không chụp bản sao: mọi field lịch, ngày, chi phí đọc lúc gọi. Hai request `PUT /share` song song: khoá dòng chia sẻ (`SELECT … FOR UPDATE`) để `linkToken` chỉ sinh một lần.
- Chuyển `public` → `link`: người chưa mở bằng link hiện tại mất quyền; bình luận, thích, lưu của họ giữ trong bảng, không hiện với họ, số đếm vẫn tính (contract §2 không nói giảm số).
- Chép hai lần song song cùng người: `PK (account_id, shared_trip_id)` chặn bản trùng; request thua rollback chuyến vừa tạo và trả `200` với chuyến đã chép.
- Chép không mang ghi chú, việc cần làm, thành viên, chi tiêu của chủ (R-08.7); chỉ lịch.
- `link-rotation`, `POST /comments`, `POST /copies` có `Idempotency-Key` (`@Idempotent`).
- Log chỉ id; không log `caption`, `content`, `note`, `linkToken`.
- `destinationId` của bảng tin: lấy tập chuyến có điểm đến đó qua `TripDirectory.tripIdsWithDestination` rồi lọc `trip_id = ANY(:ids)` (quy mô đồ án; xem §11).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | (theo `trip-api.md`) | | §2.5 chuyến không của mình |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | `link`/`public` khi chưa có lịch |
| `COMMUNITY_SHARE_PRIVATE` | 409 | Chuyến đang ở chế độ riêng tư. | This trip is private. | `link-rotation` khi `private` |
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | §2.6, §2.9, §2.10 không quyền |
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | §2.3 ẩn bài, §2.8 không quyền |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. | |
| `COMMUNITY_COMMENT_PARENT_INVALID` | 422 | Không trả lời được bình luận này. | Cannot reply to this comment. | |
| `COMMUNITY_COPY_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | |
| `COMMUNITY_SAVE_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | |
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | §2.10 lưu nơi |
| `COMMUNITY_PROFILE_NOT_FOUND`, `COMMUNITY_PROFILE_PRIVATE` | 404, 403 | (TASK-046) | | `profiles/{id}/shared-trips` |
| `TRIP_VALIDATION_FAILED`, `TRIP_START_DATE_IN_PAST` | 422 | (theo `trip-api.md`) | | §2.9 |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | `tab`, `kind`, `content`, `caption`, `note`, phân trang |
| `COMMON_IDEMPOTENCY_*` | (chung) | | | POST có key |

## 8. NFR liên quan
- p95 `GET /feed`, `GET /shared-trips/{id}` ≤ 500 ms trên staging (một truy vấn trang + đọc lịch theo lô cho cả trang, không N+1).
- `linkToken` ≥ 128 bit ngẫu nhiên (`SecureRandom`).
- Không thêm thư viện. Không gửi dữ liệu ra ngoài.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chủ chuyến chưa từng chia sẻ gọi `GET /share` THE SYSTEM SHALL trả `level = private`, `showDates = false`, `showCost = false`.
- [ ] WHEN chủ chuyến chuyển `private` sang `link` THE SYSTEM SHALL cấp `linkToken` mới; WHEN chuyển về `private` THE SYSTEM SHALL làm link cũ hết hiệu lực ngay và người khác nhận `404`.
- [ ] WHEN chủ chuyến sửa lịch một chuyến đang chia sẻ THE SYSTEM SHALL trả lịch mới ở lần đọc kế tiếp của người xem và đưa bài lên đầu tab `for_you`.
- [ ] WHEN `showDates = false` THE SYSTEM SHALL trả mọi ngày là `null`; WHEN `showCost = false` THE SYSTEM SHALL trả `costEstimate` và mọi `place.price` là `null`.
- [ ] WHEN người xem mở `by-link` bằng link hiện tại THE SYSTEM SHALL cho xem theo id tới khi link đổi; WHEN link đổi THE SYSTEM SHALL trả `404` cho cả link cũ và id.
- [ ] WHEN chủ chuyến hoặc người gốc chặn nhau THE SYSTEM SHALL bỏ chuyến khỏi bảng tin, đã lưu và trả `404` khi gọi thẳng.
- [ ] WHEN người dùng trả lời một câu trả lời THE SYSTEM SHALL gắn câu trả lời vào bình luận gốc.
- [ ] WHEN người dùng chép một chuyến đã chép THE SYSTEM SHALL trả `200` chuyến đã chép và không tạo chuyến mới.
- [ ] WHEN chủ chuyến xoá chuyến THE SYSTEM SHALL xoá chia sẻ, bình luận, thích, lưu của chuyến đó và giữ chuyến người khác đã chép.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripShareIT` | `GET /share` chuyến mới có lịch | `level = private`, `sharedTripId = null`, hai công tắc `false` |
| TC-02 | Integration `TripShareIT` | `PUT level = link` | `200`; `linkToken` 22+ ký tự base64url; `linkUrl` bắt đầu bằng `WEB_BASE_URL + "/s/"` |
| TC-03 | Integration `TripShareIT` | `PUT level = public` chuyến chưa có lịch; chuyến của người khác | `409 COMMUNITY_TRIP_NOT_SHAREABLE`; `404 TRIP_NOT_FOUND` |
| TC-04 | Integration `TripShareIT` | `link` → `private` → `link`; `link-rotation` khi `private` | token mới khác token cũ; `409 COMMUNITY_SHARE_PRIVATE` |
| TC-05 | Integration `SharedTripViewIT` | B mở `by-link` token hiện tại, rồi theo id; A `link-rotation`; B gọi lại cả hai | `200`, `200`; `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` cả hai |
| TC-06 | Integration `SharedTripViewIT` | `…c0001` (`showDates`, `showCost` bật) rồi chủ tắt cả hai | trước có ngày, `costEstimate.totalVnd`; sau mọi `date`, `startDate`, `costEstimate`, `place.price` là `null`; response không có `version`, ghi chú |
| TC-07 | Integration `SharedTripViewIT` | `…c0003` (bỏ lịch) | `itinerary = null`, vẫn `200` |
| TC-08 | Integration `SharedTripViewIT` | Chủ sửa tay lịch qua `PUT /itinerary/activities` rồi B đọc | B thấy giờ mới; `updatedAt` tăng |
| TC-09 | Integration `CommunityFeedIT` | Ba chuyến `public` A, C, D; B theo dõi C; B ẩn bài D; A chặn B | `for_you` của B chỉ có C; `following` của B chỉ có C; thứ tự theo `content_updated_at` |
| TC-10 | Integration `CommunityFeedIT` | `tab` thiếu; `tab = x`; `limit = 51` | `422 COMMON_VALIDATION_FAILED` |
| TC-11 | Integration `PostInteractionIT` | Thích hai lần, bỏ thích hai lần; thích bài `link` chưa mở link | `likeCount` 1, 1, 0, 0; `404 COMMUNITY_POST_NOT_FOUND` |
| TC-12 | Integration `PostInteractionIT` | Bình luận gốc; trả lời; trả lời câu trả lời; `replyToCommentId` của bài khác | câu trả lời thứ hai có `parentCommentId` = gốc; `422 COMMUNITY_COMMENT_PARENT_INVALID` |
| TC-13 | Integration `PostInteractionIT` | Người lạ xoá bình luận; chủ bài xoá bình luận gốc | `404 COMMUNITY_COMMENT_NOT_FOUND`; `200`, câu trả lời không còn trong `GET` |
| TC-14 | Integration `PostInteractionIT` | B báo cáo bình luận của C; B `GET` bình luận; B báo cáo bài của chính B | bình luận đó không còn với B (C vẫn thấy); `422 COMMUNITY_REPORT_SELF` |
| TC-15 | Integration `TripCopyIT` | B chép `…c0001` `startDate` = mai, `budgetVnd` 8 000 000 | `201 isNew = true`; chuyến mới của B cùng điểm đến, số ngày, giờ hoạt động; ngày 1 = `startDate`; chặng có giá trị; chia sẻ chuyến mới `private` |
| TC-16 | Integration `TripCopyIT` | Chép lại (key khác); chép chuyến của mình; `startDate` hôm qua | `200 isNew = false` cùng `tripId`; `422 COMMUNITY_COPY_OWN_TRIP`; `422 TRIP_START_DATE_IN_PAST` |
| TC-17 | Integration `SavedItemIT` | Lưu nơi có `note`, PUT lại; lưu nơi không có; lưu chuyến của mình | `note` mới; `404 COMMUNITY_PLACE_NOT_FOUND`; `422 COMMUNITY_SAVE_OWN_TRIP` |
| TC-18 | Integration `SavedItemIT` | B lưu chuyến `public` của A; A chuyển `private`; B `GET /me/saved?kind=shared_trip`; A chuyển lại `public` | rỗng; có lại |
| TC-19 | Integration `SavedItemIT` | A xoá chuyến đã chia sẻ mà B đã chép, thích, lưu | Bảng chia sẻ, thích, lưu không còn dòng; chuyến B đã chép còn |
| TC-20 | Integration `CommunityProfileIT` (TASK-046) thêm ca | Hồ sơ `public` có chuyến `public` được 2 lượt thích | `likeCount = 2` |
| TC-21 | Unit `SharedTripAccessTest` | Bảng chủ · `public` · `link` có/không quyền · quyền token cũ · chặn hai chiều | Đúng từng ô |
**Map TEST_PLAN:** chưa có SP cho cộng đồng (§11).

## 11. Giả định & Câu hỏi mở
- ⏳ quyết-định-tạm — thứ tự bảng tin theo lịch đổi: (a) **tạm áp** `itinerary` phát `ItineraryChangedEvent`, `community` cập nhật `content_updated_at`; (b) chỉ tính lúc lên `public` và đổi chia sẻ, `updatedAt` lấy max khi đọc. (a) chạm năm chỗ ghi của `itinerary` nhưng đúng R-08.2 và CQ-CM-02.
- ⏳ quyết-định-tạm — chép chuyến không còn lịch (`itinerary = null`): contract không có mã riêng. Tạm trả `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` (không có gì để chép); App ẩn nút "Chép" khi `itinerary = null`. Đường khác: thêm mã mới ở `community-api.md` v0.1.1 (CASC-E).
- `travelerCount` vắng khi chép ⇒ lấy của chuyến gốc; sở thích, phương tiện, giờ đi, giờ về của chuyến mới để mặc định như tạo chuyến không có các field đó. Suy luận, chưa có câu trong contract.
- `destinationId` của bảng tin đọc tập chuyến qua `trip`: đủ cho quy mô đồ án (project-is-coursework); lớn hơn thì thêm cột điểm đến vào `community_shared_trip`.
- Sau khi chuyển `public` → `link`, số đếm vẫn tính cả lượt của người mất quyền (contract chỉ nói ẩn với họ).
- `WEB_BASE_URL` chờ CQ-CM-04.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V20__community_share.sql — tạo mới
- src/main/resources/db/migration/V21__itinerary_source_copy.sql — tạo mới
- src/main/resources/application.yaml — sửa (`WEB_BASE_URL`)
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/trip/application/TripDirectory.java — tạo mới
- src/main/java/com/aitravelplanner/place/application/PlaceService.java — sửa (`activePlace`)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryChangedEvent.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/SharedItineraryReader.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryCopier.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java — sửa (phát sự kiện)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java — sửa (phát sự kiện)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryPinService.java — sửa (phát sự kiện)
- src/main/java/com/aitravelplanner/community/api/TripShareController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/SharedTripController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/PostInteractionController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/SavedItemController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/CommunityShareDtos.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripAccess.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripShareService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripQueryService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostInteractionService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripCopyService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SavedItemService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommentReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java — sửa (`likeCount`)
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/PostInteractionRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SavedItemRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa (chuyến chia sẻ mock)
- src/test/java/com/aitravelplanner/community/TripShareIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/SharedTripViewIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityFeedIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/PostInteractionIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/TripCopyIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/SavedItemIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/SharedTripAccessTest.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityProfileIT.java — sửa

Tham khảo (không chép thẳng): nhánh `backend/feat/social-clean` 87484e5 — `PostInteractionService`, `CommunityPostService`, `SocialAccessPolicy`. Sửa lỗi review 17/12 (CR-007 §3): đọc lịch qua `itinerary` thay vì `ItineraryRepository`; bài dựng từ chuyến thay vì bài tự do; `Instant`; `limit`/`offset`; `Idempotency-Key`; mã lỗi theo contract.
