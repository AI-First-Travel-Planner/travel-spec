# RD-56 · Bản đồ chuyến đi

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-17 · OnDetour: OFL-17 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-40; FR-ATP-40, 41 |
| Backend | Có. `GET /api/app/v1/routing/trips/{tripId}/itinerary/map` (query `date` cho một ngày, vắng là cả chuyến). Thời gian, quãng đường từng đoạn đọc ở `Leg` của `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` |
| Export | [`rd-56-ban-do-chuyen-di.png`](../exports/screens/rd-56-ban-do-chuyen-di.png) · [`rd-56-ban-do-chuyen-di@states.png`](../exports/screens/rd-56-ban-do-chuyen-di@states.png) |
| Bản chạy thử | [`prototype/index.html?man=56`](../prototype/index.html?man=56) · mã `../prototype/man-56.js` |

## Đi vào và đi ra
- Vào: nút "Xem đường đi trên bản đồ" ở ảnh bìa RD-63 (mở đúng ngày đang xem); "Bản đồ chuyến đi" trong tấm Chỉ đường của RD-57 (chọn sẵn nơi đó); nút "Bản đồ" ở RD-10 ⟨Δ 31/12 TASK-221, Sang chốt⟩.
- Ra:
  - Quay lại: về màn trước.
  - "Xem chi tiết" (lịch đã lưu): mở RD-57. Mở từ RD-57 thì quay về đúng màn đó, không chồng thêm.
  - "Sửa nơi này" (phương án đang xem): mở tấm sửa nhanh của RD-63.
  - "Xem chi tiết" khi mở từ RD-10: mở RD-06 ⟨Δ 31/12 TASK-221, Sang chốt⟩.
  - "Chỉ đường": mở Google Maps, rời ứng dụng.

## Bố cục
Từ trên xuống:
- Bản đồ toàn màn, kéo bằng một ngón, phóng to thu nhỏ bằng hai ngón.
- Thanh trên nổi: nút quay lại, tên điểm đến, nút "Thấy hết các nơi".
- Hàng ngày trượt ngang, cuộn tràn tới hai mép màn: "Tất cả" rồi từng ngày ("25 thg 12" ở lịch đã lưu, "Ngày 1" ở phương án đang xem).
- Ghim trên bản đồ:
  - Mỗi ghim có số thứ tự trong ngày và tên nơi. Xem "Tất cả" thì số ghi "{ngày}·{thứ tự}" (vd "2·3").
  - Màu ghim theo ngày, từ ngày 8 màu lặp lại.
  - Ghim đang chọn nổi hơn ghim khác và có thẻ nổi ngay trên ghim: tên nơi, hai phần đầu của địa chỉ, "Ngày {n} · {thứ, ngày}", mỗi dòng một hàng, dài quá thì cắt bằng "…". Thẻ rộng tối đa 212dp, cao khoảng 68dp; tên 14sp đậm, hai dòng dưới 12sp. Viền 2dp cùng màu nét tuyến của ngày, có mũi nhọn cùng viền chỉ vào ghim. Thẻ không nhận chạm, không che nút ở thanh trên.
  - Ghim chưa chọn: tên nơi nằm dưới ghim, như trước.
- Tuyến: nối hai nơi liền nhau trong cùng ngày, cùng màu ngày. Đoạn không có tuyến thì không vẽ, không vẽ đường thẳng thay.
- Tấm dưới, thu gọn (một nơi):
  - Dòng "{k}/{n} · Lịch trình" với nút "Nơi trước", "Nơi sau".
  - Số, tên nơi, "Ngày {n} · {thứ, ngày} · {giờ}".
  - Điểm đánh giá hoặc "Đánh giá: chưa xác định", kèm loại nơi.
  - Địa chỉ; nơi không định vị được thì ghi "Không định vị được trên bản đồ".
  - Ảnh nếu có: một dải cuộn ngang nằm giữa địa chỉ và hai nút, mỗi ảnh 156 × 104dp, cách nhau 8dp: thấy trọn hai ảnh, ảnh thứ ba ló ra để gợi vuốt. Chỉ một ảnh thì ảnh rộng hết khung. Dải ảnh cao 104dp. Màn thấp, nơi cộng dải ảnh vào tấm dưới khiến vùng bản đồ thấy được còn dưới 160dp (đủ một ghim và thẻ nổi), thì không hiện dải ảnh.
  - Hai nút ngang hàng, viền mảnh, cùng bậc, mỗi nút có biểu tượng: "Xem chi tiết" (biểu tượng liên kết ra) hoặc "Sửa nơi này", và "Chỉ đường" (khoá khi không định vị được). Màn này không có nút chính vì hai việc ngang nhau; đây là chỗ khác `Button` ở MASTER (một nút chính mỗi màn). Hai nút cách đáy tấm 12dp.
- Vuốt ngang trên tấm (trừ dải ảnh) để đổi nơi; vuốt ngang trên dải ảnh để cuộn ảnh. Nút "Nơi trước", "Nơi sau" ở dòng "{k}/{n} · Lịch trình" vẫn giữ cho người không vuốt được và cho trình đọc màn hình (khác OnDetour, vì MASTER §9 không cho thao tác chỉ làm được bằng cử chỉ). Kéo tay nắm lên để mở danh sách chặng, kéo xuống để thu.
- Tấm dưới, mở (danh sách chặng):
  - Mỗi nơi: số màu theo ngày, tên, giờ.
  - Giữa hai nơi: "{phương tiện} · {n} phút · {quãng đường}". Thiếu thời gian thì ghi "thời gian chưa xác định"; không có tuyến thì "Không có dữ liệu tuyến đường".
  - Xem "Tất cả" thì có tiêu đề từng ngày.
  - Cuối danh sách: "Không định vị được ({số})", mỗi dòng ghi "Nơi thứ {i} của ngày {n}".
- Chọn một nơi: bản đồ đứng yên nếu ghim đã thấy rõ; ghim bị che hoặc ra ngoài thì bản đồ lướt tới. Vùng "thấy rõ" chừa chỗ cho thẻ nổi (khoảng 70dp phía trên ghim), nên ghim sát hàng chọn ngày cũng được lướt xuống. Áp dụng cả sau khi canh khung lúc mở màn, đổi ngày, bấm "Thấy hết các nơi".

## Chuyển động
Token theo MASTER §3.4. Máy bật giảm chuyển động thì tắt hết, nội dung không đổi.

| Khi nào | Chuyển động | Thời gian |
|---|---|---|
| Chọn nơi khác | Ghim mới phóng to, ghim cũ thu nhỏ, nảy nhẹ | `motion.spring` 500 ms |
| | Thẻ nổi bung ra từ phía ghim, hiện dần | `motion.base` 220 ms |
| | Tấm dưới trượt ngang theo hướng tới hoặc lui; nơi cách xa hơn một bước thì đổi ngay | `motion.base` 220 ms |
| Mở màn, đổi ngày | Ghim nảy ra lần lượt theo thứ tự, cách nhau 50 ms | `motion.slow` 420 ms mỗi ghim |
| | Tab ngày đổi màu | `motion.fast` 120 ms |
| Có hoặc không có ảnh | Tấm dưới co giãn, ảnh hiện dần | `motion.base` 220 ms |
| Nhấn "Xem chi tiết", "Chỉ đường" | Nút thu còn 97% | `motion.fast` 120 ms |

Tuyến hiện ngay, không tự vẽ dần: SDK bản đồ buộc xoá và vẽ lại tuyến ở mỗi khung hình.

## Sáng, tối
- Màn này đổi sáng, tối theo công tắc "Giao diện tối" ở Cài đặt (RD-39d), cùng nguồn với mọi màn khác; không đọc riêng chế độ của máy. Chế độ tối: nền bản đồ đêm, tấm dưới, thanh trên, hàng ngày và thẻ nổi dùng bảng màu tối ở MASTER §3.1b. Màu ngày, màu số trên ghim, viền ghim, viền tuyến đổi theo bảng đó để ghim và tuyến đạt 3:1 trên nền bản đồ.
- Bố cục, chữ, khoảng cách giống bản sáng. Các màn khác đã đổi theo cùng công tắc, nên mở từ màn khác sang không lệch tông.
- Mockup: khung RD-56f. Xem bản sáng và tối bằng cách bật "Giao diện tối" ở RD-39 rồi mở lại RD-56.

## Component
`MapView`, `DayTabs`, `LegRow`, `PlaceRow`, `BottomSheet`, `Button`, `IconButton`, `StateView`.
Chưa có trong MASTER: tấm dưới kéo được hai mức (một nơi, danh sách) có vuốt ngang đổi nơi; ghim có tên kèm số "{ngày}·{thứ tự}"; thẻ nổi trên ghim đang chọn; dải ảnh cuộn ngang có ảnh ló; hai nút ngang hàng không có nút chính. Bộ màu bản đồ sáng, tối đã thêm vào MASTER §3.1 và §3.1b.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Các nơi trong ngày (RD-56) | Ghim, tuyến của ngày, tấm dưới ở nơi đầu tiên | Đổi nơi, mở danh sách |
| Một nơi khác được chọn (RD-56b) | Tấm dưới đổi sang nơi kế, ghim nổi lên | Nơi trước, nơi sau |
| Danh sách chặng (RD-56c) | Tấm dưới mở cao | Chạm một dòng để chọn nơi |
| Cả chuyến (RD-56d) | "Tất cả" đang chọn, ghim mọi ngày, số "{ngày}·{thứ tự}" | Chọn ngày |
| Có nơi không định vị được (RD-56e) | Nơi đó không có ghim; danh sách có mục "Không định vị được ({số})"; đoạn nối tới nơi đó ghi "Không có dữ liệu tuyến đường" | Chạm dòng để mở chi tiết |
| Ngày chưa có hoạt động | Tấm dưới: "Ngày này chưa có hoạt động." | Chọn ngày khác |
| Không nơi nào định vị được | "Chưa có địa điểm nào định vị được trên bản đồ.", danh sách, nút "Xem dạng danh sách" | Về RD-63 |
| Mở từ RD-10 ⟨Δ 31/12 TASK-221, Sang chốt⟩ | Lịch của chuyến được chia sẻ, chưa có tuyến: giữa hai nơi ghi "Không có dữ liệu tuyến đường". Người đăng ẩn ngày đi thì mọi chỗ ghi "Ngày {n}", không có thứ, ngày | Như RD-56 |
| Lịch vừa đổi ở nơi khác | `itineraryVersion` khác bản đang giữ: tải lại lịch | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6, tấm dưới hiện trạng thái | Thử lại |
| Giao diện tối (RD-56f) | Cùng nội dung RD-56, màu theo MASTER §3.1b | Như RD-56 |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ghim và số thứ tự | `ItineraryMap.days[].points[]`: `order`, `name`, `type`, `coordinates` | Không có ghim |
| Nơi không định vị được | `days[].unlocatable[]` (giữ `order` trong chuỗi) | Ẩn mục |
| Tuyến | `days[].segments[]`: `status`, `encodedPolyline` (`polyline5`) | `unavailable`: không vẽ, ghi "Không có dữ liệu tuyến đường" |
| Thời gian, quãng đường, phương tiện từng đoạn | `Leg.duration`, `Leg.distance`, `Leg.transportMode` theo `segments[].legId` | "thời gian chưa xác định" |
| Giờ, ngày của nơi | `Activity.startTime`, `Activity.date` | Không thiếu |
| Điểm đánh giá | `Place.rating`, `ratingCount` | "Đánh giá: chưa xác định" |
| Địa chỉ | `Place.address` của hoạt động trong lịch trình (`itinerary-api.md` §3.4, `place-api.md` §3.1) | "Địa chỉ: chưa xác định" |
| Ảnh | `PlaceDetail.photos` (tối đa 5, `https`) của `GET /place/places/{placeId}`, tải khi thẻ nơi hiện ra (`place-api.md` §2.2, §3.5) | Ẩn dải ảnh, không báo lỗi |

## Tiêu chí hiển thị
- Người dùng mở bản đồ ngày 1 → ghim đánh số đúng thứ tự giờ trong ngày, tuyến nối nơi liền nhau.
- Người dùng xem ngày có đoạn không lấy được tuyến → đoạn đó không có đường, danh sách ghi "Không có dữ liệu tuyến đường", các đoạn khác vẫn hiện.
- Người dùng xem ngày có nơi thiếu toạ độ → nơi đó không có ghim, vẫn có trong danh sách với số thứ tự đúng.
- Người dùng chọn "Tất cả" → ghim mọi ngày, mỗi ngày một màu, số ghi kèm ngày.
- Người dùng chọn nơi không định vị được → nút "Chỉ đường" bị khoá.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-56 | Các nơi trong ngày |
| RD-56b | Một nơi khác được chọn |
| RD-56c | Danh sách chặng |
| RD-56d | Cả chuyến |
| RD-56e | Có nơi không định vị được |
| RD-56f | Giao diện tối |

## Ghi chú
- Ghi nhận: Sang duyệt 28/12/2026 bản vẽ thẻ nổi gọn có viền màu tuyến, ảnh 156 × 104dp, hai nút cách đáy 12dp và bảng chuyển động ở trên. Export PNG và mockup `man-56.js` chưa vẽ lại theo bản này; khi lệch thì theo chữ ở trang này.
- Ghi nhận: Sang chốt 27/12/2026 làm lại bản đồ chuyến đi theo OnDetour, đổi cả bố cục; sáng, tối ban đầu ghi theo chế độ của máy, cùng ngày Sang chốt lại là theo công tắc "Giao diện tối" ở Cài đặt (RD-39d), vì app đã có công tắc này. Nguồn mô tả: ảnh chụp màn bản đồ OnDetour do Sang cung cấp (không đưa ảnh vào repo); không đọc được trang web của họ. Phần lấy từ ảnh: thẻ nổi trên ghim, tông tối, dải ảnh có ảnh ló, hai nút viền ngang hàng. Ảnh không có hàng chọn ngày nên hàng ngày giữ nguyên, vì spec RD-56 (FL-17) cần chọn ngày.
- Ghi nhận: Sang chốt 28/12/2026 ảnh ở tấm dưới lấy nhiều ảnh từ chi tiết địa điểm, và **không ghi công ảnh ở màn này** (tác giả, giấy phép ghi ở trang chi tiết RD-06). Đây là ngoại lệ so với MASTER §3.5 và `place-api.md` §3.7, rủi ro giấy phép do Sang nhận; nếu cần ghi công thì thêm một dòng dưới dải ảnh, sửa spec và mockup trước. Phiếu: TASK-147 (địa chỉ), TASK-145 (ảnh).
- Phần lấy từ OnDetour, vượt FL-17: thẻ từng nơi có ảnh và điểm, nút "Chỉ đường" mở Google Maps (OFL-17). Bản đồ hiển thị đi thẳng tới nhà cung cấp bản đồ theo ADR-E05.
- Mockup ghi "Không có dữ liệu tuyến đường"; MASTER §7 dùng nhãn "không có dữ liệu". Cần chọn một bản.
- MASTER §9: bản đồ phải có danh sách thay thế. Tấm danh sách chặng là danh sách đó.
- Lựa chọn lưu trú, ăn uống chưa xếp vào lịch có hiện trên bản đồ hay không: CQ-RT-01 còn mở.
