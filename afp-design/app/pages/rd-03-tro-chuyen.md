# RD-03 · Trò chuyện

| | |
|---|---|
| Loại | Tab (mục "Cộng đồng" ở thanh điều hướng đáy), kèm màn cuộc trò chuyện, tấm trượt, menu và hộp thoại |
| Tính năng | FL-27 · OnDetour: OFL-26, OFL-28, OFL-33 |
| Giai đoạn | FL-27: GĐ3 |
| Mã BRD | BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 |
| Backend ⟨Δ 30/12 TASK-136⟩ | Nhắn riêng đã có: `chat-api.md` v0.1. Chưa có: nhóm chuyến, bình chọn, La Cà trong nhóm, tin đến tức thì, "Hoàn tác" thu hồi, "Xoá cuộc trò chuyện", báo cáo từng tin, tìm trong một cuộc |
| Export | [`rd-03-tro-chuyen.png`](../exports/screens/rd-03-tro-chuyen.png) · [`rd-03-tro-chuyen@states.png`](../exports/screens/rd-03-tro-chuyen@states.png) |
| Bản chạy thử | [`prototype/index.html?man=03`](../prototype/index.html?man=03) · mã `../prototype/man-03.js` |
| Mockup ⟨Δ 30/12 TASK-187⟩ | `travel-connect/spikes/design/rd-03-tim-ban-be.html` (Sang duyệt 30/12/2026): thanh trên của danh sách và màn Tìm bạn bè. Ảnh Export và bản chạy thử ở trên chưa có phần này. ⟨Δ 01/01 TASK-187⟩ Mockup còn ô "@" và cách tìm đúng cả tên người dùng; phần chữ ở file này thắng |

## Đi vào và đi ra
- Vào: mục "Cộng đồng" ở thanh điều hướng đáy. Nhóm chat từ một chuyến đi (RD-11). "Nhắn tin" ở trang người khác (RD-08). Gửi bài hoặc nơi từ RD-09, RD-10, RD-60. Dòng tin nhắn ở Thông báo (RD-05).
- Ra ⟨Δ 30/12 TASK-187⟩: icon "Tìm bạn bè" mở màn Tìm bạn bè; chạm người tìm thấy mở trang người khác (RD-08). Tìm không ra chính mình ⟨Δ 01/01 TASK-187⟩.
- Ra: dòng "La Cà" mở Trợ lý AI riêng (RD-28). Dòng "La Cà · {điểm đến}, {ngày đi}" mở cuộc La Cà của chuyến đó (RD-28) ⟨Δ 31/12 TASK-209⟩. Trong cuộc trò chuyện: "Mở lịch trình" (RD-63), "Thành viên" (RD-13), "Xem trang cá nhân" (RD-08), thẻ nơi (RD-06), thẻ check-in (RD-09), thẻ chuyến (RD-10), nút "Xem chi tiêu" (RD-22). Mở lại cuộc đang có ở phía dưới thì quay về đó, không chồng thêm.

## Bố cục
Danh sách, thanh trên ⟨Δ 30/12 TASK-187⟩: tiêu đề "Trò chuyện", icon bạn bè "Tìm bạn bè", icon "Nhắn tin mới". Ngay dưới là ô "Tìm tên hoặc tin nhắn" luôn hiện, thay icon kính lúp (nền trắng, bo tròn, cao 48; trình đọc màn hình đọc "Tìm trong trò chuyện"); chạm vào mở phần Tìm bên dưới. Dưới ô là hàng thẻ "Tất cả", "Chưa đọc", "Nhóm"; tin nhắn riêng nằm trong "Tất cả". Có thanh điều hướng đáy.
- Thẻ Tất cả có dòng đầu cố định: ảnh La Cà, "La Cà", "Trợ lý AI của riêng bạn".
- Ngay dưới, chỉ ở thẻ Tất cả ⟨Δ 31/12 TASK-209⟩: mỗi chuyến đã có lịch một dòng, tin gần nhất trước, hiện ba dòng rồi nút chữ "Xem thêm chuyến" mở tiếp tại chỗ (Sang chốt 31/12/2026). Mỗi dòng: ảnh điểm đến đầu; "La Cà · {điểm đến}, {ngày đi}", vd "La Cà · Đà Nẵng, 12/1", dài quá thì cắt tên nơi, giữ ngày (hai nơi thì "Đà Nẵng, Hội An", từ ba nơi thì "Đà Nẵng, Hội An và 2 nơi"); câu gần nhất, câu của mình thì có "Bạn: "; giờ hoặc ngày. Không có số chưa đọc. La Cà đang trả lời thì câu phụ là "La Cà đang xem lịch trình". Không vào phần Tìm.
- Mỗi cuộc một dòng, mới trước: ảnh bìa chuyến (nhóm) hoặc ảnh người (nhắn riêng); tên thành phố hoặc tên người; tin cuối, nhóm thì có "{người}: " phía trước; giờ (hôm nay) hoặc ngày; số tin chưa đọc, hoặc icon trăng khi đã tắt thông báo.
- Tin cuối dạng đặc biệt: "Tin nhắn đã thu hồi", "Bình chọn: {câu hỏi}", "Đã gửi một ảnh", "Đã gửi {nơi}", "Đã gửi bài ở {nơi}", "Đã gửi một chuyến đi".
- Chuyến có từ hai người đã tham gia thì tự có nhóm chat. Không hiện cuộc nhắn riêng với người đã chặn.

Tìm: ô "Tìm tên hoặc tin nhắn", nút "Thôi tìm". Gõ không dấu được. Kết quả chia "Cuộc trò chuyện" và "Tin nhắn"; chạm một tin thì mở đúng chỗ tin đó, tin được tô sáng. ⟨Δ 31/12 TASK-196⟩ Tạm thời mở cuộc ở tin mới nhất (Sang chốt 31/12/2026); nhảy đúng chỗ làm ở phiếu sau. Từ 2 ký tự mới tìm.

Màn "Tìm bạn bè" ⟨Δ 01/01 TASK-187⟩: nút quay lại; ô "Tên hoặc tên người dùng" có kính lúp phía trước, con trỏ nằm sẵn, có chữ thì hiện nút "Xoá chữ đang tìm". Dừng gõ là tự tìm; phím Tìm thì tìm ngay. Từ 2 ký tự mới tìm, tối đa 50.
- Tìm theo một phần tên hiển thị hoặc tên người dùng; gõ không dấu, chữ hoa, có "@" ở đầu đều được. Hồ sơ riêng tư chỉ ra khi gõ đúng cả tên người dùng. Không ra chính mình và người đã chặn nhau.
- Ra nhiều người, theo thứ tự máy chủ trả. Cuộn tới cuối thì tải tiếp.
- Vừa chặn ai thì dòng của người đó mất ngay và tìm lại từ đầu; bỏ chặn cũng tìm lại từ đầu. Ẩn bài, ẩn người thì giữ chỗ đang xem.
- Mỗi người một dòng kiểu danh sách: ảnh đại diện 56, tên, "@tên người dùng", mũi tên. Đang theo dõi thì thêm dòng "Đang theo dõi". Không có nút trên dòng; theo dõi và nhắn tin làm ở RD-08.
- Bản chưa có trò chuyện: mục Cộng đồng là màn chờ, thanh trên có icon "Tìm bạn bè".

Tấm trượt "Nhắn cho ai?": người mình theo dõi và người quen, mỗi dòng tên và "@tên người dùng".

Cuộc trò chuyện, thanh trên: nút quay lại; ảnh và tên (chạm mở Thông tin), dòng phụ "{n} thành viên" hoặc "@tên người dùng"; nút "Tìm trong cuộc này"; nút "Thông tin".
- Dải ngày giữa các tin: "Hôm nay", "Hôm qua", "{ngày} thg {tháng}". Dòng hệ thống ở giữa, vd "Đã tạo nhóm chat cho chuyến đi".
- Tin của mình bên phải. Tin người khác bên trái; trong nhóm có tên ở tin đầu và ảnh ở tin cuối của một loạt. Tin có thể kèm trích tin được trả lời "{người}: {nội dung}" và số tim.
- Bình chọn hiện thành thẻ: câu hỏi; "{x}/{y} người đã bầu", "Mọi người đã bầu" hoặc "Đã đóng"; mỗi lựa chọn có thanh tỉ lệ, ảnh người đã bầu, số phiếu, "Bạn chọn" hoặc "Được chọn"; nút "Đóng bình chọn", "Đưa vào lịch", hoặc dòng "Đã có trong ngày {n}", "Đã chọn làm nơi ở". Bình chọn bị xoá: "Bình chọn đã bị xoá".
- Ảnh hiện thành ô ảnh. Nơi, check-in, chuyến hiện thành thẻ: ảnh, tên, dòng "Check-in của {người}", "Chuyến đi của {người}", hoặc ngày giờ trong lịch.
- La Cà đang trả lời: ba chấm nhảy. Lời đáp có thể kèm danh sách giờ và nơi, một nút như "Mở lịch trình".
- Trên ô nhập, hàng chip gợi ý. Vừa gọi "@La Cà" hoặc tin cuối là của La Cà: "Hôm nay đi đâu?", "Bữa tới ăn ở đâu?", "Cả nhóm đã chi bao nhiêu?". Gõ "@": "@La Cà" và tên thành viên.
- Đang trả lời một tin: dải "Trả lời {người}" kèm nội dung, nút X "Thôi trả lời".
- Chân màn: nút "Gửi kèm", ô "Nhắn tin" (tối đa 500), nút "Gửi" khoá khi ô trống.

Menu "Gửi kèm": nhóm có lịch trình: "Ảnh", "Nơi trong lịch trình", "Bình chọn", "Hỏi La Cà". Nhóm chưa có lịch: "Ảnh", "Hỏi La Cà". Nhắn riêng: "Ảnh", "Nơi đã lưu". Tấm "Gửi nơi nào?" liệt kê nơi theo "Ngày {n}, {giờ}" (nhóm) hoặc nơi đã lưu kèm địa chỉ (nhắn riêng).

Menu khi chạm một tin: "Thả tim" (đã thả thì "Bỏ tim"), "Trả lời", "Sao chép", rồi "Báo cáo" (tin người khác) hoặc "Thu hồi" (tin của mình), chữ đỏ. Tin của La Cà không có mục cuối. ⟨Δ 01/01 TASK-197⟩ Menu nằm ngay dưới tin. Chưa có "Báo cáo" tới khi Backend có route. Tin không có chữ thì không có "Sao chép"; không còn nhắn được thì không có "Trả lời"; tin đang gửi, chưa gửi được, đã thu hồi, của người đã chặn thì không có menu.
- Tim ⟨Δ 01/01 TASK-197⟩: viên nhỏ đè góc phải dưới của bong bóng; một tim thì không có số. Không bấm được.

Tấm trượt "Thông tin": nhóm có tiêu đề "Nhóm {thành phố}", dòng ngày đi, dòng "Mở lịch trình", "Thành viên" · "{n} người trong nhóm". Nhắn riêng có tên, "@tên người dùng", dòng "Xem trang cá nhân", nút đỏ "Xoá cuộc trò chuyện" và "Chặn {tên}". Cả hai có công tắc "Tắt thông báo" · "Tin mới vẫn vào, không rung máy".

## Component
`AppBar`, `BottomNav`, `Tabs`, `SearchField`, `Avatar`, `ChatMessage`, `Composer`, `ChipGroup`, `BottomSheet`, `ListRow`, `Switch`, `Dialog`, `StateView`, `Mascot`, `Snackbar`, `Button`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng cuộc trò chuyện (ảnh, tin cuối, giờ, số chưa đọc); bong bóng tin của người (MASTER chỉ có `ChatMessage` cho AI); thẻ bình chọn; thẻ nơi, bài gửi trong chat; menu bật ra khi chạm tin; dải trả lời; viên tim trên bong bóng ⟨Δ 01/01 TASK-197⟩; ô xem ảnh toàn màn.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng theo thẻ | "Chưa có cuộc trò chuyện nào" (kèm "Mỗi chuyến đi chung có một nhóm chat. Mời người đi cùng để bắt đầu."), "Bạn đã đọc hết", "Chưa có nhóm nào" (kèm "Mời người đi cùng, chuyến đó sẽ có nhóm chat.") | Không có |
| Tìm bạn bè, chưa tìm ⟨Δ 01/01 TASK-187⟩ | La Cà, "Tìm bạn bè", "Gõ tên hoặc tên người dùng của bạn mình, như hoai_an. Tài khoản riêng tư thì phải gõ đủ tên người dùng." | Gõ tên |
| Tìm bạn bè, chưa đủ chữ ⟨Δ 01/01 TASK-187⟩ | Chỉ khi bấm phím Tìm: ô viền đỏ; dưới ô có icon và "Cần ít nhất 2 ký tự". Ô trống thì không báo | Gõ thêm |
| Tìm bạn bè, đang tìm | Khung xương đúng hình một dòng người | Không có |
| Tìm bạn bè, không thấy | La Cà, "Không tìm thấy người này", "Kiểm tra lại tên người dùng rồi tìm lại." Chính mình, người đã chặn nhau, hồ sơ riêng tư gõ chưa đủ tên người dùng cũng hiện câu này ⟨Δ 01/01 TASK-187⟩ | Sửa tên |
| Tìm bạn bè, đang tải thêm ⟨Δ 01/01 TASK-187⟩ | Vòng quay ở cuối danh sách | Không có |
| Tìm bạn bè, tải thêm hỏng ⟨Δ 01/01 TASK-187⟩ | Danh sách giữ nguyên; câu lỗi ở cuối | "Thử lại" |
| Tìm không thấy | "Không tìm thấy", "Thử một tên hoặc từ khác nhé." (trong một cuộc: "Thử một từ khác nhé.") | Sửa từ |
| Các dòng La Cà theo chuyến, đang tải ⟨Δ 31/12 TASK-209⟩ | Hai dòng khung xương dưới dòng La Cà; cuộc với người khác không phải chờ | Không có |
| Các dòng La Cà theo chuyến, hỏng ⟨Δ 31/12 TASK-209⟩ | "Chưa tải được các chuyến." dưới dòng La Cà; phần còn lại vẫn dùng được | Thử lại |
| Cuộc mới, chưa có tin | Ảnh, tên, "Gửi lời chào để bắt đầu." | Nhắn tin |
| La Cà đang trả lời | Ba chấm, ẩn chip gợi ý | Không có |
| Tin đang gửi ⟨Δ 30/12 TASK-136⟩ | Bong bóng mờ, dòng nhỏ "Đang gửi" | Không có |
| Tin chưa gửi được ⟨Δ 30/12 TASK-136⟩ | Tin ở lại, dòng nhỏ có icon cảnh báo "Chưa gửi được", kèm câu lý do nếu có. Lỗi do nội dung hoặc người nhận thì không có "Gửi lại" | "Gửi lại" |
| Tải tin cũ hỏng ⟨Δ 30/12 TASK-136⟩ | Dòng ở đầu danh sách "Chưa tải được tin cũ."; tin đang có giữ nguyên | "Thử lại" |
| Không mở được cuộc ⟨Δ 30/12 TASK-136⟩ | Câu của máy chủ, không nói ai đã chặn ai; không có ô nhập | Quay lại |
| Người kia đã xoá tài khoản ⟨Δ 30/12 TASK-136⟩ | Thay ô nhập bằng "Người này không còn dùng ứng dụng." | Không có |
| Thu hồi | Tin thành "Tin nhắn đã thu hồi", snackbar "Đã thu hồi tin nhắn". Dòng trích của tin trả lời nó cũng thành câu này ⟨Δ 01/01 TASK-197⟩ | "Hoàn tác", chờ Backend có route ⟨Δ 01/01 TASK-197⟩ |
| Hỏi lại trước khi thu hồi ⟨Δ 01/01 TASK-197⟩ | Hộp thoại "Thu hồi tin nhắn này?", "Mọi người trong cuộc trò chuyện sẽ không còn thấy tin này. Thu hồi rồi không lấy lại được.", nút "Huỷ", "Thu hồi" (đỏ). Có vì chưa có "Hoàn tác" | "Huỷ" giữ tin nguyên |
| Đang thu hồi ⟨Δ 01/01 TASK-197⟩ | Bong bóng mờ như tin đang gửi | Không có |
| Tim, thu hồi hỏng ⟨Δ 01/01 TASK-197⟩ | Tin trở lại như cũ, snackbar câu của máy chủ hoặc câu mất mạng | Làm lại từ menu |
| Tin đang được trả lời bị thu hồi ⟨Δ 01/01 TASK-197⟩ | Dải trả lời đổi nội dung thành "Tin nhắn đã thu hồi", vẫn gửi được | "Thôi trả lời" |
| Báo cáo tin | Hộp thoại "Báo cáo tin nhắn này?", "Tin nhắn sẽ được gửi đi kiểm duyệt và ẩn khỏi máy bạn. {người} không biết ai báo cáo.", nút "Huỷ", "Báo cáo". Xong: dòng "Bạn đã báo cáo một tin nhắn", snackbar "Đã gửi báo cáo" | Không có |
| Sao chép | Snackbar "Đã sao chép" | Không có |
| Xoá cuộc nhắn riêng | Về danh sách, snackbar "Đã xoá cuộc trò chuyện" | "Hoàn tác" |
| Đã chặn người nhắn riêng | Bỏ các tin khỏi màn ⟨Δ 30/12 TASK-136⟩. Thay ô nhập bằng "Bạn đã chặn {tên}" và nút "Bỏ chặn". Chặn mở hộp thoại chặn của RD-08 | "Bỏ chặn" |
| Tài khoản mới | Chỉ có dòng La Cà và trạng thái rỗng. Chưa chuyến nào có lịch thì không có dòng theo chuyến ⟨Δ 31/12 TASK-209⟩ | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Đang không dùng mạng (RD-39): "Phần này cần có mạng" | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Người tìm thấy ⟨Δ 01/01 TASK-187⟩ | `community-api.md` §2.1 "tìm người" (`GET /api/app/v1/community/profiles/search`), §3.2 | Tên trống thì "Người dùng"; chưa có ảnh thì chữ tắt của tên |
| Danh sách cuộc, chưa đọc, tắt thông báo ⟨Δ 30/12 TASK-136⟩ | `chat-api.md` §2.1, §2.9 | Bản prod: màn chờ. Người kia đã xoá tài khoản: "Người dùng đã xoá", ảnh chữ tắt ⟨Δ 31/12 TASK-196⟩ |
| Các dòng La Cà theo chuyến ⟨Δ 31/12 TASK-209⟩ | `assistant-api.md` §2.4 | Bản prod: màn chờ. Chưa có ảnh: ảnh đóng gói theo tên điểm đến |
| Tìm, người ở "Nhắn cho ai?" ⟨Δ 31/12 TASK-196⟩ | `chat-api.md` §2.10, §2.3 | Bản prod: màn chờ. Tin tìm được chưa rõ người kia: ảnh chữ tắt |
| Tin nhắn riêng ⟨Δ 30/12 TASK-136⟩, tim, trả lời, thu hồi ⟨Δ 01/01 TASK-197⟩ | `chat-api.md` §2.2, §2.4 đến §2.8 | Bản prod: màn chờ. Loại tin lạ: "Tin nhắn không hiển thị được ở phiên bản này" |
| Tên nhóm, ảnh bìa, ngày đi | Chuyến đi: `GET /api/app/v1/trip/trips/{tripId}` → `destinations` | Ảnh điểm đến mặc định |
| Thành viên nhóm | Chưa có trong contract (FL-27) | Không tạo nhóm |
| Bình chọn | Chưa có trong contract (FL-27) | Ẩn mục "Bình chọn" |
| Nơi trong lịch trình để gửi | `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` | Ẩn mục "Nơi trong lịch trình" |
| Lời đáp của La Cà | Chưa có trong contract. Chỉ qua Backend, không gọi thẳng dịch vụ AI | Ẩn "Hỏi La Cà" và chip gợi ý |
| Tổng tiền đã chi (La Cà trả lời) | Chưa có trong contract (chi tiêu nhóm) | La Cà nói chưa ghi khoản chi |
| Thời tiết (La Cà trả lời) | Không có nguồn | "Thời tiết mấy ngày này chưa xác định. Cả nhóm xem dự báo trước khi đi nhé." |

## Tiêu chí hiển thị
- Hai người đã tham gia cùng một chuyến → cả hai thấy nhóm chat của chuyến đó, tin đầu là lời chào của La Cà.
- Người dùng gửi "@La Cà Hôm nay đi đâu?" → La Cà chỉ trả lời từ lịch trình của chuyến; không có dữ liệu thì nói chưa xác định, không đoán.
- Người dùng nhờ La Cà đổi lịch → La Cà trả lời "Lịch trình chỉ đổi khi có người trong nhóm sửa. Bạn mở lịch trình để đổi nhé." và không sửa gì.
- Người dùng báo cáo một tin → tin ẩn khỏi máy người báo, người gửi không biết ai báo cáo.
- Người dùng tìm "minh anh" không dấu → thấy cả cuộc trò chuyện và tin nhắn có tên đó.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-03 | Danh sách |
| RD-03b | Nhóm chat của chuyến, bình chọn |
| RD-03c | Hỏi La Cà trong nhóm |
| RD-03d | Gõ @ để gọi |
| RD-03e | Gửi kèm |
| RD-03f | Gửi nơi trong lịch trình |
| RD-03g | Nhắn riêng, bài được gửi |
| RD-03h | Chạm một tin nhắn |
| RD-03i | Trả lời một tin |
| RD-03k | Thông tin nhóm |
| RD-03l | Nhắn tin mới |
| RD-03m | Tìm tin nhắn |
| RD-03n | Tài khoản mới |
| RD-03o | Tìm bạn bè (mockup TASK-187) |

## Ghi chú
- Phần trong FL: bình chọn của nhóm (FL-27, GĐ3).
- Phần lấy từ OnDetour, ngoài FL: nhóm chat mỗi chuyến và gọi La Cà trong nhóm (OFL-33), nhắn tin riêng, thả tim, gửi bài (OFL-26), chặn và báo cáo tin nhắn (OFL-28). FL-27 không có chat. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- Câu trả lời của La Cà trong mockup là mẫu. Nguyên tắc giữ khi làm thật: chỉ đọc lịch trình và sổ chi của chuyến, không tự sửa, thiếu dữ liệu thì nói chưa xác định.
- Tab ở thanh đáy tên "Cộng đồng" nhưng tiêu đề màn là "Trò chuyện". Bảng tin cộng đồng nằm ở Khám phá (RD-60).
