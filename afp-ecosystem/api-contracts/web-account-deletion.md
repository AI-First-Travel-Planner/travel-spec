---
version: v0.3
status: withdrawn
provider: afp-backend
consumers: [web]
---
# web-account-deletion.md

> ⛔ **Withdrawn 09/12/2026** theo CR-001 Q2 (Sang chốt 17/11/2026): bỏ phát hành Google Play ⇒ bỏ trang web xoá tài khoản (FR-ATP-110 Withdrawn, F-GD1-09). Xoá tài khoản trong ứng dụng giữ nguyên (`account-api.md`, FR-ATP-09). Nội dung dưới đây giữ làm lịch sử; không thi công, không có trong `registry.md`.

> Contract L3a cho trang web công khai yêu cầu xoá tài khoản (bề mặt `web`, module `web` của Backend).
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1.

## 1. Phạm vi

| Feature | Tên | Phủ |
|---|---|---|
| F-GD1-09 | Xoá tài khoản qua trang web | AC-F09.1 → F09.5 · FR-ATP-110 · BRULE-ATP-42 · BG-06 · NFR-GD1-02, 05 |

- Người dùng: Chủ tài khoản qua web (CTK) — không mở ứng dụng, **không đăng nhập**.
- Luồng (OQ-10, DECISIONS 23/10/2026): nhập email ⇒ hệ thống gửi mã xác minh tới email đó ⇒ nhập mã đúng ⇒ yêu cầu được ghi nhận ⇒ đội vận hành (Sang hoặc Bichla) xử lý **thủ công**, hoàn tất trong **tối đa 7 ngày**, báo kết quả qua email. Áp cho cả tài khoản Google (AC-F09.3).
- Kết quả xoá giống F-GD1-08 (`account-api.md` §2.9 bước 1–5): không đăng nhập được, không còn dữ liệu (AC-F09.1).
- **Ngoài contract:** trang HTML (URL công khai, khai ở Google Play — AC-F09.2; nội dung "dữ liệu đang dùng bị xoá trong tối đa 7 ngày sau xác minh; bản sao lưu và nhật ký xoá trong tối đa 30 ngày kể từ lúc xoá" — AC-F09.4, PRD-GD1 v2.2) và công cụ nội bộ để đội vận hành xử lý yêu cầu (`/internal/**` hoặc lệnh vận hành — Backend tự quyết, không có consumer ngoài Backend).

### Lifecycle `Yêu cầu xoá qua web` (PRD-GD1 §9)

```mermaid
stateDiagram-v2
    [*] --> received: POST deletion-requests
    received --> verified: mã đúng
    received --> expired: hết hạn mã, không nhập
    verified --> completed: đội vận hành xoá (≤ 7 ngày), email báo kết quả
```

Giá trị enum: `received` · `verified` · `completed` · `expired`. Web chỉ thấy `received` và `verified` qua API; `completed` báo qua email.

## 2. Endpoint

Tiền tố: `/api/web/v1/account`. Không có `Authorization`.

### 2.1 `POST /api/web/v1/account/deletion-requests` — gửi yêu cầu, nhận mã qua email

- **Phủ:** AC-F09.3.
- **Auth:** không. **Header:** `Idempotency-Key` bắt buộc (trang web sinh UUIDv7 mỗi lần bấm gửi, thử lại giữ nguyên).
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `email` | string | ✔ | Định dạng email, ≤ 254 ký tự, so khớp không phân biệt hoa thường |

```json
{ "email": "an.nguyen@example.com" }
```

- **Response `202`** — khi email có tài khoản (kể cả tài khoản Google): gửi mã, trả các field dưới đây. Email không có tài khoản ⇒ không gửi mã, trả `404 ACCOUNT_DELETION_EMAIL_NOT_FOUND` (chủ dự án chốt 26/10/2026: bỏ che email, đóng CQ-WD-01).

| Field | Kiểu | Ghi chú |
|---|---|---|
| `requestId` | UUIDv7 | Dùng cho bước xác minh |
| `codeExpiresAt` | ISO UTC | Hết hạn ⇒ yêu cầu chuyển `expired` |

```json
{ "success": true, "data": {
  "requestId": "01900000-0000-7000-8000-0000000d0001",
  "codeExpiresAt": "2026-10-25T03:15:00Z"
} }
```

- **Quy tắc:** mã là ⏳ 6 chữ số, hiệu lực ⏳ 15 phút (Chờ quyết CQ-WD-02). Gửi yêu cầu mới cho cùng email làm mã cũ hết hiệu lực. Email không ghi log (`04-conventions.md`).
- **Lỗi:** `422 ACCOUNT_DELETION_EMAIL_INVALID` (fieldError tại `email`) · `429 COMMON_RATE_LIMITED` theo email và địa chỉ IP — ngưỡng **Chờ quyết (OQ-16)** · `503 ACCOUNT_EMAIL_SEND_FAILED` (INT-04 lỗi, chỉ trả khi không đưa được email vào hàng gửi).
- **Idempotency:** cùng key ⇒ cùng `requestId`, không gửi mã lần hai.

### 2.2 `POST /api/web/v1/account/deletion-requests/{requestId}/verification` — nhập mã xác minh

- **Phủ:** AC-F09.3, F09.5.
- **Auth:** không.
- **Path:** `requestId` UUIDv7.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `code` | string | ✔ | ⏳ đúng 6 chữ số |

```json
{ "code": "482913" }
```

- **Response `200`:**

| Field | Kiểu | Ghi chú |
|---|---|---|
| `requestId` | UUIDv7 | |
| `status` | enum | `verified` |
| `verifiedAt` | ISO UTC | |
| `completeBy` | `YYYY-MM-DD` + `timezone` | Hạn hoàn tất = ngày xác minh + 7 ngày (AC-F09.5) |
| `timezone` | IANA | `Asia/Ho_Chi_Minh` |

```json
{ "success": true, "data": {
  "requestId": "01900000-0000-7000-8000-0000000d0001",
  "status": "verified",
  "verifiedAt": "2026-10-25T03:05:00Z",
  "completeBy": "2026-11-01",
  "timezone": "Asia/Ho_Chi_Minh"
} }
```

- **Quy tắc:** chỉ yêu cầu có mã đúng mới được ghi nhận cho đội vận hành (AC-F09.3). Trong lúc chờ xử lý, nếu tài khoản đã bị xoá trong ứng dụng thì đội vận hành đóng yêu cầu và vẫn báo email `[derived]`.
- **Lỗi:** `404 ACCOUNT_DELETION_REQUEST_NOT_FOUND` · `422 ACCOUNT_DELETION_CODE_INVALID` · `410 ACCOUNT_DELETION_CODE_EXPIRED` · `429 ACCOUNT_DELETION_TOO_MANY_ATTEMPTS` (số lần nhập sai tối đa: **Chờ quyết OQ-16**; vượt ⇒ yêu cầu chuyển `expired`, phải gửi yêu cầu mới).
- **Idempotency:** nhập lại đúng mã cho yêu cầu đã `verified` ⇒ `200` với cùng dữ liệu; không tạo yêu cầu thứ hai. Không cần `Idempotency-Key`.

## 3. Mô hình dữ liệu

| Field | Kiểu | Ghi chú |
|---|---|---|
| `DeletionRequest.requestId` | UUIDv7 | |
| `DeletionRequest.status` | enum | `received` · `verified` · `completed` · `expired` |
| `DeletionRequest.codeExpiresAt` | ISO UTC | |
| `DeletionRequest.verifiedAt` | ISO UTC \| null | |
| `DeletionRequest.completeBy` | `YYYY-MM-DD` \| null | Chỉ khi `verified` |

Bản ghi yêu cầu chứa email (PII — PRD-GD1 §9); thời gian giữ sau khi hoàn tất: **CQ-WD-03**.

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `ACCOUNT_DELETION_EMAIL_INVALID` | 422 | Email không đúng định dạng. | Invalid email format. |
| `ACCOUNT_DELETION_REQUEST_NOT_FOUND` | 404 | Không tìm thấy yêu cầu. Vui lòng gửi lại yêu cầu xoá. | Request not found. Please submit a new deletion request. |
| `ACCOUNT_DELETION_CODE_INVALID` | 422 | Mã xác minh không đúng. | Incorrect verification code. |
| `ACCOUNT_DELETION_CODE_EXPIRED` | 410 | Mã xác minh đã hết hạn. Vui lòng gửi lại yêu cầu. | Verification code expired. Please submit again. |
| `ACCOUNT_DELETION_TOO_MANY_ATTEMPTS` | 429 | Bạn đã nhập sai quá số lần cho phép. Vui lòng gửi lại yêu cầu. | Too many incorrect attempts. Please submit again. |
| `ACCOUNT_EMAIL_SEND_FAILED` | 503 | Chưa gửi được email, vui lòng thử lại. | Could not send the email, please retry. |

## 5. Mock

| Đầu vào | Kết quả |
|---|---|
| Mọi email hợp lệ ở §2.1 | `202`, `requestId = 01900000-0000-7000-8000-0000000d0001`, `codeExpiresAt` = hiện tại + 15 phút |
| `email = "mail-down@mock.atp"` | `503 ACCOUNT_EMAIL_SEND_FAILED` |
| `code = "000000"` | `200 verified`, `completeBy` = hôm nay + 7 ngày |
| `code = "111111"` | `410 ACCOUNT_DELETION_CODE_EXPIRED` |
| `code = "999999"` | `429 ACCOUNT_DELETION_TOO_MANY_ATTEMPTS` |
| Mã khác | `422 ACCOUNT_DELETION_CODE_INVALID` |
| `requestId` khác giá trị mock | `404 ACCOUNT_DELETION_REQUEST_NOT_FOUND` |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 24/10/2026 | Khởi tạo: 2 endpoint web (gửi yêu cầu + mã email, xác minh mã); lifecycle yêu cầu; xử lý thủ công ≤ 7 ngày ngoài contract. Nguồn: PRD-GD1 v2.0, OQ-10 | CASC-E-002 |
| v0.1.1 | 26/10/2026 | Sửa chú thích nội dung trang web theo AC-F09.4 của PRD-GD1 v2.2 (xoá trong ≤ 7 ngày sau xác minh). Không đổi endpoint, kiểu hay mã lỗi | CASC-E-007 |
| v0.2 | 26/10/2026 | `POST /deletion-requests`: email không có tài khoản trả `404 ACCOUNT_DELETION_EMAIL_NOT_FOUND`, không gửi mã (bỏ "luôn giống nhau"). Đóng CQ-WD-01. Nguồn: PRD-GD1 v2.2 | CASC-E-008 |
| v0.3 | 09/12/2026 | Withdrawn theo CR-001 Q2: bỏ 2 endpoint web, gỡ khỏi `registry.md`; CQ-WD-02 không còn hiệu lực. Chưa có code, không có consumer đang dùng | CASC-E-017 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-WD-01 | **Đã đóng 26/10/2026:** email không có tài khoản ⇒ `404 ACCOUNT_DELETION_EMAIL_NOT_FOUND` | §2.1 | Chủ dự án |
| CQ-WD-02 | Độ dài mã, thời hạn mã (đề xuất 6 chữ số, 15 phút) — lifecycle PRD có trạng thái "Hết hạn" nhưng không nêu thời hạn | §2.1, §2.2 | Backend TL |
| CQ-WD-03 | Giữ bản ghi yêu cầu (có email) bao lâu sau khi hoàn tất — theo chu kỳ nhật ký 30 ngày của BRULE-ATP-42? Có thuộc audit trail OQ-16 không? | Data safety · NFR-GD1-04 | Chủ dự án + Backend TL |
| CQ-WD-04 | Có cần chống bot (captcha) ngoài giới hạn tần suất không? PRD không nêu | §2.1 | Backend TL (gắn OQ-16) |
