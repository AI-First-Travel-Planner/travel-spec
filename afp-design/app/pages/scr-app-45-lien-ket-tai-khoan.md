# SCR-APP-45 · Liên kết tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-77 |
| Tính năng | FL2-48 |
| Backend | Có, chỉ xem. `signInMethods`. Chức năng tự bấm liên kết chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản, dòng "Đăng nhập và mật khẩu".
- Ra: Back: Tài khoản. "Đổi mật khẩu": Quên mật khẩu, có sẵn email.

## Bố cục
Từ trên xuống:
- Thanh trên "Đăng nhập và mật khẩu".
- Hai dòng: Email và mật khẩu, Google. Đang dùng thì ghi "Đang dùng"; chưa thì ghi "Chưa dùng".
- Câu giải thích khi chưa có Google: "Đăng nhập Google bằng cùng email đã xác minh để vào chung tài khoản này."
- Có mật khẩu thì có nút chữ "Đổi mật khẩu".

## Component
`AppBar`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương hai dòng | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Cách đăng nhập đang có | `signInMethods` | Không có |

## Tiêu chí hiển thị
- Người dùng đã dùng cả hai cách → đăng nhập bằng cách nào cũng thấy cùng các chuyến.
