# TASK-093: RD-10 — Chuyến được chia sẻ

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-089-cong-dong (6/6) — TASK-089 nền → TASK-094 trạng thái dùng chung, phiên, tấm báo cáo → TASK-090 RD-60 · TASK-091 RD-09 · TASK-092 RD-08 · TASK-093 RD-10 (bốn phiếu cuối độc lập với nhau)
**Dependencies**: TASK-089 (blocks) — model, cổng dữ liệu, dữ liệu mẫu, lớp điều hướng · TASK-094 (blocks) — `communityInteractionsProvider`, `showReportSheet` · `community-api.md` v0.1.3 (contract, đã có trên staging) — chạy bằng dữ liệu mẫu theo lời Sang
**Parallel**: no — trùng: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 035–039, 043, 044, 086, 087, 088, 089, 090, 091, 092, 094; đã merge: 032, 051, 052) · `lib/features/shared_trip/presentation/shared_trip_screen.dart` (TASK-089, làm trước). Sang chốt mỗi màn một phần việc riêng nên bốn phiếu 090–093 vẫn chạy cùng lúc trên worktree riêng, chèn khoá ngay sau mốc của mình (`exploreTitle`, `postTitle`, `personTitle`, `sharedTripTitle`). Phần đã merge không chặn. Phiếu chưa làm: ai merge sau thì rebase, giữ cả hai bên rồi chạy lại `flutter gen-l10n`
**Trạng thái**: Quy trình cỡ L (rule 11). Sang chốt 24/12/2026: viết phiếu rồi code UI cho RD-60, RD-09, RD-08, RD-10, được dùng dữ liệu mẫu, mỗi màn một phần việc riêng, mục tiêu là nối backend dễ.

## 1. Mục đích & Phạm vi

Dựng màn xem chuyến người khác chia sẻ, chép thành chuyến của mình và màn Nhờ AI chỉnh.

**Ngoài phạm vi:** RD-10i phương án AI chỉnh xong (máy chủ chưa nhận lịch gốc) · RD-15 video, RD-56 bản đồ (màn chờ) · nội dung bình luận (TASK-091) · mở từ link chia sẻ · AC-KP-64.4 (chuyến khác đang có lượt AI thì vẫn chạy) làm cùng phiếu nối RD-10i; bản này không chặn và không báo gì về chuyến khác.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-59 (lưu), 63 (thích, bình luận), 64, 69 (theo dõi), 71, 78: AC-KP-64.1, 64.2, 64.3 (phần mở màn điền sẵn), 71.3, 78.1 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, UF-12, R-08.5, R-08.7 |
| Design | `specs/afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md`; export `rd-10-chuyen-duoc-chia-se.png`, `@states.png`; prototype `spikes/design/man-10.js` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (`registry.md`: impl) §2.2–2.4, §2.6, §2.8–2.10, §3.4, §4; schema staging `/v3/api-docs` đọc 24/12. `docs/rd-spec/api-contracts/` (nháp) chỉ để biết phần sẽ có |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T093-1 — Xem chuyến**: ảnh, tên, ngày và chi phí nếu được xem, chi phí còn thiếu thì thêm nhãn "Ước tính chưa đủ", ba số, người đăng, hàng nút, lời kể có dịch, đếm điểm dừng theo loại.
- **FR-T093-2 — Hai kiểu xem** "Câu chuyện" (so le, đường chấm) và "Lịch trình gọn" (bảng giờ); cuối ngày trừ ngày cuối có "Nghỉ đêm".
- **FR-T093-3 — Dùng lịch này**: tấm hai lựa chọn; đã chép thì dòng đầu là "Mở chuyến đã chép".
- **FR-T093-4 — Chép nguyên lịch**: hỏi ngày đi và ngân sách (bắt buộc), số người (tuỳ chọn), rồi báo "Đã chép vào Chuyến đi của tôi".
- **FR-T093-5 — Nhờ AI chỉnh**: màn riêng điền sẵn theo chuyến gốc, 1 đến 14 ngày.
- **FR-T093-6 — Bình luận và tuỳ chọn**: nhúng `CommentThread`, `CommentComposer`; ẩn, báo cáo có chọn lý do (AC-KP-71.3); bài của mình đổi nút theo RD-10k.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | `StateView` có Thử lại, vẫn có nút quay lại |
| Rỗng (`days` null) | "Chuyến này không còn lịch trình."; ẩn "Dùng lịch này" |
| Chi phí còn thiếu (`costEstimate.isIncomplete`) | "Ước tính {tiền}" kèm "Ước tính chưa đủ" (MASTER §7) |
| Chép khi thiếu ô | Nút mờ vẫn bấm được; cuộn tới ô thiếu đầu tiên, "Chọn ngày đi." và "Nhập ngân sách cả chuyến." dưới từng ô (MASTER §5) |
| Ngày trống | "Chưa có hoạt động" |
| Đang chép | Nút bận, không gửi hai lần |

Màu, chữ, khoảng cách, icon lấy từ token và `AppIcons`; không chép mã màu từ ảnh export. Vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ ở bề rộng 360.

## 5. Giao diện tích hợp & Dữ liệu

Màn không gọi API. Mọi dữ liệu đi qua cổng ở `lib/core/shared/community/domain/community_repository.dart`; route của từng hàm ghi ở chú thích trong tệp đó.

Dùng: `fetchSharedTrip`, `copyTrip`, `requestAdjustment`, `translate` và trạng thái dùng chung.

Ngoài contract v0.1.3: `requestAdjustment`, `translate`, ảnh, `useCount`, `viewCount`, chỗ nghỉ từng đêm (contract §1.2). Chỉ chạy bằng dữ liệu mẫu, ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái mẫu chỉ sống trong phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Không cho xem ngày hoặc chi phí thì ẩn dòng, không ghi 0. `useCount`, `viewCount` null thì ẩn.
2. Ngày đi không trước hôm nay; ngày gốc đã qua thì để trống.
3. Tiền theo `formatVnd` (đ), không theo ký hiệu ₫ ở prototype.
4. Chi phí chia sẻ là số ước tính: ghi "Ước tính {tiền}", không ghi "Đã chi" (shared-trip.md §2.2 quy tắc 3).
5. Nhờ AI chỉnh lỗi thì giữ mọi lựa chọn đã nhập.
6. Thử lại chép giữ nguyên `Idempotency-Key`.
7. `isCostIncomplete` đúng thì luôn hiện nhãn thiếu, không bỏ nhãn chỉ vì đã có tổng tiền.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ lúc tải | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Thao tác lỗi (thích, lưu, theo dõi, ẩn, gửi…) | mọi `Failure` | Trả lại trạng thái cũ, snackbar `communityFailureText`: có `messageVi` thì hiện nguyên câu, không thì "Chưa làm được. Bạn thử lại nhé." |
| Việc máy chủ chưa có | `UnsupportedFailure` | "Tính năng này sẽ có ở bản sau." |
| Chuyến không còn | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) | Cả màn: "Không tìm thấy chuyến đi được chia sẻ.", nút quay lại |
| Chuyến hết lịch trình lúc chép | `COMMUNITY_COPY_NO_ITINERARY` (409) | Dưới biểu mẫu: "Chuyến này chưa có lịch trình để chép." |
| Chép chuyến của mình | `COMMUNITY_COPY_OWN_TRIP` (422) | Dưới biểu mẫu: "Đây là chuyến của bạn." (app đã ẩn nút ở chuyến của mình) |
| Ngày đi đã qua, ngân sách, số người sai | `TRIP_VALIDATION_FAILED` (422), lỗi từng ô ở `details.fieldErrors` (vd `TRIP_START_DATE_IN_PAST`) | Đích: câu của từng ô dưới đúng ô, giữ mọi ô đã nhập. Bản dữ liệu mẫu mới hiện câu chung dưới biểu mẫu (§11 A2) |
| Theo dõi người đang chặn | `COMMUNITY_BLOCKED` (409) | Snackbar "Bạn đã chặn người này. Bỏ chặn để tiếp tục." |
| Nội dung bị báo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | Snackbar "Không tìm thấy nội dung cần báo cáo." |

## 8. NFR liên quan

NFR-02 (không log nội dung bài, bình luận, tên) · NFR-10 (4 trạng thái) · rule 04 Accessibility.

## 9. Acceptance Criteria (EARS)

- **AC-T093-1** — WHEN người đăng không cho xem ngày đi hoặc chi phí, THE SYSTEM SHALL ẩn phần đó.
- **AC-T093-2** — WHEN chép xong, THE SYSTEM SHALL báo "Đã chép vào Chuyến đi của tôi" và lần sau hiện "Mở chuyến đã chép", không hỏi lại.
- **AC-T093-3** — WHILE thiếu ngày đi hoặc ngân sách, THE SYSTEM SHALL để nút chép mờ nhưng bấm được; bấm thì cuộn tới ô thiếu đầu tiên, báo lỗi dưới từng ô thiếu và không gửi.
- **AC-T093-4** — WHEN mở Nhờ AI chỉnh, THE SYSTEM SHALL điền sẵn số ngày và nhóm người theo chuyến gốc.
- **AC-T093-5** — WHEN máy chủ chưa hỗ trợ nhờ AI chỉnh, THE SYSTEM SHALL báo "Tính năng này sẽ có ở bản sau." và giữ lựa chọn.
- **AC-T093-6** — WHEN báo cáo chuyến, THE SYSTEM SHALL bắt chọn một trong bốn lý do rồi mới gửi.
- **AC-T093-7** — WHERE chi phí ước tính còn thiếu khoản, THE SYSTEM SHALL hiện "Ước tính chưa đủ" cạnh số tiền.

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
| TC-T093-9 | Mở `s5` (chi phí thiếu) và `t1` (đủ) | `s5`: "Ước tính 2.850.000 đ" và "Ước tính chưa đủ"; `t1`: không có nhãn |
| TC-T093-10 | Bấm "Chép lịch này" khi chưa có ngày và ngân sách | Hai câu lỗi dưới hai ô, thấy ô ngày, cổng không nhận lệnh chép |

Lớp test: widget và unit, `flutter_test`. TEST_PLAN chưa có SP-* cho cộng đồng; bổ sung khi nối backend.

## 11. Giả định & Câu hỏi mở

- Q1: page spec ghi "Đã chi", contract nói đây là ước tính. Phiếu theo contract; Sang chốt nhãn cuối.
- Q2: khác RD-10g: chép xong ở lại màn và báo snackbar, chưa mở chuyến mới, chưa có Hoàn tác. Lý do: mã chuyến của dữ liệu mẫu không có trên máy chủ, còn Hoàn tác cần xoá chuyến vừa tạo. Làm theo RD-10g khi nối backend; Sang chốt có chấp nhận tạm như vậy không.
- A1: page spec RD-10 vẽ hộp thoại xác nhận báo cáo; phiếu theo AC-KP-71.3 (chọn lý do). Page spec cần sửa theo.
- A2: đưa `fieldErrors` về dưới từng ô làm khi nối backend, đã ghi ở HANDOFF. Lịch chọn ngày đã khoá ngày trước hôm nay, ô thiếu đã báo tại chỗ.
- Thư mục `lib/features/{explore,people,post,shared_trip}` chưa có trong bảng của rule 03; tên theo cách chia feature hiện có, Mobile TL bổ sung bảng.
- Contract §1.3: bình luận và bài công khai chỉ mở cho người dùng khi đã có hàng chờ xử lý báo cáo. Bật thật là việc của phiếu nối backend, tách riêng (BLOCKERS B-17).

## 12. Files to Create/Modify

- `lib/features/shared_trip/presentation/shared_trip_screen.dart` — sửa
- `lib/features/shared_trip/presentation/use_trip_sheets.dart` — tạo mới
- `lib/features/shared_trip/presentation/adjust_trip_screen.dart` — tạo mới
- `lib/features/shared_trip/presentation/widgets/shared_day_view.dart` — tạo mới
- `lib/features/shared_trip/state/shared_trip_controller.dart` — tạo mới
- `lib/core/widgets/app_button.dart` — sửa (thêm `dimmed`)
- `test/features/shared_trip/shared_trip_screen_test.dart` — tạo mới
- `test/features/shared_trip/use_trip_sheets_test.dart` — tạo mới
- `test/features/shared_trip/adjust_trip_screen_test.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
