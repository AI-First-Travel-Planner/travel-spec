# TASK-151: Tải ảnh lên — lõi dùng chung (chọn, bỏ EXIF, ký, tải, kiểm)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: ADR-AP-03 (cùng PR spec này) · ADR-E11 (`Accepted` 21/12/2026: kho Cloudinary, app tải thẳng bằng chữ ký) · `media-api.md` v0.1.1 §2.1, §2.2, §2.3 (contract, đã ký; staging có đủ ba route và schema `MediaResponse`, `Upload` khớp contract, kiểm `/v3/api-docs` 28/12) · TASK-146 (blocks, chưa làm) — che khoá `url`, `thumbUrl` trong nhật ký gỡ lỗi; `MediaObject` trả hai khoá đó nên phải có trước khi phiếu này gọi API · TASK-146 (file) — cùng sửa `lib/core/debug_log/logger/debug_log_redactor.dart` và test của nó · TASK-153 (file) — cùng sửa `pubspec.yaml`, `pubspec.lock`, `docs/tech-stack-deps.md`, `.claude/rules/02-tech-stack.md`, `lib/core/di/data_overrides.dart`; 153 vào trước, phiếu này rebase sau (TASK-153 không khai ngược lại)
**Parallel**: no — `blocks` bởi TASK-146. `task-collision.sh "Hoàn thiện" TASK-151` (28/12, sau PR #185), chỉ kể phiếu chưa có mã ở `main`: `lib/core/debug_log/logger/debug_log_redactor.dart` (146) · `lib/core/di/data_overrides.dart` (030, 034, 035, 037, 038, 039, 040, 043, 094, 112, 113, 145, 148, 149, 152, 153) · `pubspec.yaml` (`pubspec.lock` đi theo, script không so file `.lock`; 030, 034, 035, 037, 038, 039, 040, 042, 043, 044, 138, 152, 153) · `.claude/rules/02-tech-stack.md` (034, 035, 040, 044, 152, 153) · `docs/tech-stack-deps.md` (138, 152, 153). Các file chung chỉ thêm dòng: phiếu vào sau rebase. Thư mục `lib/core/media/`, `lib/core/shared/media/` không phiếu nào khai
**Trạng thái**: Nháp 28/12/2026. Sang chốt package và phạm vi "chỉ làm lõi dùng chung" (journal `travel-connect/docs/progress/journal/2026-12-28-noi-day-va-tai-anh.md`). Quy trình cỡ L (rule 11): thêm package.

## 1. Mục đích & Phạm vi

App chưa tải được ảnh nào lên máy chủ. Nhiều màn sẽ cần ảnh (ảnh đại diện RD-36, check-in RD-50, hoá đơn RD-54, ảnh bìa chuyến), và `media-api.md` thiết kế một luồng tải chung cho cả tám loại ảnh. Staging đã có luồng đó, nhưng **chưa endpoint nào nhận `mediaId`** (kiểm `/v3/api-docs` 28/12: không có avatar, ảnh bìa, check-in, hoá đơn). Phiếu này dựng phần lõi để màn đầu tiên chỉ việc gọi: chọn hoặc chụp ảnh → bỏ EXIF, GPS trên máy → xin chữ ký → tải thẳng lên kho → báo xong → chờ kiểm → trả `mediaId` đã `ready`, hoặc lý do bị từ chối.

**Trong phạm vi**
- Seam chọn ảnh (`image_picker`): thư viện ảnh (Photo Picker của Android) và máy ảnh của hệ điều hành; người dùng huỷ ⇒ không có ảnh.
- Seam làm sạch ảnh (`flutter_image_compress`): mã hoá lại thành JPEG, bỏ EXIF và GPS, xoay đúng chiều, cạnh dài ≤ 2.048 px, ≤ 10.485.760 byte. Sau khi làm sạch, kiểm lại byte JPEG không còn khối `APP1` (EXIF hoặc XMP); còn thì không tải.
- `POST /media/uploads` → tải multipart lên `upload.url` → `POST /media/uploads/{mediaId}/complete` → hỏi `GET /media/{mediaId}` mỗi 2 giây tới khi xong (tối đa 60 giây).
- Kết quả cho màn gọi: `ready` kèm `MediaObject`; `rejected` kèm lý do; `failed` kèm lý do; lỗi kèm `Failure`.
- Che `upload.fields` trong nhật ký gỡ lỗi.
- Ghim package, cập nhật rule 02 và `docs/tech-stack-deps.md`.

**Ngoài phạm vi**
- Màn nào dùng ảnh, chữ báo lỗi hiện cho người dùng: phiếu của màn đầu tiên (ảnh đại diện, chờ B-22 field `avatar`). Phiếu này trả mã lỗi; không thêm chuỗi.
- `DELETE /media/{mediaId}` (§2.4): bỏ ảnh chưa dùng là việc của màn có nút bỏ ảnh; ảnh không gắn tự xoá sau 24 giờ (§1.3).
- Gắn `mediaId` vào đối tượng (`MEDIA_NOT_READY`, `MEDIA_KIND_MISMATCH`, `MEDIA_REJECTED`): contract của đối tượng.
- Lưu ảnh trên máy, hàng đợi tải khi mất mạng (F-13): chờ ADR-AP kho lưu.
- Khôi phục ảnh khi Android đóng app lúc đang mở máy ảnh (`retrieveLostData`): màn gọi xử lý nếu cần.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:1182`) | FR-NN-87: AC-NN-87.1 (bỏ GPS), AC-NN-87.2 (quá 10 MB không nhận), AC-NN-87.3 (kiểm nội dung trước khi công khai). NFR-03 (ảnh bỏ GPS, ≤10 MB). NFR-06 (quyền đúng lúc). NFR-02 |
| FEATURE-LIST v1.6 | F-87 (Xử lý ảnh tải lên); phục vụ F-68, F-62, F-42, F-44, F-57, F-72, F-73 (ảnh gửi La Cà, AC-NN-87.1) |
| Design | Không có màn ở phiếu này. Màn gọi theo page spec của nó (RD-36, RD-50, RD-54) |
| Contract CONSUME | `afp-ecosystem/api-contracts/media-api.md` v0.1.1 §1.3, §2.1, §2.2, §2.3, §3.1 → §3.3, §4 · `account-api.md` §4.1 (mã chung, idempotency) · `registry.md` |
| Consumer | Các màn có ảnh sau này (người dùng cuối) |
| ADR | ADR-E11 (tải thẳng lên kho, quy tắc 2 của §2.1) · ADR-AP-03 (package) |
| Rule | 02 (Data safety) · 03 luật 2, 4 · 04 (không log URL ký, không log vị trí; quyền đúng lúc) · 11 |
| Chain | none. Màn đầu tiên dùng lõi này ghi `TASK-151 (blocks)` |

## 3. Yêu cầu chức năng

**FR-T151-1: Chọn ảnh.**
- `lib/core/media/image_source_client.dart` là file **duy nhất** import `image_picker`. Hai nguồn: thư viện, máy ảnh. Không truyền `maxWidth`, `imageQuality` (làm sạch ở FR-T151-2); truyền `requestFullMetadata: false`.
- Huỷ ⇒ trả "không có ảnh", không lỗi. Không khai quyền `CAMERA`, `READ_MEDIA_IMAGES`, `READ_EXTERNAL_STORAGE`; `check-android.sh devDebug` phải xanh mà không nới danh sách quyền.

**FR-T151-2: Làm sạch ảnh trên máy (CQ-M02).**
- `lib/core/media/image_sanitizer.dart` là file duy nhất import `flutter_image_compress`. Đầu vào: đường dẫn tệp đã chọn. Đầu ra: byte JPEG, `contentType = image/jpeg`, `sizeBytes`.
- Mã hoá lại: JPEG, chất lượng 85, xoay theo chiều chụp, `keepExif: false`, cạnh dài ≤ 2.048 px (giữ tỉ lệ, không phóng to). `flutter_image_compress` thu nhỏ theo `minWidth`, `minHeight` (giữ cả hai cạnh ≥ mốc), nên làm hai lượt: lượt một `minWidth = minHeight = 2048` từ tệp; đọc kích thước ảnh ra từ khối `SOF` (hàm Dart thuần, ảnh đã xoay nên kích thước là thật); cạnh dài còn > 2.048 ⇒ lượt hai từ byte lượt một với `minWidth = floor(w × 2048 / cạnh dài)`, `minHeight = floor(h × 2048 / cạnh dài)` (làm tròn xuống cả hai, vì làm tròn lên cạnh ngắn làm cạnh dài vượt 2.048). Lớn hơn 10.485.760 byte ⇒ thử lại chất lượng 70; vẫn lớn ⇒ lỗi `tooLarge` trên máy, không gọi API.
- Kiểm byte đầu ra: quét các khối JPEG trước ảnh, có khối `APP1` bất kỳ (EXIF hoặc XMP, XMP cũng có thể mang `exif:GPSLatitude`) ⇒ lỗi `metadataNotRemoved`, không gọi API. Ảnh do `flutter_image_compress` xuất ra không có `APP1`. Hàm quét và hàm đọc `SOF` là Dart thuần, đặt trong `image_sanitizer.dart`, test gọi thẳng.
- Không đọc được tệp, định dạng máy không giải mã được (vd HEIC trên Android 8) ⇒ lỗi `unsupported`.
- Tên tệp gốc không đi đâu cả (§2.1 quy tắc 5): trường tệp gửi tên cố định `image.jpg`.

**FR-T151-3: Xin chữ ký (`POST /media/uploads`).**
- Thân `{ kind, contentType: "image/jpeg", sizeBytes }`, `Idempotency-Key` UUIDv7 mới cho mỗi ảnh.
- `422 MEDIA_TOO_LARGE`, `422 MEDIA_TYPE_UNSUPPORTED`, `422 COMMON_VALIDATION_FAILED`, `429 COMMON_RATE_LIMITED` ⇒ trả lỗi đó, không tải.

**FR-T151-4: Tải thẳng lên kho.**
- `lib/core/shared/media/data/direct_uploader.dart`: một `Dio` **riêng**, không `ApiHeaderInterceptor`, không interceptor nhật ký gỡ lỗi, không `Authorization`. Gửi `multipart/form-data` tới `upload.url` bằng `upload.method`: mọi cặp của `upload.fields` **nguyên văn**, giữ thứ tự nhận (Backend không cố định thứ tự, kho không cần thứ tự), rồi trường tên `upload.fileField` chứa byte ảnh.
- Không đọc, không sửa, không giả định tên khoá nào trong `fields` (§2.1 quy tắc 2).
- Kho trả 2xx ⇒ sang FR-T151-5. Kho trả 4xx ⇒ lỗi `storeRejected`, không gọi `complete`, không đọc nội dung lỗi của kho. Mất mạng, 5xx, quá 60 giây ⇒ lỗi mạng.
- Trước khi tải: đã quá `upload.expiresAt` ⇒ xin chữ ký mới bằng `Idempotency-Key` mới (một lần), không dùng chữ ký cũ (§2.1 quy tắc 4).

**FR-T151-5: Báo xong và chờ kiểm.**
- `POST /media/uploads/{mediaId}/complete`, thân `{}`, `Idempotency-Key` mới (giữ cho các lần gọi lại của cùng ảnh).
- `200` với `ready`, `rejected`, `failed` ⇒ trả kết quả. `processing` (hoặc `status` lạ) ⇒ `GET /media/{mediaId}` mỗi 2 giây, tổng tối đa 60 giây kể từ `complete`; hết 60 giây ⇒ lỗi `checkTimeout`. Dùng lại `lib/core/jobs/job_poller.dart` (`interval` 2 giây, `deadline` 60 giây), không viết bộ hỏi mới. Một lần `GET` gặp mất mạng hoặc 5xx (`OfflineFailure`, `NetworkFailure`, `ServerFailure`) ⇒ hỏi tiếp tới hết hạn; gặp 4xx (vd `404 MEDIA_NOT_FOUND`) hoặc 401 ⇒ dừng, trả lỗi đó: `stopOn: (f) => f is ApiFailure || f is UnauthenticatedFailure`.
- `409 MEDIA_UPLOAD_MISSING` ⇒ trả lỗi đó (màn gọi cho tải lại, §2.2 quy tắc 1). `503 COMMON_SERVICE_UNAVAILABLE`, mất mạng ⇒ gọi lại **cùng** `Idempotency-Key` một lần sau 2 giây (§2.2: gọi lại an toàn), rồi trả lỗi. `404 MEDIA_NOT_FOUND` ⇒ trả lỗi.
- `failureReason` lạ ⇒ coi như `failed` chung (§3.3). `rejectionReason` lạ ⇒ `rejected` chung.

**FR-T151-6: Nhật ký gỡ lỗi và tài liệu.**
- `DebugLogRedactor`: thêm khoá chính xác `fields` (che nguyên object `upload.fields`: `signature`, `public_id` có mã tài khoản). `api_key` đã che bằng mẫu `apikey` sẵn có; `url`, `thumbUrl` che ở TASK-146.
- Không ghi `mediaId` kèm URL, byte ảnh, kích thước ảnh vào Crashlytics.
- Rule 02 (bảng Dịch vụ phía app hoặc dòng camera, chọn ảnh "chờ ADR-AP"), `docs/tech-stack-deps.md`: ghim `image_picker`, `flutter_image_compress`, ghi license, người duyệt; dòng "Camera, chọn ảnh, vị trí" ghi phần chọn ảnh, máy ảnh qua ứng dụng hệ thống đã duyệt (ADR-AP-03), vị trí vẫn chờ.

## 4. Giao diện & Trạng thái

Không có màn. `MediaUploadController` phát các bước cho màn gọi dùng sau này: `idle` → `picking` → `preparing` → `uploading` → `checking` → `ready` | `rejected` | `failed` | `error`. Bốn trạng thái màn hình (đang tải, rỗng, lỗi, mất mạng) là việc của màn gọi; phiếu này trả đủ thông tin để màn phân biệt: đang chạy (các bước giữa), lỗi có thử lại (`error` với `NetworkFailure`, `ServerFailure`), mất mạng (`OfflineFailure`).

## 5. Giao diện tích hợp & Dữ liệu

### `POST /api/app/v1/media/uploads` (§2.1)

Auth Bearer, `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `kind` | enum `MediaKind` | ✔ | `trip_cover` · `trip_memory` · `receipt` · `assistant_attachment` · `checkin` · `avatar` · `chat_image` · `contribution` | Màn gọi chọn |
| `contentType` | string | ✔ | 5 giá trị ở §1.3 | Luôn `image/jpeg` (đã mã hoá lại) |
| `sizeBytes` | integer | ✔ | 1 → 10.485.760 | Độ dài byte sau làm sạch |

Response `201` `{ success, data: MediaObject }` có `upload`.

### Tải thẳng lên `upload.url` (§2.1 quy tắc 2, không phải endpoint Backend)

`multipart/form-data`: cặp chuỗi của `upload.fields`, rồi trường `upload.fileField` = byte ảnh (`image.jpg`, `image/jpeg`). Kết quả chỉ đọc mã HTTP.

### `POST /api/app/v1/media/uploads/{mediaId}/complete` (§2.2)

Auth Bearer, `Idempotency-Key` bắt buộc, thân `{}`. Response `200` `{ success, data: MediaObject }` không có `upload`.

### `GET /api/app/v1/media/{mediaId}` (§2.3)

Auth Bearer. Response `200` `{ success, data: MediaObject }`.

### `MediaObject` (§3.1) — app đọc

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `mediaId` | UUIDv7 | — | Trả cho màn gọi |
| `kind` | `MediaKind` | — | Đối chiếu |
| `status` | `MediaStatus` | — | `awaiting_upload` · `processing` · `ready` · `rejected` · `failed`; lạ ⇒ như `processing` |
| `moderation` | `ModerationStatus` | — | `not_required` · `pending` · `passed` · `failed` |
| `rejectionReason` | `RejectionReason` | ✔ | `too_large` · `unsupported_type` · `unreadable_image` · `moderation_failed`; lạ ⇒ `rejected` chung |
| `failureReason` | `FailureReason` | ✔ | `gps_strip_failed` · `moderation_timeout`; lạ ⇒ chung |
| `contentType` | string | — | Không dùng |
| `sizeBytes` | integer | — | Không dùng |
| `width`, `height` | integer | ✔ | Trả cho màn gọi khi `ready` |
| `url`, `thumbUrl` | string `https` | ✔ | Trả cho màn gọi khi `ready`; **không lưu lâu, không log** (§1.3) |
| `createdAt` | ISO UTC | — | Không dùng |
| `readyAt` | ISO UTC | ✔ | Không dùng |
| `upload` | `Upload` | ✔ | Chỉ ở §2.1 |

### `Upload` (§3.2)

| Field | Kiểu | App dùng |
|---|---|---|
| `url` | string | Địa chỉ tải |
| `method` | string | `POST` |
| `fileField` | string | Tên trường tệp |
| `fields` | object chuỗi → chuỗi | Gửi nguyên văn; bí mật ngắn hạn, không log |
| `expiresAt` | ISO UTC | FR-T151-4 |

Field ngoài bảng (nếu có): bỏ qua (rule 04).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Byte ảnh chỉ trong bộ nhớ trong lúc tải; tệp tạm do `image_picker` tạo nằm ở thư mục cache của app.

## 6. Quy tắc nghiệp vụ & Biên

- Hạn 60 giây chỉ xét sau khi một lần `GET` trả về; một `GET` treo tới hết `receiveTimeout` của Dio có thể kéo tổng quá 60 giây một chút. Hạn của app trùng `moderation_timeout` 60 giây của Backend, nên app có thể báo `checkTimeout` trước khi nhận `failed` `moderation_timeout`: màn gọi xử lý hai kết quả này như nhau (cho thử lại).
- Toạ độ không bao giờ rời máy: chỉ byte đã làm sạch và đã kiểm không còn khối `APP1` (EXIF hoặc XMP) mới được tải (CQ-M02). Kho và Backend bỏ thêm lần nữa (§1.3).
- Một ảnh, một chữ ký: không dùng `upload` cho ảnh thứ hai; ảnh khác ⇒ `Idempotency-Key` mới.
- `receipt`, `assistant_attachment`: `complete` trả `ready` ngay, không hỏi `GET`.
- Ảnh `rejected` với `moderation_failed`: màn gọi hiện "Ảnh này không phù hợp quy tắc cộng đồng" (AC-NN-87.3); phiếu này chỉ trả lý do.
- `failed` với `moderation_timeout`: màn gọi cho thử lại, lõi bắt đầu lại từ §2.1 với `mediaId` mới (§2.2 quy tắc 3).
- Hai lần gọi `upload` cùng lúc từ cùng một controller: lần sau chờ lần trước xong hoặc huỷ; không chạy song song.
- Huỷ giữa chừng (màn gọi đóng): ngừng hỏi `GET`, không gọi `DELETE` (ảnh tự dọn sau 24 giờ).
- `url`, `thumbUrl`, `upload.fields`, đường dẫn tệp tạm không vào nhật ký, Crashlytics.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `MEDIA_TOO_LARGE` | 422 | Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn. | The photo is over 10 MB. | Trả lỗi, không tải (thường đã chặn trên máy) |
| `MEDIA_TYPE_UNSUPPORTED` | 422 | Định dạng ảnh này chưa được hỗ trợ. | This photo format isn't supported. | Trả lỗi |
| `COMMON_VALIDATION_FAILED` | 422 | (`account-api.md` §4.1) | | Trả lỗi |
| `COMMON_RATE_LIMITED` | 429 | (`account-api.md` §4.1) | | Trả lỗi (`ApiFailure` hiện không mang `Retry-After`) |
| `MEDIA_UPLOAD_MISSING` | 409 | Chưa nhận được ảnh. Hãy tải lại. | We haven't received the photo yet. | Trả lỗi; màn gọi cho tải lại từ đầu |
| `MEDIA_NOT_FOUND` | 404 | Không tìm thấy ảnh này. Hãy chọn lại ảnh. | Photo not found. | Trả lỗi |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | (`account-api.md` §4.1) | | Gọi lại `complete` cùng key một lần sau 2 giây, rồi trả lỗi |
| Lỗi idempotency | 400, 409 | (`account-api.md` §4.1) | | Trả lỗi |
| (trên máy) `tooLarge`, `unsupported`, `metadataNotRemoved`, `storeRejected`, `checkTimeout` | — | Màn gọi đặt chữ | | Trả lỗi, không gọi bước tiếp |

## 8. NFR liên quan

- NFR-03: bỏ GPS trên máy, ≤ 10 MB, chờ kiểm nội dung.
- NFR-06: không xin quyền ảnh, máy ảnh (Photo Picker và máy ảnh hệ thống không cần quyền).
- NFR-02, rule 04: không log URL ký, chữ ký, đường dẫn tệp.
- Hiệu năng: làm sạch một ảnh 12 MP ≤ 2 giây trên máy tầm trung (đo ở TC-T151-14, ghi kết quả; chưa đạt thì ghi vào journal, không chặn).
- Google Play: Data safety khai "Ảnh" thu thập và chia sẻ với kho ảnh (Cloudinary) trước track đầu tiên có màn dùng lõi này (`media-api.md` §3.4).

## 9. Acceptance Criteria (EARS)

- AC-T151-1: WHEN màn gọi yêu cầu tải một ảnh đã chọn THE SYSTEM SHALL làm sạch ảnh thành JPEG không còn khối `APP1` (EXIF hoặc XMP), rồi gọi `POST /media/uploads` với `contentType = image/jpeg` và `sizeBytes` của byte đã làm sạch.
- AC-T151-2: IF byte sau làm sạch còn khối `APP1` (EXIF hoặc XMP) hoặc lớn hơn 10.485.760 byte THEN THE SYSTEM SHALL không gọi API nào và trả lỗi tương ứng.
- AC-T151-3: WHEN nhận `upload` THE SYSTEM SHALL tải byte ảnh lên `upload.url` bằng `multipart/form-data` với mọi cặp `upload.fields` nguyên văn và trường `upload.fileField`, không gửi `Authorization`.
- AC-T151-4: IF kho trả mã 4xx THEN THE SYSTEM SHALL không gọi `complete` và trả lỗi `storeRejected`.
- AC-T151-5: WHEN `complete` trả `processing` THE SYSTEM SHALL hỏi `GET /media/{mediaId}` mỗi 2 giây tới khi `ready`, `rejected` hoặc `failed`, tối đa 60 giây.
- AC-T151-6: WHEN kết quả là `ready` THE SYSTEM SHALL trả `mediaId`, `url`, `thumbUrl`, `width`, `height` cho màn gọi; WHEN là `rejected` hoặc `failed` THE SYSTEM SHALL trả lý do.
- AC-T151-7: WHILE nhật ký gỡ lỗi bật THE SYSTEM SHALL che `upload.fields` trong body phản hồi của `POST /media/uploads`.
- AC-T151-8: WHEN người dùng huỷ chọn ảnh THE SYSTEM SHALL không gọi API và trở về `idle`.

## 10. Test Cases

Cỡ L (rule 11): `test(TASK-151)` đỏ trước `feat(TASK-151)`. Fake seam chọn ảnh, làm sạch ở `test/support/fake_image_source.dart`; API dùng `ApiClient` với `HttpClientAdapter` giả; tải thẳng dùng adapter giả riêng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T151-1 | Quét `APP1`: JPEG mẫu có `APP1 Exif`; JPEG không có `APP1`; JPEG có `APP1` XMP; byte không phải JPEG | `true`; `false`; `true`; lỗi `unsupported` | — |
| TC-T151-16 | Đọc `SOF` và tính lượt hai: JPEG 4000×3000; 3000×4000; 1600×1200 | 4000×3000 ⇒ lượt hai `minWidth = 2048`, `minHeight = 1536`; 3000×4000 ⇒ `1536`, `2048`; 1600×1200 ⇒ không có lượt hai | — |
| TC-T151-17 | Tính lượt hai cho ảnh dài 4100×1000 (lượt một không thu) | `minWidth = 2048`, `minHeight = 499`; kích thước ra theo công thức của package (`scale = max(1, min(w/minW, h/minH))`) có cạnh dài ≤ 2.048 | — |
| TC-T151-2 | Repository §2.1: `kind = avatar`, 2.483.201 byte | `POST` đúng path, thân 3 field, `contentType = image/jpeg`, có `Idempotency-Key` UUIDv7; đọc đủ `MediaObject` và `Upload` mẫu của contract | — |
| TC-T151-3 | Tải thẳng: `fields` mẫu 6 cặp theo thứ tự, `fileField = file` | Một request `POST` tới `upload.url`, `multipart/form-data`, 6 trường đúng thứ tự và giá trị rồi trường `file` tên `image.jpg`; không có header `Authorization`, `X-Correlation-Id` | — |
| TC-T151-4 | Kho trả `400` | Không gọi `complete`; lỗi `storeRejected` | — |
| TC-T151-5 | `receipt`: `complete` trả `ready` | Không gọi `GET`; trả `ready` với `url`, `thumbUrl`, `width`, `height` | — |
| TC-T151-6 | `avatar`: `complete` trả `processing`, `GET` lần 1 `processing`, lần 2 `ready` (đồng hồ giả) | Hai lần `GET` cách 2 giây; trả `ready` | — |
| TC-T151-7 | `processing` mãi; `status` lạ `"queued"` | Sau 60 giây: lỗi `checkTimeout`; `queued` xử lý như `processing` | — |
| TC-T151-8 | `complete` trả `rejected` `moderation_failed`; `failed` `gps_strip_failed`; `failed` lý do lạ | Trả đúng lý do; lý do lạ thành `failed` chung | — |
| TC-T151-9 | `complete` `503` rồi `200`; `409 MEDIA_UPLOAD_MISSING` | Lần hai cùng `Idempotency-Key`, trả kết quả; `409` trả lỗi ngay, không gọi lại | — |
| TC-T151-10 | `upload.expiresAt` đã qua khi tới bước tải | Gọi §2.1 lần hai với `Idempotency-Key` khác; tải bằng `upload` mới | — |
| TC-T151-11 | Controller: huỷ chọn ảnh; làm sạch báo `tooLarge`; làm sạch báo `metadataNotRemoved` | Không request nào; trạng thái `idle`, `error`, `error` | — |
| TC-T151-12 | Trong `remote_media_repository_test.dart`: đưa body phản hồi §2.1 mẫu qua `DebugLogRedactor` | `fields` thành `***`; `mediaId`, `status`, `upload.method` giữ nguyên | — |
| TC-T151-13 | staging (chỉ chạy khi có `API_BASE_URL`, `STAGING_ID_TOKEN`): tải một JPEG nhỏ nhúng trong test, `kind = receipt`; rồi `kind = avatar` | `receipt`: `ready` ngay; `avatar`: `ready` (hoặc `rejected` nếu kho kiểm thật từ chối ảnh mẫu, ghi lại) trong 60 giây; dọn bằng `DELETE /media/{mediaId}` gọi thẳng trong test | — |
| TC-T151-14 | Máy thật Android 13+ (thủ công, `flutter test integration_test/media_upload_test.dart --flavor dev` trên máy, gọi controller, không thêm nút vào app): chọn ảnh chụp có GPS từ thư viện; chụp mới bằng máy ảnh; ảnh HEIC nếu máy có | `ready`, không `gps_strip_failed`; ảnh xoay đúng chiều khi mở `url`; không có hộp xin quyền nào; ghi thời gian làm sạch ảnh 12 MP vào journal | — |
| TC-T151-15 | `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug` | Thoát 0, không quyền mới trong manifest gộp | — |

**Map TEST_PLAN:** chưa có SP (không có màn); SP gắn ở phiếu màn đầu tiên dùng ảnh.

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** `image_picker` + `flutter_image_compress`; chỉ làm lõi, chưa gắn màn; journal `2026-12-28-noi-day-va-tai-anh.md`.

- **Q1, cách kiểm TC-T151-14 khi chưa có màn:** chọn test tích hợp `integration_test/media_upload_test.dart` gọi controller trên máy thật, chạy tay; không thêm nút vào app (đã ghi vào §12). Để vừa trần 24 file: gộp hàm quét `APP1`, đọc `SOF` vào `image_sanitizer.dart`; ca của redactor chạy trong test repository, không sửa `debug_log_redactor_test.dart`.
- **Q4, ngưỡng 10 MB và định dạng (AC-NN-87.2), cần Sang chốt:** phiếu đang hiểu 10 MB là của byte **sau** làm sạch (ảnh gốc 15 MB vẫn qua nếu nén xong ≤ 10 MB), và mọi định dạng máy giải mã được (gồm GIF, BMP) đều mã hoá lại thành JPEG. Đường khác: chặn ngay ảnh gốc > 10 MB hoặc ngoài năm định dạng của contract. Đề xuất giữ cách đang viết: contract §2.1 kiểm `sizeBytes` và `contentType` của byte gửi lên, ảnh 48 MP thường quá 10 MB. Không quyết thì giữ.
- **Q2, ảnh mẫu bị kho kiểm nội dung từ chối:** `media-api.md` §5 ghi cách nhận ảnh mẫu từ chối khi dùng kho thật "chốt ở TASK". Phiếu này không cần ca từ chối trên staging (đã có ở test với adapter giả, TC-T151-8). Màn đầu tiên dùng kiểm nội dung (ảnh đại diện) chốt nếu cần.
- **Q3, HEIC trên Android 8:** máy không giải mã được HEIC ⇒ lỗi `unsupported` ở bước làm sạch; contract vẫn cho `image/heic` nhưng app luôn gửi `image/jpeg` vì đã mã hoá lại (CQ-ME-01 phía Backend vẫn mở).
- **Giả định, TC-T151-14:** Photo Picker của Android có thể đã bỏ vị trí trước khi trả ảnh, nên ca "ảnh có GPS từ thư viện" chưa chắc chứng minh được bước làm sạch của app; ca chụp mới bằng máy ảnh và TC-T151-1 mới là bằng chứng. Ghi rõ ảnh vào có GPS hay không khi chạy.
- **Giả định:** `flutter_image_compress` với `keepExif: false` không chép EXIF sang ảnh mới trên Android; FR-T151-2 vẫn kiểm lại byte để không phụ thuộc giả định này.
- **Giả định:** `image_picker` trên Android dùng Photo Picker và intent máy ảnh mà không thêm quyền vào manifest gộp; TC-T151-15 kiểm. Có quyền mới ⇒ dừng, hỏi (NFR-06).
- **Data safety:** khai "Ảnh" trước track đầu tiên có màn dùng lõi này; không chặn merge phiếu này.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `docs/tech-stack-deps.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `lib/core/media/image_source_client.dart` — tạo mới
- `lib/core/media/image_sanitizer.dart` — tạo mới
- `lib/core/shared/media/domain/media_object.dart` — tạo mới
- `lib/core/shared/media/domain/media_repository.dart` — tạo mới
- `lib/core/shared/media/data/media_api.dart` — tạo mới
- `lib/core/shared/media/data/dto/media_dto.dart` — tạo mới
- `lib/core/shared/media/data/dto/media_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/core/shared/media/data/dto/media_dto.g.dart` — tạo mới (sinh mã)
- `lib/core/shared/media/data/direct_uploader.dart` — tạo mới
- `lib/core/shared/media/data/remote_media_repository.dart` — tạo mới
- `lib/core/shared/media/state/media_upload_controller.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa
- `test/support/fake_image_source.dart` — tạo mới
- `test/core/media/image_sanitizer_test.dart` — tạo mới
- `test/core/shared/media/remote_media_repository_test.dart` — tạo mới
- `test/core/shared/media/media_upload_controller_test.dart` — tạo mới
- `test/staging/media_upload_staging_test.dart` — tạo mới
- `integration_test/media_upload_test.dart` — tạo mới
