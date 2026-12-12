# SCR-APP-20 · Lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-01, 20, 30; FR-ATP2-22, 26, 30, 31, 32, 33, 34, 35, 36, 38, 46, 71, 72, 74, 82, 87, 90, 91, 96, 97, 98; NFR-ATP2-13 |
| Tính năng | FL2-12, 14, 17, 18, 19, 21, 22, 23, 24, 45, 54, 61, 62, 64, 67, 68, 71 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: So sánh phương án (xem trước), Trang chủ, Hành trình, thông báo nhắc lịch (M3).
- Ra: Hoạt động: Chi tiết hoạt động. Chặng: Chặng di chuyển. Tab: Bản đồ, Chi phí, Chi tiêu (M3). Menu: Biểu mẫu chuyến đi, Chờ tạo lịch trình, Tối ưu (M2), Báo cáo (M2), Thành viên (M3).

## Bố cục
Từ trên xuống:
- Đầu màn là ảnh điểm đến, tên chuyến, ngày, số người. Cuộn thì thu thành thanh nhỏ.
- Các tab: Theo ngày, Bản đồ, Chi phí, thêm Chi tiêu ở M3.
- Hàng chọn ngày "Ngày 1 T6 18/12". Dưới đó là các hoạt động theo giờ, xen giữa là các chặng.
- Mỗi hoạt động: giờ, ảnh, tên, mô tả một dòng, nhãn. Bữa ăn và nơi ở có icon riêng.
- Cuối ngày: nút "Thêm hoạt động". Cuối màn: "Hãy kiểm tra giờ mở cửa và giá trước khi đi."
- **Xem trước**: viền nét đứt, không có nút sửa, thanh đáy có "Chọn phương án này" và "Quay lại so sánh".
- **Đã chọn**: viền liền, sửa được. Menu "...": Đổi thông tin chuyến, Tạo lại lịch trình, Xoá chuyến.
- **Đang đi**: mở đúng ngày hôm nay, hoạt động sắp tới được đánh dấu.
- M2: menu thêm Tối ưu lịch trình, Báo cáo; kéo đổi thứ tự; ghim cố định hoạt động.
- M3: thời tiết theo ngày, nút chia sẻ, hàng avatar thành viên, chặng liên tỉnh, dải "Bạn có thể đến muộn 20 phút", dải "{tên} không còn trong dữ liệu".

## Component
`AppBar`, `Tabs`, `DayTabs`, `ActivityRow`, `LegRow`, `DecisionBar`, `AiMark`, `WeatherDay`, `Members`, `Banner`, `Snackbar`, `Dialog`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương ba hoạt động | Không có |
| Ngày trống | "Ngày này chưa có hoạt động." | Thêm hoạt động |
| Đang lưu | "Đang lưu…" rồi "Đã lưu" ở thanh trên. Quá 2 giây mới hiện vòng tải | Không có |
| Lưu lỗi | Snackbar "Chưa lưu được thay đổi." Dòng vừa sửa trở về như cũ | Thử lại |
| Lệch thông tin | Dải "Lịch này lập cho 2 người, 5.000.000 đ. Thông tin chuyến đã đổi." | Tạo lại |
| Cảnh báo | Tại hoạt động: "Ngoài giờ mở cửa", "Không kịp di chuyển", "Chưa rõ giờ mở cửa, kiểm trước khi đi". Không chặn lưu | Sửa |
| Xung đột | "Chuyến vừa được sửa ở máy khác." | Tải lại |
| Mất mạng | M1, M2: trạng thái mất mạng. M3: xem được bản trên máy, khoá sửa, ảnh là khung mặc định | Thử lại |
| Tạo lại từng ngày | Chỉ bật khi đợt thử AI không đạt (FR-ATP2-26): nút "Tạo lại ngày này", rồi chọn "Dùng ngày mới" hoặc "Giữ ngày hiện tại" | Chọn |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Giờ, tên, ghi chú | `Itinerary.activities` | Không có giờ mở cửa thật thì hiện nhãn, không để trống |
| Chi phí | Tổng của chuyến | Khoản mặc định gắn "ước tính" |
| Thời tiết (M3) | Dự báo theo ngày | Ngày quá xa chưa có dự báo thì ẩn dòng, không đoán |

## Tiêu chí hiển thị
- Người dùng đang xem trước bấm Back → về So sánh phương án, chưa chọn gì.
- Người dùng đổi giờ làm hai hoạt động chồng nhau → thấy cảnh báo, thay đổi vẫn được lưu.
- Người dùng tạo lại lịch → lịch cũ còn nguyên đến khi bấm "Chọn phương án này".
