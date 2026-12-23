# TASK-036: RD-66 — Sắp trễ giờ, điều chỉnh khi trễ, cách đổi khi mưa

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-035-hom-nay-tren-duong (2/2) — TASK-035 khung xem + quyền vị trí → **TASK-036 sắp trễ, điều chỉnh khi trễ, cách đổi khi mưa**
**Dependencies**: TASK-035 (blocks) — dùng `TodayView` (đã đọc `delay`, `rainAlerts`), `FakeTodayRepository`, `TodayController`, `TodayScreen`, `TodayArgs.canEdit`, fixture `today.json` · `ontrip.md` v0.1-draft §2.2 và `itinerary.md` §2.19 (contract, chưa pin, chưa có backend → chạy bằng repository giả) · các phiếu cùng nhóm sửa `lib/core/l10n/arb/app_vi.arb` (file) — xếp lượt khi code
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `lib/core/l10n/gen/app_localizations_vi.dart` (035, 037, 038, 039, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 037, 038, 039, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 037, 038, 039, 043, 044) · `lib/features/on_trip/state/today_controller.dart` (035) · `lib/features/on_trip/presentation/today_screen.dart` (035) · `lib/features/on_trip/domain/today.dart` (035) · `lib/features/on_trip/data/today_mapper.dart` (035) · `lib/features/on_trip/data/fake_today_repository.dart` (035) · `assets/fixtures/on_trip/today.json` (035). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Trên màn RD-66 của TASK-035, thêm phần gợi ý đổi lịch: báo sắp trễ từ 15 phút và cho chọn lùi giờ; báo nơi ngoài trời sắp gặp mưa từ 60% và cho chọn đổi giờ với nơi trong nhà hoặc thay bằng nơi trong nhà. **Lịch chỉ đổi khi người dùng bấm chọn** (R-09.2, nguyên tắc không tự đổi lịch trình), mỗi lần đổi có "Hoàn tác". Chạy bằng dữ liệu giả, mô phỏng `ontrip.md` §2.2 và `itinerary.md` §2.19.

**In-scope:**
- Khung RD-66d (sắp trễ giờ), RD-66e (tấm "Điều chỉnh lịch"), RD-66f (khối mưa và tấm cách đổi khi mưa).
- Gửi lựa chọn `shift_later`, `swap_with_indoor`, `replace_with_indoor` qua repository giả; hoàn tác qua repository giả; tải lại màn sau mỗi lần đổi.
- "Giữ nguyên lịch" ở cả hai tấm: không gửi gì lên máy chủ.

**Out-of-scope:**
- "Đi thẳng tới {nơi sau}" (`skip_to_next`): contract không có tên nơi sau; ẩn theo cột "Khi thiếu" của page spec (§11 Q1).
- Dòng phụ của các lựa chọn cần dữ liệu contract chưa có (§11 Q2, Q3).
- Nhớ "Không nhắc lại nơi này" qua lần mở màn sau: contract không có chỗ lưu (§11 Q4).
- Báo trễ khi không mở ứng dụng: bỏ theo OQ-07.
- Gọi backend thật: phiếu nối backend sau.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-52 · SCR-EU-66 | `docs/rd-spec/FEATURE-LIST.md:230` |
| PRD | FR-CD-52: AC-CD-52.2 (trễ từ 15 phút, lùi giờ, nơi sau chỉ lùi khi bị đè giờ, hoàn tác), AC-CD-52.3 (mưa từ 60% ở nơi ngoài trời, đổi giờ với nơi trong nhà hoặc thay, chỉ đổi khi chọn) | `docs/rd-spec/PRD.md:800`, `:801` |
| Userflow | UF-09, R-09.2 | `docs/rd-spec/USERFLOW.md:377`, `:403` |
| Contract | `docs/rd-spec/api-contracts/ontrip.md` v0.1-draft §2.1 (`delay`, `rainAlerts`), §2.2, §3.1, §4, §5 · `itinerary.md` §2.19 (hoàn tác), §3.1 (`ItineraryResult`), §4 | Chỉ mô phỏng |
| Design | `specs/afp-design/app/pages/rd-66-hom-nay-tren-duong-di.md` khung RD-66d, 66e, 66f; mục "Bố cục" (tấm "Điều chỉnh lịch", tấm cách đổi khi mưa), "Trạng thái", "Tiêu chí hiển thị" · export `specs/afp-design/app/exports/screens/rd-66-hom-nay-tren-duong-di.png`, `@states.png` · prototype `spikes/design/man-66.js` (`OVER.fix66`, `OVER.rain66`, `push66`, `ACT.push66`, `ACT.keep66`) · `MASTER.md` §1 nguyên tắc 1, §4 `BottomSheet`, `Snackbar`, §5 | |
| Rule | 04 (Idempotency-Key giữ nguyên khi thử lại, `messageVi` từ máy chủ), 08 | |
| Chain | TASK-035: domain, DTO, repository giả, màn xem. TASK-036: hiển thị `delay`, `rainAlerts`, gọi §2.2, hoàn tác | |

## 3. Yêu cầu chức năng

- **FR-T036-1 — Thẻ sắp trễ (RD-66d).** `delay.warn = true` thì thẻ nơi kế tiếp đổi sang tông cảnh báo (token cảnh báo của MASTER): dòng đầu icon cảnh báo và "Có thể trễ {thời gian}" (`expectedLateMinutes`); dòng gợi ý "Đi ngay thì tới lúc {giờ}" (= giờ hiện tại theo `serverTime` + `travelMinutes`; `travelMinutes` null thì "Thời gian đi chưa xác định"); nút phụ "Điều chỉnh lịch" khi `canEdit` và `delay.options` có `shift_later`. Người xem (`canEdit = false`) chỉ thấy cảnh báo, không có nút. `warn = false` hoặc `delay = null`: thẻ như TASK-035. App không tự tính trễ; chỉ đọc `warn` của máy chủ.
- **FR-T036-2 — Tấm "Điều chỉnh lịch" (RD-66e).** Tiêu đề "Điều chỉnh lịch", phụ "Tới {nơi} lúc {giờ tới}, trễ {thời gian}". Lựa chọn:
  - "Lùi sang {giờ}": `shiftMinutes` = `expectedLateMinutes` làm tròn lên bội số 5; `{giờ}` = `startTime` + `shiftMinutes`. Chỉ hiện khi `options` có `shift_later` và `shiftMinutes` trong 5–240 (contract §2.2). Không có dòng phụ (§11 Q2).
  - "Giữ nguyên lịch", phụ "Bạn tự sắp xếp trên đường": đóng tấm, không gửi gì.
  Chọn "Lùi sang" → `adjust(tripId, TodayAdjustment.shiftLater(activityId, activityVersion, shiftMinutes), idempotencyKey)`. Thành công: đóng tấm, snackbar "{nơi} lùi sang {giờ}" kèm "Hoàn tác" khi `undo` khác `null`, rồi gọi lại §2.1.
- **FR-T036-3 — Khối mưa (RD-66f, trên màn).** Lấy mục đầu của `rainAlerts` chưa nằm trong danh sách "giữ nguyên" của phiên. Khối đặt dưới khối xin vị trí, trên mục thời tiết: icon mưa, "{buổi} {nay | mai} có thể mưa" (buổi theo `startTime`: trước 11:00 "Sáng", trước 14:00 "Trưa", trước 18:00 "Chiều", còn lại "Tối", theo `man-66.js` `part66`; "mai" khi `startTime` không sau giờ hiện tại, §11 Q3), "{placeName} ở ngoài trời. Khả năng mưa {p}% trong khoảng {startTime}–chưa xác định." (thiếu giờ kết thúc, §11 Q3), nút "Xem cách đổi" khi `canEdit`. App không lọc lại theo 60% hay trong nhà, ngoài trời: máy chủ đã lọc (contract §2.1 quy tắc 5). `rainAlerts` rỗng: không có khối. Khối vẫn hiện ở RD-66g.
- **FR-T036-4 — Tấm cách đổi khi mưa (RD-66f).** Tiêu đề "{buổi} {nay | mai} mưa {p}%", phụ "{placeName}, {startTime}–chưa xác định". Lựa chọn theo `options[]`:
  - `swap_with_indoor`: "Đổi giờ với {withPlaceName}". Gửi `swapWithIndoor(activityId, activityVersion, withActivityId)`. Thành công: snackbar "Đã đổi lịch trình" + "Hoàn tác" (§11 A1).
  - `replace_with_indoor`: "Thay bằng {placeName của lựa chọn}". Gửi `replaceWithIndoor(activityId, activityVersion, placeId)`. Thành công: snackbar "Đã thay bằng {nơi}" + "Hoàn tác".
  - `options` rỗng: dòng "Chưa tìm được nơi trong nhà phù hợp."
  - Luôn có "Giữ nguyên lịch", phụ "Không nhắc lại nơi này": thêm `activityId` vào danh sách "giữ nguyên" trong controller (sống tới khi rời màn), khối mưa của nơi đó ẩn, snackbar "Giữ nguyên lịch trình" + "Hoàn tác" (bỏ khỏi danh sách, khối hiện lại). Không gửi gì lên máy chủ.
  Hai lựa chọn đổi không có dòng phụ (§11 Q2).
- **FR-T036-5 — Repository, DTO, hoàn tác.** `TodayRepository` thêm `adjust(String tripId, TodayAdjustment a, String idempotencyKey)` → `Result<AdjustmentResult>` và `undo(String tripId, String undoToken, String idempotencyKey)` → `Result<void>`. `AdjustmentResult { changedActivityIds, undoToken?, undoExpiresAt? }`. DTO `freezed` ở `data/dto/adjustment_dto.dart`: request §2.2 (`type`, `activityId`, `activityVersion`, `shiftMinutes`, `withActivityId`, `placeId`; field không dùng thì không gửi) và phần `ItineraryResult` app đọc (`changedActivityIds`, `undo{token, expiresAt}`; bỏ qua `itinerary`, `unscheduledSuggestionId`). Controller sinh `Idempotency-Key` bằng `lib/core/network/uuid_v7.dart` một lần cho mỗi lựa chọn và giữ nguyên khi "Thử lại" (rule 04). "Hoàn tác" hiện 5 giây (`itinerary.md` §2.19); bấm thì gọi `undo`, xong gọi lại §2.1. `FakeTodayRepository`: giữ trạng thái trong bộ nhớ; `adjust` đọc `assets/fixtures/on_trip/adjustment.json`, sau đó `fetch` trả biến thể không còn trễ (sau `shift_later`) hoặc bỏ mục mưa đã đổi; `undo` trả lại trạng thái trước. Biến thể mới trong `today.json`: `late` (contract §5 "có `position` xa, ước tính trễ 20 phút": `warn = true`, `options = ["shift_later","skip_to_next"]`) và `rain` (contract §2.1 ví dụ: một `rainAlerts` 2 `options`), cùng `rain_no_options` (`options = []`). Tham số dựng của bản giả cho test: `viewer` (adjust trả `403 TRIP_NOT_EDITOR`), `staleVersion` (trả `409 ITINERARY_ACTIVITY_VERSION_CONFLICT`), `undoExpired` (undo trả `410 ITINERARY_UNDO_EXPIRED`).
- **FR-T036-6 — Lỗi khi đổi.** Đang gửi: các lựa chọn trong tấm tắt, có vòng chờ ở lựa chọn đã bấm. Lỗi thì lịch không đổi, tấm đóng, snackbar theo §7. Mất mạng, 5xx: snackbar câu mất mạng hoặc câu lỗi kèm "Thử lại" gửi lại đúng request và đúng `Idempotency-Key`.

## 4. Giao diện & Trạng thái

Design: `specs/afp-design/app/pages/rd-66-hom-nay-tren-duong-di.md`, khung RD-66d, RD-66e, RD-66f; export `rd-66-hom-nay-tren-duong-di.png`, `@states.png`. Đối chiếu thêm prototype `spikes/design/man-66.js`. Tấm dùng `BottomSheet` của MASTER; lựa chọn là dòng có icon, tiêu đề, phụ, mũi tên (page spec: "danh sách lựa chọn có icon và mũi tên trong tấm điều chỉnh", MASTER chưa có, dựng trong `today_sheets.dart` bằng token có sẵn).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Sắp trễ | `delay.warn = true` | Thẻ tông cảnh báo, "Có thể trễ {x}", "Đi ngay thì tới lúc {giờ}" | "Điều chỉnh lịch" (khi `canEdit`) |
| Tấm điều chỉnh | Bấm "Điều chỉnh lịch" | "Điều chỉnh lịch", "Tới {nơi} lúc {giờ}, trễ {x}" | "Lùi sang {giờ}" · "Giữ nguyên lịch" |
| Đã lùi giờ | `adjust` thành công | Snackbar "{nơi} lùi sang {giờ}" | "Hoàn tác" (5 giây) |
| Có thể mưa | `rainAlerts` có mục chưa giữ nguyên | Khối mưa trên mục thời tiết | "Xem cách đổi" (khi `canEdit`) |
| Tấm cách đổi | Bấm "Xem cách đổi" | "{buổi} mưa {p}%", các lựa chọn hoặc "Chưa tìm được nơi trong nhà phù hợp." | Đổi giờ · Thay bằng · "Giữ nguyên lịch" |
| Đã đổi vì mưa | `adjust` thành công | Snackbar "Đã đổi lịch trình" hoặc "Đã thay bằng {nơi}" | "Hoàn tác" |
| Giữ nguyên | Chọn "Giữ nguyên lịch" ở tấm mưa | Khối mưa của nơi đó ẩn, snackbar "Giữ nguyên lịch trình" | "Hoàn tác" |
| Đang gửi | Chờ `adjust` hoặc `undo` | Lựa chọn tắt, vòng chờ | Không |
| Lỗi khi đổi | §7 | Snackbar `messageVi` hoặc câu lỗi, mất mạng; lịch giữ nguyên | "Thử lại" với mất mạng, 5xx |

Bốn trạng thái tải màn (đang tải, rỗng, lỗi, mất mạng) đã có ở TASK-035 và không đổi; phiếu này chỉ thêm thao tác, nên lỗi và mất mạng của thao tác hiện bằng snackbar có "Thử lại" (TC-08).

## 5. Giao diện tích hợp & Dữ liệu

Không có bản `remote`. Bản giả **mô phỏng** hai endpoint dưới đây; §2.1 dùng lại của TASK-035.

**`POST /api/app/v1/trip/trips/{tripId}/today/adjustments`** (`ontrip.md` §2.2). Header `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `type` | enum | ✔ | `shift_later` · `skip_to_next` · `swap_with_indoor` · `replace_with_indoor` | Ba giá trị trừ `skip_to_next` |
| `activityId` | UUIDv7 | ✔ | Hoạt động của ngày xem | `next.activity.activityId` (trễ) hoặc `rainAlerts[].activityId` (mưa) |
| `activityVersion` | integer | ✔ | `version` hiện tại của hoạt động | **Chưa có nguồn** (§11 Q5); bản giả không kiểm |
| `shiftMinutes` | integer | ✔ nếu `shift_later` | 5–240, bội số của 5 | `expectedLateMinutes` làm tròn lên bội số 5 |
| `withActivityId` | UUIDv7 | ✔ nếu `swap_with_indoor` | Hoạt động trong nhà cùng ngày | `options[].withActivityId` |
| `placeId` | UUIDv7 | ✔ nếu `replace_with_indoor` | Nơi trong nhà của chuyến | `options[].placeId` |

Response `200`: `ItineraryResult` (`itinerary.md` §3.1). App đọc:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `changedActivityIds` | UUIDv7[] | không | Giữ trong `AdjustmentResult` |
| `undo.token` | string | `undo` có thể null | Nút "Hoàn tác" |
| `undo.expiresAt` | ISO UTC | `undo` có thể null | Không dùng để tính 5 giây; chỉ giữ |

Không đọc `itinerary`, `unscheduledSuggestionId`; sau khi đổi app gọi lại §2.1.

**`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/undo`** (`itinerary.md` §2.19). Header `Idempotency-Key` bắt buộc. Request: `undoToken` (string, ✔). Response `200`: `ItineraryResult`, app bỏ qua thân, gọi lại §2.1.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ. Danh sách "giữ nguyên" và token hoàn tác chỉ sống trong controller của màn; rời màn là bỏ.

## 6. Quy tắc nghiệp vụ & Biên

- **Không tự đổi lịch** (R-09.2, MASTER §1 nguyên tắc 1): không có đường nào gọi `adjust` ngoài lúc người dùng bấm một lựa chọn. Mở màn, làm mới 5 phút, bật vị trí đều không gửi `adjust`. "Giữ nguyên lịch" không gửi gì.
- **Lùi giờ:** chỉ lùi hoạt động này; nơi sau chỉ lùi khi bị đè giờ, do máy chủ làm (contract §2.2 quy tắc 1). App không tự tính lại giờ các nơi sau.
- **Số phút lùi:** làm tròn lên bội số 5 (prototype `ceil66`). Ví dụ trễ 20 → 20; trễ 22 → 25. Ngoài 5–240 thì ẩn "Lùi sang".
- **Hoàn tác:** hiện 5 giây; mỗi thao tác một lần; `undo = null` thì không có nút. "Hoàn tác" của "Giữ nguyên lịch" chỉ xử lý trên máy.
- **Idempotency (rule 04):** một khoá cho một lựa chọn; "Thử lại" dùng lại khoá; lựa chọn mới thì khoá mới.
- **Người xem:** không thấy "Điều chỉnh lịch", "Xem cách đổi" (contract §1.2: đổi lịch chỉ `owner`, `editor`). Máy chủ vẫn trả `403 TRIP_NOT_EDITOR` thì báo `messageVi`.
- **Cùng lúc trễ và mưa:** hiện cả thẻ cảnh báo và khối mưa; mỗi tấm độc lập.
- **Đang gửi:** không mở tấm khác, không cho bấm lựa chọn thứ hai.
- **Không log** vị trí, token; `undoToken` không in ra log.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Snackbar `messageVi`; ẩn hai nút đổi tới khi rời màn |
| `TRIP_NOT_ONGOING` | 409 | Chuyến này chưa hoặc không còn đang đi. | This trip isn't in progress. | Snackbar `messageVi`, đóng màn về RD-11 |
| `ITINERARY_ACTIVITY_VERSION_CONFLICT` | 409 | Hoạt động này vừa được người khác sửa. | This activity was just changed by someone else. | Snackbar `messageVi`, gọi lại §2.1 |
| `ONTRIP_ADJUSTMENT_INVALID` | 422 | Cách đổi lịch này chưa hợp lệ. | This change isn't valid. | Snackbar `messageVi`, gọi lại §2.1 |
| `ITINERARY_VALIDATION_FAILED` | 422 | theo `itinerary-api.md` GĐ1 §4.1 | theo GĐ1 | Snackbar `messageVi` (vd lùi qua nửa đêm) |
| `ITINERARY_ACTIVITY_NOT_FOUND`, `TRIP_NOT_FOUND` | 404 | theo contract | theo contract | Snackbar `messageVi`, gọi lại §2.1 |
| `ITINERARY_PLACE_NOT_ALLOWED` | 422 | theo GĐ1 | theo GĐ1 | Snackbar `messageVi`, gọi lại §2.1 |
| `ITINERARY_UNDO_EXPIRED` | 410 | Đã quá thời gian hoàn tác. | The undo window has passed. | Snackbar `messageVi` |
| `ITINERARY_UNDO_CONFLICT` | 409 | Không hoàn tác được vì lịch đã đổi tiếp. | Cannot undo because the itinerary changed since. | Snackbar `messageVi`, gọi lại §2.1 |
| `ITINERARY_UNDO_NOT_FOUND` | 404 | Không có thao tác nào để hoàn tác. | Nothing to undo. | Snackbar `messageVi` |
| `COMMON_IDEMPOTENCY_*` | theo README | theo README | theo README | Snackbar câu lỗi chung |
| Mất mạng | — | — | — | Snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." + "Thử lại" (cùng khoá) |
| 5xx, body lạ | 5xx | — | — | Snackbar "Đã có lỗi xảy ra. Vui lòng thử lại." + "Thử lại" (cùng khoá) |

Bản giả trả được: `TRIP_NOT_EDITOR` (`viewer`), `ITINERARY_ACTIVITY_VERSION_CONFLICT` (`staleVersion`), `ITINERARY_UNDO_EXPIRED` (`undoExpired`), `OfflineFailure` và `ServerFailure` theo `MockScenario`. `messageEn` null thì dùng `messageVi`.

## 8. NFR liên quan

- Rule 04: Idempotency-Key giữ nguyên khi thử lại; câu lỗi lấy từ `messageVi`; không log token.
- Trợ năng: dòng lựa chọn trong tấm ≥48dp, đọc được cả tiêu đề và phụ; cỡ chữ 130% không cắt chữ "Lùi sang {giờ}"; thẻ cảnh báo không chỉ dựa vào màu (có icon và chữ "Có thể trễ").
- Không thêm package, không thêm quyền máy.
- Coverage dòng ≥70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN máy chủ trả `delay.warn = true` THE SYSTEM SHALL đổi thẻ nơi kế tiếp sang tông cảnh báo với "Có thể trễ {x}" và "Đi ngay thì tới lúc {giờ}", và không đổi lịch cho tới khi người dùng chọn (AC-CD-52.2).
- AC-2: WHEN người dùng chọn "Lùi sang {giờ}" trong "Điều chỉnh lịch" THE SYSTEM SHALL gửi đúng một yêu cầu `shift_later` với `shiftMinutes` là số phút trễ làm tròn lên bội số 5, rồi báo "{nơi} lùi sang {giờ}" kèm "Hoàn tác".
- AC-3: WHEN người dùng bấm "Hoàn tác" trong 5 giây THE SYSTEM SHALL gửi yêu cầu hoàn tác với `undoToken` vừa nhận và tải lại màn.
- AC-4: WHEN người dùng chọn "Giữ nguyên lịch" ở bất kỳ tấm nào THE SYSTEM SHALL không gửi yêu cầu đổi lịch; ở tấm mưa THE SYSTEM SHALL ẩn khối mưa của nơi đó trong phiên và báo "Giữ nguyên lịch trình" kèm "Hoàn tác".
- AC-5: WHEN máy chủ trả mục `rainAlerts` THE SYSTEM SHALL hiện khối "{buổi} {nay | mai} có thể mưa" với "Xem cách đổi"; WHEN `rainAlerts` rỗng THE SYSTEM SHALL không hiện khối (AC-CD-52.3).
- AC-6: WHEN người dùng chọn "Đổi giờ với {nơi}" hoặc "Thay bằng {nơi}" THE SYSTEM SHALL gửi đúng một yêu cầu `swap_with_indoor` hoặc `replace_with_indoor` với `withActivityId` hoặc `placeId` của lựa chọn đó; IF `options` rỗng THEN THE SYSTEM SHALL hiện "Chưa tìm được nơi trong nhà phù hợp."
- AC-7: WHILE người dùng là Người xem THE SYSTEM SHALL hiện cảnh báo trễ và khối mưa nhưng không hiện "Điều chỉnh lịch", "Xem cách đổi".
- AC-8: IF yêu cầu đổi lịch lỗi THEN THE SYSTEM SHALL giữ nguyên lịch và báo `messageVi`; IF mất mạng hoặc 5xx THEN THE SYSTEM SHALL cho "Thử lại" gửi lại với cùng `Idempotency-Key`.
- AC-9: THE SYSTEM SHALL không gửi yêu cầu đổi lịch khi mở màn, làm mới hay bật vị trí.

## 10. Test Cases (≥3)

Test theo TDD (`test(TASK-036)` đỏ trước `feat(TASK-036)`, trừ khi `00-authority` §B). Giữ nguyên expected của test TASK-035 (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `adjustment_dto_test`: request `shiftLater(…, 20)` · `swapWithIndoor` · `replaceWithIndoor` | JSON đúng `{type: shift_later, activityId, shiftMinutes: 20}` (không có `withActivityId`, `placeId`) · có `withActivityId` · có `placeId` | — |
| TC-02 | `adjustment_dto_test`: parse `assets/fixtures/on_trip/adjustment.json` có thêm `itinerary` và field lạ; `undo = null` | `changedActivityIds`, `undoToken` đúng; field khác bỏ qua · `undoToken = null` | — |
| TC-03 | `adjustment_dto_test`: parse khoá `late`, `rain`, `rain_no_options` của `today.json` | `warn = true`, `expectedLateMinutes = 20` · một mục mưa 65%, 2 lựa chọn · `options` rỗng | — |
| TC-04 | Widget biến thể `late` (serverTime 11:20, next 11:30, `travelMinutes` 30) | "Có thể trễ 20 phút", "Đi ngay thì tới lúc 11:50", nút "Điều chỉnh lịch"; repository chưa nhận `adjust` nào | — |
| TC-05 | Widget: "Điều chỉnh lịch" → "Lùi sang 11:50" → bấm "Hoàn tác" | Tấm có "Tới {nơi} lúc 11:50, trễ 20 phút"; một `adjust` `shift_later` `shiftMinutes` 20; snackbar "{nơi} lùi sang 11:50"; một `undo` đúng token; `fetch` được gọi lại sau mỗi bước | — |
| TC-06 | Widget: "Điều chỉnh lịch" → "Giữ nguyên lịch" · tấm mưa → "Giữ nguyên lịch" → "Hoàn tác" | Không có `adjust` · không có `adjust`, khối mưa ẩn, snackbar "Giữ nguyên lịch trình"; sau "Hoàn tác" khối hiện lại | — |
| TC-07 | Widget biến thể `rain` (mưa 08:00, serverTime 09:30) → "Xem cách đổi" → "Đổi giờ với Bảo tàng Chăm" · "Thay bằng Bảo tàng Điêu khắc Chăm" · biến thể `rain_no_options` | Khối "Sáng mai có thể mưa"; một `adjust` `swap_with_indoor` đúng `withActivityId`, snackbar "Đã đổi lịch trình" · một `adjust` `replace_with_indoor` đúng `placeId`, snackbar "Đã thay bằng Bảo tàng Điêu khắc Chăm" · dòng "Chưa tìm được nơi trong nhà phù hợp." | — |
| TC-08 | Widget lỗi thao tác: `MockScenario.offline` khi bấm "Lùi sang" → chuyển `normal` → "Thử lại" · `MockScenario.error` | Snackbar câu mất mạng + "Thử lại"; lần hai cùng `Idempotency-Key`; thành công · snackbar câu lỗi chung + "Thử lại"; lịch không đổi | — |
| TC-09 | Widget bản giả `viewer` mà `canEdit = true` · `canEdit = false` | Snackbar "Bạn chỉ xem được lịch trình này, không sửa được." · không có "Điều chỉnh lịch", "Xem cách đổi" nhưng có "Có thể trễ", khối mưa | — |
| TC-10 | Widget bản giả `staleVersion` · `undoExpired` | Snackbar "Hoạt động này vừa được người khác sửa.", `fetch` gọi lại · snackbar "Đã quá thời gian hoàn tác." | — |
| TC-11 | Widget: biến thể `late` mở màn, pump 5 phút, cho phép vị trí | Số lần `adjust` = 0 (R-09.2) | — |
| TC-12 | Máy thật (người làm): ảnh `adb exec-out screencap -p` RD-66d, 66e, 66f | Khớp export, trừ phần ẩn ở §11 | — |

**Map TEST_PLAN:** chưa có SP cho RD-66 (TASK-035 §11 A3). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** UI dữ liệu giả, chưa nối staging; cả `fakeOverrides` và `remoteOverrides` trỏ bản giả (đã gắn ở TASK-035).

**Cần Sang xác nhận khi duyệt:**
- **A1 — Snackbar sau "Đổi giờ với".** Design ghi "{nơi} sang {giờ}", cần giờ mới của nơi bị đổi; `ItineraryResult` có lịch mới nhưng app không đọc `itinerary` ở phiếu này. Tạm dùng câu của contract §2.2 "Đã đổi lịch trình". Cách khác: đọc giờ mới từ `itinerary` trong response (thêm DTO lịch trình vào feature này).
- **A2 — "Hoàn tác" 5 giây** theo `itinerary.md` §2.19; MASTER §5 ghi 6 giây cho xoá. Phiếu dùng 5 giây.

**Field contract thiếu (không tự chế; ẩn hoặc nhãn thiếu):**
- **Q1:** "Đi thẳng tới {nơi sau}" (`skip_to_next`): `TodayView` không có tên nơi sau. Ẩn theo cột "Khi thiếu" của page spec. Đề xuất thêm tên nơi sau vào `delay` hoặc `rest[]` (TASK-035 Q1).
- **Q2:** dòng phụ "{nơi sau} lùi sang {giờ}, …" / "Các nơi sau giữ nguyên giờ" của "Lùi sang"; dòng phụ "{nơi} sang {giờ}, lúc đó mưa {p}%. {nơi kia} lên {giờ}" của "Đổi giờ với"; dòng phụ "Ở trong nhà, mở cửa {giờ}–{giờ}. {nơi} chuyển vào dự phòng" của "Thay bằng": contract thiếu giờ các nơi sau, giờ của nơi trong nhà, giờ mở cửa. Không hiện dòng phụ.
- **Q3:** `rainAlerts[]` không có `date` và giờ kết thúc. Tạm: "mai" khi `startTime` không sau giờ hiện tại, còn lại "nay"; giờ kết thúc hiện "chưa xác định". Hiện sai "nay" với nơi ngày mai có giờ muộn hơn giờ hiện tại. Đề xuất thêm `date`, `endTime` vào §3.1.
- **Q4:** "Không nhắc lại nơi này": contract không có chỗ lưu; app chỉ nhớ trong phiên màn. Mở lại màn thì khối mưa hiện lại.
- **Q5 (chặn nối backend):** §2.2 bắt buộc `activityVersion`, nhưng `TodayView.next.activity` và `rainAlerts[]` không có `version`. Bản giả không kiểm nên phiếu chạy được; trước khi nối backend phải ghi ESCALATION xin thêm `version` vào hai chỗ đó, không tự đoán số.
- **Q6:** page spec mục "Khi thiếu" ghi "Dự phòng: Ẩn lựa chọn Đi thẳng tới, Thay bằng"; contract mới có `replace_with_indoor` không cần dự phòng. Phiếu theo contract: hiện "Thay bằng" khi máy chủ trả lựa chọn.

**Rủi ro:** không thêm package. Trạng thái của bản giả chỉ mô phỏng thô (sau khi lùi thì hết trễ); lịch thật do máy chủ tính.

## 12. Files to Create/Modify

- `lib/features/on_trip/domain/today.dart` — sửa (`TodayAdjustment`, `AdjustmentResult`, `adjust`, `undo`)
- `lib/features/on_trip/data/dto/adjustment_dto.dart` — tạo mới
- `lib/features/on_trip/data/dto/adjustment_dto.freezed.dart` — tạo mới
- `lib/features/on_trip/data/dto/adjustment_dto.g.dart` — tạo mới
- `lib/features/on_trip/data/today_mapper.dart` — sửa
- `lib/features/on_trip/data/fake_today_repository.dart` — sửa
- `lib/features/on_trip/state/today_controller.dart` — sửa
- `lib/features/on_trip/presentation/today_screen.dart` — sửa
- `lib/features/on_trip/presentation/today_sheets.dart` — tạo mới (tấm "Điều chỉnh lịch", tấm cách đổi khi mưa)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `assets/fixtures/on_trip/today.json` — sửa (khoá `late`, `rain`, `rain_no_options`)
- `assets/fixtures/on_trip/adjustment.json` — tạo mới
- `test/features/on_trip/adjustment_dto_test.dart` — tạo mới (TC-01 → TC-03)
- `test/features/on_trip/today_adjust_test.dart` — tạo mới (TC-04 → TC-11)

Tổng 16 file. Hai file sinh tự động ra từ `dart run build_runner build`; hai file `gen/*` từ `flutter gen-l10n`. Khoá ARB mới: `todayLateBy`, `todayArriveIfLeaveNow`, `todayAdjust`, `todayAdjustSheetTitle`, `todayAdjustSheetSub`, `todayShiftTo`, `todayKeepPlan`, `todayKeepPlanSubLate`, `todayKeepPlanSubRain`, `todayShifted`, `todayRainTitle`, `todayRainBody`, `todayRainSeeOptions`, `todayRainSheetTitle`, `todayRainSheetSub`, `todaySwapWith`, `todayReplaceWith`, `todayNoIndoor`, `todayChanged`, `todayReplaced`, `todayKeptPlan`, `todayUndo`, `todayPartMorning`, `todayPartNoon`, `todayPartAfternoon`, `todayPartEvening`, `todayToday`, `todayTomorrow` (khoá đã có thì dùng lại).
