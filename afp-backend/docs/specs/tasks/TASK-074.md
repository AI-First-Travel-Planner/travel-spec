# TASK-074: Trợ lý La Cà — adapter Gemini và dữ liệu gửi đi
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (1/5): 074 → 073 → 075 → 078 → 079
**Dependencies**: ADR-E03 adapter Gemini (file, đã merge) · `assistant-api.md` v0.1 §3.6, §5 (contract)
**Parallel**: no — trùng `prompts/assistant.v1.md`, `MockAssistantModel.java` với TASK-075, 079

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Gọi Gemini cho La Cà với đúng phần dữ liệu cần thiết.

**In-scope:** adapter `AssistantModel` thật và mock; prompt `assistant.v1.md`; chọn địa điểm; bớt và che dữ liệu; trang chính sách.

**Out-of-scope:** endpoint (TASK-073), dự báo thời tiết, vector.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 | |
| ADR | ADR-E03 (Gemini REST) · ADR-E07 (mock) · ADR-E02 Decision 8 | |
| Contract | `assistant-api.md` v0.1 §3.6, §5 | |
| Rule | 07 · 03 luật 1, 2, 4 | |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T074-1 — Adapter.** `AssistantModel` thật và mock. Yêu cầu là JSON tách khỏi chỉ dẫn; ID gửi dạng mã ngắn (`p1`, `a1`), adapter đổi về UUID, mã lạ ⇒ `null`. Đầu ra: `outcome`, `text`, `suggestions[]`, `changes[]`.
- **FR-T074-2 — Chọn địa điểm.** Từ dữ liệu của điểm đến: câu có tên điểm đến (có dấu, không dấu, tên gọi khác) thì điểm đó đứng trước; nơi vừa gợi ý, vừa đề xuất luôn có mặt, trừ nơi đang nằm ở ngày không gửi khi có gửi ngày khác; cộng điểm theo tên nơi, món, nhu cầu, sở thích; rồi theo đánh giá. Chia đều giữa các điểm đến, tối đa 120.
- **FR-T074-3 — Chỉ gửi phần cần.** Gửi lịch của ngày được nêu và ngày có nơi được nhắc tên; câu không nêu ⇒ theo câu gần nhất có nêu; "cả chuyến", "mọi ngày" hoặc chuyến một ngày ⇒ mọi ngày; không rõ ⇒ không gửi hoạt động nào (contract §3.6). Email và số điện thoại Việt Nam trong câu hỏi, câu cũ được che.
- **FR-T074-4 — Trang chính sách.** Nêu dữ liệu gửi, dữ liệu lưu, cách xoá, 55 ngày Google giữ.

## 4. Giao diện & Trạng thái
n/a

## 5. Giao diện tích hợp & Dữ liệu
Contract §3.6. Môi trường `INTEGRATION_AI=real` phải dùng khoá của dự án đã bật thanh toán.

## 5b. Data model & Migration
n/a

## 6. Quy tắc nghiệp vụ & Biên
- Che bằng luật nên chỉ bắt được email và số điện thoại; tên người, địa chỉ thì không.
- La Cà không có dự báo thời tiết: hỏi ngày cụ thể ⇒ nói chưa có dữ liệu, chỉ nêu mức thường gặp theo mùa.

## 7. Xử lý lỗi
Lỗi mạng, `429`, `5xx`, đầu ra sai schema ⇒ `AssistantModelException`, có cờ thử lại được hay không.

## 8. NFR liên quan
Không log câu hỏi, câu trả lời, khoá.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN câu nêu rõ ngày THE SYSTEM SHALL chỉ gửi AI lịch của những ngày liên quan.
- [ ] IF không xác định được ngày THEN THE SYSTEM SHALL không gửi hoạt động của ngày nào.
- [ ] IF câu có email hoặc số điện thoại Việt Nam THEN THE SYSTEM SHALL che trước khi gửi AI.
- [ ] THE SYSTEM SHALL không gửi UUID, email tài khoản, tên, ngân sách cho AI.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-05 | Unit `PlaceRetrievalTest` | Câu có tên điểm đến, món, không có gì; giới hạn | Đúng nhóm, chia đều, ≤ 120 |
| TC-07a | Unit `GeminiAssistantModelTest` | Máy chủ HTTP giả: yêu cầu, đổi mã, lỗi, log | Không có UUID, không log nội dung |
| TC-07b | Unit `SentDataTest` | Email, các dạng số điện thoại, số khác; câu nêu một ngày, nhiều ngày, khoảng ngày, ngày tháng, tên nơi, câu nối tiếp, không rõ | Che đúng, giữ số khác; đúng ngày; không rõ thì rỗng |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. OQ-27: thời hạn 55 ngày đã rõ; vùng xử lý dữ liệu vẫn mở.
2. Chất lượng câu trả lời thật chưa có bộ chấm; kiểm tay trên staging.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/ai/AssistantModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiAssistantModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiClient.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — sửa, dùng chung `GeminiClient`
- `src/main/java/com/aitravelplanner/integrations/ai/AiIntegrationConfig.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/OpeningHoursText.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/domain/PlaceRetrieval.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/domain/PersonalData.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/domain/RelevantDays.java` — tạo mới
- `prompts/assistant.v1.md` — tạo mới
- `prompts/README.md` — sửa
- `src/main/resources/static/legal/privacy.html` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiAssistantModelTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/domain/PlaceRetrievalTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/domain/SentDataTest.java` — tạo mới
