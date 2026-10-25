# Page: Xác minh email (trong app) · `auth-verify-email`

| | |
|---|---|
| Feature | F-GD1-02 · FL-01 (Should · Hoàn thiện) `[AT-RISK — INT-04]` |
| Mã BRD | FR-ATP-07 · BRULE-ATP-41 · AC-F02.1, F02.3, F02.4, F02.6 (phần app) · AC-F02.2, F02.5, F02.7 ở `../../web/pages/email-verify.md` |
| Vai trò | ND (tài khoản email chưa xác minh) |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — gửi lại email xác minh; trạng thái xác minh của tài khoản |
| Export | `../exports/screens/auth-verify-email.*` — chưa có |

## Mục đích
Báo người dùng đã có email xác minh, cho gửi lại, và **không chặn** dùng app (AC-F02.6). Gồm hai dạng: màn sau đăng ký và `VerifyEmailBanner` dùng lại ở `trip-list`, `settings`.

## Layout
**Màn sau đăng ký** (chỉ hiện ngay sau `auth-register`):
1. Icon thư · tiêu đề "Kiểm tra hộp thư của bạn".
2. Câu: "Chúng tôi đã gửi email xác minh tới {email}. Bạn vẫn dùng đầy đủ ứng dụng trong lúc chưa xác minh."
3. Nút chính "Tiếp tục" → `trip-list`.
4. Nút text "Gửi lại email xác minh".

**`VerifyEmailBanner`** (đầu `trip-list`, mục tài khoản ở `settings`) khi tài khoản email chưa xác minh:
"Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được." · nút "Gửi lại email". Banner không đóng vĩnh viễn được; ẩn khi trạng thái thành "đã xác minh".

Tài khoản Google: không bao giờ thấy màn hay banner này (AC-F02.3).

## Components Used
`Button` · `Banner` (info) · `VerifyEmailBanner` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Gửi lại" đang xử lý | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Gửi lỗi: snackbar "Chưa gửi được email. Vui lòng thử lại sau ít phút." | "Thử lại" |
| Mất mạng | MSG-NET | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Email của tài khoản | AC-F02.1 | ⏳ | Câu bỏ phần "tới {email}" |
| Hiện banner | Phương thức = email **và** trạng thái = chưa xác minh | AC-F02.3, F02.6 | ⏳ | Không hiện |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tiếp tục" | → `trip-list` (dùng đầy đủ) |
| "Gửi lại email xác minh" / "Gửi lại email" | Gửi email mới; snackbar "Đã gửi lại email xác minh tới {email}." (AC-F02.4) |
| Xác minh xong trên trang web rồi quay lại app | Lần tải kế tiếp của `trip-list` / `settings` không còn banner; `settings` hiện "Đã xác minh" |

## Thông điệp (nguyên văn)
Các câu ở Layout và States; thêm: "Đã gửi lại email xác minh tới {email}."

## Quy tắc nghiệp vụ
BRULE-ATP-41 · AC-F02.6 (dùng đầy đủ, có nhắc; chưa xác minh thì không đặt lại mật khẩu) · số lần gửi lại: OQ-16 · thời hạn liên kết: OQ-20.

## Sự kiện / API (theo contract)
- Gửi lại email xác minh · đọc trạng thái xác minh (cùng dữ liệu tài khoản).

## AC hiển thị (WHO → ACTION → RESULT)
- ND vừa đăng ký email → thấy "Kiểm tra hộp thư của bạn" (AC-F02.1).
- ND chưa xác minh → tạo chuyến đi bình thường, thấy banner nhắc ở `trip-list` (AC-F02.6).
- ND → bấm "Gửi lại email" → thấy xác nhận đã gửi (AC-F02.4).
- ND Google → không thấy banner (AC-F02.3).
