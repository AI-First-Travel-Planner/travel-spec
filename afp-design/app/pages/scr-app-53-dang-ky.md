# SCR-APP-53 · Đăng ký

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-03 |
| Tính năng | FL2-03 |
| Backend | Có. Tạo danh tính ở Firebase, rồi `POST /account/me` kèm đồng ý |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Tạo tài khoản" ở Đăng nhập; đăng nhập Google lần đầu; đã đăng nhập mà chưa có tài khoản (`ACCOUNT_NOT_REGISTERED`).
- Ra: Tạo xong bằng email: Xác minh email. Tạo xong bằng Google: Trang chủ. Quay lại khi vào bằng Google: Đăng nhập, không có tài khoản nào được tạo. "Đăng nhập": Đăng nhập. Bấm liên kết: Điều khoản và chính sách.

## Bố cục
Từ trên xuống:
- Nút quay lại, tiêu đề lớn "Tạo tài khoản", nhân vật ở cuối tuyến đường nét đứt. Khi có bàn phím, tiêu đề và nhân vật thu lên thanh trên.
- Nhân vật nhắm mắt khi người dùng gõ mật khẩu, bối rối khi có lỗi.
- Ô email. Ô mật khẩu có nút hiện hoặc ẩn, dòng phụ "Ít nhất 8 ký tự."
- Một ô đánh dấu, không đánh dấu sẵn: "Tôi đủ 18 tuổi, đồng ý Điều khoản sử dụng và việc xử lý dữ liệu cá nhân theo Chính sách quyền riêng tư." Hai tên văn bản bấm được.
- Nút chính "Tạo tài khoản", nút phụ "Tiếp tục bằng Google".
- Cuối màn: "Đã có tài khoản?" và nút chữ "Đăng nhập".
- Vào bằng Google lần đầu thì thay hai ô nhập bằng dòng biểu tượng Google và email; chỉ còn ô đồng ý và nút "Tạo tài khoản".

## Component
`AppBar`, `TextField`, `Checkbox`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng, gửi một lần | Không có |
| Lỗi nhập | Dưới ô sai: "Email không đúng định dạng." hoặc "Mật khẩu cần ít nhất 8 ký tự." | Sửa ô |
| Email đã có tài khoản | Dưới ô email: "Email này đã có tài khoản." | Đăng nhập |
| Chưa đánh dấu | Chữ đỏ dưới ô: "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." | Đánh dấu |
| Điều khoản vừa đổi | "Điều khoản đã được cập nhật, vui lòng xem lại." Ô đánh dấu trở về trống | Đọc lại, đánh dấu |
| Không tải được điều khoản | Dải lỗi "Chưa tải được điều khoản nên chưa tạo được tài khoản." Nút "Tạo tài khoản" khoá | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bản điều khoản đang áp dụng | `termsVersion` | Không tải được thì không cho tạo, hiện "Thử lại" |

## Tiêu chí hiển thị
- Người dùng chưa đánh dấu ô đồng ý mà bấm tạo → thấy lỗi tại ô đó, tài khoản chưa được tạo.
- Mạng chập chờn làm gửi hai lần → chỉ có một tài khoản được tạo.
- Người vào bằng Google lần đầu mà quay lại → về Đăng nhập, chưa có tài khoản.

## Ghi chú
- Không hỏi tên hiển thị vì tài khoản chỉ có email.
