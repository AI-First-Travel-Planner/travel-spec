# TASK-094: Cộng đồng: trạng thái dùng chung, phiên đăng nhập, tấm báo cáo

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (2/6) — TASK-089 nền → TASK-094 trạng thái dùng chung, phiên, tấm báo cáo → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu cuối độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model và ba cổng dữ liệu · `community-api.md` v0.1.3 (contract, đã có trên staging) — chạy bằng dữ liệu mẫu theo lời Sang
**Parallel**: no — trùng: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 035–039, 043, 044, 086, 087, 088, 089, 090, 091, 092, 093; đã merge: 032, 051, 052) · `lib/app/app.dart` (đã merge: TASK-028, 051) · `lib/core/di/data_overrides.dart` (TASK-030, 034, 035, 037–040, 043, 086, 089; đã merge: 028, 029, 032, 051, 083) · `lib/core/shared/community/state/community_providers.dart`, `lib/core/shared/community/presentation/community_widgets.dart`, `test/core/shared/community/community_foundation_test.dart` (TASK-089, làm trước) · `test/core/shared/community/community_order_test.dart` (TASK-090, 091), `test/core/shared/community/community_session_test.dart` (TASK-091, 092). Chạy sau TASK-089, trước 090–093. Phần đã merge không chặn. Phiếu chưa làm: ai merge sau thì rebase, giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Quy trình cỡ L (rule 11). Tách từ TASK-089 ngày 24/12/2026 khi chấm phiếu, vì phần nền vượt trần 24 file. Mã đã viết dưới các commit `TASK-089`.

## 1. Mục đích & Phạm vi

Bấm thích, lưu, theo dõi, ẩn hay chặn ở một màn thì ba màn kia đổi theo ngay; lỗi thì trở lại như cũ. Đăng xuất thì người sau không thấy lựa chọn của người trước. Báo cáo người, bài, bình luận dùng chung một tấm chọn lý do.

**Ngoài phạm vi:** AC-KP-59.2 (báo "Đã bỏ lưu", xem §11 Q1) · tải lại bảng tin (TASK-090) · nội dung bốn màn (TASK-090 đến 093) · danh sách người đã chặn, đã ẩn ở RD-47 · gọi backend thật.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59, 63, 69, 71: AC-KP-69.2, 71.1, 71.3 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-08-trang-nguoi-khac.md` (tấm báo cáo RD-08l); `MASTER.md` §5, §8 |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (`registry.md`: impl) §2.2, §2.3, §2.4, §2.8, §2.10, §3.7, §4; schema staging `/v3/api-docs` đọc 24/12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T094-1 — Trạng thái dùng chung** `communityInteractionsProvider`: thích, lưu, theo dõi, ẩn, chặn đổi ngay, lỗi thì trả lại; đổi ở một màn thì màn khác đổi theo.
- **FR-T094-2 — Thứ tự**: `followRevision`, `hideRevision` chỉ tăng sau khi máy chủ ghi xong, để màn biết lúc nào tải lại; bỏ chặn khi lệnh chặn chưa xong thì gửi nối tiếp.
- **FR-T094-3 — Phiên**: hết phiên hoặc đăng xuất thì bỏ trạng thái cộng đồng của người trước; thao tác của phiên cũ về muộn không ghi vào phiên mới.
- **FR-T094-4 — Khoá gửi lại** `RequestKeys`: gửi hỏng thì lần sau dùng lại `Idempotency-Key`, gửi xong thì khoá mới.
- **FR-T094-5 — Tấm báo cáo** `showReportSheet`: bốn lý do theo contract §3.7, chạm một lý do là gửi, đóng tấm là thôi.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang gửi | Đổi ngay trên màn, không có vòng quay |
| Lỗi, mất mạng | Trở lại như cũ, snackbar; bấm lại để thử lại |
| Tấm báo cáo | Tiêu đề, câu "không biết ai báo cáo", bốn dòng lý do, nút đóng |
| Rỗng | n/a: tấm luôn có bốn lý do |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API, đi qua cổng của TASK-089: `setLiked`, `setSaved`, `setFollowing`, `setPostHidden`, `setAuthorHidden`, `setBlocked`, `report`. Tất cả có trong contract v0.1.3; riêng lưu bài check-in thì chưa (HANDOFF).

`report` gửi `target` ∈ `account` · `post` · `comment` và `reason` ∈ `impersonation` · `offensive` · `spam` · `wrong_place_info`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Chặn thì bỏ theo dõi luôn; bỏ chặn không theo dõi lại (AC-KP-69.2).
2. Bấm dồn khi lượt trước chưa xong thì bỏ qua; riêng bỏ chặn và bỏ ẩn thì xếp sau lượt đang chạy.
3. Không có lý do mặc định khi báo cáo.
4. Snackbar có Hoàn tác tự tắt khi hết giờ.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Bài không còn | `COMMUNITY_POST_NOT_FOUND` (404) | Snackbar "Không tìm thấy bài đăng." |
| Theo dõi người đang chặn | `COMMUNITY_BLOCKED` (409) | Snackbar "Bạn đã chặn người này. Bỏ chặn để tiếp tục." |
| Nội dung bị báo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | Snackbar "Không tìm thấy nội dung cần báo cáo." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T094-1** — WHEN bấm thích, lưu, theo dõi, ẩn hoặc chặn, THE SYSTEM SHALL đổi trạng thái ngay và trả lại như cũ nếu cổng dữ liệu báo lỗi.
- **AC-T094-2** — WHEN chặn một người, THE SYSTEM SHALL ẩn bài của người đó và bỏ theo dõi; WHEN bỏ chặn, THE SYSTEM SHALL không tự theo dõi lại.
- **AC-T094-3** — WHEN phiên đăng nhập kết thúc, THE SYSTEM SHALL bỏ mọi lượt thích, lưu, theo dõi, ẩn, chặn đang giữ trong app.
- **AC-T094-4** — WHEN báo cáo, THE SYSTEM SHALL gửi đúng lý do người dùng chọn; WHEN đóng tấm mà chưa chọn, THE SYSTEM SHALL không gửi gì.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T094-1 | Thích khi mất mạng | Số thích về 7, trả `OfflineFailure` |
| TC-T094-2 | Đang theo dõi, chặn rồi bỏ chặn | Trạng thái là chưa theo dõi, bài của người đó hết bị ẩn |
| TC-T094-3 | Bỏ chặn khi lệnh chặn chưa xong | Hai lệnh gửi nối tiếp |
| TC-T094-4 | Lệnh ghi lỗi | Trả lại trạng thái cũ, báo `Failure` |
| TC-T094-5 | Đăng xuất | Số bình luận, ẩn bài, ẩn người, theo dõi của người trước không còn |
| TC-T094-6 | Báo cáo hỏng rồi gửi lại | Cùng khoá; gửi xong thì khoá mới |
| TC-T094-7 | Snackbar có Hoàn tác, chờ hết giờ | Tự tắt |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend. `test/core/shared/community/community_order_test.dart` và `test/core/shared/community/community_session_test.dart` ở phiếu này chỉ có ca của trạng thái dùng chung; TASK-090, 091, 092 thêm ca cần bảng tin, bình luận, lời mời của mình. Tấm báo cáo kiểm thêm ở TC-T090-8, TC-T091-5, TC-T092-6.

## 11. Giả định & Câu hỏi mở

- Q1: PRD AC-KP-59.2 nói bỏ lưu thì báo "Đã bỏ lưu", page spec RD-60, 09, 10 không vẽ câu này. Bản này chưa báo; Sang chốt có báo ở ba màn đó không.
- Q2: nháp `safety.md` §3.2 giới hạn lý do theo loại đối tượng, `community-api.md` v0.1.3 thì không. Tấm hiện đủ bốn lý do; hỏi backend trước khi nối (HANDOFF).
- A1: khe hẹp chưa xử lý: bấm Hoàn tác ẩn rồi kéo tải lại ngay thì bài có thể chưa hiện tới lần tải sau.
- Contract §1.3: bình luận và bài công khai chỉ mở cho người dùng khi đã có hàng chờ xử lý báo cáo. Bật thật là việc của phiếu nối backend, tách riêng (BLOCKERS B-17).

## 12. Files to Create/Modify

- `lib/core/shared/community/state/community_interactions.dart` — tạo mới
- `lib/core/shared/community/state/request_keys.dart` — tạo mới
- `lib/core/shared/community/presentation/community_sheets.dart` — tạo mới
- `lib/core/shared/community/state/community_providers.dart` — sửa (`communitySessionProvider`)
- `lib/core/shared/community/presentation/community_widgets.dart` — sửa (snackbar tự tắt)
- `lib/core/di/data_overrides.dart` — sửa (dữ liệu mẫu theo phiên)
- `lib/app/app.dart` — sửa
- `test/core/shared/community/community_foundation_test.dart` — sửa
- `test/core/shared/community/community_order_test.dart` — tạo mới
- `test/core/shared/community/community_session_test.dart` — tạo mới
- `test/core/shared/community/community_snack_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
