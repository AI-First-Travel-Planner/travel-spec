# TASK-159: Chọn quán ăn theo giá thật, ngân sách và độ tin cậy của điểm đánh giá
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-141 (blocks) — sửa tiếp thứ tự quán của phiếu đó; đã merge · TASK-080 (blocks) — ba chỗ ăn uống mỗi ngày; đã merge · TASK-157 (blocks) — chọn nơi ở theo ngân sách sau khi đã chọn quán; đã merge
**Parallel**: no — `DiningChoices.java`, `DiningChoicesTest.java`, `PlanPipelineDiningTest.java` với TASK-043, 080, 141; `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144, 157, 158 (kiểm bằng `task-collision.sh`; các phiếu này đã merge). Các phiếu của CR-016 chưa có trên main, khi làm thì xếp lượt

> Viết 28/12/2026. **Bình chốt Q1 đến Q5 ở §11 theo đề xuất ngày 28/12/2026** và cho code trên máy trong lúc chờ. **Chờ Sang duyệt** phần đổi BRULE-ATP-28 qua PR spec này. Sang đổi luật nào thì sửa lại code; chỉ merge code sau khi PR này merge.

## 1. Mục đích & Phạm vi
Sau khi nạp cả bộ địa điểm lên staging (28/12/2026), điểm đến nào cũng có hàng trăm quán có giá. Thứ tự của TASK-141 viết cho lúc ít quán có giá, nên giờ cho kết quả kém.

**Ba chuyến thử lúc 21:00** (EV01-02, 12, 19; 9 phương án, 78 bữa trưa và tối):

| Hiện tượng | Số đo | Nguyên nhân trong code |
|---|---|---|
| Không bữa nào dùng quán có giá do đội nhập | 0/78 | 25 trong 30 quán này chưa có điểm đánh giá. Quán chưa có điểm xếp sau mọi quán có điểm. Trước khi nạp chúng được chọn vì hầu như chỉ chúng có giá |
| Nhiều quán chay | 19% số bữa | Quán chay hay có điểm 4,9 đến 5,0. Code so điểm trần, không biết quán nào là quán chay |
| Phần lớn giá là ước tính | 87% số bữa | Giá ước tính theo loại quán được tính ngang giá thật. 1.217 trong 1.715 quán ăn có giá ước tính |
| Quán ít người đánh giá đứng đầu | 22% số bữa dưới 300 lượt | 5,0 sao với 144 lượt đứng trước 4,8 sao với 8.315 lượt |

**Kết quả tính lại trên máy** với luật đề xuất. Không gọi dịch vụ nào. Bản tính lại theo luật hiện tại cho đúng 168/168 dòng quán trưa, tối mà staging đã trả, nên cách tính đáng tin.

| Trưa và tối | 3 chuyến, hiện nay | 3 chuyến, đề xuất | 20 chuyến, hiện nay | 20 chuyến, đề xuất |
|---|---|---|---|---|
| Giá thật | 13% | **94%** | 15% | **96%** |
| Quán chay | 19% | **1%** | 13% | **0%** |
| Quán có giá do đội nhập | 0% | **12%** | 0% | **18%** |
| Giá trung bình mỗi suất | 130.000 | **82.000** | 138.000 | **72.000** |
| Phương án vượt ngân sách | 1/9 | **0/9** | 36/60 | **26/60** |
| Khoảng cách trung bình tới mốc của bữa | 1,39 km | 1,34 km | 1,30 km | 1,14 km |
| Điểm đánh giá trung bình | 4,92 | 4,66 | 4,93 | 4,64 |

Cột "20 chuyến" dùng lịch của lượt EVAL-01 chạy trước khi nạp, ghép với quán hiện có. Nơi ở trong lượt đó chọn trước TASK-157, nên số vượt ngân sách chỉ để so hai luật với nhau, không phải dự báo.

**In-scope:** thứ tự quán trong bữa trưa, bữa tối và chỗ cà phê khi tạo phương án.

**Out-of-scope:**
- Thêm trường "ăn chay" hay "ăn kiêng" cho chuyến đi. Contract chưa có trường này (Q1).
- Tách loại quán chi tiết hơn (phở, lẩu, nướng) để hai bữa liền nhau khác món (A3).
- Cách tính chi phí, số dòng `diningOptions`, bán kính 3 km, luật "chưa gợi ý ở ngày trước".
- Lịch và phương án đã lưu: không chọn lại.
- Thêm hay sửa dữ liệu quán.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-23 · F-GD1-24 · FL-12 | |
| BRD | FR-ATP-24 · BRULE-ATP-28 · BRULE-ATP-11 · BRULE-ATP-37 | BRULE-ATP-28 đã sửa câu về thứ tự quán (Q5) |
| PRD hệ | FR-BE-28 · FR-BE-30 | AC-BE-28.7 đã đổi thứ tự, đã thêm AC-BE-28.9 (Q5) |
| Phiếu cũ | TASK-141 FR-T141-2 · TASK-080 §6 · TASK-043 | Giữ nguyên văn. Phiếu này thay tiêu chí 5, 7, 9 trong thứ tự của TASK-141 §6 |
| ADR | n/a | Không có quyết định kiến trúc |
| Contract | `itinerary-api.md` v0.17 §3.7 · `place-api.md` v0.6 §3.4 | Không đổi field. Đã sửa câu mô tả ở hai mục này (Q5) |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-64-chi-phi-uoc-tinh.md` | App đọc `diningOptions` và chi phí như hiện nay |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | |

## 3. Yêu cầu chức năng
- **FR-T159-1 — Giá thật trước giá ước tính.** Quán có giá thật đứng trước quán có giá ước tính theo loại, rồi tới quán chưa có giá.
- **FR-T159-2 — Quán vừa mức tiền ăn đứng trước.** Trong nhóm cùng loại giá, quán có giá không vượt mức trần mỗi suất (§6) đứng trước quán đắt hơn.
- **FR-T159-3 — Quán chay đứng sau ở bữa trưa, tối.** Quán chay chỉ được tự chọn khi trong 3 km không còn quán khác chưa gợi ý. Người dùng vẫn tự đổi sang quán chay được.
- **FR-T159-4 — Điểm đánh giá xét theo nhóm.** Quán "đáng tin" (§6) đứng trước quán còn lại. Trong cùng nhóm, quán không phải chuỗi trước, rồi quán gần hơn.
- **FR-T159-5 — Quán do đội nhập giá được coi là đáng tin.** Quán có giá nhập tay vào nhóm đáng tin dù chưa có điểm đánh giá.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App nhận cùng field; các trạng thái tải, rỗng, lỗi, mất mạng không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. `days[].diningOptions` (`itinerary-api.md` §3.7) chỉ khác quán được chọn và thứ tự.

## 5b. Data model & Migration
n/a — đọc giá, nguồn giá, điểm và số lượt đánh giá đã có, không thêm bảng hay cột.

## 6. Quy tắc nghiệp vụ & Biên
**Thứ tự trong một chỗ ăn uống** (chữ đậm là phần mới):
1. Biết chắc đóng cửa ở bữa đó thì xếp cuối.
2. Khớp ít nhất một sở thích của chuyến.
3. Trong 3.000 m.
4. Chưa gợi ý ở ngày trước.
5. **Không phải quán chay** (chỉ xét ở bữa trưa, tối).
6. **Loại giá: giá thật → giá ước tính theo loại → chưa có giá.**
7. **Giá không vượt mức trần mỗi suất.** Quán chưa có giá bỏ qua tiêu chí này.
8. Khớp nhiều sở thích hơn.
9. **Thuộc nhóm đáng tin.**
10. Quán không phải chuỗi.
11. Gần hơn.
12. **Điểm đánh giá** (thiếu xếp sau), rồi `id`.

**Giá ước tính:** `price.source` là "ước tính theo loại địa điểm", cùng nhãn với thời lượng đặt sẵn ở `place-api.md` §3.3, đã ghi thêm cho giá ở §3.4. Mọi giá dùng được có nguồn khác là giá thật, gồm giá nhập tay và giá lấy từ bài đánh giá. App vẫn ghi mọi giá là ước tính như hiện nay.

**Mức trần mỗi suất** = ngân sách × 40% ÷ (số người × số ngày lịch × 3 bữa). Bằng đúng mức trần là vừa. Ví dụ: 5.400.000 đồng, 2 người, 3 ngày thì trần là 120.000 đồng. Số người trống thì tính 1 người, như BRULE-ATP-37. Mức trần chỉ để xếp thứ tự, không loại quán nào.

**Nhóm đáng tin:** quán có giá nhập tay; hoặc quán từ 4,5 sao và có ít nhất 200 lượt đánh giá. Có điểm mà không biết số lượt thì chỉ xét điểm.

**Quán chay** nhận theo tên, giữ nguyên dấu khi so:
- có từ "chay" đứng riêng ("Cơm chay Hà Thành"), không nhận "cháy" hay "chạy";
- hoặc có "vegan", "vegetarian", "plant-based" ("iVegan Supershop").
- Không tính quán có món thường và chỉ ghi thêm món chay sau "&", "and", "/" hoặc dấu phẩy ("Vietnamese Cuisine & Vegetarian Food").

Theo cách này có 148 trong 1.715 quán ăn là quán chay. Tên không ghi rõ thì bỏ sót ("Hveggie", "An Lạc Tâm"), chấp nhận được.

| Trường hợp | Kết quả |
|---|---|
| Trong 3 km chỉ còn quán chay | Vẫn chọn quán chay, không để trống bữa |
| Mọi quán đều vượt mức trần | Vẫn chọn, theo các tiêu chí còn lại |
| Không quán nào có giá | Vẫn chọn; giá là `null`, `status = unknown` |
| Giá 0 đồng | Là đã biết giá, như TASK-141 |
| Ngày không có mốc | Mọi quán có khoảng cách 0, nên so điểm rồi `id` |
| Tạo lại lịch | Chọn lại quán cho phương án mới theo luật này |

AI không tham gia chọn quán. Cùng đầu vào thì cùng kết quả.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-ATP-11: không thêm truy vấn, lần gọi AI hay lần gọi bản đồ. Phép so chạy trong bộ nhớ.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T159-1** — WHEN hai quán ngang nhau ở tiêu chí 1 đến 5, THE SYSTEM SHALL xếp quán có giá thật trước quán có giá ước tính, và quán có giá ước tính trước quán chưa có giá.
- [ ] **AC-T159-2** — WHEN hai quán cùng loại giá, THE SYSTEM SHALL xếp quán không vượt mức trần mỗi suất trước quán vượt.
- [ ] **AC-T159-3** — WHILE trong 3 km còn quán không chay chưa gợi ý, THE SYSTEM SHALL không tự chọn quán chay cho bữa trưa, bữa tối.
- [ ] **AC-T159-4** — IF trong 3 km chỉ còn quán chay chưa gợi ý THEN THE SYSTEM SHALL chọn quán chay, không để trống bữa.
- [ ] **AC-T159-5** — WHEN hai quán ngang nhau ở tiêu chí 1 đến 8, THE SYSTEM SHALL xếp quán đáng tin trước, và trong cùng nhóm không so điểm trước khoảng cách.
- [ ] **AC-T159-6** — WHEN quán có giá nhập tay và chưa có điểm đánh giá, THE SYSTEM SHALL coi quán đó là đáng tin.
- [ ] **AC-T159-7** — WHEN chọn quán theo luật này, THE SYSTEM SHALL không đổi `rank`, `pace` hay hoạt động của phương án.

## 10. Test Cases
Các quán trong TC-01 đến TC-07 đang mở, khớp sở thích, trong 3 km và chưa gợi ý.

| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DiningChoicesTest` | A ước tính 50.000, 5,0 sao, 900 lượt; B giá thật 60.000, 4,0 sao, 50 lượt; C chưa có giá, 5,0 sao | B, A, C |
| TC-02 | Unit | Trần 120.000. A giá thật 120.001, B giá thật 120.000, ngang nhau ở các tiêu chí khác | B, A |
| TC-03 | Unit | 5.400.000 đồng, 2 người, 3 ngày; số người trống | Trần 120.000; trần 240.000 |
| TC-04 | Unit | A "Cơm chay X" giá thật, 5,0 sao; B "Phở Y" giá ước tính, 4,0 sao | B, A |
| TC-05 | Unit | Trong 3 km chỉ có quán chay, ngoài 3 km có quán thường | Chọn quán chay |
| TC-06 | Unit | A 5,0 sao 150 lượt cách 100 m; B 4,5 sao 200 lượt cách 900 m; C 4,9 sao 5.000 lượt cách 1.500 m | B, C, A |
| TC-07 | Unit | A giá nhập tay, chưa có điểm, cách 200 m; B 4,9 sao 5.000 lượt giá thật, cách 800 m | A, B |
| TC-08 | Unit | Tên: "Cơm chay Hà Thành", "iVegan Supershop", "Ăn Chay Hông"; "Cơm cháy Ninh Bình", "Vietnamese Cuisine & Vegetarian Food" | Ba tên đầu là quán chay; hai tên sau không |
| TC-09 | Unit | Chỗ cà phê: "Vegan Cafe" và quán cà phê khác ngang nhau, "Vegan Cafe" gần hơn | "Vegan Cafe" đứng trước |
| TC-10 | Pipeline `PlanPipelineDiningTest` | Ngân sách thấp, quanh mốc có quán giá thật 300.000 gần hơn và 60.000 xa hơn | Chọn quán 60.000; `rank`, `pace`, hoạt động như khi chưa đổi luật |
| TC-11 | Pipeline | Chạy hai lần cùng đầu vào | Kết quả giống hệt |
| EVAL | Tất định, `StayChoicesEvalTest` có sẵn | 6 điểm đến, dữ liệu `data/places` | Đạt, không đổi expected |

Test cũ: đã đọc các ca có điểm đánh giá trong `DiningChoicesTest` (TASK-043, TASK-141 TC-01 đến TC-16), dự kiến giữ nguyên expected. Các ca này không có số lượt, nên theo §6 chỉ xét điểm. Chưa chạy thử. Test cũ nào phải đổi expected thì dừng và hỏi (hard rule #3).

Kiểm sau khi merge: tạo lại EV01-02, 12, 19 rồi so với bảng ở §1.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Quán chay xử lý thế nào khi chuyến đi chưa có trường "ăn chay"?** Bình chốt (a) 28/12/2026, chờ Sang duyệt.
  - (a) Xếp sau quán khác, người ăn chay tự đổi quán. Bữa chay giảm từ 19% còn 1%. Người ăn chay phải đổi từng bữa.
  - (b) Tối đa một bữa chay mỗi ngày. Vẫn áp quán chay cho người không ăn chay.
  - (c) Thêm trường nhu cầu ăn uống vào chuyến đi. Đúng nhất về lâu dài nhưng phải đổi contract và App, nên làm ở phiếu riêng.
- **Q2 — Có dùng mức trần 40% ngân sách cho tiền ăn không?** Có. Bình chốt 28/12/2026, chờ Sang duyệt. Không có trần thì ưu tiên giá thật làm giá trung bình tăng lên 141.000 đồng và 2/9 phương án vượt ngân sách. Thử từ 25% đến 50% đều ra 0/9 vượt; 40% giữ được điểm đánh giá cao. Đây là luật mới, đã ghi vào BRULE-ATP-28.
- **Q3 — Quán đáng tin là quán thế nào?** Từ 4,5 sao và 200 lượt. Bình chốt 28/12/2026, chờ Sang duyệt. Hệ quả: điểm trung bình giảm từ 4,92 xuống 4,66, vì code không còn chạy theo 5,0 sao mà lấy quán gần hơn trong nhóm tốt.
- **Q4 — Có đưa hẳn quán do đội nhập giá lên đầu không?** Không, chỉ coi là đáng tin. Bình chốt 28/12/2026, chờ Sang duyệt. Đưa lên đầu thì khoảng một nửa số bữa (49% ở 3 chuyến, 53% ở 20 chuyến, đo khi chưa có mức trần) dồn vào 30 quán, chuyến nào cũng gặp lại.
- **Q5 — Sửa hồ sơ chung.** Đã sửa trong PR spec của phiếu này, `CASC-E-041`:

  | Chỗ | Nội dung sửa |
  |---|---|
  | BRULE-ATP-28 | Thứ tự quán trong từng bữa theo §6, thêm mức trần và quán chay |
  | AC-BE-28.7 | Đổi thứ tự theo §6 |
  | AC-BE-28.9 (mới) | Mức trần mỗi suất và cách nhận quán chay |
  | `itinerary-api.md` §3.7 `DiningOption` | Câu mô tả thứ tự; không đổi field |
  | `place-api.md` §3.4 `PlacePrice.source` | Ghi thêm nhãn "ước tính theo loại địa điểm"; không đổi kiểu |

- **A1 — "Giá thật" từ bài đánh giá vẫn có thể sai.** 372 trong 402 quán ăn có giá thật lấy giá từ bài đánh giá trên Google Maps. Giá này sát hơn mức đặt theo loại, nhưng không phải thực đơn của quán.
- **A2 — Chỗ cà phê dùng cùng luật**, trừ quán chay. Khi chưa tính mức trần, tỉ lệ giá thật tăng từ 10% lên 100%, số lượt đánh giá ở giữa tăng từ 278 lên 690 (3 chuyến).
- **A3 — Hai bữa liền nhau cùng loại quán** giảm từ 58% còn 48% ở 3 chuyến, dù không có luật riêng. Loại quán hiện chỉ có quán ăn, quán vỉa hè, hải sản, nên luật "khác loại" chưa phân biệt được phở với lẩu. Để sau khi dữ liệu có loại chi tiết hơn.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/DiningChoices.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/MealBudget.java` — tạo mới (hàm thuần: mức trần mỗi suất)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/DiningChoicesTest.java` — sửa (thêm ca)
- `src/test/java/com/aitravelplanner/planner/domain/MealBudgetTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineDiningTest.java` — sửa (thêm ca)

`docs/specs/PRD.md` (AC-BE-28.7, 28.9), BRD, hai contract: đã sửa trong PR spec này.
