# RD-62 · So sánh 3 phương án

| | |
|---|---|
| Loại | Màn, kèm hai tấm trượt và một hộp thoại |
| Tính năng | FL-07, FL-08, FL-13, FL-20 · OnDetour: OFL-38 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-20; FR-ATP-20, 25, 26, 29, 33, 35; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-01, 02, 04, 10, 11, 14, 15, 17, 18, 34, 37, 38, 45, 46, 47, 51 |
| Backend | Có. Đọc `GET /api/app/v1/planner/plan-jobs/{jobId}/options`, chọn `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/selection`, báo `POST /api/app/v1/planner/plan-jobs/{jobId}/options/{optionId}/report`, lên lịch lại `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` |
| Export | [`rd-62-so-sanh-3-phuong-an.png`](../exports/screens/rd-62-so-sanh-3-phuong-an.png) · [`rd-62-so-sanh-3-phuong-an@states.png`](../exports/screens/rd-62-so-sanh-3-phuong-an@states.png) |
| Bản chạy thử | [`prototype/index.html?man=62`](../prototype/index.html?man=62) · mã `../prototype/man-62.js` |

## Đi vào và đi ra
- Vào:
  - Tự mở từ RD-61 khi AI xong.
  - Bấm dòng chuyến "Có 3 phương án, chọn một" ở Trang chủ hoặc RD-11.
  - Dùng lịch của người khác ở RD-10.
- Ra:
  - "Chọn" rồi xác nhận → Lịch từng ngày RD-63 của chuyến, snackbar "Đã thêm vào Chuyến đi của tôi." ⟨Δ 29/12 BUG-036⟩ (PRD AC-AI-20.5)
  - "Xem và chỉnh" hoặc bấm ảnh của phương án đang mở → Lịch từng ngày RD-63.
  - "Lên lịch lại" → RD-61.
  - Nút đóng: chuyến chưa có lịch thì về Trang chủ, phương án vẫn chờ. Chuyến đã có lịch thì về Lịch trình, giữ lịch đang dùng, snackbar "Vẫn dùng lịch cũ" kèm "Hoàn tác".

## Bố cục
Từ trên xuống, không có thanh điều hướng đáy:
- Đầu màn: tiêu đề "Bạn thích lịch nào?", dòng phụ "3 phương án cho {điểm đến}". Dùng lịch người khác thì dòng phụ là "3 phương án từ lịch của {tên}". Bên phải là nút đóng.
- Ba thẻ phương án xếp dọc, theo đúng thứ tự máy chủ trả về. Thẻ đầu mở sẵn. Bấm thẻ khác thì thẻ đó mở, thẻ cũ thu lại; thẻ thu vẫn thấy tên và chi phí.
- Mỗi thẻ:
  - Phần ảnh: tên phương án, dòng "Ước tính {tổng} cho {n} người". Chưa có số người thì ghi "mỗi người".
  - Góc ảnh có nút cờ "Báo phương án không phù hợp".
  - Ảnh máy chủ có thêm nút ⓘ (vùng chạm 48dp, hình tròn trắng 32dp) ở góc trên phải của mỗi thẻ; thẻ đang mở thì nút nằm bên trái nút cờ. Bấm mở tấm "Thông tin ảnh". Ảnh đóng gói không có nút (Sang chốt 30/12/2026).
  - Phần mở ra:
    - Ba dòng "Ngày 1", "Ngày 2", "Ngày 3", mỗi dòng là tên các nơi trong ngày.
    - Dòng cảnh báo có icon khi vượt ngân sách: "Vượt ngân sách của bạn {X}".
    - Dòng phụ khi có: "Còn {N} ngày nữa. Ước tính chưa gồm {các nhóm}".
    - Hai nút ngang: nút viền "Xem và chỉnh", nút chính "Chọn".
- Cuối màn: nút chữ "Chưa ưng? Lên lịch lại".

Hộp thoại chọn: "Chọn “{tên phương án}”?", câu "Phương án này sẽ thành lịch trình của chuyến đi. Hai phương án còn lại sẽ không được lưu." Nút "Xem lại" và "Chọn".

Tấm trượt báo phương án:
- Tiêu đề "Phương án này chưa ổn?".
- Câu "Báo để AI đề xuất tốt hơn. Phương án và lịch trình của bạn không bị thay đổi."
- Ô chữ ba dòng "Lý do (không bắt buộc)", nút chính "Gửi báo cáo".

Tấm trượt lên lịch lại (tạm thay bằng hộp hỏi lại, Sang chốt 24/12, theo staging, xem Ghi chú):
- Tiêu đề "Bạn muốn đổi gì?".
- Năm chip chọn nhiều: Thong thả hơn, Ít di chuyển, Tiết kiệm hơn, Nhiều món ngon, Nhiều nơi ngoài trời.
- Ô chữ "Hoặc kể thêm cho AI".
- Dòng ghi chú:
  - Có nơi đã cố định thì mở đầu "Giữ nguyên {A}, {B} và {N} nơi khác."
  - Tiếp theo là "Kết quả mới sẽ thay ba phương án này." khi chưa có lịch, hoặc "Lịch đang dùng chỉ đổi khi bạn chọn phương án mới." khi đã có lịch.
- Nút chính "Lên lịch lại".

## Component
`PlanCard`, `PlanOverBudget`, `ReportContent`, `Dialog`, `BottomSheet`, `ChipGroup`, `Button`, `IconButton`, `Snackbar`, `StateView`.

Chưa có trong MASTER: thẻ phương án dạng mở rộng một thẻ mỗi lúc, phần ảnh có tên phương án (MASTER `PlanCard` hiện ghi "không có tên mức").

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chạm để mở từng phương án | Một thẻ mở, hai thẻ thu | Bấm thẻ khác |
| Hỏi lại trước khi chọn | Hộp thoại chọn | "Xem lại" · "Chọn" |
| Đã chọn | Mở RD-63 của chuyến, snackbar "Đã thêm vào Chuyến đi của tôi." ⟨Δ 29/12 BUG-036⟩ | Không có |
| Báo phương án | Tấm trượt báo; gửi xong snackbar "Cảm ơn bạn đã báo. Phương án và lịch trình của bạn không thay đổi." Nút cờ tô đậm, mờ, đọc "Đã báo phương án này" | Không có |
| Lên lịch lại | Tấm trượt lên lịch lại | "Lên lịch lại" |
| Lên lịch lại khi AI đang chạy chuyến khác | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" | Đợi |
| Vượt ngân sách | Dòng cảnh báo trong thẻ. Vẫn chọn được | Chọn hoặc xem phương án khác |
| Ước tính chưa đủ | "Ước tính chưa gồm {nhóm}" trong thẻ | Không có |
| Ít hơn 3 phương án | Mockup không vẽ. Chỉ hiện số thẻ thật có, dòng phụ theo số thật | Như trên |
| Phương án thay thế (`kind = alternative`) | Mockup chưa vẽ. Thẻ phải ghi đây là phương án thay thế và liệt kê từng vi phạm | Vẫn chọn được |
| Phương án không còn (`410 PLANNER_OPTIONS_DISCARDED`) | "Các phương án này không còn. Vui lòng mở lại chuyến đi." Mockup không vẽ | Mở lại chuyến |
| Đang tải | Theo MASTER §6, khung xương ba thẻ | Không có |
| Lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thứ tự thẻ | `PlanOption.rank` tăng dần, theo nhịp đi từ contract v0.14 | Không có |
| Tên phương án: "Khám phá nhiều", "Vừa phải", "Thong thả" ⟨Δ 27/12 CR-015⟩ | `PlanOption.pace` (contract v0.14) | `null` hoặc giá trị lạ: "Phương án {rank}" |
| Ảnh thẻ | `GET /trip/destinations` → `photos[0]` của điểm đến đầu, ba thẻ chung ảnh, mỗi thẻ một góc cắt | Ảnh đóng gói, rồi ảnh mặc định |
| Tổng chi phí | `costEstimate.totalVnd`, có chữ "Ước tính" | Không có |
| "cho {n} người" / "mỗi người" | `costEstimate.travelerCountUsed`, `isTravelerCountAssumed` | `isTravelerCountAssumed = true` thì theo nhãn MASTER §7 "Tạm tính 1 người" |
| Ba ngày đầu | `days[0..2].activities[].place.name` theo giờ bắt đầu | Ngày không có hoạt động: "Chưa có hoạt động" |
| "Còn {N} ngày nữa" | `calendarDays − 3` | Ẩn khi ≤ 3 ngày |
| Vượt ngân sách | `costEstimate.isOverBudget`, `overBudgetVnd` | Ẩn khi không vượt |
| Phần chưa gồm | `costEstimate.notIncluded`, `isIncomplete`, `excludesIntercityTransport` | Ẩn khi rỗng. Có khoản thiếu mà chưa vượt: "Phần đã tính nằm trong ngân sách" |
| Vi phạm của phương án thay thế | `kind`, `violations[].type` (`outside_opening_hours`, `time_overlap`) | Không có |
| Chip và ô chữ khi lên lịch lại | Chưa có trong contract (`plan-jobs` nhận body `{}`) | Xem Ghi chú |
| Lý do báo | `report` → `reason`, tối đa 1.000 ký tự (CQ-IT-01) | Để trống thì gửi `null` |

## Tiêu chí hiển thị
- Người dùng mở màn → thấy phương án hạng 1 mở sẵn; bấm thẻ thứ hai thì thẻ đầu thu lại, vẫn thấy tên và chi phí.
- Người dùng bấm "Chọn" → thấy hộp thoại hỏi lại; "Xem lại" đóng hộp thoại, không lưu gì.
- Người dùng gửi báo phương án không ghi lý do → nhận lời cảm ơn, ba phương án giữ nguyên, nút cờ mờ.
- Người dùng có lịch đang dùng bấm nút đóng → về lịch cũ, bấm "Hoàn tác" thì quay lại màn phương án.
- Người dùng xem phương án vượt ngân sách → thấy số tiền vượt, nút "Chọn" vẫn bấm được.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-62 | Chạm để mở từng phương án |
| RD-62b | Hỏi lại trước khi chọn |
| RD-62c | Báo phương án không phù hợp |
| RD-62d | Lên lịch lại |

## Ghi chú
- Tên phương án lấy theo `PlanOption.pace` (CR-015, Bình chốt hướng 27/12/2026, chờ Sang duyệt). Trước khi có phiếu App, màn vẫn đánh số "Phương án {rank}" (app TASK-022).
- Năm chip và ô "Hoặc kể thêm cho AI" khi lên lịch lại chưa có field. Hiện contract chỉ tạo lại theo thông tin chuyến đã lưu, giữ hoạt động cố định và sửa tay. **Sang chốt 24/12, theo staging:** bỏ tấm trượt, thay bằng hộp "Lên lịch lại?", "AI sẽ làm kết quả mới thay {N} phương án này. Khi AI bắt đầu, các phương án cũ không xem lại được.", nút "Xem lại" và "Lên lịch lại"; còn 1 phương án thì ghi "thay phương án này" và "phương án cũ". Dựng lại tấm trượt khi có field.
- Câu "Hai phương án còn lại" và "ba phương án này" phải theo số phương án thật.
- Mở từ lịch người khác (RD-10, "3 phương án từ lịch của {tên}") thuộc FL-26, GĐ3; contract chưa có.
- DANH-MUC ghi còn thiếu khung phương án thay thế kèm các điểm vi phạm (FL-08). Cần vẽ trước khi viết task.
