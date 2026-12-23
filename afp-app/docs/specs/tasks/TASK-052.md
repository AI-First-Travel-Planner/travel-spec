# TASK-052: RD-63 — Lịch từng ngày theo artboard: ảnh bìa, tab, dòng hoạt động có chặng thật, nút cộng nổi

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-051 (blocks, đã merge): RD-63 nhánh server, `RemoteItineraryRepository`, `itinerary_plan_days.dart` · `itinerary-api.md` v0.11 §2.7, §3.3, §3.6 (contract, đã ghim, backend đã trả `Day.legs[]`) · TASK-030, TASK-031, TASK-032, TASK-034, TASK-039, TASK-040 (file, chưa code): cùng sửa `day_plan_view.dart`, `itinerary_screen.dart`; phiếu này làm trước để các phiếu đó dựng trên bố cục mới (xem Parallel)
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-052` (23/12) ra: `day_plan_view.dart` (030, 031, 032, 034, 039) · `itinerary_screen.dart` (030, 031, 039, 040) · `itinerary_dto.dart` và hai file sinh, `itinerary_mapper.dart`, `domain/itinerary.dart` (032) · `app_vi.arb` và hai file sinh (035–039, 043, 044) · `pubspec.yaml` (028–031, 034, 035, 037–044). Trùng với 028, 029, 051 không chặn vì ba phiếu đã merge. Các phiếu còn lại chưa code; đề xuất làm TASK-052 trước để chúng dựng trên bố cục mới
**Trạng thái**: Nháp. `/task-review` lần 1 (23/12) NEEDS-FIX (F, I, M), đã sửa; lần 2 (23/12) PASS. Sang duyệt 23/12, chốt Q1–Q3. Ledger: `docs/progress/journal/2026-12-23-task-052-rd63-artboard.md` (bốn câu Sang chốt 23/12)

## 1. Mục đích & Phạm vi

RD-63 trong app đã có ảnh bìa, tab và danh sách theo ngày, nhưng khác artboard ở nhiều chỗ (`2026-12-22-doi-chieu-ui-artboard-rd.md` dòng RD-63, RD-63e):
- Thanh tiêu đề Material nằm trên ảnh bìa.
- Tab dạng gạch chân.
- Mỗi dòng hoạt động có vòng số, đường nối, dòng giờ "08:00 – 09:00 · 1 giờ" và dòng "{n} phút" do app tự đoán (`_estimateLeg`).
- Có dải "Mọi người hay đến" và dòng "Đêm" viết cứng, trong khi contract chưa có dữ liệu cho hai phần này.

Phiếu này đưa bố cục RD-63 về đúng artboard. Cột trái dòng hoạt động đọc chặng thật từ `Day.legs[]` mà `GET itinerary` đã trả.

**Trong phạm vi**
- Thanh trên đè lên ảnh bìa, cuộn qua ảnh bìa thì thanh có nền sáng và tên chuyến. Lịch đã lưu có bốn tab dạng viên thuốc dính trên đầu khi cuộn (RD-63h).
- Ô "Thêm mô tả" (lịch đã lưu).
- Hàng ngày: ba chấm nằm ngay sau ngày đang chọn, "Thêm ngày" ở cuối.
- Dòng hoạt động: cột trái ghi quãng đường, icon phương tiện và giờ; thẻ trắng ghi tên, ghim, địa chỉ, cảnh báo, nút đổi quán.
- Đọc `Leg.distance` từ server, nối chặng vào hoạt động.
- Nút cộng nổi góc dưới phải.
- Ẩn dải "Mọi người hay đến" và dòng "Đêm" viết cứng.
- RD-63e (phương án đang xem, `DetailScreen`): bỏ thanh tiêu đề Material, dùng cùng thanh trên đè ảnh bìa. Không có tab.

**Ngoài phạm vi**
- Chạm chặng mở RD-58, đổi phương tiện RD-63k: TASK-030 (Sang chốt 23/12, ledger).
- Nội dung menu nút cộng RD-63l, tấm RD-18: TASK-032. Phiếu này chỉ đặt nút, chạm mở tấm thêm đang có.
- Nút "Xem đường đi trên bản đồ" mở RD-56: TASK-031. Phiếu này chỉ đổi hình nút, giữ hành vi.
- Dải "Lịch trình chưa khớp", "Chưa xếp giờ", "Dự phòng", ba lựa chọn quán, chỗ ở, chi phí ước tính RD-64: phiếu sau.
- Trạng thái ngày còn trống RD-63g theo artboard (nhân vật, "Thêm hoạt động vào ngày {n}"): giữ khối hiện có.
- Chân danh sách "Tối ưu", "Lên lịch lại" và chân màn RD-63e: giữ như hiện có.
- Màn thật của Chi phí ước tính RD-64, Chia sẻ chuyến đi RD-14, Thành viên RD-13: phiếu riêng; menu ba chấm mở màn chờ (§11 Q1).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:433`) | FR-LT-24: AC-LT-24.1 (giờ, tên, địa chỉ; quãng đường giữa hai nơi), AC-LT-24.2 (cuộn qua ảnh bìa thì thanh sáng có tên chuyến, bốn tab ở lại trên đầu), AC-LT-24.4 (thiếu quãng đường ⇒ "chưa xác định"). BR-01 |
| FEATURE-LIST v1.6 | F-24 (Must) |
| USERFLOW v1.2 | UF-05 xem và sửa lịch trình: bước mở lịch đã lưu |
| Design | `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md`: "Bố cục" (thanh trên, ảnh bìa, tab, "Thêm mô tả", hàng ngày, dòng nơi, nút cộng), "Dữ liệu hiển thị" (dòng quãng đường, địa chỉ, dải gợi ý, mô tả), khung RD-63, 63e, 63h · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh.png`, `rd-63-lich-tung-ngay-tuy-chinh@states.png` · `MASTER.md` component `Tabs`, `DayTabs`; §6 (4 trạng thái); §7 (nhãn "chưa xác định") |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §2.7, §3.3 (`Day.legs[]`), §3.6 (`Leg`: `fromActivityId`, `toActivityId`, `scope`, `transportMode`, `distance`) |
| Consumer | `afp-app` là consumer duy nhất của §2.7 |
| Kiến trúc | rule 03 (luật lớp, chuỗi qua l10n) · rule 04 (dữ liệu thiếu) · rule 08 (token, icon có sẵn) |
| Phiếu liên quan | TASK-051 (nền) · TASK-030 (chạm chặng) · TASK-032 (menu nút cộng) · TASK-031 (bản đồ) |

## 3. Yêu cầu chức năng

**FR-T052-1: Ảnh bìa và thanh trên.** Bỏ `AppBar` Material ở RD-63 có lịch (`ItineraryScreen` cả hai nhánh, `DetailScreen`). `DayPlanView` dựng bằng `CustomScrollView`; ảnh bìa là `SliverAppBar` ghim (`pinned`). Các trạng thái chưa có lịch (đang tải, lỗi, rỗng, chuyến không còn) giữ `AppBar` hiện có để còn nút quay lại.
- Trên ảnh bìa: nút quay lại tròn nền tối mờ bên trái.
- Lịch đã lưu có thêm hai nút bên phải: nút La Cà (ảnh `assets/mascot/la_ca_hi.png`, nhãn "Nhờ La Cà sửa lịch trình") mở `PlaceholderScreen(code: 'RD-28')`, và nút ba chấm (nhãn "Tuỳ chọn chuyến đi") mở menu bốn mục theo design: "Chi phí ước tính" → `PlaceholderScreen(code: 'RD-64')`, "Chia sẻ chuyến đi" → `PlaceholderScreen(code: 'RD-14')`, "Thành viên" → `PlaceholderScreen(code: 'RD-13')`, "Quản lý chuyến đi" → RD-31 (`TripInfoScreen`), thay nút "Thông tin chuyến" (icon `tune`) hiện có. Nhánh server không có `localTrip` thì ẩn riêng mục "Quản lý chuyến đi", như TASK-051 ẩn nút Thông tin chuyến (§11 Q1).
- Phương án đang xem: không có hai nút này (§1 ngoài phạm vi: nút "Chi phí ước tính").
- Ảnh bìa cao theo artboard. Dưới cùng là tên điểm đến (chữ lớn) và tên phương án (chữ nhỏ cùng dòng). Dòng phụ ghi ngày đi đến ngày về (phương án ghi "{n} ngày") · số người · "{n} hoạt động".
- Nút "Xem đường đi trên bản đồ" thành nút tròn nền trắng, nằm bên phải; hành vi giữ nguyên.
- Cuộn qua ảnh bìa: thanh có nền sáng (`AppColors.surface`), hiện tên chuyến, các nút đổi sang màu chữ tối.

**FR-T052-2: Bốn tab viên thuốc dính đầu.** Chỉ lịch đã lưu có `onTabs`. Bốn tab Lịch trình, Chi tiêu, Kỷ niệm, Ghi chú nằm trong một thanh bo tròn nền tối mờ ở đáy ảnh bìa; tab đang chọn tô `AppColors.primary`, chữ `onPrimary`. Khi cuộn, thanh tab ở lại ngay dưới thanh trên (`SliverPersistentHeader` ghim, hoặc thanh `bottom` của `SliverAppBar`). Hành vi chạm tab giữ như cũ (`onTabs`).

**FR-T052-3: "Thêm mô tả" và hàng ngày.**
- Lịch đã lưu: dưới ảnh bìa có dòng chữ mờ "Thêm mô tả". Contract chưa có mô tả chuyến (page spec "Dữ liệu hiển thị"), nên chạm vào chỉ hiện snackbar theo §11 Q2, không lưu gì.
- Hàng ngày trượt ngang gồm các chip bo tròn hẳn; chip đang chọn nền `primary`, chip khác nền `surfaceContainer` theo token.
- Nút ba chấm (nhãn "Tuỳ chọn {ngày}") nằm ngay sau chip đang chọn, không ở cuối hàng; hành vi giữ `_dayMenu`.
- "＋ Thêm ngày" là chip cuối hàng.
- Nhãn ngày giữ như cũ: lịch đã lưu "25 thg 12", phương án "Ngày 1".

**FR-T052-4: Đọc chặng thật.**
- `LegDto` đọc thêm `scope` và `distance` (`{ meters, status }`) theo v0.11 §3.6. `ItineraryLeg` thêm `scope` và `distanceMeters` (`int?`); `status = unknown` thì `distanceMeters = null`, không thành 0.
- `itineraryPlanDays` gắn mỗi hoạt động với chặng `intracity` có `toActivityId` bằng `Activity.id`. `Stop` nhận `legMeters` (`int?`) và `legMode` (`StopTravel?`). Có hoạt động liền trước hay không thì `DayPlanView` suy từ vị trí trong ngày (vị trí 0 là nơi đầu ngày), không lưu cờ riêng, để lịch `AppState` và phương án cũng ghi đúng "chưa xác định" (§6 luật 4).
- `StopTravel` là enum mới ở `lib/core/models/models.dart`, cùng tám phương tiện của PRD FR-LT-31. Mapper đổi `TransportMode` sang `StopTravel`; `unknown` thì là `null`.
- Field ngoài §3.6 mà app chưa dùng (`duration`, `cost`, `source`, `routeStatus`) không đọc.

**FR-T052-5: Dòng hoạt động theo artboard.** Bỏ vòng số, đường nối dọc, dòng "{giờ} – {giờ} · {thời lượng}" và dòng "{n} phút" (`_estimateLeg`). Mỗi dòng gồm hai phần:
- **Cột trái** (rộng cố định), từ trên xuống:
  - Quãng đường từ nơi trước, ghi theo km một chữ số thập phân, dấu chấm, vd "0.6 km" (§11 Q3).
  - Icon phương tiện (`legMode`), bỏ trống nếu `null`.
  - Giờ bắt đầu, chữ đậm.
  - Nơi đầu ngày (vị trí 0) chỉ có giờ. Nơi sau mà `legMeters = null` ghi "chưa xác định" (AC-LT-24.4).
- **Thẻ trắng** bo góc `AppRadius.lg`, đổ bóng `AppShadows.card`:
  - Tên nơi đậm, kèm icon ghim màu `primary` khi `pinned`.
  - Địa chỉ tối đa hai dòng. `Stop.address` rỗng (server chưa có địa chỉ, page spec "Dữ liệu hiển thị") thì ghi tên thành phố.
  - Cảnh báo trong thẻ, giữ như cũ.
  - Bữa ăn có nút đổi quán (icon hai mũi tên, nhãn "Đổi quán khác") ở bên phải thẻ.
- Chạm thẻ: hành vi giữ `_editStop`.

**FR-T052-6: Nút cộng nổi, bỏ phần viết cứng.**
- `DayPlanView` có nút cộng nổi tròn nền `primary` ở góc dưới phải, nhãn "Thêm vào ngày {n}", chạm gọi `_addActivitySheet` (nhánh server vẫn báo "chưa hỗ trợ").
- Lịch đã lưu và phương án đang xem đều có nút. Phương án đang xem đặt nút cao hơn chân màn hai nút.
- Bỏ dải "Mọi người hay đến" (`_nearby`) và dòng "Đêm" viết cứng ("Khách sạn trung tâm"): contract chưa có dữ liệu (page spec "Dữ liệu hiển thị": "Chưa có trong contract — Ẩn dải").

## 4. Giao diện & Trạng thái

Màn RD-63 lịch đã lưu và RD-63e phương án đang xem: `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md`, export `rd-63-lich-tung-ngay-tuy-chinh.png` (RD-63) và `rd-63-lich-tung-ngay-tuy-chinh@states.png` (RD-63e, 63h). Màu, bo góc, khoảng cách lấy token `AppColors`, `AppRadius`, `AppSpace`, `AppShadows` (rule 08); không chép mã màu từ ảnh. Icon phương tiện và nút thêm vào `AppIcons` (Phosphor, cùng bộ với prototype), mã ký tự lấy từ phosphor_flutter 2.1.0 như các mục hiện có.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Nhánh server đang `load` | Giữ `AsyncStateView` của TASK-051, có `AppBar` | Không |
| Có lịch | `200`, hoặc lịch `AppState`, phương án | Bố cục FR-T052-1 → 6 | Theo FR |
| Rỗng: chưa có lịch | `ITINERARY_NOT_FOUND` hoặc `days = []` | Giữ khối TASK-051 | Không đổi |
| Ngày còn trống | `Day.activities = []` | Giữ khối hiện có; nút cộng nổi vẫn hiện | Không đổi |
| Lỗi | `ServerFailure`, `ApiFailure` khác | Giữ TASK-051 | "Thử lại" |
| Mất mạng | `OfflineFailure`, `NetworkFailure` | Giữ TASK-051 | "Thử lại" |
| Chặng thiếu | `distance.status = unknown`, không có chặng | Cột trái "chưa xác định" | Không |
| Phương tiện thiếu | `transportMode = null` | Không có icon, quãng đường vẫn hiện | Không |
| Đã cuộn qua ảnh bìa | Cuộn quá chiều cao ảnh bìa | Thanh nền sáng, tên chuyến; tab ở lại | Không |

Trợ năng (rule 04, MASTER §9): nút quay lại, La Cà, ba chấm, bản đồ, ba chấm ngày, đổi quán, nút cộng có vùng chạm ≥48dp và nhãn đọc màn hình như FR. Cỡ chữ 130%: thẻ nơi xuống dòng, cột trái không tràn (chữ "chưa xác định" xuống dòng trong cột). Icon phương tiện có nhãn đọc tên phương tiện.

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (v0.11 §2.7)

Request không đổi so với TASK-051 §5. Phiếu này đọc thêm hai field trong `days[].legs[]`:

| Field | Kiểu | Null | Nguồn | App dùng |
|---|---|---|---|---|
| `legs[].id` | UUIDv7 | — | v0.11 §3.6 | đã có |
| `legs[].scope` | enum `intracity` · `intercity` | — | v0.11 §3.6 | **mới**: chỉ gắn chặng `intracity` vào hoạt động |
| `legs[].fromActivityId`, `toActivityId` | UUIDv7 | ✔ | v0.11 §3.6 | đã có; `toActivityId` để gắn chặng vào hoạt động đến |
| `legs[].transportMode` | `TransportMode` | ✔ | v0.11 §3.6 | đã có; icon |
| `legs[].distance` | `{ meters: integer?, status: known · unknown }` | — | v0.11 §3.6 | **mới**: quãng đường cột trái |

`scope` lạ thì coi như `intercity` (không gắn vào hoạt động). Vắng `distance` (fixture cũ, phản hồi cũ) thì `distanceMeters = null`. Không có endpoint mới, không gửi request mới.

**Lớp app**
- `lib/features/itinerary/data/dto/itinerary_dto.dart`: `LegDto` thêm `String? scope` và `distance` dạng `{meters, status}` (dùng lại kiểu DTO giá trị kèm `status` đang có nếu khớp), rồi chạy `build_runner`.
- `lib/features/itinerary/data/itinerary_mapper.dart`: `LegDto` → `ItineraryLeg(scope, distanceMeters)`; chiều ngược (bản giả) giữ field.
- `lib/features/itinerary/presentation/itinerary_plan_days.dart`: gắn chặng vào `Stop` (FR-T052-4).
- `lib/core/models/models.dart`: `Stop.legMeters`, `Stop.legMode`, enum `StopTravel`.

## 5b. Data model & Migration

n/a: phiếu không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Thiếu không hiện 0: `distance.status = unknown` hoặc không có chặng thì ghi "chưa xác định" (BR-01, AC-LT-24.4).
2. Nơi đầu ngày không có quãng đường, chỉ có giờ (artboard dòng "Phố cổ").
3. Chặng `intercity` không gắn vào hoạt động nào trong cột trái.
4. Lịch từ `AppState` và phương án đang xem chưa có chặng: nơi thứ hai trở đi ghi "chưa xác định". Không tự đoán quãng đường hay thời gian.
5. Server là nguồn chân lý; phiếu không đổi cách đọc, cách sửa của TASK-051.
6. Không log toạ độ, tên nơi.
7. Không thêm dữ liệu giả vào `lib/` (dải gợi ý, chỗ ở viết cứng đều bỏ).

## 7. Xử lý lỗi

Không có mã lỗi mới. Lỗi của `GET itinerary` giữ bảng TASK-051 §7. Thao tác sửa ở nhánh server giữ snackbar "chưa hỗ trợ" của TASK-051 FR-T051-5.

## 8. NFR liên quan

- Rule 04: 4 trạng thái giữ như TASK-051; dữ liệu thiếu ghi "chưa xác định".
- Trợ năng: vùng chạm ≥48dp, cỡ chữ 130% (MASTER §9).
- Coverage ≥70% toàn hệ (rule 02); file sửa trong `presentation/` có test widget.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN RD-63 có lịch được mở, THE SYSTEM SHALL không hiện `AppBar` Material, và hiện nút quay lại đè lên ảnh bìa.
- **AC-02** WHEN lịch đã lưu được mở, THE SYSTEM SHALL hiện nút "Nhờ La Cà sửa lịch trình" trên ảnh bìa; WHEN người dùng chạm nút này, THE SYSTEM SHALL mở màn chờ RD-28.
- **AC-03** WHEN người dùng cuộn qua ảnh bìa của lịch đã lưu, THE SYSTEM SHALL hiện tên chuyến trên thanh nền sáng và giữ bốn tab ở trên đầu.
- **AC-04** WHEN một ngày được chọn, THE SYSTEM SHALL đặt nút "Tuỳ chọn {ngày}" ngay sau chip ngày đó và "Thêm ngày" ở cuối hàng.
- **AC-05** WHEN một hoạt động không phải nơi đầu ngày có chặng `intracity` với `distance.status = known`, THE SYSTEM SHALL hiện quãng đường và icon phương tiện ở cột trái trên giờ bắt đầu.
- **AC-06** WHEN chặng tới một hoạt động thiếu quãng đường hoặc không có chặng, THE SYSTEM SHALL ghi "chưa xác định" ở cột trái, không hiện 0.
- **AC-07** WHEN dòng hoạt động hiện, THE SYSTEM SHALL không hiện vòng số, đường nối, dòng khoảng giờ, dòng "{n} phút"; nơi có `address` rỗng ghi tên thành phố.
- **AC-08** WHEN RD-63 có lịch được mở, THE SYSTEM SHALL hiện nút cộng nổi "Thêm vào ngày {n}" và không hiện dải "Mọi người hay đến" hay dòng "Đêm".
- **AC-09** WHEN phương án đang xem (RD-63e) được mở, THE SYSTEM SHALL không có tab, không có nút La Cà và ba chấm chuyến, và giữ chân màn "Lên lịch lại", "Chọn lịch này".
- **AC-10** WHEN người dùng chạm "Thêm mô tả", THE SYSTEM SHALL hiện snackbar §11 Q2 và không gọi mạng.
- **AC-11** WHEN người dùng chạm "Tuỳ chọn chuyến đi" ở lịch đã lưu, THE SYSTEM SHALL mở menu "Chi phí ước tính", "Chia sẻ chuyến đi", "Thành viên", "Quản lý chuyến đi"; ba mục đầu mở màn chờ RD-64, RD-14, RD-13, mục cuối mở RD-31; WHERE nhánh server không có `localTrip`, THE SYSTEM SHALL ẩn mục "Quản lý chuyến đi".

## 10. Test Cases

Smoke path liên quan trong `specs/afp-app/docs/specs/TEST_PLAN.md`: **SP-03** (mở lại lịch trình đã lưu) và **SP-08** (mở Chuyến đi của tôi). Test cũ chỉ được đổi cách tìm widget (finder) khi bố cục đổi; không đổi giá trị kỳ vọng (hard rule #3). Gặp test cũ kỳ vọng phần đã bỏ (vd dòng "{n} phút", "Mọi người hay đến") thì dừng, báo Type B, không tự sửa kỳ vọng.

| ID | Lớp | Mô tả | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, `test/features/itinerary/data/remote_itinerary_repository_test.dart` | Body có `legs[]`: một chặng `intracity` `distance {meters: 600, status: known}` `transportMode: walking`; một chặng `distance {meters: null, status: unknown}`; một chặng `intercity` | `ItineraryLeg`: 600 · `walking`; `null`; `scope = intercity` | AC-05, AC-06 |
| TC-02 | unit, cùng file | Body `legs[]` không có `distance`, `scope` lạ (`"x"`) | Đọc thành công: `distanceMeters = null`, chặng không gắn vào hoạt động | §5 |
| TC-03 | unit, `test/features/itinerary/presentation/day_plan_artboard_test.dart` | `itineraryPlanDays` với ngày ba hoạt động A, B, C; chặng A→B 600 m đi bộ, chặng B→C `unknown` | A: `legMeters = null`, `legMode = null`; B: `legMeters = 600`, `legMode = walking`; C: `legMeters = null` | AC-05, AC-06, §6 luật 2 |
| TC-04 | widget, cùng file | `DayPlanView(saved: true)` với ba nơi như TC-03 | Dòng B có "0.6 km"  và icon nhãn "Đi bộ"; dòng C có "chưa xác định"; dòng A chỉ có giờ; không có `AppBar`; không có dòng "{n} phút" | AC-01, AC-05, AC-06, AC-07 |
| TC-05 | widget, cùng file | Lịch đã lưu: chạm "Nhờ La Cà sửa lịch trình" | Mở `PlaceholderScreen` mã RD-28 | AC-02 |
| TC-06 | widget, cùng file | Lịch đã lưu, cuộn xuống quá ảnh bìa | Tên chuyến hiện trên thanh; bốn tab vẫn tìm thấy và chạm được (chạm "Chi tiêu" gọi `onTabs('spend')`) | AC-03 |
| TC-07 | widget, cùng file | Chọn ngày thứ hai | Nút nhãn "Tuỳ chọn 26 thg 12" nằm ngay sau chip "26 thg 12" (thứ tự widget trong hàng); "Thêm ngày" là phần tử cuối | AC-04 |
| TC-08 | widget, cùng file | Lịch đã lưu có nơi `address = ''`, thành phố "Hội An" | Thẻ ghi "Hội An"; có nút nhãn "Thêm vào ngày 1"; không có "Mọi người hay đến", không có "Đêm" | AC-07, AC-08 |
| TC-09 | widget, cùng file | `DayPlanView(saved: false)` (RD-63e) | Không có tab, không có nút La Cà, ba chấm chuyến; có "Lên lịch lại", "Chọn lịch này"; nút cộng nổi không che chân màn | AC-09 |
| TC-10 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` (sửa finder) | Nhánh server: đang tải, lỗi, mất mạng, chưa có lịch, có lịch | 4 trạng thái như TASK-051 TC-07; có lịch thì không có `AppBar`, có nút quay lại | rule 04 · SP-03 |
| TC-11 | widget, cùng file TC-04 | Cỡ chữ 1.3, màn 360×640 | Không tràn bố cục (`tester.takeException()` là `null`) ở dòng có "chưa xác định" | §4 trợ năng |
| TC-12 | widget, cùng file TC-04 | Lịch đã lưu: chạm "Thêm mô tả" | Snackbar "Chưa thêm được mô tả. Tính năng sẽ có ở bản sau." (§11 Q2); repository không nhận lời gọi nào | AC-10 |
| TC-13 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` | (a) có `localTrip`: chạm "Tuỳ chọn chuyến đi"; chạm từng mục; (b) không có `localTrip`: mở menu | (a) đủ bốn mục; ba mục đầu mở `PlaceholderScreen` mã RD-64, RD-14, RD-13; "Quản lý chuyến đi" mở `TripInfoScreen` của chuyến; (b) ba mục, không có "Quản lý chuyến đi" | AC-11 |

## 11. Giả định & Câu hỏi mở

- **Q1 (Sang chốt 23/12):** Menu ba chấm đủ bốn mục như design; ba mục chưa có màn mở `PlaceholderScreen` (RD-64, RD-14, RD-13). Nhánh server không có `localTrip` thì ẩn riêng "Quản lý chuyến đi".
- **Q2 (Sang chốt 23/12):** Hiện ô "Thêm mô tả"; chạm báo snackbar "Chưa thêm được mô tả. Tính năng sẽ có ở bản sau."
- **Q3 (Sang chốt 23/12):** Quãng đường ghi theo artboard: km, một chữ số thập phân, dấu chấm ("0.6 km", "3.1 km").
- **A1:** `StopTravel` đặt ở `lib/core/models/models.dart` vì `Stop` ở `core` không được import `TransportMode` của feature `itinerary` (rule 03 luật 3).
- **A2:** Ảnh nút La Cà dùng `assets/mascot/la_ca_hi.png` (đã có trong git). `main` chưa khai `- assets/mascot/` trong `pubspec.yaml` (dòng này nằm ở nhánh RD-01 chưa merge), nên phiếu thêm dòng đó; RD-01 merge trước thì chỉ cần giải xung đột giữ một dòng.
- **A3:** TASK-030 vẫn giữ `FakeLegRepository` cho tấm RD-58. Khi thi công TASK-030, dòng chặng ở RD-63 đã có từ phiếu này; TASK-030 chỉ thêm chạm mở tấm. Dòng con trỏ đã thêm ở TASK-030 và TASK-032.

## 12. Files to Create/Modify

- lib/features/itinerary/presentation/day_plan_view.dart — sửa
- lib/features/itinerary/presentation/itinerary_screen.dart — sửa
- lib/features/itinerary/presentation/detail_screen.dart — sửa
- lib/features/itinerary/presentation/itinerary_plan_days.dart — sửa
- lib/features/itinerary/domain/itinerary.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.freezed.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.g.dart — sửa
- lib/features/itinerary/data/itinerary_mapper.dart — sửa
- lib/core/models/models.dart — sửa
- lib/core/design_system/tokens/app_icons.dart — sửa
- lib/core/utils/format.dart — sửa
- lib/core/l10n/arb/app_vi.arb — sửa
- pubspec.yaml — sửa
- lib/core/l10n/gen/app_localizations.dart — sửa
- lib/core/l10n/gen/app_localizations_vi.dart — sửa
- test/features/itinerary/presentation/day_plan_artboard_test.dart — tạo mới
- test/features/itinerary/data/remote_itinerary_repository_test.dart — sửa
- test/features/itinerary/presentation/itinerary_server_screen_test.dart — sửa
- test/itinerary_flow_test.dart — sửa
