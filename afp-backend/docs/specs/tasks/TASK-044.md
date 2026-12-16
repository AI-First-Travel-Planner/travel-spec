# TASK-044: Đăng ký, đăng nhập, đặt lại mật khẩu bằng số điện thoại
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-044-phone-account (1/2) — phiếu 2/2 (TASK-045) làm email liên hệ `account-api.md` §2.14, §2.15
**Dependencies**: ADR-E06 sửa 16/12/2026 (đã merge) · `account-api.md` v1.0 (đã merge, CASC-E-020) · TASK-017, TASK-034 (đã merge)
**Parallel**: yes — không task nào đang mở chạm `account`, `integrations/identity`, `common/security`

> Viết 16/12/2026. Bình chốt 16/12/2026 lối đăng ký, đăng nhập bằng số điện thoại + mật khẩu, OTP chỉ lúc đăng ký và quên mật khẩu (ADR-E06 sửa 16/12/2026 P1–P3).

## 1. Mục đích & Phạm vi
Làm ba endpoint số điện thoại của `account-api.md` v1.0 và các quy tắc token đi kèm: tạo tài khoản sau OTP (§2.11), đăng nhập bằng số + mật khẩu có khoá 5 lần sai (§2.12), đặt lại mật khẩu sau OTP (§2.13), chỉ nhận token OTP ở §2.11, §2.13 (§1.1).

**In-scope:**
- Migration: `account.email` bỏ NOT NULL, thêm `account.phone_number`; bảng đếm sai mật khẩu `sign_in_attempt`.
- `IdentityProvider` thêm thao tác Admin SDK (gắn email nội bộ + mật khẩu, đặt mật khẩu, thu hồi phiên, tạo custom token) và kiểm mật khẩu qua Firebase REST `accounts:signInWithPassword`; bản thật + mock.
- Kiểm token: nhận `sign_in_provider` `phone` và `custom`; token `phone` chỉ qua ở §2.11, §2.13; tài khoản số điện thoại chỉ nhận token `phone`, `custom`.
- Thu hồi mọi phiên cũ khi đặt lại mật khẩu (`account.sessions_valid_after`, cột đã có từ V2).
- `Account` trong response thêm `phoneNumber`, `email` null được; `contactEmail`, `contactEmailVerification` luôn `null` ở phiếu này.
- Xoá tài khoản (§2.9) xoá cả bộ đếm sai mật khẩu của số.
- Mock §5 cho số điện thoại; sửa id mock `mock:phone-user` thành `…0000000a0005` (`…a0003` đã là `mock:user-unverified`) — `account-api.md` v1.0.1, CASC-E-021 cùng PR spec.

**Out-of-scope:**
- Email liên hệ §2.14, §2.15, cột `contact_email*` — TASK-045.
- Gửi, kiểm OTP, màn nhập OTP — App ↔ Firebase Phone Auth (ADR-E06 P1).
- Cấu hình bảng điều khiển Firebase (bật Phone provider, SMS region policy chỉ +84, gói Blaze, vân tay SHA của APK) — việc tay, ghi journal.
- Giới hạn tần suất theo IP cho §2.12 (OQ-16 còn mở).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| ADR | ADR-E06 sửa 16/12/2026 P1, P2, P3 | |
| Contract | `account-api.md` v1.0 §1.1, §2.9, §2.11–2.13, §3.1, §3.3, §4.2, §5 | v1.0.1 sửa id mock |
| Feature | F-GD1-39 (đồng ý 18+ như §2.2) · F-GD1-03 (khoá 15 phút sau 5 lần sai, AC-F03.4) · F-GD1-08 (xoá tài khoản) | |
| Data model | `account`; bảng mới `sign_in_attempt` | V17 |
| Rule | `03-structure.md` luật 1 (gọi ngoài qua `integrations`), luật 4 · `04-conventions.md` (không log mật khẩu, số điện thoại, token; Idempotency) | |

## 3. Yêu cầu chức năng
- **FR-T044-1 — Danh tính từ token.** `VerifiedIdentity` thêm `phoneNumber` (claim `phone_number`, có thể null), `otp` (`sign_in_provider = phone`), `issuedAt` (claim `iat`). Ánh xạ `sign_in_provider`: `password` → `email_password`, `google.com` → `google`, `phone` và `custom` → `phone_password` (§1.1). Token `phone`, `custom` không cần claim `email`. `phone` thiếu `phone_number` ⇒ token không hợp lệ.
- **FR-T044-2 — Token OTP chỉ ở §2.11, §2.13.** Token `otp` gọi bất kỳ đường dẫn nào khác ⇒ `401 AUTH_TOKEN_INVALID` (§1.1).
- **FR-T044-3 — Tài khoản số chỉ nhận token `phone`, `custom`.** Danh tính có tài khoản ATP với `phone_number` mà token là `password` hoặc `google.com` (đăng nhập thẳng Firebase bằng email nội bộ, né bộ đếm) ⇒ `401 AUTH_TOKEN_INVALID`. Kiểm trong cùng truy vấn phiên của `SessionGuard` (một truy vấn mỗi request như TASK-017).
- **FR-T044-4 — Phiên bị thu hồi.** `account.sessions_valid_after` khác null và `issuedAt` của token trước mốc đó ⇒ `401 AUTH_SESSION_REVOKED`.
- **FR-T044-5 — Đăng ký (§2.11).** `POST /account/phone-registrations`, cần token `otp`, `Idempotency-Key` bắt buộc, chưa cần tài khoản ATP. Thứ tự kiểm: token không phải `otp` ⇒ `401 AUTH_TOKEN_INVALID` · số không phải `+84` + 9 chữ số ⇒ `422 ACCOUNT_PHONE_NOT_SUPPORTED` · `password` thiếu hoặc ngoài 8–128 ký tự, `consent` thiếu hoặc `accepted ≠ true` ⇒ `422 ACCOUNT_REGISTRATION_INVALID` kèm `fieldErrors` (`password` → `ACCOUNT_PASSWORD_LENGTH_INVALID`, `consent.accepted` → `ACCOUNT_CONSENT_REQUIRED`) · `termsVersion` khác hiện hành ⇒ `409 ACCOUNT_TERMS_VERSION_OUTDATED` · danh tính (`firebase_uid`) hoặc số đã có tài khoản ⇒ `409 ACCOUNT_PHONE_ALREADY_REGISTERED`, không đổi mật khẩu. Đủ điều kiện ⇒ trong một giao dịch: chèn `account` (`email = null`, `phone_number`, `sign_in_methods = {phone_password}`, `email_verification = not_required`) + `consent`, flush, rồi gắn email nội bộ `<số bỏ +>@phone.invalid` + mật khẩu cho người dùng Firebase (Admin SDK `updateUser`); gắn lỗi ⇒ rollback, `503 COMMON_SERVICE_UNAVAILABLE`; commit lỗi sau khi đã gắn ⇒ gỡ email, mật khẩu đã gắn rồi trả `503`. Thành công ⇒ tạo custom token, `201 { customToken, account }`.
- **FR-T044-6 — Đăng nhập (§2.12).** `POST /account/sessions`, công khai, không `Idempotency-Key`. Chuẩn hoá `phoneNumber`: `+84` + 9 chữ số giữ nguyên; `0` + 9 chữ số ⇒ `+84` + 9 chữ số; khác ⇒ `422 ACCOUNT_PHONE_NOT_SUPPORTED`. `password` thiếu hoặc ngoài 1–128 ký tự ⇒ `401 AUTH_INVALID_CREDENTIALS` (không tiết lộ). Thứ tự: đang khoá ⇒ `429 AUTH_SIGN_IN_LOCKED` + `Retry-After` (giây còn lại, làm tròn lên) · không có tài khoản ATP với số này ⇒ ghi một lần sai, `401 AUTH_INVALID_CREDENTIALS` · lấy email hiện tại của người dùng Firebase (Admin SDK `getUser(firebase_uid)`), kiểm mật khẩu bằng `accounts:signInWithPassword` · sai ⇒ ghi một lần sai, `401` (lần sai thứ 5 ⇒ khoá, vẫn trả `401`) · đúng ⇒ đặt bộ đếm về 0, tạo custom token, `200 { customToken, account }`.
- **FR-T044-7 — Bộ đếm sai mật khẩu.** Khoá = HMAC-SHA256 của số đã chuẩn hoá với khoá bí mật `PHONE_SIGN_IN_HMAC_KEY`. Mỗi lần sai tăng `failed_count`; đạt 5 ⇒ `locked_until = now + 15 phút`, `failed_count = 0`. Hết khoá ⇒ đếm lại từ 0. Tăng đếm bằng một câu `INSERT … ON CONFLICT DO UPDATE` (hai request song song không mất lần sai). Job dọn hằng ngày sẵn có xoá dòng không đổi quá 24 giờ và không còn khoá.
- **FR-T044-8 — Đặt lại mật khẩu (§2.13).** `POST /account/phone-password-resets`, cần token `otp`, `Idempotency-Key` bắt buộc, body `{ newPassword }`. Token không phải `otp` ⇒ `401 AUTH_TOKEN_INVALID` · `newPassword` ngoài 8–128 ⇒ `422 ACCOUNT_REGISTRATION_INVALID` (`fieldErrors` `newPassword` → `ACCOUNT_PASSWORD_LENGTH_INVALID`) · số của token không có tài khoản ATP ⇒ `403 ACCOUNT_NOT_REGISTERED`. Có ⇒ đặt mật khẩu ở Firebase, thu hồi refresh token ở Firebase (`revokeRefreshTokens`), `sessions_valid_after = now` (giây), xoá bộ đếm của số, tạo custom token, `200 { customToken, account }`. Lỗi Firebase ⇒ `503 COMMON_SERVICE_UNAVAILABLE`.
- **FR-T044-9 — Kiểm mật khẩu qua Firebase.** Adapter gọi `POST {base}/v1/accounts:signInWithPassword?key={FIREBASE_WEB_API_KEY}` body `{ email, password, returnSecureToken: false }`, base như TASK-034 (emulator ⇒ `http://{host}/identitytoolkit.googleapis.com`). `200` ⇒ đúng. `400` với `INVALID_PASSWORD`, `INVALID_LOGIN_CREDENTIALS`, `EMAIL_NOT_FOUND`, `USER_DISABLED` ⇒ sai. `TOO_MANY_ATTEMPTS_TRY_LATER` ⇒ coi như đang khoá: `429 AUTH_SIGN_IN_LOCKED`, `Retry-After: 900`, không ghi thêm lần sai. Lỗi mạng, 5xx, lỗi khác ⇒ `503 COMMON_SERVICE_UNAVAILABLE`, không ghi lần sai.
- **FR-T044-10 — Account trong response.** `email` null được; thêm `phoneNumber`, `contactEmail` (null), `contactEmailVerification` (null). `GET /me` của tài khoản số trả `phoneNumber`, `signInMethods = ["phone_password"]`, `emailVerification = not_required`. Email nội bộ không bao giờ ra response hay log.
- **FR-T044-11 — Xoá tài khoản (§2.9).** Tài khoản có `phone_number` ⇒ xoá dòng `sign_in_attempt` của số trong cùng giao dịch xoá dữ liệu (bước 2). Bước xoá danh tính IdP giữ nguyên (xoá cả số, email nội bộ, mật khẩu).
- **FR-T044-12 — Mock (§5).** Danh tính `mock:phone-new` (`+84900000001`, chưa có tài khoản), `mock:phone-user` (`+84900000002`, tài khoản seed id `…0000000a0005`, mật khẩu `mock-password-1`), `mock:phone-foreign` (`+14155550100`); ba token đều là `otp`. Seed khoá cho `+84900000009` (`locked_until` xa). Custom token mock = `mock-custom-token`. Thêm cho test (không phải mock của contract): `mock:phone-user-session`, `mock:phone-new-session` (token `custom` của hai danh tính trên; hậu tố `@<epoch giây>` đặt `iat`, không có ⇒ `iat` = lúc kiểm), `mock:phone-user-password` (token `password` của danh tính `mock:phone-user`, cho FR-T044-3).
- **FR-T044-13 — Đường dẫn, quyền, mã lỗi.** Hằng đường dẫn trong `ApiPaths`; `POST /account/sessions` công khai trong `SecurityConfig`. Mã mới trong `ErrorCode` theo contract §4.2: `ACCOUNT_REGISTRATION_INVALID`, `ACCOUNT_PASSWORD_LENGTH_INVALID`, `ACCOUNT_PHONE_NOT_SUPPORTED`, `ACCOUNT_PHONE_ALREADY_REGISTERED`, `AUTH_INVALID_CREDENTIALS`, `AUTH_SIGN_IN_LOCKED`. Cấu hình mới: `PHONE_SIGN_IN_HMAC_KEY` (bắt buộc với profile `staging`, `prod`; dev, test có giá trị mặc định).

## 4. Giao diện & Trạng thái
Không có màn hình ở Backend. App: `201`/`200` có `customToken` ⇒ `signInWithCustomToken`; `409 ACCOUNT_PHONE_ALREADY_REGISTERED` ⇒ gợi ý đăng nhập hoặc quên mật khẩu; `429` ⇒ đếm ngược theo `Retry-After`.

## 5. Giao diện tích hợp & Dữ liệu
Trích `account-api.md` v1.0:
- §2.11 body `{ password, consent: { accepted, termsVersion } }` ⇒ `201 { customToken, account }`.
- §2.12 body `{ phoneNumber, password }` ⇒ `200 { customToken, account }`.
- §2.13 body `{ newPassword }` ⇒ `200 { customToken, account }`.
- `Account` §3.1: `id`, `email` (null), `phoneNumber`, `signInMethods`, `emailVerification`, `consent`, `contactEmail` (null), `contactEmailVerification` (null), `createdAt`.
- Firebase: Admin SDK `updateUser`, `getUser`, `revokeRefreshTokens`, `createCustomToken`; REST `accounts:signInWithPassword` (khoá web API sẵn có `FIREBASE_WEB_API_KEY`).

## 5b. Data model & Migration
`V17__phone_account.sql` (module `account`):
- `account.email` DROP NOT NULL.
- `account.phone_number varchar(16)` null được, `UNIQUE`, `CHECK (phone_number ~ '^\+84[0-9]{9}$')`.
- `CHECK (email IS NOT NULL OR phone_number IS NOT NULL)`.
- Bảng `sign_in_attempt`: `key_hash varchar(64) PK` (HMAC hex) · `failed_count smallint NOT NULL DEFAULT 0` · `locked_until timestamptz` · `updated_at timestamptz NOT NULL`. Không FK (đếm cả số chưa đăng ký), không lưu số điện thoại.
- Số điện thoại `UNIQUE` dù xoá rồi đăng ký lại: xoá tài khoản xoá luôn dòng `account` nên số được dùng lại.

## 6. Quy tắc nghiệp vụ & Biên
- Số điện thoại lấy từ claim của token đã kiểm, không lấy từ body (§2.11, ADR-E06 P1).
- Hai §2.11 song song cùng số: chèn `account` trước khi gắn mật khẩu nên request thứ hai chờ ràng buộc `UNIQUE`, nhận `409`, không đổi mật khẩu của request đầu.
- Gọi lại §2.11, §2.13 cùng `Idempotency-Key` ⇒ response cũ (kể cả `customToken` cũ, hạn 1 giờ), không gọi Firebase lần hai.
- Số không có tài khoản và sai mật khẩu cùng một lỗi `401` và cùng đếm (không tiết lộ số đã đăng ký).
- Log không ghi số điện thoại, mật khẩu, email nội bộ, token, custom token; ghi `account.id` khi có.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `AUTH_TOKEN_INVALID` | 401 | FR-T044-2, 3; §2.11, §2.13 với token không phải `otp` |
| `AUTH_SESSION_REVOKED` | 401 | FR-T044-4 |
| `ACCOUNT_PHONE_NOT_SUPPORTED` | 422 | Số không phải +84 (§2.11 theo claim, §2.12 theo body) |
| `ACCOUNT_REGISTRATION_INVALID` | 422 | Mật khẩu sai độ dài, chưa đồng ý (§2.11, §2.13) |
| `ACCOUNT_TERMS_VERSION_OUTDATED` | 409 | §2.11 |
| `ACCOUNT_PHONE_ALREADY_REGISTERED` | 409 | §2.11 |
| `ACCOUNT_NOT_REGISTERED` | 403 | §2.13 |
| `AUTH_INVALID_CREDENTIALS` | 401 | §2.12 |
| `AUTH_SIGN_IN_LOCKED` | 429 | §2.12, header `Retry-After` |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Firebase lỗi |
messageVi, messageEn theo contract §4.

## 8. NFR liên quan
- Gọi Firebase REST: kết nối 3 giây, đọc 10 giây, không tự thử lại (như TASK-034).
- Không thêm thư viện (Admin SDK, `RestClient`, `javax.crypto.Mac` sẵn có).
- Không log mật khẩu, số điện thoại, token (`04-conventions.md`, NFR-ATP-03).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng gửi §2.11 bằng token OTP của số +84 chưa có tài khoản, mật khẩu 8–128 ký tự và đồng ý điều khoản hiện hành THE SYSTEM SHALL tạo tài khoản, gắn mật khẩu ở Firebase và trả `201` có `customToken`, `account.phoneNumber`.
- [ ] WHEN số của token OTP đã có tài khoản THE SYSTEM SHALL trả `409 ACCOUNT_PHONE_ALREADY_REGISTERED` và không đổi mật khẩu.
- [ ] WHEN người dùng gửi §2.12 đúng số và mật khẩu THE SYSTEM SHALL trả `200` có `customToken` và đặt bộ đếm về 0.
- [ ] WHEN sai mật khẩu hoặc số chưa đăng ký lần thứ 5 liên tiếp THE SYSTEM SHALL khoá 15 phút; trong thời gian khoá mọi lần gọi trả `429 AUTH_SIGN_IN_LOCKED` có `Retry-After`, kể cả đúng mật khẩu.
- [ ] WHEN người dùng gửi §2.13 bằng token OTP của số đã có tài khoản THE SYSTEM SHALL đặt mật khẩu mới, thu hồi mọi phiên cũ, mở khoá và trả `200` có `customToken`.
- [ ] WHEN token OTP gọi endpoint khác §2.11, §2.13 THE SYSTEM SHALL trả `401 AUTH_TOKEN_INVALID`.
- [ ] WHEN tài khoản số điện thoại trình token đăng nhập thẳng bằng email/mật khẩu hoặc Google THE SYSTEM SHALL trả `401 AUTH_TOKEN_INVALID`.
- [ ] WHEN Firebase lỗi khi gắn mật khẩu ở §2.11 THE SYSTEM SHALL không để lại tài khoản ATP và trả `503`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PhoneAccountIT` | §2.11 `mock:phone-new`, mật khẩu 8 ký tự, đồng ý | `201`; `customToken = mock-custom-token`; `account.phoneNumber = +84900000001`, `email = null`, `signInMethods = [phone_password]`, `emailVerification = not_required`; mock IdP nhận email nội bộ `84900000001@phone.invalid` + mật khẩu |
| TC-02 | Integration `PhoneAccountIT` | §2.11 `mock:phone-user` (đã có) | `409 ACCOUNT_PHONE_ALREADY_REGISTERED`; mật khẩu mock không đổi |
| TC-03 | Integration `PhoneAccountIT` | §2.11 `mock:phone-foreign` | `422 ACCOUNT_PHONE_NOT_SUPPORTED` |
| TC-04 | Integration `PhoneAccountIT` | §2.11 mật khẩu 7 ký tự; 129 ký tự; thiếu; `accepted = false` | `422 ACCOUNT_REGISTRATION_INVALID` đúng `fieldErrors` |
| TC-05 | Integration `PhoneAccountIT` | §2.11 `termsVersion = "old"` | `409 ACCOUNT_TERMS_VERSION_OUTDATED` |
| TC-06 | Integration `PhoneAccountIT` | §2.11 bằng `mock:user-a` (không phải OTP) | `401 AUTH_TOKEN_INVALID` |
| TC-07 | Integration `PhoneAccountIT` | §2.11 hai lần cùng `Idempotency-Key` | cùng response, IdP chỉ nhận một lần gắn |
| TC-08 | Integration `PhoneAccountIT` | §2.11 khi mock IdP đặt lỗi gắn | `503`; không có dòng `account` cho số đó |
| TC-09 | Integration `PhoneAccountIT` | `GET /me`, `POST /trips`… bằng `mock:phone-new` | `401 AUTH_TOKEN_INVALID` |
| TC-10 | Integration `PhoneAccountIT` | §2.12 `+84900000002` / `mock-password-1`; `0900000002` / `mock-password-1` | `200`, `customToken`, `account.phoneNumber = +84900000002` |
| TC-11 | Integration `PhoneAccountIT` | §2.12 sai mật khẩu; số chưa đăng ký `+84900000003` | `401 AUTH_INVALID_CREDENTIALS` cả hai, cùng body |
| TC-12 | Integration `PhoneAccountIT` | §2.12 sai 5 lần rồi gửi đúng mật khẩu | 5 lần `401`, lần 6 `429 AUTH_SIGN_IN_LOCKED`, `Retry-After` trong (0, 900] |
| TC-13 | Integration `PhoneAccountIT` | §2.12 sai 4 lần, đúng 1 lần, sai 4 lần | không lần nào `429` |
| TC-14 | Integration `PhoneAccountIT` | §2.12 `+84900000009` | `429 AUTH_SIGN_IN_LOCKED` |
| TC-15 | Integration `PhoneAccountIT` | §2.12 `+14155550100`; `12345` | `422 ACCOUNT_PHONE_NOT_SUPPORTED` |
| TC-16 | Integration `PhoneAccountIT` | §2.13 `mock:phone-user`, mật khẩu mới | `200`; mock IdP có mật khẩu mới, đã thu hồi refresh token; bộ đếm của số bị xoá; §2.12 với mật khẩu mới `200` |
| TC-17 | Integration `PhoneAccountIT` | §2.13 `mock:phone-new` | `403 ACCOUNT_NOT_REGISTERED` |
| TC-18 | Integration `PhoneAccountIT` | §2.13 `newPassword` 7 ký tự | `422 ACCOUNT_REGISTRATION_INVALID` |
| TC-19 | Integration `PhoneAccountIT` | Token `custom` của `mock:phone-user` phát trước §2.13, gọi `GET /me` sau §2.13 | `401 AUTH_SESSION_REVOKED`; token phát sau §2.13 ⇒ `200` |
| TC-20 | Integration `PhoneAccountIT` | Token `password` (đăng nhập thẳng) của danh tính tài khoản số gọi `GET /me` | `401 AUTH_TOKEN_INVALID` |
| TC-21 | Integration `PhoneAccountIT` | `DELETE /me` tài khoản số có dòng bộ đếm | dòng `sign_in_attempt` của số bị xoá; IdP nhận xoá danh tính |
| TC-22 | Unit `FirebaseIdentityProviderMappingTest` | `sign_in_provider` `phone` có `phone_number`; `phone` thiếu; `custom` không email | `phone_password` + `otp`; ném không hợp lệ; `phone_password` không `otp` |
| TC-23 | Unit `FirebasePasswordCheckerTest` | `200`; `400 INVALID_LOGIN_CREDENTIALS`; `400 TOO_MANY_ATTEMPTS_TRY_LATER`; `500`; emulator host | đúng / sai / khoá / lỗi dịch vụ; URL emulator đúng |
| TC-24 | Unit `PhoneNumbersTest` | `+84912345678`, `0912345678`, `+8491234567`, `84912345678`, `+14155550100`, null | chuẩn hoá đúng hoặc từ chối |
| TC-25 | Integration `FlywayMigrationVersionsTest` (sẵn có) | V17 chạy trên CSDL có dữ liệu V16 | xanh |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. **FR-T044-3** (Backend đề xuất, cần Sang duyệt ở PR): tài khoản số mà trình token `password` hay `google.com` bị từ chối. Lý do: người biết email nội bộ có thể đăng nhập thẳng Firebase và né bộ đếm 5 lần sai; contract §1.1 chỉ nêu `phone`, `custom` cho tài khoản số.
2. **FR-T044-7**: khoá HMAC là biến môi trường mới `PHONE_SIGN_IN_HMAC_KEY`; staging Railway đặt tay trước khi deploy, nếu thiếu thì ứng dụng không khởi động.
3. Firebase tự khoá `signInWithPassword` sau nhiều lần sai (`TOO_MANY_ATTEMPTS_TRY_LATER`), ngưỡng không công bố; Backend coi là đang khoá 15 phút (FR-T044-9).
4. `createCustomToken` cần khoá service account có quyền ký (đã có trên staging từ TASK-003); emulator tạo token không ký.
5. Lưu `customToken` trong bảng idempotency tới 24 giờ để gọi lại trả đúng response; token hết hạn sau 1 giờ.
6. Thời gian phản hồi §2.12 khác nhau giữa số chưa đăng ký (không gọi Firebase) và số có tài khoản — chấp nhận ở đồ án, ghi nhận để xem lại.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V17__phone_account.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/VerifiedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/SignInMethod.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityConfig.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/PasswordChecker.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/FirebasePasswordChecker.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/MockPasswordChecker.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/PasswordCheckLockedException.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/AuthenticatedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/BearerTokenAuthenticationFilter.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/SessionGuard.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/SecurityConfig.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/PhoneAccountService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/PhoneNumbers.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/SignInAttempts.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/PhoneSignInProperties.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountSessionGuard.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountService.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountDeletionService.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountCleanupJob.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/PhoneAccountController.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/PhoneRegistrationRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/PhoneSignInRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/PhonePasswordResetRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/SignedInAccountResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/AccountResponse.java` — sửa
- `src/main/java/com/aitravelplanner/account/domain/AccountSnapshot.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountEntity.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountRepository.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountSessionStore.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/SignInAttemptStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/MockAccountSeeder.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `.env.example` — sửa
- `src/test/java/com/aitravelplanner/account/api/PhoneAccountIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — sửa (bỏ ca `custom` bị từ chối của TASK-002, nay `custom` hợp lệ theo `account-api.md` v1.0 §1.1)
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/identity/FirebasePasswordCheckerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/application/PhoneNumbersTest.java` — tạo mới
- `docs/progress/journal/2026-12-16-task-044-phone-account.md` — tạo mới
