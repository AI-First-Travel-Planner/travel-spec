# TASK-050: RD-14 Đăng chuyến lên Khám phá, sửa bài, gỡ bài qua backend staging

**Complexity**: S · **Nhóm việc**: Must còn lại · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-049-chia-se (2/2) — TASK-049 nền dữ liệu, tấm Chia sẻ, tấm Người xem thấy gì → **TASK-050 đăng, sửa, gỡ bài trên Khám phá**
**Dependencies**: TASK-049 (blocks) — dùng `TripShareRepository`, `TripShareController`, tấm `share_trip_sheet.dart` và lời gọi `PUT …/share` có `caption` ba trạng thái mà TASK-049 dựng; đọc cờ `shareLevelsEnabledProvider` do TASK-049 khai; cùng sửa `lib/features/share/presentation/share_trip_sheet.dart`, `lib/features/share/state/trip_share_controller.dart`, `test/features/share/presentation/share_trip_sheet_test.dart` (thay assert khoá của TC-09 TASK-049) · TASK-030, TASK-034, TASK-040, TASK-042, TASK-045 → 048, TASK-149, TASK-152, TASK-153, TASK-155, TASK-156 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · `community-api.md` v0.1.3 §1.3, §2.5, §2.7, §3.3 (contract, đã pin, `signed`, `impl` trên staging) — test chạy bằng repository giả (mocktail)
**Parallel**: no — `blocks` sau TASK-049; `lib/features/share/state/trip_share_controller.dart`, `lib/features/share/presentation/share_trip_sheet.dart`, `test/features/share/presentation/share_trip_sheet_test.dart` trùng TASK-049 (cùng chuỗi) · `lib/core/l10n/strings.dart` trùng TASK-030, 034, 040, 042, 045, 046, 047, 048, 049, 149, 152, 153, 155, 156 (chưa thấy commit `feat` trên `main` ngày 28/12); đã vào `main`: TASK-012, 015, 016, 021, 022, 025, 026, 028, 029, 082 → 085, 099 → 103, 120, 123. Kiểm bằng `task-collision.sh` trong nhóm và so §12 toàn kho phiếu (kết quả cuối §12). Dòng `task-collision.sh` là tên lệnh trong phần chữ, không phải file

## 1. Mục đích & Phạm vi

Sang chốt ngày 22/12/2026: tách RD-14 thành 2 phiếu theo backend thật; phiếu này là phần đăng, sửa, gỡ bài trên Khám phá. Sau `/task-review`: code đủ nhưng "Công khai" ẩn sau cờ `SHARE_LEVELS_ENABLED` của TASK-049, tắt ở prod (ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`, "Quyết định lượt 3"). Sau vòng 2: dòng "Sửa bài đăng" thay "Xem bài đăng" trong tấm, không cần commit `design(rd-14)` trước ("Quyết định lượt 4", §11 Q2). Ngày 28/12, RD-60 đã vào `main` (TASK-090, TASK-109): Sang chốt giữ dòng "Sửa bài đăng" trong tấm, menu trên bài của mình để phiếu sau (ledger `docs/progress/journal/2026-12-28-task-050-sua-phieu.md`).

**Đổi spec của TASK-049 theo chuỗi.** Khi cờ bật, phiếu này **thay** hai vế khoá của TASK-049 AC-04: "khoá Công khai khi mức khác Công khai" và "khoá Chỉ link khi mức là Công khai". Hai assert tương ứng trong TC-09 của TASK-049 (`test/features/share/presentation/share_trip_sheet_test.dart`) sửa theo AC-10 của phiếu này. Đây là đổi spec có chủ đích, đã ghi ở cả hai phiếu cùng chuỗi CH-049 và cùng PR spec; không phải sửa expected cho test xanh (hard rule #3). Các assert khác của TASK-049 giữ nguyên; khi cờ tắt, hành vi khoá của TASK-049 vẫn đúng.

Sau TASK-049, chủ chuyến đã để chuyến ở Riêng tư hoặc Chỉ link. Phiếu này cho chủ chuyến đăng chuyến lên Khám phá kèm một câu kể, sửa câu kể và phần người xem thấy, rồi gỡ bài khi không muốn hiện nữa. Trên backend, "đăng" là đặt mức Công khai cùng lời kể; bảng tin Khám phá đọc thẳng các chuyến đang Công khai. Không có bài đăng tách khỏi chuyến.

**Trong phạm vi**
- Chọn "Công khai" trong tấm Chia sẻ mở màn "Đăng lên Khám phá" (RD-14d). Đóng màn mà không bấm "Đăng" thì mức giữ như cũ.
- Đăng: đặt mức Công khai cùng lời kể và hai công tắc (RD-14e).
- Sửa bài: màn "Sửa bài đăng", nút "Lưu".
- Gỡ bài: chuyển Công khai → Chỉ link trong tấm Chia sẻ (mở khoá nút "Chỉ link" mà TASK-049 khoá).
- Sửa TC-09 của TASK-049 cho hai vế khoá bị thay (xem trên).
- Hoàn tác sau đăng, sửa, gỡ.
- Cờ tắt: không có lối vào đăng, sửa, gỡ (FR-T050-1).
- Đủ trạng thái đang lưu, lỗi, mất mạng.

**Ngoài phạm vi**
- Dòng "Xem bài đăng" mở tab Khám phá (RD-60) và khung "Bài của bạn trong Khám phá" (RD-14f): để phiếu sau, cùng menu ba chấm trên bài của mình ở RD-60 ("Sửa bài đăng", "Ai xem được"); tới lúc đó dòng "Sửa bài đăng" đứng ở chỗ này (§11 Q2).
- Hoàn tác khi đi từ Công khai về Riêng tư: TASK-049 bỏ Hoàn tác ở bước này để app không tự đưa bài lên lại; phiếu này giữ nguyên.
- Khung ảnh nhiều ảnh, ảnh kỷ niệm, ảnh các nơi: contract chưa có ảnh (`community-api.md` §1.2). Dùng một ảnh điểm đến có sẵn trong app (§4).
- Số điểm dừng, số người, chi phí trên ảnh: không có trong dữ liệu RD-11 (§11 A3).
- Bình luận, thích, ẩn bài, báo cáo: RD-09, RD-10, RD-60.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-CD-48 (dòng 742–755, bản Sang chốt 23/12 theo staging): AC-CD-48.4 (đăng lên Khám phá, bài dựng thẳng từ chuyến, nhắc khi chuyến chưa kết thúc mà đang bật Ngày đi), AC-CD-48.3 (hai công tắc Ngày đi, Chi phí; lịch trình luôn hiện). Priority **Should** |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-08 (từ dòng 326; bảng quy tắc dòng 350–356): R-08.2, R-08.7 · `FEATURE-LIST.md` F-48 (dòng 226: "đăng lên Khám phá, sửa và gỡ bài") |
| Design | `specs/afp-design/app/pages/rd-14-chia-se-chuyen-di.md` khung RD-14d, RD-14e, mục "Màn Đăng lên Khám phá", bảng Trạng thái (Công khai, Từ Công khai về Chỉ link, Sửa bài), tiêu chí "chọn Công khai rồi đóng màn Đăng mà không bấm Đăng → mức xem giữ như cũ" · export `exports/screens/rd-14-chia-se-chuyen-di.png`, `rd-14-chia-se-chuyen-di@states.png` · prototype `spikes/design/man-14.js` · `MASTER.md` §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/community-api.md` **v0.1.3** §2.5 (PUT, `caption` ≤ 300), §2.7 (bảng tin đọc chuyến `public`), §3.3 · `registry.md` dòng 66 (`impl`) |
| Backend thật | `travel-backend` `origin/main` **47385e4**: `TripShareService.java:33` (`CAPTION_MAX = 300`), `:66-72` (cắt khoảng trắng, rỗng ⇒ `null`, quá 300 ký tự ⇒ `422` tại `caption`), `:96` (`publishedAt` đặt lần đầu lên `public`, không xoá khi gỡ), `:98-109` (đổi lời kể hoặc mức ⇒ đổi `content_updated_at`) · `CommunityFeedRepository.java:30-34, 55` (bảng tin lấy `level = 'public'`, sắp theo `content_updated_at` mới trước). Đối chiếu lại 28/12 với `origin/main` 0334072: hai file này không đổi. `docs/rd-spec/api-contracts/share.md` v0.2-draft đã khớp (§11 A1) |
| Consumer | `afp-app` (RD-14) |
| Kiến trúc | Như TASK-049; không thêm package, không thêm endpoint, không đổi `data_overrides.dart` |
| Chain | **TASK-049**: domain, repository, controller, tấm Chia sẻ, tấm Người xem thấy gì, chép, gửi, đổi link · **TASK-050** (phiếu này): màn Đăng / Sửa bài đăng, đăng, sửa, gỡ |

## 3. Yêu cầu chức năng

1. **FR-T050-1 · Mở màn Đăng.** Trong tấm Chia sẻ, nút "Công khai" mở khoá khi chuyến có lịch trình (cùng điều kiện RD-14g của TASK-049). Chạm "Công khai" khi đang Riêng tư hoặc Chỉ link mở màn toàn trang "Đăng lên Khám phá"; **chưa gọi máy chủ**. Đóng màn bằng nút đóng hoặc nút quay lại mà không bấm "Đăng" ⇒ mức giữ như cũ, không gửi gì. **Cờ `SHARE_LEVELS_ENABLED` tắt** (`shareLevelsEnabledProvider` = `false`, TASK-049 §5): không có nút "Công khai" khi mức khác Công khai (mức Công khai thì nút hiện đang chọn và khoá), không có dòng "Sửa bài đăng", nút "Chỉ link" không hiện nên không gỡ được qua Chỉ link; chuyến đang Công khai (bật ở bản khác) chỉ về được Riêng tư theo TASK-049 FR-T049-2. Màn Đăng không mở được bằng đường nào khi cờ tắt.
2. **FR-T050-2 · Nội dung màn.** Thanh trên: nút đóng, tiêu đề ("Đăng lên Khám phá" hoặc "Sửa bài đăng"). Khung ảnh: một ảnh điểm đến có sẵn trong app (`PlaceImage` theo điểm đến đầu tiên), không có chấm vị trí. Chữ đè: tên chuyến, "{n} ngày" khi `TripSummary.calendarDays` có giá trị (null ⇒ bỏ), thêm khoảng ngày khi công tắc Ngày đi bật. Ô "Kể một câu về chuyến đi", tối đa 300 ký tự đếm theo code point (khớp `codePointCount` của backend), có bộ đếm. Mục "Người xem thấy gì?" với công tắc Ngày đi, Chi phí như TASK-049; ở màn này gạt chỉ đổi bản nháp, gửi khi bấm Đăng/Lưu. Chuyến chưa kết thúc (`endDate` từ hôm nay trở đi hoặc null) thì dòng phụ của Ngày đi là "Nên tắt tới khi bạn đi về" (AC-CD-48.4). Chân màn: nút "Đăng" (sửa bài thì "Lưu").
3. **FR-T050-3 · Đăng.** Bấm "Đăng" gửi `PUT …/share` với `level = public`, `showDates`, `showCost` theo bản nháp, `caption` là chữ đã gõ, cắt khoảng trắng hai đầu (rỗng ⇒ gửi `null`). Trong lúc chờ: nút có vòng chờ, khoá bấm lặp. 200 ⇒ đóng màn, về tấm Chia sẻ, mức Công khai sáng, snackbar "Đã đăng lên Khám phá" + "Hoàn tác". Lỗi ⇒ giữ màn, giữ chữ đã gõ và công tắc, trừ `409 COMMUNITY_TRIP_NOT_SHAREABLE` (đóng màn, tấm về RD-14g) và `404 TRIP_NOT_FOUND` (đóng màn và tấm), vì thử lại không thành công được (§7).
4. **FR-T050-4 · Sửa bài.** Khi mức là Công khai, tấm Chia sẻ có dòng "Sửa bài đăng" (đặt ở chỗ dòng "Xem bài đăng" của page spec, §11 Q2). Chạm mở màn ở chế độ sửa: ô kể điền sẵn `caption`, công tắc điền sẵn `showDates`, `showCost`. Bấm "Lưu" gửi `PUT …/share` với `level = public`, hai cờ và `caption` (rỗng ⇒ `null`). 200 ⇒ đóng màn, snackbar "Đã lưu bài đăng" + "Hoàn tác". Không đổi gì mà bấm Lưu ⇒ vẫn gửi, backend trả nguyên trạng, coi là thành công.
5. **FR-T050-5 · Gỡ bài.** Khi mức là Công khai, nút "Chỉ link" trong tấm Chia sẻ mở khoá. Chạm gửi `PUT …/share` với `level = link`, hai cờ hiện có, **không gửi `caption`** (giữ lời kể để đăng lại). 200 ⇒ snackbar "Đã gỡ khỏi Khám phá" + "Hoàn tác"; link giữ nguyên (backend chỉ đổi token khi đi từ `private`). Từ Công khai về Riêng tư vẫn theo TASK-049.

## 4. Giao diện & Trạng thái

Màn: màn "Đăng lên Khám phá" / "Sửa bài đăng" (RD-14d, một màn hai chế độ, `lib/features/share/presentation/publish_post_screen.dart`) và tấm Chia sẻ của TASK-049 (thêm dòng Sửa bài đăng, mở khoá hai nút). Component theo page spec: `AppBar`, `TextField`, `Switch`, `ListRow`, `Button`, `Snackbar`; token từ `lib/core/design_system/tokens/`. Khung ảnh trượt có chấm chưa có trong MASTER và chỉ có một ảnh nên không dựng phần trượt.

| Trạng thái | Màn Đăng / Sửa bài đăng | Tấm Chia sẻ |
|---|---|---|
| Mở màn (rỗng) | Đăng: ô kể trống, công tắc lấy giá trị hiện tại của chuyến. Sửa: điền sẵn từ `TripShare` | — |
| Đang lưu | Nút Đăng/Lưu có vòng chờ, khoá; ô kể và công tắc khoá | Ba nút mức khoá khi đang gỡ |
| Thành công | Đóng màn | Công khai sáng; snackbar "Đã đăng lên Khám phá" / "Đã lưu bài đăng" / "Đã gỡ khỏi Khám phá" + "Hoàn tác". Có dòng "Sửa bài đăng" khi Công khai |
| Lỗi (có thử lại; trừ `409`, `404` ở hai dòng dưới) | Giữ màn, chữ đã gõ, công tắc; `422` tại `caption` hiện lỗi dưới ô; lỗi khác snackbar theo §7. Bấm lại Đăng/Lưu là thử lại | Gỡ lỗi: giữ Công khai, snackbar |
| Mất mạng | Snackbar mất mạng, giữ màn và chữ | Snackbar mất mạng, giữ mức |
| Cờ tắt | — (không mở được màn) | Không có "Sửa bài đăng"; mức khác Công khai thì không có nút "Công khai"; mức `public` từ bản khác thì "Công khai" đang chọn và khoá, không có "Chỉ link", chỉ "Riêng tư" bấm được (TASK-049) |
| Chưa có lịch trình | — (không mở được màn) | "Công khai" khoá như RD-14g của TASK-049 (chỉ khoá sẵn khi `scheduleStatus == none`); PUT trả `409 COMMUNITY_TRIP_NOT_SHAREABLE` ⇒ đóng màn, tấm về RD-14g |
| Chuyến không còn (`404 TRIP_NOT_FOUND`) | Đóng màn | Đóng tấm, snackbar "Không tìm thấy chuyến đi.", làm mới RD-11 |

Đang tải không áp cho màn Đăng vì màn mở bằng dữ liệu tấm Chia sẻ đã đọc (TASK-049 phủ đang tải). Chuỗi qua `L10n` (`lib/core/l10n/strings.dart`, rule 03 luật 5).

## 5. Giao diện tích hợp & Dữ liệu

Chỉ một endpoint, cùng endpoint E2 của TASK-049. Base `/api/app/v1/community`, Bearer, envelope `{ success, data }`.

| # | Endpoint | Request | Response `data` | Căn cứ |
|---|---|---|---|---|
| E2 | `PUT /community/trips/{tripId}/share` | Body bên dưới. Tự idempotent, không gửi `Idempotency-Key` | `TripShare` | `TripShareController.java:44-50`, `TripShareService.java:59-113` |

**Request theo thao tác** (field theo `TripShareRequest.java:11-58`):

| Thao tác | `level` | `showDates` | `showCost` | `caption` |
|---|---|---|---|---|
| Đăng (FR-T050-3) | `public` | bản nháp | bản nháp | chữ đã gõ; rỗng ⇒ `null` |
| Lưu bài (FR-T050-4) | `public` | bản nháp | bản nháp | chữ đã gõ; rỗng ⇒ `null` |
| Gỡ bài (FR-T050-5) | `link` | đang có | đang có | **không gửi khoá** (giữ) |
| Hoàn tác đăng | mức trước đó | cờ trước đó | cờ trước đó | `caption` trước đó (chuỗi hoặc `null`) |
| Hoàn tác sửa | `public` | cờ trước đó | cờ trước đó | `caption` trước đó |
| Hoàn tác gỡ | `public` | cờ trước đó | cờ trước đó | không gửi khoá |

`caption`: string, tuỳ chọn, backend cắt khoảng trắng hai đầu, rỗng ⇒ `null`, tối đa 300 code point (`TripShareService.java:33, 66-72`). Có khoá mà `null` ⇒ xoá lời kể; vắng ⇒ giữ (`TripShareRequest.java:48-53`).

**`TripShare` — field phiếu này đọc thêm** (đầy đủ ở TASK-049 §5): `level` (Công khai ⇒ đã có bài), `caption` (điền ô kể khi sửa), `showDates`, `showCost`. `publishedAt` đặt lần đầu lên Công khai và **không** về `null` khi gỡ (`TripShareService.java:96`), nên app không dùng `publishedAt` để biết có bài hay không.

Repository, DTO, API không đổi: TASK-049 đã cho `update` nhận `caption` ba trạng thái. Phiếu này chỉ thêm hàm ở controller (`publish`, `savePost`, `unpublish`, hoàn tác).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Bản nháp lời kể và công tắc giữ trong state của màn; đóng màn là bỏ. Domain `TripShare` của TASK-049 đã có `caption`; không thêm model.

## 6. Quy tắc nghiệp vụ & Biên

- **Bài dựng thẳng từ chuyến (R-08.2).** Bảng tin đọc chuyến đang `public` (`CommunityFeedRepository.java:55`), nội dung lấy từ lịch trình hiện tại. App không gửi nội dung lịch trình khi đăng.
- **Có bài = mức Công khai.** Không có mã bài riêng; `sharedTripId` là mã dùng ở bảng tin và bình luận.
- **Đăng hoặc sửa đẩy bài lên đầu.** Đổi lời kể, mức hay công tắc làm đổi `content_updated_at`, bảng tin sắp mới trước (`TripShareService.java:98-109`, `CommunityFeedRepository.java:30`). Ghi y hệt cũ thì không đổi.
- **Gỡ giữ lời kể và link.** Gỡ không gửi `caption` nên lời kể còn; đăng lại thấy câu cũ trong ô. Link giữ nguyên vì token chỉ đổi khi đi từ `private` (`TripShareService.java:90-95`). Bình luận, lượt thích giữ trong dữ liệu nhưng người không có link mất quyền xem (`community-api.md` §2, "Quyền trên chuyến được chia sẻ").
- **Từ Riêng tư lên Công khai** tạo link mới cùng lúc (`TripShareService.java:93-95`).
- **Chỉ chủ chuyến** (`404 TRIP_NOT_FOUND` cho người khác), **chưa có lịch trình thì không đăng được** (`409`), như TASK-049.
- **Một lần ghi một lúc.** Đang lưu thì khoá nút và tấm.
- **Đóng màn trong lúc đang lưu:** kết quả vẫn cập nhật state của tấm; không cập nhật widget đã đóng.
- **Thử lại:** người dùng bấm lại Đăng/Lưu. Không tự gọi lại, trừ một lần sau làm mới token (rule 04).
- **Quyền riêng tư:** công tắc Ngày đi lấy giá trị đang có (lần đầu là tắt); màn không tự bật.
- **Công khai → Riêng tư** vẫn theo TASK-049: không có "Hoàn tác" (TASK-049 §6). Chỉ gỡ bài (Công khai → Chỉ link) và đăng, sửa mới có Hoàn tác.

## 7. Xử lý lỗi

messageVi/messageEn lấy nguyên từ `travel-backend` `common/api/ErrorCode.java` (số dòng theo `origin/main` 0334072, 28/12).

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` (`:30`), `fieldErrors[].field = caption` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Hiện `fieldErrors[].messageVi` dưới ô kể, giữ màn. Lỗi tại `level` ⇒ snackbar lỗi chung |
| `COMMUNITY_TRIP_NOT_SHAREABLE` (`:302`) | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | Đóng màn, tấm chuyển RD-14g, hiện messageVi |
| `TRIP_NOT_FOUND` (`:127`) | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng màn và tấm, snackbar, làm mới RD-11 |
| `COMMON_BAD_REQUEST` (`:27`) | 400 | Yêu cầu không hợp lệ. | Malformed request. | Snackbar lỗi chung, giữ màn |
| `COMMON_RATE_LIMITED` (`:42`) | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Too many requests, please retry later. | Hiện messageVi, giữ màn |
| `ACCOUNT_NOT_REGISTERED` (`:24`) | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | Đường tài khoản chưa đăng ký đã có ở `auth` |
| `AUTH_TOKEN_EXPIRED` (`:18`) · `AUTH_SESSION_REVOKED` (`:21`) | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. · Bạn đã đăng xuất. Vui lòng đăng nhập lại. | Session expired. Please sign in again. · You have signed out. Please sign in again. | `ApiClient` làm mới token một lần; vẫn 401 ⇒ đường phiên hết hạn |
| `COMMON_INTERNAL_ERROR` (`:48`) · `COMMON_SERVICE_UNAVAILABLE` (`:51`) | 500 · 503 | Có lỗi xảy ra, vui lòng thử lại. · Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Something went wrong, please retry. · Service temporarily unavailable. | Snackbar, giữ màn và chữ |
| Mất mạng (`OfflineFailure`, `NetworkFailure`) | — | — | — | Snackbar mất mạng, giữ màn và chữ |

`messageEn` null ⇒ dùng `messageVi` (rule 04). Mọi lỗi về dạng `Failure`.

## 8. NFR liên quan

- **Quyền riêng tư:** không log lời kể, `linkUrl`, token (`00-authority` §D). Mức Công khai làm lịch trình, tên nơi, ngày đi (nếu bật) hiện với mọi người dùng app; dòng phụ "Nên tắt tới khi bạn đi về" nhắc khi chuyến chưa kết thúc (AC-CD-48.4).
- **Accessibility:** vùng chạm ≥ 48dp; ô kể có nhãn cho trình đọc màn hình và đọc được bộ đếm; cỡ chữ 130% không vỡ màn, chữ đè trên ảnh xuống dòng thay vì tràn (rule 04).
- **Coverage:** ≥ 70% cho file mới (`02-tech-stack.md`).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN chủ chuyến chạm "Công khai" trong tấm Chia sẻ của chuyến có lịch trình THE SYSTEM SHALL mở màn "Đăng lên Khám phá" và không gọi máy chủ; WHEN đóng màn mà không bấm "Đăng" THE SYSTEM SHALL giữ mức xem như cũ.
- **AC-02** WHEN chủ chuyến bấm "Đăng" THE SYSTEM SHALL gửi `PUT …/share` với `level = public`, `showDates`, `showCost` theo màn và `caption` là chữ đã gõ (rỗng ⇒ `null`); WHEN máy chủ trả 200 THE SYSTEM SHALL đóng màn, hiện mức Công khai và "Đã đăng lên Khám phá" kèm "Hoàn tác".
- **AC-03** WHEN chuyến chưa kết thúc THE SYSTEM SHALL hiện dòng phụ "Nên tắt tới khi bạn đi về" dưới công tắc Ngày đi trên màn Đăng.
- **AC-04** WHEN mức là Công khai và chủ chuyến chạm "Sửa bài đăng" THE SYSTEM SHALL mở màn "Sửa bài đăng" điền sẵn lời kể và hai công tắc; WHEN bấm "Lưu" thành công THE SYSTEM SHALL hiện "Đã lưu bài đăng" kèm "Hoàn tác".
- **AC-05** WHEN mức là Công khai và chủ chuyến chọn "Chỉ link" THE SYSTEM SHALL gửi `PUT …/share` với `level = link` không có khoá `caption` và hiện "Đã gỡ khỏi Khám phá" kèm "Hoàn tác".
- **AC-06** WHEN đăng hoặc lưu lỗi, kể cả mất mạng, trừ hai mã ở AC-11, THE SYSTEM SHALL giữ màn, chữ đã gõ và công tắc; WHEN lỗi `422` tại `caption` THE SYSTEM SHALL hiện lỗi dưới ô kể.
- **AC-07** WHEN số ký tự trong ô kể đạt 300 THE SYSTEM SHALL không nhận thêm ký tự và hiện bộ đếm "300/300".
- **AC-08** WHEN chủ chuyến chạm "Hoàn tác" sau đăng, sửa hoặc gỡ THE SYSTEM SHALL gửi lại `PUT …/share` với mức, hai cờ và lời kể trước đó theo bảng §5.
- **AC-09** WHEN cờ `SHARE_LEVELS_ENABLED` tắt THE SYSTEM SHALL không mở được màn Đăng hay Sửa bài đăng và không hiện dòng "Sửa bài đăng"; WHEN cờ tắt và mức máy chủ trả là `public` THE SYSTEM SHALL hiện "Công khai" đang chọn và khoá, không hiện nút "Chỉ link".
- **AC-10** WHEN cờ `SHARE_LEVELS_ENABLED` bật và mức khác Công khai và chuyến không bị khoá RD-14g THE SYSTEM SHALL để nút "Công khai" bấm được; WHEN cờ bật và mức là Công khai THE SYSTEM SHALL để nút "Chỉ link" bấm được. (Thay hai vế khoá của TASK-049 AC-04.)
- **AC-11** WHEN đăng hoặc lưu nhận `409 COMMUNITY_TRIP_NOT_SHAREABLE` THE SYSTEM SHALL đóng màn, chuyển tấm sang trạng thái chưa có lịch trình (RD-14g) và hiện "Chọn xong lịch trình rồi mới chia sẻ được."; WHEN nhận `404 TRIP_NOT_FOUND` THE SYSTEM SHALL đóng màn và tấm, hiện "Không tìm thấy chuyến đi." và làm mới danh sách RD-11.

## 10. Test Cases

| # | Lớp | Ca | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-01 | state (unit) | Controller `publish(caption: "  Ăn là chính  ", showDates: false, showCost: true)` từ mức `link` · `publish(caption: "")` | Repository giả nhận `level public`, `caption` "Ăn là chính" (app cắt khoảng trắng hai đầu như backend) · nhận `caption: null` | AC-02 |
| TC-02 | state (unit) | `unpublish()` từ `public` có `caption` "Đi biển" · Hoàn tác | Lần 1 không có khoá `caption`, `level link`; Hoàn tác gửi `level public`, không có khoá `caption` | AC-05, AC-08 |
| TC-03 | state (unit) | `savePost` đổi caption từ "A" sang "B" rồi Hoàn tác · Hoàn tác sau đăng từ `private` (caption trước là null) | Hoàn tác sửa gửi `caption: "A"`; Hoàn tác đăng gửi `level private`, `caption: null` | AC-04, AC-08 |
| TC-04 | widget | Tấm mức `link` → chạm "Công khai" → đóng màn bằng nút đóng | Màn mở; repository giả không nhận lời gọi nào; tấm vẫn Chỉ link | AC-01 |
| TC-05 | widget | Màn Đăng, chuyến `endDate` sau hôm nay (`today` tiêm vào) · chuyến đã qua | Ca đầu thấy "Nên tắt tới khi bạn đi về"; ca sau thấy khoảng ngày | AC-03 |
| TC-06 | widget | **Trạng thái** màn Đăng: rỗng (ô trống) · đang lưu (Completer chưa xong: nút có vòng chờ, không bấm lặp được) · lỗi 5xx · `OfflineFailure` · `422` có `fieldErrors` tại `caption` | Đúng hiển thị từng trạng thái; sau lỗi chữ "Ăn là chính" vẫn trong ô; lỗi 422 hiện dưới ô kể | AC-06 |
| TC-07 | widget | Gõ 301 ký tự (có emoji) vào ô kể | Ô dừng ở 300 code point, bộ đếm "300/300" | AC-07 |
| TC-08 | widget | Đăng thành công từ mức `link` | Màn đóng, tấm Công khai sáng, thấy "Đã đăng lên Khám phá" và dòng "Sửa bài đăng" | AC-02 |
| TC-09 | widget | Mức `public`, `caption` "Đi biển" → "Sửa bài đăng" → đổi thành "Đi núi" → Lưu · sau đó chọn "Chỉ link" | Màn mở với "Đi biển" và tiêu đề "Sửa bài đăng", nút "Lưu"; thấy "Đã lưu bài đăng"; chọn Chỉ link thấy "Đã gỡ khỏi Khám phá" | AC-04, AC-05 |
| TC-10 | widget | Đăng nhận `409 COMMUNITY_TRIP_NOT_SHAREABLE` | Màn đóng, tấm khoá "Chỉ link", "Công khai", thấy "Chọn xong lịch trình rồi mới chia sẻ được." | AC-11 |
| TC-11 | staging | `test/staging/community_share_post_staging_test.dart`, theo tiền lệ `community_profile_staging_test.dart`: cần cả `API_BASE_URL` và `STAGING_ID_TOKEN`. Lấy chuyến bằng `RemoteTripManageRepository.fetchTrips()` (`GET /trip/trips`), chọn chuyến đầu tiên có `canDelete` và `scheduleStatus == saved`; không có thì `markTestSkipped` kèm lý do. Với chuyến đó: PUT `public` + caption ngẫu nhiên → GET → PUT `link` không caption → GET → PUT `private` (dọn trong `addTearDown` để chuyến không kẹt ở Công khai khi một bước giữa đỏ) | `caption` khớp sau đăng; sau gỡ `level link`, `caption` còn, `publishedAt` khác null; dọn về `private`. Thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN` thì bỏ qua nhóm (`05-commands.md`) | AC-02, AC-05 |
| TC-12 | widget | `shareLevelsEnabledProvider` = `false`: tấm mức `link` · tấm mức `public` có `caption` "Đi biển" | Ca một: không có nút "Công khai", không có dòng "Sửa bài đăng". Ca hai: "Công khai" đang chọn và khoá, chạm không mở màn; không có "Chỉ link", không có "Sửa bài đăng". Repository giả không nhận PUT nào | AC-09 |
| TC-13 | widget | Sửa TC-09 của TASK-049 trong `share_trip_sheet_test.dart`, cờ `true`: mức `link`, chuyến `saved` · mức `public` | Ca một: "Công khai" bấm được, chạm mở màn "Đăng lên Khám phá" (thay assert "Công khai khoá"). Ca hai: "Chỉ link" bấm được (thay assert "Chỉ link khoá"). Các assert khác của TC-09 giữ nguyên | AC-10 |
| TC-14 | widget | Mở tấm từ RD-11, đăng nhận `404 TRIP_NOT_FOUND` | Màn và tấm đều đóng, thấy "Không tìm thấy chuyến đi."; danh sách chuyến được đọc lại một lần | AC-11 |

Các test widget TC-04 → TC-10 và TC-14 override `shareLevelsEnabledProvider` = `true` (`flutter test` không truyền define nên cờ mặc định tắt). TC-12, TC-14 đặt trong `share_trip_sheet_public_test.dart`. TC-13 là sửa test của TASK-049 theo AC-10 (đổi spec cùng chuỗi, §1), không phải sửa expected cho xanh.

Map TEST_PLAN: **SP-28** (đã thêm vào `TEST_PLAN.md` cùng commit spec): tấm Chia sẻ (staging) → Công khai → đóng màn (mức giữ) → Công khai → kể một câu → Đăng → Sửa bài đăng → Lưu → Chỉ link (gỡ).

## 11. Giả định & Câu hỏi mở

- **✅ Q1 · Điều kiện bật mức Công khai (`community-api.md` §1.3) — Sang chốt 22/12: code đủ, ẩn bằng cờ.** Contract chỉ cho App mở mức `public` khi đã có contract quản trị báo cáo (AD-02, AD-03); chưa đủ thì App ẩn lựa chọn. Chưa có. Quyết định: phiếu code đủ đăng, sửa, gỡ; mọi lối vào nằm sau cờ `SHARE_LEVELS_ENABLED` của TASK-049 (`shareLevelsEnabledProvider`, tắt ở prod, bật ở dev/staging qua `config/staging.json`). Cờ tắt mà chuyến đang Công khai: hiện mức khoá, chỉ về Riêng tư (TASK-049 FR-T049-2). Bật cờ ở prod là việc của lượt phát hành khi đủ điều kiện §1.3.
- **✅ Q2 · Lối vào Sửa bài đăng — Sang chốt 22/12 (lượt 4): thêm dòng "Sửa bài đăng" trong tấm Chia sẻ, ở chỗ dòng "Xem bài đăng", tới khi có RD-60.** Page spec đặt "Sửa bài đăng" ở menu bài của mình trong Khám phá (RD-60), RD-60 chưa có. Không cần commit `design(rd-14)` trước: treo **rule 08 luật cứng UI #1** cho riêng dòng này (`00-authority`, chủ dự án chốt tại chỗ). Câu chốt: "Chốt tại chỗ (Đề xuất)", ghi ở ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` "Quyết định lượt 4". **Sang chốt lại 28/12 ("theo đề xuất")**: RD-60 đã vào `main` nhưng bài của mình chưa có nút ba chấm (`lib/core/shared/community/presentation/post_card.dart`), nên giữ dòng "Sửa bài đăng" trong tấm; tiếp tục treo rule 08 luật cứng UI #1 cho riêng dòng này. Phiếu sau (chưa cấp số) làm menu trên bài của mình và dòng "Xem bài đăng" theo page spec. Phiếu đó cần cách tra `tripId` từ bài, vì `SharedTrip` (`community-api.md` §3.4) chỉ có `sharedTripId`; `GET /community/me/shares` trả cả hai mã.
- **✅ A1 · `docs/rd-spec/api-contracts/share.md` đã khớp backend.** Bản v0.2-draft (22/12) bỏ `share/post` riêng: đăng, sửa là `PUT …/share` `level = public` + `caption` ≤ 300 (§2.3), gỡ là `level = link` (§2.4), như phiếu này. Các điểm lệch của v0.1-draft không còn.
- **🟡 A2 · Bài bị quản trị ẩn.** `share.md` §2.3 ghi `SharePost.status = hidden` là `[chưa có trên staging]`; backend chưa có. App không hiện trạng thái này. Khi contract quản trị có field thì làm phiếu sau.
- **🟡 A3 · Chữ đè trên ảnh.** Page spec: "{n} ngày · {m} điểm dừng · {p} người", thêm khoảng ngày và chi phí. `TripSummary` có `calendarDays`, `startDate`, `endDate`; không có số điểm dừng, số người đi (chỉ `memberCount` là số thành viên), số tiền. Đọc thêm lịch trình là endpoint mới, ngoài phiếu. Phiếu hiện tên chuyến, "{n} ngày", khoảng ngày khi bật; bỏ phần thiếu, không hiện 0 (rule 04, page spec "Khi thiếu").
- **✅ A4 · Nhắc ngày đi — Sang chốt 28/12: giữ câu "Nên tắt tới khi bạn đi về".** AC-CD-48.4 yêu cầu nhắc khi chuyến chưa kết thúc mà đang bật Ngày đi; page spec và prototype `man-14.js` dùng dòng phụ này làm lời nhắc. Dòng phụ hiện cả khi công tắc tắt. Không viết thêm câu cảnh báo (rule 08); muốn mạnh hơn thì sửa page spec trước.
- **🟡 A5 · Số phiếu.** Sang chốt 22/12: chuỗi RD-14 mang mã TASK-049, TASK-050.
- **🟡 A6 · Thay hai vế khoá của TASK-049.** AC-10 của phiếu này thay vế "khoá Công khai khi khác Công khai" và "khoá Chỉ link khi Công khai" của TASK-049 AC-04 (khi cờ bật); TC-13 sửa hai assert tương ứng trong TC-09 của TASK-049. TASK-049 AC-04, TC-09 và §11 A13 đã ghi trước điều này, cùng PR spec, nên đây là đổi spec theo chuỗi đã duyệt, không đụng hard rule #3.
- **EB · Không thiếu field cho phạm vi §1.** `caption`, `level`, `showDates`, `showCost` đủ cho đăng, sửa, gỡ. Ảnh thuộc v0.2 (`community-api.md` §1.2). Không mở ESCALATION.

## 12. Files to Create/Modify

- lib/features/share/presentation/publish_post_screen.dart — tạo mới
- lib/features/share/presentation/share_trip_sheet.dart — sửa
- lib/features/share/state/trip_share_controller.dart — sửa
- lib/core/l10n/strings.dart — sửa
- test/features/share/state/trip_share_controller_publish_test.dart — tạo mới
- test/features/share/presentation/publish_post_screen_test.dart — tạo mới
- test/features/share/presentation/share_trip_sheet_public_test.dart — tạo mới
- test/features/share/presentation/share_trip_sheet_test.dart — sửa
- test/staging/community_share_post_staging_test.dart — tạo mới

Tổng 9 file. `share_trip_sheet_test.dart` là test của TASK-049, sửa theo AC-10 (§1, TC-13). Không thêm package, không sửa `data_overrides.dart` (provider đã có từ TASK-049).

**Kết quả `task-collision.sh "Must còn lại" TASK-050`** (28/12/2026, `TASKS_DIR` là thư mục phiếu trên travel-spec `origin/main` 5565d31 cộng bản sửa này):

```
# File TASK-050 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-021 TASK-022 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- task-collision.sh → TASK-012 TASK-014 TASK-016 TASK-027 TASK-049 TASK-050
- test/features/share/presentation/share_trip_sheet_test.dart → TASK-049 TASK-050
- lib/features/share/state/trip_share_controller.dart → TASK-049 TASK-050
- lib/features/share/presentation/share_trip_sheet.dart → TASK-049 TASK-050
```

Ngoài nhóm (Hoàn thiện), so §12 từng phiếu cùng ngày: chỉ trùng `lib/core/l10n/strings.dart`, danh sách ở mục Parallel đầu phiếu.
