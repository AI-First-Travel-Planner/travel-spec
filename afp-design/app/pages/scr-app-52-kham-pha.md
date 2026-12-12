# SCR-APP-52 · Khám phá

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-13, 61, 70, 94, 101 |
| Tính năng | Chờ CR; FL2-20, 42, 66, 75 |
| Backend | Có. Điểm đến và tìm địa điểm. Đã lưu, Cộng đồng chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 2 của thanh điều hướng; "Xem tất cả" ở Trang chủ.
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm.

## Bố cục
Từ trên xuống:
- Đầu màn: tiêu đề "Khám phá", ô tìm địa điểm.
- Hàng thẻ ảnh sáu điểm đến: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu. Bấm thì đổi danh sách bên dưới.
- Nhóm theo loại, có icon và chữ: Tất cả, Tham quan, Ăn uống, Nơi ở.
- Lưới hai cột: khung theo loại có icon, tên; có đánh giá thì hiện thêm.
- Khi backend có: hai lối vào ở đầu màn, "Đã lưu" và "Cộng đồng".

## Component
`BottomNav`, `SearchField`, `ChipGroup`, `PlaceTile`, `DestinationCard`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương lưới; cuộn tới cuối thì tải thêm 20 địa điểm | Không có |
| Không tìm thấy | "Chưa có địa điểm nào khớp với '{từ khoá}'." | Xoá từ khoá |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Điểm đến mở đầu | Điểm đến của chuyến gần nhất | Chưa có chuyến thì nơi đầu danh sách |
| Tên, loại, đánh giá | `name`, `type`, `rating` | Thiếu đánh giá thì ẩn dòng đánh giá |

## Tiêu chí hiển thị
- Người dùng gõ "hai dang" ở Vũng Tàu → vẫn ra "Hải đăng Vũng Tàu".
- Người dùng đổi điểm đến → từ khoá và nhóm đang chọn được giữ.

## Ghi chú
- App không lưu từ khoá tìm kiếm.
