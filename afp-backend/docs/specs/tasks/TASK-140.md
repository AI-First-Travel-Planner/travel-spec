# TASK-140: Thứ tự phương án theo nhịp đi và trả `pace` qua API
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-138-ba-nhip-di (4/4) — TASK-138 nhịp đi trong pipeline → TASK-139 prompt v13 và cách dùng lại địa điểm → TASK-144 thay địa điểm trùng → **TASK-140 thứ tự và `pace` qua API**
**Dependencies**: TASK-138 (blocks) — cần `GeneratedOption.pace` · TASK-139, TASK-144 (file) — cùng sửa `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md` · `itinerary-api.md` v0.14 (contract) — breaking, App ACK CASC-E-038 trước khi merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-140` (27/12/2026, gồm cả TASK-141 ở PR riêng): đụng `PlanPipeline.java`, `PlanPipelineEvalTest.java`, `evals/README.md` với TASK-138, 139, 144; `PRD.md` với TASK-138, 139; `GeneratedOption.java`, `PaceSelector.java`, `PaceSelectorTest.java`, `PlanPipelineTest.java` với TASK-138; `itinerary-api.md` với TASK-139; `PlanOptionSnapshotFactoryTest.java` với TASK-138, 141; `PRD.md`, `registry.md` với TASK-141; `evals/README.md` với TASK-116, 117; các phiếu còn lại đã đóng ⇒ làm cuối chain

> Viết 27/12/2026 theo CR-015. Bình chốt hướng 27/12/2026. **Sang duyệt 28/12/2026; afp-app ACK CASC-E-038 ngày 28/12/2026.**

## 1. Mục đích & Phạm vi
Cho App biết mỗi phương án là nhịp nào và hiện chúng theo thứ tự cố định: Khám phá nhiều, Vừa phải, Thong thả. Ngân sách không còn quyết định thứ tự.

**In-scope:** đặt `rank` theo nhịp; lưu và trả `pace`; giữ đúng hành vi cho phương án cũ; đổi phần tự kiểm của EVAL-01.

**Out-of-scope:**
- `pace` trong lịch đã chọn (`Itinerary`), lọc hay chọn trước nhịp.
- Thêm field ngân sách: `CostEstimate` đã đủ (§6.3).
- Bổ sung giá chỗ ở (việc dữ liệu riêng).
- Mã App: phiếu của afp-app.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-15, 16, 38 · FL-07, 13, 33 | |
| BRD | BRULE-ATP-11, 17, 37, 51 · OBJ-ATP-20 · AC-ATP-21, 22 | |
| PRD hệ | FR-BE-32 (AC-BE-32.10, 32.11) · FR-BE-33 (AC-BE-33.1, 33.7) · FR-BE-45 (AC-BE-45.4) | Đã sửa trong PR spec này |
| NFR | NFR-AI-04 | |
| ADR | — | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.14 §2.4, §3.2, §3.8, §5 | **Breaking** vì `rank` đổi nghĩa |
| Rule | `03-structure.md` · `04-conventions.md` · `09` (đổi contract) | |
| Design (consumer) | `plan-compare.md`, `rd-62-so-sanh-3-phuong-an.md` | Đã sửa tên thẻ, câu số lượng, câu ngân sách |

## 3. Yêu cầu chức năng
- **FR-T140-1 — Thứ tự.** `rank` theo `packed`, `balanced`, `relaxed`, liên tục từ 1. Bỏ `PlanRanker`; hằng số tối đa 3 phương án chuyển sang `PaceSelector`.
- **FR-T140-2 — Trả nhịp.** Phương án mới lưu `pace` trong `plan_option.snapshot`; `GET …/options` trả `pace` ở mỗi `PlanOption`. Phương án thay thế có `pace = null`.
- **FR-T140-3 — Phương án cũ.** Bản chụp không có `pace` ⇒ trả `"pace": null` (có khoá, không bỏ trống) và giữ `rank` đã lưu. Không suy nhịp từ số nơi, không tính lại thứ tự.
- **FR-T140-4 — EVAL-01.** Phần tự kiểm AC-BE-45.4 của `evals/eval-01/run.mjs` thay "rank 1 đúng BRULE-ATP-17" bằng: mỗi phương án `valid` có `pace` khác nhau, `rank` đúng thứ tự nhịp, và không ngày thường nào có quá 4, 3, 2 điểm tham quan. Báo cáo ghi tên nhịp cạnh hạng.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. Trạng thái màn so sánh (đang tải, rỗng, lỗi, mất mạng) không đổi.

| `pace` | App hiện |
|---|---|
| `packed` | Khám phá nhiều |
| `balanced` | Vừa phải |
| `relaxed` | Thong thả |
| `null` hoặc giá trị lạ | Phương án {rank} |

## 5. Giao diện tích hợp & Dữ liệu
`GET /api/app/v1/planner/plan-jobs/{jobId}/options` (`itinerary-api.md` §2.4), module `planner`. Request không đổi. Mỗi `PlanOption`:

| Field | Kiểu | Thay đổi |
|---|---|---|
| `rank` | integer 1–3 | Đổi nghĩa: thứ tự theo nhịp |
| `pace` | `packed` · `balanced` · `relaxed` · `null` | Mới |

Bản chụp khi báo phương án (`POST …/report`) dùng chung hàm dựng nên có thêm `pace`; response của endpoint đó không đổi.

## 5b. Data model & Migration
Không migration. `pace` nằm trong `plan_option.snapshot` (`jsonb`). `UNIQUE (job_id, rank)` và ràng buộc `rank` 1–3 giữ nguyên.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Thứ tự
| Có những nhịp | `rank` |
|---|---|
| Đủ ba | `packed` 1, `balanced` 2, `relaxed` 3 |
| `packed`, `relaxed` | 1, 2 |
| Chỉ `relaxed` | 1 |

`rank = 1` có thể vượt ngân sách trong khi `rank = 3` không vượt.

### 6.2 Triển khai
- Job đang chạy lúc deploy ghi kết quả bằng bản mã đang chạy nó; mỗi job chỉ theo một cách xếp vì `rank` lưu cùng lúc cho mọi phương án của job.
- Lùi phiên bản: bản mã cũ đọc bản chụp có `pace` sẽ trả thừa field này, App bỏ qua field lạ (`_conventions.md` §7).

### 6.3 Thông tin ngân sách, đã có sẵn
| Người dùng cần biết | Field |
|---|---|
| Trong ngân sách hay vượt bao nhiêu | `isOverBudget`, `overBudgetVnd` |
| Còn khoản chưa có giá | `isIncomplete`, `notIncluded[]`, `excludesIntercityTransport` |

`isOverBudget = false` và `isIncomplete = true` ⇒ App ghi "Phần đã tính nằm trong ngân sách".

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm, không đổi mã lỗi của §2.4 |

## 8. NFR liên quan
- NFR-AI-04: 100% phương án đúng nhịp và thứ tự trong eval tất định.
- Không thêm truy vấn; độ trễ `GET …/options` không đổi.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T140-1** — WHEN job có nhiều phương án hợp lệ, THE SYSTEM SHALL đặt `rank` theo `packed`, `balanced`, `relaxed`, liên tục từ 1, không phụ thuộc chi phí.
- [ ] **AC-T140-2** — WHEN App đọc phương án tạo từ bản này, THE SYSTEM SHALL trả `pace` đúng nhịp đã gắn.
- [ ] **AC-T140-3** — WHEN bản chụp không có `pace` hoặc phương án là phương án thay thế, THE SYSTEM SHALL trả `pace = null` và giữ nguyên `rank` đã lưu.
- [ ] **AC-T140-4** — WHEN phương án vượt ngân sách, THE SYSTEM SHALL vẫn trả `overBudgetVnd` đúng, ở bất kỳ `rank` nào.
- [ ] **AC-T140-5** — WHEN chạy EVAL-01, THE SYSTEM SHALL báo không đạt nếu có phương án sai nhịp, sai thứ tự hoặc hai phương án cùng nhịp.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Pipeline `PlanPipelineTest` | `packed` 10.500.000 đ, `relaxed` 7.000.000 đ, ngân sách 10.000.000 đ | `packed` `rank` 1 và `overBudgetVnd` 500.000; `relaxed` `rank` 2 và không vượt |
| TC-02 | Pipeline | Ba nhịp, `relaxed` có tổng cao nhất vì vé đắt | `rank` vẫn 1, 2, 3 theo nhịp |
| TC-03 | Unit `PlanOptionSnapshotFactoryTest` | Phương án `balanced`; phương án thay thế | Bản chụp `"pace": "balanced"`; `"pace": null` |
| TC-04 | Contract `ListPlanOptionsIT` | Job mới, chuyến mock 1 ngày, 3 phương án | Đúng tập khoá §3.2 gồm `pace`; `pace` theo thứ tự `rank` |
| TC-05 | Contract `ListPlanOptionsIT` | Bản chụp cũ không có `pace`, `rank` lưu theo ngân sách | `pace` có mặt và `null`; `rank` không đổi |
| TC-06 | Integration `PlanJobLifecycleIT` | Chuyến mock 1 ngày: `budgetVnd` thường; `1000005` | 3 phương án ba nhịp; 2 phương án hai nhịp khác nhau |
| EVAL | Eval tất định (rule 07), `PlanPipelineEvalTest` case `evalPaceOrder_…` | Fixture mới `evals/fixtures/planner/eval-pace-order.json`: AI trả phương án thưa trước, dày sau; phương án dày vượt ngân sách | `rank` theo nhịp, dày trước. **Viết trước và FAIL**: cách xếp cũ đưa phương án không vượt lên đầu |

**Test có sẵn đổi nghĩa, cần Sang duyệt cùng phiếu (hard rule #3):**

| Test | Thay đổi |
|---|---|
| `PlanRankerTest` (toàn bộ) | Bỏ cùng `PlanRanker`; luật cũ BRULE-ATP-17 không còn |
| `ListPlanOptionsIT` tập khoá của `PlanOption` | Thêm `pace` |
| Test khác khẳng định thứ tự theo ngân sách | Liệt kê khi chạy, dừng hỏi trước khi sửa |

**Sau deploy staging:** chạy EVAL-01 theo nhóm 7, 7, 6 chuyến (trần Vietmap 450 lượt mỗi ngày). Kiểm số dư Gemini trước.

| Chỉ số | Mục tiêu đề xuất |
|---|---|
| AC-BE-45.4 | 100% |
| Chuyến có đủ ba nhịp | Ghi số, so với ước lượng CR-015 §5.8 |
| Ngày hết lịch ≤ 15:00, chỉ `packed` và `balanced` | Dưới 20% như TASK-105 (CR-015 S5) |
| Ngày của `relaxed` hết lịch trước 12:00 | Ghi số |
| Thời gian tạo lịch p95 | Dưới 55 giây |

**Map TEST_PLAN:** SP-01 (backend) · SP-02 (app)

## 11. Giả định & Câu hỏi mở
- **Q1 — ✅ (a), Sang duyệt 28/12/2026. Đổi nghĩa `rank` hay thêm `displayOrder`.** CR-015 S3. Phiếu viết theo đề xuất (a) đổi nghĩa `rank`.
- **Q2 — ✅ (a), Sang duyệt 28/12/2026; xem lại nếu CR-016 S4 được duyệt. Ngày hết lịch sớm của Thong thả.** CR-015 S5. Phiếu viết theo đề xuất (a).
- **A1 —** App hiện tại sắp theo `rank`, đặt tên "Phương án {rank}" và bỏ qua field lạ (app TASK-022 §3, §5.1). Backend lên trước App thì màn vẫn chạy, chỉ thiếu tên nhịp.
- **A2 —** App cần phiếu riêng: đọc `pace`, đổi tên thẻ, bỏ câu "xếp theo ngân sách của bạn", thêm câu "Phần đã tính nằm trong ngân sách". Chưa giữ số phiếu.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/planner/domain/PlanRanker.java` — xoá
- `src/main/java/com/aitravelplanner/planner/domain/PaceSelector.java` — sửa (thứ tự, hằng số tối đa)
- `src/main/java/com/aitravelplanner/planner/domain/GeneratedOption.java` — sửa (mô tả `rank`)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa (`pace = null` cho bản chụp cũ)
- `src/test/java/com/aitravelplanner/planner/domain/PlanRankerTest.java` — xoá
- `src/test/java/com/aitravelplanner/planner/domain/PaceSelectorTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa (thêm case)
- `src/test/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactoryTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/PlanJobLifecycleIT.java` — sửa (thêm case)
- `evals/eval-01/run.mjs` — sửa
- `evals/fixtures/planner/eval-pace-order.json` — tạo mới
- `evals/README.md` — sửa

`../afp-ecosystem/api-contracts/itinerary-api.md` v0.14, `../afp-ecosystem/progress/CASCADE-ALERTS.md`, `docs/specs/PRD.md`: đã sửa trong PR spec này. `../afp-ecosystem/api-contracts/registry.md`: đổi version của `GET …/options` khi đóng phiếu.
