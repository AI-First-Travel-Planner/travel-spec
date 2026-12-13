# SCR-APP-36 · Địa điểm đã lưu

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-94 |
| Tính năng | FL2-66 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Khám phá, Hành trình.
- Ra: Bấm nơi: Chi tiết hoạt động ở chế độ địa điểm.

## Bố cục
Từ trên xuống:
- Nút quay lại và tiêu đề lớn "Nơi đã lưu".
- Hàng lọc theo điểm đến: Tất cả, rồi các điểm đến có nơi đã lưu. Chỉ có một điểm đến thì ẩn hàng này.
- Lưới hai cột, ảnh lớn, mới lưu ở trước. Trên ảnh: tên, điểm đến, số sao người dùng đã chấm nếu có. Chưa có ảnh thì nền xanh và biểu tượng loại.
- Góc phải mỗi ảnh là dấu trang tròn, bấm là bỏ lưu ngay.
- Bấm ảnh mở Chi tiết hoạt động ở chế độ địa điểm. Nơi thuộc chuyến đang có thì nút là "Thêm vào lịch", không thì "Tạo chuyến ở {điểm đến}".

## Component
`AppBar`, `ChipGroup`, `PlaceTile`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Nhân vật, "Chưa lưu nơi nào", "Thấy nơi hay thì bấm dấu (dấu trang) để giữ lại cho chuyến sau." | "Khám phá nơi mới" |
| Vừa bỏ lưu | Snackbar "Đã bỏ lưu {tên}" trong 6 giây | "Hoàn tác", nơi đó về đúng chỗ cũ |
| Nơi bị loại | Ảnh đen trắng, ghi "Không còn trong dữ liệu", không mở được | Bỏ lưu |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách đã lưu | Theo tài khoản | Không có |

## Tiêu chí hiển thị
- Người dùng đăng nhập trên máy khác → vẫn thấy các nơi đã lưu.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-36 | Khung chính |
| SCR-APP-36b | Vừa bỏ lưu |
| SCR-APP-36c | Có nơi không còn nữa |
| SCR-APP-36d | Chưa lưu nơi nào |
| SCR-APP-36e | Đang tải |
