# SCR-APP-12 · Biểu mẫu chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-10, 11, 12, 13, 14, 17, 39, 70, 76, 92, 100 |
| Tính năng | FL2-06, 07, 24, 30, 42, 47, 63, 74 |
| Backend | Có. Tạo `POST /trip/trips`, sửa `PATCH /trip/trips/{id}` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI, Trang chủ, Hành trình; từ Lịch trình khi đổi thông tin chuyến; từ Lỗi tạo lịch trình.
- Ra: Tạo lịch trình: Chờ tạo lịch trình. Sửa chuyến đã có lịch: Đổi thông tin chuyến. Từ 2 điểm đến: Thứ tự điểm đến.

## Bố cục
Từ trên xuống:
- Thanh trên "Chuyến đi mới", nút quay lại, không có thanh điều hướng đáy.
- Mở màn thì ba mục bắt buộc, số người và nút tạo nằm gọn trong một màn 360 × 780, chữ cỡ thường.
- **Đi đâu?** (bắt buộc): sáu thẻ ảnh xếp lưới ba cột: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu, thấy hết không phải cuộn. Bên phải tiêu đề là "Chọn 1 đến 5 nơi". Thẻ đã chọn có viền xanh và số thứ tự theo lượt bấm. Từ 2 nơi thì dưới lưới có dòng "Thứ tự: Đà Nẵng, Hội An" và nút chữ "Đổi thứ tự"; chưa có màn Thứ tự điểm đến thì ẩn nút này.
- **Ngày đi, Ngày về** (bắt buộc): hai ô, mở cùng một lịch. Tối đa 14 ngày tính cả ngày đi và ngày về.
- **Ngân sách cả chuyến** (bắt buộc): một ô tiền. Dòng phụ "Khoảng {X} đ mỗi người mỗi ngày", chỉ hiện khi đủ ngày, người, tiền.
- **Mấy người** (không bắt buộc): nút trừ, số, nút cộng, từ 1 đến 20. Chưa chọn thì ghi "Chưa chọn", không điền sẵn số 1.
- **Thêm lựa chọn**: một dòng, câu phụ "Sở thích, giờ đi, giờ về, phương tiện", đã chọn thì câu phụ ghi những gì đã chọn. Bấm thì mở tấm trượt có nút "Xong": sở thích 8 nhóm (Ẩm thực, Thiên nhiên, Biển, Văn hoá, lịch sử, Mua sắm, Vui chơi, Chụp ảnh, Nghỉ dưỡng); giờ đi ngày đầu; giờ về ngày cuối; phương tiện trong thành phố (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô cá nhân); phương tiện giữa các điểm đến (Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân), chỉ hiện khi có từ 2 điểm đến.
- Đầu tấm trượt có câu "Để trống thì dùng theo Sở thích du lịch của bạn."
- Chân màn cố định: nút chính "Tạo lịch trình".

## Component
`AppBar`, `DestinationCard`, `DateRangePicker`, `NumberStepper`, `MoneyField`, `ChipGroup`, `TimeField`, `ListRow`, `BottomSheet`, `Button`, `Banner`, `Dialog`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu ô bắt buộc | Nút mờ nhưng vẫn bấm được: bấm thì cuộn tới ô thiếu đầu tiên. Lỗi dưới từng ô: "Chọn từ 1 đến 5 điểm đến.", "Chọn ngày đi và ngày về.", "Nhập ngân sách cả chuyến." | Điền ô |
| Chưa chọn số người | Bấm tạo thì hiện hộp thoại "Đi mấy người?" có nút trừ, số, nút cộng. Bỏ qua thì chi phí ghi "tạm tính 1 người" | "Bỏ qua", hoặc chọn số rồi "Tạo lịch trình" |
| Quá 14 ngày | Lịch khoá các ngày sau ngày thứ 14 kể từ ngày đi, có dòng "Chuyến đi tối đa 14 ngày." | Chọn ngày khác |
| Nhiều nơi hơn số ngày | Dưới mục Đi đâu: "Số điểm đến không được nhiều hơn số ngày của chuyến đi." | Bớt nơi hoặc thêm ngày |
| Sai giá trị | Lỗi trả về hiện đúng tại ô đó, vd "Ngân sách phải lớn hơn 0.", "Ngày đi không được trước hôm nay." | Sửa ô |
| Đang lưu | Nút quay vòng, gửi một lần | Không có |
| Sửa ở máy khác | "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." | Tải lại |
| Mất mạng | Giữ nguyên dữ liệu đã nhập, dải "Không có kết nối mạng." | Thử lại |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách điểm đến | `GET /trip/destinations` | Không tải được thì hiện trạng thái lỗi ngay trong mục Đi đâu |
| Ảnh điểm đến | Có sẵn trong app, theo `code` | Mã lạ thì khung mặc định |

## Tiêu chí hiển thị
- Người dùng mở biểu mẫu → không có ô nào điền sẵn, trừ điểm đến khi mở từ một điểm đến ở Trang chủ hoặc Khám phá.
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

## Ghi chú
- 14 ngày theo backend, thay cho 7 ngày chốt trước đó cùng ngày 12/12/2026. Chưa có ô nơi ở đã đặt, mật độ, thành phần nhóm, yêu cầu đặc biệt vì backend chưa nhận.
