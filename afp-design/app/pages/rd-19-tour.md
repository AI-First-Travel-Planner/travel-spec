# RD-19 · Tour

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-30 · OnDetour: OFL-21 |
| Giai đoạn | GĐ1 |
| Mã BRD | FR-ATP-27 |
| Backend | Chưa có. `place-api.md` không có loại tour (`Place.type` chỉ có `attraction`, `lodging`, `dining`). Liên kết nhà cung cấp dùng chung quy tắc `Place.providerUrl` |
| Export | [`rd-19-tour.png`](../exports/screens/rd-19-tour.png) · [`rd-19-tour@states.png`](../exports/screens/rd-19-tour@states.png) |
| Bản chạy thử | [`prototype/index.html?man=19`](../prototype/index.html?man=19) · mã `../prototype/man-19.js` |

## Đi vào và đi ra
- Danh sách "Tour quanh {điểm đến}": nút mũi tên "Xem tất cả Tour" ở dải "Hoạt động quanh {điểm đến}" trong RD-63.
- Chi tiết một tour: chạm thẻ tour ở danh sách, ở dải tour RD-63, ở RD-18 (chip Tour), hoặc thẻ tour trong RD-57.
- Ra:
  - Quay lại: về màn trước. Nếu mở từ RD-18 thì mở lại tấm RD-18 với chữ đang tìm.
  - "Thêm vào lịch": mở tấm "Thêm vào chuyến đi" của RD-63.
  - "Xem trong lịch": về RD-63 ở đúng ngày có tour.
  - "Xem trên trang nhà cung cấp": mở trình duyệt.

## Bố cục
Danh sách "Tour quanh {điểm đến}":
- Thanh trên: nút quay lại, tiêu đề.
- Mỗi thẻ: ảnh lớn, tên tour, điểm đánh giá, thời lượng (vd "4 giờ") hoặc "Chưa có thời lượng", giá "{số tiền} mỗi khách".
- Góc thẻ: nút cộng "Thêm {tên} vào lịch". Tour đã có trong lịch thì thay bằng nhãn có dấu tích "Ngày {n}".

Chi tiết một tour, từ trên xuống:
- Ảnh lớn trượt ngang, chấm chỉ ảnh đang xem. Nút quay lại nổi trên ảnh, nền trắng.
- Tour đã có trong lịch: dòng có dấu tích "Đã có trong ngày {n}".
- Tên tour, điểm đánh giá kèm "{số} đánh giá".
- Hai nhãn: thời lượng (hoặc "Chưa có thời lượng") và tên điểm đến.
- "Điểm nổi bật": ba dòng, mỗi dòng có dấu tích.
- "Mô tả": một đoạn.
- "Giá gồm những gì?": "Đã gồm" và "Chưa gồm", mỗi mục một dòng liệt kê.
- Dòng "Xem trên trang nhà cung cấp", phụ "Ứng dụng không đặt chỗ hay thanh toán." Chỉ hiện khi có liên kết.
- Chân màn cố định: giá kèm "Ước tính mỗi khách" bên trái. Bên phải là nút chính "Thêm vào lịch", hoặc nút "Xem trong lịch" khi tour đã có trong lịch.
- Cuộn qua ảnh thì thanh trên có nền sáng.

## Component
`AppBar`, `IconButton`, `ListRow`, `Button`, `Snackbar`, `StateView`.
Chưa có trong MASTER: thẻ tour có ảnh lớn, giá và thời lượng; ảnh trượt ngang có chấm; khối "Giá gồm những gì?" hai mục Đã gồm, Chưa gồm; chân màn có giá và nút.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Tour quanh điểm đến (RD-19) | Danh sách thẻ | Mở chi tiết, thêm nhanh |
| Một tour (RD-19b) | Ảnh, tên, nổi bật, chân màn "Thêm vào lịch" | Thêm vào lịch |
| Đọc tiếp (RD-19c) | Cuộn tới "Giá gồm những gì?" và liên kết nhà cung cấp | Mở trang nhà cung cấp |
| Thêm vào lịch (RD-19d) | Tấm "Thêm vào chuyến đi" của RD-63 | Chọn ngày, giờ |
| Đã có trong lịch (RD-19e) | "Đã có trong ngày {n}", nút "Xem trong lịch" | Về RD-63 |
| Tour chưa có thời lượng | "Chưa có thời lượng"; tấm thêm yêu cầu chọn "Ở lại bao lâu?" | Chọn thời lượng |
| Không có liên kết nhà cung cấp | Ẩn dòng liên kết | Không có |
| Rỗng | Nhân vật và một câu nói chưa có tour quanh điểm đến, theo MASTER §6 | Quay lại |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách tour | Chưa có trong contract | Trạng thái rỗng |
| Tên, ảnh, điểm, số đánh giá | Chưa có trong contract | Điểm thiếu thì ẩn; ảnh thiếu dùng khung theo loại |
| Thời lượng | Chưa có trong contract | "Chưa có thời lượng" |
| Giá mỗi khách | Chưa có trong contract | "chưa xác định", không ghi 0 |
| Điểm nổi bật, mô tả, đã gồm, chưa gồm | Chưa có trong contract | Ẩn khối |
| Liên kết nhà cung cấp | Chưa có trong contract; quy tắc theo `Place.providerUrl` (`null` thì ẩn) | Ẩn dòng |
| Đã có trong ngày | So với `Activity` trong `Itinerary.days[]` | Không ghi |

## Tiêu chí hiển thị
- Người dùng mở một tour → không thấy nút đặt chỗ hay thanh toán, chỉ có "Thêm vào lịch" và liên kết nhà cung cấp.
- Người dùng thêm tour vào ngày 2 → quay lại thẻ thấy "Đã có trong ngày 2", nút đổi thành "Xem trong lịch".
- Người dùng bấm "Xem trong lịch" → về RD-63 ở ngày có tour.
- Người dùng mở tour không có liên kết → không thấy dòng "Xem trên trang nhà cung cấp".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-19 | Tour quanh điểm đến |
| RD-19b | Một tour |
| RD-19c | Đọc tiếp, tới trang nhà cung cấp |
| RD-19d | Thêm vào lịch |
| RD-19e | Đã có trong lịch |

## Ghi chú
- Phần lấy từ OnDetour, vượt FL-30: danh sách tour, trang chi tiết có ảnh, điểm nổi bật, mô tả, giá gồm và chưa gồm, thêm tour vào lịch (OFL-21). FL-30 chỉ có liên kết tĩnh tới nhà cung cấp.
- Theo FL-30: không đặt chỗ, không thanh toán, không theo dõi lượt bấm, không affiliate. OnDetour có nút "Đặt qua Klook"; bộ RD bỏ nút này.
- Dữ liệu tour cần thêm vào `place-api.md` (loại mới hoặc endpoint riêng) trước khi viết task. Đây là việc của contract, ghi ESCALATION khi tới lượt.
