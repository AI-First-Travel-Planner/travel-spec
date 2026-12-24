# TASK-089: Nền cộng đồng: model, cổng dữ liệu, dữ liệu mẫu, điều hướng

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (1/6) — TASK-089 nền → TASK-094 trạng thái dùng chung, phiên, tấm báo cáo → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu cuối độc lập với nhau)
**Dependencies**: none — tách từ `main` 4955272
**Parallel**: no — trùng: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 035–039, 043, 044, 086, 087, 088, 090, 091, 092, 093, 094; đã merge: 032, 051, 052) · `lib/core/di/data_overrides.dart` (TASK-030, 034, 035, 037–040, 043, 086, 094; đã merge: 028, 029, 032, 051, 083) · `lib/features/trip_create/presentation/home_screen.dart` (TASK-085; đã merge: 084) · `lib/core/design_system/tokens/app_icons.dart` (TASK-086; đã merge: 052) · khung chờ do phiếu này tạo, phiếu màn điền tiếp: `lib/features/explore/presentation/explore_screen.dart`, `lib/core/shared/community/presentation/post_card.dart` (TASK-090), `lib/features/post/presentation/post_screen.dart`, `lib/features/post/presentation/post_sheets.dart`, `lib/core/shared/community/presentation/comment_thread.dart` (TASK-091), `lib/features/people/presentation/person_screen.dart` (TASK-092), `lib/features/shared_trip/presentation/shared_trip_screen.dart` (TASK-093) · `lib/core/shared/community/state/community_providers.dart`, `lib/core/shared/community/presentation/community_widgets.dart`, `test/core/shared/community/community_foundation_test.dart` (TASK-094, làm sau). Chạy trước 090–094. Phần đã merge không chặn. Phiếu chưa làm: ai merge sau thì rebase, giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Quy trình cỡ L (rule 11). Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng phần dùng chung để bốn màn RD-60, RD-09, RD-08, RD-10 làm song song và sau này nối backend bằng cách thay repository, không sửa màn. Người dùng thấy: tab Khám phá đi qua đúng đường điều hướng mới.

**Ngoài phạm vi:** nội dung bốn màn (TASK-090 đến 093) · trạng thái dùng chung, phiên, tấm báo cáo (TASK-094) · gọi backend thật · RD-02, 03, 04, 06, 15, 56 (mở màn chờ) · tạo bài check-in RD-50.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59, 61, 63, 64, 69, 70, 71, 78: AC-KP-61.1, 61.2, 63.1, 63.2, 64.1, 64.2 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-08.5, R-08.7, R-12.1 |
| Design | `specs/afp-design/app/pages/rd-60-kham-pha.md`, `rd-09-bai-dang-va-binh-luan.md`, `rd-08-trang-nguoi-khac.md`, `rd-10-chuyen-duoc-chia-se.md` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (`registry.md`: impl) §2.1–2.4, §2.6–2.10, §3, §4; schema staging `/v3/api-docs` đọc 24/12. `docs/rd-spec/api-contracts/` (nháp) chỉ để biết phần sẽ có |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T089-1 — Model** theo tên field staging. Field staging chưa có để nullable và ghi rõ trong chú thích.
- **FR-T089-2 — Ba cổng** `FeedRepository`, `PeopleRepository`, `SharedTripRepository` trả `Result<T>`, chia theo file contract.
- **FR-T089-3 — Dữ liệu mẫu** `MockCommunityRepository` theo đúng quy tắc máy chủ, có trễ và có chỗ đặt lỗi cho test. Gắn ở một chỗ: `data_overrides.dart`.
- **FR-T089-4 — Điều hướng** `CommunityNavigator`: feature không import nội bộ feature khác. Màn chưa có thì mở màn chờ.

## 4. Giao diện & Trạng thái

Chưa có giao diện mới. Bốn màn là khung chờ `PlaceholderScreen`; bốn trạng thái làm ở phiếu từng màn.

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. Bảng cổng → route nằm ở chú thích `community_repository.dart`.

| Model | Theo contract v0.1.3 | Null | Ngoài contract, để nullable hoặc rỗng |
|---|---|---|---|
| `AuthorRef` | §3.2 `accountId`, `displayName`, `username`, `isFollowing` | `username` | `avatar` |
| `PersonProfile` | §3.1 các field, `isPrivate` từ `profileVisibility` | `username`, `bio`, ba số đếm | `avatar` |
| `SharedTripSummary` | §3.5 `id`, `author`, `isMine`, `caption`, `destinationNames` (từ `destinations[].name`), `dayCount`, `activityCount`, `travelerCount`, `startDate`, `endDate`, `totalCostVnd` và `isCostIncomplete` (từ `costEstimate`), `stopCounts` (từ `stopCountsByType`), `likeCount`, `commentCount`, `isLiked`, `isSaved`, `copiedTripId`, `publishedAt` | `caption`, `travelerCount`, `startDate`, `endDate`, `totalCostVnd`, `copiedTripId` | `photos`, `useCount`, `viewCount`, `sourceLanguage` |
| `SharedTripDetail`, `SharedDay`, `SharedActivity` | §3.4 `itinerary.days[]`: `dayIndex`, `date`, `activities[]` với `startTime`, `endTime`, `place` | `days`, `date`, `endTime` | `lodgingName`, `photo` |
| `PostComment` | §3.6 các field | `parentCommentId` | — |
| `SharedTripPost` | §3.8 `FeedItem` `kind = shared_trip` | — | — |
| `CheckinPost`, `PostPlace`, `FourRatings` | Chưa có (§1.2, v0.2) | — | Cả lớp |
| `TripPick`, `SendTarget`, `TogetherTrip` | Chưa có | — | Cả lớp |

Phần ngoài contract không parse từ máy chủ; đề xuất và lý do ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`. Căn cứ: §1.2 của contract nói bài check-in chờ ADR ảnh, gửi bài chờ chat, tự dịch (FR-KP-78) cần CR.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Trả lời một câu trả lời thì vào nhóm của câu gốc, một tầng.
2. Cùng `Idempotency-Key` thì không tạo bình luận thứ hai.
3. Chép chuyến lần hai trả chuyến cũ (R-08.5).
4. Dữ liệu mẫu trả `messageVi` đúng câu ở contract §4.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText`: có `messageVi` thì hiện nguyên câu, không thì "Chưa làm được. Bạn thử lại nhé." |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T089-3** — WHEN thay một cổng bằng repository thật, THE SYSTEM SHALL chỉ cần đổi dòng của cổng đó ở `data_overrides.dart`.
- **AC-T089-4** — WHEN người đăng không cho xem ngày hoặc chi phí, THE SYSTEM SHALL trả `null` ở cổng dữ liệu, không trả 0.
- **AC-T089-5** — WHEN chép lại chuyến đã chép, THE SYSTEM SHALL trả chuyến cũ, không tạo bản thứ hai.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T089-1 | Tab nơi đang ở | `p5, p2, p6, p8, p1`, gần trước, trong 15 km |
| TC-T089-2 | Trả lời `p2.1` | `parentCommentId = p2.0` |
| TC-T089-5 | Đọc chuyến `mine` | Ngày và chi phí `null` |
| TC-T089-4 | Chép `t1` hai lần | `isNew` lần lượt `true`, `false`, cùng `tripId` |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- A1: dữ liệu mẫu chạy ở mọi bản, kể cả prod. Phải nối backend hoặc ẩn tab trước khi phát hành (BLOCKERS B-17).
- A2: AC-T089-1, 2 và TC-T089-3 cũ chuyển nguyên văn sang TASK-094 (AC-T094-1, 2, TC-T094-1), ba mã cũ bỏ trống khi tách phiếu cho vừa trần 24 file.
- A3: contract cho `displayName` của hồ sơ và `publishedAt` là `null`; model đang bắt buộc. Phiếu nối backend đổi tên trống thành "Người dùng" và xử lý ngày trống.
- Thư mục `lib/features/{explore,people,post,shared_trip}` chưa có trong bảng của rule 03; tên theo cách chia feature hiện có, Mobile TL bổ sung bảng.
- Contract §1.3: bình luận và bài công khai chỉ mở cho người dùng khi đã có hàng chờ xử lý báo cáo. Bật thật là việc của phiếu nối backend, tách riêng (BLOCKERS B-17).

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_models.dart` — tạo mới
- `lib/core/shared/community/domain/community_repository.dart` — tạo mới
- `lib/core/shared/community/domain/community_navigator.dart` — tạo mới
- `lib/core/shared/community/data/community_mock_data.dart` — tạo mới
- `lib/core/shared/community/data/mock_community_repository.dart` — tạo mới
- `lib/core/shared/community/state/community_providers.dart` — tạo mới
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
- `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md` — tạo mới
