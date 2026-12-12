# SCR-APP-19 · So sánh phương án

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-20; SR-ATP2-30; FR-ATP2-20, 25, 30, 36, 93 |
| Tính năng | FL2-09, 11, 12, 14, 24, 65 |
| Backend | Có. `GET /planner/plan-jobs/{id}/options` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Chờ tạo lịch trình; chuyến Nháp đã có phương án.
- Ra: Bấm thẻ: Lịch trình ở chế độ xem trước. "Giữ lịch hiện tại": Lịch trình. "Báo không phù hợp": Báo cáo nội dung.

## Bố cục
Từ trên xuống:
- Thanh trên "Chọn một phương án", dòng phụ "Vũng Tàu, 3 ngày, 2 người".
- Một đến ba thẻ dọc viền nét đứt, đúng thứ tự trả về: "Phương án 1", "Phương án 2", "Phương án 3".
- Mỗi thẻ: dấu "AI đề xuất", ba địa điểm tham quan đầu tiên kèm icon loại, tổng tiền "ước tính", thanh so với ngân sách, nơi ở dùng để tính tiền.
- Dưới tổng tiền, khi có: "Vượt {X} đ"; "Ước tính chưa đủ"; "Chưa gồm: vé tham quan"; "Chưa gồm chi phí di chuyển liên tỉnh"; "Tạm tính 1 người".
- Nút "..." trên thẻ: "Báo không phù hợp". Không có thẻ nào được đánh dấu "tốt nhất".
- Khi tạo lại: nút chữ cố định ở đáy "Giữ lịch hiện tại".

## Component
`AppBar`, `PlanCard`, `PlanOverBudget`, `AiMark`, `CostSummary`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Ba khung xương thẻ | Không có |
| Ít hơn ba phương án | Chỉ hiện số thẻ có thật, không báo gì thêm | Không có |
| Vượt ngân sách | Nhãn "Vượt {X} đ" màu cảnh báo trên thẻ. Vẫn chọn được | Sửa ngân sách, hoặc vẫn xem |
| Chỉ có phương án thay thế | Một thẻ, dải "Chưa có phương án đạt mọi điều kiện. Đây là phương án gần nhất." kèm số hoạt động chồng giờ hoặc ngoài giờ mở cửa | Xem, hoặc Sửa thông tin |
| Phương án không còn | "Các phương án này không còn. Vui lòng mở lại chuyến đi." | Mở chuyến |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thứ tự thẻ | `rank` | Không áp dụng |
| Tổng tiền, vượt, thiếu | `costEstimate` | Thiếu thì hiện đúng nhãn, không hiện 0 đ |

## Tiêu chí hiển thị
- Người dùng có trình đọc màn hình → nghe "Phương án 1, ước tính 3.900.000 đồng, trong ngân sách, Công viên Bãi Trước, Hải đăng Vũng Tàu, Tượng Chúa Kitô Vua".
- Người dùng bấm một thẻ → mở xem trước, chưa chọn gì cả.

## Ghi chú
- Không đặt tên Tiết kiệm, Vừa, Thoải mái và không có dòng lý do, vì backend xếp theo thứ hạng và không trả hai thứ này.
