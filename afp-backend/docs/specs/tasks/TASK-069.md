# TASK-069: Đẩy thông báo qua FCM
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-068 (file: module `notification` — đã merge, travel-backend #105) · ADR-E12 (`Proposed`) · `notification-api.md` v0.1 §2.5, §3.6
**Parallel**: no — đụng `NotificationRecorder`, `NotificationCleanupJob`, `IdentityConfig`, `WebLayerTest`

> Viết 20/12/2026. Bình chốt 20/12/2026 trong thread backend: "làm cái thông báo đẩy đi trong threads này luôn cho xong chức năng thông báo".

## 1. Mục đích & Phạm vi
Người dùng nhận thông báo trên màn khoá khi app đóng; chạm vào mở đúng chỗ (§2.2).

**In-scope:** §2.5 `PUT`/`DELETE` máy; hàng chờ đẩy cùng giao dịch ghi hộp; bộ gửi định kỳ; adapter `integrations/push` (FCM thật + mock); thử lại, gỡ token chết; tối đa 60 lần/giờ; dọn máy 60 ngày, hàng chờ 24 giờ.

**Out-of-scope:** spike FCM trên máy thật và bật `INTEGRATION_PUSH=fcm` ở staging (sau khi Sang duyệt ADR-E12); phía App (package nhận FCM, xin quyền); iOS.

## 3. Yêu cầu chức năng
- **FR-T069-1 — Máy.** `PUT` kiểm `fcmToken` 1–4096, `permission` §3.5, `platform = android`, `appVersion` `X.Y.Z`, `deviceId` UUID; sai ⇒ `422` tại field. Máy hoặc token đang gắn tài khoản khác ⇒ chuyển sang người gọi, bỏ đẩy đang chờ của tài khoản cũ tới máy đó. Không trả token. `DELETE` không có hoặc của người khác ⇒ `404 NOTIFICATION_DEVICE_NOT_FOUND`.
- **FR-T069-2 — Xếp đẩy.** Khi tạo thông báo mới (không phải khi gộp thêm người thích): công tắc nhóm bật, có máy `granted`, chưa quá 60 lần trong giờ ⇒ mỗi máy một dòng `push_outbox`, cùng giao dịch ghi hộp; ghi `notification.pushed_at`.
- **FR-T069-3 — Gửi.** Mỗi 5 giây nhận tối đa 100 dòng đến hạn (hạn giữ 60 giây); kiểm lại chủ máy, quyền, công tắc, chưa đọc, không chặn, chưa quá 1 giờ; không đạt ⇒ bỏ. Gửi ngoài giao dịch: câu cố định §3.3, `data` `type`, `notificationId`, `tag = notificationId`.
- **FR-T069-4 — Kết quả.** Lỗi tạm ⇒ thử lại sau 30 giây, 2, 8, 30 phút, bỏ khi quá 1 giờ; token chết ⇒ gỡ máy; lỗi khác ⇒ bỏ dòng, giữ máy.
- **FR-T069-5 — Adapter.** `INTEGRATION_PUSH=mock|fcm`, mặc định `mock`; `fcm` dùng khoá dịch vụ Firebase của đăng nhập; prod không chạy `mock`. Không log token.
- **FR-T069-6 — Dọn.** Mỗi giờ xoá máy 60 ngày không `PUT`, dòng hàng chờ quá 24 giờ. Xoá tài khoản xoá máy, hàng chờ (FK cascade).

## 5b. Data model & Migration
`V35__notification_push.sql`: `notification_device` (token duy nhất), `push_outbox` (duy nhất theo thông báo + máy), cột `notification.pushed_at`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN A bật `community`, có máy `granted` và B thích bài của A THE SYSTEM SHALL gửi một đẩy "Có người thích chuyến bạn chia sẻ" với `data.notificationId` của thông báo.
- [ ] WHEN công tắc nhóm tắt THE SYSTEM SHALL chỉ ghi hộp, không đẩy.
- [ ] WHEN FCM báo token chết THE SYSTEM SHALL gỡ máy; hộp vẫn có thông báo.
- [ ] WHEN thông báo đã đọc, công tắc vừa tắt hoặc hai người chặn nhau trước lúc gửi THE SYSTEM SHALL bỏ đẩy.
- [ ] WHEN đã đẩy 60 lần trong giờ THE SYSTEM SHALL chỉ ghi hộp.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `NotificationPushIT` | `PUT` đúng, gọi lại đổi quyền, body sai, token 4097 ký tự | `200` không có token; một dòng; `422` tại từng field |
| TC-02 | Integration | `DELETE` của người khác, hai lần | `404`; `200`; `404` |
| TC-03 | Integration | Công tắc tắt rồi bật | Không dòng hàng chờ; một đẩy đúng câu, `type`, `notificationId` |
| TC-04 | Integration | Hai lượt thích gộp, 2 máy `granted` + 1 `denied` | Đẩy 2 máy, một lần |
| TC-05 | Integration | Token `mock-unregistered` | Gỡ máy, hộp còn |
| TC-06 | Integration | `mock-unavailable`; quá 1 giờ; `mock-invalid` | Lùi 30 giây; bỏ; bỏ, giữ máy |
| TC-07 | Integration | Đọc hết, tắt công tắc, chặn trước lúc gửi | Không gửi |
| TC-08 | Integration | 60 lần trong giờ; sau 61 phút | Không xếp; xếp |
| TC-09 | Integration | Máy, token chuyển tài khoản | Bỏ hàng chờ cũ; máy cũ bị gỡ |
| TC-10 | Integration | Máy 61 ngày; xoá tài khoản | Xoá |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. ADR-E12 còn `Proposed`: code chạy `mock` tới khi Sang duyệt và chạy spike FCM (ADR-E12 mục Consequences).
2. Hàng chờ ghi cùng giao dịch ghi hộp (sau khi việc gốc commit, như TASK-068), không cùng giao dịch của việc gốc như ADR-E12 mục 2.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V35__notification_push.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/push/**` — tạo mới
- `src/main/java/com/aitravelplanner/notification/**` — thêm máy, hàng chờ, bộ gửi; sửa `NotificationRecorder`, `NotificationCleanupJob`, `NotificationRepository`, `NotificationRules`
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityConfig.java` — `firebaseApp` dùng chung
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
- `src/main/resources/application.yaml`, `.env.example` — `INTEGRATION_PUSH`
- `src/test/java/com/aitravelplanner/notification/NotificationPushIT.java` — tạo mới; `NotificationIT.java`, `support/WebLayerTest.java` — sửa
- `.claude/rules/02-tech-stack.md`, `docs/db/MIGRATIONS.md` — sửa
- `docs/progress/journal/2026-12-20-task-069-day-fcm.md` — tạo mới
