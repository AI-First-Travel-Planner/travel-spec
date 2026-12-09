---
version: v0.3.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# account-api.md

> Contract L3a giữa App và Backend cho tài khoản, đồng ý 18+, hồ sơ du lịch, đăng xuất, xoá tài khoản trong ứng dụng.
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Danh mục endpoint: [`registry.md`](./registry.md).
> **§4.1 của file này chứa mã lỗi và hành vi dùng chung** cho mọi contract GĐ1 (trip, itinerary, place, route; `web-account-deletion` đã Withdrawn).

## 1. Phạm vi

| Feature | Tên | Phần nằm trong contract này | Phần KHÔNG qua Backend |
|---|---|---|---|
| F-GD1-01 | Đăng ký bằng email | Tạo tài khoản ATP sau khi đã có danh tính (`POST /me`), chống tạo trùng | Tạo danh tính email + mật khẩu, kiểm email trùng, độ dài mật khẩu: App ↔ nhà cung cấp danh tính (IdP) |
| F-GD1-02 | Xác minh email | Gửi email xác minh khi tạo tài khoản, gửi lại (§2.4) | Trang mở từ liên kết: trang hành động của Firebase (§2.10) |
| F-GD1-03 | Đăng nhập email | Kiểm token trên mọi endpoint, hết phiên | Đăng nhập, khoá 15' sau 5 lần sai: App ↔ IdP (xem CQ-AC-01) |
| F-GD1-04 | Đăng nhập Google | Tạo tài khoản ATP lần đầu, không cần xác minh email | Luồng Google Sign-In: App ↔ Google ↔ IdP |
| F-GD1-05 | Đặt lại mật khẩu | Kiểm điều kiện, yêu cầu gửi liên kết (§2.5) | Trang đặt mật khẩu mới: trang hành động của Firebase (§2.10) |
| F-GD1-06 | Đăng xuất | Thu hồi phiên ở máy chủ | Xoá phiên IdP trên máy |
| F-GD1-07 | Hồ sơ du lịch | Đọc, lưu | — |
| F-GD1-08 | Xoá tài khoản trong ứng dụng | `DELETE /me` | Màn xác nhận (nội dung AC-F08.2) |
| F-GD1-36 | Chính sách quyền riêng tư | Trả đường dẫn công khai cho App | Trang chính sách do module `web` phục vụ |
| F-GD1-39 | Đồng ý 18+ khi đăng ký | Phiên bản điều khoản hiện hành; lưu thời điểm + phiên bản đã đồng ý | Ô đồng ý trên màn đăng ký |

~~Xoá qua trang web (F-GD1-09) ở [`web-account-deletion.md`](./web-account-deletion.md).~~ Withdrawn 09/12/2026 theo CR-001 Q2; chỉ còn xoá trong ứng dụng.

### 1.1 Mô hình xác thực — provider-agnostic

- Đăng ký, đăng nhập (email/mật khẩu, Google), băm mật khẩu do **nhà cung cấp danh tính (IdP)** đảm nhận. Backend **không nhận, không lưu mật khẩu** khi đăng ký hay đăng nhập (NFR-ATP-01, AC-F01.4).
- Sau khi đăng nhập ở IdP, App gửi **ID token do IdP phát** trong `Authorization: Bearer <idToken>`. Backend kiểm chữ ký, `iss`, `aud`, `exp`, rồi rút ra: `sub` (mã danh tính IdP), `email`, trạng thái xác minh email, phương thức đăng nhập.
- Tài khoản ATP (`Account.id`, UUIDv7) gắn 1-1 với `sub` của IdP. Mọi dữ liệu người dùng lọc theo `Account.id` lấy từ token, không bao giờ lấy từ tham số do client gửi (R-03).
- Token còn hạn nhưng chưa có tài khoản ATP (chưa đồng ý 18+) ⇒ mọi endpoint cần đăng nhập trả `403 ACCOUNT_NOT_REGISTERED`, trừ `POST /me` và `GET /legal`.
- ⏳ **Giả định IdP = Firebase Authentication** theo ADR-E06 (*Proposed*, chưa có file ADR). Ánh xạ: `firebase.sign_in_provider` `password` → `email_password`, `google.com` → `google`; `email_verified` → `emailVerification`. Đổi IdP chỉ đổi phần ánh xạ ở Backend, **không đổi contract**. Đường 2 nếu ADR-E06 chọn tự xây: thêm endpoint đăng ký/đăng nhập vào contract này (bump minor), các endpoint hiện có giữ nguyên.

## 2. Endpoint

Tiền tố: `/api/app/v1/account`. Header theo `_conventions.md` §5. Hành vi chung (idempotency, kiểm quyền, thử lại): §4.1.

### 2.1 `GET /api/app/v1/account/legal` — điều khoản hiện hành

- **Mục đích:** App lấy phiên bản điều khoản và đường dẫn điều khoản, chính sách để hiện trên màn đăng ký và gửi kèm khi đồng ý.
- **Phủ:** F-GD1-39 (AC-F39.2, F39.3) · F-GD1-36 (AC-F36.1) · TR-ATP-04.
- **Auth:** không.
- **Request:** không có tham số.
- **Response `200`:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `termsVersion` | string | ✔ | Mã phiên bản điều khoản hiện hành, ≤ 32 ký tự |
| `termsUrl` | string (URL HTTPS) | ✔ | Trang điều khoản sử dụng công khai |
| `privacyPolicyUrl` | string (URL HTTPS) | ✔ | Trang chính sách quyền riêng tư công khai (cùng URL khai ở Google Play) |

```json
{ "success": true, "data": {
  "termsVersion": "2026-10-25",
  "termsUrl": "https://<host>/terms",
  "privacyPolicyUrl": "https://<host>/privacy"
} }
```

- **Lỗi:** `500 COMMON_INTERNAL_ERROR`.
- **Idempotency:** GET. App được cache tới khi `POST /me` trả `ACCOUNT_TERMS_VERSION_OUTDATED`.

### 2.2 `POST /api/app/v1/account/me` — tạo tài khoản ATP kèm đồng ý 18+

- **Mục đích:** sau khi khách tạo danh tính ở IdP (email lần đầu) hoặc đăng nhập Google lần đầu, App gửi bản đồng ý để Backend tạo tài khoản ATP. Chưa đồng ý thì không có tài khoản ATP.
- **Phủ:** F-GD1-01 (AC-F01.1, F01.6) · F-GD1-04 (AC-F04.3) · F-GD1-39 (AC-F39.1, F39.2) · F-GD1-02 (AC-F02.1) · FR-ATP-01, 03.
- **Auth:** Bearer ID token (đã có danh tính IdP, chưa cần tài khoản ATP).
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `consent.accepted` | boolean | ✔ | Phải là `true` — một ô: xác nhận đủ 18 tuổi + đồng ý điều khoản sử dụng + đồng ý xử lý dữ liệu cá nhân (F-GD1-39) |
| `consent.termsVersion` | string | ✔ | Bằng `termsVersion` hiện hành của `GET /legal` |

```json
{ "consent": { "accepted": true, "termsVersion": "2026-10-25" } }
```

- **Response `201`** (tạo mới) hoặc **`200`** (tài khoản ATP của `sub` này đã có — gửi lại không tạo bản thứ hai, AC-F01.6): `Account` (§3.1).

```json
{ "success": true, "data": {
  "id": "01900000-0000-7000-8000-0000000a0001",
  "email": "an.nguyen@example.com",
  "signInMethods": ["email_password"],
  "emailVerification": "unverified",
  "consent": { "termsVersion": "2026-10-25", "acceptedAt": "2026-10-25T02:10:00Z" },
  "createdAt": "2026-10-25T02:10:00Z"
} }
```

- **Quy tắc nghiệp vụ:**
  - Lưu thời điểm và phiên bản điều khoản đã đồng ý (AC-F39.2).
  - Tài khoản đăng nhập bằng email/mật khẩu, chưa xác minh ⇒ Backend gửi email xác minh ngay sau khi tạo (AC-F02.1, INT-04), thư do Firebase gửi (ADR-E06 sửa 09/12/2026). Gửi email lỗi không làm hỏng việc tạo tài khoản; người dùng gửi lại bằng §2.4. Gọi lại cùng `Idempotency-Key` không gửi lần hai.
  - Tài khoản Google ⇒ `emailVerification = not_required`, không gửi email (BRULE-ATP-41, AC-F02.3).
  - Email đã có danh tính khác ở IdP (AC-F01.2) bị IdP chặn **trước** bước này; App hiện lỗi tại trường email theo mã của IdP.
  - Khách bỏ ô đồng ý ⇒ App không gọi endpoint này và xoá danh tính IdP vừa tạo trên máy (AC-F39.1). Bản ghi IdP mồ côi: CQ-AC-02.
- **Lỗi:** `422 ACCOUNT_CONSENT_REQUIRED` · `409 ACCOUNT_TERMS_VERSION_OUTDATED` · `401 AUTH_*` · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.
- **Idempotency:** theo `Idempotency-Key` (§4.1) **và** theo `sub` — một `sub` chỉ có một tài khoản ATP.

### 2.3 `GET /api/app/v1/account/me` — tài khoản hiện tại

- **Mục đích:** App gọi khi mở ứng dụng và sau đăng nhập để biết có tài khoản ATP chưa, trạng thái xác minh email (lời nhắc AC-F02.6).
- **Phủ:** F-GD1-03 (AC-F03.1, F03.5) · F-GD1-04 (AC-F04.1) · F-GD1-02 (AC-F02.6).
- **Auth:** Bearer.
- **Response `200`:** `Account` (§3.1).
- **Lỗi:** `403 ACCOUNT_NOT_REGISTERED` (App chuyển màn đồng ý rồi gọi `POST /me`) · `401 AUTH_TOKEN_EXPIRED` (App làm mới token qua IdP một lần rồi thử lại; vẫn lỗi ⇒ yêu cầu đăng nhập lại, dữ liệu đã lưu trên máy chủ không mất — AC-F03.5) · `401 AUTH_SESSION_REVOKED`.
- **Idempotency:** GET.

### 2.4 `POST /api/app/v1/account/me/email-verification` — gửi lại email xác minh

- **Phủ:** F-GD1-02 (AC-F02.4) · FR-ATP-07 · SOW §9.2.
- **Auth:** Bearer. **Header:** `Idempotency-Key` bắt buộc.
- **Request body:** không có (`{}`).
- **Response `202`:** `{ "sentAt": "<ISO UTC>" }`. Thư do Firebase gửi, mẫu tiếng Việt (ADR-E06 sửa 09/12/2026). Liên kết cũ còn hạn vẫn xác minh được cùng email đó — Firebase không huỷ mã cũ khi phát mã mới; không có hại vì cùng một email (thay AC-F02.5 "liên kết mới thay liên kết cũ", ghi ở ADR-E06 sửa 09/12/2026).
- **Quy tắc:** trạng thái xác minh đọc lại từ IdP trước khi gửi — IdP báo đã xác minh ⇒ cập nhật tài khoản, trả `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`, không gửi.
- **Lỗi:** `409 ACCOUNT_EMAIL_ALREADY_VERIFIED` · `409 ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED` (tài khoản Google) · `503 ACCOUNT_EMAIL_SEND_FAILED` (INT-04 lỗi — cho gửi lại) · `429 COMMON_RATE_LIMITED` (Firebase báo vượt hạn mức gửi; ngưỡng riêng của Backend: Chờ quyết OQ-16).
- **Idempotency:** cùng key ⇒ không gửi email lần hai, trả lại response cũ.
- Thời hạn liên kết: theo Firebase (OQ-20 đóng theo hạn của IdP, ADR-E06 sửa 09/12/2026).

### 2.5 `POST /api/app/v1/account/password-reset-requests` — yêu cầu đặt lại mật khẩu

- **Phủ:** F-GD1-05 (AC-F05.1, F05.3, F05.5, F05.6) · F-GD1-02 (AC-F02.6) · FR-ATP-08.
- **Auth:** không. **Header:** `Idempotency-Key` bắt buộc.
- **Request body:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `email` | string | ✔ | Định dạng email, ≤ 254 ký tự |

- **Response `202`** — khi email có tài khoản, có phương thức mật khẩu, đã xác minh và thư được xếp hàng gửi: `{ "accepted": true }`. Các trường hợp còn lại: xem Quy tắc (`409`).
- **Quy tắc:**
  - Email có tài khoản, có phương thức mật khẩu, **đã xác minh** ⇒ gửi email chứa liên kết mở trang đặt mật khẩu mới (§2.10; AC-F05.1, F05.6). Thư do Firebase gửi, mẫu tiếng Việt (ADR-E06 sửa 09/12/2026).
  - So email không phân biệt hoa thường. Trạng thái xác minh: tài khoản ghi "chưa xác minh" thì đọc lại từ IdP trước khi trả `email_unverified` (người dùng có thể vừa xác minh trên trình duyệt).
  - Tài khoản chỉ có Google hoặc email chưa xác minh (AC-F05.5, F02.6): không gửi thư, trả `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` kèm `details.reason` ∈ `google_only` · `email_unverified`. App hiện hướng dẫn tương ứng (chủ dự án chốt 26/10/2026: bỏ AC-F05.3 che email, đóng CQ-AC-03).
  - Email chưa đăng ký ⇒ không gửi thư, trả `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` với `details.reason = not_found` (AC-F05.3).
  - Vì response tiết lộ trạng thái tài khoản, ngưỡng giới hạn tần suất theo email và địa chỉ IP là bắt buộc (OQ-16).
- **Lỗi:** `422 ACCOUNT_EMAIL_INVALID` · `429 COMMON_RATE_LIMITED` (Firebase báo vượt hạn mức gửi; ngưỡng riêng của Backend: Chờ quyết OQ-16) · `503 ACCOUNT_EMAIL_SEND_FAILED` khi không gọi được Firebase gửi thư.
- **Idempotency:** cùng key ⇒ không gửi email lần hai, trả lại response cũ.
- Thời hạn liên kết: theo Firebase (OQ-20 đóng theo hạn của IdP).

### 2.6 `POST /api/app/v1/account/sign-out` — đăng xuất

- **Phủ:** F-GD1-06 (AC-F06.1, F06.2, F06.3) · FR-ATP-06.
- **Auth:** Bearer.
- **Request body:** không có.
- **Response `200`:** `{ "signedOutAt": "<ISO UTC>" }`.
- **Quy tắc:** Backend thu hồi token đang trình (lưu dấu băm tới hết `exp`); mọi lời gọi sau đó bằng token này trả `401 AUTH_SESSION_REVOKED` (AC-F06.2). App đồng thời đăng xuất IdP trên máy (xoá refresh token). Không ảnh hưởng phiên trên thiết bị khác. Dữ liệu chuyến đi không bị xoá (AC-F06.3).
- **Lỗi:** `401 AUTH_*`. App coi mọi `401` ở bước này là đã đăng xuất.
- **Idempotency:** gọi lại bằng token đã thu hồi ⇒ `401 AUTH_SESSION_REVOKED`; không cần `Idempotency-Key`.

### 2.7 `GET /api/app/v1/account/me/travel-profile` — xem hồ sơ du lịch

- **Phủ:** F-GD1-07 (AC-F07.1) · FR-ATP-04.
- **Auth:** Bearer.
- **Response `200`:** `TravelProfile` (§3.2). Chưa từng lưu ⇒ mọi trường `null`, `updatedAt = null` (hồ sơ trống không chặn tạo chuyến đi — AC-F07.2).

### 2.8 `PUT /api/app/v1/account/me/travel-profile` — lưu hồ sơ du lịch

- **Phủ:** F-GD1-07 (AC-F07.1, F07.3, F07.4, F07.5, F07.6) · FR-ATP-04, 05 · BRULE-ATP-27.
- **Auth:** Bearer.
- **Request body:** `TravelProfile` không có `updatedAt`. Thay toàn bộ: field vắng mặt hoặc `null` = để trống.

```json
{ "age": 29, "interests": ["food", "beach"], "travelStyle": "balanced",
  "usualBudgetVnd": 8000000, "preferredTransport": "motorbike" }
```

- **Response `200`:** `TravelProfile` đã lưu.
- **Quy tắc:** sở thích đã lưu là sở thích hiệu lực cho lần tạo phương án kế tiếp khi chuyến đi không nhập sở thích (AC-F07.3, F07.4); hồ sơ không có sở thích ⇒ hệ thống không gán sở thích (AC-F07.5). Lưu hồ sơ **không** làm đổi chuyến đi hay lịch trình đã có (AC-F12.2).
- **Lỗi:** `422 ACCOUNT_PROFILE_INVALID` kèm `details.fieldErrors` (§3.4).
- **Idempotency:** PUT tự idempotent; không cần `Idempotency-Key`.

### 2.9 `DELETE /api/app/v1/account/me` — xoá tài khoản trong ứng dụng

- **Phủ:** F-GD1-08 (AC-F08.1, F08.3, F08.4, F08.5) · FR-ATP-09 · BRULE-ATP-42 · NFR-GD1-02, 05.
- **Auth:** Bearer. ⏳ quyết-định-tạm: **không** bắt xác thực lại (đường 1). Đường 2: bắt token có thời điểm đăng nhập ≤ 5 phút, lỗi `401 AUTH_RECENT_LOGIN_REQUIRED` — Chờ quyết CQ-AC-04.
- **Request:** không có body. App chỉ gọi sau khi người dùng xác nhận ở màn xác nhận (AC-F08.3 — huỷ thì không gọi).
- **Response `200`:** `{ "deletedAt": "<ISO UTC>" }`.
- **Quy tắc (Backend thực hiện trước khi trả 200):**
  1. Huỷ lượt tạo phương án đang chạy của mọi chuyến đi.
  2. Xoá ngay dữ liệu đang dùng: tài khoản ATP, hồ sơ, bản ghi đồng ý, chuyến đi, lịch trình, phương án chờ chọn, báo cáo phương án (F-GD1-40) gắn với tài khoản.
  3. Xoá danh tính ở IdP ⇒ không đăng nhập lại được (AC-F08.1).
  4. Ghi nhật ký xoá không chứa dữ liệu cá nhân (dấu băm của `sub`, thời điểm).
  5. Bản sao lưu và nhật ký hết trong tối đa 30 ngày; không có đường khôi phục theo yêu cầu (BRULE-ATP-42, AC-F08.5).
  - Đăng ký lại cùng email sau khi xoá ⇒ tài khoản mới, không có dữ liệu cũ (AC-F08.4).
  - Dữ liệu đã gửi nhà cung cấp AI, email được lưu bao lâu: **Chờ quyết (OQ-27)** — nội dung màn xác nhận (AC-F08.2) do App hiển thị, không qua contract.
- **Lỗi:** `401 AUTH_*` · `503 COMMON_SERVICE_UNAVAILABLE` (bước 3 lỗi — dữ liệu ở bước 2 có thể đã xoá; App gọi lại cùng request).
- **Idempotency:** gọi lại sau khi bước 2 đã xong ⇒ Backend nhận ra qua nhật ký xoá và chạy tiếp bước 3, trả `200`. Mất kết nối rồi gọi lại nhận `401` (danh tính đã xoá) ⇒ App coi là đã xoá, đăng xuất trên máy.

### 2.10 Trang mở từ liên kết email (không phải JSON API)

Từ v0.3 (ADR-E06 sửa 09/12/2026): liên kết xác minh email và đặt lại mật khẩu mở **trang hành động có sẵn của Firebase** (`https://<project>.firebaseapp.com/__/auth/action`), không phải trang của module `web`. Trang chạy trên trình duyệt, dùng được trên máy không cài ứng dụng (AC-F02.7, F05.6). App không gọi trang này. Hành vi:

| Trang | Hành vi | AC |
|---|---|---|
| Xác minh email | Liên kết hợp lệ ⇒ danh tính ở IdP "đã xác minh"; hết hạn hoặc đã dùng ⇒ không đổi trạng thái, báo lỗi | AC-F02.2, F02.7 |
| Đặt mật khẩu mới | Độ dài tối thiểu theo chính sách mật khẩu của dự án Firebase (đặt 8 ký tự, AC-F01.5); đặt xong mật khẩu cũ hết hiệu lực; hết hạn hoặc đã dùng ⇒ không đặt được | AC-F05.2, F05.4, F05.6, F01.5 |

Sau khi xác minh trên web, App thấy trạng thái mới ở lần `GET /me` kế tiếp (sau khi làm mới token).

## 3. Mô hình dữ liệu

### 3.1 `Account`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | Mã tài khoản ATP |
| `email` | string | — | PII — không ghi log |
| `signInMethods` | `SignInMethod[]` | — | ≥ 1 phần tử; `email_password` · `google`. Có cả hai khi Google gộp vào tài khoản email đã xác minh (AC-F04.5) |
| `emailVerification` | enum | — | `verified` · `unverified` · `not_required` (chỉ có Google — BRULE-ATP-41) |
| `consent.termsVersion` | string | — | Phiên bản đã đồng ý |
| `consent.acceptedAt` | ISO UTC | — | Thời điểm đồng ý |
| `createdAt` | ISO UTC | — | |

### 3.2 `TravelProfile`

Mọi trường tuỳ chọn (F-GD1-07).

| Field | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| `age` | integer | ✔ | ⏳ 18–120 (căn cứ: đối tượng 18+, F-GD1-39, AC-F37.8). Đường 2: chỉ chặn số âm. Chờ quyết CQ-AC-05 |
| `interests` | `Interest[]` | ✔ | Khi có: 1–8 phần tử, không trùng. Mảng rỗng không hợp lệ — để trống thì gửi `null` |
| `travelStyle` | `TravelStyle` | ✔ | |
| `usualBudgetVnd` | integer | ✔ | > 0 |
| `preferredTransport` | `TransportMode` | ✔ | Một giá trị |
| `updatedAt` | ISO UTC | ✔ | Chỉ trong response |

### 3.3 Enum dùng chung GĐ1 (các contract khác tham chiếu)

| Enum | Giá trị (snake_case) → nghĩa | Nguồn |
|---|---|---|
| `Interest` | `food` ẩm thực · `nature` thiên nhiên · `beach` biển · `culture_history` văn hoá – lịch sử · `shopping` mua sắm · `entertainment` vui chơi giải trí · `photography` chụp ảnh · `relaxation` nghỉ dưỡng | AC-F07.6 (OQ-24) |
| `TravelStyle` | `budget` tiết kiệm · `balanced` cân bằng · `comfort` thoải mái | AC-F07.6 (OQ-24) |
| `TransportMode` | Liên tỉnh: `plane` máy bay · `train` tàu hoả · `coach` xe khách · `private_car` ô tô cá nhân. Nội thành: `walking` đi bộ · `motorbike` xe máy · `taxi_ride_hailing` taxi hoặc xe công nghệ · `private_car` ô tô cá nhân | BRULE-ATP-32 |
| `SignInMethod` | `email_password` · `google` | FR-ATP-01, 03 |

### 3.4 Lỗi theo trường (`error.details.fieldErrors`)

Dùng cho mọi lỗi `*_INVALID` / `*_VALIDATION_FAILED` của GĐ1 để App báo lỗi **tại trường** (AC-F01.3, AC-F10.2…).

```json
{ "success": false, "error": {
  "code": "ACCOUNT_PROFILE_INVALID",
  "messageVi": "Hồ sơ có trường chưa hợp lệ.",
  "messageEn": "Some profile fields are invalid.",
  "details": {
    "correlationId": "c-0190aa00-0000-7000-8000-000000000001",
    "fieldErrors": [ { "field": "usualBudgetVnd", "code": "ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE", "messageVi": "Ngân sách phải lớn hơn 0." } ]
  }
} }
```

`field` là đường dẫn JSON trong request (`destinationIds`, `days[0].activities[2].endTime`). `code` thuộc bảng mã của contract tương ứng.

## 4. Mã lỗi

### 4.1 Dùng chung cho mọi contract GĐ1

**Hành vi chung:**

- **Kiểm quyền theo đối tượng (R-03, NFR-GD1-03, AC-F26.5):** tài nguyên không thuộc người gọi trả **`404 *_NOT_FOUND`** như tài nguyên không tồn tại — không trả 403, không tiết lộ tồn tại.
- **Idempotency (`_conventions.md` §5, NFR-GD1-06, R-04):** phạm vi khoá = tài khoản (hoặc email/IP với endpoint không đăng nhập) + method + path. Cùng key + cùng body ⇒ trả lại đúng status + body lần đầu, kèm header `Idempotent-Replayed: true`, không ghi dữ liệu và không gọi AI lần hai. ⏳ Giữ key 24 giờ (đường 2: 1 giờ) — CQ-AC-06.
- **Thử lại phía App:** GET thử lại có giãn cách khi lỗi mạng/5xx; POST chỉ thử lại với **cùng** `Idempotency-Key`; `429` chờ theo header `Retry-After`.
- **Ngôn ngữ:** `Accept-Language: vi|en`; GĐ1 giao diện tiếng Việt (NFR-GD1-09) — App hiển thị `messageVi`.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. |
| `AUTH_SESSION_REVOKED` | 401 | Bạn đã đăng xuất. Vui lòng đăng nhập lại. | You have signed out. Please sign in again. |
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. |
| `COMMON_BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. | Malformed request. |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | Thiếu mã chống gửi trùng. | Idempotency-Key header is required. |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | Mã chống gửi trùng đã dùng cho yêu cầu khác. | Idempotency-Key was used with a different request. |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. |
| `COMMON_RATE_LIMITED` | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Too many requests, please retry later. |
| `COMMON_NOT_FOUND` | 404 | Không tìm thấy. | Not found. |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Service temporarily unavailable. |

Ngưỡng `COMMON_RATE_LIMITED` cho từng endpoint: **Chờ quyết (OQ-16)**.

### 4.2 Riêng account

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `ACCOUNT_CONSENT_REQUIRED` | 422 | Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản. | You must confirm you are 18+ and accept the terms. |
| `ACCOUNT_TERMS_VERSION_OUTDATED` | 409 | Điều khoản đã được cập nhật, vui lòng xem lại. | The terms have been updated, please review them. |
| `ACCOUNT_EMAIL_INVALID` | 422 | Email không đúng định dạng. | Invalid email format. |
| `ACCOUNT_EMAIL_ALREADY_VERIFIED` | 409 | Email đã được xác minh. | Email is already verified. |
| `ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED` | 409 | Tài khoản Google không cần xác minh email. | Google accounts do not need email verification. |
| `ACCOUNT_EMAIL_SEND_FAILED` | 503 | Chưa gửi được email, vui lòng thử lại. | Could not send the email, please retry. |
| `ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` | 409 | Chưa đặt lại mật khẩu được cho email này (xem lý do). | Password reset is not available for this email (see reason). |
| `ACCOUNT_PROFILE_INVALID` | 422 | Hồ sơ có trường chưa hợp lệ. | Some profile fields are invalid. |
| `ACCOUNT_PROFILE_AGE_OUT_OF_RANGE` | 422 (fieldError) | Tuổi chưa hợp lệ. | Invalid age. |
| `ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE` | 422 (fieldError) | Ngân sách phải lớn hơn 0. | Budget must be greater than 0. |
| `ACCOUNT_PROFILE_ENUM_INVALID` | 422 (fieldError) | Giá trị không có trong danh sách. | Value is not in the allowed list. |
| `ACCOUNT_PROFILE_LIST_EMPTY` | 422 (fieldError) | Danh sách trống — để trống thì bỏ chọn tất cả. | Empty list — send null to clear. |

Mã `AUTH_RECENT_LOGIN_REQUIRED` (§2.9 đường 2) **chưa có hiệu lực** — chỉ thêm khi CQ-AC-04 chốt đường 2 (bump minor). Mã `ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` có hiệu lực từ v0.2 (CQ-AC-03 đã đóng).

## 5. Mock

Môi trường thử bật mock theo ADR-E07 (*Proposed*). Magic value **chỉ có ở môi trường thử**, production từ chối.

| Đầu vào | Kết quả |
|---|---|
| `Authorization: Bearer mock:user-a` | Tài khoản đã đăng ký, email đã xác minh, `id = 01900000-0000-7000-8000-0000000a0001` |
| `Bearer mock:user-b` | Tài khoản thứ hai (`…0000000a0002`) — dùng thử kiểm quyền: đọc chuyến đi của `user-a` ⇒ `404` |
| `Bearer mock:user-unverified` | Email chưa xác minh — §2.4 trả `202`; §2.5 với email này trả `409` `email_unverified` |
| `Bearer mock:google-new` | Danh tính Google hợp lệ, chưa có tài khoản ATP ⇒ `GET /me` trả `403 ACCOUNT_NOT_REGISTERED`; `POST /me` trả `201`, `signInMethods = ["google"]`, `emailVerification = not_required` |
| `Bearer mock:email-new` | Danh tính email/mật khẩu chưa xác minh, chưa có tài khoản ATP ⇒ `POST /me` trả `201`, `emailVerification = unverified`, gửi thư xác minh (mock không gửi thật) — từ v0.3 |
| `Bearer mock:expired` | `401 AUTH_TOKEN_EXPIRED` ở mọi endpoint |
| `Bearer mock:mail-down` | §2.4 trả `503 ACCOUNT_EMAIL_SEND_FAILED` |
| `POST /me` với `consent.termsVersion = "old"` | `409 ACCOUNT_TERMS_VERSION_OUTDATED` |
| `PUT /travel-profile` với `usualBudgetVnd = 0` | `422 ACCOUNT_PROFILE_INVALID` + fieldError `ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE` |
| `GET /legal` | `termsVersion = "mock-1"`, URL trỏ trang mẫu |
| §2.5 | Theo quy tắc §2.5 trên các tài khoản mock; mock không gửi thư thật, `202 { "accepted": true }` khi đủ điều kiện (từ v0.3; v0.2 trả `202` cho mọi email) |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 24/10/2026 | Khởi tạo: 9 endpoint app (legal, tạo/đọc tài khoản, gửi lại xác minh, yêu cầu đặt lại mật khẩu, đăng xuất, đọc/lưu hồ sơ, xoá tài khoản); mã lỗi và hành vi dùng chung §4.1; enum dùng chung §3.3. Nguồn: PRD-GD1 v2.0 | CASC-E-001 |
| v0.2 | 26/10/2026 | `POST /account/password-reset-requests`: bỏ "luôn giống nhau"; email chưa đăng ký, chỉ Google, chưa xác minh trả `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` kèm `details.reason` ∈ `not_found` · `google_only` · `email_unverified`; thêm mã lỗi vào §4. Đóng CQ-AC-03. Nguồn: PRD-GD1 v2.2 | CASC-E-008 |
| v0.3 | 09/12/2026 | Thư xác minh, đặt lại mật khẩu do Firebase gửi; liên kết mở trang hành động của Firebase (§2.10), không phải trang của module `web`; liên kết cũ còn hạn vẫn xác minh được (§2.4); `429` khi Firebase báo vượt hạn mức; mock §2.5 theo quy tắc, thêm `mock:email-new`; thời hạn liên kết theo Firebase. Không đổi shape, không mã lỗi mới. Nguồn: ADR-E06 sửa 09/12/2026 | CASC-E-013 |
| v0.3.1 | 09/12/2026 | Bỏ dẫn tới trang web xoá tài khoản (`web-account-deletion.md` Withdrawn theo CR-001 Q2). Không đổi endpoint, shape, mã lỗi | CASC-E-017 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-AC-01 | IdP được chọn (giả định Firebase) có khoá đăng nhập mật khẩu **đúng 15 phút sau 5 lần sai** (AC-F03.4) và **từ chối gộp Google vào tài khoản email chưa xác minh** (AC-F04.5) không? Nếu không, cần Backend làm proxy đăng nhập ⇒ thêm endpoint (bump minor) | F-GD1-03, 04 · ADR-E06 | Backend TL khi chốt ADR-E06 |
| CQ-AC-02 | Danh tính IdP tạo ra nhưng người dùng không đồng ý 18+ (không có tài khoản ATP): Backend có dọn định kỳ không, sau bao lâu? | F-GD1-39 · Data safety | Backend TL + chủ dự án |
| CQ-AC-03 | **Đã đóng 26/10/2026:** chọn đường 2 — báo rõ lý do trên màn, bỏ đề xuất che email (AC-F03.2, F05.3) | F-GD1-05 | Chủ dự án |
| CQ-AC-04 | Xoá tài khoản có bắt xác thực lại không (bản tham khảo `.scratch/sprint-plan/02-architecture.md` §3.3 đề xuất có; PRD-GD1 không nêu)? | F-GD1-08 | Chủ dự án |
| CQ-AC-05 | Khoảng hợp lệ của `age` trong hồ sơ (PRD chỉ nêu "tuổi", tuỳ chọn) | F-GD1-07 | Chủ dự án |
| CQ-AC-06 | Thời gian giữ `Idempotency-Key` (24 giờ hay 1 giờ). Nên đưa §4.1 sang `_conventions.md` ở bump kế để mọi contract cùng tham chiếu | Mọi POST | Ecosystem TL |
