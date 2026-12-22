# TASK-033: RD-18 — Thêm vào lịch: nhập thủ công, ghim vị trí trên bản đồ

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (2/2) — TASK-032 tấm tìm và thêm nơi có sẵn → **TASK-033 nhập thủ công, ghim vị trí**
**Dependencies**: TASK-032 (blocks) — dùng tấm RD-18 (`add_to_itinerary_sheet.dart`), tấm "Thêm vào chuyến đi" dùng chung (`lib/core/shared/schedule/schedule_sheet.dart`) và hàm `addActivity` của repository lịch trình giả · TASK-031 (blocks) — màn ghim vị trí vẽ bản đồ qua seam `lib/core/map/` (`AppMap`, `AppMapController`, `MapLatLng`, `appMapBuilderProvider`, `PlaceholderAppMap`) do TASK-031 dựng · TASK-031 (file) — phiếu này mở rộng seam (đọc tâm camera, mở ở một toạ độ, kéo được ở bản thay thế), sửa `lib/core/map/app_map.dart`, `lib/core/map/mapbox_app_map.dart`; TASK-031 §11 cho phép mở rộng như vậy · TASK-028 (blocks, qua TASK-032) — repository lịch trình giả · TASK-032, TASK-034 (file) — cùng sửa `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` · các phiếu cùng nhóm (file) — cùng sửa `lib/core/l10n/strings.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `lib/core/l10n/strings.dart` (028, 029, 030, 031, 032, 034, 040, 041, 042) · `lib/features/itinerary/data/fake_itinerary_repository.dart` (028, 029, 032) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (032, 034) · `test/features/itinerary/add_to_itinerary_data_test.dart` (032) · `lib/core/shared/schedule/schedule_sheet.dart` (032) · `lib/core/map/mapbox_app_map.dart` (031) · `lib/core/map/app_map.dart` (031). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Sau TASK-032, tấm RD-18 có hai nút chân "Ghim vị trí", "Nhập thủ công" nhưng đang tắt. Phiếu này bật chúng:

- Tấm "Nhập thủ công" (RD-18g): đặt tên hoạt động, ba chip điền nhanh, dòng ghim vị trí, nút "Chọn ngày và giờ" mở tấm "Thêm vào chuyến đi" (RD-63m).
- Màn "Ghim vị trí" (RD-18h): bản đồ điểm đến, ghim đứng giữa, người dùng kéo bản đồ, "Ghim ở đây" lấy toạ độ tâm.
- Thêm vào lịch mô phỏng `itinerary.md` §2.3 với `source = manual` (không toạ độ) hoặc `source = pinned` (có toạ độ).

**Ngoài phạm vi:**
- Toạ độ thiết bị, quyền vị trí: không dùng. Bản đồ mở ở điểm đến của chuyến; toạ độ là chỗ người dùng tự chọn (`itinerary.md` §2.3, "Dữ liệu và quyền riêng tư").
- Ô địa chỉ (`custom.address`), "Loại địa điểm" 8 loại, "Bạn sẽ làm gì ở đây?" của RD-63m.
- Vẽ nơi đã ghim lên RD-56 (bản đồ chuyến): TASK-031. Ghi "chưa xác định" cho chặng nối với nơi không toạ độ ở RD-63 (AC-LT-30.4): theo dữ liệu chặng của TASK-028; phiếu này chỉ ghi đúng `coordinates = null`.
- Tìm địa chỉ trên bản đồ, gợi ý địa danh.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-30 (`PRD.md:511`): AC-LT-30.3 (lối nhập thủ công, ghim vị trí khi không có kết quả), AC-LT-30.4 (cần tên; không toạ độ thì giờ di chuyển "chưa xác định"), AC-LT-30.5 (ghim đứng giữa, kéo bản đồ, vị trí ghim là toạ độ), AC-LT-30.6 · BR-01 |
| Feature List v1.6 | F-30 (Must) · SCR-EU-18 |
| USERFLOW v1.1 | UF-05 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (Bố cục: tấm "Nhập thủ công", màn "Ghim vị trí"; khung RD-18g, RD-18h; Tiêu chí hiển thị dòng "nhập thủ công mà không ghim") · export `exports/screens/rd-18-them-vao-lich@states.png` (RD-18g, RD-18h) · prototype `spikes/design/man-18.js` (`OVER.hand18`, `OVER.pin18`, `ACT.hand18`, `set18`, `unpin18`) |
| Contract (nháp, mô phỏng) | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.3 (`source`, `custom`), §3.3 (`Place.origin` `user_manual`, `user_pinned`), §4 (`ITINERARY_CUSTOM_PLACE_INVALID`), §5 (mock `pinned` thiếu `coordinates`) |
| Rule | 03 luật 4 (package bản đồ chỉ ở seam `lib/core/map/`), 04 (không log vị trí, 4 trạng thái) |
| Chain | TASK-032: tấm tìm, RD-63m, `addActivity`. TASK-033: nơi tuỳ chọn nhập tay và ghim |

## 3. Yêu cầu chức năng

- **FR-T033-1 — Mở "Nhập thủ công".** Nút chân "Nhập thủ công" ở tấm RD-18 bật, mở tấm "Nhập thủ công" thay chỗ tấm tìm (cùng đầu tấm "Nhập thủ công", dòng phụ "Thêm vào ngày {n}", nút đóng). Ô tìm có chữ mà không có kết quả thì điền sẵn chữ đó vào tên; còn lại tên trống. Nút chữ "Quay lại tìm kiếm" về tấm RD-18, còn nguyên chữ tìm và chip đang chọn. Trạng thái "Loại chưa có dữ liệu" và "Không thấy kết quả" của TASK-032 có lối "Nhập thủ công" mở cùng tấm.
- **FR-T033-2 — Tên hoạt động.** Mục "Tên hoạt động": ô "Nhập tên hoạt động", tối đa 60 ký tự (đếm sau khi cắt khoảng trắng hai đầu). Ba chip "Đi dạo", "Mua sắm", "Gặp bạn bè" điền tên bằng chữ của chip. Nút chính "Chọn ngày và giờ" khoá khi tên trống hoặc chỉ có khoảng trắng.
- **FR-T033-3 — Dòng ghim vị trí.** Chưa ghim: "Ghim vị trí trên bản đồ", phụ "Chưa ghim thì nơi này không hiện trên bản đồ". Đã ghim: "Đã ghim vị trí", phụ "Chạm để ghim lại". Chạm mở màn "Ghim vị trí"; ghim lại thì bản đồ mở ở toạ độ đã ghim.
- **FR-T033-4 — Màn "Ghim vị trí" (RD-18h).** Mở rộng seam: `AppMap` thêm tham số tuỳ chọn `initialCenter` (`MapLatLng`) và `AppMapController` thêm `center()` trả `MapLatLng` của tâm camera hiện tại; `mapbox_app_map.dart` hiện thực bằng camera của SDK; `PlaceholderAppMap` cho kéo một ngón để dịch tâm (phép chiếu phẳng sẵn có) và trả tâm đó. Tham số cũ giữ nguyên, RD-56 không đổi. Toàn màn: `AppMap` mở ở toạ độ điểm đến của chuyến (`Destination.lat`, `lng`, danh mục `lib/core/data/destination_catalog.dart`); ghim cố định giữa màn; thanh trên có nút quay lại và tên điểm đến; chân màn "Kéo bản đồ để đưa ghim tới đúng chỗ" và nút chính "Ghim ở đây". "Ghim ở đây" gọi `AppMapController.center()`, về tấm "Nhập thủ công" ở trạng thái đã ghim. Quay lại thì về tấm "Nhập thủ công", giữ toạ độ cũ (nếu có). Mở từ nút chân "Ghim vị trí" của tấm RD-18 thì sau "Ghim ở đây" vẫn về tấm "Nhập thủ công" (tên điền sẵn theo FR-T033-1). Bản đồ không tải được (seam báo lỗi, thiếu token Mapbox, mất mạng) thì hiện `StateView` lỗi hoặc mất mạng kèm "Thử lại", nút quay lại vẫn dùng được.
- **FR-T033-5 — Đưa vào lịch.** "Chọn ngày và giờ" mở tấm RD-63m của TASK-032 với tên nơi, không có thời lượng, không có giờ mở cửa; tấm không hiện dòng cảnh báo giờ mở cửa cho nơi tuỳ chọn. Xác nhận thì gọi `addActivity` với `source = pinned` và `custom { name, kind, coordinates }` khi đã ghim, hoặc `source = manual` và `coordinates = null` khi chưa ghim. `kind` lấy theo chip đang chọn ở tấm RD-18 lúc mở (Tham quan → `attraction`, Ăn uống → `dining`, Chỗ ở → `lodging`, Tour → `attraction`). Thành công như TASK-032: đóng các tấm, snackbar "Đã thêm vào {ngày}"; lưu chữ tìm vào "Tìm gần đây" khi tên đến từ ô tìm.
- **FR-T033-6 — Bản giả kiểm nơi tuỳ chọn.** `FakeItineraryRepository.addActivity` với `source` `manual` hoặc `pinned`: `custom.name` trống hoặc dài quá 100 ký tự, hoặc `pinned` thiếu `coordinates`, thì trả `422 ITINERARY_VALIDATION_FAILED` kèm fieldError `ITINERARY_CUSTOM_PLACE_INVALID` (bảng Mock §5). Hợp lệ thì thêm hoạt động có `place.origin` `user_manual` (`coordinates = null`) hoặc `user_pinned`, `openingHours.status = unknown`, `price.status = unknown` (§2.3 quy tắc 3).

## 4. Giao diện & Trạng thái

Màn: tấm "Nhập thủ công" (RD-18g) và màn "Ghim vị trí" (RD-18h) theo `specs/afp-design/app/pages/rd-18-them-vao-lich.md`, export `exports/screens/rd-18-them-vao-lich@states.png`, prototype `spikes/design/man-18.js`. Lối vào: hai nút chân tấm RD-18 (`lib/features/itinerary/presentation/add_to_itinerary_sheet.dart`). Component theo MASTER: `BottomSheet`, `TextField`, `ChipGroup`, `ListRow`, `MapView`, `Button`, `IconButton`, `StateView`. Màn ghim có ghim cố định giữa màn chưa có trong MASTER: dựng bằng `Stack` + icon ghim của bộ icon đang dùng, không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Nhập thủ công, tên trống | Mở từ nút chân, chưa gõ | Ô trống, "Chọn ngày và giờ" khoá | Gõ hoặc chọn chip |
| Nhập thủ công, có tên (RD-18g) | Có tên | Nút "Chọn ngày và giờ" mở | Tiếp |
| Chưa ghim · đã ghim | Theo toạ độ | "Ghim vị trí trên bản đồ" · "Đã ghim vị trí" | Mở màn ghim |
| Ghim vị trí (RD-18h) | Bản đồ tải xong | Bản đồ, ghim giữa, "Kéo bản đồ để đưa ghim tới đúng chỗ" | "Ghim ở đây" |
| Đang tải bản đồ | Seam chưa sẵn sàng | Khung xương toàn màn (MASTER §6), nút quay lại hiện | Quay lại |
| Lỗi bản đồ | Seam báo lỗi | `StateView` lỗi | "Thử lại", quay lại |
| Mất mạng | Seam báo không tải được do mạng | `StateView` mất mạng | "Thử lại", quay lại |
| Thêm lỗi | `422` fieldError | Câu `messageVi` dưới ô tên trong tấm "Nhập thủ công" | Sửa |
| Thêm lỗi, mất mạng khi thêm | `Failure` khi ghi | Banner trong tấm RD-63m (như TASK-032) | "Thử lại" cùng key |

Trạng thái "rỗng" không áp: tấm nhập tay không đọc dữ liệu máy chủ; màn ghim chỉ vẽ bản đồ.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi mạng. Bản giả mô phỏng:

**`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (`itinerary.md` §2.3). Header `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `itineraryVersion` | integer | ✔ | Bản đang giữ |
| `source` | enum | ✔ | `manual` hoặc `pinned` |
| `custom.name` | string 1–100 | ✔ | Tên đã cắt khoảng trắng (app giới hạn 60) |
| `custom.kind` | `attraction` · `dining` · `lodging` | ✔ | Theo chip (FR-T033-5) |
| `custom.address` | string ≤200 | — | Không gửi |
| `custom.coordinates` | toạ độ | ✔ khi `pinned`, `null` khi `manual` | Tâm bản đồ lúc "Ghim ở đây" |
| `date` | `YYYY-MM-DD` | ✔ | Từ RD-63m |
| `startTime` | `HH:mm` \| null | — | Từ RD-63m |
| `durationMinutes` | integer 5–1.440 \| null | — | Từ RD-63m |

Response `201`: `ItineraryResult` (§3.1). Hoạt động mới có `place.origin = user_manual | user_pinned`; `user_manual` có `coordinates = null`.

Contract nháp không nêu kiểu con của `coordinates` (`{lat, lng}` hay khác): xem §11 Q1. Domain dùng kiểu toạ độ do seam `lib/core/map/` của TASK-031 đưa ra; DTO khi nối backend theo contract đã chốt.

Seam bản đồ (TASK-031, phiếu này mở rộng): `AppMap(initialCenter: MapLatLng)`, `AppMapController.center()`. Widget test dùng `PlaceholderAppMap` qua `appMapBuilderProvider`, không cần máy thật, không cần token.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package (bản đồ dùng `mapbox_maps_flutter` đã ghim ở TASK-031). Tên và toạ độ đang nhập chỉ sống trong state của tấm.

## 6. Quy tắc nghiệp vụ & Biên

- **Cần tên (AC-LT-30.4):** tên sau khi cắt khoảng trắng phải có ít nhất một ký tự; tối đa 60 ký tự theo design (contract cho 100).
- **Không ghim vẫn thêm được:** nơi có trong lịch nhưng không hiện trên bản đồ (Tiêu chí hiển thị RD-18). Không đặt ghim giả, không lấy toạ độ điểm đến thay.
- **Toạ độ là chỗ người dùng chọn**, không phải vị trí thiết bị: không xin quyền vị trí, không đọc GPS.
- **Không log** tên nơi tuỳ chọn, toạ độ ghim (contract §2.3: PII; rule 04: không log vị trí).
- **Nơi tuỳ chọn không có giờ mở cửa, giá, thời lượng:** tấm RD-63m bắt chọn "Ở lại bao lâu?" hoặc "Chưa xác định ngày giờ" như RD-18f; không hiện cảnh báo giờ mở cửa.
- **Điều hướng:** đóng tấm "Nhập thủ công" (nút đóng) về RD-63, không thêm gì. Quay lại từ màn ghim không đổi toạ độ đã có.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `ITINERARY_VALIDATION_FAILED` + fieldError `ITINERARY_CUSTOM_PLACE_INVALID` | 422 | Cần nhập tên nơi; nơi ghim cần có vị trí. | A name is required; a pinned place needs a location. | Đóng RD-63m, về tấm "Nhập thủ công", câu dưới ô tên |
| `ITINERARY_VALIDATION_FAILED` + fieldError `ITINERARY_DURATION_OUT_OF_RANGE` | 422 | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. | Dưới "Ở lại bao lâu?" (TASK-032) |
| `ITINERARY_VERSION_CONFLICT` | 409 | theo GĐ1 `itinerary-api.md` §4.1 | như cột trái | Như TASK-032: câu MASTER §5 + "Tải lại" |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Đóng tấm, snackbar |
| Bản đồ không tải được | — | — | — | `StateView` lỗi hoặc mất mạng + "Thử lại" ở màn ghim |
| Mất mạng, 5xx khi thêm | — | — | — | Banner + "Thử lại" cùng `Idempotency-Key`, giữ tên và toạ độ |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: không log vị trí, tên nơi tuỳ chọn; Idempotency-Key giữ nguyên khi thử lại; xin quyền đúng lúc (phiếu này không xin quyền nào).
- Trợ năng: vùng chạm ≥48dp; nhãn trợ năng "Bản đồ, kéo để chọn chỗ" cho bản đồ, "Quay lại", "Ghim ở đây"; cỡ chữ 130% không đè chân màn ghim lên ghim.
- Data safety: không thu vị trí thiết bị. Toạ độ ghim gửi lên máy chủ khi nối backend là dữ liệu chuyến do người dùng nhập; khai cùng mục "nội dung do người dùng tạo" lúc nối backend.
- Coverage ≥70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Nhập thủ công" ở tấm RD-18 THE SYSTEM SHALL mở tấm "Nhập thủ công"; IF ô tìm có chữ mà không có kết quả THEN THE SYSTEM SHALL điền sẵn chữ đó vào "Tên hoạt động".
- AC-2: WHILE tên hoạt động trống THE SYSTEM SHALL khoá nút "Chọn ngày và giờ" (AC-LT-30.4).
- AC-3: WHEN người dùng chạm chip "Đi dạo", "Mua sắm" hoặc "Gặp bạn bè" THE SYSTEM SHALL điền chữ của chip vào tên.
- AC-4: WHEN người dùng kéo bản đồ ở màn "Ghim vị trí" rồi chạm "Ghim ở đây" THE SYSTEM SHALL lấy toạ độ tâm bản đồ làm toạ độ của nơi và về tấm "Nhập thủ công" với dòng "Đã ghim vị trí" (AC-LT-30.5).
- AC-5: WHEN người dùng thêm nơi chưa ghim THE SYSTEM SHALL thêm hoạt động `source = manual`, không có toạ độ; WHEN đã ghim THE SYSTEM SHALL thêm với `source = pinned` và toạ độ đã ghim; THE SYSTEM SHALL báo "Đã thêm vào {ngày}".
- AC-6: WHEN người dùng chạm "Quay lại tìm kiếm" THE SYSTEM SHALL về tấm RD-18 còn nguyên chữ tìm.
- AC-7: IF bản đồ không tải được THEN THE SYSTEM SHALL hiện lỗi hoặc mất mạng kèm "Thử lại" và vẫn cho quay lại.

## 10. Test Cases

Test viết trước theo TDD (`test(TASK-033)` đỏ trước `feat(TASK-033)`, trừ khi `00-authority` §B). Toàn bộ suite cũ phải xanh; không sửa giá trị kỳ vọng của test cũ (hard rule #3). Bản đồ thay bằng bản giả của seam, không cần máy thật.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Repository giả: `addActivity(source: pinned)` thiếu `coordinates` · `source: manual` tên "   " | `Err(ApiFailure ITINERARY_VALIDATION_FAILED)`, fieldError `ITINERARY_CUSTOM_PLACE_INVALID` · như trên | — |
| TC-02 | Repository giả: `addActivity(source: manual, name: 'Thăm nhà cô Ba')` · `source: pinned` có toạ độ | Hoạt động `origin = user_manual`, `coordinates = null` · `origin = user_pinned`, đúng toạ độ | — |
| TC-03 | Widget: RD-18 gõ "zzz" → "Nhập thủ công" · mở từ nút chân khi ô tìm trống | Ô tên có "zzz" · ô tên trống, nút "Chọn ngày và giờ" khoá | — |
| TC-04 | Widget: chip "Mua sắm" · xoá hết tên | Tên "Mua sắm", nút mở · nút khoá | — |
| TC-05 | Widget: tên 61 ký tự | Ô dừng ở 60 ký tự | — |
| TC-06 | Widget: "Quay lại tìm kiếm" | Tấm RD-18, ô tìm còn "zzz" | — |
| TC-07 | Widget màn ghim (`PlaceholderAppMap`): kéo bản đồ để tâm sang toạ độ B → "Ghim ở đây" | Về tấm "Nhập thủ công", dòng "Đã ghim vị trí", phụ "Chạm để ghim lại"; controller giữ toạ độ B | — |
| TC-08 | Widget màn ghim: bản thay thế chưa gọi `onReady` · dựng bản đồ lỗi | Khung xương · `StateView` lỗi + "Thử lại"; nút quay lại luôn chạm được | — |
| TC-13 | Seam: `AppMap(initialCenter: A)` rồi `controller.center()` ở `PlaceholderAppMap` · kéo 50 px | Trả A · trả toạ độ khác A; widget RD-56 cũ (test TASK-031) vẫn xanh | — |
| TC-09 | Widget: đã ghim → mở lại màn ghim → quay lại | Toạ độ giữ nguyên | — |
| TC-10 | Widget: tên "Thăm nhà cô Ba", không ghim → "Chọn ngày và giờ" → chọn 1 giờ → "Thêm vào chuyến đi" | Không có cảnh báo giờ mở cửa; `addActivity` nhận `source = manual`; snackbar "Đã thêm vào {ngày}" | — |
| TC-11 | Widget: đã ghim, chip Ăn uống lúc mở → thêm | `addActivity` nhận `source = pinned`, `custom.kind = dining`, toạ độ đã ghim | — |
| TC-12 | Widget: bản giả trả `422 ITINERARY_CUSTOM_PLACE_INVALID` | Câu "Cần nhập tên nơi; nơi ghim cần có vị trí." dưới ô tên | — |

Không gọi AI, không cần eval case (rule 07). **Map TEST_PLAN:** dùng SP đề xuất ở TASK-032 §11 A2, thêm nhánh "Nhập thủ công → ghim → thêm".

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** UI dữ liệu giả, chưa nối staging; package gật trong phiếu (phiếu này không thêm package).

**Cần Sang xác nhận khi duyệt:**
- **A1:** `custom.kind` bắt buộc theo contract nhưng tấm nhập tay không có ô chọn loại (ô "Loại địa điểm" thuộc RD-63m, ngoài phạm vi). Đề xuất lấy theo chip đang chọn lúc mở tấm, chip Tour thì `attraction`.
- **A2:** tên tối đa 60 ký tự theo design; contract nhận tới 100. Theo design.

**Còn mở:**
- **Q1 (field contract):** `itinerary.md` §2.3 chỉ ghi `coordinates`, không nêu kiểu con (`{lat, lng}`). Bản giả giữ kiểu toạ độ của seam. Trước khi nối backend cần contract ghi rõ; ghi ESCALATION lúc đó, không tự chế.
- **Q2 (seam TASK-031):** seam của TASK-031 chưa có đọc tâm camera và mở ở một toạ độ; phiếu này thêm (§3 FR-T033-4), không đổi tham số cũ. Bản đồ không có ô trạng thái lỗi riêng ở seam: màn ghim coi `onReady` không tới sau 10 giây hoặc lỗi dựng bản Mapbox là lỗi (suy luận, chưa đo).
- **Q3 (contract):** nơi tuỳ chọn là thay đổi hành vi so với GĐ1 (§2.3 "Khác GĐ1": cần CR). Phiếu chỉ dựng UI và bản giả.
- **Q4 (rủi ro package):** bản đồ cần access token Mapbox qua `--dart-define` (TASK-031); thiếu token thì `appMapBuilderProvider` dùng `PlaceholderAppMap` (dòng "Bản đồ minh hoạ"), vẫn kéo và ghim được. Không ghi token vào repo.

## 12. Files to Create/Modify

- `lib/features/itinerary/presentation/manual_entry_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/pin_location_screen.dart` — tạo mới
- `lib/features/itinerary/state/manual_entry_controller.dart` — tạo mới
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa
- `lib/core/shared/schedule/schedule_sheet.dart` — sửa (không hiện cảnh báo giờ mở cửa cho nơi tuỳ chọn)
- `lib/features/itinerary/data/fake_itinerary_repository.dart` — sửa
- `lib/core/map/app_map.dart` — sửa (`initialCenter`, `AppMapController.center()`, kéo ở `PlaceholderAppMap`)
- `lib/core/map/mapbox_app_map.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/itinerary/manual_entry_sheet_test.dart` — tạo mới
- `test/features/itinerary/pin_location_screen_test.dart` — tạo mới
- `test/features/itinerary/add_to_itinerary_data_test.dart` — sửa

Tổng 12 file. Màn ghim chỉ dùng `lib/core/map/`; `mapbox_maps_flutter` vẫn chỉ import ở `mapbox_app_map.dart`. Chữ mới trong `strings.dart` (đúng chữ design page): "Nhập thủ công", "Quay lại tìm kiếm", "Tên hoạt động", "Nhập tên hoạt động", "Đi dạo", "Mua sắm", "Gặp bạn bè", "Ghim vị trí trên bản đồ", "Chưa ghim thì nơi này không hiện trên bản đồ", "Đã ghim vị trí", "Chạm để ghim lại", "Chọn ngày và giờ", "Ghim vị trí", "Kéo bản đồ để đưa ghim tới đúng chỗ", "Ghim ở đây", "Bản đồ, kéo để chọn chỗ".
