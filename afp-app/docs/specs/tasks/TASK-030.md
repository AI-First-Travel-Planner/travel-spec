# TASK-030: RD-58 — Di chuyển giữa hai nơi: xem chặng, đổi phương tiện, thêm chặng tự nhập (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.1 (`Day.legs[]`), §2.14 → §2.16, §2.19 (contract nháp, chưa có backend) — chạy bằng `FakeLegRepository` · TASK-028 (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart`, `lib/core/di/data_overrides.dart`, `lib/core/l10n/strings.dart`, có thể cùng thêm dòng asset `assets/fixtures/itinerary/` vào `pubspec.yaml` · TASK-031 (file) — cùng sửa `day_plan_view.dart` (ảnh bìa, tham số `tripId`), `lib/features/itinerary/presentation/itinerary_screen.dart`, `data_overrides.dart`, `strings.dart`, `pubspec.yaml`. Chặng có repository riêng, không chờ repository lịch của TASK-028
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 031, 034, 035, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 031, 034, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/strings.dart` (028, 029, 031, 032, 033, 034, 040, 041, 042) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 031, 032, 034, 039) · `lib/features/itinerary/presentation/itinerary_screen.dart` (028, 031, 039, 040). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`). Task-review 22/12: Sang chốt ngoại lệ trần endpoint cho cả nhóm sóng 3a (phiếu dữ liệu giả); phiếu này mô phỏng 5 endpoint, tách theo endpoint ở phiếu nối backend.
**Ghi chú 23/12 (Sang chốt)**: dòng chặng ở RD-63 (quãng đường, icon phương tiện đọc `Day.legs[]` thật của `GET itinerary`) chuyển sang TASK-052. Phiếu này còn giữ chạm dòng chặng mở RD-58, đổi phương tiện, thêm chặng tự nhập. Ledger `docs/progress/journal/2026-12-23-task-052-rd63-artboard.md`.

## 1. Mục đích & Phạm vi

Ở lịch đã lưu (RD-63), dưới mỗi hoạt động có một dòng "{n} phút" do app tự đoán (`_estimateLeg` trong `day_plan_view.dart`), không chạm được. Chưa có màn nào cho xem chặng, đổi phương tiện hay thêm chuyến bay, xe khách, tàu. Phiếu này dựng RD-58 chạy bằng dữ liệu giả, theo khuôn master plan §2:

- Domain chặng (`Leg`), DTO theo `itinerary.md` §3.5, repository giả đọc fixture, giữ trạng thái trong bộ nhớ, có kịch bản rỗng, lỗi, mất mạng.
- Dòng chặng ở RD-63 (lịch đã lưu) đọc từ repository: icon phương tiện và thời gian, hoặc "chưa xác định". Chạm mở tấm "Di chuyển" (RD-58).
- Tấm "Di chuyển": hai mốc, cảnh báo trễ, ba ô số, đổi phương tiện trong 8 loại.
- Tấm "Thêm di chuyển", "Sửa di chuyển" (RD-58b, 58d), tấm chọn điểm (RD-58c), hộp chọn giờ kèm ngày (RD-58e).
- Chặng tự nhập nằm trong RD-63 thành một dòng (RD-58f); sửa, xoá kèm "Hoàn tác".

**Ngoài phạm vi:**
- Nối backend staging, `remote_leg_repository.dart`. `remoteOverrides` trỏ bản giả, ghi `// chưa có backend`.
- Menu phương tiện RD-63k (mục "Xem chặng" của menu): phiếu này cho chạm thẳng dòng chặng để mở RD-58. RD-63k làm khi viết lại RD-63.
- Mở Google Maps từ nút "Chỉ đường": cần package mở liên kết ngoài, chưa có trong danh sách đã duyệt (§11 Q3). Nút vẫn hiện, chạm báo snackbar.
- Ô "Ghi chú: số xe, số ghế…" và nhóm "Bến xe, nhà ga, sân bay": contract chưa có field (§11 Q1, Q2). Không dựng.
- Thời gian ước tính của các phương tiện chưa chọn: contract không có. Mọi dòng phương tiện chưa chọn ghi "chưa xác định" (đúng bảng Dữ liệu hiển thị của design page).
- Chặng ở màn phương án đang xem (RD-63 khi `saved = false`): contract chặng chỉ cho lịch đã lưu. Dòng "{n} phút" ở đó giữ như cũ.
- Dòng chặng ở RD-56c (danh sách chặng trên bản đồ): TASK-031 tự đọc từ dữ liệu bản đồ, không dùng repository này.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-31 (`PRD.md:528`, Must): AC-LT-31.1 → 31.4. FR-LT-32 (`PRD.md:541`, Should): AC-LT-32.1 → 32.5. R-05.1 (chỉ đổi đúng chỗ được sửa), R-05.2 (cảnh báo không chặn), R-05.5 (chặng tự nhập) |
| Feature List v1.6 | F-31 (Must), F-32 (Should) · SCR-EU-58 (`FEATURE-LIST.md:83`) |
| Userflow v1.1 | RD-63 → RD-58b "Thêm di chuyển · R-05.5" (`USERFLOW.md:243`) |
| Design | `specs/afp-design/app/pages/rd-58-di-chuyen-giua-hai-noi.md` (đọc hết): "Đi vào và đi ra", "Bố cục", "Trạng thái", "Dữ liệu hiển thị", "Tiêu chí hiển thị", mã khung RD-58, 58b → 58f. Export `specs/afp-design/app/exports/screens/rd-58-di-chuyen-giua-hai-noi.png`, `rd-58-di-chuyen-giua-hai-noi@states.png`. Prototype `spikes/design/man-58.js` (`OVER.leg58`, `OVER.move58`, `OVER.pick58`, `OVER.when58`, `ACT.save58`, `ACT.del58`). `MASTER.md` §4 `LegRow`, `BottomSheet`, §5 "Xoá một hoạt động", §6, §7 "chưa xác định", §8 định dạng giờ, quãng đường, tiền |
| Contract | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft: §1.2 (phiên bản hai cấp, idempotency), §1.4 dòng "Đổi phương tiện, thêm chặng", §2.1 (`Day.legs[]`), §2.14, §2.15, §2.16, §2.19, §3.1, §3.5, §4, §5 (hai dòng mock chặng). `Leg` giữ các field gốc của GĐ1 (`itinerary.md` §3.5 dẫn về GĐ1 §3.6) |
| Rule | 03 (feature `itinerary`, luật lớp), 04 (4 trạng thái, nhãn thiếu, không hiện 0), 08 (page spec, nhãn đúng chữ) |
| Master plan | `_MASTER-PLAN.md` §2 (khuôn dữ liệu giả), §3 (luật comment) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |

## 3. Yêu cầu chức năng

- **FR-T030-1 — Domain, DTO, repository giả.** Tạo `Leg` (`id`, `origin` `computed|manual`, `fromActivityId`, `toActivityId`, `transportMode` `TransportMode?`, `duration` và `distance` dạng giá trị kèm trạng thái biết/chưa biết, `cost` (`amountVnd?`, biết/chưa biết), `sourceIsEstimate`, `lateByMinutes?`, `requiresManualEntry`, `from`/`to` `LegEndpoint?` (`activityId` hoặc `name`), `departAt`/`arriveAt` (`date`, phút trong ngày)). `TransportMode` 8 giá trị của §3.5; giá trị lạ đọc thành `null` (README §1.1: coi như "chưa xác định"). DTO `freezed` `LegDto` đọc đúng field ở §5 của phiếu; field lạ bỏ qua. `LegRepository` (abstract, trả `Future<Result<T>>`):
  - `legBetween(tripId, LegStop from, LegStop to)` → `Leg` computed (mô phỏng đọc `Day.legs[]` của §2.1; `LegStop` = id, tên, giờ bắt đầu, giờ kết thúc, ngày).
  - `changeMode(tripId, legId, TransportMode)` → `Leg` (mô phỏng §2.14).
  - `manualLegs(tripId)` → `List<Leg>` các chặng `manual`.
  - `addManual(tripId, ManualLegInput)` → `Leg` (mô phỏng §2.15); `updateManual(tripId, legId, ManualLegInput)` → `Leg` (§2.14 chặng manual); `deleteManual(tripId, legId)` → mã hoàn tác (§2.16); `undo(tripId, token)` (§2.19).
  - `FakeLegRepository` đọc `assets/fixtures/itinerary/legs.json` qua `LegDto` → `leg_mapper.dart` (cùng đường mà bản thật sẽ đi). Giữ `itineraryVersion` riêng trong bộ nhớ, mỗi lần sửa tăng 1. Kịch bản: `mockScenarioProvider` `error`, `offline` trả `scenarioFailure`; `empty` trả `manualLegs = []` và chặng computed với `duration`, `distance`, `cost` đều chưa biết. Có `failNextWith(Failure)` để test giả lập `409`, `404`, `422`.
  - Provider `legRepositoryProvider` (mặc định ném `UnimplementedError`). Trong `data_overrides.dart`, cả `devOverridesWith` và `remoteOverridesWith` trỏ `FakeLegRepository` (tự dựng `FixtureLoader(rootBundle, …)` vì `fixtureLoaderProvider` không được override trong app), kèm `// chưa có backend`.
- **FR-T030-2 — Dòng chặng ở RD-63 và lối vào.** `DayPlanView` nhận thêm `tripId` (`String?`); `itinerary_screen.dart` truyền `trip.id.toString()`. Khi `saved = true` và có `tripId`, dòng giữa hai hoạt động liền nhau đọc `legBetween` qua state: icon theo `transportMode` và thời gian (`long(minutes)`), thiếu thì "chưa xác định"; có `lateByMinutes` thì kèm cảnh báo trễ ngắn. Dòng có vùng chạm ≥48dp, nhãn đọc "Xem chặng di chuyển", chạm mở tấm "Di chuyển". Đang tải: dòng hiện khung xương một dòng; lỗi, mất mạng: dòng ghi "chưa xác định", không chặn cả lịch. `saved = false` giữ dòng cũ.
- **FR-T030-3 — Tấm "Di chuyển" (RD-58).** Từ trên xuống đúng "Bố cục" của design page: đầu tấm "Di chuyển" + nút đóng; hai mốc "{nơi trước}" "Xong lúc {giờ}" và "{nơi sau}" "Bắt đầu {giờ}"; khi `lateByMinutes > 0`: "Tới nơi lúc {giờ}, trễ {thời gian}" (giờ tới = giờ xong nơi trước + `duration`); ba ô "Thời gian", "Quãng đường", "Chi phí" (thiếu: "chưa xác định"; `cost` biết và bằng 0: "Miễn phí"); dòng "Ước tính theo dữ liệu bản đồ" khi thời gian biết và `sourceIsEstimate`; nhóm "Trong thành phố" (Đi bộ, Xe máy, Taxi, xe công nghệ, Ô tô) và "Đi xa" (Xe khách, Tàu hoả, Tàu thuỷ, Máy bay), dòng đang chọn được tô (`aria-pressed`/`Semantics(selected)`), `transportMode = null` thì không tô dòng nào; chân tấm "Đặt giờ đi" và nút chính "Chỉ đường". Chạm một phương tiện gọi `changeMode`; trong lúc gửi các dòng tắt; xong thì vẽ lại tấm và dòng ở RD-63. Chọn Xe khách, Tàu hoả, Tàu thuỷ, Máy bay: chặng trả về `requiresManualEntry = true`, ba ô ghi "chưa xác định", nút "Đặt giờ đi" thành nút chính (AC-LT-31.4). Giờ các hoạt động không tự đổi (AC-LT-31.3). "Đặt giờ đi" mở tấm "Thêm di chuyển" điền sẵn: đi từ nơi trước, đến nơi sau, phương tiện đang chọn nếu hợp lệ cho chặng tự nhập (không thì Ô tô), khởi hành = giờ xong nơi trước, tới nơi = khởi hành + thời gian chặng (không biết thì + 60 phút).
- **FR-T030-4 — Tấm "Thêm di chuyển" / "Sửa di chuyển" (RD-58b, 58d, 58e).** Ô "Đi từ" ("Chọn điểm xuất phát" khi trống), "Đến" ("Chọn điểm đến"); "Phương tiện" là hàng chip trượt ngang, chỉ 5 loại contract nhận cho chặng `manual`: Máy bay, Tàu hoả, Xe khách, Tàu thuỷ, Ô tô (§11 Q4); mặc định Ô tô; chip đang chọn luôn thấy trọn (cuộn tới khi mở). "Khởi hành", "Tới nơi": giờ `HH:mm` kèm nhãn "Ngày {n}". Hộp chọn giờ: tiêu đề "Khởi hành" hoặc "Tới nơi", hàng chọn ngày (chuyến nhiều ngày; giờ tới chỉ chọn từ ngày khởi hành trở đi), cột giờ và phút cuộn (`CupertinoDatePicker` chế độ giờ 24h của Flutter SDK), "Huỷ", "Xong". Dời giờ đi thì giờ tới dời theo, giữ độ dài; sửa giờ tới thì giờ đi đứng yên (AC-LT-32.3). Giờ tới không sau giờ đi: "Giờ tới phải sau giờ đi", nút "Lưu lại" khoá. Khoảng đi trùng một hoạt động trong ngày: "Trùng giờ với {tên}" (chỉ cảnh báo, R-05.2). "Lưu lại" khoá khi thiếu điểm đi, điểm đến, hoặc giờ không hợp lệ. Lưu: `addManual` (thêm) hoặc `updateManual` (sửa); xong đóng tấm, RD-63 chuyển về ngày khởi hành, snackbar "Đã thêm di chuyển vào ngày {n}" hoặc "Đã lưu di chuyển". "Sửa di chuyển" có nút thùng rác "Xoá chuyến đi lại này": gọi `deleteManual`, đóng tấm, snackbar "Đã xoá di chuyển" kèm "Hoàn tác" (6 giây, MASTER §5); "Hoàn tác" gọi `undo`. Lỗi khi lưu, xoá: §7.
- **FR-T030-5 — Tấm chọn điểm (RD-58c).** Tiêu đề "Đi từ đâu?" hoặc "Đến đâu?", nút quay lại về tấm thêm, sửa. Ô "Tìm hoặc gõ tên nơi", tối đa 60 ký tự, tìm không phân biệt dấu và hoa thường. Nhóm "Trong ngày {n}" (các hoạt động của ngày đang thêm, gồm chỗ ở) và "Các ngày khác" (hoạt động các ngày còn lại); không lặp nơi đã chọn ở đầu kia; nhóm rỗng thì ẩn. Gõ tên không khớp đúng nơi nào thì đầu danh sách có dòng "Dùng “{chữ đã gõ}”". Chọn một hoạt động → `LegEndpoint(activityId)`; chọn dòng "Dùng" → `LegEndpoint(name)` (cắt khoảng trắng hai đầu).
- **FR-T030-6 — Chặng tự nhập trong RD-63 (RD-58f).** RD-63 đọc `manualLegs` qua state. Mỗi chặng `manual` thành một dòng: giờ đi ở cột trái; thẻ có icon phương tiện, "{đi từ}", "→ {đến}", dòng phụ "{phương tiện} · tới {giờ}" kèm " hôm sau" (tới ngày kế) hoặc " sau {n} ngày" (n ≥ 2), và cảnh báo "Trùng giờ với {tên}" nếu có. Vị trí: trước hoạt động đầu tiên của ngày bắt đầu từ giờ đi trở đi; không có thì cuối ngày (AC-LT-32.4). Tên đầu mút `activityId` lấy tên hoạt động đang có; không còn hoạt động đó thì "chưa xác định". Chạm dòng mở "Sửa di chuyển". Đang tải danh sách: không hiện dòng; lỗi, mất mạng: không chặn lịch, các dòng chặng tự nhập ẩn và có `AppBanner` lỗi kèm "Thử lại".

## 4. Giao diện & Trạng thái

Design page: `specs/afp-design/app/pages/rd-58-di-chuyen-giua-hai-noi.md`, export `exports/screens/rd-58-di-chuyen-giua-hai-noi.png` và `@states.png`. Đối chiếu thêm prototype `spikes/design/man-58.js` (bản chạy `?man=58`, sáu khung). Loại: tấm trượt (`showAppSheet` đang có ở `lib/core/widgets/app_widgets.dart`), không phải màn riêng. Token, component theo `MASTER.md`; component chưa có trong MASTER (ba ô số, danh sách phương tiện có thời gian, hộp giờ kèm ngày, dòng chuyến đi lại) dựng trong `presentation/` của feature, màu và chữ lấy token.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-58 | Một chặng | Hai mốc, ba ô số, hai nhóm phương tiện | Đổi phương tiện, "Đặt giờ đi", "Chỉ đường" |
| RD-58 | Trễ giờ | "Tới nơi lúc {giờ}, trễ {thời gian}" | Đổi phương tiện |
| RD-58 | Thiếu dữ liệu chặng | Ba ô "chưa xác định", ẩn "Ước tính theo dữ liệu bản đồ" | Không |
| RD-58 | Phương tiện chạy theo lịch riêng | Xe khách, Tàu hoả, Tàu thuỷ, Máy bay ghi "chưa xác định"; "Đặt giờ đi" thành nút chính | "Đặt giờ đi" |
| RD-58b | Thêm di chuyển | "Đi từ", "Đến" chưa chọn; "Lưu lại" khoá | Chọn điểm |
| RD-58c | Chọn điểm xuất phát | Ô tìm, nhóm "Trong ngày {n}", "Các ngày khác", dòng "Dùng “…”" | Chọn hoặc gõ tên |
| RD-58d | Đã điền đủ | "Lưu lại" mở | Lưu |
| RD-58e | Chọn giờ tới và ngày tới | Hộp "Tới nơi" có hàng ngày | "Xong", "Huỷ" |
| RD-58d | Giờ tới không sau giờ đi | "Giờ tới phải sau giờ đi", nút khoá | Sửa giờ |
| RD-58f | Nằm trong lịch | Dòng chuyến đi lại trong RD-63, snackbar "Đã thêm di chuyển vào ngày {n}" | Chạm để sửa |
| — | Sửa, xoá | Snackbar "Đã lưu di chuyển" hoặc "Đã xoá di chuyển" + "Hoàn tác" | Hoàn tác khi xoá |
| — | Đang tải (tấm một chặng) | Khung xương hai mốc và ba ô, chỉ hiện sau 300 ms (MASTER §6) | Không |
| — | Lỗi (tấm một chặng) | `StateView.failure`: "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" gọi lại `legBetween` |
| — | Mất mạng (tấm một chặng) | `StateView.failure` với `OfflineFailure`: "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| — | Lỗi, mất mạng khi đổi phương tiện, lưu, xoá | `AppBanner(tone: error)` trong tấm, giữ nội dung đang nhập; dòng phương tiện về như trước | "Thử lại" gửi lại đúng thao tác |
| — | Rỗng | Không có trạng thái rỗng riêng: tấm một chặng luôn có một chặng; danh sách chặng tự nhập rỗng thì RD-63 không có dòng nào (đúng khung RD-63 hiện có) | — |

Chữ dùng đúng design page: "Di chuyển", "Xong lúc {giờ}", "Bắt đầu {giờ}", "Tới nơi lúc {giờ}, trễ {thời gian}", "Thời gian", "Quãng đường", "Chi phí", "chưa xác định", "Miễn phí", "Ước tính theo dữ liệu bản đồ", "Trong thành phố", "Đi xa", "Đi bộ", "Xe máy", "Taxi, xe công nghệ", "Ô tô", "Xe khách", "Tàu hoả", "Tàu thuỷ", "Máy bay", "Đặt giờ đi", "Chỉ đường", "Thêm di chuyển", "Sửa di chuyển", "Xoá chuyến đi lại này", "Đi từ", "Chọn điểm xuất phát", "Đến", "Chọn điểm đến", "Phương tiện", "Khởi hành", "Tới nơi", "Ngày {n}", "Trùng giờ với {tên}", "Giờ tới phải sau giờ đi", "Lưu lại", "Đi từ đâu?", "Đến đâu?", "Tìm hoặc gõ tên nơi", "Trong ngày {n}", "Các ngày khác", "Dùng “{chữ đã gõ}”", "tới {giờ}", "hôm sau", "sau {n} ngày", "Đã thêm di chuyển vào ngày {n}", "Đã lưu di chuyển", "Đã xoá di chuyển", "Hoàn tác", "Huỷ", "Xong". Định dạng: giờ `08:00`, quãng đường `2,1 km`, tiền `1.250.000 đ` (`formatVnd`), thời gian `long()` đang có.

## 5. Giao diện tích hợp & Dữ liệu

Không có `remote`. Bảng dưới là phần contract mà `FakeLegRepository` mô phỏng và `LegDto` đọc. Tiền tố `/api/app/v1/itinerary`. Bản thật sau này: mọi thao tác sửa trả `ItineraryResult` (§3.1), `remote_leg_repository.dart` lấy chặng từ `itinerary.days[].legs[]` và `undo` của kết quả; DTO `Leg` dùng lại.

**Đọc chặng: `GET /itinerary/trips/{tripId}/itinerary`** (§2.1) — phần `days[].legs[]`. `Leg` (§3.5, gồm field gốc GĐ1 mà §3.5 giữ):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá chặng |
| `origin` | `computed` \| `manual` | không | Chặng tự nhập hay không |
| `fromActivityId`, `toActivityId` | UUIDv7 | có | Hai mốc của chặng computed |
| `transportMode` | `TransportMode` (8 loại §3.5) | có | Dòng được tô; `null` không tô |
| `duration` | `{ minutes, status }` | không | "Thời gian"; `status = unknown` → "chưa xác định" |
| `distance` | `{ meters, status }` | không | "Quãng đường" |
| `cost` | `{ amountVnd, status }` | không | "Chi phí"; `amountVnd = 0` biết → "Miễn phí" |
| `source` | `{ name, isEstimate, updatedAt }` | không | Dòng "Ước tính theo dữ liệu bản đồ" (đọc `isEstimate`) |
| `lateByMinutes` | integer | có | Cảnh báo trễ |
| `requiresManualEntry` | boolean | không | "Đặt giờ đi" thành nút chính |
| `from`, `to` | `LegEndpoint` `{ activityId }` \| `{ name }` | có | Chặng manual |
| `departAt`, `arriveAt` | `{ date: YYYY-MM-DD, time: HH:mm }` | có | Chặng manual; `arriveAt.date` có thể là ngày sau |

Không đọc: `scope`, `fromDestinationId`, `toDestinationId`, `routeStatus`, `source.name`, `source.updatedAt`.

**`PATCH /itinerary/trips/{tripId}/itinerary/legs/{legId}`** (§2.14), `Content-Type: application/merge-patch+json`, không `Idempotency-Key`:

| Field | Kiểu | Bắt buộc | Dùng khi |
|---|---|---|---|
| `itineraryVersion` | integer | ✔ | Mọi lần |
| `transportMode` | enum 8 loại; chặng `manual` chỉ `plane`, `train`, `coach`, `ferry`, `private_car` | khi đổi | Đổi phương tiện (RD-58), sửa chặng tự nhập |
| `from`, `to` | `LegEndpoint` | khi đổi | Chặng manual |
| `departAt`, `arriveAt` | `{ date, time }` | khi đổi | Chặng manual; `arriveAt` sau `departAt` |

Không gửi `costVnd` (màn không có ô chi phí).

**`POST /itinerary/trips/{tripId}/itinerary/legs`** (§2.15), `Idempotency-Key` bắt buộc (bản giả nhận khoá, cùng khoá trả cùng kết quả): `itineraryVersion` ✔, `transportMode` ✔, `from` ✔, `to` ✔, `departAt` ✔, `arriveAt` ✔. Response `201`.

**`DELETE /itinerary/trips/{tripId}/itinerary/legs/{legId}?itineraryVersion=`** (§2.16). Response `200` có `undo { token, expiresAt }` (§3.1).

**`POST /itinerary/trips/{tripId}/itinerary/undo`** (§2.19), `Idempotency-Key` bắt buộc: `undoToken` ✔.

Mô phỏng trong `FakeLegRepository` (comment rõ "bảng mô phỏng của bản giả, không phải luật nghiệp vụ"):
- Fixture `assets/fixtures/itinerary/legs.json`: mảng `Leg` chép từ ví dụ contract: chặng taxi đủ số (ví dụ GĐ1 mà §3.5 giữ: 25 phút, 11.800 m, 150.000 đ, `isEstimate = true`), một chặng thiếu cả ba số (`null` + `unknown`), một chặng `manual` máy bay theo ví dụ §2.15 ("Sân bay Nội Bài" → hoạt động, 22:30 → 00:40 hôm sau).
- `legBetween`: cặp hoạt động chưa có trong bộ nhớ thì dựng chặng computed từ hai mẫu computed của fixture (xen kẽ theo vị trí cặp trong ngày), thay `id`, `fromActivityId`, `toActivityId`; `lateByMinutes` = giờ xong nơi trước + phút chặng − giờ bắt đầu nơi sau nếu dương, không biết phút thì `null`.
- `changeMode`: `coach`, `train`, `plane`, `ferry` → `duration` và `cost` chưa biết, `requiresManualEntry = true` (đúng dòng mock §5). Phương tiện trong thành phố: phút = km × hệ số (Đi bộ 12, Xe máy 3, Ô tô và Taxi 2,3, theo prototype `mins56`); `distance` chưa biết thì `duration` chưa biết; Đi bộ chi phí 0 đ (biết); Xe máy chi phí chưa biết; Ô tô, Taxi giữ chi phí của mẫu. Không đổi chặng khác (R-05.1).
- `addManual`, `updateManual`: giờ tới không sau giờ đi → `422 ITINERARY_LEG_TIME_INVALID` (dòng mock §5).
- `deleteManual` giữ bản sao 30 giây; `undo` khôi phục, quá hạn → `410 ITINERARY_UNDO_EXPIRED`.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration. Chặng chỉ sống trong bộ nhớ của `FakeLegRepository` và state; tắt app là mất (đúng bản giả).

## 6. Quy tắc nghiệp vụ & Biên

- **Không tự đổi lịch** (R-05.1, AC-LT-31.3): đổi phương tiện hay thêm chặng không dời giờ hoạt động nào. Cảnh báo trễ chỉ là chữ.
- **Cảnh báo không chặn** (R-05.2): trùng giờ chỉ báo, vẫn lưu được. Chỉ chặn khi giờ tới không sau giờ đi.
- **Dữ liệu thiếu** (rule 04, AC-LT-31.1): `null` hoặc `status = unknown` ghi "chưa xác định", không ghi 0. "Miễn phí" chỉ khi `cost.status` biết và `amountVnd = 0` (MASTER §8: 0 đ chỉ khi nguồn xác nhận).
- **Phương tiện theo lịch riêng** (AC-LT-31.4): Xe khách, Tàu hoả, Tàu thuỷ, Máy bay không ước tính theo quãng đường; dẫn sang chặng tự nhập.
- **Chặng tự nhập qua đêm** (AC-LT-32.2): giờ tới kèm ngày; dòng trong lịch ghi "hôm sau" hoặc "sau {n} ngày".
- **Giờ** lưu theo giờ tại điểm đến (`HH:mm`), không đổi múi giờ.
- **Tìm không dấu**: bỏ dấu tiếng Việt (gồm đ → d) và hạ chữ thường cả hai phía trước khi so.
- **Idempotency**: `addManual` và `undo` sinh `Idempotency-Key` (UUIDv7 của `lib/core/network/uuid_v7.dart`) một lần cho mỗi lần bấm; "Thử lại" giữ nguyên khoá (rule 04).
- **Vai trò**: staging và bản giả chỉ có Chủ chuyến. `403 TRIP_NOT_EDITOR` chỉ giả lập trong test, xử lý ở §7; ẩn nút sửa theo vai trò làm cùng phiếu chuyến chung.
- **Không log** tên bến, sân bay gõ tay, tên nơi (contract §2.14, §2.15: dữ liệu của chuyến).
- **Không import chéo feature**: mọi file mới nằm trong `lib/features/itinerary/`. RD-63 đã ở cùng feature.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `ITINERARY_LEG_TIME_INVALID` | 422 (fieldError) | Giờ tới phải sau giờ đi. | Arrival must be after departure. | Dưới dòng "Tới nơi"; "Lưu lại" khoá tới khi sửa (app đã chặn trước, mã này chỉ về khi lệch giờ máy chủ) |
| `ITINERARY_LEG_ENDPOINT_INVALID` | 422 (fieldError) | Điểm đầu hoặc điểm cuối chưa hợp lệ. | Invalid start or end point. | Dưới dòng "Đi từ" hoặc "Đến" theo `field` |
| `ITINERARY_ENUM_INVALID` | 422 (fieldError) | Giá trị không có trong danh sách. | Value is not in the allowed list. | Dưới hàng phương tiện |
| `ITINERARY_LEG_NOT_FOUND` | 404 | Không tìm thấy chặng di chuyển. | Leg not found. | Snackbar `messageVi`, đóng tấm, đọc lại chặng của RD-63 |
| `ITINERARY_LEG_NOT_DELETABLE` | 422 | Chặng này do hệ thống tính, không xoá được. | This leg is computed and cannot be deleted. | Snackbar `messageVi` (app không cho xoá chặng computed, mã này không nên xảy ra) |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. (GĐ1 `itinerary-api.md` §4.1, `itinerary.md` §4 dẫn) | The itinerary was changed on another device. Please reload. | Hộp thoại `messageVi` + "Tải lại": đọc lại chặng, giữ tấm đang mở với dữ liệu mới, không ghi đè (MASTER §5) |
| `ITINERARY_UNDO_EXPIRED` | 410 | Đã quá thời gian hoàn tác. | The undo window has passed. | Snackbar `messageVi`, bỏ nút |
| `ITINERARY_UNDO_CONFLICT` | 409 | Không hoàn tác được vì lịch đã đổi tiếp. | Cannot undo because the itinerary changed since. | Snackbar `messageVi`, giữ lịch |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Snackbar `messageVi`, đóng tấm |
| Mất mạng (`OfflineFailure`) | — | — | — | Tải chặng: trạng thái mất mạng + "Thử lại". Đổi, lưu, xoá: banner + "Thử lại", giữ nội dung |
| 5xx, body lạ (`ServerFailure`) | 5xx | — | — | Như trên với câu lỗi chung; không lộ body |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho tấm một chặng (rỗng không áp, ghi ở §4); vùng chạm ≥48dp cho dòng chặng, dòng phương tiện, chip; cỡ chữ 130% không vỡ ba ô số (cho xuống dòng); dòng phương tiện có nhãn đọc gồm tên và trạng thái chọn.
- MASTER §6: khung xương chỉ hiện sau 300 ms.
- Coverage dòng ≥70% toàn hệ (rule 02); `FakeLegRepository` và `leg_mapper.dart` ≥85% vì chứa toàn bộ luật hiển thị thiếu dữ liệu.
- Không thêm package, không thêm quyền máy.

## 9. Acceptance Criteria (EARS)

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

## 10. Test Cases

Test mới theo TDD (`test(TASK-030)` đỏ trước `feat(TASK-030)`, trừ khi `00-authority` §B). Giữ nguyên expected của test cũ (hard rule #3). `test/itinerary_flow_test.dart` đang mở lịch đã lưu: dòng "{n} phút" đổi nguồn có thể làm đỏ case nào tìm đúng chữ đó; khi ấy chỉ sửa phần dựng test (`ProviderScope` với `FakeLegRepository`), không sửa expected; mâu thuẫn với AC thì dừng, hỏi Sang.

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

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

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

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/leg.dart` — tạo mới (`Leg`, `LegEndpoint`, `LegStop`, `ManualLegInput`, `TransportMode`)
- `lib/features/itinerary/domain/leg_repository.dart` — tạo mới
- `lib/features/itinerary/data/dto/leg_dto.dart` — tạo mới
- `lib/features/itinerary/data/dto/leg_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/itinerary/data/dto/leg_dto.g.dart` — tạo mới (sinh)
- `lib/features/itinerary/data/leg_mapper.dart` — tạo mới
- `lib/features/itinerary/data/fake_leg_repository.dart` — tạo mới
- `lib/features/itinerary/data/leg_repository_provider.dart` — tạo mới
- `lib/features/itinerary/state/leg_controller.dart` — tạo mới (chặng giữa hai hoạt động, chặng tự nhập của chuyến, thao tác đổi, lưu, xoá, hoàn tác)
- `lib/features/itinerary/presentation/leg_sheet.dart` — tạo mới (RD-58)
- `lib/features/itinerary/presentation/move_sheet.dart` — tạo mới (RD-58b, 58d, hộp giờ RD-58e)
- `lib/features/itinerary/presentation/move_point_picker.dart` — tạo mới (RD-58c)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (tham số `tripId`, dòng chặng đọc repository, dòng chặng tự nhập RD-58f)
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (truyền `tripId`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `assets/fixtures/itinerary/legs.json` — tạo mới
- `pubspec.yaml` — sửa (dòng asset `assets/fixtures/itinerary/`, bỏ qua nếu TASK-028 đã thêm)
- `test/features/itinerary/leg_dto_test.dart` — tạo mới (TC-01)
- `test/features/itinerary/fake_leg_repository_test.dart` — tạo mới (TC-02 → TC-07)
- `test/features/itinerary/leg_sheet_test.dart` — tạo mới (TC-08 → TC-11, TC-19, TC-20)
- `test/features/itinerary/move_sheet_test.dart` — tạo mới (TC-12 → TC-18)

Tổng 22 file, trong trần 24. Hai file sinh ra từ `dart run build_runner build`. Kiểm fixture nằm trong `leg_dto_test.dart`, kiểm override nằm trong `fake_leg_repository_test.dart`; phiếu không sửa file test chung về fixture và override của các phiếu khác.
