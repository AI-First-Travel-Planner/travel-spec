# SCR-APP-26 · Chọn địa điểm

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-35, 94, 102 |
| Tính năng | FL2-12, 23, 66, 76 |
| Backend | Có. `GET /place/destinations/{id}/places` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Thêm hoạt động", "Đổi địa điểm".
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm.

## Bố cục
Từ trên xuống:
- Ô tìm, nhóm lọc theo loại: Tất cả, Tham quan, Ăn uống, Nơi ở.
- Chuyến nhiều điểm đến: mặc định là điểm đến của ngày đang sửa, đổi được sang điểm khác trong chuyến.
- Trước khi gõ: khối "Gợi ý chưa xếp giờ" của chuyến, rồi danh sách địa điểm theo thứ tự trả về.
- Mỗi dòng: icon loại, tên, giá; có đánh giá thì hiện thêm.

## Component
`BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương danh sách; cuộn tới cuối thì tải thêm 20 nơi | Không có |
| Không tìm thấy | "Chưa có địa điểm nào khớp với '{từ khoá}'." | Xoá từ khoá |
| Đã có trong lịch | Dòng ghi "Đã có ở Ngày 2", vẫn chọn được | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách | Chỉ địa điểm của các điểm đến trong chuyến | Thiếu giá thì ghi "chưa xác định"; thiếu đánh giá thì ẩn |

## Tiêu chí hiển thị
- Người dùng gõ một chữ → app chờ đủ 2 chữ mới tìm.
- Người dùng tìm nơi không có trong dữ liệu → không thêm được, thấy câu không tìm thấy.
