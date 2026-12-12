# SCR-APP-51 · Trang chủ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | Chờ CR; FR-ATP2-29, 33, 34, 38, 46, 96, 98 |
| Tính năng | Chờ CR; FL2-13, 21, 22 |
| Backend | Có. Chuyến, lịch trình, địa điểm |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Màn đầu tiên sau đăng nhập; mục 1 của thanh điều hướng.
- Ra: Danh sách chuyến trong ô tìm: bấm một chuyến thì mở Lịch trình, chuyến chưa chọn phương án thì mở So sánh phương án, đang xếp lịch thì mở Chờ tạo lịch trình; "Tạo chuyến mới" mở Biểu mẫu chuyến đi. Ở dạng người mới, thẻ Trợ lý AI mở Trò chuyện với AI (SCR-APP-15); banner, thẻ lịch trình gợi ý và nhóm sở thích đều mở Biểu mẫu chuyến đi với phần tương ứng đã điền sẵn, đổi được hết. Thẻ chuyến: Lịch trình. "Xem tất cả": Khám phá. Avatar: Tài khoản.

## Bố cục
Từ trên xuống:
- Đầu màn: avatar bên trái, cạnh đó là lời chào theo buổi và tên người dùng (đang đi thì dòng trên là ngày hôm nay), nút chuông Thông báo bên phải, câu hỏi lớn ở dòng dưới. Cuộn thì thu thành thanh nhỏ: avatar, tiêu đề, chuông.
- **Người mới** (không có chuyến nào): tiêu đề "Bạn muốn đi đâu?", rồi bốn mục dưới đây.
- Người mới, mục 1 Trợ lý AI: thẻ nền chuyển màu xanh (blue-600 đến blue-900) có lớp núi, đường bay chấm và ghim vàng. Bên trái là nhân vật nền trắng, chóp nón nhô lên khỏi mép thẻ. Bên phải là "Trợ lý AI", dòng phụ "Lên lịch, hỏi địa điểm", ô trắng "Đi đâu, ăn gì?" với nút tròn vàng. Cả thẻ là một nút, bấm chỗ nào cũng mở Trò chuyện với AI. Nhân vật chỉ chào một lần khi mở màn.
- Người mới, mục 2 Banner: ba tấm tự chạy, 5 giây một tấm, hết tấm cuối thì về tấm đầu. Có chấm vị trí và nút dừng. Ba tấm, mỗi tấm mở biểu mẫu đã điền sẵn: "Cuối tuần đi biển?" (Vũng Tàu, 2 ngày), "Ăn gì ở Hội An?" (Hội An, Ẩm thực), "Hai ngày ở Hà Nội" (Hà Nội, 2 ngày, Văn hoá, lịch sử). Người dùng vuốt hoặc bấm dừng thì thôi tự chạy. Banner ra khỏi màn thì tạm nghỉ. Điện thoại tắt hiệu ứng thì không tự chạy, vẫn vuốt được.
- Người mới, mục 3 "Bạn thích kiểu đi nào?": tám nhóm sở thích, bốn cột hai hàng, mỗi nhóm một biểu tượng và tên: Biển, Thiên nhiên, Ẩm thực, Văn hoá, lịch sử, Chụp ảnh, Mua sắm, Vui chơi, Nghỉ dưỡng.
- Người mới, mục 4 Lịch trình gợi ý: thẻ ảnh trượt ngang, mỗi thẻ có số ngày, nơi đi, hai sở thích. Không ghi giá, không nón lá, không nét đứt vì đây là ý tưởng đặt sẵn, không phải kết quả AI.
- **Đã có chuyến** (mọi dạng dưới đây): ô tìm nằm ngay dưới tiêu đề, chữ gợi ý "Tìm chuyến, nơi đi", bên phải là mũi tên xuống.
- Bấm mũi tên thì sổ xuống bảng "Chuyến của bạn", nằm đè lên phần dưới: tối đa ba chuyến, mỗi dòng có ảnh, điểm đến và trạng thái ("Đang đi, ngày 2", "Còn 6 ngày", "Có phương án, chưa chọn", "AI đang xếp lịch", "Đã đi, 12/09/2026"), cuối bảng là "Tạo chuyến mới". Nhiều hơn ba chuyến thì có thêm "Xem tất cả" mở Hành trình. Thứ tự: đang đi, sắp đi gần nhất, bản nháp, đã đi. Bấm mũi tên lần nữa, chạm ra ngoài hoặc nút Back thì đóng.
- Chạm vào chữ trong ô thì mở trang tìm toàn màn, có nút quay lại, bàn phím, nút xoá chữ. Kết quả lọc ngay khi gõ, chia nhóm Chuyến của bạn, Điểm đến, Lịch trình gợi ý. Gõ không dấu vẫn tìm được.
- **Đang có bản nháp**: thẻ "Làm tiếp chuyến {điểm đến}" với đúng việc còn thiếu: "Chọn phương án" hoặc "Tạo lịch trình". Có phương án chờ chọn thì thẻ viền nét đứt, có nón lá; không ghi số phương án vì danh sách chuyến không trả về.
- **Sắp đi**: thẻ ảnh lớn của chuyến gần nhất, ngày đi, "Còn {n} ngày", điểm đầu tiên kèm giờ; có bản nháp thì một dòng nhỏ bên dưới.
- **Đang đi**: tiêu đề "Ngày {n} ở {điểm đến}", thẻ điểm tiếp theo (giờ, tên, thời gian di chuyển từ điểm trước theo lịch), nhãn giờ mở cửa nếu chưa rõ, hai nút "Xem bản đồ" và "Lịch hôm nay", rồi danh sách "Sau đó" nối bằng nét liền. Ảnh trên thẻ là ảnh điểm đến, không ghi tên địa điểm lên ảnh.
- **Đang đi, hết lịch hôm nay**: tiêu đề "Hôm nay đã xong", thẻ điểm đầu tiên của ngày mai, nút "Xem lịch ngày mai". Ngày cuối thì không có thẻ này.
- **Chỉ có chuyến đã qua**: như người mới, tiêu đề là "Đi đâu tiếp?".
- Cuối màn: dải "Nơi tham quan ở {điểm đến}" theo điểm đến của chuyến đang hiện, trừ khi đang đi và ở dạng người mới.

## Component
`BottomNav`, `SearchField`, `Mascot`, `Avatar`, `TripCard`, `PlaceTile`, `LegRow`, `ActivityRow`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương đúng hình thẻ lớn và dải địa điểm | Không có |
| Rỗng | Dạng người mới, không phải màn trống | Hỏi trợ lý AI hoặc chọn một gợi ý |
| Tìm không có kết quả | "Chưa có nơi này. Hiện có sáu điểm đến:" và sáu điểm đến để chọn | Chọn một điểm đến |
| AI đang tạo | Tiêu đề "Đang lên lịch cho bạn", thẻ viền nét đứt có "AI đang xếp lịch" và thanh bốn đoạn theo `stage`, bấm vào thì về Chờ tạo lịch trình | Mở |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Chọn dạng | Ngày đi, ngày về so với hôm nay; `hasItinerary`; `planning` | Nhiều chuyến thì lấy chuyến đang đi, rồi chuyến có ngày đi gần nhất |
| Điểm tiếp theo | Hoạt động đầu tiên hôm nay có giờ bắt đầu sau lúc này | Hết hoạt động trong ngày thì hiện "Hôm nay đã xong" |
| Lịch trình gợi ý | Đặt sẵn trong app: điểm đến, số ngày, sở thích (`Interest`) | Không áp dụng |
| Banner | Ba tấm đặt sẵn trong app, ảnh điểm đến có sẵn, không quảng cáo | Không áp dụng |
| Ô tìm | Lọc trong app trên `GET /destinations`, các lịch trình gợi ý và danh sách chuyến đã tải | Không tải được điểm đến thì chỉ tìm trong phần còn lại |
| Chuyến của bạn | Danh sách chuyến (`TripSummary`) đã dùng để chọn dạng Trang chủ | Không tải được thì ẩn mũi tên, ô tìm vẫn dùng được |
| Kiểu đi | Tám giá trị `Interest` của backend | Không áp dụng |
| Ảnh điểm đến | Có sẵn trong app | Không áp dụng |
| Dải địa điểm | Địa điểm loại tham quan, theo thứ tự trả về | Không tải được thì ẩn dải, phần trên vẫn dùng được |

## Tiêu chí hiển thị
- Người mới mở Trang chủ → thấy Trợ lý AI, banner và "Bạn thích kiểu đi nào?" mà không phải cuộn ở cỡ chữ thường.
- Người mới để yên 5 giây → banner chuyển sang tấm kế.
- Người mới bấm nút dừng trên banner → banner đứng yên, nút đổi thành chạy.
- Người mới bấm thẻ "Đà Lạt 3 ngày" → mở biểu mẫu đã chọn Đà Lạt và hai sở thích, chọn ngày đi thì ngày về tự đề xuất đủ 3 ngày.
- Người mới bấm bất kỳ chỗ nào trên thẻ Trợ lý AI → mở Trò chuyện với AI, con trỏ ở sẵn trong ô nhập.
- Người đã có chuyến gõ "da" vào ô tìm → thấy Đà Nẵng và Đà Lạt, bấm Đà Lạt ở nhóm Điểm đến thì mở biểu mẫu đã chọn Đà Lạt.
- Người mới bấm nhóm "Biển" → mở biểu mẫu đã chọn sở thích Biển, điểm đến còn trống.
- Người dùng có ba chuyến bấm mũi tên ở ô tìm → thấy ba chuyến và "Tạo chuyến mới"; bấm Đà Lạt thì mở lịch trình Đà Lạt.
- Người chưa có chuyến nào → thấy thẻ Trợ lý AI, không có ô tìm.
- Người dùng mở app vào ngày 2 của chuyến → thấy ngay điểm tiếp theo và giờ, không phải mở chuyến.
- Người dùng có một bản nháp và một chuyến sắp đi → thấy chuyến sắp đi ở thẻ lớn, bản nháp là dòng nhỏ bên dưới.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-51 | Khung chính |
| SCR-APP-51b | Người mới |
| SCR-APP-51c | Có phương án chờ chọn |
| SCR-APP-51d | AI đang xếp lịch |
| SCR-APP-51e | Đang đi |
| SCR-APP-51f | Đang đi, hết lịch hôm nay |
| SCR-APP-51g | Đang tải |
| SCR-APP-51i | Sắp đi, mở danh sách chuyến |

## Ghi chú
- Chưa có mục Tin tức (BRD và backend chưa có), Nơi nổi bật (chưa có ảnh, điểm đánh giá), Cộng đồng và thời tiết (M3).
- Màn Thông báo mở từ nút chuông chưa có trong danh sách màn và backend. Chưa chốt thì chuông không có chấm báo mới (DQ-31).
- Ô tìm chỉ tìm chuyến của mình, nơi đi và gợi ý có sẵn, không gửi cho AI.
- Trò chuyện với AI chưa có ở backend; BRD mới có chatbot sửa lịch trình (FR-ATP-31), chưa có hỏi đáp địa điểm (DQ-32). Trong lúc chờ: bấm thẻ mở Biểu mẫu chuyến đi. Không có nút micro: nói thay gõ dùng micro sẵn trên bàn phím, app khỏi xin quyền ghi âm.
- Không dùng GPS để tính điểm tiếp theo.
- Tên người dùng chờ backend: `GET /account/me` chưa trả tên, đăng ký bằng email chưa hỏi tên (DQ-30). Chưa có tên thì chỉ hiện lời chào, không lấy phần đầu email làm tên. Tên dài thì cắt bằng dấu ba chấm.
