---
version: v0.3
status: signed
provider: afp-backend
consumers: [afp-app]
---
# notification-api.md

> Contract cho **hộp thông báo**, **thiết bị nhận đẩy** và **công tắc theo loại**.
> Phiếu: [CR-009](../cr/CR-009-thong-bao.md). Đẩy qua FCM: [ADR-E12](../ecosystem-adrs/ADR-E12-thong-bao-day-fcm.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> Nguồn nghiệp vụ: RD PRD v0.8 FR-KP-76, 77, FR-TK-12, FR-NN-90 (AC-NN-90.3); chuyển từ nháp `travel-connect/docs/rd-spec/api-contracts/notification.md` v0.1-draft và `account.md` §2.10, §2.15 (17/12/2026). Chỗ khác nháp ghi ở §1.4.
> **Không gọi AI.** Gọi **dịch vụ ngoài**: Firebase Cloud Messaging (§3.6).

## 1. Phạm vi

### 1.1 Có trong v0.1

| FR (RD PRD) | Nội dung | Endpoint | Màn |
|---|---|---|---|
| FR-KP-76 | Danh sách, đọc một, đọc hết, số chưa đọc | §2.1 → §2.4 | RD-05, chuông |
| FR-KP-77 | Đăng ký, gỡ máy nhận đẩy; gửi đẩy | §2.5, §3.6 | RD-05e, 05f |
| FR-TK-12 | Công tắc theo nhóm | §2.6 | RD-39e |

Các loại thông báo:

| `type` | Gửi cho | Khi nào | Công tắc | `target.kind` |
|---|---|---|---|---|
| `plan.job.completed` | Người tạo lượt | Lượt tạo phương án thành `succeeded` (`itinerary-api.md` §3.1) | `tripChanges` | `plan_options` |
| `profile.follower.new` | Người được theo dõi | `community-api.md` §2.2 `PUT` | `community` | `profile` |
| `feed.like.received` | Chủ bài | `community-api.md` §2.8 thích bài | `community` | `post` |
| `feed.comment.received` | Chủ bài | `community-api.md` §2.8 bình luận | `community` | `post` |
| `feed.reply.received` | Người viết bình luận được trả lời | `community-api.md` §2.8 trả lời | `community` | `post` |
| `chat.message.received` | Thành viên còn lại của cuộc nhắn riêng | Ghi hộp và hàng chờ cùng giao dịch tạo tin theo [chat-api](chat-api.md) §2.5 hoặc §2.11; chỉ gửi FCM sau khi commit | `messages` và tắt thông báo từng cuộc | `chat_conversation` |

Từ v0.3 (CR-027):

| `type` | Gửi cho | Khi nào | Công tắc | `target.kind` |
|---|---|---|---|---|
| `trip.invitation.received` | Người được mời | `collab-api.md` §2.2 | `tripChanges` | `trip_invitations` |
| `trip.join_request.received` | Trưởng nhóm | `collab-api.md` §2.12 | `tripChanges` | `trip_members` |
| `trip.join_request.approved` | Người xin vào | `collab-api.md` §2.14 | `tripChanges` | `trip` |

`chat.message.received` áp cho cả nhóm chuyến: gửi mọi người khác trong nhóm, bỏ người đã chặn nhau với người gửi. `target.accountId = null` với nhóm.

### 1.2 Chưa có trong v0.1

Thêm sau theo kiểu additive, cùng contract của tính năng đó:

| Loại | Chờ |
|---|---|
| Đổi vai, bị đưa ra khỏi chuyến, bình chọn, người khác đổi lịch | Phiếu sau của đi cùng nhau. Hai thẻ "Lời mời", "Yêu cầu" của RD-05 đọc từ `collab-api.md` §2.10, §2.13 |
| Khoản chi, chia tiền | Nhóm chi tiêu |
| Gọi `@` trong nhóm | Nhóm chat |
| Nhắc 30 phút trước hoạt động (AC-NN-90.1, 90.2) | Lịch gửi theo giờ hẹn; contract riêng |
| Kết quả báo cáo, nội dung bị ẩn | Trang quản trị: Backend mới nhận báo cáo, chưa có bước xử lý |
| Bài mới của người mình theo dõi | Bài check-in (`community-api.md` v0.2) |
| Thích bình luận; lượt tạo phương án `failed` | RD không yêu cầu; chưa làm |
| Báo tức thì khi app đang mở | WebSocket (nháp `realtime.md`). v0.1: app gọi §2.4 khi trở lại màn hình |

### 1.3 Quy ước riêng

- **Đường dẫn:** domain `notification`, tiền tố `/api/app/v1/notification/`.
- **Hộp nằm ở Backend:** đọc ở máy này thì máy khác cũng thành đã đọc.
- **Giữ:** 90 ngày và tối đa 200 thông báo mới nhất mỗi người cho tất cả loại hiện có ngoài `chat.message.received` (nháp RD CQ-E23, Sang chốt 17/12/2026). `chat.message.received` có trần riêng 200 dòng mới nhất mỗi người, vẫn trong 90 ngày; xem §3.7.
- **Công tắc chỉ điều khiển đẩy** (CQ-NT-01, Bình chốt 20/12/2026): mọi loại **luôn ghi hộp**; tắt `tripChanges` hoặc `community` ⇒ chỉ không đẩy loại đó. Giống các mạng xã hội lớn: hộp "Hoạt động" luôn đủ, cài đặt chỉ cho thông báo trên màn khoá. Khác nháp RD (tắt `community` thì không ghi hộp) để người dùng mới vẫn thấy hoạt động cộng đồng.
- **Không tự báo mình:** làm trên bài của chính mình, trả lời chính mình ⇒ không tạo.
- **Một bình luận, một thông báo cho mỗi người nhận:** chủ bài cũng là người được trả lời ⇒ chỉ nhận `feed.reply.received`.
- **Chặn (R-12.1):** hai người chặn nhau ⇒ không tạo. Chặn sau khi đã có ⇒ ẩn khỏi hộp và không tính vào số chưa đọc; bỏ chặn ⇒ hiện lại.
- **Quyền xem bài:** người nhận không còn quyền xem bài (`community-api.md` §2) ⇒ không tạo `feed.reply.received`.
- **Chống lặp:** cùng người làm, cùng loại, cùng đối tượng trong 24 giờ (thích, bỏ thích rồi thích lại; theo dõi lại) ⇒ chỉ một thông báo. Không áp cho bình luận, trả lời. Bỏ thích, bỏ theo dõi không gỡ thông báo đã tạo.
- **Gộp lượt thích:** nhiều người thích cùng bài trong 5 phút kể từ thông báo đầu, thông báo đó chưa đọc ⇒ gộp làm một, `groupedCount` là số người; chỉ đẩy lần đầu.
- **Tần suất đẩy:** tối đa 60 lần mỗi giờ mỗi người cho tất cả loại ngoài `chat.message.received` (nháp RD CQ-E23); vượt ⇒ chỉ ghi hộp. Tin nhắn dùng một hạn mức riêng cùng mức.
- **Xin quyền đúng lúc (R-13.1, AC-KP-77.1):** app chỉ xin quyền thông báo khi người dùng bấm bật. Từ chối ⇒ hộp vẫn dùng được.

**Riêng `chat.message.received` (CR-026):**

- Ghi hộp cho người nhận còn quyền xem, kể cả khi công tắc Tin nhắn tắt hoặc cuộc bị tắt thông báo. Không tự báo người gửi. Gửi lại cùng mã tin không tạo thông báo mới. Thả tim, thu hồi, đánh dấu đã đọc và thay cài đặt không tạo thông báo tin mới.
- Gộp theo người nhận và cuộc trò chuyện trong 5 phút từ dòng thông báo đầu, khi dòng hộp còn chưa đọc và mốc đã đọc của người nhận trong cuộc còn nhỏ hơn `seq` của tin mới nhất đã gộp. Giữ cùng `id`; `groupedCount` đếm số tin. Chỉ xếp đẩy một lần cho mỗi nhóm khi đủ điều kiện. Nếu nhóm chưa từng xếp đẩy, một tin đến sau khi bật lại có thể là lần đầu đủ điều kiện; bật lại không đẩy bù tin cũ.
- Khi mốc đã đọc trong chat đạt hoặc vượt `seq` của tin cuối của một nhóm, nhóm đó kết thúc, kể cả dòng hộp vẫn chưa đọc. Khóa và đối chiếu mốc đọc với `seq` cuối của nhóm trong cùng giao dịch khi thay đổi nhóm. Bỏ lượt đẩy của nhóm chưa gửi và kiểm lại mốc ngay trước dispatch. Tin đến sau mốc đọc mở nhóm mới, có thể được đẩy theo điều kiện hiện hành dù vẫn trong 5 phút của nhóm trước. Chỉ đọc một phần nhóm thì chưa kết thúc nhóm. Đọc trong chat không tự thay `readAt` của dòng hộp.
- Chỉ đẩy khi công tắc `messages` bật, cuộc chưa tắt thông báo, thiết bị còn thuộc người nhận và đã cấp quyền, người nhận còn quyền xem. Tắt công tắc, tắt cuộc, chặn hoặc mất quyền thì bỏ dòng đẩy đang chờ của cuộc tương ứng. Kiểm lại ngay trước khi gửi qua FCM. Đọc một thông báo qua §2.2 đánh dấu dòng hộp; thao tác đó chưa thay mốc đọc tin của chat.
- Trước khi commit giao dịch lưu tin mới, ghi hoặc gộp dòng hộp và ghi outbox nếu đủ điều kiện trong chính giao dịch đó. Rollback thì không có dòng hộp hoặc outbox mới và không phát khung WebSocket. Worker gọi FCM sau commit từ outbox; không gọi FCM trong giao dịch lưu tin.


### 1.4 Khác nháp RD

| Nháp RD | v0.1 | Lý do |
|---|---|---|
| Phân trang `cursor` | `limit`, `offset` | Theo `_conventions.md` §3. Thông báo mới tới khi đang cuộn có thể làm lặp dòng ⇒ app bỏ trùng theo `id` |
| Đăng ký máy ở `account`, báo quyền ở `notification` (hai lời gọi) | Một `PUT` ở `notification` | Máy chỉ dùng để nhận đẩy; một bản ghi, một chủ sở hữu (CQ-NT-02) |
| Công tắc ở `account/me/settings` cùng tiền tệ, giao diện tối | `notification/settings` | Các cài đặt kia chưa có trên Backend; `notification` là nơi đọc công tắc khi gửi (CQ-NT-02) |
| Đẩy mang `target` | Đẩy chỉ mang `type`, `notificationId` | Bớt dữ liệu qua Google; app lấy đích ở §2.2 |
| Trả lời dùng chung `feed.comment.received` | Thêm `feed.reply.received` | Chữ và người nhận khác nhau |

## 2. Endpoint

Mọi endpoint: **Auth** Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Không endpoint nào cần `Idempotency-Key`: gọi lại cho cùng kết quả.

### 2.1 `GET /api/app/v1/notification/notifications` — hộp thông báo

- **Query:** `unreadOnly` (boolean, mặc định `false`); `limit` 1–50, mặc định 20; `offset` ≥ 0.
- **Response `200`:** danh sách `Notification` (§3.1), `createdAt` mới trước, + `pagination`.

```json
{ "success": true, "data": [
  { "id": "01900000-0000-7000-8000-0000000e8001", "type": "feed.like.received",
    "title": "Hà và 2 người khác", "body": "đã thích chuyến bạn chia sẻ",
    "actor": { "accountId": "01900000-0000-7000-8000-000000000a02", "displayName": "Hà", "username": "ha.tran", "avatar": null, "isFollowing": false },
    "groupedCount": 3,
    "target": { "kind": "post", "available": true, "tripId": null, "jobId": null, "postId": "01900000-0000-7000-8000-0000000c1001", "commentId": null, "accountId": null },
    "readAt": null, "createdAt": "2027-01-08T09:00:00Z" } ],
  "pagination": { "limit": 20, "offset": 0, "total": 1 } }
```

- **Quy tắc:** đích không còn hoặc không còn quyền xem ⇒ thông báo vẫn hiện, `target.available = false`; app báo "Nội dung này không còn".
- **Lỗi:** `422 COMMON_VALIDATION_FAILED`.

### 2.2 `POST /api/app/v1/notification/notifications/{notificationId}/read` — đọc một thông báo

- **Request body:** không có.
- **Response `200`:** `{ "notification": Notification, "unreadCount": 2 }`. App mở `notification.target`. Đây cũng là lời gọi khi chạm thông báo trên màn khoá.
- **Quy tắc:** đã đọc ⇒ giữ `readAt` cũ, vẫn `200`.
- **Lỗi:** `404 NOTIFICATION_NOT_FOUND` (không có, của người khác, đã hết hạn giữ, đang bị ẩn vì chặn). Chạm từ màn khoá mà gặp lỗi này ⇒ app mở hộp thông báo.

### 2.3 `POST /api/app/v1/notification/notifications/read-all` — đọc hết

- **Request body:** không có.
- **Response `200`:** `{ "markedCount": 3, "unreadCount": 0 }`. App báo "Đã đọc hết" (AC-KP-76.1).
- **Quy tắc:** đánh dấu mọi thông báo tạo tới lúc gọi. Thông báo tới sau đó vẫn chưa đọc, nên `unreadCount` có thể khác 0.

### 2.4 `GET /api/app/v1/notification/unread-count` — số chưa đọc

- **Response `200`:** `{ "unreadCount": 3 }`.
- **Cách dùng:** app gọi khi trở lại màn hình, khi nhận đẩy lúc đang mở, và sau khi đăng nhập; không hỏi định kỳ. Chuông hiện tối đa "99+".

### 2.5 `PUT` · `DELETE /api/app/v1/notification/devices/{deviceId}` — máy nhận đẩy

`deviceId`: UUIDv7 do app sinh một lần khi cài, lưu trong kho bảo mật.

- **PUT request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `fcmToken` | string | ✔ | 1–4096 ký tự; nhạy cảm, không ghi log |
| `permission` | enum `PushPermission` | ✔ | §3.5; chỉ máy `granted` nhận đẩy |
| `platform` | string | ✔ | Chỉ `android` |
| `appVersion` | string | ✔ | Dạng `X.Y.Z` |

```json
{ "fcmToken": "mau-token-fcm", "permission": "granted", "platform": "android", "appVersion": "1.0.0" }
```

- **PUT `200`:** `{ "deviceId": "…", "permission": "granted", "updatedAt": "…" }`. Không trả lại `fcmToken`.
- **PUT khi nào:** sau đăng nhập, khi FCM cấp token mới, khi trạng thái quyền đổi.
- **PUT quy tắc:** một máy thuộc một tài khoản. `deviceId` hoặc `fcmToken` đang gắn tài khoản khác ⇒ chuyển sang người gọi, đẩy đang chờ của tài khoản cũ tới máy này bị bỏ.
- **DELETE `200`:** `{ "deviceId": "…", "deleted": true }`. App gọi **trước** `account-api.md` §2.6 khi đăng xuất, và xoá token FCM trên máy dù lời gọi này có lỗi, để người dùng sau không nhận thông báo của người trước.
- **Lỗi:** PUT `422 COMMON_VALIDATION_FAILED` (`fieldErrors` tại field sai) · DELETE `404 NOTIFICATION_DEVICE_NOT_FOUND` (không có hoặc của người khác; app coi như đã gỡ).

### 2.6 `GET` · `PATCH /api/app/v1/notification/settings` — công tắc

- **Response `200`** (cả hai): `NotificationSettings` đầy đủ (§3.4). Chưa từng lưu ⇒ giá trị mặc định.
- **PATCH request:** chỉ gửi công tắc cần đổi, vd `{ "community": true }`. Field vắng ⇒ giữ nguyên; `null` hoặc field lạ ⇒ `422`.
- **Quy tắc:** có hiệu lực từ sự kiện sau; đẩy đang chờ của loại vừa tắt bị bỏ. Không xoá thông báo đã có trong hộp.
- **Lỗi:** `422 COMMON_VALIDATION_FAILED`.

## 3. Mô hình dữ liệu

### 3.1 `Notification`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `type` | string | — | §1.1. App gặp loại lạ ⇒ hiện `title`, `body`, không mở đích |
| `title`, `body` | string | — | Tiếng Việt, Backend dựng lúc trả (§3.3); có tên người nên không ghi log |
| `actor` | `ProfileSummary` | ✔ | `community-api.md` §3.2, có `avatar` từ v0.1.1; người làm gần nhất. `null` = do hệ thống (`plan.job.completed`) |
| `groupedCount` | integer | — | Số người trong nhóm gộp; riêng chat là số tin. Giá trị 1 nếu không gộp |
| `target` | `NotificationTarget` | — | §3.2 |
| `readAt` | ISO UTC | ✔ | `null` = chưa đọc |
| `createdAt` | ISO UTC | — | Lúc của sự kiện đầu tiên trong nhóm gộp |

### 3.2 `NotificationTarget`

| `kind` | Field có giá trị | Màn mở |
|---|---|---|
| `plan_options` | `tripId`, `jobId` | RD-62 (AC-KP-76.3) |
| `profile` | `accountId` | RD-08 |
| `post` | `postId`; thêm `commentId` với bình luận, trả lời | RD-10 |
| `chat_conversation` | `conversationId`, `accountId` là người còn lại trong cuộc | RD-03c, kiểm quyền bằng API chat đang có |

Từ v0.3:

| `kind` | Field có giá trị | Màn mở | `available = false` khi |
|---|---|---|---|
| `trip_invitations` | không có | RD-05, thẻ Lời mời | Lời mời đã trả lời, thu hồi hoặc hết hạn |
| `trip_members` | `tripId` | RD-13 | Người nhận không còn là Trưởng nhóm |
| `trip` | `tripId` | RD-63 | Người nhận không còn trong chuyến |

Mọi response có đủ `kind`, `available`, `tripId`, `jobId`, `postId`, `commentId`, `accountId`; field không dùng là `null`. `kind` lạ ⇒ app không mở đích. `plan_options` thành `available = false` khi chuyến đã xoá hoặc phương án của lượt đó không còn chờ chọn. Field `conversationId` chỉ có cho đích chat. Đích chat không còn quyền phải theo quy tắc chặn hiện hành hoặc trả `available = false`; app mở hộp thông báo khi không mở được đích.

### 3.3 Chữ hiển thị

| `type` | Trong hộp: `title` · `body` | Trên màn khoá (câu cố định) |
|---|---|---|
| `plan.job.completed` | "Đã có {n} phương án" · "Chuyến {điểm đến}, chọn một để lưu" | "Lịch trình của bạn đã sẵn sàng" |
| `profile.follower.new` | "{tên}" · "đã theo dõi bạn" | "Bạn có người theo dõi mới" |
| `feed.like.received` | "{tên}" hoặc "{tên} và {n} người khác" · "đã thích chuyến bạn chia sẻ" | "Có người thích chuyến bạn chia sẻ" |
| `feed.comment.received` | "{tên}" · "đã bình luận về chuyến bạn chia sẻ" | "Có bình luận mới trên chuyến bạn chia sẻ" |
| `feed.reply.received` | "{tên}" · "đã trả lời bình luận của bạn" | "Có người trả lời bình luận của bạn" |
| `trip.invitation.received` | "{tên}" · "mời bạn đi cùng chuyến {điểm đến}" | "Bạn có lời mời đi cùng chuyến" |
| `trip.join_request.received` | "{tên}" · "muốn tham gia chuyến {điểm đến}" | "Có người muốn tham gia chuyến của bạn" |
| `trip.join_request.approved` | "{tên}" · "đã đồng ý cho bạn vào chuyến {điểm đến}" | "Bạn đã được vào chuyến đi" |

Với `chat.message.received`, trong hộp hiện tiêu đề “Tin nhắn”, nội dung “Bạn có tin nhắn mới” (hoặc “Bạn có N tin nhắn mới”). Trên màn khóa chỉ hiện “Bạn có tin nhắn mới”.

Bài check-in (`community-api.md` v0.3 §2.12): `body` là "đã thích bài check-in của bạn", "đã bình luận về bài check-in của bạn"; trên màn khoá là "Có người thích bài check-in của bạn", "Có bình luận mới trên bài check-in của bạn". Câu trả lời bình luận giữ nguyên.

Không bao giờ chép nội dung bình luận vào thông báo. Tài khoản chưa có tên hiển thị ⇒ "Một người dùng".

### 3.4 `NotificationSettings`

| Field | Kiểu | Mặc định | Điều khiển |
|---|---|---|---|
| `tripChanges` | boolean | `true` | Đẩy `plan.job.completed` và ba loại `trip.*`; hộp luôn ghi |
| `community` | boolean | `false` (nháp RD CQ-E23) | Đẩy 4 loại `profile.*`, `feed.*`; hộp luôn ghi (CQ-NT-01) |
| `messages` | boolean | `false` | Đẩy `chat.message.received`; hộp luôn ghi |

Các công tắc khác của RD-39e (`activityReminder`, `delayAndWeather`, `invitesAndRequests`) thêm cùng tính năng; app ẩn công tắc chưa có trong response.

### 3.5 Enum

| Enum | Giá trị |
|---|---|
| `PushPermission` | `granted` · `denied` · `unknown` (chưa hỏi) |
| `TargetKind` | `plan_options` · `profile` · `post` · `chat_conversation` · `trip_invitations` · `trip_members` · `trip` |

### 3.6 Thông điệp đẩy (không phải endpoint)

- `notification`: câu cố định ở §3.3. `data`: `{ "type": "…", "notificationId": "…" }`, mọi giá trị là chuỗi.
- Chạm vào ⇒ app gọi §2.2 rồi mở đích. Với `chat.message.received`, khi phiên hiện tại và đích hợp lệ, mở RD-03c bằng cặp `accountId` và `conversationId` trả về. App dùng API mở cuộc đã có, kiểm ID trả về trùng đích. Lỗi, thiếu đích hoặc hết thời gian chờ ⇒ mở hộp như hiện tại. Các loại FCM cũ tiếp tục mở hộp.
- App đang mở: hiện thông báo hệ thống bằng thông báo cục bộ, chỉ có tiêu đề là đúng câu nhận được, cùng `tag = notificationId` để không trùng dòng; và gọi lại §2.4. Đang ở màn chờ của lượt tạo đó ⇒ không hiện `plan.job.completed`, vì §2.2 của `itinerary-api.md` đã báo; đẩy không mang `jobId` nên app bỏ mọi `plan.job.completed` khi đang ở màn chờ (CR-017). Riêng `chat.message.received` khi foreground không hiện banner cục bộ; cập nhật số chưa đọc theo cơ chế hiện hành và dùng WebSocket để cập nhật cuộc đang mở.
- Giao **ít nhất một lần, có thể mất**: có thể tới hai lần với cùng `notificationId` (máy thay dòng cũ); quá 1 giờ chưa gửi được ⇒ bỏ. Hộp thông báo mới là nguồn đúng.

| Gửi Google (FCM) | Không gửi |
|---|---|
| Token máy, `type`, `notificationId`, câu cố định | Tên người, tên chuyến, nội dung bình luận, email, số điện thoại, vị trí; nội dung tin nhắn, mã cuộc và mã người gửi |

### 3.7 Lưu trữ

| Dữ liệu | Giữ | Khi xoá tài khoản |
|---|---|---|
| Hộp thông báo | 90 ngày; mỗi người tối đa 200 dòng mới nhất ngoài chat và 200 dòng mới nhất của `chat.message.received`, cắt riêng từng tập. Khi đủ cả hai, hộp gộp có thể có đến 400 dòng | Xoá ngay hộp của người đó; thông báo ở hộp người khác do người đó tạo ra cũng xoá (nhóm gộp còn người khác ⇒ chỉ bớt người đó) |
| Máy và token FCM | Tới khi gỡ, FCM báo token chết, hoặc 60 ngày không có `PUT` (CQ-NT-04) | Xoá ngay |
| Hàng chờ đẩy | Xoá sau khi gửi hoặc bỏ, chậm nhất 24 giờ | Xoá ngay |
| Công tắc | Cùng tài khoản | Xoá ngay |

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `NOTIFICATION_NOT_FOUND` | 404 | Thông báo này không còn. | This notification is no longer available. |
| `NOTIFICATION_DEVICE_NOT_FOUND` | 404 | Máy này chưa đăng ký nhận thông báo. | This device isn't registered for notifications. |

## 5. Mock

`INTEGRATION_PUSH=mock`: không gọi FCM, đẩy được ghi vào bộ nhớ để kiểm thử. `mock:user-b` đọc thông báo của `mock:user-a` ⇒ `404`.

| Đầu vào | Kết quả |
|---|---|
| `mock:user-a` bật `community`, `mock:user-b` theo dõi `mock:user-a` | Hộp của `user-a` có `profile.follower.new`, `unreadCount` tăng 1 |
| `mock:user-a` chưa bật `community`, `user-b` theo dõi | Hộp vẫn có `profile.follower.new`; không đẩy (CQ-NT-01) |
| `user-b` thích, bỏ thích, thích lại bài của `user-a` | Một thông báo |
| `user-a` thích bài của chính mình | Không có thông báo |
| Lượt tạo phương án `succeeded` | `plan.job.completed`, `target.kind = plan_options` |
| §2.2 gọi hai lần | `200` cả hai, `readAt` giữ lần đầu |
| §2.3 | `unreadCount = 0`; gọi lại `markedCount = 0` |
| §2.5 `PUT` với `fcmToken = mock-unregistered`, `granted`, rồi có sự kiện | Bản giả báo token chết, máy bị gỡ; hộp vẫn có thông báo |
| §2.5 `DELETE` hai lần | `200`, rồi `404 NOTIFICATION_DEVICE_NOT_FOUND` |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.3 | 31/12/2026 | Thêm ba loại `trip.*` về lời mời và xin vào chuyến, ba `target.kind`; `chat.message.received` cho nhóm chuyến. Không đổi loại cũ (CR-027, TASK-212, TASK-214) | CASC-E-061, 062 |
| v0.2 | 31/12/2026 | Thêm công tắc `messages`, `chat.message.received`, đích chat và đẩy qua outbox. Giữ các loại cũ | CASC-E-056 |
| v0.1.3 | 30/12/2026 | §3.3: câu riêng cho thích, bình luận bài check-in; `target.kind = post` dùng cho cả bài check-in, mở bằng `GET /community/posts/{postId}`. Không đổi field, endpoint, mã lỗi. Nguồn: TASK-188 | CASC-E-053 |
| v0.1.2 | 30/12/2026 | §3.6: app đang mở thì hiện thông báo cục bộ thay vì chỉ gọi lại §2.4. Không đổi field, endpoint, mã lỗi; Backend không đổi mã. Nguồn: CR-017 | CASC-E-050 |
| v0.1.1 | 29/12/2026 | `actor` có thêm `avatar` theo `ProfileSummary` của `community-api.md` v0.2. Additive. Nguồn: TASK-177 | CASC-E-047 |
| v0.1 | 19/12/2026 | Tạo: 8 endpoint, 5 loại thông báo từ tính năng đã có, công tắc 2 nhóm, thông điệp đẩy FCM. Từ nháp RD `notification.md` v0.1-draft. 20/12: chốt CQ-NT-01…04 (§7), công tắc chỉ điều khiển đẩy | CASC-E-030 |

## 7. Câu hỏi đã chốt

Bình chốt 20/12/2026 trong thread backend ("làm gộp luôn đi", "mấy phần còn lại tôi oke").

| Mã | Câu hỏi | Chốt |
|---|---|---|
| CQ-NT-01 | Nhóm `community` khi tắt có ghi hộp không | Luôn ghi hộp; công tắc chỉ điều khiển đẩy; `community` vẫn mặc định tắt (§1.3, §3.4) |
| CQ-NT-02 | Máy nhận đẩy và công tắc thuộc domain nào | `notification` |
| CQ-NT-03 | Câu trên màn khoá có nêu tên người, tên chuyến không | Không, câu cố định §3.3 |
| CQ-NT-04 | Gỡ máy sau bao lâu không có `PUT` | 60 ngày |
| — | Gộp lượt thích làm ngay hay để sau | Làm ngay, cùng hộp thông báo (§1.3) |
| — | Thứ tự làm | Hộp thông báo, 5 loại sự kiện, công tắc trước (TASK-068); máy nhận đẩy và gửi FCM (§2.5, §3.6) làm sau |
