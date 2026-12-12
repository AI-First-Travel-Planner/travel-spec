# SCR-APP-18 · Giới hạn tạo lịch trình

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-27, 73, 93 |
| Tính năng | FL2-16, 44, 65 |
| Backend | Chưa chạy. Contract có mã `COMMON_RATE_LIMITED`, nhưng số lượt chưa chốt (OQ-16) và mã nguồn chưa giới hạn lượt tạo |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm tạo lịch trình mà bị giới hạn tần suất.
- Ra: "Đã hiểu", "Để sau" hoặc đóng: màn trước, dữ liệu còn nguyên. "Tạo lịch trình": Chờ tạo lịch trình. "Sửa lịch bằng tay": Lịch trình.

## Bố cục
Từ trên xuống:
- Hộp thoại giữa màn, trên màn đang đứng: nhân vật đang nghỉ trong vòng tròn, tiêu đề "Nghỉ tay một chút nhé", câu "Bạn vừa tạo lịch nhiều lần liên tiếp. Thông tin chuyến đi vẫn được giữ."
- Biết thời gian chờ thì có đồng hồ đếm ngược {mm:ss} và vòng tròn vơi dần. Về 0 thì hộp thoại tự đổi sang Hết giờ chờ, không tự gửi lại.
- Nút chính "Đã hiểu". Chuyến đã có lịch thì thêm nút chữ "Sửa lịch bằng tay".

## Component
`Dialog`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Biết thời gian chờ | Đồng hồ đếm ngược | "Đã hiểu" |
| Không biết thời gian chờ | "Bạn vừa tạo lịch nhiều lần liên tiếp. Thử lại sau ít phút, thông tin chuyến đi vẫn được giữ." Không ghi số | "Đã hiểu" |
| Hết giờ chờ | "Tạo tiếp được rồi", "Thông tin chuyến đi vẫn còn đủ." | "Tạo lịch trình", hoặc "Để sau" |
| Chuyến đã có lịch | Như trên | Thêm "Sửa lịch bằng tay" |
| Đủ 10 lần trong ngày, khi backend có | "Hôm nay đã đủ 10 lần tạo", "Bạn tạo tiếp được từ 00:00 ngày mai, {dd/mm}. Lần tạo bị lỗi không tính." | "Đã hiểu" |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thời gian chờ | `Retry-After` | Không có thì không ghi số |

## Tiêu chí hiển thị
- Người dùng bị giới hạn → vẫn xem và sửa tay lịch đã có.
- Người dùng đóng hộp thoại rồi bấm tạo khi chưa hết giờ → hộp thoại mở lại với thời gian còn lại đúng.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-18 | Khung chính |
| SCR-APP-18b | Chưa biết phải chờ bao lâu |
| SCR-APP-18c | Hết giờ chờ |
| SCR-APP-18d | Chuyến đã có lịch |
| SCR-APP-18e | Khi có giới hạn 10 lần mỗi ngày |

## Ghi chú
- Không hiện "Còn {n} trên 10 lần" ở bất kỳ màn nào vì backend không đếm lượt.
- Giới hạn 10 lần mỗi ngày là FR-ATP2-27 (Must). Backend chưa làm, khung SCR-APP-18e vẽ trước.
