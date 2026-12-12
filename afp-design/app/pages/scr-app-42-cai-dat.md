# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 77, 95, 98 |
| Tính năng | FL2-05, 48, 52, 70, 71 |
| Backend | Có. `GET /account/me`, đăng xuất, số chuyến. Hai công tắc nhắc lịch và vị trí chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar.
- Ra: Hồ sơ, Liên kết tài khoản, Quyền riêng tư, Thông tin ứng dụng. Email chưa xác minh: Xác minh email. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Ảnh bìa, avatar nhân vật nón lá, email đang dùng, dòng "Đã lập {n} chuyến".
- Email chưa xác minh: dải "Email chưa xác minh" với nút "Xác minh".
- Các mục: Hồ sơ du lịch, Cách đăng nhập, Quyền riêng tư, Thông tin ứng dụng, Đăng xuất.
- Khi backend có: hai công tắc mặc định tắt "Nhắc trước 30 phút", "Theo dõi vị trí khi mở app".

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đăng xuất | Hộp thoại "Đăng xuất khỏi Travel Connect?" và "Chuyến đi của bạn vẫn được giữ." | Đăng xuất |
| Mất mạng | Các mục vẫn mở được; số chuyến ẩn. Đăng xuất vẫn xoá phiên trên máy | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `email` | Không áp dụng |
| Xác minh | `emailVerification` | `verified` và `not_required` thì không có dải |
| Số chuyến | `pagination.total` của danh sách chuyến | Không tải được thì ẩn, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google → không thấy dải nhắc xác minh email.
