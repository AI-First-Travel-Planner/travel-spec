# SCR-APP-22 · Chi phí

| | |
|---|---|
| Loại | Tab (tab) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-50; FR-ATP2-25, 50, 51, 52, 53 |
| Tính năng | FL2-11, 27 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tab của Lịch trình.
- Ra: Bấm một khoản: Chi tiết hoạt động. "Sửa ngân sách": Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Số lớn: tổng chi phí ước tính. Dưới: "Còn lại 1.100.000 đ", hoặc "Vượt 300.000 đ" màu cảnh báo.
- Thanh ba phần: Vé, Ăn uống, Nơi ở, mỗi phần có số tiền và chữ.
- Theo ngày: mỗi ngày một dòng tổng, mở ra thấy từng khoản.
- Khoản từ bảng mặc định có nhãn "ước tính". Khoản có nguồn thì bấm xem nguồn và ngày lấy.
- Dòng cuối: "Chưa gồm tiền đi lại trong điểm đến."

## Component
`Tabs`, `CostSummary`, `ListRow`, `Banner`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Vượt ngân sách | Số vượt, icon và chữ. Không chặn gì | Sửa ngân sách |
| Nơi ở người dùng nhập | Ghi "Giá bạn nhập" | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Từng khoản | Chi phí trong lịch trình | Thiếu giá thì dùng giá mặc định và gắn "ước tính"; không hiện 0 đ thay cho không biết |

## Tiêu chí hiển thị
- Người dùng thấy nhãn "ước tính" → phân biệt được khoản nào có nguồn, khoản nào không.

## Ghi chú
- M3 có vé liên tỉnh, tính vào nhóm Vé.
