# SCR-APP-31 · Hoạt động thay thế

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-96 |
| Tính năng | FL2-67 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Dải báo mưa của một ngày trong Lịch trình.
- Ra: Thay: Lịch trình với hoạt động mới. Đóng: giữ lịch cũ.

## Bố cục
Từ trên xuống:
- "Chiều thứ Bảy có thể mưa." Nêu hoạt động ngoài trời bị ảnh hưởng.
- Tối đa ba gợi ý trong nhà, viền nét đứt: ảnh, tên, giờ, chi phí chênh, quãng đường.
- Mỗi gợi ý có nút "Thay". Dưới cùng "Giữ lịch hiện tại".

## Component
`BottomSheet`, `WeatherDay`, `AiMark`, `PlaceRow`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có gợi ý | "Chưa có nơi trong nhà phù hợp giờ này." | Đóng |
| Vừa thay | Snackbar "Đã thay bằng {tên}" | Hoàn tác |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Dự báo | Nguồn thời tiết, ghi giờ cập nhật | Không có dự báo thì không hiện dải báo |

## Tiêu chí hiển thị
- Người dùng không bấm gì → lịch giữ nguyên dù trời mưa.
