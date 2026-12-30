# ADR-E06: Danh tính, đăng nhập Google và email giao dịch

**Status**: Accepted (Sang 23/12/2026, cùng mục "Sửa 23/12/2026") · **Scope**: afp-backend (`account`, `web`, `integrations`) · afp-app (`auth`, `profile`) · `account-api.md` (chưa có) · trang web xác minh email, đặt lại mật khẩu, xoá tài khoản · Data safety
**Người quyết**: Bình (P2) · **Đối trọng**: Nhi (P3) + agent `Backend Architect` · **Chặn**: F-GD1-01 → 06, 08, 09, 39 · INT-04, INT-05 · khung đăng nhập (nhóm Nền) · trang xoá tài khoản (nhóm Nền)

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E01 (app), E02 (backend, CSDL), E07 (mock email), E09 (không log dữ liệu nhạy cảm), E10 (SHA-1 cho đăng nhập Google).

## Context

Quy tắc đã chốt mà giải pháp danh tính phải đáp ứng nguyên văn:

| Mã | Yêu cầu | Nguồn |
|---|---|---|
| AC-F01.4, NFR-ATP-01 | Không nơi nào lưu/ghi nhật ký mật khẩu dạng đọc được (đo bằng dump CSDL, log, công cụ báo lỗi) | SOW-60 |
| AC-F01.5 | Mật khẩu ≥8 ký tự khi đăng ký và đặt lại | OQ-14 |
| AC-F03.4 | Sai mật khẩu **5 lần liên tiếp ⇒ khoá đăng nhập bằng mật khẩu 15 phút** | OQ-14 |
| AC-F03.2, F05.3 | Đăng nhập sai không mở phiên; đặt lại mật khẩu và form xoá qua web báo rõ khi email không có tài khoản. Đề xuất che email đã bỏ (chủ dự án 26/10/2026) | PRD-GD1 |
| AC-F03.3, NFR-ATP-03 | Thông tin đăng nhập trên máy không ở vùng dùng chung khi chưa bảo vệ; rule 02 app: token chỉ ở kho Keystore-backed | SOW-60 |
| AC-F04.3, 04.5 | Google lần đầu tạo tài khoản; email Google trùng tài khoản email **đã xác minh ⇒ gộp**; **chưa xác minh ⇒ đăng nhập mật khẩu trước** | OQ-23 |
| AC-F02.6 | Chưa xác minh vẫn dùng đầy đủ; chưa xác minh không đặt lại mật khẩu được | OQ-09 |
| AC-F02.7, F05.6 | Liên kết xác minh / đặt lại mở được trên máy không cài app, **trang web do Backend phục vụ** | DECISIONS v1.3 |
| AC-F06.2 | Đăng xuất rồi dùng lại thông tin phiên cũ gọi máy chủ ⇒ bị từ chối | `[derived]` |
| AC-F39.1–2 | Chưa đồng ý 18+ thì không tạo tài khoản; lưu thời điểm + phiên bản điều khoản | F-GD1-39 |
| AC-F09.3, 09.5 | Xoá qua web: nhập email ⇒ gửi **mã xác minh qua email** (cả tài khoản Google); xử lý tay ≤7 ngày, báo kết quả qua email | OQ-10, DECISIONS v1.3 |
| AC-F08.2, F08.5 | Xoá ngay dữ liệu đang dùng; sao lưu, nhật ký ≤30 ngày; không khôi phục theo yêu cầu | Q-25, OQ-11 |
| SOW §9.2 | Email lỗi ⇒ Google vẫn đăng nhập được, cho gửi lại; Google lỗi ⇒ email vẫn đăng nhập được | INT-04, 05 |

Mở: thời hạn liên kết xác minh/đặt lại (OQ-20), giới hạn tải đăng ký/đặt lại/trang xoá (OQ-16), thời gian nhà cung cấp email lưu dữ liệu (OQ-27). Tài khoản người duyệt Google cần đăng nhập email + mật khẩu, đã xác minh (AC-F37.6).

## Options

| Tiêu chí | A. Firebase Authentication đi thẳng từ app (mặc định của SDK) | A'. Firebase Authentication làm kho danh tính, **Backend là cổng duy nhất** cho mọi thao tác tài khoản | B. Backend tự quản danh tính (băm argon2id, token tự phát, kiểm Google ID token) |
|---|---|---|---|
| Đáp ứng FL/NFR | **Không đủ**: không có khoá 5 lần/15 phút cấu hình được (AC-F03.4); app tự tạo tài khoản ⇒ bỏ qua được đồng ý 18+ và ≥8 ký tự ở máy chủ; quy tắc gộp OQ-23 không theo ý mình | Đủ, nếu Backend bọc: đăng ký, đăng nhập mật khẩu (đếm sai, khoá), Google (quy tắc gộp), phát liên kết, thu hồi phiên | Đủ, kiểm soát toàn bộ |
| Kịp lịch GĐ1 | Nhanh nhất cho khung nhóm Nền | Khung nhóm Nền cần 3–4 endpoint backend | Khung nhóm Nền cần 4–5 endpoint + quản lý token làm mới |
| Team đã quen | Phổ biến | Cần hiểu Admin SDK + custom token | Cần kỷ luật bảo mật (checklist OWASP ASVS phần xác thực) |
| Rủi ro khoá nhà cung cấp | Trung bình | Trung bình — kho mật khẩu băm nằm ở Firebase | Thấp |
| Quyền riêng tư / Data safety | Thêm Firebase (Google) là bên xử lý email, mật khẩu băm | Như A | Ít bên xử lý nhất; mật khẩu băm trong CSDL của dự án |
| Cách thử nhanh (spike ≤4h) | — | 6 điểm kiểm ở Decision | Đăng ký + đăng nhập + làm mới + đăng xuất |

Email giao dịch:

| Tiêu chí | E1. Trình gửi email có sẵn của Firebase | E2. Dịch vụ email giao dịch qua adapter của Backend |
|---|---|---|
| Đáp ứng | Chỉ gửi được thư xác minh / đặt lại theo mẫu Firebase; **không** gửi được mã xoá qua web và thư báo kết quả xoá (AC-F09.3, 09.5) | Gửi được cả 4 loại thư, mẫu tiếng Việt do mình viết |
| Tên miền gửi | Cần cấu hình tên miền riêng mới tránh hộp thư rác | Bắt buộc tên miền riêng (SPF, DKIM, DMARC) |
| Kết luận | Không đủ một mình | **Chọn** |

## Decision

**1. Danh tính: A' — Firebase Authentication làm kho danh tính, Backend là cổng duy nhất** (theo đề xuất mặc định; điều kiện ở mục 4). *Từ 23/12/2026 email, Google chạy phương án A, A' chỉ còn cho số điện thoại: xem mục "Sửa 23/12/2026".*

| Việc | Ai làm | Ghi chú |
|---|---|---|
| Lưu mật khẩu băm, xác thực mật khẩu, nhà cung cấp Google | Firebase | Backend không lưu mật khẩu |
| Bản ghi `account` (UUIDv7, `firebaseUid`, trạng thái xác minh, `sessionsValidAfter`, bộ đếm sai + khoá đến), `consent` (phiên bản điều khoản, thời điểm) | Backend (Postgres) | Mọi dữ liệu nghiệp vụ khoá theo `account.id` (ADR-E02) |
| Đăng ký email | App → Backend: kiểm đồng ý 18+ (AC-F39.1), ≥8 ký tự (AC-F01.5), định dạng; Backend tạo user bằng Admin SDK, lưu `consent`, trả custom token | Idempotency chống bấm hai lần (AC-F01.6) |
| Đăng nhập mật khẩu | App → Backend; Backend kiểm mật khẩu qua Identity Toolkit REST bằng khoá phía máy chủ, đếm sai, khoá 15 phút sau 5 lần (AC-F03.4), trả custom token | Sai mật khẩu hoặc email không có ⇒ không mở phiên (AC-F03.2); nội dung thông báo đăng nhập do design quyết |
| Đăng nhập Google | App lấy Google ID token qua plugin `google_sign_in` (ADR-E01) → Backend kiểm token, áp quy tắc OQ-23 (gộp nếu email đã xác minh — liên kết nhà cung cấp Google bằng Admin SDK; chưa xác minh ⇒ mã lỗi yêu cầu đăng nhập mật khẩu trước), lần đầu ⇒ màn đồng ý 18+ rồi tạo tài khoản, trả custom token | AC-F04.3, 04.5 |
| Phiên trên app | App dùng Firebase Auth SDK (plugin `firebase_auth`) **chỉ** để `signInWithCustomToken` và làm mới ID token; gửi ID token trong `Authorization` | Spike kiểm nơi SDK lưu phiên so với rule 02 app (mục 4) |
| Kiểm mỗi request | Backend xác minh ID token (Admin SDK); từ chối token có `sign_in_provider` khác `custom`; từ chối token cấp trước `sessionsValidAfter` hoặc của tài khoản đang khoá/đã xoá | Chặn đường vòng gọi thẳng Firebase |
| Đăng xuất | Backend đặt `sessionsValidAfter = now` + thu hồi refresh token ở Firebase; app xoá phiên | AC-F06.2 |
| Xác minh email, đặt lại mật khẩu | ~~Backend sinh liên kết bằng Admin SDK, URL hành động trỏ về trang web của Backend; thư gửi qua E2~~ — thay bằng mục "Sửa 09/12/2026": Backend kiểm điều kiện, Firebase gửi thư, liên kết mở trang hành động của Firebase | AC-F02.7, 05.6; chưa xác minh không đặt lại được (AC-F02.6, 05.5) |
| Xoá trong app | Xác thực lại → một giao dịch xoá dữ liệu (cascade) → xoá user Firebase → ghi nhật ký xoá không PII | AC-F08.1, BRULE-ATP-42 |
| Xoá qua web | Form email → Backend tự sinh **mã 6 số**, lưu dạng băm, hạn ngắn, giới hạn lần nhập → yêu cầu `Đã xác minh` → Sang hoặc Bichla chạy lệnh xử lý (cùng luồng xoá trong app) ≤7 ngày → thư báo kết quả | AC-F09.3, 09.5; lifecycle PRD-GD1 §9 |

**2. Email: E2 — dịch vụ email giao dịch sau adapter `Mailer`** (thư xác minh, đặt lại mật khẩu: thay bằng E1 ở mục "Sửa 09/12/2026"; E2 chỉ còn cho mã xoá qua web, kết quả xoá — hoãn) (thật + mock, ADR-E07). Bốn loại thư: xác minh, đặt lại mật khẩu, mã xoá qua web, kết quả xoá. Gửi từ tên miền riêng có SPF, DKIM, DMARC; mẫu tiếng Việt; gửi qua job nền của backend (thread pool trong tiến trình, ADR-E02) có thử lại. **Tên dịch vụ chưa chốt** (nguồn chưa chốt): ứng viên Amazon SES, SendGrid, Postmark, Mailgun, Brevo, Resend. Tiêu chí: (a) gửi được ngay trong 1 ngày (không chờ duyệt tài khoản kéo dài); (b) hỗ trợ xác thực tên miền SPF/DKIM; (c) API/SDK dùng từ Java (ADR-E02); (d) có nhật ký giao nhận và báo thư bị trả; (e) điều khoản nêu thời gian lưu nội dung thư và vùng xử lý (đầu vào OQ-27); (f) hạn mức gửi đủ cho closed testing và người duyệt Google. Bình chọn sau thử ≤2h, trước khi dựng khung gửi thư, ghi DECISIONS + rule 02 backend.

**3. Không che email (chủ dự án chốt 26/10/2026):** endpoint quên mật khẩu báo rõ khi email không có tài khoản, tài khoản chỉ Google hoặc chưa xác minh (AC-F05.3, F05.5); form xoá qua web báo không tìm thấy tài khoản và không gửi mã (AC-F09.3). Hệ quả: chấp nhận việc người ngoài dò được email nào có tài khoản; bù bằng giới hạn tần suất theo email và địa chỉ IP (OQ-16).

**4. Điều kiện áp dụng — spike ≤4h ở nhóm Nền (P2):** kiểm 6 điểm trên dự án Firebase staging:
   1. Đăng ký qua Backend + custom token, app vào được phiên;
   2. Đăng nhập mật khẩu qua Backend, khoá sau 5 lần, token phiên mật khẩu tạo thẳng từ Firebase bị Backend từ chối;
   3. Google: `google_sign_in` → Backend → gộp đúng OQ-23 (đã xác minh / chưa xác minh);
   4. Đăng xuất ⇒ token cũ bị từ chối (AC-F06.2);
   5. Liên kết xác minh, đặt lại mở trên trình duyệt máy tính, áp mã thành công; ghi lại thời hạn mã của Firebase (đầu vào OQ-20);
   6. Nơi Firebase Auth SDK lưu phiên trên máy, đối chiếu MASVS-STORAGE và rule 02 app.
   Điểm 1–5 không đạt mà không cần bật thêm sản phẩm (Identity Platform, blocking functions), **hoặc** điểm 6 không chấp nhận được và không có cách lưu thay ⇒ chuyển **B** bằng ADR mới trước khi mở closed testing. Điểm 6 đạt có điều kiện (bộ nhớ riêng của app, tắt sao lưu) ⇒ Mobile TL sửa rule 02 app ghi rõ ngoại lệ, chủ dự án duyệt.

## Sửa 09/12/2026 — thư xác minh, đặt lại mật khẩu do Firebase gửi (TASK-034)

Bình chốt 09/12/2026, Sang duyệt ở PR này (hard rule #6). Thay hàng "Xác minh email, đặt lại mật khẩu" của Decision 1 và phần thư xác minh, đặt lại của Decision 2. Decision 3 (không che email) **giữ**.

**Vì sao đổi.**
- E2 cần tên miền riêng có SPF, DKIM, DMARC và chọn nhà cung cấp — chưa có tên miền, việc treo từ 24/10/2026. Đồ án không phát hành Google Play (17/11/2026), không cần thư từ tên miền riêng.
- Firebase đã là IdP; trình gửi thư có sẵn của Firebase (E1) gửi được thư xác minh, đặt lại, có trang hành động trên trình duyệt, không tốn phí, không thêm bên xử lý dữ liệu mới.
- E1 không gửi được thư tuỳ ý (mã xoá qua web, kết quả xoá) — hai thư này thuộc trang xoá qua web, không còn bắt buộc khi bỏ Play; hoãn, quay lại E2 khi cần.

**S1. Ai gửi.** Backend giữ hai endpoint của `account-api.md` (§2.4, §2.5) và quy tắc Decision 3; sau khi kiểm điều kiện, Backend gọi `POST https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=<khoá web API>` bằng HTTP client của Spring, không thêm thư viện:
- đặt lại: `{"requestType":"PASSWORD_RESET","email":…}`;
- xác minh: `{"requestType":"VERIFY_EMAIL","idToken":…}` — ID token người dùng đang trình (khi tạo tài khoản, khi gửi lại).
Header `X-Firebase-Locale: vi` để Firebase dùng mẫu tiếng Việt (https://firebase.google.com/docs/reference/rest/auth, đọc 09/12/2026).

**S2. Trang mở từ liên kết.** Trang hành động có sẵn của Firebase (`https://<project>.firebaseapp.com/__/auth/action`), không dựng trang ở module `web`. Độ dài mật khẩu tối thiểu 8 (AC-F01.5) đặt ở chính sách mật khẩu của dự án Firebase (bảng điều khiển Authentication → Settings → Password policy); chưa đặt được ⇒ ghi ở journal TASK-034, trang của Firebase nhận theo mặc định của Firebase.

**S3. Khoá.** Khoá web API của dự án Firebase qua biến `FIREBASE_WEB_API_KEY` (không commit). Firebase Auth Emulator: gọi `http://<FIREBASE_AUTH_EMULATOR_HOST>/identitytoolkit.googleapis.com/v1/…`, thư không gửi thật, liên kết hiện ở nhật ký emulator.

**S4. Lỗi.** Lỗi mạng, 5xx ⇒ `503 ACCOUNT_EMAIL_SEND_FAILED`. Firebase báo vượt hạn mức (`TOO_MANY_ATTEMPTS_TRY_LATER`, `RESET_PASSWORD_EXCEED_LIMIT`, `QUOTA_EXCEEDED`) ⇒ `429 COMMON_RATE_LIMITED`. `EMAIL_NOT_FOUND` (danh tính đã mất ở Firebase) ⇒ `409 … not_found`. Không log email, token, khoá. Riêng §2.14 (email liên hệ): từ `account-api.md` v1.3 lỗi gửi thư trả `200` với `verificationEmailSent = false`, vì App phải nhận được `customToken` (CR-021).

**S5. Hệ quả nhận.**
- Thời hạn liên kết theo Firebase ⇒ OQ-20 đóng theo hạn của IdP.
- Firebase không huỷ mã xác minh cũ khi phát mã mới ⇒ liên kết cũ còn hạn vẫn xác minh được (khác AC-F02.5 "liên kết mới thay liên kết cũ"); cùng một email nên không có hại.
- Thư gửi từ tên miền của Firebase (`noreply@<project>.firebaseapp.com`), có thể vào hộp thư rác.
- Mã xoá qua web, thư kết quả xoá (Decision 1 hàng "Xoá qua web") hoãn tới khi cần trang xoá; khi đó chọn dịch vụ E2.

## Sửa 16/12/2026 — đăng ký, đăng nhập bằng số điện thoại

Bình chốt 16/12/2026, Sang duyệt ở PR này (hard rule #6). Thêm, không thay các Decision cũ. Màn đăng ký có ba lối: Tiếp tục với Google (đăng nhập và đăng ký chung một nút), email + mật khẩu (thư xác minh như S1), số điện thoại + mật khẩu (OTP xác minh số). Ô nhập chung "Email/SĐT", app tự nhận ra loại. Mục này thay phần "email và Google thay OTP" của dòng DECISIONS 12/12/2026 cho riêng lối số điện thoại.

**P1. Xác minh số.** App gọi thẳng Firebase Phone Auth (`verifyPhoneNumber`, `signInWithCredential`) để gửi và kiểm OTP, vì Firebase cần kiểm thiết bị (Play Integrity, dự phòng reCAPTCHA). Chỉ dùng lúc đăng ký và lúc quên mật khẩu. Đây là ngoại lệ "app gọi thẳng dịch vụ ngoài", cùng loại với đăng nhập Google. Phải nhập đúng OTP mới tạo tài khoản; số điện thoại backend lấy từ claim `phone_number` của ID token đã kiểm, không lấy từ body.

**P2. Mật khẩu cho tài khoản SĐT.** Backend gắn cho người dùng Firebase một email nội bộ `<số E.164 bỏ dấu +>@phone.invalid` (đuôi `.invalid` dành riêng theo RFC 2606, không nhận thư) cùng mật khẩu người dùng đặt (Admin SDK `updateUser`). Đăng nhập bằng SĐT + mật khẩu đi qua `POST /account/sessions` như email: backend tra người dùng Firebase theo số (`getUserByPhoneNumber`), kiểm mật khẩu bằng `accounts:signInWithPassword`, đếm 5 lần sai khoá 15 phút, trả custom token; không gửi SMS. Quên mật khẩu: app làm OTP rồi gửi mật khẩu mới, backend đặt mật khẩu và thu hồi phiên cũ. Mật khẩu chỉ Firebase giữ dạng băm; backend không lưu, không log. Email nội bộ không ra khỏi backend. *Sửa 30/12/2026 (CR-021 Q2, chờ Sang duyệt):* mọi custom token mang thời điểm cấp, và phiên mở bằng token cấp trước lần đặt lại mật khẩu gần nhất bị từ chối `401 AUTH_SESSION_REVOKED`.

**P3. Phạm vi số và chi phí.** Chỉ nhận số Việt Nam (+84); bật SMS region policy của Firebase chỉ cho +84. Cần gói Blaze; 0,12 USD/SMS về Việt Nam, 10 SMS đầu mỗi ngày miễn phí cho cả project (Identity Platform pricing, xem 16/12/2026). Gửi lại OTP: cách nhau 60 giây, số lần tối đa theo giới hạn sẵn có của Firebase, 5 SMS mỗi số trong 4 giờ, app và Backend không đếm thêm (Sang chốt 30/12/2026, thay mức 5 lần/số/ngày). Đăng ký bằng số đã có tài khoản: trước OTP không báo gì; sau OTP báo "số đã có tài khoản" vì người gọi đã chứng minh giữ số.

**P4. Email liên hệ.** Tài khoản SĐT được thêm một email liên hệ ở hồ sơ. Backend đổi email của người dùng Firebase từ email nội bộ sang email liên hệ (`emailVerified = false`) rồi gọi `sendOobCode` `VERIFY_EMAIL` như S1, vì Firebase chỉ gửi thư tới email đang gắn với người dùng. Gỡ email liên hệ thì đổi về email nội bộ. Email liên hệ không dùng để đăng nhập: đăng nhập bằng email từ chối tài khoản SĐT bằng câu chung. Email liên hệ đã xác minh dùng được cho xoá tài khoản trên web; tài khoản SĐT chưa có email liên hệ đã xác minh thì xoá trong app. Gửi thông báo qua email chưa làm: Firebase không gửi thư tuỳ ý, khi cần thì chọn dịch vụ E2.

*Sửa 30/12/2026 (CR-021, Sang chốt hướng):* Firebase huỷ phiên khi email của người dùng đổi (đo trên staging 30/12/2026). Vì vậy đổi hoặc gỡ email xong, Backend cấp custom token để App mở lại phiên trên máy đang dùng; máy khác phải đăng nhập lại. Backend cũng gửi thư xác minh bằng ID token lấy từ custom token mới, vì ID token của request đã bị Firebase từ chối.

**Hệ quả thêm.** `account-api` bump major: `Account.email` thành nullable, thêm `phoneNumber`, `contactEmail`, `contactEmailVerification`, `SignInMethod` thêm `phone_password`; endpoint mới đăng ký bằng SĐT, đặt lại mật khẩu bằng OTP, email liên hệ (viết vào nháp contract tài khoản của bộ RD, kèm `CASC-E`, app ACK trước merge). Data safety và chính sách quyền riêng tư thêm số điện thoại (chia sẻ với Firebase để gửi OTP). Firebase thêm vân tay SHA-1, SHA-256 của khoá ký APK; APK phát qua Firebase App Distribution (CR-001) nên Play Integrity có thể không nhận, người dùng có thể phải qua reCAPTCHA — thử trên máy thật. Màn nhập OTP do bên FE vẽ thêm ở bộ RD.

## Sửa 18/12/2026 — đăng nhập email, Google do App gọi thẳng Firebase; gộp vào email chưa xác minh

Bình chốt 18/12/2026 (TASK-066), Sang duyệt ở PR này (hard rule #6). Thêm, không xoá Decision cũ; ghi lại cách hệ đang chạy.

**Thực tế đang chạy.** Bảng Decision 1 (Backend làm cổng đăng ký, đăng nhập email, Google, đếm sai, phát custom token, từ chối token khác `custom`) **không** được dựng. Từ `account-api.md` v0.1 §1.1: App gọi thẳng Firebase để đăng ký, đăng nhập email + mật khẩu và Google; Backend chỉ kiểm ID token (`password`, `google.com`; `custom`, `phone` cho tài khoản số theo mục "Sửa 16/12/2026"). Khoá khi sai mật khẩu nhiều lần do Firebase áp (`TOO_MANY_ATTEMPTS_TRY_LATER`), ngưỡng của Firebase. CQ-AC-01 đóng.

**Thử Firebase 18/12/2026.** Dự án Firebase của nhóm, chế độ mặc định một tài khoản cho mỗi email. Tạo người dùng email + mật khẩu chưa xác minh, rồi đăng nhập Google bằng cùng Gmail ⇒ cùng `uid`, nhà cung cấp `[google.com, password]`, `emailVerified = true`, mật khẩu cũ **vẫn** đăng nhập được. Người đăng ký trước bằng email của người khác giữ quyền vào tài khoản sau khi chủ thật đăng nhập Google (account pre-hijacking). Quy tắc OQ-23 "chưa xác minh ⇒ đăng nhập mật khẩu trước" không làm được vì App không chặn được trước khi Firebase gộp.

**G1. Gỡ mật khẩu khi gộp.** Token Google vào tài khoản ATP email chưa xác minh có `email_password` (`GET /me`), hoặc tạo tài khoản ATP bằng token Google mà danh tính còn mật khẩu (`POST /me`) ⇒ Backend gỡ nhà cung cấp `password` bằng Admin SDK (`updateUser` `setProvidersToUnlink`), bỏ `email_password` khỏi tài khoản, rồi đánh dấu `verified`. Firebase lỗi ⇒ `503`, không đổi gì, App gọi lại.

**G2. Thu hồi phiên mật khẩu, giữ phiên Google.** Gỡ `password` không thu hồi refresh token, còn `revokeRefreshTokens` đăng xuất cả chủ thật. Backend lưu mốc `email_sign_in_valid_after` và từ chối mọi ID token `password` có `auth_time` không sau mốc (`401 AUTH_SESSION_REVOKED`). So `auth_time`, không so `iat`, vì token làm mới từ phiên cũ có `iat` mới.

**G3. Dùng lại mật khẩu.** Người dùng đặt lại qua "Quên mật khẩu" (thư Firebase, mục "Sửa 09/12/2026"); đăng nhập mật khẩu sau đó có `auth_time` mới, Backend thêm lại `email_password`. Tài khoản email đã xác minh: giữ cả hai cách như cũ.

**Hệ quả.** `account-api.md` v1.1 (CASC-E-027, không breaking). AC-F04.5 sửa 18/12/2026. Migration cột `account.email_sign_in_valid_after`. App: `401 AUTH_SESSION_REVOKED` ở phiên mật khẩu cũ xử lý như đăng xuất, không cần màn mới.

## Sửa 23/12/2026 — email, Google chạy phương án A; A' chỉ còn cho số điện thoại

Sang chốt 23/12/2026 "Sửa PRD theo staging" khi đối chiếu PRD với backend staging (vết: travel-connect `docs/progress/journal/2026-12-23-prd-theo-staging.md`; PRD v0.9, TECH-ARCHITECTURE v0.4 Mục 4.4). Thay Decision 1 cho email và Google; mục "Sửa 18/12/2026" thành quyết định, không còn là ghi nhận lệch.

**A1. Danh tính.** Email + mật khẩu và Google: **phương án A**. App đăng ký, đăng nhập thẳng với Firebase (`firebase_auth`, `google_sign_in`), rồi gọi `POST /account/me` với `consent { accepted, termsVersion }` và `displayName` (`account-api.md` v1.2 §2.2). Backend kiểm ID token mỗi request, nhận `sign_in_provider` `password`, `google.com`, `custom`; `phone` chỉ ở §2.11, §2.13, endpoint khác trả `401 AUTH_TOKEN_INVALID` (`account-api.md` v1.2 §1.1). Với bảng Decision 1:
- Hàng "Đăng ký email", "Đăng nhập mật khẩu", "Đăng nhập Google" **không áp dụng** cho email và Google.
- Hàng "Phiên trên app": `signInWithCustomToken` chỉ còn cho số điện thoại; email, Google đăng nhập bằng `firebase_auth` và cũng dùng nó để làm mới ID token.
- Hàng "Kiểm mỗi request": chỉ bỏ vế "từ chối token có `sign_in_provider` khác `custom`". **Giữ** từ chối token cấp trước `sessionsValidAfter` và token của tài khoản đang khoá hoặc đã xoá.

**A2. Số điện thoại giữ A'.** Mục "Sửa 16/12/2026" giữ nguyên: đăng nhập SĐT + mật khẩu qua `POST /account/sessions` (§2.12), Backend đếm sai và khoá 15 phút sau 5 lần, trả custom token.

**A3. Khoá khi sai mật khẩu (email).** Firebase áp (`FirebaseAuthException.code` = `too-many-requests` trong `firebase_auth`, REST `TOO_MANY_ATTEMPTS_TRY_LATER`), ngưỡng và thời gian của Firebase; Backend không đếm. AC-F03.4 "5 lần / 15 phút" chỉ còn đúng cho SĐT; PRD v0.9 FR-TK-05, AC-TK-05.1 ghi theo Firebase. Đăng nhập Google khi Firebase đang khoá mật khẩu: PRD v0.9 OQ-05 (mở), kiểm trên staging.

**A4. Giữ.** 18+ và tên hiển thị kiểm ở `POST /account/me` (Backend chưa tạo tài khoản ATP khi chưa đồng ý; AC-F39.1 vẫn đạt ở máy chủ). Gộp Google vào email chưa xác minh theo G1–G3. Đăng xuất, khoá, xoá giữ `sessionsValidAfter`, `revoked_token`, thu hồi refresh token. Thư xác minh, đặt lại theo "Sửa 09/12/2026". Độ dài mật khẩu ≥8 đặt ở chính sách mật khẩu của Firebase (S2).

**A5. Spike mục 4.** Điểm 1, 2 (đăng ký, đăng nhập qua Backend, từ chối token mật khẩu) không còn kiểm. Điểm 3 kiểm theo G1–G3 thay cho "Backend → gộp": Google vào tài khoản email chưa xác minh ⇒ Backend gỡ `password`, phiên mật khẩu cũ nhận `401 AUTH_SESSION_REVOKED`. Điểm 4–6 giữ. Điểm 6 (nơi SDK lưu phiên) vẫn là điều kiện cho rule 02 app.

**Hệ quả.** Không đổi contract (`account-api.md` v1.2 đã mô tả đúng). App: rule 02 dòng Đăng nhập Google sửa theo A (travel-connect PR #61 "USERFLOW v1.2, TECH-ARCHITECTURE v0.4", commit `d6daa2d`). Hàng Contract ở bảng dưới còn ghi mã `ACCOUNT_LOCKED`, `ACCOUNT_LINK_PASSWORD_REQUIRED` từ bản đầu; v1.2 dùng `AUTH_SIGN_IN_LOCKED` (SĐT), không có mã gộp. Consequences "Backend nhận mật khẩu khi đăng ký/đăng nhập" chỉ còn cho SĐT; "token có được bằng đường thẳng vào Firebase bị Backend từ chối" bỏ cho email, Google.

## Consequences

- Tốt: không tự lưu mật khẩu băm (giảm bề mặt NFR-ATP-01); mọi quy tắc tài khoản nằm một chỗ ở Backend, test được; một dịch vụ email cho cả 4 loại thư. *(Từ 23/12/2026: với email, Google, khoá sai mật khẩu và độ dài mật khẩu do Firebase giữ; 18+, tên hiển thị, gộp vẫn ở Backend.)*
- Phải chấp nhận: Backend nhận mật khẩu khi đăng ký/đăng nhập/đặt lại ⇒ tắt ghi body request cho các route này; test NFR-ATP-01 đúng cách đo ở PRD-GD1 §8.2.
- Phải chấp nhận: vẫn còn đường thử mật khẩu thẳng vào Firebase bằng khoá web công khai (có giới hạn chống lạm dụng của Firebase); token có được bằng đường đó bị Backend từ chối.
- Phải chấp nhận: thời hạn mã xác minh/đặt lại do Firebase đặt — OQ-20 có thể phải chốt theo giới hạn đó.
- Phải chấp nhận: thêm Firebase (Google) và dịch vụ email là bên xử lý dữ liệu.
- Phải chấp nhận: Firebase Auth SDK trên app gọi máy chủ Google để làm mới token — nằm trong ngoại lệ "đăng nhập Google" của `ECOSYSTEM-PRD.md` §1 / PRD-GD1 §8.3 chỉ khi hiểu rộng; khi Accepted, BA ghi rõ "đăng nhập Google và Firebase Authentication" (cùng Crashlytics ở ADR-E09).

| Hệ / mục | Hệ quả |
|---|---|
| Backend | Module `account` + `web` (3 trang: xác minh, đặt lại, xoá); adapter `IdentityProvider`, `Mailer` + mock; lệnh xử lý yêu cầu xoá; rule 02 dòng Email, Đăng nhập Google |
| App | Feature `auth`: `google_sign_in` + `firebase_auth` (~~chỉ custom token~~ — từ 23/12/2026: email, Google đăng nhập Firebase trực tiếp, custom token chỉ cho SĐT); màn đồng ý 18+ cho cả email và Google lần đầu; ~~mã lỗi khoá 15 phút, yêu cầu đăng nhập mật khẩu trước khi gộp~~ — khoá email theo Firebase, gộp theo G1–G3 |
| Contract | `account-api.md`: đăng ký, đăng nhập mật khẩu, đăng nhập Google, đăng xuất, gửi lại xác minh, quên mật khẩu, xoá tài khoản; surface `web`: yêu cầu xoá + xác minh mã; mã lỗi `ACCOUNT_LOCKED`, `ACCOUNT_LINK_PASSWORD_REQUIRED`… |
| Data safety | Email, mã định danh tài khoản: thu thập, bắt buộc, quản lý tài khoản; chia sẻ với Firebase (xác thực) và dịch vụ email (gửi thư); mật khẩu không lưu ở dự án; xoá theo yêu cầu |
| Phát hành | SHA-1 khoá ký Play + khoá upload đăng ký vào Firebase / OAuth client Android, nếu thiếu đăng nhập Google hỏng trên bản Play (ADR-E10) |

- Việc phát sinh: TASK `foundation` khung đăng nhập (nhóm Nền); TASK trang xoá tối giản (nhóm Nền, F-GD1-09); `account-api.md` v0.1; tên miền gửi thư (Câu hỏi mở); DECISIONS một dòng khi Accepted và một dòng khi chọn dịch vụ email.

## Câu hỏi mở

- OQ-20 (đóng 09/12/2026): thời hạn liên kết theo Firebase — mục "Sửa 09/12/2026" S5.
- OQ-16 (mở): giới hạn tải đăng ký, đặt lại mật khẩu, trang xoá; audit trail cho xoá tài khoản, đặt lại mật khẩu.
- OQ-27 (mở): thời gian dịch vụ email lưu dữ liệu — từ tiêu chí (e).
- Đã đóng 26/10/2026: bỏ đề xuất che email (AC-F03.2, F05.3), xem Decision 3.
- **Cần OQ mới:** tên miền chính thức của sản phẩm (dùng cho trang chính sách, trang xoá tài khoản, địa chỉ gửi thư). Chặn: xác thực tên miền gửi thư; URL khai Play Console. Chủ: P1, hạn trước khi mở closed testing.

## Revisit khi

- Firebase không cho đặt ngưỡng khoá đủ chặt, hoặc cần quy tắc tài khoản mà App đi thẳng Firebase không chặn được ⇒ xét lại A' cho email (mục "Sửa 23/12/2026").
- Spike ở nhóm Nền không đạt điều kiện mục 4 ⇒ ADR mới chọn B.
- Chủ dự án chốt OQ-20 với thời hạn Firebase không đáp ứng.
- GĐ3 thêm vai quản trị hoặc nhóm (FL-27) cần phân quyền.
