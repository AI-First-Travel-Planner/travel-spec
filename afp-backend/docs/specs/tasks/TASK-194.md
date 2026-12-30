# TASK-194: Nhắn riêng: người để nhắn, tìm, gửi cho nhiều người
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~2h · **Session**: 1 phiên, chung với TASK-193
**Chain**: CH-193-chat (2/2)
**Dependencies**: TASK-193
**Parallel**: no

> Viết 30/12/2026.

## 1. Mục đích & Phạm vi
**In-scope:** `chat-api.md` v0.1 §2.3, §2.10, §2.11.

**Out-of-scope:** như TASK-193.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-72, 73, 63 (RD) | issue 162 mục 3, 4 |
| PRD hệ | FR-BE-67 | AC-BE-67.7 → 67.9 |
| Contract | `chat-api.md` v0.1 §2.3, §2.10, §2.11, §3.4 | CASC-E-055 |

## 3. Yêu cầu chức năng
- **FR-T194-1 — Người để nhắn.** Hợp của người mình theo dõi, người theo dõi mình, người đã có tin với mình; bỏ người chặn nhau; mỗi người một lần.
- **FR-T194-2 — Tìm.** So trên chữ đã bỏ dấu, lưu sẵn lúc gửi; ký tự `%`, `_`, `\` là chữ thường. Chỉ trong cuộc của mình.
- **FR-T194-3 — Gửi cho nhiều người.** Kiểm nội dung một lần, kiểm từng người trước khi ghi; ghi mọi tin trong một giao dịch. Khoá các cuộc theo thứ tự id.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tìm "da nang" THE SYSTEM SHALL trả cuộc với người tên "Đà Nẵng" và tin có chữ "Đà Nẵng".
- [ ] IF hai người chặn nhau THEN THE SYSTEM SHALL bỏ người đó khỏi người để nhắn, kết quả tìm.
- [ ] WHEN gửi cho nhiều người mà một người đã chặn THE SYSTEM SHALL vẫn gửi cho người còn lại và nêu người lỗi.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `ChatDiscoveryIT` | Người để nhắn: ba nguồn, trùng, chặn, `q`, phân trang | Đúng tập, đúng `total` |
| TC-02 | Integration | Tìm có dấu, không dấu, `%`; tin thu hồi; cuộc của người khác; cuộc đã chặn; `q` ngắn | Đúng tập; `422` |
| TC-03 | Integration | Gửi bài cho ba người, một đã chặn; nơi chưa lưu; gửi lại cùng khoá; 0, 11 người, trùng người | Đúng kết quả; không gửi lặp |
| TC-04 | Integration | Hai người gửi cho nhau cùng lúc | Cả hai xong, một cuộc |

Eval: không có AI.
**Map TEST_PLAN:** SP-13

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/chat/…` — sửa
- `src/test/java/com/aitravelplanner/chat/ChatDiscoveryIT.java` — tạo mới
