# RD-73 · Hồ sơ du lịch

| | |
|---|---|
| Loại | Màn, kèm ba tấm trượt sửa nhanh |
| Tính năng | FL-02, FL-05 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-01, 10; FR-ATP-04, 05, 11, 13; SR-ATP-01; BRULE-ATP-05, 06, 07, 27, 29 |
| Backend | Có. `GET /api/app/v1/account/me/travel-profile`, `PUT /api/app/v1/account/me/travel-profile` |
| Export | [`rd-73-ho-so-du-lich.png`](../exports/screens/rd-73-ho-so-du-lich.png) · [`rd-73-ho-so-du-lich@states.png`](../exports/screens/rd-73-ho-so-du-lich@states.png) |
| Bản chạy thử | [`prototype/index.html?man=73`](../prototype/index.html?man=73) · mã `../prototype/man-73.js` |

## Đi vào và đi ra
- Vào: Tài khoản → Cài đặt (RD-39) → Hồ sơ du lịch.
- Ra: nút quay lại về Cài đặt. Còn thay đổi chưa lưu thì hỏi trước.
- Liên quan: RD-31 đọc hồ sơ để ghi "Theo hồ sơ: …" ở dòng Sở thích và Phương tiện của chuyến mới.

## Bố cục
Từ trên xuống, không có thanh điều hướng đáy:
- Thanh trên: nút quay lại, tiêu đề "Hồ sơ du lịch".
- Câu đầu: "Mọi thông tin đều không bắt buộc. Hồ sơ được dùng khi chuyến đi không nhập sở thích hoặc phương tiện."
- Mục "Sở thích": lưới 8 ô ảnh, hai cột: Ẩm thực, Thiên nhiên, Biển, Văn hoá – lịch sử, Mua sắm, Vui chơi giải trí, Chụp ảnh, Nghỉ dưỡng. Ô đang chọn có viền đậm và dấu tích. Có ít nhất một ô chọn thì cạnh tiêu đề mục có nút chữ "Xoá".
- Mục "Phong cách": ba nút liền nhau Tiết kiệm, Cân bằng, Thoải mái; chọn một, bấm lại nút đang chọn thì bỏ chọn. Có chọn thì cạnh tiêu đề có "Xoá".
- Mục "Thông tin khác": ba dòng bấm được, mỗi dòng icon, nhãn nhỏ, giá trị, mũi tên:
  - "Phương tiện yêu thích": tên một phương tiện đã chọn.
  - "Ngân sách thường dùng": số tiền dạng `5.000.000 ₫`.
  - "Tuổi": "{n} tuổi".
  - Chưa có giá trị thì ghi "Chưa chọn" màu nhạt.
- Chân màn cố định: nút chính "Lưu hồ sơ", mờ khi chưa có thay đổi.

Tấm trượt:
- "Phương tiện yêu thích": nhóm "Đi giữa các thành phố" (Máy bay, Tàu hoả, Xe khách, Ô tô cá nhân) và "Đi trong thành phố" (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô cá nhân), **chọn một** trên cả hai nhóm: chọn chip khác thì chip cũ tắt, bấm lại chip đang chọn thì bỏ chọn. "Ô tô cá nhân" ở hai nhóm là cùng một lựa chọn: chọn ở nhóm nào thì cả hai chip cùng sáng. Nút "Xong", có chọn thì thêm nút chữ "Xoá".
- "Ngân sách thường dùng", câu phụ "Cho một chuyến đi": ô số tiền có đơn vị ₫, năm chip 1, 3, 5, 10, 20 triệu, nút "Xong", có giá trị thì thêm "Xoá".
- "Tuổi": ô số tối đa 3 chữ số, đơn vị "tuổi", nút "Xong", có giá trị thì thêm "Xoá".

## Component
`AppBar`, `ChipGroup`, `ListRow`, `MoneyField`, `TextField`, `BottomSheet`, `Button`, `Dialog`, `Snackbar`, `StateView`.

Chưa có trong MASTER: lưới ô ảnh chọn sở thích; nút ba lựa chọn liền nhau (segmented) cho Phong cách.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa điền | Không ô nào được chọn, ba dòng "Chưa chọn", nút "Lưu hồ sơ" mờ | Chọn, nhập |
| Đã điền | Ô và nút đang chọn có viền đậm, dòng hiện giá trị, có các nút "Xoá" | Sửa, xoá từng mục |
| Có thay đổi chưa lưu | Nút "Lưu hồ sơ" sáng | "Lưu hồ sơ" |
| Lưu xong | Snackbar "Đã lưu hồ sơ du lịch." Nút mờ lại | Không có |
| Ngân sách không hợp lệ | Trong tấm trượt: "Ngân sách thường dùng phải lớn hơn 0 đ." | Sửa số |
| Tuổi không hợp lệ | Trong tấm trượt: "Tuổi không hợp lệ." (ngoài 18–120) | Sửa số |
| Quay lại khi chưa lưu | Hộp thoại "Bỏ thay đổi chưa lưu?" | "Ở lại" · "Bỏ" |
| Đang tải | Theo MASTER §6 | Không có |
| Lỗi tải, lỗi lưu | Theo MASTER §6; lỗi theo trường (`422 ACCOUNT_PROFILE_INVALID`) hiện tại đúng mục | Thử lại |
| Mất mạng | Theo MASTER §6, giữ nguyên lựa chọn đang sửa | Thử lại |

Không có trạng thái rỗng riêng: hồ sơ trống chính là trạng thái "Chưa điền".

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Sở thích | `TravelProfile.interests` (`food`, `nature`, `beach`, `culture_history`, `shopping`, `entertainment`, `photography`, `relaxation`) | `null`: không ô nào chọn. Bỏ hết thì gửi `null`, không gửi mảng rỗng |
| Phong cách | `TravelProfile.travelStyle` (`budget`, `balanced`, `comfort`) | `null`: không nút nào chọn |
| Phương tiện yêu thích | `TravelProfile.preferredTransport` (`plane`, `train`, `coach`, `private_car`, `walking`, `motorbike`, `taxi_ride_hailing`) | `null`: "Chưa chọn" |
| Ngân sách thường dùng | `TravelProfile.usualBudgetVnd` | `null`: "Chưa chọn" |
| Tuổi | `TravelProfile.age` | `null`: "Chưa chọn" |

## Tiêu chí hiển thị
- Người dùng mở hồ sơ lần đầu → thấy mọi mục trống, nút "Lưu hồ sơ" mờ, không mục nào điền sẵn.
- Người dùng nhập tuổi 15 rồi bấm "Xong" → thấy "Tuổi không hợp lệ.", giá trị cũ giữ nguyên.
- Người dùng bấm "Xoá" ở Sở thích rồi "Lưu hồ sơ" → hồ sơ không còn sở thích, chuyến đi đã có không đổi.
- Người dùng đổi Phong cách rồi bấm quay lại → thấy hộp thoại hỏi bỏ thay đổi.
- Người dùng có hồ sơ Ẩm thực, Biển mở Chuyến đi mới ở RD-31 → dòng Sở thích ghi "Theo hồ sơ: Ẩm thực, Biển".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-73 | Chưa điền |
| RD-73b | Đã điền |
| RD-73c | Phương tiện yêu thích |
| RD-73d | Ngân sách thường dùng |
| RD-73e | Tuổi |
| RD-73f | Quay lại khi chưa lưu |
| RD-73g | Chuyến mới dùng hồ sơ |

## Ghi chú
- Phương tiện chọn một (Sang chốt 22/12/2026) để khớp `TravelProfile.preferredTransport` một giá trị (`account-api.md` v1.2 §3.2, CQ-TR-07 đã đóng). Mockup cũ vẽ chọn nhiều ở hai nhóm; khung RD-73c theo chữ ở trang này. PRD FR-TK-07 nói "đi xa và đi gần": hồ sơ chưa có field liên tỉnh riêng như `trip-api` `intercityTransport`, muốn có thì đi CR contract.
- Mức tuổi 18–120 theo contract đang chờ quyết CQ-AC-05.
- Lưu hồ sơ không đổi chuyến đi hay lịch trình đã có (`account-api.md` §2.8).
