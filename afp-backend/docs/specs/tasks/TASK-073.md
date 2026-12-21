# TASK-073: Trợ lý La Cà — hỏi đáp và đề xuất sửa lịch
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~1 ngày · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: CR-011, `assistant-api.md` v0.1 (contract: cùng PR spec này, CASC-E-033) · TASK-025, 029, 072 (contract: `PUT …/activities`, đã merge) · ADR-E03 adapter Gemini (file, đã merge)
**Parallel**: no — đụng `AiIntegrationConfig`, `ErrorCode`, `ApiPaths`, số migration V37

> Viết 21/12/2026. Bình chốt 21/12/2026: hướng B (sửa lịch, hỏi chung, lưu các cuộc trò chuyện); 30 lượt mỗi ngày là cấu hình; tra địa điểm bằng SQL, không vector; chưa làm gửi ảnh và ghi nhớ sở thích.

## 1. Mục đích & Phạm vi
Người dùng nhờ La Cà sửa lịch bằng một câu hoặc hỏi chung về nơi đi, xem lại được các cuộc trò chuyện.

**In-scope:** toàn bộ `assistant-api.md` v0.1; module `assistant`; adapter `AssistantModel` thật và mock; prompt `assistant.v1.md`; trang chính sách quyền riêng tư.

**Out-of-scope:** ảnh, ghi nhớ sở thích, tiền chênh lệch, streaming, tự áp dụng đề xuất.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 · OFL-37, 39 (một phần) | CR-011 phương án B |
| BRD | SR-ATP-30 · FR-ATP-31 · AC-ATP-33 | |
| ADR | ADR-E03 (Gemini REST) · ADR-E02 Decision 3 (thread pool + bảng), 8 (không vector) · ADR-E07 (mock) | |
| Contract | `assistant-api.md` v0.1 · `itinerary-api.md` v0.11 §2.8 | |
| Rule | 07 (AI đề xuất, code quyết) · 03 luật 1, 2, 4 | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | |

## 3. Yêu cầu chức năng
- **FR-T073-1 — Gửi câu.** Một giao dịch: khoá cuộc, kiểm đang chờ, trừ lượt, ghi câu và trả lời `pending`, chốt `Idempotency-Key`. Commit xong mới giao cho thread pool.
- **FR-T073-2 — Trả lời.** Chạy nền; gọi AI, thử lại tối đa một lần khi lỗi thử lại được và còn giờ. Mọi lần kết thúc chỉ ghi khi trả lời còn `pending`; kết quả về muộn bị bỏ.
- **FR-T073-3 — Lượt.** Đếm theo ngày Việt Nam của lúc gửi. Trừ có điều kiện `used < limit` trong một câu lệnh. Hoàn cùng giao dịch với chuyển `unsupported`/`failed`, vào đúng ngày đã trừ.
- **FR-T073-4 — Tra địa điểm.** Từ dữ liệu đang dùng của điểm đến: câu có tên điểm đến (có dấu, không dấu, tên gọi khác) thì điểm đó đứng trước, các điểm khác vẫn được gửi; nơi vừa gợi ý, vừa đề xuất trong cuộc luôn có mặt; cộng điểm khi câu nhắc tên nơi, món, nhu cầu ăn hoặc chỗ ở, sở thích; rồi theo đánh giá. Lấy đều giữa các điểm đến, tối đa 120.
- **FR-T073-5 — Đề xuất sửa lịch.** AI trả danh sách thao tác (`set_time`, `move_day`, `replace_place`, `add`, `remove`). Hàm thuần áp lên lịch hiện tại, kiểm §6, tạo `ChangeProposal`. Câu chữ kèm đề xuất do code viết, không lấy của AI.
- **FR-T073-6 — Hỏi chung.** Trả `text` của AI và tối đa 5 thẻ nơi đi; ID lạ hoặc trùng thì bỏ thẻ đó.
- **FR-T073-7 — Cuộc trò chuyện.** Danh sách, mở lại, xoá mềm 30 giây, hoàn tác, dọn hẳn mỗi giờ. Cuộc theo chuyến đi theo FK chuyến; mọi thứ đi theo FK tài khoản.
- **FR-T073-8 — Phục hồi.** Mỗi 10 giây chuyển `failed` và hoàn lượt cho trả lời `pending` quá 60 giây; lúc khởi động chuyển mọi trả lời `pending`.
- **FR-T073-9 — Trang chính sách.** Thêm loại dữ liệu "Trò chuyện với La Cà", sửa dòng Google Gemini.

## 4. Giao diện & Trạng thái
n/a — consumer nhận `pending`, `completed`, `unsupported`, `failed`.

## 5. Giao diện tích hợp & Dữ liệu
Theo contract §2, §3. Yêu cầu gửi AI: dữ liệu §3.6 dạng JSON, tách khỏi chỉ dẫn; ID gửi dạng mã ngắn (`p1`, `a1`), adapter đổi về UUID, mã lạ ⇒ `null`. Đầu ra: `outcome` (`answer`/`change`/`unsupported`), `text`, `suggestions[]`, `changes[]`.

## 5b. Data model & Migration
`V37__assistant.sql`:
- `assistant_conversation`: `account_id` FK cascade, `trip_id` FK cascade nullable, `title`, `created_at`, `last_message_at`, `deleted_at`.
- `assistant_message`: `conversation_id` FK cascade, `role`, `status`, `unsupported_reason`, `content`, `suggestions` jsonb, `proposal` jsonb, `quota_day`, `created_at`, `completed_at`, `seq` (thứ tự). Unique một phần: một trả lời `pending` mỗi cuộc.
- `assistant_quota`: PK (`account_id`, `day`), `used ≥ 0`, FK cascade.

## 6. Quy tắc nghiệp vụ & Biên
- **AI**: hiểu câu, chọn thao tác, chọn nơi trong danh sách, viết câu trả lời. **Code**: mọi quyết định hợp lệ.
- Kiểm theo thứ tự: ID hoạt động, ngày, nơi có trong danh sách đã gửi ⇒ ngày đã qua ⇒ đã cố định ⇒ giờ. Hoạt động hoặc nơi lạ ⇒ `no_valid_schedule`, không áp dụng phần còn lại.
- Thiếu giờ kết thúc ⇒ giữ thời lượng cũ; thêm nơi mới ⇒ thời lượng tham quan đã biết, chưa biết thì 60 phút. Không vượt qua nửa đêm.
- Hoạt động bị sửa không được chồng giờ hoạt động khác, không ngoài giờ mở cửa đã biết, không trước giờ đi của ngày đầu hay sau giờ về của ngày cuối. Chồng giờ có sẵn giữa hai hoạt động không bị sửa thì không chặn.
- Nơi mới phải thuộc điểm đến của ngày đó, không phải chỗ ở.
- Kết quả không khác lịch hiện tại ⇒ `not_supported`.
- `days` của đề xuất phải được `PUT …/activities` nhận nguyên văn.
- Không log câu hỏi, câu trả lời, ngoại lệ có nội dung.

## 7. Xử lý lỗi
Theo contract §4. AI lỗi, đầu ra sai schema, hàng đợi đầy ⇒ `failed`, hoàn lượt.

## 8. NFR liên quan
Một lần gọi AI tối đa 25 giây; tổng 60 giây.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng nhờ "Ngày 2 bắt đầu muộn hơn" THE SYSTEM SHALL trả đề xuất giờ cũ → mới và không đổi lịch trình, `version`.
- [ ] WHEN App gửi `days` của đề xuất với `baseVersion` tới `PUT …/activities` THE SYSTEM SHALL lưu được.
- [ ] IF đề xuất chạm ngày đã qua, hoạt động đã cố định, chồng giờ hoặc ngoài giờ mở cửa đã biết THEN THE SYSTEM SHALL trả `unsupported` kèm lý do và hoàn lượt.
- [ ] IF AI trả địa điểm ngoài danh sách đã gửi THEN THE SYSTEM SHALL không đưa địa điểm đó tới người dùng.
- [ ] WHEN tiến trình chết khi đang trả lời THE SYSTEM SHALL chuyển `failed` và hoàn đúng một lượt.
- [ ] WHILE một cuộc có câu đang chờ THE SYSTEM SHALL từ chối câu mới của cuộc đó, không trừ lượt.
- [ ] IF đã dùng hết lượt trong ngày Việt Nam THEN THE SYSTEM SHALL trả `429` kèm `resetsAt`.
- [ ] WHEN xoá cuộc THE SYSTEM SHALL ẩn ngay, hoàn tác được trong 30 giây, xoá hẳn trong 1 giờ.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi giờ, dời ngày, đổi nơi, thêm, xoá | `changes`, `days` đúng; hoạt động khác giữ nguyên |
| TC-02 | Unit | Ngày qua, hoạt động đã bắt đầu, giờ mới đã qua, đã cố định | Đúng lý do |
| TC-03 | Unit | Chồng giờ mới, chồng giờ có sẵn, ngoài giờ mở cửa, chưa biết giờ, qua nửa đêm | Chặn; không chặn; chặn; cờ; chặn |
| TC-04 | Unit | ID lạ, sai điểm đến, chỗ ở, không đổi gì | Đúng lý do |
| TC-05 | Unit `PlaceRetrievalTest` | Câu có tên điểm đến, món, không có gì; giới hạn | Đúng nhóm, chia đều, ≤ 120 |
| TC-06 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đầu ra AI cố định `evals/fixtures/assistant/*.json`: ID lạ, chồng giờ, đạt | Không nơi lạ, không đề xuất sai tới người dùng |
| TC-07 | Unit `GeminiAssistantModelTest` | Máy chủ HTTP giả: yêu cầu, đổi mã, lỗi, log | Không có UUID, không log nội dung |
| TC-08 | Integration `AssistantIT` | Hỏi chung, đọc lại, danh sách, phân trang | Theo contract |
| TC-09 | Integration | Đề xuất rồi `PUT …/activities` | `200`, lịch đổi đúng; trước đó `version` giữ |
| TC-10 | Integration | `unsupported`, `failed` | Hoàn lượt |
| TC-11 | Integration | Hết lượt; lượt của ngày trước | `429` + `resetsAt`; ngày mới tính lại |
| TC-12 | Integration | Gửi lại cùng key; body sai; cuộc, chuyến của người khác | Một câu, một lượt; `422`; `404` |
| TC-13 | Integration | Hai câu cùng lúc vào một cuộc; nhiều câu cùng lúc khi còn một lượt | Một `202`, còn lại `409`/`429`; `used` đúng |
| TC-14 | Integration | Trả lời quá 60 giây; quét trước rồi kết quả về muộn; kết quả trước rồi quét; quét hai lần | `failed`, hoàn đúng một lần, kết quả đầu thắng |
| TC-15 | Integration | Lưu kết quả lỗi | `failed`, hoàn lượt, không còn `pending` |
| TC-16 | Integration | Xoá, hoàn tác, quá 30 giây, dọn; xoá chuyến; xoá tài khoản | Theo contract §2.5, §2.6, §3.7 |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. Câu `unsupported` không trừ lượt nên về lý thuyết hỏi mãi được. Chấp nhận cho đồ án: mỗi cuộc chỉ một câu đang chờ và hàng đợi có trần.
2. OQ-27 (thời hạn Google giữ dữ liệu) vẫn mở.
3. Chất lượng câu trả lời thật chưa có bộ chấm; kiểm tay trên staging.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V37__assistant.sql` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/**` — tạo mới (domain, persistence, application, api)
- `src/main/java/com/aitravelplanner/integrations/ai/{AssistantModel,GeminiAssistantModel,MockAssistantModel}.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/AiIntegrationConfig.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
- `prompts/assistant.v1.md` — tạo mới · `prompts/README.md` — sửa
- `evals/fixtures/assistant/` — tạo mới · `evals/README.md` — sửa
- `src/main/resources/{application.yaml,static/legal/privacy.html}` — sửa
- `src/test/java/com/aitravelplanner/assistant/**`, `src/test/java/com/aitravelplanner/integrations/ai/GeminiAssistantModelTest.java` — tạo mới
- `.claude/rules/03-structure.md` — thêm dòng module · `docs/db/MIGRATIONS.md` — thêm V37
- `docs/progress/journal/2026-12-21-task-073-tro-ly-la-ca.md` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiClient.java` — tạo mới, tách từ `GeminiPlannerModel.java` (sửa) để dùng chung
- `.env.example`, `postman/**` — thêm cấu hình lượt và 7 request
- `src/test/java/com/aitravelplanner/{support/{TestData,WebLayerTest},itinerary/api/ItineraryTestSupport}.java` — sửa, dùng cho test mới
