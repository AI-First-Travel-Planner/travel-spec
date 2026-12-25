# TASK-102: RD-39e — Loại thông báo đọc và lưu qua backend staging

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-101-cai-dat (2/3): TASK-101 người đã chặn → **TASK-102 loại thông báo** → TASK-103 văn bản pháp lý và gỡ dòng chưa có máy chủ
**Dependencies**: TASK-101 (file) — cùng thêm vào `data_overrides.dart`, `strings.dart` và hai tệp test cũ; hai phiếu nối hai nguồn khác nhau nên không tách tệp được
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-102` (25/12) ra tệp trùng với phiếu chưa làm: TASK-101 (`test/privacy_delete_test.dart`, `test/settings_screen_test.dart`; làm trước) · TASK-103 (`settings_screen.dart`, `privacy_screen.dart`, hai tệp test; làm sau) · `lib/core/di/data_overrides.dart` (TASK-030, 034, 035, 037–040, 043, 086) và `lib/core/l10n/strings.dart` (TASK-030, 033, 034, 040–042, 099, 100), mỗi phiếu chỉ thêm hoặc bớt dòng riêng, ai merge sau thì gộp. Các phiếu trùng còn lại đã merge
**Trạng thái**: Task-review PASS (tự chấm 25/12). Sang duyệt 25/12, gồm phần Type B (§10) và giả định (§11). Quy trình cỡ M (rule 11).

## 1. Mục đích & Phạm vi

Màn "Thông báo" trong Cài đặt có sáu công tắc, tất cả chỉ lưu trên máy. Máy chủ nhận hai loại: thay đổi trong chuyến và cộng đồng. Phiếu này cho hai công tắc đó đọc và lưu trên máy chủ, ẩn bốn công tắc chưa có (Sang chốt 25/12/2026 "Còn 2 công tắc").

App chưa nhận thông báo đẩy (FCM chờ ADR-AP). Lựa chọn được lưu ngay bây giờ và có hiệu lực khi app nhận đẩy.

**Trong phạm vi:** màn RD-39e; nhãn "Đang bật", "Đang tắt" của dòng Thông báo ở Quyền riêng tư đọc theo máy chủ.

**Ngoài phạm vi:**
- Xin quyền thông báo, khối "Thông báo đang tắt", đăng ký thiết bị (AC-TK-12.2, 12.3): cần FCM và quyền máy, làm cùng FR-KP-77.
- Nhắc lịch, Trễ giờ và thời tiết, Lời mời và yêu cầu, Tin nhắn: chưa có trên máy chủ, ghi ở handoff.
- Hộp thông báo RD-05.

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-TK-12: phần "cài đặt thông báo lưu ở máy chủ", AC-TK-12.1 (phía app: lưu lựa chọn) |
| Quy tắc | USERFLOW v1.2 R-13.1 |
| FL | F-12 (Should) |
| US + Journey | UF-13: RD-39 → RD-39e · RD-47 → RD-39e |
| NFR | PRD v0.9 NFR-10, NFR-11 |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-39-cai-dat.md` (màn con "Thông báo", khung RD-39e) · `rd-47-quyen-rieng-tu.md` (dòng Thông báo) · `exports/screens/rd-39-cai-dat@states.png` |
| Contract CONSUME | `notification-api.md` v0.1 §2.6, §3.4 |
| Consumer | Người dùng cuối |
| Chain | TASK-101 (1/3) làm trước · TASK-103 (3/3) làm sau |

## 3. Yêu cầu chức năng

- **FR-T102-1 — Đọc.** Mở màn thì đọc `GET /notification/settings`. Công tắc hiện đúng giá trị máy chủ, không hiện giá trị mặc định của app trong lúc chờ.
- **FR-T102-2 — Hai công tắc.** Nhóm "Đi cùng nhau": "Thay đổi trong chuyến" (`tripChanges`). Nhóm "Cộng đồng": "Người theo dõi và bài mới" (`community`). Nhóm "Trên đường đi" và bốn công tắc còn lại không hiện. Công tắc vắng trong phản hồi thì ẩn (contract §3.4).
- **FR-T102-3 — Lưu.** Đổi công tắc thì công tắc chuyển ngay và gửi `PATCH` chỉ có công tắc đó. Trong lúc gửi, cả hai công tắc khoá. Thành công thì theo giá trị máy chủ trả. Lỗi thì công tắc về như cũ và báo lỗi kèm "Thử lại".
- **FR-T102-4 — Nhãn ở Quyền riêng tư.** Có ít nhất một công tắc bật thì "Đang bật", tắt cả hai thì "Đang tắt", chưa đọc được thì không hiện nhãn. Quay lại từ màn Thông báo thì nhãn theo lựa chọn vừa lưu.

## 4. Giao diện & Trạng thái

Màn: RD-39e theo page spec, chỉ còn hai công tắc.

| Trạng thái | Hiển thị |
|---|---|
| **Đang tải** | `StateView` đang tải, chưa có công tắc |
| **Rỗng** (phản hồi không có công tắc nào app biết) | Trạng thái lỗi có "Thử lại" |
| **Lỗi** · **mất mạng** khi đọc | `StateView` tương ứng, có "Thử lại" |
| Lỗi · mất mạng khi lưu | Công tắc về như cũ, snackbar có "Thử lại" |
| Có dữ liệu | Hai nhóm, câu cuối "Loại đã tắt vẫn có trong mục Thông báo của ứng dụng." |

**Chữ đổi:** câu phụ của "Thay đổi trong chuyến" từ "Khi có người sửa lịch, ghi chi tiêu" thành "Khi AI lên xong lịch trình"; "Người theo dõi và bài mới" thêm câu phụ "Người theo dõi mới, lượt thích, bình luận" (A1).

## 5. Giao diện tích hợp & Dữ liệu

Trích `notification-api.md` v0.1 §2.6, §3.4. Cần `Authorization`; `PATCH` không cần `Idempotency-Key`.

| Method · path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/notification/settings` | không có | `{ success, data: NotificationSettings }` |
| `PATCH /api/app/v1/notification/settings` | body JSON có đúng một trong hai field dưới; field vắng thì máy chủ giữ nguyên; `null` hoặc field lạ là `422` | `{ success, data: NotificationSettings }` đầy đủ |

`NotificationSettings`:

| Field | Kiểu | Bắt buộc trong PATCH | Mặc định của máy chủ |
|---|---|---|---|
| `tripChanges` | boolean | Không | `true` |
| `community` | boolean | Không | `false` |

App đọc hai field dạng có thể vắng; vắng thì ẩn, không coi là tắt.

## 5b. Data model & Migration

n/a: không lưu cục bộ. `LaunchStore.pushKinds` không còn màn nào đọc; phiếu này không sửa `LaunchStore` và không đẩy lựa chọn cũ trên máy lên máy chủ (A2).

## 6. Quy tắc nghiệp vụ & Biên

- Công tắc chỉ điều khiển thông báo đẩy; hộp thông báo luôn ghi (contract CQ-NT-01).
- Bấm nhanh nhiều lần: khi đang gửi, lần bấm sau bị bỏ qua, chỉ có một `PATCH` đang chạy.
- "Thử lại" gửi lại đúng công tắc và giá trị vừa lỗi.
- RD-39e và RD-47 dùng chung một nguồn trạng thái; không đọc hai lần khi đi từ RD-47 sang RD-39e.
- Đăng xuất rồi vào tài khoản khác: đọc lại từ máy chủ, không thấy giá trị của tài khoản trước.
- Rời màn khi đang lưu: không exception.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | Theo `messageVi` máy chủ trả | Theo `messageEn` máy chủ trả | Công tắc về như cũ, snackbar `messageVi` |
| `AUTH_*` | 401 | Theo contract | Theo contract | Như lỗi đọc các màn khác; không làm riêng |
| 5xx, hết thời gian chờ | — | Câu chung của app | — | Đọc: trạng thái lỗi. Lưu: về như cũ, snackbar "Thử lại" |
| Mất mạng | — | Câu mất mạng của app | — | Như trên, dùng câu mất mạng |

## 8. NFR liên quan

- NFR-10: đủ bốn trạng thái. NFR-11: cả dòng bấm được, cao ít nhất 48dp, trình đọc màn hình đọc tên và bật hay tắt; chữ 130% không tràn.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1): WHEN người dùng mở màn Thông báo THE SYSTEM SHALL hiện hai công tắc theo giá trị lưu trên máy chủ.
- AC-2 (FR-1): WHILE chưa đọc xong THE SYSTEM SHALL không hiện công tắc nào.
- AC-3 (FR-2): THE SYSTEM SHALL không hiện công tắc cho loại máy chủ chưa trả về.
- AC-4 (FR-3): WHEN người dùng đổi một công tắc THE SYSTEM SHALL chỉ gửi công tắc đó lên máy chủ.
- AC-5 (FR-3): IF lưu lỗi THEN THE SYSTEM SHALL trả công tắc về giá trị trước và báo lỗi kèm "Thử lại".
- AC-6 (FR-3): WHEN người dùng tắt app rồi mở lại THE SYSTEM SHALL hiện đúng lựa chọn đã lưu.
- AC-7 (FR-4): WHEN người dùng tắt cả hai công tắc rồi quay lại Quyền riêng tư THE SYSTEM SHALL hiện "Đang tắt" ở dòng Thông báo.
- AC-8 (FR-4): IF chưa đọc được cài đặt THEN THE SYSTEM SHALL không hiện "Đang bật" hay "Đang tắt".

## 10. Test Cases

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Máy chủ trả `tripChanges: true`, `community: false` | Công tắc đầu bật, công tắc sau tắt; không có "Trên đường đi", "Nhắc lịch", "Trễ giờ và thời tiết", "Lời mời và yêu cầu", "Tin nhắn" | SP-20 |
| TC-02 | Phản hồi thiếu `community`; có field lạ | Chỉ hiện "Thay đổi trong chuyến"; không lỗi đọc | — |
| TC-03 | **Đang tải** · **rỗng** (`data: {}`) · **lỗi** 500 · **mất mạng** | Đúng mục 4; "Thử lại" đọc lại | SP-20 |
| TC-04 | Bật "Người theo dõi và bài mới" | Bật ngay; 1 `PATCH` body đúng `{"community": true}` | SP-20 |
| TC-05 | Tắt "Thay đổi trong chuyến" bằng cách bấm vào chữ | 1 `PATCH` body đúng `{"tripChanges": false}` | — |
| TC-06 | Đang gửi, bấm lại và bấm công tắc kia | Chỉ 1 `PATCH`; hai công tắc khoá tới khi xong | — |
| TC-07 | `PATCH` trả 500, "Thử lại" thành công | Về như cũ, snackbar; lần sau gửi đúng body cũ, công tắc đổi | — |
| TC-08 | `PATCH` **mất mạng** · `422` | Về như cũ; câu mất mạng · `messageVi` | — |
| TC-09 | Máy chủ trả giá trị khác lựa chọn vừa gửi | Công tắc theo máy chủ | — |
| TC-10 | Quyền riêng tư: một bật · cả hai tắt · đang tải · lỗi | "Đang bật" · "Đang tắt" · không nhãn · không nhãn | — |
| TC-11 | Từ Quyền riêng tư mở Thông báo, tắt hết, quay lại | "Đang tắt"; tổng cộng 1 `GET` | SP-20 |
| TC-12 | Rời màn khi `PATCH` chưa xong | Không có exception | — |
| TC-13 | Bốn cỡ màn, chữ 1,3, sáng và tối | Không tràn; dòng ≥48dp | — |
| TC-14 | Staging (chạy khi có tài khoản thử): đọc, đổi `community`, đọc lại, trả về giá trị đầu | Lần đọc sau đúng giá trị vừa lưu | SP-20 |

Eval AI: n/a.

### Test cũ đổi (Type B, Sang duyệt 25/12)

`test/settings_screen_test.dart`:
- "vùng bấm: màn Loại thông báo bấm nhãn hàng là tắt": "Trễ giờ và thời tiết" đổi thành "Thay đổi trong chuyến"; kỳ vọng `store.pushKinds` đổi thành đã gửi `tripChanges: false`.
- "e: tắt một loại thông báo": "Nhắc lịch" đổi thành "Thay đổi trong chuyến"; kỳ vọng đổi như trên.
- "Quyền riêng tư, Người đã chặn mở đúng màn": chỉ thêm repository giả, giữ kỳ vọng.

`test/privacy_delete_test.dart`:
- "d: hàng Thông báo hiện Đang bật/Đang tắt…": nguồn đổi từ `pushKinds` sang repository giả, giữ kỳ vọng hai nhãn.
- Các test khác mở Quyền riêng tư: chỉ thêm repository giả, giữ kỳ vọng.

## 11. Giả định & Câu hỏi mở

- A1 — Đổi câu phụ vì máy chủ hiện chỉ đẩy "phương án AI xong" cho `tripChanges`, và theo dõi, thích, bình luận, trả lời cho `community` (contract §1.1, §3.4). Câu cũ hứa thông báo sửa lịch, chi tiêu chưa có. Tên hai công tắc giữ như Sang chốt.
- A2 — Không chuyển lựa chọn cũ trên máy lên máy chủ: các công tắc cũ chưa từng có tác dụng. `LaunchStore.pushKinds` dọn cùng các trường khác ở phiếu dọn dữ liệu giả (B-16).
- A3 — Nhãn ở Quyền riêng tư nói về lựa chọn trong app, chưa phải quyền của máy, vì app chưa có cách đọc quyền đó. Đổi khi làm FR-KP-77.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/strings.dart — sửa
- lib/features/profile/domain/notification_settings.dart — tạo mới
- lib/features/profile/domain/notification_settings_repository.dart — tạo mới
- lib/features/profile/data/notification_settings_api.dart — tạo mới
- lib/features/profile/data/remote_notification_settings_repository.dart — tạo mới
- lib/features/profile/data/dto/notification_settings_dto.dart — tạo mới
- lib/features/profile/data/dto/notification_settings_dto.freezed.dart — tạo mới
- lib/features/profile/data/dto/notification_settings_dto.g.dart — tạo mới
- lib/features/profile/state/notification_settings_controller.dart — tạo mới
- lib/features/profile/presentation/notifications_settings_screen.dart — sửa
- lib/features/profile/presentation/privacy_screen.dart — sửa
- lib/features/profile/presentation/settings_screen.dart — sửa
- test/support/fake_notification_settings_repository.dart — tạo mới
- test/features/profile/data/remote_notification_settings_repository_test.dart — tạo mới
- test/features/profile/state/notification_settings_controller_test.dart — tạo mới
- test/features/profile/presentation/notifications_settings_screen_test.dart — tạo mới
- test/staging/notification_settings_staging_test.dart — tạo mới
- test/privacy_delete_test.dart — sửa
- test/settings_screen_test.dart — sửa
- docs/progress/journal/2026-12-25-noi-backend-cai-dat.md — sửa
