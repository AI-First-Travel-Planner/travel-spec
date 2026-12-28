# TASK-157: Xét ngân sách khi chọn khách sạn
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-141 (blocks) — sửa tiếp thứ tự nơi ở của phiếu đó; đã merge · TASK-140 (blocks) — chi phí tính cho từng phương án theo nhịp; đã merge
**Parallel**: no — `PlanPipeline.java` với TASK-023, 024, 036, 037, 039 → 043, 080, 104, 105, 138, 139, 140, 144; `StayChoices.java` với TASK-043, 141; `docs/specs/PRD.md` với TASK-138 → 141 (kiểm bằng `task-collision.sh`; các phiếu này đã merge). Các phiếu của CR-016 chưa có trên main, khi làm thì xếp lượt

> Viết 28/12/2026. Ghi nhận: Bình đồng ý viết phiếu ngày 28/12/2026. Q1, Q3, Q4 ở §11: **Sang duyệt theo đề xuất, Bình báo lại 28/12/2026.** Q2 Bình đã chọn. Chỉ merge code sau khi chạy xong nhóm 2 của EVAL-01 (EV01-15 → 20), để hai nhóm đo trên cùng một bản.

## 1. Mục đích & Phạm vi
Từ TASK-141, code chọn nơi ở có giá trước nhưng không so giá với ngân sách. Phiếu này để code chọn nơi ở vừa ngân sách trước.

**Phiếu này một mình chưa giảm được số phương án vượt ngân sách hiện nay.** Staging có quá ít nơi ở có giá, nên code đã chọn đúng nơi rẻ nhất rồi. Cần thêm giá nơi ở rẻ (Q2) thì luật mới có tác dụng.

**Bằng chứng** (EVAL-01 ngày 28/12/2026, 14 chuyến EV01-01 → 14, 42 phương án; tính lại trên máy từ kết quả đã lưu, không gọi dịch vụ nào):

| | Dữ liệu staging (`data/places`) | Dữ liệu thử ở máy, có thêm giá quét |
|---|---|---|
| Nơi ở có giá | 13 nơi ở 6 điểm đến | 816 nơi, trong đó 103 giá là ước tính |
| Phương án vượt ngân sách, cách chọn hiện tại | 14/42 | 5/42 |
| Vừa ngân sách trước, không nơi nào vừa thì lấy nơi rẻ nhất | **14/42** | **2/42** |
| Không nơi nào vừa thì lấy nơi chưa có giá | 1/42 vượt, 14/42 thiếu giá nơi ở | 1/42 vượt, 2/42 thiếu giá nơi ở |

Số nơi ở có giá trong `data/places`: Hà Nội 3/9, Đà Nẵng 4/43, Hội An 1/9, Đà Lạt 2/9, TP.HCM 1/9, Vũng Tàu 2/26. Dữ liệu thử ở máy chỉ dùng để mô phỏng, không nằm trong `data/places`.

14 phương án vượt nằm ở 5 chuyến. Cả 14 đều không có nơi ở có giá nào vừa:

| Chuyến | Phòng × đêm | Giá rẻ nhất hiện có | Giá cần có để vừa, theo từng nhịp (dày → thưa) |
|---|---|---|---|
| EV01-08 Đà Lạt | 1 | 1.728.000 | đã vượt trước khi tính phòng · 448.000 · 828.000 |
| EV01-09 Đà Lạt | 6 | 1.728.000 | 872.000 · 1.211.000 · 1.215.000 |
| EV01-10 Đà Lạt | 2 | 1.728.000 | 563.000 · 731.000 · 840.000 |
| EV01-12 TP.HCM | 9 | 3.827.160 | 1.274.000 · 1.251.000 · 1.468.000 |
| EV01-13 Vũng Tàu | 2 | 700.000 | 450.000 · trong ngân sách · không còn tiền phòng |

Số phòng tính đúng luật (BRULE-ATP-46): EV01-12 có 5 người nên 3 phòng, 3 đêm.

**In-scope:** thứ tự `lodgingOptions` khi tạo phương án, tính riêng cho từng phương án.

**Out-of-scope:**
- Thêm giá nơi ở vào dữ liệu (Q2, làm ở phiếu dữ liệu).
- Quán ăn, điểm tham quan, cách tính chi phí, cách báo vượt ngân sách, thứ tự ba phương án (BRULE-ATP-17).
- Lịch và phương án đã lưu: không chọn lại.
- Khoảng cách từ nơi ở tới nơi tham quan (CQ-IT-05 chưa chốt mốc đo).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-22 · F-GD1-24 · FL-10 | |
| BRD | FR-ATP-22 · BRULE-ATP-28 · BRULE-ATP-37 · BRULE-ATP-46 | BRULE-ATP-28 đã sửa câu chữ theo Q4 |
| PRD hệ | FR-BE-27 · FR-BE-30 | Thêm AC-BE-27.6 trong PR spec này |
| Phiếu cũ | TASK-028 FR-T028-6 · TASK-141 FR-T141-1 | Giữ nguyên văn. FR-T028-6 dùng cùng nơi ở cho mọi phương án của một lần tạo; phiếu này thay phần đó, vẫn tất định |
| ADR | n/a | Không có quyết định kiến trúc |
| Contract | `itinerary-api.md` v0.16 §3.7, §3.8 | Không đổi field. Câu mô tả thứ tự đã sửa theo Q4 (CASC-E-040) |
| Design (consumer) | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` · `rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-64-chi-phi-uoc-tinh.md` | App đọc `lodgingOptions` và chi phí như hiện nay |
| Rule | `03-structure.md` · R-BE-01 (thiếu khác 0) | |

## 3. Yêu cầu chức năng
- **FR-T157-1 — Nơi ở vừa ngân sách đứng trước.** Với từng phương án, nơi ở có giá mà tổng chi phí không vượt ngân sách đứng trước. Trong nhóm này giữ thứ tự của TASK-141: sở thích, đánh giá, `id`.
- **FR-T157-2 — Không nơi nào vừa thì lấy nơi rẻ nhất.** Nơi ở có giá nhưng vượt ngân sách xếp sau nhóm trên, rẻ trước. Phương án vẫn hợp lệ và báo vượt bao nhiêu như hiện nay.
- **FR-T157-3 — Nơi chưa có giá đứng cuối.** Chỉ được chọn khi điểm đến không có nơi ở nào có giá. Không coi thiếu giá là 0 đồng.
- **FR-T157-4 — Tính riêng từng phương án.** Tiền ăn và vé của mỗi phương án khác nhau, nên nơi ở hạng 1 có thể khác nhau giữa ba phương án.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App nhận cùng field; các trạng thái tải, rỗng, lỗi, mất mạng không đổi. Ba phương án có thể hiện khách sạn khác nhau, App đọc `lodgingOptions` theo từng phương án sẵn rồi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, kiểu. `lodgingOptions[].choices` của mỗi phương án (`itinerary-api.md` §3.7) chỉ khác nơi được chọn và thứ tự; vẫn tối đa 3 nơi, `isUsedForCost = true` ở `rank = 1`.

## 5b. Data model & Migration
n/a — đọc giá đã có, không thêm bảng hay cột.

## 6. Quy tắc nghiệp vụ & Biên
**Vừa ngân sách:** tổng chi phí của phương án không lớn hơn `budgetVnd`, khi dùng nơi ở đó. Tổng tính bằng đúng công thức hiện nay (AC-BE-30.1 → 30.3): các khoản đã biết cộng 10% dự phòng. Bằng đúng ngân sách là vừa. Khoản chưa có giá không cộng vào, như BRULE-ATP-37.

**Thứ tự ở một điểm đến:**
1. Có giá, vừa ngân sách: sở thích → đánh giá (thiếu xếp sau) → `id`.
2. Có giá, vượt ngân sách: giá tăng dần → sở thích → đánh giá → `id`.
3. Chưa có giá: sở thích → đánh giá → `id`.

**Nhiều điểm đến:** xét theo thứ tự đi. Khi xét một điểm đến, các điểm đến trước dùng nơi đã chọn, các điểm đến sau tạm dùng nơi rẻ nhất có giá. Nhờ vậy điểm đến đầu không tiêu hết tiền phòng của điểm đến sau. Điểm đến sau không có nơi nào có giá thì tạm tính là chưa biết, không phải 0 đồng đã biết.

| Trường hợp | Kết quả |
|---|---|
| Ngân sách trống | Không xảy ra: `budgetVnd` bắt buộc và > 0 (`trip-api.md`) |
| Chuyến trong ngày, hoặc điểm đến không có đêm nào | Tiền phòng không đổi theo nơi ở, nên giữ thứ tự TASK-141 |
| Đã vượt ngân sách trước khi tính phòng | Không nơi nào vừa: lấy nơi rẻ nhất |
| Không nơi nào có giá | Thứ tự như cũ, `amountVnd = null`, `status = unknown` |
| Số người trống | Tính 1 người, 1 phòng, như hiện nay |
| Tạo lại lịch | Chọn lại nơi ở cho phương án mới theo luật này |
| Nơi ở người dùng đã đổi trong lịch đã lưu | Giữ nguyên ở lịch đó. Tạo lại không mang theo, như hiện nay |

AI không tham gia chọn nơi ở. Cùng đầu vào thì cùng kết quả.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
- NFR-ATP-11: không thêm truy vấn, lần gọi AI hay lần gọi bản đồ. Phép tính chạy trong bộ nhớ.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T157-1** — WHEN điểm đến có nơi ở có giá vừa ngân sách, THE SYSTEM SHALL xếp các nơi đó trước nơi vượt ngân sách và nơi chưa có giá.
- [ ] **AC-T157-2** — IF không nơi ở có giá nào vừa ngân sách THEN THE SYSTEM SHALL chọn nơi có giá thấp nhất, vẫn trả phương án và số tiền vượt.
- [ ] **AC-T157-3** — IF không nơi ở nào có giá THEN THE SYSTEM SHALL giữ thứ tự cũ và trả tiền phòng `null`, `unknown`.
- [ ] **AC-T157-4** — WHEN ba phương án có chi phí khác nhau, THE SYSTEM SHALL xét ngân sách riêng cho từng phương án.
- [ ] **AC-T157-5** — WHEN chuyến có nhiều điểm đến, THE SYSTEM SHALL dành phần tiền phòng rẻ nhất cho các điểm đến sau trước khi chọn nơi ở của điểm đến đang xét.
- [ ] **AC-T157-6** — WHEN chọn nơi ở theo ngân sách, THE SYSTEM SHALL không đổi `rank`, `pace` hay hoạt động của phương án.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `LodgingBudgetTest` | 2 người, 2 đêm, còn 2.000.000 cho phòng; nơi A 1.500.000 5,0 sao, B 900.000 4,0 sao, C 600.000 3,5 sao | B, C, A |
| TC-02 | Unit | Tổng bằng đúng ngân sách; cao hơn 1 đồng | Vừa; không vừa |
| TC-03 | Unit | Không nơi nào vừa: 3.000.000 và 1.800.000; một nơi chưa có giá | 1.800.000, 3.000.000, nơi chưa có giá |
| TC-04 | Unit | Không nơi nào có giá | Thứ tự như TASK-141 TC-12; tiền phòng `unknown` |
| TC-05 | Unit | 5 người, 3 đêm | Xét theo 3 phòng × 3 đêm |
| TC-06 | Unit | Chuyến 1 ngày | Thứ tự như TASK-141 TC-11 |
| TC-07 | Unit | Hai điểm đến; nơi 5 sao ở điểm đầu vừa nếu xét một mình, nhưng làm điểm sau không còn đủ tiền cho nơi rẻ nhất | Điểm đầu lấy nơi khác; tổng không vượt ngân sách |
| TC-08 | Pipeline `PlanPipelineLodgingTest` | Ba nhịp, tiền vé khác nhau, chỉ nhịp dày hết tiền cho nơi 4 sao | Nhịp dày lấy nơi rẻ hơn, hai nhịp kia lấy nơi 4 sao; `rank`, `pace`, hoạt động như khi chưa xét ngân sách |
| TC-09 | Pipeline | Chạy hai lần cùng đầu vào | Kết quả giống hệt |
| EVAL | Tất định, `StayChoicesEvalTest` có sẵn | 6 điểm đến, dữ liệu `data/places` | Đạt, không đổi expected |

Test cũ có thể bị ảnh hưởng: `PlanPipelineDiningTest.tc10_tc11_…` đang kiểm hai phương án có chung nơi ở. Dự kiến vẫn đạt nếu cả hai còn đủ tiền. Test cũ nào phải đổi expected thì dừng và hỏi (hard rule #3).

Kiểm sau khi có thêm giá: chạy lại 5 chuyến vượt (EV01-08, 09, 10, 12, 13).

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Không nơi nào vừa ngân sách thì chọn gì?** Chốt (a). Sang duyệt theo đề xuất, Bình báo lại 28/12/2026.
  - (a) Nơi có giá rẻ nhất, báo rõ vượt bao nhiêu. **Đã chọn.** Người dùng biết số tiền thật.
  - (b) Nơi chưa có giá, ghi "chưa gồm lưu trú". Số phương án vượt giảm từ 14 xuống 1 trên staging, nhưng chỉ vì tiền phòng bị bỏ khỏi tổng.
- **Q2 — Ai bổ sung giá nơi ở, lấy từ đâu?** Bình chọn 28/12/2026: nhập từ trang khách sạn, mỗi điểm đến 3–5 nơi, Bình duyệt trước khi đưa vào dữ liệu. Đây là phần thật sự giảm số phương án vượt. Mức tối thiểu cho 14 phương án trên: một nơi ở Đà Lạt không quá 440.000, một nơi ở TP.HCM không quá 1.250.000, một nơi ở Vũng Tàu không quá 450.000 mỗi phòng mỗi đêm. Khi đó còn 2/42 phương án vượt (EV01-08 nhịp dày, EV01-13 nhịp thưa), vì tiền vé và ăn đã gần hết hoặc vượt ngân sách. Mỗi giá ghi nguồn như 13 nơi hiện có. Dữ liệu quét từ Google Maps không nằm trong `data/places`. Ngày 28/12/2026 Bình quyết nạp cả bộ dữ liệu trên máy (có phần quét) thẳng lên CSDL staging, sau khi đo xong nhóm 2 của EVAL-01; chấp nhận rủi ro điều khoản Google Maps và giá ước tính.
- **Q3 — Ba phương án có được gợi ý khách sạn khác nhau không?** Có. Sang duyệt theo đề xuất, Bình báo lại 28/12/2026. Dùng chung một nơi thì phải theo phương án đắt nhất, làm hai phương án còn lại nhận nơi kém hơn mức cần.
- **Q4 — Sửa hai câu ở hồ sơ chung.** Sang duyệt theo đề xuất, Bình báo lại 28/12/2026. Đã sửa ở nhánh spec của phiếu này; contract lên v0.16, `CASC-E-040`:

  | Chỗ | Trước | Sau |
  |---|---|---|
  | BRULE-ATP-28 | Nơi lưu trú có giá đứng trước, rồi theo mức phù hợp sở thích, đánh giá | Nơi lưu trú có giá và vừa ngân sách đứng trước, theo mức phù hợp sở thích, đánh giá; rồi nơi có giá vượt ngân sách, rẻ trước; nơi chưa có giá đứng cuối |
  | `itinerary-api.md` §3.7 `LodgingOptions` | Như trên | Như trên, thêm "mỗi phương án có thể khác nhau" |

- **A1 — Khoản chưa có giá.** Nếu tiền ăn hay vé còn thiếu, code có thể coi một nơi ở là vừa dù chi phí thật vượt. Giao diện vẫn ghi "ước tính chưa đủ" như hiện nay.
- **A2 — Chọn nơi tốt nhất trong mức vừa, không chọn nơi rẻ nhất.** Chọn rẻ nhất cho cùng số phương án vượt trong mô phỏng, nhưng thường ra nhà nghỉ giường chung. Chọn nơi gần nhất giảm khoảng 1 km tới nơi tham quan (3,3 xuống 2,3 km, dữ liệu thử); để sau khi chốt CQ-IT-05.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/LodgingBudget.java` — tạo mới (hàm thuần: xếp nơi ở theo ngân sách)
- `src/main/java/com/aitravelplanner/planner/domain/StayChoices.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/test/java/com/aitravelplanner/planner/domain/LodgingBudgetTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineLodgingTest.java` — tạo mới

`docs/specs/PRD.md` (AC-BE-27.6): đã sửa trong PR spec này.
