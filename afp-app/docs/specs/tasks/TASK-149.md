# TASK-149: RD-05 — Hộp thông báo đọc từ máy chủ, chạm để đọc và mở đích, đọc hết

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-149-hop-thong-bao (1/2): **TASK-149 hộp thông báo RD-05** → TASK-150 số chưa đọc ở chuông Trang chủ
**Dependencies**: `notification-api.md` v0.1 §2.1–2.3 (contract, đã ký; `registry.md` dòng 95–97 `impl`; staging `/v3/api-docs` 28/12 có đủ route) · không có `blocks`
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-149` (28/12): bảy file trong `lib/core/shared/notifications/` và `test/` trùng TASK-150 (chạy sau, `blocks`) · `lib/core/di/data_overrides.dart` trùng các phiếu chưa có mã ở `main` là 030, 034, 035, 037–040, 043, 112, 113, 145 và TASK-148 (Đã lưu, spec `6b152b5`). Mỗi phiếu thêm một dòng cổng · `lib/core/l10n/strings.dart` trùng 030, 034, 040, 042 (thêm hằng). Hai file chung chỉ thêm dòng; ai merge sau thì rebase, giữ cả hai
**Trạng thái**: Quy trình cỡ L (rule 11): 4 endpoint của hộp thông báo vượt trần M. Sang chốt 28/12/2026 tách chuỗi hai phiếu. Phiếu này có 3 endpoint và 1 màn, không chạm contract

## 1. Mục đích & Phạm vi

Màn Thông báo (RD-05) hiện danh sách thông báo thật của tài khoản, lấy từ máy chủ. Hiện nay màn chỉ có dòng tính trên máy (dòng nhắc lịch của chuyến đang đi). Chạm một dòng thì dòng đó thành đã đọc trên máy chủ và mở đúng màn của việc đó. Nút "Đọc hết" đánh dấu mọi thông báo là đã đọc.

**Trong phạm vi:**
- Danh sách thông báo `GET /notification/notifications`, cuộn tới cuối thì tải thêm.
- Chạm một dòng: `POST …/{notificationId}/read`, rồi mở đích:
  - `plan_options` mở RD-62;
  - `profile` mở RD-08;
  - `post` mở RD-10.
- Đọc hết: `POST …/read-all`.
- Màn có đủ 4 trạng thái: đang tải, rỗng, lỗi, mất mạng.

**Ngoài phạm vi:**
- Số chưa đọc ở chuông Trang chủ (`GET /notification/unread-count`): TASK-150.
- Thẻ Lời mời, thẻ Yêu cầu, nút nhận lời mời, nhập mã chuyến. Các phần này giữ sau cờ `uncontractedNotices` như hiện tại (BUG-007; Sang chốt 28/12). Contract v0.1 §1.2 chưa có tham số `tab`.
- Thông báo đẩy, đăng ký máy (§2.5) và hộp xin quyền. Khối "Bật thông báo" vẫn chạy như hiện có.
- Cuộn tới đúng bình luận khi đích `post` có `commentId`: mở bài, không cuộn (§11 A3).
- Dòng nhắc lịch tính trên máy (`AppState.nextReminder`) không đổi cách tính.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-KP-76: AC-KP-76.1 (đọc hết, báo "Đã đọc hết"), AC-KP-76.3 (chạm phương án AI đã xong thì mở RD-62). AC-KP-76.2 (tab Yêu cầu) ngoài phạm vi, xem §1 |
| User flow | `docs/rd-spec/USERFLOW.md` SCR-EU-05 (F-76), R-03.7 |
| Feature list | F-76 Hộp thông báo, Should |
| Design | `specs/afp-design/app/pages/rd-05-thong-bao.md` (thẻ Tất cả, bảng Trạng thái, "Tiêu chí hiển thị": chạm thì dòng thành đã đọc và mở đúng chỗ); export `rd-05-thong-bao.png`, `rd-05-thong-bao@states.png`. Không đổi bố cục. Cột "Lấy từ đâu" của page spec viết trước khi có contract; phiếu theo contract đã ký |
| Contract | `afp-ecosystem/api-contracts/notification-api.md` v0.1 (signed) §1.1, §1.3, §1.4 (bỏ trùng theo `id`), §2.1, §2.2, §2.3, §3.1, §3.2, §3.3, §4. Nháp RD `docs/rd-spec/api-contracts/notification.md` §2.0 trỏ về bản đã ký khi vênh |
| Consumer | Người dùng cuối (EU) |
| Chain | **149 RD-05** (phiếu này: lớp data, controller, màn) · 150 chuông Trang chủ (thêm §2.4, đồng bộ số chưa đọc) |

## 3. Yêu cầu chức năng

- **FR-T149-1 — Lớp data.** Thêm thư mục `lib/core/shared/notifications/`. Đặt ở `core` vì TASK-150 dùng cùng nguồn từ Trang chủ (`trip_create`), và rule 03 luật 3 cấm feature import nội bộ feature khác. Thư mục có:
  - `NotificationApi` gọi §2.1, §2.2, §2.3 qua `ApiClient`:
    - danh sách dùng `getEnvelope` để đọc `pagination`;
    - hai POST dùng `postWithoutIdempotency`, vì contract §2 ghi không endpoint nào cần `Idempotency-Key`.
  - DTO `freezed` cho `Notification` và `NotificationTarget`.
  - Model domain `AppNotification`, `NotificationTarget`.
  - Interface `NotificationRepository` và bản `RemoteNotificationRepository`.
- **FR-T149-2 — Danh sách và tải thêm.** Controller `notificationInboxControllerProvider` (autoDispose, sống theo màn) làm như sau:
  - Lần đầu gọi `fetchPage(limit: 20, offset: 0)`.
  - Tải thêm khi cuộn gần cuối, nếu số dòng **đã nhận** từ máy chủ (kể cả dòng bị bỏ vì trùng) nhỏ hơn `pagination.total`. `offset` của trang tiếp bằng đúng số đó.
  - Trang trả rỗng thì dừng tải thêm, kể cả khi `total` lớn hơn. Như vậy không lặp khi thông báo hết hạn giữ (§1.3) trong lúc cuộn.
  - Bỏ dòng trùng `id` (contract §1.4). Giữ thứ tự máy chủ trả (`createdAt` mới trước).
  - Tải thêm lỗi thì giữ dòng đã có và hiện dòng Thử lại ở cuối.
  - Khai `retry: (_, _) => null` cho provider. Lý do: riverpod 3.5.0 tự thử lại khi lỗi không phải `Error`, nên `ServerFailure`, `OfflineFailure` sẽ tự gọi lại `offset=0` theo timer. Mẫu ở `feed_controller.dart`.
  - Sau mỗi `await` (tải thêm, `markRead`, `readAll`), kiểm `ref.mounted` rồi mới đổi state. Controller là autoDispose, bị huỷ khi người dùng đóng màn trong lúc chờ. Mẫu ở `comments_controller.dart`.
- **FR-T149-3 — Dựng dòng.** Mỗi dòng hiện `title`, `body`, thời gian và dấu chưa đọc theo `readAt`, dùng lại `_NoticeRow` của màn.
  - `_NoticeRow` đổi sang nhận `icon`, `title`, `detail`, `at`, `unread`, `warn` (bool), `onTap`. `warn` giữ màu cảnh báo hiện có của dòng `clash`, `late` (`_warn`); dòng máy chủ truyền `false`. Dòng tính trên máy truyền icon theo `NoticeKind` như hiện có. Không sửa `lib/core/models/notice.dart` và `NoticeKind`.
  - Thời gian lấy `createdAt`, đổi sang giờ máy, rồi xếp vào nhóm "Hôm nay" hoặc "Trước đó".
  - Dòng máy chủ và dòng tính trên máy nằm chung một danh sách, xếp theo thời gian mới trước.
  - Icon theo `type`: `plan.job.completed` là `Icons.auto_awesome`, `profile.follower.new` là `Icons.person_outline`, `feed.*` là `Icons.photo_camera_outlined`, tức icon đang dùng cho `NoticeKind.plan`, `follow`, `post`. `type` lạ dùng `Icons.notifications_none` và vẫn hiện `title`, `body` nguyên chữ (§3.1).
- **FR-T149-4 — Chạm một dòng.** Gọi `markRead(id)` (§2.2).
  - `Ok`: thay dòng bằng `notification` trong phản hồi, rồi mở đích của phản hồi.
  - Đích có `available = false`: không mở màn, hiện snackbar "Nội dung này không còn" (§2.1).
  - `target.kind` lạ: không mở màn.
  - Thiếu field cần cho đích (`tripId` với `plan_options`, `accountId` với `profile`, `postId` với `post`): coi như `kind` lạ.
  - Cách mở từng đích:

    | `kind` | Mở bằng |
    |---|---|
    | `plan_options` | `ReopenOptionsScreen(tripId: tripId)` (RD-62, AC-KP-76.3) |
    | `profile` | `communityNavigatorProvider.openPerson(context, accountId)` (RD-08) |
    | `post` | `communityNavigatorProvider.openSharedTrip(context, postId)` (RD-10). v0.1 chỉ có bài là chuyến chia sẻ, `postId` là `sharedTripId` |

  - Dòng đã đọc vẫn gọi §2.2 vì lời gọi idempotent, rồi mở đích như trên.
  - Gọi lỗi: xem §6.4 và §7.
- **FR-T149-5 — Đọc hết.** Nút "Đọc hết" hiện khi có ít nhất một dòng **đang hiện** chưa đọc, gồm dòng máy chủ hoặc dòng tính trên máy.
  - Dòng chưa đọc ở trang chưa tải không làm nút hiện. Đây là hành vi chấp nhận; cùng lý do với §6.6. TASK-150 đưa số chưa đọc của máy chủ lên chuông.
  - Có dòng máy chủ chưa đọc: gọi `readAll()` (§2.3).
  - `Ok`: đổi mọi dòng máy chủ đang hiện thành đã đọc, gọi `AppState.readAllNotices()` cho dòng tính trên máy, rồi hiện snackbar "Đã đọc hết" (AC-KP-76.1).
  - Không có dòng máy chủ chưa đọc: không gọi mạng, chỉ đọc hết dòng tính trên máy như hiện có.
  - Nút "Hoàn tác": chỉ khi không gọi §2.3 (§6.5, Sang chốt 28/12).
  - §2.3 lỗi: không đổi dòng nào, hiện snackbar lỗi.
- **FR-T149-6 — Gắn vào app.** Gắn `notificationRepositoryProvider` ở `lib/core/di/data_overrides.dart` trong cả `devOverridesWith` và `remoteOverridesWith`: `RemoteNotificationRepository(api: NotificationApi(ref.watch(apiClientProvider)))`.
  - `NotificationsScreen` đổi sang `ConsumerStatefulWidget`.
  - Provider mặc định `throw UnimplementedError(…)`, theo mẫu `notificationSettingsRepositoryProvider`. `lib/` không có bản giả (BLOCKERS B-16).
  - Test gắn bản giả `test/support/fake_notification_repository.dart`. `test/notifications_screen_test.dart` chỉ đổi phần dựng, không đổi kỳ vọng cũ (hard rule #3):
    - `_Host` thêm `ProviderScope` với bản giả rỗng;
    - hai ca tự `pumpWidget(AppScope(… NotificationsScreen …))` không qua `_Host` (ca chữ 130% và ca dựng màn trực tiếp ngay trước nó) cũng bọc `ProviderScope` với bản giả rỗng. Không bọc thì báo "No ProviderScope".

## 4. Giao diện & Trạng thái

Màn: RD-05 thẻ "Tất cả" (`rd-05-thong-bao.md`). Bố cục, khối "Bật thông báo", nhóm "Hôm nay" và "Trước đó" giữ nguyên.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải lần đầu | `StateView` đang tải (MASTER §6), thay chỗ danh sách. Khối "Bật thông báo" vẫn ở đầu |
| Rỗng | Máy chủ trả rỗng **và** không có dòng tính trên máy: "Chưa có thông báo" · "Lời mời, nhắc lịch và việc của nhóm sẽ hiện ở đây." (cách hiện có, `L10n.noticeEmpty`, `noticeEmptyBody`) |
| Lỗi | `StateView` lỗi có "Thử lại", chữ theo §7 |
| Mất mạng | `StateView` mất mạng có "Thử lại" |
| Tải thêm lỗi | Giữ dòng đã có, dòng "Thử lại" ở cuối danh sách |
| Đang mở một dòng | Chặn chạm lần hai vào cùng dòng tới khi §2.2 trả về, để không mở màn hai lần |
| Đọc hết xong | Snackbar "Đã đọc hết"; nút "Đọc hết" ẩn |
| Đích không còn | Snackbar "Nội dung này không còn" |

Khi có lỗi lần đầu, dòng tính trên máy cũng ẩn theo `StateView`, tới khi Thử lại thành công. Bản dựng có cờ `uncontractedNotices` vẫn có thẻ Lời mời, Yêu cầu như hiện tại.

Chuỗi mới vào `lib/core/l10n/strings.dart`: `noticeTargetGone = 'Nội dung này không còn'`. Câu `NOTIFICATION_NOT_FOUND` lấy `messageVi` của máy chủ.

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer cho mọi route. Không route nào gửi `Idempotency-Key` (contract §2). Ghép `notificationId` vào đường dẫn bằng `Uri.encodeComponent`.

| Method · Path | Request | Response `200` `{ success, data, pagination? }` |
|---|---|---|
| `GET /api/app/v1/notification/notifications` | Query: `limit` int, tuỳ chọn, 1–50, gửi `20` · `offset` int, tuỳ chọn, ≥ 0. Không gửi `unreadOnly` (mặc định `false`) | `data: Notification[]` · `pagination: { limit: int, offset: int, total: int }` |
| `POST /api/app/v1/notification/notifications/{notificationId}/read` | Không body | `data: { notification: Notification, unreadCount: int }` |
| `POST /api/app/v1/notification/notifications/read-all` | Không body | `data: { markedCount: int, unreadCount: int }` |

`Notification` (§3.1). App đọc các field sau:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | string (UUIDv7) | không | Khoá dòng, bỏ trùng, gọi §2.2 |
| `type` | string | không | Chọn icon; giữ chuỗi gốc, không đổi thành enum đóng |
| `title`, `body` | string | không | Chữ của dòng; không ghi log |
| `groupedCount` | int | không | Đọc vào model, không hiện riêng (`title` đã có "và {n} người khác") |
| `target` | `NotificationTarget` | không | Mở đích |
| `readAt` | ISO UTC | có | `null` = chưa đọc |
| `createdAt` | ISO UTC | không | Giờ và nhóm ngày |

`NotificationTarget` (§3.2): `kind` string · `available` bool · `tripId`, `jobId`, `postId`, `commentId`, `accountId` string, nullable. App không đọc `actor`, vì `title` đã có tên người. Field lạ bỏ qua (rule 04).

`unreadCount` của §2.2, §2.3: phiếu này đọc vào kết quả repository nhưng chưa hiện ở đâu. TASK-150 dùng giá trị này để đồng bộ chuông.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Hộp thông báo nằm ở máy chủ (contract §1.3). Danh sách sống trong controller autoDispose của màn.

## 6. Quy tắc nghiệp vụ & Biên

1. **Nguồn chân lý là máy chủ.** Đọc ở máy khác thì lần mở sau thấy đã đọc. App không giữ bản sao sau khi đóng màn.
2. **Bỏ trùng.** Thông báo mới tới trong lúc cuộn làm trang sau lặp dòng (§1.4). App bỏ dòng có `id` đã có, nhưng `offset` vẫn tăng theo số dòng máy chủ trả.
3. **Gộp lượt thích.** `title` đã ghi "{tên} và {n} người khác" (§3.3). App không tự ghép chữ từ `groupedCount`.
4. **Chạm khi gọi §2.2 lỗi.**
   - `404 NOTIFICATION_NOT_FOUND`: hiện `messageVi` "Thông báo này không còn.", rồi tải lại danh sách từ đầu. Đây là hành động "Làm mới hộp" của nháp RD §4.
   - Mất mạng, lỗi máy chủ, lỗi khác: dòng giữ chưa đọc, không mở đích, hiện snackbar lỗi (§7).
   - Đang chờ §2.2 thì không nhận chạm lần hai vào cùng dòng.
5. **Hoàn tác sau Đọc hết** (Sang chốt 28/12, §11 Q1). Contract không có route đánh dấu chưa đọc, nên:
   - đã gọi §2.3 thì snackbar "Đã đọc hết" **không có** "Hoàn tác";
   - chỉ đọc hết dòng tính trên máy (không gọi mạng) thì giữ "Hoàn tác" như hiện có.
6. **Đọc hết chỉ chạm thông báo tạo tới lúc gọi.** Thông báo tới sau đó vẫn chưa đọc (§2.3). App chỉ đổi dòng đang hiện; lần mở sau đọc theo máy chủ.
7. **Quyền riêng tư (NFR-02, rule 04).**
   - Không log `title`, `body`, id người hay id bài.
   - Log gỡ lỗi của bản dev, staging đi qua interceptor có sẵn, đã che dữ liệu. Phiếu này không thêm chỗ log nào.
8. **Hết phiên, đổi tài khoản.** Controller là autoDispose theo màn, đóng màn là bỏ dữ liệu. Không cần thêm vào `_wipe` của `lib/app/app.dart`.
9. **Người bị chặn.** Máy chủ đã ẩn thông báo của người bị chặn (§1.3), app không lọc thêm.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Thông báo không còn (§2.2) | `NOTIFICATION_NOT_FOUND` (404) · Thông báo này không còn. · This notification is no longer available. | Snackbar `messageVi`, tải lại danh sách |
| Tham số sai (§2.1) | `COMMON_VALIDATION_FAILED` (422) · theo máy chủ | Như lỗi máy chủ |
| Chưa đăng ký tài khoản | `ACCOUNT_NOT_REGISTERED` (403) · theo `account-api.md` §4.1 | `ApiFailure`. Lần đầu thì `StateView` lỗi; khi chạm, đọc hết thì snackbar `messageVi` |
| Hết phiên | `AUTH_*` (401) | `ApiClient` trả `UnauthenticatedFailure`, không tự làm mới token; xử lý như lỗi máy chủ |
| Mất mạng | `OfflineFailure` | Lần đầu thì `StateView` mất mạng; khi chạm, đọc hết thì snackbar mất mạng |
| Lỗi mạng, máy chủ | `NetworkFailure`, `ServerFailure` | Lần đầu thì `StateView` lỗi có Thử lại; khi chạm, đọc hết thì snackbar lỗi |

Chữ snackbar khi chạm hoặc đọc hết lỗi:
- `OfflineFailure`: `context.l10n.stateOfflineMessage` ("Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.");
- `ApiFailure` có câu: `failure.displayMessage` (`messageVi` của máy chủ);
- còn lại: `context.l10n.stateErrorMessage` ("Đã có lỗi xảy ra. Vui lòng thử lại.").

Cách chọn này giống `communityFailureText` (`lib/core/shared/community/presentation/community_widgets.dart`), không thêm chuỗi mới. `StateView` lần đầu dùng chữ mặc định của nó. `messageEn` không dùng: app chỉ có tiếng Việt (NFR-GD1-09).

## 8. NFR liên quan

- NFR-02: không log nội dung thông báo, tên người.
- NFR-10 và rule 04: đủ 4 trạng thái; không hiện 0 thay cho "không biết".
- Accessibility (rule 04):
  - vùng chạm của dòng ≥ 48dp;
  - chữ 130% không tràn (ca có sẵn trong `test/notifications_screen_test.dart` vẫn xanh);
  - dòng chưa đọc có mô tả "chưa đọc" cho trình đọc màn hình, như dòng hiện có.

## 9. Acceptance Criteria (EARS)

- **AC-T149-1** — WHEN mở RD-05, THE SYSTEM SHALL gọi `GET /notification/notifications?limit=20&offset=0` và hiện các dòng theo đúng thứ tự máy chủ trả.
- **AC-T149-2** — WHEN cuộn tới cuối danh sách và số dòng đã nhận nhỏ hơn `pagination.total`, THE SYSTEM SHALL gọi trang tiếp với `offset` bằng số dòng đã nhận và bỏ dòng trùng `id`.
- **AC-T149-3** — WHEN chạm một dòng có `target.kind = plan_options`, `available = true`, THE SYSTEM SHALL gọi `POST …/{id}/read`, đổi dòng thành đã đọc, rồi mở RD-62 của `target.tripId` (AC-KP-76.3).
- **AC-T149-4** — WHEN chạm một dòng có `target.kind = profile` hoặc `post`, THE SYSTEM SHALL mở RD-08 với `accountId` hoặc RD-10 với `postId` sau khi §2.2 trả `200`.
- **AC-T149-5** — IF đích có `available = false` hoặc `kind` lạ, THEN THE SYSTEM SHALL đổi dòng thành đã đọc và không mở màn nào. Với `available = false`, THE SYSTEM SHALL hiện thêm "Nội dung này không còn".
- **AC-T149-6** — IF §2.2 trả `404 NOTIFICATION_NOT_FOUND`, THEN THE SYSTEM SHALL hiện "Thông báo này không còn." và tải lại danh sách từ `offset=0`.
- **AC-T149-7** — WHEN bấm "Đọc hết" lúc còn dòng máy chủ chưa đọc, THE SYSTEM SHALL gọi `POST …/read-all`, đổi mọi dòng thành đã đọc và hiện "Đã đọc hết" (AC-KP-76.1).
- **AC-T149-8** — WHILE §2.1 lần đầu lỗi hoặc mất mạng, THE SYSTEM SHALL hiện `StateView` có "Thử lại"; bấm "Thử lại" gọi lại `offset=0`.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T149-1 | `RemoteNotificationRepository.fetchPage(limit: 20, offset: 0)`, máy chủ trả 2 dòng `n2`, `n1`, `total: 5` | Đúng một request `GET …/notification/notifications?limit=20&offset=0`; `items.map(id) == [n2, n1]`, `total == 5` |
| TC-T149-2 | Dòng có `readAt: null`, `target.kind: "post"`, `available: true`, `postId: "p1"`, các field đích khác `null` | `isUnread == true`, `target.kind == "post"`, `target.postId == "p1"`, `target.available == true` |
| TC-T149-3 | `markRead("n1")` trả `{notification: {…readAt: "2027-01-08T09:05:00Z"}, unreadCount: 2}` | `POST …/notifications/n1/read`, không có header `Idempotency-Key`; kết quả có `readAt` khác `null`, `unreadCount == 2` |
| TC-T149-4 | `markRead("n9")` trả 404 `NOTIFICATION_NOT_FOUND` | `Err(ApiFailure)` đúng mã, `messageVi == "Thông báo này không còn."` |
| TC-T149-5 | `readAll()` trả `{markedCount: 3, unreadCount: 0}` | `POST …/notifications/read-all`, không body, không `Idempotency-Key`; `(3, 0)` |
| TC-T149-6 | `fetchPage` trả 500 | `Err(ServerFailure)` |
| TC-T149-7 | Controller: trang 1 có `n3, n2` (`total: 3`), trang 2 có `n2, n1` | Gọi trang 2 với `offset=2`; danh sách `[n3, n2, n1]`; không gọi trang 3 |
| TC-T149-8 | Widget: bản giả trả 1 dòng `plan.job.completed` chưa đọc, đích `plan_options` `tripId: "t1"`; chạm dòng | Bản giả nhận `markRead` đúng id; route vừa đẩy là `ReopenOptionsScreen` với `tripId == "t1"`. Màn này `watch` `tripEditControllerProvider(tripId)`, nên test gắn bản giả của repository trip_edit hoặc chỉ kiểm route bằng `NavigatorObserver`; quay lại thì dòng không còn chấm chưa đọc |
| TC-T149-9 | Widget: dòng `profile.follower.new`, đích `profile` `accountId: "a2"`; chạm | `FakeCommunityNavigator` nhận `openPerson(…, "a2")` |
| TC-T149-10 | Widget: dòng `feed.like.received`, đích `post` có `available: false`; chạm | Không có lời gọi mở màn; thấy "Nội dung này không còn" |
| TC-T149-10b | Widget: dòng `feed.comment.received`, đích `post`, `available: true`, `postId: "p1"`; chạm | `FakeCommunityNavigator.calls` có `trip:p1` |
| TC-T149-10c | Widget: dòng `plan.job.completed`, đích `plan_options`, `available: true`, `tripId: null`; chạm | Gọi `markRead`; không mở màn nào |
| TC-T149-10d | Widget: `markRead` của bản giả chờ một `Completer`; chạm cùng dòng hai lần rồi mới cho trả | Bản giả nhận `markRead` đúng một lần; chỉ một màn được mở |
| TC-T149-11 | Widget: dòng `type: "trip.poll.created"` (lạ), `target.kind: "poll"`; chạm | Hiện đúng `title`, `body`; chạm thì gọi `markRead`, không mở màn |
| TC-T149-12 | Widget: `markRead` trả 404 | Thấy "Thông báo này không còn."; bản giả nhận thêm một lần `fetchPage(offset: 0)` |
| TC-T149-13 | Widget: 2 dòng chưa đọc, bấm "Đọc hết" | Bản giả nhận `readAll` một lần; thấy "Đã đọc hết"; nút "Đọc hết" biến mất. Snackbar **không có** "Hoàn tác" (§6.5) |
| TC-T149-13b | Widget: bản giả trả rỗng; `AppState` có 1 dòng tính trên máy chưa đọc; bấm "Đọc hết" | Bản giả không nhận `readAll`; snackbar "Đã đọc hết" có "Hoàn tác"; bấm "Hoàn tác" thì dòng chưa đọc lại |
| TC-T149-14 | Widget: `readAll` trả `OfflineFailure` | Dòng vẫn chưa đọc; có snackbar mất mạng; nút "Đọc hết" còn |
| TC-T149-15 | Widget, 4 trạng thái: (a) `fetchPage` chưa trả; (b) trả rỗng, `AppState()`; (c) `ServerFailure`; (d) `OfflineFailure` | (a) chỉ báo đang tải; (b) "Chưa có thông báo"; (c), (d) `StateView` có "Thử lại", bấm thì bản giả nhận lại `offset=0` |
| TC-T149-16 | Widget: trang 1 `total: 25` trả 20 dòng; cuộn tới cuối; trang 2 lỗi | Dòng "Thử lại" ở cuối; 20 dòng cũ còn; bấm thì gọi lại `offset=20` |
| TC-T149-16b | Controller: trang 1 `total: 25` trả 20 dòng; trang 2 trả `[]` | Không gọi trang 3; không có dòng Thử lại; danh sách giữ 20 dòng |
| TC-T149-17 | `flutter test test/notifications_screen_test.dart` sau khi `_Host` và hai ca dựng `AppScope` trực tiếp đều gắn bản giả rỗng | Mọi ca cũ xanh, không đổi kỳ vọng (gồm BUG-007 AC1–AC4, chữ 130%, chuông Trang chủ) |
| TC-T149-18 | `remoteOverrides`: đọc `notificationRepositoryProvider` (ca trong `remote_notification_repository_test.dart`) | Là `RemoteNotificationRepository` |
| TC-T149-19 | Staging thật: `fetchPage(limit: 20, offset: 0)` bằng tài khoản thử (`test/staging`; bỏ qua khi thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN`, như `community_feed_staging_test.dart`) | `Ok`; mỗi dòng có `id`, `type`, `title`, `createdAt`; `total ≥ số dòng` |

Lớp test: unit với adapter Dio giả theo `test/core/shared/community/remote_feed_repository_test.dart`; widget với `FakeNotificationRepository` và `FakeCommunityNavigator`; staging.

Smoke trên máy thật, ghi vào journal của phiếu (hard rule #7):
1. Dùng tài khoản B theo dõi tài khoản A.
2. Mở RD-05 bằng A: thấy dòng "đã theo dõi bạn".
3. Chạm dòng: mở RD-08 của B.
4. Quay lại: dòng hết chấm chưa đọc.
5. Bấm "Đọc hết".

TEST_PLAN chưa có SP-* cho hộp thông báo. Đề xuất thêm "SP-thông báo: có người theo dõi → mở RD-05 → chạm → RD-08 → đọc hết" khi đóng chuỗi (TASK-150).

## 11. Giả định & Câu hỏi mở

- **Q1 — Hoàn tác sau Đọc hết: đã chốt.** Sang chốt 28/12: "Bỏ Hoàn tác khi đã gọi máy chủ". Lý do: `notification-api.md` v0.1 không có route đánh dấu chưa đọc; AC-KP-76.1 chỉ đòi câu "Đã đọc hết". Làm theo §6.5. Page spec RD-05 (bảng Trạng thái, dòng "Có dòng chưa đọc") cần ghi lại ở một commit `design(rd-05)` riêng; phiếu này không chặn vì không đổi bố cục.
- **A1 — Đích `trip` trong lời Sang chốt 28/12.** Sang chốt mở đích "trip → lịch trình, post → bài, profile → hồ sơ" theo nháp RD. Contract đã ký §3.2 chỉ có `plan_options`, `profile`, `post`. `plan_options` thay chỗ `trip` và mở RD-62 theo AC-KP-76.3. Contract thêm `trip` sau thì đó là `kind` lạ cho tới phiếu khác.
- **A2 — Import chéo feature.** `ReopenOptionsScreen` ở `lib/features/trips/presentation/`. Màn RD-05 đã import `itinerary/presentation/itinerary_screen.dart`, Trang chủ đã import `itinerary_options/presentation/options_screen.dart`, nên phiếu theo cách điều hướng hiện có. Đưa điều hướng về `lib/app/` (như `community_navigator.dart`) là việc dọn riêng, không làm ở đây.
- **A3 — `commentId`.** Đích `post` có `commentId` với bình luận, trả lời. RD-10 chưa có cách mở thẳng tới một bình luận, nên phiếu chỉ mở bài.
- **A4 — Thông báo mẫu.** `AppState(seedNotices: true)` và thẻ Lời mời, Yêu cầu vẫn sau cờ (Sang chốt 28/12). Phần dọn dữ liệu mẫu theo dõi ở B-16.
- **A5 — Page spec cũ.** `rd-05-thong-bao.md` cột "Lấy từ đâu" còn ghi "Chưa có trong contract" cho danh sách thông báo. Sửa page spec là việc của commit `design(rd-05)` riêng. Phiếu không đổi bố cục nên không chặn.

## 12. Files to Create/Modify

- `lib/core/shared/notifications/data/notification_api.dart` — tạo mới
- `lib/core/shared/notifications/data/dto/notification_dto.dart` — tạo mới
- `lib/core/shared/notifications/data/dto/notification_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/core/shared/notifications/data/dto/notification_dto.g.dart` — tạo mới (sinh mã)
- `lib/core/shared/notifications/data/remote_notification_repository.dart` — tạo mới
- `lib/core/shared/notifications/domain/notification_models.dart` — tạo mới
- `lib/core/shared/notifications/domain/notification_repository.dart` — tạo mới
- `lib/core/shared/notifications/state/notification_inbox_controller.dart` — tạo mới (gồm `notificationRepositoryProvider`)
- `lib/core/di/data_overrides.dart` — sửa (gắn `notificationRepositoryProvider`)
- `lib/core/l10n/strings.dart` — sửa (`noticeTargetGone`)
- `lib/features/notifications/presentation/notifications_screen.dart` — sửa
- `test/support/fake_notification_repository.dart` — tạo mới
- `test/core/shared/notifications/remote_notification_repository_test.dart` — tạo mới
- `test/core/shared/notifications/notification_inbox_controller_test.dart` — tạo mới
- `test/features/notifications/notification_inbox_screen_test.dart` — tạo mới
- `test/notifications_screen_test.dart` — sửa (chỉ phần dựng: `_Host` và hai ca tự dựng `AppScope` gắn bản giả)
- `test/staging/notification_inbox_staging_test.dart` — tạo mới
