# TASK-160: Tối đa một phương án vượt ngân sách
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-159 (blocks) — thứ tự quán và mức trần mỗi suất; code ở PR travel-backend 157, chưa merge · TASK-157 (blocks) — chọn nơi ở theo ngân sách; đã merge · TASK-144 (blocks) — dùng lại cách thay địa điểm tại chỗ; đã merge · TASK-140 (blocks) — ba nhịp đi; đã merge
**Parallel**: no — `DiningChoices.java`, `DiningChoicesTest.java` với TASK-043, 080, 141, 159; `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157, 158, 159 (kiểm bằng `task-collision.sh`). Chỉ TASK-159 chưa merge. Các phiếu của CR-016 chưa có trên main, khi làm thì xếp lượt

> Viết 29/12/2026. **Bình chốt hướng 29/12/2026**: chỉ "Khám phá nhiều" được vượt, tối đa 20%; hai phương án còn lại phải trong ngân sách. Bình chốt Q1 (a) cùng ngày. **Sang đồng ý năm luật (Q1 → Q5), Bình báo lại 29/12/2026.** PR travel-spec 202 merge cùng ngày.

## 1. Mục đích & Phạm vi
Người dùng nhập ngân sách nhưng hiện cả ba phương án đều có thể vượt. Chuyến Vũng Tàu ngày 28/12/2026 (2 người, 2 ngày, 3 triệu) có ba phương án 4,29 · 3,43 · 3,41 triệu. CR-015 chỉ ghi số tiền vượt lên từng phương án, không tìm cách giảm.

TASK-157 và TASK-159 đã giảm phần lớn. Phiếu này lo phần còn lại: khi vẫn vượt thì đổi quán, rồi đổi điểm có vé đắt.

**Tính thử trên lịch đã lưu.** 20 chuyến EVAL-01, 60 phương án, dữ liệu địa điểm ngày 28/12/2026. Không gọi dịch vụ nào.

| Ngân sách so với chuyến gốc | Vượt, code đang chạy | Vượt, có TASK-159 | Vượt, có thêm phiếu này | Chuyến có từ 2 phương án vượt | Điểm phải thay |
|---|---|---|---|---|---|
| Đúng ngân sách gốc | 11 | 2 | **0** | 0 | 0 |
| 75% | 24 | 5 | **2** | 0 | 2 |
| 50% | 50 | 21 | **7** | 0 | 13 |
| 35% | 58 | 45 | **17** | 4 | 61 |

- Ở mức 50%, 5 trong 7 phương án vượt là "Khám phá nhiều" trong hạn 20%. 2 phương án còn lại đã giảm hết cách mà vẫn quá hạn.
- Ở mức 35%, 8 phương án vẫn quá hạn. Đây là ngân sách thật sự quá thấp cho chuyến đi.
- Số hoạt động khớp sở thích không giảm: 286 trong 558 lúc đầu; 286, 287, 291, 303 ở bốn mức.
- Cặp phương án dùng chung quá nửa địa điểm không tăng: 2 trong 60 trước và sau.
- Ba chuyến tạo lúc 21:00: 1 trong 9 phương án vượt với code đang chạy, 0 với TASK-159.
- "Khám phá nhiều" của chuyến Vũng Tàu, dựng lại từ ảnh: 4.292.552 đồng với code đang chạy; với TASK-159 còn 84% ngân sách.

Đây là phép tính lại bằng script, không phải pipeline thật. Thời gian đi giữa hai nơi là ước lượng theo đường chim bay. Lịch của 20 chuyến tạo trước khi nạp cả bộ địa điểm.

**In-scope:** giảm chi phí của phương án vượt khi tạo lịch và tạo lại lịch.

**Out-of-scope:**
- Lịch đã chọn: người dùng sửa tay thì chỉ tính lại chi phí như hiện nay.
- Phương án đã tạo trước đó: không đổi.
- Bỏ bớt hoạt động, giảm số ngày, đổi nhịp đi hay thứ tự phương án.
- Thêm nguồn giá cho vé, di chuyển, gửi xe.
- Màn hình App: App lập phiếu riêng khi nhận `CASC-E-042`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-15 · F-GD1-24 · FL-07 · FL-13 | |
| BRD | BRULE-ATP-52 (mới) · BRULE-ATP-11 (sửa) · BRULE-ATP-17 · BRULE-ATP-28 · BRULE-ATP-37 | BRULE-ATP-17 giữ nguyên: ngân sách không đổi thứ tự |
| PRD chung | AC-F15.12 (mới) | |
| PRD hệ | FR-BE-31 · FR-BE-27 · FR-BE-28 · FR-BE-23 | Thêm AC-BE-31.7, 31.8 |
| CR | CR-015 §5.6 | Phiếu này thay ý "ngân sách chỉ là thông tin trên từng phương án". Thứ tự và tên nhịp giữ nguyên |
| Phiếu cũ | TASK-157 §6 · TASK-159 §6 · TASK-144 §6.2 | Giữ nguyên văn. Phiếu này chỉ thêm bước khi vẫn vượt |
| ADR | n/a | Không có quyết định kiến trúc |
| Contract | `itinerary-api.md` v0.18 §3.8 | Không thêm field; chỉ ghi rõ ý nghĩa |
| Design (consumer) | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` | Nhãn cho phương án vượt |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | |

## 3. Yêu cầu chức năng
- **FR-T160-1 — Hạn chi của từng nhịp.** "Vừa phải" và "Thong thả" không vượt ngân sách. "Khám phá nhiều" không vượt quá 120% ngân sách.
- **FR-T160-2 — Giảm theo thứ tự cố định.** Phương án quá hạn chi thì hạ phòng, rồi đổi quán, rồi thay điểm có vé. Dừng ngay khi vừa hạn chi (§6.2).
- **FR-T160-3 — Thay điểm có vé đắt, không bỏ điểm.** Số nơi, nhịp đi, giờ của hoạt động khác giữ nguyên (§6.3).
- **FR-T160-4 — Không giảm được nữa thì vẫn trả lịch.** Phương án giữ mức thấp nhất tìm được, ghi rõ số tiền vượt. Không báo lỗi, không ẩn phương án.
- **FR-T160-5 — Thiếu giá không phải là 0.** Không thay một điểm có giá bằng điểm chưa có giá để làm tổng nhỏ đi.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App nhận cùng field. Các trạng thái tải, rỗng, lỗi, mất mạng không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. App dựng hai thông báo từ field đã có:

| Tình huống | Cách nhận biết | App nên ghi |
|---|---|---|
| "Khám phá nhiều" vượt, phương án khác không vượt | `pace = packed` và `isOverBudget = true` | "Tùy chọn, vượt {overBudgetVnd}" |
| Mọi phương án đều vượt | `isOverBudget = true` ở mọi phương án | "Ngân sách thấp hơn mức hệ thống tìm được. Thấp nhất khoảng {totalVnd nhỏ nhất}" |
| Khoản nào làm vượt | `categories[]` đã có số tiền từng nhóm | Nhóm lớn nhất |

## 5b. Data model & Migration
n/a — đọc giá, giờ mở cửa, thời lượng đã có. Không thêm bảng hay cột.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Hạn chi
| Nhịp | Hạn chi |
|---|---|
| Khám phá nhiều (`packed`) | ngân sách × 120%, làm tròn xuống |
| Vừa phải (`balanced`), Thong thả (`relaxed`) | ngân sách |

Tổng để so là `totalVnd`, gồm 10% dự phòng. Bằng đúng hạn chi là vừa. Không có "Khám phá nhiều" thì không phương án nào được vượt (Q3).

### 6.2 Thứ tự giảm
Xét từng phương án theo thứ tự nhịp đi, sau bước thay địa điểm trùng của TASK-144.

1. **Phòng.** Theo TASK-157: nơi vừa ngân sách, không có thì nơi rẻ nhất. Phòng luôn so với ngân sách, không so với mức 120%.
2. **Quán vừa mức trần trước giá thật.** Chọn lại quán trưa, tối: tiêu chí "không vượt mức trần mỗi suất" đứng trước tiêu chí "giá thật". Trường hợp này gặp ở EV01-08: quán có giá thật được chọn dù đắt hơn mức trần, còn quán vừa mức trần chỉ có giá ước tính.
3. **Quán rẻ nhất.** Vẫn quá hạn thì chọn quán có giá thấp nhất. Các tiêu chí đóng cửa, sở thích, 3 km, chưa gợi ý, quán chay của TASK-159 vẫn đứng trước giá. Quán chưa có giá xếp cuối.
4. **Điểm có vé**, theo §6.3, từng điểm một.

Sau mỗi bước, chọn lại phòng theo bước 1 rồi tính lại tổng. Bước 2, 3 chỉ được giữ khi tổng giảm.

### 6.3 Thay điểm có vé
- **Điểm bị thay:** vé đắt nhất trước; bằng nhau thì điểm diễn ra sớm hơn. Không thay hoạt động người dùng đã giữ lại hoặc ghim.
- **Điểm thay vào:** lấy từ điểm dự phòng của ngày, rồi danh mục của điểm đến, theo thứ tự của TASK-144. Phải thoả tất cả:
  - có giá đã biết và không quá một nửa giá vé cũ (0 đồng là miễn phí đã biết);
  - khớp sở thích nếu điểm cũ khớp;
  - chưa có trong phương án, và không làm hai phương án dùng chung quá nửa địa điểm;
  - mở cửa trọn khung giờ, có thời lượng, không làm ngày dài thêm quá 1 km, không thêm khoảng trống từ 2 giờ 15 phút, không làm ngày hết sớm hơn quá 30 phút.
- Không có điểm phù hợp thì thử điểm có vé đắt kế tiếp.
- Phương án sau khi thay phải qua bộ kiểm hợp lệ. Không qua thì giữ bản trước khi thay.

### 6.4 Biên
| Trường hợp | Kết quả |
|---|---|
| Phương án trong hạn chi ngay từ đầu | Không đổi gì |
| "Khám phá nhiều" vượt 10% | Giữ nguyên quán và điểm; phòng đã là nơi rẻ nhất theo TASK-157 |
| Hết cách vẫn quá hạn | Trả phương án ở mức thấp nhất tìm được, `isOverBudget = true` |
| Phương án có khoản chưa có giá | Chỉ xét phần đã biết; `isIncomplete` và `notIncluded` như cũ (BRULE-ATP-37) |
| Số người trống | Tính 1 người |
| Nguồn tuyến lỗi hoặc hết hạn mức | Không thay điểm nữa; phòng và quán vẫn đổi được |
| Tạo lại lịch có hoạt động giữ lại đắt tiền | Giữ hoạt động đó, giảm phần còn lại |
| Chuyến một ngày | Không có tiền phòng, bỏ qua bước 1 |

AI không tham gia. Cùng đầu vào thì cùng kết quả.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-ATP-11: không thêm lần gọi AI. Chọn quán, phòng và tính tổng chạy trong bộ nhớ.
- Mỗi điểm được thay cần tối đa 2 chặng mới, và có thể thử vài điểm. Đo bằng code thật 29/12/2026, 20 chuyến EVAL-01, giờ đi đường ước lượng: thêm 0 lượt hỏi tuyến ở ngân sách gốc, 58 ở mức 75%, 117 ở mức 50%, 307 ở mức 35% (không có phiếu này: 388 lượt). Lượt hỏi đi qua lưu đệm và hạn mức ngày hiện có.
- Nhật ký ghi thêm số điểm thay vì ngân sách và bước đã dùng, không ghi thông tin cá nhân.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T160-1** — WHEN phương án "Vừa phải" hoặc "Thong thả" vượt ngân sách và còn cách giảm ở §6.2, THE SYSTEM SHALL giảm cho tới khi tổng không vượt ngân sách.
- [ ] **AC-T160-2** — WHEN "Khám phá nhiều" có tổng từ trên 100% tới 120% ngân sách, THE SYSTEM SHALL giữ nguyên quán và địa điểm, và trả `isOverBudget = true`.
- [ ] **AC-T160-3** — WHEN "Khám phá nhiều" vượt quá 120% ngân sách, THE SYSTEM SHALL giảm theo §6.2 cho tới khi không quá 120%.
- [ ] **AC-T160-4** — WHEN đổi quán đã đủ đưa phương án về hạn chi, THE SYSTEM SHALL không thay điểm tham quan nào.
- [ ] **AC-T160-5** — WHEN thay điểm có vé, THE SYSTEM SHALL giữ nguyên số nơi, `pace`, `rank` và giờ của các hoạt động khác.
- [ ] **AC-T160-6** — IF điểm ứng viên chưa có giá THEN THE SYSTEM SHALL không dùng điểm đó để giảm chi phí.
- [ ] **AC-T160-7** — WHILE hoạt động được người dùng giữ lại, THE SYSTEM SHALL không thay hoạt động đó vì ngân sách.
- [ ] **AC-T160-8** — IF đã hết cách giảm mà phương án vẫn quá hạn chi THEN THE SYSTEM SHALL vẫn trả phương án với `isOverBudget = true` và `overBudgetVnd` đúng.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `BudgetLimitTest` | Ngân sách 3.000.000 | `packed` 3.600.000; `balanced`, `relaxed` 3.000.000 |
| TC-02 | Unit | Tổng bằng đúng hạn chi; hơn 1 đồng | Vừa; quá hạn |
| TC-03 | Unit `DiningChoicesTest` | Trần 60.000. A giá thật 300.000; B ước tính 50.000. Mức 1 và mức 2 | Mức 1: A trước. Mức 2: B trước |
| TC-04 | Unit | Mức 3: giá 80.000, 40.000 và chưa có giá | 40.000, 80.000, chưa có giá |
| TC-05 | Unit `TicketReducerTest` | Hai vé 500.000 và 90.000, đều có điểm thay | Thay vé 500.000 trước; đủ hạn thì dừng |
| TC-06 | Unit | Ứng viên: chưa có giá; vé 300.000 thay cho vé 500.000; không khớp sở thích; đóng cửa | Không ứng viên nào được dùng |
| TC-07 | Unit | Điểm đắt nhất là hoạt động giữ lại | Không thay điểm đó; thử điểm kế tiếp |
| TC-08 | Unit | Điểm thay làm hai phương án dùng chung quá nửa | Bỏ qua ứng viên đó |
| TC-09 | Pipeline `PlanPipelineBudgetTest` | `balanced` vượt, đổi quán là đủ | Trong ngân sách; hoạt động không đổi |
| TC-10 | Pipeline | `balanced` vượt vì vé | Trong ngân sách; số nơi, `pace`, `rank` không đổi |
| TC-11 | Pipeline | `packed` ở 110% | Không đổi quán, điểm; `isOverBudget = true` |
| TC-12 | Pipeline | `packed` ở 150% | Không quá 120% |
| TC-13 | Pipeline | Ngân sách 1 đồng | Vẫn đủ phương án, `overBudgetVnd` đúng, không lỗi |
| TC-14 | Pipeline | Nguồn tuyến hết hạn mức | Không thay điểm; quán, phòng vẫn đổi |
| TC-15 | Pipeline | Chạy hai lần cùng đầu vào | Kết quả giống hệt |

Test cũ nào phải đổi expected thì dừng và hỏi (hard rule #3). Kiểm trước `PlanPipelineLodgingTest`, `PlanPipelineDiningTest` vì có ca vượt ngân sách.

Kiểm sau khi merge: tạo lại EV01-08 và chuyến Vũng Tàu 3 triệu, rồi so với §1.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — "Bám sát ngân sách" có nghĩa là tiêu gần hết không?** Không, chỉ cần không vượt: Bình chốt (a) 29/12/2026. Sang đồng ý, Bình báo lại 29/12/2026. Với TASK-159, một nửa số phương án dùng dưới 61% ngân sách.
  - (a) Chỉ cần không vượt. Phòng vẫn chọn theo sở thích và điểm đánh giá trong số nơi vừa tiền, như TASK-157. **Chọn (a):** giá cao không chắc là tốt hơn, và người dùng thường muốn còn dư.
  - (b) Còn dư thì ưu tiên phòng đắt hơn, tới khoảng 90% ngân sách. Tổng sát số đã nhập, nhưng người dùng tốn thêm tiền mà không yêu cầu.
- **Q2 — Đổi quán trước hay đổi điểm có vé trước?** Đề xuất đổi quán trước. Lịch là phần người dùng quan tâm nhất, và ở ngân sách gốc chỉ đổi quán là đủ. Sang đồng ý, Bình báo lại 29/12/2026.
- **Q3 — Chuyến không dựng được "Khám phá nhiều" thì phương án khác có được vượt không?** Đề xuất không. Sang đồng ý, Bình báo lại 29/12/2026.
- **Q4 — Vượt tối đa 20% và chỉ "Khám phá nhiều" được vượt.** Bình chốt 29/12/2026. Sang đồng ý, Bình báo lại 29/12/2026.
- **Q5 — Hết cách giảm thì vẫn trả lịch hay báo lỗi?** Đề xuất vẫn trả, ghi mức thấp nhất tìm được. Sang đồng ý, Bình báo lại 29/12/2026.
- **A1 — Giá phòng rẻ nhất có thể thấp hơn thực tế.** Nơi rẻ nhất ở Đà Lạt là 126.324 đồng, ở Vũng Tàu là 143.552 đồng mỗi đêm, đều lấy tự động từ Google Maps. Giá phòng sai thì phương án "trong ngân sách" cũng sai. Nên rà các nơi dưới 200.000 đồng ở một việc dữ liệu riêng.
- **A2 — "Trong ngân sách" chỉ tính khoản đã có giá.** Tiền di chuyển nội thành hiện luôn thiếu. App ghi "Phần đã tính nằm trong ngân sách" theo CR-015 §5.6.
- **A3 — "Mức thấp nhất" là mức hệ thống tìm được**, không phải mức thấp nhất tuyệt đối: hệ thống không bỏ bớt điểm và không đi xa hơn để tìm chỗ rẻ.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/BudgetLimit.java` — tạo mới (hàm thuần: hạn chi theo nhịp)
- `src/main/java/com/aitravelplanner/planner/domain/TicketReducer.java` — tạo mới (hàm thuần: chọn và thay điểm có vé)
- `src/main/java/com/aitravelplanner/planner/domain/DiningChoices.java` — sửa (thêm hai mức xếp giá)
- `src/main/java/com/aitravelplanner/planner/domain/DuplicateSwapper.java` — sửa (mở vài hàm cho `TicketReducer` dùng lại, không đổi cách chạy)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/BudgetLimitTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/TicketReducerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java` — sửa (thêm ca)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineBudgetTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiningTest.java` — sửa (`task159_tc10_tc11`: chuyến vượt ngân sách nay đổi điểm vé đắt; Bình cho sửa 29/12/2026)

BRD, PRD giai đoạn 1, PRD backend, contract lịch trình: đã sửa trong nhánh spec này.
