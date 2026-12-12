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
- Ra: Thanh Trợ lý AI mở Trò chuyện với AI (SCR-APP-15). Nút mũi tên xuống trên thanh sổ xuống lịch sắp tới, trong đó nút "Theo dõi lịch trình" mở Lịch trình đúng ngày đang hiện. Thẻ chuyến: chuyến đã có lịch thì mở Lịch trình, chưa chọn phương án thì mở So sánh phương án, đang xếp lịch thì mở Chờ tạo lịch trình. "Xem tất cả" mở Hành trình. Banner, nhóm sở thích và thẻ lịch trình gợi ý mở Biểu mẫu chuyến đi với phần tương ứng đã điền sẵn, đổi được hết. Avatar: Tài khoản.

## Bố cục
Từ trên xuống:
- Đầu màn: avatar bên trái, cạnh đó là lời chào theo buổi và tên người dùng, nút chuông Thông báo bên phải, câu hỏi lớn ở dòng dưới. Cuộn thì thu thành thanh nhỏ: avatar, tiêu đề, chuông.
- **Bố cục chuẩn** là khung SCR-APP-51b, mọi dạng đều theo: đầu màn, thanh Trợ lý AI, một thẻ ảnh lớn, "Bạn thích kiểu đi nào?", "Lịch trình gợi ý". Người mới thì thẻ ảnh lớn là banner; đã có chuyến thì là thẻ chuyến, ảnh cao bằng banner.
- **Tiêu đề** chỉ có hai câu: "Bạn muốn đi đâu?" cố định cho mọi dạng; riêng lúc đang đi (kể cả khi đã hết lịch hôm nay) là "Ngày {n} ở {điểm đến}". Trạng thái chuyến do thẻ chuyến nói, tiêu đề không lặp lại. Câu cố định để trong tệp chuỗi của app.
- **Người mới** (không có chuyến nào): chỗ thẻ ảnh lớn là banner, không có mục "Chuyến của bạn".
- Mục 1 Trợ lý AI: thanh xanh một hàng, cao 64, bo tròn hai đầu, nền chuyển từ blue-600 sang blue-700. Bên trái là nhân vật trong khung tròn trắng 46; giữa là "Hỏi trợ lý AI" và dòng phụ "Lên lịch, tư vấn địa điểm"; bên phải là mũi tên trong khung tròn mờ. Người mới thì cả thanh là một nút, mở Trò chuyện với AI. Nhân vật chỉ chào một lần khi mở màn.
- Mục 2 Banner, chỉ ở dạng người mới: ba tấm đặt sẵn, thêm một tấm chiến dịch đứng đầu khi đang có chiến dịch; tự chạy, 5 giây một tấm, hết tấm cuối thì về tấm đầu. Có chấm vị trí và nút dừng. Ba tấm đặt sẵn, mỗi tấm mở biểu mẫu đã điền sẵn: "Cuối tuần đi biển?" (Vũng Tàu, 2 ngày), "Ăn gì ở Hội An?" (Hội An, Ẩm thực), "Hai ngày ở Hà Nội" (Hà Nội, 2 ngày, Văn hoá, lịch sử). Người dùng vuốt hoặc bấm dừng thì thôi tự chạy. Banner ra khỏi màn thì tạm nghỉ. Điện thoại tắt hiệu ứng thì không tự chạy, vẫn vuốt được.
- **Banner chiến dịch** khi đã có chuyến mà chưa đi (51, 51c, 51d, 51j): nằm ngay dưới thẻ chuyến, trên "Bạn thích kiểu đi nào?", cao 96, đứng yên, một tấm, góc phải có nút đóng 48. Không có chiến dịch thì không có chỗ này, không để khoảng trống. Đã đóng thì không hiện lại trong chiến dịch đó. Đang đi (51e, 51f) thì không hiện.
- Mục 3 "Bạn thích kiểu đi nào?": tám nhóm sở thích, bốn cột hai hàng, mỗi nhóm một biểu tượng và tên: Biển, Thiên nhiên, Ẩm thực, Văn hoá, lịch sử, Chụp ảnh, Mua sắm, Vui chơi, Nghỉ dưỡng.
- Mục 4 Lịch trình gợi ý: thẻ ảnh trượt ngang, mỗi thẻ có số ngày, nơi đi, hai sở thích. Không ghi giá, không nón lá, không nét đứt vì đây là ý tưởng đặt sẵn, không phải kết quả AI.
- **Đã có lịch sắp tới hoặc đang đi**: bên phải thanh Trợ lý AI, mũi tên sang phải thay bằng nút tròn 48 có mũi tên xuống, nền trắng mờ; khi mở thì nền trắng, mũi tên xanh quay lên. Không có chữ trên nút, trình đọc màn hình đọc "Lịch sắp tới". Phần còn lại của thanh vẫn mở Trò chuyện với AI. Chưa có lịch nào (người mới, chưa chọn phương án, AI đang xếp) thì giữ mũi tên như SCR-APP-51b.
- **Đã có chuyến** (mọi dạng dưới đây): dưới thanh Trợ lý AI là tiêu đề "Chuyến của bạn", bên phải là "Xem tất cả"; dưới đó là thẻ chuyến.
- Bấm mũi tên xuống thì sổ xuống bảng lịch sắp tới, nằm đè lên phần dưới: tên ngày ("Vũng Tàu, ngày 1", "Hôm nay, ngày 2 ở Vũng Tàu", "Ngày mai, ngày 3 ở Vũng Tàu"), ngày tháng, tối đa ba điểm (giờ, biểu tượng loại, tên) nối bằng nét liền, cuối bảng là nút "Theo dõi lịch trình". Đang đi thì bắt đầu từ điểm kế tiếp, có chữ "Tiếp theo". Bấm lần nữa, chạm ra ngoài hoặc nút Back thì đóng.
- **Đang có bản nháp**: thẻ chuyến với đúng việc còn thiếu: "Chọn phương án" hoặc "Tạo lịch trình". Có phương án chờ chọn thì thẻ viền nét đứt, có nón lá; không ghi số phương án vì danh sách chuyến không trả về.
- **Sắp đi**: thẻ ảnh lớn của chuyến gần nhất, ngày đi, "Còn {n} ngày", điểm đầu tiên kèm giờ. Không hiện bản nháp, xem bản nháp ở Hành trình qua "Xem tất cả".
- **Đang đi**: thẻ điểm tiếp theo (giờ, tên, thời gian di chuyển từ điểm trước theo lịch), nhãn giờ mở cửa nếu chưa rõ, hai nút "Xem bản đồ" và "Lịch hôm nay". Các điểm còn lại trong ngày không liệt kê ở đây, xem bằng "Lịch hôm nay" hoặc mũi tên xuống trên thanh Trợ lý AI. Ảnh trên thẻ là ảnh điểm đến, không ghi tên địa điểm lên ảnh.
- **Đang đi, hết lịch hôm nay**: thẻ điểm đầu tiên của ngày mai, nút "Xem lịch ngày mai". Ngày cuối thì không có thẻ này.
- **Chỉ có chuyến đã qua**: như người mới.

## Component
`BottomNav`, `Mascot`, `Avatar`, `TripCard`, `LegRow`, `ActivityRow`, `Button`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương theo bố cục chuẩn: thanh Trợ lý AI, thẻ ảnh lớn, tám ô sở thích | Không có |
| Rỗng | Dạng người mới, không phải màn trống | Hỏi trợ lý AI hoặc chọn một gợi ý |
| AI đang tạo | Thẻ viền nét đứt có "AI đang xếp lịch" và thanh bốn đoạn theo `stage`, bấm vào thì về Chờ tạo lịch trình | Mở |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Chọn dạng | Ngày đi, ngày về so với hôm nay; `hasItinerary`; `planning` | Nhiều chuyến thì lấy chuyến đang đi, rồi chuyến có ngày đi gần nhất |
| Điểm tiếp theo | Hoạt động đầu tiên hôm nay có giờ bắt đầu sau lúc này | Hết hoạt động trong ngày thì hiện thẻ điểm đầu tiên của ngày mai |
| Lịch trình gợi ý | Đặt sẵn trong app: điểm đến, số ngày, sở thích (`Interest`) | Không áp dụng |
| Banner đặt sẵn | Ba tấm trong app, ảnh điểm đến có sẵn | Không áp dụng |
| Banner chiến dịch | Từ máy chủ: ảnh, tiêu đề, dòng phụ, nơi mở tới, ngày bắt đầu, ngày kết thúc. Backend chưa có (DQ-33) | Không tải được hoặc ngoài ngày chiến dịch thì ẩn |
| Chuyến của bạn | Danh sách chuyến (`TripSummary`) đã dùng để chọn dạng Trang chủ | Không tải được thì ẩn mục này, phần còn lại vẫn dùng được |
| Lịch sắp tới | Các hoạt động của ngày gần nhất chưa xong trong lịch trình đã chọn của chuyến đang đi hoặc sắp đi gần nhất | Hoạt động chưa có giờ thì ghi "chưa xác định"; không tải được lịch trình thì thanh trở về mũi tên như người mới |
| Kiểu đi | Tám giá trị `Interest` của backend | Không áp dụng |
| Ảnh điểm đến | Có sẵn trong app | Không áp dụng |

## Tiêu chí hiển thị
- Người mới mở Trang chủ → thấy Trợ lý AI, banner và "Bạn thích kiểu đi nào?" mà không phải cuộn ở cỡ chữ thường.
- Người mới để yên 5 giây → banner chuyển sang tấm kế.
- Người mới bấm nút dừng trên banner → banner đứng yên, nút đổi thành chạy.
- Người sắp đi mở Trang chủ khi đang có chiến dịch → thấy banner chiến dịch dưới thẻ chuyến; bấm nút đóng thì banner mất, mở lại app cũng không hiện lại.
- Người đang đi mở Trang chủ khi đang có chiến dịch → không thấy banner chiến dịch.
- Người mới bấm thẻ "Đà Lạt 3 ngày" → mở biểu mẫu đã chọn Đà Lạt và hai sở thích, chọn ngày đi thì ngày về tự đề xuất đủ 3 ngày.
- Người mới bấm bất kỳ chỗ nào trên thanh Trợ lý AI → mở Trò chuyện với AI, thấy ba câu gợi ý; chạm ô nhập mới bật bàn phím.
- Người mới bấm nhóm "Biển" → mở biểu mẫu đã chọn sở thích Biển, điểm đến còn trống.
- Người dùng sắp đi Vũng Tàu bấm mũi tên xuống → thấy các điểm của ngày 1 kèm giờ và nút "Theo dõi lịch trình"; bấm nút thì mở Lịch trình ở ngày 1.
- Người dùng đang đi ngày 2 bấm mũi tên xuống lúc 09:30 → điểm đầu bảng là điểm 10:30, có chữ "Tiếp theo".
- Người dùng có lịch bấm phần chữ của thanh Trợ lý AI → mở Trò chuyện với AI, không mở bảng lịch.
- Người chưa có chuyến nào → thấy banner, không có mục "Chuyến của bạn".
- Người đã có chuyến mở Trang chủ ở bất kỳ dạng nào → thấy thanh Trợ lý AI ngay dưới tiêu đề, giống người mới.
- Người dùng mở app vào ngày 2 của chuyến → thấy ngay điểm tiếp theo và giờ, không phải mở chuyến.
- Người dùng có một bản nháp và một chuyến sắp đi → chỉ thấy chuyến sắp đi; bấm "Xem tất cả" thì thấy cả bản nháp.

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
| SCR-APP-51j | Sắp đi, mở lịch sắp tới |
| SCR-APP-51k | Đang đi, mở lịch hôm nay |

## Ghi chú
- Banner chiến dịch chỉ quảng bá chính app này. Nhận quảng cáo cho bên khác phải xét lại khai báo trên Google Play và quy định ghi nhãn quảng cáo. M1 không thu analytics nên app không đếm lượt xem, lượt bấm.
- Chưa có mục Tin tức (BRD và backend chưa có), Nơi nổi bật (chưa có ảnh, điểm đánh giá), Cộng đồng và thời tiết (M3).
- Màn Thông báo mở từ nút chuông chưa có trong danh sách màn và backend. Chưa chốt thì chuông không có chấm báo mới (DQ-31).
- Trang chủ không có ô tìm. Tìm địa điểm ở Khám phá.
- Trò chuyện với AI chưa có ở backend; BRD mới có chatbot sửa lịch trình (FR-ATP-31), chưa có hỏi đáp địa điểm (DQ-32). Trong lúc chờ: bấm thanh này mở Biểu mẫu chuyến đi. Không có nút micro: nói thay gõ dùng micro sẵn trên bàn phím, app khỏi xin quyền ghi âm.
- Không dùng GPS để tính điểm tiếp theo.
- Tên người dùng chờ backend: `GET /account/me` chưa trả tên, đăng ký bằng email chưa hỏi tên (DQ-30). Chưa có tên thì chỉ hiện lời chào, không lấy phần đầu email làm tên. Tên dài thì cắt bằng dấu ba chấm.
