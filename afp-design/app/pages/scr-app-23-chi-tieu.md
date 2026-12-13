# SCR-APP-23 · Chi tiêu

| | |
|---|---|
| Loại | Tab (tab) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-99 |
| Tính năng | FL2-72 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Đã chi" trong tab Chi phí của Lịch trình.
- Ra: Thêm hoặc bấm khoản: Khoản chi. Chuyến nhóm: Chia chi phí.

## Bố cục
Từ trên xuống:
- Nằm trong tab Chi phí, không thêm tab thứ tư. Dưới nút gạt Theo ngày, Bản đồ, Chi phí là nút gạt hai mục: "Dự tính" (tab Chi phí) và "Đã chi" (màn này).
- **Thẻ tổng**: "Đã chi", số tiền chữ lớn, thanh so với ngân sách, "Còn 2.660.000 đ trên 5.000.000 đ".
- Chuyến nhóm có thêm dòng "Bạn được trả 655.000 đ" hoặc "Bạn còn nợ {X} đ", dòng phụ "Xem ai nợ ai", mở Chia chi phí.
- **Khoản chi theo ngày**, ngày mới nhất ở trên, hôm nay ghi "Hôm nay, T7, 19/12". Mỗi khoản: icon nhóm, tên, người trả ("Bạn trả", "{tên} trả"; đi một mình thì ghi tên nhóm), số tiền. Bấm mở Khoản chi.
- Chân màn cố định: "Thêm khoản chi".

## Component
`Tabs`, `CostSummary`, `ExpenseRow`, `Button`, `Banner`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Nhân vật, "Chưa ghi khoản nào", "Ghi lại mỗi lần chi để biết còn bao nhiêu tiền." | "Thêm khoản chi" |
| Sắp hết ngân sách | Từ 80%: thanh màu cảnh báo, "Đã dùng 82%, còn 510.000 đ". Từ 100%: "Đã vượt 340.000 đ" | Không có |
| Mất mạng | Xem được bản đã tải, khoá nút thêm | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Khoản chi | Người dùng nhập | Không có |

## Tiêu chí hiển thị
- Người dùng ghi thêm một khoản → tổng và thanh đổi ngay, chi phí ước tính ở tab Chi phí không đổi.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-23 | Khung chính |
| SCR-APP-23b | Đi một mình |
| SCR-APP-23c | Chưa ghi khoản nào |
| SCR-APP-23d | Sắp hết ngân sách |
| SCR-APP-23e | Vượt ngân sách |

## Ghi chú
- Mức cảnh báo 80% là đề xuất, BRD chỉ nêu "cảnh báo ngân sách".
