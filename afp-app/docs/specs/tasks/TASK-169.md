# TASK-169: RD-36 Đổi, bỏ ảnh đại diện

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-169-anh-dai-dien (1/3)
**Dependencies**: `community-api.md` v0.2 §2.1, §3.1 (contract, `signed`, đã có trên staging; ghim `specs/` ở commit có v0.2 trước khi code) · TASK-151 (blocks, đã merge 30/12/2026) — `mediaUploadControllerProvider`, `lib/core/media/`
**Parallel**: no — trùng `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 087, 094, 107, 162, 164, 165, 166; `lib/features/profile/presentation/settings_screen.dart` với TASK-155; `lib/features/profile/presentation/me_screen.dart` với TASK-171 (đã kiểm bằng `task-collision.sh` 30/12, chỉ kể phiếu chưa có mã ở `main`). Ba file chữ chỉ thêm khoá và sửa một câu: bên gộp sau sinh lại l10n
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập: lượt một NEEDS-FIX, đã sửa; lượt hai PASS, các góp ý nhẹ đã sửa. Sang chốt 30/12: tách ba phiếu, duyệt mockup, đổi ảnh trong Sửa hồ sơ có hiệu lực ngay (journal `travel-connect/docs/progress/journal/2026-12-30-phieu-anh-dai-dien.md`). Quy trình cỡ L (rule 11): ảnh người dùng là dữ liệu cá nhân, phải khai Data safety.

## 1. Mục đích & Phạm vi

Hiện tấm "Ảnh đại diện" chỉ có 12 ảnh phong cảnh đóng gói sẵn, chọn xong tắt app là mất và không ai khác thấy. Phiếu này cho người dùng đặt ảnh thật từ thư viện hoặc máy ảnh, lưu trên máy chủ, và bỏ ảnh khi muốn.

**Trong phạm vi**
- Tấm "Ảnh đại diện" mới (RD-36h), mở từ Trang cá nhân (RD-36) và từ tấm Sửa hồ sơ (RD-36f).
- Tải ảnh bằng lõi TASK-151 với `kind = avatar`, rồi gắn vào hồ sơ; bỏ ảnh; hoàn tác.
- Hiện ảnh từ máy chủ ở RD-36, RD-36f và thẻ tài khoản của Cài đặt (RD-39).
- Sửa câu dưới công tắc "Hồ sơ công khai" cho đúng (§6 mục 8).

**Ngoài phạm vi**
- Trang chủ, ô viết bình luận, bài đăng, bình luận, trang người khác: TASK-170. Thông báo, thẻ check-in của mình, dọn ảnh mẫu trong `AppState`: TASK-171.
- Cắt, xoay, chỉnh ảnh: ảnh hiện trong khung tròn, lấy phần giữa. Cắt tay cần package mới.
- `DELETE /media/{mediaId}`: ảnh dừng giữa chừng tự dọn sau 24 giờ (`media-api.md` §1.3).
- Khôi phục ảnh khi Android đóng app lúc đang mở máy ảnh: người dùng chọn lại.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.5 (báo "Đã đổi ảnh đại diện"; phần "mọi chỗ có hình của mình" đủ sau TASK-170, 171) · FR-NN-87: AC-NN-87.1, 87.2, 87.3 |
| FEATURE-LIST | F-68 (Should), F-87 |
| NFR | NFR-02, NFR-03, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-E11, ADR-AP-03. Không có quyết định mới |
| Design | `afp-design/app/pages/rd-36-trang-ca-nhan.md` (RD-36, 36f, 36h; Δ 30/12 TASK-169), `rd-39-cai-dat.md` (thẻ tài khoản); export `rd-36-trang-ca-nhan.png`, `rd-36-trang-ca-nhan@states.png`; mockup Sang duyệt `travel-connect/spikes/design/rd-36-anh-dai-dien.html` thay hình RD-36h trong export |
| Contract CONSUME | `community-api.md` v0.2 §2.1, §3.1, §4 · `media-api.md` v0.1.2 §1.3, §2.1 → §2.3 (qua lõi TASK-151), §3.1 `MediaRef`, §4 · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-35 |
| **Chain** | TASK-169 đổi, bỏ ảnh → TASK-170 hiện ảnh ở Trang chủ và cộng đồng → TASK-171 hiện ảnh ở Thông báo, dọn ảnh mẫu |

## 3. Yêu cầu chức năng

- **FR-T169-1 — Đọc ảnh.** `MyProfile` có thêm `avatar` (`mediaId`, `url`, `thumbUrl`), `null` khi máy chủ trả `null`, vắng, thiếu `mediaId` hoặc thiếu cả hai URL (không làm hỏng cả hồ sơ). RD-36, RD-36f và thẻ tài khoản RD-39 hiện ảnh này; `null` hoặc tải ảnh lỗi thì hiện hình mặc định.
- **FR-T169-2 — Tấm chọn.** Chạm ảnh hoặc nút máy ảnh mở tấm "Ảnh đại diện": "Chọn từ thư viện", "Chụp ảnh", và "Dùng hình mặc định" (chỉ khi đang có ảnh). Hai dòng đầu đóng tấm rồi mở thư viện hoặc máy ảnh của điện thoại. Huỷ chọn thì không đổi gì, không báo gì. Bỏ lưới 12 ảnh mẫu.
- **FR-T169-3 — Đổi ảnh.** Gọi `pickAndUpload(kind: avatar)`. Khi `MediaUploadReady` thì `PUT …/avatar` với `mediaId`. Chỉ khi `PUT` trả `200` mới thay ảnh đang hiện bằng ảnh trong phản hồi và báo "Đã đổi ảnh đại diện". Trong lúc chờ, ảnh hiện mờ kèm vòng chờ; nút máy ảnh thành nút "Dừng tải ảnh". Lõi bỏ byte ảnh ngay khi `ready`, nên `avatar_controller` tự giữ byte và `mediaId` tới khi `PUT` xong.
- **FR-T169-4 — Dừng.** Chạm nút dừng hoặc chạm ảnh khi đang tải thì gọi `cancel()`, về ảnh cũ, không gọi `PUT`. Đã gửi `PUT` rồi thì nút dừng ẩn (không rút lại được), chờ kết quả.
- **FR-T169-5 — Bỏ ảnh và hoàn tác.** "Dùng hình mặc định" gọi `DELETE …/avatar`, xong báo "Đã về hình mặc định". Cả hai thông báo có "Hoàn tác": trước đó có ảnh thì `PUT` lại `mediaId` cũ, trước đó không có ảnh thì `DELETE`. Hoàn tác xong không báo thêm; lỗi thì theo FR-T169-6.
- **FR-T169-6 — Lỗi.** Câu lỗi nằm dưới ảnh, ở lại tới khi người dùng bấm nút trong câu, mở lại tấm chọn, hoặc rời màn. Ảnh cũ giữ nguyên. "Thử lại" làm lại đúng bước hỏng: hỏng khi tải thì `retry()` của lõi, hỏng khi gắn thì gửi lại đúng `PUT` hoặc `DELETE` đó, không tải lại ảnh. "Chọn ảnh khác" mở lại tấm chọn.

## 4. Giao diện & Trạng thái

Theo mockup đã duyệt. Component: `MeAvatar` (100dp), `BottomSheet` (`showAppSheet`), dòng có icon 44dp, `Snackbar`. Icon từ `AppIcons`: `image`, `camera`, `navMe`, `x`, `warning` (mockup vẽ `images`, `warning-circle`, app chưa có).

| Trạng thái | Hiển thị |
|---|---|
| Đang tải hồ sơ, lỗi hồ sơ, mất mạng khi đọc | Như TASK-016, không đổi (`StateView`) |
| Rỗng (chưa có ảnh) | Hình mặc định, nút máy ảnh. Tấm chọn có hai dòng |
| Có ảnh | Ảnh tròn, cắt giữa. Tấm chọn có ba dòng |
| Đang mở thư viện, máy ảnh | Không đổi gì trên màn |
| Đang chuẩn bị ảnh (lõi `MediaPreparing`) | Chưa có ảnh xem trước: ảnh đang dùng mờ 45%, vòng chờ, câu "Đang tải ảnh lên", nút dừng |
| Đang tải ảnh lên, đang kiểm | Ảnh vừa chọn mờ 45%, vòng chờ quanh ảnh, câu "Đang tải ảnh lên" dưới ảnh, nút dừng |
| Đang gắn (`PUT` đã gửi) | Như trên, không có nút dừng |
| Đang bỏ ảnh, đang hoàn tác | Ảnh đang dùng mờ 45%, vòng chờ, không câu chữ, không nút dừng |
| Đã đổi, đã bỏ | Snackbar "Đã đổi ảnh đại diện" hoặc "Đã về hình mặc định", nút "Hoàn tác" |
| Lỗi | Icon cảnh báo, câu lỗi, nút "Thử lại" hoặc "Chọn ảnh khác" (§7) |
| Mất mạng | Câu lỗi `stateOfflineMessage`, nút "Thử lại" |

Tấm chọn có câu dưới cùng: "Mọi người đều thấy ảnh này, kể cả khi hồ sơ riêng tư."

**Trong tấm Sửa hồ sơ:** dưới ảnh có câu "Ảnh đổi ngay, không cần bấm Lưu." Câu này nhường chỗ cho "Đang tải ảnh lên" hoặc câu lỗi. Snackbar bị tấm che, nên khi tấm đang mở thì "Đã đổi ảnh đại diện" (hoặc "Đã về hình mặc định") và nút "Hoàn tác" hiện ngay ở dòng này trong 5 giây. Đổi ảnh không làm mất chữ đang sửa và không khoá nút "Lưu".

Vùng chạm ≥ 48dp. Chữ 130% xuống dòng, nút không bị cắt. Câu "Đang tải ảnh lên" và câu lỗi là vùng đọc tự động (`liveRegion`). Nhãn nút ảnh: "Đổi ảnh đại diện", khi đang tải là "Dừng tải ảnh".

## 5. Giao diện tích hợp & Dữ liệu

Tải ảnh đi qua lõi TASK-151, phiếu này không gọi thẳng `media/*`.

### `PUT /api/app/v1/community/me/profile/avatar` (§2.1)
Bearer · tự idempotent, không gửi `Idempotency-Key`.

| Field request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `mediaId` | UUIDv7 | ✔ | Ảnh của mình, `kind = avatar`, `status = ready` |

Response `200` `{ success, data: Profile }`.

### `DELETE /api/app/v1/community/me/profile/avatar` (§2.1)
Bearer · không body · tự idempotent. Response `200` `{ success, data: Profile }` với `avatar = null`; đang không có ảnh vẫn `200`.

### `GET /api/app/v1/community/me/profile` (§2.1)
Đã nối ở TASK-016, đọc thêm `avatar`.

### `Profile` (§3.1) — field dùng

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `accountId`, `displayName`, `username`, `bio`, `profileVisibility`, `followerCount`, `followingCount` | Như TASK-016 | | Không đổi |
| `avatar` | `MediaRef` | ✔ | `null` = chưa có ảnh |

### `MediaRef` (`media-api.md` §3.1)

| Field | Kiểu | App dùng |
|---|---|---|
| `mediaId` | UUIDv7 | Gửi lại khi hoàn tác |
| `url` | string `https` | Ảnh 100dp; vắng thì dùng `thumbUrl` |
| `thumbUrl` | string `https` | Ảnh 56dp ở RD-39; vắng thì dùng `url` |
| `width`, `height` | integer | Không dùng |

## 5b. Data model & Migration

n/a: không lưu xuống máy. Byte ảnh vừa chọn chỉ ở bộ nhớ trong lúc tải, bỏ khi xong, dừng hoặc rời màn.

## 6. Quy tắc nghiệp vụ & Biên

1. Không báo "Đã đổi" trước khi `PUT` trả `200`.
2. `PUT /community/me/profile` (nút "Lưu") không đổi ảnh và ngược lại (contract §2.1 quy tắc 5). Lưu tên và đổi ảnh chạy cùng lúc thì mỗi phản hồi chỉ được ghi phần của nó: phản hồi `PUT …/avatar`, `DELETE …/avatar` chỉ thay `avatar`; phản hồi lưu hồ sơ giữ `avatar` đang hiện. Nếu không, phản hồi về sau có thể trả lại giá trị cũ của phần kia.
3. Chưa đặt tên người dùng vẫn đổi được ảnh (quy tắc 2).
4. Mỗi lúc một việc với ảnh: đang tải, gắn, bỏ hoặc hoàn tác thì không mở được tấm chọn.
5. Hoàn tác chỉ dùng được khi thông báo còn hiện: snackbar tự ẩn sau 5 giây (`persist: false`; có nút thì Flutter mặc định giữ mãi). Bắt đầu một việc ảnh khác hoặc rời Trang cá nhân thì ẩn thông báo cũ. Máy chủ giữ ảnh cũ ít nhất 24 giờ.
6. Vòng đời:
   - `MeScreen` tự theo dõi `avatar_controller`, nên đóng tấm Sửa hồ sơ khi đang tải thì việc tải chạy tiếp và hiện ở Trang cá nhân.
   - Mở màn khác đè lên (Cài đặt, Đã lưu) không tính là rời. Riverpod tạm dừng `watch` và `listen` của màn bị che, nên bước gắn không được chạy từ `listen`: gọi `await pickAndUpload()` rồi đọc trạng thái của lõi.
   - Dừng rồi chọn ảnh khác ngay: `cancel()` của lõi không ngắt lời gọi đang chờ, nên `pickAndUpload()` của lượt cũ có thể trả về khi lõi đã `ready` với ảnh mới. `avatar_controller` đánh số lượt; sau mỗi `await` (kể cả `retry()`) mà lượt đã cũ hoặc `ref.mounted` sai thì bỏ, không gửi `PUT`.
   - Đóng Trang cá nhân trước khi gửi `PUT`: huỷ, không gắn. Đóng sau khi đã gửi `PUT` hoặc `DELETE`: máy chủ vẫn đổi, nên kết quả vẫn phải ghi vào hồ sơ. Vì vậy lời gọi và việc ghi `avatar` nằm trong `MyProfileController` (kiểm `ref.mounted` như `save()`), không nằm trong `avatar_controller`; Trang chủ còn giữ hồ sơ này sống, không ghi thì mở lại vẫn thấy ảnh cũ.
7. Đổi tài khoản, đăng xuất giữa chừng: bỏ việc đang chạy, không gắn ảnh vào tài khoản sau.
8. Hồ sơ riêng tư vẫn trả ảnh cho người khác (contract §3.1). Câu `meProfilePublicOff` đổi từ "Người khác mở trang của bạn chỉ thấy tên và tên người dùng." thành "Người khác mở trang của bạn chỉ thấy ảnh, tên và tên người dùng."
9. `url`, `thumbUrl` không lưu, không log. Không log `mediaId` kèm mã tài khoản.

## 7. Xử lý lỗi

Lõi phát lỗi ở ba dạng: `MediaUploadRejected`, `MediaUploadFailed`, và `MediaUploadStopped` mang `MediaIssue` (lỗi trên máy, ở kho) hoặc `MediaRequestFailed` (lỗi mạng, mã của Backend). Lý do `null` coi như lý do lạ.

| Nguồn | HTTP | messageVi · messageEn | Câu hiện | Nút |
|---|---|---|---|---|
| `MEDIA_NOT_FOUND` | 404 | Không tìm thấy ảnh này. Hãy chọn lại ảnh. · Photo not found. | `messageVi` | Chọn ảnh khác |
| `MEDIA_KIND_MISMATCH` | 422 | Ảnh này không dùng được ở đây. Hãy chọn lại ảnh. · This photo can't be used here. | `messageVi` | Chọn ảnh khác |
| `MEDIA_REJECTED` | 422 | Ảnh này không phù hợp quy tắc cộng đồng. · This photo doesn't meet our community guidelines. | `messageVi` | Chọn ảnh khác |
| `MEDIA_NOT_READY` | 409 | Ảnh chưa xử lý xong. Hãy đợi một chút rồi thử lại. · The photo isn't ready yet. | `messageVi` | Thử lại (gửi lại `PUT`) |
| `COMMON_VALIDATION_FAILED` | 422 | `account-api.md` §4.1 | "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." | Chọn ảnh khác |
| `COMMON_RATE_LIMITED` (xin chữ ký) | 429 | `account-api.md` §4.1 | `messageVi` | Thử lại |
| Lõi: `rejected` với `moderation_failed` | — | — | "Ảnh này không phù hợp quy tắc cộng đồng." | Chọn ảnh khác |
| Lõi: `rejected` `too_large` · `MediaIssue.tooLarge` · mã `MEDIA_TOO_LARGE` | — | — | "Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn." | Chọn ảnh khác |
| Lõi: `rejected` `unsupported_type` · `MediaIssue.unsupported` · mã `MEDIA_TYPE_UNSUPPORTED` | — | — | "Định dạng ảnh này chưa được hỗ trợ." | Chọn ảnh khác |
| Lõi: `rejected` lý do khác, `failed` với `gps_strip_failed` hoặc lý do lạ, `metadataNotRemoved` | — | — | "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." | Chọn ảnh khác |
| Lõi: `failed` với `moderation_timeout`, `checkTimeout`, `storeRejected`, `MEDIA_UPLOAD_MISSING` | — | — | `stateErrorMessage` | Thử lại (tải lại) |
| Lõi: `pickerFailed` | — | — | "Không mở được thư viện hoặc máy ảnh." | Chọn ảnh khác |
| Mất mạng (`OfflineFailure`) | — | — | `stateOfflineMessage` | Thử lại |
| Hết giờ, 5xx, `401`, mã khác | — | — | `stateErrorMessage` | Thử lại |

## 8. NFR liên quan

- NFR-03: bỏ GPS trên máy, ≤ 10 MB, kiểm nội dung trước khi công khai (lõi TASK-151 và Backend).
- NFR-06: không xin quyền ảnh, máy ảnh.
- NFR-02: §6 mục 9. NFR-10: đủ trạng thái ở §4. NFR-11: vùng chạm, chữ 130%, trình đọc màn hình.
- Google Play: khai "Ảnh" trong Data safety (thu thập, không bắt buộc) **trước track đầu tiên có phiếu này**; việc gửi cho kho ảnh có tính là "chia sẻ" hay không thì soát theo định nghĩa của Play lúc khai. Dòng này đã có ở `RELEASE-GOOGLE-PLAY.md` mục 2.

## 9. Acceptance Criteria (EARS)

- **AC-T169-1** — WHEN hồ sơ có `avatar`, THE SYSTEM SHALL hiện ảnh đó ở RD-36, RD-36f và thẻ tài khoản RD-39; WHEN `avatar` là `null` hoặc ảnh tải lỗi, THE SYSTEM SHALL hiện hình mặc định.
- **AC-T169-2** — WHEN người dùng chạm ảnh, THE SYSTEM SHALL mở tấm có "Chọn từ thư viện", "Chụp ảnh", và chỉ khi đang có ảnh thì có thêm "Dùng hình mặc định".
- **AC-T169-3** — WHEN `PUT …/avatar` trả `200`, THE SYSTEM SHALL hiện ảnh trong phản hồi và báo "Đã đổi ảnh đại diện" kèm "Hoàn tác".
- **AC-T169-4** — WHILE đang tải ảnh lên, THE SYSTEM SHALL hiện ảnh vừa chọn mờ kèm vòng chờ và cho dừng; WHEN người dùng dừng, THE SYSTEM SHALL về ảnh cũ và không gọi `PUT`.
- **AC-T169-5** — WHEN người dùng chọn "Dùng hình mặc định" và `DELETE` trả `200`, THE SYSTEM SHALL hiện hình mặc định và báo "Đã về hình mặc định" kèm "Hoàn tác".
- **AC-T169-6** — WHEN người dùng bấm "Hoàn tác", THE SYSTEM SHALL gắn lại `mediaId` trước đó, hoặc bỏ ảnh nếu trước đó không có ảnh.
- **AC-T169-7** — IF tải hoặc gắn ảnh lỗi, THEN THE SYSTEM SHALL giữ ảnh cũ và hiện câu, nút theo §7 ngay dưới ảnh.
- **AC-T169-8** — WHEN người dùng bấm "Thử lại" sau khi bước gắn lỗi, THE SYSTEM SHALL gửi lại đúng yêu cầu đó mà không tải lại ảnh.
- **AC-T169-9** — WHEN người dùng đổi ảnh trong tấm Sửa hồ sơ, THE SYSTEM SHALL áp dụng ngay, giữ chữ đang sửa và hiện kết quả ngay trong tấm.
- **AC-T169-10** — IF phản hồi lưu hồ sơ và phản hồi đổi ảnh về trái thứ tự gửi, THEN THE SYSTEM SHALL giữ cả tên mới và ảnh mới.
- **AC-T169-11** — WHEN người dùng đóng Trang cá nhân trước khi gửi yêu cầu gắn, THE SYSTEM SHALL không gắn ảnh; WHEN đóng sau khi đã gửi, THE SYSTEM SHALL hiện đúng ảnh máy chủ đã nhận ở lần mở sau.

## 10. Test Cases

Cỡ L: `test(TASK-169)` đỏ trước `feat(TASK-169)`. Dùng `FakeProfileRepository`, `FakeImageSource`, `FakeImageSanitizer`; `MediaRepository` giả bằng `mocktail` trong từng file test. TC-1 → 3 ở `remote_profile_repository_test.dart`, TC-4 → 10 và 19 → 21 ở `avatar_controller_test.dart`, TC-14 ở `edit_sheet_test.dart`, các ca widget còn lại (gồm TC-17) ở `test/me_screen_test.dart`.

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T169-1 | data | `GET` có `avatar`; `null`; vắng field; `avatar` thiếu `mediaId`; thiếu cả hai URL | `MyProfile.avatar` đủ `mediaId`, `url`, `thumbUrl`; bốn ca sau `null`, hồ sơ vẫn đọc được |
| TC-T169-2 | data | `setAvatar('m1')`; `removeAvatar()` | `PUT` đúng path, body `{"mediaId": "m1"}`; `DELETE` đúng path, không body; cả hai không có `Idempotency-Key` |
| TC-T169-3 | data | `PUT` trả từng mã `MEDIA_*` ở §7 | `ApiFailure` đúng `code` |
| TC-T169-4 | state | Chọn ảnh, tải `ready`, `PUT` `200` | Thứ tự: tải với `kind = avatar` → `PUT` với `mediaId` của ảnh; ảnh mới chỉ hiện sau `200` |
| TC-T169-5 | state | Dừng khi đang tải; dừng khi đang gửi `PUT`; dừng A rồi chọn B, lời gọi của A trả về sau khi B `ready` | Không gọi `PUT`, về ảnh cũ; không dừng được; chỉ một `PUT` với B, hoàn tác về ảnh trước A |
| TC-T169-6 | state | Đổi A sang B rồi hoàn tác; từ chưa có ảnh sang B rồi hoàn tác; bỏ A rồi hoàn tác | `PUT` A; `DELETE`; `PUT` A |
| TC-T169-7 | state | Từng dòng của §7 | Đúng câu và đúng nút |
| TC-T169-8 | state | `PUT` mất mạng rồi "Thử lại"; tải mất mạng rồi "Thử lại" | Gửi lại `PUT` cùng `mediaId`, không tải lại; tải lại, không mở thư viện |
| TC-T169-9 | state | Lưu hồ sơ và đổi ảnh cùng lúc, phản hồi về theo cả hai thứ tự | Có cả tên mới và ảnh mới |
| TC-T169-10 | state | Đang tải thì đổi tài khoản | Không gọi `PUT` |
| TC-T169-11 | widget | RD-36 chưa có ảnh; có ảnh; ảnh tải lỗi | Tấm hai dòng; tấm ba dòng; hình mặc định |
| TC-T169-12 | widget | Đang tải; xong; bấm "Hoàn tác" | Vòng chờ, "Đang tải ảnh lên", nút "Dừng tải ảnh"; snackbar; về ảnh cũ |
| TC-T169-13 | widget | Tải bị từ chối vì nội dung; mất mạng | "Ảnh này không phù hợp quy tắc cộng đồng." và "Chọn ảnh khác"; `stateOfflineMessage` và "Thử lại" |
| TC-T169-14 | widget | Trong Sửa hồ sơ: gõ tên mới, đổi ảnh | Tên đang gõ còn, dòng "Đã đổi ảnh đại diện" và "Hoàn tác" ở trong tấm, `saved` rỗng |
| TC-T169-15 | widget | Sửa hồ sơ: đóng tấm khi đang tải | Trang cá nhân hiện "Đang tải ảnh lên", xong thì có snackbar |
| TC-T169-16 | widget | 360 × 780, chữ 130%, câu lỗi dài nhất | Không tràn, nút không bị cắt, vùng chạm ≥ 48dp |
| TC-T169-17 | widget | RD-39 có ảnh | Thẻ tài khoản hiện ảnh |
| TC-T169-19 | state | Đóng Trang cá nhân khi đang tải; đóng khi `PUT` đang chờ, Trang chủ còn mở | Không gọi `PUT`; `PUT` xong thì hồ sơ có ảnh mới |
| TC-T169-20 | state | Đang tải thì mở màn đè lên, tải xong | `PUT` vẫn được gửi, không chờ quay lại |
| TC-T169-21 | state | Lõi ở `MediaPreparing`; ở `ready` mà `PUT` chưa xong | Chưa có ảnh xem trước; vẫn còn ảnh xem trước |
| TC-T169-22 | widget | Đổi ảnh xong, chờ 5 giây; đổi xong rồi đổi tiếp ảnh khác | Snackbar tự ẩn; snackbar cũ ẩn ngay |
| TC-T169-18 | staging, có token | Tải ảnh nhỏ `kind = avatar`, `PUT`, `GET`, `DELETE` hai lần; `PUT` lại ảnh cũ | `200`, `GET` có `avatar`; hai lần `200` với `null`; `200`. Trả lại ảnh ban đầu của tài khoản thử khi xong, kể cả khi đỏ |

SP-35 (máy thật, staging): theo `TEST_PLAN.md`. Bước "tài khoản khác thấy ảnh" chỉ chạy sau khi có TASK-170.

**Test cũ phải đổi, cần Sang duyệt Type B:**
- `test/me_screen_test.dart`, ca "chọn ảnh đại diện: đổi ảnh rồi hoàn tác được": đang chọn ảnh mẫu `danang` trong lưới. Lưới bị bỏ theo mockup đã duyệt, thay bằng TC-T169-11, 12.
- `test/features/profile/presentation/edit_sheet_test.dart:35`: câu của công tắc khi tắt, theo §6 mục 8.

## 11. Giả định & Câu hỏi mở

- **Q1 (cần Sang duyệt):** đổi câu dưới công tắc "Hồ sơ công khai" theo §6 mục 8. Không đổi thì app nói sai với người dùng về việc ai thấy ảnh.
- **Q2 (cần Sang duyệt):** hai chỗ sửa test cũ ở §10.
- A1: trong tấm Sửa hồ sơ, kết quả hiện ở dòng dưới ảnh thay vì snackbar, vì snackbar bị tấm che. Mockup chưa vẽ riêng trạng thái này.
- A2: ảnh `metadataNotRemoved` dùng câu chung "Ảnh này không dùng được ở đây"; không nói tới EXIF với người dùng.
- A3: `url` là URL ký, đổi mỗi lần đọc, nên ảnh có thể tải lại khi mở màn. Chưa thêm bộ nhớ đệm ảnh (cần package).
- A4: TC-T151-13 và phần máy thật của TC-T151-14 (tải lên kho thật) chưa chạy. TC-T169-18 và SP-35 chạy luôn hai phần đó; phải đạt trước khi phát hành.
- A5: `fake_profile_repository.dart` nằm trong `lib/` (B-16). Phiếu này chỉ thêm hai hàm mới cho khớp giao diện, không dời file.

## 12. Files to Create/Modify

- `lib/features/profile/domain/my_profile.dart` — sửa
- `lib/features/profile/domain/profile_repository.dart` — sửa
- `lib/features/profile/data/community_profile_api.dart` — sửa
- `lib/features/profile/data/dto/community_profile_dto.dart` — sửa
- `lib/features/profile/data/dto/community_profile_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/profile/data/dto/community_profile_dto.g.dart` — sửa (sinh mã)
- `lib/features/profile/data/remote_profile_repository.dart` — sửa
- `lib/features/profile/data/fake_profile_repository.dart` — sửa
- `lib/features/profile/state/my_profile_controller.dart` — sửa
- `lib/features/profile/state/avatar_controller.dart` — tạo mới
- `lib/core/shared/media/state/media_upload_controller.dart` — sửa (cho đọc byte ảnh đang tải để xem trước)
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `lib/features/profile/presentation/sheets/edit_sheet.dart` — sửa
- `lib/features/profile/presentation/sheets/photo_sheet.dart` — sửa
- `lib/features/profile/presentation/widgets/me_avatar.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/profile/data/remote_profile_repository_test.dart` — sửa (thêm ca)
- `test/features/profile/state/avatar_controller_test.dart` — tạo mới
- `test/features/profile/presentation/edit_sheet_test.dart` — sửa
- `test/me_screen_test.dart` — sửa
- `test/staging/community_profile_staging_test.dart` — sửa (thêm ca)
