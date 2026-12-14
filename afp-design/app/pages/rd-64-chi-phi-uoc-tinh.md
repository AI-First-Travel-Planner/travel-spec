# RD-64 · Chi phí ước tính

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-13 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-20; FR-ATP-25; BRULE-ATP-02, 11, 14, 17, 37, 38, 46, 47 |
| Backend | Có. Lịch đã lưu: `Itinerary.costEstimate` trong `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`. Phương án đang xem: `PlanOption.costEstimate` trong `GET /api/app/v1/planner/plan-jobs/{jobId}/options`. Đặt ngân sách, số người: `PATCH /api/app/v1/trip/trips/{tripId}` (`budgetVnd`, `travelerCount`, kèm `version`) |
| Export | [`rd-64-chi-phi-uoc-tinh.png`](../exports/screens/rd-64-chi-phi-uoc-tinh.png) · [`rd-64-chi-phi-uoc-tinh@states.png`](../exports/screens/rd-64-chi-phi-uoc-tinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=64`](../prototype/index.html?man=64) · mã `../prototype/man-64.js` |

## Đi vào và đi ra
- Vào: mục "Chi phí ước tính" trong menu ba chấm của RD-63 (lịch đã lưu); nút "Chi phí ước tính" trên thanh trên RD-63 (phương án đang xem).
- Ra:
  - Quay lại: về RD-63.
  - "Nhờ AI tiết kiệm hơn" ở lịch đã lưu: mở RD-65 với mục tiêu "Rẻ hơn".
  - "Nhờ AI tiết kiệm hơn" ở phương án đang xem: mở tấm "Bạn muốn đổi gì?" của RD-63, chip "Tiết kiệm hơn" đã chọn sẵn.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại, "Chi phí ước tính".
- Khối tổng:
  - Dòng "{n} người, {d} ngày". Có khoản thiếu giá thì kèm nhãn "Ước tính chưa đủ".
  - Tổng tiền chữ lớn (vd "3.214.000 ₫").
  - Thanh ngang chia màu theo từng nhóm và dự phòng. Vượt ngân sách thì có vạch đánh dấu mức ngân sách.
- Dưới khối tổng, theo ngân sách:
  - Trong ngân sách: icon tích, "Trong ngân sách", "Còn {số tiền}", nút bút "Sửa ngân sách".
  - Vượt ngân sách: icon cảnh báo, "Vượt ngân sách {số tiền}", "Ngân sách {số tiền}", nút bút. Dưới là nút "Nhờ AI tiết kiệm hơn".
  - Chưa đặt: nút "Đặt ngân sách".
- Chưa có số người: dòng "Tạm tính 1 người", phụ "Nhập số người để tính đúng hơn", chạm để nhập.
- Sáu nhóm, mỗi nhóm một dòng mở ra đóng vào: Di chuyển, Lưu trú, Ăn uống, Vé tham quan, Gửi xe, Dự phòng.
  - Dòng nhóm: icon, tên, tổng của nhóm.
  - Nhóm không biết khoản nào thì tổng ghi "chưa gồm". Nhóm thiếu một phần thì có dòng phụ "{n} khoản chưa gồm".
  - Mở nhóm: từng khoản một dòng, kèm cách tính:
    - Lưu trú: "2 phòng × 2 đêm".
    - Ăn uống: "{n} người × 3 bữa × {giá}".
    - Vé: "{n} người × {giá}".
    - Gửi xe: "{n} lần".
    - Di chuyển: tên chặng "{nơi đi} – {nơi đến}" kèm phương tiện.
  - Khoản thiếu giá ghi "chưa gồm".
  - Di chuyển có thêm dòng "Chưa tính đường từ nhà tới điểm đến và về."
  - Dự phòng ghi "10% các khoản đã biết, làm tròn lên 1.000 ₫."
- Chân trang: "Chi phí ước tính, không phải giá đặt dịch vụ." và "Nguồn: {tên nguồn}, cập nhật {ngày}".

Tấm:
- "Ngân sách cả chuyến": ô tiền tự chấm nghìn, nút "Lưu ngân sách" khoá khi trống. Lưu xong snackbar "Đã lưu ngân sách".
- "Chuyến này mấy người?": dòng "Số người" có nút trừ, số, nút cộng (1 tới 20), nút "Xong".

## Component
`AppBar`, `CostSummary`, `PlanOverBudget`, `Banner`, `MoneyField`, `NumberStepper`, `BottomSheet`, `Snackbar`, `Button`, `IconButton`.
Chưa có trong MASTER: thanh ngang chia màu theo nhóm có vạch ngân sách; dòng nhóm mở ra đóng vào có từng khoản.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa đặt ngân sách (RD-64) | Tổng, nút "Đặt ngân sách" | Đặt ngân sách |
| Trong ngân sách, mở một nhóm (RD-64b) | "Trong ngân sách", "Còn {số tiền}", nhóm Lưu trú mở | Mở, đóng nhóm |
| Vượt ngân sách (RD-64c) | "Vượt ngân sách {số tiền}", vạch ngân sách trên thanh, nút "Nhờ AI tiết kiệm hơn" | Nhờ AI, sửa ngân sách |
| Thiếu số người và giá vé (RD-64d) | Nhãn "Ước tính chưa đủ", dòng "Tạm tính 1 người", nhóm Vé có "chưa gồm" | Nhập số người |
| Đặt ngân sách (RD-64e) | Tấm "Ngân sách cả chuyến" | Lưu ngân sách |
| Nhập số người (RD-64f) | Tấm "Chuyến này mấy người?" | Xong |
| Có chặng liên tỉnh chưa tính | "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng và cạnh dòng ngân sách; không vượt thì ghi "Phần đã tính nằm trong ngân sách" | Không có |
| Gửi xe không áp dụng | Ẩn nhóm Gửi xe | Không có |
| Sửa ở máy khác | Theo MASTER §5 | Tải lại |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tổng | `costEstimate.totalVnd` | Không thiếu (tổng các nhóm đã biết) |
| Nhãn "Ước tính chưa đủ" | `costEstimate.isIncomplete` | Ẩn |
| Số người | `costEstimate.travelerCountUsed`, `isTravelerCountAssumed` | `true`: dòng "Tạm tính 1 người" |
| Số ngày | `Trip.calendarDays` | Không thiếu |
| Ngân sách, vượt | `budgetVnd`, `isOverBudget`, `overBudgetVnd` | `budgetVnd` của chuyến trống: nút "Đặt ngân sách" |
| Liên tỉnh chưa tính | `costEstimate.excludesIntercityTransport` | Ẩn câu |
| Tổng từng nhóm | `categories[]`: `category`, `amountVnd`, `status` | `unknown`: "chưa gồm"; `not_applicable`: ẩn nhóm |
| Nhóm có khoản thiếu | `costEstimate.notIncluded[]` | Không ghi |
| Từng khoản trong nhóm, cách tính | Chưa có trong contract (`categories[]` chỉ có tổng nhóm) | Chỉ hiện tổng nhóm |
| Nguồn, ngày cập nhật | `categories[].sources[]`: `name`, `updatedAt` | Ẩn ngày |

## Tiêu chí hiển thị
- Người dùng chưa nhập số người → thấy "Tạm tính 1 người"; nhập 3 người thì tổng tính lại, lịch không đổi.
- Người dùng có vé tham quan thiếu giá → nhóm Vé ghi "chưa gồm" ở khoản đó, tổng không cộng số 0 giả, có nhãn "Ước tính chưa đủ".
- Người dùng đặt ngân sách thấp hơn tổng → thấy "Vượt ngân sách {số tiền}" và nút "Nhờ AI tiết kiệm hơn"; vẫn giữ lịch đang có.
- Người dùng mở nhóm Dự phòng → thấy cách tính 10%, làm tròn lên 1.000 ₫.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-64 | Chưa đặt ngân sách |
| RD-64b | Trong ngân sách, mở một nhóm |
| RD-64c | Vượt ngân sách |
| RD-64d | Thiếu số người và giá vé |
| RD-64e | Đặt ngân sách |
| RD-64f | Nhập số người |

## Ghi chú
- Mockup chưa vẽ câu "Chưa gồm chi phí di chuyển liên tỉnh" và "Phần đã tính nằm trong ngân sách" mà contract yêu cầu (`itinerary-api.md` §3.8). Cần thêm khi dựng.
- Nhãn trên mockup là "chưa gồm" theo từng nhóm; MASTER §7 có nhãn "Chưa gồm: {nhóm}". Cần chọn một bản.
- Mockup ghi tiền dạng "₫"; MASTER §8 ghi "đ". Rule 04 của app dùng "₫".
- "Nhờ AI tiết kiệm hơn" ở lịch đã lưu dẫn sang RD-65, thuộc FL-19 (GĐ2). Ở GĐ1 nút này cần dẫn sang lên lịch lại (FL-20) hoặc ẩn.
- Ngân sách là giới hạn mềm: vượt vẫn lưu, vẫn dùng lịch (FL-13).
