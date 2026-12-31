# TASK-197: RD-03 thao tác trên tin nhắn: trả lời, thả tim, thu hồi, sao chép

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn sẵn có, 3 endpoint mới, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-135-tro-chuyen (4/7) — TASK-135 danh sách trên dữ liệu mẫu · TASK-136 cuộc trò chuyện riêng · TASK-196 danh sách, tìm, "Nhắn cho ai?" bằng dữ liệu thật · **TASK-197 trả lời, thả tim, thu hồi, sao chép** · TASK-198 gửi ảnh, nơi đã lưu, tấm Thông tin, tắt thông báo, xoá cuộc · TASK-199 tin đến tức thì qua WebSocket · TASK-137 nhóm chuyến (198 và 137 chưa viết phiếu)
**Dependencies**: TASK-136 (blocks, đã vào `main`) — màn cuộc trò chuyện, `ChatApi`, ghép tin theo `syncSeq` · TASK-234 (blocks, đã vào `main`) — nhóm của chuyến dùng chung màn này · `chat-api.md` v0.3 §1.5, §2.4 đến §2.7, §2.12, §3.1, §3.2, §4 (contract, đã ký, staging có route)
**Parallel**: no — `task-collision.sh` ngày 01/01/2027, chỉ tính phiếu chưa có mã trong `main`: TASK-199, TASK-201 (`lib/features/chat/state/chat_thread_controller.dart`), TASK-165 (`lib/core/design_system/tokens/app_icons.dart`), TASK-035, 036, 038, 039, 094, 107, 162, 165 (ba tệp l10n: `app_vi.arb` và 2 tệp sinh). PR #396 (TASK-187) đang mở cũng sửa ba tệp l10n. Các phiếu sửa phần khác của file; PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang chốt phạm vi ngày 01/01/2027 (§11 A1). `/task-review` PASS ngày 01/01/2027; sau đó thêm hộp thoại hỏi lại khi thu hồi theo lời Sang (§11 A2). Quy trình cỡ L (rule 11).

## 1. Mục đích & Phạm vi

Màn cuộc trò chuyện mới đọc và gửi được chữ. Phiếu này thêm menu khi chạm một tin: thả tim, bỏ tim, trả lời, sao chép, thu hồi tin của mình. Màn cũng hiện số tim và dòng trích của tin trả lời, kể cả khi người kia làm từ máy của họ.

Áp cho cả nhắn riêng và nhóm của chuyến, vì hai loại cuộc dùng chung màn và chung endpoint (`chat-api.md` §1.5). Chỉ có ở bản dev và staging; bản prod vẫn là màn chờ như TASK-136.

**Ngoài phạm vi:**
- "Hoàn tác" sau khi thu hồi, "Báo cáo" một tin: Backend chưa có route (B-27, travel-backend issue #189). Không hiện nút, không để mục bấm mà không có gì xảy ra.
- Gửi ảnh, gửi nơi, thẻ ảnh, thẻ nơi, thẻ bài, tắt thông báo, tấm Thông tin: TASK-198 (J52).
- Tin, tim, thu hồi đến tức thì: TASK-199. Trước đó vẫn theo lượt hỏi 2 giây của TASK-136.
- Chạm dòng trích để nhảy tới tin gốc: việc J53, chưa có phiếu.
- Danh sách người đã thả tim: contract chỉ trả số.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-73 (nhắn riêng) · FR-KP-72 phần trả lời, thả tim, thu hồi; AC-KP-72.3 (báo "Đã thu hồi tin nhắn") · AC-KP-73.2, R-12.1 (chặn nhau) |
| Feature List | F-73 · F-72 (phần dùng chung) |
| Userflow | UF-12 |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` (Cuộc trò chuyện, "Menu khi chạm một tin", Trạng thái, khung RD-03h, RD-03i) · export `specs/afp-design/app/exports/screens/rd-03-tro-chuyen.png`, `rd-03-tro-chuyen@states.png` · prototype `travel-connect/spikes/design/man-03.js` (`OVER.tap03`, `say03`, `SCREEN.chat`) và `app.css` (`.bb03 q`, `.ms03 em`, `.re03`) |
| Contract | `afp-ecosystem/api-contracts/chat-api.md` v0.3 §1.5, §2.4, §2.5, §2.6, §2.7, §2.12, §3.1, §3.2, §4. Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-11 · NFR-12 · NFR-13 |
| Consumer | Người dùng cuối (EU) |
| Chain | CH-135-tro-chuyen: 135 danh sách · 136 cuộc trò chuyện · 196 danh sách thật · **197 thao tác trên tin** · 198 gửi kèm, Thông tin · 199 tức thì · 137 nhóm |

## 3. Yêu cầu chức năng

- **FR-T197-1 — Menu của một tin.** Chạm một tin máy chủ đã nhận thì hiện menu cạnh tin đó: "Thả tim" hoặc "Bỏ tim", "Trả lời", "Sao chép", và "Thu hồi" (chữ đỏ) nếu là tin của mình. Mục nào không làm được thì không hiện (§6 quy tắc 1).
- **FR-T197-2 — Thả tim, bỏ tim.** Chọn xong thì tim đổi ngay trên màn. Máy chủ báo lỗi thì trả lại như cũ và báo lý do. Tin có tim hiện hình tim ở góc dưới bong bóng, từ hai người trở lên thì kèm số.
- **FR-T197-3 — Trả lời một tin.** Chọn "Trả lời" thì trên ô nhập hiện "Trả lời {người}" kèm nội dung tin, có nút "Thôi trả lời", con trỏ nằm sẵn trong ô nhập. Gửi thì tin mới kèm dòng trích tin gốc. Tin trả lời của người khác cũng hiện dòng trích.
- **FR-T197-4 — Thu hồi tin của mình.** Chọn "Thu hồi" thì app hỏi lại bằng hộp thoại; bấm "Thu hồi" trong hộp thoại thì xoá tin ở cả hai phía. Tin thành "Tin nhắn đã thu hồi", app báo "Đã thu hồi tin nhắn". Dòng trích của các tin đã trả lời tin đó cũng đổi thành câu này.
- **FR-T197-5 — Sao chép.** Chọn "Sao chép" thì chữ của tin vào bộ nhớ tạm, app báo "Đã sao chép".

## 4. Giao diện & Trạng thái

Theo `rd-03-tro-chuyen.md`, khung RD-03h, RD-03i. Màu, chữ, bo góc, khoảng cách lấy từ token.

- **Menu:** menu bật ra của Material như RD-10, mỗi mục một icon và một nhãn: tim, dấu trích, hai tờ giấy, thùng rác. Nằm ngay dưới tin, canh theo bên của tin (tin của mình thì sát phải); hết chỗ bên dưới thì tự dời lên trong màn. Bàn phím đang mở thì đóng lại khi menu hiện ra, danh sách dịch theo và menu vẫn bám theo tin. "Thu hồi" dùng màu `error`.
- **Tim:** viên nhỏ nền `surface`, có bóng, hình tim đặc màu `error`, số khi từ 2 trở lên. Nằm đè góc phải dưới của bong bóng, ở cả hai bên, lấn xuống khoảng trống sẵn có giữa hai tin nên chiều cao của dòng không đổi. Không bấm được.
- **Dòng trích:** ở trên cùng trong bong bóng, vạch đứng bên trái, một dòng, dài quá thì cắt: "{người}: {nội dung}". Màu theo chữ của bong bóng, mờ hơn.
- **Thanh trả lời:** giữa danh sách và ô nhập, vạch đứng `primary` bên trái, "Trả lời {người}", dòng dưới là nội dung tin (một dòng), nút X "Thôi trả lời".
- **Hộp thoại thu hồi:** hộp thoại xác nhận chung của app. Tiêu đề "Thu hồi tin nhắn này?", nội dung "Mọi người trong cuộc trò chuyện sẽ không còn thấy tin này. Thu hồi rồi không lấy lại được.", nút "Huỷ" và nút đỏ "Thu hồi". Bấm "Huỷ", chạm ra ngoài hoặc nút quay lại của máy thì đóng, tin giữ nguyên.
- **{người}:** "Bạn" nếu là tin của mình. Nhắn riêng: tên người kia. Nhóm: tên người gửi tin gốc. Người gửi đã xoá tài khoản: "Người dùng đã xoá". Tên trong nhóm tra theo `senderId`: thành viên của nhóm trước, rồi tới người gửi của các tin đang có. Không tra được (vd người đó đã rời nhóm và tin của họ chưa tải tới): dòng trích chỉ hiện nội dung, không có "{người}: ".
- **{nội dung} trong thanh trả lời và tin đang gửi:** chữ của tin nếu có; không thì "Đã gửi một ảnh", "Đã gửi {tên nơi}", "Đã gửi một địa điểm", "Đã gửi một bài viết", hoặc câu của `kind` lạ như TASK-136. Tin máy chủ đã nhận thì dùng `replyTo.preview`.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, rỗng, lỗi, mất mạng lúc mở | Như TASK-136 §4. Chưa có tin thì không có menu, không có thanh trả lời |
| Đang chờ máy chủ nhận tim | Tim đã đổi trên màn, không có dấu hiệu chờ |
| Tim hỏng, mất mạng | Trả lại như cũ, snackbar kèm lý do (§7) |
| Đang hỏi lại trước khi thu hồi | Hộp thoại thu hồi; tin chưa đổi, chưa gọi máy chủ |
| Đang thu hồi | Bong bóng mờ đi như tin đang gửi, chạm không mở menu |
| Thu hồi xong; người kia thu hồi tin của họ | "Tin nhắn đã thu hồi", không tim, không dòng trích. Tin mình vừa thu hồi thì có thêm snackbar "Đã thu hồi tin nhắn", không có "Hoàn tác" (§11 A2) |
| Thu hồi hỏng, mất mạng | Tin trở lại như cũ, snackbar kèm lý do |
| Tin gốc bị thu hồi khi đang trả lời | Thanh trả lời đổi nội dung thành "Tin nhắn đã thu hồi"; vẫn gửi được hoặc bấm "Thôi trả lời" |
| Tin trả lời chưa gửi được | Như TASK-136, giữ dòng trích; "Gửi lại" vẫn là trả lời tin đó |
| Bị chặn, không mở được cuộc, hết phiên | Như TASK-136; bỏ thanh trả lời |
| Người kia đã xoá tài khoản | Không còn ô nhập, không còn thanh trả lời; menu không có "Trả lời", các mục khác vẫn dùng được |

- Snackbar của tim, thu hồi, sao chép hiện ngay trên ô nhập, không che ô nhập và nút Gửi.
- Cỡ chữ 130% ở khung 360 không tràn. Mỗi mục menu và nút "Thôi trả lời" có vùng chạm ít nhất 48.
- Trình đọc màn hình: tin mở được menu là nút, có gợi ý "mở thao tác với tin nhắn". Câu của tin thêm dòng trích và số tim: "{người gửi}: trả lời {người}: {trích}. {nội dung}, {giờ}, {n} lượt thả tim"; phần nào không có thì bỏ. Tin không trích, không tim đọc y như TASK-136. Thanh trả lời là vùng tự đọc khi hiện ra hoặc đổi nội dung.
- Chuỗi mới qua `app_vi.arb`. Dùng lại `chatMe`, `chatDeletedUser`, `chatRecalled`, `chatSentImage`, `chatSentPlace`, `chatSentUnknownPlace`, `chatSentPost`, `chatUnknownKind`, `chatSaid`, và `commentReply` ("Trả lời"), `commentReplyingTo` ("Trả lời {name}"), `commentStopReply` ("Thôi trả lời") của khung bình luận vì cùng chữ, cùng nghĩa. Các chữ còn lại là khoá mới có tiền tố `chat`.

## 5. Giao diện tích hợp & Dữ liệu

Tất cả cần Bearer. Response bọc `{ success, data }`.

| Method · Path | Request | Response `200`/`201` |
|---|---|---|
| `PUT /api/app/v1/chat/conversations/{conversationId}/messages/{messageId}/heart` — **mới** | Không có thân, không có `Idempotency-Key` | `{ heartCount: int, isHeartedByMe: bool }`. Gọi lặp ra như nhau |
| `DELETE /api/app/v1/chat/conversations/{conversationId}/messages/{messageId}/heart` — **mới** | Không có thân | Như trên |
| `DELETE /api/app/v1/chat/conversations/{conversationId}/messages/{messageId}` — **mới** | Không có thân | `ChatMessage` với `recalled = true`, mọi nội dung `null`, không còn tim; `replyTo` vẫn còn nếu tin đó từng trả lời một tin khác. Gọi lại vẫn `200` |
| `POST /api/app/v1/chat/conversations/{conversationId}/messages` — đã nối ở TASK-136 | Thêm `replyToMessageId`: UUID, tuỳ chọn, tin cùng cuộc. Không trả lời tin nào thì không gửi khoá này. `clientMessageId`, `text`, header như cũ | `201`: `ChatMessage` |

`ChatMessage` (§3.2), phần đọc thêm so với TASK-136, dùng cho mọi lời gọi trả tin:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `heartCount` | int | — | Số tim |
| `isHeartedByMe` | bool | — | "Thả tim" hay "Bỏ tim" |
| `replyTo` | object | ✔ | Dòng trích; `null` ⇒ không trả lời tin nào, hoặc tin gốc gửi trước lúc mình vào nhóm |
| `replyTo.messageId` | UUID | — | Tìm tin gốc để đổi dòng trích khi tin gốc bị thu hồi |
| `replyTo.preview` | string | — | Nội dung trích, tối đa 80 ký tự |
| `replyTo.senderId` | UUID | ✔ | Tên người gửi tin gốc; `null` ⇒ đã xoá tài khoản |
| `replyTo.isMine` | bool | — | "Bạn" |
| `replyTo.recalled` | bool | — | "Tin nhắn đã thu hồi" |

Không đọc `replyTo.seq`: chưa có chỗ dùng (J53).

Cuộc nhóm (`POST /api/app/v1/chat/trips/{tripId}/group` §2.12, đã nối ở TASK-234) đọc thêm `participants[]` (§3.1, `accountId` khớp với `replyTo.senderId`, và `displayName`; các thành viên khác) để có tên cho dòng trích.

App không dùng hai số trong response của tim (§6 quy tắc 3). Máy chủ chưa trả `heartCount`, `isHeartedByMe` hoặc `replyTo` thì coi là không có tim, không trích, để dữ liệu cũ vẫn đọc được.

Đã đối chiếu mã `travel-backend` `origin/main` `0e4e8de` và `/v3/api-docs` của staging ngày 01/01/2027: đủ 3 route mới và trường `replyToMessageId`, tên và kiểu trường khớp contract. Một điểm contract không nói rõ: thu hồi xoá nội dung và tim nhưng giữ `reply_to_id`, nên tin đã thu hồi vẫn trả `replyTo` (§6 quy tắc 10). Trả lời một tin đã thu hồi vẫn được nhận. Thu hồi, thả tim đều tăng `syncSeq` của tin đó; tin đã trả lời nó thì không. Chưa gọi thử bằng tài khoản thật.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Tim đang chờ, tin đang thu hồi, tin đang trả lời chỉ sống khi màn đang mở.

## 6. Quy tắc nghiệp vụ & Biên

1. **Mục nào hiện trong menu:**
   - Tin đang gửi, chưa gửi được, đang thu hồi, đã thu hồi, bị ẩn vì chặn (`hiddenByBlock`): không có menu.
   - "Trả lời": chỉ khi còn gửi được trong cuộc.
   - "Sao chép": chỉ khi tin có chữ. Chép đúng `text`, không kèm câu thay thế của ảnh, nơi, bài.
   - "Thu hồi": chỉ tin của mình, lúc nào cũng được.
   - `kind` lạ vẫn có menu theo các luật trên.
2. **Tim hiện ngay:** app giữ ý muốn mới nhất của mỗi tin trong lúc chờ máy chủ; số tim trên màn là số của máy chủ cộng hoặc trừ phần của mình. Đổi ý khi lượt trước chưa xong thì không gọi chồng: chờ lượt đó về rồi gửi ý mới nhất; lượt trước hỏng mà ý đã đổi thì không báo lỗi của lượt đó. Bấm "Thu hồi" trong hộp thoại thì bỏ ý tim đang chờ của tin đó; kết quả tim về sau không đổi tin, không báo gì.
3. **Chốt tim:** máy chủ nhận thì đổi `isHeartedByMe` và cộng, trừ một vào tin đang giữ nếu tin đó chưa phản ánh và chưa thu hồi, giữ nguyên `syncSeq`. Không lấy số trong response, vì lượt bù về trước response có thể đã mang số mới hơn. Lượt bù kế tiếp trả bản đúng của máy chủ.
4. **Thu hồi:** chỉ gọi máy chủ sau khi người dùng bấm "Thu hồi" trong hộp thoại. Chờ máy chủ trả `200` rồi mới đổi tin, ghép theo `id` và `syncSeq` như TASK-136 quy tắc 2. Không đổi mốc bù tin.
5. **Dòng trích theo tin gốc** (contract §2.6): biết một tin đã thu hồi, từ bất kỳ lời gọi nào và kể cả khi tin đó chưa tải tới, thì mọi tin đang giữ có `replyTo.messageId` là tin đó đều trích "Tin nhắn đã thu hồi". Áp cả với tin trả lời đang gửi, chưa gửi được và thanh trả lời.
6. **Trả lời:** mỗi lúc một tin. Chọn tin khác thì thay. Bấm Gửi thì tin gốc đi theo tin đó và thanh trả lời đóng ngay. "Gửi lại" giữ nguyên tin gốc cùng `clientMessageId` và `Idempotency-Key`. Chữ đang gõ không đổi khi chọn hoặc thôi trả lời.
7. **Phiên và chặn:** mở lại cuộc, bị chặn, không mở được, hết phiên thì bỏ tim đang chờ, tin đang thu hồi, thanh trả lời; kết quả về muộn bị bỏ và không báo gì. Rời màn cũng vậy; lệnh đã gửi vẫn tới máy chủ. Thay toàn bộ tin vì `CHAT_SYNC_TOO_OLD` thì giữ cả ba.
8. **Menu và hộp thoại thu hồi đang mở** tính là màn bị phủ như TASK-136 quy tắc 5: ngừng hỏi tin mới, đóng lại thì hỏi ngay. Chọn một mục thì đọc lại tin theo `id` trước khi làm: tin đã thu hồi, đã bị ẩn vì chặn, không còn trong danh sách, hoặc cuộc không còn mở thì đóng menu và không làm gì, kể cả "Sao chép". "Trả lời" khi không còn gửi được cũng vậy. "Thu hồi" đọc lại hai lần: trước khi mở hộp thoại và sau khi bấm "Thu hồi" trong hộp thoại.
9. **Quyền riêng tư:** không ghi chữ của tin vào log. `text`, `preview` đã được che ở bảng log từ TASK-136. App chỉ đưa chữ vào bộ nhớ tạm khi người dùng bấm "Sao chép".
10. **Tin đã thu hồi hoặc bị ẩn vì chặn** không có tim, không có dòng trích, dù máy chủ vẫn trả `replyTo`, `heartCount`, `isHeartedByMe`. Áp cho mọi lời gọi trả tin, cả tin của mình lẫn của người kia.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `CHAT_MESSAGE_NOT_FOUND` (404) · Tin nhắn này không còn. · This message is gone. | Tim, thu hồi: tin không còn hoặc bị ẩn vì chặn trong nhóm | Trả lại như cũ, snackbar câu này |
| `CHAT_MESSAGE_RECALLED` (409) · Tin nhắn này đã được thu hồi. · This message was recalled. | Thả tim khi người kia vừa thu hồi | Trả lại như cũ, snackbar câu này; lượt bù kế tiếp đổi tin |
| `CHAT_NOT_MESSAGE_AUTHOR` (403) · Bạn chỉ thu hồi được tin của mình. · You can only recall your own messages. | Thu hồi tin người khác (menu không có mục này) | Snackbar câu này |
| `CHAT_REPLY_NOT_FOUND` (404) · Tin bạn trả lời không còn. · The message you reply to is gone. | Gửi: tin gốc không còn hoặc của người đã chặn trong nhóm | Tin chưa gửi được kèm câu này, không có "Gửi lại" vì cùng khoá luôn ra lỗi này |
| `CHAT_CONVERSATION_NOT_FOUND` (404) · Không tìm thấy cuộc trò chuyện này. · Conversation not found. | Tim, thu hồi, gửi khi hai bên đã chặn nhau hoặc đã rời nhóm | Trạng thái không mở được như TASK-136, không có snackbar |
| Mất mạng | Tim, thu hồi | Trả lại như cũ, snackbar `stateOfflineMessage` ("Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.") |
| `401 AUTH_*`, `403 ACCOUNT_NOT_REGISTERED`, 4xx còn lại, 5xx, hết thời gian chờ, sai hình dạng dữ liệu | Tim, thu hồi | Trả lại như cũ, snackbar câu của máy chủ, không có thì `communityActionFailed` ("Chưa làm được. Bạn thử lại nhé.") |

Lỗi khi gửi khác các dòng trên: theo TASK-136 §7. Tim và thu hồi không tự thử lại.

## 8. NFR liên quan

NFR-02 và `chat-api.md` §1.4 (không log nội dung tin) · NFR-10 (đủ bốn trạng thái) · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình) · NFR-12 (chuỗi qua tệp ngôn ngữ) · NFR-13 (`Idempotency-Key` khi gửi, gửi lại giữ khoá).

## 9. Acceptance Criteria (EARS)

- AC-T197-1: WHEN người dùng chạm một tin của người khác có chữ, THE SYSTEM SHALL hiện menu "Thả tim", "Trả lời", "Sao chép"; WHEN đó là tin của mình, THE SYSTEM SHALL thêm "Thu hồi" ở cuối. THE SYSTEM SHALL NOT hiện "Báo cáo" hoặc "Hoàn tác".
- AC-T197-2: WHEN tin đang gửi, chưa gửi được, đang thu hồi, đã thu hồi hoặc bị ẩn vì chặn, THE SYSTEM SHALL không mở menu; WHEN tin rơi vào trạng thái đó trong lúc menu đang mở, THE SYSTEM SHALL không làm gì khi người dùng chọn một mục.
- AC-T197-3: WHEN tin không có chữ, THE SYSTEM SHALL không hiện "Sao chép"; WHEN không còn gửi được trong cuộc, THE SYSTEM SHALL không hiện "Trả lời".
- AC-T197-4: WHEN người dùng chọn "Thả tim" hoặc "Bỏ tim", THE SYSTEM SHALL đổi tim trên màn trước khi máy chủ trả lời và gọi đúng `PUT` hoặc `DELETE …/heart`.
- AC-T197-5: IF lời gọi tim hỏng, THEN THE SYSTEM SHALL trả tim về như trước và báo lý do.
- AC-T197-6: WHEN người dùng đổi ý trong lúc lượt tim trước chưa xong, THE SYSTEM SHALL không gọi chồng và gửi ý mới nhất sau khi lượt đó về.
- AC-T197-7: WHEN một tin có `heartCount` là 1, THE SYSTEM SHALL hiện hình tim không kèm số; WHEN từ 2 trở lên, THE SYSTEM SHALL hiện kèm số; WHEN là 0, THE SYSTEM SHALL không hiện gì.
- AC-T197-8: WHEN người dùng chọn "Trả lời", THE SYSTEM SHALL hiện "Trả lời {người}" kèm nội dung tin trên ô nhập và đưa con trỏ vào ô nhập; WHEN bấm "Thôi trả lời", THE SYSTEM SHALL bỏ thanh đó và giữ chữ đang gõ.
- AC-T197-9: WHEN người dùng gửi khi đang trả lời một tin, THE SYSTEM SHALL gửi kèm `replyToMessageId`, hiện dòng trích ngay trên tin đang gửi và đóng thanh trả lời; WHEN không trả lời tin nào, THE SYSTEM SHALL không gửi khoá `replyToMessageId`.
- AC-T197-10: WHEN "Gửi lại" một tin trả lời, THE SYSTEM SHALL giữ nguyên `replyToMessageId`, `clientMessageId` và `Idempotency-Key`.
- AC-T197-11: WHEN máy chủ trả tin có `replyTo` và tin đó chưa thu hồi, không bị ẩn vì chặn, THE SYSTEM SHALL hiện "{người}: {preview}" ở đầu bong bóng.
- AC-T197-12: WHEN người dùng bấm "Thu hồi" trong hộp thoại và máy chủ trả `200`, THE SYSTEM SHALL đổi tin thành "Tin nhắn đã thu hồi", bỏ tim và dòng trích, báo "Đã thu hồi tin nhắn" (AC-KP-72.3); WHEN tin của bất kỳ ai về từ máy chủ với `recalled` là `true`, THE SYSTEM SHALL không hiện tim và dòng trích của tin đó.
- AC-T197-13: IF thu hồi hỏng, THEN THE SYSTEM SHALL giữ tin như cũ và báo lý do.
- AC-T197-14: WHEN app biết một tin đã thu hồi, THE SYSTEM SHALL đổi dòng trích của mọi tin trả lời tin đó thành "Tin nhắn đã thu hồi", kể cả khi tin gốc chưa tải tới.
- AC-T197-15: WHEN người dùng chọn "Sao chép", THE SYSTEM SHALL đưa đúng chữ của tin vào bộ nhớ tạm và báo "Đã sao chép".
- AC-T197-16: WHEN tim hoặc thu hồi trả `CHAT_CONVERSATION_NOT_FOUND`, THE SYSTEM SHALL chuyển sang trạng thái không mở được của TASK-136.
- AC-T197-17: WHEN cuộc bị chặn, mở lại hoặc hết phiên trong lúc chờ máy chủ, THE SYSTEM SHALL bỏ kết quả về muộn và thanh trả lời; WHEN người dùng thu hồi một tin đang chờ tim, THE SYSTEM SHALL bỏ kết quả tim của tin đó.
- AC-T197-18: WHILE cỡ chữ 130% ở khung 360, THE SYSTEM SHALL không tràn khung; mọi mục bấm được có vùng chạm ít nhất 48; tin mở được menu là nút với trình đọc màn hình.
- AC-T197-19: WHEN người dùng chọn "Thu hồi" trong menu, THE SYSTEM SHALL hiện hộp thoại "Thu hồi tin nhắn này?" và chưa gọi máy chủ; WHEN người dùng đóng hộp thoại mà không bấm "Thu hồi", THE SYSTEM SHALL giữ tin nguyên và không gọi máy chủ.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T197-1 | Repository: thả tim, bỏ tim tin `m5` của cuộc `c1`, máy chủ trả `{heartCount: 1, isHeartedByMe: true}` rồi `{0, false}` | `PUT` rồi `DELETE /api/app/v1/chat/conversations/c1/messages/m5/heart`, không có thân, không có `Idempotency-Key`; cả hai là thành công |
| TC-T197-2 | Repository: thu hồi `m5`, máy chủ trả `recalled: true` kèm `replyTo` khác `null`; đọc trang có tin của người kia `recalled: true` hoặc `hiddenByBlock: true`, `replyTo` khác `null`, `heartCount` 2 | `DELETE /api/app/v1/chat/conversations/c1/messages/m5`; cả ba tin đọc ra không tim, không trích |
| TC-T197-3 | Repository: gửi kèm tin gốc `m2`; gửi không kèm | Thân có `replyToMessageId: m2`; thân không có khoá `replyToMessageId` |
| TC-T197-4 | Repository: tin có `heartCount` 3, `isHeartedByMe` `true`, `replyTo` đủ trường; `replyTo` có `senderId` `null`; `replyTo` `null`; thiếu cả ba khoá | Đọc đúng tim và dòng trích; người gửi không rõ; không trích; không tim, không trích, không lỗi. Mở nhóm có hai `participants`: đọc ra hai thành viên |
| TC-T197-5 | Repository: `404 CHAT_MESSAGE_NOT_FOUND`, `409 CHAT_MESSAGE_RECALLED`, `403 CHAT_NOT_MESSAGE_AUTHOR` | `ApiFailure` đúng mã và `messageVi` |
| TC-T197-6 | Controller: thả tim tin có 1 tim của người kia, máy chủ chưa trả lời; rồi trả thành công; rồi lượt bù trả tin đó với 2 tim, `syncSeq` mới | Ngay lúc chọn: 2 tim, của mình; sau khi trả lời vẫn 2; sau lượt bù vẫn 2 |
| TC-T197-7 | Controller: thả tim, lượt bù mang bản đã có tim của mình (2 tim) về trước response | Trước và sau response đều là 2 tim |
| TC-T197-8 | Controller: thả tim mất mạng | Tim về 0, trả lỗi cho màn, tin không đổi |
| TC-T197-9 | Controller: (a) thả tim rồi bỏ tim khi lượt đầu chưa về; lượt đầu thành công; làm lại với lượt đầu hỏng. (b) Thả tim, chưa về thì thu hồi tin đó, rồi lượt tim về thành công hoặc hỏng. (c) Thả tim tin của người kia, lượt bù báo tin đó đã thu hồi, rồi lượt tim về thành công | (a) Chưa về thì chỉ có một lời gọi `PUT`; về rồi mới `DELETE`; cuối cùng không có tim, không báo lỗi của lượt đầu. (b), (c) Tin đã thu hồi không có tim, không trả lỗi tim cho màn |
| TC-T197-10 | Controller: thu hồi tin của mình; `m3` trả lời tin đó, thanh trả lời cũng đang chọn nó | Trong lúc chờ: tin nằm trong danh sách đang thu hồi. Xong: tin là đã thu hồi, trích của `m3` và thanh trả lời là đã thu hồi; mốc bù tin kế tiếp không đổi |
| TC-T197-11 | Controller: thu hồi mất mạng; thu hồi trả `CHAT_CONVERSATION_NOT_FOUND` | Tin như cũ, trả lỗi cho màn; trạng thái không mở được, không trả lỗi |
| TC-T197-12 | Controller: đang có tin 101 đến 130, tin 120 trả lời tin 45 chưa tải; lượt bù trả tin 45 đã thu hồi; sau đó tải trang cũ có tin 80 trả lời tin 45, bản chụp trước lúc thu hồi | Tin 45 chưa hiện, trích của tin 120 là đã thu hồi; trích của tin 80 cũng là đã thu hồi |
| TC-T197-13 | Controller: chọn trả lời `m2`, gửi "Ừ" mất mạng, "Gửi lại"; gửi tiếp "Nữa" | Cả hai lần gửi "Ừ" đều kèm `m2`, cùng `clientMessageId`, cùng khoá; thanh trả lời đóng ngay lần đầu; "Nữa" không kèm |
| TC-T197-14 | Controller: gửi trả lời ra `CHAT_REPLY_NOT_FOUND` | Tin chưa gửi được, không gửi lại được |
| TC-T197-15 | Controller: đang chọn trả lời và một lượt tim, một lượt thu hồi chưa về thì mình chặn người kia; đổi tài khoản | Không còn thanh trả lời; kết quả về muộn bị bỏ, không trả lỗi |
| TC-T197-16 | Controller: bù ra `CHAT_SYNC_TOO_OLD`, tải lại cả trang khi đang trả lời `m2` | Vẫn đang trả lời `m2` |
| TC-T197-17 | Widget: chạm tin của người kia; tin của mình; tin ảnh không chữ; tin đã thu hồi; tin ẩn vì chặn; tin đang gửi; tin chưa gửi được | Ba mục; bốn mục, "Thu hồi" cuối cùng; không có "Sao chép"; bốn trường hợp sau không có menu. Không nơi nào có "Báo cáo". Mở menu của tin người kia, tin đó bị thu hồi, rồi chọn "Sao chép", "Trả lời", "Thả tim": bộ nhớ tạm không đổi, không thanh trả lời, không lời gọi, không snackbar |
| TC-T197-18 | Widget: cuộc với người đã xoá tài khoản, chạm tin của họ và tin của mình | Không có "Trả lời"; "Thả tim", "Sao chép", "Thu hồi" vẫn có |
| TC-T197-19 | Widget: thả tim, mở lại menu, bỏ tim; tin có 1 và 3 tim từ máy chủ | Hình tim hiện ngay; menu có "Bỏ tim"; hết tim thì mất hình; 1 tim không có số, 3 tim có "3". Vị trí các tin khác không đổi |
| TC-T197-20 | Widget: thả tim hỏng `CHAT_MESSAGE_RECALLED`; mất mạng | Hết hình tim, snackbar "Tin nhắn này đã được thu hồi."; snackbar báo mất mạng. Snackbar nằm trên ô nhập |
| TC-T197-21 | Widget: đang gõ "Chào", chọn "Trả lời" tin "Đi không?" của Minh Anh, rồi "Thôi trả lời"; trả lời tin của mình; trả lời tin nơi "Bà Nà" | "Trả lời Minh Anh" và "Đi không?", ô nhập có con trỏ; bỏ thì chữ "Chào" còn nguyên; "Trả lời Bạn"; "Đã gửi Bà Nà" |
| TC-T197-22 | Widget: gửi trả lời khi máy chủ chưa trả lời, rồi trả tin có `replyTo` | Bong bóng đang gửi có "Minh Anh: Đi không?", thanh trả lời đã đóng; xong vẫn đúng một dòng trích |
| TC-T197-23 | Widget: tin trích tin của mình, của người kia, của người đã xoá; trong nhóm: thành viên chưa có tin nào trong phần đã tải, người đã rời nhóm nhưng có tin đang hiện, người đã rời và không có tin nào; tin gốc đã thu hồi | "Bạn: …", "Minh Anh: …", "Người dùng đã xoá: …"; "Hà Trần: …", "Quang: …", chỉ có nội dung; "…: Tin nhắn đã thu hồi" |
| TC-T197-24 | Widget: thu hồi tin của mình, bấm "Thu hồi" trong hộp thoại, máy chủ chưa trả lời, rồi xong; hỏng | Bong bóng mờ, chạm không mở menu; "Tin nhắn đã thu hồi" và snackbar "Đã thu hồi tin nhắn" không có "Hoàn tác"; tin như cũ và snackbar lý do |
| TC-T197-25 | Widget: sao chép tin nơi "Bà Nà" kèm chữ "Đi không?" | Bộ nhớ tạm là "Đi không?", snackbar "Đã sao chép" |
| TC-T197-26 | Widget: khung 360, cỡ chữ 130%, sáng và tối: tin trích dài, tin 12 tim, thanh trả lời tên dài, mở menu ở tin cuối, mở hộp thoại thu hồi | Không lỗi tràn khung; vùng chạm ít nhất 48; menu nằm trọn trong màn. Chạm một tin giữa màn khi bàn phím đang mở (`viewInsets`), bàn phím đóng lúc menu hiện: menu vẫn sát dưới tin |
| TC-T197-27 | Trình đọc màn hình: tin thường; tin có trích và 2 tim; tin đã thu hồi | "Minh Anh: Đi không?, 08:05" và là nút; câu có dòng trích và "2 lượt thả tim"; không phải nút. Gợi ý của tin là "mở thao tác với tin nhắn"; thanh trả lời là vùng tự đọc |
| TC-T197-28 | Staging, có `STAGING_ID_TOKEN` và `STAGING_PEER_ACCOUNT_ID`: gửi một tin, trả lời tin đó, thả tim, bỏ tim, thu hồi tin đầu rồi thu hồi tin trả lời, bù bằng `since` | Tin trả lời có `replyTo` là tin đầu; lượt bù thấy tim đúng từng bước; tin đầu là đã thu hồi; tin trả lời sau khi thu hồi đọc ra không trích. Thiếu một trong hai biến thì bỏ qua và ghi lý do |
| TC-T197-29 | Widget: chọn "Thu hồi" trong menu; bấm "Huỷ"; làm lại rồi chạm ra ngoài; làm lại, tin bị thu hồi từ máy khác khi hộp thoại đang mở, rồi bấm "Thu hồi" | Hộp thoại "Thu hồi tin nhắn này?" có "Huỷ" và "Thu hồi"; cả ba lần không có lời gọi thu hồi, không snackbar; hai lần đầu tin giữ nguyên |

Smoke: SP-76 (TEST_PLAN), hai tài khoản trên staging.

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 01/01/2027): một phiếu cho trả lời, thả tim, bỏ tim, thu hồi, sao chép; không làm hoàn tác thu hồi, báo cáo tin (chờ Backend), gửi ảnh, nơi, tắt thông báo (TASK-198), tin tức thì (TASK-199). Ba endpoint mới, đúng trần; `POST …/messages` đã nối từ trước, chỉ thêm một trường.
- A2 (Sang chốt 01/01/2027, sau `/task-review`): thêm hộp thoại hỏi lại trước khi thu hồi. Design không có hộp thoại vì có "Hoàn tác" ngay sau khi thu hồi, nhưng Backend chưa có route hoàn tác, mà thu hồi là xoá hẳn chữ ở cả hai phía. Backend có route thì xem lại việc bỏ hộp thoại.
- A3: design page chưa có chữ cho lúc tim hoặc thu hồi hỏng, đang thu hồi, tin gốc bị thu hồi khi đang trả lời. Phiếu dùng chữ ở §4, §7 và ghi vào `rd-03-tro-chuyen.md` cùng PR.
- A4: design ghi menu mở khi chạm một tin. Giữ đúng vậy, không thêm chạm giữ.
- A5: `replyTo` chỉ có `senderId`, không có tên. Nhóm lấy tên từ `participants` lúc mở cuộc rồi từ các tin đang có. Người vào nhóm sau lúc mở cuộc có tên ngay khi tin của họ về. Người đã rời nhóm và không còn tin nào trong phần đã tải thì dòng trích không có tên.
- A6: khác prototype. Menu dùng menu của Material như RD-10 thay cho các viên nổi rời; bong bóng không lấy bo góc 22, 6 vì theo TASK-136 A8.
- Không ca test cũ nào đổi kỳ vọng. Ca cũ đỏ thì dừng, báo Sang.

## 12. Files to Create/Modify

- `lib/features/chat/domain/chat_thread.dart` — sửa (tim, dòng trích, thành viên nhóm)
- `lib/features/chat/domain/chat_thread_repository.dart` — sửa (tim, thu hồi, gửi kèm tin gốc)
- `lib/features/chat/data/chat_api.dart` — sửa (3 lời gọi, `replyToMessageId`)
- `lib/features/chat/data/dto/chat_dto.dart` — sửa
- `lib/features/chat/data/dto/chat_dto.freezed.dart` — sửa (sinh ra)
- `lib/features/chat/data/dto/chat_dto.g.dart` — sửa (sinh ra)
- `lib/features/chat/data/remote_chat_thread_repository.dart` — sửa
- `lib/features/chat/state/chat_thread_controller.dart` — sửa
- `lib/features/chat/presentation/chat_thread_screen.dart` — sửa
- `lib/features/chat/presentation/widgets/message_bubble.dart` — sửa (dòng trích, tim, chạm)
- `lib/features/chat/presentation/widgets/message_composer.dart` — sửa (nhận `FocusNode`)
- `lib/features/chat/presentation/widgets/message_menu.dart` — tạo mới
- `lib/features/chat/presentation/widgets/reply_bar.dart` — tạo mới
- `lib/core/design_system/tokens/app_icons.dart` — sửa (icon trích dẫn của Phosphor)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/features/chat/chat_thread_harness.dart` — sửa (máy chủ giả có tim, thu hồi, trả lời)
- `test/features/chat/remote_chat_thread_repository_test.dart` — sửa (thêm TC-T197-1 đến 5)
- `test/features/chat/message_actions_controller_test.dart` — tạo mới (TC-T197-6 đến 16)
- `test/features/chat/message_actions_screen_test.dart` — tạo mới (TC-T197-17 đến 27, 29)
- `test/staging/chat_thread_staging_test.dart` — sửa (thêm TC-T197-28)

Tài liệu và sổ cập nhật cùng PR mã, không tính vào 22 file: `scripts/dashboard/data.mjs`, `docs/progress/CHECKLIST-TINH-NANG.md`, `docs/progress/BLOCKERS.md` (B-27), journal của phiếu (rule 13).
