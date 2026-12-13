# SCR-APP-50 · Khoản chi

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-99, 104; NFR-ATP2-01 |
| Tính năng | FL2-72, 73 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Thêm hoặc bấm một khoản ở Chi tiêu, Chia chi phí.
- Ra: Lưu: màn trước.

## Bố cục
Từ trên xuống:
- Tấm trượt "Bạn vừa chi bao nhiêu?", sửa khoản cũ thì "Sửa khoản chi". Chỉ số tiền là bắt buộc, các mục khác có sẵn giá trị.
- Ô số tiền chữ lớn nhất màn, bàn phím số của điện thoại mở sẵn khi thêm mới.
- "Chi cho việc gì?": năm nhóm có icon Ăn uống, Nơi ở, Đi lại, Vé, Khác. Mặc định Ăn uống.
- Chuyến nhóm: "Ai trả?" là hàng ảnh đại diện, mặc định là bạn; dòng dưới "Chia đều cho 3 người, mỗi người 60.000 đ".
- "Ngày nào?": các ngày của chuyến tới hôm nay, mặc định "Hôm nay".
- "Tên khoản, không bắt buộc", để trống thì lấy tên nhóm.
- Chân tấm cố định: "Lưu". Khoản đã có thì thêm nút chữ đỏ "Xoá khoản này".
- Lưu xong: về Chi tiêu, snackbar "Đã ghi 180.000 đ" hoặc "Đã lưu"; tổng và số nợ đổi ngay.

## Component
`BottomSheet`, `MoneyField`, `TextField`, `ChipGroup`, `Members`, `Button`, `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu số tiền | Bấm lưu thì ở lại, viền ô màu lỗi, "Nhập số tiền đã chi." | Nhập |
| Vừa xoá | Snackbar "Đã xoá {tên}" trong 6 giây, không hỏi lại trước khi xoá | "Hoàn tác" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Người trả | Thành viên của chuyến | Người đã rời vẫn hiện ở khoản cũ |

## Tiêu chí hiển thị
- Người dùng đi một mình → không thấy phần "Ai trả" và "Chia đều".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-50 | Khung chính |
| SCR-APP-50b | Đã điền xong |
| SCR-APP-50c | Chưa nhập số tiền |
| SCR-APP-50d | Sửa một khoản |
| SCR-APP-50e | Đi một mình |
| SCR-APP-50f | Vừa lưu |
| SCR-APP-50g | Vừa xoá |
