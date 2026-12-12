# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 77, 95, 98 |
| Tính năng | FL2-05, 48, 52, 70, 71 |
| Backend | Có. `GET /account/me`, đăng xuất, danh sách chuyến. Tên hiển thị, hai công tắc nhắc lịch và vị trí chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar ở Trang chủ.
- Ra: Hồ sơ, Liên kết tài khoản, Quyền riêng tư, Thông tin ứng dụng. "Xác minh": Xác minh email. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Ảnh bìa là điểm đến của chuyến đã qua gần nhất, chưa có thì Vũng Tàu. Avatar nhân vật nón lá đè lên mép ảnh, bên cạnh là tên và email. Cuộn qua ảnh thì thanh trạng thái có nền.
- Chưa có tên (DQ-30): email đứng chỗ tên, dòng dưới là cách đăng nhập, vd "Đăng nhập bằng email".
- **Nơi đã đi**: sáu điểm đến trong app, cuộn ngang, nơi đã đi đứng trước, mới nhất đầu tiên. Nơi đã đi có ảnh màu, viền vàng và tháng đi; chưa đi thì ảnh xám và "Chưa đi". Bên phải tiêu đề là "{n} trên 6". Chỉ để xem, không bấm được. Chưa đi nơi nào thì ẩn cả mục.
- Các dòng: Hồ sơ du lịch, Cách đăng nhập, Quyền riêng tư, Thông tin ứng dụng. Mỗi dòng có biểu tượng, tên, một câu phụ. Màn nào chưa có thì ẩn dòng đó.
- Cuối màn: nút chữ đỏ "Đăng xuất".
- Email chưa xác minh: dải "Email chưa xác minh" với nút "Xác minh", đứng trên Nơi đã đi.
- Khi backend có: hai công tắc mặc định tắt "Nhắc lịch" (trước giờ đi 30 phút) và "Theo dõi vị trí" (chỉ khi đang mở app). Bật lần đầu mới xin quyền.

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương tên, email, Nơi đã đi; các dòng và Đăng xuất vẫn dùng được | Không có |
| Đăng xuất | Hộp thoại "Đăng xuất?" và "Chuyến đi của bạn vẫn được giữ. Đăng nhập lại là thấy." | "Ở lại" hoặc "Đăng xuất" |
| Mất mạng | Các dòng vẫn mở được; ẩn Nơi đã đi. Đăng xuất vẫn xoá phiên trên máy | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `email` | Không áp dụng |
| Cách đăng nhập | `signInMethods` | Không áp dụng |
| Xác minh | `emailVerification` | `verified` và `not_required` thì không có dải |
| Nơi đã đi | Các chuyến `hasItinerary` có `endDate` trước hôm nay, gom theo điểm đến; tháng lấy từ chuyến gần nhất tới nơi đó | Không tải được thì ẩn, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google → không thấy dải nhắc xác minh email.
- Người dùng đi Hội An hai lần → Hội An chỉ tính một nơi, ghi tháng của lần gần nhất.
- Người dùng xoá chuyến đã qua duy nhất tới một nơi → nơi đó trở lại "Chưa đi".
- Người dùng bấm Đăng xuất → còn đăng nhập cho tới khi xác nhận ở hộp thoại.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-42 | Khung chính |
| SCR-APP-42b | Email chưa xác minh |
| SCR-APP-42c | Người mới, chưa có tên |
| SCR-APP-42d | Hỏi lại khi đăng xuất |
| SCR-APP-42e | Đang tải |
| SCR-APP-42f | Khi có Nhắc lịch, Vị trí |

## Ghi chú
- "Nơi đã đi" suy từ ngày của chuyến, app không kiểm tra người dùng có đi thật hay không. Không gửi gì thêm lên máy chủ.
