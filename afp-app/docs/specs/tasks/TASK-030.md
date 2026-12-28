# TASK-030: RD-58 — Di chuyển giữa hai nơi: xem chặng (dữ liệu thật)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: `itinerary-api.md` v0.15 §3.6 (contract) (đã ghim, `impl` ở `registry.md`) · TASK-051 (blocks, đã vào `main`) — đọc `GET itinerary` thật · TASK-052 (blocks, đã vào `main`) — dòng chặng ở RD-63
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-030` (28/12) ra 12 file đụng chung (`itinerary_plan_days.dart` chỉ đụng phiếu đã xong); còn phiếu chưa code: `lib/features/itinerary/presentation/day_plan_view.dart` (034, 039, 107), `lib/features/itinerary/presentation/itinerary_screen.dart` (039, 040), `lib/features/itinerary/data/itinerary_mapper.dart` (107, 142), `lib/features/itinerary/data/dto/itinerary_dto.dart` và hai file sinh, `lib/features/itinerary/domain/itinerary.dart` (142), `test/staging/itinerary_staging_test.dart` (107, 142), ba file l10n (hầu hết phiếu). Xếp lượt
**Trạng thái**: viết lại 28/12/2026. Sang chốt "Phần xem, dữ liệu thật": bỏ `FakeLegRepository` trong `lib/`, chỉ làm phần staging đã có dữ liệu. Bản 22/12 (đổi phương tiện, chặng tự nhập) chờ route Backend, nguyên văn AC và test case ở Phụ lục A. Ledger `docs/progress/journal/2026-12-28-task-030-xem-chang.md`.

## 1. Mục đích & Phạm vi

Ở lịch đã lưu (RD-63), cột trái mỗi nơi ghi quãng đường và phương tiện của chặng tới nơi đó (TASK-052) nhưng chạm không ra gì. Phiếu này cho chạm chặng để mở tấm "Di chuyển" (RD-58): đi từ đâu tới đâu, mất bao lâu, bao xa, bao nhiêu tiền, có trễ không. Số liệu đọc từ `Day.legs[]` của `GET itinerary` đang dùng, không gọi thêm endpoint, không dữ liệu giả.

**Ngoài phạm vi (ẩn trong app, chờ Backend — BLOCKERS B-31, handoff mục F):**
- Đổi phương tiện trong 8 loại (AC-LT-31.2) và phần dẫn sang chặng tự nhập (AC-LT-31.4). Tấm chỉ ghi phương tiện hiện tại, không có danh sách phương tiện.
- "Đặt giờ đi", tấm "Thêm di chuyển", "Sửa di chuyển", chọn điểm, chọn giờ, dòng chuyến đi lại (RD-58b → 58f, FR-LT-32).
- "Chỉ đường": chờ package mở liên kết ngoài (BLOCKERS B-23). Ẩn nút.

**Ngoài phạm vi khác:** chặng `intercity` (không gắn vào hoạt động, TASK-052 §6 luật 3) · chip phương tiện ở RD-57 · danh sách chặng RD-56c (TASK-087) · phương án đang xem và lịch chỉ có trên máy: dòng chặng không chạm được.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-LT-31 (Must): AC-LT-31.1, AC-LT-31.3. R-05.1 (không tự đổi lịch), BR-01 (thiếu thì ghi thiếu) |
| Feature List | F-31 (một phần) |
| Design | `specs/afp-design/app/pages/rd-58-di-chuyen-giua-hai-noi.md`: "Bố cục" tấm một chặng, "Trạng thái" ba dòng đầu, "Dữ liệu hiển thị". Export `specs/afp-design/app/exports/screens/rd-58-di-chuyen-giua-hai-noi.png`. `MASTER.md` §4 `LegRow`, `BottomSheet`, §7 |
| Contract CONSUME | `itinerary-api.md` v0.15 §2.7, §3.3, §3.4, §3.6 |
| Rule | 03, 04, 08 |

## 3. Yêu cầu chức năng

- **FR-T030-1 — Đọc đủ chặng.** `LegDto` đọc thêm `duration`, `cost`, `source.isEstimate`; `ItineraryLeg` có thêm `durationMinutes`, `costVnd`, `isEstimate`. Giá trị chỉ được dùng khi `status = known`; còn lại là `null`. Vắng cả khối thì cũng là `null`, không làm hỏng việc đọc lịch.
- **FR-T030-2 — Lối vào.** Ở lịch đã lưu trên máy chủ, từ nơi thứ hai trong ngày, phần chặng ở cột trái (quãng đường, icon) chạm được, vùng chạm ≥48dp, nhãn đọc "Xem chặng di chuyển". Chạm mở tấm "Di chuyển"; chạm thẻ nơi vẫn mở RD-57 như cũ. Nơi đầu ngày không có phần chặng.
- **FR-T030-3 — Tấm "Di chuyển".** Từ trên xuống: tiêu đề và nút đóng; hai mốc "{nơi trước}" "Xong lúc {giờ}", "{nơi sau}" "Bắt đầu {giờ}"; cảnh báo trễ nếu có; ba ô "Thời gian", "Quãng đường", "Chi phí"; dòng "Ước tính theo dữ liệu bản đồ" khi biết thời gian và `isEstimate = true`; dòng "Phương tiện" có icon và tên. Tấm chỉ để xem.
- **FR-T030-4 — Báo trễ.** Giờ tới = giờ xong nơi trước + `duration.minutes`. Muộn hơn giờ bắt đầu nơi sau thì ghi "Tới nơi lúc {giờ}, trễ {thời gian}". Không biết thời gian thì không báo. Không đổi giờ hoạt động nào.

## 4. Giao diện & Trạng thái

Tấm trượt `showAppSheet`. Token theo `MASTER.md`.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đủ số | Hai mốc, ba ô số, dòng ước tính, phương tiện | Đóng |
| Trễ giờ | Thêm "Tới nơi lúc {giờ}, trễ {thời gian}" | Đóng |
| Thiếu dữ liệu, hoặc máy chủ không trả chặng cho cặp nơi | Ô thiếu ghi "chưa xác định", ẩn dòng ước tính khi thiếu thời gian; phương tiện `null` ghi "chưa xác định" | Đóng |
| Đang tải, rỗng, lỗi, mất mạng | Tấm đọc từ lịch đã tải nên không có lượt gọi riêng. Bốn trạng thái này do RD-63 hiện (TASK-051 §4); chưa có lịch thì không có dòng để chạm | "Thử lại" ở RD-63 |

Chữ mới: "Di chuyển", "Xong lúc {giờ}", "Bắt đầu {giờ}", "Tới nơi lúc {giờ}, trễ {thời gian}", "Thời gian", "Quãng đường", "Chi phí", "Miễn phí", "Ước tính theo dữ liệu bản đồ", "Phương tiện", "Xem chặng di chuyển". Định dạng: giờ `08:00`, thời gian `long()`, quãng đường `km()`, tiền `money()`.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (§2.7), không tham số mới, bọc `{ success, data }`. Trích `data.days[].legs[]` (§3.6):

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Đang đọc |
| `scope` | `intracity` \| `intercity` | — | Đang đọc; chỉ `intracity` gắn vào nơi |
| `fromActivityId`, `toActivityId` | UUIDv7 | ✔ | Hai mốc |
| `transportMode` | `TransportMode` | ✔ | Dòng "Phương tiện" |
| `duration` | `{ minutes, status }` | — | **Mới.** "Thời gian", báo trễ |
| `distance` | `{ meters, status }` | — | "Quãng đường" |
| `cost` | `{ amountVnd, status }` | — | **Mới.** "Chi phí" cho cả nhóm |
| `source` | `{ name, isEstimate, updatedAt }` | — | **Mới**, chỉ `isEstimate` |

Giờ và tên nơi: `Activity.startTime`, `endTime`, tên nơi đã có trong domain. Không đọc `fromDestinationId`, `toDestinationId`, `routeStatus`, `source.name`, `source.updatedAt`.

Ghi nhận: `/v3/api-docs` staging 28/12 không khai `legs` ở schema `Day` (schema đọc và ghi trùng tên), nhưng mã backend `0334072` `ItineraryResponse.Leg` trả đủ các field trên.

## 5b. Data model & Migration

n/a — không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. `null` hoặc `status` khác `known` ghi "chưa xác định", không ghi 0 (BR-01).
2. "Miễn phí" chỉ khi `cost.status = known` và `amountVnd = 0`.
3. Mốc đi là hoạt động có id `fromActivityId`; không tìm thấy thì lấy nơi liền trước trong ngày.
4. Tới đúng giờ bắt đầu không phải là trễ. Giờ tới qua nửa đêm hiện theo giờ trong ngày (24:10 → "00:10").
5. Thời gian biết và bằng 0 ghi "0 phút".
6. Không log tên nơi, giờ, id hoạt động.

## 7. Xử lý lỗi

Không có mã lỗi mới: tấm không gọi API. Lỗi của `GET itinerary` do RD-63 xử lý (TASK-051 §7).

## 8. NFR liên quan

Vùng chạm ≥48dp. Cỡ chữ 130% trên màn 360dp không tràn, tấm cuộn được. Ba ô số đọc thành "nhãn, giá trị". Coverage dòng ≥70% toàn hệ. Không package, không quyền máy.

## 9. Acceptance Criteria (EARS)

Giữ số của bản 22/12. AC-1 thu hẹp theo lời chốt 28/12; AC-3, AC-5 → AC-11 và phần lưu, đổi, xoá của AC-12 ở Phụ lục A.

- AC-1: WHEN người dùng chạm phần chặng ở lịch đã lưu trên máy chủ THE SYSTEM SHALL mở tấm "Di chuyển" có hai mốc "Xong lúc {giờ}", "Bắt đầu {giờ}", ba ô "Thời gian", "Quãng đường", "Chi phí" và phương tiện hiện tại.
- AC-2: IF chặng thiếu thời gian, quãng đường hoặc chi phí THEN THE SYSTEM SHALL ghi "chưa xác định" ở ô đó, không ghi 0, và ẩn "Ước tính theo dữ liệu bản đồ" khi thiếu thời gian (AC-LT-31.1).
- AC-4: IF giờ tới muộn hơn giờ bắt đầu nơi sau THEN THE SYSTEM SHALL hiện "Tới nơi lúc {giờ}, trễ {thời gian}" (AC-LT-31.3) và không đổi giờ hoạt động nào.
- AC-13: WHILE chưa có route sửa chặng THE SYSTEM SHALL không hiện danh sách đổi phương tiện, "Đặt giờ đi", "Chỉ đường".
- AC-14: IF lịch là phương án đang xem hoặc chỉ có trên máy THEN THE SYSTEM SHALL giữ dòng chặng như cũ, chạm không mở tấm.

## 10. Test Cases

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-21 | Đọc JSON chặng đủ số (25 phút, 11.800 m, 150.000 đ, `isEstimate = true`) · cả ba `unknown` · `status = unknown` nhưng có số · vắng `duration`, `cost`, `source` | Đúng số · `null` · `null` · `null`, `isEstimate = false`, không ném lỗi | — |
| TC-22 | Widget: chạm chặng đủ số, nơi trước xong 09:00, nơi sau bắt đầu 11:30 | "Xong lúc 09:00", "Bắt đầu 11:30", "25 phút", "11.8 km", "150.000 đ", "Ước tính theo dữ liệu bản đồ", "Taxi, xe công nghệ"; không có "trễ" | SP mới (§11 Q2) |
| TC-23 | Nơi trước xong 09:00, chặng 25 phút, nơi sau 09:10 · nơi sau 09:25 | "Tới nơi lúc 09:25, trễ 15 phút" · không báo | — |
| TC-24 | Chặng thiếu cả ba số và phương tiện · không có chặng cho cặp nơi | Bốn "chưa xác định", không dòng ước tính, không "0" | — |
| TC-25 | Chi phí biết bằng 0 | "Miễn phí" | — |
| TC-26 | Trong tấm đủ số | Không có "Đặt giờ đi", "Chỉ đường", "Trong thành phố", "Đi xa" | — |
| TC-27 | Nơi đầu ngày · lịch chỉ có trên máy · phương án đang xem | Không có nút "Xem chặng di chuyển" | — |
| TC-28 | Vùng chạm của chặng; chạm thẻ nơi | ≥48×48dp; vẫn mở RD-57, không mở tấm | — |
| TC-29 | Màn 360dp, chữ 130%, tên nơi dài, có báo trễ | Không lỗi tràn | — |
| TC-30 | Staging: đọc lịch của `STAGING_TRIP_ID` | Có chặng `intracity`; số nào có thì không âm. Thiếu biến thì tự bỏ qua | — |

Trạng thái đang tải, lỗi, mất mạng, chưa có lịch của RD-63: `itinerary_server_screen_test.dart` (TASK-051) phủ, chạy lại không đổi. Không sửa expected của test cũ.

## 11. Giả định & Câu hỏi mở

- **Q1 — Route sửa chặng (Backend):** cần đổi phương tiện, thêm, sửa, xoá chặng tự nhập, hoàn tác theo `docs/rd-spec/api-contracts/itinerary.md` §2.14 → §2.16, §2.19. Handoff `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` mục F. Có route thì viết phiếu mới từ Phụ lục A.
- **Q2 — Smoke:** `TEST_PLAN.md` chưa có luồng RD-58. Đề xuất khi đóng nhóm: "RD-63 (staging) → chạm chặng → xem số → đóng".
- **A1:** quãng đường dùng `km()` dấu chấm theo lời chốt 23/12 (TASK-052 §11 Q3), để tấm và dòng ở RD-63 ghi giống nhau; `MASTER.md` §8 còn ghi dấu phẩy.
- **A2:** lối vào là chạm thẳng phần chặng, chưa có menu RD-63k của design.
- **A3:** `Leg.cost` nội thành hiện luôn `unknown` (handoff E3) nên ô "Chi phí" thường ghi "chưa xác định".
- **A4 (chờ Sang duyệt):** dòng "Phương tiện" chỉ xem (FR-T030-3) không có trong "Bố cục" của page RD-58; phiếu thêm vào để thay danh sách đổi phương tiện đang ẩn. Duyệt thì sửa page ở commit `design(...)` riêng, cùng lối vào ở A2.
- **A5 (chờ Sang xác nhận):** cỡ M theo rule 11 tính 11 file viết tay; 4 file sinh ở §12 không tính vào trần 12 file.
- `TASK-052.md` §11 A3 (bản giả cho tấm RD-58) và `TASK-087.md` (đổi phương tiện ở TASK-030) viết theo bản 22/12; phần đổi phương tiện nay chờ route ở Q1.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/presentation/leg_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_plan_days.dart` — sửa (dùng chung hàm tìm chặng, đổi phương tiện)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/features/itinerary/data/leg_mapper_test.dart` — tạo mới (TC-21)
- `test/features/itinerary/presentation/leg_sheet_test.dart` — tạo mới (TC-22 → TC-29)
- `test/staging/itinerary_staging_test.dart` — sửa (TC-30)

## Phụ lục A — Bản 22/12, chờ route Backend (nguyên văn, chưa thi công)

### A.1 Acceptance Criteria bản 22/12

- AC-1: WHEN người dùng chạm dòng chặng giữa hai hoạt động ở lịch đã lưu THE SYSTEM SHALL mở tấm "Di chuyển" có hai mốc "Xong lúc {giờ}", "Bắt đầu {giờ}", ba ô "Thời gian", "Quãng đường", "Chi phí" và hai nhóm phương tiện.
- AC-2: IF chặng thiếu thời gian, quãng đường hoặc chi phí THEN THE SYSTEM SHALL ghi "chưa xác định" ở ô đó, không ghi 0, và ẩn "Ước tính theo dữ liệu bản đồ" khi thiếu thời gian (AC-LT-31.1).
- AC-3: WHEN người dùng chọn một phương tiện khác THE SYSTEM SHALL gửi đổi phương tiện cho đúng chặng đó, vẽ lại thời gian và chi phí, và không đổi giờ hoạt động nào (AC-LT-31.2, 31.3).
- AC-4: IF giờ tới muộn hơn giờ bắt đầu nơi sau THEN THE SYSTEM SHALL hiện "Tới nơi lúc {giờ}, trễ {thời gian}" (AC-LT-31.3).
- AC-5: WHEN người dùng chọn Xe khách, Tàu hoả, Tàu thuỷ hoặc Máy bay THE SYSTEM SHALL ghi thời gian "chưa xác định" và đưa "Đặt giờ đi" thành nút chính (AC-LT-31.4).
- AC-6: WHEN người dùng mở chọn điểm THE SYSTEM SHALL cho chọn nơi trong ngày, nơi các ngày khác, hoặc gõ tên và chọn "Dùng “{tên}”"; tìm không cần dấu (AC-LT-32.1).
- AC-7: WHEN người dùng dời giờ đi THE SYSTEM SHALL dời giờ tới theo, giữ độ dài; WHEN người dùng sửa giờ tới THE SYSTEM SHALL giữ giờ đi (AC-LT-32.3).
- AC-8: IF giờ tới không sau giờ đi THEN THE SYSTEM SHALL hiện "Giờ tới phải sau giờ đi" và khoá "Lưu lại".
- AC-9: WHEN người dùng lưu chặng tự nhập THE SYSTEM SHALL đặt dòng chặng trước hoạt động đầu tiên bắt đầu từ giờ đi trở đi, không có thì cuối ngày, báo "Đã thêm di chuyển vào ngày {n}"; IF tới vào ngày sau THEN dòng ghi "tới {giờ} hôm sau" (AC-LT-32.2, 32.4).
- AC-10: IF khoảng đi trùng giờ một hoạt động THEN THE SYSTEM SHALL ghi "Trùng giờ với {tên}" và vẫn cho lưu (AC-LT-32.4, R-05.2).
- AC-11: WHEN người dùng xoá chặng tự nhập THE SYSTEM SHALL báo "Đã xoá di chuyển" kèm "Hoàn tác"; WHEN chạm "Hoàn tác" THE SYSTEM SHALL đưa chặng về đúng chỗ cũ (AC-LT-32.5).
- AC-12: IF tải chặng lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại" trong tấm; IF lưu, đổi, xoá lỗi THEN THE SYSTEM SHALL giữ nội dung đang nhập và cho "Thử lại".

### A.2 Test Cases bản 22/12

TC-01 → TC-07, TC-09, TC-18, TC-19 dựa vào `FakeLegRepository` trong `lib/`: khi viết phiếu mới, bản giả đặt ở `test/`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `LegDto` + mapper với từng phần tử của `legs.json` (thêm một field lạ, một `transportMode` lạ) | Đọc đúng `origin`, ba giá trị và trạng thái, `departAt.date` ngày sau; field lạ bỏ qua; mode lạ → `null` | — |
| TC-02 | `FakeLegRepository.changeMode` sang `plane` | `requiresManualEntry = true`, `duration` chưa biết; chặng khác không đổi; `itineraryVersion` tăng 1 | — |
| TC-03 | `changeMode` sang `walking` với chặng 11.800 m | 142 phút (11,8 × 12, làm tròn), chi phí 0 đ biết | — |
| TC-04 | `addManual` giờ tới trước giờ đi | `Err(ApiFailure ITINERARY_LEG_TIME_INVALID)` | — |
| TC-05 | `deleteManual` rồi `undo` trong 30 giây · sau 30 giây (đồng hồ giả) | Chặng trở lại · `Err(ApiFailure ITINERARY_UNDO_EXPIRED)` | — |
| TC-06 | Kịch bản `error`, `offline`, `empty` | `Err(ServerFailure)` · `Err(OfflineFailure)` · chặng computed thiếu cả ba số, `manualLegs = []` | — |
| TC-07 | `ProviderContainer` với `devOverrides` và `remoteOverrides` | `legRepositoryProvider` là `FakeLegRepository` ở cả hai | — |
| TC-08 | Widget tấm "Di chuyển" (chặng taxi đủ số, nơi sau bắt đầu sớm hơn giờ tới) | Hai mốc, "25 phút", "11,8 km", "150.000 đ", "Ước tính theo dữ liệu bản đồ", "Taxi, xe công nghệ" được chọn, "Tới nơi lúc {giờ}, trễ {n} phút" | SP mới (§11 Q6) |
| TC-09 | Widget tấm một chặng: 4 trạng thái (đang tải quá 300 ms, lỗi + "Thử lại", mất mạng + "Thử lại", thiếu dữ liệu) | Khung xương · câu lỗi chung, "Thử lại" gọi lại `legBetween` · câu mất mạng · ba ô "chưa xác định", không có "Ước tính theo dữ liệu bản đồ", không có "0" | — |
| TC-10 | Widget: chạm "Máy bay" trong tấm | Ba ô "chưa xác định"; "Đặt giờ đi" là nút chính; giờ hai hoạt động trên RD-63 không đổi | — |
| TC-11 | Widget: "Đặt giờ đi" từ chặng taxi | Tấm "Thêm di chuyển" điền sẵn "Đi từ", "Đến", Ô tô, khởi hành = giờ xong nơi trước, tới nơi = +25 phút | — |
| TC-12 | Widget RD-58b → RD-58c: gõ "son tra" · gõ "Sân bay Đà Nẵng" | Thấy "Bán đảo Sơn Trà" ở nhóm "Trong ngày 1" · dòng "Dùng “Sân bay Đà Nẵng”"; nơi đã chọn ở đầu kia không có trong danh sách | — |
| TC-13 | Widget RD-58e: khởi hành 22:30 ngày 1, dời khởi hành sang 23:00 · sửa tới nơi thành 06:00 ngày 2 | Tới nơi dời từ 00:40 sang 01:10 "Ngày 2" · khởi hành giữ 23:00 | — |
| TC-14 | Widget: tới nơi 08:00 trước khởi hành 09:00 cùng ngày | "Giờ tới phải sau giờ đi"; "Lưu lại" tắt | — |
| TC-15 | Widget: lưu chặng 06:30 → 07:30 ngày 1 khi hoạt động đầu ngày 08:30 · chặng 22:30 → 00:40 | Dòng nằm trước hoạt động 08:30; snackbar "Đã thêm di chuyển vào ngày 1" · dòng ghi "tới 00:40 hôm sau", nằm cuối ngày | — |
| TC-16 | Widget: chặng 08:00 → 09:00 trùng hoạt động 08:30 | "Trùng giờ với {tên}" trong tấm và trên dòng; "Lưu lại" vẫn mở | — |
| TC-17 | Widget: sửa chặng → "Xoá chuyến đi lại này" → "Hoàn tác" | Snackbar "Đã xoá di chuyển"; sau "Hoàn tác" dòng trở lại đúng chỗ | — |
| TC-18 | Widget: lưu khi mất mạng → "Thử lại" (repository về bình thường) | Banner mất mạng, nội dung tấm giữ nguyên; lần hai gửi cùng `Idempotency-Key`; snackbar "Đã thêm di chuyển…" | — |
| TC-19 | Widget: `failNextWith(ITINERARY_VERSION_CONFLICT)` khi đổi phương tiện | Hộp thoại "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." + "Tải lại"; chạm thì đọc lại chặng | — |
| TC-20 | Widget RD-63 phương án đang xem (`saved = false`) | Dòng "{n} phút" như cũ, chạm không mở tấm | — |

### A.3 Giả định và câu hỏi mở bản 22/12 (nguyên văn)

**Đã chốt (Sang, 22/12):** chỉ UI và dữ liệu giả; `remoteOverrides` trỏ bản giả; field contract thiếu thì không tự chế.

**Field contract nháp thiếu (không tự thêm; ghi `ESCALATION.md` khi viết contract thật):**
- **Q1 — Ghi chú chặng:** design có ô "Ghi chú: số xe, số ghế…" (≤200 ký tự). `itinerary.md` §2.14, §2.15, §3.5 không có field ghi chú cho `Leg`. Phiếu này không dựng ô đó. Contract thêm field thì làm ở phiếu sau.
- **Q2 — Bến xe, nhà ga, sân bay:** nhóm gợi ý ở tấm chọn điểm không có nguồn trong contract (design page cũng ghi "Ẩn nhóm"). Người dùng vẫn gõ tên được qua "Dùng “…”".
- **Q3 — "Chỉ đường" mở Google Maps:** cần package mở liên kết ngoài (vd `url_launcher`), không nằm trong danh sách đã duyệt hay danh sách gật 22/12. Phiếu này để nút, chạm báo snackbar "Chỉ đường sẽ có ở bản sau." Sang gật package thì một phiếu nhỏ nối cho RD-58, RD-56, RD-57 cùng lúc.
- **Q4 — Phương tiện của chặng tự nhập:** design cho 8 chip, contract §2.14 chỉ nhận `plane`, `train`, `coach`, `ferry`, `private_car` cho chặng `manual`, PRD FR-LT-32 cũng chỉ nói chuyến bay, xe khách, tàu. Phiếu theo contract: 5 chip. Cần sửa design page khi Sang xác nhận.
- **Q5 — Thời gian từng phương tiện chưa chọn:** design muốn mỗi dòng có thời gian ước tính, contract không có. Ghi "chưa xác định" như bảng Dữ liệu hiển thị.

**Cần Sang xác nhận khi duyệt:**
- **A1 — MASTER §4 `LegRow`** ghi "Chỉ xem, không đổi được phương tiện từng chặng"; design page và PRD FR-LT-31 cho đổi. Phiếu theo PRD (cho đổi). MASTER cần sửa ở commit `design(...)` riêng; phiếu không sửa MASTER.
- **A2 — Lối vào RD-58:** design ghi qua menu phương tiện RD-63k. Phiếu cho chạm thẳng dòng chặng. RD-63k làm khi viết lại RD-63.
- **A3 — Hoàn tác 6 giây** theo MASTER §5 ("Xoá một hoạt động, một khoản chi"); contract §2.19 ghi app 5 giây, máy chủ giữ 30 giây. Đề xuất theo MASTER (6 giây), vẫn trong 30 giây của máy chủ.
- **Q6 — Smoke path:** `TEST_PLAN.md` chưa có luồng RD-58. Đề xuất thêm khi đóng nhóm: "RD-63 (lịch đã lưu) → chạm chặng → đổi phương tiện → Đặt giờ đi → lưu chặng qua đêm → xoá → Hoàn tác".

**Giả định kỹ thuật:**
- Lịch RD-63 còn trong bộ nhớ (`Trip`, `PlanDay`, `Stop` với `id` số). Bản giả dùng `trip.id.toString()` và `stop.id.toString()` làm `tripId`, `activityId`. Đây là quy ước chung với TASK-028 (`AppItinerarySource` dùng cùng cách dựng `id` hoạt động), để chặng khớp với hoạt động khi cả hai phiếu cùng vào. Khi TASK-028 đưa lịch sang repository giả có `id` dạng chuỗi theo contract, `LegStop` lấy từ đó, phiếu này không phải sửa repository chặng.
- `legBetween` nhận giờ hai hoạt động chỉ để bản giả tính `lateByMinutes` như máy chủ. Bản thật đọc `lateByMinutes` từ `Leg`, bỏ qua giờ truyền vào.

Yêu cầu chức năng và màn hình bản 22/12: commit `50cab9f` của repo này.
