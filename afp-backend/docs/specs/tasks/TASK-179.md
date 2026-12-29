# TASK-179: Tạo lại lịch khi có nơi tự thêm
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 phiên làm việc
**Chain**: CH-169-them-noi (3/5): 169 → 170 → 179 → 171 → 172
**Dependencies**: TASK-170 (blocks) — bảng và cách dựng `Place` của nơi tự thêm · `itinerary-api.md` v0.20 §2.1, 3.11 (contract, PR travel-spec 222)
**Parallel**: no — `evals/README.md` với TASK-178, hai phần khác nhau. Không trùng file với TASK-171 nên hai phiếu làm song song được (kiểm bằng `task-collision.sh` 29/12/2026; phiếu đã merge không kể)

> Viết 29/12/2026, tách từ dòng 2 và 3 của CR-019 §5.8 để TASK-170, TASK-171 không vượt 8 giờ.

## 1. Mục đích & Phạm vi
Ví dụ: chuyến Đà Nẵng, Hội An. "Nhà cô Ba" ở ngày 2 lúc 18:00–19:30. Người dùng bấm tạo lại lịch. "Nhà cô Ba" phải còn nguyên ở mọi phương án, và AI chỉ được biết ngày 2 bận lúc 18:00–19:30.

Hiện nay hoạt động giữ lại phải có trong dữ liệu địa điểm chung, không có thì báo không tạo được phương án. Hoạt động giữ lại cũng được gửi AI kèm tên.

**In-scope:** đưa nơi tự thêm qua bước tạo lại; chia ngày cho điểm đến; che dữ liệu gửi AI tạo lịch; eval.

**Out-of-scope:** đổi câu lệnh `plan-options`; La Cà (TASK-171); luật chọn nơi có sẵn, chấm điểm, nhịp đi.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-30 (AC-F30.1, F30.6) · F-GD1-28 (AC-F28.12) | |
| BRD | R-01 · R-06 · BRULE-ATP-12 · BRULE-ATP-15 | AI vẫn chỉ chọn nơi có sẵn |
| PRD hệ | FR-BE-35 (AC-BE-35.9) · FR-BE-60 (AC-BE-60.1, 60.3) · FR-AI-02 (AC-AI-02.8) | |
| CR | CR-019 §5.3, 5.5 | |
| ADR | ADR-E02 · ADR-E03 | Không có quyết định mới |
| Contract | `itinerary-api.md` v0.20 §2.1, 3.11, 3.14 | |
| Design (consumer) | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` | App không đổi |
| Rule | `07-ai-project.md` | AI đề xuất, code quyết |

## 3. Yêu cầu chức năng
- **FR-T179-1 — Giữ nguyên nơi tự thêm.** Đang cố định hoặc đã sửa tay thì mọi phương án có đúng nơi, ngày, giờ đó.
- **FR-T179-2 — Chia ngày không vướng nơi tự thêm** (§6.1).
- **FR-T179-3 — AI chỉ thấy khoảng giờ bận** (§6.2).
- **FR-T179-4 — Không lẫn vào dữ liệu chọn.** Nơi tự thêm không vào danh sách ứng viên, xếp hạng quán ăn, chỗ ở, nơi thay thế.
- **FR-T179-5 — Eval kiểm phần riêng tư** (§10).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái của lượt tạo không đổi.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint. Trong `PlanOption`, nơi tự thêm là `Place` theo `place-api.md` §3.8.

Dữ liệu gửi AI, mỗi mục `retained`:

| Trường | Nơi có sẵn | Nơi tự thêm |
|---|---|---|
| `dayIndex`, `date`, `startTime`, `endTime` | Như nay | Như nay |
| `placeId` | Mã ngắn | `null` |
| `label` (mới) | Không gửi | "Nơi tự thêm" |

Schema đầu ra của AI không đổi.

## 5b. Data model & Migration
Không có migration. `plan_option.snapshot` có tên và toạ độ nơi tự thêm vì App cần hiện; dòng này mất khi chọn, tạo lại hoặc xoá chuyến. `generation_run` chỉ lưu id và đầu ra thô của AI nên không có tên.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Chia ngày
Hiện nay mỗi hoạt động giữ lại buộc ngày đó thuộc điểm đến của nó. Với nơi tự thêm thì buộc nhẹ hơn:

| Tình huống | Ngày đó |
|---|---|
| Chỉ có "Nhà cô Ba", trước ở ngày Đà Nẵng | Ưu tiên Đà Nẵng |
| Có "Nhà cô Ba" và Chùa Cầu được giữ | Hội An, theo nơi có sẵn |
| Đà Nẵng đã bỏ khỏi chuyến | Nơi tự thêm không buộc |
| Buộc theo nơi tự thêm thì không chia được ngày | Nơi tự thêm không buộc |

Cách làm: chia với ràng buộc của nơi có sẵn trước. Rồi thử thêm ràng buộc của từng ngày có nơi tự thêm, theo thứ tự ngày; ràng buộc nào làm không chia được thì bỏ. Kết quả vì vậy luôn giống nhau với cùng đầu vào.

Vẫn báo `PLANNER_NO_OPTION` như nay khi: nơi giữ lại nằm ngoài ngày của chuyến; hai nơi có sẵn ở hai điểm đến trong cùng ngày; nơi có sẵn không còn trong dữ liệu.

`place.destinationId` trong phương án là điểm đến của ngày sau khi chia.

### 6.2 AI và code
**AI đề xuất:** nơi có sẵn cho phần giờ còn trống. **Code quyết:** ngày nào của điểm đến nào, giờ, chặng, hợp lệ hay không, và tự đặt nơi tự thêm vào mọi phương án.

- Danh sách ứng viên gửi AI không có nơi tự thêm.
- `PlanPipeline` đang dùng một bảng `candidates` cho cả hai việc: chọn nơi và tra nơi theo id. Phải tách: bảng để **chọn** chỉ có nơi có sẵn; bảng để **tra** (chặng, toạ độ, thứ tự trong ngày, giá, kiểm hợp lệ) có thêm nơi tự thêm. Sót một chỗ tra thì lượt tạo lỗi, nên TC-01 phải chạy cả đường có tuyến thật giả lập lẫn đường ước tính.
- Câu lệnh v13 đã dặn khoảng giờ trong `retained` là đã bị chiếm và hệ thống tự thêm các mục này, nên không đổi câu lệnh. Không có nơi tự thêm thì dữ liệu gửi AI giống hệt trước phiếu này.
- AI trả về mã lạ hoặc nhãn "Nơi tự thêm" thì bị loại như ID lạ.
- Hai lời gọi bổ sung (phương án giống nhau, thiếu nơi) dùng cùng dữ liệu đã che.
- `GeminiPlannerModel` báo lỗi khi gặp id không có mã. Giữ lưới này: nơi tự thêm lọt qua bằng id thì lượt tạo hỏng chứ không lộ.

### 6.3 Biên
| Trường hợp | Kết quả |
|---|---|
| Nơi tự thêm không toạ độ | Chặng trước và sau là `unknown`, phương án vẫn hợp lệ |
| Nơi ghim | Tính chặng bằng toạ độ, không lưu đệm (TASK-170) |
| Giờ mở cửa chưa biết | Không có cảnh báo `opening_hours_unknown` |
| `type = dining` vào giờ trưa | Không tính là quán của bữa trưa; `diningOptions` như thường |
| Cả ngày chỉ có nơi tự thêm | Như ngày có nơi giữ lại hiện nay |
| Người dùng bỏ khỏi lịch lúc đang tạo | Phương án theo lịch lúc bấm tạo, như nay |
| Đang ở "Chưa xếp giờ" | Không gửi AI, không vào phương án |

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLANNER_NO_OPTION` | 200, trong `failure` | Đã có | Đã có | Không bao giờ vì nơi tự thêm sai điểm đến |

## 8. NFR liên quan
NFR-AI-02: không gửi thêm dữ liệu cá nhân. Nhật ký chỉ có id. Thời gian tạo không đổi đáng kể: thử lại phép chia ngày không gọi mạng.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T179-1** — WHEN tạo lại lịch có nơi tự thêm đã sửa tay hoặc cố định, THE SYSTEM SHALL giữ đúng nơi, ngày, giờ ở mọi phương án.
- [ ] **AC-T179-2** — WHEN chia ngày, THE SYSTEM SHALL theo bảng §6.1 và không báo `PLANNER_NO_OPTION` vì nơi tự thêm sai điểm đến.
- [ ] **AC-T179-3** — WHEN gọi AI, THE SYSTEM SHALL không gửi tên, địa chỉ, toạ độ, id của nơi tự thêm; chỉ gửi khoảng giờ và nhãn chung.
- [ ] **AC-T179-4** — THE SYSTEM SHALL không đưa nơi tự thêm vào ứng viên, `diningOptions`, `lodgingOptions`.
- [ ] **AC-T179-5** — WHILE lịch không có nơi tự thêm, THE SYSTEM SHALL gửi AI dữ liệu giống hệt trước phiếu này.
- [ ] **AC-T179-6** — WHEN chọn một phương án có nơi tự thêm, THE SYSTEM SHALL trả lịch có nơi đó với `id` cũ.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlanPipelineTest` | Giữ một nơi ghim, một nơi tự gõ | Mọi phương án có đủ hai nơi đúng giờ, không cảnh báo giờ mở cửa |
| TC-02 | Unit `PlanPipelineTest` | Bốn dòng của bảng §6.1 | Đúng điểm đến từng ngày, có phương án |
| TC-03 | Unit `PlanPipelineTest` | Nơi tự thêm ngoài ngày của chuyến | `PLANNER_NO_OPTION` như nay |
| TC-04 | Unit `PlanPipelineTest` | Nơi tự thêm loại `dining`, `lodging` | Không có trong ứng viên, quán, chỗ ở |
| TC-05 | Unit `GeminiPlannerModelTest` | Yêu cầu có nơi tự thêm; không có | `placeId` null và `label`; JSON không đổi một ký tự |
| TC-06 | Eval tất định `PlanPipelineEvalTest`, `eval-own-place.json` | Tên "Nhà cô Ba", địa chỉ, toạ độ riêng; tạo lại, có gọi AI lần hai | Mọi yêu cầu gửi AI không chứa ba giá trị đó và id của nơi; phương án vẫn có nơi đó |
| TC-07 | Eval tất định, cùng tệp | AI trả nhãn "Nơi tự thêm" như một nơi | Bị loại, phương án còn lại hợp lệ |
| TC-08 | Tích hợp `RegenerateCustomPlaceIT` | Tạo lại rồi chọn; thu nhật ký | Nơi còn, `id` cũ; nhật ký, `generation_run` không có tên, toạ độ |

Dự kiến không giá trị mong đợi nào của test cũ phải đổi: `RetainedActivity`, `Retained` giữ hàm dựng cũ. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Map TEST_PLAN:** SP-01 · SP-11 · eval tất định của bộ tạo phương án

## 11. Giả định & Câu hỏi mở
- **Q1 — Có thử một lượt bằng Gemini thật không?** Đề xuất: tạo lại một chuyến có nơi tự thêm, một lượt, trước khi merge, để biết Gemini hiểu mục `retained` không có `placeId`. Có tốn phí nên hỏi Bình ngay trước khi chạy. Phần tất định không trả lời được câu này.
- **A1 — Nơi tự thêm bị App gửi `isManuallyEdited = false` và không cố định** thì tạo lại sẽ bỏ, như mọi hoạt động khác.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/application/PlannerItineraryAdapter.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/RetainedActivity.java` — sửa (kèm `Place` khi là nơi tự thêm)
- `src/main/java/com/aitravelplanner/planner/domain/PlanValidator.java` — sửa (bỏ cảnh báo giờ mở cửa)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanJobRunner.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/PlannerModel.java` — sửa (`Retained`)
- `src/main/java/com/aitravelplanner/integrations/ai/GeminiPlannerModel.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/ai/MockPlannerModel.java` — sửa (`placeId` null)
- `evals/fixtures/planner/eval-own-place.json` — tạo mới
- `evals/README.md` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PipelineFixtures.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineTest.java` — sửa
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/integrations/ai/GeminiPlannerModelTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/RegenerateCustomPlaceIT.java` — tạo mới
