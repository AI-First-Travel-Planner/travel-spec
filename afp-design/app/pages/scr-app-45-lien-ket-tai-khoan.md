# SCR-APP-45 · Liên kết tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-77 |
| Tính năng | FL2-48 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Liên kết số: Số điện thoại, Mã OTP. Liên kết Google: hộp chọn tài khoản của điện thoại.

## Bố cục
Từ trên xuống:
- Câu giải thích "Liên kết để đăng nhập bằng cách nào cũng vào một tài khoản."
- Hai dòng: Số điện thoại, Google. Đã liên kết thì ghi "Đã liên kết" và thông tin che bớt; chưa thì có nút "Liên kết".

## Component
`AppBar`, `ListRow`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đã thuộc tài khoản khác | "Số này đã gắn với tài khoản khác." Không liên kết, không gộp dữ liệu | Đóng |
| Xong | Snackbar "Đã liên kết." | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Cách đăng nhập đang có | Tài khoản | Không có |

## Tiêu chí hiển thị
- Người dùng đã liên kết → đăng nhập bằng cách nào cũng thấy cùng các chuyến.

## Ghi chú
- Không có nút bỏ liên kết vì BRD không nêu.
