# RD-58 · Di chuyển giữa hai nơi

| | |
|---|---|
| Loại | Tấm trượt |
| Tính năng | FL-09 · OnDetour: OFL-11 |
| Giai đoạn | GĐ1 |
| Mã BRD | FR-ATP-21; BRULE-ATP-07, 32, 33 |
| Backend | Một phần. Chặng đọc từ `Day.legs[]` trong `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (`transportMode`, `duration`, `distance`, `cost`, `source`). Đổi phương tiện của chặng và thêm chuyến đi lại có giờ: chưa có trong contract |
| Export | [`rd-58-di-chuyen-giua-hai-noi.png`](../exports/screens/rd-58-di-chuyen-giua-hai-noi.png) · [`rd-58-di-chuyen-giua-hai-noi@states.png`](../exports/screens/rd-58-di-chuyen-giua-hai-noi@states.png) |
| Bản chạy thử | [`prototype/index.html?man=58`](../prototype/index.html?man=58) · mã `../prototype/man-58.js` |

## Đi vào và đi ra
- Tấm "Di chuyển" (một chặng): menu phương tiện ở RD-63, mục "Xem chặng".
- Tấm "Thêm di chuyển": nút cộng ở RD-63, mục "Di chuyển"; hoặc nút "Đặt giờ đi" trong tấm một chặng.
- Tấm "Sửa di chuyển": chạm chuyến đi lại đã nằm trong lịch.
- Ra: đóng về RD-63. "Chỉ đường" mở Google Maps (rời ứng dụng). Lưu xong về RD-63 ở ngày vừa thêm.

## Bố cục
Tấm "Di chuyển" (một chặng), từ trên xuống:
- Đầu tấm: "Di chuyển", nút đóng.
- Hai mốc nối nhau: nơi trước với "Xong lúc {giờ}", nơi sau với "Bắt đầu {giờ}".
- Cảnh báo trễ khi tới nơi sau giờ bắt đầu: "Tới nơi lúc {giờ}, trễ {thời gian}".
- Ba ô số: "Thời gian", "Quãng đường", "Chi phí". Thiếu ghi "chưa xác định"; chặng không mất tiền ghi "Miễn phí".
- Dòng "Ước tính theo dữ liệu bản đồ" khi có thời gian.
- "Trong thành phố": Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô. "Đi xa": Xe khách, Tàu hoả, Tàu thuỷ, Máy bay. Mỗi dòng có icon, tên, thời gian ước tính hoặc "chưa xác định". Dòng đang chọn được tô.
- Chân tấm: "Đặt giờ đi" và nút chính "Chỉ đường".

Tấm "Thêm di chuyển" và "Sửa di chuyển", từ trên xuống:
- Đầu tấm: tiêu đề, nút đóng. "Sửa di chuyển" có thêm nút thùng rác "Xoá chuyến đi lại này".
- "Đi từ": chưa chọn thì "Chọn điểm xuất phát". "Đến": chưa chọn thì "Chọn điểm đến".
- "Phương tiện": tám chip một hàng trượt ngang, chip đang chọn luôn thấy trọn.
- "Khởi hành" và "Tới nơi": giờ kèm nhãn "Ngày {n}" vì xe đêm, tàu đêm tới vào hôm sau.
- Cảnh báo trong tấm: "Trùng giờ với {tên}", hoặc "Giờ tới phải sau giờ đi".
- Ô "Ghi chú: số xe, số ghế…", tối đa 200 ký tự.
- Nút chính "Lưu lại", khoá khi thiếu điểm đi, điểm đến, hoặc giờ tới không sau giờ đi.

Tấm chọn điểm ("Đi từ đâu?" hoặc "Đến đâu?"):
- Ô "Tìm hoặc gõ tên nơi", tìm không cần dấu.
- Nhóm "Trong ngày {n}" (các nơi trong ngày và chỗ ở), "Bến xe, nhà ga, sân bay", "Các ngày khác". Không lặp nơi đã chọn ở đầu kia.
- Gõ tên chưa có thì hiện dòng "Dùng “{chữ đã gõ}”".

Hộp "Khởi hành" hoặc "Tới nơi": hàng chọn ngày (chuyến nhiều ngày), hai cột cuộn giờ và phút, "Huỷ", "Xong". Dời giờ đi thì giờ tới dời theo; sửa giờ tới thì giờ đi đứng yên.

Trong RD-63, chuyến đi lại hiện như một dòng: giờ đi ở cột trái; thẻ có icon phương tiện, "{đi từ}", "→ {đến}", dòng phụ "{phương tiện} · tới {giờ}" kèm "hôm sau" hoặc "sau {n} ngày", và cảnh báo trùng giờ.

## Component
`BottomSheet`, `LegRow`, `ChipGroup`, `SearchField`, `ListRow`, `TimeField`, `TextField`, `Banner`, `Dialog`, `Snackbar`, `Button`, `IconButton`.
Chưa có trong MASTER: ba ô số Thời gian, Quãng đường, Chi phí; danh sách chọn phương tiện có thời gian từng loại; hộp chọn giờ kèm chọn ngày; dòng chuyến đi lại trong lịch.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Một chặng (RD-58) | Hai mốc, ba ô số, hai nhóm phương tiện | Đổi phương tiện, Đặt giờ đi, Chỉ đường |
| Trễ giờ | "Tới nơi lúc {giờ}, trễ {thời gian}" | Đổi phương tiện hoặc sửa giờ ở RD-63 |
| Thiếu dữ liệu chặng | Ô số ghi "chưa xác định", ẩn "Ước tính theo dữ liệu bản đồ" | Không có |
| Phương tiện chạy theo lịch riêng | Xe khách, Tàu hoả, Tàu thuỷ, Máy bay ghi "chưa xác định" | Đặt giờ đi |
| Thêm di chuyển (RD-58b) | Đi từ, Đến chưa chọn; nút "Lưu lại" khoá | Chọn điểm |
| Chọn điểm xuất phát (RD-58c) | Tấm tìm có ba nhóm | Chọn hoặc gõ tên |
| Đã điền đủ (RD-58d) | Nút "Lưu lại" mở | Lưu |
| Chọn giờ tới và ngày tới (RD-58e) | Hộp "Tới nơi" có hàng ngày | Xong |
| Giờ tới không sau giờ đi | "Giờ tới phải sau giờ đi", nút khoá | Sửa giờ |
| Nằm trong lịch (RD-58f) | Dòng chuyến đi lại trong RD-63, snackbar "Đã thêm di chuyển vào ngày {n}" | Chạm để sửa |
| Sửa, xoá | Snackbar "Đã lưu di chuyển" hoặc "Đã xoá di chuyển" | Hoàn tác khi xoá |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Hai mốc | `Activity.startTime`, `endTime` của `fromActivityId`, `toActivityId` | Không thiếu |
| Phương tiện đang chọn | `Leg.transportMode` | `null`: không dòng nào được tô |
| Thời gian | `Leg.duration.minutes` | `status = unknown`: "chưa xác định" |
| Quãng đường | `Leg.distance.meters` | Như trên |
| Chi phí | `Leg.cost.amountVnd` | `null`: "chưa xác định". Chặng liên tỉnh luôn chưa tính |
| Dòng ước tính | `Leg.source.isEstimate`, `source.name` | Ẩn |
| Thời gian từng phương tiện khác | Chưa có trong contract | "chưa xác định" |
| Bến xe, nhà ga, sân bay | Chưa có trong contract | Ẩn nhóm |
| Chuyến đi lại do người dùng thêm | Chưa có trong contract | Không có |

## Tiêu chí hiển thị
- Người dùng mở chặng thiếu dữ liệu → ba ô ghi "chưa xác định", không ghi 0.
- Người dùng chọn phương tiện làm tới trễ → thấy "Tới nơi lúc {giờ}, trễ {thời gian}"; giờ của nơi sau không tự đổi.
- Người dùng thêm xe đêm tới nơi hôm sau → dòng trong lịch ghi "tới {giờ} hôm sau".
- Người dùng đặt giờ tới trước giờ đi → thấy "Giờ tới phải sau giờ đi", không lưu được.
- Người dùng gõ tên nơi chưa có → chọn được "Dùng “{tên}”".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-58 | Một chặng |
| RD-58b | Thêm di chuyển |
| RD-58c | Chọn điểm xuất phát |
| RD-58d | Đã điền đủ |
| RD-58e | Chọn giờ tới và ngày tới |
| RD-58f | Nằm trong lịch |

## Ghi chú
- Phần lấy từ OnDetour, vượt FL-09: đổi phương tiện từng chặng, thêm chuyến đi lại có giờ đi, giờ tới, qua đêm, ghi chú, điểm tự gõ (OFL-11). FL-09 chỉ có phương tiện do hệ thống chọn.
- "Tàu thuỷ" không nằm trong danh sách phương tiện của BRULE-ATP-32 (liên tỉnh: máy bay, tàu hoả, xe khách, ô tô; nội thành: đi bộ, xe máy, taxi hoặc xe công nghệ, ô tô).
- MASTER §4 ghi `LegRow` "Chỉ xem, không đổi được phương tiện từng chặng". Mockup đã duyệt cho đổi; cần sửa MASTER hoặc giới hạn lại khi viết task.
- Chặng không có tuyến thì RD-56 không vẽ đường. Tấm này vẫn mở được.
