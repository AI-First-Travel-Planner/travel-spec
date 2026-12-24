# TASK-091: RD-09 — Bài đăng, bình luận, gửi bài

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (4/6) — TASK-089 nền → TASK-094 trạng thái dùng chung, phiên, tấm báo cáo → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu cuối độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng · TASK-094 (blocks) — `communityInteractionsProvider`, `showReportSheet` · `community-api.md` v0.1.3 (contract, đã có trên staging) — chạy bằng dữ liệu mẫu theo lời Sang
**Parallel**: no — trùng: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 035–039, 043, 044, 086, 087, 088, 089, 090, 092, 093, 094; đã merge: 032, 051, 052) · `lib/core/shared/community/presentation/comment_thread.dart`, `lib/features/post/presentation/post_screen.dart`, `lib/features/post/presentation/post_sheets.dart` (TASK-089, làm trước) · `test/core/shared/community/community_order_test.dart` (TASK-090, 094), `test/core/shared/community/community_session_test.dart` (TASK-092, 094). Sang chốt mỗi màn một phần việc riêng nên bốn phiếu 090–093 vẫn chạy cùng lúc trên worktree riêng, chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`). Phần đã merge không chặn. Phiếu chưa làm: ai merge sau thì rebase, giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Quy trình cỡ L (rule 11). Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng bài check-in đầy đủ, tấm bình luận trên bảng tin, tấm "Gửi cho ai?" và "Thêm vào chuyến nào?". Danh sách bình luận và ô viết dùng chung với RD-10.

**Ngoài phạm vi:** RD-06 (màn chờ) · RD-03 trò chuyện · sửa, xoá bài của mình (RD-50) · bảng chia sẻ của máy, chưa có package.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59 (lưu), 63, 69 (theo dõi), 71: AC-KP-63.1 đến 63.4, 71.3 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-09-bai-dang-va-binh-luan.md`; export `rd-09-bai-dang-va-binh-luan.png`, `@states.png`; prototype `spikes/design/man-09.js` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (`registry.md`: impl) §2.2, §2.3, §2.4, §2.8, §3.6, §4; schema staging `/v3/api-docs` đọc 24/12. `docs/rd-spec/api-contracts/` (nháp) chỉ để biết phần sẽ có |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T091-1 — Bình luận dùng chung**: `CommentThread` và `CommentComposer` giữ nguyên hàm dựng của TASK-089. Trả lời một tầng, thích, xoá có Hoàn tác, báo cáo có chọn lý do; số bình luận báo về trạng thái dùng chung.
- **FR-T091-2 — Tấm bình luận** `showCommentsSheet`: thích bài, "{n} bình luận", cờ báo cáo bài, danh sách, ô viết dính đáy không bị bàn phím che.
- **FR-T091-3 — Bài đầy đủ** `PostScreen`: ảnh, khối nơi, điểm bốn mặt, người đăng và Theo dõi, hàng nút, lời kể, "Thêm vào chuyến đi", bình luận.
- **FR-T091-4 — Tuỳ chọn bài**: ẩn thì về màn trước, snackbar có Hoàn tác; báo cáo chọn một trong bốn lý do (AC-KP-71.3).
- **FR-T091-5 — Gửi cho ai** `showSendSheet`: chọn nhiều nơi nhận, nút đổi "Gửi" hoặc "Gửi {n} nơi".
- **FR-T091-6 — Thêm nơi vào chuyến**: chỉ hiện chuyến chưa đi xong (AC-KP-63.3); chuyến đã có nơi thì khoá; thêm xong có Hoàn tác; chưa có chuyến thì có nút lên lịch.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | `StateView` ở màn và ở tấm |
| Chưa có bình luận | Tấm: nhân vật và "Chưa có bình luận nào"; bài: dòng "Chưa có bình luận nào." |
| Đang trả lời | "Trả lời {tên}" và nút "Thôi trả lời" |
| Gửi lỗi | Giữ chữ đang viết, gửi lại cùng khoá |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Màn không gọi API. Mọi dữ liệu đi qua cổng ở `lib/core/shared/community/domain/community_repository.dart`; route của từng hàm ghi ở chú thích trong tệp đó.

Dùng: `fetchPost`, `fetchComments`, `addComment`, `deleteComment`, `setCommentLiked`, `fetchTripsForPlace`, `addPlaceToTrip`, `removePlaceFromTrip`, `fetchSendTargets`, `sendPost`.

Ngoài contract v0.1.3: đọc và lưu bài check-in, `fetchTripsForPlace`, `addPlaceToTrip`, `removePlaceFromTrip`, `fetchSendTargets`, `sendPost` (contract §1.2: chờ v0.2 và chat; gửi cho nhóm ở FR-KP-63 còn cần CR). Chỉ chạy bằng dữ liệu mẫu, ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Nội dung 1–300 ký tự sau khi cắt khoảng trắng; ô trống thì khoá nút gửi.
2. Xoá câu gốc thì câu trả lời cũng ẩn; chỉ gọi xoá ở máy chủ khi hết thời gian Hoàn tác hoặc rời màn, vì máy chủ không có đường khôi phục.
3. Gửi lại sau lỗi giữ nguyên `Idempotency-Key`; sửa chữ thì khoá mới.
4. Mặt chưa chấm thì ẩn. Địa chỉ null: "Địa chỉ: chưa xác định".
5. Bài của mình: không có Theo dõi, Báo cáo, Thêm vào chuyến.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText`: có `messageVi` thì hiện nguyên câu, không thì "Chưa làm được. Bạn thử lại nhé." |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Bài không còn | `COMMUNITY_POST_NOT_FOUND` (404) | Cả màn: "Không tìm thấy bài đăng.", nút quay lại |
| Bình luận không còn | `COMMUNITY_COMMENT_NOT_FOUND` (404) | Snackbar "Không tìm thấy bình luận."; lúc xoá thì coi như đã xoá |
| Câu được trả lời không còn | `COMMUNITY_COMMENT_PARENT_INVALID` (422) | Snackbar "Không trả lời được bình luận này.", giữ chữ đang viết |
| Theo dõi người đang chặn | `COMMUNITY_BLOCKED` (409) | Snackbar "Bạn đã chặn người này. Bỏ chặn để tiếp tục." |
| Nội dung bị báo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | Snackbar "Không tìm thấy nội dung cần báo cáo." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T091-1** — WHEN trả lời một câu trả lời, THE SYSTEM SHALL đặt câu mới trong nhóm của câu gốc, thụt một tầng.
- **AC-T091-2** — WHEN xoá bình luận, THE SYSTEM SHALL ẩn cả câu trả lời và báo "Đã xoá bình luận"; Hoàn tác đưa lại cả nhóm.
- **AC-T091-3** — WHEN gửi bình luận bị lỗi, THE SYSTEM SHALL giữ chữ đang viết trong ô.
- **AC-T091-4** — WHEN thêm nơi vào chuyến, THE SYSTEM SHALL báo "Đã thêm vào chuyến {tên}, phần Chưa xếp giờ" và cho Hoàn tác.
- **AC-T091-5** — WHEN đóng tấm bình luận, THE SYSTEM SHALL trả người dùng về đúng chỗ đang đọc.
- **AC-T091-6** — WHEN báo cáo bài hoặc bình luận, THE SYSTEM SHALL bắt chọn một trong bốn lý do rồi mới gửi, và báo "Đã gửi báo cáo".

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T091-1 | Mở tấm `p4` | "Chưa có bình luận nào" |
| TC-T091-2 | Trả lời Minh Anh ở `p2` | Câu mới dưới câu của Quốc Huy, 5 bình luận |
| TC-T091-3 | Xoá rồi Hoàn tác | Câu trở lại, máy chủ chưa nhận lệnh xoá |
| TC-T091-4 | Gửi khi mất mạng | Chữ còn trong ô, gửi lại chỉ ra một bình luận |
| TC-T091-5 | Báo cáo bình luận `p6` | Tấm chọn lý do, chọn xong thì bình luận ẩn, "Đã gửi báo cáo" |
| TC-T091-6 | Gửi cho 2 nơi | "Đã gửi tới 2 nơi" |
| TC-T091-7 | Thêm nơi, mở lại tấm | "Đã có nơi này", khoá |
| TC-T091-8 | Cỡ chữ 130%, rộng 360 | Không tràn |
| TC-T091-9 | Tải bài hoặc bình luận lúc mất mạng, rồi Thử lại | Có nút Thử lại; thử lại thì hiện nội dung |
| TC-T091-10 | Đang đọc giữa bảng tin, mở rồi đóng tấm bình luận | Bảng tin ở đúng vị trí cũ (AC-T091-5) |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- Q1: nhãn "phần Chưa xếp giờ" khác nhãn cố định "Gợi ý chưa xếp giờ" (MASTER §7); theo AC-KP-63.3.
- A1: page spec RD-09 vẽ hộp thoại xác nhận báo cáo; phiếu theo AC-KP-71.3 (chọn lý do). Page spec cần sửa theo.
- Q2: "Chép link", "Gửi cách khác": bài chưa có link trên staging và chưa có package chia sẻ, báo "Tính năng này sẽ có ở bản sau."
- Thư mục `lib/features/{explore,people,post,shared_trip}` chưa có trong bảng của rule 03; tên theo cách chia feature hiện có, Mobile TL bổ sung bảng.
- Contract §1.3: bình luận và bài công khai chỉ mở cho người dùng khi đã có hàng chờ xử lý báo cáo. Bật thật là việc của phiếu nối backend, tách riêng (BLOCKERS B-17).

## 12. Files to Create/Modify

- `lib/core/shared/community/presentation/comment_thread.dart` — sửa
- `lib/core/shared/community/state/comments_controller.dart` — tạo mới
- `lib/features/post/presentation/post_screen.dart` — sửa
- `lib/features/post/presentation/post_sheets.dart` — sửa
- `lib/features/post/presentation/add_place_sheet.dart` — tạo mới
- `lib/features/post/state/post_controller.dart` — tạo mới
- `test/core/shared/community/comment_thread_test.dart` — tạo mới
- `test/features/post/post_screen_test.dart` — tạo mới
- `test/features/post/post_sheets_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/core/shared/community/community_order_test.dart` — sửa (thêm ca của phiếu này)
- `test/core/shared/community/community_session_test.dart` — sửa (thêm ca của phiếu này)
