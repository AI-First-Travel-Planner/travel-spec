# SCR-APP-38 · Bài đăng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101, 103 |
| Tính năng | FL2-75, 77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng.
- Ra: Địa điểm: Chi tiết hoạt động ở chế độ địa điểm. Báo cáo: Báo cáo bài đăng.

## Bố cục
Từ trên xuống:
- Ảnh đầu màn, tên chuyến, người đăng, số ngày, chi phí.
- Lịch theo ngày, chỉ xem. Chỉ có địa điểm và giờ.
- Chấm 1 đến 5 sao cho bài.
- Menu: Báo cáo bài, Chặn người này. Bài của mình: Gỡ bài.

## Component
`AppBar`, `DayTabs`, `ActivityRow`, `RatingInput`, `Avatar`, `Dialog`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Bài đã gỡ | "Bài này không còn nữa." | Về Cộng đồng |
| Chặn | Hộp thoại "Chặn {tên}? Bạn sẽ không thấy bài của người này." | Chặn |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lịch trong bài | Bản chụp lúc đăng | Không có |

## Tiêu chí hiển thị
- Người đăng xem bài của mình → không tự chấm sao được.

## Ghi chú
- Chưa có nút "Dùng lịch này": BRD không nêu. Muốn có thì thêm vào CR.
