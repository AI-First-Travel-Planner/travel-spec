# TASK-170: Ảnh đại diện ở Trang chủ, bài đăng, bình luận, trang người khác

**Complexity**: S (quy trình cỡ L theo rule 11: 21 file, vượt ngưỡng 12 file của cỡ M) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-169-anh-dai-dien (2/3)
**Dependencies**: TASK-169 (blocks) — `MyProfile.avatar`, chỗ duy nhất đọc ảnh của mình · `community-api.md` v0.2 §3.1, §3.2 (contract, `signed`, đã có trên staging)
**Parallel**: no — `blocks` bởi TASK-169; trùng `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 152, 162, 164; `test/core/shared/community/remote_feed_repository_test.dart` với TASK-162, 164; `lib/core/shared/community/presentation/community_widgets.dart` với TASK-094 (đã kiểm bằng `task-collision.sh` 30/12, chỉ kể phiếu chưa có mã ở `main`). Các file chung chỉ thêm dòng
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập: lượt một NEEDS-FIX, lượt hai còn một câu ở `MASTER.md` (`Avatar`) trái phiếu; đã sửa, người chấm ghi sửa xong là PASS, không cần lượt ba. Sang chốt tách phiếu 30/12 (journal `travel-connect/docs/progress/journal/2026-12-30-phieu-anh-dai-dien.md`).

## 1. Mục đích & Phạm vi

Sau TASK-169, ảnh mới chỉ hiện ở trang của chính mình. Phiếu này cho ảnh hiện ở nơi người khác nhìn thấy và ở các chỗ app vẽ hình của mình ngoài Tài khoản.

**Trong phạm vi**
- Đọc `avatar` ở tác giả bài đăng, chuyến chia sẻ, bình luận và ở trang người khác. Các màn này đã dùng `CommunityAvatar`, chỉ thiếu dữ liệu.
- Ảnh của mình ở Trang chủ (RD-01, cạnh lời chào) và ô viết bình luận (RD-09).
- Ảnh tải lỗi thì hiện chữ tắt của tên, không hiện icon phong cảnh.

**Ngoài phạm vi**
- Thông báo, thẻ check-in của mình, dọn ảnh mẫu trong `AppState`: TASK-171.
- Người đã chặn (RD-47e): contract luôn trả `null`, giữ hình như hiện nay.
- Danh sách theo dõi (RD-36i): chưa nối, dùng `ProfileSummary` khi có phiếu.
- Trò chuyện, tìm tổng hợp: đang dùng dữ liệu mẫu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.5 (ảnh mới hiện ở mọi chỗ có hình của mình) · AC-TK-01.6 (lời chào) |
| FEATURE-LIST | F-68 (Should) |
| NFR | NFR-02, NFR-11 |
| ADR | Không có quyết định mới |
| Design | `afp-design/app/pages/rd-01-trang-chu.md`, `rd-08-trang-nguoi-khac.md`, `rd-09-bai-dang-va-binh-luan.md`, `rd-10-chuyen-duoc-chia-se.md`; `MASTER.md` `Avatar` (Δ 30/12 TASK-169); export cùng tên trong `afp-design/app/exports/screens/` |
| Contract CONSUME | `community-api.md` v0.2 §3.1 `Profile`, §3.2 `ProfileSummary` · `media-api.md` v0.1.2 §3.1 `MediaRef` · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-36 |
| **Chain** | TASK-169 (1/3) đổi, bỏ ảnh · TASK-171 (3/3) Thông báo, dọn ảnh mẫu |

## 3. Yêu cầu chức năng

- **FR-T170-1 — Ảnh tác giả.** `ProfileSummary.avatar` có thì `AuthorRef.avatar` là ảnh đó; `null` hoặc vắng thì `null` và màn hiện chữ tắt như hiện nay. Áp dụng cho mọi nơi dùng `toAuthor`: bảng tin, bài đăng, bình luận, chuyến chia sẻ, đã lưu.
- **FR-T170-2 — Trang người khác.** `Profile.avatar` có thì trang người khác hiện ảnh, kể cả hồ sơ riêng tư. Bị chặn thì máy chủ trả `null`, hiện chữ tắt.
- **FR-T170-3 — Ảnh của mình ngoài Tài khoản.** Trang chủ và ô viết bình luận lấy ảnh từ cùng hồ sơ với tab Tài khoản, qua điểm nối ở `core/di` như tên hiển thị (BUG-012). Có ảnh thì hiện ảnh kể cả khi chưa đặt tên. Chưa có ảnh, đang tải hoặc lỗi thì giữ hình như hiện nay. Đổi ảnh ở TASK-169 xong thì hai chỗ này đổi theo, không cần mở lại app.
- **FR-T170-4 — Ảnh tải lỗi.** `CommunityAvatar` không tải được ảnh thì hiện chữ tắt của tên.

## 4. Giao diện & Trạng thái

Không đổi bố cục, cỡ và vị trí. Ảnh cắt giữa trong khung tròn sẵn có.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải ảnh | Khung tròn màu nền sẵn có, không nhấp nháy |
| Rỗng (`avatar = null`) | Người khác: chữ tắt của tên. Mình ở Trang chủ: icon người. Ô viết bình luận: chữ tắt của tên, chưa có tên thì icon người, như hiện nay |
| Lỗi tải ảnh, mất mạng | Như dòng Rỗng, không báo lỗi. Bốn trạng thái của cả màn giữ nguyên |

Ảnh không có mô tả riêng cho trình đọc màn hình vì tên đứng ngay cạnh (`ExcludeSemantics` như hiện nay).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint mới, không đổi request. Chỉ đọc thêm một field trong hai schema dùng chung của các endpoint đã nối.

| Schema | Field | Kiểu | Null | App dùng |
|---|---|---|---|---|
| `ProfileSummary` (§3.2) | `avatar` | `MediaRef` | ✔ | `AuthorRef.avatar` |
| `Profile` (§3.1) | `avatar` | `MediaRef` | ✔ | `PersonProfile.avatar` |

`MediaRef` (`media-api.md` §3.1): `mediaId` UUIDv7 (không dùng) · `url` string `https` · `thumbUrl` string `https` · `width`, `height` integer (không dùng). Ảnh ≤ 56dp dùng `thumbUrl`, vắng thì `url`; ảnh trang người khác (100dp) dùng `url`, vắng thì `thumbUrl`.

## 5b. Data model & Migration

n/a: không lưu xuống máy.

## 6. Quy tắc nghiệp vụ & Biên

1. `avatar` hỏng (thiếu cả `url` và `thumbUrl`) coi như `null`, không làm hỏng cả danh sách.
2. Danh sách đã tải giữ ảnh lúc đọc; ảnh mới hiện ở lần đọc sau (kéo để tải lại, mở lại màn). Máy chủ trả tham chiếu nên lần đọc sau luôn là ảnh mới (contract §3.2).
3. Đăng xuất hoặc đổi tài khoản thì điểm nối ảnh của mình về `null` cùng lúc với tên.
4. `url`, `thumbUrl` không lưu, không log.

## 7. Xử lý lỗi

Không có mã lỗi mới: mã của các endpoint giữ như TASK-109 → 113. Lỗi tải ảnh không phải lỗi API, xử lý theo FR-T170-4.

| error_code | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. · User not found. | Như TASK-111, không đổi |

## 8. NFR liên quan

- NFR-02: §6 mục 4. NFR-11: chữ tắt không phóng theo cỡ chữ hệ thống như hiện nay.

## 9. Acceptance Criteria (EARS)

- **AC-T170-1** — WHEN tác giả của bài, chuyến chia sẻ hoặc bình luận có `avatar`, THE SYSTEM SHALL hiện ảnh đó thay chữ tắt.
- **AC-T170-2** — WHEN mở trang một người có `avatar`, kể cả hồ sơ riêng tư, THE SYSTEM SHALL hiện ảnh đó.
- **AC-T170-3** — WHEN người dùng có ảnh đại diện, THE SYSTEM SHALL hiện ảnh đó cạnh lời chào ở Trang chủ và ở ô viết bình luận.
- **AC-T170-4** — WHEN người dùng đổi hoặc bỏ ảnh rồi về Trang chủ, THE SYSTEM SHALL hiện ảnh mới hoặc hình mặc định mà không cần mở lại app.
- **AC-T170-5** — IF ảnh không tải được, THEN THE SYSTEM SHALL hiện chữ tắt của tên.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T170-1 | data | `toAuthor` với `avatar` đủ field; chỉ có `url`; `null`; vắng; thiếu cả hai URL | Ảnh theo `thumbUrl`; theo `url`; ba ca sau `null` |
| TC-T170-2 | data | Trang người khác: có `avatar`, hồ sơ riêng tư có `avatar`, bị chặn | `url`; `url`; `null` |
| TC-T170-3 | data | Bảng tin có một bài `avatar` là `{}` | Cả danh sách vẫn đọc được, bài đó không có ảnh |
| TC-T170-4 | widget | `CommunityAvatar` có ảnh; ảnh lỗi | Ảnh; chữ tắt của tên |
| TC-T170-5 | widget | Trang chủ: có ảnh; `null`; đang tải; lỗi | Ảnh; ba ca sau icon người. Lời chào không đổi |
| TC-T170-6 | widget | Ảnh của mình đổi khi Trang chủ đang mở | Trang chủ hiện ảnh mới |
| TC-T170-7 | widget | Ô viết bình luận: có ảnh; có ảnh mà chưa có tên; chưa có ảnh | Ảnh; ảnh; chữ tắt |
| TC-T170-8 | staging, có token | Đọc trang của chính mình qua `GET …/profiles/{accountId}` | `avatar` cùng có hoặc cùng `null` với `GET …/me/profile` |

SP-36 (máy thật, staging): tài khoản A đổi ảnh → về Trang chủ thấy ảnh mới → viết bình luận; tài khoản B mở bài và trang của A thấy ảnh mới; A bỏ ảnh → B tải lại thấy chữ tắt.
Giữ nguyên giá trị kỳ vọng của mọi test cũ.

## 11. Giả định & Câu hỏi mở

- A1: bài và bình luận của mình trong danh sách đã tải vẫn là ảnh cũ tới lần đọc sau (§6 mục 2). AC-KP-68.5 không nói "tức thì"; làm tức thì phải sửa từng danh sách, chưa đáng.
- A2: chưa thêm bộ nhớ đệm ảnh (cần package). Trình tải ảnh của Flutter giữ theo URL trong phiên.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/dto/community_dto.dart` — sửa (`MediaRefDto`, `ProfileSummaryDto`)
- `lib/core/shared/community/data/dto/community_dto.freezed.dart` — sửa (sinh mã)
- `lib/core/shared/community/data/dto/community_dto.g.dart` — sửa (sinh mã)
- `lib/core/shared/community/data/dto/person_profile_dto.dart` — sửa
- `lib/core/shared/community/data/dto/person_profile_dto.freezed.dart` — sửa (sinh mã)
- `lib/core/shared/community/data/dto/person_profile_dto.g.dart` — sửa (sinh mã)
- `lib/core/shared/community/data/community_mapper.dart` — sửa
- `lib/core/shared/community/data/remote_people_repository.dart` — sửa
- `lib/core/shared/community/domain/community_models.dart` — sửa (chú thích field `avatar`)
- `lib/core/shared/community/presentation/community_widgets.dart` — sửa
- `lib/core/shared/community/presentation/comment_thread.dart` — sửa
- `lib/core/di/account_display_name.dart` — sửa (thêm `accountAvatarProvider`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/profile/state/profile_display_name.dart` — sửa (thêm nguồn ảnh)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa
- `test/core/shared/community/community_mapper_test.dart` — sửa (thêm ca)
- `test/core/shared/community/remote_people_repository_test.dart` — sửa (thêm ca)
- `test/core/shared/community/remote_feed_repository_test.dart` — sửa (thêm ca)
- `test/core/shared/community/comment_thread_test.dart` — sửa (thêm ca)
- `test/features/trip_create/home_greeting_test.dart` — sửa (thêm ca)
- `test/staging/community_people_staging_test.dart` — sửa (thêm ca)
