# SCR-APP-56 · Một nơi vừa ghé

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | Chờ CR; FR-ATP2-101 |
| Tính năng | Chờ CR; FL2-75 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng, bấm Chia sẻ rồi chọn "Một nơi vừa ghé". Lần đầu đi qua Điều khoản đăng bài.
- Ra: Đăng xong: Bài đăng của mình. Quay lại ở bước 1: Cộng đồng.

## Bố cục
Từ trên xuống:
- Ba bước, mỗi bước một việc, góc phải ghi 1/3, 2/3, 3/3. Quay lại thì về bước trước, nội dung còn nguyên.
- Bước 1 "Bạn vừa ghé đâu?": ô tìm, dưới là "Trong chuyến đi của bạn" gồm các nơi trong chuyến đã đi hoặc đang đi. Mỗi nơi có ảnh, tên, điểm đến. Gõ không dấu vẫn tìm được.
- Bước 2, tiêu đề là tên nơi. Chưa có ảnh: hai nút "Chụp ảnh" và "Chọn ảnh có sẵn". Có ảnh: ảnh lớn có nút bỏ ảnh, hàng ảnh nhỏ, nút thêm ảnh, ô "Cảm nhận, không bắt buộc" tối đa 300 chữ, nút "Tiếp tục". Từ 1 đến 5 ảnh.
- Bước 3 "Bạn thấy sao?": ảnh và tên nơi, năm sao lớn, lời theo số sao: Không ưng, Tạm được, Ổn, Thích, Rất thích.
- Chấm chung xong mới hiện "Chấm thêm, không bắt buộc". Quán ăn: Món ăn, Giá cả, Không gian, Phục vụ. Nơi tham quan: Cảnh đẹp, Sạch sẽ, Dễ đi.
- Nút chính "Đăng bài" luôn thấy ở đáy bước 3.

## Component
`AppBar`, `SearchField`, `PlaceRow`, `RatingInput`, `TextField`, `Dialog`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |
| Chưa đi chuyến nào | "Bạn vừa ghé đâu?", "Gõ tên nơi đó vào ô tìm." | Gõ tìm |
| Không tìm thấy nơi | "Chưa thấy nơi này", "Thử gõ tên ngắn hơn nhé." | Gõ lại |
| Chưa có ảnh | "Thêm một tấm ảnh nhé", "Tối đa 5 ảnh." | Chụp ảnh hoặc chọn ảnh |
| Chưa chấm sao | "Chấm sao trước nhé." ngay dưới hàng sao | Chấm sao |
| Đang đăng | Nút đổi thành "Đang đăng", không bấm lại được | Chờ |
| Đã đăng | Mở bài vừa đăng, hiện "Đã đăng lên Cộng đồng" | Xem bài, gỡ bài trong Tuỳ chọn |
| Đăng lỗi | Giữ ảnh, cảm nhận và số sao, "Chưa đăng được." | Thử lại |
| Bỏ bài đang viết | Hộp thoại "Bỏ bài đang viết? Ảnh và cảm nhận sẽ mất." | Viết tiếp hoặc Bỏ bài |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nơi trong chuyến | Địa điểm trong lịch của các chuyến đã đi, đang đi | Trạng thái chưa đi chuyến nào |
| Kết quả tìm | Danh mục địa điểm của app | Trạng thái không tìm thấy |

## Tiêu chí hiển thị
- Người dùng chưa chấm thêm từng mặt → bài vẫn đăng được, chỉ hiện sao chung.
- Đăng xong rồi về Cộng đồng → bài mới nằm đầu bảng tin, lọc đúng theo Ăn uống hoặc Tham quan.
- Đổi sang nơi khác loại ở bước 1 → ảnh và cảm nhận còn, sao từng mặt bỏ chọn.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-56 | Khung chính |
| SCR-APP-56b | Đang tìm nơi |
| SCR-APP-56c | Không tìm thấy nơi |
| SCR-APP-56d | Chưa có ảnh |
| SCR-APP-56e | Có ảnh và cảm nhận |
| SCR-APP-56f | Chấm sao |
| SCR-APP-56g | Chấm thêm từng mặt |
| SCR-APP-56h | Chưa chấm sao |
| SCR-APP-56i | Đang đăng |
| SCR-APP-56j | Đã đăng |
| SCR-APP-56k | Bỏ bài đang viết |
| SCR-APP-56l | Đang tải |

## Ghi chú
- Check-in chưa có trong BRD và Feature List, cần CR cùng SCR-APP-37 trước khi viết task. Mã SCR-APP-56 do chủ dự án chốt 13/12/2026.
- Máy ảnh và bảng chọn ảnh là của điện thoại nên không vẽ. App không xin quyền vị trí ở màn này.
- Ảnh đăng lên cần bỏ dữ liệu vị trí trong tệp trước khi gửi. Đây là đề xuất, Cần chủ dự án xác nhận.
