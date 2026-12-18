# TASK-067: Tên hiển thị của tài khoản
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-066 (file: `AccountService`, `VerifiedIdentity`, `MockIdentityProvider`, `TestData`, `account-api.md` v1.1 — đã merge 19/12/2026) · TASK-044 (file: đăng ký số điện thoại — đã merge) · TASK-046 (file, data: hồ sơ cộng đồng — đã merge) · `account-api.md` v1.2, `community-api.md` v0.1.3 (contract: cùng PR spec này, CASC-E-028)
**Parallel**: no — đụng `AccountService`, `PhoneAccountService`, `VerifiedIdentity`, `AuthenticatedIdentity`, `MockIdentityProvider`, `FirebaseIdentityProvider`, `TestData` (TASK-066, đã merge) và `CommunityProfileService`, `CommunityAccess`, `CommunityProfileRepository` (TASK-046 → 065, đã merge); mọi task đụng chung file đều đã merge nên không đụng độ thực tế; không chạy song song với task mới nào chạm `account`, `community/application`, `integrations/identity`

> Viết 19/12/2026. Bình chốt 19/12/2026 trong thread backend (trả lời 4 câu): (1) lưu một cột `account.display_name`, cộng đồng đọc ghi qua cột này — "oke đồng ý"; (2) "có hết, tức là màn đăng ký sẽ là tên, mail/sđt, mật khẩu"; (3) mã lỗi "oke cái nào bạn thấy tối ưu là được"; (4) breaking với App: "Cái này bên app bảo tôi thêm mà". Cách lấy tên Google và đổi tên (`PATCH /me`) theo đề xuất trả lời câu hỏi thêm của Bình trong cùng thread; Bình xác nhận ở PR.

## 1. Mục đích & Phạm vi
Tài khoản có tên hiển thị. Màn đăng ký của App gồm tên, email hoặc số điện thoại, mật khẩu. Cộng đồng (CR-007) đã có `community_profile.display_name` riêng; phiếu này đưa tên về một chỗ ở tài khoản để tài khoản và cộng đồng không lệch nhau.

**In-scope:**
- Cột `account.display_name`; chép tên cộng đồng đã có sang.
- `POST /me` (§2.2): tạo mới bằng token email bắt buộc `displayName`; token Google lấy `displayName` hoặc claim `name`.
- `POST /phone-registrations` (§2.11): bắt buộc `displayName`.
- `PATCH /me` (§2.16) đổi tên; `Account.displayName` trong mọi response `Account`.
- Hồ sơ cộng đồng đọc, ghi tên qua module `account`.
- Mock §5: claim `name`, `mock:google-no-name`, tên của tài khoản mẫu.

**Out-of-scope:**
- Ép tài khoản có sẵn đặt tên (giữ `null`; App mời đặt qua `PATCH /me`).
- Đồng bộ tên lại từ Google ở các lần đăng nhập sau.
- Xoá cột `community_profile.display_name` (để migration sau, xem §5b).
- Tên của travel-connect `POST /account/registrations`: backend này không có endpoint đó; App gửi tên ở `POST /me`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-01 · ADR-E06 P1 (đăng ký) · FL-25 (cộng đồng) | Nháp CR tên hiển thị của travel-connect (OQ-28, OQ-29) chỉ tham khảo |
| Contract | `account-api.md` v1.2 §1, §2.2, §2.11, §2.16, §3.1, §5 · `community-api.md` v0.1.3 §2.1, §3.1 | CASC-E-028, consumer afp-app, breaking |
| Data model | `account`, `community_profile` | V33 |
| Rule | `03-structure.md` luật 4 (cộng đồng gọi service của `account`) · `04-conventions.md` (không log tên) | |

## 3. Yêu cầu chức năng
- **FR-T067-1 — Lưu.** `account.display_name varchar(50)` null được. Chuẩn hoá chung: cắt khoảng trắng hai đầu; hợp lệ khi 1–50 ký tự (đếm theo code point như cộng đồng). Một hàm thuần trong `account/domain`.
- **FR-T067-2 — `POST /me`.** Chỉ kiểm khi tạo mới, sau bước kiểm đồng ý, điều khoản, đã có tài khoản. Token `email_password`: `displayName` hợp lệ bắt buộc. Token `google`: `displayName` có ⇒ phải hợp lệ và dùng; vắng ⇒ claim `name` của token, chuẩn hoá rồi cắt còn 50 ký tự; rỗng hoặc không có ⇒ lỗi. Lỗi ⇒ `422 COMMON_VALIDATION_FAILED`, fieldError `displayName`. Đã có tài khoản ⇒ `200`, bỏ qua `displayName`, không đổi tên.
- **FR-T067-3 — `POST /phone-registrations`.** `displayName` bắt buộc, kiểm cùng lượt với mật khẩu, đồng ý; sai ⇒ thêm fieldError `displayName` (mã `COMMON_VALIDATION_FAILED`) vào `422 ACCOUNT_REGISTRATION_INVALID` có sẵn.
- **FR-T067-4 — `PATCH /me`.** Body `{displayName}`; thiếu, `null`, không phải chuỗi, sai độ dài ⇒ `422 COMMON_VALIDATION_FAILED` fieldError `displayName`. Hợp lệ ⇒ lưu, `200 Account`. Không cần `Idempotency-Key`.
- **FR-T067-5 — `Account.displayName`.** Có trong mọi response `Account` (`GET`, `POST`, `PATCH /me`, §2.11 → §2.14).
- **FR-T067-6 — Không ghi đè.** `GET /me` và các lần đăng nhập Google sau không đổi tên.
- **FR-T067-7 — Cộng đồng.** `Profile.displayName`, `ProfileSummary.displayName` đọc tên của tài khoản qua `AccountService` (theo lô cho danh sách), có cả khi chưa lưu hồ sơ cộng đồng. `PUT /community/me/profile` kiểm `displayName` như cũ rồi ghi tên vào tài khoản trong cùng giao dịch với hồ sơ. Module `community` không đọc, ghi cột `community_profile.display_name` nữa.
- **FR-T067-8 — Mock.** `mock:google-new` có claim `name = "Google New"`; thêm `mock:google-no-name` (Google, không `name`, chưa có tài khoản). Tài khoản mẫu `mock:user-b` tên `Mock User 2` (trước ở hồ sơ cộng đồng mẫu); tài khoản mẫu khác `null`.
- **FR-T067-9 — Log.** Không log tên.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App: màn đăng ký email và số điện thoại có ô tên; đăng nhập Google lần đầu mà `POST /me` trả `422` fieldError `displayName` ⇒ App hỏi tên rồi gọi lại cùng `Idempotency-Key` mới. Màn Hồ sơ đổi tên bằng `PATCH /me`. Tài khoản cũ `displayName = null` ⇒ App mời đặt tên.

## 5. Giao diện tích hợp & Dữ liệu
Trích `account-api.md` v1.2:
- §2.2 body thêm `displayName` (bắt buộc với email, tuỳ chọn với Google); lỗi thêm `422 COMMON_VALIDATION_FAILED`.
- §2.11 body thêm `displayName` bắt buộc; lỗi trong `422 ACCOUNT_REGISTRATION_INVALID`.
- §2.16 `PATCH /api/app/v1/account/me` mới.
- §3.1 `Account.displayName` (string, null được).
- Firebase: claim `name` của ID token (Google điền tên tài khoản Google).

`community-api.md` v0.1.3: `displayName` lấy từ tài khoản; shape không đổi. Không thêm mã lỗi.

## 5b. Data model & Migration
`V33__account_display_name.sql`:
- `ALTER TABLE account ADD COLUMN display_name varchar(50);`
- Chép `community_profile.display_name` không rỗng sang `account.display_name` (cùng `account_id`).
- `COMMENT ON COLUMN community_profile.display_name` ghi đã thôi dùng. Giữ cột thay vì xoá: chạy lại bản cũ của máy chủ (Railway Redeploy) vẫn đọc được bảng; xoá ở migration sau khi bản này ổn định.

## 6. Quy tắc nghiệp vụ & Biên
- Tên chỉ kiểm lúc tạo mới: App gọi lại `POST /me` cho tài khoản đã có (thiếu tên) vẫn `200`.
- Claim `name` dài hơn 50 ký tự ⇒ cắt, không báo lỗi (người dùng không gõ tên đó). `displayName` gửi lên dài quá ⇒ lỗi.
- `PUT /community/me/profile` và `PATCH /me` ghi cùng một cột; gọi chồng nhau thì lần ghi sau thắng.
- Người chưa lưu hồ sơ cộng đồng giờ hiện tên tài khoản ở các danh sách cộng đồng (trước là `null`).
- Xoá tài khoản xoá tên cùng dòng `account`.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | `POST /me`, `PATCH /me`: tên thiếu hoặc sai (fieldError `displayName`) |
| `ACCOUNT_REGISTRATION_INVALID` | 422 | §2.11: tên thiếu hoặc sai, cùng lỗi trường khác |
messageVi, messageEn theo contract §4.1.

## 8. NFR liên quan
- Không thêm thư viện. Danh sách cộng đồng đọc tên một truy vấn mỗi lô.
- Không log tên (PII).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN token email tạo tài khoản bằng `POST /me` không có `displayName` hợp lệ THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED` fieldError `displayName` và không tạo tài khoản.
- [ ] WHEN token Google tạo tài khoản không gửi `displayName` THE SYSTEM SHALL lấy tên từ claim `name`; không có claim THE SYSTEM SHALL trả `422`.
- [ ] WHEN `POST /phone-registrations` thiếu `displayName` THE SYSTEM SHALL trả `422 ACCOUNT_REGISTRATION_INVALID` có fieldError `displayName`.
- [ ] WHEN người dùng gọi `PATCH /me` với tên hợp lệ THE SYSTEM SHALL lưu và trả `Account` có tên mới; hồ sơ cộng đồng thấy cùng tên.
- [ ] WHEN `PUT /community/me/profile` lưu tên THE SYSTEM SHALL ghi vào tên của tài khoản.
- [ ] WHEN token Google gọi `GET /me` hoặc `POST /me` cho tài khoản đã có THE SYSTEM SHALL không đổi tên.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `DisplayNameIT` | `POST /me` `mock:email-new` có `displayName = "  An  "` | `201`, `displayName = "An"` |
| TC-02 | Integration `DisplayNameIT` | `POST /me` `mock:email-new` thiếu `displayName`; `"   "`; 51 ký tự | `422 COMMON_VALIDATION_FAILED`, fieldError `displayName`; không có tài khoản |
| TC-03 | Integration `DisplayNameIT` | `POST /me` `mock:google-new` không `displayName`; có `displayName = "Khác"` | `201`, `"Google New"`; `"Khác"` |
| TC-04 | Integration `DisplayNameIT` | `POST /me` `mock:google-no-name` không `displayName`; rồi có `displayName` | `422`; `201` |
| TC-05 | Integration `DisplayNameIT` | `POST /me` lại cho tài khoản đã có, không `displayName` | `200`, tên giữ nguyên |
| TC-06 | Integration `DisplayNameIT` | `PATCH /me` `mock:user-a` `"Tên mới"`; thiếu; `null`; số; 51 ký tự | `200` `displayName = "Tên mới"`; còn lại `422` fieldError `displayName` |
| TC-07 | Integration `DisplayNameIT` | Sau TC-06, `GET /community/me/profile` `mock:user-a` | `displayName = "Tên mới"` |
| TC-08 | Integration `DisplayNameIT` | `PUT /community/me/profile` `mock:user-b` `displayName = "Bình"`; `GET /me` `mock:user-b` | `Account.displayName = "Bình"` |
| TC-09 | Integration `DisplayNameIT` | `GET /me` `mock:user-b` (tên mẫu) | `displayName = "Mock User 2"`; `mock:user-a` ⇒ `null` |
| TC-10 | Integration `PhoneAccountIT` (thêm ca) | §2.11 `mock:phone-new` thiếu `displayName`; có `"Số Mới"` | `422 ACCOUNT_REGISTRATION_INVALID` fieldError `displayName`; `201`, `account.displayName = "Số Mới"` |
| TC-11 | Unit `DisplayNamesTest` | Chuẩn hoá: `"  a  "`, rỗng, 50/51 ký tự (emoji tính một), claim 60 ký tự | `"a"`; không hợp lệ; hợp lệ / không; cắt còn 50 |
| TC-12 | Unit `FirebaseIdentityProviderMappingTest` | Claim `name = "An"`; không có `name` | `displayName = "An"`; `null` |
| TC-13 | Integration `FlywayMigrationVersionsTest` (sẵn có) + `DisplayNameIT` | V33 chép tên cộng đồng | xanh; tài khoản có `community_profile.display_name` có cùng tên |

Test có sẵn gọi `POST /me` bằng token email, `POST /phone-registrations`: thêm `displayName` vào body (đầu vào theo contract v1.2), không đổi kỳ vọng.

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Google: lấy claim `name` khi App không gửi, không có thì `422` (Bình chốt "có hết" — mọi lối đăng ký đều có tên). Đường khác: để `null` và App hỏi sau. Bình xác nhận ở PR.
2. Đổi tên bằng `PATCH /account/me` (đề xuất trả lời câu hỏi của Bình) thay vì chỉ qua `PUT /community/me/profile` (bắt gửi `username`).
3. §2.11 dùng `ACCOUNT_REGISTRATION_INVALID` có sẵn của endpoint đó (gom mọi lỗi trường), không phải `COMMON_VALIDATION_FAILED`, để App nhận một lỗi cho cả form.
4. Người chưa có hồ sơ cộng đồng hiện tên tài khoản trong cộng đồng (FR-T067-7). Sang xác nhận ở PR.
5. Vượt ngân sách (`/task-review` mục L: 34 file > 24, 9 FR-T > 6). Bình chốt 19/12/2026 giữ một task, nguyên văn: "nhưng vấn đề là luồng code chuẩn nghiệp vụ và không đụng độ là được rồi". Lý do: tách thành phần `account` và phần `community` thì giữa hai lần merge tên nằm ở hai cột, `PATCH /me` đổi tên mà cộng đồng không thấy, trái quyết định một cột; code đã xong, build xanh. Sang xem ở PR.
6. Màn thiết kế `afp-design/app/pages/auth-register.md`, `auth-google-consent.md` chưa có ô tên — việc của Design/App theo CASC-E-028, ngoài phạm vi phiếu này.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V33__account_display_name.sql` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/DisplayNames.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/AccountSnapshot.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountEntity.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/AccountRepository.java` — sửa
- `src/main/java/com/aitravelplanner/account/persistence/MockAccountSeeder.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/AccountService.java` — sửa
- `src/main/java/com/aitravelplanner/account/application/PhoneAccountService.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/AccountController.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/PhoneAccountController.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/dto/CreateAccountRequest.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/dto/PhoneRegistrationRequest.java` — sửa
- `src/main/java/com/aitravelplanner/account/api/dto/UpdateAccountRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/AccountResponse.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/VerifiedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — sửa
- `src/main/java/com/aitravelplanner/common/security/AuthenticatedIdentity.java` — sửa
- `src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java` — sửa
- `src/main/java/com/aitravelplanner/community/application/CommunityAccess.java` — sửa
- `src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java` — sửa
- `src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java` — sửa
- `src/main/java/com/aitravelplanner/community/domain/CommunityProfile.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/DisplayNameIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/domain/DisplayNamesTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — sửa
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/AccountApiTestSupport.java` — sửa (hằng body có `displayName`)
- `src/test/java/com/aitravelplanner/account/api/AccountEmailIT.java` — sửa (body `POST /me` token email thêm `displayName`)
- `src/test/java/com/aitravelplanner/account/api/PhoneAccountIT.java` — sửa (body §2.11 thêm `displayName`, thêm TC-10)
- `src/test/java/com/aitravelplanner/community/CommunityProfileViewIT.java` — sửa (dữ liệu mẫu đặt tên ở tài khoản)
- `postman/travel-backend.postman_collection.json` — thêm `displayName` vào body đăng ký
- `docs/progress/journal/2026-12-19-task-067-display-name.md` — tạo mới
