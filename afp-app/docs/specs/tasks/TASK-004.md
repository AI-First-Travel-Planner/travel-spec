# TASK-004: RD-11 Chuyến đi của tôi — danh sách chuyến theo `phase`, xoá chuyến có nói rõ hậu quả
**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none (master plan `_MASTER-PLAN.md` sóng 1; làm tuần tự theo Sang chốt 20/12)
**Dependencies**: TASK-002 (blocks) — `Result`/`Failure`, `ApiClient`, `FixtureLoader`, `MockScenario` và điểm đổi provider, đã merge qua PR #19; TASK-003 (blocks) — `StateView`/`AsyncStateView` và ARB `vi`, mã đã có trên nhánh app tại commit `1fdc9f0`
**Parallel**: yes — §12 rời các phiếu cùng nhóm Must còn lại theo lệnh ở cuối phiếu. TASK-002/TASK-003 thuộc nhóm Nền và thi công trước. Các file nối tiếp từ nhóm Nền gồm `api_client.dart`, `data_overrides.dart`, `pubspec.yaml`, `app_vi.arb` và hai file l10n sinh.

> Ledger: `travel-connect/docs/progress/journal/2026-12-20-task-004-rd-11-trip-list.md` (quyết định phạm vi và bằng chứng thi công).

## 1. Mục đích & Phạm vi

Màn **Chuyến đi của tôi** (RD-11) đọc danh sách từ repository giả theo `trip-manage`, chia nhóm bằng `phase`, hiện dòng chờ duyệt, trạng thái lịch, việc kế tiếp và xác nhận xoá có xem trước hậu quả. Sang chốt giữ một phiếu với cầu nối `AppState` tạm để duy trì luồng tạo, mở, sửa và xoá trong cả hai bản chạy. Phần danh sách ở `lib/core/shared/trip_list/` dùng lại được ở TASK-005 (RD-01 Trang chủ).

Người dùng thấy gì sau phiếu này: mở "Chuyến đi của tôi" thấy 4 trạng thái đủ (đang tải, rỗng, lỗi, mất mạng), danh sách chia nhóm kèm thẻ theo design RD-11, chủ chuyến xoá được sau hộp thoại nói rõ dữ liệu mất/cả nhóm mất chuyến/lượt AI được trả; người không phải chủ chuyến không thấy mục xoá.

**In-scope:**
- DTO + mapper cho `TripSummary` (§3.1), `TripDeletionPreview` (§3.2), phản hồi `DELETE` (`{id, deletedAt}`) của `trip-manage.md` v0.1-draft; enum lạ theo README §1.1; field thiếu/null giữ đúng nghĩa null, không thành `0`.
- Domain + repository + fake repository trong `core/shared/trip_list/` (list + deletion-preview + delete dùng chung một interface quản lý chuyến, controller danh sách dùng chung cho RD-11/RD-01); fixture `assets/fixtures/trip/*.json` chép từ ví dụ contract và `test/fixtures_contract_test.dart`.
- `ApiClient.getEnvelope` để đọc thêm `pagination`/`counts` của `GET /trip/trips` mà không đổi hành vi các phương thức cũ.
- `TripListController` tải danh sách qua repository giả theo §2.1 của contract, bỏ `phase` và nối trang theo `pagination.total`. `TripDeletionController` dùng cùng repository để xem trước và xoá theo §2.2 và §2.3.
- RD-11 / RD-11b / RD-11f: UI danh sách (3 nhóm, thẻ lớn Đang đi có menu, thẻ vé Sắp đi/Đã đi, dòng chờ duyệt, nhãn trạng thái, việc kế tiếp, FAB, menu chuyến, tấm tạo mới), trạng thái rỗng 2 hành động, hộp thoại xoá có xem trước, snackbar sau xoá.
- Gắn `AsyncStateView` vào RD-11. Dùng `StateView` chung cho tải, lỗi, mất mạng và bố cục RD-11b riêng cho rỗng có câu phụ, một nút chính và một nút chữ.
- Chuỗi RD-11 sang ARB `vi`. Cấp nguồn `AppState` tại `lib/app/app.dart` và chọn dữ liệu trong `data_overrides.dart`: bản dev có fixture, bản mặc định dùng dữ liệu trong bộ nhớ.
- Cập nhật phần dựng test cũ (`test/itinerary_flow_test.dart`, `test/trips_screen_today_test.dart`, `test/trip_create_widget_test.dart`) sang `ProviderScope` + repository giả, giữ mọi kỳ vọng cũ kể cả `state.trips` sau xoá.

**Out-of-scope:**
- RD-11c/d/e/g/h/i/k (menu Quản lý chuyến đầy đủ, Đổi ảnh bìa, Ghi chú & việc cần làm, Kỷ niệm), RD-11 rời chuyến thật (FR-CD-45, cần endpoint `collab`), RD-13, RD-14, RD-15, RD-16, RD-22 Ví, RD-31, RD-63/61/62/66 bản mới, RD-72 dải xác minh email.
- Nút "Ví" trên thanh trên (RD-22/F-56) và tấm chọn ảnh/camera (RD-11e): design có nhắc nhưng ngoài F-40/F-41 và chưa có endpoint/contract; xem §11.
- Export/nhìn lại (AC-CD-41.1) và khóa mục này: không dựng ở phiếu này.
- Nối backend thật (`remote_*_repository.dart`): khi Sang đọc backend và chốt contract; phiếu này dùng repository giả và đọc fixture dev qua DTO.
- Lưu chuyến đã tải để xem mất mạng (RD-39g, R-00.4) và nhãn "Chưa tải về máy": chờ ADR-AP (rule 02).
- Hộp thoại phiên hết hạn RD-71f (TASK-011); xung đột đồng thời `ST-CONFLICT`.
- Nút "+" mở thẳng RD-31 và nút rỗng "Lên lịch với AI" về Home đặt con trỏ: Home/RD-31 thuộc TASK-005/006; phiếu này giữ tấm tạo mới và mở `TripInfoScreen` hiện có (xem §11).

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature / màn | SCR-EU-11 (`FEATURE-LIST.md:89`) · F-40 (`FEATURE-LIST.md:218`), F-41 (`FEATURE-LIST.md:219`) | RD-11, 11b–11k; phiếu chỉ làm 11, 11b và hộp thoại 11f |
| USERFLOW | UF-10 · R-03.4 · R-04.4 · R-07.3 · R-10.4 | Nhãn chờ AI/chọn; `mismatch`; chỉ biết tên chủ chuyến khi chờ duyệt; chỉ chủ chuyến xoá + cảnh báo cả nhóm |
| PRD FR | FR-CD-40 (`PRD.md:658–669`, AC-CD-40.1 → 40.5) | AC-CD-40.5 (Trang chủ) để TASK-005; 40.1–40.4 làm ở đây |
| PRD FR | FR-CD-41 (`PRD.md:671–681`, AC-CD-41.1 → 41.4) | AC-CD-41.1 (khoá xuất/nhìn lại) thuộc RD-11d ngoài phạm vi; 41.2–41.4 làm; 41.3: ẩn xoá + mục rời chuyến tạm để chỗ |
| PRD khác | Mục 5 — Trạng thái lịch của Chuyến đi (`PRD.md:1333`) · AC-AI-19.11 (`:356`) · AC-CD-52.6 (`:804`) | Sáu nhãn trạng thái; huỷ lượt AI khi xoá chuyến được trả lượt; hôm nay xong thì không còn nơi kế tiếp |
| PRD NFR | NFR-02 (`:1240`) · NFR-10 (`:1248`) · NFR-11 (`:1249`) · NFR-12 (`:1250`) · FR-TK-13 (`:258`) · AC-TK-11.3 (`:238`) | Riêng tư, bốn trạng thái, vùng chạm và cỡ chữ, xử lý mất mạng, chuỗi tiếng Việt qua ARB |
| Contract | `docs/rd-spec/api-contracts/trip-manage.md` v0.1-draft §2.1 (dòng 62–108), §2.2 (110–135), §2.3 (137–156), §3.1 (344–361), §3.2 (363–370), Enum (398–408), §4 (431–444), §5 (446–460), §7 CQ-D01/D02 (468–475) | Nguồn duy nhất cho field/endpoint/mã lỗi; contract còn nháp, xem §11 |
| Contract chung | `docs/rd-spec/api-contracts/README.md` v0.1-draft §1.1, §1.3, §1.5 | Giá trị enum lạ ⇒ "chưa xác định", không ẩn cả dòng; envelope lỗi; `pagination {limit, offset, total}` |
| Design | `specs/afp-design/app/pages/rd-11-chuyen-di-cua-toi.md` (RD-11, 11b, 11f) · export `exports/screens/rd-11-chuyen-di-cua-toi.png`, `rd-11-chuyen-di-cua-toi@states.png` · prototype `prototype/man-11.js` | Bố cục, chữ, trạng thái, dữ liệu hiển thị; ghi chú vênh ở §11 |
| Design system | `specs/afp-design/app/MASTER-v0.3.md` §6 (ST-LOADING, ST-EMPTY, ST-ERROR, ST-OFFLINE, MSG-ERR, MSG-NET) · §7 nhãn | Dùng `StateView`; token màu/chữ có sẵn, không hardcode |
| Kiến trúc | `_MASTER-PLAN.md` §2 (domain → dto → mapper → fake repo → provider → controller → presentation; shared ở `core/shared/trip_list`), rule 03 (luật 5), rule 04, rule 08 | Không thêm package; rule 08 cần page spec (đã có RD-11) |
| ADR | không căn cứ (Sang chốt 20/12) | Cổng ADR treo như TASK-002/003 |
| Consumer | App RD-11; TASK-005 dùng `core/shared/trip_list` cho RD-01 theo `_MASTER-PLAN.md` | TASK-005 phụ thuộc TASK-004 (`blocks`) |
| Nguồn ghim | repo `travel-connect` nhánh `app/feat/ui-nen-mock` @ `1fdc9f0`; `docs/rd-spec` @ `9c3e46d`; design worktree `travel-spec-task-002` @ `181c10e` | |

## 3. Yêu cầu chức năng

- **FR-T004-1 — DTO + mapper `trip-manage`.** Tạo `TripSummaryDto` (với `TripDestinationDto`, `TripMembershipDto`, `TripNextActivityDto`), `TripListEnvelopeDto` (`data`, `pagination`, `counts`), `TripDeletionPreviewDto` (với `TripWillDeleteDto`), `TripDeletedDto` (`id`, `deletedAt`) bằng freezed + json_serializable đúng field contract §2.1–2.3/§3.1–3.2, không thêm field. Mapper sang entity:
  - Field nullable giữ nguyên `null` (không thay `0`/`''`/`false`): `title`, `destinations`, `startDate`, `endDate`, `calendarDays`, `phase`, `scheduleStatus`, `itineraryMismatch`, `coverImageUrl`, `memberCount`, `myRole`, `nextActivity`. Theo §3.1 `membership` và `updatedAt` bắt buộc, với ngoại lệ riêng cho `updatedAt` của dòng chờ duyệt ở §11 A11.
  - Enum đọc dạng `String?`. Giá trị có mặt nhưng lạ chuyển `unknown`; thiếu ở field nullable giữ `null`. Khi `membership.status = pending_approval`, giữ `phase`/trạng thái lịch/vai trò và các field chuyến ở `null`, đặt `isPending = true`, chỉ hiển thị tên người tạo. Field JSON lạ bỏ qua (README §1.1).
  - `TripDestinationRef` gồm `destinationId`, `name`, `order`. `TripNextActivity` gồm `activityId`, `date`, `startTime`, `placeName`. Khi phần hiển thị của hoạt động bị thiếu, dùng nhãn "chưa xác định".
  - Fixture ở `assets/fixtures/trip/`: `trips_user_a.json` có 1 chuyến mỗi nhóm và counts tương ứng; `trips_pending.json` có 1 dòng chờ duyệt với `id`, `membership` chứa `ownerDisplayName` và các field chuyến null, gồm `updatedAt` theo §11 A11; `deletion_preview.json` giữ nguyên ví dụ §2.2 theo đúng `tripId`. Cả ba parse qua DTO + mapper.
- **FR-T004-2 — Domain, repository và fake repository.** Trong `core/shared/trip_list/domain/trip_manage.dart`: entity `TripSummary`, `TripDestinationRef`, `TripMembership`, `TripNextActivity`, `TripDeletionPreview`, `TripWillDelete`, `DeletedTrip`; enum `TripPhase` (`ongoing`, `upcoming`, `past`, `unknown`), `ScheduleStatus` (`none`, `planning`, `optionsReady`, `failed`, `saved`, `mismatch`, `unknown`), `TripRole` (`owner`, `editor`, `viewer`, `unknown`), `MembershipStatus` (`active`, `pendingApproval`, `unknown`); `TripListResult` (`items`, `counts` `{ongoing, upcoming, past}`, `pagination` `{limit, offset, total}`); interface `TripManageRepository` với 3 hàm trả `Future<Result<T>>`: `fetchTrips({TripPhase? phase, int limit = 20, int offset = 0})`, `fetchDeletionPreview(String tripId)`, `deleteTrip(String tripId)`. Fake `FakeTripManageRepository`:
  - Bản dev đọc `FixtureLoader` và `AccessTokenSource`: `mock:user-a` → `trip/trips_user_a.json`; `mock:pending` → `trip/trips_pending.json`; `mock:editor` xem trước/xoá chuyến của người khác → `TRIP_NOT_OWNER` (mock §5). `MockScenario.empty` trả danh sách rỗng và counts 0; `error`/`offline` trả `Err(scenarioFailure)`. Khi test tiêm trực tiếp `quotaExceeded`, cũng trả `Err(scenarioFailure)` để kiểm cơ chế giả, UI hiện lỗi chung. API chuyến không định nghĩa lỗi hạn mức AI.
  - Khi xoá fixture thành công, bỏ đúng UUID khỏi kho trong bộ nhớ, lần hai trả `TRIP_NOT_FOUND` với messageVi/messageEn contract. Đổi kịch bản rồi về `normal` và mở lại RD-11 không phục hồi fixture đã xoá trong cùng phiên. Test có thể tiêm seed và preview theo UUID.
  - Tra theo UUID: không tìm thấy → `TRIP_NOT_FOUND`; khác `owner` hoặc chờ duyệt → `TRIP_NOT_OWNER`. Dùng `deletion_preview.json` cho đúng UUID trong ví dụ; preview các fixture khác gắn với seed của chính chuyến, giữ đúng số liệu của fixture. Với chuyến cục bộ đọc lịch trình, đếm `days[].stops` và xác định `planningInProgress` từ `running` cùng ID. Khoản chi, kỷ niệm, ghi chú, bình chọn và thành viên khác trong preview cục bộ bằng 0 theo dữ liệu mà mô hình chuyến cục bộ hiện có quản lý. Khi xoá được phép, trả `DeletedTrip(id, deletedAt)` với UTC hiện tại.
  - Ghép snapshot chuyến cục bộ với fixture theo thứ tự contract, giữ thứ tự fixture khi đồng hạng. Tính `counts` trên toàn bộ chuyến trước khi lọc trang, áp `phase` rồi `limit`/`offset` (tối đa 50); `pagination.total` tính theo truy vấn trước phân trang. Dòng chờ duyệt không tính vào ba nhóm.
  - **Cầu nối AppState.** `lib/app/app.dart` cấp nguồn cục bộ theo vòng đời của đúng `_appState` mà `AppScope` đang dùng. Shared repository nhận nguồn qua interface (snapshot, theo dõi thay đổi, phân giải ID, xoá), không import tầng app. `fakeOverrides` tiêm thêm fixture dev. `remoteOverrides` dùng cùng repository giả với nguồn AppState trong bộ nhớ, có comment `// chưa có backend`, không đọc `fixtureLoaderProvider` và không gọi mạng. Hủy đăng ký nguồn khi scope kết thúc; không tạo lại kho fixture khi đổi kịch bản.
- **FR-T004-3 — `ApiClient.getEnvelope` và controller danh sách.** `lib/core/network/api_client.dart` thêm `Future<Result<Map<String, dynamic>>> getEnvelope(String path, {Map<String, dynamic>? query})`: gọi GET, kiểm 2xx + `success == true`, trả nguyên body JSON đã giải mã (gồm `data`, `pagination`, `counts`) dạng `Ok`; mọi lỗi/parse hỏng đổi về `Failure` y như `_fromResponse` hiện có; các hàm `get/post/put/patch/delete` giữ nguyên hành vi. `TripListController` (`AsyncNotifier<TripListResult>`) trong `core/shared/trip_list/state/trip_list_controller.dart` cùng `tripManageRepositoryProvider` và `tripListControllerProvider`: `build()` gọi `fetchTrips(limit: 50)` không `phase`, nếu `items.length < pagination.total` thì gọi tiếp `offset = items.length` (cùng endpoint) cho tới đủ; `Err(failure)` ném `failure` để `AsyncStateView` phân lỗi/mất mạng; đổi trạng thái/tải lại bằng `ref.invalidate(tripListControllerProvider)` (nút Thử lại); controller chỉ biết interface repository, không gọi `ApiClient` trực tiếp, không parse JSON.
- **FR-T004-4 — RD-11 / RD-11b hiển thị danh sách.** `TripsScreen` chuyển sang `ConsumerWidget` theo dõi `tripListControllerProvider`; `AsyncStateView` bọc:
  - **Đang tải:** `StateView.loading` với `Skeleton` theo token. **Lỗi/mất mạng:** `StateView.failure` xử lý MSG-ERR/MSG-NET và Thử lại. **Rỗng:** dùng `AsyncStateView.data` khi `items.isEmpty` để dựng La Cà `hi`, “Bạn chưa có chuyến đi nào”, “Kể nơi bạn muốn đến, AI sẽ lên lịch.”, nút chính “Lên lịch với AI” và nút chữ “Tự điền thông tin” (cả hai mở `TripInfoScreen()` hiện có). Ẩn FAB.
  - **Dòng chờ duyệt** (`isPending`): đặt trên cùng (trước các nhóm), mỗi dòng "Chuyến của {ownerDisplayName}" + "Chờ {ownerDisplayName} đồng ý" (tên thiếu ⇒ "chưa xác định"); không cover, không menu, không mở chuyến.
  - **Ba nhóm** theo `phase` trả về, mỗi nhóm chỉ hiện khi có phần tử, đúng thứ tự `ongoing` → `upcoming` → `past`; `TripPhase.unknown` hoặc `phase == null` trên dòng đã duyệt gom vào nhóm "chưa xác định" cuối danh sách (không ẩn dòng). Không tự tính lại nhóm theo giờ máy.
  - **Thẻ Đang đi (lớn):** cover (xem dưới), dòng đầu "Ngày {n}/{calendarDays}" khi `scheduleStatus == saved`; khi `scheduleStatus` khác saved (hoặc unknown) dòng đầu là nhãn trạng thái có icon (màu cảnh báo cho `mismatch`); tên chuyến (`title`, thiếu ⇒ "chưa xác định"); dòng cuối "{startTime} {placeName}" từ `nextActivity` nếu có, không có ⇒ "Hôm nay không còn hoạt động"; menu ba chấm góc trên phải. `n` suy ra từ `nextActivity.date` khi có, nếu không lấy ngày hiện tại theo `Asia/Ho_Chi_Minh` (UTC+7 cố định) so với `startDate`, kẹp 1..`calendarDays`; thiếu `startDate`/`calendarDays` ⇒ hiện "chưa xác định" thay vì bịa số.
  - **Thẻ vé Sắp đi / Đã đi:** bên trái tên chuyến, dòng ngày `dd/MM – dd/MM/yyyy` (khác năm: `dd/MM/yyyy – dd/MM/yyyy`, dùng `formatCalendarDate`; thiếu ngày ⇒ "chưa xác định"); nếu `scheduleStatus != saved` thì dòng ngày đổi thành nhãn trạng thái có icon; ô "Ngày" + `calendarDays` (thiếu ⇒ "chưa xác định"); **ẩn ô "Người đi"** vì contract không có `travelerCount` (không hiện 0); cover bên phải; menu ba chấm góc.
  - **Nhãn trạng thái đúng chữ contract/PRD:** `none` "Chưa có lịch trình", `planning` "AI đang lên lịch trình", `options_ready` "Có 3 phương án, chọn một", `failed` "Chưa lên được lịch trình", `mismatch` "Lịch trình chưa khớp"; `saved` hiện dòng ngày; `unknown`/thiếu ⇒ "chưa xác định". Không tự diễn đạt lại.
  - **Ảnh bìa:** `coverImageUrl` non-null dùng `Image.network` (fit cover, errorBuilder rơi về ảnh mặc định); null/lỗi dùng `PlaceImage.keyFor(destinations.first.name)` (không có điểm đến ⇒ mặc định `palms`); ảnh trang trí `ExcludeSemantics`.
  - **Menu ba chấm & FAB:** `owner` thấy “Xoá chuyến đi” màu đỏ. Chủ chuyến cục bộ giữ “Quản lý chuyến đi” mở form với đối tượng `Trip` gốc. Người không phải chủ thấy mục “Rời chuyến đi” tạm báo ở RD-13; vai trò thiếu/lạ không cấp quyền xoá hay rời thật. Dòng chờ duyệt không có menu. FAB “Lên lịch chuyến mới” giữ tấm tạo mới (Kể cho AI / Tự điền thông tin / Nhập mã tham gia mờ).
  - **Mở chuyến:** lấy đúng đối tượng `Trip` hiện tại theo ID cục bộ để mở lịch đã lưu, giữ sửa và kiểm tra offline bằng ID cũ trong `LaunchScope`. Với lượt ở `AppState.running` hoặc `results`, giữ lối mở `PlanningScreen`/`OptionsScreen`; mỗi chuyến một dòng. Chuyến fixture đủ ngày mở nhánh chỉ đọc của `ItineraryScreen` từ `TripSummary`; chi tiết lịch chưa tải hiện “chưa xác định”. Lối thiếu ngày xem §11 A8.
  - Mọi chuỗi mới của RD-11 đưa vào `app_vi.arb` (có `description` tiếng Việt), chạy `flutter gen-l10n` và commit file sinh; không thêm hằng mới vào `L10n`; không còn tham chiếu `L10n.` trong `lib/features/trips/`.
- **FR-T004-5 — RD-11f xem trước và xoá chuyến.** `TripDeletionController` trong `lib/features/trips/state/trip_deletion_controller.dart` (provider lấy `tripManageRepositoryProvider`; chỉ gọi repository):
  - Chủ chuyến bấm "Xoá chuyến đi" ⇒ gọi `GET /trip/trips/{tripId}/deletion-preview` trước; chỉ khi `Ok(preview)` mới mở `showAppDialog` (title `Xoá chuyến {tên}?`, nút "Huỷ" / "Xoá" destructive). Body ghép các dòng (cách nhau `\n\n`): câu gốc design "Chuyến đi, lịch trình và các phương án chờ chọn của chuyến đi này sẽ bị xoá và không khôi phục được."; dòng số liệu "Sẽ xoá: {activityCount} hoạt động, {expenseCount} khoản chi, {memoryCount} kỷ niệm, {noteCount} ghi chú, {pollCount} bình chọn." khi có ít nhất một số > 0; dòng "Cả nhóm {otherMemberCount} người khác cũng sẽ mất chuyến đi này." khi `otherMemberCount > 0`; dòng "Lượt AI đang lên lịch trình sẽ bị dừng và lượt đó được trả lại." khi `planningInProgress == true`. Số đếm chỉ hiển thị, không dùng làm điều kiện chặn xoá.
  - "Huỷ" hoặc đóng hộp thoại ⇒ không gọi `DELETE`, chuyến còn nguyên. "Xoá" ⇒ gọi `DELETE /api/app/v1/trip/trips/{tripId}` đúng một lần (không gửi `Idempotency-Key`), không xoá lạc quan khỏi danh sách trước khi có kết quả.
  - `DELETE` `Ok` ⇒ làm mới danh sách (`ref.invalidate(tripListControllerProvider)`), đóng hộp thoại/menu, hiện snackbar "Đã xoá chuyến đi."; `DELETE` `404 TRIP_NOT_FOUND` (gọi lại/đã xoá) ⇒ coi như đã xoá: làm mới danh sách + snackbar "Đã xoá chuyến đi.".
  - Lỗi khác: `TRIP_NOT_FOUND` khi xem trước ⇒ làm mới danh sách + snackbar "Không tìm thấy chuyến đi."; `TRIP_NOT_OWNER` ⇒ làm mới danh sách + snackbar "Chỉ chủ chuyến mới sửa được thông tin chuyến đi."; `UnauthenticatedFailure` tạm hiện snackbar MSG-ERR (TASK-011 thay hộp thoại phiên hết hạn); `OfflineFailure` ⇒ snackbar MSG-NET; còn lại ⇒ snackbar MSG-ERR cố định (không hiện `messageVi` máy chủ cho lỗi chung/5xx). Chuyến không bị xoá khi lỗi.
  - Giữ khoá theo UUID từ lúc mở preview tới khi thao tác kết thúc hoặc huỷ. Chỉ mở hộp thoại khi `preview.tripId` khớp. Route đã đóng không nhận hiệu ứng UI. Khi xoá chuyến cục bộ, tra lại đúng đối tượng, bỏ `running`/`results` chỉ khi cùng ID rồi gọi `AppState.deleteTrip`; cả Home và RD-11 cập nhật. Phản hồi danh sách cũ không đưa lại chuyến vừa xoá. Không log dữ liệu chuyến.
- **FR-T004-6 — Test, ARB và hồi quy.** Sinh lại ARB theo §5. Kiểm DTO/fixture, API client, repository, phân trang, bốn trạng thái và xoá; chạy RD-11 từ Home với cả `appRoot(fakeOverrides)` và `appRoot(remoteOverrides)`, kiểm luồng tạo, mở, sửa, xoá và mở lượt AI cũ. Giữ nguyên kỳ vọng test cũ. Chạy analyze, test có coverage và build dev debug theo cả hai entry point (§10).

## 4. Giao diện & Trạng thái

Màn **RD-11 Chuyến đi của tôi** + trạng thái **RD-11b** + hộp thoại **RD-11f** — design `specs/afp-design/app/pages/rd-11-chuyen-di-cua-toi.md`, export `rd-11-chuyen-di-cua-toi.png` + `@states.png`, prototype `man-11.js`; component theo `MASTER-v0.3.md` §6/§7 và token `AppColors`/`AppTypography`/`AppSpace`/`AppRadius` có sẵn (rule 08, không hardcode màu/cỡ chữ).

| Trạng thái | Mã | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | ST-LOADING | Qua `AsyncStateView` → `StateView.loading`: trống 300 ms → khung xương dạng thẻ/dải màu `surfaceVariant` lấp lánh; >10 giây thêm "Đang tải, vui lòng chờ…" | — |
| Rỗng | ST-EMPTY (RD-11b) | La Cà `hi` 132dp + "Bạn chưa có chuyến đi nào" + "Kể nơi bạn muốn đến, AI sẽ lên lịch." + nút chính "Lên lịch với AI" + nút chữ phụ "Tự điền thông tin"; ẩn FAB | "Lên lịch với AI"/"Tự điền thông tin" mở `TripInfoScreen()` (tạm; xem §11) |
| Lỗi | ST-ERROR | La Cà `oops` + MSG-ERR "Đã có lỗi xảy ra. Vui lòng thử lại." + "Mã tham chiếu: {correlationId}" khi có | "Thử lại" (`ref.invalidate(tripListControllerProvider)`) |
| Mất mạng | ST-OFFLINE | La Cà `sleep` + MSG-NET "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| Có chuyến | RD-11 | Thanh trên tiêu đề "Chuyến đi của tôi"; dòng chờ duyệt trên cùng; nhóm "Đang đi" (thẻ lớn có cover, dòng ngày/trạng thái, tên, việc kế tiếp, ba chấm góc); nhóm "Sắp đi" rồi "Đã đi" (thẻ vé: tên, dòng ngày/trạng thái, ô "Ngày", cover bên phải, ba chấm góc); nhóm rỗng ẩn cả tiêu đề; FAB "+" góc dưới | Chạm thẻ mở chuyến; ba chấm mở menu |
| Hỏi xoá | RD-11f | Hộp thoại "Xoá chuyến {tên}?"; câu gốc + dòng số liệu/cả nhóm/lượt AI theo preview; nút "Huỷ" (text) + "Xoá" (destructive đỏ) | "Huỷ" thoát; "Xoá" gọi DELETE; xong về danh sách + snackbar "Đã xoá chuyến đi." |

- Bố cục: `Scaffold(backgroundColor: AppColors.background)`, `AppBar` tiêu đề ARB; danh sách `ListView` padding ngang 16, đáy chừa FAB; thẻ theo token `AppRadius`/`AppSpace`, thẻ lớn cao ~176, thẻ vé cover 72–92dp; chữ theo `AppTypography` (`titleLg`, `titleMd`, `bodySm`, `captionSm`, `label`).
- Nhãn trạng thái có icon và chữ đúng §3; `mismatch` dùng màu cảnh báo (`AppColors.warning`/`warningContainer` có sẵn); icon chọn từ Material có sẵn: `planning` `Icons.hourglass_top`, `options_ready` `Icons.compare_arrows`, `failed` `Icons.error_outline`, `none` `Icons.event_note`, `mismatch` `Icons.warning_amber`, `unknown` `Icons.help_outline`.
- Dòng chờ duyệt: mỗi dòng hai dòng chữ "Chuyến của {tên}" / "Chờ {tên} đồng ý", không ba chấm, không mở chuyến.
- Ảnh bìa: `Image.network` cho URL https, fallback `PlaceImage` theo điểm đến đầu; ảnh trang trí bỏ khỏi cây ngữ nghĩa.
- Semantics/a11y: FAB tooltip/nhãn "Lên lịch chuyến mới"; nút ba chấm tooltip "Tuỳ chọn"; vùng chạm của nút/menu/FAB ≥48dp; câu thông báo `StateView` đã có `liveRegion`; `textScaler` 130% trên 360×640 không lỗi tràn (danh sách cuộn, chữ co giãn, không cắt chữ quan trọng).
- Không dựng nút "Ví", dải xác minh email, tấm đổi ảnh bìa, màn Quản lý chuyến hay tab Ghi chú/Kỷ niệm (ngoài phạm vi, §11).

## 5. Giao diện tích hợp & Dữ liệu

Envelope chung: mọi response thành công `{success: true, data...}`; lỗi `{success: false, error: {code, messageVi, messageEn, details?}}` (README §1.1/§1.3). Header `Authorization: Bearer …`, `Accept-Language: vi` do interceptor TASK-002 gắn; **không** gắn `Idempotency-Key` cho 3 endpoint dưới đây (GET, GET, DELETE; contract §2.3 ghi rõ DELETE không cần). Không log dữ liệu chuyến.

### 5.1 `GET /api/app/v1/trip/trips` — danh sách chuyến (contract §2.1)

**Request (query):**

| Field | Kiểu | Bắt buộc | Ràng buộc | Mô tả |
|---|---|---|---|---|
| `phase` | enum | — | `ongoing` · `upcoming` · `past` | Lọc một nhóm; bỏ trống ⇒ cả ba nhóm (RD-11 gọi không `phase`) |
| `limit` | integer | — | 1–50, mặc định 20 | RD-11 gửi 50 |
| `offset` | integer | — | ≥ 0, mặc định 0 | Nối trang khi còn chuyến |

**Response `200`:** `data` là mảng `TripSummary`; `pagination {limit, offset, total}`; `counts {ongoing, upcoming, past}` (số chuyến mỗi nhóm để hiện số/tổng hợp lệ; không có trường lạ).

`TripSummary` (§3.1):

| Field | Kiểu | Null | Nghĩa của null | Dùng trên UI |
|---|---|---|---|---|
| `id` | UUIDv7 | — | | khoá dòng, tham số URL preview/delete |
| `title` | string | ✔ | dòng chờ duyệt | tên chuyến; null ⇒ dòng chờ duyệt dùng "Chuyến của {ownerDisplayName}", còn lại "chưa xác định" |
| `destinations` | `{destinationId, name, order}[]` | ✔ | dòng chờ duyệt | fallback ảnh bìa theo điểm đầu (theo `order`/mảng); không tự ghép lại title |
| `startDate`, `endDate` | `YYYY-MM-DD` | ✔ | chưa có ngày | dòng ngày thẻ vé, tính `n` ngày Đang đi |
| `calendarDays` | integer | ✔ | chưa có ngày | tổng ngày (`{n}/{calendarDays}`), ô "Ngày" |
| `phase` | enum `ongoing`·`upcoming`·`past` | ✔ | dòng chờ duyệt | nhóm hiển thị (nguồn duy nhất, không tính lại theo giờ máy); lạ ⇒ `unknown` |
| `scheduleStatus` | enum `none`·`planning`·`options_ready`·`failed`·`saved`·`mismatch` | ✔ | dòng chờ duyệt | nhãn trạng thái đúng chữ; `saved` hiện ngày; lạ/thiếu ⇒ "chưa xác định" |
| `itineraryMismatch` | boolean | ✔ | dòng chờ duyệt | giữ trong entity; `true` ⇔ `scheduleStatus = mismatch` |
| `coverImageUrl` | string (https) \| null | ✔ | chưa đặt bìa | `Image.network`; null ⇒ ảnh mặc định điểm đến |
| `memberCount` | integer | ✔ | dòng chờ duyệt | giữ trong entity (không hiện ô "Người đi") |
| `myRole` | enum `owner`·`editor`·`viewer` | ✔ | dòng chờ duyệt | chỉ `owner` thấy "Xoá chuyến đi"; khác owner thấy "Rời chuyến đi"; lạ/thiếu ⇒ không xoá |
| `membership` | `{status: active\|pending_approval, ownerDisplayName: string?}` | — (object) | `ownerDisplayName` chỉ khi chờ duyệt | `pending_approval` ⇒ dòng chờ duyệt; `ownerDisplayName` chỉ dùng ở dòng này |
| `nextActivity` | `{activityId, date, startTime, placeName}` \| null | ✔ | không đang đi hoặc hôm nay đã xong | dòng "{startTime} {placeName}" trên thẻ Đang đi; null ⇒ "Hôm nay không còn hoạt động" |
| `updatedAt` | ISO UTC | — | | giữ trong entity (chưa hiển thị) |

**Quy tắc contract (chép §2.1):** (1) chuyến chưa có ngày xếp `upcoming`, ba field ngày null; (2) `nextActivity` chỉ có khi `phase = ongoing`, là hoạt động kế tiếp chưa qua giờ của hôm nay theo giờ địa phương của chuyến (không suy từ vị trí người dùng); (3) `scheduleStatus` đúng một trong sáu giá trị §3.1, app hiện đúng chữ PRD, không diễn đạt lại; (4) dòng chờ duyệt: `membership.status = pending_approval`, mọi field chuyến null trừ `id` và `membership.ownerDisplayName`; (5) thứ tự `ongoing` → `upcoming` theo ngày đi tăng (chưa có ngày cuối nhóm) → `past` theo ngày về giảm; (6) trả mọi chuyến người gọi là thành viên, kể cả chuyến người khác là chủ; (7) phân nhóm do Backend tính theo `Asia/Ho_Chi_Minh`, đang đi tới hết ngày về 23:59 giờ Việt Nam, sang ngày kế tiếp là đã đi. Lỗi: `COMMON_VALIDATION_FAILED` 422 (`fieldErrors` tại `phase`) · `AUTH_*`; GET idempotent, kết quả đổi khi sang ngày mới/trạng thái lập lịch đổi.

### 5.2 `GET /api/app/v1/trip/trips/{tripId}/deletion-preview` — xem trước điều sẽ mất (contract §2.2)

**Request:** không thân; path `tripId` UUIDv7. **Response `200`:** `data` là `TripDeletionPreview` (§3.2):

| Field | Kiểu | Dùng trên UI |
|---|---|---|
| `tripId` | UUIDv7 | đối chiếu chuyến đang xoá |
| `willDelete.itinerary` | boolean | base message đã nói lịch trình/phương án; dùng cùng số đếm |
| `willDelete.activityCount` | integer | dòng "Sẽ xoá: … hoạt động" |
| `willDelete.expenseCount` | integer | dòng "Sẽ xoá: … khoản chi" |
| `willDelete.memoryCount` | integer | dòng "Sẽ xoá: … kỷ niệm" |
| `willDelete.noteCount` | integer | dòng "Sẽ xoá: … ghi chú" |
| `willDelete.pollCount` | integer | dòng "Sẽ xoá: … bình chọn" |
| `otherMemberCount` | integer | > 0 ⇒ dòng cảnh báo cả nhóm mất chuyến |
| `planningInProgress` | boolean | true ⇒ dòng lượt AI đang chạy bị dừng và được trả lại |

Quy tắc: số đếm chỉ hiển thị, không chặn xoá; chỉ trả số đếm, không trả nội dung; GET idempotent; chỉ `owner`. Lỗi: `TRIP_NOT_FOUND` 404 · `TRIP_NOT_OWNER` 403 (editor/viewer) · lỗi `AUTH_*`.

### 5.3 `DELETE /api/app/v1/trip/trips/{tripId}` — xoá chuyến (contract §2.3)

**Request:** không thân, không `Idempotency-Key`; path `tripId`. **Response `200`:** `data = {id: "<tripId>", deletedAt: ISO UTC}` (`TripDeletedDto`). Quy tắc phía máy chủ (ghi nhận, app không tự làm): xoá lịch trình, phương án chờ chọn, ghi chú, kỷ niệm, bình chọn, nhật ký, khoản chi, lần đưa tiền, lời mời, mã tham gia, chia sẻ và bài đăng Khám phá dựng từ chuyến; lượt AI đang chạy bị bỏ (`cancelReason = trip_deleted`) và **trả lượt**; thành viên khác nhận thông báo "Chuyến <tên> đã bị xoá" (phụ thuộc nhóm E, hộp thông báo); ảnh kỷ niệm/bìa/hoá đơn xoá khỏi kho ảnh trong 7 ngày. Chỉ `owner`; gọi lại ⇒ `404 TRIP_NOT_FOUND`, app coi là đã xoá. Lỗi: `TRIP_NOT_FOUND` 404 · `TRIP_NOT_OWNER` 403 · `AUTH_*`.

### 5.4 Khoá ARB thêm trong `lib/core/l10n/arb/app_vi.arb`

Mỗi khoá có `@khoá.description` tiếng Việt; `@khoá` có `placeholders` khi cần; file sinh `lib/core/l10n/gen/` được commit.

| Khoá | Chữ | Ghi chú |
|---|---|---|
| `tripsTitle` | Chuyến đi của tôi | trùng `L10n.myTrips` |
| `tripsGoing` / `tripsNext` / `tripsPast` | Đang đi / Sắp đi / Đã đi | trùng `L10n` |
| `tripsGroupUnknown` | chưa xác định | nhóm cho `phase` lạ |
| `tripsEmpty` | Bạn chưa có chuyến đi nào | trùng `L10n` |
| `tripsEmptyHint` | Kể nơi bạn muốn đến, AI sẽ lên lịch. | trùng `L10n` |
| `tripsPlanWithAi` | Lên lịch với AI | trùng `L10n.homePlan` |
| `tripsFillManually` | Tự điền thông tin | trùng `L10n.tripsFillManually`/`fillInfo` |
| `tripsNewFab` | Lên lịch chuyến mới | nhãn FAB/trình đọc màn hình |
| `tripsOptions` | Tuỳ chọn | tooltip nút ba chấm |
| `tripsDeleteAction` | Xoá chuyến đi | mục menu đỏ |
| `tripsLeaveAction` | Rời chuyến đi | mục menu đỏ cho không phải chủ |
| `tripsLeavePlaceholder` | Rời chuyến sẽ làm ở màn Đi cùng nhau (RD-13) | snackbar tạm |
| `tripsTellAi` | Kể cho AI | trùng `L10n.tellAi` |
| `tripsTellAiSubtitle` | Kể một câu, AI gợi ý lịch | tấm tạo mới |
| `tripsJoinByCode` | Nhập mã tham gia | trùng `L10n.joinByCode` |
| `tripsJoinByCodeSubtitle` | Sẽ làm ở màn Đi cùng nhau (RD-13) | tấm tạo mới |
| `tripsPendingTitle` | Chuyến của {name} | `name` String; dòng chờ duyệt |
| `tripsPendingSubtitle` | Chờ {name} đồng ý | `name` String |
| `tripsDayOf` | Ngày {day}/{total} | `day`, `total` int |
| `tripsNextActivity` | {time} {place} | `time`, `place` String |
| `tripsNoActivitiesToday` | Hôm nay không còn hoạt động | trùng `L10n.tripNoActivities` |
| `tripsStatusNone` | Chưa có lịch trình | contract §3.1, trùng `L10n.tripIdle` |
| `tripsStatusPlanning` | AI đang lên lịch trình | trùng `L10n.tripWaitingAi` |
| `tripsStatusOptionsReady` | Có 3 phương án, chọn một | contract §3.1 |
| `tripsStatusFailed` | Chưa lên được lịch trình | contract §3.1 |
| `tripsStatusMismatch` | Lịch trình chưa khớp | trùng `L10n.tripMismatch` |
| `tripsDayLabel` | Ngày | ô số trên thẻ vé, trùng `L10n.dayN` |
| `notDetermined` | chưa xác định | trùng `L10n.notDetermined`; nhãn dữ liệu thiếu |
| `tripsDeleteDialogTitle` | Xoá chuyến {name}? | `name` String |
| `tripsDeleteDialogMessage` | Chuyến đi, lịch trình và các phương án chờ chọn của chuyến đi này sẽ bị xoá và không khôi phục được. | câu gốc design RD-11f |
| `tripsDeleteCounts` | Sẽ xoá: {activities} hoạt động, {expenses} khoản chi, {memories} kỷ niệm, {notes} ghi chú, {polls} bình chọn. | 5 placeholder int |
| `tripsDeleteGroupWarning` | Cả nhóm {count} người khác cũng sẽ mất chuyến đi này. | `count` int |
| `tripsDeletePlanningWarning` | Lượt AI đang lên lịch trình sẽ bị dừng và lượt đó được trả lại. | AC-CD-41.4 |
| `tripsCancel` | Huỷ | trùng `L10n.cancel` |
| `tripsDeleteConfirm` | Xoá | nút destructive |
| `tripsDeletedToast` | Đã xoá chuyến đi. | snackbar sau xoá |
| `tripNotFound` | Không tìm thấy chuyến đi. | trùng `messageVi` `TRIP_NOT_FOUND` |
| `tripNotOwner` | Chỉ chủ chuyến mới sửa được thông tin chuyến đi. | trùng `messageVi` `TRIP_NOT_OWNER` |

### 5b. Data model & Migration

Không có di trú hoặc lưu xuống máy. UUID cục bộ và thay đổi fixture nằm trong bộ nhớ theo phiên. `AppState` vẫn là nơi ghi cho chuyến được tạo qua các màn hiện có; RD-11 đọc cùng dữ liệu qua cầu nối.

## 6. Quy tắc nghiệp vụ & Biên

- **Máy chủ quyết định nhóm:** `phase` từ response là nguồn duy nhất xếp Đang đi/Sắp đi/Đã đi; không tính lại theo giờ máy (contract §1.2, CQ-D01). Thứ tự trong từng nhóm và thứ tự nhóm giữ đúng response; không tự sắp lại. BUG-001 (tiêm "hôm nay" để chia nhóm ở máy) bị thay bằng kiểm theo `phase` do máy chủ trả; bỏ tham số `today`, bỏ cách tính nhóm phía máy khách.
- **Field null/thiếu:** luôn hiện nhãn BRD `chưa xác định` hoặc ẩn ô theo design, **không** thay `0`, `false`, `''`; riêng dòng chờ duyệt dùng "Chuyến của {ownerDisplayName}"/"Chờ {ownerDisplayName} đồng ý". Lạ enum ⇒ `unknown` + "chưa xác định", vẫn hiện dòng chuyến (README §1.1). Không hiện `memberCount` ở ô "Người đi" vì contract không có `travelerCount` (design ghi ẩn ô).
- **Dòng chờ duyệt:** chỉ hiện tên người tạo chuyến (`membership.ownerDisplayName`), không gọi preview/delete/detail; không hiện ở counts ba nhóm (counts backend trả); đặt trên các nhóm; nếu chỉ có dòng chờ duyệt (không có chuyến active) thì không phải trạng thái rỗng, vẫn có FAB.
- **Nhãn trạng thái:** dùng đúng 6 chữ contract; `saved` thay bằng dòng ngày (design chỉ đổi dòng ngày thành nhãn cho thẻ đang chờ); `mismatch` màu cảnh báo; `itineraryMismatch` giữ trong entity, không tự suy khác `scheduleStatus`.
- **Việc kế tiếp:** thẻ Đang đi lấy `nextActivity` từ response; null hiển thị "Hôm nay không còn hoạt động". Giờ sai định dạng hoặc thiếu tên nơi hiển thị "chưa xác định" ở phần tương ứng.
- **Tiến độ phân trang:** dùng `pagination` của từng trang để xác định điểm dừng; trang rỗng trước `total` hoặc offset trả về sai làm danh sách chuyển sang ST-ERROR có nút Thử lại. Dùng `id` để phát hiện dòng trùng giữa các trang; kết quả trùng được coi là danh sách đã thay đổi và cho tải lại từ trang đầu.
- **Xoá đồng thời:** mỗi chuyến có tối đa một thao tác xoá đang diễn ra, tính từ lúc lấy preview. Sau khi xác nhận, vô hiệu nút xác nhận trong lúc chờ. Khi màn đã đóng, vẫn cập nhật dữ liệu sau khi xoá thành công. Bỏ phản hồi danh sách được yêu cầu trước lần xoá vừa hoàn thành.
- **Ngày & số ngày:** `formatCalendarDate` đổi `YYYY-MM-DD` → `dd/MM/yyyy`; dòng vé `dd/MM – dd/MM/yyyy` (khác năm: `dd/MM/yyyy – dd/MM/yyyy`); ngày sai dạng/thiếu ⇒ "chưa xác định", không crash. `n` ngày của thẻ Đang đi: lấy từ `nextActivity.date` nếu có, nếu không lấy ngày hiện tại ở `Asia/Ho_Chi_Minh` (UTC+7 cố định) so với `startDate`, kẹp 1..`calendarDays`; thiếu dữ liệu ⇒ "chưa xác định". `calendarDays` null ⇒ "chưa xác định", không hiện 0.
- **Ảnh bìa:** URL https non-null dùng `Image.network`, lỗi tải ảnh rơi về ảnh điểm đến đầu (không hiện icon vỡ); URL null dùng `PlaceImage` điểm đầu; không điểm đến dùng ảnh chung `palms`; ảnh bìa không phải nút.
- **Phân quyền & menu:** chỉ `myRole == owner` thấy "Xoá chuyến đi"; `editor`/`viewer`/role khác không thấy mục xoá, thấy "Rời chuyến đi" tạm (snackbar RD-13); dòng chờ duyệt không có menu; menu xoá hỏi preview trước, chỉ gọi DELETE sau khi bấm "Xoá"; "Huỷ" không gọi DELETE; không xoá lạc quan; DELETE lỗi giữ nguyên chuyến.
- **Nút tạo mới:** FAB ẩn khi danh sách rỗng (không có dòng nào); bấm mở tấm tạo mới hiện có; tấm tạo mới giữ 3 mục cũ (Kể cho AI, Tự điền thông tin, Nhập mã tham gia mờ).
- **Cầu nối và điều hướng tạm:** cấp một UUIDv7 cho mỗi ID `int` cục bộ, giữ UUID khi sửa thay đối tượng. Khi mở hoặc xoá, tra lại `Trip` hiện tại theo ID. Repository giả mô phỏng `phase` theo ngày Việt Nam cho chuyến cục bộ, đọc `running`/`results` để tính trạng thái lịch và lấy việc kế tiếp từ các điểm dừng của ngày hiện tại nếu có lịch đã lưu. UI phân nhóm chỉ theo `phase` nhận được. Cập nhật khi `AppState` báo thay đổi và khi quay lại từ màn cũ có thể đổi `running` hoặc `results` mà không báo. Không thay vòng đời timer của màn lên lịch; về lại RD-11 sau khi đóng route đó, timer của route đã được huỷ.
- **Mất mạng & phiên hết hạn:** `OfflineFailure` ⇒ ST-OFFLINE (không hiện dữ liệu cũ); `UnauthenticatedFailure` ⇒ ST-ERROR tạm như TASK-003 §6 cho tới TASK-011. Thao tác xoá khi mất mạng/quá thời gian ⇒ snackbar MSG-NET/MSG-ERR, chuyến còn.
- **Riêng tư:** không log `title`, tên điểm đến, `placeName`, `ownerDisplayName`, `failure` hay `correlationId`; không hiện `messageVi` máy chủ cho lỗi chung/5xx (dùng MSG-ERR); không gửi `Idempotency-Key` cho DELETE; không lưu gì xuống máy.

## 7. Xử lý lỗi

Bảng đối chiếu `trip-manage.md` §4, `trip.md` §4, `account.md` §4 và README §1.3 trong `docs/rd-spec/api-contracts/`. Với hai mã chung mà bản RD chỉ dẫn tên mã, dùng nội dung lỗi theo envelope và hiện MSG-ERR qua ARB. Envelope không đọc được chuyển thành `ServerFailure` và ST-ERROR.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Danh sách: ST-ERROR. Preview: làm mới danh sách + snackbar `tripNotFound`. DELETE: coi như đã xoá, làm mới danh sách + snackbar "Đã xoá chuyến đi." |
| `TRIP_NOT_OWNER` | 403 | Chỉ chủ chuyến mới sửa được thông tin chuyến đi. | Only the trip owner can edit trip details. | Danh sách: ST-ERROR (hoặc không xảy ra). Preview/DELETE: không xoá, làm mới danh sách (cập nhật `myRole`) + snackbar `tripNotOwner` |
| `COMMON_VALIDATION_FAILED` | 422 | Theo envelope | Theo envelope | `ApiFailure(fieldErrors…)`; danh sách (nếu có) hiện ST-ERROR; app chỉ gửi `phase` hợp lệ hoặc bỏ trống nên không tự xảy ra |
| `ACCOUNT_SUSPENDED` | 403 | Tài khoản của bạn đã bị khoá vì vi phạm quy tắc cộng đồng, nên bạn chưa đăng nhập được. Nếu bạn cho là có nhầm lẫn, hãy gửi yêu cầu xem lại. | Your account has been suspended. | `ApiFailure`; danh sách ST-ERROR (chưa nối màn khoá; TASK-011/012) |
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | `ApiFailure`; danh sách ST-ERROR; không tự đăng ký |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | `UnauthenticatedFailure` ⇒ ST-ERROR tạm (TASK-011 thay hộp thoại RD-71f); xoá: snackbar MSG-ERR, không xoá |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. | Như trên |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. | Như trên |
| `AUTH_SESSION_REVOKED` | 401 | Bạn đã đăng xuất. Vui lòng đăng nhập lại. | You have signed out. Please sign in again. | Như trên |
| `COMMON_BAD_REQUEST` | 400 | Theo envelope | Theo envelope | `ApiFailure` ⇒ ST-ERROR hoặc snackbar MSG-ERR |
| `COMMON_RATE_LIMITED` | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Too many requests, please retry later. | Như trên; người dùng bấm Thử lại |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | `ServerFailure` ⇒ ST-ERROR MSG-ERR / snackbar MSG-ERR |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Service temporarily unavailable. | Như trên |
| — (mất mạng) | — | — | — | `OfflineFailure` ⇒ ST-OFFLINE MSG-NET (nút Thử lại); xoá: snackbar MSG-NET |
| — (quá thời gian/mạng) | — | — | — | `NetworkFailure` ⇒ ST-ERROR MSG-ERR (nút Thử lại); xoá: snackbar MSG-ERR |

Không có mã lỗi mới; không tự chế error code. `messageEn` null trong `ApiFailure` không ảnh hưởng vì UI dùng ARB theo mã; `Failure.displayMessage` chỉ giữ cho tương thích.

## 8. NFR liên quan

- **NFR-10:** 4 trạng thái có test qua `AsyncStateView`/`StateView` (TC-04): đang tải (<300 ms trống, ≥300 ms khung xương, ≥10 s dòng chờ), rỗng có 2 hành động, lỗi + Thử lại, mất mạng + Thử lại; lỗi hiện MSG-ERR, mất mạng MSG-NET, có "Mã tham chiếu" khi `correlationId` khác rỗng.
- **NFR-11:** vùng chạm nút/menu/FAB ≥48dp; `textScaler: 1.3` trên khung 360×640 dựng danh sách, rỗng, lỗi, mất mạng và hộp thoại xoá không lỗi tràn; FAB có nhãn đọc màn hình "Lên lịch chuyến mới", nút ba chấm có tooltip "Tuỳ chọn", câu trạng thái `liveRegion`, ảnh trang trí `ExcludeSemantics`.
- **NFR-02:** không log dữ liệu chuyến (`title`, tên điểm đến, `placeName`, `ownerDisplayName`), request, response hoặc header. Ảnh bìa chỉ hiển thị URL HTTPS hoặc ảnh mặc định, không dùng vị trí.
- **NFR-12 và AC-TK-11.3:** chuỗi RD-11 lấy từ ARB `vi`. Mỗi khoá mới trong `app_vi.arb` có `description`.
- **Coverage** (rule 02): ngưỡng CI ≥70% toàn hệ và ≥85% cho luồng tạo chuyến đi và xoá tài khoản; chạy `flutter test --coverage && bash scripts/ci/check-coverage.sh`.
- **Hiệu năng/tiết kiệm request:** danh sách gọi một endpoint, tối đa 50 chuyến/trang, chỉ nối trang khi `items.length < pagination.total`; preview/delete chỉ gọi khi người dùng thao tác; không polling.

## 9. Acceptance Criteria (EARS)

- [ ] **AC-1** — WHEN parse `TripSummary`/`TripDeletionPreview`/`TripListEnvelope` từ response/fixture THE SYSTEM SHALL giữ đúng null của field nullable (không biến thành `0`/`''`/`false`), đổi enum lạ thành `unknown` mà không ném lỗi, bỏ qua field JSON lạ, và fixture `trips_user_a.json`/`trips_pending.json`/`deletion_preview.json` parse không lỗi qua DTO + mapper.
- [ ] **AC-2** — WHEN gọi `ApiClient.getEnvelope` THE SYSTEM SHALL trả nguyên body JSON khi `2xx` + `success: true` và đổi mọi lỗi/body hỏng về `Failure` như các hàm cũ; WHEN repository giả bản dev gặp token `mock:pending` THE SYSTEM SHALL trả dòng chờ duyệt; WHEN `MockScenario.empty` THE SYSTEM SHALL trả `data = []` + counts 0; WHEN `error`/`offline`/`quotaExceeded` được tiêm vào bài test THE SYSTEM SHALL trả `Err(scenarioFailure)`; WHEN `fetchDeletionPreview`/`deleteTrip` với chuyến không phải owner THE SYSTEM SHALL trả `TRIP_NOT_OWNER`; WHEN xoá rồi xoá lại THE SYSTEM SHALL trả `TRIP_NOT_FOUND` và danh sách không còn chuyến đó.
- [ ] **AC-3** — WHEN mở RD-11 THE SYSTEM SHALL gọi repository giả theo `GET /api/app/v1/trip/trips` không `phase` với `limit = 50`, nối tiếp `offset` cho tới `pagination.total`, và cung cấp `items` + `counts` cho UI; WHEN repository trả `Err(failure)` THE SYSTEM SHALL chuyển `failure` cho `AsyncStateView` (mất mạng ⇒ ST-OFFLINE, còn lại ⇒ ST-ERROR); WHEN bấm "Thử lại" THE SYSTEM SHALL gọi lại repository.
- [ ] **AC-4** — WHEN có dữ liệu THE SYSTEM SHALL hiện dòng chờ duyệt trên cùng với "Chuyến của {ownerDisplayName}"/"Chờ {ownerDisplayName} đồng ý"; hiện các nhóm Đang đi → Sắp đi → Đã đi (nhóm rỗng ẩn tiêu đề), nhóm "chưa xác định" cuối cho `phase` lạ; thẻ Đang đi có cover, dòng "Ngày {n}/{calendarDays}" hoặc nhãn trạng thái, tên chuyến, dòng "{startTime} {placeName}" hoặc "Hôm nay không còn hoạt động", ba chấm; thẻ vé có tên, dòng ngày `dd/MM – dd/MM/yyyy` hoặc nhãn trạng thái, ô "Ngày", ẩn ô "Người đi", cover bên phải, ba chấm; nhãn trạng thái đúng 6 chữ contract (saved hiện ngày, lạ/thiếu ⇒ "chưa xác định"); dòng chờ duyệt không có menu.
- [ ] **AC-5** — WHEN danh sách rỗng THE SYSTEM SHALL hiện La Cà `hi`, "Bạn chưa có chuyến đi nào", "Kể nơi bạn muốn đến, AI sẽ lên lịch.", nút chính "Lên lịch với AI" + nút chữ phụ "Tự điền thông tin" và ẩn FAB; WHEN đang tải THE SYSTEM SHALL qua `StateView.loading`; WHEN lỗi/mất mạng THE SYSTEM SHALL hiện MSG-ERR/MSG-NET + "Thử lại" đúng TASK-003 (có "Mã tham chiếu" khi có `correlationId`).
- [ ] **AC-6** — WHEN có ít nhất một chuyến THE SYSTEM SHALL hiện FAB có tooltip/nhãn "Lên lịch chuyến mới"; WHEN bấm FAB THE SYSTEM SHALL mở tấm tạo mới với "Kể cho AI", "Tự điền thông tin", "Nhập mã tham gia"; WHEN bấm ba chấm chuyến của `owner` THE SYSTEM SHALL hiện "Xoá chuyến đi" màu đỏ; WHEN `myRole` là `editor`/`viewer`/khác owner THE SYSTEM SHALL không hiện "Xoá chuyến đi" mà hiện "Rời chuyến đi" (bấm báo chỗ làm sau ở RD-13); WHEN chạm thẻ chuyến có ngày hợp lệ THE SYSTEM SHALL mở `ItineraryScreen`; thiếu ngày THE SYSTEM SHALL mở `TripInfoScreen`.
- [ ] **AC-7** — WHEN chủ chuyến bấm "Xoá chuyến đi" THE SYSTEM SHALL gọi `GET …/deletion-preview` trước, chỉ mở hộp thoại "Xoá chuyến {tên}?" khi thành công, với câu gốc + dòng "Sẽ xoá: …" khi có số đếm > 0 + dòng cả nhóm khi `otherMemberCount > 0` + dòng lượt AI khi `planningInProgress = true`, nút "Huỷ"/"Xoá" (đỏ); WHEN bấm "Huỷ" THE SYSTEM SHALL không gọi DELETE; WHEN preview trả 403/404 THE SYSTEM SHALL không mở hộp thoại xoá, xử lý theo §7.
- [ ] **AC-8** — WHEN bấm "Xoá" trong hộp thoại THE SYSTEM SHALL gọi `DELETE /api/app/v1/trip/trips/{tripId}` đúng một lần không `Idempotency-Key`, không xoá khỏi danh sách trước khi có `Ok`/`404`; WHEN `200` hoặc `404 TRIP_NOT_FOUND` THE SYSTEM SHALL làm mới danh sách và hiện snackbar "Đã xoá chuyến đi."; WHEN lỗi khác THE SYSTEM SHALL giữ chuyến và xử lý theo §7 (không log dữ liệu chuyến).
- [ ] **AC-9** — WHEN dựng RD-11 với `textScaler` 1.3 trên 360×640 THE SYSTEM SHALL không có lỗi tràn ở 4 trạng thái, danh sách, menu, hộp thoại xoá; nút/menu/FAB có vùng chạm ≥48dp; FAB/nút ba chấm/câu thông báo có ngữ nghĩa đọc được; WHEN grep chuỗi RD-11 THE SYSTEM SHALL thấy lấy từ ARB, không còn `L10n.` trong `lib/features/trips/`.
- [ ] **AC-10** — WHEN chạy toàn bộ suite THE SYSTEM SHALL giữ test cũ xanh (chỉ đổi phần dựng RD-11 sang `ProviderScope` + repository giả, không đổi giá trị kỳ vọng chữ/hành vi), giữ các test `StateView`/`AsyncStateView`/`data_overrides` xanh; `flutter analyze` sạch; `flutter build apk --flavor dev --debug` thành công.

- [ ] **AC-11** — WHEN người dùng tạo hoặc sửa chuyến bằng màn hiện có trong một trong hai bản chạy THE SYSTEM SHALL thấy cùng chuyến đã cập nhật trong RD-11 và mở lại lịch đã lưu trên đối tượng gốc. WHEN xoá chuyến cục bộ qua RD-11 THE SYSTEM SHALL bỏ chuyến và lượt lập lịch gắn đúng ID khỏi `AppState`, Trang chủ và RD-11 cùng cập nhật. WHEN mở chuyến fixture đủ ngày THE SYSTEM SHALL giữ đích `ItineraryScreen` ở chế độ chỉ đọc.

## 10. Test Cases (≥3)

`flutter_test`; widget test bọc `MaterialApp` có `localizationsDelegates` của TASK-003 + `AppScope` khi mở màn lịch cũ; repository giả tiêm qua `ProviderScope(overrides: [...])` (dùng `FixtureLoader(rootBundle, Duration.zero)` hoặc seed trong bộ nhớ, không chờ 400 ms).

- [ ] **TC-01** (AC-1) `test/fixtures_contract_test.dart` + `test/core/shared/trip_list/trip_manage_test.dart`: parse 3 fixture `assets/fixtures/trip/*.json` qua `TripListEnvelopeDto`/`TripDeletionPreviewDto` + mapper không lỗi; `trips_user_a.json` có 3 chuyến, counts `{1,1,1}`, giữ `coverImageUrl`/`nextActivity`; `trips_pending.json` có đúng 1 dòng `isPending`, `title`/`phase`/`nextActivity` null, `ownerDisplayName` đọc được; `updatedAt` null hợp lệ riêng cho pending; enum lạ `"archived"`/`"weird"` ⇒ `unknown` không ném lỗi; field JSON lạ bị bỏ qua; `itineraryMismatch` true với `mismatch`; `deletion_preview.json` đủ 5 số đếm + `otherMemberCount=2`.
- [ ] **TC-02** (AC-2) `trip_manage_test.dart`: `ApiClient.getEnvelope` với `HttpClientAdapter` giả: `200 {success:true,data:[…],pagination…,counts…}` ⇒ `Ok` map đủ; `403 {success:false,error:{code:'TRIP_NOT_OWNER',…}}` ⇒ `Err(ApiFailure)` đúng code/message; body hỏng/`success:false` ⇒ `ServerFailure`; `get/delete` cũ giữ nguyên. `FakeTripManageRepository`: token `mock:pending` ⇒ 1 dòng chờ duyệt; `MockScenario.empty` ⇒ rỗng counts 0; `error`/`offline`/test tiêm `quotaExceeded` ⇒ `Err` tương ứng; `fetchTrips(phase: past)` lọc đúng; `limit/offset` cắt trang + `pagination.total`; `fetchDeletionPreview` chuyến `myRole: editor` ⇒ `TRIP_NOT_OWNER`; xoá owner `Ok` ⇒ `fetchTrips` không còn chuyến, xoá lần 2 ⇒ `TRIP_NOT_FOUND` đúng messageVi/messageEn.
- [ ] **TC-03** (AC-3) `trip_manage_test.dart`: controller với repository giả: tải xong trả items + counts; repository có `pagination.total > limit` ⇒ controller gọi thêm `offset` đúng và ghép đủ; repository trả `OfflineFailure` ⇒ trạng thái `AsyncError` mang `OfflineFailure`; `invalidate` gọi lại.
- [ ] **TC-04** (AC-4, AC-5) `test/itinerary_flow_test.dart`: dựng `TripsScreen` trong `ProviderScope` + `MaterialApp` delegate: đang tải có `Skeleton` sau 300 ms; lỗi (`ServerFailure(correlationId:'abc')`) ⇒ MSG-ERR + "Mã tham chiếu: abc" + "Thử lại" gọi lại repo; `OfflineFailure` ⇒ MSG-NET; rỗng ⇒ đủ copy + 2 nút "Lên lịch với AI"/"Tự điền thông tin" + không FAB; có dữ liệu ⇒ dòng chờ duyệt trên cùng, 3 tiêu đề nhóm, thẻ Đang đi có "Ngày 2/3" + "12:00 Quán Bà Dưỡng", thẻ Sắp đi hiện nhãn "AI đang lên lịch trình"/"Có 3 phương án, chọn một"/"Chưa lên được lịch trình"/"Lịch trình chưa khớp" theo seed, `saved` hiện dòng ngày `10/01 – 12/01/2027`, không có chữ "Người đi"; `phase unknown` hiện nhóm "chưa xác định"; FAB có `tooltip` "Lên lịch chuyến mới".
- [ ] **TC-05** (AC-7, AC-8) `test/itinerary_flow_test.dart`: bấm ba chấm → "Xoá chuyến đi" → repo `fetchDeletionPreview` được gọi 1 lần; hộp thoại có "Xoá chuyến Đà Nẵng · Hội An?", câu gốc, "Sẽ xoá: 12 hoạt động, 4 khoản chi, 6 kỷ niệm, 3 ghi chú, 1 bình chọn.", "Cả nhóm 2 người khác cũng sẽ mất chuyến đi này."; seed preview `planningInProgress: true` ⇒ có dòng lượt AI; bấm "Huỷ" ⇒ `deleteTrip` 0 lần; bấm "Xoá" ⇒ `deleteTrip` 1 lần, snackbar "Đã xoá chuyến đi.", danh sách rỗng hiện trạng thái rỗng; DELETE trả 404 ⇒ vẫn báo đã xoá; preview trả 403 ⇒ không mở hộp thoại, snackbar "Chỉ chủ chuyến mới sửa được thông tin chuyến đi."; chuyến `myRole: viewer` ⇒ menu có "Rời chuyến đi", không có "Xoá chuyến đi".
- [ ] **TC-06** (AC-6, AC-9) `test/itinerary_flow_test.dart`: FAB mở tấm tạo mới có "Kể cho AI"/"Tự điền thông tin"/"Nhập mã tham gia"; chạm thẻ "Hội An" mở `ItineraryScreen`; khung 360×640, `textScaler: 1.3` dựng 4 trạng thái + danh sách + hộp thoại xoá ⇒ `tester.takeException() == null`; kích thước FAB/nút ba chấm/AppButton ≥48; `find.byTooltip('Lên lịch chuyến mới')`; `find.bySemanticsLabel` thấy MSG-ERR/MSG-NET.
- [ ] **TC-07** (AC-10) `test/itinerary_flow_test.dart`, `test/trips_screen_today_test.dart` và `test/trip_create_widget_test.dart`: cập nhật host sang `ProviderScope` và fake dùng cùng `AppState`, giữ mọi `expect`, gồm `state.trips` rỗng sau xoá, nhãn nhóm, `Icons.more_vert`, copy, nút và đích điều hướng. Các ca BUG-001 giữ kỳ vọng sắp/đang/đã đi bằng `phase` tiêm từ repository; ca xác nhận xoá dùng AppState và nguồn ngày cố định tại cầu nối. Chạy `flutter test --coverage && bash scripts/ci/check-coverage.sh`, `flutter analyze`, `flutter build apk --flavor dev --debug` và `flutter build apk --flavor dev --debug -t lib/main_dev.dart`; tìm `L10n.` trong `lib/features/trips/` không có kết quả.
- [ ] **UI:** Chụp máy thật bốn trạng thái, danh sách chuẩn và hộp thoại xoá. Đối chiếu `rd-11-chuyen-di-cua-toi.png`, `rd-11-chuyen-di-cua-toi@states.png` và MASTER §6, đính kèm ảnh ở PR.
- [ ] **TC-08** (AC-3, AC-8): bổ sung vào `test/core/shared/trip_list/trip_manage_test.dart` và `test/itinerary_flow_test.dart`. Danh sách có trang rỗng trước `total`, offset sai hoặc `id` trùng thì dừng ở ST-ERROR, Thử lại gọi từ offset 0. Bấm xác nhận xoá hai lần trong khi đang chờ thì repository chỉ nhận một lần. Hoàn tất xoá khi đã quay về màn trước không mở snackbar hoặc hộp thoại trên màn đã đóng. Response danh sách cũ đến sau khi xoá không làm chuyến xuất hiện lại.

- [ ] **TC-09** (AC-6, AC-8, AC-11) `test/trip_create_widget_test.dart` và `test/itinerary_flow_test.dart`: khởi động `TravelConnectApp(launch: LaunchStore(onboarded: true, signedIn: true))` trong `appRoot` với từng bộ `fakeOverrides` và `remoteOverrides`. Tạo chuyến, lưu một phương án lịch, rồi mở RD-11 qua nút “Chuyến đi của tôi” trong mục “Chuyến của bạn”. Mở lại lịch đã lưu, sửa chuyến, xác nhận xoá rồi về Trang chủ. UUID giữ nguyên khi sửa và chuyến biến mất ở cả hai màn sau khi xoá. Dữ liệu fixture còn nguyên. Bản dev có ba chuyến fixture. Bản mặc định mở RD-11 bằng nguồn `AppState` trong bộ nhớ. Fixture “Hội An” đủ ngày mở `ItineraryScreen` ở chế độ chỉ đọc. Lượt AI đang chạy hoặc chờ chọn giữ đích mở cũ. Xoá chỉ bỏ lượt thuộc chuyến đã chọn và danh sách tải lại không hiện chuyến đó.

**Map TEST_PLAN:** không căn cứ TEST_PLAN của travel-spec (Sang chốt 20/12).
**Eval AI:** n/a — phiếu không gọi AI.

## 11. Giả định & Câu hỏi mở

- 🟡 **A1 — Contract nháp.** `trip-manage.md` v0.1-draft ở `docs/rd-spec` @ `9c3e46d` là nguồn để dựng mock. §6 ghi CASC-E đang chờ. Khi hợp đồng backend được chốt, phiếu tích hợp riêng sẽ thêm remote repository và đổi override ở `remoteOverrides` theo master plan §2.
- 🟡 **A2 — Nguồn `phase`.** Contract §1.2/CQ-D01 dùng giờ Việt Nam. Repository giả chỉ mô phỏng luật này cho chuyến `AppState`, với mốc có thể tiêm trong test. Fixture/backend cung cấp `phase` trực tiếp; RD-11 không chia nhóm theo đồng hồ thiết bị. Giữ kỳ vọng của ba ca BUG-001.
- 🟡 **A3 — Thứ tự trên Trang chủ.** AC-CD-40.5 xếp chuyến vừa tạo lên đầu, còn CQ-D01 xếp theo ngày đi và ngày về. TASK-005 cần đối chiếu chênh lệch này theo thứ tự ưu tiên nguồn trong `CLAUDE.md`. RD-11 giữ thứ tự response trong từng nhóm.
- 🟡 **A4 — Thiếu `travelerCount`/"Người đi".** Design RD-11 dữ liệu ghi `Trip.travelerCount` chưa có trong `TripSummary` và dặn ẩn ô "Người đi", không hiện 0 ⇒ phiếu ẩn ô này; `memberCount` chỉ giữ trong entity, không dùng thay.
- 🟡 **A5 — Thiếu "hôm nay là ngày thứ mấy" trong contract.** Contract không trả `currentDay`; design cần "Ngày {n}/{tổng}". Phiếu suy `n` từ `nextActivity.date` khi có, nếu không lấy ngày hiện tại theo `Asia/Ho_Chi_Minh` (UTC+7) so với `startDate` và kẹp 1..`calendarDays`; `phase` vẫn do backend quyết; thiếu `startDate`/`calendarDays` hiện "chưa xác định". Nếu Sang muốn backend trả thêm `currentDay` thì bổ sung contract + DTO sau.
- 🟡 **A6 — Lệch nhãn trạng thái giữa PRD/contract/design.** AC-CD-40.3 thiếu "Đã lưu lịch trình" nhưng PRD Mục 5 (`PRD.md:1333`) và contract §3.1 có đủ 6; design RD-11 dùng "Chờ chọn phương án", "Có phương án mới", "Chưa tải về máy" và ghi chú cần thống nhất. Phiếu dùng đúng 6 chữ contract/PRD; `saved` hiện dòng ngày (không hiện chữ "Đã lưu lịch trình" trên thẻ, theo design/UI cũ); "Chưa tải về máy" là nhánh offline đã tải (RD-39g) ngoài phạm vi. Cần thống nhất design/PRD ở phiếu design riêng.
- 🟡 **A7 — Các phần design làm sau.** Ví, xác minh email, trang Quản lý đầy đủ, đổi bìa, ghi chú/kỷ niệm, rời chuyến thật và xuất/nhìn lại thuộc các phần ngoài phạm vi ở §1. Mục quản lý cũ cho chuyến AppState tiếp tục mở form sửa.
- 🟡 **A8 — Các đích hiện có.** RD-63/61/62/31/13 và Home bản mới thuộc các phiếu sau. Fixture đủ ngày mở `ItineraryScreen` chỉ đọc, hiện dữ liệu tóm tắt, cho biết chi tiết lịch “chưa xác định” và không tạo `Trip` giả. Khi thiếu ngày, chuyến cục bộ mở `TripInfoScreen` với đối tượng gốc; fixture giữ đích `TripInfoScreen()` để tạo mới, nếu lưu thì tạo chuyến cục bộ riêng. Hai nút ở RD-11b giữ đích tạo mới.
- 🟡 **A9 — Ngân sách 24 file ⇒ gộp file.** Để giữ ≤24 file: DTO list + deletion-preview + deleted nằm chung `trip_manage_dto.dart` (cùng contract `trip-manage`, chung file sinh), domain/repo list + delete nằm chung `trip_manage.dart` trong `core/shared/trip_list/` (feature `trips` chỉ còn controller + presentation), provider repository đặt trong file controller state (không tách `<x>_repository_provider.dart`). Không đổi kiến trúc/luật 03 (feature `trips` chỉ import shared, shared không import feature); nếu Sang muốn tách file theo đúng cây mẫu thì nâng ngân sách hoặc tách phiếu.
- 🟡 **A10 — Rỗng có hai hành động.** RD-11b có câu phụ và nút chữ, dựng riêng ở nhánh dữ liệu rỗng của `AsyncStateView` bằng component hiện có. Giữ một nút chính theo ST-EMPTY và API chung `StateView`/`AsyncStateView`.
- 🟡 **A11 — `updatedAt` ở dòng chờ duyệt.** §3.1 ghi bắt buộc, còn §2.1 quy tắc 4 và mock §5 chỉ cho thấy `id` và tên chủ. Ngoại lệ tương thích ở DTO: giữ `membership` có `status` và `ownerDisplayName`; nhận `updatedAt` null/thiếu riêng với `pending_approval`, bắt buộc ISO UTC ở các dòng còn lại. Fixture pending dùng null. Bảng §5 giữ mô hình contract; ghi chênh lệch khi chốt hợp đồng backend.
- 🟡 **A12 — Phân trang danh sách.** RD-11 gọi một lần không `phase`, `limit = 50`, nối `offset` tới `pagination.total` (cùng endpoint, không thêm endpoint); nếu nhiều chuyến hơn 50 vẫn tải đủ. `counts` lấy từ response đầu; dòng chờ duyệt không tính vào counts ba nhóm. Nếu Sang muốn ba lời gọi theo `phase` (contract §1.4 cho phép) thì đổi controller, UI giữ nguyên.
- 🟡 **A13 — Cầu nối theo quyết định của Sang.** Giữ một phiếu và duy trì tạo, mở, sửa, xoá ở cả hai bản chạy. Bản mặc định dùng mock chỉ từ AppState; bản dev có thêm fixture qua `fakeOverrides`. Sau khi có backend, đổi repository ở `remoteOverrides`; các màn cũ dùng đối tượng cục bộ trong giai đoạn chuyển tiếp.
- 🟡 **A14 — Hồi quy.** Chỉ sửa cách dựng test cũ, gồm giữ kiểm `state.trips` sau xoá. Test hồi quy dùng cùng đối tượng gốc AppState; các trường hợp contract RD-11 dùng dữ liệu tiêm riêng.
- 🟡 **A15 — Ảnh nghiệm thu.** TASK-003 chuyển việc chụp 4 trạng thái sang TASK-004. Khi thi công, chụp 4 trạng thái, danh sách có dữ liệu và hộp thoại xoá trên máy thật, đối chiếu export trong PR theo rule 08. Ghi phần còn thiếu vào journal nếu chưa có thiết bị.
- 🔴 **Q1 — Cổng ADR treo** như TASK-002/003 (Sang chốt 20/12 không căn cứ ADR); không chặn phiếu theo master plan.

## 12. Files to Create/Modify

- lib/core/network/api_client.dart — sửa
- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/arb/app_vi.arb — sửa
- lib/core/l10n/gen/app_localizations.dart — sửa (sinh bởi flutter gen-l10n)
- lib/core/l10n/gen/app_localizations_vi.dart — sửa (sinh bởi flutter gen-l10n)
- lib/app/app.dart — sửa
- lib/features/itinerary/presentation/itinerary_screen.dart — sửa
- lib/core/shared/trip_list/domain/trip_manage.dart — tạo mới
- lib/core/shared/trip_list/data/dto/trip_manage_dto.dart — tạo mới
- lib/core/shared/trip_list/data/dto/trip_manage_dto.freezed.dart — tạo mới (sinh bởi build_runner)
- lib/core/shared/trip_list/data/dto/trip_manage_dto.g.dart — tạo mới (sinh bởi build_runner)
- lib/core/shared/trip_list/data/fake_trip_manage_repository.dart — tạo mới
- lib/core/shared/trip_list/state/trip_list_controller.dart — tạo mới
- lib/features/trips/state/trip_deletion_controller.dart — tạo mới
- lib/features/trips/presentation/trips_screen.dart — sửa
- pubspec.yaml — sửa
- assets/fixtures/trip/trips_user_a.json — tạo mới
- assets/fixtures/trip/trips_pending.json — tạo mới
- assets/fixtures/trip/deletion_preview.json — tạo mới
- test/fixtures_contract_test.dart — tạo mới
- test/core/shared/trip_list/trip_manage_test.dart — tạo mới
- test/trip_create_widget_test.dart — sửa
- test/itinerary_flow_test.dart — sửa
- test/trips_screen_today_test.dart — sửa

---

**Bằng chứng `Parallel`** (`TASKS_DIR=C:/Users/SF/project/travel-spec-task-002/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-004`, 20/12/2026):

```
# File TASK-004 đụng chung với task khác (nhóm việc Must còn lại)
(không có — §12 rời hoàn toàn ⇒ đủ điều kiện Parallel: yes về mặt file)
```
