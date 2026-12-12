# SCR-APP-27 · Chặng di chuyển

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-42, 44, 97 |
| Tính năng | FL2-26, 64 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm một chặng trong Lịch trình hoặc Bản đồ.
- Ra: Lưu hoặc đóng: màn trước.

## Bố cục
Từ trên xuống:
- Đầu tấm: "Từ Bãi Trước đến Hải đăng".
- Ba lựa chọn: Đi bộ, Xe máy, Ô tô. Mỗi dòng có thời gian và quãng đường. Lựa chọn của hệ thống ghi "Đề xuất".
- Nút "Dùng cách này".
- M3, chặng giữa hai điểm đến: Máy bay, Tàu, Xe khách, có giờ đi ước tính và giá vé.

## Component
`BottomSheet`, `LegRow`, `ListRow`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không lấy được tuyến | Số kèm "ước tính", dòng "Tính theo khoảng cách thẳng" | Không có |
| Không kịp giờ | "Đi bộ sẽ đến muộn 15 phút." Vẫn lưu được | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thời gian, quãng đường | Chặng trong lịch trình | Luôn có số; không có tuyến thì gắn "ước tính" |

## Tiêu chí hiển thị
- Người dùng đổi từ đi bộ sang xe máy → giờ các hoạt động sau được tính lại và cảnh báo nếu có.

## Ghi chú
- Chặng trong điểm đến không có chi phí (C11-55).
