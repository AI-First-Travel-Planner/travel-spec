# TASK-077: Trợ lý La Cà — xoá và hoàn tác xoá cuộc trò chuyện
**Complexity**: S · **Nhóm việc**: RD · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-073 La Cà (074 → 073 → 075 → 076 → 077)
**Dependencies**: TASK-073 (file) · `assistant-api.md` v0.1 §2.5, §2.6, §3.7
**Parallel**: no — cùng module `assistant`, cùng PR travel-backend #113

> Viết 21/12/2026, tách sau review PR spec #109 vì phiếu gộp vượt ngân sách (7 endpoint, 9 FR-T). Code đã có trong travel-backend PR #113; commit và tên test mang nhãn `TASK-073`, giữ nguyên. Số TC dùng chung cho cả chain.

## 1. Mục đích & Phạm vi
Người dùng xoá cuộc trò chuyện và đổi ý trong 30 giây.

**In-scope:** 2 endpoint §2.5, §2.6; dọn hẳn.

**Out-of-scope:** xoá dữ liệu phía Google (không làm được, contract §3.6).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | OFL-37 | |
| Contract | `assistant-api.md` v0.1 §2.5, §2.6, §3.7 | |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` | RD-28i |
| CR | CR-011 | Phương án B |

## 3. Yêu cầu chức năng
- **FR-T077-1 — Xoá.** Xoá mềm, ẩn ngay khỏi mọi endpoint.
- **FR-T077-2 — Hoàn tác.** Trong 30 giây; gọi lại cho cùng kết quả.
- **FR-T077-3 — Dọn hẳn.** Mỗi giờ. Cuộc theo chuyến đi theo FK chuyến; mọi thứ đi theo FK tài khoản.

## 4. Giao diện & Trạng thái
n/a

## 5. Giao diện tích hợp & Dữ liệu
Contract §2.5, §2.6, §3.7.

## 5b. Data model & Migration
n/a — bảng của TASK-073.

## 6. Quy tắc nghiệp vụ & Biên
- Đang chờ trả lời vẫn xoá được, lượt tính như TASK-073. Dọn sau hạn trả lời để kịp hoàn lượt.

## 7. Xử lý lỗi
Theo contract §4.

## 8. NFR liên quan
Không log nội dung trò chuyện.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN xoá cuộc THE SYSTEM SHALL ẩn ngay, hoàn tác được trong 30 giây, xoá hẳn trong 1 giờ.
- [ ] WHEN xoá chuyến hoặc tài khoản THE SYSTEM SHALL xoá các cuộc liên quan.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-16 | Integration `AssistantIT` | Xoá, hoàn tác, quá 30 giây, dọn; xoá chuyến; xoá tài khoản | Theo contract §2.5, §2.6, §3.7 |

**Map TEST_PLAN:** SP-08

## 11. Giả định & Câu hỏi mở
Không có.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/api/AssistantController.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/application/AssistantMaintenance.java` — sửa, file do TASK-073 tạo
- `src/main/java/com/aitravelplanner/assistant/persistence/AssistantRepository.java` — sửa, file do TASK-073 tạo
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa, file do TASK-073 tạo
