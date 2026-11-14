# TASK-009: Bộ xếp giờ và bộ kiểm hợp lệ tất định
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (2/5)
**Dependencies**: none — đầu vào là record riêng `planner/domain/SchedulablePlace.java` (chỉ giờ mở cửa, thời lượng, loại, id); đổi `Place` (TASK-008) sang record này là việc của TASK-011 ⇒ gỡ dep `data` bằng đổi ranh giới, không chờ TASK-008
**Parallel**: yes — §12 rời hoàn toàn mọi task Luồng AI (chỉ file mới trong `planner/domain/`); kiểm lại bằng task-collision.sh khi viết FRS đầy đủ

> ⏳ **Phiếu khung** (13/11/2026, duyệt tách chain). FRS đầy đủ 12 mục viết lại bằng `/task-write TASK-009` và phải PASS `/task-review` trước khi thi công. Mục dưới đây là phạm vi đã chốt để chain có §12 rời nhau.

## 1. Mục đích & Phạm vi
Hai hàm thuần trong `planner` (rule 03 luật 2, rule 07): **bộ xếp giờ** gán giờ cho các địa điểm AI đã chọn theo ngày/buổi; **bộ kiểm** quyết phương án có hợp lệ không và trả vi phạm, cảnh báo. Không I/O, không gọi AI, test bằng dữ liệu cố định.
**Out-of-scope:** chặng thật (FR-BE-29, INT-03) — thời gian chặng nhận vào như tham số, thiếu = `unknown` + khoảng đệm ⏳ OQ-BE-03; phương án thay thế (FR-BE-25); lưu trú/ăn uống (FR-BE-27, 28).

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-23 (AC-BE-23.1 → 23.7) · FR-BE-24 (AC-BE-24.1 → 24.7) |
| Feature | F-GD1-14 (AC-F14.2, F14.7, F14.9) · F-GD1-18 (AC-F18.1 → F18.4) · F-GD1-19 (AC-F19.1 → F19.3) · F-GD1-10 (AC-F10.7) |
| BRD | R-02, R-06 · BRULE-ATP-03, 04, 13, 19, 39, 44, 45 |
| Contract | `itinerary-api.md` v0.1 §3.2 (định nghĩa phương án hợp lệ), §3.3, §3.4, §3.5 · `place-api.md` §3.2, §3.3 |
| Chain | CH-008-plan-generation: TASK-008 (1/5) địa điểm · **TASK-009 (2/5)** · TASK-010 (3/5) chi phí + xếp hạng · TASK-011 (4/5) job + pipeline · TASK-012 (5/5) danh sách phương án + nối `trip` |

## 3. Yêu cầu chức năng
- **FR-T009-1** — Khung giờ ngày: 08:00–21:00; `departureTime`/`returnTime` cắt ngày đầu/cuối; ngày đi = hôm nay không giờ đi ⇒ từ giờ tạo làm tròn lên mốc 30 phút; sau 20:00 ⇒ ngày 1 không có giờ, địa điểm vào `unscheduledSuggestions` `no_time_slot` (AC-BE-23.1 → 23.3).
- **FR-T009-2** — Xếp tuần tự theo thứ tự AI chọn; chỉ trong giờ mở cửa đã biết, bỏ qua ngày đóng cửa; thiếu thời lượng ⇒ `unscheduledSuggestions` `visit_duration_unknown`, không gán mặc định (AC-BE-23.4, 23.5, 23.7).
- **FR-T009-3** — Chia ngày cho chuyến nhiều điểm đến: mỗi điểm đến ≥1 ngày, tổng = số ngày lịch (AC-BE-23.6; tiêu chí ngày liên tỉnh ⏳ OQ-BE-06).
- **FR-T009-4** — Bộ kiểm: số ngày, chồng giờ (`time_overlap`), ngoài giờ mở cửa/ngày đóng (`outside_opening_hours`), ngày không có hoạt động (trừ ngày liên tỉnh, ngày 1 sau 20:00), hoạt động có giờ phải có thời lượng `known` (AC-BE-24.1 → 24.4, 24.6).
- **FR-T009-5** — Cảnh báo `opening_hours_unknown` không làm mất hợp lệ (AC-BE-24.5); phương án có vi phạm không bao giờ ra `valid` (AC-BE-24.7).

## 4. Giao diện & Trạng thái
n/a — hàm thuần, không có endpoint, không màn.

## 5. Giao diện tích hợp & Dữ liệu
n/a — không chạm API. Kiểu đầu ra khớp field `Day`/`Activity`/`ActivityWarning`/`UnscheduledSuggestion`/`Violation` của `itinerary-api.md` §3.2 → §3.5 (map sang DTO ở TASK-012).

## 5b. Data model & Migration
n/a — không chạm lưu trữ.

## 6. Quy tắc nghiệp vụ & Biên
Chi tiết viết ở FRS đầy đủ. Giờ là giờ địa phương `Asia/Ho_Chi_Minh` (BRULE-ATP-04); "bây giờ" nhận vào như tham số (không đọc đồng hồ).

## 7. Xử lý lỗi
n/a — không có mã lỗi HTTP; kết quả là `{ isValid, violations[], warnings[] }`.

## 8. NFR liên quan
Coverage dòng ≥85% cho bộ xếp giờ và bộ kiểm (rule 02, DECISIONS 25/10).

## 9. Acceptance Criteria (EARS)
Viết ở FRS đầy đủ từ AC-BE-23.x, 24.x (giữ nguyên giá trị PRD, ví dụ 10:07 ⇒ 10:30, 20:15 ⇒ `no_time_slot`).

## 10. Test Cases (≥3)
- [ ] Write test: `PlanSchedulerTest` — khung 08:00–21:00; giờ đi/về; 10:07 ⇒ 10:30; 20:15 ⇒ `no_time_slot`; mở 08:00–17:00 không xếp ngoài khung; đóng thứ Hai không xếp thứ Hai; thiếu thời lượng ⇒ `visit_duration_unknown`; 2 điểm đến / 3 ngày ⇒ mỗi điểm đến ≥1 ngày.
- [ ] Write test: `PlanValidatorTest` — sai số ngày; chồng giờ ⇒ `time_overlap` kèm `activityId`; ngoài giờ ⇒ `outside_opening_hours`; ngày rỗng ⇒ không hợp lệ, trừ ngày 1 sau 20:00; `opening_hours_unknown` vẫn hợp lệ + cảnh báo.
- [ ] Write test: `PlanValidatorTest` — tính chất: mọi phương án có ≥1 vi phạm không bao giờ `valid` (bảng nhiều ca) — nền cho EVAL-02.

## 11. Giả định & Câu hỏi mở
OQ-BE-03 (khoảng đệm khi chặng chưa biết) · OQ-BE-06 (ngày di chuyển liên tỉnh) · CQ-IT-02 (giờ bắt đầu = giờ kết thúc). Chưa có giá trị ⇒ ⏳ quyết-định-tạm kèm hai đường ở FRS đầy đủ.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/SchedulablePlace.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/DaySelection.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/ScheduledPlan.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanScheduler.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PlanValidator.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/PlanSchedulerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/PlanValidatorTest.java` — tạo mới
- `docs/progress/journal/2026-11-13-task-009-scheduler-validator.md` — tạo mới
