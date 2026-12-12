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
- Bản đồ chiếm hết phần dưới tab. Hàng chọn ngày nổi ở trên, có mục "Tất cả".
- Ghim có số thứ tự, màu theo ngày. Đường liền là tuyến thật.
- Tấm nhỏ ở đáy: hoạt động đang chọn, vuốt ngang để sang hoạt động kế.
- Có nơi không định vị được thì tấm đáy thêm dòng "{n} nơi chưa có vị trí", bấm để xem danh sách.
- Góc bản đồ: ghi công nền bản đồ, luôn nhìn thấy. Nút phóng to, thu nhỏ, về toàn tuyến.

## Component
`Tabs`, `DayTabs`, `MapView`, `ActivityRow`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nền xám có ghim trước, tuyến vẽ sau | Không có |
| Lỗi nền bản đồ | "Chưa tải được bản đồ." Vẫn có danh sách địa điểm theo thứ tự | Thử lại |
| Đoạn không có tuyến | Không vẽ đường giữa hai ghim, đoạn ghi "không có dữ liệu". Các đoạn khác vẫn hiện | Không có |
| Mất mạng | Danh sách địa điểm theo thứ tự, không có bản đồ | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ghim | `points` | Nơi thiếu toạ độ nằm ở `unlocatable` |
| Tuyến | `segments` | `unavailable` thì không vẽ |

## Tiêu chí hiển thị
- Người dùng dùng trình đọc màn hình → có danh sách địa điểm thay cho bản đồ.
- Người dùng mù màu → phân biệt được ngày nhờ số và hàng chọn ngày, không chỉ nhờ màu.
