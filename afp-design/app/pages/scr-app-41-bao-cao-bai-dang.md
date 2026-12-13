# SCR-APP-41 · Báo cáo bài đăng

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-103 |
| Tính năng | FL2-77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bài đăng: Tuỳ chọn, "Báo cáo bài"; hoặc biểu tượng cờ cạnh một bình luận.
- Ra: Gửi xong: ở lại Bài đăng, hiện "Đã gửi báo cáo". Có chặn người đăng: về Cộng đồng.

## Bố cục
Từ trên xuống:
- Bảng kéo từ đáy, hai bước. Bước 1 "Bài này có gì không ổn?" hoặc "Bình luận này có gì không ổn?", bấm một lý do là sang bước 2.
- Sáu lý do: Xúc phạm người khác; Bạo lực, khiêu dâm; Quảng cáo, lừa đảo; Lộ thông tin cá nhân; Thông tin sai; Lý do khác.
- Bước 2: tên lý do kèm nút quay lại, ô "Kể thêm, không bắt buộc" tối đa 300 chữ, ô đánh dấu "Chặn luôn {tên}" không đánh sẵn, nút "Gửi báo cáo", dòng "{tên} không biết ai đã báo cáo."

## Component
`BottomSheet`, `ReportContent`, `Checkbox`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Không có, danh sách lý do nằm sẵn trong app | Không có |
| Lý do khác còn trống | Ô viền đỏ, "Viết vài chữ giúp mình nhé." | Viết, dòng báo tự mất |
| Đang gửi | Nút đổi thành "Đang gửi", không bấm lại được | Chờ |
| Đã gửi | "Đã gửi báo cáo" | Không có |
| Đã gửi và chặn | "Đã gửi báo cáo, đã chặn {tên}" | Hoàn tác chỉ bỏ chặn, báo cáo vẫn giữ |
| Đã báo cáo rồi | Tuỳ chọn ghi "Đã báo cáo bài", không bấm được. Bình luận ghi "đã báo cáo", không còn cờ | Không có |
| Gửi lỗi | "Chưa gửi được." Giữ nội dung | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do | Danh sách đề xuất, BRD chưa liệt kê | Không có |

## Tiêu chí hiển thị
- Người dùng báo cáo → người đăng không biết ai báo.
- Quay lại chọn lý do khác → chữ đã viết còn nguyên.
- Chặn người bình luận → bình luận của người đó ẩn khỏi bài, người dùng vẫn ở lại bài.
- Nội dung của chính mình → không có mục báo cáo.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-41 | Khung chính |
| SCR-APP-41b | Gửi báo cáo |
| SCR-APP-41c | Lý do khác còn trống |
| SCR-APP-41d | Đang gửi |
| SCR-APP-41e | Đã gửi |
| SCR-APP-41f | Bài đã báo cáo |
| SCR-APP-41g | Báo cáo bình luận |

## Ghi chú
- Danh sách lý do: Cần chủ dự án xác nhận. Trang quản trị (SCR-QT-10, 11) phải hiện cùng danh sách.
- Báo cáo bình luận chưa có trong BRD, cần CR cùng SCR-APP-37.
