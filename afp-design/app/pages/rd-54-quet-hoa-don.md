# RD-54 · Quét hoá đơn

| | |
|---|---|
| Loại | Tấm trượt chọn ảnh, màn máy ảnh, màn đang đọc; kết quả hiện trên đầu biểu mẫu Thêm chi tiêu (RD-22) |
| Tính năng | FL-28 · OnDetour: OFL-36 |
| Giai đoạn | GĐ2 |
| Mã BRD | BR-ATP-90; FR-ATP-90, 91, 92; BRULE-ATP-30 |
| Backend | Chưa có. Đọc hoá đơn từ ảnh và lưu ảnh hoá đơn chưa có endpoint |
| Export | [`rd-54-quet-hoa-don.png`](../exports/screens/rd-54-quet-hoa-don.png) · [`rd-54-quet-hoa-don@states.png`](../exports/screens/rd-54-quet-hoa-don@states.png) |
| Bản chạy thử | [`prototype/index.html?man=54`](../prototype/index.html?man=54) · mã `../prototype/man-54.js` |

## Đi vào và đi ra

- Vào: nút "Quét hoá đơn" ở chân biểu mẫu Thêm chi tiêu (RD-22); mục "Quét hoá đơn" trong nút "+" của lịch trình chuyến đang đi (RD-63), khi đó biểu mẫu mở trước rồi mới tới bảng chọn ảnh.
- Ra: đọc xong về biểu mẫu Thêm chi tiêu với các ô đã điền. Đóng bảng chọn, máy ảnh hoặc bấm "Huỷ", "Tự nhập" đều về biểu mẫu, giữ những gì đã gõ.

## Bố cục

Tấm "Chọn ảnh hoá đơn": lưới ảnh, ô đầu là nút máy ảnh "Chụp ảnh", sau đó là ảnh trong máy.

Màn máy ảnh (nền xanh đậm, toàn màn):
- Nút đóng ở góc trái trên.
- Khung ngắm có bốn góc đánh dấu, dưới là câu "Đặt trọn hoá đơn vào khung".
- Chân: nút chọn ảnh từ máy, nút chụp tròn ở giữa.

Màn đang đọc:
- Ảnh hoá đơn lớn trong khung, có vệt quét chạy qua.
- Dưới ảnh: "Đang đọc hoá đơn", nút chữ "Huỷ".

Kết quả, nằm trên đầu biểu mẫu Thêm chi tiêu, trên ô Số tiền:
- Đọc được: icon, "Đã điền từ hoá đơn", dòng phụ "Kiểm tra lại trước khi lưu."
- Người dùng đã gõ số khác số trên hoá đơn: "Hoá đơn ghi {x} ₫", dòng phụ "Số bạn nhập đang được giữ.", nút "Dùng số này".
- Không đọc được tổng tiền: icon cảnh báo, "Chưa đọc được số tiền", dòng phụ "Bạn nhập giúp nhé." Con trỏ đặt vào ô Số tiền.
- Mục "Hoá đơn" của biểu mẫu có ảnh vừa quét, nút "Xem ảnh hoá đơn" mở tấm "Ảnh hoá đơn" với ảnh lớn.

Ô được điền từ hoá đơn: số tiền (tổng), mô tả (tên nơi bán), nhóm chi phí, ngày chi (ngày in trên hoá đơn, nếu nằm trong chuyến). Chỉ điền ô còn trống, hoặc ô do lần quét trước điền mà chưa ai sửa. Không tự lưu khoản chi.

## Component

`BottomSheet`, `IconButton`, `Button`, `Banner`, `MoneyField`, `Snackbar`.
Chưa có trong MASTER: màn máy ảnh có khung căn hoá đơn, màn đang đọc có vệt quét, khối kết quả quét có nút "Dùng số này", lưới chọn ảnh có ô chụp đầu tiên.

## Trạng thái

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chọn ảnh | Tấm "Chọn ảnh hoá đơn" | Chụp hoặc chọn một ảnh |
| Đang đọc | Ảnh lớn, vệt quét, "Đang đọc hoá đơn" | "Huỷ" về biểu mẫu, không điền gì |
| Đã điền | "Đã điền từ hoá đơn", "Kiểm tra lại trước khi lưu." | Sửa ô, rồi "Thêm chi tiêu" |
| Số đã gõ khác | "Hoá đơn ghi {x} ₫", "Số bạn nhập đang được giữ." | "Dùng số này" thay số đã gõ |
| Chưa đọc được số tiền | "Chưa đọc được số tiền", "Bạn nhập giúp nhé."; ô Số tiền trống, các ô khác vẫn điền nếu đọc được | Gõ số tiền |
| Ảnh không có hoá đơn | Trên màn đọc: "Không thấy hoá đơn trong ảnh" | "Chọn ảnh khác", "Tự nhập" |
| Chưa cho dùng máy ảnh | Mockup chưa vẽ. Theo MASTER §5: xin quyền lúc bấm chụp, từ chối thì vẫn chọn ảnh có sẵn | Chọn ảnh |
| Lỗi, mất mạng khi đọc | Theo MASTER §6. Ảnh vẫn gắn vào khoản chi, người dùng tự nhập | Thử lại hoặc "Tự nhập" |

## Dữ liệu hiển thị

| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tổng tiền | Chưa có trong contract (kết quả đọc hoá đơn) | "Chưa đọc được số tiền", ô để trống, không điền 0 |
| Tên nơi bán làm mô tả | Chưa có trong contract | Giữ ô như cũ |
| Nhóm chi phí | Chưa có trong contract; một trong sáu nhóm của RD-22 | Giữ ô như cũ |
| Ngày trên hoá đơn | Chưa có trong contract | Giữ ngày đang chọn |
| Ảnh hoá đơn | Chưa có trong contract (lưu ảnh) | Chỉ giữ trên máy tới khi lưu khoản chi |

## Tiêu chí hiển thị

- Người dùng quét hoá đơn khi các ô còn trống → số tiền, mô tả, nhóm, ngày được điền; khoản chi chưa lưu cho tới khi bấm "Thêm chi tiêu".
- Người dùng đã gõ 300.000 ₫ rồi quét hoá đơn ghi 345.000 ₫ → ô vẫn là 300.000 ₫, khối kết quả có nút "Dùng số này".
- Hoá đơn không đọc được tổng → ô Số tiền để trống và có con trỏ, không hiện 0.
- Người dùng chọn ảnh không phải hoá đơn → thấy "Không thấy hoá đơn trong ảnh", chọn được ảnh khác hoặc tự nhập.
- Người dùng bấm "Huỷ" khi đang đọc → về biểu mẫu, các ô giữ nguyên.

## Mã khung trong mockup

| Mã | Khung |
|---|---|
| RD-54 | Chụp hoặc chọn ảnh |
| RD-54b | Chụp hoá đơn |
| RD-54c | Đang đọc |
| RD-54d | Đã điền, chờ kiểm tra |
| RD-54e | Chưa đọc được số tiền |
| RD-54f | Số đã gõ khác số trên hoá đơn |
| RD-54g | Ảnh không có hoá đơn |

## Ghi chú

- FL-28 có ghi khoản chi, không nói tới quét hoá đơn. Phần đọc ảnh hoá đơn lấy từ OnDetour (OFL-36), ngoài mô tả FL-28: cần phiếu CR trước khi dựng.
- Đọc ảnh phải đi qua Backend, app không gọi thẳng dịch vụ AI hay dịch vụ đọc ảnh. Ảnh hoá đơn gửi lên phải khai Data safety.
- Kết quả đọc là gợi ý: người dùng kiểm tra rồi tự lưu (MASTER §1, nguyên tắc 1).
- Mockup đánh dấu kết quả bằng icon lấp lánh; MASTER §1 nói không dùng icon lấp lánh cho nội dung AI. Cần chốt khi viết task.
