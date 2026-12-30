# TASK-136: RD-03 cuộc trò chuyện riêng: mở từ RD-08, đọc, gửi chữ

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì sửa chỗ ghi log và vượt 12 file; 1 màn mới, 4 endpoint, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-135-tro-chuyen (2/7) — TASK-135 danh sách trên dữ liệu mẫu · **TASK-136 cuộc trò chuyện riêng** · TASK-196 danh sách, "Nhắn cho ai?", tìm bằng dữ liệu thật · TASK-197 trả lời, thả tim, thu hồi, sao chép, báo cáo tin · TASK-198 gửi ảnh, nơi đã lưu, tấm Thông tin, tắt thông báo, xoá cuộc · TASK-199 tin đến tức thì qua WebSocket · TASK-137 nhóm chuyến (196 đến 199 và 137 chưa viết phiếu)
**Dependencies**: TASK-111 (blocks, đã vào `main`) — RD-08, nút "Nhắn tin", `ProfileSummaryDto` · TASK-135 (blocks, đã vào `main`) — tính năng `chat`, `sample_overrides.dart` · `chat-api.md` v0.1 §2.2, §2.4, §2.5, §2.8, §3 (contract, backend đã chạy trên staging)
**Parallel**: no — `task-collision.sh` ngày 30/12/2026, chỉ tính phiếu chưa có mã trong `main`: TASK-195 (`debug_log_redactor.dart` và test), TASK-162, 175 (test của redactor), TASK-164 (`sample_overrides.dart` và test), TASK-035 đến 039, 043, 044, 107, 162, 164, 165, 184, 185, 186, 195 (`app_vi.arb` và 2 tệp sinh). Các phiếu này sửa phần khác của file; PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt cách tách chuỗi và ngoại lệ 4 endpoint cho phiếu này ngày 30/12/2026 (§11 A1). Soát phiếu ngày 30/12/2026: lượt một cần sửa 10 điểm, lượt hai còn 4 chỗ câu chữ, đã sửa hết theo đúng cách bản soát nêu: PASS. Quy trình cỡ L (rule 11).

## 1. Mục đích & Phạm vi

Nút "Nhắn tin" ở trang người khác (RD-08) đang mở màn chờ. Backend đã có API nhắn riêng (CR-023), nên phiếu này dựng màn cuộc trò chuyện thật: mở cuộc với một người, xem tin cũ, gửi chữ, gửi lại khi lỗi, nhận tin mới khi màn đang mở, đánh dấu đã đọc.

Chỉ bật ở bản dev và staging. Bản prod giữ màn chờ tới khi chính sách quyền riêng tư có mục tin nhắn (`chat-api.md` §3.5).

**Ngoài phạm vi:**
- Danh sách RD-03, "Nhắn cho ai?", tìm: vẫn chạy dữ liệu mẫu ở dev và staging; chạm một cuộc mẫu vẫn mở màn chờ `RD-03b`. TASK-196 thay.
- Menu khi chạm một tin (thả tim, trả lời, sao chép, báo cáo, thu hồi), hiện tim và dòng trích: TASK-197. Trước phiếu đó không có đường nào trong app tạo ra tim hay tin trả lời.
- Nút "Gửi kèm", thẻ ảnh, thẻ nơi, thẻ bài, nút và tấm "Thông tin", "Tìm trong cuộc này": TASK-198. Chưa làm thì không hiện nút, không để nút bấm mà không có gì xảy ra.
- Tin đến tức thì qua WebSocket: TASK-199 (§11 A2).
- Nhóm chuyến, @La Cà, bình chọn: TASK-137, chờ Backend có thành viên chuyến.
- Lưu tin trên máy, giữ chữ đang gõ sau khi rời màn: không có trong PRD.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-73 (nhắn riêng, AC-KP-73.2 chặn nhau thì không nhắn được) · FR-KP-72 phần chung của cuộc trò chuyện · FR-NN-89, AC-NN-89.2 (tải bù theo `since`, không mất tin, không trùng tin) · R-12.1 · R-12.5 |
| Feature List | F-73 · F-89 (phần tải bù) |
| Userflow | UF-12 |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` (Cuộc trò chuyện, Trạng thái, khung RD-03g) · prototype `travel-connect/spikes/design/man-03.js` (`SCREEN.chat`, `say03`) và `app.css` (`.ms03`, `.bb03`, `.dy03`) |
| Contract | `afp-ecosystem/api-contracts/chat-api.md` v0.1 §1.4, §2.2, §2.4, §2.5, §2.8, §3.1, §3.2, §4 (CASC-E-055). Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-11 · NFR-12 · NFR-13 |
| Consumer | Người dùng cuối (EU) |
| Chain | Xem đầu phiếu. Phiếu này tạo cổng và màn cuộc trò chuyện để 196 (mở từ danh sách), 197, 198, 199 dùng tiếp |

## 3. Yêu cầu chức năng

- **FR-T136-1 — Mở cuộc.** Chạm "Nhắn tin" ở RD-08 thì mở ngay màn cuộc trò chuyện, xin cuộc với người đó rồi tải 30 tin mới nhất. Thanh trên có nút quay lại, ảnh, tên và "@tên người dùng". Bản prod vẫn mở màn chờ RD-03.
- **FR-T136-2 — Xem tin.** Tin cũ ở trên, tin mới ở dưới, mở ra là ở cuối. Tin của mình bên phải, của người kia bên trái. Có dải ngày giữa các tin. Cuộn gần đầu thì tải thêm 30 tin cũ, chỗ đang đọc không nhảy.
- **FR-T136-3 — Gửi chữ.** Ô "Nhắn tin" tối đa 500 ký tự, nút "Gửi" khoá khi ô trống hoặc chỉ có khoảng trắng. Bấm Gửi thì tin hiện ngay ở cuối với trạng thái đang gửi, ô trống lại. Gửi nhiều tin liền nhau thì máy chủ nhận đúng thứ tự bấm.
- **FR-T136-4 — Gửi lỗi.** Tin chưa gửi được ở lại trong màn kèm lý do. Lỗi có thể qua (mất mạng, hết giờ chờ, máy chủ lỗi, gửi quá nhanh) thì có nút "Gửi lại"; gửi lại không tạo tin trùng, kể cả khi lần trước máy chủ đã nhận. Lỗi do chính nội dung hoặc người nhận thì không có nút này.
- **FR-T136-5 — Nhận tin mới và đã đọc.** Khi màn đang mở và app ở trước mặt, tin mới và tin bị thu hồi tự hiện. Đang ở cuối thì tự cuộn theo tin mới; đang đọc tin cũ thì giữ nguyên chỗ. Thấy tin mới nhất thì báo máy chủ đã đọc.
- **FR-T136-6 — Che nội dung trong bảng log.** Bảng log của bản dev và staging không giữ chữ của tin và dòng xem trước, ở cả nội dung gửi lẫn trả về.

## 4. Giao diện & Trạng thái

Theo `rd-03-tro-chuyen.md`, khung RD-03g. Bong bóng: tin mình nền `primary`, chữ `onPrimary`; tin người kia nền `surface`, có bóng; bo `AppRadius.md`, góc dưới phía người gửi của tin cuối một loạt bo `AppRadius.sm / 2`, như bong bóng RD-28 (§11 A8); rộng tối đa 282. Một loạt là các tin liền nhau, cùng người, cùng ngày. Màu, chữ, bo góc, khoảng cách lấy từ token.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải (mở cuộc, tải tin) | Thanh trên có nút quay lại; khung xương vài bong bóng hai bên; ô nhập chưa hiện |
| Rỗng | Ảnh, tên, "Gửi lời chào để bắt đầu."; ô nhập dùng được |
| Có tin | Danh sách tin, ô nhập |
| Lỗi, mất mạng khi mở | `StateView.failure` có "Thử lại" |
| Không mở được (đã chặn nhau, tài khoản không còn, cuộc không còn) | `StateView` với `messageVi` của máy chủ, không có "Thử lại", không nói ai đã chặn ai |
| Tải tin cũ hỏng | Dòng ở đầu danh sách: "Chưa tải được tin cũ." và "Thử lại"; tin đang có giữ nguyên |
| Đang nhận tin mới mà mất mạng | Tin đang có giữ nguyên, không báo lỗi chen vào; có mạng thì tự lấy bù |
| Tin đang gửi | Bong bóng mờ, dòng nhỏ "Đang gửi" |
| Tin chưa gửi được | Dòng nhỏ có icon cảnh báo: "Chưa gửi được" kèm câu lý do nếu máy chủ có trả; "Gửi lại" theo §7 |
| Mình vừa chặn người này | Bỏ tin khỏi màn (AC-KP-71.1); thay ô nhập bằng "Bạn đã chặn {tên}" và nút "Bỏ chặn". Bỏ chặn xong thì tải lại cuộc; bỏ chặn hỏng thì báo lỗi như RD-08 |
| Người kia vừa xoá tài khoản | Tin đang có giữ nguyên; thay ô nhập bằng "Người này không còn dùng ứng dụng." |

- Dải ngày: "Hôm nay", "Hôm qua", "3 thg 12" (`commentDate`); khác năm hiện tại thì "3 thg 12, 2025". Tính theo giờ của máy.
- Tin đã thu hồi: "Tin nhắn đã thu hồi", viền, không nền.
- Tin đang gửi và chưa gửi được luôn nằm dưới cùng, theo thứ tự bấm. Bấm Gửi khi đang đọc tin cũ thì cuộn về cuối.
- Tin ảnh, nơi, bài chưa có thẻ: hiện "Đã gửi một ảnh", "Đã gửi {tên nơi}", "Đã gửi một bài viết", rồi tới chữ kèm theo nếu có. `kind` lạ: "Tin nhắn không hiển thị được ở phiên bản này".
- Chữ của tin hiện nguyên văn, giữ xuống dòng, không đổi thành liên kết.
- Ô nhập giãn tối đa bốn dòng; phím Enter xuống dòng (§11 A8); mở bàn phím thì đang ở cuối vẫn ở cuối.
- Cỡ chữ 130% ở khung 360 không tràn, kể cả khi mở bàn phím. Vùng chạm ít nhất 48.
- Trình đọc màn hình: mỗi tin đọc "{Bạn hoặc tên}: {nội dung}, {giờ}"; tin mới của người kia và "Chưa gửi được" được đọc lên khi hiện ra; nút gửi đọc "Gửi".
- Chuỗi mới qua `app_vi.arb`. Dùng lại `personBlockedTitle`, `personUnblock`, `chatToday`, `chatYesterday`, `chatMe`, `commentDate`.

## 5. Giao diện tích hợp & Dữ liệu

Tất cả cần Bearer. Mọi khoá trong response luôn có mặt, kể cả khi `null`.

| Method · Path | Request | Response |
|---|---|---|
| `POST /api/app/v1/chat/direct` | `accountId`: UUID, bắt buộc. Không gửi `Idempotency-Key` | `201` vừa tạo, `200` đã có: `Conversation` |
| `GET /api/app/v1/chat/conversations/{conversationId}/messages` | Query tuỳ chọn: `before` (seq) **hoặc** `since` (syncSeq), không gửi cả hai; `limit` 1–50, dùng 30 | `200`: `{ messages: ChatMessage[], latestSyncSeq: int, hasMore: bool }`, `seq` tăng dần |
| `POST /api/app/v1/chat/conversations/{conversationId}/messages` | Header `Idempotency-Key` bắt buộc. `clientMessageId`: UUID, bắt buộc · `text`: string, bắt buộc ở phiếu này (contract cho tới 2.000 ký tự, ô nhập giới hạn 500) | `201`: `ChatMessage` |
| `POST /api/app/v1/chat/conversations/{conversationId}/read` | `upToSeq`: int ≥ 0, bắt buộc. Không gửi `Idempotency-Key` | `200`: `{ unreadCount: int }` |

`Conversation` (§3.1), phần dùng:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | UUID | — | Các lời gọi sau |
| `title` | string | — | Tên ở thanh trên |
| `participants` | `ProfileSummary[]` | — | Ảnh, "@tên người dùng" của người kia; rỗng khi đã xoá tài khoản |
| `canSend` | bool | — | `false` thì thay ô nhập. Mở từ RD-08 thì chưa gặp (tài khoản đã xoá trả `404`), dành cho TASK-196 |

`ChatMessage` (§3.2), phần dùng:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | UUID | — | Ghép tin |
| `clientMessageId` | UUID | ✔ | Ghép với tin đang chờ trên máy |
| `seq`, `syncSeq` | int | — | Thứ tự; bản nào `syncSeq` lớn hơn thì giữ |
| `kind` | `text` · `image` · `place` · `post` | — | §4; giá trị lạ không làm hỏng danh sách |
| `isMine` | bool | — | Bên phải, bên trái |
| `text` | string | ✔ | Chữ của tin |
| `place.name` | string | `place` ✔ | "Đã gửi {tên nơi}"; `place` là `null` thì "Đã gửi một địa điểm" |
| `recalled` | bool | — | Tin đã thu hồi |
| `createdAt` | ISO UTC | — | Dải ngày, giờ cho trình đọc màn hình |

Đã đối chiếu mã `travel-backend` `origin/main` `67f9fb9` và `/v3/api-docs` của staging ngày 30/12/2026: 4 route có đủ, hình dạng khớp contract; `text` cắt khoảng trắng hai đầu rồi mới đếm; gửi trong cuộc là đã đọc tới tin đó; kết quả 4xx được giữ theo `Idempotency-Key` và trả lại y nguyên, trừ `429`. Chưa gọi thử bằng tài khoản thật.

Cổng mới `ChatThreadRepository` tách khỏi `ChatRepository` của danh sách mẫu. `null` là bản này chưa có trò chuyện (prod). Lớp có chữ của tin không in nội dung ở `toString`, như `MediaRefDto`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Tin, mốc và chữ đang gõ chỉ sống khi màn đang mở.

## 6. Quy tắc nghiệp vụ & Biên

1. **Mốc bù tin** (contract §1.4): mốc là `latestSyncSeq` của lần tải đầu, rồi thay bằng `latestSyncSeq` của mỗi lần gọi `since`. Không lấy mốc từ trang tin cũ hay từ kết quả gửi.
2. **Ghép tin:** theo `id`; bản có `syncSeq` nhỏ hơn không đè bản lớn hơn. Tin đang gửi hoặc chưa gửi được thì ghép theo `clientMessageId`: máy chủ trả tin đó ở bất kỳ lời gọi nào thì thành đã gửi. Kết quả gửi và kết quả `since` về theo thứ tự nào cũng chỉ còn một tin.
3. **Tin cũ chưa tải tới:** `since` trả cả tin rất cũ vừa đổi. Còn tin cũ chưa tải (`hasMore`) mà tin trả về có `seq` nhỏ hơn tin cũ nhất của đoạn đã tải liền mạch thì không hiện, chỉ giữ riêng để so `syncSeq` khi trang chứa nó về. `before` luôn là `seq` nhỏ nhất của đoạn liền mạch. Không làm vậy thì các tin ở giữa bị mất.
4. **Hỏi tin mới:** controller tự hẹn giờ, đồng hồ và bộ hẹn giờ thay được trong test; không sửa `JobPoller` vì nhịp của nó cố định. Gọi `since` cách 2 giây sau khi lượt trước xong, không gọi chồng. Lỗi thì giãn 4, 8, 16, 30 giây, được lại thì về 2 giây. Đây là cách tạm cho tới TASK-199 (§11 A2); sau đó vẫn giữ `since` để bù khi nối lại.
5. **Khi nào ngừng hỏi và ngừng báo đã đọc:** app ở trạng thái `hidden` hoặc `paused` (kéo thanh thông báo, `inactive`, thì vẫn chạy), có màn khác phủ lên, hoặc rời màn. Trở lại thì gọi ngay.
6. **`409 CHAT_SYNC_TOO_OLD`:** giữ tin đang hiện, tải lại như lần đầu; được thì thay toàn bộ tin và mốc, bỏ phần giữ riêng ở quy tắc 3. Thay toàn bộ tin thì bỏ kết quả của mọi lời gọi tải tin cũ và bù tin đã phát trước đó; kết quả gửi vẫn nhận. Không bỏ thì trang tin cũ về muộn làm mất các tin ở giữa. Tải lại hỏng thì tính là một lượt hỏi lỗi, lượt sau lại tải như lần đầu. Tin đang gửi và chưa gửi được không mất.
7. **Gửi:** cắt khoảng trắng hai đầu trước khi hiện và gửi. Mỗi tin sinh một `clientMessageId` và một `Idempotency-Key`; "Gửi lại" giữ nguyên cả hai. Các tin gửi lần lượt; một tin lỗi không cản tin sau. App ra nền hoặc bị phủ thì hàng gửi vẫn chạy tiếp. Giới hạn 500 đếm theo ký tự người dùng thấy, luôn dưới mức 2.000 của máy chủ với chữ thường.
8. **Đã đọc:** chỉ gọi khi tin **máy chủ** có `seq` lớn nhất đang nhìn thấy, là tin của người kia và lớn hơn lần báo trước. Tin chưa gửi được nằm dưới cùng không cản việc này. Lỗi thì im lặng, báo lại ở lượt hỏi sau.
9. **Chặn** (R-12.1), theo `isBlocked` và `hideRevision` của `communityInteractionsProvider`:
   - `isBlocked` thành `true`: ngừng mọi lời gọi, bỏ kết quả của lời gọi đã phát, bỏ tin và hàng gửi, hiện trạng thái đã chặn.
   - `isBlocked` về `false` (bỏ chặn, hoặc chặn bị hỏng): tải lại từ lời gọi mở cuộc. Cờ đổi trước khi máy chủ ghi xong nên lần này có thể còn `404`; vì vậy lần `hideRevision` tăng đầu tiên sau đó thì tải lại lần nữa, bản sau thay bản trước. Đã có một lần tải được, hoặc đã tải lại lần nữa, thì thôi chờ. Ngoài lúc chờ này, `hideRevision` tăng thì không làm gì, vì nó tăng cả khi ẩn bài, ẩn tác giả hay chặn người khác.
   - Người kia chặn: máy chủ trả `404 CHAT_CONVERSATION_NOT_FOUND`; bỏ tin và hàng gửi, hiện trạng thái không mở được, ngừng hỏi.
10. **Rời màn khi đang gửi:** lời gọi đang chạy vẫn tới máy chủ; tin còn chờ lượt và tin chưa gửi được thì mất. Không hỏi lại.
11. **Hết phiên hoặc đổi tài khoản:** bỏ mọi tin, mốc, chữ đang gõ; kết quả về muộn bị bỏ.
12. **Quyền riêng tư** (contract §1.4 "Log"): app không ghi chữ của tin vào log. Bảng log dev, staging thêm hai khoá `text`, `preview` vào `DebugLogRedactor`, ở mọi tầng của JSON; trong chữ tự do thì che tới hết dòng như `caption`. Khoá `text` cũng che lời hỏi và câu trả lời của La Cà, và đoạn giới thiệu địa điểm: chấp nhận. `title`, `displayName`, `username` vẫn hiện trong bảng log như các màn khác.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Mở cuộc: tài khoản không còn, đã chặn nhau | Trạng thái không mở được |
| `CHAT_SELF_TARGET` (422) · Bạn không thể nhắn cho chính mình. · You can't message yourself. | Mở cuộc với chính mình (RD-08 không có nút này) | Trạng thái không mở được |
| `CHAT_CONVERSATION_NOT_FOUND` (404) · Không tìm thấy cuộc trò chuyện này. · Conversation not found. | Tải, bù, gửi, đã đọc khi hai bên đã chặn nhau | Trạng thái không mở được, trừ khi chính mình đang chặn |
| `CHAT_SYNC_TOO_OLD` (409) · Cần tải lại cuộc trò chuyện. · Reload the conversation. | `since` quá 200 thay đổi hoặc mốc sai | Tự tải lại, không báo |
| `CHAT_RECIPIENT_UNAVAILABLE` (409) · Người này không còn dùng ứng dụng. · This person no longer uses the app. | Gửi khi người kia vừa xoá tài khoản | Tin chưa gửi được, không có "Gửi lại"; thay ô nhập theo §4 |
| `CHAT_MESSAGE_INVALID` (422) · Tin nhắn chưa hợp lệ. Bạn xem lại nhé. · The message isn't valid. | Gửi: chữ có ký tự máy chủ không nhận | Tin chưa gửi được kèm câu này, không có "Gửi lại" vì cùng khoá luôn ra lỗi này |
| `COMMON_RATE_LIMITED` (429) · câu theo `account-api.md` §4.1 | Quá 30 tin trong 60 giây | Tin chưa gửi được, kèm câu của máy chủ; "Gửi lại" dùng cùng khoá |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` (409) · câu theo `account-api.md` §4.1 | Gửi lại khi lần trước còn chạy | Tin chưa gửi được, có "Gửi lại" |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Lúc mở: trạng thái Lỗi. Lúc gửi: tin chưa gửi được, có "Gửi lại". Lúc bù: ngừng hỏi, giữ tin đang có, hỏi lại khi app trở lại trước mặt. Việc đưa về đăng nhập do `app.dart` lo như các màn khác |
| Mất mạng, hết thời gian chờ, 5xx, sai hình dạng dữ liệu | | Lúc mở: Lỗi, Mất mạng ở §4. Lúc gửi: tin chưa gửi được, có "Gửi lại". Lúc bù, đã đọc: im lặng, thử lại theo §6 |
| 4xx còn lại, vd `COMMON_VALIDATION_FAILED` (422) · câu theo `account-api.md` §4.1 | App gửi sai | Lúc mở: trạng thái Lỗi. Lúc gửi: tin chưa gửi được, không có "Gửi lại". Lúc bù, đã đọc: như dòng trên |

## 8. NFR liên quan

NFR-02 và `chat-api.md` §1.4 (không log nội dung tin) · NFR-10 (đủ bốn trạng thái) · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình) · NFR-12 (chuỗi qua tệp ngôn ngữ) · NFR-13 (`Idempotency-Key`, thử lại giữ khoá).

## 9. Acceptance Criteria (EARS)

- **AC-T136-1** — WHEN người dùng chạm "Nhắn tin" ở RD-08 trên bản dev hoặc staging, THE SYSTEM SHALL mở cuộc riêng với đúng người đó và hiện các tin mới nhất từ máy chủ; WHERE bản chạy là prod, THE SYSTEM SHALL mở màn chờ RD-03.
- **AC-T136-2** — WHEN người dùng cuộn gần đầu danh sách và còn tin cũ, THE SYSTEM SHALL tải thêm và giữ nguyên chỗ đang đọc.
- **AC-T136-3** — WHEN người dùng gửi một tin có chữ, THE SYSTEM SHALL hiện tin ngay với trạng thái đang gửi, rồi thay bằng đúng một tin của máy chủ.
- **AC-T136-4** — IF gửi lỗi, THEN THE SYSTEM SHALL giữ tin và báo "Chưa gửi được"; WHERE lỗi thuộc nhóm có "Gửi lại" ở §7, THE SYSTEM SHALL gửi lại với cùng `clientMessageId`, cùng `Idempotency-Key`.
- **AC-T136-5** — WHILE màn đang mở và app ở trước mặt, THE SYSTEM SHALL hỏi máy chủ cách nhau 2 giây khi không lỗi và hiện tin mới, tin bị thu hồi, không mất tin, không trùng tin, kể cả sau khi rớt mạng.
- **AC-T136-6** — WHEN tin mới nhất của người kia đã hiện trên màn, THE SYSTEM SHALL báo máy chủ đã đọc tới tin đó; WHILE app ở nền hoặc màn bị phủ, THE SYSTEM SHALL không hỏi tin mới và không báo đã đọc.
- **AC-T136-7** — IF hai người đã chặn nhau, THEN THE SYSTEM SHALL không cho nhắn và không cho biết ai đã chặn ai, trừ khi chính người dùng là người chặn.
- **AC-T136-8** — WHERE bảng log có mặt (dev, staging), THE SYSTEM SHALL che chữ của tin và dòng xem trước ở nội dung gửi và trả về.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T136-1 | Repository: mở cuộc với `a1`, máy chủ trả `201`; lần sau trả `200` | Cả hai: `POST /api/app/v1/chat/direct` thân `{accountId: a1}`, không có `Idempotency-Key`; đúng `id`, tên, tên người dùng, `canSend` |
| TC-T136-2 | Repository: tải đầu; `before: 31`; `since: 45` | Query lần lượt `limit=30`; `before=31&limit=30`; `since=45` không có `before`; đọc đúng `latestSyncSeq`, `hasMore` |
| TC-T136-3 | Repository: danh sách có tin chữ, ảnh, nơi, bài, `kind` `poll`, tin thu hồi mọi nội dung `null` | Đủ 6 tin, không lỗi; `poll` thành loại không rõ |
| TC-T136-4 | Repository: gửi "Chào bạn" | Thân `{clientMessageId, text}`, header `Idempotency-Key` đúng khoá truyền vào; `read` gửi `{upToSeq: 42}`, không có `Idempotency-Key` |
| TC-T136-5 | Repository: 404, 409, 422, 429 của §7; 500 có và không có envelope; `data` sai hình dạng | Trả đúng `ApiFailure` kèm mã, `messageVi`; các trường hợp sau là lỗi máy chủ, không kèm chữ của tin |
| TC-T136-6 | Controller: tải đầu `latestSyncSeq` 45; tải tin cũ trả 50; gửi tin trả `syncSeq` 46; lượt bù đầu trả 47 | Lượt bù đầu gọi `since=45`, lượt sau `since=47` |
| TC-T136-7 | Controller: gửi, `since` trả tin đó trước, kết quả gửi về sau; rồi ngược lại | Mỗi cách còn đúng một tin, không còn tin chờ |
| TC-T136-8 | Controller: bù trả tin 5 có `recalled` và `syncSeq` 60, rồi trang tin cũ trả tin 5 bản `syncSeq` 40 | Tin 5 vẫn là đã thu hồi |
| TC-T136-9 | Controller: gửi "A" rồi "B" khi "A" chưa xong; "A" mất mạng | "B" chỉ gửi sau khi "A" có kết quả; "A" ở lại dạng chưa gửi được, "B" gửi được |
| TC-T136-10 | Controller: "Gửi lại" sau lỗi mạng, máy chủ trả tin đã nhận lần trước; tin hết giờ chờ, chưa bấm gì mà `since` trả tin cùng `clientMessageId` | Cùng `clientMessageId`, cùng `Idempotency-Key`, còn đúng một tin; trường hợp sau tự thành đã gửi |
| TC-T136-11 | Controller: bù lỗi ba lần rồi được | Khoảng chờ 4, 8, 16 giây, sau đó 2 giây; không có hai lượt chạy cùng lúc; tin đang có không mất |
| TC-T136-12 | Controller: `inactive`; `paused` 60 giây rồi trở lại; màn khác phủ lên rồi đóng; rời màn. Ra nền khi hàng gửi còn hai tin | Vẫn hỏi; không hỏi, trở lại gọi ngay; như ra nền; không gọi nữa. Hai tin vẫn được gửi |
| TC-T136-13 | Controller: bù trả `CHAT_SYNC_TOO_OLD` khi đang có một tin chưa gửi được; lần tải lại hỏng rồi được; một trang tin cũ gọi trước đó về sau khi đã thay | Tin cũ còn hiện trong lúc chờ; tải lại không có `before`, `since`; xong thì thay toàn bộ; tin chưa gửi được còn nguyên; trang về muộn bị bỏ, `before` kế tiếp là tin cũ nhất của bản mới |
| TC-T136-14 | Controller: tin máy chủ cuối là của người kia, `seq` 42, đang nhìn thấy, dưới nó có một tin chưa gửi được; tin cuối là của mình; đang đọc tin cũ | Gọi `read` với 42 đúng một lần; hai trường hợp sau không gọi |
| TC-T136-15 | Controller: mình chặn khi một lượt bù đang chạy và lượt đó về `404`; bỏ chặn, lần tải đầu `404`, `hideRevision` tăng; chặn bị hỏng; người kia chặn (bù trả 404); `hideRevision` tăng khi không có việc bỏ chặn | Vẫn là "đã chặn", không gọi nữa; cuối cùng hiện lại tin; tải lại bình thường; tin bị bỏ, trạng thái không mở được; không tải lại |
| TC-T136-16 | Controller: hết phiên khi đang tải, đang gửi, đang bù | Không còn tin, kết quả về muộn bị bỏ |
| TC-T136-17 | Widget, hôm nay là 30/12/2026: cuộc có tin hôm nay, hôm qua, 3/12/2026, 3/12/2025; có tin thu hồi, tin ảnh, tin nơi "Bà Nà", `kind` lạ | Đang ở cuối; dải ngày "Hôm nay", "Hôm qua", "3 thg 12", "3 thg 12, 2025"; tin mình bên phải; đúng chữ theo §4 |
| TC-T136-18 | Widget: cuộc chưa có tin | Ảnh, tên, "Gửi lời chào để bắt đầu.", ô nhập dùng được |
| TC-T136-19 | Widget: cuộn lên đầu, còn tin cũ; lần tải hỏng rồi "Thử lại" | Chỗ đang đọc không nhảy; dòng "Chưa tải được tin cũ." rồi ra tin |
| TC-T136-20 | Widget: ô trống, "   ", "Chào", dán 600 ký tự | Nút Gửi khoá, khoá, mở; ô giữ 500 ký tự. Bấm Gửi: tin ở cuối, "Đang gửi", ô trống |
| TC-T136-21 | Widget: gửi lỗi 429 kèm câu máy chủ; mất mạng; `CHAT_MESSAGE_INVALID`; đang đọc tin cũ thì gửi | "Chưa gửi được" kèm câu đó, có "Gửi lại"; có "Gửi lại", chạm thì gửi lại; kèm câu của máy chủ, không có "Gửi lại"; cuộn về cuối |
| TC-T136-22 | Widget: tin mới đến khi đang ở cuối; khi đang đọc tin cũ | Tự cuộn xuống; giữ nguyên chỗ |
| TC-T136-23 | Widget: mở cuộc lỗi 500; mất mạng rồi "Thử lại"; 404 | Đúng `StateView`; thử lại ra tin; 404 hiện câu máy chủ, không có "Thử lại", không có ô nhập |
| TC-T136-24 | Widget: mình chặn, chạm "Bỏ chặn" hỏng; người kia xoá tài khoản (gửi trả `CHAT_RECIPIENT_UNAVAILABLE`) | "Bạn đã chặn {tên}" và "Bỏ chặn", không còn tin; báo lỗi, vẫn đã chặn; "Người này không còn dùng ứng dụng.", không có ô nhập, tin cũ còn |
| TC-T136-25 | Widget: khung 360, cỡ chữ 130%, sáng và tối, bàn phím mở, tên dài, một từ dài 200 ký tự | Không lỗi tràn khung; vùng chạm ít nhất 48 |
| TC-T136-26 | Trình đọc màn hình | Tin đọc "{Bạn hoặc tên}: {nội dung}, {giờ}"; "Chưa gửi được" và tin mới là vùng tự đọc; nút đọc "Gửi" |
| TC-T136-27 | Điều hướng: `openChat` khi chỉ có `remoteOverrides`; khi thêm `sampleOverrides` và đè cổng bằng bản giả. Đọc cổng từ `sampleOverrides` | Màn chờ RD-03; màn cuộc trò chuyện với đúng `accountId`; cổng là bản nối máy chủ. Ca test không gọi mạng |
| TC-T136-28 | `DebugLogRedactor`: thân gửi `{"clientMessageId":"c1","text":"Chào"}`; thân trả về có `text`, `replyTo.preview`, `lastMessage.preview`; chữ tự do `text: Chào bạn nhé` | Các giá trị đó thành `***`, dòng cuối không còn chữ nào của tin; `clientMessageId`, `seq` còn nguyên |
| TC-T136-29 | Controller: đang có tin 101 đến 130, còn tin cũ; bù trả tin 45 vừa thu hồi; cuộn lên hai lần (trang 71 đến 100, rồi 41 đến 70), trang chứa tin 45 trả bản `syncSeq` cũ hơn | Tin 45 chưa hiện; lần đầu gọi `before=101`, lần hai gọi `before=71`; khi tới trang đó, tin 45 là đã thu hồi; không thiếu tin nào |
| TC-T136-30 | Controller: bù trả `401`; app ra nền rồi trở lại | Ngừng hỏi, tin đang có còn nguyên; trở lại thì hỏi lại |
| TC-T136-31 | Widget: máy chủ chưa trả lời lúc mở | Khung xương, có nút quay lại, chưa có ô nhập |
| TC-T136-32 | Staging, không token: mở cuộc | Lỗi chưa đăng nhập |
| TC-T136-33 | Staging, có `STAGING_ID_TOKEN` và `STAGING_PEER_ACCOUNT_ID`: mở cuộc, tải, gửi một tin, gửi lại cùng khoá, bù bằng `since`, đánh dấu đã đọc | Mở hai lần ra cùng `id`; gửi hai lần ra cùng tin; `since` có tin đó. Thiếu một trong hai biến thì bỏ qua và ghi lý do |

Smoke: SP-54 (TEST_PLAN), hai tài khoản trên staging.

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 30/12/2026, "duyệt hết"): tách nhắn riêng thành chuỗi phiếu; TASK-136 được **4 endpoint**, hơn trần 3, vì tách riêng "đã đọc" thì mở cuộc xong số chưa đọc vẫn còn. Bản prod giữ màn chờ. Che chữ của tin trong bảng log.
- A2 (Sang chốt 30/12/2026, "tức thì"): tin mới phải đến tức thì. Backend chưa có WebSocket và phía app cần ADR-AP cùng gói `web_socket_channel`, nên phần này là TASK-199, làm khi Backend xong. Trong lúc chờ, phiếu này hỏi lại 2 giây một lần, bằng nhịp app đang hỏi tiến độ tạo lịch (ADR-E03). Đề nghị Backend: `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-tro-chuyen-bo-sung.md`.
- A3 (Sang chốt 30/12/2026): giữ thẻ "Nhóm" ở danh sách (TASK-196); giữ "Hoàn tác" sau thu hồi, báo cáo tin (TASK-197), "Xoá cuộc trò chuyện" (TASK-198) như mockup; phần Backend chưa có thì gửi handoff ở A2.
- A4: design page chưa có chữ cho tin đang gửi, chưa gửi được, tải tin cũ hỏng, người kia đã xoá tài khoản. Phiếu dùng chữ ở §4 và đã ghi vào `rd-03-tro-chuyen.md` cùng PR; Sang sửa chữ nếu muốn.
- A5: ô nhập giữ 500 ký tự theo design page, dù contract cho 2.000.
- A6: chạm ảnh, tên ở thanh trên chưa làm gì cho tới khi có tấm Thông tin (TASK-198).
- A7: `Conversation` trong mã của danh sách mẫu theo contract nháp cũ. Phiếu không sửa để không đụng ca của TASK-135; TASK-196 gộp về một mô hình.
- A8: khác prototype. Bo góc 22 và 6 không có trong thang token (8, 16, 24) nên dùng cách của RD-28. Ô nhập nhiều dòng, Enter xuống dòng theo `Composer` của MASTER, còn prototype là ô một dòng, Enter gửi. Khi mình đã chặn, prototype vẫn để tin cũ; phiếu bỏ tin theo AC-KP-71.1.
- A9: hỏi 2 giây một lần làm bảng log 500 dòng của dev, staging đầy sau khoảng 17 phút mở một cuộc. Chấp nhận tới TASK-199.
- Không ca test cũ nào đổi kỳ vọng. Ca cũ đỏ thì dừng, báo Sang.

## 12. Files to Create/Modify

- `lib/features/chat/domain/chat_thread.dart` — tạo mới (cuộc, tin, trang tin)
- `lib/features/chat/domain/chat_thread_repository.dart` — tạo mới
- `lib/features/chat/data/chat_api.dart` — tạo mới (đường dẫn và 4 lời gọi)
- `lib/features/chat/data/dto/chat_dto.dart` — tạo mới
- `lib/features/chat/data/dto/chat_dto.freezed.dart` — tạo mới (sinh ra)
- `lib/features/chat/data/dto/chat_dto.g.dart` — tạo mới (sinh ra)
- `lib/features/chat/data/remote_chat_thread_repository.dart` — tạo mới
- `lib/features/chat/state/chat_thread_controller.dart` — tạo mới
- `lib/features/chat/presentation/chat_thread_screen.dart` — tạo mới
- `lib/features/chat/presentation/widgets/message_bubble.dart` — tạo mới
- `lib/features/chat/presentation/widgets/message_composer.dart` — tạo mới
- `lib/app/community_navigator.dart` — sửa (`openChat`)
- `lib/core/di/sample_overrides.dart` — sửa (gắn cổng thật, chỉ dev và staging)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che `text`, `preview`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/features/chat/chat_thread_harness.dart` — tạo mới
- `test/features/chat/remote_chat_thread_repository_test.dart` — tạo mới (TC-T136-1 đến 5)
- `test/features/chat/chat_thread_controller_test.dart` — tạo mới (TC-T136-6 đến 16, 29, 30)
- `test/features/chat/chat_thread_screen_test.dart` — tạo mới (TC-T136-17 đến 26, 31)
- `test/app/sample_overrides_test.dart` — sửa (thêm TC-T136-27)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa (thêm TC-T136-28)
- `test/staging/chat_thread_staging_test.dart` — tạo mới (TC-T136-32, 33)

Tài liệu và sổ cập nhật cùng PR mã, không tính vào 24 file: `scripts/dashboard/data.mjs`, `docs/progress/CHECKLIST-TINH-NANG.md`, `docs/progress/BLOCKERS.md` (B-27), journal của phiếu (rule 13).
