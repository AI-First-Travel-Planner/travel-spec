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
- Ra: Bấm khoản: Khoản chi.

## Bố cục
Từ trên xuống:
- Đầu tấm: "Bạn được trả 350.000 đ" hoặc "Bạn còn nợ 120.000 đ".
- Danh sách "An trả Minh 120.000 đ", ít giao dịch nhất.
- Mở ra thấy các khoản tạo nên số nợ. Dòng cuối "App không chuyển tiền."

## Component
`BottomSheet`, `Avatar`, `ExpenseRow`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | "Chưa có khoản chung nào." | Thêm khoản chi |
| Hết nợ | "Mọi người đã đều nhau." | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nợ, được trả | Tính từ khoản chi, chia đều | Người đã rời vẫn có tên và số nợ cũ |

## Tiêu chí hiển thị
- Thành viên đã rời chuyến → không bị chia các khoản ghi sau lúc rời.
