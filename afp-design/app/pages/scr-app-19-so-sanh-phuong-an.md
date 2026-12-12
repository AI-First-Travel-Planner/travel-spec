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
- Đầu màn: nút quay lại, "Bạn thích lịch nào?", "AI gợi ý cho Vũng Tàu, 3 ngày, 2 người", "Ngân sách 5.000.000 đ, giá là ước tính". Nhân vật ở góc phải là dấu AI đề xuất cho cả ba thẻ.
- Một đến ba thẻ dọc, đúng thứ tự `rank`, đánh số 1, 2, 3. Ba thẻ nằm gọn trong một màn 360 × 780, chữ cỡ thường, để so sánh mà không phải cuộn. Không có thẻ nào được đánh dấu "tốt nhất".
- Trong thẻ, từ trên xuống: ba ảnh của ba nơi tham quan đầu tiên có tên (chưa có ảnh thì ô xanh nhạt và biểu tượng loại); tổng tiền và "Còn {X} đ" so với ngân sách; thanh so với ngân sách; số nơi tham quan, tổng thời gian đi lại, nơi ở dùng để tính tiền; mũi tên. Bấm thẻ là xem trước.
- Nhãn khi có: "Vượt {X} đ"; "Ước tính chưa đủ"; "Chưa gồm: vé tham quan"; "Chưa gồm chi phí di chuyển liên tỉnh"; "tạm tính 1 người" ở đầu màn.
- Nút "..." trên thẻ: "Báo không phù hợp".
- Khi tạo lại: nút cố định ở đáy "Giữ lịch hiện tại, {tổng tiền}"; ảnh trong thẻ thấp hơn để ba thẻ vẫn gọn một màn.

## Component
`AppBar`, `PlanCard`, `PlanOverBudget`, `AiMark`, `CostSummary`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Ba khung xương thẻ | Không có |
| Ít hơn ba phương án | Chỉ hiện số thẻ có thật, không báo gì thêm | Không có |
| Vượt ngân sách | Nhãn "Vượt {X} đ" màu cảnh báo trên thẻ. Vẫn chọn được | Sửa ngân sách, hoặc vẫn xem |
| Chỉ có phương án thay thế | Một thẻ, dải "Chưa có lịch khớp hoàn toàn. Đây là lịch gần nhất, còn {n} hoạt động trùng giờ hoặc ngoài giờ mở cửa." | Xem, hoặc "Đổi thông tin chuyến đi" |
| Phương án không còn | Hộp thoại "Các phương án này không còn", "Chuyến đi đã đổi hoặc đã có lịch mới. Mở lại chuyến để xem bản mới nhất." | Mở chuyến |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thứ tự thẻ | `rank` | Không áp dụng |
| Tổng tiền, vượt, thiếu | `costEstimate` | Thiếu thì hiện đúng nhãn, không hiện 0 đ |
| Số nơi tham quan | App đếm `activities` loại `attraction` trong `days` | Không áp dụng |
| Thời gian đi lại | App cộng `legs[].duration.minutes` | Thiếu một chặng thì "Đi lại: chưa xác định" |
| Ảnh nơi tham quan | Contract chưa có trường ảnh (B-06) | Ô xanh nhạt và biểu tượng loại |

## Tiêu chí hiển thị
- Người dùng có trình đọc màn hình → nghe "Phương án 1, ước tính 3.900.000 đồng, trong ngân sách, Công viên Bãi Trước, Hải đăng Vũng Tàu, Tượng Chúa Kitô Vua".
- Người dùng bấm một thẻ → mở xem trước, chưa chọn gì cả.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-19 | Khung chính |
| SCR-APP-19b | Có phương án vượt ngân sách |
| SCR-APP-19c | Chưa đủ chi phí, chưa chọn số người |
| SCR-APP-19d | Chỉ có phương án gần nhất |
| SCR-APP-19e | Tạo lại, vẫn giữ được lịch cũ |
| SCR-APP-19f | Mở tuỳ chọn |
| SCR-APP-19g | Đang tải |
| SCR-APP-19h | Phương án không còn |

## Ghi chú
- Không đặt tên Tiết kiệm, Vừa, Thoải mái và không có dòng lý do, vì backend xếp theo thứ hạng và không trả hai thứ này.
