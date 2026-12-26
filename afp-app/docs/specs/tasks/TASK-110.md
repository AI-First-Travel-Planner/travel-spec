# TASK-110: Nối cộng đồng — RD-09 bình luận

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (3/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép
**Dependencies**: TASK-108 (blocks) — `CommentRepository`, `toAuthor` · TASK-109 (data) — chỉ merge sau 109, vì bài mẫu có id không có trên staging (Sang chốt 26/12) · `community-api.md` v0.1.3 (contract, signed, đã có trên staging)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-110` (26/12): trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086) · `test/core/shared/community/comment_thread_test.dart` (091): chỉ trùng phiếu đã merge, không chặn. Chạy cùng lúc với 109, 111–113 được trên worktree riêng; ai merge sau thì rebase, giữ cả hai dòng
**Trạng thái**: Quy trình cỡ M (rule 11): 1 tấm bình luận dùng ở RD-09 và RD-10, 3 route, 9 file, không chạm contract. Sang chốt 26/12/2026 "MỞ CẢ 3" (journal `2026-12-26-task-108-noi-cong-dong.md`).

## 1. Mục đích & Phạm vi

Bình luận ở RD-09, kể cả tấm bình luận mở từ RD-60 và RD-10, đọc và ghi bình luận thật trên staging: xem, viết, trả lời, xoá, thích bình luận. Theo lời Sang chốt, cả ba bản dev, staging, prod đều mở.

**Ngoài phạm vi:**
- Báo cáo bình luận: đi qua `SafetyRepository.report` (TASK-112).
- Tải thêm sau 50 bình luận gốc đầu: màn chưa có đường tải tiếp, giữ như TASK-091.
- Contract quản trị: không có ở phiếu này, xem §11 A1.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-63: AC-KP-63.1, 63.2 (63.3 thêm nơi vào chuyến, 63.4 gửi bài: ngoài phạm vi, staging chưa có) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1 |
| Design | `specs/afp-design/app/pages/rd-09-bai-dang-va-binh-luan.md`; export `rd-09-bai-dang-va-binh-luan.png`, `@states.png` (không đổi giao diện) |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §1.3, §2, §2.8, §3.6, §4. OpenAPI staging đọc 26/12 (`CommentResponse`, `CommentRequest`, `CommentLikeResponse`) |
| Consumer | Người dùng cuối (EU) |
| Chain | 108 nền · 109 RD-60 · **110 bình luận** (phiếu này) · 111 RD-08 · 112 ẩn, chặn, báo cáo · 113 RD-10 |

## 3. Yêu cầu chức năng

- **FR-T110-1 — Đọc.** `RemoteCommentRepository.fetchComments(postId, limit, offset)` gọi `GET /community/posts/{postId}/comments`.
  - Mỗi bình luận gốc mang `replies` theo thứ tự cũ trước; `replies` `null` thì là danh sách rỗng.
  - `total` lấy từ `pagination.total`, tính trên bình luận gốc.
- **FR-T110-2 — Viết, trả lời.** `addComment` gọi `POST /community/posts/{postId}/comments`:
  - Body `{ content, replyToCommentId }`, header `Idempotency-Key` bằng đúng `idempotencyKey` truyền vào. Thử lại thì giữ nguyên key (rule 04).
  - Trả `PostComment` từ phản hồi `201`.
- **FR-T110-3 — Xoá.** `deleteComment` gọi `DELETE /community/posts/{postId}/comments/{commentId}`; mọi mã 2xx là xong, không đọc `data`.
- **FR-T110-4 — Thích bình luận.** `setCommentLiked(postId, commentId, liked)` gọi `PUT` hoặc `DELETE …/comments/{commentId}/like`, trả `isLiked`, `likeCount` của máy chủ.
- **FR-T110-5 — Gắn vào app.** Trong `_communityOverrides` của `data_overrides.dart`, đổi dòng `commentRepositoryProvider` sang `RemoteCommentRepository`; danh sách này dùng chung cho mọi flavor (Sang chốt "MỞ CẢ 3"). Override phải `ref.watch(communitySessionProvider)` (TASK-108 §6.5).

## 4. Giao diện & Trạng thái

Không đổi bố cục. Tấm bình luận (`comment_thread.dart`) giữ trạng thái của TASK-091:

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương dòng bình luận |
| Rỗng | Câu rỗng của page spec RD-09 |
| Lỗi, mất mạng | Câu lỗi có Thử lại |
| Gửi lỗi | Giữ chữ trong ô, hiện câu lỗi; gửi lại dùng cùng key |
| Xoá lỗi | Bình luận hiện lại, snackbar |

Bình luận từ staging không có ảnh đại diện: hiện chữ tắt của tên. Tên `null` hiện "Người dùng" (TASK-108).

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer cho mọi route. `{postId}` là `sharedTripId` (§2.8). Ghép id bằng `Uri.encodeComponent`.

| Method · Path | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/posts/{postId}/comments` | Query: `limit` int, tuỳ chọn, 1–50 · `offset` int, tuỳ chọn, ≥ 0 | `200 { data: Comment[], pagination: { total } }` |
| `POST /api/app/v1/community/posts/{postId}/comments` | Header `Idempotency-Key` bắt buộc · Body: `content` string, bắt buộc, 1–300 ký tự sau khi cắt khoảng trắng · `replyToCommentId` string (uuid), tuỳ chọn, `null` = bình luận gốc | `201 { data: Comment }` |
| `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}` | Không body | `200`. Contract ghi `data: { deletedAt }`, OpenAPI staging lại khai `ApiResponseDeleted { mediaId, deleted }`; app không đọc `data` (§11 A4) |
| `PUT` · `DELETE /api/app/v1/community/posts/{postId}/comments/{commentId}/like` | Không body | `200 { data: { isLiked: bool, likeCount: int } }` |

`Comment` (§3.6), DTO mới `CommentDto`:

| Field | Kiểu | Null |
|---|---|---|
| `id`, `postId` | uuid | — |
| `parentCommentId` | uuid | ✔ |
| `author` | `ProfileSummary` (DTO của TASK-108) | — |
| `content` | string | — |
| `likeCount` | int | — |
| `isLiked`, `canDelete` | bool | — |
| `replies` | `Comment[]` | ✔ |
| `createdAt` | ISO UTC | — |

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Trả lời một câu trả lời thì máy chủ gắn vào bình luận gốc của nó, chỉ thụt một tầng (AC-KP-63.1). App đặt câu mới theo `parentCommentId` của phản hồi, không theo id đã bấm.
2. Xoá bình luận gốc thì các câu trả lời của nó cũng không hiện (AC-KP-63.2).
3. Nút xoá chỉ hiện khi `canDelete = true`, theo máy chủ.
4. `content` gửi đi đã cắt khoảng trắng. Rỗng hoặc dài hơn 300 ký tự thì không gửi; ô nhập đang chặn sẵn từ TASK-091.
5. Không log nội dung bình luận, tên (NFR-02).

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | Tải: câu lỗi chung có Thử lại. Gửi: giữ chữ, gửi lại giữ key |
| Bài không còn hoặc mất quyền, lúc tải | `COMMUNITY_POST_NOT_FOUND` (404) · Không tìm thấy bài đăng. · Post not found. | `StateView.failure` câu lỗi chung có Thử lại (cách hiện có của `comment_thread.dart`) |
| Như trên, lúc gửi hoặc thích | `COMMUNITY_POST_NOT_FOUND` (404) | Snackbar `messageVi` |
| Bình luận không còn, lúc xoá | `COMMUNITY_COMMENT_NOT_FOUND` (404) · Không tìm thấy bình luận. · Comment not found. | Coi như đã xoá: bình luận biến mất, không báo lỗi (cách hiện có của `comments_controller.dart`) |
| Bình luận không còn, lúc thích | `COMMUNITY_COMMENT_NOT_FOUND` (404) | Trả nút thích về như cũ, snackbar `messageVi` |
| Trả lời bình luận không hợp lệ | `COMMUNITY_COMMENT_PARENT_INVALID` (422) · Không trả lời được bình luận này. · Cannot reply to this comment. | Giữ chữ, hiện câu |
| Nội dung sai | `COMMON_VALIDATION_FAILED` (422) · messageVi, messageEn theo máy chủ | Giữ chữ, hiện `messageVi` |
| Lần gửi trước còn đang chạy | `COMMON_IDEMPOTENCY_IN_PROGRESS` (409) · theo `account-api.md` §4.1 | Giữ key, hiện `messageVi`; gửi lại sau dùng cùng key |
| Key đã dùng cho nội dung khác | `COMMON_IDEMPOTENCY_KEY_MISMATCH` (422) · Mã chống gửi trùng đã dùng cho yêu cầu khác. · Idempotency-Key was used with a different request. | Không xảy ra vì key gắn theo nội dung; gặp thì hiện `messageVi`; sửa chữ hoặc đổi câu được trả lời thì có key mới (`comments_controller.dart:146`, cách hiện có) |
| Thiếu key | `COMMON_IDEMPOTENCY_KEY_REQUIRED` (400) · Thiếu mã chống gửi trùng. · Idempotency-Key header is required. | Lỗi lập trình; hiện câu lỗi chung |

## 8. NFR liên quan

NFR-02 · NFR-10 (4 trạng thái) · rule 04 (Idempotency-Key giữ khi thử lại).

## 9. Acceptance Criteria (EARS)

- **AC-T110-1** — WHEN mở tấm bình luận của một bài, THE SYSTEM SHALL gọi `GET …/posts/{postId}/comments?limit=50&offset=0` và hiện bình luận gốc cũ trước, mỗi câu kèm các câu trả lời.
- **AC-T110-2** — WHEN gửi bình luận rồi thử lại sau lỗi mạng, THE SYSTEM SHALL gửi cùng một `Idempotency-Key` ở cả hai lần.
- **AC-T110-3** — WHEN trả lời một câu trả lời, THE SYSTEM SHALL đặt câu mới dưới bình luận gốc mà máy chủ trả trong `parentCommentId`.
- **AC-T110-4** — WHEN xoá bình luận trả `404 COMMUNITY_COMMENT_NOT_FOUND`, THE SYSTEM SHALL coi như đã xoá: bình luận biến mất khỏi tấm, không hiện lỗi.
- **AC-T110-5** — WHEN chạy bản prod, THE SYSTEM SHALL dùng `RemoteCommentRepository` như bản dev và staging.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T110-1 | `fetchComments("t1")`, máy chủ trả 2 câu gốc, câu đầu có 1 trả lời, `total: 2` | `GET …/posts/t1/comments?limit=50&offset=0`; `items[0].replies.length == 1` |
| TC-T110-2 | Câu gốc có `replies: null` | `replies` rỗng |
| TC-T110-3 | `addComment("t1", content: "Đẹp quá", idempotencyKey: "k1")` | `POST`, body `{content: "Đẹp quá", replyToCommentId: null}`, header `Idempotency-Key: k1`; trả câu có `id` của phản hồi |
| TC-T110-4 | Gọi lại `addComment` với `k1` sau `NetworkFailure` | Lần hai vẫn header `k1` |
| TC-T110-5 | `addComment(replyToCommentId: "c2")`, phản hồi `parentCommentId: "c1"` | `PostComment.parentCommentId == "c1"` |
| TC-T110-6 | `deleteComment("t1","c1")` trả 404 `COMMUNITY_COMMENT_NOT_FOUND` | Repository: `Err(ApiFailure)` đúng mã. Widget, ca mới ở `comment_thread_test.dart` (repository giả trả 404 khi xoá): hết thời gian Hoàn tác thì câu biến mất, không có snackbar lỗi |
| TC-T110-7 | `setCommentLiked("t1","c1", true)` trả `{isLiked: true, likeCount: 3}` | `PUT …/comments/c1/like`; `(true, 3)` |
| TC-T110-8 | `addComment` trả 422 `COMMUNITY_COMMENT_PARENT_INVALID` | `Err(ApiFailure)`, `messageVi` "Không trả lời được bình luận này." |
| TC-T110-9 | `remoteOverrides` và `devOverrides`: đọc `commentRepositoryProvider` (ca nằm trong `remote_comment_repository_test.dart`) | Cả hai là `RemoteCommentRepository`; sau `invalidate(communitySessionProvider)` là instance mới |
| TC-T110-10 | Staging thật: lấy `postId` bằng `ApiClient.getEnvelope('/api/app/v1/community/feed', query: {tab: for_you, limit: 1})` rồi `fetchComments` (`test/staging`; bỏ qua khi thiếu `API_BASE_URL`, `STAGING_ID_TOKEN`, hoặc bảng tin rỗng) | `Ok` |
| TC-T110-11 | `deleteComment` trả `200 { data: { mediaId: null, deleted: true } }` | `Ok`, không lỗi parse |

Lớp test: unit với adapter Dio giả và staging. Phần hiển thị của AC-T110-1, 3 đã có ca widget ở `comment_thread_test.dart` (TC-T091-2 và các ca liền sau, chạy bằng dữ liệu mẫu, không đổi); AC-T110-4 thêm ca mới TC-T110-6. Smoke trên máy thật: viết, trả lời, xoá, thích một bình luận; ghi vào journal riêng của phiếu (`docs/progress/journal/`, hard rule #7). Journal không ghi ở §12 vì tên theo ngày làm.

## 11. Giả định & Câu hỏi mở

- **A1 — Điều kiện phát hành (chặn mọi track Google Play).** `community-api.md` §1.3 chỉ cho mở bình luận với người dùng khi đã có contract quản trị: hàng chờ báo cáo, xử lý, thông báo kết quả (AD-02, AD-03, AC-KP-71.4). Ngày 26/12 chưa có contract đó, OpenAPI staging cũng chưa có route quản trị. Sang chốt 26/12 "MỞ CẢ 3", nên mã mở ở cả ba bản.
  - **Giả định có tên — "mở cho người dùng" = lúc phát hành.** Mã merge được vào `main`, đúng lời chốt. Phiên sau thấy mã "mở bình luận khi chưa có contract quản trị" thì **không** sửa ngược.
  - Luật contract thuộc `00-authority` §D, không treo tại chỗ được. Vì vậy chưa đưa bản nào có phiếu này lên **bất kỳ track Google Play nào** (thử nội bộ, closed, open, production), cho tới khi có một trong hai: CR sửa §1.3 qua travel-spec (bump version, `CASC-E`), hoặc contract quản trị đã ký. Bản dev, staging phát nội bộ ngoài Play thì được.
  - Ghi vết: `afp-ecosystem/progress/DECISIONS.md` (26/12) · `ESCALATION.md` ESC-006 · BLOCKERS B-21 (tách khỏi B-17, không đóng cùng).
- A3: controller đẩy số bình luận đang hiện (gồm cả câu trả lời) vào `commentCount` của bài. Contract không nói `commentCount` có tính câu trả lời không, nên số trên thẻ có thể nhảy sau khi mở tấm.
- A4: `DELETE` comment trên staging khai `ApiResponseDeleted { mediaId, deleted }`, khác contract `{ deletedAt }`, có thể do trùng tên schema. App không đọc `data`; đã ghi vào handoff cộng đồng.
- A2: chỉ tải 50 bình luận gốc đầu, chưa có đường tải tiếp (handoff cộng đồng, "Cần kiểm khi nối"). Bài nhiều bình luận hơn thì chưa thấy hết; cần phiếu riêng.
- A5: cho tới khi TASK-112 merge, báo cáo một bình luận thật còn đi vào bản mẫu: người dùng thấy "đã báo" mà máy chủ chưa nhận. Chấp nhận theo lời chốt "`main` lẫn thật và mẫu" (26/12); bản lên track Play còn chặn bởi B-21.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/dto/comment_dto.dart` — tạo mới
- `lib/core/shared/community/data/dto/comment_dto.freezed.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/dto/comment_dto.g.dart` — tạo mới (sinh bằng build_runner)
- `lib/core/shared/community/data/comment_api.dart` — tạo mới
- `lib/core/shared/community/data/remote_comment_repository.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (cổng `commentRepositoryProvider`)
- `test/core/shared/community/remote_comment_repository_test.dart` — tạo mới
- `test/core/shared/community/comment_thread_test.dart` — sửa (thêm ca TC-T110-6, không đổi ca cũ)
- `test/staging/community_comments_staging_test.dart` — tạo mới
