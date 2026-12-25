# TASK-095: RD-64 — Chi phí ước tính của lịch đã lưu

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-095-chi-phi-cho-o-quan-an (1/3): **TASK-095 màn chi phí của lịch đã lưu** → TASK-096 chỗ ở, quán ăn của lịch đã lưu → TASK-097 cả hai phần cho phương án đang xem
**Dependencies**: `itinerary-api.md` v0.11 §2.7, §3.8, §3.9 (contract, đã ký, backend `47385e4` đã chạy) — test dùng kho giả ở `test/` · TASK-088 (file) — cùng sửa DTO, mapper, domain lịch, `day_plan_view.dart`, tệp ARB; bên merge sau thì gộp · TASK-086 (file) — cùng sửa `day_plan_view.dart`, tệp ARB · TASK-085 (file) — PR #79 đang mở, cùng sửa `test/features/itinerary/presentation/itinerary_server_screen_test.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-095` (25/12) ra, với phiếu chưa merge: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035, 036, 037, 038, 039, 043, 044, 086, 087, 088, 096) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 034, 039, 086, 088, 096, 097) · `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart`, `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart`, `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (088, 096) · `lib/core/shared/trip_cost/presentation/cost_estimate_view.dart`, `lib/features/itinerary/presentation/cost_estimate_screen.dart` (097) · `test/features/itinerary/presentation/itinerary_server_screen_test.dart` (085). Phần còn lại chỉ trùng phiếu đã merge (028, 029, 032, 051, 052)
**Trạng thái**: Đã xong: mã đã vào `main` (travel-connect PR #93, `a53190e`). Sang chốt 24/12 ba điểm ở §11. Sang duyệt phiếu 25/12. Quy trình **cỡ L** (rule 11: vượt 12 file): `/task-review` PASS (25/12, lần 3) → `/implement-task`, commit `test(` đỏ tách trước `feat(` → agent `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Máy chủ đã tính chi phí của lịch đã lưu theo sáu nhóm, nhưng app chưa đọc. Mục "Chi phí ước tính" trong menu chuyến đang mở màn chờ. Phiếu này đọc số của máy chủ và dựng màn RD-64.

**Trong phạm vi**
1. Đọc `costEstimate` của lịch đã lưu, gồm `categories[]`.
2. Màn RD-64: tổng, ngân sách, thanh chia màu, sáu nhóm, nguồn.
3. Sửa ngân sách, số người bằng cách mở RD-31, quay lại thì đọc lại chi phí.

**Ngoài phạm vi**
- Phương án đang xem: TASK-097.
- Tấm "Ngân sách cả chuyến" (RD-64e), "Chuyến này mấy người?" (RD-64f): thay bằng RD-31 (§11 Q3).
- "Nhờ AI tiết kiệm hơn" (AC-LT-33.5): RD-65 chưa dựng, nên ẩn nút (§11 A2).
- Từng khoản trong nhóm và cách tính từng khoản: máy chủ chưa trả (§11 G1).
- Chuyến cục bộ trong `AppState`: menu vẫn mở màn chờ như hiện tại.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-33: AC-LT-33.1, 33.2 (một phần), 33.3, 33.4 (một phần) · BR-01 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.6 | F-33 (Must) |
| USERFLOW v1.2 | UF-05 · R-05.9 |
| Design | `specs/afp-design/app/pages/rd-64-chi-phi-uoc-tinh.md` · export `specs/afp-design/app/exports/screens/rd-64-chi-phi-uoc-tinh@states.png` · prototype `specs/afp-design/app/prototype/man-64.js` · MASTER §5 → §9 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.7, §3.8, §3.9 · `registry.md` |
| Backend thật | `travel-backend` `47385e4`: `ItineraryResponse.Cost`, `CostCalculator` |
| ADR | ADR-E01 (Flutter) |
| Chain | TASK-097 dùng lại model, DTO và phần thân màn của phiếu này |

## 3. Yêu cầu chức năng

**FR-T095-1: Đọc chi phí.** DTO chung khai đủ các field và giá trị mặc định của `CostEstimateDto` đang có ở `plan_option_dto.dart`, kể cả `notIncluded` (TASK-097 dùng cho thẻ RD-62). `Itinerary.costEstimate` lấy từ `GET …/itinerary` và phản hồi `PUT …/activities`. Khoá vắng hoặc `null` thì lịch vẫn đọc được, chi phí là "chưa có". Nhóm có `category` lạ thì bỏ dòng đó, không hiện mã. `status` lạ coi như `unknown`. App không tự cộng, không tự tính lại số nào của máy chủ.

**FR-T095-2: Lối vào.** Ở lịch trên máy chủ, "Tuỳ chọn chuyến đi" → "Chi phí ước tính" mở RD-64. Màn dùng chung dữ liệu với RD-63, không gọi thêm `GET` khi mở.

**FR-T095-3: Khối tổng và ngân sách.**
- Dòng "{n} người, {d} ngày" (`travelerCountUsed`, số ngày của lịch), tổng `totalVnd`, nhãn "Ước tính chưa đủ" khi `isIncomplete`.
- Thanh chia màu theo các nhóm có số tiền lớn hơn 0. Trong ngân sách thì cả thanh ứng với ngân sách, phần còn lại để trống. Vượt thì cả thanh ứng với tổng, có vạch ở mức ngân sách.
- Vượt: "Vượt ngân sách {overBudgetVnd}", "Ngân sách {budgetVnd}". Không vượt: "Trong ngân sách", "Còn {budgetVnd − totalVnd}".
- `excludesIntercityTransport`: thêm "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng và cạnh dòng ngân sách. Không vượt thì thay "Trong ngân sách" bằng "Phần đã tính nằm trong ngân sách".

**FR-T095-4: Các nhóm.** Thứ tự cố định: Di chuyển, Lưu trú, Ăn uống, Vé tham quan, Gửi xe, Dự phòng. Mỗi lúc mở tối đa một nhóm.

| `status` | Dòng nhóm |
|---|---|
| `known` | Số tiền |
| `partial` | Số tiền phần đã biết, dòng phụ "Có khoản chưa gồm" |
| `unknown` | "chưa gồm" |
| `not_applicable` | Ẩn nhóm |

Mở nhóm thì hiện các dòng áp dụng được: "Tính theo lựa chọn dùng để tính chi phí" khi `basedOnTopChoice`; "Chưa tính đường từ nhà tới điểm đến và về." ở Di chuyển; "10% các khoản đã biết, làm tròn lên 1.000 đ." ở Dự phòng; "Nguồn: {tên}, cập nhật {ngày}" cho mỗi nguồn. Ngày ghi `dd/MM/yyyy`. Không có dòng nào thì nhóm không có mũi tên và không mở được.

**FR-T095-5: Sửa ngân sách, số người.** Nút bút "Sửa ngân sách" và dòng "Tạm tính 1 người" (khi `isTravelerCountAssumed`) mở RD-31 của chuyến (`TripInfoScreen.server`, không dùng `onManageTrip` vì hàm đó tự đọc lại lịch, thêm `reload()` thành hai lần, và không trả kết quả để hiện banner). Quay lại thì đọc lại lịch bằng `reload()`; lịch không đổi, chi phí theo phản hồi mới. Trong lúc đọc lại vẫn hiện số cũ kèm thanh tiến trình.

## 4. Giao diện & Trạng thái

Màn RD-64 theo page spec và export ở mục 2. Component: `AppBar`, `CostSummary`, `Banner`, `Button`, `IconButton`, `StateView`. Màu nhóm lấy từ `AppColors.mapDay` theo thứ tự nhóm; màu không phải dấu hiệu duy nhất vì mỗi nhóm có icon và tên.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương của khối tổng và các dòng nhóm | Không |
| Rỗng (lịch không có `costEstimate`) | "Chi phí ước tính: chưa xác định" | "Thử lại" |
| Trong ngân sách, vượt, thiếu giá, tạm tính 1 người | Theo mục 3 | Sửa ngân sách, mở nhóm |
| Lỗi, mất mạng khi chưa có dữ liệu | Theo MASTER §6 | "Thử lại" |
| Lỗi, mất mạng khi đọc lại sau RD-31 | Giữ số cũ, banner "Chi phí có thể đã cũ." | "Thử lại" |
| Chuyến hoặc lịch không còn | Bỏ số cũ, chỉ hiện câu: `tripNotFound` khi mất chuyến, `L10n.tripIdle` khi mất lịch | Nút quay lại của `AppBar` |

Chân màn: "Chi phí ước tính, không phải giá đặt dịch vụ."

## 5. Giao diện tích hợp & Dữ liệu

Không có route mới. `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (§2.7): path `tripId` UUIDv7 bắt buộc, header `Authorization` do interceptor gắn, không body. Phản hồi `{ success, data: Itinerary }`; phần dùng thêm là `data.costEstimate`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `totalVnd` | integer | — | Tổng |
| `budgetVnd` | integer | — | Ngân sách, phần còn lại |
| `isOverBudget`, `overBudgetVnd` | boolean, integer | — | Dòng vượt |
| `isIncomplete` | boolean | — | Nhãn "Ước tính chưa đủ" |
| `excludesIntercityTransport` | boolean | — | Câu liên tỉnh |
| `travelerCountUsed`, `isTravelerCountAssumed` | integer, boolean | — | Số người, "Tạm tính 1 người" |
| `categories[].category` | enum: `transport`, `lodging`, `dining`, `attraction_tickets`, `parking`, `contingency` | — | Nhóm |
| `categories[].amountVnd` | integer | ✔ | Số tiền nhóm |
| `categories[].status` | enum: `known`, `partial`, `unknown`, `not_applicable` | — | FR-T095-4 |
| `categories[].basedOnTopChoice` | boolean | — | Dòng cách tính |
| `categories[].sources[]` | `{ name, updatedAt }`, `updatedAt` ISO UTC | `updatedAt` ✔ | Nguồn |

Không đọc: `isEstimate` (luôn `true`), `calculatedAt`. `notIncluded` có khai trong DTO nhưng RD-64 không dùng (trùng với `status` của nhóm ở màn này).

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Thiếu khác 0 (BR-01): `amountVnd = null` ghi "chưa gồm", không hiện `0 đ`. `amountVnd = 0` kèm `known` thì hiện `0 đ`.
2. `partial` mà `amountVnd = null` thì hiện như `unknown`.
3. Vượt ngân sách chỉ báo, không chặn thao tác nào.
4. "Còn {X}" chỉ hiện khi `isOverBudget = false`; bằng 0 thì ghi "Còn 0 đ".
5. `updatedAt` của nguồn là `null` thì chỉ ghi tên nguồn. Ngày hiện theo giờ máy.
6. Không log số tiền, ngân sách, tên nơi (NFR-02). Không thêm dữ liệu giả vào `lib/`.
7. Backend đổi cách cộng tiền ăn ở contract v0.13 (travel-spec PR #110) thì màn không phải sửa, vì app chỉ hiện số máy chủ trả.

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Câu `tripNotFound`, bỏ số cũ |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Câu `L10n.tripIdle`, bỏ số cũ |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| 5xx, mất mạng, quá giờ | — | MASTER §6 | — | "Thử lại", kèm mã tham chiếu khi có |

## 8. NFR liên quan

- NFR-10: đủ trạng thái ở mục 4. NFR-02: §6 luật 6.
- Vùng chạm ≥48dp; cỡ chữ 130% không vỡ dòng; dòng nhóm đọc được tên, số tiền và trạng thái mở; thanh chia màu ẩn với trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng chọn "Chi phí ước tính" ở lịch trên máy chủ THE SYSTEM SHALL mở RD-64 với tổng, số người, ngân sách và các nhóm của lịch đó, không gọi thêm `GET`.
- AC-02: WHILE một nhóm có `status = unknown` THE SYSTEM SHALL ghi "chưa gồm" ở nhóm đó; WHILE `partial` THE SYSTEM SHALL ghi số tiền đã biết kèm "Có khoản chưa gồm" (AC-LT-33.2).
- AC-03: WHILE một nhóm có `status = not_applicable` THE SYSTEM SHALL ẩn nhóm đó.
- AC-04: WHILE `isIncomplete = true` THE SYSTEM SHALL hiện "Ước tính chưa đủ" cạnh tổng.
- AC-05: WHEN tổng vượt ngân sách THE SYSTEM SHALL ghi "Vượt ngân sách {X}" và mức ngân sách; WHEN không vượt THE SYSTEM SHALL ghi "Trong ngân sách" và số còn lại (AC-LT-33.4).
- AC-06: WHILE `excludesIntercityTransport = true` THE SYSTEM SHALL ghi "Chưa gồm chi phí di chuyển liên tỉnh" cạnh tổng và cạnh dòng ngân sách; IF không vượt ngân sách THEN THE SYSTEM SHALL ghi "Phần đã tính nằm trong ngân sách" thay "Trong ngân sách".
- AC-07: WHILE `isTravelerCountAssumed = true` THE SYSTEM SHALL hiện "Tạm tính 1 người" và lối nhập số người (AC-LT-33.3).
- AC-08: WHEN người dùng quay lại từ RD-31 THE SYSTEM SHALL đọc lại lịch và hiện chi phí mới; IF đọc lại lỗi tạm thời THEN THE SYSTEM SHALL giữ số cũ, báo có thể đã cũ và cho thử lại.
- AC-09: IF phản hồi không có `costEstimate` hoặc có nhóm lạ THEN THE SYSTEM SHALL vẫn hiện lịch ở RD-63, và RD-64 ghi "chưa xác định" hoặc bỏ nhóm lạ.
- AC-10: WHEN người dùng mở một nhóm THE SYSTEM SHALL đóng nhóm đang mở và hiện cách tính, nguồn của nhóm vừa mở; IF nhóm không có cách tính và nguồn nào THEN THE SYSTEM SHALL không cho mở.
- AC-11: IF đọc lại mà chuyến hoặc lịch không còn THEN THE SYSTEM SHALL bỏ số cũ và chỉ báo không còn chuyến hoặc chưa có lịch.

## 10. Test Cases

Viết test trước theo TDD. Số liệu của TC-01 lấy nguyên từ ví dụ contract §3.8.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, data | JSON ví dụ contract §3.8 (tổng 6.237.000, ngân sách 10.000.000, 3 người, vé `partial` 360.000, gửi xe `not_applicable`, dự phòng 567.000) | Model đủ sáu nhóm, đúng số, `updatedAt` của nguồn di chuyển là `null` | AC-01, 02, 03 |
| TC-02 | unit, data | Lịch không có khoá `costEstimate` · có `category: "souvenir"` · có `status: "later"` | Lịch đọc được, chi phí `null` · bỏ nhóm lạ, giữ các nhóm khác · nhóm đó là `unknown` | AC-09 |
| TC-03 | widget | Màn với dữ liệu TC-01 | "3 người, 3 ngày", "6.237.000 đ", "Ước tính chưa đủ", "Trong ngân sách", "Còn 3.763.000 đ"; vé "360.000 đ" kèm "Có khoản chưa gồm"; không có "Gửi xe" | AC-02 → 05 |
| TC-04 | widget | Tổng 1.175.000, ngân sách 1.000.000, `overBudgetVnd` 175.000 | "Vượt ngân sách 175.000 đ", "Ngân sách 1.000.000 đ"; không có nút nhờ AI | AC-05 |
| TC-05 | widget | `excludesIntercityTransport = true`: không vượt · vượt | Hai câu liên tỉnh và "Phần đã tính nằm trong ngân sách", không có "Trong ngân sách" · hai câu liên tỉnh và dòng vượt | AC-06 |
| TC-06 | widget | Nhóm Lưu trú `unknown`, `amountVnd = null` · nhóm Vé `known`, `amountVnd = 0` | "chưa gồm", không có `0 đ` · "0 đ" | AC-02 |
| TC-07 | widget | `isTravelerCountAssumed = true`, chạm dòng "Tạm tính 1 người"; quay lại, lần đọc sau trả 3 người, tổng mới · chạm bút "Sửa ngân sách" | Cả hai lối mở RD-31 của đúng chuyến; mỗi lần quay lại đọc đúng một lần; số mới, dòng "Tạm tính" mất | AC-07, 08 |
| TC-08 | widget | Quay lại từ RD-31: mất mạng rồi "Thử lại" thành công · máy chủ trả `TRIP_NOT_FOUND` · trả `ITINERARY_NOT_FOUND` | Số cũ kèm banner, rồi số mới và banner mất · câu không còn chuyến, không còn số cũ · câu chưa có lịch, không còn số cũ | AC-08, 11 |
| TC-09 | widget | Mở từ menu của RD-63 trên máy chủ · mở từ chuyến cục bộ | RD-64, số lần gọi `GET` không tăng · màn chờ `RD-64` như cũ | AC-01 |
| TC-10 | widget | Đang tải · lỗi máy chủ · mất mạng · không có `costEstimate` · cỡ chữ 130% ở khung 360dp | Đúng bảng mục 4, không tràn | AC-09 |
| TC-11 | widget | Dữ liệu TC-01: mở Lưu trú, rồi Di chuyển, rồi Dự phòng · nhóm Ăn uống `unknown`, `basedOnTopChoice = false`, không nguồn | Lưu trú: dòng cách tính và "Nguồn: Nguồn dữ liệu địa điểm, cập nhật 20/10/2026" · Di chuyển mở thì Lưu trú đóng, có câu đường từ nhà, "Nguồn: Dịch vụ tuyến đường" không kèm ngày · Dự phòng: câu 10% · Ăn uống không có mũi tên, chạm không mở | AC-10 |

**Đổi giá trị test cũ (Type B, Sang duyệt 25/12):** TASK-052 AC-11 và TC-13 kỳ vọng "Chi phí ước tính" ở lịch trên máy chủ mở màn chờ `RD-64`. Từ phiếu này mục đó mở màn thật. Chỉ sửa dòng RD-64 của ca đó; RD-14, RD-13 giữ nguyên.

**Map TEST_PLAN:** thêm SP-16: chuyến đã có lịch (staging) → Tuỳ chọn chuyến đi → Chi phí ước tính → đổi ngân sách ở RD-31 → quay lại, số cập nhật. Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Q1 (Sang chốt 24/12):** tách ba phiếu 095, 096, 097.
- **Q2 (Sang chốt 24/12):** chỗ ở, quán ăn viết theo staging, chỉ xem (TASK-096, 097).
- **Q3 (Sang chốt 24/12):** sửa ngân sách, số người bằng RD-31, không dựng RD-64e, 64f. Page spec RD-64 cần sửa theo bằng commit `design(rd-64)` riêng (rule 08).
- **G1 (thiếu trong contract):** `categories[]` không có từng khoản và không có số khoản thiếu. Vì vậy "N khoản chưa gồm" của AC-LT-33.2 tạm ghi "Có khoản chưa gồm", và chưa đạt "chạm một nhóm để xem từng khoản". Bản nháp `docs/rd-spec/api-contracts/itinerary.md` đã đề xuất `categories[].items[]`. Khi làm phiếu cần ghi ESCALATION cho Backend.
- **A1:** staging luôn có ngân sách, nên không dựng trạng thái "Đặt ngân sách" của RD-64.
- **A2:** ẩn "Nhờ AI tiết kiệm hơn" tới khi có RD-65.
- **A3:** tiền ghi "đ" theo MASTER §8, không dùng "₫" như mockup.
- **A4:** câu "Có khoản chưa gồm", "Tính theo lựa chọn dùng để tính chi phí", "Chi phí có thể đã cũ." là chữ mới, chưa có trong MASTER; Sang duyệt 25/12.

## 12. Files to Create/Modify

- `lib/core/shared/trip_cost/domain/cost_estimate.dart` — tạo mới
- `lib/core/shared/trip_cost/data/dto/cost_estimate_dto.dart` — tạo mới
- `lib/core/shared/trip_cost/data/dto/cost_estimate_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/core/shared/trip_cost/data/dto/cost_estimate_dto.g.dart` — tạo mới (sinh mã)
- `lib/core/shared/trip_cost/data/cost_estimate_mapper.dart` — tạo mới
- `lib/core/shared/trip_cost/presentation/cost_estimate_view.dart` — tạo mới (thân màn, dùng lại ở TASK-097)
- `lib/features/itinerary/domain/itinerary.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/presentation/cost_estimate_screen.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (mục menu)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/core/shared/trip_cost/cost_estimate_mapper_test.dart` — tạo mới (TC-01, 02)
- `test/features/itinerary/presentation/cost_estimate_screen_test.dart` — tạo mới (TC-03 → 11)
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa (dòng RD-64 của TASK-052 TC-13)

Tổng 19 file. Journal, TEST_PLAN và ESCALATION là sổ ghi hoặc spec, không tính.
