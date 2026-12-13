# SCR-APP-42 · Tài khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-09, 75, 76, 77, 95, 98 |
| Tính năng | FL2-05, 46, 47, 48, 52, 70, 71 |
| Backend | Một phần. Có `GET /account/me`, hồ sơ du lịch, đăng xuất, danh sách chuyến. Tên hiển thị, nhắc lịch, check-in, số người theo dõi, nơi đã lưu chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 5 của thanh điều hướng; avatar ở Trang chủ.
- Ra: Nơi đã lưu (ô Đã lưu), Chi tiết bài (thẻ check-in), Lịch trình (thẻ chuyến đi), app email của điện thoại (Góp ý và báo lỗi), Biểu mẫu chuyến đi ("Tạo chuyến đi"), Liên kết tài khoản, Quyền riêng tư, Điều khoản và chính sách, Thông tin ứng dụng, cài đặt máy, bảng chia sẻ của điện thoại. "Xác minh": Xác minh email. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Theo trang cá nhân của OnDetour. Màn chia ba phần: trang cá nhân, lớp **Cài đặt** và lớp **Nơi đã đi**. Hai lớp phủ kín màn, có nút quay lại, đóng thì về đúng chỗ cũ.
- Đầu trang, căn giữa: avatar lớn có nút máy ảnh để đổi ảnh; tên kèm biểu tượng bút, bấm để đổi tên; dòng "{n} người theo dõi" và "{n} đang theo dõi". Nút bánh răng ở góc trên bên phải mở Cài đặt. Không có huy hiệu, điểm thưởng, liên kết mạng xã hội.
- Chưa có tên (DQ-30): chỗ tên là "Thêm tên của bạn", ẩn dòng người theo dõi. Email xem ở Cài đặt.
- **Ba ô số**: Chuyến đi (chuyến đã qua), Check-in, Đã lưu. Hai ô đầu cuộn tới tab cùng tên bên dưới, ô Đã lưu mở Nơi đã lưu. Chưa có chuyến đã qua thì ẩn cả ba ô.
- **Bản đồ**: thẻ lớn vẽ Việt Nam, có Hoàng Sa và Trường Sa. Trên thẻ là "{n}/34 tỉnh, thành đã đi" và biểu tượng mở lớn. Mỗi nơi đã đi có ghim ảnh và vùng màu vàng. Bấm thẻ để mở lớp Nơi đã đi.
- Chưa đi nơi nào: bản đồ nhỏ, "0/34", câu "Đi tới đâu, bản đồ sáng tới đó." và nút "Tạo chuyến đi".
- Lớp **Nơi đã đi**: bản đồ lớn, bấm ghim thì hiện ảnh, tên, tháng đi và số ngày; bấm lại ghim đó thì về "{n}/34". Nút "Chia sẻ bản đồ" mở bảng chia sẻ của điện thoại với ảnh bản đồ.
- Dưới bản đồ là hai tab **Check-in** và **Chuyến đi**, có số lượng cạnh tên, mở sẵn Check-in. Mỗi mục một thẻ ảnh lớn, mới nhất đứng đầu. Thẻ check-in có tên nơi, điểm đến, tháng, số sao. Thẻ chuyến đi có điểm đến, tháng, số ngày, bấm mở lịch trình.
- Tab chưa có mục nào thì ẩn tab đó; cả hai đều trống thì ẩn cả phần này.
- Lớp **Cài đặt** theo thứ tự: Cho chuyến sau, Nhắc trước giờ đi, Tài khoản, Góp ý và báo lỗi, Đăng xuất, rồi hai liên kết nhỏ "Điều khoản" và "Thông tin ứng dụng".
- **Cho chuyến sau**: câu "Điền sẵn khi bạn tạo chuyến mới.", mục Sở thích hiện các nhãn đã chọn, rồi bốn dòng Đi lại, Kiểu đi, Ngân sách, Tuổi. Mỗi dòng hiện giá trị đang dùng, chưa có thì chữ "Thêm".
- Bấm mục nào thì mở bảng dưới chỉ sửa mục đó và lưu riêng, không mở màn khác, không có nút Lưu chung. Bảng nào cũng có nút X ở góc trên bên phải.
- Bảng **Tên của bạn**: một ô, tối đa 40 ký tự, câu "Bạn đi cùng và Cộng đồng thấy tên này.", nút "Lưu". Bảng **Ảnh của bạn**: "Chọn ảnh trong điện thoại"; đang có ảnh thì thêm "Dùng hình nón lá". Chọn xong là lưu.
- Bảng **Bạn thích gì?**: 8 nhóm như Biểu mẫu chuyến đi, chọn nhiều, nút "Lưu".
- Bảng **Bạn hay đi lại bằng gì?**: Đi bộ, Xe máy, Taxi và xe công nghệ, Ô tô cá nhân. Bảng **Bạn thích đi kiểu nào?**: Tiết kiệm, Cân bằng, Thoải mái. Chọn một là lưu ngay; đang có lựa chọn thì có nút "Bỏ chọn".
- Bảng **Ngân sách mỗi chuyến**: ô tiền lớn, câu "Để trống nếu chưa chắc." Bảng **Tuổi của bạn**: ô số lớn, câu "Chỉ mình bạn thấy. Để trống cũng được." Cả hai có nút "Lưu".
- **Nhắc trước giờ đi** (Báo trước 30 phút): một công tắc, mặc định tắt. Chưa có tính năng thì ẩn. Không có công tắc vị trí: app hỏi quyền vị trí khi người dùng mở tính năng cần tới (SCR-APP-33).
- **Tài khoản**: "Đăng nhập và mật khẩu" (dòng dưới là email) mở Liên kết tài khoản, "Dữ liệu và quyền riêng tư" (Gồm xoá tài khoản) mở Quyền riêng tư.
- **Góp ý và báo lỗi** (Gửi email cho Travel Connect): mở app email của điện thoại, điền sẵn địa chỉ nhận và phiên bản app.
- **Đăng xuất**: một dòng chữ đỏ trong thẻ riêng ở cuối, không dùng nút nền đỏ.
- Email chưa xác minh: dải "Email chưa xác minh" với nút "Xác minh", đứng trên ba ô số.

## Component
`BottomNav`, `Avatar`, `ListRow`, `Switch`, `Dialog`, `Banner`, `BottomSheet`, `ChipGroup`, `MoneyField`, `TextField`, `Button`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương avatar, tên, ba ô số, bản đồ; nút bánh răng vẫn dùng được | Không có |
| Đang lưu hồ sơ | Nút "Lưu" có vòng quay và chữ "Đang lưu"; bấm thêm không gửi lần hai | Không có |
| Đã lưu | Bảng đóng, thông báo "Đã lưu", mục vừa sửa có giá trị mới | Không có |
| Lỗi nhập | Tại ô: "Nhập tên của bạn.", "Ngân sách phải lớn hơn 0." hoặc "Tuổi chưa hợp lệ. Nhập từ 18 đến 120." | Sửa ô, lỗi tự mất |
| Đóng bảng khi chưa lưu | Nút X và nút Quay lại của máy đóng bảng, giữ giá trị cũ, không hỏi lại. Bấm ra ngoài chỉ đóng khi chưa sửa gì | Mở lại mục đó |
| Đăng xuất | Hộp thoại "Đăng xuất?" và "Chuyến đi của bạn vẫn được giữ. Đăng nhập lại là thấy." | "Ở lại", hoặc "Đăng xuất" nền đỏ |
| Bật quyền lần đầu | Hộp thoại giải thích trước: "Nhắc bạn trước giờ đi?". Công tắc chưa bật | "Tiếp tục" thì điện thoại hỏi quyền, "Để sau" thì giữ tắt |
| Máy đang chặn quyền | Công tắc thay bằng "Đang chặn. Mở cài đặt máy" | Bấm dòng để mở cài đặt của app trên máy; quay lại thì app đọc lại quyền |
| Mất mạng | Cài đặt vẫn mở được; ẩn ba ô số, bản đồ và check-in. Đăng xuất vẫn xoá phiên trên máy | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `email` | Không áp dụng |
| Cách đăng nhập | `signInMethods` | Không áp dụng |
| Xác minh | `emailVerification` | `verified` và `not_required` thì không có dải |
| Cho chuyến sau | `travel-profile`: `age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport` | `null` thì hiện "Thêm". Không tải được thì ẩn cả thẻ |
| Nhắc trước giờ đi | Quyền của app trên điện thoại | Không áp dụng |
| Nơi đã đi | Các chuyến `hasItinerary` có `endDate` trước hôm nay, gom theo điểm đến; tháng lấy từ chuyến gần nhất tới nơi đó | Không tải được thì ẩn bản đồ, không hiện 0 |
| Số tỉnh, thành đã đi | Đếm tỉnh, thành của các nơi đã đi theo 34 đơn vị hiện hành. Hội An tính vào Đà Nẵng | Nơi chưa rõ tỉnh thì có ghim nhưng không cộng vào số |
| Check-in, người theo dõi, nơi đã lưu | Backend chưa có, chờ CR cùng SCR-APP-36, 37, 56 | Chưa có thì ẩn ô hoặc dòng đó, không hiện 0 |

## Tiêu chí hiển thị
- Người dùng đăng nhập Google → không thấy dải nhắc xác minh email.
- Người dùng đi Hội An hai lần → Hội An chỉ tính một nơi, ghi tháng của lần gần nhất.
- Người dùng xoá chuyến đã qua duy nhất tới một nơi → ghim của nơi đó biến mất, số tỉnh, thành giảm theo.
- Người dùng đi hai nơi trong cùng một tỉnh → hai ghim, số tỉnh, thành tăng một.
- Người dùng bấm "Góp ý và báo lỗi" → app email mở với thư nháp, app không tự gửi gì.
- Người dùng bấm "Chia sẻ bản đồ" → ảnh chỉ có bản đồ, các nơi đã đi và số tỉnh, thành; không có email, ngày đi.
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
| SCR-APP-42r | Cài đặt |
| SCR-APP-42s | Bản đồ nơi đã đi |
| SCR-APP-42t | Chọn một nơi trên bản đồ |
| SCR-APP-42u | Chuyến đi đã qua |

## Ghi chú
- Góp ý và báo lỗi chưa có trong BRD, địa chỉ nhận email chưa xác định, chờ CR.
- Bản đồ trong mockup vẽ tay để nhìn tổng quan, không dùng để dẫn đường. Bản phát hành cần hình bản đồ có nguồn được phép dùng, đủ Hoàng Sa và Trường Sa.
- "Nơi đã đi" suy từ ngày của chuyến, app không kiểm tra người dùng có đi thật hay không. Không gửi gì thêm lên máy chủ.
- `PUT` ghi đè cả hồ sơ, nên lưu một mục vẫn phải gửi đủ năm trường. Tên và ảnh vẽ trước, chờ backend (DQ-30). Ảnh JPG hoặc PNG dưới 5 MB là đề xuất, chưa chốt.
- Contract còn nhận máy bay, tàu, xe khách ở `preferredTransport`. Màn này chỉ cho chọn phương tiện đi lại tại điểm đến; gặp ba giá trị kia thì hiện tên phương tiện, không tự xoá.
