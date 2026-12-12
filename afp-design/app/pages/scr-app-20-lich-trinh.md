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
- **Đầu màn**: ảnh điểm đến, tên các điểm đến, ngày và số người. Nút quay lại và nút "..." tròn nằm trên ảnh. Cuộn qua ảnh thì còn một thanh nhỏ có tên chuyến và hai nút đó.
- Nút gạt ba mục: Theo ngày, Bản đồ, Chi phí.
- **Hàng ngày**: "Ngày 1, T6, 18/12", ngày đang xem nền vàng, cuộn ngang được tới 14 ngày. Chuyến nhiều điểm đến thì ngày đầu ở mỗi nơi có tên nơi đó.
- **Hoạt động**: mỗi hoạt động một thẻ, gồm ảnh (chưa có ảnh thì ô có biểu tượng loại), giờ bắt đầu và kết thúc, tên. Có cảnh báo hoặc đã cố định thì thêm một dòng có icon. Bấm thẻ mở Chi tiết hoạt động.
- Giữa hai thẻ là đường chấm và chặng di chuyển: icon phương tiện, thời gian, quãng đường.
- Ngày di chuyển liên tỉnh: đầu ngày có thẻ nền xanh nhạt "Tàu hoả, Huế tới Đà Nẵng" và thời gian ước tính.
- Dưới các hoạt động là nút "Thêm hoạt động", rồi dòng "Ăn ở đâu trong ngày?", bấm mở tấm trượt tối đa 3 quán; quán đầu ghi "Dùng để tính chi phí".
- Ở ngày cuối có thêm dòng "Nơi ở" và "Gợi ý chưa xếp giờ", bấm mở tấm trượt cùng kiểu; rồi câu "Hãy kiểm tra giờ mở cửa và giá trước khi đi."
- **Xem trước**: dòng phụ đầu màn là "Lịch 1, 4.600.000 đ ước tính"; không có nút gạt, nút "..." và "Thêm hoạt động"; chân màn cố định có "Chọn lịch này" và "Quay lại so sánh".
- **Đã chọn**: sửa được. Nút "..." mở tấm trượt: Đổi thông tin chuyến đi, Tạo lại lịch trình, Xoá chuyến đi.
- **Đang đi**: mở đúng ngày hôm nay, nút ngày ghi "Hôm nay". Hoạt động đã qua thì mờ và có dấu tích; hoạt động sắp tới có viền vàng và nhãn "Tiếp theo".
- Khi backend có: thời tiết trong nút ngày, nút chia sẻ, ảnh người đi cùng, mục Tối ưu lịch trình trong "...".

## Component
`AppBar`, `Tabs`, `DayTabs`, `ActivityRow`, `LegRow`, `PlaceRow`, `DecisionBar`, `AiMark`, `WeatherDay`, `Members`, `Banner`, `Snackbar`, `Dialog`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương của ảnh, nút gạt, hàng ngày và ba hoạt động | Không có |
| Ngày trống | Nhân vật và "Ngày này chưa có hoạt động" | "Thêm hoạt động" |
| Đã lưu | Snackbar "Đã lưu". Quá 2 giây chưa xong thì "Đang lưu…" | Không có |
| Lưu lỗi | Snackbar "Chưa lưu được thay đổi." Dòng vừa sửa trở về như cũ | Thử lại |
| Lệch thông tin | Dải vàng "Lịch này lập theo thông tin cũ" kèm cái vừa đổi, vd "Ngày về vừa đổi sang T2, 21/12." | "Tạo lại" |
| Cảnh báo | Trong thẻ hoạt động: "Trùng giờ với {tên}", "Ngoài giờ mở cửa", "Chưa rõ giờ mở cửa, kiểm trước khi đi". Không chặn lưu | Bấm thẻ để sửa |
| Xung đột | Hộp thoại "Lịch vừa được sửa ở máy khác", "Tải lại để xem bản mới nhất rồi sửa tiếp." | "Tải lại" |
| Phương án không còn | Như SCR-APP-19h | "Mở chuyến đi" |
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
- Người dùng tạo lại lịch → hoạt động cố định và hoạt động đã sửa tay giữ nguyên; lịch cũ còn đến khi bấm "Chọn lịch này".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-20 | Khung chính |
| SCR-APP-20b | Xem trước, chưa chọn |
| SCR-APP-20c | Đang đi |
| SCR-APP-20d | Có cảnh báo và hoạt động cố định |
| SCR-APP-20e | Ngày trống |
| SCR-APP-20f | Ngày sang nơi khác |
| SCR-APP-20g | Lịch lập theo thông tin cũ |
| SCR-APP-20h | Mở tuỳ chọn |
| SCR-APP-20i | Quán ăn trong ngày |
| SCR-APP-20j | Ngày cuối |
| SCR-APP-20k | Đang tải |
| SCR-APP-20l | Vừa được sửa ở máy khác |
| SCR-APP-20m | Khi có thời tiết, chia sẻ, đi cùng |

## Ghi chú
- Thứ tự trong ngày đi theo giờ bắt đầu. Muốn đổi thứ tự thì đổi giờ, không có kéo thả.
