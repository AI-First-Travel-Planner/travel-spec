# SCR-APP-39 · Đăng chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101 |
| Tính năng | FL2-75 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng, bấm Chia sẻ rồi chọn "Cả chuyến đi". Lần đầu đi qua Điều khoản đăng bài.
- Ra: Đăng xong: Bài đăng của mình. Quay lại: Cộng đồng. Chưa có chuyến: Tạo chuyến đi.

## Bố cục
Từ trên xuống:
- Hai bước. Bước 1 "Chọn chuyến": mỗi chuyến một ảnh lớn, tên nơi, "Đã đi" hoặc "Sắp đi", ngày bắt đầu, số ngày. Chỉ hiện chuyến đã có lịch trình. Bấm một chuyến là sang bước 2.
- Bước 2 "Viết bài": ảnh bìa xem trước có tên bài, số ngày, chi phí ước tính. Dưới ảnh là các ảnh của chuyến để đổi bìa và nút máy ảnh để lấy ảnh trong điện thoại.
- Ô "Tên bài" điền sẵn "{nơi} {số ngày} ngày", tối đa 60 chữ. Ô "Cảm nhận, không bắt buộc", tối đa 300 chữ.
- Dòng "Mọi người thấy gì?" mở bảng. Có trong bài: tên bạn, ảnh, tên bài; giờ và nơi trong lịch; chi phí ước tính. Không có trong bài: email của bạn; người đi cùng; ngân sách, khoản đã chi.
- Nút chính "Đăng bài" luôn thấy ở đáy màn.

## Component
`AppBar`, `TripCard`, `TextField`, `BottomSheet`, `Dialog`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Chưa có tên bài | Ô tên viền đỏ, "Đặt tên cho bài nhé." | Nhập tên, dòng báo tự mất |
| Đang đăng | Nút đổi thành "Đang đăng", không bấm lại được | Chờ |
| Đã đăng | Mở bài vừa đăng, hiện "Đã đăng lên Cộng đồng" | Xem bài, gỡ bài trong Tuỳ chọn |
| Đăng lỗi | Giữ nội dung đã nhập, "Chưa đăng được." | Thử lại |
| Bỏ bài đang viết | Hộp thoại "Bỏ bài đang viết? Tên bài và cảm nhận sẽ mất." | Viết tiếp hoặc Bỏ bài |
| Chưa có chuyến để đăng | "Chưa có chuyến để đăng", "Chuyến có lịch trình rồi mới đăng được." | Tạo chuyến đi |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách chuyến | Chuyến của người dùng đã có lịch trình | Trạng thái chưa có chuyến |
| Lịch và chi phí trong bài | Bản chụp lúc đăng | Không có |

## Tiêu chí hiển thị
- Người dùng đăng chuyến có ghi chi tiêu → khoản chi, ngân sách và người đi cùng không xuất hiện trong bài.
- Bấm "Đăng bài" khi tên bài trống → không gửi, báo lỗi ngay dưới ô tên.
- Đăng xong rồi về Cộng đồng → bài mới nằm đầu bảng tin.
- Sửa lịch trình sau khi đăng → bài đã đăng không đổi.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-39 | Khung chính |
| SCR-APP-39b | Viết bài |
| SCR-APP-39c | Chưa có tên bài |
| SCR-APP-39d | Mọi người thấy gì |
| SCR-APP-39e | Đang đăng |
| SCR-APP-39f | Đã đăng |
| SCR-APP-39g | Bỏ bài đang viết |
| SCR-APP-39h | Chưa có chuyến để đăng |
| SCR-APP-39i | Đang tải |

## Ghi chú
- Danh sách "Không có trong bài" là đề xuất, Cần chủ dự án xác nhận.
- Bảng chọn ảnh là của điện thoại nên không vẽ. Đăng ảnh từ điện thoại chưa có trong BRD, cần CR cùng SCR-APP-37.
- Chia sẻ riêng một nơi thì dùng Một nơi vừa ghé (SCR-APP-56).
