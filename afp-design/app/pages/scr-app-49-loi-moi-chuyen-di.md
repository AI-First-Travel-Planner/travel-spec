# SCR-APP-49 · Lời mời chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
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
- Trọn màn như một tấm thiệp: ảnh nơi đến ở nửa trên, ảnh đại diện lớn của người mời nằm giữa mép ảnh, "Minh Anh rủ bạn đi Vũng Tàu".
- Ngày đi, ngày về; ảnh đại diện những người đã vào và "3 người tham gia". Không có nút quay lại và chưa thấy lịch trình.
- "Mọi người trong chuyến sẽ thấy tên và ảnh đại diện của bạn."
- Nút chính "Tham gia", nút chữ "Để sau". Bấm tham gia thì nút đổi thành "Đang vào chuyến…", xong vào thẳng Lịch trình kèm snackbar "Bạn đã vào chuyến đi".

## Component
`Avatar`, `Members`, `Mascot`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa đăng nhập | Vẫn thấy đủ lời mời, nút chính là "Đăng nhập để tham gia" | Đăng nhập hoặc Đăng ký, xong quay lại đúng lời mời này |
| Lời mời hỏng | Nền xanh, không có ảnh và thông tin chuyến. "Lời mời không dùng được nữa", "Đường dẫn đã hết hạn hoặc đã bị thu lại. Nhờ bạn của bạn gửi lại nhé." | "Về Trang chủ" |
| Đã là thành viên | Vào thẳng Lịch trình | Không có |
| Chuyến đủ người | "Chuyến đi đã đủ người", "Chuyến này có 4 người và đã đủ chỗ. Nhờ {tên} tăng số người rồi mở lại lời mời." | "Về Trang chủ" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thông tin chuyến | Chỉ phần tóm tắt | Không có |

## Tiêu chí hiển thị
- Người chưa có tài khoản mở đường dẫn → tạo tài khoản xong thấy đúng lời mời này.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-49 | Khung chính |
| SCR-APP-49b | Chưa đăng nhập |
| SCR-APP-49c | Vừa tham gia |
| SCR-APP-49d | Lời mời không dùng được |
| SCR-APP-49e | Chuyến đi đã đủ người |
| SCR-APP-49f | Đang mở lời mời |

## Ghi chú
- Trạng thái "đủ người" là suy luận từ quy tắc số người, cần chủ dự án xác nhận.
