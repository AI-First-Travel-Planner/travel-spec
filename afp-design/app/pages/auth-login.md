# Page: Đăng nhập · `auth-login`

| | |
|---|---|
| Feature | F-GD1-03 (Must · Nền) · F-GD1-04 (Should · Hoàn thiện) · FL-01 |
| Mã BRD | FR-ATP-02, 03 · NFR-ATP-03 · AC-F03.1–F03.5 · AC-F04.1–F04.5 |
| Vai trò | KH |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — đăng nhập email, đăng nhập Google |
| Export | `../exports/screens/auth-login.*` — chưa có |

## Mục đích
Mở phiên cho đúng tài khoản bằng email + mật khẩu hoặc Google. Cũng là đích của ST-SESSION (phiên hết hạn).

## Layout
1. `AppBar` "Đăng nhập" + quay lại.
2. Banner (chỉ khi tới từ ST-SESSION): "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
3. Trường **Email** · trường **Mật khẩu** (hiện/ẩn).
4. Liên kết "Quên mật khẩu?" (phải, dưới trường mật khẩu).
5. Nút chính "Đăng nhập".
6. Dải chia "hoặc" · nút "Tiếp tục với Google".
7. Liên kết "Chưa có tài khoản? Đăng ký".

## Components Used
`AppBar` · `Banner` (info) · `TextField` · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút đang bấm chuyển "đang xử lý"; nút còn lại vô hiệu | — |
| Rỗng | Form trống (email điền sẵn nếu chuyển từ `auth-welcome` do trùng email chưa xác minh) | — |
| Lỗi | Thông báo dưới nút chính (bảng thông điệp) | — |
| Mất mạng | Snackbar MSG-NET | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Bắt buộc | AC-F03.1 | ⏳ | "Nhập email." |
| Mật khẩu | Bắt buộc; thông tin đăng nhập / phiên lưu ở kho bảo mật của hệ điều hành, không ở vùng dùng chung | AC-F03.3 · NFR-ATP-03 | ⏳ | "Nhập mật khẩu." |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Đăng nhập" đúng | Mở phiên → `trip-list`; nếu tới từ ST-SESSION thì quay lại màn trước (AC-F03.1, F03.5) |
| Sai mật khẩu hoặc email chưa đăng ký | Không mở phiên; MSG-LOGIN-FAIL (AC-F03.2) |
| Sai lần thứ 5 liên tiếp | Tạm khoá đăng nhập bằng mật khẩu 15 phút; MSG-LOCKED (AC-F03.4) |
| "Tiếp tục với Google" | Như `auth-welcome` (AC-F04.x) |
| "Quên mật khẩu?" | → `auth-forgot-password`, mang email đã nhập |
| "Đăng ký" | → `auth-register` |

## Thông điệp (nguyên văn)
| Mã | Chữ | Vị trí |
|---|---|---|
| — | "Nhập email." / "Nhập mật khẩu." | Dưới trường |
| MSG-LOGIN-FAIL | "Email hoặc mật khẩu không đúng." | Dưới nút chính |
| MSG-LOCKED | "Bạn đã nhập sai mật khẩu 5 lần. Đăng nhập bằng mật khẩu tạm khoá 15 phút. Vui lòng thử lại sau." | Dưới nút chính |
| MSG-GOOGLE-FAIL | Xem `auth-welcome` | Snackbar |

## Quy tắc nghiệp vụ
AC-F03.2 chỉ yêu cầu không mở phiên; câu MSG-LOGIN-FAIL không nói email có tồn tại hay không là lựa chọn của design. Trong 15 phút khoá có cho đặt lại mật khẩu / đăng nhập Google: Chờ quyết (DQ-17) — giao diện vẫn hiện hai lối này, kết quả theo phản hồi máy chủ.

## Sự kiện / API (theo contract)
- Đăng nhập email: email + mật khẩu → phiên hoặc mã lỗi (sai thông tin · đang khoá). Đăng nhập Google: như `auth-welcome`.

## AC hiển thị (WHO → ACTION → RESULT)
- KH → email + mật khẩu đúng → vào `trip-list` của đúng tài khoản (AC-F03.1).
- KH → sai mật khẩu → thấy MSG-LOGIN-FAIL, không vào được (AC-F03.2).
- KH → sai 5 lần → thấy MSG-LOCKED; lần thử thứ 6 trong 15 phút vẫn thấy MSG-LOCKED (AC-F03.4).
- ND → phiên hết hạn khi đang sửa → đăng nhập lại → quay lại màn cũ, dữ liệu đã lưu còn (AC-F03.5).
