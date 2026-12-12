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
- Vào: Tab của Lịch trình.
- Ra: Thêm hoặc bấm khoản: Khoản chi. Chuyến nhóm: Chia chi phí.

## Bố cục
Từ trên xuống:
- Hai số cạnh nhau: "Đã chi" và "Ngân sách", thanh so sánh.
- Danh sách khoản chi theo ngày, mới nhất ở trên: tên, nhóm, người trả, số tiền.
- Nút "Thêm khoản chi" cố định ở đáy. Chuyến nhóm có thêm "Ai nợ ai".

## Component
`Tabs`, `CostSummary`, `ExpenseRow`, `Button`, `Banner`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | "Chưa ghi khoản nào." | Thêm khoản chi |
| Sắp hết ngân sách | Từ 80%: "Đã dùng 80% ngân sách." Từ 100%: "Đã vượt {X} đ." | Không có |
| Mất mạng | Xem được bản đã tải, khoá nút thêm | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Khoản chi | Người dùng nhập | Không có |

## Tiêu chí hiển thị
- Người dùng ghi thêm một khoản → tổng và thanh đổi ngay, chi phí ước tính ở tab Chi phí không đổi.

## Ghi chú
- Mức cảnh báo 80% là đề xuất, BRD chỉ nêu "cảnh báo ngân sách".
