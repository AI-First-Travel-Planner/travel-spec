# SCR-APP-10 · Điều khoản khi vào bằng Google

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-03, 86; NFR-ATP2-03 |
| Tính năng | FL2-03, 53, 69 |
| Backend | Có. `GET /account/legal`, `POST /account/me`. Phần hỏi lại khi điều khoản đổi: chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Đăng nhập Google lần đầu; hoặc đã đăng nhập mà chưa có tài khoản (`ACCOUNT_NOT_REGISTERED`).
- Ra: Đồng ý và tiếp tục: Trang chủ. Back: Đăng nhập, không có tài khoản nào được tạo.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại, tên màn "Điều khoản và chính sách".
- Một trang cuộn: dòng biểu tượng Google và email, "Điều khoản sử dụng" kèm phiên bản, rồi "Chính sách quyền riêng tư".
- Nút nổi "Cuộn xuống để đồng ý" ở cuối khung nhìn; bấm thì nhảy xuống cuối, tới cuối thì tự ẩn.
- Cuối trang: nhân vật, một ô đánh dấu, không đánh dấu sẵn, cùng câu chữ với màn Đăng ký, rồi nút chính "Đồng ý và tiếp tục".

## Component
`AppBar`, `Mascot`, `Checkbox`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút quay vòng, gửi một lần | Không có |
| Chưa đánh dấu | Chữ đỏ dưới ô: "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." | Đánh dấu |
| Điều khoản vừa đổi | Tải lại văn bản mới, về đầu trang, ô đánh dấu trở về trống. "Điều khoản đã được cập nhật, vui lòng xem lại." | Đọc lại, đánh dấu |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Văn bản | `termsUrl`, `privacyPolicyUrl` | Không tải được thì không cho tiếp tục, hiện "Thử lại" |
| Phiên bản | `termsVersion` | Không tải được thì không cho tiếp tục, hiện "Thử lại" |

## Tiêu chí hiển thị
- Người vào bằng Google lần đầu → chỉ vào được Trang chủ sau khi tự đánh dấu ô đồng ý.
- Người vào bằng Google đã có tài khoản → vào thẳng Trang chủ, không thấy màn này.
- Người dùng bấm quay lại → về Đăng nhập, chưa có tài khoản.

## Ghi chú
- Thay màn Đồng ý lại điều khoản. Khi điều khoản đổi với người đã có tài khoản (FR-ATP2-86, M2) thì mở lại màn này; chữ lỗi và nút quay lại cho trường hợp đó chốt khi làm M2.
