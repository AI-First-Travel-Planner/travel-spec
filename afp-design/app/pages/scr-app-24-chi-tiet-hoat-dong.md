# SCR-APP-24 · Chi tiết hoạt động

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-31, 32, 94, 98 |
| Tính năng | FL2-12, 18, 19, 20, 66, 71 |
| Backend | Có. Dữ liệu nằm trong `place`. Ảnh, mô tả, địa chỉ, chấm sao, lưu địa điểm chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Một hoạt động trong Lịch trình hoặc Bản đồ. Chế độ địa điểm: từ Khám phá, Chọn địa điểm, quán ăn, nơi ở.
- Ra: Sửa: Sửa hoạt động. Liên kết ngoài: trình duyệt. Thêm vào lịch: chọn ngày và giờ ở Sửa hoạt động.

## Bố cục
Từ trên xuống:
- Tấm trượt cao gần hết màn. Trên cùng là ảnh của nơi đó; chưa có ảnh thì khung xanh nhạt có biểu tượng loại, không mượn ảnh nơi khác. Nút đóng tròn nằm trên ảnh.
- Tên, loại và nhóm sở thích; điểm đánh giá "4,6 (1.285 lượt)", ẩn khi không có.
- Chế độ hoạt động: khung vàng nhạt ghi ngày và giờ trong lịch, vd "T6, 18/12, 08:30 đến 10:00".
- Ba dòng có icon: "Hôm đó mở cửa" (xem địa điểm thì "Hôm nay mở cửa"), bấm mở giờ cả tuần, ngày đang xét in đậm; "Giá vé, ước tính" hoặc "Giá bữa ăn, ước tính"; "Thời gian tham quan", quán ăn thì là "Món".
- Nút chữ "Mở trang của nơi này" có icon ra ngoài, chỉ khi có liên kết. Dòng cuối: "Nguồn: {tên}, cập nhật {dd/MM/yyyy}".
- Chân tấm cố định. Chế độ hoạt động: "Sửa" và "Cố định", đã cố định thì nút ghi "Đã cố định". Chế độ địa điểm: "Thêm vào lịch". Mở từ bản xem trước thì không có nút nào.
- Khi backend có: mô tả, địa chỉ, nút lưu địa điểm cạnh nút đóng, khối "Bạn đã đến đây chưa?" chấm 1 đến 5 sao.

## Component
`BottomSheet`, `PlaceDetail`, `ListRow`, `RatingInput`, `IconButton`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Hiện ngay vì dữ liệu đã có từ màn trước | Không có |
| Chưa rõ giờ | "Chưa rõ giờ mở cửa, kiểm trước khi đi" | Không có |
| Thiếu giá, thời lượng | Ghi "chưa xác định" ở đúng dòng đó, không hiện 0 | Không có |
| Vừa cố định | Snackbar "Đã cố định. Tạo lại lịch vẫn giữ nguyên." Bấm lại thì "Đã bỏ cố định." | Không có |
| Chưa có chuyến | Chế độ địa điểm mà chưa có chuyến nào: nút đổi thành "Tạo chuyến ở {điểm đến}" | Biểu mẫu chuyến đi |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Giờ, giá, thời lượng | `openingHours`, `price`, `visitDuration`, mỗi thứ có `status` và nguồn | `unknown` thì "chưa xác định" |
| Đánh giá | `rating`, `ratingCount` | `null` thì ẩn dòng |
| Liên kết | `providerUrl` | `null` thì ẩn nút |

## Tiêu chí hiển thị
- Người dùng bấm "Mở trang của nơi này" → trình duyệt mở trang đó; app không đặt chỗ thay.
- Người dùng xem một nơi đóng cửa thứ Hai → dòng thứ Hai ghi "Đóng cửa".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-24 | Khung chính |
| SCR-APP-24b | Xem giờ cả tuần |
| SCR-APP-24c | Chưa rõ giờ và giá |
| SCR-APP-24d | Đã cố định |
| SCR-APP-24e | Xem một quán ăn |
| SCR-APP-24f | Chưa có chuyến đi |
| SCR-APP-24g | Khi có lưu, chấm sao, mô tả |
