# TASK-045: Email liên hệ của tài khoản số điện thoại
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-044-phone-account (2/2) — phiếu 1/2 (TASK-044) làm đăng ký, đăng nhập, đặt lại mật khẩu bằng số
**Dependencies**: TASK-044 (V17, `phone_password`, `IdentityProvider` thao tác Admin SDK) · `account-api.md` v1.0 §2.14, §2.15 (đã merge, CASC-E-020) · TASK-034 (thư xác minh qua `sendOobCode`)
**Parallel**: no — chạm cùng tệp với TASK-044 (`account`, `integrations/identity`); làm sau khi TASK-044 merge hoặc xếp nhánh lên nhánh TASK-044

> Viết 16/12/2026, theo ADR-E06 sửa 16/12/2026 P4 và `account-api.md` v1.0 (Bình chốt 16/12/2026).
>
> **Sửa 30/12/2026:** câu "Đổi email ở Firebase không thu hồi phiên" ở §6 là sai, đo trên staging. Phản hồi và cách gửi thư của §2.14 theo TASK-185 (`account-api.md` v1.3, CR-021); phần còn lại của phiếu này vẫn đúng.

## 1. Mục đích & Phạm vi
Tài khoản số điện thoại thêm, đổi, gỡ một email liên hệ và nhận thư xác minh tới email đó (§2.14, §2.15). Firebase chỉ gửi thư tới email đang gắn với người dùng, nên Backend đổi email của người dùng Firebase từ email nội bộ sang email liên hệ, gỡ thì đổi về (ADR-E06 P4).

**In-scope:**
- Migration: `account.contact_email`, `account.contact_email_verification`.
- `PUT`, `DELETE /account/me/contact-email`; `POST /account/me/contact-email/verification`.
- `IdentityProvider` thêm đổi email của người dùng Firebase (kèm `emailVerified`), báo email đã có người dùng khác; bản thật + mock.
- Đồng bộ `contactEmailVerification` khi người dùng đã xác minh trên trình duyệt.
- `Account` trả `contactEmail`, `contactEmailVerification` thật (TASK-044 luôn `null`).
- Mock §5: `taken@example.com` ⇒ `409 ACCOUNT_CONTACT_EMAIL_IN_USE`.

**Out-of-scope:**
- Gửi thông báo qua email (ADR-E06 P4: chưa làm, cần dịch vụ E2).
- Xoá tài khoản qua web bằng email liên hệ — trang web xoá tài khoản đã bỏ theo CR-001 Q2.
- Màn hồ sơ email liên hệ ở App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| ADR | ADR-E06 sửa 16/12/2026 P4 | |
| Contract | `account-api.md` v1.0 §2.4 (quy tắc gửi lại), §2.9, §2.14, §2.15, §3.1, §4.2, §5 | |
| Feature | F-GD1-02 (xác minh email, áp cho email liên hệ) · F-GD1-08 (xoá tài khoản xoá cả email liên hệ) | |
| Data model | `account` | V18 |
| Rule | `03-structure.md` luật 1, 4 · `04-conventions.md` (không log email, token; Idempotency) | |

## 3. Yêu cầu chức năng
- **FR-T045-1 — Chỉ tài khoản số.** Ba endpoint cần Bearer và tài khoản ATP. Tài khoản không có `phone_number` ⇒ `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`.
- **FR-T045-2 — Thêm, đổi (§2.14 `PUT`).** Body `{ email }`. `email` thiếu, rỗng, quá 254 ký tự, sai định dạng (cùng mẫu §2.5 của TASK-034) hoặc đuôi `@phone.invalid` ⇒ `422 ACCOUNT_EMAIL_INVALID`. Trùng email liên hệ hiện có (không phân biệt hoa thường) ⇒ `200 Account`, không gọi Firebase, không gửi thư. Email đã là `email` hay `contact_email` của tài khoản khác (không phân biệt hoa thường) ⇒ `409 ACCOUNT_CONTACT_EMAIL_IN_USE`. Đủ điều kiện ⇒ trong một giao dịch: khoá dòng `account`, đổi email người dùng Firebase sang email mới với `emailVerified = false` (Admin SDK `updateUser`), lưu `contact_email` (giữ nguyên chữ người dùng nhập), `contact_email_verification = unverified`. Firebase báo email đã có người dùng khác ⇒ rollback, `409 ACCOUNT_CONTACT_EMAIL_IN_USE`. Firebase lỗi khác ⇒ rollback, `503 COMMON_SERVICE_UNAVAILABLE`. Commit lỗi sau khi đã đổi ở Firebase ⇒ đổi Firebase về email cũ (email liên hệ cũ với trạng thái xác minh cũ, hoặc email nội bộ), trả `503`. Sau commit gửi thư xác minh bằng ID token của request (`sendOobCode` `VERIFY_EMAIL`, như §2.4). Gửi lỗi ⇒ email vẫn lưu, `503 ACCOUNT_EMAIL_SEND_FAILED`; Firebase báo vượt hạn mức ⇒ email vẫn lưu, `429 COMMON_RATE_LIMITED`. Thành công ⇒ `200 Account`.
- **FR-T045-3 — Gỡ (§2.14 `DELETE`).** Chưa có email liên hệ ⇒ `200 Account`, không gọi Firebase. Có ⇒ trong một giao dịch: khoá dòng, đổi email người dùng Firebase về email nội bộ `<số bỏ +>@phone.invalid` với `emailVerified = false`, đặt hai cột về `null`. Firebase lỗi ⇒ rollback, `503 COMMON_SERVICE_UNAVAILABLE`. Commit lỗi sau khi đã đổi ⇒ đổi Firebase về email liên hệ cũ, trả `503`.
- **FR-T045-4 — Gửi lại thư (§2.15).** `Idempotency-Key` bắt buộc, body `{}`. Thứ tự: không phải tài khoản số ⇒ `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE` · chưa có email liên hệ ⇒ `409 ACCOUNT_CONTACT_EMAIL_NOT_SET` · `verified`, hoặc Firebase báo đã xác minh (cập nhật cột thành `verified`) ⇒ `409 ACCOUNT_EMAIL_ALREADY_VERIFIED` · gửi bằng ID token của request ⇒ `202 { sentAt }`. Lỗi gửi như FR-T045-2.
- **FR-T045-5 — Đồng bộ trạng thái xác minh.** Ở mọi lần đọc-đồng bộ tài khoản (`GET /me` như TASK-003): tài khoản có `contact_email` `unverified`, token có `email` trùng `contact_email` (không phân biệt hoa thường) và `email_verified = true` ⇒ cập nhật `verified`. `emailVerification` của tài khoản số giữ `not_required`.
- **FR-T045-6 — Account trong response.** `contactEmail`, `contactEmailVerification` lấy từ hai cột (cả hai `null` khi chưa có). Email nội bộ không bao giờ ra response hay log.
- **FR-T045-7 — Đăng nhập, đặt lại mật khẩu không đổi.** §2.12 vẫn kiểm mật khẩu bằng email hiện tại của người dùng Firebase (email liên hệ nếu có). §2.5 (đặt lại mật khẩu bằng email) chỉ tìm theo `account.email`, nên email liên hệ ⇒ `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` `not_found`. Đăng nhập thẳng Firebase bằng email liên hệ + mật khẩu cho token `password` ⇒ bị chặn như TASK-044 FR-T044-3 (`401 AUTH_TOKEN_INVALID`).
- **FR-T045-8 — Mock (§5).** Mock IdP giữ email, trạng thái xác minh theo danh tính: token `custom` của mock trả email và `email_verified` hiện tại của danh tính; `taken@example.com` coi như đã có người dùng khác. Thêm cho test: đặt một danh tính là đã xác minh ở IdP; đặt lỗi cho lần đổi email kế tiếp.
- **FR-T045-9 — Đường dẫn, mã lỗi.** Hằng đường dẫn trong `ApiPaths`. Mã mới trong `ErrorCode` theo contract §4.2: `ACCOUNT_CONTACT_EMAIL_IN_USE`, `ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`, `ACCOUNT_CONTACT_EMAIL_NOT_SET`.

## 4. Giao diện & Trạng thái
Không có màn hình ở Backend. App: sau `PUT` báo "đã gửi thư xác minh"; `503 ACCOUNT_EMAIL_SEND_FAILED` ⇒ email đã lưu, cho gửi lại bằng §2.15; sau khi người dùng bấm liên kết, App làm mới ID token rồi gọi `GET /me` để thấy `verified`.

## 5. Giao diện tích hợp & Dữ liệu
Trích `account-api.md` v1.0:
- §2.14 `PUT` body `{ email }` ⇒ `200 Account`; `DELETE` ⇒ `200 Account`.
- §2.15 body `{}` ⇒ `202 { sentAt }`.
- Firebase: Admin SDK `updateUser` (`setEmail`, `setEmailVerified`), lỗi `EMAIL_ALREADY_EXISTS`; REST `accounts:sendOobCode` `VERIFY_EMAIL` bằng ID token (adapter TASK-034).

## 5b. Data model & Migration
`V18__contact_email.sql` (module `account`):
- `account.contact_email varchar(254)` null được.
- `account.contact_email_verification varchar(16)` null được, `CHECK` ∈ `verified·unverified`.
- `CHECK ((contact_email IS NULL) = (contact_email_verification IS NULL))`.
- `CHECK (contact_email IS NULL OR phone_number IS NOT NULL)`.
- Index `UNIQUE` trên `lower(contact_email)`.

## 6. Quy tắc nghiệp vụ & Biên
- Đổi email ở Firebase nằm trong giao dịch có khoá dòng `account`: hai `PUT` song song của cùng tài khoản chạy lần lượt, Firebase và CSDL không lệch nhau.
- Hai tài khoản cùng `PUT` một email: Firebase nhận người đầu, người sau nhận `EMAIL_ALREADY_EXISTS` ⇒ `409`; index `UNIQUE` chặn thêm ở CSDL.
- Đổi email ở Firebase không thu hồi phiên; ID token của request vẫn dùng được để gửi thư.
- Xoá tài khoản (§2.9) xoá dòng `account` (gồm email liên hệ) và người dùng Firebase; không thêm bước.
- Log không ghi email liên hệ, email nội bộ, token; ghi `account.id`.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `ACCOUNT_NOT_REGISTERED` | 403 | Chưa có tài khoản ATP |
| `ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE` | 409 | Tài khoản email hoặc Google |
| `ACCOUNT_EMAIL_INVALID` | 422 | `PUT` email sai |
| `ACCOUNT_CONTACT_EMAIL_IN_USE` | 409 | `PUT` email của tài khoản khác |
| `ACCOUNT_CONTACT_EMAIL_NOT_SET` | 409 | §2.15 chưa có email liên hệ |
| `ACCOUNT_EMAIL_ALREADY_VERIFIED` | 409 | §2.15 đã xác minh |
| `ACCOUNT_EMAIL_SEND_FAILED` | 503 | Gửi thư lỗi (email vẫn lưu) |
| `COMMON_RATE_LIMITED` | 429 | Firebase báo vượt hạn mức gửi |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Firebase lỗi khi đổi email |
messageVi, messageEn theo contract §4.

## 8. NFR liên quan
- Không thêm thư viện. Gọi Firebase như TASK-034, TASK-044 (không tự thử lại).
- Không log email, token (`04-conventions.md`, NFR-ATP-03).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tài khoản số gửi `PUT` một email hợp lệ chưa ai dùng THE SYSTEM SHALL lưu email liên hệ `unverified`, đổi email ở Firebase, gửi thư xác minh và trả `200 Account`.
- [ ] WHEN email đã thuộc tài khoản khác THE SYSTEM SHALL trả `409 ACCOUNT_CONTACT_EMAIL_IN_USE` và không đổi gì.
- [ ] WHEN gửi thư lỗi sau khi lưu THE SYSTEM SHALL giữ email liên hệ và trả `503 ACCOUNT_EMAIL_SEND_FAILED`.
- [ ] WHEN tài khoản số gửi `DELETE` THE SYSTEM SHALL đổi email Firebase về email nội bộ, xoá email liên hệ và trả `200 Account` có `contactEmail = null`.
- [ ] WHEN tài khoản email hoặc Google gọi §2.14, §2.15 THE SYSTEM SHALL trả `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`.
- [ ] WHEN người dùng đã xác minh email liên hệ THE SYSTEM SHALL trả `contactEmailVerification = verified` ở `GET /me` sau khi token làm mới, và §2.15 trả `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`.
- [ ] WHEN tài khoản số có email liên hệ đăng nhập bằng §2.12 THE SYSTEM SHALL vẫn nhận mật khẩu đúng.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `ContactEmailIT` | `PUT` `an@example.com` bằng token `custom` của `mock:phone-user` | `200`; `contactEmail = an@example.com`, `contactEmailVerification = unverified`; mock IdP có email `an@example.com`; một thư xác minh |
| TC-02 | Integration `ContactEmailIT` | `PUT` lại `AN@example.com` | `200`; không thêm thư, không gọi đổi email |
| TC-03 | Integration `ContactEmailIT` | `PUT` `b@example.com` sau TC-01 | `200`, `unverified`; mock IdP có `b@example.com`; thêm một thư |
| TC-04 | Integration `ContactEmailIT` | `PUT` `taken@example.com` | `409 ACCOUNT_CONTACT_EMAIL_IN_USE`; cột không đổi |
| TC-05 | Integration `ContactEmailIT` | `PUT` email của `mock:user-a` (khác hoa thường) | `409 ACCOUNT_CONTACT_EMAIL_IN_USE`; không gọi Firebase |
| TC-06 | Integration `ContactEmailIT` | `PUT` `abc`; 255 ký tự; `x@phone.invalid`; thiếu `email` | `422 ACCOUNT_EMAIL_INVALID` |
| TC-07 | Integration `ContactEmailIT` | `PUT` khi mock đặt lỗi đổi email | `503 COMMON_SERVICE_UNAVAILABLE`; cột không đổi |
| TC-08 | Integration `ContactEmailIT` | `PUT` khi bộ gửi thư mock đặt lỗi lần gửi kế tiếp (`failNextWith`, sẵn có từ TASK-034); đặt vượt hạn mức | `503 ACCOUNT_EMAIL_SEND_FAILED`; `429 COMMON_RATE_LIMITED`; `GET /me` vẫn thấy email liên hệ cả hai lần |
| TC-09 | Integration `ContactEmailIT` | `DELETE` sau TC-01 | `200`, hai field `null`; mock IdP về `84900000002@phone.invalid` |
| TC-10 | Integration `ContactEmailIT` | `DELETE` khi chưa có | `200`, không gọi đổi email |
| TC-11 | Integration `ContactEmailIT` | §2.14 `PUT`, `DELETE`, §2.15 bằng `mock:user-a` | `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE` |
| TC-12 | Integration `ContactEmailIT` | §2.15 khi chưa có email liên hệ | `409 ACCOUNT_CONTACT_EMAIL_NOT_SET` |
| TC-13 | Integration `ContactEmailIT` | §2.15 sau TC-01 | `202`, `sentAt`; cùng `Idempotency-Key` gọi lại không thêm thư |
| TC-14 | Integration `ContactEmailIT` | Sau TC-01 đặt mock IdP đã xác minh; §2.15 | `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`; `GET /me` `verified` |
| TC-15 | Integration `ContactEmailIT` | Sau TC-01, token `custom` có `email_verified = true`; `GET /me` | `contactEmailVerification = verified`, `emailVerification = not_required` |
| TC-16 | Integration `ContactEmailIT` | Sau TC-01, §2.12 `+84900000002` / `mock-password-1` | `200` |
| TC-17 | Integration `ContactEmailIT` | Sau TC-01, §2.5 với `an@example.com` | `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` `not_found` |
| TC-18 | Integration `ContactEmailIT` | `DELETE /me` tài khoản số có email liên hệ | `200`; không còn dòng `account`; `PUT` cùng email bằng tài khoản số khác sau đó ⇒ `200` |
| TC-19 | Unit `FirebaseIdentityProviderMappingTest` hoặc test adapter | `updateUser` ném `EMAIL_ALREADY_EXISTS`; lỗi khác | ngoại lệ email đã dùng; `IdentityUnavailableException` |
| TC-20 | Integration `FlywayMigrationVersionsTest` (sẵn có) | V18 trên CSDL có V17 | xanh |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Backend đề xuất, cần Sang duyệt ở PR: chặn email liên hệ đuôi `@phone.invalid` (`422`), vì đó là miền email nội bộ.
2. Backend đề xuất: kiểm trùng với `email` và `contact_email` của tài khoản khác ở CSDL trước khi gọi Firebase, rồi để Firebase chặn lần cuối. Contract chỉ nói "đã thuộc tài khoản khác".
3. Giả định: `sendOobCode` `VERIFY_EMAIL` bằng ID token gửi tới email hiện tại của người dùng ở Firebase (email vừa đổi), không phải email trong token. Cần thử trên staging với Firebase thật trước khi báo App.
4. Giả định: token làm mới sau khi xác minh có `email_verified = true` cho email liên hệ; App phải làm mới token (FR-T045-5). §2.15 hỏi Firebase trực tiếp nên không phụ thuộc giả định này.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V18__contact_email.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/EmailAlreadyInUseException.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/ContactEmailService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountService.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/ContactEmailController.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/ContactEmailRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/AccountResponse.java` — sửa
- `src/main/java/com/aitravelplanner/account/domain/AccountSnapshot.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountEntity.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountRepository.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/ContactEmailIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `docs/progress/journal/2026-12-16-task-045-contact-email.md` — tạo mới
