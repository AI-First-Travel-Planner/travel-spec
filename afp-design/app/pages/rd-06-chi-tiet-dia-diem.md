# RD-06 · Chi tiết địa điểm

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-10, FL-11, FL-12, FL-25 · OnDetour: OFL-19, OFL-29 |
| Giai đoạn | FL-10, 11, 12: GĐ1 · FL-25: GĐ3 |
| Mã BRD | FR-ATP-22, 23, 24; BRULE-ATP-19, 28, 39, 50 · BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Một phần. Chi tiết một nơi: `GET /api/app/v1/place/places/{placeId}`; nơi gần đó: `…/{placeId}/nearby` (`place-api.md` v0.2, CR-013; backend chưa làm). Thêm vào chuyến: `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`. Chấm sao: `GET /api/app/v1/community/places/{placeId}/review-summary`, `PUT` · `DELETE …/reviews/me`; có trong lịch trình của ai: `GET …/shared-trips` (`community-api.md` §2.11). Check-in, đề xuất sửa, báo đóng cửa: chưa có trong contract |
| Export | [`rd-06-chi-tiet-dia-diem.png`](../exports/screens/rd-06-chi-tiet-dia-diem.png) · [`rd-06-chi-tiet-dia-diem@states.png`](../exports/screens/rd-06-chi-tiet-dia-diem@states.png) |
| Bản chạy thử | [`prototype/index.html?man=06`](../prototype/index.html?man=06) · mã `../prototype/man-06.js` |

## Đi vào và đi ra
- Vào: tên nơi ở RD-60, RD-09, RD-10; kết quả ở RD-04; ghim và thẻ ở RD-02; nơi tổ chức ở RD-25; RD-42 khi nơi đã có.
- Ra: "Check-in" → RD-50. "Có trong {n} lịch trình" → RD-10. Nơi gần đó → RD-06 của nơi đó. Thêm vào chuyến (không phải chỗ ở) → tấm Thêm vào lịch của RD-18. "Chỉ đường" mở Google Maps ngoài app.

## Bố cục
- Thanh trên: quay lại; tên nơi (chỉ hiện khi đã cuộn); "Gửi cho bạn bè"; "Chỉ đường bằng Google Maps"; ba chấm "Tuỳ chọn".
- Đầu trang: tên lớn; địa chỉ có icon ghim; sao, điểm, số lượt đánh giá và nhãn loại (Ăn uống, Chỗ ở, Bãi biển, Điểm đến, Mua sắm, Tâm linh, Thiên nhiên, Giải trí); dòng gạch chân "Có trong {n} lịch trình" khi có.
- Dải cảnh báo khi cần: "Nơi này đang tạm đóng cửa." hoặc "Bạn đã báo: {lý do}. Đang chờ kiểm tra."
- Dải ảnh vuốt ngang.
- Bài giới thiệu ngắn, dưới dải ảnh, kèm liên kết tới trang nguồn. Chưa có bài thì ẩn cả phần (CR-013).
- Bảng thông tin, mỗi dòng một icon:
  - "Giờ mở cửa": "07:00 – 21:00". Không có cho chỗ ở.
  - "Thời lượng tham quan": chỉ nơi tham quan. Nguồn là "ước tính theo loại địa điểm" thì hiện nhãn đó cạnh số phút (CR-012).
  - "Món": chỉ quán ăn.
  - Chi phí: "Chi phí mỗi người" (quán ăn), "Phòng mỗi đêm" (chỗ ở), "Vé tham quan" (nơi khác). Giá trị là số tiền, "Miễn phí" hoặc "chưa xác định".
  - "Cách trung tâm": chỉ chỗ ở.
- Dòng nhỏ "Chi phí là ước tính. Cập nhật {ngày}."
- Nút mở gập "Bản đồ": bản đồ nhỏ đứng yên, ghim ở giữa, nút "Chỉ đường".
- Dòng liên kết "Xem trên trang nhà cung cấp", dòng phụ "Ứng dụng không đặt chỗ hay thanh toán."
- Phần đánh giá, bố cục kiểu Google Maps (Sang chọn phương án A 30/12/2026, khung [`rd-06-danh-gia@states.png`](../exports/screens/rd-06-danh-gia@states.png), thay khung chấm sao ở RD-06b và RD-06k):
  - "Tổng quan đánh giá": điểm lớn, hàng sao tô theo điểm lẻ, "{n} đánh giá". Chưa ai chấm thì ẩn.
  - "Xếp hạng và đánh giá", câu "Chia sẻ trải nghiệm để giúp người đi sau." và năm sao rỗng. Đã chấm thì thành "Đánh giá của bạn": ảnh, tên, số sao, thời gian viết, lời đánh giá, nút sửa.
  - "Đánh giá": ba đánh giá mới nhất của người khác, mỗi cái có ảnh đại diện, tên, ba chấm, sao, thời gian viết, lời cắt ở ba dòng kèm "Xem thêm"; từ 4 đánh giá thì có nút "Xem thêm đánh giá ({n})".
- "Check-in tại đây" có nút "Check-in", dưới là bài check-in của mọi người kèm điểm bốn mặt: Đồ ăn, Giá cả, Không gian, Dịch vụ.
- "Tham quan gần đây", "Ăn uống gần đây": dải thẻ trong 15 km, gần trước. Thẻ có ảnh, tên, "Tạm đóng cửa" nếu có, sao và khoảng cách, địa chỉ, nút lưu.
- Nút tròn nổi "+" ở góc dưới: "Lưu hoặc thêm vào chuyến đi".

## Component
`AppBar`, `IconButton`, `PlaceDetail`, `MapView`, `RatingInput`, `ListRow`, `PostCard`, `BottomSheet`, `ChipGroup`, `TextField`, `Banner`, `Snackbar`, `Button`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: nút tròn nổi, dải thẻ nơi gần đây, menu bật ra, bảng điểm bốn mặt.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Nơi tham quan (RD-06) | Có giờ mở cửa, thời lượng, vé | Lưu, thêm, chấm sao, check-in |
| Quán ăn (RD-06e), chỗ ở (RD-06f) | Dòng thông tin theo loại như bố cục | Như trên |
| Thiếu thông tin (RD-06g) | "Giờ mở cửa" kèm dòng "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi". "Thời lượng tham quan" kèm "Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ". Giá "chưa xác định". Địa chỉ "Địa chỉ: chưa xác định". Không có sao: "Đánh giá: chưa xác định" | Vẫn lưu, thêm được |
| Không có toạ độ | Mở Bản đồ thấy "Không định vị được trên bản đồ." | Không có |
| Chưa ai check-in | "Chưa có ai check-in ở đây." | "Check-in" |
| Lưu hoặc thêm (RD-06h) | Tấm "Lưu hoặc thêm": ảnh, tên, địa chỉ; ô ghi chú "Vì sao bạn lưu nơi này? Món nên thử, ai giới thiệu…" (300 ký tự); dòng "Thêm vào chuyến đi" ("Chọn chuyến, ngày và giờ"); dòng "Lưu lại" ("Giữ lại để xem sau"), đã lưu thì "Đã lưu" ("Chạm để bỏ lưu") | Snackbar "Đã lưu nơi này" hoặc "Đã bỏ lưu", có Hoàn tác |
| Chọn chuyến (RD-06i) | Tấm "Thêm vào chuyến nào?": chuyến chưa đi xong, mới trước. Dòng phụ là ngày đi, hoặc "Đã có trong ngày {n}", "Đã có, chưa xếp giờ", "Đang là chỗ ở của chuyến" (khoá, có dấu tích). Cách xa hơn 60 km: thêm "Nơi này cách {thành phố} {km}" | Chỗ ở có giá: đổi chỗ ở, snackbar "Đã đổi chỗ ở của chuyến {thành phố}" có Hoàn tác. Nơi khác: mở tấm chọn ngày giờ |
| Chưa có chuyến | "Bạn chưa có chuyến nào sắp đi." | "Lên lịch với AI" |
| Viết đánh giá (RD-06k) | Màn riêng, mở toàn màn hình: nút đóng, tên nơi; ảnh, tên mình, câu "Mọi người dùng app đều xem được đánh giá này"; năm sao, chữ theo số sao (Tệ, Chưa ổn, Tạm được, Thích, Rất thích), ô "Kể thêm nếu bạn muốn" (500 ký tự) | "Gửi đánh giá" hoặc "Lưu"; "Xoá đánh giá". Snackbar "Cảm ơn bạn đã đánh giá", "Đã lưu đánh giá", "Đã xoá đánh giá" (có Hoàn tác) |
| Tất cả đánh giá | Màn riêng "Đánh giá" kèm tên nơi: tổng điểm, "Đánh giá của bạn", rồi của người khác, mới trước. Chưa ai khác đánh giá hoặc tải lỗi: ẩn khối "Đánh giá" trên trang địa điểm | Tên: mở RD-08. Ba chấm: "Xem trang của {tên}", "Báo cáo {tên}" rồi chọn lý do, snackbar "Đã gửi báo cáo" |
| Có trong lịch trình (RD-06l) | Tấm "Lịch trình công khai", "Chỉ hiện các lịch trình được chia sẻ công khai." | Mở RD-10 |
| Tuỳ chọn | Menu "Đề xuất chỉnh sửa", "Báo đóng cửa hoặc không tồn tại" (khoá khi đã báo) | Chọn mục |
| Báo đóng cửa (RD-06m) | Tấm "Nơi này thế nào?": Tạm đóng cửa, Đóng cửa hẳn, Không có nơi này, Trùng với nơi khác | Snackbar "Đã gửi báo cáo" có Hoàn tác; dải cảnh báo hiện ở đầu trang |
| Đề xuất sửa (RD-06n) | "Đề xuất chỉnh sửa": chip Tên, Địa chỉ, Giờ mở cửa, Giá, Loại, Ảnh (chọn sẵn Giờ mở cửa); ô "{mục} đúng là gì?" | "Gửi đề xuất": snackbar "Đã gửi đề xuất. Cảm ơn bạn" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên, loại | `Place.name`, `Place.type`, `Place.category` | `category` null hoặc lạ: nhãn chung theo `type` |
| Địa chỉ | `Place.address` | null: "Địa chỉ: chưa xác định" |
| Loại quán ăn | `Place.diningCategory` (`place-api.md` v0.3) | null hoặc lạ: nhãn "Ăn uống" |
| Số điện thoại (bố cục chưa vẽ, CR-014) | `PlaceDetail.phone` | null: ẩn dòng |
| Bài giới thiệu | `PlaceDetail.introduction` (`text`, `sourceUrl`) | null: ẩn phần |
| Nơi gần đó | `NearbyPlace` (`place`, `distanceMeters`) | Rỗng: ẩn dải |
| Giờ mở cửa | `Place.openingHours` (`status`, `weekly`) | `status` = `unknown`: nhãn thiếu giờ, xem Ghi chú |
| Thời lượng | `Place.visitDuration.minutes` | null: dòng "Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ" |
| Chi phí | `Place.price.amountVnd`, `unit` | null: "chưa xác định". 0 chỉ khi nguồn xác nhận miễn phí |
| Món | `Place.dishes` | null: "chưa xác định" |
| Điểm, số lượt đánh giá ở đầu trang | `ReviewSummary.averageStars`, `count` (người dùng app chấm) | `count` = 0: "Đánh giá: chưa xác định". Đang tải, lỗi: ẩn |
| Điểm trên thẻ nơi gần đây | `Place.rating`, `ratingCount` | null: ẩn |
| Đánh giá của bạn | `ReviewSummary.myReview` | null: "Xếp hạng và đánh giá". Đang tải, lỗi: ẩn khối |
| Đánh giá của mọi người | `Review[]` của `…/reviews` (`author`, `stars`, `content`, `createdAt`, `isMine`) | `content` null: không có dòng chữ |
| Có trong {n} lịch trình | `pagination.total` của `…/shared-trips` | 0, đang tải, lỗi: ẩn dòng |
| Toạ độ, bản đồ | `Place.coordinates` | null: "Không định vị được trên bản đồ." |
| Trang nhà cung cấp | `Place.providerUrl` | null: ẩn dòng liên kết |
| Ngày cập nhật | `Place.updatedAt`, `price.updatedAt` | Ẩn chữ "Cập nhật" |
| Ảnh | `PlaceDetail.photos`; thẻ nơi gần đây dùng `Place.coverPhoto` (`place-api.md` v0.4) | Rỗng hoặc null: khung theo loại |
| Tác giả, giấy phép ảnh (bố cục chưa vẽ, CR-014) | `Photo.author`, `license`, `licenseUrl`, `sourceUrl` | Ẩn trường null |
| Khoảng cách trung tâm | Chưa có trong contract | Ẩn dòng |
| Check-in | Chưa có trong contract | Ẩn khối |

## Tiêu chí hiển thị
- Người dùng mở nơi thiếu giờ mở cửa → thấy dòng nhắc kiểm tra trước khi đi, không thấy giờ đoán.
- Người dùng mở nơi thiếu giá → thấy "chưa xác định", không thấy 0 đ.
- Người dùng thêm một chỗ ở vào chuyến → chỗ ở của chuyến đổi ngay, snackbar có Hoàn tác.
- Người dùng thêm nơi đã có trong ngày 2 → dòng chuyến đó khoá, ghi "Đã có trong ngày 2".
- Người dùng gửi báo đóng cửa → đầu trang hiện "Bạn đã báo: …. Đang chờ kiểm tra.", báo cáo nằm ở RD-42 thẻ Chỉnh sửa.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-06 | Một nơi tham quan |
| RD-06b | Bản đồ, đánh giá |
| RD-06c | Check-in của mọi người |
| RD-06d | Gần đây |
| RD-06e | Quán ăn |
| RD-06f | Chỗ ở |
| RD-06g | Nơi còn thiếu thông tin |
| RD-06h | Lưu hoặc thêm |
| RD-06i | Chọn chuyến để thêm |
| RD-06k | Viết đánh giá, khung mới ở `rd-06-danh-gia@states.png` |
| RD-06l | Có trong lịch trình của ai |
| RD-06m | Báo đóng cửa |
| RD-06n | Đề xuất chỉnh sửa |

## Ghi chú
- Phần ngoài FL, lấy từ OnDetour: check-in của mọi người, "Có trong {n} lịch trình", nơi gần đây, lưu kèm ghi chú (OFL-19); đề xuất sửa và báo đóng cửa (OFL-29). Chấm sao 1 đến 5 thuộc FL-25.
- Nhãn thiếu giờ mở cửa trong mockup ("Chưa có giờ mở cửa — hãy kiểm tra trước khi đi") khác chữ ở MASTER §7 ("chưa rõ giờ mở cửa, kiểm trước khi đi"). Cần chốt một chữ.
- Điểm ở đầu trang là điểm của người dùng app, có cộng lần chấm của mình (Sang chốt 30/12/2026, TASK-184).
