# TASK-089: Nền cộng đồng: model, cổng dữ liệu, dữ liệu mẫu, điều hướng

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (1/5) — TASK-089 nền → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu sau độc lập với nhau)
**Dependencies**: none — tách từ `main` 4955272
**Parallel**: no — `home_screen.dart` trùng TASK-084 (đã vào `main`); `app_vi.arb` và tệp sinh trùng TASK-032 (đã vào `main`). Chạy một mình, trước 090–093
**Trạng thái**: Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng phần dùng chung để bốn màn RD-60, RD-09, RD-08, RD-10 làm song song và sau này nối backend bằng cách thay repository, không sửa màn. Người dùng thấy: tab Khám phá đi qua đúng đường điều hướng mới.

**Ngoài phạm vi:** nội dung bốn màn (TASK-090 đến 093) · gọi backend thật · RD-02, 03, 04, 06, 15, 56 (mở màn chờ) · tạo bài check-in RD-50.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-61, 63, 64, 69, 70, 71: AC-KP-61.1, 61.2, 63.1, 63.2, 64.1, 64.2, 69.2, 71.1 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-08.5, R-08.7, R-12.1 |
| Design | `specs/afp-design/app/pages/rd-60-kham-pha.md`, `rd-09-bai-dang-va-binh-luan.md`, `rd-08-trang-nguoi-khac.md`, `rd-10-chuyen-duoc-chia-se.md` |
| Contract | `docs/rd-spec/api-contracts/` (nháp), schema staging `/v3/api-docs` 24/12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T089-1 — Model** theo tên field staging. Field staging chưa có để nullable và ghi rõ trong chú thích.
- **FR-T089-2 — Ba cổng** `FeedRepository`, `PeopleRepository`, `SharedTripRepository` trả `Result<T>`, chia theo file contract.
- **FR-T089-3 — Dữ liệu mẫu** `MockCommunityRepository` theo đúng quy tắc máy chủ, có trễ và có chỗ đặt lỗi cho test. Gắn ở một chỗ: `data_overrides.dart`.
- **FR-T089-4 — Trạng thái dùng chung** `communityInteractionsProvider`: thích, lưu, theo dõi, ẩn, chặn đổi ngay, lỗi thì trả lại; đổi ở một màn thì màn khác đổi theo.
- **FR-T089-5 — Điều hướng** `CommunityNavigator`: feature không import nội bộ feature khác. Màn chưa có thì mở màn chờ.

## 4. Giao diện & Trạng thái

Chưa có giao diện mới. Bốn màn là khung chờ `PlaceholderScreen`; bốn trạng thái làm ở phiếu từng màn.

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. Bảng cổng → route nằm ở chú thích `community_repository.dart`. Field ngoài staging (ảnh, tên chuyến, lượt dùng, lượt xem, bài check-in, dịch, gửi bạn bè, thêm nơi, mời, chuyến chung, thành phố đã tới, `nearby`, nhờ AI chỉnh) ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Chặn thì bỏ theo dõi luôn; bỏ chặn không theo dõi lại (AC-KP-69.2).
2. Trả lời một câu trả lời thì vào nhóm của câu gốc, một tầng.
3. Cùng `Idempotency-Key` thì không tạo bình luận thứ hai.
4. Chép chuyến lần hai trả chuyến cũ (R-08.5).
5. Bấm dồn khi lượt trước chưa xong thì bỏ qua.

## 7. Xử lý lỗi

| Tình huống | Mã | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T089-1** — WHEN bấm thích, lưu, theo dõi, ẩn hoặc chặn, THE SYSTEM SHALL đổi trạng thái ngay và trả lại như cũ nếu cổng dữ liệu báo lỗi.
- **AC-T089-2** — WHEN chặn một người, THE SYSTEM SHALL ẩn bài của người đó và bỏ theo dõi; WHEN bỏ chặn, THE SYSTEM SHALL không tự theo dõi lại.
- **AC-T089-3** — WHEN thay một cổng bằng repository thật, THE SYSTEM SHALL chỉ cần đổi dòng của cổng đó ở `data_overrides.dart`.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T089-1 | Tab nơi đang ở | `p5, p2, p6, p8, p1`, gần trước, trong 15 km |
| TC-T089-2 | Trả lời `p2.1` | `parentCommentId = p2.0` |
| TC-T089-3 | Thích khi mất mạng | Số thích về 7, trả `OfflineFailure` |
| TC-T089-4 | Chép `t1` hai lần | `isNew` lần lượt `true`, `false`, cùng `tripId` |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- A1: dữ liệu mẫu chạy ở mọi bản, kể cả prod. Phải nối backend hoặc ẩn tab trước khi phát hành (BLOCKERS B-17).
- Q2: hộp thoại "Báo cáo bài này?" không hỏi lý do nhưng máy chủ bắt buộc `reason`. Tạm gửi `offensive`; Sang chốt có thêm bước chọn lý do không.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_models.dart` — tạo mới
- `lib/core/shared/community/domain/community_repository.dart` — tạo mới
- `lib/core/shared/community/domain/community_navigator.dart` — tạo mới
- `lib/core/shared/community/data/community_mock_data.dart` — tạo mới
- `lib/core/shared/community/data/mock_community_repository.dart` — tạo mới
- `lib/core/shared/community/state/community_providers.dart` — tạo mới
- `lib/core/shared/community/state/community_interactions.dart` — tạo mới
- `lib/core/shared/community/presentation/community_widgets.dart` — tạo mới
- `lib/core/shared/community/presentation/post_card.dart` — tạo mới (khung chờ)
- `lib/core/shared/community/presentation/comment_thread.dart` — tạo mới (khung chờ)
- `lib/app/community_navigator.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/features/explore/presentation/explore_screen.dart` — tạo mới (khung chờ)
- `lib/features/post/presentation/post_screen.dart` — tạo mới (khung chờ)
- `lib/features/post/presentation/post_sheets.dart` — tạo mới (khung chờ)
- `lib/features/people/presentation/person_screen.dart` — tạo mới (khung chờ)
- `lib/features/shared_trip/presentation/shared_trip_screen.dart` — tạo mới (khung chờ)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa
- `test/support/fake_community_navigator.dart` — tạo mới
- `test/core/shared/community/community_foundation_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
