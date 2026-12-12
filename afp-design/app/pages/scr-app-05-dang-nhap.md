# SCR-APP-05 · Đăng nhập

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; SR-ATP2-01; FR-ATP2-01, 02, 07, 110; TR-ATP2-23 |
| Tính năng | FL2-01, 02, 56, 80 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Sau hướng dẫn, sau khi đăng xuất, sau khi xoá tài khoản, khi phiên hết hạn.
- Ra: Số điện thoại: màn Số điện thoại. Google lần đầu: Tạo tài khoản. Google đã có tài khoản: Trang chủ, hoặc quay về Lời mời chuyến đi (M3).

## Bố cục
Từ trên xuống:
- Ảnh nơi đến ở nửa trên, tên app và câu "Lên kế hoạch chuyến đi trong vài phút".
- Bản thử: dải thông tin "Bản thử: mã đăng nhập là 123456 cho mọi số." Bản bật OTP thật không có dải này.
- Nút chính "Tiếp tục bằng số điện thoại", nút phụ "Tiếp tục bằng Google" theo mẫu nút của Google.
- Dòng chữ nhỏ dẫn tới Điều khoản và chính sách.

## Component
`Button`, `Banner`, `Snackbar`, `Dialog`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút vừa bấm quay vòng, nút còn lại khoá | Không có |
| Lỗi | Snackbar "Chưa đăng nhập được." Người dùng tự đóng hộp Google thì không báo lỗi | Thử lại |
| Sau khi xoá tài khoản | Dải thông tin "Tài khoản của bạn đã được xoá." | Đóng |
| Phiên hết hạn | Dải thông tin "Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục." | Đăng nhập xong về màn cũ |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Dải bản thử | Cờ bản thử (FR-ATP2-07) | Không đọc được cờ thì ẩn dải |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google đã có tài khoản → vào Trang chủ.
- Người dùng dùng số điện thoại và Google mà chưa liên kết → là hai tài khoản riêng, app không tự gộp.
