# TASK-088: RD-63, RD-18 — Mục "Chưa xếp giờ": hiện nơi chưa có giờ và đưa vào một ngày

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (4/4) — TASK-032 tấm tìm và thêm nơi có sẵn → **TASK-088 mục "Chưa xếp giờ"** (không phụ thuộc TASK-033 nhập thủ công, TASK-107 ghim vị trí)
**Dependencies**: TASK-032 (blocks) — dùng tấm RD-18, tấm RD-63m, hàm lưu và cách đối chiếu lần lưu chưa rõ · `itinerary-api.md` v0.11 §2.7, §2.8, §3.5 (contract, đã ký, backend `47385e4` đã chạy) — test dùng adapter HTTP giả · TASK-086 (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart` (dòng `onMap`), tệp ARB và hai file sinh; bên nào merge sau thì gộp
**Parallel**: no — còn dep `blocks` TASK-032. `task-collision.sh "Hoàn thiện" TASK-088` (24/12, chạy như ở TASK-032) ra, với phiếu chưa làm: `lib/core/l10n/arb/app_vi.arb` (031, 032, 035, 036, 037, 038, 039, 043, 044, 086, 087) · `lib/core/l10n/gen/app_localizations.dart` (031, 032, 035, 036, 037, 038, 039, 043, 044, 086, 087) · `lib/core/l10n/gen/app_localizations_vi.dart` (031, 032, 035, 036, 037, 038, 039, 043, 044, 086, 087) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 032, 034, 039, 086) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (032, 033, 034) · `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart`, `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart`, `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (032). Phần còn lại chỉ trùng phiếu đã merge (028, 029, 051, 052)
**Trạng thái**: Nháp 24/12, tách từ TASK-032 (FR-T032-6 cũ) vì phiếu gộp vượt trần 8h. Sang chốt tách 24/12 ("Tách TASK-088", TASK-032 §11 Q8). 28/12: §7 và TC-39 sửa `ITINERARY_PLACE_NOT_ALLOWED` thành mã cấp trường của `ITINERARY_VALIDATION_FAILED`, theo mã backend `f48ea1f` (`ActivityEdits`, `ErrorCode`); giá trị kỳ vọng không đổi. Quy trình cỡ M (rule 11): phiếu này → `/task-review` PASS → `/implement-task` → agent `reviewer` một lần → `/finish-task`.

## 1. Mục đích & Phạm vi

Khi lên lịch, máy chủ để riêng những nơi thiếu thời lượng hoặc chưa có khung giờ. App chưa hiện các nơi này. Phiếu này hiện chúng ở mục "Chưa xếp giờ" và cho người dùng chọn ngày, giờ để đưa vào lịch.

**Trong phạm vi**
1. Đọc `unscheduledSuggestions` từ lịch đã lưu.
2. Mục "Chưa xếp giờ" ở RD-63 và trong tấm RD-18.
3. Đưa một nơi vào ngày bằng tấm RD-63m và hàm lưu của TASK-032.

**Ngoài phạm vi**
- Thêm nơi vào "Chưa xếp giờ" (AC-LT-27.1): staging chưa có route (TASK-032 §11 Q1).
- Mục "Dự phòng", kéo thả nơi vào ngày, xoá một gợi ý: máy chủ chưa có dữ liệu hoặc route.
- Phương án đang xem và chuyến cục bộ trong `AppState`: không hiện mục.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-27: AC-LT-27.2, 27.3 · BR-01 |
| NFR | NFR-02, NFR-10, NFR-13 |
| Feature List v1.6 | F-27 (Must) |
| USERFLOW v1.2 | UF-05 · R-05.1, R-05.4 |
| Design | `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (mục "Chưa xếp giờ") · `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (mục "Chưa xếp giờ") · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh@states.png`, `rd-18-them-vao-lich@states.png` · prototype `spikes/design/man-63.js`, `man-18.js` |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.7, §2.8, §3.5, §3.9 · `registry.md` |
| Backend thật | `travel-backend` `origin/main` `47385e4`: `ItineraryEditService` (`suggestionPlaceIds`, `withoutPlaces`) |
| ADR | ADR-E01 (Flutter) |
| Chain | TASK-032: tìm, thêm nơi có sẵn, nền ghi lịch. TASK-033: nhập thủ công, ghim vị trí |

## 3. Yêu cầu chức năng

**FR-T088-1: Đọc gợi ý.** `Itinerary.unscheduledSuggestions` (mặc định rỗng) gồm nơi và ngày gắn kèm nếu có. Dòng thiếu `place`, `place.id` hoặc `place.name` thì bỏ dòng đó, không làm hỏng cả lịch. `reason` không hiển thị nên không đọc.

**FR-T088-2: Mục "Chưa xếp giờ".**
- RD-63 lịch trên máy chủ: dưới danh sách nơi của ngày. Mỗi dòng có icon đồng hồ cát, tên, "Chọn ngày và giờ để đưa vào lịch", nút "Đưa vào lịch".
- Tấm RD-18: khi chưa gõ và chip là Tham quan hoặc Ăn uống, đặt trên tiêu đề "Nơi gợi ý", "Quán ăn gợi ý". Chạm cả dòng.
- Không có gợi ý thì ẩn mục.

**FR-T088-3: Đưa vào ngày.** Mở tấm RD-63m của TASK-032. Ngày chọn sẵn là `date` của gợi ý khi ngày đó còn trong lịch, không thì ngày đang xem. Lưu bằng cùng `PUT`; lịch trong phản hồi không còn gợi ý đó thì dòng biến mất. Mở từ gợi ý thì không ghi gì vào "Tìm gần đây".

## 4. Giao diện & Trạng thái

RD-63 và RD-18 theo page spec và export ở mục 2. Component: `PlaceRow`, `Button`, `BottomSheet`, `Snackbar`, `Banner`.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải lịch | Khung xương của RD-63 như hiện có, chưa hiện mục | Không |
| Rỗng | Ẩn mục | Không |
| Có gợi ý | Tiêu đề "Chưa xếp giờ" và các dòng | "Đưa vào lịch" |
| Lỗi, mất mạng khi đọc lịch | Trạng thái của RD-63 như TASK-026; còn lịch cũ thì mục còn theo lịch cũ | Như TASK-026 |
| Lưu lỗi, chưa rõ kết quả, xung đột | Banner trong RD-63m theo TASK-032 §4 | "Thử lại" hoặc "Tải lại" |

## 5. Giao diện tích hợp & Dữ liệu

Không có route mới. Dùng `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (§2.7) và `PUT …/itinerary/activities` (§2.8) đã nối ở TASK-051, TASK-032.

| Field (`UnscheduledSuggestion`, §3.5) | Kiểu | Null | App dùng |
|---|---|---|---|
| `place` | `Place` (`place-api.md` §3) | — | `id`, `name`, `type`, `visitDuration`, `openingHours` |
| `date` | `YYYY-MM-DD` | ✔ | Ngày chọn sẵn |
| `reason` | enum | — | Không đọc |

Hành vi đã kiểm trong mã backend: nơi trong gợi ý được nhận khi còn đọc được qua điểm đến của ngày hoặc của chuyến; nơi vừa đưa vào lịch tự rời danh sách; không có route thêm vào danh sách.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Nơi thiếu thời lượng phải chọn thời lượng mới lưu được (R-05.4), theo TASK-032 FR-T032-5.
2. App không tự bỏ gợi ý khỏi màn trước khi máy chủ nhận; chỉ vẽ theo lịch máy chủ trả.
3. Xung đột, lần lưu chưa rõ, đọc lại lỗi: theo TASK-032 §6 luật 5, 6, không viết đường riêng.
4. Không log tên nơi (NFR-02). Không thêm dữ liệu giả vào `lib/`.

## 7. Xử lý lỗi

Dùng nguyên bảng TASK-032 §7. Riêng `ITINERARY_PLACE_NOT_ALLOWED`: đây là mã cấp trường (`fieldErrors[].code`) trong `422 ITINERARY_VALIDATION_FAILED` (`itinerary-api.md` §4.1), không phải mã lỗi chính. Gặp khi nơi trong gợi ý đã bị ẩn khỏi dữ liệu: banner hiện câu của trường ("Địa điểm không thuộc điểm đến của chuyến đi." / "Place is not in this trip's destinations."), không có "Thử lại", dòng gợi ý giữ nguyên.

## 8. NFR liên quan

- NFR-10: trạng thái ở mục 4. NFR-13: lưu cả lịch kèm `version`. NFR-02: §6 luật 4.
- Vùng chạm ≥48dp; cỡ chữ 130% không vỡ dòng; nút đọc được "Đưa {tên} vào lịch".

## 9. Acceptance Criteria (EARS)

AC-10 giữ nguyên văn và số hiệu từ TASK-032.

- AC-10: WHEN người dùng xếp một nơi từ "Chưa xếp giờ" vào một ngày và chọn giờ THE SYSTEM SHALL đưa nơi vào ngày đó và bỏ khỏi mục; WHEN mục trống THE SYSTEM SHALL ẩn mục (AC-LT-27.2, 27.3).
- AC-26: IF một gợi ý thiếu `place.id` hoặc `place.name` THEN THE SYSTEM SHALL bỏ dòng đó và vẫn hiện lịch cùng các gợi ý còn lại.
- AC-27: WHEN gợi ý có ngày còn trong lịch THE SYSTEM SHALL chọn sẵn ngày đó ở tấm "Thêm vào chuyến đi"; IF không có ngày hoặc ngày không còn trong lịch THEN THE SYSTEM SHALL chọn sẵn ngày đang xem.
- AC-28: IF lưu lỗi THEN THE SYSTEM SHALL giữ dòng gợi ý và lựa chọn của người dùng.

## 10. Test Cases

Test viết trước theo TDD. TC-16, TC-25 giữ nguyên giá trị từ TASK-032; "một gợi ý" trong TC-16 là dữ liệu của kho giả ở `test/`. TC-37 → TC-39 nối số sau TASK-032 để không trùng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-16 | Widget: lịch có một gợi ý chưa xếp giờ: chip Tham quan · chip Chỗ ở · RD-63 "Đưa vào lịch" → chọn giờ · lịch không có gợi ý | Mục hiện · ẩn · nơi vào ngày, mục ẩn · ẩn | — |

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-25 | widget | Gợi ý có `date` là ngày 2, bấm "Đưa vào lịch", xác nhận | Ngày 2 chọn sẵn; `PUT` có `placeId` của gợi ý; phản hồi không còn gợi ý thì mục ẩn | AC-10 |
| TC-37 | unit, data | Lịch có một gợi ý hợp lệ, một gợi ý thiếu `place.name`, một gợi ý có `reason` lạ · lịch không có khoá `unscheduledSuggestions` | Còn hai gợi ý, không lỗi, các ngày còn đủ · danh sách rỗng | AC-26 |
| TC-38 | widget | Đang xem ngày 3: gợi ý `date = null` · gợi ý có `date` không còn trong lịch | Cả hai chọn sẵn ngày 3 | AC-27 |
| TC-39 | widget | Đưa vào lịch khi mất mạng · khi máy chủ trả `422 ITINERARY_VALIDATION_FAILED` có `ITINERARY_PLACE_NOT_ALLOWED` | Banner, dòng gợi ý và lựa chọn còn · như trên, không có "Thử lại" | AC-28 |

TC-16 map AC-10; TC-25 map thêm AC-27. **Map TEST_PLAN:** đi kèm SP-14 (nền ghi lịch), không thêm SP. Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Đã chốt:** Sang chốt 24/12 tách phiếu này khỏi TASK-032 (TASK-032 §11 Q8). Không còn câu chờ.
- **A1:** nhãn "Chưa xếp giờ" theo mockup và page spec; MASTER §7 ghi "Gợi ý chưa xếp giờ", page spec còn để ngỏ.
- **A2:** design đặt mục "Chưa xếp giờ" sau hai nút "Tối ưu", "Lên lịch lại". Hai nút đó chưa có ở RD-63 lịch đã lưu, nên mục nằm ngay dưới danh sách nơi.
- **A3:** thử tay trên staging cần một chuyến có gợi ý chưa xếp giờ.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa (`UnscheduledSuggestion`, `Itinerary.unscheduledSuggestions`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/presentation/unscheduled_section.dart` — tạo mới (mục dùng chung cho RD-63 và RD-18)
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa (chèn mục)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (chèn mục)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/itinerary/unscheduled_section_test.dart` — tạo mới (TC-16, 25, 37, 38, 39)

Tổng 12 file. Journal của phiếu là sổ ghi, không tính.
