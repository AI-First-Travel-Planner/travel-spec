# SCR-APP-26 · Chọn địa điểm

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-35, 72, 94, 102 |
| Tính năng | FL2-12, 23, 66, 76 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Thêm hoạt động", "Đổi địa điểm", "Đổi nơi ở".
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm. "Thêm ghi chú": Sửa hoạt động dạng ghi chú.

## Bố cục
Từ trên xuống:
- Ô tìm, nhóm lọc theo loại. Đổi nơi ở thì khoá sẵn nhóm Nơi ở.
- Danh sách: ảnh nhỏ, tên, loại, giá, khoảng cách từ hoạt động trước.
- Dòng cuối "Thêm ghi chú thay vì địa điểm".
- M3: thêm nhóm lọc "Đã lưu" và nhóm "Người khác hay đến".

## Component
`BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không tìm thấy | "Chưa có trong dữ liệu. Bạn có thể thêm thành ghi chú." | Thêm ghi chú |
| Đã có trong lịch | Dòng ghi "Đã có ở Ngày 2", vẫn chọn được | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Khoảng cách | Tính từ toạ độ | Thiếu toạ độ thì ẩn |

## Tiêu chí hiển thị
- Người dùng tìm nơi ngoài dữ liệu ở M1 → không thêm được như địa điểm, chỉ thêm được ghi chú.
