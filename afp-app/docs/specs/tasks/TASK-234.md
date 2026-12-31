# TASK-234: RD-03 Nhóm trò chuyện của chuyến, mở từ Quản lý chuyến đi

**Complexity**: S (công ~4h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-230-di-cung-nhau (5/5) — TASK-230 vai trò trong chuyến, rời chuyến → TASK-231 thành viên của chuyến (RD-13) → TASK-232 mời và duyệt người vào → TASK-233 tham gia bằng mã, lời mời của tôi → **TASK-234 nhóm trò chuyện của chuyến**
**Dependencies**: TASK-231 (blocks) — cùng sửa RD-11d và cổng điều hướng dùng chung · TASK-136, TASK-196 (blocks, đã vào `main`) — màn cuộc trò chuyện riêng, gửi, đọc, bù tin · `chat-api.md` v0.3 (contract, đã ký, staging có route từ 31/12/2026)
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: mã của cả chuỗi nằm ở một nhánh, vào `main` cùng lúc, nên năm phiếu cùng sửa cổng điều hướng, RD-11d và `lib/core/debug_log/logger/debug_log_redactor.dart` (TASK-230, 231, 232, 233). Ngoài chuỗi: TASK-199, TASK-201 (`lib/features/chat/state/chat_thread_controller.dart`), TASK-221 (`lib/app/community_navigator.dart`). Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt 31/12/2026: năm phiếu theo luồng, viết khớp với mã đã có (journal `2026-12-31-phieu-di-cung-nhau-rd-13.md`). Cả chuỗi thay TASK-037. Mã đã có ở nhánh `app/feat/noi-di-cung-nhau-rd-13`, đối chiếu ở commit `f45b5c95`; commit và chú thích trong mã mang số TASK-037. Mã ở travel-connect PR #369. `/task-review`: chưa chạy, Sang chốt 31/12/2026 mở PR luôn. Chờ Sang duyệt.

## 1. Mục đích & Phạm vi

Máy chủ đã có một nhóm trò chuyện cho mỗi chuyến, gồm mọi thành viên có tài khoản. Phiếu này mở nhóm đó từ Quản lý chuyến đi và dùng lại màn cuộc trò chuyện riêng: đọc, gửi, bù tin như cũ, thêm tên người gửi.

**Trong phạm vi**
- Mục "Trò chuyện" ở RD-11d, mở nhóm của chuyến.
- Tên người gửi ở đầu mỗi lượt tin; tin bị ẩn vì chặn; người gửi đã xoá tài khoản.

**Ngoài phạm vi**
- Cuộc nhóm trong danh sách RD-03 và thẻ "Nhóm", tấm "Thông tin" của nhóm: số dự kiến TASK-137. Bấm cuộc nhóm ở danh sách vẫn ra màn chờ như hiện nay.
- Bình chọn, @La Cà, tin hệ thống trong nhóm: máy chủ chưa có (B-27).
- Thả tim, trả lời, thu hồi, gửi kèm (số dự kiến TASK-197, 198); tin tức thì (TASK-199).
- Bản prod: trò chuyện chưa bật nên không có mục này.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-72: AC-KP-72.5; các AC khác ở phiếu sau |
| Feature List | F-72 |
| Userflow | UF-12 |
| CR | CR-027 |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` khung RD-03b phần tin nhắn · `rd-11-chuyen-di-cua-toi.md` khung RD-11d mục "Trò chuyện" · export `rd-03-tro-chuyen@states.png`, `rd-11-chuyen-di-cua-toi@states.png` |
| Contract | `afp-ecosystem/api-contracts/chat-api.md` v0.3 §1.5, §2.4, §2.5, §2.8, §2.12, §3.1, §3.2 |
| ADR | ADR-E07 |
| NFR | NFR-02 · rule 04 |
| Consumer | Mọi thành viên có tài khoản, kể cả Người xem |
| Chain | TASK-230, 231 dựng RD-11d theo vai trò và cổng điều hướng mà phiếu này thêm một lối |

## 3. Yêu cầu chức năng

- **FR-T234-1 — Mở nhóm của chuyến.** "Trò chuyện" ở RD-11d mở nhóm; chưa có nhóm thì máy chủ tạo. Mọi vai trò mở được, kể cả chuyến đi một mình.
- **FR-T234-2 — Tên người gửi.** Trong nhóm, tên hiện một lần ở đầu mỗi lượt tin liền nhau của một người. Tin của mình và cuộc riêng không có tên.
- **FR-T234-3 — Tin bị ẩn, người gửi không còn.** Tin của người chặn nhau hiện câu thay thế; người đã xoá tài khoản có tên chung.
- **FR-T234-4 — Dùng chung màn cuộc riêng.** Gửi, thử lại, đọc trang cũ, bù tin, đánh dấu đã đọc như TASK-136.

## 4. Giao diện & Trạng thái

- **RD-11d:** "Trò chuyện" đứng đầu khối 1. Bản chưa bật trò chuyện thì ẩn.
- **Màn cuộc:** tiêu đề là tên chuyến máy chủ trả. Tên người gửi chữ nhỏ trên bong bóng đầu lượt, một dòng, dài thì cắt.
- Tin bị ẩn: "Tin nhắn từ người bạn đã chặn", kiểu chữ như tin đã thu hồi. Người đã xoá tài khoản: "Người dùng đã xoá".

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang mở nhóm, đang tải | Như cuộc riêng | Không |
| Chưa có tin | Như cuộc riêng | Gõ tin |
| Lỗi máy chủ, mất mạng | Như cuộc riêng | "Thử lại" |
| Không còn trong chuyến | Câu của máy chủ "Không tìm thấy chuyến đi." | Không có "Thử lại" |
| Gửi lỗi | Như cuộc riêng, giữ tin | Gửi lại |

Trình đọc màn hình đọc mỗi tin kèm tên người gửi; chữ tên phía trên bong bóng không đọc thêm lần nữa. Chữ 130% ở khung 360dp, tên dài không tràn.

## 5. Giao diện tích hợp & Dữ liệu

**`POST /api/app/v1/chat/trips/{tripId}/group`** (§2.12). `Authorization: Bearer`; không có thân, không cần `Idempotency-Key`. `201` vừa tạo, `200` đã có: `{ success, data: Conversation }`.

| `Conversation` §3.1 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUID | — | Đọc và gửi tin |
| `title` | string | — | Tiêu đề màn |
| `canSend` | boolean | — | Luôn `true` ở nhóm |
| `kind`, `tripId`, `participants`, `coverPhoto`, `isMuted`, `unreadCount`, `lastMessage` | | | Chưa dùng ở phiếu này |

**`GET …/conversations/{id}/messages`** (§2.4, đã có). Phần đọc thêm của `ChatMessage` §3.2:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `sender` | `ProfileSummary` | ✔ | Tên người gửi; `null` là đã xoá tài khoản |
| `hiddenByBlock` | boolean | — | `true` thì hiện câu thay thế, không đọc nội dung. Vắng ở máy chủ cũ thì là `false` |

Gửi tin (§2.5), đánh dấu đã đọc (§2.8) giữ nguyên.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Mỗi chuyến một nhóm.** Gọi lại nhận cùng nhóm nên không cần khoá chống gửi trùng.
2. **Chuyến đi một mình** vẫn có "Trò chuyện"; nhóm chỉ được tạo khi bấm vào (AC-KP-72.5).
3. **Lượt tin** là các tin liền nhau, cùng ngày, cùng người gửi. Hai người khác nhau gửi liền nhau là hai lượt.
4. **Chặn trong nhóm** không ẩn cả nhóm, chỉ ẩn nội dung tin của người đó.
5. **Rời hoặc bị đưa ra** thì mở nhóm nhận `404`; tin đã gửi ở lại nhóm.
6. **Nhật ký gỡ lỗi** không ghi nội dung tin; tên hội thoại, tên người bị che.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Câu của máy chủ, không có "Thử lại" |
| `CHAT_CONVERSATION_NOT_FOUND` | 404 | theo `chat-api.md` §4 | theo `chat-api.md` §4 | Như cuộc riêng |
| Lỗi khác khi đọc, gửi | — | — | — | Như TASK-136 §7 |
| Mất mạng, 5xx | — | — | — | Khối chung, "Thử lại" |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log nội dung tin, tên người, tên hội thoại.
- Rule 04: đủ bốn trạng thái, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T234-1** WHILE bản app có trò chuyện THE SYSTEM SHALL hiện "Trò chuyện" ở RD-11d cho mọi vai trò; WHILE chưa có THE SYSTEM SHALL ẩn mục này.
- **AC-T234-2** WHEN bấm "Trò chuyện" THE SYSTEM SHALL mở nhóm của đúng chuyến, tạo nhóm nếu chưa có, và hiện tên chuyến trên thanh trên (AC-KP-72.5).
- **AC-T234-3** WHILE ở trong nhóm THE SYSTEM SHALL hiện tên người gửi một lần ở đầu mỗi lượt tin của người khác, và đọc tên đó cho trình đọc màn hình.
- **AC-T234-4** IF tin có `hiddenByBlock` THEN THE SYSTEM SHALL hiện "Tin nhắn từ người bạn đã chặn"; IF người gửi không còn tài khoản THEN THE SYSTEM SHALL ghi "Người dùng đã xoá".
- **AC-T234-5** WHEN gửi tin trong nhóm THE SYSTEM SHALL xử lý như cuộc riêng.
- **AC-T234-6** IF người dùng không còn trong chuyến THEN THE SYSTEM SHALL hiện câu của máy chủ và không mời "Thử lại".

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | Test trên nhánh |
|---|---|---|---|---|
| TC-01 | Kho: mở nhóm | `POST /api/app/v1/chat/trips/t1/group`, không thân, không khoá; tên "Đà Nẵng · Hội An", là nhóm | 2 | `trip_group_chat_test.dart` |
| TC-02 | Kho: tin có `sender`, `hiddenByBlock`; tin không có hai field | Đọc đúng; vắng là không ẩn | 3, 4 | `trip_group_chat_test.dart` |
| TC-03 | Năm tin: Minh Anh hai tin, Hà Trần một, mình một, Minh Anh một | "Minh Anh" hai lần, "Hà Trần" một lần; nhãn đọc có tên | 3 | `trip_group_chat_test.dart` |
| TC-04 | Tin của người đã chặn; tin không còn người gửi | Hai câu ở §4, không lộ nội dung | 4 | `trip_group_chat_test.dart` |
| TC-05 | Gửi "Chào cả nhà" | Gửi một tin, tin hiện trong cuộc | 5 | `trip_group_chat_test.dart` |
| TC-06 | Mở nhóm nhận `TRIP_NOT_FOUND` | "Không tìm thấy chuyến đi.", không có "Thử lại" | 6 | `trip_group_chat_test.dart` |
| TC-07 | RD-11d: bản có và chưa có trò chuyện, vai trò Người xem | Có mục và mở đúng chuyến; không có mục | 1, 2 | `trips_collab_test.dart`, `community_navigator_test.dart` |
| TC-08 | Chữ 130% ở khung 360, tên người gửi dài | Không tràn | 3 | `trip_group_chat_test.dart` |
| TC-09 | Cuộc riêng: các ca của TASK-136 | Kỳ vọng giữ nguyên | 5 | `chat_thread_controller_test.dart` |

- `chat_thread_controller_test.dart`, `chat_thread_harness.dart` chỉ thêm tham số mở theo chuyến, kỳ vọng giữ nguyên.
- **Smoke:** SP-75 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1 (Sang chốt 31/12/2026).** Phần này nằm trong chuỗi vì mã đã làm cùng nhánh. Phiếu có 1 route mới, 23 file, trong trần.
- **A2.** Design đặt tên nhóm là "Nhóm {thành phố}" ở tấm Thông tin. App dùng `title` máy chủ trả; tấm đó chưa làm.
- **A3.** Tin mới của người khác về theo nhịp bù tin của cuộc riêng (TASK-136); tức thì chờ TASK-199.
- **A4.** Vào `main` thì B-27 ghi phần mở nhóm đã xong ở app.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/features/chat/data/chat_api.dart` — sửa
- `lib/features/chat/data/dto/chat_dto.dart` — sửa
- `lib/features/chat/data/dto/chat_dto.freezed.dart` — sửa (sinh tự động)
- `lib/features/chat/data/dto/chat_dto.g.dart` — sửa (sinh tự động)
- `lib/features/chat/data/remote_chat_thread_repository.dart` — sửa
- `lib/features/chat/domain/chat_thread.dart` — sửa
- `lib/features/chat/domain/chat_thread_repository.dart` — sửa
- `lib/features/chat/state/chat_thread_controller.dart` — sửa
- `lib/features/chat/presentation/chat_thread_screen.dart` — sửa
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (mở nhóm, bản có trò chuyện không)
- `lib/app/community_navigator.dart` — sửa
- `lib/features/trips/presentation/trip_manage_screen.dart` — sửa (mục "Trò chuyện")
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che tên hội thoại)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/features/chat/trip_group_chat_test.dart` — tạo mới
- `test/features/chat/chat_thread_harness.dart` — sửa
- `test/features/chat/chat_thread_controller_test.dart` — sửa (thêm tham số)
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/trips/presentation/trips_collab_test.dart` — sửa
- `test/app/community_navigator_test.dart` — sửa
- `test/core/debug_log/logger/app_redaction_test.dart` — sửa

Tổng 23 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`), `docs/progress/CHECKLIST-TINH-NANG.md` và `docs/progress/BLOCKERS.md` (B-27) sửa cùng PR theo rule 13, không tính vào số file trên.
