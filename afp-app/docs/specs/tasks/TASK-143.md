# TASK-143: RD-56 — Bản đồ chuyến đi theo giao diện OnDetour: thẻ nổi trên ghim, hai nút ngang hàng, chế độ tối

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-031-ban-do-chuyen-di (3/4): TASK-031 seam `lib/core/map/` và Vietmap → TASK-086 màn RD-56 đọc staging → **TASK-143 làm lại giao diện, thêm chế độ tối** → TASK-087 danh sách chặng (thứ tự đề xuất ở §11 Q3, nên TASK-087 thành 4/4). Header của TASK-031, 086, 087 đã sửa thành (x/4) cùng PR spec này (Sang chốt thứ tự ở Q3).
**Dependencies**: TASK-086 (blocks, đã merge, PR #121) — màn, tấm dưới, `TripMapScreen` · TASK-087 (file) — cùng sửa `lib/features/map/presentation/trip_map_screen.dart`, `trip_map_sheet.dart`; TASK-087 chưa có mã ở `main` (27/12), xem §11 Q3 · TASK-107 (file) — cùng sửa seam `lib/core/map/` (`app_map.dart`, `map_types.dart`, `vietmap_app_map.dart`); chưa có mã ở `main` · `route-api.md` v0.2, `itinerary-api.md` v0.13 (contract, đã ký; **không đọc thêm field nào**).
**Parallel**: no — `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-143` (27/12, sau khi bỏ ba file l10n khỏi §12) ra: (a) với phiếu chưa có mã ở `main`: `trip_map_screen.dart`, `trip_map_sheet.dart` (TASK-087); `lib/core/map/app_map.dart`, `map_types.dart`, `vietmap_app_map.dart`, `test/support/recording_app_map.dart`, `test/core/map/app_map_test.dart` (TASK-107, cùng sửa seam); (b) `lib/core/design_system/tokens/app_icons.dart` chung với TASK-052, 086, 089, 099, 119, 125, 138 (thêm icon, đã/đang merge theo thứ tự); (c) các file còn lại trùng với TASK-031 và TASK-086 đã merge. Làm lần lượt, rebase trước khi mở PR.
**Trạng thái**: Nháp 27/12/2026. Đổi số từ 142 sang 143 ngày 27/12 vì TASK-142 (RD-57 ảnh, PR #177) merge vào `main` trước; mọi chữ "TASK-142" trong phiếu này là số cũ của chính nó và đã đổi hết. Cỡ M: 15 file ở §12 (trên mốc 12 của rule 11, dưới trần 24 của `task-write`, như TASK-086 và 125), 0 endpoint, 1 màn. `/task-review` độc lập 27/12: lần 1 NEEDS-FIX, lần 2 NEEDS-FIX nhẹ (chỉ sửa chữ); lần 3 (27/12): chỉ còn chữ cũ chưa gỡ, đã gỡ; người chấm nói sửa xong là PASS và không soát lại nếu chỉ sửa chữ. Chưa có lần chấm thứ tư. Nguồn: Sang chốt 27/12 "Sửa lại UI Map cho anh đẹp hơn như ondetour", đổi cả bố cục, sáng/tối theo công tắc "Giao diện tối" ở Cài đặt (RD-39d). Spec đã duyệt: travel-spec PR #170 (`8c28d1a`) và PR #175 (chữ "theo công tắc trong app").

## 1. Mục đích & Phạm vi

Màn Bản đồ chuyến đi (RD-56) đang theo bản vẽ cũ: ghim tròn, tên dưới ghim, tuyến một nét, tấm dưới có một nút chính, chỉ có bản sáng. Phiếu này đưa màn về bản vẽ mới ở `pages/rd-56-ban-do-chuyen-di.md` (đã sửa 27/12): thẻ nổi trên ghim đang chọn, tuyến có viền, tấm dưới hai nút viền ngang hàng, và bản tối theo công tắc "Giao diện tối" của app. Không đổi dữ liệu, contract, hay hành vi chọn nơi, đổi ngày.

**Trong phạm vi**
- Ba màu bản đồ mới (`map-on-day`, `map-ring`, `map-casing`) cho sáng và tối ở lớp `AppMapColors`; màu ngày giữ ở `AppColors.mapDay` (§11 Q1).
- Kiểu bản đồ tối của Vietmap (`dm`, "SEA Map Dark") khi công tắc tối bật; kiểu `tm` khi tắt.
- Thẻ nổi trên ghim đang chọn; ghim có viền trắng (sáng) hoặc viền sáng (tối); tuyến có viền.
- Tấm dưới: hai nút `AppButton` viền ngang hàng "Xem chi tiết" (biểu tượng liên kết ra) và "Chỉ đường" (biểu tượng mũi tên điều hướng), bỏ nút chính.
- Vùng "thấy rõ" của camera chừa 70dp phía trên ghim cho thẻ nổi.
- RD-56f (bản tối) và các khung RD-56, 56b, 56d còn lại hiển thị đúng bản vẽ mới.

**Ngoài phạm vi**
- Dải ảnh có ảnh ló và địa chỉ thật của nơi. Contract **có** hai thứ này: `Activity.place` là `Place` (`itinerary-api.md` §3.4), `Place.address` từ `place-api.md` v0.2 và `Place.coverPhoto` từ v0.4 (§3.1). Nhưng `TripMapStop` của TASK-086 chưa đọc chúng, và ảnh phải kèm dòng ghi công (CR-014, TASK-138). Đọc thêm hai field là đổi DTO, mapper, model và thêm tải ảnh, nên tách thành phiếu riêng sau TASK-138 (§11 Q2). Phiếu này giữ dòng địa chỉ như TASK-086: tên điểm đến của chuyến, và không vẽ dải ảnh.
- Danh sách chặng, "Không định vị được": TASK-087 (RD-56c, 56e).
- Đổi cơ chế chọn sáng/tối của app, công tắc ở Cài đặt (RD-39d), `AppTheme`. Công tắc `LaunchStore.darkMode` đã có, phiếu này chỉ đọc.
- Nút "Chỉ đường" mở Google Maps: giữ snackbar "Chỉ đường sẽ có ở bản sau." (Sang chốt 24/12, TASK-086).
- Bản tối của màu ngày dùng ở màn khác (RD-63 và các màn đang đọc `AppColors.mapDay`): xem §11 Q1.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-35 (Must), AC-LT-35.1, 35.2, 35.4. Phiếu này không đổi hành vi, chỉ đổi cách hiện |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 · F-11 (SCR-EU-39: 39c, 39d, công tắc Giao diện tối) |
| USERFLOW v1.2 | RD-63 → RD-56 (`USERFLOW.md:247`) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md`: "Bố cục", "Sáng, tối", "Trạng thái", "Tiêu chí hiển thị", khung RD-56, 56b, 56d, 56f · export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di.png` (720×1560 @2x) và `rd-56-ban-do-chuyen-di@states.png` · `MASTER.md` §3.1 (token `color.map-*`), §3.1b (bản tối), §4 `MapView`, `DayTabs`, `Button`, §9 |
| Contract CONSUME | Không đổi. Dữ liệu đọc qua `TripMap`, `TripMapStop` của TASK-086 (`route-api.md` v0.2 §2.1, `itinerary-api.md` v0.13 §2.7) |
| ADR | ADR-E05 (bản đồ hiển thị, Vietmap) |
| Rule | 03 luật 2, 4 (SDK chỉ ở seam `lib/core/map/`) · 04 · 08 (token lấy từ MASTER) · 09 |
| Chain | TASK-031 seam · TASK-086 màn · TASK-087 danh sách chặng (cùng file, §11 Q3) |

## 3. Yêu cầu chức năng

**FR-T143-1: Token màu bản đồ, sáng và tối.**
- Lớp mới `AppMapColors` (`lib/core/design_system/tokens/app_map_colors.dart`) giữ ba màu `mapOnDay`, `mapRing`, `mapCasing`, có `AppMapColors.of(Brightness)`. Không thêm vào `AppColorPalette`: `test/core/design_system/brand_pending_label_test.dart` (TASK-001 TC-09) đòi đúng 18 màu đơn mỗi bảng, đổi số đó là đổi giá trị test (hard rule 3). Sáng: `#FFFFFF`, `#FFFFFF`, `#FFFFFF`. Tối: `#0B1828`, `#EEF4FB`, `#0B1828` (MASTER §3.1, §3.1b). Màn lấy `Brightness` từ `Theme.of(context)`.
- Màu ngày của bản tối: xem §11 Q1. Sang chốt (Q1): giữ nguyên `AppColorPalette.dark.mapDay` hiện có, không đổi.
- Số trên ghim dùng `mapOnDay`; không dùng `onPrimary` như hiện nay. Màu ngày vẫn đọc từ `AppColors.mapDay`.

**FR-T143-2: Kiểu bản đồ theo công tắc tối.**
- `AppMap` nhận `dark` (bool, mặc định `false`) và chuyển xuống `AppMapPlatformArgs.dark` (`lib/core/map/app_map.dart:31`) cho `vietmap_app_map.dart`; `RecordingAppMap` ghi lại giá trị này. Màn đọc `dark` từ `Theme.of(context).brightness == Brightness.dark` (cùng nguồn với `AppTheme`, do `themeMode` đặt từ `LaunchStore.darkMode`); không đọc `MediaQuery.platformBrightness`.
- `vietmapStyleUrl(key, {dark})` trả `…/styles/dm/style.json?apikey=…` khi `dark`, `…/styles/tm/…` khi không. Hằng số địa chỉ vẫn ở một nơi (`map_probe.dart`).
- `dark` đổi lúc bản đồ đang chạy: dựng lại bản đồ (key theo `dark`), giữ ngày và nơi đang chọn, gọi `fitAll` một lần ở `onReady` như FR-T086-2. Công tắc nằm ở Cài đặt nên trường hợp này hiếm; vẫn phải không treo.
- Kiểu `dm` đã thử 27/12 với khoá hiện tại: HTTP 200, tên "SEA Map Dark", 193 lớp. Bước dò khoá (`map_probe`) giữ nguyên, vẫn dò ô `tm`.

**FR-T143-3: Ghim và thẻ nổi.**
- `MapPin` thêm hai trường tuỳ chọn cho thẻ nổi: `calloutSubtitle` (địa chỉ, hai phần đầu) và `calloutMeta` ("Ngày {n} · {thứ, ngày}"). Chỉ ghim `selected = true` có thẻ khi cả hai trường khác null; `==` và `hashCode` gồm hai trường mới.
- `MapPinMarker` của ghim đang chọn vẽ thẻ ngay trên ghim: tên, `calloutSubtitle`, `calloutMeta`; viền theo màu ngày (`mapDay`), nền `surface`, chữ theo token. Thẻ **không nhận chạm** (`IgnorePointer`) và không che thanh trên. Ghim chưa chọn: tên dưới ghim như hiện nay.
- Ghim: nền màu ngày, số `mapOnDay`, viền `mapRing` 3 px; ghim đang chọn lớn hơn ghim thường như hiện nay.
- Màn dựng `calloutSubtitle` từ tên điểm đến của chuyến (như dòng địa chỉ ở TASK-086), cắt còn hai phần đầu nếu tên có dấu phẩy; `calloutMeta` giống dòng "Ngày {n} · {thứ, ngày}" của thẻ ở tấm dưới (bỏ phần giờ).
- Thẻ nổi nằm trong `ExcludeSemantics`: nhãn ghim giữ nguyên `mapPinSemantics` hiện có ("Điểm {label}, {title}", `app_map.dart:293`), không đổi chuỗi, không đổi `TC-54` của `test/core/map/app_map_test.dart`. Thẻ nổi lặp lại tên và ngày đã có ở thẻ tấm dưới nên không cần đọc riêng.
- Vẽ thẻ: `Marker` của ghim đang chọn lớn hơn 48×48 (rộng bằng thẻ, cao bằng ghim cộng thẻ), tâm ghim đúng điểm neo như ghim thường (ghim thường là vòng tròn ở giữa `Marker` 48×48, mặc định `alignment: Alignment.center`; khi `Marker` cao hơn để chứa thẻ thì đặt lại `alignment` hoặc dịch thẻ ra ngoài vùng ghim, để ghim không lệch xuống). Thẻ canh giữa ghim; ghim sát mép trái hoặc phải thì thẻ dịch vào trong cho khỏi tràn khỏi màn, ghim không dịch (§6). Kỹ thuật vẽ chọn lúc làm, kiểm bằng TC-15.

**FR-T143-4: Tuyến có viền.** `vietmap_app_map.dart` vẽ mỗi tuyến hai nét: nét dưới màu `mapCasing` rộng 9, nét trên màu ngày rộng 5. Phần dựng danh sách nét tách thành hàm thuần `buildRoutePolylines` (cùng file, không phụ thuộc SDK) để kiểm bằng TC-17; việc gọi SDK vẽ thật kiểm tay trên máy. Chỉ vẽ đoạn có `routePoints`, như TASK-086. Thứ tự vẽ giữ để mọi viền nằm dưới mọi nét màu.

**FR-T143-5: Tấm dưới.**
- Hai nút ngang hàng, chia đều bề ngang, cùng bậc, dùng `AppButton` biến thể `secondary` có sẵn (`lib/core/widgets/app_button.dart`, có tham số `icon`), mỗi nút có biểu tượng đứng trước chữ: "Xem chi tiết" (`arrow-square-out`), "Chỉ đường" (`navigation-arrow`). Bỏ nút chính. Không có chuỗi mới: hai nhãn, snackbar và dòng ngày đã có ở `app_vi.arb`.
- "Xem chi tiết" gọi `onOpenActivity(activityId)`; "Chỉ đường" khoá khi nơi không có toạ độ, chạm hiện snackbar cũ. Hành vi không đổi so với TASK-086.
- Vùng chạm ≥ 48dp; ở cỡ chữ 130% hai nút xuống hai dòng, chữ không bị cắt.
- Nền tấm, chữ, viền theo token: tối tự đúng khi `AppColors` đã chuyển.
- Giữ "Nơi trước", "Nơi sau" và vuốt ngang tấm (không có dải ảnh nên không cần phân biệt vùng vuốt).

**FR-T143-6: Camera chừa chỗ cho thẻ nổi.** Seam `AppMapController` không đổi. `TripMapScreen._ensureVisible` truyền `MapInsets(top: insets.top + 70, bottom: insets.bottom)` cho `isVisible` và `ensureVisible` khi chọn nơi, nghĩa là ghim cách mép trên vùng thấy rõ (đã trừ thanh trên và hàng ngày) dưới 70dp thì coi là bị che và bản đồ lướt xuống. Mọi quy tắc khác của FR-T086-2, FR-T086-3 giữ nguyên.

## 4. Giao diện & Trạng thái

Design page `pages/rd-56-ban-do-chuyen-di.md`, export `exports/screens/rd-56-ban-do-chuyen-di.png`. Token từ `AppColors`, `AppRadius`, `AppSpace`, `AppShadows`; không chép mã màu từ ảnh. Icon thêm vào `AppIcons` cùng bộ Phosphor.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56 | Các nơi trong ngày | Ghim viền sáng, tuyến có viền, thẻ nổi trên ghim đang chọn; tấm dưới một nơi với hai nút ngang hàng | Đổi nơi |
| RD-56b | Nơi khác được chọn | Thẻ nổi và ghim đổi theo | "Nơi trước", "Nơi sau", vuốt ngang |
| RD-56d | Cả chuyến | "Tất cả"; ghim mọi ngày, số "{ngày}·{thứ tự}" | Chọn ngày |
| RD-56f | Giao diện tối | Cùng nội dung RD-56; bản đồ kiểu `dm`; màu theo MASTER §3.1b | Như RD-56 |
| — | Đang tải, rỗng, lỗi, mất mạng, không có bản đồ, không nơi nào định vị được | Giữ nguyên TASK-086 §4; màu theo token nên tự đổi ở bản tối | Như TASK-086 |

Trợ năng: thẻ nổi không đọc riêng, nhãn ghim giữ nguyên (FR-T143-3); hai nút có nhãn chữ nên không cần nhãn riêng cho biểu tượng (`ExcludeSemantics` cho icon); bản tối: chữ trên mọi nền đạt 4,5:1, viền và icon 3:1 (§8); bản sáng giữ như TASK-086, các cặp lệch có từ trước ghi ở §11 Q1.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint mới, không đổi request hay response. Dữ liệu đọc qua `TripMap` của TASK-086. Địa chỉ ở thẻ nổi lấy từ tên điểm đến của chuyến (đã có ở `TripMapScreen.title`), vì `TripMapStop` chưa đọc `Place.address` (contract có field này; xem §1 ngoài phạm vi và §11 Q2).

Địa chỉ khoá bản đồ Vietmap là cấu hình, không phải API Backend (ngoại lệ ADR-E05). Kiểu `dm` dùng cùng khoá với `tm`.

## 5b. Data model & Migration

n/a: không lưu cục bộ, không có model dữ liệu máy chủ mới. `MapPin` là kiểu hiển thị trong seam.

## 6. Quy tắc nghiệp vụ & Biên

- Công tắc tối đổi khi màn đang mở: dựng lại bản đồ với kiểu mới, giữ ngày và nơi đang chọn (FR-T143-2). Thẻ nổi và tuyến vẽ lại sau khi kiểu nạp xong.
- Kiểu tối tải lỗi (mạng, khoá bị từ chối): đi đường "Không có bản đồ" của TASK-031, không quay về kiểu sáng.
- Tên nơi hoặc tên điểm đến dài: thẻ nổi cắt ở hai dòng tên, một dòng địa chỉ, một dòng ngày; không tràn ra ngoài khung bản đồ ở hai mép. Thẻ có `maxWidth` ≈ 70% bề ngang màn.
- Ghim sát mép phải hoặc trái: thẻ giữ nguyên bề ngang, được dịch vào trong khung (không dịch ghim); kiểm bằng TC-15.
- `calloutSubtitle` hoặc `calloutMeta` null: không vẽ thẻ, chỉ ghim.
- Chạm thẻ nổi: không có tác dụng (thẻ không nhận chạm; chạm vào ghim bên dưới vẫn ăn).
- "Tất cả": thẻ nổi vẫn hiện cho ghim đang chọn, `calloutMeta` ghi ngày của nơi đó.

## 7. Xử lý lỗi

Không có mã lỗi mới. Lỗi dữ liệu (`ITINERARY_NOT_FOUND`, mất mạng, lỗi máy chủ) và lỗi bản đồ nền giữ nguyên TASK-086 §7 và TASK-031.

## 8. NFR liên quan

- NFR trợ năng (rule 04): vùng chạm ≥ 48dp; chữ hệ thống 130% không vỡ thẻ nổi, tấm dưới, hai nút.
- Tương phản (MASTER §3.1, §3.1b): chữ 4,5:1, viền và icon 3:1; màu ngày với nền bản đồ tối ≥ 3:1 cho ghim và tuyến. Phiếu này kiểm bản tối bằng TC-14; bản sáng không kiểm vì bảng màu ngày sáng trong code đã lệch từ trước (§11 Q1). `test/core/design_system/contrast_test.dart` thêm cặp bản tối: `mapOnDay` trên từng `mapDay` (≥ 4,5:1 cho số), `mapDay` trên nền bản đồ tối (≥ 3:1).
- Hiệu năng: không thêm lần gọi mạng; thẻ nổi chỉ dựng cho một ghim.
- Quyền riêng tư: không log toạ độ, tên nơi, khoá bản đồ (quy tắc TASK-031 giữ nguyên).

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN công tắc "Giao diện tối" đang bật và người dùng mở RD-56 THE SYSTEM SHALL tải kiểu bản đồ tối Vietmap (`dm`) và vẽ tấm dưới, thanh trên, hàng ngày bằng bảng màu tối.
- AC-2: WHEN công tắc đang tắt THE SYSTEM SHALL tải kiểu `tm` và dùng bảng màu sáng, không đổi so với bản đang chạy.
- AC-3: WHEN một nơi có toạ độ được chọn THE SYSTEM SHALL hiện thẻ nổi ngay trên ghim: tên nơi, địa chỉ (hai phần đầu), "Ngày {n} · {thứ, ngày}", viền theo màu ngày.
- AC-4: WHILE thẻ nổi đang hiện THE SYSTEM SHALL để chạm đi xuyên thẻ tới bản đồ, và không đọc thẻ nổi riêng cho trình đọc màn hình (nhãn ghim giữ nguyên).
- AC-5: WHEN tấm dưới hiện một nơi THE SYSTEM SHALL hiện "Xem chi tiết" và "Chỉ đường" ngang hàng, cùng bậc, mỗi nút có biểu tượng, và không có nút chính.
- AC-6: IF nơi đang chọn không có toạ độ THEN THE SYSTEM SHALL khoá "Chỉ đường", không vẽ thẻ nổi, và vẫn hiện "Xem chi tiết".
- AC-7: WHEN người dùng chọn một nơi có toạ độ THE SYSTEM SHALL kiểm "thấy rõ" với vùng thấp hơn mép trên thêm 70dp, và lướt bản đồ nếu ghim cách mép trên vùng đó dưới 70dp.
- AC-8: WHEN `AppMap` đang chạy và công tắc đổi THE SYSTEM SHALL dựng lại bản đồ với kiểu mới, giữ ngày và nơi đang chọn.
- AC-9: WHILE tuyến được vẽ THE SYSTEM SHALL vẽ viền `mapCasing` rộng hơn dưới nét màu ngày; đoạn không có tuyến không được vẽ đường thẳng thay.

## 10. Test Cases

Cỡ M: `test(TASK-143)` đỏ trước, `feat(TASK-143)` xanh sau, được gộp một commit (rule 11) nhưng phải thấy đỏ trước. Widget test dùng `test/support/recording_app_map.dart`; dữ liệu mẫu `test/support/trip_map_sample.dart` (TASK-086).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `vietmapStyleUrl('k', dark: false)` và `dark: true` | Đường dẫn chứa `/styles/tm/style.json` rồi `/styles/dm/style.json`; cả hai kèm `apikey=k` | — |
| TC-02 | `AppMapColors.of(Brightness.dark)` và `of(Brightness.light)`, đọc `mapOnDay`, `mapRing`, `mapCasing` | Tối: `#0B1828`, `#EEF4FB`, `#0B1828`. Sáng: ba giá trị `#FFFFFF` | — |
| TC-03 | `MapPin` có và không có `calloutSubtitle`, `calloutMeta` | `==` khác khi trường khác; `hashCode` đổi; cả hai null thì không có thẻ | — |
| TC-04 | Widget `MapPinMarker` đang chọn, đủ ba dòng chữ | Thấy tên, địa chỉ, "Ngày 1 · …"; thẻ nằm trong `IgnorePointer` và `ExcludeSemantics`; nhãn ghim vẫn `contains('Điểm 1')` (TC-54 của TASK-031 không đổi) | — |
| TC-05 | Widget `MapPinMarker` chưa chọn | Không có thẻ; tên dưới ghim như cũ | — |
| TC-06 | Widget RD-56 ngày 1, bản sáng | Ghim "1", "2", "4"; ghim 1 có thẻ nổi; tấm dưới có hai `AppButton` "Xem chi tiết" và "Chỉ đường" cùng biến thể `secondary`, cùng `Row`, cùng cao; không có `AppButton` biến thể `primary` trong tấm dưới | SP-05 (FL-17, đã có ở TEST_PLAN) |
| TC-07 | Widget RD-56 trong `Theme` tối (`AppColors.apply(dark)`) | `RecordingAppMap` nhận `dark = true` qua `AppMapPlatformArgs.dark`; tấm dưới nền `AppColors.surface` bản tối | SP-05 |
| TC-08 | Chọn "Quán D" (không toạ độ) | Không có thẻ nổi; "Chỉ đường" khoá; "Xem chi tiết" bật | — |
| TC-09 | Chạm "Xem chi tiết" và "Chỉ đường" | `onOpenActivity` nhận đúng `activityId`; snackbar "Chỉ đường sẽ có ở bản sau." | — |
| TC-10 | Chọn nơi kế tiếp ở RD-56 với `RecordingMapController` ghi lại `insets` của `isVisible` và `ensureVisible` (bản giả được sửa để ghi và để đặt kết quả `isVisible`) | `insets.top` truyền vào bằng `insets.top` của màn cộng 70; khi `isVisible` trả `false` thì `ensureVisible` được gọi một lần, khi `true` thì không | — |
| TC-11 | Đổi `dark` của `AppMap` trong lúc đang chạy (`RecordingAppMap`) | Bản đồ dựng lại một lần, `onReady` được gọi, `fitAll` gọi một lần, ngày và nơi đang chọn không đổi | — |
| TC-12 | Cỡ chữ 130% ở bản sáng và tối | Không có `RenderFlex overflow`; hai nút xuống hai dòng, chữ không cắt | — |
| TC-13 | Bốn trạng thái (tải, rỗng, lỗi, mất mạng) ở bản tối | Mỗi trạng thái dựng được; `StateView` dùng màu bản tối | — |
| TC-14 | Tương phản bản tối: `AppMapColors.of(Brightness.dark).mapOnDay` trên từng màu trong `AppColorPalette.dark.mapDay` (14 màu); `AppColorPalette.dark.mapDay` trên nền bản đồ tối `#101C2C` | Số trên ghim ≥ 4,5:1; màu ngày trên nền ≥ 3:1. Bản sáng không kiểm ở phiếu này (xem Q1, màu sáng đã lệch từ trước) | — |
| TC-15 | Widget ghim đang chọn sát mép trái rồi mép phải, tên dài (> 40 ký tự) | Hình chữ nhật của thẻ nằm trọn trong màn; tên cắt ở hai dòng; ghim không dịch | — |
| TC-16 | `AppMap` với `dark = true`, kiểu không nạp xong (không có `onStyleLoaded` trong 15 giây, như `map_probe.dart` mô tả: SDK không báo lỗi tải) | Hiện "Không tải được bản đồ." và nút "Thử lại" như TASK-031; "Thử lại" dựng lại với `dark = true`, không quay về kiểu `tm` | — |
| TC-17 | `buildRoutePolylines` với hai tuyến (ngày 1, ngày 2) và một đoạn không có điểm | Bốn nét: mỗi tuyến một nét `mapCasing` rộng 9 đứng trước mọi nét màu ngày rộng 5; đoạn không có điểm không tạo nét; màu theo `colorIndex` | — |

## 11. Giả định & Câu hỏi mở

**Sang chốt 27/12/2026:** làm lại RD-56 theo OnDetour, đổi cả bố cục; sáng/tối theo công tắc "Giao diện tối" ở Cài đặt, không theo hệ thống. Vết: `docs/progress/journal/2026-12-27-rd-56-ban-do-toi-ondetour.md`.

**Sang chốt 27/12/2026 (lượt sau, ba điểm):** (Q1) giữ bộ màu ngày bản tối đang có trong app, không đổi theo MASTER §3.1b · (Q2) tách ảnh và địa chỉ thật sang phiếu riêng sau TASK-138; phiếu này giữ tên điểm đến làm địa chỉ, chưa có dải ảnh · (Q3) làm TASK-143 trước TASK-087. Header chain của TASK-031, 086, 087 đã sửa cùng PR này.

- **Q1, màu ngày (đã chốt: đường 1):** bản tối: `AppColorPalette.dark.mapDay` hiện có 14 màu; bảy màu đầu khác `map-day-1..7` ở MASTER §3.1b (code `#7FB2F2 #FF8A80 #6FD69C #D3A6F0 #FFB86B #6FD3E0 #FF9EC4`; MASTER `#6FB0FF #FF9B6B #5FD79B #C79BFF #FF8EC0 #4FD6E8 #E6C04A`). Màu ngày dùng cả ở màn khác. Đường 1: giữ bộ trong code. Đường 2: đổi sang MASTER, đổi màu ngày ở mọi màn bản tối. Đo 27/12: bộ trong code trên nền bản đồ tối `#101C2C` đạt 7,5:1 đến 12,2:1 và số `#0B1828` trên chúng từ 7,8:1, nên đạt ngưỡng ở TC-14. Sang chốt đường 1. Bản sáng: bảng trong code lệch MASTER §3.1 (vd `#1565C0` so với `#0862D2`) và số trắng trên ba màu (`#EF6C00` 3,08:1, `#558B2F` 4,10:1, `#9E9D24` 2,88:1) dưới 4,5:1; có từ trước phiếu này, không sửa ở đây, cần phiếu hoặc quyết định riêng (kể cả đổi `onPrimary` số trên ghim sáng). Nguồn: `lib/core/design_system/tokens/app_colors.dart:71,109`, MASTER §3.1, §3.1b.
- **Q2, ảnh và địa chỉ thật (đã chốt: đường b, tách phiếu):** contract đã có `Place.address` (v0.2) và `Place.coverPhoto` (v0.4) trong `Activity.place` mà TASK-086 đã đọc (nó lấy `rating` từ cùng `Place`); sửa lại điều ghi sai ở bản nháp đầu. Hai đường: (a) làm ở phiếu này, cần thêm DTO, mapper, model, tải ảnh và dòng ghi công, chừng 10 file nữa và có thể thành cỡ L; (b) tách phiếu riêng sau TASK-138 (đã có dải ảnh và tấm "Thông tin ảnh"), phiếu này giữ "tên điểm đến" làm địa chỉ. Sang chốt (b), để không làm trùng việc của TASK-138. Nguồn: `place-api.md:131,134`, `itinerary-api.md` §3.4. Dải ảnh ở bản vẽ chưa hiện cho tới khi có phiếu đó. Staging đã trả hai field chưa: chưa kiểm.
- **Q3, thứ tự với TASK-087 (đã chốt: 143 trước):** cả hai sửa `trip_map_screen.dart`, `trip_map_sheet.dart`. TASK-087 chưa có mã ở `main`. Sang chốt làm TASK-143 trước (nhỏ hơn, dựng nền màu và thẻ nổi), TASK-087 rebase lên sau.
- **Q4, hai nút không có nút chính:** khác MASTER `Button` (một nút chính mỗi màn); đã ghi ở page spec (PR #170). Không cần chốt lại.
- **Q5, biểu tượng:** `arrow-square-out` và `navigation-arrow` của Phosphor chưa có trong `AppIcons`; thêm khi làm (cùng bộ, không thêm package).
- **Giả định:** tên điểm đến có dấu phẩy thì thẻ nổi cắt còn hai phần đầu; không có dấu phẩy thì giữ nguyên.

**Handoff cho backend:** không có. (Ghi chú "handoff địa chỉ, ảnh" ở TASK-086 §11 đã lỗi thời vì contract có hai field này.)

## 12. Files to Create/Modify

- `lib/core/design_system/tokens/app_map_colors.dart` — tạo mới
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/core/map/map_types.dart` — sửa
- `lib/core/map/map_probe.dart` — sửa
- `lib/core/map/app_map.dart` — sửa
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/features/map/presentation/trip_map_screen.dart` — sửa
- `lib/features/map/presentation/trip_map_sheet.dart` — sửa
- `test/support/recording_app_map.dart` — sửa
- `test/core/map/map_types_test.dart` — sửa
- `test/core/map/map_probe_test.dart` — sửa
- `test/core/map/app_map_test.dart` — sửa
- `test/core/design_system/contrast_test.dart` — sửa
- `test/core/design_system/app_map_colors_test.dart` — tạo mới
- `test/features/map/trip_map_screen_test.dart` — sửa
