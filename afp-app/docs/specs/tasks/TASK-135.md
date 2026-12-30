# TASK-135: RD-03 — Danh sách trò chuyện, tìm, nhắn tin mới (giao diện trên dữ liệu mẫu)

**Complexity**: M (ngân sách ≤8h; quy trình chạy theo cỡ L, xem Trạng thái) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-135-tro-chuyen (1/7) — TASK-135 danh sách, tìm, nhắn tin mới · TASK-136 cuộc trò chuyện riêng · TASK-196 danh sách, tìm bằng dữ liệu thật · TASK-197 thao tác trên tin · TASK-198 gửi kèm, Thông tin · TASK-199 tin đến tức thì · TASK-137 nhóm, bình chọn, @La Cà (chia lại 30/12/2026, xem TASK-136)
**Dependencies**: TASK-125 (blocks, đã merge) — `lib/core/di/sample_overrides.dart`, cách gắn dữ liệu mẫu chỉ ở dev và staging · TASK-121 (file, chưa merge) — cùng sửa `home_screen.dart` và ba file l10n; dòng La Cà mở RD-28 theo cách Trang chủ đang mở lúc code (§6 quy tắc 7) · `docs/rd-spec/api-contracts/chat.md` v0.1-draft (contract, chưa ký, staging chưa có route `chat` nào) — chạy bằng dữ liệu mẫu
**Parallel**: no — các chỗ trùng với phiếu chưa vào `main`: ba file l10n (`lib/core/l10n/arb/app_vi.arb` và hai file sinh mã `lib/core/l10n/gen/`) với TASK-035, 036, 037, 038, 039, 043, 044, 087, 088, 094, 107, 121, 122, 124, 138; `lib/features/trip_create/presentation/home_screen.dart` với TASK-121; `lib/core/design_system/tokens/app_icons.dart` với TASK-138; `lib/app/community_navigator.dart` với TASK-113. Mọi phiếu trùng khác trong kết quả lệnh đã có commit `feat(` trên `main`. Phiếu này chỉ thêm dòng vào các file trùng; ai merge sau thì rebase và sinh lại mã l10n. Kiểm bằng `TASKS_DIR=<travel-spec nhánh app/spec/task-135-rd-03-danh-sach>/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-135` (27/12), đối chiếu `git log origin/main --grep "feat(TASK-NNN)"` cùng ngày
**Trạng thái**: Nháp 27/12/2026, `/task-review` vòng 2 **PASS**, chờ Sang duyệt. Vòng 1 NEEDS-FIX (thiếu "Bạn: " ở nhắn riêng, chặn trong nhóm, nhánh RD-39 không làm được, nguồn theo dõi của bản mẫu, dòng Parallel kê sai phiếu đã vào `main`, thanh đáy, ảnh nhóm), đã sửa cả bảy; vòng 2 PASS, một ghi chú về ca nút tạo chuyến đã thêm vào TC-T135-25. Quy trình cỡ L (rule 11): vượt trần 12 file của cỡ M. Lời chốt của Sang 27/12 ở journal `travel-connect/docs/progress/journal/2026-12-27-task-135-rd-03-tro-chuyen.md`. 29/12/2026: Sang chốt nút giữa mở menu làm nhanh, sửa FR-T135-1 và TC-T135-25 (mã ở travel-connect PR #217).

## 1. Mục đích & Phạm vi

Mục "Cộng đồng" ở thanh điều hướng đáy đang mở màn chờ. Phiếu này dựng màn RD-03 thật: danh sách cuộc trò chuyện có bốn thẻ, dòng La Cà ở đầu, tìm theo tên cuộc và nội dung tin, tấm "Nhắn cho ai?" để mở cuộc nhắn riêng.

Staging chưa có API trò chuyện. Màn chạy trên dữ liệu mẫu ở bản dev và staging. **Bản prod vẫn mở màn chờ RD-03**, không chứa dữ liệu mẫu.

**Trong phạm vi:** khung RD-03 (danh sách), RD-03l (nhắn tin mới), RD-03m (tìm tin nhắn), RD-03n (tài khoản mới); cổng `ChatRepository` và bản mẫu; điểm vào từ thanh đáy.

**Ngoài phạm vi:**
- Màn cuộc trò chuyện (RD-03b đến 03k): TASK-136, 137; mở từ danh sách này thì ở TASK-196 (chia lại 30/12/2026). Phiếu này mở màn chờ mã `RD-03b` khi chạm một cuộc, một tin trong kết quả tìm, hay chọn người ở "Nhắn cho ai?".
- Nút "Nhắn tin" ở RD-08 (`openChat`): giữ màn chờ, TASK-136 nối.
- Chấm báo có tin chưa đọc trên mục "Cộng đồng" ở thanh đáy (prototype `app.js` dòng 39, page spec không ghi): ngoài phiếu, §11 A6.
- Đánh dấu đã đọc (§2.9), tắt thông báo (§2.10): làm trong màn cuộc trò chuyện (TASK-136, 137). Danh sách chỉ hiện trạng thái.
- WebSocket, tin mới tự hiện (`realtime.md`): chờ ADR-AP (rule 02). Danh sách tải lại khi mở màn và khi kéo xuống.
- Bản nối API `Remote…`, DTO: phiếu nối backend, khi contract được ký.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-72 (danh sách nhóm chuyến, AC-KP-72.5) · FR-KP-73 (nhắn riêng, AC-KP-73.2) · BR-01 |
| FEATURE-LIST | F-72, F-73 (Could, Cần CR: Sang chốt 27/12 vẫn làm, phiếu CR với khách đi riêng — journal kế hoạch 6 màn) · SCR-EU-03 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-12, R-12.1 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 (đổi repository bằng override) · ADR-AP-01 (bảng feature, có `chat`; rule 03 dòng 5) |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md`; export `rd-03-tro-chuyen.png`, `rd-03-tro-chuyen@states.png`; prototype `spikes/design/man-03.js` (`SCREEN.social`, `find03`, `OVER.new03`) |
| Contract CONSUME | `docs/rd-spec/api-contracts/chat.md` v0.1-draft §1.2, §2.1, §2.2, §3.1, §4 (nháp, chưa có trong `registry.md`) |
| Consumer | Người dùng cuối (EU) |
| Chain | CH-135-tro-chuyen: **135** khung danh sách, cổng `ChatRepository`, bản mẫu · 136 màn cuộc trò chuyện, gửi, trả lời, thả tim, thu hồi, báo cáo, chặn; thay màn chờ `RD-03b` và nối `openChat` · 137 nhóm: bình chọn, @La Cà, gửi kèm, thông tin nhóm |

## 3. Yêu cầu chức năng

- **FR-T135-1 — Mở tab và bốn thẻ.** Chạm "Cộng đồng" ở thanh đáy mở RD-03. Thanh trên: tiêu đề "Trò chuyện", nút "Tìm trong trò chuyện", nút "Nhắn tin mới". Hàng thẻ "Tất cả", "Chưa đọc", "Nhóm", "Tin nhắn". Thẻ "Tất cả" có dòng đầu cố định: ảnh La Cà, "La Cà", "Trợ lý AI của riêng bạn"; chạm mở RD-28. Thẻ khác không có dòng La Cà. Cuộc có tin mới nhất ở trên. Cuộn gần cuối thì tải trang tiếp. Kéo xuống để tải lại. Thanh đáy `AppTabBar` đứng ở mục thứ tư (`index: 3`); chạm mục khác thì `pop` về Trang chủ; nút giữa mở menu làm nhanh tại chỗ, như Trang chủ, Khám phá, Tài khoản (Sang chốt 29/12/2026).
- **FR-T135-2 — Một dòng cuộc trò chuyện.** Nhóm chuyến: ảnh `PlaceImage` theo `title` (bảng tên thành phố sẵn có ở `lib/core/widgets/place_image.dart`; không khớp thì ảnh mặc định), `title`. Nhắn riêng: ảnh người kia (`CommunityAvatar`, không có ảnh thì chữ tắt), `title`. Dòng phụ: nhóm là "{senderName}: {preview}"; nhắn riêng là `preview` khi tin cuối của người kia, "Bạn: {preview}" khi tin cuối của mình. Tin cuối "của người kia" là khi `senderName` trùng `displayName` của người kia trong `participants` (§11 A4b). Bên phải: giờ "HH:mm" nếu tin cuối trong hôm nay, "Hôm qua", hoặc "{ngày} thg {tháng}"; có tin chưa đọc thì chữ đậm và hiện số, `unreadCount` = 99 ghi "99+"; không có tin chưa đọc mà `muted` thì hiện icon trăng. `lastMessage` null thì không hiện dòng đó (§6 quy tắc 3).
- **FR-T135-3 — Lọc theo thẻ.** "Nhóm" gọi cổng với `kind = trip_group`, "Tin nhắn" với `kind = direct`, "Tất cả" không có `kind`. "Chưa đọc" lọc `unreadCount > 0` trên danh sách của "Tất cả" đã tải, cuộn gần cuối thì tải tiếp trang của "Tất cả" (§11 A3). Đổi thẻ không tải lại thẻ đã tải trong lần mở màn này.
- **FR-T135-4 — Tìm (RD-03m).** Nút tìm thay thanh trên bằng nút "Thôi tìm" và ô "Tìm tên hoặc tin nhắn", con trỏ nằm sẵn trong ô. Ngừng gõ 300 ms mới tìm; chuỗi rỗng sau khi bỏ khoảng trắng hai đầu thì không gọi và không hiện gì; tối đa 40 ký tự. Không phân biệt dấu, hoa thường, `d` với `đ` (dùng `bare()` ở `lib/core/utils/format.dart`). Kết quả chia "Cuộc trò chuyện" (khớp tên cuộc, dòng như FR-T135-2) và "Tin nhắn" (khớp nội dung tin; ảnh và tên của cuộc, "{người gửi}: {nội dung}", ngày), tin mới trước. Kết quả của lời tìm cũ về muộn thì bỏ. "Thôi tìm" về danh sách, thẻ đang chọn giữ nguyên.
- **FR-T135-5 — Nhắn tin mới (RD-03l).** Nút "Nhắn tin mới" mở tấm trượt "Nhắn cho ai?": mỗi dòng ảnh, tên, "@{username}", mũi tên phải. Chọn một người thì gọi `openDirect(accountId)` (§2.2), đóng tấm và mở màn chờ `RD-03b`. Lỗi thì giữ tấm mở và báo snackbar.
- **FR-T135-6 — Dữ liệu mẫu chỉ ở dev và staging.** `chatRepositoryProvider` mặc định là `null`. `sampleOverrides` gắn `SampleChatRepository`; chỉ `main_dev.dart` và `main_staging.dart` import tệp này (TASK-125 đã làm). `CommunityNavigator.openChats` mở `ChatListScreen` khi cổng có, ngược lại mở màn chờ `RD-03` như hiện nay.

## 4. Giao diện & Trạng thái

Page spec `rd-03-tro-chuyen.md`, khung RD-03, 03l, 03m, 03n. Màu, chữ, khoảng cách lấy từ token; icon từ `AppIcons`. Component theo MASTER §4: `AppBar`, `BottomNav`, `Tabs`, `SearchField`, `Avatar`, `ListRow`, `BottomSheet`, `StateView`, `Mascot`, `Snackbar`. Dòng cuộc trò chuyện chưa có trong MASTER (page spec mục Component): dựng ở `conversation_row.dart` bằng token, không tự chế màu.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương dạng dòng cuộc trò chuyện; dòng La Cà vẫn hiện ở "Tất cả" |
| Rỗng theo thẻ | "Chưa có cuộc trò chuyện nào" + "Mỗi chuyến đi chung có một nhóm chat. Mời người đi cùng để bắt đầu." · "Bạn đã đọc hết" · "Chưa có nhóm nào" + "Mời người đi cùng, chuyến đó sẽ có nhóm chat." · "Chưa có tin nhắn riêng" + "Chạm nút viết ở trên để nhắn cho một người." — kèm nhân vật chào |
| Tài khoản mới (03n) | Chỉ dòng La Cà và trạng thái rỗng của "Tất cả" |
| Tìm không thấy | "Không tìm thấy", "Thử một tên hoặc từ khác nhé." — kèm nhân vật `oops` |
| Lỗi | `StateView` có Thử lại; ở "Tất cả" dòng La Cà vẫn chạm được |
| Mất mạng | `StateView` mất mạng có Thử lại khi cổng trả `OfflineFailure`. Chế độ "Đang không dùng mạng" của RD-39 ngoài phiếu (§11 A12) |
| Tải trang tiếp lỗi | Dòng Thử lại ở cuối, giữ các dòng đã có |
| Tấm "Nhắn cho ai?" rỗng | Không có dòng nào thì hiện "Chưa có ai để nhắn" (§11 A7) |

- Vùng chạm ≥ 48dp; cỡ chữ 130% ở bề rộng 360 không tràn; tên và tin cuối cắt một dòng có dấu ba chấm.
- Trình đọc màn hình: thẻ đọc là tab đang chọn; số chưa đọc đọc "{n} tin chưa đọc"; icon trăng đọc "Đã tắt thông báo"; dòng đọc gộp tên, tin cuối, giờ.

## 5. Giao diện tích hợp & Dữ liệu

Phiếu **không gọi API**. Cổng `ChatRepository` theo contract nháp để sau này chỉ viết bản `Remote…`:

| Hàm | Contract | Trả về |
|---|---|---|
| `listConversations({kind, limit, offset})` | §2.1 `GET /chat/conversations` | `items: List<Conversation>`, `total` (`pagination`, `api-contracts/README.md` §1.5) |
| `openDirect(accountId)` | §2.2 `POST /chat/direct` | `Conversation` |
| `search(q)` | **Chưa có trong contract** (§11 A1) | `ChatSearchResult { conversations: List<Conversation>, messages: List<ChatSearchHit> }` |
| `contacts()` | **Chưa có trong contract** (§11 A2) | `List<AuthorRef>` |

Request §2.1: `kind` enum tuỳ chọn `trip_group` · `direct` · `limit` integer 1–50, mặc định 30 · `offset` integer. Request §2.2: `accountId` string bắt buộc.

```
Conversation { id: string, kind: trip_group|direct, title: string, tripId: string|null,
               participants: List<AuthorRef>, memberCount: int,
               lastMessage: LastMessage|null, unreadCount: int, muted: bool, latestSyncSeq: int }
LastMessage  { id: string, kind: text|image|place|post|assistant|system, preview: string,
               senderName: string, createdAt: ISO UTC, recalled: bool }
ChatSearchHit { conversation: Conversation, messageId: string, senderName: string,
                text: string, createdAt: ISO UTC }          ← chỉ ở cổng, chưa có trong contract
```

`kind` lạ ở `Conversation` thì bỏ cuộc đó; `LastMessage.kind` lạ không ảnh hưởng vì dòng chỉ hiện `preview` (contract §3.4, README §1.1). `AuthorRef` là lớp đã có ở `community_models.dart`; contract §3.1 ghi `AuthorRef[]` (§11 A5).

**Dữ liệu mẫu** (chép từ prototype `STATE.ct`, đổi tên người sang `mockPeople`): bốn cuộc, thời gian tính theo đồng hồ truyền vào để test cố định được. Vũng Tàu đặt sẵn là đã tắt thông báo để có dòng icon trăng; prototype khởi tạo không cuộc nào tắt, đây là dữ liệu thêm để test. `senderName` của tin mình là "Bạn" (tên của `mockMeId`).

| Mã | Loại | `title` | Người | Tin cuối | Chưa đọc | Tắt thông báo |
|---|---|---|---|---|---|---|
| `c-quoc-huy` | direct | Quốc Huy | Quốc Huy | Quốc Huy, hôm nay 08:30, "Mình thấy lời mời đi Đà Nẵng rồi, để xem lịch làm rồi trả lời nhé" | 1 | không |
| `c-da-nang` | trip_group, `tripId` `my-da-nang` | Đà Nẵng | Bạn, Minh Anh, Quốc Huy, Thu Hà | Minh Anh, hôm nay 08:12, "Ngày cuối mình ghé Sơn Trà nhé, đường đẹp lắm" | 2 | không |
| `c-minh-anh` | direct | Minh Anh | Minh Anh | Bạn, 10/12, "Nhìn ngon quá, đi sớm cho khỏi chờ nhé" | 0 | không |
| `c-vung-tau` | trip_group, `tripId` `sample-vung-tau` | Vũng Tàu | Bạn, Quốc Huy, Thu Hà | Bạn, 8/11, "Nhất trí" | 0 | có |

Bản mẫu giữ toàn bộ tin của từng cuộc theo prototype để `search` tìm được (gồm tin "Chuyến sau rủ thêm Minh Anh nhé" của Thu Hà ở Vũng Tàu). `preview` của tin đặc biệt theo chữ page spec: "Tin nhắn đã thu hồi", "Bình chọn: {câu hỏi}", "Đã gửi một ảnh", "Đã gửi {nơi}", "Đã gửi bài ở {nơi}", "Đã gửi một chuyến đi" (§11 A4). Tìm bỏ qua tin hệ thống, tin thu hồi, tin ảnh. Tin cuối của mỗi cuộc do bản mẫu tính từ danh sách tin, bỏ tin của người mình đang chặn (§6 quy tắc 1).

`contacts()` của bản mẫu: người trong `mockPeople` mà `isFollowing` trả `true` cùng người trong các cuộc mẫu; bỏ chính mình, bỏ người chặn hai chiều, không trùng, xếp theo tên (Sang chốt 27/12). `openDirect` trả cuộc đã có với người đó, chưa có thì tạo cuộc rỗng; cuộc chưa có tin không hiện ở danh sách. `openDirect` với người chặn hai chiều trả `PROFILE_NOT_FOUND`.

Bản mẫu nhận `isBlocked(accountId)` và `isFollowing(accountId)` (cả hai nối `communityInteractionsProvider` trong `sample_overrides.dart`, đọc lúc gọi, không `watch`), `blockedMeIds` (mặc định rỗng), `now` (mặc định `DateTime.now`), `latency`, và danh sách cuộc thay thế để test phân trang — cùng khuôn `SampleSearchRepository`.

## 5b. Data model & Migration

n/a: không lưu trên máy. Cuộc và tin nằm ở máy chủ (contract §3.7); bản mẫu giữ trong bộ nhớ, mất khi tắt app hoặc hết phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Cuộc nhắn riêng với người mình đã chặn hoặc người đã chặn mình không hiện trong danh sách, kết quả tìm và "Nhắn cho ai?" (page spec, contract §1.2, AC-KP-73.2). Nhóm chuyến vẫn hiện; trong nhóm, tin của người **mình** đang chặn coi như ẩn (contract §1.2 `hiddenByBlock`): không dùng làm tin cuối (§2.1), không ra trong kết quả tìm. Người khác chặn mình thì tin của họ trong nhóm vẫn hiện với mình. Màn nghe `hideRevision` của `communityInteractionsProvider`: chặn hoặc bỏ chặn xong thì tải lại thẻ đang chọn từ trang đầu.
2. Nhóm chuyến đi một mình chưa mở chat thì không có trong danh sách (AC-KP-72.5): máy chủ lo; bản mẫu không có cuộc như vậy.
3. Cuộc có `lastMessage` null (vừa mở, chưa có tin) không hiện ở danh sách, theo prototype `all03`.
4. Trang sau có dòng trùng `id` thì bỏ dòng trùng. Đã hết theo `total` thì không gọi thêm.
5. Hết phiên đăng nhập thì bỏ danh sách và kết quả của người trước (`communitySessionProvider`).
6. `preview`, `title`, chữ tìm là dữ liệu cá nhân, không ghi log (contract §2.1, NFR-02).
7. Dòng La Cà mở RD-28 qua `CommunityNavigator.openAssistant`. Lúc code mà TASK-121 đã merge thì mở `AssistantScreen` như Trang chủ; chưa merge thì mở màn chờ `RD-28` như Trang chủ hiện nay. Không import `assistant` từ feature `chat`.
8. Chọn một người trong "Nhắn cho ai?" hai lần liên tiếp chỉ gọi `openDirect` một lần.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Mở nhắn riêng với người đã chặn nhau hoặc không còn | `PROFILE_NOT_FOUND` (404) theo `chat.md` §2.2; `profile.md` gọi là `COMMUNITY_PROFILE_NOT_FOUND` (§11 A11) | theo máy chủ | Giữ tấm, snackbar `messageVi`; tải lại danh sách người |
| Mở nhắn riêng với chính mình | `CHAT_SELF_TARGET` (422) | "Bạn không thể nhắn cho chính mình." · "You can't message yourself." | Không xảy ra vì tấm không có chính mình; nếu máy chủ vẫn trả thì snackbar `messageVi` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | `StateView` có Thử lại; tấm "Nhắn cho ai?" thì snackbar |
| Hết phiên | `UnauthenticatedFailure` | — | Theo luồng hết phiên chung của app |
| Tải trang tiếp lỗi | mọi `Failure` | — | Dòng Thử lại ở cuối danh sách |
| Tìm lỗi | mọi `Failure` | — | `StateView` có Thử lại trong vùng kết quả, giữ chữ đang gõ |

## 8. NFR liên quan

- NFR-02: tên người, tin nhắn, chữ tìm không ghi vào log.
- NFR-10: đủ 4 trạng thái màn hình.
- NFR-11 và rule 04: vùng chạm, cỡ chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T135-1** — WHEN chạm "Cộng đồng" ở bản dev hoặc staging, THE SYSTEM SHALL mở "Trò chuyện" với thẻ "Tất cả", dòng La Cà ở đầu, rồi các cuộc theo tin mới nhất.
- **AC-T135-2** — WHEN chọn thẻ "Chưa đọc", THE SYSTEM SHALL chỉ hiện cuộc có tin chưa đọc, kèm số tin chưa đọc.
- **AC-T135-3** — WHEN gõ "minh anh" trong ô tìm, THE SYSTEM SHALL hiện cuộc "Minh Anh" ở nhóm "Cuộc trò chuyện" và tin có chữ "Minh Anh" ở nhóm "Tin nhắn".
- **AC-T135-4** — WHEN chọn một người trong "Nhắn cho ai?", THE SYSTEM SHALL mở cuộc nhắn riêng với người đó (màn chờ `RD-03b` tới khi có TASK-136).
- **AC-T135-5** — WHILE một người đang bị mình chặn hoặc đang chặn mình, THE SYSTEM SHALL không hiện cuộc nhắn riêng với người đó trong danh sách, kết quả tìm và "Nhắn cho ai?".
- **AC-T135-6** — WHEN tài khoản chưa có cuộc nào, THE SYSTEM SHALL chỉ hiện dòng La Cà và "Chưa có cuộc trò chuyện nào".
- **AC-T135-7** — WHERE bản chạy là prod, THE SYSTEM SHALL mở màn chờ RD-03 và không gắn dữ liệu mẫu.

## 10. Test Cases

Đồng hồ cố định ở 27/12/2026 09:00 giờ máy cho mọi ca có giờ.

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T135-1 | Mở RD-03 với bản mẫu | Thứ tự: "La Cà", "Quốc Huy", "Đà Nẵng", "Minh Anh", "Vũng Tàu" |
| TC-T135-2 | Dòng "Đà Nẵng" và "Quốc Huy" | "Đà Nẵng": "Minh Anh: Ngày cuối mình ghé Sơn Trà nhé, đường đẹp lắm", "08:12", số "2". "Quốc Huy": dòng phụ không có tên người gửi ở trước, "08:30", số "1" |
| TC-T135-3 | Dòng "Minh Anh", "Vũng Tàu" | "Minh Anh": "Bạn: Nhìn ngon quá, đi sớm cho khỏi chờ nhé", "10 thg 12", không có số. "Vũng Tàu" ghi "8 thg 11", có icon trăng đọc "Đã tắt thông báo" |
| TC-T135-4 | Thẻ "Chưa đọc", "Nhóm", "Tin nhắn" | Lần lượt: "Quốc Huy", "Đà Nẵng" · "Đà Nẵng", "Vũng Tàu" · "Quốc Huy", "Minh Anh"; không có dòng La Cà ở cả ba thẻ; cổng nhận `kind` `trip_group` rồi `direct` |
| TC-T135-5 | Cuộc có `unreadCount` = 99; tin cuối hôm qua | "99+"; "Hôm qua" |
| TC-T135-6 | Bản mẫu không có cuộc nào (03n) | Chỉ dòng "La Cà" và "Chưa có cuộc trò chuyện nào"; thẻ "Chưa đọc" ghi "Bạn đã đọc hết"; "Nhóm" ghi "Chưa có nhóm nào"; "Tin nhắn" ghi "Chưa có tin nhắn riêng" |
| TC-T135-7 | Đang tải, mất mạng, lỗi máy chủ, Thử lại | Khung xương; câu mất mạng; câu lỗi; dòng La Cà vẫn chạm được; sau Thử lại có đủ bốn cuộc |
| TC-T135-8 | Bản mẫu 35 cuộc, cuộn tới cuối; lần hai trang hai lỗi rồi Thử lại | Trang đầu 30, tải thêm 5, không trùng, không gọi thêm; lần hai 30 dòng còn nguyên, sau Thử lại đủ 35 |
| TC-T135-9 | Tìm "minh anh" | "Cuộc trò chuyện" có "Minh Anh"; "Tin nhắn" có "Thu Hà: Chuyến sau rủ thêm Minh Anh nhé" ở cuộc "Vũng Tàu" |
| TC-T135-10 | Tìm "SON TRA", "sơn trà" | Hai lần cùng kết quả: tin "Ngày cuối mình ghé Sơn Trà nhé, đường đẹp lắm" ở "Đà Nẵng" |
| TC-T135-11 | Gõ "mi", rồi "minh" trong vòng 300 ms; gõ "   " | Cổng `search` được gọi đúng một lần với "minh"; chuỗi toàn khoảng trắng không gọi |
| TC-T135-12 | Kết quả của "mi" về sau kết quả của "minh" | Màn giữ kết quả của "minh" |
| TC-T135-13 | Tìm "zzzz"; rồi "Thôi tìm" khi đang ở thẻ "Nhóm" | "Không tìm thấy", "Thử một tên hoặc từ khác nhé."; về danh sách, vẫn ở thẻ "Nhóm" |
| TC-T135-14 | Mở "Nhắn cho ai?" ban đầu; rồi theo dõi Nam Phong và mở lại | "Minh Anh", "Quốc Huy", "Thu Hà" kèm "@minhanh", "@quochuy", "@thuha", không có "Bạn"; lần sau có thêm "Nam Phong" |
| TC-T135-15 | Chọn "Thu Hà"; chạm đúp | `openDirect("u-thu-ha")` gọi một lần, tấm đóng, mở màn chờ `RD-03b`; danh sách không thêm dòng "Thu Hà" |
| TC-T135-16 | `openDirect` trả `PROFILE_NOT_FOUND` | Tấm còn mở, snackbar `messageVi` |
| TC-T135-17 | Đang ở danh sách thì chặn Quốc Huy; tìm "quoc huy"; mở "Nhắn cho ai?" | Danh sách tự tải lại, không còn dòng "Quốc Huy", vẫn có "Đà Nẵng"; tìm không có cuộc "Quốc Huy"; tấm không có Quốc Huy |
| TC-T135-18 | `blockedMeIds` có Minh Anh | Không có dòng "Minh Anh" ở danh sách, tìm và tấm; "Đà Nẵng" vẫn có |
| TC-T135-19 | Chạm dòng La Cà; chạm dòng "Đà Nẵng"; chạm một tin trong kết quả tìm | `openAssistant` được gọi; hai lần sau mở màn chờ `RD-03b` |
| TC-T135-20 | `openChats` với `remoteOverrides`; rồi thêm `sampleOverrides` | Màn chờ `RD-03`; rồi `ChatListScreen` |
| TC-T135-21 | Đọc mã `lib/main.dart` và `lib/core/di/data_overrides.dart` | Không import `sample_overrides.dart` |
| TC-T135-22 | Hết phiên đăng nhập | Bản mẫu mới, danh sách tải lại từ đầu; kết quả tìm cũ mất |
| TC-T135-23 | Cỡ chữ 130%, rộng 360, chế độ sáng và tối; danh sách, tìm, tấm | Không tràn; vùng chạm ≥ 48dp |
| TC-T135-24 | Chặn Minh Anh (mình chặn); tìm "son tra" | "Đà Nẵng": "Bạn: Được đó, đi sau bữa tối cho đỡ vội", "Hôm qua"; thứ tự "La Cà", "Quốc Huy", "Đà Nẵng", "Vũng Tàu"; tìm "son tra" ra "Không tìm thấy" |
| TC-T135-25 | Đứng ở RD-03, chạm "Trang chủ" ở thanh đáy; lần sau chạm nút giữa | Thanh đáy chọn mục thứ tư; lần đầu về Trang chủ; lần sau mở menu làm nhanh, vẫn ở RD-03 (Sang chốt 29/12/2026) |

Lớp test: unit và widget, `flutter_test`. TEST_PLAN chưa có SP-* cho RD-03; thêm khi nối backend. Ảnh máy thật các khung 03, 03l, 03m, 03n đặt cạnh export trong PR (rule 08).

## 11. Giả định & Câu hỏi mở

**Phần contract chưa có, gom vào `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-tro-chuyen.md` (Sang duyệt 29/12/2026, đã gửi backend):**

- A1: `chat.md` không có endpoint tìm theo tên cuộc và nội dung tin, page spec RD-03m cần. Sang chốt 27/12 cổng có `search(q)` chạy trên bản mẫu; khi nối cần endpoint mới (đề xuất `GET /chat/search?q=`, trả cuộc và tin khớp).
- A2: page spec "người mình theo dõi và người quen" chưa có nguồn chung. Khi nối: người theo dõi lấy `profile.md` §2.12 (staging có); "người quen" chưa được định nghĩa, Sang chốt khi viết handoff. Bản mẫu theo lời chốt 27/12 (§5).
- A3: §2.1 không lọc được "chưa đọc". Thẻ "Chưa đọc" lọc trên trang "Tất cả" đã tải nên cuộc chưa đọc ở trang sau chỉ hiện khi cuộn tới. Muốn đủ ngay thì §2.1 cần tham số `unread=true`.
- A4: §2.1 ghi máy chủ cắt `preview` thành "[Ảnh]", "[Địa điểm]", "[Bài viết]"; page spec ghi "Tin nhắn đã thu hồi", "Bình chọn: {câu hỏi}", "Đã gửi một ảnh", "Đã gửi {nơi}", "Đã gửi bài ở {nơi}", "Đã gửi một chuyến đi". App hiện `preview` nguyên văn, bản mẫu theo page spec; contract cần sửa theo page spec, vì `LastMessage` không có tên nơi để app tự ghép.
- A4b: `LastMessage` không có mã người gửi, nên app không biết chắc tin cuối có phải của mình để ghi "Bạn: " (export dòng "Minh Anh", prototype `row03`). Tạm suy theo `senderName` so với tên người kia; trùng tên thì sai. Contract cần thêm `senderId` hoặc `fromMe`.
- A5: `chat.md` §3.1 ghi `participants: AuthorRef[]`, còn `profile.md` v0.2 đã bỏ `AuthorRef` thay bằng `ProfileSummary`. App dùng lớp `AuthorRef` sẵn có (cùng các field `accountId`, `displayName`, `username`); `chat.md` cần sửa trước khi ký. `Conversation` không có ảnh bìa nhóm: page spec lấy ảnh từ `GET /trip/trips/{tripId}`; phiếu dùng `PlaceImage` theo `title` (export có ảnh riêng từng thành phố), không gọi thêm API cho từng dòng. Tên chuyến thật như "Đà Nẵng 3 ngày" không khớp bảng nên ra ảnh mặc định; contract cần ảnh bìa nhóm.

**Lệch nhỏ giữa page spec, prototype và contract:**

- A6: chấm báo chưa đọc trên mục "Cộng đồng" ở thanh đáy có trong prototype, không có trong page spec: ngoài phiếu, cần Sang chốt nếu muốn làm.
- A7: page spec không có chữ cho tấm "Nhắn cho ai?" rỗng. Phiếu dùng "Chưa có ai để nhắn"; Sang sửa chữ nếu muốn.
- A8: ô tìm tối đa 40 ký tự theo prototype (`maxlength="40"`); page spec không ghi.
- A9: page spec ghi tên nhóm là "tên thành phố", contract `title` là tên chuyến (vd "Đà Nẵng 3 ngày"). App hiện `title`; bản mẫu đặt tên thành phố.
- A10: page spec còn ghi "phần ngoài FL cần phiếu CR trước khi dựng". Nay đã có F-72, F-73; Sang chốt 27/12/2026 làm màn này, phiếu CR với khách đi riêng (journal kế hoạch 6 màn).
- A11: `chat.md` §2.2 và §4 ghi `PROFILE_NOT_FOUND` (trỏ `profile.md` §4), còn `profile.md` v0.2 theo staging đã đổi thành `COMMUNITY_PROFILE_NOT_FOUND`. Bản mẫu trả `ApiFailure` có mã theo `chat.md`; UX chỉ dựa vào `messageVi` nên không phụ thuộc mã nào thắng. `chat.md` cần sửa trước khi ký.

- A12: page spec ghi chế độ "Đang không dùng mạng" (RD-39) hiện "Phần này cần có mạng". Màn đó nằm ở `lib/features/profile/presentation/offline_screen.dart` và cờ ở `lib/app/offline_state.dart` chỉ là mô phỏng; feature `chat` không import được (rule 03 luật 3). Lối vào "Cộng đồng" trong màn đó đã tự báo cần mạng. Ngoài phiếu; muốn làm thì đưa widget lên `core` ở phiếu riêng.

**Giới hạn đã biết:**

- G1: chưa có WebSocket nên tin mới không tự hiện; kéo xuống hoặc mở lại màn để thấy.
- G2: `chat.md` chưa ký, chưa có trong `registry.md`. Khi nối cần CR contract; gom chung handoff backend của 6 màn.

## 12. Files to Create/Modify

- `lib/features/chat/domain/chat_models.dart` — tạo mới
- `lib/features/chat/domain/chat_repository.dart` — tạo mới
- `lib/features/chat/data/sample_chat_repository.dart` — tạo mới
- `lib/features/chat/state/chat_list_controller.dart` — tạo mới (gồm `chatRepositoryProvider`)
- `lib/features/chat/state/chat_search_controller.dart` — tạo mới
- `lib/features/chat/presentation/chat_list_screen.dart` — tạo mới
- `lib/features/chat/presentation/chat_search_view.dart` — tạo mới
- `lib/features/chat/presentation/widgets/conversation_row.dart` — tạo mới
- `lib/features/chat/presentation/widgets/new_chat_sheet.dart` — tạo mới
- `lib/core/di/sample_overrides.dart` — sửa
- `lib/app/community_navigator.dart` — sửa
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (thêm `openChats`, `openAssistant`)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa (mục thứ tư ở thanh đáy gọi `openChats`)
- `lib/core/design_system/tokens/app_icons.dart` — sửa (icon trăng, icon viết tin)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/chat/sample_chat_repository_test.dart` — tạo mới
- `test/features/chat/chat_list_controller_test.dart` — tạo mới
- `test/features/chat/chat_list_screen_test.dart` — tạo mới
- `test/features/chat/chat_search_test.dart` — tạo mới
- `test/features/chat/new_chat_sheet_test.dart` — tạo mới
- `test/app/sample_overrides_test.dart` — sửa
