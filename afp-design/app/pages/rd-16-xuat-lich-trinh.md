# RD-16 · Xuất lịch trình

| | |
|---|---|
| Loại | Tấm trượt chọn kiểu xuất, hai màn (Bảng lịch trình, Lịch trình xin visa) và màn xem tệp đã tạo |
| Tính năng | Không có FL · OnDetour: OFL-14 |
| Giai đoạn | Chưa xếp: không có FL |
| Mã BRD | Không có |
| Backend | Một phần. Nội dung bảng đọc từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` và `GET /api/app/v1/trip/trips/{tripId}`. Tạo PDF, ảnh, Word chạy trên máy. Gửi vào trò chuyện của chuyến: chưa có |
| Export | [`rd-16-xuat-lich-trinh.png`](../exports/screens/rd-16-xuat-lich-trinh.png) · [`rd-16-xuat-lich-trinh@states.png`](../exports/screens/rd-16-xuat-lich-trinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=16`](../prototype/index.html?man=16) · mã `../prototype/man-16.js` |

## Đi vào và đi ra

- Vào: Quản lý chuyến đi (RD-11), khối "Kể lại chuyến đi", dòng "Xuất lịch trình". Chỉ có khi chuyến đã có lịch trình.
- Ra: nút quay lại về Quản lý chuyến đi. "Trò chuyện của chuyến" gửi tệp vào RD-03. "Ứng dụng khác" mở bảng chia sẻ của điện thoại. Tệp lưu vào thư mục Tải xuống.

## Bố cục

Tấm "Xuất lịch trình", hai dòng lớn có icon và mũi tên:
- "Bảng lịch trình": "PDF như bảng tính: từng ngày, giờ, điểm dừng, chi phí. Để xem lại hoặc gửi cho bạn đồng hành."
- "Lịch trình xin visa": "Mẫu tiếng Anh nộp đại sứ quán, có thông tin hộ chiếu. Xuất PDF, Word hoặc ảnh."

Màn "Bảng lịch trình":
- Thanh trên: nút quay lại, tiêu đề.
- Công tắc "Gồm chi phí ước tính", dòng phụ "Tắt nếu chỉ cần ngày giờ và điểm dừng". Mặc định bật.
- Trang A4 thu nhỏ để xem trước, nền giấy luôn trắng kể cả khi máy để giao diện tối:
  - Đầu trang: "Lịch trình {tên chuyến}", dòng "{khoảng ngày} · {n} người".
  - Bảng ba cột "Giờ", "Điểm dừng", "Chi phí ước tính" (cột cuối mất khi tắt công tắc). Mỗi ngày một dòng tiêu đề "Ngày {n} · {dd/mm}".
  - Ô chi phí: số tiền cho cả nhóm, "Miễn phí" khi nguồn xác nhận 0 đ, chữ nghiêng "chưa gồm" khi chưa có giá.
  - Cuối trang khi bật chi phí: "Tổng ước tính {x} ₫"; có khoản thiếu giá thì nhãn "Ước tính chưa đủ" và câu "Khoản ghi "chưa gồm" chưa có giá nên chưa cộng vào tổng."; dòng "Đã cộng {x} ₫ dự phòng."
- Chân màn: nút "Gửi" (viền) và "Tải PDF" (chính).

Tấm "Gửi bảng lịch trình", câu phụ là tên tệp (vd `Lich-trinh-Da-Nang.pdf`):
- "Trò chuyện của chuyến", phụ "Gửi cho {n} người đi cùng".
- "Ứng dụng khác", phụ "Mở bảng chia sẻ của điện thoại".

Màn "Lịch trình xin visa":
- Câu mở đầu: "Bản lịch trình khổ A4 bằng tiếng Anh theo mẫu "Schedule of Stay", để in nộp đại sứ quán hoặc mang theo khi xuất nhập cảnh."
- Bốn ô: "Họ tên (như trong hộ chiếu)" (tự viết hoa), câu dưới "Nhập đúng tên in trên hộ chiếu. Có thể nhập cho người khác đi cùng chuyến."; "Quốc tịch (tiếng Anh)" gợi ý "Ví dụ: Korean"; "Số hộ chiếu"; "Điện thoại hoặc email liên hệ".
- Mục "Mục đích chuyến đi": ba chip "Du lịch", "Công tác", "Thăm thân". Mặc định Du lịch.
- Khối có icon khiên: "Thông tin hộ chiếu chỉ dùng để tạo tệp ngay trên máy này: không gửi lên máy chủ và không được lưu lại."
- Khối thông tin: "Đây là kế hoạch do bạn tự lập, không phải xác nhận đặt chỗ. Đại sứ quán có thể yêu cầu vé máy bay, đặt phòng và giấy tờ khác, hãy xem danh mục hồ sơ chính thức."
- Chân màn: nhãn "Tải xuống", ba nút "PDF" (chính), "Ảnh", "Word".

Màn xem tệp đã tạo: thanh trên có nút đóng, tên tệp `Schedule-of-Stay.pdf`, nút gửi. Trang tiếng Anh: "SCHEDULE OF STAY", "Viet Nam · {ngày đầu} – {ngày cuối}"; các dòng Full name, Nationality, Passport No., Purpose, Contact; bảng Date, City, Accommodation, Plan (đêm cuối ghi "—"); câu cuối "This is a self-made travel plan, not a booking confirmation."

## Component

`BottomSheet`, `ListRow`, `AppBar`, `Switch`, `TextField`, `ChipGroup`, `Banner`, `Button`, `Snackbar`, `CostSummary`.
Chưa có trong MASTER: trang A4 xem trước (bảng lịch trình, mẫu Schedule of Stay), hàng ba nút tải theo định dạng.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Tắt chi phí | Bảng còn hai cột, không có phần tổng | Bật lại |
| Thiếu giá | Ô ghi "chưa gồm", cuối trang có "Ước tính chưa đủ" | Không có |
| Đang tạo | Nút đổi thành "Đang tạo PDF…" (visa: "Đang tạo…"), các nút tải khoá | Chờ |
| Đã lưu | Snackbar "Đã lưu "{tên tệp}" vào Tải xuống." Mẫu visa mở màn xem tệp | Gửi tệp |
| Thiếu thông tin hộ chiếu | Lỗi dưới từng ô: "Nhập họ tên như trong hộ chiếu.", "Nhập quốc tịch bằng tiếng Anh.", "Nhập số hộ chiếu.", "Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số." Con trỏ về ô lỗi đầu tiên | Sửa ô, lỗi mất khi gõ |
| Đã gửi | Snackbar "Đã gửi bảng lịch trình vào trò chuyện của chuyến." hoặc "Đã mở bảng chia sẻ của điện thoại." | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 khi đọc lịch trình. Tạo tệp không cần mạng | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên chuyến, khoảng ngày | `Trip.destinations[].name`, `startDate`, `endDate` | Không xảy ra |
| Số người | `Trip.travelerCount` | `null`: ghi "1 người", chi phí theo "Tạm tính 1 người" (`isTravelerCountAssumed`) |
| Giờ, điểm dừng | `Itinerary.days[].activities[].startTime`, `place.name` | Không xảy ra |
| Chi phí từng dòng | `place.price.amountVnd` × `costEstimate.travelerCountUsed` (đơn vị `per_person`) | `null`: "chưa gồm", không hiện 0 |
| Tổng, dự phòng | `costEstimate.totalVnd`, nhóm `contingency` | `isIncomplete`: thêm "Ước tính chưa đủ" |
| Chi phí liên tỉnh | `costEstimate.excludesIntercityTransport` | Thêm "Chưa gồm chi phí di chuyển liên tỉnh" (MASTER §7). Mockup chưa vẽ |
| Nơi ở từng đêm (visa) | `lodgingOptions[].choices[]` có `isUsedForCost = true` | Ghi "—" |
| Thông tin hộ chiếu, mục đích | Chỉ trên máy, không gửi máy chủ | Bắt buộc trừ ô liên hệ |
| Người đi cùng (để gửi) | Chưa có trong contract | Ghi "Gửi cho những người đi cùng" |

## Tiêu chí hiển thị

- Người dùng mở Bảng lịch trình của chuyến có nơi chưa có giá → ô đó ghi "chưa gồm", cuối trang có "Ước tính chưa đủ", tổng không cộng khoản đó.
- Người dùng tắt "Gồm chi phí ước tính" → bản xem trước và tệp PDF không còn cột chi phí và phần tổng.
- Người dùng bấm "PDF" khi số hộ chiếu chỉ có 3 ký tự → không tạo tệp, ô số hộ chiếu báo "Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số."
- Người dùng rời màn Lịch trình xin visa → họ tên, quốc tịch, số hộ chiếu, liên hệ bị xoá khỏi máy.
- Người dùng mở màn này khi máy để giao diện tối → trang xem trước vẫn nền trắng.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-16 | Chọn kiểu xuất |
| RD-16b | Bảng lịch trình |
| RD-16c | Gửi bảng lịch trình |
| RD-16d | Lịch trình xin visa |
| RD-16e | Thiếu thông tin hộ chiếu |
| RD-16f | Tệp xin visa đã tạo |

## Ghi chú

- Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng.
- Thông tin hộ chiếu là dữ liệu cá nhân: chỉ ở trên máy, không log, không gửi Backend. Cần soát với Data safety và Luật 91/2025 khi viết CR.
- Chọn thư viện tạo PDF, ảnh, Word trên máy là thêm dependency (hard rule #5), chưa có trong `02-tech-stack.md`.
- Gửi vào trò chuyện của chuyến phụ thuộc RD-03 (FL-27, GĐ3).
