# SCR-APP-16 · Chờ tạo lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-20, 29, 36, 39, 93; NFR-ATP2-10 |
| Tính năng | FL2-09, 13, 24, 38, 65 |
| Backend | Có. Bắt đầu `POST /planner/trips/{id}/plan-jobs`, theo dõi `GET /planner/plan-jobs/{id}`. Huỷ giữa chừng chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Biểu mẫu chuyến đi, Lịch trình (tạo lại), Đổi thông tin chuyến, thẻ "AI đang xếp lịch".
- Ra: Xong: So sánh phương án. Lỗi: Lỗi tạo lịch trình. Bị dừng vì chuyến vừa đổi: Biểu mẫu chuyến đi. Rời màn: Trang chủ, việc tạo vẫn chạy.

## Bố cục
Từ trên xuống:
- Giữa màn: đường nét đứt vẽ dần qua các điểm, nhân vật đi dọc đường.
- Tiêu đề "AI đang xếp lịch trình", dòng bước hiện tại, bốn bước: "Đọc yêu cầu", "Lấy địa điểm", "Xếp lịch", "Kiểm tra và tính chi phí".
- Thanh tiến độ. Dòng nhắc lại yêu cầu: "Vũng Tàu, 3 ngày, 2 người, 5.000.000 đ".
- "Thường mất dưới một phút. Bạn có thể rời màn này." Nút phụ "Về Trang chủ".

## Component
`GeneratingProgress`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Thanh tiến độ theo bước thật, không chạy giả tới 100% | Không có |
| Lâu hơn 40 giây | "Sắp xong. Đang kiểm tra giờ và chi phí." | Không có |
| Mất mạng giữa chừng | "Mất kết nối. Lịch vẫn đang được tạo." Có mạng thì tự hỏi lại | Tự nối lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trạng thái, bước | `status`, `stage`, cập nhật 2 giây một lần | Bước lạ thì chỉ hiện "Đang xếp lịch" |

## Tiêu chí hiển thị
- Người dùng rời màn rồi quay lại → thấy đúng tiến độ hoặc kết quả.
- Người dùng bấm tạo hai lần liên tiếp → chỉ có một lượt chạy.

## Ghi chú
- Không có nút Huỷ vì backend chưa làm phần huỷ. Một lượt tự dừng sau 55 giây.
