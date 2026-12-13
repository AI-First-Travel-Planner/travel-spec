# SCR-APP-37 · Cộng đồng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101 |
| Tính năng | FL2-75 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Khám phá.
- Ra: Bấm bài: Bài đăng. Nút đăng: Đăng chuyến đi, qua Điều khoản đăng bài ở lần đầu.

## Bố cục
Từ trên xuống:
- Nút quay lại, tiêu đề lớn "Cộng đồng", bên phải là nút xếp theo "Mới nhất" hoặc "Nhiều sao". Danh sách dưới hai bài thì ẩn nút xếp.
- Hàng lọc theo điểm đến: Tất cả, rồi các điểm đến có bài. Mở từ một điểm đến ở Khám phá thì điểm đến đó đứng đầu và được chọn sẵn.
- Thẻ bài là một ảnh lớn, mỗi lúc thấy trọn một bài. Trên ảnh: người đăng, tên bài, điểm đến, số ngày, tổng chi phí ước tính, số sao trung bình.
- Nút "Đăng chuyến đi" nổi ở đáy, luôn thấy khi cuộn.

## Component
`AppBar`, `ChipGroup`, `PostCard`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Nhân vật, "Chưa có chuyến nào ở {điểm đến}", "Bạn đã đi nơi này? Chia sẻ lịch để người sau dễ đi hơn." | Đăng chuyến đi |
| Đổi cách xếp | Bảng chọn nhỏ dưới nút: Mới nhất, Nhiều sao. Bài chưa có đánh giá xếp cuối khi chọn Nhiều sao | Chọn xong tự đóng, về đầu danh sách |
| Bị khoá quyền đăng | Nút đăng ẩn, dải "Tài khoản của bạn không đăng bài được nữa." | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Số sao | Trung bình các đánh giá | Chưa có đánh giá thì ghi "Chưa có đánh giá" |

## Tiêu chí hiển thị
- Người dùng đã chặn một người → không thấy bài của người đó nữa.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-37 | Khung chính |
| SCR-APP-37b | Đổi cách xếp |
| SCR-APP-37c | Nơi chưa có bài nào |
| SCR-APP-37d | Bị khoá đăng bài |
| SCR-APP-37e | Đang tải |
