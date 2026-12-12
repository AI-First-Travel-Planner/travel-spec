# SCR-APP-24 · Chi tiết hoạt động

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-31, 32, 71, 94, 98 |
| Tính năng | FL2-12, 18, 19, 20, 66, 71 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Một hoạt động trong Lịch trình hoặc Bản đồ. Chế độ địa điểm: từ Khám phá, Chọn địa điểm, Địa điểm đã lưu, Gợi ý gần đây.
- Ra: Sửa: Sửa hoạt động. Liên kết ngoài: trình duyệt. Thêm vào lịch: chọn ngày và giờ ở Sửa hoạt động.

## Bố cục
Từ trên xuống:
- Tấm trượt gần đầy màn, ảnh trên cùng kèm tác giả và giấy phép.
- Tên, loại, mô tả. Mô tả từ Wikivoyage có dòng ghi công và liên kết.
- Các dòng: giờ trong lịch, giờ mở cửa theo tuần, giá, thời lượng, địa chỉ. Giá và giờ từ website có "Nguồn: {trang}, lấy ngày {dd/MM/yyyy}".
- Ghi chú của người dùng, sửa tại chỗ.
- Nút "Mở trang đặt chỗ" với icon ra ngoài, chỉ khi có liên kết.
- Chế độ hoạt động: nút "Sửa". Chế độ địa điểm: nút "Thêm vào lịch", không có giờ trong lịch.
- M3: chấm 1 đến 5 sao ("Chỉ mình bạn thấy"), nút lưu địa điểm.

## Component
`BottomSheet`, `PlaceDetail`, `ListRow`, `TextField`, `RatingInput`, `IconButton`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Tên hiện ngay, phần còn lại là khung xương | Không có |
| Chưa rõ giờ | Nhãn "Chưa rõ giờ mở cửa, kiểm trước khi đi" | Không có |
| Không có ảnh | Khung mặc định theo loại, không có dòng tác giả | Không có |
| Chưa có chuyến | Chế độ địa điểm mà chưa có chuyến nào: nút đổi thành "Tạo chuyến ở {điểm đến}" | Biểu mẫu chuyến đi |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Giờ, giá, thời lượng | `openingHours`, `price`, `visitDuration` và nguồn | Giá và thời lượng mặc định gắn "ước tính" |
| Ảnh, tác giả, giấy phép | Chưa có trong `Place` | Khung mặc định |

## Tiêu chí hiển thị
- Người dùng bấm "Mở trang đặt chỗ" → trình duyệt mở trang của nơi đó; app không đặt chỗ thay.
- Người dùng thấy giá có nguồn → không có nhãn "ước tính", có ngày lấy.
