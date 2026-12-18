# TASK-066: Vá gộp Google vào tài khoản email chưa xác minh
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-003 (file: `GET /me` đồng bộ phương thức đăng nhập — đã merge) · TASK-044 (file: `IdentityProvider` thao tác Admin SDK, `AccountSessionGuard` — đã merge) · `account-api.md` v1.1 (contract: cùng PR spec này, CASC-E-027)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-066` báo đụng `AccountService`, `AccountEntity`, `AccountSessionStore`, `AccountSessionGuard`, `IdentityProvider` (cả bản Firebase, mock), `VerifiedIdentity`, `AuthenticatedIdentity`, `TestData`, `FirebaseIdentityProviderMappingTest` với TASK-034, 044, 045, 047 (đã merge, không chặn) và TASK-067 (viết 19/12/2026, xếp lên nhánh của phiếu này, merge sau); không chạy song song với task mới nào chạm `account`, `integrations/identity`

> Viết 18/12/2026. Bình chốt hướng xử lý 18/12/2026 trong thread backend: "oke vậy làm theo hướng bạn đề xuất đi". Sửa AC-F04.5 (PRD-GD1), `account-api.md` v1.1, ADR-E06 mục "Sửa 18/12/2026".

## 1. Mục đích & Phạm vi
Chặn chiếm tài khoản trước (account pre-hijacking). Đăng ký, đăng nhập email và Google do App gọi thẳng Firebase (`account-api.md` §1). Thử trên Firebase thật 18/12/2026: tạo người dùng email + mật khẩu chưa xác minh, sau đó đăng nhập Google cùng Gmail ⇒ cùng `uid`, nhà cung cấp `[google.com, password]`, `emailVerified = true`, và **mật khẩu cũ vẫn đăng nhập được**. Người đăng ký trước bằng email của người khác giữ được quyền vào tài khoản sau khi chủ thật đăng nhập Google.

Cách xử lý: khi token Google vào tài khoản email chưa xác minh, Backend gỡ mật khẩu ở Firebase và vô hiệu mọi phiên mật khẩu mở trước đó. Chủ thật vẫn vào bằng Google, không bị đăng xuất; muốn dùng mật khẩu thì đặt lại qua "Quên mật khẩu".

**In-scope:**
- `GET /me` (§2.3): gộp Google vào tài khoản `unverified` có `email_password` ⇒ gỡ mật khẩu ở Firebase, bỏ `email_password`, đặt mốc thu hồi phiên mật khẩu, rồi đánh dấu `verified` như cũ.
- `POST /me` (§2.2) bằng token Google: danh tính Firebase còn mật khẩu (chưa có tài khoản ATP lúc gộp) ⇒ gỡ mật khẩu, đặt mốc.
- Kiểm phiên: token `password` có `auth_time` không sau mốc ⇒ `401 AUTH_SESSION_REVOKED`.
- `IdentityProvider` thêm gỡ mật khẩu có báo lỗi; `VerifiedIdentity` thêm `authTime`; mock §5.
- Migration cột mốc.

**Out-of-scope:**
- Tài khoản email đã xác minh: giữ cả hai cách đăng nhập như AC-F04.5 cũ.
- Tài khoản số điện thoại (chỉ nhận token `phone`/`custom`, TASK-044 FR-T044-3).
- Màn App báo "mật khẩu đã bị gỡ" (App chỉ thấy `signInMethods` thiếu `email_password`).
- Khoá đăng nhập sau nhiều lần sai: Firebase tự áp (CQ-AC-01 đóng), không đổi code.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-04 · AC-F04.5 (sửa 18/12/2026) | PRD-GD1 |
| PRD hệ | FR-BE-03 · AC-BE-03.6 | `afp-backend/docs/specs/PRD.md` |
| ADR | ADR-E06 mục "Sửa 18/12/2026" | |
| Contract | `account-api.md` v1.1 §1, §2.2, §2.3, §5, §7 (CQ-AC-01 đóng) | CASC-E-027, consumer afp-app |
| Data model | `account` | V32 |
| Rule | `03-structure.md` luật 1, 4 · `04-conventions.md` (không log email, token, uid) | |

## 3. Yêu cầu chức năng
- **FR-T066-1 — Gộp ở `GET /me`.** Trong giao dịch của `getAndSync`, **trước** khi đánh dấu `verified`: token `google`, tài khoản `email_verification = unverified`, `sign_in_methods` có `email_password` ⇒ gọi gỡ mật khẩu ở IdP; bỏ `email_password` khỏi `sign_in_methods`; đặt `email_sign_in_valid_after` = thời điểm hiện tại (cắt tới giây); rồi đánh dấu `verified`, thêm `google` như cũ. IdP lỗi ⇒ rollback, `503 COMMON_SERVICE_UNAVAILABLE`; lần `GET /me` sau thử lại. Đã gỡ ở IdP mà commit lỗi ⇒ lần sau gọi gỡ lại (gọi lại an toàn) và ghi CSDL.
- **FR-T066-2 — Gộp ở `POST /me`.** Token `google`, chưa có tài khoản ATP: trước khi chèn, hỏi IdP gỡ mật khẩu nếu danh tính đang có. Có gỡ ⇒ tài khoản mới có `email_sign_in_valid_after` = lúc tạo. IdP lỗi ⇒ `503 COMMON_SERVICE_UNAVAILABLE`, không tạo tài khoản. Danh tính không có mật khẩu ⇒ không đổi gì so với trước.
- **FR-T066-3 — Thu hồi phiên mật khẩu.** Kiểm phiên mỗi request: token `password` (`email_password`) có `auth_time`, tài khoản có `email_sign_in_valid_after`, `auth_time` ≤ mốc ⇒ `401 AUTH_SESSION_REVOKED`. Dùng `auth_time` (lúc đăng nhập), không dùng `iat`: token làm mới từ refresh token cũ có `iat` mới nhưng giữ `auth_time`. Token Google, `custom`, `phone` không bị ảnh hưởng. Đặt lại mật khẩu rồi đăng nhập lại ⇒ `auth_time` mới, qua; `GET /me` thêm lại `email_password` chỉ khi `auth_time` sau mốc (request mang phiên cũ lọt kiểm phiên ngay trước khi gộp commit không thêm lại).
- **FR-T066-4 — Gỡ mật khẩu ở IdP.** `IdentityProvider.unlinkPassword(subject)` trả `true` khi danh tính có mật khẩu và đã gỡ, `false` khi không có (hoặc danh tính không còn); lỗi ⇒ `IdentityUnavailableException` (khác `detachPassword` chỉ log). Bản Firebase: `getUser` xem `providerData` có `password` ⇒ `updateUser` `setProvidersToUnlink(["password"])`. `VerifiedIdentity.authTime` đọc claim `auth_time` (giây), thiếu ⇒ `null`.
- **FR-T066-5 — Mock (§5).** `mock:user-unverified-google`: token Google của danh tính `mock:user-unverified` (`email_verified = true`). Token email, Google của §5 (`mock:user-a`, `mock:user-unverified`, `mock:user-unverified-google`…) nhận hậu tố `@<epoch giây>` đặt `auth_time`; không hậu tố ⇒ không có `auth_time`. Token số điện thoại giữ hậu tố `iat` của TASK-044. Mock giữ tập danh tính có mật khẩu (mọi danh tính email của §5); test đặt được lỗi cho lần gỡ kế tiếp, gắn mật khẩu cho danh tính Google.
- **FR-T066-6 — Log.** Ghi một dòng khi gỡ, chỉ `account.id`; không email, token, `uid`.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App: sau đăng nhập Google, `GET /me` trả `signInMethods = ["google"]`, `emailVerification = verified`. Ai còn phiên mật khẩu cũ nhận `401 AUTH_SESSION_REVOKED` ⇒ App đưa về màn đăng nhập như đăng xuất. `503` ⇒ App thử lại `GET /me`.

## 5. Giao diện tích hợp & Dữ liệu
Trích `account-api.md` v1.1:
- §2.3 `GET /me` ⇒ `200 Account` (shape không đổi); lỗi thêm `503 COMMON_SERVICE_UNAVAILABLE` khi gộp mà IdP lỗi.
- §2.2 `POST /me` bằng token Google ⇒ như cũ; thêm `503 COMMON_SERVICE_UNAVAILABLE` khi gỡ mật khẩu lỗi.
- Mọi endpoint cần đăng nhập: token `password` mở trước mốc ⇒ `401 AUTH_SESSION_REVOKED` (mã có sẵn §4.1).
- Firebase Admin SDK: `getUser` (`getProviderData`), `updateUser` `setProvidersToUnlink`. Claim `auth_time` của ID token.

Không thêm field, endpoint, mã lỗi.

## 5b. Data model & Migration
`V32__email_sign_in_valid_after.sql` (module `account`):
- `account.email_sign_in_valid_after timestamptz` null được. Additive, không backfill. Tên cột không chứa "pass" vì `CreateAccountIT` (AC-BE-03.7) chặn mọi cột `account` có chữ đó.
- Khác `sessions_valid_after` (V2, đặt lại mật khẩu tài khoản số): cột đó thu hồi mọi token theo `iat`; cột mới chỉ thu hồi token `password` theo `auth_time`.

## 6. Quy tắc nghiệp vụ & Biên
- Điều kiện gộp đọc từ CSDL (`unverified` + `email_password`), không từ kết quả gỡ: lần thử lại sau commit lỗi vẫn ghi được CSDL dù Firebase đã gỡ.
- Không thu hồi refresh token ở Firebase: `revokeRefreshTokens` đăng xuất cả phiên Google của chủ thật.
- Mốc ≤ (không phải <): đăng nhập mật khẩu trong cùng giây với lúc gỡ cũng bị chặn; đăng nhập mật khẩu hợp lệ sau đó cần đặt lại mật khẩu nên luôn ở giây sau.
- Token `password` thiếu `auth_time` (chỉ có ở mock) ⇒ không áp mốc.
- `POST /me` Google: danh tính mới thuần Google ⇒ `unlinkPassword` trả `false`, chỉ thêm một lần gọi `getUser`.
- Hai `GET /me` Google song song: cả hai gọi gỡ (gọi lại an toàn), cùng ghi một kết quả.
- Hai `POST /me` Google song song: request gỡ được mật khẩu mà thua UNIQUE ⇒ ghi mốc vào tài khoản request kia vừa tạo.
- Gọi Firebase nằm trong giao dịch `GET /me` (giữ một kết nối trong lúc gọi) để IdP lỗi thì rollback; chỉ xảy ra một lần mỗi tài khoản.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `COMMON_SERVICE_UNAVAILABLE` | 503 | IdP lỗi khi gỡ mật khẩu (§2.2, §2.3) |
| `AUTH_SESSION_REVOKED` | 401 | Token `password` mở trước mốc |
messageVi, messageEn theo contract §4.1.

## 8. NFR liên quan
- Không thêm thư viện. Gọi Firebase như TASK-044 (không tự thử lại; người dùng gọi lại `GET /me`).
- Kiểm phiên vẫn một truy vấn mỗi request (thêm một cột vào truy vấn có sẵn).
- Không log email, token, `uid` (`04-conventions.md`, NFR-ATP-03).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN token Google gọi `GET /me` của tài khoản email chưa xác minh có `email_password` THE SYSTEM SHALL gỡ mật khẩu ở IdP, trả `signInMethods = ["google"]`, `emailVerification = verified` và lưu mốc thu hồi phiên mật khẩu.
- [ ] WHEN token `password` có `auth_time` không sau mốc gọi bất kỳ endpoint cần đăng nhập THE SYSTEM SHALL trả `401 AUTH_SESSION_REVOKED`.
- [ ] WHEN token `password` có `auth_time` sau mốc THE SYSTEM SHALL nhận như thường.
- [ ] WHEN token Google gọi `GET /me` của tài khoản email đã xác minh THE SYSTEM SHALL không gỡ mật khẩu và giữ cả `email_password`, `google`.
- [ ] WHEN IdP lỗi lúc gỡ mật khẩu THE SYSTEM SHALL trả `503 COMMON_SERVICE_UNAVAILABLE` và không đổi tài khoản.
- [ ] WHEN token Google tạo tài khoản (`POST /me`) cho danh tính còn mật khẩu THE SYSTEM SHALL gỡ mật khẩu và đặt mốc.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `GoogleMergeUnverifiedIT` | `GET /me` bằng `mock:user-unverified-google` | `200`; `signInMethods = ["google"]`, `emailVerification = verified`; mock ghi gỡ mật khẩu `mock-user-unverified`; cột mốc khác `null` |
| TC-02 | Integration `GoogleMergeUnverifiedIT` | Sau TC-01, `GET /me` bằng `mock:user-unverified@<mốc − 60>` và `@<mốc>` | `401 AUTH_SESSION_REVOKED` cả hai |
| TC-03 | Integration `GoogleMergeUnverifiedIT` | Sau TC-01, `GET /me` bằng `mock:user-unverified@<mốc + 60>` | `200`; `signInMethods` có cả `google`, `email_password` |
| TC-04 | Integration `GoogleMergeUnverifiedIT` | Sau TC-01, `GET /me` lại bằng `mock:user-unverified-google` và `mock:user-unverified-google@<mốc − 60>` | `200` cả hai; không gỡ thêm lần nào |
| TC-05 | Integration `GoogleMergeUnverifiedIT` | Tài khoản `mock-user-unverified` đặt `verified`, `GET /me` bằng `mock:user-unverified-google` | `200`; không gỡ; `signInMethods` có `email_password`, `google`; mốc `null` |
| TC-06 | Integration `GoogleMergeUnverifiedIT` | Mock đặt lỗi lần gỡ kế tiếp; `GET /me` bằng `mock:user-unverified-google` | `503 COMMON_SERVICE_UNAVAILABLE`; cột `email_verification`, `sign_in_methods`, mốc không đổi; gọi lại ⇒ `200` như TC-01 |
| TC-07 | Integration `GoogleMergeUnverifiedIT` | Mock gắn mật khẩu cho `mock-google-new`; `POST /me` bằng `mock:google-new` | `201`; mock ghi gỡ; mốc khác `null`; `signInMethods = ["google"]` |
| TC-08 | Integration `GoogleMergeUnverifiedIT` | `POST /me` bằng `mock:google-new` (không mật khẩu) | `201`; không gỡ; mốc `null` |
| TC-09 | Integration `GoogleMergeUnverifiedIT` | Mốc đặt trên `mock-user-a`; `GET /me` bằng `mock:user-a` (không `auth_time`) | `200` |
| TC-10 | Unit `FirebaseIdentityProviderMappingTest` | Claim `auth_time` = 1 800 000 000; thiếu `auth_time` | `authTime` đúng giây; `null` |
| TC-11 | Integration `FlywayMigrationVersionsTest` (sẵn có) | V32 trên CSDL có V31 | xanh |
| TC-12 | Integration `GoogleMergeUnverifiedIT` | Tài khoản đã gộp (chỉ `google`, có mốc); `GET /me` bằng `mock:user-unverified` (không `auth_time`, giả lập phiên cũ lọt kiểm phiên) | `200`; `signInMethods` vẫn chỉ `google` |
| TC-13 | Unit `FirebaseIdentityProviderMappingTest` | `providerData` `null`, rỗng, chỉ `google.com`, có `password` | chỉ ca có `password` là `true` |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Kết quả thử Firebase 18/12/2026 (Bình thử bằng trang `firebase-test`): gộp giữ `password`. Giả định hành vi này không đổi theo cấu hình "One account per email address" đang bật.
2. Giả định: Admin SDK `updateUser` gỡ `password` không thu hồi refresh token; phiên mật khẩu cũ còn làm mới được nên phải chặn ở Backend (FR-T066-3).
3. FR-T066-2 (gỡ ở `POST /me`) thêm so với đề xuất ban đầu (chỉ `GET /me`): kẻ đăng ký trước có thể không gọi `POST /me`, khi đó tài khoản ATP tạo bằng token Google và mật khẩu cũ vẫn còn ở Firebase. Không phân biệt được danh tính đã xác minh email trước khi gộp, nên mọi danh tính Google tạo tài khoản mà còn mật khẩu đều bị gỡ. Sang xác nhận ở PR.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V32__email_sign_in_valid_after.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/VerifiedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/AuthenticatedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountService.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountSessionGuard.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountSessionStore.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountEntity.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/GoogleMergeUnverifiedIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — sửa
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `docs/progress/journal/2026-12-18-task-066-google-merge-unverified.md` — tạo mới
