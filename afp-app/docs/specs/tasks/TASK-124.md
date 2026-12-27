# TASK-124: RD-28 Hoàn tác đề xuất của La Cà (F-37)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-121-la-ca (3/3): TASK-121 hỏi đáp → TASK-122 thẻ đề xuất, Đồng ý, Giữ nguyên → **TASK-124 Hoàn tác**
**Dependencies**:
- TASK-122 (blocks, mã đã merge ở travel-connect PR #164, `a95df1e`): `ProposalApplier`, `ItineraryProposalApplier`, `AppliedProposalHandle`, kiểu `ProposalDay`, `ProposalLodging`, trạng thái "Đã đổi lịch trình" của thẻ.
- TASK-120 (blocks, mã đã merge ở travel-connect PR #144, `3de7322`): `SavedItineraryController.save`, chốt `_saving`, `ItinerarySaveDraft.undoOnto` và `isReflectedIn` (FR-T120-1, 120-2, §6 luật 5). Trùng `itinerary_save.dart`, `saved_itinerary_controller.dart`, `saved_itinerary_controller_test.dart`, `remote_itinerary_repository_test.dart`.
- `assistant-api.md` v0.2 §3.4 phần Hoàn tác (contract, signed). `itinerary-api.md` v0.13 §2.8 (`isManuallyEdited`, `meals`, `lodgingOptions`), §3.4 (`Activity.isManuallyEdited`), §3.7 (`DiningOption.meal`, `rank`, `isSelected`), §4 (contract, signed).

**Parallel**: no. Đã chạy `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-124` ngày 27/12 và đối chiếu với `origin/main` (`b2d1513`; 6 commit sau `8b1a683` chỉ là docs và `scripts/dashboard`). Còn trùng với phiếu chưa merge:
- `lib/features/itinerary/state/saved_itinerary_controller.dart`, `lib/features/itinerary/domain/itinerary_save.dart`, `test/features/itinerary/state/saved_itinerary_controller_test.dart`: TASK-120 (dep `blocks`), TASK-122; `itinerary_save.dart` có thêm TASK-107. `test/features/itinerary/data/remote_itinerary_repository_test.dart`: TASK-120.
- `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart` (và hai file sinh mã), `lib/features/itinerary/domain/itinerary.dart`: TASK-088. Mapper có thêm TASK-107, 122. Phiếu này chỉ thêm field `isManuallyEdited`.
- `lib/core/shared/stay_choices/`: chỉ trùng TASK-096, đã merge.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã: như TASK-121. Chỉ thêm khoá tiền tố `assistant`.
- TASK-123 (RD-65 tối ưu, phiếu merge ở `900138a` sau lần chạy script, chưa code): `lib/features/itinerary/data/dto/itinerary_dto.dart` (cùng hai file sinh mã), `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/domain/itinerary_save.dart`, `test/features/itinerary/data/remote_itinerary_repository_test.dart`.
- Chạy lại script ngày 28/12, trên spec của PR sửa sau triển khai, thấy thêm:
  - TASK-142 (RD-57 ảnh bìa, phiếu đã merge, chưa code) trùng `lib/features/itinerary/data/dto/itinerary_dto.dart` (cùng hai file sinh mã), `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/domain/itinerary.dart`, `test/features/itinerary/data/remote_itinerary_repository_test.dart`.
  - TASK-135, TASK-138 (chưa code) chỉ trùng ba file l10n, chỉ thêm khoá như dòng trên.
  - TASK-125 cũng trùng ba file l10n, nhưng mã đã merge trước nền `a95df1e` của nhánh TASK-124, nên không còn va chạm.
  - TASK-120, TASK-122: mã đã merge (`3de7322`, `a95df1e`), nền của nhánh TASK-124 đã gồm, nên không còn va chạm.
  - Mã TASK-124 đã mở PR (travel-connect #165). Phiếu nào merge sau thì rebase lên `main`.
- Cùng chain: `assistant_chat_controller.dart`, `assistant_screen.dart`, `change_proposal.dart`, `assistant_screen_test.dart`, `assistant_staging_test.dart`, `itinerary_save_proposal_test.dart`, journal `la-ca` với TASK-121, 122.

TASK-120 và TASK-122 (dep `blocks`) đã merge mã, nên điều kiện vào đã đạt.
**Trạng thái**: Sang duyệt 27/12/2026. Viết và chấm dưới số TASK-123; đổi sang 124 lúc commit vì số 123 đã được phiếu RD-65 (travel-spec PR #165) dùng. Quy trình cỡ L (rule 11) vì chạm luồng sửa lịch; `Complexity` M theo ngân sách `/task-write`: 1 endpoint, 24 file. Không chạm contract, không thêm package. Sang chốt 27/12/2026 tách Hoàn tác khỏi TASK-122 vì gộp vượt trần 24 file (journal `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` ở travel-connect). `/task-review` 27/12 vòng 1: BLOCKED (§12 thiếu 2 file, thực tế 26), đã cắt theo đề xuất của review. Vòng 2, 3 NEEDS-FIX (4xx kết thúc handle, đồng hồ ở core, handle chỉ lộ `undoUntil`, nhánh đối chiếu không cho Hoàn tác, TC đề xuất chỉ đổi quán), vòng 4 **PASS**. Sửa 28/12 sau review triển khai (travel-connect PR #165, Type B): FR-T124-2, §4, §6 luật 1, §11 A2, thêm TC-T124-25, `Parallel` thêm TASK-142, 125, 135, 138. Lịch app lệch `baseVersion` thì không có Hoàn tác (Sang chốt 28/12). `/task-review` 28/12: PASS trên `3013b1b` (FR-T124-2, §11 A2, TC-T124-25). Chấm lại `3190d7b`, `a3ffdba` (§4, §6 luật 1, `Parallel`): NEEDS-FIX ở §6 luật 1 và dòng này, đã sửa. Kết quả lần chấm sau ghi ở travel-spec PR #179.

## 1. Mục đích & Phạm vi

Đồng ý một đề xuất của La Cà xong, người dùng có 5 giây để bấm "Hoàn tác" trên snackbar. Bấm thì lịch về như trước khi áp dụng, gồm giờ, nơi, quán, chỗ ở, dấu cố định và dấu sửa tay. Lịch đã bị sửa ở nơi khác sau lúc áp dụng thì app không ghi đè mà tải bản mới.

**Trong phạm vi:**
- Đọc thêm `isManuallyEdited` của hoạt động, `meal` và `isSelected` của quán. Ba field này có trong contract nhưng app chưa đọc.
- Chụp bản lịch trước lúc áp dụng vào `AppliedProposalHandle`.
- Dựng thân Hoàn tác theo contract §3.4, gửi qua `SavedItineraryController.save`.
- Nút "Hoàn tác" trên snackbar "Đã đổi lịch trình", sống 5 giây.
- Kết quả Hoàn tác trên thẻ, trường hợp xung đột, và thử lại khi chưa rõ kết quả.

**Ngoài phạm vi:**
- Thẻ đề xuất, Đồng ý, Giữ nguyên: TASK-122.
- Làm mờ "Xem lịch trình" trong lúc hoàn tác: design không yêu cầu, bỏ để giữ ngân sách. Bấm "Xem lịch trình" khi đang hoàn tác thì vẫn đóng RD-28; lần lưu vẫn chạy và RD-63 nhận kết quả qua provider.
- Hoàn tác sau khi đã rời RD-28: không có. Bản trước chỉ giữ trong bộ nhớ của màn.
- Hiện quán theo bữa ở RD-63 bằng field `meal` mới đọc: thuộc phiếu của màn đó.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-37 (SCR-EU-28: 28f) |
| PRD | `docs/rd-spec/PRD.md` FR-LT-37 AC-LT-37.4 (phần "kèm Hoàn tác") · `PRD.md:431` (Hoàn tác 5 giây) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-06 (RD-28f "Lịch đổi, hoàn tác được") |
| Business rule | R-06.1 · R-07.6, NFR-13 (không ghi đè khi lệch `version`) |
| NFR | NFR-02 · NFR-10 · NFR-13 |
| ADR | ADR-E07 |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md` trạng thái "Đã đồng ý" (snackbar "Đã đổi lịch trình" kèm "Hoàn tác"), tiêu chí hiển thị thứ hai ("bấm Hoàn tác thì lịch về như cũ"); export `rd-28-tro-ly-ai@states.png` (RD-28f) |
| Contract | `assistant-api.md` v0.2 §3.4 "Hoàn tác (App)". `itinerary-api.md` v0.13 §2.8, §3.4, §3.7, §4 |
| Consumer | Người dùng cuối (EU) |
| Chain | CH-121-la-ca: TASK-121 (1/3), TASK-122 (2/3) áp dụng, TASK-124 (3/3) Hoàn tác |

## 3. Yêu cầu chức năng

- **FR-T124-1 — Đọc thêm ba field.**
  - `ItineraryActivity.isManuallyEdited` (bool, vắng thì `false`). Đọc ở `itinerary_dto.dart` và `itinerary_mapper.dart`.
  - `StayChoice.meal` (`lunch` · `dinner` · `cafe`; null với chỗ ở hoặc giá trị lạ) và `StayChoice.isSelected` (bool, vắng thì `false`). Đọc ở `stay_choices_dto.dart` và `stay_choices_mapper.dart`.
  - `StayChoice` không có field `rank`. Thứ tự `rank` nằm ở vị trí phần tử: `stayChoices()` đã sắp theo `rank` (`stay_choices_mapper.dart:8-18`). Lọc `diningOptions` theo `meal` vẫn giữ thứ tự đó trong từng bữa.
- **FR-T124-2 — Chụp bản trước.** `ItineraryProposalApplier.apply` (TASK-122) chụp `Itinerary` đang giữ trong `savedItineraryProvider(tripId)` **ngay trước** khi gọi `save`. Lớp abstract `AppliedProposalHandle` ở core thêm getter `DateTime? undoUntil` (null ⇒ không có Hoàn tác), không lộ `Itinerary`. Áp dụng thành công thì lớp con trong `saved_itinerary_controller.dart` giữ:
  - bản trước,
  - `proposal`,
  - lịch phản hồi của lần áp dụng,
  - `undoUntil` = lúc lưu xong + 5 giây.

  Provider chưa có giá trị thì vẫn áp dụng, nhưng handle không có bản trước và snackbar không có "Hoàn tác".

  Lịch đang giữ có `version` khác `proposal.baseVersion` (app còn giữ bản cũ hơn bản đề xuất dựa vào) thì cũng vậy: vẫn áp dụng, nhưng handle không giữ bản trước, `undoUntil = null`, không có "Hoàn tác" (§11 A2, Sang chốt 28/12).

  `ProposalApplied` đến từ nhánh đối chiếu (FR-T122-4 bước 5, không có lần `200` nào) ⇒ `undoUntil = null`, không giữ bản trước, không có "Hoàn tác".
- **FR-T124-3 — Dựng thân Hoàn tác.** `ItinerarySaveDraft.undoProposal(before, proposal, applied)`:
  1. Lấy `ItinerarySaveDraft.from(before)`, thêm `isPinned` và `isManuallyEdited` cũ của từng hoạt động.
  2. Áp `undoOnto(applied)` của TASK-120: `version = applied.version`, và hoạt động có `id` không còn trong `applied` thì đổi `id` thành `null` (hoạt động bị đề xuất xoá). Hoạt động do đề xuất thêm không có trong bản trước nên vắng trong thân và bị xoá. Cách này không phụ thuộc vào việc `changes[]` có đủ dòng `remove` hay không.
  3. Dòng có `id = null` thì không gửi `isManuallyEdited` (§2.8 bỏ qua field này với hoạt động mới).
  4. Không gửi `validUntil`.
  5. **Quán:** với mỗi ngày trong `proposal.days` có `meals`, mỗi bữa `meal` trong đó (contract bảo đảm `meals` chỉ có bữa bị đổi) ⇒ thân Hoàn tác có bữa đó. `selectedPlaceIds` là quán `isSelected` của bữa đó trong bản trước; `alternativePlaceIds` là quán còn lại của bữa, giữ thứ tự. Bữa trước đó rỗng thì hai mảng rỗng. Ngày khác không gửi `meals`. Không bao giờ gửi `meals: []`.
  6. **Chỗ ở:** với mỗi `destinationId` trong `proposal.lodgingOptions` (contract: "rỗng khi không đổi chỗ ở"), thân có `{ destinationId, placeIds }`, `placeIds` là id của `before.lodgingOptions[destinationId]` theo thứ tự. Danh sách cũ rỗng thì `placeIds: []`. `proposal.lodgingOptions` rỗng thì không gửi `lodgingOptions`.
- **FR-T124-4 — Gửi Hoàn tác.** `ProposalApplier.undo(handle)`, phần thực hiện ở `saved_itinerary_controller.dart`:
  - Gửi qua `SavedItineraryController.save`. `200` ⇒ `ProposalUndone`; RD-63 tự vẽ lại theo state provider.
  - `409 ITINERARY_VERSION_CONFLICT` ở lần gửi đầu ⇒ `ProposalUndoConflict`, gọi `reload()`, kết thúc. Không gửi lại với `version` mới hơn.
  - **Thử lại sau lần chưa rõ kết quả** (lần trước là `OfflineFailure`, `NetworkFailure` hoặc 5xx, lần gửi có thể đã tới máy chủ): nếu nhận `409` thì `reload()` rồi so bằng `isReflectedIn` của TASK-120. Lịch mới đã mang đúng thân Hoàn tác ⇒ `ProposalUndone`. Nếu không ⇒ `ProposalUndoConflict` (như TASK-120 §6 luật 5).
  - `save` trả `null` (đang lưu dở) ⇒ `ProposalBusy`. Lỗi khác ⇒ `ProposalFailed`.
  - Đã quá `undoUntil`, hoặc handle đã dùng xong (`ProposalUndone`, `ProposalUndoConflict`) ⇒ `ProposalUndoExpired`, không gửi gì.
  - Lỗi 4xx (404, 422, 4xx khác) ⇒ `ProposalUndoRejected(Failure)`, handle kết thúc như xung đột. Chỉ lỗi mạng, 5xx và đang lưu dở mới cho Hoàn tác lại.
  - Kết quả là cây `sealed` `ProposalUndoResult` ở core: `ProposalUndone`, `ProposalUndoConflict`, `ProposalUndoRejected`, `ProposalUndoExpired`, `ProposalUndoBusy`, `ProposalUndoFailed` (mạng, 5xx). Chữ `ProposalBusy`, `ProposalFailed` ở các mục khác của phiếu này chỉ hai lớp `ProposalUndoBusy`, `ProposalUndoFailed`.
  - Đồng hồ lấy qua `proposalClockProvider`, khai ở `lib/core/shared/assistant_proposal/domain/change_proposal.dart`, để `saved_itinerary_controller.dart` và màn RD-28 dùng chung, test override được (rule 03 luật 3).
- **FR-T124-5 — Trên màn** (`assistant_screen.dart`, `assistant_chat_controller.dart`):
  - Snackbar "Đã đổi lịch trình" của TASK-122 thêm nút "Hoàn tác". Snackbar hiện tới `undoUntil`.
  - Bấm "Hoàn tác" thì snackbar đóng, trong lúc chờ không hiện gì thêm.
  - `ProposalUndone`: thẻ thành "Lịch trình giữ nguyên", ẩn mọi nút; snackbar "Đã hoàn tác".
  - `ProposalUndoConflict`: snackbar "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại." (messageVi `itinerary-api.md` §4). Thẻ giữ "Đã đổi lịch trình" và "Xem lịch trình".
  - `ProposalUndoRejected`: snackbar `displayMessage`, không kèm "Hoàn tác". Thẻ giữ "Đã đổi lịch trình" và "Xem lịch trình".
  - `ProposalFailed` hoặc `ProposalBusy`: snackbar lỗi (mất mạng theo MASTER §6, 5xx "Đã có lỗi xảy ra. Vui lòng thử lại.", đang lưu dở "Lịch trình đang được lưu. Bạn thử lại sau một chút nhé."). Nếu chưa quá `undoUntil` thì kèm lại "Hoàn tác", sống phần thời gian còn lại tới `undoUntil` (tính bằng `proposalClockProvider`).

## 4. Giao diện & Trạng thái

Design: `rd-28-tro-ly-ai.md` trạng thái "Đã đồng ý", export `rd-28-tro-ly-ai@states.png` (RD-28f). Dùng `Snackbar` của MASTER §4.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Vừa đồng ý | Snackbar "Đã đổi lịch trình" + "Hoàn tác" (tới `undoUntil`); thẻ "Đã đổi lịch trình" | Hoàn tác · Xem lịch trình |
| Vừa đồng ý, không có bản trước (`undoUntil = null`: chưa có lịch, lịch app lệch `baseVersion`, nhánh đối chiếu; FR-T124-2) | Snackbar "Đã đổi lịch trình" không có "Hoàn tác"; thẻ "Đã đổi lịch trình" | Xem lịch trình |
| Đang hoàn tác (đang tải) | Snackbar đã đóng, thẻ giữ nguyên tới khi có kết quả | Đợi |
| Đã hoàn tác | Thẻ "Lịch trình giữ nguyên", không nút; snackbar "Đã hoàn tác" | Không có |
| Hoàn tác xung đột | Snackbar "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại."; thẻ giữ "Đã đổi lịch trình" | Xem lịch trình |
| Bị từ chối (4xx) | Snackbar `displayMessage`, không còn "Hoàn tác"; thẻ giữ "Đã đổi lịch trình" | Xem lịch trình |
| Lỗi (5xx) | Snackbar "Đã có lỗi xảy ra. Vui lòng thử lại.", kèm "Hoàn tác" nếu còn hạn | Hoàn tác |
| Mất mạng | Snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.", kèm "Hoàn tác" nếu còn hạn | Hoàn tác |
| Hết 5 giây | Snackbar đóng, không còn Hoàn tác | Xem lịch trình |

Rỗng: không áp dụng, vì Hoàn tác chỉ có sau một lần áp dụng.

## 5. Giao diện tích hợp & Dữ liệu

**Đọc thêm** (trong `Itinerary` của `GET …/itinerary` và phản hồi `PUT`):

| Field | Kiểu | Nullable | Nguồn |
|---|---|---|---|
| `days[].activities[].isManuallyEdited` | boolean | không (vắng ⇒ `false`) | `itinerary-api.md` §3.4 |
| `days[].diningOptions[].meal` | `lunch` · `dinner` · `cafe` | không (lạ ⇒ `null` trong app) | §3.7 |
| `days[].diningOptions[].isSelected` | boolean | không (vắng ⇒ `false`) | §3.7 |
| `days[].diningOptions[].rank` | integer | không | §3.7 (đã đọc, dùng để sắp) |
| `lodgingOptions[].choices[].rank`, `place.id` | integer, string | không | §3.7 (đã đọc) |

**Ghi: `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.8), thân Hoàn tác:

| Field | Kiểu | Giá trị |
|---|---|---|
| `version` | integer | `version` của lịch phản hồi lần Áp dụng |
| `validUntil` | — | không gửi |
| `days[].date` | `YYYY-MM-DD` | bản trước |
| `days[].activities[].id` | UUID, null | bản trước; `null` nếu không còn trong lịch phản hồi lần Áp dụng |
| `…placeId`, `startTime`, `endTime` | string | bản trước |
| `…isPinned` | boolean | bản trước |
| `…isManuallyEdited` | boolean | bản trước; không gửi ở dòng `id = null` |
| `days[].meals[]` | `{ meal, selectedPlaceIds, alternativePlaceIds }` | chỉ bữa có trong `proposal.days[].meals`, giá trị từ bản trước |
| `lodgingOptions[]` | `{ destinationId, placeIds }` | chỉ điểm đến có trong `proposal.lodgingOptions`, giá trị từ bản trước |

Response `200`: `Itinerary`, `version` tăng 1.

## 5b. Data model & Migration

n/a. Không lưu trên máy. Bản trước chỉ ở `AppliedProposalHandle` trong bộ nhớ, mất khi rời RD-28 hoặc sau 5 giây.

## 6. Quy tắc nghiệp vụ & Biên

1. **Chụp trước khi lưu.** Bản trước lấy ngay trước `save`, không lấy lúc nhận đề xuất. Lịch đổi giữa hai lúc đó thì Áp dụng nhận `409` và không có gì để hoàn tác. Lúc chụp mà lịch app có `version` khác `baseVersion` thì không giữ bản trước. Nếu máy chủ còn ở `baseVersion`, tức app giữ bản cũ hơn, thì Áp dụng vẫn `200` nhưng không có Hoàn tác (§11 A2).
2. **Một lần.** Mỗi handle chỉ kết thúc một lần (`ProposalUndone`, `ProposalUndoConflict` hoặc `ProposalUndoRejected`). Gọi tiếp thì `ProposalUndoExpired`, không gửi gì.
3. **`409` không gửi đè.** Xung đột lúc Hoàn tác nghĩa là lịch đã bị sửa sau khi áp dụng. Riêng trường hợp lần trước chưa rõ kết quả thì đối chiếu bằng `isReflectedIn` trước khi báo xung đột (FR-T124-4).
4. **Hoạt động bị xoá được tạo lại** với id mới và luôn là sửa tay (contract §3.4). App chấp nhận, không cố giữ id cũ.
5. **Không đụng TASK-120.** `PendingUndo` của TASK-120 (sửa tay) và handle của phiếu này là hai thứ riêng. Hoàn tác đề xuất không đọc và không xoá `PendingUndo`.
6. **Không log** bản trước, id, tên nơi (NFR-02).
7. **Giới hạn đã biết** (ghi để test không bắt nhầm):
   - Mapper bỏ quán hoặc chỗ ở thiếu `place.id` hay `name` (`stay_choices_mapper.dart:26-28`). Bữa bị đổi mà có dòng như vậy thì thân Hoàn tác thiếu quán đó, nên máy chủ xoá nó.
   - Đề xuất `add` một nơi lấy từ "gợi ý chưa xếp giờ": Hoàn tác xoá hoạt động nhưng không trả nơi đó về danh sách gợi ý (§2.8).
   - Nơi tự nhập bị đề xuất xoá: gửi lại với `id = null` có thể nhận `422` (như TASK-120 §6 luật 7).
   - `isReflectedIn` của TASK-120 chỉ so hoạt động. Đề xuất chỉ đổi quán hay chỗ ở (không có `Change` chạm hoạt động) mà Hoàn tác lại sau mất mạng gặp `409` thì app báo xung đột (`ProposalUndoConflict`), không coi là đã hoàn tác. RD-63 đã `reload()` nên hiện đúng lịch thật.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | UX |
|---|---|---|---|
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | Snackbar, `reload()`, kết thúc (trừ ca chưa rõ kết quả, FR-T124-4) |
| `ITINERARY_VALIDATION_FAILED` | 422 | theo contract | `ProposalUndoRejected`: snackbar `displayMessage`, kết thúc. `fieldErrors[].code` có thể là `ITINERARY_ACTIVITY_NOT_FOUND` (gửi id cũ của nơi bị xoá, lỗi lập trình), `ITINERARY_PLACE_NOT_ALLOWED` (quán hay chỗ ở cũ đã bị ẩn) hoặc lỗi của nơi tự nhập (§6 luật 7) |
| `ITINERARY_NOT_FOUND`, `TRIP_NOT_FOUND` | 404 | theo contract | `ProposalUndoRejected`: snackbar `displayMessage`, kết thúc |
| 4xx khác (vd `400 COMMON_BAD_REQUEST`) | 4xx | theo contract | `ProposalUndoRejected`: snackbar `displayMessage`, kết thúc |
| (mạng) | — | — | Snackbar mất mạng + "Hoàn tác" nếu còn hạn |
| (5xx) | 5xx | — | "Đã có lỗi xảy ra. Vui lòng thử lại." + "Hoàn tác" nếu còn hạn |

Thân Hoàn tác không có `validUntil`, nên không bao giờ gặp `ITINERARY_PROPOSAL_EXPIRED`.

## 8. NFR liên quan

- NFR-13: `version` của lần Áp dụng. Lệch thì không ghi đè.
- NFR-10: trạng thái đang hoàn tác, lỗi, mất mạng có test.
- NFR-02: không log bản trước.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng bấm "Hoàn tác" trong 5 giây sau "Đã đổi lịch trình", THE SYSTEM SHALL gửi `PUT …/activities` với lịch trước khi áp dụng, `version` của lần áp dụng, không có `validUntil` (AC-LT-37.4).
- **AC-02** WHEN dựng thân Hoàn tác, THE SYSTEM SHALL gửi `isPinned`, `isManuallyEdited` cũ của từng hoạt động, và `"id": null` cho hoạt động không còn trong lịch sau lần áp dụng.
- **AC-03** WHEN đề xuất đã đổi quán hoặc chỗ ở, THE SYSTEM SHALL gửi `meals` cũ của đúng những bữa bị đổi (kể cả bữa rỗng) và `lodgingOptions` cũ của đúng điểm đến bị đổi.
- **AC-04** WHEN Hoàn tác thành công, THE SYSTEM SHALL đổi thẻ thành "Lịch trình giữ nguyên", báo "Đã hoàn tác", và RD-63 hiện lịch như trước khi áp dụng.
- **AC-05** WHEN máy chủ trả `409` lúc Hoàn tác, THE SYSTEM SHALL báo "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại.", tải lịch mới và không gửi lại.
- **AC-06** WHEN đã quá 5 giây sau Đồng ý, THE SYSTEM SHALL không còn cho Hoàn tác.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T124-1 | data, `test/features/itinerary/data/remote_itinerary_repository_test.dart` | `GET` lịch có hoạt động `isManuallyEdited: true` và một hoạt động vắng field | Hai giá trị `true`, `false` | AC-02 |
| TC-T124-2 | data, cùng file | `GET` lịch, `diningOptions` ngày 1: tối `d1` (`rank 1`, `isSelected: true`), tối `d2` (`rank 2`, `isSelected: false`), quán `d3` `meal: "brunch"` | `d1.meal == dinner`, `d1.isSelected == true`; `d2.isSelected == false`; `d3.meal == null` | AC-03 |
| TC-T124-3 | data, `test/features/itinerary/data/itinerary_save_proposal_test.dart` | `undoProposal`: bản trước 2 ngày, `a1` `isPinned: true`, `isManuallyEdited: true`; lịch phản hồi lần áp dụng (`version 8`) không còn `a2` và có một hoạt động mới `n1` | `version == 8`; không có `validUntil`; `a1` có `isPinned: true`, `isManuallyEdited: true`; `a2` có mặt với `"id": null` và **không** có key `isManuallyEdited`; `n1` vắng | AC-01, AC-02 |
| TC-T124-4 | data, cùng file | `proposal.days` ngày 1 có `meals: [{meal: "dinner", …}]`; bản trước tối có `d1` chọn, `d2` dự phòng; trưa có `l1` | Ngày 1 `meals == [{meal: "dinner", selectedPlaceIds: ["d1"], alternativePlaceIds: ["d2"]}]`; không có bữa trưa; ngày khác không có key `meals` | AC-03 |
| TC-T124-5 | data, cùng file | `proposal.days` ngày 2 có `meals: [{meal: "cafe", …}]`; bản trước ngày 2 không có quán cà phê | Ngày 2 `meals == [{meal: "cafe", selectedPlaceIds: [], alternativePlaceIds: []}]` | AC-03 |
| TC-T124-6 | data, cùng file | `proposal.lodgingOptions == [{destinationId: "dst1", …}]`; bản trước `dst1` có `["h1","h2"]` theo thứ tự, `dst2` có `["h9"]` | `lodgingOptions == [{destinationId: "dst1", placeIds: ["h1","h2"]}]`, không có `dst2` | AC-03 |
| TC-T124-7 | data, cùng file | `proposal.days` không có `meals`, `proposal.lodgingOptions` rỗng | Thân không có key `meals` ở ngày nào, không có key `lodgingOptions` | AC-03 |
| TC-T124-8 | state, `test/features/itinerary/state/saved_itinerary_controller_test.dart` | `apply` thành công (`version 8`, 5 hoạt động) rồi `undo(handle)`, repository giả trả `200` `version 9` | Lần `saveActivities` thứ hai có `version == 8`, không có `validUntil`, đủ 5 hoạt động của bản trước; state provider là lịch `version 9`; `ProposalUndone` | AC-01, AC-04 |
| TC-T124-9 | state, cùng file | `undo(handle)` lần đầu trả `409` | `ProposalUndoConflict`; `reload()` được gọi; `undo` lần nữa ⇒ `ProposalUndoExpired`, không có request | AC-05 |
| TC-T124-10 | state, cùng file | `undo` lần 1 trả `OfflineFailure`; lần 2 trả `409`; `reload()` trả lịch đã mang đúng thân Hoàn tác | Lần 2 ⇒ `ProposalUndone` (không báo xung đột) | AC-04 |
| TC-T124-11 | state, cùng file | Như TC-T124-10 nhưng `reload()` trả lịch khác thân Hoàn tác | `ProposalUndoConflict` | AC-05 |
| TC-T124-12 | state, cùng file | `proposalClockProvider` qua 5 giây rồi `undo(handle)` | `ProposalUndoExpired`; không có request | AC-06 |
| TC-T124-13 | state, cùng file | `apply` khi `savedItineraryProvider` chưa có giá trị | `ProposalApplied` với handle không có bản trước; `undo` ⇒ `ProposalUndoExpired` | — |
| TC-T124-14 | state, cùng file | `undo` khi `save` đang lưu dở (trả `null`) | `ProposalUndoBusy`; handle chưa bị dùng, gọi lại được | — |
| TC-T124-23 | state, cùng file | `apply` lần 1 `OfflineFailure`, lần 2 `409`, đối chiếu khớp ⇒ `ProposalApplied`; rồi `undo(handle)` | `handle.undoUntil == null`; `undo` ⇒ `ProposalUndoExpired`, không có request | — |
| TC-T124-24 | state, cùng file | Đề xuất chỉ có `change_dining`; `undo` lần 1 trả `OfflineFailure`, lần 2 trả `409` | `ProposalUndoConflict` (không gọi `isReflectedIn` để kết luận); `reload()` được gọi | AC-05 |
| TC-T124-21 | state, cùng file | `undo(handle)` trả `422 ITINERARY_VALIDATION_FAILED` | `ProposalUndoRejected`; `undo` lần nữa ⇒ `ProposalUndoExpired`, không có request | — |
| TC-T124-25 | state, cùng file | App giữ lịch `version 7`; máy chủ đã sửa ở nơi khác (`version 8`); đề xuất `baseVersion 8`; `apply` trả `200` | `ProposalApplied`; `handle.undoUntil == null`; `undo` ⇒ `ProposalUndoExpired`; chỉ một lần `PUT` | — |
| TC-T124-22 | widget, `test/features/assistant/assistant_screen_test.dart` | Bấm "Hoàn tác", applier giả trả `ProposalUndoRejected(ApiFailure(code: "ITINERARY_VALIDATION_FAILED", messageVi: "X"))` | Snackbar "X", không có "Hoàn tác"; thẻ còn "Đã đổi lịch trình" | — |
| TC-T124-15 | widget, `test/features/assistant/assistant_screen_test.dart` | Đồng ý thành công; bấm "Hoàn tác"; applier giả treo một lúc rồi trả `ProposalUndone` | Trong lúc chờ: snackbar đã đóng, thẻ vẫn "Đã đổi lịch trình". Sau đó: thẻ "Lịch trình giữ nguyên", không nút; snackbar "Đã hoàn tác"; `applier.undo` được gọi một lần | AC-04 |
| TC-T124-16 | widget, cùng file | Bấm "Hoàn tác", applier giả trả `ProposalUndoConflict` | Snackbar "Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại."; thẻ còn "Đã đổi lịch trình" và "Xem lịch trình" | AC-05 |
| TC-T124-17 | widget, cùng file | Bấm "Hoàn tác", applier giả trả `ProposalFailed(OfflineFailure())` khi còn 3 giây | Snackbar mất mạng kèm "Hoàn tác"; bấm lại thì gọi `undo` lần hai | — |
| TC-T124-18 | widget, cùng file | Đồng ý thành công, không bấm gì, `pump` qua 5 giây | Không còn nút "Hoàn tác" trên màn | AC-06 |
| TC-T124-19 | widget, cùng file | Applier giả trả `ProposalApplied` với handle không có bản trước | Snackbar "Đã đổi lịch trình" không có "Hoàn tác" | — |
| TC-T124-20 | staging (eval), `test/staging/assistant_staging_test.dart` | Nối TC-T122-18: sau khi áp "Ngày 2 bắt đầu muộn hơn", gửi thân Hoàn tác dựng bằng `undoProposal` | `200`, `version` tăng 1; giờ và id các hoạt động ngày 2 về như trước khi áp dụng; `isManuallyEdited` như cũ. Không truyền URL thì tự bỏ qua | AC-01, AC-02 |

Map TEST_PLAN: **SP-26** (đã có trong `TEST_PLAN.md` cùng commit spec, có bước "Hoàn tác").

## 11. Giả định & Câu hỏi mở

- **A1:** Phiếu viết theo FR-T120-1, 120-2, TASK-120 §6 luật 5, FR-T122-3 và 122-4. Hai phiếu đó merge mà khác tên hàm hay chữ ký thì cập nhật §3, §12 trước khi code. Không đổi hành vi.
- **A2:** Bản trước lấy từ lịch app đang giữ, không gọi `GET` riêng. Thân Áp dụng gửi `version = proposal.baseVersion`, không phải `version` của lịch app. Vì vậy lịch app cũ hơn bản trên máy chủ thì Áp dụng vẫn nhận `200`, và Hoàn tác từ bản đó sẽ xoá phần sửa ở nơi khác (NFR-13). Chỉ giữ bản trước khi `version` của lịch app bằng `proposal.baseVersion`; lệch thì không có Hoàn tác (FR-T124-2, TC-T124-25). Sang chốt 28/12 "Tắt Hoàn tác" khi sửa sau review triển khai (travel-connect PR #165); bản trước của A2 cho rằng trường hợp này nhận `409`.
- **A3:** `meal` lạ (ngoài ba giá trị của §3.7) đọc thành `null`. Quán đó không vào thân Hoàn tác. Máy chủ không gửi giá trị lạ theo contract, nên đây là lỗi dữ liệu.
- **A4:** Chữ "Đã hoàn tác" là chữ của app, design không ghi. Sang đổi được ở L4.
- **A5:** 5 giây theo `PRD.md:431`, như TASK-120. Snackbar hiện lại sau lỗi chỉ sống phần còn lại tới `undoUntil`.
- **A7:** `proposalClockProvider` (phiếu này) dùng cho Hoàn tác. Đồng hồ `assistantClockProvider` của TASK-121 (mốc `429`) giữ riêng trong feature `assistant`; không gộp để khỏi sửa lại file của TASK-121.
- **A6:** Chọn cách đặt `id = null` theo `undoOnto` (so với lịch phản hồi) thay vì theo `Change.kind = remove`, để không phụ thuộc vào việc `changes[]` liệt kê đủ.
- Carry: B-24.

## 12. Files to Create/Modify

- `lib/core/shared/assistant_proposal/domain/change_proposal.dart` — sửa
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.dart` — sửa
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.freezed.dart` — sửa
- `lib/core/shared/stay_choices/data/dto/stay_choices_dto.g.dart` — sửa
- `lib/core/shared/stay_choices/data/stay_choices_mapper.dart` — sửa
- `lib/core/shared/stay_choices/domain/stay_choices.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa
- `lib/features/itinerary/domain/itinerary.dart` — sửa
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/assistant/state/assistant_chat_controller.dart` — sửa
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/features/itinerary/data/remote_itinerary_repository_test.dart` — sửa
- `test/features/itinerary/data/itinerary_save_proposal_test.dart` — sửa
- `test/features/itinerary/state/saved_itinerary_controller_test.dart` — sửa
- `test/features/assistant/assistant_screen_test.dart` — sửa
- `test/staging/assistant_staging_test.dart` — sửa
- `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` — sửa
