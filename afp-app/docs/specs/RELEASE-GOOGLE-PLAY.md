# RELEASE-GOOGLE-PLAY — checklist phát hành · afp-app

> FL-34 · TR-ATP-01, 04, 05, 06. Chủ: Mobile TL · duyệt: chủ dự án. Tài khoản nhà phát triển **cá nhân** (FL v2.2) ⇒ bắt buộc closed testing trước khi xin production.
> ⚠️ Yêu cầu của Google Play thay đổi theo thời gian — **kiểm lại trang chính sách Play Console** trước mỗi mốc, ghi ngày kiểm vào cột cuối.

## 1. Mốc

| Mốc | Thứ tự | Điều kiện | Ngày kiểm chính sách |
|---|---|---|---|
| Tài khoản Play Console xác minh xong | Trước khi mở closed testing | ADR-E08 | |
| Bản đầu lên closed testing | Sau khi có khung app | Khung app + đăng nhập chạy được | |
| ≥12 người thử tham gia, **liên tục** 14 ngày | Suốt closed testing | Mời dư người; theo dõi số người còn tham gia hằng ngày | |
| Nộp xin production | Sau đủ 14 ngày closed testing | §2 đủ | |
| Công khai | Trước cột mốc M2 | Google duyệt | |

## 2. Checklist trước khi nộp production

**Bản build**
- [ ] AAB ký bằng Play App Signing · version code tăng
- [ ] targetSdk đạt mức Play yêu cầu tại ngày nộp
- [ ] Không còn cờ debug, URL staging, log chi tiết

**Tài khoản và dữ liệu**
- [ ] Xoá tài khoản **trong app** (FL-03) hoạt động trên bản production
- [ ] URL trang **xoá tài khoản qua web** công khai, khai trong Play Console
- [ ] URL **chính sách quyền riêng tư** công khai, khớp hành vi thật (Q-19 nếu nghị định đã có)

**Data safety** (khai theo hành vi thật của bản build)
- [ ] Dữ liệu thu thập: email, hồ sơ du lịch, chuyến đi, vị trí: khai từ bản có phiếu đầu tiên gửi toạ độ lên máy chủ (TASK-162 gửi vị trí gần đúng, TASK-035 gửi vị trí chính xác): không chia sẻ, tuỳ chọn, chỉ khi app mở, không lưu (ADR-E10 sửa 28/12, ADR-AP-04). TASK-160 chỉ xin quyền, chưa thu. Bản có TASK-160, 161 mà chưa có TASK-162 hoặc TASK-035 không lên track production: xin quyền vị trí mà chưa dùng (Sang chốt 29/12)
- [ ] Chia sẻ với bên thứ ba: nhà cung cấp AI, bản đồ/tuyến, email, crash/analytics (theo ADR-E03…E06). Từ bản có TASK-165: vị trí gần đúng có thể tới Vietmap, vì bản đồ tải ô quanh chỗ người dùng khi bấm "Về vị trí của tôi"; soát định nghĩa "chia sẻ" của Play rồi khai trước khi bản đó lên track production, câu "không chia sẻ" ở dòng trên không áp cho trường hợp này (Sang chốt 29/12). Từ bản có TASK-225: **vị trí chính xác** có thể tới Vietmap, vì bản đồ nhỏ ở bước chọn nơi check-in xem ở mức đường phố (ADR-E05 S29); khai trước khi bản đó lên track production, và chính sách quyền riêng tư phải nêu Vietmap biết khu vực người dùng đang đứng
- [ ] Ảnh: khai từ bản có TASK-169 (ảnh đại diện): thu thập, tuỳ chọn, gửi tới kho ảnh Cloudinary, đã bỏ vị trí trên máy; soát định nghĩa "chia sẻ" của Play cho kho ảnh trước khi khai (`media-api.md` §3.4)
- [ ] Check-in (TASK-191, 192): vị trí chính xác, thu thập, tuỳ chọn, chỉ khi app mở, không lưu; ảnh check-in, nội dung bài, chi phí tự ghi: thu thập, tuỳ chọn, người khác xem được theo mức người dùng chọn. Khai trước khi bản có TASK-191 lên track production; bản có TASK-191 mà chưa có TASK-192 thì không lên. Bài của người dùng cho người khác xem: soát chính sách nội dung do người dùng tạo của Play cùng B-21 (Sang chốt vị trí chính xác 30/12)
- [ ] Quyền xem ảnh: bản có TASK-178 phải khai lý do dùng `READ_MEDIA_IMAGES` trên Play Console **trước khi lên bất kỳ track nào**, đọc lại chính sách quyền ảnh và video của Play tại ngày nộp. Bị từ chối thì gỡ TASK-178, giữ trình chọn ảnh của Android (ADR-AP-03 sửa 30/12)
- [ ] Số điện thoại: khai từ bản có TASK-173: thu thập, tuỳ chọn, để quản lý tài khoản; Google (Firebase) nhận và giữ số khi gửi mã SMS; soát định nghĩa "chia sẻ" của Play trước khi khai; chính sách quyền riêng tư nhắc số điện thoại
- [ ] Mã hoá khi truyền · người dùng yêu cầu xoá được

**Nội dung**
- [ ] Phân loại nội dung (content rating)
- [ ] Ứng dụng có nội dung do AI tạo: kiểm chính sách Play về AI tại ngày nộp; có cách người dùng báo nội dung sai
- [ ] Mô tả store, ảnh chụp màn hình, biểu tượng — không hứa tính năng GĐ2/GĐ3

**Closed testing**
- [ ] Đủ ≥12 người thử trong ≥14 ngày liên tục (tính đến ngày nộp)
- [ ] Phản hồi người thử đã xử lý hoặc ghi lý do không xử lý

## 3. Sau khi công khai
- [ ] Theo dõi độ sẵn sàng máy chủ từ tháng đầu (NFR-ATP-12)
- [ ] Bản sửa lỗi đi closed testing trước, trừ lỗi xoá dữ liệu hoặc lộ dữ liệu cá nhân (NEW-FEATURE-WORKFLOW §3)
