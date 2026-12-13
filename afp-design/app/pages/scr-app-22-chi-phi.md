# SCR-APP-22 · Chi phí

| | |
|---|---|
| Loại | Tab (tab) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-50; FR-ATP2-25, 50, 51, 53 |
| Tính năng | FL2-11, 27 |
| Backend | Có. `costEstimate` trong lịch trình và phương án |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tab của Lịch trình.
- Ra: "Sửa ngân sách", "Nhập số người": Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Nổi ở trên: nút quay lại và nút gạt Theo ngày, Bản đồ, Chi phí, cùng chỗ với tab Bản đồ.
- Từ M3, khi có ghi chi tiêu: dưới nút gạt có thêm nút gạt hai mục "Dự tính" (màn này) và "Đã chi" (Chi tiêu).
- **Vòng tròn lớn**: "Ước tính", tổng chi phí, "trên {ngân sách}". Vòng đầy dần theo phần ngân sách đã dùng. Dưới vòng: "Còn lại 400.000 đ", hoặc "Vượt 300.000 đ" màu cảnh báo kèm icon.
- **Từng khoản**: mỗi khoản một dòng có icon, tên, số tiền: Nơi ở, Ăn uống, Di chuyển, Vé tham quan, Gửi xe, Dự phòng. Khoản không áp dụng thì ẩn. Bấm một dòng thì mở cách tính ("Tính theo nơi ở đầu tiên", "Tính theo quán đầu tiên mỗi ngày", "10% các khoản đã biết"), nguồn và ngày cập nhật. Mỗi lúc mở một dòng.
- Khối "Chưa gồm" nền vàng nhạt, khi có: "Một số vé tham quan chưa có giá", "Chi phí di chuyển liên tỉnh".
- Chân màn cố định: nút "Sửa ngân sách"; vượt ngân sách thì là nút chính. Chữ cỡ thường và đủ chi phí thì cả màn vừa một màn 360 × 780.

## Component
`Tabs`, `CostSummary`, `ListRow`, `Banner`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Vượt ngân sách | Vòng tròn đầy, màu cảnh báo; "Vượt {X} đ" có icon. Không chặn gì | "Sửa ngân sách" |
| Ước tính chưa đủ | "Ước tính chưa đủ" thay cho dòng "Còn lại", kèm khối "Chưa gồm"; khoản thiếu giá ghi "Chưa đủ" dưới tên | Không có |
| Chưa gồm liên tỉnh | Không viết "Còn lại {X} đ"; thay bằng "Phần đã tính nằm trong ngân sách" | Không có |
| Chưa nhập số người | Thẻ ở đầu màn "Tạm tính 1 người", "Nhập số người để tính cho đúng." | "Nhập" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tổng, vượt | `totalVnd`, `overBudgetVnd` | Không áp dụng |
| Từng nhóm | `categories` và `status` | `unknown` thì "chưa xác định"; `partial` thì số tiền kèm "chưa đủ"; không hiện 0 đ thay cho không biết |

## Tiêu chí hiển thị
- Người dùng đổi ngân sách hoặc số người → mở lại tab thấy chi phí tính lại, các hoạt động không đổi.
- Một vé tham quan thiếu giá → nhóm Vé ghi "chưa đủ" và có trong khối "Chưa gồm".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-22 | Khung chính |
| SCR-APP-22b | Mở một khoản |
| SCR-APP-22c | Vượt ngân sách |
| SCR-APP-22d | Chưa đủ chi phí, chưa chọn số người |
| SCR-APP-22e | Đang tải |

## Ghi chú
- Không chia chi phí theo từng ngày vì backend chỉ trả theo nhóm.
