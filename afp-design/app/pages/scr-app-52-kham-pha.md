# SCR-APP-52 · Khám phá

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-13, 61, 70, 94, 101 |
| Tính năng | Chờ CR; FL2-20, 42, 66, 75 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 2 của thanh điều hướng; "Xem tất cả" ở Trang chủ.
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm. Bấm điểm đến đang mở: đổi danh sách sang điểm đó. M3: Địa điểm đã lưu, Cộng đồng.

## Bố cục
Từ trên xuống:
- Đầu màn: tiêu đề "Khám phá", ô tìm địa điểm.
- Hàng chọn điểm đến (M2, khi có từ hai điểm đến mở).
- Nhóm theo loại, có icon và chữ: Tham quan, Ăn uống, Nơi ở, Mua sắm và giải trí.
- Lưới ảnh hai cột: ảnh, tên, loại.
- Dải "Sắp mở" với các điểm đến chưa mở (M1), bấm không được, ghi rõ "Sắp mở".
- M3: hai lối vào ở đầu màn, "Đã lưu" và "Cộng đồng".

## Component
`BottomNav`, `SearchField`, `ChipGroup`, `PlaceTile`, `DestinationCard`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương lưới ảnh; cuộn tới cuối thì tải thêm 20 địa điểm | Không có |
| Không tìm thấy | "Chưa có địa điểm nào khớp với '{từ khoá}'." | Xoá từ khoá |
| Ít dữ liệu | Điểm đến có 50 đến 99 địa điểm: dải "Dữ liệu hạn chế" | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên, loại, ảnh | `Place.name`, `Place.type`, ảnh (chưa có trường) | Không có ảnh thì khung mặc định theo loại |

## Tiêu chí hiển thị
- Người dùng gõ "hai dang" → vẫn ra "Hải đăng Vũng Tàu".
- Không địa điểm nào có ảnh → lưới vẫn đọc được nhờ khung mặc định và tên.

## Ghi chú
- App không lưu từ khoá tìm kiếm.
