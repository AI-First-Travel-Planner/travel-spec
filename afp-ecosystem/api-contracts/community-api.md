---
version: v0.7
status: signed
provider: afp-backend
consumers: [afp-app]
---
# community-api.md

> Contract cho khám phá và cộng đồng theo nghiệp vụ RD (`travel-connect/docs/rd-spec/PRD.md` v0.7, Sang duyệt 15/12/2026, nhóm E và FR-CD-48), phần không cần ảnh, từ v0.2 ảnh đại diện, từ v0.3 bài check-in: trang cá nhân, theo dõi, chặn, ẩn, báo cáo, chia sẻ chuyến đi, bảng tin, thích, bình luận, lưu, chép chuyến, chấm sao địa điểm.
> Phiếu: [CR-007](../cr/CR-007-social-community.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1. Kiểu `Day`, `Activity`, `CostEstimate`: [`itinerary-api.md`](./itinerary-api.md) §3. Kiểu `Place`: [`place-api.md`](./place-api.md) §3.1.

## 1. Phạm vi

### 1.1 Có trong v0.1

| FR (RD PRD) | Nội dung | Endpoint | Màn |
|---|---|---|---|
| FR-KP-68 | Trang cá nhân: tên hiển thị, tên người dùng duy nhất, giới thiệu; ảnh đại diện (từ v0.2) | §2.1 | RD-36 |
| FR-KP-69 | Theo dõi một chiều | §2.2 | RD-36, RD-08 |
| FR-KP-70 | Trang người khác: hồ sơ, chuyến được chia sẻ | §2.1, §2.6 | RD-08 |
| FR-KP-71 | Ẩn bài, ẩn mọi bài của một người, chặn, bỏ chặn, báo cáo người, chuyến được chia sẻ, bình luận | §2.3, §2.4 | RD-08, RD-09, RD-10, RD-47 |
| FR-CD-48 | Chia sẻ chuyến: Riêng tư · Chỉ link · Công khai, chọn phần người xem thấy, đổi link | §2.5 | RD-14 |
| FR-KP-64 | Xem chuyến được chia sẻ, chép nguyên thành chuyến của mình | §2.6, §2.9 | RD-10 |
| FR-KP-61 | Bảng tin Khám phá: tab Dành cho bạn, tab Bạn bè | §2.7 | RD-60, RD-01 |
| FR-KP-63 | Bình luận một tầng trả lời, thích bài, thích bình luận, xoá | §2.8 | RD-09, RD-10 |
| FR-KP-59 | Đã lưu: địa điểm kèm ghi chú, chuyến được chia sẻ | §2.10 | RD-36, RD-06 |
| FR-KP-60 | Chấm sao, viết đánh giá địa điểm; chuyến công khai có ghé nơi này | §2.11 | RD-06 |
| FR-KP-62 | Check-in (từ v0.3): gợi ý nơi, đăng, sửa, xoá bài; bài hiện ở bảng tin, trang cá nhân; thích, bình luận, lưu, ẩn, báo cáo như chuyến được chia sẻ | §2.12, §2.7, §2.8, §2.10 | RD-50, RD-09, RD-08, RD-60 |
| FR-KP-62, FR-CD-44 | Gắn, gỡ chuyến của bài check-in; ảnh vào Kỷ niệm, chi phí vào Chi tiêu của chuyến (từ v0.6) | §2.12, §2.13 | RD-50, RD-09, RD-11h |

Contract này **không gọi AI**. Dữ liệu gửi cho nhà cung cấp ngoài: ở `place-suggestions` (§2.12, từ v0.7): vị trí đã làm tròn và chữ đang gõ, để lấy `currentArea`, `areaPlaces`.

### 1.2 Chưa có trong v0.1

| Phần | Vì sao | Khi nào |
|---|---|---|
| Tải ảnh thẳng vào Kỷ niệm, đặt tiêu đề và lời kể cho ảnh, bỏ một ảnh khỏi Kỷ niệm mà vẫn giữ ở bài (FR-CD-44) | v0.6 chỉ có ảnh từ bài check-in | Bản sau: thêm nguồn `upload`, additive |
| Tab "Nơi đang ở" của bảng tin | Theo CR-018 | Bản sau |
| Thông báo "bài mới của người mình theo dõi", tự dịch lời kể | Ngoài phần check-in cốt lõi | Bản sau |
| Nhờ AI chỉnh chuyến được chia sẻ (AC-KP-64.3) | Cần `planner` nhận lịch gốc làm đầu vào | Đổi `itinerary-api.md` riêng |
| Xử lý báo cáo, khoá tài khoản (AD-02 → AD-04) | Mặt quản trị | Contract quản trị riêng; v0.1 chỉ nhận báo cáo |
| Gửi bài cho bạn bè, nhóm (AC-KP-63.4), trò chuyện (FR-KP-72, 73) | Cần chat, đồng bộ tức thì (FR-NN-89) | Contract riêng |
| Thêm nơi trong bài vào chuyến (AC-KP-63.3) | App làm được bằng `place.placeId` của bài và `itinerary-api.md` | Không cần endpoint riêng |
| Liên kết mạng xã hội, bản đồ thành phố đã tới | Cần CR (FR-KP-68) · làm sau bài check-in | Theo CR / bản sau |
| Dòng "Nghỉ đêm: {chỗ ở}" và "Đã chi {tiền}" của RD-10 | Lịch trình chưa lưu chỗ ở đã chọn (chỉ có gợi ý lưu trú); chưa có tính năng ghi chi tiêu. AC-CD-48.3: chưa có số đã chi ⇒ dùng ước tính, nên v0.1 chỉ trả `costEstimate` | Khi có chỗ ở đã chọn và ghi chi tiêu: thêm field additive vào `SharedTrip` |
| Tìm tổng hợp, bản đồ khám phá, sự kiện, tự dịch, đóng góp địa điểm (FR-KP-65 → 67, 74, 75, 78) | Cần CR hoặc nhóm khác | Contract riêng |

### 1.3 Điều kiện bật cho người dùng

Contract ký được trước; Backend làm được trước. App chỉ **mở cho người dùng** từng mức khi đủ điều kiện:

| Tính năng | Điều kiện bật | Vì sao |
|---|---|---|
| Mức `public` của chuyến và của bài check-in (đăng lên Khám phá), bình luận | Đã có contract quản trị: hàng chờ báo cáo, xử lý (AD-02, AD-03) và thông báo kết quả cho người báo (AC-KP-71.4, AC-QT-80.4) | FR-KP-71 Must: báo cáo phải có người xử lý |
| Mức `link` | Trang web chờ `/s/{linkToken}` (§3.12) đã chạy ở môi trường đó, `WEB_BASE_URL` đã đặt | Link gửi ra ngoài phải mở được (R-08.4, AC-CD-48.6) |

Chưa đủ điều kiện ⇒ App ẩn lựa chọn đó; Backend không chặn bằng mã lỗi riêng.

## 2. Endpoint

Mọi endpoint: **Auth** Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách có `pagination` (`limit` 1–50, mặc định 20; `offset` ≥ 0); tham số sai ⇒ `422 COMMON_VALIDATION_FAILED`.

**Quy tắc xem chung**
- **Chặn (R-12.1):** A chặn B hoặc B chặn A ⇒ hai người không thấy hồ sơ, chuyến được chia sẻ, bình luận, đánh giá của nhau; mọi danh sách đều lọc bỏ. Gọi thẳng theo id ⇒ `404 *_NOT_FOUND`. Riêng người chặn mở hồ sơ người bị chặn ⇒ §2.1 trả hồ sơ rút gọn để bỏ chặn (RD-08k).
- **Không lộ tồn tại:** đối tượng không được xem trả `404 *_NOT_FOUND` như không tồn tại (`account-api.md` §4.1).
- **Hồ sơ riêng tư (R-12.4, AC-KP-68.4):** hồ sơ mới `profileVisibility = private`. Người khác chỉ thấy phần tối thiểu (`ProfileSummary`, §3.2) để tìm và mời vào chuyến. Bio, số đếm, danh sách theo dõi, danh sách chuyến trên trang cá nhân chỉ chủ hồ sơ thấy. Theo dõi không cần duyệt, nên người theo dõi cũng chỉ thấy phần tối thiểu. Quy tắc này áp như nhau cho tra theo id, theo username và mọi danh sách. Chuyến đã chia sẻ `public` vẫn hiện trên bảng tin: mức xem của chuyến chọn riêng (§2.5).
- **Quyền trên chuyến được chia sẻ:** một kiểm tra dùng chung cho xem (§2.6), thích, bình luận (§2.8), chép (§2.9), lưu (§2.10). Người gọi có quyền khi: là chủ chuyến; hoặc `level = public`; hoặc `level = link` và người gọi đã mở bằng `by-link` với **link hiện tại**. Backend ghi quyền mở bằng link theo cặp (tài khoản, `linkToken`). Đổi link (§2.5 link-rotation) hoặc về `private` ⇒ mọi quyền theo link cũ hết hiệu lực. Chuyển `public` → `link` ⇒ ai chưa mở bằng link hiện tại mất quyền; bình luận, lượt thích, lượt lưu của họ giữ trong dữ liệu nhưng không hiện với họ, quay lại khi có quyền. Không có quyền ⇒ `404 *_NOT_FOUND`.
- **Quyền trên bài check-in** (từ v0.3): người gọi xem được khi là tác giả; hoặc không chặn hai chiều và (`visibility = public`; hoặc `visibility = followers` và người gọi **đang theo dõi** tác giả, CQ-CM-03). `private` chỉ tác giả. Áp như nhau cho xem, thích, bình luận, lưu, ẩn, báo cáo. Không có quyền ⇒ `404 COMMUNITY_POST_NOT_FOUND`. Mất quyền (bỏ theo dõi, đổi mức xem) ⇒ như chuyến được chia sẻ: thích, bình luận, lượt lưu giữ trong dữ liệu nhưng không hiện với người đó.
- **Không bao giờ trả cho người khác:** ghi chú chuyến, việc cần làm, tên thành viên, từng khoản chi, email, số điện thoại, `version` lịch trình (R-08.7, RD-14c).

### 2.1 Trang cá nhân

#### `GET` · `PUT /api/app/v1/community/me/profile`

- **GET `200`:** `Profile` (§3.1) của mình. Chưa từng lưu ⇒ `username`, `bio` là `null`; `displayName` là tên của tài khoản (từ v0.1.3, `account-api.md` v1.2 §3.1), `null` khi tài khoản chưa đặt tên.
- **PUT request** (thay cả hồ sơ):

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `displayName` | string | ✔ | Cắt khoảng trắng hai đầu, 1–50 ký tự. Từ v0.1.3 ghi vào tên của tài khoản (`account-api.md` §2.16): đổi ở đây hay ở `PATCH /account/me` là cùng một tên |
| `username` | string | ✔ | 3–30 ký tự `a-z`, `0-9`, `_`; Backend đổi chữ hoa thành thường; duy nhất (R-12.4) |
| `bio` | string | — | ≤ 280 ký tự; vắng hoặc `null` ⇒ xoá |
| `profileVisibility` | enum | — | `private` · `public`; vắng ⇒ giữ giá trị cũ; hồ sơ mới `private` (AC-KP-68.4) |

- **PUT `200`:** `Profile`.
- **Lỗi:** `409 COMMUNITY_USERNAME_TAKEN` · `422 COMMON_VALIDATION_FAILED` (fieldError `displayName`, `username`, `bio`).
- **Idempotency:** PUT tự idempotent.

#### `PUT` · `DELETE /api/app/v1/community/me/profile/avatar`

Từ v0.2. Đặt, đổi hoặc bỏ ảnh đại diện của mình (AC-KP-68.5). Ảnh tải trước theo `media-api.md` §2.1, §2.2.

- **PUT request:** `{ "mediaId": "01900000-0000-7000-8000-0000000f0101" }`. **Response `200`:** `Profile` (§3.1) có `avatar` mới.
- **DELETE:** không có body. **Response `200`:** `Profile` với `avatar = null`. Đang không có ảnh vẫn trả `200`.
- **Quy tắc:**
  1. Chỉ nhận ảnh của chính người gọi, `kind = avatar`, `status = ready`.
  2. Chưa đặt `username` vẫn đổi được ảnh; hồ sơ giữ `profileVisibility = private`.
  3. Gửi lại đúng ảnh đang dùng ⇒ `200`, không đổi gì.
  4. Đổi hoặc bỏ ảnh ⇒ hồ sơ thôi giữ ảnh cũ nhưng **không xoá ngay**: trong ít nhất 24 giờ, `PUT` lại `mediaId` cũ ("Hoàn tác", RD-36) vẫn `200`. Sau đó ảnh bị xoá theo `media-api.md` §1.3.
  5. `PUT /community/me/profile` không đổi ảnh.
- **Lỗi** (mã `MEDIA_*`: `media-api.md` §4), kiểm theo thứ tự trong bảng:

| Mã | HTTP | Khi nào |
|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | Thiếu `mediaId` hoặc không phải UUID (fieldError `mediaId`) |
| `MEDIA_NOT_FOUND` | 404 | Không có ảnh, ảnh của người khác, ảnh đã xoá |
| `MEDIA_KIND_MISMATCH` | 422 | `kind` khác `avatar` |
| `MEDIA_REJECTED` | 422 | Ảnh không đạt kiểm nội dung (`rejectionReason = moderation_failed`) |
| `MEDIA_NOT_READY` | 409 | Mọi trường hợp còn lại mà `status` khác `ready` |

- **Idempotency:** PUT và DELETE tự idempotent, không cần `Idempotency-Key`.

#### `GET /api/app/v1/community/usernames/{username}/availability`

- **Mục đích:** báo "Tên này đã có người dùng" ngay khi gõ (RD-36g).
- **Response `200`:** `{ "username": "binh_ng", "isAvailable": false }`. Tên đang là của chính mình ⇒ `true`. Sai định dạng ⇒ `422 COMMON_VALIDATION_FAILED`.

#### `GET /api/app/v1/community/profiles/{accountId}` · `GET /api/app/v1/community/profiles/by-username/{username}`

- **Response `200`:** `Profile`. Hồ sơ `private` và người gọi không phải chủ ⇒ `bio`, `followerCount`, `followingCount`, `likeCount` là `null`, `profileVisibility = private`; App hiện "Tài khoản riêng tư". Người gọi đã chặn người này ⇒ `Profile` rút gọn: chỉ `accountId`, `displayName`, `username`, `isBlocked = true`; số đếm và `avatar` là `null`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` (không có, đã xoá, hoặc người này chặn người gọi).

#### `GET /api/app/v1/community/profiles/search` — tìm người (từ v0.5)

- **Query:** `q` 2–50 ký tự sau khi bỏ khoảng trắng hai đầu và một "@" ở đầu, không phân biệt hoa thường, dấu; `limit` 1–50 (mặc định 20), `offset` (mặc định 0).
- **Response `200`:** `ProfileSummary[]` (§3.2) + `pagination`.
- **Khớp:** tên người dùng hoặc tên hiển thị có chứa `q`, chỉ với hồ sơ `public`. Hồ sơ `private` chỉ ra khi `q` đúng cả tên người dùng.
- **Không có:** chính mình; người đã chặn nhau với mình, bên nào chặn cũng vậy (R-12.1).
- **Thứ tự:** đúng cả tên người dùng, rồi tên bắt đầu bằng `q`, rồi có chứa `q`. Trong mỗi nhóm, người mình theo dõi hoặc theo dõi mình lên trước, rồi theo tên.
- **Lỗi:** `422 COMMON_VALIDATION_FAILED` (`q`, `limit`, `offset`) · `429 COMMON_RATE_LIMITED` kèm `Retry-After` khi quá 60 lượt trong 60 giây.
- Không ghi log `q`, tên và tên người dùng.

### 2.2 Theo dõi

#### `PUT` · `DELETE /api/app/v1/community/profiles/{accountId}/follow`

- Một chiều, không cần người kia đồng ý. Lặp lại không tăng số.
- **Response `200`:** PUT `{ "isFollowing": true, "followerCount": 12 }` · DELETE `{ "isFollowing": false, "followerCount": 11 }`. Hồ sơ `private` ⇒ `followerCount` là `null`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `422 COMMUNITY_FOLLOW_SELF` · `409 COMMUNITY_BLOCKED` (đang chặn người này, bỏ chặn trước).

#### `GET /api/app/v1/community/profiles/{accountId}/followers` · `…/following`

- **Response `200`:** danh sách `ProfileSummary` (§3.2), mới theo dõi trước, + `pagination`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `403 COMMUNITY_PROFILE_PRIVATE` (hồ sơ `private`, người gọi không phải chủ).
- AC-KP-69.1 (dòng vẫn giữ sau khi bỏ theo dõi) là việc của App: App giữ dòng đã tải, không tải lại danh sách.

### 2.3 Chặn, ẩn

#### `PUT` · `DELETE /api/app/v1/community/blocks/{accountId}` · `GET /api/app/v1/community/me/blocks`

- **PUT:** chặn. Bỏ theo dõi luôn hai chiều (AC-KP-69.2). Người bị chặn không được báo. **DELETE:** bỏ chặn, không tự theo dõi lại.
- **Response `200`:** PUT `{ "isBlocked": true }` · DELETE `{ "isBlocked": false }`. **GET `200`:** danh sách `ProfileSummary`, chặn gần nhất trước (RD-47e).
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `422 COMMUNITY_BLOCK_SELF`.

#### `PUT` · `DELETE /api/app/v1/community/hidden-posts/{postId}` · `PUT` · `DELETE /api/app/v1/community/hidden-authors/{accountId}`

- Ẩn một bài hoặc mọi bài của một người khỏi bảng tin của mình (AC-KP-61.3). Chỉ ảnh hưởng người gọi. DELETE là "Hoàn tác" hoặc "Hiện lại".
- **Response `200`:** PUT `{ "isHidden": true }` · DELETE `{ "isHidden": false }`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` · `404 COMMUNITY_PROFILE_NOT_FOUND`.

### 2.4 `POST /api/app/v1/community/reports` — báo cáo

- **Header:** `Idempotency-Key` bắt buộc.
- **Request:** `{ "targetType": "post", "targetId": "…", "reason": "offensive" }` — `targetType` ∈ `account` · `post` · `comment`; `reason` theo §3.7.
- **Hành vi:** báo cáo vào hàng chờ quản trị (R-12.2). Người bị báo không biết ai báo. Cùng người báo, cùng đối tượng lần hai ⇒ trả lại báo cáo cũ, không tạo bản thứ hai. Bình luận mình đã báo cáo không còn hiện với mình (RD-09h).
- **Response `201`** (`200` khi đã báo trước đó): `{ "reportId": "…", "createdAt": "…" }`.
- **Lỗi:** `404 COMMUNITY_REPORT_TARGET_NOT_FOUND` · `422 COMMUNITY_REPORT_SELF` · `422 COMMON_VALIDATION_FAILED` · `COMMON_IDEMPOTENCY_*`.

### 2.5 Chia sẻ chuyến đi (FR-CD-48)

#### `GET` · `PUT /api/app/v1/community/trips/{tripId}/share`

- **Quyền:** chỉ chủ chuyến. Chuyến không thuộc người gọi ⇒ `404 TRIP_NOT_FOUND`.
- **GET `200`:** `TripShare` (§3.3). Chuyến chưa từng chia sẻ ⇒ `level = private` (R-08.1).
- **PUT request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `level` | enum | ✔ | `private` · `link` · `public` |
| `showDates` | boolean | — | Vắng ⇒ giữ giá trị cũ; lần đầu ⇒ `false` (RD-14: bật link lần đầu thì các công tắc đều tắt) |
| `showCost` | boolean | — | Như trên |
| `caption` | string | — | ≤ 300 ký tự, lời kể khi đăng lên Khám phá; `null` ⇒ xoá |

- **Hành vi:**
  - `private`: link cũ hết hiệu lực ngay, bài rời Khám phá, người khác nhận `404` (R-08.3).
  - `link`: có `linkToken`; ai đăng nhập và có link thì xem được (R-08.4). Từ `private` chuyển sang ⇒ link **mới**.
  - `public`: như `link`, thêm bài trên Khám phá, ai đăng nhập cũng xem được.
  - Bài **dựng thẳng từ chuyến**: luôn khớp lịch trình và mức xem hiện tại, không chụp bản sao (R-08.2, AC-CD-48.4).
- **Response PUT `200`:** `TripShare`.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `409 COMMUNITY_TRIP_NOT_SHAREABLE` (chưa có lịch trình, AC-CD-48.5) · `422 COMMON_VALIDATION_FAILED`.
- **Idempotency:** PUT tự idempotent.

#### `POST /api/app/v1/community/trips/{tripId}/share/link-rotation` — đổi link khác

- **Header:** `Idempotency-Key` bắt buộc. Chỉ khi `level` khác `private`.
- **Response `200`:** `TripShare` với `linkToken` mới; link cũ hết hiệu lực.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `409 COMMUNITY_SHARE_PRIVATE`.

#### `GET /api/app/v1/community/me/shares`

- **Mục đích:** nhãn mức xem cho từng chuyến ở RD-36 thẻ Chuyến đi; và lời nhắc "Chuyến này đang chia sẻ, người xem sẽ thấy thay đổi" khi sửa lịch một chuyến `link` hoặc `public` (Bình chốt 17/12/2026).
- **Response `200`:** danh sách `{ tripId, sharedTripId, level }` cho mọi chuyến của mình có `level` khác `private`, + `pagination`.

### 2.6 Xem chuyến được chia sẻ

#### `GET /api/app/v1/community/shared-trips/{sharedTripId}` · `GET /api/app/v1/community/shared-trips/by-link/{linkToken}`

- **Quyền xem:** theo "Quyền trên chuyến được chia sẻ" (§2). `by-link` với link hiện tại ⇒ ghi quyền cho người gọi rồi trả chuyến; sau đó gọi theo id được tới khi link đổi hoặc chuyến về `private`. Chặn ⇒ `404`.
- **Response `200`:** `SharedTrip` (§3.4), đọc từ lịch trình **hiện tại**.
- **Lỗi:** `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` (không có, link đã đổi, hoặc chuyến về riêng tư).

#### `GET /api/app/v1/community/profiles/{accountId}/shared-trips`

- **Response `200`:** danh sách `SharedTripSummary` (§3.5) `public` của người đó, mới cập nhật trước, + `pagination`. Người gọi là chính họ ⇒ có cả `link`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `403 COMMUNITY_PROFILE_PRIVATE`.

### 2.7 `GET /api/app/v1/community/feed` — bảng tin Khám phá

- **Query:** `tab` ∈ `for_you` · `following` (bắt buộc); `destinationId` (tuỳ chọn); `limit`, `offset`.
  - `for_you`: chuyến `public` và bài check-in `public` của mọi người, mới đăng hoặc mới cập nhật trước. ⏳ quyết-định-tạm: chưa cá nhân hoá (CQ-CM-02).
  - `following`: chuyến `public`, bài check-in `public` và `followers` của người mình theo dõi, mới trước (AC-KP-61.2).
  - `destinationId`: chuyến có điểm đến này, bài check-in ở nơi thuộc điểm đến này. Bài ở nơi tự thêm không có điểm đến thì không ra khi lọc.
  - Xếp chung hai loại: chuyến theo lần đổi chia sẻ gần nhất, bài check-in theo `createdAt`. Sửa bài check-in không đẩy bài lên đầu.
- **Lọc bỏ:** bài đã ẩn, người đã ẩn, chặn hai chiều; tab `following` bỏ chuyến, bài của chính mình.
- **Response `200`:** danh sách `FeedItem` (§3.8) + `pagination`. `kind` lạ ⇒ App bỏ mục đó, vẫn đếm `offset` theo `pagination` (số mục hiện được có thể ít hơn `limit`).

### 2.8 Thích, bình luận

`{postId}` là `sharedTripId` hoặc, từ v0.3, id bài check-in. Mọi endpoint §2.8 dùng quyền của loại bài đó (§2); `{postId}` ở §2.3 (ẩn bài) và `targetId` của báo cáo `post` cũng vậy. Không có quyền ⇒ `404 COMMUNITY_POST_NOT_FOUND`.

#### `PUT` · `DELETE /api/app/v1/community/posts/{postId}/like`

- Lặp lại không tăng số. **Response `200`:** PUT `{ "isLiked": true, "likeCount": 31 }` · DELETE `{ "isLiked": false, "likeCount": 30 }`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND`.

#### `GET` · `POST /api/app/v1/community/posts/{postId}/comments`

- **GET `200`:** danh sách `Comment` (§3.6) gốc, cũ trước; mỗi bình luận có `replies` (cũ trước, tối đa 50). `pagination` tính trên bình luận gốc.
- **POST request:** `{ "content": "…", "replyToCommentId": null }` — 1–300 ký tự sau khi cắt khoảng trắng. Trả lời một câu trả lời ⇒ Backend gắn vào bình luận gốc của nó, chỉ thụt một tầng (AC-KP-63.1). **Header** `Idempotency-Key` bắt buộc.
- **POST `201`:** `Comment`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` · `422 COMMUNITY_COMMENT_PARENT_INVALID` · `422 COMMON_VALIDATION_FAILED` · `COMMON_IDEMPOTENCY_*`.

#### `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}`

- Người viết hoặc chủ bài. Xoá bình luận gốc ⇒ câu trả lời của nó cũng không hiện (AC-KP-63.2).
- **Response `200`:** `{ "deletedAt": "…" }`. **Lỗi:** `404 COMMUNITY_COMMENT_NOT_FOUND`.

#### `PUT` · `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}/like`

- **Response `200`:** PUT `{ "isLiked": true, "likeCount": 3 }` · DELETE `{ "isLiked": false, "likeCount": 2 }`. **Lỗi:** `404 COMMUNITY_COMMENT_NOT_FOUND`.

### 2.9 `POST /api/app/v1/community/shared-trips/{sharedTripId}/copies` — chép nguyên lịch

- **Header:** `Idempotency-Key` bắt buộc. **Quyền:** "Quyền trên chuyến được chia sẻ" (§2).
- **Request:** `{ "startDate": "2027-01-10", "budgetVnd": 8000000, "travelerCount": 2 }` — App hỏi trước khi gọi, theo RD-31 (chuyến luôn có ngày và ngân sách, `trip-api.md` §2). `startDate`, `budgetVnd` bắt buộc; `travelerCount` không bắt buộc. Người đăng bật `showDates` ⇒ App điền sẵn ngày gốc nếu chưa qua.
- **Hành vi:** tạo chuyến mới của người gọi, cùng điểm đến, số ngày, lịch trình (ngày theo thứ tự, hoạt động, giờ). Chỉ chép phần người xem thấy trong `SharedTrip.itinerary`: ngày, hoạt động đã xếp giờ, nơi; không chép gợi ý chưa xếp giờ, gợi ý lưu trú, gợi ý ăn uống, nơi tự thêm (từ v0.1.4, §3.4). Lịch trình mới đọc qua `itinerary-api.md` như lịch tự tạo, `sourceOptionKind = valid`. Backend xếp ngày thứ i của lịch gốc vào `startDate + i − 1`; `endDate` tính theo số ngày. Kiểm hợp lệ như tạo chuyến (`trip-api.md` §2): `startDate` trước hôm nay ⇒ `TRIP_START_DATE_IN_PAST`; ngân sách sai ⇒ fieldError của `budgetVnd`. Chuyến mới `private`. Đã chép chuyến này rồi ⇒ trả chuyến đã chép, không tạo bản trùng, bỏ qua request (R-08.5).
- **Response `201`** (tạo mới): `{ "tripId": "…", "isNew": true }` · **`200`** (đã chép trước): `{ "tripId": "…", "isNew": false }`.
- **Lỗi:** `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` · `409 COMMUNITY_COPY_NO_ITINERARY` (người gọi xem được chuyến nhưng chuyến không còn lịch trình; chỉ với lần chép mới, đã chép trước đó vẫn trả `200`) · `422 COMMUNITY_COPY_OWN_TRIP` · `422 TRIP_VALIDATION_FAILED` + `details.fieldErrors` · `COMMON_IDEMPOTENCY_*`.

### 2.10 Đã lưu (FR-KP-59)

#### `PUT` · `DELETE /api/app/v1/community/me/saved/places/{placeId}`

- **PUT request:** `{ "note": "Đi buổi sáng" }` — `note` ≤ 200 ký tự, không bắt buộc. PUT lại ⇒ thay ghi chú.
- **Response `200`:** `SavedItem` (§3.9). **Lỗi:** `404 COMMUNITY_PLACE_NOT_FOUND`.

#### `PUT` · `DELETE /api/app/v1/community/me/saved/shared-trips/{sharedTripId}`

- **Quyền:** "Quyền trên chuyến được chia sẻ" (§2), áp cho cả PUT và DELETE: mất quyền ⇒ `404`; mục đó đã không hiện ở `GET /me/saved`. **Response `200`:** PUT `SavedItem` · DELETE `{ "isSaved": false }`. **Lỗi:** `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` · `422 COMMUNITY_SAVE_OWN_TRIP`.

#### `PUT` · `DELETE /api/app/v1/community/me/saved/check-ins/{postId}`

- Từ v0.3. **Quyền:** "Quyền trên bài check-in" (§2), áp cho cả PUT và DELETE. **Response `200`:** PUT `SavedItem` · DELETE `{ "isSaved": false }`. Lưu lặp lại giữ `savedAt` cũ. **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` · `422 COMMUNITY_SAVE_OWN_POST`.

#### `GET /api/app/v1/community/me/saved`

- **Query:** `kind` ∈ `place` · `shared_trip` · `check_in` (bắt buộc; `check_in` từ v0.3).
- **Response `200`:** danh sách `SavedItem`, lưu gần nhất trước, + `pagination`. Nội dung đã về riêng tư, bị gỡ, hoặc người đăng chặn mình ⇒ không hiện (AC-KP-59.3).

### 2.11 Chấm sao địa điểm (FR-KP-60)

#### `GET /api/app/v1/community/places/{placeId}/reviews`

- **Response `200`:** danh sách `Review` (§3.10), mới trước, + `pagination`.

#### `GET /api/app/v1/community/places/{placeId}/review-summary`

- **Response `200`:** `ReviewSummary` (§3.11).

#### `PUT` · `DELETE /api/app/v1/community/places/{placeId}/reviews/me`

- **PUT request:** `{ "stars": 4, "content": "…" }` — `stars` số nguyên 1–5; `content` ≤ 1000 ký tự, không bắt buộc.
- **Hành vi:** chưa có ⇒ tạo (`201`); có rồi ⇒ thay (`200`). Mỗi người một đánh giá mỗi nơi.
- **DELETE `200`:** `{ "deletedAt": "…" }`; điểm chung tính lại (AC-KP-60.2). Chưa có ⇒ `404 COMMUNITY_REVIEW_NOT_FOUND`.

#### `GET /api/app/v1/community/places/{placeId}/shared-trips`

- **Mục đích:** "Có trong lịch trình của ai" (RD-06l, AC-KP-60.3).
- **Response `200`:** danh sách `SharedTripSummary` của chuyến `public` có hoạt động ở nơi này, + `pagination`; chuyến của mình chỉ khi đã `public`.

Mọi endpoint §2.11: `404 COMMUNITY_PLACE_NOT_FOUND` khi nơi không có trong dữ liệu điểm đến hoặc đã ngừng dùng.

### 2.12 Check-in (FR-KP-62, từ v0.3)

Ảnh tải trước theo `media-api.md` §2.1, §2.2 với `kind = checkin`.

**Vị trí** (`location`): App chỉ gửi khi người dùng đã cho phép và bấm vào tính năng. Backend chỉ dùng trong lời gọi: **không lưu, không ghi log**. Từ v0.7, ở `place-suggestions` Backend làm tròn còn 3 chữ số thập phân (khoảng 110 m) rồi gửi Vietmap để lấy tên khu vực và tên nơi gần đó (ADR-E05 S30–S34). `lat` từ −90 tới 90, `lng` từ −180 tới 180; thiếu một trong hai hoặc ngoài khoảng ⇒ `422` tại `location`.

#### `POST /api/app/v1/community/checkin/place-suggestions` — gợi ý nơi

Đọc, không cần `Idempotency-Key`; dùng POST để vị trí không nằm trong URL.

- **Request:** `{ "location": { "lat": 16.0678, "lng": 108.2208 }, "q": null, "limit": 20 }`. Mọi field không bắt buộc. `q` 2–100 ký tự sau khi cắt khoảng trắng; `limit` 1–30, mặc định 20, áp cho từng nhóm.
- **Response `200`:** `{ todayPlaces, nearbyPlaces, searchResults, suggestedTripId, currentArea, areaPlaces }`, ba nhóm đầu là `PlaceSuggestion[]` (§3.16). `suggestedTripId` (từ v0.6): chuyến đang đi mà người gọi gắn bài được, để App gắn sẵn: chuyến của nơi đầu trong `todayPlaces`, không có thì chuyến đi qua điểm đến của nơi đầu trong `nearbyPlaces`; không có ⇒ `null`. Chỉ là gợi ý, người dùng đổi hoặc bỏ được.
  1. `todayPlaces`: nơi trong lịch trình **hôm nay** (giờ Việt Nam) của các chuyến đang đi của người gọi, theo giờ; một nơi chỉ hiện một lần. Không có ⇒ `[]`.
  2. `nearbyPlaces`: nơi trong 2 km quanh `location`, gần trước (CQ-E06). Không có `location` ⇒ `[]`.
  3. `searchResults`: khi có `q`: nơi có tên chứa `q`, không phân biệt hoa thường và dấu, mọi điểm đến; tên bắt đầu bằng `q` trước. Không có `q` ⇒ `[]`.
  4. `currentArea` (từ v0.7): `{ name }` hoặc `null` — khu vực của `location`, gồm phường, xã và tỉnh, thành phố, ví dụ "Phường Dĩ An, Thành phố Hồ Chí Minh"; 1–100 ký tự, không có số nhà, tên đường. `null` khi không có `location`, khi có `q`, khi ngoài vùng có dữ liệu, khi dịch vụ lỗi, quá 2 giây hoặc hết hạn mức; các nhóm khác vẫn trả đủ, không có mã lỗi riêng. App dùng làm `custom.name` khi người dùng chọn "Vị trí hiện tại".
  5. `areaPlaces` (từ v0.7): `[{ name, distanceMeters }]`, tối đa 10, gần trước — tên nơi quanh `location` từ Vietmap, **không có `placeId`**; `distanceMeters` làm tròn 10 m. App đăng bằng `custom.name`.
     - Không có `q`: quán ăn, quán cà phê trong 500 m. Có `q` từ 2 ký tự: nơi mọi loại hợp với `q` trong 2 km.
     - Bỏ nơi trùng tên với nơi đã có ở `todayPlaces`, `nearbyPlaces`, `searchResults` của lời gọi (không phân biệt hoa thường, dấu); trùng tên nhau thì giữ nơi gần nhất.
     - `[]` khi không có `location`, không thấy nơi nào, dịch vụ lỗi, quá giờ hoặc hết hạn mức. App chờ 300 ms sau phím cuối rồi mới gọi.
  6. Ba nhóm đầu chỉ có nơi trong dữ liệu địa điểm và đang dùng; nơi tự thêm (`Place.origin` khác `catalog`) không có.
- **Lỗi:** `422 COMMON_VALIDATION_FAILED` (`q`, `limit`, `location`).

#### `POST /api/app/v1/community/posts` — đăng bài

- **Header:** `Idempotency-Key` bắt buộc.
- **Request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `placeId` | UUIDv7 | khi không có `custom` | Nơi trong dữ liệu địa điểm, đang dùng |
| `custom` | `{ name, coordinates }` | khi không có `placeId` | Từ v0.7, **nơi tự thêm**. `name` 1–100 ký tự sau khi cắt khoảng trắng, một dòng. `coordinates` `{ lat, lng }` hoặc `null`: chỗ ghim hoặc vị trí vừa đọc, chỉ dùng trong lời gọi để biết điểm đến |
| `mediaIds` | UUIDv7[] | ✔ | 1–6 ảnh, không trùng, theo thứ tự hiện; ảnh của người gọi, `kind = checkin`, `ready`, chưa dùng ở bài khác |
| `story` | string | — | ≤ 2.000 ký tự sau khi cắt khoảng trắng (CQ-E03); rỗng ⇒ `null`. Chỉ giữ `**đậm**`, `*nghiêng*`, danh sách `- ` và xuống dòng; định dạng Markdown, thẻ HTML khác bị bỏ, giữ chữ (AC-KP-62.6) |
| `ratings` | `FourRatings` (§3.15) | — | Mỗi mặt số nguyên 1–5 hoặc `null`; `food` chỉ khi nơi là `dining` (AC-KP-62.4) |
| `costVnd` | integer | — | 1 → 10.000.000.000. Người xem được bài đều thấy |
| `visibility` | enum | ✔ | `public` · `followers` · `private` |
| `visitedOn` | `YYYY-MM-DD` | — | Không sau hôm nay (giờ Việt Nam); vắng ⇒ hôm nay |
| `location` | `{ lat, lng }` | — | Chỉ để tính `isVerified` |
| `tripId` | UUIDv7 | — | Từ v0.6. Chuyến đã bắt đầu, người gọi là Trưởng nhóm hoặc Người sửa |

```json
{ "placeId": "01900000-0000-7000-8000-0000000e0101", "mediaIds": ["01900000-0000-7000-8000-0000000e0301"],
  "story": "Mì Quảng **rất đậm vị**, đi sớm đỡ đông.", "ratings": { "food": 5, "price": 4, "space": 3, "service": 4 },
  "costVnd": 60000, "visibility": "public", "visitedOn": null, "location": { "lat": 16.0679, "lng": 108.2209 },
  "tripId": "01900000-0000-7000-8000-0000000b0001" }
```

- **Response `201`:** `CheckIn` (§3.14), `version = 1`.
- **`isVerified = true`** khi `location` cách nơi không quá **1 km** đường chim bay **và** `visitedOn` là hôm nay (R-09.6). Còn lại `false`, bài vẫn đăng được (AC-KP-62.3). Không đổi khi sửa bài.
- **Nơi tự thêm** (từ v0.7, CR-025): gửi cả `placeId` và `custom`, hoặc không gửi cái nào ⇒ `422` tại `placeId`; sai tên, toạ độ ⇒ `422` tại `custom.name`, `custom.coordinates`.
  - Điểm đến là của nơi gần nhất có trong dữ liệu trong 50 km quanh `custom.coordinates`; không có thì `null`. Toạ độ không lưu, không ghi log, không gửi nhà cung cấp ngoài.
  - `isVerified` luôn `false`. `ratings.food` khác `null` ⇒ `422` tại `ratings.food`.
  - Kèm `tripId`, `costVnd` ⇒ khoản chi nhóm `other`, mô tả là `custom.name`.
  - Không thành địa điểm trong dữ liệu chung: không có trong gợi ý, tìm kiếm, đánh giá, lưu địa điểm. Không đổi được tên khi sửa bài.
- Một bước hỏng ⇒ không tạo gì. Tối đa ⏳ **20 bài mỗi ngày** (giờ Việt Nam) mỗi người, tính các bài đang còn (CQ-CM-07).
- **Gắn chuyến** (từ v0.6, AC-KP-62.5, R-09.7): có `tripId` ⇒ ảnh của bài có trong Kỷ niệm của chuyến (§2.13), và nếu có `costVnd` thì tạo một khoản chi (`expense-api.md` §3.2): số tiền là `costVnd`, mô tả là tên nơi, ngày là `visitedOn`, nhóm `food` · `lodging` · `tickets` theo loại nơi `dining` · `lodging` · `attraction`, người ghi là người đăng. App đọc lại tổng chi ở `expense-api.md` §2.1. Lỗi thêm, kiểm sau lỗi về nơi: `404 TRIP_NOT_FOUND` · `403 TRIP_NOT_EDITOR` · `422 COMMUNITY_TRIP_NOT_STARTED`.
- **Lỗi**, kiểm theo thứ tự: `422 COMMUNITY_PHOTO_LIMIT_EXCEEDED` (quá 6 ảnh) · `422 COMMON_VALIDATION_FAILED` (fieldError `placeId`, `custom.name`, `custom.coordinates`, `mediaIds`, `story`, `ratings.food` …, `costVnd`, `visibility`, `visitedOn`, `location`) · `404 COMMUNITY_PLACE_NOT_FOUND` · `422 COMMON_VALIDATION_FAILED` tại `ratings.food` (nơi không bán đồ ăn) · `429 COMMON_RATE_LIMITED` · `MEDIA_NOT_FOUND`, `MEDIA_KIND_MISMATCH`, `MEDIA_REJECTED`, `MEDIA_NOT_READY`, `409 MEDIA_IN_USE` (ảnh đã ở bài khác) · `COMMON_IDEMPOTENCY_*`.

#### `GET /api/app/v1/community/posts/{postId}` — mở một bài

- Nhận id của cả hai loại bài, để mở từ thông báo (`notification-api.md` §3.3 chỉ có `postId`). **Response `200`:** `FeedItem` (§3.8). **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND`.

#### `PATCH /api/app/v1/community/posts/{postId}` — sửa bài của mình

- **Request:** `version` (integer, bắt buộc) và một phần của `story`, `ratings`, `costVnd`, `visibility`, `mediaIds`. Không gửi ⇒ giữ nguyên; `null` ⇒ xoá giá trị (`visibility`, `mediaIds` không nhận `null`). `ratings` thay cả bốn mặt. `placeId`, `visitedOn` không đổi được, gửi lên thì bỏ qua.
- **Response `200`:** `CheckIn`, `version` tăng 1. `mediaIds` mới thay cả danh sách; ảnh bị bỏ khỏi bài theo `media-api.md` §1.3.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` (không có, của người khác, hoặc là chuyến được chia sẻ) · `409 COMMUNITY_POST_VERSION_CONFLICT` (`details.currentVersion`) · các lỗi trường, ảnh như khi đăng.

- **Bài đang gắn chuyến** (từ v0.6): đổi `mediaIds` thì Kỷ niệm đổi theo. Đổi `costVnd` thì khoản chi của bài đổi theo (tạo, sửa số tiền, xoá khi `null`), trừ khi người dùng đã sửa hoặc xoá khoản đó ở Chi tiêu: khi đó để nguyên (CQ-E07). `tripId` không đổi ở đây, gửi lên thì bỏ qua.

#### `PUT` · `DELETE /api/app/v1/community/posts/{postId}/trip` — gắn, gỡ chuyến (từ v0.6)

- **PUT request:** `{ "tripId": "…" }`. Chuyến **đã bắt đầu** (ngày đi không sau hôm nay, giờ Việt Nam), người gọi là Trưởng nhóm hoặc Người sửa. Làm như khi đăng kèm `tripId`. Đang gắn chuyến khác ⇒ chuyển sang chuyến này, gỡ ở chuyến cũ, trong cùng giao dịch. Đã gắn đúng chuyến ⇒ không đổi gì, không tạo thêm khoản chi.
- **DELETE:** gỡ ảnh của bài khỏi Kỷ niệm và xoá khoản chi do bài tạo, kể cả khoản đã sửa tay (CQ-E07); mục khác của chuyến giữ nguyên. Tác giả gỡ được cả khi đã rời chuyến. Chưa gắn ⇒ không đổi gì.
- **Response `200`:** `CheckIn`; có thay đổi thì `version` tăng 1. Cả hai gọi lại an toàn, không cần `Idempotency-Key`.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` (như `PATCH`) · `409 COMMUNITY_POST_VERSION_CONFLICT` (máy khác vừa đổi chuyến của bài; có thể gặp cả khi sửa, xoá bài) · riêng PUT: `422 COMMON_VALIDATION_FAILED` (`tripId`) · `404 TRIP_NOT_FOUND` · `403 TRIP_NOT_EDITOR` · `422 COMMUNITY_TRIP_NOT_STARTED`.

#### `DELETE /api/app/v1/community/posts/{postId}` — xoá bài của mình

- Bài đang gắn chuyến ⇒ gỡ như `DELETE …/trip` trước (từ v0.6).
- Xoá luôn bình luận, lượt thích, lượt lưu, lượt ẩn của bài; bài thôi giữ ảnh. **Response `200`:** `{ "deletedAt": "…" }`. **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` (như trên; gọi lại sau khi xoá cũng `404`). Chuyến được chia sẻ thì gỡ ở §2.5.

#### `GET /api/app/v1/community/profiles/{accountId}/check-ins`

- **Response `200`:** danh sách `CheckIn` của người đó mà người gọi xem được, mới đăng trước, + `pagination`. Là chính họ ⇒ có cả `private`.
- **Lỗi:** `404 COMMUNITY_PROFILE_NOT_FOUND` · `403 COMMUNITY_PROFILE_PRIVATE` (như `…/shared-trips` §2.6; bài `public` của hồ sơ riêng tư vẫn hiện ở bảng tin).

### 2.13 Kỷ niệm của chuyến (FR-CD-44, từ v0.6)

#### `GET /api/app/v1/trip/trips/{tripId}/memories`

- **Query:** `limit` 1–50 (mặc định 30), `offset`.
- **Response `200`:** danh sách `TripMemory` (§3.17) + `pagination`: ảnh của mọi bài đang gắn chuyến, ngày ghé gần nhất trước, trong một bài theo thứ tự ảnh. Chưa có ⇒ `[]`.
- Mọi thành viên có tài khoản xem được, kể cả ảnh của bài `private` hoặc `followers` (gắn vào chuyến là cho cả nhóm xem ảnh); chỉ có ảnh, tên nơi, ngày, người đăng, không có lời kể, điểm. App nên nói rõ điều này ở chỗ gắn chuyến.
- **Lỗi:** `404 TRIP_NOT_FOUND`.

## 3. Mô hình dữ liệu

### 3.1 `Profile`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `accountId` | UUIDv7 | — | |
| `displayName` | string | ✔ | Tên của tài khoản (từ v0.1.3; trước đó lưu riêng ở hồ sơ cộng đồng), có cả khi chưa lưu hồ sơ cộng đồng. `null` = tài khoản chưa đặt tên; App hiện "Người dùng" |
| `username` | string | ✔ | Không có `@`; `null` = chưa đặt |
| `bio` | string | ✔ | `null` khi hồ sơ `private` và người gọi không phải chủ |
| `profileVisibility` | enum | — | `private` · `public` |
| `followerCount`, `followingCount` | integer | ✔ | `null` khi đã chặn, hoặc hồ sơ `private` và người gọi không phải chủ |
| `likeCount` | integer | ✔ | Tổng lượt thích trên chuyến `public` và, từ v0.3, bài check-in `public` (RD-08); `null` như trên |
| `avatar` | `MediaRef` (`media-api.md` §3.1) | ✔ | Từ v0.2. `null` = chưa có ảnh (App hiện hình mặc định) hoặc một bên đã chặn bên kia. Hồ sơ `private` vẫn trả, như `displayName` (Sang chốt 26/12/2026) |
| `isMe` | boolean | — | |
| `isFollowing` | boolean | — | Mình theo dõi người này |
| `isFollowedBy` | boolean | — | "Đang theo dõi bạn" |
| `isBlocked` | boolean | — | Mình đã chặn người này |
| `isAuthorHidden` | boolean | — | Mình đã ẩn mọi bài của người này |

### 3.2 `ProfileSummary`

`{ accountId, displayName, username, avatar, isFollowing }`.

`avatar` (từ v0.2): `MediaRef | null` như §3.1, kể cả ở `GET /me/blocks` (luôn `null`) và `actor` của `notification-api.md` §3.1. Là tham chiếu tới ảnh hiện tại của người đó, không sao chép: đổi ảnh thì mọi nơi trả ảnh mới (AC-KP-68.5). `url`, `thumbUrl` là URL ký, sinh mỗi lần trả; App không lưu lâu, không ghi log (`media-api.md` §1.3). Gọi lại `POST …/comments` cùng `Idempotency-Key` ⇒ `author.avatar` là ảnh hiện tại.

### 3.3 `TripShare`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `tripId` | UUIDv7 | — | |
| `sharedTripId` | UUIDv7 | ✔ | `null` khi chưa từng chia sẻ |
| `level` | enum | — | `private` · `link` · `public` |
| `linkToken` | string | ✔ | Chỉ khi `level` khác `private`. Chuỗi ngẫu nhiên ≥ 128 bit, base64url |
| `linkUrl` | string | ✔ | Link đầy đủ để chép, gửi (§3.12) |
| `showDates`, `showCost` | boolean | — | |
| `caption` | string | ✔ | |
| `publishedAt` | ISO UTC | ✔ | Lần đầu lên `public` |
| `updatedAt` | ISO UTC | — | |

### 3.4 `SharedTrip`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | `sharedTripId` |
| `author` | `ProfileSummary` | — | |
| `isMine` | boolean | — | |
| `level` | enum | — | `link` · `public` (chủ chuyến thấy cả `private`) |
| `caption` | string | ✔ | |
| `destinations` | `{ id, name }[]` | — | Thứ tự chuyến đi |
| `dayCount`, `activityCount` | integer | — | |
| `travelerCount` | integer | ✔ | |
| `startDate`, `endDate` | `YYYY-MM-DD` | ✔ | `null` khi `showDates = false` |
| `costEstimate` | `{ totalVnd, isIncomplete }` | ✔ | `null` khi `showCost = false`; chỉ tổng |
| `itinerary` | `{ timezone, days: SharedDay[] }` | ✔ | Lịch **hiện tại**; `null` khi chuyến không còn lịch trình. `SharedDay` = `{ dayIndex, date, destinationId, isIntercityTravelDay, activities: SharedActivity[] }`; `SharedActivity` = `{ date, startTime, endTime, place }`. `showDates = false` ⇒ mọi `date` là `null`. `showCost = false` ⇒ `place.price` là `null` |
| `stopCountsByType` | `{ type, count }[]` | — | "{n} Ăn uống", "{n} Điểm đến" (RD-10), nhiều trước |
| `likeCount`, `commentCount`, `saveCount` | integer | — | |
| `isLiked`, `isSaved` | boolean | — | |
| `copiedTripId` | UUIDv7 | ✔ | Mình đã chép ⇒ id chuyến đã chép ("Mở chuyến đã chép") |
| `publishedAt` | ISO UTC | ✔ | |
| `updatedAt` | ISO UTC | — | Lần đổi lịch trình hoặc chia sẻ gần nhất |

**Nơi tự thêm** (từ v0.1.4, CR-019): nơi có `Place.origin` khác `catalog` không bao giờ có trong `SharedTrip`, `SharedTripSummary`: không trong `itinerary`, không tính vào `activityCount`, `stopCountsByType`.

### 3.5 `SharedTripSummary`

`SharedTrip` bỏ `itinerary`.

### 3.6 `Comment`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `postId` | UUIDv7 | — | |
| `parentCommentId` | UUIDv7 | ✔ | `null` = bình luận gốc |
| `author` | `ProfileSummary` | — | |
| `content` | string | — | |
| `likeCount` | integer | — | |
| `isLiked`, `canDelete` | boolean | — | `canDelete`: của mình hoặc trên bài của mình |
| `replies` | `Comment[]` | ✔ | Chỉ ở bình luận gốc |
| `createdAt` | ISO UTC | — | |

### 3.7 Enum

| Enum | Giá trị |
|---|---|
| `ShareLevel` | `private` · `link` · `public` |
| `ProfileVisibility` | `private` · `public` |
| `ReportTargetType` | `account` · `post` · `comment` |
| `ReportReason` | `impersonation` (Giả làm người khác) · `offensive` (Nội dung xúc phạm hoặc phản cảm) · `spam` (Quảng cáo, làm phiền) · `wrong_place_info` (Thông tin sai về địa điểm) — chữ theo M03, RD-08l |
| `FeedTab` | `for_you` · `following` |
| `FeedItemKind` | `shared_trip` · `check_in` (từ v0.3) |
| `SavedKind` | `place` · `shared_trip` · `check_in` (từ v0.3) |
| `CheckInVisibility` | `public` (Công khai) · `followers` (Bạn bè: người đang theo dõi tác giả) · `private` (Chỉ mình tôi) |

### 3.8 `FeedItem`

`{ kind, sharedTrip: SharedTripSummary | null, checkIn: CheckIn | null }` — đúng một field khác `null`, theo `kind`. `checkIn` từ v0.3.

### 3.9 `SavedItem`

`{ kind, savedAt, note, place: Place | null, sharedTrip: SharedTripSummary | null, checkIn: CheckIn | null }` — `note` chỉ với `place`; đúng một trong ba field cuối khác `null`. `checkIn` từ v0.3.

### 3.10 `Review`

`{ id, placeId, author: ProfileSummary, stars, content, isMine, createdAt, updatedAt }`.

### 3.11 `ReviewSummary`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `placeId` | UUIDv7 | — | |
| `count` | integer | — | Số lượt chấm của người dùng app |
| `averageStars` | number | ✔ | Làm tròn 1 chữ số; `null` khi `count = 0` ⇒ App ghi "Đánh giá: chưa xác định" (AC-KP-60.1) |
| `myReview` | `Review` | ✔ | |

Điểm cộng đồng **tách riêng** khỏi `Place.rating`, `ratingCount` (điểm theo nguồn dữ liệu, ADR-E04); không gộp, không đổi `Place` (Bình chốt 17/12/2026).

### 3.12 Link chia sẻ

`linkUrl` = `{WEB_BASE_URL}/s/{linkToken}`. App lấy `linkToken` rồi gọi §2.6 `by-link`.

**Trang chờ `GET /s/{linkToken}`** (từ v0.4) là trang web công khai, không phải API JSON:

- Luôn trả `200` HTML tiếng Việt, không cần đăng nhập. Chỉ có tên sản phẩm, một câu giới thiệu, nút "Mở app" và "Tải ứng dụng"; không có nội dung chuyến hay tên người gửi, kể cả trong thẻ xem trước (R-08.4, AC-CD-48.6).
- Không kiểm token còn dùng được hay không. Token sai, đã đổi, đã thu hồi đều ra cùng một trang; App nhận `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` từ `by-link` rồi báo cho người dùng.
- "Tải ứng dụng" dẫn tới trang tải của từng môi trường (`APP_DOWNLOAD_URL`), hiện là Firebase App Distribution (CR-001).
- Header `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`; không cookie, không script, không tài nguyên bên thứ ba.

**Giao ước mở app:** App nhận `travelconnect://s/{linkToken}`. Trang chờ mở app bằng liên kết có ghi tên gói, để app khác không nhận được token:

| `linkToken` | Liên kết ở nút "Mở app" |
|---|---|
| Khớp `^[A-Za-z0-9_-]{1,128}$` | `intent://s/{linkToken}#Intent;scheme=travelconnect;package={ANDROID_PACKAGE};S.browser_fallback_url={APP_DOWNLOAD_URL mã hoá URL};end` |
| Không khớp | `intent://s#Intent;…`, phần sau như trên: chỉ mở app, không gọi máy chủ |

Giữ nguyên chữ hoa, chữ thường của token; không thêm `/` ở cuối hay tham số `?…`.

### 3.13 Xoá chuyến, xoá tài khoản

- Từ v0.3, xoá tài khoản cũng xoá ngay mọi bài check-in của người đó và ảnh của bài (byte ảnh theo `media-api.md` §3.4).
- Từ v0.6: xoá chuyến thì bài check-in đang gắn vẫn còn, `tripId` thành `null`. Xoá tài khoản người đăng thì ảnh mất khỏi Kỷ niệm; khoản chi của chuyến giữ lại, `createdBy = null` (`expense-api.md` §3.2).
- Xoá chuyến ⇒ xoá chia sẻ, link, bình luận, lượt thích, lượt lưu của chuyến đó. Chuyến người khác đã chép không bị ảnh hưởng.
- Xoá tài khoản (`DELETE /api/app/v1/account/me`) ⇒ xoá ngay hồ sơ cộng đồng, ảnh đại diện (byte ảnh ở kho theo `media-api.md` §3.4), chia sẻ, bình luận (cả trên bài người khác), lượt thích, lượt lưu, theo dõi hai chiều, chặn, ẩn, đánh giá, báo cáo do người đó gửi. Số đếm của người khác giảm theo (Bình chốt 17/12/2026; khớp journal RD mục 9 và Luật 91/2025).

### 3.14 `CheckIn`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | `postId` |
| `author` | `ProfileSummary` | — | |
| `isMine` | boolean | — | |
| `place` | `{ placeId, name, type, address, destinationId, destinationName }` | — | Dữ liệu hiện tại của nơi; nơi ngừng dùng sau khi đăng vẫn trả. `address` có thể `null`. Từ v0.7, nơi tự thêm: `name` là `custom.name`; `placeId`, `type`, `address` là `null`; `destinationId`, `destinationName` có thể `null`. App nhận ra bằng `placeId = null` |
| `photos` | `MediaRef[]` (`media-api.md` §3.1) | — | 1–6, theo thứ tự lúc đăng |
| `story` | string | ✔ | |
| `ratings` | `FourRatings` | ✔ | `null` khi không chấm mặt nào |
| `costVnd` | integer | ✔ | |
| `visibility` | `CheckInVisibility` | — | |
| `isVerified` | boolean | — | Đã xác thực (§2.12) |
| `visitedOn` | `YYYY-MM-DD` | — | |
| `likeCount`, `commentCount`, `saveCount` | integer | — | |
| `isLiked`, `isSaved` | boolean | — | |
| `version` | integer | — | Dùng khi sửa |
| `createdAt`, `updatedAt` | ISO UTC | — | |
| `tripId` | UUIDv7 | ✔ | Từ v0.6. Chuyến đang gắn; chỉ tác giả thấy, người khác luôn `null`. Tác giả đã rời chuyến vẫn thấy để gỡ |

Gọi lại `POST /community/posts` cùng `Idempotency-Key` ⇒ cùng bài, URL ảnh ký lại; bài đã bị xoá ở giữa ⇒ `photos = []`. `409 MEDIA_NOT_READY` và `429 COMMON_RATE_LIMITED` không giữ làm kết quả của khoá: gọi lại cùng khoá thì chạy lại từ đầu.

### 3.15 `FourRatings`

`{ food, price, space, service }`: đồ ăn, giá cả, không gian, dịch vụ; số nguyên 1–5 hoặc `null` = không chấm. Không tính vào `ReviewSummary` (§3.11).

### 3.16 `PlaceSuggestion`

`{ placeId, name, type, address, destinationId, destinationName, distanceMeters, tripId, activityId, coverPhoto }` — `distanceMeters` làm tròn 10 m, có khi gửi `location` và nơi có toạ độ; `tripId`, `activityId` chỉ ở `todayPlaces`; còn lại `null`. `coverPhoto` (từ v0.5): `Photo` hoặc null, giống `Place.coverPhoto` (`place-api.md` §3.7).

### 3.17 `TripMemory`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `photo` | `MediaRef` | — | |
| `source` | enum | — | `checkin`; bản sau thêm giá trị, App bỏ qua giá trị lạ |
| `checkInId` | UUIDv7 | ✔ | Bài để mở; `null` khi người gọi không xem được bài |
| `placeName` | string | ✔ | `null` khi nơi không còn trong dữ liệu; nơi tự thêm ⇒ `custom.name` |
| `visitedOn` | `YYYY-MM-DD` | — | |
| `createdBy` | `ProfileSummary` | — | |
| `createdAt` | ISO UTC | — | Lúc đăng bài |

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1. Mượn: `TRIP_NOT_FOUND`, `TRIP_NOT_EDITOR` (`trip-api.md`, `collab-api.md`); `MEDIA_NOT_FOUND`, `MEDIA_NOT_READY`, `MEDIA_KIND_MISMATCH`, `MEDIA_REJECTED`, `MEDIA_IN_USE` (`media-api.md` §4).

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. |
| `COMMUNITY_PROFILE_PRIVATE` | 403 | Tài khoản này đang riêng tư. | This account is private. |
| `COMMUNITY_USERNAME_TAKEN` | 409 | Tên này đã có người dùng. | This username is taken. |
| `COMMUNITY_FOLLOW_SELF` | 422 | Bạn không thể tự theo dõi mình. | You cannot follow yourself. |
| `COMMUNITY_BLOCK_SELF` | 422 | Bạn không thể tự chặn mình. | You cannot block yourself. |
| `COMMUNITY_BLOCKED` | 409 | Bạn đã chặn người này. Bỏ chặn để tiếp tục. | You have blocked this user. Unblock to continue. |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. |
| `COMMUNITY_SHARE_PRIVATE` | 409 | Chuyến đang ở chế độ riêng tư. | This trip is private. |
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. |
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. |
| `COMMUNITY_COMMENT_NOT_FOUND` | 404 | Không tìm thấy bình luận. | Comment not found. |
| `COMMUNITY_COMMENT_PARENT_INVALID` | 422 | Không trả lời được bình luận này. | Cannot reply to this comment. |
| `COMMUNITY_COPY_NO_ITINERARY` | 409 | Chuyến này chưa có lịch trình để chép. | This trip has no itinerary to copy. |
| `COMMUNITY_COPY_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. |
| `COMMUNITY_SAVE_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. |
| `COMMUNITY_REPORT_TARGET_NOT_FOUND` | 404 | Không tìm thấy nội dung cần báo cáo. | Reported content not found. |
| `COMMUNITY_REPORT_SELF` | 422 | Bạn không thể báo cáo chính mình. | You cannot report yourself. |
| `COMMUNITY_PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. |
| `COMMUNITY_REVIEW_NOT_FOUND` | 404 | Bạn chưa đánh giá địa điểm này. | You have not reviewed this place. |
| `COMMUNITY_PHOTO_LIMIT_EXCEEDED` | 422 | Mỗi bài tối đa 6 ảnh. | Each post can have up to 6 photos. |
| `COMMUNITY_POST_VERSION_CONFLICT` | 409 | Bài này vừa được sửa ở nơi khác. Vui lòng tải lại. | This post was changed on another device. Please reload. |
| `COMMUNITY_SAVE_OWN_POST` | 422 | Đây là bài của bạn. | This is your own post. |
| `COMMUNITY_TRIP_NOT_STARTED` | 422 | Chuyến này chưa bắt đầu nên chưa gắn được. | This trip has not started yet. |

## 5. Mock

Contract không gọi dịch vụ ngoài; `INTEGRATION_*=mock` không đổi hành vi. Môi trường dev có dữ liệu mẫu cố định:

| Id | Đặc điểm |
|---|---|
| Chuyến chia sẻ `01900000-0000-7000-8000-0000000c0001` | `public` của `mock:user-a`, `showDates = true`, `showCost = true`, 2 bình luận gốc, 1 câu trả lời |
| `…0000000c0002` | `link` của `mock:user-b`, `linkToken = mock-link-0002` |
| `…0000000c0003` | `public` nhưng chuyến đã bỏ lịch trình ⇒ `itinerary = null` |
| Tài khoản `mock:user-b` (`account-api.md` §5) | Hồ sơ `username = mock_user_2`, `public`, theo dõi `mock:user-a` |
| Tài khoản `mock:user-a` | Hồ sơ `private` (mặc định) |
| Địa điểm `…0000000e0101` | 3 đánh giá cộng đồng; `…e0102` chưa có (`averageStars = null`) |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.7 | 31/12/2026 | §2.12: `place-suggestions` trả `currentArea`, `areaPlaces`; đăng bài nhận `custom` (nơi tự thêm) thay cho `placeId`. §3.14: `CheckIn.place` có `placeId`, `type`, `destinationId`, `destinationName` có thể `null` — **breaking**. Không thêm mã lỗi. Theo CR-025 phần nơi tự thêm và §8. Nguồn: TASK-230. Bình đồng ý 31/12/2026; chờ Sang duyệt trên PR và App ACK | CASC-E-068 |
| v0.6 | 31/12/2026 | Gắn bài check-in vào chuyến: `tripId` khi đăng, `PUT`, `DELETE …/posts/{postId}/trip`, `CheckIn.tripId`, `suggestedTripId`; §2.13 Kỷ niệm của chuyến; một mã lỗi mới. Additive. Đóng CQ-CM-06. Theo bản nháp RD `checkin.md` §2.4 và travel-backend issue #191 mục 1. Nguồn: TASK-220. Bình yêu cầu 31/12/2026; chờ Sang duyệt trên PR | CASC-E-067 |
| v0.5 | 31/12/2026 | §2.1: tìm người theo một phần tên (`GET /community/profiles/search`); §3.16: `PlaceSuggestion.coverPhoto`. Additive. Sang chốt hồ sơ riêng tư và route riêng 30/12/2026 (travel-backend issue #185); ảnh nơi theo issue #191 mục 2. Nguồn: TASK-215, TASK-216 | CASC-E-063 |
| v0.4 | 31/12/2026 | §3.12: trang chờ `GET /s/{linkToken}` và giao ước mở app `travelconnect://s/{linkToken}`; §1.3: điều kiện bật mức `link` theo môi trường. Additive, không đổi endpoint JSON nào. Sang duyệt yêu cầu 30/12/2026 (travel-backend issue #188). Nguồn: TASK-207 | CASC-E-059 |
| v0.3 | 30/12/2026 | Bài check-in: §2.12 gợi ý nơi, đăng, mở, sửa, xoá, danh sách theo người; `check_in` ở bảng tin (`FeedItem.checkIn`), Đã lưu (`SavedItem.checkIn`), thích, bình luận, ẩn, báo cáo; ba mã lỗi mới. Chưa có gắn chuyến (CQ-CM-06). Additive. Theo bản nháp RD của Sang và CQ-E03, E05, E06; Bình chốt làm 30/12/2026. Nguồn: TASK-187, TASK-188 | CASC-E-053 |
| v0.2 | 29/12/2026 | Ảnh đại diện: thêm `PUT`, `DELETE /community/me/profile/avatar`; thêm field `avatar` (`MediaRef`, có thể `null`) vào `Profile`, `ProfileSummary`; dùng mã `MEDIA_*` có sẵn. Additive. Sang chốt ba điểm ở issue travel-backend #141, 26/12/2026. Nguồn: TASK-176, TASK-177 | CASC-E-047 |
| v0.1.4 | 29/12/2026 | §2.9, §3.4: nơi tự thêm không có trong chuyến chia sẻ và bản chép. Không đổi shape, không mã lỗi mới (CR-019; Bình chốt; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-044 |
| v0.1.3 | 19/12/2026 | `displayName` của `Profile`, `ProfileSummary` lấy từ tài khoản (`account-api.md` v1.2); `PUT /me/profile` ghi tên vào tài khoản. Không đổi shape, không mã lỗi mới. Nguồn: TASK-067 | CASC-E-028 |
| v0.1.2 | 17/12/2026 | §5 đổi tên tài khoản mẫu theo bộ mock của `account-api.md` §5: `mock:user` → `mock:user-a`, `mock:user-2` → `mock:user-b`; không đổi dữ liệu, không đổi shape | CASC-E-025 |
| v0.1.1 | 17/12/2026 | §2.9 chép chỉ phần người xem thấy, lịch mới `sourceOptionKind = valid`; thêm `409 COMMUNITY_COPY_NO_ITINERARY`; §2.10 nói rõ DELETE cũng kiểm quyền; §1.2 ghi v0.1 chưa có "Nghỉ đêm", "Đã chi" của RD-10. Theo review TASK 17/12/2026, Bình chốt | CASC-E-024 |
| v0.1 | 17/12/2026 | Tạo mới theo RD PRD v0.7 nhóm E và FR-CD-48, phần không cần ảnh: trang cá nhân có tên người dùng, theo dõi một chiều, chặn, ẩn, báo cáo, chia sẻ chuyến 3 mức (bài khớp lịch trình hiện tại), bảng tin 2 tab, thích, bình luận một tầng, chép chuyến (hỏi ngày và ngân sách mới), đã lưu, chấm sao địa điểm; hồ sơ mặc định riêng tư; một kiểm tra quyền chung cho chuyến chia sẻ; điều kiện bật `public`, `link` (§1.3). Bình chốt 17/12/2026 | CASC-E-023 |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Tạm áp |
|---|---|---|
| CQ-CM-01 | ADR lưu trữ, xử lý ảnh (FR-NN-87) | **Đóng 29/12/2026**: dùng `media-api.md`; ảnh đại diện có ở v0.2, check-in ở v0.3 |
| CQ-CM-02 | Thứ tự tab "Dành cho bạn" | Mới đăng hoặc mới cập nhật trước |
| CQ-CM-03 | "Bạn bè" ở mức xem check-in (RD-50) | Người đang theo dõi người đăng (một chiều, Bình chốt 17/12/2026); áp từ v0.3 |
| CQ-CM-04 | `WEB_BASE_URL` và trang chờ `/s/{token}` | Trang chờ: **đóng 31/12/2026**, theo §3.12. `WEB_BASE_URL` staging là địa chỉ staging; tên miền prod còn mở, chờ Sang |
| CQ-CM-06 | Gắn bài check-in vào chuyến khi chưa có Kỷ niệm, chi tiêu | **Đóng 31/12/2026**: Chi tiêu đã có (`expense-api.md` v0.1), Kỷ niệm là ảnh của các bài đang gắn (§2.13), có từ v0.6 |
| CQ-CM-07 | Số bài check-in mỗi ngày | ⏳ quyết-định-tạm: (a) 20 bài — đang áp; (b) không giới hạn |
| CQ-CM-05 | Ngưỡng `COMMON_RATE_LIMITED` cho bình luận, báo cáo | Theo OQ-16 |
| Q-08 | Tiêu chí vi phạm, thời hạn xử lý (BRD) | Lý do báo cáo theo M03; xử lý theo journal RD mục 16, 17, ở contract quản trị; điều kiện bật mức `public` (§1.3) |
