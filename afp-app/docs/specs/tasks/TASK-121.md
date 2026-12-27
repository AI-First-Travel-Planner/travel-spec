# TASK-121: RD-28 Trợ lý La Cà, hỏi đáp (F-37)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-121-la-ca (1/3): **TASK-121 hỏi đáp** → TASK-122 thẻ đề xuất, Đồng ý, Giữ nguyên → TASK-124 Hoàn tác
**Dependencies**:
- TASK-114 (blocks, đã merge): `PlaceDetailScreen(placeId:, initialName:)` để chạm thẻ nơi đi.
- TASK-052 (blocks, đã merge): nút La Cà trên ảnh bìa RD-63 (`day_plan_view.dart` `_openAskLaCa`).
- TASK-120 (file, chưa code): cùng sửa `lib/features/itinerary/presentation/day_plan_view.dart`. Phiếu này chỉ đổi một hàm `_openAskLaCa`; bên merge sau tự gộp.
- `assistant-api.md` v0.2 §2.1, §2.2, §3.1–§3.3, §3.6, §4 (contract, signed; `registry.md`: impl). OpenAPI staging đọc 27/12/2026 có `POST /api/app/v1/assistant/messages`, `GET /api/app/v1/assistant/messages/{messageId}` (`AssistantMessageResponse`, `Suggestion`).

**Parallel**: no. Đã chạy `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-121` ngày 27/12 và đối chiếu với `origin/main` (`b2d1513`, 6 commit sau `8b1a683` đều là docs). Còn trùng với phiếu chưa merge:
- `lib/features/itinerary/presentation/day_plan_view.dart`: TASK-030, 034, 039, 086, 088, 107, 120, 122. Phiếu này chỉ đổi hàm `_openAskLaCa`.
- `lib/core/di/data_overrides.dart`: TASK-030, 034, 035, 037–040, 043, 086, 094, 109–113. Chỉ thêm một override mới.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã `lib/core/l10n/gen/`: TASK-031, 035–039, 043, 044, 086–088, 094, 107, 119, 122, 124. Chỉ thêm khoá tiền tố `assistant`.
- TASK-123 (RD-65 tối ưu, phiếu merge ở `900138a` sau lần chạy script, chưa code): `lib/core/di/data_overrides.dart`, `lib/features/itinerary/presentation/day_plan_view.dart`.
- Cùng chain: các file `lib/features/assistant/`, `test/features/assistant/`, `test/staging/assistant_staging_test.dart` với TASK-122, 124 (làm sau phiếu này).

Không có dep `blocks` chưa xong. Code song song với phiếu khác được trên worktree riêng; bên merge sau rebase, giữ cả hai phần.
**Trạng thái**: Sang duyệt 27/12/2026. Quy trình cỡ L (rule 11) vì vượt trần 12 file của cỡ M; `Complexity` M theo ngân sách `/task-write`: 1 màn, 2 route, 22 file. Không chạm contract, không thêm package. Sang chốt 27/12/2026: không hiện số lượt, tách ba phiếu, ẩn "Lên lịch" (journal `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` ở travel-connect). `/task-review` 27/12: vòng 1 NEEDS-FIX (A3 lệch journal về `resetsAt`, nguồn `TRIP_NOT_FOUND`, mất mạng lúc chờ, thiếu TC), vòng 2 NEEDS-FIX (A8, RD-28k, đồng hồ, import chéo `features/place`), vòng 3 **PASS**.

## 1. Mục đích & Phạm vi

Thay màn chờ RD-28 bằng màn trò chuyện thật với La Cà. Người dùng mở từ Trang chủ thì hỏi chung (gợi ý nơi đi, hỏi về du lịch). Mở từ lịch trình một chuyến thì cuộc gắn với chuyến đó. Người dùng gõ một câu, La Cà trả lời bằng chữ, có thể kèm thẻ nơi nên đi. Việc La Cà không làm được thì nói rõ, lịch giữ nguyên.

**Trong phạm vi:**
- Màn RD-28: thanh trên, vùng tin nhắn, ô nhập ở đáy.
- Cuộc mới: hai kiểu (hỏi chung, theo chuyến), mỗi kiểu có nhân vật, tiêu đề và gợi ý bấm được.
- Gửi câu, chờ trả lời (hỏi trạng thái 2 giây một lần).
- Câu trả lời chữ, thẻ nơi đi trượt ngang (chạm thì mở RD-06), các lý do "không làm được" của contract §3.3.
- Lỗi khi gửi, mất mạng, hết phiên cuộc trò chuyện, máy chủ từ chối vì hết lượt (`429`, chỉ khoá ô nhập, không hiện số lượt).
- Nối lối vào từ RD-01 ("Hỏi La Cà") và RD-63 (nút La Cà trên ảnh bìa).

**Ngoài phạm vi:**
- Thẻ đề xuất thay đổi, Đồng ý, Giữ nguyên, "Xem lịch trình": **TASK-122**. Hoàn tác: **TASK-124**. "Xem chi phí": phiếu sau. Ở phiếu này, câu trả lời có `proposal` chỉ hiện phần chữ.
- Số lượt còn lại, tấm "Trợ lý La Cà", phần đếm lượt của RD-28k: PRD FR-LT-39 Won't, Sang chốt 27/12. App không gọi `GET /assistant/quota`. Vẫn giữ La Cà ngủ thay ô nhập khi máy chủ trả `429` (FR-T121-5).
- Danh sách, mở lại, xoá cuộc trò chuyện (RD-28i); gửi ảnh (RD-28c); ghi nhớ và "Nhớ cho lần sau" (RD-28h); gợi ý hỏi tiếp dạng nút và nút "Tìm cách gần hơn", "Tìm cách rẻ hơn". Staging chưa có (handoff `docs/progress/cr-drafts/HANDOFF-backend-tro-ly.md`, BLOCKERS B-24). App không hiện nút, không có nút chết.
- Nút "Lên lịch" trên thẻ nơi đi: phiếu sau, khi tạo chuyến nhận được điểm đến điền sẵn (Sang chốt 27/12).
- Nói tiếp cuộc gần nhất của chuyến (AC-LT-37.1 nửa sau): contract v0.2 §3.2 chỉ giữ cuộc trong phiên, nên lần nào mở cũng là cuộc mới.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-37 (Should, SCR-EU-28: 28, 28b, 28d, 28g) · FL-21 |
| PRD | `docs/rd-spec/PRD.md` FR-LT-37: AC-LT-37.1 (nửa đầu), 37.2 (phần chữ, không ảnh), 37.6. AC-LT-37.3–37.5 ở TASK-122. AC-LT-37.7 ngoài phạm vi (§1). FR-LT-39 Won't |
| User flow | `docs/rd-spec/USERFLOW.md` UF-06 (RD-01 hoặc RD-63 → RD-28, 28b, 28g) |
| Business rule | R-06.2 (không làm được thì nói rõ, lịch giữ nguyên) · BR-01 |
| NFR | NFR-02 (không log câu hỏi, câu trả lời) · NFR-10 (4 trạng thái) · NFR-13 (`Idempotency-Key`) |
| ADR | ADR-E03 Decision 5 (`202` rồi hỏi 2 giây một lần) · ADR-E07 (repository đổi bằng override provider) |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md`; export `specs/afp-design/app/exports/screens/rd-28-tro-ly-ai.png`, `rd-28-tro-ly-ai@states.png`; khung RD-28, 28b, 28d, 28g, RD-28k (trừ phần đếm lượt). MASTER §4 (`ChatMessage`, `Composer`, `Mascot`, `StateView`, `Snackbar`), §6 |
| Contract | `specs/afp-ecosystem/api-contracts/assistant-api.md` v0.2 (signed, CASC-E-033, 034) §2.1, §2.2, §3.1–§3.3, §3.6, §4. `place-api.md` §3.1 (chỉ `id`, `name`, `type` của `place`) |
| Consumer | Người dùng cuối (EU) |
| Chain | CH-121-la-ca: TASK-121 (1/3) dựng màn, repository, controller trò chuyện. TASK-122 (2/3) thẻ đề xuất và áp dụng qua `SavedItineraryController`. TASK-124 (3/3) Hoàn tác (Sang chốt 27/12) |

## 3. Yêu cầu chức năng

- **FR-T121-1 — Gửi một câu.** `AssistantRepository.send({conversationId?, tripId?, text, idempotencyKey})` gọi `POST /api/app/v1/assistant/messages`.
  - Bỏ khoảng trắng hai đầu. Câu rỗng thì không gửi. Ô nhập giới hạn 1.000 ký tự.
  - Câu đầu của cuộc: không có `conversationId`. Cuộc theo chuyến thì gửi `tripId`. Từ câu thứ hai: gửi `conversationId` máy chủ trả, không gửi `tripId` (contract §2.1).
  - Sinh `Idempotency-Key` bằng `generateUuidV7()` một lần cho mỗi lần bấm gửi. Thử lại sau lỗi mạng hoặc 5xx thì giữ nguyên key. Gửi lại sau `409` hoặc `429` thì dùng key mới (contract §2.1 quy tắc 3).
  - Nhận `202`: lấy `conversationId`, `reply.id`. Bỏ qua `quota` (Sang chốt 27/12).
- **FR-T121-2 — Chờ trả lời.** `AssistantRepository.fetchReply(messageId)` gọi `GET /api/app/v1/assistant/messages/{messageId}`, dùng `JobPoller` của `core/jobs` (2 giây một lần).
  - Dừng khi `status` khác `pending`.
  - Hỏi quá 75 giây từ lúc gửi mà vẫn `pending` thì coi như `failed` (§11 A2).
  - Rời màn thì dừng hỏi và bỏ cả cuộc (contract §3.2).
- **FR-T121-3 — Hiện câu trả lời.** Theo `status`:
  - `completed`: bong bóng La Cà bên trái với `text`. Có `placeSuggestions` thì kèm dải thẻ trượt ngang, theo thứ tự máy chủ. Mỗi thẻ có khung ảnh theo loại nơi, `place.name`, `reason`. Chạm thẻ thì gọi `ref.read(communityNavigatorProvider).openPlace(context, placeId: place.id, name: place.name)` (`lib/core/shared/community/domain/community_navigator.dart:31`). Cổng này mở `PlaceDetailScreen`, nên feature `assistant` không import `features/place` (rule 03 luật 3). Không có nút "Lên lịch".
  - `unsupported`: bong bóng với `text` máy chủ gửi. Đây là câu nói rõ lịch giữ nguyên (contract §3.3). Kèm lại các gợi ý của cuộc mới (FR-T121-4), bấm được.
  - `failed`: bong bóng lỗi "La Cà chưa trả lời được câu này. Bạn thử lại nhé." kèm nút "Thử lại". Bấm thì gửi lại đúng câu đó với `Idempotency-Key` mới, vì câu cũ máy chủ đã nhận và hoàn lượt.
  - Có `proposal`: phiếu này chỉ hiện `text` (TASK-122 thêm thẻ).
  - Câu vừa gửi được cuộn lên đầu vùng tin để thấy trọn câu trả lời.
- **FR-T121-4 — Cuộc mới và lúc chờ.**
  - **Hỏi chung** (không có `tripId`): La Cà xách vali (`assets/mascot/la_ca_vali.png`), "Mình là La Cà, bạn cần gì nào?", hai gợi ý "Gợi ý nơi đi cuối tuần" và "Tháng này đi biển ở đâu?". Bỏ gợi ý ảnh vì chưa gửi ảnh được.
  - **Theo chuyến**: La Cà cầm bản đồ (`la_ca_bando.png`), "Chuyến {điểm đến}, bạn muốn đổi gì?", ba gợi ý "Ngày 2 bắt đầu muộn hơn", "Đổi quán ăn ngày 1", "Ngày 2 đi nhẹ hơn".
  - Bấm gợi ý thì gửi luôn câu đó như gõ tay.
  - Đang chờ: bong bóng ba chấm, La Cà suy nghĩ (`la_ca_think.png`), "La Cà đang nghĩ" (theo chuyến: "La Cà đang xem lịch trình"). Nút gửi và gợi ý mờ.
  - Ô nhập có gợi ý "Hỏi La Cà" (theo chuyến: "Nhờ La Cà sửa lịch"). Dưới ô có dòng nhỏ "Đừng gõ thông tin riêng tư" (contract §3.6).
- **FR-T121-5 — Lỗi khi gửi.** Không lưu câu nào trên máy.
  - Mất mạng hoặc lỗi mạng: giữ câu trong ô nhập, không thêm bong bóng của người dùng. Thanh báo theo MASTER §6 kèm "Thử lại" (cùng key).
  - 5xx: như trên, chữ "Đã có lỗi xảy ra. Vui lòng thử lại.".
  - `404 ASSISTANT_CONVERSATION_NOT_FOUND` (cuộc hết phiên sau 2 giờ): tự gửi lại một lần, không kèm `conversationId`, key mới. Vẫn giữ tin cũ trên màn. Nếu là cuộc theo chuyến thì gửi kèm `tripId`.
  - `404 TRIP_NOT_FOUND`: thanh báo `displayMessage`, giữ câu.
  - `409 ASSISTANT_REPLY_PENDING`: thanh báo `displayMessage`, giữ câu.
  - `422 COMMON_VALIDATION_FAILED`: thanh báo `displayMessage`, giữ câu.
  - `429 ASSISTANT_QUOTA_EXCEEDED`: ô nhập và gợi ý thay bằng La Cà ngủ (`la_ca_sleep.png`), `displayMessage` của lỗi và dòng phụ "Bạn vẫn tự sửa lịch trình được." của design. Khoá tới 0:00 giờ Việt Nam kế tiếp (mốc `resetsAt` của contract §3.5), hoặc tới khi rời màn nếu sớm hơn. Qua mốc thì ô nhập hiện lại. Vẫn đọc được tin cũ. Không gọi `/quota` (§11 A3).
- **FR-T121-6 — Lối vào.**
  - RD-01: nút "Hỏi La Cà" (`home_screen.dart` `_openAskLaCa`) mở `AssistantScreen()`, hỏi chung.
  - RD-63: nút La Cà trên ảnh bìa (`day_plan_view.dart` `_openAskLaCa`) mở `AssistantScreen(tripId:, destinationName: city)` khi lịch đã lưu trên máy chủ (`saved && serverBacked && tripId != null`). Lịch chưa có trên máy chủ thì mở hỏi chung (§11 A4).
  - Nút quay lại về màn trước.

## 4. Giao diện & Trạng thái

Design: `specs/afp-design/app/pages/rd-28-tro-ly-ai.md`, export `rd-28-tro-ly-ai.png` (khung RD-28, 28b, 28d), `rd-28-tro-ly-ai@states.png` (RD-28g). Token, component theo MASTER §4. Không có thanh điều hướng đáy.

**Thanh trên:** nút quay lại · khối giữa có mặt La Cà và chữ "La Cà". Khối này **không** bấm được và không có "▾", không có dòng lượt, vì tấm "Trợ lý La Cà" ngoài phạm vi · bên phải không có nút "Các cuộc trò chuyện".

**Vùng tin:** tin người dùng bên phải, tin La Cà bên trái. Thẻ nơi đi rộng cố định, trượt ngang.

**Ô nhập:** ô chữ giãn tới bốn dòng (MASTER `Composer`) và nút gửi. Không có nút ảnh. Nút gửi mờ khi ô trống, khi đang chờ, hoặc khi đã hết lượt.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Rỗng (cuộc mới) | Chưa gửi câu nào | Khối cuộc mới FR-T121-4, theo kiểu cuộc | Bấm gợi ý, gõ câu |
| Đang tải (chờ trả lời) | Đã nhận `202`, `pending` | Bong bóng ba chấm, chữ chờ theo kiểu cuộc | Đợi, hoặc quay lại |
| Lỗi | `failed`, hết 75 giây, 5xx khi gửi | Bong bóng lỗi kèm "Thử lại" (`failed`, hết giờ); thanh báo kèm "Thử lại" (5xx khi gửi) | Thử lại |
| Mất mạng | `OfflineFailure` khi gửi | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." kèm "Thử lại"; câu đang gõ giữ nguyên | Thử lại |
| Không làm được | `unsupported` | `text` máy chủ và gợi ý của cuộc mới | Bấm gợi ý |
| Hết lượt (RD-28k, trừ phần đếm lượt) | `429` | La Cà ngủ, `displayMessage` và "Bạn vẫn tự sửa lịch trình được." thay ô nhập, tới 0:00 giờ Việt Nam | Quay lại, tự sửa ở RD-63 |

Mất mạng khi đang hỏi trạng thái: không hiện thanh báo, vẫn là bong bóng ba chấm. `JobPoller` hỏi tiếp tới hết 75 giây; có mạng lại thì nhận trả lời bình thường. Quá 75 giây thì sang trạng thái lỗi như `failed` (TC-T121-9), dù lần hỏi cuối là mất mạng hay không.

## 5. Giao diện tích hợp & Dữ liệu

Đường dẫn theo `_conventions.md` §2. Envelope `{ success, data }`.

**`POST /api/app/v1/assistant/messages`** (§2.1). Header `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `conversationId` | UUID, null | Không | Vắng ⇒ cuộc mới |
| `tripId` | UUID, null | Không | Chỉ ở câu đầu. Gửi cùng `conversationId` ⇒ `422` |
| `text` | string | Có | 1–1.000 ký tự sau khi bỏ khoảng trắng hai đầu |

`202` `data`: `conversationId` (UUID) · `userMessageId` (UUID) · `reply.id` (UUID) · `reply.status` (`pending`) · `quota` (bỏ qua).

**`GET /api/app/v1/assistant/messages/{messageId}`** (§2.2). `200` `data` = `AssistantMessage` (§3.1). App đọc:

| Field | Kiểu | Nullable | Ghi chú |
|---|---|---|---|
| `id` | UUID | không | |
| `conversationId` | UUID | không | |
| `status` | `pending` · `completed` · `unsupported` · `failed` | không | Giá trị lạ ⇒ coi như `failed` |
| `unsupportedReason` | string | có | Chỉ để test; màn hiện `text` |
| `text` | string | có | `null` khi `pending`, `failed` |
| `placeSuggestions[]` | `PlaceSuggestion[]` | không (rỗng được) | Tối đa 5 |
| `placeSuggestions[].place.id` | UUIDv7 (string) | không | Thiếu ⇒ bỏ thẻ đó |
| `placeSuggestions[].place.name` | string | không | Thiếu ⇒ bỏ thẻ đó |
| `placeSuggestions[].place.type` | `attraction` · `dining` · `lodging` | không | Lạ ⇒ khung ảnh chung |
| `placeSuggestions[].destinationName` | string | không (đọc phòng thủ) | Chưa hiện ở phiếu này |
| `placeSuggestions[].reason` | string | không | ≤200 ký tự |
| `proposal` | `ChangeProposal` | có | Phiếu này không đọc (TASK-122) |

`role`, `createdAt`, `completedAt` không dùng. Field lạ bỏ qua.

## 5b. Data model & Migration

n/a. Phiếu không lưu gì trên máy. Cuộc trò chuyện và `conversationId` chỉ ở bộ nhớ của controller (`autoDispose`), theo contract §3.2.

## 6. Quy tắc nghiệp vụ & Biên

1. **Một câu chờ mỗi lúc.** Đang chờ thì không gửi được câu mới (nút mờ, gợi ý mờ). Nếu vẫn nhận `409 ASSISTANT_REPLY_PENDING` thì báo, không tự gửi lại.
2. **Thử lại giữ key, gửi lại đổi key.** Lỗi mạng và 5xx giữ key (NFR-13). `failed`, hết giờ, `404` hết phiên, `409`, `429` dùng key mới.
3. **Hết phiên giữa cuộc.** Gặp `404 ASSISTANT_CONVERSATION_NOT_FOUND` thì tự gửi lại đúng một lần. Lần đó vẫn `404` thì báo lỗi chung, không lặp.
4. **Cuộc theo chuyến bị xoá chuyến** (`404 TRIP_NOT_FOUND`): báo, không mở cuộc hỏi chung thay.
5. **Không log** câu hỏi, câu trả lời, `tripId`, `conversationId` (NFR-02, contract §3.6). Debug log chỉ ghi đường dẫn mẫu và mã lỗi, như các repository khác.
6. **Rời màn** khi đang chờ: dừng `JobPoller`, bỏ cuộc. Trả lời đến muộn bị bỏ.
7. **Thẻ nơi đi** thiếu `place.id` hoặc `place.name` thì bỏ thẻ đó, các thẻ khác vẫn hiện. Không còn thẻ nào thì chỉ hiện chữ.
8. **`text` rỗng** ở `completed` hoặc `unsupported`: không hiện bong bóng trống. Hiện câu lỗi của `failed` (rule 04).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract) | UX |
|---|---|---|---|
| `ASSISTANT_CONVERSATION_NOT_FOUND` | 404 | Cuộc trò chuyện này không còn. | Tự gửi lại không kèm `conversationId` một lần (§6.3) |
| `ASSISTANT_MESSAGE_NOT_FOUND` | 404 | Không tìm thấy tin nhắn này. | Khi đang hỏi trạng thái: dừng hỏi, hiện bong bóng lỗi kèm "Thử lại" |
| `ASSISTANT_REPLY_PENDING` | 409 | La Cà đang trả lời câu trước. Bạn đợi một chút nhé. | Thanh báo, giữ câu |
| `ASSISTANT_QUOTA_EXCEEDED` | 429 | Hết lượt hôm nay. Ngày mai bạn hỏi tiếp nhé. | Khoá ô nhập (FR-T121-5) |
| `TRIP_NOT_FOUND` | 404 | theo `trip-api.md` | Thanh báo `displayMessage`, giữ câu |
| `COMMON_VALIDATION_FAILED` | 422 | theo `fieldErrors` | Thanh báo `displayMessage`, giữ câu |
| (mạng) | — | — | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." + Thử lại |
| (5xx) | 5xx | — | "Đã có lỗi xảy ra. Vui lòng thử lại." + Thử lại |
| (401) | 401 | — | Theo interceptor chung (refresh token một lần, rule 04) |

`messageEn` không dùng (một locale `vi`). `messageVi` null thì dùng câu chung của MASTER §6.

## 8. NFR liên quan

- NFR-02 (không log token, email, vị trí) và contract §3.6 ("Nhật ký hệ thống không ghi câu hỏi, câu trả lời"): app không log nội dung trò chuyện, id chuyến, id cuộc.
- NFR-10: đủ 4 trạng thái ở §4, có test.
- NFR-13: `Idempotency-Key` theo §6.2.
- Accessibility (rule 04): vùng chạm ≥48dp cho nút gửi, gợi ý, thẻ nơi đi. Cỡ chữ 130% không vỡ bong bóng và thẻ. Bong bóng ba chấm có nhãn đọc màn hình "La Cà đang nghĩ".
- Chờ trả lời không khoá cả app: quay lại được bất cứ lúc nào (rule 04, màn chờ AI).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng chạm "Hỏi La Cà" ở Trang chủ, THE SYSTEM SHALL mở RD-28 với khối cuộc mới hỏi chung và hai gợi ý (AC-LT-37.1).
- **AC-02** WHEN người dùng chạm nút La Cà trên ảnh bìa của lịch đã lưu trên máy chủ, THE SYSTEM SHALL mở RD-28 với tiêu đề "Chuyến {điểm đến}, bạn muốn đổi gì?" và gửi `tripId` ở câu đầu. Thay AC-02 của TASK-052, trước đó mở màn chờ (§11 Q1).
- **AC-03** WHEN người dùng gửi một câu, THE SYSTEM SHALL hiện câu đó bên phải, hiện "La Cà đang nghĩ" và hỏi trạng thái 2 giây một lần tới khi có trả lời.
- **AC-04** WHEN câu trả lời `completed` có `placeSuggestions`, THE SYSTEM SHALL hiện chữ và dải thẻ nơi đi có tên và lý do; WHEN người dùng chạm thẻ, THE SYSTEM SHALL mở RD-06 của nơi đó (AC-LT-37.2).
- **AC-05** WHEN câu trả lời `unsupported`, THE SYSTEM SHALL hiện đúng `text` máy chủ gửi kèm các gợi ý, và không đổi gì ở lịch trình (AC-LT-37.6, R-06.2).
- **AC-06** WHEN gửi thất bại vì mất mạng hoặc 5xx, THE SYSTEM SHALL giữ câu trong ô nhập và cho Thử lại với cùng `Idempotency-Key`.
- **AC-07** WHEN máy chủ trả `429 ASSISTANT_QUOTA_EXCEEDED`, THE SYSTEM SHALL thay ô nhập bằng La Cà ngủ và câu của lỗi, không gọi `/assistant/quota` và không hiện số lượt.
- **AC-08** WHILE đang chờ trả lời, THE SYSTEM SHALL làm mờ nút gửi và gợi ý, và vẫn cho quay lại.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T121-1 | data | `send(text: "  Gợi ý nơi đi cuối tuần ")`, cuộc mới hỏi chung, máy chủ trả `202` mẫu §2.1 | Đúng 1 request `POST /api/app/v1/assistant/messages`, body `{"text":"Gợi ý nơi đi cuối tuần"}` (không có `conversationId`, `tripId`), header `Idempotency-Key` khác rỗng; kết quả có `conversationId`, `replyId` | AC-03 |
| TC-T121-2 | data | `send(tripId: "t1", text: "Ngày 2 bắt đầu muộn hơn")` câu đầu; rồi `send(conversationId: "c1", text: "Thêm nữa")` | Body lần 1 có `tripId: "t1"`, không có `conversationId`; body lần 2 có `conversationId: "c1"`, không có `tripId` | AC-02 |
| TC-T121-3 | data | `fetchReply("m1")`, máy chủ trả `completed`, 2 `placeSuggestions`, 1 trong đó thiếu `place.name` | `GET /api/app/v1/assistant/messages/m1`; còn 1 gợi ý; `text` đúng | AC-04 |
| TC-T121-4 | data | `fetchReply`, `status: "thinking"` (giá trị lạ) | Trạng thái `failed` | — |
| TC-T121-5 | data | Máy chủ trả `429 ASSISTANT_QUOTA_EXCEEDED` | `Err(ApiFailure(code: "ASSISTANT_QUOTA_EXCEEDED"))`, `displayMessage == "Hết lượt hôm nay. Ngày mai bạn hỏi tiếp nhé."` | AC-07 |
| TC-T121-6 | state | Gửi câu; repository giả trả `pending` hai lần rồi `completed` (hẹn giờ giả) | Sau 2 giây và 4 giây hỏi lại; tới lần thứ ba thì ngừng hỏi; trạng thái có tin La Cà | AC-03 |
| TC-T121-7 | state | Gửi câu; lần gửi trả `OfflineFailure`; bấm Thử lại | Lần 2 dùng **cùng** `Idempotency-Key`; câu không thành bong bóng cho tới khi `202` | AC-06 |
| TC-T121-8 | state | Đang có `conversationId: "c1"`; gửi câu, máy chủ trả `404 ASSISTANT_CONVERSATION_NOT_FOUND`, lần tự gửi lại trả `202` | Đúng 2 request; lần 2 không có `conversationId`, key khác lần 1; cuộc theo chuyến thì lần 2 có `tripId` | — |
| TC-T121-9 | state | Trả lời `pending` mãi; hẹn giờ giả chạy qua 75 giây | Ngừng hỏi; tin cuối là lỗi có "Thử lại"; bấm Thử lại thì `send` với key mới | — |
| TC-T121-10 | state | Đang chờ thì dispose controller (rời màn) | `JobPoller` dừng; trả lời đến sau không đổi state, không lỗi | — |
| TC-T121-11 | widget | Mở `AssistantScreen()` (hỏi chung) | Thấy "Mình là La Cà, bạn cần gì nào?", "Gợi ý nơi đi cuối tuần", "Tháng này đi biển ở đâu?"; không thấy "Ảnh này chụp ở đâu?", "Các cuộc trò chuyện", "lượt"; nút gửi mờ | AC-01 |
| TC-T121-12 | widget | Mở `AssistantScreen(tripId: "t1", destinationName: "Đà Lạt")` | Thấy "Chuyến Đà Lạt, bạn muốn đổi gì?" và ba gợi ý theo chuyến; gợi ý trong ô "Nhờ La Cà sửa lịch" | AC-02 |
| TC-T121-13 | widget | Bấm "Gợi ý nơi đi cuối tuần"; repository giả để `pending` | Thấy bong bóng phải "Gợi ý nơi đi cuối tuần" và "La Cà đang nghĩ"; nút gửi, gợi ý mờ; nút quay lại vẫn bấm được | AC-03, AC-08 |
| TC-T121-14 | widget | Trả lời `completed` có thẻ "Hồ Xuân Hương", lý do "Đi dạo buổi sáng"; chạm thẻ | Thấy tên và lý do; không có nút "Lên lịch"; `communityNavigator.openPlace` được gọi với `placeId` của thẻ (navigator giả) | AC-04 |
| TC-T121-15 | widget | Cuộc theo chuyến, trả lời `unsupported` `not_supported` với `text` của contract §3.3 | Thấy đúng "Mình chưa làm được việc này nên lịch trình vẫn giữ nguyên. Bạn thử nhờ mình như bên dưới nhé." và ba gợi ý theo chuyến | AC-05 |
| TC-T121-16 | widget | Gửi trả `OfflineFailure` | Thấy "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." và "Thử lại"; ô nhập còn nguyên câu | AC-06 |
| TC-T121-17 | widget | Gửi trả `429` | Không còn ô nhập; thấy "Hết lượt hôm nay. Ngày mai bạn hỏi tiếp nhé."; tin cũ vẫn hiện; không có request tới `/assistant/quota` | AC-07 |
| TC-T121-18 | widget, `test/features/trip_create/home_artboard_test.dart` | Bấm "Hỏi La Cà" | Mở `AssistantScreen` (không còn `PlaceholderScreen` mã RD-28) | AC-01 |
| TC-T121-19 | widget, `test/features/itinerary/presentation/day_plan_artboard_test.dart` | Lịch đã lưu trên máy chủ, chạm "Nhờ La Cà sửa lịch trình" | Mở `AssistantScreen` với `tripId` của lịch. Thay kỳ vọng TC-05 của TASK-052 (§11 Q1) | AC-02 |
| TC-T121-20 | staging (eval), `test/staging/assistant_staging_test.dart` | Tài khoản test, cuộc hỏi chung: gửi "Gợi ý nơi đi cuối tuần", hỏi tới khi xong; gửi "đặt vé máy bay đi Đà Nẵng" | Câu 1: `202`, rồi `completed` có `text` không rỗng, mỗi `placeSuggestions[].place.id` khác rỗng. Câu 2: `status == "unsupported"` và `text` không rỗng (`unsupportedReason == "not_supported"` chỉ chắc chắn khi staging chạy `INTEGRATION_AI=mock`). Không truyền URL staging thì tự bỏ qua | AC-03, AC-05 |
| TC-T121-21 | state | `send(text: "   ")` | Không có request; state không đổi | — |
| TC-T121-22 | state | Đang chờ; lần hỏi trạng thái trả `OfflineFailure`, lần sau trả `completed` | Không có thanh báo; vẫn ba chấm; nhận trả lời bình thường | — |
| TC-T121-23 | state | Đang có `conversationId`; gửi trả `404 ASSISTANT_CONVERSATION_NOT_FOUND`, lần tự gửi lại cũng trả `404` | Đúng 2 request, không có lần thứ ba; thanh báo "Đã có lỗi xảy ra. Vui lòng thử lại."; câu giữ trong ô | — |
| TC-T121-24 | state | Đang chờ; hỏi trạng thái trả `404 ASSISTANT_MESSAGE_NOT_FOUND` | Ngừng hỏi; tin cuối là lỗi có "Thử lại" | — |
| TC-T121-25 | state | Gửi lần lượt trả `409 ASSISTANT_REPLY_PENDING`, `422 COMMON_VALIDATION_FAILED`, `404 TRIP_NOT_FOUND` | Mỗi lần: thanh báo đúng `displayMessage`; câu giữ trong ô; không có bong bóng người dùng; không tự gửi lại | — |
| TC-T121-26 | state | Trả lời `completed` với `text: ""` và không có thẻ | Không có bong bóng trống; hiện "La Cà chưa trả lời được câu này. Bạn thử lại nhé." kèm "Thử lại" | — |
| TC-T121-27 | state | Gửi trả `429` lúc 23:59:30 giờ Việt Nam (đồng hồ giả); cho đồng hồ chạy qua 00:00 | Trước 00:00 khoá gửi; sau 00:00 gửi được lại | AC-07 |
| TC-T121-28 | widget, `day_plan_artboard_test.dart` | Lịch chưa lưu trên máy chủ (`serverBacked = false`), chạm nút La Cà | Mở `AssistantScreen` hỏi chung (không có `tripId`), thấy "Mình là La Cà, bạn cần gì nào?" | AC-02 |

Map TEST_PLAN: **SP-25** (đã thêm vào `TEST_PLAN.md` cùng commit spec).

## 11. Giả định & Câu hỏi mở

- **Q1 (Sang duyệt 27/12/2026):** AC-02 và TC-T121-18, 19 thay kỳ vọng "mở màn chờ RD-28" của TASK-052 AC-02, TC-05 và test ở `home_artboard_test.dart` (AC2). Đây là đổi spec có chủ đích (màn đã dựng), không phải sửa test cho xanh. Hard rule #3 chỉ cho sửa khi Sang duyệt phiếu này.
- **A2:** Contract §2.2 nói máy chủ chuyển `failed` sau 60 giây. App dừng ở 75 giây (thêm 15 giây cho mạng chậm) để không hỏi mãi khi máy chủ không chuyển trạng thái.
- **A3:** Sang chốt 27/12 "khoá ô nhập … cho tới `resetsAt`". `ApiFailure` của `core` chưa giữ `details.resetsAt`; thêm field đó phải sửa 6 file `core/network` (envelope, hai file sinh mã, client, failure, test), làm phiếu vượt trần 24. Contract §3.5 định nghĩa `resetsAt` luôn là 0:00 giờ Việt Nam kế tiếp, nên app tự tính đúng mốc đó (đồng hồ `assistantClockProvider` khai trong `assistant_chat_controller.dart` để test override được, không import `placeUtcNowProvider` của `features/place`). Khoá chỉ ở bộ nhớ của màn: rời màn rồi mở lại mà vẫn hết lượt thì máy chủ trả `429` lần nữa, không trừ gì (contract §2.1 quy tắc 3).
- **A4:** Lịch chưa lưu trên máy chủ (lịch mẫu, chưa có `tripId`) thì nút La Cà mở cuộc hỏi chung, không có nút chết. Contract không cho cuộc theo chuyến khi chưa có `tripId`.
- **A5:** Câu "La Cà chưa trả lời được câu này. Bạn thử lại nhé." cho `failed` là câu của app: contract để `text` null khi `failed`, design ghi "Theo MASTER §6". Sang đổi chữ được ở L4 (rule 08).
- **A6:** Dòng "Đừng gõ thông tin riêng tư" lấy từ contract §3.6, design chưa vẽ. Đặt dưới ô nhập, chữ phụ theo token MASTER.
- **A7:** Thẻ nơi đi dùng khung theo loại (`lib/core/widgets/place_image.dart`). `place.coverPhoto` (`place-api.md` v0.4) để phiếu sau, cùng lúc với phần ảnh ở các màn khác (B-06).
- **A8:** Staging có thể chạy AI thật hoặc `INTEGRATION_AI=mock` (contract §5). TC-T121-20 chỉ kiểm hình dạng: câu "đặt vé" là `status == unsupported` và `text` không rỗng. `unsupportedReason == "not_supported"` chỉ chắc khi chạy mock, nên không phải điều kiện đạt.
- Carry: B-24 (handoff trợ lý), B-06 (ảnh địa điểm), B-17 không liên quan.

## 12. Files to Create/Modify

- `lib/features/assistant/domain/assistant.dart` — tạo mới
- `lib/features/assistant/data/assistant_api.dart` — tạo mới
- `lib/features/assistant/data/dto/assistant_dto.dart` — tạo mới
- `lib/features/assistant/data/dto/assistant_dto.freezed.dart` — tạo mới
- `lib/features/assistant/data/dto/assistant_dto.g.dart` — tạo mới
- `lib/features/assistant/data/remote_assistant_repository.dart` — tạo mới
- `lib/features/assistant/state/assistant_chat_controller.dart` — tạo mới
- `lib/features/assistant/presentation/assistant_screen.dart` — tạo mới
- `lib/features/assistant/presentation/assistant_message_view.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `lib/features/trip_create/presentation/home_screen.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `test/features/assistant/data/remote_assistant_repository_test.dart` — tạo mới
- `test/features/assistant/state/assistant_chat_controller_test.dart` — tạo mới
- `test/features/assistant/assistant_screen_test.dart` — tạo mới
- `test/staging/assistant_staging_test.dart` — tạo mới
- `test/features/trip_create/home_artboard_test.dart` — sửa
- `test/features/itinerary/presentation/day_plan_artboard_test.dart` — sửa
- `docs/progress/journal/2026-12-27-task-121-122-tro-ly-la-ca.md` — sửa
