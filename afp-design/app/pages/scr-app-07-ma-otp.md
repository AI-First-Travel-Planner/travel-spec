# SCR-APP-07 · Mã OTP

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; SR-ATP2-01; FR-ATP2-01, 04, 07, 77, 110 |
| Tính năng | FL2-01, 48, 56, 79 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Số điện thoại.
- Ra: Đúng mã, lần đầu: Tạo tài khoản. Đúng mã, đã có tài khoản: Trang chủ. Đang liên kết (M2): Liên kết tài khoản.

## Bố cục
Từ trên xuống:
- Tiêu đề "Nhập mã 6 số", dòng "Đã gửi tới 090 123 4567" và nút chữ "Đổi số".
- Sáu ô số, đủ sáu số thì tự kiểm, không cần nút.
- "Gửi lại mã sau 0:42", hết giờ thành nút chữ "Gửi lại mã". Bản thử có dòng "Bản thử: nhập 123456."

## Component
`AppBar`, `OtpField`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Sáu ô khoá, vòng tải nhỏ bên dưới | Không có |
| Sai mã | "Mã chưa đúng. Còn {n} lần." Xoá sáu ô, đưa con trỏ về ô đầu | Nhập lại |
| Khoá | Sai 5 lần: "Tạm khoá 15 phút. Thử lại sau {mm:ss}." | Chờ hết giờ |
| Mã hết hạn | "Mã đã hết hạn." | Gửi lại mã |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bộ đếm sai, đếm ngược | Lưu trên máy | Cài lại app thì bộ đếm trên máy về 0 |

## Tiêu chí hiển thị
- Người dùng dán mã 6 số → sáu ô điền đủ và app tự kiểm.
- Người dùng nhập sai lần thứ 5 → bị khoá 15 phút và thấy giờ đếm ngược.
