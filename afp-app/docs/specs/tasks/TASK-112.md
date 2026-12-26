# TASK-112: Nối cộng đồng — ẩn bài, ẩn người, chặn, báo cáo

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (5/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép
**Dependencies**: TASK-108 (blocks) — `SafetyRepository`, `safetyRepositoryProvider` · TASK-109 (data) — code song song được, chỉ merge sau 109 vì id bài mẫu không phải uuid của staging (Sang chốt 26/12) · `community-api.md` v0.1.3 (contract, signed, đã có trên staging)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-112` (26/12): chỉ trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086). Chạy cùng lúc với 109–111, 113 được trên worktree riêng; ai merge sau thì rebase, giữ cả hai dòng
**Trạng thái**: Quy trình cỡ L (rule 11): 4 route, quá trần 3 của cỡ M. Sang chốt 26/12/2026: giữ 4 route trong một phiếu, treo trần, đi cỡ L (journal `2026-12-26-task-108-noi-cong-dong.md`, mục "Sang chốt 26/12 · sau lần chấm 1"). Không có màn mới (menu ở RD-60, 09, 08, 10 dùng chung `communityInteractionsProvider`), 6 file, không chạm contract.

## 1. Mục đích & Phạm vi

Các thao tác an toàn ở bốn màn cộng đồng ghi lên staging:

- Ẩn bài này, ẩn mọi bài của một người, kèm Hoàn tác.
- Chặn, bỏ chặn.
- Báo cáo người, bài, bình luận.

Hiện bốn thao tác này chỉ đổi trạng thái trên máy.

**Ngoài phạm vi:**
- Danh sách người đã chặn ở Cài đặt (RD-47e): đã nối ở TASK-101, không đổi.
- Hàng chờ xử lý báo cáo và thông báo kết quả cho người báo: chưa có contract quản trị (TASK-110 §11 A1).
- Báo cáo tin nhắn (FR-KP-71): chưa có màn trò chuyện.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-61 AC-KP-61.3 (ẩn bài, ẩn người) · FR-KP-69 AC-KP-69.2 (chặn) · FR-KP-71 AC-KP-71.1, 71.3 (báo cáo) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-08-trang-nguoi-khac.md` (tấm báo cáo RD-08l, chặn RD-08k); `rd-60-kham-pha.md`, `rd-09-bai-dang-va-binh-luan.md`, `rd-10-chuyen-duoc-chia-se.md` (menu tuỳ chọn bài). Không đổi giao diện |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §2 (chặn), §2.3, §2.4, §3.7, §4. OpenAPI staging đọc 26/12 (`HiddenResponse`, `BlockResponse`, `ReportRequest`, `ReportResponse`) |
| Consumer | Người dùng cuối (EU) |
| Chain | 108 nền · 109 RD-60 · 110 bình luận · 111 RD-08 · **112 ẩn, chặn, báo cáo** (phiếu này) · 113 RD-10 |

## 3. Yêu cầu chức năng

- **FR-T112-1 — Ẩn bài.** `RemoteSafetyRepository.setPostHidden(postId, hidden)` gọi `PUT` (ẩn) hoặc `DELETE` (Hoàn tác) `/community/hidden-posts/{postId}`.
- **FR-T112-2 — Ẩn người.** `setAuthorHidden(accountId, hidden)` gọi `PUT` hoặc `DELETE` `/community/hidden-authors/{accountId}`.
- **FR-T112-3 — Chặn.** `setBlocked(accountId, blocked)` gọi `PUT` hoặc `DELETE` `/community/blocks/{accountId}`.
- **FR-T112-4 — Báo cáo.** `report(target, targetId, reason, idempotencyKey)` gọi `POST /community/reports`:
  - Body `{ targetType, targetId, reason }`.
  - `targetType` lấy từ `ReportTarget` (`account` · `post` · `comment`), `reason` lấy từ `ReportReason.wire`.
  - Header `Idempotency-Key` bằng `idempotencyKey`.
- **FR-T112-5 — Gắn vào app.** Trong `_communityOverrides` của `data_overrides.dart`, đổi dòng `safetyRepositoryProvider` sang `RemoteSafetyRepository`. Override phải `ref.watch(communitySessionProvider)` (TASK-108 §6.5).

## 4. Giao diện & Trạng thái

Không đổi bố cục. Hành vi trên màn giữ như TASK-090 đến 094:

| Trạng thái | Hiển thị |
|---|---|
| Đang gửi | Bài, người biến khỏi danh sách ngay (lạc quan) |
| Xong | Snackbar có Hoàn tác (ẩn), "Đã chặn …", "Đã gửi báo cáo" |
| Lỗi, mất mạng | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Hoàn tác lỗi | Giữ trạng thái đã ẩn, snackbar |

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer. Ghép id bằng `Uri.encodeComponent`. `PUT`, `DELETE` không gửi `Idempotency-Key`.

| Method · Path | Request | Response `200` |
|---|---|---|
| `PUT` · `DELETE /api/app/v1/community/hidden-posts/{postId}` | Không body | `data: { isHidden: bool }` |
| `PUT` · `DELETE /api/app/v1/community/hidden-authors/{accountId}` | Không body | `data: { isHidden: bool }` |
| `PUT` · `DELETE /api/app/v1/community/blocks/{accountId}` | Không body | `data: { isBlocked: bool }` |
| `POST /api/app/v1/community/reports` | Header `Idempotency-Key` bắt buộc · Body: `targetType` string, bắt buộc, `account` \| `post` \| `comment` · `targetId` string, bắt buộc · `reason` string, bắt buộc, `impersonation` \| `offensive` \| `spam` \| `wrong_place_info` | `201` khi tạo báo cáo mới, `200` khi người này đã báo cáo đối tượng đó trước đây (contract §2.4). Cả hai là xong; `data: { reportId, createdAt }` app không đọc |

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách đã ẩn, đã chặn trong phiên vẫn ở `communityInteractionsProvider`.

## 6. Quy tắc nghiệp vụ & Biên

1. Chặn thì bỏ theo dõi hai chiều; bỏ chặn không theo dõi lại (§2.3).
2. Sau khi chặn, máy chủ lọc người đó khỏi mọi danh sách. App vẫn lọc ngay trên máy cho tới lần tải sau.
3. Khoá báo cáo theo cách hiện có (`RequestKeys` trong `community_interactions.dart`): một khoá cho mỗi bộ (loại, id, lý do). Gửi hỏng rồi gửi lại cùng bộ thì giữ khoá; gửi xong thì bỏ khoá, lần sau là khoá mới; đổi lý do là bộ khác nên khoá khác; đổi phiên đăng nhập thì xoá hết khoá. Phiếu không đổi cách này.
3a. Đã báo cáo một đối tượng rồi báo lại với lý do khác: app dùng khoá mới, máy chủ trả `200` kèm báo cáo cũ, lý do mới không được ghi, app vẫn báo "Đã gửi báo cáo". Đây là cách của contract §2.4; app không phân biệt.
4. Ẩn, chặn lặp lại là idempotent ở máy chủ. App không coi `isHidden`, `isBlocked` đã đúng sẵn là lỗi.
5. Không log id người, id bài, lý do (NFR-02).

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | Trả lại trạng thái cũ, snackbar |
| Bài không còn (ẩn bài) | `COMMUNITY_POST_NOT_FOUND` (404) · Không tìm thấy bài đăng. · Post not found. | Snackbar `messageVi` |
| Người không còn (ẩn người, chặn) | `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Snackbar |
| Chặn chính mình | `COMMUNITY_BLOCK_SELF` (422) · Bạn không thể tự chặn mình. · You cannot block yourself. | Snackbar |
| Nội dung báo cáo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) · Không tìm thấy nội dung cần báo cáo. · Reported content not found. | Snackbar |
| Báo cáo chính mình | `COMMUNITY_REPORT_SELF` (422) · Bạn không thể báo cáo chính mình. · You cannot report yourself. | Snackbar |
| Lý do, loại sai | `COMMON_VALIDATION_FAILED` (422) | Snackbar `messageVi` |
| Thiếu key | `COMMON_IDEMPOTENCY_KEY_REQUIRED` (400) | Lỗi lập trình; snackbar `messageVi`. Test TC-T112-5 bảo đảm luôn gửi key |
| Cùng key, khác nội dung | `COMMON_IDEMPOTENCY_KEY_MISMATCH` (422) | Snackbar `messageVi`. Không xảy ra với cách giữ khoá ở §6.3 |
| Lần gửi trước cùng key chưa xong | `COMMON_IDEMPOTENCY_IN_PROGRESS` (409) | Snackbar `messageVi`; bấm gửi lại sau thì dùng cùng key |

## 8. NFR liên quan

NFR-02 · rule 04 (Idempotency-Key giữ khi thử lại) · `account-api.md` §4.1 (mã idempotency) · FR-KP-71 Must (báo cáo phải gửi được).

## 9. Acceptance Criteria (EARS)

- **AC-T112-1** — WHEN chọn "Ẩn bài này", THE SYSTEM SHALL gọi `PUT …/hidden-posts/{postId}`; WHEN bấm Hoàn tác, THE SYSTEM SHALL gọi `DELETE` cùng đường dẫn.
- **AC-T112-2** — WHEN chọn "Ẩn bài của {tên}", THE SYSTEM SHALL gọi `PUT …/hidden-authors/{accountId}`.
- **AC-T112-3** — WHEN chặn một người, THE SYSTEM SHALL gọi `PUT …/blocks/{accountId}`; WHEN máy chủ trả lỗi, THE SYSTEM SHALL trả lại trạng thái chưa chặn (TC-T112-12b).
- **AC-T112-4** — WHEN chọn lý do "Quảng cáo, làm phiền" ở tấm báo cáo một bài, THE SYSTEM SHALL gửi `{targetType: "post", targetId, reason: "spam"}` kèm `Idempotency-Key`; máy chủ trả `201` hoặc `200` thì là xong (giao diện đã có ở `shared_trip_screen_test.dart` "AC-T093-6: báo cáo chọn lý do rồi mới gửi").
- **AC-T112-5** — WHEN gửi lại cùng báo cáo (cùng loại, id, lý do) sau lỗi mạng, THE SYSTEM SHALL dùng cùng `Idempotency-Key`; WHEN lần trước đã gửi xong, THE SYSTEM SHALL dùng khoá mới (TC-T112-12).

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T112-1 | `setPostHidden("t1", true)` rồi `false` | `PUT` rồi `DELETE …/hidden-posts/t1` |
| TC-T112-2 | `setAuthorHidden("a1", true)` | `PUT …/hidden-authors/a1` |
| TC-T112-3 | `setBlocked("a1", true)` trả `{isBlocked: true}` | `PUT …/blocks/a1`; `Ok` |
| TC-T112-4 | `setBlocked("a1", false)` | `DELETE …/blocks/a1` |
| TC-T112-5 | `report(post, "t1", spam, "k1")`, máy chủ trả `201` | `POST …/reports`, body `{targetType: "post", targetId: "t1", reason: "spam"}`, header `Idempotency-Key: k1`; `Ok` |
| TC-T112-5b | Như TC-5, máy chủ trả `200` (đã báo cáo đối tượng này trước đây) | `Ok` |
| TC-T112-6 | `report(comment, "c1", offensive, "k2")` | `targetType: "comment"`, `reason: "offensive"` |
| TC-T112-7 | `report` trả 404 `COMMUNITY_REPORT_TARGET_NOT_FOUND` | `Err(ApiFailure)` đúng mã, `messageVi` |
| TC-T112-8 | `setBlocked` trả 422 `COMMUNITY_BLOCK_SELF` | `Err(ApiFailure)` đúng mã |
| TC-T112-9 | `setPostHidden` khi mất mạng | `Err(OfflineFailure)` |
| TC-T112-10 | `remoteOverrides`: đọc `safetyRepositoryProvider` (ca nằm trong `remote_safety_repository_test.dart`) | Là `RemoteSafetyRepository`; sau `invalidate(communitySessionProvider)` là instance mới |
| TC-T112-11 | Staging thật: `setAuthorHidden` với một UUID sinh ngẫu nhiên mỗi lần chạy (`test/staging`; bỏ qua khi thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN`) | `Err(ApiFailure(COMMUNITY_PROFILE_NOT_FOUND))`, không để lại dữ liệu |
| TC-T112-12 | Ca sẵn có `community_session_test.dart` "gửi hỏng rồi gửi lại thì giữ khoá, gửi xong thì lần sau là khoá mới" (AC-T112-5) | Vẫn xanh sau khi `report` đi qua `safetyRepositoryProvider` (TASK-108) |
| TC-T112-12b | `communityInteractionsProvider.setBlocked('a1', true)` với `SafetyRepository` giả trả `Err(NetworkFailure)`. Ca mới trong `test/core/shared/community/community_safety_test.dart` | Trả về `NetworkFailure`; `isBlocked('a1')` về `false` |

Lớp test: unit với adapter Dio giả, unit provider (TC-12, 12b) và staging. Giao diện không đổi; các ca widget sẵn có ở `person_sheets_test.dart`, `post_sheets_test.dart`, `comment_thread_test.dart` phải vẫn xanh. Smoke trên máy thật: ẩn một bài rồi Hoàn tác, báo cáo một bài; ghi vào journal riêng của phiếu (`docs/progress/journal/`, hard rule #7). Journal không ghi ở §12 vì tên theo ngày làm.

## 11. Giả định & Câu hỏi mở

- A1 — **Ngân sách**: 4 route, quá trần 3. Sang chốt 26/12 giữ một phiếu, treo trần, đi cỡ L (journal `2026-12-26-task-108-noi-cong-dong.md`). Ba route là `PUT`/`DELETE` không body cùng cổng `SafetyRepository`; chặn đã có cách gọi mẫu ở `lib/features/profile/data/blocked_people_api.dart` (TASK-101).
- A2: `blocked_people_api.dart` nằm trong feature `profile`. `core` không import feature (rule 03 luật 3), nên phiếu viết lại lệnh chặn trong `core`. Gộp hai chỗ là việc của nhánh dọn riêng.
- A3: handoff cộng đồng hỏi giới hạn lý do theo loại (nháp `safety.md` §3.2: `impersonation` chỉ cho người, `wrong_place_info` chỉ cho bài và bình luận). Contract v0.1.3 không ghi giới hạn này. App giữ bốn lý do cho mọi loại; máy chủ trả `422` thì hiện `messageVi`. Backend có giới hạn thì lọc ở `showReportSheet`, phiếu riêng.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/safety_api.dart` — tạo mới
- `lib/core/shared/community/data/remote_safety_repository.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (cổng `safetyRepositoryProvider`)
- `test/core/shared/community/remote_safety_repository_test.dart` — tạo mới
- `test/core/shared/community/community_safety_test.dart` — tạo mới (TC-T112-12b)
- `test/staging/community_safety_staging_test.dart` — tạo mới
