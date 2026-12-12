# SCR-APP-17 · Lỗi tạo lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-23 |
| Tính năng | FL2-15 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Chờ tạo lịch trình; Hành trình, với chuyến tạo lỗi.
- Ra: Thử lại: Chờ tạo lịch trình. Sửa thông tin: Biểu mẫu chuyến đi, dữ liệu còn nguyên.

## Bố cục
Từ trên xuống:
- Nhân vật nón lá nét mặt lo, tiêu đề và một câu theo nguyên nhân, gợi ý cần sửa.
- Dòng "Lần này không tính vào 10 lần hôm nay."
- Nút chính "Thử lại", nút phụ "Sửa thông tin".

## Component
`StateView`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu dữ liệu | "Nơi này chưa đủ địa điểm cho yêu cầu của bạn." Gợi ý: bớt sở thích hoặc bớt ngày | Sửa thông tin |
| AI lỗi | "AI đang gặp sự cố." | Thử lại |
| Quá 60 giây | "Việc xếp lịch lâu quá." Gợi ý: thử lại hoặc bớt ngày | Thử lại |
| Mất mạng | "Mất kết nối mạng." | Thử lại |
| Máy chủ bận | "Hệ thống đang bận, thử lại sau." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nguyên nhân | Mã lỗi của lượt tạo | Mã lạ thì "Chưa tạo được lịch trình. Thử lại." |

## Tiêu chí hiển thị
- Người dùng bấm "Sửa thông tin" → thấy biểu mẫu còn đủ dữ liệu đã nhập.
- Người dùng đang có lịch cũ mà tạo lại bị lỗi → lịch cũ còn nguyên, có nút "Về lịch hiện tại".
