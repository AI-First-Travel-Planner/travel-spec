# SCR-APP-05 · Đăng nhập

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; SR-ATP2-01; FR-ATP2-02 |
| Tính năng | FL2-01, 02 |
| Backend | Có. Email và mật khẩu, Google qua Firebase; hồ sơ tài khoản `GET /account/me` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Sau hướng dẫn, sau khi đăng xuất, sau khi xoá tài khoản, khi phiên hết hạn.
- Ra: Đúng mật khẩu hoặc Google đã có tài khoản: Trang chủ. Google lần đầu, hoặc đã đăng nhập mà chưa có tài khoản (`ACCOUNT_NOT_REGISTERED`): Điều khoản khi vào bằng Google. "Tạo tài khoản": Đăng ký. "Quên mật khẩu?": Quên mật khẩu.

## Bố cục
Từ trên xuống:
- Ảnh Hội An ở phần trên, co lại khi có dải thông báo, bàn phím hoặc chữ lớn. Trên ảnh có nhân vật, tên app và câu "Lên kế hoạch chuyến đi trong vài phút".
- Nhân vật nhắm mắt khi người dùng gõ mật khẩu, bối rối khi có lỗi.
- Ô email, ô mật khẩu có nút hiện hoặc ẩn. Nút chữ "Quên mật khẩu?" ngay dưới ô mật khẩu.
- Nút chính "Đăng nhập". Đường kẻ "hoặc", rồi nút phụ "Tiếp tục bằng Google" theo mẫu nút của Google.
- Cuối màn: "Chưa có tài khoản?" và nút chữ "Tạo tài khoản".

## Component
`TextField`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút vừa bấm quay vòng, nút còn lại khoá | Không có |
| Sai email hoặc mật khẩu | Dưới ô mật khẩu: "Email hoặc mật khẩu chưa đúng." Giữ email đã nhập | Nhập lại, Quên mật khẩu |
| Sai nhiều lần | Dải cảnh báo "Bạn đã thử sai nhiều lần. Thử lại sau ít phút." | Quên mật khẩu |
| Lỗi | Snackbar "Chưa đăng nhập được." Người dùng tự đóng hộp Google thì không báo lỗi | Thử lại |
| Sau khi xoá tài khoản | Dải thông tin "Tài khoản của bạn đã được xoá." | Đóng |
| Phiên hết hạn | Dải thông tin "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." | Đăng nhập xong về màn cũ |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | Người dùng nhập | Trống thì "Nhập email của bạn." |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google đã có tài khoản → vào Trang chủ.
- Người dùng có email đã xác minh rồi đăng nhập Google cùng email đó → vào đúng một tài khoản, thấy đủ chuyến cũ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-05 | Khung chính |
| SCR-APP-05b | Đang gõ mật khẩu |
| SCR-APP-05c | Bỏ trống email |
| SCR-APP-05d | Đang tải |
| SCR-APP-05e | Sai email hoặc mật khẩu |
| SCR-APP-05f | Phiên hết hạn |
| SCR-APP-05g | Sau khi xoá tài khoản |

## Ghi chú
- Số phút khoá sau khi nhập sai do dịch vụ đăng nhập quyết định, nên không ghi số cụ thể trên màn.
