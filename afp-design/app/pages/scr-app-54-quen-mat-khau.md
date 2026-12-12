# SCR-APP-54 · Quên mật khẩu

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG] |
| Tính năng | Không có |
| Backend | Có. `POST /account/password-reset-requests`; thư do Firebase gửi |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Quên mật khẩu?" ở Đăng nhập; "Đổi mật khẩu" ở Liên kết tài khoản.
- Ra: Gửi xong rồi bấm "Về Đăng nhập": Đăng nhập. Liên kết trong thư mở trang đặt mật khẩu trên trình duyệt.

## Bố cục
Từ trên xuống:
- Tiêu đề "Đặt lại mật khẩu", câu "Nhập email bạn đã dùng để tạo tài khoản."
- Ô email, có sẵn email vừa nhập ở Đăng nhập. Nút chính "Gửi liên kết".
- Gửi xong, thân màn đổi thành: lá thư bay theo tuyến đường tới nhân vật vui, "Kiểm tra hộp thư {email}", "Không thấy thư? Xem mục thư rác.", nút "Về Đăng nhập", nút chữ "Gửi lại".

## Component
`AppBar`, `TextField`, `Button`, `Banner`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng | Không có |
| Đã gửi lại | Snackbar "Đã gửi lại thư." | Không có |
| Email sai định dạng | Dưới ô: "Email không đúng định dạng." | Sửa ô |
| Email chưa đăng ký | Dưới ô: "Email này chưa có tài khoản." | Tạo tài khoản |
| Chỉ dùng Google | Dải thông tin "Tài khoản này đăng nhập bằng Google, không có mật khẩu." Nút chính đổi thành nút Google | Tiếp tục bằng Google |
| Email chưa xác minh | Dải cảnh báo "Email này chưa được xác minh nên chưa đặt lại mật khẩu được." Nút chính đổi thành "Về Đăng nhập" | Về Đăng nhập |
| Gửi quá nhiều | "Bạn thao tác quá nhanh, vui lòng thử lại sau." | Chờ |
| Gửi lỗi | "Chưa gửi được email, vui lòng thử lại." | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do không gửi được | `details.reason`: `not_found`, `google_only`, `email_unverified` | Lý do lạ thì hiện câu lỗi chung |

## Tiêu chí hiển thị
- Người dùng chỉ có tài khoản Google → được chỉ sang nút Google thay vì chờ một lá thư không tới.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-54 | Khung chính |
| SCR-APP-54b | Gửi xong |
| SCR-APP-54c | Đã gửi lại |
| SCR-APP-54d | Đang gõ email |
| SCR-APP-54e | Đang tải |
| SCR-APP-54f | Email sai định dạng |
| SCR-APP-54g | Email chưa đăng ký |
| SCR-APP-54h | Chỉ dùng Google |
| SCR-APP-54i | Email chưa xác minh |
