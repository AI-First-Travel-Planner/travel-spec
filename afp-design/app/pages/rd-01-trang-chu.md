# RD-01 · Trang chủ

| | |
|---|---|
| Loại | Tab (mục đầu của thanh điều hướng đáy) |
| Tính năng | FL-07, FL-26 · OnDetour: OFL-38 |
| Giai đoạn | FL-07: GĐ1 · FL-26: GĐ3 |
| Mã BRD | BR-ATP-20, 70; FR-ATP-20, 29, 70, 71; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-04, 10, 17, 18, 45, 47, 70 |
| Backend | Một phần. Danh sách chuyến: `GET /api/app/v1/trip/trips` (có `planning`, `hasItinerary`, `itineraryMismatch`). Chuyến đang đi: `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`. Lên lịch từ một câu kể và mục "Lịch trình mọi người đã đi": Chưa có trong contract |
| Export | [`rd-01-trang-chu.png`](../exports/screens/rd-01-trang-chu.png) · [`rd-01-trang-chu@states.png`](../exports/screens/rd-01-trang-chu@states.png) |
| Bản chạy thử | [`prototype/index.html?man=01`](../prototype/index.html?man=01) · mã `../prototype/man-01.js` |

## Đi vào và đi ra
- Vào: mở ứng dụng khi đã đăng nhập; sau đăng nhập; mục "Trang chủ" ở thanh đáy; sau khi chọn phương án ở RD-62.
- Ra:
  - "Lên lịch với AI" → tạm thời RD-28 hỏi chung, gửi ngay "Lên lịch" cộng câu kể và các lựa chọn (Sang chốt 31/12, thay câu chốt 24/12); khi máy chủ nhận câu kể thì → RD-61. Gửi được thì ô kể và ba lựa chọn về trống, gửi không được thì giữ nguyên.
  - "Hỏi La Cà" → RD-28.
  - Ảnh đại diện, "Chào {tên}" → Tài khoản. Chuông → Thông báo RD-05.
  - Mũi tên cạnh "Chuyến của bạn" → Chuyến đi của tôi RD-11.
  - Dòng chuyến: đang chờ AI → RD-61; có phương án chờ chọn → RD-62; đã có lịch → Lịch trình RD-63; chưa có lịch → Thông tin chuyến RD-31.
  - Thẻ chuyến đang đi → Hôm nay trên đường đi RD-66.
  - Thẻ "Lịch trình mọi người đã đi" → RD-10. "Dùng lịch này" mở bước dùng lịch của RD-10.

## Bố cục
Từ trên xuống, cuộn dọc, thanh điều hướng đáy cố định:
- Đầu trang nền xanh có đường đi uốn lượn. Giờ và pin trên thanh trạng thái màu trắng; cuộn qua phần nền xanh thì đổi lại màu thường.
  - Hàng trên: ảnh đại diện kèm "Chào {tên}", bên phải nút chuông "Thông báo".
  - Tiêu đề lớn hai dòng "Bạn muốn / đi đâu?".
  - Nút "Hỏi La Cà" có La Cà xách vali.
- Khối kể chuyến đi (thẻ trắng):
  - Ô chữ hai dòng, gợi ý "Ví dụ: Đà Lạt, thích cà phê".
  - Ba nút chọn nhanh: "Mấy ngày", "Mấy người", "Ngân sách". Đã chọn thì nút hiện giá trị và tô nền.
  - Nút chính "Lên lịch với AI", mờ khi ô chữ trống.
- Mục "Chuyến của bạn" (chỉ hiện khi có chuyến), mũi tên "Xem tất cả Chuyến đi của tôi" bên phải tiêu đề:
  - Chuyến đang đi: thẻ ảnh lớn, "Ngày {x}/{y}", tên chuyến, việc kế tiếp "{giờ} {tên nơi}" hoặc "Hôm nay không còn hoạt động".
  - Tối đa hai dòng chuyến khác, chuyến mới nhất trên cùng. Mỗi dòng: ảnh điểm đến (chờ AI thì hình La Cà), tên chuyến "{điểm đến}, {số ngày}", dòng trạng thái, mũi tên.
  - Dòng trạng thái: "AI đang lên lịch trình", "Có 3 phương án, chọn một", "Đã lưu lịch trình", "Lịch trình chưa khớp", "Chưa có lịch trình".
  - Chuyến đã đi xong không hiện ở đây.
- Mục "Thử một ý tưởng": dải thẻ ảnh trượt ngang. Mỗi thẻ có tên nơi và câu ngắn:
  - Đà Lạt "3 ngày, 2 người"
  - Hội An "2 ngày, một mình"
  - Vũng Tàu "2 ngày, cả nhà"
  - Huế "3 ngày, nhóm bạn"
  - Bấm thẻ thì điền câu mẫu vào ô chữ, điền sẵn số ngày và số người, rồi cuộn lên đầu.
- Mục "Lịch trình mọi người đã đi": dải thẻ trượt ngang. Mỗi thẻ có ảnh, tên lịch, "{n} ngày · {k} điểm dừng", ảnh và tên người đăng, nút viền "Dùng lịch này".
- Thanh điều hướng đáy theo mockup: Trang chủ, Khám phá, nút giữa "Tạo mới", Cộng đồng, Tài khoản.

Tấm trượt chọn nhanh (mở từ ba nút):
- "Mấy ngày": 1 ngày, 2 ngày, 3 ngày, 4 ngày, 5 ngày, 1 tuần.
- "Mấy người": Một mình, 2 người, Nhóm bạn, Cả nhà.
- "Ngân sách": Tiết kiệm, Vừa phải, Thoải mái.
- Chọn một chip thì đóng tấm. Bấm lại chip đang chọn thì bỏ chọn.

## Component
`BottomNav`, `Avatar`, `IconButton`, `Button`, `ChipGroup`, `BottomSheet`, `TripCard`, `TripStatus`, `Mascot`, `Snackbar`, `StateView`.

Chưa có trong MASTER:
- Ô kể chuyến đi kèm ba nút chọn nhanh (khác `AskBar`).
- Thẻ ý tưởng có ảnh.
- Thẻ lịch trình cộng đồng có nút "Dùng lịch này".
- Nút "Hỏi La Cà".

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đã có chuyến đi | Đủ các mục như Bố cục | Như Đi vào và đi ra |
| Người mới, chưa có chuyến | Không có mục "Chuyến của bạn"; còn khối kể, "Thử một ý tưởng", "Lịch trình mọi người đã đi" | Kể chuyến đi, chọn ý tưởng |
| Ô chữ trống | Nút "Lên lịch với AI" mờ | Gõ hoặc chọn ý tưởng |
| Đang có chuyến chờ AI | Bấm "Lên lịch với AI" vẫn mở RD-28 và gửi câu kể (Sang chốt 31/12); bấm lên lịch ở RD-31 thì snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" | Lưu chuyến hoặc đợi |
| AI xong khi đang ở Trang chủ | Dòng chuyến đổi sang "Có 3 phương án, chọn một", snackbar "{tên chuyến}: đã có 3 phương án". Phần đang gõ không bị vẽ lại | Bấm dòng chuyến |
| Đang tải danh sách chuyến | Khung xương ở mục "Chuyến của bạn" theo MASTER §6. Khối kể vẫn dùng được | Không có |
| Lỗi, mất mạng | Theo MASTER §6, chỉ ở mục bị lỗi; khối kể giữ nguyên chữ đã gõ | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên trong "Chào {tên}", ảnh đại diện | `displayName`, `avatar` của `GET /community/me/profile` (`community-api.md` v0.2 §3.1) ⟨Δ 30/12 TASK-170⟩ | Hình mặc định của MASTER `Avatar`; thiếu tên thì "Chào bạn" (BUG-012) |
| Danh sách chuyến | `GET /trip/trips` → `TripSummary` | Không có chuyến thì ẩn mục |
| Tên chuyến | `destinations[].name` theo `order`, kèm số ngày từ `calendarDays` | Không có trường hợp thiếu |
| Trạng thái chuyến | `planning.jobStatus` (`queued`, `running` → "AI đang lên lịch trình"), `planning.optionsPending` → "Có 3 phương án, chọn một", `hasItinerary` → "Đã lưu lịch trình", `itineraryMismatch` → "Lịch trình chưa khớp", còn lại "Chưa có lịch trình" | Không có |
| Thẻ chuyến đang đi | `startDate`, `endDate` so với hôm nay; việc kế tiếp từ `GET /itinerary/trips/{tripId}/itinerary` → `days[].activities[]` | Không còn hoạt động thì "Hôm nay không còn hoạt động" |
| Câu kể, ba nút chọn nhanh | Chưa có trong contract | Xem Ghi chú |
| Thử một ý tưởng | Nội dung có sẵn trong ứng dụng | Không có |
| Lịch trình mọi người đã đi | Chưa có trong contract | Ẩn mục |

## Tiêu chí hiển thị
- Người dùng mới mở Trang chủ → không thấy mục "Chuyến của bạn", nút "Lên lịch với AI" mờ cho tới khi gõ chữ.
- Người dùng bấm thẻ Đà Lạt ở "Thử một ý tưởng" → ô chữ có "Đà Lạt, thích cà phê và đi bộ", nút "Mấy ngày" ghi "3 ngày", "Mấy người" ghi "2 người".
- Người dùng bấm "Lên lịch với AI" khi một chuyến khác đang chờ AI → mở RD-28 và gửi câu kể; tạo chuyến ở RD-31 rồi bấm lên lịch thì báo đợi, không tạo lượt thứ hai (Sang chốt 31/12).
- Người dùng đang gõ ở Trang chủ khi AI xong → dòng chuyến đổi trạng thái, chữ đang gõ giữ nguyên.
- Người dùng có bốn chuyến sắp đi → mục "Chuyến của bạn" chỉ có hai dòng, xem hết ở Chuyến đi của tôi.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-01 | Đã có chuyến đi |
| RD-01s | Người mới, chưa có chuyến |
| RD-01t | Chọn số ngày |

## Ghi chú
- Lên lịch bằng một câu kể lấy từ OnDetour (OFL-38). Contract `POST /trip/trips` cần điểm đến, ngày đi, ngày về, ngân sách. Câu kể, "Mấy người" dạng chữ ("Nhóm bạn", "Cả nhà") và "Ngân sách" dạng mức (Tiết kiệm, Vừa phải, Thoải mái) chưa có field. Trước khi dựng cần chốt cách đổi câu kể thành chuyến đi: Backend nhận câu kể, hoặc ứng dụng mở RD-31 điền sẵn rồi người dùng điền nốt ngày và ngân sách. **Sang chốt 31/12, thay câu chốt 24/12:** ứng dụng gửi câu kể vào RD-28. Bản 24/12 đã bỏ: ứng dụng mở RD-31 điền sẵn nơi đến và số người ("Một mình", "2 người"); ngày, ngân sách, "Nhóm bạn", "Cả nhà" để trống. Snackbar: "Mình đã điền nơi đến. Phần kể thêm chưa gửi được cho AI." hoặc "Mình chưa nhận ra nơi đến, bạn chọn giúp nhé. Phần kể thêm chưa gửi được cho AI."
- "Lịch trình mọi người đã đi" thuộc FL-26, GĐ3. Không dựng ở GĐ1. Ẩn mục tới khi có API (Sang chốt 24/12, theo staging).
- Mockup luôn ghi "3 phương án". Contract trả 1 đến 3 phương án (`optionCount`). Câu nên theo số thật.
- Thanh đáy trong mockup (Tạo mới ở giữa, Cộng đồng) khác MASTER §2 (nút AI ở giữa, Hành trình). Cần cập nhật MASTER trước khi dựng.
- Điểm đến trong mockup là nơi bất kỳ ở Việt Nam (Huế, Nha Trang…). Contract `GET /trip/destinations` chỉ có 6 điểm đến.
