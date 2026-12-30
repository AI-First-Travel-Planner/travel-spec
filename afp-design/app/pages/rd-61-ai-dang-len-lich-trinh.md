# RD-61 · AI đang lên lịch trình

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-07 · OnDetour: OFL-38 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-20; FR-ATP-20, 29; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-04, 10, 17, 18, 45, 47 |
| Backend | Có. Gửi `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`202` + job), hỏi `GET /api/app/v1/planner/plan-jobs/{jobId}` mỗi 2 giây, mở lại lấy `jobId` từ `Trip.planning` |
| Export | [`rd-61-ai-dang-len-lich-trinh.png`](../exports/screens/rd-61-ai-dang-len-lich-trinh.png) · [`rd-61-ai-dang-len-lich-trinh@states.png`](../exports/screens/rd-61-ai-dang-len-lich-trinh@states.png) |
| Bản chạy thử | [`prototype/rd-61.html`](../prototype/rd-61.html), bản chốt 25/12/2026. `man-61.js` là cảnh trời xanh cũ, không dùng để dựng màn này |

## Đi vào và đi ra
- Vào:
  - "Lên lịch với AI" ở Trang chủ RD-01 hoặc Thông tin chuyến RD-31.
  - "Lên lịch" trên thẻ nơi đi ở Trợ lý AI RD-28.
  - "Lên lịch lại" ở RD-62 hoặc RD-63.
  - Bấm dòng chuyến "AI đang lên lịch trình" ở Trang chủ hoặc RD-11.
- Ra:
  - Nút thu nhỏ → Trang chủ. AI vẫn chạy.
  - Xong mà người dùng vẫn ở màn này: tự mở RD-62 sau khoảng 2,6 giây.
  - Xong khi người dùng ở màn khác: không tự chuyển màn, chỉ báo.
  - Mở RD-62 thì màn chờ bị bỏ khỏi đường quay lại.

## Bố cục
> Sang chốt 25/12/2026, thay cảnh trời xanh, quả cầu và icon chạy vòng.

Phần trên là ảnh nơi đến, phần dưới là tờ trắng bo góc trên 24dp. Không có thanh trên, không có thanh điều hướng đáy.

**Phần ảnh** (chiếm phần còn lại phía trên tờ trắng):
- Ảnh phủ kín, có lớp tối ở mép trên và mép dưới để đọc được chữ trắng.
- Góc trên trái: nút tròn 48dp mũi tên xuống, nền xanh đêm mờ. Nhãn đọc màn hình "Thu nhỏ, AI vẫn làm tiếp".
- Góc trên phải: nút ⓘ (vùng chạm 48dp, hình tròn trắng 32dp) khi đang hiện ảnh máy chủ, mở tấm "Thông tin ảnh" của đúng ảnh đang hiện. Chuyến nhiều nơi thì nhãn tên nơi nằm bên trái nút. Ảnh đóng gói, cảnh vẽ không có nút (Sang chốt 30/12/2026).
- Góc dưới trái: tên nơi đến kiểu bưu thiếp (Phudu 700, chữ vàng viền xanh đêm, nghiêng −3°). Cỡ chữ nhỏ dần theo độ dài tên; nhiều nơi thì "A, B và N nơi". Dưới tên là "{số ngày}, {số người}".
- Góc dưới phải: La Cà đứng trên mép tờ trắng, đổi tư thế theo bước.

**Tờ trắng, khi thu gọn** (mặc định):
- Tay nắm. Tiêu đề "Đợi mình xếp lịch nhé". Dòng phụ "Thường chưa tới một phút. Bạn cứ lướt app, xong mình báo."
- Cung đường bốn trạm. Trạm xong: nền xanh, dấu tích trắng. Trạm đang làm: nền vàng, lớn hơn, có quầng lan nhẹ. Trạm chưa tới: nền trắng, viền xám. Đoạn đã qua tô xanh, đoạn tới trạm kế tiếp có chấm chạy.
- "Bước {n}/4" và tên bước. Bên phải là nút mũi tên lên 48dp, nhãn "Xem chi tiết".

**Tờ trắng, khi mở chi tiết** (chạm tay nắm hoặc mũi tên):
- Cung đường đổi thành danh sách bốn bước xếp dọc.
- Mục "Theo thông tin bạn nhập": ngày đi và về, số người, ngân sách. Trường chưa nhập thì không hiện.

**Khi xong:**
- Tiêu đề "Có {n} phương án cho bạn". Dòng phụ "Bạn xem rồi chọn phương án ưng ý nhé."; chỉ có một phương án thì "Bạn xem có hợp ý không nhé."
- Các thẻ ảnh đánh số xoè ra, số thẻ theo `optionCount`. Phần trên đang hiện ảnh máy chủ thì các thẻ dùng chính ảnh đó, mỗi thẻ một góc cắt, để nút ⓘ ghi công đúng cho mọi ảnh trên màn. Nút chính "Xem {n} phương án". La Cà vui mừng. Ẩn nút thu nhỏ.

### Bốn bước
Theo `PlanJob.stage`. Không ghi phần trăm.

| Bước | `stage` | Chữ | La Cà |
|---|---|---|---|
| 1 | `analyzing_request`; `queued` hoặc chưa có `stage` | "Xem bạn muốn đi thế nào" | Chào (`hi`) |
| 2 | `loading_place_data` | "Chọn nơi đáng ghé" | Xem bản đồ (`bando`) |
| 3 | `generating_candidates` | "Xếp lịch cho từng ngày" | Kéo vali (`vali`) |
| 4 | `validating_and_costing` | "Soát lại và ước tính chi phí" | Suy nghĩ (`think`) |

- Chỉ đi tới, không lùi. Giá trị lạ hoặc trống giữa chừng thì giữ bước đang hiện.
- Máy chủ nhảy qua bước nào thì bước đó thành đã xong. Không giữ bước lại để chờ cho đủ hiệu ứng.

### Ảnh theo nơi đến
| Nơi đến có | Hiển thị |
|---|---|
| Từ 4 ảnh | Mỗi bước một ảnh, mờ dần sang nhau |
| 1 đến 3 ảnh | Lần lượt các ảnh, khung hình lia sang góc khác theo bước |
| Không có ảnh | Cảnh vẽ núi đồi, đi từ bình minh, ban ngày, hoàng hôn tới đêm theo bốn bước. Không dùng ảnh của nơi khác |
| Ảnh máy chủ tải xong giữa chừng | Đổi ở lần đổi khung kế tiếp (đổi bước hoặc đổi nơi), không giật ảnh đang hiện |
| Chuyến nhiều nơi | Ảnh lần lượt đổi qua từng nơi, nhãn tên nơi ở góc trên phải. Nơi không có ảnh thì bỏ qua |

## Component
`GeneratingProgress`, `Mascot`, `IconButton`, `Button`, `Banner`, `Snackbar`, `StateView`.

Chưa có trong MASTER: cung đường bốn trạm; tờ trắng thu gọn và mở chi tiết trên ảnh; cảnh vẽ bốn thời điểm trong ngày; thẻ xoè khi xong; tên nơi đến kiểu bưu thiếp (phông Phudu).

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang lên lịch (`queued`, `running`) | Như Bố cục | Thu nhỏ · Xem chi tiết |
| Thu nhỏ về Trang chủ | Trang chủ, snackbar "AI vẫn đang lên lịch trình, xong sẽ báo". Dòng chuyến ghi "AI đang lên lịch trình" | Bấm dòng để mở lại màn chờ |
| Xong khi đang xem (`succeeded`) | Thẻ xoè, "Có {n} phương án cho bạn", tự mở RD-62 | Bấm "Xem {n} phương án" hoặc các thẻ để mở ngay |
| Xong mà máy chủ không trả số phương án (`optionCount` trống) | Tiêu đề "Đã có phương án cho bạn", không có thẻ xoè; nút "Xem phương án" | Bấm "Xem phương án" |
| Xong khi ở màn khác | Snackbar "{tên chuyến}: đã có 3 phương án". Dòng chuyến ở Trang chủ đổi sang "Có 3 phương án, chọn một" | Bấm dòng chuyến |
| Bấm lên lịch khi đang có lượt khác | Mở màn chờ của lượt đang chạy, snackbar "Chuyến này sắp xong. Bạn đợi một chút rồi lên chuyến tiếp nhé" | Đợi |
| Thất bại (`failed`) | Ảnh nhạt màu, La Cà `oops`. Tiêu đề "Chưa lên được lịch trình", dưới là `failure.messageVi`, ví dụ "Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên." | Thử lại · Về Trang chủ (TASK-021 Q2; "Sửa thông tin chuyến" chờ TASK-026) |
| Thất bại khi ở màn khác | Snackbar "{tên chuyến}: Chưa lên được lịch trình". Dòng chuyến ở Trang chủ báo lỗi | Bấm dòng để mở màn chờ ở trạng thái lỗi |
| Bị huỷ do sửa chuyến (`cancelled`, `trip_changed`) | Mockup không vẽ, dùng khung như khi thất bại. "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi." Lượt cũ bỏ, kết quả không hiện | Lên lịch lại từ RD-31 |
| Chuyến bị xoá khi đang chờ | Không báo xong, không mở RD-62 | Không có |
| Giới hạn số lần tạo (`429`) | Mockup không vẽ. Ngưỡng chờ quyết OQ-16 | Thử lại sau |
| Mất mạng | Tiêu đề "Đang mất mạng", băng báo với câu mất mạng ở MASTER §6, La Cà `sleep`. Ẩn cung đường. Lượt trên máy chủ vẫn chạy; có mạng lại thì hỏi tiếp bằng `jobId` cũ | Thử lại |
| Máy tắt hiệu ứng | Ảnh, cảnh vẽ, cung đường, La Cà đứng yên; đổi bước thì đổi ngay | Như trên |

Không có trạng thái rỗng.

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên điểm đến | `Trip.destinations[].name` theo `order` | Không có trường hợp thiếu |
| Số ngày, số người | `Trip.calendarDays`, `Trip.travelerCount` | `travelerCount = null` thì chỉ ghi số ngày |
| Ảnh nơi đến, ảnh trên thẻ | `GET /trip/destinations` → `photos` (tối đa 4) | Ảnh đóng gói, rồi cảnh vẽ |
| Trạng thái lượt | `PlanJob.status` | Không có |
| Bước đang làm | `PlanJob.stage` | Giữ bước đang hiện; chưa có lần nào thì bước 1 |
| Theo thông tin bạn nhập | Ngày đi, ngày về, số người, ngân sách của chuyến | Không hiện dòng đó |
| Số phương án khi xong | `PlanJob.optionCount` (1 đến 3) | Không có |
| Câu lỗi | `PlanJob.failure.messageVi`, `messageEn` null thì dùng `messageVi` | Câu chung MASTER §6 |

## Tiêu chí hiển thị
- Người dùng bấm "Lên lịch với AI" → thấy tên nơi đến lớn trên ảnh và cung đường bốn trạm, không có số phần trăm.
- Máy chủ đổi `stage` → trạm trước có dấu tích, trạm mới sáng vàng, La Cà đổi tư thế.
- Nơi đến không có ảnh → thấy cảnh vẽ, không thấy ảnh của nơi khác.
- Người dùng chạm "Xem chi tiết" → thấy đủ bốn bước và thông tin đã nhập; chạm lại thì thu gọn.
- Cỡ chữ hệ thống 130% → tờ trắng cao lên, ảnh co lại, chữ không bị cắt; hết chỗ thì tờ trắng cuộn.
- Người dùng bấm thu nhỏ → về Trang chủ, dùng app bình thường; dòng chuyến ghi "AI đang lên lịch trình".
- Người dùng ở RD-11 khi AI xong → thấy snackbar báo xong, không bị chuyển màn.
- Người dùng đóng app rồi mở lại chuyến đang chạy → thấy lại màn chờ của đúng lượt đó, không có lượt mới.
- Người dùng đứng ở màn chờ tới khi xong → thấy thẻ xoè theo đúng số phương án rồi tự sang màn so sánh phương án.

## Khung trong mockup
`prototype/rd-61.html` có bản chạy thử (đổi nơi đến, từng bước) và các khung: bốn bước khi nơi có nhiều ảnh, bốn bước khi chưa có ảnh, mở chi tiết, xong với 3 và 2 phương án, chuyến nhiều nơi, AI lỗi, mất mạng, tên dài, cỡ chữ 130%. Thu nhỏ về Trang chủ xem RD-61b ở `prototype/index.html?man=61`.

## Ghi chú
- Contract trả 1 đến 3 phương án (`optionCount`); câu, nút và số thẻ theo số thật.
- Không có nút huỷ: DX-03 chốt không làm ở GĐ1 (18/12/2026), endpoint huỷ đã gỡ khỏi `itinerary-api.md` v0.10.
- Báo khi xong chỉ trong ứng dụng. GĐ1 không có thông báo đẩy (thông báo đẩy là FL-29, GĐ2).
- Mỗi lúc chỉ một lượt chạy cho mỗi chuyến (`409 PLANNER_JOB_ALREADY_RUNNING`). Mockup còn chặn chạy hai chuyến cùng lúc trên cả tài khoản; contract không có giới hạn này. Cần chốt.
- Phần mở từ Trợ lý AI và lên lịch từ câu kể lấy từ OnDetour (OFL-38), xem ghi chú ở RD-01.
