# RD-04 · Tìm

| | |
|---|---|
| Loại | Màn |
| Tính năng | Không có FL · OnDetour: OFL-18 |
| Giai đoạn | Chưa xếp (ngoài Feature List) |
| Mã BRD | Không có |
| Backend | Một phần. Địa điểm, chỗ ở theo một điểm đến: `GET /api/app/v1/place/destinations/{destinationId}/places` với `q`, `type`. Người, bài viết, lịch trình, tour, sự kiện: chưa có trong contract |
| Export | [`rd-04-tim.png`](../exports/screens/rd-04-tim.png) · [`rd-04-tim@states.png`](../exports/screens/rd-04-tim@states.png) |
| Bản chạy thử | [`prototype/index.html?man=04`](../prototype/index.html?man=04) · mã `../prototype/man-04.js` |

## Đi vào và đi ra
- Vào: nút Tìm ở RD-60 Khám phá; ô "Tìm địa điểm" và nút "Tìm bạn bè" ở RD-02; nút "Tìm địa điểm" ở RD-42 khi chưa có chỉnh sửa.
- Ra theo loại kết quả:
  - Người dùng → RD-08. Bài viết → RD-09 bài đầy đủ. Lịch trình → RD-10.
  - Địa điểm, Lưu trú → RD-06. Tour → RD-19. Sự kiện → RD-25.
  - Nút "Đóng góp địa điểm" khi không thấy kết quả → RD-42.
  - Nút quay lại → màn trước.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại và ô tìm. Chữ mờ trong ô: "Tìm người, nơi, tour, sự kiện". Tối đa 60 ký tự. Có chữ thì hiện nút x "Xoá chữ đang tìm". Mở màn mà chưa có chữ thì con trỏ nằm sẵn trong ô.
- Chưa gõ gì:
  - "Tìm gần đây" kèm nút chữ "Xoá hết", dưới là các chip có icon đồng hồ. Chỉ hiện khi có lời tìm cũ.
  - "Đi đâu, ăn gì?": chip Đà Nẵng, Hội An, Vũng Tàu, Cà phê, Bánh khọt, Biển. Chạm chip là tìm luôn.
  - Chưa có lời tìm cũ thì thêm khối nhân vật chào: "Tìm mọi thứ cho chuyến đi", "Người để theo dõi, địa điểm, chỗ ở, tour, sự kiện, bài check-in và lịch trình được chia sẻ công khai. Gõ không dấu cũng được."
- Đã gõ, có kết quả:
  - Hàng thẻ vuốt ngang: "Tất cả", rồi các thẻ "{Loại} · {số}" chỉ cho loại có kết quả. Số trên 99 ghi "99+". Thẻ đang chọn tự cuộn vào giữa.
  - Thẻ "Tất cả" chia nhóm theo thứ tự Địa điểm, Lịch trình, Bài viết, Người dùng, Lưu trú, Tour, Sự kiện. Mỗi nhóm có tiêu đề "{Loại} · {số}" kèm mũi tên sang thẻ riêng, và tối đa 3 dòng.
  - Thẻ riêng: toàn bộ danh sách, cuối có "Đã hiện hết kết quả".
- Một dòng kết quả theo loại:
  - Người dùng: ảnh đại diện, tên, "@{tên người dùng} · {n} theo dõi", nút "Theo dõi" hoặc "Đang theo dõi" ngay trên dòng.
  - Bài viết: ảnh, tên nơi, "{người đăng} · {lúc}", sao hoặc "Đánh giá: chưa xác định".
  - Lịch trình: ảnh, tên chuyến, "{n} ngày · {người đăng}", "{số thích} · Dùng {n} lần".
  - Địa điểm: ảnh hoặc icon ghim, tên, sao hoặc "Đánh giá: chưa xác định", địa chỉ hoặc "Địa chỉ chưa xác định".
  - Lưu trú: icon giường, tên, "{giá} một đêm", khu vực hoặc "Nơi chưa xác định".
  - Tour: ảnh, tên, sao, "{giá} một người".
  - Sự kiện: ảnh, tên, thời gian hoặc "Thời gian chưa xác định", "{nơi tổ chức}, {thành phố}".

## Component
`AppBar`, `SearchField`, `ChipGroup`, `Tabs`, `ListRow`, `PlaceRow`, `Avatar`, `Button`, `StateView`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng người dùng có nút Theo dõi, dòng kết quả lịch trình, dòng sự kiện, tiêu đề nhóm có mũi tên.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Lần đầu (RD-04) | Gợi ý "Đi đâu, ăn gì?" và khối nhân vật chào | Gõ hoặc chạm chip |
| Có tìm gần đây (RD-04b) | Chip lời tìm cũ, nút "Xoá hết" | Chạm chip để tìm lại; "Xoá hết" |
| Kết quả, thẻ Tất cả (RD-04c) | Nhóm theo loại, mỗi nhóm 3 dòng | Chạm tiêu đề nhóm để sang thẻ riêng |
| Kết quả, một thẻ (RD-04d, e, f) | Toàn bộ dòng của loại, cuối "Đã hiện hết kết quả" | Mở kết quả, Theo dõi |
| Không thấy kết quả (RD-04h) | Nhân vật có lỗi, "Không thấy kết quả cho “{lời tìm}”", "Thử tên thành phố, tên quán hoặc tên người." Ba chip gợi ý | Chạm chip; nút chữ "Đóng góp địa điểm" |
| Đang tải | Theo MASTER §6 | Không có |
| Lỗi | Theo MASTER §6 | Thử lại |
| Mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Địa điểm, lưu trú | `Place` qua `GET …/places?q=`: `name`, `type` (`attraction`, `lodging`, `dining`), `rating`, `ratingCount`, `price.amountVnd` | `rating` null: "Đánh giá: chưa xác định". `amountVnd` null: "chưa xác định", không hiện 0 |
| Địa chỉ địa điểm | Chưa có trong contract | "Địa chỉ chưa xác định" |
| Người dùng, tên người dùng, số theo dõi | Chưa có trong contract | Ẩn số theo dõi |
| Bài viết, lịch trình chia sẻ | Chưa có trong contract | Không có nhóm đó |
| Tour, giá tour | Chưa có trong contract | Không có nhóm đó |
| Sự kiện, thời gian | Chưa có trong contract | "Thời gian chưa xác định" |
| Tìm gần đây | Lưu trên máy, tối đa 6 lời, không trùng khi bỏ dấu | Ẩn khối |

## Tiêu chí hiển thị
- Người dùng gõ "da nang" → thấy kết quả có "Đà Nẵng", vì tìm không phân biệt dấu.
- Người dùng mở một kết quả → lời đang tìm vào đầu "Tìm gần đây"; lời trùng khi bỏ dấu không lặp lại.
- Người dùng chạm "Theo dõi" trên dòng người dùng → nút đổi thành "Đang theo dõi", không rời màn.
- Loại không có kết quả → không có thẻ của loại đó trong hàng thẻ.
- Sự kiện chưa có giờ → dòng ghi "Thời gian chưa xác định", không để trống.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-04 | Lần đầu tìm |
| RD-04b | Có tìm gần đây |
| RD-04c | Kết quả, tất cả |
| RD-04d | Người dùng |
| RD-04e | Lịch trình |
| RD-04f | Sự kiện |
| RD-04g | Xem sự kiện (mở trang sự kiện, bố cục ở RD-25) |
| RD-04h | Không thấy kết quả |

## Ghi chú
- Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng.
- Contract tìm địa điểm theo từng điểm đến (`destinationId` bắt buộc). Màn này tìm trên mọi nơi một lần; cần endpoint tìm chung hoặc gọi lần lượt sáu điểm đến, chờ chốt.
- Tìm không dấu ở contract còn ⏳ (`q`: "không phân biệt hoa thường và dấu").
- Mockup có kết quả ở nơi ngoài sáu điểm đến của backend (Huế, Nha Trang). Backend hiện chỉ có sáu điểm đến.
