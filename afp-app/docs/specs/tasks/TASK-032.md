# TASK-032: RD-18 — Thêm vào lịch: tìm nơi tham quan, quán ăn, chỗ ở, gõ để tìm, nơi chưa có thời lượng

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (1/2) — **TASK-032 tấm tìm và thêm nơi có sẵn** → TASK-033 nhập thủ công, ghim vị trí
**Dependencies**: TASK-051, TASK-052 (blocks, đã merge) — `savedItineraryProvider`, `ItineraryApi`, `RemoteItineraryRepository`, nút cộng nổi RD-63 · `itinerary-api.md` v0.11 §2.7, §2.8 và `place-api.md` v0.1 §2.1, §3 (contract, đã ký, backend `47385e4` đã chạy) — test dùng adapter HTTP giả · TASK-026 (blocks, đã có mã ở nhánh `app/feat/task-026` `72dd996`, chưa merge) — cùng sửa `lib/core/di/data_overrides.dart`; TASK-026 merge trước, vì phiếu này dùng lại chuỗi `L10n.reload` và phải giữ được lệnh đọc lại lịch sau khi đóng RD-31 (FR-T032-1) · TASK-031, TASK-086, TASK-087 (file, đang viết lại, Sang tách 24/12) — nền Mapbox, màn bản đồ, danh sách chặng; hàm mở bản đồ trong `lib/features/itinerary/presentation/day_plan_view.dart` thuộc TASK-086, ranh giới ở §12 · TASK-083, TASK-084, TASK-085 (file, đang viết) — gỡ `MockPlanner`; phiếu này không sửa mã `MockPlanner` · BUG-024 (file, đang sửa) — thêm tham số cho nút "Chọn lịch này" trong `day_plan_view.dart`, khác chỗ sửa · TASK-033, TASK-034 (file) — sửa tiếp `add_to_itinerary_sheet.dart`, `schedule_sheet.dart` của phiếu này
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-032` (24/12) ra, với phiếu chưa làm: `lib/core/di/data_overrides.dart` (030, 031, 034, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 037, 038, 039, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 037, 038, 039, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 037, 038, 039, 043, 044) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 031, 034, 039) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (033, 034) · `test/features/itinerary/add_to_itinerary_data_test.dart` (033) · `lib/core/shared/schedule/schedule_sheet.dart` (033). Chỉ trùng phiếu đã merge (028, 029, 051, 052), không chặn: `lib/features/itinerary/data/itinerary_mapper.dart` · `lib/features/itinerary/data/dto/itinerary_dto.g.dart` · `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` · `lib/features/itinerary/data/dto/itinerary_dto.dart` · `lib/features/itinerary/domain/itinerary.dart` · `test/staging/itinerary_staging_test.dart` · `test/features/itinerary/presentation/day_plan_artboard_test.dart` · `lib/features/itinerary/state/saved_itinerary_controller.dart` · `lib/features/itinerary/data/remote_itinerary_repository.dart` · `lib/features/itinerary/data/itinerary_repository_provider.dart` · `lib/features/itinerary/data/itinerary_api.dart`. Khác nhóm việc: `lib/core/di/data_overrides.dart` (026, đã có mã, chưa merge). Kết quả trên tính theo bản TASK-031 cũ còn trên đĩa; TASK-083 → TASK-087 chưa có tệp phiếu nên script chưa so được, chạy lại khi các phiếu đó vào nhánh `main` của spec. Làm sau TASK-026; với TASK-086 và BUG-024 thì bên nào merge sau tự gộp phần của mình
**Trạng thái**: Viết lại 24/12 để nối backend staging, Sang duyệt 24/12 cùng các câu Q1 → Q6 ở §11 mục A (ledger `docs/progress/journal/2026-12-24-task-032-them-dia-diem.md`); chờ chấm độc lập trước khi code. Bản 22/12 (dữ liệu giả) chưa code. Quy trình cỡ L (rule 11: luồng tạo chuyến đi). Quyết định nền: Sang chốt 24/12 "ok dùng PUT activities ngay" (ledger `docs/progress/journal/2026-12-24-sua-lich-bang-put-activities.md`, nhánh `app/feat/task-026`); nút cộng nổi do TASK-052 đặt, phiếu này thay nội dung chạm (Sang chốt 23/12).

## 1. Mục đích & Phạm vi

Ở RD-63, nút cộng nổi "Thêm vào ngày {n}" của chuyến trên máy chủ hiện chỉ báo "Chưa sửa được lịch trình trên máy chủ". Phiếu này cho người dùng tìm một nơi có thật trong dữ liệu điểm đến, chọn ngày, giờ, thời lượng rồi lưu vào lịch trên máy chủ.

**Trong phạm vi**
1. Nền ghi lịch bằng `PUT …/itinerary/activities`: dựng đủ danh sách hoạt động từ lịch đang giữ, lưu, nhận lịch mới, xử lý xung đột `version`. Thao tác đầu tiên dùng nền này là thêm một hoạt động.
2. Menu của nút cộng (RD-63l) và tấm RD-18 theo loại (RD-18, 18b, 18c), gõ để tìm (RD-18e), "Tìm gần đây".
3. Tấm "Thêm vào chuyến đi" (RD-63m, RD-18f) chọn ngày, giờ bắt đầu, thời lượng.
4. Mục "Chưa xếp giờ" đọc `unscheduledSuggestions` có sẵn, đưa một nơi từ đó vào ngày.

**Ranh giới của nền ghi lịch.** Phiếu này chỉ giao: bản nháp dựng từ `Itinerary`, thao tác `add` trên bản nháp, hàm lưu, cách đọc lại khi xung đột. Phiếu sau thêm xoá, đổi giờ, chuyển ngày, đổi thứ tự lên cùng bản nháp và cùng hàm lưu; không viết đường ghi thứ hai. Cố định dùng `PATCH …/activities/{activityId}` (v0.11 §2.9), không thuộc nền này.

**Ngoài phạm vi**
- Xoá, đổi giờ, chuyển ngày, đổi thứ tự, cố định, hoàn tác: phiếu sau. Các hàm sửa của `ItineraryRepository` (RD-57) vẫn trả "chưa hỗ trợ".
- Nhập thủ công (RD-18g), ghim vị trí (RD-18h): TASK-033. `PUT` bắt buộc `placeId` nên TASK-033 chưa làm được trên staging.
- Tour (RD-18d), RD-19: TASK-034. Backend không có `type` tour.
- Đổi chỗ ở của chuyến, thêm nơi vào "Chưa xếp giờ": staging chưa có (§11 Q1, Q2).
- Mục "Dự phòng", "Loại địa điểm", "Bạn sẽ làm gì ở đây?" của RD-63m; hộp chọn giờ hai cột RD-63n; gợi ý giờ khác khi trùng giờ (AC-LT-25.2, phiếu đổi giờ).
- Các mục "Di chuyển", "Chi tiêu", "Quét hoá đơn", "Check-in" của menu cộng: phiếu RD-58, RD-22, RD-54, RD-50.
- Phương án đang xem (`saved = false`) và chuyến cục bộ trong `AppState` (`serverBacked = false`): giữ `_addActivitySheet` cũ. Gỡ mã giả đó thuộc B-12.
- Thêm từ ngoài chuyến (M02).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-30: AC-LT-30.1, 30.2, 30.3, 30.6, 30.7 · FR-LT-27: AC-LT-27.1, 27.2, 27.3 · FR-LT-29: AC-LT-29.3 (chưa làm được, §11 Q2) · FR-LT-25: phần "thêm", AC-LT-25.7 (xung đột) · đoạn đầu Nhóm C (lưu cả lịch kèm `version`) · BR-01 |
| NFR | NFR-02, NFR-10, NFR-13 |
| Feature List v1.6 | F-30 (Must), F-27 (Must), F-29 (Should), F-25 (Must, chỉ thao tác thêm) · SCR-EU-18, SCR-EU-M01 |
| USERFLOW v1.2 | UF-05 · R-05.1, R-05.2, R-05.4 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (khung RD-18, 18b, 18c, 18e, 18f) · `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (RD-63l, RD-63m, mục "Chưa xếp giờ") · export `specs/afp-design/app/exports/screens/rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png`, `rd-63-lich-tung-ngay-tuy-chinh@states.png` · prototype `spikes/design/man-18.js` · `MASTER.md` §5, §6, §7 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.8, §3.3, §3.4, §3.5, §3.9, §4.1 · `place-api.md` v0.1 §2.1, §3, §4 · `registry.md` (cả hai route: `impl`) |
| Backend thật | `travel-backend` `origin/main` `47385e4`: `ItineraryController.saveActivities`, `ActivitiesUpdateRequest`, `ActivityEdits`, `ItineraryEditService`, `PlaceController`, `PlaceService`. Tóm tắt hành vi ở §5 |
| ADR | ADR-E01 (Flutter), ADR-E07 (đổi bản giả, bản thật bằng override provider) |
| Consumer | `afp-app` là consumer duy nhất của hai route |
| Chain | TASK-032: tìm, thêm nơi có sẵn, nền ghi lịch. TASK-033: nhập thủ công, ghim vị trí |

## 3. Yêu cầu chức năng

**FR-T032-1: Nền ghi lịch.**
- `ItinerarySaveDraft.from(Itinerary)` (domain, hàm thuần) chứa `version` và **mọi** ngày của lịch, kể cả ngày trống, mỗi ngày đủ hoạt động với `id`, `placeId`, giờ bắt đầu, giờ kết thúc.
- `draft.add(date, placeId, startTime, endTime)` trả bản nháp mới có thêm một hoạt động `id = null` ở đúng ngày; không đổi hoạt động nào khác.
- Thân gửi đi không có `isPinned` (vắng là giữ giá trị cũ) và không có `isManuallyEdited` (contract chỉ cho gửi khi Hoàn tác sau tối ưu).
- `SavedItineraryController` (đổi từ `FutureProvider` sang `AsyncNotifier`, giữ tên `savedItineraryProvider(tripId)`) có `save(draft)` và `reload()`. Lưu xong thì thay state bằng lịch trong phản hồi. `ref.invalidate(savedItineraryProvider(tripId))` mà màn lịch trình gọi sau khi đóng RD-31 (TASK-026) vẫn phải đọc lại lịch. `reload()` đọc lại mà không đưa màn về khung xương: RD-63 giữ ngày đang chọn, tấm đang mở không mất.
- Mỗi lúc chỉ một lần lưu; lần thứ hai khi đang lưu bị bỏ qua.

**FR-T032-2: Tìm nơi.** `PlaceSearchRepository.search(destinationId, type?, q?)` gọi `GET …/places` với `limit = 50`, `offset = 0` (§11 A2). Điểm đến là `ItineraryDay.destinationId` của ngày đang xem ở RD-63. Tên điểm đến lấy từ `destinationCatalogProvider` theo id; đọc danh mục lỗi thì tiêu đề bỏ phần "tại {điểm đến}" và các câu khác ghi "điểm đến này".

**FR-T032-3: Lối vào và tấm RD-18 theo loại (RD-63l, RD-18, 18b, 18c).**
- Ở lịch trên máy chủ, nút cộng nổi và nút "Thêm hoạt động vào ngày {n}" của ngày trống mở menu bốn mục "Địa điểm tham quan", "Tìm tour", "Khách sạn, nơi lưu trú", "Nhà hàng". Mỗi mục mở tấm RD-18 với chip Tham quan, Tour, Chỗ ở, Ăn uống.
- Đầu tấm "{Địa điểm | Quán ăn | Chỗ ở | Tour} tại {điểm đến}", dòng phụ "Thêm vào ngày {n}", nút đóng, ô tìm "Nhập tên địa điểm".
- Chưa gõ: bốn chip, tiêu đề "Nơi gợi ý", "Quán ăn gợi ý", "Chỗ ở gợi ý", "Tour gợi ý". Chip Tour không gọi mạng, hiện trạng thái "Loại chưa có dữ liệu".
- Mỗi dòng: icon theo loại, tên, điểm đánh giá kèm số lượt (thiếu thì ẩn). Nơi tham quan và quán ăn ghi "Mở cửa 07:00–17:30" theo ngày đang xem, hoặc "Chưa có giờ mở cửa". Chỗ ở ghi "{giá} một đêm", giá thiếu ghi "chưa xác định". Nơi tham quan, quán ăn thiếu thời lượng thêm dòng "Chưa có thời lượng".
- Nơi đã có trong lịch ghi "Đã có trong ngày {n}", vẫn chọn được.
- Chạm nơi tham quan hoặc quán ăn mở FR-T032-5. Chạm chỗ ở: báo "Chưa đổi được chỗ ở. Tính năng sẽ có ở bản sau.", không gọi mạng, không đổi lịch (§11 Q2).
- Chân tấm có nút "Ghim vị trí" và "Nhập thủ công"; chạm thì báo "Chưa ghim vị trí được. Tính năng sẽ có ở bản sau." hoặc "Chưa nhập thủ công được. Tính năng sẽ có ở bản sau.", không mở màn khác (§11 Q4).

**FR-T032-4: Gõ để tìm, "Tìm gần đây" (RD-18e).** Có chữ thì ẩn chip. Từ 2 ký tự (sau khi cắt khoảng trắng hai đầu), chờ ngừng gõ 300 ms rồi tìm mọi loại (không gửi `type`); phản hồi của chữ cũ bị bỏ. Có đúng 1 ký tự thì không gọi mạng, ghi "Nhập ít nhất 2 ký tự để tìm." Ô nhận tối đa 100 ký tự. "Tìm gần đây" tối đa bốn chip và nút "Xoá hết", giữ trong bộ nhớ của app; chỉ nhớ chữ đã dẫn tới một nơi được thêm xong; trùng thì đưa lên đầu.

**FR-T032-5: Tấm "Thêm vào chuyến đi" (RD-63m, RD-18f), `lib/core/shared/schedule/schedule_sheet.dart`.** Tấm không biết repository; nhận tên nơi, thời lượng (có thể thiếu), giờ mở cửa có hay thiếu, danh sách ngày kèm giờ kết thúc muộn nhất của mỗi ngày, ngày chọn sẵn, và một hàm lưu.
- Không có hàng "Thêm thành" và lựa chọn "Chưa xác định ngày giờ" (§11 Q1).
- "Chọn ngày": một chip cho mỗi ngày của lịch.
- "Giờ bắt đầu": bước 15 phút. Mặc định là giờ kết thúc muộn nhất của ngày làm tròn lên 15 phút; ngày trống là 09:00. Nếu giờ kết thúc vượt 23:59 thì lùi giờ mặc định tới mốc 15 phút muộn nhất còn vừa.
- "Ở lại bao lâu?": 30 phút tới 4 giờ, nấc 15 phút. Nơi có thời lượng thì điền sẵn đúng số phút của nơi, kể cả khi không chia hết cho 15; bấm bước thì về mốc 15 phút kế.
- Nút tăng giờ hoặc tăng thời lượng khoá khi giờ kết thúc sẽ vượt 23:59.
- Nơi thiếu thời lượng: "Chưa có thời lượng tham quan, bạn chọn giúp nhé."; "Thêm vào chuyến đi" khoá tới khi chọn thời lượng. Không điền sẵn số nào.
- Thiếu giờ mở cửa: "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi".
- Xác nhận: dựng bản nháp từ lịch đang giữ (FR-T032-1) rồi lưu. Xong: đóng hai tấm, RD-63 chuyển tới ngày vừa thêm, snackbar "Đã thêm vào {ngày}" không kèm "Hoàn tác" (§11 Q6), lưu chữ tìm vào "Tìm gần đây".
- Lỗi: §7. Tấm giữ nguyên lựa chọn.

**FR-T032-6: "Chưa xếp giờ" (RD-63, RD-18).** Đọc `Itinerary.unscheduledSuggestions`. Mục hiện dưới danh sách nơi của RD-63 và trong tấm RD-18 khi chưa gõ, chip Tham quan hoặc Ăn uống. Mỗi dòng: icon đồng hồ cát, tên, "Chọn ngày và giờ để đưa vào lịch"; ở RD-63 thêm nút "Đưa vào lịch". Chạm mở FR-T032-5, ngày chọn sẵn là `date` của gợi ý khi có, không thì ngày đang xem. Lưu bằng cùng `PUT`; máy chủ tự bỏ nơi đó khỏi danh sách gợi ý. Không có gợi ý thì ẩn mục.

## 4. Giao diện & Trạng thái

Màn: tấm RD-18 theo `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (export `rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png`); RD-63 với nút cộng RD-63l, tấm RD-63m và mục "Chưa xếp giờ" theo `rd-63-lich-tung-ngay-tuy-chinh.md` (export `rd-63-lich-tung-ngay-tuy-chinh@states.png`). Component theo MASTER: `BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `Button`, `IconButton`, `Snackbar`, `Mascot`, `StateView`. Chip "Tìm gần đây" có "Xoá hết" chưa có trong MASTER: dùng `ChipGroup` và nút chữ, không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang tìm | Khung xương trong vùng danh sách (MASTER §6) | Không |
| Theo loại | Chưa gõ, có dữ liệu | Chip đang chọn, tiêu đề theo loại, danh sách | Chọn nơi |
| Gõ để tìm | Từ 2 ký tự, có kết quả | Danh sách chung, không chip | Chọn nơi |
| Mới 1 ký tự | Đúng 1 ký tự | "Nhập ít nhất 2 ký tự để tìm." | Gõ tiếp |
| Loại chưa có dữ liệu (rỗng) | Chưa gõ, danh sách rỗng hoặc chip Tour | "Chưa có dữ liệu của {điểm đến}." (bỏ câu "Bạn có thể nhập thủ công.", §11 Q4) | Đổi chip |
| Không thấy kết quả (rỗng) | Có chữ, danh sách rỗng | Nhân vật, "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | Sửa chữ |
| Lỗi | `ServerFailure`, `ApiFailure`, `NetworkFailure` | `StateView.failure` trong vùng danh sách; ô tìm, chip vẫn dùng được | "Thử lại" |
| Mất mạng | `OfflineFailure` | `StateView.failure` mất mạng trong vùng danh sách | "Thử lại" |
| Nơi chưa có thời lượng (RD-18f) | Nơi thiếu thời lượng | Câu ở FR-T032-5, nút khoá | Chọn thời lượng |
| Đang thêm | Đang `PUT` | Nút "Thêm vào chuyến đi" bận; các nút khác và thao tác đóng tấm tắt | Không |
| Thêm lỗi, mất mạng khi thêm | `Failure` khi lưu | Banner trong RD-63m, giữ lựa chọn | "Thử lại" |
| Sửa ở máy khác | `409 ITINERARY_VERSION_CONFLICT` | Banner câu của máy chủ trong RD-63m, giữ lựa chọn | "Tải lại", rồi người dùng tự bấm thêm lại |

## 5. Giao diện tích hợp & Dữ liệu

Hai route nối mới. `GET …/itinerary` (đọc lại) và `GET /trip/destinations` (tên điểm đến) dùng nguyên provider có sẵn.

### 5.1 `GET /api/app/v1/place/destinations/{destinationId}/places` (`place-api.md` v0.1 §2.1)

| Vị trí | Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|---|
| path | `destinationId` | UUIDv7 | ✔ | `days[].destinationId` của ngày đang xem |
| query | `type` | `attraction` · `dining` · `lodging` | — | Theo chip; có `q` thì không gửi |
| query | `q` | string 2–100 | — | Chữ đã cắt khoảng trắng |
| query | `limit` | integer 1–50 | — | 50 |
| query | `offset` | integer ≥ 0 | — | 0 |

Response `200`: `{ success, data: Place[], pagination { limit, offset, total } }`.

| Field (`Place`) | Kiểu | Null | App dùng |
|---|---|---|---|
| `id`, `destinationId`, `name` | UUIDv7, UUIDv7, string | — | Khoá, tên |
| `type` | `attraction` · `dining` · `lodging` | — | Icon, dòng thông tin; giá trị lạ hiện như nơi tham quan |
| `rating`, `ratingCount` | number, integer | ✔ | Điểm, số lượt |
| `openingHours` | `{ status, weekly[], closedDates[] }` | — | Giờ của ngày đang xem |
| `visitDuration` | `{ minutes, status }` | `minutes` ✔ | Thời lượng; `unknown` hoặc `null` là thiếu |
| `price` | `{ amountVnd, status }` | `amountVnd` ✔ | Chỗ ở: giá một đêm (contract: `lodging` luôn là `per_room_night`) |

Không đọc `coordinates`, `interestTags`, `dishes`, `providerUrl`, `source`, `updatedAt`.

### 5.2 `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` (`itinerary-api.md` v0.11 §2.8)

Không có `Idempotency-Key`: `version` chống ghi trùng.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` đang giữ |
| `days[]` | array | ✔ | Đúng tập ngày của lịch, kể cả ngày trống |
| `days[].date` | `YYYY-MM-DD` | ✔ | |
| `days[].activities[]` | array | ✔ | Có thể rỗng |
| `…id` | UUIDv7 \| null | ✔ | Hoạt động cũ: id cũ. Mới: `null` |
| `…placeId` | UUIDv7 | ✔ | |
| `…startTime`, `…endTime` | `HH:mm` | ✔ | `startTime` < `endTime`, muộn nhất 23:59 |
| `…isPinned`, `…isManuallyEdited` | boolean | — | Không gửi |

Response `200`: `Itinerary` (§3.9) với `version` tăng 1, cùng shape `GET …/itinerary`.

Đọc thêm từ `Itinerary`: `unscheduledSuggestions[] { place: Place, reason, date | null }` (§3.5). `reason` không hiển thị nên không đọc. Dòng gợi ý thiếu `place.id` hoặc `place.name` thì bỏ dòng, không làm hỏng cả lịch.

### 5.3 Hành vi đã kiểm trong mã backend `47385e4`

| Điểm | Hành vi thật | Nguồn |
|---|---|---|
| `type` | Chỉ ba giá trị, phân biệt hoa thường; khác thì `422 PLACE_QUERY_INVALID` | `Place.PlaceType.parse`, `PlaceService.search` |
| Tìm | Khớp một phần tên, bỏ dấu và hoa thường ở **cả hai phía**: gõ "biển" cũng ra tên có "biên" | `PlaceService.normalize` |
| Thứ tự | Điểm giảm dần, số lượt giảm dần, thiếu điểm ở cuối | `PlaceService.ORDER` |
| Hoạt động vắng trong thân | **Bị xoá** | `ActivityEdits.evaluate` |
| Ngày trống | Hợp lệ, nhưng thiếu hoặc thừa ngày thì `ITINERARY_DAYS_MISMATCH` | như trên |
| Trùng giờ, ngoài giờ mở cửa | Vẫn lưu, trả cảnh báo | `ActivityWarnings` |
| Giờ kết thúc bằng hoặc trước giờ bắt đầu, qua nửa đêm | `ITINERARY_ACTIVITY_TIME_INVALID`. `24:00` sai định dạng | `ActivityEdits` |
| Địa điểm được nhận | Mọi loại, kể cả `lodging`, thuộc một điểm đến của chuyến hoặc trong gợi ý, chưa bị ẩn | `ItineraryEditService.save` |
| Hoạt động cũ có nơi đã bị ẩn | Vẫn lưu được khi `placeId` không đổi | `ActivityEdits` (`placeChanged`) |
| `id` mới | App gửi `null`, máy chủ sinh. `id` lạ thì `ITINERARY_ACTIVITY_NOT_FOUND` | như trên |
| Gợi ý | Nơi vừa đưa vào lịch tự rời `unscheduledSuggestions`; không có route thêm vào danh sách này | `ItineraryEditService.withoutPlaces` |
| Chặng | Tính lại trong cùng request; tính lỗi thì vẫn lưu | `ItineraryLegRecalculator` |

Dữ liệu `data/places/*.json` của backend: mọi quán ăn, mọi chỗ ở và khoảng 40% nơi tham quan thiếu thời lượng, nên RD-18f là đường đi thường gặp. Mỗi loại ở một điểm đến nhiều nhất 33 nơi.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. "Tìm gần đây" ở trong bộ nhớ của app.

## 6. Quy tắc nghiệp vụ & Biên

1. **Không mất hoạt động.** Thân `PUT` dựng từ lịch mới nhất app đang giữ, đủ mọi ngày, mọi hoạt động. Không dựng từ `PlanDay`/`Stop` của màn.
2. **Chỉ thêm khi người dùng xác nhận.** Không dời giờ nơi khác (R-05.1). Trùng giờ vẫn lưu, RD-63 hiện cảnh báo như hiện có (R-05.2).
3. **Nơi thiếu thời lượng** không vào ngày khi chưa chọn thời lượng (R-05.4). App không đoán thời lượng.
4. **Thiếu không hiện 0** (BR-01): "Chưa có giờ mở cửa", "Chưa có thời lượng", "chưa xác định"; điểm thiếu thì ẩn.
5. **Xung đột (AC-LT-25.7).** `409` thì không gửi đè. "Tải lại" gọi `reload()`, giữ lựa chọn trong tấm; người dùng bấm thêm lại thì dựng bản nháp mới trên bản vừa đọc.
6. **Hết thời gian chờ khi lưu.** Máy chủ có thể đã lưu. "Thử lại" gửi lại đúng thân cũ. Nếu nhận `409` ở lần thử lại này thì app đọc lại lịch: có hoạt động mới (id chưa từng thấy) trùng ngày, nơi, giờ bắt đầu, giờ kết thúc vừa gửi thì coi là đã thêm xong; không có thì xử lý như luật 5. Không bao giờ thêm hai lần.
7. **Nhiều điểm đến.** Danh sách theo điểm đến của ngày đang xem. Người dùng vẫn chọn được mọi ngày ở RD-63m, vì máy chủ nhận nơi của bất kỳ điểm đến nào trong chuyến.
8. **Quyền riêng tư.** Không log chữ tìm, tên nơi, thân `PUT` (NFR-02).
9. **Điều hướng.** Đóng RD-63m về RD-18, giữ chữ tìm. Đóng RD-18 về RD-63, không đổi gì.
10. **Không thêm dữ liệu giả vào `lib/`, `assets/`.** Kho giả chỉ ở `test/`. Không sửa `FakeItineraryRepository`, `AppItinerarySource`.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. | Trạng thái Lỗi trong vùng danh sách |
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. | Như trên |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng tấm, snackbar, đọc lại lịch |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Như trên |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | Banner và "Tải lại" (§6 luật 5, 6) |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Banner, câu của `fieldErrors[0]` khi có |
| ↳ `ITINERARY_PLACE_NOT_ALLOWED` | fieldError | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | Banner, không có "Thử lại" |
| ↳ `ITINERARY_ACTIVITY_TIME_INVALID` | fieldError | Giờ bắt đầu phải trước giờ kết thúc. | Start time must be before end time. | Banner; giao diện đã chặn trước |
| ↳ `ITINERARY_TIME_FORMAT_INVALID`, `ITINERARY_ACTIVITY_DUPLICATED` | fieldError | Giờ không đúng định dạng. · Hoạt động bị lặp. | Invalid time format. · Duplicate activity. | Banner; là lỗi lập trình của app |
| ↳ `ITINERARY_DAYS_MISMATCH`, `ITINERARY_ACTIVITY_NOT_FOUND` | fieldError | Danh sách ngày không khớp lịch trình. · Không tìm thấy hoạt động. | Days do not match the itinerary. · Activity not found. | Banner và "Tải lại" |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Banner; là lỗi lập trình của app |
| 401 (mã phiên) | 401 | Câu của máy chủ | như cột trái | Luồng hết phiên của `AccountScope` |
| Mất mạng, hết thời gian chờ, 5xx | — | `stateOfflineMessage` · `stateErrorMessage` | — | Tìm: `StateView` và "Thử lại". Lưu: banner và "Thử lại" (§6 luật 6) |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- NFR-10: đủ 4 trạng thái cho vùng danh sách. NFR-13: lưu cả lịch kèm `version`. NFR-02: §6 luật 8.
- Trợ năng: vùng chạm ≥48dp; cỡ chữ 130% không vỡ dòng nơi; nhãn "Thêm vào ngày {n}", "Xoá chữ đang tìm", "Đóng".
- Coverage ≥85% cho file mới ở `domain/`, `data/`, `state/` (luồng tạo chuyến, rule 02), ≥70% toàn hệ.

## 9. Acceptance Criteria (EARS)

### 9.1 AC của bản 22/12, giữ nguyên văn

- AC-1: WHEN người dùng chạm nút cộng ở lịch đã lưu rồi chọn "Địa điểm tham quan", "Nhà hàng" hoặc "Khách sạn, nơi lưu trú" THE SYSTEM SHALL mở tấm RD-18 với chip Tham quan, Ăn uống hoặc Chỗ ở đang chọn và tiêu đề "{Địa điểm | Quán ăn | Chỗ ở} tại {điểm đến}".
- AC-2: WHILE ô tìm trống THE SYSTEM SHALL hiện danh sách theo loại đang chọn; WHEN người dùng gõ THE SYSTEM SHALL ẩn chip và tìm trong mọi loại (AC-LT-30.1).
- AC-3: WHEN người dùng gõ "bien" THE SYSTEM SHALL hiện "Biển Mỹ Khê" và "Biển An Bàng" (AC-LT-30.2).
- AC-4: IF tìm không ra kết quả THEN THE SYSTEM SHALL hiện "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." (AC-LT-30.3).
- AC-5: IF nơi thiếu thời lượng THEN THE SYSTEM SHALL ghi "Chưa có thời lượng" ở dòng, và ở tấm "Thêm vào chuyến đi" ghi "Chưa có thời lượng tham quan, bạn chọn giúp nhé." và khoá nút "Thêm vào chuyến đi" tới khi chọn "Ở lại bao lâu?" hoặc "Chưa xác định ngày giờ".
- AC-6: WHEN người dùng xác nhận thêm vào một ngày THE SYSTEM SHALL thêm hoạt động vào ngày đó và báo "Đã thêm vào {ngày}"; WHEN người dùng chọn "Chưa xác định ngày giờ" THE SYSTEM SHALL đưa nơi vào mục "Chưa xếp giờ" (AC-LT-30.6, AC-LT-27.1).
- AC-7: WHEN người dùng chọn một chỗ ở khác THE SYSTEM SHALL đổi chỗ ở, đóng tấm và báo "Đã đổi chỗ ở sang {tên}" kèm "Hoàn tác"; WHEN chạm "Hoàn tác" THE SYSTEM SHALL trả lại chỗ ở cũ.
- AC-8: THE SYSTEM SHALL chỉ đưa chữ tìm vào "Tìm gần đây" khi chữ đó dẫn tới một nơi được chọn, tối đa bốn mục (AC-LT-30.7).
- AC-9: IF tìm lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại" trong vùng danh sách, ô tìm vẫn dùng được.
- AC-10: WHEN người dùng xếp một nơi từ "Chưa xếp giờ" vào một ngày và chọn giờ THE SYSTEM SHALL đưa nơi vào ngày đó và bỏ khỏi mục; WHEN mục trống THE SYSTEM SHALL ẩn mục (AC-LT-27.2, 27.3).

**Trạng thái của AC cũ khi nối backend thật.** Các AC ghi "Type B" không đạt được đúng nguyên văn trên staging. Văn bản cũ giữ nguyên ở trên; cột cuối là phần thay, Sang duyệt 24/12 (§11).

| AC | Trạng thái | Phần không còn đúng | Thay bằng |
|---|---|---|---|
| AC-1, AC-2, AC-4, AC-8, AC-9, AC-10 | Giữ | — | — |
| AC-3 | Type B, Sang duyệt 24/12 (Q3) | Tên thật là "Bãi biển Mỹ Khê" (Đà Nẵng) và "Bãi biển An Bàng" (Hội An): hai điểm đến khác nhau, không cùng ra trong một lần tìm | AC-13 |
| AC-5 | Type B, Sang duyệt 24/12 · một phần (Q1) | Nhánh "hoặc 'Chưa xác định ngày giờ'" | AC-14 |
| AC-6 | Type B, Sang duyệt 24/12 · một phần (Q1) | Câu thứ hai (đưa nơi vào "Chưa xếp giờ") | AC-11 cho câu thứ nhất; câu thứ hai chờ backend |
| AC-7 | Type B, Sang duyệt 24/12 · toàn bộ (Q2) | Đổi chỗ ở, "Hoàn tác" | AC-15 |

### 9.2 AC thêm cho backend thật

- AC-11: WHEN người dùng xác nhận thêm một nơi THE SYSTEM SHALL gửi một `PUT …/itinerary/activities` có `version` đang giữ, đủ mọi ngày và mọi hoạt động cũ với `id`, `placeId`, giờ không đổi, cộng đúng một hoạt động `id = null`; WHEN máy chủ trả `200` THE SYSTEM SHALL hiện lịch trong phản hồi, ở ngày vừa thêm.
- AC-12: IF máy chủ trả `409 ITINERARY_VERSION_CONFLICT` THEN THE SYSTEM SHALL không gửi đè, hiện câu của máy chủ kèm "Tải lại" và giữ lựa chọn; WHEN người dùng tải lại rồi thêm lại THE SYSTEM SHALL gửi `version` mới và giữ các thay đổi của máy khác (AC-LT-25.7).
- AC-13: WHEN người dùng gõ "bien" ở một ngày có điểm đến Đà Nẵng THE SYSTEM SHALL gọi tìm với `q = bien`, không kèm `type`, theo `destinationId` của ngày đó và hiện "Bãi biển Mỹ Khê" trong kết quả máy chủ trả.
- AC-14: WHILE nơi thiếu thời lượng và người dùng chưa chọn "Ở lại bao lâu?" THE SYSTEM SHALL khoá nút "Thêm vào chuyến đi" và không gọi mạng.
- AC-15: WHEN người dùng chạm một chỗ ở trong tấm RD-18 THE SYSTEM SHALL báo chưa hỗ trợ, không gọi mạng và không đổi lịch.
- AC-16: THE SYSTEM SHALL không cho chọn giờ bắt đầu và thời lượng có giờ kết thúc sau 23:59.
- AC-17: WHILE ô tìm có ít hơn 2 ký tự THE SYSTEM SHALL không gửi `q` lên máy chủ.
- AC-18: IF lần lưu hết thời gian chờ và lần "Thử lại" nhận `409` mà lịch đọc lại đã có đúng hoạt động vừa gửi THEN THE SYSTEM SHALL báo "Đã thêm vào {ngày}" và không thêm lần hai.
- AC-19: WHEN người dùng chạm "Ghim vị trí" hoặc "Nhập thủ công" THE SYSTEM SHALL báo tính năng sẽ có ở bản sau, không gọi mạng và giữ nguyên tấm RD-18.

## 10. Test Cases

Test viết trước theo TDD: `test(TASK-032)` đỏ trước `feat(TASK-032)`. Kho giả và adapter HTTP giả chỉ ở `test/`.

### 10.1 TC của bản 22/12, giữ nguyên văn

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `fixtures_contract_test`: `places_trip_b0001.json` (bản thêm dòng) và `itinerary_trip_b0001.json` qua DTO + mapper; bản sao có field lạ và một dòng `kind` lạ | Không lỗi; dòng `kind` lạ bị bỏ; nơi thiếu `visitDuration` là thiếu, không phải 0; dòng tour có `tour.name`; lịch có một `unscheduledSuggestions` | — |
| TC-02 | `searchPlaces(kind: lodging)` · `searchPlaces()` không `includeTours` | Chỉ chỗ ở · không có dòng tour (hành vi TASK-029 giữ nguyên) | — |
| TC-03 | `searchPlaces(q: 'bien')` · `q: 'biển'` · `q: 'BIỂN'` · `q` 101 ký tự | Có "Biển Mỹ Khê", "Biển An Bàng" ở cả ba · `Err(ApiFailure PLACE_QUERY_INVALID)` | — |
| TC-04 | `addActivity` nơi có thời lượng vào ngày 1 · nơi thiếu thời lượng `startTime = null` · gọi lại cùng `idempotencyKey` · `itineraryVersion` cũ | Ngày 1 có hoạt động mới, `version` +1 · vào `unscheduledSuggestions` · không thêm lần hai · `409 ITINERARY_VERSION_CONFLICT` | — |
| TC-05 | `scheduleSuggestion` · `replaceActivityPlace` rồi `undo` · `MockScenario.offline` | Gợi ý rời mục, vào ngày · chỗ ở đổi rồi về cũ · `Err(OfflineFailure)` | — |
| TC-06 | `AppItinerarySource`: thêm hoạt động `dining` vào chuyến cục bộ · thay nơi `lodging` | `Trip` có `Stop` mới loại `eat` đúng giờ · `Stop` loại `bed` đổi tên | — |
| TC-07 | Widget RD-63 lịch đã lưu: nút cộng → "Nhà hàng" | Tấm "Quán ăn tại {điểm đến}", chip Ăn uống, "Quán ăn gợi ý" | — |
| TC-08 | Widget RD-18: 4 trạng thái vùng danh sách (đang tải; `MockScenario.empty` → "Chưa có dữ liệu của …"; `error` + "Thử lại"; `offline` + "Thử lại") | Đủ bốn; "Thử lại" gọi lại `searchPlaces`; ô tìm nhập được khi lỗi | — |
| TC-09 | Widget RD-18: gõ "bien" (chờ 300 ms) · gõ "zzz" | Chip ẩn, hai bãi biển · "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | — |
| TC-10 | Widget RD-18: dòng nơi đã có ở ngày 1, dòng thiếu giờ mở cửa, dòng thiếu thời lượng, chỗ ở đang dùng, chỗ ở thiếu giá | "Đã có trong ngày 1" · "Chưa có giờ mở cửa" · "Chưa có thời lượng" · "Đang chọn", chạm không làm gì · "chưa xác định" | — |
| TC-11 | Widget RD-63m (`schedule_sheet_test`): nơi thiếu thời lượng · chọn 1 giờ · chọn "Chưa xác định ngày giờ" · nơi thiếu giờ mở cửa | Câu RD-18f, nút khoá · nút mở, trả `durationMinutes = 60` · nút mở, trả `startTime = null` · dòng "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" | — |
| TC-12 | Widget: gõ "bien" → Biển Mỹ Khê → "Thêm vào chuyến đi" | Snackbar "Đã thêm vào {ngày}"; RD-63 có Biển Mỹ Khê; mở lại tấm thấy chip "bien" ở "Tìm gần đây" | — |
| TC-13 | Widget: gõ "bien" rồi đóng tấm không chọn | "Tìm gần đây" không có "bien" | — |
| TC-14 | Widget: thêm khi `offline` → "Thử lại" ở `normal` | Banner mất mạng, lựa chọn còn; lần hai cùng `Idempotency-Key`; "Đã thêm vào {ngày}" | — |
| TC-15 | Widget: chọn chỗ ở khác → "Hoàn tác" | Snackbar "Đã đổi chỗ ở sang {tên}"; dòng "Đêm" đổi tên; sau Hoàn tác về tên cũ | — |
| TC-16 | Widget: lịch có một gợi ý chưa xếp giờ: chip Tham quan · chip Chỗ ở · RD-63 "Đưa vào lịch" → chọn giờ · lịch không có gợi ý | Mục hiện · ẩn · nơi vào ngày, mục ẩn · ẩn | — |

**Trạng thái của TC cũ.** `MockScenario`, `FakeItineraryRepository` trong cột Case nay hiểu là kho giả ở `test/`; đó là đổi cách dựng test, không đổi giá trị kỳ vọng.

| TC | Trạng thái | Phần không còn đúng | Thay bằng |
|---|---|---|---|
| TC-07, TC-08, TC-09, TC-12, TC-13, TC-16 | Giữ | TC-09, TC-12 dùng tên nơi trong kho giả của test | — |
| TC-01 | Type B, Sang duyệt 24/12 (Q5) | Fixture `places_trip_b0001.json` và dòng tour theo contract nháp; backend trả `Place[]`, không có `kind`, không có tour | TC-17 |
| TC-02 | Type B, Sang duyệt 24/12 (Q5) | `includeTours` không còn | TC-18 |
| TC-03 | Type B, Sang duyệt 24/12 (Q5) | Khớp dấu và chặn 101 ký tự do máy chủ làm, app chỉ gửi `q` và đọc lỗi | TC-18, TC-28 |
| TC-04 | Type B, Sang duyệt 24/12 (Q1, Q5) | `startTime = null`, `idempotencyKey` không có ở `PUT`. Phần thêm vào ngày 1, `version` +1 và `409` giữ nguyên | TC-19, TC-20, TC-23 |
| TC-05 | Type B, Sang duyệt 24/12 (Q2, Q5) | `replaceActivityPlace`, `undo`. Phần gợi ý rời mục và `OfflineFailure` giữ nguyên | TC-20, TC-25 |
| TC-06 | Type B, Sang duyệt 24/12 (Q5) | Chuyến cục bộ không còn đi qua RD-18 | TC-27 |
| TC-10 | Type B, Sang duyệt 24/12 · một phần (Q2) | "Đang chọn": máy chủ không có chỗ ở đang dùng. Các dòng khác giữ | TC-26 |
| TC-11 | Type B, Sang duyệt 24/12 · một phần (Q1) | Nhánh "Chưa xác định ngày giờ". Phần khác giữ | TC-21 |
| TC-14 | Type B, Sang duyệt 24/12 · một phần (Q5) | "cùng `Idempotency-Key`" thành "cùng thân, cùng `version`" | TC-24 |
| TC-15 | Type B, Sang duyệt 24/12 · toàn bộ (Q2) | Đổi chỗ ở và "Hoàn tác" | TC-26 |
| `test/features/itinerary/presentation/day_plan_artboard_test.dart` "TC-08 (b): nút cộng ở nhánh server báo chưa hỗ trợ" (TASK-052, đang có trong mã) | Type B, Sang duyệt 24/12 (Q5) | Nút cộng nay mở menu. Kéo theo TASK-051 AC-08 thu hẹp: thao tác **thêm** ở RD-63 không còn "chưa hỗ trợ"; các thao tác sửa khác giữ nguyên | TC-07: mở menu bốn mục |

### 10.2 TC thêm cho backend thật

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-17 | unit, data | Đọc `Place` đúng shape `PlaceResponse`: đủ field; `visitDuration.minutes = null`; `openingHours.weekly = null`; `price.amountVnd = null`; `type` lạ; field lạ. Đọc lịch có một gợi ý hợp lệ và một gợi ý thiếu `place.name` | Thiếu là `null`, không phải 0; không lỗi; lịch còn đúng một gợi ý | AC-5, AC-10 |
| TC-18 | unit, data | `search(type: dining)` · `search(q: 'biển')` · máy chủ trả `422 PLACE_QUERY_INVALID` | Query `type=dining&limit=50&offset=0`, không có `q` · có `q`, không có `type` · `Err(ApiFailure)` đúng mã | AC-2, AC-13 |
| TC-19 | unit, domain | Lịch 3 ngày: ngày 1 hai hoạt động (một cố định), ngày 2 trống, ngày 3 một hoạt động. `from` rồi `add` vào ngày 2 lúc 09:00–10:30 | Đủ 3 ngày; ba hoạt động cũ y nguyên `id`, `placeId`, giờ; ngày 2 có một hoạt động `id = null`; JSON không có khoá `isPinned`, `isManuallyEdited` | AC-11 |
| TC-20 | unit, data | `saveActivities`: `200` · `409` · `422` có `fieldErrors` · mất mạng | Đúng `PUT`, đường dẫn, thân; `Ok` với `version` +1 · `ApiFailure ITINERARY_VERSION_CONFLICT` · `fieldErrors[0].code` đúng · `OfflineFailure` | AC-11, AC-12 |
| TC-21 | widget, `schedule_sheet` | Nơi thiếu thời lượng · nơi có 40 phút rồi bấm tăng · ngày có hoạt động kết thúc 22:50 với nơi 60 phút · ngày trống | Nút khoá, không có "Chưa xác định ngày giờ", chọn 1 giờ thì mở · 40 → 45 phút · giờ mặc định 22:45, nút tăng khoá · 09:00 | AC-14, AC-16 |
| TC-22 | widget | Thêm vào ngày 2 khi RD-63 đang ở ngày 1 | RD-63 sang ngày 2, có nơi mới, không hiện khung xương; chuyển ngày 1 thấy nơi cũ còn đủ | AC-11 |
| TC-23 | widget | `409` khi thêm → "Tải lại" (bản mới có thêm một nơi của máy khác, `version` 7) → thêm lại | Banner câu của máy chủ; ngày, giờ đã chọn còn; `PUT` lần hai có `version = 7` và có nơi của máy khác | AC-12 |
| TC-24 | widget | Hết thời gian chờ → "Thử lại" nhận `409`: (a) lịch đọc lại đã có hoạt động vừa gửi; (b) chưa có | (a) "Đã thêm vào {ngày}", tổng cộng hai `PUT`; (b) banner và "Tải lại" | AC-18 |
| TC-25 | widget | Gợi ý có `date` là ngày 2, bấm "Đưa vào lịch", xác nhận | Ngày 2 chọn sẵn; `PUT` có `placeId` của gợi ý; phản hồi không còn gợi ý thì mục ẩn | AC-10 |
| TC-26 | widget | Chạm một chỗ ở · chạm "Ghim vị trí", "Nhập thủ công" · chip Tour · gõ "b" | Câu chưa hỗ trợ, không có `PUT` · đúng câu ở §11 Q7, không có yêu cầu mạng, tấm còn mở · "Chưa có dữ liệu của …", không gọi tìm · "Nhập ít nhất 2 ký tự để tìm.", không gọi tìm | AC-15, AC-17, AC-19 |
| TC-27 | widget | Nút cộng ở chuyến cục bộ và ở phương án đang xem · đọc hai provider mới từ `devOverrides`, `remoteOverrides` | Mở tấm cũ, không gọi mạng · là bản nối backend | §1, §6 luật 10 |
| TC-28 | staging, `test/staging/itinerary_staging_test.dart` | Không token: tìm nơi trả `UnauthenticatedFailure`. Có `STAGING_ID_TOKEN`: tìm "bien" và "biển" ở Đà Nẵng. Có thêm `STAGING_EDIT_TRIP_ID` (chuyến riêng để ghi thử): thêm một nơi, đọc lại, rồi lưu bản nháp gốc với `version` mới để dọn | Cả hai lần tìm có "Bãi biển Mỹ Khê" · số hoạt động +1, hoạt động cũ còn đủ, dọn xong về như đầu. Thiếu biến thì bỏ qua | AC-11, AC-13 · SP-03 |

**Map TEST_PLAN:** TC-22, TC-28 thuộc SP-03 (mở lại, lịch còn nguyên). TC-12, TC-22, TC-28 thuộc SP-14 (RD-18, thêm vào `TEST_PLAN.md` cùng phiếu, §11 A1). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

### A. Đã chốt (Sang, 24/12/2026)

Câu chốt nguyên văn: "Theo đề xuất" cho Q1, Q2, Q4, Q6; "Duyệt đổi" cho Q3, Q5. Các đường đã cân nhắc giữ lại để tra. Q7 không hỏi riêng, là giả định.

- **Q1 (đã chốt: a). "Chưa xác định ngày giờ" ở RD-63m.** Staging không có route thêm vào `unscheduledSuggestions`; `PUT` bắt buộc có giờ.
  - (a) Ẩn hàng "Thêm thành" tới khi backend có. Giá: AC-LT-27.1 và nửa AC-LT-30.6 chưa đạt.
  - (b) Hiện chip, chạm thì báo chưa hỗ trợ. Giá: thêm một lối cụt ở bước bắt buộc phải chọn.
  - **Chốt (a)**, ghi handoff. Nguồn: `ActivityEdits`, `ItineraryEditService.withoutPlaces`. Liên quan: AC-5, AC-6, TC-04, TC-11.
- **Q2 (đã chốt: a). Chọn chỗ ở ở RD-18c.** Backend tính chi phí lưu trú theo `lodgingOptions` hạng 1, không có field chỗ ở đang chọn, không có route đổi.
  - (a) Vẫn cho xem danh sách; chạm thì báo chưa hỗ trợ. Giá: AC-LT-29.3 chưa đạt.
  - (b) Thêm chỗ ở như một hoạt động có giờ qua RD-63m (`PUT` nhận). Giá: khớp hướng CQ-C04 nhưng chi phí lưu trú không đổi, không qua đêm được, và khi có route thật phải dọn dữ liệu đã tạo.
  - (c) Ẩn chip và mục menu chỗ ở. Giá: trái AC-1.
  - **Chốt (a)**, ghi handoff. Nguồn: `ItineraryService.composeOne`, `itinerary-api.md` §3.7, `rd-63` Ghi chú. Liên quan: AC-7, TC-10, TC-15.
- **Q3 (đã chốt: a). Gõ có dấu.** PRD AC-LT-30.2: "gõ có dấu thì so đúng dấu". Staging bỏ dấu cả hai phía.
  - (a) Theo staging, sửa câu này trong PRD (`docs/rd-spec/PRD.md`). Giá: gõ "biển" có thể ra thêm nơi tên "biên".
  - (b) App tự lọc lại theo dấu. Giá: hai nơi cùng quyết kết quả tìm; người gõ sai dấu không thấy nơi cần tìm.
  - **Chốt (a)**. Đồng thời AC-13 thay AC-3 vì tên và điểm đến thật khác bản mẫu. Nguồn: `PlaceService.normalize`, `data/places/da_nang.json`, `hoi_an.json`. Liên quan: FR-T032-2, AC-3.
- **Q4 (đã chốt: a). Hai nút chân "Ghim vị trí", "Nhập thủ công".** Bản 22/12 để nút tắt chờ TASK-033, nhưng TASK-033 nay chưa làm được trên staging.
  - (a) Hiện nút, chạm thì báo chưa hỗ trợ, như ô "Thêm mô tả" Sang đã chọn ở TASK-052 Q2. (b) Tắt như bản cũ, không nói lý do. (c) Ẩn; danh sách rộng hơn nhưng lệch artboard.
  - **Chốt (a)**, và bỏ câu "Bạn có thể nhập thủ công." ở trạng thái rỗng. Liên quan: chân tấm RD-18.
- **Q5 (đã chốt: a). Các dòng Type B còn lại ở §10.1** (TC-01 → TC-06, TC-14, và ca "TC-08 (b)" của TASK-052). Các ca này kiểm bản giả hoặc hành vi đã bị thay.
  - (a) Thay bằng TC-17 → TC-28. (b) Giữ TC cũ: phải nuôi bản giả trong `lib/` song song với bản thật, trái quy ước không thêm giả.
  - **Chốt (a)**. Liên quan: viết test, và ca "TC-08 (b)" sẽ đỏ khi nút cộng mở menu.
- **Q6 (đã chốt: a). "Hoàn tác" sau khi thêm.** FR-LT-25 ghi "Mỗi sửa hoàn tác được"; AC-LT-30.6 chỉ đòi câu báo.
  - (a) Chưa có ở phiếu này, làm một lần cho mọi thao tác ở phiếu sửa. (b) Làm luôn bằng cách lưu lại bản cũ. Giá: phiếu vượt 8h, và nơi đưa từ "Chưa xếp giờ" khi hoàn tác không quay lại mục đó vì máy chủ đã bỏ gợi ý.
  - **Chốt (a)**. Nguồn: PRD FR-LT-25, đoạn đầu Nhóm C. Liên quan: snackbar sau khi thêm.
- **Q7 (giả định). Câu chữ design chưa có.** Dùng: "Nhập ít nhất 2 ký tự để tìm." · "Chưa đổi được chỗ ở. Tính năng sẽ có ở bản sau." · "Chưa nhập thủ công được. Tính năng sẽ có ở bản sau." · "Chưa ghim vị trí được. Tính năng sẽ có ở bản sau." · nơi đóng cửa cả ngày đang xem: "Đóng cửa ngày {n}". Sang đổi chữ thì sửa tệp ARB và kỳ vọng tương ứng.

### B. Giả định

- **A1:** đã thêm SP-14 vào `TEST_PLAN.md`. SP-13 để trống vì TASK-037 → TASK-039 đã nhận số này cho RD-13.
- **A2:** một lần tải 50 dòng, chưa phân trang. Dữ liệu hiện có nhiều nhất 33 nơi mỗi loại, 62 nơi mỗi điểm đến. Khi dữ liệu tăng quá 50 thì cần phiếu phân trang.
- **A3:** nhãn giờ mở cửa thiếu giữ như bản 22/12: "Chưa có giờ mở cửa" ở dòng; câu dài ở RD-63m.
- **A4:** "Tìm gần đây" chỉ sống tới khi tắt app. Design ghi "Lưu trên máy"; lưu bền phải chọn kho (rule 02).
- **A5:** ước 8h, sát trần. Nếu khi code thấy vượt thì cắt FR-T032-6 (mục "Chưa xếp giờ") thành phiếu riêng, có FR-LT-27 và TC-16, TC-25 của nó; phần còn lại vẫn tự đứng được.
- **A6:** ca ghi thử của TC-28 cần Sang cấp `STAGING_EDIT_TRIP_ID`, một chuyến riêng để thử, truyền qua `--dart-define`, không commit. Thiếu thì ca này bỏ qua và phải thử tay trên máy.
- **A7:** `PUT` không có route thao tác riêng. Khi backend làm B-13 thì viết lại phần gọi API ở tầng data, giữ domain (đánh đổi Sang đã nhận 24/12).

### C. Handoff backend (ghi vào `HANDOFF-backend-lich-trinh-rd.md` khi thi công, trạng thái chờ Sang duyệt)

1. Thêm một nơi vào "gợi ý chưa xếp giờ" (Q1).
2. Chỗ ở đang chọn của chuyến và route đổi chỗ ở, chi phí tính lại (Q2).
3. Nơi nhập tay hoặc ghim trong `PUT …/activities` (TASK-033 bị chặn).
4. Tour trong tìm nơi (TASK-034 bị chặn).
5. Ảnh (B-06), địa chỉ, khoảng cách của `Place`.
6. Bổ sung thời lượng cho quán ăn, chỗ ở và phần nơi tham quan còn thiếu.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa (`UnscheduledSuggestion`, `Itinerary.unscheduledSuggestions` mặc định rỗng, thời lượng của nơi)
- `lib/features/itinerary/domain/itinerary_save.dart` — tạo mới (`ItinerarySaveDraft`, `ItinerarySaveRepository`, `PlaceSearchRepository`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/itinerary_api.dart` — sửa (`putActivities`, `searchPlaces`)
- `lib/features/itinerary/data/remote_itinerary_repository.dart` — sửa (hiện thực thêm hai interface mới; các hàm "chưa hỗ trợ" giữ nguyên)
- `lib/features/itinerary/data/itinerary_repository_provider.dart` — sửa (hai provider mới)
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — tạo mới
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — tạo mới (menu RD-63l, tấm RD-18, mục "Chưa xếp giờ" dùng chung)
- `lib/core/shared/schedule/schedule_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa (hai override)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/itinerary/add_to_itinerary_data_test.dart` — tạo mới
- `test/features/itinerary/add_to_itinerary_sheet_test.dart` — tạo mới
- `test/core/shared/schedule_sheet_test.dart` — tạo mới
- `test/features/itinerary/presentation/day_plan_artboard_test.dart` — sửa (một ca Type B, §11 Q5)
- `test/staging/itinerary_staging_test.dart` — sửa
- `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` — sửa (§11 mục C)

Tổng 24 file, đúng trần 24. Journal của phiếu là sổ ghi, không tính. Chữ mới vào tệp ARB, không vào lớp chuỗi cũ mà TASK-026 đã sửa; nút "Tải lại" dùng `L10n.reload` của TASK-026.

**Ranh giới để ít đụng nhất**
- Màn lịch từng ngày chỉ đổi ba chỗ: hàm chạm của nút cộng, hàm chạm của nút ở ngày trống, một dòng chèn mục "Chưa xếp giờ". Hàm mở bản đồ ở ảnh bìa thuộc TASK-086, nút "Chọn lịch này" thuộc BUG-024.
- Tấm RD-18 và mục "Chưa xếp giờ" tự đọc `savedItineraryProvider(tripId)`, nên không thêm tham số cho màn bao ngoài và không sửa màn lịch trình mà TASK-026 đã sửa.
- `lib/core/di/data_overrides.dart`: chỉ thêm hai override, cạnh `_itineraryOverride`; không đụng `_tripEditOverride` (TASK-026), `_plannerOverride`.
- Giao diện `ItineraryRepository` không đổi, nên các kho giả sẵn có và test của RD-57 không phải sửa.
