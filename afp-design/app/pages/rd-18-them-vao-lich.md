# RD-18 · Thêm vào lịch

| | |
|---|---|
| Loại | Tấm trượt |
| Tính năng | FL-10, FL-11, FL-12, FL-16 · OnDetour: OFL-08 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-30; FR-ATP-22, 23, 24, 30, 35; BRULE-ATP-12, 19, 28, 35, 39 |
| Backend | Một phần. Tìm nơi `GET /api/app/v1/place/destinations/{destinationId}/places` (`type`, `q`, `limit`, `offset`); đưa vào lịch bằng `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`. Tour, nhập thủ công, ghim vị trí: chưa có trong contract |
| Export | [`rd-18-them-vao-lich.png`](../exports/screens/rd-18-them-vao-lich.png) · [`rd-18-them-vao-lich@states.png`](../exports/screens/rd-18-them-vao-lich@states.png) |
| Bản chạy thử | [`prototype/index.html?man=18`](../prototype/index.html?man=18) · mã `../prototype/man-18.js` |

## Đi vào và đi ra
- Vào: nút cộng ở RD-63, chọn Địa điểm tham quan, Nhà hàng, Khách sạn, nơi lưu trú hoặc Tìm tour. Tấm mở đúng loại đã chọn.
- Ra:
  - Chọn nơi tham quan hoặc quán ăn: mở tấm "Thêm vào chuyến đi" của RD-63 (khung RD-63m).
  - Chọn chỗ ở: đổi chỗ ở của chuyến, đóng tấm, snackbar "Đã đổi chỗ ở sang {tên}".
  - Chọn tour: mở RD-19; quay lại thì mở lại đúng tấm này, còn nguyên chữ đang tìm.
  - Nút đóng: về RD-63, không đổi gì.

## Bố cục
Tấm tìm, từ trên xuống:
- Đầu tấm: "{Địa điểm | Quán ăn | Chỗ ở | Tour} tại {điểm đến}", dòng phụ "Thêm vào ngày {n}", nút đóng.
- Ô tìm "Nhập tên địa điểm", nút xoá chữ khi có chữ. Tìm không cần dấu.
- Chưa gõ: bốn chip Tham quan, Ăn uống, Chỗ ở, Tour.
- "Tìm gần đây" với nút "Xoá hết", tối đa bốn chip. Chỉ nhớ chữ đã dẫn tới một nơi được chọn.
- "Chưa xếp giờ" (khi xem Tham quan hoặc Ăn uống và có nơi chưa xếp): mỗi dòng có icon đồng hồ cát, tên, "Chọn ngày và giờ để đưa vào lịch".
- Tiêu đề danh sách: "Nơi gợi ý", "Quán ăn gợi ý", "Chỗ ở gợi ý" hoặc "Tour gợi ý".
- Mỗi dòng:
  - Ảnh hoặc icon theo loại; tên; địa chỉ đầy đủ (tour không có); điểm đánh giá; khoảng cách.
  - Thông tin theo loại:
    - Nơi tham quan, quán ăn: "Mở cửa 07:00–17:30" hoặc "Chưa có giờ mở cửa".
    - Chỗ ở: "{giá} một đêm".
    - Tour: giá và thời lượng.
  - Thiếu thời lượng thì thêm dòng "Chưa có thời lượng".
  - Nơi đã có trong lịch ghi "Đã có trong ngày {n}"; chỗ ở đang dùng ghi "Đang chọn" và không chạm được.
- Đang gõ: bỏ chip, tìm trong mọi loại, hiện một danh sách chung.
- Chân tấm: hai nút "Ghim vị trí" và "Nhập thủ công".

Tấm "Nhập thủ công":
- Đầu tấm như trên. Nút chữ "Quay lại tìm kiếm".
- "Tên hoạt động": ô "Nhập tên hoạt động", tối đa 60 ký tự. Ba chip điền nhanh: Đi dạo, Mua sắm, Gặp bạn bè. Mở từ ô tìm có chữ mà không ra kết quả thì điền sẵn chữ đó.
- Dòng "Ghim vị trí trên bản đồ", phụ "Chưa ghim thì nơi này không hiện trên bản đồ". Đã ghim thì "Đã ghim vị trí", phụ "Chạm để ghim lại".
- Nút chính "Chọn ngày và giờ", khoá khi tên trống. Bấm thì mở tấm "Thêm vào chuyến đi" của RD-63.

Màn "Ghim vị trí" (toàn màn):
- Bản đồ điểm đến, ghim đứng giữa, kéo bản đồ bên dưới.
- Thanh trên: nút quay lại, tên điểm đến.
- Chân: "Kéo bản đồ để đưa ghim tới đúng chỗ", nút chính "Ghim ở đây". Xong thì về tấm "Nhập thủ công".

## Component
`BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `TextField`, `ListRow`, `MapView`, `Button`, `IconButton`, `Snackbar`, `Mascot`, `StateView`.
Chưa có trong MASTER: chip "Tìm gần đây" có nút "Xoá hết"; màn ghim vị trí với ghim cố định giữa màn.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Nơi tham quan (RD-18) | Chip Tham quan đang chọn, "Nơi gợi ý" | Chọn nơi |
| Quán ăn (RD-18b) | "Quán ăn gợi ý" | Chọn quán |
| Chỗ ở (RD-18c) | "Chỗ ở gợi ý", giá một đêm, chỗ đang dùng ghi "Đang chọn" | Đổi chỗ ở |
| Tour (RD-18d) | "Tour gợi ý", giá, thời lượng | Mở RD-19 |
| Gõ để tìm (RD-18e) | Danh sách chung mọi loại | Chọn nơi |
| Không thấy kết quả | Nhân vật, "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | Nhập thủ công |
| Loại chưa có dữ liệu | "Chưa có dữ liệu của {điểm đến}. Bạn có thể nhập thủ công." | Nhập thủ công |
| Nơi chưa có thời lượng (RD-18f) | Tấm "Thêm vào chuyến đi" ghi "Chưa có thời lượng tham quan, bạn chọn giúp nhé."; nút khoá tới khi chọn | Chọn thời lượng |
| Nhập thủ công (RD-18g) | Ô tên đã có chữ, nút "Chọn ngày và giờ" mở | Tiếp |
| Ghim vị trí (RD-18h) | Bản đồ, ghim giữa | Ghim ở đây |
| Đang tải | Khung xương danh sách, theo MASTER §6 | Không có |
| Lỗi, mất mạng | Theo MASTER §6, trong vùng danh sách; ô tìm và hai nút chân vẫn dùng được | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách theo loại | `GET …/places?type=` với `attraction`, `dining` hoặc `lodging` | Trạng thái loại chưa có dữ liệu |
| Kết quả tìm | `GET …/places?q=` (2–100 ký tự) | Trạng thái không thấy kết quả |
| Tên, loại | `Place.name`, `Place.type` | Không thiếu |
| Điểm đánh giá | `Place.rating`, `ratingCount` | Ẩn |
| Giờ mở cửa | `Place.openingHours` | `unknown`: "Chưa có giờ mở cửa" |
| Thời lượng | `Place.visitDuration.minutes` | `unknown`: "Chưa có thời lượng" |
| Giá một đêm | `Place.price.amountVnd` (`per_room_night`) | Ghi "chưa xác định" |
| Địa chỉ, ảnh, khoảng cách | Chưa có trong contract | Ẩn |
| Chưa xếp giờ | `Itinerary.unscheduledSuggestions[]` | Ẩn mục |
| Đã có trong ngày | So `Place.id` với `Activity.place.id` trong lịch | Không ghi |
| Tour | Chưa có trong contract (`type` không có tour) | Trạng thái loại chưa có dữ liệu |
| Tìm gần đây | Lưu trên máy | Ẩn mục |

## Tiêu chí hiển thị
- Người dùng gõ "bien" → thấy Biển An Bàng, Biển Mỹ Khê cùng các nơi có chữ "biển".
- Người dùng chọn nơi chưa có thời lượng → không đưa vào lịch có giờ được tới khi chọn thời lượng; hoặc chọn "Chưa xác định ngày giờ".
- Người dùng chọn chỗ ở khác → snackbar "Đã đổi chỗ ở sang {tên}", có Hoàn tác.
- Người dùng nhập thủ công mà không ghim → nơi đó có trong lịch nhưng không hiện trên bản đồ.
- Người dùng mở tour rồi quay lại → tấm mở lại, giữ chữ đang tìm.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-18 | Nơi tham quan |
| RD-18b | Quán ăn |
| RD-18c | Chỗ ở |
| RD-18d | Tour |
| RD-18e | Gõ để tìm |
| RD-18f | Nơi chưa có thời lượng |
| RD-18g | Nhập thủ công |
| RD-18h | Ghim vị trí |

## Ghi chú
- Phần lấy từ OnDetour, vượt FL: tour, nhập thủ công, ghim vị trí, tìm gần đây (OFL-08). Contract chỉ nhận `placeId` thuộc dữ liệu điểm đến (`ITINERARY_PLACE_NOT_ALLOWED`), nên nơi nhập thủ công chưa lưu được.
- Thứ tự kết quả tìm theo contract là số lượt đánh giá giảm dần rồi điểm đánh giá (`place-api.md` v0.9, CQ-PL-01). Mockup chưa thể hiện thứ tự.
- Mockup hiện dòng "Chưa có giờ mở cửa"; MASTER §7 dùng "chưa rõ giờ mở cửa, kiểm trước khi đi". Cần chọn một bản.
