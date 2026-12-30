# ADR-E11: Kho ảnh người dùng — Cloudinary, app tải thẳng bằng chữ ký của Backend

**Status**: Accepted (Sang duyệt 21/12/2026) · **Scope**: afp-backend (`media`, `integrations/media`) · afp-app (tải ảnh) · contract [`media-api.md`](../api-contracts/media-api.md) · chính sách quyền riêng tư
**Người quyết**: Sang (P1) · **Đối trọng**: Bình (Backend TL) · **Chặn**: [CR-008](../cr/CR-008-anh-media.md) · mọi tính năng có ảnh (ảnh bìa, kỷ niệm, hoá đơn, check-in, ảnh đại diện, ảnh trong chat, đóng góp địa điểm)

> Ghi nhận: Bình báo Sang duyệt 21/12/2026 (gồm mục 4, 8, 9).
>
> Soạn 19/12/2026. Nguồn nghiệp vụ: RD PRD v0.8 FR-NN-87, NFR-03, AC-NN-87.1 → 87.3 (`travel-connect/docs/rd-spec/PRD.md`, nhánh `spike/rd-01-ngan-sach-so-tien`). Hướng đã chốt: TECH-ARCHITECTURE v0.3 §4.8 (Sang chốt Cloudinary 16/12/2026; CQ-M01, M02, M03 chốt 17/12/2026 trong nháp `media.md`). Liên quan: ADR-E02 (stack), E07 (mock-first), E09 (quan sát).

## Context

- Nhiều màn RD cần ảnh người dùng: bìa và kỷ niệm chuyến (FR-CD-42, 44), hoá đơn (FR-CD-57), check-in và ảnh đại diện (FR-KP-62, 68), ảnh trong chat (FR-KP-72, 73), đóng góp địa điểm (FR-KP-74, 75). `community-api.md` v0.1 §1.2 đã hoãn check-in và ảnh đại diện vì chưa có ADR này.
- Ràng buộc nghiệp vụ: ảnh tối đa 10 MB, JPEG/PNG/WebP/HEIC/HEIF (AC-NN-87.1, 87.2); bỏ toạ độ GPS (NFR-03); kiểm nội dung trước khi công khai (AC-NN-87.3).
- Backend hiện chạy **một replica** trên Railway (ADR-E02 D4), không có ổ đĩa dùng chung cho tệp; CSDL không hợp để giữ byte ảnh.
- Rule 03 luật 1: chỉ `integrations/` gọi dịch vụ ngoài. Hướng "app tải thẳng lên kho" là **ngoại lệ mới**: hiện chỉ đăng nhập Google (E06) và bản đồ hiển thị (E05) cho app gọi thẳng dịch vụ ngoài.
- Không phát hành Google Play (CR-001), nhưng vẫn phải khai trong chính sách quyền riêng tư bên nhận dữ liệu và xoá thật khi xoá tài khoản (Luật 91/2025, `00-authority` §D).

## Options

| Tiêu chí | A. Cloudinary, app tải thẳng bằng chữ ký Backend cấp | B. Cloudinary, app gửi ảnh qua Backend rồi Backend đẩy lên | C. Kho đối tượng (Firebase Storage / S3) + Backend tự xử lý ảnh |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ: định dạng, thu nhỏ, bỏ metadata khoá trong tham số đã ký; cỡ tệp do trần 10 MB của gói Free chặn; kiểm nội dung bằng add-on | Đủ | Phải tự làm thu nhỏ, bỏ EXIF, kiểm nội dung (thêm dịch vụ thứ hai) |
| Tải Backend | Không đi qua Backend | 10 MB mỗi ảnh qua tiến trình duy nhất, chiếm thread và băng thông Railway | Như A nếu dùng URL ký; xử lý ảnh nặng trong tiến trình |
| Kịp lịch | Nhanh nhất; Sang đã chốt hướng | Chậm hơn A ít | Chậm nhất |
| Rủi ro khoá nhà cung cấp | Trung bình: sau adapter `MediaStorage`, app chỉ thấy `upload.url` + `fields` | Thấp hơn A: app không biết kho | Thấp |
| Quyền riêng tư | Ảnh tới Cloudinary (bên thứ ba); app bỏ GPS trước, kho bỏ thêm lần nữa | Như A | Ảnh ở Google/AWS; vẫn cần dịch vụ kiểm ảnh bên thứ ba |
| Cách thử nhanh (spike ≤4h) | Một tài khoản Cloudinary miễn phí: ký tham số, tải bằng `curl`, đọc lại bằng Admin API, kiểm EXIF bản lưu | — | — |

## Decision

Chọn **A**.

1. **Ngoại lệ "gọi thẳng dịch vụ ngoài"**: app được tải **byte ảnh** thẳng lên địa chỉ Backend trả về, chỉ với tham số Backend đã ký; app không giữ khoá, không gọi API nào khác của kho. Mọi việc còn lại (xin chữ ký, kiểm lại, kiểm nội dung, sinh URL xem, xoá) đi qua Backend.
2. **Tham số khoá trong chữ ký**: thư mục theo tài khoản, `public_id` do Backend đặt bằng `mediaId`, `type=authenticated`, định dạng cho phép, `overwrite=false`, incoming transformation `c_limit,f_jpg,fl_force_strip,h_2048,w_2048`. `api_secret` chỉ ở biến môi trường Backend.
   - `fl_force_strip` và `f_jpg` là bắt buộc: chỉ thu nhỏ thì JPEG, PNG không quá 2.048 px vẫn giữ nguyên GPS; riêng `fl_force_strip` vẫn để sót GPS ở PNG. Mọi ảnh vì vậy lưu thành JPEG, PNG mất nền trong suốt.
   - `overwrite=false` là bắt buộc: thiếu nó, app dùng lại chữ ký để thay ảnh khác sau khi ảnh đã qua kiểm.
   - Kho nhận chữ ký tới 1 giờ kể từ `timestamp`. Hạn 15 phút do **Backend** giữ ở bước `complete`: `created_at` của ảnh ở kho sau `expiresAt` ⇒ xoá ở kho, coi như chưa tải.
3. **Kiểm lại sau khi tải**: `POST /media/uploads/{mediaId}/complete` đọc tài nguyên bằng Admin API, kiểm định dạng, chủ sở hữu (theo thư mục) và **không còn trường GPS** trong `image_metadata` trước khi đổi trạng thái; còn GPS ⇒ xoá ở kho, `failed`. Dung lượng ở kho là của bản đã thu nhỏ; tệp gốc quá 10 MB bị kho từ chối ngay lúc tải.
4. **Kiểm nội dung**: add-on kiểm duyệt của Cloudinary (ứng viên Amazon Rekognition AI Moderation) cho mọi loại ảnh trừ `receipt`, `assistant_attachment` (CQ-M03). Ảnh chưa `ready` thì không gắn được vào đâu.
   - **Demo dùng bản kiểm giả** (Bình chốt 19/12/2026; Sang duyệt 21/12/2026): tài khoản chưa đăng ký add-on, ký kèm `moderation=aws_rek` thì kho trả `420` và hỏng cả lượt tải. Bản giả bật bằng biến riêng `INTEGRATION_MEDIA_MODERATION=mock|cloudinary`, nên dùng được cùng kho thật. Bản giả cho mọi ảnh đạt, trừ ảnh mẫu dùng để thử từ chối, tức là **không** kiểm nội dung thật. Bật add-on là đổi cấu hình, sau khi xem giá; phải có add-on trước khi mở cho người dùng thật.
5. **Phát ảnh**: chỉ qua URL có ký do Backend sinh khi trả dữ liệu; app không lưu URL lâu dài. URL ký không có hạn, CDN giữ tới 30 ngày. Ảnh bị ẩn hoặc chủ bị khoá: Backend thôi sinh URL và **đổi `public_id` sang mã ngẫu nhiên**, giữ `type=authenticated`, kèm `invalidate=true`; CSDL lưu `public_id` hiện tại tách khỏi `mediaId`. **Không dùng `type=private`**: ảnh `private` mở được bằng URL không ký.
6. **Xoá**: hết đối tượng giữ, xoá chuyến, xoá tài khoản ⇒ xoá tài nguyên trên kho (gốc và bản biến đổi) trong vòng 7 ngày, chạy nền sau commit, có thử lại. Lệnh xoá luôn kèm `invalidate=true`; thiếu nó, URL cũ vẫn mở được từ CDN.
7. **Adapter** `MediaStorage` trong `integrations/media`: bản thật Cloudinary, bản giả trong bộ nhớ (ADR-E07). Prod không khởi động với bản giả, kể cả bản kiểm nội dung giả (mục 4).
8. **Cách gọi Cloudinary từ Backend** (Bình chốt 19/12/2026: đường 1; Sang duyệt 21/12/2026):
   - **Đường 1 (chọn)**: REST bằng `RestClient` của Spring, tự ký SHA-256 theo tài liệu Cloudinary, **không thêm thư viện** (giống Gemini, Vietmap, Firebase REST). Giá: tự viết ký tham số và ký URL xem, khoảng 100 dòng có test.
   - **Đường 2 (không chọn)**: Cloudinary Java SDK (`com.cloudinary:cloudinary-http5`). Giá: thêm dependency (hard rule #5, cần ghim version, license MIT, dòng `02-tech-stack.md`).
9. **Nhận kết quả kiểm nội dung** (Bình chốt 19/12/2026: đường 1; Sang duyệt 21/12/2026):
   - **Đường 1 (chọn)**: Backend hỏi lại Admin API theo lịch cho ảnh `processing` (một replica, không mở endpoint công khai), quá 60 giây ⇒ `failed`. Admin API gói Free cho 500 lượt mỗi giờ ⇒ hỏi theo lô hoặc giãn nhịp, không hỏi 2 giây một lần cho từng ảnh.
   - **Đường 2 (không chọn)**: webhook `notification_url` của Cloudinary về `/internal/media/moderation` có kiểm chữ ký. Giá: mở đường công khai, cần chống giả mạo.

10. **Ảnh địa điểm do đội nạp** (bổ sung 26/12/2026 theo CR-014; Bình đề xuất, **chờ Sang duyệt**):
   - Nguồn đợt đầu: Wikimedia Commons, chỉ giấy phép `CC0`, `Public domain`, `CC BY`, `CC BY-SA`. Không lấy `NC`, `ND`, không lấy từ Google Maps. Ngoại lệ cho quán ăn, chỗ ở ở bản demo nội bộ: mục 12.
   - Đường nạp: lệnh vận hành ở Backend tải ảnh về rồi đẩy lên kho bằng tham số đã ký ở mục 2, không qua App, không có endpoint mới. Đây là ngoại lệ duy nhất cho việc byte ảnh đi qua Backend; lệnh chạy ở tiến trình riêng.
   - Thư mục `<MEDIA_FOLDER>/places/`, tách khỏi thư mục tài khoản. Ảnh không có dòng trong bảng `media`, nên không bị dọn sau 24 giờ và không mất khi xoá tài khoản.
   - Không kiểm nội dung bằng add-on: đội chọn và người duyệt từng ảnh.
   - Phát ảnh bằng URL ký như mục 5. Phương án và lịch trình đã lưu không giữ URL, Backend điền lại theo `id` địa điểm khi trả.
   - Bỏ ảnh khỏi tệp rồi chạy lại lệnh ⇒ xoá dòng CSDL, sau đó xoá ở kho.

11. **Ảnh điểm đến do đội nạp** (bổ sung 29/12/2026 theo travel-backend issue 119, TASK-174; Sang đồng ý, Bình báo lại 29/12/2026):
   - Nguồn, giấy phép, đường nạp, cách phát và cách xoá như mục 10. Lệnh nạp riêng, thư mục `<MEDIA_FOLDER>/destinations/`.
   - Ngoại lệ "byte ảnh đi qua Backend" ở mục 10 áp cho cả lệnh này.
   - Ảnh ngang, bản lưu ở kho rộng ít nhất 1.200 px. Người duyệt từng ảnh trước khi nạp.

12. **Ngoại lệ: ảnh Google Maps cho bản demo nội bộ** (bổ sung 30/12/2026 theo [CR-020](../cr/CR-020-anh-google-maps-demo.md); Bình chọn 30/12/2026; Sang đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR):
   - Chỉ cho địa điểm chưa có ảnh ở kho: quán ăn, quán cà phê, chỗ ở; từ 31/12/2026 thêm điểm tham quan (CR-020 §8; Bình chọn 31/12/2026; chờ Sang duyệt trên PR). Điểm đến vẫn theo mục 11.
   - Ảnh này chưa có giấy phép. Không ghi giấy phép, không ghi là ảnh đội tự chụp: `author` là "Google Maps", `sourceUrl` là trang của nơi đó trên Google Maps.
   - Không đưa vào kho. Backend chỉ lưu link gốc ở bảng riêng và ghép tham số cỡ lúc trả; App tải ảnh thẳng từ máy chủ ảnh của Google. Đây là ngoại lệ của mục 5 (URL ký) và của luật "gọi thẳng dịch vụ ngoài" như mục 1.
   - Có cờ `PLACES_EXTERNAL_PHOTOS`, mặc định tắt. Tắt cờ thì mọi ảnh loại này không còn trong response.
   - **Trước khi mở cho người ngoài nhóm: tắt cờ và xoá hết dữ liệu trong bảng.**

## Consequences

- Tốt: Backend không chịu tải byte ảnh; một luồng tải dùng chung cho mọi tính năng; contract chỉ trao `mediaId`.
- Phải chấp nhận: app phụ thuộc hình dạng `multipart/form-data` của Cloudinary qua `upload.fields` (đổi kho ⇒ app vẫn gửi nguyên văn, không sửa code nếu kho mới cũng nhận form). Ảnh người dùng nằm ở bên thứ ba ⇒ khai trong chính sách quyền riêng tư.
- **Spike đã chạy 19/12/2026** (tài khoản gói Free, ảnh mẫu đã xoá hết):

  | Câu hỏi | Kết quả |
  |---|---|
  | Bản lưu còn EXIF/GPS không (CQ-M04) | Chỉ thu nhỏ: **còn** ở JPEG, PNG không quá 2.048 px. Thêm `f_jpg,fl_force_strip`: sạch ở mọi ảnh JPEG, PNG, WebP đã thử |
  | URL ký có hết hạn không (CQ-M06) | Không. Không ký ⇒ `401`; sửa biến đổi ⇒ `401`. Token có hạn trên CDN cần khoá riêng, tài khoản không có nên chưa thử |
  | Thu hồi ảnh | Đổi `public_id` hoặc xoá, kèm `invalidate=true`: URL cũ `404` trong 15 giây (đo từ một vị trí). Đổi `private`: URL không ký vẫn `200` |
  | Khoá tham số | Đổi, bỏ, thêm tham số đã ký ⇒ `401`; sai định dạng ⇒ `400`. `max_file_size` không ký được; tệp trên 10.485.760 byte ⇒ `400` do trần của gói |
  | Hạn mức | 25 credit, Admin API 500 lượt mỗi giờ: đủ cho staging và demo |
  | Add-on kiểm nội dung | Chưa đăng ký ⇒ `420` |

- **Thử qua backend 21/12/2026** (TASK-070): một ảnh HEIC chụp từ iPhone, có GPS ⇒ lưu JPEG, không còn GPS/EXIF. URL xem ký SHA-256 dùng 8 ký tự; 32 ký tự bị `401`.
- **Còn mở sau spike:** vùng lưu dữ liệu; nâng gói thì trần 10 MB có thể đổi.
- Việc phát sinh: `02-tech-stack.md` thêm dòng "Kho ảnh" (Cloudinary, cách gọi theo mục 8, mock ✅); `03-structure.md` thêm module `media`; `media-api.md` v0.1; biến môi trường `CLOUDINARY_URL` (dạng `cloudinary://<api_key>:<api_secret>@<cloud_name>` như Cloudinary Console cấp; Backend tự tách, không cần SDK) `INTEGRATION_MEDIA=mock|cloudinary` và `INTEGRATION_MEDIA_MODERATION=mock|cloudinary`; tài khoản Cloudinary tách staging và prod; bước xoá ảnh trong luồng xoá tài khoản; chính sách quyền riêng tư thêm mục ảnh.

## Revisit khi

- Ảnh HEIC thật còn GPS sau mục 2, hoặc Cloudinary đổi hành vi bỏ metadata.
- Mở cho người dùng thật (cần add-on kiểm nội dung, mục 4), hoặc nâng gói (trần cỡ tệp đổi).
- Chi phí Cloudinary vượt gói đã chốt, hoặc cần lưu dữ liệu trong nước.
- App mở cho người ngoài nhóm, hoặc có yêu cầu gỡ ảnh: bỏ mục 12.
- Chạy từ 2 replica trở lên (đổi cách nhận kết quả kiểm ở mục 9).
