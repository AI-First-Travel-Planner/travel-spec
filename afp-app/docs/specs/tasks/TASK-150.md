# TASK-150: Chuông Trang chủ — số chưa đọc từ máy chủ, đồng bộ với RD-05

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-149-hop-thong-bao (2/2): TASK-149 hộp thông báo RD-05 → **TASK-150 số chưa đọc ở chuông**
**Dependencies**: TASK-149 (blocks) — dùng `NotificationApi`, `NotificationRepository`, `notificationInboxControllerProvider` và `FakeNotificationRepository` do TASK-149 tạo · `notification-api.md` v0.1 §2.4 (contract, đã ký; `registry.md` dòng 98 `impl`; staging `/v3/api-docs` 28/12 có route)
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-150` (28/12): bảy file trùng TASK-149 (`blocks`, làm trước) · `lib/app/app.dart` (028, 051, 094), `home_screen.dart` (084, 085, 089, 121, 135) và `test/trip_create_widget_test.dart` (083, 084, 090, 100, 109): chỉ trùng phiếu đã có mã ở `main`, không chặn
**Trạng thái**: Quy trình cỡ L (rule 11), vì phiếu sửa chỗ dọn dữ liệu khi đổi phiên ở `lib/app/app.dart`. Có 1 endpoint, không màn mới, không chạm contract. Sang chốt 28/12/2026 tách chuỗi hai phiếu

## 1. Mục đích & Phạm vi

Huy hiệu trên nút chuông ở Trang chủ (RD-01) hiện số thông báo chưa đọc lấy từ máy chủ, cộng với dòng tính trên máy (nhắc lịch) như hiện có. Số này cập nhật vào ba lúc:
- khi mở Trang chủ;
- khi app trở lại màn hình;
- khi quay về từ RD-05.

Đọc một dòng hoặc đọc hết ở RD-05 thì chuông đổi theo ngay, không chờ gọi lại.

**Trong phạm vi:**
- `GET /notification/unread-count` (§2.4).
- Đồng bộ số chưa đọc từ phản hồi §2.2, §2.3 của TASK-149.
- Huy hiệu tối đa "99+".
- Dọn số khi đăng xuất, đổi tài khoản.

**Ngoài phạm vi:**
- Cập nhật khi nhận thông báo đẩy hoặc khung WebSocket `notification.created`: chưa có FCM, WebSocket (contract §1.2, rule 02).
- Hỏi định kỳ: contract §2.4 cấm.
- Số theo tab Lời mời, Yêu cầu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-KP-76 (hộp thông báo; chuông dẫn vào RD-05) |
| User flow | `docs/rd-spec/USERFLOW.md` SCR-EU-05 (vào từ chuông Trang chủ) |
| Feature list | F-76 Hộp thông báo, Should |
| Design | `specs/afp-design/app/pages/rd-01-trang-chu.md` (nút chuông → RD-05; page spec không nói tới huy hiệu, nên nhãn "99+" lấy theo contract §2.4); `rd-05-thong-bao.md` mục "Đi vào và đi ra" (vào từ chuông). Huy hiệu là `Badge` hiện có, không đổi bố cục |
| Contract | `afp-ecosystem/api-contracts/notification-api.md` v0.1 (signed) §2.2, §2.3 (`unreadCount` trong phản hồi), §2.4 (cách dùng, "99+"), §1.3 (chặn: không tính vào số chưa đọc) |
| Consumer | Người dùng cuối (EU) |
| Chain | 149 RD-05 (lớp data, controller, màn) · **150 chuông** (phiếu này) |

## 3. Yêu cầu chức năng

- **FR-T150-1 — Gọi số chưa đọc.** Thêm vào lớp data của TASK-149:
  - `NotificationApi.unreadCount()` gọi `GET /notification/unread-count`;
  - `NotificationRepository.fetchUnreadCount()` trả `Result<int>`.
- **FR-T150-2 — Một nguồn số chưa đọc.** Thêm `unreadCountControllerProvider` (không autoDispose, sống theo phiên) ở `lib/core/shared/notifications/state/unread_count_controller.dart`.
  - `build()` gọi `fetchUnreadCount()`.
  - Có `refresh()` để gọi lại và `set(int)` để nhận số từ chỗ khác.
  - Khai `retry: (_, _) => null` (riverpod 3.5.0 tự thử lại provider lỗi; mẫu ở `feed_controller.dart`, `person_controller.dart`).
  - Kiểu giá trị là `int?`. `build()` không ném; mọi lỗi đều cho `AsyncData(null)`:
    - `Err` của repository;
    - lỗi khi đọc `notificationRepositoryProvider` chưa gắn. Riverpod 3.5.0 bọc lỗi này trong `ProviderException`, nên bắt `Object`.
  - Nhờ vậy các test dựng Trang chủ mà không gắn bản giả vẫn chạy (§11 A2).
  - `refresh()` không đặt `AsyncLoading`: trong lúc chờ, giữ giá trị cũ. Về `Ok(n)` thì đặt `n`; về `Err` thì đặt `null`, phần máy chủ về 0 (AC-T150-6).
  - Có số lượt (`_generation`), tăng ở mỗi `build()` và mỗi `set()`. Lượt `refresh()` về mà số lượt đã đổi thì bỏ kết quả (§6.5, §6.6). `build()` cũng là một lượt đang gọi: đặt cờ của mình khi bắt đầu, gỡ khi xong. `refresh()` tới lúc `build()` còn chờ thì bỏ (§6.5).
- **FR-T150-3 — Đồng bộ từ RD-05.** `notificationInboxController` (TASK-149) gọi `unreadCountController.set(unreadCount)` sau mỗi §2.2 và §2.3 trả `Ok`. Lời gọi đặt sau bước kiểm `ref.mounted` của TASK-149 FR-T149-2.
- **FR-T150-4 — Huy hiệu chuông.** `_Header` trong `home_screen.dart` nhận tổng `server + local`:
  - `server` là giá trị của `unreadCountControllerProvider`; đang tải hoặc lỗi thì tính `0`;
  - `local` là `AppState.unreadNotices` như hiện có.
  - `isLoading` thì phần máy chủ là `0`, không đọc `value`: sau khi dọn rồi dựng lại, riverpod còn giữ số của tài khoản trước trong lúc tải. Hết tải thì đọc `value ?? 0`. `refresh()` không đặt đang tải (FR-T150-2), nên chuông giữ số cũ và không nháy về 0 khi gọi lại.
  - Tổng bằng `0` thì ẩn huy hiệu như hiện có. Tổng lớn hơn 99 thì nhãn là "99+".
- **FR-T150-5 — Lúc gọi lại** (contract §2.4: không hỏi định kỳ). `HomeScreen` gọi `refresh()` vào ba lúc:
  - sau khi `_openNotices` quay về (`await` lời `push`);
  - khi app chuyển sang `resumed`: một `AppLifecycleListener(onResume: …)` trong `HomeScreen`, tạo ở `initState`, huỷ ở `dispose`. Chỉ nghe ở đây, không thêm vào `didChangeAppLifecycleState` của `app.dart`, để không gọi trùng. Trang chủ nằm dưới mọi màn trong phiên (kể cả khi RD-05 đè lên), nên nghe ở đây đủ cho câu "khi trở lại màn hình" của contract §2.4.
  - `HomeScreen` là `StatefulWidget`, nên gọi qua `ProviderScope.containerOf(context, listen: false).read(unreadCountControllerProvider.notifier).refresh()`. Đây là cách `home_screen.dart` đang đọc provider ở chỗ khác. Huy hiệu đọc số trong `Consumer` có sẵn quanh `_Header`.
  - Lần mở Trang chủ đầu tiên sau đăng nhập đã do `build()` của controller gọi.
- **FR-T150-6 — Dọn khi đổi phiên.** `_endSession` trong `lib/app/app.dart` dọn `unreadCountControllerProvider` với **mọi** giá trị `keepData`: đăng xuất, phiên hết hạn, xoá tài khoản.
  - Không đặt trong `_wipe`: phiên hết hạn chạy `_closeSession(expired: true)` với `keepData: true`, nên `_wipe` không chạy. Khi đó số cũ còn lại, và đăng nhập lại cùng tài khoản thì `build()` không gọi lại §2.4.
  - Dọn bằng `addPostFrameCallback` (`if (mounted) container.invalidate(…)`), giống `_wipe`. Phải chờ Trang chủ gỡ khỏi cây, không thì provider dựng lại ngay và gọi máy chủ khi phiên đã đóng.
  - Dọn thêm một lần ở `_signIn`, trước khi dựng Trang chủ: phản hồi §2.2, §2.3 về lúc RD-05 đang đóng có thể đặt lại số của tài khoản cũ sau khi `_endSession` đã dọn.
  - Lần đăng nhập sau, Trang chủ dựng lại, `build()` gọi §2.4. Đây là lời gọi "sau khi đăng nhập" của contract §2.4.

## 4. Giao diện & Trạng thái

Không có màn mới. Nút chuông và huy hiệu ở RD-01 giữ nguyên bố cục, `Badge` hiện có.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải số lần đầu | Huy hiệu theo phần tính trên máy (`local`); không có vòng xoay |
| Đang gọi lại | Giữ số cũ tới khi có số mới |
| Có số | Tổng `server + local`; lớn hơn 99 thì "99+" |
| Bằng 0 | Không có huy hiệu |
| Lỗi, mất mạng | Huy hiệu theo phần tính trên máy, không báo lỗi. Chuông vẫn mở RD-05, và RD-05 có trạng thái lỗi riêng (TASK-149) |

Màn rỗng, lỗi có Thử lại và mất mạng thuộc RD-05 (TASK-149 §4). Chuông không có trạng thái rỗng riêng: không có số thì ẩn huy hiệu, như rule 04 (không hiện 0). `Badge` đọc được cho trình đọc màn hình như hiện có.

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer.

| Method · Path | Request | Response `200` `{ success, data }` |
|---|---|---|
| `GET /api/app/v1/notification/unread-count` | Không query, không body | `data: { unreadCount: int }` |

Đọc thêm `unreadCount: int` trong `data` của §2.2 (`{ notification, unreadCount }`) và §2.3 (`{ markedCount, unreadCount }`). TASK-149 đã đọc hai giá trị này vào kết quả repository. Field lạ bỏ qua (rule 04).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Số chưa đọc chỉ sống trong provider theo phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. **Không hỏi định kỳ** (contract §2.4). Không dùng `Timer.periodic` hay vòng lặp.
2. **Số máy chủ thắng số trên màn.** Sau §2.2, §2.3 thì lấy `unreadCount` của phản hồi, không tự trừ 1. Một lượt đọc hết có thể còn `unreadCount > 0` vì thông báo tới sau đó (§2.3).
3. **Hai nguồn không trùng nhau.** Dòng tính trên máy (nhắc lịch, dòng sau cờ `uncontractedNotices`) không có trên máy chủ, nên cộng hai số không đếm trùng.
4. **Nhãn "99+"** là chuỗi số, không cần l10n. Tổng bằng đúng 99 thì vẫn hiện "99".
5. **Gọi chồng.** `refresh()` gọi khi lượt trước chưa xong thì bỏ lượt sau. `set()` tới trong lúc một lượt `refresh()` đang chạy thì kết quả của lượt đó bị bỏ khi về, vì nó được hỏi trước lúc RD-05 đọc.
6. **Đổi phiên.** Xem FR-T150-6: dọn ở `_endSession` sau khung hình, với mọi giá trị `keepData`. Phiên sau luôn đọc số mới.
   - Biên đã biết: `_endSession` gọi `popUntil`. Nếu RD-05 đang mở, `await push` trong `_openNotices` trả về và có thể gọi `refresh()` một lần khi phiên đã đóng. Lời gọi đó trả 401, vô hại.
   - Lúc đó Trang chủ đã gỡ khỏi cây nên không còn ai nghe provider; kết quả 401 có thể vẫn đặt `null`. Vô hại: phiên sau đọc lại provider đã `invalidate`, nên `build()` mới gọi §2.4 và ghi đè giá trị này. Chấp nhận, không thêm cờ phiên.
7. **Không log số hay id.** Số chưa đọc không nhạy cảm nhưng phiếu không thêm chỗ log nào.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Chưa đăng ký tài khoản | `ACCOUNT_NOT_REGISTERED` (403) · theo `account-api.md` §4.1 | Không báo; huy hiệu theo phần tính trên máy |
| Hết phiên | `AUTH_*` (401) → `UnauthenticatedFailure` | Như trên; luồng hết phiên của app xử lý riêng |
| Mất mạng, lỗi mạng, máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | Như trên; lần trở lại màn hình sau thì gọi lại |

§2.4 không có mã lỗi riêng (contract §4).

## 8. NFR liên quan

- Rule 04: không hiện 0 thay cho "không biết"; lỗi không làm vỡ Trang chủ.
- Contract §2.4: không hỏi định kỳ, để tiết kiệm pin và lượt gọi.
- NFR-02: không log.

## 9. Acceptance Criteria (EARS)

- **AC-T150-1** — WHEN mở Trang chủ sau đăng nhập, THE SYSTEM SHALL gọi `GET /notification/unread-count` một lần và hiện huy hiệu bằng `unreadCount + AppState.unreadNotices`.
- **AC-T150-2** — IF tổng lớn hơn 99, THEN THE SYSTEM SHALL hiện nhãn "99+".
- **AC-T150-3** — WHEN quay về Trang chủ từ RD-05, THE SYSTEM SHALL gọi lại §2.4.
- **AC-T150-4** — WHEN app trở lại màn hình (`resumed`) lúc đang ở Trang chủ, THE SYSTEM SHALL gọi lại §2.4.
- **AC-T150-5** — WHEN RD-05 nhận `unreadCount` từ §2.2 hoặc §2.3, THE SYSTEM SHALL đổi huy hiệu theo số đó mà không chờ gọi §2.4.
- **AC-T150-6** — IF §2.4 lỗi, THEN THE SYSTEM SHALL hiện huy hiệu chỉ theo phần tính trên máy và không báo lỗi.
- **AC-T150-7** — WHEN đăng xuất hoặc phiên hết hạn, THE SYSTEM SHALL bỏ số chưa đọc của tài khoản cũ.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T150-1 | `RemoteNotificationRepository.fetchUnreadCount()` trả `{unreadCount: 3}` | Đúng một request `GET …/notification/unread-count`; `Ok(3)` |
| TC-T150-2 | `fetchUnreadCount()` trả 500 | `Err(ServerFailure)` |
| TC-T150-3 | Controller: bản giả trả `5`, rồi `set(2)` | Giá trị `5`, rồi `2`; không có lời gọi mạng thêm |
| TC-T150-4 | Controller: `refresh()` hai lần liền, lượt đầu chưa xong | Bản giả chỉ nhận một lời gọi |
| TC-T150-5 | Controller: `notificationRepositoryProvider` không được gắn | `AsyncData(null)` (`value == null`, `hasError == false`); không có exception lọt ra test; không có timer thử lại treo cuối test |
| TC-T150-5b | Controller: `refresh()` chờ một `Completer`; trong lúc chờ gọi `set(2)`; rồi `Completer` xong với `7` | Giá trị là `2` |
| TC-T150-5c | Controller: `refresh()` chờ một `Completer`; `invalidate`, `build()` mới trả `0`; rồi `Completer` cũ xong với `4` | Giá trị là `0` |
| TC-T150-5d | Controller: giá trị `3`; `refresh()` chờ một `Completer` | Trong lúc chờ, `value == 3`; `Completer` xong với `Err(ServerFailure)` thì `value == null` |
| TC-T150-6 | Widget Trang chủ: bản giả trả `3`, `AppState()` không có dòng trên máy | Nhãn `Badge` là "3" |
| TC-T150-7 | Widget Trang chủ: bản giả trả `120` | Nhãn "99+" |
| TC-T150-8 | Widget Trang chủ: bản giả trả `ServerFailure`, `AppState` có 1 dòng trên máy chưa đọc | Nhãn "1"; không có snackbar |
| TC-T150-9 | Widget: Trang chủ với số `2` → chạm chuông → RD-05 chạm một dòng, `markRead` trả `unreadCount: 1` → quay về. Lần `fetchUnreadCount` thứ hai của bản giả chờ một `Completer` chưa xong | Trước khi `Completer` xong: chuông "1" (AC-T150-5, chưa chờ §2.4); bản giả đã nhận đúng hai `fetchUnreadCount`. Cho `Completer` xong với `1`: chuông vẫn "1" |
| TC-T150-10 | Widget: lúc ở Trang chủ, gửi `AppLifecycleState.inactive` rồi `resumed` (`tester.binding.handleAppLifecycleStateChanged`, như `_resume` ở `test/app/sign_out_test.dart`). Chỉ gửi `resumed` khi đang `resumed` thì `AppLifecycleListener` bỏ qua | Bản giả nhận thêm đúng một `fetchUnreadCount` |
| TC-T150-11 | `test/app/sign_out_test.dart`: tài khoản A có số `4`, đăng xuất, đăng nhập B có số `0` | Trang chủ của B không có huy hiệu |
| TC-T150-11b | `test/app/sign_out_test.dart`: tài khoản A có số `4`, phiên hết hạn (`keepData: true`), đăng nhập lại A, lúc này bản giả trả `1` | Bản giả nhận thêm một `fetchUnreadCount` sau khi đăng nhập lại; chuông "1" |
| TC-T150-12 | Toàn bộ suite: `flutter test --coverage && bash scripts/ci/check-coverage.sh` | Mọi ca cũ xanh, không đổi kỳ vọng. Các file dễ đỏ nhất: `test/notifications_screen_test.dart`, `test/trip_create_widget_test.dart`, `test/itinerary_flow_test.dart`, `test/core/shared/community/community_session_test.dart`, `test/features/trip_create/`, `test/features/itinerary_options/options_redo_test.dart`, `test/me_screen_test.dart`, `test/app/`, cùng test của TASK-149 (`test/core/shared/notifications/`, `test/features/notifications/`). Trong `notifications_screen_test.dart`, ca "AC2…" (nhãn "1") và "chuông Trang chủ hiện số chưa đọc" vẫn xanh vì `withFakeProfile` không gắn repository: controller về `AsyncData(null)` nên phần máy chủ tính `0` |
| TC-T150-13 | Staging thật: `fetchUnreadCount()` bằng tài khoản thử (bỏ qua khi thiếu `API_BASE_URL` hoặc `STAGING_ID_TOKEN`) | `Ok(n)` với `n ≥ 0` |

Lớp test: unit (adapter Dio giả, controller), widget Trang chủ, staging.

Smoke trên máy thật, ghi journal của phiếu:
1. Dùng tài khoản B thích bài của A.
2. Mở app bằng A: chuông có số.
3. Mở RD-05, đọc hết, quay về: chuông hết số.
4. Đưa app xuống nền, để B theo dõi A, rồi mở lại app: chuông có số.

Đề xuất thêm vào TEST_PLAN khi đóng chuỗi: "SP-thông báo: có người theo dõi → chuông có số → mở RD-05 → chạm → RD-08 → đọc hết → chuông hết số".

## 11. Giả định & Câu hỏi mở

- **A1 — Cộng số máy chủ với số tính trên máy.** `_sourcedKinds` gồm `plan` và `reminder` (`app_state.dart:29`). Ở bản thật (`AppState()`), chỉ dòng nhắc lịch được tính trên máy; dòng `plan` tính trên máy chỉ có khi `seedNotices: true` (bản xem giao diện). Ở bản thật, hai nguồn không trùng nhau, nên tổng đúng với số dòng chưa đọc người dùng thấy ở RD-05. Bản xem giao diện có thể đếm trùng `plan` với `plan.job.completed` của máy chủ. Chấp nhận, vì bản này không nối máy chủ thật.
- **A2 — Test dựng Trang chủ không gắn bản giả.** Các test này có `notificationRepositoryProvider` không được gắn, hoặc gắn bản thật không có máy chủ. Controller về `AsyncData(null)` và chuông theo phần tính trên máy (FR-T150-2), nên kỳ vọng cũ không đổi. `test/trip_create_widget_test.dart` dùng `remoteOverrides`. Scope con trong `_host` phải override **cả** `notificationRepositoryProvider` bằng `FakeNotificationRepository` **và** `unreadCountControllerProvider.overrideWith(UnreadCountController.new)`. Lý do: provider không khai `dependencies` vẫn đọc ở scope gốc (comment ở `_host` dòng 79–81; mẫu `feedControllerProvider.overrideWith2` của TASK-109). Chỉ đổi phần dựng.
- **A3 — Thông báo đẩy, WebSocket.** Khi có FCM (phiếu §2.5, ADR-E12), lời gọi `refresh()` lúc nhận đẩy thêm ở phiếu đó.

## 12. Files to Create/Modify

- `lib/core/shared/notifications/data/notification_api.dart` — sửa (thêm `unreadCount()`)
- `lib/core/shared/notifications/data/remote_notification_repository.dart` — sửa (thêm `fetchUnreadCount()`)
- `lib/core/shared/notifications/domain/notification_repository.dart` — sửa (thêm `fetchUnreadCount()`)
- `lib/core/shared/notifications/state/unread_count_controller.dart` — tạo mới
- `lib/core/shared/notifications/state/notification_inbox_controller.dart` — sửa (gọi `set(unreadCount)`)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa (`_Header` nhận tổng, "99+", gọi lại khi quay về và khi `resumed`)
- `lib/app/app.dart` — sửa (`_endSession` dọn `unreadCountControllerProvider` sau khung hình)
- `test/support/fake_notification_repository.dart` — sửa (thêm `fetchUnreadCount`)
- `test/core/shared/notifications/remote_notification_repository_test.dart` — sửa (TC-T150-1, 2)
- `test/core/shared/notifications/unread_count_controller_test.dart` — tạo mới
- `test/features/trip_create/home_bell_unread_test.dart` — tạo mới
- `test/app/sign_out_test.dart` — sửa (TC-T150-11)
- `test/trip_create_widget_test.dart` — sửa (chỉ `_host`: gắn bản giả và `unreadCountControllerProvider.overrideWith`)
- `test/staging/notification_inbox_staging_test.dart` — sửa (TC-T150-13)
