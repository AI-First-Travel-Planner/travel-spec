# SCR-APP-30 · Báo cáo nội dung

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M2 |
| Mã BRD | SR-ATP2-80; FR-ATP2-82, 93 |
| Tính năng | FL2-54, 65 |
| Backend | Có, báo theo phương án: `POST /planner/plan-jobs/{id}/options/{id}/report`. Báo lịch đã chọn và tin của AI chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút "..." trên thẻ phương án; menu của Lịch trình ở chế độ xem trước.
- Ra: Gửi xong: màn trước và snackbar "Cảm ơn bạn. Chúng tôi sẽ xem lại."

## Bố cục
Từ trên xuống:
- Tấm trượt "Có gì chưa ổn?", dòng phụ "Bỏ trống cũng gửi được.", nút đóng.
- Ba lý do, chọn được nhiều, mỗi lý do một dòng lớn có icon và dấu chọn: "Có nơi đã đóng cửa", "Lịch quá dày", "Giờ hoặc giá sai".
- Ô "Viết thêm", không bắt buộc. Đang viết thì có số ký tự "60 trên 1.000 ký tự".
- App ghép các lý do đã chọn và phần viết thêm thành một câu `reason`, giới hạn 1.000 ký tự tính trên cả câu.
- Chân tấm cố định: nút "Gửi", luôn bấm được.

## Component
`BottomSheet`, `ReportContent`, `ChipGroup`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang gửi | Nút đổi thành "Đang gửi…", gửi một lần | Không có |
| Đã báo rồi | Không mở tấm, snackbar "Bạn đã báo lịch này rồi." | Không có |
| Quá dài | Viền ô màu lỗi, "Dài quá 24 ký tự, bạn rút gọn giúp nhé." Bấm gửi thì ở lại ô | Rút gọn |
| Gửi lỗi | "Chưa gửi được." Giữ nội dung đã nhập | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do | Người dùng nhập | Trống vẫn gửi được |

## Tiêu chí hiển thị
- Người dùng báo một phương án → phương án và lịch của họ không tự đổi.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-30 | Khung chính |
| SCR-APP-30b | Đã chọn và viết thêm |
| SCR-APP-30c | Viết quá dài |
| SCR-APP-30d | Đã gửi |
| SCR-APP-30e | Đã báo lịch này rồi |
