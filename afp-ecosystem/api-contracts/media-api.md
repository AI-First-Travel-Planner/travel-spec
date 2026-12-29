---
version: v0.1.2
status: signed
provider: afp-backend
consumers: [afp-app]
---
# media-api.md

> Contract cho **dịch vụ ảnh dùng chung**: app xin chữ ký, tải thẳng ảnh lên kho ảnh, báo xong; Backend kiểm lại, kiểm nội dung, cấp `mediaId`. Contract khác chỉ nhận `mediaId`, không bao giờ nhận byte ảnh.
> Phiếu: [CR-008](../cr/CR-008-anh-media.md). Kho ảnh và ngoại lệ tải thẳng: [ADR-E11](../ecosystem-adrs/ADR-E11-kho-anh-cloudinary.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và hành vi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> Nguồn nghiệp vụ: RD PRD v0.8 FR-NN-87, NFR-03, AC-NN-87.1 → 87.3; chuyển từ nháp `travel-connect/docs/rd-spec/api-contracts/media.md` v0.1-draft (17/12/2026), giữ các điểm Sang chốt CQ-M01 → M03 và CQ-D02.
> **Không gọi AI.** Gọi **kho ảnh bên ngoài** (Cloudinary) và dịch vụ kiểm nội dung của kho đó (§3.4).

## 1. Phạm vi

### 1.1 Có trong v0.1

| FR (RD PRD) | Nội dung | Endpoint |
|---|---|---|
| FR-NN-87 | Xin chữ ký tải lên, kiểm cỡ và định dạng, bỏ GPS, kiểm nội dung, cấp `mediaId`, trạng thái, bỏ ảnh chưa dùng | §2.1 → §2.4 |

### 1.2 Chưa có trong v0.1 — endpoint gắn ảnh nằm ở contract của đối tượng

| `kind` | Đối tượng giữ ảnh | Contract gắn ảnh | Khi nào |
|---|---|---|---|
| `avatar` | Hồ sơ cộng đồng | `community-api.md` v0.2 §2.1 | Đã có (v0.1.2) |
| `checkin` | Bài check-in | `community-api.md` bản sau | Khi làm check-in |
| `trip_cover`, `trip_memory` | Chuyến, kỷ niệm | `trip-api.md` (FR-CD-42, 44) | Khi làm nhóm "đi cùng nhau" |
| `receipt` | Khoản chi, lượt quét hoá đơn | `expense-api.md` | Khi làm nhóm chi tiêu |
| `chat_image` | Tin nhắn | `chat-api.md` | Khi làm chat |
| `assistant_attachment`, `contribution` | Trợ lý, đóng góp địa điểm | Contract riêng | Chưa xếp lịch |

Mọi giá trị `kind` có ngay từ v0.1 để app dựng một luồng tải dùng chung; Backend nhận cả 8 loại. Mỗi contract gắn ảnh tự kiểm `kind` và trả `MEDIA_*` ở §4.

### 1.3 Quy ước riêng

- **Đường dẫn:** domain `media`, tiền tố `/api/app/v1/media/`.
- **Ai tải:** mọi tài khoản đã đăng ký. Ảnh **thuộc người tải lên**; người khác gọi `mediaId` này ⇒ `404 MEDIA_NOT_FOUND` (`account-api.md` §4.1).
- **Ba bước, không bỏ bước nào:** §2.1 nhận `mediaId` và `upload` → app tải thẳng byte ảnh lên `upload.url` → §2.2. Chỉ ảnh `status = ready` mới gắn được vào đối tượng.
- **Kiểm nội dung theo `kind`** (Sang chốt 17/12/2026, CQ-M03): mọi loại **trừ** `receipt`, `assistant_attachment`.
- **Giới hạn** (AC-NN-87.1, 87.2): tối đa **10.485.760 byte**; `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`; kho thu nhỏ cạnh dài tối đa 2.048 px và **lưu mọi ảnh thành JPEG** (PNG mất nền trong suốt).
- **Bỏ GPS hai lần** (NFR-03, Sang chốt 17/12/2026, CQ-M02): app bỏ GPS và EXIF trên máy trước §2.1; kho bỏ thêm khi nhận; §2.2 kiểm bản lưu không còn GPS (spike ADR-E11, 19/12/2026). ⏳ Ảnh HEIC thật chưa kiểm (CQ-ME-01).
- **Hạn:** chữ ký 15 phút, chỉ tải được **một** ảnh. Ảnh chưa gắn vào đâu quá 24 giờ bị xoá.
- **URL ảnh:** Backend sinh URL ký mỗi lần trả dữ liệu; **app không lưu URL lâu dài**, cần thì lấy lại từ endpoint của đối tượng chứa ảnh. URL không tự hết hạn, nhưng ngừng dùng được khi ảnh bị ẩn hoặc xoá (ADR-E11 Decision 5, 6).
- **Giữ ảnh:** một ảnh có thể được nhiều đối tượng giữ. Hết đối tượng giữ ⇒ xoá trong vòng 7 ngày (Sang chốt 17/12/2026, CQ-D02). Ảnh vừa thôi được giữ còn gắn lại được **ít nhất 24 giờ** (cho "Hoàn tác"), rồi mới bị dọn (từ v0.1.2). Chủ ảnh muốn xoá sớm hơn thì gọi §2.4.
- **Tần suất:** ⏳ 60 lượt §2.1 mỗi giờ mỗi tài khoản ⇒ `429 COMMON_RATE_LIMITED` + `Retry-After` (CQ-ME-03).

## 2. Endpoint

### 2.1 `POST /api/app/v1/media/uploads` — xin chữ ký tải một ảnh

- **Auth:** Bearer. **Header:** `Idempotency-Key` bắt buộc.
- **Request:**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `kind` | enum `MediaKind` | ✔ | §3.3 |
| `contentType` | string | ✔ | 5 giá trị ở §1.3 |
| `sizeBytes` | integer | ✔ | 1 → 10.485.760; app khai, §2.2 kiểm lại |

```json
{ "kind": "avatar", "contentType": "image/jpeg", "sizeBytes": 2483201 }
```

- **Response `201`:** `MediaObject` (§3.1) với `status = awaiting_upload`, kèm `upload` (§3.2).

```json
{ "success": true, "data": {
  "mediaId": "01900000-0000-7000-8000-0000000f0101", "kind": "avatar", "status": "awaiting_upload",
  "moderation": "pending", "rejectionReason": null, "failureReason": null, "contentType": "image/jpeg", "sizeBytes": 2483201,
  "width": null, "height": null, "url": null, "thumbUrl": null,
  "createdAt": "2027-01-10T13:00:00Z", "readyAt": null,
  "upload": { "url": "https://upload.example.test/image/upload", "method": "POST", "fileField": "file",
    "fields": { "api_key": "000000000000000", "timestamp": "1799845200", "signature": "…", "public_id": "…", "type": "authenticated", "overwrite": "false" },
    "expiresAt": "2027-01-10T13:15:00Z" } } }
```

- **Quy tắc:**
  1. Tham số ký khoá cứng: thư mục theo tài khoản, `public_id` theo `mediaId`, kiểu phát `authenticated`, định dạng cho phép, không ghi đè, thu nhỏ, đổi sang JPEG và bỏ metadata khi nhận (ADR-E11 Decision 2). App đổi tham số ⇒ kho từ chối.
  2. App gửi `upload.fields` **nguyên văn**, không đọc, không giả định tên tham số; tải bằng `multipart/form-data`: các cặp trong `fields` rồi trường tên `fileField` chứa byte ảnh. Kho trả mã `4xx` ⇒ ảnh **chưa** được lưu (quá 10 MB, sai định dạng, tệp hỏng, chữ ký quá 1 giờ): app báo lỗi tại bước này, không gọi §2.2. Không đọc nội dung lỗi của kho để hiện cho người dùng.
  3. `moderation = pending` với loại có kiểm, `not_required` với `receipt`, `assistant_attachment`.
  4. Chữ ký hết hạn ⇒ app xin lại bằng `Idempotency-Key` mới; ảnh cũ tự bị dọn sau 24 giờ.
  5. Không nhận và không lưu tên tệp gốc.
- **Lỗi:** `MEDIA_TOO_LARGE` 422 · `MEDIA_TYPE_UNSUPPORTED` 422 · `COMMON_VALIDATION_FAILED` 422 (`fieldErrors` tại `kind`, `contentType`, `sizeBytes`) · `COMMON_RATE_LIMITED` 429 · lỗi idempotency `account-api.md` §4.1. Ký tham số không gọi kho, nên bước này không trả `503`.
- **Gọi lại:** cùng key ⇒ cùng `mediaId`, cùng `upload`.
- **Quyền riêng tư:** `upload.fields` là bí mật ngắn hạn, không ghi log.

### 2.2 `POST /api/app/v1/media/uploads/{mediaId}/complete` — báo đã tải xong

- **Auth:** Bearer, người đã xin §2.1. **Header:** `Idempotency-Key` bắt buộc. **Body:** `{}`.
- **Response `200`:** `MediaObject`, không có `upload`.
  - `receipt`, `assistant_attachment`: `status = ready` ngay, có `url`, `thumbUrl`, `width`, `height`.
  - Loại có kiểm: `status = processing`, `moderation = pending`; app hỏi §2.3 mỗi 2 giây.
- **Quy tắc:**
  1. Backend đọc tài nguyên ở kho: có thật, đúng thư mục của người gọi, định dạng thật, không còn GPS. Tệp gốc quá 10 MB hoặc sai định dạng đã bị kho từ chối lúc tải (§2.1 quy tắc 2), nên thường không tới bước này; nếu vẫn gặp ⇒ xoá ở kho, `rejected` với `too_large` hoặc `unsupported_type`. Không đọc được ⇒ `rejected`, `unreadable_image`. Còn GPS ⇒ xoá ở kho, `failed` với `failureReason = gps_strip_failed`; app mời chọn ảnh khác. Ảnh tải lên sau `upload.expiresAt` ⇒ xoá ở kho, `409 MEDIA_UPLOAD_MISSING`; app xin chữ ký mới (kho tự nhận chữ ký tới 1 giờ nên Backend phải kiểm).
  2. Kiểm nội dung không đạt ⇒ `rejected`, `moderation_failed`, xoá ở kho. App báo "Ảnh này không phù hợp quy tắc cộng đồng" và cho bỏ ảnh (AC-NN-87.3).
  3. Quá 60 giây chưa có kết quả kiểm ⇒ `failed` với `failureReason = moderation_timeout`, xoá ở kho. Không bao giờ coi là đạt. App cho thử lại chính ảnh đó bằng cách tải lại từ §2.1 (`mediaId` mới), vì gọi lại §2.2 chỉ trả kết quả cũ (quy tắc 4).
  4. Ảnh đã `ready`, `rejected` hoặc `failed` ⇒ trả lại đúng `MediaObject`, không kiểm lại.
  5. Ảnh bị từ chối **không** là lỗi HTTP: trả `200` với `status = rejected`.
  6. `409 MEDIA_UPLOAD_MISSING` **không lưu** làm kết quả idempotency (ngoại lệ của `account-api.md` §4.1): app gọi §2.2 sớm hơn lúc tải xong thì tải xong gọi lại **cùng** `Idempotency-Key`, Backend kiểm kho lại từ đầu, không phát lại `409` cũ. Ảnh tải sau `upload.expiresAt` thì gọi lại vẫn `409`; app xin chữ ký mới ở §2.1.
- **Lỗi:** `MEDIA_NOT_FOUND` 404 · `MEDIA_UPLOAD_MISSING` 409 (chưa thấy tệp ở kho, hoặc tải sau `expiresAt`) · `COMMON_SERVICE_UNAVAILABLE` 503 (không đọc được kho; gọi lại cùng key) · lỗi idempotency.
- **Gọi lại:** an toàn (quy tắc 4, 6).

### 2.3 `GET /api/app/v1/media/{mediaId}` — trạng thái ảnh

- **Auth:** Bearer, người đã tải ảnh.
- **Response `200`:** `MediaObject`, không có `upload`. `url`, `thumbUrl` chỉ có khi `ready`.
- **Quy tắc:** chỉ ảnh của chính người gọi. Ảnh trong đối tượng của người khác lấy qua endpoint của đối tượng đó.
- **Lỗi:** `MEDIA_NOT_FOUND` 404.

### 2.4 `DELETE /api/app/v1/media/{mediaId}` — bỏ ảnh chưa dùng

- **Auth:** Bearer, người đã tải ảnh.
- **Response `200`:** `{ "mediaId": "…", "deleted": true }`.
- **Quy tắc:** chỉ xoá ảnh **không còn đối tượng nào giữ**; ảnh đang giữ ⇒ `409 MEDIA_IN_USE`, xoá qua endpoint của đối tượng. Xoá ở kho chạy nền sau commit, có thử lại.
- **Lỗi:** `MEDIA_NOT_FOUND` 404 · `MEDIA_IN_USE` 409. Gọi lại ⇒ `404`, app coi như đã xoá.

## 3. Mô hình dữ liệu

### 3.1 `MediaObject`

| Field | Kiểu | Null | Nghĩa của null |
|---|---|---|---|
| `mediaId` | UUIDv7 | — | |
| `kind` | `MediaKind` | — | |
| `status` | `MediaStatus` | — | |
| `moderation` | `ModerationStatus` | — | |
| `rejectionReason` | `RejectionReason` | ✔ | Không bị từ chối |
| `failureReason` | `FailureReason` | ✔ | `status` khác `failed`. Có giá trị khi và chỉ khi `failed` |
| `contentType` | string | — | Trước §2.2 là giá trị app khai; sau §2.2 là `image/jpeg` |
| `sizeBytes` | integer | — | Trước §2.2 là giá trị app khai; sau §2.2 là dung lượng bản lưu đã thu nhỏ |
| `width`, `height` | integer | ✔ | Chưa `ready` |
| `url`, `thumbUrl` | string `https` | ✔ | Chưa `ready`. URL ký; không lưu lâu, không ghi log |
| `createdAt` | ISO UTC | — | |
| `readyAt` | ISO UTC | ✔ | Chưa `ready` |
| `upload` | `Upload` | ✔ | Chỉ có ở §2.1 |

`MediaRef` — dạng ảnh trả trong contract khác: `{ mediaId, url, thumbUrl, width, height }`.

### 3.2 `Upload`

| Field | Kiểu | Mô tả |
|---|---|---|
| `url` | string | Địa chỉ app tải thẳng lên |
| `method` | string | `POST` |
| `fileField` | string | Tên trường chứa byte ảnh |
| `fields` | object chuỗi → chuỗi | Tham số đã ký; gửi nguyên văn |
| `expiresAt` | ISO UTC | Hết hạn sau 15 phút |

### 3.3 Enum

| Enum | Giá trị |
|---|---|
| `MediaKind` | `trip_cover` · `trip_memory` · `receipt` · `assistant_attachment` · `checkin` · `avatar` · `chat_image` · `contribution` |
| `MediaStatus` | `awaiting_upload` · `processing` · `ready` · `rejected` · `failed` |
| `ModerationStatus` | `not_required` · `pending` · `passed` · `failed` |
| `RejectionReason` | `too_large` · `unsupported_type` · `unreadable_image` · `moderation_failed` |
| `FailureReason` | `gps_strip_failed` (kho xử lý xong ảnh vẫn còn GPS; chọn ảnh khác) · `moderation_timeout` (kiểm nội dung quá 60 giây; thử lại được) |

Giá trị lạ: app coi `status` lạ như `processing`, hỏi tiếp tối đa 60 giây; `failureReason` lạ thì báo lỗi chung và cho chọn lại ảnh.

**Vòng đời:** (mới) → `awaiting_upload` (§2.1) → `ready` (§2.2, loại không kiểm) · `processing` (§2.2, loại có kiểm) · `rejected` (§2.2, sai cỡ, định dạng, hỏng) · `failed` (§2.2, còn GPS). `processing` → `ready` (kiểm đạt) · `rejected` (không đạt) · `failed` (quá 60 giây). `ready` → (xoá) khi hết đối tượng giữ hoặc §2.4.

### 3.4 Dữ liệu gửi dịch vụ ngoài và lưu trữ

| Gửi cho | Gửi gì | Không gửi |
|---|---|---|
| Kho ảnh (Cloudinary) | Byte ảnh; `public_id`, thư mục có `accountId` | Email, tên hiển thị, thông tin chuyến, vị trí, tên tệp gốc |
| Kiểm nội dung của kho | Ảnh các loại có kiểm (§1.3) | `receipt`, `assistant_attachment` |

| Dữ liệu | Nằm ở | Giữ | Khi xoá tài khoản |
|---|---|---|---|
| Byte ảnh | Kho ảnh | Tới khi hết đối tượng giữ | Xoá trong vòng 7 ngày |
| Bản ghi ảnh (mã, loại, trạng thái, chủ, kết quả kiểm) | CSDL Backend | Như ảnh; ảnh `rejected`, `failed` giữ 24 giờ | Xoá ngay cùng tài khoản |
| Chữ ký, URL ký | Không lưu | — | — |

Ảnh người dùng là dữ liệu cá nhân (có thể có khuôn mặt, biển số); chính sách quyền riêng tư phải nêu kho ảnh là bên nhận (Luật 91/2025).

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1. Mã `MEDIA_*` dùng ở đây và ở mọi contract nhận `mediaId`.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `MEDIA_NOT_FOUND` | 404 | Không tìm thấy ảnh này. Hãy chọn lại ảnh. | Photo not found. |
| `MEDIA_TOO_LARGE` | 422 | Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn. | The photo is over 10 MB. |
| `MEDIA_TYPE_UNSUPPORTED` | 422 | Định dạng ảnh này chưa được hỗ trợ. | This photo format isn't supported. |
| `MEDIA_UPLOAD_MISSING` | 409 | Chưa nhận được ảnh. Hãy tải lại. | We haven't received the photo yet. |
| `MEDIA_IN_USE` | 409 | Ảnh đang được dùng, không thể xoá ở đây. | This photo is in use. |
| `MEDIA_NOT_READY` | 409 | Ảnh chưa xử lý xong. Hãy đợi một chút rồi thử lại. | The photo isn't ready yet. |
| `MEDIA_KIND_MISMATCH` | 422 | Ảnh này không dùng được ở đây. Hãy chọn lại ảnh. | This photo can't be used here. |
| `MEDIA_REJECTED` | 422 | Ảnh này không phù hợp quy tắc cộng đồng. | This photo doesn't meet our community guidelines. |

`MEDIA_NOT_READY`, `MEDIA_KIND_MISMATCH`, `MEDIA_REJECTED` chỉ trả ở endpoint **gắn** ảnh (contract khác). `MEDIA_REJECTED` chỉ có một câu, dành cho `moderation_failed`: ảnh `rejected` vì `too_large`, `unsupported_type`, `unreadable_image` đã báo cho người dùng ở §2.2 và app chỉ gắn ảnh `ready`, nên không tới bước gắn.

## 5. Mock

`INTEGRATION_MEDIA=mock`: kho ảnh giả trong bộ nhớ Backend; `upload.url` trỏ tới đường nhận tệp giả của chính Backend (chỉ bật khi mock). Kiểm nội dung giả mất 2 giây; bật riêng được bằng `INTEGRATION_MEDIA_MODERATION=mock` khi dùng kho thật (demo, ADR-E11 Decision 4), lúc đó mọi ảnh đều đạt trừ ảnh mẫu dùng để thử từ chối (cách nhận ra ảnh mẫu khi dùng kho thật: chốt ở TASK, vì kho mã hoá lại ảnh nên không dùng được byte `MOCKREJECT`). `mock:user-b` gọi ảnh của `mock:user-a` ⇒ `404`.

| Đầu vào | Kết quả |
|---|---|
| §2.1 `kind = avatar`, `sizeBytes = 2483201` | `201`, `awaiting_upload`, `moderation = pending` |
| §2.1 `kind = receipt` | `201`, `moderation = not_required` |
| §2.1 `sizeBytes = 10485761` | `422 MEDIA_TOO_LARGE` |
| §2.1 `contentType = application/pdf` | `422 MEDIA_TYPE_UNSUPPORTED` |
| §2.2 ảnh `avatar` đã tải | `200`, `processing`; 2 giây sau §2.3 `ready`, `passed` |
| §2.2 ảnh `receipt` đã tải | `200`, `ready` |
| §2.2 chưa tải tệp | `409 MEDIA_UPLOAD_MISSING` |
| §2.2 tệp tải lên có tên trường `file` mở đầu bằng byte `MOCKREJECT` | `rejected`, `moderation_failed` |
| Tải tệp dài hơn 10.485.760 byte lên `upload.url` | Đường nhận tệp giả trả `400` như kho thật; §2.2 sau đó `409 MEDIA_UPLOAD_MISSING` |
| Dùng lại `upload` để tải ảnh khác | `200` nhưng giữ ảnh đầu |
| §2.4 ảnh chưa gắn | `200`; gọi lại `404` |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 19/12/2026 | Tạo: 4 endpoint tải ảnh dùng chung, 8 `MediaKind`, 8 mã `MEDIA_*`. Từ nháp RD `media.md` v0.1-draft; bỏ phần gắn ảnh sang contract của đối tượng | CASC-E-029 |
| v0.1.2 | 29/12/2026 | §1.2 ảnh đại diện gắn ở `community-api.md` v0.2; §1.3 ảnh vừa thôi được giữ còn gắn lại được ít nhất 24 giờ. Không đổi shape, không mã lỗi mới. Nguồn: TASK-176 | CASC-E-047 |
| v0.1.1 | 20/12/2026 | `409 MEDIA_UPLOAD_MISSING` không lưu idempotency; thêm `failureReason`; làm rõ `MEDIA_REJECTED` (review PR #101). Additive | CASC-E-031 |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Chặn | Tạm |
|---|---|---|---|
| CQ-ME-01 | Ảnh HEIC thật chụp từ máy còn GPS sau khi kho xử lý không (nháp RD CQ-M04). JPEG, PNG, WebP: đã đóng 19/12/2026, sạch | §1.3, §3.4 | §2.2 kiểm và loại ảnh còn GPS |
| ~~CQ-ME-02~~ | URL ký có hết hạn không (nháp RD CQ-M06). **Đóng 19/12/2026** (spike ADR-E11): không hết hạn | — | Ẩn ⇒ đổi mã ảnh ở kho; xoá ⇒ xoá ở kho kèm xoá cache |
| CQ-ME-03 | Ngưỡng `COMMON_RATE_LIMITED` cho §2.1 (OQ-12) | §2.1 | 60 lượt mỗi giờ mỗi tài khoản |
| CQ-ME-04 | App dùng package nào bỏ GPS, EXIF trên máy (nháp RD CQ-M02) | App | Việc của afp-app, cần duyệt dependency theo rule 00 §C của app |
| CQ-ME-05 | Khi nào đăng ký add-on kiểm nội dung thật (có phí, ADR-E11 Decision 4) | Mở cho người dùng thật | Demo dùng bản kiểm giả (Bình chốt 19/12/2026) |
