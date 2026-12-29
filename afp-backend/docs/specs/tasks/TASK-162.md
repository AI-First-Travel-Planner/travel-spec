# TASK-162: Khung ngày 07:00–22:00, giờ đi không còn cắt ngày 1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 phiên làm việc
**Chain**: CH-161-lich-trai-ca-ngay (2/2)
**Dependencies**: TASK-161 (blocks) — bước rải giờ dùng khung mới; chưa code · TASK-080 (blocks) — `MealSlots` tính bữa theo khung ngày; đã merge · TASK-138 (blocks) — trần số nơi đếm theo khung ngày; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157 → 160; `PlanPipelineTest.java` với TASK-023, 024, 138, 140, 158; `DiningChoicesTest.java` với TASK-043, 080, 141, 159, 160; `GapFiller.java` với TASK-042, 080, 104, 105, 138, 139, 144; `PlanScheduler.java` với TASK-023, 039; `PlanValidator.java`, `PlanValidatorTest.java`, `PlanSchedulerTest.java` với TASK-023; `OptionPace.java`, `OptionPaceTest.java` với TASK-138 (đều đã merge); `PlanPipeline.java`, `DayAnchors.java`, `DaySpreader.java`, `DaySpreaderTest.java` với TASK-161 (kiểm bằng `task-collision.sh`)

> Bản nháp 29/12/2026, viết trên máy, **chưa có hiệu lực**. Bình chọn S2 (a) và S6 (a) của CR-016 ngày 28/12/2026; còn chờ Sang. `departureTime` có thể tính là đổi nghĩa, nên **App phải ACK trước khi merge PR contract**.

## 1. Mục đích & Phạm vi
Hai việc: mở khung ngày từ 08:00–21:00 thành 07:00–22:00, và chuyến từ 2 ngày thì ngày 1 trải trọn từ sáng dù người dùng có nhập giờ đi.

Theo phép tính thử ở TASK-161 §1, khung mới **không** làm ngày kết thúc muộn hơn. Lợi ích là đủ chỗ cho bữa ăn: số ngày phải giữ giờ cũ giảm từ 15 xuống 10, số ngày thiếu giờ trưa giảm từ 6 xuống 4, trong 198 ngày. Bản tính đầu ghi còn 2 ngày vì bỏ sót mốc buổi của AC-BE-23.8.

**In-scope:** khung ngày, trần số nơi, bộ kiểm hợp lệ, bữa ăn theo khung.

**Out-of-scope:**
- Hỏi giờ tới nơi (Bình chốt không hỏi, 28/12/2026). Không thêm dòng "giờ chỉ là gợi ý".
- Hoạt động trước 07:00 như săn mây: chờ dữ liệu.
- Lịch đã tạo trước đó: không đổi giờ.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-11 · F-GD1-14 · FL-05 · FL-07 | |
| BRD | BRULE-ATP-45 | **Phải sửa** khi Sang duyệt S2, S6 |
| PRD chung | AC-F14.7 · AC-F14.9 | **Phải sửa** |
| PRD hệ | AC-BE-23.1, 23.2, 23.3 · AC-BE-24.4 | **Phải sửa** |
| CR | CR-016 §5.1 | S2, S6 chờ Sang |
| ADR | ADR-E03 | Có ghi khung cũ, sửa câu chữ |
| Contract | `trip-api.md` (`departureTime`) · `itinerary-api.md` §3.2, §3.5 | Không đổi field, kiểu; đổi cách dùng. Cần CASC-E mới |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-31-thong-tin-chuyen.md` | Giữ ô "Giờ đi và về" |

Các tài liệu trên **chưa sửa**. Sửa trong PR spec sau khi Sang trả lời.

## 3. Yêu cầu chức năng
- **FR-T162-1 — Khung ngày.** 07:00–22:00 theo §6.1.
- **FR-T162-2 — Giờ tham quan.** Nơi tham quan vẫn chỉ xếp trong 08:00–21:00, trừ ngoại lệ ở §6.2.
- **FR-T162-3 — Giờ đi.** Chỉ cắt lịch của chuyến trong ngày.
- **FR-T162-4 — Trần số nơi không tăng.** Đếm giờ trên phần 08:00–21:00 của khung.
- **FR-T162-5 — Bữa ăn theo khung mới.** Chọn quán, tính tiền và trợ lý La Cà dùng chung một luật.
- **FR-T162-6 — Khung gửi AI.** AI nhận phần 08:00–21:00 của khung ngày, không nhận 07:00–22:00.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. `departureTime` vẫn được lưu và trả về như cũ.

## 5b. Data model & Migration
n/a.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Khung ngày
| Ngày | Khung |
|---|---|
| Ngày thường, gồm ngày 1 của chuyến từ 2 ngày | 07:00–22:00 |
| Chuyến trong ngày, có giờ đi | Từ giờ đi nếu sau 07:00 |
| Ngày 1 là hôm nay, trừ chuyến trong ngày có giờ đi | Từ giờ tạo làm tròn lên 30 phút. Tạo sau 21:00 thì ngày 1 chỉ có gợi ý chưa xếp giờ |
| Ngày cuối có giờ về | Tới giờ về |

### 6.2 Giờ tham quan
- Trước 08:00: không xếp nơi tham quan ở phiếu này, vì chưa có nhãn "buổi sớm" trong dữ liệu. Khoảng 07:00–08:00 dành cho ăn sáng.
- Từ 21:00 tới 22:00: chỉ nơi giải trí, mua sắm, ẩm thực, biển, và phải biết chắc còn mở. Thong thả không xếp gì sau 21:00.
- Bộ kiểm hợp lệ dùng đúng các giới hạn này: nơi tham quan bắt đầu trước 08:00 vẫn là `OUTSIDE_DAY_WINDOW` như hiện nay.
- Hoạt động giữ lại không bị xét các giới hạn này, như hiện nay.
- **Khung gửi AI** (`windowStart`, `windowEnd` của từng ngày): phần khung ngày nằm trong 08:00–21:00. Không còn phần nào thì cả hai là `null`, như hiện nay. Không đổi prompt.

### 6.3 Biên
| Trường hợp | Kết quả |
|---|---|
| Chuyến 3 ngày, giờ đi 13:00 | Ngày 1 trải từ sáng |
| Chuyến 1 ngày, giờ đi 13:00 | Không có gì trước 13:00 |
| Ngày cuối về 15:00 | Trần Khám phá nhiều vẫn là 3 nơi: đếm 08:00–15:00 |
| Ngày cuối về 09:30 | Vẫn được miễn "ít nhất 1 hoạt động": đếm 08:00–09:30, dưới 2 giờ |
| Chuyến 3 ngày đi hôm nay, có giờ đi 18:00, tạo lúc 10:07 | Ngày 1 từ 10:30, không theo giờ đi |
| Tạo hôm nay lúc 20:30 | Được miễn "ít nhất 1 hoạt động", vì phần 08:00–21:00 còn dưới 2 giờ |
| Ngày cuối về trước 07:45 | Không tính bữa sáng |
| Chuyến từ 2 ngày, giờ đi 15:00 | Ngày 1 có đủ ba bữa, nên tiền ăn có thể tăng |

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
Không thêm lần gọi AI. Không thêm lượt hỏi tuyến.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T162-1** — WHEN chuyến từ 2 ngày có `departureTime` và ngày 1 không phải hôm nay, THE SYSTEM SHALL xếp ngày 1 như khi không có `departureTime`.
- [ ] **AC-T162-2** — WHEN chuyến trong ngày có `departureTime`, THE SYSTEM SHALL không xếp gì trước giờ đi.
- [ ] **AC-T162-3** — WHEN tính trần số nơi, THE SYSTEM SHALL chỉ đếm phần khung nằm trong 08:00–21:00.
- [ ] **AC-T162-4** — IF nơi tham quan chưa biết giờ mở cửa THEN THE SYSTEM SHALL không xếp nơi đó sau 21:00.
- [ ] **AC-T162-5** — WHEN tính bữa của một ngày, THE SYSTEM SHALL cho cùng kết quả ở bước chọn quán, bước tính tiền và trợ lý La Cà.
- [ ] **AC-T162-6** — WHEN ngày 1 là hôm nay và tạo sau 21:00, THE SYSTEM SHALL đưa các nơi của ngày 1 vào `unscheduledSuggestions` với `reason = no_time_slot`.
- [ ] **AC-T162-7** — WHEN ngày 1 là hôm nay và phần khung trong 08:00–21:00 còn dưới 2 giờ, THE SYSTEM SHALL coi phương án có ngày 1 không có hoạt động là hợp lệ.
- [ ] **AC-T162-8** — THE SYSTEM SHALL không xếp nơi tham quan nào bắt đầu trước 08:00, trừ hoạt động giữ lại.
- [ ] **AC-T162-9** — WHILE phương án là "Thong thả", THE SYSTEM SHALL không xếp nơi tham quan nào kết thúc sau 21:00, trừ hoạt động giữ lại.
- [ ] **AC-T162-10** — WHEN chuyến từ 2 ngày có `departureTime` và ngày 1 là hôm nay, THE SYSTEM SHALL bắt đầu khung ngày 1 từ giờ tạo làm tròn lên 30 phút, không theo `departureTime`.
- [ ] **AC-T162-11** — WHEN gửi yêu cầu cho AI, THE SYSTEM SHALL gửi khung của mỗi ngày là phần khung ngày nằm trong 08:00–21:00.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `TripFrameTest` | Chuyến 3 ngày, giờ đi 13:00 | Khung ngày 1 là 07:00–22:00 |
| TC-02 | Unit | Chuyến 1 ngày, giờ đi 13:00 | Khung 13:00–22:00 |
| TC-03 | Unit | Hôm nay, tạo 20:30; tạo 21:01 | 20:30–22:00; không có khung |
| TC-04 | Unit `OptionPaceTest` | Ngày cuối về 15:00 | Trần 3, 2, 1 |
| TC-05 | Unit `MealSlotsTest` | Chuyến 3 ngày, giờ đi 15:00 | Đủ ba bữa |
| TC-06 | Unit | Ngày cuối về 07:44; 07:45 | Không có bữa sáng; có |
| TC-07 | Unit `PlanValidatorTest` | Hoạt động 21:00–22:00 ở nơi biết còn mở; ở nơi chưa biết giờ | Hợp lệ; không hợp lệ |
| TC-08 | Unit `PlanSchedulerTest` | Không có giờ đi, giờ về | Nơi đầu vẫn bắt đầu 08:00 |
| TC-09 | Unit `PlanValidatorTest` | Hôm nay, tạo 20:30, ngày 1 trống; tạo 18:30, ngày 1 trống | Hợp lệ; `EMPTY_DAY` |
| TC-10 | Unit `PlanValidatorTest` | Nơi tham quan 07:00–08:30, chưa biết giờ mở cửa | `OUTSIDE_DAY_WINDOW` |
| TC-11 | Unit `DaySpreaderTest` | Nơi giải trí mở tới 23:00, ngày đầy; Khám phá nhiều và Thong thả | Khám phá nhiều được xong tới 22:00; Thong thả xong trước hoặc đúng 21:00 |
| TC-12 | Unit `TripFrameTest` | Chuyến 3 ngày đi hôm nay, giờ đi 18:00, tạo 10:07 | Khung ngày 1 là 10:30–22:00 |
| TC-13 | Pipeline `PlanPipelineTest` | Yêu cầu gửi AI: ngày thường; ngày cuối về 15:00; chuyến 1 ngày đi 13:00 | 08:00–21:00; 08:00–15:00; 13:00–21:00 |

**Test cũ phải đổi kết quả mong đợi — cần Sang duyệt trước khi sửa (hard rule #3):**

| Test | Cũ | Mới | Lý do |
|---|---|---|---|
| `PlanSchedulerTest.departureStartsFirstDay_returnEndsLastDay` (chuyến 2 ngày, đi 13:00) | Ngày 1 từ 13:00 | Từ 08:00 | S2 |
| `PlanSchedulerTest.startsToday_createdAt2015_firstDayHasNoTimedActivity_…` | Tạo 20:15 ⇒ không có giờ | Mốc dời sang 21:00; ca này đổi thành tạo 21:15 | S6 |
| `MealSlotsTest.tc04_departAt15_noLunch_noBreakfast` (chuyến 3 ngày) | Chỉ có bữa tối | Đủ ba bữa | S2 |
| `MealSlotsTest.lessThan60MinutesInWindow_noMeal_departAt0900_keepsBreakfast` (chuyến 2 ngày) | Bỏ bữa theo giờ đi | Đổi sang chuyến 1 ngày để giữ ý kiểm | S2 |
| `DiningChoicesTest.tc04_mealOutsideDay_noRows` (chuyến 2 ngày, đi 15:00) | Ngày 1 không có bữa trưa | Đổi ca đầu sang chuyến 1 ngày để giữ ý kiểm | S2 |
| `ItineraryReorderTest.tc04_endsAfter2100_keepsSegment` | Sắp lại làm xong sau 21:00 ⇒ giữ nguyên | Mốc dời sang 22:00; các giờ của ca này lùi 1 giờ | S6 |

Sáu test này đỏ khi chạy thử luật mới trên bản sao của `main` ngày 29/12/2026 (603 test, không gồm test cần CSDL). Bản thử chưa có phần xếp nơi trong 21:00–22:00. Có test khác đỏ thì dừng và hỏi.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — ⏳ S2 của CR-016 (Sang).** Giờ đi không cắt ngày 1 của chuyến từ 2 ngày. Bình chọn (a) 28/12/2026.
- **Q2 — ⏳ S6 của CR-016 (Sang).** Khung 07:00–22:00, mốc tạo muộn 21:00. Bình chọn (a) 28/12/2026.
- **Q3 — ⏳ App ACK** việc `departureTime` đổi cách dùng.
- **A1** — TASK-161 chạy được với khung cũ. Sang chưa duyệt S2, S6 thì vẫn làm được TASK-161 trước.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/TripFrame.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanScheduler.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanValidator.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/OptionPace.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/DayAnchors.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/DaySpreader.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa (khung gửi AI)
- `src/main/java/com/aitravelplanner/costing/domain/MealSlots.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ItineraryReorder.java` — sửa (mốc cuối ngày 21:00)
- `src/test/java/com/aitravelplanner/planner/domain/TripFrameTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/OptionPaceTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/PlanSchedulerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/PlanValidatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/costing/domain/MealSlotsTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/DaySpreaderTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa (thêm ca khung gửi AI)
- `src/test/java/com/aitravelplanner/itinerary/domain/ItineraryReorderTest.java` — sửa
