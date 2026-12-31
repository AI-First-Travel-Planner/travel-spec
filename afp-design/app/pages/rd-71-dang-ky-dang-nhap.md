# RD-71 · Đăng ký, đăng nhập

| | |
|---|---|
| Loại | Màn (bốn màn: Màn chào, Đăng ký, Đăng nhập, Hoàn tất đăng ký) kèm tấm trượt chọn tài khoản Google |
| Tính năng | FL-01, FL-31 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08, 111; BRULE-ATP-41; NFR-ATP-01, 03, 05, 06, 07; TR-ATP-04 |
| Backend | Có. `GET /api/app/v1/account/legal`, `POST /api/app/v1/account/me`, `GET /api/app/v1/account/me`. Tạo danh tính, đăng nhập, khoá 15 phút do nhà cung cấp danh tính xử lý, không qua Backend. Riêng số điện thoại: `POST /api/app/v1/account/phone-registrations`, `POST /api/app/v1/account/sessions` ⟨Δ 30/12 TASK-173⟩ |
| Export | [`rd-71-dang-ky-dang-nhap.png`](../exports/screens/rd-71-dang-ky-dang-nhap.png) · [`rd-71-dang-ky-dang-nhap@states.png`](../exports/screens/rd-71-dang-ky-dang-nhap@states.png) |
| Bản chạy thử | [`prototype/index.html?man=71`](../prototype/index.html?man=71) · mã `../prototype/man-71.js` |

## Đi vào và đi ra
- Vào Màn chào: sau RD-70 lần đầu; khi chưa đăng nhập; sau khi đăng xuất hoặc xoá tài khoản (RD-74).
- Vào Đăng nhập khi phiên hết hạn: từ bất kỳ màn nào đang dùng. Đăng nhập lại thì quay về đúng màn trước đó.
- Ra sau đăng ký bằng email: RD-72 "Kiểm tra hộp thư của bạn".
- Ra sau đăng nhập hoặc hoàn tất đăng ký bằng Google: Trang chủ RD-01.
- "Quên mật khẩu?" mở RD-72. Hai liên kết điều khoản và chính sách mở trang xem trong ứng dụng (RD-47).

## Bố cục
Màn chào, từ trên xuống:
- Ảnh Hội An lớn có La Cà vẫy tay.
- Tiêu đề "Lập lịch trình du lịch trong nước với AI."
- Nút viền có chữ G bốn màu "Tiếp tục với Google".
- Nút chính "Đăng ký bằng email".
- Dòng "Đã có tài khoản? Đăng nhập".
- Chân màn: liên kết "Chính sách quyền riêng tư".

Đăng ký, Đăng nhập, Hoàn tất đăng ký dùng chung khung:
- Thanh trên chỉ có nút quay lại (Hoàn tất đăng ký dùng nút đóng). Không có thanh điều hướng đáy.
- Đầu trang nền trời có đường chấm, tiêu đề lớn, câu phụ, La Cà đứng bên phải.
- Ô nhập, rồi nút chính ngay dưới ô nhập; dòng chuyển sang màn kia nằm ở đáy.

Đăng ký: tiêu đề "Đăng ký", câu phụ "Tạo tài khoản để lưu lịch trình của bạn."
- Ô "Email hoặc số điện thoại" (icon phong thư), gợi ý "Nhập email hoặc số điện thoại", bàn phím email. App tự nhận ra số: chuỗi chỉ gồm chữ số và `+ . - ( )` khoảng trắng là số điện thoại, còn lại là email. ⟨Δ 30/12 TASK-173⟩ Ô "Mật khẩu" (icon ổ khoá, nút mắt "Hiện mật khẩu"/"Ẩn mật khẩu"), gợi ý dưới ô "Tối thiểu 8 ký tự."
- Ô đồng ý, không tích sẵn: "Tôi xác nhận đã đủ 18 tuổi và đồng ý với Điều khoản sử dụng và việc xử lý dữ liệu cá nhân theo Chính sách quyền riêng tư." Hai cụm "Điều khoản sử dụng" và "Chính sách quyền riêng tư" là liên kết.
- Nút chính "Tạo tài khoản". Đáy: "Đã có tài khoản? Đăng nhập".

Đăng nhập: tiêu đề "Đăng nhập", câu phụ "Chào mừng bạn quay lại."
- Ô "Email hoặc số điện thoại" như màn Đăng ký ⟨Δ 30/12 TASK-173⟩, ô "Mật khẩu" có nút mắt. Liên kết phải "Quên mật khẩu?".
- Nút chính "Đăng nhập". Lỗi chung hiện ngay dưới nút.
- Gạch chia "hoặc", nút "Tiếp tục với Google". Đáy: "Chưa có tài khoản? Đăng ký".

Hoàn tất đăng ký (Google lần đầu): tiêu đề "Hoàn tất đăng ký".
- Câu "Bạn đang đăng ký bằng tài khoản Google {email}."
- Ô đồng ý như màn Đăng ký. Nút chính "Tạo tài khoản", nút chữ "Huỷ".

Nhập mã xác minh (RD-71j, chỉ khi dùng số điện thoại) ⟨Δ 30/12 TASK-173⟩: khung chung có nút quay lại, tiêu đề "Nhập mã xác minh", không câu phụ, La Cà bên phải.
- Câu "Mã gồm 6 số đã gửi tới {số vừa nhập, dạng 090 123 4567}." Hiện đủ số để người dùng soát lại.
- Ô "Mã xác minh" (icon tin nhắn), bàn phím số, tối đa 6 số, nhận gợi ý mã từ bàn phím. Đủ 6 số thì tự xác nhận.
- Nút chính "Xác nhận". Dưới là nút chữ "Gửi lại mã"; trong 60 giây đầu khoá và ghi "Gửi lại mã sau {n} giây".

Tấm trượt "Chọn tài khoản Google": danh sách tài khoản, mỗi dòng ảnh đại diện, tên, email. Trên máy thật đây là bảng chọn của Google.

## Component
`Button`, `TextField`, `Checkbox`, `BottomSheet`, `Banner`, `Snackbar`, `Mascot`, `AppBar`.

Chưa có trong MASTER: nút "Tiếp tục với Google" theo hướng dẫn thương hiệu Google; khung đầu trang nền trời có La Cà dùng chung cho các màn tài khoản.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Thiếu hoặc sai ô (đăng ký) | Lỗi đỏ dưới từng ô, con trỏ nhảy tới ô lỗi đầu tiên: "Nhập email hoặc số điện thoại." ⟨Δ 30/12 TASK-173⟩, "Email không đúng định dạng.", "Nhập mật khẩu.", "Mật khẩu cần tối thiểu 8 ký tự." | Sửa ô; gõ lại thì lỗi ô đó mất |
| Số sai ⟨Δ 30/12 TASK-173⟩ | "Số điện thoại không đúng định dạng."; số có `+` mà không phải +84: "Hiện chỉ hỗ trợ số điện thoại Việt Nam." | Sửa ô |
| Đang kiểm mã, tạo tài khoản ⟨Δ 30/12 TASK-173⟩ | Nút chính quay, ô mã và nút quay lại khoá | Đợi |
| Đã xác minh số nhưng chưa tạo được tài khoản ⟨Δ 30/12 TASK-173⟩ | Ô mã khoá, câu trên ô: "Đã xác minh số {số}.", ẩn "Gửi lại mã", nút chính là "Thử lại" | "Thử lại", không cần mã mới |
| Tên, mật khẩu quá dài, khi dùng số ⟨Δ 30/12 TASK-173⟩ | "Tên tối đa 50 ký tự." · "Mật khẩu cần từ 8 đến 128 ký tự." | Sửa ô |
| Không gửi được mã ⟨Δ 30/12 TASK-173⟩ | "Chưa gửi được mã. Vui lòng thử lại sau." | Bấm lại |
| Xin mã mới quá sớm sau khi mã cũ đã dùng ⟨Δ 30/12 TASK-173⟩ | Dưới ô số: "Đợi {n} giây rồi lấy mã mới." | Đợi |
| Mã sai ⟨Δ 30/12 TASK-173⟩ | Dưới ô mã: "Mã chưa đúng. Kiểm tra lại tin nhắn."; chưa đủ số: "Nhập đủ 6 số."; lỗi khác: "Chưa kiểm được mã. Vui lòng thử lại." | Nhập lại |
| Lần xác minh hết hiệu lực ⟨Δ 30/12 TASK-173⟩ | Về Đăng ký, snackbar "Lần xác minh đã hết hiệu lực. Hãy lấy mã mới." | Lấy mã mới |
| Tạo xong nhưng chưa vào được app ⟨Δ 30/12 TASK-173⟩ | Về Đăng nhập, điền sẵn số: "Đã tạo tài khoản. Hãy đăng nhập." | Đăng nhập |
| Mã hết hạn ⟨Δ 30/12 TASK-173⟩ | Dưới ô mã: "Mã đã hết hạn. Hãy gửi lại mã." | "Gửi lại mã" |
| Gửi mã quá nhiều ⟨Δ 30/12 TASK-173⟩ | "Bạn đã yêu cầu quá nhiều mã. Vui lòng thử lại sau." | Đợi |
| Số đã có tài khoản (sau khi đúng mã) ⟨Δ 30/12 TASK-173⟩ | Về Đăng nhập, điền sẵn số, dưới nút: "Số này đã có tài khoản. Đăng nhập hoặc đặt lại mật khẩu." | Đăng nhập |
| Sai số hoặc mật khẩu ⟨Δ 30/12 TASK-173⟩ | Dưới nút Đăng nhập: "Số điện thoại hoặc mật khẩu chưa đúng." | Nhập lại |
| Sai mật khẩu 5 lần, tài khoản số ⟨Δ 30/12 TASK-173⟩ | "Bạn nhập sai nhiều lần. Vui lòng thử lại sau 15 phút." | Đợi |
| Email đã có tài khoản | Dưới ô Email: "Email này đã có tài khoản. Hãy đăng nhập hoặc dùng "Quên mật khẩu"." | Chuyển Đăng nhập |
| Chưa tích ô đồng ý | Ô đồng ý viền đỏ, dưới ô: "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." | Tích ô |
| Sai email hoặc mật khẩu | Dưới nút Đăng nhập: "Email hoặc mật khẩu không đúng." | Nhập lại |
| Sai mật khẩu 5 lần | "Bạn đã nhập sai mật khẩu 5 lần. Đăng nhập bằng mật khẩu tạm khoá 15 phút. Vui lòng thử lại sau." | Đợi, hoặc "Tiếp tục với Google", hoặc "Quên mật khẩu?" |
| Phiên hết hạn | Dải trên ô nhập: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." Email điền sẵn, không có nút quay lại | Đăng nhập, xong quay về màn trước |
| Tài khoản chưa hoàn tất đăng ký, gặp lúc đang dùng app ⟨Δ 01/01 TASK-175, Sang chốt⟩ | `403 ACCOUNT_NOT_REGISTERED` giữa phiên: mở thẳng trang Đăng nhập, ô trống, không có dải hết phiên | Đăng nhập, rồi tới Hoàn tất đăng ký nếu tài khoản chưa hoàn tất |
| Google, tài khoản mới | Mở Hoàn tất đăng ký | Tích ô rồi "Tạo tài khoản", hoặc "Huỷ" |
| Google, email đã đăng ký bằng mật khẩu nhưng chưa xác minh | Mở Đăng nhập, điền sẵn email, snackbar "Email này đã đăng ký bằng mật khẩu nhưng chưa xác minh. Hãy đăng nhập bằng email và mật khẩu trước." | Đăng nhập bằng mật khẩu |
| Huỷ ở bước chọn Google | Chỉ đóng bảng chọn, không báo lỗi | Không có |
| Đăng ký xong | Sang RD-72, snackbar "Đã gửi email xác minh tới {email}" | Không có |
| Điều khoản đã đổi | `409 ACCOUNT_TERMS_VERSION_OUTDATED`: "Điều khoản đã được cập nhật, vui lòng xem lại." Mockup không vẽ | Tải lại điều khoản, tích lại ô |
| Đang gửi | Nút chính quay vòng, gửi một lần. Mockup không vẽ | Không có |
| Lỗi, mất mạng | Theo MASTER §6. Dữ liệu đã nhập giữ nguyên | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Liên kết Điều khoản, Chính sách | `GET /account/legal` → `termsUrl`, `privacyPolicyUrl` | Chưa tải được thì tải lại khi bấm liên kết hoặc "Tạo tài khoản"; vẫn lỗi thì theo MASTER §6 |
| Phiên bản điều khoản gửi kèm | `GET /account/legal` → `termsVersion`, gửi ở `POST /account/me` `consent.termsVersion` | Không gửi khi chưa có |
| Ô đồng ý | `POST /account/me` `consent.accepted = true` | Bỏ tích thì không gọi, xoá danh tính vừa tạo trên máy |
| Email trong Hoàn tất đăng ký | Từ tài khoản Google vừa chọn | Không có trường hợp thiếu |
| Đã có tài khoản ứng dụng chưa | `GET /account/me`; `403 ACCOUNT_NOT_REGISTERED` thì mở Hoàn tất đăng ký | Không có |
| Phiên hết hạn | `401 AUTH_TOKEN_EXPIRED` sau một lần làm mới không được | Không có |

## Tiêu chí hiển thị
- Người dùng bấm "Tạo tài khoản" khi email sai định dạng và chưa tích ô → thấy lỗi dưới ô Email và dưới ô đồng ý cùng lúc, con trỏ ở ô Email.
- Người dùng nhập sai mật khẩu lần thứ 5 → thấy câu khoá 15 phút, nút "Tiếp tục với Google" vẫn dùng được.
- Người dùng đăng nhập Google lần đầu → phải tích ô 18+ ở Hoàn tất đăng ký mới vào được Trang chủ.
- Người dùng đang xem Chuyến đi của tôi thì phiên hết hạn → đăng nhập lại và quay về đúng Chuyến đi của tôi, dữ liệu không mất.
- Người dùng bấm nút mắt → mật khẩu hiện chữ, con trỏ vẫn ở ô Mật khẩu.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-71 | Màn chào |
| RD-71b | Đăng ký bằng email |
| RD-71c | Thiếu thông tin |
| RD-71d | Đăng nhập |
| RD-71e | Sai mật khẩu 5 lần |
| RD-71f | Phiên đăng nhập hết hạn |
| RD-71g | Chọn tài khoản Google |
| RD-71h | Hoàn tất đăng ký bằng Google |
| RD-71j | Nhập mã xác minh (chưa có trong export, dựng theo mô tả ở mục Bố cục) ⟨Δ 30/12 TASK-173⟩ |

## Ghi chú
- Số điện thoại theo `account-api.md` v1.2 §2.11, §2.12: mã SMS chỉ gửi lúc đăng ký (và quên mật khẩu, RD-72); đăng nhập dùng số và mật khẩu, không gửi SMS. Trước khi đúng mã, app không cho biết số đã có tài khoản. Đăng ký xong bằng số vào thẳng Trang chủ, không qua RD-72. ⟨Δ 30/12 TASK-173⟩
- Kiểm email trùng, độ dài mật khẩu, khoá 15 phút sau 5 lần sai là việc giữa ứng dụng và nhà cung cấp danh tính (`account-api.md` §1.1, CQ-AC-01). Câu chữ trên màn giữ như mockup, mã lỗi lấy từ nhà cung cấp danh tính.
- Đăng xuất và xoá tài khoản đưa về Màn chào, theo DANH-MUC; nút nằm ở RD-39 và RD-74.
- Email trong bản chạy thử là dữ liệu minh hoạ `@example.com`.
