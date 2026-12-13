# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 77, 95, 98 |
| Tính năng | FL2-05, 48, 52, 70, 71 |
| Backend | Có. `GET /account/me`, hồ sơ du lịch, đăng xuất, danh sách chuyến. Tên hiển thị và nhắc lịch chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar ở Trang chủ.
- Ra: Hồ sơ, Liên kết tài khoản, Quyền riêng tư, Điều khoản và chính sách, Thông tin ứng dụng, cài đặt máy. "Xác minh": Xác minh email. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Ảnh bìa là điểm đến của chuyến đã qua gần nhất, chưa có thì Vũng Tàu. Avatar nhân vật nón lá đè lên mép ảnh, bên cạnh là tên, email và nút bút mở Hồ sơ. Cuộn qua ảnh thì thanh trạng thái có nền.
- Chưa có tên (DQ-30): email đứng chỗ tên, dòng dưới là cách đăng nhập, vd "Đăng nhập bằng email".
- **Nơi đã đi**: chỉ những nơi đã đi, mới nhất đứng đầu, cuộn ngang. Mỗi nơi có ảnh tròn viền vàng, tên và tháng đi; nơi chưa có ảnh thì nền xanh và nhân vật. Bên phải tiêu đề là "{n} nơi". Chỉ để xem, không bấm được. Chưa đi nơi nào thì ẩn cả mục.
- **Sở thích du lịch**: cả thẻ là một nút, mở Hồ sơ kèm sẵn bảng chọn sở thích. Hiện sẵn sở thích và phương tiện đã chọn. Chưa chọn thì có câu "Chọn một lần, lần sau khỏi nhập lại khi tạo chuyến." và chữ "Thêm" thay cho "Sửa".
- **Quyền truy cập**: hai công tắc mặc định tắt, "Thông báo" (Nhắc trước giờ đi 30 phút) và "Vị trí" (Chỉ khi đang mở app). Tính năng nào chưa có thì ẩn dòng đó, cả hai chưa có thì ẩn mục.
- **Tài khoản**: "Đăng nhập và mật khẩu" mở Liên kết tài khoản, "Dữ liệu và quyền riêng tư" (Gồm xoá tài khoản) mở Quyền riêng tư.
- Cuối màn: nút nền đỏ "Đăng xuất" hết chiều ngang, dưới là hai liên kết nhỏ "Điều khoản" và "Thông tin ứng dụng".
- Email chưa xác minh: dải "Email chưa xác minh" với nút "Xác minh", đứng trên Nơi đã đi.

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương tên, email, Nơi đã đi; các dòng và Đăng xuất vẫn dùng được | Không có |
| Đăng xuất | Hộp thoại "Đăng xuất?" và "Chuyến đi của bạn vẫn được giữ. Đăng nhập lại là thấy." | "Ở lại", hoặc "Đăng xuất" nền đỏ |
| Bật quyền lần đầu | Hộp thoại giải thích trước: "Nhắc bạn trước giờ đi?" hoặc "Cho app biết vị trí?". Công tắc chưa bật | "Tiếp tục" thì điện thoại hỏi quyền, "Để sau" thì giữ tắt |
| Máy đang chặn quyền | Công tắc thay bằng "Đang chặn. Mở cài đặt máy" | Bấm dòng để mở cài đặt của app trên máy; quay lại thì app đọc lại quyền |
| Mất mạng | Các dòng vẫn mở được; ẩn Nơi đã đi. Đăng xuất vẫn xoá phiên trên máy | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `email` | Không áp dụng |
| Cách đăng nhập | `signInMethods` | Không áp dụng |
| Xác minh | `emailVerification` | `verified` và `not_required` thì không có dải |
| Sở thích du lịch | `travel-profile`: `interests`, `preferredTransport` | Không tải được thì ẩn các nhãn, thẻ vẫn mở được |
| Quyền truy cập | Quyền của app trên điện thoại | Không áp dụng |
| Nơi đã đi | Các chuyến `hasItinerary` có `endDate` trước hôm nay, gom theo điểm đến; tháng lấy từ chuyến gần nhất tới nơi đó | Không tải được thì ẩn, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google → không thấy dải nhắc xác minh email.
- Người dùng đi Hội An hai lần → Hội An chỉ tính một nơi, ghi tháng của lần gần nhất.
- Người dùng xoá chuyến đã qua duy nhất tới một nơi → nơi đó trở lại "Chưa đi".
- Người dùng từ chối quyền → công tắc tắt, phần khác của app vẫn dùng được.
- Người dùng tắt công tắc → app ngừng nhắc hoặc ngừng lấy vị trí; quyền trên máy không đổi.
- Người dùng bấm Đăng xuất → còn đăng nhập cho tới khi xác nhận ở hộp thoại.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-42 | Khung chính |
| SCR-APP-42b | Email chưa xác minh |
| SCR-APP-42c | Người mới, chưa có tên |
| SCR-APP-42d | Hỏi lại khi đăng xuất |
| SCR-APP-42e | Đang tải |
| SCR-APP-42g | Giải thích trước khi xin quyền |
| SCR-APP-42h | Máy đang chặn quyền |

## Ghi chú
- "Nơi đã đi" suy từ ngày của chuyến, app không kiểm tra người dùng có đi thật hay không. Không gửi gì thêm lên máy chủ.
