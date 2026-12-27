# TASK-120: RD-57: sửa hoạt động trên lịch thật (đổi giờ, thời lượng, chuyển ngày, xoá, cố định, hoàn tác)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-051-lich-trinh-that (2/2): TASK-051 đọc lịch trình thật (RD-63, RD-57) → **TASK-120 sửa lịch trình thật**
**Dependencies**:
- TASK-051 (blocks, đã merge): `RemoteItineraryRepository`, `savedItineraryProvider`, RD-57 đọc lịch thật.
- TASK-028, TASK-029 (blocks, đã merge): khung RD-57, 57b, 57d, 57e, 57g, `ActivityDetailController`, `ItineraryEditor`.
- TASK-032, TASK-033 (blocks, đã merge): `ItinerarySaveDraft`, `SavedItineraryController.save`, chốt đang lưu.
- TASK-107 (file, **chưa merge**: trên `origin/main` chỉ có `19c1f53` và `4ab40f0`, đều là docs): trùng 3 file `itinerary_save.dart`, `day_plan_view.dart`, `test/staging/itinerary_staging_test.dart`. Đề xuất làm sau khi 107 merge. Nếu làm trước thì bên merge sau tự gộp, và phải chạy lại test của cả hai phiếu.
- `itinerary-api.md` v0.13 §2.8, §2.9, §3.4, §3.9, §4.1 (contract, đã ký). Staging có cả hai route (`/v3/api-docs` 24/12).

**Parallel**: no. Đã chạy `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-120` ngày 27/12 và đối chiếu với `origin/main`. Còn trùng với phiếu chưa merge:
- `lib/features/itinerary/presentation/day_plan_view.dart`: 030, 034, 039, 086, 088, 107.
- `lib/features/itinerary/domain/itinerary_save.dart`: 107.
- `test/staging/itinerary_staging_test.dart`: 107.
- `lib/core/l10n/strings.dart`: 030, 034, 040, 042. Phiếu chỉ thêm một hằng (`itineraryChangedElsewhere`), nên bên merge sau gộp dễ.

Các file còn lại chỉ trùng với phiếu đã merge, nên không chặn.

**Trạng thái**: Sang duyệt 27/12, sau khi `/task-review` chấm lại ra PASS (lần đầu BLOCKED). Sang đã chốt 27/12 các câu ở §11 mục A, ledger ở `docs/progress/journal/2026-12-27-task-120-sua-hoat-dong.md`. Complexity M là ngân sách công (task-write Bước 0 không cho ghi L). Quy trình theo rule 11 là **cỡ L** vì hai lý do: phiếu chạm luồng lịch trình (ngưỡng coverage 85%, như TASK-032), và đọc `place.origin`, một field ngoài contract đang ghim (§11 C).

## 1. Mục đích & Phạm vi

TASK-028 đã dựng đủ nút sửa ở RD-57, nhưng chỉ chạy trên dữ liệu giả. Ở lịch trên máy chủ, mọi nút đều báo "chưa hỗ trợ", vì `RemoteItineraryRepository` trả `UnsupportedFailure` (TASK-051 FR-T051-5). Staging đã có hai route:
- `PUT …/itinerary/activities`: lưu cả lịch.
- `PATCH …/activities/{activityId}`: đặt cố định.

Phiếu này nối các nút sửa của RD-57 vào hai route đó. Mọi lần ghi đi qua `SavedItineraryController`, đường lưu duy nhất đang có của lịch thật.

**Trong phạm vi**
- Đổi giờ bắt đầu (RD-57d), chip thời lượng, chuyển ngày (RD-57e), xoá (RD-57g): gửi `PUT` cả lịch (AC-LT-25.1, 25.4, 25.5).
- Công tắc "Cố định": gửi `PATCH` (AC-LT-25.6).
- Cảnh báo ở RD-57b (trùng giờ, ngoài giờ mở cửa): đọc từ `warnings` máy chủ trả. Giờ gợi ý "Đổi sang {giờ}" do app tự tính (AC-LT-25.2).
- Hoàn tác: gửi lại bản lịch ngay trước lần sửa (`PRD.md:431`).
- Xung đột `409 ITINERARY_VERSION_CONFLICT`: báo người dùng, tải lại, không ghi đè (AC-LT-25.7).

**Ngoài phạm vi**
- "Đưa lên trước" và "Đưa xuống sau" ở RD-57g: **ẩn** trên lịch thật, chờ CQ-IT-03 (§11 A1).
- Menu giữ lâu RD-63i: để phiếu riêng (§11 A5).
- Ẩn nút sửa với Người xem (R-07.4): chờ B-11 (§11 C).
- Thêm hoạt động: đã làm ở TASK-032, TASK-033.
- Ghi chú, ngân sách, nơi dự phòng (TASK-029): vẫn "chưa hỗ trợ", chờ B-13.
- Quản lý ngày (F-26), gợi ý chưa xếp giờ (F-27, TASK-088), tối ưu tuyến (§2.10).
- Gỡ `FakeItineraryRepository` khỏi `lib/`: thuộc B-16.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`, FR-LT-25) | AC-LT-25.1, 25.2, 25.4, 25.5, 25.6, 25.7. AC-LT-25.3 chờ CQ-IT-03. Dòng 431: quyền nhóm C, mỗi lần sửa lưu cả lịch kèm `version`, hoàn tác là lưu lại bản lịch ngay trước đó, nút Hoàn tác hiện 5 giây. R-05.1 → R-05.3, R-07.4 (§11 C), R-07.6, NFR-13 |
| FEATURE-LIST v1.6 | F-25 (Must) · SCR-EU-57 (57, 57b, 57d, 57e, 57g) · SCR-EU-M01 (chọn giờ) |
| USERFLOW v1.2 | UF-05 xem và sửa lịch trình |
| Design | `specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md` (bảng Trạng thái; các khung RD-57b, 57d, 57e, 57g) · `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (snackbar Hoàn tác) · export `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong.png`, `rd-57-chi-tiet-hoat-dong@states.png` · `MASTER.md` §5 (lưu, xung đột), §6 (4 trạng thái) |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.13: §2.8 `PUT activities`, §2.9 `PATCH activity`, §3.4 `Activity.warnings`, §3.9 `Itinerary.version`, §4.1 mã lỗi · `place-api.md` §3.2 `OpeningHours` · ngoài v0.13: `place.origin` (§11 C) |
| Backend thật | Staging `/v3/api-docs` 24/12: `PUT …/itinerary/activities` và `PATCH …/activities/{activityId}`. Ledger `2026-12-24-sua-lich-bang-put-activities.md` |
| Consumer | `afp-app` là consumer duy nhất của §2.8, §2.9 |
| Kiến trúc | rule 03 (luật lớp; chỉ tầng data gọi API) · rule 04 (lỗi, idempotency, 4 trạng thái) · TEST_PLAN SP-04 |
| Chain | 1/2 TASK-051: đọc (đã merge) · 2/2 TASK-120: sửa |

## 3. Yêu cầu chức năng

**FR-T120-1: Bản nháp sửa và bản hoàn tác.** Thêm vào `ItinerarySaveDraft` (`lib/features/itinerary/domain/itinerary_save.dart`) các hàm sau. Mỗi hàm trả bản nháp mới, không sửa bản cũ.
- `retime(activityId, startTime, endTime)`: đổi giờ của một hoạt động, giữ ngày.
- `moveTo(activityId, date, startTime, endTime)`: bỏ hoạt động khỏi ngày cũ, thêm vào `date`. Giữ `id`, để máy chủ hiểu là chuyển, không phải xoá rồi thêm.
- `remove(activityId)`: bỏ hoạt động khỏi thân. `PUT` thay toàn bộ danh sách, nên hoạt động vắng là bị xoá (§2.8).
- `undoOnto(Itinerary after)`: bản chụp (bản nháp dựng từ lịch **trước** lần sửa) đổi thành thân hoàn tác.
  - `version` lấy từ `after.version`.
  - Hoạt động có `id` không còn trong `after` thì đổi `id` thành `null`. Đó là nơi đã bị xoá, gửi lại như nơi mới.
- `isReflectedIn(Itinerary current)`: lịch `current` đã mang đúng nội dung của bản nháp chưa. Đúng khi đủ ba điều:
  - Mọi `id` của bản nháp có mặt với đúng ngày và giờ.
  - Mỗi dòng `id = null` có một hoạt động mới trùng `placeId`, ngày và giờ.
  - Không còn `id` nào mà bản nháp đã bỏ.

`id` không có trong bản nháp, hoặc `date` không có trong lịch, là lỗi lập trình: ném `ArgumentError`, giống `add` hiện có. Thân không gửi `isPinned` (vắng là giữ giá trị cũ), `isManuallyEdited`, `meals`, `lodgingOptions`, `validUntil` (§2.8: sửa thường bỏ các field này).

**FR-T120-2: Một nguồn lịch, một đường lưu.** Ở lịch thật (`serverBacked = true`):
- `ActivityDetailController` lấy lịch từ `savedItineraryProvider(tripId)`, không tự `load` riêng. RD-57 và RD-63 vì thế luôn thấy cùng một lịch. Controller theo dõi provider đó (`ref.listen`), nên provider còn sống khi RD-57 đang mở.
- Mọi lần `PUT` đi qua `SavedItineraryController.save(draft)`. Dùng lại chốt `_saving`: đang lưu dở thì lần gọi sau trả `null` và bị bỏ qua. Lưu xong, state của provider là lịch trong phản hồi, nên RD-63 tự vẽ lại, không cần gọi `reload()`.
- Không ghi `UnclearSave`. Bản ghi đó đối chiếu theo nơi được thêm (`PlaceKey`), không đối chiếu được đổi giờ hay xoá. Thử lại sau kết quả chưa rõ đối chiếu bằng `isReflectedIn` (§6 luật 5).
- Thêm `savedItineraryProvider`, `itinerarySaveRepositoryProvider` và `itineraryEditorProvider` vào `dependencies` của `activityDetailControllerProvider`.
- Lịch giả (`serverBacked = false`) giữ nguyên đường cũ qua `ItineraryRepository`.

Các thao tác, tất cả dựng từ `ItinerarySaveDraft.from(lịch đang giữ)`:
- RD-57d "Xong": `retime` với giờ mới, giữ thời lượng. Snackbar "Bắt đầu lúc {giờ}" + "Hoàn tác" (AC-LT-25.1).
- Chip thời lượng: `retime` giữ giờ bắt đầu, đổi giờ kết thúc. Không snackbar (TASK-028 FR-T028-4).
- RD-57e chọn ngày khác: `moveTo`, giữ giờ. Snackbar "Đã chuyển sang ngày {n}" + "Hoàn tác" (AC-LT-25.4).
- RD-57g "Xoá hoạt động": hộp hỏi như TASK-028 FR-T028-5, rồi `remove`. Đóng RD-57, RD-63 báo "Đã xoá" + "Hoàn tác" (AC-LT-25.5).
- Chip đổi ngay khi bấm (bản hiện tạm, như `_patched` hiện có). Lưu lỗi thì chip trả về giá trị cũ.

**FR-T120-3: Cố định qua `PATCH`.** `RemoteItineraryRepository.updateActivity` nhận `ActivityPatch` **chỉ có** `isPinned` thì:
- Gọi `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` với `{ version, isPinned }` (§2.9).
- Trả `ItineraryEdit` bọc `Itinerary` trong phản hồi.
- Gửi `version` của lịch (`Itinerary.version`). Mapper hiện lấy version của lịch làm fallback cho version từng hoạt động, nên hai số này trùng nhau.

Ở lịch thật, `ActivityDetailController` gọi hàm mới `SavedItineraryController.setPinned(activityId, isPinned, version)`. Hàm này bọc **cả lời gọi** `ItineraryRepository.updateActivity` trong `_write`, giống `save`. Nhờ vậy `PATCH` và `PUT` không chạy song song, và app không tự gây `409` cho chính mình. Xong thì state của provider là lịch phản hồi, nên RD-63 hiện icon ghim ngay (AC-LT-25.6).

Patch có field khác (`note`, `budgetVnd`, `backupPlaceId`, `date`, `startTime`, `durationMinutes`) vẫn trả `UnsupportedFailure`, không gọi mạng (B-13). Các hàm `deleteActivity`, `reorderDay`, `undo`, `searchPlaces`, `swapBackup` của repository giữ `UnsupportedFailure`.

**FR-T120-4: Cảnh báo và giờ gợi ý (RD-57b).** Hộp cảnh báo đọc `Activity.warnings` của lịch đang giữ, như TASK-028 FR-T028-3:
- `time_overlap` → "Trùng giờ với {tên}".
- `outside_opening_hours` → "Ngoài giờ mở cửa ({giờ mở} – {giờ đóng})".

Máy chủ không gửi giờ gợi ý (§3.4), nên app tự tính:
- Chuyển `suggestStartTime` từ `lib/features/itinerary/data/fake_itinerary_repository.dart` sang `lib/features/itinerary/domain/start_time_suggestion.dart`. Bản giả import lại từ đó. Cách tính giữ nguyên:
  - Thử lệch +15, −15, +30, −30… phút.
  - Chọn giờ gần nhất không trùng nơi khác cùng ngày, nằm trong giờ mở cửa nếu biết, và kết thúc trước 23:45.
  - Không có giờ hợp lệ thì trả `null`.
- Màn (`activity_detail_screen.dart`) lấy giờ gợi ý theo thứ tự: `warning.suggestedStartTime` nếu có, không có thì `suggestStartTime(activity, day)`. Tầng data không đổi.
- Có giờ gợi ý thì hiện nút "Đổi sang {giờ}". Chạm nút thì đi đường FR-T120-2 (`retime`) và báo "Bắt đầu lúc {giờ}" + "Hoàn tác".
- Không có giờ gợi ý thì chỉ hiện cảnh báo.
- Cảnh báo không chặn lưu (R-05.2).

**FR-T120-5: Hoàn tác là lưu lại bản lịch ngay trước đó** (`PRD.md:431`, Sang chốt 27/12).

`itineraryEditorProvider` đổi thành `NotifierProvider.family<ItineraryEditor, PendingUndo?, String>` theo `tripId`, không `autoDispose`, giống `unclearSavesProvider`. `dependencies`: `savedItineraryProvider`, `itineraryRepositoryProvider`, `itinerarySaveRepositoryProvider`. Provider giữ **một** bản hoàn tác đang chờ:

`PendingUndo { token, kind, before: ItinerarySaveDraft, after: Itinerary, activityId, expiresAt }`

`kind` có hai giá trị: `put` (đổi giờ, chuyển ngày, xoá) và `pin` (cố định). `expiresAt` = lúc lưu xong + `activityUndoDuration` (hiện là 5 giây, `activity_detail_screen.dart:24`, khớp `PRD.md:431`).

- **Ghi.** Mỗi lần lưu thành công ở lịch thật mà có Hoàn tác, controller ghi một `PendingUndo` mới với `token` do app sinh, thay bản cũ.
- **Bỏ.** Bản hoàn tác bị bỏ khi:
  - Snackbar đóng mà không phải do chạm "Hoàn tác" (hết giờ, vuốt bỏ, bị snackbar khác thay).
  - Có lần lưu khác thành công, kể cả lần không có Hoàn tác (chip thời lượng).
  - Quá `expiresAt`. Nhờ vậy, sau khi đăng xuất, bản hoàn tác cũ cũng không còn dùng được, không cần thêm cơ chế phiên như `UnclearSaves`.
  - Đã hoàn tác xong.
- **Gọi.** `undo(token, {required bool serverBacked})`. Cả `_snackWithUndo` ở RD-57 (`activity_detail_screen.dart`) và snackbar "Đã xoá" ở RD-63 (`day_plan_view.dart` `_openDetail`) đều gọi hàm này. Không còn gọi thẳng `ActivityDetailController.undo` hay `ItineraryRepository.undo`.
  - Lịch thật, token khớp bản đang giữ và chưa quá hạn:
    - `put`: gọi `SavedItineraryController.save(before.undoOnto(after))`.
    - `pin`: gọi `SavedItineraryController.setPinned(activityId, !isPinned, after.version)`.
    - Trả `ItineraryEdit(itinerary: phản hồi, undoToken: null)`.
  - Lịch thật, token không khớp hoặc đã quá hạn: trả `null`, không gửi gì, không báo gì.
  - Lịch thật, đang có lần lưu dở (`save` hoặc `setPinned` trả `null`): trả `null`, **giữ** bản hoàn tác tới `expiresAt`, để người dùng còn chạm lại được.
  - Hoàn tác lỗi ở RD-57 cũng như ở RD-63 (FR-T120-6): không có "Thử lại".
  - Lịch giả: chuyển cho `ItineraryRepository.undo(tripId, token)` như hiện nay. Token do repository giả sinh.
- **Không chạy lại.** Hoàn tác thành công thì không có Hoàn tác tiếp. Mỗi token chỉ dùng một lần.

Hoàn tác **không** dựng trên lịch mới nhất. Nó gửi bản chụp với `version` của lần lưu vừa xong. Nếu ai đó, kể cả máy khác, sửa lịch sau lần đó, máy chủ trả `409` và app xử lý như xung đột (`PRD.md:431`, AC-LT-25.7). Lần đọc lại xen giữa không đổi `version`, nên không làm hỏng hoàn tác.

**FR-T120-6: Xung đột, lỗi, RD-57 menu.**
- `409 ITINERARY_VERSION_CONFLICT` (§2.8, §2.9), ở RD-57 và ở snackbar Hoàn tác của RD-63:
  - Hiện câu `messageVi` máy chủ trả, kèm nút "Tải lại". Vắng `messageVi` thì dùng chuỗi mới `L10n.itineraryChangedElsewhere`: "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." Chuỗi này trùng câu trong contract §4.1 và MASTER §5. Không dùng `L10n.activityConflict` ("Hoạt động này vừa được người khác sửa."), vì xung đột tính trên cả lịch, không theo từng hoạt động.
  - RD-57 hiện hộp thoại. RD-63, khi Hoàn tác gặp `409`, hiện snackbar kèm nút "Tải lại".
  - Hoàn tác gặp mất mạng hoặc `5xx`, ở RD-63 hay RD-57: báo `stateOfflineMessage` hoặc `stateErrorMessage`, bỏ bản hoàn tác, rồi gọi `reload()` để màn hiện đúng lịch máy chủ đang giữ. Không có "Thử lại", vì lúc này không biết lần gửi đã vào hay chưa.
  - Chạm "Tải lại" thì gọi `savedItineraryProvider(tripId).notifier.reload()`, bỏ thao tác vừa làm, không ghi đè (AC-LT-25.7).
  - Mã cũ `ITINERARY_ACTIVITY_VERSION_CONFLICT` của bản giả đi cùng nhánh xử lý.
- Ở lịch thật, menu RD-57g chỉ còn "Xoá hoạt động". "Đưa lên trước" và "Đưa xuống sau" không hiện (§11 A1). Lịch giả giữ đủ ba dòng.
- `SavedItineraryController.reload()`: phản hồi về mà `version` nhỏ hơn lịch đang giữ (vì đã có lần lưu xong trong lúc đọc) thì bỏ phản hồi đó, không đè lịch mới bằng lịch cũ.
- Các lỗi khác xử lý theo §7.

## 4. Giao diện & Trạng thái

Màn chính: RD-57 Chi tiết hoạt động, gồm các khung RD-57, 57b, 57d, 57e, 57g.
- Page: `specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`.
- Export: `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong.png`, `rd-57-chi-tiet-hoat-dong@states.png`.

RD-63 (`rd-63-lich-tung-ngay-tuy-chinh.md`) chỉ thêm nút "Tải lại" khi Hoàn tác gặp `409`, không đổi bố cục.

Không thêm component. Chuỗi thêm đúng một: `L10n.itineraryChangedElsewhere` trong `lib/core/l10n/strings.dart` (FR-T120-6). Các chuỗi còn lại đã có trong lớp `L10n` (`lib/core/l10n/strings.dart`) từ TASK-028, TASK-029: `activityReload`, `activityDeleted`, `activityGone`, `undo`, `retry`, `itineraryEditUnsupported`. `stateOfflineMessage` và `stateErrorMessage` lấy qua `context.l10n` (ARB).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Mở RD-57, `savedItineraryProvider` chưa có lịch | Khung xương theo MASTER §6 (giữ của TASK-028) | Không |
| Đang lưu | Đã bấm, chờ `PUT` hoặc `PATCH` | Chip hoặc công tắc đã đổi tạm. Nút khác khoá tới khi xong (`_guard` hiện có) | Không |
| Rỗng | Hoạt động không còn trong lịch (`404 ITINERARY_ACTIVITY_NOT_FOUND`, hoặc không thấy `id` sau khi đọc lại) | Snackbar "Hoạt động này không còn trong lịch." rồi đóng màn | Không |
| Lỗi | `5xx`, body lạ, `422` | Trả giá trị cũ. Snackbar lỗi theo §7. Với `5xx` có "Thử lại" | "Thử lại" gửi lại đúng bản nháp (Hoàn tác thì không có "Thử lại", FR-T120-6) |
| Mất mạng | `OfflineFailure` | Trả giá trị cũ. Snackbar "Không có kết nối mạng…" (`stateOfflineMessage`) kèm "Thử lại" | "Thử lại" gửi lại đúng bản nháp, cùng `version` (Hoàn tác thì không có "Thử lại") |
| Xung đột | `409 ITINERARY_VERSION_CONFLICT` | Hộp thoại `messageVi` (vắng thì `L10n.itineraryChangedElsewhere`) + "Tải lại" | Đọc lại lịch |

## 5. Giao diện tích hợp & Dữ liệu

Trích `itinerary-api.md` v0.13. Envelope `{ success, data }` theo `_conventions.md`. App không thêm field.

**`PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.8). Không gửi `Idempotency-Key`: `version` đã chống ghi trùng. Gọi qua `ItinerarySaveRepository.saveActivities` hiện có.

| Field request | Kiểu | Bắt buộc | Ràng buộc và cách app dùng |
|---|---|---|---|
| `version` | integer | ✔ | Sửa: `Itinerary.version` đang giữ. Hoàn tác: `version` của lần lưu đó (FR-T120-5) |
| `days[]` | array | ✔ | Đủ mọi ngày của lịch, mỗi `date` một lần, kể cả ngày trống |
| `days[].date` | `YYYY-MM-DD` | ✔ | |
| `days[].activities[]` | array | ✔ | Có thể rỗng. Hoạt động vắng là bị xoá |
| `…activities[].id` | UUIDv7 \| null | ✔ | Id cũ. `null` khi hoàn tác một lần xoá |
| `…activities[].placeId` | UUIDv7 | ✔ | `place.id` của hoạt động |
| `…activities[].startTime` | `HH:mm` | ✔ | Giờ địa phương |
| `…activities[].endTime` | `HH:mm` | ✔ | Sau `startTime` |
| `…activities[].isPinned`, `isManuallyEdited`, `validUntil`, `days[].meals`, `lodgingOptions` | — | — | **Không gửi** (vắng là giữ giá trị cũ, §2.8) |

**`PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}`** (§2.9).

| Field request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` đang giữ. Hoàn tác: `version` của lần lưu đó |
| `isPinned` | boolean | ✔ | |

**Response `200` của cả hai route:** `data` là `Itinerary` (§3.9), `version` tăng 1. App đọc qua DTO và mapper hiện có (TASK-051), không thêm field. Các field dùng tới:

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `version` | integer | — | Lần lưu sau. `PendingUndo.after` |
| `days[].date`, `days[].activities[]` | | — | Vẽ lại RD-57, RD-63. `undoOnto` |
| `…activities[].id`, `startTime`, `endTime`, `isPinned`, `place.id` | | — | Chip, công tắc, `isReflectedIn` |
| `…activities[].warnings[]` | `{ type, relatedActivityId }` | — | FR-T120-4. `type` lạ thì bỏ qua |
| `place.openingHours` | `OpeningHours` (`place-api.md` §3.2) | — | Tính giờ gợi ý. `unknown` thì chỉ tránh trùng giờ |
| `place.origin` ⚠️ **ngoài v0.13** | `catalog` · `user_manual` · `user_pinned` | vắng được | §6 luật 7. Nguồn: RD `docs/rd-spec/api-contracts/itinerary.md:553` (nháp). DTO đã đọc từ TASK-033 (`PlaceDto.origin`); phiếu này không thêm field. Vắng hoặc lạ thì mapper trả `PlaceOrigin.unknown` (`itinerary_mapper.dart:128`), và phiếu này xử lý như `catalog` |

## 5b. Data model & Migration

n/a: phiếu không lưu gì trên máy. `PendingUndo` chỉ nằm trong bộ nhớ của `itineraryEditorProvider`, mất khi đóng app. Nguồn chân lý ở máy chủ (rule 02).

## 6. Quy tắc nghiệp vụ & Biên

1. **Không tự đổi hoạt động khác.** Bản nháp sửa chỉ đổi đúng một hoạt động. Mọi hoạt động khác giữ `id`, `placeId` và giờ như trong lịch đang giữ (§2.8 AC-F28.6, R-05.1).
2. **Thứ tự là thứ tự giờ.** Sau `retime`, `moveTo` hay hoàn tác, app không tự xếp lại mảng. App vẽ theo lịch máy chủ trả (`activities` xếp theo `startTime`, §3.3).
3. **Giờ kết thúc không qua nửa đêm.** `HH:mm` không biểu diễn được giờ sau 23:59, và §2.8 chặn `startTime ≥ endTime`.
   - Hộp chọn giờ không cho chọn giờ bắt đầu làm giờ kết thúc vượt 23:59 với thời lượng hiện tại.
   - Chip thời lượng làm vượt 23:59 thì bị khoá.
   - App không gửi thân sẽ bị `422 ITINERARY_ACTIVITY_TIME_INVALID`.
4. **Cố định không chặn sửa tay.** Hoạt động cố định vẫn đổi giờ, đổi ngày, xoá được (§2.8, AC-F29.3).
5. **Thử lại sau kết quả chưa rõ** (mất mạng, hết giờ chờ, `5xx`; `isOutcomeUnknown` hiện có). "Thử lại" gửi lại đúng bản nháp, cùng `version`. Nếu lần gửi trước đã vào thì máy chủ trả `409`. Khi đó app gọi `reload()` rồi đối chiếu:
   - Với `PUT`: lịch đọc lại có `isReflectedIn(bản nháp)` đúng thì coi là đã lưu. App báo câu thành công như bình thường và ghi `PendingUndo` với `after` là lịch đọc lại.
   - Với `PATCH`: hoạt động đã mang đúng `isPinned` mong muốn thì coi là đã lưu.
   - Các trường hợp khác: hiện hộp thoại xung đột (FR-T120-6).
   - Hoàn tác cũng đối chiếu như vậy. Hoàn tác một lần xoá thì đối chiếu dòng `id = null` theo `placeId`, ngày và giờ.
6. **Hoàn tác khi lịch đã đổi tiếp.** Trong 5 giây, nếu máy khác sửa lịch, hoặc lần đọc lại thấy `version` mới hơn `after.version`, thì Hoàn tác gặp `409` và đi nhánh xung đột (`PRD.md:431`). Máy này lưu lần khác thì bản hoàn tác cũ đã bị bỏ (FR-T120-5), nên không có trường hợp hoàn tác đè lên lần sửa sau của chính mình.
7. **Hoàn tác xoá nơi tự nhập.** Nơi có `place.origin` là `user_manual` hoặc `user_pinned` (TASK-033, TASK-107) có thể không được nhận lại qua `placeId` (§2.8 `ITINERARY_PLACE_NOT_ALLOWED`). Xoá nơi loại này thì snackbar "Đã xoá" **không** kèm Hoàn tác (§11 Q3). Với `PlaceOrigin.unknown` thì vẫn có Hoàn tác. Nếu gặp `422` thì xử lý theo §7.
8. **Một lần lưu một lúc.** Chốt `_saving` của `SavedItineraryController` dùng chung cho mọi lần ghi lịch thật: `PUT` sửa, `PATCH` cố định (`setPinned`), hoàn tác, và thêm nơi (TASK-032, TASK-033). Đang lưu thì thao tác khác bị bỏ qua, không xếp hàng nhiều lần ghi.
9. **Lần đọc lại về muộn không đè lịch mới** (FR-T120-6): phản hồi của `reload()` có `version` nhỏ hơn lịch đang giữ thì bị bỏ.
10. **Không log** tên nơi, giờ, ghi chú vào log app (rule 04). Log backend của bản dev do `ApiClient` lo, phiếu không thêm.

## 7. Xử lý lỗi

Mã lỗi và câu theo `itinerary-api.md` v0.13 §4.1. App hiện `messageVi` máy chủ trả. Vắng thì dùng chuỗi `L10n` ghi ở cột UX.

| error_code | HTTP | messageVi (contract §4.1) | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | RD-57: hộp thoại + "Tải lại". RD-63 khi hoàn tác: snackbar + "Tải lại" (FR-T120-6). Vắng câu thì dùng `L10n.itineraryChangedElsewhere`. Thử lại sau kết quả chưa rõ: §6 luật 5 |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Snackbar, đóng RD-57. RD-63 đọc lại và hiện khối chưa có lịch (TASK-051) |
| `TRIP_NOT_FOUND` | 404 | (theo `trip-api.md` §4) | | Như dòng trên |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 (§2.9) / 422 fieldError (§2.8) | Không tìm thấy hoạt động. | Activity not found. | `L10n.activityGone` ("Hoạt động này không còn trong lịch."), đóng màn (`_gone` hiện có), gọi `reload()` |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Có fieldError thì hiện câu của fieldError (các dòng dưới), không có thì hiện câu này. Trả giá trị cũ |
| ↳ fieldError `ITINERARY_ACTIVITY_TIME_INVALID` | 422 | Giờ bắt đầu phải trước giờ kết thúc. | Start time must be before end time. | Snackbar, trả giá trị cũ |
| ↳ fieldError `ITINERARY_TIME_FORMAT_INVALID` | 422 | Giờ không đúng định dạng. | Invalid time format. | Snackbar, trả giá trị cũ, gọi `reload()` |
| ↳ fieldError `ITINERARY_DAYS_MISMATCH` | 422 | Danh sách ngày không khớp lịch trình. | Days do not match the itinerary. | Như trên |
| ↳ fieldError `ITINERARY_ACTIVITY_DUPLICATED` | 422 | Hoạt động bị lặp. | Duplicate activity. | Như trên |
| ↳ fieldError `ITINERARY_PLACE_NOT_ALLOWED` | 422 | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | Như trên. Gặp khi hoàn tác xoá nơi tự nhập (§6 luật 7) |
| `COMMON_VALIDATION_FAILED` | 422 (§2.9) | (theo `account-api.md` §4.1) | | Snackbar, trả giá trị cũ |
| Mất mạng · `5xx` · body lạ | — | `stateOfflineMessage` · `stateErrorMessage` | | RD-57: trả giá trị cũ, có "Thử lại" (§6 luật 5). Hoàn tác ở RD-63: FR-T120-6 |
| Chưa đăng nhập | 401 | | | `ApiClient` làm mới token một lần (rule 04). Vẫn hỏng thì về màn đăng nhập như hiện có |

## 8. NFR liên quan

- NFR-13: không ghi đè khi `version` lệch. Mọi lần ghi đều gửi `version` (FR-T120-5 ghi rõ `version` của lần hoàn tác).
- Phản hồi: chip đổi tạm ngay khi bấm (dưới 100 ms). Lịch thật về sau khi `PUT` xong, không chặn cả app.
- Accessibility (rule 04): nút "Đổi sang {giờ}", "Hoàn tác", "Tải lại" có vùng chạm ≥ 48dp. Cỡ chữ 130% không vỡ hộp cảnh báo.
- Coverage ≥ 85% cho các file thuộc luồng lịch trình mà phiếu chạm: `itinerary_save.dart`, `activity_detail_controller.dart`, `saved_itinerary_controller.dart`, `remote_itinerary_repository.dart` (DECISIONS 25/10).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng chọn giờ mới ở RD-57d trên lịch thật THE SYSTEM SHALL gửi `PUT …/activities` qua `SavedItineraryController.save` với `version` đang giữ, đủ mọi ngày, chỉ đổi giờ hoạt động đó, giữ thời lượng; xong thì báo "Bắt đầu lúc {giờ}" kèm "Hoàn tác" (AC-LT-25.1).
- **AC-02** WHEN máy chủ trả cảnh báo `time_overlap` hoặc `outside_opening_hours` THE SYSTEM SHALL hiện "Trùng giờ với {tên}" hoặc "Ngoài giờ mở cửa ({mở} – {đóng})"; có giờ hợp lệ gần nhất thì hiện "Đổi sang {giờ}", không có thì không gợi ý; lịch vẫn được lưu (AC-LT-25.2).
- **AC-03** WHEN người dùng chuyển hoạt động sang ngày khác THE SYSTEM SHALL gửi `PUT` có hoạt động đó, cùng `id`, nằm ở ngày mới, giữ giờ, rồi báo "Đã chuyển sang ngày {n}" kèm "Hoàn tác" (AC-LT-25.4).
- **AC-04** WHEN người dùng đồng ý xoá THE SYSTEM SHALL gửi `PUT` không còn hoạt động đó, các nơi khác giữ nguyên giờ, đóng RD-57, và RD-63 báo "Đã xoá" kèm "Hoàn tác" (trừ nơi tự nhập, §6 luật 7) (AC-LT-25.5).
- **AC-05** WHEN người dùng bật hoặc tắt "Cố định" THE SYSTEM SHALL gửi `PATCH …/activities/{activityId}` với `version` và `isPinned`, và RD-63 hiện hoặc bỏ icon ghim (AC-LT-25.6).
- **AC-06** WHEN người dùng bấm "Hoàn tác" trong 5 giây sau một lần sửa THE SYSTEM SHALL gửi lại bản lịch ngay trước lần sửa đó với `version` của lần lưu đó (nơi đã xoá mang `id = null`; cố định thì `PATCH` ngược), và RD-63, RD-57 hiện lại giá trị cũ (`PRD.md:431`, Sang chốt 27/12).
- **AC-07** WHEN máy chủ trả `409 ITINERARY_VERSION_CONFLICT`, kể cả khi hoàn tác, THE SYSTEM SHALL không ghi đè, hiện `messageVi` (vắng thì `L10n.itineraryChangedElsewhere`) kèm "Tải lại", và khi người dùng chạm "Tải lại" thì đọc lịch mới nhất (AC-LT-25.7).
- **AC-08** WHILE RD-57 hiện hoạt động của lịch trên máy chủ THE SYSTEM SHALL không hiện "Đưa lên trước", "Đưa xuống sau" trong menu tuỳ chọn (Sang chốt 27/12, CQ-IT-03).
- **AC-09** IF lưu lỗi vì mất mạng hoặc `5xx` THEN THE SYSTEM SHALL trả giá trị cũ, báo lỗi kèm "Thử lại"; nếu thử lại gặp `409` thì đọc lại lịch và chỉ báo xung đột khi thay đổi chưa vào lịch (§6 luật 5).
- **AC-10** WHEN một lần lưu mới thành công, hoặc snackbar Hoàn tác hết giờ, THE SYSTEM SHALL bỏ bản hoàn tác cũ; nếu người dùng vẫn chạm token cũ thì không gửi gì (FR-T120-5).

## 10. Test Cases

Smoke path liên quan trong `specs/afp-app/docs/specs/TEST_PLAN.md`: **SP-04** "Sửa tay: đổi giờ gây chồng giờ · Cảnh báo, không chặn" (FL-16). TC-03, TC-08 và TC-12 là phần tự động của SP-04. Phiếu không gọi AI nên không có eval case (rule 07).

| ID | Lớp | Mô tả | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, `test/features/itinerary/domain/itinerary_save_edit_test.dart` | Lịch 3 ngày. Ngày 1 có A 09:00–11:00 và B 13:00–14:00. Gọi `retime(B, 10:30, 11:30)` rồi `toJson()` | Đủ 3 ngày. A giữ nguyên. B giữ `id` cũ, giờ `"10:30"`–`"11:30"`. Không có `isPinned`, `isManuallyEdited`, `meals`, `lodgingOptions` | AC-01, §6 luật 1 |
| TC-02 | unit, cùng file | (a) `moveTo(B, ngày 2, 13:00, 14:00)` · (b) `remove(A)` · (c) `retime` với `id` lạ | (a) B ở ngày 2, cùng `id`; ngày 1 còn A · (b) ngày 1 chỉ còn B · (c) `ArgumentError` | AC-03, AC-04 |
| TC-03 | unit, `test/features/itinerary/domain/start_time_suggestion_test.dart` | (a) A 09:00–11:00, B đổi sang 10:00–11:00, nơi mở 08:00–17:00 · (b) cùng ca, nhưng mọi giờ quanh đó đều trùng hoặc ngoài giờ mở | (a) Gợi ý 11:00 · (b) `null`, không gợi ý | AC-02 |
| TC-04 | unit, `test/features/itinerary/data/remote_itinerary_repository_test.dart` (adapter HTTP giả trong `test/`) | `updateActivity` với `ActivityPatch(version: 4, isPinned: true)` | Đúng một `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}`, thân `{"version":4,"isPinned":true}`. Phản hồi `200` → `Ok(ItineraryEdit)` có lịch phản hồi | AC-05 |
| TC-05 | unit, cùng file | `updateActivity` có `note` hoặc `startTime` · `deleteActivity` · `reorderDay` · `undo` | `Err(UnsupportedFailure())`, adapter không nhận request nào | FR-T120-3, §11 A6 |
| TC-06 | unit, cùng file | `PATCH` trả `409 ITINERARY_VERSION_CONFLICT` · `404 ITINERARY_ACTIVITY_NOT_FOUND` · mất mạng | `ApiFailure(code: ITINERARY_VERSION_CONFLICT)` · `ApiFailure(code: ITINERARY_ACTIVITY_NOT_FOUND)` · `OfflineFailure` | AC-07 |
| TC-07 | widget, `test/features/itinerary/activity_detail_screen_test.dart` (`ItinerarySaveRepository` giả trong `test/`) | Lịch thật: chọn 10:30 ở RD-57d · đổi thời lượng 1 giờ · chọn ngày 2 ở RD-57e | Mỗi lần đúng một `saveActivities`, với `version` đang giữ và giờ, ngày như AC. Lần lượt: snackbar "Bắt đầu lúc 10:30" + "Hoàn tác" · không snackbar · "Đã chuyển sang ngày 2" + "Hoàn tác". `savedItineraryProvider` mang lịch phản hồi | AC-01, AC-03 |
| TC-08 | widget, cùng file | Phản hồi `PUT` có `time_overlap` với A, nơi có giờ mở cửa | Hộp "Trùng giờ với A" và nút "Đổi sang 11:00". Chạm nút thì gửi `retime` 11:00 | AC-02 · SP-04 |
| TC-09 | unit, `itinerary_save_edit_test.dart` | Lịch v5 có A, B. Bản chụp `before`. Lưu `remove(A)` → `after` v6 chỉ có B. Gọi `before.undoOnto(after)` · `isReflectedIn` với lịch v7 có A mới (id khác) cùng `placeId`, giờ · với lịch v7 thiếu A | Thân `version: 6`, B giữ `id`, A mang `id: null` cùng `placeId`, giờ cũ · `true` · `false` | AC-06, §6 luật 5 |
| TC-10 | widget, `activity_detail_screen_test.dart` | Lịch thật: (a) Hoàn tác sau đổi giờ · (b) sau bật Cố định · (c) xoá nơi `origin = user_manual` · (d) chạm Hoàn tác của token cũ sau khi đã có lần lưu mới · (e) gọi `undo` sau `expiresAt` · (f) lịch giả: Hoàn tác đi `ItineraryRepository.undo` | (a) `saveActivities` lần hai mang bản chụp với `version` của phản hồi trước, giờ về cũ · (b) `PATCH isPinned: false`, `version` của phản hồi trước · (c) snackbar "Đã xoá" không có "Hoàn tác" · (d), (e) trả `null`, không có request, không có snackbar · (f) repository giả nhận đúng token | AC-04, AC-05, AC-06, AC-10, §6 luật 7 |
| TC-11 | widget, cùng file | (a) `saveActivities` trả `409` · (b) mất mạng, "Thử lại" trả `409`, đọc lại thấy giờ mới đã vào · (c) như (b) nhưng đọc lại chưa thấy · (d) `PATCH` mất mạng, thử lại `409`, đọc lại đã ghim · (e) `409` mà không có `messageVi` | (a) Hộp thoại `messageVi` + "Tải lại"; chạm thì `load` lần 2 · (b) báo "Bắt đầu lúc …", không hộp thoại · (c) hộp thoại xung đột · (d) không hộp thoại, công tắc bật · (e) câu "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." | AC-07, AC-09 |
| TC-12 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` | (a) RD-63 lịch thật → mở RD-57 → đổi giờ → quay lại · (b) xoá rồi bấm Hoàn tác ở RD-63 · (c) như (b) nhưng `PUT` hoàn tác trả `409` · (d) như (b) nhưng hoàn tác mất mạng · (e) 4 trạng thái của RD-57: đang tải, rỗng, lỗi, mất mạng | (a) RD-63 vẽ giờ mới, không có lần `load` thêm · (b) vẽ lại nơi đã xoá · (c) snackbar `messageVi` + "Tải lại" · (d) snackbar `stateOfflineMessage`, không có "Thử lại", có một lần `load` · (e) mỗi trạng thái có ca | AC-04, AC-06, AC-07, rule 04 · SP-04 |
| TC-13 | unit, `test/features/itinerary/state/saved_itinerary_controller_test.dart` | (a) `reload()` đang chờ, `save()` xong với v7, rồi phản hồi `reload()` về v6 · (b) `save()` đang chờ, gọi `save()` lần hai · (c) `save()` đang chờ, gọi `setPinned()` | (a) State giữ v7 · (b), (c) lần hai trả `null`, chỉ một request tới repository | FR-T120-2, FR-T120-6, §6 luật 8, 9 |
| TC-14 | staging, `test/staging/itinerary_staging_test.dart` (`--dart-define-from-file=config/staging.json`; không có URL thì bỏ qua) | Chuyến thử có lịch: `PUT` đổi giờ một nơi cho chồng giờ · `PATCH isPinned` rồi bỏ · `PUT` với `version` cũ · `PUT` hoàn tác một lần xoá (`id: null`). Cuối ca trả lịch như cũ | `200` có `warnings[].type = time_overlap` · `PATCH` `200`, `version` tăng 1 · `version` cũ → `409 ITINERARY_VERSION_CONFLICT` · hoàn tác `200`, nơi đã xoá trở lại | AC-02, AC-05, AC-06, AC-07 · SP-04 |

## 11. Giả định & Câu hỏi mở

**A. Sang chốt 27/12** (ledger `docs/progress/journal/2026-12-27-task-120-sua-hoat-dong.md`)
- **A1** Đổi thứ tự: ở lịch thật, ẩn "Đưa lên trước" và "Đưa xuống sau". Thêm CQ-IT-03 vào `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md`. AC-LT-25.3 giữ nguyên, chưa phủ ở phiếu này.
- **A2** Hoàn tác do app làm: giữ bản trước rồi `PUT` lại (cố định thì `PATCH` ngược).
- **A4** Hoàn tác theo `PRD.md:431`: gửi lại bản chụp lịch ngay trước lần sửa, với `version` của lần lưu đó (FR-T120-5). Câu này thay cho cách "áp ngược thao tác lên lịch mới nhất" của bản nháp đầu. Cái giá đã chấp nhận:
  - Nơi được khôi phục mang id mới.
  - Máy chủ đánh dấu `isManuallyEdited = true` cho các nơi được gửi lại khác giờ (§2.8, AC-F30.1).
  - Trong 5 giây mà ai đó sửa lịch thì Hoàn tác gặp xung đột.
- **A3** Giờ gợi ý: app tự tính (FR-T120-4). Không xin thêm `suggestedStartTime` vào contract.

- **A5** (duyệt phiếu) Menu giữ lâu RD-63i làm phiếu riêng, sau khi TASK-120 merge, dùng lại FR-T120-1, 2, 5. Cấp số lúc viết.
- **A6** (duyệt phiếu) Đồng ý sửa giá trị kỳ vọng của TASK-051 TC-06 ở `test/features/itinerary/data/remote_itinerary_repository_test.dart`, chỉ cho ca patch chỉ có `isPinned`: ca này gọi `PATCH` (FR-T120-3, TC-04), không còn trả `UnsupportedFailure`. Đây là Type B, treo hard rule #3 cho đúng ca này (`00-authority` §A). Các ca khác của TC-06 giữ nguyên.

**B. Còn mở**
- **Q3** Nơi tự nhập (`origin` là `user_manual` hoặc `user_pinned`) đã xoá rồi có khôi phục được qua `placeId` không? Contract §2.8 chỉ nhận nơi thuộc dữ liệu điểm đến hoặc gợi ý chưa xếp giờ. Phiếu đang ẩn Hoàn tác cho loại này (§6 luật 7). Nếu staging nhận lại được thì bỏ luật 7 và sửa TC-10 theo lời Sang. Đây là suy luận, chưa đo.

**C. Mang theo**
- **`place.origin` ngoài contract đang ghim.** Field này không có trong `itinerary-api.md` v0.13, mà ở RD `docs/rd-spec/api-contracts/itinerary.md:553` (nháp). App đọc từ TASK-033. Phiếu dùng nó cho §6 luật 7. Vắng hoặc lạ thì coi là `catalog` (có Hoàn tác, lỗi `422` thì báo). Thuộc nhóm field RD nháp mà ESC-005 (`specs/afp-ecosystem/progress/ESCALATION.md:12`) đang theo. Khi sửa ESCALATION ở travel-spec thì thêm `place.origin` vào dòng đó, cùng đợt với B-20 (`HANDOFF-backend-lich-trinh-rd.md`). Máy chủ không gửi thì luật 7 không chạy, nhưng không có gì hỏng.
- **R-07.4 (`PRD.md:431`): Người xem không có nút sửa.** Phiếu này chưa làm, vì vai trò thành viên còn vướng B-11. Khi B-11 có nơi dùng chung, RD-57 ẩn mọi nút sửa với Người xem. Máy chủ vẫn từ chối nếu app gửi.
- **B-13** (ghi chú, ngân sách, dự phòng, hoàn tác trên máy chủ) giữ mở. Phiếu này chỉ bỏ "đổi giờ, ngày, xoá, cố định" khỏi danh sách bị chặn.
- **B-16:** `fake_itinerary_repository.dart` vẫn ở `lib/`. Phiếu chỉ chuyển hàm tính giờ gợi ý sang `domain/`, không gỡ bản giả.
- **`suggestedStartTime`** (RD `itinerary.md`, nháp, ngoài v0.13): mapper vẫn đọc như từ TASK-028. Phiếu không đổi mapper.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/domain/start_time_suggestion.dart` — tạo mới
- `lib/features/itinerary/data/fake_itinerary_repository.dart` — sửa
- `lib/features/itinerary/data/itinerary_api.dart` — sửa
- `lib/features/itinerary/data/remote_itinerary_repository.dart` — sửa
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/itinerary/state/activity_detail_controller.dart` — sửa
- `lib/features/itinerary/presentation/activity_detail_screen.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/itinerary/domain/itinerary_save_edit_test.dart` — tạo mới
- `test/features/itinerary/domain/start_time_suggestion_test.dart` — tạo mới
- `test/features/itinerary/state/saved_itinerary_controller_test.dart` — tạo mới
- `test/features/itinerary/data/remote_itinerary_repository_test.dart` — sửa
- `test/features/itinerary/activity_detail_screen_test.dart` — sửa
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa
- `test/staging/itinerary_staging_test.dart` — sửa
- `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` — sửa
- `docs/progress/BLOCKERS.md` — sửa
- `docs/progress/journal/2026-12-27-task-120-sua-hoat-dong.md` — sửa
