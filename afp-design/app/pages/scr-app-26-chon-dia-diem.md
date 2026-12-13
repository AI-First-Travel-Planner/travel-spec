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
- Mở trọn màn, cùng kiểu Tìm nơi đến của Biểu mẫu chuyến đi: nút quay lại, ô "Tìm ở {điểm đến}", hàng loại Tất cả, Tham quan, Ăn uống, Nơi ở.
- Chuyến nhiều điểm đến: thêm một hàng các điểm đến của chuyến, mặc định là điểm đến của ngày đang xem, nền vàng.
- Trước khi gõ: khối "Gợi ý chưa xếp giờ", rồi "Các nơi ở {điểm đến}" theo thứ tự trả về.
- Mỗi dòng: ảnh (chưa có thì ô có biểu tượng loại), tên, loại và giá trên một dòng, mũi tên; có đánh giá thì hiện thêm. Nơi đã có trong lịch có nhãn "Đã có ở ngày 2". Bấm thì mở Chi tiết hoạt động ở chế độ địa điểm.
- Mở từ "Đổi nơi khác": dải vàng nhạt "Đổi {tên} sang nơi khác, giữ nguyên ngày giờ."; danh sách không có chính nơi đang đổi và không có khối gợi ý. Nút ở Chi tiết hoạt động là "Dùng nơi này", bấm thì về Sửa hoạt động với nơi mới.
- Tìm không phân biệt dấu và chữ hoa, theo tên và loại, từ 2 chữ trở lên.

## Component
`BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương danh sách; cuộn tới cuối thì tải thêm 20 nơi | Không có |
| Không tìm thấy | Nhân vật đang nghĩ, "Không thấy “{từ khoá}”" và "Thử tên khác, hoặc bỏ bớt chữ." | Sửa từ khoá |
| Đã có trong lịch | Nhãn "Đã có ở ngày 2", vẫn chọn được | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách | Chỉ địa điểm của các điểm đến trong chuyến | Thiếu giá thì ghi "chưa xác định"; thiếu đánh giá thì ẩn |

## Tiêu chí hiển thị
- Người dùng gõ một chữ → app chờ đủ 2 chữ mới tìm.
- Người dùng tìm nơi không có trong dữ liệu → không thêm được, thấy câu không tìm thấy.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-26 | Khung chính |
| SCR-APP-26b | Đang gõ tìm |
| SCR-APP-26c | Không tìm thấy |
| SCR-APP-26d | Chuyến đi nhiều nơi |
| SCR-APP-26e | Đổi nơi khác |
| SCR-APP-26f | Đang tải |
