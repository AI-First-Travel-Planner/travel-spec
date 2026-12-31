---
version: v0.3
status: signed
provider: afp-backend
consumers: [afp-app]
---
# chat-api.md

> Contract cho **nhắn riêng giữa hai người** và **nhóm chat của chuyến** (từ v0.3, §1.5): danh sách cuộc, lịch sử, gửi chữ, ảnh, nơi, bài, trả lời, thu hồi, thả tim, đã đọc, tìm.
> Phiếu: [CR-023](../cr/CR-023-nhan-rieng.md), travel-backend issue 162. Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. `ProfileSummary`, chặn, bài đăng, nơi đã lưu: [`community-api.md`](./community-api.md) v0.3. Ảnh: [`media-api.md`](./media-api.md). Mã lỗi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> Nguồn nghiệp vụ: RD PRD v0.8 FR-KP-73, phần nhắn riêng của FR-KP-72, R-12.1, R-12.5, AC-NN-89.2; chuyển từ nháp `travel-connect/docs/rd-spec/api-contracts/chat.md` v0.1-draft. Chỗ khác nháp ghi ở §1.3.
> **Không gọi AI.** Thông báo tin mới và hàng chờ đẩy được ghi trong giao dịch lưu tin theo [notification-api](notification-api.md) §1.3. Worker gửi FCM từ hàng chờ sau commit; WebSocket cũng chỉ phát khung sau commit theo [realtime-api](realtime-api.md).

## 1. Phạm vi

### 1.1 Có trong v0.1

| Việc | Endpoint | Màn |
|---|---|---|
| Danh sách cuộc, lọc chưa đọc | §2.1 | RD-03 |
| Mở nhắn riêng; người để nhắn tin mới | §2.2, §2.3 | RD-08, RD-03g, 03l |
| Lịch sử, bù tin | §2.4 | RD-03c |
| Gửi tin, trả lời | §2.5 | RD-03c |
| Thu hồi, thả tim | §2.6, §2.7 | RD-03h → 03k |
| Đã đọc, tắt thông báo | §2.8, §2.9 | RD-03, 03m, 03n |
| Tìm cuộc và tin | §2.10 | RD-03m |
| Gửi một nơi, một bài cho nhiều người | §2.11 | M04 |

### 1.2 Đồng bộ và thông báo tin mới

- WebSocket theo [realtime-api](realtime-api.md) v0.1. Hành động chat và lấy bù vẫn dùng mục 2 của contract này.
- Đẩy tin mới theo [notification-api](notification-api.md) v0.2. Luôn tôn trọng tắt thông báo cho từng cuộc của người nhận (§2.9) và công tắc Tin nhắn. Tắt không ảnh hưởng việc gửi, nhận hoặc xem tin.

### 1.2a Phần còn lại

| Phần | Chờ |
|---|---|
| Gọi `@`, La Cà trong nhóm, tin hệ thống, bình chọn | Phiếu sau; nhóm chuyến đã có từ v0.3 |
| Báo cáo một tin | Thêm loại vào `community-api.md` §2.4 (CQ-CH-03). v0.1: báo cáo người gửi (`targetType = account`), chặn |

Thêm sau đều là additive. App gặp `Conversation.kind`, `ChatMessage.kind` lạ ⇒ không vỡ: cuộc lạ bỏ qua, tin lạ hiện "Tin nhắn không hiển thị được ở phiên bản này".

### 1.3 Khác nháp RD

| Nháp RD | v0.1 | Lý do |
|---|---|---|
| Người gửi đã xoá tài khoản: "Người dùng đã xoá", ảnh giữ như tin | Ảnh mất cùng tài khoản: `image = null`, `imageUnavailable = true` | Ảnh thuộc tài khoản, xoá trong 7 ngày (`media-api.md` §3.4) |
| Có `participants` gồm cả mình | `participants` chỉ người kia | Đủ để vẽ; mình đã biết |
| `since` quá 30 ngày hoặc 200 tin ⇒ `409` | Chỉ quá 200 tin đổi | Tin không bị dọn theo thời gian nên 30 ngày không cần |
| §2.6 trả cả `ChatMessage` cho từng đích | Trả `conversationId`, `messageId` | App đang ở màn khác, không vẽ tin |
| Chưa có tìm, người để nhắn, lọc chưa đọc, `senderId` ở tin cuối | Có | Issue 162 mục 3, 4, 5, 7 |

### 1.4 Quy ước riêng

- **Đường dẫn:** `/api/app/v1/chat/…`, đều cần Bearer.
- **Một cặp một cuộc.** Hai người cùng mở một lúc cũng ra cùng một cuộc.
- **Nhắn được cho ai:** mọi tài khoản, trừ chính mình và người đã chặn nhau (R-12.1), kể cả hồ sơ riêng tư.
- **Chặn:** hai bên chặn nhau (bên nào chặn cũng vậy) ⇒ cuộc biến khỏi danh sách, tìm, và mọi thao tác trên cuộc trả `404 CHAT_CONVERSATION_NOT_FOUND`. Bỏ chặn ⇒ cuộc và lịch sử hiện lại.
- **Cuộc chưa có tin** chỉ hiện ở danh sách của người mở.
- **`seq`, `syncSeq`:** `seq` tăng dần trong cuộc theo thứ tự gửi. `syncSeq` tăng mỗi lần một tin mới hoặc đổi (thu hồi, thả tim). Trong một cuộc không có hai lần đổi cùng `syncSeq`.
- **Bù tin không sót:** App giữ mốc = `latestSyncSeq` của lần tải đầu, rồi thay bằng `latestSyncSeq` của mỗi lần gọi `since`. **Không** lấy mốc từ trang cuộn cũ (`before`) hay từ kết quả gửi tin. Ghép theo `id`, thay bản cũ. Tin mình gửi có `clientMessageId` để ghép với tin đang chờ trên máy.
- **Xoá tài khoản:** cuộc còn ở phía người kia với `title = "Người dùng đã xoá"`, `participants = []`, `canSend = false`; tin chữ còn, `sender = null`. Cả hai cùng xoá ⇒ cuộc và tin mất.
- **Log:** không ghi chữ của tin, bản xem trước, từ khoá.

### 1.5 Nhóm chat của chuyến (từ v0.3, CR-027)

- Mỗi chuyến một nhóm, `kind = trip_group`. Người trong nhóm là thành viên có tài khoản của chuyến ([`collab-api.md`](./collab-api.md)), kể cả Người xem. Không có nhóm tự lập.
- **Có nhóm khi nào:** có từ lúc người thứ hai vào chuyến; đi một mình thì có khi mở bằng §2.12 (AC-KP-72.5).
- **Vào, ra:** vào chuyến thì vào nhóm ngay, chỉ thấy tin gửi **từ lúc vào** (CQ-E21). Rời hoặc bị đưa ra khỏi chuyến thì mất cuộc; vào lại thì thấy từ lần vào mới. Tin trả lời một tin trước lúc vào có `replyTo = null`. Xoá chuyến thì nhóm và tin bị xoá.
- **Chặn trong nhóm:** cuộc không ẩn. Tin của người mình đã chặn, hoặc đã chặn mình, về với `hiddenByBlock = true` và mọi nội dung `null`, `sender` giữ nguyên; không tính vào `unreadCount`, `lastMessage`, tìm, thông báo. Trả lời hoặc thả tim tin đó ⇒ `404`. Tin khác trả lời tin đó: `replyTo.preview` là "Tin nhắn từ người bạn đã chặn".
- **Gửi nơi:** nơi mình đã lưu, hoặc nơi có trong lịch trình của chuyến kể cả nơi tự thêm. Nơi khác ⇒ `422 CHAT_SHARE_NOT_ALLOWED`.
- Các endpoint §2.4 → §2.10 dùng chung cho cả hai loại cuộc. `409 CHAT_RECIPIENT_UNAVAILABLE` không xảy ra ở nhóm; `canSend` luôn `true`.
- Người gửi xoá tài khoản hoặc rời nhóm: tin còn. Xoá tài khoản ⇒ `sender = null`.

## 2. Endpoint

### 2.1 `GET /api/app/v1/chat/conversations` — danh sách cuộc

- **Query:** `unread` (`true` ⇒ chỉ cuộc có tin chưa đọc), `limit` 1–50 (mặc định 20), `offset`.
- **Response `200`:** danh sách `Conversation` (§3.1) + `pagination`; cuộc có tin mới nhất trước, cuộc chưa có tin xếp theo lúc mở.
- Tổng ở `?unread=true&limit=1` dùng làm số trên thẻ Trò chuyện.

### 2.2 `POST /api/app/v1/chat/direct` — mở nhắn riêng

- **Request:** `{ "accountId": "…" }`. Không cần `Idempotency-Key` (một cặp một cuộc).
- **Response:** `201` khi vừa tạo, `200` khi đã có: `Conversation`.
- **Lỗi:** `422 CHAT_SELF_TARGET` · `404 COMMUNITY_PROFILE_NOT_FOUND` (không có tài khoản, đã chặn nhau) · `422 COMMON_VALIDATION_FAILED`.

### 2.3 `GET /api/app/v1/chat/contacts` — người để nhắn tin mới

- **Query:** `q` (tuỳ chọn, tới 100 ký tự; khớp tên hiển thị hoặc tên người dùng, không phân biệt hoa thường, dấu), `limit` 1–50 (mặc định 20), `offset`.
- **Response `200`:** danh sách `ProfileSummary` + `pagination`, xếp theo tên. Gồm người mình đang theo dõi, người theo dõi mình, người đã có cuộc có tin với mình (CQ-CH-01); bỏ người đã chặn nhau.

### 2.4 `GET /api/app/v1/chat/conversations/{conversationId}/messages` — lịch sử, bù tin

- **Query:** một trong ba cách:

| Query | Trả về |
|---|---|
| không gửi `before`, `since` | `limit` tin mới nhất |
| `before=<seq>` | `limit` tin cũ hơn `seq` đó |
| `since=<syncSeq>` | Mọi tin mới hoặc đổi sau mốc đó, tối đa 200; `limit` không áp |

`limit` 1–50, mặc định 30. Gửi cả `before` và `since` ⇒ `422`.

- **Response `200`:** `{ "messages": ChatMessage[], "latestSyncSeq": 45, "hasMore": false }`, xếp theo `seq` tăng dần. `hasMore`: còn tin cũ hơn (hai cách đầu); luôn `false` với `since`.
- Không đánh dấu đã đọc.
- **Lỗi:** `404 CHAT_CONVERSATION_NOT_FOUND` · `409 CHAT_SYNC_TOO_OLD` (quá 200 tin đổi, hoặc mốc lớn hơn mốc hiện tại): bỏ bộ nhớ của cuộc, tải lại như lần đầu.

### 2.5 `POST /api/app/v1/chat/conversations/{conversationId}/messages` — gửi tin

- **Header:** `Idempotency-Key` bắt buộc.
- **Request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `clientMessageId` | UUID | ✔ | App sinh; gửi lại giữ nguyên |
| `text` | string | khi không có ba trường dưới | ≤ 2.000 ký tự sau khi cắt khoảng trắng; lưu nguyên chữ, App hiện như chữ thường |
| `mediaId` | UUID | — | Ảnh `kind = chat_image` đã `ready` của mình |
| `placeId` | UUID | — | Nơi mình đã lưu (AC-KP-73.1) |
| `postId` | UUID | — | Bài mình xem được, cả hai loại (`community-api.md` §2) |
| `replyToMessageId` | UUID | — | Tin cùng cuộc |

Tối đa một trong `mediaId`, `placeId`, `postId`; được kèm `text`.

- **Response `201`:** `ChatMessage`. Người gửi coi như đã đọc tới tin này.
- **Gọi lại:** cùng `Idempotency-Key`, hoặc khoá khác nhưng cùng `clientMessageId` trong cuộc ⇒ cùng tin, theo trạng thái hiện tại.
- **Lỗi:** `404 CHAT_CONVERSATION_NOT_FOUND` · `409 CHAT_RECIPIENT_UNAVAILABLE` (người kia đã xoá tài khoản) · `422 CHAT_MESSAGE_INVALID` kèm `fieldErrors` · `404 CHAT_REPLY_NOT_FOUND` · `422 CHAT_SHARE_NOT_ALLOWED` (nơi chưa lưu) · `404 CHAT_SHARE_ITEM_NOT_FOUND` (bài không còn, không xem được; nơi không có) · `MEDIA_*` · `429 COMMON_RATE_LIMITED` (quá 30 tin trong 60 giây, có `Retry-After`).
- `409 MEDIA_NOT_READY`, `429 COMMON_RATE_LIMITED` không giữ làm kết quả của khoá: gọi lại cùng khoá thì chạy lại từ đầu.

### 2.6 `DELETE /api/app/v1/chat/conversations/{conversationId}/messages/{messageId}` — thu hồi

- **Response `200`:** `ChatMessage` với `recalled = true`, mọi nội dung `null`, không còn tim. Chỉ tin của mình, lúc nào cũng được; gọi lại ⇒ `200`.
- Backend xoá hẳn chữ, thôi giữ ảnh. Tin trả lời tin này không đổi `syncSeq`: App tự sửa dòng trích theo tin gốc.
- **Lỗi:** `404 CHAT_CONVERSATION_NOT_FOUND` · `404 CHAT_MESSAGE_NOT_FOUND` · `403 CHAT_NOT_MESSAGE_AUTHOR`.

### 2.7 `PUT`, `DELETE /api/app/v1/chat/conversations/{conversationId}/messages/{messageId}/heart` — thả, bỏ tim

- **Response `200`:** `{ "heartCount": 1, "isHeartedByMe": true }`. Gọi lặp ⇒ như nhau. Không gửi thông báo.
- **Lỗi:** `404 CHAT_CONVERSATION_NOT_FOUND` · `404 CHAT_MESSAGE_NOT_FOUND` · `409 CHAT_MESSAGE_RECALLED` (chỉ `PUT`).

### 2.8 `POST /api/app/v1/chat/conversations/{conversationId}/read` — đánh dấu đã đọc

- **Request:** `{ "upToSeq": 42 }` (≥ 0; lớn hơn tin cuối ⇒ tính tới tin cuối). Chỉ tăng, không lùi. Không cần `Idempotency-Key`.
- **Response `200`:** `{ "unreadCount": 0 }`. Người kia không biết mình đã đọc.
- Khi mốc đọc thực tế của thành viên đạt `seq` cuối của nhóm thông báo cùng cuộc, kết thúc nhóm và bỏ đẩy chưa gửi theo [notification-api](notification-api.md) §1.3. Áp dụng cả khi mốc đọc tiến do gửi tin theo §2.5. Không đổi `readAt` của dòng hộp.
- **Lỗi:** `404 CHAT_CONVERSATION_NOT_FOUND` · `422 COMMON_VALIDATION_FAILED`.

### 2.9 `PUT /api/app/v1/chat/conversations/{conversationId}/mute` — tắt, bật thông báo của cuộc

- **Request:** `{ "isMuted": true }`. **Response `200`:** `{ "isMuted": true }`. Chỉ cho mình; `unreadCount` vẫn tăng. Có tác dụng với thông báo đẩy khi có (§1.2).
- **Lỗi:** như §2.8.

### 2.10 `GET /api/app/v1/chat/search` — tìm

- **Query:** `q` 2–100 ký tự sau khi cắt khoảng trắng, không phân biệt hoa thường, dấu; `limit` 1–50 (mặc định 20) áp cho từng danh sách.
- **Response `200`:** `{ "conversations": Conversation[], "messages": MessageHit[] }`. `conversations`: khớp tên hiển thị, tên người dùng của người kia; nhóm (từ v0.3) khớp tên điểm đến, xếp sau. `messages` (§3.4): khớp chữ của tin, mới nhất trước. Không có cuộc với người đã chặn nhau, không có tin đã thu hồi.
- Mở một tin tìm được: gọi §2.4 với `before = seq + 1`.

### 2.11 `POST /api/app/v1/chat/shares` — gửi cho nhiều người

- **Header:** `Idempotency-Key` bắt buộc.
- **Request:** `{ "placeId" hoặc "postId": "…", "accountIds": ["…"], "text": null }`: đúng một trong hai trường đầu; 1–10 người, không trùng; `text` ≤ 500 ký tự. Chưa có cuộc ⇒ mở cuộc.
- **Response `200`:** `{ "results": [ { "accountId", "isSent", "conversationId", "messageId", "errorCode" } ] }` theo thứ tự gửi lên. Người không có, đã chặn nhau, hoặc là chính mình ⇒ `isSent = false`, `errorCode` là `COMMUNITY_PROFILE_NOT_FOUND` hoặc `CHAT_SELF_TARGET`; không cản người khác.
- Không đánh dấu đã đọc tin người kia gửi trước đó.
- **Lỗi cả lời gọi (không gửi cho ai):** `422 CHAT_MESSAGE_INVALID` · `422 CHAT_SHARE_NOT_ALLOWED` · `404 CHAT_SHARE_ITEM_NOT_FOUND` · `429 COMMON_RATE_LIMITED` (tính theo số người; không giữ làm kết quả của khoá).

### 2.12 `POST /api/app/v1/chat/trips/{tripId}/group` — mở nhóm của chuyến

- Không có thân, không cần `Idempotency-Key` (mỗi chuyến một nhóm).
- **Response:** `201` khi vừa tạo, `200` khi đã có: `Conversation`.
- **Lỗi:** `404 TRIP_NOT_FOUND` (không có, không phải thành viên).

## 3. Mô hình dữ liệu

Mọi khoá luôn có mặt, kể cả khi `null`.

### 3.1 `Conversation`

| Field | Kiểu | Mô tả |
|---|---|---|
| `id` | UUID | |
| `kind` | enum | `direct` · `trip_group` (từ v0.3) |
| `tripId` | UUID \| null | Từ v0.3. Chuyến của nhóm; `direct` ⇒ `null` |
| `title` | string | Tên hiển thị của người kia; chưa đặt tên ⇒ "Một người dùng"; đã xoá ⇒ "Người dùng đã xoá". Nhóm: tên các điểm đến nối bằng " · " |
| `participants` | `ProfileSummary[]` | Người kia; đã xoá tài khoản ⇒ `[]`. Nhóm: các thành viên khác, tối đa 9 |
| `coverPhoto` | `Photo` \| null | Từ v0.3. Nhóm: ảnh đại diện của điểm đến đầu tiên (`trip-api.md` §3.1); `direct`, chưa có ảnh ⇒ `null` |
| `lastMessage` | `LastMessage` \| null | Chưa có tin ⇒ `null` |
| `unreadCount` | integer | Tin của người kia sau mốc đã đọc, không tính tin đã thu hồi; tối đa 99 (99 = từ 99 trở lên) |
| `isMuted` | boolean | |
| `canSend` | boolean | `false` khi người kia đã xoá tài khoản |
| `latestSyncSeq` | integer | |
| `createdAt` | ISO UTC | |

`LastMessage`: `{ id, seq, kind, preview, senderId, isMine, createdAt, recalled }`. `preview` ≤ 80 ký tự: chữ của tin nếu có; không thì "Đã gửi một ảnh", "Đã gửi {nơi}", "Đã gửi bài ở {nơi}", "Đã gửi chuyến {tên}"; bài không xem được ⇒ "Đã gửi một bài viết"; thu hồi ⇒ "Tin nhắn đã thu hồi".

### 3.2 `ChatMessage`

| Field | Kiểu | Mô tả |
|---|---|---|
| `id`, `conversationId` | UUID | |
| `clientMessageId` | UUID \| null | Chỉ có ở tin của mình |
| `seq`, `syncSeq` | integer | §1.4 |
| `kind` | enum | `text` · `image` · `place` · `post`; giữ nguyên sau khi thu hồi |
| `sender` | `ProfileSummary` \| null | `null` ⇒ đã xoá tài khoản |
| `isMine` | boolean | |
| `text` | string \| null | |
| `image` | `MediaRef` \| null | |
| `imageUnavailable` | boolean | Tin ảnh chưa thu hồi mà ảnh không còn |
| `place` | `{ placeId, name, type, address, destinationId, destinationName }` \| null | Dữ liệu hiện tại của nơi |
| `post` | `PostCard` \| null | §3.3 |
| `postUnavailable` | boolean | Tin bài mà bài không còn hoặc **người đọc** không xem được: hiện "Bài này không còn hoặc bạn chưa xem được" |
| `replyTo` | `{ messageId, seq, preview, senderId, isMine, recalled }` \| null | `preview` như §3.1 |
| `heartCount`, `isHeartedByMe` | integer, boolean | |
| `recalled` | boolean | |
| `hiddenByBlock` | boolean | Từ v0.3, chỉ ở nhóm (§1.5). App hiện "Tin nhắn từ người bạn đã chặn" |
| `createdAt` | ISO UTC | |

### 3.3 `PostCard`

`{ id, kind, title, photo, author }`: `kind` = `shared_trip` \| `check_in`; `title` là tên nơi (check-in) hoặc tên các điểm đến (chuyến); `photo` là ảnh đầu của bài check-in, chuyến ⇒ `null`; `author` là `ProfileSummary`. Mở bài: `GET /community/posts/{postId}`.

### 3.4 `MessageHit`

`{ conversationId, conversationTitle, messageId, seq, preview, isMine, createdAt }`. `preview` ≤ 80 ký tự, có chứa chỗ khớp.

### 3.5 Lưu trữ

| Dữ liệu | Giữ | Khi xoá tài khoản |
|---|---|---|
| Tin | Tới khi thu hồi, hoặc cả hai xoá tài khoản | Chữ còn, bỏ người gửi |
| Ảnh | Như tin; người gửi xoá tài khoản ⇒ xoá | Xoá |
| Mốc đã đọc, tắt thông báo, tim | Tới khi xoá tài khoản | Xoá |

Tin lưu trong CSDL Backend, không mã hoá đầu cuối. Chính sách quyền riêng tư cần thêm mục tin nhắn trước khi mở cho người ngoài nhóm.

## 4. Mã lỗi

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `CHAT_CONVERSATION_NOT_FOUND` | 404 | Không tìm thấy cuộc trò chuyện này. | Conversation not found. |
| `CHAT_MESSAGE_NOT_FOUND` | 404 | Tin nhắn này không còn. | This message is gone. |
| `CHAT_MESSAGE_INVALID` | 422 | Tin nhắn chưa hợp lệ. Bạn xem lại nhé. | The message isn't valid. |
| `CHAT_MESSAGE_RECALLED` | 409 | Tin nhắn này đã được thu hồi. | This message was recalled. |
| `CHAT_NOT_MESSAGE_AUTHOR` | 403 | Bạn chỉ thu hồi được tin của mình. | You can only recall your own messages. |
| `CHAT_RECIPIENT_UNAVAILABLE` | 409 | Người này không còn dùng ứng dụng. | This person no longer uses the app. |
| `CHAT_REPLY_NOT_FOUND` | 404 | Tin bạn trả lời không còn. | The message you reply to is gone. |
| `CHAT_SELF_TARGET` | 422 | Bạn không thể nhắn cho chính mình. | You can't message yourself. |
| `CHAT_SHARE_ITEM_NOT_FOUND` | 404 | Nội dung bạn muốn gửi không còn. | The item you want to share is gone. |
| `CHAT_SHARE_NOT_ALLOWED` | 422 | Bạn chỉ gửi được nơi đã lưu. | You can only share saved places. |
| `CHAT_SYNC_TOO_OLD` | 409 | Cần tải lại cuộc trò chuyện. | Reload the conversation. |

## 5. Mock

Không có dữ liệu mẫu riêng: tài khoản mock mở cuộc bằng §2.2 rồi gửi tin thật vào CSDL.

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.3 | 31/12/2026 | Nhóm chat của chuyến: `kind = trip_group`, §1.5, §2.12; `Conversation` thêm `tripId`, `coverPhoto`; `ChatMessage` thêm `hiddenByBlock`. Nhắn riêng không đổi (CR-027, TASK-214, travel-backend issue 162) | CASC-E-062 |
| v0.2 | 31/12/2026 | Liên kết WebSocket và FCM, chốt CQ-CH-02. Không đổi request, response hay mã lỗi của 12 API chat | CASC-E-056 |
| v0.1 | 30/12/2026 | Tạo: nhắn riêng hai người, 12 endpoint. Từ nháp RD `chat.md` v0.1-draft và travel-backend issue 162. Nguồn: CR-023, TASK-193, TASK-194 | CASC-E-055 |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Tạm |
|---|---|---|
| CQ-CH-01 | "Người quen" ở §2.3 gồm những ai (issue 162, chưa chốt 1) | Đang theo dõi mình, hoặc đã có tin với mình |
| CQ-CH-03 | Báo cáo một tin: giữ bản chụp bao lâu, ai xem | Chưa có; báo cáo người gửi |

**Đã chốt CQ-CH-02 (31/12)** — Công tắc Tin nhắn riêng, gộp theo cuộc; xem [notification-api](notification-api.md) §1.3, §3.4 và §3.6.
