# RD-50 · Check-in

| | |
|---|---|
| Loại | Ba màn nối tiếp (Chụp ảnh, Bạn đang ở đâu?, Check-in), kèm tấm trượt và hộp thoại |
| Tính năng | FL-25 · OnDetour: OFL-23 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Có, `community-api.md` v0.3 §2.12 (gợi ý nơi, đăng, sửa, xoá) và `media-api.md` v0.1.2 (ảnh) ⟨Δ 30/12 CH-188⟩; ảnh của nơi ở gợi ý có từ v0.5, §3.16 ⟨Δ 01/01 TASK-192⟩. Chưa có: gắn chuyến, Kỷ niệm, Chi tiêu |
| Phiếu app | TASK-190 bước 1 · TASK-191 bước 2 · TASK-192 bước 3, đăng · TASK-193 sửa, xoá · TASK-194 bộ lọc, khung ảnh · TASK-225 bản đồ nhỏ ở bước 2 |
| Export | [`rd-50-check-in.png`](../exports/screens/rd-50-check-in.png) · [`rd-50-check-in@states.png`](../exports/screens/rd-50-check-in@states.png) |
| Bản chạy thử | [`prototype/index.html?man=50`](../prototype/index.html?man=50) · mã `../prototype/man-50.js` |

## Khác với ảnh export ⟨Δ 30/12 CH-188⟩

Ảnh export chưa vẽ lại; chỗ nào khác thì theo chữ ở trang này.

| Trong export | Bản làm | Vì sao |
|---|---|---|
| Khung ngắm, đổi máy ảnh, tỉ lệ, đèn chớp (RD-50, 50d) | Ảnh lớn đang xem, nút "Chụp ảnh" mở máy ảnh của điện thoại | Sang chốt 27/12 (TASK-177) |
| Nền sáng ở bước 1 | Nền tối toàn màn | Không còn khung ngắm, nền tối để nhìn rõ ảnh |
| Ô "Máy ảnh" đầu lưới chọn ảnh của ảnh đại diện | Không có ở lưới chọn nhiều, đúng như RD-50f | Chụp giữa chừng sẽ mất các ảnh đang chọn |
| "Ghim bản đồ", "Dùng “{chữ đã gõ}”" (RD-50g, 50h) | Không có | Máy chủ chỉ nhận nơi có trong dữ liệu địa điểm |
| "Tìm kiếm gần đây" (RD-50g) | Không có | PRD không đòi, cần lưu trên máy |
| Không có bản đồ ở bước 2 | Bản đồ nhỏ có chấm vị trí | Sang duyệt mockup 31/12/2026 (TASK-225): travel-connect `spikes/design/rd-50-ban-do-vi-tri.html` |
| Danh sách đánh số, "Mở rộng" (RD-50i, 50k) | Không có | AC-KP-62.6 chỉ có đậm, nghiêng, danh sách, xuống dòng |
| Chip chuyến, "Ghi vào Chi tiêu" (RD-50k, 50m) | Không có tới khi Backend làm (B-43) | AC-KP-62.5 chờ route |
| "Hiện trong bài" (RD-50m) | Thay bằng câu "Ai xem được bài cũng thấy số tiền này." | Máy chủ luôn trả chi phí cho người xem |
| "Hoàn tác" sau khi đăng, xoá (RD-50o) | Không có; xoá thì hỏi trước | Máy chủ xoá hẳn bài |

## Đi vào và đi ra

- Vào: mục "Check-in" ở menu nút giữa; nút ở thẻ Check-in trống của RD-36; "Check-in tại đây" ở Chi tiết địa điểm (RD-06); khối "Check-in tại đây" ở Chi tiết hoạt động (RD-57), có nút chụp và nút chọn ảnh. Mở từ RD-06, RD-57 thì nơi và chuyến đi đã điền sẵn.
- Ra: đăng xong mở bài vừa đăng (RD-09), quay lại là về đúng chỗ lúc bắt đầu. Đóng mà không đăng thì về chỗ cũ. Menu bài của mình có ở RD-09 và RD-36.

## Bố cục

Bước 1, Chụp ảnh (nền tối, toàn màn):
- Thanh trên: nút đóng, tên "Check-in".
- Chưa có ảnh: icon máy ảnh, "Thêm ít nhất một ảnh nơi bạn đang ở", nút "Chụp ảnh", nút "Chọn ảnh có sẵn".
- Có ảnh: ảnh đang xem ở giữa, "Ảnh {i}/{n}" (đủ thì thêm "Đủ 6 ảnh cho một bài"), hàng ảnh nhỏ theo thứ tự, cuối hàng là ô "+" để chụp hoặc chọn thêm. Ảnh đang tải có vòng quay, ảnh lỗi có dấu cảnh báo.
- Chip "Khung ảnh" và bốn thẻ nhóm bộ lọc: "Du lịch", "Tông màu", "Phim", "Đen trắng". Dưới là dải chip bộ lọc, đầu dải luôn là "Gốc". Du lịch: Biển, Đà Lạt, Phố cổ, Món ngon. Tông màu: Ấm, Lạnh, Tươi, Trong. Phim: Phim cũ, Phai màu, Đêm. Đen trắng: Đen trắng, Tương phản, Nâu xưa.
- Chân: "Xoá ảnh này", nút "Tiếp ({n})".
- Bấm một ảnh nhỏ: ảnh đó thành ảnh đang xem để đổi bộ lọc, khung. Ảnh đã đăng (khi sửa bài) không có bộ lọc, khung.

Tấm "Khung ảnh": dải bốn mẫu "Không khung", "Ảnh lấy liền", "Thẻ địa điểm", "Cuộn phim". Hai mẫu giữa in tên nơi và ngày lên ảnh ("Tên nơi" khi chưa chọn nơi).

Tấm "Chọn ảnh", phụ "Còn chọn được {n} ảnh": lưới ảnh trong máy, ảnh đã chọn có số thứ tự; nút "Thêm {n} ảnh". Mỗi bài tối đa 6 ảnh.

Bước 2, "Bạn đang ở đâu?":
- Hàng ảnh nhỏ đã chụp. Ô tìm "Tìm quán, địa danh, địa chỉ", có nút xoá chữ.
- Chưa gõ: chip "Dùng vị trí hiện tại" khi chưa cho vị trí; mục "Lịch trình hôm nay" (khi đang đi một chuyến); mục "Gần bạn" (trong 2 km, khi có vị trí). Mỗi dòng nơi: ảnh vuông 56dp, tên, địa chỉ, khoảng cách.
- Ảnh ở dòng nơi ⟨Δ 01/01 TASK-192⟩: không có ảnh, ảnh thiếu tác giả hoặc tải lỗi thì hiện icon loại nơi trong khung cùng cỡ, nơi vẫn chọn được. Ảnh đang hiện thì cuối dòng có nút ⓘ "Thông tin ảnh {nơi}", mở tấm "Thông tin ảnh" (tác giả, giấy phép, ảnh gốc); bấm nút này không chọn nơi. Nơi có ảnh thì chừa sẵn chỗ cho nút từ lúc ảnh chưa về, để dòng không nhảy.
- Đã có vị trí mà quanh đó không có nơi nào: "Không có nơi nào trong 2 km quanh bạn. Hãy tìm theo tên nơi." ở mục "Gần bạn", hoặc thay câu gợi ý rỗng khi hôm nay không có lịch.
- Đã có vị trí thì trên cùng danh sách có bản đồ nhỏ, cao 144dp, bo góc `radius.md`, đứng yên. Chấm `color.primary` viền trắng ở giữa, vòng `color.primary` nhạt là sai số. Góc trên bên phải có nút tròn "Đọc lại vị trí". Dưới bản đồ: "Vị trí của bạn, sai số khoảng {x}". Logo Vietmap và nút ghi công do SDK vẽ, không bị che.
- Chỉ có vị trí gần đúng thì bản đồ thu nhỏ để thấy trọn vòng sai số; dòng gần đúng thay cho dòng sai số. Đang gõ tìm thì không có bản đồ.
- Chỉ cho vị trí gần đúng: dòng "Đang dùng vị trí gần đúng nên bài có thể không được xác thực." và nút "Dùng vị trí chính xác". Bấm mà mức chưa đổi thì nút thành "Mở Cài đặt".
- Đang gõ: tối đa 8 kết quả; không có thì "Không tìm thấy nơi nào tên “{chữ}”.", "Chỉ check-in được nơi đã có trong ứng dụng.".
- Tấm trước khi xin quyền: "Cho phép dùng vị trí", "Travel Connect dùng vị trí để gợi ý nơi gần bạn và xác nhận bạn đang ở đó. Vị trí gửi lên máy chủ lúc bạn chọn nơi và đăng bài, không được lưu lại. Bản đồ do Vietmap cung cấp nên Vietmap biết khu vực bạn đang đứng.", nút "Tiếp tục", "Để sau".

Bước 3, "Check-in" (sửa bài thì "Sửa bài"):
- Thẻ nơi: ảnh vuông 56dp, thiếu hoặc tải lỗi thì icon loại nơi trong khung cùng cỡ ⟨Δ 01/01 TASK-192⟩, tên, địa chỉ (thiếu thì "Địa chỉ: chưa xác định"), icon bút để đổi nơi (sửa bài thì không đổi được). Thẻ không có nút ⓘ vì cả thẻ là nút đổi nơi. Sửa bài thì luôn là icon, vì nơi trong `CheckIn` (§3.14) không có ảnh.
- Dòng vị trí: "Bạn đang ở đây" (xanh) khi cách tới 1 km và check-in hôm nay. Còn lại: "Bạn đang cách địa điểm này {x}.", "Nơi này chưa có vị trí trên bản đồ.", "Chưa bật vị trí." hoặc "Check-in cho ngày đã qua.", nối thêm "Bài sẽ ghi “Chưa xác thực vị trí”." Sửa bài thì không có dòng này.
- Hàng ảnh nhỏ, nút "Sửa ảnh" về bước 1.
- Mục "Đánh giá trải nghiệm": ô chữ có gợi ý "Cảm nghĩ của bạn thế nào về địa điểm này?", thanh công cụ In đậm, In nghiêng, Danh sách; tối đa 2.000 ký tự.
- Bốn hàng chấm 1 đến 5 sao: "Đồ ăn", "Giá cả", "Không gian", "Dịch vụ". Bấm lại sao đang chọn để bỏ. Nơi không bán đồ ăn thì không có hàng "Đồ ăn".
- Ba chip: ngày ("Hôm nay", "Hôm qua", hoặc "{d} thg {m}"), chi phí ("Ghi chi phí" hoặc số tiền), ai xem được ("Công khai", "Bạn bè", "Chỉ mình tôi").
- Chân: nút quay lại, nút chính "Đăng check-in" ("Lưu check-in" khi Chỉ mình tôi, "Lưu bài" khi sửa).

Các tấm của bước 3:
- "Check-in ngày nào?": hôm nay và 6 ngày trước.
- "Ai xem được bài này?": "Công khai" (Mọi người xem được ở Khám phá), "Bạn bè" (Người đang theo dõi bạn xem được), "Chỉ mình tôi" (Không ai khác thấy bài này). Mặc định "Bạn bè". Bản prod chưa có "Công khai" (`community-api.md` §1.3).
- "Bạn đã chi bao nhiêu?": ô tiền, dòng "Ai xem được bài cũng thấy số tiền này.", nút "Lưu"; đã có thì thêm "Bỏ chi phí".

Menu bài của mình: "Sửa bài", "Ai xem được", "Xoá bài" (đỏ). Hộp xoá: "Xoá bài này?", "Bài cùng lượt thích và bình luận sẽ mất, không lấy lại được.", "Giữ lại", "Xoá bài".

## Component

`AppBar`, `IconButton`, `Button`, `ChipGroup`, `SearchField`, `PlaceRow`, `BottomSheet`, `Dialog`, `MoneyField`, `TextField`, `RatingInput`, `Snackbar`, `PostCard`, `MapView`.
Chưa có trong MASTER: màn ảnh nền tối (dải ảnh nhỏ, dải bộ lọc, chọn khung ảnh), lưới chọn nhiều ảnh có số thứ tự, ô chữ có định dạng, bốn hàng chấm sao theo mặt.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa cho dùng máy ảnh | Tấm giải thích quyền máy ảnh dùng chung với ảnh đại diện (TASK-177) | "Tiếp tục"; đã từ chối thì có "Mở Cài đặt"; nút chọn ảnh vẫn dùng được |
| Đang đọc vị trí lần đầu | Khung cao bằng bản đồ và dòng sai số, "Đang tìm vị trí của bạn"; bên dưới là khung chờ | Vẫn tìm được nơi theo tên |
| Vừa đổi giữa gần đúng và chính xác | Bản đồ cũ giữ nguyên, bên dưới ghi "Đang tìm vị trí của bạn" | Không có |
| Không tải được bản đồ | "Không tải được bản đồ." trong khung; dòng sai số, khoảng cách, "Gần bạn" vẫn có | "Thử lại" |
| Đủ 6 ảnh | Không còn ô "+"; chọn thêm: "Mỗi bài tối đa 6 ảnh." | Xoá bớt |
| Xoá một ảnh | Snackbar "Đã xoá ảnh" | "Hoàn tác" |
| Ở xa nơi này | Dòng vị trí xám, bài ghi "Chưa xác thực vị trí" | Vẫn đăng được |
| Bỏ dở | Hộp thoại "Bỏ những gì bạn đã nhập?" (sửa bài: "Bỏ các thay đổi?"), "Những gì bạn vừa nhập sẽ không lấy lại được." | "Ở lại", "Bỏ". Chưa nhập gì thì đóng luôn |
| Đang đăng | Nút chính quay vòng, "Đang tải ảnh {k}/{n}" rồi "Đang đăng bài" | Đóng thì hỏi trước |
| Vừa đăng | Mở bài vừa đăng, snackbar "Đã đăng check-in" hoặc "Đã lưu check-in" | Không có |
| Sửa bài | Snackbar "Đã lưu bài" | Không có |
| Xoá bài | Hộp xác nhận, rồi snackbar "Đã xoá bài" | Không có |
| Bài vừa đổi ở nơi khác | "Bài này vừa được sửa ở nơi khác. Vui lòng tải lại." | "Tải lại" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Lỗi khi đăng thì giữ ảnh và chữ đã nhập | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bài check-in, ảnh, ai xem được, chấm điểm, chi phí | `CheckIn` (`community-api.md` v0.3 §3.14) | Không chấm, không chi phí, không lời kể: ẩn |
| Nơi trong lịch hôm nay, nơi gần, tìm nơi | `POST community/checkin/place-suggestions`: `todayPlaces`, `nearbyPlaces`, `searchResults` | Mục trống thì ẩn, trừ "Gần bạn" khi đã có vị trí (câu ở Bố cục, bước 2) |
| Khoảng cách | `distanceMeters` | `null`: ẩn |
| Ảnh của nơi ⟨Δ 01/01 TASK-192⟩ | `coverPhoto` của `PlaceSuggestion` (`community-api.md` v0.5 §3.16), kiểu `Photo` (`place-api.md` §3.7) | Icon loại nơi trong khung cùng cỡ |
| Chấm vị trí, sai số | Vị trí của máy, không gửi sai số đi đâu | Không có vị trí: không có bản đồ. Máy không báo sai số: "Vị trí của bạn", không có vòng |
| Địa chỉ | `address` | Bước 2: tên thành phố; bước 3: "Địa chỉ: chưa xác định" |
| Ghi vào Chi tiêu, Kỷ niệm | Chưa có trong contract | Không hiện |

## Tiêu chí hiển thị

- Người dùng từ chối quyền máy ảnh → vẫn chọn được ảnh có sẵn và đăng bài.
- Người dùng chỉ có ảnh và nơi → đăng được; cảm nghĩ, sao, ngày, chi phí đều bỏ trống được.
- Người dùng check-in cách nơi đó hơn 1 km, hoặc chọn ngày đã qua → bài ghi "Chưa xác thực vị trí".
- Người dùng không cho vị trí → vẫn tìm và chọn được nơi.
- Người dùng chọn "Chỉ mình tôi" → nút chính ghi "Lưu check-in", bài không lên Khám phá.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-50 | Chụp ảnh |
| RD-50b | Xin quyền dùng máy ảnh |
| RD-50c | Chọn khung ảnh |
| RD-50d | Đã chụp vài tấm |
| RD-50e | Sửa một tấm, thẻ địa điểm |
| RD-50f | Chọn ảnh có sẵn |
| RD-50g | Chọn nơi |
| RD-50h | Gõ để tìm |
| RD-50i | Viết bài, còn trống |
| RD-50k | Viết bài, đã điền |
| RD-50l | Đang ở xa nơi này |
| RD-50m | Ghi chi phí |
| RD-50n | Bỏ những gì đã nhập |
| RD-50o | Vừa đăng xong |
| RD-50p | Tuỳ chọn bài của mình |

## Ghi chú

- Phần ngoài mô tả FL-25 (đăng, đánh giá 1 đến 5 sao), lấy từ OnDetour OFL-23: chụp trong app, bộ lọc, khung ảnh, chấm bốn mặt, báo khi ở xa. Phần gắn chuyến, ảnh vào Kỷ niệm, tiền vào Chi tiêu là của dự án.
- Chấm bốn mặt theo PRD AC-KP-62.4.
- Quyền máy ảnh, vị trí chỉ xin lúc cần (MASTER §5). Vị trí chính xác: ADR-AP-04 sửa 30/12/2026. Ảnh, nội dung bài và vị trí phải khai Data safety.
- "Bạn bè" là mức `followers` của contract: người đang theo dõi, không cần chấp nhận.
