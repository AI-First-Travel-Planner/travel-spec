# TASK-213: Quyền của thành viên trên chuyến và lịch trình
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~3h · **Session**: 1 phiên, chung với TASK-212
**Chain**: CH-212-collab (2/3)
**Dependencies**: TASK-212
**Parallel**: no — cùng file với TASK-212

> Viết 31/12/2026. Hiệu lực khi PR CR-027 được duyệt.

## 1. Mục đích & Phạm vi
Ví dụ: Minh là Người sửa, đổi giờ ăn tối; Lan mở lịch thấy giờ mới. Hoa là Người xem, mở được lịch nhưng không sửa được.

**In-scope:** bảng quyền `collab-api.md` §1.2 trên mọi đường đang có của chuyến; `myRole`, `memberCount`; danh sách chuyến gồm chuyến được mời.

**Out-of-scope:** đổi cách phát hiện sửa trùng (giữ `version` của lịch); nhật ký thay đổi; báo tức thì khi người khác sửa lịch.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-27 · FR-ATP-81, BRULE-ATP-80, AC-ATP-80 | |
| RD PRD | R-07.4, OQ-19, AC-CD-47.2, 47.3, AC-AI-22.7, AC-AI-23.7 | |
| PRD hệ | FR-BE-68 | AC-BE-68.8 → 68.11 |
| Contract | `trip-api.md` v0.6, `itinerary-api.md` v0.22 | CASC-E-061 |

## 3. Yêu cầu chức năng
- **FR-T213-1 — Ba mức ở `TripService`:** xem (thành viên), sửa lịch (`editor` trở lên), Trưởng nhóm. Mọi module hỏi quyền ở đây, không tự so `account_id`.
- **FR-T213-2 — Kiểm trong khoá.** Đường ghi kiểm vai trò sau khi đã khoá dòng chuyến, nên bị hạ quyền giữa chừng thì không ghi được.
- **FR-T213-3 — Phân mức:**

| Mức | Đường |
|---|---|
| Xem | Chi tiết chuyến, lịch trình, bản đồ, trạng thái lượt tạo, danh sách phương án, xem thử tối ưu, hỏi La Cà, gợi ý nơi check-in hôm nay |
| Sửa lịch | Lưu hoạt động, thêm nơi, bỏ gợi ý, ghim, ghi chú, ngân sách hoạt động, đổi nơi dự phòng, tính lại chặng |
| Trưởng nhóm | Sửa, xoá chuyến; tạo, báo, chọn phương án; chia sẻ, đổi link |

- **FR-T213-4 — Hồ sơ du lịch** dùng khi tính chặng, cảnh báo luôn là của Trưởng nhóm, nên hai người mở cùng lịch thấy như nhau.
- **FR-T213-5 — Kết quả lưu theo `Idempotency-Key`** của chuyến bị xoá cho mọi thành viên khi xoá chuyến, và cho người vừa rời hoặc bị đưa ra.
- **FR-T213-6 — Danh sách** không thêm truy vấn theo số dòng.

## 5b. Data model & Migration
n/a — dùng bảng của TASK-212, gồm chỉ mục mới của `assistant_conversation`.

## 7. Xử lý lỗi
Không phải thành viên ⇒ `404`. Là thành viên mà thiếu quyền ⇒ `403 TRIP_NOT_OWNER` hoặc `TRIP_NOT_EDITOR`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN Người sửa lưu lịch THE SYSTEM SHALL ghi và thành viên khác đọc thấy bản mới.
- [ ] IF hai thành viên cùng lưu một `version` THEN THE SYSTEM SHALL nhận một, trả `409 ITINERARY_VERSION_CONFLICT` cho người kia.
- [ ] IF Người xem gọi đường sửa lịch THEN THE SYSTEM SHALL trả `403 TRIP_NOT_EDITOR` và không đổi gì.
- [ ] IF Người sửa gọi đường của Trưởng nhóm THEN THE SYSTEM SHALL trả `403 TRIP_NOT_OWNER` và không đổi gì.
- [ ] WHEN một người rời chuyến THE SYSTEM SHALL trả `404` cho mọi lời gọi sau đó, kể cả gửi lại khoá cũ.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripRoleIT` | Từng đường ở FR-T213-3 với bốn người: Trưởng nhóm, Người sửa, Người xem, người ngoài | Đúng bảng quyền |
| TC-02 | Integration | Hai thành viên cùng lưu lịch | Một `200`, một `409` |
| TC-03 | Integration | Danh sách chuyến: của mình, được mời, sau khi rời; `myRole`, `memberCount`, phân trang | Đúng contract |
| TC-04 | Integration | Rời chuyến rồi gửi lại `Idempotency-Key` cũ | `404` |
| TC-05 | Regression | Toàn bộ test cũ của chuyến một người | Không đổi kỳ vọng |

Eval: không đổi prompt hay đầu vào AI.
**Map TEST_PLAN:** SP-16

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/trip/{api,application,domain,persistence}/…` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/…` — đổi mức quyền
- `src/main/java/com/aitravelplanner/planner/application/{PlanJobService,OptionReportService}.java` — đổi mức quyền
- `src/main/java/com/aitravelplanner/community/application/TripShareService.java` — đổi mức quyền
- `src/main/java/com/aitravelplanner/common/idempotency/…` — xoá theo chuyến cho mọi người
- `src/test/java/com/aitravelplanner/collab/TripRoleIT.java` — tạo mới
