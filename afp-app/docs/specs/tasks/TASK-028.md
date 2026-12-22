# TASK-028: RD-57 — Chi tiết hoạt động: xem, đổi giờ, đổi ngày, cố định, tuỳ chọn (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-028-chi-tiet-hoat-dong (1/2) — **TASK-028 khung RD-57, 57b, 57d, 57e, 57g, 57i + repository lịch trình giả** → TASK-029 khung RD-57c, 57f, 57h (dự phòng, ngân sách, ghi chú, thêm chi tiêu)
**Dependencies**: TASK-002, TASK-003 (blocks, đã xong) — `Result`, `Failure`, `FixtureLoader`, `MockScenario`, `AsyncStateView` · `itinerary.md` v0.1-draft (contract, nháp) — chạy bằng repository giả, chưa có `remote_` · các phiếu nhóm Chuyến đi (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/strings.dart`, `pubspec.yaml`; RD-58, RD-18 cùng feature `itinerary` có thể cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart` và dùng lại repository của phiếu này
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (029, 030, 031, 032, 034, 035, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (029, 030, 031, 032, 034, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/strings.dart` (029, 030, 031, 032, 033, 034, 040, 041, 042) · `test/fixtures_contract_test.dart` (029, 031, 032, 034, 037, 038, 039) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 031, 032, 034, 039) · `lib/features/itinerary/presentation/itinerary_screen.dart` (030, 031, 039, 040) · `lib/features/itinerary/data/fake_itinerary_repository.dart` (029, 032, 033) · `test/core/di/data_overrides_test.dart` (031) · `lib/features/itinerary/domain/itinerary_repository.dart` (029, 032) · `lib/features/itinerary/data/itinerary_mapper.dart` (029, 032) · `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (029, 032) · `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` (029, 032) · `lib/features/itinerary/data/dto/itinerary_dto.dart` (029, 032) · `test/app_itinerary_source_test.dart` (032) · `lib/features/itinerary/state/activity_detail_controller.dart` (029) · `lib/features/itinerary/presentation/activity_detail_screen.dart` (029) · `lib/features/itinerary/domain/itinerary.dart` (032) · `lib/app/app_itinerary_source.dart` (032). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`). Task-review lần 1 (22/12): BLOCKED vì 5 endpoint; Sang chốt ngoại lệ 5 endpoint cho bản giả (tách theo endpoint ở phiếu nối backend), các mục I, H, K đã sửa.

## 1. Mục đích & Phạm vi

Ở RD-63 (lịch đã lưu), chạm một hoạt động đang mở tấm sửa nhanh `_EditStopSheet`, dữ liệu sửa thẳng trong bộ nhớ. Phiếu này dựng màn RD-57 Chi tiết hoạt động và một repository lịch trình theo khuôn master plan §2, chạy bằng dữ liệu giả:

- Tầng dữ liệu `itinerary`: entity, repository abstract trả `Result<T>`, DTO đúng field `itinerary.md`, mapper, `FakeItineraryRepository` (đọc fixture, giữ trạng thái trong bộ nhớ, công tắc `MockScenario`, tự tính cảnh báo giờ và mã hoàn tác như máy chủ). TASK-029 dùng lại.
- Nối với lịch cục bộ: chuyến đang có ở RD-63 là `Trip` trong `AppState`. Một nguồn cục bộ (`LocalItinerarySource`, giống `LocalTripSource` của TASK-019) đổi `Trip/PlanDay/Stop` sang hình dạng contract và ghi ngược thay đổi về `Stop`, để RD-63 thấy ngay giờ mới, ngày mới, icon ghim.
- Màn RD-57 (khung RD-57, RD-57i): thanh trên, hàng chip Ngày · Giờ · Thời lượng · Phương tiện, thẻ địa điểm, dòng giờ mở cửa, hộp cảnh báo, công tắc "Cố định".
- RD-57b: cảnh báo trùng giờ, ngoài giờ mở cửa, nút "Đổi sang {giờ}".
- RD-57d: hộp "Chọn giờ hoạt động". Tấm "Ở lại bao lâu?".
- RD-57e: tấm "Chuyển sang ngày khác".
- RD-57g: menu ba chấm: Đưa lên trước, Đưa xuống sau, Xoá hoạt động.
- Hoàn tác trên snackbar cho đổi giờ, đổi ngày, đổi thứ tự, xoá.

**Ngoài phạm vi:**
- Khung RD-57c, 57f, 57h (dự phòng, ngân sách, ghi chú, chi tiêu) và hàng ba nút Chỉ đường · Ghi chú · Chi tiêu: TASK-029. Phiếu này không dựng hàng nút đó.
- "Chỉ đường", "Xem trên trang nhà cung cấp": cần mở ứng dụng ngoài hoặc trình duyệt; package mở liên kết chưa có trong rule 02 (§11 Q4). Không hiện.
- Khối check-in (RD-50, FL-25): ngoài nhóm 10 màn. Không hiện.
- "Đổi quán khác" (RD-63c, §2.9, §2.10): RD-63 đã có tấm đổi quán cục bộ. Không hiện ở RD-57.
- Chạm chip phương tiện (RD-58, RD-63k), chạm thẻ địa điểm (RD-06, RD-19): phiếu khác. Chip phương tiện chỉ hiển thị.
- "Chuyển vào dự phòng" trong menu: contract không có endpoint (§11 Q2). Không hiện.
- Xung đột phiên bản cho chọn bản giữ lại (AC-LT-25.7 đầy đủ): phiếu này chỉ báo và "Tải lại" (§11 A2).
- `remote_itinerary_repository.dart`, RD-63 đọc qua repository: phiếu nối backend lịch trình (TASK-021 → 024).
- Màn xem phương án (RD-62 → `DetailScreen`, `saved = false`) giữ `_EditStopSheet` như cũ.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-25 (`PRD.md:446`): AC-LT-25.1 (đổi giờ, "Bắt đầu lúc HH:MM" + Hoàn tác), 25.2 (trùng giờ, ngoài giờ mở cửa, gợi ý giờ, vẫn lưu), 25.3 (đổi thứ tự, giờ giữ nguyên), 25.4 (chuyển ngày, "Đã chuyển sang ngày N"), 25.5 (hỏi trước khi xoá, "Đã xoá" + Hoàn tác), 25.6 (Cố định), 25.7 (sửa ở hai nơi, phần báo). FR-LT-24 AC-LT-24.4 (thiếu giờ mở cửa, đánh giá ⇒ "chưa xác định"). FR-LT-28 AC-LT-28.3 (RD-57i). R-05.1 → R-05.3, R-07.6, BR-01 |
| FEATURE-LIST v1.6 | F-25 (Must): EU-57 57, 57b, 57d, 57e, 57g · F-24 (Must) · F-28 (Could) phần 57i |
| USERFLOW v1.1 | UF-05 sửa lịch trình |
| Design | `specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`: "Đi vào và đi ra", "Bố cục", "Tấm và menu", bảng Trạng thái, "Dữ liệu hiển thị", "Tiêu chí hiển thị", khung RD-57, 57b, 57d, 57e, 57g, 57i. Export `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong.png`, `rd-57-chi-tiet-hoat-dong@states.png`; prototype `spikes/design/man-57.js`. `MASTER.md` §5 (Sửa lịch, Xoá, Sửa từ hai máy), §6 (4 trạng thái), §7 (nhãn) |
| Contract | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §1.2, §2.1, §2.4, §2.5, §2.6, §2.19, §3.1, §3.3, §3.5, §4, §5. `Place` lấy hình dạng GĐ1 mà §2.1 dẫn tới; field nơi đã có ví dụ ở `docs/rd-spec/api-contracts/place.md` §2.1 |
| Kiến trúc | Master plan §2 (khuôn dữ liệu giả → backend), §3 (luật comment). TASK-019 (`LocalTripSource`, `AppTripSource` gộp chuyến cục bộ vào repository giả) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-028: repository lịch trình giả, khung xem và sửa giờ, ngày, thứ tự, cố định, xoá. TASK-029: dự phòng, ghi chú, ngân sách, chi tiêu gắn hoạt động |

## 3. Yêu cầu chức năng

- **FR-T028-1 — Repository lịch trình giả.** Theo master plan §2, trong `lib/features/itinerary/`:
  - `domain/itinerary.dart`: `Itinerary` (`tripId`, `version`, `days`), `ItineraryDay` (`date`, `dayIndex`, `destinationId`, `activities` theo `position`, `legs`), `ItineraryActivity` (`id`, `version`, `position`, `kind`, `date`, `startTime`, `endTime`, `durationMinutes`, `place`, `isPinned`, `warnings`, `backup`, `note`, `budgetVnd`), `ActivityPlace` (`id`, `origin`, `type`, `name`, `destinationId`, `rating`, `ratingCount`, `openingHours`, `price`, `providerUrl`), `ActivityWarning` (`type`, `relatedActivityId`, `suggestedStartTime`), `ItineraryLeg` (`id`, `fromActivityId`, `toActivityId`, `transportMode`), `ItineraryEdit` (`itinerary`, `changedActivityIds`, `undoToken`).
  - `domain/itinerary_repository.dart`: `ItineraryRepository` với `load(tripId)`, `updateActivity(tripId, activityId, ActivityPatch)`, `reorderDay(tripId, date, List<({String activityId, int version})>)`, `deleteActivity(tripId, activityId, version)`, `undo(tripId, undoToken)`; mọi hàm trả `Future<Result<…>>`, không throw. Cùng file: `ActivityPatch` (merge patch: `version` bắt buộc, `date`, `startTime`, `durationMinutes`, `isPinned`; TASK-029 thêm `note`, `budgetVnd`, `backupPlaceId`) và interface `LocalItinerarySource` (`Map<String, Object?>? read(String tripId)`, `void write(String tripId, Map<String, Object?> itinerary)`).
  - `data/dto/itinerary_dto.dart` (`freezed` + `json_serializable`): đọc đúng field §5; field lạ bỏ qua; enum lạ (`kind`, `type`, `transportMode`, `warnings[].type`) thành "chưa xác định" theo README §1.1, không lỗi.
  - `data/itinerary_mapper.dart`: DTO → entity; `null` và `status = unknown` giữ là thiếu, không thành 0.
  - `data/fake_itinerary_repository.dart`: trạng thái trong bộ nhớ theo `tripId`. Chuyến `01900000-0000-7000-8000-0000000b0001` đọc `assets/fixtures/itinerary/itinerary_trip_b0001.json`; chuyến khác đọc từ `LocalItinerarySource` và mỗi lần sửa thì `write` ngược lại. Mọi đường đọc đi qua cùng DTO → mapper. Cư xử như contract: `version` từng hoạt động tăng 1 mỗi lần sửa, `version` cũ trả `409 ITINERARY_ACTIVITY_VERSION_CONFLICT`; đổi giờ, ngày tính lại `warnings` của các hoạt động trong ngày liên quan (FR-T028-3); `reorderDay` đổi `position`, không đổi giờ; xoá giữ bản sao để hoàn tác; mỗi thao tác trả `undoToken`, `undo` khôi phục đúng trạng thái trước thao tác. Kịch bản `MockScenario`: `error` → `ServerFailure`, `offline` → `OfflineFailure` cho mọi hàm. Có hàm chỉ dùng trong test để giả "máy khác vừa sửa" một hoạt động (tăng `version`).
  - `data/itinerary_repository_provider.dart`: `itineraryRepositoryProvider` và `localItinerarySourceProvider` (`Provider<LocalItinerarySource?>`), cả hai mặc định throw `UnimplementedError`. `FakeItineraryRepository` nhận `LocalItinerarySource?` qua constructor; override trong `data_overrides.dart` đọc `ref.watch(localItinerarySourceProvider)`.
  - `lib/app/app_itinerary_source.dart`: `AppItinerarySource implements LocalItinerarySource` đọc `AppState.trips`. `read`: dựng JSON hình dạng `Itinerary` từ `Trip` (ngày = `trip.start + i`, `id` hoạt động = `stop.id.toString()` (quy ước chung với chặng của TASK-030; đổi thì sửa cả hai phiếu), `kind` từ `StopKind`, `place.name` = `Stop.name`, `openingHours.status = unknown`, `rating = null`, `price` từ `Stop.entryFee` hoặc `unknown`, `providerUrl = null`, `isPinned` = `Stop.pinned`), cộng phần `version` và field không có trong `Stop` (giữ ở bộ nhớ của adapter theo `id`). `write`: đặt lại `time`, `length`, `pinned`, thứ tự và ngày của từng `Stop`, bỏ `Stop` đã xoá, khôi phục khi hoàn tác.
  - `lib/core/di/data_overrides.dart`: `devOverridesWith` và `remoteOverridesWith` cùng gắn `FakeItineraryRepository`, kèm comment `// chưa có backend`; cả hai override `localItinerarySourceProvider` thành `null` (chỉ chuyến fixture). `core` không import `lib/app/` (rule 03).
  - `lib/app/app.dart`: `AppState` được tạo trong `_TravelConnectAppState`, dưới `ProviderScope` gốc. Bọc cây con bằng `ProviderScope` con override `localItinerarySourceProvider.overrideWithValue(AppItinerarySource.of(_appState))` (cùng cách `AppTripSource.of(state)` giữ một bản mỗi `AppState`), và `itineraryRepositoryProvider` dựng lại để đọc nguồn này. Test widget không qua `app.dart` thì tự override với `AppItinerarySource` dựng từ `AppState` giả.
- **FR-T028-2 — Mở RD-57 từ RD-63.** `DayPlanView` nhận thêm `tripId` (chỉ khi `saved = true`; `ItineraryScreen` truyền). Ở lịch đã lưu, chạm một hoạt động mở `ActivityDetailScreen(tripId, activityId)` thay cho `_EditStopSheet`; lịch phương án (`saved = false`) giữ tấm cũ. Màn đọc `load(tripId)` qua `activityDetailControllerProvider` rồi lấy hoạt động theo `id`. Quay về RD-63 thì `DayPlanView` vẽ lại. Màn hiện từ trên xuống theo design page: thanh trên (quay lại, tên nơi, nút ba chấm "Tuỳ chọn hoạt động"); hàng chip trượt ngang: Ngày ("25 thg 12", mũi tên xuống), Giờ bắt đầu ("08:00"), Thời lượng ("2 giờ"), Phương tiện tới nơi này (chặng có `toActivityId` là hoạt động này; `null` thì "Chọn phương tiện"; nơi đầu ngày không có chip; chỉ hiển thị); thẻ địa điểm: icon theo `kind`, tên, tên thành phố (contract chưa có địa chỉ, §11 Q1), điểm "★ {rating} ({ratingCount})" hoặc "Đánh giá: chưa xác định"; dòng giờ mở cửa "Giờ mở cửa · {thứ}" + khung giờ của ngày đó, hoặc câu thiếu giờ (RD-57i, §11 A1); hộp cảnh báo (FR-T028-3); công tắc "Cố định" (FR-T028-4).
- **FR-T028-3 — Cảnh báo và "Đổi sang {giờ}" (RD-57b).** Hiện `Activity.warnings` do repository trả: `time_overlap` → "Trùng giờ với {tên hoạt động `relatedActivityId`}"; `outside_opening_hours` → "Ngoài giờ mở cửa ({giờ mở} – {giờ đóng})"; `opening_hours_unknown` không vào hộp (đã có ở dòng giờ mở cửa). Có `suggestedStartTime` thì nút "Đổi sang {giờ}"; `null` thì chỉ có cảnh báo. Chạm nút: `updateActivity` với `startTime` mới, giữ `durationMinutes`; snackbar "Bắt đầu lúc {giờ}" + "Hoàn tác". Bản giả tính `suggestedStartTime` như `free57` của prototype: thử lệch ±15, ±30… phút quanh giờ hiện tại, chọn giờ gần nhất không trùng nơi khác cùng ngày, nằm trong giờ mở cửa (nếu biết), kết thúc trước 23:45; không có thì `null`.
- **FR-T028-4 — Đổi giờ, thời lượng, ngày, cố định.**
  - Chip Giờ → hộp "Chọn giờ hoạt động" (RD-57d): hai cột cuộn giờ và phút (bước 5 phút), "Huỷ", "Xong". "Xong" gửi `startTime` (giữ thời lượng); snackbar "Bắt đầu lúc {giờ}" + "Hoàn tác" (AC-LT-25.1).
  - Chip Thời lượng → tấm "Ở lại bao lâu?": chip 30 phút, 1 giờ, 1 giờ 30 phút, 2 giờ, 2 giờ 30 phút, 3 giờ, 4 giờ; chip đang chọn sáng. Chọn thì gửi `durationMinutes`, không snackbar.
  - Chip Ngày → tấm "Chuyển sang ngày khác" (RD-57e): mỗi ngày một dòng "Ngày {n}" + "{thứ}, {ngày} thg {tháng}", ngày đang ở có dấu tích. Chọn ngày khác gửi `date`; hoạt động vào ngày đó đúng chỗ theo giờ; snackbar "Đã chuyển sang ngày {n}" + "Hoàn tác" (AC-LT-25.4).
  - Công tắc "Cố định", phụ "AI sẽ không di chuyển hoặc xoá hoạt động này khi tạo lại lịch trình." gửi `isPinned`; về RD-63 thẻ có icon ghim (AC-LT-25.6).
  - Mỗi lần sửa: chip hoặc công tắc đổi ngay, nút "Hoàn tác" gọi `undo` với `undoToken` vừa nhận. Lỗi khi lưu (mất mạng, 5xx): trả giá trị cũ, snackbar lỗi kèm "Thử lại" gửi lại đúng patch (MASTER §5).
- **FR-T028-5 — Tuỳ chọn hoạt động (RD-57g).** Nút ba chấm mở menu nổi cạnh nút: "Đưa lên trước", "Đưa xuống sau", "Xoá hoạt động" (chữ đỏ). Nơi đầu ngày khoá "Đưa lên trước", nơi cuối khoá "Đưa xuống sau". Đưa lên, xuống gọi `reorderDay` với cả danh sách của ngày (kèm `version` từng hoạt động); giờ giữ nguyên; snackbar "Đã đổi thứ tự. Giờ từng nơi giữ nguyên" + "Hoàn tác" (AC-LT-25.3). "Xoá hoạt động" hỏi "Xoá hoạt động {tên}?" kèm "Các nơi khác giữ nguyên giờ.", nút "Huỷ" và "Xoá"; đồng ý thì `deleteActivity`, đóng màn về RD-63, RD-63 hiện snackbar "Đã xoá" + "Hoàn tác" (AC-LT-25.5). Snackbar sau khi đóng màn do `DayPlanView` hiện: màn trả kết quả gồm chữ và `undoToken`.
- **FR-T028-6 — Trạng thái và xung đột.** Đang tải, lỗi, mất mạng dùng `AsyncStateView` (MASTER §6), "Thử lại" gọi lại `load`. Không tìm thấy hoạt động (đã bị xoá ở nơi khác, `404 ITINERARY_ACTIVITY_NOT_FOUND`): snackbar "Hoạt động này không còn trong lịch." rồi đóng màn (§11 A3). `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` khi sửa: hộp thoại `messageVi` "Hoạt động này vừa được người khác sửa." và nút "Tải lại"; chạm thì gọi lại `load`, bỏ thao tác vừa làm, không ghi đè (MASTER §5).

## 4. Giao diện & Trạng thái

Màn: RD-57 Chi tiết hoạt động, khung RD-57, 57b, 57d, 57e, 57g, 57i (`specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`; export `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong.png` và `@states.png`; đối chiếu thêm prototype `spikes/design/man-57.js`). Lối vào: chạm thẻ hoạt động ở RD-63 lịch đã lưu (`lib/features/itinerary/presentation/day_plan_view.dart`). Component theo `MASTER.md` §4: `AppBar`, `ChipGroup`, `Banner`, `Switch`, `ListRow`, `BottomSheet`, `Dialog`, `Snackbar`, `TimeField`, `IconButton`. Hàng chip mở tấm, menu nổi cạnh nút ba chấm chưa có trong MASTER: dựng trong `presentation/` của feature, màu và khoảng cách lấy token (rule 08).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang `load` | Khung xương theo hình khối màn, sau 300 ms (MASTER §6) | Không |
| Lỗi | `ServerFailure`, body lạ | "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| Mất mạng | `OfflineFailure` | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| Rỗng | Không áp: màn mở một hoạt động; không còn hoạt động thì xử lý như dòng dưới | — | — |
| Không còn hoạt động | `id` không có trong lịch, `404 ITINERARY_ACTIVITY_NOT_FOUND` | Snackbar "Hoạt động này không còn trong lịch.", đóng màn | Không |
| Một nơi trong lịch (RD-57) | Bình thường | Đủ khối ở FR-T028-2 | Sửa từng mục |
| Trùng giờ (RD-57b) | `time_overlap` | "Trùng giờ với {tên}", nút "Đổi sang {giờ}" | Đổi giờ hoặc giữ |
| Ngoài giờ mở cửa | `outside_opening_hours` | "Ngoài giờ mở cửa ({mở} – {đóng})", nút "Đổi sang {giờ}" | Như trên |
| Không tìm được giờ trống | `suggestedStartTime = null` | Chỉ cảnh báo, không nút | Tự chọn giờ |
| Nơi còn thiếu thông tin (RD-57i) | `openingHours.status = unknown`, `rating = null` | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi", "Đánh giá: chưa xác định" | Không |
| Chọn giờ (RD-57d) | Chạm chip giờ | Hộp "Chọn giờ hoạt động" | "Huỷ" · "Xong" |
| Chuyển ngày (RD-57e) | Chạm chip ngày | Tấm "Chuyển sang ngày khác" | Chọn ngày |
| Tuỳ chọn (RD-57g) | Chạm ba chấm | Menu nổi 3 mục | Như FR-T028-5 |
| Đổi giờ, đổi ngày, đổi thứ tự | Lưu xong | Snackbar "Bắt đầu lúc {giờ}" · "Đã chuyển sang ngày {n}" · "Đã đổi thứ tự. Giờ từng nơi giữ nguyên" | "Hoàn tác" |
| Lưu lỗi | Mất mạng, 5xx khi sửa | Giá trị trả về như cũ; snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." hoặc "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| Sửa ở máy khác | `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` | Hộp thoại "Hoạt động này vừa được người khác sửa." | "Tải lại" |

Cỡ chữ 130% không vỡ bố cục: hàng chip trượt ngang, thẻ địa điểm xuống dòng. Vùng chạm ≥48dp. Chip có nhãn cho trình đọc màn hình ("Ngày: 25 thg 12", như `aria-label` của prototype).

## 5. Giao diện tích hợp & Dữ liệu

Chưa có `remote_`. Bản giả **mô phỏng** các endpoint dưới đây, trích `itinerary.md` v0.1-draft; DTO đọc đúng các field này để sau này `remote_` dùng lại.

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (§2.1) → `Itinerary`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `tripId`, `version` | UUIDv7, integer | không | Khoá, giữ |
| `days[].date`, `dayIndex`, `destinationId` | `YYYY-MM-DD`, integer, UUIDv7 | không | Tấm chuyển ngày, chip ngày |
| `days[].activities[]` | `Activity` | không | Theo `position` |
| `days[].legs[]`: `id`, `fromActivityId`, `toActivityId`, `transportMode` | | `transportMode` có | Chip phương tiện |
| `Activity.id`, `version`, `position`, `kind` | | không | |
| `Activity.date`, `startTime`, `endTime` | `YYYY-MM-DD`, `HH:mm` | không | Chip ngày, giờ |
| `Activity.durationMinutes` | integer | có | Chip thời lượng; `null` ⇒ "chưa xác định" |
| `Activity.isPinned` | boolean | không | Công tắc |
| `Activity.warnings[]`: `type`, `relatedActivityId`, `suggestedStartTime` | | `relatedActivityId`, `suggestedStartTime` có | Hộp cảnh báo |
| `Activity.place.id`, `origin`, `type`, `name`, `destinationId` | | không | Thẻ địa điểm |
| `place.rating`, `ratingCount` | number, integer | có | "Đánh giá: chưa xác định" khi `null` |
| `place.openingHours`: `status`, `weekly[]` (`dayOfWeek` 1–7, `isClosed`, `periods[] {open, close}`), `closedDates[]` | | `weekly` có | Dòng giờ mở cửa |
| `place.price`: `amountVnd`, `status` | | `amountVnd` có | Giữ cho TASK-029 |
| `place.providerUrl` | string | có | Giữ; chưa hiện (§1) |
| `Activity.backup`, `note`, `budgetVnd` | | có | Giữ cho TASK-029 |

Không đọc: `timezone`, `mismatch`, `unscheduledSuggestions`, `lodgingOptions`, `costEstimate`, `selectedAt`, `updatedAt`, `isManuallyEdited`, `tourId`, `eventId`, `diningOptions`, các field chặng ngoài bốn field trên.

**`PATCH …/itinerary/activities/{activityId}`** (§2.4), `Content-Type: application/merge-patch+json`, không `Idempotency-Key`. Body: `version` (✔), `date`, `startTime`, `durationMinutes`, `isPinned` (vắng = giữ). Response `ItineraryResult`.

**`PUT …/itinerary/days/{date}/order`** (§2.6). Body `items: [{activityId, version}]`, đủ hoạt động của ngày, thứ tự mới. Response `ItineraryResult`; `startTime`, `durationMinutes` không đổi.

**`DELETE …/itinerary/activities/{activityId}?version=`** (§2.5). Response `ItineraryResult`.

**`POST …/itinerary/undo`** (§2.19), `Idempotency-Key`. Body `undoToken`. Response `ItineraryResult`.

**`ItineraryResult`** (§3.1): `itinerary`, `changedActivityIds`, `undo: {token, expiresAt} | null`.

Fixture `assets/fixtures/itinerary/itinerary_trip_b0001.json`: chép ví dụ §2.1 (bỏ chú thích `jsonc`), giữ đúng `tripId`, `version = 7`, 3 ngày, ngày 2 trống (mock §5). Thêm field `place` theo ví dụ `place.md` §2.1. Ngày 1 có đủ ca cho test: một nơi có giờ mở cửa và điểm đánh giá; một nơi trùng giờ nơi trước (`time_overlap` có `suggestedStartTime`); một quán `openingHours.status = unknown`, `rating` có (khớp hoạt động `…0a1004` mà `expense.md` §2.2 gắn khoản chi, cho TASK-029); một chặng có `transportMode`. Không thêm field ngoài contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không CSDL, không migration, không thêm package. Trạng thái bản giả và phần thêm của adapter sống trong bộ nhớ, tắt app là mất; chuyến cục bộ vẫn ở `AppState` như hiện nay.

## 6. Quy tắc nghiệp vụ & Biên

- **Cảnh báo không chặn** (R-05.2, contract §1.2): giờ trùng hoặc ngoài giờ mở cửa vẫn lưu. Chỉ đổi giờ khi người dùng bấm "Đổi sang {giờ}" (design "Ghi chú").
- **Chỉ đổi đúng chỗ được sửa** (R-05.1): đổi giờ, ngày một hoạt động không dời giờ hoạt động khác. Đổi thứ tự không đổi giờ (AC-LT-25.3, CQ-C01). MASTER §5 dòng "Đổi thứ tự trong ngày: Đổi giờ" khác contract đã chốt 17/12; theo contract (§11 A4).
- **Giờ hợp lệ**: giờ bắt đầu + thời lượng không quá 23:59 trong ngày; hộp chọn giờ không cho chọn giờ làm hoạt động vượt nửa đêm (prototype giới hạn 23:45).
- **Thứ mở cửa**: `dayOfWeek` theo ISO (1 = thứ Hai); dòng giờ mở cửa lấy thứ của `Activity.date`; `isClosed` thì ghi "Đóng cửa" (§11 A1); nhiều ca thì nối "07:00–11:30, 13:30–17:00".
- **Thiếu dữ liệu** (BR-01, rule 04): `rating = null` ⇒ "Đánh giá: chưa xác định"; `openingHours.status = unknown` ⇒ câu thiếu giờ, không đoán khung giờ; `durationMinutes = null` ⇒ chip "chưa xác định". Không hiện 0.
- **Hoàn tác**: snackbar 5 giây (contract §2.19, PRD FR-LT-25); bản giả giữ mã 30 giây. Hoàn tác khi hoạt động đã bị sửa tiếp: `409 ITINERARY_UNDO_CONFLICT` ⇒ snackbar `messageVi`, lịch giữ nguyên.
- **Nơi đầu ngày**: không có chip phương tiện; menu khoá "Đưa lên trước". Nơi cuối ngày khoá "Đưa xuống sau".
- **Chuyến cục bộ**: ID hoạt động ổn định trong phiên; `version` bắt đầu 1. Ghi ngược `Stop` theo đúng thứ tự `position` mới.
- **Quyền**: phiếu này không đổi theo vai trò (Người xem chỉ xem, `403 TRIP_NOT_EDITOR`): chuyến cục bộ chỉ có Chủ chuyến. Ghi §11 Q3.
- **Không log** `note`, tên nơi tuỳ chọn (contract §2.4 PII).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract §4) | messageEn | Hành vi |
|---|---|---|---|---|
| `ITINERARY_ACTIVITY_VERSION_CONFLICT` | 409 | Hoạt động này vừa được người khác sửa. | This activity was just changed by someone else. | Hộp thoại + "Tải lại" (FR-T028-6) |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | theo GĐ1 `itinerary-api.md` §4.1 (§11 A3) | — | Snackbar "Hoạt động này không còn trong lịch.", đóng màn |
| `ITINERARY_NOT_FOUND`, `TRIP_NOT_FOUND` | 404 | theo `trip.md` §4 | — | Trạng thái lỗi + "Thử lại" |
| `ITINERARY_VALIDATION_FAILED` (`ITINERARY_ACTIVITY_TIME_INVALID`, `ITINERARY_DAYS_MISMATCH`, `ITINERARY_DURATION_OUT_OF_RANGE`, `ITINERARY_ORDER_MISMATCH`) | 422 | Thời lượng từ 5 phút đến 24 giờ. · Danh sách thứ tự không khớp các hoạt động trong ngày. | Duration must be 5 minutes to 24 hours. · The order list does not match the day's activities. | Snackbar `messageVi`, giá trị trả về như cũ; `ITINERARY_ORDER_MISMATCH` thì tải lại |
| `ITINERARY_UNDO_CONFLICT` | 409 | Không hoàn tác được vì lịch đã đổi tiếp. | Cannot undo because the itinerary changed since. | Snackbar, lịch giữ nguyên |
| `ITINERARY_UNDO_EXPIRED` | 410 | Đã quá thời gian hoàn tác. | The undo window has passed. | Snackbar |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Snackbar (bản giả không trả, §11 Q3) |
| Mất mạng (`OfflineFailure`) | — | — | — | Tải: trạng thái mất mạng + "Thử lại". Sửa: trả như cũ, snackbar + "Thử lại" |
| 5xx (`ServerFailure`) | 5xx | — | — | Tải: trạng thái lỗi + "Thử lại". Sửa: như trên |

`ITINERARY_DURATION_OUT_OF_RANGE` và các lỗi theo trường khác: contract ghi "Hiện dưới ô", nhưng RD-57 không có ô nhập; thời lượng và giờ chọn từ chip, hộp cuộn có sẵn trong khoảng hợp lệ. Lỗi này chỉ về khi app và máy chủ lệch nhau, nên hiện snackbar `messageVi` và trả giá trị cũ.

Bản giả trả các mã trên qua kịch bản: `MockScenario.error`, `.offline`; `version` cũ; `id` không có; `undo` sau khi hoạt động đã đổi. `messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho màn đọc dữ liệu (rỗng không áp, nói rõ ở §4); không log PII; vùng chạm ≥48dp; chữ 130%.
- Coverage ≥70% toàn hệ (rule 02); `FakeItineraryRepository` và hàm tính giờ gợi ý ≥85% dòng (đề xuất, vì là chỗ có luật).
- `flutter analyze` sạch; toàn bộ suite hiện có xanh.
- Không thêm package, không xin quyền máy, không đổi Data safety.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm một hoạt động ở RD-63 của lịch đã lưu THE SYSTEM SHALL mở RD-57 của đúng hoạt động đó với chip ngày, giờ, thời lượng, thẻ địa điểm, dòng giờ mở cửa và công tắc "Cố định".
- AC-2: WHILE màn đang tải, lỗi hoặc mất mạng THE SYSTEM SHALL hiện trạng thái tương ứng theo MASTER §6; WHEN chạm "Thử lại" THE SYSTEM SHALL đọc lại lịch.
- AC-3: IF hoạt động trùng giờ hoặc ngoài giờ mở cửa THEN THE SYSTEM SHALL hiện "Trùng giờ với {tên}" hoặc "Ngoài giờ mở cửa ({mở} – {đóng})", kèm "Đổi sang {giờ}" khi có giờ gợi ý, và không có nút khi không có giờ gợi ý.
- AC-4: WHEN người dùng chọn giờ mới ở "Chọn giờ hoạt động" hoặc chạm "Đổi sang {giờ}" THE SYSTEM SHALL lưu giờ mới, giữ thời lượng, và báo "Bắt đầu lúc {giờ}" kèm "Hoàn tác"; WHEN chạm "Hoàn tác" THE SYSTEM SHALL trả lại giờ cũ.
- AC-5: WHEN người dùng chọn ngày khác ở "Chuyển sang ngày khác" THE SYSTEM SHALL đặt hoạt động vào ngày đó theo giờ và báo "Đã chuyển sang ngày {n}" kèm "Hoàn tác".
- AC-6: WHEN người dùng bật "Cố định" THE SYSTEM SHALL lưu `isPinned = true` và RD-63 hiện icon ghim ở thẻ hoạt động.
- AC-7: WHEN người dùng chọn "Đưa lên trước" hoặc "Đưa xuống sau" THE SYSTEM SHALL đổi thứ tự trong ngày, giữ nguyên giờ mọi nơi, và báo "Đã đổi thứ tự. Giờ từng nơi giữ nguyên" kèm "Hoàn tác"; WHILE hoạt động là nơi đầu (cuối) ngày THE SYSTEM SHALL khoá "Đưa lên trước" ("Đưa xuống sau").
- AC-8: WHEN người dùng chọn "Xoá hoạt động" THE SYSTEM SHALL hỏi "Xoá hoạt động {tên}?" kèm "Các nơi khác giữ nguyên giờ."; WHEN đồng ý THE SYSTEM SHALL xoá, về RD-63 và báo "Đã xoá" kèm "Hoàn tác".
- AC-9: IF nơi thiếu giờ mở cửa hoặc điểm đánh giá THEN THE SYSTEM SHALL ghi "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" và "Đánh giá: chưa xác định", không đoán khung giờ, không hiện 0.
- AC-10: IF lưu lỗi vì mất mạng hoặc lỗi máy chủ THEN THE SYSTEM SHALL trả giá trị về như cũ và cho "Thử lại"; IF máy trả `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` THEN THE SYSTEM SHALL hiện "Hoạt động này vừa được người khác sửa." kèm "Tải lại", không ghi đè.

## 10. Test Cases

Test mới theo TDD (`test(TASK-028)` đỏ trước `feat(TASK-028)`, trừ khi `00-authority` §B). Giữ nguyên kỳ vọng test cũ (hard rule #3). Test "sửa điểm dừng: ghim, đổi giờ, xoá" (`test/itinerary_flow_test.dart`) chạy trên `DetailScreen` (`saved = false`) nên vẫn dùng `_EditStopSheet` và phải xanh. Test cũ nào chạm hoạt động ở lịch đã lưu rồi chờ tấm sửa nhanh: kỳ vọng mâu thuẫn với RD-57 thì dừng và hỏi Sang, không tự sửa kỳ vọng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `fixtures_contract_test`: `itinerary_trip_b0001.json` qua DTO + mapper; thêm một field lạ và một `kind` lạ vào bản sao | Parse không lỗi; field lạ bỏ; `kind` lạ thành "chưa xác định"; `rating = null`, `openingHours.status = unknown` giữ là thiếu | — |
| TC-02 | `FakeItineraryRepository.updateActivity` đổi `startTime` sang giờ trùng nơi khác | `version` hoạt động +1; `warnings` có `time_overlap` với `relatedActivityId` đúng và `suggestedStartTime` là giờ gần nhất hợp lệ; hoạt động khác giữ giờ | SP-04 |
| TC-03 | Bản giả: không còn giờ trống trong giờ mở cửa | `suggestedStartTime = null` | — |
| TC-04 | Bản giả: `version` cũ · `id` không có · `MockScenario.offline` · `.error` | `Err(ApiFailure ITINERARY_ACTIVITY_VERSION_CONFLICT)` · `Err(ApiFailure ITINERARY_ACTIVITY_NOT_FOUND)` · `Err(OfflineFailure)` · `Err(ServerFailure)` | — |
| TC-05 | Bản giả: `reorderDay` rồi `undo`; `deleteActivity` rồi `undo`; `undo` sau khi hoạt động bị sửa tiếp | Thứ tự đổi, giờ giữ; hoàn tác về đúng trước thao tác; lần cuối `ITINERARY_UNDO_CONFLICT` | — |
| TC-06 | `AppItinerarySource`: `read` một `Trip` 2 ngày; `write` sau khi đổi giờ, chuyển ngày, ghim, xoá | JSON đúng hình dạng §5 (ngày, `position`, `isPinned`, thiếu dữ liệu là `null`/`unknown`); `Stop` đổi `time`, sang `PlanDay` mới, `pinned = true`, bị bỏ | — |
| TC-07 | Widget RD-57: đang tải → mất mạng → "Thử lại" → có dữ liệu; kịch bản lỗi → "Thử lại" | Đủ ba trạng thái theo chữ MASTER §6; "Thử lại" gọi lại `load` | — |
| TC-08 | Widget RD-63 lịch đã lưu → chạm thẻ → RD-57 → bật "Cố định" → quay lại | RD-57 hiện tên, "25 thg 12" kiểu chip ngày, giờ, thời lượng; RD-63 hiện icon ghim ở thẻ đó | SP-04 |
| TC-09 | Widget RD-57b: hoạt động trùng giờ → chạm "Đổi sang 10:30" → "Hoàn tác" | Cảnh báo "Trùng giờ với {tên}"; snackbar "Bắt đầu lúc 10:30"; sau Hoàn tác chip giờ về giờ cũ | SP-04 |
| TC-10 | Widget RD-57d, 57e: chọn giờ ở hộp rồi "Xong"; chọn "Ngày 3" | Snackbar "Bắt đầu lúc {giờ}"; snackbar "Đã chuyển sang ngày 3", chip ngày đổi | — |
| TC-11 | Widget RD-57g: nơi đầu ngày mở menu; "Đưa xuống sau"; "Xoá hoạt động" → "Xoá" | "Đưa lên trước" khoá; snackbar đổi thứ tự; hộp hỏi đúng chữ, về RD-63 có snackbar "Đã xoá" + "Hoàn tác", Hoàn tác đưa thẻ trở lại | — |
| TC-12 | Widget RD-57i: quán thiếu giờ mở cửa, thiếu đánh giá | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi", "Đánh giá: chưa xác định"; không có chữ "0" ở hai chỗ đó | — |
| TC-13 | Widget: lưu khi `offline` · khi bản giả bị "máy khác sửa" | Công tắc hoặc chip trả về như cũ + snackbar "Thử lại", lần hai lưu được · hộp thoại "Hoạt động này vừa được người khác sửa." → "Tải lại" đọc lại | — |
| TC-14 | Widget 130% chữ, màn 360dp | Không tràn bố cục (không lỗi overflow) | — |
| TC-15 | `data_overrides`: `devOverridesWith` và `remoteOverridesWith` resolve `itineraryRepositoryProvider` thành `FakeItineraryRepository`, `localItinerarySourceProvider` thành `null`; `ProviderScope` con của `app.dart` resolve `localItinerarySourceProvider` thành `AppItinerarySource` | Đúng | — |

Không gọi AI, không cần eval case (rule 07). Ảnh máy thật đối chiếu export: chụp RD-57, 57b, 57i theo rule 08 khi có máy.

**Map TEST_PLAN:** SP-04 (sửa tay, đổi giờ gây chồng giờ: cảnh báo, không chặn).

## 11. Giả định & Câu hỏi mở

**Cần Sang xác nhận khi duyệt:**
- **A1 (nhãn thiếu giờ mở cửa):** design page dùng "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" (export cũng vậy); MASTER §7 ghi "chưa rõ giờ mở cửa, kiểm trước khi đi". Design page tự ghi "Cần chọn một bản". Đề xuất theo design page vì export đã vẽ. Ngày `isClosed` design chưa có chữ; đề xuất "Đóng cửa".
- **A2 (AC-LT-25.7):** contract nói "hiện bản mới, cho chọn bản giữ"; phiếu này làm theo MASTER §5: báo, "Tải lại", không ghi đè. Chọn bản giữ lại cần màn so hai bản, chưa có design.
- **A3 (chữ "Hoạt động này không còn trong lịch."):** contract chưa có `messageVi` cho `ITINERARY_ACTIVITY_NOT_FOUND` trong `docs/rd-spec` (chỉ dẫn về GĐ1 §4.1); câu này đề xuất, cần duyệt.
- **A4 (đổi thứ tự):** theo contract CQ-C01 và AC-LT-25.3 (giờ giữ nguyên), không theo MASTER §5 ("Đổi giờ. Thứ tự luôn theo giờ bắt đầu"). MASTER cần sửa cho khớp.
- **A5 (hoàn tác):** snackbar 5 giây theo contract §2.19; MASTER §5 ghi 6 giây cho xoá. Đề xuất 5 giây cho mọi thao tác ở RD-57.

- **A6 (F-28 Cần CR):** khung RD-57i thuộc F-28, FEATURE-LIST ghi "Could · Cần CR". Phiếu dựng 57i theo lời chốt 22/12 (ledger), chưa có phiếu CR; Sang xác nhận lời chốt thay cho CR hoặc mở CR.

**Còn mở (không chặn phiếu này):**
- **Q1 (field thiếu):** `Activity.place` trong `itinerary.md` §2.1 chỉ ghi "+ các field của Place GĐ1"; `docs/rd-spec` không liệt kê hình dạng `openingHours.weekly[]` (lấy theo ví dụ `place.md` §2.1 và mô tả GĐ1 mà contract dẫn tới). Địa chỉ không có trong `Activity.place` (chỉ có ở `PlaceDetail` `place.md` §3.1) ⇒ thẻ ghi tên thành phố như design page. Ảnh nơi không có ⇒ icon theo loại. Không tự thêm field; cần chốt khi Sang đọc backend.
- **Q2 ("Chuyển vào dự phòng"):** design có mục này; contract không có endpoint đưa hoạt động ra khỏi ngày (CQ-C04 ghi chưa có cách bỏ gợi ý). Ẩn mục tới khi contract có.
- **Q3 (vai trò):** Người xem (`TRIP_NOT_EDITOR`) chưa khoá nút sửa ở phiếu này vì chuyến cục bộ chỉ có Chủ chuyến; làm cùng phiếu chuyến chung (RD-13).
- **Q4 (liên kết ngoài):** "Chỉ đường" (Google Maps) và "Xem trên trang nhà cung cấp" cần package mở liên kết (vd `url_launcher`), chưa có trong rule 02 và chưa được gật trong ledger 22/12. Phiếu này không hiện hai lối đó.
- **Q5 (lịch trên máy chủ):** RD-63 vẫn đọc `Trip` cục bộ. Khi phiếu nối backend lịch trình đưa RD-63 qua repository, bỏ `AppItinerarySource` và `LocalItinerarySource`; màn RD-57 không đổi.
- **Q6 (phiếu cùng feature):** RD-58, RD-18 (cùng feature `itinerary`) nên dùng lại `ItineraryRepository` của phiếu này thay vì dựng repository riêng; người điều phối xếp lượt theo `task-collision.sh`.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — tạo mới
- `lib/features/itinerary/domain/itinerary_repository.dart` — tạo mới (`ItineraryRepository`, `ActivityPatch`, `LocalItinerarySource`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — tạo mới
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — tạo mới (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — tạo mới
- `lib/features/itinerary/data/fake_itinerary_repository.dart` — tạo mới
- `lib/features/itinerary/data/itinerary_repository_provider.dart` — tạo mới
- `lib/features/itinerary/state/activity_detail_controller.dart` — tạo mới
- `lib/features/itinerary/presentation/activity_detail_screen.dart` — tạo mới
- `lib/features/itinerary/presentation/activity_detail_sheets.dart` — tạo mới (hộp chọn giờ, tấm thời lượng, tấm chuyển ngày, menu tuỳ chọn, hộp xoá)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (truyền `tripId`)
- `lib/app/app_itinerary_source.dart` — tạo mới
- `lib/app/app.dart` — sửa (`ProviderScope` con override `localItinerarySourceProvider`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `assets/fixtures/itinerary/itinerary_trip_b0001.json` — tạo mới
- `pubspec.yaml` — sửa (thêm `assets/fixtures/itinerary/`)
- `test/fixtures_contract_test.dart` — sửa
- `test/features/itinerary/fake_itinerary_repository_test.dart` — tạo mới
- `test/features/itinerary/activity_detail_screen_test.dart` — tạo mới
- `test/app_itinerary_source_test.dart` — tạo mới
- `test/core/di/data_overrides_test.dart` — sửa

Tổng 24 file, đúng trần. Hai file sinh ra từ `dart run build_runner build`. Chữ mới trong `strings.dart` (đúng chữ design page, PRD): "Tuỳ chọn hoạt động", "Chọn phương tiện", "Đánh giá: chưa xác định", "Giờ mở cửa", "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi", "Ngoài giờ mở cửa", "Đổi sang", "AI sẽ không di chuyển hoặc xoá hoạt động này khi tạo lại lịch trình.", "Chọn giờ hoạt động", "Ở lại bao lâu?", "Chuyển sang ngày khác", "Đưa lên trước", "Đưa xuống sau", "Xoá hoạt động", "Các nơi khác giữ nguyên giờ.", "Bắt đầu lúc", "Đã chuyển sang ngày", "Đã đổi thứ tự. Giờ từng nơi giữ nguyên", "Hoạt động này không còn trong lịch.", "Tải lại".
