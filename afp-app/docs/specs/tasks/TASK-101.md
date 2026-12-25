# TASK-101: RD-47e — Người đã chặn đọc và bỏ chặn qua backend staging

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-101-cai-dat (1/3): **TASK-101 người đã chặn** → TASK-102 loại thông báo → TASK-103 văn bản pháp lý và gỡ dòng chưa có máy chủ
**Dependencies**: none — `community-api.md` v0.1.3 đã ghim, route đã có trên staging
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-101` (25/12) ra tệp trùng với phiếu chưa làm: TASK-102, 103 (`test/privacy_delete_test.dart`, `test/settings_screen_test.dart`; làm sau phiếu này) · `lib/core/di/data_overrides.dart` (TASK-030, 034, 035, 037–040, 043, 086) và `lib/core/l10n/strings.dart` (TASK-030, 033, 034, 040–042, 099, 100), mỗi phiếu chỉ thêm hoặc bớt dòng riêng, ai merge sau thì gộp. Các phiếu trùng còn lại đã merge
**Trạng thái**: Task-review PASS (tự chấm 25/12). Sang duyệt 25/12, gồm phần Type B (§10) và giả định (§11). Quy trình cỡ M (rule 11).

## 1. Mục đích & Phạm vi

Màn "Người đã chặn" đang đọc danh sách tên trong bộ nhớ của máy. Tắt app là mất, và bấm "Bỏ chặn" không báo cho máy chủ. Phiếu này cho màn đọc danh sách của chính tài khoản và bỏ chặn thật.

**Trong phạm vi:** đọc danh sách, tải tiếp khi cuộn, bỏ chặn, hoàn tác (chặn lại), đủ bốn trạng thái màn.

**Ngoài phạm vi:**
- Chặn người từ RD-08: màn đó còn dùng dữ liệu mẫu (BLOCKERS B-17). Người chặn ở đó chưa có trong danh sách này.
- Chạm một người để mở RD-08: mở được khi RD-08 đã nối backend. Bây giờ dòng không bấm được, chỉ nút "Bỏ chặn" bấm được.
- Ảnh đại diện (contract chưa có) và số người đã chặn ở dòng Cài đặt.

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-KP-71: AC-KP-71.2 · FR-TK-10 (người đã chặn ở Quyền riêng tư) |
| Quy tắc | USERFLOW v1.2 R-12.1 |
| FL | F-71 (Must) |
| US + Journey | UF-12, UF-13: RD-39 → RD-47e, RD-47f |
| NFR | PRD v0.9 NFR-02, NFR-10, NFR-11 |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-47-quyen-rieng-tu.md` (màn "Người đã chặn", khung RD-47e, 47f) · `exports/screens/rd-47-quyen-rieng-tu@states.png` |
| Contract CONSUME | `community-api.md` v0.1.3 §2.3, §3.2, §4 · `_conventions.md` (phân trang) |
| Consumer | Người dùng cuối |
| Chain | TASK-102 (2/3), TASK-103 (3/3) làm sau |

## 3. Yêu cầu chức năng

- **FR-T101-1 — Đọc danh sách.** Mở màn thì đọc `GET /community/me/blocks`, 20 người một lần, giữ thứ tự máy chủ trả. Mỗi dòng: chữ cái đầu của tên, tên hiển thị, "@tên người dùng".
- **FR-T101-2 — Tải tiếp.** Cuộn gần cuối mà còn người thì tải trang sau. Trang sau lỗi thì giữ phần đã có, cuối danh sách có câu lỗi và "Thử lại".
- **FR-T101-3 — Bỏ chặn.** Bấm "Bỏ chặn" thì gửi `DELETE`. Trong lúc gửi, mọi nút "Bỏ chặn" tắt. Thành công thì bỏ dòng và báo "Đã bỏ chặn {tên}". Lỗi thì giữ dòng và báo lỗi.
- **FR-T101-4 — Hoàn tác.** "Hoàn tác" trên câu báo gửi `PUT` để chặn lại. Thành công thì đọc lại danh sách từ máy chủ. Lỗi thì báo lỗi, người đó vẫn đang được bỏ chặn.

## 4. Giao diện & Trạng thái

Màn: RD-47e, RD-47f theo page spec, giữ bố cục hiện có.

| Trạng thái | Hiển thị |
|---|---|
| **Đang tải** | `StateView` đang tải, thanh trên vẫn bấm quay lại được |
| **Rỗng** | Nhân vật chào, "Bạn chưa chặn ai" |
| **Lỗi** | `StateView` lỗi, có "Thử lại" |
| **Mất mạng** | `StateView` mất mạng, có "Thử lại" |
| Có dữ liệu | Danh sách, dưới cùng là câu "Bạn và người đã chặn không thấy trang, bài và không nhắn tin cho nhau." |

Bỏ chặn người cuối cùng thì chuyển sang trạng thái rỗng.

## 5. Giao diện tích hợp & Dữ liệu

Trích `community-api.md` v0.1.3 §2.3. Mọi route cần `Authorization`, không có body, không cần `Idempotency-Key`.

| Method · path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/me/blocks` | query `limit` integer, không bắt buộc, 1–50, mặc định 20 · `offset` integer, không bắt buộc, ≥0, mặc định 0 | `{ success, data: ProfileSummary[], pagination: { limit, offset, total } }` |
| `DELETE /api/app/v1/community/blocks/{accountId}` | path `accountId` UUID, bắt buộc | `{ success, data: { isBlocked: false } }` |
| `PUT /api/app/v1/community/blocks/{accountId}` | path `accountId` UUID, bắt buộc | `{ success, data: { isBlocked: true } }` |

`ProfileSummary` (§3.2): `accountId` UUID · `displayName` string \| null · `username` string \| null · `isFollowing` boolean (app không đọc).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Rời màn là bỏ, mở lại đọc từ máy chủ.

## 6. Quy tắc nghiệp vụ & Biên

- `displayName` null thì hiện "Người dùng"; `username` null thì bỏ dòng "@…", không tự ghép từ tên.
- `offset` của trang sau bằng số người đang còn trên màn, vì bỏ chặn làm danh sách trên máy chủ ngắn lại. Người trùng `accountId` chỉ hiện một lần.
- Còn trang sau khi số người trên màn nhỏ hơn `pagination.total` đã trừ người vừa bỏ chặn. Trang sau trả rỗng thì coi là hết.
- Đang bỏ chặn thì không tải tiếp; đang tải tiếp thì nút "Bỏ chặn" tắt.
- Bỏ chặn không tự theo dõi lại (contract §2.3).
- Rời màn trước khi có kết quả: không báo gì, không lỗi.
- Không ghi log tên hay mã tài khoản (NFR-02).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Khi bỏ chặn: tài khoản không còn, bỏ dòng, không có "Hoàn tác". Khi hoàn tác: báo `messageVi` |
| `COMMUNITY_BLOCK_SELF` | 422 | Bạn không thể tự chặn mình. | You cannot block yourself. | Không xảy ra ở màn này; có thì báo `messageVi` |
| `AUTH_*` | 401 | Theo contract | Theo contract | Như lỗi đọc các màn khác; không làm riêng |
| 5xx, hết thời gian chờ | — | Câu chung của app | — | Đọc: trạng thái lỗi. Bỏ chặn, hoàn tác: snackbar |
| Mất mạng | — | Câu mất mạng của app | — | Như trên, dùng câu mất mạng |

## 8. NFR liên quan

- NFR-10: đủ bốn trạng thái. NFR-11: nút "Bỏ chặn" cao ít nhất 48dp, trình đọc màn hình đọc "Bỏ chặn {tên}"; chữ 130% không tràn.
- NFR-02: không log dữ liệu cá nhân.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1): WHEN người dùng mở "Người đã chặn" THE SYSTEM SHALL hiện danh sách người đã chặn của tài khoản đang đăng nhập, lấy từ máy chủ.
- AC-2 (FR-1): IF tài khoản chưa chặn ai THEN THE SYSTEM SHALL hiện "Bạn chưa chặn ai".
- AC-3 (FR-1): IF không đọc được danh sách THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng có "Thử lại", không hiện "Bạn chưa chặn ai".
- AC-4 (FR-2): WHEN người dùng cuộn gần cuối và còn người chưa tải THE SYSTEM SHALL tải tiếp mà không lặp và không sót người.
- AC-5 (FR-3): WHEN máy chủ xác nhận bỏ chặn THE SYSTEM SHALL bỏ dòng đó và báo "Đã bỏ chặn {tên}" kèm "Hoàn tác".
- AC-6 (FR-3): IF bỏ chặn lỗi THEN THE SYSTEM SHALL giữ dòng và báo lỗi.
- AC-7 (FR-4): WHEN người dùng bấm "Hoàn tác" THE SYSTEM SHALL chặn lại người đó và hiện họ trong danh sách.

## 10. Test Cases

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Máy chủ trả 2 người | 2 dòng đúng thứ tự, đúng tên và "@"; có câu ghi chú cuối | SP-19 |
| TC-02 | `displayName`, `username` đều null; có field lạ | "Người dùng", không có "@"; không lỗi đọc | — |
| TC-03 | **Đang tải** · **rỗng** · **lỗi** 500 · **mất mạng** | Đúng trạng thái ở mục 4; "Thử lại" gọi lại và hiện danh sách | SP-19 |
| TC-04 | `total` 25, cuộn tới cuối | Gọi thứ hai có `offset=20`; đủ 25 người, không trùng | — |
| TC-05 | Như TC-04, bỏ chặn 1 người rồi mới cuộn | Gọi thứ hai có `offset=19`; đủ 24 người, không sót | — |
| TC-06 | Trang hai lỗi, "Thử lại" | 20 người còn nguyên; thử lại thì đủ 25 | — |
| TC-07 | Bỏ chặn thành công | 1 `DELETE` đúng `accountId`; mất dòng; snackbar "Đã bỏ chặn {tên}" | SP-19 |
| TC-08 | Đang bỏ chặn, bấm lại và bấm người khác | Chỉ 1 `DELETE` | — |
| TC-09 | Bỏ chặn trả 500 · mất mạng | Dòng còn; snackbar câu lỗi · câu mất mạng | — |
| TC-10 | Bỏ chặn trả `404 COMMUNITY_PROFILE_NOT_FOUND` | Mất dòng, không có "Hoàn tác" | — |
| TC-11 | "Hoàn tác" thành công · lỗi | 1 `PUT` đúng `accountId`, đọc lại, người đó hiện lại · báo lỗi, không hiện lại | SP-19 |
| TC-12 | Bỏ chặn người duy nhất | Hiện "Bạn chưa chặn ai" | — |
| TC-13 | Rời màn khi `DELETE` chưa xong | Không có exception | — |
| TC-14 | 360×800, 393×852, 400×650, 430×932, chữ 1,3, sáng và tối; tên dài | Không tràn; nút ≥48dp | — |
| TC-15 | Staging, chỉ đọc (chạy khi có tài khoản thử) | `GET` trả danh sách đọc được | SP-19 |

Eval AI: n/a.

### Test cũ đổi (Type B, Sang duyệt 25/12)

`test/privacy_delete_test.dart`:
- "e: bỏ chặn từng người": nguồn đổi từ `AppState.block` sang repository giả. Kỳ vọng `state.blocked.length == 1` đổi thành còn 1 dòng và đã gọi bỏ chặn đúng người.
- "f: chưa chặn ai" và "màn mới ở 4 cỡ màn…": chỉ thêm repository giả, giữ kỳ vọng.

`test/settings_screen_test.dart` "Quyền riêng tư, Người đã chặn mở đúng màn": chỉ thêm repository giả, giữ kỳ vọng.

## 11. Giả định & Câu hỏi mở

- A1 — Bỏ dòng sau khi máy chủ xác nhận, không bỏ trước rồi trả lại, để không báo "Đã bỏ chặn" khi chưa thật.
- A2 — Dòng chưa bấm được để mở RD-08 cho tới khi B-17 xong; page spec giữ nguyên lối ra này.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/strings.dart — sửa
- lib/features/profile/domain/blocked_person.dart — tạo mới
- lib/features/profile/domain/blocked_people_repository.dart — tạo mới
- lib/features/profile/data/blocked_people_api.dart — tạo mới
- lib/features/profile/data/remote_blocked_people_repository.dart — tạo mới
- lib/features/profile/data/dto/blocked_person_dto.dart — tạo mới
- lib/features/profile/data/dto/blocked_person_dto.freezed.dart — tạo mới
- lib/features/profile/data/dto/blocked_person_dto.g.dart — tạo mới
- lib/features/profile/state/blocked_people_controller.dart — tạo mới
- lib/features/profile/presentation/blocked_people_screen.dart — sửa
- test/support/fake_blocked_people_repository.dart — tạo mới
- test/features/profile/data/remote_blocked_people_repository_test.dart — tạo mới
- test/features/profile/state/blocked_people_controller_test.dart — tạo mới
- test/features/profile/presentation/blocked_people_screen_test.dart — tạo mới
- test/staging/blocked_people_staging_test.dart — tạo mới
- test/privacy_delete_test.dart — sửa
- test/settings_screen_test.dart — sửa
- docs/progress/journal/2026-12-25-noi-backend-cai-dat.md — sửa
