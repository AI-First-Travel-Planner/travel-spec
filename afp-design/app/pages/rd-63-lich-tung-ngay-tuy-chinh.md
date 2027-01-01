# RD-63 · Lịch từng ngày, tùy chỉnh

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-10, FL-11, FL-12, FL-14, FL-15, FL-16, FL-20 · OnDetour: OFL-08, OFL-09, OFL-10, OFL-12 |
| Giai đoạn | GĐ1 (cả bảy FL). Đánh dấu cố định trong FL-16 là mức Could |
| Mã BRD | BR-ATP-30; FR-ATP-22, 23, 24, 28, 30, 33, 34, 35, 55; BRULE-ATP-01, 09, 12, 13, 15, 18, 19, 28, 35, 36, 39, 48 |
| Backend | Một phần. Xem lịch `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`; sửa tay `PUT …/itinerary/activities`; cố định `PATCH …/itinerary/activities/{activityId}`; lên lịch lại `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`kind = regenerate`). Phương án đang xem đọc từ `GET /api/app/v1/planner/plan-jobs/{jobId}/options`, chọn bằng `POST …/itinerary/selection` |
| Export | [`rd-63-lich-tung-ngay-tuy-chinh.png`](../exports/screens/rd-63-lich-tung-ngay-tuy-chinh.png) · [`rd-63-lich-tung-ngay-tuy-chinh@states.png`](../exports/screens/rd-63-lich-tung-ngay-tuy-chinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=63`](../prototype/index.html?man=63) · mã `../prototype/man-63.js` |

## Đi vào và đi ra
- Màn có hai lúc dùng chung một bố cục:
  - Phương án đang xem: mở từ RD-62 (So sánh 3 phương án). Chưa lưu, sửa được trước khi chọn.
  - Lịch trình đã lưu: mở từ RD-11 (Chuyến đi của tôi), Trang chủ, hoặc sau khi chọn phương án.
- Ra: chạm một nơi trong lịch đã lưu mở RD-57; nút bản đồ mở RD-56; chặng mở RD-58; nút cộng mở RD-18 hoặc RD-58; "Tối ưu" mở RD-65; "Chi phí ước tính" mở RD-64; tour mở RD-19; tab Chi tiêu mở RD-22; nút La Cà mở RD-28.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại. Lịch đã lưu có thêm nút La Cà "Nhờ La Cà sửa lịch trình" và nút ba chấm "Tuỳ chọn chuyến đi". Phương án đang xem có nút "Chi phí ước tính" thay hai nút này. Cuộn qua ảnh bìa thì thanh có nền sáng và tên chuyến.
- Ảnh bìa: tên điểm đến và tên phương án. Dòng phụ: ngày đi đến ngày về (vd "25/12 – 27/12/2026"; phương án đang xem ghi "3 ngày"), số người, số hoạt động. Bên phải có nút "Xem đường đi trên bản đồ". Ảnh máy chủ có nút ⓘ (vùng chạm 48dp, hình tròn trắng 32dp) ở mép phải, ngay dưới thanh trên, mờ hết khi vừa cuộn (trước tên điểm đến) để không chồng nút bản đồ; bấm mở tấm "Thông tin ảnh". Ảnh đóng gói không có nút (Sang chốt 30/12/2026).
- Lịch đã lưu: bốn tab Lịch trình, Chi tiêu, Kỷ niệm, Ghi chú nằm dưới ảnh bìa và dính trên đầu khi cuộn.
- Dải "Lịch trình chưa khớp": "Ngày hoặc điểm đến đã đổi. Lịch trình được giữ nguyên, bạn có thể tạo lại." kèm nút "Lên lịch lại". Chỉ hiện khi chuyến bị lệch.
- Ô "Thêm mô tả" (lịch đã lưu). Chuyến chép từ lịch người khác có dòng "Từ lịch của {tên}".
- Hàng ngày trượt ngang: lịch đã lưu ghi "25 thg 12", phương án đang xem ghi "Ngày 1". Ngày đang chọn có nút ba chấm "Tuỳ chọn {ngày}". Cuối hàng có "Thêm ngày".
- Danh sách nơi trong ngày, theo giờ. Mỗi dòng:
  - Cột trái: quãng đường từ nơi trước kèm icon phương tiện, hoặc "chưa xác định"; dưới là giờ bắt đầu.
  - Thẻ: tên nơi (có icon ghim nếu đã cố định), địa chỉ đầy đủ, cảnh báo ngay trong thẻ.
  - Bữa ăn có nút "Đổi quán khác".
- Mục "Ăn uống trong ngày", dưới danh sách nơi: quán dùng để tính chi phí của ngày, giá mỗi người, nhãn "Dùng để tính chi phí". Không quán nào dùng để tính thì hiện quán đầu danh sách, không có nhãn. Từ hai quán thì có dòng "Xem {n} quán gợi ý". Chạm mở tấm "Quán ăn gợi ý". Ngày chưa có hoạt động vẫn hiện mục nếu có quán.
- Dòng "Đêm" cuối mỗi ngày, trừ ngày cuối: tên chỗ ở dùng để tính chi phí của điểm đến ngày đó, giá mỗi phòng mỗi đêm. Không chỗ ở nào dùng để tính thì hiện chỗ ở đầu danh sách. Chạm mở tấm "Chỗ ở gợi ý".
- Mục và dòng này có ở cả lịch đã lưu và phương án đang xem; chuyến chỉ lưu trên máy thì không có.
- Chân danh sách (lịch đã lưu): "Tối ưu" (ẩn khi không còn ngày nào phía trước) và "Lên lịch lại".
- Mục "Chưa xếp giờ" và "Dự phòng": mỗi nơi một dòng, nút "Đưa vào lịch". Dòng "Chưa xếp giờ" của lịch đã lưu vuốt sang trái để xoá: nền đỏ lộ ra có icon thùng rác và chữ "Xoá"; trình đọc màn hình có thao tác "Xoá" trên dòng.
- Các dải gợi ý trượt ngang, mỗi thẻ có nút cộng "Thêm {tên} vào ngày {n}":
  - "Mọi người hay đến", dòng phụ "Được thêm và check-in nhiều nhất quanh đây".
  - "Điểm đến quanh {điểm đến}", dòng phụ "Các điểm tham quan gần trung tâm".
  - "Quán ăn quanh {điểm đến}", dòng phụ "Gần các nơi trong ngày của bạn".
  - "Hoạt động quanh {điểm đến}" (tour, có giá), nút mũi tên "Xem tất cả Tour".
  - "Lịch trình đi {điểm đến}", dòng phụ "Chuyến đi công khai của người khác".
- Nút cộng nổi góc dưới phải "Thêm vào ngày {n}".
- Phương án đang xem: chân màn cố định hai nút "Lên lịch lại" và "Chọn lịch này".

Tấm và menu mở từ màn:
- Menu ba chấm của chuyến: Chi phí ước tính, Chia sẻ chuyến đi (chỉ trưởng nhóm), Thành viên, Quản lý chuyến đi.
- Menu của ngày: Thêm ngày trước, Thêm ngày sau, Chuyển ngày này tới…, Sắp xếp các ngày, Xoá ngày này (chữ đỏ). Chuyến một ngày thì ba mục sau bị khoá.
- Giữ lâu một nơi: Chỉ đường, Chuyển, Cố định hoặc Bỏ cố định, Xoá.
- Chạm chặng: tám phương tiện (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô, Xe khách, Tàu hoả, Tàu thuỷ, Máy bay) và "Xem chặng".
- Nút cộng: Địa điểm tham quan, Tìm tour, Khách sạn, nơi lưu trú, Nhà hàng, Di chuyển; lịch đã lưu thêm Chi tiêu, Quét hoá đơn, Check-in.
- Tấm sửa nhanh (phương án đang xem): bước Ngày, Bắt đầu, Ở lại (mỗi nấc 15 phút), cảnh báo, bốn nút Cố định, Lên, Xuống, Xoá, nút chính "Xong".
- Tấm "Thêm vào chuyến đi": thẻ chuyến; "Thêm thành" (Xếp vào ngày, Chưa xác định ngày giờ, Dự phòng); "Chọn ngày"; "Giờ bắt đầu"; "Ở lại bao lâu?" (30 phút tới 4 giờ); "Loại địa điểm" (8 loại); "Bạn sẽ làm gì ở đây?"; nút "Thêm vào chuyến đi".
- Hộp "Chọn giờ hoạt động": hai cột cuộn giờ và phút (nấc 5 phút), "Huỷ", "Xong".
- Tấm "Quán ăn gợi ý" và "Chỗ ở gợi ý": mọi lựa chọn máy chủ trả, theo thứ hạng, cuộn được. Mỗi dòng có icon loại nơi, tên, giá, đánh giá; chỗ ở có thêm khoảng cách. Dòng dùng để tính chi phí có nhãn "Dùng để tính chi phí". Tấm "Quán ăn gợi ý" chỉ xem, không có nút chọn hay đổi. Tấm "Chỗ ở gợi ý" của lịch đã lưu trên máy chủ, khi có từ hai chỗ, có nút "Chọn" ở mọi chỗ trừ chỗ đang dùng và dòng "Áp dụng cho mọi đêm ở điểm đến này." dưới tiêu đề. Chọn xong tấm đóng, báo "Đã đổi chỗ ở sang {tên}" kèm Hoàn tác. Phương án đang xem thì tấm chỉ xem.
- Tấm "Ăn ở đâu?": mở từ nút "Đổi quán khác" của bữa ăn có giờ trong lịch; ba lựa chọn, mỗi dòng ghi khoảng cách và giá.
- Tấm "Bạn muốn đổi gì?" (Lên lịch lại): chip Thong thả hơn, Ít di chuyển, Tiết kiệm hơn, Nhiều món ngon, Nhiều nơi ngoài trời; ô "Hoặc kể thêm cho AI"; câu ghi nơi được giữ; nút "Lên lịch lại".

## Component
`AppBar`, `Tabs`, `DayTabs`, `ActivityRow`, `LegRow`, `PlaceRow`, `Banner`, `BottomSheet`, `Dialog`, `Snackbar`, `ChipGroup`, `TextField`, `TimeField`, `Button`, `IconButton`, `AiMark`, `Mascot`, `StateView`.
Chưa có trong MASTER: nút cộng nổi kèm menu nổi; menu nổi cạnh chỗ chạm (menu ngày, menu giữ lâu, menu phương tiện); bước tăng giảm cho ngày, giờ, thời lượng; dải thẻ gợi ý trượt ngang; dòng "Đêm"; thẻ "Ăn uống trong ngày"; hộp chọn giờ dạng hai cột cuộn.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Lịch đã lưu (RD-63) | Bốn tab, chân màn "Tối ưu", "Lên lịch lại" | Sửa, thêm, xem chi tiết |
| Phương án đang xem (RD-63e) | Không có tab; chân màn "Lên lịch lại", "Chọn lịch này" | Sửa nhanh rồi chọn |
| Trùng giờ (RD-63b) | Trong thẻ và tấm sửa: "Trùng giờ với {tên}". Vẫn lưu được | Đổi giờ hoặc giữ |
| Ngoài giờ mở cửa | "Ngoài giờ mở cửa (07:00 – 17:30)" | Đổi giờ hoặc giữ |
| Thiếu giờ mở cửa | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" | Không có |
| Chặng thiếu dữ liệu | Cột trái ghi "chưa xác định" | Chạm để chọn phương tiện |
| Ngày còn trống (RD-63g) | Lịch đã lưu: nhân vật, "Thêm hoạt động vào ngày {n}", "Nhấn để chọn mục muốn thêm". Phương án đang xem: "Ngày này chưa có hoạt động." và nút "Bỏ ngày này" | Thêm hoặc bỏ ngày |
| Ăn uống, chỗ ở của ngày (RD-63o) | Mục "Ăn uống trong ngày" và dòng "Đêm" | Chạm để xem các lựa chọn |
| Xem quán ăn, chỗ ở gợi ý (RD-63p, RD-63q) | Quán ăn chỉ xem; chỗ ở của lịch đã lưu chọn được; thiếu thì ghi "Giá: chưa xác định", "Đánh giá: chưa xác định", "Khoảng cách: chưa xác định" | Chọn chỗ ở, Đóng |
| Ngày không có quán gợi ý | Ẩn mục "Ăn uống trong ngày" | Không có |
| Điểm đến không có chỗ ở gợi ý | Dòng "Đêm" ghi "Chỗ ở: chưa xác định" | Không chạm được |
| Lịch trình chưa khớp | Dải cảnh báo đầu màn, ẩn chân "Tối ưu" | "Lên lịch lại" |
| Hai người cùng sửa | Dòng "{tên nơi}: hai người cùng sửa", "Chọn bản muốn giữ" | Mở RD-13 |
| Xoá một nơi | Hộp "Xoá hoạt động {tên}?", "Các nơi khác giữ nguyên giờ." rồi snackbar "Đã xoá" | Huỷ, Xoá |
| Xoá một gợi ý chưa xếp giờ | Hộp "Xoá {tên} khỏi Chưa xếp giờ?" rồi snackbar "Đã xoá", không có Hoàn tác. Huỷ hoặc lưu lỗi thì dòng trượt về chỗ cũ | Huỷ, Xoá |
| Xoá ngày có hoạt động | Hộp "Xoá {ngày}?", "{n} hoạt động và {m} chuyến di chuyển trong ngày cũng bị xoá." | Huỷ, Xoá |
| Kéo đổi thứ tự | Snackbar "Đã đổi thứ tự. Giờ từng nơi giữ nguyên" | Hoàn tác |
| Đang lưu, lưu lỗi | Theo MASTER §5 (Sửa lịch) | Thử lại |
| Sửa ở máy khác | "vừa được sửa ở thiết bị khác", nút Tải lại (MASTER §5) | Tải lại |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ngày, điểm đến, số người, ngân sách | `GET /trip/trips/{tripId}`: `startDate`, `endDate`, `destinations`, `travelerCount` | Chưa có số người: hiện "1" và chi phí ghi "Tạm tính 1 người" |
| Ảnh bìa | `GET /trip/destinations` → `photos[0]` của điểm đến đầu | Ảnh đóng gói, rồi ảnh mặc định |
| Ngày và nơi trong ngày | `Itinerary.days[]`, `Day.activities[]` (`startTime`, `endTime`, `place.name`, `isPinned`) | Ngày rỗng: trạng thái ngày còn trống |
| Cảnh báo trong thẻ | `Activity.warnings[].type`: `time_overlap`, `outside_opening_hours`, `opening_hours_unknown` | Không có cảnh báo thì không hiện |
| Quãng đường, phương tiện ở cột trái | `Day.legs[]`: `distance`, `transportMode` | `status = unknown` hoặc `null`: "chưa xác định" |
| Địa chỉ dưới tên | Chưa có trong contract (`Place` không có địa chỉ) | Ghi tên thành phố |
| Quán ăn của ngày | `Day.diningOptions[]`: `rank`, `isUsedForCost`, `place` (`name`, `price`, `rating`, `ratingCount`) | Rỗng: ẩn mục. Thiếu giá, đánh giá: "chưa xác định". Giá 0 có xác nhận: "Miễn phí" |
| Chỗ ở của điểm đến | `Itinerary.lodgingOptions[].choices[]`, ghép theo `Day.destinationId`; thêm `distance` | Rỗng: "Chỗ ở: chưa xác định". Còn lại như trên |
| Khoảng cách tới quán ăn | Chưa có trong contract | Không hiện |
| Chưa xếp giờ | `Itinerary.unscheduledSuggestions[]` | Không có thì ẩn mục |
| Dự phòng | Chưa có trong contract | Ẩn mục |
| Lệch thông tin | `Itinerary.mismatch.isMismatched` | `false` thì ẩn dải |
| Dải gợi ý, tour, chuyến người khác | Chưa có trong contract | Ẩn dải |
| Mô tả chuyến | Chưa có trong contract | Ô trống |

## Theo vai trò ⟨Δ 31/12 TASK-230⟩
Theo `collab-api.md` §1.2, áp cho cả RD-57, RD-64, RD-28 mở từ màn này.

| Vai trò | Thấy gì |
|---|---|
| Trưởng nhóm | Đủ như trên |
| Người sửa | Đủ nút sửa lịch. Không có "Chia sẻ chuyến đi", nút "Thông tin chuyến", lối sửa ngân sách và số người ở RD-64, "Lên lịch lại" |
| Người xem, hoặc chưa đọc được vai trò | Chỉ xem: không có nút cộng, thêm ngày, menu của ngày, "Tối ưu", "Nhờ La Cà xếp lại", "Thêm mô tả", đổi quán, đổi chỗ ở. RD-57 không có menu, đổi giờ, cố định, sửa ghi chú, dự phòng, ngân sách. Hỏi La Cà được, không áp đề xuất vào lịch |

## Tiêu chí hiển thị
- Người dùng đổi giờ một nơi cho chồng lên nơi khác → thẻ hiện "Trùng giờ với {tên}", lịch vẫn lưu, các nơi khác không đổi giờ.
- Người dùng đánh dấu cố định rồi bấm "Lên lịch lại" → tấm ghi "Giữ nguyên {tên nơi}" và "Lịch đang dùng chỉ đổi khi bạn chọn phương án mới."
- Người dùng xoá một nơi → các nơi khác giữ nguyên giờ, snackbar "Đã xoá".
- Người dùng thêm một nơi chưa có thời lượng → nút "Thêm vào chuyến đi" khoá tới khi chọn "Ở lại bao lâu?".
- Người dùng đang xem phương án chưa chọn → chân màn có "Chọn lịch này", không có tab Chi tiêu, Kỷ niệm, Ghi chú.
- Người dùng chạm mục "Ăn uống trong ngày" hoặc dòng "Đêm" → thấy đủ lựa chọn máy chủ trả, một dòng ghi "Dùng để tính chi phí" khi có. Tấm quán không có nút đổi; tấm chỗ ở của lịch đã lưu có nút "Chọn".
- Người dùng xem ngày cuối của chuyến → không có dòng "Đêm".
- Người dùng chạm một chặng không có dữ liệu → cột trái ghi "chưa xác định", không hiện số 0.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-63 | Lịch trình của chuyến đi |
| RD-63b | Sửa một nơi, bị trùng giờ |
| RD-63c | Đổi quán ăn |
| RD-63d | Lên lịch lại, giữ nơi đã cố định |
| RD-63e | Xem và chỉnh trước khi chọn |
| RD-63h | Cuộn xuống, bốn tab ở lại trên đầu |
| RD-63i | Giữ lâu một nơi |
| RD-63k | Đổi phương tiện |
| RD-63l | Nút cộng |
| RD-63m | Thêm một nơi vào chuyến đi |
| RD-63n | Chọn giờ |
| RD-63f | Tuỳ chọn của một ngày |
| RD-63o | Ăn uống trong ngày và dòng "Đêm" |
| RD-63p | Quán ăn gợi ý, chỉ xem |
| RD-63q | Chỗ ở gợi ý, chọn được ở lịch đã lưu |
| RD-63g | Ngày còn trống |

## Ghi chú
- Vuốt để xoá gợi ý chưa xếp giờ, có hỏi lại, không Hoàn tác (Sang chốt 01/01/2027, TASK-241): `DELETE …/itinerary/unscheduled-suggestions/{suggestionId}` (`itinerary-api.md` §2.12); contract không có route đưa gợi ý về đúng như cũ. Mockup chưa vẽ thao tác này.
- Tấm "Quán ăn gợi ý" chỉ để xem (Sang chốt 24/12/2026, TASK-096, TASK-097); đổi quán bằng "Đổi quán khác". Đổi chỗ ở ngay trong tấm "Chỗ ở gợi ý" (Sang chốt 29/12/2026, TASK-166), thay phần chỉ xem của chỗ ở. Tấm "Nghỉ đêm ở đâu?" đã bỏ khỏi mockup.
- Quán và chỗ ở gợi ý không phải hoạt động có giờ, nên không tính vào số hoạt động trên ảnh bìa.
- Đánh giá có số thì viết như tấm RD-18. Mockup ghi tiền dạng "₫"; app ghi "đ" theo MASTER §8.
- Phần lấy từ OnDetour, vượt FL: quản lý ngày (thêm, chuyển, sắp xếp, xoá ngày, OFL-12); mục Dự phòng và "Chưa xác định ngày giờ" do người dùng tự đặt (OFL-10); loại địa điểm và ô "Bạn sẽ làm gì ở đây?"; dải gợi ý quanh điểm đến; lịch trình của người khác; bốn tab của chuyến; đổi phương tiện từng chặng.
- Contract hiện tại chặn một số thao tác: `PUT …/activities` đòi đúng tập ngày của lịch (`ITINERARY_DAYS_MISMATCH`) nên chưa thêm, bớt, đổi chỗ ngày được; cần `placeId` nên chưa nhận nơi nhập tay; không có field chọn phương tiện chặng.
- Kéo đổi thứ tự trong mockup giữ nguyên giờ. Contract và MASTER §5 coi thứ tự là thứ tự giờ bắt đầu (CQ-IT-03). Cần chốt trước khi viết task.
- Chữ trên mockup khác nhãn MASTER §7: "Chưa xếp giờ" (MASTER: "Gợi ý chưa xếp giờ"), "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" (MASTER: "chưa rõ giờ mở cửa, kiểm trước khi đi"). Cần chọn một bản.
- Tab Chi tiêu, Quét hoá đơn, Check-in trong menu cộng thuộc FL-28 (GĐ2) và FL-25 (GĐ3), dựng theo RD-22, RD-54, RD-50.
