# SCR-APP-17 · Lỗi tạo lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-23 |
| Tính năng | FL2-15 |
| Backend | Có. Nguyên nhân ở `failure.code` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Chờ tạo lịch trình.
- Ra: Thử lại: Chờ tạo lịch trình. Sửa thông tin: Biểu mẫu chuyến đi, dữ liệu còn nguyên.

## Bố cục
Từ trên xuống:
- Nhân vật nón lá nét mặt lo, tiêu đề "Chưa tạo được lịch trình", một câu theo nguyên nhân.
- Chuyến đã có lịch thì thêm dòng "Lịch hiện tại vẫn còn nguyên." và nút chữ "Về lịch hiện tại".
- Hai nút "Thử lại" và "Sửa thông tin". Nút ghi trong bảng dưới là nút chính, nút kia là nút phụ.

## Component
`StateView`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| AI lỗi | "Dịch vụ AI đang lỗi." | Thử lại |
| Quá lâu | "Tạo lịch trình quá lâu, vui lòng thử lại." | Thử lại |
| Không có phương án | "Chưa tạo được phương án nào cho chuyến đi này. Bạn thử đổi ngày hoặc điểm đến." | Sửa thông tin |
| Thiếu dữ liệu điểm đến | "Điểm đến chưa đủ dữ liệu để tạo lịch trình." | Sửa thông tin |
| Lỗi khác | "Có lỗi khi tạo lịch trình, vui lòng thử lại." | Thử lại |
| Mất mạng | "Không có kết nối mạng." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nguyên nhân | `PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, `PLANNER_NO_OPTION`, `PLANNER_PLACE_DATA_UNAVAILABLE`, `PLANNER_INTERNAL_ERROR` | Mã lạ thì dùng câu của Lỗi khác |

## Tiêu chí hiển thị
- Người dùng bấm "Sửa thông tin" → thấy biểu mẫu còn đủ dữ liệu đã nhập.
- Người dùng đang có lịch cũ mà tạo lại bị lỗi → lịch cũ còn nguyên, có nút "Về lịch hiện tại".
