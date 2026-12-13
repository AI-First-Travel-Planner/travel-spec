# SCR-APP-25 · Sửa hoạt động

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-30; FR-ATP2-35, 74; NFR-ATP2-13 |
| Tính năng | FL2-23, 45 |
| Backend | Có. Lưu `PUT /itinerary/trips/{id}/itinerary/activities`, cố định `PATCH` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút "Sửa" hoặc nhấn giữ hoạt động; "Thêm vào lịch"; một nơi trong "Gợi ý chưa xếp giờ".
- Ra: Lưu: Lịch trình. Đổi địa điểm: Chọn địa điểm.

## Bố cục
Từ trên xuống:
- Tấm trượt. Trên cùng: ảnh nhỏ, tên hoạt động, nút chữ "Đổi nơi khác", nút đóng.
- "Ngày nào?": các ngày của lịch trình, cùng kiểu hàng ngày ở Lịch trình.
- "Mấy giờ?": hai dòng Bắt đầu, Kết thúc, mỗi dòng có nút trừ, giờ chữ lớn, nút cộng, mỗi lần bấm đổi 15 phút. Đổi giờ bắt đầu thì giờ kết thúc dời theo, giữ nguyên thời lượng. Giờ kết thúc luôn sau giờ bắt đầu ít nhất 15 phút. Dòng dưới ghi "Ở đây 1 giờ 30 phút".
- Công tắc "Cố định hoạt động này", dòng phụ "Tạo lại lịch vẫn giữ nguyên".
- Chân tấm cố định: nút chính "Lưu", nút chữ đỏ "Xoá khỏi lịch".
- Thêm địa điểm: nút chính là "Thêm vào lịch", không có "Đổi nơi khác", công tắc và nút xoá. Nơi chưa có thời lượng thì có thêm "Ở đây bao lâu?" với 30 phút, 1 giờ, 1 giờ 30 phút, 2 giờ, 3 giờ, và chỉ còn dòng Bắt đầu; chọn xong hiện "Kết thúc lúc 15:00".
- Lưu xong: về Lịch trình ở ngày vừa chọn, hoạt động xếp lại theo giờ, snackbar "Đã lưu" hoặc "Đã thêm vào lịch", các chặng ghi "Đang tính lại…" cho tới khi có kết quả.

## Component
`BottomSheet`, `TimeField`, `TextField`, `Switch`, `Banner`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa chọn thời lượng | Bấm "Thêm vào lịch" thì ở lại, "Chọn bạn muốn ở đây bao lâu." | Chọn |
| Ngoài giờ mở cửa | "Ngoài giờ mở cửa. Nơi này mở 07:30 đến 17:00. Vẫn lưu được." Ngày đóng cửa thì "Thứ Hai nơi này đóng cửa. Vẫn lưu được." | Không có |
| Trùng giờ | "Trùng giờ với Bạch Dinh (10:30 đến 11:30). Vẫn lưu được." Hoạt động kia dời hoặc xoá thì cảnh báo tự hết | Không có |
| Vừa xoá | Snackbar "Đã xoá {tên}" trong 6 giây | "Hoàn tác" |
| Xung đột | Hộp thoại như SCR-APP-20l. Không ghi đè | "Tải lại" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Cảnh báo, chặng, chi phí sau khi sửa | Tính lại sau khi lưu | Đang tính thì hiện "Đang tính lại…" |

## Tiêu chí hiển thị
- Người dùng xoá nhầm rồi bấm "Hoàn tác" → hoạt động trở lại đúng ngày và giờ cũ.
- Người dùng sửa một hoạt động đã cố định → vẫn sửa được.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-25 | Khung chính |
| SCR-APP-25b | Trùng giờ |
| SCR-APP-25c | Ngoài giờ mở cửa |
| SCR-APP-25d | Thêm nơi chưa rõ cần bao lâu |
| SCR-APP-25e | Vừa xoá |
| SCR-APP-25f | Vừa lưu, đang tính lại đường đi |

## Ghi chú
- Không có ô ghi chú vì backend không lưu ghi chú cho hoạt động.
