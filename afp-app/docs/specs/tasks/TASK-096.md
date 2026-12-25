# TASK-096: RD-63 — Chỗ ở từng đêm và quán ăn gợi ý của lịch đã lưu (chỉ xem)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-095-chi-phi-cho-o-quan-an (2/3): TASK-095 màn chi phí của lịch đã lưu → **TASK-096 chỗ ở, quán ăn của lịch đã lưu** → TASK-097 cả hai phần cho phương án đang xem
**Dependencies**: `itinerary-api.md` v0.11 §2.7, §3.3, §3.7, §3.9 và `place-api.md` §3 (contract, đã ký, backend `47385e4` đã chạy) — test dùng kho giả ở `test/` · TASK-095 (file) — cùng sửa DTO, mapper, domain lịch, `day_plan_view.dart`, tệp ARB; làm sau 095 · TASK-088, TASK-086 (file) — cùng sửa `day_plan_view.dart`, tệp ARB · TASK-085 (file) — PR #79 đang mở, cùng sửa `lib/core/models/models.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-096` (25/12) ra, với phiếu chưa merge: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035, 036, 037, 038, 039, 043, 044, 086, 087, 088, 095) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 034, 039, 086, 088, 095, 097) · `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart`, `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart`, `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (088, 095) · `lib/core/models/models.dart` (085, 097). Phần còn lại chỉ trùng phiếu đã merge (028, 029, 032, 051, 052)
**Trạng thái**: Đã xong: mã đã vào `main` (travel-connect PR #105, `fe5a92c`, 25/12). Chưa thử tay SP-16 trên staging. Sang chốt 24/12: theo staging, chỉ xem (§11 Q1). Sang duyệt phiếu 25/12. Quy trình **cỡ L** (rule 11: vượt 12 file): `/task-review` PASS (25/12, lần 3) → `/implement-task`, commit `test(` đỏ tách trước `feat(` → agent `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Máy chủ gợi ý chỗ ở cho mỗi điểm đến và quán ăn cho mỗi ngày, rồi dùng một lựa chọn để tính chi phí. App chưa hiện các gợi ý này, nên người dùng không biết số tiền lưu trú, ăn uống dựa vào đâu. Phiếu này hiện chúng trong lịch từng ngày.

**Trong phạm vi**
1. Đọc `days[].diningOptions[]` và `lodgingOptions[]` của lịch đã lưu.
2. Dòng "Đêm" và mục "Ăn uống trong ngày" ở RD-63.
3. Tấm xem các lựa chọn chỗ ở và quán ăn.

**Ngoài phạm vi**
- Đổi quán, đổi chỗ ở (AC-LT-29.2, 29.3): staging chưa có route. Contract v0.13 (travel-spec PR #110) đang chờ duyệt.
- Chia quán theo bữa trưa, tối, cà phê (`meal`, `isSelected` của v0.13): phiếu sau, khi staging có.
- Phương án đang xem: TASK-097. Chuyến cục bộ trong `AppState`: giữ như hiện tại.
- Nút "Đổi quán khác" đang có ở dòng hoạt động loại ăn uống: không đổi.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-29: AC-LT-29.1 (một phần: chỉ xem, chưa có khoảng cách của quán) · BR-01 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.6 | F-29 (Should) |
| USERFLOW v1.2 | UF-05, nhánh RD-63 → RD-63c |
| Design | `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (dòng "Đêm", tấm "Ăn ở đâu?", "Nghỉ đêm ở đâu?", bảng dữ liệu) · `specs/afp-design/app/pages/plan-detail.md` (mục "Ăn uống trong ngày") · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh@states.png` · prototype `specs/afp-design/app/prototype/man-63.js` · MASTER §6 → §9 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.7, §3.3, §3.7, §3.9 · `place-api.md` §3 · `registry.md` |
| Backend thật | `travel-backend` `47385e4`: `PlanOptionSnapshotFactory` (`lodging`, `dining`), `DiningChoices` |
| ADR | ADR-E01 (Flutter) |
| Chain | TASK-095 giải thích số tiền; TASK-097 dùng lại model, DTO, mục và tấm của phiếu này |

## 3. Yêu cầu chức năng

**FR-T096-1: Đọc lựa chọn.** Đọc quán của từng ngày và chỗ ở của từng điểm đến, giữ thứ tự theo `rank`. Không giới hạn số dòng ở 3. Khoá vắng hoặc `null` thì coi là danh sách rỗng (DTO khai nullable, mapper đổi thành rỗng). Dòng thiếu `place`, `place.id` hoặc `place.name` thì bỏ dòng đó. Field lạ bỏ qua.

**FR-T096-2: Mục "Ăn uống trong ngày".** Mục này và dòng "Đêm" chỉ hiện khi `DayPlanView.serverBacked = true`. Nằm dưới danh sách nơi của ngày. Hiện quán có `isUsedForCost = true`; không có quán nào như vậy thì hiện quán đầu danh sách. Có từ hai quán thì có thêm "Xem {n} quán gợi ý". Ngày không có quán thì ẩn mục. Ngày chưa có hoạt động vẫn hiện mục nếu có quán.

**FR-T096-3: Dòng "Đêm".** Nằm cuối mỗi ngày, trừ ngày cuối của lịch. Hiện tên chỗ ở dùng để tính chi phí của điểm đến ngày đó (`days[].destinationId`), dòng phụ là giá mỗi phòng mỗi đêm. Có lựa chọn mà không dòng nào mang `isUsedForCost` thì hiện chỗ ở đầu danh sách, trong tấm không có nhãn tính chi phí. Điểm đến không có lựa chọn thì ghi "Chỗ ở: chưa xác định" và không chạm được.

**FR-T096-4: Tấm lựa chọn.** Chạm mục quán mở tấm "Quán ăn gợi ý", chạm dòng "Đêm" mở tấm "Chỗ ở gợi ý". Mỗi dòng có tên, giá, đánh giá (có số thì cùng định dạng với tấm RD-18, thiếu thì theo §4); chỗ ở có thêm khoảng cách. Dòng `isUsedForCost` có nhãn "Dùng để tính chi phí". Tấm chỉ để xem: không có nút chọn, đổi, không có dấu chọn.

## 4. Giao diện & Trạng thái

Component: `PlaceRow`, `BottomSheet`, `StateView`. Dòng "Đêm" chưa có trong MASTER, dựng theo page spec RD-63. Icon theo loại nơi, không dùng ảnh nơi khác (MASTER §3.5).

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương của RD-63 như hiện có | Không |
| Rỗng | Không có quán: ẩn mục. Không có chỗ ở: "Chỗ ở: chưa xác định" | Không |
| Có dữ liệu | Mục và dòng theo mục 3 | Mở tấm |
| Thiếu giá, đánh giá, khoảng cách | "Giá: chưa xác định", "Đánh giá: chưa xác định", "Khoảng cách: chưa xác định" | Không |
| Lỗi, mất mạng | Trạng thái của RD-63 như hiện có; còn lịch cũ thì mục theo lịch cũ | "Thử lại" |

## 5. Giao diện tích hợp & Dữ liệu

Không có route mới. `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (§2.7): path `tripId` UUIDv7 bắt buộc, header `Authorization` do interceptor gắn, không body. Phản hồi `{ success, data: Itinerary }`; phần dùng thêm:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `days[].diningOptions[]` | `DiningOption[]` | — | Quán của ngày |
| `…diningOptions[].rank` | integer từ 1 | — | Thứ tự |
| `…diningOptions[].isUsedForCost` | boolean | — | Quán hiện ở mục, nhãn |
| `…diningOptions[].place` | `Place` | — | Bảng dưới |
| `lodgingOptions[].destinationId` | UUIDv7 | — | Ghép với `days[].destinationId` |
| `lodgingOptions[].choices[]` | mảng | — | Chỗ ở của điểm đến |
| `…choices[].rank`, `isUsedForCost`, `place` | như trên | — | Như trên |
| `…choices[].distance` | `{ meters, status }` | `meters` ✔ | Khoảng cách; `unknown` thì "chưa xác định" |

| Field của `Place` | Kiểu | Null | App dùng |
|---|---|---|---|
| `id`, `name` | UUIDv7, string | — | Khoá, tên |
| `price` | `{ amountVnd, status, unit }` | `amountVnd` ✔ | `per_person`: "{giá}/người"; `per_room_night`: "{giá}/phòng/đêm" |
| `rating`, `ratingCount` | number, integer | ✔ | Đánh giá |

Hành vi đã kiểm trong mã backend `47385e4`: khoảng cách chỗ ở luôn `unknown`; `isUsedForCost` của quán ở quán ăn đầu tiên, không ở quán cà phê, nên có ngày không quán nào mang cờ; tối đa 3 quán mỗi ngày.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Thiếu khác 0 (BR-01): `status = unknown` hoặc `amountVnd = null` ghi "chưa xác định". `amountVnd = 0` kèm `known` ghi "Miễn phí".
2. Nhãn "Dùng để tính chi phí" chỉ theo `isUsedForCost`, không suy từ `rank = 1`.
3. `unit` lạ thì ghi số tiền, không thêm đơn vị.
4. Lịch có hai đoạn cùng một điểm đến dùng chung một danh sách chỗ ở.
5. Tới v0.13 mỗi ngày có thể có 7 quán và nhiều quán mang `isUsedForCost`: mục hiện mọi quán mang cờ, tấm hiện đủ danh sách và cuộn được. Chưa hiện tên bữa.
6. Quán và chỗ ở không phải hoạt động có giờ: không đưa vào danh sách nơi, không tính vào số hoạt động trên ảnh bìa.
7. Không log tên nơi (NFR-02). Không thêm dữ liệu giả vào `lib/`.

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Như RD-63 hiện có |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Như RD-63 hiện có |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| 5xx, mất mạng, quá giờ | — | MASTER §6 | — | Như RD-63 hiện có |

## 8. NFR liên quan

- NFR-10: đủ trạng thái ở mục 4. NFR-02: §6 luật 7.
- Vùng chạm ≥48dp; cỡ chữ 130% không vỡ dòng; mỗi dòng đọc được tên, giá và nhãn.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN ngày đang xem có quán gợi ý THE SYSTEM SHALL hiện mục "Ăn uống trong ngày" với quán dùng để tính chi phí; IF không quán nào được dùng để tính THEN THE SYSTEM SHALL hiện quán đầu danh sách, không kèm nhãn tính chi phí.
- AC-02: WHEN ngày không có quán gợi ý THE SYSTEM SHALL ẩn mục.
- AC-03: WHILE ngày đang xem không phải ngày cuối THE SYSTEM SHALL hiện dòng "Đêm" theo điểm đến của ngày; WHILE là ngày cuối THE SYSTEM SHALL không hiện dòng này; IF có lựa chọn mà không dòng nào dùng để tính chi phí THEN THE SYSTEM SHALL hiện chỗ ở đầu danh sách.
- AC-04: WHEN người dùng chạm mục quán hoặc dòng "Đêm" THE SYSTEM SHALL mở tấm có đủ lựa chọn máy chủ trả, đúng thứ tự `rank`, kèm giá và phần còn thiếu ghi "chưa xác định" (AC-LT-29.1).
- AC-05: THE SYSTEM SHALL không có nút đổi hay chọn trong hai tấm.
- AC-06: IF một lựa chọn thiếu `place.id` hoặc `place.name`, hoặc phản hồi không có hai khoá này, THEN THE SYSTEM SHALL vẫn hiện lịch cùng các lựa chọn còn lại.
- AC-07: WHILE lịch là chuyến cục bộ THE SYSTEM SHALL không hiện mục "Ăn uống trong ngày" và dòng "Đêm", kể cả khi dữ liệu ngày có quán, chỗ ở.

## 10. Test Cases

Viết test trước theo TDD. Dữ liệu ở `test/`.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, data | Hai ngày, ngày 1 có 3 quán gửi lộn thứ tự `rank` 2, 1, 3; hai điểm đến có chỗ ở | Quán theo 1, 2, 3; chỗ ở gắn đúng điểm đến; khoảng cách `null` khi `unknown` | AC-04 |
| TC-02 | unit, data | Không có hai khoá · một quán thiếu `place.name` · có field lạ `meal` | Danh sách rỗng · bỏ đúng dòng đó · đọc bình thường | AC-06 |
| TC-03 | widget | Ngày có 3 quán, cờ tính tiền ở quán hạng 2 · ngày chỉ có quán cà phê, không cờ · ngày không có quán | Hiện quán hạng 2 kèm nhãn, "Xem 3 quán gợi ý" · hiện quán đầu, không nhãn · ẩn mục | AC-01, 02 |
| TC-04 | widget | Lịch 3 ngày qua hai điểm đến (ngày 1, 2 ở A, ngày 3 ở B) | Ngày 1, 2 có "Đêm" với chỗ ở của A; ngày 3 không có dòng | AC-03 |
| TC-05 | widget | Chỗ ở giá 600.000 `per_room_night` · giá `unknown` · giá 0 `known` · điểm đến không có lựa chọn · hai lựa chọn, không dòng nào mang cờ | "600.000 đ/phòng/đêm" · "Giá: chưa xác định" · "Miễn phí" · "Chỗ ở: chưa xác định", không chạm được · chỗ ở đầu danh sách, tấm không có nhãn | AC-03, 04 |
| TC-06 | widget | Mở hai tấm | Đủ dòng đúng thứ tự, một nhãn "Dùng để tính chi phí", không có nút đổi, chọn | AC-04, 05 |
| TC-07 | widget | Một ngày có 7 quán, hai quán mang cờ | Mục hiện hai quán, tấm cuộn tới dòng thứ 7 | AC-01, 04 |
| TC-08 | widget | Đang tải · mất mạng khi còn lịch cũ · cỡ chữ 130% ở khung 360dp | Khung xương, chưa có mục · mục theo lịch cũ · không tràn | AC-01 |
| TC-09 | widget | `DayPlanView` với `serverBacked = false`, ngày có quán và chỗ ở | Không có mục quán, không có dòng "Đêm" | AC-07 |

**Map TEST_PLAN:** đi kèm SP-16 của TASK-095, thêm bước xem "Đêm" và "Ăn uống trong ngày". Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Q1 (Sang chốt 24/12):** viết theo staging, chỉ xem. Chia theo bữa và nút đổi để phiếu sau, khi v0.13 merge và chạy trên staging.
- **G1 (thiếu trong contract):** `DiningOption` không có khoảng cách, nên chưa đạt phần "cách bao xa" của AC-LT-29.1 với quán ăn. Ghi ESCALATION cùng G1 của TASK-095.
- **A1:** RD-63 đặt tên tấm là "Ăn ở đâu?", "Nghỉ đêm ở đâu?", là câu hỏi để chọn. Tấm chỉ xem nên dùng "Quán ăn gợi ý", "Chỗ ở gợi ý". Sang duyệt 25/12.
- **A2:** RD-63 chưa vẽ mục "Ăn uống trong ngày", vì mockup coi bữa ăn là hoạt động có giờ. Mục lấy từ `plan-detail.md`. Page spec RD-63 cần thêm mục này bằng commit `design(rd-63)` riêng trước khi code (rule 08).
- **A3:** mốc đo khoảng cách chỗ ở còn mở ở Backend (CQ-IT-05).
- **A4:** thử tay trên staging cần chuyến có từ hai ngày.

## 12. Files to Create/Modify

- `lib/core/shared/stay_choices/domain/stay_choices.dart` — tạo mới
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.dart` — tạo mới
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.g.dart` — tạo mới (sinh mã)
- `lib/core/shared/stay_choices/data/stay_choices_mapper.dart` — tạo mới
- `lib/core/models/models.dart` — sửa (`PlanDay` thêm quán, mặc định rỗng; chỗ ở nullable, mặc định `null`: `null` là không có dòng "Đêm", rỗng là "chưa xác định")
- `lib/features/itinerary/domain/itinerary.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_plan_days.dart` — sửa (ghép chỗ ở theo điểm đến; ngày cuối để `null`)
- `lib/features/itinerary/presentation/stay_choices_section.dart` — tạo mới (mục, dòng "Đêm", hai tấm)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (chèn mục và dòng)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/core/shared/stay_choices/stay_choices_mapper_test.dart` — tạo mới (TC-01, 02)
- `test/features/itinerary/presentation/stay_choices_section_test.dart` — tạo mới (TC-03 → 09)

Tổng 19 file. Journal và TEST_PLAN không tính.
