# TASK-138: Chia phương án theo ba nhịp đi, code kiểm số nơi mỗi ngày
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-138-ba-nhip-di (1/4) — **TASK-138 nhịp đi trong pipeline** → TASK-139 prompt v13 và cách dùng lại địa điểm → TASK-144 thay địa điểm trùng → TASK-140 thứ tự và `pace` qua API
**Dependencies**: TASK-117 (file) — cùng sửa `evals/README.md`, làm trên nền đã merge để số đo so được · CR-015 (contract) — Sang duyệt S1, S2, S4 ngày 28/12/2026
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-138` (27/12/2026, gồm cả TASK-141 ở PR riêng): đụng `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md`, `PRD.md` với TASK-139, 140; `GapFiller.java`, `GapFillerTest.java`, `GapFillerDayEndTest.java`, `MockPlannerModelTest.java` với TASK-139; `GeneratedOption.java`, `PaceSelector.java`, `PaceSelectorTest.java`, `PlanPipelineTest.java` với TASK-140; `PlanOptionSnapshotFactoryTest.java` với TASK-140, 141; `PRD.md` với TASK-141; `evals/README.md` với TASK-116, 117 còn chờ merge; các phiếu còn lại đã đóng ⇒ làm sau TASK-116, 117, 141

> Viết 27/12/2026 theo CR-015. Bình chốt hướng 27/12/2026. **Sang duyệt 28/12/2026.** Sau đó sửa một dòng ở §6.1 (ngày không còn giờ sau chặng liên tỉnh) và đóng Q3: Bình chọn 28/12/2026, **Sang duyệt, Bình báo lại 28/12/2026**.

## 1. Mục đích & Phạm vi
Ba phương án hiện dày như nhau, khoảng 4 nơi mỗi ngày (CR-015 §2). Phiếu này để code chia chúng thành ba nhịp: Khám phá nhiều (`packed`), Vừa phải (`balanced`), Thong thả (`relaxed`), và chỉ gắn nhịp khi số nơi thật sự đạt.

**In-scope:**
- Trần số nơi của từng ngày theo nhịp, gồm ngày ngắn, ngày liên tỉnh, ngày có hoạt động giữ lại.
- Cắt bớt nơi vượt trần; dừng lấp chỗ trống khi ngày đạt trần.
- Gắn nhịp theo số nơi thật; hạ nhịp hoặc bỏ phương án khi không đạt.

**Out-of-scope:**
- Prompt, dữ liệu gửi AI, điều kiện gọi AI lần hai, luật giống nhau (TASK-139).
- Thứ tự hiển thị, `pace` trong response, contract (TASK-140). Trong phiếu này nhịp chỉ sống trong pipeline và nhật ký; `rank` vẫn theo cách cũ.
- Phương án thay thế (`kind = alternative`): không có nhịp.
- Bật mặc định việc bù từ danh mục (TASK-105 §10).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14, 15, 30 · FL-07, 20 | |
| BRD | BRULE-ATP-10, 15, 45, 51 · FR-ATP-20, 33 | |
| PRD hệ | FR-BE-32 (AC-BE-32.7 → 32.9) · FR-BE-23 (AC-BE-23.14) · FR-BE-35 (AC-BE-35.8) | Đã sửa trong PR spec này |
| NFR | NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.14 | Phiếu này chưa đổi response |
| Rule | `03-structure.md` luật lớp 2 · `07-ai-project.md` | Hàm thuần, code quyết |
| Design (consumer) | `plan-compare.md`, `rd-62-so-sanh-3-phuong-an.md` | App chưa thấy nhịp cho tới TASK-140 |

## 3. Yêu cầu chức năng
- **FR-T138-1 — Trần của ngày.** `planner/domain/OptionPace` có ba giá trị `packed`, `balanced`, `relaxed` và trả trần theo bảng §6.1. Số nơi giữ lại của ngày lớn hơn trần ⇒ trần bằng số nơi giữ lại.
- **FR-T138-2 — Dự định nhịp và cắt.** Sau bước bỏ địa điểm lặp (BUG-012), sắp các phương án theo tổng số nơi có giờ giảm dần, bằng nhau thì theo thứ tự sinh. Phương án thứ nhất dự định `packed`, thứ hai `balanced`, thứ ba `relaxed`. Ngày vượt trần thì cắt theo §6.2.
- **FR-T138-3 — Lấp tới trần.** Ba bước lấp có sẵn (giữa ngày, cuối ngày, danh mục) chỉ chèn khi ngày còn dưới trần của nhịp dự định. Số chèn tối đa mỗi ngày = số nhỏ hơn giữa 2 và (trần − số nơi đang có), tính chung cả ba bước.
- **FR-T138-4 — Gắn nhịp.** Sau bộ kiểm hợp lệ, xét các phương án theo thứ tự dự định. Mỗi phương án nhận nhịp dày nhất thoả đủ ba điều: không dày hơn nhịp dự định; thưa hơn mọi nhịp đã gắn; đạt mức tối thiểu ở §6.3. Nhịp nhận được thưa hơn dự định thì cắt lại theo trần mới rồi kiểm hợp lệ lại. Không nhận được nhịp nào ⇒ bỏ.
- **FR-T138-5 — Không làm mất kết quả.** Có ít nhất một phương án hợp lệ trước bước gắn nhịp thì sau bước này vẫn còn ít nhất một. Chỉ khi không có phương án hợp lệ nào mới đi đường `PLANNER_NO_OPTION` hoặc phương án thay thế như hiện nay.
- **FR-T138-6 — Nhật ký.** Log `plan pipeline` thêm nhịp dự định, nhịp thật, tổng số nơi của từng phương án và số nơi bị cắt. Không log ID, tên địa điểm.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App có thể nhận ít phương án hơn trước (1–2 thay vì 3) và màn so sánh đã có trạng thái này. Đang tải, lỗi, mất mạng: không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response, schema đầu ra AI hay dữ liệu gửi AI.

`GeneratedOption` (nội bộ) thêm `pace`, có thể `null` với phương án thay thế.

## 5b. Data model & Migration
n/a — TASK-140 mới lưu nhịp, và lưu trong bản chụp `plan_option.snapshot` sẵn có.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Trần số nơi của ngày
"Nơi" là hoạt động có giờ tại điểm tham quan, tính cả hoạt động giữ lại. Hoạt động giữ lại tại quán ăn, chỗ ở chiếm giờ nhưng không đếm.

Giờ còn xếp được = khung giờ của ngày trừ thời gian chặng liên tỉnh. Chặng chưa biết thời gian thì trừ khoảng đệm mà bộ xếp giờ đang dùng. Không trừ hoạt động giữ lại.

| Giờ còn xếp được | `packed` | `balanced` | `relaxed` |
|---|---|---|---|
| ≥ 8 giờ | 4 | 3 | 2 |
| ≥ 5 và < 8 giờ | 3 | 2 | 1 |
| ≥ 2 và < 5 giờ | 2 | 1 | 1 |
| > 0 và < 2 giờ | 1 | 1 | 1 |
| Không có khung giờ, hoặc chặng liên tỉnh dài bằng hay hơn cả khung giờ | 0 | 0 | 0 |

Dòng cuối, phần chặng liên tỉnh: Bình chọn 28/12/2026; Sang duyệt, Bình báo lại 28/12/2026. Trước đó ngày này tính trần 1/1/1 dù không xếp được nơi nào, làm mức tối thiểu ở §6.3 cao hơn thực tế: chuyến 2 ngày có chặng tàu 923 phút chỉ còn một phương án `relaxed`.

### 6.2 Cắt nơi vượt trần
Bỏ từng nơi cho tới khi ngày đạt trần, theo thứ tự:
1. Không bao giờ bỏ hoạt động giữ lại.
2. Nơi không khớp sở thích nào của chuyến bị bỏ trước. Chuyến không có sở thích thì bỏ qua bước này.
3. Trong nhóm đó, bỏ nơi làm tổng quãng đường của ngày giảm nhiều nhất (đường chim bay). Nơi thiếu toạ độ coi như giảm 0.
4. Bằng nhau thì bỏ `id` lớn hơn.

Sau khi cắt, xếp giờ lại ngày đó. Nếu xếp lại làm mất thêm một nơi khác thì giữ giờ cũ của các nơi còn lại. Nơi bị cắt không vào `unscheduledSuggestions`, vì mục đó dành cho nơi không xếp được giờ.

### 6.3 Mức tối thiểu của nhịp
T(nhịp) = tổng trần của nhịp trên mọi ngày của chuyến.

| Nhịp | Được nhận khi |
|---|---|
| `packed` | T(`packed`) > T(`balanced`) và tổng số nơi ≥ ⌈(T(`packed`) + T(`balanced`)) / 2⌉ |
| `balanced` | T(`balanced`) > T(`relaxed`) và tổng số nơi ≥ ⌈(T(`balanced`) + T(`relaxed`)) / 2⌉ |
| `relaxed` | Phương án hợp lệ |

Ví dụ với ngày từ 8 giờ:

| Số ngày | `packed` cần | `balanced` cần |
|---|---|---|
| 1 | 4 | 3 |
| 2 | 7 | 5 |
| 3 | 11 | 8 |
| 5 | 18 | 13 |

### 6.4 Biên
- AI trả 1 phương án dày ⇒ trả 1 phương án `packed`. Không cắt nó thành phương án thứ hai (BRULE-ATP-10).
- Chuyến 1 ngày còn dưới 2 giờ ⇒ ba nhịp cùng T, chỉ còn `relaxed`.
- Mọi ngày đều có từ 4 nơi giữ lại trở lên ⇒ ba nhịp cùng T, chỉ còn `relaxed`, các nơi giữ lại còn nguyên.
- Dữ liệu mẫu (mock) chỉ có 6 điểm tham quan mỗi điểm đến, 5 điểm có thời lượng. Vì vậy mock đủ ba nhịp ở chuyến 1 ngày; 2 ngày được nhiều nhất hai nhịp; từ 3 ngày thường chỉ còn `relaxed`, và khi quá ít nơi thì theo luật ngày trống hiện có (Q3).
- Địa điểm thay cho địa điểm lặp (AC-BE-23.13) thế một chỗ có sẵn nên không làm tăng số nơi.
- Hàm thuần, tất định: cùng đầu vào và đầu ra AI ⇒ cùng kết quả (AC-BE-22.7).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLANNER_NO_OPTION` | job `failure.code` | Theo contract §4.2 | Theo contract §4.2 | Điều kiện không đổi: chỉ khi không có phương án hợp lệ nào |

Không thêm mã lỗi.

## 8. NFR liên quan
- NFR-AI-03: không thêm lần gọi AI. Xếp lại ngày bị cắt dùng tuyến đã có trong job; chỉ cặp nơi mới kề nhau mới cần tuyến mới.
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Coverage ≥ 85% cho `OptionPace`, `PaceSelector`.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T138-1** — WHEN phương án mang một nhịp, THE SYSTEM SHALL không để ngày nào có số nơi vượt trần ở §6.1, trừ ngày có số nơi giữ lại vượt trần.
- [ ] **AC-T138-2** — WHEN ngày có số nơi giữ lại từ trần trở lên, THE SYSTEM SHALL giữ nguyên mọi nơi đó và không thêm nơi nào.
- [ ] **AC-T138-3** — WHEN ngày đã đạt trần của nhịp, THE SYSTEM SHALL không chèn thêm nơi, kể cả khi còn khoảng trống từ 2 giờ hoặc hết lịch trước 17:00.
- [ ] **AC-T138-4** — WHEN tổng số nơi thấp hơn mức tối thiểu của nhịp dự định, THE SYSTEM SHALL gắn nhịp thưa hơn còn trống và cắt theo trần của nhịp đó.
- [ ] **AC-T138-5** — IF không còn nhịp nào cho phương án THEN THE SYSTEM SHALL bỏ phương án đó và trả số phương án còn lại.
- [ ] **AC-T138-6** — WHEN có ít nhất một phương án hợp lệ, THE SYSTEM SHALL trả ít nhất một phương án, mỗi nhịp tối đa một.
- [ ] **AC-T138-7** — WHEN phải cắt nơi vượt trần, THE SYSTEM SHALL bỏ nơi không khớp sở thích trước, theo đúng thứ tự §6.2.

## 10. Test Cases
Đà Nẵng mẫu, ngày 08:00–21:00, chặng chưa biết, trừ khi ghi khác. Case Pipeline và eval tự khai đủ địa điểm trong fixture, không dùng 10 địa điểm mẫu.

| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `OptionPaceTest` | Giờ còn xếp được: 13h, 8h, 7h59, 5h, 4h59, 2h, 1h59, không khung | Trần `packed/balanced/relaxed`: 4/3/2, 4/3/2, 3/2/1, 3/2/1, 2/1/1, 2/1/1, 1/1/1, 0/0/0 |
| TC-01b | Unit | Chặng liên tỉnh dài hơn khung giờ; bằng khung giờ; ngắn hơn 1 phút | 0/0/0; 0/0/0; 1/1/1 |
| TC-02 | Unit | Ngày 13 giờ, chặng liên tỉnh 6 giờ; rồi chặng chưa biết, đệm 15 phút | Còn 7 giờ ⇒ 3/2/1; còn 12 giờ 45 phút ⇒ 4/3/2 |
| TC-03 | Unit | Ngày thường, 5 điểm tham quan giữ lại; rồi 1 điểm tham quan và 2 quán ăn giữ lại | 5/5/5; 4/3/2 với 1 nơi đã tính |
| TC-04 | Unit `PaceSelectorTest` | 2 ngày, tổng số nơi 8, 6, 4 | `packed`, `balanced`, `relaxed` |
| TC-05 | Unit | 2 ngày, ba phương án đều 8 nơi | Cắt còn 8, 6, 4; đủ ba nhịp |
| TC-06 | Unit | 2 ngày, tổng 6, 6, 4, không có gì để lấp | `balanced` (6), `relaxed` (cắt còn 4), phương án thứ ba bị bỏ |
| TC-07 | Unit | 2 ngày, ba phương án đều 2 nơi | Một phương án `relaxed` |
| TC-08 | Unit | 1 ngày còn 1 giờ 30 phút, ba phương án 1 nơi khác nhau | Một phương án `relaxed` |
| TC-09 | Unit | Ngày 4 nơi, trần 3: một nơi không khớp sở thích, một nơi khớp nhưng rất xa | Bỏ nơi không khớp sở thích |
| TC-10 | Unit | Như TC-09, cả 4 nơi khớp sở thích; rồi hai nơi giảm quãng đường bằng nhau | Bỏ nơi rất xa; bỏ `id` lớn hơn |
| TC-11 | Unit `GapFillerTest`, `GapFillerDayEndTest` | Trần 2, ngày có 2 nơi, trống 4 giờ và hết lịch 13:00; rồi trần 4 | Không chèn; chèn 2 |
| TC-12 | Pipeline `PlanPipelinePaceTest` | AI trả ba phương án mỗi ngày 4 nơi, bật danh mục | 4, 3, 2 nơi mỗi ngày; phương án thưa không bị chèn dày lại; qua bộ kiểm |
| TC-13 | Pipeline | Tạo lại, ngày 1 giữ 5 điểm tham quan | Cả 5 còn nguyên giờ ở mọi phương án, không thêm nơi vào ngày 1 |
| TC-14 | Pipeline | AI trả 1 phương án 4 nơi mỗi ngày | Đúng 1 phương án `packed` |
| TC-15 | Pipeline | Chạy hai lần cùng đầu vào | Kết quả giống hệt |
| TC-16 | Pipeline | 2 ngày, 2 điểm đến, ngày 2 có chặng tàu 923 phút, ba phương án ngày 1 đều 4 nơi | Ngày 1 có 4, 3, 2 nơi; đủ ba nhịp; ngày 2 trống |
| EVAL | Eval tất định (rule 07), `PlanPipelineEvalTest` case `evalPace_…` | Fixture mới `evals/fixtures/planner/eval-pace.json`: chuyến 3 ngày Đà Nẵng, ba phương án đều 4 nơi mỗi ngày như đầu ra v11 thật | Ba phương án mang ba nhịp, không ngày nào vượt 4, 3, 2 nơi, tổng đạt §6.3, 100% qua bộ kiểm. **Viết trước và FAIL** khi chưa có phần chia nhịp |

**Test có sẵn có thể đỏ:** test dựa vào đủ 3 phương án khi AI giả chỉ trả 1–2 nơi mỗi ngày, hoặc dựa vào việc chèn đủ 2 nơi (`PlanPipelineTest`, `PlanPipelineDiversityTest`, `PlanPipelineGapTest`, `PlanPipelineDayEndTest`, `PlanPipelineCatalogTest`, `PlanPipelineEvalTest`, các `*IT` của `planner`). Theo hard rule #3: liệt kê từng test đỏ kèm lý do và dừng hỏi, không tự sửa expected. Đã biết chắc sẽ đỏ: `PlanPipelineTest.defaultMock_threeRankedValidOptions_stagesInOrder` (mock, 2 ngày, chờ 3 phương án). `MockPlannerModel` được sửa để trả 4, 3, 2 nơi mỗi ngày và không lặp nơi trong một phương án, nhưng dữ liệu mẫu chỉ đủ ba nhịp cho chuyến 1 ngày (Q3).

**Map TEST_PLAN:** SP-01 · Unit "nhịp đi và thứ tự phương án"

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ (a), Sang duyệt 28/12/2026. Số nơi mỗi ngày và bảng ngày ngắn.** Hai đường và đề xuất ở CR-015 S2. Phiếu viết theo đề xuất (a) 4 / 3 / 2. Đổi số chỉ đổi một bảng hằng trong `OptionPace` và kỳ vọng của test liên quan.
- **Q2 — ✅ (a), Sang duyệt 28/12/2026. Chỉ dựng được 1–2 nhịp.** CR-015 S4. Phiếu viết theo đề xuất (a) trả ít phương án hơn.
- **Q3 — ✅ (a), Bình chọn 28/12/2026. Dữ liệu mẫu không đủ ba nhịp cho chuyến nhiều ngày.** (a) Giữ 10 địa điểm mẫu; test cần 3 phương án thì đổi sang chuyến 1 ngày. (b) Thêm điểm tham quan mẫu: App thử được 3 phương án ở chuyến dài, nhưng phải sửa `place-api.md` §5 và các test đang đếm 10 địa điểm. **Đề xuất (a)**, vì staging và App đều chạy dữ liệu thật.
- **A1 —** Mức tối thiểu là trung điểm giữa hai nhịp liền kề: đủ rộng để một ngày thiếu dữ liệu không làm mất nhịp, đủ chặt để hai phương án khác nhau thật.
- **A2 —** Ước lượng ở CR-015 §5.8: với prompt v11, 58% (không lấp) tới 74% (có lấp) lần gọi đủ ba nhịp. Vì vậy nên phát hành cùng TASK-139; lên staging một mình thì số chuyến chỉ có 1–2 phương án sẽ tăng.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/OptionPace.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/PaceSelector.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/GapFiller.java` — sửa (trần theo ngày)
- `src/main/java/com/aitravelplanner/planner/domain/GeneratedOption.java` — sửa (`pace`)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockPlannerModel.java` — sửa (4, 3, 2 nơi mỗi ngày)
- `src/test/java/com/aitravelplanner/planner/domain/OptionPaceTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/PaceSelectorTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/domain/GapFillerDayEndTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelinePaceTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa (`defaultMock_threeRankedValidOptions_stagesInOrder`, chỉ sau khi chốt Q3)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa (dựng `GeneratedOption` có `pace`)
- `src/test/java/com/aitravelplanner/integrations/ai/MockPlannerModelTest.java` — sửa (thêm case)
- `evals/fixtures/planner/eval-pace.json` — tạo mới
- `evals/README.md` — sửa

`docs/specs/PRD.md` (AC-BE-23.14, 32.7 → 32.9, 35.8): đã sửa trong PR spec này.
