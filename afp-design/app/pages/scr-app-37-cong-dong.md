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
- Thanh trên "Cộng đồng". Nhóm lọc theo điểm đến; sắp theo Mới nhất hoặc Nhiều sao.
- Thẻ bài: ảnh, tên chuyến, số ngày, tổng chi phí, số sao trung bình, tên người đăng.
- Nút "Đăng chuyến đi" nổi ở đáy.

## Component
`AppBar`, `ChipGroup`, `PostCard`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | "Chưa có chuyến nào ở {điểm đến}." | Đăng chuyến đi |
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
