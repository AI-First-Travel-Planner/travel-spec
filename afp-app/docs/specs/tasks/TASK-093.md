# TASK-093: RD-10 — Chuyến được chia sẻ

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (5/5) — TASK-089 nền → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu sau độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng; đã xong trước khi phiếu này bắt đầu · `community-api.md` (contract) — chạy bằng dữ liệu mẫu
**Parallel**: no — bốn phiếu 090–093 cùng thêm khoá vào `app_vi.arb` và tệp sinh ra. Mọi tệp khác rời nhau. Sang chốt chạy song song trên worktree riêng: mỗi phiếu chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`), lúc gộp giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng màn xem chuyến người khác chia sẻ, chép thành chuyến của mình và màn Nhờ AI chỉnh.

**Ngoài phạm vi:** RD-10i phương án AI chỉnh xong (máy chủ chưa nhận lịch gốc) · RD-15 video, RD-56 bản đồ (màn chờ) · nội dung bình luận (TASK-091) · mở từ link chia sẻ.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-64, FR-KP-71: AC-KP-64.1, 64.2, 64.3 (phần mở màn điền sẵn), 71.3 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-08.5, R-08.7 |
| Design | `specs/afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md`; export `rd-10-chuyen-duoc-chia-se.png`, `@states.png`; prototype `spikes/design/man-10.js` |
| Contract | `docs/rd-spec/api-contracts/` (nháp), schema staging `/v3/api-docs` 24/12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T093-1 — Xem chuyến**: ảnh, tên, ngày và chi phí nếu được xem, ba số, người đăng, hàng nút, lời kể có dịch, đếm điểm dừng theo loại.
- **FR-T093-2 — Hai kiểu xem** "Câu chuyện" (so le, đường chấm) và "Lịch trình gọn" (bảng giờ); cuối ngày trừ ngày cuối có "Nghỉ đêm".
- **FR-T093-3 — Dùng lịch này**: tấm hai lựa chọn; đã chép thì dòng đầu là "Mở chuyến đã chép".
- **FR-T093-4 — Chép nguyên lịch**: hỏi ngày đi và ngân sách (bắt buộc), số người (tuỳ chọn), rồi báo "Đã chép vào Chuyến đi của tôi".
- **FR-T093-5 — Nhờ AI chỉnh**: màn riêng điền sẵn theo chuyến gốc, 1 đến 14 ngày.
- **FR-T093-6 — Bình luận và tuỳ chọn**: nhúng `CommentThread`, `CommentComposer`; ẩn, báo cáo; bài của mình đổi nút theo RD-10k.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | `StateView` có Thử lại, vẫn có nút quay lại |
| Rỗng (`days` null) | "Chuyến này không còn lịch trình."; ẩn "Dùng lịch này" |
| Ngày trống | "Chưa có hoạt động" |
| Đang chép | Nút bận, không gửi hai lần |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Màn không gọi API. Mọi dữ liệu đi qua cổng ở `lib/core/shared/community/domain/community_repository.dart`; route của từng hàm ghi ở chú thích trong tệp đó.

Dùng: `fetchSharedTrip`, `copyTrip`, `requestAdjustment`, `translate` và trạng thái dùng chung.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Không cho xem ngày hoặc chi phí thì ẩn dòng, không ghi 0. `useCount`, `viewCount` null thì ẩn.
2. Ngày đi không trước hôm nay; ngày gốc đã qua thì để trống.
3. Tiền theo `formatVnd` (đ), không theo ký hiệu ₫ ở prototype.
4. Chi phí chia sẻ là số ước tính: ghi "Ước tính {tiền}", không ghi "Đã chi" (shared-trip.md §2.2 quy tắc 3).
5. Nhờ AI chỉnh lỗi thì giữ mọi lựa chọn đã nhập.
6. Thử lại chép giữ nguyên `Idempotency-Key`.

## 7. Xử lý lỗi

| Tình huống | Mã | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText` |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Chuyến không còn | `COMMUNITY_SHARED_TRIP_NOT_FOUND` | "Chuyến này không còn được chia sẻ", nút quay lại |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T093-1** — WHEN người đăng không cho xem ngày đi hoặc chi phí, THE SYSTEM SHALL ẩn phần đó.
- **AC-T093-2** — WHEN chép xong, THE SYSTEM SHALL báo "Đã chép vào Chuyến đi của tôi" và lần sau hiện "Mở chuyến đã chép", không hỏi lại.
- **AC-T093-3** — WHILE thiếu ngày đi hoặc ngân sách, THE SYSTEM SHALL khoá nút chép.
- **AC-T093-4** — WHEN mở Nhờ AI chỉnh, THE SYSTEM SHALL điền sẵn số ngày và nhóm người theo chuyến gốc.
- **AC-T093-5** — WHEN máy chủ chưa hỗ trợ nhờ AI chỉnh, THE SYSTEM SHALL báo "Tính năng này sẽ có ở bản sau." và giữ lựa chọn.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T093-1 | Mở `t1` | "Đà Nẵng, Hội An", 3 ngày, 21 điểm dừng, 2 người |
| TC-T093-2 | Mở `t2` | Không có dòng ngày và chi phí |
| TC-T093-3 | Đổi "Lịch trình gọn" | Cùng số ngày và nơi |
| TC-T093-4 | Chép `t1`, mở lại tấm | Snackbar đúng câu, rồi "Mở chuyến đã chép" |
| TC-T093-5 | Nhờ AI chỉnh `s1` | 4 ngày điền sẵn; bấm lên lịch báo chưa có, lựa chọn còn |
| TC-T093-6 | Mở `mine` | Không có Lưu, Theo dõi; nút "Mở lịch trình"; ngày 2 "Chưa có hoạt động" |
| TC-T093-7 | Mất mạng rồi Thử lại | Chuyến hiện |
| TC-T093-8 | Cỡ chữ 130%, rộng 360 | Không tràn |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- Q1: page spec ghi "Đã chi", contract nói đây là ước tính. Phiếu theo contract; Sang chốt nhãn cuối.
- Q2: Hoàn tác sau khi chép (RD-10g) cần xoá chuyến vừa tạo; bản này không có nút Hoàn tác.

## 12. Files to Create/Modify

- `lib/features/shared_trip/presentation/shared_trip_screen.dart` — sửa
- `lib/features/shared_trip/presentation/use_trip_sheets.dart` — tạo mới
- `lib/features/shared_trip/presentation/adjust_trip_screen.dart` — tạo mới
- `lib/features/shared_trip/presentation/widgets/shared_day_view.dart` — tạo mới
- `lib/features/shared_trip/state/shared_trip_controller.dart` — tạo mới
- `test/features/shared_trip/shared_trip_screen_test.dart` — tạo mới
- `test/features/shared_trip/use_trip_sheets_test.dart` — tạo mới
- `test/features/shared_trip/adjust_trip_screen_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
