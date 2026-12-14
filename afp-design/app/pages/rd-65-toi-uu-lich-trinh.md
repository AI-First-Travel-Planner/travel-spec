# RD-65 · Tối ưu lịch trình

| | |
|---|---|
| Loại | Màn (mở đầu bằng tấm chọn mục tiêu) |
| Tính năng | FL-19, FL-37 |
| Giai đoạn | GĐ2 (cả hai FL) |
| Mã BRD | FR-ATP-32, 42; BRULE-ATP-16 |
| Backend | Chưa có. Contract chưa có endpoint tối ưu. Áp dụng kết quả có thể đi qua `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` cho phần đổi giờ, đổi thứ tự; đổi quán, chỗ ở, phương tiện chặng chưa có field |
| Export | [`rd-65-toi-uu-lich-trinh.png`](../exports/screens/rd-65-toi-uu-lich-trinh.png) · [`rd-65-toi-uu-lich-trinh@states.png`](../exports/screens/rd-65-toi-uu-lich-trinh@states.png) |
| Bản chạy thử | [`prototype/index.html?man=65`](../prototype/index.html?man=65) · mã `../prototype/man-65.js` |

## Đi vào và đi ra
- Vào: nút "Tối ưu" ở chân RD-63 (lịch đã lưu, còn ngày phía trước) mở tấm chọn mục tiêu. "Nhờ AI tiết kiệm hơn" ở RD-64 mở thẳng mục tiêu "Rẻ hơn".
- Ra:
  - "Áp dụng": về RD-63 ở ngày đầu tiên có thay đổi, snackbar "Đã đổi lịch: {mục tiêu}" có Hoàn tác.
  - Quay lại hoặc "Huỷ": về màn trước, lịch không đổi.
  - "Chọn mục tiêu khác": mở lại tấm chọn mục tiêu.

## Bố cục
Tấm "Bạn muốn lịch thế nào?", ba dòng có icon và mũi tên:
- "Gần hơn": "Đổi thứ tự và quán để bớt đi đường".
- "Rẻ hơn": "Đổi quán, chỗ ở, cách đi. Giữ nơi tham quan".
- "Sắp lại điểm dừng": "Giữ mọi nơi, chỉ đổi thứ tự trong ngày".

Màn kết quả, từ trên xuống:
- Thanh trên: nút quay lại, tên mục tiêu.
- "Sắp lại điểm dừng" có hai tab: "Ít thời gian", "Ít tiền đi lại".
- Khối so sánh:
  - Nhãn theo mục tiêu: "Thời gian trên đường" (Gần hơn, Ít thời gian), "Tiền đi lại" (Ít tiền đi lại), "Chi phí ước tính" (Rẻ hơn).
  - Số chữ lớn "Bớt {số}" hoặc "Không đổi".
  - Hai thanh "Hiện tại" và "Sau khi đổi", mỗi thanh ghi số.
  - Dòng phụ cho chỉ số còn lại, vd "Chi phí ước tính giảm 30.000 ₫", "Thời gian trên đường không đổi".
  - "Rẻ hơn" có ngân sách thì thêm "Trong ngân sách" hoặc "Vẫn vượt ngân sách {số tiền}".
- Danh sách thay đổi. Mỗi thẻ có công tắc bật tắt ở đầu thẻ; tắt thì thẻ mờ và không tính vào khối so sánh.
  - Gần hơn, Sắp lại điểm dừng: một thẻ cho mỗi ngày. Đầu thẻ ghi tên ngày và "{trước} còn {sau}". Thân thẻ là danh sách theo thứ tự mới: số, tên, giờ. Nơi dời giờ ghi "Trước ở {giờ}", quán bị thay ghi "Thay {quán cũ}".
  - Rẻ hơn: một thẻ cho mỗi thay đổi: "Chỗ ở", "Quán ăn ngày {n}", "Đi lại ngày {n}". Thẻ ghi tên cũ gạch ngang, tên mới, và "Bớt {số tiền}".
- Dòng chú thích:
  - Rẻ hơn mở đầu bằng "Ngày đi và các nơi tham quan giữ nguyên."
  - Ngày bị bỏ qua: "{ngày} {lý do} nên giữ nguyên." Lý do là "có chuyến đi lại đã đặt giờ" hoặc "chưa đủ dữ liệu đường đi".
  - Cuối dòng: "Số liệu là ước tính."
- Chân màn: nút chính "Áp dụng", khoá khi kết quả không tốt hơn.

## Component
`AppBar`, `BottomSheet`, `Tabs`, `Switch`, `ActivityRow`, `OptimizeOptions`, `DecisionBar`, `AiMark`, `GeneratingProgress`, `Mascot`, `StateView`, `Snackbar`, `Button`.
Chưa có trong MASTER: khối so sánh hai thanh "Hiện tại", "Sau khi đổi"; thẻ thay đổi có công tắc bật tắt và tên cũ gạch ngang. `OptimizeOptions` trong MASTER có hai hướng, mockup có ba ("Sắp lại điểm dừng" là FL-37).

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chọn mục tiêu (RD-65) | Tấm ba mục tiêu | Chọn một |
| Đang tính (RD-65b) | Nhân vật nghĩ, "AI đang so các cách đi", "Lịch trình chỉ đổi khi bạn áp dụng." Chân màn "Huỷ" | Huỷ |
| Gần hơn (RD-65c) | Thời gian trên đường trước và sau, thẻ từng ngày | Bật tắt, Áp dụng |
| Rẻ hơn (RD-65d) | Chi phí ước tính trước và sau, thẻ chỗ ở, quán, đi lại | Bật tắt, Áp dụng |
| Bỏ một thay đổi (RD-65e) | Thẻ bị tắt mờ đi, khối so sánh tính lại | Bật lại |
| Sắp lại điểm dừng (RD-65f) | Hai tab, thẻ từng ngày | Đổi tab, Áp dụng |
| Không tìm được cách tốt hơn (RD-65g) | Nhân vật, "Chưa tìm được cách đi gần hơn" (hoặc "cách rẻ hơn", "thứ tự tốt hơn"), "Lịch trình của bạn giữ nguyên." Nút "Chọn mục tiêu khác" | Chọn mục tiêu khác |
| Thiếu dữ liệu | "Chưa đủ dữ liệu để so sánh", kèm "Ngày {n} chưa đủ dữ liệu đường đi." | Chọn mục tiêu khác |
| Không còn ngày phía trước | "Không còn ngày nào để tối ưu" | Chọn mục tiêu khác |
| Tắt hết thay đổi | Số lớn "Không đổi", nút "Áp dụng" khoá | Bật lại |
| Đã áp dụng (RD-65h) | RD-63 ở ngày có thay đổi, snackbar "Đã đổi lịch: gần hơn" | Hoàn tác |
| Lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Kết quả tối ưu (danh sách thay đổi, số trước và sau) | Chưa có trong contract | Không có |
| Thời gian, tiền đi lại hiện tại | `Day.legs[]`: `duration`, `cost` | Thiếu một chặng thì cả ngày "chưa đủ dữ liệu đường đi" |
| Chi phí ước tính hiện tại | `Itinerary.costEstimate.totalVnd` | Không thiếu |
| Ngân sách | `costEstimate.budgetVnd`, `isOverBudget` | Ẩn dòng ngân sách |
| Nơi được giữ | `Activity.isPinned`, `isManuallyEdited` | Không thiếu |
| Ba lựa chọn quán, chỗ ở | `Day.diningOptions[]`, `Itinerary.lodgingOptions[]` | Không đổi quán, chỗ ở |

## Tiêu chí hiển thị
- Người dùng chọn "Gần hơn" → lịch chưa đổi cho tới khi bấm "Áp dụng".
- Người dùng tắt một thẻ → khối so sánh tính lại, thẻ đó không được áp dụng.
- Người dùng có nơi đã cố định → nơi đó giữ nguyên ngày, giờ, vị trí trong kết quả.
- Người dùng tối ưu khi chuyến đang đi → hôm nay và ngày đã qua giữ nguyên.
- Người dùng chọn "Rẻ hơn" → ngày đi và các nơi tham quan giữ nguyên, chỉ đổi quán, chỗ ở, cách đi.
- Không tìm được cách tốt hơn → nói rõ và giữ nguyên lịch, không áp dụng kết quả kém hơn.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-65 | Chọn mục tiêu |
| RD-65b | Đang tính |
| RD-65c | Gần hơn |
| RD-65d | Rẻ hơn |
| RD-65e | Bỏ một thay đổi |
| RD-65f | Sắp lại điểm dừng |
| RD-65g | Không tìm được cách tốt hơn |
| RD-65h | Đã áp dụng |

## Ghi chú
- Cả màn thuộc GĐ2. GĐ1 ẩn nút "Tối ưu" ở RD-63 và đổi đích của "Nhờ AI tiết kiệm hơn" ở RD-64.
- Ngày có chuyến đi lại do người dùng đặt giờ (RD-58) được giữ nguyên.
- Kết quả là đề xuất của AI đang chờ người dùng quyết: cần nhãn "AI đề xuất" theo MASTER §7. Mockup chưa ghi nhãn này.
- Hoàn tác sau khi áp dụng chưa có cách lưu trong contract; `PUT …/activities` không có thao tác hoàn tác.
