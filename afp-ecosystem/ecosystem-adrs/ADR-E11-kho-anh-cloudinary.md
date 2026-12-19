# ADR-E11: Kho ảnh người dùng — Cloudinary, app tải thẳng bằng chữ ký của Backend

**Status**: Proposed · **Scope**: afp-backend (`media`, `integrations/media`) · afp-app (tải ảnh) · contract [`media-api.md`](../api-contracts/media-api.md) · chính sách quyền riêng tư
**Người quyết**: Sang (P1) · **Đối trọng**: Bình (Backend TL) · **Chặn**: [CR-008](../cr/CR-008-anh-media.md) · mọi tính năng có ảnh (ảnh bìa, kỷ niệm, hoá đơn, check-in, ảnh đại diện, ảnh trong chat, đóng góp địa điểm)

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
| Đáp ứng FL/NFR | Đủ: giới hạn cỡ, định dạng, thu nhỏ, bỏ metadata khoá trong tham số đã ký; kiểm nội dung bằng add-on | Đủ | Phải tự làm thu nhỏ, bỏ EXIF, kiểm nội dung (thêm dịch vụ thứ hai) |
| Tải Backend | Không đi qua Backend | 10 MB mỗi ảnh qua tiến trình duy nhất, chiếm thread và băng thông Railway | Như A nếu dùng URL ký; xử lý ảnh nặng trong tiến trình |
| Kịp lịch | Nhanh nhất; Sang đã chốt hướng | Chậm hơn A ít | Chậm nhất |
| Rủi ro khoá nhà cung cấp | Trung bình: sau adapter `MediaStorage`, app chỉ thấy `upload.url` + `fields` | Thấp hơn A: app không biết kho | Thấp |
| Quyền riêng tư | Ảnh tới Cloudinary (bên thứ ba); app bỏ GPS trước, kho bỏ thêm lần nữa | Như A | Ảnh ở Google/AWS; vẫn cần dịch vụ kiểm ảnh bên thứ ba |
| Cách thử nhanh (spike ≤4h) | Một tài khoản Cloudinary miễn phí: ký tham số, tải bằng `curl`, đọc lại bằng Admin API, kiểm EXIF bản lưu | — | — |

## Decision

Chọn **A**.

1. **Ngoại lệ "gọi thẳng dịch vụ ngoài"**: app được tải **byte ảnh** thẳng lên địa chỉ Backend trả về, chỉ với tham số Backend đã ký; app không giữ khoá, không gọi API nào khác của kho. Mọi việc còn lại (xin chữ ký, kiểm lại, kiểm nội dung, sinh URL xem, xoá) đi qua Backend.
2. **Tham số khoá trong chữ ký**: thư mục theo tài khoản, `public_id` do Backend đặt bằng `mediaId`, `type=authenticated`, định dạng cho phép, incoming transformation thu nhỏ cạnh dài 2.048 px, hạn chữ ký 15 phút. `api_secret` chỉ ở biến môi trường Backend.
3. **Kiểm lại sau khi tải**: `POST /media/uploads/{mediaId}/complete` đọc tài nguyên bằng Admin API, kiểm cỡ, định dạng, chủ sở hữu (theo thư mục) trước khi đổi trạng thái.
4. **Kiểm nội dung**: add-on kiểm duyệt của Cloudinary (ứng viên Amazon Rekognition AI Moderation) cho mọi loại ảnh trừ `receipt`, `assistant_attachment` (CQ-M03). Ảnh chưa `ready` thì không gắn được vào đâu.
5. **Phát ảnh**: chỉ qua URL có ký do Backend sinh khi trả dữ liệu; app không lưu URL lâu dài. Ảnh bị ẩn hoặc chủ bị khoá: Backend thôi sinh URL và đổi tài nguyên sang `private`.
6. **Xoá**: hết đối tượng giữ, xoá chuyến, xoá tài khoản ⇒ xoá tài nguyên trên kho (gốc và bản biến đổi) trong vòng 7 ngày, chạy nền sau commit, có thử lại.
7. **Adapter** `MediaStorage` trong `integrations/media`: bản thật Cloudinary, bản giả trong bộ nhớ (ADR-E07). Prod không khởi động với bản giả.
8. **Cách gọi Cloudinary từ Backend** (Bình chốt 19/12/2026: đường 1; chờ Sang duyệt ở PR):
   - **Đường 1 (chọn)**: REST bằng `RestClient` của Spring, tự ký SHA-256 theo tài liệu Cloudinary, **không thêm thư viện** (giống Gemini, Vietmap, Firebase REST). Giá: tự viết ký tham số và ký URL xem, khoảng 100 dòng có test.
   - **Đường 2 (không chọn)**: Cloudinary Java SDK (`com.cloudinary:cloudinary-http5`). Giá: thêm dependency (hard rule #5, cần ghim version, license MIT, dòng `02-tech-stack.md`).
9. **Nhận kết quả kiểm nội dung** (Bình chốt 19/12/2026: đường 1; chờ Sang duyệt ở PR):
   - **Đường 1 (chọn)**: Backend hỏi lại Admin API theo lịch cho ảnh `processing` (một replica, không mở endpoint công khai), quá 60 giây ⇒ `failed`.
   - **Đường 2 (không chọn)**: webhook `notification_url` của Cloudinary về `/internal/media/moderation` có kiểm chữ ký. Giá: mở đường công khai, cần chống giả mạo.

## Consequences

- Tốt: Backend không chịu tải byte ảnh; một luồng tải dùng chung cho mọi tính năng; contract chỉ trao `mediaId`.
- Phải chấp nhận: app phụ thuộc hình dạng `multipart/form-data` của Cloudinary qua `upload.fields` (đổi kho ⇒ app vẫn gửi nguyên văn, không sửa code nếu kho mới cũng nhận form). Ảnh người dùng nằm ở bên thứ ba ⇒ khai trong chính sách quyền riêng tư.
- **Cần spike trước khi đổi sang `Accepted`** (≤4 giờ, tài khoản miễn phí):
  1. Bản lưu sau incoming transformation còn EXIF/GPS không (CQ-M04). Còn ⇒ không giữ bản gốc.
  2. URL ký kiểu `authenticated` có hết hạn không; URL có hạn (token-based) thuộc gói nào (CQ-M06). Không có ⇒ dựa vào đổi `private` khi ẩn (mục 5).
  3. Hạn mức gói miễn phí (credit lưu trữ, băng thông, biến đổi) và số lượt kiểm của add-on có đủ cho staging không; vùng lưu dữ liệu.
  4. Chữ ký có khoá được `max_file_size` và `allowed_formats` không, hay phải dựa vào bước kiểm lại (mục 3).
- Việc phát sinh: `02-tech-stack.md` thêm dòng "Kho ảnh" (Cloudinary, cách gọi theo mục 8, mock ✅); `03-structure.md` thêm module `media`; `media-api.md` v0.1; biến môi trường `CLOUDINARY_URL` (dạng `cloudinary://<api_key>:<api_secret>@<cloud_name>` như Cloudinary Console cấp; Backend tự tách, không cần SDK) và `INTEGRATION_MEDIA=mock|cloudinary`; tài khoản Cloudinary tách staging và prod; bước xoá ảnh trong luồng xoá tài khoản; chính sách quyền riêng tư thêm mục ảnh.

## Revisit khi

- Spike cho kết quả trái mục 2, 4 hoặc 5 (kho giữ EXIF, không khoá được cỡ, không đổi `private` được).
- Chi phí Cloudinary vượt gói đã chốt, hoặc cần lưu dữ liệu trong nước.
- Chạy từ 2 replica trở lên (đổi cách nhận kết quả kiểm ở mục 9).
