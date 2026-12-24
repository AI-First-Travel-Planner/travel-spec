# TASK-080: Mỗi ngày có quán ăn trưa, quán ăn tối và quán cà phê riêng — lập lịch, chi phí
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-080 Ba chỗ ăn uống (1/2): 080 → 081
**Dependencies**: TASK-043 (file: `DiningChoices.java`), TASK-042 (file: `GapFiller.java`) — đã merge · TASK-078, 079 (file: `ItineraryService.java`) — travel-backend#113 merge trước
**Parallel**: no — trùng `ItineraryService.java`, `ItineraryView.java` với TASK-078, 079, 081

> Bình chốt 21/12/2026: ba chỗ ăn uống, mỗi bữa một quán đang chọn và một quán dự phòng, hai quán cà phê mỗi ngày; bốn mục §6 (tiền ăn, giờ ăn tối, lịch cũ, ngày thiếu giờ) theo đề xuất. Chạm BRULE-ATP-28, BRULE-ATP-46 (BRD) và PRD-GD1: Sang xác nhận khi duyệt PR (§11).

## 1. Mục đích & Phạm vi
Hiện mỗi ngày có một danh sách tối đa 3 gợi ý ăn uống, không gắn bữa nào. Người dùng không biết trưa ăn đâu, tối ăn đâu; quán chỉ mở một buổi vẫn được coi là hợp cả ngày; tiền ăn lấy giá một quán nhân 3 bữa.

**In-scope:** chọn quán theo bữa khi tạo phương án; chừa giờ ăn tối khi chèn địa điểm; tiền ăn theo từng bữa; đọc lịch, phương án đã lưu từ trước.

**Out-of-scope:** sửa tay và La Cà (TASK-081); quán ăn sáng; giờ ăn cụ thể trong lịch; đường đi tới quán; đặt bàn; bổ sung giá, thêm quán (việc dữ liệu, §11).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-23, F-GD1-24 · FL-12, FL-13 | |
| BRD | FR-ATP-24 · BRULE-ATP-28, 46 | sửa trong PR này, Sang duyệt khi merge |
| PRD hệ | FR-BE-28 · FR-BE-30 | AC-BE-28.1, 28.4, 30.2 sửa trong PR spec này |
| Contract | `itinerary-api.md` v0.13 §3.7, §3.8 | CASC-E-034 |
| Rule | 07 | code chọn quán, AI không chọn (OQ-BE-10) |
| Design (consumer) | màn So sánh phương án, Lịch trình | |

## 3. Yêu cầu chức năng
- **FR-T080-1 — Ba chỗ.** Mỗi ngày trả quán theo `lunch`, `dinner`, `cafe`. Trưa: 1 đang chọn, 1 dự phòng. Tối: 1 đang chọn, 1 dự phòng. Cà phê: 2 đang chọn, 1 dự phòng.
- **FR-T080-2 — Chọn quán.** Theo §6; hàm thuần, không gọi AI hay dịch vụ ngoài.
- **FR-T080-3 — Giờ ăn tối.** Khi code chèn thêm địa điểm, giữ ít nhất 60 phút trống liền nhau trong 17:00–21:00, cùng cách đang làm với bữa trưa (TASK-042).
- **FR-T080-4 — Tiền ăn.** Cộng theo từng bữa, §6.
- **FR-T080-5 — Dữ liệu cũ.** Phương án, lịch lưu trước phiếu này đọc được đủ ba chỗ, không phải tạo lại.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App hiện quán đang chọn; dự phòng hiện khi bấm đổi quán.

## 5. Giao diện tích hợp & Dữ liệu
Contract §3.7: `DiningOption` thêm `meal`, `isSelected`. Một ngày tối đa 7 dòng.

## 5b. Data model & Migration
Không migration. `diningOptions` đang lưu JSON; bản ghi mới có thêm hai field, bản ghi cũ suy ra lúc đọc.

## 6. Quy tắc nghiệp vụ & Biên
**Chọn quán**
- Quán cà phê nhận biết theo tên như TASK-043 §6.
- Bữa nào biết chắc quán không mở đủ 60 phút trong khung giờ của bữa (trưa 11:00–14:00, tối 17:00–21:00) thì quán xếp cuối cho bữa đó. Quán cà phê chỉ xếp cuối khi biết chắc nghỉ cả ngày. Chưa biết giờ thì không coi là đóng.
- Trong từng chỗ: chưa gợi ý ở ngày trước → khớp sở thích → đánh giá → không phải chuỗi → gần → `place.id`, như TASK-043.
- "Gần": trưa đo tới hoạt động ngay trước và ngay sau khoảng nghỉ trưa; tối đo tới hoạt động cuối ngày; cà phê đo tới hoạt động gần nhất trong ngày.
- Chọn theo thứ tự: trưa đang chọn → tối đang chọn → dự phòng trưa, tối. Một quán không lặp trong cùng ngày khi còn quán khác. Thiếu quán thì để thiếu, không lặp cho đủ.

**Ngày thiếu giờ:** khung giờ của ngày (giờ đi ngày đầu, giờ về ngày cuối) còn dưới 60 phút trong khung của bữa ⇒ không có chỗ đó và không tính tiền bữa đó.

**Tiền ăn một ngày** = số người × (giá quán trưa + giá quán tối + bữa sáng).
- Bữa sáng = giá thấp hơn trong hai quán đang chọn; chỉ biết một giá thì dùng giá đó. Ngày đầu đi sau 09:00 hoặc ngày cuối về trước 08:00 thì không tính bữa sáng (giả định A1).
- Bữa thiếu giá ⇒ chỉ cộng bữa có giá, nhóm `partial`. Không bữa nào có giá ⇒ `unknown`. Không bao giờ dùng 0 hay giá quán cà phê.

**Một công thức cho mọi nơi:** tạo phương án, đọc lịch trình, xem trước đề xuất La Cà và kết quả sau Áp dụng đều tính tiền ăn bằng đúng công thức trên (`itinerary-api.md` §3.8), qua cùng một hàm `PlanCostInputs`. Không còn cách tính "giá một quán × 3 bữa".

**Dữ liệu cũ** (dòng không có `meal`, ⏳ quyết-định-tạm Q1, đề xuất (a), chờ Bình chốt):
- Suy ra lúc đọc ở **cả hai đường**: lịch đã chọn (`GET …/itinerary`) và danh sách phương án (`GET …/plan-jobs/{jobId}/options`, `PlanOptionService`). Quán ăn thứ nhất (không phải cà phê) thành trưa, thứ hai thành tối, cà phê giữ nguyên; dòng đầu mỗi bữa là `isSelected = true`, cà phê tối đa 2 dòng đang chọn.
- (a) Từ lúc deploy, lịch cũ tính tiền ăn theo công thức mới; tổng tiền của lịch cũ đổi một lần, ghi vào `DEPLOYS.md`. Không có chế độ tính cũ, nên Hoàn tác chỉ cần gửi lại quán (TASK-081 §6).
- (b) Giữ cách tính cũ tới khi quán của ngày được đổi: phải lưu cờ cách tính theo ngày và Hoàn tác phải gửi kèm cờ.
- `costEstimate` trong bản chụp phương án cũ là số đã tính lúc tạo, giữ nguyên khi liệt kê; chọn phương án đó thì lịch trình tính lại theo công thức mới. App chưa phát hành, phương án cũ chỉ có ở staging.

## 7. Xử lý lỗi
Không mã lỗi mới. Điểm đến không có quán ⇒ `diningOptions: []`.

## 8. NFR liên quan
NFR-ATP-11: không thêm truy vấn, lần gọi AI hay lần gọi bản đồ.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tạo phương án và điểm đến đủ quán THE SYSTEM SHALL trả mỗi ngày đủ giờ 2 quán trưa, 2 quán tối, 3 quán cà phê, với đúng 1, 1, 2 quán `isSelected = true`.
- [ ] WHEN điểm đến có từ 2 quán ăn mở đúng bữa THE SYSTEM SHALL chọn quán trưa và quán tối khác nhau trong ngày.
- [ ] IF biết chắc quán đóng trong khung giờ của bữa THEN THE SYSTEM SHALL chỉ dùng quán đó cho bữa đó khi không còn quán khác.
- [ ] WHEN tính tiền ăn THE SYSTEM SHALL dùng giá của đúng quán từng bữa và không cộng quán cà phê.
- [ ] IF một bữa thiếu giá THEN THE SYSTEM SHALL cộng bữa còn lại và trả nhóm ăn uống `partial`.
- [ ] IF ngày cuối về lúc 15:00 THEN THE SYSTEM SHALL không trả quán tối và không tính bữa tối của ngày đó.
- [ ] WHEN code chèn địa điểm vào ngày đang có đủ giờ ăn tối THE SYSTEM SHALL giữ lại ít nhất 60 phút trống trong 17:00–21:00.
- [ ] WHEN đọc lịch lưu trước phiếu này THE SYSTEM SHALL trả quán có `meal`, `isSelected` và tính tiền ăn theo công thức mới.
- [ ] WHEN liệt kê phương án tạo trước phiếu này THE SYSTEM SHALL trả quán có `meal`, `isSelected` như lịch đã chọn.
- [ ] WHEN cùng một ngày có cùng quán trưa, tối THE SYSTEM SHALL cho cùng tiền ăn ở phương án, lịch trình, xem trước của La Cà và sau Áp dụng.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DiningChoicesTest` | Đủ quán; A chỉ mở trưa, B chỉ mở tối | A ở trưa, B ở tối; 2/2/3 dòng, đúng số đang chọn |
| TC-02 | Unit | Chỉ có 1 quán ăn; không có cà phê; quán chưa biết giờ | Không lặp cho đủ; quán chưa biết giờ vẫn được chọn |
| TC-03 | Unit | Quán gần nơi trước giờ trưa và quán gần nơi cuối ngày | Mỗi bữa lấy đúng quán gần của bữa |
| TC-04 | Unit | Đi lúc 15:00; về lúc 15:00; về lúc 07:00 | Bỏ đúng chỗ |
| TC-05 | Unit `CostCalculatorTest` | 2 người, trưa 100.000, tối 200.000 | 2 × (100.000 + 200.000 + 100.000) = 800.000 |
| TC-06 | Unit | Tối thiếu giá, trưa 100.000, 2 người; cả hai thiếu | 2 × (100.000 + 100.000) = 400.000, `partial`; `unknown` |
| TC-07 | Unit `GapFillerTest` | Chèn làm mất giờ ăn tối | Không chèn |
| TC-08 | Integration `ItineraryQueryIT` | Bản ghi cũ 2 quán ăn (100.000, 200.000), 1 cà phê, 2 người | `lunch`, `dinner`, `cafe`, đúng `isSelected`; tiền ăn ngày đó 800.000 |
| TC-10 | Integration `ListPlanOptionsIT` | Bản chụp phương án cũ 2 quán ăn, 1 cà phê | `lunch`, `dinner`, `cafe`, đúng `isSelected`; `costEstimate` như đã lưu |
| TC-11 | Unit `PlanCostInputsTest` | Cùng một ngày dựng từ phương án và từ lịch đã lưu | Cùng đầu vào tiền ăn |
| TC-09 | Eval tất định (EVAL-02..04) | Bộ chuyến mẫu | Không quán nào đóng cửa đúng bữa khi còn quán khác |

Test đang có mà expected đổi theo cách tính mới: liệt kê trong PR, chờ Bình chốt trước khi sửa (hard rule #3).

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
1. **Sang chốt khi duyệt PR này:** BRULE-ATP-28, 46 (BRD), AC-F23.1, F23.4, F24.7 (PRD-GD1), AC-BE-28.1, 28.4, 30.2 (PRD hệ) được sửa ngay trong PR này thành: "mỗi ngày có quán ăn trưa, quán ăn tối và quán cà phê; tiền ăn tính theo quán đang chọn của từng bữa, bữa sáng ước tính theo giá thấp hơn". Merge PR = Sang duyệt quy tắc mới.
2. **A1 — mốc bữa sáng** (đi sau 09:00, về trước 08:00) là giả định, chưa đo.
3. **Dữ liệu** (đếm trên CSDL máy 21/12/2026): mỗi điểm đến có 11–15 quán ăn và 5–7 quán cà phê; 78/82 quán ăn biết giờ mở cửa; chỉ 15/82 có giá. Vì vậy tiền ăn thường `partial` hoặc `unknown`, và cà phê lặp lại từ ngày thứ 3–4 ở cùng một nơi. Bổ sung giá và quán là việc dữ liệu, làm song song, không chặn phiếu này.
4. Cà phê không nằm trong tiền ăn (TASK-043 Q6). App ghi "chưa gồm cà phê" cạnh tiền ăn.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DiningChoices.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/main/java/com/aitravelplanner/costing/domain/CostCalculator.java` — sửa
- `src/main/java/com/aitravelplanner/costing/application/PlanCostInputs.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryView.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa (suy ra `meal`, `isSelected` cho bản chụp cũ)
- `src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiningTest.java` — sửa
- `src/test/java/com/aitravelplanner/costing/domain/CostCalculatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — sửa
- `src/test/java/com/aitravelplanner/costing/application/PlanCostInputsTest.java` — sửa
- PRD hệ AC-BE-28.1, 28.4, 30.2: đã sửa trong PR spec này
