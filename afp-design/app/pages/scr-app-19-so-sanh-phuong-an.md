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
- Ra: "Xem lịch này": Lịch trình ở chế độ xem trước. "Giữ lịch hiện tại": Lịch trình. "Báo không phù hợp": Báo cáo nội dung.

## Bố cục
Từ trên xuống:
- Mỗi lúc chỉ xem một lịch, ảnh lớn, chữ lớn. Mọi thứ nằm gọn trong một màn 360 × 780, chữ cỡ thường.
- Đầu màn: nút quay lại, "Bạn thích lịch nào?", "AI gợi ý cho Vũng Tàu, 3 ngày, 2 người".
- **Ba nút giá** theo thứ tự `rank`: "Lịch 1, 4,6 triệu", "Lịch 2, 3,9 triệu", "Lịch 3, 3,15 triệu". Mở màn thì Lịch 1 được chọn. Bấm nút, hoặc vuốt ngang trên thẻ, thì đổi lịch; các dòng giữ nguyên vị trí để dễ so sánh. Lịch vượt ngân sách có giá màu cảnh báo. Chỉ có một lịch thì không có hàng nút. Không lịch nào được đánh dấu "tốt nhất".
- **Thẻ lịch**: ảnh lớn của nơi tham quan đầu tiên có ảnh, tên ba nơi đầu nằm trên ảnh; tổng tiền kèm "ước tính"; "Còn {X} đ trong ngân sách"; ba dòng: số nơi tham quan, tổng thời gian đi lại, nơi ở dùng để tính tiền.
- Nhãn khi có, thay cho dòng "Còn {X} đ": "Vượt ngân sách {X} đ"; "Ước tính chưa đủ" kèm "Chưa gồm: vé tham quan", "Chưa gồm chi phí di chuyển liên tỉnh". "tạm tính 1 người" ở dòng phụ đầu màn.
- Nút "..." trên ảnh: "Báo không phù hợp".
- Chân màn cố định: nút chính "Xem lịch này", mở xem trước. Khi tạo lại thì thêm nút chữ "Giữ lịch hiện tại, {tổng tiền}".

## Component
`AppBar`, `PlanCard`, `PlanOverBudget`, `AiMark`, `CostSummary`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương của ba nút giá và thẻ lịch | Không có |
| Ít hơn ba phương án | Chỉ hiện số nút giá có thật, không báo gì thêm | Không có |
| Vượt ngân sách | "Vượt ngân sách {X} đ" màu cảnh báo. Vẫn xem và chọn được | "Xem lịch này" |
| Chỉ có phương án thay thế | Tiêu đề đổi thành "Lịch gần nhất với ý bạn", dòng phụ "Còn {n} hoạt động trùng giờ hoặc ngoài giờ mở cửa." | "Xem lịch này", hoặc "Đổi thông tin chuyến đi" |
| Phương án không còn | Hộp thoại "Các lịch này không còn", "Chuyến đi đã đổi hoặc đã có lịch mới. Mở lại chuyến để xem bản mới nhất." | "Mở chuyến đi" |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thứ tự nút giá | `rank` | Không áp dụng |
| Tổng tiền, vượt, thiếu | `costEstimate` | Thiếu thì hiện đúng nhãn, không hiện 0 đ |
| Số nơi tham quan | App đếm `activities` loại `attraction` trong `days` | Không áp dụng |
| Thời gian đi lại | App cộng `legs[].duration.minutes` | Thiếu một chặng thì "Đi lại: chưa xác định" |
| Ảnh nơi tham quan | Contract chưa có trường ảnh (B-06) | Nền xanh và nhân vật |

## Tiêu chí hiển thị
- Người dùng có trình đọc màn hình → nghe "Lịch 1, 4,6 triệu, đã chọn", rồi nội dung thẻ lịch; đổi lịch bằng phím mũi tên.
- Người dùng bấm "Xem lịch này" → mở xem trước, chưa chọn gì cả.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-19 | Khung chính |
| SCR-APP-19b | Có lịch vượt ngân sách |
| SCR-APP-19c | Chưa đủ chi phí, chưa chọn số người |
| SCR-APP-19d | Chỉ có lịch gần nhất |
| SCR-APP-19e | Tạo lại, vẫn giữ được lịch cũ |
| SCR-APP-19f | Mở tuỳ chọn |
| SCR-APP-19g | Đang tải |
| SCR-APP-19h | Các lịch không còn |
| SCR-APP-19i | Nơi đến chưa có ảnh |

## Ghi chú
- Không đặt tên Tiết kiệm, Vừa, Thoải mái và không có dòng lý do, vì backend xếp theo thứ hạng và không trả hai thứ này.
- Ghi nhận: Sang chốt ngày 12/12/2026, bản ba thẻ xếp dọc "xấu quá dễ nhìn hơn", đổi sang mỗi lúc một lịch.
