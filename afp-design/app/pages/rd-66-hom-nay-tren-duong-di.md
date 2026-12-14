# RD-66 · Hôm nay trên đường đi

| | |
|---|---|
| Loại | Màn, kèm hộp thoại xin quyền và tấm trượt |
| Tính năng | FL-23, FL-24, FL-29 |
| Giai đoạn | FL-23, FL-24: GĐ3 · FL-29: GĐ2 |
| Mã BRD | BR-ATP-50; SR-ATP-50; FR-ATP-50, 51, 52, 53, 54; NFR-ATP-02; BRULE-ATP-20, 21, 22, 23 · BR-ATP-100; FR-ATP-100; BRULE-ATP-31 |
| Backend | Một phần. Lịch hôm nay và chặng đọc từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`; lùi giờ, đổi giờ, thay nơi lưu bằng `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`. Thời tiết, nơi gần theo thời gian đi, thời gian đi từ vị trí hiện tại, báo trễ khi không mở ứng dụng: chưa có |
| Export | [`rd-66-hom-nay-tren-duong-di.png`](../exports/screens/rd-66-hom-nay-tren-duong-di.png) · [`rd-66-hom-nay-tren-duong-di@states.png`](../exports/screens/rd-66-hom-nay-tren-duong-di@states.png) |
| Bản chạy thử | [`prototype/index.html?man=66`](../prototype/index.html?man=66) · mã `../prototype/man-66.js` |

## Đi vào và đi ra

- Vào: thẻ chuyến đang đi ở Trang chủ (RD-01); dải "Hôm nay trên đường đi" trên lịch trình của chuyến đang đi, khi đang xem ngày hôm nay (RD-63).
- Ra: nút lịch ở góc phải mở cả lịch trình (RD-63). Bấm một nơi mở Chi tiết hoạt động (RD-57). "Chỉ đường" mở Bản đồ chuyến đi (RD-56). Bấm nơi gần mở Chi tiết địa điểm (RD-06).

## Bố cục

Từ trên xuống:
- Thanh trên: nút quay lại; tiêu đề "Hôm nay", dòng nhỏ "{tên chuyến}, ngày {n}/{tổng}"; nút lịch "Xem cả lịch trình".
- Thẻ nơi kế tiếp (có ảnh nếu nơi có ảnh):
  - Dòng đầu "Tiếp theo, còn {thời gian}". Sắp trễ thì đổi thành icon cảnh báo và "Có thể trễ {thời gian}", thẻ đổi màu cảnh báo.
  - Giờ bắt đầu cỡ lớn, tên nơi, địa chỉ (thiếu thì "Địa chỉ chưa xác định"). Bấm mở RD-57.
  - Đường kẻ từ chỗ đang đứng tới ghim, giữa có icon phương tiện và thời gian đi, thiếu thì "chưa xác định".
  - Dòng gợi ý: "Từ {chỗ bạn | nơi trước}, nên đi lúc {giờ}" (làm tròn xuống mốc 5 phút); sắp trễ thì "Đi ngay thì tới lúc {giờ}"; không có thời gian đi thì "Thời gian đi chưa xác định".
  - Hai nút: "Đã tới nơi" (sắp trễ thì "Điều chỉnh lịch") và "Chỉ đường" (chính).
- Chưa cho dùng vị trí: khối "Báo khi sắp trễ giờ", "Ứng dụng cần vị trí của bạn để tính giờ tới nơi.", nút "Cho phép vị trí".
- Có nơi ngoài trời sắp gặp mưa từ 60% (hôm nay hoặc mai): khối "{Sáng | Trưa | Chiều | Tối} {nay | mai} có thể mưa", "{tên nơi} ở ngoài trời. Khả năng mưa {p}% trong khoảng {giờ}–{giờ}.", nút "Xem cách đổi".
- Mục "Sau đó": các nơi còn lại trong ngày, mỗi dòng giờ, tên, thông tin chặng tới nơi đó.
- Mục "Thời tiết hôm nay", dòng nhỏ "{khu vực}, dự báo lúc {giờ}": dải trượt ngang theo giờ từ giờ hiện tại tới 21 giờ, mỗi ô "Bây giờ" hoặc "{h} giờ", icon trời, nhiệt độ "{c}°C", xác suất mưa "{p}%". Ô từ 60% tô màu mưa.
- Đã cho dùng vị trí: mục "Gần bạn", dòng nhỏ "Nhanh nhất xếp trước", chip phương tiện (bấm mở tấm "Đi bằng gì?"). Dải thẻ nơi: ảnh, tên, sao và số đánh giá, thời gian đi, địa chỉ, nút "+" thêm vào hôm nay.
- Đã cho dùng vị trí: công tắc "Báo trễ khi không mở ứng dụng", phụ "Chỉ lấy vị trí trong những ngày đi chuyến này."

Hộp thoại xin quyền: "Cho phép ứng dụng dùng vị trí của thiết bị này?", ba nút "Khi dùng ứng dụng", "Chỉ lần này", "Không cho phép".

Tấm "Điều chỉnh lịch", phụ "Tới {nơi} lúc {giờ}, trễ {thời gian}":
- "Lùi sang {giờ}", phụ "{nơi sau} lùi sang {giờ}, …" hoặc "Các nơi sau giữ nguyên giờ". Nơi sau chỉ lùi khi bị chồng giờ.
- "Đi thẳng tới {nơi sau}", phụ "{nơi} chuyển vào dự phòng".
- "Giữ nguyên lịch", phụ "Bạn tự sắp xếp trên đường".

Tấm cách đổi khi mưa, tiêu đề "{buổi} mưa {p}%", phụ "{nơi}, {giờ}–{giờ}":
- "Đổi giờ với {nơi trong nhà cùng ngày}", phụ "{nơi} sang {giờ}, lúc đó mưa {p}%. {nơi kia} lên {giờ}". Chỉ đưa ra khi đổi xong không chồng giờ, không ngoài giờ mở cửa.
- "Thay bằng {nơi trong nhà}", phụ "Ở trong nhà, mở cửa {giờ}–{giờ}. {nơi} chuyển vào dự phòng".
- Không có cách nào: "Chưa tìm được nơi trong nhà phù hợp."
- "Giữ nguyên lịch", phụ "Không nhắc lại nơi này".

## Component

`AppBar`, `ActivityRow`, `LegRow`, `Banner`, `Button`, `Dialog`, `BottomSheet`, `Switch`, `ChipGroup`, `PlaceTile`, `Snackbar`, `StateView`, `Mascot`, `WeatherDay`.
Chưa có trong MASTER: thẻ nơi kế tiếp có đường đi và giờ nên đi, dải thời tiết theo giờ (`WeatherDay` hiện theo ngày), danh sách lựa chọn có icon và mũi tên trong tấm điều chỉnh.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa cho dùng vị trí | Thời gian đi tính theo chặng trong lịch, từ nơi trước; khối "Báo khi sắp trễ giờ"; không có mục Gần bạn | "Cho phép vị trí" |
| Cho phép | Snackbar "Sẽ báo khi bạn có thể trễ từ 15 phút" | Không có |
| Từ chối | Snackbar "Lịch trình và chỉ đường vẫn dùng được" | Không có |
| Sắp trễ (từ 15 phút) | Thẻ màu cảnh báo, "Có thể trễ {x}", "Đi ngay thì tới lúc {giờ}" | "Điều chỉnh lịch" |
| Đã lùi giờ | Snackbar "{nơi} lùi sang {giờ}" | "Hoàn tác" |
| Đã bỏ qua | Snackbar "Đã bỏ qua {nơi}"; nơi đó vào mục Dự phòng của lịch | "Hoàn tác" |
| Có thể mưa | Khối mưa trên mục Sau đó | "Xem cách đổi" |
| Đã đổi vì mưa | Snackbar "{nơi} sang {giờ}" hoặc "Đã thay bằng {nơi}"; giữ nguyên: "Giữ nguyên lịch trình" | "Hoàn tác" |
| Đã tới nơi | Snackbar "Đã tới {nơi}"; thẻ chuyển sang nơi kế tiếp | "Hoàn tác" |
| Hôm nay đi xong | Nhân vật vui, "Hôm nay đi xong rồi", "Mai bắt đầu lúc {giờ} ở {nơi}." hoặc "Chuyến đi đã tới nơi cuối cùng." | Không có |
| Chưa có dự báo | "Chưa lấy được dự báo cho {tên chuyến}." | "Thử lại": nếu vẫn lỗi, snackbar "Vẫn chưa có dự báo. Thử lại sau nhé" |
| Công tắc nền | Bật: "Tự tắt khi chuyến đi kết thúc". Tắt: "Chỉ báo trễ khi bạn mở ứng dụng" | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ngày thứ mấy | `Trip.startDate`, `calendarDays`, giờ địa phương `timezone` | Không xảy ra |
| Nơi kế tiếp, Sau đó | `Itinerary.days[]` của hôm nay, `activities[].startTime`, `endTime`, `place.name` | Hết hoạt động: trạng thái "Hôm nay đi xong" |
| Địa chỉ | Chưa có trong contract (`Place` chưa có địa chỉ) | "Địa chỉ chưa xác định" |
| Thời gian đi từ nơi trước | `legs[].duration.minutes`, `transportMode` | `status = unknown`: "chưa xác định" |
| Thời gian đi từ chỗ đang đứng | Chưa có trong contract | Dùng chặng trong lịch |
| Thời tiết theo giờ, xác suất mưa | Chưa có trong contract | Khối "Chưa lấy được dự báo" |
| Nơi ngoài trời hay trong nhà | Chưa có trong contract | Không báo mưa cho nơi đó |
| Giờ mở cửa của nơi thay thế | `place.openingHours` | `unknown`: không đưa ra làm lựa chọn |
| Nơi gần theo thời gian đi | Chưa có trong contract | Ẩn mục Gần bạn |
| Dự phòng | Chưa có trong contract | Ẩn lựa chọn "Đi thẳng tới", "Thay bằng" |

## Tiêu chí hiển thị

- Người dùng cho dùng vị trí và giờ tới dự tính trễ từ 15 phút → thẻ báo "Có thể trễ", lịch chưa đổi cho tới khi người dùng chọn một cách trong "Điều chỉnh lịch".
- Người dùng có nơi ngoài trời mà khung giờ đó mưa từ 60% → thấy khối mưa; dưới 60% thì không.
- Người dùng chọn "Lùi sang {giờ}" → chỉ các nơi bị chồng giờ lùi theo, và có "Hoàn tác".
- Người dùng từ chối quyền vị trí → lịch hôm nay, thời tiết, chỉ đường vẫn dùng được.
- Người dùng chọn "Giữ nguyên lịch" ở tấm mưa → không nhắc lại nơi đó.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-66 | Nơi kế tiếp, thời tiết, gần bạn |
| RD-66b | Chưa cho phép vị trí |
| RD-66c | Xin quyền vị trí |
| RD-66d | Sắp trễ giờ |
| RD-66e | Điều chỉnh khi trễ |
| RD-66f | Cách đổi khi mưa |
| RD-66g | Hôm nay đi xong |

## Ghi chú

- OnDetour không có màn này. Mọi thay đổi lịch chỉ xảy ra khi người dùng bấm chọn, và hoàn tác được (MASTER §1, nguyên tắc 1).
- Xin quyền vị trí đúng lúc bấm "Cho phép vị trí" (MASTER §5). Lấy vị trí nền theo công tắc: chu kỳ còn chờ Q-07; khai Data safety và soát Q-19.
- FL-29 (nhắc 30 phút trước hoạt động) gửi bằng thông báo ở RD-05; màn này chỉ có công tắc báo trễ khi không mở ứng dụng.
- Dự báo, nơi gần, vị trí hiện tại phải đi qua Backend, không gọi thẳng dịch vụ ngoài.
