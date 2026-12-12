# SCR-APP-41 · Báo cáo bài đăng

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-103 |
| Tính năng | FL2-77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Menu của Bài đăng.
- Ra: Gửi xong: Bài đăng và snackbar "Đã gửi báo cáo."

## Bố cục
Từ trên xuống:
- Lý do chọn một: Xúc phạm hoặc quấy rối; Quảng cáo, lừa đảo; Lộ thông tin cá nhân; Thông tin sai; Khác (có ô ghi chú).
- Ô đánh dấu "Chặn luôn người này". Nút "Gửi báo cáo".

## Component
`BottomSheet`, `ReportContent`, `Checkbox`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Gửi lỗi | "Chưa gửi được." Giữ nội dung | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do | Danh sách đề xuất, BRD chưa liệt kê | Không có |

## Tiêu chí hiển thị
- Người dùng báo cáo → người đăng không biết ai báo.
