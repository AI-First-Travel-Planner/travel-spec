# SCR-APP-21 · Bản đồ

| | |
|---|---|
| Loại | Tab (tab) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-40, 42, 45 |
| Tính năng | FL2-25 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tab của Lịch trình; nút "Xem bản đồ" ở Trang chủ.
- Ra: Bấm ghim: Chi tiết hoạt động. Bấm đường: Chặng di chuyển.

## Bố cục
Từ trên xuống:
- Bản đồ chiếm hết phần dưới tab. Hàng chọn ngày nổi ở trên, có mục "Tất cả".
- Ghim có số thứ tự, màu theo ngày. Đường liền là tuyến thật.
- Tấm nhỏ ở đáy: hoạt động đang chọn, vuốt ngang để sang hoạt động kế.
- Góc bản đồ: ghi công nền bản đồ và OpenStreetMap, luôn nhìn thấy. Nút phóng to, thu nhỏ, về toàn tuyến.
- M3: chấm vị trí của người dùng khi đã bật theo dõi vị trí.

## Component
`Tabs`, `DayTabs`, `MapView`, `ActivityRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nền xám có ghim trước, tuyến vẽ sau | Không có |
| Lỗi nền bản đồ | "Chưa tải được bản đồ." Vẫn có danh sách địa điểm theo thứ tự | Thử lại |
| Không có tuyến | Không vẽ đường giữa hai ghim, chặng ghi "ước tính" | Không có |
| Mất mạng | Danh sách địa điểm kèm địa chỉ, không có bản đồ | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Toạ độ, tuyến | Dữ liệu bản đồ của lịch trình | Thiếu toạ độ thì nằm ở danh sách "Chưa có vị trí" |

## Tiêu chí hiển thị
- Người dùng dùng trình đọc màn hình → có danh sách địa điểm thay cho bản đồ.
- Người dùng mù màu → phân biệt được ngày nhờ số và hàng chọn ngày, không chỉ nhờ màu.

## Ghi chú
- BRD chọn MapLibre với nền OSM. Rule 02 của repo app còn ghi Mapbox, cần chốt ở ADR-E05.
