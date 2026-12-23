# TASK-027: RD-39 Cài đặt, khối tài khoản hiện tên hiển thị thật từ hồ sơ

**Complexity**: XS · **Nhóm việc**: Must còn lại · **Estimate**: ~2h · **Session**: 1 Claude Code session (cùng phiên TASK-016, TASK-014, Sang chốt 22/12, `00-authority` §C)
**Chain**: none
**Dependencies**: TASK-016 (blocks) — dùng `myProfileControllerProvider` và `FakeProfileRepository` của TASK-016 (PR #26, chưa merge) · TASK-014 (file) — cùng `test/settings_screen_test.dart`; phiếu này làm trên nhánh `app/feat/task-014` (PR #27) · `community-api.md` v0.1.3 (contract, đã pin, `signed`, `impl` trên staging) — test chạy bằng repository giả
**Parallel**: no — đụng `lib/features/profile/presentation/settings_screen.dart` với TASK-012, TASK-015, TASK-018 · `test/settings_screen_test.dart` với TASK-012, TASK-014, TASK-015, TASK-018 (đã kiểm bằng `task-collision.sh`, kết quả ở cuối phiếu). Chỉ đổi khối tài khoản; làm nối tiếp trên nhánh TASK-014

## 1. Mục đích & Phạm vi

Sang chốt ngày 22/12/2026: khối tài khoản ở Cài đặt phải hiện tên thật của tài khoản, không còn tên mẫu "Hoài An".

Hiện khối tài khoản ở đầu RD-39 lấy tên từ `AppState.me.name`, là dữ liệu mẫu trong bộ nhớ. Sau TASK-016, Trang cá nhân (RD-36) đã đọc tên thật từ máy chủ, nên hai màn liền nhau hiện hai tên khác nhau. Phiếu này cho khối tài khoản dùng chung tên với Trang cá nhân.

**Trong phạm vi**
- Dòng tên trong khối tài khoản lấy `displayName` từ hồ sơ của Trang cá nhân (`myProfileControllerProvider`, TASK-016).
- Tên `null` hiện "Người dùng"; đang tải hoặc lỗi thì ẩn dòng tên, phần còn lại của khối vẫn hiện.

**Ngoài phạm vi**
- Ảnh đại diện: contract chưa có, giữ ảnh chọn trên máy như hiện nay.
- Email, cách đăng nhập, nhãn "Đã xác minh", dải nhắc: giữ nguồn hiện tại (TASK-012, TASK-018).
- Đọc lại `GET /account/me` để lấy tên: Sang chốt không dùng (journal).
- Bỏ `MeProfile.name` khỏi `AppState`: còn chỗ khác dùng (avatar chữ cái, test cũ); để phiếu dọn dữ liệu mẫu sau.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-KP-68 (Mô tả: trang cá nhân có tên, ảnh đại diện). PRD không có FR riêng cho khối tài khoản ở Cài đặt; khối này hiện cùng tên với RD-36 |
| Design | `specs/afp-design/app/pages/rd-39-cai-dat.md` (sửa ở 8923b39): mục Bố cục "Khối tài khoản", bảng Dữ liệu hiển thị dòng "Tên hiển thị" · export `exports/screens/rd-39-cai-dat.png` |
| Contract CONSUME | `community-api.md` **v0.1.3** §2.1, §3.1 (`displayName` = tên của tài khoản) · `account-api.md` v1.2 §3.1 (`Account.displayName`, cùng một tên) · không thêm lời gọi mới |
| Consumer | `afp-app` |
| Kiến trúc | Rule 03: `settings_screen.dart` và `myProfileControllerProvider` cùng feature `profile`. Cài đặt chỉ mở từ Trang cá nhân (`me_screen.dart`), nên dùng chung bản controller đang sống, không gọi thêm |
| Quyết định | `docs/progress/journal/2026-12-22-task-027-the-tai-khoan-cai-dat.md` |
| Chain | none |

## 3. Yêu cầu chức năng

- **FR-T027-1 · Tên từ hồ sơ.** Khối tài khoản hiện `displayName` của hồ sơ (TASK-016). `displayName` `null` thì hiện "Người dùng" (`L10n.meUnnamed`, giống RD-36).
- **FR-T027-2 · Đang tải, lỗi.** Hồ sơ đang tải hoặc lỗi thì ẩn dòng tên; ảnh, email, cách đăng nhập, nhãn xác minh vẫn hiện như cũ (page RD-39: "Khối tài khoản dùng dữ liệu đã có từ lúc khởi động").
- **FR-T027-3 · Theo kịp RD-36.** Lưu tên mới ở RD-36 rồi mở Cài đặt thì khối tài khoản hiện tên mới, không cần mở lại app.

## 4. Giao diện & Trạng thái

Màn `SettingsScreen` (RD-39), chỉ khối tài khoản.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Ẩn dòng tên; ảnh, email, cách đăng nhập hiện |
| Rỗng (`displayName` null) | "Người dùng" |
| Lỗi | Ẩn dòng tên, không hiện câu lỗi trong khối (lỗi đã hiện ở RD-36 phía sau, có Thử lại ở đó) |
| Mất mạng | Như Lỗi |
| Có tên | Tên hiển thị, một dòng, cắt "…" khi dài |

## 5. Giao diện tích hợp & Dữ liệu

Không có lời gọi mới. Đọc `MyProfile.displayName` từ `myProfileControllerProvider` (TASK-016), nguồn là `GET /api/app/v1/community/me/profile` → `Profile.displayName` (string, nullable, 1–50 ký tự).

## 5b. Data model & Migration

n/a — không lưu gì mới.

## 6. Quy tắc nghiệp vụ & Biên

- Cài đặt được đẩy lên trên Trang cá nhân, nên `myProfileControllerProvider` (autoDispose) vẫn sống, dùng chung bản đã tải.
- Không log tên (PII, account-api §3.1).
- Đăng xuất: màn bị gỡ, controller bị bỏ như TASK-016.

## 7. Xử lý lỗi

Không có mã lỗi mới. Lỗi đọc hồ sơ (`ServerFailure`, `OfflineFailure`, `ApiFailure`) chỉ làm ẩn dòng tên ở khối tài khoản.

## 8. NFR liên quan

- Rule 04: chữ 130% ở 360×800 không tràn (test sẵn có ở `settings_screen_test.dart` giữ nguyên).
- Coverage nhóm "Hồ sơ và xoá tài khoản" giữ ≥85%.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN hồ sơ có `displayName` THE SYSTEM SHALL hiện tên đó ở khối tài khoản của Cài đặt, không hiện tên mẫu.
- **AC-02** WHEN `displayName` là `null` THE SYSTEM SHALL hiện "Người dùng".
- **AC-03** WHILE hồ sơ đang tải hoặc đọc lỗi THE SYSTEM SHALL ẩn dòng tên và vẫn hiện email, cách đăng nhập của khối tài khoản.
- **AC-04** WHEN người dùng lưu tên mới ở RD-36 rồi mở Cài đặt THE SYSTEM SHALL hiện tên mới ở khối tài khoản.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Cài đặt với hồ sơ "Bình" | Khối tài khoản có "Bình", không có "Hoài An" | AC-01 | SP-12 |
| TC-02 | Hồ sơ `displayName` null | "Người dùng" | AC-02 | — |
| TC-03 | Hồ sơ đang tải (cổng chờ), rồi lỗi máy chủ | Không có dòng tên; email vẫn hiện | AC-03 | — |
| TC-04 | Trang cá nhân → Sửa hồ sơ, đổi tên "Bình mới" → Lưu → bánh răng Cài đặt | Khối tài khoản có "Bình mới" | AC-04 | SP-12 |
| TC-05 | Toàn suite, chữ 130% các cỡ màn (test sẵn có) | Không tràn, không hồi quy | — | — |

SP-12 thêm vào `TEST_PLAN.md`.

## 11. Giả định & Câu hỏi mở

- **A1** Cài đặt chỉ mở từ Trang cá nhân. Nếu sau này mở từ chỗ khác, controller sẽ tự đọc hồ sơ (một lời gọi), vẫn đúng.
- **A2** `MeProfile.name` còn trong `AppState` cho phần chưa nối; dọn ở phiếu sau.

## 12. Files to Create/Modify

- `lib/features/profile/presentation/settings_screen.dart` — sửa
- `test/features/profile/presentation/settings_account_card_test.dart` — tạo mới
- `test/settings_screen_test.dart` — sửa
- `test/settings_row_alignment_test.dart` — sửa (chỉ thêm `ProviderScope` khi dựng Cài đặt)
- `test/privacy_delete_test.dart` — sửa (chỉ thêm `ProviderScope` khi dựng Cài đặt)
- `specs/afp-app/docs/specs/TEST_PLAN.md` — sửa

**Kết quả `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-027`:**

```
# File TASK-027 đụng chung với task khác (nhóm việc Must còn lại)
- test/settings_screen_test.dart → TASK-012 TASK-014 TASK-015 TASK-018 TASK-027
- lib/features/profile/presentation/settings_screen.dart → TASK-012 TASK-015 TASK-018 TASK-027
- .claude/skills/_shared/task-collision.sh → TASK-004 TASK-014 TASK-027
- specs/afp-app/docs/specs/TEST_PLAN.md → TASK-014 TASK-027
```

Dòng `task-collision.sh` là do chính dòng lệnh này nằm trong §12, không phải file sửa. `TEST_PLAN.md` đụng TASK-014: làm nối tiếp trên nhánh TASK-014, chỉ thêm dòng SP-12 sau SP-10.
