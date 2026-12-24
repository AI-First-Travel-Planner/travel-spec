# RD-64 · Chi phí ước tính

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-13 (F-33) · TASK-095 lịch đã lưu, TASK-097 phương án đang xem |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-20; FR-ATP-25; BRULE-ATP-02, 11, 14, 17, 37, 38, 46, 47 |
| Backend | Có. Lịch đã lưu: `Itinerary.costEstimate` trong `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`. Phương án đang xem: `PlanOption.costEstimate` trong `GET /api/app/v1/planner/plan-jobs/{jobId}/options`. Sửa ngân sách, số người ở RD-31 |
| Export | [`rd-64-chi-phi-uoc-tinh.png`](../exports/screens/rd-64-chi-phi-uoc-tinh.png) · [`rd-64-chi-phi-uoc-tinh@states.png`](../exports/screens/rd-64-chi-phi-uoc-tinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=64`](../prototype/index.html?man=64) · mã `../prototype/man-64.js` |

## Đi vào và đi ra
- Vào: mục "Chi phí ước tính" trong menu ba chấm của RD-63 (lịch đã lưu); nút "Chi phí ước tính" trên thanh trên RD-63 (phương án đang xem).
- Ra:
  - Quay lại: về RD-63.
  - Lịch đã lưu: nút bút "Sửa ngân sách" và dòng "Tạm tính 1 người" mở RD-31. Quay lại thì đọc lại chi phí; lịch không đổi.
  - Phương án đang xem: chỉ xem, không có lối sửa.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại, "Chi phí ước tính".
- Khối tổng:
  - Dòng "{n} người, {d} ngày". Có khoản thiếu giá thì kèm nhãn "Ước tính chưa đủ".
  - Tổng tiền chữ lớn (vd "3.214.000 đ").
  - Thanh ngang chia màu theo các nhóm có số tiền lớn hơn 0. Trong ngân sách thì cả thanh ứng với ngân sách, phần còn lại để trống. Vượt thì cả thanh ứng với tổng, có vạch ở mức ngân sách.
- Dưới thanh, theo ngân sách:
  - Trong ngân sách: icon tích, "Trong ngân sách", "Còn {số tiền}".
  - Vượt ngân sách: icon cảnh báo, "Vượt ngân sách {số tiền}", "Ngân sách {số tiền}".
  - Lịch đã lưu có nút bút "Sửa ngân sách" ở bên phải. Phương án đang xem không có nút này.
- Chưa có số người: dòng "Tạm tính 1 người". Lịch đã lưu có dòng phụ "Nhập số người để tính đúng hơn", chạm để mở RD-31. Phương án đang xem chỉ có nhãn, không chạm được.
- Sáu nhóm theo thứ tự cố định: Di chuyển, Lưu trú, Ăn uống, Vé tham quan, Gửi xe, Dự phòng.
  - Dòng nhóm: icon, tên, tổng của nhóm.
  - Không biết khoản nào: tổng ghi "chưa gồm". Thiếu một phần: số tiền đã biết, dòng phụ "Có khoản chưa gồm".
  - Chạm để mở, mỗi lúc mở tối đa một nhóm. Nhóm không có cách tính và nguồn thì không có mũi tên, không mở được.
  - Mở nhóm thì hiện các dòng áp dụng được:
    - Lưu trú, Ăn uống: "Tính theo lựa chọn dùng để tính chi phí".
    - Di chuyển: "Chưa tính đường từ nhà tới điểm đến và về."
    - Dự phòng: "10% các khoản đã biết, làm tròn lên 1.000 đ."
    - Mỗi nguồn một dòng: "Nguồn: {tên}, cập nhật {dd/MM/yyyy}". Không có ngày thì chỉ ghi tên.
- Chân trang: "Chi phí ước tính, không phải giá đặt dịch vụ."

## Component
`AppBar`, `CostSummary`, `Banner`, `Button`, `IconButton`, `StateView`.
Chưa có trong MASTER: thanh ngang chia màu theo nhóm có vạch ngân sách; dòng nhóm mở ra đóng vào.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Trong ngân sách (RD-64) | "Trong ngân sách", "Còn {số tiền}" | Sửa ngân sách, mở nhóm |
| Mở một nhóm (RD-64b) | Nhóm Lưu trú mở, có cách tính và nguồn | Mở, đóng nhóm |
| Vượt ngân sách (RD-64c) | "Vượt ngân sách {số tiền}", vạch ngân sách trên thanh | Sửa ngân sách |
| Tạm tính 1 người, thiếu giá (RD-64d) | Nhãn "Ước tính chưa đủ", dòng "Tạm tính 1 người", nhóm thiếu một phần ghi "Có khoản chưa gồm" | Mở RD-31 |
| Phương án đang xem (RD-64g) | Như trên, không có nút bút; "Tạm tính 1 người" chỉ là nhãn | Mở, đóng nhóm |
| Có chặng liên tỉnh chưa tính (RD-64h) | "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng và cạnh dòng ngân sách; không vượt thì ghi "Phần đã tính nằm trong ngân sách" | Sửa ngân sách |
| Đọc lại sau RD-31 | Số cũ kèm thanh tiến trình | Không có |
| Đọc lại bị lỗi, mất mạng (RD-64i) | Giữ số cũ, banner "Chi phí có thể đã cũ." | Thử lại |
| Gửi xe không áp dụng | Ẩn nhóm Gửi xe | Không có |
| Lịch chưa có chi phí | "Chi phí ước tính: chưa xác định" | Thử lại |
| Chuyến hoặc lịch không còn | Bỏ số cũ, chỉ hiện câu báo không còn chuyến hoặc chưa có lịch | Quay lại |
| Đang tải, lỗi, mất mạng khi chưa có số | Theo MASTER §6 | Thử lại |

Phương án đang xem đọc số đã có từ RD-62, nên không có trạng thái đang tải, đọc lại và lỗi.

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tổng | `costEstimate.totalVnd` | Không thiếu (tổng các nhóm đã biết) |
| Nhãn "Ước tính chưa đủ" | `costEstimate.isIncomplete` | Ẩn |
| Số người | `costEstimate.travelerCountUsed`, `isTravelerCountAssumed` | `true`: dòng "Tạm tính 1 người" |
| Số ngày | Số ngày của lịch (`days[]`) | Không thiếu |
| Ngân sách, vượt, còn lại | `costEstimate.budgetVnd`, `isOverBudget`, `overBudgetVnd`; còn lại = `budgetVnd − totalVnd` | Không thiếu |
| Liên tỉnh chưa tính | `costEstimate.excludesIntercityTransport` | Ẩn câu |
| Tổng từng nhóm | `categories[]`: `category`, `amountVnd`, `status` | `unknown`: "chưa gồm"; `not_applicable`: ẩn nhóm |
| Nhóm có khoản thiếu | `categories[].status` = `partial` | Không ghi |
| "Tính theo lựa chọn dùng để tính chi phí" | `categories[].basedOnTopChoice` | Ẩn dòng |
| Từng khoản trong nhóm, số khoản thiếu | Chưa có trong contract (`categories[]` chỉ có tổng nhóm) | Không hiện |
| Nguồn, ngày cập nhật | `categories[].sources[]`: `name`, `updatedAt` | Ẩn ngày |

## Tiêu chí hiển thị
- Người dùng chưa nhập số người → thấy "Tạm tính 1 người"; chạm vào, nhập 3 người ở RD-31 rồi quay lại thì tổng đổi theo máy chủ, lịch không đổi.
- Người dùng có vé tham quan thiếu giá → nhóm Vé ghi "Có khoản chưa gồm", hoặc "chưa gồm" khi không biết giá nào; không hiện "0 đ", có nhãn "Ước tính chưa đủ".
- Người dùng có ngân sách thấp hơn tổng → thấy "Vượt ngân sách {số tiền}"; vẫn giữ lịch đang có.
- Người dùng mở nhóm Dự phòng → thấy cách tính 10%, làm tròn lên 1.000 đ; nhóm đang mở trước đó đóng lại.
- Người dùng xem chi phí của phương án chưa chọn → tổng bằng số trên thẻ RD-62, không có nút sửa.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-64 | Trong ngân sách |
| RD-64b | Mở một nhóm |
| RD-64c | Vượt ngân sách |
| RD-64d | Tạm tính 1 người, thiếu giá |
| RD-64g | Phương án đang xem, chỉ xem |
| RD-64h | Chưa gồm di chuyển liên tỉnh |
| RD-64i | Đọc lại chi phí bị lỗi |

Đã rút: RD-64e "Đặt ngân sách", RD-64f "Nhập số người". Sửa hai giá trị này ở RD-31 (Sang chốt 24/12/2026). Không dùng lại hai mã này.

## Ghi chú
- "Nhờ AI tiết kiệm hơn" ẩn tới khi dựng RD-65 (Sang duyệt 25/12/2026).
- Chuyến luôn có ngân sách từ máy chủ, nên không có trạng thái "Đặt ngân sách".
- Contract chưa có từng khoản và số khoản thiếu của nhóm, nên chưa đạt "chạm một nhóm để xem từng khoản" (AC-LT-33.2). Cần ESCALATION cho Backend khi làm TASK-095.
- Nhãn theo nhóm là "chưa gồm", "Có khoản chưa gồm" (Sang duyệt 25/12/2026). Nhãn "Chưa gồm: {nhóm}" của MASTER §7 dùng ở thẻ RD-62.
- Mockup ghi tiền dạng "₫"; app ghi "đ" theo MASTER §8.
- Ngân sách là giới hạn mềm: vượt vẫn lưu, vẫn dùng lịch (FL-13).
