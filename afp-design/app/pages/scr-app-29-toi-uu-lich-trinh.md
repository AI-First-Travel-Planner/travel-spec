# SCR-APP-29 · Tối ưu lịch trình

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-73 |
| Tính năng | FL2-44 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Menu của Lịch trình.
- Ra: Tối ưu: chờ ngay trong tấm. "Dùng lịch mới": Lịch trình mới. "Giữ lịch hiện tại": Lịch trình cũ.

## Bố cục
Từ trên xuống:
- **Chọn**, tấm trượt "Bạn muốn lịch thế nào?": hai ô lớn "Rẻ hơn, tổng chi phí thấp hơn" và "Gần hơn, ít thời gian đi lại hơn". Chạm là AI tìm luôn, không có nút xác nhận. Dưới cùng: "Hoạt động cố định vẫn giữ nguyên. Lịch này không đổi tới khi bạn chọn lịch mới."
- **Chờ**: nhân vật đang nghĩ, "AI đang tìm lịch rẻ hơn", "Thường mất dưới một phút. Đóng lại thì AI vẫn tìm tiếp.", nút "Đóng".
- **Kết quả**: nhân vật vui và con số được lợi chữ lớn, "Rẻ hơn 330.000 đ" hoặc "Bớt 9 phút đi lại"; hai ô Chi phí và Thời gian đi lại, số mới ở trên, số cũ gạch ngang, bằng nhau thì ghi "Không đổi"; "{n} chỗ thay đổi" liệt kê đổi từ gì sang gì. Nút chính "Dùng lịch mới", nút chữ "Giữ lịch hiện tại".
- Dùng lịch mới: về Lịch trình, snackbar "Đã dùng lịch mới".

## Component
`BottomSheet`, `OptimizeOptions`, `AiMark`, `GeneratingProgress`, `DecisionBar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đóng tấm khi AI đang tìm | Tìm xong thì Lịch trình có dải "AI đã tìm được lịch rẻ hơn", "Giảm 330.000 đ" | "Xem" mở lại kết quả |
| Không tốt hơn được | "Lịch của bạn đã rẻ nhất" hoặc "đã gọn nhất", "AI không tìm được lịch nào rẻ hơn." | "Đã hiểu", hoặc tìm theo kiểu còn lại |
| Lỗi | "Chưa tìm được lịch mới", "AI đang gặp lỗi. Lịch của bạn không đổi." | "Thử lại", hoặc "Để sau" |
| Bị giới hạn lượt tạo | Mở Giới hạn tạo lịch trình | "Đã hiểu" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| So sánh | Lịch hiện tại và lịch đề xuất | Không có |

## Tiêu chí hiển thị
- Người dùng có hoạt động đã cố định → lịch mới giữ nguyên hoạt động đó.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-29 | Khung chính |
| SCR-APP-29b | AI đang tìm |
| SCR-APP-29c | Có lịch rẻ hơn |
| SCR-APP-29d | Có lịch gần hơn |
| SCR-APP-29e | Lịch đã gọn nhất |
| SCR-APP-29f | Chưa tìm được |
| SCR-APP-29g | Đã dùng lịch mới |
| SCR-APP-29h | Đóng tấm rồi AI mới tìm xong |
