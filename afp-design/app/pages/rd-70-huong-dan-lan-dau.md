# RD-70 · Hướng dẫn lần đầu

| | |
|---|---|
| Loại | Màn |
| Tính năng | FL-36 · OnDetour: OFL-06 |
| Giai đoạn | GĐ1 |
| Mã BRD | TR-ATP-03 |
| Backend | Không cần. Màn chạy hoàn toàn trên máy |
| Export | [`rd-70-huong-dan-lan-dau.png`](../exports/screens/rd-70-huong-dan-lan-dau.png) · [`rd-70-huong-dan-lan-dau@states.png`](../exports/screens/rd-70-huong-dan-lan-dau@states.png) |
| Bản chạy thử | [`prototype/index.html?man=70`](../prototype/index.html?man=70) · mã `../prototype/man-70.js` |

## Đi vào và đi ra
- Vào lần đầu: mở ứng dụng lần đầu trên máy, trước màn chào của RD-71.
- Vào lại: Tài khoản → Cài đặt → "Xem lại hướng dẫn" (RD-39).
- Ra khi mở lần đầu: "Bỏ qua" ở bất kỳ trang nào, hoặc "Bắt đầu" ở trang 3, đều sang màn chào RD-71.
- Ra khi mở từ Cài đặt: "Bỏ qua" hoặc "Bắt đầu" quay về Cài đặt.
- Đã xem hoặc đã bỏ qua thì lần mở ứng dụng sau không tự hiện lại.

## Bố cục
Từ trên xuống, ba trang vuốt ngang được, không có thanh điều hướng đáy:
- Nửa trên là ảnh điểm đến tràn viền. Ảnh của trang mới mở ra theo vòng tròn từ đúng điểm trên đường bay.
- Đường bay nét đứt nối ba điểm Đà Nẵng, Hội An, Vũng Tàu. Máy bay bay tới điểm của trang đang xem; đoạn đã qua tô đậm, nhãn tên điểm hiện dần.
- Góc trên: nút chữ "Bỏ qua".
- Khối chữ: nhãn nhỏ, tiêu đề lớn hiện từng chữ (phần sau tô màu nhấn), đoạn giải thích.
- Chân màn: bộ đếm "01 / 03" bên trái, nút chính tròn có mũi tên bên phải. Trình đọc màn hình đọc "Tiếp"; ở trang 3 nút giãn ra thành "Bắt đầu".

Nội dung ba trang:

| Trang | Ảnh, điểm | Nhãn | Tiêu đề | Đoạn giải thích |
|---|---|---|---|---|
| 1 | Bán đảo Sơn Trà, Đà Nẵng | Lên kế hoạch | Tạo chuyến đi trong vài bước | Chọn điểm đến, ngày đi, ngày về và tổng ngân sách. Các thông tin khác có thể bỏ trống. |
| 2 | Phố cổ, Hội An | So sánh | AI đề xuất tối đa 3 phương án | So sánh chi phí ước tính rồi chọn một phương án làm lịch trình. Bạn sửa được lịch trình bất cứ lúc nào. |
| 3 | Hải đăng, Vũng Tàu | Minh bạch | Thông tin thiếu được ghi rõ | Mọi số tiền là chi phí ước tính. Chỗ thiếu dữ liệu sẽ ghi "chưa xác định", "chưa gồm" hoặc nằm trong "Gợi ý chưa xếp giờ". |

Phần tô màu nhấn của tiêu đề: "vài bước", "3 phương án", "ghi rõ".

## Component
`Button` (nút chữ "Bỏ qua", nút chính "Tiếp"/"Bắt đầu").

Chưa có trong MASTER: trang vuốt có bộ đếm số trang; đường bay nét đứt có máy bay chạy theo; ảnh mở theo vòng tròn; tiêu đề hiện từng chữ.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Trang 1 | Ảnh Đà Nẵng, máy bay ở điểm đầu, "01 / 03" | "Tiếp", vuốt sang, "Bỏ qua" |
| Trang 2 | Ảnh Hội An, máy bay ở điểm giữa, "02 / 03" | "Tiếp", vuốt hai chiều, "Bỏ qua" |
| Trang 3 | Ảnh Vũng Tàu, máy bay ở điểm cuối, "03 / 03", nút ghi "Bắt đầu" | "Bắt đầu", vuốt về, "Bỏ qua" |
| Máy tắt hiệu ứng | Chuyển trang không trượt, ảnh và chữ hiện ngay, máy bay đứng tại điểm | Như trên |
| Mở từ Cài đặt | Giống mở lần đầu, luôn bắt đầu ở trang 1 | Xong thì quay về Cài đặt |

Màn không lấy dữ liệu máy chủ nên không có trạng thái đang tải, rỗng, lỗi, mất mạng.

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh ba trang | Ảnh có sẵn trong ứng dụng | Không có trường hợp thiếu |
| Chữ ba trang | Tệp chuỗi l10n | Không có trường hợp thiếu |
| Cờ "đã xem hướng dẫn" | Lưu trên máy (`shared_preferences`, cờ không nhạy cảm) | Chưa có cờ thì hiện hướng dẫn |

## Tiêu chí hiển thị
- Người dùng mở ứng dụng lần đầu → thấy trang 1 của hướng dẫn trước màn chào.
- Người dùng bấm "Bỏ qua" ở trang 2 → sang màn chào RD-71; mở lại ứng dụng không thấy hướng dẫn nữa.
- Người dùng bấm "Tiếp" ở trang 3 → nút đã đổi thành "Bắt đầu", bấm thì sang màn chào.
- Người dùng mở "Xem lại hướng dẫn" trong Cài đặt → thấy trang 1; bấm "Bỏ qua" thì quay về Cài đặt, không bị đăng xuất.
- Người dùng bật trình đọc màn hình → nghe "Trang 2 trên 3" và tiêu đề đọc liền một câu, không đọc từng chữ rời.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-70 | Tạo chuyến đi |
| RD-70b | Ba phương án |
| RD-70c | Thông tin thiếu |
| RD-70d | Xem lại từ Cài đặt |

## Ghi chú
- Phần "Xem lại từ Cài đặt" lấy từ OnDetour (OFL-06). FL-36 chỉ nói hướng dẫn lần đầu; mở lại từ Cài đặt là phần thêm, không cần backend.
- Câu chữ trang 3 dùng đúng nhãn ở MASTER §7. Đổi nhãn ở MASTER thì đổi cả ở đây.
- Mockup không nói cờ đã xem gắn với máy hay với tài khoản. Đề xuất gắn với máy vì hướng dẫn hiện trước khi đăng nhập; cần chốt khi viết task.
