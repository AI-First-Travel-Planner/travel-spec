# SCR-APP-55 · Xác minh email

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG] |
| Tính năng | Không có |
| Backend | Có. Tự gửi thư khi tạo tài khoản; gửi lại bằng `POST /account/me/email-verification` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Vừa Đăng ký xong; dải nhắc "Email chưa xác minh" ở Tài khoản.
- Ra: "Để sau" hoặc đã xác minh: Trang chủ. Mở từ Tài khoản thì về Tài khoản.

## Bố cục
Từ trên xuống:
- Vào từ Đăng ký thì không có nút quay lại; mở từ Tài khoản thì có.
- Lá thư và nhân vật nón lá như màn Quên mật khẩu, tiêu đề "Kiểm tra hộp thư", câu "Chúng tôi đã gửi liên kết xác minh tới {email}."
- Dòng lý do: "Xác minh để đặt lại được mật khẩu khi quên."
- Nút chính "Tôi đã xác minh", nút phụ "Gửi lại thư", nút chữ "Để sau".

## Component
`AppBar`, `Mascot`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút vừa bấm quay vòng | Không có |
| Chưa xác minh | Bấm "Tôi đã xác minh" mà chưa xong: "Chưa thấy xác minh. Mở liên kết trong thư rồi thử lại." | Thử lại |
| Vừa gửi lại | Snackbar "Đã gửi lại thư." | Không có |
| Gửi quá nhiều | "Bạn thao tác quá nhanh, vui lòng thử lại sau." | Chờ |
| Gửi lỗi | "Chưa gửi được email, vui lòng thử lại." | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trạng thái | `emailVerification` | `not_required` (tài khoản Google) thì không mở màn này |

## Tiêu chí hiển thị
- Người dùng bấm "Để sau" → vẫn tạo và lưu chuyến đi bình thường.
- Người dùng xác minh trên trình duyệt rồi quay lại app → bấm "Tôi đã xác minh" là vào Trang chủ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-55 | Khung chính |
| SCR-APP-55b | Đang tải |
| SCR-APP-55c | Chưa xác minh |
| SCR-APP-55d | Vừa gửi lại |
