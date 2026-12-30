# CR-021 · Đổi email liên hệ mà vẫn giữ phiên đăng nhập

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Sang chọn phương án A ngày 30/12/2026; Bình (Backend TL) chốt Q1, Q2 cùng ngày; phần contract chờ Sang duyệt ở PR travel-spec 257.** Phiếu này chưa sửa contract: `account-api.md` v1.2.1 vẫn có hiệu lực cho tới khi PR sửa contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 30/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 30/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng. Chặn app TASK-175 (email liên hệ, màn RD-39) |
| **Nấc vào** (`WORKFLOW.md` §8) | L3: đổi API contract |
| **Hệ bị chạm** | afp-backend (sửa mã) · afp-app (chưa gọi route này) · afp-design (mục email liên hệ ở RD-39 chưa vẽ) · ecosystem (contract) |
| **Contract đổi?** | có: `account-api.md` v1.2.1 → v1.3, §2.14; **phá vỡ** (đổi hình dạng `200`) |
| **Feature / mã BRD liên quan** | F-92 · FR-TK-92 (AC-TK-92.2, AC-TK-92.5) · ADR-E06 sửa 16/12/2026 P4 · Backend TASK-045 · travel-backend issue #172 |

## 1. Cần gì

Người dùng đăng ký bằng số điện thoại thêm, đổi hoặc gỡ email liên hệ xong thì vẫn đang đăng nhập trên máy đó, và thư xác minh được gửi ngay ở lần thêm đầu tiên.

## 2. Vì sao

Thử bằng API trên staging với Firebase thật ngày 30/12/2026, hiện nay không đạt cả hai. Chạy hai lượt; dòng gửi lại thư bằng token cũ chỉ đo ở lượt hai.

| Bước | Kết quả đo |
|---|---|
| `PUT /account/me/contact-email` | `503 ACCOUNT_EMAIL_SEND_FAILED`, nhưng email **đã lưu** |
| Sau `PUT`: làm mới phiên | Firebase trả `400 TOKEN_EXPIRED` |
| Sau `PUT`: gửi lại thư (§2.15) bằng token cũ | `503 ACCOUNT_EMAIL_SEND_FAILED` |
| Đăng nhập lại rồi gửi lại thư (§2.15) | `202` |
| `DELETE /account/me/contact-email` | `200`, phiên cũng bị huỷ |

**Nguyên nhân.** Firebase huỷ phiên khi email của người dùng đổi (đo trên một phiên; tài liệu Firebase nói mọi phiên). Backend lại gửi thư bằng ID token của chính request đó, cấp trước lúc đổi, nên Firebase từ chối. TASK-045 §6 ghi "Đổi email ở Firebase không thu hồi phiên"; kết quả đo cho thấy câu này sai.

**Không làm** thì người dùng thêm email xong thấy báo lỗi, rồi bị đăng xuất ở lần làm mới phiên kế tiếp (trong vòng 1 giờ). TASK-175 không làm được đúng AC-TK-92.5.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Bình (Backend TL): đồng ý, 30/12/2026 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Bình phản biện đề xuất của Sang |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | `account-api.md` §2.14 đổi hình dạng `200`. Cần dòng CASC-E mới và afp-app ACK **trước** khi merge. Chưa có bản app nào gọi §2.14 |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không: không thu thêm dữ liệu, không thêm quyền |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (chọn) | §2.14 trả thêm `customToken` cấp sau khi đổi email; app dùng nó mở lại phiên ngầm. Backend gửi thư bằng token mới | Sau khi contract ký | Backend: khoảng 1 giờ, chưa tính chờ duyệt (TASK-185). App: trong TASK-175 | Các máy khác của tài khoản phải đăng nhập lại |
| **B** | Không đổi email ở Firebase; Backend tự gửi thư và tự làm liên kết xác minh | Dài hơn A: phải chọn dịch vụ gửi thư trước | Thêm dịch vụ gửi thư, mẫu thư, trang xác minh; sửa ADR-E06 P4 | Thêm một nhà cung cấp phải vận hành |
| **C** | Giữ nguyên; app bắt đăng nhập lại sau khi đổi email | Ngay | Nhỏ | Trái AC-TK-92.5; thư lần đầu vẫn không gửi được |

### Chi tiết phương án A: chữ đề xuất cho §2.14 (v1.3)

> ### 2.14 `PUT` · `DELETE /api/app/v1/account/me/contact-email` — email liên hệ (từ v1.0, đổi phản hồi ở v1.3)
>
> - **Phủ:** ADR-E06 sửa 16/12/2026 P4. Chỉ tài khoản `phone_password`; tài khoản email hoặc Google ⇒ `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`.
> - **Auth:** Bearer.
> - **Response `200`** (cả `PUT` và `DELETE`):
>
>   ```json
>   { "customToken": "<string>", "verificationEmailSent": true, "account": { } }
>   ```
>
>   | Field | Kiểu | Ý nghĩa |
>   |---|---|---|
>   | `customToken` | string, luôn có | Cấp **sau** khi đổi email. App đăng nhập lại IdP bằng token này, vì IdP đã huỷ phiên cũ |
>   | `verificationEmailSent` | boolean, null được | `true` đã gửi thư · `false` email đã lưu nhưng chưa gửi được thư · `null` lần gọi này không cần gửi thư (`DELETE`, `PUT` cùng email đang có) |
>   | `account` | `Account` | Tài khoản sau khi đổi |
>
> - **`PUT`** body `{ "email": "<≤ 254 ký tự>" }`: lưu `contactEmail` mới, `contactEmailVerification = unverified`, IdP gửi thư xác minh. Email đã thuộc tài khoản khác ⇒ `409 ACCOUNT_CONTACT_EMAIL_IN_USE` (chỉ báo trùng, không nói thuộc ai). Sai định dạng ⇒ `422 ACCOUNT_EMAIL_INVALID`. Cùng email đang có ⇒ `200`, không gửi thư, vẫn trả `customToken`.
> - **`DELETE`:** `contactEmail = null`, `contactEmailVerification = null`. Không có email liên hệ ⇒ vẫn `200` và vẫn trả `customToken`.
> - **`409`, `422`:** lần gọi này không đổi email, không huỷ phiên.
> - **Không gửi được thư vẫn là `200`** với `verificationEmailSent = false`. §2.14 không còn trả `503 ACCOUNT_EMAIL_SEND_FAILED`, cũng không trả `429` vì IdP báo vượt hạn mức gửi thư.
> - **Gửi lại thư:** App hiện nút gửi lại khi `account.contactEmailVerification = unverified`, không dựa vào `verificationEmailSent`. Gọi §2.15 bằng ID token lấy **sau** khi mở phiên bằng `customToken`; token cũ sẽ bị IdP từ chối.
> - **`503 COMMON_SERVICE_UNAVAILABLE` hoặc mất phản hồi:** email có thể đã đổi hoặc chưa, phiên có thể đã bị huỷ. App gọi lại §2.14 bằng ID token cũ khi token còn hạn để lấy `customToken`. Gọi lại mà nhận `409` hoặc `422` thì phiên vẫn có thể đã mất từ lần trước: App đọc `GET /me` bằng token cũ, rồi `PUT` đúng email đang có, hoặc `DELETE` nếu chưa có email, để lấy `customToken`. Token hết hạn ⇒ đăng nhập lại bằng §2.12.
> - **Máy khác** của cùng tài khoản phải đăng nhập lại khi ID token đang giữ hết hạn (tối đa 1 giờ).
> - Email liên hệ **không** dùng để đăng nhập.

§2.15 giữ nguyên hình dạng và mã lỗi, chỉ thêm điều kiện về ID token như trên.

### Phần Backend phải giữ đúng

1. Đổi `customToken` lấy ID token mới qua REST `accounts:signInWithCustomToken`, rồi gọi `sendOobCode` bằng token đó. Một trong hai lời gọi lỗi hoặc quá hạn ⇒ `200`, `verificationEmailSent = false`.
2. Đặt trần thời gian cho cả hai lời gọi. Bộ gửi thư hiện cho 3 giây nối và 10 giây đọc mỗi lời gọi, hai lời gọi có thể tới khoảng 26 giây; app cắt ở 30 giây.
3. Token cũ còn hạn phải gọi lại được §2.14. Vì vậy §2.14 không đặt `sessions_valid_after`, và Backend vẫn không bật `checkRevoked`.
4. Không ghi `customToken`, ID token, email vào log.

### Điểm Bình đã quyết (30/12/2026)

Q1: theo đề xuất. Q2: chọn (a).

**Q1. Lỗi sau khi Firebase đã đổi email.** `ContactEmailService.restore()` đổi Firebase về email cũ, nên phiên cũng mất. Mã hiện trả `503`, hoặc `409 ACCOUNT_CONTACT_EMAIL_IN_USE` khi CSDL báo trùng (`DataIntegrityViolationException`). Với `409`, app tưởng phiên còn và gọi lại vẫn `409`.
Đề xuất: đã gọi `restore()` thì luôn trả `503 COMMON_SERVICE_UNAVAILABLE`; `409` chỉ dùng khi Firebase chưa đổi gì.

**Q2. `customToken` vượt qua lần đặt lại mật khẩu.** Đây là điểm bảo mật, cần chốt trước khi ký contract.

- Tình huống: một người lấy được ID token còn hạn, gọi §2.14 và giữ `customToken`. Chủ tài khoản đặt lại mật khẩu (§2.13). Người kia mới dùng `customToken`, nhận ID token có `iat` mới và qua được `AccountSessionGuard`, vì guard chỉ so `iat` với `sessions_valid_after`.
- Hệ quả: trái §2.13 "thu hồi mọi phiên cũ" và AC-TK-91.7. `customToken` của §2.12 cũng có khe này, nhưng ở đó phải biết mật khẩu; §2.14 chỉ cần ID token.
- Chưa thử trên staging. Phần "`customToken` còn dùng được sau khi thu hồi phiên, hạn 1 giờ" dựa vào cách Firebase cấp token.

| | Cách xử lý | Đổi lại |
|---|---|---|
| **a** (đề xuất) | Gắn thời điểm cấp vào `customToken` bằng claim riêng; guard từ chối `401 AUTH_SESSION_REVOKED` nếu thời điểm đó trước `sessions_valid_after`. Áp cho mọi chỗ cấp `customToken`. Token chưa có claim này thì guard so `iat` như hiện nay, để không đăng xuất nhầm phiên đang dùng | Sửa thêm guard và chỗ cấp token; contract không đổi hình dạng |
| **b** | Chấp nhận, ghi thành rủi ro đã biết | Người giữ `customToken` có tối đa 1 giờ từ lúc cấp để đổi nó. Đổi sau khi mật khẩu đã đặt lại thì có phiên lâu dài, chỉ mất ở lần thu hồi phiên sau |

Cách nào cũng còn một phần: trước khi mật khẩu được đặt lại, người cầm ID token còn hạn vẫn đổi được nó thành phiên lâu dài, và `PUT` email mới thì chủ tài khoản mất phiên. Chặn hẳn thì phải bắt nhập lại mật khẩu trước khi đổi email; phiếu này không đề xuất vì thêm một bước cho người dùng.

### Phần app (TASK-175)

- Báo trước ở màn thêm email: các máy khác sẽ phải đăng nhập lại.
- Mục email liên hệ ở RD-39 chưa vẽ (`FEATURE-LIST.md` của app, F-92), cần sửa page spec `afp-design/app/pages/rd-39-cai-dat.md` trước khi dựng.

### Tiêu chí nghiệm thu

- WHEN tài khoản số `PUT` một email mới hợp lệ THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = true` và gửi thư tới email đó.
- WHEN app mở phiên bằng `customToken` vừa nhận THE SYSTEM SHALL cho làm mới phiên và trả `200` ở `GET /account/me`.
- IF đổi `customToken` lấy ID token hoặc gửi thư bị lỗi, quá hạn THEN THE SYSTEM SHALL giữ email đã lưu, trả `200` có `customToken` và `verificationEmailSent = false`.
- WHEN gọi `PUT` với email đang có, hoặc `DELETE` khi không có email THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = null`, và không gửi thư.
- WHEN `DELETE` gỡ email đang có THE SYSTEM SHALL trả `200` có `customToken` và `account.contactEmail = null`.
- IF Firebase đã đổi email mà CSDL lưu lỗi THEN THE SYSTEM SHALL trả `503 COMMON_SERVICE_UNAVAILABLE` (Q1).
- WHEN app gọi lại sau `503` và nhận `409`, rồi `PUT` đúng email đang có hoặc `DELETE` khi chưa có email THE SYSTEM SHALL trả `200` có `customToken`.
- IF `customToken` cấp trước lần đặt lại mật khẩu gần nhất THEN THE SYSTEM SHALL trả `401 AUTH_SESSION_REVOKED` cho mọi phiên mở bằng token đó (Q2a).

### Chưa thử, cần thử trên staging khi Backend sửa xong

- Mở phiên bằng `customToken` cấp sau khi đổi email, trên máy thật.
- Thư tới hộp thư thật (lần đo dùng email đuôi `example.com`).
- Phiên của app sau khi người dùng bấm liên kết xác minh.
- Máy thứ hai của cùng tài khoản; việc phải đăng nhập lại hiện mới dựa vào tài liệu Firebase.
- Dùng `customToken` sau khi đã đặt lại mật khẩu (Q2).

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A. Sang chốt 30/12/2026: "duyệt đường trả customToken" · Bình chốt 30/12/2026: Q1 luôn trả `503`, Q2 chọn (a) |
| **Người quyết · ngày** | Sang · 30/12/2026 (hướng) |
| **Delta hồ sơ** | Xem bảng dưới |
| **Branch / PR** | Phiếu này: travel-spec `ecosystem/spec/cr-021-email-lien-he`. Sửa contract: PR travel-spec 257 (TASK-185), chờ Sang duyệt và App ACK |
| **Đã ghi DECISIONS** | có (30/12/2026) |

### Delta hồ sơ

| Nơi | Sửa gì |
|---|---|
| `account-api.md` v1.2.1 → v1.3 | §1.1 (nêu đủ các endpoint cấp token `custom`) · §2.14 · §2.15 (điều kiện ID token) · §5 (mock `customToken = "mock-custom-token"`, thêm ca `verificationEmailSent = false`) · §6 |
| `registry.md` | Ba dòng `contact-email` |
| `CASCADE-ALERTS.md` | CASC-E mới, cấp số khi mở PR contract; afp-app ACK trước merge |
| ADR-E06 | P4: huỷ phiên và `customToken` · S4: lỗi gửi thư không áp `503`, `429` cho §2.14 |
| Backend TASK-045, hoặc phiếu mới | §3, §4, §5, §6, §7, AC, §11 mục 3; các test kiểm `200` hoặc lỗi gửi thư của §2.14; bộ Postman |
| Backend TASK-044, ADR-E06 P2 (Q2a) | Claim thời điểm cấp ở `customToken`, guard so với `sessions_valid_after` |
| `afp-backend/docs/specs/PRD.md` | Không đổi: PRD Backend chưa có mục email liên hệ |
| `afp-design/app/pages/rd-39-cai-dat.md` | Thêm mục email liên hệ và câu báo trước |
| App (travel-connect) | TASK-175 (blocks bởi contract này) · AC-TK-92.5 bỏ nhãn chờ sau khi staging đạt · `docs/rd-spec/api-contracts/account.md` · BLOCKERS B-39, checklist, dashboard |
