# SCR-APP-12 · Biểu mẫu chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-10, 11, 12, 13, 14, 17, 39, 70, 76, 92, 100 |
| Tính năng | FL2-06, 07, 24, 30, 42, 47, 63, 74 |
| Backend | Có. Tạo `POST /trip/trips`, sửa `PATCH /trip/trips/{id}`. Danh mục điểm đến toàn Việt Nam chờ CR-006 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI, Trang chủ, Hành trình; từ Lịch trình khi đổi thông tin chuyến; từ Lỗi tạo lịch trình.
- Ra: Tạo lịch trình: Chờ tạo lịch trình. Sửa chuyến đã có lịch: Đổi thông tin chuyến. Từ 2 điểm đến: Thứ tự điểm đến.

## Bố cục
Từ trên xuống:
- Không có thanh trên và thanh điều hướng đáy. Bốn bước, mỗi bước một câu hỏi, mỗi bước nằm gọn trong một màn 360 × 780, chữ cỡ thường.
- **Đầu màn**, giống nhau ở bốn bước: ảnh của nơi đầu tiên có ảnh trong các nơi đã chọn, chưa có thì ảnh bãi biển; nút quay lại về bước trước; đường chấm bốn chặng, nhân vật đứng ở chặng hiện tại; câu hỏi của bước.
- **Bước 1, "Bạn muốn đi đâu?"** (bắt buộc): ô "Gõ tên nơi muốn đến" mở Tìm nơi đến; dưới ô là "Hoặc xem theo vùng" với bốn ô ảnh Miền Bắc, Miền Trung, Tây Nguyên, Miền Nam, bấm thì mở Tìm nơi đến đã lọc theo vùng. Không gợi ý sẵn tên thành phố nào. Đã chọn thì mỗi nơi là một thẻ có ảnh, tên, tỉnh hoặc thành phố và nút bỏ, dưới cùng là "Thêm nơi khác". Từ 1 đến 5 nơi. Từ M3, có 2 nơi trở lên thì thêm nút "Đổi thứ tự đi", mở Thứ tự điểm đến.
- **Tìm nơi đến**: mở toàn màn, có nút quay lại, ô nhập, hàng vùng (Tất cả, Miền Bắc, Miền Trung, Tây Nguyên, Miền Nam), danh sách theo thứ tự chữ cái gồm ảnh, tên, tỉnh hoặc thành phố. Gõ thì ẩn hàng vùng. Bấm một nơi là chọn và về ngay bước 1. Tìm không phân biệt dấu và chữ hoa, tìm được theo tên tỉnh, theo tên tỉnh trước 01/7/2025 và tên quen gọi, vd "kien giang", "sai gon".
- **Bước 2, "Bạn đi ngày nào?"** (bắt buộc): lịch mở sẵn trên màn, phía trên là hai ô Ngày đi, Ngày về. Bấm ngày đi rồi bấm ngày về. Tối đa 14 ngày tính cả ngày đi và ngày về.
- **Bước 3, "Mấy người, chi bao nhiêu?"**: thẻ Số người (không bắt buộc) có năm nút 1, 2, 3, 4, 5+; chọn 5+ thì hiện nút trừ, số, nút cộng, tới 20. Thẻ Ngân sách cả chuyến (bắt buộc) có ô tiền và bốn nút chọn nhanh 3 triệu, 5 triệu, 10 triệu, 20 triệu. Dòng phụ "Tiền cho cả chuyến, mọi người cộng lại"; đủ ngày, người, tiền thì đổi thành "Khoảng {X} đ mỗi người mỗi ngày".
- **Bước 4, "Bạn thích gì?"** (không bắt buộc): sở thích 8 nhóm (Ẩm thực, Thiên nhiên, Biển, Văn hoá, lịch sử, Mua sắm, Vui chơi, Chụp ảnh, Nghỉ dưỡng). Dưới là dòng "Giờ giấc và đi lại", dòng "Nơi ở đã đặt" mở Nơi ở đã đặt (chỉ hiện khi backend nhận), rồi thẻ xem lại gồm nơi đến, ngày, số người, ngân sách và "Sửa", bấm thì về bước 1.
- **Giờ giấc và đi lại**: tấm trượt có nút "Xong": giờ đi ngày đầu; giờ về ngày cuối; đi lại ở nơi đến (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô cá nhân); đi giữa các nơi (Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân), chỉ hiện khi có từ 2 điểm đến.
- Chân màn cố định: nút chính "Tiếp tục", ở bước 4 là "Tạo lịch trình". Luôn bấm được.

## Component
`SearchField`, `DestinationCard`, `DateRangePicker`, `NumberStepper`, `MoneyField`, `ChipGroup`, `TimeField`, `ListRow`, `BottomSheet`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu mục bắt buộc | Bấm "Tiếp tục" thì ở lại bước đó, nhân vật đổi nét mặt, câu nhắc màu lỗi: "Chọn một nơi để đi tiếp", "Chọn ngày đi và ngày về", "Chọn thêm ngày về", "Nhập hoặc chọn số tiền" | Điền mục đó |
| Không tìm thấy nơi | "Không thấy “{từ khoá}”" và "Kiểm lại tên, hoặc gõ tên tỉnh, thành phố gần đó." | Sửa từ khoá |
| Đã đủ 5 nơi | Ẩn "Thêm nơi khác", hiện "Một chuyến đi tối đa 5 nơi." | Bỏ bớt một nơi |
| Chưa chọn số người | Dưới năm nút: "Chưa chọn thì tạm tính 1 người." Vẫn đi tiếp được | Không có |
| Quá 14 ngày | Lịch khoá các ngày sau ngày thứ 14 kể từ ngày đi, có dòng "Chuyến đi tối đa 14 ngày." | Chọn ngày khác |
| Nhiều nơi hơn số ngày | Ở bước 2, trên hai ô ngày: "{n} nơi cần ít nhất {n} ngày, đang có {m}" | Thêm ngày, hoặc quay lại bớt nơi |
| Sai giá trị | App về đúng bước có lỗi, lỗi hiện tại ô đó, vd "Ngân sách phải lớn hơn 0.", "Ngày đi không được trước hôm nay." | Sửa ô |
| Đang lưu | Nút đổi thành "Đang gửi…", gửi một lần | Không có |
| Sửa ở máy khác | "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." | Tải lại |
| Mất mạng | Giữ nguyên dữ liệu đã nhập, dải "Không có kết nối mạng." | Thử lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách điểm đến | `GET /trip/destinations` | Không tải được thì lỗi hiện trong Tìm nơi đến, kèm "Thử lại" |
| Tỉnh, vùng, tên khác để tìm | Chưa có trường, đề xuất ở CR-006 | Chưa có thì chỉ hiện tên, ẩn hàng vùng, tìm theo tên |
| Ảnh điểm đến | Có sẵn trong app, theo `code` | Không có ảnh thì ô xanh nhạt và biểu tượng ghim, không mượn ảnh nơi khác |

## Tiêu chí hiển thị
- Người dùng mở biểu mẫu → không có ô nào điền sẵn, trừ điểm đến khi mở từ một điểm đến ở Trang chủ hoặc Khám phá.
- Người dùng gõ "phu quoc" → thấy "Phú Quốc, An Giang"; bấm vào thì về bước 1, có thẻ Phú Quốc.
- Người dùng gõ "kien giang" → thấy Phú Quốc và Hà Tiên.
- Người dùng chọn ngày đi 18/12 → không chọn được ngày về sau 31/12.
- Người dùng chỉ điền nơi đến, ngày, ngân sách → vẫn tạo được chuyến và lịch trình.
- Người dùng quay lại bước trước → mọi mục đã điền còn nguyên.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-12 | Khung chính |
| SCR-APP-12b | Bước 4, đã điền đủ |
| SCR-APP-12c | Bước 2, chọn ngày |
| SCR-APP-12d | Đi nhiều nơi |
| SCR-APP-12e | Giờ giấc và đi lại |
| SCR-APP-12f | Bấm tiếp khi chưa chọn nơi |
| SCR-APP-12g | Nhiều nơi hơn số ngày |
| SCR-APP-12i | Tìm nơi đến |
| SCR-APP-12j | Đang gõ tìm |
| SCR-APP-12k | Không tìm thấy |
| SCR-APP-12l | Nơi chưa có ảnh |
| SCR-APP-12m | Bước 3, số người và ngân sách |
| SCR-APP-12n | Đông hơn bốn người |
| SCR-APP-12o | Đã chọn ngày |
| SCR-APP-12p | Đã chọn một nơi |

## Ghi chú
- Ghi nhận: Sang chốt ngày 12/12/2026, người dùng chọn được nơi bất kỳ ở Việt Nam. Giao diện không giới hạn danh sách điểm đến. Thay AC-F10.6 và R-05 của PRD-GD1 qua CR-006.
- Ghi nhận: Sang chốt ngày 12/12/2026, "cần dễ dùng và thân thiện hơn bỏ mấy cái Hà nội đà nẵng đi". Một màn dài đổi thành bốn bước, bỏ hàng ảnh các thành phố, bỏ khung SCR-APP-12h Hỏi số người.
- 14 ngày theo backend, thay cho 7 ngày chốt trước đó cùng ngày 12/12/2026. Nơi ở đã đặt vẽ trước ở SCR-APP-14. Chưa có ô mật độ, thành phần nhóm, yêu cầu đặc biệt vì backend chưa nhận.
