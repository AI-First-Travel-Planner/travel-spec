# SCR-APP-28 · Đổi thông tin chuyến

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-39 |
| Tính năng | FL2-24 |
| Backend | Có. `PATCH /trip/trips/{id}`, tạo lại bằng `plan-jobs` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: "Đổi thông tin chuyến đi" trong tuỳ chọn của Lịch trình; "Đổi phương tiện của chuyến" ở Chặng di chuyển; "Sửa ngân sách", "Nhập" ở Chi phí.
- Ra: "Giữ lịch hiện tại": Lịch trình, có dải báo lệch. "Tạo lại lịch trình": Chờ tạo lịch trình. Chỉ đổi số người, ngân sách: Lịch trình. Quay lại: màn trước, không lưu.

## Bố cục
Từ trên xuống:
- Một màn liệt kê thông tin chuyến, không phải đi lại bốn bước của Biểu mẫu chuyến đi. Ảnh nơi đến, nút quay lại, tiêu đề "Đổi thông tin chuyến đi".
- Bốn dòng, mỗi dòng có "Đổi": Nơi đến, "Ngày đi, ngày về", "Số người, ngân sách", "Sở thích, giờ giấc, đi lại". Chạm thì mở đúng phần đó: Tìm nơi đến, lịch chọn ngày, tấm "Mấy người, chi bao nhiêu?", tấm Giờ giấc và đi lại kèm sở thích. Mục vừa đổi có nền vàng nhạt, giá trị cũ gạch ngang ở dưới.
- Câu dưới danh sách theo mục đã đổi: "Chạm vào mục muốn đổi.", "Lưu xong, app sẽ hỏi bạn có tạo lại lịch không.", "Lưu xong, app tính lại chi phí, lịch không đổi." Chân màn cố định: "Lưu".
- **Tấm hỏi tạo lại**, hiện sau khi lưu nếu đổi ngày, nơi đến hoặc thứ tự nơi đến: nhân vật, "Tạo lại lịch cho khớp nhé?", "Lịch hiện tại có 3 ngày, chuyến mới có 5 ngày.", danh sách đổi từ gì sang gì, câu "Hoạt động cố định hoặc đã sửa tay vẫn được giữ. Lịch cũ còn tới khi bạn chọn lịch mới." Nút chính "Tạo lại lịch trình", nút chữ "Giữ lịch hiện tại".
- Chỉ đổi số người hoặc ngân sách: không hỏi, về Lịch trình kèm snackbar "Đã tính lại chi phí".

## Component
`ListRow`, `BottomSheet`, `DateRangePicker`, `NumberStepper`, `MoneyField`, `SearchField`, `Mascot`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tạo dở | Tấm hỏi đổi thành "Dừng lượt xếp lịch đang chạy?", "AI đang xếp lịch theo thông tin cũ. Lưu thì lượt này dừng, bạn tạo lại theo thông tin mới." | "Lưu và tạo lại", hoặc "Quay lại" |
| Xung đột | Hộp thoại như SCR-APP-20l | "Tải lại" |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách thay đổi | So bản cũ và bản mới trên app | Không có |

## Tiêu chí hiển thị
- Người dùng chọn giữ lịch cũ → thông tin mới được lưu, lịch không đổi, có dải báo lệch.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-28 | Khung chính |
| SCR-APP-28b | Đã đổi ngày về |
| SCR-APP-28c | Hỏi tạo lại lịch |
| SCR-APP-28d | Đổi sang nơi khác |
| SCR-APP-28e | Sửa số người, ngân sách |
| SCR-APP-28f | Chỉ đổi số người, ngân sách |
| SCR-APP-28g | AI đang xếp lịch dở |
