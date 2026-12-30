# TASK-196: RD-03 danh sách trò chuyện, tìm, "Nhắn cho ai?" bằng dữ liệu thật

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì sửa chỗ ghi log và vượt 12 file; 1 màn sẵn có, 3 endpoint mới, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-135-tro-chuyen (3/7) — TASK-135 danh sách trên dữ liệu mẫu · TASK-136 cuộc trò chuyện riêng · **TASK-196 danh sách, tìm, "Nhắn cho ai?" bằng dữ liệu thật** · TASK-197 trả lời, thả tim, thu hồi, sao chép, báo cáo tin · TASK-198 gửi ảnh, nơi đã lưu, tấm Thông tin, tắt thông báo, xoá cuộc · TASK-199 tin đến tức thì qua WebSocket · TASK-137 nhóm chuyến (197 đến 199 và 137 chưa viết phiếu)
**Dependencies**: TASK-135 (blocks, đã vào `main`) — màn danh sách, cổng `ChatRepository`, bản mẫu · TASK-136 (blocks, đã vào `main`) — màn cuộc trò chuyện, `ChatApi`, `ConversationDto` · `chat-api.md` v0.1 §2.1, §2.2, §2.3, §2.10, §3.1, §3.4 (contract, backend đã chạy trên staging)
**Parallel**: no — `task-collision.sh` ngày 31/12/2026, chỉ tính phiếu chưa có mã trong `main`: TASK-190 (`lib/core/debug_log/logger/debug_log_redactor.dart`), TASK-164 (`lib/core/di/sample_overrides.dart`, `test/app/sample_overrides_test.dart`). Các phiếu này sửa phần khác của file; PR vào sau thì gộp `main`. Tệp của tính năng `chat` chỉ trùng TASK-135, 136, 187, đều đã vào `main`; TASK-195 vào `main` cùng ngày
**Trạng thái**: Sang chốt cách làm ngày 31/12/2026 (§11 A1 đến A3). `/task-review` độc lập cùng ngày: lượt một NEEDS-FIX bảy điểm, đã sửa hết; lượt hai **PASS**, bốn góp ý câu chữ đã sửa theo. Quy trình cỡ L (rule 11).

## 1. Mục đích & Phạm vi

Màn Trò chuyện (RD-03) ở bản dev và staging đang hiện bốn cuộc mẫu. Người dùng nhắn tin thật từ trang người khác (TASK-136) rồi mở Trò chuyện thì không thấy cuộc đó. Phiếu này nối danh sách, tìm và tấm "Nhắn cho ai?" với máy chủ, mở được cuộc thật từ cả ba chỗ, và gỡ dữ liệu mẫu khỏi app.

Chỉ bật ở bản dev và staging. Bản prod giữ màn chờ tới khi chính sách quyền riêng tư có mục tin nhắn (`chat-api.md` §3.5, TASK-136).

**Ngoài phạm vi:**
- Nhảy tới đúng tin khi chạm một tin trong kết quả tìm, tô sáng tin đó: phiếu sau (§11 A2). Phiếu này mở cuộc ở tin mới nhất.
- Danh sách tự đổi khi có tin mới lúc đang mở: TASK-199. Phiếu này tải lại khi trở lại màn, khi app trở lại trước mặt và khi kéo xuống.
- Nội dung thẻ "Nhóm": TASK-137. Thẻ vẫn giữ (Sang chốt 30/12/2026, TASK-136 §11 A3).
- Tắt thông báo, xoá cuộc: TASK-198. Danh sách chỉ hiện icon đã tắt.
- Chấm báo chưa đọc ở mục "Cộng đồng" của thanh đáy: TASK-135 §11 A6, chưa chốt.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-73 (nhắn riêng, AC-KP-73.2 chặn nhau) · FR-KP-72 (danh sách cuộc) · R-12.1 |
| Feature List | F-73 · F-72 (thẻ "Nhóm") |
| Userflow | UF-12 |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` khung RD-03, 03l, 03m, 03n; export `rd-03-tro-chuyen.png`, `rd-03-tro-chuyen@states.png` · prototype `travel-connect/spikes/design/man-03.js`. Giao diện đã dựng ở TASK-135, không đổi |
| Contract | `afp-ecosystem/api-contracts/chat-api.md` v0.1 §1.2, §1.4, §2.1, §2.2, §2.3, §2.10, §3.1, §3.4, §4 (CASC-E-055). Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |
| Chain | Xem đầu phiếu. 135 dựng màn, 136 dựng cuộc; phiếu này nối hai màn bằng dữ liệu thật để 197, 198, 199 làm tiếp |

## 3. Yêu cầu chức năng

- **FR-T196-1 — Danh sách thật.** Thẻ "Tất cả" hiện các cuộc của tài khoản từ máy chủ, tin mới nhất trước, mỗi lần 30 cuộc, cuộn gần cuối thì tải tiếp. Dòng phụ là tin cuối; tin cuối của mình thì có "Bạn: " phía trước. "Chưa đọc" lọc trên danh sách đã tải như TASK-135. "Nhóm" hiện trạng thái rỗng sẵn có, không gọi máy chủ.
- **FR-T196-2 — Mở cuộc từ danh sách.** Chạm một cuộc thì mở màn cuộc trò chuyện (TASK-136) với đúng cuộc đó. Cuộc với người đã xoá tài khoản vẫn mở được để đọc, chân màn ghi "Người này không còn dùng ứng dụng.".
- **FR-T196-3 — Danh sách mới lại khi trở về.** Đóng cuộc trò chuyện, đóng màn khác nằm trên, hoặc app trở lại trước mặt thì danh sách lấy lại từ máy chủ mà không nháy khung xương, không mất chỗ đang cuộn. Lấy lại hỏng thì giữ danh sách đang có, không báo lỗi.
- **FR-T196-4 — Tìm thật.** Gõ từ 2 ký tự trở lên thì tìm trên máy chủ theo tên người và chữ của tin. Chạm một cuộc hay một tin đều mở cuộc đó, ở tin mới nhất.
- **FR-T196-5 — "Nhắn cho ai?" thật.** Tấm liệt kê người đang theo dõi, người theo dõi mình và người đã nhắn tin, theo thứ tự máy chủ, cuộn gần cuối thì tải tiếp. Chọn một người thì mở cuộc với người đó.
- **FR-T196-6 — Gỡ dữ liệu mẫu, che từ khoá.** App không còn bản mẫu trò chuyện. Bảng log của dev và staging che từ khoá tìm.

## 4. Giao diện & Trạng thái

Không đổi bố cục, chữ, màu của TASK-135. Không thêm chuỗi mới.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải lần đầu | Khung xương; dòng La Cà vẫn chạm được |
| Lấy lại khi trở về | Danh sách cũ đứng yên tới khi có bản mới |
| Rỗng theo thẻ, tìm không thấy | Như TASK-135 §4 |
| Tìm, mới gõ 1 ký tự | Trống, như chưa gõ |
| Lỗi, mất mạng | `StateView.failure` có "Thử lại"; dòng La Cà vẫn chạm được |
| Tải trang tiếp hỏng | Giữ các dòng đã có. Danh sách: câu sẵn có và "Thử lại" ở cuối. Tấm chọn người: chỉ nút "Thử lại", vì câu sẵn có nói về cuộc trò chuyện |
| Tấm chọn người rỗng, lỗi | "Chưa có ai để nhắn"; `StateView.failure` trong tấm |
| Cuộc với người đã xoá tài khoản | Tên "Người dùng đã xoá" do máy chủ trả, ảnh là chữ tắt |
| Tin tìm được mà chưa biết người kia (§6 quy tắc 5) | Ảnh là chữ tắt của tên cuộc |

Vùng chạm ít nhất 48, cỡ chữ 130% ở khung 360 không tràn, nhãn cho trình đọc màn hình: giữ như TASK-135.

## 5. Giao diện tích hợp & Dữ liệu

Tất cả cần Bearer. Response bọc `{ success, data, pagination, error }`; mọi khoá luôn có mặt, kể cả khi `null`.

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/chat/conversations` | `limit` 1–50, gửi 30, lấy lại thì tới 50 (§6 quy tắc 3) · `offset`. Không gửi `unread` (§11 A4) | `data: Conversation[]`, `pagination.total` |
| `GET /api/app/v1/chat/contacts` | `limit` 1–50, gửi 50 · `offset`. Không gửi `q` (§11 A6) | `data: ProfileSummary[]`, `pagination.total` |
| `GET /api/app/v1/chat/search` | `q` bắt buộc, 2–100 ký tự sau khi cắt khoảng trắng; ô tìm giữ 40 · `limit` 1–50 cho từng danh sách, gửi 50 | `data: { conversations: Conversation[], messages: MessageHit[] }` |
| `POST /api/app/v1/chat/direct` (đã có ở TASK-136) | `accountId`: UUID, bắt buộc. Không gửi `Idempotency-Key` | `200` hoặc `201`: `Conversation` |

`Conversation` (§3.1), phần dùng:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | UUID | — | Mở cuộc, bỏ dòng trùng |
| `kind` | `direct` | — | Giá trị lạ thì bỏ cuộc đó (contract §1.2) |
| `title` | string | — | Tên |
| `participants` | `ProfileSummary[]` | — | Ảnh, tên người dùng, `accountId` của người kia; `[]` khi đã xoá tài khoản |
| `lastMessage` | `LastMessage` | ✔ | `preview`, `isMine`, `createdAt`; `null` thì không hiện dòng |
| `unreadCount` | int | — | Số chưa đọc; 99 ghi "99+" |
| `isMuted` | bool | — | Icon trăng |
| `canSend` | bool | — | `false` thì thay ô nhập ở màn cuộc trò chuyện |

`MessageHit` (§3.4), phần dùng: `conversationId`, `conversationTitle`, `messageId`, `preview`, `isMine`, `createdAt`; không trường nào `null`.
`ProfileSummary` (`community-api.md` v0.3): `accountId`, `displayName`, `username`, `avatar`, dùng `ProfileSummaryDto` sẵn có.

Đã đối chiếu `/v3/api-docs` của staging ngày 31/12/2026: có đủ các route trên, `Conversation`, `LastMessage`, `MessageHit` khớp contract. Chưa gọi thử bằng tài khoản thật.

**Mô hình trong mã** (gộp theo TASK-136 §11 A7): `Conversation` theo contract, đổi được thành `ChatThread` cho màn cuộc trò chuyện. Bỏ các trường không nơi nào đọc (`LastMessage.id`, `kind`, `recalled`, `Conversation.latestSyncSeq`). `ConversationDto` giờ có `preview` nên tắt `toString` tự sinh, như các DTO tin. Giữ `tripId`, `memberCount`, `LastMessage.senderName` cho dòng nhóm của TASK-137; bản nối máy chủ không điền.

**Màn cuộc trò chuyện** nhận một trong hai: `accountId` (từ RD-08, như cũ) hoặc cuộc đã có (từ danh sách, tìm, tấm chọn người). Có sẵn cuộc thì bỏ bước `POST /chat/direct`, tải tin luôn.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách, kết quả tìm chỉ sống khi màn đang mở.

## 6. Quy tắc nghiệp vụ & Biên

1. **Cuộc không hiện:** `kind` lạ và cuộc chưa có tin. Vị trí của trang tiếp tính theo số dòng máy chủ trả, kể cả dòng bị bỏ; trang có mọi dòng bị bỏ chưa phải là hết. Chỉ hết khi đủ tổng hoặc máy chủ trả 0 dòng.
2. **Thẻ "Nhóm":** `chat-api.md` v0.1 không có nhóm nên bản nối máy chủ trả rỗng, không gọi mạng. Dòng nhóm (chỉ còn trong test) vẫn mở màn chờ `RD-03b`.
3. **Lấy lại khi trở về:** gọi khi màn danh sách lại là màn trên cùng (đóng cuộc, đóng tấm chọn người, đóng màn khác), và khi app từ nền trở lại lúc màn đang ở trên cùng. Kéo thanh thông báo xuống rồi thả lên thì không gọi. Kéo xuống để tải lại dùng cùng cách, chỉ khác là hỏng thì báo snackbar.
   - Tải lại từ đầu đúng số dòng đã tải (tối thiểu một trang 30 dòng, mỗi lời gọi tối đa 50), xong hết mới thay toàn bộ danh sách, tổng và vị trí trang tiếp. Cần nhiều lời gọi thì bỏ dòng trùng `id`, dừng khi đủ số dòng, đủ tổng hoặc máy chủ trả 0 dòng. Không ghép bản mới với bản cũ, nên cuộc vừa mất không còn sót lại.
   - Danh sách của thẻ khác bỏ đi, chọn lại thì tải lại.
   - Lúc đang lấy lại thì không tải trang tiếp; trang tiếp đang tải dở bị bỏ. Lấy lại xong hoặc hỏng đều phải báo cho màn dựng lại, để trang tiếp tải được như thường, không kẹt ở vòng quay.
   - Có danh sách rồi mà hỏng: giữ nguyên. Chưa có danh sách (đang tải lần đầu, đang báo lỗi) mà hỏng: hiện trạng thái Lỗi, không kẹt ở khung xương.
4. **Trở về lúc đang tìm:** lấy lại cả danh sách nằm dưới lẫn kết quả của chữ đang tìm; giữ kết quả cũ tới khi có bản mới, hỏng thì giữ kết quả cũ. "Thôi tìm" thì danh sách đã mới.
5. **Người kia của một tin tìm được:** `MessageHit` không có người kia. Cuộc có trong `conversations` của cùng kết quả, hoặc trong danh sách đã tải, thì lấy người, ảnh, `canSend` từ đó. Không có thì mở bằng `conversationId` và tên; người kia đã xoá tài khoản thì lần gửi đầu máy chủ trả `CHAT_RECIPIENT_UNAVAILABLE` và màn hiện đúng câu của TASK-136 (§11 A5).
6. **Chặn** (R-12.1): máy chủ đã bỏ người chặn nhau khỏi danh sách, tìm, người để nhắn. Chặn hoặc bỏ chặn trong app xong thì tải lại như TASK-135 §6 quy tắc 1. Mở một cuộc vừa bị người kia chặn thì ra trạng thái không mở được của TASK-136; trở về thì cuộc mất khỏi danh sách.
7. **Tìm:** cắt khoảng trắng hai đầu; dưới 2 ký tự thì không gọi, xoá kết quả cũ. Ngừng gõ 300 ms mới gọi, kết quả của chữ cũ về muộn bị bỏ: như TASK-135.
8. **Người để nhắn:** trang sau trùng người thì bỏ dòng trùng. Đóng tấm là bỏ, mở lại đọc từ đầu. Vị trí trang tiếp tính theo số dòng máy chủ trả. Trang tiếp hỏng thì chờ bấm "Thử lại".
9. **Hết phiên, đổi tài khoản:** bỏ danh sách, kết quả tìm, người để nhắn; kết quả về muộn bị bỏ.
10. **Quyền riêng tư** (contract §1.4 "Log"): `DebugLogRedactor` thêm khoá `q`. Khoá này che cả từ khoá tìm địa điểm, điểm đến: chấp nhận. `preview`, `text` đã che ở TASK-136.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Chọn người vừa chặn nhau hoặc không còn | Giữ tấm, snackbar câu của máy chủ, tải lại danh sách người |
| `CHAT_SELF_TARGET` (422) · Bạn không thể nhắn cho chính mình. · You can't message yourself. | Không xảy ra từ tấm; phòng khi máy chủ trả | Như trên |
| `CHAT_CONVERSATION_NOT_FOUND` (404) · Không tìm thấy cuộc trò chuyện này. · Conversation not found. | Mở cuộc vừa bị chặn | Trạng thái không mở được của TASK-136 |
| `COMMON_VALIDATION_FAILED` (422) · câu theo `account-api.md` §4.1 | App gửi sai tham số | Trạng thái Lỗi |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Trạng thái Lỗi; đưa về đăng nhập do `app.dart` lo |
| Mất mạng, hết thời gian chờ, 5xx, sai hình dạng dữ liệu | | Lần đầu: Lỗi, Mất mạng ở §4. Trang tiếp: dòng "Thử lại". Lấy lại khi trở về: im lặng. Kéo xuống: snackbar, giữ danh sách |

## 8. NFR liên quan

NFR-02 và `chat-api.md` §1.4 (không log tin, bản xem trước, từ khoá) · NFR-10 (đủ bốn trạng thái) · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T196-1** — WHEN người dùng mở Trò chuyện trên bản dev hoặc staging, THE SYSTEM SHALL hiện các cuộc của tài khoản từ máy chủ, tin mới nhất trước; WHERE bản chạy là prod, THE SYSTEM SHALL mở màn chờ RD-03.
- **AC-T196-2** — WHEN người dùng chạm một cuộc trong danh sách hay kết quả tìm, hoặc một tin trong kết quả tìm, THE SYSTEM SHALL mở đúng cuộc đó ở tin mới nhất.
- **AC-T196-3** — WHEN người dùng đóng cuộc trò chuyện để về danh sách, hoặc app trở lại trước mặt khi danh sách đang mở, THE SYSTEM SHALL lấy lại danh sách từ máy chủ, giữ các dòng đang có và chỗ đang cuộn trong lúc chờ.
- **AC-T196-4** — IF lần lấy lại đó lỗi, THEN THE SYSTEM SHALL giữ nguyên danh sách đang có và không báo lỗi.
- **AC-T196-5** — WHEN người dùng ngừng gõ 300 ms với ít nhất 2 ký tự, THE SYSTEM SHALL tìm trên máy chủ và hiện hai nhóm "Cuộc trò chuyện", "Tin nhắn"; IF chữ tìm dưới 2 ký tự, THEN THE SYSTEM SHALL không gọi máy chủ.
- **AC-T196-6** — WHEN người dùng chọn một người ở "Nhắn cho ai?", THE SYSTEM SHALL mở cuộc trò chuyện với đúng người đó; WHEN người dùng cuộn gần cuối tấm và còn người, THE SYSTEM SHALL tải tiếp.
- **AC-T196-7** — WHERE máy chủ đã cho biết không nhắn được (`canSend` là `false`), THE SYSTEM SHALL vẫn mở cuộc để đọc và không hiện ô nhập; IF app chưa biết và lần gửi đầu bị từ chối vì người kia đã xoá tài khoản, THEN THE SYSTEM SHALL giữ tin chưa gửi được và thay ô nhập bằng câu báo.
- **AC-T196-8** — THE SYSTEM SHALL không chứa dữ liệu trò chuyện mẫu trong mã app; WHERE bảng log có mặt (dev, staging), THE SYSTEM SHALL che từ khoá tìm.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T196-1 | Repository: tải danh sách, `offset: 30` | `GET /api/app/v1/chat/conversations` với `limit=30&offset=30`, không có `kind`, `unread`; đọc đúng `id`, tên, người kia, `preview`, `isMine`, `createdAt`, số chưa đọc, tắt thông báo, `canSend`, tổng |
| TC-T196-2 | Repository: trang có cuộc `kind` `trip_group`, cuộc `lastMessage` `null`, cuộc `participants` `[]` | Cuộc `trip_group` bị bỏ, số dòng máy chủ trả vẫn là 3; hai cuộc còn lại đọc được; cuộc sau cùng không có người kia |
| TC-T196-3 | Repository: danh sách với loại nhóm | Rỗng, không gọi mạng |
| TC-T196-4 | Repository: tìm "minh"; kết quả có một tin thuộc cuộc nằm trong `conversations`, một tin thuộc cuộc không có trong đó | `GET /api/app/v1/chat/search` với `q=minh&limit=50`; tin đầu có đủ người kia; tin sau chỉ có mã cuộc và tên |
| TC-T196-5 | Repository: người để nhắn, `offset: 50`; mở nhắn riêng | `GET /api/app/v1/chat/contacts` với `limit=50&offset=50`, không có `q`; đọc đúng tổng. `POST /api/app/v1/chat/direct` thân `{accountId}`, không có `Idempotency-Key` |
| TC-T196-6 | Repository: 404 kèm mã, 500, mất mạng, thiếu `pagination`, `data` sai hình dạng | `ApiFailure` đúng mã và `messageVi`; các trường hợp sau là lỗi tương ứng, hai trường hợp cuối là lỗi máy chủ |
| TC-T196-7 | Controller: trang đầu 30 dòng có 1 dòng bị bỏ, còn trang sau; trang hai có mọi dòng bị bỏ | Trang sau gọi `offset` 30; vẫn còn trang ba |
| TC-T196-8 | Controller: đã tải 35 cuộc (hai trang), trở về, "Người 33" vừa có tin mới lên đầu; lần khác "Người 5" biến mất | Vẫn đủ 35 cuộc, "Người 33" đứng đầu, không trùng; còn 34 cuộc, không có "Người 5"; trong lúc chờ danh sách cũ vẫn hiện |
| TC-T196-9 | Controller: có 3 cuộc, trở về thì máy chủ chỉ còn 2 | Còn 2 cuộc |
| TC-T196-10 | Controller: trở về mà lỗi; trở về khi đang tải trang tiếp; trở về khi màn đang báo lỗi rồi được; trở về lúc ở "Nhóm" rồi chọn "Tất cả" (trở về khi đang tải lần đầu mà hỏng: ca cũ "Kéo tải lại lúc lần tải đầu chưa xong") | Giữ danh sách, không báo; trang tiếp về muộn bị bỏ, không kẹt ở đang tải, tải tiếp được dù lấy lại hỏng; hiện danh sách; "Tất cả" tải lại |
| TC-T196-10b | Widget: đang ở cuối danh sách còn trang sau thì trở về và lần lấy lại hỏng | Trang tiếp vẫn tự tải, không kẹt ở vòng quay |
| TC-T196-11 | Widget: chạm cuộc riêng "Minh Anh" | Màn cuộc trò chuyện với đúng cuộc; tải tin luôn, không gọi `POST /chat/direct` |
| TC-T196-12 | Widget: mở cuộc có 1 tin chưa đọc, gửi "Chào", quay lại | Danh sách gọi lại đúng một lần; dòng đó hiện "Bạn: Chào", hết số chưa đọc |
| TC-T196-13 | Widget: app ra nền rồi trở lại khi ở danh sách; chỉ `inactive` rồi `resumed`; ra nền khi có cuộc nằm trên | Gọi lại một lần; không gọi; danh sách không gọi |
| TC-T196-14 | Widget: cuộc với người đã xoá tài khoản; mở từ tin không rõ người kia rồi gửi, máy chủ trả `CHAT_RECIPIENT_UNAVAILABLE` | Mở được, có tin cũ, "Người này không còn dùng ứng dụng.", không có ô nhập; ô nhập có lúc đầu, gửi xong thì thay bằng câu đó, tin ở lại |
| TC-T196-15 | Widget: tìm "a"; "an"; xoá còn "a" | Không gọi; gọi một lần; kết quả cũ mất, không gọi |
| TC-T196-16 | Widget: chạm một tin mà cuộc nằm trong danh sách đã tải; chạm một tin không rõ người kia; quay lại rồi "Thôi tìm" | Mở đúng cuộc với đủ người kia; mở bằng mã cuộc với tên của cuộc; kết quả tìm vẫn còn, chữ đang tìm và danh sách được tải lại, danh sách hết số chưa đọc cũ |
| TC-T196-17 | Widget: tin tìm được của mình, của người kia | "Bạn: {preview}", "{tên cuộc}: {preview}" |
| TC-T196-18 | Widget: tấm chọn người có 60 người, trang hai lỗi rồi "Thử lại" | Trang đầu 50 người; dòng "Thử lại"; đủ 60, không trùng |
| TC-T196-19 | Màn cuộc trò chuyện mở bằng cuộc có sẵn: mình chặn người đó; bỏ chặn; tải tin lỗi rồi "Thử lại" | "Bạn đã chặn {tên}"; hiện lại tin; thử lại ra tin, không gọi `POST /chat/direct` |
| TC-T196-20 | `sampleOverrides` và bản prod | Cổng danh sách ở dev, staging là bản nối máy chủ; bản prod mở màn chờ RD-03 |
| TC-T196-21 | `DebugLogRedactor`: URL `chat/search?q=minh%20anh&limit=50` | `q=***`, `limit=50` còn nguyên |
| TC-T196-22 | Staging, không token: danh sách, tìm, người để nhắn | Lỗi chưa đăng nhập |
| TC-T196-23 | Staging, có `STAGING_ID_TOKEN` và `STAGING_PEER_ACCOUNT_ID`: gửi một tin có chữ riêng, tải danh sách, tìm chữ đó, đọc người để nhắn | Cuộc đứng đầu danh sách với đúng `preview`, `isMine`; tìm ra tin đó; người kia có trong danh sách. Thiếu biến thì bỏ qua và ghi lý do |

**Ca cũ của TASK-135 đổi kỳ vọng** (Sang chốt 31/12/2026, §11 A3). Mọi ca khác giữ nguyên giá trị. Ca "Đóng tấm khi chưa mở xong thì không nhảy sang cuộc" thêm phép kiểm không có màn cuộc trò chuyện, vì phép kiểm cũ chỉ nhìn màn chờ. Fixture `Conversation` ở `remote_chat_thread_repository_test.dart` ghi `muted`, sửa thành `isMuted` cho đúng contract; không đổi kỳ vọng:

| Ca | Cũ | Mới |
|---|---|---|
| TC-T135-15 (`new_chat_sheet_test.dart`) | Chọn Thu Hà mở màn chờ `RD-03b` | Mở cuộc trò chuyện "Thu Hà"; quay lại thì danh sách không thêm dòng, như cũ |
| TC-T135-16 (cùng tệp) | Chọn lại Minh Anh mở màn chờ | Mở cuộc trò chuyện |
| "Đóng tấm khi chưa mở xong, mở lại thì chọn được người khác" (cùng tệp) | Màn chờ tên "Minh Anh" | Cuộc trò chuyện "Minh Anh" |
| TC-T135-22 (`sample_overrides_test.dart`, phần bản mẫu trò chuyện) | Bản mẫu đọc người bị chặn lúc gọi, hết phiên ra bản mới | Bỏ, vì app không còn bản mẫu; thay bằng TC-T196-20 |
| TC-T135-21 (`sample_overrides_test.dart`, trong ca TC-T125-17) | Bản mẫu trò chuyện được import từ `lib/core/di/sample_overrides.dart` | Không tệp nào trong `lib` import bản mẫu trò chuyện (AC-T196-8). Phần của màn Tìm giữ nguyên |

Bản mẫu chuyển sang thư mục test để các ca cũ khác chạy tiếp, không còn trong app (B-16).

Smoke: SP-59 (TEST_PLAN), hai tài khoản trên staging.

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 31/12/2026, "Giữ một phiếu, cho vượt"): phiếu chạm nhiều hơn trần 24 file. Ba phần dùng chung một cổng dữ liệu và một bản mẫu; tách ra thì giữa hai phiếu, danh sách là thật còn tìm và chọn người là mẫu.
- A2 (Sang chốt 31/12/2026, "Mở ở tin mới nhất"): design page ghi chạm một tin thì mở đúng chỗ, tô sáng. Việc đó phải sửa cách tải tin của TASK-136 để hiện một đoạn ở giữa lịch sử, nên làm ở phiếu sau. Contract đã hỗ trợ (§2.10: `before = seq + 1`).
- A3 (Sang chốt 31/12/2026, "Cho sửa bốn ca này", rồi "Cho đổi ca này" cho TC-T135-21): năm ca cũ trong bảng ở §10.
- A4: contract đã có `unread=true`, nhưng phiếu giữ cách lọc trên danh sách đã tải của TASK-135: đọc xong một cuộc thì hai thẻ khớp nhau ngay và không đổi ca TC-T135-4. Cuộc chưa đọc ở trang sau vẫn ra, vì thẻ tự tải tiếp tới khi đầy màn hoặc hết.
- A5: `MessageHit` không có người kia nên một số tin tìm được chỉ có ảnh chữ tắt. Không chặn phiếu. Đề nghị Backend thêm người kia vào `MessageHit` (thêm trường, không phá contract), ghi vào `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-tro-chuyen-bo-sung.md`.
- A6: `contacts` có `q` để tìm theo tên, nhưng design page không có ô tìm trong tấm. Không thêm.
- A7: gửi tin hoặc vừa đọc tin rồi quay lại ngay khi máy chủ chưa ghi xong thì lần lấy lại có thể chưa có tin đó, hoặc còn số chưa đọc; kéo xuống hoặc trở lại màn lần nữa thì có. TASK-199 giải quyết hẳn.
- A8: tìm ra tối đa 50 cuộc, 50 tin; contract không có trang tiếp cho tìm.

## 12. Files to Create/Modify

- `lib/features/chat/data/chat_api.dart` — sửa (ba lời gọi mới)
- `lib/features/chat/data/dto/chat_dto.dart` — sửa
- `lib/features/chat/data/dto/chat_dto.freezed.dart` — sửa (sinh ra)
- `lib/features/chat/data/dto/chat_dto.g.dart` — sửa (sinh ra)
- `lib/features/chat/data/remote_chat_repository.dart` — tạo mới
- `lib/features/chat/data/remote_chat_thread_repository.dart` — sửa (dùng chung phép đổi `Conversation`)
- `lib/features/chat/data/sample_chat_repository.dart` — xoá (chuyển sang test)
- `lib/features/chat/domain/chat_models.dart` — sửa
- `lib/features/chat/domain/chat_repository.dart` — sửa
- `lib/features/chat/domain/chat_thread.dart` — sửa
- `lib/features/chat/state/chat_list_controller.dart` — sửa
- `lib/features/chat/state/chat_contacts_controller.dart` — tạo mới
- `lib/features/chat/state/chat_search_controller.dart` — sửa
- `lib/features/chat/state/chat_thread_controller.dart` — sửa
- `lib/features/chat/presentation/chat_list_screen.dart` — sửa
- `lib/features/chat/presentation/chat_search_view.dart` — sửa
- `lib/features/chat/presentation/chat_thread_screen.dart` — sửa
- `lib/features/chat/presentation/widgets/conversation_row.dart` — sửa
- `lib/features/chat/presentation/widgets/new_chat_sheet.dart` — sửa
- `lib/core/di/sample_overrides.dart` — sửa
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (khoá `q`)
- `test/features/chat/sample_chat_repository.dart` — tạo mới (chuyển từ `lib`)
- `test/features/chat/sample_chat_repository_test.dart` — sửa
- `test/features/chat/chat_harness.dart` — sửa
- `test/features/chat/remote_chat_repository_test.dart` — tạo mới
- `test/features/chat/chat_list_controller_test.dart` — sửa
- `test/features/chat/chat_open_test.dart` — tạo mới (mở cuộc, trở về, tìm)
- `test/features/chat/new_chat_sheet_test.dart` — sửa
- `test/features/chat/chat_thread_controller_test.dart` — sửa
- `test/features/chat/remote_chat_thread_repository_test.dart` — sửa (khoá `isMuted` của fixture)
- `test/app/sample_overrides_test.dart` — sửa
- `test/core/debug_log/logger/app_redaction_test.dart` — sửa
- `test/staging/chat_list_staging_test.dart` — tạo mới
