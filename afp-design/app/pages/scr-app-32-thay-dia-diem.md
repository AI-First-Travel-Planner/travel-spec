# SCR-APP-32 · Thay địa điểm

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-46 |
| Tính năng | FL2-68 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Dải "{tên} không còn trong dữ liệu" trong Lịch trình.
- Ra: Thay: Lịch trình. "Tự sửa": Sửa hoạt động.

## Bố cục
Từ trên xuống:
- **Dải báo trong Lịch trình**, trên hàng ngày, thấy ở mọi ngày: icon cảnh báo, "Bạch Dinh có thể đã đóng cửa", "Ngày 1 trong lịch", nút "Thay nơi". Thẻ hoạt động đó có dòng "Có thể đã đóng cửa".
- Nhiều nơi cùng lúc thì chỉ một dải: "2 nơi có thể đã đóng cửa", "Xem từng nơi để thay". Xử lý xong nơi này thì dải chuyển sang nơi kế.
- **Tấm trượt**, cùng kiểu Hoạt động thay thế: icon cảnh báo lớn, "Bạch Dinh có thể đã đóng cửa", "Nơi này vừa được gỡ khỏi dữ liệu. Chọn nơi khác cho T6, 18/12, 10:30 đến 11:30 nhé."
- Tối đa ba nơi cùng loại, chưa có trong lịch: ảnh hoặc biểu tượng loại, tên, chi phí chênh ("Giá như cũ" khi bằng nhau), "Đi 8 phút", nút "Thay". Giữ nguyên ngày giờ.
- Dưới cùng: "Tự sửa" mở Sửa hoạt động, nút chữ đỏ "Xoá khỏi lịch". Nút đóng ở góc.

## Component
`BottomSheet`, `PlaceRow`, `Button`, `Banner`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có nơi thay | "Chưa có địa điểm thay phù hợp." | "Tự sửa", hoặc "Xoá khỏi lịch" |
| Vừa thay, vừa xoá | Snackbar "Đã thay bằng {tên}" hoặc "Đã xoá {tên}" trong 6 giây | "Hoàn tác", dải báo trở lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nơi thay | Chỉ nơi mà ngày đó vẫn đạt đủ điều kiện | Không có |

## Tiêu chí hiển thị
- Người dùng có ba địa điểm bị loại → thấy một dải ghi "3 nơi có thể đã đóng cửa", xử lý từng nơi một.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-32 | Khung chính |
| SCR-APP-32b | Dải báo trong lịch |
| SCR-APP-32c | Nhiều nơi cùng lúc |
| SCR-APP-32d | Chưa có nơi thay |
| SCR-APP-32e | Đã thay |
