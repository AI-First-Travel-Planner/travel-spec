# SCR-APP-34 · Thành viên chuyến đi

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-100 |
| Tính năng | FL2-74 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Hàng avatar ở Lịch trình.
- Ra: Mời: menu chia sẻ của điện thoại. Rời chuyến: Hành trình.

## Bố cục
Từ trên xuống:
- Danh sách thành viên: avatar, tên, nhãn "Chủ chuyến". Chủ chuyến thấy thêm nút "Mời ra" ở từng người.
- Nút chính "Mời bạn cùng đi", nút chữ đỏ "Rời chuyến".

## Component
`BottomSheet`, `Members`, `Avatar`, `ListRow`, `Button`, `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Một mình | "Mời bạn bè để cùng sửa lịch và ghi chi tiêu." | Mời |
| Chủ chuyến rời | Hộp thoại "Bạn rời chuyến thì {tên} sẽ là chủ chuyến." | Rời chuyến |
| Mời ra | Hộp thoại "Mời {tên} ra khỏi chuyến? Khoản chi đã ghi vẫn giữ." | Mời ra |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thành viên | Tên hiển thị và avatar | Tài khoản đã xoá thì ghi "Người dùng đã xoá" |

## Tiêu chí hiển thị
- Thành viên thường mở màn này → không thấy nút "Mời ra" và không xoá được chuyến.

## Ghi chú
- Không hiện số điện thoại hay email của thành viên.
