# TASK-034: RD-19 — Tour quanh điểm đến, chi tiết tour, thêm tour vào lịch (gồm RD-18d)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-032 (blocks) — dùng tấm RD-18 (chip Tour, dòng `kind = tour` đã parse), tấm "Thêm vào chuyến đi" dùng chung `lib/core/shared/schedule/schedule_sheet.dart`, hàm `addActivity` mà TASK-032 thêm vào `ItineraryRepository` (TASK-028), nút cộng RD-63l có mục "Tìm tour" · TASK-028, TASK-029 (blocks, qua TASK-032) — `ItineraryRepository` giả, `searchPlaces`; TASK-032 đọc `Activity.tourId` để biết tour đã ở ngày nào · TASK-032, TASK-033 (file) — cùng sửa `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` · TASK-028, TASK-031, TASK-032 (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart` · các phiếu cùng nhóm (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/strings.dart`, `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 032, 035, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 032, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/strings.dart` (028, 029, 030, 031, 032, 033, 040, 041, 042) · `test/fixtures_contract_test.dart` (028, 029, 030, 031, 032, 037, 038, 039) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 030, 031, 032, 039) · `.claude/rules/02-tech-stack.md` (031, 035, 040, 041, 044) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (032, 033). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

App chưa có màn tour. Phiếu này dựng RD-19 bằng dữ liệu giả theo `tour.md`:

- Danh sách "Tour quanh {điểm đến}" (RD-19), mở từ dải "Hoạt động quanh {điểm đến}" ở RD-63 (nút "Xem tất cả Tour").
- Chi tiết một tour (RD-19b, đọc tiếp RD-19c): ảnh trượt ngang, điểm, thời lượng, "Giá gồm những gì?", liên kết nhà cung cấp, chân màn giá và nút.
- Thêm tour vào lịch (RD-19d) qua tấm "Thêm vào chuyến đi" dùng chung; tour đã có trong lịch (RD-19e) ghi "Đã có trong ngày {n}" và nút "Xem trong lịch".
- Tấm RD-18 chip Tour (RD-18d): "Tour gợi ý", dòng tour có giá và thời lượng, chạm mở RD-19b; quay lại mở lại tấm còn nguyên chữ đang tìm.
- Mở trang nhà cung cấp bằng trình duyệt ngoài. Thêm package `url_launcher` (gật trong phiếu, treo hard rule #5 theo `00-authority` §C).

**Ngoài phạm vi:**
- Đặt chỗ, thanh toán, affiliate, ghi lượt bấm: không có (FL-30, `tour.md` §1.2).
- Chấm điểm tour (AC-LT-36.5, OQ-21): chưa có màn, cần CR. Phiếu chỉ hiện điểm hoặc "Đánh giá: chưa xác định".
- Thẻ tour trong RD-57, dải tour ở RD-02, RD-04: phiếu của các màn đó.
- Mở RD-19 từ ngoài một chuyến (không có lịch): chưa có lối vào; phiếu chỉ mở RD-19 trong ngữ cảnh một chuyến.
- Nối backend staging.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-36 (`PRD.md:598`): AC-LT-36.1 (thiếu giá, thời lượng ghi "chưa xác định"), 36.2 (link nhà cung cấp, "Đang mở trang nhà cung cấp"), 36.3 (Thêm vào lịch chọn ngày giờ; đã có thì ghi đã có), 36.4 (tour bị ẩn), 36.5 (điểm do người dùng app chấm, chưa có thì "Đánh giá: chưa xác định") · FR-LT-30 (chip Tour của tấm RD-18) · BR-01 |
| Feature List v1.6 | F-36 (Could; chấm điểm Cần CR), F-30 · SCR-EU-19, SCR-EU-18 (18d), SCR-EU-M01 |
| Design | `specs/afp-design/app/pages/rd-19-tour.md` (khung RD-19, 19b–19e; Bố cục, Trạng thái, Dữ liệu hiển thị, Tiêu chí hiển thị) · `rd-18-them-vao-lich.md` (khung RD-18d; Đi vào và đi ra "Chọn tour") · `rd-63-lich-tung-ngay-tuy-chinh.md` (dải "Hoạt động quanh {điểm đến}", nút "Xem tất cả Tour") · export `exports/screens/rd-19-tour.png`, `rd-19-tour@states.png`, `rd-18-them-vao-lich@states.png` (RD-18d) · prototype `spikes/design/man-19.js` (`SCREEN.tours`, `SCREEN.tour`, `ACT.tour19`, `back19`, `day19`), `man-18.js` (`tour18`) |
| Contract (nháp, mô phỏng) | `docs/rd-spec/api-contracts/tour.md` v0.1-draft §2.1, §2.2, §3.1, §3.2, §4, §5 · `itinerary.md` §2.2 (dòng `kind = tour`), §2.3 (`source = tour`, `tourId`) |
| Rule | 02 (dependency đã duyệt), 03 luật 3, 4 (không import chéo feature; package ở một seam `lib/core/`), 04 (4 trạng thái, nhãn thiếu) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |

## 3. Yêu cầu chức năng

- **FR-T034-1 — Dữ liệu tour giả (`tour.md` §2.1, §2.2).** Feature mới `lib/features/tour/`. Domain `TourSummary`, `Tour`, `TourPrice` (`amountVnd?`, known/unknown, `isEstimate`), `TourDuration` (`minutes?`, known/unknown). `TourRepository.list({destinationId, q?, limit = 20, offset = 0})` → `Result<TourPage>`; `detail(tourId, {tripId?})` → `Result<Tour>`. DTO `freezed` đúng field §3.1, §3.2; field lạ bỏ qua; hàm `toDomain()` đặt cạnh DTO (`price.status = unknown` hoặc `amountVnd = null` thành thiếu, không thành 0; `includes`, `excludes` rỗng giữ rỗng để màn ghi "chưa xác định"). `FakeTourRepository` đọc `assets/fixtures/tour/tour_list.json` và `assets/fixtures/tour/tour_detail.json` (chép ví dụ §2.1, §2.2, thêm tour theo bảng Mock §5: một đủ thông tin, một thiếu giá, một thiếu thời lượng; một có `providerUrl`, một `providerUrl = null`). `detail` với id không có trong fixture trả `404 TOUR_NOT_FOUND` (tour đã ẩn). Kịch bản `mock_scenario`: `empty` trả danh sách rỗng, `error`, `offline` trả `Failure` chung. `tourRepositoryProvider` mặc định ném `UnimplementedError`; `devOverridesWith`, `remoteOverridesWith` trỏ bản giả, comment `// chưa có backend`.
- **FR-T034-2 — Danh sách "Tour quanh {điểm đến}" (RD-19).** Thanh trên: nút quay lại, tiêu đề. Mỗi thẻ: ảnh lớn (`coverImage`; thiếu thì khung theo loại), tên, điểm "{điểm} ({số})" hoặc "Đánh giá: chưa xác định", thời lượng ("4 giờ") hoặc "Chưa có thời lượng", giá "{số tiền} mỗi khách" hoặc "chưa xác định". Góc thẻ: nút cộng nhãn trợ năng "Thêm {tên} vào lịch"; tour đã có trong lịch thay bằng nhãn có dấu tích "Ngày {n}". Chạm thẻ mở RD-19b. Lối vào: RD-63 lịch đã lưu có dải "Hoạt động quanh {điểm đến}" (tối đa 5 thẻ tour từ `list`, thẻ có giá và nút cộng "Thêm {tên} vào ngày {n}"), nút mũi tên "Xem tất cả Tour" mở RD-19. Danh sách rỗng hoặc lỗi thì ẩn dải.
- **FR-T034-3 — Chi tiết tour (RD-19b, RD-19c).** Mở bằng `tourId` và `tripId` của chuyến. Từ trên xuống: ảnh trượt ngang (`images`), chấm chỉ ảnh đang xem; nút quay lại nổi trên ảnh, nền trắng; tour đã có trong lịch: dòng dấu tích "Đã có trong ngày {n}"; tên; điểm kèm "{số} đánh giá" hoặc "Đánh giá: chưa xác định"; hai nhãn thời lượng (hoặc "Chưa có thời lượng") và tên điểm đến; "Giá gồm những gì?" với "Đã gồm" và "Chưa gồm", mỗi mục một dòng, danh sách rỗng ghi "chưa xác định"; dòng "Xem trên trang nhà cung cấp", phụ "Ứng dụng không đặt chỗ hay thanh toán.", chỉ hiện khi `providerUrl` có giá trị và là `https`. Khối "Điểm nổi bật", "Mô tả": contract không có, ẩn. Chân màn cố định: giá kèm "Ước tính mỗi khách" (thiếu: "chưa xác định"), nút chính "Thêm vào lịch" hoặc nút "Xem trong lịch" khi đã có. Cuộn qua ảnh thì thanh trên có nền sáng. `404 TOUR_NOT_FOUND`: snackbar "Tour này không còn.", về màn trước.
- **FR-T034-4 — Thêm vào lịch, đã có trong lịch (RD-19d, RD-19e).** Màn tour không biết lịch (rule 03 luật 3): RD-63 (feature `itinerary`) mở RD-19 và truyền vào ba hàm: biết tour đang ở ngày nào (so `Activity.tourId` trong lịch, `null` nếu chưa có), thêm tour vào lịch, mở RD-63 ở một ngày. "Thêm vào lịch" (chân màn hoặc nút cộng ở thẻ) gọi hàm thêm: RD-63 mở tấm "Thêm vào chuyến đi" của TASK-032 với tên tour, thời lượng từ `duration.minutes` (thiếu thì bắt chọn "Ở lại bao lâu?", như RD-18f), rồi `addActivity` với `source = tour`, `tourId`. Xong: snackbar "Đã thêm vào {ngày}", màn tour đổi sang "Đã có trong ngày {n}" và "Xem trong lịch"; thẻ ở danh sách đổi sang "Ngày {n}". "Xem trong lịch" về RD-63 ở đúng ngày có tour. `isInItinerary` của §2.2 chỉ dùng khi hàm biết ngày trả `null` mà `isInItinerary = true`: hiện "Đã có trong lịch" không kèm số ngày (§11 A3).
- **FR-T034-5 — Chip Tour ở tấm RD-18 (RD-18d).** Tấm RD-18 hiện dòng `kind = tour` (đã parse ở TASK-032): chip Tour đang chọn thì tiêu đề "Tour gợi ý"; gõ để tìm thì tour nằm trong danh sách chung. Dòng tour: ảnh, tên, điểm, "{giá} · {thời lượng}" hoặc "Chưa có thời lượng"; không có địa chỉ; đã có trong lịch ghi "Đã có trong ngày {n}". Chạm mở RD-19b (đóng tấm trước); quay lại từ RD-19b thì mở lại tấm RD-18 với chip và chữ tìm như lúc rời. Mở RD-19b từ tấm thì chữ đang tìm được lưu vào "Tìm gần đây" (prototype `tour18`). Chip Tour không còn trạng thái "Loại chưa có dữ liệu" khi có tour.
- **FR-T034-6 — Mở trang nhà cung cấp, thêm package.** Thêm `url_launcher` `6.3.3` (BSD-3-Clause, nhà xuất bản flutter.dev, phát hành đều; bản mới nhất trên pub.dev tra ngày 22/12/2026). Chỉ import ở seam `lib/core/links/external_link.dart`: hàm mở một `https` URL bằng ứng dụng ngoài, trả `bool`; test thay seam bằng bản giả. Chạm dòng nhà cung cấp: snackbar "Đang mở trang nhà cung cấp" (AC-LT-36.2), mở liên kết đúng như máy chủ trả, không gắn tham số, không ghi lượt bấm. Mở không được thì snackbar `stateErrorMessage`. Cùng lượt: thêm dòng `url_launcher` vào bảng "Dependency đã duyệt" của `.claude/rules/02-tech-stack.md` (pin `6.3.3`, vì sao "Mở trang nhà cung cấp tour bằng trình duyệt ngoài (FR-LT-36)", license BSD-3-Clause, `Sang · 22/12/2026 (00-authority §C)`).

## 4. Giao diện & Trạng thái

Màn: RD-19 (danh sách) và RD-19b (chi tiết, gồm 19c, 19d, 19e) theo `specs/afp-design/app/pages/rd-19-tour.md`, export `exports/screens/rd-19-tour.png`, `rd-19-tour@states.png`; khung RD-18d theo `rd-18-them-vao-lich.md` và `rd-18-them-vao-lich@states.png`. Đối chiếu prototype `spikes/design/man-19.js`. Lối vào: dải "Hoạt động quanh {điểm đến}" ở `lib/features/itinerary/presentation/day_plan_view.dart`; chip Tour và mục menu "Tìm tour" ở tấm RD-18 (TASK-032). Component theo MASTER: `AppBar`, `IconButton`, `ListRow`, `Button`, `Snackbar`, `StateView`. Chưa có trong MASTER (thẻ tour ảnh lớn, ảnh trượt có chấm, khối "Giá gồm những gì?", chân màn giá và nút): dựng từ token sẵn có, không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang `list` / `detail` | Khung xương (MASTER §6) | Không |
| Danh sách (RD-19) | Có tour | Thẻ tour | Mở chi tiết, thêm nhanh |
| Rỗng | `list` trả rỗng | Nhân vật và "Chưa có tour quanh {điểm đến}." (§11 A2) | Quay lại |
| Lỗi | `ServerFailure`, `ApiFailure` | `StateView.failure` | "Thử lại" |
| Mất mạng | `OfflineFailure` | `StateView.failure` mất mạng | "Thử lại" |
| Một tour (RD-19b) | `detail` xong | Ảnh, tên, chân màn "Thêm vào lịch" | Thêm vào lịch |
| Đọc tiếp (RD-19c) | Cuộn xuống | "Giá gồm những gì?", dòng nhà cung cấp | Mở trang nhà cung cấp |
| Thêm vào lịch (RD-19d) | Chạm "Thêm vào lịch" | Tấm "Thêm vào chuyến đi" | Chọn ngày, giờ |
| Đã có trong lịch (RD-19e) | Tour ở ngày n | "Đã có trong ngày {n}", nút "Xem trong lịch" | Về RD-63 ngày n |
| Tour chưa có thời lượng | `duration.status = unknown` | "Chưa có thời lượng"; tấm thêm bắt chọn "Ở lại bao lâu?" | Chọn thời lượng |
| Không có liên kết | `providerUrl = null` | Ẩn dòng liên kết | Không |
| Tour không còn | `404 TOUR_NOT_FOUND` | Snackbar "Tour này không còn." | Về màn trước |
| Tour gợi ý (RD-18d) | Chip Tour ở tấm RD-18 | "Tour gợi ý", giá, thời lượng | Mở RD-19b |

## 5. Giao diện tích hợp & Dữ liệu

Không gọi mạng. Bản giả mô phỏng (trích `tour.md` v0.1-draft):

**`GET /api/app/v1/tour/tours`** (§2.1). Query: `destinationId` (UUIDv7, ✔), `q` (1–100, tuỳ chọn), `limit` (1–50, mặc định 20), `offset` (≥0). Response `200`: `{ success, data: TourSummary[], pagination { limit, offset, total } }`.

| Field (`TourSummary`, §3.1) | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id`, `destinationId` | UUIDv7 | không | Khoá |
| `name` | string | không | Tên |
| `providerName` | string | có | Không hiện ở phiếu này |
| `coverImage` | `{ url }` | có | Ảnh thẻ; thiếu dùng khung theo loại |
| `price` | `{ amountVnd, status, unit, isEstimate }` | không (con `amountVnd` có thể null) | "{số tiền} mỗi khách" hoặc "chưa xác định" |
| `duration` | `{ minutes, status }` | không (con `minutes` có thể null) | "{n} giờ" hoặc "Chưa có thời lượng" |
| `rating`, `ratingCount` | number, integer | có | Điểm hoặc "Đánh giá: chưa xác định" |

**`GET /api/app/v1/tour/tours/{tourId}`** (§2.2). Query: `tripId` (UUIDv7, tuỳ chọn). Response `200`: `Tour` (§3.2) = `TourSummary` bỏ `coverImage`, thêm:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `images` | `{ url }[]` | không | Ảnh trượt ngang |
| `providerUrl` | string https | có | Dòng nhà cung cấp; `null` thì ẩn |
| `includes`, `excludes` | string[] | không (rỗng = chưa xác định) | "Đã gồm", "Chưa gồm" |
| `isInItinerary` | boolean | có | Dự phòng khi không biết ngày (FR-T034-4) |

**Tìm tour trong tấm RD-18**: `GET /place/trips/{tripId}/places` (`itinerary.md` §2.2) dòng `{ kind: "tour", place: null, tour: TourSummary }`; dữ liệu và DTO của TASK-032.

**Thêm tour vào lịch**: `POST …/itinerary/activities` (`itinerary.md` §2.3) với `source = tour`, `tourId` (✔), `date`, `startTime`, `durationMinutes`; qua `ItineraryRepository.addActivity` giả (TASK-028 dựng repository, TASK-032 thêm hàm). Bản giả ghi hoạt động `kind = tour`, `tourId`, thời lượng lấy từ tour khi người dùng không nhập (§2.3 quy tắc 4).

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration. Thêm một package (`url_launcher`), không chạm lưu trữ.

## 6. Quy tắc nghiệp vụ & Biên

- **App không bán:** không có nút đặt chỗ, thanh toán; chỉ "Thêm vào lịch" và liên kết nhà cung cấp (Tiêu chí hiển thị RD-19, FL-30).
- **Liên kết:** mở đúng `providerUrl` như máy chủ trả, bằng trình duyệt ngoài; không gắn tham số, không ghi lượt bấm, không gửi dữ liệu người dùng cho nhà cung cấp (`tour.md` §1.2, §3). URL không phải `https` thì ẩn dòng.
- **Dữ liệu thiếu (BR-01, AC-LT-36.1):** giá thiếu "chưa xác định"; thời lượng thiếu "Chưa có thời lượng" (chữ design, §11 A1); `includes`/`excludes` rỗng "chưa xác định", không ghi "không gồm gì"; điểm thiếu "Đánh giá: chưa xác định" (AC-LT-36.5). Không hiện 0.
- **Tour bị ẩn (AC-LT-36.4):** không có trong danh sách; mở chi tiết trả 404 thì báo "Tour này không còn." Hoạt động tour đã có trong lịch giữ nguyên (CQ-C11: giữ bản chụp).
- **Không import chéo feature:** feature `tour` không import `itinerary`; ba hàm lịch truyền vào khi mở màn. Màn của `itinerary` mở màn của `tour` theo cách điều hướng đang dùng trong app (presentation mở presentation, như `trips_screen.dart` mở `itinerary_screen.dart`).
- **Quay lại từ RD-19b mở từ RD-18:** mở lại tấm RD-18 đúng chip, đúng chữ tìm (Đi vào và đi ra của RD-18, RD-19).
- **Không log** `tripId` kèm tour (`tour.md` §2.2), không log URL đã mở.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TOUR_NOT_FOUND` | 404 | Tour này không còn. | This tour is no longer available. | Snackbar câu `messageVi`, về màn trước; khi thêm vào lịch: đóng tấm, snackbar |
| `TOUR_QUERY_INVALID` | 422 | Từ khoá tìm chưa hợp lệ. | Invalid search query. | Không gặp ở phiếu này (danh sách không có ô tìm); gặp thì `StateView` lỗi |
| `TRIP_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. | `StateView` lỗi với câu `messageVi`, "Thử lại" |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Khi gửi `tripId`: snackbar, về màn trước |
| `ITINERARY_VERSION_CONFLICT`, `TRIP_NOT_EDITOR` | 409, 403 | như TASK-032 §7 | như TASK-032 §7 | Như TASK-032 |
| Mất mạng | — | — | — | `StateView` mất mạng + "Thử lại"; khi thêm: banner + "Thử lại" cùng key |
| 5xx | 5xx | — | — | `StateView` lỗi + "Thử lại"; không lộ body thô |
| Không mở được liên kết | — | — | — | Snackbar `stateErrorMessage` |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho danh sách và chi tiết; nhãn thiếu đúng chữ; Idempotency-Key giữ nguyên khi thử lại.
- Trợ năng: vùng chạm ≥48dp cho nút cộng ở thẻ, nút quay lại nổi; nhãn trợ năng "Thêm {tên} vào lịch", "Ảnh {i} trên {n}"; cỡ chữ 130% không đè chân màn lên nội dung (chân màn cố định, nội dung có khoảng đệm dưới).
- Data safety (`url_launcher`): plugin không thu, không gửi dữ liệu; chỉ chuyển URL cho ứng dụng ngoài. Không đổi khai Data safety. Kiểm merged manifest bằng `bash scripts/ci/check-android.sh devDebug` sau khi build (rule 05).
- Coverage ≥70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Xem tất cả Tour" ở RD-63 THE SYSTEM SHALL mở "Tour quanh {điểm đến}" với các thẻ có ảnh, tên, điểm, thời lượng và giá mỗi khách.
- AC-2: IF tour thiếu giá THEN THE SYSTEM SHALL ghi "chưa xác định"; IF thiếu thời lượng THEN THE SYSTEM SHALL ghi "Chưa có thời lượng"; IF chưa có điểm THEN THE SYSTEM SHALL ghi "Đánh giá: chưa xác định"; THE SYSTEM SHALL không hiện 0 (AC-LT-36.1, 36.5).
- AC-3: WHEN người dùng mở một tour THE SYSTEM SHALL không hiện nút đặt chỗ hay thanh toán, chỉ "Thêm vào lịch" và (khi có `providerUrl`) dòng "Xem trên trang nhà cung cấp"; IF `providerUrl` là `null` THEN THE SYSTEM SHALL ẩn dòng đó (AC-LT-36.2).
- AC-4: WHEN người dùng chạm "Xem trên trang nhà cung cấp" THE SYSTEM SHALL báo "Đang mở trang nhà cung cấp" và mở đúng liên kết bằng ứng dụng ngoài.
- AC-5: WHEN người dùng thêm tour vào ngày 2 THE SYSTEM SHALL hỏi ngày và giờ qua tấm "Thêm vào chuyến đi", thêm hoạt động tour vào ngày 2, rồi hiện "Đã có trong ngày 2" và nút "Xem trong lịch"; thẻ ở danh sách hiện "Ngày 2" (AC-LT-36.3).
- AC-6: WHEN người dùng chạm "Xem trong lịch" THE SYSTEM SHALL về RD-63 ở ngày có tour.
- AC-7: WHEN người dùng mở tour từ tấm RD-18 rồi quay lại THE SYSTEM SHALL mở lại tấm RD-18 với chip và chữ đang tìm như cũ.
- AC-8: IF tải danh sách hoặc chi tiết lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại"; IF danh sách rỗng THEN THE SYSTEM SHALL hiện trạng thái rỗng; IF tour đã bị ẩn THEN THE SYSTEM SHALL báo "Tour này không còn." (AC-LT-36.4).

## 10. Test Cases

Test viết trước theo TDD (`test(TASK-034)` đỏ trước `feat(TASK-034)`, trừ khi `00-authority` §B). Toàn bộ suite cũ phải xanh; không sửa giá trị kỳ vọng của test cũ (hard rule #3). Liên kết ngoài thay bằng seam giả.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `tour_list.json`, `tour_detail.json` parse qua DTO + `toDomain()`; thêm field lạ | Không lỗi; tour thiếu giá có giá thiếu (không phải 0); `includes` rỗng giữ rỗng; field lạ bị bỏ | — |
| TC-02 | `FakeTourRepository.list` với `mock_scenario` `normal`, `empty`, `error`, `offline` | 3 tour · `Ok([])` · `Err(ServerFailure)` · `Err(OfflineFailure)` | — |
| TC-03 | `detail(id có link)` · `detail(id không link)` · `detail(id không có)` | `providerUrl` có giá trị · `null` · `Err(ApiFailure TOUR_NOT_FOUND)` | — |
| TC-04 | Widget RD-19: 4 trạng thái (đang tải, rỗng, lỗi + "Thử lại", mất mạng + "Thử lại") | Đủ bốn; "Thử lại" gọi lại `list` | — |
| TC-05 | Widget RD-19: thẻ đủ, thẻ thiếu giá, thẻ thiếu thời lượng, `rating = null` | "{số tiền} mỗi khách" · "chưa xác định" · "Chưa có thời lượng" · "Đánh giá: chưa xác định"; không có "0 ₫" | — |
| TC-06 | Widget RD-19b tour có link · không link | Dòng "Xem trên trang nhà cung cấp" và "Ứng dụng không đặt chỗ hay thanh toán." · không có dòng; không có chữ "Đặt" ở cả hai | — |
| TC-07 | Widget RD-19b: chạm dòng nhà cung cấp (seam giả) | Snackbar "Đang mở trang nhà cung cấp"; seam nhận đúng URL, không thêm tham số · seam trả `false` → snackbar lỗi | — |
| TC-08 | Widget RD-19b: `includes = []` | Mục "Đã gồm" ghi "chưa xác định" | — |
| TC-09 | Widget RD-19b: "Thêm vào lịch" → chọn ngày 2, giờ → xác nhận (hàm thêm giả trả ngày 2) | Chân màn đổi "Xem trong lịch"; dòng "Đã có trong ngày 2"; quay lại danh sách thấy "Ngày 2" | — |
| TC-10 | Widget RD-19b tour thiếu thời lượng → "Thêm vào lịch" | Tấm khoá nút tới khi chọn "Ở lại bao lâu?" | — |
| TC-11 | Widget RD-19b: `detail` trả 404 | Snackbar "Tour này không còn.", màn đóng | — |
| TC-12 | Widget tấm RD-18: chip Tour · gõ "săn" | "Tour gợi ý" với dòng "Săn mây Đà Lạt" có giá và thời lượng · tour trong danh sách chung | — |
| TC-13 | Widget: tấm RD-18 gõ "săn" → chạm tour → quay lại | Tấm RD-18 mở lại, ô tìm còn "săn"; "Tìm gần đây" có "săn" | — |
| TC-14 | Widget RD-63 lịch đã lưu: dải "Hoạt động quanh {điểm đến}" → "Xem tất cả Tour" · `list` rỗng | Mở RD-19 · không có dải | — |
| TC-15 | Widget: "Xem trong lịch" | Về RD-63, ngày đang chọn là ngày có tour | — |
| TC-16 | `data_overrides`: `devOverridesWith`, `remoteOverridesWith` resolve `tourRepositoryProvider` | Là `FakeTourRepository` | — |

Không gọi AI, không cần eval case (rule 07). **Map TEST_PLAN:** chưa có SP cho RD-19; đề xuất ở §11 A4.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** UI dữ liệu giả; package gật trong phiếu (treo hard rule #5 theo `00-authority` §C): `url_launcher` `6.3.3`, BSD-3-Clause, flutter.dev. Gói này không có trong danh sách ghim của ledger 22/12; người duyệt phiếu xác nhận cùng lượt duyệt.

**Cần Sang xác nhận khi duyệt:**
- **A1 (chữ):** PRD AC-LT-36.1 ghi thiếu thời lượng là "chưa xác định"; design RD-19 ghi "Chưa có thời lượng". Phiếu dùng chữ design cho thời lượng, "chưa xác định" cho giá. Theo `CLAUDE.md`, PRD thắng khi vênh: nếu Sang chọn PRD thì đổi thành "chưa xác định" ở cả hai chỗ.
- **A2 (chữ):** trạng thái rỗng của RD-19 design chỉ ghi "một câu nói chưa có tour quanh điểm đến". Đề xuất "Chưa có tour quanh {điểm đến}.".
- **A3:** RD-19e cần số ngày, contract §2.2 chỉ có `isInItinerary` (boolean). Phiếu lấy số ngày từ lịch (so `Activity.tourId`); trường hợp lịch không biết ngày mà `isInItinerary = true` thì hiện "Đã có trong lịch". Câu này không có trong design.
- **A4:** thêm SP vào `TEST_PLAN.md`: "RD-63 → Xem tất cả Tour → mở tour → Thêm vào lịch ngày 2 → Đã có trong ngày 2 → Xem trong lịch; tour không link không có dòng nhà cung cấp".
- **A5:** design RD-63 ghi dải gợi ý, tour "chưa có trong contract, ẩn dải". Nay đã có `tour.md` nên phiếu hiện dải "Hoạt động quanh {điểm đến}" để có lối vào RD-19; các dải gợi ý khác giữ như hiện tại.

**Còn mở (field contract, không tự chế):**
- **Q1:** "Điểm nổi bật", "Mô tả" (design RD-19b) không có trong `tour.md` §3.2: ẩn khối. Cần thêm vào contract nếu giữ.
- **Q2:** `tour.md` §1.4 ghi RD-19b lấy `isInItinerary` theo `tripId`, nhưng màn cần số ngày. Đề xuất contract thêm ngày (hoặc app tiếp tục đọc từ lịch).
- **Q3:** ảnh tour do `media` phục vụ, hợp đồng ảnh chưa có (`tour.md` §3.1). Fixture dùng URL ví dụ; ảnh không tải được thì dùng khung theo loại.
- **Q4:** thứ tự danh sách theo quản trị đặt (CQ-C12); bản giả giữ thứ tự fixture.

**Rủi ro package:** `url_launcher` nhỏ, do nhóm Flutter duy trì, phát hành đều; plugin Android không thêm quyền. Gọi `launchUrl` chế độ ứng dụng ngoài, không gọi `canLaunchUrl`, nên không cần khai `<queries>` trong `AndroidManifest.xml`. Nếu bản build không mở được liên kết trên Android 11 trở lên thì thêm `<queries>` cho `https` (thêm file vào §12).

## 12. Files to Create/Modify

- `lib/features/tour/domain/tour.dart` — tạo mới
- `lib/features/tour/domain/tour_repository.dart` — tạo mới
- `lib/features/tour/data/dto/tour_dto.dart` — tạo mới
- `lib/features/tour/data/dto/tour_dto.freezed.dart` — tạo mới
- `lib/features/tour/data/dto/tour_dto.g.dart` — tạo mới
- `lib/features/tour/data/fake_tour_repository.dart` — tạo mới
- `lib/features/tour/data/tour_repository_provider.dart` — tạo mới
- `lib/features/tour/state/tour_controllers.dart` — tạo mới
- `lib/features/tour/presentation/tour_list_screen.dart` — tạo mới
- `lib/features/tour/presentation/tour_detail_screen.dart` — tạo mới
- `lib/core/links/external_link.dart` — tạo mới
- `assets/fixtures/tour/tour_list.json` — tạo mới
- `assets/fixtures/tour/tour_detail.json` — tạo mới
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/tour/tour_data_test.dart` — tạo mới
- `test/features/tour/tour_screens_test.dart` — tạo mới

Tổng 22 file, dưới trần 24. Chuỗi thêm vào `L10n` ở `lib/core/l10n/strings.dart`, cùng cách TASK-028, 029, 031. Để giữ trần: hàm `toDomain()` đặt trong `tour_dto.dart` thay cho file mapper riêng; test parse fixture tour nằm trong `tour_data_test.dart`, không sửa `test/fixtures_contract_test.dart`. `pubspec.yaml` thêm `url_launcher: 6.3.3` và dòng asset `assets/fixtures/tour/`. Hai file `.freezed.dart`, `.g.dart` sinh bằng `dart run build_runner build`.
