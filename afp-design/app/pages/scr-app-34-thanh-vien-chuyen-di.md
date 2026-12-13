# SCR-APP-34 · Thành viên chuyến đi

| | |
|---|---|
| Loại | Tấm trượt (panel) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-100 |
| Tính năng | FL2-74 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Hàng avatar ở Lịch trình.
- Ra: Mời: menu chia sẻ của điện thoại. Rời chuyến: Hành trình.

## Bố cục
Từ trên xuống:
- Tấm trượt "Đi cùng nhau", "{n} người trong chuyến này".
- Mỗi người một dòng: ảnh đại diện lớn (chưa có thì chữ cái đầu trên nền màu), tên, "Bạn", "Chủ chuyến". Chủ chuyến đứng đầu, sau đó theo lúc tham gia. Chủ chuyến thấy nút chữ đỏ "Mời ra" ở từng người.
- Nút chính "Mời bạn cùng đi", mở menu chia sẻ của điện thoại với câu soạn sẵn "Đi Vũng Tàu cùng mình nhé! T6, 18/12 đến CN, 20/12. Bấm vào đây để tham gia: {đường dẫn}". Nút chữ đỏ "Rời chuyến".

## Component
`BottomSheet`, `Members`, `Avatar`, `ListRow`, `Button`, `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Một mình | Nhân vật, "Rủ bạn bè đi cùng nhé?", "Mọi người cùng xem, cùng sửa lịch và ghi chi tiêu." Không có "Rời chuyến" | "Mời bạn cùng đi" |
| Rời chuyến | Hộp thoại "Rời chuyến đi này?" Chủ chuyến: "{tên} sẽ là chủ chuyến. Khoản chi bạn đã ghi vẫn giữ." Thành viên: "Khoản chi bạn đã ghi vẫn giữ. Muốn vào lại thì nhờ bạn bè mời." | "Rời chuyến", hoặc "Để sau" |
| Mời ra | Hộp thoại "Mời {tên} ra khỏi chuyến?", "Khoản chi đã ghi vẫn giữ. Người này không vào lại được bằng đường dẫn cũ." Xong thì snackbar "Đã mời {tên} ra khỏi chuyến" | "Mời ra", hoặc "Để sau" |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thành viên | Tên hiển thị và avatar | Tài khoản đã xoá thì ghi "Người dùng đã xoá" |

## Tiêu chí hiển thị
- Thành viên thường mở màn này → không thấy nút "Mời ra" và không xoá được chuyến.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-34 | Khung chính |
| SCR-APP-34b | Bạn là thành viên |
| SCR-APP-34c | Đi một mình |
| SCR-APP-34d | Gửi lời mời |
| SCR-APP-34e | Hỏi lại khi mời ra |
| SCR-APP-34f | Chủ chuyến muốn rời |

## Ghi chú
- Không hiện số điện thoại hay email của thành viên.
