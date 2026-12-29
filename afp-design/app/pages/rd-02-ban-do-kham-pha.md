# RD-02 · Bản đồ khám phá

| | |
|---|---|
| Loại | Màn |
| Tính năng | F-66 (FR-KP-66) · OnDetour: OFL-16 |
| Giai đoạn | Không chia giai đoạn · Could |
| Mã BRD | Không có |
| Backend | Một phần. Lớp Tham quan, Ăn uống: `GET /api/app/v1/place/destinations/{destinationId}/places` với `type`. Danh sách thành phố: `GET /api/app/v1/trip/destinations`. Chuyến đang đi: `GET /api/app/v1/trip/trips`. Lưu nơi: `community-api` §2.10. Bạn bè, lịch trình: `GET /community/feed` theo điểm đến. Check-in, sự kiện, tour, ghim theo khung nhìn: chưa có trong contract |
| Export | [`rd-02-ban-do-kham-pha.png`](../exports/screens/rd-02-ban-do-kham-pha.png) · [`rd-02-ban-do-kham-pha@states.png`](../exports/screens/rd-02-ban-do-kham-pha@states.png) |
| Bản chạy thử | [`prototype/index.html?man=02`](../prototype/index.html?man=02) · mã `../prototype/man-02.js` |

## Đi vào và đi ra
- Vào: nút Bản đồ ở RD-60 Khám phá. Mở ra luôn ở lớp Đề xuất, tấm dưới thu gọn.
- Ra:
  - Ghim hoặc thẻ nơi tham quan, quán ăn → RD-06. Tour → RD-19. Lịch trình → RD-10. Check-in của bạn bè → RD-09. Sự kiện → RD-25.
  - Ô "Tìm địa điểm", nút "Tìm bạn bè" → RD-04.
  - "Lên lịch ở {thành phố} cùng AI", "Lên lịch với AI" → RD-01 Trang chủ, ô kể cho AI điền sẵn "{thành phố}, ".
  - Thẻ "Đang đi" → chuyến đang đi (RD-63).
  - Nút quay lại → RD-60.

## Bố cục
- Bản đồ cả thành phố phủ toàn màn, kéo và phóng to được.
- Thanh trên: nút quay lại; nút tên thành phố có mũi tên xuống (mở "Đổi thành phố"); nút ô "Tìm địa điểm".
- Hàng lớp vuốt ngang, mỗi lớp có icon: Đề xuất, Bạn bè, Sự kiện, Tham quan, Ăn uống, Tour & vé, Lịch trình. Lớp đang chọn tự cuộn vào giữa.
- Ghim đổi theo lớp, màu theo lớp. Tên ghim đè lên ghim khác thì ẩn tên, ghim vẫn bấm được. Lớp Bạn bè dùng ảnh đại diện làm ghim. Lớp Sự kiện đặt ghim đúng nơi tổ chức.
- Kéo hoặc phóng to bản đồ đủ xa thì hiện nút "Tìm ở khu vực này".
- Nút icon "Về vị trí của tôi" ở góc phải, ẩn khi tấm dưới mở rộng.
- Tấm dưới có tay nắm: vuốt lên để mở rộng, vuốt xuống để thu. Nội dung theo lớp:
  - Đề xuất: thẻ "Đang đi" (thành phố, ngày) nếu có chuyến đang đi ở đây; không thì thẻ "Lên lịch ở {thành phố} cùng AI", dòng phụ "Kể ngày đi và sở thích, AI gợi ý tới 3 phương án." Tiếp theo "Sáng nay đi đâu?" với chip Cà phê, Ăn sáng, Tham quan, Sự kiện. Rồi "Nổi bật quanh {thành phố}" có mũi tên sang lớp Tham quan, dưới là dải thẻ ảnh.
  - Bạn bè: "Bạn bè ở {thành phố}", dòng nhỏ "{n} check-in", danh sách bài: ảnh, tên nơi, "{tên} · {lúc}", sao.
  - Sự kiện: "Sự kiện tại {thành phố}", dòng nhỏ "{n} sự kiện". Danh sách theo thời gian, mô tả ở RD-25.
  - Tham quan, Ăn uống: "{Tham quan|Ăn uống} quanh {thành phố}", chip "Phổ biến" và "Gần đây", lưới thẻ: ảnh, tên, sao, địa chỉ.
  - Tour & vé: "Tour & vé tại {thành phố}", lưới thẻ: ảnh, tên, giá, sao.
  - Lịch trình: "Lịch trình tại {thành phố}", lưới thẻ: ảnh, tên, "{thành phố} · {n} ngày · {n} người", người đăng.
- Mỗi thẻ nơi có nút dấu trang "Lưu {tên}" ở góc.

## Component
`MapView`, `IconButton`, `Tabs`, `BottomSheet`, `ChipGroup`, `ListRow`, `PlaceRow`, `Avatar`, `SearchField`, `Dialog`, `Snackbar`, `Button`, `StateView`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: hàng lớp bản đồ có icon, ghim có tên và ghim ảnh đại diện, tấm dưới kéo hai nấc, thẻ ảnh có nút lưu, nút nổi "Tìm ở khu vực này".

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Lớp có dữ liệu (RD-02, d, e, f, g, h) | Ghim và tấm dưới theo lớp | Chạm ghim, thẻ, lưu |
| Bạn bè, chưa theo dõi ai (RD-02b) | "Theo dõi bạn bè để xem họ đã đi đâu", "Check-in và lịch trình công khai của người bạn theo dõi sẽ hiện trên bản đồ." | "Tìm bạn bè" |
| Bạn bè chưa check-in ở đây | "Bạn bè chưa check-in ở {thành phố}", "Theo dõi thêm người để thấy nhiều nơi hơn." | "Tìm bạn bè" |
| Tấm dưới mở rộng (RD-02i) | Tấm chiếm phần lớn màn, nút vị trí ẩn | Vuốt xuống để thu |
| Đổi thành phố (RD-02j) | Tấm "Đổi thành phố": ô "Tìm tỉnh, thành phố"; "Tìm gần đây" có "Xoá hết"; dòng "Gần bạn" ("Khám phá quanh vị trí của bạn" hoặc "Cần cho phép dùng vị trí"); "Điểm đến gợi ý" là danh sách ảnh, tên, "Việt Nam" | Chọn thành phố; không thấy: "Chưa có “{lời tìm}”. Ứng dụng đang có {n} điểm đến trong nước." |
| Xin quyền vị trí (RD-02k) | Hộp thoại "Dùng vị trí của bạn?", "Để đưa bản đồ về chỗ bạn đang đứng và gợi ý nơi gần. Không cho phép thì bản đồ vẫn dùng bình thường." | "Để sau": snackbar "Bản đồ vẫn dùng được khi không bật vị trí." "Cho phép": đưa bản đồ về vị trí |
| Lớp chưa có dữ liệu (RD-02l) | "Chưa có dữ liệu {sự kiện|nơi tham quan|quán ăn|tour|lịch trình} ở {thành phố}", "Bạn vẫn có thể kể cho AI để được gợi ý nơi đi ở đây." | "Lên lịch với AI" |
| Lọc sự kiện ra rỗng | "Không có sự kiện nào trong thời gian này." | Đổi chip lọc |
| Đã lưu nơi | Dấu trang tô đặc, snackbar "Đã lưu {tên}." hoặc "Đã bỏ lưu.", có Hoàn tác | Chạm lại để bỏ |
| Tìm lại khu vực | Snackbar "Đã tìm lại trong khu vực đang xem." | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6, áp cho tấm dưới; bản đồ nền vẫn kéo được | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách thành phố | `Destination` qua `GET /trip/destinations` | Không tải được: trạng thái lỗi trong tấm |
| Tham quan, Ăn uống | `Place` (`type` = `attraction`, `dining`): `name`, `coordinates`, `rating`, `ratingCount` | `rating` null: "Đánh giá: chưa xác định". `coordinates` null: không có ghim, vẫn có thẻ |
| Địa chỉ, ảnh của nơi | `Place.address`, `Place.coverPhoto` (`place-api` v0.4). Tác giả, giấy phép của ảnh ghi ở RD-06; ảnh thiếu tác giả thì không hiện (TASK-138, bật ở TASK-134, Sang chốt 29/12/2026) | "Địa chỉ chưa xác định"; ảnh thì khung theo loại |
| Thứ tự "Gần đây" | Tính từ `coordinates` và vị trí người dùng | Chưa có vị trí: xếp như "Phổ biến" |
| Thứ tự "Phổ biến" | `ratingCount` giảm dần | Nơi thiếu đánh giá xếp cuối |
| Chuyến đang đi | `Trip` qua `GET /trip/trips` | Hiện thẻ lên lịch với AI |
| Bạn bè, lịch trình | Chuyến chia sẻ qua `GET /community/feed` theo `destinationId`; không có toạ độ nên chưa có ghim (Sang chốt 29/12/2026) | Bạn bè: "Bạn bè chưa chia sẻ chuyến nào ở {thành phố}". Lịch trình: "Chưa có dữ liệu …" |
| Sự kiện, tour | Chưa có trong contract. Bản dev, staging dùng dữ liệu mẫu, bản prod ẩn hai lớp (Sang chốt 29/12/2026) | Trạng thái "Chưa có dữ liệu …" |

## Tiêu chí hiển thị
- Người dùng chạm lớp Ăn uống → ghim và tấm dưới chỉ còn quán ăn, tấm dưới về nấc thu gọn.
- Người dùng chạm "Về vị trí của tôi" lần đầu → hỏi quyền trước; từ chối thì bản đồ vẫn dùng được.
- Người dùng chạm "Lên lịch ở Hội An cùng AI" → về Trang chủ, ô kể cho AI đã có "Hội An, ".
- Lớp không có dữ liệu ở thành phố đang xem → ghi rõ chưa có dữ liệu, không để tấm trống.
- Nơi thiếu điểm đánh giá → thẻ ghi "Đánh giá: chưa xác định", không hiện 0 sao.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-02 | Đề xuất |
| RD-02b | Bạn bè, chưa theo dõi ai |
| RD-02c | Bạn bè đã check-in |
| RD-02d | Sự kiện |
| RD-02e | Tham quan |
| RD-02f | Ăn uống |
| RD-02g | Tour & vé |
| RD-02h | Lịch trình |
| RD-02i | Kéo tấm dưới lên |
| RD-02j | Đổi thành phố |
| RD-02k | Xin quyền vị trí |
| RD-02l | Thành phố chưa có dữ liệu |

## Ghi chú
- Màn thuộc F-66 (Could, Cần CR). Sang cho dựng 27/12/2026; phiếu CR với khách đi riêng. Phiếu: TASK-133, 134, 164, 165.
- Mockup cho đổi sang thành phố ngoài sáu điểm đến của backend (Huế, Nha Trang, Hà Tiên). Backend hiện chỉ có sáu điểm đến; RD-02l là cách hiện khi một lớp không có dữ liệu.
- Lớp Đề xuất dùng icon lấp lánh; khác MASTER §1 nguyên tắc 2. Sang chốt 29/12/2026: giữ icon như export ở màn này.
- Bản đồ hiển thị theo ADR-E05 (Vietmap, sửa 26/12/2026). Ghim lệch toạ độ trong mockup chỉ là minh hoạ.
