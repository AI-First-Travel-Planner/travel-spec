# TASK-039: RD-13i, 13m — Hoạt động và hai người cùng sửa, dải báo trên lịch trình (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-037-di-cung-nhau (3/3) — TASK-037 thành viên, mời, xin vào, rời chuyến + repository giả nền → TASK-038 bình chọn → **TASK-039 hoạt động, hai người cùng sửa**
**Dependencies**: TASK-037 (blocks) — cần `CollabScreen` có hàng tab và `initialTab`, thư mục fixture `assets/fixtures/collab/` đã khai ở `pubspec.yaml` · TASK-038 (file) — cùng sửa `lib/features/trip_collab/presentation/collab_screen.dart`; dòng nhật ký về bình chọn chuyển sang tab Bình chọn khi tab đó có · các phiếu sóng 3a đụng lịch trình (TASK-028 → TASK-035) (file) — cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`; xếp lượt, rebase · các phiếu sóng 3a (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb` (+ 2 file sinh), `test/fixtures_contract_test.dart` · `collab.md` v0.1-draft §2.17, `itinerary.md` v0.1-draft §2.4 (contract, nháp) — chạy bằng repository giả
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 037, 038, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 035, 037, 038, 040, 043) · `test/fixtures_contract_test.dart` (028, 029, 032, 034, 037, 038) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 037, 038, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 037, 038, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 037, 038, 043, 044) · `lib/features/itinerary/presentation/day_plan_view.dart` (028, 030, 031, 032, 034) · `lib/features/itinerary/presentation/itinerary_screen.dart` (028, 030, 031, 040) · `lib/features/trip_collab/presentation/collab_screen.dart` (037, 038). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Từ 31/12/2026 màn RD-13 và kho thành viên do TASK-230 đến 233 dựng (thay TASK-037), không có `CollabScreen` và hàng tab: soát lại phụ thuộc, §12 và contract trước khi làm. Bản cũ: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Thêm tab **Hoạt động** vào RD-13 (khung RD-13i) và dải báo **hai người cùng sửa** trên lịch trình RD-63 (khung RD-13m):

- Nhật ký thay đổi của chuyến: việc người khác thêm hoặc sửa, chia theo ngày ("Hôm nay", "Hôm qua", ngày cụ thể), tải thêm dòng cũ.
- Khối "Hai người cùng sửa giờ" ở đầu tab Hoạt động khi một hoạt động bị hai người sửa lệch `version`: người dùng chọn "Của bạn" hoặc "Của {tên}", có "Hoàn tác" (AC-CD-47.2, AC-LT-25.7).
- Chấm đỏ trên tab "Hoạt động" khi còn xung đột chưa chọn.
- Trên RD-63: dải "{tên nơi}: hai người cùng sửa" / "Chọn bản muốn giữ", chạm mở RD-13 ở tab Hoạt động.
- Xung đột là dữ liệu dùng chung giữa `itinerary` (RD-63) và `trip_collab` (RD-13), nên đặt ở `lib/core/shared/edit_conflict/` (master plan §2 luật 5).

**Ngoài phạm vi:**
- Gửi lại thao tác sửa thật (`PATCH …/activities/{id}`) và hàng đợi thao tác lúc mất mạng (AC-CD-47.4, R-00.4): lịch trình trong app còn là dữ liệu cục bộ; phần nối máy chủ thuộc TASK-021 → 024 và kho lưu offline chưa duyệt (ADR-AP).
- Đổi giờ của hoạt động trong lịch trình cục bộ khi chọn bản giữ (§11 Q2).
- Mở đúng ngày ở lịch trình hoặc tab Chi tiêu khi chạm một dòng nhật ký (§11 Q3).
- Đẩy thay đổi tức thì (WebSocket `trip.changed`, `realtime.md`): chưa duyệt; tab đọc lại khi mở và khi kéo xuống.
- Mục "Thành viên" ở menu ba chấm RD-63: RD-63 chưa có menu ba chấm.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-47 (`PRD.md:739`): AC-CD-47.1, 47.2, 47.3. FR-LT-25 AC-LT-25.7 (`PRD.md:457`). R-07.6, NFR-13, NFR-14 |
| Feature list v1.6 | F-47 (`FEATURE-LIST.md:225`), SCR-EU-13 |
| Userflow v1.1 | UF-07 (`USERFLOW.md:320`: "Hai người sửa cùng một hoạt động · R-07.6 → RD-13m Báo trên lịch trình, chọn bản giữ") |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`: "Bố cục" (Tab Hoạt động; "Trên lịch trình (RD-63)"), bảng Trạng thái (dòng "Chưa có hoạt động", "Chọn bản giữ lại"), "Tiêu chí hiển thị" (hai người cùng sửa giờ), "Ghi chú" (Q-09), khung RD-13i, 13m. `rd-63-lich-tung-ngay-tuy-chinh.md` dòng "Hai người cùng sửa" (`:70`). Export `exports/screens/rd-13-di-cung-nhau@states.png` (RD-13i, RD-13m). Prototype `spikes/design/man-13.js` (`SCREEN.log`, `note13`, `ACT.fix13`, `ACT.log13`, `ACT.tab13`) |
| Contract | `docs/rd-spec/api-contracts/collab.md` v0.1-draft §1.2 (sửa theo thao tác), §2.17, §3.5, §5; `itinerary.md` §2.4 (`409 ITINERARY_ACTIVITY_VERSION_CONFLICT`, `details.currentActivity`), §3.3, §4; `realtime.md` §3.2 (chỉ để biết) |
| Kiến trúc | Master plan §2 (luật 5: dùng chung ở `lib/core/shared/`); TASK-037 (`CollabScreen`) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-037: nền, màn khung, tab Thành viên. TASK-038: tab Bình chọn. TASK-039: `ActivityLogRepository`, tab Hoạt động, `lib/core/shared/edit_conflict/`, dải RD-63 |

## 3. Yêu cầu chức năng

- **FR-T039-1 — Nhật ký: domain, DTO, repository giả.**
  - `lib/features/trip_collab/domain/activity_log.dart`: entity `ChangeLogEntry { id, at, actorName, action, targetType?, targetId?, summary }`, `ChangeLogPage { entries, hasMore }`; interface `ActivityLogRepository.fetch(tripId, {before, limit = 30})` trả `Future<Result<ChangeLogPage>>`.
  - `data/dto/activity_log_dto.dart` (`freezed` + `json_serializable`), kèm extension `toDomain()` trong cùng file (không tách mapper để giữ trần file, §12). Chỉ field ở §5; field lạ bỏ qua; `action` lạ vẫn nhận (app chỉ hiện `summary`, contract §3.5).
  - `data/fake_activity_log_repository.dart`: đọc `collab/activity_log` qua `FixtureLoader`, mỗi `tripId` một bản sao; `before` cắt danh sách sau dòng có id đó, `limit` giới hạn, `hasMore` đúng theo phần còn lại. Đọc `mockScenarioProvider` (`empty` → rỗng; `error`, `offline` → `scenarioFailure`).
  - `state/activity_log_controller.dart`: khai `activityLogRepositoryProvider` (mặc định ném `UnimplementedError`; đặt ở file này thay cho `data/…_provider.dart` để giữ trần file) và `AsyncNotifier` theo `tripId`: tải trang đầu, `loadMore()` gọi với `before` = id dòng cuối, nối thêm, chặn gọi chồng.
  - `lib/core/di/data_overrides.dart`: cả hai danh sách trỏ `FakeActivityLogRepository` và `FakeEditConflictRepository`, comment `// chưa có backend`. `devOverridesWith` dựng `FakeEditConflictRepository(seedConflicts: true)`; `remoteOverridesWith` dựng `seedConflicts: false` (bản thật không có máy thứ hai nên không giả xung đột; test RD-63 cũ dùng `remoteOverrides` nên không thấy dải, §11 Q5).
- **FR-T039-2 — Tab Hoạt động (RD-13i).**
  - `collab_screen.dart`: đăng ký tab `CollabTab.activity` nhãn "Hoạt động", có chấm đỏ (nhãn đọc màn hình "Có việc cần xem") khi `editConflictProvider(tripId)` có xung đột. `initialTab: CollabTab.activity` mở thẳng tab này.
  - `presentation/activity_tab.dart`: khối xung đột (FR-T039-4) ở đầu, rồi nhật ký chia nhóm theo ngày địa phương của `at`: "Hôm nay", "Hôm qua", ngày khác `dd/MM/yyyy`. Mỗi dòng: chữ cái đầu của người làm, tên người làm (đậm), `summary` nguyên văn ở dòng dưới, giờ `HH:mm` bên phải.
  - Cuộn tới cuối mà `hasMore` thì tải thêm, có vòng chờ ở cuối danh sách; lỗi tải thêm hiện dòng "Thử lại" ở cuối, không xoá dòng đã có. Kéo xuống để tải lại.
  - Chạm dòng `targetType = poll` khi có tab Bình chọn: chuyển sang tab đó. Dòng khác không bấm được (§11 Q3).
  - Rỗng và không có xung đột: nhân vật chào, "Chưa có hoạt động", "Những gì người khác thêm hoặc sửa trong chuyến sẽ hiện ở đây." (AC-CD-47.1).
- **FR-T039-3 — Xung đột dùng chung: domain, DTO, repository giả.**
  - `lib/core/shared/edit_conflict/domain/edit_conflict.dart`: entity `EditConflict { tripId, activityId, placeName, date?, mine: ActivityTime, theirs: ActivityTime, theirsVersion, otherName? }`, `ActivityTime { startTime, durationMinutes? }` (giờ kết thúc = bắt đầu + thời lượng; thiếu thời lượng thì không có giờ kết thúc); interface `EditConflictRepository`: `pending(tripId)` → `Result<EditConflict?>`, `keepMine(conflict)`, `useTheirs(conflict)`, `restore(conflict)` (cho "Hoàn tác").
  - `data/dto/edit_conflict_dto.dart` (`freezed` + `json_serializable`) kèm `toDomain()`: đọc thân lỗi `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` (`error.code`, `error.details.currentActivity`) và thân `PATCH` đã gửi (`version`, `startTime`, `durationMinutes`, contract `itinerary.md` §2.4).
  - `data/fake_edit_conflict_repository.dart`: đọc `collab/edit_conflict` (xem §5) và `collab/activity_log` qua `FixtureLoader`. `otherName` = `actor.displayName` của dòng nhật ký mới nhất có `targetId` trùng `currentActivity.id` (contract không có tên người sửa trong lỗi 409, §11 Q1). `seedConflicts = true`: mỗi `tripId` có một xung đột từ fixture cho tới khi chọn bản; `seedConflicts = false`: không có xung đột cho tới khi test gọi `seed(tripId)`. `restore` đặt lại. `mockScenario` `empty` → không có xung đột; `error`, `offline` → `scenarioFailure`.
  - `state/edit_conflict_controller.dart`: khai `editConflictRepositoryProvider` (mặc định ném `UnimplementedError`) và `editConflictProvider` (family theo `tripId`) dùng cho cả RD-13 và RD-63.
- **FR-T039-4 — Chọn bản giữ lại (RD-13i, AC-CD-47.2).** Khối nền cảnh báo: tiêu đề "Hai người cùng sửa giờ", câu "{tên nơi}, ngày {n}. Bạn giữ bản nào?" (`n` = thứ tự `date` tính từ ngày đầu chuyến; thiếu thì "ngày chưa xác định"), hai nút cạnh nhau: "Của bạn" và "Của {tên}" (thiếu tên thì "Của chưa xác định"), mỗi nút ghi giờ bắt đầu cỡ lớn và "tới {giờ kết thúc}" (thiếu thời lượng thì bỏ dòng này). Chạm "Của bạn" gọi `keepMine`, snackbar "Đã giữ bản của bạn"; chạm "Của {tên}" gọi `useTheirs`, snackbar "Đã dùng bản của {tên}". Snackbar có "Hoàn tác" 5 giây, chạm thì `restore` và khối hiện lại. Xong thì khối và chấm đỏ ẩn, dải RD-63 ẩn. Lỗi, mất mạng: snackbar `stateErrorMessage`/`stateOfflineMessage`, khối giữ nguyên.
- **FR-T039-5 — Dải báo trên RD-63 (RD-13m).**
  - `day_plan_view.dart`: thêm tham số tuỳ chọn `notices` (`List<Widget>`, mặc định rỗng), chèn ngay dưới ảnh bìa, trên hàng ngày (đúng chỗ trong export RD-13m). Không đổi gì khác.
  - `itinerary_screen.dart` (lịch đã lưu của chuyến cục bộ): watch `editConflictProvider(trip.id)`; có xung đột thì truyền một dải: biểu tượng cảnh báo, "{tên nơi}: hai người cùng sửa", dòng phụ "Chọn bản muốn giữ", mũi tên; cả dải là một vùng chạm, mở `CollabScreen(tripId: trip.id, title: trip.title, hasItinerary: true, initialTab: CollabTab.activity)`. Đang tải, lỗi, không có xung đột: không hiện gì (dải chỉ là báo phụ, không chặn lịch trình).
  - Quay về RD-63 sau khi chọn bản: dải tự ẩn theo `editConflictProvider`.

## 4. Giao diện & Trạng thái

Màn: tab Hoạt động của RD-13 (khung RD-13i) và dải trên RD-63 (khung RD-13m). Design page `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`, `rd-63-lich-tung-ngay-tuy-chinh.md`; export `specs/afp-design/app/exports/screens/rd-13-di-cung-nhau@states.png` (khung RD-13i, RD-13m); prototype `spikes/design/man-13.js`. Component theo `MASTER.md`: `Tabs`, `Avatar`, `ListRow`, `Banner`, `Snackbar`, `StateView`, `Mascot`. Khối chọn bản giữ lại và dòng nhật ký chưa có trong MASTER: dựng trong feature bằng token có sẵn, màu cảnh báo theo token `warning`.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang tải trang đầu nhật ký | `StateView.loading` | Không |
| Lỗi | 5xx, `ApiFailure` | `StateView.failure` `stateErrorMessage` | "Thử lại" |
| Mất mạng | `OfflineFailure` | `StateView.failure` `stateOfflineMessage` | "Thử lại" |
| Rỗng | Nhật ký rỗng, không có xung đột | "Chưa có hoạt động", "Những gì người khác thêm hoặc sửa trong chuyến sẽ hiện ở đây." | Kéo xuống tải lại |
| Có nhật ký | Có dòng | Nhóm theo ngày, mỗi dòng tên, `summary`, giờ | Cuộn tải thêm; chạm dòng bình chọn |
| Đang tải thêm · lỗi tải thêm | `loadMore` | Vòng chờ cuối danh sách · dòng "Thử lại" | "Thử lại" |
| Hai người cùng sửa | Có `EditConflict` | Khối "Hai người cùng sửa giờ" ở đầu tab; chấm đỏ trên tab; dải ở RD-63 | "Của bạn" · "Của {tên}" |
| Chọn bản giữ lại | Sau khi chọn | Snackbar "Đã giữ bản của bạn" hoặc "Đã dùng bản của {tên}" | "Hoàn tác" |
| Xung đột tải lỗi | `pending` lỗi | Tab: không hiện khối, nhật ký vẫn hiện; RD-63: không hiện dải | Tải lại tab |

## 5. Giao diện tích hợp & Dữ liệu

Chưa có backend. Hai repository giả **mô phỏng**:

| Hàm | Endpoint mô phỏng | Request (field dùng tới) | Response dùng tới |
|---|---|---|---|
| `ActivityLogRepository.fetch` | `GET /api/app/v1/trip/trips/{tripId}/activity-log` (`collab.md` §2.17) | `limit` 1–50 (30); `before` UUIDv7 khi tải thêm; `actor` không gửi (mặc định `others`, AC-CD-47.1) | `ChangeLogEntry[]`, `hasMore` |
| `EditConflictRepository.pending` | Lỗi `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` của `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` (`itinerary.md` §2.4) | Thân đã gửi: `version`, `startTime`, `durationMinutes` | `error.code`, `error.details.currentActivity` |
| `keepMine` | Gửi lại `PATCH …/activities/{activityId}` với `version` = `currentActivity.version` và giờ của mình (`collab.md` §2.17 quy tắc 3) | `version`, `startTime`, `durationMinutes` | `200 ItineraryResult` (chỉ xét thành công) |
| `useTheirs` | Không gọi máy chủ; bản thật đọc lại lịch `GET …/itinerary` (`itinerary.md` §2.1) | — | — |

Bản giả chỉ cập nhật trạng thái trong bộ nhớ, không gửi gì.

DTO `ChangeLogEntry` (§3.5):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá dòng, `before` |
| `at` | ISO UTC | không | Nhóm ngày, giờ |
| `actor.displayName` | string | không | Tên, chữ cái đầu; `otherName` của xung đột |
| `action` | string | không | Không hiện; giá trị lạ bỏ qua |
| `targetType`, `targetId` | string, UUIDv7 | `targetId` có | Chạm dòng bình chọn; ghép tên người sửa với xung đột |
| `summary` | string | không | Dòng mô tả |

Không đọc: `actor.accountId`, `before`, `after` (§11 Q4).

DTO xung đột (`currentActivity`, `Activity` của `itinerary.md` §3.3, đọc tối thiểu): `id`, `version`, `startTime`, `durationMinutes` (nullable), `place.name`, `date` (nullable; nếu GĐ1 §3.4 không có thì luôn `null`, hiện "ngày chưa xác định").

Fixture:
- `assets/fixtures/collab/activity_log.json`: envelope `collab.md` §2.17 nguyên văn (Minh dời Quán Bà Dưỡng sang 12:30, `targetId …a1004`). Thêm cùng shape đủ để thử nhóm ngày và tải thêm: tối thiểu 35 dòng trải "hôm nay", "hôm qua" và ngày cũ hơn, một dòng `targetType = poll`, một dòng `action` lạ; `at` của fixture là ngày cố định nên test dùng đồng hồ giả.
- `assets/fixtures/collab/edit_conflict.json`: `{ "request": <thân PATCH §2.4>, "response": <envelope lỗi 409> }`. `request`: `version` 3, `startTime` "14:00", `durationMinutes` 120 (ví dụ §2.4 đổi giờ). `response.error`: `code` `ITINERARY_ACTIVITY_VERSION_CONFLICT`, `messageVi`/`messageEn` theo `itinerary.md` §4, `details.currentActivity` với `id …a1004`, `version` 4, `startTime` "12:30", `durationMinutes` 60, `place.name` "Quán Bà Dưỡng".

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. Xung đột và nhật ký giả chỉ ở bộ nhớ; hàng đợi offline có mã hoá chờ ADR-AP (rule 02).

## 6. Quy tắc nghiệp vụ & Biên

- **Không ghi đè, người dùng chọn** (R-07.6, NFR-13, AC-CD-47.2, design Ghi chú Q-09): app không tự gộp, không tự chọn bản. Chưa chọn thì cả hai bản còn đó.
- **Sửa khác hoạt động không xung đột** (AC-CD-47.3): xung đột gắn đúng một `activityId`; app không báo gì cho hoạt động khác.
- **Nhật ký chỉ việc người khác** (contract §2.17 quy tắc 1): không gửi `actor`, máy chủ mặc định `others`.
- **`summary` do máy chủ dựng**: hiện nguyên văn, không ghép lại từ `action`, `before`, `after`. Tên người làm đã có trong `summary` (ví dụ contract), nên tên bị lặp ở dòng đậm (§11 Q4).
- **Tài khoản đã xoá**: `actor.displayName` là "Người dùng đã xoá" do máy chủ trả (BR-04); app hiện như tên thường.
- **Giờ**: `at` đổi sang giờ máy; nhóm "Hôm nay", "Hôm qua" tính theo ngày của máy.
- **Hoàn tác** 5 giây như mọi sửa có hoàn tác (`PRD.md:430`). Bản thật: "Hoàn tác" sau "Của bạn" là một thao tác sửa ngược, đi qua undo của `itinerary.md`; chưa nối nên chỉ bản giả có.
- **Bản giả**:

| Đầu vào | Kết quả giả |
|---|---|
| `fetch` lần đầu, `limit` 30 | 30 dòng mới nhất, `hasMore = true` |
| `fetch` `before` = id dòng thứ 30 | Phần còn lại, `hasMore = false` |
| `pending(tripId)` lần đầu, `seedConflicts = true` (hoặc đã `seed(tripId)`) | Xung đột từ `edit_conflict.json`, `otherName = "Minh"` (ghép từ dòng nhật ký `…a1004`) |
| `pending(tripId)`, `seedConflicts = false`, chưa `seed` | `null` |
| `keepMine` / `useTheirs` | `pending` trả `null` cho `tripId` đó |
| `restore` | `pending` trả lại xung đột cũ |
| `mockScenario` `empty` · `error` · `offline` | Rỗng, không xung đột · `ServerFailure` · `OfflineFailure` |

  Bản dev (`main_dev.dart`) có xung đột ở mọi chuyến cho tới khi chọn bản, vì không có máy thứ hai để gây xung đột thật (§11 Q2). Bản `main.dart` không giả xung đột.
- **Không log** `summary`, tên người, tên nơi (contract: PII).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `ITINERARY_ACTIVITY_VERSION_CONFLICT` | 409 | Hoạt động này vừa được người khác sửa. (`itinerary.md` §4) | This activity was just changed by someone else. | Không hiện câu này; dựng khối chọn bản giữ (FR-T039-4) và dải RD-63 |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `tripNotFound`, đóng RD-13 |
| `COMMON_VALIDATION_FAILED` | 422 | theo README §1.3 | | `StateView.failure` `stateErrorMessage` |
| `ITINERARY_ACTIVITY_NOT_FOUND` (khi giữ bản của mình) | 404 | theo `itinerary.md` §4 | | Snackbar `messageVi`, bỏ xung đột |
| `TRIP_NOT_EDITOR` (khi giữ bản của mình) | 403 | theo `itinerary.md` §4 | | Snackbar `messageVi`, giữ khối |
| Mất mạng · 5xx | — | — | — | Tải: `StateView` + "Thử lại". Chọn bản: snackbar, giữ khối |

`messageEn` null thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-13 (không ghi đè khi hai người sửa), NFR-14 (nhật ký thay đổi): app hiện đúng, không tự quyết.
- Rule 04: 4 trạng thái cho tab Hoạt động; không log PII.
- Accessibility: hai nút chọn bản ≥48dp, nhãn đọc màn hình đủ "Của bạn, 14:00 tới 16:00"; dải RD-63 là một vùng chạm có nhãn; chấm đỏ có nhãn "Có việc cần xem"; cỡ chữ 130% không vỡ khối hai nút ở màn 360dp.
- Rule 02: coverage ≥70%; repository giả, controller, nhóm ngày có test.

## 9. Acceptance Criteria (EARS)

- AC-1: WHILE tải nhật ký THE SYSTEM SHALL hiện đang tải; IF lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện lỗi kèm "Thử lại"; WHEN chưa có thay đổi và không có xung đột THE SYSTEM SHALL ghi "Chưa có hoạt động" và "Những gì người khác thêm hoặc sửa trong chuyến sẽ hiện ở đây." (AC-CD-47.1).
- AC-2: WHEN có nhật ký THE SYSTEM SHALL chia dòng theo "Hôm nay", "Hôm qua" và ngày, mỗi dòng có tên người làm, câu mô tả, giờ; WHEN cuộn tới cuối mà còn dòng cũ THE SYSTEM SHALL tải thêm.
- AC-3: WHEN một hoạt động bị hai người sửa lệch phiên bản THE SYSTEM SHALL hiện "Hai người cùng sửa giờ" ở tab Hoạt động với giờ của hai bản, chấm đỏ trên tab, và dải "{tên nơi}: hai người cùng sửa" trên lịch trình (AC-CD-47.2, AC-LT-25.7).
- AC-4: WHEN người dùng chạm dải trên lịch trình THE SYSTEM SHALL mở RD-13 ở tab Hoạt động.
- AC-5: WHEN người dùng chọn "Của bạn" hoặc "Của {tên}" THE SYSTEM SHALL ẩn khối, chấm đỏ và dải, báo "Đã giữ bản của bạn" hoặc "Đã dùng bản của {tên}" kèm "Hoàn tác"; WHEN chạm "Hoàn tác" THE SYSTEM SHALL hiện lại khối.
- AC-6: WHILE chưa chọn bản THE SYSTEM SHALL giữ cả hai bản, không tự ghi đè bản nào.

## 10. Test Cases

Test mới theo TDD (`test(TASK-039)` đỏ trước `feat(TASK-039)`, trừ khi `00-authority` §B). Không sửa kỳ vọng test cũ (hard rule #3). Test RD-63 hiện có (`test/itinerary_flow_test.dart`) dựng bằng `remoteOverrides`, nên không có dải và phải xanh nguyên trạng (§11 Q5). Test mới gọi `seed(tripId)` hoặc dùng `devOverrides` để có xung đột.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `activity_log.json`, `edit_conflict.json` qua dto (`test/fixtures_contract_test.dart`); thêm `action` lạ, field lạ; `currentActivity` thiếu `durationMinutes`, thiếu `date` | Đủ dòng, `hasMore`; `action` lạ vẫn đọc; xung đột đúng giờ hai bản, `placeName` "Quán Bà Dưỡng"; thiếu thời lượng → không có giờ kết thúc; thiếu `date` → `null` | — |
| TC-02 | `FakeActivityLogRepository`, `FakeEditConflictRepository` theo bảng "Bản giả" §6 | Đúng từng dòng; `otherName = "Minh"`; trạng thái theo `tripId` | — |
| TC-03 | `devOverrides`, `remoteOverrides` resolve hai provider | Đều là bản giả; `pending` có xung đột với `devOverrides`, `null` với `remoteOverrides` | — |
| TC-04 | Widget tab Hoạt động (đồng hồ giả cùng ngày fixture): đang tải · lỗi + "Thử lại" · mất mạng + "Thử lại" · rỗng (`empty`) | Đủ 4 trạng thái; rỗng đúng hai câu AC-CD-47.1 | SP-13 |
| TC-05 | Widget: nhật ký fixture | Có "Hôm nay", "Hôm qua", một ngày `dd/MM/yyyy`; dòng có "Minh", "Minh dời Quán Bà Dưỡng sang 12:30", giờ `HH:mm` theo giờ máy | — |
| TC-06 | Widget: cuộn tới cuối · tải thêm ở `offline` rồi "Thử lại" ở `normal` | Lần gọi thứ hai có `before`; đủ 35 dòng, không trùng · dòng "Thử lại" ở cuối, dòng cũ còn; sau thử lại đủ dòng | — |
| TC-07 | Widget: có xung đột | Khối "Hai người cùng sửa giờ", "Quán Bà Dưỡng, ngày chưa xác định. Bạn giữ bản nào?" (fixture không có `date`), nút "Của bạn" 14:00 "tới 16:00", "Của Minh" 12:30 "tới 13:30"; tab có chấm đỏ | SP-13 |
| TC-08 | Widget: "Của Minh" → "Hoàn tác" · "Của bạn" để snackbar đóng | Khối ẩn, snackbar "Đã dùng bản của Minh"; hoàn tác thì khối và chấm đỏ hiện lại · "Đã giữ bản của bạn", khối và chấm đỏ ẩn | SP-13 |
| TC-09 | Widget RD-63 (`ItineraryScreen` chuyến cục bộ có lịch) có xung đột → chạm dải | Dải "Quán Bà Dưỡng: hai người cùng sửa", "Chọn bản muốn giữ" nằm giữa ảnh bìa và hàng ngày; chạm mở RD-13, tab "Hoạt động" đang chọn | SP-13 |
| TC-10 | Widget RD-63: chọn bản ở RD-13 rồi quay về · `mockScenario = empty` | Dải không còn · không có dải | — |
| TC-11 | Widget: chạm dòng `targetType = poll` khi có tab Bình chọn · chạm dòng hoạt động | Chuyển sang tab Bình chọn · không đổi gì | — |
| TC-12 | Widget: cỡ chữ 130%, 360dp, khối hai nút và dải RD-63 | Không tràn | — |
| TC-13 | UI máy thật: RD-13i, RD-13m | Khớp export, trừ các chỗ ở §11 | — |

**Map TEST_PLAN:** SP-13 đề xuất ở TASK-037 §11 Q9; thêm bước "Hoạt động → chọn bản giữ lại; lịch trình có dải hai người cùng sửa". Không gọi AI.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** phiếu UI dữ liệu giả, `remoteOverrides` tạm trỏ bản giả; viết xong commit luôn. Phiếu không thêm package.

**Contract thiếu, câu hỏi mở (không tự chế):**
- **Q1 — tên người sửa trong xung đột:** `409 ITINERARY_ACTIVITY_VERSION_CONFLICT` chỉ có `currentActivity`, không có ai sửa. Phiếu này ghép tên từ dòng nhật ký mới nhất cùng `targetId`; không có dòng thì "Của chưa xác định". Đề xuất backend thêm `details.changedBy.displayName` (ghi ESCALATION khi nối).
- **Q2 — áp bản đã chọn vào lịch trình:** lịch trình trong app là dữ liệu cục bộ (`lib/core/models/models.dart`), không có `version` từng hoạt động. Bản giả chỉ ẩn xung đột, không đổi giờ trong lịch cục bộ, và có xung đột ở mọi chuyến cho tới khi chọn (tên nơi lấy từ fixture, có thể không có trong lịch của chuyến). Khi TASK-021 → 024 đưa lịch lên máy chủ: "Của bạn" gửi lại `PATCH`, "Của {tên}" đọc lại lịch; xung đột sinh từ chính lệnh sửa bị `409`. Cần Sang xác nhận chấp nhận bản dev như vậy.
- **Q3 — chạm dòng nhật ký:** design cho mở đúng ngày ở lịch trình hoặc tab Chi tiêu, Bình chọn. `ChangeLogEntry` có `targetType`, `targetId` nhưng không có ngày; lịch trình cục bộ không tra được `activityId`. Phiếu này chỉ làm dòng bình chọn.
- **Q4 — chữ của dòng nhật ký:** design hiện tên đậm rồi việc đã làm không có tên ("đã thêm Bán đảo Sơn Trà vào ngày 3"); contract `summary` có cả tên ("Minh dời Quán Bà Dưỡng sang 12:30"). Phiếu này hiện `summary` nguyên văn, chấp nhận lặp tên. Cách khác: backend trả `summary` không có tên người làm. Cần chốt với backend.
- **Q5 — bản giả của xung đột theo flavor:** bản dev giả xung đột ở mọi chuyến, `remoteOverrides` (bản `main.dart`, và các test cũ đang dùng nó) thì không. Nhờ vậy test RD-63 cũ không phải sửa. Đổi lại, xem dải RD-13m trên máy thật phải chạy bản dev (`main_dev.dart`).
- **Q6 — Q-09 của feature list:** design ghi cách xử lý hai người cùng sửa còn chờ Q-09; contract và PRD AC-CD-47.2 đã theo hướng "không ghi đè, người dùng chọn". Phiếu theo PRD.
- **Q7 — xung đột khác giờ:** design chỉ vẽ "Hai người cùng sửa giờ". Xung đột về ghi chú, ngày, nơi (cũng là `PATCH §2.4`) chưa có design; phiếu này chỉ dựng khối giờ, xung đột loại khác chưa hiện.

**Rủi ro:** `day_plan_view.dart` (1.036 dòng) bị nhiều phiếu sóng 3a cùng sửa; phiếu này chỉ thêm một tham số và một chỗ chèn để rebase dễ.

## 12. Files to Create/Modify

- `lib/features/trip_collab/domain/activity_log.dart` — tạo mới (entity + `ActivityLogRepository`)
- `lib/features/trip_collab/data/dto/activity_log_dto.dart` — tạo mới (kèm `toDomain`)
- `lib/features/trip_collab/data/dto/activity_log_dto.freezed.dart` — tạo mới
- `lib/features/trip_collab/data/dto/activity_log_dto.g.dart` — tạo mới
- `lib/features/trip_collab/data/fake_activity_log_repository.dart` — tạo mới
- `lib/features/trip_collab/state/activity_log_controller.dart` — tạo mới (kèm `activityLogRepositoryProvider`)
- `lib/features/trip_collab/presentation/activity_tab.dart` — tạo mới
- `lib/features/trip_collab/presentation/collab_screen.dart` — sửa
- `lib/core/shared/edit_conflict/domain/edit_conflict.dart` — tạo mới (entity + `EditConflictRepository`)
- `lib/core/shared/edit_conflict/data/dto/edit_conflict_dto.dart` — tạo mới (kèm `toDomain`)
- `lib/core/shared/edit_conflict/data/dto/edit_conflict_dto.freezed.dart` — tạo mới
- `lib/core/shared/edit_conflict/data/dto/edit_conflict_dto.g.dart` — tạo mới
- `lib/core/shared/edit_conflict/data/fake_edit_conflict_repository.dart` — tạo mới
- `lib/core/shared/edit_conflict/state/edit_conflict_controller.dart` — tạo mới (kèm `editConflictRepositoryProvider`)
- `assets/fixtures/collab/activity_log.json` — tạo mới
- `assets/fixtures/collab/edit_conflict.json` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa
- `test/features/trip_collab/collab_activity_test.dart` — tạo mới (TC-02 → TC-12)

Tổng 24 file, đúng trần. Để giữ trần, mapper nằm trong file dto (extension `toDomain`) và provider repository nằm trong file controller, khác khuôn master plan §2; tách ra khi viết bản `remote_*`. `pubspec.yaml` không sửa (TASK-037 đã khai thư mục). Khoá ARB mới tiền tố `activity…`, `conflict…`.
