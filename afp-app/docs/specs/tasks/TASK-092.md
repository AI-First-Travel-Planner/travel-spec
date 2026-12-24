# TASK-092: RD-08 — Trang người khác

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (4/5) — TASK-089 nền → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu sau độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng; đã xong trước khi phiếu này bắt đầu · `community-api.md` (contract) — chạy bằng dữ liệu mẫu
**Parallel**: no — bốn phiếu 090–093 cùng thêm khoá vào `app_vi.arb` và tệp sinh ra. Mọi tệp khác rời nhau. Sang chốt chạy song song trên worktree riêng: mỗi phiếu chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`), lúc gộp giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng trang của một người: giới thiệu, theo dõi, chuyến chung, thành phố đã tới, bài công khai; mời, ẩn, chặn, báo cáo.

**Ngoài phạm vi:** RD-03 (nút Nhắn tin mở màn chờ) · bản đồ lớn RD-08f (`VisitedMap` thuộc feature `profile`, xem Q1) · nội dung `PostCard` (TASK-090).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-69, 70, 71: AC-KP-69.2, 70.1, 70.2, 71.1 đến 71.3 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1, R-12.2 |
| Design | `specs/afp-design/app/pages/rd-08-trang-nguoi-khac.md`; export `rd-08-trang-nguoi-khac.png`, `@states.png`; prototype `spikes/design/man-08.js` |
| Contract | `docs/rd-spec/api-contracts/` (nháp), schema staging `/v3/api-docs` 24/12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T092-1 — Đầu trang**: tên, @tên người dùng, ảnh, giới thiệu, "Đang theo dõi bạn", số người theo dõi, lượt thích; nút Theo dõi và Nhắn tin.
- **FR-T092-2 — Chuyến chung và thành phố đã tới**: thẻ "Đi cùng bạn" hoặc "Từng đi cùng bạn"; "Đã tới {n} thành phố" kèm danh sách tên.
- **FR-T092-3 — Bài**: ba thẻ Tất cả, Check-in {n}, Chuyến đi {n}; check-in dùng `PostCard`, chuyến dùng thẻ ba số.
- **FR-T092-4 — Mời vào chuyến**: tấm chọn chuyến, khoá chuyến đã tham gia hoặc đã mời, Hoàn tác.
- **FR-T092-5 — Ẩn, chặn, bỏ chặn, báo cáo** theo page spec; báo cáo chọn một trong bốn lý do, chạm là gửi.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | `StateView` có Thử lại, vẫn có nút quay lại |
| Chưa có bài công khai | Nhân vật, câu theo việc đã theo dõi hay chưa |
| Thẻ rỗng | "{tên} chưa chia sẻ check-in nào." hoặc "… chuyến đi nào." |
| Đã chặn | Thanh trên, ảnh, "Bạn đã chặn {tên}", nút Bỏ chặn |
| Tài khoản riêng tư | Ẩn số đếm và giới thiệu, ghi "Tài khoản riêng tư" |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Màn không gọi API. Mọi dữ liệu đi qua cổng ở `lib/core/shared/community/domain/community_repository.dart`; route của từng hàm ghi ở chú thích trong tệp đó.

Dùng: `fetchProfile`, `fetchPosts`, `fetchVisitedCities`, `fetchTripsTogether`, `setFollowing`, `setAuthorHidden`, `setBlocked`, `report`, `fetchTripsToInvite`, `inviteToTrip`, `cancelInvite`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Số người theo dõi đổi theo nút, `null` thì ẩn.
2. Chỉ phần hồ sơ lỗi mới làm hỏng cả trang; chuyến chung hoặc thành phố lỗi thì ẩn mục đó.
3. Đã chặn thì menu chỉ còn Báo cáo.
4. Hộp thoại chặn thêm "Chuyến đang đi chung vẫn giữ nguyên." khi có chuyến chung chưa đi xong.
5. Bài đã ẩn riêng lẻ không hiện; ẩn mọi bài của người này chỉ tác động bảng tin, trang vẫn hiện bài.

## 7. Xử lý lỗi

| Tình huống | Mã | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Người không còn | `COMMUNITY_PROFILE_NOT_FOUND` | "Không tìm thấy người này", nút quay lại |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T092-1** — WHEN chặn một người, THE SYSTEM SHALL bỏ theo dõi, chỉ hiện trang đã chặn và báo "Đã chặn {tên}".
- **AC-T092-2** — WHEN bỏ chặn, THE SYSTEM SHALL hiện lại trang ở trạng thái chưa theo dõi.
- **AC-T092-3** — WHEN mời vào chuyến, THE SYSTEM SHALL báo "Đã mời {tên} vào chuyến {thành phố}" và khoá dòng đó ở lần mở sau.
- **AC-T092-4** — WHEN báo cáo, THE SYSTEM SHALL gửi đúng lý do đã chọn và báo "Đã gửi báo cáo".

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T092-1 | Mở Minh Anh | 128 người theo dõi, "Đang theo dõi bạn", "Đi cùng bạn" |
| TC-T092-2 | Theo dõi | 129, nút "Đang theo dõi"; bấm lại về 128 |
| TC-T092-3 | Chặn rồi bỏ chặn khi đang theo dõi | Trang trở lại, nút "Theo dõi" |
| TC-T092-4 | Mở Lan Chi | "Chưa có bài công khai" |
| TC-T092-5 | Mời Nam Phong vào Đà Lạt | Snackbar đúng câu, mở lại thấy "Đã mời, đang chờ trả lời" |
| TC-T092-6 | Báo cáo, chọn quảng cáo | Cổng nhận `spam` |
| TC-T092-7 | Mất mạng rồi Thử lại | Trang hiện |
| TC-T092-8 | Cỡ chữ 130%, rộng 360 | Không tràn |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- Q1: bản đồ Việt Nam đang nằm trong feature `profile`, chưa dùng chung được. Phiếu này hiện danh sách tên thành phố, chưa có bản đồ và nút "Mở bản đồ lớn". Đưa `VisitedMap` lên `core` là việc riêng, chờ Sang chốt.

## 12. Files to Create/Modify

- `lib/features/people/presentation/person_screen.dart` — sửa
- `lib/features/people/presentation/person_sheets.dart` — tạo mới
- `lib/features/people/presentation/widgets/shared_trip_tile.dart` — tạo mới
- `lib/features/people/state/person_controller.dart` — tạo mới
- `test/features/people/person_screen_test.dart` — tạo mới
- `test/features/people/person_sheets_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
