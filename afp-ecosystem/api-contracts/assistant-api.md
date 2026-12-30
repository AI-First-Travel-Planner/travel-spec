---
version: v0.6
status: signed
provider: afp-backend
consumers: [afp-app]
---
# assistant-api.md

> Contract cho **Trợ lý La Cà**: nhờ sửa lịch bằng câu nói, hỏi chung, số lượt mỗi ngày.
> Phiếu: [CR-011](../cr/CR-011-tro-ly-la-ca.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> **Gọi AI** (Gemini, ADR-E03). Dữ liệu gửi đi ở §3.6.

## 1. Phạm vi

| Nguồn | Nội dung | Endpoint | Màn |
|---|---|---|---|
| FL-21 · FR-ATP-31 · AC-ATP-33 | Gửi câu, nhận trả lời hoặc đề xuất sửa lịch | §2.1, §2.2 | RD-28 |
| OFL-39 (phần lượt) | Số lượt còn lại | §2.3 | RD-28h, 28k |
| CR-024 phần 2 | Cuộc La Cà của từng chuyến, xem lại tin | §2.4, §2.5 | RD-03, RD-28 |

**Chưa có:** xem lại cuộc hỏi chung cũ, xoá riêng một cuộc trò chuyện (RD-28i), gửi ảnh để hỏi, ghi nhớ sở thích, dự báo thời tiết.

**Đổi quán ăn, khách sạn:** đề xuất đổi quán đang chọn của một ngày hoặc chỗ ở đang chọn của một điểm đến, kèm chi phí trước và sau (§3.4). Quán không phải hoạt động có giờ, nên nhờ "thêm quán ngày 1" cũng là đổi lựa chọn quán của ngày đó.

Nguyên tắc: AI chỉ hiểu câu và đề xuất. Code kiểm giờ, địa điểm, hoạt động đã cố định, ngày đã qua. Backend **không tự sửa lịch trình** ở bất kỳ endpoint nào của file này. App áp dụng đề xuất bằng `PUT …/itinerary/activities` ([`itinerary-api.md`](./itinerary-api.md) §2.8).

## 2. Endpoint

Mọi endpoint cần đăng nhập. Cuộc trò chuyện, tin nhắn của người khác, sai dạng id hoặc đã hết phiên (§3.2) ⇒ `404` như không tồn tại.

### 2.1 `POST /api/app/v1/assistant/messages` — gửi một câu

Header `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `conversationId` | UUID, null | Không | Vắng hoặc `null` ⇒ mở cuộc mới, trừ chuyến đã có lịch trình (dòng dưới) |
| `tripId` | UUID, null | Không | Chỉ khi không gửi `conversationId`. Chuyến đã có lịch trình ⇒ nhắn vào cuộc duy nhất của chuyến đó (§3.9), chưa có thì tạo; chuyến chưa có lịch trình ⇒ mở cuộc theo chuyến giữ tạm; vắng ⇒ hỏi chung. Gửi cùng `conversationId` ⇒ `422` tại `tripId` |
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

### 2.3 `GET /api/app/v1/assistant/quota` — số lượt

`200` trả `Quota` (§3.5).

### 2.4 `GET /api/app/v1/assistant/trips` — các cuộc La Cà theo chuyến

Query `limit` (1–50, mặc định 20), `offset`. `200` trả `TripConversation[]` (§3.9) kèm `pagination`, có tin gần nhất trước. Mỗi chuyến đã có lịch trình là một dòng, kể cả khi chưa nhắn câu nào. Không gọi AI, không trừ lượt.

### 2.5 `GET /api/app/v1/assistant/trips/{tripId}/messages` — tin của một chuyến

Query `limit` (1–50, mặc định 30), `before` (id tin cũ nhất App đang có; vắng ⇒ các tin mới nhất).

| Field | Kiểu | Ghi chú |
|---|---|---|
| `conversationId` | UUID, null | `null` khi chưa nhắn câu nào |
| `greeting` | string | Lời chào soạn sẵn. App hiện ở trên cùng khi `hasMore = false` |
| `messages` | `AssistantMessage[]` | Cũ trước. Có thể có một tin `pending`: hỏi tiếp bằng §2.2 |
| `hasMore` | boolean | Còn tin cũ hơn |

Chuyến không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`; `before` không thuộc cuộc này ⇒ `404 ASSISTANT_MESSAGE_NOT_FOUND`.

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
| `tripDraft` | `TripDraft`, null | Chỉ ở cuộc hỏi chung, khi câu vừa trả lời là để lên lịch (§3.8) |
| `createdAt`, `completedAt` | ISO UTC, `completedAt` null khi `pending` | |

`PlaceSuggestion`: `place` (`Place`, [`place-api.md`](./place-api.md) §3.1), `destinationName`, `reason` (string, tối đa 200 ký tự). Địa điểm không còn trong dữ liệu ⇒ thẻ biến mất khi đọc lại.

### 3.2 Phiên trò chuyện

Mục này cho cuộc hỏi chung và cuộc của chuyến chưa có lịch trình. Cuộc của chuyến đã có lịch trình: §3.9.

Cuộc trò chuyện chỉ giữ tạm để La Cà hiểu câu hỏi tiếp. Không có endpoint danh sách, mở lại hay xoá.
- App giữ tin nhắn đang hiện và `conversationId` trong bộ nhớ. Rời La Cà hoặc đóng App ⇒ bỏ cả hai; lần sau gửi không kèm `conversationId` để mở cuộc mới.
- Backend xoá hẳn cuộc không có câu mới trong **2 giờ**. Từ lúc đó `conversationId` ⇒ `404 ASSISTANT_CONVERSATION_NOT_FOUND`, `messageId` ⇒ `404 ASSISTANT_MESSAGE_NOT_FOUND`. App gặp `404` khi gửi ⇒ gửi lại không kèm `conversationId`, `Idempotency-Key` mới.

### 3.3 `unsupportedReason`

| Giá trị | Khi nào | `text` |
|---|---|---|
| `not_supported` | Việc La Cà không làm (đặt vé, việc ngoài du lịch), hoặc nhờ sửa lịch trong cuộc hỏi chung | Cuộc theo chuyến: "Mình chưa làm được việc này nên lịch trình vẫn giữ nguyên. Bạn thử nhờ mình như bên dưới nhé." · Hỏi chung: "Mình chưa trả lời được câu này. Bạn thử hỏi như bên dưới nhé." |
| `past_day` | Đề xuất chạm ngày đã qua, hoạt động đã bắt đầu, hoặc xếp vào giờ đã qua | "Ngày này đã qua nên mình không sửa được. Lịch trình giữ nguyên." |
| `pinned` | Đề xuất chạm hoạt động đã cố định | "Bạn đã cố định {nơi} nên mình giữ nguyên. Bỏ cố định trước rồi nhờ mình đổi nhé." |
| `no_valid_schedule` | Đề xuất chồng giờ, ngoài giờ mở cửa đã biết, trước giờ đi ngày đầu (khi Backend bật lịch trải cả ngày, mặc định tắt: chỉ với chuyến trong ngày — Bình chốt, Sang đồng ý 29/12/2026 (Bình báo lại)), sau giờ về ngày cuối, sai ngày, sai địa điểm | "Mình chưa tìm được cách xếp hợp giờ. Lịch trình giữ nguyên." |
| `day_unclear` | Nhờ sửa hoặc hỏi về lịch đang có mà không rõ ngày nào, và cuộc trò chuyện trước đó cũng không nêu | "Bạn đang nói tới ngày nào? Ví dụ: Ngày 2 bắt đầu muộn hơn. Bạn cũng có thể nói cả chuyến." |
| `meal_unclear` | Nhờ đổi quán ăn mà không rõ bữa trưa hay bữa tối, ngày đó có cả hai | "Bạn muốn đổi quán ăn trưa hay ăn tối? Ví dụ: Đổi quán ăn tối ngày 1." |
| `destination_unclear` | Nhờ đổi chỗ ở ở chuyến nhiều điểm đến mà không rõ điểm nào | "Bạn muốn đổi chỗ ở tại điểm đến nào? Ví dụ: Đổi khách sạn ở Hội An rẻ hơn." |
| `no_alternative` | Không có nơi khác hợp (sai loại, sai điểm đến, đóng cửa giờ ăn, trùng nơi đang chọn hoặc đã có trong lịch); hoặc nhờ rẻ hơn mà không xác định được là rẻ hơn | "Mình chưa tìm được nơi khác hợp hơn. Lựa chọn hiện tại giữ nguyên." |
| `no_itinerary` | Chuyến chưa có lịch trình | "Chuyến này chưa có lịch trình để sửa. Bạn chọn một lịch trình trước nhé." |

### 3.4 `ChangeProposal`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `baseVersion` | integer | `version` của lịch trình lúc đề xuất |
| `expiresAt` | ISO UTC | Giờ sớm nhất trong: giờ bắt đầu của các hoạt động bị đổi (cả `before` lẫn `after`); hết ngày của quán được đổi; hết ngày cuối ở điểm đến có chỗ ở được đổi |
| `isExpired` | boolean | Tới `expiresAt` chưa, theo đồng hồ máy chủ lúc đọc. Đề xuất lưu trước v0.2 (còn `diningPlaceIds`) luôn `true` (Bình chốt 25/12/2026) |
| `changes` | `Change[]` | Để hiện thẻ cũ → mới; mỗi hoạt động một dòng |
| `days` | mảng | **Đúng shape `days` của body** `PUT …/activities`: đủ mọi ngày, mọi hoạt động. `meals` có đúng bữa bị đổi ở ngày có đổi quán |
| `lodgingOptions` | mảng | Đúng shape `lodgingOptions` của body đó; rỗng khi không đổi chỗ ở |
| `cost` | object | `beforeVnd`, `afterVnd`: `costEstimate.totalVnd` của cả chuyến trước và sau khi đổi, cùng phép tính với lịch trình (gồm 10% dự phòng). `differenceVnd` = sau trừ trước; `null` ⇒ hiện "Chênh lệch: chưa xác định" vì chỗ ở, quán ăn hoặc nơi có vé được đổi chưa có giá (quán cà phê không tính vào tiền ăn). Không tự tính từ hai số kia |

`Change`: `kind` (`change_time` · `move_day` · `replace_place` · `add` · `remove` · `change_dining` · `change_lodging`), `activityId` (null khi `add`, `change_dining`, `change_lodging`), `before` (null khi `add`, hoặc khi chưa chọn quán, chỗ ở), `after` (null khi `remove`), `openingHoursUnknown` (boolean: chưa biết giờ mở cửa của nơi ở `after`). `before`, `after`: `{ date, startTime, endTime, placeId, placeName }`; `change_dining`: `startTime`, `endTime` là null, có thêm `meal` (`lunch` · `dinner` · `cafe`), `before` là quán đang chọn của bữa đó (null khi thêm quán cà phê), `after` null khi bỏ quán cà phê; `change_lodging`: `date` cũng null. Một hoạt động đổi nhiều thứ ⇒ `kind` theo thứ tự ưu tiên `replace_place`, `move_day`, `change_time`.

**Áp dụng (App):**
1. `isExpired = true` ⇒ mờ nút "Đồng ý". Đây chỉ để hiển thị; máy chủ quyết ở bước 2.
2. Gửi `PUT …/itinerary/activities` với `{ "version": baseVersion, "validUntil": expiresAt, "days": days, "lodgingOptions": lodgingOptions }`. **Bắt buộc gửi `validUntil`** để máy chủ kiểm hạn ngay lúc lưu, kể cả khi đề xuất vừa hết hạn sau lần đọc cuối. `409 ITINERARY_PROPOSAL_EXPIRED` ⇒ "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé", lịch giữ nguyên. `409 ITINERARY_VERSION_CONFLICT` ⇒ "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé".
3. Giữ lịch trước khi áp dụng và `version` trả về từ lần Áp dụng, để Hoàn tác.

**Hoàn tác (App):** gửi `PUT …/activities` với lịch trước khi áp dụng, kèm `isPinned`, `isManuallyEdited` cũ, `version` = giá trị trả về từ chính lần Áp dụng, không gửi `validUntil`.
- Hoạt động bị đề xuất xoá (`kind = remove`): gửi `"id": null`. Gửi ID cũ ⇒ `422 ITINERARY_ACTIVITY_NOT_FOUND`. Hoạt động được tạo lại với ID mới và luôn là sửa tay.
- Đã đổi quán: gửi `meals` cũ của những bữa bị đổi trong ngày đó, kể cả bữa trước đó rỗng (`selectedPlaceIds: []`, `alternativePlaceIds: []`). Không gửi `meals: []` vì mảng rỗng nghĩa là giữ mọi bữa. Tiền ăn chỉ phụ thuộc quán đang chọn (`itinerary-api.md` §3.8), nên đúng quán thì đúng tổng tiền. Đã đổi chỗ ở: gửi `lodgingOptions` với `placeIds` cũ của điểm đến đó. Danh sách cũ rỗng thì gửi `[]`.
- Hoạt động do đề xuất thêm: không có trong lịch cũ nên bị xoá.
- `409` ⇒ lịch đã bị sửa sau khi áp dụng, ví dụ từ thiết bị khác: App tải lịch mới và kết thúc Hoàn tác, không gửi lại bằng `version` mới hơn.

Backend không lưu người dùng đã đồng ý hay giữ nguyên.

Đề xuất chưa tính lại đường đi; phần này có sau khi áp dụng.

### 3.5 `Quota`

`dailyLimit` (30, có thể đổi bằng cấu hình), `used`, `remaining` (không âm), `resetsAt` (0:00 giờ Việt Nam kế tiếp, UTC). Hết phiên không trả lại lượt.

Ngoài lượt, mỗi người có trần **60 lần gọi AI mỗi ngày** (cấu hình được), tính cả lần lỗi, lần thử lại và lần của câu được hoàn lượt; không hoàn. Chạm trần ⇒ `remaining = 0` dù `used` chưa đủ, câu mới nhận `429 ASSISTANT_QUOTA_EXCEEDED`. Câu đã nhận mà tới lúc gọi mới chạm trần ⇒ `failed`, hoàn lượt. App chỉ dựa vào `remaining`.

### 3.6 Dữ liệu gửi AI

Chỉ gửi bằng khoá Gemini thuộc dự án **đã bật thanh toán** (gói trả phí): ở gói này Google không dùng nội dung để cải thiện sản phẩm. Môi trường dùng khoá miễn phí để `INTEGRATION_AI=mock`.

Gửi: câu đang hỏi, tối đa 6 tin gần nhất của cuộc, chỉ tính phần sau lần im lặng quá 2 giờ gần nhất (kèm nơi đã gợi ý, thay đổi đã đề xuất), ngày giờ hiện tại, tối đa 120 địa điểm liên quan; cuộc theo chuyến thêm tên điểm đến, ngày đi, ngày về, giờ đi, giờ về và lịch trình (tên nơi, giờ, đã cố định hay chưa, tên và giá quán đang chọn) của **những ngày liên quan**, tên và giá chỗ ở đang chọn ở điểm đến được nhắc tới:
- Ngày được nêu trong câu ("ngày 2", "ngày 1 đến ngày 3", "24/12", "ngày mai", "ngày cuối") và ngày có nơi được nhắc tên.
- Câu không nêu ngày ⇒ dùng ngày của câu gần nhất có nêu, trong 6 tin gần nhất.
- Chỉ gửi mọi ngày khi người dùng nói rõ ("cả chuyến", "mọi ngày") hoặc chuyến có một ngày.
- Vẫn không rõ ⇒ không gửi hoạt động của ngày nào; nhờ sửa hoặc hỏi về lịch đang có thì trả `day_unclear`. AI chỉ được báo số thứ tự các ngày chưa gửi.

Cuộc hỏi chung thêm: tên các điểm đến lên lịch được và thông tin chuyến đã gom, trừ ngân sách (§3.8).

Hai loại thông tin sau vẫn có thể tới Google vì nằm trong chữ người dùng gõ: tên người và địa chỉ.
**Nơi tự thêm** (`Place.origin` khác `catalog`, từ v0.4): không gửi tên, địa chỉ, toạ độ; chỉ gửi khoảng giờ đã bận và nhãn chung "Nơi tự thêm". La Cà không tự thay nơi này. Người dùng tự gõ tên đó vào câu hỏi thì câu đó vẫn gửi đi như mọi câu hỏi. Nhờ La Cà đổi giờ hay bỏ nơi tự thêm ⇒ `not_supported` (CQ-AS-01).

Không gửi: email, tên, số điện thoại, mã tài khoản, ngân sách, các cuộc trò chuyện khác. Email và số điện thoại Việt Nam người dùng tự gõ được che trước khi gửi. Tên người, địa chỉ và thông tin khác không nhận ra được bằng luật nên vẫn đi cùng câu hỏi; App nhắc "Đừng gõ thông tin riêng tư" ở ô nhập.
Nhật ký hệ thống không ghi câu hỏi, câu trả lời. Google giữ câu gửi, dữ liệu gửi kèm (lịch trình, địa điểm, tin cũ) và câu trả lời tới 55 ngày để phát hiện lạm dụng (tài liệu Gemini API "Abuse monitoring", đọc 21/12/2026). Hết phiên hay xoá tài khoản không xoá được phần Google đang giữ. Phần còn lại của OQ-27 (email, vùng xử lý) vẫn mở.

### 3.7 Lưu giữ

Cuộc hỏi chung và cuộc của chuyến chưa có lịch trình bị xoá hẳn sau 2 giờ không có câu mới (dọn mỗi 10 phút). Cuộc của chuyến đã có lịch trình giữ tới khi xoá chuyến (Bình chốt 31/12/2026, thay mốc 2 giờ chốt 21/12/2026). Mọi cuộc bị xoá ngay khi xoá chuyến, xoá tài khoản. Số lượt mỗi ngày giữ 7 ngày.

### 3.8 `TripDraft` — lên lịch qua chat

Ở cuộc hỏi chung, người dùng nhờ lên lịch thì La Cà gom thông tin qua nhiều tin. Mỗi trả lời thuộc việc này kèm bản đang có:

| Field | Kiểu | Ghi chú |
|---|---|---|
| `destinations` | `{ id, name }[]` | Đúng thứ tự đi; tối đa 5; rỗng khi chưa biết |
| `startDate`, `endDate` | `YYYY-MM-DD`, null | |
| `dayCount` | integer, null | Số ngày đã nói; có thể biết trước khi biết ngày đi |
| `budgetVnd` | integer, null | Cả chuyến |
| `departureTime`, `returnTime` | `HH:mm`, null | |
| `travelerCount` | integer, null | 1–20 |
| `interests` | `Interest[]` | Rỗng khi chưa nói |
| `preferredTransport`, `intercityTransport` | `TransportMode`, null | |
| `missing` | string[] | Trường bắt buộc của `TripInput` còn thiếu, theo thứ tự hỏi: `destinations`, `startDate`, `endDate`, `budgetVnd` |
| `isReady` | boolean | `missing` rỗng |

Giá trị đã qua giới hạn của `TripInput` ([`trip-api.md`](./trip-api.md) §3.2) lúc trả lời. Điều người dùng nói mà không dùng được (nơi ngoài danh mục, ngày đã qua, quá 14 ngày, số ngày ít hơn số điểm đến) thì không vào đây, `text` nói rõ và hỏi lại.

- Mỗi `text` hỏi tối đa một điều còn thiếu. Không hỏi trường tuỳ chọn.
- Đang gom mà hỏi chuyện khác ⇒ `tripDraft = null` ở trả lời đó; thông tin vẫn còn, tin sau gom tiếp. Người dùng nói không đi nữa ⇒ bỏ hết.
- Thông tin nằm trong cuộc trò chuyện, xoá cùng cuộc (§3.7).

**App:** `isReady = true` ⇒ mở màn tạo chuyến đã điền sẵn (`destinationIds` = `destinations[].id`), người dùng xem lại rồi bấm tạo; `POST /trip/trips` kiểm lại như mọi lần. Chỉ tự mở một lần cho mỗi trả lời; quay lại chat thì hiện nút để mở lại. Backend **không tự tạo chuyến**. Bong bóng nhắc ở màn tạo chuyến: CR-024 §4.1 mục 6.

### 3.9 `TripConversation` — cuộc La Cà của từng chuyến

Mỗi chuyến đã có lịch trình có đúng một cuộc, giữ tới khi xoá chuyến.

| Field | Kiểu | Ghi chú |
|---|---|---|
| `tripId` | UUID | |
| `conversationId` | UUID, null | `null` khi chưa nhắn câu nào |
| `destinationNames` | string[] | Đúng thứ tự đi |
| `startDate`, `endDate` | `YYYY-MM-DD` | |
| `photo` | `Photo`, null | Ảnh nhỏ của điểm đến đầu, [`place-api.md`](./place-api.md) §3.7 |
| `lastMessage` | `{ role, status, text }` | `text` tối đa 100 ký tự, `null` khi `pending` hoặc `failed`. Chưa nhắn câu nào ⇒ lời chào |
| `lastMessageAt` | ISO UTC | Chưa nhắn câu nào ⇒ lúc chọn phương án |

**App:** gộp các dòng này vào màn Trò chuyện, ngay dưới dòng "La Cà" chung. Mở dòng, hoặc bấm La Cà ở màn lịch trình ⇒ gọi §2.5, rồi gửi câu bằng `tripId` hoặc `conversationId`. Đề xuất cũ vẫn theo `isExpired` và `baseVersion` (§3.4).

## 4. Mã lỗi

| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `ASSISTANT_CONVERSATION_NOT_FOUND` | 404 | Cuộc trò chuyện này không còn. | This conversation is no longer available. | §2.1, hết phiên |
| `ASSISTANT_MESSAGE_NOT_FOUND` | 404 | Không tìm thấy tin nhắn này. | Message not found. | §2.2, §2.5 |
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
| Hỏi chung: `lên lịch`, tên điểm đến, `N ngày`, `dd/MM/yyyy`, `N triệu`, `N người` | `completed` với `tripDraft`; năm loại sau chỉ khi đang gom |
| Hỏi chung, đang gom: `thôi không đi` | Bỏ bản đang gom, `tripDraft = null` |
| Còn lại | `completed`, câu trả lời và tối đa 3 thẻ nơi đi |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 21/12/2026 | Tạo: 3 endpoint, đề xuất sửa lịch, hỏi chung, lượt mỗi ngày; cuộc trò chuyện chỉ giữ trong phiên | CASC-E-033 |
| v0.2 | 21/12/2026 | Đổi quán theo bữa: `days[].meals[]` thay `diningPlaceIds`, `Change.meal`, lý do `meal_unclear` (TASK-081) | CASC-E-034 |
| v0.3 | 29/12/2026 | `no_valid_schedule`: khi Backend bật lịch trải cả ngày (mặc định tắt), chỉ chuyến trong ngày bị chặn đề xuất trước giờ đi. Không đổi field, mã lỗi (CR-016, TASK-163). Bình chốt, Sang đồng ý 29/12/2026 (Bình báo lại) | CASC-E-043 |
| v0.4 | 29/12/2026 | §3.6: không gửi AI tên, địa chỉ, toạ độ nơi tự thêm. Không đổi field, mã lỗi (CR-019; Bình chốt; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-044 |
| v0.5 | 31/12/2026 | `AssistantMessage.tripDraft` (§3.8): gom thông tin chuyến ở cuộc hỏi chung. Không đổi endpoint, mã lỗi (CR-024, TASK-205; Bình chốt; Sang đồng ý, Bình báo lại 31/12/2026) | CASC-E-057 |
| v0.6 | 31/12/2026 | §2.4, §2.5, §3.9: mỗi chuyến đã có lịch trình có một cuộc La Cà giữ tới khi xoá chuyến; `POST` với `tripId` của chuyến đó nhắn tiếp vào cuộc đang có thay vì mở cuộc mới. Không thêm mã lỗi (CR-024, TASK-206; Bình chốt; Sang đồng ý, Bình báo lại 31/12/2026) | CASC-E-058 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-AS-01 | **Đã chốt 29/12/2026 (Bình):** trả `not_supported`, người dùng tự sửa trong lịch. Câu hỏi gốc: Người dùng nhờ La Cà đổi giờ, chuyển ngày hoặc bỏ nơi tự thêm thì sao? AI chỉ thấy nhãn "Nơi tự thêm" nên không biết nơi nào | §3.3, §3.6 | Bình |
