# SCR-APP-40 · Điều khoản đăng bài

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-103 |
| Tính năng | FL2-77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm "Đăng chuyến đi" lần đầu.
- Ra: Đồng ý: Đăng chuyến đi. Không: Cộng đồng.

## Bố cục
Từ trên xuống:
- "Trước khi đăng". Năm ý ngắn: nội dung của bạn, không xúc phạm, không quảng cáo, không lộ thông tin người khác, vi phạm thì bị gỡ và khoá đăng bài vĩnh viễn.
- Liên kết đọc toàn văn. Nút "Đồng ý và tiếp tục", nút "Để sau".

## Component
`Dialog`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Đã đồng ý hay chưa | Theo tài khoản | Không có thì coi như chưa |

## Tiêu chí hiển thị
- Người dùng đã đồng ý → lần sau vào thẳng Đăng chuyến đi.
