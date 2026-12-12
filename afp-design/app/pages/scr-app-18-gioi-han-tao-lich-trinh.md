# SCR-APP-18 · Giới hạn tạo lịch trình

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-27, 73, 93 |
| Tính năng | FL2-16, 44, 65 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm tạo khi đã dùng đủ 10 lần trong ngày, ở mọi nơi tạo lịch.
- Ra: Đóng: màn trước, dữ liệu còn nguyên.

## Bố cục
Từ trên xuống:
- Hộp thoại "Bạn đã tạo 10 lần hôm nay", câu "Lượt mới có lúc 00:00. Thông tin chuyến đi đã được giữ."
- Nút chính "Đã hiểu". Có lịch rồi thì thêm "Sửa lịch bằng tay".

## Component
`Dialog`, `GenerationLimit`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Hết lượt | Hộp thoại hiện ngay, không gọi AI | Đã hiểu |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Giờ có lượt mới | Hiện theo giờ Việt Nam | Không có thì ghi "ngày mai" |

## Tiêu chí hiển thị
- Người dùng hết lượt → vẫn xem và sửa tay lịch đã có.
