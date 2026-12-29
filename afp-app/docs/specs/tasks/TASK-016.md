# TASK-016: RD-36 Trang cá nhân đọc và lưu hồ sơ qua backend staging

> Con trỏ (29/12): phần "không gửi `profileVisibility`" ở §1, FR-T016-3, §5, AC-04 được thay ở **TASK-167** (công tắc Hồ sơ công khai). TC-03 và phần còn lại của phiếu vẫn đúng.

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-019 (file) — đã vào ở `7880d2e`; phiếu này thêm một override vào `lib/core/di/data_overrides.dart` sau dòng chuyến đi · TASK-020 (file) — cùng `lib/core/di/data_overrides.dart`, đang làm; mỗi phiếu thêm override riêng, gộp nhánh nào sau thì xếp dòng sau · TASK-012 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · TASK-015 (file) — cùng `lib/app/app_state.dart`; dọn hồ sơ khi đăng xuất đi theo đường dọn phiên của TASK-015 (§6) · `community-api.md` v0.1.3 (contract, đã pin, `signed`, `impl` trên staging) — test chạy bằng repository giả
**Parallel**: no — đụng `lib/core/di/data_overrides.dart` với TASK-004, TASK-019, TASK-020 · `lib/core/l10n/strings.dart` với TASK-012, TASK-015 · `lib/app/app_state.dart` với TASK-015 (đã kiểm bằng `task-collision.sh`, kết quả ở cuối phiếu). TASK-004, TASK-019 đã vào nhánh; với TASK-012, TASK-015, TASK-020 chỉ thêm dòng vào cuối hai file dùng chung, nên làm lần lượt

## 1. Mục đích & Phạm vi

Sang chốt ngày 22/12/2026: nối màn Trang cá nhân với backend, viết phiếu đầy đủ trước khi code.

Hiện tên, tên người dùng và giới thiệu trên RD-36 là dữ liệu mẫu trong bộ nhớ (`MeProfile` mặc định "Hoài An"). Tắt app là mất, và tài khoản thật nào cũng thấy cùng một tên. Phiếu này làm cho RD-36 đọc hồ sơ của chính tài khoản đang đăng nhập từ máy chủ, cho sửa và lưu lên máy chủ tên hiển thị, tên người dùng, giới thiệu, và báo ngay khi tên người dùng đã có người dùng.

**Trong phạm vi**
- Đọc hồ sơ khi mở tab Tài khoản: tên hiển thị, tên người dùng, giới thiệu, số người theo dõi, số đang theo dõi.
- Tấm "Sửa hồ sơ" (RD-36f) lưu tên hiển thị, tên người dùng, giới thiệu lên máy chủ.
- Kiểm tên người dùng ngay khi gõ (RD-36g).
- Đủ trạng thái đang tải, lỗi, mất mạng cho phần hồ sơ.

**Ngoài phạm vi**
- Ảnh đại diện (RD-36h): contract v0.1 chưa có ảnh (`community-api.md` §1.2). Giữ nguyên hành vi hiện có, không gửi lên máy chủ.
- Instagram, Facebook: contract chưa có field, cần CR (§1.2, PRD FR-KP-68 "Cần CR"). Xem Q1.
- Danh sách người theo dõi, đang theo dõi, theo dõi hoặc bỏ theo dõi (§2.2): phiếu riêng. Phiếu này chỉ đọc hai số đếm. Xem Q2.
- Đổi chế độ riêng tư của hồ sơ: app chưa có chỗ chọn; PUT không gửi `profileVisibility` nên máy chủ giữ giá trị cũ (mặc định `private`, AC-KP-68.4).
- Bản đồ thành phố đã tới, thẻ Check-in, thẻ Chuyến đi, Đã lưu, Ví: không đổi.
- Trang của người khác (RD-08).

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-KP-68 (dòng 992–1003): AC-KP-68.1, 68.4, 68.5 (phần "Đã lưu hồ sơ"). AC-KP-68.2, 68.3 và phần ảnh của 68.5 ngoài phạm vi (§1). Priority **Should**; "Must còn lại" là tên nhóm việc của master plan, không phải mức ưu tiên (như TASK-018 A4) |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-12, R-12.4 (dòng 511: tên người dùng duy nhất, hồ sơ mặc định riêng tư) · `FEATURE-LIST.md` F-68 |
| Design | `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md` khung RD-36, RD-36d, RD-36e, RD-36f, RD-36g · export `exports/screens/rd-36-trang-ca-nhan.png` và `rd-36-trang-ca-nhan@states.png` · trạng thái chung `MASTER.md` §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/community-api.md` **v0.1.3** (`signed`) §2 (quy tắc chung), §2.1, §3.1, §3.7, §4 · `account-api.md` v1.2 §4.1 (lỗi dùng chung) · `registry.md` dòng 45–47 (cả ba endpoint `impl`, travel-backend #84) |
| Consumer | `afp-app` (`registry.md` cột Màn: RD-36) |
| Phiếu CR | `specs/afp-ecosystem/cr/CR-007-social-community.md` — phần trang cá nhân đã qua CR nên rule 08 ("ngoài FL cần CR") không chặn |
| Kiến trúc | Rule 03 (presentation → state → domain → data, chỉ data gọi API) · khuôn `RemoteTripManageRepository` + `TripManageApi` của TASK-019 · điểm đổi duy nhất `lib/core/di/data_overrides.dart` · `ApiClient.get/put` có sẵn. Không thêm package, không quyết định kiến trúc mới |
| Master plan | `_MASTER-PLAN.md` dòng 101 ghi endpoint theo bản nháp RD `profile` 2.1, 2.2, 2.6. Staging hiện thực bằng `community-api.md` (CR-007), phiếu theo staging. `visited-cities` (2.6) chưa có ở staging (§1.2) nên ra ngoài phạm vi. Xem A1 |
| Chain | none |

## 3. Yêu cầu chức năng

1. **FR-T016-1 · Đọc hồ sơ.** Khi mở tab Tài khoản có phiên đăng nhập, app gọi `GET /community/me/profile` và hiện tên hiển thị, "@tên người dùng", giới thiệu từ kết quả. `displayName` null thì hiện "Người dùng". `username` null thì ẩn dòng "@…". `bio` null thì hiện nút chữ mời thêm giới thiệu (RD-36d). Không còn hiện dữ liệu mẫu "Hoài An" cho tài khoản thật.
2. **FR-T016-2 · Số theo dõi.** Hai nút số lấy `followerCount` và `followingCount`. Giá trị null thì ẩn cả hai nút (page spec, bảng "Dữ liệu hiển thị"). Không hiện 0 thay cho "không biết" (rule 04).
3. **FR-T016-3 · Sửa và lưu.** Tấm "Sửa hồ sơ" mở với giá trị đang có trên máy chủ. Đóng tấm khi chưa lưu thì giữ bản đang sửa trong state của phiên (không ghi xuống máy); mở lại thấy phần đang sửa (tiêu chí hiển thị của page spec RD-36). Bản đang sửa mất khi lưu thành công, đổi phiên hoặc tắt app. Bấm "Lưu" gửi `PUT /community/me/profile` gồm `displayName`, `username`, `bio`; không gửi `profileVisibility`. Trong lúc chờ, nút Lưu hiện vòng chờ và khoá bấm lặp. Máy chủ trả 200 thì cập nhật trang bằng `Profile` trả về, đóng tấm và hiện snackbar "Đã lưu hồ sơ". Lưu lỗi thì giữ tấm mở và giữ nguyên chữ đang sửa.
4. **FR-T016-4 · Kiểm tên người dùng khi gõ.** Kiểm ngay trên máy: chữ thường không dấu, số, dấu gạch dưới, 3–30 ký tự; sai thì hiện câu lỗi của RD-36g và khoá Lưu, không gọi máy chủ. Đúng định dạng và khác tên đang dùng thì sau khi ngừng gõ 400 ms gọi `GET /community/usernames/{username}/availability`. `isAvailable = false` thì hiện "Tên này đã có người dùng" và khoá Lưu. Chỉ áp kết quả của lần gõ mới nhất. Kiểm lỗi mạng thì không khoá Lưu; máy chủ vẫn chặn trùng bằng `409` khi lưu.
5. **FR-T016-5 · Ràng buộc khi lưu.** Tên hiển thị cắt khoảng trắng hai đầu, 1–50 ký tự; trống thì khoá Lưu. Giới thiệu tối đa 280 ký tự; để trống thì gửi `null` (xoá giới thiệu). Tên người dùng bắt buộc theo contract: tài khoản chưa có tên người dùng phải đặt trước khi lưu được.

## 4. Giao diện & Trạng thái

Màn: RD-36 (`lib/features/profile/presentation/me_screen.dart`) và tấm RD-36f (`sheets/edit_sheet.dart`). Giữ bố cục, component, token hiện có; không dựng màn mới.

| Trạng thái | Phần hồ sơ trên RD-36 | Tấm Sửa hồ sơ |
|---|---|---|
| Đang tải | Khung hồ sơ hiện `StateView` đang tải theo MASTER §6. Các phần khác của trang (bản đồ, tab) vẫn hiện | Nút Lưu có vòng chờ, khoá bấm |
| Rỗng | Hồ sơ chưa lưu: tên của tài khoản hoặc "Người dùng", không có dòng "@", nút chữ mời thêm giới thiệu (RD-36d/36e) | Ô tên người dùng trống, Lưu khoá tới khi nhập tên hợp lệ |
| Lỗi (có thử lại) | `StateView` lỗi kèm "Thử lại" ở khung hồ sơ, không hiện dữ liệu mẫu | Giữ tấm và chữ đang sửa; `409` hiện "Tên này đã có người dùng" dưới ô; `422` hiện lỗi theo ô; lỗi khác hiện snackbar lỗi |
| Mất mạng | `StateView` mất mạng kèm "Thử lại" | Snackbar mất mạng, giữ tấm và chữ đang sửa |
| Thành công | Trang hiện hồ sơ mới | Đóng tấm, snackbar "Đã lưu hồ sơ" |

Câu chữ lỗi định dạng tên người dùng dùng đúng ba câu của page spec (RD-36g): "Chỉ dùng chữ cái không dấu, số và dấu gạch dưới", "Tên này đã có người dùng", "Cần ít nhất 3 ký tự". Chuỗi qua `L10n` (rule 03 luật 5).

## 5. Giao diện tích hợp & Dữ liệu

Base `/api/app/v1/community`. Mọi endpoint: Bearer ID token của phiên hiện tại; envelope `{ success, data }` theo `_conventions.md`.

| # | Endpoint | Request | Response `data` |
|---|---|---|---|
| E1 | `GET /community/me/profile` | Không body | `Profile` |
| E2 | `PUT /community/me/profile` | Body bên dưới. PUT tự idempotent, không gửi `Idempotency-Key` | `Profile` đã lưu |
| E3 | `GET /community/usernames/{username}/availability` | `username` trong path, mã hoá URI | `{ username: string, isAvailable: boolean }`; tên đang là của chính mình ⇒ `true` |

**E2 request** (thay cả hồ sơ):

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `displayName` | string | ✔ | Cắt khoảng trắng hai đầu, 1–50 ký tự. Ghi vào tên của tài khoản (`account-api.md` §2.16) |
| `username` | string | ✔ | 3–30 ký tự `a-z`, `0-9`, `_`; backend đổi chữ hoa thành thường; duy nhất |
| `bio` | string | — | ≤ 280 ký tự; `null` hoặc vắng ⇒ xoá |
| `profileVisibility` | enum | — | **Không gửi** (vắng ⇒ máy chủ giữ giá trị cũ) |

**`Profile` — field app đọc** (§3.1):

| Field | Kiểu | Null | Dùng ở đâu |
|---|---|---|---|
| `accountId` | UUIDv7 | — | Gắn hồ sơ với phiên (§6) |
| `displayName` | string | ✔ | Tên lớn trên thanh trên; null ⇒ "Người dùng" |
| `username` | string | ✔ | Dòng "@…"; null ⇒ ẩn |
| `bio` | string | ✔ | Giới thiệu; null ⇒ nút chữ mời thêm |
| `profileVisibility` | `private` · `public` | — | Đọc để giữ trong model, chưa hiện |
| `followerCount`, `followingCount` | integer | ✔ | Hai nút số; null ⇒ ẩn |

Các field khác của `Profile` (`likeCount`, `isMe`, `isFollowing`, `isFollowedBy`, `isBlocked`, `isAuthorHidden`) bỏ qua an toàn, không parse (rule 04). DTO viết bằng `freezed` + `json_serializable` như TASK-019.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Hồ sơ giữ trong state Riverpod của phiên, nguồn chân lý ở máy chủ. Không thêm package, không thêm khoá vào `LaunchStore` hay `shared_preferences`.

Model domain mới `MyProfile` trong `lib/features/profile/domain/` (`accountId`, `displayName?`, `username?`, `bio?`, `profileVisibility`, `followerCount?`, `followingCount?`). `MeProfile` ở `lib/core/models/me_profile.dart` giữ phần ảnh, Instagram, Facebook, người theo dõi cho tới các phiếu sau; bỏ danh sách tên đã dùng giả `usedUsernames` vì việc kiểm chuyển sang E3.

## 6. Quy tắc nghiệp vụ & Biên

- **Tên người dùng duy nhất (R-12.4, AC-KP-68.1).** Kiểm khi gõ chỉ để báo sớm; máy chủ là bên quyết định. Hai người cùng đặt một tên gần như cùng lúc ⇒ người sau nhận `409` lúc lưu và thấy "Tên này đã có người dùng".
- **Chữ hoa.** App đổi chữ người dùng gõ thành chữ thường trước khi kiểm và gửi, để kết quả kiểm khớp với tên máy chủ sẽ lưu.
- **Không gọi kiểm khi không cần:** định dạng sai, hoặc tên trùng tên đang dùng của mình.
- **Kết quả cũ.** Gõ tiếp trong lúc đang kiểm ⇒ bỏ kết quả của lần trước. Đóng tấm trong lúc lưu ⇒ không cập nhật widget đã đóng.
- **Đổi phiên.** Hồ sơ gắn với `accountId` của phiên. Đăng xuất hoặc đổi tài khoản ⇒ bỏ hồ sơ cũ, tài khoản mới đọc lại E1; không hiện tên của tài khoản trước (cách ly theo TASK-015 FR-T015-3).
- **Thử lại.** Không tự gọi lại sau lỗi, trừ một lần sau khi làm mới token theo `ApiClient` hiện có (rule 04). Nút "Thử lại" gọi lại E1.
- **Tên hiển thị dùng chung.** Lưu ở đây cũng đổi tên của tài khoản (`community-api.md` §2.1, `account-api.md` §2.16). Chỗ khác trong app hiện tên tài khoản sẽ thấy tên mới ở lần đọc `GET /account/me` kế tiếp; phiếu này không làm mới ép buộc. Xem A3.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMUNITY_USERNAME_TAKEN` | 409 | Tên này đã có người dùng. | This username is taken. | Lỗi dưới ô tên người dùng, khoá Lưu tới khi sửa |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | theo §4.1 | E2: hiện `fieldErrors[].messageVi` dưới ô `displayName` / `username` / `bio`. E3: coi như định dạng sai, hiện câu RD-36g |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo §4.1 | theo §4.1 | Đi theo đường tài khoản chưa đăng ký đã có ở `auth` |
| `AUTH_TOKEN_EXPIRED` · `AUTH_SESSION_REVOKED` | 401 | theo §4.1 | theo §4.1 | `ApiClient` làm mới token một lần; vẫn 401 ⇒ đường phiên hết hạn hiện có |
| `COMMON_SERVICE_UNAVAILABLE` / 5xx | 5xx | theo §4.1 | theo §4.1 | E1: `StateView` lỗi + Thử lại. E2: snackbar lỗi, giữ tấm |
| Mất mạng (`OfflineFailure`, `NetworkFailure`) | — | — | — | E1: `StateView` mất mạng + Thử lại. E2: snackbar mất mạng, giữ tấm. E3: không khoá Lưu |

`messageEn` null ⇒ dùng `messageVi`; không hiện chuỗi trống (rule 04). Mọi lỗi về dạng `Failure`, không throw xuyên lớp.

## 8. NFR liên quan

- **Quyền riêng tư:** không log tên hiển thị, tên người dùng, giới thiệu, token (`00-authority` §D, rule 04).
- **Accessibility:** vùng chạm ≥ 48dp; cỡ chữ hệ thống 130% không vỡ thanh trên và tấm sửa; `StateView` có mô tả cho trình đọc màn hình (rule 04).
- **Thời gian chờ:** theo timeout của `ApiClient`; không thêm vòng lặp hỏi lại.
- **Coverage:** ≥ 70% cho file mới của feature (`02-tech-stack.md`).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng đã đăng nhập mở tab Tài khoản THE SYSTEM SHALL gọi `GET /community/me/profile` và hiện `displayName`, "@`username`", `bio` từ kết quả, không hiện dữ liệu mẫu.
- **AC-02** WHEN `displayName` null THE SYSTEM SHALL hiện "Người dùng"; WHEN `username` null THE SYSTEM SHALL ẩn dòng "@…"; WHEN `bio` null THE SYSTEM SHALL hiện nút chữ mời thêm giới thiệu.
- **AC-03** WHEN `followerCount` hoặc `followingCount` null THE SYSTEM SHALL ẩn hai nút số, không hiện 0.
- **AC-04** WHEN người dùng bấm Lưu với dữ liệu hợp lệ THE SYSTEM SHALL gửi `PUT /community/me/profile` gồm `displayName` đã cắt khoảng trắng, `username` chữ thường, `bio` (trống ⇒ `null`), không gửi `profileVisibility`; WHEN máy chủ trả 200 THE SYSTEM SHALL cập nhật trang, đóng tấm và hiện "Đã lưu hồ sơ".
- **AC-05** WHEN máy chủ trả `409 COMMUNITY_USERNAME_TAKEN` THE SYSTEM SHALL giữ tấm mở với chữ đang sửa và hiện "Tên này đã có người dùng" dưới ô tên người dùng.
- **AC-06** WHEN tên người dùng đúng định dạng, khác tên đang dùng và người dùng ngừng gõ 400 ms THE SYSTEM SHALL gọi `GET /community/usernames/{username}/availability`; WHEN `isAvailable = false` THE SYSTEM SHALL hiện "Tên này đã có người dùng" và khoá Lưu.
- **AC-07** WHEN tên người dùng sai định dạng hoặc tên hiển thị trống THE SYSTEM SHALL khoá Lưu và không gọi máy chủ.
- **AC-08** WHEN đọc hồ sơ lỗi hoặc mất mạng THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại" ở khung hồ sơ; WHEN bấm Thử lại THE SYSTEM SHALL gọi lại `GET /community/me/profile`.
- **AC-09** WHEN phiên đổi sang tài khoản khác THE SYSTEM SHALL không hiện hồ sơ của tài khoản trước và đọc lại hồ sơ cho tài khoản mới.
- **AC-10** WHEN người dùng đóng tấm "Sửa hồ sơ" khi chưa lưu rồi mở lại trong cùng phiên THE SYSTEM SHALL hiện lại phần đang sửa.

## 10. Test Cases

| # | Lớp | Ca | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-01 | data (unit) | `RemoteProfileRepository.fetch` với JSON `Profile` đủ field và field lạ (`isMe`, `likeCount`) | Trả `MyProfile` đúng giá trị, field lạ bỏ qua | AC-01 |
| TC-02 | data (unit) | `Profile` với `displayName`, `username`, `bio`, `followerCount`, `followingCount` đều null | `MyProfile` giữ null, không đổi thành chuỗi rỗng hay 0 | AC-02, AC-03 |
| TC-03 | data (unit) | `save` với `bio` rỗng, `username` "Binh_NG", `displayName` "  Bình  " | Body gửi `{"displayName":"Bình","username":"binh_ng","bio":null}`, không có khoá `profileVisibility` | AC-04 |
| TC-04 | data (unit) | E2 trả `409 COMMUNITY_USERNAME_TAKEN` | `ApiFailure(code: COMMUNITY_USERNAME_TAKEN)` | AC-05 |
| TC-05 | data (unit) | E3 trả `{ isAvailable: false }` · `422` | `false` · Failure validation | AC-06, AC-07 |
| TC-06 | widget | Mở RD-36 với repository giả trả hồ sơ "Bình", "binh_ng", bio "Mê biển" | Thấy "Bình", "@binh_ng", "Mê biển"; không thấy "Hoài An" | AC-01 |
| TC-07 | widget | Hồ sơ rỗng (mọi field nullable null) | Thấy "Người dùng", không có "@", thấy nút mời thêm giới thiệu, không có hai nút số | AC-02, AC-03 |
| TC-08 | widget | **4 trạng thái** khung hồ sơ: đang tải (Completer chưa xong) · lỗi 5xx · `OfflineFailure` · có dữ liệu; bấm Thử lại ở lỗi | Đúng `StateView` từng trạng thái; Thử lại gọi E1 lần hai | AC-08 |
| TC-09 | widget | Sửa tên "An", tên người dùng "an_le", bấm Lưu; repository giả trả 200 | Nút Lưu có vòng chờ trong lúc chờ; sau đó tấm đóng, thấy "Đã lưu hồ sơ" và "@an_le" | AC-04 |
| TC-10 | widget | Lưu nhận `409` | Tấm vẫn mở, chữ "an_le" còn, thấy "Tên này đã có người dùng" | AC-05 |
| TC-11 | widget | Gõ "ab" · "a-b" · "taken_name" (giả trả `isAvailable=false`) · gõ tiếp trong lúc kiểm | Hai ca đầu khoá Lưu, không gọi E3; ca ba khoá Lưu sau 400 ms; ca bốn chỉ áp kết quả mới nhất | AC-06, AC-07 |
| TC-12 | widget | Đổi phiên từ tài khoản A sang B (repository giả theo `accountId`) | Không còn tên của A; E1 được gọi cho B | AC-09 |
| TC-14 | widget | Mở tấm, sửa tên thành "Bình mới", đóng tấm không lưu, mở lại · sau đó lưu thành công rồi mở lại | Lần mở lại đầu thấy "Bình mới"; sau khi lưu, tấm mở với giá trị máy chủ trả về | AC-10 |
| TC-13 | staging | `test/staging/community_profile_staging_test.dart`: GET, PUT với tên người dùng ngẫu nhiên, GET availability của tên vừa lưu | 200; tên vừa lưu trả `isAvailable=true` với chính mình. Không truyền URL thì tự bỏ qua (`05-commands.md`) | AC-01, AC-04, AC-06 |

Test cũ ở `test/me_screen_test.dart` giữ nguyên giá trị kỳ vọng ("Hoài An", "@hoaian", "Minh Anh"): repository giả trong test trả đúng hồ sơ mẫu đó, chỉ đổi phần dựng test (hard rule 3). Map TEST_PLAN: **SP-09** (thêm cùng commit spec này) phủ TC-06, TC-09, TC-10, TC-13 trên máy thật với staging.

## 11. Giả định & Câu hỏi mở

- **🔴 Q1 · Instagram, Facebook.** Contract chưa có field (§1.2, cần CR). Hai đường: (a) ẩn hai ô trong tấm sửa và hai nút trên trang cho tới khi có CR, đúng cột "Khi thiếu: ẩn phần chưa có" của page spec; (b) giữ ô nhưng chỉ lưu trong bộ nhớ, mất khi tắt app. **Đề xuất (a)**: (b) làm người dùng tưởng đã lưu. Chưa chốt thì triển khai theo (a).
- **🔴 Q2 · Chạm hai nút số.** Số đếm lấy từ máy chủ nhưng danh sách người theo dõi vẫn là tên mẫu (thuộc §2.2, phiếu khác). Hai đường: (a) hiện số thật, chạm không mở tấm cho tới phiếu theo dõi; (b) chạm vẫn mở tấm tên mẫu. **Đề xuất (a)** vì (b) hiện người không có thật cho tài khoản thật. Test cũ của tấm người theo dõi giữ giá trị kỳ vọng, dựng tấm trực tiếp. Chưa chốt thì làm theo (a).
- **🟡 A1 · Lệch master plan.** Master plan ghi endpoint `profile` 2.1/2.2/2.6 (bản nháp RD `docs/rd-spec/api-contracts/profile.md`, `PATCH /profile/me`). Staging hiện thực ở `community-api.md` (`PUT /community/me/profile`), đã ký và `impl`. Phiếu theo staging, như TASK-015/018/019. Sửa dòng 101 master plan là việc của master plan.
- **🟡 A2 · Page spec RD-36 cũ.** Dòng "Backend" và bảng "Dữ liệu hiển thị" của page spec còn ghi "chưa có trong contract" cho tên, tên người dùng, giới thiệu, số theo dõi; CR-007 đã đưa vào contract. Chỉ là dữ liệu, không đổi bố cục ⇒ L4, không chặn. Đề xuất cập nhật page spec bằng commit `design(rd-36)` riêng.
- **🟡 A3 · Tên tài khoản ở chỗ khác.** Sau khi lưu, chỗ khác dùng `Account.displayName` thấy tên mới ở lần `GET /account/me` kế tiếp. Ép làm mới ngay cần đụng đường đồng bộ tài khoản (B-07, TASK-012 chưa vào `ui-nen-mock`), ngoài phiếu.
- **🟡 A4 · TEST_PLAN.** Thêm SP-09 vào `specs/afp-app/docs/specs/TEST_PLAN.md` mục (a), cùng commit `spec(TASK-016)`, theo tiền lệ SP-08 của TASK-019.
- **🟡 A5 · Debounce 400 ms.** Suy luận, chưa đo; page spec chỉ ghi "ngay khi gõ". Đổi số không đổi AC khác.
- **EB · Không thiếu field.** Mọi field app cần cho phạm vi §1 đã có trong `community-api.md` v0.1.3. Không mở ESCALATION.

## 12. Files to Create/Modify

- lib/features/profile/domain/my_profile.dart — tạo mới
- lib/features/profile/domain/profile_repository.dart — tạo mới
- lib/features/profile/data/community_profile_api.dart — tạo mới
- lib/features/profile/data/dto/community_profile_dto.dart — tạo mới
- lib/features/profile/data/dto/community_profile_dto.freezed.dart — tạo mới
- lib/features/profile/data/dto/community_profile_dto.g.dart — tạo mới
- lib/features/profile/data/remote_profile_repository.dart — tạo mới
- lib/features/profile/data/fake_profile_repository.dart — tạo mới
- lib/features/profile/state/my_profile_controller.dart — tạo mới
- lib/features/profile/presentation/me_screen.dart — sửa
- lib/features/profile/presentation/sheets/edit_sheet.dart — sửa
- lib/core/models/me_profile.dart — sửa
- lib/app/app_state.dart — sửa
- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/strings.dart — sửa
- test/features/profile/data/remote_profile_repository_test.dart — tạo mới
- test/features/profile/state/my_profile_controller_test.dart — tạo mới
- test/features/profile/presentation/me_screen_profile_test.dart — tạo mới
- test/features/profile/presentation/edit_sheet_test.dart — tạo mới
- test/me_screen_test.dart — sửa
- test/staging/community_profile_staging_test.dart — tạo mới

**Kết quả `task-collision.sh "Must còn lại" TASK-016`** (22/12/2026):

```
- lib/core/di/data_overrides.dart → TASK-004 TASK-016 TASK-019 TASK-020
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016
- lib/app/app_state.dart → TASK-015 TASK-016
```
