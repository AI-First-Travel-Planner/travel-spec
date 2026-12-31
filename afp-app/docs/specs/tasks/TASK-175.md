# TASK-175: Email liên hệ của tài khoản số điện thoại (RD-39)

**Complexity**: M (quy trình cỡ L theo rule 11: chạm phiên, token và contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-173-so-dien-thoai (3/3)
**Dependencies**: TASK-174 (blocks) — số điện thoại ở Cài đặt, `PhoneSignInDto`, Đăng nhập điền sẵn số; đã vào `main` · `account-api.md` v1.3.1 §2.14, §2.15 (contract, đã ký, registry `impl`, có trên staging) — phản hồi mới của `PUT`, `DELETE` · travel-backend TASK-185 (data) — đã lên staging 30/12/2026 (issue #172), SP-45 chạy được
**Parallel**: no — `lib/app/app.dart` với TASK-201; `lib/core/l10n/strings.dart` với TASK-034, 040, 042; `test/core/debug_log/logger/debug_log_redactor_test.dart` với TASK-162 (`task-collision.sh` 01/01/2027, chỉ kể phiếu chưa có mã ở `main`), TASK-187 (PR #396) và TASK-192 (PR #397) đang mở; `debug_log_redactor.dart` và test của nó với TASK-235 (chưa có mã, PR #403)
**Trạng thái**: Viết 30/12/2026 trước khi contract ký; `/task-review` 30/12 lượt một BLOCKED, 16 điểm đã sửa. Soát lại 01/01/2027 theo `account-api.md` v1.3.1 đã ký và mã ở `main`: BLOCKED ở K, M, đã sửa. Sang chốt 01/01/2027: dòng "Email liên hệ" trong danh sách phẳng của Cài đặt là hàng hai dòng, nhãn ở bên phải. Chấm lại lượt hai 01/01/2027: NEEDS-FIX ở F, G, đã sửa. Lượt ba cùng ngày: NEEDS-FIX ở F, G, M, đã sửa, kèm Q3 Sang chốt (§11). Lượt bốn, năm cùng ngày: NEEDS-FIX ở F, G, đã sửa. **Lượt sáu cùng ngày: PASS, đủ điều kiện `/implement-task`.**

## 1. Mục đích & Phạm vi

Người dùng đăng ký bằng số điện thoại thêm, đổi, gỡ và xác minh một email liên hệ ở Cài đặt. Đổi email làm Firebase huỷ phiên cũ (B-39), nên app phải mở lại phiên ngầm để người dùng không bị đăng xuất.

**Trong phạm vi**
- Dòng "Email liên hệ" ở Cài đặt, tấm Thêm hoặc Đổi, tấm xem, hộp thoại Gỡ, nút gửi lại email xác minh.
- Mở lại phiên bằng `customToken` sau mỗi lần lưu hoặc gỡ; lấy lại phiên khi mất phản hồi.
- Nhãn đổi thành "Đã xác minh" sau khi người dùng bấm liên kết trong thư.

**Ngoài phạm vi**
- Trang web mở từ liên kết xác minh: do Firebase phục vụ (§2.10).
- Dùng email này để đăng nhập, đặt lại mật khẩu, nhận thông báo: contract không có.
- Bắt nhập lại mật khẩu trước khi đổi email: CR-021 không đề xuất.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD app v0.10 (`travel-connect/docs/rd-spec/PRD.md`) | FR-TK-92 (AC-TK-92.1 đến 92.5) |
| FEATURE-LIST | F-92 (Should) |
| NFR | NFR-02 · NFR-10 · NFR-11 · NFR-13 |
| ADR | ADR-E06 sửa 16/12/2026 P4 |
| CR | CR-021 phương án A (Sang chốt 30/12/2026); Q1, Q2 Bình chốt cùng ngày |
| Design | `afp-design/app/pages/rd-39-cai-dat.md` (Bố cục Δ 31/12, các mục Δ 30/12 và Δ 01/01 TASK-175), khung RD-39q đến RD-39y (tấm và hộp thoại; phần danh sách phía sau theo Bố cục) · `rd-71-dang-ky-dang-nhap.md` trạng thái "Phiên hết hạn" (RD-71f) · export `afp-design/app/exports/screens/rd-39-cai-dat@states.png` · bản chạy `afp-design/app/prototype/man-39.js` |
| Contract CONSUME | `account-api.md` v1.3.1 §2.3, §2.14, §2.15, §3.1, §4 (đã ký) · CASC-E-051 (Sang ACK 30/12/2026) · `registry.md` |
| Consumer | Người dùng cuối có tài khoản số điện thoại (EU) |
| TEST_PLAN | SP-45 |
| **Chain** | TASK-173 (1/3) đăng ký, đăng nhập bằng số · TASK-174 (2/3) quên mật khẩu bằng số, số ở Cài đặt |

## 3. Yêu cầu chức năng

- **FR-T175-1 — Dòng "Email liên hệ".** Chỉ hiện khi đã đọc được tài khoản và `signInMethods` có `phone_password`. Nằm ngay dưới "Hồ sơ du lịch", cùng khối. Chưa có email: hàng một dòng, bên phải ghi "Chưa có", chạm mở tấm Thêm. Đã có: hàng hai dòng, email ở dưới tên hàng, nhãn ở bên phải, chạm mở tấm xem.
- **FR-T175-2 — Thêm, đổi.** Kiểm ô trên máy, gọi `PUT` §2.14, mở lại phiên (FR-T175-5) rồi mới đóng tấm. Câu báo theo `verificationEmailSent` (§4), kể cả khi phiên được mở ở lần bấm lại hoặc ở phía sau (§6 mục 4, 6).
- **FR-T175-3 — Gỡ.** Hỏi lại bằng hộp thoại, gọi `DELETE` §2.14, mở lại phiên rồi mới đóng hộp thoại.
- **FR-T175-4 — Gửi lại email xác minh.** Có nút khi `contactEmailVerification = unverified`, không dựa vào `verificationEmailSent`. Gọi §2.15 bằng phiên mới.
- **FR-T175-5 — Giữ phiên trên máy đang dùng.** Nhận `customToken` thì mở phiên bằng token đó. Chưa có phiên mới thì lấy lại theo §6. Máy chủ hoặc Firebase từ chối phiên thì về Đăng nhập, điền sẵn số.
- **FR-T175-6 — Nhãn sau khi xác minh.** Email còn "Chưa xác minh" mà người dùng quay lại app hoặc mở Cài đặt, thì app làm mới ID token rồi đọc lại tài khoản. Lúc §6 mục 3 cấm làm mới thì lấy lại phiên trước, xong mới làm việc này một lần.

## 4. Giao diện & Trạng thái

Bố cục, câu chữ theo page spec RD-39; bảng này chỉ ghi điều kiện chọn trạng thái.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Chưa đọc được tài khoản: ẩn dòng "Email liên hệ". Đang gọi: nút ghi "Đang lưu…", "Đang gỡ…" hoặc "Đang gửi…"; khoá ô, các nút, nút X, chạm nền, vuốt xuống và nút Quay lại của máy |
| Rỗng | `contactEmail = null`: "Chưa có" ở bên phải hàng |
| Lỗi | Theo §7. Lỗi của ô ở dưới ô; lỗi khác ngay trên nút. Giữ chữ đã gõ, nút vẫn bấm được |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." ngay trên nút. Không viết "chưa lưu được" |

| Lưu, gỡ xong (`200`, đã mở lại phiên) | Hiển thị |
|---|---|
| `PUT`, `verificationEmailSent = true` | Đóng tấm, "Đã gửi email xác minh tới {email}." |
| `PUT`, `verificationEmailSent = null` | Đóng tấm, "Đã lưu email liên hệ" |
| `PUT`, `verificationEmailSent = false` | Đổi sang tấm xem, câu "Đã lưu email nhưng chưa gửi được email xác minh." thay câu hướng dẫn. Giữ tới khi gửi lại được, đổi, gỡ, xác minh xong, phiên kết thúc, hoặc app tắt |
| `DELETE` | Đóng hộp thoại và tấm xem, "Đã gỡ email liên hệ" |
| Gửi lại, `202` | Đóng tấm, "Đã gửi lại email xác minh tới {email}." |

`{email}` và nhãn ở dòng lấy từ `account` trong phản hồi, không lấy từ ô.

Nút "Lưu email" khoá khi ô trống, hoặc email không đổi mà app không ở trạng thái cần phiên mới (§6 mục 1). So email không phân biệt hoa thường. Phiên được lấy lại khi tấm còn mở thì theo §6 mục 6, để không còn tấm ghi lỗi mà nút lại khoá.

Trình đọc màn hình: dòng đọc liền "Email liên hệ, {email}, {nhãn}"; lỗi và câu "Đang lưu…" là vùng tự đọc (`liveRegion`).

## 5. Giao diện tích hợp & Dữ liệu

Mọi lời gọi có `Authorization: Bearer <ID token>`. §2.14 không có `Idempotency-Key`: `PUT`, `DELETE` gửi lại cho cùng kết quả.

**`PUT /api/app/v1/account/me/contact-email`** (§2.14)

| Field gửi | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `email` | string | ✔ | ≤ 254 ký tự; app cắt khoảng trắng hai đầu |

**`DELETE /api/app/v1/account/me/contact-email`** (§2.14): không có body.

Cả hai trả `200 { success, data }`, `data` gồm:

| Field nhận | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `customToken` | string | — | Mở lại phiên sau **mỗi** lần `200`, hạn 1 giờ. Chỉ nằm trong bộ nhớ ở tầng data |
| `verificationEmailSent` | boolean | ✔ | `null`: lần gọi này không cần gửi thư. `false`: email đã lưu, chưa xác nhận gửi được thư |
| `account` | `Account` (§3.1) | — | App dùng `id`, `phoneNumber`, `signInMethods`, `contactEmail`, `contactEmailVerification` |

**`POST /api/app/v1/account/me/contact-email/verification`** (§2.15): header `Idempotency-Key` bắt buộc, body `{}`. Trả `202 { success, data: { sentAt: string } }`, dùng lại `EmailVerificationSentDto`.

`GET /account/me` (§2.3) đã nối, `AccountDto` đã có hai field `contactEmail*`.

**Trong app**
- `AuthRepository` thêm: lưu, gỡ, gửi lại, và mở phiên bằng `customToken` đang giữ. Hai việc "gọi §2.14" và "mở phiên" tách nhau để bỏ được bước sau khi người dùng đã đăng xuất. `customToken` không ra khỏi tầng data.
- Việc điều phối (§6 mục 1 đến 9) ở `lib/app/contact_email_session.dart`. RD-39 dùng qua `AccountScope`, không import `features/auth` (rule 03 luật 3). Thuộc tính mới của `AccountScope` là tuỳ chọn để test đang có vẫn biên dịch.
- `signInWithCustomToken` ở seam Firebase phải phân biệt token bị từ chối với lỗi tạm thời (§6 mục 5).

## 5b. Data model & Migration

n/a: không lưu xuống máy. `customToken`, email và cờ "cần phiên mới" chỉ nằm trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

1. **Trạng thái "cần phiên mới".** Lần gọi §2.14 **chưa rõ kết quả** là lần mất mạng, quá giờ, `5xx`, hoặc `200` mà app không đọc được.
   - Bật khi một lần gọi §2.14 trả `200` hoặc chưa rõ kết quả.
   - `4xx` không đổi trạng thái này: lần đó máy chủ không đổi gì, nhưng lần trước có thể đã đổi.
   - Tắt khi mở được phiên mới, khi phiên kết thúc, hoặc sau 65 phút kể từ lần gọi §2.14 gần nhất có kết quả bật nó. Lúc đó token cũ chắc chắn đã hết hạn, nên làm mới không còn gì để mất.
2. **Mỗi lúc một việc.** Lưu, gỡ, gửi lại và lấy lại phiên chạy lần lượt. Bấm nút khi đang lấy lại phiên thì chờ bước đang chạy xong rồi mới gọi, nút vẫn ghi "Đang…". Bước đó xong mà đã hết cần phiên mới thì xét theo lần bấm Lưu hoặc Gỡ đang chờ (gửi lại theo mục 8): tài khoản đã đúng như người dùng muốn (như mục 4) thì kết thúc như bấm lại thành công, không gọi thêm; chưa đúng thì gọi §2.14. Lần đọc tài khoản đang chạy (`_refresh` ở `app.dart`) phải xong trước khi gọi §2.14.
3. **Không ép làm mới ID token** khi đang gọi §2.14 hoặc đang cần phiên mới: phiên có thể đã bị huỷ, ép làm mới là mất cả token cũ còn hạn. Chặn ngay trong `_refresh`, để phủ mọi đường gọi: quay lại app, `_cancelEnding`, rời màn Xoá tài khoản, màn mở link chia sẻ. Đang lưu hoặc gỡ thì chờ việc đó xong, kể cả bước mở phiên. Sau đó còn cần phiên mới thì chạy mục 6 thay cho đọc tài khoản; hết cần thì đọc tài khoản như thường. Ngoại lệ giữ nguyên: `fetchAccount` tự làm mới một lần khi nhận `AUTH_TOKEN_EXPIRED`, vì token đã hết hạn thì không mất thêm gì.
   - Màn mở link chia sẻ đang chờ kết quả đọc tài khoản (`_recheckAccount`, TASK-195): cũng theo hai nhánh trên, nên luôn có câu trả lời. Nhánh mục 6 chờ đúng một lượt như mục 8. Lượt xong thì trả lời như đọc được tài khoản; không thành thì trả lỗi của lượt đó ngay, không chờ các lần thử lại sau, để màn hiện lỗi và nút "Thử lại". Lượt phải đóng phiên thì không trả lời, như hiện nay.
4. **Bấm lại nút khi đang cần phiên mới.** Đang giữ `customToken` và tài khoản đã đúng như người dùng muốn (ô trùng `contactEmail`, hoặc đang gỡ mà `contactEmail = null`): chỉ mở phiên lại, câu báo theo `verificationEmailSent` của chính `200` đã trả token đó. Còn lại: gọi §2.14 theo việc vừa bấm. Bắt đầu một lời gọi §2.14 mới thì bỏ ngay `customToken` đang giữ, vì lời gọi đó có thể làm nó mất tác dụng.
5. **Mở phiên bằng `customToken`.** Mỗi lần thử chờ tối đa 10 giây. Lỗi tạm thời (mất mạng, quá giờ, mã Firebase khác) thì tự thử lại một lần sau 2 giây; vẫn không được thì hiện câu mất mạng ngay trên nút. Chỉ ba mã Firebase `invalid-custom-token`, `custom-token-mismatch`, `user-disabled` là bị từ chối (mục 7). Lần đầu mở xong muộn mà chưa có lời gọi §2.14 nào mới hơn thì tính là đã có phiên. Đã có lời gọi §2.14 mới hơn thì không tính. Nếu lần mở cũ xong sau khi phiên mới đã mở, nó thay mất phiên mới: mở lại bằng `customToken` mới nhất, trong lúc đó tính là đang cần phiên mới. Vì vậy tầng data giữ `customToken` mới nhất tới khi không còn lần mở phiên nào đang chạy.
6. **Tự lấy lại phiên ở phía sau.** Chạy khi đang cần phiên mới mà người dùng đóng tấm Thêm, Đổi hoặc hộp thoại Gỡ (kể cả khi tấm xem bên dưới còn mở), hoặc lời gọi vừa rồi trả `4xx`.
   - Một lượt: đang giữ `customToken` thì mở phiên bằng token đó. Chưa có thì đọc `GET /account/me`, rồi `PUT` đúng `contactEmail` vừa đọc, hoặc `DELETE` nếu là `null`, để lấy `customToken`, rồi mở phiên.
   - Chỉ bắt đầu `GET` sau ít nhất 30 giây kể từ lúc gửi lần chưa rõ kết quả gần nhất, để không gỡ nhầm email mà máy chủ còn đang lưu (§11 A2).
   - Lượt không thành (mất mạng, `5xx`, `200` không đọc được, `4xx` khác `401` và `403 ACCOUNT_NOT_REGISTERED`): thử lại sau 1, 2, 4, 8 rồi 16 phút khi app đang mở, sau đó chỉ thử khi quay lại app. Quay lại app thì thử ngay và tính lại nhịp từ đầu.
   - Không hiện câu báo nào. Dòng "Email liên hệ" hiện theo `account` của phản hồi gần nhất (`200` của §2.14 hoặc `GET`). Câu cảnh báo chưa gửi được thư vẫn theo §4.
   - Ngoại lệ, khi tấm Thêm, Đổi hoặc hộp thoại Gỡ còn mở lúc hết cần phiên mới, **và người dùng đã bấm "Lưu email" hoặc "Gỡ" ở chính lần mở đó**. Tài khoản đã đúng như người dùng muốn (như mục 4): kết thúc như bấm lại thành công, đóng và báo theo §4 bằng `verificationEmailSent` của `200` gần nhất; hết 65 phút mà không có `200` nào thì "Đã lưu email liên hệ" hoặc "Đã gỡ email liên hệ". Chưa đúng: xoá câu mất mạng, câu lỗi máy chủ ngay trên nút, giữ chữ đã gõ, nút bấm được. Lỗi do `4xx` giữ nguyên tới khi gõ lại hoặc bấm lại. Tấm hoặc hộp thoại mới mở mà chưa bấm thì để yên, không đóng, không báo: tấm Đổi điền sẵn email đang có nên luôn trùng `contactEmail`.
   - Tấm xem đang mở luôn hiện theo `account` mới nhất. `contactEmail` thành `null` hoặc dòng "Email liên hệ" bị ẩn thì đóng tấm xem, không báo. Trừ khi hộp thoại Gỡ còn mở ở trên, hoặc đang gỡ, đang gửi lại: chưa đóng, chờ việc đó xong hoặc hộp thoại đóng, rồi đóng một lần và báo theo §4, §7 và ngoại lệ ở trên.
   - Lượt chạy do quay lại app hoặc mở Cài đặt, xong mà email còn `unverified`: đọc tài khoản có làm mới token một lần (FR-T175-6). `PUT` lại email đang có không làm máy chủ ghi nhận đã xác minh; chỉ `GET /account/me` bằng token mang `email_verified` mới làm việc đó.
7. **Phiên bị từ chối.** `401` có mã phiên (§7), hoặc `customToken` bị từ chối: đóng phiên theo đường hết hạn đang có, giữ dữ liệu trong máy. Màn Đăng nhập có dải "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." và ô điền sẵn số. Điền sẵn áp cho mọi lần hết phiên của tài khoản số khi app còn giữ số trong bộ nhớ (§11 A5). `403 ACCOUNT_NOT_REGISTERED`: đóng phiên như `_endSessionOn` đang làm giữa phiên, không kèm câu hết phiên, và mở thẳng ô đăng nhập thay cho trang chào (Sang chốt 01/01/2027, §11 Q3). Áp cho mọi loại tài khoản và mọi lời gọi đi qua `_endSessionOn` giữa phiên. Ô để trống. Chỉ áp cho lần về Đăng nhập đó: vào lại app rồi đăng xuất thì vẫn về trang chào. Lúc khởi động giữ nguyên như hiện nay (có dải hết phiên).
8. **Gửi lại email, xoá tài khoản khi đang cần phiên mới.** Lấy lại phiên trước, đúng một lượt mục 6, chờ bước đang chạy và phần còn lại của 30 giây nếu có. Xong thì mới gọi §2.15 hoặc §2.9.
   - Lượt đó không thành: báo lỗi ngay ở chỗ đang bấm (gửi lại: ngay trên nút; xoá: như xoá không thành công, nhưng không bật `_deletionUnclear` ở `app.dart` và ở tầng data, vì §2.9 chưa được gọi), không gọi §2.15, §2.9, và mục 6 chạy tiếp ở phía sau.
   - Lượt đó nhận `401` hoặc `403 ACCOUNT_NOT_REGISTERED`: theo mục 7. Với xoá tài khoản, lượt này chạy trước khi `_guardSessionEnd` bật `_ending`, nếu không `_closeSession` sẽ bỏ qua.
   - Lý do không gọi thẳng §2.9: phiên có thể đã bị huỷ, app chỉ còn token cũ và không làm mới được. Token đó hết hạn thì lần gọi đầu nhận `401` và không xoá được gì. Nếu lần đầu mất kết nối hoặc gặp lỗi máy chủ, gọi lại nhận `401 AUTH_TOKEN_*` thì app coi là đã xoá (`account-api.md` v1.2.1 §2.9), trong khi ở đây có thể chỉ là token cũ hết hạn.
9. **Đăng xuất và kết thúc phiên.**
   - Bấm Đăng xuất: dừng hẹn giờ và bỏ kết quả của lời gọi §2.14, §2.3, §2.15 đang chạy. Đang mở phiên bằng `customToken` thì chờ tối đa 5 giây rồi đăng xuất.
   - Lần mở phiên xong muộn sau khi đã đăng xuất: tầng data đóng phiên đó ngay. Lần đăng nhập kế tiếp chờ việc này xong mới bắt đầu, để không đóng nhầm phiên mới.
   - `200` của §2.14 về sau khi đã đăng xuất: tầng data không giữ `customToken`.
   - Đăng xuất lỗi, người dùng còn ở lại: giữ `customToken` và trạng thái cần phiên mới, chạy mục 6.
   - Mọi đường kết thúc phiên (đăng xuất, hết hạn, xoá tài khoản, đổi tài khoản) dọn hẹn giờ, trạng thái cần phiên mới, `customToken`, khoá gửi lại và câu cảnh báo chưa gửi được thư.
10. **`Idempotency-Key` của §2.15** sinh khi bấm, giữ khi mất mạng, quá giờ hoặc `409 COMMON_IDEMPOTENCY_IN_PROGRESS`; lần khác thì sinh khoá mới. Đổi hoặc gỡ email thì bỏ khoá cũ.
11. **Tài khoản đổi ở máy khác.** `ACCOUNT_CONTACT_EMAIL_NOT_SET`, `ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`: đọc lại tài khoản rồi cập nhật dòng.
12. **Khối tài khoản ở đầu Cài đặt không đổi:** vẫn là số dạng che, không có dải nhắc xác minh và nhãn của email liên hệ.
13. Không log email, `customToken`, ID token, số điện thoại (NFR-02). Màn log ở bản dev, staging phải che `customToken`, `email`, `contactEmail`. Thêm khoá `contactemail` vào `DebugLogRedactor.defaultExactKeys`: hiện khoá này chỉ được che theo dạng email, nên email có dấu nháy hoặc chữ có dấu còn lộ phần đầu.

## 7. Xử lý lỗi

Ô nhập (kiểm trên máy): sai dạng thì "Email không đúng định dạng.", cùng luật với ô email ở Đăng ký; ô không nhận quá 254 ký tự. Gõ lại thì lỗi mất.

| error_code | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `ACCOUNT_EMAIL_INVALID` | 422 | Email không đúng định dạng. · Invalid email format. | Dưới ô |
| `ACCOUNT_CONTACT_EMAIL_IN_USE` | 409 | Email này đã được dùng cho tài khoản khác. · This email is already used by another account. | Dưới ô, giữ email đang có |
| `ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE` | 409 | Tài khoản này dùng email đăng nhập, không cần email liên hệ. · This account already signs in with an email. | Đóng tấm, §6 mục 11, ẩn dòng, snackbar `messageVi` |
| `ACCOUNT_CONTACT_EMAIL_NOT_SET` | 409 | Bạn chưa thêm email liên hệ. · No contact email has been added. | Gửi lại: đóng tấm, §6 mục 11, dòng về "Chưa có", snackbar `messageVi` |
| `ACCOUNT_EMAIL_ALREADY_VERIFIED` | 409 | Email đã được xác minh. · Email is already verified. | Gửi lại: đóng tấm, đổi nhãn thành "Đã xác minh" ngay trên máy, không đọc lại tài khoản, snackbar `messageVi` |
| `ACCOUNT_EMAIL_SEND_FAILED` | 503 | Chưa gửi được email, vui lòng thử lại. · Could not send the email, please retry. | Gửi lại: ngay trên nút |
| `COMMON_RATE_LIMITED` | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. · Too many requests, please retry later. | Ngay trên nút |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. · The previous request is still being processed. | Gửi lại: ngay trên nút, giữ khoá |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. · Service temporarily unavailable. | Ngay trên nút; ở §2.14 tính là chưa rõ kết quả |
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. · Please confirm you are 18+ and accept the terms to continue. | Không dùng câu này: §6 mục 7 |
| `AUTH_TOKEN_*`, `AUTH_SESSION_REVOKED` | 401 | theo contract §4.1 | §6 mục 7 |
| `4xx` khác | — | `messageVi` của phản hồi | Ngay trên nút; ở §2.14 là lần đó không đổi gì |
| Quá giờ, `5xx` khác | — | Câu lỗi chung sẵn có của app | Ngay trên nút; ở §2.14 tính là chưa rõ kết quả |

`4xx` ở §2.14 khi đang cần phiên mới: vẫn hiện đúng chỗ như bảng, đồng thời lấy lại phiên theo §6 mục 6.

## 8. NFR liên quan

- NFR-02: §6 mục 13. NFR-10: bốn trạng thái ở §4. NFR-13: §6 mục 10.
- NFR-11: ba tấm và hộp thoại ở cỡ chữ 130%, máy 360 × 640, có bàn phím thì không tràn và nút vẫn thấy; vùng chạm ít nhất 48dp.

## 9. Acceptance Criteria (EARS)

- **AC-T175-1** — WHEN tài khoản email hoặc Google mở Cài đặt, THE SYSTEM SHALL không hiện dòng "Email liên hệ". (AC-TK-92.1)
- **AC-T175-2** — WHEN người dùng lưu email hợp lệ và máy chủ trả `200`, THE SYSTEM SHALL mở lại phiên bằng `customToken`, hiện email với nhãn "Chưa xác minh" và báo theo `verificationEmailSent`. (AC-TK-92.2)
- **AC-T175-3** — IF email đã thuộc tài khoản khác, THEN THE SYSTEM SHALL báo "Email này đã được dùng cho tài khoản khác." dưới ô và giữ email đang có. (AC-TK-92.3)
- **AC-T175-4** — WHEN người dùng xác nhận gỡ và máy chủ trả `200`, THE SYSTEM SHALL mở lại phiên và đưa dòng về "Chưa có". (AC-TK-92.4)
- **AC-T175-5** — WHEN lưu hoặc gỡ xong, THE SYSTEM SHALL giữ người dùng ở Cài đặt, vẫn đang đăng nhập, và lần làm mới phiên kế tiếp thành công. (AC-TK-92.5)
- **AC-T175-6** — IF đang cần phiên mới mà người dùng đóng tấm, THEN THE SYSTEM SHALL tự lấy lại phiên theo §6 mục 6 mà không ép làm mới token cũ.
- **AC-T175-7** — WHILE đang lưu, gỡ hoặc gửi lại, THE SYSTEM SHALL không cho đóng tấm.
- **AC-T175-8** — IF phiên bị từ chối, THEN THE SYSTEM SHALL về Đăng nhập, báo hết phiên và điền sẵn số.
- **AC-T175-9** — WHEN người dùng bấm "Gửi lại email xác minh" và máy chủ trả `202`, THE SYSTEM SHALL báo đã gửi tới email đó.
- **AC-T175-10** — WHEN người dùng xác minh trên trình duyệt rồi quay lại app, THE SYSTEM SHALL đổi nhãn thành "Đã xác minh".
- **AC-T175-11** — IF người dùng đăng xuất khi đang lấy lại phiên, THEN THE SYSTEM SHALL không để phiên đó mở lại sau khi đã đăng xuất.
- **AC-T175-12** — IF chưa lấy lại được phiên mà người dùng xoá tài khoản, THEN THE SYSTEM SHALL không báo đã xoá và không gọi §2.9.
- **AC-T175-13** — IF đang cần phiên mới mà màn mở link chia sẻ yêu cầu đọc lại tài khoản, THEN THE SYSTEM SHALL lấy lại phiên một lượt rồi trả lời màn đó, không để màn chờ mãi.
- **AC-T175-14** — WHEN phiên được lấy lại ở phía sau mà tấm hoặc hộp thoại người dùng đã bấm lưu, gỡ còn mở, THE SYSTEM SHALL đóng và báo kết quả nếu tài khoản đã đúng như người dùng muốn, nếu chưa thì xoá câu mất mạng và cho bấm lại.
- **AC-T175-15** — IF máy chủ trả `403 ACCOUNT_NOT_REGISTERED` giữa phiên, THEN THE SYSTEM SHALL đóng phiên và mở thẳng ô đăng nhập, không có câu hết phiên.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T175-1 | data | Lưu ` an@example.com `: `200` với `verificationEmailSent` là `true`, `false`, `null` | Body chỉ có `email = an@example.com`; không có `Idempotency-Key`; ba giá trị trả ra đúng |
| TC-T175-2 | data | Gỡ: `200`; mở phiên | `DELETE` không body; `signInWithCustomToken` nhận đúng token; không có hàm nào trả `customToken` ra ngoài |
| TC-T175-3 | data | §2.14 trả `409`, `422`, `503`, `401`; `200` thiếu `customToken` | `ApiFailure` đúng mã hai ca đầu; `ServerFailure`; `UnauthenticatedFailure`; `ServerFailure`. Không ca nào gọi `signInWithCustomToken` |
| TC-T175-4 | data | Lưu xong chưa mở phiên rồi `signOut`; `signOut` khi `PUT` đang chạy, `200` về sau; `signOut` lỗi SDK; mở phiên xong sau khi đã `signOut` rồi đăng nhập bằng số khác | Hai ca đầu mở phiên không gọi `signInWithCustomToken`; ca ba vẫn mở được bằng token đang giữ; ca cuối phiên cũ bị đóng trước, phiên của số mới còn nguyên |
| TC-T175-5 | widget | RD-39 với tài khoản số chưa có email; có email chưa xác minh; đã xác minh; tài khoản email; Google; chưa đọc được tài khoản | "Chưa có"; email và "Chưa xác minh"; email và "Đã xác minh"; ba ca sau không có dòng |
| TC-T175-6 | widget | Tấm Thêm: ô trống; `an@`; 255 ký tự; đổi email mà giữ nguyên, khác hoa thường | Nút khoá; "Email không đúng định dạng." và không gọi máy chủ; ô chỉ giữ 254 ký tự; nút khoá |
| TC-T175-7 | widget | Lưu: `true`; `null`; `false` | Ba kết quả ở bảng thứ hai §4. Ca `false`: đóng rồi mở lại tấm vẫn còn câu cảnh báo, gửi lại được thì mất |
| TC-T175-8 | widget | Lưu: `409 ACCOUNT_CONTACT_EMAIL_IN_USE`; gõ lại | Câu lỗi dưới ô, tấm còn mở, dòng giữ email cũ; lỗi mất |
| TC-T175-9 | widget | Đang lưu, đang gỡ, đang gửi lại: bấm X, chạm nền, vuốt xuống, Quay lại của máy, bấm nút lần hai | Tấm còn mở; chỉ một lời gọi |
| TC-T175-10 | widget | Gỡ: "Huỷ"; "Gỡ" rồi `200`; "Gỡ" mất mạng | Không gọi; dòng "Chưa có", "Đã gỡ email liên hệ"; hộp thoại còn mở, câu mất mạng ngay trên nút |
| TC-T175-11 | widget | Gửi lại: `202`; `429`; `503 ACCOUNT_EMAIL_SEND_FAILED`; `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`; `409 ACCOUNT_CONTACT_EMAIL_NOT_SET` | Đóng tấm, "Đã gửi lại email xác minh tới {email}."; hai câu §7 ngay trên nút, tấm còn mở; đóng tấm, nhãn "Đã xác minh", không gọi `GET`; đóng tấm, gọi `GET`, dòng "Chưa có" |
| TC-T175-12 | app | Gửi lại mất mạng rồi bấm lại; `202` rồi bấm lần mới | Cùng khoá; khoá mới |
| TC-T175-13 | app | Lưu quá giờ, bấm lại, `200` với `null` | `PUT` hai lần cùng email; mở phiên một lần; "Đã lưu email liên hệ"; không gọi `fetchAccount(forceRefresh: true)` trước khi có phiên |
| TC-T175-14 | app | Lưu quá giờ rồi đóng tấm; `GET` trả `contactEmail = a@example.com`; lặp lại với `null` | Trước 30 giây không gọi gì; sau đó `PUT a@example.com`; ca sau `DELETE`; đều mở phiên, không snackbar |
| TC-T175-15 | app | Như TC-T175-14, `GET` mất mạng mãi; rồi quay lại app | Thử lại sau 1, 2, 4, 8, 16 phút rồi thôi; quay lại app thì thử ngay; không ép làm mới token |
| TC-T175-16 | app | Lưu quá giờ, bấm lại nhận `409 ACCOUNT_CONTACT_EMAIL_IN_USE` | Lỗi dưới ô; phía sau đọc tài khoản, `PUT` email đang có, mở phiên |
| TC-T175-17 | app | `409`, `429` ngay lần đầu, rồi quay lại app | Câu §7 đúng chỗ; không lấy lại phiên; đọc tài khoản có làm mới token như thường |
| TC-T175-18 | app | `200`, mở phiên mất mạng hai lần; bấm lại nút; lặp lại nhưng đóng tấm | Lần hai cách 2 giây; câu mất mạng; bấm lại chỉ mở phiên, `PUT` vẫn một lần; đóng tấm thì dòng hiện email mới, phía sau mở phiên bằng token đang giữ, không gọi `GET` |
| TC-T175-19 | app | `PUT a` `200`, mở phiên mất mạng; sửa ô, `PUT b` nhận `409`; lặp lại với `PUT b` quá giờ rồi đóng tấm | Cả hai ca không ép làm mới token khi quay lại app và không mở phiên bằng token của `PUT a`; sau 30 giây (ca hai) `GET`, `PUT` email đang có, mở phiên bằng token mới |
| TC-T175-20 | app | `401` khi lưu, gỡ, gửi lại, khi lấy lại phiên ở phía sau; `customToken` bị từ chối; `403 ACCOUNT_NOT_REGISTERED` khi lưu | Năm ca đầu ở Đăng nhập, dải hết phiên, ô có số, dữ liệu trong máy còn khi đăng nhập lại đúng số; ca cuối ở Đăng nhập, không có dải |
| TC-T175-21 | app | Đăng xuất khi: đang chờ 30 giây; `PUT` ở phía sau đang chạy; đang mở phiên. Rồi đăng nhập tài khoản số khác | Không gọi thêm; kết quả về muộn bị bỏ; `signOut` gọi sau khi mở phiên xong hoặc sau 5 giây; tài khoản mới không thấy câu cảnh báo của tài khoản cũ |
| TC-T175-22 | app | Xoá tài khoản khi đang cần phiên mới: lấy lại được; mất mạng; `401` | Gọi §2.9 sau khi mở phiên; không gọi §2.9, màn báo lỗi, vẫn đăng nhập, không ép làm mới token; ở Đăng nhập với dải hết phiên, không báo đã xoá |
| TC-T175-23 | app | Gửi lại khi đang cần phiên mới: lấy lại được; mất mạng | §2.15 gọi sau khi mở phiên; câu mất mạng ngay trên nút, nút bấm được, không gọi §2.15 |
| TC-T175-24 | app | Email chưa xác minh: quay lại app; mở Cài đặt; `GET` trả `verified` | Làm mới token rồi mới `GET`; nhãn "Đã xác minh". Đã xác minh rồi thì mở Cài đặt không gọi thêm |
| TC-T175-25 | app | Đang có lần đọc tài khoản chạy mà bấm "Lưu email" | `PUT` chỉ gửi sau khi lần đọc xong; lần đọc cũ không đè `account` mới |
| TC-T175-26 | app | Cần phiên mới đã 65 phút, quay lại app | Đọc tài khoản có làm mới token như thường |
| TC-T175-27 | widget | Các tấm, hộp thoại: cỡ chữ 130%, 360 × 640, có bàn phím, email dài 254 ký tự, giao diện sáng và tối | Không tràn; nút thấy được và cao ≥ 48; dòng cắt "…", tấm xem xuống dòng |
| TC-T175-28 | widget | Trình đọc màn hình: dòng email chưa xác minh; lỗi trên nút | Nhãn "Email liên hệ, {email}, Chưa xác minh"; lỗi là `liveRegion` |
| TC-T175-29 | widget | RD-71 khi hết phiên của tài khoản số; của tài khoản email | Ô có số và dải hết phiên, không có câu "Hãy đăng nhập bằng mật khẩu mới…"; ca sau như trước phiếu này |
| TC-T175-30 | core | `signInWithCustomToken` ném `invalid-custom-token`, `custom-token-mismatch`, `user-disabled`; `too-many-requests`, `internal-error`, ngoại lệ lạ | Ba ca đầu phân biệt được là bị từ chối; ba ca sau là lỗi tạm thời. Câu lỗi ở Đăng nhập bằng số giữ nguyên |
| TC-T175-31 | core | Bộ lọc log với phản hồi §2.14 và body `PUT` | Không còn `customToken`, email ở kết quả |
| TC-T175-32 | app | Đang cần phiên mới, mở link chia sẻ mà `by-link` trả `401`: lượt mục 6 lấy lại được phiên; mất mạng; nhận `401` | Không gọi `fetchAccount(forceRefresh: true)` trước khi có phiên. Hai ca đầu màn hết chờ, hiện lỗi và "Thử lại", bấm lại thì gọi lại `by-link`; ca ba về Đăng nhập với dải hết phiên |
| TC-T175-33 | widget | RD-39 với tài khoản số: chưa có email; có email dài 254 ký tự, chưa xác minh; cỡ chữ 130%, rộng 360 | Hàng một dòng, "Chưa có" ở bên phải; hàng hai dòng, email cắt "…", nhãn hiện đủ ở bên phải; hàng nằm ngay dưới "Hồ sơ du lịch"; không tràn |
| TC-T175-34 | app | Lưu quá giờ, tấm còn mở, quay lại app và lấy lại được phiên: `GET` trả đúng email trong ô; trả email cũ. Gỡ quá giờ, hộp thoại còn mở: `GET` trả `null`; còn email | Đóng tấm, "Đã lưu email liên hệ"; tấm còn mở, giữ chữ, hết câu lỗi, nút bấm được; đóng hộp thoại, "Đã gỡ email liên hệ"; hộp thoại còn mở, hết câu lỗi, nút bấm được |
| TC-T175-35 | app | `PUT` `200` với `true`, mở phiên mất mạng hai lần, bấm lại thì mở được; lặp lại với `false` | "Đã gửi email xác minh tới {email}."; đổi sang tấm xem với câu chưa gửi được thư. `PUT` vẫn một lần ở cả hai ca |
| TC-T175-36 | app | Đang cần phiên mới, email chưa xác minh, quay lại app: lấy lại được phiên, `GET` sau đó trả `verified`; lặp lại với email đã xác minh | `fetchAccount(forceRefresh: true)` đúng một lần, sau khi đã mở phiên, nhãn "Đã xác minh"; ca sau không gọi |
| TC-T175-37 | app | Đang gọi `PUT` mà màn mở link chia sẻ yêu cầu đọc lại tài khoản: `PUT` nhận `409`; `PUT` nhận `200` và mở được phiên | Không đọc tài khoản khi `PUT` chưa xong; xong thì đọc như thường, màn hết chờ ở cả hai ca |
| TC-T175-38 | core | Bộ lọc log với `contactEmail` là `o'brien@example.com`, `nguyễn@example.com` | Cả giá trị thành `***`, không còn phần nào của email |
| TC-T175-39 | app | Lưu quá giờ, đóng tấm, mở lại tấm Đổi (điền sẵn email đang có) mà chưa bấm gì; phía sau lấy lại được phiên | Tấm còn mở, chữ trong ô giữ nguyên, không snackbar |
| TC-T175-40 | app | Đọc lại tài khoản giữa phiên nhận `403 ACCOUNT_NOT_REGISTERED`: tài khoản email; tài khoản số | Cả hai ở trang Đăng nhập có ô nhập, không phải trang chào; không có dải hết phiên; ô trống. Đăng nhập lại rồi đăng xuất: về trang chào |
| TC-T175-41 | app | Gỡ quá giờ, bấm "Huỷ", tấm xem còn mở; phía sau `GET` trả `null`, `DELETE` `200`, mở được phiên | Tấm xem đóng, dòng "Chưa có", không snackbar |
| TC-T175-42 | app | Mở phiên bằng token A treo quá 10 giây hai lần; lưu email khác nhận token B, mở xong; lần mở bằng A mới về | Mở lại bằng token B; phiên cuối cùng là của B, không về Đăng nhập |
| TC-T175-43 | app | Bấm "Lưu email" khi phía sau đang mở phiên (`200` của lượt đó có `verificationEmailSent = null`), mở được: ô trùng `contactEmail`; ô khác | Không gọi `PUT`, đóng tấm, "Đã lưu email liên hệ"; `PUT` một lần với email trong ô |
| TC-T175-44 | app | Xoá tài khoản khi đang cần phiên mới, lượt lấy lại phiên mất mạng; sau đó đọc lại tài khoản nhận `401` | Về Đăng nhập với dải hết phiên, không kẹt ở màn Xoá tài khoản |
| TC-T175-45 | app | Gỡ quá giờ, bấm "Huỷ", bấm "Gửi lại email xác minh"; lượt lấy lại phiên đọc được `null`, §2.15 trả `409 ACCOUNT_CONTACT_EMAIL_NOT_SET` | Tấm chỉ đóng một lần, còn ở Cài đặt, dòng "Chưa có", snackbar `messageVi` |

SP-45 trên máy thật với staging. Giữ nguyên giá trị kỳ vọng của mọi test cũ.

## 11. Giả định & Câu hỏi mở

- **ESC — Đã đóng:** `account-api.md` v1.3.1 đã ký, afp-app ACK CASC-E-051, staging trả đủ ba khoá của §5.
- **Q1 của CR-021 — Đã đóng (Bình, 30/12/2026):** `409` chỉ trả khi Firebase chưa đổi gì; đã đổi rồi khôi phục thì luôn `503`. §6 mục 1 và TC-T175-17 giữ nguyên.
- **Q2 của CR-021 — Đã đóng (Bình, 30/12/2026):** phiên mở bằng `customToken` cấp trước lần đặt lại mật khẩu nhận `401 AUTH_SESSION_REVOKED`, đi theo §6 mục 7.
- **Q3 — Đã đóng (Sang chốt 01/01/2027):** `403 ACCOUNT_NOT_REGISTERED` giữa phiên thì mở thẳng ô đăng nhập, không dừng ở trang chào RD-71a. TC-T175-20 giữ nguyên chữ, "ở Đăng nhập" là trang có ô nhập. `AuthScreen.initialPage` đã có sẵn nên chỉ sửa `app.dart`. Thay phần "về trang chào" của TASK-018 Q7; phần không kèm câu hết phiên giữ nguyên.
- **A1 — Tắt hẳn app khi chưa lấy lại được phiên.** App không ghi việc này xuống máy, nên người dùng có thể phải đăng nhập lại trong tối đa 1 giờ. Đăng nhập lại là hết.
- **A2 — Các mốc giờ là suy luận, chưa đo.** 30 giây để lần `PUT` chưa rõ kết quả kịp xong ở máy chủ: Backend đổi email ở Firebase và lưu trong cùng giao dịch, app cắt ở 30 giây. Mốc này không liên quan tới thời gian gửi thư, thư gửi sau khi đã lưu. 65 phút là hạn 1 giờ của ID token cộng 5 phút.
- **A3 — Bấm liên kết xác minh không làm mất phiên.** Backend đo trên staging với Firebase thật 30/12/2026 (issue #172). SP-45 kiểm lại trên máy thật.
- **A4 — Máy khác phải đăng nhập lại.** Cùng lần đo: phiên cũ ở máy đang dùng và máy thứ hai làm mới đều nhận `400 TOKEN_EXPIRED`; `PUT` lại đúng email đang có thì phiên đang mở không bị huỷ. SP-45 kiểm lại trên máy thật.
- **A5 — Điền sẵn số cho mọi lần hết phiên của tài khoản số**, không riêng email liên hệ: RD-71f đã vẽ email điền sẵn khi hết phiên, phiếu này làm phần của số. Tắt hẳn app rồi mở lại thì không còn số để điền, vì số không lưu xuống máy.
- **A6 — Không có thư viện báo có mạng lại.** Page spec ghi "thử lại khi có mạng hoặc khi quay lại app"; phiếu này thử theo nhịp giãn dần và khi quay lại app, không thêm package.
- **A7 — Kịch trần ngân sách.** 24 file, 6 FR, 3 endpoint; ~8h không còn phần dư. Lúc code mà vượt trần thì dừng, tách FR-T175-4, FR-T175-6 (gửi lại thư, nhãn sau xác minh) thành phiếu nối tiếp.
- **A8 — Chưa thử với Firebase thật:** thư gửi lỗi (`verificationEmailSent = false`) và `503` giữa chừng khi đổi email. Backend mới có test tự động cho hai ca này. `false` là chưa xác nhận gửi được, nên thư có thể vẫn tới.
- **A9 — PRD còn ghi AC-TK-92.5 chờ B-39** ở hai chỗ (FR-TK-92 và bảng truy vết). B-39 đã đóng 31/12/2026; PR app của phiếu này bỏ hai ghi chú đó, không đổi nội dung AC.

## 12. Files to Create/Modify

- `lib/app/contact_email_session.dart` — tạo mới (điều phối lưu, gỡ, gửi lại, lấy lại phiên)
- `lib/app/account_scope.dart` — sửa (email liên hệ và các việc cho RD-39)
- `lib/app/app.dart` — sửa (`_refresh`, đăng xuất, xoá tài khoản, số điền sẵn khi hết phiên)
- `lib/features/auth/domain/auth_models.dart` — sửa
- `lib/features/auth/domain/auth_repository.dart` — sửa
- `lib/features/auth/data/auth_api.dart` — sửa
- `lib/features/auth/data/dto/auth_dto.dart` — sửa
- `lib/features/auth/data/dto/auth_dto.freezed.dart` — sửa (sinh lại)
- `lib/features/auth/data/dto/auth_dto.g.dart` — sửa (sinh lại)
- `lib/features/auth/data/remote_auth_repository.dart` — sửa
- `lib/features/auth/presentation/auth_screen.dart` — sửa (số điền sẵn khi hết phiên)
- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `lib/features/profile/presentation/sheets/contact_email_sheets.dart` — tạo mới (gọi thẳng `showModalBottomSheet` với `enableDrag: false`, như `budget_sheet.dart`; không sửa `app_widgets.dart`)
- `lib/core/l10n/strings.dart` — sửa
- `test/app/contact_email_session_test.dart` — tạo mới (gồm các ca đăng xuất của TC-T175-21)
- `test/app/phone_session_test.dart` — sửa (thêm ca)
- `test/features/auth/data/remote_auth_repository_test.dart` — sửa (thêm ca)
- `test/features/auth/presentation/auth_screen_phone_test.dart` — sửa (thêm ca)
- `test/features/profile/presentation/contact_email_sheets_test.dart` — tạo mới
- `test/features/profile/presentation/settings_account_card_test.dart` — sửa (thêm ca)
- `lib/core/firebase/firebase_identity_client.dart` — sửa (mã từ chối của `customToken`)
- `test/core/firebase/firebase_identity_client_test.dart` — sửa (thêm ca)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (thêm một khoá, §6 mục 13)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa (thêm ca §6 mục 13)
