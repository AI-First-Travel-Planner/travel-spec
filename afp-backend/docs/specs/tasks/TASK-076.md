# TASK-076: Trợ lý La Cà — xem các cuộc trò chuyện
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (074 → 073 → 075 → 076 → 077)
**Dependencies**: TASK-073 (file) · `assistant-api.md` v0.1 §2.3, §2.4, §3.2
**Parallel**: no — cùng module `assistant`, cùng PR travel-backend #113

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (7 endpoint, 9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Người dùng xem lại danh sách và nội dung các cuộc trò chuyện.

**In-scope:** 2 endpoint §2.3, §2.4.

**Out-of-scope:** xoá, hoàn tác (TASK-077).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | OFL-37 | |
| Contract | `assistant-api.md` v0.1 §2.3, §2.4, §3.2 | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | RD-28i |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T076-1 — Danh sách.** Cuộc có câu gửi gần nhất đứng trước, lọc theo chuyến, phân trang.
- **FR-T076-2 — Mở lại.** Tin cũ → mới, lấy thêm tin cũ bằng `before`; đề xuất kèm `isExpired` tính lúc đọc.

## 4. Giao diện & Trạng thái
n/a

## 5. Giao diện tích hợp & Dữ liệu
Contract §2.3, §2.4, §3.2.

## 5b. Data model & Migration
n/a — bảng của TASK-073.

## 6. Quy tắc nghiệp vụ & Biên
- Lưu cuộc trò chuyện trên máy chủ: Bình chốt 21/12/2026.
- Địa điểm không còn trong dữ liệu ⇒ bỏ thẻ khi đọc lại.

## 7. Xử lý lỗi
Theo contract §4.

## 8. NFR liên quan
Không log nội dung trò chuyện.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN mở danh sách THE SYSTEM SHALL trả cuộc mới nhất trước, chỉ của người gọi.
- [ ] IF cuộc của người khác hoặc đã xoá THEN THE SYSTEM SHALL trả `404`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-08b | Integration `AssistantIT` | Danh sách, lọc theo chuyến, phân trang, query sai | Theo contract; `422` |
| TC-08c | Integration | Mở lại, `before`, `hasMore` | Đúng thứ tự, đúng phần còn lại |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
Không có.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/api/AssistantController.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/persistence/AssistantRepository.java` — sửa, file do TASK-073 tạo
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa, file do TASK-073 tạo
- `postman/README.md` — sửa
