# RD-57 · Chi tiết hoạt động

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-14, FL-16, FL-30 · OnDetour: OFL-09, OFL-10 |
| Giai đoạn | GĐ1 (cả ba FL). Cố định trong FL-16 và FL-30 là mức Could |
| Mã BRD | BR-ATP-30; FR-ATP-27, 28, 30, 35, 55; BRULE-ATP-12, 13, 19, 35, 39 |
| Backend | Một phần. Đọc hoạt động từ `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (`Activity`, `Place`); đổi ngày, giờ, thời lượng bằng `PUT …/itinerary/activities`; cố định bằng `PATCH …/itinerary/activities/{activityId}`. Ghi chú, mô tả, dự phòng, ngân sách từng nơi: chưa có trong contract |
| Export | [`rd-57-chi-tiet-hoat-dong.png`](../exports/screens/rd-57-chi-tiet-hoat-dong.png) · [`rd-57-chi-tiet-hoat-dong@states.png`](../exports/screens/rd-57-chi-tiet-hoat-dong@states.png) |
| Bản chạy thử | [`prototype/index.html?man=57`](../prototype/index.html?man=57) · mã `../prototype/man-57.js` |

## Đi vào và đi ra
- Vào: chạm một nơi trong lịch đã lưu ở RD-63; "Xem chi tiết" ở thẻ bản đồ RD-56.
- Ra: quay lại RD-63. Chạm thẻ địa điểm mở RD-06 (tour thì mở RD-19). "Chỉ đường" mở tấm chọn Google Maps hoặc RD-56. "Chi tiêu" mở tấm ghi khoản chi của RD-22. Nút máy ảnh mở RD-50. "Xem trên trang nhà cung cấp" mở trình duyệt.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại, tên nơi, nút ba chấm "Tuỳ chọn hoạt động".
- Hàng chip trượt ngang, mỗi chip mở đúng việc của nó:
  - Ngày (vd "25 thg 12"), có mũi tên xuống.
  - Giờ bắt đầu (vd "11:30").
  - Thời lượng (vd "1 giờ").
  - Phương tiện tới nơi này, có mũi tên xuống; chưa chọn thì ghi "Chọn phương tiện". Nơi đầu ngày không có chip này.
- Thẻ địa điểm: ảnh hoặc icon theo loại, tên, địa chỉ đầy đủ, điểm đánh giá. Không có điểm thì ghi "Đánh giá: chưa xác định". Bữa ăn có nút "Đổi quán khác".
- Dòng giờ mở cửa: "Giờ mở cửa · {thứ}" và khung giờ (vd "07:00–17:30"). Không có thì ghi "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi".
- Hộp cảnh báo khi trùng giờ hoặc ngoài giờ mở cửa, kèm nút "Đổi sang {giờ}" nếu tìm được giờ trống gần nhất.
- Ba nút ngang: Chỉ đường, Ghi chú, Chi tiêu.
- Khối check-in: nút chọn ảnh có sẵn, nút chụp ảnh; tiêu đề "Check-in tại đây"; "Tới nơi rồi thì chụp một tấm nhé. Ảnh được giữ trong Kỷ niệm của chuyến đi."
- "Mô tả": ô chữ, gợi ý "Thêm mô tả cho hoạt động này…".
- Các nơi dự phòng: nhãn "Dự phòng", tên nơi, nút "Đổi sang", nút bỏ. Dưới là chip "Thêm dự phòng".
- Công tắc "Cố định": "AI sẽ không di chuyển hoặc xoá hoạt động này khi tạo lại lịch trình."
- Khối ngân sách: "Dự kiến {số tiền}" và "Đã chi {số tiền}", nút "Đặt ngân sách" hoặc "Sửa ngân sách".
- "Ghi chú": danh sách, trống thì "Chưa có ghi chú".
- "Chi tiêu": các khoản chi gắn với nơi này, trống thì "Chưa có chi tiêu nào".
- Dòng "Xem trên trang nhà cung cấp", phụ "Ứng dụng không đặt chỗ hay thanh toán." Chỉ hiện khi có liên kết.

Tấm và menu:
- Menu ba chấm: Đưa lên trước, Đưa xuống sau, Chuyển vào dự phòng, Xoá hoạt động (chữ đỏ). Nơi đầu ngày khoá "Đưa lên trước", nơi cuối khoá "Đưa xuống sau".
- "Chuyển sang ngày khác": mỗi ngày một dòng, ngày đang ở có dấu tích.
- "Chọn giờ hoạt động": hai cột cuộn giờ và phút.
- "Ở lại bao lâu?": chip 30 phút, 1 giờ, 1 giờ 30 phút, 2 giờ, 2 giờ 30 phút, 3 giờ, 4 giờ.
- "Thêm dự phòng", phụ "Để sẵn một nơi khác, phòng khi mưa hoặc hết chỗ.": tối đa bốn nơi gần. Không có thì "Chưa có nơi phù hợp quanh đây."
- "Chỉ đường": Google Maps ("Rời ứng dụng để dẫn đường"), Bản đồ chuyến đi ("Xem nơi này cùng các nơi khác").
- "Thêm ghi chú" (nút "Lưu ghi chú") và "Ngân sách cho nơi này" (ô tiền, nút "Lưu ngân sách"): nút khoá tới khi có chữ.

## Component
`AppBar`, `ChipGroup`, `PlaceDetail`, `Banner`, `Switch`, `MoneyField`, `TextField`, `ListRow`, `ExpenseRow`, `BottomSheet`, `Dialog`, `Snackbar`, `TimeField`, `Button`, `IconButton`.
Chưa có trong MASTER: hàng chip mở tấm chọn (ngày, giờ, thời lượng, phương tiện); khối check-in hai nút ảnh; dòng dự phòng có "Đổi sang"; khối ngân sách dự kiến và đã chi; menu nổi cạnh nút ba chấm.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Một nơi trong lịch (RD-57) | Đủ khối như bố cục | Sửa từng mục |
| Trùng giờ (RD-57b) | "Trùng giờ với {tên}", nút "Đổi sang {giờ}" | Đổi giờ hoặc giữ |
| Ngoài giờ mở cửa | "Ngoài giờ mở cửa ({giờ mở} – {giờ đóng})", nút "Đổi sang {giờ}" | Như trên |
| Không tìm được giờ trống | Chỉ có cảnh báo, không có nút đổi | Tự chọn giờ |
| Đã có dự phòng, ngân sách, ghi chú, chi tiêu (RD-57c) | Từng mục có nội dung | Đổi sang, xoá, sửa |
| Nơi còn thiếu thông tin (RD-57i) | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi", "Đánh giá: chưa xác định", dự kiến "chưa xác định" | Không có |
| Đổi giờ, đổi ngày | Snackbar "Bắt đầu lúc {giờ}" hoặc "Đã chuyển sang ngày {n}" | Hoàn tác |
| Đổi sang dự phòng | Nơi cũ lui về dự phòng, giờ giữ nguyên. Snackbar "Đã đổi sang {tên}" | Hoàn tác |
| Chuyển vào dự phòng | Về RD-63, snackbar "Đã chuyển vào dự phòng" | Hoàn tác |
| Xoá ghi chú, xoá dự phòng | Snackbar "Đã xoá" | Hoàn tác |
| Đang lưu, sửa ở máy khác | Theo MASTER §5 | Thử lại, Tải lại |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên, loại | `Activity.place.name`, `place.type` | Không thiếu |
| Ngày, giờ, thời lượng | `Activity.date`, `startTime`, `endTime` | Không thiếu |
| Phương tiện tới nơi này | `Leg.transportMode` của chặng có `toActivityId` là nơi này | "Chọn phương tiện" |
| Địa chỉ | Chưa có trong contract | Ghi tên thành phố |
| Ảnh | Chưa có trong contract | Icon theo loại |
| Điểm đánh giá | `place.rating`, `place.ratingCount` | "Đánh giá: chưa xác định" |
| Giờ mở cửa của ngày | `place.openingHours.weekly[]` theo `dayOfWeek`, `closedDates` | `status = unknown`: câu thiếu giờ mở cửa |
| Cảnh báo | `Activity.warnings[]` | Không hiện |
| Cố định | `Activity.isPinned` | Không thiếu |
| Dự kiến | `place.price.amountVnd` | "chưa xác định", không ghi 0 |
| Liên kết nhà cung cấp | `place.providerUrl` | `null` thì ẩn dòng |
| Mô tả, ghi chú, dự phòng, ngân sách từng nơi | Chưa có trong contract | Mục trống |
| Đã chi, khoản chi | `GET /api/app/v1/expense/trips/{tripId}/expenses` theo `activityId` (`expense-api.md` v0.1) | "Chưa có chi tiêu nào" |

## Tiêu chí hiển thị
- Người dùng mở một nơi trùng giờ → thấy cảnh báo và nút "Đổi sang {giờ}" với giờ trống gần nhất trong giờ mở cửa.
- Người dùng bấm "Đổi sang {giờ}" → nơi đó dời đúng chỗ theo giờ mới, các nơi khác không đổi, snackbar có Hoàn tác.
- Người dùng bật "Cố định" → icon ghim hiện ở thẻ trong RD-63, lần lên lịch lại giữ nơi này.
- Người dùng mở nơi không có giờ mở cửa → dòng giờ mở cửa ghi câu thiếu dữ liệu, không ghi khung giờ đoán.
- Người dùng mở nơi không có liên kết nhà cung cấp → không thấy dòng "Xem trên trang nhà cung cấp".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-57 | Một nơi trong lịch trình |
| RD-57b | Trùng giờ, gợi ý giờ khác |
| RD-57c | Đã có dự phòng, ngân sách, ghi chú, chi tiêu |
| RD-57d | Chọn giờ |
| RD-57e | Chuyển sang ngày khác |
| RD-57f | Thêm dự phòng |
| RD-57g | Tuỳ chọn hoạt động |
| RD-57h | Thêm chi tiêu |
| RD-57i | Nơi còn thiếu thông tin |

## Ghi chú
- Phần lấy từ OnDetour, vượt FL: dự phòng (OFL-10), mô tả, ghi chú, ngân sách từng nơi, gợi ý giờ trống. Khối check-in thuộc FL-25 (GĐ3); khối chi tiêu và nút Chi tiêu thuộc FL-28 (GĐ2).
- "Đổi sang {giờ}" là gợi ý; giờ chỉ đổi khi người dùng bấm.
- Đổi phương tiện từng chặng chưa có field trong `PUT …/activities`; MASTER §4 ghi `LegRow` chỉ xem. Xem thêm RD-58.
- Dòng thiếu giờ mở cửa khác nhãn MASTER §7 ("chưa rõ giờ mở cửa, kiểm trước khi đi"). Cần chọn một bản.
