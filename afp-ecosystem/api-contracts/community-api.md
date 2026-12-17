---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# community-api.md

> Contract cho cộng đồng (FL-25, **GĐ3**): hồ sơ công khai tối thiểu, theo dõi, chia sẻ chuyến đi thành bài đăng, thích, bình luận, lưu lịch trình của người khác, đánh giá địa điểm.
> Phiếu: [CR-007](../cr/CR-007-social-community.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1. Kiểu `Day`, `Activity`, `CostEstimate`: [`itinerary-api.md`](./itinerary-api.md) §3. Kiểu `Place`: [`place-api.md`](./place-api.md) §3.1.

## 1. Phạm vi

| Mã BRD | Nội dung | Phủ trong contract này |
|---|---|---|
| FR-ATP-60, BRULE-ATP-61 | Đăng chuyến đi thành bài, mặc định công khai, chọn được riêng tư | §2.4–2.8 · lịch trình, ngày đi, chi phí ước tính, lời kể. **Không có ảnh** (§1.2) |
| FR-ATP-61 | Xem và lưu lịch trình người khác; lưu lặp không tạo bản trùng; bỏ lưu được | §2.11–2.12 |
| FR-ATP-62, BRULE-ATP-60, AC-ATP-60 | Đánh giá địa điểm 1–5 sao, chi phí, nhận xét; mỗi người một đánh giá mỗi địa điểm, sửa và xoá được | §2.13–2.15 |
| FR-ATP-63 | Thích, lưu, theo dõi; thao tác lặp không tăng số đếm | §2.2–2.3, §2.9, §2.11 |
| — (cần cho hiển thị) | Tên hiển thị người đăng (DQ-30) | §2.1 · chỉ `displayName`, `bio` |

### 1.1 Màn dùng contract này

RD-09 (bài, bình luận) · RD-10 (chuyến được chia sẻ, phần xem và lưu) · RD-14 (chia sẻ chuyến đi, mức Riêng tư / Công khai) · RD-36 (trang cá nhân, phần tên, theo dõi, đã lưu) · RD-08 (trang người khác, phần hồ sơ, theo dõi, bài) · RD-06 (đánh giá địa điểm).

### 1.2 Ngoài phạm vi v0.1

| Phần | Vì sao | Khi nào làm |
|---|---|---|
| Ảnh bài đăng, ảnh đại diện, ảnh địa điểm | Cần ADR lưu trữ ảnh (`data-model.md` §5) | Sau ADR ảnh — thêm field optional, additive |
| Báo cáo vi phạm, kiểm duyệt (FR-ATP-64, BRULE-ATP-62) | Tiêu chí vi phạm, thời hạn xử lý chờ Q-08 | Sau khi chốt Q-08 |
| Chặn, ẩn bài của một người (OFL-28) | Ngoài FL-25, cần phiếu CR (rule 08) | Theo CR |
| Mức "Chỉ link", bảng chọn phần người xem thấy theo link (OFL-32) | Ngoài FL-25, cần CR | Theo CR |
| Tên người dùng `@…`, liên kết mạng xã hội, bản đồ thành phố đã tới (OFL-01, OFL-27) | Ngoài FL-25, cần CR | Theo CR |
| Check-in (FL-23), điểm bốn mặt, thích bình luận, gửi vào nhóm chat (OFL-26) | Feature khác hoặc ngoài FL | Theo FL / CR riêng |
| Chép nguyên lịch, lượt dùng, lượt xem (OFL-24, 25, 26) | Ngoài FL-25 | Theo CR |
| Nhờ AI chỉnh từ lịch cộng đồng (FL-26) | Chờ Q-30 | Contract riêng |

Contract này **không gọi AI**, không gửi dữ liệu cho nhà cung cấp ngoài.

## 2. Endpoint

Mọi endpoint: **Auth** Bearer; tài khoản chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; lỗi `401 AUTH_*`. Danh sách có `pagination` (`limit` 1–50, mặc định 20; `offset` ≥ 0), tham số sai ⇒ `422 COMMON_VALIDATION_FAILED`.

**Quy tắc xem (R-03 mở rộng cho cộng đồng):**
- Bài `public`: mọi tài khoản đã đăng ký xem được.
- Bài `followers`: người đăng và người đang theo dõi người đăng.
- Bài `private`: chỉ người đăng. Người không được xem nhận `404 COMMUNITY_POST_NOT_FOUND` như bài không tồn tại (`account-api.md` §4.1).
- Bài đăng **không bao giờ** chứa: ghi chú, tên thành viên, email, số điện thoại, từng khoản chi, `version` của lịch trình, `tripId` (RD-14 "Người xem thấy gì").

### 2.1 Hồ sơ công khai

#### `GET /api/app/v1/community/me/profile` · `PUT /api/app/v1/community/me/profile`

- **Mục đích:** đọc, sửa tên hiển thị và giới thiệu của mình. Tài khoản chưa từng sửa ⇒ `GET` trả hồ sơ rỗng (`displayName = null`), không lỗi.
- **PUT request:** `{ "displayName": "Bình", "bio": "Thích ăn phở" }` — thay cả hồ sơ.

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `displayName` | string | ✔ | Cắt khoảng trắng hai đầu, 1–50 ký tự |
| `bio` | string | — | ≤ 280 ký tự; vắng hoặc `null` ⇒ xoá |

- **Response `200`:** `Profile` (§3.1).
- **Lỗi:** `422 COMMON_VALIDATION_FAILED` (fieldError `displayName`, `bio`).
- **Idempotency:** PUT tự idempotent.

#### `GET /api/app/v1/community/profiles/{accountId}`

- **Response `200`:** `Profile` (§3.1). Tài khoản không tồn tại hoặc đã xoá ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`.

### 2.2 `PUT` · `DELETE /api/app/v1/community/profiles/{accountId}/follow` — theo dõi, bỏ theo dõi

- **PUT:** theo dõi. Đã theo dõi rồi ⇒ vẫn `200`, không tạo bản ghi thứ hai (FR-ATP-63).
- **DELETE:** bỏ theo dõi. Chưa theo dõi ⇒ vẫn `200`.
- **Response `200`:** `{ "isFollowing": true, "followerCount": 12 }` — trạng thái sau thao tác.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `422 COMMUNITY_FOLLOW_SELF`.
- **Idempotency:** PUT, DELETE tự idempotent; không nhận `Idempotency-Key`.

### 2.3 `GET /api/app/v1/community/profiles/{accountId}/followers` · `…/following`

- **Response `200`:** danh sách `ProfileSummary` (§3.2), mới theo dõi trước, + `pagination`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND`.

### 2.4 `POST /api/app/v1/community/posts` — chia sẻ chuyến đi

- **Phủ:** FR-ATP-60, BRULE-ATP-61 · RD-14.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `tripId` | UUIDv7 | ✔ | Chuyến của người gọi, đã có lịch trình |
| `caption` | string | — | ≤ 300 ký tự |
| `visibility` | enum | — | `public` · `followers` · `private` (§3.6); vắng ⇒ `public` (BRULE-ATP-61) |
| `showDates` | boolean | — | Vắng ⇒ `false` (RD-14: mặc định tắt ngày đi) |
| `showCost` | boolean | — | Vắng ⇒ `false` |

- **Hành vi:** một chuyến tối đa một bài. Lúc bấm Đăng, Backend **chụp bản sao** phần lịch trình được phép chia sẻ (§3.3 `itinerary`). Sửa lịch riêng sau đó **không** đổi bài; bài chỉ đổi khi người đăng bấm "Cập nhật bài" (§2.8a). Lý do: tránh tự công bố điểm dừng vừa thêm vào lịch riêng. Chuyến mới vẫn riêng tư cho tới khi bấm Đăng.
- **Response `201`:** `Post` (§3.3).
- **Lỗi:** `404 TRIP_NOT_FOUND` (không có hoặc không thuộc người gọi) · `409 COMMUNITY_TRIP_NOT_SHAREABLE` (chuyến chưa có lịch trình) · `409 COMMUNITY_POST_ALREADY_EXISTS` (`details.postId`) · `422 COMMON_VALIDATION_FAILED` · `400/409/422 COMMON_IDEMPOTENCY_*`.

### 2.5 `GET /api/app/v1/community/posts` — bảng tin Khám phá

- **Query:** `destinationId` (tuỳ chọn, lọc bài có ít nhất một ngày ở điểm đến này), `limit`, `offset`.
- **Thứ tự:** `publishedAt` giảm dần, hoà ⇒ `id` giảm dần.
- **Response `200`:** danh sách `PostSummary` (§3.4) — chỉ bài `public`, kể cả của mình. Bài `followers` không vào bảng tin chung (CQ-CM-03).

### 2.6 `GET /api/app/v1/community/me/posts` · `GET /api/app/v1/community/profiles/{accountId}/posts`

- `me/posts`: mọi bài của mình, cả `private`.
- `profiles/{accountId}/posts`: bài `public` của người đó, thêm bài `followers` nếu người gọi đang theo dõi họ (người gọi là chính họ ⇒ như `me/posts`).
- **Response `200`:** danh sách `PostSummary`, `publishedAt` giảm dần, + `pagination`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND`.

### 2.7 `GET /api/app/v1/community/posts/{postId}` — bài đầy đủ

- **Response `200`:** `Post` (§3.3).
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND`.

### 2.8 `PATCH` · `DELETE /api/app/v1/community/posts/{postId}` — sửa, gỡ bài của mình

- **PATCH** `Content-Type: application/merge-patch+json`: field nào có thì đổi — `caption` (`null` ⇒ xoá), `visibility`, `showDates`, `showCost`. Không đổi được `tripId`.
- **Response PATCH `200`:** `Post`. **DELETE `200`:** `{ "deletedAt": "…" }`. Bài gỡ thì thích, bình luận, lượt lưu của bài bị xoá theo.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` (không có hoặc không phải bài của mình) · `422 COMMON_VALIDATION_FAILED`.
- Chuyển bài về `private` ⇒ bài ngừng hiện với người khác ngay. Chuyến đi bị xoá ⇒ bài bị xoá theo. Lịch trình bị bỏ chọn ⇒ bài giữ bản sao đã đăng; `hasNewerItinerary = false`, "Cập nhật bài" trả `409 COMMUNITY_TRIP_NOT_SHAREABLE`.
- Đổi `showDates`, `showCost` áp ngay trên bản sao đã chụp (bản sao lưu đủ, khi trả ra mới lọc), không cần chụp lại.

### 2.8a `POST /api/app/v1/community/posts/{postId}/snapshot` — Cập nhật bài

- **Mục đích:** người đăng chủ động thay bản sao bằng lịch trình hiện tại của chuyến.
- **Header:** `Idempotency-Key` bắt buộc.
- **Response `200`:** `Post` với `snapshotAt` mới.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` (không có hoặc không phải bài của mình) · `409 COMMUNITY_TRIP_NOT_SHAREABLE` · `COMMON_IDEMPOTENCY_*`.

### 2.9 `PUT` · `DELETE /api/app/v1/community/posts/{postId}/like`

- Như §2.2: lặp không tăng số (FR-ATP-63). **Response `200`:** `{ "isLiked": true, "likeCount": 31 }`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND`.

### 2.10 Bình luận

#### `GET /api/app/v1/community/posts/{postId}/comments`

- **Response `200`:** danh sách `Comment` (§3.5) cấp gốc, cũ trước; mỗi bình luận kèm `replies` (cũ trước, tối đa 50, đủ cho v0.1). `pagination` tính trên bình luận gốc.

#### `POST /api/app/v1/community/posts/{postId}/comments`

- **Header:** `Idempotency-Key` bắt buộc.
- **Request:** `{ "content": "…", "parentCommentId": null }` — `content` cắt khoảng trắng, 1–300 ký tự; `parentCommentId` là bình luận gốc của cùng bài. Trả lời một câu trả lời ⇒ Backend gắn vào bình luận gốc của nó (RD-09: chỉ thụt một tầng).
- **Response `201`:** `Comment`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` · `422 COMMUNITY_COMMENT_PARENT_INVALID` · `422 COMMON_VALIDATION_FAILED` · `COMMON_IDEMPOTENCY_*`.

#### `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}`

- Xoá bình luận của mình, hoặc bất kỳ bình luận nào trên bài của mình. Xoá bình luận gốc ⇒ xoá cả câu trả lời.
- **Response `200`:** `{ "deletedAt": "…" }`.
- **Lỗi:** `404 COMMUNITY_COMMENT_NOT_FOUND` (không có hoặc không được xoá).

### 2.11 `PUT` · `DELETE /api/app/v1/community/posts/{postId}/save` — lưu lịch trình người khác

- Như §2.2 (FR-ATP-61: lưu lặp không tạo bản trùng). **Response `200`:** `{ "isSaved": true }`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` · `422 COMMUNITY_SAVE_OWN_POST`.

### 2.12 `GET /api/app/v1/community/me/saved-posts`

- **Response `200`:** danh sách `PostSummary`, lưu gần nhất trước, + `pagination`. Bài đã chuyển `private` hoặc bị gỡ ⇒ không hiện (bản ghi lưu vẫn giữ với bài `private`; bài gỡ thì xoá).

### 2.13 `GET /api/app/v1/community/places/{placeId}/reviews` — đánh giá của một địa điểm

- **Response `200`:** danh sách `Review` (§3.7), mới trước, + `pagination`. Tóm tắt (số đánh giá, điểm trung bình) ở endpoint §2.14, vì envelope danh sách không có chỗ cho tóm tắt.
- **Lỗi:** `404 COMMUNITY_PLACE_NOT_FOUND` (không có trong dữ liệu 6 điểm đến hoặc đã ngừng dùng).

### 2.14 `GET /api/app/v1/community/places/{placeId}/review-summary`

- **Response `200`:** `ReviewSummary` (§3.8) kèm `myReview` (đánh giá của người gọi hoặc `null`).
- **Lỗi:** `404 COMMUNITY_PLACE_NOT_FOUND`.

### 2.15 `PUT` · `DELETE /api/app/v1/community/places/{placeId}/reviews/me` — đánh giá của mình

- **PUT request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `stars` | integer | ✔ | 1–5 (BRULE-ATP-60); số lẻ, chuỗi, ngoài thang ⇒ `422` |
| `costVnd` | integer | — | ≥ 0, VND số nguyên — chi phí người dùng tự ghi; vắng = không nói (`null`, **không** là 0) |
| `content` | string | — | ≤ 1000 ký tự |

- **Hành vi:** chưa có ⇒ tạo (`201`); đã có ⇒ thay (`200`). Không bao giờ có đánh giá thứ hai (AC-ATP-60).
- **DELETE `200`:** `{ "deletedAt": "…" }`; chưa có ⇒ `404 COMMUNITY_REVIEW_NOT_FOUND`.
- **Response PUT:** `Review`.
- **Lỗi:** `404 COMMUNITY_PLACE_NOT_FOUND` · `422 COMMON_VALIDATION_FAILED` (fieldError `stars`, `costVnd`, `content`).
- **Idempotency:** PUT tự idempotent.

## 3. Mô hình dữ liệu

### 3.1 `Profile`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `accountId` | UUIDv7 | — | |
| `displayName` | string | ✔ | `null` = chưa đặt; App hiện "Người dùng" |
| `bio` | string | ✔ | |
| `followerCount`, `followingCount` | integer | — | Đếm thật, ≥ 0 |
| `publicPostCount` | integer | — | |
| `isFollowing` | boolean | — | Người gọi có theo dõi người này; hồ sơ của chính mình luôn `false` |
| `isFollowedBy` | boolean | — | Người này có theo dõi người gọi ("Đang theo dõi bạn") |

### 3.2 `ProfileSummary`

`{ accountId, displayName, isFollowing }`.

### 3.3 `Post`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `author` | `ProfileSummary` | — | |
| `isMine` | boolean | — | |
| `visibility` | enum | — | §3.6 |
| `showDates`, `showCost` | boolean | — | |
| `caption` | string | ✔ | |
| `destinations` | `{ id, name }[]` | — | Theo thứ tự chuyến đi |
| `dayCount`, `activityCount` | integer | — | |
| `travelerCount` | integer | ✔ | Theo `Trip.travelerCount` |
| `startDate`, `endDate` | `YYYY-MM-DD` | ✔ | `null` khi `showDates = false` |
| `costEstimate` | `{ totalVnd, isIncomplete }` | ✔ | Lấy từ bản sao. `null` khi `showCost = false` — mọi trường chi phí khác cũng không có (`Place.price` trong `SharedActivity` là `null` khi tắt); chỉ tổng, không có từng khoản |
| `itinerary` | `{ timezone, days: SharedDay[] }` | — | **Bản sao lúc Đăng / Cập nhật bài**, không phải lịch hiện tại. `SharedDay` = `{ dayIndex, date, destinationId, isIntercityTravelDay, activities }` từ `Day` (`itinerary-api.md` §3.3), bỏ `legs`, `diningOptions`. `SharedActivity` = `{ startTime, endTime, place, date }`. Khi `showDates = false`: `date` của ngày **và** của từng hoạt động là `null` (chỉ còn `dayIndex`) |
| `snapshotAt` | ISO UTC | — | Lúc chụp bản sao |
| `hasNewerItinerary` | boolean | ✔ | Chỉ người đăng thấy (`isMine`): lịch riêng đã đổi sau `snapshotAt` ⇒ App gợi ý "Cập nhật bài". Người khác luôn `null` |
| `likeCount`, `commentCount`, `saveCount` | integer | — | |
| `isLiked`, `isSaved` | boolean | — | Của người gọi |
| `publishedAt`, `updatedAt` | ISO UTC | — | |

### 3.4 `PostSummary`

`Post` bỏ `itinerary`; thêm `coverPlaceType` (`attraction` · `lodging` · `dining`, loại có nhiều hoạt động nhất — App chọn icon thay ảnh bìa tới khi có ADR ảnh).

### 3.5 `Comment`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `postId` | UUIDv7 | — | |
| `parentCommentId` | UUIDv7 | ✔ | `null` = bình luận gốc |
| `author` | `ProfileSummary` | — | |
| `content` | string | — | |
| `canDelete` | boolean | — | Của mình hoặc trên bài của mình |
| `replies` | `Comment[]` | ✔ | Chỉ ở bình luận gốc; câu trả lời luôn `null` |
| `createdAt` | ISO UTC | — | |

### 3.6 Enum

`PostVisibility`:

| Giá trị | Ai xem được | Ghi chú |
|---|---|---|
| `public` | Mọi tài khoản đã đăng ký; hiện ở bảng tin Khám phá | Mặc định khi bấm Đăng (BRULE-ATP-61) |
| `followers` | Người đăng và người **đang theo dõi** người đăng; không hiện ở bảng tin Khám phá | Theo dõi một chiều, như "Người theo dõi" của Threads (Bình chốt 17/12/2026, CQ-CM-05) |
| `private` | Chỉ người đăng ("Chỉ mình tôi") | |

Người không được xem nhận `404 COMMUNITY_POST_NOT_FOUND`. Bỏ theo dõi ⇒ mất quyền xem bài `followers` ngay, bài đã lưu của bài đó cũng ẩn khỏi danh sách đã lưu.

### 3.7 `Review`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `placeId` | UUIDv7 | — | |
| `author` | `ProfileSummary` | — | |
| `stars` | integer | — | 1–5 |
| `costVnd` | integer | ✔ | `null` = người đánh giá không ghi |
| `content` | string | ✔ | |
| `isMine` | boolean | — | |
| `createdAt`, `updatedAt` | ISO UTC | — | |

### 3.8 `ReviewSummary`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `placeId` | UUIDv7 | — | |
| `count` | integer | — | Số đánh giá cộng đồng |
| `averageStars` | number | ✔ | Làm tròn 1 chữ số; `null` khi `count = 0` (**không** hiện 0) |
| `myReview` | `Review` | ✔ | |

Điểm cộng đồng **tách riêng** với `Place.rating` / `ratingCount` (điểm theo nguồn dữ liệu, ADR-E04). Không gộp, không đổi `Place` trong v0.1.

### 3.9 Xoá tài khoản

`DELETE /api/app/v1/account/me` xoá ngay mọi dữ liệu cộng đồng của tài khoản: hồ sơ, bài, bình luận (kể cả trên bài người khác), thích, lượt lưu, theo dõi hai chiều, đánh giá. Số đếm của người khác giảm theo. Trả lời câu mở ở `data-model.md` §5 ("xoá tài khoản xử lý bài đăng thế nào"): **xoá hết**, khớp Luật 91/2025 (Bình chốt 17/12/2026).

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1. Mượn: `TRIP_NOT_FOUND` (`trip-api.md` §4).

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. |
| `COMMUNITY_FOLLOW_SELF` | 422 | Bạn không thể tự theo dõi mình. | You cannot follow yourself. |
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. |
| `COMMUNITY_POST_ALREADY_EXISTS` | 409 | Chuyến đi này đã được chia sẻ. | This trip has already been shared. |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. |
| `COMMUNITY_SAVE_OWN_POST` | 422 | Đây là chuyến của bạn. | This is your own trip. |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. |
| `COMMUNITY_COMMENT_PARENT_INVALID` | 422 | Không trả lời được bình luận này. | Cannot reply to this comment. |
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. |
| `COMMUNITY_REVIEW_NOT_FOUND` | 404 | Bạn chưa đánh giá địa điểm này. | You have not reviewed this place. |

## 5. Mock

`INTEGRATION_*=mock` không ảnh hưởng contract này (không gọi dịch vụ ngoài). Môi trường dev có dữ liệu mẫu cố định:

| Id | Đặc điểm |
|---|---|
| `01900000-0000-7000-8000-0000000c0001` | Bài `public` của `mock:user`, có 2 bình luận gốc, 1 câu trả lời, `showDates = true`, `showCost = true` |
| `01900000-0000-7000-8000-0000000c0002` | Bài `private` của `mock:user-2` — người khác nhận `404` |
| `01900000-0000-7000-8000-0000000c0003` | Bài `public` của chuyến đã bỏ lịch trình — `itinerary = null` |
| Địa điểm `…0000000e0101` | Có 3 đánh giá cộng đồng; `…e0102` chưa có đánh giá (`averageStars = null`) |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 17/12/2026 | Tạo mới: hồ sơ tối thiểu, theo dõi, chia sẻ chuyến đi bằng bản sao (3 mức xem `public` · `followers` · `private`), cập nhật bài, thích, bình luận một tầng, lưu, đánh giá địa điểm. Không ảnh, không báo cáo (§1.2). Phạm vi và 5 điểm do Bình chốt 17/12/2026 | CASC-E-023 |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Tạm áp |
|---|---|---|
| Q-08 | Tiêu chí vi phạm, thời hạn xử lý báo cáo | Chưa có báo cáo trong v0.1 |
| CQ-CM-01 | Xoá tài khoản xử lý bài, bình luận thế nào | Đã chốt: xoá hết (§3.9) |
| CQ-CM-05 | "Bạn bè" là ai | Đã chốt: người đang theo dõi người đăng (một chiều) |
| CQ-CM-02 | Lưu trữ ảnh (ADR) | Không có ảnh; `coverPlaceType` thay ảnh bìa |
| CQ-CM-03 | Bảng tin có xếp theo người mình theo dõi (tab "Bạn bè") không | v0.1 chỉ mới nhất trước; thêm `?following=true` khi chốt (additive) |
| CQ-CM-04 | Ngưỡng `COMMON_RATE_LIMITED` cho đăng bài, bình luận | Theo OQ-16 |
