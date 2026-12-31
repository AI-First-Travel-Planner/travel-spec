# RD-31 · Thông tin chuyến

| | |
|---|---|
| Loại | Màn (Thông tin chuyến, Chọn điểm đến, Thứ tự điểm đến) kèm tấm trượt và hộp thoại |
| Tính năng | FL-04, FL-05, FL-18 · OnDetour: OFL-07 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-10; FR-ATP-10, 11, 13, 45; BRULE-ATP-03, 05, 06, 07, 08, 24, 25, 26, 29, 43, 44 |
| Backend | Có. Tạo `POST /api/app/v1/trip/trips`, sửa `PATCH /api/app/v1/trip/trips/{tripId}`, đọc `GET /api/app/v1/trip/trips/{tripId}`, danh mục `GET /api/app/v1/trip/destinations`, thứ tự `GET /api/app/v1/routing/destination-order`, lên lịch `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` |
| Export | [`rd-31-thong-tin-chuyen.png`](../exports/screens/rd-31-thong-tin-chuyen.png) · [`rd-31-thong-tin-chuyen@states.png`](../exports/screens/rd-31-thong-tin-chuyen@states.png) |
| Bản chạy thử | [`prototype/index.html?man=31`](../prototype/index.html?man=31) · mã `../prototype/man-31.js` |

## Đi vào và đi ra
- Chuyến mới: nút cộng ở Chuyến đi của tôi (RD-11) mở menu ba mục "Kể cho AI" (về Trang chủ), "Tự điền thông tin" (màn này), "Nhập mã hoặc dán link" (RD-13k) ⟨Δ 01/01 TASK-235⟩. Từ trạng thái rỗng của RD-11: "Tự điền thông tin".
- ⟨Δ 31/12 TASK-210⟩ Từ La Cà RD-28 khi đã đủ thông tin: chuyến mới điền sẵn mọi điều đã nói.
- ⟨Δ 31/12 TASK-211⟩ Từ thanh "Tạo chuyến" ở RD-28 khi chưa đủ thông tin: chuyến mới điền sẵn phần đã có, phần thiếu để trống.
- Chuyến đã có: Quản lý chuyến ở RD-11; dòng chuyến "Chưa có lịch trình" ở Trang chủ hoặc RD-11.
- Ra:
  - "Lên lịch với AI" → RD-61.
  - "Lưu, lên lịch sau" → RD-11, chuyến ghi "Chưa có lịch trình".
  - "Lưu thay đổi" → màn trước.

## Bố cục
Thông tin chuyến, từ trên xuống, không có thanh điều hướng đáy:
- Thanh trên: nút quay lại, tiêu đề "Chuyến đi mới" (chuyến mới) hoặc "Thông tin chuyến" (chuyến đã có).
- Dải thẻ điểm đến trượt ngang theo thứ tự đi.
  - Mỗi thẻ có ảnh nền và tên nơi. Nơi chưa có ảnh: nền `primary-container`, icon ghim màu `primary`, tên nơi màu `on-primary-container`, không phủ tối, không dùng mảng xanh đặc.
  - Thẻ đang hiện ảnh máy chủ có nút ⓘ ở góc trên phải (vùng chạm 48dp, hình tròn trắng 32dp). Bấm mở tấm "Thông tin ảnh", không mở Chọn điểm đến. Ảnh đóng gói không có nút (Sang chốt 30/12/2026).
  - Cỡ thẻ: cao 184dp, rộng 236dp khi có 1 nơi, 148dp khi có từ 2 nơi. Thẻ "Chọn điểm đến" khi chưa chọn nơi nào rộng hết lề.
  - Từ 2 nơi thì thẻ có số thứ tự.
  - Cuối dải: thẻ "Chọn điểm đến" khi chưa chọn, "Thêm" khi đã chọn, ẩn khi đủ 5 nơi.
  - Bấm bất kỳ thẻ nào cũng mở Chọn điểm đến.
- Dòng lỗi đỏ khi có (xem Trạng thái).
- Hộp ba dòng bắt buộc, nền trắng, bo 24dp, phẳng (không bóng, không viền). Mỗi dòng cao ít nhất 72dp, có icon màu `primary`, nhãn nhỏ, giá trị, mũi tên. Mục chưa điền thì chữ gợi ý ("Chọn ngày", "Nhập số tiền") màu `primary`:
  - "Thứ tự điểm đến": "Di chuyển {tổng thời gian}", đang tính thì "Di chuyển đang tính". Chỉ hiện khi có từ 2 nơi.
  - "Ngày đi và về": "{dd/mm – dd/mm/yyyy}" kèm nhãn nền nhạt "{n} ngày". Chưa chọn thì ghi "Chọn ngày".
  - "Ngân sách cả chuyến": `12.000.000 ₫`. Chưa nhập thì ghi "Nhập số tiền".
- Mục "Không bắt buộc", tiêu đề nhỏ màu `text-secondary`, hộp bốn dòng cùng kiểu hộp trên. Mỗi dòng cao ít nhất 56dp, icon màu `text-secondary`, nhãn bên trái, giá trị bên phải cùng hàng. Giá trị dài thì xuống dưới nhãn, không cắt chữ:
  - "Số người": "{n} người".
  - "Giờ đi và về": "Đi 07:30, Về 18:00".
  - "Sở thích": tối đa hai mục rồi "và N mục khác".
  - "Phương tiện": như Sở thích.
  - Chưa chọn thì ghi "Chưa chọn", chữ mờ `text-muted`. Chuyến mới có hồ sơ du lịch thì Sở thích và Phương tiện ghi "Theo hồ sơ: …" (RD-73).
- Chân màn cố định:
  - Chuyến mới hoặc chuyến chưa có lịch: nút chính "Lên lịch với AI". Khi đủ thông tin, dưới đó có nút chữ "Lưu, lên lịch sau" (chuyến mới) hoặc "Lưu thay đổi" (chuyến chưa có lịch, đã sửa). Chưa đủ thông tin hoặc chưa sửa gì thì nút chữ không hiện, không để nút mờ. Đang gửi thì nút giữ nguyên chỗ, hiện vòng chờ.
  - Chuyến đã có lịch trình hoặc đang có phương án: chỉ có nút chính "Lưu thay đổi", mờ khi chưa sửa gì.
- ⟨Δ 31/12 TASK-210⟩ Vào từ La Cà khi đã đủ thông tin (vào từ thanh "Tạo chuyến" thì không có hình và bong bóng, TASK-211): hình La Cà rộng 64dp ở góc dưới phải, nằm trên chân màn, bên trái là bong bóng "Mình điền sẵn rồi nè. Bạn xem lại rồi bấm tạo nhé!" (nền `primaryContainer`, bo `md`, bóng thẻ). Chạm bong bóng hoặc bắt đầu sửa thì bong bóng ẩn, hình còn lại và không nhận chạm. Không che nút ở chân màn.

Chọn điểm đến:
- Tiêu đề "Bạn đi đâu?". Ô tìm "Tìm thành phố, tỉnh", gõ không dấu vẫn tìm được.
- Chưa chọn nơi nào thì có câu "Chọn theo thứ tự bạn sẽ đi, nhiều nhất 5 nơi." Đã chọn thì thay bằng dải chip "{số} {tên} ×"; bấm chip là bỏ nơi đó.
- Danh sách nơi: ảnh hoặc icon, tên. Không có dòng tỉnh thành vì `GET /trip/destinations` không trả field này (Sang duyệt 22/12, TASK-020 A1). Nơi đã chọn có số thứ tự bên phải. Dòng đang hiện ảnh máy chủ có nút ⓘ 48dp ở cuối dòng, trước số thứ tự.
- Chân màn: "Xong" khi chọn 1 nơi, "Chọn {n} nơi" khi chọn nhiều, mờ khi chưa chọn.

Thứ tự điểm đến:
- Hai tab "Thứ tự hiện tại" và "AI đề xuất", mỗi tab ghi tổng thời gian di chuyển.
- Danh sách đánh số. Giữa hai nơi là mũi tên, không ghi thời gian từng chặng (Sang chốt 24/12, TASK-083).
- Ảnh nhỏ ở mỗi dòng: đang hiện ảnh máy chủ thì có dấu ⓘ ở góc ảnh, chạm ảnh mở tấm "Thông tin ảnh".
- Ở tab "Thứ tự hiện tại", mỗi dòng có nút "Đưa {nơi} lên" và "Đưa {nơi} xuống".
- Dòng cuối theo phương tiện giữa các thành phố (Sang duyệt 24/12, TASK-083). Chỉ hiện khi có tổng thời gian:
  - Ô tô cá nhân, xe khách, hoặc chưa chọn: "Thời gian di chuyển là ước tính theo đường bộ."
  - Máy bay: "Thời gian di chuyển là ước tính theo máy bay."
  - Tàu hoả: "Thời gian di chuyển là ước tính theo tàu hoả."
- Nút chính "Dùng thứ tự này", mờ khi trùng thứ tự đang có.

Tấm trượt và hộp thoại:
- "Ngày đi và về": lịch tháng có nút tháng trước và tháng sau, tiêu đề "Tháng {m}, {yyyy}", hàng T2…CN. Câu phụ "Chạm ngày đi, rồi chạm ngày về", sau ngày đi thì đổi thành "Chạm ngày về. Đi trong ngày thì chạm lại ngày này." Ngày đã qua bị khoá. Nút "Chọn {n} ngày", mờ khi chưa chọn ngày về hoặc quá 14 ngày. Ô ngày cao ít nhất 48dp.
- "Ngân sách cả chuyến": ô số tiền ₫ cỡ lớn ở giữa, tự chèn dấu chấm phân nghìn khi gõ, chip 1, 3, 5, 10, 20 triệu, nút "Xong".
- "Số người": nút trừ, số, nút cộng (1 đến 20, mở lần đầu là 2), nút "Xong".
- "Giờ đi và về": hai dòng "Giờ đi", "Giờ về", mỗi dòng có nút × "Xoá giờ đi". Bấm dòng thì mở bảng chọn giờ hai cột cuộn như RD-57, nấc 5 phút, mở lần đầu ở 08:00 (giờ đi) và 18:00 (giờ về). Nút "Xong".
- "Bạn thích gì?": 8 chip Ẩm thực, Thiên nhiên, Biển, Văn hoá – lịch sử, Mua sắm, Vui chơi giải trí, Chụp ảnh, Nghỉ dưỡng. Nút "Xong".
- "Phương tiện": nhóm "Đi giữa các thành phố" (Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân), chỉ hiện khi có từ 2 điểm đến, và "Đi trong thành phố" (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô cá nhân). Mỗi nhóm chọn một: chạm mục khác thì thay, chạm lại mục đang chọn thì bỏ. Nút "Xong". (Sang chốt 22/12, TASK-025.)

## Component
`AppBar`, `DestinationCard`, `SearchField`, `ListRow`, `DateRangePicker`, `MoneyField`, `NumberStepper`, `TimeField`, `ChipGroup`, `Tabs`, `BottomSheet`, `Dialog`, `Button`, `Banner`, `Snackbar`, `StateView`, `Mascot`.

Chưa có trong MASTER:
- Danh sách thứ tự có nút lên xuống và mũi tên xen giữa.
- Menu nổi ba mục khi tạo chuyến (RD-31n).

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chuyến mới, chưa điền | Thẻ "Chọn điểm đến", "Chọn ngày", "Nhập số tiền", bốn dòng "Chưa chọn" (hoặc "Theo hồ sơ: …"); nút "Lên lịch với AI" mờ | Điền |
| Đã điền đủ | Nút "Lên lịch với AI" sáng, có "Lưu, lên lịch sau" | Lên lịch hoặc lưu |
| Nhiều nơi hơn số ngày | Dòng đỏ: "Số điểm đến không được nhiều hơn số ngày của chuyến đi ({n} ngày)." Nút chính mờ | Bớt nơi hoặc thêm ngày |
| Chọn quá 5 nơi | Snackbar "Chọn tối đa 5 điểm đến." | Bỏ bớt |
| Tìm không thấy nơi | La Cà suy nghĩ, "Chưa tìm thấy nơi này", "Thử tên thành phố hoặc tỉnh gần đó." | Gõ lại |
| Quá 14 ngày | Trong lịch: "Chuyến đi tối đa 14 ngày, tính cả ngày đi và ngày về." Nút mờ | Chọn ngày khác |
| Giờ về bằng hoặc trước giờ đi, đi trong ngày | "Đi trong ngày thì giờ về phải sau giờ đi." Đang chọn giờ thì câu này ở đầu tấm, giữ giờ cũ. Đổi ngày làm giờ sai thì câu này ở dưới dòng "Giờ đi và về", giữ hai giờ, nút chính mờ và nút lưu không bấm được | Chọn lại giờ hoặc đổi ngày |
| Thứ tự đã tối ưu | Tab AI đề xuất: "Thứ tự hiện tại đã là thứ tự AI đề xuất." Nút mờ | Quay lại |
| Thiếu dữ liệu thứ tự | Tab AI đề xuất: La Cà suy nghĩ, "Chưa đủ dữ liệu để đề xuất", "Có chặng chưa xác định thời gian di chuyển. Bạn tự xếp ở Thứ tự hiện tại." Tổng thời gian ghi "chưa xác định" | Tự xếp |
| Đang tính thứ tự | Dòng ở RD-31 và hai tab ghi "đang tính". Tab Thứ tự hiện tại vẫn xếp được; tab AI đề xuất hiện vòng chờ, nút "Dùng thứ tự này" mờ | Đợi hoặc tự xếp |
| Lỗi hoặc mất mạng khi tính thứ tự | Dòng ở RD-31 và hai tab ghi "chưa xác định". Màn Thứ tự có banner câu lỗi hoặc mất mạng theo MASTER §6. Giữ thứ tự đang có. Bấm "Thử lại" thì ghi "đang tính", nút mờ tới khi có kết quả | "Thử lại" · tự xếp |
| Sửa chuyến đã có lịch trình | Đổi ngày hoặc điểm đến thì hiện dòng: "Chuyến đi đã có lịch trình. Lịch trình hiện tại được giữ nguyên nhưng sẽ không khớp thông tin mới; bạn có thể tạo lại lịch trình sau." | "Lưu thay đổi" |
| Lịch trình chưa khớp (sau khi lưu) | Ở Lịch trình RD-63: "Lịch trình chưa khớp", "Ngày hoặc điểm đến đã đổi. Lịch trình được giữ nguyên, bạn có thể tạo lại." kèm nút "Lên lịch lại". Ở danh sách: "Lịch trình chưa khớp" | "Lên lịch lại" |
| Đổi khi còn phương án chờ hoặc AI đang chạy | Hộp thoại "Bỏ phương án đang có?", "Đổi ngày, điểm đến, ngân sách hoặc số người sẽ dừng lượt tạo đang chạy và bỏ các phương án chờ chọn." | "Không lưu" · "Lưu và bỏ phương án" (nút đỏ) |
| Chưa có số người khi lên lịch | Tấm trượt "Chuyến đi có bao nhiêu người?", "Bỏ qua thì tạm tính chi phí cho 1 người." | "Lên lịch" · "Bỏ qua" |
| AI đang lên lịch chuyến khác | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" | Đợi |
| Nơi ngoài danh mục | Nơi lấy từ câu kể ở Trang chủ không có trong `GET /trip/destinations`. Dòng lỗi dưới dải điểm đến: "{tên} chưa có trong danh sách điểm đến. Bỏ nơi này hoặc chọn nơi khác." Không lưu, không lên lịch (Sang duyệt 22/12, TASK-025 A3) | Mở Chọn điểm đến |
| Quay lại khi chưa lưu | Hộp thoại "Bỏ thông tin vừa nhập?" | "Ở lại" · "Bỏ" |
| Lưu xong | Snackbar "Đã lưu chuyến đi" (chuyến mới) hoặc "Đã lưu" | Không có |
| Sửa ở máy khác | `409 TRIP_VERSION_CONFLICT`: theo MASTER §5 "vừa được sửa ở thiết bị khác" kèm "Tải lại". Mockup không vẽ | Tải lại |
| Lỗi theo trường | `422 TRIP_VALIDATION_FAILED`: hiện `fieldErrors[].messageVi` tại đúng dòng | Sửa |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Giữ nguyên thông tin đã nhập | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Danh sách nơi chọn được | `GET /trip/destinations` → `id`, `code`, `name` | Lỗi tải thì trạng thái lỗi trong Chọn điểm đến |
| Ảnh thẻ điểm đến | `GET /trip/destinations` → `photos[0]`, ghép theo `destinationId` | Ảnh đóng gói; không có thì nền nhạt và icon ghim |
| Ảnh nhỏ trong danh sách, thứ tự điểm đến | `coverPhoto` | Như trên |
| Tấm "Thông tin ảnh" | `author`, `license`, `licenseUrl`, `sourceUrl` của ảnh đang hiện | Trường `null` thì ẩn dòng |
| Điểm đến theo thứ tự | `Trip.destinations[]` theo `order`; gửi `destinationIds` theo thứ tự | Không có |
| Ngày đi, về, số ngày | `startDate`, `endDate`, `calendarDays` | "Chọn ngày" |
| Ngân sách | `budgetVnd` | "Nhập số tiền" |
| Số người | `travelerCount` | `null`: "Chưa chọn" |
| Giờ đi, giờ về | `departureTime`, `returnTime` | `null`: "Chưa chọn" |
| Sở thích | `interests`; trống thì `TravelProfile.interests` | "Chưa chọn" |
| Phương tiện | `preferredTransport` (trong thành phố), `intercityTransport` (giữa các thành phố); trống thì `TravelProfile.preferredTransport` | "Chưa chọn" |
| Tổng thời gian hai thứ tự | `destination-order` → `inputTotalTravelMinutes`, `suggestedTotalTravelMinutes`, `suggestedOrder` | `insufficient_data`: "chưa xác định" |
| Thời gian từng chặng | Chưa có trong contract | Không hiện; handoff cho backend ở TASK-083 §13 |
| Báo chưa khớp | `itineraryMismatch`, `itineraryMismatchReasons` | Không có |

## Tiêu chí hiển thị
- Người dùng chọn 3 nơi rồi chọn chuyến 2 ngày → thấy dòng lỗi số điểm đến, nút "Lên lịch với AI" mờ.
- Người dùng mở chuyến mới → "Chọn ngày", "Nhập số tiền" màu `primary`, các dòng không bắt buộc chữ mờ, không có nút "Lưu, lên lịch sau".
- Người dùng đặt cỡ chữ hệ thống 130% trên máy 360×640 → màn và các tấm trượt không tràn, không mất chữ.
- Người dùng chọn ngày đi 24/12 → không chọn được ngày về sau 06/01, có dòng báo tối đa 14 ngày.
- Người dùng đổi điểm đến của chuyến đã có lịch rồi lưu → lịch trình giữ nguyên, Lịch trình hiện "Lịch trình chưa khớp" kèm nút "Lên lịch lại".
- Người dùng đổi ngân sách khi AI đang chạy → thấy hộp thoại; "Không lưu" giữ lượt đang chạy.
- Người dùng bấm "Lên lịch với AI" khi chưa chọn số người → thấy hỏi số người; "Bỏ qua" vẫn lên lịch và chi phí ghi "Tạm tính 1 người".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-31 | Nhiều điểm đến, đã điền đủ |
| RD-31b | Chuyến mới, chưa điền |
| RD-31c | Chọn điểm đến |
| RD-31d | Chọn ngày đi và về |
| RD-31e | Ngân sách |
| RD-31f | Thứ tự hiện tại |
| RD-31g | Thứ tự AI đề xuất |
| RD-31h | Phương tiện |
| RD-31i | Sửa chuyến đã có lịch trình |
| RD-31k | Lịch trình chưa khớp |
| RD-31l | Đổi khi còn phương án chờ chọn |
| RD-31m | Hỏi số người trước khi lên lịch |
| RD-31n | Tạo chuyến: kể hoặc tự điền |
| RD-31o | Nơi chưa có ảnh, còn thiếu ngày và ngân sách |

## Ghi chú
- Sang chốt 25/12 (travel-connect PR #89): mục bắt buộc còn thiếu nổi màu `primary`, mục không bắt buộc hiện gọn, hộp phẳng, thẻ nơi chưa có ảnh nền nhạt. App đã làm các điểm này. Dòng "Giờ đi và về" và tấm hỏi số người RD-31m app chưa làm, xem TASK-099 và TASK-100.
- Mockup có 17 nơi khắp Việt Nam (Huế, Nha Trang, Sa Pa…). Contract chỉ có 6 điểm đến (FL-35). Danh sách nơi phải lấy theo `GET /trip/destinations`.
- Điểm đến từ `GET /trip/destinations` không có toạ độ: thời gian di chuyển ở dòng "Thứ tự điểm đến" và màn Thứ tự lấy từ `GET /routing/destination-order` (TASK-083); máy chủ thiếu dữ liệu thì ghi "chưa xác định".
- Mockup cho chọn nhiều phương tiện mỗi nhóm. Contract nhận một `preferredTransport` và một `intercityTransport`. Đã chốt 22/12: mỗi nhóm chọn một (tấm "Phương tiện" ở trên).
- Nhóm "Đi giữa các thành phố" trong mockup hiện cả khi chỉ có 1 điểm đến. Contract dùng `intercityTransport` cho chặng giữa các điểm đến. Đã chốt 22/12: chỉ hiện nhóm này khi có từ 2 nơi; dưới 2 nơi thì gửi `intercityTransport = null`.
- `destination-order` bắt buộc có `intercityTransport`. Mockup tính thứ tự khi chưa chọn phương tiện. Đã chốt 24/12: chưa chọn thì gọi với `private_car` (ô tô cá nhân). Giá trị này chỉ dùng để tính, không lưu vào chuyến và không hiện ở dòng "Phương tiện".
- Mockup ghi "ước tính theo đường bộ". Contract tính theo phương tiện giữa các thành phố người dùng chọn. Đã chốt 24/12: câu ghi theo phương tiện, xem "Thứ tự điểm đến" ở trên.
- Cách nhập "Kể cho AI" và "Nhập mã hoặc dán link" ở menu RD-31n thuộc RD-01 và RD-13.
