# RD-13 · Đi cùng nhau

| | |
|---|---|
| Loại | Màn có hàng tab (Thành viên, Bình chọn, Hoạt động, Quản lý), kèm tấm trượt và hộp thoại. Màn riêng: Bình chọn mới, Mở bằng mã hoặc link ⟨Δ 01/01 TASK-235⟩ |
| Tính năng | FL-27 · OnDetour: OFL-30, OFL-31 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 |
| Backend | Một phần. Thành viên, vai trò, lời mời, mã tham gia, yêu cầu vào: `collab-api.md` v0.1 ⟨Δ 31/12 TASK-231, 232, 233⟩. Bình chọn, nhật ký thay đổi chưa có endpoint. Đưa nơi thắng vào lịch dùng `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`; tính chi phí theo số người dùng `PATCH /api/app/v1/trip/trips/{tripId}` (`travelerCount`) |
| Export | [`rd-13-di-cung-nhau.png`](../exports/screens/rd-13-di-cung-nhau.png) · [`rd-13-di-cung-nhau@states.png`](../exports/screens/rd-13-di-cung-nhau@states.png) |
| Bản chạy thử | [`prototype/index.html?man=13`](../prototype/index.html?man=13) · mã `../prototype/man-13.js` |

## Đi vào và đi ra

- Vào: Quản lý chuyến đi (RD-11), menu ba chấm của lịch trình mục "Thành viên" (RD-63), dải báo "hai người cùng sửa" trên lịch trình. Tham gia bằng mã, mở chuyến bằng link: "Nhập mã hoặc dán link" ở Chuyến đi của tôi (RD-11), "Tham gia chuyến đi" ở nút giữa, "Nhập mã chuyến đi" ở thẻ Yêu cầu của Thông báo (RD-05) ⟨Δ 01/01 TASK-235⟩.
- Ra: tab "Quản lý" về RD-11 Quản lý chuyến đi. Xem trang cá nhân của thành viên mở RD-08. Bấm một dòng nhật ký mở đúng ngày ở lịch trình hoặc tab Chi tiêu, Bình chọn. Gửi yêu cầu vào chuyến xong về RD-11.

## Bố cục

Phần đầu chung: thanh trên có nút quay lại và tên chuyến; hàng tab "Thành viên", "Bình chọn" (chỉ khi đã có lịch trình), "Hoạt động" (có chấm đỏ khi có việc cần xem), "Quản lý". Chưa có Bình chọn và Hoạt động ở máy chủ thì không hiện hàng tab, màn chỉ có phần Thành viên ⟨Δ 31/12⟩.

Tab Thành viên, từ trên xuống:
- Người xin vào: mỗi người một khối có ảnh đại diện, "{tên} muốn tham gia chuyến đi", hai nút "Từ chối" và "Đồng ý".
- Danh sách thành viên: dòng đầu là "Bạn" với vai trò "Trưởng nhóm", "Người sửa" hoặc "Người xem". Người khác: tên, dòng phụ "{vai trò}, @{tên người dùng}" hoặc "Chưa có tài khoản" ⟨Δ 31/12, theo `collab-api` §3.6⟩.
- Số thành viên lớn hơn số người đang tính chi phí: khối "Chi phí đang tính cho {n} người", nút "Tính cho {m} người" (chỉ trưởng nhóm). Còn phương án đang tạo hoặc chờ chọn thì hỏi trước: "Tính lại cho {m} người?", "Phương án đang tạo hoặc đang chờ chọn sẽ bị bỏ.", "Huỷ", "Tính lại". Xong: "Chi phí tính cho {m} người" kèm "Hoàn tác".
- Mục "Đã mời", dòng phụ "Chưa nhận lời thì chưa xem được lịch trình": tên và trạng thái "Chờ trả lời", "Đã từ chối", "Lời mời đã hết hạn".
- "Rời chuyến đi", chữ đỏ, cuối danh sách: Người sửa, Người xem ⟨Δ 31/12⟩.
- Nút nổi "Thêm người" (chỉ trưởng nhóm) mở tấm ba mục: "Người chưa có tài khoản", "Mời bằng tên người dùng", "Mời bằng mã".

Các tấm của tab Thành viên:
- "Thêm người chưa có tài khoản": câu phụ "Để chia tiền và tính số người. Người này không xem được chuyến đi.", ô "Tên" (tối đa 30 ký tự), nút "Thêm".
- "Mời ai đi cùng?": ô tìm "Tên hoặc tên người dùng", hàng chip "Vai trò" gồm "Người xem" (chọn sẵn), "Người sửa" ⟨Δ 31/12⟩; mỗi kết quả có tên, "@{tên người dùng}" và nút "Mời", hoặc chữ "Đã tham gia", "Đã mời". Chưa gõ, hoặc chữ chưa phải tên người dùng: người đang theo dõi, không có ai thì "Gõ đúng tên người dùng để tìm."
- "Mời bằng mã": câu phụ "Ai nhập mã này cũng cần bạn đồng ý mới vào được", mã 6 ký tự cỡ lớn, "Dùng được trong {n} ngày" theo hạn máy chủ trả, nút "Sao chép", "Gửi mã", nút chữ "Đổi mã khác".
- Bấm một thành viên: tên, "@{tên người dùng}" hoặc "Chưa có tài khoản"; nút "Xem trang cá nhân" hoặc "Mời vào chuyến đi"; nút đỏ "Đưa ra khỏi chuyến" hoặc "Bỏ khỏi chuyến". Trưởng nhóm xem người có tài khoản thì có thêm ⟨Δ 31/12⟩: mục "Vai trò" với "Người xem" · "Chỉ xem lịch trình" và "Người sửa" · "Sửa được lịch trình", vai trò đang có được đánh dấu; "Chuyển quyền trưởng nhóm". Câu "Đang có tên trong khoản chi nên chưa bỏ được." chờ máy chủ báo ai có khoản chi.
- Bấm một lời mời: nút "Nhắc lại" hoặc "Mời lại", nút đỏ "Thu hồi lời mời" hoặc "Xoá khỏi danh sách".

Tab Bình chọn:
- Mỗi bình chọn một thẻ: câu hỏi, dòng "{x}/{n} người đã bầu", "Mọi người đã bầu" hoặc "Đã đóng".
- Mỗi lựa chọn là một hàng bấm được: ảnh nơi (chưa có ảnh thì icon theo loại), tên, nhãn "Bạn chọn" hoặc "Được chọn", ảnh nhỏ của người đã bầu, số phiếu. Nền hàng tô theo tỉ lệ phiếu.
- Chân thẻ: "Đóng bình chọn" (mờ khi chưa ai bầu); đã đóng thì "Đưa vào lịch", hoặc dòng "Đã có trong ngày {n}", "Đã chọn làm nơi ở".
- Bình chọn đang mở xếp trước, đã đóng xếp sau. Nút nổi "+" mở Bình chọn mới.

Bình chọn mới (màn riêng): nút đóng, tiêu đề "Bình chọn mới"; ô câu hỏi gợi ý "Mình đi đâu?", "Mình ăn ở đâu?" hoặc "Mình ở đâu?" theo loại; ba chip loại; ô "Tìm hoặc gõ tên nơi"; hàng chip nơi đã chọn (bấm để bỏ); danh sách nơi có dấu tích; gõ tên chưa có thì dòng "Dùng “{tên}”". Nút chân màn "Chọn ít nhất 2 nơi" (mờ) hoặc "Gửi bình chọn, {n} nơi".

Tab Hoạt động:
- Hai người cùng sửa một nơi: khối "Hai người cùng sửa giờ", "{tên nơi}, ngày {n}. Bạn giữ bản nào?", hai nút "Của bạn" và "Của {tên}", mỗi nút ghi giờ bắt đầu và "tới {giờ kết thúc}".
- Nhật ký chia theo ngày ("Hôm nay", "Hôm qua"): ảnh người làm, tên, việc đã làm (vd "đã thêm Bán đảo Sơn Trà vào ngày 3"), giờ.

Trên lịch trình (RD-63): dải "{tên nơi}: hai người cùng sửa", "Chọn bản muốn giữ", bấm mở tab Hoạt động.

Mở bằng mã hoặc link (màn riêng) ⟨Δ 01/01 TASK-235, Sang chốt; bản trước: "Tham gia chuyến đi", chỉ nhận mã⟩: "Nhập mã tham gia, hoặc dán link chuyến đi bạn được gửi.", ô "Mã hoặc link" (gợi ý "Mã 6 ký tự hoặc link"), nút biểu tượng "Dán" trong ô, dòng lỗi dưới ô, một nút chính:
- Ô trống: "Tiếp tục" mờ.
- Mã: tự viết hoa, "Gửi yêu cầu", mờ khi chưa đủ 6 ký tự.
- Link chia sẻ chuyến: một dòng, giữ nguyên hoa thường, "Mở chuyến" mở RD-10 (trạng thái "Mở từ link").
- Bấm "Dán" mà không có mã, không có link chuyến: "Không thấy mã hoặc link chuyến đi trong phần vừa dán.", ô giữ như cũ.

## Component

`AppBar`, `Tabs`, `Members`, `Avatar`, `ListRow`, `Button`, `IconButton`, `BottomSheet`, `Dialog`, `Snackbar`, `TextField`, `SearchField`, `ChipGroup`, `PlaceRow`, `StateView`, `Mascot`, `Banner`.
Chưa có trong MASTER: nút nổi và menu ba mục, thẻ bình chọn có thanh tỉ lệ phiếu, khối chọn bản giữ lại khi hai người cùng sửa, dòng nhật ký thay đổi, ô nhập mã 6 ký tự, khối hiện mã mời.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chỉ có mình | "Rủ thêm người đi cùng", "Mọi người cùng sửa lịch, bình chọn và chia tiền." | Nút thêm người |
| Có người xin vào | Khối xin vào trên đầu danh sách | "Đồng ý": snackbar "{tên} đã vào chuyến". "Từ chối": "Đã từ chối {tên}" kèm "Hoàn tác", hết thời gian hoàn tác mới gửi |
| Đổi vai trò ⟨Δ 31/12⟩ | "{tên} giờ là {vai trò}" | "Hoàn tác" |
| Chuyển quyền ⟨Δ 31/12⟩ | "Chuyển quyền trưởng nhóm cho {tên}?", "{tên} sẽ quyết định ai được vào và sửa chuyến. Bạn thành Người sửa. Bài chia sẻ của chuyến chuyển về Riêng tư." Xong: "{tên} giờ là Trưởng nhóm" | "Huỷ", "Chuyển quyền" |
| Lời mời đã gửi ⟨Δ 31/12⟩ | "Đã gia hạn lời mời của {tên}" (nhắc lại), "Đã mời {tên}" (mời lại), "Đã thu hồi lời mời", "Đã xoá" | Không có |
| Không tìm thấy người | "Không tìm thấy người này", "Kiểm tra lại tên người dùng, hoặc mời bằng mã." | Sửa chữ tìm |
| Trùng tên khi thêm | Dưới ô: "Đã có người tên này." | Sửa tên |
| Đổi mã | Trong tấm: "Mã cũ không dùng được nữa" | Không có |
| Đưa ra khỏi chuyến | Hộp thoại "Đưa {tên} ra khỏi chuyến?", "{tên} sẽ không xem và sửa được lịch trình nữa." ("Tên vẫn còn trong các khoản chi." chờ máy chủ báo ai có khoản chi). Người chưa có tài khoản: "Bỏ {tên}?", "Tên này sẽ không còn trong chuyến đi." | "Huỷ", "Đưa ra" hoặc "Bỏ". Xong: "Đã bỏ {tên} khỏi chuyến" |
| Chưa có bình chọn | "Chưa có bình chọn nào", "Đưa vài nơi lên để cả nhóm cùng chọn." | Nút "+" |
| Hoà phiếu | Tấm "Đang hoà phiếu", "Trưởng nhóm chọn giúp nhé", các nơi bằng phiếu | Bấm một nơi để đóng |
| Đã đóng | Hàng thắng có nhãn "Được chọn", các hàng khoá | "Đưa vào lịch". Bữa ăn trong ngày thì thay vào bữa tối ngày đó: "Bữa tối ngày {n}: {tên}" kèm "Hoàn tác" |
| Chưa có hoạt động | "Chưa có hoạt động", "Những gì người khác thêm hoặc sửa trong chuyến sẽ hiện ở đây." | Không có |
| Chọn bản giữ lại | Snackbar "Đã giữ bản của bạn" hoặc "Đã dùng bản của {tên}" | "Hoàn tác" |
| Mã sai | "Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé.", "Bạn đã ở trong chuyến này.", "Bạn đã gửi yêu cầu, đang chờ {tên}." | Sửa mã |
| Đã gửi yêu cầu | Về RD-11, snackbar "Đã gửi yêu cầu tới {tên}"; dòng chờ trên danh sách, bấm mở tấm có "Thu hồi yêu cầu" | Thu hồi |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thành viên, vai trò, tên người dùng | `GET /trip/trips/{tripId}/members` | Vai trò lạ: "chưa xác định" |
| Lời mời, người xin vào, mã chuyến | Cùng endpoint trên; mã từ `POST …/join-code` | Không phải trưởng nhóm: ẩn mục |
| Số người đang tính chi phí | `Trip.travelerCount` | `null`: coi như 1 người, như nhãn "Tạm tính 1 người" |
| Lựa chọn bình chọn | Tên và loại nơi từ `place-api.md` (`Place.name`, `Place.type`); phiếu bầu chưa có trong contract | Nơi gõ tay chỉ có tên, icon ghim |
| Đưa vào lịch | `PUT .../itinerary/activities` | Lưu lỗi thì giữ thẻ như cũ, có "Thử lại" |
| Nhật ký, bản sửa trùng | Chưa có trong contract. Hiện chỉ có `409` khi lệch `version` | Ẩn khối |

## Tiêu chí hiển thị

- Trưởng nhóm có người xin vào bằng mã → khối xin vào nằm trên đầu tab Thành viên, bấm "Đồng ý" thì người đó vào danh sách thành viên.
- Thành viên bấm lại lựa chọn mình đã bầu → phiếu bị bỏ; bấm lựa chọn khác → phiếu chuyển sang lựa chọn đó.
- Trưởng nhóm đóng bình chọn đang hoà → hiện tấm "Đang hoà phiếu", chưa đóng cho tới khi chọn một nơi.
- Hai người cùng sửa giờ một nơi → không bản nào bị ghi đè; người dùng thấy dải báo trên lịch trình và chọn bản giữ lại.
- Người dùng nhập mã chưa đủ 6 ký tự → nút "Gửi yêu cầu" mờ.
- Người dùng dán tin nhắn có link chia sẻ chuyến → ô chỉ còn link, nút thành "Mở chuyến" ⟨Δ 01/01 TASK-235⟩.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-13 | Thành viên và lời mời |
| RD-13b | Ba cách thêm người |
| RD-13c | Mời bằng tên người dùng |
| RD-13d | Mời bằng mã |
| RD-13e | Bình chọn |
| RD-13f | Hoà phiếu |
| RD-13g | Đã đóng, đưa vào lịch |
| RD-13h | Tạo bình chọn |
| RD-13i | Hoạt động, hai người cùng sửa |
| RD-13k | Xin vào chuyến bằng mã, mở chuyến bằng link |
| RD-13l | Chờ được đồng ý |
| RD-13m | Lịch trình báo hai người cùng sửa |

## Ghi chú

- Phần ngoài mô tả FL-27, lấy từ OnDetour: thêm người chưa có tài khoản, xin vào bằng mã, nhật ký thay đổi (OFL-30, OFL-31).
- Cách giải quyết khi hai người cùng sửa còn chờ Q-09 (feature-list). Mockup chọn: không ghi đè, người dùng chọn bản giữ lại. MASTER §5 hiện ghi "Không ghi đè. Báo vừa được sửa ở thiết bị khác".
- Chia tiền giữa thành viên nằm ở RD-22. Bình chọn cũng gửi được từ trò chuyện của chuyến (RD-03).
- Mã mời 6 ký tự, hạn 7 ngày theo `collab-api.md` §1.3, §2.4. Vào chuyến thì mặc định là Người xem (`collab-api` §1.4).
