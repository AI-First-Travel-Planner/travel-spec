# TASK-208: RD-28 mở lại tin cũ của cuộc La Cà theo chuyến

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn sẵn có, 1 endpoint mới, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-208-la-ca-theo-chuyen (1/2) — **TASK-208 mở lại tin cũ ở RD-28** · TASK-209 các dòng La Cà theo chuyến ở RD-03
**Dependencies**: TASK-121, TASK-122, TASK-124 (blocks, đã vào `main`) — màn RD-28, thẻ đề xuất, Hoàn tác · `assistant-api.md` v0.6 §2.1, §2.5, §3.1, §3.4, §3.9 (contract, Backend đã chạy trên staging)
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: đụng TASK-209 (`lib/features/assistant/presentation/assistant_screen.dart`, `test/staging/assistant_staging_test.dart`, chuỗi l10n). Chuỗi l10n (`lib/core/l10n/arb/app_vi.arb` và hai file sinh mã) trùng với các phiếu chưa xong: TASK-035 đến 039, 094, 107, 162, 164, 165, 184 (đang mở PR), 185, 186, 188, 191 đến 194. TASK-210 (CR-024 phần 1, đang viết ở nhánh khác, so tay với §12 của phiếu đó): `lib/features/assistant/domain/assistant.dart`, `lib/features/assistant/data/dto/assistant_dto.dart` và hai file sinh mã, `lib/features/assistant/state/assistant_chat_controller.dart`, `lib/features/assistant/presentation/assistant_screen.dart`, `lib/features/assistant/presentation/assistant_message_view.dart`, ba file test của `test/features/assistant/`, `test/staging/assistant_staging_test.dart`, chuỗi l10n; phiếu nào vào `main` sau thì gộp phiếu trước. TASK-162, TASK-175 (`test/core/debug_log/logger/debug_log_redactor_test.dart`). Ngoài các phiếu này không trùng phiếu nào khác
**Trạng thái**: Sang chốt cách tách và cách hiện đề xuất cũ ngày 31/12/2026 (§11 A1, A2). `/task-review` PASS, Sang duyệt 31/12/2026. Phần thêm sau đó (Sang chốt "thêm bốn điểm đó rồi soát lại") soát lại PASS cùng ngày.

## 1. Mục đích & Phạm vi

Máy chủ giờ giữ một cuộc La Cà cho mỗi chuyến đã có lịch, tới khi xoá chuyến (CR-024). App chưa đọc phần này: mở La Cà từ lịch trình luôn thấy màn trống, trong khi câu mới gửi lại nối vào cuộc cũ ở máy chủ. Người dùng không thấy La Cà đang nhớ những gì, và mất câu trả lời nếu rời màn trước khi La Cà nói xong.

Phiếu này làm cho RD-28 theo chuyến hiện lại tin cũ, tải thêm khi cuộn lên, và chờ tiếp câu đang trả lời dở.

**Ngoài phạm vi:**
- Các dòng La Cà theo chuyến ở màn Trò chuyện: TASK-209.
- Cuộc hỏi chung: máy chủ vẫn xoá sau 2 giờ, không có đường đọc lại (contract §3.2). Màn hỏi chung giữ nguyên.
- Xoá cuộc, tấm "Các cuộc trò chuyện" (RD-28i): contract chưa có đường xoá riêng một cuộc. B-24 giữ mở.
- Gửi ảnh, ghi nhớ sở thích, số lượt còn lại: như TASK-121 §1.
- `tripDraft` và việc mở màn tạo chuyến điền sẵn (CR-024 phần 1): TASK-210.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-LT-37 (AC-LT-37.1 nói tiếp cuộc về chuyến đó, 37.3, 37.4, 37.5, 37.7 phần giữ cuộc) |
| Feature List | F-37 |
| Userflow | UF-06 |
| CR | CR-024 §4.2 (phần 2) |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md` khung RD-28d, 28e, 28f, 28g; export `rd-28-tro-ly-ai.png`, `rd-28-tro-ly-ai@states.png`. Phần tin cũ sửa cùng PR với phiếu này |
| Contract | `afp-ecosystem/api-contracts/assistant-api.md` v0.6 §2.1, §2.2, §2.5, §3.1, §3.4, §3.7, §4 (CASC-E-058). Không đổi |
| ADR | ADR-E03 (hỏi trạng thái mỗi 2 giây) · ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-209 dùng lại màn này, mở từ RD-03 |

## 3. Yêu cầu chức năng

- **FR-T208-1 — Hiện lại tin cũ.** Mở La Cà từ lịch trình của một chuyến thì thấy các tin gần nhất của chuyến đó, tin mới nhất ở dưới, màn đứng ở tin mới nhất. Câu của mình, câu trả lời, thẻ nơi đi, câu "không làm được" hiện như lúc vừa nhận.
- **FR-T208-2 — Tải thêm khi cuộn lên.** Còn tin cũ hơn thì cuộn gần đầu là tải tiếp (tin chưa đầy màn thì tự tải), tin đang đọc không nhảy chỗ. Hết tin cũ thì lời chào của La Cà nằm trên cùng.
- **FR-T208-3 — Chờ tiếp câu đang dở.** Mở lại khi La Cà chưa trả lời xong thì vẫn thấy ba chấm và nhận được câu trả lời.
- **FR-T208-4 — Nhắn tiếp.** Câu mới nối vào đúng cuộc đó. Chuyến chưa nhắn câu nào thì vẫn là màn bắt đầu với ba gợi ý, thêm lời chào của máy chủ.
- **FR-T208-5 — Đề xuất sửa lịch cũ.** Đề xuất còn hạn và lịch chưa đổi từ lúc đề xuất thì vẫn có "Đồng ý", "Giữ nguyên". Hết hạn hoặc lịch đã đổi thì thẻ có tiêu đề "Đề xuất trước đó", giữ nội dung, không có nút.

## 4. Giao diện & Trạng thái

RD-28 theo chuyến. Cuộc hỏi chung không đổi.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải lần đầu | Khung xương vài bong bóng ở vùng tin. Gõ được vào ô nhập; nút gửi mờ |
| Có tin | Danh sách tin, mở ra ở tin mới nhất. Nút gửi và gợi ý hỏi tiếp như TASK-121 |
| Chưa nhắn câu nào (rỗng) | Khung RD-28d như cũ; lời chào của máy chủ nằm ngay dưới tiêu đề |
| Lỗi, mất mạng lần đầu | `StateView.failure` ở vùng tin, có "Thử lại"; chữ đang gõ còn nguyên; nút gửi mờ |
| Đang tải tin cũ hơn | Vòng quay nhỏ ở đầu danh sách |
| Tải tin cũ hơn hỏng | "Chưa tải được tin cũ." và "Thử lại" ở đầu danh sách; tin đang có giữ nguyên |
| Hết tin cũ | Bong bóng lời chào của La Cà ở trên cùng |
| La Cà đang trả lời dở | Ba chấm "La Cà đang xem lịch trình" ở cuối; nút gửi mờ |
| Đề xuất cũ còn dùng được | Thẻ "Đề xuất thay đổi" với hai nút, như TASK-122 |
| Đề xuất cũ, chưa đọc xong lịch | Thẻ "Đề xuất thay đổi", chưa có nút |
| Đề xuất cũ không dùng được nữa | Thẻ viền thường, tiêu đề "Đề xuất trước đó", các dòng thay đổi và dòng tiền; không có nút, không có dòng cảnh báo nào (giờ, giờ mở cửa, quá giờ) |

Chuỗi mới: "Đề xuất trước đó". "Chưa tải được tin cũ." dùng lại khoá `chatOlderFailed` đang có.
Vùng chạm ít nhất 48; cỡ chữ 130% ở khung 360×640 không tràn; trình đọc màn hình đọc tin theo thứ tự trên màn, tiêu đề thẻ là heading như TASK-122.

## 5. Giao diện tích hợp & Dữ liệu

Cần Bearer. Response bọc `{ success, data, pagination, error }`.

**`GET /api/app/v1/assistant/trips/{tripId}/messages`** (§2.5), mới với app:

| Request | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `tripId` (path) | UUID | Có | |
| `limit` (query) | int 1–50 | Không | App gửi 30 |
| `before` (query) | UUID | Không | Id tin cũ nhất app đang có; vắng là các tin mới nhất |

Response `200`, `data`:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `conversationId` | UUID | ✔ | Gửi câu tiếp; `null` khi chưa nhắn câu nào |
| `greeting` | string | — | Lời chào ở đầu |
| `messages` | `AssistantMessage[]` | — | Cũ trước |
| `hasMore` | bool | — | Còn tin cũ hơn |

`AssistantMessage` (§3.1), phần dùng: `id` (UUID) · `conversationId` (UUID) · `role` (`user` · `assistant`, app chưa đọc trước phiếu này) · `status` (`pending` · `completed` · `unsupported` · `failed`) · `text` (string, null) · `placeSuggestions` (mảng) · `proposal` (`ChangeProposal`, null). Không đọc `tripDraft`, `unsupportedReason`, `createdAt`, `completedAt`.
`ChangeProposal` (§3.4): đọc như TASK-122; phiếu này dùng thêm `baseVersion` (int) và `isExpired` (bool) để quyết định còn nút hay không.

**Đã có, không đổi cách gọi:** `POST /api/app/v1/assistant/messages` (§2.1), `GET /api/app/v1/assistant/messages/{messageId}` (§2.2), `PUT …/itinerary/activities` qua `ProposalApplier`.

Đã đối chiếu `/v3/api-docs` của staging và mã `travel-backend` `745cbea` ngày 31/12/2026: có route, `TripHistoryResponse` khớp contract. Chưa gọi thử bằng tài khoản thật.

**Cổng trong mã:** `AssistantRepository` thêm một hàm đọc lịch sử theo `tripId`, `before`. `ProposalApplier` thêm `currentVersion` (int, null khi chưa có lịch), bản thật lấy từ lịch đang mở (`SavedItineraryController.current`).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Tin chỉ sống khi màn đang mở, mở lại thì đọc từ máy chủ.

## 6. Quy tắc nghiệp vụ & Biên

1. **Chỉ cuộc theo chuyến** (`tripId` khác `null`) mới đọc lịch sử, một lần khi mở màn. Hỏi chung không gọi.
2. **Chưa có trang đầu thì chưa gửi được** (nút gửi, gợi ý mờ), để câu mới không nằm lẫn trước tin cũ (§11 A3).
3. **`404 ITINERARY_NOT_FOUND`:** chuyến chưa có lịch trên máy chủ. Coi như cuộc mới: khung RD-28d không có lời chào, gửi câu bằng `tripId` như trước.
4. **Đổi tin máy chủ thành tin trên màn:**
   - `role` `user` là câu của mình. `role` lạ thì bỏ tin đó.
   - `completed` có chữ, thẻ nơi hoặc đề xuất đọc được thì hiện như lúc nhận; không còn gì để hiện (vd thẻ nơi đã mất) thì coi như `failed`, không có bong bóng trống.
   - `unsupported` hiện câu của máy chủ; ba gợi ý chỉ ở tin cuối.
   - `failed` và `status` lạ hiện "La Cà chưa trả lời được câu này…". Chỉ tin cuối có "Thử lại", gửi lại câu của mình ngay trước nó.
5. **Câu đang dở:** tin cuối là `pending` thì hiện ba chấm và hỏi §2.2 theo `id` của tin đó, mỗi 2 giây, tối đa 75 giây tính từ lúc đọc được; hết giờ thì như TASK-121. `pending` không ở cuối thì coi như `failed`.
6. **Gửi tiếp:** dùng `conversationId` của lịch sử; `null` thì gửi `tripId`. `404 ASSISTANT_CONVERSATION_NOT_FOUND` thì gửi lại một lần bằng `tripId`, `Idempotency-Key` mới, như TASK-121 §6.3.
7. **Gửi mà máy chủ báo `409 ASSISTANT_REPLY_PENDING`:** ngoài snackbar, đọc lại trang mới nhất một lần để thấy câu đang dở (máy khác vừa hỏi, hoặc lần gửi trước đã vào mà app chưa nhận `202`), rồi theo quy tắc 5. Đọc lại hỏng thì giữ màn như cũ. Hỏi chung không đọc lại.
8. **Tải tin cũ hơn:** chỉ khi `hasMore`, mỗi lúc một lời gọi. Tin chưa lấp đầy vùng tin thì không cuộn được, nên tự tải tiếp tới khi đầy, hết hoặc hỏng. `before` là `id` của tin cũ nhất máy chủ đã trả, kể cả tin bị bỏ ở quy tắc 4. Bỏ tin trùng `id`. Trang rỗng thì coi như hết. Hỏng thì chờ bấm "Thử lại", không tự gọi lại. `404 ASSISTANT_MESSAGE_NOT_FOUND` ở lời gọi này thì đọc lại từ trang mới nhất, một lần cho mỗi lần mở màn; gặp lại thì coi là hỏng, chờ "Thử lại". Đọc lại (quy tắc 7 và ở đây) thay các tin đọc từ lịch sử; thẻ đang gửi, đã đồng ý, đã giữ nguyên trong lần mở này giữ nguyên trạng thái theo `id` của tin, và tin trùng `id` giữ đúng đối tượng đề xuất cũ (mã hiện so bằng `identical`); lượt hỏi trạng thái đang chạy vẫn chạy.
9. **Chỗ đang đọc:** chèn tin cũ ở đầu thì tin đang thấy đứng yên; tự tải lúc tin chưa đầy thì vẫn đứng ở tin mới nhất. Chỉ khi người dùng vừa gửi câu mới thì cuộn câu đó lên đầu vùng tin như FR-T121-3; nạp trang đầu hay tin cũ làm tăng số câu của mình cũng không cuộn.
10. **Lời chào:** chỉ hiện khi `hasMore` là `false`. Rỗng hoặc toàn khoảng trắng thì không hiện. Lời chào không phải tin: không tính vào `before`, không gửi lại.
11. **Đề xuất trong lịch sử**, xét theo thứ tự: `isExpired` là `true` thì "Đề xuất trước đó"; `currentVersion` là `null` (chưa đọc xong lịch) thì "Đề xuất thay đổi", chưa có nút; `baseVersion` khác `currentVersion` thì "Đề xuất trước đó"; bằng thì có hai nút. Tính lại mỗi lần màn dựng lại; nơi mở La Cà lo dựng lại khi lịch đổi (từ RD-63 lịch đã có sẵn, và đồng ý một đề xuất thì chính màn này dựng lại).
12. **Đề xuất nhận trong lần mở này**, gồm cả câu trả lời của câu đang dở ở quy tắc 5, giữ đúng cách của TASK-122, TASK-124, không theo quy tắc 11. Bấm nút ở đề xuất cũ còn dùng được cũng đi đúng luồng đó, gồm cả `validUntil`, xung đột và Hoàn tác.
13. **Máy chủ không lưu "Đồng ý", "Giữ nguyên"** (contract §3.4). Đề xuất đã đồng ý thì lịch đã đổi `version`, nên mở lại là "Đề xuất trước đó". Đề xuất đã giữ nguyên mà lịch chưa đổi thì mở lại có nút (Sang chốt, §11 A2).
14. **Không có `applier`** thì không hiện thẻ đề xuất, như TASK-122 (TC-T122-16).
15. **Rời màn:** dừng hỏi trạng thái, bỏ kết quả về muộn, đóng thanh báo đang có "Hoàn tác" (§11 A9).
16. **Quyền riêng tư:** câu hỏi và câu trả lời không vào log: `DebugLogRedactor` đã che khoá `text`. Phiếu này che thêm khoá `greeting` cùng cách với `text`, vì lời chào có tên điểm đến. Id vẫn thấy trong log gỡ lỗi của bản dev, staging như các lời gọi chuyến đi khác; bản prod không có log này. Không thêm chỗ ghi log nào.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `TRIP_NOT_FOUND` (404) · câu theo `trip-api.md` §4 | Chuyến đã xoá hoặc không phải của mình | Trạng thái Lỗi với câu của máy chủ; không gửi được |
| `ITINERARY_NOT_FOUND` (404) · câu theo `itinerary-api.md` §4 | Chuyến chưa có lịch | §6 quy tắc 3, không báo lỗi |
| `ASSISTANT_MESSAGE_NOT_FOUND` (404) · Không tìm thấy tin nhắn này. · Message not found. | `before` không còn trong cuộc | §6 quy tắc 8 |
| `ASSISTANT_CONVERSATION_NOT_FOUND` (404) · Cuộc trò chuyện này không còn. · This conversation is no longer available. | Gửi câu | §6 quy tắc 6 |
| `ASSISTANT_REPLY_PENDING` (409) · La Cà đang trả lời câu trước. Bạn đợi một chút nhé. · A reply is still in progress. | Gửi khi máy khác vừa hỏi | Snackbar câu của máy chủ, giữ chữ đang gõ, như TASK-121; rồi §6 quy tắc 7 |
| `ASSISTANT_QUOTA_EXCEEDED` (429) · Hết lượt hôm nay. Ngày mai bạn hỏi tiếp nhé. · You've used all of today's questions. | Gửi câu | Như TASK-121; tin cũ vẫn đọc và cuộn được |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Trạng thái Lỗi; đưa về đăng nhập do `app.dart` lo |
| Mất mạng, hết thời gian chờ, 5xx, sai hình dạng dữ liệu | | Lần đầu: Lỗi, Mất mạng ở §4. Tin cũ hơn: dòng "Thử lại" |

## 8. NFR liên quan

NFR-02 (không log nội dung trò chuyện) · NFR-10 (đủ bốn trạng thái) · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T208-1** — WHEN người dùng mở La Cà từ lịch trình của một chuyến đã từng nhắn, THE SYSTEM SHALL hiện các tin gần nhất của chuyến đó theo thứ tự cũ trước và đứng ở tin mới nhất.
- **AC-T208-2** — WHEN người dùng cuộn gần đầu, hoặc tin chưa lấp đầy vùng tin, và máy chủ còn tin cũ hơn, THE SYSTEM SHALL tải tiếp và giữ nguyên chỗ đang đọc; WHEN đã hết tin cũ, THE SYSTEM SHALL hiện lời chào của máy chủ ở trên cùng.
- **AC-T208-3** — IF tin cuối đang chờ trả lời, THEN THE SYSTEM SHALL hiện ba chấm, khoá nút gửi và tiếp tục hỏi trạng thái cho tới khi có trả lời hoặc hết 75 giây.
- **AC-T208-4** — WHEN người dùng gửi câu mới sau khi lịch sử đã tải, THE SYSTEM SHALL gửi kèm `conversationId` của cuộc đó; IF chuyến chưa nhắn câu nào, THEN THE SYSTEM SHALL gửi kèm `tripId`.
- **AC-T208-5** — WHERE đề xuất trong lịch sử còn hạn và `baseVersion` bằng `version` của lịch đang có, THE SYSTEM SHALL hiện "Đồng ý" và "Giữ nguyên"; WHERE đề xuất hết hạn hoặc lịch đã đổi, THE SYSTEM SHALL hiện "Đề xuất trước đó" và không có nút; WHILE chưa đọc xong lịch, THE SYSTEM SHALL giữ "Đề xuất thay đổi" và chưa có nút.
- **AC-T208-6** — IF lần tải đầu lỗi hoặc mất mạng, THEN THE SYSTEM SHALL hiện trạng thái lỗi có "Thử lại", giữ chữ đang gõ và không cho gửi.
- **AC-T208-7** — IF tải tin cũ hơn lỗi, THEN THE SYSTEM SHALL giữ các tin đang có và hiện "Chưa tải được tin cũ." kèm "Thử lại".
- **AC-T208-8** — WHILE ở cuộc hỏi chung, THE SYSTEM SHALL không gọi lịch sử và giữ nguyên cách chạy hiện tại.
- **AC-T208-9** — IF máy chủ báo đang trả lời câu trước, THEN THE SYSTEM SHALL đọc lại cuộc của chuyến và hiện câu đang dở.
- **AC-T208-10** — WHEN người dùng rời La Cà, THE SYSTEM SHALL đóng thanh báo còn nút "Hoàn tác".

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T208-1 | Repository: đọc lịch sử chuyến, không `before`; rồi có `before` | `GET /api/app/v1/assistant/trips/{tripId}/messages` với `limit=30`, không có `before`; lần sau thêm `before=<id>`; đọc đúng `conversationId`, `greeting`, `hasMore`, thứ tự tin, `role` |
| TC-T208-2 | Repository: `conversationId` `null`, `messages` `[]`; tin có `role` lạ, `status` lạ; `proposal` đọc thiếu | Lịch sử rỗng, còn `greeting`; tin `role` lạ bị bỏ nhưng `id` của nó vẫn dùng được làm `before`; `status` lạ là `failed`; tin mất đề xuất, còn chữ |
| TC-T208-3 | Repository: 404 kèm mã, 500, mất mạng, thiếu `messages` | `ApiFailure` đúng mã và `messageVi`; các trường hợp sau là lỗi tương ứng, trường hợp cuối là lỗi máy chủ |
| TC-T208-4 | Controller: hỏi chung | Không gọi lịch sử; gửi được ngay |
| TC-T208-5 | Controller: lịch sử có câu của mình, trả lời có hai thẻ nơi, câu `unsupported`, câu `failed` ở giữa và một câu `failed` ở cuối | Đủ loại tin, đúng thứ tự; câu `failed` ở giữa không có "Thử lại", câu ở cuối có |
| TC-T208-6 | Controller: gửi khi chưa có trang đầu; gửi sau khi có `conversationId`; gửi khi `conversationId` `null` | Không gửi; `POST` kèm `conversationId`, không có `tripId`; `POST` kèm `tripId`, không có `conversationId` |
| TC-T208-7 | Controller: tin cuối `pending`, hỏi hai lần thì `completed`; tin cuối `pending` mãi | Hỏi đúng `id` đó mỗi 2 giây rồi ngừng, có câu trả lời; qua 75 giây thì lỗi có "Thử lại", bấm thì gửi lại câu của mình ngay trước |
| TC-T208-8 | Controller: trang đầu 30 tin, `hasMore`; tải tiếp 30 tin có 1 tin trùng; gọi hai lần liền | `before` là `id` tin đầu của trang đầu; đủ 59 tin, không trùng; chỉ một lời gọi |
| TC-T208-9 | Controller: tải tiếp lỗi rồi "Thử lại"; `404 ASSISTANT_MESSAGE_NOT_FOUND`; trang tiếp rỗng mà `hasMore` `true` | Giữ 30 tin, thử lại ra thêm tin; đọc lại từ trang mới nhất đúng một lần; coi như hết |
| TC-T208-10 | Controller: `404 ITINERARY_NOT_FOUND`; `404 TRIP_NOT_FOUND` | Cuộc mới, gửi được bằng `tripId`; trạng thái lỗi, không gửi được |
| TC-T208-11 | Controller: rời màn khi đang tải lịch sử, khi đang hỏi câu dở | Không lỗi, không đổi trạng thái, ngừng hỏi |
| TC-T208-12 | Widget: 20 tin, mở màn | Thấy tin mới nhất không cần cuộn; lời chào nằm trên cùng khi cuộn hết |
| TC-T208-13 | Widget: cuộn lên đầu, tải thêm 30 tin | Tin đang thấy đứng đúng chỗ cũ (lệch không quá 1 px) |
| TC-T208-14 | Widget: chuyến chưa nhắn câu nào | "Chuyến Đà Nẵng, bạn muốn đổi gì?", lời chào của máy chủ, ba gợi ý; bấm gợi ý thì gửi |
| TC-T208-15 | Widget: đang tải; mất mạng; 500; "Thử lại" được | Khung xương; câu mất mạng; câu lỗi; hiện tin. Chữ đang gõ còn nguyên qua cả bốn bước, nút gửi mờ tới khi có tin |
| TC-T208-16 | Widget: đề xuất cũ `isExpired` `false`, `baseVersion` 5, lịch đang ở 5 | Thẻ "Đề xuất thay đổi" có hai nút; "Đồng ý" gọi `applier` một lần rồi "Đã đổi lịch trình" kèm Hoàn tác |
| TC-T208-17 | Widget: như trên nhưng lịch ở 6; `isExpired` `true`; `currentVersion` `null` rồi thành 5 | Hai trường hợp đầu: "Đề xuất trước đó", có dòng thay đổi, không có nút, không có dòng cảnh báo. Trường hợp cuối: "Đề xuất thay đổi" chưa có nút, rồi có hai nút, không lúc nào hiện "Đề xuất trước đó" |
| TC-T208-18 | Widget: hai đề xuất cũ cùng `baseVersion` 5, lịch ở 5; đồng ý thẻ dưới, lịch lên 6 | Thẻ trên thành "Đề xuất trước đó"; thẻ dưới "Đã đổi lịch trình" |
| TC-T208-19 | `ItineraryProposalApplier.currentVersion`: lịch đã tải, đang tải, vừa lưu xong | `version` của lịch; `null`; `version` mới |
| TC-T208-20 | Widget: cỡ chữ 130%, khung 360×640, có thẻ "Đề xuất trước đó" và dòng "Thử lại" ở đầu | Không tràn |
| TC-T208-21 | Staging, không token | Lỗi chưa đăng nhập |
| TC-T208-22 | Staging, có `STAGING_ID_TOKEN` và `STAGING_EDIT_TRIP_ID`: gửi một câu bằng `tripId`, đợi trả lời, đọc lịch sử | Hai tin cuối là câu đó và câu trả lời, cùng `conversationId` của lần gửi; `greeting` khác rỗng. Thiếu biến thì bỏ qua và ghi lý do |
| TC-T208-23 | Controller: gửi gặp `409 ASSISTANT_REPLY_PENDING`, đọc lại có tin `pending` cuối; đọc lại hỏng; hỏi chung gặp 409 | Đọc lại đúng một lần, có ba chấm rồi câu trả lời; giữ tin đang có; không đọc lại |
| TC-T208-24 | Widget: đồng ý xong, đang có "Hoàn tác" thì quay lại; bấm "Xem lịch trình" | Cả hai: thanh báo đóng, không ném lỗi |
| TC-T208-25 | Widget: câu đang dở, mở lại rồi nhận được đề xuất | Thẻ "Đề xuất thay đổi" có hai nút dù `currentVersion` `null` |
| TC-T208-26 | Widget: trang đầu 3 tin ngắn, `hasMore` `true`; trang sau đủ dài; trang sau lỗi | Tự gọi trang sau một lần, dừng khi đã đầy vùng tin và vẫn thấy tin mới nhất; lỗi thì hiện "Thử lại", không tự gọi lại |
| TC-T208-27 | `DebugLogRedactor`: thân JSON và dòng `greeting: …` không có nháy, lời chào có dấu phẩy | Cả lời chào bị che; `conversationId`, `hasMore` còn nguyên |

Mọi ca cũ của TASK-121, 122, 124 giữ nguyên giá trị; bản giả của cổng trong test trả lịch sử rỗng khi ca không nói tới. Hai khung test phải sửa phần dựng, không sửa kỳ vọng:
- `day_plan_artboard_test.dart` (TC-T121-19, TC-T122-17) và `day_suggestions_test.dart` (AC-7) mở RD-28 theo chuyến mà chưa thay `assistantRepositoryProvider`: thêm bản giả trả lịch sử rỗng.
- Các ca controller có `tripId` gọi gửi ngay sau khi tạo: chờ trang đầu rồi mới gửi.
Phiếu không đổi câu gửi AI hay cách AI trả lời nên không thêm ca eval; TC-T208-22 chạy với AI của staging.

Smoke: SP-62 (TEST_PLAN).

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 31/12/2026, "Hai phiếu: 208 rồi 209"): tách theo màn. Cả hai gộp lại khoảng 14 giờ, vượt trần 8 giờ.
- A2 (Sang chốt 31/12/2026, "Chỉ còn nút khi còn dùng được"): §6 quy tắc 11 và 13.
- A3: chưa đọc được lịch sử thì chưa cho gửi, dù máy chủ vẫn nhận câu. Đổi lại người dùng không bao giờ thấy câu mới nằm cạnh khoảng trống không rõ là gì. "Thử lại" có ngay trên màn.
- A4: RD-28 không hiện giờ, ngày của tin vì design page không có. `createdAt` đã có trong contract nếu cần sau này.
- A5: bấm "Thử lại" ở câu lỗi là gửi một câu mới, nên mở lại sẽ thấy câu đó hai lần. Máy chủ lưu cả hai, app không gộp.
- A6: contract §3.7 giữ tin tới khi xoá chuyến, thay mốc 2 giờ cũ. CR-024 §3 ghi phải sửa chính sách quyền riêng tư: việc này nằm ngoài phiếu, cần xong trước khi nộp Google Play.
- A7: CR-024 (Sang đồng ý, Bình báo lại 31/12/2026) khác AC-LT-37.7 ở hai điểm: tin giữ tới khi xoá chuyến, và chưa có cách xoá riêng một cuộc. Phiếu theo contract; PRD cần sửa theo.
- A8: mỗi chuyến chỉ còn một cuộc nên `ASSISTANT_REPLY_PENDING` dễ gặp hơn trước, vd hai máy cùng hỏi. Vì vậy §6 quy tắc 7 đọc lại thay vì để người dùng tự đóng mở màn.
- A9: lỗi có sẵn, sửa luôn vì cùng tệp: thanh "Hoàn tác" sống qua lúc rời RD-28, bấm vào thì gọi màn đã đóng và ném lỗi. TASK-124 §1 vốn ghi không có Hoàn tác sau khi rời RD-28.
- A10: `role` không được app đọc trước phiếu này nên thiếu `role` ở §2.2 không được làm hỏng câu trả lời đang chờ.

## 12. Files to Create/Modify

- `lib/features/assistant/data/assistant_api.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/assistant/data/dto/assistant_dto.g.dart` — sửa (sinh mã)
- `lib/features/assistant/data/remote_assistant_repository.dart` — sửa
- `lib/features/assistant/domain/assistant.dart` — sửa
- `lib/features/assistant/state/assistant_chat_controller.dart` — sửa
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa
- `lib/features/assistant/presentation/assistant_message_view.dart` — sửa
- `lib/core/shared/assistant_proposal/domain/change_proposal.dart` — sửa (`currentVersion`)
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa (`currentVersion`)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che `greeting`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/assistant/data/remote_assistant_repository_test.dart` — sửa
- `test/features/assistant/state/assistant_chat_controller_test.dart` — sửa
- `test/features/assistant/assistant_screen_test.dart` — sửa
- `test/features/assistant/assistant_history_screen_test.dart` — tạo mới
- `test/features/itinerary/state/saved_itinerary_controller_test.dart` — sửa
- `test/features/itinerary/presentation/day_plan_artboard_test.dart` — sửa (thêm bản giả, giữ kỳ vọng)
- `test/features/itinerary/presentation/day_suggestions_test.dart` — sửa (thêm bản giả, giữ kỳ vọng)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa
- `test/staging/assistant_staging_test.dart` — sửa
