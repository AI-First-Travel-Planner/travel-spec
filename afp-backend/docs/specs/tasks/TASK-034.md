# TASK-034: Gửi thư xác minh email và đặt lại mật khẩu qua Firebase
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: không — phiếu đứng một mình (tài khoản)
**Dependencies**: TASK-017 (đăng xuất, xoá tài khoản — đã merge) · ADR-E06 sửa 09/12/2026 (cùng PR spec)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026. Bình chốt 09/12/2026: thư xác minh, đặt lại mật khẩu do Firebase gửi, Backend giữ endpoint và quy tắc báo rõ lý do (ADR-E06 sửa 09/12/2026, `account-api.md` v0.3).

## 1. Mục đích & Phạm vi
Hai endpoint `POST /account/me/email-verification` và `POST /account/password-reset-requests` đang ở `scaffold`, chờ dịch vụ email (ADR-E06 Decision 2). Phiếu này làm hai endpoint theo `account-api.md` v0.3: Backend kiểm điều kiện, rồi nhờ Firebase gửi thư qua `accounts:sendOobCode`. Thêm gửi thư xác minh ngay sau khi tạo tài khoản email (AC-BE-03, `account-api.md` §2.2).

**In-scope:**
- Adapter gửi thư qua Firebase (bản thật + mock) trong `integrations/identity`.
- `POST /account/password-reset-requests` (không cần đăng nhập) và `POST /account/me/email-verification`.
- Gửi thư xác minh sau `POST /account/me` tạo mới tài khoản email chưa xác minh.
- Đọc lại trạng thái xác minh từ IdP khi tài khoản ghi "chưa xác minh".

**Out-of-scope:**
- Trang web xác minh, đặt mật khẩu mới (FR-BE-09, 10) — dùng trang hành động của Firebase.
- Ngưỡng giới hạn tần suất riêng của Backend (OQ-16) — chỉ chuyển `429` khi Firebase báo vượt hạn mức.
- Mã xoá qua web, thư kết quả xoá (E2, hoãn).
- Cấu hình bảng điều khiển Firebase (chính sách mật khẩu, mẫu thư) — việc tay, ghi ở journal.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-02 (AC-F02.1, 02.3, 02.4, 02.6) · F-GD1-05 (AC-F05.1, 05.3, 05.5, 05.6) | |
| PRD hệ | FR-BE-03 (gửi sau khi tạo) · FR-BE-04 · FR-BE-05 | PRD v1.3 |
| Contract | `account-api.md` v0.3 §2.2, §2.4, §2.5, §4, §5 | Không đổi shape |
| ADR | ADR-E06 sửa 09/12/2026 S1–S5 | |
| Data model | `account` (`email`, `email_verification`, `sign_in_methods`) | Không migration |
| Rule | `03-structure.md` luật lớp 1, 5 · `04-conventions.md` (không log email, token; Idempotency) | |

## 3. Yêu cầu chức năng
- **FR-T034-1 — Adapter.** `AccountEmailSender` (interface, `integrations/identity`): `sendPasswordReset(email)`, `sendEmailVerification(idToken)`. Bản thật `FirebaseAccountEmailSender` gọi `POST {base}/v1/accounts:sendOobCode?key={FIREBASE_WEB_API_KEY}` bằng `RestClient`, header `X-Firebase-Locale: vi`, body `{"requestType":"PASSWORD_RESET","email":…}` hoặc `{"requestType":"VERIFY_EMAIL","idToken":…}`. `base` = `https://identitytoolkit.googleapis.com`; có `FIREBASE_AUTH_EMULATOR_HOST` ⇒ `http://{host}/identitytoolkit.googleapis.com`. Chọn bản theo `app.integration.identity.mode` (`real` ⇒ thật, `mock` ⇒ mock). Bản thật thiếu khoá khi không dùng emulator ⇒ không khởi động, báo tên biến.
- **FR-T034-2 — Lỗi adapter.** Lỗi mạng, hết thời gian, HTTP 5xx ⇒ `EmailSendFailedException`. Thân lỗi có `error.message` bắt đầu bằng `TOO_MANY_ATTEMPTS_TRY_LATER`, `RESET_PASSWORD_EXCEED_LIMIT` hoặc `QUOTA_EXCEEDED` ⇒ `EmailRateLimitedException`. `EMAIL_NOT_FOUND` ⇒ `EmailRecipientNotFoundException`. Lỗi 4xx khác ⇒ `EmailSendFailedException`. Không log email, token, khoá.
- **FR-T034-3 — Trạng thái xác minh từ IdP.** `IdentityProvider.isEmailVerified(subject)` (Admin SDK `getUser`). Mock: theo danh tính mock. Thêm danh tính mock `mock:email-new` (`account-api.md` v0.3 §5), không seed tài khoản.
- **FR-T034-4 — Đặt lại mật khẩu (`account-api.md` §2.5).** Không cần đăng nhập, `Idempotency-Key` bắt buộc. Email sai định dạng, rỗng, thiếu hoặc > 254 ký tự ⇒ `422 ACCOUNT_EMAIL_INVALID`. Tìm tài khoản theo email không phân biệt hoa thường: không có ⇒ `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` `not_found`; không có `email_password` trong `sign_in_methods` ⇒ `google_only`; `email_verification = unverified` ⇒ hỏi IdP: đã xác minh ⇒ cập nhật `verified` rồi đi tiếp, chưa ⇒ `email_unverified`. Đủ điều kiện ⇒ gửi thư, `202 { "accepted": true }`. Adapter: `EmailRecipientNotFoundException` ⇒ `not_found`; rate limit ⇒ `429 COMMON_RATE_LIMITED`; send failed ⇒ `503 ACCOUNT_EMAIL_SEND_FAILED`.
- **FR-T034-5 — Gửi lại thư xác minh (`account-api.md` §2.4).** Cần tài khoản đã đăng ký, `Idempotency-Key` bắt buộc. Tài khoản `not_required` (chỉ Google) ⇒ `409 ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED`; `verified` ⇒ `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`; `unverified` ⇒ hỏi IdP: đã xác minh ⇒ cập nhật, `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`; chưa ⇒ gửi bằng ID token đang trình, `202 { "sentAt": <now UTC> }`. Lỗi adapter như FR-T034-4 (`EmailRecipientNotFoundException` ⇒ `503`).
- **FR-T034-6 — Gửi sau khi tạo tài khoản.** `POST /account/me` tạo mới (`201`) tài khoản `unverified` ⇒ gửi thư xác minh bằng ID token đang trình, sau khi giao dịch tạo đã commit. Mọi lỗi gửi ⇒ log cảnh báo (không email, token), vẫn `201`. `200` (đã có) hoặc gọi lại cùng `Idempotency-Key` ⇒ không gửi.
- **FR-T034-7 — Đường dẫn, quyền.** Hằng đường dẫn trong `ApiPaths`; `POST /account/password-reset-requests` công khai trong `SecurityConfig`. Mã lỗi mới trong `ErrorCode`: `ACCOUNT_EMAIL_INVALID`, `ACCOUNT_EMAIL_ALREADY_VERIFIED`, `ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED`, `ACCOUNT_EMAIL_SEND_FAILED`, `ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` (đã có trong contract §4).

## 4. Giao diện & Trạng thái
Không có màn hình ở Backend. App dùng `409` `details.reason` để hiện hướng dẫn (đã có trong contract v0.2).

## 5. Giao diện tích hợp & Dữ liệu
- `account-api.md` v0.3 §2.4, §2.5 — không đổi shape. Firebase Auth REST `accounts:sendOobCode` (ADR-E06 S1).
- Biến môi trường mới: `FIREBASE_WEB_API_KEY` (khoá web API của dự án Firebase; staging Railway đặt tay).

## 5b. Data model & Migration
Không có migration. Truy vấn `account` theo `lower(email)`.

## 6. Quy tắc nghiệp vụ & Biên
- Tài khoản có cả Google và mật khẩu (đã gộp) ⇒ được đặt lại mật khẩu.
- Firebase giữ email duy nhất theo dự án ⇒ mỗi email tối đa một tài khoản; tìm thấy nhiều (dữ liệu lỗi) ⇒ lấy tài khoản tạo sớm nhất.
- Không che email (ADR-E06 Decision 3): `409` nói rõ lý do.
- Gọi lại cùng `Idempotency-Key` ⇒ response cũ, không gửi lần hai (cơ chế `@Idempotent` sẵn có; endpoint công khai lấy phạm vi theo IP).
- Log không ghi email, ID token, khoá API.

## 7. Xử lý lỗi
Theo FR-T034-2, 4, 5, 6. Không mã lỗi mới ngoài contract §4.

## 8. NFR liên quan
- Thời gian chờ gọi Firebase ≤ 10 giây (kết nối 3 giây), không thử lại tự động — người dùng gửi lại.
- Không thêm thư viện (`RestClient` của Spring).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN khách yêu cầu đặt lại cho email có tài khoản mật khẩu đã xác minh THE SYSTEM SHALL nhờ Firebase gửi thư đặt lại và trả `202`.
- [ ] WHEN email chưa đăng ký, chỉ Google hoặc chưa xác minh THE SYSTEM SHALL trả `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` đúng `reason`, không gửi thư.
- [ ] WHEN người dùng chưa xác minh yêu cầu gửi lại THE SYSTEM SHALL nhờ Firebase gửi thư xác minh và trả `202` có `sentAt`.
- [ ] WHEN tài khoản email mới được tạo THE SYSTEM SHALL gửi thư xác minh; gửi lỗi không làm hỏng việc tạo.
- [ ] WHEN Firebase lỗi THE SYSTEM SHALL trả `503 ACCOUNT_EMAIL_SEND_FAILED`; vượt hạn mức ⇒ `429 COMMON_RATE_LIMITED`.
- [ ] WHEN gọi lại cùng `Idempotency-Key` THE SYSTEM SHALL không gửi thư lần hai.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `AccountEmailIT` | Đặt lại, email của tài khoản mật khẩu đã xác minh | `202 {accepted:true}`; mock nhận 1 lần `PASSWORD_RESET` đúng email |
| TC-02 | Integration `AccountEmailIT` | Đặt lại, email chưa đăng ký | `409` `reason = not_found`; mock không nhận |
| TC-03 | Integration `AccountEmailIT` | Đặt lại, tài khoản chỉ Google | `409` `reason = google_only` |
| TC-04 | Integration `AccountEmailIT` | Đặt lại, tài khoản chưa xác minh, IdP cũng chưa | `409` `reason = email_unverified` |
| TC-05 | Integration `AccountEmailIT` | Đặt lại, email chữ hoa khác tài khoản | `202` |
| TC-06 | Integration `AccountEmailIT` | Email sai định dạng; thiếu; 255 ký tự | `422 ACCOUNT_EMAIL_INVALID` |
| TC-07 | Integration `AccountEmailIT` | Đặt lại hai lần cùng `Idempotency-Key` | cùng response, mock nhận 1 lần |
| TC-08 | Integration `AccountEmailIT` | Đặt lại không gửi Authorization | không `401` (công khai) |
| TC-09 | Integration `AccountEmailIT` | Gửi lại xác minh, `mock:user-unverified` | `202` có `sentAt`; mock nhận `VERIFY_EMAIL` với token đang trình |
| TC-10 | Integration `AccountEmailIT` | Gửi lại, `mock:user-a` (đã xác minh) | `409 ACCOUNT_EMAIL_ALREADY_VERIFIED` |
| TC-11 | Integration `AccountEmailIT` | Gửi lại, tài khoản Google | `409 ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED` |
| TC-12 | Integration `AccountEmailIT` | Gửi lại, `mock:mail-down` | `503 ACCOUNT_EMAIL_SEND_FAILED` |
| TC-13 | Integration `AccountEmailIT` | `POST /me` bằng `mock:email-new`; lần hai cùng key | `201`, mock nhận 1 `VERIFY_EMAIL` với token đó; lần hai không gửi thêm |
| TC-14 | Integration `AccountEmailIT` | `POST /me` bằng `mock:email-new` khi mock gửi thư đặt lỗi | vẫn `201` |
| TC-15 | Unit `AccountEmailServiceTest` | Tài khoản ghi `unverified`, IdP báo đã xác minh — đặt lại; gửi lại | đặt lại gửi thư `202`; gửi lại `409 ALREADY_VERIFIED`; cả hai cập nhật `verified` |
| TC-16 | Unit `AccountEmailServiceTest` | Adapter ném rate limit; recipient not found | `429 COMMON_RATE_LIMITED`; đặt lại `409 not_found` |
| TC-17 | Unit `FirebaseAccountEmailSenderTest` | Gửi đặt lại, xác minh | đúng URL có `key`, header `X-Firebase-Locale: vi`, body đúng `requestType` |
| TC-18 | Unit `FirebaseAccountEmailSenderTest` | 400 `EMAIL_NOT_FOUND`; 400 `TOO_MANY_ATTEMPTS_TRY_LATER`; 400 `RESET_PASSWORD_EXCEED_LIMIT : …`; 500; 400 khác | đúng ngoại lệ FR-T034-2 |
| TC-19 | Unit `FirebaseAccountEmailSenderTest` | Có emulator host | gọi `http://{host}/identitytoolkit.googleapis.com/v1/accounts:sendOobCode` |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Mẫu thư tiếng Việt của Firebase đủ dùng; muốn sửa chữ thì sửa trong bảng điều khiển Firebase, không đổi code.
2. Chính sách mật khẩu tối thiểu 8 đặt trong bảng điều khiển Firebase (ADR-E06 S2); không đặt được thì ghi journal.
3. Firebase không huỷ liên kết xác minh cũ (ADR-E06 S5) — chấp nhận.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/identity/AccountEmailSender.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseAccountEmailSender.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/MockAccountEmailSender.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/EmailSendFailedException.java`, `EmailRateLimitedException.java`, `EmailRecipientNotFoundException.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/{IdentityProvider, FirebaseIdentityProvider, MockIdentityProvider, IdentityConfig, IdentityProperties}.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountEmailService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/AccountController.java`, `account/api/dto/*` — sửa, thêm DTO
- `src/main/java/com/aitravelplanner/account/persistence/{AccountRepository, AccountEntity}.java` — sửa
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa (dọn `mock-email-new`)
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths, ErrorCode}.java`, `common/security/SecurityConfig.java` — sửa
- `src/main/resources/application.yaml`, `.env.example` — sửa (`FIREBASE_WEB_API_KEY`)
- Test theo §10
- `docs/progress/journal/2026-12-09-task-034-firebase-account-email.md` — tạo mới
