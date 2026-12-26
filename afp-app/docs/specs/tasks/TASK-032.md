# TASK-032: RD-18 — Thêm vào lịch: tìm nơi tham quan, quán ăn, chỗ ở, gõ để tìm, nơi chưa có thời lượng

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~9h, Sang cho phép vượt trần 8h (§11 A5, Q10) · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (1/4) — **TASK-032 tấm tìm và thêm nơi có sẵn** → TASK-033 nhập thủ công → TASK-107 ghim vị trí · TASK-088 mục "Chưa xếp giờ" (chỉ cần TASK-032, không chờ TASK-033)
**Dependencies**: TASK-051, TASK-052 (blocks, đã merge) — `savedItineraryProvider`, `ItineraryApi`, `RemoteItineraryRepository`, nút cộng nổi RD-63 · `itinerary-api.md` v0.11 §2.7, §2.8 và `place-api.md` v0.1 §2.1, §3 (contract, đã ký, backend `47385e4` đã chạy) — test dùng adapter HTTP giả · TASK-026 (blocks, đã có mã ở nhánh `app/feat/task-026` `c4ede93`, chưa merge) — cùng sửa `lib/core/di/data_overrides.dart`; TASK-026 merge trước, vì phiếu này dùng lại chuỗi `L10n.reload` và phải giữ được cách đọc lại lịch sau khi đóng RD-31 và cách giữ lịch khi đọc lại lỗi (FR-T032-1) · TASK-086 (file) — cùng sửa `day_plan_view.dart` (dòng `onMap`), `data_overrides.dart`, tệp ARB và hai file sinh; ranh giới ở §12 · TASK-031, TASK-087 (file) — chỉ tệp ARB và hai file sinh · TASK-083 (file) — chỉ `data_overrides.dart`; phiếu này không sửa mã `MockPlanner` · TASK-088 (file) — làm tiếp trên phiếu này · BUG-024 (file, đang sửa) — thêm tham số cho nút "Chọn lịch này" trong `day_plan_view.dart`, khác chỗ sửa · TASK-033, TASK-034 (file) — sửa tiếp `add_to_itinerary_sheet.dart`, `schedule_sheet.dart` của phiếu này
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-032` (24/12, chạy trên phiếu trong repo cộng bản nháp của TASK-031, 083, 086, 087 ở nhánh riêng) ra, với phiếu chưa làm: `lib/core/di/data_overrides.dart` (030, 034, 035, 037, 038, 039, 040, 043, 083, 086) · `lib/core/l10n/arb/app_vi.arb` (031, 035, 036, 037, 038, 039, 043, 044, 086, 087, 088) · `lib/core/l10n/gen/app_localizations.dart` (031, 035, 036, 037, 038, 039, 043, 044, 086, 087, 088) · `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035, 036, 037, 038, 039, 043, 044, 086, 087, 088) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 034, 039, 086, 088) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (033, 034, 088) · `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart`, `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart`, `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (088) · `lib/core/shared/schedule/schedule_sheet.dart`, `test/features/itinerary/add_to_itinerary_data_test.dart` (033). Các file còn lại chỉ trùng phiếu đã merge (028, 029, 051, 052), không chặn. Khác nhóm việc: `lib/core/di/data_overrides.dart` (026, đã có mã, chưa merge). Làm sau TASK-026; với TASK-083, TASK-086, TASK-087 và BUG-024 thì bên nào merge sau tự gộp phần của mình và sinh lại l10n
**Trạng thái**: Viết lại 24/12 để nối backend staging, Sang duyệt 24/12 cùng các câu Q1 → Q6 ở §11 mục A (ledger `docs/progress/journal/2026-12-24-task-032-them-dia-diem.md`); chấm độc lập PASS (lần 4, 24/12); Sang chốt 24/12 tách mục "Chưa xếp giờ" sang TASK-088 (§11 Q8); Sang chốt 24/12 Q9 (chip thời lượng) và Q10 (làm trọn, cho phép 9h) ở §11 mục D. Bản 22/12 (dữ liệu giả) chưa code. Quy trình cỡ L (rule 11: luồng tạo chuyến đi). Quyết định nền: Sang chốt 24/12 "ok dùng PUT activities ngay" (ledger `docs/progress/journal/2026-12-24-sua-lich-bang-put-activities.md`, nhánh `app/feat/task-026`); nút cộng nổi do TASK-052 đặt, phiếu này thay nội dung chạm (Sang chốt 23/12).

## 1. Mục đích & Phạm vi

Ở RD-63, nút cộng nổi "Thêm vào ngày {n}" của chuyến trên máy chủ hiện chỉ báo "Chưa sửa được lịch trình trên máy chủ". Phiếu này cho người dùng tìm một nơi có thật trong dữ liệu điểm đến, chọn ngày, giờ, thời lượng rồi lưu vào lịch trên máy chủ.

**Trong phạm vi**
1. Nền ghi lịch bằng `PUT …/itinerary/activities`: dựng đủ danh sách hoạt động từ lịch đang giữ, lưu, nhận lịch mới, xử lý xung đột `version` và lần lưu không rõ kết quả. Thao tác đầu tiên dùng nền này là thêm một hoạt động.
2. Menu của nút cộng (RD-63l) và tấm RD-18 theo loại (RD-18, 18b, 18c), gõ để tìm (RD-18e), "Tìm gần đây".
3. Tấm "Thêm vào chuyến đi" (RD-63m, RD-18f) chọn ngày, giờ bắt đầu, thời lượng.

**Ranh giới của nền ghi lịch.** Phiếu này chỉ giao: bản nháp dựng từ `Itinerary`, thao tác `add` trên bản nháp, hàm lưu, cách đọc lại khi xung đột, cách đối chiếu lần lưu không rõ kết quả. Phiếu sau thêm xoá, đổi giờ, chuyển ngày, đổi thứ tự lên cùng bản nháp và cùng hàm lưu; không viết đường ghi thứ hai. Cố định dùng `PATCH …/activities/{activityId}` (v0.11 §2.9), không thuộc nền này.

**Ngoài phạm vi**
- Mục "Chưa xếp giờ" (FR-LT-27): TASK-088.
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
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-30: AC-LT-30.1, 30.2, 30.3, 30.6, 30.7 · FR-LT-27: AC-LT-27.1 (chưa làm được, §11 Q1); 27.2, 27.3 ở TASK-088 · FR-LT-29: AC-LT-29.3 (chưa làm được, §11 Q2) · FR-LT-25: phần "thêm", AC-LT-25.7 (xung đột) · đoạn đầu Nhóm C (lưu cả lịch kèm `version`) · BR-01 |
| NFR | NFR-02, NFR-10, NFR-13 |
| Feature List v1.6 | F-30 (Must), F-29 (Should), F-25 (Must, chỉ thao tác thêm) · SCR-EU-18, SCR-EU-M01 |
| USERFLOW v1.2 | UF-05 · R-05.1, R-05.2, R-05.4 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (khung RD-18, 18b, 18c, 18e, 18f) · `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (RD-63l, RD-63m) · export `specs/afp-design/app/exports/screens/rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png`, `rd-63-lich-tung-ngay-tuy-chinh@states.png` · prototype `spikes/design/man-18.js`, `man-63.js` (`OVER.add63`) · `MASTER.md` §5, §6, §7 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.8, §3.3, §3.4, §3.9, §4.1 · `place-api.md` v0.1 §2.1, §3, §4 · `registry.md` (cả hai route: `impl`) |
| Backend thật | `travel-backend` `origin/main` `47385e4`: `ItineraryController.saveActivities`, `ActivitiesUpdateRequest`, `ActivityEdits`, `ItineraryEditService`, `PlaceController`, `PlaceService`. Tóm tắt hành vi ở §5 |
| ADR | ADR-E01 (Flutter), ADR-E07 (đổi bản giả, bản thật bằng override provider) |
| Consumer | `afp-app` là consumer duy nhất của hai route |
| Chain | TASK-032: tìm, thêm nơi có sẵn, nền ghi lịch. TASK-033: nhập thủ công, ghim vị trí. TASK-088: "Chưa xếp giờ" |

## 3. Yêu cầu chức năng

**FR-T032-1: Nền ghi lịch.**
- `ItinerarySaveDraft.from(Itinerary)` (domain, hàm thuần) chứa `version` và **mọi** ngày của lịch, kể cả ngày trống, mỗi ngày đủ hoạt động với `id`, `placeId`, giờ bắt đầu, giờ kết thúc.
- `draft.add(date, placeId, startTime, endTime)` trả bản nháp mới có thêm một hoạt động `id = null` ở đúng ngày; không đổi hoạt động nào khác.
- Thân gửi đi không có `isPinned` (vắng là giữ giá trị cũ) và không có `isManuallyEdited` (contract chỉ cho gửi khi Hoàn tác sau tối ưu).
- `SavedItineraryController` (đổi từ `FutureProvider` sang `AsyncNotifier`, giữ tên `savedItineraryProvider(tripId)` và `autoDispose`) có `save(draft)` và `reload()`. Lưu xong thì thay state bằng lịch trong phản hồi. Mỗi lúc chỉ một lần lưu; lần thứ hai khi đang lưu bị bỏ qua.
- `reload()` trả `Result<Itinerary>`, đọc lại mà không đưa màn về khung xương:

| Kết quả đọc lại | State của provider | Người gọi làm gì |
|---|---|---|
| `Ok` | Lịch mới | RD-63 giữ ngày đang chọn, tấm đang mở giữ lựa chọn |
| `OfflineFailure`, `NetworkFailure`, `ServerFailure` | Giữ nguyên lịch cũ, không đặt lỗi | Banner trong tấm và "Tải lại" |
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND` | Đặt lỗi đó | Đóng tấm; RD-63 tự hiện khối "không tìm thấy chuyến" hoặc "chưa có lịch" như TASK-026 |
| Lỗi khác | Giữ nguyên lịch cũ | Banner câu của máy chủ; 401 theo luồng hết phiên |

- `ref.invalidate(savedItineraryProvider(tripId))` mà màn lịch trình gọi sau khi đóng RD-31 (TASK-026 `c4ede93`) đi qua `build()`, không qua `reload()`, và giữ nguyên cách xử lý ở đó: lỗi tạm thời thì màn giữ lịch và báo snackbar. Vì `reload()` không đặt lỗi tạm thời vào state nên không báo hai lần.
- **Lần lưu chưa rõ.** App tạo bản ghi **trước khi** gửi mỗi `PUT` có thân mới: `version` gốc, tập id hoạt động của lịch gốc, tên nơi, và hoạt động sắp gửi (ngày, nơi, giờ bắt đầu, giờ kết thúc). "Thử lại" dùng lại bản ghi cũ.
  - Kết quả rõ: `200` thì xoá mọi bản ghi; lỗi 4xx ở lần gửi đầu của thân đó thì xoá bản ghi của nó.
  - Kết quả chưa rõ: `OfflineFailure`, `NetworkFailure`, `ServerFailure`, hoặc 4xx khi "Thử lại" (lần gửi trước có thể đã vào). Giữ bản ghi.
  - Bản ghi ở provider family theo `tripId`, không `autoDispose`, nên còn khi đóng tấm hoặc rời RD-63. `build()`, `reload()` và `save()` dùng chung một hàm đối chiếu (§6 luật 6). `build()` thấy hoạt động đã lưu thì để lại một câu báo cho RD-63 hiện một lần.

**FR-T032-2: Tìm nơi.** `PlaceSearchRepository.search(destinationId, type?, q?)` gọi `GET …/places` với `limit = 50`, `offset = 0` (§11 A2). Điểm đến là `ItineraryDay.destinationId` của ngày đang xem ở RD-63. Tên điểm đến lấy từ `destinationCatalogProvider` theo id; đọc danh mục lỗi thì tiêu đề bỏ phần "tại {điểm đến}" và các câu khác ghi "điểm đến này".

**FR-T032-3: Lối vào và tấm RD-18 theo loại (RD-63l, RD-18, 18b, 18c).**
- Ở lịch trên máy chủ, nút cộng nổi và nút "Thêm hoạt động vào ngày {n}" của ngày trống mở menu bốn mục "Địa điểm tham quan", "Tìm tour", "Khách sạn, nơi lưu trú", "Nhà hàng". Mỗi mục mở tấm RD-18 với chip Tham quan, Tour, Chỗ ở, Ăn uống.
- Đầu tấm "{Địa điểm | Quán ăn | Chỗ ở | Tour} tại {điểm đến}", dòng phụ "Thêm vào ngày {n}", nút đóng, ô tìm "Nhập tên địa điểm".
- Chưa gõ: bốn chip, tiêu đề "Nơi gợi ý", "Quán ăn gợi ý", "Chỗ ở gợi ý", "Tour gợi ý". Chip Tour không gọi mạng, hiện trạng thái "Loại chưa có dữ liệu".
- Mỗi dòng: icon theo loại, tên, điểm đánh giá kèm số lượt (thiếu thì ẩn). Nơi tham quan và quán ăn ghi "Mở cửa 07:00–17:30" theo ngày đang xem, hoặc "Chưa có giờ mở cửa". Chỗ ở ghi "{giá} một đêm", giá thiếu ghi "chưa xác định". Nơi tham quan, quán ăn thiếu thời lượng thêm dòng "Chưa có thời lượng".
- Nơi đã có trong lịch ghi "Đã có trong ngày {n}", vẫn chọn được.
- Chạm nơi tham quan hoặc quán ăn mở FR-T032-5. Chạm chỗ ở: báo "Chưa đổi được chỗ ở. Tính năng sẽ có ở bản sau.", không gọi mạng, không đổi lịch (§11 Q2).
- Chân tấm có nút "Ghim vị trí" và "Nhập thủ công"; chạm thì báo "Chưa ghim vị trí được. Tính năng sẽ có ở bản sau." hoặc "Chưa nhập thủ công được. Tính năng sẽ có ở bản sau.", không mở màn khác (§11 Q4).

**FR-T032-4: Gõ để tìm, "Tìm gần đây" (RD-18e).** Có chữ thì ẩn chip. Từ 2 ký tự (sau khi cắt khoảng trắng hai đầu), chờ ngừng gõ 300 ms rồi tìm mọi loại (không gửi `type`); phản hồi của chữ cũ bị bỏ. Có đúng 1 ký tự thì không gọi mạng, ghi "Nhập ít nhất 2 ký tự để tìm." Ô nhận tối đa 100 ký tự. "Tìm gần đây" tối đa bốn chip và nút "Xoá hết", giữ trong bộ nhớ của app, riêng từng chuyến (`recentPlaceSearchesProvider(tripId)`, provider family, không sửa `app.dart`), nên không lộ sang chuyến hay tài khoản khác; chỉ nhớ chữ đã dẫn tới một nơi được thêm xong; trùng thì đưa lên đầu.

**FR-T032-5: Tấm "Thêm vào chuyến đi" (RD-63m, RD-18f), `lib/core/shared/schedule/schedule_sheet.dart`.** Tấm không biết repository; nhận tên chuyến, ngày đầu và ngày cuối, tên nơi, thời lượng (có thể thiếu), giờ mở cửa có hay thiếu, danh sách ngày kèm giờ kết thúc muộn nhất của mỗi ngày, ngày chọn sẵn, và một hàm lưu.
- Thẻ chuyến trên cùng: icon va li, "Chuyến đi", tên chuyến (thiếu thì tên điểm đến, như ảnh bìa RD-63), "{dd/MM} – {dd/MM/yyyy}".
- Không có hàng "Thêm thành" và lựa chọn "Chưa xác định ngày giờ" (§11 Q1).
- "Chọn ngày": một chip cho mỗi ngày của lịch.
- "Ở lại bao lâu?": sáu chip 30 phút, 1 giờ, 1 giờ 30 phút, 2 giờ, 3 giờ, 4 giờ. Nơi có số phút khác (10, 20, 45, 75…) thì thêm đúng một chip số đó, xếp theo thứ tự tăng dần. Nơi có thời lượng thì chip đúng số phút được chọn sẵn.
- "Giờ bắt đầu": nút lùi, nút tiến 15 phút. Giờ mặc định = giờ kết thúc muộn nhất của ngày làm tròn lên 15 phút (ngày trống là 09:00), nhưng không quá mốc 15 phút muộn nhất mà giờ kết thúc còn ≤ 23:59. Chưa chọn thời lượng thì tính như 30 phút, tức muộn nhất 23:15.
- Đổi ngày khi người dùng chưa tự chỉnh giờ thì tính lại giờ mặc định của ngày mới; đã tự chỉnh thì giữ giờ đó. Chọn thời lượng không đổi giờ bắt đầu.
- Nút tiến khoá khi giờ kết thúc sẽ vượt 23:59 (chưa chọn thời lượng thì tính 30 phút). Chip thời lượng làm giờ kết thúc vượt 23:59 cũng khoá.
- Nơi thiếu thời lượng: "Chưa có thời lượng tham quan, bạn chọn giúp nhé."; "Thêm vào chuyến đi" khoá tới khi chọn thời lượng. Không điền sẵn số nào.
- Thiếu giờ mở cửa: "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi".
- Xác nhận: dựng bản nháp từ lịch đang giữ (FR-T032-1) rồi lưu. Xong: đóng hai tấm, RD-63 chuyển tới ngày vừa thêm, snackbar "Đã thêm vào {ngày}" không kèm "Hoàn tác" (§11 Q6), lưu chữ tìm vào "Tìm gần đây".
- Lỗi: §7. Tấm giữ nguyên lựa chọn.

## 4. Giao diện & Trạng thái

Màn: tấm RD-18 theo `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (export `rd-18-them-vao-lich.png`, `rd-18-them-vao-lich@states.png`); RD-63 với nút cộng RD-63l, tấm RD-63m theo `rd-63-lich-tung-ngay-tuy-chinh.md` (export `rd-63-lich-tung-ngay-tuy-chinh@states.png`). Component theo MASTER: `BottomSheet`, `SearchField`, `ChipGroup`, `PlaceRow`, `Button`, `IconButton`, `Snackbar`, `Mascot`, `StateView`. Chip "Tìm gần đây" có "Xoá hết" chưa có trong MASTER: dùng `ChipGroup` và nút chữ, không thêm token.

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
| Lưu chưa rõ kết quả | Mất mạng, hết thời gian chờ, 5xx khi `PUT` | Banner trong RD-63m, giữ lựa chọn | Chỉ "Thử lại" gửi thẳng thân cũ; "Thêm vào chuyến đi" luôn đối chiếu trước, kể cả khi lựa chọn không đổi (§6 luật 6) |
| Đang đối chiếu | Đang đọc lại lịch | Nút "Thêm vào chuyến đi" bận tới khi đối chiếu xong | Không |
| Đọc lại lỗi | `reload()` lỗi tạm thời | Banner trong RD-63m, giữ lựa chọn, lịch cũ và ngày đang chọn | "Tải lại" |
| Thêm bị từ chối | `422`, mã khác | Banner câu của máy chủ | Đổi lựa chọn hoặc đóng |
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
| Chuyến đã đổi điểm đến mà chưa tạo lại lịch | Ngày vẫn mang điểm đến cũ nên RD-18 vẫn tìm ra nơi ở đó, nhưng nơi mới chỉ được nhận theo điểm đến hiện tại của chuyến: `ITINERARY_PLACE_NOT_ALLOWED`. Hoạt động cũ vẫn lưu được | `ItineraryEditService.save` (`allowed`), `ActivityEdits` (`placeChanged`) |
| Hai `PUT` cùng `version` | Máy chủ nhận nhiều nhất một, lần kia `409` | `ItineraryEditService.save` (khoá chuyến, so `version`) |
| Lỗi sau khi đã lưu | Tính chặng và đọc lại chạy sau khi giao dịch đã xong, nên 5xx vẫn có thể là đã lưu | `ItineraryEditService.saveActivities` |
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
6. **Lần lưu chưa rõ: đối chiếu trước khi gửi tiếp.** Giới hạn ở §11 A9, A10. Khi còn bản ghi chưa rõ:
   - Chỉ nút "Thử lại" được gửi thẳng, đúng thân cũ, cùng `version`; máy chủ nhận nhiều nhất một lần.
   - Mọi lần bấm "Thêm vào chuyến đi", kể cả lựa chọn y như cũ hoặc nơi khác, đều đọc lại lịch và đối chiếu trước. Nút bận tới khi đối chiếu xong.
   - Đóng RD-63m, mở lại RD-63, bấm "Tải lại", hoặc nhận 4xx khi "Thử lại": cũng đọc lại và đối chiếu, không tự gửi `PUT`. Việc đóng tấm không bị chặn.
   - Hoạt động mới là hoạt động có id không nằm trong lịch gốc của bản ghi. Chỉ tính là đã lưu khi trùng cả nơi, ngày, giờ bắt đầu và giờ kết thúc.

| Đọc lại | Kết luận | Bản ghi | App làm |
|---|---|---|---|
| Có hoạt động mới trùng nơi, ngày, giờ bắt đầu, giờ kết thúc | Đã lưu | Xoá | Không gửi lại nơi đó. Trong tấm hoặc vừa đóng tấm: đóng tấm, tới ngày đó; lựa chọn không đổi thì "Đã thêm vào {ngày}", đã đổi thì "{tên nơi} đã được thêm vào {ngày} lúc {giờ}." `build()` thấy: RD-63 báo "{tên nơi} đã được thêm vào {ngày} lúc {giờ}." |
| Không có hoạt động trùng, `version` lớn hơn bản gốc | Coi là chưa lưu; lần cũ không thể vào nữa (giới hạn ở A10) | Xoá | Vừa bấm "Thêm": gửi trên lịch vừa đọc. Vừa nhận `409` khi "Thử lại": theo luật 5 |
| Không có hoạt động trùng, `version` bằng bản gốc | Chưa lưu, lần cũ còn có thể tới muộn | Giữ | Vừa bấm "Thêm": gửi cùng `version`. Nhận `200` thì xoá mọi bản ghi; nhận `409` thì đối chiếu lại các bản ghi còn giữ; không thấy đã lưu thì theo luật 5: câu của máy chủ và "Tải lại", không tự gửi lại |
| Lỗi tạm thời | Vẫn chưa rõ | Giữ | Không gửi thân mới. Tấm đang mở: banner và "Tải lại". Đã đóng tấm: snackbar câu ở §11 Q7 kèm "Tải lại" |

   - **Đang chưa rõ nơi A mà bấm thêm nơi B:** đối chiếu xong bản ghi của A (đọc lại không lỗi) thì gửi tiếp B trên lịch vừa đọc, dù A đã lưu hay chưa. A đã lưu thì không gửi lại A; xong chỉ báo B, A thấy trên lịch. Gửi B nhận `409` thì đối chiếu các bản ghi còn giữ rồi theo luật 5: hiện "Tải lại", giữ lựa chọn B, không tự gửi lại B (AC-12).
7. **Nhiều điểm đến.** Danh sách theo điểm đến của ngày đang xem. Người dùng vẫn chọn được mọi ngày ở RD-63m, vì máy chủ nhận nơi của bất kỳ điểm đến nào trong chuyến.
8. **Quyền riêng tư.** Không log chữ tìm, tên nơi, thân `PUT` (NFR-02).
9. **Điều hướng.** Đóng RD-63m về RD-18, giữ chữ tìm. Đóng RD-18 về RD-63, không đổi gì.
10. **Không thêm dữ liệu giả vào `lib/`, `assets/`.** Kho giả chỉ ở `test/`. Không sửa `FakeItineraryRepository`, `AppItinerarySource`.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. | Trạng thái Lỗi trong vùng danh sách |
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. | Như trên |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng tấm. `reload()` trả mã này: RD-63 hiện khối của TASK-026. `PUT` trả mã này: gọi `reload()` rồi như trên |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Như trên |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | Banner và "Tải lại" (§6 luật 5); còn bản ghi chưa rõ thì đối chiếu trước (§6 luật 6) |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Banner, câu của `fieldErrors[0]` khi có |
| ↳ `ITINERARY_PLACE_NOT_ALLOWED` | fieldError | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | Banner, không có "Thử lại". Gặp khi chuyến đã đổi điểm đến ở RD-31 mà chưa tạo lại lịch (§5.3) |
| ↳ `ITINERARY_ACTIVITY_TIME_INVALID` | fieldError | Giờ bắt đầu phải trước giờ kết thúc. | Start time must be before end time. | Banner; giao diện đã chặn trước |
| ↳ `ITINERARY_TIME_FORMAT_INVALID`, `ITINERARY_ACTIVITY_DUPLICATED` | fieldError | Giờ không đúng định dạng. · Hoạt động bị lặp. | Invalid time format. · Duplicate activity. | Banner; là lỗi lập trình của app |
| ↳ `ITINERARY_DAYS_MISMATCH`, `ITINERARY_ACTIVITY_NOT_FOUND` | fieldError | Danh sách ngày không khớp lịch trình. · Không tìm thấy hoạt động. | Days do not match the itinerary. · Activity not found. | Banner và "Tải lại" |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Banner; là lỗi lập trình của app |
| 401 (mã phiên) | 401 | Câu của máy chủ | như cột trái | Luồng hết phiên của `AccountScope` |
| Mã khác | 4xx | Câu của máy chủ | như cột trái | Tìm: trạng thái Lỗi. Lưu, đọc lại: banner. Không có câu thì `stateErrorMessage` |
| Mất mạng, hết thời gian chờ | — | `stateOfflineMessage` | — | Tìm: `StateView` và "Thử lại". Lưu: banner và "Thử lại" (§6 luật 6). Đọc lại: banner và "Tải lại" |
| 5xx | 5xx | Câu của máy chủ, không có thì `stateErrorMessage` | — | Như trên |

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
| AC-1, AC-2, AC-4, AC-9 | Giữ | — | — |
| AC-8 | Giữ, nói rõ nghĩa | "Được chọn" là nơi đã thêm xong vào lịch (máy chủ nhận). Mở RD-63m rồi bỏ, hoặc lưu lỗi, thì chưa nhớ | — |
| AC-10 | Giữ nguyên giá trị, chuyển phiếu | Làm ở TASK-088 | AC-10 của TASK-088 |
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
- AC-20: IF còn một lần lưu chưa rõ kết quả và người dùng bấm "Thêm vào chuyến đi", kể cả khi lựa chọn không đổi, THEN THE SYSTEM SHALL đọc lại lịch và đối chiếu xong rồi mới gửi; WHEN lịch đọc lại đã có đúng hoạt động của lần trước THE SYSTEM SHALL không gửi lại nơi đó và báo đã thêm.
- AC-21: WHEN người dùng đóng tấm hoặc mở lại RD-63 khi còn một lần lưu chưa rõ THE SYSTEM SHALL đọc lại lịch để đối chiếu và báo khi thấy nơi đó đã được thêm; WHILE chưa đối chiếu được THE SYSTEM SHALL giữ trạng thái chưa rõ.
- AC-22: IF đọc lại lịch lỗi do mạng hoặc máy chủ THEN THE SYSTEM SHALL giữ lịch cũ và ngày đang chọn, không gửi thân mới, báo lỗi kèm "Tải lại"; IF máy chủ trả `TRIP_NOT_FOUND` hoặc `ITINERARY_NOT_FOUND` THEN THE SYSTEM SHALL đóng tấm và hiện khối tương ứng ở RD-63.
- AC-23: THE SYSTEM SHALL chỉ hiện ở "Tìm gần đây" các chữ đã tìm trong chính chuyến đang mở.
- AC-24: THE SYSTEM SHALL hiện sáu chip thời lượng 30, 60, 90, 120, 180, 240 phút, cộng một chip đúng số phút của nơi khi số đó không thuộc sáu mức; WHEN người dùng đổi ngày mà chưa tự chỉnh giờ THE SYSTEM SHALL tính lại giờ bắt đầu theo ngày mới.
- AC-25: IF máy chủ trả `ITINERARY_PLACE_NOT_ALLOWED` THEN THE SYSTEM SHALL hiện câu của máy chủ, giữ lịch và lựa chọn, không cho "Thử lại".
- AC-30: WHEN người dùng thêm nơi B khi lần lưu nơi A chưa rõ THE SYSTEM SHALL đối chiếu nơi A xong rồi gửi nơi B trên lịch vừa đọc, không gửi lại nơi A.

AC-26 → AC-28 thuộc TASK-088.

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
| TC-07, TC-08, TC-09, TC-12, TC-13 | Giữ | TC-09, TC-12 dùng tên nơi trong kho giả của test | — |
| TC-16 | Giữ nguyên giá trị, chuyển phiếu | Làm ở TASK-088 | TC-16 của TASK-088 |
| TC-01 | Type B, Sang duyệt 24/12 (Q5) | Fixture `places_trip_b0001.json` và dòng tour theo contract nháp; backend trả `Place[]`, không có `kind`, không có tour. Phần `unscheduledSuggestions` chuyển sang TASK-088 | TC-17; TC-37 của TASK-088 |
| TC-02 | Type B, Sang duyệt 24/12 (Q5) | `includeTours` không còn | TC-18 |
| TC-03 | Type B, Sang duyệt 24/12 (Q5) | Khớp dấu và chặn 101 ký tự do máy chủ làm, app chỉ gửi `q` và đọc lỗi | TC-18, TC-28 |
| TC-04 | Type B, Sang duyệt 24/12 (Q1, Q5) | `startTime = null`, `idempotencyKey` không có ở `PUT`. Phần thêm vào ngày 1, `version` +1 và `409` giữ nguyên | TC-19, TC-20, TC-23 |
| TC-05 | Type B, Sang duyệt 24/12 (Q2, Q5) | `replaceActivityPlace`, `undo`. Phần gợi ý rời mục và `OfflineFailure` giữ nguyên | TC-20; TC-25 của TASK-088 |
| TC-06 | Type B, Sang duyệt 24/12 (Q5) | Chuyến cục bộ không còn đi qua RD-18 | TC-27 |
| TC-10 | Type B, Sang duyệt 24/12 · một phần (Q2) | "Đang chọn": máy chủ không có chỗ ở đang dùng. Các dòng khác giữ | TC-26 |
| TC-11 | Type B, Sang duyệt 24/12 · một phần (Q1) | Nhánh "Chưa xác định ngày giờ". Phần khác giữ | TC-21 |
| TC-14 | Type B, Sang duyệt 24/12 · một phần (Q5) | "cùng `Idempotency-Key`" thành "cùng thân, cùng `version`" | TC-24 |
| TC-15 | Type B, Sang duyệt 24/12 · toàn bộ (Q2) | Đổi chỗ ở và "Hoàn tác" | TC-26 |
| `test/features/itinerary/presentation/day_plan_artboard_test.dart` "TC-08 (b): nút cộng ở nhánh server báo chưa hỗ trợ" (TASK-052, đang có trong mã) | Type B, Sang duyệt 24/12 (Q5) | Nút cộng nay mở menu. Kéo theo TASK-051 AC-08 thu hẹp: thao tác **thêm** ở RD-63 không còn "chưa hỗ trợ"; các thao tác sửa khác giữ nguyên | TC-07: mở menu bốn mục |

### 10.2 TC thêm cho backend thật

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-17 | unit, data | Đọc `Place` đúng shape `PlaceResponse`: đủ field; `visitDuration.minutes = null`; `openingHours.weekly = null`; `price.amountVnd = null`; `type` lạ; field lạ | Thiếu là `null`, không phải 0; không lỗi | AC-5 |
| TC-18 | unit, data | `search(type: dining)` · `search(q: 'biển')` · máy chủ trả `422 PLACE_QUERY_INVALID` | Query `type=dining&limit=50&offset=0`, không có `q` · có `q`, không có `type` · `Err(ApiFailure)` đúng mã | AC-2, AC-13 |
| TC-19 | unit, domain | Lịch 3 ngày: ngày 1 hai hoạt động (một cố định), ngày 2 trống, ngày 3 một hoạt động. `from` rồi `add` vào ngày 2 lúc 09:00–10:30 | Đủ 3 ngày; ba hoạt động cũ y nguyên `id`, `placeId`, giờ; ngày 2 có một hoạt động `id = null`; JSON không có khoá `isPinned`, `isManuallyEdited` | AC-11 |
| TC-20 | unit, data | `saveActivities`: `200` · `409` · `422` có `fieldErrors` · mất mạng | Đúng `PUT`, đường dẫn, thân; `Ok` với `version` +1 · `ApiFailure ITINERARY_VERSION_CONFLICT` · `fieldErrors[0].code` đúng · `OfflineFailure` | AC-11, AC-12 |
| TC-21 | widget, `schedule_sheet` | *Chip thay nút tăng giảm thời lượng: đổi so với bản Sang duyệt sáng 24/12, Sang chốt 24/12 (§11 Q9).* (a) Nơi thiếu thời lượng, ngày kết thúc 10:20 · (b) nơi 40 phút · (c) nơi 60 phút, ngày kết thúc 22:50 · (d) nơi thiếu thời lượng, ngày kết thúc 23:40 · (e) ngày trống · (f) nơi 60 phút, đổi từ ngày kết thúc 10:20 sang ngày kết thúc 15:05, chưa chỉnh giờ rồi đã chỉnh giờ · (g) thẻ chuyến | (a) Sáu chip, không chip nào chọn, nút khoá, giờ 10:30, không có "Chưa xác định ngày giờ"; chọn 1 giờ thì mở, trả 10:30–11:30 · (b) bảy chip, "40 phút" đứng sau "30 phút" và được chọn · (c) giờ 22:45, nút tiến khoá · (d) giờ 23:15, chỉ chip "30 phút" bấm được · (e) 09:00 · (f) 15:15 · giữ giờ đã chỉnh · (g) tên chuyến và khoảng ngày | AC-14, AC-16, AC-24 |
| TC-22 | widget | Thêm vào ngày 2 khi RD-63 đang ở ngày 1 | RD-63 sang ngày 2, có nơi mới, không hiện khung xương; chuyển ngày 1 thấy nơi cũ còn đủ | AC-11 |
| TC-23 | widget | `409` khi thêm → "Tải lại" (bản mới có thêm một nơi của máy khác, `version` 7) → thêm lại | Banner câu của máy chủ; ngày, giờ đã chọn còn; `PUT` lần hai có `version = 7` và có nơi của máy khác | AC-12 |
| TC-24 | widget | Hết thời gian chờ → "Thử lại" nhận `409`: (a) lịch đọc lại đã có hoạt động vừa gửi; (b) chưa có, `version` lớn hơn; (c) đọc lại lỗi, rồi "Tải lại" ra lịch đã có hoạt động | (a) "Đã thêm vào {ngày}", tổng cộng hai `PUT`; (b) banner và "Tải lại"; (c) banner và "Tải lại", không có `PUT` thứ ba, sau đó "Đã thêm vào {ngày}" | AC-18, AC-22 |
| TC-26 | widget | Chạm một chỗ ở · chạm "Ghim vị trí", "Nhập thủ công" · chip Tour · gõ "b" | Câu chưa hỗ trợ, không có `PUT` · đúng câu ở §11 Q7, không có yêu cầu mạng, tấm còn mở · "Chưa có dữ liệu của …", không gọi tìm · "Nhập ít nhất 2 ký tự để tìm.", không gọi tìm | AC-15, AC-17, AC-19 |
| TC-27 | widget | Nút cộng ở chuyến cục bộ và ở phương án đang xem · đọc hai provider mới từ `devOverrides`, `remoteOverrides` | Mở tấm cũ, không gọi mạng · là bản nối backend | §1, §6 luật 10 |
| TC-28 | staging, `test/staging/itinerary_staging_test.dart` | Không token: tìm nơi trả `UnauthenticatedFailure`. Có `STAGING_ID_TOKEN`: tìm "bien" và "biển" ở Đà Nẵng. Có thêm `STAGING_EDIT_TRIP_ID` (chuyến riêng để ghi thử, có ít nhất một hoạt động cố định): đọc lịch, thêm một nơi, đọc lại. `addTearDown` đăng ký trước khi `PUT`: đọc lại lịch mới nhất, dựng thân từ chính bản đó, bỏ hoạt động có id không nằm trong lịch lúc đầu, rồi lưu | Cả hai lần tìm có "Bãi biển Mỹ Khê" · số hoạt động +1; mọi hoạt động cũ còn đủ, đúng `id`, nơi, giờ và `isPinned` như trước; dọn xong số hoạt động và `isPinned` về như đầu, kể cả khi ca thử hỏng giữa chừng. Thiếu biến thì bỏ qua | AC-11, AC-13 · SP-03 |
| TC-29 | widget | Hết thời gian chờ khi thêm lúc 09:00, `version` gốc 5 → "Thêm vào chuyến đi": (a) đổi sang 10:00, lịch đọc lại đã có 09:00; (b) đổi sang 10:00, chưa có, `version` 6; (c) đổi sang 10:00, chưa có, `version` 5, `PUT` nhận `409`, đọc lại lần nữa đã có 09:00; (d) giữ 09:00, đọc lại đã có 09:00; (e) giữ 09:00, chưa có, `version` 5, `PUT` nhận `200` | (a) một `PUT`, "{tên nơi} đã được thêm vào {ngày} lúc 09:00."; (b) hai `PUT`, lần hai `version = 6`, 10:00; (c) hai `PUT`, câu như (a); (d) một `PUT`, "Đã thêm vào {ngày}"; (e) hai `PUT`, cùng `version = 5`. Cả năm: `GET` đọc lại xong mới có `PUT` tiếp, nút bận trong lúc đọc, lịch có đúng một hoạt động mới | AC-20 |
| TC-30 | widget | Hết thời gian chờ → đóng tấm: (a) đọc lại đã có hoạt động; (b) đọc lại lỗi → mở lại tấm, chọn lại nơi đó, "Thêm vào chuyến đi", đọc lại đã có; (c) đọc lại lỗi → rời RD-63, mở lại, lịch đọc được đã có hoạt động; (d) đọc lại lỗi → rời RD-63, mở lại, lịch đọc được chưa có, `version` bằng bản gốc → chọn lại nơi đó, "Thêm vào chuyến đi", lần đọc này đã có | (a) "Đã thêm vào {ngày}"; (b) snackbar chưa rõ kết quả kèm "Tải lại", sau đó "Đã thêm vào {ngày}"; (c) "{tên nơi} đã được thêm vào {ngày} lúc {giờ}.", hiện đúng một lần; (d) mở lại không có câu báo, bấm "Thêm" thì "Đã thêm vào {ngày}". Cả bốn: tổng cộng một `PUT`, lịch có đúng một hoạt động mới | AC-20, AC-21 |
| TC-31 | unit, state | `reload()`: `Ok` · `OfflineFailure` · `NetworkFailure` · `ServerFailure` · `TRIP_NOT_FOUND` · `ITINERARY_NOT_FOUND`. `PUT`: đang chờ · `ServerFailure` · `200` · `409` lần đầu · `409` khi "Thử lại" | Lịch mới · ba lỗi tạm thời: trả `Err`, state vẫn là lịch cũ, không có lỗi · hai mã 404: state mang lỗi đó. Bản ghi: đã có · còn · hết · hết · còn tới khi đối chiếu | AC-20, AC-22 |
| TC-32 | widget | RD-63 đang ở ngày 2, `409` khi thêm → "Tải lại": (a) mất mạng; (b) `TRIP_NOT_FOUND`; (c) `ITINERARY_NOT_FOUND` | (a) banner và "Tải lại", lịch cũ còn, vẫn ngày 2, lựa chọn còn, không có snackbar của màn; (b) tấm đóng, "Không tìm thấy chuyến đi."; (c) tấm đóng, khối chưa có lịch | AC-22 |
| TC-33 | widget | Thêm nơi qua chữ "bien" ở chuyến A → mở tấm ở chuyến B → quay lại chuyến A | B không có "bien" ở "Tìm gần đây"; A có | AC-23 |
| TC-34 | widget | Chuyến đã đổi điểm đến, lịch còn ngày ở điểm đến cũ: thêm nơi nhận `422 ITINERARY_VALIDATION_FAILED` có `ITINERARY_PLACE_NOT_ALLOWED` | Banner "Địa điểm không thuộc điểm đến của chuyến đi.", không có "Thử lại", lịch và lựa chọn giữ nguyên, không có lần lưu chưa rõ | AC-25 |
| TC-35 | widget | Thêm nơi A hết thời gian chờ → chọn nơi B, "Thêm vào chuyến đi"; lịch đọc lại: (a) đã có A; (b) chưa có A, `version` lớn hơn; (c) lỗi mạng; (d) chưa có A, `version` bằng bản gốc, `PUT` của B nhận `409`, đọc lại đã có A | (a), (b) hai `PUT`; lần hai dựng trên lịch vừa đọc, có B là hoạt động `id = null` duy nhất; báo "Đã thêm vào {ngày}" của B; ở (a) lịch có một A, một B; (c) một `PUT`, banner và "Tải lại"; (d) hai `PUT`, câu của máy chủ và "Tải lại", lựa chọn B còn, không tự gửi lại B, lịch có một A | AC-30, AC-22, AC-12 |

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
- **Q7 (giả định). Câu chữ design chưa có.** Dùng: "Nhập ít nhất 2 ký tự để tìm." · "Chưa đổi được chỗ ở. Tính năng sẽ có ở bản sau." · "Chưa nhập thủ công được. Tính năng sẽ có ở bản sau." · "Chưa ghim vị trí được. Tính năng sẽ có ở bản sau." · nơi đóng cửa cả ngày đang xem: "Đóng cửa ngày {n}" · lần trước đã lưu mà người dùng đã đổi lựa chọn, hoặc mở lại RD-63 mới thấy: "{tên nơi} đã được thêm vào {ngày} lúc {giờ}." · đóng tấm mà đọc lại lỗi: "Chưa rõ {tên nơi} đã được thêm hay chưa." Sang đổi chữ thì sửa tệp ARB và kỳ vọng tương ứng.
- **Q8 (đã chốt: a). Tách mục "Chưa xếp giờ" thành TASK-088.** Sang chốt 24/12, nguyên văn: "Tách TASK-088". Phiếu gộp khoảng 10h, vượt trần 8h (A5).
  - (a) Tách. Giá: giữa hai phiếu, nơi trong "gợi ý chưa xếp giờ" vẫn chưa hiện ở app như hiện nay. (b) Giữ chung. Giá: trái trần ngân sách.

### B. Giả định

- **A1:** đã thêm SP-14 vào `TEST_PLAN.md`. SP-13 để trống vì TASK-037 → TASK-039 đã nhận số này cho RD-13.
- **A2:** một lần tải 50 dòng, chưa phân trang. Dữ liệu hiện có nhiều nhất 33 nơi mỗi loại, 62 nơi mỗi điểm đến. Khi dữ liệu tăng quá 50 thì cần phiếu phân trang.
- **A3:** nhãn giờ mở cửa thiếu giữ như bản 22/12: "Chưa có giờ mở cửa" ở dòng; câu dài ở RD-63m.
- **A4:** "Tìm gần đây" riêng từng chuyến và chỉ sống tới khi tắt app. Design ghi "Lưu trên máy"; lưu bền phải chọn kho (rule 02).
- **A5:** cân lại ngân sách theo 25 TC còn làm ở phiếu này (ước tính, chưa đo). Tổng khoảng **9h, vượt trần 8h**; 24/24 file, 5 FR, 2 endpoint mới, 2 màn vẫn trong trần. Sang cho phép vượt, xem Q10.

| Phần | Mã | Test | Tổng |
|---|---|---|---|
| Lưu, đọc lại, đối chiếu (TC-19, 20, 23, 24, 29, 30, 31, 32, 35) | 1,75h | 1,75h | 3,5h |
| Tìm theo loại, menu, tấm RD-18 (TC-07, 08, 10, 17, 18, 26) | 1,75h | 0,5h | 2,25h |
| Gõ để tìm, "Tìm gần đây" (TC-09, 12, 13, 33) | 0,5h | 0,5h | 1h |
| Tấm RD-63m (TC-11, 21) | 0,75h | 0,25h | 1h |
| Nối màn, chữ, override (TC-22, 27, 34) | 0,5h | 0,25h | 0,75h |
| Ca staging (TC-28), handoff, chạy toàn bộ kiểm | — | 0,5h | 0,5h |
| **Cộng** | **5,25h** | **3,75h** | **9h** |

- **A6:** ca ghi thử của TC-28 cần Sang cấp `STAGING_EDIT_TRIP_ID`, một chuyến riêng để thử, truyền qua `--dart-define`, không commit. Thiếu thì ca này bỏ qua và phải thử tay trên máy.
- **A7:** `PUT` không có route thao tác riêng. Khi backend làm B-13 thì viết lại phần gọi API ở tầng data, giữ domain (đánh đổi Sang đã nhận 24/12).

- **A8:** "Giờ bắt đầu" dùng nút lùi, tiến 15 phút. Artboard là nút mở hộp hai cột RD-63n, ngoài phạm vi phiếu này; phiếu đổi giờ làm hộp đó thì thay luôn ở đây.
- **A9:** nếu người dùng tắt app khi lần lưu chưa rõ thì không còn bản ghi để đối chiếu. Lần mở sau đọc lịch mới; `version` vẫn chặn ghi đè, và dòng "Đã có trong ngày {n}" cho người dùng biết nơi đã có.
- **A10:** giới hạn đã biết: lần lưu chưa rõ thực ra đã vào, rồi máy khác đổi giờ, ngày, nơi hoặc xoá hoạt động đó, thì lần bấm "Thêm" sau sẽ thêm lại và app không hỏi. Khi nơi đó còn trong lịch thì dòng "Đã có trong ngày {n}" ở tấm RD-18 cho người dùng biết.

### C. Handoff backend (ghi vào `HANDOFF-backend-lich-trinh-rd.md` khi thi công, trạng thái chờ Sang duyệt)

1. Thêm một nơi vào "gợi ý chưa xếp giờ" (Q1).
2. Chỗ ở đang chọn của chuyến và route đổi chỗ ở, chi phí tính lại (Q2).
3. Nơi nhập tay hoặc ghim trong `PUT …/activities` (TASK-033 bị chặn).
4. Tour trong tìm nơi (TASK-034 bị chặn).
5. Ảnh (B-06), địa chỉ, khoảng cách của `Place`.
6. Bổ sung thời lượng cho quán ăn, chỗ ở và phần nơi tham quan còn thiếu.

### D. Đã chốt sau lần chấm 2

- **Q9 (đã chốt: a). "Ở lại bao lâu?" dùng chip thay nút tăng giảm.** Đổi so với bản Sang duyệt sáng 24/12 (FR-T032-5, AC-24, TC-21).
  - (a) Sáu chip theo artboard RD-63m, thêm một chip khi nơi có số phút khác. Giá: không chọn được mức lẻ như 2 giờ 15 phút. (b) Giữ nút tăng giảm 15 phút. Giá: lệch artboard.
  - **Chốt (a)**, Sang 24/12, gồm đổi kỳ vọng TC-21. Nguồn: `spikes/design/man-63.js` (`OVER.add63`).

- **Q10 (đã chốt: b). Phiếu khoảng 9h, vượt trần 8h (A5).**
  - (a) Cắt FR-T032-4 (gõ để tìm, "Tìm gần đây") thành phiếu sau, cấp số khi duyệt; TC-09, 12, 13, 33 và phần gõ chữ của TC-18, 26, 28 đi theo. Phiếu này còn khoảng 8h. Giá: tới khi có phiếu sau, RD-18 chỉ có danh sách theo loại, chưa đạt AC-LT-30.2, 30.3, 30.7. (b) Giữ nguyên và chấp nhận 9h. Giá: trái trần ngân sách, cần Sang cho phép riêng.
  - Không cắt phần đối chiếu: thiếu nó thì có thể thêm trùng.
  - **Chốt (b)**, Sang 24/12: cho phép 9h riêng phiếu này. Nguồn trần: `task-write` Bước 0.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa (thời lượng của nơi)
- `lib/features/itinerary/domain/itinerary_save.dart` — tạo mới (`ItinerarySaveDraft`, bản ghi lần lưu chưa rõ và hàm đối chiếu, `ItinerarySaveRepository`, `PlaceSearchRepository`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/itinerary_api.dart` — sửa (`putActivities`, `searchPlaces`)
- `lib/features/itinerary/data/remote_itinerary_repository.dart` — sửa (hiện thực thêm hai interface mới; các hàm "chưa hỗ trợ" giữ nguyên)
- `lib/features/itinerary/data/itinerary_repository_provider.dart` — sửa (hai provider mới)
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa (`save`, `reload`, provider lần lưu chưa rõ)
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — tạo mới (tìm nơi, `recentPlaceSearchesProvider`)
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — tạo mới (menu RD-63l, tấm RD-18)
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
- Màn lịch từng ngày chỉ đổi hai chỗ: hàm chạm của nút cộng và hàm chạm của nút ở ngày trống, thêm một hàm xử lý khi tấm đóng (chuyển ngày, snackbar, "Tải lại"), hàm này cũng hiện câu báo do `build()` để lại khi mở lại RD-63. Dòng `onMap` ở ảnh bìa thuộc TASK-086, nút "Chọn lịch này" thuộc BUG-024.
- Tấm RD-18 tự đọc `savedItineraryProvider(tripId)`, nên không thêm tham số cho màn bao ngoài và không sửa màn lịch trình mà TASK-026 đã sửa.
- `lib/core/di/data_overrides.dart`: chỉ thêm hai override, cạnh `_itineraryOverride`; không đụng `_tripEditOverride` (TASK-026), `_plannerOverride`.
- Giao diện `ItineraryRepository` không đổi, nên các kho giả sẵn có và test của RD-57 không phải sửa.
