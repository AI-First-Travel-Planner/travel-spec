# TASK-214: Nhóm chat của chuyến
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 phiên
**Chain**: CH-212-collab (3/3)
**Dependencies**: TASK-212, TASK-193, 194 (chat), TASK-202 → 204 (WebSocket, thông báo tin)
**Parallel**: no

> Viết 31/12/2026. Theo travel-backend issue 162. Hiệu lực khi PR CR-027 được duyệt.

## 1. Mục đích & Phạm vi
Ví dụ: chuyến Đà Nẵng có Lan, Minh, Hoa. Lan nhắn "7h xuất phát nhé", Minh và Hoa thấy ngay trong nhóm "Đà Nẵng · Hội An".

**In-scope:** `chat-api.md` v0.3 §1.5, §2.12 và mọi đường cuộc cho `trip_group`; WebSocket, thông báo tin cho nhóm.

**Out-of-scope:** gọi `@`, La Cà trong nhóm, tin hệ thống, bình chọn, báo cáo một tin.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-72 (RD) | AC-KP-72.3 → 72.5, R-12.5 |
| PRD hệ | FR-BE-69 | AC-BE-69.1 → 69.6 |
| Contract | `chat-api.md` v0.3, `realtime-api.md` v0.2, `notification-api.md` v0.3 | CASC-E-062 |
| Design (consumer) | RD-03 | |

## 3. Yêu cầu chức năng
- **FR-T214-1 — Thành viên nhóm theo thành viên chuyến.** Module `chat` nghe việc vào, ra chuyến và ghi trong cùng giao dịch.
- **FR-T214-2 — Mốc vào.** Mỗi người có mốc `joined_seq`; mọi đường đọc, tìm, trả lời, thả tim chỉ thấy tin sau mốc.
- **FR-T214-3 — Chặn trong nhóm.** Che theo người đọc, cả hai chiều; không phát chữ của tin qua WebSocket cho người bị che.
- **FR-T214-4 — Gửi nơi trong lịch.** Hỏi module `itinerary`; nơi tự thêm của chuyến cũng gửi được.
- **FR-T214-5 — Thông báo** cho từng người còn trong nhóm, chưa tắt, không chặn nhau với người gửi; gộp và giới hạn như nhắn riêng.
- **FR-T214-6 — Nhắn riêng không đổi:** test cũ của chat giữ nguyên kỳ vọng.

## 5b. Data model & Migration
`V58__chat_trip_group.sql`: `chat_conversation` thêm `trip_id` (cascade, duy nhất), ràng buộc một cuộc là cặp hoặc nhóm; `chat_member` thêm `joined_seq` mặc định 0.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Hai người cùng mở nhóm lần đầu | Một nhóm |
| Bị đưa ra khỏi chuyến khi đang gửi tin | Ai giữ khoá cuộc trước thì thắng; sau khi ra thì `404` |
| Rời rồi vào lại | Mốc mới, không thấy tin lúc vắng mặt |
| Trả lời tin của người đã chặn nhau | `404 CHAT_REPLY_NOT_FOUND` |
| Chuyến bị xoá | Nhóm, tin mất; ảnh trong tin được trả lại để dọn |

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người thứ hai vào chuyến THE SYSTEM SHALL có nhóm chứa đủ thành viên có tài khoản.
- [ ] WHEN một thành viên gửi tin THE SYSTEM SHALL cho mọi thành viên khác thấy tin, đúng số chưa đọc.
- [ ] WHILE một người mới vào THE SYSTEM SHALL không trả tin gửi trước lúc vào.
- [ ] WHEN một người rời chuyến THE SYSTEM SHALL trả `404` cho cuộc đó và ngừng phát tin tới họ.
- [ ] IF người gửi và người đọc chặn nhau THEN THE SYSTEM SHALL che nội dung và không thông báo.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripGroupChatIT` | Mở nhóm: một mình, nhiều người, cùng lúc, người ngoài | Đúng mã; một nhóm |
| TC-02 | Integration | Ba người gửi, đọc, bù tin, thu hồi, tim, đã đọc, tắt thông báo | Đúng contract |
| TC-03 | Integration | Vào sau, rời, vào lại, bị đưa ra | Đúng mốc; `404` |
| TC-04 | Integration | Chặn trong nhóm: lịch sử, tin cuối, chưa đọc, tìm, thông báo | Che đủ |
| TC-05 | Integration | Gửi nơi trong lịch, nơi tự thêm, nơi khác | `201`; `422` |
| TC-06 | Integration | Thông báo và WebSocket cho nhóm | Đủ người, không có người ngoài |
| TC-07 | Integration | Xoá chuyến, xoá tài khoản một thành viên | Nhóm mất; tin còn, ẩn danh |
| TC-08 | Regression | Toàn bộ test nhắn riêng | Không đổi kỳ vọng |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-17

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V58__chat_trip_group.sql` — tạo mới
- `src/main/java/com/aitravelplanner/chat/{api,application,domain,persistence}/…` — sửa
- `src/main/java/com/aitravelplanner/realtime/…`, `notification/…` — nhiều người nhận
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/chat/TripGroupChatIT.java` — tạo mới
- `docs/db/MIGRATIONS.md` — sửa
