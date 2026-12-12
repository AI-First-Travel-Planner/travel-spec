# SCR-APP-29 · Tối ưu lịch trình

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-73 |
| Tính năng | FL2-44 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Menu của Lịch trình.
- Ra: Tối ưu: chờ ngay trong tấm. "Dùng lịch mới": Lịch trình mới. "Giữ lịch hiện tại": Lịch trình cũ. Hết lượt: Giới hạn tạo lịch trình.

## Bố cục
Từ trên xuống:
- Hai lựa chọn: "Gần hơn, ít giờ đi lại" và "Rẻ hơn, tổng chi phí thấp hơn". Dòng "Còn {n} lần hôm nay".
- Xong: bảng so hai cột Hiện tại và Đề xuất: tổng chi phí, tổng giờ di chuyển, các hoạt động thay đổi.
- Thanh quyết định: "Dùng lịch mới", "Giữ lịch hiện tại".

## Component
`BottomSheet`, `OptimizeOptions`, `AiMark`, `GeneratingProgress`, `DecisionBar`, `GenerationLimit`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Tiến độ trong tấm, đóng tấm thì việc vẫn chạy | Không có |
| Không tốt hơn được | "Lịch hiện tại đã gọn nhất theo ý này." | Đóng |
| Lỗi | "Chưa tối ưu được. Lịch của bạn không đổi." | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| So sánh | Lịch hiện tại và lịch đề xuất | Không có |

## Tiêu chí hiển thị
- Người dùng có hoạt động đã cố định → lịch mới giữ nguyên hoạt động đó.
