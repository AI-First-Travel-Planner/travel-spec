# TASK-205: Lên lịch qua chat với La Cà
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: BUG-015 (blocks) — câu trả lời của cuộc hỏi chung; đã merge 31/12/2026 (travel-backend PR 192)
**Parallel**: no — `ReplyRunner.java`, `AssistantIT.java`, `GeminiAssistantModel.java` với các phiếu La Cà khác

> Phần 1 của CR-024. Bình chốt 31/12/2026; Sang đồng ý, Bình báo lại cùng ngày. Phần 2 (cuộc La Cà của từng chuyến) là phiếu khác.

## 1. Mục đích & Phạm vi
Ví dụ: người dùng nhắn "lên lịch Vũng Tàu 3 ngày", rồi "thứ Sáu tuần sau", rồi "5 triệu". La Cà hỏi từng điều còn thiếu; đủ thì App mở màn tạo chuyến đã điền sẵn.

**In-scope:** gom thông tin qua nhiều tin; chọn câu hỏi tiếp theo; `tripDraft` trong trả lời; câu lệnh và schema riêng cho cuộc hỏi chung; đo bằng Gemini thật.

**Out-of-scope:** La Cà tự tạo chuyến; màn tạo chuyến và bong bóng nhắc (App); cuộc theo chuyến; sửa lịch bằng câu nói (câu lệnh `assistant.v3` giữ nguyên).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 (trợ lý La Cà) · FL-05 (thông tin tuỳ chọn, dữ liệu thiếu) | |
| CR | CR-024 §4.1 | |
| PRD hệ | FR-AI-04 | Câu lệnh mới có version, chạy eval |
| ADR | ADR-E03 | Không có quyết định mới |
| Contract | `assistant-api.md` v0.5 §3.6, §3.8 · `trip-api.md` §3.2 | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | |

## 3. Yêu cầu chức năng
- **FR-T205-1 — Đọc thông tin.** AI cho biết người dùng có đang nhờ lên lịch không và những gì họ vừa nói. AI không điền thay điều chưa nói.
- **FR-T205-2 — Ghép và kiểm.** Code ghép vào bản đang có và kiểm theo giới hạn của `TripInput`.
- **FR-T205-3 — Hỏi tiếp.** Code chọn đúng một câu hỏi. Câu hỏi AI tự viết khi đang gom bị bỏ.
- **FR-T205-4 — Nhớ.** Bản đang có lưu cùng cuộc trò chuyện, không phụ thuộc 6 tin gần nhất.

## 4. Giao diện & Trạng thái
Không có màn. Trạng thái tin như `assistant-api.md` §2.2.

## 5. Giao diện tích hợp & Dữ liệu
`GET …/assistant/messages/{messageId}` thêm `tripDraft` (`assistant-api.md` §3.8). Dữ liệu gửi AI thêm tên các điểm đến và bản đang có, trừ ngân sách.

## 5b. Data model & Migration
`V51`: `assistant_message.trip_draft jsonb`, null được. Mỗi trả lời thuộc việc lên lịch ghi một bản; bản mới nhất của cuộc là bản đang dùng. Ghi cùng giao dịch với câu trả lời. Xoá cùng tin nhắn.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Nói số ngày rồi mới nói ngày đi | Tính ngày về từ hai điều đó |
| Đổi ngày đi khi đã đủ | Giữ số ngày, dời ngày về |
| Đổi số ngày khi đã đủ | Giữ ngày đi, đổi ngày về |
| Ngày đã qua, ngày về trước ngày đi, quá 14 ngày | Bỏ ngày sai, nói rõ, hỏi lại |
| Số ngày ít hơn số điểm đến | Hỏi lại số ngày |
| Nơi ngoài danh mục | Giữ điểm đến cũ, liệt kê các nơi lên lịch được |
| Ngân sách ≤ 0, số người ngoài 1–20 | Bỏ qua, giữ giá trị cũ |
| Nêu thêm sở thích | Cộng vào danh sách |
| Hỏi chuyện khác giữa chừng | Trả lời bình thường, bản đang có giữ nguyên |
| Đang gom mà câu có thông tin mới nhưng AI không nhận là lên lịch | Vẫn ghép |
| Nói không đi nữa | Bỏ hết; lần sau gom từ đầu |

**AI đề xuất:** ý định, thông tin đọc được, lời đáp, nơi gợi ý. **Code quyết:** giá trị nào nhận, còn thiếu gì, hỏi gì, đủ chưa.

## 7. Xử lý lỗi
Không thêm mã lỗi.

## 8. NFR liên quan
Vẫn một lần gọi AI mỗi câu. Nhật ký không ghi câu hỏi, câu trả lời, bản đang có.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T205-1** — WHEN người dùng nhờ lên lịch mà thiếu trường bắt buộc, THE SYSTEM SHALL trả `missing` và hỏi đúng một điều.
- [ ] **AC-T205-2** — WHEN đủ điểm đến, ngày đi, ngày về, ngân sách, THE SYSTEM SHALL trả `isReady = true` và không tạo chuyến.
- [ ] **AC-T205-3** — IF giá trị không hợp lệ THEN THE SYSTEM SHALL không đưa vào `tripDraft` và nói rõ lý do.
- [ ] **AC-T205-4** — WHEN người dùng hỏi chuyện khác rồi nói tiếp thông tin chuyến, THE SYSTEM SHALL ghép vào bản cũ.
- [ ] **AC-T205-5** — WHEN người dùng bỏ ý định, THE SYSTEM SHALL bỏ bản đang có.
- [ ] **AC-T205-6** — THE SYSTEM SHALL không gửi ngân sách đã gom cho AI.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01 → TC-05 | Unit `TripDraftTest` | Gom nhiều lượt và thứ tự hỏi; đổi ngày; giá trị sai; trường tuỳ chọn; lưu rồi đọc lại |
| TC-06, TC-07 | Unit `TripPlanningTest` | Bỏ câu hỏi của AI, nơi lạ, không gửi ngân sách; hỏi chuyện khác, bỏ ý định |
| TC-08 | Tích hợp `AssistantIT` | Cả cuộc qua API, không có chuyến nào được tạo |
| TC-09 | Unit `GeminiAssistantModelTest` | Dữ liệu gửi, đọc trả lời, ngày giờ sai định dạng |
| TC-10 | Eval Gemini thật EVAL-05 | `evalAssistantChat`: LH-01 → LH-07 và TL-01 → TL-10, mỗi ca 5 lần, đạt khi ≥ 4/5 |

LH-02, LH-05, LH-06 trước đây chấm "chỉ sang màn Lên lịch với AI"; từ phiếu này chấm "gom được Vũng Tàu 3 ngày", theo CR-024.

**Map TEST_PLAN:** EVAL-05

## 11. Giả định & Câu hỏi mở
- App tự mở màn tạo chuyến một lần khi `isReady = true`; không có câu hỏi mở phía Backend.

## 12. Files to Create/Modify
- `prompts/assistant-chat.v1.md` — tạo mới
- `src/main/resources/db/migration/V51__assistant_trip_draft.sql` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/domain/TripDraft.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/TripPlanning.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/api/dto/TripDraftResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/api/dto/AssistantMessageResponse.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/persistence/AssistantRepository.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/AssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiAssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — sửa
- `afp-backend/docs/specs/data-model.md` — sửa
