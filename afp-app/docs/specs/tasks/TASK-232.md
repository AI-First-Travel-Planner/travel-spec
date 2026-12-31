# TASK-232: RD-13 Mời người vào chuyến, mã tham gia, duyệt người xin vào

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-230-di-cung-nhau (3/5) — TASK-230 vai trò trong chuyến, rời chuyến → TASK-231 thành viên của chuyến (RD-13) → **TASK-232 mời và duyệt người vào** → TASK-233 tham gia bằng mã, lời mời của tôi → TASK-234 nhóm trò chuyện của chuyến
**Dependencies**: TASK-231 (blocks) — màn Thành viên và bộ điều khiển danh sách · `collab-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) · TASK-183, TASK-187 (blocks, đã vào `main`) — đọc danh sách đang theo dõi, tìm người theo tên người dùng · TASK-049 (blocks, đã vào `main`) — `TextShareService` mở bảng chia sẻ
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: mã của cả chuỗi nằm ở một nhánh, vào `main` cùng lúc, nên năm phiếu cùng sửa kho `lib/core/shared/trip_members/`, màn RD-13 và `lib/core/debug_log/logger/debug_log_redactor.dart` (TASK-230, 231, 233, 234). Ngoài chuỗi không trùng file nào ngoài l10n. Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt 31/12/2026: năm phiếu theo luồng, cho vượt trần endpoint và file, viết khớp với mã đã có, chỗ mã chưa đạt thì ghi ở §11 để sửa trước khi merge (journal `2026-12-31-phieu-di-cung-nhau-rd-13.md`). Cả chuỗi thay TASK-037. Mã đã có ở nhánh `app/feat/noi-di-cung-nhau-rd-13`, đối chiếu ở commit `f45b5c95`; commit và chú thích trong mã mang số TASK-037. Mã ở travel-connect PR #369; phần sửa ở mục 11 (BUG-063) ở PR #376, xếp chồng lên #369. `/task-review`: chưa chạy, Sang chốt 31/12/2026 mở PR luôn. Chờ Sang duyệt.

## 1. Mục đích & Phạm vi

Trưởng nhóm cần đưa người khác vào chuyến. Phiếu này thêm ba cách vào màn Thành viên: mời người có tài khoản, gửi mã hoặc link, thêm người chỉ có tên. Cùng lúc Trưởng nhóm thấy ai xin vào bằng mã để đồng ý hoặc từ chối.

**Trong phạm vi**
- Nút "Thêm người" và ba lối: "Người chưa có tài khoản", "Mời bằng tên người dùng", "Mời bằng mã".
- Mục "Đã mời": nhắc lại, mời lại, thu hồi, xoá khỏi danh sách.
- Khối người xin vào: "Đồng ý", "Từ chối" có hoàn tác.

**Ngoài phạm vi**
- Phía người được mời và người nhập mã: TASK-233.
- Mời từ trang người khác (RD-08h): cần danh sách chuyến mình làm Trưởng nhóm, chưa có phiếu.
- Chọn vai trò lúc đồng ý người xin vào: contract nhận `role` nhưng design chưa vẽ. Vào là Người xem, đổi sau ở TASK-231.
- Người sửa mời người khác: contract chỉ cho Trưởng nhóm (§11 A2).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-45: AC-CD-45.1, 45.2 (phần hạn 7 ngày; phần còn lại theo contract, §11 A2), 45.3, 45.5 · R-07.1, R-07.2 |
| Feature List | F-45 |
| Userflow | UF-07 |
| CR | CR-027 |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md` khung RD-13, RD-13b, RD-13c, RD-13d (sửa cùng PR phiếu) · export `rd-13-di-cung-nhau@states.png` |
| Contract | `afp-ecosystem/api-contracts/collab-api.md` v0.1 §1.3, §2.1 đến §2.5, §2.14, §3.1, §3.3, §3.8, §4 · `community-api.md` §2.1 (tìm theo tên người dùng), §2.2 (đang theo dõi), §3.2 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Trưởng nhóm |
| Chain | TASK-231 cho màn và danh sách thành viên · TASK-233 là phía người nhận lời, người nhập mã; dùng lại cách từ chối có hoàn tác |

## 3. Yêu cầu chức năng

- **FR-T232-1 — Thêm người.** Trưởng nhóm có nút nổi "Thêm người", mở tấm ba lối. Người khác không thấy nút.
- **FR-T232-2 — Mời người có tài khoản.** Chọn từ người đang theo dõi, hoặc gõ đúng tên người dùng; chọn vai trò trước khi mời, mặc định Người xem. Mời xong ở lại tấm để mời tiếp.
- **FR-T232-3 — Lời mời đã gửi.** Danh sách kèm trạng thái. Đang chờ thì nhắc lại hoặc thu hồi; đã từ chối, hết hạn thì mời lại hoặc xoá khỏi danh sách.
- **FR-T232-4 — Thêm người chỉ có tên.** Nhập tên tối đa 30 ký tự; người này để chia tiền và tính số người, không xem được chuyến.
- **FR-T232-5 — Mã tham gia.** Xem mã đang dùng và số ngày còn lại, chép mã, gửi mã kèm link, đổi mã khác.
- **FR-T232-6 — Duyệt người xin vào.** Khối xin vào nằm trên đầu danh sách. "Đồng ý" cho vào ngay; "Từ chối" ẩn khối, hết thời gian hoàn tác mới gửi.

## 4. Giao diện & Trạng thái

Màn Thành viên giữ các trạng thái đang tải, lỗi, mất mạng của TASK-231. Phần thêm, chỉ Trưởng nhóm thấy:

**Khối người xin vào**, mỗi người một khối trên đầu danh sách: ảnh, "{tên} muốn tham gia chuyến đi", "Từ chối", "Đồng ý".

**Mục "Đã mời"**, dòng phụ "Chưa nhận lời thì chưa xem được lịch trình". Mỗi dòng: ảnh, tên, trạng thái.

| Trạng thái lời mời | Chữ | Tấm khi chạm |
|---|---|---|
| `pending` | "Chờ trả lời" | "Nhắc lại", "Thu hồi lời mời" (đỏ) |
| `declined` | "Đã từ chối" | "Mời lại", "Xoá khỏi danh sách" (đỏ) |
| `expired` | "Lời mời đã hết hạn" | Như trên |
| Giá trị lạ | "chưa xác định" | Như trên |

**Tấm "Mời ai đi cùng?" (RD-13c):** ô "Tên hoặc tên người dùng"; hàng chip "Vai trò" gồm "Người xem" (chọn sẵn), "Người sửa"; danh sách người.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Ô trống, có người đang theo dõi | Người đang theo dõi: ảnh, tên, "@{tên người dùng}" | "Mời" |
| Ô trống, chưa theo dõi ai hoặc đọc lỗi | "Gõ đúng tên người dùng để tìm." | Gõ tên |
| Đang gõ | Lọc người đang theo dõi theo tên hoặc tên người dùng | "Mời" |
| Đang tìm, đang tải người theo dõi | Vòng chờ | Không |
| Tìm thấy đúng tên người dùng | Người đó đứng đầu danh sách | "Mời" |
| Đã hỏi máy chủ, không có | "Không tìm thấy người này", "Kiểm tra lại tên người dùng, hoặc mời bằng mã." | Sửa chữ |
| Chữ chưa phải tên người dùng (có dấu, dưới 3 ký tự) và không khớp ai đang theo dõi | "Gõ đúng tên người dùng để tìm." | Sửa chữ |
| Tìm lỗi, mất mạng | Khối lỗi hoặc mất mạng chung | "Thử lại" |
| Đã ở trong chuyến; đã có lời mời đang chờ | "Đã tham gia"; "Đã mời" thay cho nút | Không |
| Mời lỗi | Câu lỗi chữ đỏ trong tấm | Bấm "Mời" lại |

**Tấm "Thêm người chưa có tài khoản" (RD-13b):** câu phụ "Để chia tiền và tính số người. Người này không xem được chuyến đi.", ô "Tên", nút "Thêm" mờ khi trống. Lỗi hiện dưới ô, giữ chữ đã gõ. Xong thì đóng tấm, báo "Đã thêm {tên}".

**Tấm "Mời bằng mã" (RD-13d):** câu phụ "Ai nhập mã này cũng cần bạn đồng ý mới vào được".

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang lấy mã | Vòng chờ | Không |
| Có mã | Mã 6 ký tự cỡ lớn, "Dùng được trong {n} ngày" | "Sao chép", "Gửi mã", "Đổi mã khác" |
| Vừa chép | "Đã sao chép mã" trong tấm | Không |
| Vừa đổi | Mã mới, "Mã cũ không dùng được nữa" trong tấm | Không |
| Lấy mã lần đầu lỗi máy chủ, mất mạng | Khối lỗi hoặc mất mạng chung | "Thử lại" |
| Không còn là Trưởng nhóm, không còn trong chuyến | Đóng tấm, báo câu của máy chủ, màn đọc lại danh sách | Không |
| Đổi mã lỗi | Giữ mã đang hiện, câu lỗi trong tấm | Bấm lại |

"Gửi mã" mở bảng chia sẻ của điện thoại với "Mời bạn vào chuyến đi của mình. Mã tham gia: {mã}" và link ở dòng dưới.

**Câu báo:** "{tên} đã vào chuyến" · "Đã từ chối {tên}" kèm "Hoàn tác" · "Đã gia hạn lời mời của {tên}" (nhắc lại) · "Đã mời {tên}" (mời lại) · "Đã thu hồi lời mời" · "Đã xoá".

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Trình đọc màn hình: nút mời đọc "Mời {tên}"; mã đọc từng ký tự.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip/trips/{tripId}`. Mọi lời gọi có `Authorization: Bearer`. Phản hồi bọc `{ success, data }`.

**`GET …/members`** (§2.1, đã gọi ở TASK-231). Phần đọc thêm:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `invitations[].id` | UUID | — | Khoá dòng, `{invitationId}` |
| `invitations[].invitee` | `ProfileSummary` | — | Ảnh, tên, `accountId` để mời lại |
| `invitations[].role` | `editor` · `viewer` | — | Giữ vai trò cũ khi nhắc lại, mời lại |
| `invitations[].status` | `pending` · `declined` · `expired` | — | Chữ trạng thái |
| `invitations[].createdAt`, `.expiresAt` | ISO UTC | — | Không đọc |
| `joinRequests[].id`, `.applicant` | UUID, `ProfileSummary` | — | Khối xin vào |
| `joinRequests[].createdAt` | ISO UTC | — | Không đọc |

**`POST …/invitations`** (§2.2), bắt buộc `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `accountId` | UUID | ✔ (hoặc `username`) | Luôn gửi `accountId`, vì đã chọn từ một người cụ thể |
| `role` | `viewer` · `editor` | — | Luôn gửi vai trò đã chọn |

`201` lời mời mới, `200` khi đang có lời mời chờ (gia hạn 7 ngày, đổi `role`): `Invitation`.

**`DELETE …/invitations/{invitationId}`** (§2.3). `200`: `{ id }`, không đọc.

**`POST …/members`** (§2.5), bắt buộc `Idempotency-Key`. Thân `{ "name": string 1–30 }`, đã cắt khoảng trắng hai đầu. `201`: `Member` với `role = named_only`.

**`POST …/join-code`** (§2.4), không cần `Idempotency-Key`. Thân `{ "renew": boolean }`: `false` lấy mã đang dùng, `true` đổi mã.

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `code` | string 6 ký tự | — | Mã hiện ra, chép |
| `joinUrl` | string | — | Link gửi kèm |
| `expiresAt` | ISO UTC | — | Số ngày còn lại |

**`POST …/join-requests/{requestId}/approve`** (§2.14). Không gửi thân nên vào là Người xem. `200`: `Member`.
**`POST …/join-requests/{requestId}/reject`** (§2.14). `200`: `{ id }`, không đọc.

**Đã có trong app, dùng lại:** `GET /api/app/v1/community/profiles/{accountId}/following` (`limit=50`) và `GET /api/app/v1/community/profiles/by-username/{username}`; đọc `accountId`, `displayName`, `username`, `avatar`.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Tìm người:** chữ gõ bỏ khoảng trắng hai đầu và "@" ở đầu, đổi thành chữ thường. Đủ dạng tên người dùng (3–30 ký tự `a-z`, `0-9`, `_`) thì hỏi máy chủ sau khi ngừng gõ 0,4 giây.
2. **"Không tìm thấy người này"** chỉ hiện khi máy chủ đã trả lời là không có. Mời người đã chặn nhau thì máy chủ trả `TRIP_INVITEE_NOT_FOUND`, app hiện câu đó và không nói lý do.
3. **`Idempotency-Key`** theo người và vai trò (mời), theo tên (thêm người chỉ có tên). Mất mạng, lỗi máy chủ, lỗi `COMMON_*` thì gửi lại giữ khoá; máy chủ đã trả lời dứt khoát thì lần sau dùng khoá mới.
4. **Nhắc lại, mời lại** gửi cùng route mời với vai trò cũ; vai trò lạ thì gửi `viewer`. Máy chủ báo cho người được mời tối đa một lần trong 24 giờ nên app ghi "Đã gia hạn", không ghi "Đã nhắc".
5. **Từ chối người xin vào** chỉ gửi khi thanh báo đóng mà không bấm "Hoàn tác", vì máy chủ xoá hẳn yêu cầu. Rời màn, từ chối nhiều người liền nhau, hoặc màn khác dọn thanh báo thì vẫn gửi đủ, mỗi người một lần. Hết phiên đăng nhập thì bỏ, không gửi bằng tài khoản khác. Gửi lỗi thì khối hiện lại kèm câu lỗi; người đó đã rút yêu cầu thì coi là xong.
6. **Đồng ý** thì người đó vào danh sách, khối và lời mời đang chờ của họ biến mất.
7. **Số ngày của mã** tính từ `expiresAt`, làm tròn lên, ít nhất 1; bỏ phần lẻ dưới một giờ để đồng hồ lệch vài phút không thành 8 ngày. Mã đang dùng không được gia hạn khi mở lại.
8. **Đổi mã mà mất phản hồi:** máy chủ có thể đã đổi. App giữ mã đang hiện kèm câu lỗi; mở lại tấm thì thấy mã thật.
9. **Tối đa 10 người**, tính cả Trưởng nhóm và người chỉ có tên. App không chặn trước, hiện câu của máy chủ khi đủ.
10. **Mục "Đã mời" và khối xin vào ẩn theo vai trò** ở app, không dựa vào việc máy chủ trả mảng rỗng.
11. **Nhật ký gỡ lỗi** che mã tham gia, link mời (cả khi nằm trong đường dẫn `/j/…`), tên người.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_INVITEE_NOT_FOUND` | 404 | Không tìm thấy người này. Kiểm tra lại tên người dùng, hoặc mời bằng mã. | We couldn't find this person. | Câu của máy chủ, chữ đỏ trong tấm mời |
| `TRIP_MEMBER_ALREADY_EXISTS` | 409 | Người này đã ở trong chuyến. | This person is already in the trip. | Như trên, đọc lại danh sách |
| `TRIP_MEMBER_LIMIT_REACHED` | 409 | Chuyến này đã đủ người. | This trip is full. | Tấm mời, tấm thêm tên: trong tấm. Đồng ý: thanh báo, giữ khối. Đọc lại danh sách |
| `TRIP_MEMBER_NAME_DUPLICATE` | 409 | Đã có người tên này. | Someone with this name is already added. | Dưới ô "Tên", giữ chữ |
| `TRIP_INVITATION_NOT_FOUND` | 404 | Lời mời này không còn. | This invitation is no longer available. | Báo, đọc lại danh sách |
| `TRIP_JOIN_REQUEST_NOT_FOUND` | 404 | Yêu cầu này không còn. | This request is no longer available. | Đồng ý: báo, đọc lại. Từ chối: coi là xong |
| `TRIP_NOT_OWNER` | 403 | Chỉ trưởng nhóm làm được việc này. | Only the trip owner can do this. | Báo và đọc lại danh sách, ở mọi việc của phiếu, kể cả từ chối và lấy mã |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Như trên; màn chuyển sang "Không tìm thấy chuyến đi." |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Câu của máy chủ trong tấm |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Câu của máy chủ, gửi lại cùng khoá |
| Mất mạng, 5xx | — | — | — | Câu chung ở nơi vừa bấm, giữ khoá |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log mã tham gia, link mời, tên người (§6 luật 11). `collab-api` §3.7 cũng cấm.
- Rule 04: đủ bốn trạng thái, giữ `Idempotency-Key` khi thử lại, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T232-1** WHILE người dùng là Trưởng nhóm THE SYSTEM SHALL hiện "Thêm người" với ba lối; WHILE không phải Trưởng nhóm THE SYSTEM SHALL không hiện nút này, khối xin vào và mục "Đã mời".
- **AC-T232-2** WHEN Trưởng nhóm bấm "Mời" một người THE SYSTEM SHALL gửi lời mời với vai trò đã chọn, mặc định Người xem, và hiện "Đã mời" ở người đó.
- **AC-T232-3** WHEN gõ đúng tên người dùng mà máy chủ không có THE SYSTEM SHALL ghi "Không tìm thấy người này" và "Kiểm tra lại tên người dùng, hoặc mời bằng mã." (AC-CD-45.1); WHILE chưa hỏi máy chủ THE SYSTEM SHALL không hiện câu này.
- **AC-T232-4** WHEN chạm một lời mời THE SYSTEM SHALL cho nhắc lại hoặc thu hồi khi đang chờ, mời lại hoặc xoá khỏi danh sách khi đã từ chối hoặc hết hạn (AC-CD-45.2 phần hạn 7 ngày).
- **AC-T232-5** WHEN thêm người chỉ có tên THE SYSTEM SHALL thêm dòng "Chưa có tài khoản"; IF trùng tên THEN THE SYSTEM SHALL báo "Đã có người tên này." và giữ chữ đã gõ (AC-CD-45.5).
- **AC-T232-6** WHEN mở "Mời bằng mã" THE SYSTEM SHALL hiện mã của máy chủ và số ngày còn lại; WHEN bấm "Sao chép" THE SYSTEM SHALL chép mã và báo "Đã sao chép mã"; WHEN bấm "Gửi mã" THE SYSTEM SHALL mở bảng chia sẻ có mã và link; WHEN bấm "Đổi mã khác" THE SYSTEM SHALL hiện mã mới và "Mã cũ không dùng được nữa" (AC-CD-45.3).
- **AC-T232-7** WHEN bấm "Đồng ý" THE SYSTEM SHALL gửi một lần, thêm người đó vào danh sách và báo "{tên} đã vào chuyến".
- **AC-T232-8** WHEN bấm "Từ chối" THE SYSTEM SHALL ẩn khối, hiện "Hoàn tác" và chỉ gửi khi hết thời gian hoàn tác, kể cả khi đã rời màn; WHEN bấm "Hoàn tác" THE SYSTEM SHALL hiện lại khối và không gửi.
- **AC-T232-9** IF gửi lại sau mất mạng hoặc lỗi máy chủ THEN THE SYSTEM SHALL giữ nguyên `Idempotency-Key`.
- **AC-T232-10** IF máy chủ báo người dùng không còn là Trưởng nhóm hoặc không còn trong chuyến, ở bất kỳ việc nào của phiếu, THEN THE SYSTEM SHALL báo câu của máy chủ và đọc lại danh sách.
- **AC-T232-11** THE SYSTEM SHALL không ghi mã tham gia, link mời, tên người vào nhật ký gỡ lỗi.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | Test trên nhánh |
|---|---|---|---|---|
| TC-01 | Kho: mời, thu hồi, thêm tên, lấy mã, đổi mã, đồng ý, từ chối | Đường, thân, `Idempotency-Key` đúng §5; đồng ý không gửi thân | 2, 4, 5, 6, 7 | `remote_trip_members_repository_test.dart` |
| TC-02 | Mời Hà Trần từ người đang theo dõi, không đổi vai trò | Gửi `viewer`; "Đã mời"; Minh Anh đã ở trong chuyến ghi "Đã tham gia" | 1, 2 | `trip_members_screen_test.dart` |
| TC-03 | Gõ "khong_co", rồi "@Nam_ng", chọn Người sửa, mời | Không tìm thấy kèm câu chỉ cách khác; tìm `nam_ng`, gửi `editor` | 2, 3 | `trip_members_screen_test.dart` |
| TC-04 | Gõ "hà" (có dấu), gõ "ab"; danh sách theo dõi đang tải; đọc danh sách theo dõi lỗi rồi gõ "hà" | "Gõ đúng tên người dùng để tìm."; vòng chờ; không ca nào ra "Không tìm thấy người này" và không hỏi máy chủ | 3 | `trip_members_screen_test.dart` (PR #376); ca danh sách theo dõi đang tải, đọc lỗi chưa có |
| TC-05 | Mời gặp mất mạng, bấm lại | Câu lỗi trong tấm; hai lần cùng khoá | 9 | `trip_members_screen_test.dart` |
| TC-06 | Lời mời đang chờ (vai trò Người sửa): nhắc lại; vai trò lạ: nhắc lại; thu hồi | Gửi `editor`, "Đã gia hạn lời mời của Hà Trần"; gửi `viewer`; "Đã thu hồi lời mời" | 4 | `trip_members_screen_test.dart` |
| TC-07 | Lời mời đã từ chối: tấm có "Mời lại"; bấm "Xoá khỏi danh sách" | Dòng biến mất | 4 | `trip_members_screen_test.dart` |
| TC-08 | Thêm "  Ông ngoại ": trùng tên, rồi mất mạng, rồi thành công | "Đã có người tên này." giữ chữ; lần hai khoá mới, lần ba giữ khoá của lần hai; "Đã thêm Ông ngoại" | 5, 9 | `trip_members_screen_test.dart` |
| TC-09 | Mã K7M29Q còn 7 ngày: chép, gửi, đổi mã | "Dùng được trong 7 ngày"; chữ gửi có mã và link; mã mới P4XW8H, "Mã cũ không dùng được nữa" | 6 | `trip_members_screen_test.dart` |
| TC-10 | Lấy mã mất mạng → "Thử lại"; đổi mã mất mạng | Có mã; giữ mã cũ kèm câu lỗi | 6 | `trip_members_screen_test.dart` |
| TC-11 | Lấy mã gặp `TRIP_NOT_OWNER`, gặp `TRIP_NOT_FOUND` | Tấm đóng, câu của máy chủ, danh sách đọc lại, không có "Thử lại" | 10 | `trip_members_screen_test.dart` (PR #376), ca `TRIP_NOT_OWNER` |
| TC-12 | "Đồng ý" bấm hai lần; đồng ý khi đủ người | Gửi một lần, "Nam đã vào chuyến"; "Chuyến này đã đủ người.", khối còn | 7 | `trip_members_screen_test.dart` |
| TC-13 | "Từ chối": chờ hết giờ; "Hoàn tác"; hoàn tác rồi từ chối lại ngay | Hết giờ mới gửi; hoàn tác thì không gửi; lần sau vẫn hoàn tác được | 8 | `trip_members_screen_test.dart` |
| TC-14 | Từ chối ba người thật nhanh rồi màn khác dọn thanh báo; từ chối rồi rời màn | Gửi đủ ba; gửi đúng một lần | 8 | `trip_members_screen_test.dart` |
| TC-15 | Từ chối gặp mất mạng; người kia đã rút; hết phiên | Khối trở lại kèm câu lỗi; coi là xong; bỏ, không gửi | 8 | `trip_members_screen_test.dart`, `trip_members_state_test.dart` |
| TC-16 | Từ chối gặp `TRIP_NOT_OWNER` | Câu của máy chủ, danh sách đọc lại, hết "Thêm người" | 10 | `trip_members_screen_test.dart` (PR #376) |
| TC-17 | Người sửa mở màn, máy chủ vẫn trả lời mời và người xin vào | Không hiện | 1 | `trip_members_screen_test.dart` |
| TC-18 | Nhật ký gỡ lỗi: phản hồi mã, đường dẫn `/j/K7M29Q`, tên | Bị che; mã lỗi vẫn đọc được | 11 | `app_redaction_test.dart` |
| TC-19 | Chữ 130% ở khung 360×640: khối xin vào, mục "Đã mời" | Không tràn, "Từ chối", "Đồng ý" cao từ 48dp | 1 | `trip_members_screen_test.dart` |

- **Smoke:** SP-73 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

**Chỗ mã của PR #369 chưa đạt, đã sửa ở PR #376 (BUG-063)**; test đã viết, chưa chạy
- **M1.** Từ chối người xin vào khi mình không còn là Trưởng nhóm: app báo câu của máy chủ và hiện lại khối, nhưng không đọc lại danh sách nên vẫn còn "Thêm người" (`trip_members_screen.dart`, hàm `_reject`). Các việc khác thì có đọc lại. → TC-16.
- **M2.** Tấm mã gặp `TRIP_NOT_OWNER` hoặc `TRIP_NOT_FOUND` ở lần lấy đầu: hiện câu lỗi chung và "Thử lại", bấm bao nhiêu lần cũng vậy, danh sách phía sau không đọc lại (`join_code_sheet.dart`, hàm `_load`). → TC-11.
- **M3.** Tấm mời ghi "Không tìm thấy người này" khi chưa hỏi máy chủ: chữ có dấu, dưới 3 ký tự, hoặc danh sách theo dõi còn đang tải (`invite_sheet.dart`, hàm `_people`). → TC-04.

**Giả định**
- **A1 (Sang chốt 31/12/2026).** Cho vượt trần: 6 route mới, 27 file. Cả ba lối thêm người và khối xin vào nằm trên một màn.
- **A2.** AC-CD-45.2 và R-07.2 ghi mặc định là Người sửa, và Người sửa mời được khi Chủ chuyến duyệt. Contract chốt 31/12/2026: mặc định Người xem, chỉ Trưởng nhóm mời (`collab-api` §1.4, CQ-CL-01, CQ-CL-03). Phiếu theo contract; PRD và Userflow sửa sau.
- **A3.** "Tìm theo tên" chỉ lọc trong người đang theo dõi. Máy chủ đã có `GET …/profiles/search` tìm một phần tên, nối ở việc riêng (J56 trên dashboard).
- **A4.** Design ghi "Dùng được trong 7 ngày"; mã đang dùng có thể còn ít hơn nên app ghi số ngày thật. Page spec sửa cùng PR phiếu.
- **A5.** Không báo Trưởng nhóm khi có người nhận hoặc từ chối lời mời: contract chưa có thông báo này. Mở lại màn thì thấy.
- **A6.** Danh sách theo dõi lấy 50 người đầu. Ai ngoài 50 người đó vẫn tìm được bằng tên người dùng.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_members/domain/trip_members.dart` — sửa (lời mời, người xin vào, mã)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.dart` — sửa (lời mời, người xin vào, mã)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_members/domain/trip_members_repository.dart` — sửa (mời, thu hồi, thêm tên, mã, duyệt)
- `lib/core/shared/trip_members/data/trip_members_api.dart` — sửa
- `lib/core/shared/trip_members/data/remote_trip_members_repository.dart` — sửa
- `lib/core/shared/trip_members/state/deferred_rejections.dart` — tạo mới (từ chối có hoàn tác)
- `lib/core/shared/trip_members/presentation/trip_member_actions.dart` — sửa (thanh báo "Hoàn tác")
- `lib/core/shared/community/state/request_keys.dart` — sửa (khi nào bỏ khoá cũ)
- `lib/features/trip_collab/state/trip_members_controller.dart` — sửa
- `lib/features/trip_collab/state/invite_candidates_provider.dart` — tạo mới
- `lib/features/trip_collab/presentation/trip_members_screen.dart` — sửa
- `lib/features/trip_collab/presentation/widgets/member_sheets.dart` — sửa (tấm ba lối, tấm lời mời)
- `lib/features/trip_collab/presentation/widgets/add_named_sheet.dart` — tạo mới
- `lib/features/trip_collab/presentation/widgets/invite_sheet.dart` — tạo mới
- `lib/features/trip_collab/presentation/widgets/join_code_sheet.dart` — tạo mới
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che mã, link mời)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_members_repository.dart` — sửa
- `test/features/trip_collab/collab_rig.dart` — sửa
- `test/features/trip_collab/trip_members_screen_test.dart` — sửa
- `test/core/shared/trip_members/remote_trip_members_repository_test.dart` — sửa
- `test/core/shared/trip_members/trip_members_state_test.dart` — tạo mới
- `test/core/debug_log/logger/app_redaction_test.dart` — sửa

Tổng 27 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
