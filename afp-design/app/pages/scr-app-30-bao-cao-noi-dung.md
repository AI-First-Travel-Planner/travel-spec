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
- "Phương án này có gì chưa phù hợp?" và một ô chữ không bắt buộc, tối đa 1.000 ký tự, có đếm ký tự.
- Ba gợi ý bấm để điền vào ô: "Có nơi đã đóng cửa", "Lịch quá dày", "Giờ hoặc giá sai".
- Nút "Gửi báo cáo", luôn bấm được vì lý do không bắt buộc.

## Component
`BottomSheet`, `ReportContent`, `ChipGroup`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang gửi | Nút quay vòng | Không có |
| Đã báo rồi | Snackbar "Bạn đã báo phương án này." | Không có |
| Quá dài | "Lý do quá dài." | Rút gọn |
| Gửi lỗi | "Chưa gửi được." Giữ nội dung đã nhập | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lý do | Người dùng nhập | Trống vẫn gửi được |

## Tiêu chí hiển thị
- Người dùng báo một phương án → phương án và lịch của họ không tự đổi.
