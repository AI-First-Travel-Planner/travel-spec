# TASK-188: Bài check-in thật ở Khám phá và màn bài RD-09, lưu bài check-in

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 2 màn, 3 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (1/7)
**Dependencies**: TASK-109 (blocks, đã vào `main`) — bảng tin, thích, lưu · TASK-110 (blocks, đã vào `main`) — bình luận ở RD-09 · `community-api.md` v0.3 §2.7, §2.10, §2.12, §3.14, §3.15 (contract, đã ký; `registry.md` ghi `impl`, staging có đủ route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-188` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 162, 164, 184, 185, 191; `lib/core/shared/community/data/feed_api.dart`, `lib/core/shared/community/data/remote_feed_repository.dart`, `test/core/shared/community/remote_feed_repository_test.dart`, `test/staging/community_feed_staging_test.dart` với TASK-162, 164; `lib/core/shared/community/data/mock_community_repository.dart`, `lib/core/shared/community/domain/community_repository.dart` với TASK-162, 164, 189, 195; `lib/core/shared/community/state/community_interactions.dart` với TASK-094; `lib/core/shared/community/presentation/post_card.dart`, `lib/features/post/presentation/post_screen.dart`, `test/core/shared/community/post_card_test.dart`, `test/features/post/post_screen_test.dart` với TASK-193; `test/staging/community_checkin_staging_test.dart` với TASK-191, 192, 193; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 189, 190, 192, 193, 194, 195; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 190, 191, 192, 193, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 189, 190, 191, 192, 193, 194, 195. Làm trước TASK-189, 191, 192, 193. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1, A2 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Tách chuỗi bảy phiếu Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Khám phá đang bỏ qua mọi bài check-in vì lúc làm TASK-109 máy chủ chưa có. Xong phiếu này, bài check-in của người khác hiện trên bảng tin, mở ra đọc được trọn bài và lưu lại được.

**Trong phạm vi:**
- Bảng tin RD-60 (Dành cho bạn, Bạn bè, theo thành phố) hiện bài check-in xen với chuyến được chia sẻ, đúng thứ tự máy chủ.
- RD-09 đọc bài check-in thật, thêm: đã xác thực vị trí hay chưa, ngày đi, chi phí, ai xem được (bài của mình).
- Lời kể hiện đúng chữ đậm, chữ nghiêng, danh sách, xuống dòng ở RD-60 và RD-09.
- Lưu, bỏ lưu bài check-in.

**Ngoài phạm vi:**
- Danh sách check-in ở RD-08, RD-36: TASK-189.
- Đăng, sửa, xoá: TASK-190 đến 193. Bài check-in của mình vẫn chưa có nút tuỳ chọn.
- Tab Bài viết ở màn Đã lưu (`GET me/saved?kind=check_in`): chưa có phiếu.
- "Thêm vào chuyến đi", "Gửi cho bạn bè" trong RD-09: giữ như hiện nay, bấm thì báo "Tính năng này sẽ có ở bản sau." vì chưa có route.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-61: AC-KP-61.2 · FR-KP-62: AC-KP-62.3 (phần hiện), 62.4 (phần hiện), 62.6 (phần hiện) · FR-KP-63 · FR-KP-59 |
| FEATURE-LIST | F-61, F-62, F-63, F-59 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09 (check-in); đọc bài ở Khám phá |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 (đổi repository bằng override) · ADR-AP-01 (`explore`, `post`) |
| Design | `afp-design/app/pages/rd-60-kham-pha.md` (thẻ bài) · `rd-09-bai-dang-va-binh-luan.md` (bài đầy đủ RD-09d, sửa cùng PR spec) · export `rd-09-bai-dang-va-binh-luan@states.png`, `rd-60-kham-pha@states.png` |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.3 (signed) §2.7, §2.10, §2.12, §3.2, §3.8, §3.14, §3.15, §4 · `media-api.md` v0.1.2 §3.1 (`MediaRef`) |
| Backend thật | `travel-backend` `origin/main`: `CheckInController`, `CheckInQueryService`, `SavedCheckInService` |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | **TASK-188 đọc bài ở RD-60, RD-09, lưu bài** · TASK-189 thẻ Check-in ở RD-08, RD-36 · TASK-190 chụp, chọn, tải ảnh · TASK-191 chọn nơi · TASK-192 viết và đăng · TASK-193 sửa, xoá, đổi người xem · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T188-1 — Đọc bài check-in ở bảng tin.** Mục `kind = check_in` của `GET …/feed` thành bài check-in, đứng đúng chỗ máy chủ xếp. Áp cho mọi chỗ dùng bảng tin: hai tab và bảng tin theo thành phố. Dải "Lịch trình đi …" ở RD-63 vẫn chỉ lấy chuyến.
- **FR-T188-2 — Mở một bài.** RD-09 đọc `GET …/posts/{postId}` thay cho `GET …/shared-trips/{id}`. Bài không còn hoặc không được xem thì hiện câu của máy chủ và nút quay lại như hiện nay. Màn nhận được một câu báo từ nơi mở và hiện thành snackbar ngay khi vào; TASK-192 dùng để báo "Đã đăng check-in".
- **FR-T188-3 — Lời kể có định dạng.** `**đậm**`, `*nghiêng*`, dòng bắt đầu bằng `- ` và xuống dòng hiện đúng kiểu ở thẻ bài RD-60 và ở RD-09. Lời giới thiệu của chuyến được chia sẻ vẫn là chữ thường, không đọc dấu sao.
- **FR-T188-4 — Thông tin thêm ở RD-09.** Dưới hàng nút Thích, trên lời kể, ngoài phần thẻ có đường cắt; theo thứ tự, thiếu thì bỏ dòng:
  - "Đã xác thực vị trí" hoặc "Chưa xác thực vị trí" kèm icon, dùng hai câu đã có của thẻ bài;
  - "Đi ngày {d} thg {m}" khi ngày đi khác ngày đăng (giờ Việt Nam);
  - "Đã chi {số tiền}" khi có chi phí;
  - bài của mình: "Công khai", "Bạn bè" hoặc "Chỉ mình tôi".
- **FR-T188-5 — Lưu bài check-in.** Nút Lưu ở thẻ bài và ở RD-09 gọi `PUT`, `DELETE …/me/saved/check-ins/{postId}` với bài check-in; chuyến được chia sẻ vẫn gọi route cũ. Trạng thái dùng chung giữa hai màn như hiện nay.

## 4. Giao diện & Trạng thái

Theo `rd-60-kham-pha.md`, `rd-09-bai-dang-va-binh-luan.md` và hai export ở §2. Thẻ bài, thẻ nơi, bốn mặt chấm và bình luận đã dựng (TASK-090, 091, 109, 110); phiếu này đưa dữ liệu thật vào và thêm khối FR-T188-4 theo token ở MASTER.

| Trạng thái | RD-60 | RD-09 |
|---|---|---|
| Đang tải | Khung chờ như hiện nay | `StateView.loading` như hiện nay |
| Rỗng | "Hết bài để xem", "Bạn bè chưa có bài nào" như hiện nay | Bài không còn: câu của máy chủ, nút "Quay lại" |
| Lỗi | `StateView` có Thử lại | `StateView` có Thử lại |
| Mất mạng | `StateView` mất mạng, Thử lại | `StateView` mất mạng, Thử lại |
| Có bài, thiếu dữ liệu | Không có địa chỉ, lời kể: ẩn dòng đó | "Địa chỉ: chưa xác định"; mặt không chấm, chi phí, lời kể: ẩn |

Nơi trong bài check-in không có điểm sao và khoảng cách (contract §3.14), nên hai phần này ẩn ở cả hai màn, không hiện 0.

Trợ năng: khối FR-T188-4 đọc liền trước lời kể; lời kể đọc chữ thuần, không đọc dấu `*`, `-`. Cỡ chữ 130% không tràn.

## 5. Giao diện tích hợp & Dữ liệu

Trích `community-api.md` v0.3. Mọi route: Bearer, bọc `{ success, data }`; danh sách kèm `pagination`.

**`GET /api/app/v1/community/feed`** — query như hiện nay (`tab`, `destinationId`, `limit`, `offset`). `data`: `FeedItem[]`.

**`GET /api/app/v1/community/posts/{postId}`** · Response `200`: `FeedItem`.

**`FeedItem`** (§3.8): `kind` (`shared_trip` · `check_in`), `sharedTrip` (`SharedTripSummary`, null), `checkIn` (`CheckIn`, null); đúng một field khác `null`.

**`CheckIn`** (§3.14):

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Mã bài |
| `author` | `ProfileSummary` | — | `ProfileSummaryDto` có sẵn |
| `isMine` | boolean | — | |
| `place` | `{ placeId, name, type, address, destinationId, destinationName }` | `address` có thể `null` | Thẻ nơi; `type`, `destinationName` giữ trong model cho TASK-189, 193 |
| `photos` | `MediaRef[]` | — | `url` cho ảnh lớn, `mediaId` giữ cho TASK-193 |
| `story` | string | ✔ | Lời kể |
| `ratings` | `{ food, price, space, service }` | ✔, từng mặt cũng có thể `null` | Bốn mặt |
| `costVnd` | integer | ✔ | "Đã chi …" |
| `visibility` | `public` · `followers` · `private` | — | Bài của mình |
| `isVerified` | boolean | — | |
| `visitedOn` | `YYYY-MM-DD` | — | |
| `likeCount`, `commentCount` | integer | — | |
| `isLiked`, `isSaved` | boolean | — | |
| `version` | integer | — | Giữ cho TASK-193 |
| `createdAt` | ISO UTC | — | Lúc đăng |

`saveCount`, `updatedAt` không dùng.

**`PUT` · `DELETE /api/app/v1/community/me/saved/check-ins/{postId}`** — không body, không `Idempotency-Key`. PUT trả `SavedItem` (app không đọc, `200` là đã lưu); DELETE trả `{ "isSaved": false }`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. `CheckinPost` ở `community_models.dart` thêm field, không có dữ liệu cũ phải chuyển.

## 6. Quy tắc nghiệp vụ & Biên

1. Mục có `kind` lạ, hoặc bài check-in sai hình dạng, thì bỏ riêng mục đó; bài khác vẫn hiện, tổng số vẫn theo `pagination` (giữ TC-T109-3). Chuyến sai hình dạng vẫn là lỗi máy chủ như hiện nay.
2. `visibility` có giá trị lạ: coi là "Chỉ mình tôi", chọn phía kín hơn. Chỉ hiện ở bài của mình.
3. Nơi loại lạ tính là loại khác, như `toStopType`.
4. Dấu định dạng không đủ cặp (`**abc`) thì hiện nguyên chữ. Không đọc thẻ HTML, link hay tiêu đề: máy chủ đã bỏ, còn sót thì hiện như chữ.
5. Ngày đi so với ngày đăng theo giờ Việt Nam: đổi `createdAt` sang UTC + 7 giờ rồi so ngày. Bài đăng 23:30 ngày 29/12 giờ Việt Nam có `visitedOn = 2026-12-29` thì không có dòng "Đi ngày".
6. Tiền theo rule 04: `60.000 đ`. `costVnd = null` thì không có dòng, không hiện 0.
7. Lưu bài check-in của mình: máy chủ trả `422 COMMUNITY_SAVE_OWN_POST`; nút trở về như cũ và báo câu của máy chủ, như chuyến của mình hiện nay.
8. Ẩn, báo cáo, thích, bình luận dùng chung route theo mã bài nên không đổi.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Bài không có, đã xoá, không được xem | `COMMUNITY_POST_NOT_FOUND` (404) | "Không tìm thấy bài đăng." · "Post not found." | RD-09: câu này và "Quay lại". Lưu: snackbar, nút trở về như cũ |
| Lưu bài của mình | `COMMUNITY_SAVE_OWN_POST` (422) | "Đây là bài của bạn." · "This is your own post." | Snackbar, nút trở về như cũ |
| Phiên hết, chưa đăng ký | `AUTH_*` (401) · `ACCOUNT_NOT_REGISTERED` (403) | theo máy chủ | Xử lý chung của `ApiClient` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Theo §4; lưu thì snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: app không tự ghi log lời kể, tên người đăng, URL ảnh đã ký. Nhật ký gỡ lỗi của bản dev, staging đã che URL ký, toạ độ, địa chỉ; `story`, `costVnd`, `distanceMeters` che ở TASK-190. Bản prod không có nhật ký này.
- NFR-10: đủ bốn trạng thái ở §4.
- NFR-11: vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ, có nhãn cho trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T188-1** — WHEN bảng tin có bài check-in và chuyến được chia sẻ, THE SYSTEM SHALL hiện cả hai loại theo đúng thứ tự máy chủ trả (AC-KP-61.2).
- **AC-T188-2** — IF một bài check-in trong trang sai hình dạng, THEN THE SYSTEM SHALL bỏ riêng bài đó và vẫn hiện các bài còn lại.
- **AC-T188-3** — WHEN mở một bài check-in, THE SYSTEM SHALL hiện ảnh, nơi, các mặt đã chấm (AC-KP-62.4), lời kể và cho biết vị trí đã xác thực hay chưa (AC-KP-62.3).
- **AC-T188-4** — WHEN lời kể có chữ đậm, chữ nghiêng hoặc danh sách, THE SYSTEM SHALL hiện đúng kiểu đó, không hiện dấu `*` hay `-` (AC-KP-62.6).
- **AC-T188-5** — IF bài không có chi phí hoặc lời kể, THEN THE SYSTEM SHALL bỏ dòng đó, không hiện 0 hay chữ trống.
- **AC-T188-6** — WHEN lưu hoặc bỏ lưu bài check-in, THE SYSTEM SHALL gửi tới route của bài check-in và đổi nút ở cả RD-60 lẫn RD-09.
- **AC-T188-7** — IF bài đã bị xoá hoặc không còn được xem, THEN THE SYSTEM SHALL báo "Không tìm thấy bài đăng." và cho quay lại.
- **AC-T188-8** — WHEN màn mở bài truyền kèm một câu báo, THE SYSTEM SHALL hiện câu đó trên RD-09 đúng một lần.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T188-1 | data | Trang gồm chuyến `t2`, check-in `c1` đủ field, chuyến `t1`; tổng 5 | Thứ tự `t2, c1, t1`; `c1` là `CheckinPost`; tổng 5 |
| TC-T188-2 | data | `checkIn: {"id": "c1"}` thiếu field; `kind: "tour"`; chuyến `t1` | Chỉ còn `t1`, không lỗi |
| TC-T188-3 | data | Check-in có `ratings.food = 5`, `price = null`, `costVnd = 60000`, `visibility = followers`, `visitedOn = 2026-12-28`, hai ảnh | Model có đủ: đồ ăn 5, giá cả `null`, 60000, Bạn bè, 28/12/2026, hai ảnh kèm `mediaId` |
| TC-T188-4 | data | `visibility = "friends_only"` | "Chỉ mình tôi" |
| TC-T188-5 | data | `fetchTripsTo` với trang có một check-in và một chuyến | Chỉ có chuyến |
| TC-T188-6 | data | Mở bài `c1` | `GET community/posts/c1`; trả bài check-in |
| TC-T188-7 | data | Mở bài trả `404 COMMUNITY_POST_NOT_FOUND` | Giữ mã và câu "Không tìm thấy bài đăng." |
| TC-T188-8 | data | Lưu rồi bỏ lưu check-in `c1` | `PUT`, `DELETE community/me/saved/check-ins/c1`, không có `Idempotency-Key`; kết quả `true`, `false` |
| TC-T188-9 | state | `toggleSave` với bài check-in; ca khác với chuyến | Gọi đúng việc lưu của từng loại |
| TC-T188-10 | unit | "Mì **rất đậm vị**, *đi sớm*" | Ba kiểu chữ: thường, đậm, nghiêng; chữ thuần "Mì rất đậm vị, đi sớm" |
| TC-T188-11 | unit | "- Đi sớm\n- Mang nước" | Hai dòng danh sách, không có dấu `-` ở đầu |
| TC-T188-12 | unit | "Giá **50k", "2 * 3 = 6" | Hiện nguyên văn |
| TC-T188-13 | widget | Thẻ bài check-in ở RD-60 có lời kể "Mì **ngon**" | Thấy "Mì ngon", không thấy `**` |
| TC-T188-14 | widget | Chuyến có lời giới thiệu "Đi *3 ngày*" | Thấy đúng "Đi *3 ngày*" |
| TC-T188-15 | widget | RD-09: `isVerified` là `true`; ca khác `false` | "Đã xác thực vị trí"; "Chưa xác thực vị trí" |
| TC-T188-16 | widget | RD-09: đăng 30/12, `visitedOn` 28/12, chi 60000 | "Đi ngày 28 thg 12", "Đã chi 60.000 đ" |
| TC-T188-17 | widget | RD-09: `visitedOn` trùng ngày đăng theo giờ Việt Nam, không chi phí | Không có "Đi ngày", "Đã chi" |
| TC-T188-18 | widget | RD-09 bài của mình mức `private`; ca khác bài của người khác | "Chỉ mình tôi"; ca sau không có dòng người xem |
| TC-T188-19 | widget | RD-09 đang tải; lỗi máy chủ; mất mạng; `404` | Khung chờ; Thử lại; câu mất mạng có Thử lại; "Không tìm thấy bài đăng." và "Quay lại" |
| TC-T188-20 | widget | RD-09 cỡ chữ 130%, đủ mọi dòng của FR-T188-4 | `tester.takeException()` là `null` |
| TC-T188-22 | widget | Lưu bài check-in ở RD-09 rồi quay về RD-60 | Nút Lưu của thẻ bài đó đang bật; đúng một lời gọi `PUT` |
| TC-T188-23 | widget | Mở RD-09 kèm câu báo; ca khác không kèm | Snackbar hiện trên RD-09 đúng một lần; không có snackbar |
| TC-T188-21 | staging | Tài khoản thử đọc bảng tin; mở bài check-in đầu tiên nếu có, lưu rồi bỏ lưu | Đọc không lỗi; `isSaved` đổi `true` rồi `false`. Bảng tin chưa có check-in thì ghi rõ là chưa kiểm phần sau |

SP: SP-55 (thêm vào `TEST_PLAN.md` cùng PR spec).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:** tách chuỗi bảy phiếu.

**Sang duyệt 31/12/2026:**
- **A1 — Đổi kỳ vọng của test cũ** ở `test/core/shared/community/remote_feed_repository_test.dart`, nhóm "mở một bài" (hard rule #3). Lý do: RD-09 đổi route đọc bài.

| Test cũ | Đang kiểm | Đổi thành |
|---|---|---|
| "FR-T109-2: dựng bài từ chuyến chia sẻ" | `GET shared-trips/t1`, dữ liệu là chuyến | `GET posts/t1`, dữ liệu là `FeedItem` có `sharedTrip`; các giá trị khác giữ nguyên |
| "chuyến không còn: giữ mã và câu của máy chủ" | `COMMUNITY_SHARED_TRIP_NOT_FOUND` | `COMMUNITY_POST_NOT_FOUND`, "Không tìm thấy bài đăng." |

- **A2 — Khối FR-T188-4** chưa có trong export RD-09. Trang design đã thêm bằng chữ cùng PR spec, chưa vẽ lại ảnh. "Đã chi …" lấy theo bản chạy thử `man-50.js`.

**Giả định:**
- **A3** — Từ phiếu này bản prod cũng hiện bài check-in của người khác, vì bảng tin đã mở ở cả ba bản (TASK-109). Khi chưa ai đăng công khai ở prod thì không có gì để hiện.
- **A4** — Hai nút "Thêm vào chuyến đi", "Gửi cho bạn bè" báo "sẽ có ở bản sau" với bài thật; ẩn hay làm trước khi nộp Play xét cùng B-32.
- **A5** — Dải "Lịch trình đi …" ở RD-63 đọc 10 mục đầu của bảng tin rồi chỉ lấy chuyến, nên thành phố có nhiều check-in thì dải có thể ngắn hơn. Contract không có tham số lọc theo loại; đọc thêm hay nhờ Backend thêm bộ lọc thì xét khi có dữ liệu thật.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/core/shared/community/data/feed_api.dart` — sửa
- `lib/core/shared/community/data/remote_feed_repository.dart` — sửa
- `lib/core/shared/community/data/community_mapper.dart` — sửa
- `lib/core/shared/community/data/dto/community_dto.dart` — sửa
- `lib/core/shared/community/data/dto/community_dto.freezed.dart` — sửa (sinh)
- `lib/core/shared/community/data/dto/community_dto.g.dart` — sửa (sinh)
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (việc lưu check-in của giao diện)
- `lib/core/shared/community/domain/community_models.dart` — sửa
- `lib/core/shared/community/domain/community_repository.dart` — sửa (thêm `setCheckinSaved`)
- `lib/core/shared/community/state/community_interactions.dart` — sửa
- `lib/core/shared/community/presentation/story_text.dart` — tạo mới
- `lib/core/shared/community/presentation/post_card.dart` — sửa
- `lib/features/post/presentation/post_screen.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa (bỏ tham số `trips` không còn dùng của kho bảng tin)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/core/shared/community/remote_feed_repository_test.dart` — sửa (§11 A1, thêm ca)
- `test/core/shared/community/post_card_test.dart` — sửa (thêm ca, gồm ca của `story_text.dart` và ca lưu theo loại bài)
- `test/features/post/post_screen_test.dart` — sửa (thêm ca)
- `test/staging/community_checkin_staging_test.dart` — tạo mới
- `test/staging/community_feed_staging_test.dart` — sửa (hàm dựng kho bảng tin)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
