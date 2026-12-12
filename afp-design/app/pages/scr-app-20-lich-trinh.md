# SCR-APP-20 · Lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-01, 20, 30; FR-ATP2-30, 31, 32, 33, 34, 35, 36, 38, 46, 74, 82, 87, 90, 91, 96, 97, 98; NFR-ATP2-13 |
| Tính năng | FL2-12, 14, 17, 18, 19, 21, 22, 23, 24, 45, 54, 61, 62, 64, 67, 68, 71 |
| Backend | Có. Xem, chọn phương án, sửa, cố định hoạt động. Tối ưu, thời tiết, chia sẻ, thành viên chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: So sánh phương án (xem trước), Trang chủ, Hành trình.
- Ra: Hoạt động: Chi tiết hoạt động. Chặng: Chặng di chuyển. Tab: Bản đồ, Chi phí. "Thêm hoạt động": Chọn địa điểm. Menu: Biểu mẫu chuyến đi, Chờ tạo lịch trình.

## Bố cục
Từ trên xuống:
- Đầu màn là ảnh điểm đến, các điểm đến, ngày, số người. Cuộn thì thu thành thanh nhỏ.
- Các tab: Theo ngày, Bản đồ, Chi phí.
- Hàng chọn ngày "Ngày 1 T6 18/12", cuộn ngang được tới 14 ngày. Chuyến nhiều điểm đến thì ngày đầu ở mỗi nơi có tên nơi đó.
- Dưới đó là các hoạt động theo giờ, xen giữa là các chặng.
- Mỗi hoạt động: giờ, khung theo loại địa điểm, tên, nhãn cảnh báo. Đã cố định thì có icon ghim và chữ "Cố định".
- Sau các hoạt động: "Ăn ở đâu trong ngày", tối đa 3 quán. Quán đầu ghi "Dùng để tính chi phí".
- Ngày di chuyển liên tỉnh: đầu ngày có chặng liên tỉnh với phương tiện đã chọn và thời gian.
- Cuối ngày: nút "Thêm hoạt động".
- Sau ngày cuối: khối "Gợi ý chưa xếp giờ" và khối "Nơi ở" theo từng điểm đến, tối đa 3 lựa chọn. Cuối cùng: "Hãy kiểm tra giờ mở cửa và giá trước khi đi."
- **Xem trước**: viền nét đứt, không có nút sửa, thanh đáy có "Chọn phương án này" và "Quay lại so sánh".
- **Đã chọn**: viền liền, sửa được. Menu "...": Đổi thông tin chuyến, Tạo lại lịch trình, Xoá chuyến.
- **Đang đi**: mở đúng ngày hôm nay, hoạt động sắp tới được đánh dấu.
- Khi backend có: tab Chi tiêu, menu Tối ưu, thời tiết theo ngày, nút chia sẻ, hàng avatar thành viên.

## Component
`AppBar`, `Tabs`, `DayTabs`, `ActivityRow`, `LegRow`, `PlaceRow`, `DecisionBar`, `AiMark`, `WeatherDay`, `Members`, `Banner`, `Snackbar`, `Dialog`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương ba hoạt động | Không có |
| Ngày trống | "Ngày này chưa có hoạt động." | Thêm hoạt động |
| Đang lưu | "Đang lưu…" rồi "Đã lưu" ở thanh trên. Quá 2 giây mới hiện vòng tải | Không có |
| Lưu lỗi | Snackbar "Chưa lưu được thay đổi." Dòng vừa sửa trở về như cũ | Thử lại |
| Lệch thông tin | Dải "Lịch này lập theo thông tin cũ." kèm cái đã đổi: ngày, điểm đến hoặc thứ tự điểm đến | Tạo lại |
| Cảnh báo | Tại hoạt động: "Chồng giờ với {tên}", "Ngoài giờ mở cửa", "Chưa rõ giờ mở cửa, kiểm trước khi đi". Không chặn lưu | Sửa |
| Xung đột | "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." | Tải lại |
| Phương án không còn | Ở chế độ xem trước: "Các phương án này không còn. Vui lòng mở lại chuyến đi." | Mở chuyến |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Hoạt động, chặng, quán ăn | `days[].activities`, `days[].legs`, `days[].diningOptions` | Thiếu thời gian của chặng thì ghi "chưa xác định" |
| Gợi ý chưa xếp giờ | `unscheduledSuggestions` kèm lý do | Rỗng thì ẩn khối |
| Nơi ở | `lodgingOptions` | Thiếu giá, khoảng cách thì ghi "chưa xác định"; thiếu đánh giá thì ẩn |

## Tiêu chí hiển thị
- Người dùng đang xem trước bấm Back → về So sánh phương án, chưa chọn gì.
- Người dùng đổi giờ làm hai hoạt động chồng nhau → thấy cảnh báo, thay đổi vẫn được lưu.
- Người dùng tạo lại lịch → hoạt động cố định và hoạt động đã sửa tay giữ nguyên; lịch cũ còn đến khi bấm "Chọn phương án này".

## Ghi chú
- Thứ tự trong ngày đi theo giờ bắt đầu. Muốn đổi thứ tự thì đổi giờ, không có kéo thả.
