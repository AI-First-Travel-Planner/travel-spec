# Design system Travel Connect (app) · v1.0 · 12/12/2026

> Ghi nhận: Sang duyệt design system ngày 12/12/2026. Nguồn token, component, mẫu tương tác và sơ đồ màn cho app từ M1 đến M3.
> Nguồn nghiệp vụ: BRD v1.3 và Feature List v1.2, cả hai còn là bản nháp chưa ký (Sang chốt dùng làm căn cứ).
> Bản xem được: repo `travel-connect`, nhánh `spike/mockups`, `spikes/design-system/`. Bản trước: [MASTER-v0.3.md](MASTER-v0.3.md), chỉ dùng cho 27 màn GĐ1 cũ.

| Ngày | Bản | Thay đổi |
|---|---|---|
| 12/12/2026 | v1.0 | Có giá trị cho mọi token. Bộ component mới. 52 màn M1 đến M3. Thanh điều hướng năm mục. Một chuyến tối đa 7 ngày |

## 1. Nguyên tắc

| # | Nguyên tắc | Trên giao diện |
|---|---|---|
| 1 | AI đề xuất, người dùng quyết định | Không màn nào tự đổi lịch. Đề xuất chỉ thành lịch khi người dùng bấm chọn |
| 2 | Nhìn là biết đâu là của AI | Nón lá và viền nét đứt là đề xuất. Viền nét liền là đã chọn. Không dùng icon lấp lánh |
| 3 | Thiếu gì nói nấy | Không biết thì ghi nhãn ở §7, không hiện 0, không để trống, không đoán |
| 4 | Cảnh báo không chặn | Ngoài giờ, không kịp giờ, vượt ngân sách: báo rõ và vẫn cho lưu |
| 5 | Mỗi màn một việc chính | Một nút chính. Nút phụ là nút viền hoặc nút chữ |
| 6 | Giữ lại những gì đã nhập | Lỗi hoặc mất mạng không làm mất dữ liệu trên màn |

## 2. Điều hướng và sơ đồ màn

Thanh đáy có năm mục, có từ M1: **Trang chủ**, **Khám phá**, **nút AI** (không có chữ, trình đọc màn hình đọc "Tạo với AI"), **Hành trình**, **Tài khoản**. Nút AI mở Biểu mẫu chuyến đi ở M1 và M2, mở Trò chuyện với AI từ M3.

- Thanh đáy chỉ có ở bốn màn cấp đầu: SCR-APP-51, 52, 11, 42.
- Màn con có nút quay lại, không có thanh đáy. Nút chính nằm cố định ở chân màn.
- Nút Back của điện thoại: đóng tấm trượt, rồi về màn trước, rồi về Trang chủ, rồi thoát app.
- Mở app: Splash, rồi Trang chủ nếu còn phiên. Lần đầu: ba màn Hướng dẫn, Đăng nhập, Tạo tài khoản.

| Mã | Màn | Loại | Mốc |
|---|---|---|---|
| SCR-APP-01 | [Splash](pages/scr-app-01-splash.md) | Màn | M1 |
| SCR-APP-02 | [Hướng dẫn 1](pages/scr-app-02-huong-dan-1.md) | Màn | M1 |
| SCR-APP-03 | [Hướng dẫn 2](pages/scr-app-03-huong-dan-2.md) | Màn | M1 |
| SCR-APP-04 | [Hướng dẫn 3](pages/scr-app-04-huong-dan-3.md) | Màn | M1 |
| SCR-APP-05 | [Đăng nhập](pages/scr-app-05-dang-nhap.md) | Màn | M1 |
| SCR-APP-06 | [Số điện thoại](pages/scr-app-06-so-dien-thoai.md) | Màn | M1 |
| SCR-APP-07 | [Mã OTP](pages/scr-app-07-ma-otp.md) | Màn | M1 |
| SCR-APP-08 | [Tạo tài khoản](pages/scr-app-08-tao-tai-khoan.md) | Màn | M1 |
| SCR-APP-09 | [Điều khoản và chính sách](pages/scr-app-09-dieu-khoan-va-chinh-sach.md) | Màn | M1 |
| SCR-APP-10 | [Đồng ý lại điều khoản](pages/scr-app-10-dong-y-lai-dieu-khoan.md) | Màn | M2 |
| SCR-APP-51 | [Trang chủ](pages/scr-app-51-trang-chu.md) | Màn | M1 |
| SCR-APP-52 | [Khám phá](pages/scr-app-52-kham-pha.md) | Màn | M1 |
| SCR-APP-11 | [Hành trình (Danh sách chuyến đi)](pages/scr-app-11-hanh-trinh.md) | Màn | M1 |
| SCR-APP-12 | [Biểu mẫu chuyến đi](pages/scr-app-12-bieu-mau-chuyen-di.md) | Màn | M1 |
| SCR-APP-13 | [Thứ tự điểm đến](pages/scr-app-13-thu-tu-diem-den.md) | Tấm trượt | M3 |
| SCR-APP-14 | [Nơi ở đã đặt](pages/scr-app-14-noi-o-da-dat.md) | Tấm trượt | M1 |
| SCR-APP-15 | [Trò chuyện với AI](pages/scr-app-15-tro-chuyen-voi-ai.md) | Màn | M3 |
| SCR-APP-16 | [Chờ tạo lịch trình](pages/scr-app-16-cho-tao-lich-trinh.md) | Màn | M1 |
| SCR-APP-17 | [Lỗi tạo lịch trình](pages/scr-app-17-loi-tao-lich-trinh.md) | Màn | M1 |
| SCR-APP-18 | [Giới hạn tạo lịch trình](pages/scr-app-18-gioi-han-tao-lich-trinh.md) | Hộp thoại hoặc tấm ngắn | M1 |
| SCR-APP-19 | [So sánh phương án](pages/scr-app-19-so-sanh-phuong-an.md) | Màn | M1 |
| SCR-APP-20 | [Lịch trình](pages/scr-app-20-lich-trinh.md) | Màn | M1 |
| SCR-APP-21 | [Bản đồ](pages/scr-app-21-ban-do.md) | Tab | M1 |
| SCR-APP-22 | [Chi phí](pages/scr-app-22-chi-phi.md) | Tab | M1 |
| SCR-APP-23 | [Chi tiêu](pages/scr-app-23-chi-tieu.md) | Tab | M3 |
| SCR-APP-24 | [Chi tiết hoạt động](pages/scr-app-24-chi-tiet-hoat-dong.md) | Tấm trượt | M1 |
| SCR-APP-25 | [Sửa hoạt động](pages/scr-app-25-sua-hoat-dong.md) | Hộp thoại hoặc tấm ngắn | M1 |
| SCR-APP-26 | [Chọn địa điểm](pages/scr-app-26-chon-dia-diem.md) | Tấm trượt | M1 |
| SCR-APP-27 | [Chặng di chuyển](pages/scr-app-27-chang-di-chuyen.md) | Tấm trượt | M1 |
| SCR-APP-28 | [Đổi thông tin chuyến](pages/scr-app-28-doi-thong-tin-chuyen.md) | Hộp thoại hoặc tấm ngắn | M1 |
| SCR-APP-29 | [Tối ưu lịch trình](pages/scr-app-29-toi-uu-lich-trinh.md) | Tấm trượt | M2 |
| SCR-APP-30 | [Báo cáo nội dung](pages/scr-app-30-bao-cao-noi-dung.md) | Hộp thoại hoặc tấm ngắn | M2 |
| SCR-APP-31 | [Hoạt động thay thế](pages/scr-app-31-hoat-dong-thay-the.md) | Tấm trượt | M3 |
| SCR-APP-32 | [Thay địa điểm](pages/scr-app-32-thay-dia-diem.md) | Tấm trượt | M3 |
| SCR-APP-33 | [Gợi ý gần đây](pages/scr-app-33-goi-y-gan-day.md) | Tấm trượt | M3 |
| SCR-APP-34 | [Thành viên chuyến đi](pages/scr-app-34-thanh-vien-chuyen-di.md) | Tấm trượt | M3 |
| SCR-APP-35 | [Chia chi phí](pages/scr-app-35-chia-chi-phi.md) | Tấm trượt | M3 |
| SCR-APP-36 | [Địa điểm đã lưu](pages/scr-app-36-dia-diem-da-luu.md) | Màn | M3 |
| SCR-APP-37 | [Cộng đồng](pages/scr-app-37-cong-dong.md) | Màn | M3 |
| SCR-APP-38 | [Bài đăng](pages/scr-app-38-bai-dang.md) | Màn | M3 |
| SCR-APP-39 | [Đăng chuyến đi](pages/scr-app-39-dang-chuyen-di.md) | Màn | M3 |
| SCR-APP-40 | [Điều khoản đăng bài](pages/scr-app-40-dieu-khoan-dang-bai.md) | Hộp thoại hoặc tấm ngắn | M3 |
| SCR-APP-41 | [Báo cáo bài đăng](pages/scr-app-41-bao-cao-bai-dang.md) | Hộp thoại hoặc tấm ngắn | M3 |
| SCR-APP-42 | [Tài khoản](pages/scr-app-42-cai-dat.md) | Màn | M1 |
| SCR-APP-43 | [Thông tin ứng dụng](pages/scr-app-43-thong-tin-ung-dung.md) | Màn | M1 |
| SCR-APP-44 | [Hồ sơ](pages/scr-app-44-ho-so.md) | Màn | M2 |
| SCR-APP-45 | [Liên kết tài khoản](pages/scr-app-45-lien-ket-tai-khoan.md) | Màn | M2 |
| SCR-APP-46 | [Quyền riêng tư](pages/scr-app-46-quyen-rieng-tu.md) | Màn | M2 |
| SCR-APP-47 | [Xoá tài khoản](pages/scr-app-47-xoa-tai-khoan.md) | Hộp thoại hoặc tấm ngắn | M2 |
| SCR-APP-48 | [Lỗi chung](pages/scr-app-48-loi-chung.md) | Màn | M1 |
| SCR-APP-49 | [Lời mời chuyến đi](pages/scr-app-49-loi-moi-chuyen-di.md) | Hộp thoại hoặc tấm ngắn | M3 |
| SCR-APP-50 | [Khoản chi](pages/scr-app-50-khoan-chi.md) | Hộp thoại hoặc tấm ngắn | M3 |

## 3. Token

Không viết mã màu hay cỡ chữ trực tiếp trong màn. Đổi giá trị ở đây trước.

### 3.1 Màu

| Token | Giá trị |
|---|---|
| `color.primary` | #0862D2 |
| `color.on-primary` | #FFFFFF |
| `color.primary-pressed` | #064EA8 |
| `color.primary-container` | #E6F0FD |
| `color.on-primary-container` | #064EA8 |
| `color.background` | #F1F6FC |
| `color.surface` | #FFFFFF |
| `color.surface-variant` | #E9F0F8 |
| `color.border` | #6F8197 |
| `color.divider` | #D3DEEA |
| `color.text-primary` | #0F2137 |
| `color.text-secondary` | #4A5C73 |
| `color.text-muted` | #52647B |
| `color.ai` | #FFC22E |
| `color.on-ai` | #0F2137 |
| `color.ai-container` | #FFF1C9 |
| `color.ai-outline` | #0862D2 |
| `color.warning` | #8F4700 |
| `color.warning-container` | #FFEFD6 |
| `color.on-warning-container` | #572B00 |
| `color.error` | #B3261E |
| `color.on-error` | #FFFFFF |
| `color.error-container` | #FCE9E7 |
| `color.on-error-container` | #7A1510 |
| `color.success` | #16703F |
| `color.success-container` | #E2F4E9 |
| `color.on-success-container` | #0D4B29 |
| `color.info` | #1F5FA8 |
| `color.focus` | #0B57D0 |
| `color.map-day-1` | #0862D2 |
| `color.map-day-2` | #B3400F |
| `color.map-day-3` | #16703F |
| `color.map-day-4` | #7A3FA8 |
| `color.map-day-5` | #A3195B |
| `color.map-day-6` | #0B6576 |
| `color.map-day-7` | #6B5200 |

Chữ đạt tương phản 4,5:1, viền và icon 3:1. Chưa làm chế độ tối.

### 3.2 Chữ

Be Vietnam Pro, giấy phép OFL.

| Token | Cỡ / dòng | Độ đậm | Dùng cho |
|---|---|---|---|
| `type.display` | 30 / 36 | 700 | Câu mở đầu Trang chủ |
| `type.title.lg` | 22 / 28 | 700 | Tiêu đề màn, hộp thoại |
| `type.title.md` | 16 / 24 | 700 | Tên địa điểm, tên khoản |
| `type.body` | 16 / 24 | 400 | Nội dung |
| `type.body.sm` | 14 / 20 | 400 | Dòng phụ, ngày giờ |
| `type.label` | 14 / 20 | 600 | Nút, nhãn trường |
| `type.caption` | 12 / 16 | 500 | Nguồn, nhãn nhỏ |
| `type.money` | 18 / 24 | 700 | Số tiền, chữ số đều nhau |

### 3.3 Khoảng cách, bo góc, kích thước

| Nhóm | Giá trị |
|---|---|
| `space.1` đến `space.7` | 4, 8, 12, 16, 24, 32, 48 |
| `radius.sm`, `md`, `lg`, `full` | 8 nhãn · 16 nút, trường, ảnh nhỏ · 24 thẻ, hộp thoại, tấm trượt · tròn cho nút icon |
| `size.touch-min` | 48 |
| `size.field` | 56 |
| `size.icon` | 24 |
| `layout.gutter` | 16 |

### 3.4 Chuyển động

| Token | Giá trị | Dùng cho |
|---|---|---|
| `motion.fast` | 120 ms | Nhấn nút, đổi màu |
| `motion.base` | 220 ms | Thanh trên thu gọn, hiện tấm phủ |
| `motion.slow` | 420 ms | Tấm trượt đi lên |
| `motion.route` | 900 ms | Nét đứt thành nét liền khi chọn phương án |
| `motion.spring` | 500 ms | Thanh đáy, thẻ, nhân vật |

Máy bật giảm chuyển động thì mọi hiệu ứng tắt, nội dung không đổi. Chỉ màn chờ AI được lặp hiệu ứng.

### 3.5 Icon, ảnh, nhân vật

- Icon Phosphor (MIT): nét thường cho phần lớn màn, nét đậm ở cỡ 18, bản hai màu cho loại địa điểm và mục cài đặt.
- Ảnh thật, có tác giả và giấy phép, không dùng ảnh do AI tạo. Chưa có ảnh thì hiện khung theo loại địa điểm, không mượn ảnh nơi khác.
- Nhân vật là ghim bản đồ đội nón lá, năm tâm trạng: chào, đang nghĩ, xong việc, có lỗi, mất mạng.

## 4. Component

Màn không tự chế component. Cần thêm thì thêm vào design system trước.

| Tên | Nhóm | Mốc | Quy tắc chính | Màn app dùng |
|---|---|---|---|---|
| `Button` | Hành động | M1 | Mỗi màn một nút chính. Nút đỏ chỉ dùng cho việc xoá. | 02, 03, 04, 05, 06, 07, 08, 10, 51, 12, 13, 14, 15, 16, 17, 18, 19, 23, 24, 25, 27, 28, 30, 31, 32, 34, 37, 39, 40, 41, 44, 45, 46, 47, 48, 49, 50 |
| `IconButton` | Hành động | M1 | Trên ảnh luôn có nền trắng. | 24 |
| `TextField` | Nhập liệu | M1 | Thường, đang nhập, lỗi, khoá. Lỗi nằm ngay dưới trường, kèm icon. | 06, 08, 12, 14, 24, 25, 30, 39, 41, 44, 50 |
| `MoneyField` | Nhập liệu | M1 | Tự chèn dấu chấm khi gõ. | 12, 14, 50 |
| `OtpField` | Nhập liệu | M1 | Dán cả mã một lần được. | 07 |
| `DateRangePicker` | Nhập liệu | M1 | Chọn ngày đi xong, lịch chuyển sang ngày về. Trong app, lịch mở từ dưới lên. Ngày đã qua không chọn được; đi về trong ngày thì bấm cùng một ngày hai lần. | 12 |
| `TimeField` | Nhập liệu | M1 | Bấm mở bảng chọn giờ của Material. | 12, 25 |
| `NumberStepper` | Nhập liệu | M1 | Không điền sẵn số người khi tạo chuyến mới. | 12 |
| `ChipGroup` | Nhập liệu | M1 | Đang chọn có cả viền đậm và dấu tích. | 52, 12, 15, 26, 33, 36, 37, 44, 50 |
| `DestinationCard` | Nhập liệu | M1 | M1 chỉ mở Vũng Tàu, M2 đủ sáu điểm đến. | 52, 12 |
| `Checkbox` | Nhập liệu | M1 | Trong app, ô đồng ý không bao giờ tích sẵn. | 08, 41 |
| `Switch` | Nhập liệu | M3 | Mặc định tắt. Bật lần đầu mới xin quyền. | 25, 42, 46 |
| `SearchField` | Nhập liệu | M1 | Dùng ở Chọn địa điểm và trang quản trị. | 52, 14, 26 |
| `RatingInput` | Nhập liệu | M3 | Chỉ mình người dùng thấy. | 24, 38 |
| `AppBar` | Điều hướng | M1 | Thanh hoà vào nền, khi cuộn mới có nền trắng và tên màn. Màu xanh để dành cho nút bấm. Nơi chưa có ảnh thì dùng kiểu màn con. | 06, 07, 08, 09, 12, 15, 19, 20, 36, 37, 38, 39, 43, 44, 45, 46 |
| `BottomNav` | Điều hướng | M1 | Năm mục từ M1, AI ở giữa. Nền xanh nhạt trượt theo mục đang chọn. Khe quanh nút AI đều 7. Từ M3 nút AI mở phần trò chuyện. | 51, 52, 11, 42 |
| `DayTabs` | Điều hướng | M1 | Trượt ngang khi chuyến dài hơn màn. | 20, 21, 38 |
| `Tabs` | Điều hướng | M1 | M3 thêm tab Chi tiêu. | 09, 20, 21, 22, 23 |
| `ListRow` | Điều hướng | M1 | Mở ra ngoài app thì có icon mũi tên ra. | 10, 11, 12, 13, 22, 24, 27, 34, 35, 39, 40, 42, 43, 45, 46 |
| `Banner` | Phản hồi | M1 | Cảnh báo không chặn người dùng. | 05, 06, 07, 12, 15, 19, 20, 22, 23, 25, 27, 32, 39, 42, 45 |
| `Snackbar` | Phản hồi | M1 | Nằm trên thanh điều hướng. | 05, 11, 20, 25, 30, 31, 32, 34, 36, 38, 41, 44, 45, 46, 50 |
| `Dialog` | Phản hồi | M1 | Nút nói đúng việc sẽ xảy ra. | 05, 11, 18, 20, 25, 28, 34, 38, 40, 42, 44, 47, 49, 50 |
| `BottomSheet` | Phản hồi | M1 | Cho panel và việc sửa nhanh. | 13, 14, 24, 25, 26, 27, 29, 30, 31, 32, 33, 34, 35, 41, 50 |
| `StateView` | Phản hồi | M1 | Màn nào lấy dữ liệu từ máy chủ cũng có đủ bốn trạng thái. | 09, 10, 51, 52, 11, 17, 20, 21, 22, 23, 26, 33, 35, 36, 37, 38, 39, 43, 44, 48, 49 |
| `TripCard` | Chuyến đi | M1 | Thẻ lớn cho chuyến gần nhất, dòng nhỏ cho bản nháp và chuyến đã qua. Trang chủ thêm dòng điểm đầu tiên. | 51, 11, 49 |
| `PlaceTile` | Chuyến đi | M1 | Ảnh thật của địa điểm. Chưa có ảnh thì hiện khung theo loại địa điểm, không mượn ảnh nơi khác. | 51, 52, 36 |
| `Avatar` | Điều hướng | M1 | M1 dùng hình vẽ mặc định. M2 cho đổi ảnh (FL2-46). Chữ cái đầu tên chỉ dùng trong danh sách nhóm. | 51, 34, 35, 38, 42, 44, 49 |
| `TripStatus` | Chuyến đi | M1 | Bốn trạng thái của chuyến, thêm hai trạng thái của lần tạo. | 11 |
| `ActivityRow` | Chuyến đi | M1 | Nét liền vì đây là lịch đã chọn. Cảnh báo nằm ngay trong dòng. | 04, 51, 20, 21, 38 |
| `LegRow` | Chuyến đi | M1 | Không lấy được tuyến thì gắn "ước tính" và không vẽ đường trên bản đồ. | 51, 13, 20, 27 |
| `PlaceRow` | Chuyến đi | M1 | Thiếu ảnh thì hiện icon loại địa điểm, không để trống. | 14, 26, 31, 32, 33 |
| `PlaceDetail` | Chuyến đi | M1 | Luôn ghi nguồn và tác giả ảnh. 0 đ chỉ khi nguồn xác nhận miễn phí. | 24 |
| `CostSummary` | Chuyến đi | M1 | Ba nhóm: vé, ăn uống, nơi ở. Chỉ khoản ước tính mới gắn nhãn. | 19, 22, 23 |
| `MapView` | Chuyến đi | M1 | Ghim đánh số, màu theo ngày. Hình mẫu, app dùng MapLibre với nền OSM. | 14, 21, 33 |
| `WeatherDay` | Chuyến đi | M3 | App chỉ gợi ý, không tự đổi lịch. | 20, 31 |
| `ExpenseRow` | Chuyến đi | M3 | Vượt ngân sách thì thanh đổi màu kèm dòng cảnh báo. | 23, 35 |
| `Members` | Chuyến đi | M3 | Thành viên là tài khoản đã tham gia chuyến. | 11, 20, 34, 49, 50 |
| `PostCard` | Chuyến đi | M3 | Bài của người dùng không mang dấu AI. | 37 |
| `AskBar` | AI | M1 | Lối vào AI ở đầu Trang chủ. M1 mở biểu mẫu chuyến đi, M3 mở phần trò chuyện. | 51 |
| `AiMark` | AI | M1 | Chỉ gắn cho đề xuất đang chờ bạn quyết. | 03, 13, 15, 19, 20, 29, 31 |
| `Mascot` | AI | M1 | Chỉ lặp khi đang chờ AI, còn lại chạy một lần rồi đứng yên. | 01, 02, 15, 16, 17, 48 |
| `PlanCard` | AI | M1 | Nét đứt là đề xuất, nét liền là đã chọn. Ba ảnh là nơi có trong phương án, ưu tiên nơi khác nhau giữa ba thẻ. | 03, 19 |
| `PlanOverBudget` | AI | M1 | Khi không có lịch nào vừa ngân sách. | 19 |
| `GeneratingProgress` | AI | M1 | Nhân vật nhún nhảy đi dọc tuyến đường. Máy tắt hiệu ứng thì đứng yên. | 16, 29 |
| `GenerationLimit` | AI | M1 | Hiện trước khi bấm tạo, không đợi hết lượt mới báo. | 18, 28, 29 |
| `DecisionBar` | AI | M1 | Hai nút ngang cỡ: giữ lịch cũ là lựa chọn bình thường. | 20, 29 |
| `OptimizeOptions` | AI | M2 | Hai hướng tối ưu theo FL2-44. | 29 |
| `ReportContent` | AI | M2 | Năm lý do cố định theo FL2-54. | 30, 41 |
| `ChatMessage` | AI | M3 | AI hỏi lại khi thiếu thông tin, không tự đoán. | 15 |
| `Composer` | AI | M3 | Ô nhập giãn theo nội dung, tối đa bốn dòng. | 15 |
| `AdminTable` | Quản trị | M1 | Dày hơn app: chữ 14, nút cao 36. Chỉ chạy trên máy tính. | web, quản trị |

## 5. Mẫu tương tác

| Việc | Cách làm |
|---|---|
| Biểu mẫu thiếu ô | Nút chính mờ nhưng vẫn bấm được. Bấm thì cuộn tới ô thiếu đầu tiên và hiện lỗi dưới từng ô |
| Chọn ngày | Một lịch cho cả ngày đi và ngày về. **Tối đa 7 ngày**, tính cả ngày đi và ngày về; ngày xa hơn bị khoá kèm dòng "Một chuyến dài tối đa 7 ngày." |
| Sửa lịch | Lưu ngay, hiện "Đang lưu…" rồi "Đã lưu". Lưu lỗi thì trả về như cũ và có "Thử lại" |
| Xoá một hoạt động, một khoản chi | Xoá ngay, snackbar "Hoàn tác" trong 6 giây |
| Xoá chuyến, xoá tài khoản, rời chuyến | Hộp thoại, nút nói đúng việc sẽ xảy ra. Nút an toàn luôn có |
| So lịch cũ và mới | Hai nút ngang cỡ: giữ lịch cũ là lựa chọn bình thường |
| Lượt tạo AI | Hiện "Còn {n} trên 10 lần tạo hôm nay" trước khi bấm. Lượt lỗi không bị trừ |
| Xin quyền | Chỉ xin khi người dùng bật đúng tính năng cần quyền. Từ chối thì phần khác vẫn chạy |
| Liên kết ra ngoài | Có icon mũi tên ra, mở bằng trình duyệt |

## 6. Trạng thái chung

Màn có dữ liệu cần mạng phải có đủ bốn trạng thái. Trang màn chỉ ghi chỗ khác với bảng này.

| Trạng thái | Hiển thị | Nút |
|---|---|---|
| Đang tải | Khung xương đúng hình khối của màn, chỉ hiện khi chờ quá 300 ms | Không có |
| Rỗng | Nhân vật chào, một câu nói còn thiếu gì | Việc cần làm tiếp |
| Lỗi | "Đã có lỗi xảy ra. Vui lòng thử lại." Dòng nhỏ "Mã tham chiếu: {mã}" | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

M3: mất mạng thì vẫn xem được chuyến đã lưu trên máy, kèm dải "Đang xem khi không có mạng"; các nút sửa bị khoá.

## 7. Nhãn cố định

Dùng đúng chữ, không diễn đạt lại.

| Nhãn | Khi nào |
|---|---|
| ước tính | Giá, thời lượng, thời gian di chuyển lấy từ bảng mặc định hoặc tính theo khoảng cách thẳng |
| chưa rõ giờ mở cửa, kiểm trước khi đi | Không có giờ mở cửa từ nguồn |
| AI đề xuất | Nội dung AI đang chờ người dùng quyết |
| Bạn đã chọn | Phương án đã chọn |
| Nháp · Đã có lịch · Đang đi · Đã qua | Bốn trạng thái của chuyến |
| Vượt ngân sách {X} đ | Tổng chi phí lớn hơn ngân sách |
| Dữ liệu hạn chế | Điểm đến có 50 đến 99 địa điểm |
| Sắp mở | Điểm đến chưa mở |
| Không còn trong dữ liệu | Địa điểm đã bị gỡ |

## 8. Câu chữ và định dạng

- Xưng "bạn", câu ngắn, nói đúng việc sẽ xảy ra. Nút là động từ: "Tạo lịch trình", không phải "Gửi".
- Ngày: `T6, 18/12/2026`. Khoảng ngày: `T6, 18/12/2026 đến CN, 20/12/2026`. Giờ: `08:00`, theo giờ tại điểm đến.
- Tiền: `3.900.000 đ`, không làm tròn lại. 0 đ chỉ khi nguồn xác nhận miễn phí.
- Quãng đường: `2,1 km`. Thời gian: `9 phút`, `1 giờ 35`.
- Số điện thoại che bớt ở Tài khoản: `090 *** 4567`.

## 9. Trợ năng

- Vùng chạm tối thiểu 48 × 48. Cỡ chữ hệ thống 130% không vỡ bố cục.
- Trạng thái luôn có chữ hoặc icon, không chỉ dùng màu. Nét đứt và nét liền đi kèm chữ "AI đề xuất" và "Bạn đã chọn".
- Bản đồ có danh sách địa điểm thay thế. Việc kéo thả có nút "Lên", "Xuống".
- Ảnh trang trí ẩn với trình đọc màn hình; nút chỉ có icon có nhãn đọc.

## 10. Truy vết

Bảng yêu cầu chức năng sang màn: [pages/README.md](pages/README.md). Mỗi trang màn ghi mã BRD và mã tính năng của mình.

## 11. Cần chủ dự án xác nhận

Các điểm dưới đây BRD chưa nêu, trang màn đang ghi theo đề xuất.

| Mã | Điểm cần chốt | Màn | Đang ghi |
|---|---|---|---|
| DQ-20 | Đưa Trang chủ, Khám phá và thanh năm mục vào phạm vi M1 | 51, 52, 11, 42 | Có, chờ phiếu CR |
| DQ-21 | Mức cảnh báo sắp hết ngân sách | 23 | 80% |
| DQ-22 | Bán kính gợi ý gần đây | 33 | 2 km |
| DQ-23 | Giới hạn ảnh đại diện | 44 | JPG hoặc PNG, 5 MB |
| DQ-24 | Phần không đăng lên Cộng đồng | 39 | Ghi chú, nơi ở tự nhập, điểm xuất phát, yêu cầu đặc biệt, thành viên, chi tiêu |
| DQ-25 | Lời mời khi chuyến đã đủ người | 49 | Không cho tham gia, nhờ chủ chuyến tăng số người |
| DQ-26 | Màn báo app quá cũ | 48 | Có |
| DQ-27 | Lý do báo cáo bài đăng | 41 | Năm lý do |
| DQ-28 | Cách chọn nơi cho dải "Nên ghé" | 51 | Danh sách do người quản trị chọn |

## 12. Chỗ nguồn chưa khớp

| Chỗ vênh | Trang màn chọn |
|---|---|
| FR-ATP2-11 cho nhập "số ngày"; Sang chốt chọn ngày trên lịch và tối đa 7 ngày | Chỉ có lịch, tối đa 7 ngày. Cần ghi vào BRD qua CR |
| BRD chọn MapLibre, tài liệu kỹ thuật của app ghi Mapbox | Trang màn không phụ thuộc loại nào, chỉ cần có ghi công nền bản đồ |
| Feature List đặt tên "Danh sách chuyến đi", "Cài đặt" | Nhãn trên app là "Hành trình", "Tài khoản" |
