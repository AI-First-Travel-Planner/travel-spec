# SCR-APP-32 · Thay địa điểm

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-46 |
| Tính năng | FL2-68 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Dải "{tên} không còn trong dữ liệu" trong Lịch trình.
- Ra: Thay: Lịch trình. "Tự sửa": Sửa hoạt động.

## Bố cục
Từ trên xuống:
- "{tên} đã được gỡ khỏi dữ liệu. Nơi này có thể đã đóng cửa."
- Tối đa ba nơi thay cùng loại: ảnh, tên, chi phí chênh, quãng đường.
- Nút "Thay" ở mỗi nơi; nút chữ "Xoá khỏi lịch", "Tự sửa".
- Dòng nhỏ "Không tính vào 10 lần tạo mỗi ngày."

## Component
`BottomSheet`, `PlaceRow`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có nơi thay | "Chưa có địa điểm thay phù hợp." | Xoá khỏi lịch, Tự sửa |
| Nơi ở tự nhập | Chỉ có dải báo, không mở tấm này | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nơi thay | Chỉ nơi mà ngày đó vẫn đạt đủ điều kiện | Không có |

## Tiêu chí hiển thị
- Người dùng có ba địa điểm bị loại → thấy ba dải báo, xử lý từng cái.
