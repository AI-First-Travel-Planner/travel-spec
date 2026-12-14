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
- Vào: nút "Xem đường đi trên bản đồ" ở ảnh bìa RD-63 (mở đúng ngày đang xem); "Bản đồ chuyến đi" trong tấm Chỉ đường của RD-57 (chọn sẵn nơi đó).
- Ra:
  - Quay lại: về màn trước.
  - "Xem chi tiết" (lịch đã lưu): mở RD-57. Mở từ RD-57 thì quay về đúng màn đó, không chồng thêm.
  - "Sửa nơi này" (phương án đang xem): mở tấm sửa nhanh của RD-63.
  - "Chỉ đường": mở Google Maps, rời ứng dụng.

## Bố cục
Từ trên xuống:
- Bản đồ toàn màn, kéo bằng một ngón, phóng to thu nhỏ bằng hai ngón.
- Thanh trên nổi: nút quay lại, tên điểm đến, nút "Thấy hết các nơi".
- Hàng ngày trượt ngang: "Tất cả" rồi từng ngày ("25 thg 12" ở lịch đã lưu, "Ngày 1" ở phương án đang xem).
- Ghim trên bản đồ:
  - Mỗi ghim có số thứ tự trong ngày và tên nơi. Xem "Tất cả" thì số ghi "{ngày}·{thứ tự}" (vd "2·3").
  - Màu ghim theo ngày, từ ngày 8 màu lặp lại.
  - Ghim đang chọn nổi hơn ghim khác.
- Tuyến: nối hai nơi liền nhau trong cùng ngày, cùng màu ngày. Đoạn không có tuyến thì không vẽ, không vẽ đường thẳng thay.
- Tấm dưới, thu gọn (một nơi):
  - Dòng "{k}/{n} · Lịch trình" với nút "Nơi trước", "Nơi sau".
  - Số, tên nơi, "Ngày {n} · {thứ, ngày} · {giờ}".
  - Điểm đánh giá hoặc "Đánh giá: chưa xác định", kèm loại nơi.
  - Địa chỉ; nơi không định vị được thì ghi "Không định vị được trên bản đồ".
  - Ảnh (một tới hai ảnh) nếu có.
  - Hai nút: "Xem chi tiết" hoặc "Sửa nơi này", và nút chính "Chỉ đường" (khoá khi không định vị được).
- Vuốt ngang tấm để đổi nơi. Kéo tay nắm lên để mở danh sách chặng, kéo xuống để thu.
- Tấm dưới, mở (danh sách chặng):
  - Mỗi nơi: số màu theo ngày, tên, giờ.
  - Giữa hai nơi: "{phương tiện} · {n} phút · {quãng đường}". Thiếu thời gian thì ghi "thời gian chưa xác định"; không có tuyến thì "Không có dữ liệu tuyến đường".
  - Xem "Tất cả" thì có tiêu đề từng ngày.
  - Cuối danh sách: "Không định vị được ({số})", mỗi dòng ghi "Nơi thứ {i} của ngày {n}".
- Chọn một nơi: bản đồ đứng yên nếu ghim đã thấy rõ; ghim bị che hoặc ra ngoài thì bản đồ lướt tới.

## Component
`MapView`, `DayTabs`, `LegRow`, `PlaceRow`, `BottomSheet`, `Button`, `IconButton`, `StateView`.
Chưa có trong MASTER: tấm dưới kéo được hai mức (một nơi, danh sách) có vuốt ngang đổi nơi; ghim có tên kèm số "{ngày}·{thứ tự}".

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
| Lịch vừa đổi ở nơi khác | `itineraryVersion` khác bản đang giữ: tải lại lịch | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6, tấm dưới hiện trạng thái | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ghim và số thứ tự | `ItineraryMap.days[].points[]`: `order`, `name`, `type`, `coordinates` | Không có ghim |
| Nơi không định vị được | `days[].unlocatable[]` (giữ `order` trong chuỗi) | Ẩn mục |
| Tuyến | `days[].segments[]`: `status`, `encodedPolyline` (`polyline5`) | `unavailable`: không vẽ, ghi "Không có dữ liệu tuyến đường" |
| Thời gian, quãng đường, phương tiện từng đoạn | `Leg.duration`, `Leg.distance`, `Leg.transportMode` theo `segments[].legId` | "thời gian chưa xác định" |
| Giờ, ngày của nơi | `Activity.startTime`, `Activity.date` | Không thiếu |
| Điểm đánh giá | `Place.rating`, `ratingCount` | "Đánh giá: chưa xác định" |
| Địa chỉ, ảnh | Chưa có trong contract | Ẩn ảnh; địa chỉ ghi tên thành phố |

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

## Ghi chú
- Phần lấy từ OnDetour, vượt FL-17: thẻ từng nơi có ảnh và điểm, nút "Chỉ đường" mở Google Maps (OFL-17). Bản đồ hiển thị đi thẳng tới nhà cung cấp bản đồ theo ADR-E05.
- Mockup ghi "Không có dữ liệu tuyến đường"; MASTER §7 dùng nhãn "không có dữ liệu". Cần chọn một bản.
- MASTER §9: bản đồ phải có danh sách thay thế. Tấm danh sách chặng là danh sách đó.
- Lựa chọn lưu trú, ăn uống chưa xếp vào lịch có hiện trên bản đồ hay không: CQ-RT-01 còn mở.
