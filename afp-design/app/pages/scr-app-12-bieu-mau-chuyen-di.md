# SCR-APP-12 · Biểu mẫu chuyến đi

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-10, 11, 12, 13, 14, 15, 16, 17, 18, 39, 63, 70, 76, 92, 100 |
| Tính năng | FL2-06, 07, 24, 30, 42, 47, 63, 74 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI, Trang chủ, Hành trình; từ Lịch trình khi đổi thông tin chuyến; từ Lỗi tạo lịch trình.
- Ra: Tạo lịch trình: Chờ tạo lịch trình. Hết lượt: Giới hạn tạo lịch trình. Sửa chuyến đã có lịch: Đổi thông tin chuyến. Nơi ở: Nơi ở đã đặt. M3: Thứ tự điểm đến.

## Bố cục
Từ trên xuống:
- Thanh trên "Chuyến đi mới", nút quay lại, không có thanh điều hướng đáy.
- **Đi đâu**: thẻ ảnh cuộn ngang, nơi đang mở đứng trước, nơi chưa mở ghi "Sắp mở" và khoá.
- **Ngày nào**: hai ô Ngày đi, Ngày về, mở cùng một lịch. Tối đa 7 ngày tính cả ngày đi và ngày về.
- **Mấy người**: năm nút 1, 2, 3, 4, 5+. Bấm 5+ thì hiện ô nhập số, tối đa 20.
- **Ngân sách cả chuyến**: một ô tiền. Bên dưới: "Khoảng {X} đ mỗi người mỗi ngày", chỉ hiện khi đủ ngày, người, tiền.
- **Thêm lựa chọn** (gấp lại, ghi "Không bắt buộc"): sở thích 6 nhóm, mật độ mỗi ngày 3 mức, giờ bắt đầu và kết thúc mỗi ngày (07:00 đến 21:00), nơi ở đã đặt, thành phần nhóm, điểm xuất phát, phương tiện đến, yêu cầu đặc biệt.
- Chân màn cố định: "Còn {n} trên 10 lần tạo hôm nay" và nút chính "Tạo lịch trình".
- M2: sở thích lưu sẵn trong Hồ sơ được chọn trước, ghi "Lấy từ hồ sơ của bạn". M3: chọn tối đa 3 điểm đến.

## Component
`AppBar`, `DestinationCard`, `DateRangePicker`, `NumberStepper`, `MoneyField`, `ChipGroup`, `TimeField`, `TextField`, `ListRow`, `Button`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu ô bắt buộc | Nút mờ nhưng vẫn bấm được: bấm thì cuộn tới ô thiếu đầu tiên. Lỗi dưới từng ô: "Chọn điểm đến.", "Chọn ngày đi và ngày về.", "Chọn số người.", "Nhập ngân sách cả chuyến." | Điền ô |
| Quá 7 ngày | Lịch khoá các ngày sau ngày thứ 7 kể từ ngày đi, có dòng "Một chuyến dài tối đa 7 ngày." | Chọn ngày khác |
| Đi hôm nay sau 21:00 | "Hôm nay đã muộn. Chọn ngày khác." | Chọn ngày khác |
| Dữ liệu hạn chế | Điểm đến có 50 đến 99 địa điểm: dải "Dữ liệu hạn chế. Lịch có thể ít lựa chọn." | Vẫn tạo được |
| Chuyến nhóm (M3) | Số người nhỏ hơn số thành viên: "Chuyến đang có {n} thành viên. Mời bớt người ra trước." | Không lưu |
| Mất mạng | Giữ nguyên dữ liệu đã nhập, dải "Không có kết nối mạng." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách điểm đến | Danh mục điểm đến | Không tải được thì hiện trạng thái lỗi ngay trong mục Đi đâu |
| Số lượt còn lại | Dữ liệu của app | Không có số thì ẩn dòng này, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng mở biểu mẫu ở M1 → không có ô nào điền sẵn.
- Người dùng chọn ngày đi 18/12 → không chọn được ngày về sau 24/12.
- Người dùng chỉ điền bốn mục bắt buộc → tạo được lịch trình.

## Ghi chú
- Bỏ cách nhập "số ngày" của FR-ATP2-11. Giới hạn 7 ngày do Sang chốt 12/12/2026, cần ghi vào BRD qua CR.
