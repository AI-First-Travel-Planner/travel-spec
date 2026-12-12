# SCR-APP-18 · Giới hạn tạo lịch trình

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-27, 73, 93 |
| Tính năng | FL2-16, 44, 65 |
| Backend | Chưa chạy. Contract có mã `COMMON_RATE_LIMITED`, nhưng số lượt chưa chốt (OQ-16) và mã nguồn chưa giới hạn lượt tạo |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Bấm tạo lịch trình mà bị giới hạn tần suất.
- Ra: Đóng: màn trước, dữ liệu còn nguyên.

## Bố cục
Từ trên xuống:
- Hộp thoại "Bạn thao tác quá nhanh", câu "Vui lòng thử lại sau. Thông tin chuyến đi đã được giữ."
- Có thời gian chờ thì thay "Vui lòng thử lại sau." bằng "Thử lại sau {mm:ss}."
- Nút chính "Đã hiểu". Có lịch rồi thì thêm "Sửa lịch bằng tay".

## Component
`Dialog`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Bị giới hạn | Hộp thoại hiện ngay | Đã hiểu |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thời gian chờ | `Retry-After` | Không có thì không ghi số |

## Tiêu chí hiển thị
- Người dùng bị giới hạn → vẫn xem và sửa tay lịch đã có.

## Ghi chú
- Không hiện "Còn {n} trên 10 lần" ở bất kỳ màn nào vì backend không đếm lượt.
