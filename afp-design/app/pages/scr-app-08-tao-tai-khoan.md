# SCR-APP-08 · Đồng ý điều khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-03 |
| Tính năng | FL2-03 |
| Backend | Có. `POST /account/me` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đăng nhập Google lần đầu; hoặc đã đăng nhập mà chưa có tài khoản (`ACCOUNT_NOT_REGISTERED`).
- Ra: Đồng ý: Trang chủ. "Không đồng ý": Đăng nhập, không có tài khoản nào được tạo. Bấm liên kết: Điều khoản và chính sách.

## Bố cục
Từ trên xuống:
- Hình nhân vật trên tuyến đường, còn cách lá cờ một bước. Tiêu đề "Một bước nữa", dòng email đang dùng kèm biểu tượng Google nếu vào bằng Google. Không có nút quay lại.
- Một ô đánh dấu, không đánh dấu sẵn, cùng câu chữ với màn Đăng ký.
- Nút chính "Đồng ý và tiếp tục", nút chữ "Không đồng ý".

## Component
`Mascot`, `Checkbox`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng, gửi một lần | Không có |
| Chưa đánh dấu | Chữ đỏ dưới ô: "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." | Đánh dấu |
| Điều khoản vừa đổi | "Điều khoản đã được cập nhật, vui lòng xem lại." | Đọc lại, đánh dấu |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bản điều khoản đang áp dụng | `termsVersion` | Không tải được thì không cho tiếp tục, hiện "Thử lại" |

## Tiêu chí hiển thị
- Người dùng Google bấm "Không đồng ý" → về Đăng nhập, chưa có tài khoản.

## Ghi chú
- Trước đây tên là Tạo tài khoản. Bỏ ô tên hiển thị và ô giữ chuyến đi ẩn danh vì backend không có.
