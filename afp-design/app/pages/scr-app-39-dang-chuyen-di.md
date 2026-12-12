# SCR-APP-39 · Đăng chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101 |
| Tính năng | FL2-75 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng. Lần đầu đi qua Điều khoản đăng bài.
- Ra: Đăng xong: Bài đăng.

## Bố cục
Từ trên xuống:
- Chọn một chuyến đã qua hoặc đã có lịch. Ô tên bài, ô giới thiệu ngắn 300 chữ.
- Khối "Mọi người sẽ thấy": điểm đến, số ngày, địa điểm, giờ, chi phí ước tính, tên hiển thị của bạn.
- Khối "Không đăng": ghi chú, nơi ở bạn tự nhập, điểm xuất phát, yêu cầu đặc biệt, thành viên, chi tiêu.
- Nút chính "Đăng".

## Component
`AppBar`, `ListRow`, `TextField`, `Banner`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có chuyến | "Bạn chưa có chuyến nào để đăng." | Tạo chuyến |
| Gửi lỗi | Giữ nội dung đã nhập, "Chưa đăng được." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bản xem trước | Chuyến đã chọn | Không có |

## Tiêu chí hiển thị
- Người dùng đăng chuyến có ghi chú riêng → ghi chú không xuất hiện trong bài.

## Ghi chú
- Danh sách "Không đăng" là đề xuất, lấy theo phần bị bỏ khi ẩn danh của FR-ATP2-80. Cần chủ dự án xác nhận.
