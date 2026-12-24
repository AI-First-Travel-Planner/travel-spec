# TASK-081: Đổi quán theo bữa — sửa tay và trợ lý La Cà
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-080 Ba chỗ ăn uống (2/2): 080 → 081
**Dependencies**: TASK-080 (blocks: cần `meal`, `isSelected` trong dữ liệu) · TASK-079 (file: `ChangeDraft.java`, `ReplyRunner.java`)
**Parallel**: no — trùng `ChangeDraft.java`, `ReplyRunner.java`, `ItineraryChoiceWriter.java` với TASK-078, 079; trùng `ItineraryService.java` với TASK-080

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
- **FR-T081-1 — Lưu theo bữa.** `days[].meals[]` thay `days[].diningPlaceIds`. Bữa không gửi thì giữ nguyên. Bữa gửi với hai danh sách rỗng thì xoá mọi quán của bữa đó. Body còn `diningPlaceIds` ⇒ `422`, không lặng lẽ bỏ qua.
- **FR-T081-5 — Đề xuất La Cà cũ.** Đề xuất lưu trước v0.2 (ngày có `diningPlaceIds`) ⇒ khi đọc lại trả `isExpired = true` (⏳ quyết-định-tạm Q2, đề xuất (a), chờ Bình chốt; (b) là máy chủ tự chuyển sang `meals` lúc đọc).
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
- Tiền ăn luôn tính theo công thức của TASK-080, kể cả ngày theo dữ liệu cũ (TASK-080 §6, Q1 (a)). Vì vậy đổi quán rồi Hoàn tác trả về đúng quán thì cũng trả về đúng tổng tiền; không có trạng thái cách tính nào phải khôi phục.
- Hoàn tác gửi mọi bữa đã bị đổi với danh sách cũ, **kể cả bữa trước đó rỗng**: `{ "meal": "cafe", "selectedPlaceIds": [], "alternativePlaceIds": [] }` xoá quán vừa thêm. Không gửi `meals: []`, vì mảng rỗng nghĩa là giữ mọi bữa.
- Hai thao tác cho cùng một chỗ ⇒ bỏ cả đề xuất, như TASK-079.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `ITINERARY_VALIDATION_FAILED` → `ITINERARY_PLACE_NOT_ALLOWED` | 422 | Sai loại, sai điểm đến, trùng trong ngày, quá số quán của bữa |
| `COMMON_VALIDATION_FAILED` | 422 | Body còn `days[].diningPlaceIds` (`fieldErrors` tại field đó); một bữa xuất hiện hai lần |

## 8. NFR liên quan
Không thêm lần gọi AI nào.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN App gửi `meals` chỉ có `dinner` THE SYSTEM SHALL đổi quán tối và giữ nguyên quán trưa, cà phê.
- [ ] WHEN người dùng nhờ đổi quán ăn tối của một ngày THE SYSTEM SHALL đề xuất đúng quán tối và không đổi lịch trình.
- [ ] IF câu nhờ đổi quán ăn không nêu bữa và ngày có cả trưa và tối THEN THE SYSTEM SHALL hỏi lại bữa và hoàn lượt.
- [ ] WHEN áp dụng rồi hoàn tác một đề xuất đổi quán THE SYSTEM SHALL trả quán của mọi bữa và `costEstimate.totalVnd` về như cũ.
- [ ] WHEN App gửi một bữa với hai danh sách rỗng THE SYSTEM SHALL xoá mọi quán của bữa đó.
- [ ] IF body `PUT …/activities` còn `diningPlaceIds` THEN THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED` và không lưu gì.
- [ ] WHEN đọc lại đề xuất La Cà lưu trước v0.2 THE SYSTEM SHALL trả `isExpired = true`.
- [ ] IF AI trả quán cà phê cho bữa trưa hoặc tối THEN THE SYSTEM SHALL không đưa đề xuất đó tới người dùng.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi từng bữa; thêm, thay, bỏ cà phê; hai thao tác trùng chỗ | Đúng chỗ, bữa khác giữ nguyên |
| TC-02 | Unit `SentDataTest` | "ăn trưa", "bữa tối", "quán tối nay", không nêu bữa | Nhận đúng bữa hoặc hỏi lại |
| TC-03 | Integration `ItineraryEditIT` | `meals` một bữa, rỗng, trùng, quá số | Lưu đúng; `422` |
| TC-04 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đổi quán tối; quán cà phê vào bữa tối; không rõ bữa | Đề xuất; chặn; `meal_unclear` |
| TC-05 | Integration `AssistantIT` | Đổi quán tối → áp dụng → hoàn tác | Quán và `totalVnd` về như cũ |
| TC-07 | Integration `AssistantIT` | Lịch cũ (dòng không `meal`): đổi riêng quán cà phê → áp dụng → hoàn tác | Quán và `totalVnd` về như cũ; tiền ăn không đổi khi chỉ đổi cà phê |
| TC-08 | Integration `AssistantIT` | Ngày chưa có cà phê: thêm quán cà phê → áp dụng → hoàn tác bằng bữa `cafe` hai danh sách rỗng | Không còn quán cà phê, `totalVnd` như cũ |
| TC-09 | Integration `ItineraryEditIT` | Body có `diningPlaceIds` | `422 COMMON_VALIDATION_FAILED`, lịch không đổi |
| TC-10 | Integration `AssistantIT` | Đề xuất lưu sẵn có `diningPlaceIds` | `GET` trả `isExpired = true` |
| TC-06 | Thử Gemini thật trên máy | 6 câu, mỗi câu 4 lần | Ghi kết quả vào PR |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. `diningPlaceIds` (v0.12) chưa có App nào dùng nên bỏ hẳn, không giữ song song. Breaking ⇒ App ACK CASC-E-034 (payload `meals`, cách hiển thị ba chỗ, Hoàn tác) trước khi merge PR contract này.
2. Đề xuất La Cà chỉ sống tối đa 2 giờ (assistant-api §3.2), nên Q2 chỉ chạm các cuộc trò chuyện đang mở quanh lúc deploy.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryChoiceWriter.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ChoiceLists.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa (giá xem trước của `ReplyRunner` theo bữa)
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa (đề xuất cũ ⇒ `isExpired`)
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
