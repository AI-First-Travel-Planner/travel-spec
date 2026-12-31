# RD-36 · Trang cá nhân

| | |
|---|---|
| Loại | Tab (mục "Tài khoản" ở thanh điều hướng đáy), kèm tấm trượt, bản đồ lớn và màn Đã lưu |
| Tính năng | FL-25 · OnDetour: OFL-01, OFL-26, OFL-27 |
| Giai đoạn | FL-25: GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Một phần. Thẻ Chuyến đi đọc `GET /api/app/v1/trip/trips` (`trip-api.md` v0.5). Ảnh đại diện: `community-api.md` v0.2 §2.1 ⟨Δ 30/12 TASK-169⟩. Mức ai xem được: `GET /api/app/v1/community/me/shares` (`community-api.md` v0.2 §2.5) ⟨Δ 30/12 TASK-172⟩. Người theo dõi, đang theo dõi: `community-api.md` v0.2 §2.2 ⟨Δ 30/12 TASK-183⟩. Check-in: `community-api.md` v0.3 §2.12 ⟨Δ 30/12 TASK-189⟩. Hồ sơ công khai, Đã lưu: chưa có trong contract |
| Export | [`rd-36-trang-ca-nhan.png`](../exports/screens/rd-36-trang-ca-nhan.png) · [`rd-36-trang-ca-nhan@states.png`](../exports/screens/rd-36-trang-ca-nhan@states.png) |
| Bản chạy thử | [`prototype/index.html?man=36`](../prototype/index.html?man=36) · mã `../prototype/man-36.js` |

## Đi vào và đi ra
- Vào: mục "Tài khoản" ở thanh điều hướng đáy.
- Ra: "Đã lưu" (màn Đã lưu), "Ví" (thuộc RD-22 Chi tiêu), "Cài đặt" (RD-39). Chạm một chuyến mở chuyến đó: RD-63 khi đã có lịch, thông tin chuyến khi chưa có ⟨Δ 30/12 TASK-172⟩. Nút đổi ai xem được mở Chia sẻ chuyến đi (RD-14). Chạm một check-in mở bài (RD-09). Chạm người trong danh sách theo dõi mở trang người đó (RD-08). Nút trống mở lên lịch với AI (RD-01); nút mở Check-in (RD-50) có khi làm xong RD-50 ⟨Δ 30/12 TASK-172⟩.

## Bố cục
Thanh trên: "@tên người dùng" lớn, đậm, kèm icon bút; chạm cả dòng là mở "Sửa hồ sơ". Tên dài thì nhỏ chữ và xuống dòng, không cắt. Chưa đặt tên người dùng thì dòng này là tên hiển thị. Bên phải ba nút icon: "Đã lưu", "Ví", "Cài đặt" ⟨Δ 31/12 Sang duyệt mockup⟩. Có thanh điều hướng đáy, mục "Tài khoản" đang chọn.

Từ trên xuống:
- Ảnh đại diện tròn có nút máy ảnh nhỏ ("Đổi ảnh đại diện"). Bên cạnh là tên hiển thị, dưới tên là hai số theo dõi ⟨Δ 31/12 Sang duyệt mockup⟩.
- Dưới ảnh, rộng hết màn: giới thiệu và nút icon Instagram, Facebook (chỉ hiện cái đã điền). Chưa có giới thiệu và liên kết thì thay bằng nút chữ "Thêm vài dòng giới thiệu và liên kết mạng xã hội để mọi người biết thêm về bạn."
- Hai nút số: số đậm ở trên, "người theo dõi", "đang theo dõi" ở dưới. Trình đọc màn hình đọc liền "{n} người theo dõi" ⟨Δ 31/12 Sang duyệt mockup⟩. Chạm số nào mở tấm của số đó, kể cả khi là 0 ⟨Δ 30/12 TASK-183⟩.
- Khi đã tới ít nhất một nơi (chuyến đang đi hoặc đã đi, không tính chuyến sắp đi ⟨Δ 30/12 TASK-172⟩): tiêu đề "Đã tới {n} thành phố", bản đồ Việt Nam nhỏ có ghim ảnh tại từng thành phố, góc có nút "Mở bản đồ lớn". Hai thành phố sát nhau chung một ghim có số. Hoàng Sa, Trường Sa ghi nhãn "Việt Nam".
- Hàng thẻ: "Tất cả", "Check-in {n}", "Chuyến đi {n}", cuối hàng là hai nút "Xem lưới" và "Xem khung" ⟨Δ 31/12 Sang duyệt mockup⟩. Mặc định xem khung. RD-36 và RD-08 dùng chung lựa chọn, nhớ tới khi tắt app. Dưới là danh sách:
  - Xem khung: check-in là thẻ bài như ở Khám phá; chuyến đi là vé nằm ngang.
  - Xem lưới: hai cột, mọi ô cao bằng nhau. Check-in là ô ảnh kín có tên nơi và "Check-in · {ngày}". Chuyến đi là vé đứng, góc ảnh có icon ai xem được.
  - Vé nằm ngang: bên trái là tên, một dòng phụ và ba thông tin ngắn; đường xé; bên phải là ảnh. Vé nào cũng cao bằng nhau. Nơi chưa có ảnh thì hiện icon, không mượn ảnh nơi khác.
  - Vé đứng: ảnh ở trên, đường xé, tên và một dòng tóm tắt.
  - Ba thông tin trên vé của mình: "Ngày", "Ngày đi", "Tình trạng". Dòng phụ là nơi đến; tên chuyến trùng nơi đến thì ghi khoảng ngày.
  - Chuyến đi, xem khung: trên vé có ảnh và tên của mình, "Chuyến đi · {mức xem}", nút icon đổi ai xem được ⟨Δ 31/12 Sang duyệt mockup⟩. Mức xem là "Riêng tư", "Chỉ link" hoặc "Công khai". Chuyến đã lưu lịch ghi khoảng ngày và "Đang đi", "Sắp đi" hoặc "Đã đi"; chuyến khác ghi câu trạng thái như RD-11. Thứ tự như RD-11. ⟨Δ 30/12 TASK-172⟩

Tấm trượt "Sửa hồ sơ": ảnh đại diện có nút máy ảnh; ô "Tên hiển thị" (tối đa 50); ô "Tên người dùng" có "@" phía trước (tối đa 30), dòng nhắc "Bạn bè gõ tên này để mời bạn đi cùng"; ô "Giới thiệu ngắn" gợi ý "Bạn thích đi đâu, ăn gì?" (tối đa 280); ô "Instagram", "Facebook" (dán cả đường link thì chỉ giữ tên); công tắc "Hồ sơ công khai"; nút "Lưu".

Công tắc "Hồ sơ công khai" ⟨Δ 29/12 TASK-167⟩: hàng cuối trước nút "Lưu", nền như ô nhập, bấm cả hàng để đổi. Mặc định tắt. Chỉ có hiệu lực khi bấm "Lưu", không có bước xác nhận.
- Tắt: "Người khác mở trang của bạn chỉ thấy ảnh, tên và tên người dùng." ⟨Δ 30/12 TASK-169⟩
- Bật: "Người khác xem được giới thiệu, người theo dõi, lượt thích và chuyến bạn để công khai."

Tấm trượt "Ảnh đại diện" ⟨Δ 30/12 TASK-169⟩: ba dòng có icon: "Chọn từ thư viện", "Chụp ảnh", "Dùng hình mặc định" (chỉ khi đang có ảnh). Câu dưới cùng: "Mọi người đều thấy ảnh này, kể cả khi hồ sơ riêng tư." Máy ảnh là của điện thoại.

Xin quyền máy ảnh ⟨Δ 30/12 TASK-177⟩: bấm "Chụp ảnh" khi chưa có quyền thì hiện tấm "Cho phép dùng máy ảnh", câu "Travel Connect cần quyền máy ảnh để bạn chụp ảnh. App chỉ mở máy ảnh khi bạn bấm “Chụp ảnh”.", nút "Tiếp tục" (mở hộp của Android), nút chữ "Để sau" (về tấm "Ảnh đại diện"). Đã có quyền thì vào thẳng máy ảnh.

Xin quyền xem ảnh ⟨Δ 30/12 TASK-178⟩: bấm "Chọn từ thư viện" lần đầu thì hiện tấm "Cho phép xem ảnh", câu "Travel Connect cần quyền xem ảnh để hiện ảnh trong máy ngay tại đây. Chỉ ảnh bạn chọn mới được tải lên.", nút "Tiếp tục", nút chữ "Chọn ảnh mà không cấp quyền" (mở trình chọn ảnh của Android).

Tấm "Chọn ảnh" ⟨Δ 30/12 TASK-178⟩: lưới ba cột, ô đầu "Chụp ảnh", sau đó là ảnh trong máy, mới nhất trước. Chạm một ảnh là dùng ngay. Người dùng chỉ cho xem một số ảnh thì trên lưới có câu "Bạn đang cho app xem {n} ảnh." và nút "Chọn thêm".

Trong tấm "Sửa hồ sơ", đổi ảnh có hiệu lực ngay, không chờ nút "Lưu" ⟨Δ 30/12 TASK-169⟩. Dưới ảnh có câu "Ảnh đổi ngay, không cần bấm Lưu."; kết quả, câu lỗi và "Hoàn tác" cũng hiện ở dòng này vì tấm che snackbar.

Tấm trượt "Người theo dõi" hoặc "Đang theo dõi": mỗi người một dòng, nút "Đang theo dõi", "Theo dõi" hoặc "Theo dõi lại". Bỏ theo dõi thì dòng vẫn ở đó để bấm lại.

Trong hai tấm này ⟨Δ 30/12 TASK-183⟩: dòng có ảnh đại diện, tên, "@tên người dùng" (chưa đặt thì ẩn) và nút. Mới theo dõi xếp trước, cuộn tới cuối thì tải thêm. Ở tấm "Người theo dõi", người mình chưa theo dõi có nút "Theo dõi lại"; ở tấm "Đang theo dõi", người vừa bỏ theo dõi có nút "Theo dõi". Chạm ảnh hoặc tên thì đóng tấm rồi mở RD-08; quay lại là về Trang cá nhân. Hai số trên trang đổi theo sau khi máy chủ nhận.

Bản đồ lớn: toàn màn, kéo để xem, nút phóng to và thu nhỏ. Thanh trên có nút quay lại và "Đã tới {n} thành phố". Ghim có nhãn tên thành phố. Chạm ghim mở tấm trượt tên thành phố, dòng phụ "{n} chuyến đi · {n} check-in", danh sách chuyến và check-in ở đó.

Màn "Đã lưu": thanh trên nút quay lại, tiêu đề "Đã lưu". Thẻ "Địa điểm", "Bài viết", "Lịch trình", "Sự kiện", kèm số.
- Địa điểm: ảnh hoặc icon loại nơi, tên, địa chỉ (thiếu thì "Địa chỉ: chưa xác định"), ghi chú lúc lưu, nút dấu trang để bỏ lưu.
- Bài viết: lưới ảnh hai cột, tên và người đăng, nút dấu trang.
- Lịch trình: lưới hai cột vé đứng, có tên người đăng ở chân vé, nút dấu trang ở góc ảnh ⟨Δ 31/12 Sang duyệt mockup⟩.
- Sự kiện: dòng sự kiện, nút dấu trang.

## Component
`AppBar`, `BottomNav`, `Avatar`, `Button`, `IconButton`, `Tabs`, `PostCard`, `TextField`, `BottomSheet`, `StateView`, `Mascot`, `Snackbar`, `PlaceRow`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: bản đồ thành phố đã tới (đường biên vẽ sẵn, ghim ảnh, không dùng `MapView`); thẻ chuyến đi trên trang cá nhân kèm mức ai xem được; ô lưới bài đã lưu; tấm giải thích trước khi xin quyền; lưới ảnh trong máy có ô chụp đầu tiên.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa có giới thiệu | Nút chữ mời thêm giới thiệu | Mở "Sửa hồ sơ" |
| Tài khoản mới | 0 người theo dõi, không có bản đồ, thẻ Tất cả rỗng: "Chưa có gì ở đây", "Kể nơi bạn muốn đến, AI sẽ lên lịch." ⟨Δ 30/12 TASK-172⟩ | "Lên lịch với AI" |
| Thẻ Check-in rỗng, tới khi có TASK-192 ⟨Δ 30/12 TASK-172⟩ | Icon máy ảnh, "Bạn chưa check-in nơi nào", nhãn "Sắp có" | Không có |
| Rỗng thẻ Check-in, từ TASK-192 | "Bạn chưa check-in nơi nào", "Chụp một tấm ảnh ở nơi bạn đang đứng để bắt đầu." | "Check-in" |
| Rỗng thẻ Chuyến đi | "Bạn chưa có chuyến đi nào", "Kể nơi bạn muốn đến, AI sẽ lên lịch." | "Lên lịch với AI" |
| Tên người dùng sai | Dòng nhắc đỏ: "Chỉ dùng chữ cái không dấu, số và dấu gạch dưới", "Tên này đã có người dùng" hoặc "Cần ít nhất 3 ký tự". Nút "Lưu" khoá | Sửa ô |
| Tên hiển thị trống | Nút "Lưu" khoá | Điền tên |
| Đang lưu hồ sơ | Nút "Lưu" có vòng chờ, công tắc "Hồ sơ công khai" không đổi được ⟨Δ 29/12 TASK-167⟩ | Chờ |
| Đã lưu hồ sơ | Snackbar "Đã lưu hồ sơ" | Không có |
| Đang tải ảnh lên ⟨Δ 30/12 TASK-169⟩ | Ảnh vừa chọn hiện mờ, vòng chờ quanh ảnh, câu "Đang tải ảnh lên". Nút máy ảnh thành nút x "Dừng tải ảnh" | Dừng thì về ảnh cũ |
| Đổi ảnh từ trang | Snackbar "Đã đổi ảnh đại diện", chỉ sau khi máy chủ nhận | "Hoàn tác" |
| Đang bỏ ảnh, đang hoàn tác ⟨Δ 30/12 TASK-169⟩ | Ảnh đang dùng mờ, vòng chờ quanh ảnh | Chờ |
| Bỏ ảnh ⟨Δ 30/12 TASK-169⟩ | Hình mặc định, snackbar "Đã về hình mặc định" | "Hoàn tác" |
| Đổi ảnh lỗi, mất mạng ⟨Δ 30/12 TASK-169⟩ | Ảnh cũ giữ nguyên. Câu lỗi có icon ngay dưới ảnh, ở lại tới khi xử lý | "Thử lại" |
| Ảnh không dùng được ⟨Δ 30/12 TASK-169⟩ | "Ảnh này không phù hợp quy tắc cộng đồng.", "Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn.", "Định dạng ảnh này chưa được hỗ trợ.", "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." hoặc "Không mở được thư viện hoặc máy ảnh." | "Chọn ảnh khác" |
| Từ chối quyền máy ảnh ⟨Δ 30/12 TASK-177⟩ | "Chưa có quyền dùng máy ảnh." ngay dưới ảnh. Cho phép trong Cài đặt rồi quay lại thì câu này mất | "Mở Cài đặt" |
| Từ chối quyền xem ảnh ⟨Δ 30/12 TASK-178⟩ | Mở trình chọn ảnh của Android; những lần sau mở thẳng, không hỏi lại | Chọn ảnh ở đó |
| Đang tải ảnh trong máy ⟨Δ 30/12 TASK-178⟩ | Ô trống giữ chỗ, ô "Chụp ảnh" vẫn bấm được | Chờ hoặc chụp |
| Máy chưa có ảnh ⟨Δ 30/12 TASK-178⟩ | "Chưa có ảnh nào trong máy", "Chụp một tấm để dùng làm ảnh đại diện." | "Chụp ảnh" |
| Chỉ cho xem một số ảnh, còn 0 ảnh ⟨Δ 30/12 TASK-178⟩ | "Bạn đang cho app xem 0 ảnh.", lưới chỉ có ô "Chụp ảnh" | "Chọn thêm" |
| Lỗi khi cuộn tải thêm ảnh ⟨Δ 30/12 TASK-178⟩ | Giữ ảnh đã có, ô cuối là nút | "Thử lại" |
| Ảnh vừa chạm không dùng được ⟨Δ 30/12 TASK-178⟩ | Ở lại lưới, câu "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." | Chọn ảnh khác |
| Không đọc được ảnh trong máy ⟨Δ 30/12 TASK-178⟩ | "Không đọc được ảnh trong máy", "Thử lại, hoặc chọn bằng trình chọn ảnh của điện thoại." | "Thử lại", "Mở trình chọn ảnh" |
| Đang theo dõi rỗng | "Bạn chưa theo dõi ai. Mở một bài ở Khám phá rồi chọn Theo dõi, bài của họ sẽ có ở tab Bạn bè." | Không có |
| Người theo dõi rỗng | "Chưa có ai theo dõi bạn. Check-in công khai sẽ giúp mọi người tìm thấy bạn." | Không có |
| Đọc danh sách theo dõi: đang tải, lỗi, mất mạng ⟨Δ 30/12 TASK-183⟩ | Theo MASTER §6, nằm trong tấm. Lỗi khi tải thêm thì giữ người đã có, câu lỗi ở cuối danh sách | "Thử lại" |
| Theo dõi, bỏ theo dõi không được ⟨Δ 30/12 TASK-183⟩ | Nút về như cũ, câu lỗi hiện trên tấm | Bấm lại |
| Đã lưu rỗng | Theo thẻ: "Chưa lưu nơi nào", "Chưa lưu bài nào", "Chưa lưu lịch trình nào", "Chưa lưu sự kiện nào", kèm câu hướng dẫn. Thẻ Lịch trình: "Lịch trình bạn lưu từ người khác sẽ nằm ở đây. Chuyến bạn tạo nằm ở Chuyến đi của tôi." ⟨Δ 29/12 BUG-036⟩ | "Mở Khám phá": mở Khám phá (RD-60) |
| Bỏ lưu | Snackbar "Đã bỏ lưu" | "Hoàn tác" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6 | Thử lại |
| Đọc danh sách chuyến lỗi, mất mạng ⟨Δ 30/12 TASK-172⟩ | Câu lỗi nằm trong thẻ Chuyến đi và Tất cả; phần hồ sơ vẫn dùng được, bản đồ ẩn | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh đại diện ⟨Δ 30/12 TASK-169⟩ | `avatar` của `GET /community/me/profile` (`community-api.md` v0.2 §3.1) | Hình mặc định |
| Tên hiển thị, tên người dùng, giới thiệu, Instagram, Facebook | Chưa có trong contract | Ẩn phần chưa có |
| Số người theo dõi, đang theo dõi ⟨Δ 30/12 TASK-183⟩ | `followerCount`, `followingCount` của `GET /community/me/profile` | Thiếu một số thì ẩn cả hai nút |
| Danh sách người theo dõi, đang theo dõi ⟨Δ 30/12 TASK-183⟩ | `GET /community/profiles/{accountId}/followers`, `…/following` | Theo bảng Trạng thái |
| Thành phố đã tới | Ghép từ chuyến đang đi, đã đi ⟨Δ 30/12 TASK-172⟩ và check-in có vị trí. Chuyến: `GET /trip/trips`; check-in: `place.destinationName` ⟨Δ 30/12 TASK-189⟩ | Không có nơi nào thì ẩn cả mục bản đồ |
| Thẻ Chuyến đi | `GET /trip/trips` | Rỗng thì trạng thái rỗng |
| Mức ai xem được của chuyến ⟨Δ 30/12 TASK-172⟩ | `GET /community/me/shares`; đã đọc đủ mà chuyến không có trong danh sách là Riêng tư | Chưa đọc được hoặc đọc thiếu: ẩn nhãn và nút |
| Số người đi | Danh sách chuyến không có | Ẩn |
| Check-in của mình | `GET community/profiles/{accountId}/check-ins`, gồm cả bài Chỉ mình tôi ⟨Δ 30/12 TASK-189⟩ | Theo bảng trạng thái |
| Đã lưu (nơi, bài, lịch trình, sự kiện), ghi chú lúc lưu | Chưa có trong contract | Ẩn nút "Đã lưu" |
| Địa chỉ nơi đã lưu | Chưa có trong contract | "Địa chỉ: chưa xác định" |

## Tiêu chí hiển thị
- Người dùng mở tab Tài khoản lần đầu → thấy hình mặc định và lời mời thêm giới thiệu, không có số giả.
- Người dùng gõ tên người dùng đã có người dùng → thấy "Tên này đã có người dùng" ngay khi gõ, không lưu được.
- Người dùng dán đường link Instagram vào ô → chỉ tên tài khoản được lưu.
- Người dùng chạm một ghim trên bản đồ → thấy danh sách chuyến và check-in ở thành phố đó.
- Người dùng đóng tấm "Sửa hồ sơ" khi đang sửa dở → mở lại vẫn thấy phần đang sửa.
- Người dùng bật "Hồ sơ công khai" rồi lưu → người khác mở trang thấy giới thiệu, số người theo dõi, lượt thích và chuyến công khai. ⟨Δ 29/12 TASK-167⟩

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-36 | Trang cá nhân |
| RD-36b | Bài của mình |
| RD-36c | Chuyến đi |
| RD-36d | Chưa có giới thiệu |
| RD-36e | Tài khoản mới |
| RD-36f | Sửa hồ sơ |
| RD-36g | Tên người dùng đã có người dùng |
| RD-36h | Chọn ảnh đại diện |
| RD-36i | Đang theo dõi |
| RD-36k | Bản đồ lớn |
| RD-36l | Chạm một thành phố |
| RD-36m | Địa điểm đã lưu |
| RD-36n | Lịch trình đã lưu |

## Ghi chú
- Tấm xin quyền và tấm "Chọn ảnh" chưa có trong export; hình lấy ở mockup Sang duyệt 30/12/2026: `travel-connect/spikes/design/rd-36-quyen-anh.html`. Hộp xin quyền, máy ảnh, trình chọn ảnh là của Android, chữ do Android đặt.
- Tấm "Ảnh đại diện" (RD-36h) và các trạng thái đổi ảnh chưa có trong export và `prototype/man-36.js`; hình lấy ở mockup Sang duyệt 30/12/2026: `travel-connect/spikes/design/rd-36-anh-dai-dien.html`. Ảnh đại diện đọc từ `Profile.avatar` (`community-api.md` v0.2 §3.1).
- Công tắc "Hồ sơ công khai" chưa có trong export và `prototype/man-36.js`; hình lấy ở mockup Sang duyệt 29/12/2026: `travel-connect/spikes/design/rd-36-cong-tac-cong-khai.html`.
- Phần trong FL: đăng chuyến đi, lưu lịch trình cộng đồng, tương tác (FL-25, GĐ3).
- Phần lấy từ OnDetour, ngoài FL: hồ sơ công khai có tên người dùng, ảnh, giới thiệu, liên kết mạng xã hội (OFL-01); bản đồ thành phố đã tới (OFL-27); người theo dõi; lưu địa điểm và sự kiện. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- Danh mục ghi Đã lưu có ba nhóm. Mockup có thêm thẻ "Sự kiện", cần chốt.
- Bản đồ đã tới dùng đường biên Natural Earth (phạm vi công cộng), có nhãn Hoàng Sa, Trường Sa thuộc Việt Nam. Không gọi dịch vụ bản đồ.
- Tên người dùng là thứ người khác gõ để mời vào chuyến (FL-27). Quy tắc: chữ cái không dấu, số, dấu gạch dưới, từ 3 ký tự.
