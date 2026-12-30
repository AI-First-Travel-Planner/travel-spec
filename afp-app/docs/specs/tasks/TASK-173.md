# TASK-173: Đăng ký, đăng nhập bằng số điện thoại

**Complexity**: M (quy trình cỡ L theo rule 11: chạm đăng nhập, phiên, token) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-173-so-dien-thoai (1/3)
**Dependencies**: `account-api.md` v1.2 §2.11, §2.12 (contract, đã ký, registry `impl`, có trên staging) · B-38 (data) — bật gửi SMS ở Firebase, chỉ chặn SP-38, không chặn code và test
**Parallel**: no — đụng `lib/app/app.dart`, `lib/core/l10n/strings.dart` với TASK-152; `strings.dart` với TASK-155; các file `lib/features/auth/` với TASK-174 (`task-collision.sh` 30/12, bỏ phiếu đã vào `main`)
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập 30/12: lượt một, hai NEEDS-FIX, đã sửa; lượt ba PASS, sau đó chỉ thêm câu làm rõ theo góp ý không chặn. Sang chốt 30/12: làm đăng nhập số điện thoại và email liên hệ, tách 3 phiếu làm lần lượt (journal `travel-connect/docs/progress/journal/2026-12-30-phieu-so-dien-thoai.md`).

## 1. Mục đích & Phạm vi

Người dùng tạo tài khoản và đăng nhập bằng số điện thoại Việt Nam, ngay ở ô đang dùng cho email. Mã SMS chỉ gửi lúc đăng ký để chứng minh giữ số. Những lần sau đăng nhập bằng số và mật khẩu, không gửi SMS.

**Trong phạm vi**
- Ô "Email hoặc số điện thoại" ở Đăng ký và Đăng nhập (RD-71b, 71d), tự nhận ra số.
- Màn Nhập mã xác minh (RD-71j): gửi mã, tự xác nhận, gửi lại sau 60 giây.
- Tạo tài khoản sau khi đúng mã; đăng nhập bằng số và mật khẩu; giữ phiên như tài khoản email.

**Ngoài phạm vi**
- Quên mật khẩu bằng số, hiện số ở Cài đặt: TASK-174. Email liên hệ: TASK-175.
- Gắn số vào tài khoản email hoặc Google có sẵn: contract không có.
- Đăng nhập chỉ bằng mã SMS, số nước ngoài: ADR-E06 P2, P3 không nhận.

Bản có phiếu này mà chưa có TASK-174 thì không lên track production: người quên mật khẩu không có lối vào lại.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.10 | FR-TK-91 (AC-TK-91.1 đến 91.5) · AC-TK-05.3 (phiên hết hạn không mất bản đang sửa) |
| FEATURE-LIST | F-91 (Should) |
| NFR | NFR-02 (không log số, mật khẩu, token) · NFR-11 (chữ 130%, vùng chạm 48dp) · NFR-13 (chống gửi trùng) |
| ADR | ADR-E06 sửa 16/12/2026 P1, P2, P3 |
| Design | `afp-design/app/pages/rd-71-dang-ky-dang-nhap.md` (Δ 30/12 TASK-173); export `afp-design/app/exports/screens/rd-71-dang-ky-dang-nhap.png` cho khung chung. RD-71j chưa có trong export, dựng theo mô tả |
| Contract CONSUME | `account-api.md` v1.2 §1.1, §2.1, §2.11, §2.12, §3.1, §4.2 · `registry.md` |
| Consumer | Khách chưa đăng nhập (KH) |
| TEST_PLAN | SP-38 |
| **Chain** | TASK-174 (2/3) quên mật khẩu bằng số, số ở Cài đặt · TASK-175 (3/3) email liên hệ, chưa viết, chờ kết quả B-39 |

## 3. Yêu cầu chức năng

- **FR-T173-1 — Nhận ra số.** Cắt khoảng trắng hai đầu. Chuỗi chỉ gồm chữ số và các ký tự `+ . - ( )`, khoảng trắng, có ít nhất một chữ số, là số điện thoại; còn lại là email và đi đúng đường cũ. Số được bỏ ký tự ngăn cách rồi đưa về `+84` và 9 chữ số từ một trong ba dạng: `0` + 9 số, `84` + 9 số, `+84` + 9 số.
- **FR-T173-2 — Gửi mã.** Bấm "Tạo tài khoản" với số hợp lệ và các ô khác hợp lệ: đọc điều khoản (§2.1) trước, được rồi mới yêu cầu Firebase gửi mã, mở RD-71j. Đọc điều khoản lỗi thì không gửi SMS. Với số điện thoại, tên quá 50 ký tự hoặc mật khẩu quá 128 ký tự cũng báo ngay trên máy, trước khi gửi.
- **FR-T173-3 — Xác nhận mã.** Đủ 6 số hoặc bấm "Xác nhận" thì kiểm mã với Firebase. Máy tự đọc được mã hoặc Firebase xác nhận ngay thì vẫn mở RD-71j và tự chạy bước kiểm mã, không cần nhập; kiểm xong mới sang trạng thái đã xác minh. "Gửi lại mã" bấm được sau 60 giây kể từ lần gửi gần nhất tới số đó, kể cả khi người dùng quay ra rồi vào lại.
- **FR-T173-4 — Tạo tài khoản.** Đúng mã thì gọi §2.11, nhận `customToken`, mở phiên bằng token đó, ghi tài khoản của phiên và vào Trang chủ. Lỗi có thể thử lại thì thử lại không cần mã mới.
- **FR-T173-5 — Đăng nhập.** Ô là số thì gọi §2.12, nhận `customToken`, mở phiên và vào Trang chủ. Không gửi SMS, không gọi đăng nhập email của Firebase.
- **FR-T173-6 — Phiên của tài khoản số.** Phiên hết hạn rồi đăng nhập lại đúng số cũ thì giữ dữ liệu trong máy; khác số, hoặc cùng số mà khác mã tài khoản, thì dọn. Số nằm trong một biến riêng của `_TravelConnectAppState` (`lib/app/app.dart`), không đưa vào `LaunchStore` và không ghi xuống máy. Đăng nhập bằng số thì xoá `LaunchStore.email` của phiên trước; đăng nhập bằng email, Google thì xoá biến số. Đọc được `GET /account/me` thì cập nhật biến từ `phoneNumber`, để mở lại app rồi hết phiên vẫn so được.

## 4. Giao diện & Trạng thái

RD-71b, RD-71d đổi nhãn, gợi ý và câu báo của ô email; bố cục giữ nguyên. RD-71j theo mục "Nhập mã xác minh" của design page, dùng khung và `AuthField` sẵn có.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Đang gửi mã: nút "Tạo tài khoản" quay. Đang kiểm mã, tạo tài khoản: nút "Xác nhận" quay, ô mã khoá. Đang đăng nhập: nút "Đăng nhập" quay |
| Đã xác minh (Firebase đã nhận mã) | RD-71j: ô mã khoá, câu trên ô đổi thành "Đã xác minh số {số}.", ẩn "Gửi lại mã"; nút chính quay, hoặc là "Thử lại" khi tạo tài khoản lỗi |
| Rỗng | Không có danh sách. Ô trống theo §7 |
| Lỗi | Theo §7. Dữ liệu đã nhập giữ nguyên |
| Mất mạng | Snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." kèm "Thử lại" |

Bấm quay lại ở RD-71j: về RD-71b, giữ các ô đã nhập (kể cả mật khẩu trong bộ nhớ màn). Đang kiểm mã hoặc đang tạo tài khoản thì nút quay lại khoá, gồm cả nút quay lại của máy.
Tới khi có TASK-174, Cài đặt của tài khoản số tạm hiện "chưa xác định", "Đăng nhập bằng email" và nhãn "Đã xác minh"; chấp nhận vì bản này chưa lên production. Màn Xoá tài khoản bỏ đoạn email như design. Không màn nào hiện đủ số ngoài RD-71.
Trình đọc màn hình: ô mã có nhãn "Mã xác minh"; đếm ngược không đọc lại từng giây.

## 5. Giao diện tích hợp & Dữ liệu

### 5.1 `POST /api/app/v1/account/phone-registrations` (§2.11)
Header: `Authorization: Bearer <ID token sau khi đúng mã>`, `Idempotency-Key` bắt buộc.

| Field gửi | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `password` | string | ✔ | 8–128 ký tự |
| `displayName` | string | ✔ | Cắt khoảng trắng, 1–50 ký tự |
| `consent.accepted` | boolean | ✔ | `true` |
| `consent.termsVersion` | string | ✔ | `termsVersion` của §2.1 |

Không gửi số điện thoại: máy chủ lấy từ token. Trả `201 { success, data: PhoneSignInDto }`.

### 5.2 `POST /api/app/v1/account/sessions` (§2.12)
Không cần đăng nhập, không có `Idempotency-Key` (dùng `ApiClient.postWithoutIdempotency`).

| Field gửi | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `phoneNumber` | string | ✔ | `+84…` đã chuẩn hoá ở FR-T173-1 |
| `password` | string | ✔ | 1–128 ký tự |

Trả `200 { success, data: PhoneSignInDto }`.

### 5.3 `PhoneSignInDto` (contract gọi là `SignedInAccount`; app đã có lớp khác mang tên đó)

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `customToken` | string | — | Mở phiên Firebase một lần, không giữ lại |
| `account` | `Account` (§3.1) | — | Như `GET /account/me`; `email = null`, `phoneNumber` có giá trị, `signInMethods = ["phone_password"]`, `emailVerification = not_required` |

### 5.4 Firebase (chỉ qua `lib/core/firebase/firebase_identity_client.dart`)
`setLanguageCode('vi')`, `verifyPhoneNumber`, `PhoneAuthProvider.credential` + `signInWithCredential`, `signInWithCustomToken` của `firebase_auth` 7.2.0 đã ghim. Không thêm package, không thêm quyền: máy tự đọc mã bằng SMS Retriever của Google, không cần quyền đọc SMS.

`GET /account/legal` (§2.1) dùng như hiện nay.

### 5.5 Ranh giới trong app
- **Lần gửi mã** do seam giữ trong bộ nhớ, riêng cho từng số: mã phiên gửi (`verificationId`), `forceResendingToken`, giờ gửi, thông tin tự xác minh nếu có, mã đã dùng hay chưa. Giờ gửi chỉ ghi khi có `codeSent` hoặc `verificationCompleted`; gửi lỗi thì không tính 60 giây. Kiểm mã thành công thì đánh dấu đã dùng.
- **Yêu cầu gửi tới cùng số:** chưa đủ 60 giây và mã chưa dùng thì trả lại lần cũ; chưa đủ 60 giây mà mã đã dùng thì không gửi, báo ở ô số "Đợi {n} giây rồi lấy mã mới."; đủ 60 giây thì gửi kèm `forceResendingToken`. Còn phiên tạm của số đó thì theo §6 mục 2, không yêu cầu gửi.
- **Tự xác minh** (`verificationCompleted`): seam chỉ ghi thông tin và báo cho màn, không tự gọi `signInWithCredential`. Màn RD-71j đang mở mới ra lệnh kiểm. Báo về sau khi màn đã đóng thì bỏ. Kiểm lỗi do mất mạng thì "Thử lại" chạy lại chính bước này; lỗi khác thì bỏ thông tin tự xác minh đó, mở lại ô mã và "Gửi lại mã" theo luật 60 giây; chưa có `verificationId` thì khoá "Xác nhận", chỉ chờ "Gửi lại mã".
- **`PhoneCodeScreen`** nhận việc làm sau khi đúng mã từ màn gọi, không gọi thẳng `registerWithPhone`; TASK-174 dùng lại màn này mà không sửa.
- **`customToken` không mở được phiên** sau `201` trả mã nội bộ riêng `AUTH_PHONE_SESSION_NOT_OPENED`, kể cả khi do mất mạng, để không lẫn với §5.1 chưa chạy.

## 5b. Data model & Migration

n/a: không lưu xuống máy. Phiên nằm trong kho của Firebase SDK như tài khoản email.

## 6. Quy tắc nghiệp vụ & Biên

1. **Một khoá cho một lần tạo.** `Idempotency-Key` sinh khi bắt đầu gọi §5.1, giữ nguyên khi thử lại cùng nội dung; đổi tên, mật khẩu hoặc bản điều khoản thì sinh khoá mới.
2. **Đúng mã rồi thì không bắt nhập mã lần nữa.** Tạo tài khoản lỗi mạng, `503` hoặc `COMMON_IDEMPOTENCY_IN_PROGRESS`: ở lại RD-71j, ô mã khoá, nút đổi thành "Thử lại" và chỉ gọi lại §5.1. Lỗi ở ô tên, mật khẩu, điều khoản: về RD-71b; bấm "Tạo tài khoản" lại với cùng số thì mở RD-71j ở trạng thái đã xác minh và gọi thẳng §5.1. `NetworkFailure` (quá giờ) và `ServerFailure` (5xx khác) xử lý như lỗi mạng.
3. **Đóng phiên tạm.** Phiên Firebase sau khi đúng mã chỉ dùng được cho §5.1. App đóng phiên này khi: số đã có tài khoản, người dùng đổi sang số khác hoặc sang email, chọn Google, chuyển sang đăng nhập hoặc về màn chào. Đóng bằng `closeLocalSession`, chờ xong mới cho thao tác tiếp (form khoá trong lúc đó), và chỉ gọi khi thật có phiên tạm. Không dùng `deleteCurrentUser`: số có thể thuộc một tài khoản thật. App bị tắt giữa chừng thì lần mở sau vẫn ở màn chào vì cờ đã đăng nhập chưa bật.
4. **Mở phiên bằng `customToken` lỗi sau `201`** (`AUTH_PHONE_SESSION_NOT_OPENED`). Tài khoản đã có: về Đăng nhập, điền sẵn số, báo "Đã tạo tài khoản. Hãy đăng nhập."
5. **Gọi xác nhận một lần.** Máy tự đọc mã trong lúc người dùng cũng bấm "Xác nhận": chỉ chạy một lần. Mở phiên bằng `customToken` xong thì đóng RD-71j trước, rồi mới ghi tài khoản và báo đã đăng nhập, để không còn màn nào nằm trên Trang chủ.
6. **Không lộ số đã đăng ký** trước khi đúng mã (ADR-E06 P3).
7. **Không giữ, không log** số, mật khẩu, mã SMS, `customToken` (NFR-02). Màn log của bản dev, staging đã che khoá `password`, `phoneNumber`, `customToken`; TC-T173-27 xác nhận.
8. App giữ khoảng 60 giây. Số lần tối đa do Firebase giữ (§11 Q1).

## 7. Xử lý lỗi

Ô nhập (kiểm trên máy): trống "Nhập email hoặc số điện thoại." · số sai dạng "Số điện thoại không đúng định dạng." · bắt đầu bằng `+` mà không phải `+84` "Hiện chỉ hỗ trợ số điện thoại Việt Nam." · tên quá dài "Tên tối đa 50 ký tự." · mật khẩu quá dài "Mật khẩu cần từ 8 đến 128 ký tự." · mã chưa đủ 6 số "Nhập đủ 6 số."

| error_code | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `ACCOUNT_PHONE_NOT_SUPPORTED` | 422 | Hiện chỉ hỗ trợ số điện thoại Việt Nam. · Only Vietnamese phone numbers are supported. | Dưới ô số (đăng ký: về RD-71b) |
| `ACCOUNT_REGISTRATION_INVALID` | 422 | Thông tin đăng ký chưa hợp lệ. · Some registration fields are invalid. | Về RD-71b, `fieldErrors` `password`, `displayName`, `consent.accepted` hiện dưới ô tương ứng |
| `ACCOUNT_TERMS_VERSION_OUTDATED` | 409 | Điều khoản đã được cập nhật, vui lòng xem lại. · The terms have been updated, please review them. | Về RD-71b, bỏ tích ô đồng ý, câu này dưới ô |
| `ACCOUNT_PHONE_ALREADY_REGISTERED` | 409 | Số này đã có tài khoản. Đăng nhập hoặc đặt lại mật khẩu. · This number already has an account. Sign in or reset your password. | Về RD-71d, điền sẵn số, câu này dưới nút. Nếu trước đó đã có lần gọi §5.1 không rõ kết quả thì có thể chính là tài khoản vừa tạo: báo "Đã tạo tài khoản. Hãy đăng nhập." |
| `AUTH_INVALID_CREDENTIALS` | 401 | Số điện thoại hoặc mật khẩu chưa đúng. · Incorrect phone number or password. | Dưới nút Đăng nhập. Không phải phiên hết hạn |
| `AUTH_SIGN_IN_LOCKED` | 429 | Bạn nhập sai nhiều lần. Vui lòng thử lại sau 15 phút. · Too many failed attempts. Please retry in 15 minutes. | Dưới nút Đăng nhập, không đếm ngược |
| `AUTH_TOKEN_*`, `AUTH_SESSION_REVOKED` ở §5.1 | 401 | theo contract §4.1 | Về RD-71b, đóng phiên tạm, snackbar "Lần xác minh đã hết hiệu lực. Hãy lấy mã mới." |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. · The previous request is still being processed. | RD-71j, "Thử lại" |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. · Service temporarily unavailable. | RD-71j "Thử lại"; đăng nhập: dưới nút |

Quá giờ, `500` và lỗi khác không có trong bảng: hiện câu lỗi chung sẵn có của app, ở §5.1 giữ RD-71j với "Thử lại", ở §5.2 báo dưới nút Đăng nhập.

Mã của Firebase SDK (không phải mã contract), đổi thành `ApiFailure` trong seam như các mã `AUTH_IDENTITY_*` hiện có. Hai bước dùng bảng riêng, không sửa bảng đang dùng cho email và Google. Lỗi gửi lần đầu hiện ở RD-71b (TASK-174: RD-72e): dưới ô số với `invalid-phone-number`, dưới nút với mã khác. Lỗi khi gửi lại, kiểm mã hiện dưới ô mã ở RD-71j.

| Bước | Mã SDK | Câu hiện |
|---|---|---|
| Kiểm mã | `invalid-verification-code` | Mã chưa đúng. Kiểm tra lại tin nhắn. |
| Kiểm mã | `session-expired` | Mã đã hết hạn. Hãy gửi lại mã. |
| Gửi mã | `invalid-phone-number` | Số điện thoại không đúng định dạng. |
| Gửi mã, kiểm mã | `too-many-requests`, `quota-exceeded` | Bạn đã yêu cầu quá nhiều mã. Vui lòng thử lại sau. |
| Gửi mã, kiểm mã | `network-request-failed` | `OfflineFailure` |
| Kiểm mã | `user-disabled` | Tài khoản này đã bị khoá. |
| Kiểm mã | Mã khác | Chưa kiểm được mã. Vui lòng thử lại. |
| Gửi mã | Mã khác, gồm `operation-not-allowed` (chưa bật SMS) | Chưa gửi được mã. Vui lòng thử lại sau. |

## 8. NFR liên quan

- NFR-02: §6 mục 7. NFR-13: §6 mục 1. NFR-11: chữ 130% ở RD-71j không tràn, nút cao ít nhất 48dp.
- Coverage: phần này nằm ngoài ngưỡng 85% của luồng tạo chuyến và xoá tài khoản, theo mức chung ≥ 70%, đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T173-1** — WHEN khách nhập số ở một trong ba dạng của FR-T173-1, có hoặc không có ký tự ngăn cách, THE SYSTEM SHALL coi là số điện thoại và dùng `+84` cộng 9 số cuối.
- **AC-T173-2** — WHEN ô chứa email, THE SYSTEM SHALL đăng ký, đăng nhập như trước phiếu này.
- **AC-T173-3** — WHEN khách bấm "Tạo tài khoản" với số và các ô hợp lệ, THE SYSTEM SHALL gửi mã SMS và mở màn Nhập mã xác minh.
- **AC-T173-4** — IF có ô chưa hợp lệ hoặc không đọc được điều khoản, THEN THE SYSTEM SHALL không gửi SMS.
- **AC-T173-5** — WHEN mã đúng và máy chủ tạo tài khoản, THE SYSTEM SHALL mở phiên và vào Trang chủ.
- **AC-T173-6** — WHILE chưa đủ 60 giây từ lần gửi mã gần nhất, THE SYSTEM SHALL khoá "Gửi lại mã", hiện số giây còn lại và không gửi SMS tới số đó bằng lối khác.
- **AC-T173-7** — IF tạo tài khoản lỗi mạng hoặc `503` sau khi đúng mã, THEN THE SYSTEM SHALL cho thử lại với cùng `Idempotency-Key`, không yêu cầu mã mới.
- **AC-T173-8** — IF số đã có tài khoản, THEN THE SYSTEM SHALL đóng phiên tạm, về Đăng nhập, điền sẵn số và báo như §7.
- **AC-T173-9** — WHEN người dùng đăng nhập đúng số và mật khẩu, THE SYSTEM SHALL vào Trang chủ mà không gửi SMS.
- **AC-T173-10** — IF máy chủ trả `AUTH_INVALID_CREDENTIALS` hoặc `AUTH_SIGN_IN_LOCKED`, THEN THE SYSTEM SHALL báo dưới nút Đăng nhập và không hiện câu phiên hết hạn.
- **AC-T173-11** — WHEN phiên của tài khoản số hết hạn và người dùng đăng nhập lại đúng số đó, THE SYSTEM SHALL giữ dữ liệu đang có trong máy.
- **AC-T173-13** — IF máy tự xác minh khi màn Nhập mã xác minh đã đóng, THEN THE SYSTEM SHALL không thay phiên đang có.
- **AC-T173-12** — THE SYSTEM SHALL không ghi số điện thoại, mật khẩu, mã SMS, `customToken` ra log hay kho `shared_preferences`.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T173-1 | domain | `0901234567`; `090 123 4567`; `(090) 123.4567`; `84901234567`; `+84-901-234-567` | Đều là `+84901234567` |
| TC-T173-2 | domain | `090123456`; `09012345678`; `+14155550100`; `an@example.com`; `0901@x.vn`; chuỗi trống | Sai dạng; sai dạng; ngoài Việt Nam; email; email; trống |
| TC-T173-3 | data | `registerWithPhone` thành công | Body đúng 4 field §5.1, không có số; `signInWithCustomToken` nhận đúng `customToken`; trả `AuthAccount` có `phoneNumber = +84901234567`, `email = null` |
| TC-T173-4 | data | `registerWithPhone` trả `503` rồi `201`, cùng khoá truyền vào | Hai request cùng `Idempotency-Key` |
| TC-T173-5 | data | `signInWithPhone` thành công | `POST …/account/sessions` không có `Idempotency-Key`; không gọi `signInWithEmail` |
| TC-T173-6 | data | `signInWithPhone` nhận `401 AUTH_INVALID_CREDENTIALS`; `429 AUTH_SIGN_IN_LOCKED` | `ApiFailure` đúng mã, không phải `UnauthenticatedFailure`; không gọi `signInWithCustomToken` |
| TC-T173-7 | core | Seam Firebase: `codeSent`; `verificationCompleted` ngay; `verificationCompleted` sau `codeSent`; `verificationFailed` với từng mã §7 | Đã gửi; đã xác minh; báo tự xác minh đúng một lần; câu đúng bảng §7 |
| TC-T173-8 | core | Gửi lại mã | `verifyPhoneNumber` nhận `forceResendingToken` của lần trước |
| TC-T173-9 | widget | Đăng ký bằng số, ô mật khẩu 7 ký tự; `fetchLegal` lỗi | Báo lỗi; cả hai ca không gọi gửi mã |
| TC-T173-10 | widget | Đăng ký bằng số tới khi xong | Mở RD-71j có "090 123 4567"; nhập 6 số thì tự xác nhận một lần; `onAccount`, `onLogin` được gọi; không mở RD-72 |
| TC-T173-11 | widget | RD-71j: giây 0; giây 59; giây 60; bấm gửi lại | Khoá, "Gửi lại mã sau 60 giây"; khoá, còn 1 giây; bấm được; đếm lại từ 60 |
| TC-T173-12 | widget | RD-71j: mã sai; mã hết hạn; mất mạng | Câu dưới ô; câu dưới ô; snackbar "Thử lại" |
| TC-T173-13 | widget | Đúng mã, §5.1 trả `503`, bấm "Thử lại" | Không gọi xác nhận mã lần hai; cùng khoá; thành công thì vào Trang chủ |
| TC-T173-14 | widget | §5.1 trả `ACCOUNT_PHONE_ALREADY_REGISTERED` ngay lần đầu; sau một lần `503` | Trang Đăng nhập, ô có số, `closeLocalSession` được gọi; câu §7; "Đã tạo tài khoản. Hãy đăng nhập." |
| TC-T173-15 | widget | §5.1 trả `ACCOUNT_TERMS_VERSION_OUTDATED`; tích lại và bấm "Tạo tài khoản" | Ô đồng ý bỏ tích, có câu báo; lần hai không gửi mã mới, khoá mới |
| TC-T173-16 | widget | Đăng nhập bằng số: đúng; sai; bị khoá | Vào app; "Số điện thoại hoặc mật khẩu chưa đúng."; "Bạn nhập sai nhiều lần. Vui lòng thử lại sau 15 phút." |
| TC-T173-17 | widget | RD-71j cỡ chữ 130%, máy 360 × 640 | Không tràn; nút cao ≥ 48 |
| TC-T173-18 | app | Tài khoản số hết phiên, đăng nhập lại cùng số; khác số; cùng số khác `account.id`; mở lại app, đọc `GET /account/me`, hết phiên rồi đăng nhập lại cùng số | Giữ dữ liệu; dọn; dọn; giữ |
| TC-T173-19 | app | Đăng nhập bằng số rồi đọc kho `shared_preferences` giả (cách dựng như `test/launch_persistence_test.dart`); mở RD-39, RD-74 | Kho không chứa `901234567`; hai màn không hiện số, cũng không hiện email của phiên trước |
| TC-T173-21 | core | `verificationCompleted` về khi chưa ai ra lệnh kiểm, hoặc sau khi màn đã đóng | Không gọi `signInWithCredential` |
| TC-T173-22 | core | Yêu cầu gửi tới cùng số ở giây 30; ở giây 61; tới số khác ở giây 30; số A, số B, lại số A trong 60 giây; cùng số ở giây 30 khi mã đã dùng; sau một lần gửi lỗi | Không gọi `verifyPhoneNumber`, trả lần cũ; gọi kèm `forceResendingToken`; gọi mới; trả lần cũ của A; không gọi, trả số giây còn lại; gọi ngay |
| TC-T173-23 | widget | RD-71j ở giây 20, quay lại, bấm "Tạo tài khoản" cùng số | Mở lại RD-71j, đếm tiếp từ 40, nhập mã cũ vẫn được |
| TC-T173-24 | widget | Firebase xác minh ngay: §5.1 trả `503`; `signInWithCredential` mất mạng; `signInWithCredential` lỗi khác | Trạng thái đã xác minh, "Thử lại" gọi lại §5.1 rồi vào app; "Thử lại" chạy lại bước kiểm; ô mã mở lại, không kẹt |
| TC-T173-25 | data + widget | §5.1 trả `201`, `signInWithCustomToken` mất mạng | `AUTH_PHONE_SESSION_NOT_OPENED`; trang Đăng nhập, ô có số, "Đã tạo tài khoản. Hãy đăng nhập."; không gọi lại §5.1 |
| TC-T173-26 | widget | §5.1 trả `ACCOUNT_REGISTRATION_INVALID` có `fieldErrors` ba ô; trả `401 AUTH_TOKEN_INVALID` | Câu dưới đúng ô ở RD-71b; phiên tạm đóng, có snackbar §7 |
| TC-T173-27 | data | Đưa body §5.1, §5.2 và phản hồi §5.3 qua bộ che log | Không còn số, mật khẩu, `customToken` |
| TC-T173-28 | widget | Có phiên tạm: đổi số, đổi sang email, chọn Google, sang Đăng nhập; không có phiên tạm: sang Đăng nhập | Bốn ca đầu gọi `closeLocalSession` một lần và chờ xong; ca cuối không gọi |
| TC-T173-29 | widget | Số hợp lệ, tên 51 ký tự; mật khẩu 129 ký tự | Câu §7 dưới ô, không gửi mã |
| TC-T173-30 | app | Đăng ký bằng số thành công | Trang chủ hiện, không còn RD-71j trong ngăn xếp màn |
| TC-T173-20 | staging, không token | `POST …/account/sessions` với `phoneNumber = "123"` | `422 ACCOUNT_PHONE_NOT_SUPPORTED` |

SP-38 trên máy thật với staging, cần B-38. Giữ nguyên giá trị kỳ vọng của mọi test cũ: các hằng chữ `L10n.authEmailHint`, `authLoginEmailHint`, `authEmailRequired` giữ tên, đổi nội dung; màn Quên mật khẩu dùng hằng mới giữ câu cũ tới TASK-174.

## 11. Giả định & Câu hỏi mở

- **A1 — Chưa có hình cho RD-71j.** Màn dùng lại khung, ô, nút sẵn có. Duyệt phiếu là duyệt bố cục mô tả trong design page (rule 08).
- **A2 — `84` + 9 số** không có trong §2.12, app tự đổi sang `+84…` trước khi gửi nên không trái contract.
- **A3 — Tài khoản email.** Câu sai mật khẩu giữ "Email hoặc mật khẩu không đúng."; hai loại tài khoản có câu khác nhau theo loại chuỗi người dùng tự nhập, không lộ gì thêm.
- **A4 — Bản cài ngoài Google Play** (App Distribution): Firebase xác minh thiết bị bằng trang reCAPTCHA mở trong trình duyệt, cần khai SHA-1 (B-38). Người thử có thể thấy trang này thoáng qua.
- **A5 — Data safety.** App bắt đầu thu số điện thoại; dòng khai đã thêm vào `RELEASE-GOOGLE-PLAY.md`, kèm việc nhắc số điện thoại trong chính sách quyền riêng tư (ADR-E06).
- **Q1 — Số lần gửi mã tối đa.** ✅ Sang chốt 30/12/2026: dùng giới hạn sẵn có của Firebase, 5 SMS mỗi số trong 4 giờ ([hạn mức Firebase Auth](https://firebase.google.com/docs/auth/limits), đọc 30/12/2026), app không đếm thêm. ADR-E06 P3 đã sửa theo.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/features/auth/domain/phone_number.dart` — tạo mới
- `lib/features/auth/domain/auth_repository.dart` — sửa
- `lib/features/auth/domain/identity_client.dart` — sửa
- `lib/features/auth/data/auth_api.dart` — sửa
- `lib/features/auth/data/dto/auth_dto.dart` — sửa
- `lib/features/auth/data/dto/auth_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/auth/data/dto/auth_dto.g.dart` — sửa (sinh mã)
- `lib/features/auth/data/remote_auth_repository.dart` — sửa
- `lib/features/auth/data/unconfigured_identity_client.dart` — sửa
- `lib/core/firebase/firebase_identity_client.dart` — sửa
- `lib/features/auth/presentation/auth_screen.dart` — sửa
- `lib/features/auth/presentation/phone_code_screen.dart` — tạo mới
- `lib/features/auth/presentation/forgot_password_screen.dart` — sửa (chỉ đổi tên hằng chữ)
- `lib/features/auth/presentation/widgets/auth_field.dart` — sửa (giới hạn 6 số)
- `lib/app/app.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/auth/domain/phone_number_test.dart` — tạo mới
- `test/features/auth/data/remote_auth_repository_test.dart` — sửa (thêm ca)
- `test/core/firebase/firebase_identity_client_test.dart` — sửa (thêm ca)
- `test/core/di/remote_overrides_identity_test.dart` — sửa (bản giả thêm hàm)
- `test/features/auth/presentation/auth_screen_phone_test.dart` — tạo mới
- `test/features/auth/presentation/phone_code_screen_test.dart` — tạo mới
- `test/app/phone_session_test.dart` — tạo mới
- `test/staging/auth_staging_test.dart` — sửa (thêm ca)
