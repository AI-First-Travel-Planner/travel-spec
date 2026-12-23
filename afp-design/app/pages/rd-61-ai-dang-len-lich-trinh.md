# RD-61 · AI đang lên lịch trình

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-07 · OnDetour: OFL-38 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-20; FR-ATP-20, 29; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-04, 10, 17, 18, 45, 47 |
| Backend | Có. Gửi `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` (`202` + job), hỏi `GET /api/app/v1/planner/plan-jobs/{jobId}` mỗi 2 giây, mở lại lấy `jobId` từ `Trip.planning` |
| Export | [`rd-61-ai-dang-len-lich-trinh.png`](../exports/screens/rd-61-ai-dang-len-lich-trinh.png) · [`rd-61-ai-dang-len-lich-trinh@states.png`](../exports/screens/rd-61-ai-dang-len-lich-trinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=61`](../prototype/index.html?man=61) · mã `../prototype/man-61.js` |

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
Toàn màn là cảnh trời xanh, không có thanh điều hướng đáy:
- Nền: mặt trời, hai đám mây, hai lớp đồi có cây, con đường dưới cùng. Cảnh trôi ngang liền mạch.
- Khối chữ trên:
  - Dòng nhỏ "AI đang lên lịch trình".
  - Tên điểm đến rất lớn. Cỡ chữ nhỏ dần theo độ dài tên; nhiều nơi thì "A, B và N nơi".
  - Dòng phụ "{số ngày}, {số người}" khi có.
- Giữa: quả cầu có ảnh điểm đến (không có ảnh thì icon bản đồ). Năm icon chạy vòng quanh: máy ảnh, giường, dao nĩa, xe, ô.
- Dưới quả cầu: bốn câu La Cà kể lần lượt, mỗi câu có icon:
  - "Mình chọn nơi đáng ghé"
  - "Xếp giờ cho thong thả"
  - "Tính đường đi lại"
  - "Tìm quán ăn gần đó"
  - Đây không phải tiến độ, không ghi phần trăm.
- La Cà cầm bản đồ đi trên đường.
- Chân màn: dòng đậm "Thường mất dưới một phút", dòng thường "Bạn cứ dùng app, xong mình báo".
- Nút tròn mũi tên xuống "Thu nhỏ, AI vẫn làm tiếp".

Khi xong (cùng cảnh nền, chỉ thay phần trước):
- Dòng nhỏ đổi thành "Lịch trình đã sẵn sàng".
- Quả cầu thay bằng ba thẻ ảnh xoè ra, đánh số 1, 2, 3. Bấm vào thì mở RD-62.
- Câu "Mình có 3 phương án cho bạn!". La Cà vui mừng.
- Chân màn "Đang mở các phương án".

## Component
`GeneratingProgress`, `Mascot`, `IconButton`, `Snackbar`, `StateView`.

Chưa có trong MASTER: cảnh nền trời, đồi, đường trôi ngang; quả cầu ảnh có icon chạy vòng; ba thẻ xoè khi xong.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang lên lịch (`queued`, `running`) | Như Bố cục | Thu nhỏ |
| Thu nhỏ về Trang chủ | Trang chủ, snackbar "AI vẫn đang lên lịch trình, xong sẽ báo". Dòng chuyến ghi "AI đang lên lịch trình" | Bấm dòng để mở lại màn chờ |
| Xong khi đang xem (`succeeded`) | Ba thẻ xoè, "Lịch trình đã sẵn sàng", tự mở RD-62 | Bấm ba thẻ để mở ngay |
| Xong mà máy chủ không trả số phương án (`optionCount` trống) | Như trên, câu không có số; nút "Xem phương án" | Bấm "Xem phương án" |
| Xong khi ở màn khác | Snackbar "{tên chuyến}: đã có 3 phương án". Dòng chuyến ở Trang chủ đổi sang "Có 3 phương án, chọn một" | Bấm dòng chuyến |
| Bấm lên lịch khi đang có lượt khác | Mở màn chờ của lượt đang chạy, snackbar "Chuyến này sắp xong. Bạn đợi một chút rồi lên chuyến tiếp nhé" | Đợi |
| Thất bại (`failed`) | Mockup không vẽ. Tiêu đề "Chưa lên được lịch trình", dưới là `failure.messageVi`, ví dụ "Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên." | Thử lại · Về Trang chủ (TASK-021 Q2; "Sửa thông tin chuyến" chờ TASK-026) |
| Thất bại khi ở màn khác | Snackbar "{tên chuyến}: Chưa lên được lịch trình". Dòng chuyến ở Trang chủ báo lỗi | Bấm dòng để mở màn chờ ở trạng thái lỗi |
| Bị huỷ do sửa chuyến (`cancelled`, `trip_changed`) | Mockup không vẽ. "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi." Lượt cũ bỏ, kết quả không hiện | Lên lịch lại từ RD-31 |
| Chuyến bị xoá khi đang chờ | Không báo xong, không mở RD-62 | Không có |
| Giới hạn số lần tạo (`429`) | Mockup không vẽ. Ngưỡng chờ quyết OQ-16 | Thử lại sau |
| Mất mạng | Theo MASTER §6. Lượt trên máy chủ vẫn chạy; có mạng lại thì hỏi tiếp bằng `jobId` cũ | Thử lại |
| Máy tắt hiệu ứng | Cảnh nền, quả cầu, La Cà đứng yên | Như trên |

Không có trạng thái rỗng.

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên điểm đến | `Trip.destinations[].name` theo `order` | Không có trường hợp thiếu |
| Số ngày, số người | `Trip.calendarDays`, `Trip.travelerCount` | `travelerCount = null` thì chỉ ghi số ngày |
| Ảnh quả cầu, ba thẻ | Ảnh điểm đến có sẵn trong ứng dụng, theo `Destination.code` | Icon bản đồ |
| Trạng thái lượt | `PlanJob.status` | Không có |
| Bốn câu La Cà kể | Chữ cố định, không theo `PlanJob.stage` | Không có |
| Số phương án khi xong | `PlanJob.optionCount` (1 đến 3) | Không có |
| Câu lỗi | `PlanJob.failure.messageVi`, `messageEn` null thì dùng `messageVi` | Câu chung MASTER §6 |

## Tiêu chí hiển thị
- Người dùng bấm "Lên lịch với AI" → thấy tên điểm đến lớn và bốn câu La Cà kể, không có số phần trăm.
- Người dùng bấm thu nhỏ → về Trang chủ, dùng app bình thường; dòng chuyến ghi "AI đang lên lịch trình".
- Người dùng ở RD-11 khi AI xong → thấy snackbar báo xong, không bị chuyển màn.
- Người dùng đóng app rồi mở lại chuyến đang chạy → thấy lại màn chờ của đúng lượt đó, không có lượt mới.
- Người dùng đứng ở màn chờ tới khi xong → thấy ba thẻ xoè rồi tự sang màn so sánh phương án.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-61 | Đang lên lịch |
| RD-61b | Thu nhỏ về Trang chủ |
| RD-61c | Vừa xong, tự mở màn chọn phương án |

## Ghi chú
- Mockup luôn ghi "3 phương án". Contract trả 1 đến 3 (`optionCount`); câu và số thẻ xoè phải theo số thật.
- Không có nút huỷ: DX-03 chốt không làm ở GĐ1 (18/12/2026), endpoint huỷ đã gỡ khỏi `itinerary-api.md` v0.10.
- Báo khi xong chỉ trong ứng dụng. GĐ1 không có thông báo đẩy (thông báo đẩy là FL-29, GĐ2).
- Mỗi lúc chỉ một lượt chạy cho mỗi chuyến (`409 PLANNER_JOB_ALREADY_RUNNING`). Mockup còn chặn chạy hai chuyến cùng lúc trên cả tài khoản; contract không có giới hạn này. Cần chốt.
- Phần mở từ Trợ lý AI và lên lịch từ câu kể lấy từ OnDetour (OFL-38), xem ghi chú ở RD-01.
