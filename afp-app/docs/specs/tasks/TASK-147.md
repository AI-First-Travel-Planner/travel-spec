# TASK-147: RD-56 — Địa chỉ thật của nơi ở tấm dưới và thẻ nổi trên ghim

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-147-ban-do-anh-dia-chi (1/3): **TASK-147 địa chỉ thật** → TASK-146 che URL ảnh ký trong nhật ký gỡ lỗi → TASK-145 dải ảnh của nơi. Cùng nối tiếp CH-031-ban-do-chuyen-di (TASK-143, đã merge): TASK-147 và 145 là việc sau TASK-143, chưa nằm trong chuỗi đó.
**Dependencies**: TASK-143 (blocks, đã merge PR #167) — thẻ nổi `MapPin.calloutSubtitle`, tấm dưới hai nút, dòng địa chỉ tạm ghi tên điểm đến · TASK-086 (blocks, đã merge PR #121) — `TripMap`, `TripMapStop`, mapper đọc `Place` của lịch trình · TASK-087 (file) — cùng sửa `lib/features/map/presentation/trip_map_screen.dart`, `trip_map_sheet.dart`; TASK-087 chưa có mã ở `main` (28/12), phiếu nào vào sau thì rebase · `itinerary-api.md` v0.15 §2.7, §3.4 và `place-api.md` v0.5 §3.1 (contract, đã ký; `Place.address` có từ v0.2, field dùng không đổi qua các bản sau). Không gọi thêm endpoint nào.
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-147` (28/12) ra, sau khi bỏ ba file l10n khỏi §12: (a) với phiếu chưa có mã ở `main`: `trip_map_sheet.dart`, `trip_map_screen.dart`, `test/support/trip_map_sample.dart` (TASK-087); `trip_map.dart`, `trip_map_mapper.dart`, `trip_map_dto.dart` cùng hai file sinh mã, `trip_map_sheet.dart`, `trip_map_screen.dart`, `trip_map_sample.dart`, `trip_map_screen_test.dart` (TASK-145, `blocks` bởi phiếu này); (b) các file còn lại trùng TASK-086 và TASK-143, đã merge. Làm lần lượt: 147 → 146 → 145, rebase trước khi mở PR.
**Trạng thái**: Nháp 28/12/2026, tách từ yêu cầu "phiếu ảnh và địa chỉ thật của nơi" (journal `docs/progress/journal/2026-12-28-task-145-146-147-ban-do-anh-dia-chi.md`). Sang chốt 28/12: tách địa chỉ (phiếu này) và ảnh (TASK-145). Cỡ M: 11 file ở §12 (trong mốc 12 của rule 11), 0 endpoint mới, 1 màn. Journal ledger đã mở ở app PR (nhánh `app/docs/task-144-145-anh-dia-chi`), chưa merge lúc viết.

## 1. Mục đích & Phạm vi

Ở RD-56, dòng địa chỉ của thẻ nơi (tấm dưới) và dòng thứ hai của thẻ nổi trên ghim đang ghi **tên điểm đến của chuyến** ("Đà Nẵng"), vì lúc viết TASK-086 contract chưa có địa chỉ. Contract đã có `Place.address` từ `place-api.md` v0.2, và lịch trình app đang tải đã mang `place` nhúng trong từng hoạt động. Phiếu này đọc địa chỉ thật và hiện ở hai chỗ, thiếu thì ghi "Địa chỉ: chưa xác định" (BR-01: thiếu không thay bằng dữ liệu khác).

**Trong phạm vi**
- Đọc `days[].activities[].place.address` từ `GET …/itinerary` (lời gọi TASK-086 đã có), đưa vào `TripMapStop.address`.
- Dòng địa chỉ ở thẻ tấm dưới: địa chỉ thật; thiếu thì "Địa chỉ: chưa xác định"; nơi không định vị được vẫn ghi "Không định vị được trên bản đồ" như cũ.
- Dòng địa chỉ ở thẻ nổi trên ghim: hai phần đầu của địa chỉ; thiếu thì "Địa chỉ: chưa xác định".
- Sửa dòng "Địa chỉ, ảnh" trong mục "Dữ liệu hiển thị" của `rd-56-ban-do-chuyen-di.md` (đang ghi "Chưa có trong contract"): commit `design(rd-56)` riêng trong PR spec này, vì chỉ sửa chữ mô tả nguồn dữ liệu (rule 08, đổi chữ nhỏ).

**Ngoài phạm vi**
- Ảnh của nơi: TASK-145.
- Mở địa chỉ trong Google Maps, sao chép địa chỉ.
- Đổi thanh trên: vẫn ghi tên điểm đến của chuyến (`TripMapScreen.title`).
- Địa chỉ của nơi không có toạ độ ở thẻ tấm dưới: giữ "Không định vị được trên bản đồ" theo page spec (Bố cục, tấm dưới thu gọn).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must): AC-LT-35.1 (thẻ nơi khi đổi nơi). BR-01 (thiếu ≠ 0) |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:247`) |
| Design | `afp-design/app/pages/rd-56-ban-do-chuyen-di.md`: "Bố cục" (thẻ nổi: "hai phần đầu địa chỉ"; tấm dưới: "Địa chỉ; nơi không định vị được thì ghi …"), "Dữ liệu hiển thị" · export `afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png`, `rd-56-ban-do-chuyen-di@states.png` · `MASTER.md` §9 (nhãn dữ liệu thiếu) |
| Contract CONSUME | `itinerary-api.md` v0.15 §2.7 `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`, §3.4 `Activity.place` · `place-api.md` v0.5 §3.1 `Place.address` · `registry.md` |
| Consumer | Người dùng cuối (EU) |
| ADR | ADR-E05 (bản đồ hiển thị) |
| Rule | 03 luật 2, 3, 5 · 04 (dữ liệu thiếu, 4 trạng thái) · 08 (nhãn dữ liệu thiếu dùng đúng chữ) · 09 |
| Chain | TASK-145 đọc `placeId` từ lời gọi bản đồ (`route-api.md` v0.2 §3.1), không dùng lời gọi lịch trình của phiếu này; hai phiếu chỉ chung việc sửa tấm dưới |

## 3. Yêu cầu chức năng

**FR-T147-1: Đọc địa chỉ.**
- `MapPlaceDto` (`lib/features/map/data/dto/trip_map_dto.dart`) thêm `address` (`String?`). Field khác của `Place` bỏ qua như cũ.
- `TripMapStop` thêm `address` (`String?`).
- `trip_map_mapper.dart`: `address` lấy từ `activity?.place?.address`, cắt khoảng trắng hai đầu; chuỗi rỗng sau khi cắt thành `null`. Không cắt độ dài (contract: tối đa 255 ký tự; giao diện tự cắt bằng dấu "…"). Hoạt động có ở bản đồ mà không có ở lịch: `address = null` như `rating`.

**FR-T147-2: Dòng địa chỉ ở thẻ tấm dưới.**
- Nơi có toạ độ: hiện `stop.address`; `null` thì hiện "Địa chỉ: chưa xác định" (dùng lại khoá `placeDetailAddressUnknown` đã có ở `app_vi.arb` (đúng chữ của `place-api.md` §3.1; không thêm chuỗi mới, nên không sửa l10n)). Một dòng, cắt bằng "…" khi dài.
- Nơi không có toạ độ: giữ "Không định vị được trên bản đồ" (`mapUnlocatable`), kể cả khi có địa chỉ.
- `TripMapStopPager` bỏ tham số `city`, `_StopCard` bỏ tham số `city`: không còn dùng tên điểm đến làm địa chỉ. Thanh trên vẫn ghi `TripMapScreen.title`.

**FR-T147-3: Địa chỉ ở thẻ nổi.**
- `calloutSubtitle` của ghim đang chọn: hai phần đầu của `stop.address` ngăn bằng dấu phẩy (bỏ phần rỗng); một phần thì giữ nguyên. `address = null` thì `calloutSubtitle = "Địa chỉ: chưa xác định"`, để thẻ vẫn đủ hai dòng (`MapPin.hasCallout` cần cả hai dòng).
- Bỏ hàm `_firstTwoParts(widget.title)` và việc dùng tên điểm đến ở `trip_map_screen.dart`; hàm tách hai phần đầu giữ lại, áp cho địa chỉ.

## 4. Giao diện & Trạng thái

Design page và export ở §2. Token từ `AppColors`, `AppTypography`; không chép mã màu từ ảnh. Mọi chữ qua l10n, không hardcode (rule 03 luật 5); phiếu này không thêm chuỗi mới.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56, 56b, 56d | Nơi có toạ độ, có địa chỉ | Dòng địa chỉ thật ở thẻ; thẻ nổi ghi hai phần đầu địa chỉ | Như TASK-143 |
| RD-56 | Nơi có toạ độ, thiếu địa chỉ | "Địa chỉ: chưa xác định" ở thẻ và ở thẻ nổi | Như TASK-143 |
| RD-56e | Nơi không có toạ độ | "Không định vị được trên bản đồ"; không có ghim nên không có thẻ nổi | Như TASK-143 |
| — | Đang tải, rỗng, lỗi, mất mạng, không có bản đồ | Giữ nguyên TASK-086 §4: phiếu này không đổi các trạng thái đó | Như TASK-086 |
| RD-56f | Bản tối | Chữ địa chỉ dùng `AppColors.textMuted` theo token, tự đổi theo công tắc | Như TASK-143 |

Trợ năng: thẻ tấm dưới đọc "Nơi {i}, ngày {n}: {tên}" (TASK-086); nhãn đó không gồm địa chỉ, nhưng dòng địa chỉ vẫn là chữ nên trình đọc màn hình đọc được khi duyệt từng dòng. Thẻ nổi giữ `ExcludeSemantics` (TASK-143).

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới. Đọc lại lời gọi của TASK-086.

### `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (`itinerary-api.md` v0.15 §2.7)

Request: không đổi. Response `200` `{ success, data: Itinerary }`. App dùng thêm một field:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `days[].activities[].place.address` | string (một dòng, ≤ 255 ký tự) | ✔ | Địa chỉ hiện ở thẻ tấm dưới và thẻ nổi; `null` ⇒ "Địa chỉ: chưa xác định" (`place-api.md` §3.1) |

Các field khác của `Place` (`id`, `coverPhoto`, `category`, …) bỏ qua ở phiếu này (`id` không dùng ở phiếu này; TASK-145 lấy `placeId` từ lời gọi bản đồ).

## 5b. Data model & Migration

n/a: không lưu cục bộ. `TripMapStop.address` là model hiển thị trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

- Thiếu địa chỉ ≠ chuỗi rỗng ≠ tên điểm đến: ba trường hợp đều thành `null`/"Địa chỉ: chưa xác định" ở nơi có toạ độ; tuyệt đối không thay bằng tên điểm đến (BR-01).
- Địa chỉ chỉ có khoảng trắng hoặc rỗng: coi là `null`.
- Địa chỉ không có dấu phẩy: thẻ nổi hiện nguyên chuỗi.
- Địa chỉ có nhiều dấu phẩy ("a, b, c, d"): thẻ nổi hiện "a, b"; thẻ tấm dưới hiện đủ chuỗi, cắt bằng "…" ở một dòng.
- Địa chỉ dài tới 255 ký tự: không tràn thẻ, không gây `RenderFlex overflow` ở cỡ chữ 130%.
- Địa chỉ không bao giờ vào nhật ký gỡ lỗi, báo lỗi, URL (rule 04: không log vị trí).
- Nơi có toạ độ nhưng thiếu địa chỉ vẫn có ghim và thẻ nổi (hai dòng chữ: tên và nhãn thiếu, cộng dòng ngày).

## 7. Xử lý lỗi

Không có mã lỗi mới. Lỗi tải lịch trình, bản đồ giữ nguyên TASK-086 §7.

## 8. NFR liên quan

- NFR-02 (không log nội dung nhạy cảm): địa chỉ không ghi log (§6).
- Trợ năng (rule 04): cỡ chữ 130% không vỡ dòng địa chỉ; vùng chạm không đổi.
- Hiệu năng: không thêm lần gọi mạng.

## 9. Acceptance Criteria (EARS)

- AC-T147-1: WHEN lịch trình trả `place.address` cho một nơi có toạ độ THE SYSTEM SHALL hiện địa chỉ đó ở dòng địa chỉ của thẻ tấm dưới, không hiện tên điểm đến.
- AC-T147-2: IF `place.address` là `null`, rỗng hoặc chỉ khoảng trắng THEN THE SYSTEM SHALL hiện "Địa chỉ: chưa xác định" ở thẻ tấm dưới, và không thay bằng tên điểm đến.
- AC-T147-3: WHEN một nơi có toạ độ được chọn THE SYSTEM SHALL ghi ở thẻ nổi hai phần đầu của địa chỉ ngăn bằng dấu phẩy, hoặc "Địa chỉ: chưa xác định" khi thiếu.
- AC-T147-4: WHEN nơi được chọn không có toạ độ THE SYSTEM SHALL ghi "Không định vị được trên bản đồ" ở thẻ tấm dưới, kể cả khi có địa chỉ, và không vẽ thẻ nổi.
- AC-T147-5: WHILE công tắc "Giao diện tối" bật THE SYSTEM SHALL hiện dòng địa chỉ bằng màu chữ theo token bản tối.

## 10. Test Cases

Cỡ M: `test(TASK-147)` viết trước và chạy đỏ trước khi code; được gộp một commit `feat(TASK-147)` (rule 11). Widget test dùng `test/support/recording_app_map.dart`; dữ liệu mẫu `test/support/trip_map_sample.dart` (thêm `address` cho từng nơi).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T147-1 | data: `place.address` = "Nguyễn Thị Minh Khai, Hội An" | `TripMapStop.address` đúng chuỗi đó | — |
| TC-T147-2 | data: `address` = `null`, `""`, `"   "`, và `"  Hội An  "` | Ba giá trị đầu thành `null`; giá trị cuối thành `"Hội An"` | — |
| TC-T147-3 | data: hoạt động có ở bản đồ mà không có ở lịch | `address == null` (giống `rating`), vẫn hiện nơi | — |
| TC-T147-4 | widget RD-56 ngày 1, nơi đầu có địa chỉ mẫu | Thẻ tấm dưới có đúng chuỗi địa chỉ; không có chữ "Đà Nẵng" ở dòng địa chỉ (thanh trên vẫn có) | SP-05 |
| TC-T147-5 | widget, nơi có toạ độ mà `address = null` | Thẻ ghi "Địa chỉ: chưa xác định"; ghim đang chọn có `calloutSubtitle` cùng chữ | SP-05 |
| TC-T147-6 | widget, chọn "Quán D" (không toạ độ, mẫu có địa chỉ) | Thẻ ghi "Không định vị được trên bản đồ"; không có ghim nào mang thẻ nổi; "Chỉ đường" khoá | SP-05 |
| TC-T147-7 | `calloutSubtitle` theo địa chỉ: "a, b, c" · "a" · "a,, b" · `null` | "a, b" · "a" · "a, b" · "Địa chỉ: chưa xác định" | — |
| TC-T147-8 | widget cỡ chữ 130% sáng và tối, địa chỉ dài 255 ký tự | Không `RenderFlex overflow`; dòng địa chỉ một dòng, cắt bằng "…" | — |
| TC-T147-9 | staging (chỉ chạy khi có `API_BASE_URL`, `STAGING_ID_TOKEN` và `STAGING_TRIP_ID`): đọc bản đồ một chuyến thật có lịch | `Ok`; mọi `stop.address` hoặc `null`, hoặc khác rỗng và ≤ 255 ký tự; ghi lại có bao nhiêu nơi có địa chỉ | — |
| TC-T147-10 | bản tối, nơi có địa chỉ | Dòng địa chỉ dùng màu `AppColors.textMuted` của bản tối | — |

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026:** tách địa chỉ thật (phiếu này) và ảnh (TASK-145); vết ở journal `2026-12-28-task-145-146-147-ban-do-anh-dia-chi.md`.

- **Q1, đổi giá trị test cũ (Type B). Sang duyệt 28/12/2026 ("Q1 và Q7 đều ổn"), được sửa hai test dưới đây theo bảng; không sửa test nào khác:** TASK-143 ghi dòng địa chỉ tạm là tên điểm đến, và có hai chỗ kỳ vọng đúng giá trị đó:

| Test | Đang kỳ vọng | Đề xuất |
|---|---|---|
| `test/features/map/trip_map_screen_test.dart:204` (thẻ: ngày, giờ, đánh giá, loại, địa chỉ là tên điểm đến) | `find.text('Đà Nẵng')` trong tấm dưới | Địa chỉ mẫu của Bán đảo Sơn Trà |
| `test/features/map/trip_map_screen_test.dart:725` (TASK-143 TC-06) | `selected.calloutSubtitle == 'Đà Nẵng'` | Hai phần đầu của địa chỉ mẫu |

  Lý do: phiếu TASK-143 §1 ghi rõ tên điểm đến chỉ là tạm. Sang đã duyệt bảng này tại chỗ (`00-authority` §A), vết ở journal `2026-12-28-task-145-146-147-ban-do-anh-dia-chi.md`.
- **Q2, thẻ nổi khi thiếu địa chỉ:** đề xuất hiện nhãn "Địa chỉ: chưa xác định" ở dòng địa chỉ để thẻ vẫn đủ hai dòng. Đường khác: bỏ dòng địa chỉ, thẻ chỉ còn tên và ngày (đổi `MapPin.hasCallout`). Chọn nhãn vì nguyên tắc "hiện rõ dữ liệu thiếu" (CLAUDE.md). Không quyết thì làm đường nhãn.
- **Q3, staging đã trả địa chỉ chưa:** chưa kiểm được. Token staging hết hạn lúc viết phiếu (401). OpenAPI staging (`/v3/api-docs`, 28/12) có `PlaceResponse.address`, `coverPhoto`, nhưng schema `Activity` của lịch trình chỉ liệt kê `placeId` (không có `place`), trong khi app đã đọc `place` nhúng trong lịch trình và chạy được (TASK-086 đọc `rating` từ đó, có test staging). Cách làm: TC-T147-9 kiểm thật khi làm; nếu staging chưa trả `address` thì mọi nơi hiện "Địa chỉ: chưa xác định" và ghi handoff cho Backend (theo memory dự án: UI có mà staging chưa có thì ghi handoff chờ Sang duyệt), không chặn phiếu.
- **Giả định:** `place.address` của lịch trình là cùng giá trị `Place.address` của chi tiết địa điểm (cùng kiểu `Place`, `place-api.md` §3.1).

**Handoff cho backend:** chỉ phát sinh nếu Q3 cho thấy staging chưa trả `address`.

## 12. Files to Create/Modify

- `lib/features/map/domain/trip_map.dart` — sửa
- `lib/features/map/data/dto/trip_map_dto.dart` — sửa
- `lib/features/map/data/dto/trip_map_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/map/data/dto/trip_map_dto.g.dart` — sửa (sinh mã)
- `lib/features/map/data/trip_map_mapper.dart` — sửa
- `lib/features/map/presentation/trip_map_sheet.dart` — sửa
- `lib/features/map/presentation/trip_map_screen.dart` — sửa
- `test/support/trip_map_sample.dart` — sửa
- `test/features/map/trip_map_data_test.dart` — sửa
- `test/features/map/trip_map_screen_test.dart` — sửa
- `test/staging/trip_map_staging_test.dart` — sửa
