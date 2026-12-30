# TASK-171: Ảnh người gửi trong Thông báo, dọn ảnh đại diện mẫu

**Complexity**: S (quy trình cỡ L theo rule 11: 14 file, vượt ngưỡng 12 file của cỡ M) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-169-anh-dai-dien (3/3)
**Dependencies**: TASK-170 (blocks) — `MediaRefDto`, `accountAvatarProvider`, chữ tắt khi ảnh lỗi · `notification-api.md` v0.1.1 §3.1 (contract, `signed`, đã có trên staging)
**Parallel**: no — `blocks` bởi TASK-170; trùng `lib/features/notifications/presentation/notifications_screen.dart` với TASK-155; `lib/features/profile/presentation/me_screen.dart` với TASK-169 (đã kiểm bằng `task-collision.sh` 30/12, chỉ kể phiếu chưa có mã ở `main`)
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập: lượt một PASS, lượt hai còn một câu ở `MASTER.md` (`Avatar`) trái phiếu; đã sửa, người chấm ghi sửa xong là PASS, không cần lượt ba. Sang chốt tách phiếu 30/12 (journal `travel-connect/docs/progress/journal/2026-12-30-phieu-anh-dai-dien.md`).

## 1. Mục đích & Phạm vi

Design RD-05 vẽ ảnh người gửi ở dòng thông báo, app đang vẽ icon vì máy chủ trước đây chưa trả ảnh. Phiếu này hiện ảnh đó, nối chỗ cuối cùng còn dùng ảnh mẫu của mình, rồi gỡ ảnh mẫu khỏi app.

**Trong phạm vi**
- Dòng thông báo từ máy chủ có người gây ra (`actor`) thì hiện ảnh người đó.
- Thẻ check-in của mình ở Trang cá nhân hiện ảnh thật của mình.
- Gỡ `MeProfile.photo` và `AppState.changeMePhoto`.

**Ngoài phạm vi**
- Dòng thông báo tính trên máy, thẻ "Lời mời", "Chờ bạn đồng ý": dữ liệu trên máy, không có ảnh.
- Ảnh trong thông báo đẩy của hệ điều hành: contract không gửi ảnh.
- Phần còn lại của `MeProfile` (tên, liên kết, theo dõi): phiếu nối từng phần.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.5 (mọi chỗ có hình của mình) · FR-KP-76 (hộp thông báo) |
| FEATURE-LIST | F-68 (Should), F-76 |
| NFR | NFR-02 |
| ADR | Không có quyết định mới |
| Design | `afp-design/app/pages/rd-05-thong-bao.md` ("Mỗi dòng: ảnh người hoặc icon"), `rd-36-trang-ca-nhan.md`; export `afp-design/app/exports/screens/rd-05-thong-bao.png`, `rd-36-trang-ca-nhan.png` |
| Contract CONSUME | `notification-api.md` v0.1.1 §2.1, §3.1 · `community-api.md` v0.2 §3.2 · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-34 (thêm bước nhìn ảnh người gửi) |
| **Chain** | TASK-169 (1/3) đổi, bỏ ảnh · TASK-170 (2/3) Trang chủ và cộng đồng |

## 3. Yêu cầu chức năng

- **FR-T171-1 — Dòng thông báo.** Có `actor` và `actor.avatar` thì hiện ảnh tròn 52dp ở chỗ của icon. Có `actor` mà không có ảnh, ảnh lỗi, hoặc `actor = null` (do hệ thống) thì giữ icon theo `type` như hiện nay.
- **FR-T171-2 — Thẻ check-in của mình.** Lấy ảnh từ `accountAvatarProvider`; chưa có thì chữ tắt của tên như hiện nay.
- **FR-T171-3 — Dọn ảnh mẫu.** Gỡ field `photo` của `MeProfile` và hàm `changeMePhoto` của `AppState`; không còn chỗ nào trong `lib/` dùng ảnh phong cảnh đóng gói làm ảnh đại diện của mình.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Có ảnh | Ảnh tròn 52dp, cắt giữa. Chấm chưa đọc, chữ, giờ giữ nguyên |
| Rỗng (không có ảnh hoặc không có `actor`) | Icon theo `type` |
| Đang tải ảnh, lỗi ảnh, mất mạng | Icon theo `type`, không báo lỗi. Bốn trạng thái của hộp thông báo giữ như TASK-149 |

Ảnh không có mô tả riêng: tên người đã nằm trong `title`.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/notification/notifications` (đã nối ở TASK-149): không đổi request, đọc thêm trong `Notification` (§3.1).

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `actor` | `ProfileSummary` | ✔ | `null` = do hệ thống |
| `actor.avatar` | `MediaRef` | ✔ | `thumbUrl`, vắng thì `url` |

Không đọc field khác của `actor`: tên đã nằm trong `title`. `POST …/{notificationId}/read` trả cùng `Notification`, đọc như trên.

## 5b. Data model & Migration

n/a: không lưu xuống máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Thông báo gộp nhiều người: `actor` là người làm gần nhất (contract §3.1), hiện một ảnh.
2. Đánh dấu đã đọc không làm mất ảnh của dòng.
3. `actor` hỏng hoặc thiếu field không làm hỏng cả hộp thông báo: coi như không có ảnh. `ProfileSummaryDto` bắt buộc `accountId`, nên dùng DTO riêng chỉ đọc `avatar`.
4. URL ảnh không lưu, không log.

## 7. Xử lý lỗi

Không có mã lỗi mới; mã của `notification-api.md` giữ như TASK-149.

| error_code | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `NOTIFICATION_NOT_FOUND` | 404 | Thông báo này không còn. · This notification is no longer available. | Như TASK-149, không đổi |

## 8. NFR liên quan

- NFR-02: §6 mục 4.

## 9. Acceptance Criteria (EARS)

- **AC-T171-1** — WHEN một thông báo có `actor.avatar`, THE SYSTEM SHALL hiện ảnh đó ở đầu dòng.
- **AC-T171-2** — IF không có `actor`, không có ảnh hoặc ảnh không tải được, THEN THE SYSTEM SHALL hiện icon theo loại thông báo.
- **AC-T171-3** — WHEN người dùng có ảnh đại diện, THE SYSTEM SHALL hiện ảnh đó trên thẻ check-in của mình.
- **AC-T171-4** — THE SYSTEM SHALL không dùng ảnh mẫu đóng gói làm ảnh đại diện của người dùng.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T171-1 | data | `actor` có ảnh; `avatar = null`; `actor = null`; `actor` là `{}` | URL ảnh; ba ca sau `null`, cả trang vẫn đọc được |
| TC-T171-2 | data | Đánh dấu đã đọc một dòng có ảnh | Dòng còn ảnh |
| TC-T171-3 | widget | Dòng có ảnh; ảnh lỗi; dòng hệ thống | Ảnh 52dp; icon theo loại; icon theo loại |
| TC-T171-4 | widget | Thẻ check-in của mình: có ảnh; chưa có | Ảnh; chữ tắt |
| TC-T171-5 | app | Đăng xuất khỏi A, đăng nhập B | Không thấy ảnh của A |

SP-34: thêm bước nhìn dòng theo dõi có ảnh của người theo dõi.

**Test cũ phải đổi (Type B, Sang duyệt 30/12/2026):** `test/app/sign_out_test.dart:309` và `:342` đang đặt và kiểm `me.photo`. Field bị gỡ, nên hai dòng này thay bằng TC-T171-5, cùng ý: tài khoản sau không thấy ảnh của tài khoản trước.

## 11. Giả định & Câu hỏi mở

- **Q1, đã chốt (Sang 30/12/2026):** sửa `sign_out_test.dart` như §10.
- A1: có `actor` nhưng không có ảnh thì giữ icon thay vì chữ tắt, để dòng còn cho biết loại thông báo. Page RD-05 ghi "ảnh người hoặc icon".

## 12. Files to Create/Modify

- `lib/core/shared/notifications/data/dto/notification_dto.dart` — sửa
- `lib/core/shared/notifications/data/dto/notification_dto.freezed.dart` — sửa (sinh mã)
- `lib/core/shared/notifications/data/dto/notification_dto.g.dart` — sửa (sinh mã)
- `lib/core/shared/notifications/data/remote_notification_repository.dart` — sửa
- `lib/core/shared/notifications/domain/notification_models.dart` — sửa
- `lib/features/notifications/presentation/notifications_screen.dart` — sửa
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/features/profile/presentation/widgets/checkin_card.dart` — sửa
- `lib/core/models/me_profile.dart` — sửa
- `lib/app/app_state.dart` — sửa
- `test/core/shared/notifications/remote_notification_repository_test.dart` — sửa (thêm ca)
- `test/features/notifications/notification_inbox_screen_test.dart` — sửa (thêm ca)
- `test/features/profile/presentation/me_screen_profile_test.dart` — sửa (thêm ca)
- `test/app/sign_out_test.dart` — sửa
