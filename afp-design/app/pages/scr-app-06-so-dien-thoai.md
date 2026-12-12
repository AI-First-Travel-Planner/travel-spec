# SCR-APP-06 · Số điện thoại

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; SR-ATP2-01; FR-ATP2-01, 04, 77, 110 |
| Tính năng | FL2-01, 48, 56 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đăng nhập; Liên kết tài khoản (M2).
- Ra: Gửi mã: Mã OTP. Back: màn trước.

## Bố cục
Từ trên xuống:
- Tiêu đề "Số điện thoại của bạn", câu "Chúng tôi gửi mã 6 số để xác minh."
- Một ô số điện thoại, mã nước +84 cố định, bàn phím số mở sẵn.
- Nút chính "Gửi mã" nằm trên bàn phím.

## Component
`AppBar`, `TextField`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Gửi mã" quay vòng | Không có |
| Lỗi nhập | Dưới ô: "Nhập đủ 10 số, bắt đầu bằng 0." | Sửa ô |
| Đang khoá | Dải cảnh báo "Bạn nhập sai nhiều lần. Thử lại sau {mm:ss}." Nút khoá | Chờ hết giờ |
| Hết lượt gửi | "Bạn đã gửi mã 5 lần trong một giờ. Thử lại sau {mm:ss}." | Chờ hết giờ |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bộ đếm khoá, số lần gửi | Lưu trên máy | Cài lại app thì về 0 |

## Tiêu chí hiển thị
- Người dùng nhập 0901234567 rồi bấm "Gửi mã" → sang Mã OTP, số hiện là 090 123 4567.
- Người dùng dán số có khoảng trắng hoặc +84 → app tự đưa về 10 số.
