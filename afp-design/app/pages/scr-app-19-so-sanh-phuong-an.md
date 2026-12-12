# SCR-APP-19 · So sánh phương án

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-20; SR-ATP2-30; FR-ATP2-20, 21, 25, 28, 30, 36, 72, 93 |
| Tính năng | FL2-09, 11, 12, 14, 24, 65 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Chờ tạo lịch trình; chuyến Nháp đã có phương án.
- Ra: Bấm thẻ: Lịch trình ở chế độ xem trước. "Giữ lịch hiện tại": Lịch trình.

## Bố cục
Từ trên xuống:
- Thanh trên "Chọn một phương án", dòng phụ "Vũng Tàu, 3 ngày, 2 người".
- Ba thẻ dọc viền nét đứt, thứ tự Tiết kiệm, Vừa, Thoải mái.
- Mỗi thẻ: dấu "AI đề xuất", tên mức, ba ảnh, ba tên địa điểm nổi bật, tổng tiền, thanh so với ngân sách, một dòng lý do, tên nơi ở.
- Không có thẻ nào được đánh dấu "tốt nhất".
- Khi tạo lại: nút chữ cố định ở đáy "Giữ lịch hiện tại".

## Component
`AppBar`, `PlanCard`, `PlanOverBudget`, `AiMark`, `CostSummary`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Ba khung xương thẻ | Không có |
| Ít phương án vì ngân sách | Dải "Ngân sách này chỉ đủ cho {n} mức chi phí khác nhau." | Sửa ngân sách |
| Ít phương án vì hết giờ | Chỉ hiện số phương án đạt, không báo gì thêm (FR-ATP2-21) | Không có |
| Vượt ngân sách | Một thẻ với nhãn "Vượt {X} đ" màu cảnh báo và câu "Đây là lịch gần ngân sách nhất." | Sửa ngân sách, hoặc vẫn xem |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ba địa điểm nổi bật | Ba hoạt động tham quan đầu tiên của phương án | Thiếu ảnh thì khung mặc định |
| Tổng tiền | Chi phí ước tính của phương án | Có khoản mặc định thì gắn "ước tính" |

## Tiêu chí hiển thị
- Người dùng có trình đọc màn hình → nghe "Phương án Vừa, 3.900.000 đồng, trong ngân sách, Bãi Trước, Bánh khọt, Hải đăng".
- Người dùng bấm một thẻ → mở xem trước, chưa chọn gì cả.
