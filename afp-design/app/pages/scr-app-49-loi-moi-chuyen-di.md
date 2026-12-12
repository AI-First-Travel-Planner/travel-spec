# SCR-APP-49 · Lời mời chuyến đi

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-100 |
| Tính năng | FL2-74 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đường dẫn mời. Chưa đăng nhập thì qua Đăng nhập rồi quay lại đây.
- Ra: Tham gia: Lịch trình. Để sau: Trang chủ.

## Bố cục
Từ trên xuống:
- "{tên} mời bạn cùng đi", thẻ chuyến: ảnh, điểm đến, ngày, số người đã tham gia.
- Dòng nhỏ "Mọi người trong chuyến thấy tên và ảnh đại diện của bạn."
- Nút chính "Tham gia", nút "Để sau".

## Component
`Dialog`, `TripCard`, `Avatar`, `Members`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Lời mời hỏng | "Đường dẫn này không dùng được nữa. Nhờ bạn của bạn gửi lại." | Về Trang chủ |
| Đã là thành viên | Vào thẳng Lịch trình | Không có |
| Chuyến đủ người | "Chuyến đã đủ {n} người. Nhờ chủ chuyến tăng số người." | Đóng |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thông tin chuyến | Chỉ phần tóm tắt | Không có |

## Tiêu chí hiển thị
- Người chưa có tài khoản mở đường dẫn → tạo tài khoản xong thấy đúng lời mời này.

## Ghi chú
- Trạng thái "đủ người" là suy luận từ quy tắc số người, cần chủ dự án xác nhận.
