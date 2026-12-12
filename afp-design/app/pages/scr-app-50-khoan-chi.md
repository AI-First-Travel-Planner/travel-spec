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
- Ô số tiền lớn ở trên, bàn phím số mở sẵn.
- Ô tên khoản, nhóm (Vé, Ăn uống, Nơi ở, Đi lại, Khác), ngày.
- Chuyến nhóm: "Ai trả", mặc định là bạn. Dòng "Chia đều cho {n} người".
- Nút "Lưu". Khoản đã có thì thêm nút chữ đỏ "Xoá khoản này".

## Component
`BottomSheet`, `MoneyField`, `TextField`, `ChipGroup`, `Members`, `Button`, `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu số tiền | "Nhập số tiền." | Nhập |
| Vừa xoá | Snackbar "Đã xoá khoản chi" | Hoàn tác |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Người trả | Thành viên của chuyến | Người đã rời vẫn hiện ở khoản cũ |

## Tiêu chí hiển thị
- Người dùng đi một mình → không thấy phần "Ai trả" và "Chia đều".
