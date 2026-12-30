# TASK-185: Đổi email liên hệ mà vẫn giữ phiên đăng nhập
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~1h, chưa tính chờ duyệt và thử với hộp thư thật · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-044, TASK-045 (file, đã xong) — tài khoản số điện thoại, `ContactEmailService` · TASK-184 (file, đã xong) — giới hạn chờ Firebase · `account-api.md` v1.3 §2.13, §2.14, §2.15 (contract, sửa cùng PR với phiếu này, **chưa ký**) · CR-021 (contract) — Bình chốt Q1, Q2 ngày 30/12/2026
**Parallel**: no — `postman/travel-backend.postman_collection.json` trùng TASK-172 (chưa bắt đầu). Các tệp khác trùng với TASK-034, 044, 045, 066, 067, 184, đều đã merge (kiểm bằng `task-collision.sh` 30/12/2026)

> Viết 30/12/2026 theo travel-backend issue 172 và CR-021 phương án A (Sang chốt hướng 30/12/2026). Bình chốt Q1, Q2 và cho sửa năm test cũ ngày 30/12/2026 (§10, §11). Chưa code cho tới khi Sang duyệt, App ACK CASC-E-051 và contract v1.3 merge.

## 1. Mục đích & Phạm vi
Ví dụ: Lan đăng ký bằng số điện thoại rồi thêm email. Hiện nay app báo lỗi dù email đã lưu, không có thư nào tới, và trong vòng một giờ Lan bị đăng xuất. Lý do: Firebase huỷ phiên khi email đổi, còn máy chủ gửi thư bằng chính phiên vừa bị huỷ. Sau phiếu này, Lan nhận thư ngay và vẫn đang đăng nhập.

**In-scope:**
- `PUT`, `DELETE /account/me/contact-email` trả `customToken`, `verificationEmailSent`, `account`.
- Gửi thư xác minh bằng phiên mới; gửi lỗi vẫn trả `200`.
- Firebase và CSDL không lệch email sau khi lỗi giữa chừng.
- `customToken` cấp trước lần đặt lại mật khẩu thì hết tác dụng (Q2).

**Out-of-scope:** sửa app (app TASK-175); đổi hình dạng §2.11, §2.12, §2.13, §2.15; bắt nhập lại mật khẩu trước khi đổi email; giữ phiên trên máy khác; bật `checkRevoked`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-92 · FR-TK-92 (AC-TK-92.2, AC-TK-92.5) · AC-TK-91.7 | PRD app |
| CR | CR-021 | Phương án A; Q1, Q2 Bình chốt 30/12/2026 |
| Contract | `account-api.md` v1.3 §1.1, §2.13, §2.14, §2.15, §5 | CASC-E-051, phá vỡ |
| ADR | ADR-E06 sửa 16/12/2026 P4 (thêm đoạn 30/12/2026), S1, S3, S4 | |
| PRD hệ | Chưa có mục email liên hệ | Không sửa, theo CR-021 |
| Rule | `03-structure.md` · `04-conventions.md` (không log email, token) | |

## 3. Yêu cầu chức năng
- **FR-T185-1 — Phản hồi mới.** `PUT`, `DELETE` thành công trả ba khoá của §5. Nhánh không có gì để đổi cũng trả `customToken`.
- **FR-T185-2 — Gửi thư bằng phiên mới.** Lưu xong thì cấp `customToken`, đổi lấy ID token qua Firebase REST, rồi gửi thư bằng ID token đó. Không dùng ID token của request.
- **FR-T185-3 — Gửi thư lỗi vẫn `200`.** Mọi lỗi hoặc quá hạn ở hai lời gọi của FR-T185-2 cho `verificationEmailSent = false`. Tổng thời gian chờ có trần (§6.2).
- **FR-T185-4 — Lỗi sau khi Firebase có thể đã đổi.** Đổi Firebase về email cũ rồi luôn trả `503 COMMON_SERVICE_UNAVAILABLE` (§6.3, Q1).
- **FR-T185-5 — Gọi lại thì tự khớp.** Nhánh không có gì để đổi kiểm email ở Firebase; lệch với CSDL thì sửa Firebase theo CSDL trước khi cấp `customToken` (§6.3).
- **FR-T185-6 — `customToken` cũ hết tác dụng sau khi đặt lại mật khẩu.** Mọi `customToken` mang thời điểm cấp; phiên mở bằng token cấp trước lần đặt lại gần nhất nhận `401 AUTH_SESSION_REVOKED` (§6.4, Q2).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái ở app theo app TASK-175 và RD-39.

## 5. Giao diện tích hợp & Dữ liệu
`PUT /api/app/v1/account/me/contact-email` body `{ "email" }`; `DELETE` cùng đường dẫn, không body. Cả hai trả `200`:

| Trường trong `data` | Kiểu | Nullable |
|---|---|---|
| `customToken` | chuỗi | không |
| `verificationEmailSent` | boolean | có; khoá luôn có mặt |
| `account` | `Account` §3.1 | không |

Firebase REST, cùng khoá web, cùng cách chọn địa chỉ thật hay Auth Emulator với `FirebaseAccountEmailSender`:

| Lời gọi | Gửi | Dùng |
|---|---|---|
| `accounts:signInWithCustomToken` | `{ token, returnSecureToken: true }` | `idToken`. Bỏ `refreshToken`, không lưu |
| `accounts:sendOobCode` | `{ requestType: VERIFY_EMAIL, idToken }`, header `X-Firebase-Locale: vi` | Chỉ cần biết thành công hay không |

Hai lời gọi nằm sau một cổng mới `ContactVerificationSender.send(customToken)`: bản thật, bản mock. Bản mock ghi thư vào `MockAccountEmailSender`, để các test đếm thư của TASK-045 vẫn đúng.

## 5b. Data model & Migration
n/a. Dùng cột có sẵn `account.contact_email`, `contact_email_verification`, `sessions_valid_after`.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Thứ tự
1. Giao dịch có khoá dòng `account`: kiểm, đổi email ở Firebase, lưu CSDL (như TASK-045).
2. Sau commit: cấp `customToken`. Việc này ký bằng khoá có sẵn ở máy chủ, không gọi mạng.
3. `PUT` email mới: gửi thư. `DELETE` và nhánh không đổi: bỏ qua, `verificationEmailSent = null`.
4. Trả `200`.

Cấp `customToken` lỗi (hiếm) ⇒ `503`. Email đã đổi, nhưng app gọi lại bằng token cũ còn hạn thì vào nhánh không đổi và nhận được `customToken`.

### 6.2 Trần thời gian
App cắt ở 30 giây.

| Lời gọi | Kết nối | Đọc |
|---|---|---|
| Đổi email (Admin SDK, từ TASK-184) | 5 giây | 10 giây |
| `signInWithCustomToken` | 2 giây | 4 giây |
| `sendOobCode` ở §2.14 | 2 giây | 4 giây |

- Tổng tối đa 27 giây khi mỗi lời gọi chạy một lần. Admin SDK tự thử lại khi Firebase trả `503`, nên trường hợp đó có thể quá 30 giây; app coi là mất phản hồi và gọi lại.
- Quá hạn mà thư vẫn đi thì `verificationEmailSent = false` dù người dùng nhận được thư. Chấp nhận: app chỉ hiện nút gửi lại.
- Giới hạn của §2.4, §2.5, §2.15 giữ nguyên 3 giây, 10 giây.

### 6.3 Ba câu hỏi giao dịch
**Chết hoặc lỗi giữa chừng**

| Lỗi ở đâu | Kết quả |
|---|---|
| Firebase báo email đã có người khác | Chưa đổi gì, `409 ACCOUNT_CONTACT_EMAIL_IN_USE`, phiên còn |
| Đổi email quá hạn hoặc lỗi khác | Không biết Firebase đã đổi chưa. Đổi Firebase về email cũ, `503`. Mã hiện nay chưa đổi về ở nhánh này |
| CSDL lưu lỗi sau khi Firebase đã đổi, kể cả báo trùng | Đổi Firebase về email cũ, luôn `503`. Mã hiện nay trả `409` khi CSDL báo trùng, làm app tưởng phiên còn |
| Đổi về cũng lỗi, hoặc máy chủ chết | Firebase giữ email mới, CSDL giữ email cũ. Lần gọi lại sửa theo FR-T185-5 |
| Đã lưu, chưa trả phản hồi | App gọi lại cùng email: `200`, có `customToken`, không gửi thêm thư |

Không có FR-T185-5 thì ca "đổi về cũng lỗi" nguy hiểm: §2.15 gửi thư tới email mới, người dùng bấm liên kết, và CSDL ghi email **cũ** là đã xác minh. Vì vậy §2.15 cũng chỉ nhận "đã xác minh" khi email ở Firebase trùng `contact_email`; lệch thì trả `503 ACCOUNT_EMAIL_SEND_FAILED` (mã §2.15 đã có) và không gửi thư. So email không phân biệt hoa thường, vì Firebase lưu chữ thường.

**Chồng nhau**

| Hai bên | Kết quả |
|---|---|
| Hai lần `PUT` của cùng tài khoản | Khoá dòng, chạy lần lượt. Phiên mở từ lần trước bị huỷ bởi lần sau; app dùng `customToken` mới nhất |
| Đặt lại mật khẩu xen giữa | `customToken` cấp trước mốc bị từ chối (§6.4) |
| Xoá tài khoản xen giữa lúc lưu xong và lúc gửi thư | `signInWithCustomToken` có thể tạo lại một người dùng Firebase trống, chỉ có `uid`. Xem A3 |

**Ghi lỗi:** như bảng đầu; không bao giờ trả `customToken` khi giao dịch chưa commit.

### 6.4 Thời điểm cấp `customToken`
- `createCustomToken` nhận thêm thời điểm cấp, ghi vào claim riêng `ct_iat` (giây). Áp cho cả bốn chỗ cấp: §2.11, §2.12, §2.13, §2.14. Tên này không thuộc danh sách claim Firebase giữ riêng.
- Bộ kiểm phiên: có `ct_iat` và `ct_iat` trước `sessions_valid_after` ⇒ `401 AUTH_SESSION_REVOKED`. Không có `ct_iat` ⇒ chỉ so `iat` như hiện nay, nên phiên đang dùng không bị đăng xuất nhầm.
- §2.13 đặt mốc trước rồi mới cấp token, hai giá trị lấy từ cùng đồng hồ máy chủ và cùng cắt về giây, nên token mới luôn qua được.
- Gọi lại §2.11, §2.13 cùng `Idempotency-Key` trả `customToken` cũ như TASK-044; token đó cũng theo luật này.

### 6.5 Nhật ký
Không ghi `customToken`, ID token, refresh token, email, khoá web. Các record mang `customToken` không in token ở `toString()`. Lỗi mạng chỉ ghi tên lớp ngoại lệ, vì thông điệp có URL chứa khoá.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào | Phiên |
|---|---|---|---|
| `ACCOUNT_EMAIL_INVALID` | 422 | Email sai | Còn |
| `ACCOUNT_CONTACT_EMAIL_IN_USE` | 409 | Email của tài khoản khác, Firebase chưa đổi gì | Còn |
| `ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE` | 409 | Tài khoản email hoặc Google | Còn |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Firebase lỗi, CSDL lỗi sau khi Firebase đã đổi, không cấp được `customToken` | Có thể đã mất |
| `AUTH_SESSION_REVOKED` | 401 | Phiên mở bằng `customToken` cấp trước lần đặt lại mật khẩu | Mất |

Câu chữ dùng bản đã có ở contract §4. Không thêm mã. §2.14 thôi dùng `ACCOUNT_EMAIL_SEND_FAILED` và `COMMON_RATE_LIMITED` cho lỗi gửi thư; §2.15 giữ cả hai.

## 8. NFR liên quan
- NFR-BE-08: §6.5.
- Không thêm thư viện: dùng `RestClient` và `firebase-admin` 9.2.0 đang có.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T185-1** — WHEN tài khoản số `PUT` một email mới hợp lệ, THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = true`, và gửi thư bằng phiên cấp sau khi đổi email.
- [ ] **AC-T185-2** — WHEN app mở phiên bằng `customToken` vừa nhận, THE SYSTEM SHALL cho làm mới phiên và trả `200` ở `GET /account/me`.
- [ ] **AC-T185-3** — IF đổi `customToken` hoặc gửi thư lỗi hay quá hạn, THEN THE SYSTEM SHALL giữ email đã lưu và trả `200` có `customToken`, `verificationEmailSent = false`.
- [ ] **AC-T185-4** — WHEN `PUT` email đang có hoặc `DELETE` khi không có email, THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = null`, và không gửi thư.
- [ ] **AC-T185-5** — WHEN `DELETE` gỡ email đang có, THE SYSTEM SHALL trả `200` có `customToken` và `account.contactEmail = null`.
- [ ] **AC-T185-6** — IF lỗi xảy ra khi Firebase đã đổi hoặc có thể đã đổi email, THEN THE SYSTEM SHALL đổi Firebase về email cũ và trả `503 COMMON_SERVICE_UNAVAILABLE`.
- [ ] **AC-T185-7** — WHEN app gọi lại mà email ở Firebase lệch với CSDL, THE SYSTEM SHALL sửa Firebase theo CSDL rồi trả `customToken`, và không bao giờ ghi "đã xác minh" cho một email khác với email đã xác minh ở Firebase.
- [ ] **AC-T185-8** — IF `customToken` cấp trước lần đặt lại mật khẩu gần nhất, THEN THE SYSTEM SHALL trả `401 AUTH_SESSION_REVOKED` cho phiên mở bằng token đó.
- [ ] **AC-T185-9** — THE SYSTEM SHALL không ghi `customToken`, ID token, email vào nhật ký.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ContactEmailIT` | `PUT` email mới | `200`, `customToken = mock-custom-token`, `verificationEmailSent = true`; thư gửi bằng `customToken`, không bằng token của request |
| TC-02 | Tích hợp `ContactEmailIT` | `PUT` lại cùng email, khác hoa thường | `200`, có `customToken`, khoá `verificationEmailSent` có mặt và `null`; không thêm thư, không đổi email ở Firebase |
| TC-03 | Tích hợp `ContactEmailIT` | `DELETE` khi có email; `DELETE` khi không có | Cả hai `200`, có `customToken`, `verificationEmailSent = null`, `account.contactEmail = null` |
| TC-04 | Tích hợp `ContactEmailIT` | Đổi `customToken` lỗi; gửi thư lỗi; vượt hạn mức; `contact-mail-down@example.com` | Bốn ca đều `200`, `verificationEmailSent = false`, email đã lưu |
| TC-05 | Tích hợp `ContactEmailIT` | CSDL báo trùng sau khi Firebase đã đổi (trigger thử); lỗi CSDL khác | Cả hai `503`; Firebase về email cũ, đúng trạng thái xác minh cũ |
| TC-06 | Tích hợp `ContactEmailIT` | Firebase đã đổi nhưng báo quá hạn | `503`; Firebase về email cũ; gọi lại `PUT` cùng email thì `200` |
| TC-07 | Tích hợp `ContactEmailIT` | Như TC-05 và đổi về cũng lỗi; rồi `PUT` email đang có, hoặc `DELETE` khi chưa có | `200`, có `customToken`; email ở Firebase khớp CSDL |
| TC-08 | Tích hợp `ContactEmailIT` | Firebase lệch email và báo đã xác minh; gọi §2.15 | `503 ACCOUNT_EMAIL_SEND_FAILED`, không gửi thư, `contactEmailVerification` vẫn `unverified` |
| TC-09 | Tích hợp `ContactEmailIT` | Cấp `customToken` lỗi sau khi lưu; gọi lại cùng email | `503`; lần hai `200` có `customToken`, tổng cộng không có thư nào từ lần hai |
| TC-10 | Tích hợp `ContactEmailIT` | Đọc nhật ký của TC-01, TC-04, TC-05 | Không có `customToken`, ID token, email |
| TC-11 | Tích hợp `PhoneAccountIT` | Đặt lại mật khẩu; phiên có `ct_iat` trước mốc, đúng mốc, không có `ct_iat` | `401 AUTH_SESSION_REVOKED`; `200`; `200` |
| TC-12 | Unit `FirebaseContactVerificationSenderTest` | Máy chủ HTTP giả: thành công; lỗi `400`, `500` ở từng lời gọi; quá hạn | Đúng đường dẫn, body, header ngôn ngữ, `sendOobCode` nhận `idToken` vừa đổi; lỗi không chứa token, khoá; dừng trong hạn §6.2 |
| TC-13 | Unit `FirebaseIdentityProviderMappingTest` | Token `custom` có `ct_iat`; không có; sai kiểu | Đọc đúng; `null`; `null` |

### Test cũ phải đổi giá trị mong đợi
Contract đổi nên năm test của `ContactEmailIT` (TASK-045) phải đổi. **Bình đồng ý ngày 30/12/2026** cho sửa đúng năm test dưới đây, đúng như cột "Đổi thành" (hard rule #3):

| Test | Đang mong đợi | Đổi thành |
|---|---|---|
| `tc01_put_phoneAccount_savesUnverified_changesIdpEmail_sendsVerification` | Field ở `$.data.*`; thư gửi bằng token của request | `$.data.account.*`; thư gửi bằng `customToken` |
| `tc02_put_sameEmailDifferentCase_noIdpCall_noMail` | `$.data.contactEmail` | `$.data.account.contactEmail` |
| `tc03_put_otherEmail_unverifiedAgain_sendsAgain` | Ở phản hồi `PUT`: `$.data.contactEmail`, `$.data.contactEmailVerification` | `$.data.account.*` |
| `tc08_put_mailFailsOrRateLimited_emailKept` | `503 ACCOUNT_EMAIL_SEND_FAILED`; `429 COMMON_RATE_LIMITED` | Cả hai `200`, `verificationEmailSent = false`; phần `GET /me` giữ nguyên |
| `tc09_delete_restoresInternalEmail` | `$.data.contactEmail` và ba field khác | `$.data.account.*` |

Các test còn lại của `ContactEmailIT` và mọi test của `PhoneAccountIT` giữ nguyên giá trị mong đợi. Có test khác đỏ thì dừng và hỏi.

- **Nơi chạy:** toàn bộ test trên máy ảo. Không dùng Docker trên máy Bình.
- **Thử trên staging với Firebase thật, trước khi báo app:** mở phiên bằng `customToken` rồi làm mới phiên; **`ct_iat` còn trong ID token sau khi làm mới** (A1); thư tới hộp thư thật; phiên của app sau khi bấm liên kết xác minh (chưa biết, cần thử); hai máy cùng tài khoản; dùng `customToken` sau khi đặt lại mật khẩu.

**Map TEST_PLAN:** chưa có kịch bản riêng ở Backend; app dùng SP-45.

## 11. Giả định & Câu hỏi mở
- **Q1 (CR-021) — Lỗi sau khi Firebase đã đổi email. Đã chốt: Bình, 30/12/2026.** Luôn trả `503`; `409` chỉ dùng khi Firebase chưa đổi gì.
- **Q2 (CR-021) — `customToken` cũ sau khi đặt lại mật khẩu. Đã chốt: Bình, 30/12/2026.** Chọn cách (a): token cấp trước lần đặt lại hết tác dụng, chặn bằng `ct_iat` (§6.4).
- **A1 — `ct_iat` còn sau khi làm mới phiên** là suy từ cách Firebase cấp token, chưa thử. Nếu mất thì cách (a) không chặn được phiên đã làm mới; khi đó dừng và báo Bình.
- **A2 — ID token đổi từ `customToken` vẫn có `phone_number`.** Đăng nhập §2.12 đang chạy bằng đúng đường này trên staging, và đổi email không gỡ số khỏi người dùng Firebase.
- **A3 — Người dùng Firebase trống sau khi xoá tài khoản.** `customToken` còn hạn 1 giờ, nên dùng nó sau khi tài khoản đã xoá có thể tạo lại `uid` không có email, số điện thoại. Backend vẫn từ chối vì `deletion_log` có dấu băm. Khe này đã có từ §2.12; không sửa ở phiếu này.
- **A4 — Người cầm ID token còn hạn** vẫn đổi được nó thành phiên lâu dài qua §2.14 trước khi mật khẩu được đặt lại. CR-021 chấp nhận; chặn hẳn phải bắt nhập lại mật khẩu.
- **A5 — Triển khai.** Chưa có bản app nào gọi §2.14, nên không cần chạy song song hai hình dạng.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/account/application/ContactEmailService.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/PhoneAccountService.java` — sửa (thời điểm cấp `customToken`)
- `src/main/java/com/aitravelplanner/account/application/AccountSessionGuard.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/ContactEmailController.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/dto/ContactEmailChangeResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/VerifiedIdentity.java` — sửa (`ct_iat`)
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityConfig.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseAccountEmailSender.java` — sửa (nhận giới hạn chờ)
- `src/main/java/com/aitravelplanner/integrations/identity/ContactVerificationSender.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseContactVerificationSender.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/MockContactVerificationSender.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/ContactEmailIT.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/PhoneAccountIT.java` — sửa (chỉ thêm ca)
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseContactVerificationSenderTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — sửa (thêm ca)
- `postman/travel-backend.postman_collection.json` — sửa (mô tả, kiểm ba khoá)
- `docs/progress/journal/2026-12-30-task-185-email-lien-he-giu-phien.md` — tạo mới (ngày theo lúc làm)
