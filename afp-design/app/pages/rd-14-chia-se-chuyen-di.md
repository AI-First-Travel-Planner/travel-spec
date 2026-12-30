# RD-14 · Chia sẻ chuyến đi

| | |
|---|---|
| Loại | Tấm trượt (Chia sẻ chuyến đi, Người xem thấy gì?), kèm màn Đăng lên Khám phá |
| Tính năng | FL-25 · OnDetour: OFL-32 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Chưa có. Mức xem, link chia sẻ, bài đăng chưa có endpoint. Phần tóm tắt chuyến đọc từ `GET /api/app/v1/trip/trips/{tripId}` và `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` |
| Export | [`rd-14-chia-se-chuyen-di.png`](../exports/screens/rd-14-chia-se-chuyen-di.png) · [`rd-14-chia-se-chuyen-di@states.png`](../exports/screens/rd-14-chia-se-chuyen-di@states.png) |
| Bản chạy thử | [`prototype/index.html?man=14`](../prototype/index.html?man=14) · mã `../prototype/man-14.js` |

## Đi vào và đi ra

- Vào: Quản lý chuyến đi, dòng "Chia sẻ chuyến đi" (RD-11); menu ba chấm của lịch trình (RD-63); menu ba chấm trên bài của mình ở Khám phá (RD-60), mục "Ai xem được" hoặc "Sửa bài đăng".
- Ra: "Xem bài đăng" mở thẳng bài đó ở Chuyến được chia sẻ (RD-10), quay lại là về tấm ⟨Δ 30/12 TASK-179, Sang chốt; bản trước: tab thứ hai của Khám phá⟩. "Gửi link" mở bảng chia sẻ của điện thoại. Đăng xong quay về chỗ đã mở.

## Bố cục

Tấm "Chia sẻ chuyến đi", câu phụ "Ai xem được chuyến đi này?":
- Ba nút chọn một, có icon: "Riêng tư", "Chỉ link", "Công khai". Chuyến mới luôn là Riêng tư.
- Dưới là câu giải thích theo mức: "Chỉ thành viên chuyến đi xem được.", "Ai có link đều xem được.", "Hiện ở Khám phá, mọi người xem và lưu được."
- Mức Chỉ link hoặc Công khai thêm: dòng "Người xem thấy gì", dòng phụ liệt kê phần đang hiện (vd "Lịch trình, ngày đi, chi phí"); mức Công khai thêm dòng "Xem bài đăng", phụ "Trong Khám phá", và dòng "Sửa bài đăng" mở màn Sửa bài đăng ⟨Δ 30/12 TASK-179, Sang chốt⟩.
- Hai nút ngang: "Chép link" (viền), "Gửi link" (chính). Dưới cùng nút chữ "Đổi link khác".

Tấm "Người xem thấy gì?", câu phụ "Lịch trình luôn hiện":
- Công tắc "Ngày đi": dòng phụ là khoảng ngày nếu chuyến đã qua, còn lại "Nên tắt tới khi bạn đi về".
- Công tắc "Chi phí": dòng phụ "Đã chi {x} ₫" nếu đã ghi chi tiêu, không thì "Ước tính {x} ₫".
- Công tắc "Ảnh kỷ niệm", chỉ khi chuyến có ảnh: dòng phụ "{n} ảnh".
- Câu cố định "Ghi chú, tên thành viên và từng khoản chi không bao giờ hiện."
- Nút "Xong" quay về tấm Chia sẻ chuyến đi.

Màn "Đăng lên Khám phá" (sửa bài thì tiêu đề "Sửa bài đăng"), mở khi chọn Công khai:
- Thanh trên: nút đóng, tiêu đề.
- Khung ảnh trượt ngang, tối đa 5 ảnh: ảnh bìa, ảnh kỷ niệm (nếu bật), ảnh các nơi trong lịch. Có chấm chỉ vị trí khi nhiều hơn 1 ảnh. Đè trên ảnh: tên chuyến và dòng "{n} ngày · {m} điểm dừng · {p} người", thêm khoảng ngày và chi phí nếu bật.
- Ô "Kể một câu về chuyến đi", tối đa 300 ký tự.
- Mục "Người xem thấy gì?" với cùng ba công tắc như tấm trên.
- Chân màn: nút "Đăng" (sửa bài thì "Lưu").

## Component

`BottomSheet`, `Switch`, `ListRow`, `Button`, `TextField`, `AppBar`, `Snackbar`, `PostCard`.
Chưa có trong MASTER: nhóm ba nút chọn một có icon (mức xem), khung ảnh trượt ngang có chấm vị trí và chữ đè.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Riêng tư | Chỉ có ba nút mức xem và câu giải thích | Chọn mức khác |
| Chỉ link | Thêm "Người xem thấy gì", nút chép, gửi, đổi link. Bật: snackbar "Đã bật link" | "Hoàn tác" |
| Công khai | Chọn thì mở màn Đăng lên Khám phá. Đăng xong: "Đã đăng lên Khám phá"; tấm có thêm "Xem bài đăng", "Sửa bài đăng" ⟨Δ 30/12 TASK-179⟩ | "Hoàn tác" |
| Chưa có lịch trình | "Chỉ link" và "Công khai" khoá; câu "Chọn xong lịch trình rồi mới chia sẻ được." | Không có |
| Về Riêng tư | Snackbar "Link đã gửi không mở được nữa". Bật lại là link mới | "Hoàn tác" |
| Từ Công khai về Chỉ link | Snackbar "Đã gỡ khỏi Khám phá" | "Hoàn tác" |
| Đổi link | Snackbar "Link cũ không mở được nữa" | "Hoàn tác" |
| Chép link | Snackbar "Đã chép link" | Không có |
| Sửa bài | Màn "Sửa bài đăng", nút "Lưu". Xong: "Đã lưu bài đăng" | "Hoàn tác" |
| Đang lưu, lỗi, mất mạng | Theo MASTER §6. Lỗi thì giữ mức xem cũ và chữ đã gõ | Thử lại |
| Mở từ bài của mình ở Khám phá, đang tìm chuyến ⟨Δ 30/12 TASK-179⟩ | Đang tải, lỗi, mất mạng theo MASTER §6 trong khung tấm hoặc màn Sửa bài đăng. Không còn chuyến: đóng khung, "Không tìm thấy chuyến đi." | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Mức xem, link, bài đăng | Chưa có trong contract | Coi là Riêng tư |
| Tên chuyến | `Trip.destinations[].name` | Không xảy ra |
| Số ngày, số điểm dừng | `Itinerary.days.length`, tổng `activities` | Chưa có lịch trình: không chia sẻ được |
| Số người | `Trip.travelerCount` | `null`: bỏ phần "· {p} người" |
| Khoảng ngày | `Trip.startDate`, `endDate` | Không xảy ra |
| Chi phí ước tính | `Itinerary.costEstimate.totalVnd`; kèm "Ước tính chưa đủ" khi `isIncomplete` | Không hiện 0 |
| Đã chi | Từ RD-22, chưa có trong contract | Dùng số ước tính |
| Ảnh bìa, ảnh kỷ niệm | Chưa có trong contract | Ảnh điểm đến có sẵn trong app |
| Ảnh các nơi | Chưa có trong contract (`Place` chưa có ảnh) | Bỏ khỏi khung ảnh |

## Tiêu chí hiển thị

- Người dùng mở chia sẻ của chuyến mới → mức đang chọn là "Riêng tư".
- Người dùng bật link lần đầu → ba công tắc Ngày đi, Chi phí, Ảnh kỷ niệm đều tắt; người xem chỉ thấy lịch trình. Chuyến chưa đi thì "Ngày đi" có dòng phụ "Nên tắt tới khi bạn đi về".
- Người dùng chuyển về Riêng tư rồi bật lại link → link cũ không mở được, link mới được tạo.
- Người xem qua link hoặc Khám phá → không bao giờ thấy ghi chú, tên thành viên, từng khoản chi.
- Người dùng chọn Công khai rồi đóng màn Đăng mà không bấm "Đăng" → mức xem giữ như cũ.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-14 | Riêng tư |
| RD-14b | Chỉ link |
| RD-14c | Người xem thấy gì |
| RD-14d | Đăng lên Khám phá |
| RD-14e | Công khai |
| RD-14f | Bài của bạn trong Khám phá |
| RD-14g | Chưa có lịch trình |

## Ghi chú

- FL-25 nói "đăng chuyến đi". Mức "Chỉ link" và bảng chọn phần người xem thấy lấy từ OnDetour (OFL-32), ngoài mô tả FL-25.
- Bài của mình trong Khám phá dựng thẳng từ chuyến đi nên luôn khớp lịch trình và mức xem hiện tại.
- Quyền riêng tư: ngày đi mặc định tắt vì cho người lạ biết người dùng đang ở đâu. Cần soát cùng Q-19 (Luật 91/2025) khi viết PRD GĐ3.
- Tiêu chí vi phạm nội dung còn chờ Q-08.
