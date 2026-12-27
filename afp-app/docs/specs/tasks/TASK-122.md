# TASK-122: RD-28 La Cà đề xuất sửa lịch, Đồng ý, Giữ nguyên (F-37)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-121-la-ca (2/3): TASK-121 hỏi đáp → **TASK-122 thẻ đề xuất, Đồng ý, Giữ nguyên** → TASK-124 Hoàn tác
**Dependencies**:
- TASK-121 (blocks, chưa code): `AssistantScreen`, `AssistantChatController`, DTO trả lời. Phiếu này thêm phần `proposal`.
- TASK-120 (blocks, chưa code): mọi lần `PUT` đi qua `SavedItineraryController.save` cùng chốt `_saving`, và RD-63 tự vẽ lại theo state của provider (FR-T120-2). Sang chốt 27/12: áp đề xuất đi qua đường này, làm sau khi TASK-120 merge. Trùng file `itinerary_save.dart`, `saved_itinerary_controller.dart`, `day_plan_view.dart`, `saved_itinerary_controller_test.dart`.
- `assistant-api.md` v0.2 §3.1, §3.4 (contract, signed). `itinerary-api.md` v0.13 §2.8, §4 (contract, signed). OpenAPI staging đọc 27/12/2026: `ActivitiesUpdateRequest` có `version`, `days[].activities[]` (`id`, `placeId`, `startTime`, `endTime`, `isPinned`, `isManuallyEdited`), `days[].meals[]`, `validUntil`, `lodgingOptions[]` (`destinationId`, `placeIds`).

**Parallel**: no. Đã chạy `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-122` ngày 27/12 và đối chiếu với `origin/main` (`b2d1513`, 6 commit sau `8b1a683` đều là docs). Còn trùng với phiếu chưa merge:
- `lib/features/itinerary/state/saved_itinerary_controller.dart`, `lib/features/itinerary/domain/itinerary_save.dart`, `test/features/itinerary/state/saved_itinerary_controller_test.dart`: TASK-120 (dep `blocks`), TASK-124; `itinerary_save.dart` thêm TASK-107.
- `lib/features/itinerary/data/itinerary_mapper.dart`: TASK-088, 107, 124. Chỉ sửa phần `ItinerarySaveDraftMapper.toJson`.
- `lib/features/itinerary/presentation/day_plan_view.dart`: TASK-030, 034, 039, 086, 088, 107, 120, 121.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã: như TASK-121. Chỉ thêm khoá tiền tố `assistant`.
- TASK-123 (RD-65 tối ưu, phiếu merge ở `900138a` sau lần chạy script, chưa code): `lib/features/itinerary/data/itinerary_mapper.dart`, `lib/features/itinerary/domain/itinerary_save.dart`, `lib/features/itinerary/presentation/day_plan_view.dart`.
- Cùng chain: mọi file `assistant`, `test/features/itinerary/presentation/day_plan_artboard_test.dart` và journal `2026-12-27-task-121-122-tro-ly-la-ca.md` với TASK-121, 124.

Phải đợi TASK-120 và TASK-121 merge (dep `blocks`).
**Trạng thái**: Sang duyệt 27/12/2026. Quy trình cỡ L (rule 11) vì chạm luồng sửa lịch, `Complexity` M theo ngân sách `/task-write`: 1 endpoint ghi, 23 file. Không chạm contract, không thêm package. Sang chốt 27/12/2026: áp dụng đi qua `SavedItineraryController` bằng cổng `ProposalApplier`; Hoàn tác tách sang TASK-124 (journal `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` ở travel-connect). `/task-review` 27/12: vòng 1, 2, 3 NEEDS-FIX (`Complexity`, kiểu core cho `days`, mã fieldError, `ProposalBusy`, Đồng ý lại sau lần chưa rõ kết quả, handle abstract, TC staging trả lại lịch, TC đề xuất chỉ đổi quán), vòng 4 **PASS**.

## 1. Mục đích & Phạm vi

Người dùng nhờ La Cà sửa lịch của một chuyến bằng một câu, ví dụ "Ngày 2 bắt đầu muộn hơn". La Cà trả thẻ "Đề xuất thay đổi" với từng chỗ cũ → mới và tiền chênh lệch. Lịch **chưa** đổi cho tới khi người dùng bấm "Đồng ý" (R-06.1). Bấm "Giữ nguyên" thì lịch giữ nguyên. Lịch đã khác lúc đề xuất thì app không áp đè.

**Trong phạm vi:**
- Đọc `proposal` trong câu trả lời.
- Thẻ đề xuất: danh sách thay đổi, dòng tiền, cảnh báo giờ mở cửa, hai nút.
- Áp dụng bằng `PUT …/itinerary/activities` kèm `validUntil`.
- Xử lý `409 ITINERARY_PROPOSAL_EXPIRED`, `409 ITINERARY_VERSION_CONFLICT`.
- Nút "Xem lịch trình" về RD-63 đúng ngày vừa sửa.
- Cổng `ProposalApplier` ở `core`, phần thực hiện ở feature `itinerary`.

**Ngoài phạm vi:**
- **Hoàn tác** sau khi Đồng ý: TASK-124. Ở phiếu này snackbar "Đã đổi lịch trình" chưa có nút "Hoàn tác". Cần phát hành 122 cùng 124 để đủ AC-LT-37.4 (§11 A1).
- Nút "Xem chi phí" (RD-64), "Tìm cách gần hơn", "Tìm cách rẻ hơn" (RD-65): phiếu sau. Hai nút sau staging chưa có (handoff `HANDOFF-backend-tro-ly.md` mục 5).
- Hỏi đáp, cuộc mới, lỗi gửi: TASK-121.
- Ghi lại người dùng đã đồng ý hay giữ nguyên: Backend không lưu (contract §3.4). Rời màn là mất thẻ.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-37 (Should, SOW phần sửa lịch bằng câu nói; SCR-EU-28: 28e, 28f) · FL-21 |
| PRD | `docs/rd-spec/PRD.md` FR-LT-37: AC-LT-37.3, 37.4 (trừ Hoàn tác), 37.5 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-06 (RD-28e So trước và sau → Đồng ý → RD-28f) |
| Business rule | R-06.1 (AI đề xuất, người dùng quyết; lịch chưa đổi) · BR-01 · R-07.6, NFR-13 (`version`, không ghi đè) |
| NFR | NFR-02 · NFR-10 · NFR-13 |
| ADR | ADR-E07 (repository đổi bằng override provider) |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md` mục "Thẻ đề xuất thay đổi" và bảng trạng thái (Nhờ sửa lịch trình, Đã đồng ý, Giữ nguyên, Lịch đã khác lúc đề xuất); export `rd-28-tro-ly-ai.png` (RD-28e), `rd-28-tro-ly-ai@states.png` (RD-28f). MASTER §4 `AiMark`, `DecisionBar`, `Snackbar` |
| Contract | `assistant-api.md` v0.2 §3.1 (`proposal`), §3.4 (`ChangeProposal`, Áp dụng). `itinerary-api.md` v0.13 §2.8 (`PUT …/activities`, `validUntil`, `meals`, `lodgingOptions`), §4 |
| Consumer | Người dùng cuối (EU), vai trò sửa được lịch (CC, NS) |
| Chain | CH-121-la-ca: TASK-121 (1/3) màn và trò chuyện; TASK-122 (2/3) đề xuất và áp dụng; TASK-124 (3/3) Hoàn tác, dùng `ProposalApplied.handle` của phiếu này |

## 3. Yêu cầu chức năng

- **FR-T122-1 — Đọc đề xuất.** Thêm field `proposal` vào `AssistantMessage` (`lib/features/assistant/domain/assistant.dart`, TASK-121). Contract §3.4 đọc thành `ChangeProposal` ở `lib/core/shared/assistant_proposal/domain/change_proposal.dart`:
  - `baseVersion`, `expiresAt`, `isExpired`.
  - `changes[]`: `kind`, `activityId`, `before`, `after` (`date`, `startTime`, `endTime`, `placeId`, `placeName`, `meal`), `openingHoursUnknown`.
  - `days[]`, `lodgingOptions[]`: giữ đúng shape body `PUT` để gửi lại nguyên văn, bằng kiểu riêng ở cùng file core (không dùng `DraftDay` của feature `itinerary`):
    - `ProposalDay { date, activities: List<ProposalActivity>, meals: List<ProposalMeal>? }`.
    - `ProposalActivity { id?, placeId, startTime, endTime, isPinned? }`, giờ để dạng phút trong ngày như `DraftActivity`.
    - `ProposalMeal { meal, selectedPlaceIds, alternativePlaceIds }`.
    - `ProposalLodging { destinationId, placeIds }`.
  - `cost.beforeVnd`, `cost.afterVnd`, `cost.differenceVnd`.
  - `kind` lạ, hoặc `days` vắng, thì bỏ cả đề xuất và chỉ hiện `text`. Không áp một đề xuất đọc thiếu.
- **FR-T122-2 — Thẻ đề xuất.** Dưới bong bóng chữ, có `AiMark`:
  - Tiêu đề "Đề xuất thay đổi".
  - Mỗi `Change` một dòng theo bảng §4. Giá trị cũ gạch ngang, giá trị mới in đậm.
  - Dòng tiền theo `differenceVnd`: âm thì "Bớt {X}, ước tính"; dương thì "Thêm {X}, ước tính"; `null` thì "Chênh lệch: chưa xác định"; bằng 0 thì ẩn dòng. `{X}` là trị tuyệt đối, định dạng `1.250.000 đ`. Không tự tính từ `beforeVnd` và `afterVnd`.
  - Dòng có `openingHoursUnknown = true` thì thêm cảnh báo "{tên nơi mới}: chưa có giờ mở cửa — hãy kiểm tra trước khi đi".
  - Hai nút ngang `DecisionBar`: "Giữ nguyên" và "Đồng ý".
  - `isExpired = true` thì "Đồng ý" mờ và có dòng "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé".
- **FR-T122-3 — Cổng áp dụng.** Khai báo trong `lib/core/shared/assistant_proposal/domain/change_proposal.dart`, cùng file với `ChangeProposal` và các kiểu kết quả `Proposal*`:
  - `ProposalApplier.apply(ChangeProposal)` trả `ProposalApplied(handle, firstChangedDate)`, `ProposalExpired`, `ProposalConflict`, `ProposalBusy` hoặc `ProposalFailed(Failure)`.
  - `AppliedProposalHandle` là lớp abstract ở core (không `sealed`), không lộ kiểu nào của feature `itinerary`. Feature `itinerary` có lớp con riêng trong `saved_itinerary_controller.dart` giữ phần nội bộ (phiếu này: lịch phản hồi). TASK-124 thêm getter `DateTime? undoUntil` lên lớp abstract và bản trước vào lớp con.
  - `firstChangedDate` kiểu `DateTime?` (ngày theo lịch, không giờ).
  - Kết quả là hai cây `sealed` riêng ở core: `ProposalApplyResult` (`ProposalApplied`, `ProposalExpired`, `ProposalConflict`, `ProposalBusy`, `ProposalFailed`) và `ProposalUndoResult` (TASK-124).
  - Lối vào RD-63 (`day_plan_view.dart`) truyền phần thực hiện vào `AssistantScreen(applier:)` khi mở cuộc theo chuyến. Cuộc hỏi chung không có `applier`. Nếu cuộc đó vẫn nhận `proposal` thì không hiện thẻ.
- **FR-T122-4 — Áp dụng.** `ItineraryProposalApplier` ở `lib/features/itinerary/state/saved_itinerary_controller.dart`:
  1. Gọi `SavedItineraryController.save` với `ItinerarySaveDraft.fromProposal(proposal)`. Hàm này đổi `ProposalDay`, `ProposalActivity` sang `DraftDay`, `DraftActivity` (thêm các field tuỳ chọn `isPinned`, `meals`, theo A7). `version = baseVersion`, `validUntil = expiresAt`; `days` và `lodgingOptions` lấy nguyên văn từ đề xuất, kể cả `isPinned` và `meals`. **Không** gửi `isManuallyEdited` (§2.8).
  2. `save` trả `null` (đang lưu dở) thì `ProposalBusy`: thanh báo "Lịch trình đang được lưu. Bạn thử lại sau một chút nhé.", thẻ giữ hai nút.
  3. Thành công: state provider là lịch phản hồi, nên RD-63 tự vẽ lại. `firstChangedDate` là `date` nhỏ nhất trong `changes[].after` (rồi `before`) có ngày; không có ngày nào (chỉ đổi chỗ ở) thì `null`.
  4. Lỗi: `409 ITINERARY_PROPOSAL_EXPIRED` ⇒ `ProposalExpired`. `409 ITINERARY_VERSION_CONFLICT` ⇒ `ProposalConflict`, và gọi `reload()` để RD-63 có bản mới. Lỗi khác ⇒ `ProposalFailed`.
  5. **Đồng ý lại sau lần chưa rõ kết quả** (lần trước của cùng thẻ là `OfflineFailure`, `NetworkFailure` hoặc 5xx, lần gửi có thể đã tới máy chủ): gặp `409 ITINERARY_VERSION_CONFLICT` thì `reload()` rồi so `ItinerarySaveDraft.fromProposal(p).isReflectedIn(lịch mới)` (TASK-120 §6 luật 5). Khớp ⇒ `ProposalApplied` (handle không có bản trước, nên TASK-124 không cho Hoàn tác). Không khớp ⇒ `ProposalConflict`. `isReflectedIn` chỉ so hoạt động; đề xuất chỉ đổi quán hay chỗ ở thì không đối chiếu được ⇒ `ProposalConflict` (§6 luật 8).
- **FR-T122-5 — Giữ nguyên.** Bấm "Giữ nguyên": thẻ đổi tiêu đề "Lịch trình giữ nguyên", ẩn hai nút. Không gọi mạng.
- **FR-T122-6 — Kết quả trên màn.** Theo bảng §4. Snackbar "Đã đổi lịch trình", chưa có "Hoàn tác" (TASK-124).
  - "Xem lịch trình" đóng RD-28 bằng `Navigator.pop(firstChangedDate)`.
  - RD-63 nhận giá trị đó thì chuyển sang tab ngày đó. Nhận `null` thì giữ tab đang xem.

## 4. Giao diện & Trạng thái

Design: `rd-28-tro-ly-ai.md`, khung RD-28e (thẻ đề xuất), RD-28f (đã đồng ý). Token theo MASTER. Thẻ đề xuất có trong design page nhưng chưa có trong MASTER §4 (page ghi "Chưa có trong MASTER"). Phiếu dựng thẻ ở `assistant_message_view.dart`, không thêm vào `core/widgets`.

**Dòng thay đổi** (giờ `HH:mm`, ngày `dd/MM`):

| `kind` | Dòng |
|---|---|
| `change_time` | "{placeName}: {giờ bắt đầu cũ} → {giờ bắt đầu mới}" |
| `move_day` | "{placeName}: {ngày cũ} → {ngày mới}" |
| `replace_place` | "{placeName cũ} → {placeName mới}" |
| `add` | "Thêm {placeName}: {ngày} {giờ bắt đầu}" |
| `remove` | "Bỏ {placeName}" |
| `change_dining` | "Quán ăn trưa" · "Quán ăn tối" · "Cà phê" + ": {quán cũ} → {quán mới}"; `before` null ⇒ "chưa chọn"; `after` null ⇒ "bỏ quán" |
| `change_lodging` | "Chỗ ở: {nơi cũ} → {nơi mới}"; `before` null ⇒ "chưa chọn" |

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Có đề xuất | Thẻ "Đề xuất thay đổi", dòng thay đổi, dòng tiền, cảnh báo, "Giữ nguyên" · "Đồng ý" | Đồng ý · Giữ nguyên |
| Đề xuất quá giờ (đọc lúc nhận) | Như trên, "Đồng ý" mờ, dòng "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé" | Giữ nguyên |
| Đang áp dụng (đang tải) | Hai nút mờ, vòng xoay nhỏ ở "Đồng ý" | Đợi |
| Lịch đang được lưu dở (`ProposalBusy`) | Snackbar "Lịch trình đang được lưu. Bạn thử lại sau một chút nhé."; thẻ giữ hai nút | Đồng ý lại |
| Đã đồng ý | Tiêu đề "Đã đổi lịch trình", ẩn hai nút, nút "Xem lịch trình"; snackbar "Đã đổi lịch trình" | Xem lịch trình |
| Giữ nguyên | Tiêu đề "Lịch trình giữ nguyên", ẩn hai nút. Không gọi mạng | Không có |
| Lịch đã khác lúc đề xuất | Snackbar "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé"; thẻ thành "Lịch trình giữ nguyên" | Hỏi lại |
| Quá giờ lúc lưu | Snackbar "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé"; thẻ thành "Lịch trình giữ nguyên" | Hỏi lại |
| Lỗi (5xx, 4xx khác) | Snackbar `displayMessage` hoặc "Đã có lỗi xảy ra. Vui lòng thử lại."; thẻ giữ hai nút | Đồng ý lại |
| Mất mạng | Snackbar "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại."; thẻ giữ hai nút | Đồng ý lại |

Rỗng: không áp dụng cho thẻ. Không có đề xuất thì không có thẻ (TASK-121).

## 5. Giao diện tích hợp & Dữ liệu

**Đọc** (trong `GET /api/app/v1/assistant/messages/{messageId}`, `data.proposal`, contract §3.4):

| Field | Kiểu | Nullable |
|---|---|---|
| `baseVersion` | integer | không |
| `expiresAt` | ISO UTC | không |
| `isExpired` | boolean | không |
| `changes[].kind` | `change_time` · `move_day` · `replace_place` · `add` · `remove` · `change_dining` · `change_lodging` | không |
| `changes[].activityId` | UUID | có (`add`, `change_dining`, `change_lodging`) |
| `changes[].before`, `after` | `{ date, startTime, endTime, placeId, placeName, meal? }` | có |
| `changes[].openingHoursUnknown` | boolean | không |
| `days[]` | shape `days` của body §2.8 | không |
| `lodgingOptions[]` | shape `lodgingOptions` của body §2.8 | không (rỗng được) |
| `cost.beforeVnd`, `cost.afterVnd` | integer | có |
| `cost.differenceVnd` | integer | có |

**Ghi: `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (`itinerary-api.md` §2.8). PUT không có `Idempotency-Key`; `version` chống ghi trùng.

| Field | Kiểu | Bắt buộc | Giá trị khi áp dụng |
|---|---|---|---|
| `version` | integer | Có | `baseVersion` |
| `validUntil` | ISO UTC | Có (khi áp đề xuất) | `expiresAt` |
| `days[].date` | `YYYY-MM-DD` | Có | từ đề xuất |
| `days[].activities[].id` | UUID, null | Có | từ đề xuất |
| `…activities[].placeId`, `startTime`, `endTime` | string | Có | từ đề xuất |
| `…activities[].isPinned` | boolean | Không | từ đề xuất |
| `…activities[].isManuallyEdited` | boolean | — | **không gửi** |
| `days[].meals[]` | `{ meal, selectedPlaceIds, alternativePlaceIds }` | Không | từ đề xuất |
| `lodgingOptions[]` | `{ destinationId, placeIds }` | Không | từ đề xuất |

Response `200`: `Itinerary` (`itinerary-api.md` §3.4), `version` tăng 1. App đọc bằng mapper hiện có.

## 5b. Data model & Migration

n/a. Không lưu trên máy. Thẻ và trạng thái của thẻ chỉ ở bộ nhớ của controller trò chuyện.

## 6. Quy tắc nghiệp vụ & Biên

1. **Lịch chưa đổi trước khi Đồng ý** (R-06.1). Nhận đề xuất không gọi `PUT`. "Giữ nguyên" không gọi mạng.
2. **Gửi nguyên văn.** Áp dụng gửi `days`, `lodgingOptions` của đề xuất, không trộn với lịch trên máy. Lịch đã sửa tay sau lúc đề xuất (khác `version`) thì nhận `409`, không bị ghi đè (AC-LT-37.5).
3. **Một đường ghi.** Áp dụng đi qua `SavedItineraryController.save`, chung chốt `_saving` với các thao tác sửa của TASK-120. Feature `assistant` không tự gọi `ItineraryApi`.
4. **Bấm hai lần.** "Đồng ý" mờ trong lúc áp dụng. Một thẻ chỉ áp dụng thành công một lần. Sau "Giữ nguyên" hay "Đã đổi" thì không còn hai nút.
5. **Nhiều thẻ trong một cuộc.** Thẻ cũ vẫn còn nút khi đã có thẻ mới. Áp thẻ cũ sau khi đã áp thẻ mới thì nhận `409` (khác `version`) và báo "Lịch trình đã khác lúc đề xuất…". App không chặn sớm.
6. **Không log** `days`, tên nơi, id (NFR-02).
7. **Tiền chênh lệch** chỉ lấy `differenceVnd`. `null` thì không hiện 0 (BR-01).
8. **Giới hạn đã biết:** đề xuất không có `Change` chạm hoạt động (chỉ `change_dining`, `change_lodging`) mà Đồng ý lại sau mất mạng gặp `409` thì báo "Lịch trình đã khác lúc đề xuất…" dù lần trước có thể đã lưu. RD-63 đã `reload()` nên vẫn hiện đúng lịch thật.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | UX |
|---|---|---|---|
| `ITINERARY_PROPOSAL_EXPIRED` | 409 | Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé. | Snackbar, thẻ "Lịch trình giữ nguyên" |
| `ITINERARY_VERSION_CONFLICT` | 409 | App dùng câu ở `assistant-api.md` §3.4: "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé" (không dùng messageVi chung của §4) | Snackbar, thẻ "Lịch trình giữ nguyên", `reload()` |
| `ITINERARY_NOT_FOUND`, `TRIP_NOT_FOUND` | 404 | theo contract | Snackbar `displayMessage`, thẻ giữ hai nút |
| `ITINERARY_VALIDATION_FAILED` (fieldError có thể là `ITINERARY_PLACE_NOT_ALLOWED`, `itinerary-api.md` §4.1), `COMMON_VALIDATION_FAILED` | 422 | theo contract | Snackbar `displayMessage`, thẻ giữ hai nút |
| 4xx khác (vd `400 COMMON_BAD_REQUEST`) | 4xx | theo contract | Snackbar `displayMessage`, thẻ giữ hai nút |
| (mạng) | — | — | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.", thẻ giữ hai nút |
| (5xx) | 5xx | — | "Đã có lỗi xảy ra. Vui lòng thử lại.", thẻ giữ hai nút |

## 8. NFR liên quan

- NFR-13: `version` ở mọi `PUT`. Lệch `version` thì không ghi đè.
- NFR-10: trạng thái đang áp dụng, lỗi, mất mạng có test.
- NFR-02: không log nội dung lịch.
- Accessibility: hai nút ≥48dp. Dòng gạch ngang có nhãn đọc màn hình "trước: {cũ}, sau: {mới}".

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN La Cà trả lời ở cuộc theo chuyến kèm `proposal`, THE SYSTEM SHALL hiện thẻ "Đề xuất thay đổi" với từng chỗ cũ → mới và không gọi `PUT` (AC-LT-37.3, R-06.1).
- **AC-02** WHEN người dùng bấm "Đồng ý", THE SYSTEM SHALL gửi `PUT …/activities` với `version = baseVersion`, `validUntil = expiresAt` và `days`, `lodgingOptions` của đề xuất. WHEN thành công, THE SYSTEM SHALL đổi thẻ thành "Đã đổi lịch trình" và báo "Đã đổi lịch trình" (AC-LT-37.4).
- **AC-03** WHEN người dùng bấm "Giữ nguyên", THE SYSTEM SHALL đổi thẻ thành "Lịch trình giữ nguyên" và không gọi mạng (AC-LT-37.4).
- **AC-04** WHEN máy chủ trả `409 ITINERARY_VERSION_CONFLICT` lúc áp dụng, THE SYSTEM SHALL báo "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé" và không áp dụng (AC-LT-37.5).
- **AC-05** WHEN `isExpired = true` hoặc máy chủ trả `409 ITINERARY_PROPOSAL_EXPIRED`, THE SYSTEM SHALL không áp dụng và báo "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé".
- **AC-06** WHEN người dùng bấm "Xem lịch trình", THE SYSTEM SHALL về RD-63 ở ngày có thay đổi đầu tiên, lịch đã là bản mới.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T122-1 | data | Trả lời có `proposal` mẫu: 1 `change_time` ngày 2 (08:00 → 09:00), `differenceVnd: null` | `ChangeProposal.baseVersion`, `expiresAt` đúng; 1 `Change` `kind = changeTime`, `before.startTime = 480`, `after.startTime = 540`; `days` giữ đủ field | AC-01 |
| TC-T122-2 | data | `proposal.changes[0].kind = "teleport"` | `proposal == null`, `text` vẫn còn | — |
| TC-T122-3 | data, `test/features/itinerary/data/itinerary_save_proposal_test.dart` | `ItinerarySaveDraft.fromProposal(p)` rồi `toJson()` | `version == p.baseVersion`, `validUntil == p.expiresAt` (ISO UTC), `days` trùng `p.days` kể cả `isPinned` và `meals`, `lodgingOptions` trùng; không có key `isManuallyEdited` | AC-02 |
| TC-T122-4 | data, cùng file | `ItinerarySaveDraft.from(itinerary).toJson()` (sửa thường) | Không có `validUntil`, `lodgingOptions`, `meals`, `isPinned` (giữ hành vi cũ, khớp TC-01 của TASK-120) | — |
| TC-T122-5 | state | `ItineraryProposalApplier.apply`, repository giả trả `200` `version 8` | Một lần `saveActivities`; state `savedItineraryProvider` là lịch mới; `ProposalApplied` với `firstChangedDate` ngày 2 | AC-02, AC-06 |
| TC-T122-6 | state | `apply`, repository giả trả `409 ITINERARY_VERSION_CONFLICT` | `ProposalConflict`; `reload()` được gọi | AC-04 |
| TC-T122-7 | state | `apply`, repository giả trả `409 ITINERARY_PROPOSAL_EXPIRED` | `ProposalExpired`; state lịch không đổi | AC-05 |
| TC-T122-8 | state | `apply` khi `save` đang lưu dở (trả `null`) | `ProposalBusy`; không gọi `saveActivities` lần hai | — |
| TC-T122-9 | widget | Thẻ với `change_time` "Hồ Xuân Hương: 08:00 → 09:00", `differenceVnd: -150000` | Thấy "Đề xuất thay đổi", "Hồ Xuân Hương", "08:00" gạch ngang, "09:00", "Bớt 150.000 đ, ước tính", "Giữ nguyên", "Đồng ý"; `applier.apply` chưa được gọi | AC-01 |
| TC-T122-10 | widget | `differenceVnd: null` và một dòng `openingHoursUnknown: true` | Thấy "Chênh lệch: chưa xác định" và "{tên}: chưa có giờ mở cửa — hãy kiểm tra trước khi đi"; không có "0 đ" | AC-01 |
| TC-T122-11 | widget | Bấm "Đồng ý", applier giả trả `ProposalApplied` | Thấy "Đã đổi lịch trình" ở thẻ, nút "Xem lịch trình", snackbar "Đã đổi lịch trình"; không còn "Đồng ý"; snackbar không có "Hoàn tác" | AC-02 |
| TC-T122-12 | widget | Bấm "Giữ nguyên" | Thẻ thành "Lịch trình giữ nguyên", không còn nút; `applier` không được gọi | AC-03 |
| TC-T122-13 | widget | Bấm "Đồng ý", applier giả trả `ProposalConflict` | Snackbar "Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé"; thẻ "Lịch trình giữ nguyên" | AC-04 |
| TC-T122-14 | widget | `isExpired: true` | "Đồng ý" mờ; thấy "Đề xuất này đã quá giờ. Bạn nhờ La Cà lại nhé" | AC-05 |
| TC-T122-15 | widget | Bấm "Đồng ý", applier giả trả `ProposalFailed(OfflineFailure())` | Snackbar mất mạng; thẻ còn hai nút; bấm "Đồng ý" lại thì gọi `apply` lần hai | — |
| TC-T122-16 | widget | Cuộc hỏi chung (không có `applier`) nhận `proposal` | Không có thẻ, chỉ có chữ | — |
| TC-T122-17 | widget, `day_plan_artboard_test.dart` | Mở RD-28 từ lịch đã lưu; RD-28 đóng với `firstChangedDate` ngày 2 | RD-63 chuyển sang tab ngày 2 | AC-06 |
| TC-T122-18 | staging (eval), `test/staging/assistant_staging_test.dart` | Tài khoản test có chuyến đã có lịch ở tương lai; gửi "Ngày 2 bắt đầu muộn hơn" ở cuộc theo chuyến; áp dụng bằng `PUT` với `validUntil` | Trả lời `completed` có `proposal`, hoặc `unsupported` với lý do thuộc contract §3.3 (khi đó bỏ bước áp). Áp dụng `200`, `version` tăng 1, giờ ngày 2 đổi như `changes`. Cuối ca gửi lại lịch đã `GET` lúc đầu với `version` mới (như TASK-120 TC-14), nhận `200`, lịch thử về như đầu ca. Không truyền URL thì tự bỏ qua | AC-01, AC-02 |
| TC-T122-19 | state | Lần 1 `apply` trả `OfflineFailure`; lần 2 trả `409 ITINERARY_VERSION_CONFLICT`; `reload()` trả lịch đã mang đúng `days` của đề xuất | Lần 2 ⇒ `ProposalApplied` (không báo xung đột); `reload()` được gọi một lần | AC-02 |
| TC-T122-20 | state | Như TC-T122-19 nhưng `reload()` trả lịch khác đề xuất | `ProposalConflict` | AC-04 |
| TC-T122-21 | state | Đề xuất chỉ có `change_dining`; lần 1 `apply` trả `OfflineFailure`; lần 2 trả `409 ITINERARY_VERSION_CONFLICT` | `ProposalConflict` (không gọi `isReflectedIn` để kết luận); `reload()` được gọi một lần | AC-04 |

Map TEST_PLAN: **SP-26** (đã thêm vào `TEST_PLAN.md` cùng commit spec, dùng chung với TASK-124).

## 11. Giả định & Câu hỏi mở

- **A1:** AC-LT-37.4 cần "Hoàn tác". Phiếu này chưa có; TASK-124 thêm. Nên phát hành 122 cùng 124 (Sang chốt 27/12 chấp nhận rủi ro khi tách).
- **A2:** Phiếu viết theo FR-T120-2 (một đường lưu, chốt `_saving`, state provider là lịch phản hồi). TASK-120 merge mà khác tên hàm hay chữ ký thì cập nhật §3, §12 của phiếu này trước khi code. Không đổi hành vi.
- **A3:** Dòng tiền ghi "Chênh lệch: chưa xác định" theo contract §3.4, khác design ("Tiền đi lại: chưa xác định"). Lý do: đề xuất không tính lại đường đi (contract §3.4); `null` nghĩa là chỗ ở, quán hoặc vé chưa có giá. Sang đổi chữ được ở L4 (rule 08).
- **A4:** Câu "Lịch trình đang được lưu. Bạn thử lại sau một chút nhé." và chữ từng dòng thay đổi ở §4 là chữ của app. Design chỉ có mẫu "{tên}: {cũ} → {mới}". Sang đổi chữ được ở L4.
- **A5:** "Xem lịch trình" về đúng ngày bằng giá trị trả về khi đóng RD-28 (`Navigator.pop`). Cuộc theo chuyến luôn mở từ RD-63, nên không cần route mới.
- **A6:** Người xem (không có quyền sửa) bấm Đồng ý thì `PUT` trả lỗi quyền theo `itinerary-api.md`, app hiện `displayMessage`. Ẩn nút theo vai trò chờ B-11.
- **A8:** Câu cảnh báo "{tên nơi mới}: chưa có giờ mở cửa — hãy kiểm tra trước khi đi" ghép tên nơi với nhãn có sẵn (`scheduleMissingHours`). Design chỉ ghi "Cảnh báo giờ nếu có". Khi gặp hai mã `409`, thẻ chuyển sang "Lịch trình giữ nguyên" để không còn nút bấm lại vô ích. Design chỉ ghi "Không áp dụng". Sang đổi được ở L4.
- **A7:** `ItinerarySaveDraft` thêm các field tuỳ chọn (`validUntil`, `lodgingOptions`, `meals` theo ngày, `isPinned` theo hoạt động). Sửa thường để trống nên thân `PUT` của TASK-120 không đổi (TC-T122-4).
- Carry: B-11 (vai trò trong chuyến), B-24.

## 12. Files to Create/Modify

- `lib/core/shared/assistant_proposal/domain/change_proposal.dart` — tạo mới
- `lib/features/assistant/domain/assistant.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.freezed.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.g.dart` — sửa
- `lib/features/assistant/data/remote_assistant_repository.dart` — sửa
- `lib/features/assistant/state/assistant_chat_controller.dart` — sửa
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa
- `lib/features/assistant/presentation/assistant_message_view.dart` — sửa
- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/features/assistant/data/remote_assistant_repository_test.dart` — sửa
- `test/features/assistant/assistant_screen_test.dart` — sửa
- `test/features/itinerary/data/itinerary_save_proposal_test.dart` — tạo mới
- `test/features/itinerary/state/saved_itinerary_controller_test.dart` — sửa
- `test/features/itinerary/presentation/day_plan_artboard_test.dart` — sửa
- `test/staging/assistant_staging_test.dart` — sửa
- `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` — sửa
