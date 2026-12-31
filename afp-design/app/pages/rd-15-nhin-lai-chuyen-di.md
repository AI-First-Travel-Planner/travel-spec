# RD-15 · Nhìn lại chuyến đi

| | |
|---|---|
| Loại | Màn, kèm tấm trượt Tuỳ chọn phim và Xuất video |
| Tính năng | Không có FL · OnDetour: OFL-15 |
| Giai đoạn | Chưa xếp: không có FL |
| Mã BRD | Không có |
| Backend | Một phần. Điểm, thứ tự, đường đi đọc từ `GET /api/app/v1/routing/trips/{tripId}/itinerary/map`; giờ, phương tiện, thời gian chặng từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`. Tạo video: chưa có |
| Export | [`rd-15-nhin-lai-chuyen-di.png`](../exports/screens/rd-15-nhin-lai-chuyen-di.png) · [`rd-15-nhin-lai-chuyen-di@states.png`](../exports/screens/rd-15-nhin-lai-chuyen-di@states.png) |
| Bản chạy thử | [`prototype/index.html?man=15`](../prototype/index.html?man=15) · mã `../prototype/man-15.js` |

> ⟨Δ 31/12 TASK-222, 223, 224⟩ Sang duyệt bản xem thử ngày 31/12/2026 ("duyệt, làm theo bản xem thử này luôn"): bản chạy thử `spikes/design/rd-15-video-theo-mau.html` ở `travel-connect`. Mục "Phim theo mẫu" dưới đây thắng phần cũ khi khác nhau. Ảnh export chưa vẽ lại.

## Đi vào và đi ra

- Vào: Quản lý chuyến đi (RD-11), khối "Kể lại chuyến đi", dòng "Nhìn lại chuyến đi"; chỉ có khi chuyến đã có lịch trình. Từ Chuyến được chia sẻ (RD-10), xem phim chuyến của người khác.
- Ra: nút quay lại về chỗ đã mở. Trạng thái rỗng có nút "Mở lịch trình". Video tạo xong lưu vào Thư viện ảnh, "Chia sẻ" mở bảng chia sẻ của điện thoại.

## Bố cục

Từ trên xuống:
- Thanh trên: nút quay lại, tiêu đề "Nhìn lại chuyến đi", nút "Tuỳ chọn phim" (ẩn khi rỗng).
- Khung phim chiếm phần lớn màn:
  - Bản đồ. Các nơi có toạ độ là ghim tròn đánh số theo thứ tự trong ngày, màu theo ngày.
  - La Cà đứng ở nơi đầu tiên, dưới chân có ghim; khi đi giữa hai nơi thì ghim đổi thành icon phương tiện.
  - Camera đi theo La Cà. La Cà đi dọc đường giữa hai nơi, tuyến đã đi hiện dần bằng màu của ngày; tuyến chưa đi là nét mờ.
  - Góc trên: thẻ "Ngày {n}" kèm tên thành phố; thẻ đồng hồ có icon mặt trời và giờ (giờ tới nơi, khi đang đi thì giờ chạy dần).
  - Sang ngày mới: bản đồ thu nhỏ rồi phóng lại, giữa khung hiện chữ lớn "Ngày {n}".
  - Thẻ dưới khung: hàng nhãn "Ngày {n}", và "Đã đến" (khi dừng ở một nơi) hoặc phương tiện "{tên} · {quãng đường}" cùng "Đang đến" (khi đang đi). Dưới là thẻ nơi: ảnh, tên, địa chỉ (thiếu thì "Địa chỉ: chưa xác định").
- Thanh điều khiển: nút Phát, Tạm dừng (hết phim thì "Xem lại"); thanh kéo thời gian; "{phút:giây} / {tổng}".
- Chân màn: nút chính "Xuất video" có icon cuộn phim.

Mở màn thì phim tự phát, trừ khi máy bật giảm chuyển động. Kéo thanh thời gian thì phim dừng.

Tấm "Tuỳ chọn phim":
- "Tốc độ": chip "0.5x", "1x", "1.5x". Mặc định 1x. ⟨Δ 31/12 TASK-222, 223, 224⟩
- "Xem": chip "Cả chuyến", "Ngày 1", "Ngày 2"… Đổi ngày thì phim về đầu.

Tấm "Xuất video", phụ "{độ dài} · {Cả chuyến | Ngày n}":
- "Khung hình": chip "Dọc 9:16", "Vuông 1:1".
- Câu "Video gồm bản đồ, tên các nơi và giờ đến. Không gồm chi phí và người đi cùng."
- Nút "Tạo video".

Tấm "Đang tạo video": thanh tiến độ, "{p}%", "Giữ ứng dụng mở trong lúc tạo, khoảng {độ dài}.", nút chữ "Huỷ".

Tấm "Đã tạo video": icon tích, "Đã lưu "Nhin-lai-{thành phố}.mp4" vào Thư viện ảnh.", nút "Chia sẻ" và "Xong".

## Phim theo mẫu ⟨Δ 31/12 TASK-222, 223, 224⟩

Áp cho cả phim trên màn và video xuất ra. Số đo theo khung dọc 360×640 dp.

| Phần | Hiển thị | Phiếu |
|---|---|---|
| Camera | Nghiêng 60 độ, xoay êm theo hướng đi. La Cà đứng cố định ở 63% chiều cao khung. Dừng ở một nơi thì camera xoay chậm | 222 |
| Trời | Dải màu trời ở mép trên, mờ dần xuống bản đồ | 222 |
| Tuyến, ghim | Nằm dẹt trên mặt đất. Tuyến chưa đi nét mờ, tuyến đã đi có viền, màu theo ngày. Ghim là chấm tròn có viền, không số | 222 |
| La Cà | Chặng xe máy: ngồi xe máy, nhún nhẹ khi chạy. Phương tiện khác: đứng trên vòng tròn có biểu tượng phương tiện | 222 |
| Sáng, tối | Theo giờ trong phim, không theo giao diện của app: tối dần 17:10 tới 18:10, sáng dần 05:50 tới 06:30. Thẻ, trời đổi màu cùng lúc; đồng hồ đổi mặt trời sang mặt trăng | 222 |
| Sang ngày mới | Khung tối đi, chữ "Ngày {n}" giữa khung, sáng lại ở nơi đầu của ngày | 222 |
| Tốc độ | Chip "0.5x", "1x", "1.5x". Mặc định 1x | 222 |
| Tới một nơi | Nền tối lại, ảnh nơi hiện ở giữa trên khung như ảnh polaroid: viền giấy, băng dính, hơi nghiêng, dấu tròn "Ngày {n}" màu ngày, mép dưới ghi "Ảnh: {tác giả} · {giấy phép}". Ghim tròn có ảnh ở chỗ La Cà. Nơi không có ảnh: chỉ có thẻ nơi, nền không tối | 223 |
| Thẻ nơi | Dạng vé có răng cưa: ảnh nhỏ, đường xé, tên, địa chỉ. Hàng nhãn: "Ngày {n}", "{phương tiện} · {quãng đường}", "Đang đến" hoặc "Đã đến" | 223 |
| Bìa | 3 giây đầu: ảnh điểm đến phủ kín, "Nhìn lại chuyến đi", tên chuyến, "{ngày đi} – {ngày về} · {n} ngày", ảnh đại diện và tên. La Cà chạy vào từ mép trái. Góc dưới ghi công ảnh; trên màn có nút ⓘ mở nguồn ảnh | 224 |
| Thẻ kết | 3,8 giây cuối: bản đồ tối nhìn thẳng xuống, mọi tuyến và ghim; thẻ trắng "Hẹn gặp lại ở chuyến đi sau!", tên chuyến, ba số Ngày, Địa điểm, Km, ảnh đại diện và tên, "Tạo bằng Travel Connect" | 224 |
| Khung vuông 1:1 | Cùng thành phần. Polaroid thu còn 60%, bìa và thẻ kết bỏ hàng ảnh đại diện nếu không đủ chỗ | 223, 224 |

Không có: nhà khối 3D (Vietmap không có chiều cao nhà), số ảnh ở thẻ kết (chuyến chưa gắn được ảnh), chi phí, người đi cùng.

Câu ở tấm "Xuất video" đổi theo nội dung thật: "Video gồm bản đồ, ảnh, tên, địa chỉ các nơi, giờ đến, phương tiện và quãng đường, cùng tên và ảnh đại diện của bạn. Không gồm chi phí và người đi cùng."

## Component

`AppBar`, `MapView`, `Mascot`, `ChipGroup`, `BottomSheet`, `Button`, `IconButton`, `Snackbar`, `StateView`, `PlaceTile`.
Chưa có trong MASTER: trình phát phim trên bản đồ (camera theo nhân vật, tuyến hiện dần, chuyển cảnh ngày), thanh kéo thời gian có nút phát, thanh tiến độ tạo video.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Bắt đầu | La Cà ở nơi đầu tiên, thẻ "Ngày 1", giờ của nơi đầu | Tự phát |
| Đang đi tới nơi kế | Tuyến hiện dần, nhãn "Đang đến", giờ chạy | Tạm dừng, kéo thanh |
| Sang ngày mới | Chữ lớn "Ngày {n}" giữa khung, bản đồ thu nhỏ rồi phóng lại | Không có |
| Hết phim | Đứng ở nơi cuối, nút đổi thành "Xem lại" | Xem lại từ đầu |
| Rỗng | Nhân vật suy nghĩ, "Chưa có gì để nhìn lại", "Thêm vài địa điểm có vị trí vào lịch trình để La Cà cùng bạn đi lại chuyến này nhé." | "Mở lịch trình": về trước, snackbar "Mở tab Lịch trình để thêm địa điểm có vị trí." |
| Mở từ RD-10 ⟨Δ 31/12 TASK-221, Sang chốt⟩ | Không có nút "Xuất video". Giữa hai nơi không có nét tuyến, nhãn "Di chuyển" | Phát, kéo thanh, Tuỳ chọn phim |
| Mở từ RD-10, rỗng ⟨Δ 31/12 TASK-221, Sang chốt⟩ | Nhân vật suy nghĩ, "Chưa có gì để nhìn lại", "Chưa có địa điểm nào định vị được trên bản đồ.", không có nút "Mở lịch trình" | Quay lại |
| Đang tạo video | Thanh tiến độ và phần trăm | "Huỷ": snackbar "Đã huỷ tạo video." |
| Đã tạo video | Tên tệp đã lưu | "Chia sẻ": "Đã mở bảng chia sẻ của điện thoại."; "Xong" |
| Giảm chuyển động | Không tự phát, đứng ở khung đầu | Bấm Phát |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Các nơi theo thứ tự, toạ độ | `ItineraryMap.days[].points[]` (`order`, `name`, `coordinates`) | Nơi trong `unlocatable[]` bị bỏ qua. Không còn nơi nào: trạng thái rỗng |
| Đường đi giữa hai nơi | `segments[].encodedPolyline` | `status = unavailable`: không vẽ đường giả; cách thể hiện chưa vẽ trong mockup |
| Giờ tới nơi | `Itinerary.days[].activities[].startTime` | Không xảy ra |
| Phương tiện, quãng đường chặng | `legs[].transportMode`, `distance` | Thiếu: nhãn "Di chuyển" có icon đường đi |
| Thời gian đi để chạy đồng hồ | `legs[].duration.minutes` | `unknown`: mockup lấy tạm 20 phút, chưa có nguồn |
| Tên thành phố của ngày | `Day.destinationId` đối chiếu `GET /trip/destinations` | Tên chuyến |
| Ảnh nơi, địa chỉ | `Place.coverPhoto`, `PlaceDetail.photos[0]`, `Place.address` (`place-api.md` §3.1, §3.7) ⟨Δ 31/12 TASK-222, 223, 224⟩ | Không có polaroid, thẻ nơi hiện icon ghim; "Địa chỉ: chưa xác định" |
| Ảnh bìa | `Destination.photos[0]` của điểm đến đầu tiên | Nền màu thương hiệu |
| Tên, ảnh đại diện | Hồ sơ của mình | Chưa đặt tên người dùng thì tên hiển thị; không có nữa thì ẩn hàng này. Chưa có ảnh thì chữ cái đầu |
| Km ở thẻ kết | Tổng `legs[].distance.meters` của các chặng trong phim | Thiếu một chặng: "chưa xác định" |
| Video | Chưa có trong contract | Không tạo được |

## Tiêu chí hiển thị

- Người dùng mở phim của chuyến có 2 ngày → La Cà đi qua các nơi có toạ độ theo đúng thứ tự lịch trình, giữa hai ngày có chữ "Ngày 2".
- Chuyến có một nơi không định vị được → phim bỏ qua nơi đó, không vẽ đường tới nơi đó.
- Người dùng chọn "Ngày 2" trong Tuỳ chọn phim → phim chỉ còn các nơi của ngày 2 và chạy lại từ đầu.
- Người dùng tạo video → video không có chi phí và tên người đi cùng.
- Chuyến không có nơi nào có toạ độ → hiện trạng thái rỗng, không có nút Xuất video.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-15 | Bắt đầu phim |
| RD-15b | Đang đi tới nơi kế |
| RD-15c | Sang ngày mới |
| RD-15d | Hết phim |
| RD-15e | Tuỳ chọn phim |
| RD-15f | Xuất video |
| RD-15g | Đang tạo video |
| RD-15h | Đã tạo video |
| RD-15i | Chưa có gì để nhìn lại |

## Ghi chú

- Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng.
- Vẽ đoạn đường dùng cùng dữ liệu với Bản đồ chuyến đi (RD-56, FL-17), theo ADR-E05 cho bản đồ hiển thị.
- Tạo video trên máy hay ở Backend chưa chốt. Làm trên máy thì cần thư viện mới (hard rule #5); lưu vào Thư viện ảnh cần quyền ghi ảnh, chỉ xin lúc bấm "Tạo video".
- La Cà là nhân vật `Mascot`; chỉ chuyển động khi phim chạy.
