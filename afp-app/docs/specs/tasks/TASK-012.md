# TASK-012 — Nối backend cho Quên mật khẩu và Xác minh email

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h cho phần Flutter · **Session**: 1 phiên triển khai
**Chain**: none
**Dependencies**: TASK-004 (file) — dùng điểm gắn ở danh sách chuyến và trong app đã có; `account-api.md` v1.2 (contract) — kiểm thử Flutter qua repository giả.
**Parallel**: no — trùng `lib/app/app.dart` và `lib/features/trips/presentation/trips_screen.dart` với TASK-004.
**Trạng thái**: Đã duyệt phạm vi staging · review PASS cho phần Flutter.

> Con trỏ (21/12): phần dòng nhắc RD-11/RD-39 và làm mới trạng thái khi quay lại app (AC-02 phần RD-11/RD-39, AC-03) được làm trên nhánh gốc `app/feat/ui-nen-mock` ở **TASK-018**, vì bản ở `10f6278` dựa trên tài khoản giả đã xoá ở `1b0f150`. AC của phiếu này không đổi; xem TASK-018 §11 Q4, Q6.

## 1. Mục đích & Phạm vi

Sang chốt “ok theo staging lên task thực hiện”. Nghiệm thu Flutter với backend staging tại `1f362a7`, dùng trang hành động Firebase. Hai chênh lệch với RD ở §11 tiếp tục được theo dõi riêng.

Nối hai màn RD-72e/g (Quên mật khẩu) và RD-72 (Kiểm tra hộp thư) với `AuthRepository` ở bản staging. Dùng chung trạng thái tài khoản thật để cập nhật dòng nhắc trên hai màn hiện có RD-11 và RD-39, không dựng thêm màn. Giữ luồng giả và các điểm vào hiện có của `main_dev.dart`. Web WB-01/WB-02, cấu hình Firebase, đổi contract/backend, đổi mật khẩu trong Cài đặt, đăng xuất thường và xoá tài khoản thuộc phạm vi khác. Smoke staging đi qua liên kết thật để xác nhận ranh giới app–web.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` v0.8 FR-TK-03/04, AC-TK-03.1–03.5 và AC-TK-04.1–04.6 theo ranh giới §1, BR-03 |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-02, R-01.3, R-02.1–02.3 · `FEATURE-LIST.md` F-03/F-04 |
| Design | `specs/afp-design/app/pages/rd-72-xac-minh-email-dat-lai-mat-khau.md`; hai export tương ứng trong `exports/screens/`; dòng nhắc theo page spec RD-11/RD-39 và export tương ứng, giữ bố cục hiện có |
| Mục tiêu RD | `docs/rd-spec/api-contracts/account.md` §2.6–2.8 và `web-account.md` §2.1–2.2 (bản nháp) |
| Contract staging | `specs/afp-ecosystem/api-contracts/account-api.md` v1.2 §2.3–2.5, §2.10 và §3.1, registry cùng thư mục, tại commit `1bcd61468220797f6c16614ff236805491b4fabf` |
| Nền Flutter | Journal `2026-12-20-firebase-identity-client.md` Task A/B và `2026-12-20-ket-noi-backend-auth.md`; ghim `cd6f94f644853456ea441529410b071f8d3ff0fb`. Smoke đăng nhập staging thành công theo xác nhận của Sang |
| Kiến trúc | Tái sử dụng DI và auth repository hiện có. Không lấy ADR làm căn cứ phiếu theo master plan |

## 3. Yêu cầu chức năng

1. **FR-T012-1 · Quên mật khẩu.** Trim email, kiểm định dạng và tối đa 254 ký tự trước khi gửi. Gửi qua `requestPasswordReset`. RD-72g dùng cùng câu xác nhận chung cho phản hồi chấp nhận và mã staging `ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE`; không dùng `details.reason` để đổi thông điệp, nút hay đường dẫn. Cho quay về đăng nhập. Lỗi mạng và thư chưa gửi thuộc §7.
2. **FR-T012-2 · Gửi lại xác minh.** RD-72 và nhắc tại RD-11/RD-39 dùng `resendVerificationEmail` cho tài khoản `unverified`. Kết quả 202 báo đã gửi tới email hiện tại. Đăng ký thành công mở RD-72 như nền hiện có và không gọi thêm một lần gửi lại. Phản hồi đăng ký không xác nhận thư đã tới hộp thư, vì vậy dùng nội dung hướng dẫn kiểm tra hộp thư.
3. **FR-T012-3 · Trạng thái tài khoản.** Dùng Account từ đăng nhập/đăng ký thật và đồng bộ qua `fetchAccount`. Khi app có phiên thật quay lại foreground, làm mới ID token qua seam hiện có rồi đọc tài khoản. Cập nhật đồng thời RD-11/RD-39; tài khoản chưa xác minh vẫn dùng app. Có thể tiếp tục từ RD-72 khi chưa xác minh. Phiên hết hiệu lực dùng nhánh đăng nhập lại hiện có.
4. **FR-T012-4 · Ranh giới với trình duyệt.** Staging mở liên kết bằng trang hành động Firebase từ thư. Bản thật không mở màn token giả, nhận action code hay tự đặt mật khẩu từ Flutter. Cấu hình/hành vi trang web được kiểm chứng riêng theo §10–11.

## 4. Giao diện & Trạng thái

| Trạng thái | Quên mật khẩu | Xác minh |
|---|---|---|
| Ban đầu/rỗng | Ô email, báo tại ô khi gửi giá trị rỗng hoặc sai dạng | RD-72 hiển thị email hiện tại; khi chưa có Account hoặc trạng thái chưa rõ thì chưa hiện nhắc hoặc nút gửi lại |
| Đang gửi/đồng bộ | Giữ email, hiện tiến trình và khoá gửi lặp | Giữ trạng thái đã biết của phiên hiện tại khi đồng bộ, khoá gửi lặp trên các điểm vào |
| Kết quả | RD-72g dùng một câu chung theo RD-72 | Gửi lại thành công báo tới email hiện tại; chỉ hiện nhắc với `unverified`, bỏ nhắc khi đã đồng bộ `verified` hoặc `not_required` |
| Lỗi/mất mạng | Giữ email, báo lỗi tiếng Việt, có thử lại theo §7 | Giữ trạng thái đã biết và đường tiếp tục; có thử lại. Không báo đã gửi nếu thao tác gửi lại lỗi |

## 5. Giao diện tích hợp & Dữ liệu

Prefix `/api/app/v1/account`. Dùng envelope chuẩn `{ "success": true, "data": ... }` và DTO/repository hiện có.

| Endpoint | Request | Response dùng trong task |
|---|---|---|
| `GET /me` | Bearer, không body | 200 Account, dùng `id` UUIDv7, `email` string nullable, `emailVerification` enum `verified / unverified / not_required`, `signInMethods` mảng enum đã khai báo trong contract |
| `POST /me/email-verification` | Bearer, `Idempotency-Key` bắt buộc, body rỗng | 202 `sentAt` ISO UTC, bắt buộc |
| `POST /password-reset-requests` | Public, `Idempotency-Key` bắt buộc, `email` string bắt buộc, ≤254 ký tự | 202 `accepted: true`; đọc mã lỗi theo §7 khi làm việc với staging v1.2 |

## 5b. Data model & Migration

Không sửa schema hoặc thêm lưu cục bộ. Trạng thái thật gắn với phiên hiện tại và lấy từ backend. Không dùng giá trị giả trong LaunchStore để suy ra xác minh thật.

## 6. Quy tắc nghiệp vụ & Biên

- Dùng một key cho mỗi thao tác đang chờ. Thử lại một lần gửi có kết quả chưa rõ dùng lại key, yêu cầu mới sau khi hoàn tất dùng key mới. Đổi email tạo thao tác mới. Khoá bấm lặp và hợp nhất các lần làm mới trạng thái đang chạy.
- `GET /me` đồng bộ xác minh từ claim token. Thêm tuỳ chọn làm mới token trên fetchAccount, gọi IdentityClient trong repository, tránh đưa Firebase SDK vào UI. Buộc làm mới token trước khi đọc lại sau khi quay về app hoặc khi resend báo đã xác minh. Xử lý retry 401 hữu hạn qua repository; không coi trả 409 là bằng chứng đã cập nhật UI trước khi đọc lại.
- Bỏ kết quả đến sau khi widget dispose hoặc phiên/Account đã đổi. Không giữ thông tin tài khoản trước đó sau khi thoát phiên. Tài khoản Google-only và trạng thái không rõ không có nút gửi lại.
- Luồng quên mật khẩu chạy khi chưa đăng nhập. Bản live không đi qua nhánh Google giả từ màn Quên mật khẩu.

## 7. Xử lý lỗi

| Mã staging | HTTP | Phản hồi trên app |
|---|---|---|
| `ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` | 409 | Cùng RD-72g với 202, không hiện lý do |
| `ACCOUNT_EMAIL_INVALID` | 422 | Báo “Email không hợp lệ” tại ô email |
| `ACCOUNT_EMAIL_ALREADY_VERIFIED`, `ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED` | 409 | Làm mới trạng thái; bỏ nhắc khi Account xác nhận không cần gửi |
| `ACCOUNT_EMAIL_SEND_FAILED`, `COMMON_SERVICE_UNAVAILABLE` | 503 | Câu tiếng Việt chung theo thao tác, có thử lại. Khác biệt quan sát được ở API thuộc §11 |
| `COMMON_RATE_LIMITED` | 429 | Báo thử lại sau, theo `Retry-After` khi lớp mạng cung cấp |
| `AUTH_TOKEN_EXPIRED`, `AUTH_SESSION_REVOKED` | 401 | Repository làm mới tối đa một lần khi token hết hạn; nếu phiên không còn hợp lệ thì yêu cầu đăng nhập lại |
| `ACCOUNT_NOT_REGISTERED` | 403 | Không coi là chưa xác minh; xử lý qua luồng tài khoản của nền đang có |
| Mất mạng / lỗi khác | — | Thông báo tiếng Việt chung, giữ dữ liệu nhập, không phơi body hoặc lý do từ backend |

Dùng chuỗi tiếng Việt của app. Khi cần trả về thông báo chung, không dùng nội dung lỗi tùy nhánh từ backend.

## 8. NFR liên quan

Áp dụng BR-03 cho UI và theo dõi lệch API ở §11. Không log email, mật khẩu, ID token, action code hoặc liên kết. Vùng chạm tối thiểu 48 dp, kiểm tra cỡ chữ 130%, có nhãn cho trình đọc màn hình. Không thêm package.

## 9. Acceptance Criteria (EARS)

- **AC-01.** WHEN người dùng gửi email hợp lệ và API trả 202 hoặc mã 409 không đủ điều kiện của staging, THE SYSTEM SHALL đưa tới cùng RD-72g với cùng chữ và nút. WHEN email sai định dạng, THE SYSTEM SHALL báo tại ô và không gọi mạng.
- **AC-02.** WHEN Account là `unverified`, THE SYSTEM SHALL hiện nút gửi lại ở RD-72 và dòng nhắc ở RD-11/RD-39. WHEN gửi lại thành công, THE SYSTEM SHALL báo đã gửi thư tới email hiện tại và giữ trạng thái chưa xác minh tới lúc đọc lại.
- **AC-03.** WHEN app quay lại từ trình duyệt với phiên còn hiệu lực hoặc resend báo đã xác minh, THE SYSTEM SHALL làm mới token rồi đọc Account và cập nhật mọi dòng nhắc theo kết quả.
- **AC-04.** WHEN bấm gửi lặp trong lúc chờ hoặc kết quả về sau khi đóng màn/đổi phiên, THE SYSTEM SHALL tránh gọi trùng và tránh cập nhật UI của màn/phiên cũ.
- **AC-05.** WHEN chạy bằng `main_dev.dart`, THE SYSTEM SHALL dùng luồng giả hiện có mà không phụ thuộc staging.

## 10. Test Cases

| Case | Kiểm thử |
|---|---|
| TC-01 · AC-01 | Widget/repository giả: 202 và mỗi biến thể 409 cho UI giống nhau; sai dạng/254 ký tự biên; 422, 429, 503, mất mạng; nhập lại email, không lộ lý do từ response |
| TC-02 · AC-02/04 | Widget: RD-72 mở sau đăng ký không phát thêm thư; gửi lại tại từng điểm vào; xác nhận 202, double-tap, retry cùng key, thao tác mới đổi key |
| TC-03 · AC-03/04 | Widget/integration: token cũ còn hạn, simulated resume và 409 đã xác minh; kiểm thứ tự refresh → GET; `verified/not_required` bỏ nhắc, lỗi giữ trạng thái phiên hiện tại, session revoked/đổi tài khoản và async trả muộn |
| TC-04 · AC-05 | Chạy lại regression `rd72_auth_test.dart`, auth live và Cài đặt. Chạy `flutter analyze`, toàn bộ `flutter test`, build APK, kiểm ảnh thiết bị theo rule 08 |
| TC-05 · E2E | Android staging với tài khoản thử: đăng ký → thư xác minh → mở web → quay lại app → mất nhắc; gửi lại khi chưa xác minh; reset → mở thư → đặt mật khẩu → đăng nhập bằng mật khẩu mới. Ghi riêng kết quả liên kết dùng lại/hết hạn và phiên cũ trên thiết bị thứ hai. Đính kèm bằng chứng đã che dữ liệu cá nhân. |

Map smoke SP-01 cho xác minh. Reset có smoke riêng TC-05. Khi triển khai theo thứ tự test đỏ → code → test xanh.

## 11. Giả định & Câu hỏi mở

- **B1 · Theo dõi contract reset sau staging.** RD §2.8 yêu cầu HTTP 202 chung và xử lý lỗi gửi ở backend. Staging v1.2 trả 409 theo điều kiện tài khoản và có thể trả 503 khi gửi thư lỗi. Đồng nhất UI xử lý AC-01 ở tầng app; chênh lệch HTTP và tác dụng phụ vẫn quan sát được qua API. Sang duyệt cách dùng chung RD-72g trên staging. Mục tiêu BR-03 ở tầng API cần CR backend riêng.
- **B2 · Theo dõi trang nhận liên kết sau staging.** RD chỉ định WB-01/WB-02. Staging v1.2 dùng trang hành động Firebase. Sang duyệt trang hành động Firebase cho staging. Các kỳ vọng RD về liên kết cũ sau khi gửi lại, thông báo khi mở lại/hết hạn, tối thiểu 8 ký tự, thời hạn OQ-04 và thu hồi phiên cũ được ghi kết quả thực tế vào TC-05. Phần Flutter đạt khi các bước xác minh, cập nhật trạng thái và đặt lại mật khẩu chạy thành công trên thiết bị. Việc đạt toàn UF-02 theo RD cần đối chiếu riêng. Xác nhận staging có cấu hình gửi thư Firebase bằng thử nghiệm với tài khoản thử.
- **B3 · Đã gỡ.** Nền auth thật đã có trong commit app `cd6f94f644853456ea441529410b071f8d3ff0fb`. Sang xác nhận smoke đăng nhập staging thành công.
- Theo rule 09, B1/B2 là nội dung chuyển `afp-ecosystem/progress/ESCALATION.md` qua worktree spec khi mở CR. Chưa coi là quyết định đổi contract.

## 12. Files to Create/Modify

- lib/app/app.dart — sửa
- lib/features/auth/presentation/auth_screen.dart — sửa
- lib/features/auth/presentation/forgot_password_screen.dart — sửa
- lib/features/auth/presentation/verify_email_screen.dart — sửa
- lib/features/auth/domain/auth_repository.dart — sửa
- lib/features/auth/data/remote_auth_repository.dart — sửa
- lib/features/auth/data/fake_auth_repository.dart — sửa
- lib/features/profile/presentation/settings_screen.dart — sửa
- lib/features/trips/presentation/trips_screen.dart — sửa
- lib/core/l10n/strings.dart — sửa nếu thiếu chuỗi hiện có
- test/features/auth/auth_screen_live_test.dart — sửa
- test/features/auth/remote_auth_repository_test.dart — sửa
- test/features/auth/email_recovery_live_test.dart — tạo mới
- test/settings_screen_test.dart — sửa
- docs/progress/journal/2026-12-20-task-012-email-recovery.md — bổ sung kết quả triển khai và kiểm thử


### Bằng chứng task-review

- Kiểm phạm vi Flutter có hai màn, bốn yêu cầu chức năng, ba endpoint và 15 đường dẫn. RD-11 và RD-39 chỉ nhận dòng nhắc trong màn hiện có.
- Kiểm trùng file bằng task-collision.sh trên worktree spec. Kết quả gồm lib/features/trips/presentation/trips_screen.dart và lib/app/app.dart, đều trùng TASK-004.
- Verdict PASS cho phạm vi Flutter staging đã duyệt. Ba endpoint và các mã lỗi dùng trong phiếu khớp account-api v1.2. Phần nền đã có tại commit app ghim ở §2. TASK-004 trùng file nên thực hiện tuần tự. B1/B2 là các mục theo dõi khi nghiệm thu đầy đủ theo RD.
