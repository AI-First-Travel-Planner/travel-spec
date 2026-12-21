# TASK-075: Trợ lý La Cà — đề xuất và áp dụng sửa lịch
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (3/5): 074 → 073 → 075 → 078 → 079
**Dependencies**: TASK-073 (file) · TASK-025, 072 (contract: `PUT …/activities`, đã merge) · `assistant-api.md` v0.1 §3.3, §3.4
**Parallel**: no — trùng `ReplyJudge.java`, `ReplyRunner.java` với TASK-073, 079; `ItineraryEditService.java` với TASK-078

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Người dùng nhờ sửa lịch bằng một câu, xem cũ → mới, áp dụng và hoàn tác an toàn.

**In-scope:** `ChangeProposal`, kiểm hợp lệ, hạn dùng, quy tắc Áp dụng và Hoàn tác.

**Out-of-scope:** endpoint mới; đổi quán ăn, khách sạn và tiền chênh lệch (TASK-079); tự áp dụng.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 | |
| BRD | SR-ATP-30 · FR-ATP-31 · AC-ATP-33 | |
| Contract | `assistant-api.md` v0.1 §3.3, 3.4 · `itinerary-api.md` v0.12 §2.8 | |
| Rule | 07 (AI đề xuất, code quyết) | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T075-1 — Tạo đề xuất.** AI trả thao tác (`set_time`, `move_day`, `replace_place`, `add`, `remove`). Hàm thuần áp lên lịch hiện tại, kiểm §6, tạo `ChangeProposal`. Câu chữ kèm đề xuất do code viết.
- **FR-T075-2 — Quán ăn, khách sạn.** Quán ăn, chỗ ở không thành hoạt động. `add`, `replace_place` tới nơi loại `lodging` ⇒ `not_supported`; tới nơi loại `dining` ⇒ chuyển thành chọn quán cho ngày đó (TASK-079).
- **FR-T075-3 — Hạn dùng.** `expiresAt` = giờ bắt đầu sớm nhất trong `before`, `after` của các thay đổi; `isExpired` tính lúc đọc để hiển thị. App gửi `validUntil` khi áp dụng; `PUT …/activities` kiểm hạn sau khi giữ khoá lịch trình, quá giờ ⇒ `409 ITINERARY_PROPOSAL_EXPIRED`, không lưu gì.
- **FR-T075-5 — Không rõ ngày.** Thao tác chạm ngày chưa gửi cho AI, hoặc AI không trả thao tác khi còn ngày chưa gửi ⇒ `day_unclear`, hoàn lượt.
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
- Đổi giờ muộn hơn làm chồng hoạt động sau ⇒ lùi tiếp hoạt động sau, giữ thời lượng và khoảng trống cũ (tối đa 30 phút), tới khi hết chồng. Gặp hoạt động đã cố định ⇒ `no_valid_schedule`. Mọi hoạt động bị lùi đều có trong `changes`.
- Nơi mới phải thuộc điểm đến của ngày đó. Nơi mới đã có ở hoạt động khác trong lịch ⇒ `no_alternative`. Kết quả không khác lịch hiện tại ⇒ `not_supported`.
- `days` của đề xuất phải được `PUT …/activities` nhận nguyên văn.
- Sửa tay không gửi `validUntil` nên vẫn sửa được hoạt động đã qua như trước.

## 7. Xử lý lỗi
| error_code | Khi nào | Hành động App |
|---|---|---|
| `ITINERARY_VERSION_CONFLICT` (409) | Lịch đã đổi sau đề xuất hoặc sau Áp dụng | Áp dụng: mời hỏi lại. Hoàn tác: tải lịch mới và dừng |
| `ITINERARY_PROPOSAL_EXPIRED` (409) | Tới giờ bắt đầu sớm nhất của thay đổi | Báo đã quá giờ, mời nhờ lại |
| `ITINERARY_ACTIVITY_NOT_FOUND` (422) | Hoàn tác gửi ID đã xoá | Lỗi lập trình phía App: phải gửi `id: null` |

## 8. NFR liên quan
NFR-BE-10: `version` cũ trả `409`, không ghi đè.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng nhờ "Ngày 2 bắt đầu muộn hơn" THE SYSTEM SHALL trả đề xuất giờ cũ → mới và không đổi lịch trình, `version`.
- [ ] WHEN App gửi `days` của đề xuất với `baseVersion` tới `PUT …/activities` THE SYSTEM SHALL lưu được.
- [ ] IF đề xuất chạm ngày đã qua, hoạt động đã cố định, chồng giờ hoặc ngoài giờ mở cửa đã biết THEN THE SYSTEM SHALL trả `unsupported` kèm lý do và hoàn lượt.
- [ ] IF AI trả địa điểm ngoài danh sách đã gửi THEN THE SYSTEM SHALL không đưa địa điểm đó tới người dùng.
- [ ] IF AI thêm hoặc đổi một hoạt động sang khách sạn THEN THE SYSTEM SHALL trả `not_supported` và không đổi hoạt động nào.
- [ ] WHEN đề xuất được mở lại sau giờ bắt đầu của hoạt động bị chạm THE SYSTEM SHALL trả `isExpired = true`.
- [ ] WHEN Hoàn tác một lần xoá gửi hoạt động cũ với `id: null` THE SYSTEM SHALL tạo lại hoạt động đó.
- [ ] IF lịch đã được sửa sau lần Áp dụng THEN THE SYSTEM SHALL trả `409` cho Hoàn tác và giữ lịch mới.
- [ ] WHEN đề xuất được đọc trước hạn nhưng lưu sau hạn THE SYSTEM SHALL trả `409 ITINERARY_PROPOSAL_EXPIRED` và giữ nguyên lịch, `version`.
- [ ] IF người dùng nhờ sửa mà không rõ ngày THEN THE SYSTEM SHALL hỏi lại ngày và hoàn lượt.
- [ ] (App — nghiệm thu ở phiếu App RD-28) WHEN áp dụng đề xuất THE SYSTEM SHALL gửi `validUntil`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ChangeDraftTest` | Đổi giờ, lùi giờ ở lịch dày, dời ngày, đổi nơi, thêm, xoá | `changes`, `days` đúng; hoạt động khác giữ nguyên |
| TC-02 | Unit | Ngày qua, hoạt động đã bắt đầu, giờ mới đã qua, đã cố định | Đúng lý do |
| TC-03 | Unit | Chồng giờ mới, chồng giờ có sẵn, ngoài giờ mở cửa, chưa biết giờ, qua nửa đêm | Chặn; không chặn; chặn; cờ; chặn |
| TC-04 | Unit | ID lạ, sai điểm đến, không đổi gì; nơi đã có trong lịch; thêm hoặc đổi sang chỗ ở | Đúng lý do |
| TC-06 | Eval tất định `AssistantEvalTest` (EVAL-05) | Đầu ra AI cố định: ID lạ, chồng giờ, đạt; hạn dùng | Không đề xuất sai tới người dùng; `expiresAt` đúng |
| TC-09a | Integration `AssistantIT` | Đề xuất rồi `PUT …/activities` | `200`, lịch đổi đúng; trước đó `version` giữ |
| TC-09b | Integration | Áp dụng xoá → Hoàn tác kèm ID cũ; `id: null`; lịch đã đổi thêm | `422`; `200`, hoạt động trở lại với ID mới; `409` |
| TC-09c | Integration | Mở lại đề xuất trước và sau `expiresAt` | `isExpired` `false`, rồi `true` ở §2.2 |
| TC-09d | Integration | Đọc trước hạn, `PUT` sau hạn; `validUntil` còn hạn | `409`, lịch và `version` giữ nguyên; `200` |
| TC-10b | Integration | "Bắt đầu muộn hơn giúp mình", rồi câu nêu ngày 2 | `day_unclear`, hoàn lượt; ra đề xuất |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
1. App cũ hoặc sai không gửi `validUntil` thì máy chủ coi là sửa tay và không kiểm hạn.
2. Đổi quán ăn, khách sạn và xem trước chi phí: TASK-078, TASK-079.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/ReplyContent.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/ReplyJudge.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa, `validUntil`
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa, kiểm hạn
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/domain/UnsupportedReason.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/integrations/ai/MockAssistantModel.java` — sửa, file do TASK-074 tạo
- `prompts/assistant.v1.md` — sửa, file do TASK-074 tạo
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantEvalTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `evals/fixtures/assistant/cases.json` — tạo mới
- `evals/README.md` — sửa
