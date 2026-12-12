# SCR-APP-08 · Tạo tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-03, 08 |
| Tính năng | FL2-03 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mã OTP hoặc Google, lần đăng nhập đầu.
- Ra: Tạo xong: Trang chủ, hoặc Lời mời chuyến đi (M3). Bấm liên kết: Điều khoản và chính sách.

## Bố cục
Từ trên xuống:
- Tiêu đề "Tạo tài khoản". Ô tên hiển thị, có sẵn tên từ Google nếu đăng nhập bằng Google.
- Ba ô đánh dấu, không ô nào đánh dấu sẵn.
- 1. "Tôi đủ 18 tuổi" (bắt buộc).
- 2. "Tôi đồng ý Điều khoản và Chính sách quyền riêng tư", có dòng phụ "Gồm việc gửi dữ liệu chuyến đi cho dịch vụ AI và dịch vụ bản đồ" (bắt buộc).
- 3. "Giữ chuyến đi ẩn danh tối đa 12 tháng sau khi tôi xoá tài khoản" (không bắt buộc), tách khỏi hai ô trên bằng đường kẻ.
- Nút chính "Tạo tài khoản".

## Component
`AppBar`, `TextField`, `Checkbox`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng, gửi một lần | Không có |
| Thiếu ô bắt buộc | Chữ đỏ dưới ô thiếu: "Cần đánh dấu mục này để tạo tài khoản." | Đánh dấu |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên hiển thị | Nhập tay hoặc từ Google | Trống thì lời chào không có tên |
| Bản điều khoản đang áp dụng | `termsVersion` | Không tải được thì không cho tạo, hiện "Thử lại" |

## Tiêu chí hiển thị
- Người dùng chưa đánh dấu ô 18 tuổi mà bấm tạo → thấy lỗi tại ô đó, tài khoản chưa được tạo.
- Người dùng bỏ trống ô thứ ba → vẫn tạo được tài khoản.
