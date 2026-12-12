# SCR-APP-33 · Gợi ý gần đây

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-98 |
| Tính năng | FL2-71 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút "Gần tôi" ở Lịch trình và Trang chủ khi đang đi và đã bật vị trí.
- Ra: Bấm nơi: Chi tiết hoạt động ở chế độ địa điểm.

## Bố cục
Từ trên xuống:
- Bản đồ nhỏ có vị trí người dùng, danh sách nơi gần theo khoảng cách.
- Nhóm lọc theo loại. Mỗi dòng: tên, loại, phút đi bộ, đang mở hay chưa rõ giờ.

## Component
`BottomSheet`, `MapView`, `ChipGroup`, `PlaceRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa bật vị trí | "Bật theo dõi vị trí để xem nơi gần bạn. App chỉ dùng vị trí khi đang mở." | Bật vị trí |
| Từ chối quyền | "App chưa có quyền vị trí." | Mở cài đặt điện thoại |
| Không có nơi gần | "Không có địa điểm nào trong 2 km." | Đóng |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Vị trí | Chỉ dùng khi app đang mở | Không có thì không gợi ý |

## Tiêu chí hiển thị
- Người dùng tắt màn hình → app ngừng lấy vị trí.

## Ghi chú
- Bán kính 2 km là đề xuất, BRD chưa nêu.
