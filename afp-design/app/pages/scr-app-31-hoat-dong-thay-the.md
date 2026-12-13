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
- **Dải báo trong Lịch trình**, chỉ ở ngày có dự báo mưa: icon mưa, "Chiều T7 có thể mưa", "{tên hoạt động} ở ngoài trời", nút "Đổi nơi".
- **Tấm trượt**: icon mưa lớn, "Chiều thứ Bảy có thể mưa", "Công viên Bãi Trước, 15:30 đến 17:00, ở ngoài trời. Đổi sang nơi trong nhà nhé?"
- Tối đa ba nơi trong nhà: ảnh hoặc biểu tượng loại, tên, chi phí chênh "+50.000 đ mỗi người", "Đi 8 phút", nút "Thay". Nơi mới giữ nguyên ngày giờ của hoạt động cũ.
- Nút chữ "Giữ lịch hiện tại", dòng cuối "Dự báo cập nhật lúc 07:00 hôm nay".

## Component
`BottomSheet`, `WeatherDay`, `AiMark`, `PlaceRow`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có gợi ý | "Chưa có nơi trong nhà hợp giờ này. Lịch của bạn không đổi." | "Đã hiểu" |
| Vừa thay | Snackbar "Đã thay bằng {tên}" trong 6 giây, dải báo mưa ẩn | "Hoàn tác", lịch và dải báo trở lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Dự báo | Nguồn thời tiết, ghi giờ cập nhật | Không có dự báo thì không hiện dải báo |

## Tiêu chí hiển thị
- Người dùng không bấm gì → lịch giữ nguyên dù trời mưa.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-31 | Khung chính |
| SCR-APP-31b | Dải báo mưa trong lịch |
| SCR-APP-31c | Đã thay |
| SCR-APP-31d | Chưa có nơi phù hợp |
| SCR-APP-31e | Đang tìm |
