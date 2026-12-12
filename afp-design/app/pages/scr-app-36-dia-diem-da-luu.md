# SCR-APP-36 · Địa điểm đã lưu

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-94 |
| Tính năng | FL2-66 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Khám phá, Hành trình.
- Ra: Bấm nơi: Chi tiết hoạt động ở chế độ địa điểm.

## Bố cục
Từ trên xuống:
- Thanh trên "Địa điểm đã lưu". Nhóm theo điểm đến.
- Lưới ảnh hai cột, mỗi ô có nút bỏ lưu và số sao người dùng đã chấm.

## Component
`AppBar`, `ChipGroup`, `PlaceTile`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | "Chưa lưu nơi nào. Bấm dấu trang ở một địa điểm để lưu." | Mở Khám phá |
| Vừa bỏ lưu | Snackbar "Đã bỏ lưu {tên}" | Hoàn tác |
| Nơi bị loại | Ảnh mờ, ghi "Không còn trong dữ liệu" | Bỏ lưu |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách đã lưu | Theo tài khoản | Không có |

## Tiêu chí hiển thị
- Người dùng đăng nhập trên máy khác → vẫn thấy các nơi đã lưu.
