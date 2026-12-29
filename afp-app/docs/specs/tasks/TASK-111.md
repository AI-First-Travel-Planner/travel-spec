# TASK-111: Nối cộng đồng — RD-08 hồ sơ người khác, chuyến của họ, theo dõi

> Con trỏ (29/12): phần "thành phố đã tới" ở §1, FR-T111-4, §4, AC-T111-5 và TC-T111-9 được thay ở **TASK-168** (suy ra từ chuyến công khai, bỏ `fetchVisitedCities`). Chuyến đi cùng, mời vào chuyến và phần còn lại vẫn đúng.

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (4/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép
**Dependencies**: TASK-108 (blocks) — `PeopleRepository` đã tách phần an toàn, `toFeedPost` · TASK-109 (data) — chỉ merge sau 109, vì id người mẫu (`u-quoc-huy`) không phải uuid của staging (Sang chốt 26/12) · `community-api.md` v0.1.3 (contract, signed, đã có trên staging)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-111` (26/12): trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086) · `person_screen.dart` (089, 092), `person_screen_test.dart`, `person_sheets_test.dart` (092): chỉ trùng phiếu đã merge, không chặn. Chạy cùng lúc với 109, 110, 112, 113 được trên worktree riêng; ai merge sau thì rebase, giữ cả hai dòng
**Trạng thái**: Quy trình cỡ L (rule 11): 1 màn, 3 route, 11 file, không chạm contract; đổi giá trị kỳ vọng của test cũ (Type B, Sang phán 26/12, §11 A7) nên đi cỡ L. Chờ Sang duyệt bảng Type B (§11 A7) khi duyệt phiếu, rồi mới `/implement-task`. Sang chốt 26/12/2026 (journal `2026-12-26-task-108-noi-cong-dong.md`).

## 1. Mục đích & Phạm vi

Trang người khác (RD-08) đọc hồ sơ và các chuyến chia sẻ thật của người đó. Theo dõi, bỏ theo dõi ghi lên staging.

**Ngoài phạm vi:**
- Ẩn mọi bài của người này, chặn, báo cáo: TASK-112.
- Phần staging chưa có, hiện theo bảng "App hiện khi thiếu" của handoff cộng đồng:
  - Chuyến đi cùng nhau, thành phố đã tới: ẩn mục.
  - Mời vào chuyến: giữ mục trong menu, tấm mời báo "Tính năng này sẽ có ở bản sau." (lời chốt: nút có sẵn thì báo; §11 A4).
  - Bài check-in của một người: ẩn thẻ "Check-in N" ở RD-08, còn hai thẻ Tất cả và Chuyến đi (Sang chốt 26/12; §11 A7).
- Danh sách người theo dõi, đang theo dõi: RD-36, phiếu riêng.
- Tải thêm chuyến sau 50 chuyến đầu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-68, 70: AC-KP-68.4 · AC-KP-70.1 (một phần: chuyến đi cùng còn ẩn) · AC-KP-70.2 (mời): để lại, báo bản sau (§11 A4). AC-KP-69.1 thuộc danh sách theo dõi RD-36, ngoài phạm vi; AC-KP-69.2 (chặn) thuộc TASK-112 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.4 |
| Design | `specs/afp-design/app/pages/rd-08-trang-nguoi-khac.md`; export `rd-08-trang-nguoi-khac.png`, `@states.png`. Giữ bố cục; ẩn thẻ Check-in là cách hiện khi thiếu dữ liệu (handoff, Sang chốt 26/12), lệch page spec RD-08 dòng 26 (ba thẻ) có chủ ý — ghi vào PR và journal khi làm (rule 08) |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §2 (quy tắc xem chung, hồ sơ riêng tư), §2.1, §2.2, §2.6, §3.1, §4. OpenAPI staging đọc 26/12 (`ProfileResponse`, `FollowResponse`) |
| Consumer | Người dùng cuối (EU) |
| Chain | 108 nền · 109 RD-60 · 110 bình luận · **111 RD-08** (phiếu này) · 112 ẩn, chặn, báo cáo · 113 RD-10 |

## 3. Yêu cầu chức năng

- **FR-T111-1 — Hồ sơ.** `RemotePeopleRepository.fetchProfile(accountId)` gọi `GET /community/profiles/{accountId}` và map sang `PersonProfile`:
  - `displayName` `null` hoặc rỗng thì dùng "Người dùng".
  - `isPrivate = profileVisibility != "public"`: vắng, `private` hay giá trị lạ đều coi là riêng tư.
  - Các bool (`isMe`, `isFollowing`, `isFollowedBy`, `isBlocked`, `isAuthorHidden`) vắng thì là `false`. Lý do: khi mình đang chặn người đó, máy chủ chỉ trả hồ sơ rút gọn `accountId`, `displayName`, `username`, `isBlocked` (contract §2, RD-08k); OpenAPI staging không bắt buộc field nào.
  - Các số đếm giữ `null` khi máy chủ trả `null`.
  - `avatar` để `null`.
- **FR-T111-2 — Chuyến của người đó.** `fetchPosts(accountId)` gọi `GET /community/profiles/{accountId}/shared-trips?limit=50&offset=0` và trả `SharedTripPost[]` theo thứ tự máy chủ (mới cập nhật trước). Màn sắp lại theo `publishedAt` (`personVisiblePosts`, cách hiện có; §6.6).
- **FR-T111-3 — Theo dõi.** `setFollowing(accountId, true)` gọi `PUT /community/profiles/{accountId}/follow`, còn `false` gọi `DELETE`. Trả `isFollowing`, `followerCount` (có thể `null`) của máy chủ.
- **FR-T111-4 — Phần staging chưa có.** `fetchVisitedCities`, `fetchTripsTogether`, `fetchTripsToInvite`, `inviteToTrip`, `cancelInvite` trả `UnsupportedFailure` ngay, không gọi mạng.
- **FR-T111-5 — Gắn vào app.** Trong `_communityOverrides` của `data_overrides.dart`, đổi dòng `peopleRepositoryProvider` sang `RemotePeopleRepository`. Override phải `ref.watch(communitySessionProvider)` (TASK-108 §6.5).
- **FR-T111-6 — Ẩn thẻ Check-in.** `person_screen.dart` dựng `_Tabs` với hai nhãn `personTabAll`, `personTabTrips`; `_tab == 1` là chuyến đi. Không còn nhánh hiện `personNoCheckins`. Thẻ Tất cả vẫn hiện mọi bài repository trả về (dữ liệu mẫu ở bản dev vẫn có check-in).

## 4. Giao diện & Trạng thái

Giữ bố cục, trừ thẻ Check-in bị ẩn (FR-T111-6; lệch page spec có chủ ý, §2). RD-08 giữ trạng thái của TASK-092:

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương |
| Không tìm thấy | "Không tìm thấy người dùng." và nút Quay lại (`COMMUNITY_PROFILE_NOT_FOUND`) |
| Lỗi, mất mạng | `StateView` có Thử lại |
| Hồ sơ riêng tư | Đầu trang: phần tối thiểu và "Tài khoản riêng tư" (`isPrivate`, khoá `personPrivate`). Vùng chuyến: gặp `403 COMMUNITY_PROFILE_PRIVATE` thì hiện `messageVi` "Tài khoản này đang riêng tư.", không Thử lại |
| Đang chặn người này | Hồ sơ rút gọn và nút Bỏ chặn (RD-08k) |
| Thẻ bài | Hai thẻ "Tất cả" và "Chuyến đi N"; không có thẻ Check-in |
| Chưa có chuyến | Câu rỗng của page spec |
| Thành phố đã tới, chuyến đi cùng | Ẩn mục (lỗi `UnsupportedFailure` cho ra danh sách rỗng, cách hiện có) |

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer. Ghép id bằng `Uri.encodeComponent`. `PUT`, `DELETE` không gửi `Idempotency-Key`.

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/profiles/{accountId}` | Không body | `data: Profile` |
| `GET /api/app/v1/community/profiles/{accountId}/shared-trips` | Query: `limit` int, tuỳ chọn, 1–50 (gửi 50) · `offset` int, tuỳ chọn (gửi 0) | `data: SharedTripSummary[]` (DTO của TASK-108), `pagination` |
| `PUT` · `DELETE /api/app/v1/community/profiles/{accountId}/follow` | Không body | `data: { isFollowing: bool, followerCount: int? }` |

`Profile` (§3.1), DTO mới `PersonProfileDto`:

| Field | Kiểu | Null |
|---|---|---|
| `accountId` | uuid | — |
| `displayName`, `username`, `bio` | string | ✔ |
| `profileVisibility` | `private` \| `public` | — theo contract; vắng thì coi như `private` |
| `followerCount`, `followingCount`, `likeCount` | int | ✔ |
| `isMe`, `isFollowing`, `isFollowedBy`, `isBlocked`, `isAuthorHidden` | bool | — theo contract; vắng thì `false` (hồ sơ rút gọn) |

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Hồ sơ riêng tư, người gọi không phải chủ: `bio` và các số đếm là `null`. Màn hiện phần tối thiểu, không hiện 0 (rule 04).
2. Đang chặn người này thì `fetchProfile` vẫn trả hồ sơ rút gọn có `isBlocked = true`, để còn bỏ chặn (§2, RD-08k).
3. `profileVisibility` vắng hoặc giá trị lạ thì coi như `private`, chọn phía an toàn.
4. Theo dõi chính mình bị `422 COMMUNITY_FOLLOW_SELF`; màn của mình mở `MeScreen` nên bình thường không gặp.
5. Bảng tin chỉ tải lại sau khi máy chủ ghi xong lượt theo dõi (FR-T090-6, đã có).
6. Số người theo dõi trên màn là số lúc tải cộng hoặc trừ 1 theo thao tác (`followerCountNow`, cách hiện có), không lấy `followerCount` của phản hồi; tải lại trang thì về số máy chủ. Màn sắp chuyến theo `publishedAt`, trong khi máy chủ sắp theo `updatedAt`.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại; theo dõi lỗi thì trả lại nút cũ, snackbar |
| Không có, đã xoá, hoặc người đó chặn mình | `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Lúc tải trang: câu `messageVi`, nút Quay lại. Lúc bấm Theo dõi: snackbar (`_fail`, cách hiện có) |
| Hồ sơ riêng tư (danh sách chuyến) | `COMMUNITY_PROFILE_PRIVATE` (403) · Tài khoản này đang riêng tư. · This account is private. | Câu cố định, không Thử lại |
| Theo dõi người mình đang chặn | `COMMUNITY_BLOCKED` (409) · Bạn đã chặn người này. Bỏ chặn để tiếp tục. · You have blocked this user. Unblock to continue. | Trả lại nút cũ, snackbar |
| Theo dõi chính mình | `COMMUNITY_FOLLOW_SELF` (422) · Bạn không thể tự theo dõi mình. · You cannot follow yourself. | Snackbar |

## 8. NFR liên quan

NFR-02 (không log tên, bio, id) · NFR-10 (4 trạng thái) · R-12.4 (hồ sơ riêng tư).

## 9. Acceptance Criteria (EARS)

- **AC-T111-1** — WHEN mở trang một người, THE SYSTEM SHALL gọi `GET …/profiles/{accountId}` và `GET …/profiles/{accountId}/shared-trips?limit=50&offset=0`.
- **AC-T111-2** — WHEN hồ sơ trả `profileVisibility = "private"`, `followerCount = null` và danh sách chuyến trả `403 COMMUNITY_PROFILE_PRIVATE`, THE SYSTEM SHALL hiện "Tài khoản riêng tư" ở đầu trang, "Tài khoản này đang riêng tư." ở vùng chuyến, và không hiện số 0.
- **AC-T111-3** — WHEN bấm Theo dõi, THE SYSTEM SHALL gọi `PUT …/follow` và trả `isFollowing`, `followerCount` của phản hồi; nút chuyển sang "Đang theo dõi".
- **AC-T111-4** — WHEN theo dõi trả `409 COMMUNITY_BLOCKED`, THE SYSTEM SHALL trả nút về "Theo dõi" và hiện "Bạn đã chặn người này. Bỏ chặn để tiếp tục.".
- **AC-T111-5** — WHEN mở trang, THE SYSTEM SHALL không gọi mạng cho thành phố đã tới, chuyến đi cùng, và ẩn hai mục đó.
- **AC-T111-6** — WHEN mở trang một người, THE SYSTEM SHALL hiện hai thẻ "Tất cả" và "Chuyến đi N", không hiện thẻ Check-in (TC-T111-14).

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T111-1 | `fetchProfile("a1")` trả hồ sơ `public` đủ số | `GET …/profiles/a1`; `followerCount`, `likeCount` đúng số |
| TC-T111-2 | Hồ sơ `private`, `bio: null`, `followerCount: null` | `isPrivate == true`, `followerCount == null` |
| TC-T111-3 | `displayName: null` | `"Người dùng"` |
| TC-T111-4 | `profileVisibility: "friends"` | `isPrivate == true` |
| TC-T111-12 | Hồ sơ rút gọn `{accountId, displayName, username, isBlocked: true}` | `Ok`; `isBlocked == true`, `isMe == false`, `isPrivate == true`, `followerCount == null` |
| TC-T111-13 | Widget `person_screen_test.dart`: repository giả trả hồ sơ `private` (số đếm `null`) và `fetchPosts` trả `ApiFailure(code: 'COMMUNITY_PROFILE_PRIVATE', messageVi: 'Tài khoản này đang riêng tư.')` | Thấy "Tài khoản riêng tư" và "Tài khoản này đang riêng tư." mỗi câu một lần; `find.textContaining('người theo dõi')` và `find.textContaining('lượt thích')` đều `findsNothing` |
| TC-T111-14 | Widget `person_screen_test.dart`: mở trang `u-minh-anh` (dữ liệu mẫu) | Có thẻ "Chuyến đi 1"; `find.textContaining('Check-in')` `findsNothing` |
| TC-T111-5 | `fetchPosts("a1")` trả 2 chuyến | `GET …/profiles/a1/shared-trips?limit=50&offset=0`; 2 `SharedTripPost` đúng thứ tự |
| TC-T111-6 | `fetchPosts` trả 403 `COMMUNITY_PROFILE_PRIVATE` | `Err(ApiFailure)` đúng mã |
| TC-T111-7 | `setFollowing("a1", true)` trả `{isFollowing: true, followerCount: 12}` | `PUT …/profiles/a1/follow`; `(true, 12)` |
| TC-T111-8 | `setFollowing` trả 409 `COMMUNITY_BLOCKED` | `Err(ApiFailure)` đúng mã |
| TC-T111-9 | `fetchVisitedCities`, `fetchTripsTogether`, `inviteToTrip` | `UnsupportedFailure`, không có request |
| TC-T111-10 | `remoteOverrides`: đọc `peopleRepositoryProvider` (ca nằm trong `remote_people_repository_test.dart`) | Là `RemotePeopleRepository`; sau `invalidate(communitySessionProvider)` là instance mới |
| TC-T111-11 | Staging thật: `fetchProfile` của chính tài khoản thử, lấy `accountId` từ `GET /community/me/profile` (`test/staging`; bỏ qua khi thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN`) | `Ok`, `isMe == true` |

Lớp test: unit với adapter Dio giả và staging. Smoke trên máy thật: mở trang một người từ bảng tin, theo dõi, bỏ theo dõi; ghi vào journal riêng của phiếu (`docs/progress/journal/`, hard rule #7). Journal không ghi ở §12 vì tên theo ngày làm.

## 11. Giả định & Câu hỏi mở

- A1: interface `fetchPosts` trả cả danh sách, chưa có trang (handoff cộng đồng). Phiếu lấy 50 chuyến đầu; người có hơn 50 chuyến thì chưa thấy hết, cần phiếu riêng khi màn có tải tiếp.
- A2: `profileVisibility` lạ coi như `private` là suy luận phía an toàn, contract không quy định.
- A3: `ProfileResponse` của staging không có ảnh đại diện; màn hiện chữ tắt (handoff cộng đồng, dòng "Cả bốn").
- A4: bảng handoff ban đầu ghi "Ẩn mục" cho mời vào chuyến. Lựa chọn Sang chốt 26/12 ghi "nút có sẵn thì báo 'Tính năng này sẽ có ở bản sau.'", nên phiếu giữ mục Mời và báo câu đó; ẩn thì phải đổi 9 giá trị kỳ vọng ở `person_sheets_test.dart`. Handoff đã sửa theo.
- A5: `PersonProfileDto` trong `core` trùng phần lớn với `lib/features/profile/data/dto/community_profile_dto.dart`. Trùng là vì `core` không import feature (rule 03 luật 3); gộp là việc của nhánh dọn riêng.
- A6: theo dõi chỉ thử được thật khi bảng tin đã là bài thật (TASK-109 merge trước, Sang chốt 26/12).
- A7 — **Type B, Sang phán 26/12** (journal `2026-12-26-task-108-noi-cong-dong.md`, mục "sau lần chấm 2"; treo hard rule #3 cho đúng các dòng dưới). Ẩn thẻ Check-in nên:

  | File · ca | Dòng | Cũ | Mới |
  |---|---|---|---|
  | `person_screen_test.dart` · "FR-T092-3: ba thẻ, check-in dùng PostCard, chuyến dùng thẻ ba số" | 106–108 | chạm `'Check-in 2'`, rồi `PostCard` ×2, `SharedTripTile` không có | `expect(find.text('Check-in 2'), findsNothing)` (bỏ phần chạm và hai kỳ vọng theo sau) |
  | `person_screen_test.dart` · "bài đã ẩn riêng lẻ không hiện; ẩn cả người thì trang vẫn hiện bài" | 130 | `find.text('Check-in 1')` `findsOneWidget` | `find.textContaining('Check-in')` `findsNothing` |
  | `person_sheets_test.dart` · "mở trang người đang bị chặn, bỏ chặn thì tải lại đủ hồ sơ và bài" | 145 | `find.text('Check-in 2')` `findsOneWidget` | `find.text('Chuyến đi 1')` `findsOneWidget` (vẫn chứng minh bài đã tải lại) |

  Ngoài các dòng này không đổi kỳ vọng nào; ca khác đỏ thì dừng, báo Sang. Khoá l10n `personTabCheckins`, `personNoCheckins` để lại trong ARB, dùng lại khi staging có check-in.
- A8: cho tới khi TASK-112 merge, Bỏ chặn còn chạy trên bản mẫu. Trên staging màn có thể hiện như đã bỏ chặn trong khi máy chủ vẫn chặn, nên bấm Theo dõi gặp `409 COMMUNITY_BLOCKED`. Chấp nhận theo lời chốt "`main` lẫn thật và mẫu" (26/12).

## 12. Files to Create/Modify

- `lib/core/shared/community/data/dto/person_profile_dto.dart` — tạo mới
- `lib/core/shared/community/data/dto/person_profile_dto.freezed.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/dto/person_profile_dto.g.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/people_api.dart` — tạo mới
- `lib/core/shared/community/data/remote_people_repository.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (cổng `peopleRepositoryProvider`)
- `test/core/shared/community/remote_people_repository_test.dart` — tạo mới
- `test/staging/community_people_staging_test.dart` — tạo mới
- `lib/features/people/presentation/person_screen.dart` — sửa (ẩn thẻ Check-in, FR-T111-6)
- `test/features/people/person_screen_test.dart` — sửa (thêm TC-T111-13, 14; hai dòng Type B ở §11 A7)
- `test/features/people/person_sheets_test.dart` — sửa (một dòng Type B ở §11 A7)
