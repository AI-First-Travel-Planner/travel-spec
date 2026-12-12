# SCR-APP-11 · Hành trình (Danh sách chuyến đi)

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | BR-ATP2-01; FR-ATP2-29, 33, 34, 37, 38, 91, 94, 100; NFR-ATP2-13 |
| Tính năng | FL2-13, 21, 22, 62, 66, 74 |
| Backend | Có. Xem, sửa, xoá chuyến. Phần M3 chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mục 4 của thanh điều hướng; "Xem tất cả" ở Trang chủ.
- Ra: Chuyến có lịch: Lịch trình. "Chọn phương án": So sánh phương án. "AI đang xếp lịch": Chờ tạo lịch trình. "Tạo lịch trình", "Chọn lại ngày", "Tạo chuyến": Biểu mẫu chuyến đi. "Sửa thông tin": Đổi thông tin chuyến.

## Bố cục
Từ trên xuống:
- Đầu màn: tên "Hành trình" bên trái, nút "Tạo chuyến" bên phải; đứng yên khi cuộn.
- Các nhóm theo thứ tự: Đang đi, Sắp đi, Bản nháp, Đã qua. Nhóm rỗng thì ẩn. Đang đi, Sắp đi, Bản nháp xếp ngày đi gần nhất lên trước; Đã qua xếp chuyến mới nhất lên trước.
- **Tấm vé**: chỉ một chuyến, là chuyến đang đi, không có thì chuyến sắp đi gần nhất. Trên là ảnh điểm đến, nhãn "Còn {n} ngày" hoặc "Ngày {n} trên {tổng}", tên chuyến. Dưới là tuyến đường có nhân vật, ngày đi, ngày về, số ngày, ngân sách.
- Nhân vật trên tuyến: chưa đi thì đứng ở đầu; đang đi thì đứng theo số ngày đã qua, đoạn đã đi là nét liền. Chỉ tính theo ngày, không dùng vị trí điện thoại. Trình đọc màn hình bỏ qua hình này vì nhãn đã nói đủ.
- **Dòng nhỏ** cho các chuyến còn lại: ảnh vuông, tên, ngày; chuyến sắp đi có "Còn {n} ngày", bản nháp có việc cần làm tiếp. Chuyến nhiều nơi thì tên là các điểm đến theo thứ tự, ảnh ghép hai nơi đầu.
- **Bản nháp** chỉ ghi đúng một việc: "Chọn phương án", "Tạo lịch trình", hoặc "Đã quá ngày đi" kèm "Chọn lại ngày". Có phương án chờ chọn hoặc AI đang xếp lịch thì viền nét đứt và có nón lá.
- **Lịch chưa khớp**: chuyến có dải "Lịch chưa khớp với thông tin chuyến". Bấm thì vào Lịch trình để xử lý.
- Nút "..." ở mỗi chuyến mở tấm trượt ghi tên, ngày của chuyến, "Sửa thông tin", "Xoá chuyến". Chuyến đã qua chỉ có "Xoá chuyến".
- Từ M3: nút "Địa điểm đã lưu" ở đầu danh sách; chuyến nhóm có hàng avatar, chuyến của người khác ghi "Chuyến của {tên}" và tuỳ chọn là "Rời chuyến".

## Component
`BottomNav`, `TripCard`, `TripStatus`, `ListRow`, `BottomSheet`, `Dialog`, `Snackbar`, `Members`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng | Nhân vật nón lá, "Chưa có chuyến nào", một câu giải thích; nút "Tạo chuyến" chuyển xuống giữa màn | Tạo chuyến |
| Đang tải | Khung xương tấm vé và dòng nhỏ; "Tạo chuyến" vẫn dùng được | Không có |
| Xoá chuyến | Hộp thoại "Xoá chuyến {điểm đến}?" và "Lịch trình của chuyến sẽ mất. Không lấy lại được."; bản nháp ghi "Thông tin bạn đã nhập sẽ mất. Không lấy lại được." | "Giữ lại" hoặc "Xoá chuyến" |
| Đã xoá | Thanh báo "Đã xoá chuyến {điểm đến}.", không có Hoàn tác vì backend không khôi phục được | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Đang đi, Sắp đi, Đã qua | `hasItinerary` là có, so `startDate`, `endDate` với hôm nay theo giờ Việt Nam | Không áp dụng |
| Bản nháp | `hasItinerary` là không, kể cả khi ngày đi đã qua | Không áp dụng |
| Việc cần làm của bản nháp | `planning.optionsPending`: "Chọn phương án". `planning` đang `queued`, `running`: "AI đang xếp lịch". `planning` là `null`: "Tạo lịch trình", hoặc "Chọn lại ngày" khi `startDate` đã qua | Không áp dụng |
| Lịch chưa khớp | `itineraryMismatch` | Không áp dụng |
| Ảnh | Ảnh điểm đến có sẵn trong app | Không áp dụng |

## Tiêu chí hiển thị
- Người dùng có chuyến ngày về là hôm qua → thấy chuyến nằm ở nhóm Đã qua, vẫn mở và xoá được.
- Người dùng đang đi ngày 2 của chuyến 3 ngày → tấm vé ghi "Ngày 2 trên 3", nhân vật đứng giữa tuyến.
- Người dùng xoá chuyến đang là tấm vé → chuyến sắp đi kế tiếp thành tấm vé.
- Người dùng bấm "Xoá chuyến" trong tuỳ chọn → chưa mất gì cho tới khi xác nhận ở hộp thoại.
- Người dùng đăng nhập trên máy mới → thấy đủ chuyến cũ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-11 | Khung chính |
| SCR-APP-11b | Chưa có chuyến nào |
| SCR-APP-11c | Đang đi |
| SCR-APP-11d | AI đang xếp lịch |
| SCR-APP-11e | Lịch chưa khớp |
| SCR-APP-11f | Bản nháp đã quá ngày đi |
| SCR-APP-11g | Mở tuỳ chọn |
| SCR-APP-11h | Hỏi lại trước khi xoá |
| SCR-APP-11i | Đã xoá |
| SCR-APP-11j | Đang tải |
| SCR-APP-11k | Khi có Đã lưu, chuyến nhóm |

## Ghi chú
- API trả chuyến theo lần sửa gần nhất, mỗi lần tối đa 50. App tải hết rồi mới chia nhóm, nếu không chuyến sắp đi có thể nằm ở trang sau.
- Danh sách không có tiến độ từng bước của AI, nên chỉ ghi "AI đang xếp lịch". Các bước xem ở Chờ tạo lịch trình.
- Lượt tạo lỗi không hiện ở danh sách vì `planning` về `null`. Chuyến đó nằm ở Bản nháp với "Tạo lịch trình".
- Xoá trả về `404` nghĩa là chuyến đã xoá ở máy khác, coi như đã xoá xong.
