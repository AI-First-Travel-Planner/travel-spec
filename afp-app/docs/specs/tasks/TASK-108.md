# TASK-108: Nối cộng đồng — nền: DTO, mapper dùng chung, tách cổng bình luận và an toàn

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (1/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép (năm phiếu sau độc lập với nhau về route)
**Dependencies**: none — tách từ `main` của travel-connect; nối tiếp CH-089-cong-dong (TASK-089 đến 094, đã merge)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-108` (26/12): trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086) · `lib/core/shared/community/data/shared_trip_api.dart` (TASK-113, làm sau) · còn lại chỉ trùng phiếu đã merge (089, 091, 092, 094), không chặn. Phiếu đầu chuỗi, chạy trước 109–113
**Trạng thái**: Quy trình cỡ L (rule 11): 15 file, vượt trần 12 file của cỡ M. Sang chốt 26/12/2026 chuỗi 6 phiếu, tách cổng bình luận và cổng an toàn ở phiếu này (journal `2026-12-26-task-108-noi-cong-dong.md`, mục "sau lần chấm 1").

## 1. Mục đích & Phạm vi

Chuẩn bị phần dùng chung để năm phiếu sau mỗi phiếu nối một nhóm route mà không đụng nhau:

- Đọc được ba kiểu dữ liệu mà nhiều route trả về: người đăng (`ProfileSummary`), chuyến chia sẻ tóm tắt (`SharedTripSummary`) và chuyến chia sẻ đủ (`SharedTrip`).
- Chuyển chúng sang model sẵn có của app (`AuthorRef`, `SharedTripSummary`, `SharedTripPost`).
- Tách cổng `FeedRepository` và `PeopleRepository` để bình luận (TASK-110) và ẩn, báo cáo (TASK-112) có cổng riêng.
- Viết lệnh `GET /community/shared-trips/{id}`, vì TASK-109 (mở một bài) và TASK-113 (RD-10) cùng dùng.

Người dùng không thấy thay đổi: app vẫn chạy bằng dữ liệu mẫu sau phiếu này.

**Ngoài phạm vi:** nối bất kỳ cổng nào vào app (TASK-109 đến 113) · tên và loại của từng nơi trong `SharedTrip.itinerary` (TASK-113) · chuyển `MockCommunityRepository` sang `test/` (BLOCKERS B-16, nhánh dọn riêng).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-61, 63, 64, 69, 70, 71 (nền chung cho bốn màn) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12 |
| Design | Không có màn mới. Nhãn "Người dùng" theo `community-api.md` §3.1 |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §2.6, §3.2, §3.4, §3.5, §3.7, §4. Schema staging `/v3/api-docs` đọc 26/12: `ProfileSummaryResponse`, `SharedTripSummaryResponse`, `SharedTripResponse` |
| Consumer | TASK-109 đến 113 |
| Chain | 108 nền (phiếu này) · 109 RD-60 · 110 RD-09 bình luận · 111 RD-08 · 112 ẩn, chặn, báo cáo (RD-60, 09, 08, 10) · 113 RD-10 |

## 3. Yêu cầu chức năng

- **FR-T108-1 — Tách cổng.** Trong `community_repository.dart`:
  - Chuyển bốn hàm bình luận `fetchComments`, `addComment`, `deleteComment`, `setCommentLiked` sang cổng mới `CommentRepository`. Lúc hỏi Sang ghi "5 hàm" là đếm sai; báo cáo bình luận đi qua `report` nên thuộc cổng an toàn.
  - Chuyển `setPostHidden`, `setAuthorHidden`, `setBlocked`, `report` sang cổng mới `SafetyRepository`.
  - Chữ ký hàm, kiểu trả về và chú thích route giữ nguyên.
  - `community_providers.dart` thêm `commentRepositoryProvider` và `safetyRepositoryProvider`. Mặc định ném `UnimplementedError` như các cổng khác.
  - `comments_controller.dart` đọc `commentRepositoryProvider`; `community_interactions.dart` đọc `safetyRepositoryProvider` cho ẩn, chặn, báo cáo, và vẫn đọc `peopleRepositoryProvider` cho theo dõi. `build()` của `community_interactions.dart` thêm `ref.watch(safetyRepositoryProvider)`, như đang watch feed và people (dòng 93–94).
- **FR-T108-2 — Dữ liệu mẫu vẫn chạy.** `MockCommunityRepository` cài thêm hai cổng mới. `data_overrides.dart` gắn cả năm cổng vào cùng một `_communityMock`, nên thao tác trên bản mẫu (thích, ẩn, bình luận…) vẫn thấy nhau như trước.
- **FR-T108-3 — DTO.** Đọc theo schema staging; field nằm ngoài contract hoặc lạ thì bỏ qua. Ba DTO:
  - `ProfileSummaryDto`
  - `SharedTripSummaryDto`
  - `SharedTripDto { summary: SharedTripSummaryDto, itinerary: SharedItineraryDto? }`. `fromJson` đọc JSON phẳng của máy chủ: `summary = SharedTripSummaryDto.fromJson(json)`, `itinerary` lấy từ `json['itinerary']`. Lịch chỉ đọc `days[].date` và `days[].activities[] { placeId, startTime, endTime }`. Nhờ vậy `toSummary` và `toFeedPost` nhận `dto.summary`, không cần hàm thứ hai.

  Kiểu con dùng chung là `DestinationDto`, `CostDto` (chỉ `totalVnd`, `isIncomplete`) và `StopCountDto`.
- **FR-T108-4 — Mapper** (`community_mapper.dart`), hàm thuần, không gọi mạng:
  - `toAuthor(ProfileSummaryDto)`: `displayName` `null` hoặc chỉ toàn khoảng trắng thì dùng `L10n.meUnnamed` ("Người dùng"); `avatar` để `null`.
  - `toSummary(SharedTripSummaryDto)`:
    - `destinationNames` giữ đúng thứ tự máy chủ trả.
    - `costEstimate` `null` thì `totalCostVnd` để `null` và `isCostIncomplete = false`.
    - `publishedAt` `null` thì lấy `updatedAt`.
    - `photos` rỗng; `useCount`, `viewCount`, `sourceLanguage` để `null`.
  - `toStopType(String)`: `dining`, `lodging`, `attraction` giữ nguyên tên; giá trị khác về `other`.
  - `toFeedPost(SharedTripSummaryDto)` trả `SharedTripPost`.
- **FR-T108-5 — `SharedTripApi.getSharedTrip(id)`** gọi `GET /api/app/v1/community/shared-trips/{sharedTripId}` qua `ApiClient`, trả `Result<SharedTripDto>`. Ghép đường dẫn bằng `Uri.encodeComponent(id)`. JSON sai hình dạng thì trả `ServerFailure`, không đưa nội dung vào thông báo lỗi.

## 4. Giao diện & Trạng thái

Không có màn mới, không đổi màn. Bốn màn RD-60, RD-09, RD-08, RD-10 vẫn hiện đủ trạng thái như sau TASK-090 đến 093 (đang tải, rỗng, lỗi, mất mạng). Bộ test widget sẵn có phải xanh nguyên.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/community/shared-trips/{sharedTripId}` (§2.6). Auth Bearer; không có body; không gửi `Idempotency-Key`.

RESPONSE `200` `{ success, data: SharedTrip }` — chỉ đọc các field dưới đây:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | uuid | — | `SharedTripSummary.id` |
| `author` | `{ accountId: uuid, displayName: string?, username: string?, isFollowing: bool }` | — | `AuthorRef` |
| `isMine` | bool | — | |
| `caption` | string | ✔ | |
| `destinations` | `{ id, name }[]` | — | `destinationNames` |
| `dayCount`, `activityCount` | int | — | |
| `travelerCount` | int | ✔ | |
| `startDate`, `endDate` | `YYYY-MM-DD` | ✔ | |
| `costEstimate` | `{ totalVnd: int64?, isIncomplete: bool }` | ✔ | `totalCostVnd`, `isCostIncomplete` |
| `itinerary` | `{ days: { date: string?, activities: { placeId, startTime, endTime? }[] }[] }` | ✔ | Chỉ giữ ở `SharedTripDto`; TASK-113 dùng |
| `stopCountsByType` | `{ type: string, count: int }[]` | — | `stopCounts` |
| `likeCount`, `commentCount` | int | — | |
| `isLiked`, `isSaved` | bool | — | |
| `copiedTripId` | uuid | ✔ | |
| `publishedAt` | ISO UTC | ✔ | |
| `updatedAt` | ISO UTC | — | Thay `publishedAt` khi `null` |

`SharedTripSummary` (§3.5) = `SharedTrip` bỏ `itinerary`. Bỏ qua, không parse: `level`, `saveCount`, `activities[].id` (không có trong contract §3.4), `costEstimate.categories` và các field con khác của `costEstimate`, `days[].meals`, `days[].diningPlaceIds`.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. `displayName` rỗng sau khi cắt khoảng trắng cũng coi như `null`.
2. `costEstimate.totalVnd` `null` mà `costEstimate` có mặt thì `totalCostVnd = null`, `isCostIncomplete` lấy theo máy chủ. Màn ẩn dòng chi phí khi tổng là `null` (`shared_trip_screen.dart:446–454`, cách hiện có); không hiện 0.
3. `stopCountsByType` có loại lạ thì gộp vào `other`, cộng dồn số. Không đổi thứ tự xuất hiện lần đầu.
4. Phiếu này không đổi cổng nào trong `data_overrides.dart` sang backend.
5. **Luật cho TASK-109 đến 113:** override của mỗi cổng `Remote…` phải `ref.watch(communitySessionProvider)`, giống `_communityMock` hiện nay. Lý do: `comments_controller` và `feed_controller` dựa vào việc cổng đổi instance khi hết phiên để bỏ kết quả về muộn của phiên trước (`community_session_test.dart`, ca "hết phiên").
6. Ca widget "đăng xuất trong app thì bỏ lượt thích, ẩn, theo dõi của người trước" ở `community_session_test.dart` đang chạy bằng `remoteOverrides`. Phiếu này bọc `TravelConnectApp` trong một `ProviderScope` con, override năm cổng bằng cùng một `MockCommunityRepository` và override cả `communityInteractionsProvider` bằng `CommunityInteractionsController.new`. Lý do: provider không khai `dependencies` vẫn đọc cổng ở scope gốc nếu chỉ override cổng ở scope con (ghi chú `test/trip_create_widget_test.dart:76–90`); override hai lần trong cùng một container thì Riverpod báo lỗi. `container` của ca lấy từ scope con. Ca vẫn kiểm trạng thái trong phiên như cũ và không gọi mạng khi 109–113 đổi cổng. Chỉ đổi phần dựng, không đổi giá trị kỳ vọng; thêm kỳ vọng năm cổng đọc từ `container` đều là `MockCommunityRepository` (TC-T108-14).

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | Kết quả của `getSharedTrip` |
|---|---|---|
| Mất mạng, hết giờ chờ | — | `OfflineFailure`, `NetworkFailure` (giữ nguyên từ `ApiClient`) |
| Không có, đã đổi link, về riêng tư, bị chặn | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) · "Không tìm thấy chuyến đi được chia sẻ." · "Shared trip not found." | `ApiFailure` giữ `code` và `messageVi` |
| Chưa đăng ký, hết phiên | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | Theo `ApiClient` hiện có |
| JSON sai hình dạng | — | `ServerFailure` |

## 8. NFR liên quan

NFR-02: không log tên, lời kể, id người. Rule 04: chỉ đọc field có trong contract, field lạ bỏ qua.

## 9. Acceptance Criteria (EARS)

- **AC-T108-1** — WHEN máy chủ trả `author.displayName = null`, THE SYSTEM SHALL đặt `AuthorRef.displayName = "Người dùng"`.
- **AC-T108-2** — WHEN `publishedAt = null`, THE SYSTEM SHALL dùng `updatedAt` làm thời điểm của bài.
- **AC-T108-3** — WHEN `costEstimate = null`, THE SYSTEM SHALL để tổng chi phí là `null`, không phải 0.
- **AC-T108-4** — WHEN `stopCountsByType` có loại ngoài `dining`, `lodging`, `attraction`, THE SYSTEM SHALL tính vào `other`.
- **AC-T108-5** — WHEN `GET /shared-trips/{id}` trả `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`, THE SYSTEM SHALL trả `ApiFailure` có đúng mã đó.
- **AC-T108-6** — WHEN app chạy sau phiếu này, THE SYSTEM SHALL gắn cả năm cổng vào cùng một bản dữ liệu mẫu, và bộ test cộng đồng sẵn có vẫn xanh.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T108-1 | Map `author { accountId: "a1", displayName: null, username: "minh" }` | `displayName == "Người dùng"`, `username == "minh"` |
| TC-T108-2 | Map `displayName: "  "` | `"Người dùng"` |
| TC-T108-3 | `publishedAt: null`, `updatedAt: "2026-12-20T03:00:00Z"` | `publishedAt == DateTime.utc(2026,12,20,3)` |
| TC-T108-4 | `costEstimate: null` | `totalCostVnd == null`, `isCostIncomplete == false` |
| TC-T108-5 | `costEstimate: { totalVnd: 4500000, isIncomplete: true }` | `totalCostVnd == 4500000`, `isCostIncomplete == true` |
| TC-T108-6 | `stopCountsByType: [{dining,3},{beach,2},{museum,1}]` | `[dining 3, other 3]` |
| TC-T108-7 | `destinations: [{Huế},{Đà Nẵng}]` | `destinationNames == ["Huế","Đà Nẵng"]` |
| TC-T108-8 | `getSharedTrip("t 1")` | Gọi `GET …/shared-trips/t%201` |
| TC-T108-9 | Máy chủ trả 404 `COMMUNITY_SHARED_TRIP_NOT_FOUND` | `Err(ApiFailure(code: COMMUNITY_SHARED_TRIP_NOT_FOUND))` |
| TC-T108-10 | `data` thiếu `id` | `Err(ServerFailure())` |
| TC-T108-11 | Thích trên bản mẫu, mở bình luận, ẩn bài | Hành vi như trước; chạy `flutter test test/core/shared/community test/features/explore test/features/people test/features/post test/features/shared_trip` xanh |
| TC-T108-12 | Trong `community_session_test.dart`, dưới `remoteOverrides`: đọc năm cổng, lấy những cổng có kiểu `MockCommunityRepository` | Mọi cổng trong nhóm đó là cùng một instance (đúng suốt chuỗi: cổng nào đã đổi sang `Remote…` thì ra khỏi nhóm) |
| TC-T108-13 | Như TC-T108-12, sau `invalidate(communitySessionProvider)` | Cả năm cổng ra instance mới |
| TC-T108-14 | Ca widget đăng xuất (§6.6), đọc năm cổng từ `container` của scope con | Đều là `MockCommunityRepository` |

Lớp test: unit (mapper, API dùng adapter Dio giả như `test/features/profile/data/remote_blocked_people_repository_test.dart`) và widget sẵn có. TEST_PLAN chưa có SP-* cho cộng đồng; đề xuất thêm khi đóng chuỗi (TASK-109 §10).

## 11. Giả định & Câu hỏi mở

- A1: contract §3.4 ghi `SharedActivity = { date, startTime, endTime, place }`, nhưng OpenAPI staging 26/12 chỉ có `placeId`. Theo lời Sang (theo backend staging), DTO đọc `placeId`; TASK-113 tra tên nơi. **Sửa 31/12 (BUG-045):** OpenAPI ghi sai, máy chủ trả `place` đúng contract, DTO đọc `place`. Lệch này ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md` và `afp-ecosystem/progress/ESCALATION.md` ESC-006.
- A2: contract §3.4 ghi `costEstimate { totalVnd, isIncomplete }`, staging trả cả `Cost` đầy đủ. Chỉ đọc hai field trong contract.
- A3: lấy `updatedAt` khi thiếu `publishedAt` là cách hiện của app, contract không quy định. Bài cũ có thể hiện "vừa cập nhật" thay vì giờ đăng.
- A4: tách `SafetyRepository` do Sang chốt 26/12 sau lần chấm 1 (journal). Lý do: TASK-111 và TASK-112 cùng cài `PeopleRepository` sẽ đụng nhau, giống trường hợp bình luận. Cách tách giữ nguyên chữ ký hàm, màn không đổi.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_repository.dart` — sửa
- `lib/core/shared/community/state/community_providers.dart` — sửa
- `lib/core/shared/community/state/comments_controller.dart` — sửa
- `lib/core/shared/community/state/community_interactions.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/shared/community/data/dto/community_dto.dart` — tạo mới
- `lib/core/shared/community/data/dto/community_dto.freezed.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/dto/community_dto.g.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/community_mapper.dart` — tạo mới
- `lib/core/shared/community/data/shared_trip_api.dart` — tạo mới
- `test/support/fake_community_navigator.dart` — sửa (gắn hai cổng mới)
- `test/core/shared/community/community_session_test.dart` — sửa (TC-T108-12, 13; phần dựng ca widget dùng dữ liệu mẫu, §6.6)
- `test/core/shared/community/community_mapper_test.dart` — tạo mới
- `test/core/shared/community/shared_trip_api_test.dart` — tạo mới
