# RD-11 · Chuyến đi của tôi

| | |
|---|---|
| Loại | Màn, kèm tấm trượt và hộp thoại. Hai tab Ghi chú và Kỷ niệm nằm trong trang chuyến đi |
| Tính năng | FL-15 · OnDetour: OFL-12, OFL-13 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-30; FR-ATP-34; BRULE-ATP-09, 18, 36, 48 |
| Backend | Một phần. Danh sách `GET /api/app/v1/trip/trips`, xoá `DELETE /api/app/v1/trip/trips/{tripId}`, việc kế tiếp hôm nay `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`. Vai trò và rời chuyến: `trip-api.md` v0.6 `myRole`, `collab-api.md` v0.1 §2.8 ⟨Δ 31/12 TASK-230⟩. Ảnh bìa, ghi chú, việc cần làm, kỷ niệm: chưa có |
| Export | [`rd-11-chuyen-di-cua-toi.png`](../exports/screens/rd-11-chuyen-di-cua-toi.png) · [`rd-11-chuyen-di-cua-toi@states.png`](../exports/screens/rd-11-chuyen-di-cua-toi@states.png) |
| Bản chạy thử | [`prototype/index.html?man=11`](../prototype/index.html?man=11) · mã `../prototype/man-11.js` |

## Đi vào và đi ra

- Vào: Trang chủ, mục "Chuyến của bạn", nút "Chuyến đi của tôi"; gửi yêu cầu vào chuyến bằng mã ở RD-13 xong thì về đây; Ví (RD-22) có lối về từng chuyến.
- Ra: bấm một chuyến mở trang chuyến đi (RD-63, hoặc RD-61, RD-62 khi đang chờ AI, chờ chọn). Bấm thẻ Đang đi mở RD-66 khi đứng ở Trang chủ. Nút Ví mở RD-22 (Ví). Quản lý chuyến đi mở các màn RD-13, RD-14, RD-31, RD-15, RD-16, Trò chuyện RD-03. Nút cộng mở RD-31, hoặc RD-13k qua "Nhập mã hoặc dán link" ⟨Δ 01/01 TASK-235, Sang chốt⟩.

## Bố cục

Danh sách, từ trên xuống:
- Thanh trên: nút quay lại, tiêu đề "Chuyến đi của tôi". Có ít nhất một chuyến đã chọn lịch trình thì bên phải có nút Ví.
- Email chưa xác minh: dải "Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được." kèm nút "Gửi lại email" (RD-72).
- Yêu cầu vào chuyến đang chờ (từ RD-13): mỗi yêu cầu một dòng "Chuyến của {tên}", dòng phụ "Chờ {tên} đồng ý".
- Nhóm "Đang đi": thẻ lớn có ảnh bìa, dòng "Ngày {n}/{tổng}", tên chuyến, dòng việc kế tiếp "{giờ} {tên nơi}" hoặc "Hôm nay không còn hoạt động". Góc thẻ có nút ba chấm.
- Nhóm "Sắp đi" rồi "Đã đi": mỗi chuyến một vé nằm ngang, cùng mẫu với RD-36: tên, dòng phụ, "Ngày", "Ngày đi", "Tình trạng", ảnh bìa bên phải đường xé. Nút ba chấm ở góc phần chữ ⟨Δ 31/12 Sang duyệt mockup⟩. Ô "Người đi" không còn trên vé.
- Tên chuyến là hai điểm đến đầu, nối dấu phẩy; từ ba nơi thêm "và {n} nơi". Chuyến mới nhất đứng đầu mỗi nhóm.
- Thẻ đang chờ thì dòng ngày đổi thành nhãn trạng thái có icon: "AI đang lên lịch trình", "Chờ chọn phương án", "Có phương án mới", "Lịch trình chưa khớp", "Chưa có lịch trình", "Chưa tải về máy". "Lịch trình chưa khớp" dùng màu cảnh báo.
- Nút nổi "+" ở góc dưới, nhãn đọc màn hình "Lên lịch chuyến mới". Ẩn khi danh sách rỗng. Menu ba dòng: "Kể cho AI", "Tự điền thông tin", "Nhập mã hoặc dán link" ⟨Δ 01/01 TASK-235⟩.

Menu ba chấm của một chuyến: "Quản lý chuyến đi", "Đổi ảnh bìa", "Xoá chuyến đi" (chữ đỏ). Người được mời vào chuyến (Người sửa, Người xem) thấy "Rời chuyến đi" thay cho "Xoá chuyến đi" và không có "Chia sẻ chuyến đi" ⟨Δ 31/12⟩.

Quản lý chuyến đi (màn riêng):
- Thanh trên: nút quay lại, tên chuyến. Hàng tab chung với RD-13: "Thành viên", "Bình chọn" (chỉ khi đã có lịch trình), "Hoạt động", "Quản lý".
- Khối 1: "Trò chuyện", "Chia sẻ chuyến đi" (dòng phụ là mức xem khi không phải Riêng tư), "Thành viên" (khi chưa có hàng tab), "Đổi ảnh bìa", "Điểm đến và ngày đi". "Chia sẻ chuyến đi" và "Điểm đến và ngày đi" chỉ có ở trưởng nhóm ⟨Δ 31/12⟩.
- Khối "Kể lại chuyến đi", chỉ khi đã có lịch trình: "Nhìn lại chuyến đi", "Xuất lịch trình".
- Khối cuối: "Xoá chuyến đi" hoặc "Rời chuyến đi", chữ đỏ, không có mũi tên.

Đổi ảnh bìa: tấm trượt "Đổi ảnh bìa", lưới ảnh trong máy, ảnh đang dùng có dấu tích.

Tab Ghi chú (trong trang chuyến đi, cạnh Lịch trình, Chi tiêu, Kỷ niệm):
- Mục "Việc cần làm" có đếm "Xong {x}/{n}": mỗi dòng một ô tích và nội dung, đã xong thì gạch.
- Mục "Ghi chú": mỗi ghi chú một thẻ chữ.
- Chân màn cố định: nút đổi loại (ghi chú hoặc việc cần làm), ô nhập "Viết ghi chú" hoặc "Thêm việc cần làm", nút gửi "Thêm" mờ khi ô trống.
- Bấm một mục mở tấm "Ghi chú" hoặc "Việc cần làm": ô sửa nội dung, nút "Xoá", nút "Lưu" (mờ khi trống).

Tab Kỷ niệm:
- Có ảnh: lưới ảnh, ảnh có tiêu đề thì hiện tiêu đề trên ảnh. Nút nổi "+" mở menu "Chụp ảnh", "Chọn ảnh từ máy".
- Bấm ảnh, hoặc vừa chụp, chọn xong: tấm "Kỷ niệm" hoặc "Kỷ niệm mới" gồm ảnh, ô "Tiêu đề", ô "Kể lại khoảnh khắc này", nút "Xoá" (chỉ khi sửa) và "Lưu".

## Component

`AppBar`, `TripCard`, `TripStatus`, `Banner`, `ListRow`, `Tabs`, `BottomSheet`, `Dialog`, `Snackbar`, `Checkbox`, `TextField`, `Button`, `IconButton`, `StateView`, `Mascot`, `Avatar`.
Chưa có trong MASTER: nút nổi "+", menu ba chấm bật lên, thẻ dạng vé có hai ô số, lưới chọn ảnh trong máy, lưới ảnh kỷ niệm, ô nhập ghi chú ở chân màn có nút đổi loại.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Có chuyến | Ba nhóm Đang đi, Sắp đi, Đã đi; nhóm trống thì ẩn cả tiêu đề | Mở chuyến, menu ba chấm |
| Rỗng | Nhân vật chào, "Bạn chưa có chuyến đi nào", "Kể nơi bạn muốn đến, AI sẽ lên lịch." | "Lên lịch với AI" về Trang chủ, đặt con trỏ vào ô kể; "Tự điền thông tin" mở RD-31; "Nhập mã hoặc dán link" mở RD-13k ⟨Δ 01/01 TASK-235⟩ |
| Đang chờ AI | Nhãn "AI đang lên lịch trình" thay dòng ngày | Mở RD-61 |
| Hỏi xoá | Hộp thoại "Xoá chuyến {tên}?", "Chuyến đi, lịch trình và các phương án chờ chọn của chuyến đi này sẽ bị xoá và không khôi phục được." | "Huỷ", "Xoá" (đỏ). Xoá xong về danh sách, snackbar "Đã xoá chuyến đi." |
| Hỏi rời | "Rời chuyến {tên}?", "Bạn sẽ không xem và sửa được lịch trình nữa. Muốn vào lại thì cần được mời." | "Huỷ", "Rời chuyến". Xong: "Đã rời chuyến đi." |
| Đổi ảnh bìa | Snackbar "Đã đổi ảnh bìa" | "Hoàn tác" |
| Ghi chú rỗng | "Chưa có ghi chú nào", "Ghi điều cần nhớ, hoặc lập danh sách việc cần làm." | Gõ ở chân màn |
| Kỷ niệm rỗng | Nút chọn ảnh và nút chụp lớn, "Thêm ảnh cho chuyến đi", "Chụp ngay hoặc chọn ảnh có sẵn. Mỗi ảnh có tiêu đề và lời kể riêng." | Chụp hoặc chọn ảnh |
| Xoá ghi chú, ảnh | Snackbar "Đã xoá" hoặc "Đã xoá ảnh" | "Hoàn tác" |
| Lưu kỷ niệm | Snackbar "Đã lưu kỷ niệm" | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Mất mạng mà chuyến chưa tải về máy (RD-39) thì nhãn "Chưa tải về máy" | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên chuyến | `TripSummary.destinations[].name` theo `order` | Không xảy ra: chuyến luôn có 1 đến 5 điểm đến |
| Khoảng ngày, số ngày | `startDate`, `endDate`, `calendarDays` | Không xảy ra |
| Nhóm Đang đi, Sắp đi, Đã đi | Tính trên máy từ `startDate`, `endDate` so với hôm nay theo `timezone` | Không xảy ra |
| Nhãn trạng thái | `planning.jobStatus`, `planning.optionsPending`, `hasItinerary`, `itineraryMismatch` | `planning = null` và chưa có lịch trình: "Chưa có lịch trình" |
| Người đi | `Trip.travelerCount`. `TripSummary` chưa có trường này: chưa có trong contract | Ẩn ô "Người đi", không hiện 0 |
| Việc kế tiếp (Đang đi) | `Itinerary.days[].activities[]` của hôm nay, `startTime`, `place.name` | "Hôm nay không còn hoạt động" |
| Ảnh bìa | Chưa có trong contract. Mặc định: ảnh điểm đến đầu có sẵn trong app | Ảnh mặc định của app |
| Vai trò trong chuyến (xoá hay rời) | `TripSummary.myRole` | Vắng: coi là trưởng nhóm. Giá trị lạ: hiện "Rời chuyến đi" |
| Ghi chú, việc cần làm, kỷ niệm | Chưa có trong contract | Trạng thái rỗng |

## Tiêu chí hiển thị

- Người dùng mở danh sách vào ngày thứ 2 của một chuyến → chuyến đó nằm ở nhóm "Đang đi", thẻ ghi "Ngày 2/{tổng}" và việc kế tiếp trong hôm nay.
- Người dùng có chuyến AI đang lên lịch → thẻ ghi "AI đang lên lịch trình", không hiện khoảng ngày.
- Người dùng chưa nhập số người → thẻ không có ô "Người đi".
- Người dùng xoá một chuyến → phải qua hộp thoại, bấm "Xoá" mới gọi máy chủ; chuyến biến mất khỏi danh sách.
- Người dùng mở Quản lý của chuyến chưa có lịch trình → không thấy khối "Kể lại chuyến đi" và tab "Bình chọn".

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-11 | Đang đi, sắp đi, đã đi |
| RD-11b | Chưa có chuyến nào |
| RD-11c | Tuỳ chọn của một chuyến |
| RD-11d | Quản lý chuyến đi |
| RD-11e | Đổi ảnh bìa |
| RD-11f | Xoá chuyến đi |
| RD-11g | Ghi chú và việc cần làm |
| RD-11h | Kỷ niệm, chưa có ảnh |
| RD-11i | Kỷ niệm |
| RD-11k | Một kỷ niệm |

## Ghi chú

- Phần ngoài FL-15, lấy từ OnDetour: đổi ảnh bìa (OFL-12), ghi chú, việc cần làm, kỷ niệm có ảnh (OFL-13). Rule 08 áp khi viết task: cần phiếu CR trước khi dựng các phần này.
- Rời chuyến và tab Thành viên, Bình chọn, Hoạt động thuộc FL-27 (GĐ3), xem RD-13.
- Sửa điểm đến và ngày đi làm ở RD-31, không sửa trên màn này.
- Nhãn trạng thái trên thẻ khác bốn nhãn của MASTER §7 ("Nháp · Đã có lịch · Đang đi · Đã qua"). Cần thống nhất khi viết task.
- Ảnh kỷ niệm có thể đến từ RD-50 khi bài check-in gắn với chuyến.
