---
version: v0.2
status: signed
provider: afp-backend
consumers: [afp-app]
---
# realtime-api.md · Đồng bộ tức thì cho nhắn riêng

> Hiệu lực sau khi PR spec được duyệt và merge. Phạm vi [CR-026](../cr/CR-026-tin-nhan-websocket-fcm.md), AC-NN-89.1, 89.2 và FR-KP-73. Theo [ADR-E14](../ecosystem-adrs/ADR-E14-websocket-cho-nhan-rieng.md) và [quy ước chung](_conventions.md).
> REST là nguồn dữ liệu. WebSocket chuyển thay đổi khi app ở foreground. Khi app ở nền, thông báo dùng [notification-api](notification-api.md) §3.6.

## 1. Phạm vi và quyền

- Một tài khoản tối đa 5 kết nối. Cùng tài khoản và cùng `deviceId` chỉ giữ kết nối mới nhất. Dùng UUID cài đặt đã có của App; máy vẫn có ID nếu người dùng chưa cấp quyền FCM. Máy chủ xác định người dùng từ Bearer hợp lệ lúc cấp vé. `deviceId` chỉ để phân biệt cài đặt, không cấp quyền.
- Trong môi trường triển khai chỉ dùng WSS trên host của backend hiện tại. Vé là bí mật, không ghi vào bất cứ log URL hoặc log ứng dụng nào. Không đặt Bearer vào URL, không ghi nội dung khung. Server trả URL cố định theo môi trường đáng tin cậy; app kiểm cùng host HTTPS và đường dẫn chính xác trước khi thêm vé.
- Chỉ người là thành viên và còn quyền xem cuộc theo [chat-api](chat-api.md) §1.4 nhận dữ liệu. Kiểm phiên và quyền khi upgrade, khi heartbeat và trước khi phát dữ liệu; nếu kiểm không được thì dừng phát. Khi phiên hết hạn hoặc bị thu hồi thì ngắt. Khi bị chặn giữa phiên, không phát tiếp nội dung của cuộc.
- Sự kiện chat được phát nội bộ trong giao dịch lưu thay đổi. Chỉ chuyển khung WebSocket sau commit thành công; rollback không phát khung. Người gửi ở thiết bị khác cũng nhận sự kiện nếu còn quyền. App ghép theo `id` của tin và giữ bản có `syncSeq` mới nhất; `clientMessageId` ghép tin đang gửi.

## 2. Kết nối

### 2.1 `POST /api/app/v1/realtime/tickets`

Bearer như HTTP thường. Thân `{ "deviceId": "<uuid>" }`, bắt buộc. Mỗi lần cấp vé mới, không cần `Idempotency-Key`. Tối đa 20 vé/phút/tài khoản. Vé sống 30 giây tính từ lúc cấp, chỉ đổi một lần ngay cả khi hai yêu cầu đồng thời. Ràng vé với tài khoản, thiết bị và phiên đã xác thực; server không cho client chọn tài khoản nhận.

```json
{ "success": true, "data": { "ticket": "<opaque>", "expiresInSeconds": 30, "url": "wss://api.example.test/api/app/v1/realtime/socket" } }
```

`200` với ba trường không null. Lỗi dùng chung `401 AUTH_*`, `403 ACCOUNT_NOT_REGISTERED` hoặc `ACCOUNT_SUSPENDED` theo guard hiện hành, `422 COMMON_VALIDATION_FAILED`, `429 COMMON_RATE_LIMITED` với `Retry-After`, lỗi hạ tầng theo quy ước chung.

### 2.2 `GET /api/app/v1/realtime/socket` (WebSocket Upgrade)

Query duy nhất cần cho phiên là `ticket`. Dùng vé đã cấp thay cho Bearer trên đường dẫn upgrade; không nới quyền cho route khác. Kiểm và đổi vé trước khi trả HTTP `101`. Sau `101`, gửi `hello`; chỉ phiên mới đã upgrade hợp lệ mới thay phiên cũ cùng thiết bị.

| Kết quả trước khi upgrade | HTTP | App xử lý |
|---|---|---|
| Thiếu vé, vé sai, hết hạn, đã đổi hoặc phiên không còn hợp lệ | `401` | Xin vé mới qua luồng xác thực hiện có nếu còn phiên |
| Vé hợp lệ nhưng tài khoản bị khoá hoặc đã xoá | `403` | Kiểm lại qua API cấp vé và dùng cách xử lý phiên hiện có khi được xác nhận |
| Vượt 5 kết nối, sau khi tính việc thay cùng thiết bị | `429` + `Retry-After` | Chờ theo `Retry-After` rồi xin vé mới |

Upgrade bị từ chối không có mã đóng WebSocket. Nếu thư viện chỉ báo lỗi bắt tay mà không trả HTTP status, App giữ đường bù REST và thử lại theo khoảng lùi, xin vé mới mỗi lần. Chỉ xử lý đăng xuất khi luồng xác thực hiện có xác nhận phiên không hợp lệ, không suy ra từ lỗi kết nối. Sau `101`, tiếp tục kiểm phiên bằng cơ chế xác thực hiện có; lỗi kiểm phiên hoặc không xác định được quyền thì không phát dữ liệu, dùng mã đóng ở §3 khi phiên không còn hợp lệ.

## 3. Khung JSON và bù dữ liệu

Kích thước tối đa 16 KiB cho mỗi khung UTF-8. Mọi khung server gồm `type` (string), `id` (UUIDv7 của khung), `data` (object). App chỉ gửi `{ "type": "ping" }`; mọi gửi, sửa và đánh dấu đã đọc vẫn đi qua REST.

| Loại server gửi | Dữ liệu `data` |
|---|---|
| `hello` | `serverTime` (ISO UTC), `heartbeatSeconds: 25` |
| `pong` | `{}` |
| `chat.message.created` | `conversationId` (UUID), `message` ([ChatMessage](chat-api.md) §3.2, dựng riêng cho tài khoản nhận) |
| `chat.message.updated` | Như created, phát sau thu hồi hoặc thay đổi tim |
| `chat.conversation.changed` | `conversationId` (UUID), `reason` (`read`, `muted`; từ v0.2 thêm `joined`, `left`); phát tới thiết bị của chính người đổi trạng thái, vào hoặc ra khỏi nhóm |
| `resync` | `scope: "all"`; app lấy bù cuộc đang xem |

Khi nhận `hello`, lấy bù `GET …/messages?since=…` theo [chat-api](chat-api.md) §2.4, kể cả lần nối đầu nếu cuộc đã tải. Mốc bù chỉ tiến theo `latestSyncSeq` của REST; **không** nhảy mốc theo khung đến trước, theo trang cuộn hoặc theo POST gửi. Nếu luồng khung có khoảng trống hoặc nhận `resync`, gọi bù. Mã `CHAT_SYNC_TOO_OLD` thì tải trang mới nhất. Ghép REST và khung trùng theo ID tin và so `syncSeq`, kể cả khung tới trong khi REST còn đang chạy.

Nếu Backend biết một khung chat sau commit bị bỏ hoặc không thể xếp hàng/gửi, Backend phải gửi `resync` cho socket có thể đã lỡ khung đó, kể cả khi không còn tin tiếp theo. Nếu không thể bảo đảm phát `resync`, đóng socket với `1011` để App nối lại và lấy bù. Khi không xác định được chính xác socket nào bị ảnh hưởng, áp dụng cho tất cả socket chat có thể bị ảnh hưởng. `pong` chỉ xác nhận kết nối còn sống. Nhận `resync` mà REST đang lỗi thì App giữ nhu cầu bù và thử lại theo đường dự phòng tới khi lấy bù xong.

App ping mỗi 25 giây, đợi pong tối đa 10 giây; Backend đóng nếu im lặng quá 60 giây. Nối lại 1, 2, 4, 8, 16, tối đa 30 giây, dao động ±20%, tôn trọng `Retry-After`. Ra nền đóng và huỷ hẹn giờ. Khi socket chưa dùng được và app còn trên màn cuộc, giữ đường hỏi tin hiện tại; khi đã `hello` và bù xong thì dừng hỏi định kỳ.

| Mã đóng | Xử lý |
|---|---|
| `1000` | Đóng bình thường khi app rời foreground |
| `1001` | Server dừng; nối lại sau ít nhất 5 giây nếu app còn foreground |
| `4401` | Phiên đã kết nối hết hạn hoặc bị thu hồi; làm mới qua luồng xác thực hiện có và xin vé mới nếu còn đăng nhập |
| `4403` | Tài khoản không còn được phép; dùng cách xử lý phiên hiện có |
| `4408` | Hết thời gian heartbeat; nối lại |
| `4409` | Kết nối bị thay bởi cùng thiết bị; phiên cũ không tự nối lại |
| `1011` | Backend không thể bảo đảm đồng bộ socket; nối lại theo khoảng lùi và lấy bù sau `hello` |

## 4. Mock và kiểm thử

Dùng phiên `mock:user-a` và `mock:user-b` qua hai kết nối thật trên môi trường thử cục bộ, người C ở ngoài cuộc. Tin chat được lưu theo HTTP như hiện tại. Kiểm vé dùng lại, rollback, khung đến đảo thứ tự, đọc/tắt theo thiết bị và bù sau mất mạng. Không dùng Firebase thật cho tự động hoá.

## 5. Changelog

| Phiên bản | Ngày | Thay đổi | Cascade |
|---|---|---|---|
| v0.2 | 31/12/2026 | Các khung chat áp cho cả nhóm chuyến; `chat.conversation.changed` thêm `reason` `joined`, `left`. App gặp `reason` lạ thì tải lại danh sách cuộc (CR-027, TASK-214) | CASC-E-062 |
| v0.1 | 31/12/2026 | Vé và socket JSON cho chat riêng | CASC-E-056 |
