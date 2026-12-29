# TEST_PLAN — afp-app · v0.1 (khung) · 23/10/2026

> Mobile TL (Yến Nhi) sở hữu; không có QA riêng — người viết tự test, Sang duyệt PR; e2e xuyên hệ do người backend chạy luân phiên (`docs/specflow/ROLES-AND-AGENTS.md` §1). Smoke chạy trên **máy Android thật** với staging. Test case sinh cùng lúc với task.

## (a) Smoke — đường chính

| SP | Kịch bản | F-GD1 / FL | Kỳ vọng chính |
|---|---|---|---|
| SP-01 | Đăng ký email → xác minh → đăng nhập; đăng nhập Google | FL-01 | Vào được màn chính; phiên còn sau khi tắt app |
| SP-02 | Tạo chuyến đi 1 điểm đến, bỏ trống tuỳ chọn → chờ AI → ≤3 phương án | FL-04, 05, 07 | Có tiến trình; phương án theo thứ tự nhịp đi, có tên nhịp (`pace`; `null` thì "Phương án {rank}"); nhãn "chưa gồm"/"chưa xác định" đúng chữ |
| SP-03 | Chọn và lưu → tắt app → mở lại | FL-15 | Lịch trình còn nguyên |
| SP-04 | Sửa tay: đổi giờ gây chồng giờ | FL-16 | Cảnh báo, không chặn |
| SP-05 | Xem bản đồ + tuyến; địa điểm thiếu toạ độ | FL-17 | Báo thiếu dữ liệu, không crash |
| SP-06 | Xoá tài khoản trong app (2 bước) → đăng nhập lại | FL-03 | Tài khoản cũ không còn |
| SP-07 | Mất mạng giữa lúc chờ AI | FL-07 | Trạng thái mất mạng + thử lại; không tạo trùng (Idempotency-Key) |
| SP-08 | Mở Chuyến đi của tôi (staging) → xoá một chuyến → mở lại danh sách | F-40, F-41 (TASK-019) | Danh sách đúng nhóm Đang đi / Sắp đi / Đã đi, tên chuyến ghép từ điểm đến, dòng thiếu dữ liệu ẩn thay vì hiện 0; xoá có xác nhận, chuyến biến mất cả sau khi tải lại; mất mạng hoặc lỗi có thử lại |
| SP-09 | Mở tab Tài khoản (staging) → Sửa hồ sơ, đổi tên người dùng sang một tên đã có người dùng rồi sang tên mới → Lưu → tắt app, mở lại | F-68 (TASK-016) | Trang hiện hồ sơ của chính tài khoản, không có dữ liệu mẫu; tên trùng báo "Tên này đã có người dùng" và khoá Lưu; lưu xong báo "Đã lưu hồ sơ", tên mới còn sau khi mở lại; mất mạng hoặc lỗi có thử lại |
| SP-10 | Cài đặt → Hồ sơ du lịch (staging) → chọn sở thích, Xe máy rồi Ô tô cá nhân, ngân sách 5 triệu → Lưu hồ sơ → tắt app, mở lại | F-07 (TASK-014) | Hồ sơ hiện giá trị của chính tài khoản; phương tiện chỉ còn một (Ô tô cá nhân sáng ở cả hai nhóm); lưu xong báo "Đã lưu hồ sơ du lịch.", mở lại còn đúng; mất mạng hoặc lỗi có thử lại |
| SP-11 | Chuyến đi của tôi (staging) → Quản lý chuyến đi → Điểm đến và ngày đi → đổi ngân sách → Lưu thay đổi → mở lại; sửa cùng chuyến ở hai máy; tắt mạng rồi lưu | F-23, F-41 (TASK-026, TASK-163) | RD-31 hiện đúng thông tin chuyến; lưu xong báo "Đã lưu", mở lại còn đúng; máy lưu sau báo "Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại." và Tải lại ra bản mới; mất mạng có thử lại, giữ dữ liệu đã nhập |
| SP-12 | Trang cá nhân (staging) → Sửa hồ sơ, đổi tên → Lưu → bánh răng Cài đặt | FR-KP-68 (TASK-027) | Khối tài khoản hiện đúng tên vừa lưu, không còn tên mẫu; đang tải thì chưa hiện tên, email vẫn hiện |
| SP-14 | Lịch trình từng ngày của chuyến đã có lịch (staging) → nút cộng → Địa điểm tham quan → gõ không dấu → chọn nơi → chọn ngày, giờ, thời lượng → Thêm vào chuyến đi → tắt app, mở lại; sửa cùng lịch ở hai máy; tắt mạng rồi thêm | F-30, F-25 (TASK-032) | Tìm ra nơi có dấu; báo "Đã thêm vào {ngày}", mở lại nơi mới còn, nơi cũ còn đủ và đúng giờ; máy lưu sau báo "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." và Tải lại ra bản mới; mất mạng có thử lại, giữ lựa chọn, không thêm hai lần |
| SP-15 | Tạo mới (staging) → chọn 3 điểm đến, chưa chọn phương tiện → mở Thứ tự điểm đến → so hai tab → Dùng thứ tự này; đổi phương tiện sang Máy bay rồi mở lại; tắt mạng rồi đổi thứ tự | F-18 (TASK-083) | Tổng thời gian lấy từ máy chủ, làm tròn 15 phút; câu ghi "theo đường bộ", đổi sang Máy bay thì "theo máy bay"; thiếu dữ liệu ghi "chưa xác định"; dùng thứ tự nào thì điểm đến ở Thông tin chuyến đổi theo; dòng Phương tiện không tự đổi; mất mạng có "Thử lại", vẫn tự xếp được |
| SP-16 | Chuyến đã có lịch (staging) → Tuỳ chọn chuyến đi → Chi phí ước tính → Sửa ngân sách ở RD-31 → quay lại; ở lịch từng ngày xem dòng "Đêm" và "Ăn uống trong ngày"; mở một phương án chưa chọn → Chi phí ước tính | F-33, F-29 (TASK-095, 096, 097) | Số khớp máy chủ và cập nhật sau khi sửa ngân sách; nhóm thiếu giá ghi "chưa gồm", không hiện 0; tổng của phương án bằng số trên thẻ so sánh |
| SP-17 | Tạo mới (staging) → chọn nơi, ngày, ngân sách, giờ đi 07:30, giờ về 18:00 → lưu → mở lại, đổi giờ đi, xoá giờ về; đổi thành đi trong ngày với giờ về trước giờ đi | F-17, F-23 (TASK-099) | Mở lại còn đúng giờ vừa lưu; giờ ngược trong ngày thì báo "Đi trong ngày thì giờ về phải sau giờ đi." và nút tắt |
| SP-18 | Tạo mới (staging), để trống số người → Lên lịch với AI → chọn 4 người → Lên lịch; làm lại với chuyến khác và bấm Bỏ qua | F-17 (TASK-100) | Hỏi số người một lần; chọn thì chuyến ghi 4 người, bỏ qua thì chuyến để trống và vẫn lên lịch |
| SP-19 | Cài đặt (staging, tài khoản đã chặn ít nhất một người) → Người đã chặn → Bỏ chặn → Hoàn tác → Bỏ chặn → tắt app, mở lại; tắt mạng rồi mở màn | F-71 (TASK-101) | Danh sách đúng của tài khoản; mở lại không còn người vừa bỏ chặn; mất mạng thì báo mất mạng, không báo "Bạn chưa chặn ai" |
| SP-20 | Cài đặt (staging) → Thông báo → bật "Người theo dõi và bài mới" → tắt app, mở lại; tắt mạng rồi đổi công tắc; vào Quyền riêng tư. Máy Android 13+ cài mới: xem dòng Thông báo ở Cài đặt, rồi bật công tắc đầu tiên | F-12 (TASK-102, TASK-155) | Chỉ có hai công tắc, giữ đúng lựa chọn; mất mạng thì công tắc về như cũ và báo lỗi; dòng Thông báo ở Quyền riêng tư ghi đúng Đang bật hoặc Đang tắt. Chưa có quyền thì dòng Thông báo ở Cài đặt ghi "Đang tắt"; bật công tắc đầu tiên thì hộp quyền của Android hiện một lần |
| SP-21 | Cài đặt và Quyền riêng tư (staging) → Chính sách quyền riêng tư, Điều khoản sử dụng → đóng; tắt mạng rồi bấm lại | F-10 (TASK-103) | Mở đúng trang thật trong app, đóng thì về màn cũ; mất mạng thì báo và có Thử lại; không còn dòng góp ý, mã giới thiệu, hoạt động của bạn |
| SP-22 | Cài đặt (staging) → Đăng xuất → tắt hẳn app, mở lại → đăng nhập tài khoản khác; làm lại khi tắt mạng | F-09 (TASK-015) | Về màn chào, mở lại vẫn ở màn chào; tài khoản sau không thấy chuyến, ảnh, ghi nhớ của tài khoản trước; tắt mạng vẫn đăng xuất được |
| SP-23 | Lịch trình từng ngày (staging) → nút cộng → Địa điểm tham quan → gõ "zzz" → Nhập thủ công → Chọn ngày và giờ → Thêm vào chuyến đi → tắt app, mở lại → thêm tiếp một nơi có sẵn; tắt mạng rồi thêm, bật lại, Thử lại | F-30 (TASK-033) | Tên điền sẵn "zzz"; báo "Đã thêm vào {ngày}", mở lại nơi tự nhập còn đúng giờ, thêm nơi có sẵn sau đó vẫn được; Thử lại không thêm hai lần |
| SP-24 | Như SP-23, thêm bước Ghim vị trí trên bản đồ → kéo bản đồ → Ghim ở đây; tắt mạng rồi mở màn ghim | F-30 (TASK-107) | "Đã ghim vị trí", nơi lưu đúng chỗ đã ghim; mất mạng thì báo không tải được bản đồ, quay lại vẫn thêm được nơi không ghim |
| SP-25 | Trang chủ (staging) → Hỏi La Cà → bấm "Gợi ý nơi đi cuối tuần" → chạm một thẻ nơi đi; quay lại, gõ "đặt vé máy bay"; tắt mạng rồi gửi | F-37 (TASK-121) | Thấy "La Cà đang nghĩ" rồi câu trả lời; thẻ mở RD-06; câu đặt vé nhận lời "chưa trả lời được", lịch không đổi; mất mạng thì báo, câu còn trong ô |
| SP-26 | Lịch trình chuyến đã có lịch (staging) → nút La Cà → "Ngày 2 bắt đầu muộn hơn" → Đồng ý → Hoàn tác; nhờ lại → Đồng ý → Xem lịch trình; nhờ lại → sửa lịch ở máy khác → Đồng ý | F-37 (TASK-122, TASK-124) | Thẻ cũ → mới, lịch chưa đổi trước khi Đồng ý; Đồng ý thì RD-63 đổi; Hoàn tác trong 5 giây thì về như cũ, báo "Đã hoàn tác"; Xem lịch trình về đúng ngày 2; lịch đã sửa ở máy khác thì báo "Lịch trình đã khác lúc đề xuất…", không ghi đè |
| SP-27 | Máy thật Android 13+ (staging) → đăng nhập → Thông báo → "Bật thông báo" → Cho phép; tài khoản khác thích bài khi app ở nền, khi đã tắt, khi đang mở; bấm thông báo; đăng xuất rồi cho tài khoản kia thích lại | F-77 (TASK-153, TASK-154, TASK-152) | Hộp xin quyền của Android chỉ hiện khi bấm; có thông báo cả ba lúc (lúc đang mở chỉ sau CR-017, TASK-152); bấm mở RD-05; sau đăng xuất không nhận thông báo của tài khoản cũ |
| SP-28 | Chuyến đi của tôi (staging), chuyến đã có lịch → menu ba chấm → Chia sẻ chuyến đi → Công khai → đóng màn → Công khai → kể một câu → Đăng → Sửa bài đăng → Lưu → Chỉ link; tắt mạng rồi bấm Đăng | F-48 (TASK-050) | Đóng màn thì mức giữ như cũ; đăng xong bài hiện ở Khám phá tab Dành cho bạn; sửa xong thấy câu mới; chọn Chỉ link thì bài rời Khám phá, link vẫn giữ; mất mạng thì báo, chữ đã gõ còn |
| SP-29 | Chuyến đi của tôi (staging), chuyến đã có lịch → menu ba chấm → Chia sẻ chuyến đi → Chỉ link → Chép link, Gửi link → Đổi link khác → Riêng tư → đóng, mở lại tấm; lắc máy xem log; tắt mạng rồi đổi mức | F-48 (TASK-049) | Đổi mức có báo, link sau khi đổi khác link trước; về Riêng tư thì hết link, mở lại vẫn Riêng tư; log không hiện link chia sẻ; mất mạng thì báo và giữ mức cũ |
| SP-30 | Khám phá (staging), tài khoản có chuyến đang đi, chưa cho vị trí → tab đầu mang tên thành phố của chuyến → Bật vị trí → Để sau → Bật vị trí → Tiếp tục → Không cho phép; tài khoản không có chuyến đang đi | F-61 (TASK-161) | Tab đầu mang tên thành phố, bài ở thành phố đó, không còn "Đà Nẵng" cố định; hộp quyền chỉ hiện sau Tiếp tục; Không cho phép thì báo "Chưa bật được vị trí…", bảng tin giữ nguyên; không có chuyến thì tab "Gần bạn" có nút Bật vị trí |
| SP-31 | Khám phá (staging) → Bản đồ → đổi lớp Tham quan, Ăn uống → chạm một ghim, quay lại → kéo tấm dưới lên; đổi thành phố, lưu một nơi, mở Đã lưu; khi B-36 đóng: mở một nơi có ảnh trên thẻ; lớp Lịch trình, mở một chuyến; kéo bản đồ → Tìm ở khu vực này; Về vị trí của tôi, thử cả cho và không cho; tắt mạng rồi mở lại màn | F-66 (TASK-133, 134, 164, 165; mỗi phiếu chạy phần của mình) | Ghim và thẻ đúng lớp, đúng thành phố; ghim mở đúng nơi; nơi vừa lưu có ở Đã lưu; ảnh trên thẻ có dòng ghi công ở RD-06; từ chối vị trí thì bản đồ vẫn dùng được; mất mạng có Thử lại |
| SP-32 | Khám phá (staging) → mở trang một người có chuyến công khai tới hai thành phố trở lên → xem bản đồ → chạm một ghim → mở một chuyến, quay lại → Mở bản đồ lớn, phóng to, chạm ghim; mở trang người có hồ sơ riêng tư; tắt mạng rồi mở trang; mở Trang cá nhân → Mở bản đồ lớn, phóng to, kéo | F-70 (TASK-168) | "Đã tới N thành phố" khớp số nơi có trên bản đồ; tấm ghi đúng chuyến đi qua nơi đó; bản đồ lớn ghi tên người đó; hồ sơ riêng tư và lúc mất mạng không có bản đồ; bản đồ nhỏ ở Trang cá nhân như cũ; bản đồ lớn ở cả hai màn: phóng, kéo thì ghim vẫn đúng thành phố |
| SP-33 | Tài khoản A (staging) → Sửa hồ sơ → bật Hồ sơ công khai → Lưu; tài khoản B mở trang của A; A tắt lại → Lưu; B mở lại trang; tắt mạng rồi A bật và Lưu | F-68, F-70 (TASK-167) | Lúc bật, B thấy giới thiệu, số người theo dõi, lượt thích, chuyến công khai, không thấy chuyến Riêng tư và Chỉ link; lúc tắt, B thấy "Tài khoản riêng tư"; mất mạng thì tấm còn mở, công tắc giữ vị trí |

## (b) Automation

| Lớp | Phạm vi |
|---|---|
| Unit | State, map dữ liệu, định dạng tiền, nhãn dữ liệu thiếu |
| Widget/UI | 4 trạng thái mỗi màn |
| Contract | Parse fixture theo `api-contracts/*` (field lạ bỏ qua) |
| E2E | SP-02, SP-03 trên máy thật |

## (c) Google Play và quyền riêng tư
- [ ] Xoá tài khoản có trong app và link trang web xoá tài khoản
- [ ] Quyền chỉ xin khi cần; từ chối vẫn dùng được phần còn lại
- [ ] Không log token, email; crash report không chứa dữ liệu cá nhân
- [ ] Data safety khớp hành vi thật của bản build

## (d) Regression
<!-- Bổ sung khi có bug trên luồng chính -->
