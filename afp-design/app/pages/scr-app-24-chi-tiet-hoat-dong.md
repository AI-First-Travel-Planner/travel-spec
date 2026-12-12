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
- Tấm trượt. Trên cùng là khung theo loại địa điểm có icon, không mượn ảnh nơi khác.
- Tên, loại, nhóm sở thích. Quán ăn có thêm các món.
- Điểm đánh giá "4,6 (12.850 lượt)", ẩn khi không có.
- Các dòng: giờ trong lịch; giờ mở cửa hôm đó, mở ra thấy cả tuần; ngày đóng cửa; thời lượng; giá theo người hoặc theo phòng mỗi đêm, kèm "ước tính".
- Dòng nguồn: "Nguồn: {tên}, cập nhật {dd/MM/yyyy}".
- Nút "Mở trang của nơi này" với icon ra ngoài, chỉ khi có liên kết.
- Chế độ hoạt động: nút "Sửa" và nút "Cố định". Chế độ địa điểm: nút "Thêm vào lịch", không có giờ trong lịch.
- Khi backend có: chấm 1 đến 5 sao, nút lưu địa điểm.

## Component
`BottomSheet`, `PlaceDetail`, `ListRow`, `RatingInput`, `IconButton`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Hiện ngay vì dữ liệu đã có từ màn trước | Không có |
| Chưa rõ giờ | "Chưa rõ giờ mở cửa, kiểm trước khi đi" | Không có |
| Thiếu giá, thời lượng | Ghi "chưa xác định" ở đúng dòng đó, không hiện 0 | Không có |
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
