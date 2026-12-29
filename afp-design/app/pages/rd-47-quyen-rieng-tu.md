# RD-47 · Quyền riêng tư

| | |
|---|---|
| Loại | Màn, kèm tấm trượt, màn Người đã chặn và trang web mở trong ứng dụng |
| Tính năng | FL-31, FL-34 · OnDetour: OFL-03, OFL-28, OFL-39 |
| Giai đoạn | FL-31: GĐ1 · FL-34: GĐ3 |
| Mã BRD | FR-ATP-111; NFR-ATP-01, 03, 05, 06, 07; TR-ATP-04 · TR-ATP-01, 05 |
| Backend | Một phần. Đường dẫn chính sách và điều khoản: `GET /api/app/v1/account/legal` (`account-api.md` v0.1, §2.1). Các công tắc, ghi nhớ của La Cà: chưa có trong contract. Người đã chặn: `community-api.md` v0.1.3 §2.3 |
| Export | [`rd-47-quyen-rieng-tu.png`](../exports/screens/rd-47-quyen-rieng-tu.png) · [`rd-47-quyen-rieng-tu@states.png`](../exports/screens/rd-47-quyen-rieng-tu@states.png) |
| Bản chạy thử | [`prototype/index.html?man=47`](../prototype/index.html?man=47) · mã `../prototype/man-47.js` |

## Đi vào và đi ra
- Vào: Cài đặt (RD-39), mục Hỗ trợ và quyền riêng tư, dòng "Quyền riêng tư". Màn Người đã chặn mở từ dòng "Người đã chặn" ở Cài đặt. Hai trang văn bản mở được từ màn này và từ chân trang Cài đặt.
- Ra: "Thông báo" mở màn chọn loại thông báo ở Cài đặt (RD-39). "Xoá tài khoản" mở RD-74. Chạm một người đã chặn mở trang người đó (RD-08). Trang văn bản đóng bằng nút X, về đúng màn vừa mở.

## Bố cục
Màn Quyền riêng tư, thanh trên nền sáng: nút quay lại, tiêu đề "Quyền riêng tư". Từ trên xuống:
- Mục "Lựa chọn của bạn", một khung:
  - Công tắc "Gửi báo cáo lỗi", câu phụ "Gửi chi tiết lỗi để chúng tôi sửa. Không gửi những gì bạn xem hay tìm." Mặc định tắt.
  - Công tắc "La Cà nhớ sở thích", câu phụ "Ăn kiêng, nhịp độ đi, thói quen. Tắt là xoá hết."
  - Khi công tắc trên bật: dòng "La Cà đang nhớ", bên phải là số điều đang nhớ hoặc "Chưa có".
  - Công tắc "Hiện trang cá nhân trên Google", câu phụ "Trang của bạn trong ứng dụng vẫn công khai dù bật hay tắt."
- Mục "Quyền trên điện thoại": dòng "Vị trí", bên phải ghi "Đang tắt" hoặc "Khi dùng ứng dụng" ⟨Δ 29/12 ADR-AP-04⟩. Dòng "Thông báo", bên phải ghi "Đang bật" hoặc "Đang tắt".
- Mục "Văn bản và tài khoản": "Chính sách quyền riêng tư", "Điều khoản sử dụng", "Xoá tài khoản" chữ đỏ.

Tấm trượt "La Cà đang nhớ": mỗi điều một dòng, bên phải có nút thùng rác (nhãn đọc màn hình "Quên: {điều}"). Rỗng: "Chưa có gì. Khi trò chuyện, bạn cứ kể, ví dụ “mình ăn chay”."

Tấm trượt "Vị trí": câu "Dùng để tính giờ tới nơi, báo khi sắp trễ và gợi ý nơi gần bạn."
- Đang tắt: nút chính "Cho phép vị trí", bấm thì mở hộp xin quyền của hệ điều hành.
- Đang bật: nút "Ngừng dùng vị trí" ⟨Δ 29/12 ADR-AP-04⟩: bỏ công tắc "Báo trễ khi không mở ứng dụng" vì app không xin vị trí nền (AC-TK-10.3, OQ-07; Sang chốt 29/12, TASK-160).

Màn "Người đã chặn": mỗi người một dòng gồm ảnh đại diện, tên, "@tên người dùng" và nút "Bỏ chặn". Dưới danh sách: "Bạn và người đã chặn không thấy trang, bài và không nhắn tin cho nhau."

Trang văn bản trong ứng dụng (chung cho hai văn bản):
- Thanh trên: nút X "Đóng", tên văn bản và tên miền nhỏ bên dưới, nút "Mở bằng trình duyệt".
- Tiêu đề lớn, dòng "Phiên bản {x} · hiệu lực từ {ngày}".
- Các mục thu gọn, chạm tiêu đề để mở. Chính sách có 9 mục: Ai dùng được ứng dụng; Dữ liệu chúng tôi thu thập; Dữ liệu chúng tôi không thu thập; Vị trí; Dữ liệu được dùng làm gì; Chia sẻ với bên cung cấp dịch vụ; Lưu giữ và bảo mật; Xoá tài khoản và dữ liệu; Khi chính sách thay đổi. Điều khoản có 6 mục: Điều kiện sử dụng; Lịch trình do AI đề xuất; Giá và thời gian; Nội dung bạn đăng; Đi cùng người khác; Ngừng sử dụng.
- Chân trang: "Liên hệ về quyền riêng tư: {email hỗ trợ}".

## Component
`AppBar`, `Switch`, `ListRow`, `BottomSheet`, `Button`, `Avatar`, `StateView`, `Mascot`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: trang web xem trong ứng dụng (thanh trên có nút đóng và mở trình duyệt, mục thu gọn); dòng người đã chặn kèm nút "Bỏ chặn".

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mặc định | Ghi nhớ tắt, không có dòng "La Cà đang nhớ" | Bật công tắc |
| Đã bật ghi nhớ | Hiện dòng "La Cà đang nhớ" kèm số điều | Mở tấm trượt |
| Tắt ghi nhớ khi đang có điều được nhớ | Snackbar "Đã tắt và xoá hết ghi nhớ" | "Hoàn tác" |
| Quên một điều | Dòng biến mất, snackbar "Đã quên: {điều}" | "Hoàn tác" |
| Bật, tắt báo cáo lỗi | Snackbar "Cảm ơn bạn. Lỗi sẽ được gửi khi ứng dụng gặp sự cố" hoặc "Không gửi báo cáo lỗi nữa" | Không có |
| Bật, tắt hiện trên Google | Snackbar "Trang của bạn có thể mất vài ngày mới hiện trên Google" hoặc "Google có thể mất vài ngày mới gỡ trang của bạn" | Không có |
| Ngừng dùng vị trí | Snackbar "Đã ngừng dùng vị trí" | "Hoàn tác" |
| Cho phép vị trí, hệ điều hành từ chối ⟨Δ 29/12 ADR-AP-04⟩ | Snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", dòng Vị trí giữ "Đang tắt" | Không có |
| Cho phép vị trí, định vị của máy tắt ⟨Δ 29/12 ADR-AP-04⟩ | Snackbar "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại." | Không có |
| Cho phép vị trí khi đã từ chối hẳn ⟨Δ 29/12 ADR-AP-04⟩ | Snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", dòng Vị trí giữ "Đang tắt"; app không tự mở Cài đặt (Sang chốt 29/12, TASK-160 §11 A7) | "Mở Cài đặt" (mở Cài đặt của app; không mở được thì hiện lại snackbar, không có nút) |
| Bỏ chặn | Dòng biến mất, snackbar "Đã bỏ chặn {tên}" | "Hoàn tác" |
| Chưa chặn ai | Nhân vật chào, "Bạn chưa chặn ai" | Không có |
| Trang văn bản đang tải, lỗi, mất mạng | Theo MASTER §6. Trang văn bản cần có mạng | Thử lại · "Mở bằng trình duyệt" |
| Lưu công tắc lỗi, mất mạng | Theo MASTER §6, công tắc trả về như cũ | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Trang chính sách | `GET /api/app/v1/account/legal` → `privacyPolicyUrl` | Không tải được thì trạng thái lỗi trong trang |
| Trang điều khoản | `GET /api/app/v1/account/legal` → `termsUrl` | Như trên |
| Phiên bản, ngày hiệu lực | Nằm trong nội dung trang web, không phải field | Không hiện dòng này |
| Công tắc báo cáo lỗi | Lưu trên máy | Mặc định tắt |
| Ghi nhớ của La Cà và danh sách điều đang nhớ | Chưa có trong contract | Ẩn cả mục ghi nhớ |
| Hiện trên Google | Không làm (FL F-79, Won't) | Không có công tắc |
| Vị trí, thông báo | Quyền của hệ điều hành trên máy | Không có |
| Người đã chặn | `GET /community/me/blocks`; bỏ chặn `DELETE`, hoàn tác `PUT /community/blocks/{accountId}` (`community-api.md` v0.1.3 §2.3) | Không có tên: "Người dùng". Không có tên người dùng: bỏ dòng "@". Ảnh: chữ cái đầu của tên |
| Nhãn dòng "Thông báo" | `GET /notification/settings`: có ít nhất một loại bật là "Đang bật" | Chưa đọc được: không hiện nhãn |

## Tiêu chí hiển thị
- Người dùng cài app lần đầu → công tắc "Gửi báo cáo lỗi" tắt, không có dữ liệu sử dụng nào được gửi.
- Người dùng tắt "La Cà nhớ sở thích" → mọi điều đang nhớ bị xoá, có "Hoàn tác" trong lúc snackbar còn hiện.
- Người dùng mở "Chính sách quyền riêng tư" → trang mở ngay trong ứng dụng, đóng thì về đúng màn vừa mở.
- Người dùng chưa cho quyền vị trí → mở tấm Vị trí chỉ thấy nút "Cho phép vị trí", hộp xin quyền chỉ hiện khi bấm nút này.
- Người dùng từ chối quyền vị trí → các phần khác của app vẫn dùng được.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-47 | Quyền riêng tư |
| RD-47b | Đã bật ghi nhớ |
| RD-47c | Những điều La Cà đang nhớ |
| RD-47d | Quyền vị trí |
| RD-47e | Người đã chặn |
| RD-47f | Chưa chặn ai |
| RD-47g | Chính sách quyền riêng tư |
| RD-47h | Điều khoản sử dụng |

## Ghi chú
- Phần trong FL: báo cáo lỗi tự chọn, quyền vị trí và thông báo xin đúng lúc, chính sách và điều khoản mở trong ứng dụng (FL-31), lối vào xoá tài khoản (FL-34).
- Phần lấy từ OnDetour, ngoài FL: ghi nhớ của La Cà (OFL-39), hiện trang cá nhân trên Google (OFL-03), công tắc báo trễ khi không mở ứng dụng (bỏ 29/12, TASK-160). Người đã chặn (OFL-28) gần với báo cáo vi phạm của FL-25 (GĐ3). Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- OnDetour có công tắc gửi dữ liệu sử dụng. Màn này bỏ công tắc đó vì GĐ1 không thu analytics (AC-F37.5).
- Báo cáo lỗi dùng Crashlytics (ADR-E09). Mặc định tắt nghĩa là phải tắt thu thập tự động cho tới khi người dùng bật. Cần Mobile TL xác nhận cách làm và khai Data safety khớp.
- Nội dung chính sách và điều khoản trong mockup chỉ là chữ mẫu. Bản thật là trang web công khai, cùng URL khai ở Google Play.
