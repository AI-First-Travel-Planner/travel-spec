# TASK-073: Trợ lý La Cà — gửi câu và hỏi trạng thái trả lời
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (2/5): 074 → 073 → 075 → 078 → 079
**Dependencies**: TASK-074 (file) · `assistant-api.md` v0.1 §2.1, §2.2, §2.3 (contract, cùng PR spec, CASC-E-033)
**Parallel**: no — trùng `AssistantService.java`, `ReplyRunner.java`, `AssistantIT.java` với TASK-075, 079

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Người dùng gửi một câu và nhận trả lời chạy nền, có giới hạn lượt và giới hạn số lần gọi AI.

**In-scope:** 3 endpoint §2.1, §2.2, §2.3; bảng V37; thread pool, phục hồi; trả lời hỏi chung.

**Out-of-scope:** sửa lịch (TASK-075), danh sách, mở lại, xoá cuộc trò chuyện, ảnh, ghi nhớ sở thích, streaming.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 · OFL-37, 39 (một phần) | |
| BRD | SR-ATP-30 · FR-ATP-31 | |
| ADR | ADR-E02 Decision 3 (thread pool + bảng), 8 | |
| Contract | `assistant-api.md` v0.1 §2.1, 2.2, 2.3, 3.2, 3.5 | |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T073-1 — Gửi câu.** Một giao dịch: khoá cuộc, kiểm đang chờ, trừ lượt, ghi câu và trả lời `pending`, chốt `Idempotency-Key`. Commit xong mới giao cho thread pool.
- **FR-T073-2 — Trả lời.** Chạy nền; gọi AI, thử lại tối đa một lần khi lỗi thử lại được và còn giờ. Mọi lần kết thúc chỉ ghi khi trả lời còn `pending`; kết quả về muộn bị bỏ.
- **FR-T073-3 — Lượt.** Đếm theo ngày Việt Nam của lúc gửi, trừ có điều kiện `used < limit` trong một câu lệnh. Hoàn cùng giao dịch với chuyển `unsupported`/`failed`, vào đúng ngày đã trừ.
- **FR-T073-4 — Trần gọi AI.** Trước mỗi lần gọi (cả lần thử lại) tăng `calls` có điều kiện `calls < 60` trong một câu lệnh, không hoàn. Chạm trần ⇒ chặn câu mới `429`; câu đang chờ ⇒ `failed`, hoàn lượt.
- **FR-T073-5 — Hỏi chung.** Trả `text` của AI và tối đa 5 thẻ nơi đi; ID lạ hoặc trùng thì bỏ thẻ đó.
- **FR-T073-6 — Phục hồi.** Mỗi 10 giây chuyển `failed` và hoàn lượt cho trả lời `pending` quá 60 giây; lúc khởi động chuyển mọi trả lời `pending`. Mỗi 10 phút xoá hẳn cuộc im quá 2 giờ; endpoint coi cuộc đó là không còn ngay từ lúc quá 2 giờ, không chờ dọn.

## 4. Giao diện & Trạng thái
n/a — App nhận `pending`, `completed`, `unsupported`, `failed`.

## 5. Giao diện tích hợp & Dữ liệu
Theo contract §2.1, §2.2, §2.3, §3.1, §3.2, §3.5.

## 5b. Data model & Migration
`V37__assistant.sql`, dùng cho cả chain:
- `assistant_conversation`: `account_id` FK cascade, `trip_id` FK cascade nullable, `created_at`, `last_message_at`.
- `assistant_message`: `conversation_id` FK cascade, `role`, `status`, `unsupported_reason`, `content`, `suggestions` jsonb, `proposal` jsonb, `quota_day`, `created_at`, `completed_at`, `seq`. Unique một phần: một trả lời `pending` mỗi cuộc.
- `assistant_quota`: PK (`account_id`, `day`), `used ≥ 0`, `calls ≥ 0`, FK cascade.

## 6. Quy tắc nghiệp vụ & Biên
- Không đủ giờ cho một lần gọi trọn vẹn trước hạn 60 giây ⇒ không gọi.
- Trần 60 = gấp đôi 30 lượt, vì một câu có thể gọi hai lần. Cả hai là cấu hình (`ASSISTANT_DAILY_LIMIT`, `ASSISTANT_DAILY_CALL_LIMIT`).
- Không log câu hỏi, câu trả lời, ngoại lệ có nội dung.

## 7. Xử lý lỗi
Theo contract §4. AI lỗi, đầu ra sai schema, hàng đợi đầy ⇒ `failed`, hoàn lượt.

## 8. NFR liên quan
Một lần gọi AI tối đa 25 giây; tổng 60 giây.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng gửi câu hợp lệ THE SYSTEM SHALL trả `202`, trừ một lượt và trả lời trong 60 giây.
- [ ] WHILE một cuộc có câu đang chờ THE SYSTEM SHALL từ chối câu mới của cuộc đó, không trừ lượt.
- [ ] IF đã dùng hết lượt trong ngày Việt Nam THEN THE SYSTEM SHALL trả `429` kèm `resetsAt`.
- [ ] IF tổng lần gọi AI trong ngày đạt trần THEN THE SYSTEM SHALL không gọi AI nữa, kể cả khi các câu trước đã được hoàn lượt.
- [ ] IF cuộc không có câu mới quá 2 giờ THEN THE SYSTEM SHALL trả `404` và xoá hẳn nội dung.
- [ ] WHEN tiến trình chết khi đang trả lời THE SYSTEM SHALL chuyển `failed` và hoàn đúng một lượt.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-08a | Integration `AssistantIT` | Hỏi chung, hỏi tiếp | Theo contract |
| TC-10 | Integration | `unsupported`, `failed` | Hoàn lượt |
| TC-11a | Integration | Hết lượt; lượt của ngày trước | `429` + `resetsAt`; ngày mới tính lại |
| TC-11b | Integration | Câu hoàn lượt và câu lỗi; chạm trần rồi gửi; chạm trần khi đang chờ | `calls` vẫn tăng; `429`, `remaining = 0`; `failed`, không gọi, hoàn lượt |
| TC-11c | Integration | 8 lần gọi cùng lúc, trần 3 | Đúng 3 lần được gọi |
| TC-12 | Integration | Gửi lại cùng key; body sai; cuộc, chuyến của người khác | Một câu, một lượt; `422`; `404` |
| TC-13 | Integration | Hai câu cùng lúc vào một cuộc; nhiều câu cùng lúc khi còn một lượt | Một `202`, còn lại `409`/`429` |
| TC-14 | Integration | Quá 60 giây; quét trước rồi kết quả về muộn; kết quả trước rồi quét; quét hai lần | `failed`, hoàn đúng một lần, kết quả đầu thắng |
| TC-15 | Integration | Lưu kết quả lỗi; hàng đợi đầy | `failed`, hoàn lượt, không còn `pending` |
| TC-16 | Integration | Im 119 phút, 121 phút; xoá chuyến, xoá tài khoản | Còn đọc được; `404` rồi xoá hẳn, lượt giữ nguyên; mất theo |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
Không có.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V37__assistant.sql` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/api/AssistantController.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/api/dto/AssistantMessageResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/AssistantExecutorConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/AssistantMaintenance.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/AssistantRules.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/PastTurns.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/domain/UnsupportedReason.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/persistence/AssistantRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `.env.example` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `src/test/java/com/aitravelplanner/support/WebLayerTest.java` — sửa
- `.claude/rules/03-structure.md` — thêm dòng module
- `docs/db/MIGRATIONS.md` — thêm V37
- `postman/travel-backend.postman_collection.json` — thêm 3 request
- `docs/progress/journal/2026-12-21-task-073-tro-ly-la-ca.md` — tạo mới, chung cho cả chain
