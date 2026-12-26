# TASK-109: Nối cộng đồng — RD-60 bảng tin, thích, lưu chuyến

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (2/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép
**Dependencies**: TASK-108 (blocks) — DTO, mapper, `SharedTripApi.getSharedTrip`, cổng đã tách · `community-api.md` v0.1.3 (contract, signed, đã có trên staging)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-109` (26/12): trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086) · `test/trip_create_widget_test.dart` (083, 084, 090, 100): chỉ trùng phiếu đã merge, không chặn. Chạy cùng lúc với 110–113 được trên worktree riêng; ai merge sau thì rebase, giữ cả hai dòng
**Trạng thái**: Quy trình cỡ M (rule 11): 1 màn, 3 route mới (dùng lại `getSharedTrip` của TASK-108), 6 file, không chạm contract. Sang chốt 26/12/2026 (journal `2026-12-26-task-108-noi-cong-dong.md`).

## 1. Mục đích & Phạm vi

Tab "Dành cho bạn" và "Bạn bè" ở Khám phá (RD-60) hiện chuyến chia sẻ thật từ staging thay cho bài mẫu. Thích và lưu chuyến ghi lên máy chủ. Mở một bài (RD-09) đọc bài thật.

**Ngoài phạm vi:**
- Bình luận (TASK-110); ẩn bài, ẩn người, báo cáo (TASK-112).
- Phần staging chưa có: tab nơi đang ở (`nearby`), bài check-in, dịch, thêm nơi vào chuyến, gửi bài cho bạn. Các phần này hiện theo bảng "App hiện khi thiếu" của `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`.
- Danh sách Đã lưu ở Trang cá nhân (`GET /me/saved`): phiếu riêng.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59 (lưu chuyến), 61, 63 (thích): AC-KP-59.2, 59.3, 61.2 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-12.1 |
| Design | `specs/afp-design/app/pages/rd-60-kham-pha.md`; export `rd-60-kham-pha.png`, `rd-60-kham-pha@states.png`; `rd-09-bai-dang-va-binh-luan.md` (mở bài, FR-T109-2). Không đổi giao diện |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §2, §2.6, §2.7, §2.8 (thích), §2.10, §3.8, §4. OpenAPI staging đọc 26/12 |
| Consumer | Người dùng cuối (EU) |
| Chain | 108 nền · **109 RD-60** (phiếu này) · 110 RD-09 bình luận · 111 RD-08 · 112 ẩn, chặn, báo cáo · 113 RD-10 |

## 3. Yêu cầu chức năng

- **FR-T109-1 — Bảng tin.** `RemoteFeedRepository.fetchFeed(tab, limit, offset)` gọi `GET /community/feed`:
  - `forYou` gửi `tab=for_you`, `following` gửi `tab=following`.
  - Chỉ lấy mục có `kind = shared_trip` và có `sharedTrip`; mục khác bỏ qua.
  - `total` lấy từ `pagination.total`.
  - `nearby` trả `UnsupportedFailure` ngay, không gọi mạng.
- **FR-T109-2 — Mở một bài.** `fetchPost(postId)` dùng `SharedTripApi.getSharedTrip` (TASK-108) và trả `SharedTripPost` dựng từ phần tóm tắt.
- **FR-T109-3 — Thích.** `setLiked(postId, true)` gọi `PUT /community/posts/{postId}/like`, còn `false` gọi `DELETE`. Trả `isLiked`, `likeCount` của máy chủ.
- **FR-T109-4 — Lưu chuyến.**
  - `setSaved(postId, true)` gọi `PUT /community/me/saved/shared-trips/{postId}`; `200` thì trả `Ok(true)`, không dựa vào `sharedTrip` (có thể `null`, contract §3.9).
  - `false` gọi `DELETE`, trả `data.isSaved`.
- **FR-T109-5 — Phần staging chưa có.** `translate`, `fetchTripsForPlace`, `addPlaceToTrip`, `removePlaceFromTrip`, `fetchSendTargets`, `sendPost` trả `UnsupportedFailure` ngay, không gọi mạng.
- **FR-T109-6 — Gắn vào app.** Trong `_communityOverrides` của `data_overrides.dart` (cả `devOverridesWith` và `remoteOverridesWith` cùng dùng danh sách này), đổi dòng `feedRepositoryProvider` sang `RemoteFeedRepository`. Override phải `ref.watch(communitySessionProvider)` (TASK-108 §6.5). Bốn cổng còn lại vẫn trỏ vào dữ liệu mẫu cho tới phiếu của chúng.
  - `test/trip_create_widget_test.dart` mở `ExploreScreen` dưới `remoteOverrides` (ca "thanh dưới mở Khám phá…"). Scope con trong `_host` của file đó override `feedRepositoryProvider` bằng `MockCommunityRepository(latency: Duration.zero)` **và** `feedControllerProvider.overrideWith2(FeedController.new)` (riverpod 3.5.0: `overrideWith` của family không nhận đối số và đã deprecated, `family.dart:182–197`), theo mẫu `tripSubmitControllerProvider` ở dòng 87–90: `feedControllerProvider` không khai `dependencies` nên chỉ override cổng thì vẫn đọc `RemoteFeedRepository` ở scope gốc. Chỉ đổi phần dựng, không đổi giá trị kỳ vọng.

## 4. Giao diện & Trạng thái

Không đổi bố cục. RD-60 dùng lại trạng thái của TASK-090:

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương dạng thẻ bài |
| Rỗng | Câu theo từng tab ở page spec ("Bạn bè chưa có bài nào"…) |
| Lỗi, mất mạng | `StateView` có Thử lại |
| Tải trang tiếp lỗi | Dòng Thử lại ở cuối, giữ bài đã có |
| Tab Đà Nẵng (`nearby`) | Câu "Tính năng này sẽ có ở bản sau.", không có Thử lại (cách hiện có ở `explore_screen.dart`) |

Bài từ staging không có ảnh: thẻ hiện ảnh thay thế như dữ liệu mẫu không ảnh. Không có `sourceLanguage` nên nút Dịch tự ẩn.

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer cho mọi route. `PUT`, `DELETE` tự idempotent nên không gửi `Idempotency-Key` (cùng cách với `blocked_people_api.dart`).

| Method · Path | Request | Response `200` `{ success, data, pagination? }` |
|---|---|---|
| `GET /api/app/v1/community/feed` | Query: `tab` string, bắt buộc, `for_you` \| `following` · `limit` int, tuỳ chọn, 1–50, mặc định 20 · `offset` int, tuỳ chọn, ≥ 0. Không gửi `destinationId` | `data: FeedItem[]` với `FeedItem = { kind: string, sharedTrip: SharedTripSummary }` (đọc bằng DTO của TASK-108) · `pagination: { limit, offset, total: int }` |
| `PUT` · `DELETE /api/app/v1/community/posts/{postId}/like` | Không body | `data: { isLiked: bool, likeCount: int }` |
| `PUT /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | Không body | `data: SavedItem = { kind: string, savedAt: ISO, sharedTrip: SharedTripSummary? }`. Không đọc field nào trong `data`; `200` ⇒ `Ok(true)` |
| `DELETE /api/app/v1/community/me/saved/shared-trips/{sharedTripId}` | Không body | `data: { isSaved: bool }` |

`{postId}` là `sharedTripId` (§2.8). Ghép mọi id vào đường dẫn bằng `Uri.encodeComponent`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái thích, lưu sống trong `communityInteractionsProvider` như hiện có.

## 6. Quy tắc nghiệp vụ & Biên

1. Máy chủ đã lọc bài bị ẩn, người bị ẩn, chặn hai chiều, và bỏ chuyến của mình ở tab Bạn bè (§2.7). App vẫn giữ lớp lọc phía máy cho thao tác vừa làm trong phiên.
2. Thích, lưu lặp lại không tăng số (§2.8). App lấy số của máy chủ làm chuẩn, kể cả khi khác số đã cộng trước trên màn.
3. Lưu chuyến của chính mình bị `422 COMMUNITY_SAVE_OWN_TRIP`. App trả lại trạng thái cũ và hiện câu của máy chủ.
4. `offset` của trang tiếp do `feed_controller.dart` tính (số bài còn hiện, đã trừ bài ẩn; `_offset`, dòng 33); repository gửi đúng số được truyền.
5. Không log nội dung bài, tên, id (NFR-02).
6. Mục `kind` lạ bị bỏ vẫn nằm trong `pagination.total` và `offset` của máy chủ. Trang có mục lạ thì về ít bài hơn `limit`. `feed_controller.dart:104–105` chỉ coi là hết khi một trang không thêm bài nào; nếu cả trang là mục lạ thì bảng tin dừng sớm. Đây là biên đã biết, không sửa ở phiếu này.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Bài không còn (thích) | `COMMUNITY_POST_NOT_FOUND` (404) · Không tìm thấy bài đăng. · Post not found. | Trả lại trạng thái cũ, snackbar `messageVi` |
| Chuyến không còn (lưu, mở bài) | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) · Không tìm thấy chuyến đi được chia sẻ. · Shared trip not found. | Như trên; mở bài thì `StateView` lỗi |
| Lưu chuyến của mình | `COMMUNITY_SAVE_OWN_TRIP` (422) · Đây là chuyến của bạn. · This is your own trip. | Trả lại trạng thái cũ, snackbar |
| Tham số sai | `COMMON_VALIDATION_FAILED` (422) · messageVi, messageEn theo máy chủ | Như lỗi máy chủ |
| Chưa đăng ký | `ACCOUNT_NOT_REGISTERED` (403) | `ApiFailure`; màn hiện `StateView` lỗi có Thử lại |
| Hết phiên | `AUTH_*` (401) | `ApiClient` trả `UnauthenticatedFailure` (`api_client.dart:149`), không tự làm mới token; màn hiện `StateView` lỗi |
| Việc staging chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |

## 8. NFR liên quan

NFR-02 (không log nội dung, tên) · NFR-10 (4 trạng thái) · rule 04 (field lạ bỏ qua; không hiện 0 thay cho "không biết").

## 9. Acceptance Criteria (EARS)

- **AC-T109-1** — WHEN tải tab "Dành cho bạn", THE SYSTEM SHALL gọi `GET /community/feed?tab=for_you&limit=20&offset=0` và trả các chuyến theo đúng thứ tự máy chủ trả.
- **AC-T109-2** — WHEN `feed_controller` xin trang tiếp với `offset = N`, THE SYSTEM SHALL gửi `offset=N` đúng tab đang mở.
- **AC-T109-3** — WHEN bấm Thích một bài chưa thích, THE SYSTEM SHALL gọi `PUT …/posts/{id}/like` và trả `likeCount` của phản hồi; `communityInteractionsProvider` lấy số đó làm số hiện (cách hiện có).
- **AC-T109-4** — WHEN lưu thất bại với `COMMUNITY_SAVE_OWN_TRIP`, THE SYSTEM SHALL trả `ApiFailure` giữ `messageVi` "Đây là chuyến của bạn."; màn bỏ dấu lưu và hiện câu đó (cách hiện có của `communityFailureText`).
- **AC-T109-5** — WHEN mở tab Đà Nẵng, THE SYSTEM SHALL không gọi mạng và hiện "Tính năng này sẽ có ở bản sau.".
- **AC-T109-6** — WHEN phản hồi bảng tin có mục `kind` khác `shared_trip`, THE SYSTEM SHALL bỏ mục đó, không báo lỗi.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T109-1 | `fetchFeed(forYou)`, máy chủ trả 2 mục id `t2`, `t1`, `total: 5` | Đúng một request `GET …/feed?tab=for_you&limit=20&offset=0`; `items.map(id) == [t2, t1]`, `total == 5` |
| TC-T109-2 | `fetchFeed(following, offset: 20)` | Query `tab=following&offset=20` |
| TC-T109-3 | Phản hồi có `{kind: "check_in"}` và một `shared_trip` | Chỉ còn 1 bài |
| TC-T109-4 | `fetchFeed(nearby)` | `Err(UnsupportedFailure())`, adapter không nhận request nào |
| TC-T109-5 | `setLiked("t1", true)` trả `{isLiked: true, likeCount: 31}` | `PUT …/posts/t1/like`; `(true, 31)` |
| TC-T109-6 | `setLiked("t1", false)` | `DELETE …/posts/t1/like` |
| TC-T109-7 | `setSaved("t1", false)` trả `{isSaved: false}` | `DELETE …/me/saved/shared-trips/t1`; `Ok(false)` |
| TC-T109-8 | `setSaved` trả 422 `COMMUNITY_SAVE_OWN_TRIP` | `Err(ApiFailure)` đúng mã, `messageVi` "Đây là chuyến của bạn." |
| TC-T109-9 | `translate`, `sendPost`, `fetchTripsForPlace` | Đều `UnsupportedFailure`, không có request |
| TC-T109-10 | `fetchFeed` trả 500 | `Err(ServerFailure)` |
| TC-T109-11 | Staging thật: `fetchFeed(forYou)` bằng tài khoản thử (`test/staging`; bỏ qua khi thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN`, như `community_profile_staging_test.dart`) | `Ok`; nếu có bài thì mỗi bài có `id` và `author.accountId` |
| TC-T109-12 | `remoteOverrides`: đọc `feedRepositoryProvider` (ca nằm trong `remote_feed_repository_test.dart`) | Là `RemoteFeedRepository` |
| TC-T109-13 | Như TC-T109-12, sau `invalidate(communitySessionProvider)` | Instance mới (ca "hết phiên" ở `community_session_test.dart` vẫn xanh) |
| TC-T109-14 | `setSaved("t1", true)` trả `200` với `sharedTrip: null` | `Ok(true)` |
| TC-T109-15 | `flutter test test/trip_create_widget_test.dart` | Cả file xanh, không đổi kỳ vọng cũ; ca "thanh dưới mở Khám phá rồi quay lại Trang chủ" thêm một kỳ vọng: sau khi mở Khám phá thấy ít nhất một `PostCard` của dữ liệu mẫu (chứng minh feed đọc bản mẫu ở scope con) |

Lớp test: unit với adapter Dio giả (theo `test/features/profile/data/remote_blocked_people_repository_test.dart`) và staging. Smoke trên máy thật: mở Khám phá, thích, lưu, mở một bài; ghi vào journal riêng của phiếu (`docs/progress/journal/`, hard rule #7). Journal không ghi ở §12 vì tên theo ngày làm. TEST_PLAN chưa có SP-* cho cộng đồng; đề xuất thêm "SP-cộng đồng: mở Khám phá → thích → lưu" khi đóng chuỗi.

## 11. Giả định & Câu hỏi mở

- A1: Sang chốt 26/12 dùng bảng "App hiện khi thiếu" của handoff. Bảng ghi tab nơi đang ở là "Rỗng"; màn hiện câu "Tính năng này sẽ có ở bản sau." theo cách đã có ở TASK-090. Hai cách cùng không hiện bài; phiếu giữ cách hiện có, không sửa màn.
- A2: staging có thể chưa có chuyến `public` nào, nên bảng tin rỗng là trạng thái hợp lệ. Muốn thử có bài thì cần dữ liệu trên staging. RD-14 đăng chuyến chưa làm, và mức `public` vẫn chờ điều kiện ở `community-api.md` §1.3.
- A3: BLOCKERS B-17 đóng khi cả năm cổng đã nối (TASK-109 đến 113). Điều kiện `community-api.md` §1.3 theo dõi riêng ở B-21, không đóng cùng.
- A4 — **Trạng thái chuyển tiếp (Sang chốt 26/12):** phiếu này merge trước, TASK-110 đến 113 merge sau. Trong khoảng giữa, `main` lẫn phần thật và phần mẫu: bài thật mở bình luận mẫu thì báo "Không tìm thấy bài đăng."; ẩn bài báo xong nhưng máy chủ không ghi; mở RD-08, RD-10 từ bài thật thì báo không tìm thấy. Chưa phát hành nên chấp nhận. Smoke của phiếu này chỉ kiểm bảng tin, thích, lưu, mở một bài.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/feed_api.dart` — tạo mới
- `lib/core/shared/community/data/remote_feed_repository.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (cổng `feedRepositoryProvider`)
- `test/core/shared/community/remote_feed_repository_test.dart` — tạo mới
- `test/staging/community_feed_staging_test.dart` — tạo mới
- `test/trip_create_widget_test.dart` — sửa (`_host` gắn `feedRepositoryProvider` bằng dữ liệu mẫu và `feedControllerProvider.overrideWith2`)
