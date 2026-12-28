# TASK-145: RD-56 — Dải ảnh của nơi ở tấm dưới bản đồ (ảnh 156 × 104dp, ảnh thứ ba ló ra)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-147-ban-do-anh-dia-chi (3/3): TASK-147 địa chỉ thật → TASK-146 che URL ảnh ký trong nhật ký gỡ lỗi → **TASK-145 dải ảnh của nơi**.
**Dependencies**: `route-api.md` v0.2 §3.1 (contract, đã ký; `placeId` của điểm bản đồ) · TASK-146 (blocks) — che khoá `url` trong nhật ký gỡ lỗi; phải vào `main` trước, vì bản dev, staging ghi body phản hồi và `photos[].url` là URL ký (ADR-E11 mục 5) · TASK-087 (file) — cùng sửa `trip_map_screen.dart`, `trip_map_sheet.dart`, `trip_map_sample.dart`, chưa có mã ở `main` · TASK-147 (blocks) — cùng sửa `trip_map.dart`, `trip_map_sheet.dart`, `trip_map_screen.dart`, `trip_map_sample.dart`, `trip_map_screen_test.dart`; làm sau để không rebase hai lần · TASK-143 (blocks, đã merge PR #167) — tấm dưới hai nút, thẻ nổi · TASK-086 (blocks, đã merge) — `TripMap`, mapper đọc `Place` của lịch trình · `place-api.md` v0.5 §2.2, §3.5, §3.7 (contract, đã ký; ảnh từ v0.4, field dùng không đổi ở v0.5) · TASK-138 **không** phụ thuộc: phiếu này không dùng `url_launcher`, không có dòng ghi công, không import `lib/features/place/`. Dữ liệu ảnh thật trên staging chưa kiểm được (§11 Q2): code và test bằng dữ liệu theo contract, không chờ Backend.
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-145` (28/12) ra: (a) với phiếu chưa có mã ở `main`: `trip_map_sheet.dart`, `trip_map_screen.dart`, `test/support/trip_map_sample.dart` (TASK-087); `trip_map.dart`, `trip_map_mapper.dart`, `trip_map_dto.dart` cùng hai file sinh mã, `trip_map_sheet.dart`, `trip_map_screen.dart`, `trip_map_sample.dart`, `trip_map_screen_test.dart` (TASK-147, `blocks`); `lib/core/design_system/tokens/app_icons.dart` (TASK-135, TASK-138 nếu chưa vào `main`: mỗi phiếu chỉ thêm hằng icon ở cuối); (b) `lib/core/l10n/arb/app_vi.arb`, hai file sinh mã `lib/core/l10n/gen/` và `lib/core/di/data_overrides.dart` chung với nhiều phiếu cùng nhóm (theo output script; chỉ thêm dòng, ai merge sau thì rebase và sinh lại l10n); (c) `trip_map_api.dart`, `trip_map_screen_test.dart` trùng TASK-086, TASK-143, đã merge. Làm sau TASK-146 và TASK-147. TASK-087 sẽ viết lại tấm dưới (kéo hai mức): phiếu nào vào `main` sau phải đưa `stripHeight` vào tấm mới của 087 hoặc của chính mình; rebase trước khi mở PR.
**Trạng thái**: Nháp 28/12/2026. Sang chốt 28/12 (journal `docs/progress/journal/2026-12-28-task-145-146-147-ban-do-anh-dia-chi.md`): nhiều ảnh từ chi tiết địa điểm; không ghi công ảnh ở màn Bản đồ; tách khỏi địa chỉ (TASK-147). Cỡ M sát trần: 24 file ở §12 (trên mốc 12 của rule 11, bằng trần 24 của `task-write`, như TASK-086 với 23 file và TASK-125 với 20 file), 1 endpoint, 1 màn, 5 FR. Dấu hiệu L "chỗ ghi log có thể chứa token" đã tách sang TASK-146; xem §11 Q7. `/task-review` độc lập 28/12 lần 1: NEEDS-FIX (nặng), đã sửa các điểm 1 đến 11.

## 1. Mục đích & Phạm vi

Page spec RD-56 (duyệt 27/12, cỡ ảnh sửa 28/12) vẽ ở tấm dưới một dải ảnh cuộn ngang: mỗi ảnh 156 × 104dp, thấy trọn hai ảnh, ảnh thứ ba ló ra để gợi vuốt; chỉ một ảnh thì ảnh rộng hết khung. App chưa làm vì `TripMapStop` chưa có ảnh. Contract đã có ảnh: `Place.coverPhoto` (một ảnh vuông 320×320) và `PlaceDetail.photos` (tối đa 5 ảnh, cạnh dài ≤ 2048). Sang chốt dùng `PlaceDetail.photos`: khi một thẻ nơi hiện ra, app gọi chi tiết địa điểm của nơi đó và vẽ dải ảnh.

**Trong phạm vi**
- Đọc `placeId` từ `days[].points[]` và `days[].unlocatable[]` của lời gọi bản đồ (`route-api.md` v0.2 §3.1).
- Gọi `GET /api/app/v1/place/places/{placeId}`, chỉ lấy `photos` (tối đa 5, chỉ `https`).
- Dải ảnh ở thẻ tấm dưới, giữa phần chữ và hai nút: mỗi ảnh rộng 156dp, một ảnh thì rộng hết khung (khung = bề ngang tấm trừ hai lề 16dp); cuộn ngang, bắt khớp từng ảnh; cao 104dp khi màn đủ cao (FR-T145-4).
- Bốn trạng thái của dải ảnh: đang tải (khung xương), có ảnh, không có ảnh hoặc lỗi hoặc mất mạng (ẩn dải, không báo lỗi), ảnh lỗi từng tấm (khung thay thế).
- Tấm dưới cao thêm chỗ dải ảnh khi thẻ đang chọn có hoặc đang chờ ảnh.
- Vuốt ngang trên dải ảnh cuộn ảnh, vuốt ngang vùng khác đổi nơi (page spec, mục Bố cục).
- Sửa page spec: dòng "Địa chỉ, ảnh" của mục "Dữ liệu hiển thị" (phần ảnh), thêm ghi chú "không ghi công ảnh ở màn này (Sang chốt 28/12/2026)": commit `design(rd-56)` riêng trong PR spec này.

**Ngoài phạm vi**
- Ghi công tác giả, giấy phép, mở trang giấy phép hoặc trang ảnh gốc: Sang chốt không làm ở màn Bản đồ (§11 Q1).
- Xem ảnh toàn màn, phóng to, chia sẻ.
- Ảnh bìa `Place.coverPhoto` (320×320): không dùng ở đây.
- Ảnh của nơi tự nhập hoặc nơi không có `placeId`.
- Lưu ảnh trên máy, tải trước ảnh nơi kế bên.
- Địa chỉ thật: TASK-147.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must), AC-LT-35.1 (thẻ nơi khi đổi nơi). BR-01 (thiếu ≠ 0), BRULE-ATP-50 (ảnh do đội nạp, CR-014) |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:247`) |
| NFR | NFR-02 (không log nội dung, URL) · NFR-07 (không thu analytics) |
| CR | `afp-ecosystem/cr/CR-014-anh-dien-thoai-loai-quan.md` đợt 2 (§5 field ảnh; "App hiện tác giả, giấy phép và liên kết ở trang chi tiết", §11 Q1 của phiếu này ghi lý do không áp dụng ở màn Bản đồ) |
| ADR | ADR-E05 (bản đồ), ADR-E11 mục 5 (URL ký, không lưu lâu dài), mục 10 (ảnh do đội nạp, "chờ Sang duyệt") |
| Design | `afp-design/app/pages/rd-56-ban-do-chuyen-di.md`: "Bố cục" (tấm dưới: "Ảnh nếu có …", "vuốt ngang trên dải ảnh để cuộn ảnh"), "Dữ liệu hiển thị" · export `afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png`, `rd-56-ban-do-chuyen-di@states.png` · mockup `afp-design/app/prototype/man-56.js`, `app.css` (`.ph56` còn cỡ cũ 128 và 68%; cỡ đúng ở page spec) · `MASTER.md` §9 |
| Contract CONSUME | `route-api.md` v0.2 §3.1 (`points[].placeId`, `unlocatable[].placeId`) · `place-api.md` v0.5 §2.2 `GET /api/app/v1/place/places/{placeId}`, §3.5 `PlaceDetail.photos`, §3.7 `Photo`, §4 `PLACE_NOT_FOUND`  · `registry.md` (chi tiết địa điểm: `impl`; ảnh "TASK-115, chưa lên") |
| Consumer | Người dùng cuối (EU) |
| Rule | 03 luật 1 đến 5 (feature `map` không import `features/place`) · 04 (4 trạng thái, thiếu dữ liệu) · 08 · 09 |
| Chain | TASK-147 (địa chỉ) làm trước; hai phiếu cùng sửa thẻ tấm dưới |

## 3. Yêu cầu chức năng

**FR-T145-1: Đọc `placeId` và ảnh.**
- `MapPointDto` và `MapUnlocatableDto` (`trip_map_dto.dart`) thêm `placeId` (`String?`): `route-api.md` v0.2 §3.1 đã có `placeId` ở cả `days[].points[]` và `days[].unlocatable[]` (không null theo contract; app coi rỗng hoặc thiếu là `null` cho chắc). `TripMapStop` thêm `placeId` (`String?`); `trip_map_mapper.dart` điền từ hai danh sách đó. Không dùng `Place.id` của lịch trình: nguồn này có sẵn ở lời gọi bản đồ và không phụ thuộc việc hoạt động có mặt ở lịch hay không.
- DTO mới `lib/features/map/data/dto/trip_map_photos_dto.dart` (viết tay, không freezed): đọc `data.photos[]` của `PlaceDetail`; mỗi phần tử lấy `url`, `width`, `height`. Một ảnh sai hình dạng (thiếu `url`, `url` không phải chuỗi, sai kiểu) chỉ bỏ riêng ảnh đó, không trả lỗi cho cả lời gọi. Field khác (`place`, `introduction`, `phone`, `author`, `license`, …) bỏ qua.
- Domain mới `lib/features/map/domain/trip_map_photos.dart`: `MapPhoto { url (Uri), width (int?), height (int?) }` và `abstract interface class TripMapPhotosRepository { Future<Result<List<MapPhoto>>> load(String placeId); }`.
- Mapper: giữ ảnh có `url` qua `Uri.tryParse`, `scheme == 'https'`, có `host`; ảnh khác bỏ. Lấy tối đa 5 ảnh đầu, giữ thứ tự. `width`, `height` chỉ giữ khi là số nguyên dương, ngược lại `null`.
- `TripMapApi.getPlacePhotos(placeId)`: `GET /api/app/v1/place/places/{placeId}`, không `Idempotency-Key`. `RemoteTripMapPhotosRepository` bọc lời gọi, trả `Result<List<MapPhoto>>`.

**FR-T145-2: Tải ảnh khi thẻ nơi hiện ra.**
- `lib/features/map/state/trip_map_photos_controller.dart` có `tripMapPhotosRepositoryProvider` (mặc định ném `UnimplementedError`; `data_overrides.dart` gắn `RemoteTripMapPhotosRepository` cho cả bản dev và bản thật, như `tripMapRepositoryProvider`) và `tripMapPhotosProvider` = `FutureProvider.autoDispose.family<List<MapPhoto>, String>` theo `placeId`.
- Lỗi (mạng, `PLACE_NOT_FOUND`, 5xx, chưa đăng nhập) trả danh sách rỗng: dải ảnh ẩn, không `AsyncError` lên giao diện, không báo lỗi. Không thử lại tự động.
- Kết quả giữ 5 phút bằng `ref.keepAlive()` kèm `Timer` (hằng số `_photosKeepAlive`; `ref.onDispose(timer.cancel)` để test widget không báo "Timer is still pending"), rồi tự huỷ: vuốt qua lại giữa các nơi không tải lại liên tục, mà URL ký không nằm lâu trong bộ nhớ (ADR-E11 mục 5: không hết hạn, CDN giữ tới 30 ngày, nên 5 phút nằm trong hạn). Lỗi cũng được giữ trong 5 phút, không gọi lại ngay.
- **Chỉ tải cho thẻ đang chọn.** `PageView` dựng cả trang kế khi đang vuốt; `TripMapPhotoStrip` nhận `active` (thẻ này là nơi đang chọn) và chỉ đọc provider khi `active`. Trang kế chưa chọn không gọi mạng và không vẽ dải ảnh, vẽ xong khi nó thành nơi đang chọn. Phiếu không tải trước ảnh nơi kế bên.
- Chỉ nơi có `placeId` mới gọi. Nơi không có `placeId` (nơi tự nhập, dữ liệu thiếu): không gọi, không dải ảnh.
- URL ký của Backend không lưu lâu dài: không ghi xuống máy, không giữ ngoài vòng đời provider (ADR-E11 mục 5).

**FR-T145-3: Dải ảnh ở thẻ tấm dưới.**
- `lib/features/map/presentation/trip_map_photo_strip.dart`: `TripMapPhotoStrip(placeId, placeName, active, width)`. Khi `active`, đọc `tripMapPhotosProvider(placeId)`.
- **Bố cục thẻ.** `_StopCard` đổi thành cột: hàng chữ hiện có (số, tên, ngày, đánh giá, địa chỉ), rồi cách 12dp là dải ảnh khi có. Cả cột nằm trong `SingleChildScrollView` dọc như hiện nay (phương án dự phòng khi cỡ chữ lớn); chiều cao tấm dưới tính ở FR-T145-4 để đủ chỗ, nên bình thường không cuộn.
- **"Khung" và kích thước.** Khung = bề ngang tấm trừ hai lề 16dp. Dải rộng cả bề ngang tấm, ảnh đầu cách mép trái 16dp. Từ 2 ảnh mỗi ảnh rộng 156dp; đúng 1 ảnh thì rộng `khung`. Khoảng cách giữa ảnh 8dp, cao 104dp, bo góc `AppRadius.md`.
- **Cuộn và bắt khớp.** `ListView` ngang, mỗi ảnh một ô; `ScrollPhysics` tự viết trong file này (`_SnapPhysics`, bắt khớp theo bội của `rộng ảnh + 8dp`; điểm dừng cuối cùng là `maxScrollExtent`, vì độ dài cuộn không chia hết cho bước) bọc `AlwaysScrollableScrollPhysics(parent: ClampingScrollPhysics())`. Bắt buộc `AlwaysScrollable`: dải **một ảnh** hoặc ở cuối danh sách vẫn nhận vuốt ngang, nên không rơi xuống `PageView` ngoài và không đổi nơi (AC-T145-5). Ảnh đầu căn lề trái sau khi bắt khớp.
- **Ảnh.** `Image.network` `fit: BoxFit.cover`, `cacheWidth = round(bề rộng hiển thị × devicePixelRatio)` (ảnh nguồn tới 2048px, không nạp nguyên cỡ). **Bắt buộc** `errorBuilder` (khung `AppColors.surfaceVariant` kèm biểu tượng ảnh) và `frameBuilder` hoặc `loadingBuilder` (khung `surfaceVariant` trong lúc tải): thiếu `errorBuilder` thì `NetworkImageLoadException`, có chứa URL ký, rơi vào `FlutterError.onError` và vào nhật ký gỡ lỗi (`lib/core/debug_log/capture/error_capture.dart`), trái §6.4. Che `url` ở body phản hồi do TASK-146 lo; đường ngoại lệ ảnh là việc của phiếu này.
- **Đang tải danh sách:** một khung `surfaceVariant` **tĩnh** (không dùng `Skeleton` lấp lánh vì nó lặp vô hạn làm `pumpAndSettle` của test treo), cao 104dp, rộng 156dp, bo góc như trên, cách mép trái 16dp.
- **Rỗng, lỗi, mất mạng, hoặc không đủ chỗ (FR-T145-4):** không vẽ gì, chiều cao 0.
- **Trợ năng:** mỗi ảnh có nhãn "Ảnh {i} trong {n} của {tên nơi}" (chuỗi mới, `Semantics(image: true)`); khung xương có nhãn "Đang tải ảnh" (chuỗi mới). Ảnh không phải vùng chạm nên không cần ≥ 48dp, nhưng cuộn được bằng thao tác trợ năng (cuộn của `Scrollable`).

**FR-T145-4: Chiều cao tấm dưới, chỗ cho bản đồ và cử chỉ vuốt.**
- `tripMapPagerHeight` (trong `trip_map_sheet.dart`) nhận thêm `stripHeight` (mặc định 0). `stripHeight = 116` (104 + 12 khoảng cách trên) khi **cả hai**: (1) nơi đang chọn có `placeId` và danh sách ảnh đang tải hoặc không rỗng; (2) còn đủ chỗ cho bản đồ (bên dưới). Ngược lại 0. Giá trị đó cộng vào `sheetHeight`, nên `insets.bottom` của `AppMap` đổi theo ngay một lần tới giá trị cuối; riêng chiều cao vẽ của tấm co giãn trong 220 ms (`motion.base`, Sang duyệt 28/12), ảnh hiện dần 220 ms. Máy bật giảm chuyển động thì đổi tức thì.
- **Chừa chỗ cho bản đồ.** Vùng bản đồ thấy được = chiều cao màn − `topSpace` (thanh trên, hàng ngày, khoảng cách) − `sheetHeight` (đã cộng 116) − vùng an toàn dưới. Nếu nhỏ hơn 160dp (đủ cho một ghim và thẻ nổi trên nó, FR-T143-6) thì **không hiện dải ảnh và không gọi mạng** (`active = false`). Màn 360×640 ở cỡ chữ 100% rơi vào ca này (≈156dp), nên máy nhỏ không có dải ảnh; 360×800 ở cỡ chữ 130% vẫn có (≈260dp).
- **Cử chỉ.** Vuốt ngang bắt đầu trên dải ảnh cuộn ảnh, không đổi nơi (kể cả khi chỉ có một ảnh, FR-T145-3); vuốt ngang ở vùng khác của thẻ (chữ, mép) đổi nơi như TASK-086. "Nơi trước", "Nơi sau" giữ nguyên.
- **Camera.** `_ensureVisible` hiện chạy ngay sau `setState` và đọc `_insets` của khung hình trước. Đổi: tính `insets` cho nơi mới theo `stripHeight` mới và gọi trong `addPostFrameCallback` sau khi màn dựng lại. Chỗ của dải ảnh đã chừa từ lúc đang tải nên khi ảnh về thì `insets` không đổi; khi kết quả rỗng hoặc lỗi thì tấm dưới thấp xuống 116dp, ghim không thể bị che thêm. Vì vậy không gọi `_ensureVisible` thêm lần nào khi ảnh về.

**FR-T145-5: Lớp bảo vệ ảnh.**
- Chỉ `https`; `http`, `file`, `data` bị bỏ ở mapper (§6.2).
- Không ghi URL, `placeId`, tên nơi vào nhật ký, báo lỗi, ngoại lệ hay `debugPrint` (NFR-02).
- Không dùng `url_launcher`, không có dòng ghi công (Sang chốt, §11 Q1).

## 4. Giao diện & Trạng thái

Design page và export ở §2. Token từ `AppColors`, `AppRadius`, `AppSpace`; không chép mã màu từ ảnh. Icon thay thế lấy từ `AppIcons` (thêm biểu tượng ảnh Phosphor `image` nếu chưa có, không thêm package).

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56, 56b, 56d | Nơi có ảnh (≥ 2) | Dải ảnh 156 × 104dp, ảnh thứ ba ló; giữa chữ và hai nút | Cuộn ảnh; vuốt chỗ khác đổi nơi |
| RD-56 | Nơi có đúng 1 ảnh | Ảnh rộng hết khung | Như trên |
| — | Đang tải ảnh | Khung `surfaceVariant` 156 × 104dp | Không có |
| — | Không có ảnh, lỗi, mất mạng, nơi không có `placeId` | Không có dải ảnh; thẻ và nút ở nguyên chỗ | Không có |
| — | Một ảnh tải lỗi | Khung thay thế trong ô ảnh đó, ảnh khác vẫn hiện | Không có |
| RD-56f | Bản tối | Khung xương, khung thay thế dùng `surfaceVariant` bản tối | Như trên |
| — | Đang tải, rỗng, lỗi, mất mạng, không có bản đồ của cả màn | Giữ nguyên TASK-086 §4 | Như TASK-086 |

Bốn trạng thái chuẩn (đang tải, rỗng, lỗi, mất mạng) của riêng dải ảnh: tải = khung xương; rỗng, lỗi, mất mạng = ẩn dải (không chặn thẻ, rule 04 cho phép khi dữ liệu phụ). Trợ năng: nhãn từng ảnh (FR-T145-3); cỡ chữ 130% không đổi chiều cao dải (ảnh cố định px, không theo cỡ chữ); `tripMapCardHeight` vẫn nở theo cỡ chữ.

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/place/places/{placeId}` (`place-api.md` v0.5 §2.2)

Request: `placeId` (UUID, path, bắt buộc); không query, không body. Auth Bearer qua `ApiClient` có sẵn.

Response `200` `{ success, data: PlaceDetail }`. App chỉ đọc:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `photos` | `Photo[]` (tối đa 5) | — | Dải ảnh; rỗng ⇒ ẩn dải |
| `photos[].url` | string `https` (URL ký) | — | Nguồn `Image.network`; không lưu lâu dài |
| `photos[].width`, `height` | integer | — | Giữ lại, chưa dùng để vẽ (khung cố định 104dp, `BoxFit.cover`) |

Field khác của `PlaceDetail` và `Photo` (`place`, `introduction`, `phone`, `author`, `license`, `licenseUrl`, `sourceUrl`) bỏ qua. Lời gọi `…/review-summary`, `…/shared-trips` của trang RD-06 không gọi ở đây.

### `GET /api/app/v1/routing/trips/{tripId}/itinerary/map` (đã có ở TASK-086; `route-api.md` v0.2 §2.1, §3.1)

Đọc thêm một field: `days[].points[].placeId` và `days[].unlocatable[].placeId` (UUIDv7, không null theo contract) làm `placeId` của nơi.

## 5b. Data model & Migration

n/a: không lưu cục bộ, ảnh không ghi xuống máy. `MapPhoto`, `TripMapStop.placeId` là model hiển thị trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

1. **Ảnh hợp lệ:** `url` qua `Uri.tryParse`, `scheme == 'https'`, `host` không rỗng. Sai thì bỏ riêng ảnh đó. Còn ảnh khác thì vẫn hiện; hết ảnh thì ẩn dải. `width`, `height` sai kiểu không làm bỏ ảnh.
2. **Giới hạn:** tối đa 5 ảnh, lấy 5 ảnh đầu theo thứ tự Backend trả. Backend trả hơn 5 (sai contract) thì cắt, không lỗi.
3. **Thiếu ≠ 0:** nơi chưa có ảnh không hiện khung ảnh giả hay ảnh thay thế chung; ẩn dải.
4. **Nhật ký:** không ghi URL ảnh (URL ký chứa chữ ký), `placeId`, tên nơi, toạ độ (rule 04). Mọi `Image.network` có `errorBuilder` và `frameBuilder`/`loadingBuilder`.
5. **Vuốt nhanh qua nhiều nơi:** chỉ nơi đang chọn gọi mạng; kết quả đến sau của nơi đã rời đi vẫn nằm trong bộ nhớ đệm của provider theo `placeId` (không vẽ vào thẻ khác, không ném lỗi). Không giữ kết quả quá 5 phút.
6. **`PLACE_NOT_FOUND`:** nơi đã ngừng dùng vẫn có thể nằm trong lịch đã lưu (`place-api.md` §2.2): dải ảnh ẩn, thẻ vẫn dùng dữ liệu của lịch trình.
7. **Chiều cao:** dải ảnh thêm 116dp (104 + 12) vào tấm dưới khi đang tải hoặc có ảnh, và chỉ khi vùng bản đồ thấy được còn ≥ 160dp (FR-T145-4). Ví dụ đo từ `tripMapPagerHeight` hiện có: 360×640, cỡ chữ 130%, tấm hiện tại ≈ 294dp; cộng 116dp là ≈ 410dp (64% màn), chỉ còn ≈ 100dp bản đồ nên dải ảnh ẩn; 360×800 cùng cỡ chữ còn ≈ 260dp nên hiện.
8. **"Tất cả":** mỗi thẻ ở mọi ngày hành xử như nhau; ảnh theo nơi, không theo ngày.
9. **Không có `placeId`:** (nơi tự nhập, mẫu thiếu) không gọi mạng, không khung xương.

## 7. Xử lý lỗi

Lỗi của lời gọi ảnh không bao giờ hiện cho người dùng (dữ liệu phụ). Bảng dưới chỉ ghi cách đối xử của app.

| Tình huống (mã contract) | HTTP | UX |
|---|---|---|
| `PLACE_NOT_FOUND` | 404 | Ẩn dải ảnh; thẻ nguyên (§6.6) |
| Mất mạng, hết thời gian chờ | — | Ẩn dải ảnh |
| `AUTH_*` (token hết hạn không làm mới được) | 401 | Ẩn dải ảnh; lỗi phiên do các lời gọi khác của màn xử lý như hiện nay |
| `ACCOUNT_NOT_REGISTERED` | 403 | Ẩn dải ảnh |
| Lỗi máy chủ | 5xx | Ẩn dải ảnh |
| Một `Image.network` lỗi (URL hết hạn, 403 từ kho ảnh) | — | Khung thay thế trong ô ảnh đó |

## 8. NFR liên quan

- NFR-02: không log URL ký, `placeId`, tên nơi (§6.4).
- NFR-07: không thu analytics, không đếm lượt xem ảnh.
- Hiệu năng: một lời gọi nhỏ mỗi thẻ được xem; `cacheWidth` chặn nạp ảnh 2048px nguyên cỡ; không tải trước ảnh nơi kế bên.
- Trợ năng (rule 04): nhãn từng ảnh; chữ 130% không vỡ thẻ.

## 9. Acceptance Criteria (EARS)

- AC-T145-1: WHEN thẻ một nơi có `placeId` hiện ra THE SYSTEM SHALL gọi chi tiết địa điểm của nơi đó đúng một lần và hiện khung xương trong lúc chờ.
- AC-T145-2: WHEN chi tiết địa điểm trả từ hai ảnh `https` trở lên THE SYSTEM SHALL hiện dải ảnh cuộn ngang, mỗi ảnh 156 × 104dp, ảnh kế ló ra.
- AC-T145-3: WHEN chi tiết địa điểm trả đúng một ảnh hợp lệ THE SYSTEM SHALL hiện ảnh đó rộng hết khung.
- AC-T145-4: IF chi tiết địa điểm không có ảnh hợp lệ, trả lỗi, hoặc mất mạng THEN THE SYSTEM SHALL không hiện dải ảnh và không hiện thông báo lỗi, thẻ và hai nút vẫn dùng được.
- AC-T145-5: WHEN người dùng vuốt ngang bắt đầu trên dải ảnh (kể cả dải chỉ có một ảnh hoặc đang ở cuối danh sách) THE SYSTEM SHALL cuộn ảnh và giữ nguyên nơi đang chọn; WHEN vuốt ngang ở vùng khác của thẻ THE SYSTEM SHALL đổi nơi.
- AC-T145-6: IF một ảnh không tải được THEN THE SYSTEM SHALL hiện khung thay thế trong ô đó, giữ các ảnh khác, và không ghi URL ảnh vào nhật ký gỡ lỗi.
- AC-T145-7: WHEN dải ảnh xuất hiện hoặc biến mất THE SYSTEM SHALL đổi chiều cao tấm dưới, `insets.bottom` của bản đồ đổi theo, và kiểm lại ghim đang chọn còn thấy rõ với vùng mới.
- AC-T145-8: IF nơi không có `placeId` THEN THE SYSTEM SHALL không gọi mạng và không chừa chỗ cho dải ảnh.
- AC-T145-9: WHILE công tắc "Giao diện tối" bật THE SYSTEM SHALL vẽ khung xương và khung thay thế bằng màu bản tối.
- AC-T145-10: IF vùng bản đồ thấy được sẽ nhỏ hơn 160dp khi có dải ảnh THEN THE SYSTEM SHALL không hiện dải ảnh và không gọi chi tiết địa điểm.
- AC-T145-11: WHEN một trang kế đang hiện giữa lúc vuốt nhưng chưa là nơi đang chọn THE SYSTEM SHALL không gọi chi tiết địa điểm cho trang đó.

## 10. Test Cases

Cỡ M: `test(TASK-145)` viết trước và chạy đỏ trước khi code; được gộp một commit `feat(TASK-145)` (rule 11). **Khung màn của các ca có dải ảnh (TC-T145-6, 7, 9, 10, 11, 14, 18 đến 22): 360×800, cỡ chữ 100% trừ khi ghi khác**; helper `_phone` hiện đặt 360×640 nên dải ảnh ẩn ở mọi ca cũ (đúng ý, không đổi kỳ vọng). Ảnh trong test thay bằng PNG 1×1 qua `debugNetworkImageHttpClientProvider`, không chạm mạng. Bản giả `FakeTripMapPhotosRepository` ở `test/support/`, chỉ test dùng (không ở `lib/`, theo quy ước dự án); mặc định trả danh sách rỗng ngay. `_Env.overrides` của `trip_map_screen_test.dart` gắn bản giả này cho mọi ca hiện có: không đổi giá trị kỳ vọng nào (dải ảnh ẩn nên không đổi chiều cao tấm). `trip_map_sample.dart` bỏ `placeId` của một nơi (Chợ Hàn) để có ca không `placeId`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-T145-1 | data: `photos` gồm 5 ảnh: hợp lệ; `url: "http://…"`; thiếu `url`; `url: 123`; hợp lệ | `Ok` với hai ảnh hợp lệ, đúng thứ tự | — |
| TC-T145-2 | data: `photos` có 7 ảnh hợp lệ | Chỉ giữ 5 ảnh đầu | — |
| TC-T145-3 | data: `photos` thiếu, `null`, rỗng; phần tử có `width: "1200"` (sai kiểu) | Rỗng cho ba ca đầu, không lỗi; ảnh sai kiểu `width` vẫn giữ với `width == null` | — |
| TC-T145-4 | data: lỗi 404 `PLACE_NOT_FOUND`, mất mạng, 5xx từ `ApiClient` | `Err(...)` ở repository; provider trả danh sách rỗng, không ném | — |
| TC-T145-5 | mapper bản đồ: `points[].placeId` và `unlocatable[].placeId` có, rỗng, thiếu | `placeId` là chuỗi, `null`, `null` (cả hai danh sách) | — |
| TC-T145-6 | widget RD-56 ngày 1, bản giả trả 3 ảnh | Dải ảnh có 3 ô; mỗi ảnh 156 × 104dp (±1dp), ô thứ ba ló ra mép phải; nhãn "Ảnh 1 trong 3 của Bán đảo Sơn Trà" | SP-05 |
| TC-T145-7 | widget, bản giả trả đúng 1 ảnh | Ảnh rộng 100% khung | SP-05 |
| TC-T145-8 | widget, bản giả trả rỗng; lỗi; mất mạng | Không có dải ảnh, không có chữ lỗi, chiều cao tấm dưới bằng khi chưa có phiếu này | SP-05 |
| TC-T145-9 | widget, bản giả trả chậm (hoãn) | Có khung xương cao 104dp trong lúc chờ; xong thì thay bằng ảnh; `insets.bottom` của `AppMap` tăng 116dp rồi giữ | — |
| TC-T145-10 | widget, vuốt ngang bắt đầu trên dải ảnh rồi vuốt ở chữ | Lần đầu: ảnh cuộn, "1/4 · Lịch trình" giữ nguyên. Lần sau: đổi sang "2/4" | — |
| TC-T145-11 | widget, `Image.network` lỗi (HTTP 403) ở một ảnh trong ba | Ô đó hiện khung thay thế; hai ô kia vẫn hiện; không ngoại lệ; `FlutterError.onError` không nhận URL ảnh | — |
| TC-T145-12 | widget 360×800 ở cỡ chữ 130% sáng và tối, có 3 ảnh | Không `RenderFlex overflow`; dải ảnh hiện; vùng bản đồ thấy được (`args.insets`) ≥ 160dp | — |
| TC-T145-13 | widget, nơi không có `placeId` (mẫu `Chợ Hàn`, nằm ở `points[]` có toạ độ, được sửa để `placeId` vắng; ca `unlocatable[]` do TC-T145-5 lo) | Bản giả không nhận lời gọi nào; không có dải ảnh, không chừa chỗ (tấm dưới cao như khi chưa có phiếu) | — |
| TC-T145-14 | widget, đổi nơi nhanh qua 3 nơi khi lời gọi của nơi đầu đang chờ | Kết quả đến muộn của nơi đầu không vẽ vào thẻ nơi khác; không ngoại lệ | — |
| TC-T145-15 | `ProviderContainer` với `devOverrides` và `remoteOverrides` | `tripMapPhotosRepositoryProvider` là `RemoteTripMapPhotosRepository` ở cả hai | — |
| TC-T145-16 | staging (chỉ chạy khi có `API_BASE_URL`, `STAGING_ID_TOKEN` và `STAGING_TRIP_ID`): lấy một nơi thật có `placeId` từ bản đồ của chuyến, gọi chi tiết | `Ok`; mọi ảnh có `scheme == 'https'`, ≤ 5 ảnh; ghi lại số nơi có ảnh | — |
| TC-T145-17 | widget 360×640 ở cỡ chữ 100%, bản giả trả 3 ảnh | Không có dải ảnh (vùng bản đồ ≈ 156dp < 160dp); bản giả không nhận lời gọi | — |
| TC-T145-18 | widget 360×800, chọn "Nơi sau" từ nơi không có dải ảnh sang nơi có `placeId`; `isVisible` của bản đồ giả trả `false` | `isVisible` nhận `insets.bottom` đã cộng 116dp (chừa chỗ lúc đang tải); khi ảnh về hoặc về rỗng thì không có lời gọi `isVisible` hay `ensureVisible` thêm | — |
| TC-T145-19 | widget, dải chỉ một ảnh: vuốt ngang trên dải; ba ảnh: vuốt sang cuối rồi vuốt thêm | Cả hai: "1/4 · Lịch trình" giữ nguyên, nơi không đổi | — |
| TC-T145-20 | widget, ba ảnh: vuốt dải nhẹ tay rồi thả | Dừng ở vị trí bắt khớp: offset là bội của `rộng ảnh + 8`, riêng điểm cuối bằng `maxScrollExtent`; ảnh đầu hoặc ảnh thứ hai căn lề trái | — |
| TC-T145-21 | widget, trang kế hiện nửa chừng khi vuốt đổi nơi | Bản giả không nhận lời gọi cho nơi chưa chọn; xong vuốt thì gọi đúng một lần cho nơi mới | — |
| TC-T145-22 | widget, vuốt qua lại giữa hai nơi trong 5 phút | Mỗi nơi chỉ gọi một lần; quá 5 phút (`fakeAsync`) rồi quay lại thì gọi lại | — |

## 11. Giả định & Câu hỏi mở

**Sang duyệt bản vẽ 28/12/2026 (lần hai):** ảnh 156 × 104dp thay cho cao 128dp, rộng 68% khung; tấm dưới co giãn 220 ms, ảnh hiện dần. Các số ở phiếu đã sửa theo.

**Sang chốt 28/12/2026:** nhiều ảnh từ chi tiết địa điểm; không ghi công ảnh ở màn Bản đồ; tách địa chỉ (TASK-147) khỏi ảnh (phiếu này).

- **Q1, không ghi công ảnh (Sang đã chốt; ghi để người sau biết rủi ro):** `place-api.md` §3.7 buộc app hiện `author`, `license` và mở `licenseUrl`, `sourceUrl` "ở trang chi tiết (điều kiện của giấy phép CC)"; CR-014 §5 cũng chỉ nói "ở trang chi tiết". Màn Bản đồ không phải trang chi tiết nên phiếu này không ghi công, và "Xem chi tiết" ở màn này mở RD-57 (chi tiết hoạt động), **chưa kiểm RD-57 có ghi công ảnh hay không**. Dải ảnh ở đây cùng ảnh với trang chi tiết RD-06 (TASK-138, ghi công ở đó), chỉ nhìn rõ hơn thẻ nơi gần đó (320×320). Nếu bị phản ánh về giấy phép thì thêm dòng ghi công dưới dải ảnh, phải sửa page spec và mockup trước (rule 08). MASTER §3.5 cũng ghi "ảnh thật có tác giả, giấy phép": phiếu này là ngoại lệ do Sang chốt, ghi cả ở page spec.
- **Q2, staging đã trả ảnh và `placeId` của điểm bản đồ chưa:** chưa kiểm được. Token staging hết hạn lúc viết phiếu (401). OpenAPI staging 28/12 có `PhotoResponse` và `PlaceDetailResponse.photos`, nhưng `registry.md` ghi ảnh "TASK-115, chưa lên" và ADR-E11 mục 10 (ảnh do đội nạp) còn "chờ Sang duyệt". Chưa có dữ liệu ảnh thật thì dải ảnh không bao giờ hiện, đúng với AC-T145-4. TC-T145-16 kiểm khi làm. Không chặn phiếu.
- **Q3, tên nơi trong nhãn ảnh:** nhãn dùng tên nơi của lịch trình (`TripMapStop.name`), đã có ở thẻ.
- **Q4, chiều cao tấm dưới đổi theo từng nơi:** đề xuất chừa chỗ khi đang tải hoặc có ảnh, thu về 0 khi không có; qua hai nơi có và không có ảnh thì tấm co giãn (220 ms; `insets` bản đồ nhận ngay giá trị cuối). Đường khác: luôn chừa chỗ cho nơi có `placeId`, tránh co giãn nhưng để trống khi không có ảnh. Chọn đường đầu theo page spec ("Ảnh nếu có"). Không quyết thì làm đường đầu.
- **Q5, giữ ảnh trong bộ nhớ:** ADR-E11 mục 5 và CQ-M06 ghi URL ký không hết hạn, CDN giữ tới 30 ngày. Phiếu giữ kết quả 5 phút (FR-T145-2), đủ để vuốt qua lại không tải lại. Muốn lâu hơn thì phiếu sau.
- **Q6, MASTER §3.5 nói "chưa có ảnh: hiện khung theo loại":** page spec RD-56 ghi "Ảnh nếu có" và mockup không vẽ khung thay khi không có ảnh. Phiếu theo page spec (cụ thể hơn, đã duyệt 27/12): ẩn dải. Khung theo loại vẫn dùng ở trang chi tiết RD-06 (TASK-138). Cùng mục MASTER có câu "Ảnh chỉ dùng cho sáu điểm đến, đóng gói sẵn trong app": đã lỗi thời với ảnh nơi do đội nạp (CR-014); không sửa MASTER ở phiếu này, ghi để người sau biết.
- **Q7, cỡ M hay L. Sang chốt 28/12/2026: cỡ M.** 24 file vượt mốc 12 của rule 11. TASK-143 (15 file) và TASK-086 (23 file) vẫn đi cỡ M theo lời Sang; dấu hiệu L còn lại (ghi log có thể chứa URL ký) đã tách sang TASK-146. Sang xác nhận cỡ M (quy trình M: test và code gộp một commit, phải thấy đỏ trước).
- **Q8, trùng lời gọi với `features/place`:** `lib/features/place/data/place_api.dart` đã gọi cùng endpoint. Phiếu lặp lại một lời gọi nhỏ ở `features/map` để không import chéo feature (rule 03 luật 3); không đưa lên `core` vì chỉ một nơi dùng.
- **Giả định:** `placeId` của điểm trên bản đồ dùng được ở `GET /place/places/{placeId}`; nơi tự nhập có thể không có `placeId` hoặc có mà không có ở kho địa điểm (khi đó 404 và ẩn dải, §6.6).

**Handoff cho backend:** chỉ phát sinh nếu Q2 cho thấy staging chưa trả `photos`: ghi `docs/progress/cr-drafts/` chờ Sang duyệt, không chặn.

## 12. Files to Create/Modify

- `lib/features/map/domain/trip_map.dart` — sửa
- `lib/features/map/domain/trip_map_photos.dart` — tạo mới
- `lib/features/map/data/dto/trip_map_dto.dart` — sửa
- `lib/features/map/data/dto/trip_map_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/map/data/dto/trip_map_dto.g.dart` — sửa (sinh mã)
- `lib/features/map/data/dto/trip_map_photos_dto.dart` — tạo mới
- `lib/features/map/data/trip_map_api.dart` — sửa
- `lib/features/map/data/trip_map_mapper.dart` — sửa
- `lib/features/map/data/remote_trip_map_photos_repository.dart` — tạo mới
- `lib/features/map/state/trip_map_photos_controller.dart` — tạo mới (cả `tripMapPhotosRepositoryProvider` và `tripMapPhotosProvider`; khác `tripMapRepositoryProvider` ở `data/` vì không còn chỗ cho thêm file ở trần 24)
- `lib/features/map/presentation/trip_map_photo_strip.dart` — tạo mới
- `lib/features/map/presentation/trip_map_sheet.dart` — sửa
- `lib/features/map/presentation/trip_map_screen.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/fake_trip_map_photos_repository.dart` — tạo mới
- `test/support/trip_map_sample.dart` — sửa
- `test/features/map/trip_map_photos_data_test.dart` — tạo mới
- `test/features/map/trip_map_photo_strip_test.dart` — tạo mới
- `test/features/map/trip_map_screen_test.dart` — sửa
- `test/staging/trip_map_photos_staging_test.dart` — tạo mới
