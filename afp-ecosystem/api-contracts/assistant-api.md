---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# assistant-api.md

> Contract cho **Trợ lý La Cà**: nhờ sửa lịch bằng câu nói, hỏi chung, các cuộc trò chuyện, số lượt mỗi ngày.
> Phiếu: [CR-011](../cr/CR-011-tro-ly-la-ca.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> **Gọi AI** (Gemini, ADR-E03). Dữ liệu gửi đi ở §3.6.

## 1. Phạm vi

| Nguồn | Nội dung | Endpoint | Màn |
|---|---|---|---|
| FL-21 · FR-ATP-31 · AC-ATP-33 | Gửi câu, nhận trả lời hoặc đề xuất sửa lịch | §2.1, §2.2 | RD-28 |
| OFL-37 | Danh sách, mở lại, xoá, hoàn tác xoá cuộc trò chuyện | §2.3 → §2.6 | RD-28i |
| OFL-39 (phần lượt) | Số lượt còn lại | §2.7 | RD-28h, 28k |

**Chưa có:** gửi ảnh để hỏi, ghi nhớ sở thích, tiền chênh lệch của đề xuất, dự báo thời tiết.

**Đổi quán ăn, khách sạn: chưa hỗ trợ ở v0.1.** Quán và chỗ ở nằm trong `diningOptions` của ngày và `lodgingOptions` của điểm đến, đang dùng để tính tiền; `PUT …/activities` không đổi được hai phần đó. Câu nhờ đổi, thêm hoặc chọn quán, khách sạn cho lịch trình ⇒ `unsupported` + `not_supported`. Hỏi gợi ý quán, khách sạn vẫn được trả lời.

Nguyên tắc: AI chỉ hiểu câu và đề xuất. Code kiểm giờ, địa điểm, hoạt động đã cố định, ngày đã qua. Backend **không tự sửa lịch trình** ở bất kỳ endpoint nào của file này. App áp dụng đề xuất bằng `PUT …/itinerary/activities` ([`itinerary-api.md`](./itinerary-api.md) §2.8).

## 2. Endpoint

Mọi endpoint cần đăng nhập. Cuộc trò chuyện, tin nhắn của người khác, sai dạng id hoặc đã xoá ⇒ `404` như không tồn tại.

### 2.1 `POST /api/app/v1/assistant/messages` — gửi một câu

Header `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `conversationId` | UUID, null | Không | Vắng hoặc `null` ⇒ mở cuộc mới |
| `tripId` | UUID, null | Không | Chỉ khi mở cuộc mới. Có ⇒ cuộc theo chuyến; vắng ⇒ hỏi chung. Gửi cùng `conversationId` ⇒ `422` tại `tripId` |
| `text` | string | Có | 1–1.000 ký tự sau khi bỏ khoảng trắng hai đầu |

`202`:

```json
{ "success": true, "data": {
  "conversationId": "uuid", "userMessageId": "uuid",
  "reply": { "id": "uuid", "status": "pending" },
  "quota": { "dailyLimit": 30, "used": 4, "remaining": 26, "resetsAt": "2026-12-21T17:00:00Z" } } }
```

Quy tắc:
1. Nhận câu là trừ một lượt. Trả lời thành `unsupported` hoặc `failed` ⇒ hoàn lượt đó, một lần. Số lần gọi AI đếm riêng và không hoàn (§3.5).
2. Mỗi cuộc chỉ có một câu đang chờ ⇒ câu thứ hai nhận `409 ASSISTANT_REPLY_PENDING`, không trừ lượt.
3. Mọi lỗi 4xx ⇒ không lưu câu, không mở cuộc, không trừ lượt. Gửi lại sau `409` hoặc `429` dùng `Idempotency-Key` mới.
4. `tripId` không phải chuyến của người gọi ⇒ `404 TRIP_NOT_FOUND`.

### 2.2 `GET /api/app/v1/assistant/messages/{messageId}` — hỏi trạng thái trả lời

`200` trả `AssistantMessage` (§3.1). App hỏi mỗi 2 giây khi `status = pending`. Quá 60 giây từ lúc gửi mà chưa có trả lời ⇒ Backend chuyển `failed`.

### 2.3 `GET /api/app/v1/assistant/conversations` — danh sách

| Query | Ghi chú |
|---|---|
| `tripId` | Tuỳ chọn, chỉ lấy cuộc của chuyến đó. Mở La Cà từ một chuyến: gọi với `limit=1` để lấy cuộc gần nhất |
| `limit`, `offset` | Mặc định 20, 0; `limit` 1–50 |

`200` trả `Conversation[]` (§3.2) kèm `pagination`, cuộc có câu gửi gần nhất đứng trước. Query sai ⇒ `422 COMMON_VALIDATION_FAILED`.

### 2.4 `GET /api/app/v1/assistant/conversations/{conversationId}` — mở lại

Query `limit` (mặc định 30, 1–50), `before` (id tin nhắn, lấy các tin cũ hơn tin đó).

`200`: `{ "conversation": Conversation, "messages": AssistantMessage[], "hasMore": boolean }`; `messages` theo thứ tự cũ → mới. `before` không thuộc cuộc này ⇒ `422` tại `before`.

### 2.5 `DELETE /api/app/v1/assistant/conversations/{conversationId}` — xoá

`200`: `{ "id": "uuid", "restorableUntil": "…Z" }`. Cuộc biến mất ngay khỏi mọi endpoint. Hoàn tác được trong 30 giây; sau đó dữ liệu bị xoá hẳn trong vòng 1 giờ. Đang chờ trả lời vẫn xoá được, lượt tính như §2.1.

### 2.6 `POST /api/app/v1/assistant/conversations/{conversationId}/restore` — hoàn tác xoá

Không body, không cần `Idempotency-Key` (gọi lại cho cùng kết quả). `200` trả `Conversation`. Cuộc chưa xoá ⇒ `200` như bình thường. Quá 30 giây ⇒ `404 ASSISTANT_CONVERSATION_NOT_FOUND`.

### 2.7 `GET /api/app/v1/assistant/quota` — số lượt

`200` trả `Quota` (§3.5).

## 3. Kiểu dữ liệu

### 3.1 `AssistantMessage`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `id`, `conversationId` | UUID | |
| `role` | `user` · `assistant` | |
| `status` | `pending` · `completed` · `unsupported` · `failed` | Tin của người dùng luôn `completed` |
| `unsupportedReason` | string, null | Chỉ khi `unsupported`, xem §3.3 |
| `text` | string, null | `null` khi `pending`, `failed` |
| `placeSuggestions` | `PlaceSuggestion[]` | Tối đa 5; rỗng khi không có |
| `proposal` | `ChangeProposal`, null | Chỉ khi `completed` ở cuộc theo chuyến |
| `createdAt`, `completedAt` | ISO UTC, `completedAt` null khi `pending` | |

`PlaceSuggestion`: `place` (`Place`, [`place-api.md`](./place-api.md) §3.1), `destinationName`, `reason` (string, tối đa 200 ký tự). Địa điểm không còn trong dữ liệu ⇒ thẻ biến mất khi đọc lại.

### 3.2 `Conversation`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `id` | UUID | |
| `kind` | `trip` · `general` | |
| `tripId` | UUID, null | |
| `destinationNames` | string[] | Điểm đến của chuyến theo thứ tự; rỗng khi `general` |
| `title` | string | Câu hỏi đầu, tối đa 60 ký tự, dài hơn thì cắt và thêm "…" |
| `lastMessageAt`, `createdAt` | ISO UTC | |

### 3.3 `unsupportedReason`

| Giá trị | Khi nào | `text` |
|---|---|---|
| `not_supported` | Việc La Cà không làm (đặt vé, việc ngoài du lịch, đổi quán ăn hoặc khách sạn), hoặc nhờ sửa lịch trong cuộc hỏi chung | Cuộc theo chuyến: "Mình chưa làm được việc này nên lịch trình vẫn giữ nguyên. Bạn thử nhờ mình như bên dưới nhé." · Hỏi chung: "Mình chưa trả lời được câu này. Bạn thử hỏi như bên dưới nhé." |
| `past_day` | Đề xuất chạm ngày đã qua, hoạt động đã bắt đầu, hoặc xếp vào giờ đã qua | "Ngày này đã qua nên mình không sửa được. Lịch trình giữ nguyên." |
| `pinned` | Đề xuất chạm hoạt động đã cố định | "Bạn đã cố định {nơi} nên mình giữ nguyên. Bỏ cố định trước rồi nhờ mình đổi nhé." |
| `no_valid_schedule` | Đề xuất chồng giờ, ngoài giờ mở cửa đã biết, trước giờ đi ngày đầu, sau giờ về ngày cuối, sai ngày, sai địa điểm | "Mình chưa tìm được cách xếp hợp giờ. Lịch trình giữ nguyên." |
| `day_unclear` | Nhờ sửa hoặc hỏi về lịch đang có mà không rõ ngày nào, và cuộc trò chuyện trước đó cũng không nêu | "Bạn đang nói tới ngày nào? Ví dụ: Ngày 2 bắt đầu muộn hơn. Bạn cũng có thể nói cả chuyến." |
| `no_itinerary` | Chuyến chưa có lịch trình | "Chuyến này chưa có lịch trình để sửa. Bạn chọn một lịch trình trước nhé." |

### 3.4 `ChangeProposal`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `baseVersion` | integer | `version` của lịch trình lúc đề xuất |
| `expiresAt` | ISO UTC | Giờ bắt đầu sớm nhất trong các thay đổi, tính cả `before` lẫn `after` |
| `isExpired` | boolean | Tới `expiresAt` chưa, theo đồng hồ máy chủ lúc đọc |
| `changes` | `Change[]` | Để hiện thẻ cũ → mới; mỗi hoạt động một dòng |
| `days` | mảng | **Đúng shape `days` của body** `PUT …/activities`: đủ mọi ngày, mọi hoạt động |

`Change`: `kind` (`change_time` · `move_day` · `replace_place` · `add` · `remove`), `activityId` (null khi `add`), `before` (null khi `add`), `after` (null khi `remove`), `openingHoursUnknown` (boolean: chưa biết giờ mở cửa của nơi ở `after`). `before`, `after`: `{ date, startTime, endTime, placeId, placeName }`. Một hoạt động đổi nhiều thứ ⇒ `kind` theo thứ tự ưu tiên `replace_place`, `move_day`, `change_time`.

**Áp dụng (App):**
1. `isExpired = true` ⇒ mờ nút "Đồng ý". Đây chỉ để hiển thị; máy chủ quyết ở bước 2.
2. Gửi `PUT …/itinerary/activities` với `{ "version": baseVersion, "validUntil": expiresAt, "days": days }`. **Bắt buộc gửi `validUntil`** để máy chủ kiểm hạn ngay lúc lưu, kể cả khi đề xuất vừa hết hạn sau lần đọc cuối. `409 ITINERARY_PROPOSAL_EXPIRED` ⇒ "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé", lịch giữ nguyên. `409 ITINERARY_VERSION_CONFLICT` ⇒ "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé".
3. Giữ lịch trước khi áp dụng và `version` trả về từ lần Áp dụng, để Hoàn tác.

**Hoàn tác (App):** gửi `PUT …/activities` với lịch trước khi áp dụng, kèm `isPinned`, `isManuallyEdited` cũ, `version` = giá trị trả về từ chính lần Áp dụng, không gửi `validUntil`.
- Hoạt động bị đề xuất xoá (`kind = remove`): gửi `"id": null`. Gửi ID cũ ⇒ `422 ITINERARY_ACTIVITY_NOT_FOUND`. Hoạt động được tạo lại với ID mới và luôn là sửa tay.
- Hoạt động do đề xuất thêm: không có trong lịch cũ nên bị xoá.
- `409` ⇒ lịch đã bị sửa sau khi áp dụng, ví dụ từ thiết bị khác: App tải lịch mới và kết thúc Hoàn tác, không gửi lại bằng `version` mới hơn.

Backend không lưu người dùng đã đồng ý hay giữ nguyên.

Đề xuất chưa tính lại đường đi và chi phí; hai phần này có sau khi áp dụng.

### 3.5 `Quota`

`dailyLimit` (30, có thể đổi bằng cấu hình), `used`, `remaining` (không âm), `resetsAt` (0:00 giờ Việt Nam kế tiếp, UTC). Xoá cuộc trò chuyện không trả lại lượt.

Ngoài lượt, mỗi người có trần **60 lần gọi AI mỗi ngày** (cấu hình được), tính cả lần lỗi, lần thử lại và lần của câu được hoàn lượt; không hoàn. Chạm trần ⇒ `remaining = 0` dù `used` chưa đủ, câu mới nhận `429 ASSISTANT_QUOTA_EXCEEDED`. Câu đã nhận mà tới lúc gọi mới chạm trần ⇒ `failed`, hoàn lượt. App chỉ dựa vào `remaining`.

### 3.6 Dữ liệu gửi AI

Chỉ gửi bằng khoá Gemini thuộc dự án **đã bật thanh toán** (gói trả phí): ở gói này Google không dùng nội dung để cải thiện sản phẩm. Môi trường dùng khoá miễn phí để `INTEGRATION_AI=mock`.

Gửi: câu đang hỏi, tối đa 6 tin gần nhất của cuộc (kèm nơi đã gợi ý, thay đổi đã đề xuất), ngày giờ hiện tại, tối đa 120 địa điểm liên quan; cuộc theo chuyến thêm tên điểm đến, ngày đi, ngày về, giờ đi, giờ về và lịch trình (tên nơi, giờ, đã cố định hay chưa) của **những ngày liên quan**:
- Ngày được nêu trong câu ("ngày 2", "ngày 1 đến ngày 3", "24/12", "ngày mai", "ngày cuối") và ngày có nơi được nhắc tên.
- Câu không nêu ngày ⇒ dùng ngày của câu gần nhất có nêu, trong 6 tin gần nhất.
- Chỉ gửi mọi ngày khi người dùng nói rõ ("cả chuyến", "mọi ngày") hoặc chuyến có một ngày.
- Vẫn không rõ ⇒ không gửi hoạt động của ngày nào; nhờ sửa hoặc hỏi về lịch đang có thì trả `day_unclear`. AI chỉ được báo số thứ tự các ngày chưa gửi.

Hai loại thông tin sau vẫn có thể tới Google vì nằm trong chữ người dùng gõ: tên người và địa chỉ.
Không gửi: email, tên, số điện thoại, mã tài khoản, ngân sách, các cuộc trò chuyện khác. Email và số điện thoại Việt Nam người dùng tự gõ được che trước khi gửi. Tên người, địa chỉ và thông tin khác không nhận ra được bằng luật nên vẫn đi cùng câu hỏi; App nhắc "Đừng gõ thông tin riêng tư" ở ô nhập.
Nhật ký hệ thống không ghi câu hỏi, câu trả lời. Google giữ câu gửi, dữ liệu gửi kèm (lịch trình, địa điểm, tin cũ) và câu trả lời tới 55 ngày để phát hiện lạm dụng (tài liệu Gemini API "Abuse monitoring", đọc 21/12/2026). Xoá cuộc trò chuyện hay tài khoản không xoá được phần Google đang giữ. Phần còn lại của OQ-27 (email, vùng xử lý) vẫn mở.

### 3.7 Lưu giữ

Cuộc trò chuyện giữ tới khi người dùng xoá, xoá chuyến (cuộc theo chuyến đó) hoặc xoá tài khoản.

## 4. Mã lỗi

| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `ASSISTANT_CONVERSATION_NOT_FOUND` | 404 | Cuộc trò chuyện này không còn. | This conversation is no longer available. | §2.1, 2.4, 2.5, 2.6 |
| `ASSISTANT_MESSAGE_NOT_FOUND` | 404 | Không tìm thấy tin nhắn này. | Message not found. | §2.2 |
| `ASSISTANT_REPLY_PENDING` | 409 | La Cà đang trả lời câu trước. Bạn đợi một chút nhé. | A reply is still in progress. | §2.1 |
| `ASSISTANT_QUOTA_EXCEEDED` | 429 | Hết lượt hôm nay. Ngày mai bạn hỏi tiếp nhé. | You've used all of today's questions. | §2.1; `details.resetsAt` |

`text` rỗng hoặc quá 1.000 ký tự, sai kiểu ⇒ `422 COMMON_VALIDATION_FAILED` kèm `fieldErrors`.

## 5. Mock

`INTEGRATION_AI=mock`: trả lời tất định theo chữ trong câu, không gọi ra ngoài. `N` là số ngày trong câu; không có ⇒ `day_unclear` với các câu sửa lịch, trừ chuyến một ngày.

| Câu chứa | Kết quả |
|---|---|
| `lỗi hệ thống` | `failed` |
| `đặt vé`, `đổi quán ăn`, `đổi khách sạn` | `unsupported`, `not_supported` |
| `ngày N bắt đầu muộn hơn` | Lùi mọi hoạt động của ngày N 60 phút |
| `ngày N đi nhẹ hơn` | Bỏ hoạt động cuối của ngày N |
| `đổi điểm đầu ngày N` | Đổi nơi tham quan đầu ngày N sang nơi tham quan khác |
| `thêm ngày N` | Thêm một nơi tham quan sau hoạt động cuối ngày N |
| `dời ngày N sang ngày M` | Dời hoạt động cuối ngày N sang ngày M, giữ giờ |
| Còn lại | `completed`, câu trả lời và tối đa 3 thẻ nơi đi |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 21/12/2026 | Tạo: 7 endpoint, đề xuất sửa lịch, hỏi chung, cuộc trò chuyện, lượt mỗi ngày | CASC-E-033 |
