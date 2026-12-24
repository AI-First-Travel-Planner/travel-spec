# TASK-097: RD-63e — Chi phí, chỗ ở và quán ăn của phương án đang xem

**Complexity**: S (ngân sách task-write) · quy trình cỡ L (rule 11) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-095-chi-phi-cho-o-quan-an (3/3): TASK-095 màn chi phí của lịch đã lưu → TASK-096 chỗ ở, quán ăn của lịch đã lưu → **TASK-097 cả hai phần cho phương án đang xem**
**Dependencies**: TASK-095 (blocks) — dùng model, DTO chi phí và thân màn RD-64 · TASK-096 (blocks) — dùng model, DTO, mục và tấm chỗ ở, quán ăn · `itinerary-api.md` v0.11 §2.4, §3.2, §3.3, §3.7, §3.8 (contract, đã ký, backend `47385e4` đã chạy) — test dùng adapter HTTP giả · TASK-085 (file) — PR #79 đang mở, cùng sửa `lib/core/models/models.dart`, `lib/features/itinerary/presentation/detail_screen.dart`; làm sau khi PR #79 merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-097` (25/12) ra, với phiếu chưa merge: `lib/features/itinerary/presentation/day_plan_view.dart` (030, 034, 039, 086, 088, 095, 096) · `lib/core/models/models.dart` (085, 096) · `lib/features/itinerary/presentation/detail_screen.dart` (085) · `lib/core/shared/trip_cost/presentation/cost_estimate_view.dart`, `lib/features/itinerary/presentation/cost_estimate_screen.dart` (095). Phần còn lại chỉ trùng phiếu đã merge (028, 029, 032, 051, 052). Còn dep `blocks` TASK-095, TASK-096
**Trạng thái**: Đã duyệt, chờ merge PR spec. Sang chốt 24/12 ba điểm ở TASK-095 §11. Sang duyệt phiếu 25/12. Quy trình **cỡ L** (rule 11: chạm luồng tạo chuyến đi, coverage ≥85%, đo tay trên phần sửa vì `check-coverage.sh` không đo riêng `itinerary_options`): `/task-review` PASS (25/12, lần 3) → `/implement-task`, commit `test(` đỏ tách trước `feat(` → agent `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Trước khi chọn một phương án, người dùng mới thấy tổng tiền. Phiếu này cho xem tiền chia theo nhóm, chỗ ở và quán ăn của phương án đó, bằng đúng các phần đã dựng cho lịch đã lưu.

**Trong phạm vi**
1. Đọc `categories[]`, `budgetVnd`, `diningOptions[]`, `lodgingOptions[]` của phương án.
2. Nút "Chi phí ước tính" trên thanh trên của RD-63e, mở RD-64 của phương án.
3. Mục "Ăn uống trong ngày", dòng "Đêm" và hai tấm ở RD-63e.

**Ngoài phạm vi**
- Đổi thẻ so sánh ở RD-62.
- Sửa ngân sách, số người từ phương án: đổi thông tin chuyến lúc này ảnh hưởng tới phương án đang chờ chọn (R-04.5, RD-31l), nên RD-64 của phương án chỉ xem.
- "Nhờ AI tiết kiệm hơn", đổi quán, đổi chỗ ở: như TASK-095, TASK-096.
- `legs[]`, `warnings[]`, `unscheduledSuggestions[]` của phương án.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-33: AC-LT-33.2 (một phần), 33.3 (nhãn), 33.4 (phần ghi trong hay vượt) · FR-LT-29: AC-LT-29.1 (phần xem) · FR-AI-20: AC-AI-20.2 (số khớp với RD-62) · BR-01 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.6 | F-20, F-29, F-33 |
| USERFLOW v1.2 | UF-05: RD-63e, RD-64 |
| Design | `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (phương án đang xem) · `specs/afp-design/app/pages/rd-64-chi-phi-uoc-tinh.md` · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh@states.png`, `specs/afp-design/app/exports/screens/rd-64-chi-phi-uoc-tinh@states.png` |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.4, §3.2, §3.3, §3.7, §3.8 · `registry.md` |
| Backend thật | `travel-backend` `47385e4`: `PlanOptionService`, `PlanOptionSnapshotFactory` |
| ADR | ADR-E01 (Flutter) |
| Chain | Dùng lại phần của TASK-095, TASK-096; không chép mã |

## 3. Yêu cầu chức năng

**FR-T097-1: Đọc thêm từ phương án.** Dùng DTO và mapper chung của TASK-095, TASK-096. Các field thẻ RD-62 đang dùng giữ nguyên kết quả. `CostEstimateDto` cũ trong `plan_option_dto.dart` bị xoá, thay bằng DTO chung. Chỗ ở ghép theo `days[].destinationId`; ngày cuối để `null`.

**FR-T097-2: RD-64 của phương án.** Thanh trên của RD-63e có nút "Chi phí ước tính". Màn hiện như TASK-095, không có nút sửa ngân sách; dòng "Tạm tính 1 người" chỉ là nhãn, không chạm được. Tổng tiền bằng đúng số trên thẻ RD-62. Màn đọc dữ liệu đã có, không gọi mạng.

**FR-T097-3: Chỗ ở, quán ăn.** RD-63e hiện mục, dòng "Đêm" và hai tấm như TASK-096 FR-T096-2 → 4.

**FR-T097-4: Không lọt sang lịch cục bộ.** Chọn phương án xong, `savePlan` chép các ngày kèm quán, chỗ ở vào chuyến cục bộ. Mở chuyến đó qua `ItineraryScreen(trip:)` thì không hiện mục quán và dòng "Đêm" (luật `serverBacked` ở TASK-096 FR-T096-2).

## 4. Giao diện & Trạng thái

Màn: RD-63e và RD-64. Component như TASK-095, TASK-096.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải, lỗi, mất mạng | Thuộc RD-62: chỉ mở được RD-63e khi đã có phương án | "Thử lại" ở RD-62 |
| Rỗng | Không có quán thì ẩn mục; không có chỗ ở thì "Chỗ ở: chưa xác định" | Không |
| Có dữ liệu | Theo mục 3 | Xem chi phí, mở tấm |

## 5. Giao diện tích hợp & Dữ liệu

Không có route mới. `GET /api/app/v1/planner/plan-jobs/{jobId}/options` (§2.4): path `jobId` UUIDv7 bắt buộc, header `Authorization` do interceptor gắn, không body. Phản hồi `{ success, data: PlanOption[], pagination }`; phần đọc thêm:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `days[].destinationId` | UUIDv7 | — | Ghép chỗ ở |
| `days[].diningOptions[]` | `DiningOption[]` | — | TASK-096 §5 |
| `lodgingOptions[]` | `LodgingOptions[]` | — | TASK-096 §5 |
| `costEstimate.budgetVnd` | integer | — | Ngân sách, phần còn lại |
| `costEstimate.categories[]` | mảng | `amountVnd`, `updatedAt` ✔ | TASK-095 §5 |

Các field `costEstimate` còn lại đã đọc ở TASK-022.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Các luật thiếu dữ liệu, nhãn, thứ tự: theo TASK-095 §6, TASK-096 §6.
2. Phản hồi thiếu `categories`, `diningOptions` hoặc `lodgingOptions` thì phương án vẫn dùng được: nhóm và danh sách rỗng, tổng tiền còn nguyên.
3. Chi phí của phương án là số lúc tạo; sau khi chọn, lịch đã lưu tính lại theo thông tin hiện tại nên có thể khác. Không so hai số.
4. Không log số tiền, tên nơi (NFR-02). Không thêm dữ liệu giả vào `lib/`.

## 7. Xử lý lỗi

Không thêm lỗi mới. `PLANNER_JOB_NOT_COMPLETED` (409), `PLANNER_OPTIONS_DISCARDED` (410) và lỗi mạng xử lý ở RD-62 như TASK-022 §7, dùng `messageVi`, `messageEn` của phản hồi.

## 8. NFR liên quan

- NFR-10: mục 4. NFR-02: §6 luật 4.
- Nút trên thanh trên có vùng chạm ≥48dp và nhãn đọc "Chi phí ước tính"; cỡ chữ 130% không vỡ.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng chạm "Chi phí ước tính" ở phương án đang xem THE SYSTEM SHALL mở RD-64 với các nhóm của đúng phương án đó, tổng bằng số trên thẻ RD-62, không gọi mạng.
- AC-02: WHILE xem chi phí của phương án THE SYSTEM SHALL không có lối sửa ngân sách, số người.
- AC-03: WHEN phương án có quán ăn, chỗ ở THE SYSTEM SHALL hiện chúng ở RD-63e như lịch đã lưu.
- AC-04: IF phản hồi thiếu `categories`, `diningOptions` hoặc `lodgingOptions` THEN THE SYSTEM SHALL vẫn hiện phương án và tổng tiền.
- AC-05: WHEN chuyến cục bộ vừa nhận phương án được mở lại THE SYSTEM SHALL không hiện quán và chỗ ở của phương án đó.

## 10. Test Cases

Viết test trước theo TDD. Các ca cũ của TASK-022 ở `plan_option_mapper_test.dart` giữ nguyên giá trị.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, data | Phương án có `costEstimate` theo ví dụ contract §3.8, 3 quán ngày 1, chỗ ở của một điểm đến, 3 ngày | Tổng 6.237.000, sáu nhóm; ngày 1, 2 có chỗ ở, ngày 3 không; quán đúng thứ tự | AC-01, 03 |
| TC-02 | unit, data | Phương án thiếu cả ba khoá | Vẫn đọc được, tổng còn nguyên, nhóm và danh sách rỗng | AC-04 |
| TC-03 | widget | Mở phương án 2 từ RD-62, chạm "Chi phí ước tính" | Tổng bằng thẻ 2; không có "Sửa ngân sách"; số lần gọi mạng không tăng | AC-01, 02 |
| TC-04 | widget | `isTravelerCountAssumed = true` | "Tạm tính 1 người", chạm không mở gì | AC-02 |
| TC-05 | widget | RD-63e có quán, chỗ ở; đổi ngày; mở hai tấm | Mục, dòng "Đêm" theo ngày; tấm chỉ xem | AC-03 |
| TC-06 | widget | `savePlan` một phương án có quán, chỗ ở rồi mở `ItineraryScreen(trip:)` | Có các nơi trong ngày; không có mục quán, dòng "Đêm" | AC-05 |

**Map TEST_PLAN:** đi kèm SP-16 của TASK-095, thêm bước xem chi phí ở phương án trước khi chọn. Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Đã chốt:** Q1 → Q3 ở TASK-095 §11 (Sang, 24/12).
- **A1:** RD-64 của phương án chỉ xem, vì sửa thông tin chuyến lúc còn phương án chờ chọn có luồng cảnh báo riêng (R-04.5, RD-31l). Sang duyệt 25/12.
- **A2:** design thay nút La Cà và ba chấm bằng nút "Chi phí ước tính" ở phương án đang xem; hiện màn chưa có nút nào ở chỗ đó, nên chỉ thêm.

## 12. Files to Create/Modify

- `lib/core/models/models.dart` — sửa (`PlanOption` thêm chi phí chi tiết)
- `lib/features/itinerary_options/data/dto/plan_option_dto.dart` — sửa
- `lib/features/itinerary_options/data/dto/plan_option_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary_options/data/dto/plan_option_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary_options/data/plan_option_mapper.dart` — sửa
- `lib/core/shared/trip_cost/presentation/cost_estimate_view.dart` — sửa (chế độ chỉ xem)
- `lib/features/itinerary/presentation/cost_estimate_screen.dart` — sửa (mở với chi phí có sẵn)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (nút trên thanh trên)
- `lib/features/itinerary/presentation/detail_screen.dart` — sửa
- `test/features/itinerary_options/plan_option_mapper_test.dart` — sửa (thêm TC-01, 02)
- `test/features/itinerary_options/option_cost_and_stay_test.dart` — tạo mới (TC-03 → 06)

Tổng 11 file. Journal không tính.
