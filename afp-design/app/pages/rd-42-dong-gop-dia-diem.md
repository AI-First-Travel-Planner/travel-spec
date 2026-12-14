# RD-42 · Đóng góp địa điểm

| | |
|---|---|
| Loại | Màn (hai màn: Đóng góp địa điểm và Đóng góp của tôi) |
| Tính năng | Không có FL · OnDetour: OFL-29 |
| Giai đoạn | Chưa xếp (ngoài Feature List) |
| Mã BRD | Không có |
| Backend | Chưa có. Contract chưa có gửi địa điểm mới, đọc link Google Maps, trạng thái xác minh, đề xuất sửa, báo đóng cửa |
| Export | [`rd-42-dong-gop-dia-diem.png`](../exports/screens/rd-42-dong-gop-dia-diem.png) · [`rd-42-dong-gop-dia-diem@states.png`](../exports/screens/rd-42-dong-gop-dia-diem@states.png) |
| Bản chạy thử | [`prototype/index.html?man=42`](../prototype/index.html?man=42) · mã `../prototype/man-42.js` |

## Đi vào và đi ra
- Vào: mục trong RD-39 Cài đặt; nút chữ "Đóng góp địa điểm" khi RD-04 không thấy kết quả; nút "+" ở Đóng góp của tôi. Đề xuất sửa và báo đóng cửa gửi từ RD-06 nằm ở thẻ Chỉnh sửa.
- Ra: gửi xong → Đóng góp của tôi. "Nơi này đã có trong ứng dụng" và "Mở địa điểm" → RD-06. "Tìm địa điểm" → RD-04.

## Bố cục
Màn Đóng góp địa điểm, từ trên xuống:
- Thanh trên: quay lại, tiêu đề "Đóng góp địa điểm" (sửa bài đang chờ thì "Sửa đóng góp").
- Khối mở đầu (không có khi sửa): "Biết một nơi hay mà ứng dụng chưa có? Thêm vào để mọi người cùng tới." và ba dòng có icon: "Dán link Google Maps của địa điểm", "Viết đánh giá và thêm ảnh", "Được ghi tên người đóng góp".
- "Link Google Maps": ô nhập, chữ mờ "https://maps.app.goo.gl/…", nút chữ "Dán" bên phải.
- Hai nút: "Kiểm tra link" (khoá khi ô trống) và nút chữ "Ghim bản đồ".
- Kết quả kiểm tra nằm ngay dưới, xem bảng trạng thái. Tìm thấy thì có bản đồ nhỏ ghim ở giữa và địa chỉ.
- "Tên địa điểm": chữ mờ "Ví dụ: Phở Cô Mai".
- "Loại" kèm "không bắt buộc": chip Ăn uống, Chỗ ở, Bãi biển, Điểm đến, Mua sắm, Tâm linh, Thiên nhiên, Giải trí. Chạm lại để bỏ chọn.
- "Đánh giá của bạn" kèm "không bắt buộc": ô chữ "Nơi này có gì hay? Nên đi giờ nào?" (1.000 ký tự); hàng sao cho từng mặt: Đồ ăn, Giá cả, Không gian, Dịch vụ. Chọn loại khác Ăn uống thì ẩn mặt Đồ ăn.
- "Ảnh" kèm "tối đa 3 ảnh": ảnh đã chọn có nút x "Bỏ ảnh {n}", ô "Thêm ảnh" mở tấm "Chọn ảnh", dòng phụ "Còn chọn được {n} ảnh".
- Dòng nhỏ "Đánh giá và ảnh chỉ hiện công khai sau khi địa điểm được xác minh."
- Chân màn: nút chính "Gửi đóng góp" (khi sửa: "Lưu thay đổi"). Chỉ bấm được khi link đã tìm thấy nơi hoặc đã ghim, và có tên.

Màn Đóng góp của tôi:
- Thanh trên: quay lại, "Đóng góp của tôi", nút "+" "Đóng góp địa điểm".
- Hai thẻ: "Địa điểm mới", "Chỉnh sửa", kèm số khi có.
- Mỗi dòng: ảnh hoặc icon loại, tên, địa chỉ (hoặc việc đã đề xuất, vd "Đề xuất sửa: Giờ mở cửa"), nhãn trạng thái: "Đang chờ xác minh", "Đã lên ứng dụng" (đề xuất sửa được nhận: "Đã cập nhật"), "Chưa nhận".
- Chạm dòng mở tấm chi tiết: tên, "Gửi {lúc}", nhãn, lý do chưa nhận nếu có, lời đánh giá, điểm từng mặt, ảnh.

## Component
`AppBar`, `TextField`, `Button`, `ChipGroup`, `RatingInput`, `MapView`, `Tabs`, `ListRow`, `BottomSheet`, `Banner`, `Snackbar`, `StateView`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: nhãn trạng thái xác minh, ô chọn ảnh tối đa 3, màn ghim bản đồ toàn màn, hàng sao theo từng mặt.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mở lần đầu (RD-42) | Khối mở đầu, ô link trống, nút gửi khoá | Dán link hoặc ghim |
| Đang kiểm tra | "Đang kiểm tra link…" | Chờ |
| Tìm thấy (RD-42b) | "Đã tìm thấy địa điểm.", bản đồ nhỏ, địa chỉ; tên điền sẵn | Sửa tên, gửi |
| Link dùng được, thiếu tên | "Link dùng được, nhưng chưa đọc được tên. Bạn điền giúp nhé." | Điền tên |
| Sẵn sàng gửi (RD-42c) | Đủ tên, có đánh giá, sao, ảnh | "Gửi đóng góp": snackbar "Đã gửi. Cảm ơn bạn" |
| Link không đúng (RD-42d) | "Đây không phải link địa điểm của Google Maps. Trong Google Maps, mở địa điểm, chọn Chia sẻ rồi Sao chép." | Sửa link |
| Nơi đã có (RD-42e) | "Nơi này đã có trong ứng dụng." và dòng nơi đó có mũi tên; "Thông tin chưa đúng? Mở địa điểm, chạm dấu ba chấm để đề xuất sửa." Nút gửi khoá | Mở RD-06 |
| Đã gửi nơi này | "Bạn đã gửi {tên}, đang chờ xác minh." Nút gửi khoá | Không có |
| Ghim trên bản đồ (RD-42f) | Bản đồ toàn màn, ghim cố định giữa màn, thanh trên có tên thành phố, "Kéo bản đồ để đưa ghim tới đúng chỗ" | "Ghim ở đây": dòng "Đã ghim vị trí." |
| Đóng góp của tôi rỗng (RD-42g) | "Chưa có đóng góp nào", "Dán link Google Maps của một nơi bạn thích để bắt đầu." | "Đóng góp địa điểm" |
| Chỉnh sửa rỗng | "Chưa có chỉnh sửa nào", "Thấy giờ mở cửa hay địa chỉ chưa đúng? Mở địa điểm, chạm dấu ba chấm để đề xuất sửa." | "Tìm địa điểm" |
| Có đóng góp (RD-42h), chỉnh sửa (RD-42i) | Danh sách có nhãn trạng thái | Mở chi tiết |
| Một đóng góp đang chờ (RD-42j) | Tấm chi tiết | "Rút lại" (chữ đỏ): snackbar "Đã rút lại" có Hoàn tác. "Sửa" mở lại biểu mẫu, gửi xong: "Đã lưu thay đổi" |
| Đã lên, chưa nhận | Đã lên: "Mở địa điểm". Chưa nhận: lý do, vd "Link không còn mở được nên chưa xác minh được nơi này." | "Mở địa điểm" hoặc "Đóng góp nơi khác" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6; lỗi khi gửi giữ nguyên chữ và ảnh đã nhập | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tên, địa chỉ, toạ độ đọc từ link | Chưa có trong contract | Thiếu tên: người dùng điền. Thiếu địa chỉ: "Địa chỉ: chưa xác định" |
| Kiểm tra nơi đã có | So với `Place` của sáu điểm đến; endpoint so trùng chưa có trong contract | Không chặn gửi |
| Danh sách đóng góp, trạng thái, lý do | Chưa có trong contract | Rỗng theo bảng trạng thái |
| Đề xuất sửa, báo đóng cửa từ RD-06 | Chưa có trong contract | Không có |

## Tiêu chí hiển thị
- Người dùng dán link không phải Google Maps → thấy cách lấy đúng link, nút gửi vẫn khoá.
- Người dùng dán link một nơi đã có → được dẫn sang trang nơi đó, không gửi trùng.
- Người dùng gửi đóng góp → đóng góp nằm đầu thẻ "Địa điểm mới" với nhãn "Đang chờ xác minh".
- Đóng góp đang chờ → sửa hoặc rút lại được; đã lên hoặc chưa nhận thì không sửa.
- Đánh giá và ảnh của đóng góp chưa xác minh → chưa ai khác thấy.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-42 | Mở lần đầu |
| RD-42b | Đã tìm thấy địa điểm |
| RD-42c | Viết đánh giá, sẵn sàng gửi |
| RD-42d | Link không đúng |
| RD-42e | Nơi đã có trong ứng dụng |
| RD-42f | Ghim trên bản đồ |
| RD-42g | Đóng góp của tôi, chưa có gì |
| RD-42h | Đóng góp của tôi |
| RD-42i | Chỉnh sửa đã gửi |
| RD-42j | Một đóng góp đang chờ |

## Ghi chú
- Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng.
- Đọc link Google Maps phải qua Backend; app không gọi thẳng dịch vụ ngoài (rule 09), ngoại lệ chỉ có ADR-E05, E06.
- Cần quy trình xác minh và người xác minh; chưa có ở BRD và trang quản trị.
- Ảnh tải lên cần nơi lưu ảnh và khai Data safety.
