# Danh mục màn RD

Mockup gồm đủ tính năng của travel-connect (mã FL) và OnDetour (mã OFL). Mỗi mã nằm ở ít nhất một màn. Vẽ từng màn, duyệt xong mới vẽ màn sau.

Nguồn: [feature-list.md của dự án](../../../Docs-BA/feature-list.md) · feature-list.md của OnDetour ở repo `travel-connect`, `spikes/research/ondetour/feature-list.md`

Page spec từng màn: [`../pages/`](../pages/README.md), tệp `rd-*.md`. Ảnh từng màn: [`../exports/screens/`](../exports/screens/).

## Lên lịch bằng AI

| Màn | Tên | Có gì | travel-connect | OnDetour | Trạng thái |
|---|---|---|---|---|---|
| RD-01 | Trang chủ | Kể một câu để AI lên lịch, chuyến của bạn, ý tưởng, lịch của mọi người | FL-07, FL-26 | OFL-38 | Đã duyệt |
| RD-31 | Thông tin chuyến | Tự điền chuyến mới hoặc sửa chuyến đã có: 1 tới 5 điểm đến, so thứ tự hiện tại với AI đề xuất, lịch tháng chọn ngày đi và về, ngân sách; không bắt buộc: số người, giờ đi và về, sở thích, phương tiện. Lưu để lên lịch sau, báo lịch trình chưa khớp, hỏi trước khi bỏ phương án đang chờ | FL-04, FL-05, FL-18 | OFL-07 | Đã duyệt |
| RD-61 | AI đang lên lịch trình | Chờ, rời màn vẫn chạy, báo khi xong | FL-07 | OFL-38 | Đã duyệt |
| RD-62 | So sánh 3 phương án | Chọn, báo phương án không phù hợp, lên lịch lại. Còn thiếu: phương án thay thế kèm các điểm vi phạm | FL-07, FL-08, FL-13, FL-20 | OFL-38 | Đã duyệt |
| RD-63 | Lịch từng ngày, tùy chỉnh | Thêm, bớt, đổi giờ, đổi thứ tự, giữ cố định, gợi ý chưa xếp giờ, dự phòng, đổi phương tiện, 3 lựa chọn ăn và ở, lên lịch lại phần chưa cố định | FL-10, FL-11, FL-12, FL-14, FL-15, FL-16, FL-20 | OFL-08, OFL-09, OFL-10, OFL-12 | Đã duyệt |
| RD-64 | Chi phí ước tính | Tổng theo số người, so với ngân sách, sáu nhóm chạm để xem cách tính và nguồn, dự phòng, phần chưa gồm, tạm tính khi thiếu số người, sửa ngân sách và số người ở RD-31, phương án đang xem thì chỉ xem | FL-13 | | Đã duyệt |
| RD-65 | Tối ưu lịch trình | Gần hơn, rẻ hơn, sắp lại điểm dừng; so trước và sau, bỏ từng thay đổi trước khi áp dụng, hoàn tác; giữ nơi đã cố định, ngày đã qua; báo khi không tìm được cách tốt hơn hoặc thiếu dữ liệu | FL-19, FL-37 | | Đã duyệt |
| RD-28 | Trợ lý AI | Hỏi đáp, sửa lịch bằng câu nói, gửi ảnh, số lượt còn lại, ghi nhớ sở thích | FL-21 | OFL-37, OFL-39 | Đã duyệt |

## Chuyến đi

| Màn | Tên | Có gì | travel-connect | OnDetour | Trạng thái |
|---|---|---|---|---|---|
| RD-11 | Chuyến đi của tôi | Đang đi, sắp đi, đã đi; trạng thái chờ AI, chờ chọn phương án; quản lý chuyến, đổi ảnh bìa, xoá chuyến; ghi chú, việc cần làm, kỷ niệm có ảnh. Sửa điểm đến và ngày đi ở RD-31 | FL-15 | OFL-12, OFL-13 | Đã duyệt |
| RD-57 | Chi tiết hoạt động | Giờ mở cửa, gợi ý giờ, đổi ngày, giờ, phương tiện, cố định, dự phòng, ghi chú, chi tiêu, ngân sách, lối vào check-in, liên kết nhà cung cấp | FL-14, FL-16, FL-30 | OFL-09, OFL-10 | Đã duyệt |
| RD-58 | Di chuyển giữa hai nơi | Thời gian, quãng đường, chi phí từng chặng; tám phương tiện, báo trễ; thêm chuyến đi lại có giờ đi, giờ tới, qua đêm | FL-09 | OFL-11 | Đã duyệt |
| RD-18 | Thêm vào lịch | Tìm nơi tham quan, quán ăn, chỗ ở, tour; giờ mở cửa, chọn thời lượng và giờ, nhập thủ công, ghim vị trí | FL-10, FL-11, FL-12, FL-16 | OFL-08 | Đã duyệt |
| RD-19 | Tour | Danh sách tour, chi tiết có ảnh, điểm nổi bật, giá gồm và chưa gồm, thêm vào lịch, mở trang nhà cung cấp; không đặt trong app | FL-30 | OFL-21 | Đã duyệt |
| RD-56 | Bản đồ chuyến đi | Điểm theo thứ tự, tuyến, chọn ngày hoặc cả chuyến, danh sách chặng, chỉ đường, nơi thiếu vị trí | FL-17 | OFL-17 | Đã duyệt |
| RD-66 | Hôm nay trên đường đi | Nơi kế tiếp và giờ nên đi, đã tới nơi, cảnh báo trễ từ 15 phút kèm cách điều chỉnh, thời tiết theo giờ, đổi giờ hoặc đổi nơi khi mưa từ 60%, nơi gần xếp theo thời gian đi, xin quyền vị trí khi cần; lịch chỉ đổi khi người dùng chọn và hoàn tác được | FL-23, FL-24, FL-29 | | Đã duyệt |
| RD-13 | Đi cùng nhau | Thành viên, mời bằng tên người dùng hoặc mã, thêm người chưa có tài khoản, duyệt người xin vào, lời mời chờ và hết hạn; xin vào chuyến bằng mã. Bình chọn: mỗi người một phiếu, đổi được, trưởng nhóm đóng và chọn khi hoà, đưa vào lịch. Nhật ký thay đổi, chọn bản giữ lại khi hai người cùng sửa | FL-27 | OFL-30, OFL-31 | Đã duyệt |
| RD-22 | Chi tiêu | Tab Chi tiêu của chuyến: đã chi trên ngân sách, còn lại, cảnh báo 80% và 100%, xem theo ngày hoặc theo nhóm. Ghi, sửa, xoá khoản chi: số tiền, sáu nhóm, ngày, nơi, người trả, ảnh hoá đơn. Chia đều, theo phần, theo số tiền; ai đưa ai bao nhiêu, đánh dấu đã đưa. Ví gom mọi chuyến | FL-27, FL-28 | OFL-34, OFL-35 | Đã duyệt |
| RD-54 | Quét hoá đơn | Chụp hoặc chọn ảnh, đọc rồi điền số tiền, mô tả, nhóm, ngày vào khoản chi để người dùng kiểm tra; giữ số đã gõ, báo khi chưa đọc được số tiền hoặc ảnh không có hoá đơn; xem lại ảnh | FL-28 | OFL-36 | Đã duyệt |
| RD-14 | Chia sẻ chuyến đi | Riêng tư, chỉ link, công khai; chép, gửi, đổi link; chọn phần người xem thấy: ngày đi, chi phí, ảnh kỷ niệm; đăng lên Khám phá, sửa và gỡ bài | FL-25 | OFL-32 | Đã duyệt |
| RD-16 | Xuất lịch trình | Chọn kiểu xuất từ Quản lý chuyến; bảng lịch trình xem trước khổ A4, bật tắt chi phí ước tính, chỗ thiếu giá ghi "chưa xác định" và "chưa gồm", tải PDF, gửi vào trò chuyện của chuyến; mẫu xin visa tiếng Anh có thông tin hộ chiếu không lưu lại, mục đích chuyến đi, tải PDF, ảnh hoặc Word, xem tệp đã tạo | | OFL-14 | Đã duyệt |
| RD-15 | Nhìn lại chuyến đi | Phim ngắn trên bản đồ: La Cà đi theo đường qua từng nơi có toạ độ, tuyến đã đi hiện dần, giờ và thẻ nơi đổi theo, chuyển cảnh sang ngày mới; phát, dừng, kéo thanh thời gian; tốc độ và chọn ngày; xuất video dọc hoặc vuông, đang tạo, đã lưu; chuyến chưa có nơi định vị được thì hiện trạng thái rỗng | | OFL-15 | Đã duyệt |

## Khám phá và cộng đồng

| Màn | Tên | Có gì | travel-connect | OnDetour | Trạng thái |
|---|---|---|---|---|---|
| RD-60 | Khám phá | Bảng tin ba tab, thích, lưu, dịch, ẩn, báo cáo | FL-25 | OFL-22, OFL-26, OFL-28, OFL-29 | Đã duyệt |
| RD-04 | Tìm | Mở từ nút Tìm ở Khám phá; một ô tìm cho người, bài check-in, lịch trình chia sẻ, địa điểm, chỗ ở, tour, sự kiện; gõ không dấu được; thẻ theo loại có số kết quả, thẻ Tất cả chia nhóm có mũi tên sang thẻ riêng; tìm gần đây lưu khi mở kết quả, xoá hết; gợi ý đi đâu ăn gì; theo dõi ngay trong kết quả; sự kiện lưu được, xem nơi tổ chức, giờ và vé chưa có ghi chưa xác định; không thấy kết quả có gợi ý | | OFL-18 | Đã duyệt |
| RD-02 | Bản đồ khám phá | Mở từ nút Bản đồ ở Khám phá; bảy lớp đề xuất, bạn bè, sự kiện, tham quan, ăn uống, tour và vé, lịch trình, ghim và tấm dưới đổi theo lớp; kéo, phóng to, tìm lại ở khu vực đang xem; tấm dưới vuốt lên xuống; lưu nơi; đổi thành phố có tìm không dấu, tìm gần đây, gần bạn; lên lịch với AI điền sẵn điểm đến hoặc mở chuyến đang đi; xin quyền vị trí lúc bấm, từ chối vẫn dùng được; lớp chưa có dữ liệu ghi rõ | | OFL-16 | Đã duyệt |
| RD-06 | Chi tiết địa điểm | Ảnh, điểm, giờ mở cửa, thời lượng, chi phí, món, bản đồ, trang nhà cung cấp; chấm sao và viết đánh giá; check-in của mọi người; có trong lịch trình nào; nơi gần đó; lưu kèm ghi chú, thêm vào chuyến; gửi; đề xuất sửa, báo đóng cửa | FL-10, FL-11, FL-12, FL-25 | OFL-19, OFL-29 | Đã duyệt |
| RD-25 | Sự kiện | Danh sách theo thời gian, trang sự kiện, tham gia, thêm vào chuyến đúng ngày, sự kiện đã lưu | | OFL-20 | Đã duyệt |
| RD-09 | Bài đăng và bình luận | Bình luận ngay trên bảng tin, trả lời, thích, xoá, báo cáo bình luận; bài đầy đủ có điểm chấm từng mặt; gửi cho bạn bè và nhóm; thêm nơi trong bài vào chuyến đi | FL-25 | OFL-26, OFL-28 | Đã duyệt |
| RD-10 | Chuyến được chia sẻ | Xem kiểu câu chuyện hoặc gọn, thích, lưu, theo dõi, bình luận, bản đồ, chia sẻ, ẩn, báo cáo; chép nguyên thành chuyến của mình hoặc nhờ AI chỉnh theo số ngày, số người, ngân sách | FL-25, FL-26 | OFL-24, OFL-25, OFL-26, OFL-28 | Đã duyệt |
| RD-50 | Check-in | Chụp trong app hoặc chọn ảnh có sẵn, bộ lọc, khung ảnh, sửa từng ảnh; chọn nơi trong lịch hôm nay, gần đây, ghim bản đồ, tự đặt tên; viết cảm nghĩ, chấm bốn mặt, ngày, chi phí; báo khi ở xa; ai xem được; ảnh vào Kỷ niệm, tiền vào Chi tiêu; sửa, xoá bài | FL-25 | OFL-23 | Đã duyệt |
| RD-08 | Trang người khác | Giới thiệu, người theo dõi, lượt thích; theo dõi, nhắn tin; chuyến đi cùng nhau; bản đồ thành phố đã tới, bản đồ lớn; bài check-in và chuyến đi được chia sẻ; mời vào chuyến đi; ẩn bài, chặn, bỏ chặn, báo cáo | FL-25, FL-27 | OFL-26, OFL-27, OFL-28 | Đã duyệt |
| RD-03 | Cộng đồng, trò chuyện | Danh sách có tab Tất cả, Chưa đọc, Nhóm, Tin nhắn; tìm theo tên và lời nhắn; mỗi chuyến một nhóm chat, gọi @La Cà để hỏi lịch trình, bữa ăn, chi tiêu; bình chọn ngay trong chat; gửi ảnh, nơi trong lịch, bài của mọi người; trả lời, thả tim, thu hồi, báo cáo; nhắn riêng, tắt thông báo, xoá, chặn | FL-27 | OFL-26, OFL-28, OFL-33 | Đã duyệt |
| RD-42 | Đóng góp địa điểm | Thêm nơi mới bằng link Google Maps hoặc ghim bản đồ, đánh giá và ảnh, báo nơi đã có; Đóng góp của tôi: trạng thái xác minh, sửa, rút lại, đề xuất sửa và báo đóng cửa | | OFL-29 | Đã duyệt |

## Tài khoản

| Màn | Tên | Có gì | travel-connect | OnDetour | Trạng thái |
|---|---|---|---|---|---|
| RD-70 | Hướng dẫn lần đầu | Ba trang vuốt được kiểu hành trình: máy bay bay theo đường nét đứt qua Đà Nẵng, Hội An, Vũng Tàu, ảnh mở ra từ điểm đến, tiêu đề hiện từng chữ; tạo chuyến đi, ba phương án, thông tin thiếu được ghi rõ; bỏ qua ở mọi trang, xem rồi thì không tự hiện lại; xem lại từ Cài đặt | FL-36 | OFL-06 | Đã duyệt |
| RD-71 | Đăng ký, đăng nhập | Màn chào, đăng ký bằng email, đăng nhập, Google lần đầu thì đồng ý điều khoản, xác nhận 18+, khoá 15 phút sau 5 lần sai, phiên hết hạn; đăng xuất và xoá tài khoản về màn chào | FL-01, FL-31 | | Đã duyệt |
| RD-72 | Xác minh email, đặt lại mật khẩu | Kiểm tra hộp thư sau đăng ký, nhắc xác minh ở danh sách chuyến đi và Cài đặt, gửi lại email; quên mật khẩu, tài khoản Google hoặc chưa xác minh thì báo rõ; trang web xác minh và đặt mật khẩu mới mở từ email | FL-01 | | Đã duyệt |
| RD-36 | Trang cá nhân | Tên, tên người dùng, ảnh đại diện, giới thiệu, Instagram, Facebook; người theo dõi, đang theo dõi; bản đồ thành phố đã tới, bản đồ lớn; bài check-in và chuyến đi của mình kèm ai xem được; Đã lưu: địa điểm, bài viết, lịch trình; lối vào Ví và Cài đặt | FL-25 | OFL-01, OFL-26, OFL-27 | Đã duyệt |
| RD-73 | Hồ sơ du lịch | Sở thích, phong cách, phương tiện, ngân sách thường dùng, tuổi; bỏ trống hoặc xoá được từng mục; chuyến mới không chọn riêng thì dùng hồ sơ | FL-02, FL-05 | | Đã duyệt |
| RD-05 | Thông báo | Ba thẻ Tất cả, Lời mời, Yêu cầu; nhắc 30 phút trước hoạt động kèm thời gian đi, cả trên màn khoá; nhận lời mời thì vào chuyến của bạn bè và rời được; đồng ý hoặc từ chối người xin vào; hai người cùng sửa, phương án AI đã xong, tin nhắn, người theo dõi; đọc hết; chỉ xin quyền khi bấm bật | FL-29, FL-07, FL-27 | OFL-40, OFL-30 | Đã duyệt |
| RD-39 | Cài đặt | Tài khoản và xác minh email, email liên hệ của tài khoản số điện thoại, ngôn ngữ, tự dịch bài, tiền tệ, giao diện tối, chọn loại thông báo, tải chuyến để dùng khi mất mạng, gửi thay đổi sau, mã giới thiệu, góp ý, đăng xuất | FL-01, FL-22, FL-29 | OFL-02, OFL-05, OFL-06, OFL-29 | Đã duyệt |
| RD-47 | Quyền riêng tư | Gửi báo cáo lỗi, ghi nhớ của AI và xoá từng điều, hiện trang cá nhân trên Google, quyền vị trí và thông báo, người đã chặn, chính sách và điều khoản mở trong ứng dụng | FL-31, FL-34 | OFL-03, OFL-28, OFL-39 | Đã duyệt |
| RD-74 | Xoá tài khoản | Nói rõ dữ liệu xoá ngay và xoá trong 30 ngày, hai bước xác nhận, xoá xong thì đăng xuất; đăng ký lại là tài khoản mới | FL-03, FL-34 | OFL-04 | Đã duyệt |

## Không có màn riêng

| Mã | Vì sao |
|---|---|
| FL-06 | Xử lý bên trong |
| FL-32, FL-33, FL-35 | Hiệu năng, đánh giá chất lượng, dữ liệu 6 điểm đến |
| FL-34 | Việc phát hành. Phần người dùng thấy nằm ở RD-62 (báo phương án) và RD-74 (xoá tài khoản) |
