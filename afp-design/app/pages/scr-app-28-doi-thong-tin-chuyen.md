# SCR-APP-28 · Đổi thông tin chuyến

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-39 |
| Tính năng | FL2-24 |
| Backend | Có. `PATCH /trip/trips/{id}`, tạo lại bằng `plan-jobs` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Lưu Biểu mẫu chuyến đi của một chuyến đã có lịch.
- Ra: Giữ lịch cũ: Lịch trình. Tạo lại: Chờ tạo lịch trình. Đóng: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Hộp thoại "Thông tin chuyến đã đổi". Liệt kê cái đã đổi: "Ngày về: CN, 20/12 thành T3, 22/12".
- Đổi ngày, điểm đến hoặc thứ tự điểm đến: câu "Lịch hiện tại không còn khớp." Nút "Tạo lại lịch trình", nút "Giữ lịch hiện tại".
- Chỉ đổi ngân sách hoặc số người: không có hộp thoại. Về Lịch trình kèm snackbar "Đã tính lại chi phí."
- Dòng nhỏ "Hoạt động đã cố định hoặc đã sửa tay được giữ. Lịch cũ còn đến khi bạn chọn lịch mới."

## Component
`Dialog`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tạo dở | Thêm câu "Lượt tạo đang chạy sẽ dừng." khi đổi ngày, điểm đến, ngân sách hoặc số người | Lưu, hoặc Quay lại |
| Xung đột | "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." | Tải lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách thay đổi | So bản cũ và bản mới trên app | Không có |

## Tiêu chí hiển thị
- Người dùng chọn giữ lịch cũ → thông tin mới được lưu, lịch không đổi, có dải báo lệch.
