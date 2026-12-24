# TASK-091: RD-09 — Bài đăng, bình luận, gửi bài

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (3/5) — TASK-089 nền → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu sau độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng; đã xong trước khi phiếu này bắt đầu · `community-api.md` (contract) — chạy bằng dữ liệu mẫu
**Parallel**: no — bốn phiếu 090–093 cùng thêm khoá vào `app_vi.arb` và tệp sinh ra. Mọi tệp khác rời nhau. Sang chốt chạy song song trên worktree riêng: mỗi phiếu chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`), lúc gộp giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng bài check-in đầy đủ, tấm bình luận trên bảng tin, tấm "Gửi cho ai?" và "Thêm vào chuyến nào?". Danh sách bình luận và ô viết dùng chung với RD-10.

**Ngoài phạm vi:** RD-06 (màn chờ) · RD-03 trò chuyện · sửa, xoá bài của mình (RD-50) · bảng chia sẻ của máy, chưa có package.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-63, FR-KP-71: AC-KP-63.1 đến 63.4, 71.3 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-09-bai-dang-va-binh-luan.md`; export `rd-09-bai-dang-va-binh-luan.png`, `@states.png`; prototype `spikes/design/man-09.js` |
| Contract | `docs/rd-spec/api-contracts/` (nháp), schema staging `/v3/api-docs` 24/12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T091-1 — Bình luận dùng chung**: `CommentThread` và `CommentComposer` giữ nguyên hàm dựng của TASK-089. Trả lời một tầng, thích, xoá có Hoàn tác, báo cáo; số bình luận báo về trạng thái dùng chung.
- **FR-T091-2 — Tấm bình luận** `showCommentsSheet`: thích bài, "{n} bình luận", cờ báo cáo bài, danh sách, ô viết dính đáy không bị bàn phím che.
- **FR-T091-3 — Bài đầy đủ** `PostScreen`: ảnh, khối nơi, điểm bốn mặt, người đăng và Theo dõi, hàng nút, lời kể, "Thêm vào chuyến đi", bình luận.
- **FR-T091-4 — Tuỳ chọn bài**: ẩn thì về màn trước, snackbar có Hoàn tác; báo cáo có xác nhận.
- **FR-T091-5 — Gửi cho ai** `showSendSheet`: chọn nhiều nơi nhận, nút đổi "Gửi" hoặc "Gửi {n} nơi".
- **FR-T091-6 — Thêm nơi vào chuyến**: chuyến đã có nơi thì khoá; thêm xong có Hoàn tác; chưa có chuyến thì có nút lên lịch.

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

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Nội dung 1–300 ký tự sau khi cắt khoảng trắng; ô trống thì khoá nút gửi.
2. Xoá câu gốc thì câu trả lời cũng ẩn; chỉ gọi xoá ở máy chủ khi hết thời gian Hoàn tác hoặc rời màn, vì máy chủ không có đường khôi phục.
3. Gửi lại sau lỗi giữ nguyên `Idempotency-Key`; sửa chữ thì khoá mới.
4. Mặt chưa chấm thì ẩn. Địa chỉ null: "Địa chỉ: chưa xác định".
5. Bài của mình: không có Theo dõi, Báo cáo, Thêm vào chuyến.

## 7. Xử lý lỗi

| Tình huống | Mã | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Bài không còn | `COMMUNITY_POST_NOT_FOUND` | "Bài này không còn nữa", nút quay lại |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T091-1** — WHEN trả lời một câu trả lời, THE SYSTEM SHALL đặt câu mới trong nhóm của câu gốc, thụt một tầng.
- **AC-T091-2** — WHEN xoá bình luận, THE SYSTEM SHALL ẩn cả câu trả lời và báo "Đã xoá bình luận"; Hoàn tác đưa lại cả nhóm.
- **AC-T091-3** — WHEN gửi bình luận bị lỗi, THE SYSTEM SHALL giữ chữ đang viết trong ô.
- **AC-T091-4** — WHEN thêm nơi vào chuyến, THE SYSTEM SHALL báo "Đã thêm vào chuyến {tên}, phần Chưa xếp giờ" và cho Hoàn tác.
- **AC-T091-5** — WHEN đóng tấm bình luận, THE SYSTEM SHALL trả người dùng về đúng chỗ đang đọc.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T091-1 | Mở tấm `p4` | "Chưa có bình luận nào" |
| TC-T091-2 | Trả lời Minh Anh ở `p2` | Câu mới dưới câu của Quốc Huy, 5 bình luận |
| TC-T091-3 | Xoá rồi Hoàn tác | Câu trở lại, máy chủ chưa nhận lệnh xoá |
| TC-T091-4 | Gửi khi mất mạng | Chữ còn trong ô, gửi lại chỉ ra một bình luận |
| TC-T091-5 | Báo cáo bình luận `p6` | Hộp thoại, rồi bình luận ẩn |
| TC-T091-6 | Gửi cho 2 nơi | "Đã gửi tới 2 nơi" |
| TC-T091-7 | Thêm nơi, mở lại tấm | "Đã có nơi này", khoá |
| TC-T091-8 | Cỡ chữ 130%, rộng 360 | Không tràn |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- Q1: nhãn "phần Chưa xếp giờ" khác nhãn cố định "Gợi ý chưa xếp giờ" (MASTER §7); theo AC-KP-63.3.
- Q2: "Chép link", "Gửi cách khác": bài chưa có link trên staging và chưa có package chia sẻ, báo "Tính năng này sẽ có ở bản sau."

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
