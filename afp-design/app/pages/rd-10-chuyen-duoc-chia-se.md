# RD-10 · Chuyến được chia sẻ

| | |
|---|---|
| Loại | Màn (thêm màn Nhờ AI chỉnh) |
| Tính năng | FL-25, FL-26 · OnDetour: OFL-24, OFL-25, OFL-26, OFL-28 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 · BR-ATP-70; FR-ATP-70, 71; BRULE-ATP-70 |
| Backend | Chưa có. Contract chưa có chuyến chia sẻ, chép lịch, lượt dùng, lượt xem. Nhờ AI chỉnh: `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` có, nhưng chưa nhận lịch gốc làm đầu vào |
| Export | [`rd-10-chuyen-duoc-chia-se.png`](../exports/screens/rd-10-chuyen-duoc-chia-se.png) · [`rd-10-chuyen-duoc-chia-se@states.png`](../exports/screens/rd-10-chuyen-duoc-chia-se@states.png) |
| Bản chạy thử | [`prototype/index.html?man=10`](../prototype/index.html?man=10) · mã `../prototype/man-10.js` |

## Đi vào và đi ra
- Vào: chuyến chia sẻ ở RD-60, RD-04, RD-02, RD-06, RD-08, RD-36; lịch của mọi người ở RD-01; dòng "Từ lịch của {tên}" ở RD-62; nút "Mở app" trên trang chờ của link chia sẻ ⟨Δ 30/12 TASK-195, Sang chốt⟩; dán link chia sẻ ở RD-13k ⟨Δ 01/01 TASK-235, Sang chốt⟩.
- Ra:
  - "Video" → RD-15. "Bản đồ" → RD-56 với lịch đang xem. Chưa có tuyến giữa các nơi, chờ Backend ⟨Δ 31/12 TASK-221, Sang chốt⟩.
  - Tên nơi trong ngày → RD-06. Người đăng → RD-08.
  - "Chép nguyên lịch" → chuyến mới của mình (RD-63).
  - "Lên lịch với AI" ở Nhờ AI chỉnh → RD-61, xong thì RD-62.
  - Bài của mình: "Mở lịch trình" → RD-63; "Chia sẻ" và ba chấm → RD-14.

## Bố cục
Từ trên xuống:
- Thanh trên: quay lại; tên chuyến (hiện khi cuộn qua ảnh); "Chia sẻ"; ba chấm "Tuỳ chọn".
- Ảnh vuốt ngang, có chấm.
- Tên chuyến lớn. Dòng ngày đi "dd/mm – dd/mm/yyyy" và "Đã chi {tiền}", chỉ khi người đăng cho xem.
- Ba số: "Ngày", "Điểm dừng", "Người" (ẩn "Người" khi không có).
- Người đăng: ảnh, tên, lúc đăng; nút "Theo dõi" hoặc "Đang theo dõi".
- Hàng nút: Thích, Bình luận, Lưu (không có ở bài của mình); bên phải "{n} lượt dùng" và "{n} lượt xem".
- Lời kể; bài tiếng nước ngoài có "Dịch sang tiếng Việt" hoặc "Xem bản gốc".
- Ba nút: "Video", "Bản đồ", nút chính "Dùng lịch này" (bài của mình: "Mở lịch trình").
- Đếm điểm dừng theo loại, loại nhiều nhất trước: "{n} Ăn uống", "{n} Điểm đến"…
- Hai kiểu xem: "Câu chuyện" và "Lịch trình gọn".
- Mỗi ngày một khối: "Ngày {n}"; thứ và ngày nếu người đăng cho xem ngày đi; "{n} điểm dừng, {giờ đầu} – {giờ cuối}" (không có thì "Chưa có hoạt động"); số ngày lớn "NGÀY 01" ở bên phải.
  - Câu chuyện: các nơi so le hai bên, nối bằng đường chấm, mỗi nơi có ảnh (thiếu ảnh thì icon loại), tên, giờ.
  - Lịch trình gọn: bảng giờ, tên, icon loại.
  - Cuối mỗi ngày trừ ngày cuối: "Nghỉ đêm: {chỗ ở}".
- "Bình luận" và ô viết dính đáy, như RD-09.

Màn Nhờ AI chỉnh:
- Thanh trên: nút x "Đóng", "Nhờ AI chỉnh".
- Thẻ lịch gốc: ảnh, tên, "Lịch của {tên}".
- "Mấy ngày?": nút trừ, "{n} ngày", nút cộng; từ 1 đến 14. Mở ra đã điền theo lịch gốc.
- "Đi với ai?": chip Một mình, 2 người, Nhóm bạn, Cả nhà.
- "Ngân sách cả chuyến": ô tiền, chữ mờ "Không bắt buộc", đơn vị ₫.
- "Bạn muốn đổi gì?": chip Thong thả hơn, Tiết kiệm hơn, Thêm món ngon, Ít di chuyển; ô chữ "Hoặc kể thêm cho AI" (300 ký tự).
- Chân màn: nút chính "Lên lịch với AI".

## Component
`AppBar`, `IconButton`, `Avatar`, `Button`, `Tabs`, `ActivityRow`, `ChipGroup`, `MoneyField`, `NumberStepper`, `BottomSheet`, `Snackbar`, `PlanCard`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng thời gian kiểu câu chuyện, khối ngày có số lớn, đếm điểm dừng theo loại, bộ đếm số ngày (`NumberStepper` hiện chỉ cho số người 1 đến 20).

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chuyến của người khác (RD-10) | Như bố cục, kiểu Câu chuyện | Thích, lưu, theo dõi, bình luận |
| Câu chuyện (RD-10b), gọn (RD-10c) | Đổi cách vẽ từng ngày | Chạm nơi → RD-06 |
| Bình luận (RD-10d) | Cuộn tới phần bình luận, con trỏ ở ô viết | Như RD-09 |
| Bản đồ (RD-10e) | RD-56 vẽ lịch đang xem; quay lại thì trả về chuyến đang mở trước đó | Quay lại |
| Video ⟨Δ 31/12 TASK-221, Sang chốt⟩ | RD-15 chiếu lịch đang xem, không có "Xuất video"; bài của mình cũng vậy | Quay lại |
| Tuỳ chọn | Menu "Ẩn chuyến này", "Ẩn bài của {tên}", "Báo cáo". Ẩn thì về màn trước, snackbar "Đã ẩn chuyến này" hoặc "Đã ẩn mọi bài của {tên}" | Hoàn tác |
| Dùng lịch này (RD-10f) | Tấm "Dùng lịch này", dòng phụ tên chuyến: "Chép nguyên lịch" ("Thành chuyến của bạn, sửa thoải mái"); "Nhờ AI chỉnh" ("Theo số ngày, số người và ngân sách"). Đã chép thì dòng đầu là "Mở chuyến đã chép" ("Bạn đã chép lịch này") | Chọn một dòng |
| Đã chép (RD-10g) | Mở chuyến mới của mình, snackbar "Đã chép vào Chuyến đi của tôi" | Hoàn tác |
| Nhờ AI chỉnh (RD-10h) | Màn Nhờ AI chỉnh | "Lên lịch với AI" |
| AI đang bận | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" | Chờ |
| AI chỉnh xong (RD-10i) | RD-62 với ba phương án "Gần với bản gốc", "Thong thả", "Tiết kiệm", mỗi phương án có "Từ lịch của {tên}". Điều không đáp ứng được ghi kèm icon cảnh báo, vd "Bỏ {n} điểm dừng vì chỉ đi {n} ngày", "Vượt ngân sách của bạn {tiền}" | Chọn phương án |
| Bài của bạn (RD-10k) | Không có nút Lưu, không có Theo dõi; nút chính "Mở lịch trình". Chỉ hiện phần mình đã cho xem ở RD-14. "Chia sẻ" mở tấm Chia sẻ chuyến đi; ba chấm có "Sửa bài đăng", "Ai xem được", không có Ẩn, Báo cáo. Bài đổi, hoặc vừa đóng lịch trình, tấm Chia sẻ, màn sửa bài thì đọc lại ⟨Δ 01/01/2027 TASK-236⟩ | Mở lịch, sửa bài ở RD-14 |
| Bài của bạn, đang tìm chuyến ⟨Δ 01/01/2027 TASK-236⟩ | "Mở lịch trình": đang tải, lỗi, mất mạng theo MASTER §6 trong khung màn "Lịch trình". Không còn chuyến: đóng khung, "Không tìm thấy chuyến đi." Chia sẻ và ba chấm: như RD-14 | Thử lại, quay lại |
| Mở từ link ⟨Δ 30/12 TASK-195⟩ | Đang tải như RD-10, rồi hiện chuyến. Chưa đăng nhập thì đăng nhập xong mới mở. Link không còn dùng được: "Link cũ không mở được nữa", "Chuyến này đã đổi link hoặc không còn chia sẻ. Bạn xin người gửi link mới nhé." | "Đóng" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh đại diện người đăng | `avatar` theo `community-api.md` v0.2 §3.2 ⟨Δ 30/12 TASK-170⟩ | Chữ tắt của tên |
| Tên chuyến, ảnh, người đăng, lời kể | Chưa có trong contract | Không có lời kể thì ẩn khối |
| Ngày đi, đã chi | Chưa có trong contract; chỉ có khi người đăng cho xem | Ẩn dòng |
| Số người | Chưa có trong contract (`Trip.travelerCount` chỉ là chuyến của mình) | Ẩn ô "Người" |
| Các ngày, giờ, nơi, chỗ ở | Chưa có trong contract cho chuyến người khác; dạng giống `Day`, `Activity` ở `itinerary-api.md` | Ngày không có nơi: "Chưa có hoạt động" |
| Ảnh từng nơi | Chưa có trong contract | Icon theo loại nơi |
| Lượt dùng, lượt xem, thích | Chưa có trong contract | Hiện 0 khi máy chủ trả 0 |
| Phương án AI chỉnh | `PlanOption` qua `GET /api/app/v1/planner/plan-jobs/{jobId}/options` | Điều không đáp ứng được: chưa có field, xem Ghi chú |

## Tiêu chí hiển thị
- Người dùng đổi sang "Lịch trình gọn" → mỗi ngày thành bảng giờ và tên, số ngày và nơi không đổi.
- Người đăng không cho xem chi phí → không có dòng "Đã chi".
- Người dùng chép lịch đã chép trước đó → mở bản đã chép, không tạo bản trùng.
- Người dùng nhờ AI chỉnh từ 3 xuống 2 ngày → phương án ghi rõ đã bỏ mấy điểm dừng; AI không tự lưu, người dùng chọn ở RD-62.
- Người dùng xem bài của mình → thấy đúng những gì người khác thấy.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-10 | Chuyến của người khác |
| RD-10b | Kiểu câu chuyện |
| RD-10c | Lịch trình gọn |
| RD-10d | Bình luận |
| RD-10e | Bản đồ |
| RD-10f | Dùng lịch này |
| RD-10g | Đã chép thành chuyến của bạn |
| RD-10h | Nhờ AI chỉnh |
| RD-10i | AI chỉnh xong, có điều không đáp ứng được |
| RD-10k | Bài của bạn, như người khác thấy |

## Ghi chú
- Phần trong FL: xem, lưu, tương tác, báo cáo (FL-25); điều chỉnh lịch cộng đồng theo người dùng (FL-26). Phần ngoài FL, lấy từ OnDetour: chép nguyên lịch (OFL-24, OFL-25), lượt dùng, lượt xem, dịch, ẩn người (OFL-26, OFL-28), video.
- Ba phương án có tên ("Gần với bản gốc", "Thong thả", "Tiết kiệm"); `PlanCard` ở MASTER ghi "Không có tên mức, không có lý do". Cần chốt cho riêng luồng này.
- Danh sách điều không đáp ứng được cần field mới trong `PlanOption`; không tự thêm, đưa vào ESCALATION khi viết task.
- Nút "Lên lịch với AI" dùng icon lấp lánh, trái MASTER §1 nguyên tắc 2. Ngưỡng tương đồng lịch cộng đồng còn mở ở Q-30.
