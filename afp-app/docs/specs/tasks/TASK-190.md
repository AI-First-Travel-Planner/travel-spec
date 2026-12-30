# TASK-190: RD-50 bước 1, chụp, chọn và tải ảnh check-in

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11: quyền máy ảnh, quyền xem ảnh; 1 màn, dùng lại 3 endpoint của TASK-151, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (3/7)
**Dependencies**: TASK-151, TASK-177, TASK-178 (blocks, đã vào `main`) — lõi tải ảnh, quyền máy ảnh, lưới ảnh trong máy · `media-api.md` v0.1.2 (contract, đã ký; staging có đủ ba route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-190` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/core/debug_log/logger/debug_log_redactor.dart` với TASK-136, 195; `lib/features/checkin/domain/checkin_photo.dart`, `lib/features/checkin/presentation/checkin_photos_screen.dart`, `lib/features/checkin/presentation/widgets/checkin_photo_strip.dart`, `lib/features/checkin/state/checkin_photos_controller.dart`, `test/features/checkin/checkin_photos_controller_test.dart`, `test/features/checkin/checkin_photos_screen_test.dart`, `test/support/fake_image_source.dart` với TASK-194; `test/core/debug_log/logger/debug_log_redactor_test.dart` với TASK-136, 162, 175, 195; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 188, 189, 192, 193, 194, 195; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 188, 191, 192, 193, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 189, 191, 192, 193, 194, 195. Làm được ngay, song song với TASK-188 trên worktree riêng; TASK-191, 192, 194 làm sau phiếu này. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Tách chuỗi bảy phiếu Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Lõi tải ảnh hiện chỉ xử lý một ảnh mỗi lần, đang phục vụ ảnh đại diện. Bài check-in cần tới 6 ảnh có thứ tự, chụp và chọn xen kẽ. Phiếu này dựng bước 1 của RD-50 và phần tải nhiều ảnh.

**Trong phạm vi:**
- Màn chọn ảnh của RD-50: chụp bằng máy ảnh của điện thoại, chọn nhiều ảnh, xem từng ảnh, xoá, hoàn tác.
- Bỏ vị trí khỏi ảnh ngay trên máy, tải lên, chờ kiểm nội dung, thử lại từng ảnh.
- Lưới ảnh trong máy có chế độ chọn nhiều.
- Nhật ký gỡ lỗi của bản dev, staging che nội dung bài check-in.

**Ngoài phạm vi:**
- Lối vào màn: TASK-192. Tới lúc đó người dùng chưa mở được màn này.
- Chọn nơi: TASK-191. Viết và đăng: TASK-192. Bộ lọc, khung ảnh: TASK-194.
- Khung ngắm trong app, đèn chớp, tỉ lệ ảnh: app dùng máy ảnh của điện thoại (Sang chốt 27/12/2026, TASK-177).
- Sắp lại thứ tự ảnh: PRD không có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62: AC-KP-62.1 · FR-NN-87: AC-NN-87.1, 87.2, 87.3 |
| FEATURE-LIST | F-62, F-87 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09 bước 1 |
| NFR | NFR-02, NFR-03, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-AP-03 (`image_picker`, `photo_manager`, `flutter_image_compress`; bỏ EXIF trên máy) · ADR-AP-01 (`checkin`) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 1, tấm Chọn ảnh, Trạng thái (sửa cùng PR spec) · export `rd-50-check-in.png` khung RD-50; `rd-50-check-in@states.png` khung RD-50b, RD-50d, RD-50f, RD-50n |
| Contract CONSUME | `afp-ecosystem/api-contracts/media-api.md` v0.1.2 (signed) §2.1, §2.2, §2.3, §3 · `community-api.md` v0.3 §2.12 (`mediaIds` 1–6, không trùng, giữ thứ tự) |
| Backend thật | `travel-backend` `origin/main`: `kind = checkin` đã nhận; ảnh chưa gắn vào bài xoá sau 24 giờ |
| Consumer | TASK-191 (dải ảnh), TASK-192 (`mediaIds`), TASK-193 (thêm ảnh khi sửa), TASK-194 (bộ lọc) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · TASK-189 thẻ Check-in ở RD-08, RD-36 · **TASK-190 chụp, chọn, tải ảnh** · TASK-191 chọn nơi · TASK-192 viết và đăng · TASK-193 sửa, xoá, đổi người xem · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T190-1 — Lấy ảnh.** "Chụp ảnh" mở máy ảnh của điện thoại, mỗi lần một ảnh. "Chọn ảnh có sẵn" mở lưới ảnh trong máy, hoặc trình chọn ảnh của Android khi không có quyền xem ảnh. Ảnh mới nối vào cuối.
- **FR-T190-2 — Chọn nhiều.** Lưới ảnh cho chọn tới số ảnh còn thiếu, ảnh đã chọn có số thứ tự, bấm lại thì bỏ. Chạm thêm ảnh khi đã chọn đủ thì báo "Mỗi bài tối đa 6 ảnh.". Nút "Thêm {n} ảnh" trả ảnh theo thứ tự đã bấm.
- **FR-T190-3 — Tối đa 6 ảnh.** Đủ 6 thì khoá nút chụp, nút chọn. Trình chọn của Android trả thừa thì lấy đủ 6 ảnh đầu và báo "Mỗi bài tối đa 6 ảnh.".
- **FR-T190-4 — Xem, xoá.** Dải ảnh nhỏ theo thứ tự; bấm một ảnh thì xem lớn. "Xoá ảnh này" bỏ ảnh và hiện "Đã xoá ảnh" kèm "Hoàn tác", trả ảnh về đúng chỗ cũ.
- **FR-T190-5 — Tải lên.** Ảnh được bỏ vị trí và thu nhỏ ngay khi chọn. Bấm "Tiếp ({n})" thì tải mọi ảnh chưa tải và cho sang bước 2 ngay. Mỗi ảnh có trạng thái riêng; ảnh lỗi có "Thử lại", ảnh bị từ chối chỉ xoá được.
- **FR-T190-6 — Đóng giữa chừng.** Danh sách ảnh khác lúc mở màn, hoặc đã nhập ở bước khác, thì hỏi "Bỏ những gì bạn đã nhập?" trước khi đóng; chưa đổi gì thì đóng luôn. Đóng rồi thì ngừng tải và bỏ ảnh khỏi bộ nhớ.

## 4. Giao diện & Trạng thái

Theo `rd-50-check-in.md` bước 1. Nền tối toàn màn, thanh trên có nút Đóng và tên "Check-in".

| Trạng thái | Hiển thị |
|---|---|
| Rỗng (chưa có ảnh) | Icon máy ảnh, "Thêm ít nhất một ảnh nơi bạn đang ở", nút "Chụp ảnh", nút "Chọn ảnh có sẵn" |
| Có ảnh | Ảnh đang xem ở giữa, "Ảnh {i}/{n}", dải ảnh nhỏ, ô "+" khi chưa đủ 6, "Xoá ảnh này", nút "Tiếp ({n})" |
| Đủ 6 ảnh | Không còn ô "+"; dòng "Đủ 6 ảnh cho một bài" |
| Đang tải (ảnh vừa chọn) | Vòng quay trên ảnh nhỏ; nhãn đọc "Ảnh {i}, đang chuẩn bị", "Ảnh {i}, đang tải lên", "Ảnh {i}, đang kiểm tra" |
| Lỗi một ảnh | Dấu cảnh báo trên ảnh nhỏ; dưới ảnh lớn có câu lỗi và "Thử lại" (khi thử lại được) hoặc chỉ "Xoá ảnh này" |
| Mất mạng khi tải | Ảnh vẫn giữ; "Không có mạng. Ảnh chưa tải lên." và "Thử lại" |
| Từ chối quyền máy ảnh | "Chưa có quyền dùng máy ảnh." kèm "Mở Cài đặt"; "Chọn ảnh có sẵn" vẫn dùng được. Cho quyền trong Cài đặt rồi quay lại thì câu này tự mất, máy ảnh không tự mở |
| Lưới ảnh | Bốn trạng thái có sẵn của TASK-178; thêm dòng "Còn chọn được {n} ảnh" và nút "Thêm {n} ảnh"; không có ô "Chụp ảnh" ở đầu lưới |

Trước khi hộp xin quyền của Android hiện, dùng hai tấm giải thích có sẵn (máy ảnh, xem ảnh). Từ chối quyền xem ảnh thì không hỏi lại, từ đó mở trình chọn của Android. Từ chối quyền máy ảnh thì lần bấm "Chụp ảnh" sau vẫn hiện tấm giải thích, như ở ảnh đại diện (TASK-177).

Trợ năng: ảnh nhỏ là nút có nhãn "Ảnh {i}" kèm trạng thái và "đang xem"; ô trong lưới đọc "Ảnh {i}, đã chọn, thứ {k}". Vùng chạm ≥ 48dp. Cỡ chữ 130% thì hai nút xếp dọc.

## 5. Giao diện tích hợp & Dữ liệu

Không thêm client nào. Mỗi ảnh đi qua `MediaRepository` có sẵn (TASK-151) với `kind = checkin`:

| Bước | Endpoint (`media-api.md` v0.1.2) | Field app gửi | Field app đọc |
|---|---|---|---|
| Xin chữ ký | `POST /api/app/v1/media/uploads` (§2.1), kèm `Idempotency-Key` | `kind` = `checkin` (bắt buộc) · `contentType` = `image/jpeg` (bắt buộc) · `sizeBytes` integer ≤ 10485760 (bắt buộc) | `media.mediaId` · `upload` (chữ ký, gửi nguyên văn, không log) |
| Tải thẳng lên kho | `upload.url` | `upload.fields`, tệp ảnh | mã HTTP |
| Báo xong | `POST /api/app/v1/media/uploads/{mediaId}/complete` (§2.2), kèm `Idempotency-Key` | — | `MediaObject` |
| Hỏi trạng thái | `GET /api/app/v1/media/{mediaId}` (§2.3), 2 giây một lần, tối đa 60 giây | — | `status`, `rejectionReason` (null được), `failureReason` (null được), `url`, `thumbUrl` (null được) |

Kết quả đưa cho bước sau: danh sách ảnh theo thứ tự, mỗi ảnh có byte JPEG đã làm sạch, trạng thái, `mediaId` khi đã dùng được.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Ảnh đã làm sạch chỉ ở bộ nhớ; tệp gốc trong cache của app dọn ngay sau khi làm sạch bằng `PhotoCache` có sẵn.

## 6. Quy tắc nghiệp vụ & Biên

1. Mỗi ảnh một lượt tải riêng, dùng lại `MediaUploadController`; không dùng chung lượt với ảnh đại diện. Tối đa 2 ảnh tải cùng lúc, ảnh khác chờ theo thứ tự.
2. Ảnh không làm sạch được thì không tải và không giữ: báo câu ở §7, các ảnh khác vẫn vào.
3. Thử lại sau khi mất mạng, lỗi máy chủ thì giữ nguyên `Idempotency-Key` (rule 04). `moderation_timeout` thì tải lại từ bước xin chữ ký.
4. Quay lại từ bước 2, thêm ảnh rồi bấm "Tiếp" thì chỉ tải ảnh mới. Ảnh đã tải xong không tải lại.
5. Xoá ảnh đang tải thì dừng lượt đó. Hoàn tác thì ảnh về chỗ cũ: đã tải xong thì dùng tiếp, chưa xong thì chờ lần bấm "Tiếp" hoặc "Thử lại".
6. Không gọi `DELETE` ảnh đã tải: ảnh không gắn vào bài tự xoá sau 24 giờ (`media-api.md` §1.3).
7. Chọn cùng một ảnh hai lần thì mỗi lần là một ảnh mới, có `mediaId` khác nhau.
8. Xoay màn hình, mở máy ảnh rồi quay lại thì ảnh đã chọn còn nguyên trong phiên. Android tắt app giữa lúc chụp thì mất (§11 A3).
9. Ứng dụng không ghi ảnh chụp vào thư viện của người dùng.
10. Danh sách ảnh mở được với ảnh đã có trên máy chủ (`mediaId`, URL ảnh), coi là đã tải xong và không tải lại. TASK-193 dùng khi sửa bài.
11. Chọn nhiều ở lưới dùng hàm mở và kiểu kết quả riêng, nằm cùng tệp với lưới hiện có. `PhotoGridResult` và lưới một ảnh của ảnh đại diện giữ nguyên.
12. Bấm "Thêm {n} ảnh" mà có ảnh không lấy được tệp: ở lại lưới, bỏ chọn đúng các ảnh đó, giữ ảnh còn lại và hiện câu "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh.".
13. Màn ảnh nhận từ nơi mở: đã nhập gì ở bước khác chưa, câu hỏi khi đóng, và việc làm khi bấm "Tiếp". Nhờ vậy quay lại từ bước 3, xoá hết ảnh rồi bấm Đóng vẫn được hỏi; TASK-193 đổi câu hỏi thành "Bỏ các thay đổi?" và cho "Tiếp" về thẳng màn sửa.
14. Có thao tác "tải lại tất cả" từ byte đã giữ, xin chữ ký mới cho từng ảnh và giữ thứ tự; ảnh đã có trên máy chủ (§6.10) không có byte nên giữ nguyên. TASK-192 dùng khi máy chủ báo ảnh không còn.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Ảnh bị từ chối vì nội dung | `rejectionReason = moderation_failed` | "Ảnh này không phù hợp quy tắc cộng đồng." (câu có sẵn) | Dưới ảnh; chỉ xoá được |
| Quá 10 MB | `MEDIA_TOO_LARGE` (422), `rejectionReason = too_large`, hoặc máy tự chặn | "Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn." · "The photo is over 10 MB." | Snackbar khi chọn; dưới ảnh khi đang tải; không có Thử lại |
| Định dạng không hỗ trợ | `MEDIA_TYPE_UNSUPPORTED` (422), `rejectionReason = unsupported_type`, hoặc máy tự chặn | "Định dạng ảnh này chưa được hỗ trợ." · "This photo format isn't supported." | Như trên |
| Ảnh không dùng được | `gps_strip_failed`; `unreadable_image`; `rejectionReason`, `failureReason` lạ hoặc `null`; máy không bỏ được vị trí khỏi ảnh | "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." (câu có sẵn) | Như trên; không có Thử lại |
| Kho chưa nhận được ảnh | `MEDIA_UPLOAD_MISSING` (409) | "Chưa nhận được ảnh. Hãy tải lại." · "We haven't received the photo yet." | Thử lại |
| Kho từ chối tệp | kho trả 4xx (`storeRejected`) | "Ảnh chưa tải lên được." · "The photo couldn't be uploaded." | Thử lại, xin chữ ký mới |
| Ảnh không còn trên máy chủ, dữ liệu gửi sai | `MEDIA_NOT_FOUND` (404) · `COMMON_VALIDATION_FAILED` (422) | câu của máy chủ | Thử lại, xin chữ ký mới |
| Kiểm quá lâu | `moderation_timeout`, hoặc quá 60 giây | "Ảnh chưa kiểm tra xong. Hãy thử lại." | Thử lại |
| Quá 60 lượt tải mỗi giờ | `COMMON_RATE_LIMITED` (429) | câu của máy chủ | Thử lại |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | "Không có mạng. Ảnh chưa tải lên." · "Ảnh chưa tải lên được." | Thử lại |
| Không mở được máy ảnh, thư viện | — | "Không mở được thư viện hoặc máy ảnh." (câu có sẵn) | Snackbar |

## 8. NFR liên quan

- NFR-02: không log đường dẫn ảnh, chữ ký, URL ký, byte ảnh. Phiếu này cũng che ba field của check-in trong nhật ký gỡ lỗi (dev, staging) cho cả chuỗi, `story` che trọn dòng cả khi là chữ thô: `story`, `costVnd`, `distanceMeters` (khoảng cách tới ba nơi là đủ tính ra chỗ đứng).
- NFR-03 và AC-NN-87.1: ảnh rời máy không còn EXIF, gồm vị trí.
- NFR-06: xin quyền lúc người dùng bấm, có giải thích trước; từ chối thì vẫn chọn được ảnh bằng trình chọn của Android. Không thêm quyền mới.
- NFR-10, NFR-11: theo §4.

## 9. Acceptance Criteria (EARS)

- **AC-T190-1** — WHEN người dùng chụp hoặc chọn ảnh, THE SYSTEM SHALL thêm ảnh vào cuối danh sách, tối đa 6 ảnh; chọn quá thì báo "Mỗi bài tối đa 6 ảnh." (AC-KP-62.1).
- **AC-T190-2** — IF người dùng từ chối quyền máy ảnh, THEN THE SYSTEM SHALL báo chưa có quyền, có lối mở Cài đặt và vẫn cho chọn ảnh có sẵn.
- **AC-T190-3** — IF người dùng từ chối quyền xem ảnh, THEN THE SYSTEM SHALL mở trình chọn ảnh của Android, cho chọn nhiều ảnh.
- **AC-T190-4** — WHEN tải ảnh lên, THE SYSTEM SHALL gửi bản đã bỏ vị trí (AC-NN-87.1).
- **AC-T190-5** — IF một ảnh tải lỗi, THEN THE SYSTEM SHALL giữ ảnh đó và mọi ảnh khác, cho thử lại riêng ảnh lỗi.
- **AC-T190-8** — IF ảnh quá 10 MB sau khi thu nhỏ, THEN THE SYSTEM SHALL không nhận và báo cho người dùng (AC-NN-87.2).
- **AC-T190-6** — IF ảnh không phù hợp quy tắc cộng đồng, THEN THE SYSTEM SHALL báo rõ và không cho dùng ảnh đó (AC-NN-87.3).
- **AC-T190-7** — WHEN người dùng đóng màn khi ảnh đã khác lúc mở màn hoặc đã nhập ở bước khác, THE SYSTEM SHALL hỏi lại trước khi bỏ; chưa đổi gì thì đóng luôn.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T190-1 | state | Chụp một ảnh, rồi chọn hai ảnh `b`, `a` | Thứ tự: ảnh chụp, `b`, `a` |
| TC-T190-2 | state | Đang có 4 ảnh, trình chọn trả 3 ảnh | Còn 6 ảnh, bỏ ảnh thứ ba; báo "Mỗi bài tối đa 6 ảnh." |
| TC-T190-3 | state | Xoá ảnh 2 trong 3 ảnh, rồi hoàn tác | Thứ tự như ban đầu |
| TC-T190-4 | state | Bấm Tiếp với 3 ảnh | Đúng hai lượt tải chạy cùng lúc; lượt ba bắt đầu khi một lượt xong; cả ba gửi `kind = checkin` |
| TC-T190-5 | state | Ảnh 1 xong, ảnh 2 mất mạng khi xin chữ ký; thử lại ảnh 2 | Ảnh 1 giữ `mediaId`; ảnh 2 gửi lại đúng key cũ, xong |
| TC-T190-6 | state | Ảnh bị `moderation_failed`; `too_large`; `unreadable_image`; lý do lạ; `moderation_timeout`; kho trả 4xx | Bốn ca đầu không thử lại được; hai ca sau thử lại thì xin chữ ký mới |
| TC-T190-7 | state | Tải xong, thêm một ảnh, bấm Tiếp | Chỉ ảnh mới được tải |
| TC-T190-19 | state | Mở với hai ảnh đã có trên máy chủ, thêm một ảnh, bấm Tiếp | Chỉ ảnh mới được tải; thứ tự: hai ảnh cũ, ảnh mới |
| TC-T190-21 | state | Ba ảnh đã tải xong, một ảnh đã có trên máy chủ; tải lại tất cả | Ba ảnh có `mediaId` mới, thứ tự như cũ; ảnh trên máy chủ giữ nguyên |
| TC-T190-8 | state | Đóng màn khi đang tải | Không còn lượt hỏi trạng thái; bộ nhớ không giữ ảnh |
| TC-T190-9 | data | Chọn nhiều bằng trình chọn của Android, giới hạn 2; trả 2 ảnh; người dùng đóng | Gọi plugin với giới hạn 2; hai đường dẫn; ca sau là "đã đóng" |
| TC-T190-10 | data | Còn chọn được đúng 1 ảnh | Plugin nhận lời gọi chọn một ảnh; trả đúng một đường dẫn, không lỗi |
| TC-T190-23 | unit | Nhật ký gỡ lỗi nhận `{"story": "Quán ở đầu ngõ, giá 50k", "costVnd": 60000, "distanceMeters": 180}`; ca khác chữ thô `story: Quán ở đầu ngõ, giá 50k` | Cả ba giá trị thành `***`; ca sau không còn chữ nào của lời kể |
| TC-T190-11 | widget | Màn chưa có ảnh | "Chụp ảnh", "Chọn ảnh có sẵn"; không có nút Tiếp |
| TC-T190-12 | widget | Lưới ảnh, giới hạn 2: bấm ảnh 5, ảnh 3, ảnh 1 | Ảnh 5 số 1, ảnh 3 số 2, ảnh 1 không được chọn và có câu "Mỗi bài tối đa 6 ảnh."; "Thêm 2 ảnh" trả ảnh 5 rồi ảnh 3; lưới không có ô "Chụp ảnh" |
| TC-T190-13 | widget | Lưới ảnh, bấm lại ảnh đang là số 1 | Ảnh đó bỏ chọn, ảnh còn lại thành số 1 |
| TC-T190-20 | widget | Lưới ảnh, chọn ảnh 1, 2, 3; ảnh 2 không lấy được tệp; bấm "Thêm 3 ảnh" | Còn ở lưới; ảnh 1 số 1, ảnh 3 số 2; có câu ở §6.12; nút thành "Thêm 2 ảnh" |
| TC-T190-14 | widget | Từ chối quyền máy ảnh; cho quyền trong Cài đặt rồi quay lại; từ chối quyền xem ảnh | "Chưa có quyền dùng máy ảnh.", "Mở Cài đặt" và vẫn chọn được ảnh; câu báo mất; mở trình chọn của Android |
| TC-T190-15 | widget | Có ảnh, bấm Đóng: "Ở lại"; "Bỏ". Chưa có ảnh, bấm Đóng | Còn màn và ảnh; đóng; đóng luôn, không hỏi |
| TC-T190-22 | widget | Mở màn với "đã nhập ở bước khác", không còn ảnh, bấm Đóng; ca khác truyền câu hỏi riêng; mở với hai ảnh đã có trên máy chủ, chưa đổi gì; bỏ một trong hai ảnh đó | Vẫn hỏi; hiện đúng câu được truyền; đóng luôn, không hỏi; hỏi |
| TC-T190-16 | widget | Ảnh đang tải; lỗi máy chủ; mất mạng; bị từ chối | Đúng câu ở §4, §7; ca bị từ chối không có "Thử lại" |
| TC-T190-17 | widget | 360×640, cỡ chữ 130%, 6 ảnh | `tester.takeException()` là `null`; vùng chạm ≥ 48dp |
| TC-T190-18 | staging | Tải một ảnh JPEG mẫu với `kind = checkin` | `status = ready`, có `mediaId` |

SP: SP-56 (thêm vào `TEST_PLAN.md` cùng PR spec; chạy tay khi TASK-192 mở lối vào).

## 11. Giả định & Câu hỏi mở

**Sang chốt:**
- **D1** (30/12/2026) — tách chuỗi bảy phiếu.
- **D2** (27/12/2026, TASK-177) — chụp bằng máy ảnh của điện thoại, không dựng khung ngắm.

**Sang duyệt 31/12/2026:**
- **A1 — Bố cục bước 1.** Export RD-50, RD-50d vẽ khung ngắm trong app. Theo D2, khung ngắm được thay bằng ảnh lớn đang xem và hai nút "Chụp ảnh", "Chọn ảnh có sẵn"; bỏ đổi máy ảnh, đèn chớp, tỉ lệ. Nền màn là nền tối để nhìn rõ ảnh; export vẽ nền sáng quanh khung ngắm. Trang design đã ghi lại bằng chữ, chưa vẽ lại ảnh.

**Giả định:**
- **A2** — Hai tấm giải thích quyền giữ nguyên câu chữ hiện có vì đều đúng cho check-in.
- **A3** — Máy ít bộ nhớ có thể tắt app khi đang mở máy ảnh; khi đó mất ảnh đã chọn. Khôi phục cần lưu tệp tạm trên máy, thuộc phần lưu cục bộ chờ ADR-AP.
- **A4** — Không đổi `AndroidManifest.xml`: quyền `CAMERA`, quyền xem ảnh đã có từ TASK-177, 178. Data safety về ảnh check-in khai ở TASK-192, lúc người dùng gửi được bài.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/checkin/domain/checkin_photo.dart` — tạo mới
- `lib/features/checkin/state/checkin_photos_controller.dart` — tạo mới
- `lib/features/checkin/presentation/checkin_photos_screen.dart` — tạo mới
- `lib/features/checkin/presentation/checkin_photo_sources.dart` — tạo mới (quyền, máy ảnh, lưới, trình chọn)
- `lib/features/checkin/presentation/widgets/checkin_photo_strip.dart` — tạo mới
- `lib/core/media/image_source_client.dart` — sửa (chọn nhiều ảnh)
- `lib/core/shared/media/state/media_upload_controller.dart` — sửa (tải ảnh đã làm sạch)
- `lib/core/shared/media/presentation/photo_grid_sheet.dart` — sửa (chế độ chọn nhiều)
- `lib/core/shared/media/state/photo_grid_controller.dart` — sửa (lấy tệp của nhiều ảnh)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che `story`, `costVnd`, `distanceMeters`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa (thêm ca)
- `test/support/fake_image_source.dart` — sửa
- `test/core/media/image_source_client_test.dart` — sửa (thêm ca)
- `test/core/shared/media/media_upload_controller_test.dart` — sửa (thêm ca)
- `test/core/shared/media/photo_grid_sheet_test.dart` — sửa (thêm ca)
- `test/features/checkin/checkin_photos_controller_test.dart` — tạo mới
- `test/features/checkin/checkin_photos_screen_test.dart` — tạo mới
- `test/staging/media_upload_staging_test.dart` — sửa (thêm ca)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
