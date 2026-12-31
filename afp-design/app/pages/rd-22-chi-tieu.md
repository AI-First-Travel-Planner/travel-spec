# RD-22 · Chi tiêu

| | |
|---|---|
| Loại | Tab Chi tiêu trong trang chuyến đi, kèm các màn Thêm chi tiêu, Chia tiền, Ví và tấm trượt |
| Tính năng | FL-27, FL-28 · OnDetour: OFL-34, OFL-35 |
| Giai đoạn | FL-28: GĐ2 · FL-27: GĐ3 |
| Mã BRD | BR-ATP-90; FR-ATP-90, 91, 92; BRULE-ATP-30 · BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 |
| Backend | Có từ 31/12/2026: xem, ghi, sửa, xoá khoản chi và tổng hợp (`expense-api.md` v0.1); ngân sách chi tiêu là `spendingBudgetVnd` ở `GET`, `PATCH /api/app/v1/trip/trips/{tripId}` (`trip-api.md` v0.7), riêng với `budgetVnd` của RD-31. Chưa có: người trả, chia tiền, đánh dấu đã đưa, ảnh hoá đơn, Ví. Nơi trong lịch đọc từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` |
| Export | [`rd-22-chi-tieu.png`](../exports/screens/rd-22-chi-tieu.png) · [`rd-22-chi-tieu@states.png`](../exports/screens/rd-22-chi-tieu@states.png) |
| Bản chạy thử | [`prototype/index.html?man=22`](../prototype/index.html?man=22) · mã `../prototype/man-22.js` |

## Đi vào và đi ra

- Vào: tab "Chi tiêu" của chuyến đi (cạnh Lịch trình, Kỷ niệm, Ghi chú); nút "+" trên lịch trình mục "Chi tiêu" (RD-63); nút "Chi tiêu" ở Chi tiết hoạt động (RD-57), mở biểu mẫu đã điền sẵn nơi, ngày, nhóm. Ví: nút Ví ở Chuyến đi của tôi (RD-11), Trang cá nhân (RD-36), menu ba chấm của tab Chi tiêu.
- Ra: "Quét hoá đơn" mở RD-54. Bấm một chuyến trong Ví mở tab Chi tiêu của chuyến đó. Thêm người để chia tiền không mời người đó vào chuyến (mời ở RD-13).

## Bố cục

Tab Chi tiêu, dưới ảnh bìa và hàng tab của chuyến:
- Khối tổng: "Đã chi", nút ba chấm; số lớn "{đã chi} ₫" và "/ {ngân sách} ₫". Thanh tiến độ, dưới là "Còn {x} ₫". Từ 80% (chuyến chưa kết thúc): icon cảnh báo, "Sắp hết ngân sách, còn {x} ₫". Đúng 100%: "Đã dùng 100% ngân sách". Trên 100%: "Vượt ngân sách {x} ₫", màu cảnh báo. Chưa có ngân sách: nút "Đặt ngân sách".
- Có khoản chia với người khác: dòng "Bạn nhận lại {x} ₫", "Bạn còn nợ {x} ₫", "Bạn đã xong phần mình" hoặc "Không ai nợ ai", bấm mở Chia tiền; hai chip lọc "Tất cả", "Chưa xong".
- Nhóm theo ngày ("Trước chuyến đi", "{tên ngày}", thêm ", hôm nay") hoặc theo nhóm chi phí. Tiêu đề nhóm có tổng tiền bên phải.
- Mỗi khoản: icon màu theo nhóm, mô tả (trống thì tên nhóm), dòng phụ, số tiền. Dòng phụ khi đi nhiều người: "{người} trả, chia {n}"; đi một mình: tên nơi hoặc tên nhóm.
- Nút nổi "+" mở Thêm chi tiêu.

Menu ba chấm: "Xem theo nhóm" hoặc "Xem theo ngày", "Sửa ngân sách" ("Đặt ngân sách"), "Chi tiêu các chuyến". Tấm ngân sách: "Ngân sách cả chuyến", ô tiền, nút "Lưu ngân sách".

Màn "Thêm chi tiêu" ("Sửa chi tiêu", có nút xoá ở góc phải):
- Khối kết quả quét hoá đơn khi vừa quét (xem RD-54).
- Ô "Số tiền" cỡ lớn, đuôi "₫", tự chèn dấu chấm.
- "Nhóm chi phí": sáu ô có icon và màu: "Ăn uống", "Di chuyển", "Lưu trú", "Vé", "Mua sắm", "Phát sinh".
- "Mô tả": ô "Chi cho việc gì?".
- Hai dòng: "Ngày chi" (vd "Trước chuyến đi" hoặc tên ngày), "Ở đâu" (chưa chọn thì "Chọn một nơi trong lịch trình").
- "Người trả" (khi có từ 2 người): chip từng người.
- "Chia với": chip từng người, chip "Thêm người". Từ 2 người thêm dòng cách chia: "Chia đều", "Theo phần" hoặc "Số tiền", phụ "Mỗi người {x} ₫" khi chia đều.
- "Hoá đơn": nút "Thêm ảnh"; có ảnh thì "Xem ảnh hoá đơn" và nút bỏ ảnh.
- Chân: dòng "Còn thiếu: {số tiền, nhóm chi phí, cách chia}"; nút "Quét hoá đơn" (chỉ khi thêm mới) và nút chính "Thêm chi tiêu" ("Lưu"), mờ khi còn thiếu.

Tấm "Ngày chi": "Trước chuyến đi" (phụ "Đặt cọc, mua vé trước") rồi từng ngày. Tấm "Ở đâu": các nơi trong lịch kèm ngày, giờ; "Không gắn nơi nào". Tấm "Thêm người": "Chỉ để chia tiền, người này chưa được mời vào chuyến đi.", ô "Tên", nút "Thêm".

Tấm "Cách chia", phụ là số tiền: ba chip "Chia đều", "Theo phần", "Số tiền". Mỗi người một dòng: Chia đều hiện số tiền; Theo phần có nút trừ, số phần (1 đến 9), nút cộng và số tiền; Số tiền có ô nhập. Dưới: "Còn {x} ₫ chưa chia", "Quá {x} ₫", "Đã chia đủ" hoặc "Nhập số tiền của khoản chi trước"; nút "Xong" mờ khi chưa đủ.

Màn "Chia tiền": mỗi cặp một dòng ảnh người đưa, mũi tên, ảnh người nhận, "{x} ₫", "{A} đưa {B}", nút "Đã đưa"; câu "Ứng dụng chỉ ghi lại, không chuyển tiền."; mục "Từng người": "Đã trả {x} ₫", "Phần chia {x} ₫"; mục "Đã đưa" với nút bỏ đánh dấu.

Màn "Ví": khối "Đã chi trong {n} chuyến", tổng, "Phần của bạn {x} ₫" (khi khác tổng). Mỗi chuyến một thẻ: ảnh bìa, tên, khoảng ngày, "{đã chi} / {ngân sách}", thanh tiến độ, "Phần của bạn {x} ₫". Nút "+" hỏi "Chi cho chuyến nào?" khi có từ 2 chuyến.

## Component

`Tabs`, `ExpenseRow`, `Banner`, `MoneyField`, `ChipGroup`, `ListRow`, `NumberStepper`, `Avatar`, `Members`, `BottomSheet`, `Dialog`, `Snackbar`, `Button`, `TextField`, `StateView`, `Mascot`, `TripCard`.
Chưa có trong MASTER: khối tổng có thanh tiến độ ngân sách, lưới sáu nhóm chi tiêu có icon màu, nút nổi "+", dòng "ai đưa ai" có hai ảnh và mũi tên, thẻ chuyến trong Ví có thanh tiến độ.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Rỗng, chưa có ngân sách | "Đã chi 0 ₫", nút "Đặt ngân sách"; "Chưa có chi tiêu nào", "Thêm khoản chi đầu tiên nhé." | "+", "Đặt ngân sách" |
| Rỗng, đã có ngân sách | "Đã chi 0 ₫", "/ {ngân sách} ₫", thanh trống, "Còn {ngân sách} ₫"; hai câu như trên | "+" |
| Dùng từ 80% | "Sắp hết ngân sách, còn {x} ₫". Lưu: "Đã lưu. Đã dùng {p}% ngân sách" | Không có |
| Vượt ngân sách | "Vượt ngân sách {x} ₫". Lưu: "Đã lưu. Vượt ngân sách {x} ₫" | Không chặn |
| Lọc "Chưa xong" hết khoản | "Không còn khoản nào chưa xong" | Chọn "Tất cả" |
| Thiếu ô bắt buộc | "Còn thiếu: số tiền, nhóm chi phí"; nút mờ | Điền ô |
| Bỏ dở | Hộp thoại "Bỏ thay đổi vừa nhập?" | "Ở lại", "Bỏ" |
| Trùng tên người | Snackbar "Đã có người tên này" | Sửa tên |
| Bỏ người cuối | Snackbar "Cần ít nhất một người" | Không có |
| Xoá khoản chi | Hộp thoại "Xoá khoản chi này?", "{mô tả}, {số tiền}. Xoá rồi không lấy lại được."; xoá xong snackbar "Đã xoá khoản chi", không có "Hoàn tác" (Sang chốt 31/12/2026: máy chủ xoá hẳn) | "Huỷ", "Xoá" |
| Lưu ngân sách | Snackbar "Đã lưu ngân sách" | Không có |
| Người sửa mở tab | Không có lối đặt ngân sách, vì chỉ Trưởng nhóm sửa được chuyến | "+", sửa, xoá khoản chi |
| Người xem mở tab | Không có nút "+", lối đặt ngân sách; bấm khoản chi không mở màn Sửa | Đổi cách xem |
| Đã đưa | Snackbar "Đã ghi: {A} đưa {B} {x} ₫"; đưa hết thì mọi khoản thành đã xong | "Hoàn tác" |
| Không ai nợ ai | "Không ai nợ ai" | Không có |
| Ví rỗng | "Chưa có chi tiêu", "Khoản chi của mọi chuyến đi sẽ gom ở đây." | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Lưu lỗi thì giữ dữ liệu đã nhập | Thử lại |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ngân sách | `ExpenseSummary.budget`, đặt qua `Trip.spendingBudgetVnd` | Nút "Đặt ngân sách", không hiện 0 |
| Khoản chi | `Expense` (`expense-api.md` §3.2) | Trạng thái rỗng |
| Người trả, cách chia, ảnh hoá đơn | Chưa có trong contract | Ẩn các phần này; dòng phụ như đi một mình |
| Thành viên để chia | Chưa có trong contract (xem RD-13) | Chỉ "Bạn" |
| Tên ngày | `Trip.startDate`, `calendarDays` | Không xảy ra |
| Nơi trong lịch | `Itinerary.days[].activities[]`, `place.name`, `startTime` | Ẩn dòng "Ở đâu" khi chưa có lịch trình |
| Tiền | VND số nguyên, hiện `1.250.000 ₫` | Không hiện 0 thay cho chưa nhập |

## Tiêu chí hiển thị

- Người dùng ghi khoản chi làm tổng đạt 80% ngân sách → khối tổng báo "Sắp hết ngân sách"; quá 100% → "Vượt ngân sách {x} ₫", vẫn lưu được.
- Người dùng chia theo số tiền mà tổng phần chưa bằng khoản chi → nút "Xong" mờ, dòng báo còn thiếu hoặc quá bao nhiêu.
- Hai người cùng chia → màn Chia tiền ghép người nợ nhiều nhất với người nhận nhiều nhất để ít lần đưa tiền nhất.
- Người dùng bấm "Đã đưa" → chỉ ghi lại, không chuyển tiền.
- Người dùng xem Ví → mỗi chuyến có chi tiêu hiện một thẻ, chuyến mới nhất đứng đầu.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-22 | Đang đi, hai người cùng chia |
| RD-22b | Chưa có chi tiêu, chưa đặt ngân sách |
| RD-22c | Đã dùng 80% ngân sách |
| RD-22d | Vượt ngân sách |
| RD-22e | Xem theo nhóm |
| RD-22f | Thêm chi tiêu, còn trống |
| RD-22g | Thêm chi tiêu, đã điền |
| RD-22h | Chia theo phần |
| RD-22i | Chia theo số tiền, chưa đủ |
| RD-22k | Chia tiền, ai đưa ai |
| RD-22l | Ví, chi tiêu các chuyến |

## Ghi chú

- Chi tiêu thực tế tách khỏi chi phí ước tính FL-13 (RD-64). Sáu nhóm chi tiêu ở đây khác sáu nhóm `CostCategory` của ước tính.
- Phần ngoài FL-28: ảnh hoá đơn, Ví gom các chuyến (OFL-34). Chia tiền thuộc FL-27 (GĐ3), dùng được cả với người chưa có tài khoản.
- Phần dư khi chia lẻ cộng cho người trả; người trả không nằm trong danh sách chia thì cộng cho người đầu.
- Đổi người chia khi đang chia theo số tiền thì về chia đều.
