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
- Vào: Mục 2 của thanh điều hướng.
- Ra: Bấm địa điểm: Chi tiết hoạt động ở chế độ địa điểm. Avatar: Tài khoản. Từ M3: "Đã lưu" mở Địa điểm đã lưu, "Cộng đồng" mở Cộng đồng.

## Bố cục
Từ trên xuống:
- Đầu màn một hàng: avatar, tên "Khám phá", nút chuông.
- Ô tìm "Tìm ở {điểm đến}".
- Hàng thẻ ảnh sáu điểm đến, cuộn ngang: điểm đến của chuyến gần nhất đứng đầu, các nơi còn lại theo thứ tự trả về. Thẻ đang chọn có viền xanh và dấu tích. Bấm thẻ khác thì danh sách đổi theo.
- Loại địa điểm, có icon và chữ, cuộn ngang: Tất cả, Tham quan, Ăn uống, Nơi ở.
- Danh sách một cột. Mỗi dòng: icon, tên, nhóm; dòng dưới là giờ hôm nay và giá. Icon và nhóm lấy theo sở thích đầu tiên của địa điểm, không có thì theo loại. Không có ảnh địa điểm.
- **Đang gõ tìm**: ô tìm lên đầu màn cạnh nút quay lại, ẩn hàng điểm đến và thanh đáy, giữ hàng loại địa điểm. Kết quả hiện ngay khi đủ 2 chữ.
- **Từ M3**: dưới ô tìm có hai nút "Đã lưu" và "Cộng đồng". Chưa có thì không để chỗ trống.

## Component
`BottomNav`, `SearchField`, `ChipGroup`, `PlaceRow`, `DestinationCard`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương danh sách, ô tìm và hàng chọn vẫn dùng được; cuộn tới cuối thì tải thêm 20 địa điểm | Không có |
| Không tìm thấy | "Chưa có địa điểm nào khớp với “{từ khoá}” ở {điểm đến}." | Xoá từ khoá |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Điểm đến mở đầu | Điểm đến của chuyến gần nhất | Chưa có chuyến thì nơi đầu danh sách |
| Tên, loại, nhóm | `name`, `type`, `interestTags` | Không có sở thích thì ghi tên loại |
| Giờ hôm nay | `openingHours`, so với giờ Việt Nam: "Đang mở đến 22:00", "Mở cửa lúc 10:00", "Đã đóng cửa", "Hôm nay nghỉ" | `unknown` thì ẩn ở danh sách; Chi tiết ghi "chưa xác định" |
| Giá | `price`: 0 đồng và `known` thì "Miễn phí", còn lại là số tiền | `unknown` thì ẩn ở danh sách; Chi tiết ghi "chưa xác định" |
| Đánh giá | `rating` | Thiếu thì ẩn. Bộ dữ liệu hiện tại chưa nơi nào có đánh giá |

## Tiêu chí hiển thị
- Người dùng gõ "hai dang" ở Vũng Tàu → vẫn ra "Hải đăng Vũng Tàu".
- Người dùng đổi điểm đến → từ khoá và loại đang chọn được giữ.
- Địa điểm thiếu giá → không thấy "0 đ" hay "Miễn phí".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-52 | Khung chính |
| SCR-APP-52b | Đang gõ tìm |
| SCR-APP-52c | Không tìm thấy |
| SCR-APP-52d | Đang tải |
| SCR-APP-52e | Khi có Đã lưu, Cộng đồng |

## Ghi chú
- App không lưu từ khoá tìm kiếm.
- Contract xếp theo đánh giá, nhưng dữ liệu hiện tại chưa có đánh giá nào nên thứ tự chưa có nghĩa (DQ-35).
