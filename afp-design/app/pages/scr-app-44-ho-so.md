# SCR-APP-44 · Hồ sơ

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-75, 76 |
| Tính năng | FL2-46, 47 |
| Backend | Có. Đọc và lưu `/account/me/travel-profile`. Tên hiển thị, ảnh đại diện chưa có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Tài khoản: nút bút cạnh tên mở Hồ sơ; thẻ "Sở thích du lịch" mở Hồ sơ kèm sẵn bảng chọn sở thích.
- Ra: Quay lại: Tài khoản, tên, ảnh và nhãn sở thích đổi theo.

## Bố cục
Từ trên xuống:
- Trên cùng: ảnh đại diện lớn ở giữa có nút máy ảnh, dưới là tên kèm bút, rồi email. Email chỉ xem. Chưa có tên thì hiện "Thêm tên của bạn".
- Thẻ "Sở thích du lịch": cả thẻ là một nút, hiện nhãn đã chọn và chữ "Sửa". Chưa chọn thì có câu gợi ý "Biển, ẩm thực, chụp ảnh" và chữ "Thêm".
- Thẻ bốn dòng, mỗi dòng có giá trị đang dùng hoặc chữ "Thêm": Đi lại, Kiểu đi, Ngân sách, Tuổi. Cuối màn: "Điền sẵn khi bạn tạo chuyến mới."
- Bấm mục nào thì mở bảng dưới chỉ sửa mục đó. Màn không có nút Lưu chung.
- **Tên của bạn**: một ô, tối đa 40 ký tự, câu "Bạn đi cùng và Cộng đồng thấy tên này.", nút "Lưu".
- **Ảnh của bạn**: "Chọn ảnh trong điện thoại"; đang có ảnh thì thêm "Dùng hình nón lá". Chọn xong là lưu.
- **Bạn thích gì?**: 8 nhóm như Biểu mẫu chuyến đi, chọn nhiều, nút "Lưu".
- **Bạn hay đi lại bằng gì?**: Đi bộ, Xe máy, Taxi và xe công nghệ, Ô tô cá nhân. **Bạn thích đi kiểu nào?**: Tiết kiệm, Cân bằng, Thoải mái. Chọn một là lưu ngay; đang có lựa chọn thì có nút "Bỏ chọn".
- **Ngân sách mỗi chuyến**: ô tiền lớn, câu "Để trống nếu chưa chắc." **Tuổi của bạn**: ô số lớn, câu "Chỉ mình bạn thấy. Để trống cũng được." Cả hai có nút "Lưu".

## Component
`AppBar`, `Avatar`, `ListRow`, `BottomSheet`, `ChipGroup`, `MoneyField`, `TextField`, `Button`, `Snackbar`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương ảnh, tên, email và hai thẻ | Quay lại vẫn dùng được |
| Người mới, chưa có gì | Hình nón lá, "Thêm tên của bạn", các mục hiện "Thêm" | Bấm mục muốn điền |
| Đang lưu | Nút "Lưu" có vòng quay và chữ "Đang lưu"; bấm thêm không gửi lần hai | Không có |
| Đã lưu | Bảng đóng, thông báo "Đã lưu", dòng vừa sửa có giá trị mới | Không có |
| Lỗi nhập | Tại ô: "Nhập tên của bạn.", "Ngân sách phải lớn hơn 0." hoặc "Tuổi chưa hợp lệ. Nhập từ 18 đến 120." | Sửa ô, lỗi tự mất |
| Đóng bảng khi chưa lưu | Bảng đóng, giá trị cũ giữ nguyên, không hỏi lại | Mở lại mục đó |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Hồ sơ | `age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport` | `null` thì hiện "Thêm" |
| Email | `email` | Không áp dụng |

## Tiêu chí hiển thị
- Người dùng lưu một mục → các mục khác của hồ sơ giữ nguyên.
- Người dùng lưu hồ sơ → các chuyến và lịch đã có không đổi.
- Người dùng tạo chuyến mới → biểu mẫu điền sẵn theo hồ sơ, sửa ở chuyến không làm đổi hồ sơ.
- Người dùng bỏ chọn hết sở thích hoặc xoá trống ngân sách, tuổi → lưu được, gửi `null`.
- Người dùng bấm "Chọn ảnh trong điện thoại" → mở bảng chọn ảnh của Android, app không xin quyền thư viện ảnh.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-44 | Khung chính |
| SCR-APP-44b | Người mới, chưa có gì |
| SCR-APP-44c | Đổi tên |
| SCR-APP-44d | Chưa nhập tên |
| SCR-APP-44e | Đổi ảnh |
| SCR-APP-44f | Chọn sở thích |
| SCR-APP-44g | Chọn cách đi lại |
| SCR-APP-44h | Chọn kiểu đi |
| SCR-APP-44i | Nhập ngân sách |
| SCR-APP-44j | Tuổi chưa hợp lệ |
| SCR-APP-44k | Đã lưu |
| SCR-APP-44l | Đang tải |

## Ghi chú
- `PUT` ghi đè cả hồ sơ, nên lưu một mục vẫn phải gửi đủ năm trường.
- Tên và ảnh vẽ trước, chờ backend (DQ-30). Ảnh JPG hoặc PNG dưới 5 MB là đề xuất, chưa chốt.
- Contract còn nhận máy bay, tàu, xe khách ở `preferredTransport`. Màn này chỉ cho chọn phương tiện đi lại tại điểm đến; gặp ba giá trị kia thì hiện tên phương tiện, không tự xoá.
