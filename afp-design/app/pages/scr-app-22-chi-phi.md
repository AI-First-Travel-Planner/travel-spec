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
- Số lớn: tổng chi phí, luôn kèm chữ "ước tính". Dưới: "Còn lại 1.100.000 đ", hoặc "Vượt 300.000 đ" màu cảnh báo.
- Sáu nhóm, mỗi nhóm một dòng có icon, chữ, số tiền: Di chuyển, Nơi ở, Ăn uống, Vé tham quan, Gửi xe, Dự phòng. Nhóm không áp dụng thì ẩn.
- Nơi ở và Ăn uống có dòng phụ "Tính theo lựa chọn 1". Dự phòng có dòng phụ "10% các khoản đã biết".
- Mở một nhóm thấy nguồn và ngày cập nhật.
- Khối "Chưa gồm": liệt kê nhóm thiếu giá; chuyến nhiều điểm đến có "Chưa gồm chi phí di chuyển liên tỉnh".

## Component
`Tabs`, `CostSummary`, `ListRow`, `Banner`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Vượt ngân sách | Số vượt, icon và chữ. Không chặn gì | Sửa ngân sách |
| Ước tính chưa đủ | Nhãn "Ước tính chưa đủ" cạnh tổng tiền, kèm khối "Chưa gồm" | Không có |
| Chưa gồm liên tỉnh | Không viết "Còn lại {X} đ"; thay bằng "Phần đã tính nằm trong ngân sách" | Không có |
| Chưa nhập số người | Dải "Tạm tính 1 người." | Nhập số người |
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

## Ghi chú
- Không chia chi phí theo từng ngày vì backend chỉ trả theo nhóm.
