# RD-39 · Cài đặt

| | |
|---|---|
| Loại | Màn, kèm hai màn con (Thông báo, Dùng khi mất mạng), tấm trượt và hộp thoại |
| Tính năng | FL-01, FL-22, FL-29 · OnDetour: OFL-02, OFL-05, OFL-06, OFL-29 |
| Giai đoạn | FL-01: GĐ1 · FL-22: GĐ2 · FL-29: GĐ2 |
| Mã BRD | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08, 111; BRULE-ATP-41 · SR-ATP-43; FR-ATP-43, 44; NFR-ATP-04 · BR-ATP-100; FR-ATP-100; BRULE-ATP-31 |
| Backend | Một phần. `GET /api/app/v1/account/me`, `POST /api/app/v1/account/me/email-verification`, `POST /api/app/v1/account/sign-out` (`account-api.md` v0.3). `GET`, `PATCH /api/app/v1/notification/settings` (`notification-api.md` v0.1): hai loại thông báo. Dùng khi mất mạng, góp ý: chưa có trong contract. Email liên hệ ⟨Δ 30/12 TASK-175⟩: `PUT`, `DELETE /account/me/contact-email`, `POST …/contact-email/verification` (`account-api.md` v1.3.1 §2.14, §2.15) |
| Export | [`rd-39-cai-dat.png`](../exports/screens/rd-39-cai-dat.png) · [`rd-39-cai-dat@states.png`](../exports/screens/rd-39-cai-dat@states.png) |
| Bản chạy thử | [`prototype/index.html?man=39`](../prototype/index.html?man=39) · mã `../prototype/man-39.js` |

## Đi vào và đi ra
- Vào: Trang cá nhân (RD-36), nút bánh răng "Cài đặt" trên thanh trên.
- Ra: Hồ sơ du lịch (RD-73), Thông báo của ứng dụng ở thẻ Lời mời hoặc Yêu cầu (RD-05), Đóng góp địa điểm (RD-42), Hướng dẫn (RD-70), Quyền riêng tư và Người đã chặn (RD-47), Xoá tài khoản (RD-74), trang chính sách và điều khoản (RD-47). Đăng xuất xong về màn chào (RD-71).

## Bố cục
Danh sách phẳng ⟨Δ 31/12, Sang chốt⟩: thanh trên nền xanh (giao diện tối: nền thẻ) có nút quay lại và tiêu đề "Cài đặt"; hàng tràn hai mép, cao 48dp, icon, một dòng chữ, phần phụ ở bên phải; không có tiêu đề nhóm, các nhóm cách nhau bằng một dải nền. Từ trên xuống:
- Khối tài khoản: ảnh đại diện, tên hiển thị, email, dòng nhỏ "Đăng nhập bằng Google" hoặc "Đăng nhập bằng email", kèm nhãn "Đã xác minh" có dấu tích khi email đã xác minh.
- Chưa xác minh email: dải "Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được." và nút "Gửi lại email".
- Nhóm một:
  - "Hồ sơ du lịch".
  - "Email liên hệ" ⟨Δ 01/01 TASK-175, Sang chốt⟩, ngay dưới "Hồ sơ du lịch", icon phong thư. Chỉ có ở tài khoản số điện thoại.
    - Chưa có email: hàng một dòng như các hàng khác, bên phải ghi "Chưa có", chạm mở tấm "Thêm email liên hệ".
    - Đã có: hàng hai dòng, cao theo nội dung. Dòng dưới tên hàng là email, một dòng, dài thì cắt "…". Bên phải, trước mũi tên, là nhãn chữ "Chưa xác minh" màu cảnh báo hoặc "Đã xác minh" màu thành công, luôn hiện đủ chữ; thiếu chỗ thì cắt email. Chạm mở tấm "Email liên hệ".
    - Tài khoản số không có dải nhắc xác minh ở đầu màn.
  - "Thông báo", bên phải ghi "Đang tắt" khi chưa có quyền.
  - "Lời mời và yêu cầu", mở Thông báo của ứng dụng (RD-05) ở thẻ Lời mời.
  - Công tắc "Giao diện tối".
- Nhóm hai: "Quyền riêng tư", "Người đã chặn", "Xem lại hướng dẫn".
- Nhóm ba, việc chưa có: "Tiền tệ", "Tự động dịch bài viết", "Dùng khi mất mạng", "Đóng góp địa điểm", "Góp ý và báo lỗi". Hiện mờ, không bấm được, không có mũi tên hay công tắc. Làm xong việc nào thì đưa lên nhóm trên. "Tiền tệ" khi làm: bên phải là mã tiền, mở ra 13 loại tiền, dưới có câu "Giá gốc là đồng Việt Nam. Tiền khác là số quy đổi ước tính."
- Nút "Đăng xuất" xám, dài hết hàng. "Xoá tài khoản" nằm ở Quyền riêng tư (RD-47).
- Không có mục Ngôn ngữ (AC-TK-11.3).
- Chân trang: liên kết "Chính sách quyền riêng tư", "Điều khoản sử dụng", dòng "Phiên bản {số}".

Khung trong bản xuất chưa vẽ lại theo danh sách phẳng: RD-39, b, c, d, l, o và phần danh sách phía sau các khung q đến y. Phần đó theo mục này. Tấm trượt ở r, s, u, v và hộp thoại ở o, y vẫn đúng.

Màn con "Thông báo":
- Khi chưa có quyền: khối nhân vật "Thông báo đang tắt", "Bật để không lỡ giờ đi.", nút "Bật thông báo" mở hộp xin quyền của hệ điều hành. Các công tắc bên dưới vẫn bấm được và vẫn lưu. Bật một công tắc khi app chưa từng xin quyền thì hộp xin quyền mở một lần; đã bị từ chối thì không hỏi lại.
- "Trên đường đi": "Nhắc lịch" · "30 phút trước mỗi hoạt động"; "Trễ giờ và thời tiết" · "Khi có thể trễ hoặc sắp mưa".
- "Đi cùng nhau": "Lời mời và yêu cầu" · "Ai mời bạn, ai xin vào chuyến"; "Thay đổi trong chuyến" · "Khi có người sửa lịch, ghi chi tiêu"; "Tin nhắn".
- "Cộng đồng": "Người theo dõi và bài mới". Mặc định chỉ loại này tắt.
- Câu cuối: "Loại đã tắt vẫn có trong mục Thông báo của ứng dụng."

Màn con "Dùng khi mất mạng":
- Công tắc "Không dùng mạng", câu phụ "Chỉ dùng dữ liệu đã tải. Thay đổi được gửi khi bạn dùng mạng lại."
- Đang không dùng mạng và có sửa: mục "Chờ gửi", mỗi chuyến một dòng "{thành phố}" · "Thay đổi đang giữ trên máy".
- Vừa dùng mạng lại: mục "Thay đổi của bạn", mỗi chuyến ghi "Đang gửi…", "Đã gửi xong", hoặc "{người} cũng sửa {nơi}" kèm nút "Chọn bản".
- Mục "Chuyến đi trên máy": mỗi chuyến có ảnh, tên, trạng thái "Chưa tải về máy", "Đang tải…" hoặc "Đã tải {lúc}". Nút "Tải về", hoặc nút thùng rác để xoá bản đã tải. Câu cuối "Chuyến đã tải xem và sửa được khi không có mạng." Chưa có chuyến nào: "Chuyến đi có lịch trình sẽ hiện ở đây để bạn tải về trước khi đi."

Khi đang không dùng mạng, ở các màn khác:
- Màn cần mạng (Khám phá, Cộng đồng, Trò chuyện, trang cá nhân người khác, bài viết, địa điểm): nhân vật, "Phần này cần có mạng", "Các chuyến đi đã tải vẫn xem và sửa được.", nút "Dùng mạng trở lại" và "Xem chuyến đã tải".
- Mở chuyến chưa tải: hộp thoại "Chuyến {thành phố} chưa tải về máy", "Cần có mạng để mở chuyến đi này.", nút "Đóng" và "Dùng mạng trở lại".
- Bấm việc cần mạng (lên lịch, gửi chi tiêu, nhận lời mời…): snackbar "Việc này cần có mạng. Bạn đang tắt mạng trong Cài đặt".

Tấm trượt "Nhập mã giới thiệu": câu "Nhập mã của người đã giới thiệu ứng dụng cho bạn. Mã chỉ dùng được trong 3 ngày sau khi đăng ký.", ô "Mã giới thiệu" gợi ý "INV-tennguoidung", nút "Nhập mã" khoá khi ô trống. Sai mã: "Không tìm thấy mã này. Bạn kiểm tra lại giúp nhé."

Tấm trượt "Góp ý và báo lỗi": hai chip "Góp ý", "Báo lỗi"; ô "Nội dung" tối đa 1000 ký tự, gợi ý "Bạn muốn ứng dụng tốt hơn ở chỗ nào?" hoặc "Bạn đang làm gì thì gặp lỗi?"; nút "Gửi" khoá khi ô trống.

Tấm trượt "Thêm email liên hệ", hoặc "Đổi email liên hệ" khi đã có email ⟨Δ 30/12 TASK-175⟩, từ trên xuống:
- Câu "Email này không dùng để đăng nhập hay đặt lại mật khẩu."
- Ô "Email" (icon phong thư, bàn phím email, tối đa 254 ký tự), gợi ý "ten@example.com". Đổi email thì điền sẵn email đang có. Lỗi đỏ dưới ô.
- Dòng có icon chữ i: "Máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại."
- Nút chính "Lưu email", khoá khi ô trống hoặc email không đổi, như hai tấm có ô nhập khác của màn này (khác MASTER §5, nơi nút mờ vẫn bấm được). Bàn phím mở thì tấm nằm trên bàn phím, nút vẫn thấy.

Tấm trượt "Email liên hệ" ⟨Δ 30/12 TASK-175⟩, từ trên xuống:
- Email đầy đủ (dài thì xuống dòng) và nhãn "Chưa xác minh" hoặc "Đã xác minh".
- Chưa xác minh: câu "Bấm liên kết trong email xác minh để hoàn tất. Không thấy email thì xem trong thư rác hoặc gửi lại." và nút chính "Gửi lại email xác minh".
- Hai dòng "Đổi email" và "Gỡ email" (chữ đỏ).

Hộp thoại gỡ email liên hệ ⟨Δ 30/12 TASK-175⟩: "Gỡ email liên hệ?", "{email} sẽ không còn trong tài khoản. Máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.", nút "Huỷ" và "Gỡ".

Hộp thoại đăng xuất: "Đăng xuất?", "Chuyến đi đã lưu vẫn còn khi bạn đăng nhập lại.", nút "Huỷ" và "Đăng xuất". Còn thay đổi chưa gửi thì thay bằng "Còn thay đổi chưa gửi", "Thay đổi ở chuyến {danh sách} mới chỉ có trên máy này. Dùng mạng để gửi rồi hãy đăng xuất.", nút "Đóng" và "Dùng mạng và gửi".

## Component
`AppBar`, `ListRow`, `Switch`, `ChipGroup`, `TextField`, `Banner`, `BottomSheet`, `Dialog`, `Snackbar`, `Avatar`, `Mascot`, `StateView`, `Button`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng chọn mở rộng tại chỗ (Ngôn ngữ, Tiền tệ); dòng chuyến đi đã tải kèm tiến trình tải; dòng thay đổi chờ gửi; `ListRow` hai dòng có nhãn trạng thái ở bên phải và dòng ghi chú có icon chữ i ở tấm nhập ("Email liên hệ") ⟨Δ 01/01 TASK-175⟩.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa xác minh email | Dải nhắc và nút "Gửi lại email". Gửi xong: snackbar "Đã gửi lại email xác minh tới {email}." | Gửi lại |
| Đang lưu, đang gỡ email liên hệ ⟨Δ 30/12 TASK-175⟩ | Nút ghi "Đang lưu…" hoặc "Đang gỡ…". Khoá ô, các nút, nút X, chạm nền, vuốt xuống và nút Quay lại của máy, vì app đang mở lại phiên | Chờ |
| Email liên hệ sai hoặc trùng ⟨Δ 30/12 TASK-175⟩ | Dưới ô, kèm icon theo `TextField`: "Email không đúng định dạng." · "Email này đã được dùng cho tài khoản khác." Giữ email đang có; gõ lại thì lỗi mất | Sửa ô |
| Đã lưu email liên hệ ⟨Δ 30/12 TASK-175⟩ | `verificationEmailSent = true`: đóng tấm, snackbar "Đã gửi email xác minh tới {email}." Email và nhãn ở dòng luôn lấy từ `account` trong phản hồi. Người dùng vẫn đang đăng nhập | Mở email để xác minh |
| Đã lưu, lần gọi này không gửi thư ⟨Δ 30/12 TASK-175⟩ | `verificationEmailSent = null`, gặp khi bấm lại sau lúc mất phản hồi: đóng tấm, snackbar "Đã lưu email liên hệ". Không nói đã gửi thư | Chưa xác minh thì gửi lại ở tấm "Email liên hệ" |
| Đã lưu, chưa gửi được thư ⟨Δ 30/12 TASK-175⟩ | `verificationEmailSent = false`: đổi sang tấm "Email liên hệ", câu hướng dẫn thay bằng "Đã lưu email nhưng chưa gửi được email xác minh." màu cảnh báo. Câu này giữ tới khi gửi lại được, đổi hoặc gỡ email, xác minh xong, phiên kết thúc, hoặc app tắt | "Gửi lại email xác minh" |
| Đang gửi lại email xác minh ⟨Δ 30/12 TASK-175⟩ | Nút ghi "Đang gửi…". Khoá cả tấm như lúc đang lưu | Chờ |
| Đã gửi lại email xác minh ⟨Δ 30/12 TASK-175⟩ | Đóng tấm, snackbar "Đã gửi lại email xác minh tới {email}." | Mở email để xác minh |
| Gửi lại gặp lỗi ⟨Δ 30/12 TASK-175⟩ | `429`, `503`, mất mạng: giữ tấm, hiện `messageVi` hoặc câu mất mạng của MASTER §6 ngay trên nút | Bấm lại nút |
| Gửi lại khi email đã xác minh ⟨Δ 30/12 TASK-175⟩ | `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`: đóng tấm, nhãn thành "Đã xác minh", snackbar "Email đã được xác minh." | Không có |
| Gửi lại khi email đã gỡ ở máy khác ⟨Δ 30/12 TASK-175⟩ | `409 ACCOUNT_CONTACT_EMAIL_NOT_SET`: đóng tấm, đọc lại tài khoản, dòng về "Chưa có", snackbar hiện `messageVi` | Thêm lại |
| Vừa xác minh trên trình duyệt ⟨Δ 30/12 TASK-175⟩ | Quay lại app hoặc mở lại Cài đặt, email còn "Chưa xác minh": app làm mới ID token rồi mới gọi `GET /account/me`, nhãn đổi thành "Đã xác minh". Chỉ gọi lại bằng token cũ thì nhãn không đổi. Đang lưu, đang gỡ hoặc chưa rõ kết quả thì không làm mới token, vì phiên có thể đã bị huỷ; lấy lại phiên theo dòng "Chưa có phiên mới…" trước. Mất mạng lúc làm mới thì giữ nguyên nhãn. Bấm liên kết không làm mất phiên (đo trên staging 30/12/2026, CR-021) | Không có |
| Đã gỡ email liên hệ ⟨Δ 30/12 TASK-175⟩ | Dòng về "Chưa có". Snackbar "Đã gỡ email liên hệ". Người dùng vẫn đang đăng nhập | Thêm lại |
| Lưu, gỡ email liên hệ gặp lỗi máy chủ, mất mạng ⟨Δ 30/12 TASK-175⟩ | Giữ tấm hoặc hộp thoại, giữ chữ đã gõ, hiện `messageVi` hoặc câu mất mạng của MASTER §6 ngay trên nút. Không viết "chưa lưu được", vì mất phản hồi thì email có thể đã lưu. Nút vẫn bấm được, kể cả khi email vừa gõ trùng email đọc về. App lấy lại được phiên ở phía sau khi tấm còn mở ⟨Δ 01/01 TASK-175⟩: email đã đúng như vừa lưu, vừa gỡ thì đóng và báo như làm xong; chưa đúng thì bỏ câu lỗi trên nút, giữ chữ đã gõ. Tấm vừa mở mà chưa bấm gì thì để yên | Bấm lại nút |
| Chưa có phiên mới sau khi lưu, gỡ mà người dùng đóng tấm ⟨Δ 30/12 TASK-175⟩ | App tự lấy lại phiên ở phía sau theo CR-021 §2.14. Đã nhận `customToken` thì mở phiên bằng token đó. Chưa nhận thì dùng ID token cũ còn hạn, không ép làm mới: đọc `GET /account/me`, rồi `PUT` đúng email đang có, hoặc `DELETE` nếu chưa có email. Còn mất mạng thì thử lại khi có mạng hoặc khi quay lại app, tới khi token cũ hết hạn. Dòng "Email liên hệ" và tấm xem đang mở hiện theo `account` vừa đọc; không còn email thì đóng tấm xem, không báo. Bấm lại nút mà gặp `409`, `422` thì lỗi vẫn hiện dưới ô, việc lấy lại phiên cũng chạy như vậy | Không có |
| Tài khoản không dùng email liên hệ ⟨Δ 30/12 TASK-175⟩ | `409 ACCOUNT_CONTACT_EMAIL_NOT_APPLICABLE`: đóng tấm, đọc lại tài khoản, ẩn dòng, snackbar hiện `messageVi` | Không có |
| Đã lưu, đã gỡ nhưng mất mạng lúc mở lại phiên ⟨Δ 30/12 TASK-175⟩ | Giữ trạng thái đang lưu hoặc đang gỡ, tự thử lại bằng `customToken` đã nhận. Vẫn không được thì hiện câu mất mạng ngay trên nút | Bấm lại nút |
| Phiên bị từ chối ⟨Δ 30/12 TASK-175⟩ | `401` ở lần lưu, gỡ hoặc gửi lại, lúc lấy lại phiên ở phía sau, hoặc `customToken`, việc làm mới token bị từ chối: về màn Đăng nhập có dải "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." (RD-71), điền sẵn số điện thoại | Đăng nhập lại |
| Đổi tiền tệ | Mọi số tiền trong app đổi sang tiền đã chọn, có "≈". Snackbar "Giá hiện bằng {tên tiền}, số ước tính" | "Hoàn tác" |
| Bật, tắt tự dịch | Snackbar "Bài tiếng nước ngoài sẽ hiện bằng tiếng Việt" hoặc "Bài viết hiện bằng tiếng gốc" | Không có |
| Đang không dùng mạng, có sửa | Mục "Chờ gửi" | Tắt công tắc để gửi |
| Dùng mạng lại | Snackbar "Đang gửi thay đổi của bạn…", xong thì "Đã gửi xong thay đổi của bạn" | Không có |
| Hai người cùng sửa | Snackbar "Có chỗ hai người cùng sửa, bạn chọn bản giữ lại nhé", dòng có nút "Chọn bản". Không tự chọn bản nào | "Chọn bản" |
| Tải, xoá bản đã tải | "Đã tải chuyến {tên}" · "Đã xoá bản trên máy, chuyến đi vẫn còn" (có "Hoàn tác"). Còn thay đổi chưa gửi thì không xoá: "Chuyến này còn thay đổi chưa gửi, chưa xoá được" | Không có |
| Gửi mã, góp ý xong | "Đã nhập mã giới thiệu" · "Đã gửi. Cảm ơn bạn đã góp ý" | Không có |
| Đã đăng xuất | Về màn chào, không giữ màn phía sau | Đăng nhập lại |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Khối tài khoản dùng dữ liệu đã có từ lúc khởi động | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email | `GET /account/me` → `email` | Không có |
| Số điện thoại ⟨Δ 30/12 TASK-174⟩ | `GET /account/me` → `phoneNumber`; hiện ở chỗ email, dạng che `090•••4567` (`account-api.md` v1.2 §3.1). Dòng nhỏ ghi "Đăng nhập bằng số điện thoại" | `null` thì hiện email. Tài khoản số không có nhãn "Đã xác minh"; mở lại app mà chưa đọc được tài khoản, không có cả email lẫn số: hiện "chưa xác định", ẩn dòng cách đăng nhập và nhãn |
| Email liên hệ ⟨Δ 30/12 TASK-175⟩ | `GET /account/me` → `contactEmail`, `contactEmailVerification` | `contactEmail` là `null`: "Chưa có". Tài khoản email, Google, hoặc chưa đọc được tài khoản: ẩn dòng |
| Cách đăng nhập | `GET /account/me` → `signInMethods` | Có cả hai thì ghi theo cách đang dùng ở phiên này |
| Nhãn "Đã xác minh", dải nhắc | `GET /account/me` → `emailVerification` | `not_required` (chỉ Google): không hiện dải nhắc |
| Gửi lại email | `POST /account/me/email-verification` | Lỗi `429`, `503` hiện đúng `messageVi` |
| Đăng xuất | `POST /account/sign-out` | Lỗi mạng vẫn xoá phiên trên máy |
| Tên hiển thị | `GET /community/me/profile` → `displayName` (`community-api.md` v0.1.3 §2.1), cùng tên với `GET /account/me` → `displayName` (`account-api.md` v1.2 §3.1). Dùng chung bản hồ sơ đã tải ở Trang cá nhân (RD-36): đổi tên ở RD-36 thì khối tài khoản đổi theo | `null`: "Người dùng". Đang tải hoặc lỗi: ẩn tên, phần còn lại của khối vẫn hiện |
| Ảnh đại diện | `avatar` của `GET /community/me/profile` (`community-api.md` v0.2 §3.1) ⟨Δ 30/12 TASK-169⟩ | Hình mặc định |
| Ngôn ngữ, tiền tệ, giao diện tối, tự dịch | Lưu trên máy | Mặc định Tiếng Việt, VND, sáng, tắt |
| Loại thông báo | `GET`, `PATCH /notification/settings` (`notification-api.md` v0.1 §2.6): "Thay đổi trong chuyến" → `tripChanges`, câu phụ "Khi AI lên xong lịch trình"; "Người theo dõi và bài mới" → `community`, câu phụ "Người theo dõi mới, lượt thích, bình luận" | Bốn loại còn lại chưa có trong contract: ẩn công tắc, nhóm không còn công tắc nào thì ẩn cả nhóm |
| Chuyến đã tải, thay đổi chờ gửi | Chưa có trong contract (FL-22) | Ẩn dòng "Dùng khi mất mạng" |
| Số lời mời, yêu cầu, người đã chặn | Chưa có trong contract | Không hiện số |
| Góp ý | Chưa có trong contract | Ẩn dòng |
| Mã giới thiệu | Không làm (FL F-14, Won't) | Không có dòng |
| Đóng góp địa điểm, Đóng góp của tôi, Lời mời, Yêu cầu | Chưa có trong contract | Ẩn cả mục "Hoạt động của bạn" |
| Chính sách, điều khoản ở chân trang | `GET /account/legal` → `privacyPolicyUrl`, `termsUrl` (`account-api.md` v1.2 §2.1) | Lỗi, mất mạng: snackbar có "Thử lại" |

## Tiêu chí hiển thị
- Người dùng chưa xác minh email → thấy dải nhắc ngay dưới khối tài khoản.
- Tài khoản số điện thoại → thấy dòng "Email liên hệ"; tài khoản email, Google → không có dòng này (AC-TK-92.1). ⟨Δ 30/12 TASK-175⟩
- Người dùng thêm, đổi hoặc gỡ email liên hệ → được báo trước là máy khác phải đăng nhập lại; máy đang dùng vẫn đăng nhập (AC-TK-92.5). ⟨Δ 30/12 TASK-175⟩
- Người dùng chọn tiền khác VND → mọi số tiền hiện kèm "≈", dữ liệu và ô nhập vẫn là đồng.
- Người dùng bật "Không dùng mạng" rồi sửa một chuyến đã tải → thay đổi nằm ở "Chờ gửi" tới khi dùng mạng lại.
- Người dùng còn thay đổi chưa gửi mà bấm "Đăng xuất" → không đăng xuất được, được mời gửi trước.
- Người dùng mở "Thông báo" khi chưa có quyền → hộp xin quyền của hệ điều hành chỉ hiện khi bấm "Bật thông báo", hoặc khi bật một công tắc lúc app chưa từng xin quyền.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-39 | Cài đặt |
| RD-39b | Chọn ngôn ngữ |
| RD-39c | Chọn tiền tệ |
| RD-39d | Giao diện tối |
| RD-39e | Chọn loại thông báo |
| RD-39f | Dùng khi mất mạng |
| RD-39g | Không dùng mạng, có thay đổi chờ gửi |
| RD-39h | Có mạng lại, hai người cùng sửa |
| RD-39i | Danh sách chuyến khi không có mạng |
| RD-39k | Phần cần có mạng |
| RD-39l | Người mới, chưa xác minh email |
| RD-39m | Nhập mã giới thiệu |
| RD-39n | Góp ý và báo lỗi |
| RD-39o | Đăng xuất |
| RD-39p | Đã đăng xuất |
| RD-39q | Tài khoản số điện thoại, chưa có email liên hệ |
| RD-39r | Thêm email liên hệ |
| RD-39s | Email đã dùng cho tài khoản khác |
| RD-39t | Đã lưu email, chờ xác minh |
| RD-39u | Xem email liên hệ chưa xác minh |
| RD-39v | Đã lưu nhưng chưa gửi được email xác minh |
| RD-39x | Email liên hệ đã xác minh |
| RD-39y | Gỡ email liên hệ |

## Ghi chú
- Phần trong FL: tài khoản, xác minh email, đăng xuất (FL-01); dùng khi mất mạng (FL-22, GĐ2); nhắc lịch (FL-29, GĐ2).
- Phần lấy từ OnDetour, ngoài FL: ngôn ngữ, tiền tệ, giao diện tối (OFL-02), tự dịch bài và đóng góp địa điểm (OFL-29), mã giới thiệu (OFL-06 phần mã), góp ý và báo lỗi. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- GĐ1 chỉ có một locale `vi` (NFR-GD1-09, `02-tech-stack.md`). Danh sách 12 ngôn ngữ chỉ dựng khi có CR.
- Hai người cùng sửa khi dùng mạng lại: app hỏi người dùng chọn bản, không tự gộp, theo nguyên tắc không tự đổi lịch trình. Cách máy chủ báo xung đột chưa có trong contract.
- Câu đăng xuất theo MSG-LOGOUT.
- Email liên hệ ⟨Δ 30/12 TASK-175⟩: F-92, FR-TK-92 (PRD app); phiên và gửi thư theo CR-021. Email này hiện chưa dùng vào việc gì ngoài lưu và xác minh (chưa có thông báo qua email, `account-api.md` §2.14), nên tấm chỉ nói nó không dùng để làm gì, không hứa công dụng.
