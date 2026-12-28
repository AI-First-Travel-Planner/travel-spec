# TASK-156: RD-62 tên phương án theo nhịp đi (`PlanOption.pace`) và câu ngân sách khi ước tính chưa đủ

**Complexity**: S (công ~3h; quy trình cỡ M theo rule 11: 1 màn, không endpoint mới, không chạm contract, 9 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none. Phiếu App của CR-015; ba phiếu backend TASK-138 → 140 (CH-138-ba-nhip-di) là phía máy chủ, không cùng chuỗi
**Dependencies**: afp-backend TASK-140 (contract) — `itinerary-api.md` v0.14 §3.2 đã ghim ở `specs/` (`faced10`) ⇒ code và test bằng dữ liệu giả theo contract; chỉ ca staging TC-T156-8 chờ TASK-140 lên staging (B-30)
**Parallel**: no — đụng `lib/core/l10n/strings.dart` với các phiếu Hoàn thiện chưa có mã ở `main` (xem "Kết quả `task-collision.sh`"); chỉ thêm hằng mới ở khối RD-62, xung đột merge nếu có là cơ học
**Trạng thái**: Nháp 28/12/2026, `/task-review` PASS sau một lượt sửa (§7 đủ mã lỗi §2.4; TC-T156-8 dùng lượt có sẵn). Sang duyệt CR-015 S1–S5 ngày 28/12 (travel-spec PR #187; journal `travel-connect/docs/progress/journal/2026-12-28-nhip-di-cr-015.md`)

## 1. Mục đích & Phạm vi

RD-62 đang ghi "Phương án 1, 2, 3" (`plan_option_mapper.dart` cố định `'Phương án $rank'`). Từ `itinerary-api` v0.14 máy chủ trả `pace` cho từng phương án. Phiếu này cho thẻ mang tên nhịp đi: "Khám phá nhiều", "Vừa phải", "Thong thả". Phiếu cũng thêm câu "Phần đã tính nằm trong ngân sách" khi ước tính còn thiếu khoản mà chưa vượt ngân sách (CR-015 §5.6).

**Trong phạm vi**
- Đọc `pace` từ `GET …/plan-jobs/{jobId}/options`.
- Tên thẻ theo `pace`; `null`, thiếu khoá hoặc giá trị lạ thì "Phương án {rank}".
- Tên mới đi theo mọi chỗ đang dùng `PlanOption.name`: thẻ, hộp thoại "Chọn “{tên}”?" (AC-AI-20.4).
- Câu ngân sách khi `isIncomplete = true` và `isOverBudget = false`.

**Ngoài phạm vi**
- Sắp xếp lại thẻ: app vẫn hiện theo `rank` tăng dần như TASK-022; thứ tự theo nhịp là việc của máy chủ (TASK-140).
- Nhịp trên lịch đã chọn (`Itinerary`): contract v0.14 chưa có (CR-015 §5.7).
- Chọn trước nhịp khi tạo chuyến; nhãn Tiết kiệm, Cân bằng, Thoải mái (Sang bỏ hướng này 28/12).
- Câu "Trong ngân sách" khi ước tính đủ và không vượt: design không có (§11 A1).
- Màn chờ RD-61, Trang chủ, RD-11: không đổi chữ.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:362-378`) | FR-AI-20: AC-AI-20.1 ("mỗi thẻ có tên kiểu đi"), AC-AI-20.2 (dòng chi phí, ngân sách), AC-AI-20.4 (hộp thoại chọn) |
| FEATURE-LIST v1.6 | F-20 |
| CR | `afp-ecosystem/cr/CR-015-ba-nhip-di.md` §5.6, §5.7 · Sang duyệt S1–S5 ngày 28/12 (PR #187) |
| BRD | BRULE-ATP-51 (ba nhịp), BRULE-ATP-37 (ước tính chưa đủ), BRULE-ATP-10 (không phương án giả) |
| NFR | NFR-11 (trình đọc màn hình), chữ 130% (rule 04) |
| Design | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md`: "Dữ liệu hiển thị" dòng "Tên phương án" ⟨Δ 27/12 CR-015⟩, dòng "Phần chưa gồm"; "Ghi chú" dòng đầu · export `rd-62-so-sanh-3-phuong-an.png`, `@states.png` |
| Contract CONSUME | `afp-ecosystem/api-contracts/itinerary-api.md` v0.14 §2.4, §3.2 (`pace`, `rank`), §3.8 (`CostEstimate`), §5 (mock `1000005`) · CASC-E-038 (afp-app ACK 28/12) |
| TEST_PLAN | SP-02 (đã ghi "phương án theo thứ tự nhịp đi, có tên nhịp (`pace`; `null` thì "Phương án {rank}")") |
| Consumer | Người dùng cuối (EU) |
| ADR | — (không quyết định mới) |
| Rule | 03 luật 2, 5 · 04 (field lạ bỏ qua, 4 trạng thái, trợ năng) · 08 · 09 |
| Phiếu liên quan | app TASK-022 (RD-62 nối máy chủ, đánh số "Phương án {rank}") · TASK-095, 097 (chi phí trên thẻ) · backend TASK-138 → 140 |

## 3. Yêu cầu chức năng

- **FR-T156-1 — Đọc `pace`.** `PlanOptionDto` thêm `String? pace`. Giữ dạng chuỗi như `kind`, để giá trị lạ không làm hỏng cả phương án. Thiếu khoá cũng đọc được (`null`). Giá trị không phải chuỗi (vd số) cũng coi như `null`, không làm hỏng phương án.
- **FR-T156-2 — Tên thẻ.** `packed` → "Khám phá nhiều", `balanced` → "Vừa phải", `relaxed` → "Thong thả". `null`, thiếu khoá, chuỗi rỗng hoặc giá trị khác ba giá trị trên → "Phương án {rank}" như nay. Chữ lấy từ `L10n`, không viết trong mapper (rule 03 luật 5).
- **FR-T156-3 — Tên đi theo mọi chỗ.** Không sửa từng màn: các chỗ đang đọc `PlanOption.name` (tên trên ảnh thẻ, tiêu đề hộp thoại chọn) tự có tên mới. Phương án thay thế (`kind = alternative`, `pace = null`) giữ nhãn "Phương án thay thế" và tên "Phương án {rank}".
- **FR-T156-4 — Câu ngân sách khi ước tính chưa đủ.** Khi thẻ mở, `isIncomplete = true` và `isOverBudget = false` thì thêm dòng "Phần đã tính nằm trong ngân sách", đặt ở chỗ của dòng "Vượt ngân sách của bạn {X}". Vượt ngân sách thì chỉ hiện dòng vượt như cũ. Dòng "Ước tính chưa đủ", "Chưa gồm chi phí di chuyển liên tỉnh", "Ước tính chưa gồm {nhóm}" giữ nguyên.
- **FR-T156-5 — Thứ tự.** Thẻ vẫn theo `rank` tăng dần như máy chủ trả (TASK-022). Không sắp lại theo `pace` ở app.

## 4. Giao diện & Trạng thái

Màn RD-62 (`afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md`), khung RD-62 và RD-62b. Bố cục, component, token không đổi. Chỉ đổi chữ tên thẻ và thêm một dòng trong phần mở của thẻ.

| Trạng thái | Phiếu này đổi gì |
|---|---|
| Đang tải (khung xương ba thẻ) | Không đổi |
| Rỗng / phương án không còn (`410`) | Không đổi |
| Lỗi (có Thử lại) | Không đổi |
| Mất mạng | Không đổi |
| Có phương án | Tên theo `pace`; dòng "Phần đã tính nằm trong ngân sách" theo FR-T156-4 |
| Ít hơn 3 phương án | Mỗi thẻ mang đúng nhịp máy chủ trả; dòng phụ "{n} phương án cho …" như cũ |
| Phương án thay thế | Như cũ, tên "Phương án {rank}" |

Bốn trạng thái chuẩn vẫn phải xanh trong bộ test cũ (TC-T156-7).

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/planner/plan-jobs/{jobId}/options?limit=3` (`itinerary-api.md` v0.14 §2.4). Request không đổi, đã có ở TASK-022.

Response `{ "success": true, "data": PlanOption[], "pagination": … }`. Field phiếu này đọc thêm hoặc dùng lại:

| Field | Kiểu | Nullable | Dùng |
|---|---|---|---|
| `pace` | enum `packed` · `balanced` · `relaxed` | Có | **Mới.** Tên thẻ (FR-T156-2). `null` khi `kind = alternative` hoặc phương án tạo trước v0.14 |
| `rank` | integer 1–3 | Không | Đã có. Thứ tự, tên dự phòng "Phương án {rank}" |
| `kind` | enum `valid` · `alternative` | Không | Đã có |
| `costEstimate.isOverBudget` | boolean | Không | Đã có. FR-T156-4 |
| `costEstimate.isIncomplete` | boolean | Không | Đã có. FR-T156-4 |

Không thêm field nào khác. Field lạ tiếp tục bị bỏ qua (rule 04).

## 5b. Data model & Migration

n/a — không lưu cục bộ; phương án luôn đọc từ máy chủ theo `jobId` (TASK-022).

## 6. Quy tắc nghiệp vụ & Biên

- Một job có tối đa một phương án mỗi nhịp (contract §3.2); app không kiểm, chỉ hiện đúng dữ liệu. Hai thẻ cùng `pace` (máy chủ lỗi) vẫn hiện hai thẻ cùng tên, không sửa.
- `pace` viết hoa (`"PACKED"`) hoặc có khoảng trắng: coi là giá trị lạ → "Phương án {rank}". Không chuẩn hoá.
- Phương án cũ còn chờ chọn (tạo trước v0.14): `pace = null`, `rank` theo ngân sách cũ → tên "Phương án {rank}", thứ tự giữ nguyên.
- Chỉ dựng được 1–2 nhịp: thẻ mang tên nhịp thật, `rank` liên tục (contract §3.2, CR-015 S4); app không bù thẻ.
- FR-T156-4 chỉ xét hai cờ của máy chủ; không tự so `totalVnd` với `budgetVnd`.
- Tên dài nhất "Khám phá nhiều" phải hiện đủ một dòng trên thẻ ở 360dp, chữ 130% (đang `maxLines: 1`, `ellipsis`).

## 7. Xử lý lỗi

Không có mã lỗi mới. Lỗi của `GET …/options` (`itinerary-api.md` §2.4) giữ cách xử lý của TASK-022: `404 PLANNER_JOB_NOT_FOUND` · `409 PLANNER_JOB_NOT_COMPLETED` · `410 PLANNER_OPTIONS_DISCARDED` (404 và 410 cùng mở màn "Mở lại chuyến", `options_screen.dart` `_goneCodes`) · 5xx, mất mạng (trạng thái lỗi có Thử lại).

| Tình huống | Xử lý |
|---|---|
| `pace` không phải chuỗi (số, object) | Phương án vẫn đọc được, tên "Phương án {rank}"; không đẩy cả danh sách sang trạng thái lỗi |

## 8. NFR liên quan

- NFR-11: trình đọc màn hình đọc tên nhịp như chữ trên thẻ.
- Chữ 130%, 360×800: tên và dòng mới không tràn (rule 04).
- Không ghi log nội dung phương án.

## 9. Acceptance Criteria (EARS)

- AC-T156-1 (AC-AI-20.1): WHEN máy chủ trả phương án có `pace` là `packed`, `balanced` hoặc `relaxed` THE SYSTEM SHALL ghi tên thẻ lần lượt "Khám phá nhiều", "Vừa phải", "Thong thả".
- AC-T156-2: IF `pace` là `null`, thiếu khoá, rỗng, không phải chuỗi hoặc giá trị khác THEN THE SYSTEM SHALL ghi tên thẻ "Phương án {rank}".
- AC-T156-3 (AC-AI-20.4): WHEN người dùng bấm "Chọn" trên một phương án có `pace` THE SYSTEM SHALL hỏi "Chọn “{tên nhịp}”?".
- AC-T156-4: WHILE thẻ đang mở, `isIncomplete = true` và `isOverBudget = false` THE SYSTEM SHALL hiện "Phần đã tính nằm trong ngân sách".
- AC-T156-5: WHILE `isOverBudget = true` THE SYSTEM SHALL chỉ hiện "Vượt ngân sách của bạn {X}" và không hiện "Phần đã tính nằm trong ngân sách".
- AC-T156-6: THE SYSTEM SHALL hiện các thẻ theo `rank` tăng dần, kể cả khi thứ tự đó khác `packed` → `balanced` → `relaxed`.

## 10. Test Cases

Cỡ M (rule 11): được gộp test và mã vào một commit `feat(TASK-156)`, nhưng viết test trước và thấy đỏ trước khi sửa mã. Dữ liệu theo contract v0.14 §3.2, §5.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T156-1 | Mapper: `pace` = `packed`; `balanced`; `relaxed` | `name` = "Khám phá nhiều" · "Vừa phải" · "Thong thả" | SP-02 |
| TC-T156-2 | Mapper, `rank = 2`: `pace = null`; không có khoá `pace`; `""`; `"PACKED"`; `"slow"` | Cả năm: `name` = "Phương án 2" | SP-02 |
| TC-T156-3 | DTO: JSON có `"pace": 5` (số), các field khác hợp lệ | Đọc được phương án, `name` = "Phương án {rank}", không ném lỗi | — |
| TC-T156-4 | Mapper: `kind = alternative`, `pace = null` | `isAlternative == true`, `name` = "Phương án 1" | — |
| TC-T156-5 | Widget RD-62, ba phương án `rank` 1, 2, 3 với `pace` `packed`, `balanced`, `relaxed`; bấm "Chọn" ở thẻ đầu | Ba tên đúng thứ tự trên màn; hộp thoại "Chọn “Khám phá nhiều”?" | SP-02 |
| TC-T156-6 | Widget, thẻ mở: (a) `isIncomplete = true`, `isOverBudget = false`; (b) `isIncomplete = true`, `isOverBudget = true`, `overBudgetVnd = 500000`; (c) `isIncomplete = false`, `isOverBudget = false` | (a) có "Phần đã tính nằm trong ngân sách" · (b) có "Vượt ngân sách của bạn 500.000 đ", không có câu (a) · (c) không có cả hai | SP-02 |
| TC-T156-7 | Bộ cũ: `test/features/itinerary_options/options_screen_remote_test.dart` (đang tải, rỗng/410, lỗi, mất mạng), `option_cost_and_stay_test.dart`, `options_artboard_test.dart`, `options_redo_test.dart`, `plan_option_mapper_test.dart` | Xanh. Ca cũ dữ liệu không có `pace` vẫn thấy "Phương án {rank}" | SP-02 |
| TC-T156-8 | Staging, thêm một ca vào `test/staging/plan_options_staging_test.dart`, dùng lượt có sẵn `STAGING_PLAN_JOB_ID` như các ca cũ. Lượt phải tạo **sau** khi TASK-140 lên staging (B-30 đóng); không truyền biến thì tự bỏ qua như rule 05 | Mỗi phương án `valid` có khoá `pace` với giá trị thuộc ba giá trị, không trùng nhau, `rank` liên tục từ 1; app đọc ra đúng tên nhịp. Lượt tạo trước TASK-140 có `pace = null`, không dùng cho ca này | — |
| TC-T156-9 | Widget, 360×800 và 430×932, chữ 130%, thẻ `pace = packed` mở với dòng (a) của TC-T156-6 | Tên "Khám phá nhiều" không bị cắt, dòng mới không tràn; trình đọc màn hình đọc "Khám phá nhiều" | — |
| TC-T156-10 | Widget, máy chủ trả `rank` 1 `relaxed`, `rank` 2 `packed` | Thẻ đầu "Thong thả", thẻ hai "Khám phá nhiều" (không sắp lại) | — |

**Map TEST_PLAN:** SP-02 đã ghi tên nhịp và thứ tự nhịp đi; phiếu này không cần sửa TEST_PLAN.

## 11. Giả định & Câu hỏi mở

- **A1 — Không có câu "Trong ngân sách".** CR-015 §5.6 viết "mỗi phương án hiện: trong ngân sách hoặc vượt bao nhiêu". Design RD-62 chỉ ghi dòng vượt "Ẩn khi không vượt", và chỉ thêm "Phần đã tính nằm trong ngân sách" khi có khoản thiếu. Phiếu theo design (rule 08). Muốn thêm câu cho trường hợp ước tính đủ thì sửa design trước (`design(rd-62)`), rồi mới sửa phiếu.
- **A2 — Kiểu dòng mới.** Dùng chung kiểu `_warning` với icon thông tin như dòng "Ước tính chưa đủ"; design không quy định icon. Người review mã không tính là lệch design.
- **A3 — Phương án cũ.** Phương án chờ chọn tạo trước khi TASK-140 lên staging có `pace = null`; người dùng thấy "Phương án {rank}" tới khi lên lịch lại. Không cần báo gì thêm.
- **A4 — Thứ tự.** Contract để máy chủ chịu thứ tự; app không kiểm `rank` khớp nhịp (FR-T156-5).
- **A5 — Ghi chú design cũ.** "Ghi chú" dòng đầu của page RD-62 còn ghi CR-015 "chờ Sang duyệt"; Sang đã duyệt 28/12 (PR #187). Không chặn phiếu.
- Không có field nào thiếu so với contract; không cần ESCALATION.

## 12. Files to Create/Modify

- `lib/features/itinerary_options/data/dto/plan_option_dto.dart` — sửa
- `lib/features/itinerary_options/data/dto/plan_option_dto.freezed.dart` — sửa (sinh lại)
- `lib/features/itinerary_options/data/dto/plan_option_dto.g.dart` — sửa (sinh lại)
- `lib/features/itinerary_options/data/plan_option_mapper.dart` — sửa
- `lib/features/itinerary_options/presentation/options_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa (ba tên nhịp, "Phần đã tính nằm trong ngân sách")
- `test/features/itinerary_options/plan_option_mapper_test.dart` — sửa
- `test/features/itinerary_options/option_pace_test.dart` — tạo mới
- `test/staging/plan_options_staging_test.dart` — sửa

## Kết quả `task-collision.sh`

`TASKS_DIR=<travel-spec>/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-156`, 28/12/2026, nhánh `app/spec/task-156-rd-62-nhip-di`:

```
# File TASK-156 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-034 TASK-040 TASK-042 TASK-082 TASK-083 TASK-084 TASK-085 TASK-099 TASK-100 TASK-101 TASK-102 TASK-103 TASK-120 TASK-123 TASK-149 TASK-152 TASK-153 TASK-155 TASK-156
- lib/features/itinerary_options/presentation/options_screen.dart → TASK-051 TASK-085 TASK-156
- test/features/itinerary_options/plan_option_mapper_test.dart → TASK-097 TASK-156
- lib/features/itinerary_options/data/plan_option_mapper.dart → TASK-097 TASK-156
- lib/features/itinerary_options/data/dto/plan_option_dto.g.dart → TASK-097 TASK-156
- lib/features/itinerary_options/data/dto/plan_option_dto.freezed.dart → TASK-097 TASK-156
- lib/features/itinerary_options/data/dto/plan_option_dto.dart → TASK-097 TASK-156
```

Phiếu chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (kiểm `git log origin/main -E --grep="(feat|fix)\(TASK-NNN"`, 28/12): TASK-030, 034, 040, 042, 149, 152, 153, 155 — chỉ đụng `strings.dart`. TASK-051, 085, 097 đã có mã ở `main`, nên `options_screen.dart`, `plan_option_mapper.dart`, `plan_option_dto*.dart` và test mapper không còn đụng phiếu đang mở.
