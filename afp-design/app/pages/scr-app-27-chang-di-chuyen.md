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
- **Hai điểm nối nhau** bằng đường chấm: "Rời lúc 10:00, Hải đăng Vũng Tàu" ở trên, "Bắt đầu lúc 10:30, Bạch Dinh" ở dưới. Giữa là icon phương tiện, thời gian chữ lớn, quãng đường kèm "ước tính".
- **Dải kịp giờ**, app tự tính từ giờ của hai hoạt động: đủ giờ thì nền xanh "Kịp giờ, dư 18 phút"; thiếu giờ thì nền cảnh báo "Chỉ có 10 phút giữa hai nơi, cần 14 phút. Nên dời giờ một nơi." Không có thời gian chặng hoặc chặng liên tỉnh thì ẩn.
- Hai dòng: "Đi bằng" và "Chi phí cho cả nhóm, ước tính". Đi bộ thì chi phí ghi "Không tốn tiền".
- Chặng liên tỉnh: "Từ Huế", "Đến Đà Nẵng", không có giờ. Chi phí ghi "Chưa gồm chi phí di chuyển liên tỉnh".
- Dòng "Đổi phương tiện của chuyến", dòng phụ "Áp dụng khi tạo lại lịch trình". Cuối cùng là nguồn.
- Khi backend có đổi phương tiện từng chặng: thay hai dòng trên bằng "Đi bằng gì?" với Đi bộ, Xe máy, Ô tô, mỗi ô có thời gian riêng; chọn thì thời gian và dải kịp giờ đổi theo.

## Component
`BottomSheet`, `LegRow`, `ListRow`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu dữ liệu | Thời gian ghi "Chưa xác định", dưới là "Chưa có thời gian và quãng đường"; dòng nào thiếu cũng ghi "Chưa xác định". Không hiện 0, không đoán | Không có |
| Không kịp giờ | Dải cảnh báo, chỉ nhắc, không chặn gì | Sửa giờ ở Sửa hoạt động |
| Chưa chọn phương tiện liên tỉnh | "Đi bằng" ghi "Chưa xác định", dòng đổi phương tiện thành "Chọn phương tiện" | "Chọn phương tiện" |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Phương tiện, thời gian, quãng đường, chi phí | `transportMode`, `duration`, `distance`, `cost` | `unknown` thì "chưa xác định" |

## Tiêu chí hiển thị
- Người dùng mở chặng không có thời gian → đọc được "chưa xác định", lịch vẫn dùng bình thường.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-27 | Khung chính |
| SCR-APP-27b | Không kịp giờ |
| SCR-APP-27c | Chưa có thời gian đi lại |
| SCR-APP-27d | Sang thành phố khác |
| SCR-APP-27e | Chưa chọn phương tiện liên tỉnh |
| SCR-APP-27f | Khi đổi được phương tiện từng chặng |
