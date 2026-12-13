# SCR-APP-33 · Gợi ý gần đây

| | |
|---|---|
| Loại | Màn (page) |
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
- Mở trọn màn. **Nửa trên** là bản đồ quanh người dùng: chấm xanh là vị trí, ghim có số theo thứ tự gần nhất, nút quay lại, ghi công nền bản đồ ở góc trên bên phải.
- **Nửa dưới**: "Gần bạn", hàng lọc Tất cả, Tham quan, Ăn uống, danh sách theo phút đi bộ tăng dần. Mỗi dòng: ảnh hoặc biểu tượng loại kèm số của ghim, tên, "4 phút đi bộ", "Đang mở, tới 21:00" hoặc "Chưa rõ giờ mở cửa".
- Bấm một dòng hoặc một ghim thì mở Chi tiết hoạt động ở chế độ địa điểm, có "Thêm vào lịch".
- Lối vào: nút nổi "Gần tôi" ở góc dưới bên phải Lịch trình, chỉ ở ngày hôm nay khi đang đi.

## Component
`BottomSheet`, `MapView`, `ChipGroup`, `PlaceRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa bật vị trí | Bản đồ không có ghim; "Xem nơi gần bạn nhé?", "Bật vị trí để app tìm nơi hay quanh bạn. App chỉ dùng vị trí khi đang mở." | "Bật vị trí", rồi điện thoại hỏi quyền; hoặc "Để sau" |
| Từ chối quyền | "App chưa có quyền vị trí", "Mở cài đặt máy, chọn Quyền, rồi cho phép Vị trí khi dùng app." | "Mở cài đặt máy", hoặc "Để sau" |
| Không có nơi gần | "Quanh đây chưa có nơi nào", "App chưa có địa điểm nào trong 2 km quanh bạn." | "Về lịch trình" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Vị trí | Chỉ dùng khi app đang mở | Không có thì không gợi ý |

## Tiêu chí hiển thị
- Người dùng tắt màn hình → app ngừng lấy vị trí.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-33 | Khung chính |
| SCR-APP-33b | Chưa bật vị trí |
| SCR-APP-33c | Máy đang chặn quyền |
| SCR-APP-33d | Quanh đây chưa có nơi nào |
| SCR-APP-33e | Đang tìm |
| SCR-APP-33f | Nút Gần tôi khi đang đi |

## Ghi chú
- Bán kính 2 km là đề xuất, BRD chưa nêu.
