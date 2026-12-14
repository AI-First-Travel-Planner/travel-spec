# RD-50 · Check-in

| | |
|---|---|
| Loại | Ba màn nối tiếp (Chụp ảnh, Bạn đang ở đâu?, Check-in), kèm tấm trượt và hộp thoại |
| Tính năng | FL-25 · OnDetour: OFL-23 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Chưa có. Bài check-in, ảnh, chấm điểm, ai xem được chưa có endpoint. Tìm nơi dùng được `GET /api/app/v1/place/destinations/{destinationId}/places` (chỉ trong sáu điểm đến); nơi trong lịch hôm nay đọc từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` |
| Export | [`rd-50-check-in.png`](../exports/screens/rd-50-check-in.png) · [`rd-50-check-in@states.png`](../exports/screens/rd-50-check-in@states.png) |
| Bản chạy thử | [`prototype/index.html?man=50`](../prototype/index.html?man=50) · mã `../prototype/man-50.js` |

## Đi vào và đi ra

- Vào: nút giữa thanh điều hướng (máy ảnh); "Check-in tại đây" ở Chi tiết địa điểm (RD-06); khối "Check-in tại đây" ở Chi tiết hoạt động (RD-57), có nút chụp và nút chọn ảnh. Mở từ RD-06, RD-57 thì nơi và chuyến đi đã điền sẵn.
- Ra: đăng xong mở bài vừa đăng (RD-09), quay lại là về đúng chỗ lúc bắt đầu. Đóng mà không đăng thì về chỗ cũ. Menu bài của mình có ở RD-09 và RD-36.

## Bố cục

Bước 1, Chụp ảnh (nền tối, toàn màn):
- Thanh trên: nút đóng; nút đổi máy ảnh trước sau (khi đã có ảnh), nút tỉ lệ "3:2", "4:3", "1:1", nút đèn chớp.
- Khung ngắm. Chụp được một tấm thì khung nhỏ lại, dưới có dòng "Chụp thêm toàn cảnh, món ngon, người đi cùng" (đủ thì "Đủ 6 ảnh cho một bài"; đang xem một tấm thì "Ảnh {i}/{n}") và hàng ảnh nhỏ, cuối hàng là nút "+" chụp thêm.
- Chip "Khung ảnh" và bốn thẻ nhóm bộ lọc: "Du lịch", "Tông màu", "Phim", "Đen trắng". Dưới là dải chip bộ lọc, đầu dải luôn là "Gốc". Du lịch: Biển, Đà Lạt, Phố cổ, Món ngon. Tông màu: Ấm, Lạnh, Tươi, Trong. Phim: Phim cũ, Phai màu, Đêm. Đen trắng: Đen trắng, Tương phản, Nâu xưa.
- Chân: nút chọn ảnh có sẵn (đang xem một tấm thì nút xoá ảnh), nút chụp tròn ở giữa, bên phải là nút "Tiếp ({n})" khi đã có ảnh.
- Bấm một ảnh nhỏ: khung ngắm hiện ảnh đó để đổi bộ lọc, khung; nút chụp thành "Trở lại chụp".

Tấm "Khung ảnh": dải bốn mẫu "Không khung", "Ảnh lấy liền", "Thẻ địa điểm", "Cuộn phim". Hai mẫu giữa in tên nơi và ngày lên ảnh ("Tên nơi" khi chưa chọn nơi).

Tấm "Chọn ảnh", phụ "Còn chọn được {n} ảnh": lưới ảnh trong máy, ảnh đã chọn có số thứ tự; nút "Thêm {n} ảnh". Mỗi bài tối đa 6 ảnh.

Bước 2, "Bạn đang ở đâu?":
- Hàng ảnh nhỏ đã chụp. Ô tìm "Tìm quán, địa danh, địa chỉ", có nút xoá chữ.
- Chưa gõ: chip "Vị trí hiện tại", "Ghim bản đồ"; "Tìm kiếm gần đây" với nút "Xoá hết" và các chip đã tìm; mục "Lịch trình hôm nay" (khi đang đi một chuyến); mục "Gần bạn". Mỗi dòng nơi: ảnh hoặc icon loại, tên, địa chỉ, khoảng cách.
- Đang gõ: tối đa 8 kết quả; tên chưa có thì dòng "Dùng “{chữ đã gõ}”", phụ "Nơi này chưa có trong ứng dụng".
- Ghim bản đồ: bản đồ toàn màn, ghim cố định giữa, "Kéo bản đồ để đưa ghim tới đúng chỗ", nút "Ghim ở đây", rồi tấm "Nơi này tên là gì?" với ô gợi ý "Ví dụ: Quán nước đầu ngõ", nút "Dùng nơi này".

Bước 3, "Check-in" (sửa bài thì "Sửa bài"):
- Thẻ nơi: ảnh, tên, địa chỉ (thiếu thì "Địa chỉ: chưa xác định"), sao nếu có, icon bút để đổi nơi.
- Dòng vị trí: "Bạn đang ở đây" (xanh) khi cách dưới 1 km và check-in hôm nay. Còn lại: "Bạn đang cách địa điểm này {x} km.", "Nơi này chưa có vị trí trên bản đồ." hoặc "Check-in cho ngày đã qua.", nối thêm "Bài sẽ ghi “Chưa xác thực vị trí”."
- Hàng ảnh nhỏ, nút "Sửa ảnh" về bước 1.
- Mục "Đánh giá trải nghiệm": ô chữ có gợi ý "Cảm nghĩ của bạn thế nào về địa điểm này?", thanh công cụ In đậm, In nghiêng, Danh sách, Danh sách đánh số, nút "Mở rộng" ("Thu nhỏ").
- Bốn hàng chấm 1 đến 5 sao: "Đồ ăn", "Giá cả", "Không gian", "Dịch vụ". Bấm lại sao đang chọn để bỏ.
- Bốn chip: ngày ("Hôm nay", "Hôm qua", hoặc "{d} thg {m}"), chi phí ("Ghi chi phí" hoặc số tiền), chuyến ("Không gắn chuyến" hoặc tên chuyến), ai xem được ("Công khai", "Bạn bè", "Chỉ mình tôi").
- Chân: nút quay lại, nút chính "Đăng check-in" ("Lưu check-in" khi Chỉ mình tôi, "Lưu bài" khi sửa).

Các tấm của bước 3:
- "Check-in ngày nào?": hôm nay và 6 ngày trước.
- "Gắn với chuyến nào?", phụ "Ảnh sẽ được giữ trong Kỷ niệm của chuyến.": các chuyến đã bắt đầu, và "Không gắn chuyến".
- "Ai xem được bài này?": "Công khai" (Mọi người xem được ở Khám phá), "Bạn bè" (Chỉ bạn bè của bạn xem được), "Chỉ mình tôi" (Không ai khác thấy bài này).
- "Bạn đã chi bao nhiêu?": ô tiền; công tắc "Ghi vào Chi tiêu", phụ "Chuyến {tên}, bạn trả, chia đều {n} người" (chỉ khi gắn chuyến); công tắc "Hiện trong bài", phụ "Người xem biết chỗ này tốn bao nhiêu"; nút "Lưu"; đã có thì thêm "Bỏ chi phí".

Menu bài của mình: "Sửa bài", "Ai xem được", "Xoá bài" (đỏ).

## Component

`AppBar`, `IconButton`, `Button`, `ChipGroup`, `SearchField`, `PlaceRow`, `MapView`, `BottomSheet`, `Dialog`, `Switch`, `MoneyField`, `TextField`, `RatingInput`, `Snackbar`, `PostCard`.
Chưa có trong MASTER: màn máy ảnh (khung ngắm, nút chụp, dải bộ lọc, chọn khung ảnh), lưới chọn nhiều ảnh có số thứ tự, ô chữ có định dạng, bốn hàng chấm sao theo mặt, ghim giữa bản đồ.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa cho dùng máy ảnh | "Cho phép dùng máy ảnh?", "Để chụp check-in ngay trong ứng dụng. Không cho phép thì bạn vẫn chọn được ảnh có sẵn." | "Cho phép"; nút chọn ảnh vẫn dùng được |
| Đủ 6 ảnh | Nút chụp và chọn ảnh khoá; chọn thêm: "Mỗi bài tối đa 6 ảnh" | Xoá bớt |
| Xoá một ảnh | Snackbar "Đã xoá ảnh" | "Hoàn tác" |
| Ở xa nơi này | Dòng vị trí xám, bài ghi "Chưa xác thực vị trí" | Vẫn đăng được |
| Bỏ dở | Hộp thoại "Bỏ những gì bạn đã nhập?" (sửa bài: "Bỏ các thay đổi?"), "Những gì bạn vừa nhập sẽ không lấy lại được." | "Ở lại", "Bỏ". Chưa nhập gì thì đóng luôn |
| Vừa đăng | Mở bài vừa đăng, snackbar "Đã đăng check-in" hoặc "Đã lưu check-in" | "Hoàn tác" gỡ bài, gỡ ảnh khỏi Kỷ niệm, gỡ khoản chi |
| Sửa bài | Snackbar "Đã lưu bài" | Không có |
| Xoá bài | Snackbar "Đã xoá bài". Ảnh vẫn ở Kỷ niệm, khoản chi vẫn ở Chi tiêu | "Hoàn tác" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Lỗi khi đăng thì giữ ảnh và chữ đã nhập | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Bài check-in, ảnh, ai xem được, chấm điểm | Chưa có trong contract | Không đăng được |
| Nơi trong lịch hôm nay | `Itinerary.days[]` của hôm nay, `activities[].place` | Ẩn mục |
| Nơi gần, khoảng cách | `Place.coordinates`; danh sách gần theo vị trí: chưa có trong contract | Ẩn mục Gần bạn |
| Tìm nơi | `GET /place/destinations/{destinationId}/places` chỉ trong sáu điểm đến; tìm mọi nơi ở Việt Nam: chưa có trong contract | Dòng "Dùng “{chữ đã gõ}”" |
| Địa chỉ | Chưa có trong contract | "Địa chỉ: chưa xác định" |
| Sao của nơi | `Place.rating`, `ratingCount` | `null`: ẩn |
| Ghi vào Chi tiêu, Kỷ niệm | Theo RD-22, RD-11, chưa có trong contract | Ẩn công tắc |

## Tiêu chí hiển thị

- Người dùng từ chối quyền máy ảnh → vẫn chọn được ảnh có sẵn và đăng bài.
- Người dùng chỉ có ảnh và nơi → đăng được; cảm nghĩ, sao, ngày, chi phí đều bỏ trống được.
- Người dùng check-in cách nơi đó từ 1 km, hoặc chọn ngày đã qua → bài ghi "Chưa xác thực vị trí".
- Người dùng gắn chuyến và bật "Ghi vào Chi tiêu" → ảnh vào Kỷ niệm của chuyến, khoản chi vào Chi tiêu, người dùng là người trả, chia đều.
- Người dùng chọn "Chỉ mình tôi" → nút chính ghi "Lưu check-in", bài không lên Khám phá.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-50 | Chụp ảnh |
| RD-50b | Xin quyền dùng máy ảnh |
| RD-50c | Chọn khung ảnh |
| RD-50d | Đã chụp vài tấm |
| RD-50e | Sửa một tấm, thẻ địa điểm |
| RD-50f | Chọn ảnh có sẵn |
| RD-50g | Chọn nơi |
| RD-50h | Gõ để tìm |
| RD-50i | Viết bài, còn trống |
| RD-50k | Viết bài, đã điền |
| RD-50l | Đang ở xa nơi này |
| RD-50m | Ghi chi phí |
| RD-50n | Bỏ những gì đã nhập |
| RD-50o | Vừa đăng xong |
| RD-50p | Tuỳ chọn bài của mình |

## Ghi chú

- Phần ngoài mô tả FL-25 (đăng, đánh giá 1 đến 5 sao), lấy từ OnDetour OFL-23: chụp trong app, bộ lọc, khung ảnh, chấm bốn mặt, báo khi ở xa. Phần gắn chuyến, ảnh vào Kỷ niệm, tiền vào Chi tiêu là của dự án.
- FL-25 đánh giá một mức 1 đến 5 sao; mockup chấm bốn mặt. Cần chốt khi viết PRD GĐ3.
- Quyền máy ảnh, vị trí chỉ xin lúc cần (MASTER §5). Ảnh và vị trí phải khai Data safety; tiêu chí vi phạm còn chờ Q-08.
- Bạn bè là mức xem mới, chưa có quan hệ bạn bè trong contract nào.
