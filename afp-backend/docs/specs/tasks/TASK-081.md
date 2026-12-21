# TASK-081: Đổi quán theo bữa — sửa tay và trợ lý La Cà
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-080 Ba chỗ ăn uống (2/2): 080 → 081
**Dependencies**: TASK-080 (blocks: cần `meal`, `isSelected` trong dữ liệu) · TASK-079 (file: `ChangeDraft.java`, `ReplyRunner.java`)
**Parallel**: no — trùng `ChangeDraft.java`, `ReplyRunner.java`, `ItineraryChoiceWriter.java` với TASK-078, 079

## 1. Mục đích & Phạm vi
Người dùng đổi quán của đúng một bữa, bằng tay hoặc bằng câu nói, mà các bữa khác giữ nguyên.

**In-scope:** `PUT …/activities` nhận quán theo bữa; La Cà hiểu bữa trưa, bữa tối, cà phê.

**Out-of-scope:** tìm quán ngoài dữ liệu; đặt bàn; đổi quán của nhiều ngày trong một câu.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 · FL-16, FL-21 | |
| BRD | FR-ATP-30 · FR-ATP-31 | |
| Contract | `itinerary-api.md` v0.13 §2.8 · `assistant-api.md` v0.2 §3.3, 3.4 | CASC-E-034 |
| Rule | 07 (AI đề xuất, code quyết) | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | |

## 3. Yêu cầu chức năng
- **FR-T081-1 — Lưu theo bữa.** `days[].meals[]` thay `days[].diningPlaceIds`. Bữa không gửi thì giữ nguyên.
- **FR-T081-2 — Câu nói.** "Đổi quán ăn tối ngày 1", "Tìm quán cà phê khác cho ngày 2", "Bỏ một quán cà phê ngày 2" ra đề xuất đúng chỗ.
- **FR-T081-3 — Không rõ bữa.** Nhờ đổi quán ăn mà không nói trưa hay tối, ngày có cả hai ⇒ `meal_unclear`, hỏi lại, hoàn lượt, không gọi AI.
- **FR-T081-4 — Bỏ một nơi, tìm quán thay vào** (TASK-079). Quán cà phê ⇒ chỗ cà phê. Quán ăn ⇒ bữa có khung giờ chứa hoạt động bị bỏ; không thuộc khung nào thì hỏi lại bữa.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ.

## 5. Giao diện tích hợp & Dữ liệu
Contract §2.8, §3.4. AI nhận thêm quán đang chọn của từng bữa ở ngày liên quan.

## 5b. Data model & Migration
n/a — `diningOptions` và `assistant_message.proposal` là JSON.

## 6. Quy tắc nghiệp vụ & Biên
- Quán mới thành quán đang chọn; quán cũ thành dự phòng. Trưa, tối tối đa 1 đang chọn và 1 dự phòng; cà phê tối đa 2 đang chọn và 1 dự phòng.
- Nhờ thêm quán cà phê: còn chỗ thì thêm, đủ 2 thì thay quán thứ hai. Nhờ đổi quán được gọi tên thì thay đúng quán đó.
- Một quán không nằm ở hai bữa trong cùng ngày. Quán biết chắc đóng trong khung giờ của bữa ⇒ La Cà trả `no_alternative`; sửa tay vẫn lưu được.
- Đổi quán bữa nào của ngày theo dữ liệu cũ thì tiền ăn cả ngày đó chuyển sang cách tính của TASK-080.
- Hai thao tác cho cùng một chỗ ⇒ bỏ cả đề xuất, như TASK-079.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `ITINERARY_VALIDATION_FAILED` → `ITINERARY_PLACE_NOT_ALLOWED` | 422 | Sai loại, sai điểm đến, trùng trong ngày, quá số quán của bữa |

## 8. NFR liên quan
Không thêm lần gọi AI nào.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN App gửi `meals` chỉ có `dinner` THE SYSTEM SHALL đổi quán tối và giữ nguyên quán trưa, cà phê.
- [ ] WHEN người dùng nhờ đổi quán ăn tối của một ngày THE SYSTEM SHALL đề xuất đúng quán tối và không đổi lịch trình.
- [ ] IF câu nhờ đổi quán ăn không nêu bữa và ngày có cả trưa và tối THEN THE SYSTEM SHALL hỏi lại bữa và hoàn lượt.
- [ ] WHEN áp dụng rồi hoàn tác một đề xuất đổi quán THE SYSTEM SHALL trả quán của mọi bữa về như cũ.
- [ ] IF AI trả quán cà phê cho bữa trưa hoặc tối THEN THE SYSTEM SHALL không đưa đề xuất đó tới người dùng.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi từng bữa; thêm, thay, bỏ cà phê; hai thao tác trùng chỗ | Đúng chỗ, bữa khác giữ nguyên |
| TC-02 | Unit `SentDataTest` | "ăn trưa", "bữa tối", "quán tối nay", không nêu bữa | Nhận đúng bữa hoặc hỏi lại |
| TC-03 | Integration `ItineraryEditIT` | `meals` một bữa, rỗng, trùng, quá số | Lưu đúng; `422` |
| TC-04 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đổi quán tối; quán cà phê vào bữa tối; không rõ bữa | Đề xuất; chặn; `meal_unclear` |
| TC-05 | Integration `AssistantIT` | Đổi quán tối → áp dụng → hoàn tác | Về như cũ |
| TC-06 | Thử Gemini thật trên máy | 6 câu, mỗi câu 4 lần | Ghi kết quả vào PR |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. `diningPlaceIds` (v0.12) chưa có App nào dùng nên bỏ hẳn, không giữ song song. App xác nhận trước khi merge phần code.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryChoiceWriter.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ChoiceLists.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/RelevantDays.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/UnsupportedReason.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/AssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiAssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — sửa
- `prompts/assistant.v1.md` — sửa
- `evals/fixtures/assistant/cases.json` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/SentDataTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryEditIT.java` — sửa
