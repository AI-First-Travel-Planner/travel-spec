# SCR-APP-35 · Chia chi phí

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-104 |
| Tính năng | FL2-73 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Ai nợ ai" ở tab Chi tiêu.
- Ra: Đóng: Chi tiêu.

## Bố cục
Từ trên xuống:
- Tấm trượt. Trên cùng là số của bạn, chữ lớn: "Bạn được trả 655.000 đ" màu xanh, hoặc "Bạn còn nợ 690.000 đ" màu cảnh báo.
- **Ai trả ai**: mỗi lần chuyển một dòng, hai ảnh đại diện nối bằng mũi tên, "Quốc Tuấn trả bạn", số tiền. Dòng có bạn đứng trước, nền vàng nhạt. Số lần chuyển luôn ít hơn số người.
- "Cách tính", bấm mở: mỗi người "Đã trả 1.435.000 đ", "Phần phải chịu 780.000 đ".
- Dòng cuối: "Khoản chi được chia đều. App không chuyển tiền, mọi người tự trả cho nhau."

## Component
`BottomSheet`, `Avatar`, `ExpenseRow`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Không có lối vào: Chi tiêu chưa có khoản nào thì không hiện "Xem ai nợ ai" | Không có |
| Hết nợ | Nhân vật vui, "Mọi người đã đều nhau", "Không ai còn nợ ai." | Đóng |
| Có người đã rời | Vẫn có tên và số nợ, kèm "Đã rời chuyến" | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nợ, được trả | Tính từ khoản chi, chia đều | Người đã rời vẫn có tên và số nợ cũ |

## Tiêu chí hiển thị
- Thành viên đã rời chuyến → không bị chia các khoản ghi sau lúc rời.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-35 | Khung chính |
| SCR-APP-35b | Bạn còn nợ |
| SCR-APP-35c | Xem cách tính |
| SCR-APP-35d | Mọi người đã đều nhau |
| SCR-APP-35e | Có người đã rời chuyến |
