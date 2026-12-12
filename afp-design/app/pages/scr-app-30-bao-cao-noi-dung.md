# SCR-APP-30 · Báo cáo nội dung

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M2 |
| Mã BRD | SR-ATP2-80; FR-ATP2-82, 93 |
| Tính năng | FL2-54, 65 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Menu của Lịch trình; nhấn giữ tin của AI (M3).
- Ra: Gửi xong: màn trước và snackbar "Cảm ơn bạn. Chúng tôi sẽ xem lại."

## Bố cục
Từ trên xuống:
- "Có gì chưa đúng?" và năm lý do chọn một: Địa điểm không tồn tại hoặc đóng cửa; Giờ hoặc giá sai; Lịch trình khó thực hiện; Nội dung không phù hợp; Khác.
- Hai lý do đầu cho chọn địa điểm liên quan. "Khác" có ô ghi chú.
- Nút "Gửi báo cáo".

## Component
`BottomSheet`, `ReportContent`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa chọn lý do | Nút khoá | Chọn lý do |
| Gửi lỗi | "Chưa gửi được." Giữ nội dung đã nhập | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do | Danh sách cố định của BRD | Không có |

## Tiêu chí hiển thị
- Người dùng báo "Giờ hoặc giá sai" → lịch của họ không tự đổi.
