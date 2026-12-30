# CR-021 · Đổi email liên hệ mà vẫn giữ phiên đăng nhập

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Sang chọn phương án A ngày 30/12/2026; chờ Bình (Backend TL) thẩm định phần contract.** Phiếu này chưa sửa contract: `account-api.md` v1.2 vẫn có hiệu lực cho tới khi PR sửa contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 30/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 30/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng. Chặn app TASK-175 (email liên hệ, màn RD-39) |
| **Nấc vào** (`WORKFLOW.md` §8) | L3: đổi API contract |
| **Hệ bị chạm** | afp-backend (sửa mã) · afp-app (chưa gọi route này) · ecosystem (contract) |
| **Contract đổi?** | có: `account-api.md` v1.2 → v1.3, §2.14; **phá vỡ** (đổi hình dạng `200`) |
| **Feature / mã BRD liên quan** | F-92 · FR-TK-92 (AC-TK-92.2, AC-TK-92.5) · ADR-E06 sửa 16/12/2026 P4 · Backend TASK-045 · travel-backend issue #172 |

## 1. Cần gì

Người dùng đăng ký bằng số điện thoại thêm, đổi hoặc gỡ email liên hệ xong thì vẫn đang đăng nhập trên máy đó, và thư xác minh được gửi ngay ở lần thêm đầu tiên.

## 2. Vì sao

Thử trên staging với Firebase thật ngày 30/12/2026, hiện nay không đạt cả hai:

| Bước | Kết quả đo |
|---|---|
| `PUT /account/me/contact-email` | `503 ACCOUNT_EMAIL_SEND_FAILED`, nhưng email **đã lưu** |
| Sau `PUT`: app làm mới phiên | Firebase trả `400 TOKEN_EXPIRED` |
| Sau `PUT`: gửi lại thư (§2.15) bằng token cũ | `503 ACCOUNT_EMAIL_SEND_FAILED` |
| Đăng nhập lại rồi gửi lại thư (§2.15) | `202` |
| `DELETE /account/me/contact-email` | `200`, phiên cũng bị huỷ |

**Nguyên nhân.** Firebase huỷ mọi phiên khi email của người dùng đổi. Backend lại gửi thư bằng ID token của chính request đó, cấp trước lúc đổi, nên Firebase từ chối. TASK-045 §6 ghi "Đổi email ở Firebase không thu hồi phiên"; kết quả đo cho thấy câu này sai.

**Không làm** thì người dùng thêm email xong thấy báo lỗi, rồi bị đăng xuất ở lần làm mới phiên kế tiếp (trong vòng 1 giờ). TASK-175 không làm được đúng AC-TK-92.5.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Bình (Backend TL): chờ |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Bình phản biện đề xuất của Sang |
| **Ảnh hưởng cổng M1/M2/M3** | Không |
| **Ảnh hưởng contract / cascade** | `account-api.md` §2.14 đổi hình dạng `200`. Cần dòng CASC-E mới và afp-app ACK **trước** khi merge. Chưa có bản app nào gọi §2.14 |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không: không thu thêm dữ liệu, không thêm quyền |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (chọn) | §2.14 trả thêm `customToken` cấp sau khi đổi email; app dùng nó mở lại phiên ngầm. Backend gửi thư bằng token mới | Sau khi contract ký | Backend: chờ Bình ước lượng. App: trong TASK-175 | Các máy khác của tài khoản phải đăng nhập lại |
| **B** | Không đổi email ở Firebase; Backend tự gửi thư và tự làm liên kết xác minh | Dài hơn A: phải chọn dịch vụ gửi thư trước | Thêm dịch vụ gửi thư, mẫu thư, trang xác minh; sửa ADR-E06 P4 | Thêm một nhà cung cấp phải vận hành |
| **C** | Giữ nguyên; app bắt đăng nhập lại sau khi đổi email | Ngay | Nhỏ | Trái AC-TK-92.5; thư lần đầu vẫn không gửi được |

### Chi tiết phương án A: chữ đề xuất cho §2.14 (v1.3)

> ### 2.14 `PUT` · `DELETE /api/app/v1/account/me/contact-email` — email liên hệ (từ v1.0, đổi phản hồi ở v1.3)
>
> - **Phủ, Auth, body, kiểm tra đầu vào, `409`, `422`:** như v1.2.
> - **Response `200`** (cả `PUT` và `DELETE`):
>
>   ```json
>   { "customToken": "<string>", "verificationEmailSent": true, "account": { } }
>   ```
>
>   | Field | Kiểu | Ý nghĩa |
>   |---|---|---|
>   | `customToken` | string, luôn có | Như §2.13. Cấp **sau** khi đổi email. App đăng nhập lại IdP bằng token này, vì phiên cũ đã bị IdP huỷ |
>   | `verificationEmailSent` | boolean, null được | `PUT` email mới: `true` đã gửi thư, `false` email đã lưu nhưng chưa gửi được thư. `PUT` cùng email đang có và `DELETE`: `null` |
>   | `account` | `Account` | Như v1.2 |
>
> - **Gọi lại:** `PUT` cùng email đang có, `DELETE` khi không có email liên hệ ⇒ `200`, không gửi thư, vẫn trả `customToken`.
> - **Lỗi gửi thư không làm hỏng request:** §2.14 không còn trả `503 ACCOUNT_EMAIL_SEND_FAILED`, cũng không trả `429` vì IdP báo vượt hạn mức gửi thư. App hiện nút gửi lại (§2.15).
> - **`503 COMMON_SERVICE_UNAVAILABLE` hoặc mất phản hồi:** phiên có thể đã bị huỷ. App gọi lại §2.14 bằng ID token cũ khi token còn hạn để lấy `customToken`.
> - **Máy khác** của cùng tài khoản phải đăng nhập lại.

§2.15 không đổi.

### Phần Backend phải giữ đúng

1. Đổi `customToken` lấy ID token mới qua REST `accounts:signInWithCustomToken`, rồi gọi `sendOobCode` bằng token đó.
2. Token cũ còn hạn phải gọi lại được §2.14. Vì vậy §2.14 không đặt `sessions_valid_after` và Backend vẫn không bật `checkRevoked`.
3. Token đã đăng xuất, hoặc cấp trước lần đặt lại mật khẩu (§2.13), vẫn bị từ chối `401 AUTH_SESSION_REVOKED` như hiện nay, nên không đổi được lấy `customToken`.
4. Không ghi `customToken`, ID token, email vào log.

### Điểm cần Bình xem

| # | Điểm | Đề xuất |
|---|---|---|
| Q1 | Khi giao dịch lỗi sau khi đã đổi email, `ContactEmailService.restore()` đổi Firebase về email cũ rồi trả `503`. Đổi ngược cũng huỷ phiên, mà phản hồi không có `customToken` | Giữ `503`; app gọi lại §2.14 như chữ ở trên. Không thêm mã lỗi |
| Q2 | Người cầm một ID token còn hạn (tối đa 1 giờ) đổi được nó thành phiên lâu dài qua §2.14, kể cả khi không đổi email | Chấp nhận: cần có để app gọi lại khi mất phản hồi. Muốn chặt hơn thì giới hạn theo `auth_time`, đổi lại người đăng nhập đã lâu phải nhập lại mật khẩu |

### Tiêu chí nghiệm thu

- WHEN tài khoản số `PUT` một email mới hợp lệ THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = true` và gửi thư tới email đó.
- WHEN app mở phiên bằng `customToken` vừa nhận THE SYSTEM SHALL cho làm mới phiên và trả `200` ở `GET /account/me`.
- IF gửi thư lỗi sau khi email đã lưu THEN THE SYSTEM SHALL trả `200` có `customToken` và `verificationEmailSent = false`.
- WHEN gọi `PUT` với email đang có, hoặc `DELETE` khi không có email THE SYSTEM SHALL trả `200` có `customToken`, `verificationEmailSent = null`, và không gửi thư.
- WHEN `DELETE` gỡ email đang có THE SYSTEM SHALL trả `200` có `customToken` và `account.contactEmail = null`.

### Chưa thử, cần thử trên staging khi Backend sửa xong

- Mở phiên bằng `customToken` cấp sau khi đổi email, trên máy thật.
- Thư tới hộp thư thật (lần đo dùng email đuôi `example.com`).
- Phiên của app sau khi người dùng bấm liên kết xác minh.
- Máy thứ hai của cùng tài khoản; việc phải đăng nhập lại hiện mới dựa vào tài liệu Firebase.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A. Sang chốt 30/12/2026: "duyệt đường trả customToken" · chờ Bình xác nhận phần contract, Q1, Q2 |
| **Người quyết · ngày** | Sang · 30/12/2026 (hướng) |
| **Delta hồ sơ** | `account-api.md` v1.2 → v1.3: §2.14, §5 (mock trả `customToken = "mock-custom-token"`), §6 · `registry.md`: hai dòng `contact-email` · CASC-E mới, cấp số khi mở PR contract · ADR-E06 P4: ghi việc huỷ phiên và `customToken` · Backend TASK-045 §3, §6, AC, TC-08 theo v1.3, hoặc phiếu mới · app TASK-175 (blocks bởi contract này) · PRD app AC-TK-92.5: bỏ nhãn chờ sau khi staging đạt |
| **Branch / PR** | Phiếu này: travel-spec `ecosystem/spec/cr-021-email-lien-he`. Sửa contract: PR riêng sau khi Bình xác nhận |
| **Đã ghi DECISIONS** | có (30/12/2026) |
