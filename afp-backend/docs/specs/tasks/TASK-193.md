# TASK-193: Nhắn riêng: cuộc, tin, bù tin
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 phiên, chung với TASK-194
**Chain**: CH-193-chat (1/2)
**Dependencies**: TASK-188 (`VisiblePosts`, đọc bài check-in; số migration sau V47)
**Parallel**: no — cùng file `ErrorCode`, `ApiPaths` với TASK-187, 188

> Viết 30/12/2026. Bình chốt 30/12/2026: làm ngay sau check-in. Theo travel-backend issue 162 và bản nháp RD `chat.md`.

## 1. Mục đích & Phạm vi
Hai người nhắn riêng: mở cuộc, gửi chữ, ảnh, nơi, bài, trả lời, đọc lại, bù tin, thu hồi, thả tim, đã đọc.

**In-scope:** `chat-api.md` v0.1 §2.1, §2.2, §2.4 → §2.9; giữ ảnh, giữ nơi; xoá tài khoản.

**Out-of-scope:** người để nhắn, tìm, gửi cho nhiều người (TASK-194); nhóm chuyến, La Cà trong nhóm, WebSocket, đẩy, báo cáo tin (`chat-api.md` §1.2); phía App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-73, FR-KP-72 (RD) | R-12.1, R-12.5, AC-NN-89.2 |
| PRD hệ | FR-BE-67 | AC-BE-67.1 → 67.6 |
| Contract | `chat-api.md` v0.1 | CASC-E-055 |
| Design (consumer) | RD-03 | |

## 3. Yêu cầu chức năng
- **FR-T193-1 — Module `chat`.** Không đọc bảng module khác: hồ sơ, chặn, bài, nơi đã lưu qua một cửa ở `community`; nơi qua `PlaceService`; ảnh qua `MediaService`.
- **FR-T193-2 — Một cặp một cuộc.** Cặp id xếp thứ tự, ràng buộc duy nhất; mở đồng thời ⇒ cùng cuộc.
- **FR-T193-3 — Số thứ tự.** Mọi lần ghi tin khoá dòng cuộc rồi mới cấp `seq`, `syncSeq`, nên thứ tự commit trùng thứ tự số: đọc theo mốc không sót.
- **FR-T193-4 — Gửi.** Kiểm trường → cuộc → tin trùng `clientMessageId` → giới hạn → nội dung → ghi, trong một giao dịch cùng `Idempotency-Key`. Kết quả của khoá chỉ lưu id tin; phát lại thì đọc tin hiện tại.
- **FR-T193-5 — Quyền theo người đọc.** Bài trong tin kiểm quyền theo người đọc mỗi lần trả; không lộ gì khi không xem được.
- **FR-T193-6 — Thu hồi.** Xoá chữ, nơi, bài, tim, thôi giữ ảnh, cùng giao dịch.
- **FR-T193-7 — Xoá tài khoản.** Cuộc còn cho người kia, bỏ người gửi; cả hai xoá, kể cả cùng lúc ⇒ xoá cuộc.
- **FR-T193-8 — Dựng theo lô.** Danh sách cuộc, trang tin: số truy vấn không phụ thuộc số dòng.
- **FR-T193-9 — Log.** Chỉ id. Không log chữ, bản xem trước.

## 5. Giao diện tích hợp & Dữ liệu
Theo contract. Không gọi dịch vụ ngoài.

## 5b. Data model & Migration
`V48__chat.sql` (CR-022 cũng giữ tạm V48, V49; chọn số cuối lúc ghép):
- `chat_conversation`: hai tài khoản (`ON DELETE SET NULL`), người mở, `last_seq`, `last_sync_seq`, lúc có tin cuối. Duy nhất theo cặp.
- `chat_member`: mốc đã đọc, tắt thông báo; đi theo tài khoản và cuộc.
- `chat_message`: người gửi (`SET NULL`), `seq`, `sync_seq`, loại, chữ, chữ để tìm (bỏ dấu, chữ thường), ảnh (`SET NULL`, duy nhất), nơi (FK không cascade), bài (không FK: hai bảng), tin trả lời, lúc thu hồi. Duy nhất `(cuộc, seq)`, `(cuộc, sync_seq)`, `(cuộc, người gửi, client_message_id)`.
- `chat_heart`: tin, tài khoản.

## 6. Quy tắc nghiệp vụ & Biên
- ⏳ 30 tin trong 60 giây mỗi người (CQ-E21): khoá theo người gửi để gửi song song không vượt.
- Người kia xoá tài khoản giữa lúc gửi ⇒ `409 CHAT_RECIPIENT_UNAVAILABLE`.
- Nơi có trong tin không bị xoá khi nạp lại dữ liệu, chỉ bị ẩn; tin vẫn hiện nơi.

## 7. Xử lý lỗi
Theo contract §4.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN hai người cùng mở cuộc với nhau THE SYSTEM SHALL trả cùng một cuộc.
- [ ] WHEN gọi `since` với mốc lần trước THE SYSTEM SHALL trả mọi tin mới hoặc đổi, không sót, kể cả khi nhiều tin gửi song song.
- [ ] WHEN gửi lại cùng khoá hoặc cùng `clientMessageId` THE SYSTEM SHALL trả cùng tin, không tạo thêm.
- [ ] IF hai người chặn nhau THEN THE SYSTEM SHALL ẩn cuộc và trả `404` ở mọi thao tác; bỏ chặn thì hiện lại đủ.
- [ ] IF người đọc không xem được bài trong tin THEN THE SYSTEM SHALL trả `postUnavailable = true`, không kèm thông tin bài.
- [ ] WHEN thu hồi THE SYSTEM SHALL xoá nội dung ở CSDL và thôi giữ ảnh.
- [ ] WHEN một người xoá tài khoản THE SYSTEM SHALL giữ cuộc cho người kia, không còn tên, ảnh người đã xoá.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `ChatIT` | Mở cuộc: mới, đã có, chính mình, không có, đã chặn; hai bên mở cùng lúc | `201`, `200`, mã lỗi đúng; một cuộc |
| TC-02 | Integration | Danh sách: thứ tự, tin cuối, chưa đọc, lọc `unread`, cuộc chưa có tin, phân trang | Đúng contract §2.1, §3.1 |
| TC-03 | Integration | Gửi chữ, ảnh, nơi, bài, trả lời; dữ liệu sai từng trường | `201`; mã lỗi đúng, không ghi gì |
| TC-04 | Integration | Lịch sử: mới nhất, `before`, `hasMore`; `since` sau thu hồi, thả tim; mốc quá cũ, mốc quá mới | Đúng tập; `409` |
| TC-05 | Integration | Gửi lại cùng khoá, cùng `clientMessageId`; khoá sau `MEDIA_NOT_READY` | Một tin; chạy lại được |
| TC-06 | Integration | 20 tin gửi song song từ hai phía, đồng thời đọc `since` | `seq` liên tục, đọc không sót |
| TC-07 | Integration | Quá 30 tin mỗi phút | `429`, `Retry-After`; người khác vẫn gửi được |
| TC-08 | Integration | Thu hồi: của mình, lặp lại, của người khác; thả tim tin đã thu hồi | Đúng mã; CSDL không còn chữ; ảnh xoá được |
| TC-09 | Integration | Bài `followers`, `private`, đã xoá trong tin, đọc từ hai phía | Người gửi thấy, người kia `postUnavailable` |
| TC-10 | Integration | Chặn, bỏ chặn | Ẩn, `404`; hiện lại |
| TC-11 | Integration | Đã đọc: tăng, không lùi, quá tin cuối; tắt thông báo | Đúng số |
| TC-12 | Integration | Xoá tài khoản một bên, cả hai bên | Còn, ẩn danh; mất hẳn |
| TC-13 | Integration | Ảnh, nơi đang ở trong tin | Không xoá được ảnh; nơi được giữ |
| TC-14 | Integration | Lỗi khi ghi tin (người thứ ba gọi, ghi hỏng giữa chừng) | Không tốn `seq`, không giữ ảnh |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-13

## 11. Giả định & Câu hỏi mở
CQ-CH-01 → 03 ở contract §7.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V48__chat.sql` — tạo mới
- `src/main/java/com/aitravelplanner/chat/{api,application,domain,persistence}/…` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/CommunityChatQueries.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
- `src/test/java/com/aitravelplanner/chat/ChatIT.java` — tạo mới
- `docs/db/MIGRATIONS.md`, `.claude/rules/03-structure.md` — sửa
