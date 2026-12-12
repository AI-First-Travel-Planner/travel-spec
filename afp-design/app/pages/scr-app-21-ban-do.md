# SCR-APP-21 · Bản đồ

| | |
|---|---|
| Loại | Tab (tab) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-40, 42 |
| Tính năng | FL2-25 |
| Backend | Có. `GET /routing/trips/{id}/itinerary/map` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tab của Lịch trình; nút "Xem bản đồ" ở Trang chủ.
- Ra: Bấm ghim: Chi tiết hoạt động. Bấm đường: Chặng di chuyển.

## Bố cục
Từ trên xuống:
- Bản đồ chiếm trọn màn. Nổi ở trên: nút quay lại và nút gạt Theo ngày, Bản đồ, Chi phí; dưới là hàng ngày "Tất cả, Ngày 1, Ngày 2…", mỗi ngày có chấm màu của tuyến, ngày đang xem nền vàng.
- Ghim tròn có số thứ tự, màu theo ngày. Ghim đang chọn là nhân vật nón lá, kèm số ở góc. Đường liền là tuyến thật, cùng màu với ngày.
- Thẻ ở đáy: ảnh, giờ, số thứ tự và tên, "12 phút, 3,2 km tới điểm 2". Vuốt ngang để sang điểm kế, ghim đổi theo; bấm ghim thì thẻ trượt theo. Bấm thẻ mở Chi tiết hoạt động. Xem Tất cả thì thẻ có thêm "Ngày {n}".
- Góc phải, trên thẻ: phóng to, thu nhỏ, xem toàn tuyến. Góc trái: ghi công nền bản đồ, luôn nhìn thấy. Kéo để di chuyển bản đồ.
- Có nơi không định vị được thì thêm nút "{n} nơi chưa có vị trí", bấm mở tấm trượt liệt kê các nơi đó, câu phụ "Nơi này vẫn có trong lịch, chỉ chưa hiện được trên bản đồ."

## Component
`Tabs`, `DayTabs`, `MapView`, `ActivityRow`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nền bản đồ, thẻ đáy là nhân vật và "Đang mở bản đồ…". Ghim hiện trước, tuyến vẽ sau | Không có |
| Lỗi nền bản đồ | "Chưa tải được bản đồ." Vẫn có danh sách địa điểm theo thứ tự | Thử lại |
| Đoạn không có tuyến | Không vẽ đường giữa hai ghim, thẻ ghi "Tuyến tới điểm {n}: không có dữ liệu". Các đoạn khác vẫn hiện | Không có |
| Mất mạng | Danh sách địa điểm theo thứ tự, không có bản đồ | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ghim | `points` | Nơi thiếu toạ độ nằm ở `unlocatable` |
| Tuyến | `segments` | `unavailable` thì không vẽ |

## Tiêu chí hiển thị
- Người dùng dùng trình đọc màn hình → có danh sách địa điểm thay cho bản đồ.
- Người dùng mù màu → phân biệt được ngày nhờ số và hàng chọn ngày, không chỉ nhờ màu.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-21 | Khung chính |
| SCR-APP-21b | Tất cả các ngày |
| SCR-APP-21c | Có nơi chưa có vị trí |
| SCR-APP-21d | Danh sách nơi chưa có vị trí |
| SCR-APP-21e | Đang mở bản đồ |
