# SCR-APP-12 · Biểu mẫu chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-10, 11, 12, 13, 14, 17, 39, 70, 76, 92, 100 |
| Tính năng | FL2-06, 07, 24, 30, 42, 47, 63, 74 |
| Backend | Có. Tạo `POST /trip/trips`, sửa `PATCH /trip/trips/{id}`. Danh mục điểm đến toàn Việt Nam chưa có: backend mới có sáu nơi, chờ CR-006 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI, Trang chủ, Hành trình; từ Lịch trình khi đổi thông tin chuyến; từ Lỗi tạo lịch trình.
- Ra: Tạo lịch trình: Chờ tạo lịch trình. Sửa chuyến đã có lịch: Đổi thông tin chuyến. Từ 2 điểm đến: Thứ tự điểm đến.

## Bố cục
Từ trên xuống:
- Không có thanh trên và thanh điều hướng đáy. Nút quay lại tròn nằm trên ảnh đầu màn.
- Mở màn thì ba mục bắt buộc, số người và nút tạo nằm gọn trong một màn 360 × 780, chữ cỡ thường.
- **Ảnh đầu màn**: ảnh của nơi đã chọn, nhiều nơi thì chia đều theo chiều ngang. Tiêu đề "Chuyến này đi đâu?", đã chọn thì đổi thành tên các nơi theo thứ tự chọn. Nơi chưa có ảnh thì nền xanh và nhân vật, không mượn ảnh nơi khác.
- **Chọn nơi đến** (bắt buộc): ô "Tìm nơi bất kỳ ở Việt Nam" mở Tìm nơi đến; dưới ô là sáu ảnh tròn gợi ý, bấm là chọn. Nơi chọn từ ô tìm đứng đầu hàng. Nơi đã chọn có viền vàng và số thứ tự. Chọn 1 đến 5 nơi.
- **Tìm nơi đến**: mở toàn màn, có nút quay lại, ô nhập, hàng vùng (Gợi ý, Miền Bắc, Miền Trung, Tây Nguyên, Miền Nam), danh sách gồm ảnh, tên, tỉnh hoặc thành phố. Gõ thì ẩn hàng vùng. Tìm không phân biệt dấu và chữ hoa, tìm được theo tên tỉnh, theo tên tỉnh trước 01/7/2025 và tên quen gọi, vd "kien giang", "sai gon". Nút chân "Xong, {n} nơi".
- **Tấm vé**, nửa trên là **Ngày đi, Ngày về** (bắt buộc): bấm thì mở một lịch cho cả hai ngày. Tối đa 14 ngày tính cả ngày đi và ngày về. Phía trên có đường chấm, nhân vật đi thêm một chặng sau mỗi mục bắt buộc đã điền.
- **Tấm vé**, nửa dưới là **Ngân sách cả chuyến** (bắt buộc): một ô tiền. Dòng phụ "Tính cho cả chuyến, mọi người cộng lại"; đủ ngày, người, tiền thì đổi thành "Khoảng {X} đ mỗi người mỗi ngày".
- **Mấy người** (không bắt buộc): nút trừ, số, nút cộng, từ 1 đến 20. Chưa chọn thì hiện gạch ngang và "Không bắt buộc", không điền sẵn số 1.
- **Thêm lựa chọn**: một dòng, câu phụ "Sở thích, giờ đi, giờ về, phương tiện", đã chọn thì câu phụ ghi những gì đã chọn. Bấm thì mở tấm trượt "Bạn thích kiểu đi nào?" có nút "Xong": sở thích 8 nhóm (Ẩm thực, Thiên nhiên, Biển, Văn hoá, lịch sử, Mua sắm, Vui chơi, Chụp ảnh, Nghỉ dưỡng); giờ đi ngày đầu; giờ về ngày cuối; đi lại ở nơi đến (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô cá nhân); đi giữa các nơi (Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân), chỉ hiện khi có từ 2 điểm đến.
- Đầu tấm trượt có câu "Mọi mục ở đây không bắt buộc. Bỏ trống thì dùng sở thích đã lưu."
- Chân màn cố định: nút chính "Tạo lịch trình", luôn bấm được.

## Component
`SearchField`, `DestinationCard`, `DateRangePicker`, `NumberStepper`, `MoneyField`, `ChipGroup`, `TimeField`, `ListRow`, `BottomSheet`, `Button`, `Banner`, `Dialog`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu ô bắt buộc | Bấm tạo thì chuyển tới ô thiếu đầu tiên. Chữ trong ô thiếu đổi sang màu lỗi: "Chọn ít nhất một nơi", "Chọn ngày", "Nhập số tiền" | Điền ô |
| Không tìm thấy nơi | "Không thấy “{từ khoá}”" và "Kiểm lại tên, hoặc gõ tên tỉnh, thành phố gần đó." | Sửa từ khoá |
| Đã đủ 5 nơi | Bấm nơi thứ sáu thì không chọn thêm, nút chân đổi thành "Tối đa 5 nơi, bỏ bớt để chọn nơi khác" | Bỏ bớt một nơi |
| Chưa chọn số người | Bấm tạo thì hiện hộp thoại "Đi mấy người?" có nút trừ, số, nút cộng. Bỏ qua thì chi phí ghi "tạm tính 1 người" | "Bỏ qua", hoặc chọn số rồi "Tạo lịch trình" |
| Quá 14 ngày | Lịch khoá các ngày sau ngày thứ 14 kể từ ngày đi, có dòng "Chuyến đi tối đa 14 ngày." | Chọn ngày khác |
| Nhiều nơi hơn số ngày | Trong tấm vé, dưới hai ngày: "{n} nơi cần ít nhất {n} ngày, đang có {m}" | Bớt nơi hoặc thêm ngày |
| Sai giá trị | Lỗi trả về hiện đúng tại ô đó, vd "Ngân sách phải lớn hơn 0.", "Ngày đi không được trước hôm nay." | Sửa ô |
| Đang lưu | Nút đổi thành "Đang gửi…", gửi một lần | Không có |
| Sửa ở máy khác | "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." | Tải lại |
| Mất mạng | Giữ nguyên dữ liệu đã nhập, dải "Không có kết nối mạng." | Thử lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách điểm đến | `GET /trip/destinations` | Không tải được thì lỗi hiện trong Tìm nơi đến, kèm "Thử lại" |
| Tỉnh, vùng, tên khác để tìm | Chưa có trường, đề xuất ở CR-006 | Chưa có thì chỉ hiện tên, ẩn hàng vùng, tìm theo tên |
| Ảnh điểm đến | Có sẵn trong app, theo `code` | Không có ảnh thì nền xanh và nhân vật |

## Tiêu chí hiển thị
- Người dùng mở biểu mẫu → không có ô nào điền sẵn, trừ điểm đến khi mở từ một điểm đến ở Trang chủ hoặc Khám phá.
- Người dùng gõ "phu quoc" → thấy "Phú Quốc, An Giang"; chọn rồi bấm "Xong" thì Phú Quốc đứng đầu hàng ảnh với số 1.
- Người dùng gõ "kien giang" → thấy Phú Quốc và Hà Tiên.
- Người dùng chọn ngày đi 18/12 → không chọn được ngày về sau 31/12.
- Người dùng chỉ điền ba mục bắt buộc → vẫn tạo được chuyến và lịch trình.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-12 | Khung chính |
| SCR-APP-12b | Đã điền đủ |
| SCR-APP-12c | Chọn ngày |
| SCR-APP-12d | Đi nhiều nơi |
| SCR-APP-12e | Thêm lựa chọn |
| SCR-APP-12f | Bấm tạo khi còn thiếu |
| SCR-APP-12g | Nhiều nơi hơn số ngày |
| SCR-APP-12h | Hỏi số người |
| SCR-APP-12i | Tìm nơi đến |
| SCR-APP-12j | Đang gõ tìm |
| SCR-APP-12k | Không tìm thấy |
| SCR-APP-12l | Nơi chưa có ảnh |

## Ghi chú
- Ghi nhận: Sang chốt ngày 12/12/2026, người dùng chọn được nơi bất kỳ ở Việt Nam, không chỉ sáu nơi. Thay AC-F10.6 và R-05 của PRD-GD1 qua CR-006. Trước khi CR-006 làm xong, danh sách chỉ hiện những nơi backend trả về.
- 14 ngày theo backend, thay cho 7 ngày chốt trước đó cùng ngày 12/12/2026. Chưa có ô nơi ở đã đặt, mật độ, thành phần nhóm, yêu cầu đặc biệt vì backend chưa nhận.
