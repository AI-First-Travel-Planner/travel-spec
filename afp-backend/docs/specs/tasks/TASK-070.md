# TASK-070: Tải ảnh dùng chung (module `media`)
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: CR-008 · ADR-E11 (`Proposed`) · `media-api.md` v0.1.1 §1–§5 (đã merge, travel-spec #101, #104) · TASK-017 (file: `AccountDeletionService` — đã merge)
**Parallel**: no — đụng `IdempotencyInterceptor`, `AccountDeletionService`, `SecurityConfig`

> Viết 20/12/2026. Bình chốt thứ tự RD 20/12/2026: ảnh → thông báo → tối ưu lịch trình → trợ lý AI; thông báo đã xong, làm ảnh. Bình chốt 19/12/2026: gọi Cloudinary bằng `RestClient` (ADR-E11 mục 8 đường 1), nhận kết quả kiểm bằng hỏi lại theo lịch (mục 9 đường 1), demo dùng kiểm nội dung giả.

## 1. Mục đích & Phạm vi
App có một luồng tải ảnh dùng chung: xin chữ ký → tải thẳng lên kho → báo xong → nhận `mediaId` đã kiểm (bỏ GPS, kiểm nội dung). Contract khác sau này chỉ nhận `mediaId`.

**In-scope:** module `media`; §2.1–2.4; adapter `integrations/media` (Cloudinary REST + kho giả trong bộ nhớ, đường nhận tệp giả); kiểm nội dung `mock|cloudinary`; bộ hỏi kết quả kiểm; hàng chờ xoá ở kho có thử lại; dọn ảnh chưa gắn 24 giờ; xoá ảnh khi xoá tài khoản; ngoại lệ idempotency cho `409 MEDIA_UPLOAD_MISSING`; tối đa 60 lượt §2.1 mỗi giờ.

**Out-of-scope:** endpoint gắn ảnh vào đối tượng (`community-api` v0.2, `trip-api`, …); ẩn ảnh bằng đổi `public_id` (ADR-E11 mục 5, làm cùng task gắn ảnh đầu tiên); bật add-on kiểm nội dung thật (CQ-ME-05); phía App.

## 3. Yêu cầu chức năng
- **FR-T070-1 — Xin chữ ký (§2.1).** `kind` §3.3, `contentType` chuỗi, `sizeBytes` số nguyên ≥ 1; sai ⇒ `422 COMMON_VALIDATION_FAILED` tại field. `contentType` ngoài 5 giá trị ⇒ `422 MEDIA_TYPE_UNSUPPORTED`; `sizeBytes` > 10.485.760 ⇒ `422 MEDIA_TOO_LARGE`. Đã có 60 ảnh tạo trong 60 phút (đếm dưới khoá giao dịch theo tài khoản) ⇒ `429 COMMON_RATE_LIMITED` + `Retry-After`. Tạo bản ghi `awaiting_upload`, `moderation` `pending` hoặc `not_required` (`receipt`, `assistant_attachment`), `upload.expiresAt` = lúc tạo + 15 phút. Không gọi kho.
- **FR-T070-2 — Tham số ký.** `public_id` = `<thư mục gốc>/<accountId>/<mediaId>`; `type=authenticated`; `overwrite=false`; `allowed_formats=jpg,png,webp,heic,heif`; `transformation=c_limit,f_jpg,fl_force_strip,h_2048,w_2048`; `timestamp` = lúc tạo; thêm `moderation=aws_rek` chỉ khi `INTEGRATION_MEDIA_MODERATION=cloudinary` và loại có kiểm. Ký SHA-256 hex theo luật Cloudinary (sắp xếp tên, nối `&`, thêm `api_secret`). `upload.fields` không ghi log.
- **FR-T070-3 — Báo xong (§2.2).** Ảnh không có hoặc của người khác ⇒ `404`. Đã `processing`, `ready`, `rejected`, `failed` ⇒ trả nguyên `MediaObject`. `awaiting_upload` ⇒ đọc tài nguyên ở kho **ngoài giao dịch**:
  - không thấy ⇒ `409 MEDIA_UPLOAD_MISSING`, **không lưu** kết quả idempotency (FR-T070-8);
  - `created_at` của kho sau `upload.expiresAt` ⇒ xếp xoá ở kho, `409 MEDIA_UPLOAD_MISSING`;
  - kho không đọc được ⇒ `503 COMMON_SERVICE_UNAVAILABLE`;
  - định dạng khác `jpg` ⇒ `rejected` `unsupported_type`; dung lượng > 10.485.760 ⇒ `rejected` `too_large`; không có cỡ ảnh ⇒ `rejected` `unreadable_image`; còn trường GPS trong metadata ⇒ `failed` `gps_strip_failed`. Ba trường hợp này xếp xoá ở kho;
  - đạt: ghi `width`, `height`, `sizeBytes` của bản lưu, `contentType = image/jpeg`; loại không kiểm ⇒ `ready` ngay; loại có kiểm ⇒ `processing`.
  Đổi trạng thái bằng câu lệnh có điều kiện `status = awaiting_upload`, cùng giao dịch chốt idempotency.
- **FR-T070-4 — Kiểm nội dung.** Bộ hỏi chạy mỗi giây, xét ảnh `processing`:
  - `mock`: sau 2 giây kể từ `processing` ⇒ `ready`, `passed`; **ảnh mẫu từ chối** ⇒ `rejected`, `moderation_failed`, xếp xoá ở kho.
  - `cloudinary`: đọc trạng thái kiểm ở kho, mỗi ảnh tối đa một lần mỗi 5 giây (Admin API 500 lượt/giờ); `approved` ⇒ `ready`; `rejected` ⇒ `rejected` + xoá; còn chờ ⇒ để lần sau.
  - Quá 60 giây kể từ `processing` chưa có kết quả ⇒ `failed`, `moderation_timeout`, xếp xoá ở kho. Không bao giờ coi là đạt.
- **FR-T070-5 — Ảnh mẫu từ chối (chốt theo `media-api.md` §5).** Kho mã hoá lại ảnh nên không dựa vào byte. Ảnh mẫu = **bản lưu đúng 7 × 7 px**. Kho giả coi tệp mở đầu bằng byte `MOCKREJECT` là ảnh 7 × 7 px, nên một luật dùng cho cả kho giả lẫn kho thật. Ảnh 7 × 7 px thật không có trong luồng người dùng bình thường.
- **FR-T070-6 — Trạng thái (§2.3) và bỏ ảnh (§2.4).** §2.3 chỉ chủ ảnh; `url`, `thumbUrl` chỉ khi `ready`, sinh mỗi lần trả (URL ký Cloudinary SHA-256 8 ký tự; ảnh nhỏ `c_fill,h_320,w_320`). Thử kho thật 20/12/2026: chữ ký URL SHA-256 32 ký tự ⇒ 401, 8 ký tự ⇒ 200. §2.4: ảnh đang được giữ ⇒ `409 MEDIA_IN_USE`; còn lại xoá bản ghi + xếp xoá ở kho; gọi lại ⇒ `404`. v0.1 chưa có đối tượng giữ ảnh: hỏi qua giao diện `MediaHolders`, chưa có hiện thực nào ⇒ luôn "không giữ".
- **FR-T070-7 — Xoá ở kho, dọn.** Hàng chờ `media_store_deletion` (không FK tới `media`, `account`): bộ xoá mỗi phút lấy tối đa 50 dòng đến hạn, gọi xoá ở kho kèm `invalidate=true`; "không có" coi như xong; lỗi ⇒ thử lại sau 1, 5, 30 phút, rồi 6 giờ, bỏ sau 7 ngày (log cảnh báo). Kho nhận chữ ký tới 1 giờ, nên xoá xong trước mốc **lúc tạo ảnh + 65 phút** thì xoá lại một lần ở mốc đó (app còn tải lại được bằng chữ ký cũ sau khi ảnh đã bị xoá). Mỗi giờ: ảnh không được giữ và tạo quá 24 giờ (mọi trạng thái) ⇒ xoá bản ghi + xếp xoá ở kho.
- **FR-T070-8 — Idempotency.** Thêm cách handler báo "không lưu kết quả này" cho bộ idempotency (giống 5xx: xoá bản ghi, gọi lại cùng key chạy lại từ đầu). Chỉ §2.2 dùng, chỉ cho `409 MEDIA_UPLOAD_MISSING`.
- **FR-T070-8b — Chữ ký không lưu (§3.4).** Bản ghi idempotency của §2.1 lưu body **không có** `upload.fields.signature`; phát lại cùng key thì ký lại từ chính các tham số đã lưu (cùng tham số ⇒ cùng chữ ký). Cơ chế chung: `@Idempotent(codec = …)` đổi body khi lưu và khi phát lại.
- **FR-T070-9 — Xoá tài khoản.** Trong giao dịch xoá tài khoản, trước khi xoá dòng `account`: đưa `public_id` mọi ảnh của tài khoản vào hàng chờ xoá; bản ghi `media` đi theo FK cascade. Byte ảnh xoá trong vòng 7 ngày (§3.4).
- **FR-T070-10 — Adapter, cấu hình.** `INTEGRATION_MEDIA=mock|cloudinary` (mặc định `mock`), `INTEGRATION_MEDIA_MODERATION=mock|cloudinary` (mặc định `mock`), `CLOUDINARY_URL` dạng `cloudinary://<key>:<secret>@<cloud>` (Backend tự tách), `MEDIA_FOLDER` (mặc định `afp-dev`). Prod không khởi động với kho giả hoặc kiểm giả. `cloudinary` mà thiếu `CLOUDINARY_URL` ⇒ không khởi động. Không log `CLOUDINARY_URL`, chữ ký, URL ký.
- **FR-T070-11 — Kho giả.** Đường nhận tệp giả `POST /mock/media/upload` (chỉ có khi `INTEGRATION_MEDIA=mock`, không cần Bearer): kiểm chữ ký như kho thật (khoá giả cố định), `timestamp` quá 1 giờ ⇒ `401`; thiếu tệp ⇒ `400`; tệp > 10.485.760 byte ⇒ `400`; tổng byte trong bộ nhớ quá 200 MB ⇒ `400`; `public_id` đã có ⇒ giữ ảnh đầu, trả `200`. Đọc cỡ ảnh bằng `ImageIO`; không đọc được ⇒ coi như 1024 × 768. Ảnh `ready` ở kho giả xem được tại `GET /mock/media/files/{token}` để App dựng màn khi chạy mock.

## 5b. Data model & Migration
`V36__media.sql`:
- `media`: `id` uuid PK, `account_id` FK `account` `ON DELETE CASCADE`, `kind`, `status`, `moderation`, `rejection_reason`, `failure_reason` (CHECK theo enum §3.3), `content_type`, `size_bytes` bigint, `width`, `height`, `store_public_id` varchar(255) UNIQUE (tách khỏi `id` cho ADR-E11 mục 5), `upload_expires_at`, `created_at`, `processing_at`, `moderation_checked_at`, `ready_at`, `updated_at`. Chỉ mục `(account_id, created_at)`, `status` khi `processing`.
- `media_store_deletion`: `id`, `store_public_id` UNIQUE, `created_at`, `next_attempt_at`, `attempts`, `final_sweep_at`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN app xin chữ ký `avatar`, tải ảnh lên `upload.url` rồi báo xong THE SYSTEM SHALL trả `processing`, và sau khi kiểm đạt §2.3 trả `ready` có `url`, `thumbUrl`, `width`, `height`.
- [ ] WHEN app báo xong trước khi tải THE SYSTEM SHALL trả `409 MEDIA_UPLOAD_MISSING`, và khi tải xong gọi lại **cùng** `Idempotency-Key` THE SYSTEM SHALL kiểm kho lại và trả `200`.
- [ ] WHEN ảnh được tải sau `upload.expiresAt` THE SYSTEM SHALL xoá ở kho và trả `409 MEDIA_UPLOAD_MISSING`.
- [ ] WHEN bản lưu còn GPS THE SYSTEM SHALL trả `failed`, `gps_strip_failed` và xoá ở kho.
- [ ] WHEN kiểm nội dung quá 60 giây THE SYSTEM SHALL đặt `failed`, `moderation_timeout`.
- [ ] WHEN người dùng xoá tài khoản THE SYSTEM SHALL xoá bản ghi ảnh ngay và xếp xoá mọi ảnh ở kho.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `MediaIT` | §2.1 `avatar`; `receipt`; gọi lại cùng key | `201` `awaiting_upload` `pending` có `upload` đủ trường; `not_required`; cùng `mediaId`, cùng `upload`; bảng idempotency không chứa chữ ký |
| TC-02 | Integration | §2.1 thiếu `kind`, `kind` lạ, `sizeBytes` 0 / chuỗi; `application/pdf`; `10485761` | `422` tại field; `MEDIA_TYPE_UNSUPPORTED`; `MEDIA_TOO_LARGE` |
| TC-03 | Integration | Luồng đủ: tải lên đường giả bằng `fields` → §2.2 → 2 giây → §2.3 | `processing` rồi `ready`, `passed`, có URL, `contentType = image/jpeg` |
| TC-04 | Integration | `receipt` tải rồi §2.2 | `ready` ngay, `not_required` |
| TC-05 | Integration | §2.2 trước khi tải; tải; gọi lại cùng key | `409 MEDIA_UPLOAD_MISSING` không có `Idempotent-Replayed`; `200` |
| TC-06 | Integration | Tải sau `expiresAt` | `409`; tài nguyên bị xoá ở kho giả |
| TC-07 | Integration | Kho giả báo còn GPS; định dạng `png`; quá 10 MB; không có cỡ | `failed` `gps_strip_failed`; `rejected` `unsupported_type` / `too_large` / `unreadable_image`; xoá ở kho |
| TC-08 | Integration | Tệp `MOCKREJECT`; quá 60 giây | `rejected` `moderation_failed`; `failed` `moderation_timeout` |
| TC-09 | Integration | §2.2 gọi lại khi đã `ready`; B gọi §2.2, §2.3, §2.4 ảnh của A | Như cũ, không kiểm lại; `404` |
| TC-10 | Integration | §2.4 ảnh chưa gắn, gọi lại; `MediaHolders` báo đang giữ | `200` rồi `404`; `409 MEDIA_IN_USE` |
| TC-11 | Integration | 60 lượt §2.1 trong giờ | Lượt 61 `429` có `Retry-After` |
| TC-12 | Integration | Đường nhận tệp giả: sửa một tham số đã ký; tệp 10.485.761 byte; dùng lại `upload` tải ảnh khác | `401`; `400`; `200` giữ ảnh đầu |
| TC-13 | Integration | Dọn 24 giờ; hàng chờ xoá lỗi rồi thành công, tải lại bằng chữ ký cũ; xoá tài khoản | Xoá bản ghi + kho; thử lại theo lịch, xoá lại ở mốc tạo + 65 phút; bản ghi mất, kho bị xoá |
| TC-14 | Unit `CloudinarySigningTest` | Ký tham số, ký URL, tách `CLOUDINARY_URL` | Khớp giá trị tính tay theo luật Cloudinary; URL sai dạng ⇒ lỗi khởi động |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. ADR-E11 còn `Proposed`: staging chạy `INTEGRATION_MEDIA=cloudinary` + `INTEGRATION_MEDIA_MODERATION=mock` sau khi chạy thử với tài khoản Cloudinary staging; mặc định trong code là `mock`.
2. Đếm 60 lượt/giờ theo bản ghi `media` còn lại; ảnh bị §2.4 xoá không còn được đếm (chấp nhận cho v0.1).
3. HEIC thật còn GPS (CQ-ME-01): §2.2 loại ảnh còn GPS nên không lộ, chỉ báo lỗi cho người dùng.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V36__media.sql` — tạo mới
- `src/main/java/com/aitravelplanner/media/**` — tạo mới (api, application, domain, persistence)
- `src/main/java/com/aitravelplanner/integrations/media/**` — tạo mới (`MediaStorage`, Cloudinary, kho giả, đường nhận tệp giả, kiểm nội dung)
- `src/main/java/com/aitravelplanner/common/idempotency/{IdempotencyInterceptor,IdempotentExecution,Idempotent,IdempotentBodyCodec}.java` — sửa, tạo mới (không lưu theo yêu cầu handler; đổi body khi lưu, phát lại)
- `src/main/java/com/aitravelplanner/account/application/{AccountDeletionService,AccountDeletionParticipant}.java` — sửa, tạo mới (gọi bên tham gia xoá tài khoản)
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java`, `common/security/SecurityConfig.java` — sửa
- `src/main/resources/application.yaml`, `.env.example` — `INTEGRATION_MEDIA*`, `CLOUDINARY_URL`, `MEDIA_FOLDER`, cỡ multipart
- `src/test/java/com/aitravelplanner/media/{MediaIT,CloudinarySigningTest}.java` — tạo mới; `support/WebLayerTest.java` — sửa
- `.claude/rules/02-tech-stack.md`, `.claude/rules/03-structure.md`, `docs/db/MIGRATIONS.md` — sửa
- `docs/progress/journal/2026-12-20-task-070-anh-media.md` — tạo mới
