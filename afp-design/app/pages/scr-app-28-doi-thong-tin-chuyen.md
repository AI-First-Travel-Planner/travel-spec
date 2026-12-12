# SCR-APP-28 · Đổi thông tin chuyến

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-39 |
| Tính năng | FL2-24 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Lưu Biểu mẫu chuyến đi của một chuyến đã có lịch.
- Ra: Giữ lịch cũ: Lịch trình có dải báo lệch. Tạo lại: Chờ tạo lịch trình. Đóng: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Hộp thoại "Thông tin chuyến đã đổi". Liệt kê cái đã đổi: "Số người: 2 thành 4".
- Nút "Tạo lại lịch trình" kèm "Còn {n} lần hôm nay", nút "Giữ lịch hiện tại".
- Dòng nhỏ "Lịch cũ còn nguyên đến khi bạn chọn lịch mới."

## Component
`Dialog`, `GenerationLimit`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Hết lượt | Nút tạo lại khoá, ghi "Hết lượt hôm nay" | Giữ lịch hiện tại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách thay đổi | So bản cũ và bản mới trên app | Không có |

## Tiêu chí hiển thị
- Người dùng chọn giữ lịch cũ → thông tin mới được lưu, lịch không đổi, có dải báo lệch.
