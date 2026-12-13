# SCR-APP-38 · Bài đăng

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-101, 103 |
| Tính năng | FL2-75, 77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng. Bấm ảnh mở đầu bài, bấm Bình luận mở thẳng ô viết, bấm Gửi mở bảng gửi.
- Ra: Địa điểm: Chi tiết hoạt động ở chế độ địa điểm. Báo cáo: Báo cáo bài đăng. Quay lại: Cộng đồng, đúng chỗ đang xem.

## Bố cục
Từ trên xuống:
- Ảnh lớn đầu màn, vuốt ngang khi có nhiều ảnh. Trên ảnh: quay lại, lưu, tuỳ chọn. Cuộn xuống thì ba nút nằm trên thanh trắng có tên bài.
- Bài check-in: tên nơi, số sao, điểm đến (bấm để mở chi tiết nơi), người đăng, câu cảm nhận, điểm từng mặt. Quán ăn chấm Món ăn, Giá cả, Không gian, Phục vụ. Nơi tham quan chấm Cảnh đẹp, Sạch sẽ, Dễ đi.
- Bài lịch trình: tên bài, sao trung bình, số ngày, tổng chi phí ước tính, người đăng, lịch theo ngày chỉ xem gồm giờ và tên nơi, ô chấm 1 đến 5 sao.
- Bình luận nằm cuối bài. Thanh đáy luôn thấy: ô "Viết bình luận", Thích, Gửi. Khi đang viết thì chỉ còn ô viết và nút đăng.
- Tuỳ chọn: Báo cáo bài, Chặn {tên}. Bài của mình: Gỡ bài.

## Component
`AppBar`, `DayTabs`, `ActivityRow`, `RatingInput`, `Avatar`, `TextField`, `BottomSheet`, `Dialog`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chặn | Hộp thoại "Chặn {tên}? Bạn sẽ không thấy bài của người này." | Chặn, về Cộng đồng, có Hoàn tác |
| Gỡ bài | Hộp thoại "Gỡ bài này? Bài và bình luận sẽ mất. Không lấy lại được." | Gỡ bài, hiện "Đã gỡ bài" |
| Gửi cho bạn bè | Danh sách người đang theo dõi, nút Gửi từng người đổi thành "Đã gửi" | Gửi qua ứng dụng khác |
| Chưa có bình luận | "Chưa có bình luận", "Hỏi hoặc khen một câu nhé." | Viết bình luận |
| Bài đã gỡ | "Bài này không còn nữa", "Người đăng đã gỡ, hoặc bài vi phạm quy định." | Về Cộng đồng |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Lịch trong bài | Bản chụp lúc đăng | Không có |
| Sao trung bình của bài lịch trình | Trung bình người xem chấm | Chưa ai chấm thì ghi "Chưa có đánh giá" |

## Tiêu chí hiển thị
- Người đăng xem bài của mình → không tự chấm sao được.
- Bình luận dài quá 300 chữ → ô viết không nhận thêm.
- Gửi bình luận đầu tiên khi chưa đồng ý điều khoản → mở Điều khoản đăng bài, đồng ý xong thì bình luận được gửi.
- Quay lại Cộng đồng → số lượt thích, bình luận và dấu lưu khớp với lúc vừa bấm.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-38 | Khung chính |
| SCR-APP-38b | Bài lịch trình |
| SCR-APP-38c | Đang viết bình luận |
| SCR-APP-38d | Tuỳ chọn |
| SCR-APP-38e | Hỏi lại trước khi chặn |
| SCR-APP-38f | Gửi cho bạn bè |
| SCR-APP-38g | Bài của mình |
| SCR-APP-38h | Hỏi lại trước khi gỡ |
| SCR-APP-38i | Bài không còn nữa |
| SCR-APP-38j | Đang tải |

## Ghi chú
- Bình luận, thích, gửi cho bạn bè và điểm từng mặt chưa có trong BRD; cần CR cùng SCR-APP-37.
- Bình luận cũng là nội dung người dùng đăng: cần báo cáo được từng bình luận, vẽ ở SCR-APP-41.
- Chưa có nút "Dùng lịch này": BRD không nêu. Muốn có thì thêm vào CR.
