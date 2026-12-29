# TASK-162: Khung ngày 07:00–22:00, giờ đi không còn cắt ngày 1
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: CH-161-lich-trai-ca-ngay (2/3)
**Dependencies**: TASK-161 (blocks) — bước rải giờ dùng khung mới; chưa code · TASK-080 (blocks) — `MealSlots` tính bữa theo khung ngày; đã merge · TASK-138 (blocks) — trần số nơi đếm theo khung ngày; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157 → 160; `PlanPipelineTest.java` với TASK-023, 024, 138, 140, 158; `GapFiller.java` với TASK-042, 080, 104, 105, 138, 139, 144; `GapFillerTest.java` với TASK-042, 080, 138, 139, 144; `ItineraryService.java` với TASK-038, 043, 080, 115; `ItineraryQueryIT.java` với TASK-038, 043, 080; `PlanningInput.java` với TASK-023, 036; `PlanScheduler.java` với TASK-023, 039; `PlanValidator.java`, `PlanValidatorTest.java`, `PlanSchedulerTest.java` với TASK-023; `OptionPace.java`, `OptionPaceTest.java` với TASK-138 (đều đã merge); `PlanPipeline.java`, `DayAnchors.java`, `DaySpreader.java`, `DaySpreaderTest.java` với TASK-161, làm trước phiếu này; `ItineraryService.java`, `ItineraryQueryIT.java`, `ReplyRunner.java`, `AssistantIT.java` với TASK-163, làm sau phiếu này (kiểm bằng `task-collision.sh`)

> Viết 29/12/2026. BRD, PRD và contract đã sửa theo phiếu này (PR travel-spec 219, đã merge 29/12/2026). Dùng chung cờ `PLANNER_DAY_SPREAD` với TASK-161, mặc định tắt (Bình chốt 29/12/2026). Bình chốt S2 (a) và S6 (a) của CR-016 theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại). `departureTime` đổi nghĩa: App ACK CASC-E-043, afp-app: Sang · 29/12/2026 (Bình báo lại).

## 1. Mục đích & Phạm vi
Hai việc: mở khung ngày từ 08:00–21:00 thành 07:00–22:00, và chuyến từ 2 ngày thì ngày 1 trải trọn từ sáng dù người dùng có nhập giờ đi.

Theo phép tính thử ở TASK-161 §1, khung mới **không** làm ngày kết thúc muộn hơn. Lợi ích là đủ chỗ cho bữa ăn: số ngày phải giữ giờ cũ giảm từ 15 xuống 10, số ngày thiếu giờ trưa giảm từ 6 xuống 4, trong 198 ngày. Lợi ích này chỉ có khi TASK-161 cùng bật. Bản tính đầu ghi còn 2 ngày vì bỏ sót mốc buổi của AC-BE-23.8.

**In-scope:** khung ngày, trần số nơi, bộ kiểm hợp lệ, bữa ăn theo khung; tất cả sau cờ dùng chung.

**Out-of-scope:**
- Hỏi giờ tới nơi (Bình chốt không hỏi, 28/12/2026). Không thêm dòng "giờ chỉ là gợi ý".
- Hoạt động trước 07:00 như săn mây: chờ dữ liệu.
- Lịch đã tạo trước đó: không đổi giờ. Tiền ăn thì có thể đổi, xem §6.4.
- Lịch đã lưu có ngày 1 là hôm nay: chưa bỏ các bữa đã qua khi đọc lại. Làm ở TASK-163, xem §6.4 và Q4.
- Sắp lại lịch (`ItineraryReorder`): giữ mốc 21:00. Hàm này không xét nơi chưa biết giờ mở cửa, loại nơi hay nhịp đi, nên dời sang 22:00 sẽ trái §6.2.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-11 · F-GD1-14 · FL-05 · FL-07 | |
| BRD | BRULE-ATP-45 | Đã sửa ở PR 219: có luật khi cờ tắt và khi cờ bật |
| PRD chung | AC-F14.7 · AC-F14.9 | Đã sửa ở PR 219 |
| PRD hệ | AC-BE-23.1, 23.2, 23.3 · AC-BE-24.4 | Đã sửa ở PR 219 (PRD v2.16) |
| PRD hệ | AC-BE-28.1 · AC-BE-30.2 | Giữ nguyên câu chữ; "giờ của ngày đầu" hiểu theo khung mới |
| Phiếu cũ | TASK-080 §6 | Giữ nguyên văn; luật bữa ăn của ngày đầu thay bằng §6.4 khi cờ bật |
| CR | CR-016 §5.1 | S2, S6: Sang xác nhận 29/12/2026 (Bình báo lại) |
| ADR | ADR-E03 | Đã sửa câu chữ ở PR 219 |
| Contract | `trip-api.md` (`departureTime`) · `itinerary-api.md` §3.2, §3.5 | v0.3 và v0.19. Không đổi field, kiểu; đổi cách dùng. CASC-E-043 |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-31-thong-tin-chuyen.md` | Giữ ô "Giờ đi và về" |

Luật giờ đi khi La Cà đề xuất sửa lịch (`assistant-api.md` v0.3) không thuộc phiếu này, làm ở TASK-163.

## 3. Yêu cầu chức năng
- **FR-T162-1 — Khung ngày, có cờ.** 07:00–22:00 theo §6.1. Cờ tắt thì mọi luật trong phiếu này giữ như hiện nay.
- **FR-T162-2 — Giờ tham quan.** Nơi tham quan vẫn chỉ xếp trong 08:00–21:00, trừ ngoại lệ ở §6.2.
- **FR-T162-3 — Giờ đi.** Chỉ cắt lịch của chuyến trong ngày.
- **FR-T162-4 — Trần số nơi không tăng.** Đếm giờ trên phần 08:00–21:00 của khung.
- **FR-T162-5 — Bữa ăn theo khung mới.** Chọn quán, tính tiền và trợ lý La Cà dùng chung một luật (§6.4). Lúc tạo phương án, ngày 1 là hôm nay thì bữa ăn tính từ giờ tạo đã làm tròn.
- **FR-T162-6 — Khung gửi AI.** AI nhận phần 08:00–21:00 của khung ngày, không nhận 07:00–22:00.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Các trạng thái tải, rỗng, lỗi, mất mạng không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. `departureTime` vẫn được lưu và trả về như cũ.

**Cờ.** Không thêm biến mới: dùng `app.planner.day-spread` của TASK-161. `PlanPipeline`, `ItineraryService` và `ReplyRunner` đọc cờ qua hàm set như `setCatalogFill`, nên hàm khởi tạo không đổi. `TripFrame` và `MealSlots` là hàm thuần, không tự đọc cấu hình: nơi gọi truyền cờ vào. Cách gọi cũ không có cờ vẫn còn và cho đúng luật cũ.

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
- Chỉ bước rải giờ (`DaySpreader`) được xếp nơi vào 21:00–22:00. Bộ xếp giờ, bước lấp chỗ trống và bước thay nơi chỉ dùng phần 08:00–21:00 của khung.
- Bộ kiểm hợp lệ dùng đúng các giới hạn này; sai giới hạn nào cũng là `OUTSIDE_DAY_WINDOW`, như nơi bắt đầu trước 08:00 hiện nay.
- **Truyền nhịp và loại nơi.** `PlanValidator.validate` hiện không nhận nhịp đi, còn `SchedulablePlace` không có nhóm sở thích. Thêm một cách gọi `validate` nhận nhịp của phương án và một hàm "nơi này thuộc nhóm giải trí, mua sắm, ẩm thực, biển". `PlanPipeline` tạo hàm đó từ `Place.interestTags`, như `interestMatcher` đang làm, và đưa cùng hàm cho `DaySpreader`. Không thêm field vào `SchedulablePlace`. Trước khi gắn nhịp thì chưa nơi nào xếp sau 21:00, nên các chỗ kiểm trước bước đó không cần nhịp.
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
| Chuyến từ 2 ngày, giờ đi 15:00, ngày 1 không phải hôm nay | Ngày 1 có đủ ba bữa, nên tiền ăn có thể tăng |
| Chuyến 3 ngày đi hôm nay, tạo lúc 15:00, giờ đi 18:00 | Phương án: ngày 1 chỉ có bữa tối. Lịch đã lưu: tạm tính đủ ba bữa (§6.4) |
| Đi hôm nay, tạo sau 21:00 | Phương án: ngày 1 không có bữa nào. Lịch đã lưu: như dòng trên |

### 6.4 Bữa ăn và tiền ăn
- **Ngày 1 là hôm nay.** `MealSlots` hiện chỉ nhận giờ đi, giờ về, nên sẽ tính đủ ba bữa dù tạo buổi chiều. Thêm một tham số là giờ bắt đầu ngày 1, lấy từ khung của `TripFrame` (giờ tạo làm tròn lên 30 phút). Bữa trưa, bữa tối cần còn đủ 60 phút như hiện nay; bắt đầu sau 09:00 thì không có bữa sáng. Chuyến trong ngày có giờ đi vẫn theo giờ đi.
- **Lúc tạo phương án** đã có sẵn giờ tạo (`PlanningInput.createdAtLocal`), nên chọn quán và tính tiền dùng ngay được.
- **Lúc đọc lại lịch đã lưu** thì bảng `itinerary` không có giờ tạo. Phiếu này không tra giờ tạo: `ItineraryService` và `ReplyRunner` tính bữa theo giờ đi, giờ về với luật mới (Q4 c). Vì vậy lịch đi hôm nay có thể tính cả bữa đã qua, và tiền khác tiền của phương án đã chọn. **Không bật cờ cho người dùng trước khi TASK-163 xong.**
- **Tiền ăn của lịch đã lưu có thể đổi khi mở lại.** `ItineraryService` tính chi phí mỗi lần đọc. Bật cờ thì chuyến từ 2 ngày có giờ đi muộn được tính thêm bữa ở ngày 1. Lịch cũ không có quán cho bữa trưa đó, nên bữa trưa là thiếu giá và tổng mang dấu "chưa đủ". Tắt cờ thì trở lại như cũ. Bình chấp nhận 29/12/2026 (Q5).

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
- [ ] **AC-T162-5** — WHEN tính bữa của một ngày, THE SYSTEM SHALL cho cùng kết quả ở bước chọn quán, bước tính tiền và trợ lý La Cà. Ngoại lệ tạm: lịch đã lưu có ngày 1 là hôm nay tính theo giờ đi, giờ về (§6.4).
- [ ] **AC-T162-6** — WHEN ngày 1 là hôm nay và tạo sau 21:00, THE SYSTEM SHALL đưa các nơi của ngày 1 vào `unscheduledSuggestions` với `reason = no_time_slot`.
- [ ] **AC-T162-7** — WHEN ngày 1 là hôm nay và phần khung trong 08:00–21:00 còn dưới 2 giờ, THE SYSTEM SHALL coi phương án có ngày 1 không có hoạt động là hợp lệ.
- [ ] **AC-T162-8** — THE SYSTEM SHALL không xếp nơi tham quan nào bắt đầu trước 08:00, trừ hoạt động giữ lại.
- [ ] **AC-T162-9** — WHILE phương án là "Thong thả", THE SYSTEM SHALL không xếp nơi tham quan nào kết thúc sau 21:00, trừ hoạt động giữ lại.
- [ ] **AC-T162-10** — WHEN chuyến từ 2 ngày có `departureTime` và ngày 1 là hôm nay, THE SYSTEM SHALL bắt đầu khung ngày 1 từ giờ tạo làm tròn lên 30 phút, không theo `departureTime`.
- [ ] **AC-T162-11** — WHEN gửi yêu cầu cho AI, THE SYSTEM SHALL gửi khung của mỗi ngày là phần khung ngày nằm trong 08:00–21:00.
- [ ] **AC-T162-12** — WHILE cờ tắt, THE SYSTEM SHALL trả lịch, bữa ăn và chi phí giống hệt trước phiếu này.
- [ ] **AC-T162-13** — IF nơi tham quan không thuộc nhóm giải trí, mua sắm, ẩm thực, biển THEN THE SYSTEM SHALL không xếp nơi đó kết thúc sau 21:00, trừ hoạt động giữ lại.
- [ ] **AC-T162-14** — WHEN tạo phương án và ngày 1 là hôm nay, THE SYSTEM SHALL chỉ chọn quán và tính tiền các bữa còn đủ chỗ kể từ giờ bắt đầu khung ngày 1.
- [ ] **AC-T162-15** — WHEN sắp lại một lịch đã lưu, THE SYSTEM SHALL giữ mốc cuối ngày 21:00 như hiện nay.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `TripFrameTest` | Chuyến 3 ngày, giờ đi 13:00 | Khung ngày 1 là 07:00–22:00 |
| TC-02 | Unit | Chuyến 1 ngày, giờ đi 13:00 | Khung 13:00–22:00 |
| TC-03 | Unit | Hôm nay, tạo 20:30; tạo 21:01 | 20:30–22:00; không có khung |
| TC-04 | Unit `OptionPaceTest` | Ngày cuối về 15:00 | Trần 3, 2, 1 |
| TC-05 | Unit `MealSlotsTest` | Chuyến 3 ngày, giờ đi 15:00 | Đủ ba bữa |
| TC-06 | Unit | Ngày cuối về 07:44; 07:45 | Không có bữa sáng; có |
| TC-07 | Unit `PlanValidatorTest` | Hoạt động 21:00–22:00 ở nơi giải trí biết còn mở, phương án Khám phá nhiều; ở nơi giải trí chưa biết giờ | Hợp lệ; không hợp lệ |
| TC-08 | Unit `PlanSchedulerTest` | Không có giờ đi, giờ về | Nơi đầu vẫn bắt đầu 08:00 |
| TC-09 | Unit `PlanValidatorTest` | Hôm nay, tạo 20:30, ngày 1 trống; tạo 18:30, ngày 1 trống | Hợp lệ; `EMPTY_DAY` |
| TC-10 | Unit `PlanValidatorTest` | Nơi tham quan 07:00–08:30, chưa biết giờ mở cửa | `OUTSIDE_DAY_WINDOW` |
| TC-11 | Unit `DaySpreaderTest` | Nơi giải trí mở tới 23:00, ngày đầy; Khám phá nhiều và Thong thả | Khám phá nhiều được xong tới 22:00; Thong thả xong trước hoặc đúng 21:00 |
| TC-12 | Unit `TripFrameTest` | Chuyến 3 ngày đi hôm nay, giờ đi 18:00, tạo 10:07 | Khung ngày 1 là 10:30–22:00 |
| TC-13 | Pipeline `PlanPipelineTest` | Yêu cầu gửi AI: ngày thường; ngày cuối về 15:00; chuyến 1 ngày đi 13:00 | 08:00–21:00; 08:00–15:00; 13:00–21:00 |
| TC-14 | Unit `PlanValidatorTest` | Hoạt động 20:30–21:30 ở nơi giải trí biết còn mở, phương án Thong thả; cùng giờ ở bảo tàng biết còn mở, phương án Khám phá nhiều | Cả hai `OUTSIDE_DAY_WINDOW` |
| TC-15 | Unit `MealSlotsTest` | Chuyến 3 ngày đi hôm nay, giờ đi 18:00, tạo 15:00; tạo 21:15 | Chỉ có bữa tối; không có bữa nào |
| TC-16 | Pipeline `PlanPipelineTest` | Cờ tắt, chuyến 2 ngày, giờ đi 13:00 | Bằng kết quả cũ: ngày 1 từ 13:00 |
| TC-17 | Tích hợp `ItineraryQueryIT` | Lịch đã lưu của chuyến 2 ngày, giờ đi 15:00, ngày 1 không có quán trưa; đọc khi cờ tắt, rồi cờ bật | Cờ tắt: chi phí như cũ. Cờ bật: ngày 1 thêm bữa sáng, bữa trưa thiếu giá, tổng "chưa đủ"; giờ các hoạt động không đổi |
| TC-18 | Unit `GapFillerTest` | Cờ bật, ngày hết sớm, nơi dự phòng chỉ vừa sau 21:00 | Không chèn |
| TC-19 | Unit `PlanSchedulerTest` | Cờ bật, đi hôm nay, tạo 21:15 | Ngày 1 không có hoạt động có giờ; các nơi vào `unscheduledSuggestions` với `reason = no_time_slot` |
| TC-20 | Pipeline `PlanPipelineTest` | Cờ bật, chuyến 3 ngày đi hôm nay, tạo 15:00, giờ đi 18:00 | Ngày 1 không có dòng `lunch`, có dòng `dinner`; tiền ăn ngày 1 chỉ gồm bữa tối |
| TC-21 | Tích hợp `AssistantIT` | Lịch 2 ngày, giờ đi 15:00, ngày 1 không phải hôm nay; nhờ La Cà đổi quán ngày 1 mà không nêu bữa; cờ tắt, rồi cờ bật | Cờ tắt: ngày 1 chỉ có bữa tối nên không hỏi lại bữa. Cờ bật: có cả trưa và tối nên La Cà hỏi lại bữa |

AC-T162-15 dùng test đã có `ItineraryReorderTest.tc04_endsAfter2100_keepsSegment`, không đổi.

Cờ mặc định tắt và cách gọi cũ giữ luật cũ, nên dự kiến **không test cũ nào phải đổi** ở phiếu này. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Khi bỏ cờ và bỏ luật cũ, năm test dưới đây mới phải đổi — cần Sang duyệt lúc đó:**

| Test | Cũ | Mới | Lý do |
|---|---|---|---|
| `PlanSchedulerTest.departureStartsFirstDay_returnEndsLastDay` (chuyến 2 ngày, đi 13:00) | Ngày 1 từ 13:00 | Từ 08:00 | S2 |
| `PlanSchedulerTest.startsToday_createdAt2015_firstDayHasNoTimedActivity_…` | Tạo 20:15 ⇒ không có giờ | Mốc dời sang 21:00; ca này đổi thành tạo 21:15 | S6 |
| `MealSlotsTest.tc04_departAt15_noLunch_noBreakfast` (chuyến 3 ngày) | Chỉ có bữa tối | Đủ ba bữa | S2 |
| `MealSlotsTest.lessThan60MinutesInWindow_noMeal_departAt0900_keepsBreakfast` (chuyến 2 ngày) | Bỏ bữa theo giờ đi | Đổi sang chuyến 1 ngày để giữ ý kiểm | S2 |
| `DiningChoicesTest.tc04_mealOutsideDay_noRows` (chuyến 2 ngày, đi 15:00) | Ngày 1 không có bữa trưa | Đổi ca đầu sang chuyến 1 ngày để giữ ý kiểm | S2 |

Danh sách lấy từ lần chạy thử luật mới, không có cờ, trên bản sao của `main` ngày 29/12/2026 (603 test, không gồm test cần CSDL). Lần đó có 6 test đỏ; test thứ sáu là `ItineraryReorderTest.tc04_endsAfter2100_keepsSegment`, nay không đổi vì sắp lại lịch giữ mốc 21:00. Bản thử chưa có cờ và chưa có phần xếp nơi trong 21:00–22:00.

**Sau khi merge:** EVAL-02 chạy trong `./gradlew test`, thêm lượt có bật cờ. Bật cờ trên staging rồi chạy lại EVAL-01, so với bảng ở TASK-161 §1, báo riêng từng nhịp, kèm số phương án vượt ngân sách vì tiền ăn ngày 1 có thể tăng. Chỉ bật cho người dùng khi App đã hiện được các mốc (TASK-161 Q2), và TASK-163 đã xong.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ S2 của CR-016 (Sang).** Giờ đi không cắt ngày 1 của chuyến từ 2 ngày. Bình chọn (a) 28/12/2026, chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).
- **Q2 — ✅ S6 của CR-016 (Sang).** Khung 07:00–22:00, mốc tạo muộn 21:00. Bình chọn (a) 28/12/2026, chốt theo đề xuất 29/12/2026, Sang xác nhận 29/12/2026 (Bình báo lại).
- **Q3 — ✅ App ACK** việc `departureTime` đổi cách dùng (CASC-E-043). afp-app: Sang · 29/12/2026 (Bình báo lại).
- **Q4 — ✅ Bình chốt (d) 29/12/2026. Lịch đã lưu có ngày 1 là hôm nay: biết bữa nào đã qua bằng cách nào?** Làm ở TASK-163; phiếu này tạm theo (c).
  - **(d) Lấy giờ tạo từ `plan_job`.** Không thêm cột, không đổi contract.
    - Căn cứ (đọc `travel-backend` `bd9ec40`): chọn phương án chỉ xoá `plan_option`, dòng `plan_job` còn tới khi xoá chuyến. `PlanJobService.create` xoá mọi phương án cũ trước khi tạo job mới, nên phương án được chọn thuộc job `succeeded` mới nhất xong trước lúc chọn.
    - Tìm job: `finished_at < selected_at + 1 ms`, vì `finished_at` cắt tới micro giây còn `selected_at` cắt tới mili giây.
    - Giờ tạo là `started_at`, không phải `created_at`: `PlanJobRunner.generate` lấy giờ lúc job bắt đầu chạy, và job có thể đã chờ hàng đợi. `started_at` có thể lệch rất ít so với giờ đó; muốn khớp tuyệt đối thì `generate` dùng chính `started_at`. Đổi sang giờ địa phương theo `timezone` của lịch, làm tròn như `TripFrame`.
    - Chỉ tra khi cờ bật và ngày địa phương của `selected_at` không trước ngày 1. Tra xong mới so ngày của `started_at` với ngày 1.
    - Tra qua một hàm của module `planner`, theo lô vì `ItineraryService.viewAll` đọc nhiều chuyến một lần. `itinerary`, `assistant` không đọc thẳng bảng của `planner`.
    - Không có job phù hợp (lịch chép bởi `ItineraryCopier`, dữ liệu mẫu `ItineraryMockSeeder`): giữ cách tính theo giờ đi, giờ về.
  - **(a)** Dùng `selected_at` thay giờ tạo: có sẵn, nhưng sai khi tạo từ hôm trước và tới ngày đi mới chọn.
  - **(b)** Khi ngày 1 trùng ngày `selected_at` theo giờ địa phương, bữa trưa hoặc tối không có dòng quán đã lưu thì không tính: có sẵn, nhưng không suy được bữa sáng, và nhầm khi điểm đến thiếu quán.
  - **(c)** Vẫn tính theo giờ đi, giờ về: đơn giản, nhưng tiền của lịch đã chọn khác tiền của phương án.
- **Q5 — ✅ Tiền ăn của lịch đã lưu đổi khi mở lại.** Bình chấp nhận 29/12/2026, không giữ hai cách tính.
- **A1** — TASK-161 chạy được với khung cũ. TASK-161 làm trước được, không phải chờ phiếu này.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/TripFrame.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanScheduler.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanValidator.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/OptionPace.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/DayAnchors.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/DaySpreader.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/PlanningInput.java` — sửa (`toFrame` nhận cờ)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa (khung gửi AI, truyền cờ, nhịp, loại nơi)
- `src/main/java/com/aitravelplanner/costing/domain/MealSlots.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa (truyền cờ cho `MealSlots`; không tra giờ tạo)
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa (truyền cờ cho `MealSlots`; không tra giờ tạo)
- `src/test/java/com/aitravelplanner/planner/domain/TripFrameTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/OptionPaceTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/PlanSchedulerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/PlanValidatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/costing/domain/MealSlotsTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/DaySpreaderTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa (thêm ca khung gửi AI, cờ tắt)
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
