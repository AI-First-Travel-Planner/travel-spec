# SCR-APP-27 · Chặng di chuyển

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-42, 97 |
| Tính năng | FL2-26, 64 |
| Backend | Có, chỉ xem. `days[].legs`. Đổi phương tiện từng chặng chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm một chặng trong Lịch trình hoặc Bản đồ.
- Ra: Đóng: màn trước. "Đổi phương tiện của chuyến": Biểu mẫu chuyến đi.

## Bố cục
Từ trên xuống:
- Đầu tấm: "Từ Công viên Bãi Trước đến Hải đăng Vũng Tàu".
- Phương tiện (icon và chữ), thời gian, quãng đường, chi phí cho cả nhóm.
- Dòng nguồn, kèm "ước tính" khi là số ước tính.
- Chặng liên tỉnh: "Từ Đà Nẵng đến Hội An", phương tiện đã chọn cho chuyến, thời gian, quãng đường. Chi phí ghi "Chưa gồm chi phí di chuyển liên tỉnh".
- Nút chữ "Đổi phương tiện của chuyến", dòng phụ "Áp dụng khi tạo lại lịch trình".

## Component
`BottomSheet`, `LegRow`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu dữ liệu | Dòng thiếu ghi "chưa xác định", không hiện 0 và không đoán | Không có |
| Chưa chọn phương tiện liên tỉnh | Phương tiện ghi "chưa xác định" | Chọn phương tiện |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Phương tiện, thời gian, quãng đường, chi phí | `transportMode`, `duration`, `distance`, `cost` | `unknown` thì "chưa xác định" |

## Tiêu chí hiển thị
- Người dùng mở chặng không có thời gian → đọc được "chưa xác định", lịch vẫn dùng bình thường.
