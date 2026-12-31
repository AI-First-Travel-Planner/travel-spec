# TASK-038: RD-13e–h — Bình chọn: bầu, hoà phiếu, đóng, tạo bình chọn (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-037-di-cung-nhau (2/3) — TASK-037 thành viên, mời, xin vào, rời chuyến + repository giả nền → **TASK-038 bình chọn** → TASK-039 hoạt động, hai người cùng sửa
**Dependencies**: TASK-037 (blocks) — cần `CollabScreen` có hàng tab, `membersControllerProvider` (biết mình là Chủ chuyến, đếm người bầu được), thư mục fixture `assets/fixtures/collab/` đã khai ở `pubspec.yaml` · TASK-039 (file) — cùng sửa `lib/features/trip_collab/presentation/collab_screen.dart` để đăng ký tab; làm sau thì rebase · các phiếu sóng 3a (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb` (+ 2 file sinh), `test/fixtures_contract_test.dart` · `collab.md` v0.1-draft, `itinerary.md` v0.1-draft §2.2 (contract, nháp) — chạy bằng repository giả
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 037, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 035, 037, 039, 040, 043) · `test/fixtures_contract_test.dart` (028, 029, 032, 034, 037, 039) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 037, 039, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 037, 039, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 037, 039, 043, 044) · `lib/features/trip_collab/presentation/collab_screen.dart` (037, 039). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Từ 31/12/2026 màn RD-13 và kho thành viên do TASK-230 đến 233 dựng (thay TASK-037), không có `CollabScreen` và hàng tab: soát lại phụ thuộc, §12 và contract trước khi làm. Bản cũ: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Thêm tab **Bình chọn** vào màn RD-13 của TASK-037 và màn riêng **Bình chọn mới**:

- Danh sách bình chọn của chuyến (khung RD-13e): bình chọn đang mở trước, đã đóng sau; mỗi thẻ có câu hỏi, số người đã bầu, các lựa chọn có thanh tỉ lệ phiếu.
- Bầu và đổi phiếu tới khi Chủ chuyến đóng (AC-CD-46.2).
- Chủ chuyến đóng bình chọn; hoà thì tấm "Đang hoà phiếu" để chọn một nơi (RD-13f, AC-CD-46.3).
- Đã đóng (RD-13g): hàng thắng có nhãn "Được chọn", các hàng khoá; bình chọn bữa ăn báo "Bữa tối ngày {n}: {tên}" (AC-CD-46.4).
- Tạo bình chọn (RD-13h): chọn loại, tìm nơi, chọn 2–5 nơi, gửi (AC-CD-46.1).
- Repository giả `FakePollRepository` riêng cho bình chọn, cùng khuôn master plan §2.

**Ngoài phạm vi:**
- Gửi bình chọn từ trò chuyện của chuyến (RD-03b): thuộc phiếu trò chuyện.
- Thông báo đẩy `trip.poll.created`, `trip.poll.closed`; đồng bộ tức thì (WebSocket chưa duyệt). Tab đọc lại danh sách khi mở và sau mỗi thao tác.
- Áp nơi thắng vào lịch trình trên máy: máy chủ làm khi đóng (contract §2.16). App chưa có lịch trình từ máy chủ (TASK-021 → 024), nên bản giả không đổi lịch trình cục bộ (§11 Q5).
- Loại "Chỗ ở", nơi gõ tay "Dùng “{tên}”", câu hỏi tự gõ, ảnh người đã bầu: contract chưa hỗ trợ (§11).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-46 (`PRD.md:727`): AC-CD-46.1, 46.2, 46.3, 46.4. R-07.5. Actor: tạo CC, NS; bầu CC, NS, NX; đóng CC |
| Feature list v1.6 | F-46 (`FEATURE-LIST.md:224`), SCR-EU-13 |
| Userflow v1.1 | UF-07 (`USERFLOW.md:318`: "Đóng · R-07.5 → RD-13g Nơi thắng vào lịch") |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`: "Bố cục" (Tab Bình chọn, Bình chọn mới), bảng Trạng thái (dòng "Chưa có bình chọn", "Hoà phiếu", "Đã đóng"), "Tiêu chí hiển thị", khung RD-13e, 13f, 13g, 13h. Export `exports/screens/rd-13-di-cung-nhau@states.png` (bốn khung RD-13e → 13h). Prototype `spikes/design/man-13.js` (`card13`, `SCREEN.polls`, `OVER.tie13`, `SCREEN.newpoll`, `ACT.vote13`, `end13`, `win13`, `opt13`, `savepoll13`) |
| Contract | `docs/rd-spec/api-contracts/collab.md` v0.1-draft §1.2 (quyền), §2.13 → §2.16, §3.4, §4, §5; `itinerary.md` §2.2 (tìm nơi), §3.1 (`ItineraryResult`) |
| Kiến trúc | Master plan §2; TASK-037 (`CollabScreen`, `membersControllerProvider`, `FixtureLoader` trong `FakeCollabRepository`) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-037: nền feature, màn khung, tab Thành viên. TASK-038: `PollRepository`, tab Bình chọn, màn Bình chọn mới. TASK-039: tab Hoạt động, xung đột hai người cùng sửa |

## 3. Yêu cầu chức năng

- **FR-T038-1 — Domain, DTO, repository giả.**
  - `domain/poll.dart`: entity `Poll { id, kind, date?, mealSlot?, status, options, myVoteOptionId?, winnerOptionId?, needsOwnerTieBreak, closedAt? }`, `PollOption { id, placeId, placeName, voteCount }`, `PollPlace { placeId, name, kind }`, `PollClosed { poll, appliedToItinerary }`; enum `PollKind { place, meal, unknown }`, `MealSlot { breakfast, lunch, dinner, unknown }`, `PollStatus { open, closed, unknown }`; lỗi hoà mang `tiedOptionIds`. Interface `PollRepository` cùng file: `fetchPolls(tripId)`, `createPoll(tripId, {kind, date?, mealSlot?, placeIds})`, `vote(tripId, pollId, optionId)`, `close(tripId, pollId, {winnerOptionId?})`, `searchPlaces(tripId, {kind?, q?})`.
  - `data/dto/poll_dto.dart` (`freezed` + `json_serializable`) và `data/poll_mapper.dart`: chỉ field ở §5; enum lạ thành `unknown`; `TRIP_POLL_TIE` đọc `details.tiedOptionIds` thành `ApiFailure` có danh sách id (mapper giữ trong `PollTieFailure` hoặc trường riêng của kết quả, không đổi `core/result`).
  - `data/fake_poll_repository.dart`: đọc `collab/polls` (contract §2.13) và `collab/poll_places` (shape `itinerary.md` §2.2) qua `FixtureLoader`, giữ trạng thái trong bộ nhớ theo `tripId` (mỗi chuyến một bản sao). Đọc `mockScenarioProvider`. Hành vi giả theo §6.
  - `data/poll_repository_provider.dart`: `pollRepositoryProvider`, mặc định ném `UnimplementedError`. `lib/core/di/data_overrides.dart`: cả hai danh sách trỏ `FakePollRepository`, comment `// chưa có backend`.
- **FR-T038-2 — Tab Bình chọn (RD-13e).**
  - `collab_screen.dart`: đăng ký tab `CollabTab.polls` nhãn "Bình chọn", chỉ khi `hasItinerary` (design: "chỉ khi đã có lịch trình").
  - `state/polls_controller.dart`: `AsyncNotifier` theo `tripId`, tải `fetchPolls`, có `vote`, `close`, `create`; sau thao tác thay đúng thẻ bằng `Poll` máy chủ trả.
  - `presentation/polls_tab.dart`: mỗi bình chọn một thẻ. Tiêu đề thẻ theo loại (contract không có câu hỏi, §11 Q1): `place` → "Mình đi đâu?", `meal` → "Mình ăn ở đâu?". Dòng dưới: "{x}/{n} người đã bầu" khi chưa đủ, "Mọi người đã bầu" khi `x ≥ n`, "Đã đóng" khi `closed`. `x` = tổng `voteCount`; `n` = số thành viên có tài khoản (vai `owner`, `editor`, `viewer`) từ `membersControllerProvider`; chưa tải được thành viên thì chỉ hiện "Đã đóng" hoặc bỏ dòng.
  - Mỗi lựa chọn một hàng bấm được: biểu tượng theo loại (ăn uống cho `meal`, ghim cho `place`; contract không có ảnh), tên nơi, nhãn "Bạn chọn" (`myVoteOptionId`) hoặc "Được chọn" (`winnerOptionId`), số phiếu. Nền hàng tô theo tỉ lệ `voteCount / x` (x = 0 thì không tô).
  - Bình chọn mở xếp trước, đã đóng xếp sau; trong mỗi nhóm giữ thứ tự máy chủ trả.
  - Rỗng: nhân vật chào, "Chưa có bình chọn nào", "Đưa vài nơi lên để cả nhóm cùng chọn.". Nút nổi "+" (Chủ chuyến, Người sửa; contract §1.2) mở Bình chọn mới.
- **FR-T038-3 — Bầu, đổi phiếu (AC-CD-46.2).** Chạm một hàng của bình chọn đang mở gọi `vote`; hàng đó thành "Bạn chọn", số phiếu và thanh tỉ lệ theo `Poll` trả về. Chạm hàng khác thì phiếu chuyển sang. Chạm lại hàng mình đang chọn: không gửi gì (contract không có bỏ phiếu, CQ-D09; §11 Q2). Bình chọn đã đóng: các hàng tắt. `409 TRIP_POLL_CLOSED` thì snackbar `messageVi` và tải lại tab.
- **FR-T038-4 — Đóng, hoà phiếu (RD-13f, AC-CD-46.3).**
  - Chân thẻ đang mở (chỉ Chủ chuyến): nút "Đóng bình chọn", mờ khi `x = 0`. Chạm gọi `close` không gửi `winnerOptionId`.
  - `needsOwnerTieBreak = true` hoặc nhận `409 TRIP_POLL_TIE`: mở tấm "Đang hoà phiếu", câu phụ "Trưởng nhóm chọn giúp nhé", mỗi nơi đang hoà một ô (biểu tượng và tên). Chạm một ô gọi `close(winnerOptionId: …)`. Đóng tấm thì bình chọn vẫn mở.
  - Đóng xong: snackbar "Đã đóng bình chọn"; thẻ chuyển xuống nhóm đã đóng, hàng thắng có "Được chọn", các hàng khoá.
- **FR-T038-5 — Đã đóng, nơi thắng vào lịch (RD-13g, AC-CD-46.4).** Contract §2.16 cho máy chủ tự áp nơi thắng khi đóng, nên app không có lệnh "Đưa vào lịch" riêng (§11 Q4). Chân thẻ đã đóng:
  - `meal`: dòng "Đã có trong ngày {n}" với `n` = thứ tự `date` tính từ `startDate` của chuyến. Lúc vừa đóng và `result != null`: snackbar "Bữa tối ngày {n}: {tên}" (bữa trưa, bữa sáng dùng cùng khuôn với "Bữa trưa", "Bữa sáng"; §11 Q3).
  - `place`: dòng nhãn "gợi ý chưa xếp giờ" (nhãn BRD, rule 08) vì máy chủ đưa nơi thắng vào mục đó (CQ-D09).
  - Thiếu `startDate` hoặc `date` ngoài chuyến: "ngày {n}" thay bằng "chưa xác định".
- **FR-T038-6 — Bình chọn mới (RD-13h, AC-CD-46.1).**
  - `presentation/new_poll_screen.dart`, mở bằng nút "+": nút đóng, tiêu đề "Bình chọn mới"; tiêu đề lớn theo loại ("Mình đi đâu?" / "Mình ăn ở đâu?"); hàng chip loại "Tham quan", "Ăn uống" (contract chỉ có `place`, `meal`; chip "Chỗ ở" không có, §11 Q1); ô "Tìm hoặc gõ tên nơi"; hàng chip nơi đã chọn (bấm để bỏ); danh sách nơi có ô tích.
  - Danh sách nơi lấy bằng `searchPlaces`: chưa gõ thì lọc theo chip (`attraction` cho Tham quan, `dining` cho Ăn uống); có chữ thì bỏ lọc loại, tìm mọi loại (như `itinerary.md` §2.2). Gõ dừng 300 ms mới gọi; kết quả cũ bị bỏ khi gõ tiếp. Danh sách có đang tải, lỗi + "Thử lại", mất mạng + "Thử lại", rỗng "Không tìm thấy địa điểm phù hợp" (§11 Q6).
  - Chọn quá 5 nơi: snackbar "Chọn nhiều nhất 5 nơi", không thêm. Đổi chip loại giữ các nơi đã chọn.
  - Nút chân màn: "Chọn ít nhất 2 nơi" (mờ) khi dưới 2 nơi; "Gửi bình chọn, {n} nơi" khi 2–5 nơi. Gửi `createPoll`: "Tham quan" → `kind = place`; "Ăn uống" → `kind = meal`, `mealSlot = dinner`, `date` = hôm nay nếu nằm trong chuyến, không thì ngày đầu chuyến (§11 Q3). Thành công: đóng màn, tab Bình chọn có thẻ mới ở đầu, snackbar "Đã gửi cho cả nhóm". `422 TRIP_POLL_TOO_MANY_OPTIONS`, `TRIP_POLL_OPTION_DUPLICATED`: snackbar `messageVi`. Mất mạng, 5xx: snackbar, giữ các nơi đã chọn.
  - Đóng màn khi đã chọn nơi: đóng luôn, không hỏi (design không có hộp hỏi).

## 4. Giao diện & Trạng thái

Màn: tab Bình chọn của RD-13 (khung RD-13e, 13f, 13g) và màn Bình chọn mới (RD-13h). Design page `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`; export `specs/afp-design/app/exports/screens/rd-13-di-cung-nhau@states.png`; prototype `spikes/design/man-13.js`. Component theo `MASTER.md`: `Tabs`, `ListRow`, `PlaceRow`, `ChipGroup`, `SearchField`, `Button`, `BottomSheet`, `Snackbar`, `StateView`, `Mascot`. Thẻ bình chọn có thanh tỉ lệ phiếu chưa có trong MASTER: dựng trong feature bằng token có sẵn.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang `fetchPolls` | `StateView.loading` | Không |
| Lỗi | 5xx, `ApiFailure` khác | `StateView.failure` `stateErrorMessage` | "Thử lại" |
| Mất mạng | `OfflineFailure` | `StateView.failure` `stateOfflineMessage` | "Thử lại" |
| Rỗng | Danh sách rỗng | Nhân vật chào, "Chưa có bình chọn nào", "Đưa vài nơi lên để cả nhóm cùng chọn." | Nút "+" |
| Đang mở | `status = open` | "{x}/{n} người đã bầu" hoặc "Mọi người đã bầu"; "Đóng bình chọn" (Chủ chuyến) | Bầu, đổi phiếu, đóng |
| Hoà phiếu | `needsOwnerTieBreak` hoặc `409 TRIP_POLL_TIE` | Tấm "Đang hoà phiếu", "Trưởng nhóm chọn giúp nhé", các nơi bằng phiếu | Chạm một nơi để đóng |
| Đã đóng | `status = closed` | "Đã đóng"; hàng thắng "Được chọn", các hàng khoá; chân thẻ theo FR-T038-5 | Không |
| Đang gửi | Đang `vote`, `close`, `createPoll` | Hàng hoặc nút bận, chạm tiếp bị bỏ qua | Không |
| Lỗi thao tác | `OfflineFailure`, 5xx khi bầu, đóng, tạo | Snackbar `stateOfflineMessage`/`stateErrorMessage`; thẻ giữ như trước | Làm lại |
| Bình chọn mới: chưa đủ nơi | < 2 nơi | Nút "Chọn ít nhất 2 nơi" mờ | Chọn nơi |
| Bình chọn mới: tìm nơi | Đang tải · lỗi · mất mạng · rỗng | Vòng chờ · lỗi + "Thử lại" · mất mạng + "Thử lại" · "Không tìm thấy địa điểm phù hợp" | Thử lại, sửa chữ |

## 5. Giao diện tích hợp & Dữ liệu

Chưa có backend. `FakePollRepository` **mô phỏng** các endpoint dưới đây (cùng shape, cùng mã lỗi). Bản thật sau này gửi `Idempotency-Key` cho `POST …/polls` và `…/close`.

| Hàm repository | Endpoint mô phỏng | Request (field dùng tới) | Response dùng tới |
|---|---|---|---|
| `fetchPolls` | `GET /api/app/v1/trip/trips/{tripId}/polls` (§2.13) | không gửi `status` (lấy cả hai), `limit = 50` | `Poll[]` + `pagination` |
| `createPoll` | `POST …/trips/{tripId}/polls` (§2.14) | `kind` enum ✔; `date` `YYYY-MM-DD` ✔ nếu `meal`; `mealSlot` enum ✔ nếu `meal`; `placeIds` UUIDv7[] ✔ 2–5, không trùng | `201 Poll` |
| `vote` | `PUT …/trips/{tripId}/polls/{pollId}/vote` (§2.15) | `optionId` ✔ | `200 Poll` |
| `close` | `POST …/trips/{tripId}/polls/{pollId}/close` (§2.16) | `winnerOptionId` khi hoà | `200 { poll, result }` |
| `searchPlaces` | `GET /api/app/v1/place/trips/{tripId}/places` (`itinerary.md` §2.2) | `kind` (`attraction`·`dining`) khi chưa gõ; `q` 1–100 ký tự khi có chữ; `limit = 20` | `PlaceSearchResult[]`: `place.id`, `place.name`, `place.type` |

DTO `Poll` (§3.4):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá thẻ |
| `kind` | `place`·`meal` | không | Tiêu đề, biểu tượng, chân thẻ |
| `date`, `mealSlot` | string | có (`place`) | "ngày {n}", bữa |
| `status` | `open`·`closed` | không | Nhóm, khoá hàng |
| `options[].id`, `options[].place.placeId`, `options[].place.name`, `options[].voteCount` | | không | Hàng lựa chọn |
| `myVoteOptionId` | UUIDv7 | có | "Bạn chọn" |
| `winnerOptionId` | UUIDv7 | có | "Được chọn" |
| `needsOwnerTieBreak` | boolean | không | Tấm hoà phiếu |
| `closedAt` | ISO UTC | có | Không hiện; chỉ để xếp nhóm khi `status` lạ |

Không đọc: `options[].place.origin`, `createdBy`, `createdAt`. Từ `result` (`ItineraryResult`, `itinerary.md` §3.1) chỉ xét có hay không (`null`), không đọc nội dung.

Fixture:
- `assets/fixtures/collab/polls.json`: envelope §2.13 nguyên văn (bình chọn bữa tối "Quán A", "Quán B", đang mở). Thêm cùng shape: một bình chọn `place` đang hoà (`needsOwnerTieBreak = true`, hai lựa chọn 1–1) và một bình chọn `meal` đã đóng có `winnerOptionId`.
- `assets/fixtures/collab/poll_places.json`: envelope `itinerary.md` §2.2 (`Chùa Cầu`), thêm cùng shape tối thiểu 6 nơi (3 `attraction`, 3 `dining`, tên lấy từ export RD-13h: "Bánh xèo Dì Lan", "Bún chả cá Ông Tư", "Mì Quảng Cô Bảy"), id dạng UUIDv7 của contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. Trạng thái giả chỉ ở bộ nhớ của `FakePollRepository`.

## 6. Quy tắc nghiệp vụ & Biên

- **Quyền** (contract §1.2): tạo bình chọn: Chủ chuyến, Người sửa (nút "+" ẩn với Người xem). Bầu: mọi thành viên có tài khoản. Đóng: chỉ Chủ chuyến (nút "Đóng bình chọn" và tấm hoà phiếu chỉ cho Chủ chuyến). Vai trò lấy từ `selfMemberId` của TASK-037; thành viên chưa tải được thì ẩn nút tạo và nút đóng.
- **Một người một phiếu, đổi tới khi đóng** (R-07.5): không có bỏ phiếu. Chạm lại hàng mình chọn không làm gì.
- **Ai bầu gì chỉ Chủ chuyến thấy** (CQ-D09), nhưng contract không có field người bầu: không hiện ảnh người bầu với mọi vai (§11 Q2).
- **Hoà** (AC-CD-46.3): app không tự chọn. Hai máy cùng đóng: máy sau nhận `409 TRIP_POLL_CLOSED`, tải lại.
- **Không tự đổi lịch trình** (BR-01): nơi thắng do máy chủ áp; `place` vào "gợi ý chưa xếp giờ", không tự xếp giờ.
- **Tối đa 5 nơi, tối thiểu 2** (AC-CD-46.1). Màn chặn trước; máy chủ vẫn có thể trả `422`.
- **Tối đa 10 bình chọn mở mỗi chuyến** (CQ-D09, còn tạm): contract chưa có mã lỗi riêng; gặp lỗi `422` khác thì snackbar `messageVi`.
- **Bản giả** (`FakePollRepository`):

| Đầu vào | Kết quả giả |
|---|---|
| `fetchPolls` lần đầu của một `tripId` | Bản sao `polls.json` |
| `vote` bình chọn mở | `voteCount` lựa chọn cũ −1 (nếu có), mới +1, `myVoteOptionId` đổi; trả `Poll` |
| `vote` bình chọn đóng · `optionId` lạ · `pollId` lạ | `409 TRIP_POLL_CLOSED` · `404 TRIP_POLL_OPTION_NOT_FOUND` · `404 TRIP_POLL_NOT_FOUND` |
| `close` khi có nơi nhiều phiếu nhất | `status = closed`, `winnerOptionId`, `closedAt`; `result` khác `null` (chuyến mẫu có lịch) |
| `close` khi hoà, không `winnerOptionId` | `409 TRIP_POLL_TIE`, `details.tiedOptionIds` |
| `close` bình chọn đã đóng | `409 TRIP_POLL_CLOSED` |
| `createPoll` 6 nơi · nơi trùng · `meal` thiếu `date` | `422 TRIP_POLL_TOO_MANY_OPTIONS` · `422 TRIP_POLL_OPTION_DUPLICATED` · `422 TRIP_POLL_INVALID` |
| `createPoll` hợp lệ | `201`, `status = open`, mọi `voteCount = 0`, thêm vào đầu danh sách |
| `searchPlaces` | Lọc `poll_places.json` theo `kind`, hoặc theo `q` không phân biệt hoa thường, không dấu |
| `mockScenario` `empty` · `error` · `offline` | Danh sách rỗng · `ServerFailure` · `OfflineFailure` |

- **Không log** tên nơi kèm tài khoản, phiếu bầu (contract §2.13: PII nhẹ).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract §4) | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_POLL_TOO_MANY_OPTIONS` | 422 | Chọn nhiều nhất 5 nơi. | Choose at most 5 places. | Snackbar (màn cũng chặn trước, câu "Chọn nhiều nhất 5 nơi") |
| `TRIP_POLL_OPTION_DUPLICATED` | 422 | Nơi này đã có trong bình chọn. | This place is already in the poll. | Snackbar |
| `TRIP_POLL_INVALID` | 422 | Bình chọn chưa hợp lệ. | Invalid poll. | Snackbar `messageVi` |
| `TRIP_POLL_TIE` | 409 | Đang hoà, bạn chọn một nơi nhé. | It's a tie. Pick one place. | Mở tấm "Đang hoà phiếu" với `details.tiedOptionIds` |
| `TRIP_POLL_CLOSED` | 409 | Bình chọn đã đóng. | This poll is closed. | Snackbar, tải lại tab |
| `TRIP_POLL_NOT_FOUND`, `TRIP_POLL_OPTION_NOT_FOUND` | 404 | Không tìm thấy bình chọn. · Không tìm thấy lựa chọn này. | … | Snackbar, tải lại tab |
| `TRIP_NOT_EDITOR`, `TRIP_NOT_OWNER` | 403 | theo `itinerary.md` §4, `trip.md` §4 | | Snackbar `messageVi`, tải lại thành viên và tab |
| `PLACE_NOT_FOUND` | 404 | theo `place.md` | | Snackbar `messageVi`, giữ màn Bình chọn mới |
| `ITINERARY_VERSION_CONFLICT` | 409 | theo `itinerary.md` §4 | | Snackbar `messageVi`, tải lại tab |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar `tripNotFound`, đóng RD-13 |
| Mất mạng · 5xx | — | — | — | Tải: `StateView` + "Thử lại". Thao tác: snackbar, giữ trạng thái |

`messageEn` null thì dùng `messageVi`.

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho tab Bình chọn và cho danh sách nơi ở Bình chọn mới.
- Accessibility: hàng lựa chọn ≥48dp, có nhãn đọc màn hình "{tên}, {k} phiếu, Bạn chọn" (đọc cả nhãn và số phiếu, không chỉ dựa vào màu nền); cỡ chữ 130% không vỡ thẻ có tên nơi dài hai dòng.
- Rule 02: coverage ≥70% toàn hệ; `FakePollRepository`, mapper, controller có test riêng.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng mở RD-13 của chuyến đã có lịch trình THE SYSTEM SHALL có tab "Bình chọn"; WHEN chuyến chưa có lịch trình THE SYSTEM SHALL không hiện tab đó.
- AC-2: WHILE tải danh sách bình chọn THE SYSTEM SHALL hiện đang tải; IF lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện lỗi kèm "Thử lại"; WHEN chưa có bình chọn THE SYSTEM SHALL hiện "Chưa có bình chọn nào" và "Đưa vài nơi lên để cả nhóm cùng chọn."
- AC-3: WHEN thành viên chạm một lựa chọn của bình chọn đang mở THE SYSTEM SHALL ghi phiếu và hiện "Bạn chọn" ở hàng đó; WHEN chạm lựa chọn khác THE SYSTEM SHALL chuyển phiếu sang lựa chọn đó (AC-CD-46.2).
- AC-4: WHEN Chủ chuyến chạm "Đóng bình chọn" mà có nơi nhiều phiếu nhất THE SYSTEM SHALL đóng, hiện "Được chọn" ở hàng thắng và khoá các hàng; IF đang hoà THEN THE SYSTEM SHALL mở tấm "Đang hoà phiếu" và chỉ đóng khi Chủ chuyến chọn một nơi (AC-CD-46.3).
- AC-5: WHEN bình chọn bữa ăn được đóng và nơi thắng đã vào lịch THE SYSTEM SHALL báo "Bữa tối ngày {n}: {tên}" và chân thẻ ghi "Đã có trong ngày {n}" (AC-CD-46.4).
- AC-6: WHEN người dùng chọn nơi thứ sáu ở Bình chọn mới THE SYSTEM SHALL báo "Chọn nhiều nhất 5 nơi" và không thêm; WHILE dưới 2 nơi THE SYSTEM SHALL làm mờ nút "Chọn ít nhất 2 nơi"; WHEN gửi thành công THE SYSTEM SHALL về tab Bình chọn với thẻ mới ở đầu (AC-CD-46.1).
- AC-7: WHILE người dùng là Người xem THE SYSTEM SHALL không hiện nút "+" và "Đóng bình chọn" nhưng vẫn cho bầu.

## 10. Test Cases

Test mới theo TDD (`test(TASK-038)` đỏ trước `feat(TASK-038)`, trừ khi `00-authority` §B). Không sửa kỳ vọng test cũ (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `polls.json`, `poll_places.json` qua dto + mapper (`test/fixtures_contract_test.dart`); thêm `kind` lạ, `mealSlot` lạ, field lạ | Đúng số bình chọn, lựa chọn, `myVoteOptionId`, `needsOwnerTieBreak`; enum lạ thành `unknown`; field lạ bỏ qua | — |
| TC-02 | `FakePollRepository` theo bảng "Bản giả" §6 (từng dòng) | Đúng `Ok`/`Err(ApiFailure code)`; hoà trả `tiedOptionIds` đúng hai id; trạng thái giữ theo `tripId` | — |
| TC-03 | `devOverrides`, `remoteOverrides` resolve `pollRepositoryProvider` | Đều là `FakePollRepository` | — |
| TC-04 | Widget tab Bình chọn: đang tải · lỗi + "Thử lại" · mất mạng + "Thử lại" · rỗng | Đủ 4 trạng thái; rỗng đúng hai câu design; "Thử lại" gọi lại `fetchPolls` | SP-13 |
| TC-05 | Widget: chuyến `hasItinerary = false` | Không có tab "Bình chọn" | — |
| TC-06 | Widget: bình chọn fixture "Quán A" 2, "Quán B" 1, mình chọn Quán A; thành viên fixture có 2 người có tài khoản → chạm "Quán B" · chạm lại "Quán B" · thành viên đổi thành 4 người có tài khoản, phiếu như cũ | Dòng "Mọi người đã bầu"; "Bạn chọn" chuyển sang Quán B, Quán A 2 → 1, Quán B 1 → 2 · không có lệnh `vote` thứ hai · "3/4 người đã bầu" | SP-13 |
| TC-07 | Widget: chuyến 10/01 → 12/01/2027; Chủ chuyến "Đóng bình chọn" thẻ bữa tối ngày 2027-01-11 (Quán A 2, Quán B 1) | Thẻ xuống nhóm đã đóng, "Đã đóng", "Được chọn" ở Quán A, hàng tắt; snackbar "Bữa tối ngày 2: Quán A"; chân thẻ "Đã có trong ngày 2" | SP-13 |
| TC-08 | Widget: thẻ đang hoà → "Đóng bình chọn" → tấm "Đang hoà phiếu" → đóng tấm · lại → chạm một nơi | Bình chọn vẫn mở · đóng với nơi đã chạm là "Được chọn" | — |
| TC-09 | Widget: bình chọn `place` đã đóng | Chân thẻ có "gợi ý chưa xếp giờ" | — |
| TC-10 | Widget: `selfRole = viewer` · `selfRole = editor` | Không có "+", không có "Đóng bình chọn", vẫn bầu được · có "+", không có "Đóng bình chọn" | — |
| TC-11 | Widget Bình chọn mới: chọn 1 nơi · 2 nơi · thử nơi thứ 6 · đổi chip "Ăn uống" → "Tham quan" | "Chọn ít nhất 2 nơi" mờ · "Gửi bình chọn, 2 nơi" · snackbar "Chọn nhiều nhất 5 nơi", vẫn 5 · chip nơi đã chọn giữ nguyên | SP-13 |
| TC-12 | Widget Bình chọn mới: gõ "bun cha" | Sau 300 ms một lần `searchPlaces(q)`, có "Bún chả cá Ông Tư" (tìm không dấu) | — |
| TC-13 | Widget Bình chọn mới: "Ăn uống", 2 nơi → gửi (chuyến 10/01 → 12/01/2027, hôm nay ngoài chuyến) · tìm nơi ở `offline` | `createPoll(kind: meal, mealSlot: dinner, date: 2027-01-10)`; về tab, thẻ mới ở đầu, snackbar "Đã gửi cho cả nhóm" · danh sách nơi báo mất mạng + "Thử lại" | — |
| TC-14 | Widget: cỡ chữ 130%, màn 360dp, thẻ có tên nơi dài | Không tràn | — |
| TC-15 | UI máy thật: RD-13e, 13f, 13g, 13h | Khớp export, trừ các chỗ ở §11 | — |

**Map TEST_PLAN:** SP-13 đề xuất ở TASK-037 §11 Q9; thêm bước "Bình chọn → tạo, bầu, đóng". Không gọi AI.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** phiếu UI dữ liệu giả, `remoteOverrides` tạm trỏ bản giả; viết xong commit luôn. Phiếu không thêm package.

**Contract thiếu so với design (không tự chế; ghi ESCALATION khi nối backend):**
- **Q1 — câu hỏi và loại "Chỗ ở":** design có ô câu hỏi tự gõ và ba loại (Tham quan, Ăn uống, Chỗ ở, nơi thắng "Đã chọn làm nơi ở"). `Poll` không có field câu hỏi; `kind` chỉ `place`, `meal`. Phiếu này: tiêu đề theo loại (chữ gợi ý của design), không có ô câu hỏi, không có chip "Chỗ ở".
- **Q2 — bỏ phiếu và ảnh người bầu:** design cho bấm lại để bỏ phiếu và hiện ảnh người đã bầu. Contract chốt không bỏ phiếu (CQ-D09) và không có field người bầu. Theo contract.
- **Q3 — ngày và bữa của bình chọn bữa ăn:** contract bắt buộc `date`, `mealSlot` khi `meal`; design không có chỗ chọn ngày, bữa. Đề xuất tạm: bữa tối, ngày hôm nay nếu trong chuyến, không thì ngày đầu chuyến (theo ví dụ design "Tối nay ăn ở đâu?", "Bữa tối ngày {n}"). Cần Sang chốt: giữ cách này, hay design thêm bước chọn ngày và bữa. Chữ báo cho bữa trưa, bữa sáng ("Bữa trưa ngày {n}: {tên}") suy theo khuôn bữa tối, design chưa có.
- **Q4 — nút "Đưa vào lịch":** design cho bấm sau khi đóng; contract §2.16 áp nơi thắng ngay khi đóng, không có endpoint riêng. Phiếu này không có nút; chân thẻ hiện kết quả.
- **Q5 — lịch trình trên máy không đổi:** lịch trình trong app còn là dữ liệu cục bộ (`lib/core/models/models.dart`). Đóng bình chọn ở bản giả không thêm nơi thắng vào lịch cục bộ; khi các phiếu lịch trình đọc máy chủ (TASK-021 → 024) thì tải lại lịch sau khi đóng.
- **Q6 — chữ khi tìm không ra nơi:** `itinerary.md` §2.2 ghi "Không tìm thấy địa điểm phù hợp trong dữ liệu của <thành phố>"; RD-13 không có tên thành phố. Dùng phần đầu câu "Không tìm thấy địa điểm phù hợp". Nơi gõ tay "Dùng “{tên}”" không có: `placeIds` bắt buộc là nơi có trong dữ liệu.
- **Q7 — "{x}/{n} người đã bầu":** `n` đếm từ danh sách thành viên (TASK-037), không phải field của `Poll`. Người rời chuyến vẫn giữ phiếu (contract §2.11), nên `x` có thể lớn hơn `n`; khi đó hiện "Mọi người đã bầu".

**Rủi ro:** contract nháp, `Poll` có thể thêm câu hỏi hoặc người bầu; chỉ sửa dto, fixture, mapper, rồi thêm phần hiển thị.

## 12. Files to Create/Modify

- `lib/features/trip_collab/domain/poll.dart` — tạo mới (entity + `PollRepository`)
- `lib/features/trip_collab/data/dto/poll_dto.dart` — tạo mới
- `lib/features/trip_collab/data/dto/poll_dto.freezed.dart` — tạo mới
- `lib/features/trip_collab/data/dto/poll_dto.g.dart` — tạo mới
- `lib/features/trip_collab/data/poll_mapper.dart` — tạo mới
- `lib/features/trip_collab/data/fake_poll_repository.dart` — tạo mới
- `lib/features/trip_collab/data/poll_repository_provider.dart` — tạo mới
- `lib/features/trip_collab/state/polls_controller.dart` — tạo mới
- `lib/features/trip_collab/presentation/polls_tab.dart` — tạo mới (thẻ, tấm hoà phiếu)
- `lib/features/trip_collab/presentation/new_poll_screen.dart` — tạo mới
- `lib/features/trip_collab/presentation/collab_screen.dart` — sửa
- `assets/fixtures/collab/polls.json` — tạo mới
- `assets/fixtures/collab/poll_places.json` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa
- `test/features/trip_collab/fake_poll_repository_test.dart` — tạo mới (TC-02, TC-03)
- `test/features/trip_collab/polls_tab_test.dart` — tạo mới (TC-04 → TC-10, TC-14)
- `test/features/trip_collab/new_poll_screen_test.dart` — tạo mới (TC-11 → TC-13)

Tổng 21 file, trong trần 24. `pubspec.yaml` không sửa: TASK-037 đã khai `assets/fixtures/collab/`. Khoá ARB mới tiền tố `poll…`.
