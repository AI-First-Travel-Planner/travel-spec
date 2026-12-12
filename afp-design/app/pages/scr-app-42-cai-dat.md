# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 77, 85, 95, 98 |
| Tính năng | FL2-05, 48, 52, 70, 71 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar.
- Ra: Thông tin ứng dụng. Đăng xuất: Đăng nhập. M2: Hồ sơ, Liên kết tài khoản, Quyền riêng tư.

## Bố cục
Từ trên xuống:
- Ảnh bìa, avatar, tên hiển thị, số điện thoại hoặc Google đang dùng, che bớt: "090 *** 4567".
- Số chuyến: "Đã lập {n} chuyến".
- M1: Thông tin ứng dụng, Đăng xuất.
- M2: thêm Hồ sơ, Liên kết tài khoản, Quyền riêng tư.
- M3: thêm hai công tắc mặc định tắt: "Nhắc trước 30 phút", "Theo dõi vị trí khi mở app".

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đăng xuất | Hộp thoại "Đăng xuất khỏi Travel Connect?" | Đăng xuất |
| Từ chối quyền | Công tắc trở về tắt, "Chưa có quyền. Bật trong cài đặt điện thoại." | Mở cài đặt điện thoại |
| Mất mạng | Các mục vẫn mở được; số chuyến ẩn. Đăng xuất vẫn xoá phiên trên máy | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Số chuyến | `pagination.total` của danh sách chuyến | Không tải được thì ẩn, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng bật "Nhắc trước 30 phút" lần đầu → điện thoại hỏi quyền thông báo đúng lúc đó.
