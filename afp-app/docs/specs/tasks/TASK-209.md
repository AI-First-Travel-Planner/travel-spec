# TASK-209: RD-03 các dòng La Cà theo chuyến

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn sẵn có, 1 endpoint mới, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-208-la-ca-theo-chuyen (2/2) — TASK-208 mở lại tin cũ ở RD-28 · **TASK-209 các dòng La Cà theo chuyến ở RD-03**
**Dependencies**: TASK-208 (blocks) — chạm dòng phải thấy lại tin cũ, `ProposalApplier.currentVersion` · TASK-196 (blocks, đã vào `main`) — danh sách trò chuyện · `assistant-api.md` v0.6 §2.4, §3.9 (contract, Backend đã chạy trên staging)
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: đụng TASK-208 (`lib/features/assistant/presentation/assistant_screen.dart`, `test/staging/assistant_staging_test.dart`, chuỗi l10n), TASK-193 (`lib/core/shared/community/domain/community_navigator.dart`, `lib/app/community_navigator.dart`, `test/support/fake_community_navigator.dart`), TASK-199 và TASK-164 (`lib/core/di/sample_overrides.dart`), TASK-201 (`lib/app/community_navigator.dart`), TASK-210 (CR-024 phần 1, đang viết ở nhánh khác, so tay với §12 của phiếu đó: `lib/core/shared/community/domain/community_navigator.dart`, `lib/app/community_navigator.dart`, `test/support/fake_community_navigator.dart`, `lib/features/assistant/presentation/assistant_screen.dart`, `test/staging/assistant_staging_test.dart`, chuỗi l10n; phiếu nào vào `main` sau thì gộp phiếu trước). Chuỗi l10n (`lib/core/l10n/arb/app_vi.arb` và hai file sinh mã) trùng với các phiếu chưa xong: TASK-035 đến 039, 094, 107, 162, 164, 165, 184 (đang mở PR), 185, 186, 188, 191 đến 194
**Trạng thái**: Sang chốt cách tách và số dòng ngày 31/12/2026 (§11 A1, A2). `/task-review` PASS, Sang duyệt 31/12/2026. Phần thêm sau đó (Sang chốt "thêm bốn điểm đó rồi soát lại") soát lại PASS cùng ngày.

## 1. Mục đích & Phạm vi

Mỗi chuyến đã có lịch có một cuộc La Cà riêng, nhưng hiện chỉ vào được từ nút La Cà trong lịch trình của đúng chuyến đó. Phiếu này đưa các cuộc ấy lên màn Trò chuyện, ngay dưới dòng "La Cà" hỏi chung, để người dùng thấy câu gần nhất và mở tiếp được ngay.

**Ngoài phạm vi:**
- Tải và hiện tin cũ trong RD-28: TASK-208.
- Tìm trong các cuộc La Cà: `chat-api.md` §2.10 chỉ tìm tin nhắn riêng, `assistant-api.md` chưa có đường tìm.
- Số chưa đọc, tắt thông báo, xoá cuộc La Cà: contract chưa có.
- Nhóm chat của chuyến (F-72, TASK-137) và gọi La Cà trong nhóm.
- Bản prod: màn Trò chuyện vẫn là màn chờ theo TASK-136, nên các dòng này cũng chưa có ở prod.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-LT-37 (AC-LT-37.1, 37.7) |
| Feature List | F-37 |
| Userflow | UF-06 |
| CR | CR-024 §4.2 (phần 2) |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` khung RD-03, RD-03n; `rd-28-tro-ly-ai.md` phần đi vào, đi ra; export `rd-03-tro-chuyen.png`. Hai trang sửa cùng PR với phiếu này |
| Contract | `afp-ecosystem/api-contracts/assistant-api.md` v0.6 §2.4, §3.9 (CASC-E-058); `place-api.md` §3.7 (`Photo`). Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-208 làm trước |

## 3. Yêu cầu chức năng

- **FR-T209-1 — Các dòng theo chuyến.** Thẻ "Tất cả" có tối đa ba dòng, của ba chuyến có tin La Cà gần nhất, nằm ngay dưới dòng "La Cà". Mỗi dòng có ảnh điểm đến, tên, câu gần nhất và giờ.
- **FR-T209-2 — Xem thêm.** Nhiều hơn ba chuyến thì có nút "Xem thêm chuyến", chạm thì hiện tiếp ngay tại chỗ.
- **FR-T209-3 — Mở cuộc.** Chạm một dòng thì mở La Cà của chuyến đó, thấy lại tin cũ, nhờ sửa lịch và đồng ý đề xuất được như khi mở từ lịch trình.
- **FR-T209-4 — Luôn mới.** Quay về màn, mở lại app từ nền hoặc kéo xuống thì các dòng này được lấy lại cùng danh sách trò chuyện.
- **FR-T209-5 — Hỏng riêng phần này.** Không tải được các dòng theo chuyến thì dòng La Cà hỏi chung và các cuộc với người khác vẫn dùng được.

## 4. Giao diện & Trạng thái

RD-03, chỉ thẻ "Tất cả". Thẻ "Chưa đọc", "Nhóm" và phần Tìm không đổi.

| Phần của dòng | Hiển thị |
|---|---|
| Ảnh | Tròn 56, ảnh điểm đến đầu. Không có hoặc tải hỏng thì ảnh đóng gói theo tên điểm đến, không khớp thì ảnh mặc định |
| Tên | "La Cà · {điểm đến}, {ngày đi}", vd "La Cà · Đà Nẵng, 12/1". Hai nơi thì "Đà Nẵng, Hội An"; từ ba nơi thì "Đà Nẵng, Hội An và 2 nơi". Không có tên thì "La Cà · chưa xác định, 12/1". Một dòng; dài quá thì cắt phần tên nơi, ngày vẫn thấy: "La Cà · Đà Nẵng, Hội…, 12/1" |
| Câu phụ | Tin của mình: "Bạn: {câu}". Tin của La Cà: câu đó. Đang trả lời: "La Cà đang xem lịch trình". Hỏng: "La Cà chưa trả lời được câu này. Bạn thử lại nhé." |
| Giờ | Hôm nay thì giờ, trước đó thì "Hôm qua" hoặc ngày, như các dòng khác |

| Trạng thái | Hiển thị |
|---|---|
| Đang tải lần đầu | Hai dòng khung xương dưới dòng La Cà; danh sách người hiện khi có, không chờ |
| Không có chuyến nào có lịch (rỗng) | Không có gì thêm, như hiện nay |
| Lỗi, mất mạng lần đầu | Một dòng "Chưa tải được các chuyến." và nút "Thử lại", dưới dòng La Cà |
| Làm mới hỏng | Giữ các dòng đang có. Kéo xuống mà hỏng thì có snackbar như TASK-196, chỉ một câu dù hỏng cả hai phần |
| Đang tải thêm chuyến | Nút "Xem thêm chuyến" đổi thành vòng quay |
| Tải thêm chuyến hỏng | Giữ các dòng đang có, "Chưa tải được các chuyến." và "Thử lại" |

Chuỗi mới: "La Cà · {điểm đến}, {ngày đi}", "Xem thêm chuyến", "Chưa tải được các chuyến.".
Vùng chạm ít nhất 48; cỡ chữ 130% ở khung 360×640 không tràn. Trình đọc màn hình đọc mỗi dòng thành một câu: tên, câu phụ, giờ.

## 5. Giao diện tích hợp & Dữ liệu

Cần Bearer. Response bọc `{ success, data, pagination, error }`.

**`GET /api/app/v1/assistant/trips`** (§2.4), mới với app:

| Request | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `limit` (query) | int 1–50 | Không | App gửi 20; làm mới thì đủ số dòng đã tải, tối đa 50 mỗi lời gọi |
| `offset` (query) | int | Không | Bắt đầu từ 0 |

Response `200`: `data` là `TripConversation[]` (§3.9), có tin gần nhất trước; `pagination.total` (int) để biết còn nữa không.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `tripId` | UUID | — | Mở cuộc |
| `destinationNames` | string[] | — | Tên dòng |
| `startDate` | `YYYY-MM-DD` | — | Ngày đi ở tên dòng |
| `photo` | `Photo` | ✔ | `photo.url` |
| `lastMessage.role` | `user` · `assistant` | — | "Bạn: " ở câu phụ |
| `lastMessage.status` | `pending` · `completed` · `unsupported` · `failed` | — | Câu phụ |
| `lastMessage.text` | string (≤100) | ✔ | Câu phụ. Chưa nhắn câu nào thì là lời chào |
| `lastMessageAt` | ISO UTC | — | Giờ |

Không đọc `conversationId`, `endDate`: RD-28 tự lấy cuộc theo `tripId`.

Đã đối chiếu mã `travel-backend` `745cbea` ngày 31/12/2026: khớp contract. `/v3/api-docs` của staging mô tả `lastMessage` của route này bằng kiểu `LastMessage` của trò chuyện do trùng tên lớp; dữ liệu trả về vẫn là `role`, `status`, `text`. TC-T209-20 kiểm lại trên staging.

**Cổng trong mã:**
- Cổng mới ở `lib/features/chat/domain/trip_assistant.dart`: đọc một trang các cuộc. Không import tính năng `assistant` (rule 03 luật 3).
- `CommunityNavigator` thêm lối mở La Cà của một chuyến, nhận `tripId`, tên điểm đến đầu (dùng ở màn La Cà và làm nơi đến của RD-63, `null` khi không có) và tên chuyến đã ghép (tiêu đề RD-63, vd "Đà Nẵng, Hội An", không có "La Cà ·" và ngày).
- `AssistantScreen` thêm tham số tuỳ chọn cho việc bấm "Xem lịch trình". Không truyền thì đóng màn và trả ngày như TASK-122.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách nằm trong bộ nhớ của phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. **Thứ tự** theo máy chủ, không sắp lại. Bỏ dòng trùng `tripId` khi ghép trang, giữ dòng đã có.
2. **Ba dòng đầu**, rồi "Xem thêm chuyến" khi đã tải hơn ba dòng hoặc máy chủ còn nữa. Chạm lần đầu thì hiện hết phần đã tải; còn trang sau thì nút vẫn ở đó, chạm nữa mới tải. Không tự tải khi cuộn, không có nút thu gọn.
3. **Làm mới** cùng lúc với danh sách người và theo đúng cách của nó (TASK-196 §6 quy tắc 3, 4): lấy lại từ `offset` 0 đủ số dòng đã tải rồi thay toàn bộ; lượt mới thay lượt cũ còn chạy, bỏ trang đang tải dở. Đang mở rộng thì vẫn mở rộng.
4. **Hai phần tải riêng.** Phần này lỗi không đổi trạng thái danh sách người và ngược lại.
5. **Câu phụ:** xuống dòng trong câu đổi thành dấu cách. `text` `null` ở `completed`, `unsupported` và `status` lạ thì câu phụ để trống.
6. **Dòng hỏng dữ liệu** (thiếu `tripId` hoặc `lastMessage`) thì bỏ riêng dòng đó, các dòng khác vẫn hiện. `startDate` thiếu hoặc sai dạng thì dòng vẫn hiện, tên không có ngày. Vị trí trang sau tính theo số dòng máy chủ đã trả.
7. **Mở cuộc từ RD-03** phải có lịch của chuyến để áp đề xuất: màn bọc theo dõi (`watch`) `savedItineraryProvider(tripId)` và dựng lại La Cà khi lịch đổi; `ItineraryProposalApplier` chỉ tạo một lần cho cả lần mở, vì nó nhớ lần gửi chưa rõ kết quả. Lịch chưa tải xong hoặc tải lỗi thì vẫn đọc tin, nhắn được; đề xuất cũ chưa có nút (TASK-208 §6 quy tắc 11). Lịch đang lỗi thì tải lại mỗi khi tin cũ tải được (kể cả sau "Thử lại") và khi app về từ nền. Đồng ý một đề xuất vừa nhận lúc lịch chưa tải xong thì vẫn lưu nhưng không có "Hoàn tác", vì không có bản trước để trả về.
8. **"Xem lịch trình"** mở RD-63 của chuyến đó, có tên chuyến và nơi đến, ở trên La Cà; quay lại thì về La Cà.
9. **Rời La Cà lúc đang lưu:** đang gửi "Đồng ý" hoặc "Hoàn tác" thì giữ lịch sống tới khi lời gọi xong, kể cả khi màn đã đóng; không ném lỗi, không báo gì thêm. Từ RD-63 thì lịch vốn được màn dưới giữ, từ RD-03 thì không, nên màn bọc phải tự giữ.
10. **Hoàn tác** dùng được khi còn ở La Cà hoặc ở RD-63 vừa mở trên nó. Rời La Cà thì đóng thanh báo (TASK-208 §6 quy tắc 15).
11. **Chuyến không còn:** đã xoá ở máy khác thì mở dòng thấy lỗi của TASK-208 §7. Xoá ngay từ RD-63 mở ở quy tắc 8: quay về mà lịch báo `404 TRIP_NOT_FOUND` thì La Cà đóng luôn, về Trò chuyện. Dòng mất ở lần làm mới. Khi quay về từ RD-63, màn bọc đọc lại lịch một lần để biết.
12. **Hết phiên** thì xoá các dòng, thu về ba dòng, như danh sách người.
13. **Không có cổng** (bản prod) thì không gọi máy chủ và không có khối này.
14. **Quyền riêng tư:** câu gần nhất không vào log: `DebugLogRedactor` đã che khoá `text`. Tên điểm đến và id vẫn thấy trong log gỡ lỗi của bản dev, staging như các lời gọi chuyến đi khác; bản prod không có log này. Không thêm chỗ ghi log nào.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Đưa về đăng nhập do `app.dart` lo |
| Mất mạng, hết thời gian chờ, 4xx khác, 5xx, sai hình dạng dữ liệu | | "Chưa tải được các chuyến." kèm "Thử lại"; đã có dòng thì giữ |

## 8. NFR liên quan

NFR-02 (không log nội dung trò chuyện) · NFR-10 (đủ bốn trạng thái) · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T209-1** — WHEN người dùng mở màn Trò chuyện ở thẻ "Tất cả" và có chuyến đã có lịch, THE SYSTEM SHALL hiện tối đa ba dòng của các chuyến có tin La Cà gần nhất, ngay dưới dòng "La Cà".
- **AC-T209-2** — WHERE có hơn ba chuyến, THE SYSTEM SHALL hiện "Xem thêm chuyến"; WHEN người dùng chạm nút, THE SYSTEM SHALL hiện tiếp các chuyến còn lại tại chỗ.
- **AC-T209-3** — WHEN người dùng chạm một dòng, THE SYSTEM SHALL mở La Cà theo đúng chuyến đó và cho đồng ý đề xuất vào lịch của chuyến.
- **AC-T209-4** — WHEN người dùng bấm "Xem lịch trình" ở La Cà mở từ Trò chuyện, THE SYSTEM SHALL mở lịch trình của chuyến đó.
- **AC-T209-5** — WHEN màn Trò chuyện hiện trở lại, app về từ nền hoặc người dùng kéo xuống, THE SYSTEM SHALL lấy lại các dòng theo chuyến cùng danh sách trò chuyện.
- **AC-T209-6** — IF tải các dòng theo chuyến lỗi, THEN THE SYSTEM SHALL hiện "Chưa tải được các chuyến." kèm "Thử lại" và giữ phần còn lại của màn dùng được.
- **AC-T209-7** — WHILE ở thẻ "Chưa đọc", "Nhóm" hoặc phần Tìm, THE SYSTEM SHALL không hiện các dòng này.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T209-1 | Repository: trang đầu, trang sau | `GET /api/app/v1/assistant/trips` với `limit=20&offset=0`, rồi `offset=20`; đọc đúng `tripId`, tên, ngày đi, ảnh, `role`, `status`, `text`, giờ, `total` |
| TC-T209-2 | Repository: `photo` `null`; `text` `null`; một dòng thiếu `lastMessage`; `startDate` sai dạng; `status` lạ | Dòng có ảnh `null`; dòng có câu `null`; dòng có ngày `null`; bỏ riêng dòng thiếu `lastMessage` nhưng vẫn đếm vào vị trí trang sau; không lỗi |
| TC-T209-3 | Repository: 500, mất mạng, thiếu `pagination` | Lỗi tương ứng; trường hợp cuối là lỗi máy chủ |
| TC-T209-4 | Controller: 2 chuyến; 3 chuyến; 5 chuyến; rồi chạm Xem thêm | Hiện 2, không nút; hiện 3, không nút; hiện 3 có nút, chạm thì hiện 5, hết nút, không gọi thêm |
| TC-T209-5 | Controller: `total` 25, trang đầu 20; chạm hai lần, trang sau có 1 dòng trùng | Lần đầu hiện 20, chưa gọi; lần sau gọi `offset=20`, ra 24 dòng, hết nút |
| TC-T209-6 | Controller: đã tải 24 dòng, đang mở rộng, làm mới; làm mới khi lần tải đầu chưa xong và lượt cũ về sau; làm mới lỗi | Vẫn mở rộng, lấy lại đủ các dòng đã tải theo thứ tự mới; dùng kết quả lượt mới, bỏ kết quả lượt cũ; giữ dòng cũ |
| TC-T209-7 | Controller: tải thêm lỗi rồi Thử lại | Giữ 20 dòng; thử lại ra thêm dòng |
| TC-T209-8 | Controller: hết phiên; đăng nhập tài khoản khác | Không còn dòng của tài khoản trước; thu về ba dòng |
| TC-T209-9 | Controller: không có cổng | Không gọi, không có khối, không lỗi |
| TC-T209-10 | Widget: ba chuyến với tin của mình "Đổi quán ăn ngày 1", tin La Cà, tin `pending` | "La Cà · Đà Nẵng, 12/1" với "Bạn: Đổi quán ăn ngày 1"; câu của La Cà không có tên phía trước; "La Cà đang xem lịch trình". Cả ba nằm giữa dòng "La Cà" và cuộc với người đầu tiên |
| TC-T209-11 | Widget: tin `failed`; chuyến chưa nhắn câu nào; câu có xuống dòng | Câu báo hỏng; lời chào; một dòng liền |
| TC-T209-12 | Widget, ngày đi 12/01: 1, 2 và 4 điểm đến; không có tên; không có ngày; hai chuyến Đà Nẵng đi 12/01 và 03/02 | "La Cà · Huế, 12/1"; "La Cà · Đà Nẵng, Hội An, 12/1"; "La Cà · Đà Nẵng, Hội An và 2 nơi, 12/1"; "La Cà · chưa xác định, 12/1"; "La Cà · Huế"; hai dòng khác nhau ở "12/1" và "3/2" |
| TC-T209-13 | Widget: đang tải; 500; "Thử lại" được; danh sách người đã có từ đầu | Khung xương; "Chưa tải được các chuyến."; các dòng. Danh sách người hiện suốt cả ba bước |
| TC-T209-14 | Widget: danh sách người lỗi, phần chuyến được | Các dòng theo chuyến hiện; bên dưới là trạng thái lỗi của TASK-196 |
| TC-T209-15 | Widget: chuyển thẻ "Chưa đọc", "Nhóm", mở Tìm | Không có dòng theo chuyến |
| TC-T209-16 | Widget: chạm một dòng; quay lại; app về từ nền; kéo xuống khi mất mạng | Mở đúng `tripId` và tên; mỗi lần trở lại gọi lại cả hai danh sách; một snackbar |
| TC-T209-17 | Màn bọc: mở từ RD-03, đề xuất cũ cùng `version` với lịch vừa tải; "Đồng ý"; "Xem lịch trình"; quay lại | Lúc lịch chưa tải thì chưa có nút, tải xong thì có; lưu đúng một lần; mở RD-63 của chuyến với tên nơi đến, không phải "chưa xác định"; quay lại thấy La Cà |
| TC-T209-18 | Màn bọc: lịch tải lỗi, app ra nền rồi về; vừa đồng ý xong thì quay về Trò chuyện | Vẫn đọc và nhắn được, đề xuất cũ chưa có nút, lịch tải lại được thì có; thanh "Hoàn tác" đóng |
| TC-T209-19 | Widget: cỡ chữ 130%, khung 360×640, tên bốn điểm đến, có nút Xem thêm; trình đọc màn hình | Không tràn; "12/1" vẫn thấy trọn ở tên dòng; mỗi dòng đọc thành một câu gồm tên đủ, câu phụ, giờ |
| TC-T209-20 | Staging: không token; có `STAGING_ID_TOKEN` | Lỗi chưa đăng nhập; đọc được trang đầu, mỗi dòng có `tripId`, `role`, `status`. Thiếu biến thì bỏ qua và ghi lý do |
| TC-T209-21 | Màn bọc: bấm "Đồng ý" rồi quay về Trò chuyện trước khi máy chủ trả lời; máy chủ trả thành công; trả `409` xung đột | Lưu đúng một lần, không ném lỗi ở cả hai trường hợp; mở lại dòng thấy lịch mới nhất |
| TC-T209-22 | Màn bọc: "Xem lịch trình", chuyến bị xoá, quay về | La Cà đóng, thấy Trò chuyện |

Mọi ca cũ của TASK-196 giữ nguyên giá trị; bản giả mặc định trong test không có chuyến nào.
Phiếu không gọi AI nên không có ca eval.

Smoke: SP-63 (TEST_PLAN).

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 31/12/2026, "Hai phiếu: 208 rồi 209"): làm sau TASK-208, vì chạm dòng mà màn trống thì người dùng tưởng mất tin.
- A2 (Sang chốt 31/12/2026, "Ba chuyến gần nhất, có Xem thêm").
- A3: tên dòng là "La Cà · {điểm đến}, {ngày đi}" (Sang đồng ý thêm ngày 31/12/2026). Chỉ ghi điểm đến thì dễ lẫn với nhóm chat của chuyến, nhóm này dùng tên thành phố (design RD-03, TASK-137). Ngày đi để phân biệt hai chuyến cùng nơi. Ở khung 360, tên một nơi dài như "Thừa Thiên Huế" đã hết chỗ, nên cắt tên nơi chứ không cắt ngày; trình đọc màn hình đọc đủ cả tên.
- A4: mọi chuyến có lịch đều có dòng, kể cả chưa nhắn câu nào, đúng như máy chủ trả về. Câu phụ khi đó là lời chào. AC-LT-37.7 và R-06.4 ghi cuộc chưa hỏi gì thì không lưu: máy chủ đúng là chưa có cuộc nào (`conversationId` `null`), dòng này chỉ là lối vào.
- A5: "Xem lịch trình" mở từ đây vào ngày mặc định của RD-63, chưa nhảy đúng ngày vừa sửa như khi mở từ lịch trình. Muốn nhảy đúng ngày phải sửa thêm hai file của RD-63 và vượt trần 24 file; làm ở phiếu sau nếu cần.
- A6: bản prod chưa có màn Trò chuyện (chờ chính sách quyền riêng tư có mục tin nhắn, TASK-136). Khi mở ở prod thì mục đó cần nói cả tin với La Cà.

## 12. Files to Create/Modify

- `lib/features/chat/domain/trip_assistant.dart` — tạo mới
- `lib/features/chat/data/trip_assistant_api.dart` — tạo mới
- `lib/features/chat/data/dto/trip_assistant_dto.dart` — tạo mới
- `lib/features/chat/data/dto/trip_assistant_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/features/chat/data/dto/trip_assistant_dto.g.dart` — tạo mới (sinh mã)
- `lib/features/chat/data/remote_trip_assistant_repository.dart` — tạo mới
- `lib/features/chat/state/trip_assistant_controller.dart` — tạo mới
- `lib/features/chat/presentation/chat_list_screen.dart` — sửa (khối các chuyến)
- `lib/features/chat/presentation/widgets/conversation_row.dart` — sửa (dòng La Cà theo chuyến, dùng chung cách hiện giờ)
- `lib/core/shared/community/domain/community_navigator.dart` — sửa
- `lib/app/community_navigator.dart` — sửa
- `lib/app/trip_assistant_screen.dart` — tạo mới (màn bọc giữ lịch của chuyến)
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa (lối "Xem lịch trình")
- `lib/core/di/sample_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/chat/chat_harness.dart` — sửa
- `test/features/chat/trip_assistant_controller_test.dart` — tạo mới
- `test/features/chat/trip_assistant_rows_test.dart` — tạo mới
- `test/features/chat/remote_trip_assistant_repository_test.dart` — tạo mới
- `test/app/trip_assistant_screen_test.dart` — tạo mới
- `test/support/fake_community_navigator.dart` — sửa
- `test/staging/assistant_staging_test.dart` — sửa
