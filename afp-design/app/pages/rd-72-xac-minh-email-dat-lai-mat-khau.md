# RD-72 · Xác minh email, đặt lại mật khẩu

| | |
|---|---|
| Loại | Màn (Kiểm tra hộp thư, Quên mật khẩu, Đã gửi liên kết) kèm dải nhắc và hai trang web mở từ email |
| Tính năng | FL-01 |
| Giai đoạn | GĐ1 |
| Mã BRD | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08, 111; BRULE-ATP-41 |
| Backend | Có. `POST /api/app/v1/account/me/email-verification`, `POST /api/app/v1/account/password-reset-requests`, `GET /api/app/v1/account/me` (trạng thái xác minh). Hai trang web là trang hành động của nhà cung cấp danh tính (`account-api.md` §2.10) |
| Export | [`rd-72-xac-minh-email-dat-lai-mat-khau.png`](../exports/screens/rd-72-xac-minh-email-dat-lai-mat-khau.png) · [`rd-72-xac-minh-email-dat-lai-mat-khau@states.png`](../exports/screens/rd-72-xac-minh-email-dat-lai-mat-khau@states.png) |
| Bản chạy thử | [`prototype/index.html?man=72`](../prototype/index.html?man=72) · mã `../prototype/man-72.js` |

## Đi vào và đi ra
- Kiểm tra hộp thư: ngay sau "Tạo tài khoản" bằng email ở RD-71. "Tiếp tục" sang Trang chủ RD-01.
- Dải nhắc xác minh: đầu danh sách Chuyến đi của tôi (RD-11) và Cài đặt (RD-39), khi email chưa xác minh.
- Quên mật khẩu: từ "Quên mật khẩu?" ở Đăng nhập RD-71. Email đã gõ ở Đăng nhập được điền sẵn.
- Đã gửi liên kết: "Về đăng nhập" quay về Đăng nhập RD-71.
- Trang web xác minh và trang web đặt mật khẩu mới: mở bằng trình duyệt từ liên kết trong email, không mở ứng dụng.

## Bố cục
Kiểm tra hộp thư, từ trên xuống, không có thanh điều hướng đáy:
- Giữa màn: icon máy bay giấy trong vòng tròn, tiêu đề "Kiểm tra hộp thư của bạn".
- Câu "Chúng tôi đã gửi email xác minh tới {email}. Bạn vẫn dùng đầy đủ ứng dụng trong lúc chưa xác minh."
- Chân màn: nút chính "Tiếp tục", nút chữ "Gửi lại email xác minh", nút chữ có icon phong thư "Mở ứng dụng email".

Dải nhắc xác minh (đầu RD-11 và RD-39):
- Câu "Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được."
- Nút viền "Gửi lại email". Dải không có nút đóng; xác minh xong thì tự mất.

Quên mật khẩu (khung chung của RD-71, có nút quay lại):
- Tiêu đề "Quên mật khẩu". Câu "Nhập email hoặc số điện thoại của bạn." ⟨Δ 30/12 TASK-174⟩
- Ô "Email hoặc số điện thoại". Lỗi đỏ dưới ô khi có. ⟨Δ 30/12 TASK-174⟩
- Nút chính "Tiếp tục" ⟨Δ 30/12 TASK-174⟩. Email thì gửi liên kết như trước. Số thì gửi mã SMS và mở Nhập mã xác minh (RD-71j).

Đặt mật khẩu mới trong app (RD-72j, sau khi đúng mã) ⟨Δ 30/12 TASK-174⟩: khung chung của RD-71, có nút quay lại, tiêu đề "Đặt mật khẩu mới".
- Câu "Cho tài khoản {số dạng 090 123 4567}."
- Ô "Mật khẩu mới" có nút mắt, gợi ý dưới ô "Tối thiểu 8 ký tự."; ô "Nhập lại mật khẩu mới".
- Nút chính "Lưu mật khẩu mới". Xong thì vào thẳng Trang chủ, snackbar "Đã đặt mật khẩu mới".

Đã gửi liên kết (cùng khung với Kiểm tra hộp thư):
- Tiêu đề "Đã gửi liên kết". Câu "Đã gửi liên kết đặt lại mật khẩu tới {email}. Mở email và làm theo hướng dẫn."
- Nút chính "Về đăng nhập", nút chữ "Gửi lại", nút chữ "Mở ứng dụng email".

Email (mockup vẽ hộp thư giả để bấm hết luồng):
- Email xác minh: người gửi "Lịch trình AI", tiêu đề "Xác minh email của bạn", câu "Bấm nút bên dưới để xác minh email cho tài khoản của bạn.", nút "Xác minh email".
- Email đặt lại: tiêu đề "Đặt lại mật khẩu", câu "Bạn vừa yêu cầu đặt lại mật khẩu. Nếu không phải bạn, hãy bỏ qua email này.", nút "Đặt mật khẩu mới".

Trang web (thanh trình duyệt có nút đóng, tên trang và địa chỉ):
- Xác minh xong: icon tích, "Đã xác minh email", "Email {email} đã được xác minh. Bạn có thể quay lại ứng dụng."
- Đặt mật khẩu mới: tiêu đề "Đặt mật khẩu mới", "Cho tài khoản {email che một phần}." Ô "Mật khẩu mới" có nút mắt, gợi ý "Tối thiểu 8 ký tự."; ô "Nhập lại mật khẩu mới"; nút chính "Lưu mật khẩu mới".

## Component
`Button`, `TextField`, `Banner` (dải nhắc xác minh), `Snackbar`, `StateView` (khối icon, tiêu đề, câu ở giữa màn), `BottomSheet` (hộp thư giả trong bản chạy thử).

Chưa có trong MASTER: khung trang web mở từ email.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Gửi lại email xác minh | Snackbar "Đã gửi lại email xác minh tới {email}." | Không có |
| Email đã xác minh khi bấm gửi lại | `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`: dải nhắc mất, snackbar "Email đã được xác minh." Mockup không vẽ | Không có |
| Gửi quá nhiều lần | `429 COMMON_RATE_LIMITED`. Mockup không vẽ, câu theo MASTER §6 | Thử lại sau |
| Không gửi được email | `503 ACCOUNT_EMAIL_SEND_FAILED`: "Chưa gửi được email, vui lòng thử lại." Mockup không vẽ | Thử lại |
| Quên mật khẩu, ô trống hoặc sai | "Nhập email hoặc số điện thoại." ⟨Δ 30/12 TASK-174⟩ · "Email không đúng định dạng." · "Số điện thoại không đúng định dạng." | Sửa ô |
| Email chưa có tài khoản | Dưới ô: "Email này chưa có tài khoản." | Sửa email |
| Tài khoản chỉ có Google | Dưới ô: "Tài khoản này đăng nhập bằng Google nên không có mật khẩu. Hãy chọn "Tiếp tục với Google"." kèm nút "Tiếp tục với Google" | Đăng nhập Google |
| Email chưa xác minh | Dưới ô: "Email này chưa được xác minh nên chưa đặt lại mật khẩu được. Hãy mở email xác minh chúng tôi đã gửi khi bạn đăng ký." | Mở email xác minh |
| Số chưa có tài khoản (sau khi đúng mã) ⟨Δ 30/12 TASK-174⟩ | Về Quên mật khẩu, dưới ô: "Số này chưa có tài khoản." | Sửa số, hoặc về Đăng ký |
| Lần xác minh hết hiệu lực trước khi lưu ⟨Δ 30/12 TASK-174⟩ | Về Quên mật khẩu, giữ số: "Lần xác minh đã hết hiệu lực. Hãy lấy mã mới." | Lấy mã mới |
| Đã lưu nhưng chưa vào được app ⟨Δ 30/12 TASK-174⟩ | Về Đăng nhập, điền sẵn số: "Hãy đăng nhập bằng mật khẩu mới. Nếu chưa được, đặt lại lần nữa." | Đăng nhập |
| Mật khẩu mới sai (app) ⟨Δ 30/12 TASK-174⟩ | Như bốn câu ở dòng "Web: mật khẩu mới sai", thêm "Mật khẩu cần từ 8 đến 128 ký tự." khi quá dài | Sửa ô |
| Xin mã mới quá sớm sau khi mã cũ đã dùng ⟨Δ 30/12 TASK-174⟩ | Dưới ô: "Đợi {n} giây rồi lấy mã mới." | Đợi |
| Gửi lại liên kết | Snackbar "Đã gửi lại liên kết tới {email}" | Không có |
| Web: email đã xác minh từ trước | "Email đã được xác minh", "Email này đã được xác minh trước đó." | Đóng trang |
| Web: mật khẩu mới sai | "Nhập mật khẩu mới." · "Mật khẩu cần tối thiểu 8 ký tự." · "Nhập lại mật khẩu mới." · "Hai mật khẩu chưa giống nhau." | Sửa ô |
| Web: đặt xong | Icon tích, "Đã đặt mật khẩu mới", "Đã đặt mật khẩu mới. Mở ứng dụng và đăng nhập bằng mật khẩu mới." | Đóng trang |
| Web: liên kết hết hạn hoặc đã dùng | Icon cảnh báo, "Liên kết không còn hiệu lực", "Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Mở ứng dụng, chọn "Quên mật khẩu?" để nhận liên kết mới." | Đóng trang |
| Đang gửi, lỗi, mất mạng | Theo MASTER §6. Email đã gõ giữ nguyên | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email ở Kiểm tra hộp thư | Email vừa đăng ký trên máy | Không có trường hợp thiếu |
| Hiện hay ẩn dải nhắc | `GET /account/me` → `emailVerification = unverified` | `verified` hoặc `not_required` thì không hiện |
| Lý do không đặt lại được | `POST /account/password-reset-requests` → `409` `details.reason`: `not_found`, `google_only`, `email_unverified` | Mã lạ thì câu lỗi chung MASTER §6 |
| Gửi lại email xác minh | `POST /account/me/email-verification` → `202` `sentAt` | Không có |

## Tiêu chí hiển thị
- Người dùng vừa đăng ký bằng email → thấy "Kiểm tra hộp thư của bạn" có đúng email vừa nhập; bấm "Tiếp tục" vào Trang chủ mà không cần xác minh.
- Người dùng chưa xác minh mở Chuyến đi của tôi → thấy dải nhắc ở đầu danh sách; xác minh xong mở lại thì dải không còn.
- Người dùng nhập email tài khoản Google ở Quên mật khẩu → thấy câu báo không có mật khẩu và nút "Tiếp tục với Google" ngay dưới.
- Người dùng mở lại liên kết đặt mật khẩu đã dùng → trang web báo "Liên kết không còn hiệu lực".
- Người dùng nhập hai mật khẩu khác nhau → lỗi "Hai mật khẩu chưa giống nhau." dưới ô thứ hai.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-72 | Kiểm tra hộp thư |
| RD-72b | Email xác minh |
| RD-72c | Đã xác minh email |
| RD-72d | Nhắc xác minh ở danh sách chuyến đi |
| RD-72e | Quên mật khẩu |
| RD-72f | Tài khoản Google không có mật khẩu |
| RD-72g | Đã gửi liên kết |
| RD-72h | Đặt mật khẩu mới |
| RD-72i | Đã đặt mật khẩu mới |
| RD-72j | Đặt mật khẩu mới trong app, tài khoản số (chưa có trong export, dựng theo mô tả) ⟨Δ 30/12 TASK-174⟩ |

## Ghi chú
- Contract v0.3 dùng trang hành động có sẵn của Firebase cho xác minh và đặt mật khẩu mới. Chữ, bố cục hai trang web trong mockup (RD-72c, h, i) chỉ đúng nếu trang đó tuỳ biến được; không thì phần web theo trang của Firebase và mockup chỉ còn là tham khảo câu chữ. Cần chốt khi viết task.
- Thư do Firebase gửi theo mẫu tiếng Việt; tên người gửi "Lịch trình AI" và câu chữ trong thư theo mockup là đề xuất.
- "Mở ứng dụng email" mở ứng dụng thư mặc định của máy. Mockup chưa vẽ trường hợp máy không có ứng dụng thư.
- Thời hạn liên kết theo Firebase; màn không ghi số giờ.
