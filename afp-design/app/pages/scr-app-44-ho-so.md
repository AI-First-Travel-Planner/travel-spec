# SCR-APP-44 · Hồ sơ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-75, 76 |
| Tính năng | FL2-46, 47 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản.
- Ra: Lưu: Tài khoản.

## Bố cục
Từ trên xuống:
- Avatar lớn với nút "Đổi ảnh": chọn từ thư viện ảnh, hoặc dùng hình mặc định.
- Ô tên hiển thị. Số điện thoại hoặc Google chỉ xem.
- Sở thích lưu sẵn: sáu nhóm, chọn nhiều. Dòng phụ "Được chọn sẵn khi bạn tạo chuyến mới."
- Nút "Lưu", chỉ bật khi có thay đổi.

## Component
`AppBar`, `Avatar`, `TextField`, `ChipGroup`, `Button`, `Dialog`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa lưu mà thoát | Hộp thoại "Bỏ thay đổi?" | Bỏ, hoặc ở lại |
| Ảnh không hợp lệ | "Chọn ảnh JPG hoặc PNG dưới 5 MB." | Chọn ảnh khác |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Sở thích | Hồ sơ du lịch | Chưa chọn thì để trống |

## Tiêu chí hiển thị
- Người dùng đổi sở thích cho riêng một chuyến → sở thích trong Hồ sơ không đổi.

## Ghi chú
- Dùng bộ chọn ảnh của Android, không xin quyền đọc thư viện ảnh. Giới hạn 5 MB là đề xuất.
