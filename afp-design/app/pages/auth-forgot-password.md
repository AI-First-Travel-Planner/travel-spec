# Page: Quên mật khẩu · `auth-forgot-password`

| | |
|---|---|
| Feature | F-GD1-05 · FL-01 (Must · Must còn lại) `[AT-RISK — INT-04]` |
| Mã BRD | FR-ATP-08 · AC-F05.1, F05.3, F05.5 (phần app) · AC-F05.2, F05.4, F05.6 ở `../../web/pages/password-reset.md` |
| Vai trò | KH |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — yêu cầu đặt lại mật khẩu |
| Export | `../exports/screens/auth-forgot-password.*` — chưa có |

## Mục đích
Gửi email chứa liên kết đặt lại mật khẩu. Việc đặt mật khẩu mới diễn ra trên trang web do Backend phục vụ (DECISIONS 23/10 v1.3 — liên kết email do Backend xử lý; DQ-11).

## Layout
Hai bước trên cùng một màn:
- **Bước nhập:** `AppBar` "Quên mật khẩu" · câu "Nhập email đã đăng ký. Chúng tôi sẽ gửi liên kết đặt lại mật khẩu." · trường Email (điền sẵn nếu mang từ `auth-login`) · nút chính "Gửi liên kết".
- **Bước đã gửi:** icon thư · câu kết quả (bảng thông điệp) · nút "Về đăng nhập" · nút text "Gửi lại".

## Components Used
`AppBar` · `TextField` · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Gửi liên kết" đang xử lý | — |
| Rỗng | Trường email trống | — |
| Lỗi | Gửi email lỗi (INT-04): MSG-RESET-SEND-FAIL | "Thử lại" |
| Mất mạng | MSG-NET | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Bắt buộc, đúng định dạng | AC-F05.1 | ⏳ | "Nhập email." |
| Kết quả | Một trong: đã gửi · tài khoản chỉ Google · email chưa xác minh · (chưa đăng ký — xem DQ-04) | AC-F05.1, F05.5 | ⏳ | — |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Gửi liên kết" — email đã đăng ký, đã xác minh | Bước đã gửi với MSG-RESET-SENT (AC-F05.1) |
| … tài khoản chỉ đăng nhập Google | MSG-RESET-GOOGLE + nút "Tiếp tục với Google" (AC-F05.5) |
| … email chưa xác minh | MSG-RESET-UNVERIFIED (AC-F05.5, AC-F02.6) |
| … email chưa đăng ký | Chờ quyết (DQ-04 · AC-F05.3): nếu duyệt AC-F05.3 ⇒ hiện MSG-RESET-SENT-NEUTRAL giống trường hợp đã đăng ký; nếu không ⇒ MSG-RESET-NOT-FOUND |
| "Gửi lại" | Gửi lại liên kết (giới hạn số lần: OQ-16) |
| "Về đăng nhập" | → `auth-login` |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-RESET-SENT | "Đã gửi liên kết đặt lại mật khẩu tới {email}. Mở email và làm theo hướng dẫn." |
| MSG-RESET-SENT-NEUTRAL | "Nếu email này đã đăng ký, chúng tôi đã gửi liên kết đặt lại mật khẩu tới {email}." |
| MSG-RESET-GOOGLE | "Tài khoản này đăng nhập bằng Google nên không có mật khẩu. Hãy chọn \"Tiếp tục với Google\"." |
| MSG-RESET-UNVERIFIED | "Email này chưa được xác minh nên chưa đặt lại mật khẩu được. Hãy mở email xác minh chúng tôi đã gửi khi bạn đăng ký." |
| MSG-RESET-NOT-FOUND | "Email này chưa có tài khoản." |
| MSG-RESET-SEND-FAIL | "Chưa gửi được email. Vui lòng thử lại sau ít phút." |

## Quy tắc nghiệp vụ
AC-F05.5 (Google-only, chưa xác minh) · AC-F02.6 · thời hạn liên kết: Chờ quyết (OQ-20). Mâu thuẫn AC-F05.3 ↔ AC-F05.5: DQ-04. Với tài khoản chưa xác minh, gửi lại email xác minh từ màn này **không** có trong PRD — không đặt nút.

## Sự kiện / API (theo contract)
- Yêu cầu đặt lại: email → kết quả (đã gửi / chỉ Google / chưa xác minh / …). Có giới hạn tần suất (OQ-16).

## AC hiển thị (WHO → ACTION → RESULT)
- KH → nhập email đã đăng ký → thấy MSG-RESET-SENT, nhận email có liên kết (AC-F05.1).
- KH tài khoản chỉ Google → yêu cầu đặt lại → thấy MSG-RESET-GOOGLE (AC-F05.5).
- KH email chưa xác minh → yêu cầu đặt lại → thấy MSG-RESET-UNVERIFIED (AC-F05.5).
