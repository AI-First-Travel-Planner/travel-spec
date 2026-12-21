# TASK-075: Trợ lý La Cà — đề xuất và áp dụng sửa lịch
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (074 → 073 → 075 → 076 → 077)
**Dependencies**: TASK-073 (file) · TASK-025, 072 (contract: `PUT …/activities`, đã merge) · `assistant-api.md` v0.1 §3.3, §3.4
**Parallel**: no — cùng module `assistant`, cùng PR travel-backend #113

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (7 endpoint, 9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Người dùng nhờ sửa lịch bằng một câu, xem cũ → mới, áp dụng và hoàn tác an toàn.

**In-scope:** `ChangeProposal`, kiểm hợp lệ, hạn dùng, quy tắc Áp dụng và Hoàn tác.

**Out-of-scope:** endpoint mới; đổi quán ăn, khách sạn; tiền chênh lệch; tự áp dụng.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 | |
| BRD | SR-ATP-30 · FR-ATP-31 · AC-ATP-33 | |
| Contract | `assistant-api.md` v0.1 §3.3, 3.4 · `itinerary-api.md` v0.11 §2.8 | |
| Rule | 07 (AI đề xuất, code quyết) | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T075-1 — Tạo đề xuất.** AI trả thao tác (`set_time`, `move_day`, `replace_place`, `add`, `remove`). Hàm thuần áp lên lịch hiện tại, kiểm §6, tạo `ChangeProposal`. Câu chữ kèm đề xuất do code viết.
- **FR-T075-2 — Quán ăn, khách sạn.** Thao tác `add`, `replace_place` tới nơi loại `dining` hoặc `lodging` ⇒ `not_supported`, cả khi AI trả sai chỉ dẫn.
- **FR-T075-3 — Hạn dùng.** `expiresAt` = giờ bắt đầu sớm nhất trong `before`, `after` của các thay đổi; `isExpired` tính lúc đọc.
- **FR-T075-4 — Áp dụng, Hoàn tác.** Theo contract §3.4, dùng `PUT …/activities` có sẵn, không thêm endpoint.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. Luồng App ở contract §3.4.

## 5. Giao diện tích hợp & Dữ liệu
Contract §3.4.

## 5b. Data model & Migration
n/a — `assistant_message.proposal` (TASK-073).

## 6. Quy tắc nghiệp vụ & Biên
- Kiểm theo thứ tự: ID hoạt động, ngày, nơi có trong danh sách đã gửi ⇒ ngày đã qua ⇒ đã cố định ⇒ loại nơi ⇒ giờ. Một thao tác hỏng ⇒ bỏ cả đề xuất.
- Thiếu giờ kết thúc ⇒ giữ thời lượng cũ; thêm nơi mới ⇒ thời lượng tham quan đã biết, chưa biết thì 60 phút. Không vượt qua nửa đêm.
- Hoạt động bị sửa không được chồng giờ hoạt động khác, không ngoài giờ mở cửa đã biết, không trước giờ đi của ngày đầu hay sau giờ về của ngày cuối. Chồng giờ có sẵn giữa hai hoạt động không bị sửa thì không chặn.
- Nơi mới phải thuộc điểm đến của ngày đó. Kết quả không khác lịch hiện tại ⇒ `not_supported`.
- `days` của đề xuất phải được `PUT …/activities` nhận nguyên văn.
- `PUT …/activities` không kiểm giờ đã qua ⇒ App phải đọc `isExpired` ngay trước khi áp dụng.

## 7. Xử lý lỗi
| error_code | Khi nào | Hành động App |
|---|---|---|
| `ITINERARY_VERSION_CONFLICT` (409) | Lịch đã đổi sau đề xuất hoặc sau Áp dụng | Áp dụng: mời hỏi lại. Hoàn tác: tải lịch mới và dừng |
| `ITINERARY_ACTIVITY_NOT_FOUND` (422) | Hoàn tác gửi ID đã xoá | Lỗi lập trình phía App: phải bỏ `id` |

## 8. NFR liên quan
NFR-BE-10: `version` cũ trả `409`, không ghi đè.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng nhờ "Ngày 2 bắt đầu muộn hơn" THE SYSTEM SHALL trả đề xuất giờ cũ → mới và không đổi lịch trình, `version`.
- [ ] WHEN App gửi `days` của đề xuất với `baseVersion` tới `PUT …/activities` THE SYSTEM SHALL lưu được.
- [ ] IF đề xuất chạm ngày đã qua, hoạt động đã cố định, chồng giờ hoặc ngoài giờ mở cửa đã biết THEN THE SYSTEM SHALL trả `unsupported` kèm lý do và hoàn lượt.
- [ ] IF AI trả địa điểm ngoài danh sách đã gửi THEN THE SYSTEM SHALL không đưa địa điểm đó tới người dùng.
- [ ] WHEN người dùng nhờ đổi quán ăn hoặc khách sạn THE SYSTEM SHALL trả `not_supported` và không đổi hoạt động nào.
- [ ] WHEN đề xuất được mở lại sau giờ bắt đầu của hoạt động bị chạm THE SYSTEM SHALL trả `isExpired = true`.
- [ ] WHEN Hoàn tác một lần xoá gửi hoạt động cũ không kèm `id` THE SYSTEM SHALL tạo lại hoạt động đó.
- [ ] IF lịch đã được sửa sau lần Áp dụng THEN THE SYSTEM SHALL trả `409` cho Hoàn tác và giữ lịch mới.
- [ ] (App — nghiệm thu ở phiếu App RD-28) WHEN `isExpired = true` lúc bấm "Đồng ý" THE SYSTEM SHALL không gọi `PUT …/activities`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi giờ, dời ngày, đổi nơi, thêm, xoá | `changes`, `days` đúng; hoạt động khác giữ nguyên |
| TC-02 | Unit | Ngày qua, hoạt động đã bắt đầu, giờ mới đã qua, đã cố định | Đúng lý do |
| TC-03 | Unit | Chồng giờ mới, chồng giờ có sẵn, ngoài giờ mở cửa, chưa biết giờ, qua nửa đêm | Chặn; không chặn; chặn; cờ; chặn |
| TC-04 | Unit | ID lạ, sai điểm đến, không đổi gì; thêm hoặc đổi sang quán ăn, chỗ ở | Đúng lý do; `not_supported` |
| TC-06 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đầu ra AI cố định: ID lạ, chồng giờ, đổi thành quán ăn, đạt; hạn dùng | Không đề xuất sai tới người dùng; `expiresAt` đúng |
| TC-09a | Integration `AssistantIT` | Đề xuất rồi `PUT …/activities` | `200`, lịch đổi đúng; trước đó `version` giữ |
| TC-09b | Integration | Áp dụng xoá → Hoàn tác kèm ID cũ; bỏ ID; lịch đã đổi thêm | `422`; `200`, hoạt động trở lại với ID mới; `409` |
| TC-09c | Integration | Mở lại đề xuất trước và sau `expiresAt` | `isExpired` `false`, rồi `true` ở §2.2 và §2.4 |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. Giữa lúc App đọc `isExpired` và lúc `PUT` có thể vừa qua giờ bắt đầu vài giây: chấp nhận.
2. Đổi quán ăn, khách sạn: TASK sau, cần API lưu lựa chọn và xem trước chi phí.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — sửa, file do TASK-074 tạo
- `prompts/assistant.v1.md` — sửa, file do TASK-074 tạo
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantEvalTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `evals/fixtures/assistant/cases.json` — tạo mới
- `evals/README.md` — sửa
