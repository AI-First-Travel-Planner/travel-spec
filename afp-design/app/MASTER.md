# Design system Travel Connect (app) · v1.8 · 13/12/2026

> Ghi nhận: Sang duyệt design system ngày 12/12/2026. Nguồn token, component, mẫu tương tác và sơ đồ màn cho app từ M1 đến M3.
> Ghi nhận: Sang chốt sửa design spec theo backend ngày 12/12/2026. Chỗ nào backend đã có thì theo contract đã ký và mã nhánh `main` (`25b341f`). Chỗ chưa có thì theo BRD v1.3 và Feature List v1.2, cả hai còn là bản nháp chưa ký. Các chỗ lệch BRD ở §12.
> Bản xem được: repo `travel-connect`, nhánh `spike/mockups`, `spikes/design-system/`. Bản trước: [MASTER-v0.3.md](MASTER-v0.3.md), chỉ dùng cho 27 màn GĐ1 cũ.

| Ngày | Bản | Thay đổi |
|---|---|---|
| 12/12/2026 | v1.1 | Theo backend: đăng nhập email và Google, chuyến tối đa 14 ngày, 1 đến 5 trong sáu điểm đến của backend, sáu nhóm chi phí, nhãn thiếu dữ liệu, bỏ giới hạn 10 lượt. 53 màn |
| 12/12/2026 | v1.2 | Rút SCR-APP-08 Đồng ý điều khoản; người vào bằng Google lần đầu đồng ý ngay ở Đăng ký. 52 màn |
| 12/12/2026 | v1.3 | SCR-APP-10 đổi thành Điều khoản khi vào bằng Google, thay màn Đồng ý lại điều khoản và thay cách đồng ý ở Đăng ký của v1.2. 52 màn |
| 12/12/2026 | v1.4 | Chọn được nơi bất kỳ ở Việt Nam, không còn danh sách cố định (CR-006). SCR-APP-12 theo dạng tấm vé, có Tìm nơi đến, dùng chung cho SCR-APP-52. Bỏ khung SCR-APP-15g Nơi chưa có trong app. Nơi chưa có ảnh dùng nền xanh và nhân vật. SCR-APP-42 chỉ hiện nơi đã đi |
| 12/12/2026 | v1.5 | SCR-APP-12 đổi thành bốn bước, mỗi bước một câu hỏi, bỏ hàng ảnh các thành phố. Tìm nơi đến xếp theo chữ cái, nơi chưa có ảnh dùng ô biểu tượng ghim |
| 13/12/2026 | v1.6 | Thêm SCR-APP-56 Một nơi vừa ghé, chờ CR cùng SCR-APP-37. 53 màn |
| 13/12/2026 | v1.7 | Gộp SCR-APP-44 Hồ sơ vào SCR-APP-42 Tài khoản, rút mã 44. 52 màn |
| 13/12/2026 | v1.8 | SCR-APP-42 vẽ lại theo trang cá nhân của OnDetour: ba ô số, bản đồ nơi đã đi, check-in của bạn; phần cài đặt nằm sau nút bánh răng. Dưới bản đồ có hai tab Check-in và Chuyến đi, thêm Góp ý và báo lỗi. 52 màn |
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

Thanh đáy có năm mục, có từ M1: **Trang chủ**, **Khám phá**, **nút AI** (không có chữ, trình đọc màn hình đọc "Tạo với AI"), **Hành trình**, **Tài khoản**. Nút AI mở Biểu mẫu chuyến đi; mở Trò chuyện với AI khi backend có phần trò chuyện.

- Thanh đáy chỉ có ở bốn màn cấp đầu: SCR-APP-51, 52, 11, 42.
- Màn con có nút quay lại, không có thanh đáy. Nút chính nằm cố định ở chân màn.
- Nút Back của điện thoại: đóng tấm trượt, rồi về màn trước, rồi về Trang chủ, rồi thoát app.
- Mở app: Splash, rồi Trang chủ nếu còn phiên. Lần đầu: ba màn Hướng dẫn, Đăng nhập, rồi Đăng ký và Xác minh email. Vào bằng Google lần đầu thì qua màn Điều khoản, cuộn tới cuối để đồng ý.
- Mỗi khung trong mockup có mã riêng: khung chính là mã màn (SCR-APP-51), các khung sau thêm chữ b, c, d (SCR-APP-51b). Mã đã đặt không dùng lại. Bảng mã nằm ở trang của từng màn.
- Cột Backend: "Chưa có" là màn thiết kế trước, chưa dựng được.

| Mã | Màn | Loại | Mốc | Backend |
|---|---|---|---|---|
| SCR-APP-01 | [Splash](pages/scr-app-01-splash.md) | Màn | M1 | Có |
| SCR-APP-02 | [Hướng dẫn 1](pages/scr-app-02-huong-dan-1.md) | Màn | M1 | Không cần |
| SCR-APP-03 | [Hướng dẫn 2](pages/scr-app-03-huong-dan-2.md) | Màn | M1 | Không cần |
| SCR-APP-04 | [Hướng dẫn 3](pages/scr-app-04-huong-dan-3.md) | Màn | M1 | Không cần |
| SCR-APP-05 | [Đăng nhập](pages/scr-app-05-dang-nhap.md) | Màn | M1 | Có |
| SCR-APP-53 | [Đăng ký](pages/scr-app-53-dang-ky.md) | Màn | M1 | Có |
| SCR-APP-54 | [Quên mật khẩu](pages/scr-app-54-quen-mat-khau.md) | Màn | M1 | Có |
| SCR-APP-55 | [Xác minh email](pages/scr-app-55-xac-minh-email.md) | Màn | M1 | Có |
| SCR-APP-09 | [Điều khoản và chính sách](pages/scr-app-09-dieu-khoan-va-chinh-sach.md) | Màn | M1 | Có |
| SCR-APP-10 | [Điều khoản khi vào bằng Google](pages/scr-app-10-dieu-khoan-google.md) | Màn | M1 | Có |
| SCR-APP-51 | [Trang chủ](pages/scr-app-51-trang-chu.md) | Màn | M1 | Có |
| SCR-APP-52 | [Khám phá](pages/scr-app-52-kham-pha.md) | Màn | M1 | Có |
| SCR-APP-11 | [Hành trình (Danh sách chuyến đi)](pages/scr-app-11-hanh-trinh.md) | Màn | M1 | Có |
| SCR-APP-12 | [Biểu mẫu chuyến đi](pages/scr-app-12-bieu-mau-chuyen-di.md) | Màn | M1 | Có |
| SCR-APP-13 | [Thứ tự điểm đến](pages/scr-app-13-thu-tu-diem-den.md) | Tấm trượt | M3 | Có |
| SCR-APP-14 | [Nơi ở đã đặt](pages/scr-app-14-noi-o-da-dat.md) | Tấm trượt | M1 | Chưa có |
| SCR-APP-15 | [Trò chuyện với AI](pages/scr-app-15-tro-chuyen-voi-ai.md) | Màn | M3 | Chưa có |
| SCR-APP-16 | [Chờ tạo lịch trình](pages/scr-app-16-cho-tao-lich-trinh.md) | Màn | M1 | Có |
| SCR-APP-17 | [Lỗi tạo lịch trình](pages/scr-app-17-loi-tao-lich-trinh.md) | Màn | M1 | Có |
| SCR-APP-18 | [Giới hạn tạo lịch trình](pages/scr-app-18-gioi-han-tao-lich-trinh.md) | Hộp thoại hoặc tấm ngắn | M1 | Chưa có |
| SCR-APP-19 | [So sánh phương án](pages/scr-app-19-so-sanh-phuong-an.md) | Màn | M1 | Có |
| SCR-APP-20 | [Lịch trình](pages/scr-app-20-lich-trinh.md) | Màn | M1 | Có |
| SCR-APP-21 | [Bản đồ](pages/scr-app-21-ban-do.md) | Tab | M1 | Có |
| SCR-APP-22 | [Chi phí](pages/scr-app-22-chi-phi.md) | Tab | M1 | Có |
| SCR-APP-23 | [Chi tiêu](pages/scr-app-23-chi-tieu.md) | Tab | M3 | Chưa có |
| SCR-APP-24 | [Chi tiết hoạt động](pages/scr-app-24-chi-tiet-hoat-dong.md) | Tấm trượt | M1 | Có |
| SCR-APP-25 | [Sửa hoạt động](pages/scr-app-25-sua-hoat-dong.md) | Hộp thoại hoặc tấm ngắn | M1 | Có |
| SCR-APP-26 | [Chọn địa điểm](pages/scr-app-26-chon-dia-diem.md) | Tấm trượt | M1 | Có |
| SCR-APP-27 | [Chặng di chuyển](pages/scr-app-27-chang-di-chuyen.md) | Tấm trượt | M1 | Có |
| SCR-APP-28 | [Đổi thông tin chuyến](pages/scr-app-28-doi-thong-tin-chuyen.md) | Màn | M1 | Có |
| SCR-APP-29 | [Tối ưu lịch trình](pages/scr-app-29-toi-uu-lich-trinh.md) | Tấm trượt | M2 | Chưa có |
| SCR-APP-30 | [Báo cáo nội dung](pages/scr-app-30-bao-cao-noi-dung.md) | Hộp thoại hoặc tấm ngắn | M2 | Có |
| SCR-APP-31 | [Hoạt động thay thế](pages/scr-app-31-hoat-dong-thay-the.md) | Tấm trượt | M3 | Chưa có |
| SCR-APP-32 | [Thay địa điểm](pages/scr-app-32-thay-dia-diem.md) | Tấm trượt | M3 | Chưa có |
| SCR-APP-33 | [Gợi ý gần đây](pages/scr-app-33-goi-y-gan-day.md) | Màn | M3 | Chưa có |
| SCR-APP-34 | [Thành viên chuyến đi](pages/scr-app-34-thanh-vien-chuyen-di.md) | Tấm trượt | M3 | Chưa có |
| SCR-APP-35 | [Chia chi phí](pages/scr-app-35-chia-chi-phi.md) | Tấm trượt | M3 | Chưa có |
| SCR-APP-36 | [Địa điểm đã lưu](pages/scr-app-36-dia-diem-da-luu.md) | Màn | M3 | Chưa có |
| SCR-APP-37 | [Cộng đồng](pages/scr-app-37-cong-dong.md) | Màn | M3 | Chưa có |
| SCR-APP-38 | [Bài đăng](pages/scr-app-38-bai-dang.md) | Màn | M3 | Chưa có |
| SCR-APP-39 | [Đăng chuyến đi](pages/scr-app-39-dang-chuyen-di.md) | Màn | M3 | Chưa có |
| SCR-APP-40 | [Điều khoản đăng bài](pages/scr-app-40-dieu-khoan-dang-bai.md) | Hộp thoại hoặc tấm ngắn | M3 | Chưa có |
| SCR-APP-41 | [Báo cáo bài đăng](pages/scr-app-41-bao-cao-bai-dang.md) | Hộp thoại hoặc tấm ngắn | M3 | Chưa có |
| SCR-APP-42 | [Tài khoản](pages/scr-app-42-cai-dat.md) | Màn | M1 | Có |
| SCR-APP-43 | [Thông tin ứng dụng](pages/scr-app-43-thong-tin-ung-dung.md) | Màn | M1 | Không cần |
| SCR-APP-45 | [Liên kết tài khoản](pages/scr-app-45-lien-ket-tai-khoan.md) | Màn | M2 | Có |
| SCR-APP-46 | [Quyền riêng tư](pages/scr-app-46-quyen-rieng-tu.md) | Màn | M2 | Có |
| SCR-APP-47 | [Xoá tài khoản](pages/scr-app-47-xoa-tai-khoan.md) | Hộp thoại hoặc tấm ngắn | M2 | Có |
| SCR-APP-48 | [Lỗi chung](pages/scr-app-48-loi-chung.md) | Màn | M1 | Không cần |
| SCR-APP-49 | [Lời mời chuyến đi](pages/scr-app-49-loi-moi-chuyen-di.md) | Màn | M3 | Chưa có |
| SCR-APP-50 | [Khoản chi](pages/scr-app-50-khoan-chi.md) | Hộp thoại hoặc tấm ngắn | M3 | Chưa có |
| SCR-APP-56 | [Một nơi vừa ghé](pages/scr-app-56-mot-noi-vua-ghe.md) | Màn | M3 | Chưa có |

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

Bảy màu ngày dùng cho ngày 1 đến 7, ngày 8 đến 14 lặp lại từ đầu; ghim và đường luôn kèm số ngày nên không lẫn.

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
- Ảnh điểm đến đóng gói sẵn trong app, trước hết cho các nơi gợi ý. Nơi chưa có ảnh: nền xanh và nhân vật, không mượn ảnh nơi khác. Ảnh thật, có tác giả và giấy phép, không dùng ảnh do AI tạo.
- Từng địa điểm chưa có ảnh từ backend: hiện khung theo loại (tham quan, ăn uống, nơi ở), không mượn ảnh nơi khác.
- Nhân vật là ghim bản đồ đội nón lá, năm tâm trạng: chào, đang nghĩ, xong việc, có lỗi, mất mạng.

## 4. Component

Màn không tự chế component. Cần thêm thì thêm vào design system trước.

| Tên | Nhóm | Mốc | Quy tắc chính | Màn app dùng |
|---|---|---|---|---|
| `Button` | Hành động | M1 | Mỗi màn một nút chính. Nút đỏ chỉ dùng cho việc xoá. | 02, 03, 04, 05, 53, 54, 55, 10, 51, 12, 13, 14, 15, 16, 17, 18, 19, 23, 24, 25, 27, 28, 30, 31, 32, 34, 37, 39, 40, 41, 42, 45, 46, 47, 48, 49, 50, 56 |
| `IconButton` | Hành động | M1 | Trên ảnh luôn có nền trắng. | 24 |
| `TextField` | Nhập liệu | M1 | Thường, đang nhập, lỗi, khoá. Lỗi nằm ngay dưới trường, kèm icon. | 05, 53, 54, 14, 25, 30, 38, 39, 41, 42, 50, 56 |
| `MoneyField` | Nhập liệu | M1 | Tự chèn dấu chấm khi gõ. | 12, 14, 28, 42, 50 |
| `OtpField` | Nhập liệu | M1 | Chỉ dùng cho trang web xoá tài khoản. App đăng nhập bằng email, không có OTP. | web, quản trị |
| `DateRangePicker` | Nhập liệu | M1 | Chọn ngày đi xong, lịch chuyển sang ngày về. Trong app, lịch mở từ dưới lên. Ngày đã qua không chọn được; đi về trong ngày thì bấm cùng một ngày hai lần. Tối đa 14 ngày. | 12, 15, 28 |
| `TimeField` | Nhập liệu | M1 | Bấm mở bảng chọn giờ của Material. | 12, 25 |
| `NumberStepper` | Nhập liệu | M1 | Từ 1 đến 20. Không điền sẵn khi tạo chuyến mới; để trống thì chi phí ghi "Tạm tính 1 người". | 12, 28 |
| `ChipGroup` | Nhập liệu | M1 | Đang chọn có cả viền đậm và dấu tích. | 52, 12, 13, 15, 26, 30, 33, 36, 37, 42, 50 |
| `DestinationCard` | Nhập liệu | M1 | Điểm đến bất kỳ ở Việt Nam. Nơi chưa có ảnh thì nền xanh và nhân vật. Biểu mẫu cho chọn 1 đến 5 nơi, thẻ đã chọn có số thứ tự. | 52, 12 |
| `Checkbox` | Nhập liệu | M1 | Trong app, ô đồng ý không bao giờ tích sẵn. | 53, 10, 41 |
| `Switch` | Nhập liệu | M3 | Mặc định tắt. Bật lần đầu mới xin quyền. | 25, 42 |
| `SearchField` | Nhập liệu | M1 | Dùng ở Tìm nơi đến, Chọn địa điểm và trang quản trị. | 52, 12, 14, 26, 28, 56 |
| `RatingInput` | Nhập liệu | M3 | Chỉ mình người dùng thấy. Chờ backend. | 24, 38, 56 |
| `AppBar` | Điều hướng | M1 | Thanh hoà vào nền, khi cuộn mới có nền trắng và tên màn. Màu xanh để dành cho nút bấm. Ảnh là ảnh điểm đến có sẵn trong app. | 53, 54, 55, 09, 10, 15, 19, 20, 36, 37, 38, 39, 40, 43, 45, 46, 56 |
| `BottomNav` | Điều hướng | M1 | Năm mục từ M1, AI ở giữa. Nền xanh nhạt trượt theo mục đang chọn. Khe quanh nút AI đều 7. Nút AI mở biểu mẫu chuyến đi; mở phần trò chuyện khi backend có. | 51, 52, 11, 42 |
| `DayTabs` | Điều hướng | M1 | Trượt ngang khi chuyến dài hơn màn. | 20, 21, 38 |
| `Tabs` | Điều hướng | M1 | M3 thêm tab Chi tiêu. | 09, 11, 20, 21, 22, 23, 37 |
| `ListRow` | Điều hướng | M1 | Mở ra ngoài app thì có icon mũi tên ra. | 11, 12, 13, 17, 21, 22, 24, 27, 28, 34, 35, 42, 43, 45, 46 |
| `Banner` | Phản hồi | M1 | Cảnh báo không chặn người dùng. | 05, 53, 54, 55, 12, 15, 19, 20, 22, 23, 25, 32, 42 |
| `Snackbar` | Phản hồi | M1 | Nằm trên thanh điều hướng. | 05, 53, 55, 52, 11, 20, 25, 28, 30, 31, 32, 34, 36, 37, 38, 39, 41, 42, 49, 50, 56 |
| `Dialog` | Phản hồi | M1 | Nút nói đúng việc sẽ xảy ra. | 11, 18, 20, 34, 38, 39, 42, 47, 50, 56 |
| `BottomSheet` | Phản hồi | M1 | Cho panel và việc sửa nhanh. | 52, 11, 12, 13, 14, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41, 42, 50 |
| `StateView` | Phản hồi | M1 | Màn nào lấy dữ liệu từ máy chủ cũng có đủ bốn trạng thái. | 09, 51, 52, 11, 17, 20, 21, 22, 23, 26, 33, 35, 36, 37, 38, 39, 48, 49, 56 |
| `TripCard` | Chuyến đi | M1 | Tên chuyến là các điểm đến theo thứ tự, ảnh là ảnh điểm đến. Thẻ lớn cho chuyến gần nhất, dòng nhỏ cho bản nháp và chuyến đã qua. | 51, 11, 39 |
| `PlaceTile` | Chuyến đi | M1 | Khung theo loại địa điểm và tên. Backend chưa có ảnh địa điểm, không mượn ảnh nơi khác. Chưa có điểm đánh giá thì ẩn. | 36 |
| `Avatar` | Điều hướng | M1 | Hình vẽ mặc định cho mọi tài khoản vì backend chưa có ảnh đại diện và tên. Chữ cái đầu tên chỉ dùng trong danh sách nhóm, chờ backend. | 51, 34, 35, 37, 38, 42, 49 |
| `TripStatus` | Chuyến đi | M1 | Bốn trạng thái của chuyến, thêm hai trạng thái của lần tạo. | 11 |
| `ActivityRow` | Chuyến đi | M1 | Nét liền vì đây là lịch đã chọn. Cảnh báo nằm ngay trong dòng. Thứ tự theo giờ bắt đầu. | 04, 51, 20, 21, 38 |
| `LegRow` | Chuyến đi | M1 | Số tính gần đúng thì gắn "ước tính". Thiếu thời gian thì ghi "chưa xác định". Không có tuyến thì không vẽ đường trên bản đồ. Chỉ xem, không đổi được phương tiện từng chặng. | 51, 20, 27 |
| `PlaceRow` | Chuyến đi | M1 | Icon theo loại địa điểm. Thiếu giá thì ghi "chưa xác định". | 52, 14, 20, 26, 31, 32, 33, 56 |
| `PlaceDetail` | Chuyến đi | M1 | Luôn ghi nguồn và ngày cập nhật. 0 đ chỉ khi nguồn xác nhận miễn phí. Ảnh, mô tả, địa chỉ chờ backend. | 24 |
| `CostSummary` | Chuyến đi | M1 | Sáu nhóm: di chuyển, nơi ở, ăn uống, vé tham quan, gửi xe, dự phòng. Nhóm thiếu giá ghi "chưa đủ" hoặc "chưa xác định" và có trong khối "Chưa gồm". | 19, 22, 23 |
| `MapView` | Chuyến đi | M1 | Ghim đánh số, màu theo ngày, từ ngày 8 màu lặp lại. Chặng không có tuyến thì không vẽ đường. | 52, 14, 21, 33 |
| `WeatherDay` | Chuyến đi | M3 | App chỉ gợi ý, không tự đổi lịch. Chờ backend. | 20, 31 |
| `ExpenseRow` | Chuyến đi | M3 | Vượt ngân sách thì thanh đổi màu kèm dòng cảnh báo. | 23, 35 |
| `Members` | Chuyến đi | M3 | Thành viên là tài khoản đã tham gia chuyến. | 11, 20, 34, 49, 50 |
| `PostCard` | Chuyến đi | M3 | Bài của người dùng không mang dấu AI. | 37 |
| `AskBar` | AI | M1 | Chưa màn nào dùng: Trang chủ dùng thanh Trợ lý AI màu xanh. Giữ lại cho phần trò chuyện với AI khi backend có. | chưa dùng |
| `AiMark` | AI | M1 | Chỉ gắn cho đề xuất đang chờ bạn quyết. | 03, 15, 19, 20, 29, 31 |
| `Mascot` | AI | M1 | Chỉ lặp khi đang chờ AI, còn lại chạy một lần rồi đứng yên. | 01, 02, 54, 55, 10, 51, 15, 16, 17, 18, 28, 48, 49 |
| `PlanCard` | AI | M1 | Một đến ba thẻ theo thứ hạng trả về. Nét đứt là đề xuất, nét liền là đã chọn. Mỗi thẻ có ba nơi tham quan đầu tiên, tổng tiền, nơi ở và nhãn thiếu dữ liệu. Không có tên mức, không có lý do. | 03, 19 |
| `PlanOverBudget` | AI | M1 | Khi vượt ngân sách hoặc chỉ có phương án thay thế. Vẫn chọn được. | 19 |
| `GeneratingProgress` | AI | M1 | Nhân vật nhún nhảy đi dọc tuyến đường. Máy tắt hiệu ứng thì đứng yên. | 16, 29 |
| `DecisionBar` | AI | M1 | Hai nút ngang cỡ: giữ lịch cũ là lựa chọn bình thường. | 20, 29 |
| `OptimizeOptions` | AI | M2 | Hai hướng tối ưu theo FL2-44. Chờ backend. | 29 |
| `ReportContent` | AI | M2 | Một ô chữ không bắt buộc. Ba gợi ý bấm để điền vào ô. Báo theo từng phương án. | 30, 41 |
| `ChatMessage` | AI | M3 | AI hỏi lại khi thiếu thông tin, không tự đoán. Chờ backend. | 15 |
| `Composer` | AI | M3 | Ô nhập giãn theo nội dung, tối đa bốn dòng. | 15 |
| `AdminTable` | Quản trị | M1 | Dày hơn app: chữ 14, nút cao 36. Chỉ chạy trên máy tính. | web, quản trị |

## 5. Mẫu tương tác

| Việc | Cách làm |
|---|---|
| Biểu mẫu thiếu ô | Nút chính mờ nhưng vẫn bấm được. Bấm thì cuộn tới ô thiếu đầu tiên và hiện lỗi dưới từng ô |
| Chọn ngày | Một lịch cho cả ngày đi và ngày về. **Tối đa 14 ngày**, tính cả ngày đi và ngày về; ngày xa hơn bị khoá kèm dòng "Chuyến đi tối đa 14 ngày." |
| Sửa lịch | Lưu ngay, hiện "Đang lưu…" rồi "Đã lưu". Lưu lỗi thì trả về như cũ và có "Thử lại" |
| Xoá một hoạt động, một khoản chi | Xoá ngay, snackbar "Hoàn tác" trong 6 giây |
| Xoá chuyến, xoá tài khoản, rời chuyến | Hộp thoại, nút nói đúng việc sẽ xảy ra. Nút an toàn luôn có |
| So lịch cũ và mới | Hai nút ngang cỡ: giữ lịch cũ là lựa chọn bình thường |
| Lượt tạo AI | Mỗi chuyến một lượt chạy. Không hiện số lượt còn lại. Bị giới hạn tần suất thì mở Giới hạn tạo lịch trình |
| Sửa từ hai máy | Không ghi đè. Báo "vừa được sửa ở thiết bị khác" và có nút Tải lại |
| Đổi thứ tự trong ngày | Đổi giờ. Thứ tự luôn theo giờ bắt đầu |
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
| ước tính | Mọi số tiền; thời gian và quãng đường có `isEstimate` |
| chưa xác định | Giá trị `null` hoặc `status` là `unknown` |
| Chưa gồm: {nhóm} | Nhóm chi phí thiếu giá (`notIncluded`) |
| Chưa gồm chi phí di chuyển liên tỉnh | `excludesIntercityTransport` |
| Ước tính chưa đủ | `isIncomplete` |
| Tạm tính 1 người | Chưa nhập số người |
| Gợi ý chưa xếp giờ | Nơi chưa có thời lượng hoặc chưa có khung giờ trống |
| không có dữ liệu | Đoạn đường không có tuyến để vẽ |
| Cố định | Hoạt động được giữ khi tạo lại |
| chưa rõ giờ mở cửa, kiểm trước khi đi | Không có giờ mở cửa từ nguồn |
| AI đề xuất | Nội dung AI đang chờ người dùng quyết |
| Bạn đã chọn | Phương án đã chọn |
| Nháp · Đã có lịch · Đang đi · Đã qua | Bốn trạng thái của chuyến |
| Vượt ngân sách {X} đ | Tổng chi phí lớn hơn ngân sách |
| Không còn trong dữ liệu | Địa điểm đã bị gỡ (khi backend có) |

## 8. Câu chữ và định dạng

- Xưng "bạn", câu ngắn, nói đúng việc sẽ xảy ra. Nút là động từ: "Tạo lịch trình", không phải "Gửi".
- Ngày: `T6, 18/12/2026`. Khoảng ngày: `T6, 18/12/2026 đến CN, 20/12/2026`. Giờ: `08:00`, theo giờ tại điểm đến.
- Tiền: `3.900.000 đ`, không làm tròn lại. 0 đ chỉ khi nguồn xác nhận miễn phí.
- Quãng đường: `2,1 km`. Thời gian: `9 phút`, `1 giờ 35`.
- Câu lỗi lấy từ `messageVi` của backend khi có; không tự viết lại.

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
| DQ-30 | Trang chủ, thành viên, bài đăng cần tên người, backend chưa có tên hiển thị | 51, 34, 35, 37, 38, 49 | Vẽ có tên, chờ backend |
| DQ-21 | Mức cảnh báo sắp hết ngân sách | 23 | 80% |
| DQ-22 | Bán kính gợi ý gần đây | 33 | 2 km |
| DQ-24 | Phần không đăng lên Cộng đồng | 39 | Email, ngân sách, thành viên, chi tiêu |
| DQ-25 | Lời mời khi chuyến đã đủ người | 49 | Không cho tham gia, nhờ chủ chuyến tăng số người |
| DQ-26 | Màn báo app quá cũ | 48 | Có |
| DQ-27 | Lý do báo cáo bài đăng | 41 | Năm lý do |
| DQ-29 | Ghi công ảnh điểm đến, đều từ Wikimedia Commons, phần lớn là CC BY hoặc CC BY-SA | 12, 43, 51, 52 | Ghi tác giả và giấy phép ở Thông tin ứng dụng |
| DQ-31 | Nút chuông ở Trang chủ mở màn nào và có từ giai đoạn nào | 51 | Thêm màn Thông báo, gồm lịch trình tạo xong và nhắc trước giờ đi; cần phiếu CR và backend |
| DQ-32 | Trợ lý AI tư vấn lên lịch và hỏi đáp địa điểm: BRD mới có chatbot sửa lịch trình | 51, 15 | Thêm vào phạm vi bằng phiếu CR; backend làm phần trò chuyện. Trong lúc chờ, mở Biểu mẫu chuyến đi |
| DQ-33 | Banner chiến dịch marketing ở Trang chủ: nội dung từ máy chủ, cần màn quản trị để đăng và đặt ngày; chưa có trong BRD và backend | 51 | Vẽ bằng tấm mẫu; cần phiếu CR và backend. Chưa có thì chỉ dùng ba tấm đặt sẵn cho người mới |
| DQ-34 | Mở lại Trò chuyện với AI thì thấy cuộc cũ hay bắt đầu mới; lưu bao lâu, xoá ở đâu | 15 | Bắt đầu mới mỗi lần, không lưu lịch sử trò chuyện; chuyến đã tạo vẫn ở Hành trình |
| DQ-35 | Địa điểm ở Khám phá xếp theo gì khi chưa nơi nào có đánh giá | 52, 26 | Backend xếp nơi có đủ giờ, giá, thời lượng lên trước; có đánh giá thì xếp theo đánh giá |

## 12. Chỗ BRD và backend khác nhau

Trang màn theo cột Backend. BRD v1.3 cần sửa theo qua phiếu CR, hoặc backend bổ sung sau.

| BRD v1.3 | Backend | Màn |
|---|---|---|
| Đăng nhập số điện thoại và OTP (FR-ATP2-01, 04, 07) | Email và mật khẩu, Google | 05, 53, 54, 55; rút 06, 07 |
| Tự liên kết hai tài khoản (FR-ATP2-77) | Google cùng email đã xác minh thì vào chung tài khoản | 45 |
| Ba ô đồng ý, có ô giữ chuyến ẩn danh (FR-ATP2-08, 85) | Một ô đồng ý; xoá tài khoản là xoá hết | 10, 46, 47, 53 |
| Bản sao lưu mất sau 7 ngày | Tối đa 30 ngày | 47 |
| Điểm đến: Vũng Tàu, Hà Tiên, Nha Trang, TP.HCM, Đà Nẵng, Huế; M1 chỉ mở Vũng Tàu | Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu, mở cả sáu. Design theo quyết định ngày 12/12/2026: nơi bất kỳ ở Việt Nam, chờ CR-006 | 12, 51, 52 |
| Một điểm đến ở M1, tối đa 3 ở M3 (FR-ATP2-13, 92) | 1 đến 5 điểm đến, không nhiều hơn số ngày | 12, 13 |
| Sang chốt 7 ngày trước đó cùng ngày 12/12/2026 | Tối đa 14 ngày | 12 |
| Số người bắt buộc (FR-ATP2-11) | Không bắt buộc, để trống thì tạm tính 1 người | 12, 22 |
| Sáu nhóm sở thích | Tám nhóm | 12, 42 |
| Nơi ở đã đặt, khung giờ mỗi ngày, mật độ, thành phần nhóm, yêu cầu đặc biệt (FR-ATP2-15, 16, 18, 52) | Chưa nhận. Có giờ đi và giờ về | 12, 14 |
| Ba phương án Tiết kiệm, Vừa, Thoải mái, có dòng lý do (FR-ATP2-21, 28) | Tối đa ba phương án xếp theo thứ hạng, không có tên mức và lý do | 19 |
| Ba bữa cố định mỗi ngày (FR-ATP2-22, 71) | Tối đa ba quán gợi ý cho mỗi ngày | 20 |
| Đổi nơi ở (FR-ATP2-72) | Tối đa ba lựa chọn để xem, lựa chọn 1 dùng để tính tiền | 20, 22 |
| 10 lượt tạo mỗi ngày (FR-ATP2-27) | Chưa giới hạn | 18 |
| Ảnh, mô tả, địa chỉ của địa điểm (FR-ATP2-31, 60) | Chưa có trường | 24, 26, 52 |
| Ghi chú cho hoạt động (FR-ATP2-31, 35) | Chưa có trường | 20, 25, 26 |
| Đổi phương tiện từng chặng (FR-ATP2-44) | Một phương tiện mỗi chặng, chỉ xem | 27 |
| Chặng luôn có số (FR-ATP2-42, 45) | Thiếu thì "chưa xác định" | 20, 21, 27 |
| Ba nhóm chi phí, có tổng theo ngày (FR-ATP2-50) | Sáu nhóm, không có tổng theo ngày | 22 |
| Năm lý do báo cáo lịch trình (FR-ATP2-82) | Một ô lý do tự nhập, báo theo phương án | 30 |
| Tạo lại từng ngày (FR-ATP2-26) | Không có | 20 |
| Bản đồ MapLibre (FR-ATP2-40) | Backend trả toạ độ và tuyến, không phụ thuộc loại bản đồ. ADR-E05 đang chọn Mapbox | 21 |

Dữ liệu thật hiện chưa có điểm đánh giá nào và phần lớn địa điểm chưa có giá, nên "Ước tính chưa đủ" và "chưa xác định" là trạng thái thường gặp. Mockup phải vẽ cả hai.
