# SCR-APP-37 · Cộng đồng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101 |
| Tính năng | FL2-75 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Khám phá.
- Ra: Bấm ảnh hoặc bình luận: Bài đăng. Chia sẻ, Cả chuyến đi: Đăng chuyến đi, qua Điều khoản đăng bài ở lần đầu. Chia sẻ, Một nơi vừa ghé: SCR-APP-56, cũng qua Điều khoản đăng bài ở lần đầu.

## Bố cục
Từ trên xuống:
- Nút quay lại và hai tab chữ lớn: "Dành cho bạn", "Bạn bè".
- Tab Dành cho bạn có nút điểm đến ("Mọi nơi" hoặc tên nơi, bấm mở bảng chọn) và hàng lọc loại bài: Tất cả, Lịch trình, Ăn uống, Tham quan.
- Tab Bạn bè có hàng ảnh đại diện những người đang theo dõi. Bấm một người thì chỉ còn bài của người đó.
- Bài check-in: người đăng, thời gian, ba ảnh ghép, tên nơi, điểm đến, số sao người đăng chấm, một câu cảm nhận.
- Bài lịch trình: một ảnh lớn, trên ảnh là tên bài, số ngày, tổng chi phí ước tính.
- Dưới mỗi bài: Thích và số lượt, Bình luận và số lượt, Gửi cho bạn bè, Lưu ở mép phải. Người chưa theo dõi có nút "Theo dõi" cạnh tên.
- Nút "Chia sẻ" cố định ở đáy, không che bài. Bấm mở bảng hai lựa chọn: "Một nơi vừa ghé", "Cả chuyến đi".

## Component
`AppBar`, `Tabs`, `ChipGroup`, `PostCard`, `Avatar`, `BottomSheet`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Không có bài khớp bộ lọc | Nhân vật, "Chưa có bài {loại} ở {điểm đến}", "Bạn từng tới đây? Chia sẻ cho người đi sau nhé." | Chia sẻ |
| Chưa theo dõi ai | "Theo dõi vài người nhé", ba người gợi ý | Theo dõi |
| Vừa lưu | Snackbar "Đã lưu {tên}" trong 6 giây | Hoàn tác |
| Bị khoá quyền đăng | Nút Chia sẻ ẩn, dải "Tài khoản của bạn không đăng bài được nữa." Vẫn xem bài | Không có |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Số sao bài check-in | Người đăng tự chấm | Không có |
| Lượt thích, bình luận | Đếm theo bài | 0 thì hiện 0 |

## Tiêu chí hiển thị
- Người dùng đã chặn một người → không thấy bài của người đó nữa.
- Người dùng bấm Thích rồi bấm lại → số lượt trở về như cũ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-37 | Khung chính |
| SCR-APP-37c | Nơi chưa có bài nào |
| SCR-APP-37d | Bị khoá đăng bài |
| SCR-APP-37e | Đang tải |
| SCR-APP-37f | Bạn bè |
| SCR-APP-37g | Chưa theo dõi ai |
| SCR-APP-37h | Chọn điểm đến |
| SCR-APP-37i | Bấm Chia sẻ |

## Ghi chú
- Bảng tin kiểu OnDetour do chủ dự án chốt ngày 13/12/2026. Check-in, theo dõi, thích, bình luận, gửi cho bạn bè chưa có trong FR-ATP2-101; cần CR trước khi viết task.
- Cách xếp "Nhiều sao" ở bản trước chưa có chỗ trong bản này. Xem lại trong cùng CR.
