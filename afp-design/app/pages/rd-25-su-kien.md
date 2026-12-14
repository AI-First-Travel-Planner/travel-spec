# RD-25 · Sự kiện

| | |
|---|---|
| Loại | Màn (trang sự kiện); danh sách nằm trong tấm dưới của RD-02 |
| Tính năng | Không có FL · OnDetour: OFL-20 |
| Giai đoạn | Chưa xếp (ngoài Feature List) |
| Mã BRD | Không có |
| Backend | Chưa có. Contract chưa có sự kiện, tham gia, lưu sự kiện. Thêm vào chuyến dùng được `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`, nhưng contract chưa nhận hoạt động không phải `Place` |
| Export | [`rd-25-su-kien.png`](../exports/screens/rd-25-su-kien.png) · [`rd-25-su-kien@states.png`](../exports/screens/rd-25-su-kien@states.png) |
| Bản chạy thử | [`prototype/index.html?man=25`](../prototype/index.html?man=25) · mã `../prototype/man-25.js` |

## Đi vào và đi ra
- Vào: lớp Sự kiện ở RD-02; kết quả Sự kiện ở RD-04; thẻ Sự kiện ở Đã lưu (RD-36).
- Ra: "Địa điểm" → RD-06 của nơi tổ chức. "Check-in" → RD-50. Tên người tham gia → RD-08. "Chỉ đường" mở Google Maps ngoài app. Thêm vào chuyến → tấm Thêm vào lịch của RD-18.

## Bố cục
Danh sách theo thời gian (trong tấm dưới RD-02, lớp Sự kiện):
- Tiêu đề "Sự kiện tại {thành phố}", dòng nhỏ "{n} sự kiện".
- Chip lọc: Tất cả, Hôm nay, Cuối tuần, Tháng này.
- Ba nhóm theo thứ tự: "Đang diễn ra", "Sắp tới", "Chưa rõ ngày". Trong nhóm, sự kiện gần nhất trước.
- Một dòng: ảnh; tên; "{Miễn phí | giá | Vé chưa xác định} · {loại}"; ngày và giờ bắt đầu; "{nơi tổ chức}, {thành phố}"; nhãn "Đang tham gia" nếu đã tham gia.

Trang một sự kiện, từ trên xuống:
- Thanh trên: quay lại; tên (hiện khi cuộn qua ảnh); "Gửi cho bạn bè".
- Ảnh vuốt ngang, có chấm khi nhiều ảnh.
- Tên lớn. Hai nhãn: loại có dấu # (Biểu diễn, Lễ hội, Ngắm cảnh, Ẩm thực, Âm nhạc, Triển lãm) và trạng thái ("Đang diễn ra", "Tối nay", "Hôm nay", "Còn {n} ngày", "Chưa rõ ngày").
- Hàng ba nút: "Lưu" hoặc "Đã lưu"; "Thêm vào chuyến" hoặc "Đã trong chuyến"; "Chỉ đường".
- Một câu tóm tắt.
- "Thời gian": ngày ("Hôm nay", "Ngày mai" hoặc thứ, kèm dd/mm/yyyy; diễn ra liên tục thì "dd/mm/yyyy – dd/mm/yyyy") và cách lặp lại ("Thứ bảy và chủ nhật hằng tuần"); giờ ("21:00 – 21:15", "Cả ngày" hoặc "Giờ chưa xác định"); ngày âm lịch nếu có; mẹo đi.
- "Địa điểm": dòng tên nơi và địa chỉ có mũi tên; bản đồ nhỏ có nút "Chỉ đường".
- "Vé": "Miễn phí", số tiền, hoặc xem bảng trạng thái.
- "Giới thiệu": đoạn đầu, nút "Xem thêm" hoặc "Thu gọn".
- "Ai tham gia": tối đa ba ảnh đại diện, "{n} người", hai tên đầu, "và người khác".
- Dòng nhỏ "Thông tin có thể thay đổi. Cập nhật {ngày}."
- Chân màn cố định: "Tham gia" (nút viền nhạt, đổi thành "Đang tham gia") và nút chính "Check-in".

## Component
`AppBar`, `IconButton`, `ChipGroup`, `ListRow`, `MapView`, `Avatar`, `BottomSheet`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng sự kiện, nhãn trạng thái sự kiện, hàng ba nút công cụ có icon, khối "Ai tham gia".

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Danh sách (RD-25) | Ba nhóm như bố cục | Lọc, mở sự kiện |
| Lọc ra rỗng | "Không có sự kiện nào trong thời gian này." | Đổi chip |
| Đang diễn ra (RD-25b, c) | Nhãn "Đang diễn ra", ngày từ và đến | Lưu, tham gia, thêm |
| Tối nay, đã tham gia (RD-25d) | Nhãn "Tối nay", nút "Đang tham gia". Snackbar "Đã tham gia. Xem ở Đã lưu" | Chạm lại: "Đã huỷ tham gia", có Hoàn tác |
| Đã lưu | Nút "Đã lưu". Snackbar "Đã lưu sự kiện" hoặc "Đã bỏ lưu" | Hoàn tác |
| Chọn chuyến (RD-25e) | Tấm "Thêm vào chuyến nào?". Dòng trùng ngày: "Ngày {n}, {thứ} {dd/mm}, {giờ}". Không trùng: ngày đi của chuyến và "Sự kiện không diễn ra trong những ngày này" (khoá). Đã có: khoá, dấu tích. Xa hơn 60 km: "Nơi này cách {thành phố} {km}" | Chọn chuyến |
| Thêm vào ngày (RD-25f) | Tấm Thêm vào lịch điền sẵn ngày diễn ra, giờ bắt đầu, thời lượng, mẹo làm ghi chú | Lưu vào lịch |
| Chưa có chuyến | "Bạn chưa có chuyến nào sắp đi." | "Lên lịch với AI" |
| Chưa rõ ngày, giờ, vé (RD-25g) | Nhãn "Chưa rõ ngày". "Ngày chưa xác định" và "Hãy kiểm tra với ban tổ chức trước khi đi."; "Giờ chưa xác định"; Vé "Chưa xác định" và "Giá vé chưa gồm trong chi phí chuyến đi." Thêm vào chuyến: "Sự kiện chưa rõ ngày, bạn tự chọn" | Lưu, thêm, tự chọn ngày |
| Nơi tổ chức không có toạ độ | "Không định vị được trên bản đồ." | Không có |
| Chưa ai tham gia | "Chưa có ai. Bạn có thể là người đầu tiên." | "Tham gia" |
| Ai tham gia (RD-25h) | Tấm "Ai tham gia", "{n} người": Bạn, người có tên kèm "Theo dõi"; cuối "Và {n} người khác chưa hiện tên." | Theo dõi, mở trang người |
| Sự kiện đã lưu (RD-25i) | Tài khoản › Đã lưu › thẻ Sự kiện: dòng sự kiện, nút bỏ lưu. Rỗng: "Chưa lưu sự kiện nào", "Sự kiện bạn lưu hoặc tham gia sẽ nằm ở đây." | Mở sự kiện, bỏ lưu |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên, ảnh, loại, tóm tắt, giới thiệu | Chưa có trong contract | Ẩn khối giới thiệu |
| Ngày, cách lặp lại, giờ | Chưa có trong contract | "Ngày chưa xác định", "Giờ chưa xác định"; xếp vào nhóm "Chưa rõ ngày" |
| Ngày âm lịch | Chưa có trong contract | Ẩn dòng |
| Vé | Chưa có trong contract | "Chưa xác định", không hiện 0 |
| Nơi tổ chức | `Place` nếu là nơi có trong dữ liệu; nối sự kiện với nơi chưa có trong contract | Địa chỉ: "{thành phố}, Việt Nam" |
| Người tham gia, số người | Chưa có trong contract | "Chưa có ai…" |
| Chuyến để thêm | `GET /api/app/v1/trip/trips` (`startDate`, `endDate`) | "Bạn chưa có chuyến nào sắp đi." |

## Tiêu chí hiển thị
- Người dùng mở sự kiện thứ bảy, chủ nhật vào sáng thứ bảy → nhãn "Hôm nay"; buổi đã xong trong ngày thì tính lần sau.
- Người dùng thêm sự kiện vào chuyến → chỉ chọn được chuyến có ngày trùng ngày diễn ra; ngày và giờ điền sẵn.
- Sự kiện chưa rõ giá vé → ghi "Chưa xác định" và nói rõ giá vé chưa gồm trong chi phí chuyến đi.
- Người dùng tham gia sự kiện → sự kiện có ở thẻ Sự kiện trong Đã lưu.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-25 | Danh sách theo thời gian |
| RD-25b | Một sự kiện đang diễn ra |
| RD-25c | Đọc tiếp: địa điểm, vé, giới thiệu |
| RD-25d | Sự kiện tối nay, đã tham gia |
| RD-25e | Chọn chuyến trùng ngày |
| RD-25f | Thêm vào ngày của chuyến |
| RD-25g | Chưa rõ ngày, giờ và vé |
| RD-25h | Ai tham gia |
| RD-25i | Sự kiện đã lưu |

## Ghi chú
- Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng.
- Cần nguồn dữ liệu sự kiện và người cập nhật; chưa có ở BRD, Feature List hay contract.
- Danh sách tham gia công khai tên người; cần chốt ai thấy tên ai (quyền riêng tư, Luật 91/2025).
