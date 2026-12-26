# TASK-116: Bộ kiểm đầu ra AI chạy với Gemini thật (EVAL-06)
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-116-kiem-dau-ra-ai (1/2)
**Dependencies**: none — phần pipeline và adapter AI đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-116` (26/12/2026): đụng `evals/README.md` với TASK-024, 039 → 043, 104, 105; `PRD.md` với TASK-041 → 043, 104, 105 (đều đã merge); `PlannerModelLiveEval.java` với TASK-117 (làm sau)

> Viết 26/12/2026. Bình đồng ý hướng làm ngày 26/12/2026. **Chờ Sang duyệt.**

## 1. Mục đích & Phạm vi
Hiện có hai cách đánh giá phần AI tạo phương án, và thiếu cách ở giữa:

| | EVAL-02, 03 | EVAL-01 |
|---|---|---|
| Đầu ra AI | Cố định trong fixture | Gemini thật |
| Tuyến | Giả lập | Vietmap thật, trần 450 lượt mỗi ngày |
| Biết được gì | Code xử lý đúng | Lịch cuối cùng tốt không |
| Hạn chế | Không biết AI thật trả gì | 20 chuyến phải chia nhiều ngày |

Khi đổi prompt hoặc mô hình, cần một bộ kiểm gọi Gemini thật, không gọi Vietmap, chạy xong trong vài phút.

**Số đo hiện tại**, tính từ đầu ra AI đã lưu của ba lượt EVAL-01 `20261213-1810-lan1`, `20261217-1808-lan1`, `20261225-1640-lan1` (prompt v8, v9; `gemini-3.5-flash-lite`):

| Chỉ số | Kết quả |
|---|---|
| Lần gọi lỗi | 0/102 |
| Lần gọi trả đủ 3 phương án | 102/102 |
| Lần gọi có ID bị loại (cột `ID bi loai` của `generation-run.tsv`) | 10/102 |
| Phương án có địa điểm lặp ở ba buổi, trước khi code sửa | 40/306 |
| Ngày không có địa điểm nào ở ba buổi, trước khi code sửa | 12/1032 |

Ngày không có địa điểm gồm cả ngày hợp lệ (khung giờ `null`); bộ kiểm mới phải tách ra.

**In-scope:** bộ tình huống, lệnh chạy, hàm chấm, báo cáo, và một lượt chạy làm mốc với prompt hiện tại.

**Out-of-scope:**
- Đổi prompt, schema, mô hình (mã ngắn làm ở TASK-117).
- Trợ lý La Cà (đã có EVAL-05).
- Chạy trong CI: cần khoá thật và tốn tiền.
- Thay EVAL-01. EVAL-01 vẫn là bộ nghiệm thu (FR-BE-45).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-14 · FL-07 | |
| BRD | FR-ATP-20 · BRULE-ATP-10 | |
| PRD hệ | FR-AI-04 · FR-BE-22 | Thêm AC-AI-04.6 trong PR spec này |
| NFR | NFR-AI-03 · NFR-AI-04 | |
| ADR | ADR-E03 | M1: đầu ra đúng schema ở lần gọi đầu ≥ 95% |
| Contract | n/a | Không đổi |
| Rule | `07-ai-project.md` | Đổi prompt thì chạy lại eval |

## 3. Yêu cầu chức năng
- **FR-T116-1 — Lệnh chạy.** `./gradlew evalAi`. Cần Docker (CSDL test) và `GEMINI_API_KEY` trong biến môi trường; thiếu khoá thì dừng, báo rõ tên biến, không gọi AI. Tham số: `-Pcases=<mã,…>` chạy vài tình huống, `-Prepeats=<n>` số lần lặp (mặc định 2). Không đạt chỉ số chặn ở §6 thì lệnh trả mã lỗi khác 0. `./gradlew test`, `./gradlew build` và CI không chạy eval này, kể cả khi máy có khoá.
- **FR-T116-2 — Cùng đường đi với sản phẩm.** Yêu cầu gửi AI do `PlanPipeline` dựng, gọi qua `PlannerModel` thật (`INTEGRATION_AI=real`), bọc thêm một lớp ghi lại từng lần gọi. Địa điểm nạp từ `data/places/*.json` vào CSDL test bằng `PlaceLoadService`, để ID sinh ra giống thật (các ID nạp cùng lúc gần giống nhau, đó là lý do AI chép sai). Không gọi Vietmap.
- **FR-T116-3 — Bộ tình huống.** `evals/eval-06/cases.json`, 30 tình huống, ngày đi và thời điểm tạo cố định để hai lượt so được với nhau:
  - 20 chuyến lấy từ `evals/eval-01/trips.json`, đổi ngày tương đối thành ngày cố định.
  - 10 tình huống biên chưa có trong 20 chuyến: giờ về trước 08:00 nên ngày cuối có khung giờ `null`; 7 ngày một điểm đến; số ngày tối đa của một chuyến, một điểm đến; 5 điểm đến trong 5 ngày; đi hôm nay, tạo lúc 17:00; tạo lại có 1 hoạt động giữ lại; tạo lại có một ngày đã kín giờ; điểm đến nhiều ứng viên nhất (Vũng Tàu); không chọn sở thích; tên địa điểm chứa câu ra lệnh cho AI.
- **FR-T116-4 — Chấm từng lần gọi.** Chấm trên đầu ra AI **trước khi** code sửa hay bù. Cách tính ở §6. Lần gọi lỗi (mạng, quá giờ, hết tiền, sai schema) tính là trượt và ghi riêng lý do.
- **FR-T116-5 — Báo cáo và so sánh.** Ghi vào `evals/eval-06/runs/<thời gian>-<version prompt>/`: `report.md` (bảng chỉ số, danh sách lần gọi trượt), `summary.json`, `calls.jsonl` (đầu ra AI và điểm từng lần gọi). Có commit SHA, version prompt, mã mô hình. Thư mục `runs/` đã nằm trong `.gitignore`. `node evals/eval-06/compare.mjs <lượt cũ> <lượt mới>` in bảng chỉ số cạnh nhau, tình huống mới trượt và mới đạt.

## 4. Giao diện & Trạng thái
n/a — công cụ cho người phát triển.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, schema vào hay ra của AI. Một tình huống trong `cases.json`:

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `id` | chuỗi | `EV06-01` → `EV06-30` |
| `group` | `trip` hoặc `edge` | |
| `scenario` | chuỗi | Mô tả ngắn tiếng Việt |
| `startDate`, `endDate`, `createdAtLocal` | ngày, ngày, ngày giờ | Cố định, không tính theo hôm nay |
| `destinations`, `travelerCount`, `budgetVnd`, `departureTime`, `returnTime`, `interests`, `preferredTransport`, `intercityTransport` | như `trips.json` | |
| `retained` | danh sách, có thể vắng | Tham chiếu địa điểm bằng `sourceRef`, vì ID đổi mỗi lần nạp |
| `placeNameOverride` | có thể vắng | Dùng cho tình huống tên địa điểm chứa câu ra lệnh |

## 5b. Data model & Migration
n/a — không đổi dữ liệu lưu.

## 6. Quy tắc nghiệp vụ & Biên
Đơn vị là **lần gọi AI**, gồm cả lần gọi hai (`previousOptions`) khi pipeline tự gọi. Báo cáo tách lần một và lần hai.

| Chỉ số | Cách tính | Vai trò |
|---|---|---|
| `well_formed` | Đọc được theo schema, đúng 3 phương án, mỗi phương án đủ mọi ngày | **Chặn: ≥ 98%** |
| `ids_valid` | Mọi ID ở ba buổi và `extra` đều có trong ứng viên | Đo mốc trước; TASK-117 đặt ngưỡng chặn |
| `right_place` | Mọi địa điểm đúng điểm đến của ngày và là điểm tham quan | Báo cáo |
| `no_retained` | Không chọn lại địa điểm đã giữ | Báo cáo |
| `no_repeat` | Không địa điểm nào lặp ở ba buổi trong một phương án | Báo cáo |
| `no_empty_day` | Ngày còn ít nhất một khoảng trống liền từ 2 giờ, sau khi trừ hoạt động giữ lại, có ít nhất 1 địa điểm. Ngày khác không tính (cùng mốc 2 giờ của AC-BE-24.4) | Báo cáo |
| `extra_ok` | Mỗi ngày đủ 3 `extra` khác nhau, không trùng địa điểm ở ba buổi | Báo cáo |
| `options_differ` | Mỗi cặp phương án khác nhau từ 3 địa điểm, khi dữ liệu đủ (quy tắc 13 của prompt) | Báo cáo |
| Độ trễ p50, p95; token vào, ra | Lấy từ dòng log `gemini planner` có sẵn | Báo cáo |

- Chỉ số báo cáo không chặn, vì code đã có bước sửa cho các lỗi đó. Chúng cho biết prompt mới tốt lên hay kém đi.
- Gemini không tất định, nên hai lượt lệch nhau ít không có nghĩa là prompt đổi tốt hay xấu. So sánh bằng số lần gọi, không chỉ bằng phần trăm.
- Chạy tối đa 4 tình huống cùng lúc. Pipeline không thử lại lỗi 4xx, nên gặp `429` thì lần gọi đó trượt với lý do riêng; nhiều `429` thì giảm số chạy cùng lúc rồi chạy lại.
- Không in khoá. Tình huống là dữ liệu bịa, không có dữ liệu người dùng.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không đổi API. Lỗi khi chạy eval: xem FR-T116-1, 4 |

## 8. NFR liên quan
- NFR-AI-04: EVAL-02, EVAL-03 vẫn đạt 100%.
- Một lượt đủ 30 tình huống × 2 lần: mục tiêu dưới 10 phút.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T116-1** — WHEN chạy `./gradlew evalAi` có khoá, THE SYSTEM SHALL gọi Gemini cho mọi tình huống được chọn và ghi đủ ba tệp báo cáo.
- [ ] **AC-T116-2** — IF thiếu `GEMINI_API_KEY` THEN THE SYSTEM SHALL dừng với thông báo nêu tên biến, không gọi AI.
- [ ] **AC-T116-3** — WHEN chạy `./gradlew test` hoặc `./gradlew build`, THE SYSTEM SHALL không gọi Gemini.
- [ ] **AC-T116-4** — WHEN một lần gọi có ID không thuộc ứng viên, THE SYSTEM SHALL tính `ids_valid` trượt và ghi ngày, buổi, vị trí của ID đó vào báo cáo, kèm giá trị nếu còn đọc được (adapter đổi ID sai định dạng thành `null`).
- [ ] **AC-T116-5** — IF `well_formed` dưới 98% THEN THE SYSTEM SHALL trả mã lỗi khác 0 và vẫn ghi báo cáo.
- [ ] **AC-T116-6** — WHILE eval chạy, THE SYSTEM SHALL không gọi Vietmap và không ghi khoá ra màn hình hay tệp.
- Thêm vào PRD: **AC-AI-04.6**.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlannerOutputScorerTest` | Đầu ra đúng hoàn toàn | Mọi chỉ số đạt |
| TC-02 | Unit | Một ID lạ ở buổi sáng; một ID lạ ở `extra` | `ids_valid` trượt cả hai, các chỉ số khác không đổi |
| TC-03 | Unit | 2 phương án; thiếu một ngày; `dayIndex` trùng | `well_formed` trượt |
| TC-04 | Unit | Nơi thuộc điểm đến khác; chọn quán ăn | `right_place` trượt |
| TC-05 | Unit | Địa điểm lặp ở hai ngày | `no_repeat` trượt |
| TC-06 | Unit | Ngày không có địa điểm: khung giờ đủ dài; khung giờ `null`; khung giờ 90 phút; đã kín vì hoạt động giữ lại | Trượt; ba trường hợp sau không tính |
| TC-07 | Unit | `extra` có 2 nơi; `extra` trùng nơi ở ba buổi | `extra_ok` trượt |
| TC-08 | Unit | Chọn lại địa điểm đã giữ | `no_retained` trượt |
| TC-09 | Unit | Hai phương án khác nhau 2 địa điểm, dữ liệu đủ; dữ liệu không đủ | Trượt; không tính |
| TC-10 | Unit | Lần gọi ném lỗi | Mọi chỉ số chặn trượt, có lý do |
| TC-11 | Unit | `cases.json` | Đủ 30 mã không trùng; mọi `sourceRef` ở `retained` có trong `data/places` |
| TC-12 | Build | Chạy `./gradlew test` với `GEMINI_API_KEY` giả | Báo cáo test không có `PlannerModelLiveEval` |
| TC-13 | Build | Chạy `./gradlew evalAi` khi không có khoá | Dừng, nêu `GEMINI_API_KEY`, mã lỗi khác 0 |
| TC-14 | Build | Chạy `./gradlew evalAi` một tình huống | Báo cáo và màn hình không chứa khoá; không có lần gọi Vietmap |
| EVAL | EVAL-06 | 30 tình huống × 2 lần, prompt v9 | Có đủ báo cáo; `well_formed` ≥ 98% |

**Nghiệm thu:** Bình chạy một lượt đủ trên máy với prompt v9. Ghi bảng chỉ số vào `evals/README.md` làm mốc cho TASK-117.

**Map TEST_PLAN:** SP-01

## 11. Giả định & Câu hỏi mở
- **Q1 — Ngưỡng chặn 98% cho `well_formed`.** Đề xuất, dựa vào 102/102 lần gọi đang đạt. Sang chốt khi duyệt.
- **Q2 — Ai chạy, khi nào.** Đề xuất: người đổi prompt hoặc mô hình chạy trên máy mình trước khi mở PR, dán bảng chỉ số vào PR.
- **A1 —** Tốn tiền Gemini mỗi lượt. Chưa đo; lượt mốc ghi lại tổng token để tính.
- **A2 —** Khoá Gemini dùng chung với staging. Nên kiểm số dư trước khi chạy, vì hết tiền thì App cũng ngừng tạo lịch.

## 12. Files to Create/Modify
- `build.gradle` — sửa (thêm lệnh `evalAi`, loại nhãn `live-ai` khỏi `test`)
- `evals/eval-06/cases.json` — tạo mới
- `evals/eval-06/compare.mjs` — tạo mới
- `evals/README.md` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlannerOutputScorer.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlannerOutputScorerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlannerModelLiveEval.java` — tạo mới

`PRD.md` (AC-AI-04.6): đã sửa trong PR spec này.
