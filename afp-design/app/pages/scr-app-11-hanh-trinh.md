# SCR-APP-11 · Hành trình (Danh sách chuyến đi)

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-01; FR-ATP2-29, 33, 34, 37, 38, 91, 94, 100; NFR-ATP2-13 |
| Tính năng | FL2-13, 21, 22, 62, 66, 74 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 4 của thanh điều hướng.
- Ra: Chuyến có lịch: Lịch trình. Nháp có phương án: So sánh phương án. Đang tạo: Chờ tạo lịch trình. Tạo lỗi: Lỗi tạo lịch trình. Nháp chưa tạo: Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Tiêu đề "Hành trình". Các nhóm theo thứ tự: Đang đi, Sắp đi, Bản nháp, Đã qua. Nhóm rỗng thì ẩn.
- Chuyến đang đi và chuyến sắp đi gần nhất là thẻ ảnh lớn. Còn lại là dòng nhỏ có ảnh vuông.
- Nút "..." ở mỗi chuyến: "Xoá chuyến". M3: chuyến nhóm của người khác hiện "Rời chuyến".
- M3: nút "Địa điểm đã lưu" ở đầu màn; chuyến nhóm có hàng avatar thành viên.

## Component
`BottomNav`, `TripCard`, `TripStatus`, `ListRow`, `Dialog`, `Snackbar`, `Members`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Nhân vật nón lá và "Chưa có chuyến nào." | Tạo chuyến |
| Xoá chuyến | Hộp thoại "Xoá chuyến {điểm đến}?" và "Lịch trình và ghi chú sẽ mất. Không lấy lại được." Nút "Xoá" màu đỏ, nút "Giữ lại" | Xoá xong hiện "Đã xoá chuyến" |
| Mất mạng | M1, M2: trạng thái mất mạng. M3: danh sách đã lưu trên máy, nút tạo và xoá khoá | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trạng thái chuyến | Nháp, Đã có lịch, Đang đi, Đã qua, tính từ ngày và `hasItinerary` | Chưa có lịch thì là Nháp |
| Tiến độ tạo | `planning` | `null` là không có lượt đang chạy |

## Tiêu chí hiển thị
- Người dùng có chuyến ngày về là hôm qua → thấy chuyến nằm ở nhóm Đã qua, vẫn mở và xoá được.
- Người dùng đăng nhập trên máy mới → thấy đủ chuyến cũ.
