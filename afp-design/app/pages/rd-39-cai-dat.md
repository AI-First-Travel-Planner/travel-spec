# RD-39 · Cài đặt

| | |
|---|---|
| Loại | Màn, kèm hai màn con (Thông báo, Dùng khi mất mạng), tấm trượt và hộp thoại |
| Tính năng | FL-01, FL-22, FL-29 · OnDetour: OFL-02, OFL-05, OFL-06, OFL-29 |
| Giai đoạn | FL-01: GĐ1 · FL-22: GĐ2 · FL-29: GĐ2 |
| Mã BRD | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08, 111; BRULE-ATP-41 · SR-ATP-43; FR-ATP-43, 44; NFR-ATP-04 · BR-ATP-100; FR-ATP-100; BRULE-ATP-31 |
| Backend | Một phần. `GET /api/app/v1/account/me`, `POST /api/app/v1/account/me/email-verification`, `POST /api/app/v1/account/sign-out` (`account-api.md` v0.3). `GET`, `PATCH /api/app/v1/notification/settings` (`notification-api.md` v0.1): hai loại thông báo. Dùng khi mất mạng, góp ý: chưa có trong contract |
| Export | [`rd-39-cai-dat.png`](../exports/screens/rd-39-cai-dat.png) · [`rd-39-cai-dat@states.png`](../exports/screens/rd-39-cai-dat@states.png) |
| Bản chạy thử | [`prototype/index.html?man=39`](../prototype/index.html?man=39) · mã `../prototype/man-39.js` |

## Đi vào và đi ra
- Vào: Trang cá nhân (RD-36), nút bánh răng "Cài đặt" trên thanh trên.
- Ra: Hồ sơ du lịch (RD-73), Thông báo của ứng dụng ở thẻ Lời mời hoặc Yêu cầu (RD-05), Đóng góp địa điểm (RD-42), Hướng dẫn (RD-70), Quyền riêng tư và Người đã chặn (RD-47), Xoá tài khoản (RD-74), trang chính sách và điều khoản (RD-47). Đăng xuất xong về màn chào (RD-71).

## Bố cục
Thanh trên nền sáng: nút quay lại, tiêu đề "Cài đặt". Từ trên xuống:
- Khối tài khoản: ảnh đại diện, tên hiển thị, email, dòng nhỏ "Đăng nhập bằng Google" hoặc "Đăng nhập bằng email", kèm nhãn "Đã xác minh" có dấu tích khi email đã xác minh.
- Chưa xác minh email: dải "Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được." và nút "Gửi lại email".
- Dòng "Hồ sơ du lịch", câu phụ "Sở thích và cách đi của bạn".
- Mục "Tuỳ chọn":
  - "Ngôn ngữ", bên phải là ngôn ngữ đang dùng. Chạm thì mở ngay bên dưới 12 lựa chọn, chạm lại thì gập.
  - Công tắc "Tự động dịch bài viết".
  - "Tiền tệ", bên phải là mã tiền. Mở ra 13 loại tiền, dưới có câu "Giá gốc là đồng Việt Nam. Tiền khác là số quy đổi ước tính."
  - Chỉ tài khoản mới: "Nhập mã giới thiệu", câu phụ "Bạn còn 3 ngày để nhập mã". Đã nhập thì đổi thành "Đã nhập mã giới thiệu" kèm mã, không bấm được.
  - Công tắc "Giao diện tối".
  - "Thông báo", bên phải ghi "Đang tắt" khi chưa có quyền.
  - "Dùng khi mất mạng", bên phải ghi "Đang bật" khi đang không dùng mạng.
- Mục "Hoạt động của bạn": "Đóng góp địa điểm", "Đóng góp của tôi", "Lời mời" và "Yêu cầu" (bên phải là số đang chờ).
- Mục "Hỗ trợ và quyền riêng tư": "Xem lại hướng dẫn", "Góp ý và báo lỗi", "Quyền riêng tư", "Người đã chặn" (bên phải là số người).
- Mục "Tài khoản": "Đăng xuất" (không có mũi tên), "Xoá tài khoản" chữ đỏ.
- Chân trang: liên kết "Chính sách quyền riêng tư", "Điều khoản sử dụng", dòng "Phiên bản {số}".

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

Hộp thoại đăng xuất: "Đăng xuất?", "Chuyến đi đã lưu vẫn còn khi bạn đăng nhập lại.", nút "Huỷ" và "Đăng xuất". Còn thay đổi chưa gửi thì thay bằng "Còn thay đổi chưa gửi", "Thay đổi ở chuyến {danh sách} mới chỉ có trên máy này. Dùng mạng để gửi rồi hãy đăng xuất.", nút "Đóng" và "Dùng mạng và gửi".

## Component
`AppBar`, `ListRow`, `Switch`, `ChipGroup`, `TextField`, `Banner`, `BottomSheet`, `Dialog`, `Snackbar`, `Avatar`, `Mascot`, `StateView`, `Button`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng chọn mở rộng tại chỗ (Ngôn ngữ, Tiền tệ); dòng chuyến đi đã tải kèm tiến trình tải; dòng thay đổi chờ gửi.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa xác minh email | Dải nhắc và nút "Gửi lại email". Gửi xong: snackbar "Đã gửi lại email xác minh tới {email}." | Gửi lại |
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

## Ghi chú
- Phần trong FL: tài khoản, xác minh email, đăng xuất (FL-01); dùng khi mất mạng (FL-22, GĐ2); nhắc lịch (FL-29, GĐ2).
- Phần lấy từ OnDetour, ngoài FL: ngôn ngữ, tiền tệ, giao diện tối (OFL-02), tự dịch bài và đóng góp địa điểm (OFL-29), mã giới thiệu (OFL-06 phần mã), góp ý và báo lỗi. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- GĐ1 chỉ có một locale `vi` (NFR-GD1-09, `02-tech-stack.md`). Danh sách 12 ngôn ngữ chỉ dựng khi có CR.
- Hai người cùng sửa khi dùng mạng lại: app hỏi người dùng chọn bản, không tự gộp, theo nguyên tắc không tự đổi lịch trình. Cách máy chủ báo xung đột chưa có trong contract.
- Câu đăng xuất theo MSG-LOGOUT.
