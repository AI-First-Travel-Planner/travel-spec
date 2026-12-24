# TASK-090: RD-60 — Khám phá

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (3/6) — TASK-089 nền → TASK-094 trạng thái dùng chung, phiên, tấm báo cáo → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu cuối độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng · TASK-094 (blocks) — `communityInteractionsProvider`, `showReportSheet` · `community-api.md` v0.1.3 (contract, đã có trên staging) — chạy bằng dữ liệu mẫu theo lời Sang
**Parallel**: no — trùng: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 035–039, 043, 044, 086, 087, 088, 089, 091, 092, 093, 094; đã merge: 032, 051, 052) · `lib/features/explore/presentation/explore_screen.dart`, `lib/core/shared/community/presentation/post_card.dart` (TASK-089, làm trước) · `test/core/shared/community/community_order_test.dart` (TASK-091, 094) · `test/trip_create_widget_test.dart` (đã merge: TASK-083, 084). Sang chốt mỗi màn một phần việc riêng nên bốn phiếu 090–093 vẫn chạy cùng lúc trên worktree riêng, chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`). Phần đã merge không chặn. Phiếu chưa làm: ai merge sau thì rebase, giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Quy trình cỡ L (rule 11). Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng bảng tin Khám phá ba tab thay màn chờ, và thẻ bài `PostCard` dùng chung với RD-08.

**Ngoài phạm vi:** RD-02 Bản đồ, RD-04 Tìm (mở màn chờ) · xin quyền vị trí · tấm bình luận và tấm gửi (TASK-091).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59, 61, 63 (thích, gửi), 71, 78: AC-KP-61.1 đến 61.4, 71.3, 78.1, 78.2 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-11.6, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-60-kham-pha.md`; export `rd-60-kham-pha.png`, `rd-60-kham-pha@states.png`; prototype `spikes/design/man-60.js` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (`registry.md`: impl) §2.3, §2.4, §2.7, §2.8, §2.10, §3.5, §3.8, §4; schema staging `/v3/api-docs` đọc 24/12. `docs/rd-spec/api-contracts/` (nháp) chỉ để biết phần sẽ có |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T090-1 — Ba tab** "Đà Nẵng", "Dành cho bạn" (chọn sẵn), "Bạn bè": vuốt ngang đổi tab, vạch chạy theo tay, chạm lại tab đang chọn thì cuộn lên đầu, giữ vị trí cuộn của từng tab. Kéo để tải lại; cuộn gần cuối thì tải trang tiếp.
- **FR-T090-6 — Thứ tự tải**: bảng tin chỉ tải lại sau khi máy chủ ghi xong lượt theo dõi hoặc bỏ ẩn; lượt tải cũ về muộn không xoá thao tác mới hơn.
- **FR-T090-2 — `PostCard`** hai loại bài theo bố cục của page spec: đầu bài, ảnh vuốt có chấm, chữ đè trên ảnh, hàng nút, lời kể. Hàm dựng giữ `PostCard({required FeedPost post})`, tự đọc trạng thái dùng chung và lớp điều hướng.
- **FR-T090-3 — Vị trí của bài**: chạm nút thông tin hiện "Đã xác thực vị trí" hoặc "Chưa xác thực vị trí".
- **FR-T090-4 — Tuỳ chọn bài**: menu Ẩn bài này, Ẩn bài của tên, Báo cáo; ẩn có Hoàn tác; báo cáo mở tấm chọn một trong bốn lý do, chạm lý do là gửi, đóng tấm là thôi (AC-KP-71.3). Bài của mình không có ba mục này.
- **FR-T090-5 — Dịch**: bài có `sourceLanguage` hiện "Dịch sang tiếng Việt"; đã dịch thì ghi "Đã dịch từ tiếng Anh" và "Xem bản gốc".

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương dạng thẻ bài |
| Rỗng | Câu theo từng tab ở page spec |
| Lỗi, mất mạng | `StateView` có Thử lại |
| Có bài | Bảng tin, cuối là "Bạn đã xem hết bài" |
| Tải trang tiếp lỗi | Dòng Thử lại ở cuối, giữ bài đã có |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Màn không gọi API. Mọi dữ liệu đi qua cổng ở `lib/core/shared/community/domain/community_repository.dart`; route của từng hàm ghi ở chú thích trong tệp đó.

Dùng: `fetchFeed`, `translate`, và `communityInteractionsProvider` (`setLiked`, `setSaved`, `setPostHidden`, `setAuthorHidden`, `report`).

Ngoài contract v0.1.3: `translate`, tab `nearby`, bài check-in, ảnh, lưu bài check-in. Chỉ chạy bằng dữ liệu mẫu, ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`. FR-KP-78 trong PRD và contract §1.2 còn ghi cần CR; ở đây chỉ làm giao diện trên dữ liệu mẫu theo lời Sang 24/12, chưa bật thật khi chưa có CR.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Bài đã ẩn hoặc của người đã ẩn, đã chặn biến khỏi cả ba tab; ẩn hết thì hiện trạng thái rỗng.
2. `rating`, `distanceKm` null thì ẩn, không hiện 0.
3. Theo dõi ở RD-08 rồi quay lại thì tab Bạn bè có bài mới.
4. Thanh đáy chọn mục Khám phá, cư xử như `MeScreen`.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText`: có `messageVi` thì hiện nguyên câu, không thì "Chưa làm được. Bạn thử lại nhé." |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Bài không còn | `COMMUNITY_POST_NOT_FOUND` (404) | Snackbar "Không tìm thấy bài đăng." |
| Nội dung bị báo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | Snackbar "Không tìm thấy nội dung cần báo cáo." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T090-1** — WHEN mở Khám phá, THE SYSTEM SHALL chọn sẵn "Dành cho bạn" với bài mới nhất trên cùng.
- **AC-T090-2** — WHEN ẩn mọi bài của một người, THE SYSTEM SHALL bỏ bài của người đó khỏi cả ba tab và cho Hoàn tác.
- **AC-T090-3** — WHEN chưa theo dõi ai và mở Bạn bè, THE SYSTEM SHALL hiện trạng thái rỗng, không hiện bài của người lạ.
- **AC-T090-4** — WHEN bấm Báo cáo, THE SYSTEM SHALL bắt chọn một trong bốn lý do trước khi gửi, gửi đúng lý do đó, rồi báo "Đã gửi báo cáo".

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T090-1 | Mở màn | Tab giữa chọn, bài đầu là `p3` |
| TC-T090-2 | Ẩn bài của Minh Anh rồi Hoàn tác | Bài biến mất, snackbar "Đã ẩn mọi bài của Minh Anh", rồi hiện lại |
| TC-T090-3 | Tab Bạn bè chưa theo dõi ai | "Bạn bè chưa có bài nào" |
| TC-T090-4 | Thích `p3` | 23 thành 24, bấm lại về 23 |
| TC-T090-5 | Mất mạng rồi Thử lại | Câu mất mạng, sau đó có bài |
| TC-T090-6 | Dịch `t1` | Hiện bản dịch và "Đã dịch từ tiếng Anh" |
| TC-T090-7 | Cỡ chữ 130%, rộng 360 | Không tràn |
| TC-T090-9 | Đang theo dõi, chặn rồi bỏ chặn | Tab Bạn bè không hiện lại bài của người đó |
| TC-T090-10 | Ẩn bài, tải lại bảng tin, Hoàn tác | Bài trở lại |
| TC-T090-8 | Báo cáo `p3`: đóng tấm; mở lại, chọn "Quảng cáo, làm phiền" | Lần đầu không gửi; lần sau cổng nhận `spam`, "Đã gửi báo cáo" |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- A1: AC-KP-61.1 đã nói chưa cho vị trí thì theo thành phố của chuyến đang đi hoặc thành phố đã chọn. Bản dữ liệu mẫu tạm cố định "Đà Nẵng"; làm đủ khi nối backend, vì `nearby` chưa có ở contract.
- A2: page spec RD-60 vẽ hộp thoại xác nhận báo cáo; phiếu theo AC-KP-71.3 (chọn lý do), dùng lại tấm của RD-08l. Page spec cần sửa theo.
- Thư mục `lib/features/{explore,people,post,shared_trip}` chưa có trong bảng của rule 03; tên theo cách chia feature hiện có, Mobile TL bổ sung bảng.
- Contract §1.3: bình luận và bài công khai chỉ mở cho người dùng khi đã có hàng chờ xử lý báo cáo. Bật thật là việc của phiếu nối backend, tách riêng (BLOCKERS B-17).
- A3: ca kiểm thứ tự bảng tin nằm ở `test/core/shared/community/community_order_test.dart` (tạo ở TASK-094) vì cần cả trạng thái dùng chung lẫn `feed_controller.dart`.

## 12. Files to Create/Modify

- `lib/features/explore/presentation/explore_screen.dart` — sửa
- `lib/features/explore/state/feed_controller.dart` — tạo mới
- `lib/core/shared/community/presentation/post_card.dart` — sửa
- `test/features/explore/explore_screen_test.dart` — tạo mới
- `test/core/shared/community/post_card_test.dart` — tạo mới
- `test/trip_create_widget_test.dart` — sửa (chỉ phép tìm màn chờ RD-60, màn này nay là màn thật)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/core/shared/community/community_order_test.dart` — sửa (thêm ca của phiếu này)
