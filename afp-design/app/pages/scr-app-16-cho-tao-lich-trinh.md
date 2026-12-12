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
- **Nửa trên**: ảnh nơi đến, đường chấm bốn chặng, nhân vật đứng ở chặng đang làm và đi tiếp khi `stage` đổi. Chặng đã qua đổi sang màu vàng. Tiêu đề "AI đang xếp lịch trình", tạo lại thì "AI đang xếp lại lịch trình". Dòng phụ nhắc lại yêu cầu: "Vũng Tàu, 3 ngày, 2 người, 5.000.000 đ".
- **Nửa dưới**: bốn dòng "Đọc yêu cầu", "Lấy địa điểm", "Xếp lịch", "Kiểm tra và tính chi phí". Xong thì dấu tích xanh; đang làm thì chữ đậm, có câu phụ và ba chấm chuyển động; chưa tới thì màu nhạt.
- Dưới bốn dòng: "Thường mất dưới một phút. Bạn rời màn này thì lịch vẫn được tạo tiếp." Nút phụ cố định ở chân "Về Trang chủ".
- Chữ lớn thì bốn dòng cuộn riêng, dòng đang làm luôn thấy được, nút chân không bị khuất.

## Component
`GeneratingProgress`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Tiến độ theo bước thật, không có phần trăm, không chạy giả | Không có |
| Lâu hơn 40 giây | "Sắp xong rồi. App đang kiểm tra lại giờ và chi phí." | Không có |
| Đã xong | Bốn dấu tích, nhân vật vui, "Xong rồi!", "Có {n} phương án cho bạn chọn" theo `optionCount` | Tự mở So sánh phương án sau khoảng 1 giây |
| Tạo lại lịch đã có | "Lịch hiện tại vẫn còn nguyên cho tới khi bạn chọn phương án mới." khi `kind` là `regenerate` | "Về Trang chủ" |
| Chuyến đi vừa được đổi | `cancelReason` là `trip_changed`: hộp thoại "Chuyến đi vừa được đổi", "App đã dừng lượt xếp lịch này vì thông tin không còn đúng. Xem lại chuyến rồi tạo lịch mới." | "Xem lại chuyến", hoặc "Để sau" về Trang chủ |
| Mất mạng giữa chừng | "Mất kết nối. Lịch vẫn đang được tạo." Có mạng thì tự hỏi lại | Tự nối lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trạng thái, bước | `status`, `stage`, cập nhật 2 giây một lần | Bước lạ thì chỉ hiện "Đang xếp lịch" |

## Tiêu chí hiển thị
- Người dùng rời màn rồi quay lại → thấy đúng tiến độ hoặc kết quả.
- Người dùng bấm tạo hai lần liên tiếp → chỉ có một lượt chạy.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-16 | Khung chính |
| SCR-APP-16b | Đang xếp lịch |
| SCR-APP-16c | Lâu hơn 40 giây |
| SCR-APP-16d | Đã xong |
| SCR-APP-16e | Tạo lại lịch đã có |
| SCR-APP-16f | Chuyến đi vừa được đổi |

## Ghi chú
- Không có nút Huỷ vì backend chưa làm phần huỷ. Một lượt tự dừng sau 55 giây.
