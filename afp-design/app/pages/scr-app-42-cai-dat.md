# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 76, 77, 95, 98 |
| Tính năng | FL2-05, 46, 47, 48, 52, 70, 71 |
| Backend | Có. `GET /account/me`, hồ sơ du lịch, đăng xuất, danh sách chuyến. Tên hiển thị và nhắc lịch chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar ở Trang chủ.
- Ra: Liên kết tài khoản, Quyền riêng tư, Điều khoản và chính sách, Thông tin ứng dụng, cài đặt máy. "Xác minh": Xác minh email. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Ảnh bìa là điểm đến của chuyến đã qua gần nhất, chưa có thì Vũng Tàu. Avatar nhân vật nón lá đè lên mép ảnh, bên cạnh là tên, email và nút bút để đổi tên. Bấm avatar (có nút máy ảnh) để đổi ảnh. Cuộn qua ảnh thì thanh trạng thái có nền.
- Chưa có tên (DQ-30): email đứng chỗ tên, dòng dưới là cách đăng nhập, vd "Đăng nhập bằng email".
- **Nơi đã đi**: chỉ những nơi đã đi, mới nhất đứng đầu, cuộn ngang. Mỗi nơi có ảnh tròn viền vàng, tên và tháng đi; nơi chưa có ảnh thì nền xanh và nhân vật. Bên phải tiêu đề là "{n} nơi". Chỉ để xem, không bấm được. Chưa đi nơi nào thì ẩn cả mục.
- **Cho chuyến sau**: câu "Điền sẵn khi bạn tạo chuyến mới.", mục Sở thích hiện các nhãn đã chọn, rồi bốn dòng Đi lại, Kiểu đi, Ngân sách, Tuổi. Mỗi dòng hiện giá trị đang dùng, chưa có thì chữ "Thêm".
- Bấm mục nào thì mở bảng dưới chỉ sửa mục đó và lưu riêng, không mở màn khác, không có nút Lưu chung. Bảng nào cũng có nút X ở góc trên bên phải.
- Bảng **Tên của bạn**: một ô, tối đa 40 ký tự, câu "Bạn đi cùng và Cộng đồng thấy tên này.", nút "Lưu". Bảng **Ảnh của bạn**: "Chọn ảnh trong điện thoại"; đang có ảnh thì thêm "Dùng hình nón lá". Chọn xong là lưu.
- Bảng **Bạn thích gì?**: 8 nhóm như Biểu mẫu chuyến đi, chọn nhiều, nút "Lưu".
- Bảng **Bạn hay đi lại bằng gì?**: Đi bộ, Xe máy, Taxi và xe công nghệ, Ô tô cá nhân. Bảng **Bạn thích đi kiểu nào?**: Tiết kiệm, Cân bằng, Thoải mái. Chọn một là lưu ngay; đang có lựa chọn thì có nút "Bỏ chọn".
- Bảng **Ngân sách mỗi chuyến**: ô tiền lớn, câu "Để trống nếu chưa chắc." Bảng **Tuổi của bạn**: ô số lớn, câu "Chỉ mình bạn thấy. Để trống cũng được." Cả hai có nút "Lưu".
- **Nhắc trước giờ đi** (Báo trước 30 phút): một công tắc, mặc định tắt. Chưa có tính năng thì ẩn. Không có công tắc vị trí: app hỏi quyền vị trí khi người dùng mở tính năng cần tới (SCR-APP-33).
- **Tài khoản**: "Đăng nhập và mật khẩu" mở Liên kết tài khoản, "Dữ liệu và quyền riêng tư" (Gồm xoá tài khoản) mở Quyền riêng tư.
- Cuối màn: nút nền đỏ "Đăng xuất" hết chiều ngang, dưới là hai liên kết nhỏ "Điều khoản" và "Thông tin ứng dụng".
- Email chưa xác minh: dải "Email chưa xác minh" với nút "Xác minh", đứng trên Nơi đã đi.

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`, `BottomSheet`, `ChipGroup`, `MoneyField`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương tên, email, Nơi đã đi; các dòng và Đăng xuất vẫn dùng được | Không có |
| Đang lưu hồ sơ | Nút "Lưu" có vòng quay và chữ "Đang lưu"; bấm thêm không gửi lần hai | Không có |
| Đã lưu | Bảng đóng, thông báo "Đã lưu", mục vừa sửa có giá trị mới | Không có |
| Lỗi nhập | Tại ô: "Nhập tên của bạn.", "Ngân sách phải lớn hơn 0." hoặc "Tuổi chưa hợp lệ. Nhập từ 18 đến 120." | Sửa ô, lỗi tự mất |
| Đóng bảng khi chưa lưu | Nút X và nút Quay lại của máy đóng bảng, giữ giá trị cũ, không hỏi lại. Bấm ra ngoài chỉ đóng khi chưa sửa gì | Mở lại mục đó |
| Đăng xuất | Hộp thoại "Đăng xuất?" và "Chuyến đi của bạn vẫn được giữ. Đăng nhập lại là thấy." | "Ở lại", hoặc "Đăng xuất" nền đỏ |
| Bật quyền lần đầu | Hộp thoại giải thích trước: "Nhắc bạn trước giờ đi?". Công tắc chưa bật | "Tiếp tục" thì điện thoại hỏi quyền, "Để sau" thì giữ tắt |
| Máy đang chặn quyền | Công tắc thay bằng "Đang chặn. Mở cài đặt máy" | Bấm dòng để mở cài đặt của app trên máy; quay lại thì app đọc lại quyền |
| Mất mạng | Các dòng vẫn mở được; ẩn Nơi đã đi. Đăng xuất vẫn xoá phiên trên máy | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `email` | Không áp dụng |
| Cách đăng nhập | `signInMethods` | Không áp dụng |
| Xác minh | `emailVerification` | `verified` và `not_required` thì không có dải |
| Cho chuyến sau | `travel-profile`: `age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport` | `null` thì hiện "Thêm". Không tải được thì ẩn cả thẻ |
| Nhắc trước giờ đi | Quyền của app trên điện thoại | Không áp dụng |
| Nơi đã đi | Các chuyến `hasItinerary` có `endDate` trước hôm nay, gom theo điểm đến; tháng lấy từ chuyến gần nhất tới nơi đó | Không tải được thì ẩn, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google → không thấy dải nhắc xác minh email.
- Người dùng đi Hội An hai lần → Hội An chỉ tính một nơi, ghi tháng của lần gần nhất.
- Người dùng xoá chuyến đã qua duy nhất tới một nơi → nơi đó trở lại "Chưa đi".
- Người dùng từ chối quyền → công tắc tắt, phần khác của app vẫn dùng được.
- Người dùng tắt công tắc → app ngừng nhắc; quyền trên máy không đổi.
- Người dùng lưu một mục của hồ sơ → các mục khác giữ nguyên; các chuyến và lịch đã có không đổi.
- Người dùng tạo chuyến mới → biểu mẫu điền sẵn theo hồ sơ, sửa ở chuyến không làm đổi hồ sơ.
- Người dùng bỏ chọn hết sở thích hoặc xoá trống ngân sách, tuổi → lưu được, gửi `null`.
- Người dùng bấm "Chọn ảnh trong điện thoại" → mở bảng chọn ảnh của Android, app không xin quyền thư viện ảnh.
- Người dùng đang gõ dở mà chạm ra ngoài bảng → bảng vẫn mở, chữ đã gõ còn nguyên.
- Người dùng bấm Đăng xuất → còn đăng nhập cho tới khi xác nhận ở hộp thoại.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-42 | Khung chính |
| SCR-APP-42b | Email chưa xác minh |
| SCR-APP-42c | Người mới, chưa có tên |
| SCR-APP-42d | Hỏi lại khi đăng xuất |
| SCR-APP-42e | Đang tải |
| SCR-APP-42g | Giải thích trước khi xin quyền |
| SCR-APP-42h | Máy đang chặn quyền |
| SCR-APP-42i | Đổi tên |
| SCR-APP-42j | Chưa nhập tên |
| SCR-APP-42k | Đổi ảnh |
| SCR-APP-42l | Chọn sở thích |
| SCR-APP-42m | Chọn cách đi lại |
| SCR-APP-42n | Chọn kiểu đi |
| SCR-APP-42o | Nhập ngân sách |
| SCR-APP-42p | Tuổi chưa hợp lệ |
| SCR-APP-42q | Đã lưu |

## Ghi chú
- "Nơi đã đi" suy từ ngày của chuyến, app không kiểm tra người dùng có đi thật hay không. Không gửi gì thêm lên máy chủ.
- `PUT` ghi đè cả hồ sơ, nên lưu một mục vẫn phải gửi đủ năm trường. Tên và ảnh vẽ trước, chờ backend (DQ-30). Ảnh JPG hoặc PNG dưới 5 MB là đề xuất, chưa chốt.
- Contract còn nhận máy bay, tàu, xe khách ở `preferredTransport`. Màn này chỉ cho chọn phương tiện đi lại tại điểm đến; gặp ba giá trị kia thì hiện tên phương tiện, không tự xoá.
