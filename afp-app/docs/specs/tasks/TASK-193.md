# TASK-193: Sửa, xoá, đổi người xem bài check-in của mình

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 2 màn, 3 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (6/7)
**Dependencies**: TASK-189 (blocks) — RD-08, RD-36 đọc lại khi bài đổi · TASK-192 (blocks) — màn viết bài dùng lại để sửa · `community-api.md` v0.3 §2.12, §4 (contract, đã ký; staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-193` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/app/community_navigator.dart` với TASK-136; `lib/features/checkin/data/checkin_api.dart`, `lib/features/checkin/data/remote_checkin_repository.dart`, `lib/features/checkin/domain/checkin_repository.dart`, `test/features/checkin/remote_checkin_repository_test.dart`, `test/support/fake_checkin_repository.dart` với TASK-191, 192; `lib/features/checkin/presentation/checkin_form_screen.dart`, `test/features/checkin/checkin_form_controller_test.dart` với TASK-192; `lib/features/checkin/presentation/checkin_flow.dart`, `lib/features/checkin/state/checkin_form_controller.dart` với TASK-192, 194; `lib/core/shared/community/presentation/post_card.dart`, `lib/features/post/presentation/post_screen.dart`, `test/core/shared/community/post_card_test.dart`, `test/features/post/post_screen_test.dart` với TASK-188; `test/staging/community_checkin_staging_test.dart` với TASK-188, 191, 192; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 188, 189, 190, 192, 194, 195; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 188, 190, 191, 192, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 189, 190, 191, 192, 194, 195. Làm sau TASK-189, 192; hai phiếu 193 và 194 làm lần lượt, ai sau thì gộp `main`. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1, A2 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Tách chuỗi bảy phiếu Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Người dùng đã đăng được check-in nhưng chưa sửa hay gỡ được. Phiếu này thêm ba việc trên bài của mình: sửa bài, đổi ai xem được, xoá bài.

**Trong phạm vi:**
- Nút tuỳ chọn trên bài check-in của mình ở RD-09 và ở thẻ bài (RD-60, RD-36).
- Màn sửa bài: đổi ảnh, lời kể, điểm chấm, chi phí, ai xem được.
- Đổi ai xem được ngay từ menu. Xoá bài sau khi xác nhận.

**Ngoài phạm vi:**
- Đổi nơi, ngày đi: máy chủ không nhận; muốn đổi thì xoá rồi đăng lại.
- Hoàn tác sau khi xoá: máy chủ xoá hẳn bài, lượt thích và bình luận.
- Bộ lọc, khung cho ảnh đã đăng.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62: AC-KP-62.7, 62.4, 62.6 |
| FEATURE-LIST | F-62 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09, màn RD-50p |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-AP-01 (`checkin`, `post`) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 3 "Sửa bài", Menu bài của mình, Trạng thái · `rd-09-bai-dang-va-binh-luan.md` · export `rd-50-check-in@states.png` khung RD-50p |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.3 (signed) §2.12 `GET`, `PATCH`, `DELETE posts/{postId}`, §3.14, §4 · `media-api.md` v0.1.2 §1.3 |
| Backend thật | `travel-backend` `origin/main`: `CheckInService` (`version`, `details.currentVersion`; xoá hẳn thích, bình luận, lưu) |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · TASK-189 thẻ Check-in ở RD-08, RD-36 · TASK-190 chụp, chọn, tải ảnh · TASK-191 chọn nơi · TASK-192 viết và đăng · **TASK-193 sửa, xoá, đổi người xem** · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T193-1 — Menu bài của mình.** "Sửa bài", "Ai xem được", "Xoá bài" (màu báo lỗi) ở RD-09 và ở thẻ bài. Menu của chuyến được chia sẻ giữ nguyên.
- **FR-T193-2 — Sửa bài.** Mở màn viết bài với nội dung hiện có, tên "Sửa bài", nút "Lưu bài". Nơi và ngày chỉ để xem. Ảnh thêm, bỏ được, còn ít nhất một ảnh. Chưa đổi gì thì nút khoá.
- **FR-T193-3 — Đổi ai xem được.** Tấm "Ai xem được bài này?" của TASK-192; chọn mức khác thì lưu ngay.
- **FR-T193-4 — Xoá bài.** Hộp xác nhận nói rõ không lấy lại được; đồng ý thì xoá, báo "Đã xoá bài". Đang ở RD-09 thì quay về màn trước.
- **FR-T193-5 — Bài vừa đổi ở nơi khác.** Báo câu của máy chủ kèm "Tải lại"; không ghi đè bản mới.
- **FR-T193-6 — Các màn khác theo kịp.** Sửa, đổi mức xem, xoá xong thì RD-60, RD-36, RD-08, RD-09 đang mở đọc lại.

## 4. Giao diện & Trạng thái

| Trạng thái | Sửa bài | Đổi ai xem được, xoá |
|---|---|---|
| Đang tải | Mở từ bài đã đọc nên không chờ; ảnh cũ hiện bằng `url` của bài | Khoá menu, vòng quay trên nút trong hộp thoại |
| Rỗng | Bỏ hết ảnh: nút khoá, "Thêm ít nhất một ảnh nơi bạn đang ở" | — |
| Lỗi | Snackbar, giữ nội dung đang sửa | Snackbar, bài giữ nguyên |
| Mất mạng | "Không có mạng. Những gì bạn sửa vẫn còn ở đây." | Câu mất mạng có sẵn, bài giữ nguyên |
| Bỏ dở | "Bỏ các thay đổi?", "Những gì bạn vừa nhập sẽ không lấy lại được.", "Ở lại", "Bỏ" | — |
| Xong | "Đã lưu bài" | "Đã lưu bài"; "Đã xoá bài" |

Hộp xoá: "Xoá bài này?", "Bài cùng lượt thích và bình luận sẽ mất, không lấy lại được.", nút "Giữ lại" và "Xoá bài".
Sửa bài không hiện dòng vị trí của bước 3, vì xác thực không đổi khi sửa.

Trợ năng: nút menu đọc "Tuỳ chọn bài của {tên}" ở thẻ bài, "Tuỳ chọn" ở RD-09; vùng chạm ≥ 48dp; cỡ chữ 130% không tràn.

## 5. Giao diện tích hợp & Dữ liệu

**`PATCH /api/app/v1/community/posts/{postId}`** (`community-api.md` v0.3 §2.12) — Bearer. Chỉ gửi field đã đổi:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | Bản app đang giữ |
| `story` | string ≤ 2000, `null` | — | `null` là xoá lời kể |
| `ratings` | `{ food, price, space, service }`, `null` | — | Thay cả bốn mặt; `null` là bỏ hết |
| `costVnd` | integer 1–10.000.000.000, `null` | — | `null` là bỏ chi phí |
| `visibility` | `public` · `followers` · `private` | — | Không nhận `null` |
| `mediaIds` | string[] 1–6 | — | Thay cả danh sách, gồm ảnh cũ giữ lại; không nhận `null` |

Response `200`: `CheckIn` (TASK-188 §5), `version` tăng 1.

**`DELETE /api/app/v1/community/posts/{postId}`** — không body. Response `200`: `{ "deletedAt": "…" }` (app không đọc).

**`GET /api/app/v1/community/posts/{postId}`** — đọc lại bài (§6.5, §6.6) bằng `fetchPost` của TASK-188; Response `200`: `FeedItem`.

Hai route `PATCH`, `DELETE` không có `Idempotency-Key` trong contract.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Nội dung đem sửa là bài app vừa đọc; `version` lấy từ đó.
2. Ảnh cũ giữ nguyên `mediaId`, không tải lại. Ảnh thêm đi qua luồng tải của TASK-190. Thứ tự gửi đi là thứ tự đang thấy.
3. Đặt lại đúng như cũ thì coi là chưa đổi gì.
4. Bản không có mức "Công khai" mà bài đang ở mức đó thì vẫn hiện mức này là mức đang chọn, để người dùng chuyển sang mức kín hơn.
5. Lần `PATCH` không có trả lời, lần sau gặp `COMMUNITY_POST_VERSION_CONFLICT`: đọc lại bài. `version` đúng bằng bản đã gửi cộng 1 và các field đã gửi trùng thì coi là đã lưu; khác thì báo như FR-T193-5. Lời kể chỉ so chữ cái và chữ số, vì máy chủ bỏ một số dấu (`#`, `>`, `~~`…).
6. "Tải lại" ở màn sửa thay nội dung đang sửa bằng bản mới nhất; hỏi "Bỏ các thay đổi?" trước.
7. Xoá mà máy chủ trả `404` thì coi như đã xoá.
8. Đổi mức xem của bài đang đứng trong bảng tin: bảng tin đọc lại, bài có thể rời khỏi danh sách.
9. Chạm hai lần "Xoá bài", "Lưu bài" chỉ gửi một lần.
10. RD-60, RD-36, RD-09 mở việc sửa qua `CommunityNavigator`, không import `features/checkin` (rule 03 luật 3).
11. Màn ảnh khi sửa dùng các tham số của TASK-190 §6.13: câu hỏi "Bỏ các thay đổi?", "Tiếp" về thẳng màn sửa, không qua bước chọn nơi. Bỏ hết ảnh rồi bấm Đóng thì vẫn hỏi.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Bài không còn | `COMMUNITY_POST_NOT_FOUND` (404) | "Không tìm thấy bài đăng." · "Post not found." | Sửa, đổi mức xem: snackbar, đóng màn sửa, danh sách đọc lại. Xoá: coi như xong |
| Bài đổi ở nơi khác | `COMMUNITY_POST_VERSION_CONFLICT` (409) | "Bài này vừa được sửa ở nơi khác. Vui lòng tải lại." · "This post was changed on another device. Please reload." | Snackbar có "Tải lại" |
| Field sai, lỗi ảnh | `COMMON_VALIDATION_FAILED`, `COMMUNITY_PHOTO_LIMIT_EXCEEDED`, `MEDIA_*` | như TASK-192 §7 | như TASK-192 §7 |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Theo §4 |

## 8. NFR liên quan

- NFR-02: không log nội dung bài.
- NFR-10, NFR-11: theo §4.

## 9. Acceptance Criteria (EARS)

- **AC-T193-1** — WHEN sửa bài xong, THE SYSTEM SHALL báo "Đã lưu bài" và hiện nội dung mới ở mọi màn đang mở (AC-KP-62.7).
- **AC-T193-2** — WHEN xoá bài xong, THE SYSTEM SHALL báo "Đã xoá bài" và bỏ bài khỏi mọi danh sách (AC-KP-62.7).
- **AC-T193-3** — WHEN người dùng chọn xoá, THE SYSTEM SHALL hỏi lại và nói rõ không lấy lại được.
- **AC-T193-4** — IF bài đã đổi ở nơi khác, THEN THE SYSTEM SHALL không ghi đè và mời tải lại.
- **AC-T193-5** — IF lưu lỗi, THEN THE SYSTEM SHALL giữ nguyên những gì đang sửa.
- **AC-T193-6** — THE SYSTEM SHALL không hiện ba mục này trên bài của người khác.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T193-1 | data | Chỉ đổi lời kể, `version` 3 | `PATCH community/posts/c1`; body `{version: 3, story: …}`, không có field khác |
| TC-T193-2 | data | Xoá lời kể, bỏ chi phí | `story: null`, `costVnd: null` |
| TC-T193-3 | data | `409` có `details.currentVersion = 5` | Lỗi giữ mã và câu của máy chủ |
| TC-T193-4 | data | Xoá bài: `200`; `404` | Cả hai đều là đã xoá |
| TC-T193-5 | state | Sửa lời kể rồi đặt lại như cũ | Nút Lưu khoá |
| TC-T193-6 | state | Bỏ ảnh 1 trong ảnh 1, 2; thêm ảnh mới | `mediaIds` là ảnh 2, ảnh mới; ảnh 2 không tải lại |
| TC-T193-7 | state | Lần đầu mất mạng, lần sau `409`, bài trên máy chủ trùng bản vừa gửi; lời kể gửi "# Quán ngon", máy chủ giữ "Quán ngon"; ca khác `version` hơn 2; ca khác nội dung không trùng | Hai ca đầu "Đã lưu bài"; hai ca sau mời tải lại |
| TC-T193-8 | widget | RD-09 bài của mình, mở menu | Đúng ba mục; không có Ẩn, Báo cáo |
| TC-T193-9 | widget | Thẻ bài check-in của mình ở RD-60, mở menu | Đúng ba mục; chọn mục nào thì gọi đúng việc, đúng mã bài, một lần |
| TC-T193-10 | widget | Bài của người khác | Menu như hiện nay |
| TC-T193-11 | widget | Màn sửa: nơi, ngày, dòng vị trí | Nơi, ngày không bấm được; không có dòng vị trí. "Sửa ảnh" rồi "Tiếp" về thẳng màn sửa |
| TC-T193-12 | widget | Đổi Bạn bè sang Chỉ mình tôi | Gửi `visibility: private`; "Đã lưu bài"; danh sách đọc lại |
| TC-T193-13 | widget | Bản không có cờ, bài đang Công khai | Mức Công khai hiện là đang chọn; đổi sang Bạn bè được |
| TC-T193-14 | widget | Xoá: "Giữ lại"; "Xoá bài" ở RD-09 | Không gửi gì; "Đã xoá bài", về màn trước |
| TC-T193-15 | widget | `409` khi lưu, bấm "Tải lại", "Bỏ" | Màn sửa hiện bản mới nhất |
| TC-T193-16 | widget | Lưu khi mất mạng; lỗi máy chủ; bài không còn | Theo §4, §7; hai ca đầu giữ nội dung |
| TC-T193-17 | widget | 360×640, cỡ chữ 130% | `tester.takeException()` là `null` |
| TC-T193-18 | staging | Tài khoản thử đăng bài Chỉ mình tôi, sửa lời kể, sửa lại bằng `version` cũ, xoá, xoá lần nữa | `version` tăng; `409`; `200`; `404` |

SP: SP-57 (`TEST_PLAN.md`, cùng PR spec).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:** tách chuỗi bảy phiếu.

**Sang duyệt 31/12/2026:**
- **A1 — Đổi kỳ vọng của test cũ** (hard rule #3):

| File · ca | Đang kiểm | Đổi thành |
|---|---|---|
| `post_screen_test.dart` · "bài của mình: không Theo dõi, không Thêm vào chuyến, không Tuỳ chọn" | Không có nút Tuỳ chọn | Có nút Tuỳ chọn; hai phần kia giữ nguyên |
| `post_card_test.dart` · "TC-T179-5: bài check-in của mình không có nút" | Không có nút | Có nút, menu ba mục |

- **A2 — Xoá không có Hoàn tác.** Design ghi có Hoàn tác, nhưng máy chủ xoá hẳn. App hỏi xác nhận trước thay cho Hoàn tác.

**Giả định:**
- **A3** — Ảnh bỏ khỏi bài do máy chủ tự dọn theo `media-api.md` §1.3, app không gọi xoá ảnh.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/checkin/domain/checkin_repository.dart` — sửa
- `lib/features/checkin/data/checkin_api.dart` — sửa
- `lib/features/checkin/data/remote_checkin_repository.dart` — sửa
- `lib/features/checkin/state/checkin_form_controller.dart` — sửa
- `lib/features/checkin/presentation/checkin_flow.dart` — sửa
- `lib/features/checkin/presentation/checkin_form_screen.dart` — sửa
- `lib/features/checkin/presentation/my_checkin_actions.dart` — tạo mới
- `lib/core/shared/community/domain/community_navigator.dart` — sửa
- `lib/app/community_navigator.dart` — sửa
- `lib/core/shared/community/presentation/post_card.dart` — sửa
- `lib/features/post/presentation/post_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/support/fake_checkin_repository.dart` — sửa
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/checkin/remote_checkin_repository_test.dart` — sửa (thêm ca)
- `test/features/checkin/checkin_form_controller_test.dart` — sửa (thêm ca)
- `test/features/checkin/my_checkin_actions_test.dart` — tạo mới (gồm ca màn sửa)
- `test/core/shared/community/post_card_test.dart` — sửa (§11 A1, thêm ca)
- `test/features/post/post_screen_test.dart` — sửa (§11 A1, thêm ca)
- `test/staging/community_checkin_staging_test.dart` — sửa (thêm ca)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
