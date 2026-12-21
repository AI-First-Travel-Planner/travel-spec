# TASK-079: Trợ lý La Cà — đổi quán, khách sạn và xem trước chi phí
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (5/5): 074 → 073 → 075 → 078 → 079
**Dependencies**: TASK-075 (file: `ChangeDraft.java`, `ReplyJudge.java`) · TASK-078 (blocks: áp dụng cần hai field mới của `PUT …/activities`) · TASK-074 (file: adapter, prompt)
**Parallel**: no — trùng `ChangeDraft.java`, `ReplyJudge.java`, `ReplyRunner.java` với TASK-073, 075; `prompts/assistant.v1.md` với TASK-074; `AssistantIT.java` với TASK-078

## 1. Mục đích & Phạm vi
Người dùng nhờ "Đổi quán ăn ngày 1" hay "Đổi khách sạn rẻ hơn", thấy nơi cũ → mới và chi phí cả chuyến đổi bao nhiêu trước khi đồng ý.

**In-scope:** hai thao tác `SET_DINING`, `SET_LODGING`; `cost` cho mọi đề xuất.

**Out-of-scope:** endpoint mới; đặt phòng, đặt bàn; giá theo ngày; đổi khoảng 3 lựa chọn thành danh sách dài hơn.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 | |
| BRD | SR-ATP-30 · FR-ATP-31 · AC-ATP-33 | |
| Contract | `assistant-api.md` v0.1 §3.3, 3.4, 3.6 | |
| Rule | 07 (AI đề xuất, code quyết) | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | dòng tiền chênh lệch |
| CR | CR-011 | B rút gọn |

## 3. Yêu cầu chức năng
- **FR-T079-1 — Đổi quán.** AI trả ngày và `placeId`. Code kiểm: ngày đã gửi cho AI, chưa qua, nơi là quán ăn ở điểm đến của ngày, không đóng cửa cả giờ ăn, khác quán đang chọn.
- **FR-T079-2 — Đổi chỗ ở.** AI trả `placeId`. Code kiểm: nơi là chỗ ở, thuộc điểm đến đang có chỗ ở trong lịch, khác chỗ ở đang chọn, ngày cuối ở đó chưa qua.
- **FR-T079-3 — Không rõ điểm đến.** Chuyến nhiều điểm đến mà câu không nêu điểm đến hay ngày ⇒ `destination_unclear`, hoàn lượt.
- **FR-T079-4 — Xem trước chi phí.** `cost` tính bằng đúng phép tính của lịch trình, không lưu. Nơi bị đổi (cũ hoặc mới) chưa có giá ⇒ `differenceVnd = null`.
- **FR-T079-5 — Nhờ rẻ hơn.** Đề xuất đổi quán, chỗ ở mà chênh lệch chưa xác định hoặc không âm ⇒ `no_alternative`, hoàn lượt.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ.

## 5. Giao diện tích hợp & Dữ liệu
Contract §3.4. Gửi AI thêm tên, giá quán đang chọn của ngày liên quan và chỗ ở của điểm đến được nhắc tới.

## 5b. Data model & Migration
n/a — `assistant_message.proposal` là JSON.

## 6. Quy tắc nghiệp vụ & Biên
- Chỗ ở mới lên hạng 1, nơi cũ lùi một hạng, giữ tối đa 3.
- Quán ăn và quán cà phê của một ngày là hai chỗ riêng, nhận biết theo tên như TASK-043. Đổi quán cà phê thì quán ăn giữ nguyên và ngược lại; `before` là nơi cùng loại. Danh sách mới: quán ăn trước, luôn giữ một quán cà phê nếu có, tối đa 3.
- Quán cà phê không tính vào tiền ăn, nên chưa có giá không làm `differenceVnd` thành `null`.
- Hai thao tác cho cùng một chỗ (quán ăn của ngày, quán cà phê của ngày, chỗ ở của điểm đến) ⇒ bỏ cả đề xuất.
- Nhờ đổi quán mà không rõ ngày, đổi chỗ ở mà không rõ điểm đến ⇒ hỏi lại ngay, không gọi AI.
- Tên quán chỉ dùng để nhận ra ngày khi người dùng gọi đủ tên; "nhà hàng khác" không chỉ ra ngày nào.
- Hạn dùng: hết ngày của quán; hết ngày cuối ở điểm đến của chỗ ở.
- "Bỏ Chợ Cồn, kiếm quán cà phê": bỏ hoạt động và chọn quán đó cho ngày. AI trả `REPLACE_PLACE` hoặc `ADD` với một quán thì code tự chuyển sang `SET_DINING`; hoạt động đã cố định vẫn bị chặn. Đổi hoạt động thành chỗ ở vẫn là `not_supported` (TASK-075).

## 7. Xử lý lỗi
Lý do `unsupported`: contract §3.3.

## 8. NFR liên quan
Không thêm lần gọi AI nào.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng nhờ đổi quán của một ngày THE SYSTEM SHALL trả đề xuất nơi cũ → mới và không đổi lịch trình.
- [ ] WHEN đề xuất được áp dụng THE SYSTEM SHALL có tổng chi phí bằng `cost.afterVnd` nếu dữ liệu giá chưa đổi.
- [ ] WHEN người dùng nhờ bỏ một nơi và tìm quán thay vào THE SYSTEM SHALL đề xuất bỏ hoạt động đó và đổi quán của cùng ngày.
- [ ] WHEN người dùng nhờ đổi quán cà phê của một ngày THE SYSTEM SHALL giữ nguyên quán ăn của ngày đó, và ngược lại.
- [ ] IF chỗ ở hoặc quán ăn, cũ hoặc mới, chưa có giá THEN THE SYSTEM SHALL trả `differenceVnd = null`.
- [ ] IF người dùng nhờ rẻ hơn mà không xác định được là rẻ hơn THEN THE SYSTEM SHALL không đề xuất và hoàn lượt.
- [ ] IF chuyến nhiều điểm đến và câu nhờ đổi khách sạn không rõ điểm nào THEN THE SYSTEM SHALL hỏi lại điểm đến.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi quán, chỗ ở; đổi hoạt động thành quán; đổi riêng quán ăn, quán cà phê, cả hai; ngày chưa có quán; đang có 3 lựa chọn | Nơi mới đứng đầu, tối đa 3, hoạt động giữ nguyên |
| TC-02 | Unit | Sai loại, trùng nơi đang chọn, ngoài chuyến, ngày qua, hai thao tác trùng | Đúng lý do |
| TC-03 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đổi được; nơi bịa; không rõ điểm đến; nhờ rẻ hơn với chênh lệch âm, 0, chưa biết | Đúng lý do; hạn dùng đúng |
| TC-04 | Integration `AssistantIT` | Đổi khách sạn rẻ hơn → áp dụng → hoàn tác | Tiền xem trước bằng tiền sau khi áp dụng; hoàn tác về như cũ |
| TC-05 | Integration | Đổi sang quán chưa có giá | `differenceVnd = null`; ngày khác giữ quán |
| TC-06 | Unit `SentDataTest`, `GeminiAssistantModelTest` | "Đổi nhà hàng khác"; dữ liệu gửi AI | Không đoán ngày; có quán và chỗ ở đang chọn |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. Phần lớn quán và chỗ ở chưa có giá (CR-011 §6.3), nên "rẻ hơn" thường nhận câu chưa tìm được. Cải thiện bằng cách bổ sung dữ liệu giá, không phải sửa code.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/PlaceRetrieval.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/RelevantDays.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/UnsupportedReason.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/PastTurns.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/AssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiAssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `prompts/assistant.v1.md` — sửa
- `evals/fixtures/assistant/cases.json` — sửa
- `src/main/resources/static/legal/privacy.html` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/SentDataTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiAssistantModelTest.java` — sửa
