# TASK-233: Tham gia chuyến bằng mã, lời mời và yêu cầu của tôi (RD-13k, RD-05, RD-11)

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-230-di-cung-nhau (4/5) — TASK-230 vai trò trong chuyến, rời chuyến → TASK-231 thành viên của chuyến (RD-13) → TASK-232 mời và duyệt người vào → **TASK-233 tham gia bằng mã, lời mời của tôi** → TASK-234 nhóm trò chuyện của chuyến
**Dependencies**: TASK-232 (blocks) — từ chối có hoàn tác, cách giữ `Idempotency-Key` · `collab-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) · `notification-api.md` v0.3 (contract, đã ký) — ba loại thông báo `trip.*` · TASK-149, TASK-154 (blocks, đã vào `main`) — hộp thông báo RD-05, chạm thông báo đẩy
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: mã của cả chuỗi nằm ở một nhánh, vào `main` cùng lúc, nên năm phiếu cùng sửa kho `lib/core/shared/trip_members/`, cổng điều hướng, RD-11 (TASK-230, 231, 232, 234). Ngoài chuỗi: TASK-229 (`lib/app/shell/app_tab_bar.dart`, `lib/app/shell/quick_action_menu.dart` và hai file test), TASK-201 (`lib/app/community_navigator.dart`, `lib/features/notifications/presentation/notifications_screen.dart`), TASK-221 (`lib/app/community_navigator.dart`), TASK-035 (`lib/features/trips/presentation/trips_screen.dart`), TASK-034, TASK-040, TASK-042, TASK-175 (`lib/core/l10n/strings.dart`). Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt 31/12/2026: năm phiếu theo luồng, cho vượt trần endpoint, file và số màn, viết khớp với mã đã có, chỗ mã chưa đạt thì ghi ở §11 để sửa trước khi merge (journal `2026-12-31-phieu-di-cung-nhau-rd-13.md`). Cả chuỗi thay TASK-037. Mã đã có ở nhánh `app/feat/noi-di-cung-nhau-rd-13`, đối chiếu ở commit `f45b5c95`; commit và chú thích trong mã mang số TASK-037. Mã ở travel-connect PR #369; phần sửa ở mục 11 (BUG-063) ở PR #376, xếp chồng lên #369. `/task-review`: chưa chạy, Sang chốt 31/12/2026 mở PR luôn. Chờ Sang duyệt.

## 1. Mục đích & Phạm vi

Đây là phía người được mời. Người có mã nhập mã để xin vào; người được mời trả lời ở Thông báo. Thẻ "Lời mời", "Yêu cầu" ở RD-05 đang ẩn vì trước đây chưa có dữ liệu thật; phiếu này nối máy chủ và mở hai thẻ đó.

**Trong phạm vi**
- Màn "Tham gia chuyến đi" (RD-13k), mở từ nút giữa, nút cộng ở RD-11, thẻ Yêu cầu ở RD-05.
- Yêu cầu của tôi đang chờ, ở RD-11 và RD-05, thu hồi được.
- Lời mời của tôi ở RD-05: tham gia, từ chối có hoàn tác.
- Chạm thông báo về lời mời, người xin vào, được đồng ý thì mở đúng chỗ.

**Ngoài phạm vi**
- Mở app bằng link mời `travelconnect://j/{mã}` (`collab-api` §3.8): phải sửa `AndroidManifest.xml`, chưa có phiếu. Tới khi đó người nhận link mở trang web, thấy mã rồi nhập tay.
- Mục "Chờ bạn đồng ý" ở thẻ Yêu cầu: contract chưa có danh sách người xin vào của mọi chuyến (§11 A3).
- Dòng "Lời mời", "Yêu cầu" ở Cài đặt (RD-39): làm ở PR Cài đặt; phiếu này cho RD-05 mở thẳng một thẻ.
- Công tắc riêng cho thông báo lời mời: máy chủ chưa có (B-19).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-45: AC-CD-45.4, 45.8 · FR-CD-40: AC-CD-40.3 phần "chờ duyệt vào chuyến" · FR-KP-76: AC-KP-76.2 · R-07.2, R-07.3 |
| Feature List | F-45 · F-76 |
| Userflow | UF-07 |
| CR | CR-027 |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md` khung RD-13k, RD-13l · `rd-05-thong-bao.md` thẻ Lời mời, Yêu cầu · `rd-11-chuyen-di-cua-toi.md` dòng chờ (cả ba sửa cùng PR phiếu) · export `rd-13-di-cung-nhau@states.png`, `rd-05-thong-bao@states.png` |
| Contract | `afp-ecosystem/api-contracts/collab-api.md` v0.1 §1.3, §2.10 đến §2.13, §3.4, §3.5, §4 · `notification-api.md` v0.3 §1.1, §3.2, §3.3 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU) chưa ở trong chuyến |
| Chain | TASK-231 là đích của thông báo "có người xin vào" · TASK-232 là phía Trưởng nhóm |

## 3. Yêu cầu chức năng

- **FR-T233-1 — Màn Tham gia chuyến đi.** Nhập hoặc dán mã 6 ký tự rồi gửi yêu cầu. Mục "Tham gia chuyến đi" ở nút giữa và "Nhập mã tham gia" ở RD-11 thôi ghi "Sắp có".
- **FR-T233-2 — Sau khi gửi yêu cầu.** Về Chuyến đi của tôi, báo tên người nhận yêu cầu; đang chờ chuyến đó từ trước thì nói rõ và ở lại màn.
- **FR-T233-3 — Yêu cầu của tôi.** Mỗi yêu cầu đang chờ là một dòng ở đầu RD-11 và ở thẻ Yêu cầu của RD-05; chạm mở tấm có "Thu hồi yêu cầu".
- **FR-T233-4 — Lời mời của tôi.** Thẻ Lời mời ở RD-05 đọc từ máy chủ. "Tham gia" vào chuyến ngay và mở lịch; "Từ chối" có hoàn tác.
- **FR-T233-5 — Đích của thông báo.** Lời mời mở thẻ Lời mời; có người xin vào mở RD-13; được đồng ý mở lịch của chuyến.
- **FR-T233-6 — Hai thẻ của RD-05 luôn hiện.** Bỏ dữ liệu mẫu về lời mời, yêu cầu trong app; số đang chờ cạnh tên thẻ lấy từ máy chủ. RD-05 mở thẳng được một thẻ.

## 4. Giao diện & Trạng thái

**Màn "Tham gia chuyến đi" (RD-13k):** "Nhập mã do người tạo chuyến gửi cho bạn.", ô "Mã chuyến đi" (gợi ý "Mã 6 ký tự"), nút biểu tượng "Dán mã" trong ô, nút "Gửi yêu cầu".

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa đủ 6 ký tự | "Gửi yêu cầu" mờ | Gõ, "Dán mã" |
| Đủ 6 ký tự | Nút sáng | "Gửi yêu cầu" |
| Đang gửi | Nút có vòng chờ | Bấm lại không gửi lần hai |
| Mã sai, đã đổi, hết hạn | Dưới ô: "Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé." | Sửa mã; sửa thì câu báo mất |
| Đã ở trong chuyến | Dưới ô: "Bạn đã ở trong chuyến này." | Sửa mã |
| Đang chờ chuyến này từ trước | Dưới ô: "Bạn đã gửi yêu cầu, đang chờ {tên}." | Quay lại |
| Chuyến đủ người, nhập quá nhiều lần | Dưới ô: câu của máy chủ | Thử lại sau |
| Lỗi máy chủ, mất mạng | Dưới ô: câu chung, giữ mã | Bấm lại |
| Gửi xong | Về Chuyến đi của tôi, "Đã gửi yêu cầu tới {tên}" | Không |

**Dòng yêu cầu của tôi**, ở đầu RD-11 (cả khi chưa có chuyến nào) và dưới tiêu đề "Bạn đã gửi" ở thẻ Yêu cầu: "Chuyến của {tên}", dòng phụ "Chờ {tên} đồng ý". Chạm mở tấm cùng tiêu đề, "Được đồng ý thì chuyến đi hiện ở Chuyến đi của tôi", nút "Thu hồi yêu cầu"; xong báo "Đã thu hồi yêu cầu".

**Thẻ ở RD-05:**

| Trạng thái | Lời mời | Yêu cầu |
|---|---|---|
| Đang tải | Khối đang tải chung | Như bên |
| Rỗng | "Chưa có lời mời nào", "Khi có người mời bạn vào chuyến đi, lời mời sẽ hiện ở đây." | "Không có yêu cầu đang chờ", "Có mã của bạn bè? Nhập mã để xin vào chuyến đi của họ.", nút "Nhập mã chuyến đi" |
| Có dữ liệu | Mỗi lời mời một thẻ: ảnh người mời, "{tên} mời bạn đi cùng", tên các điểm đến, ngày đi, "Từ chối", "Tham gia" | Tiêu đề "Bạn đã gửi", các dòng yêu cầu |
| Lỗi máy chủ, mất mạng | Khối lỗi hoặc mất mạng chung, "Thử lại" | Như bên |

- Ngày đi: "01/02 – 03/02/2027"; một ngày thì "01/02/2027"; khác năm thì ghi đủ hai ngày; ngày không đọc được thì "chưa xác định".
- "Tham gia" xong: báo "Bạn đã vào chuyến {tên các điểm đến}", mở lịch của chuyến, thẻ mất.
- "Từ chối": thẻ mất ngay, "Đã từ chối lời mời của {tên}" kèm "Hoàn tác".
- RD-11 không đọc được yêu cầu thì ẩn dòng chờ, danh sách chuyến vẫn hiện.

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Ô nhập mã đọc tên "Mã chuyến đi" một lần.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`. Mọi lời gọi có `Authorization: Bearer`. Phản hồi bọc `{ success, data }`; danh sách thêm `pagination`.

**`POST /join-requests`** (§2.12), bắt buộc `Idempotency-Key`. Thân `{ "code": "K7M29Q" }`, 6 ký tự, app đã viết hoa. `201` yêu cầu mới, `200` khi đang chờ từ trước: `MyJoinRequest`.

**`GET /join-requests`** (§2.13), `limit=50`, `offset=0`: `MyJoinRequest[]`, mới nhất trước.

| `MyJoinRequest` §3.5 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUID | — | Khoá dòng, `{requestId}`; so với danh sách để biết đang chờ từ trước |
| `ownerName` | string | — | Tên Trưởng nhóm, điều duy nhất biết về chuyến (AC-CD-45.4) |
| `createdAt` | ISO UTC | — | Không đọc |

**`DELETE /join-requests/{requestId}`** (§2.13). `200`: `{ id }`, không đọc.

**`GET /invitations`** (§2.10), `limit=50`, `offset=0`: `MyInvitation[]` còn hạn, chưa trả lời, mới nhất trước.

| `MyInvitation` §3.4 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUID | — | Khoá thẻ, `{invitationId}` |
| `tripTitle` | string | — | Tên các điểm đến, nối bằng " · " |
| `startDate`, `endDate` | `YYYY-MM-DD` | — | Ngày đi |
| `inviter` | `ProfileSummary` | — | Ảnh, tên người mời |
| `role` | `editor` · `viewer` | — | Đọc, chưa hiện (§11 A4) |
| `createdAt`, `expiresAt` | ISO UTC | — | Không đọc |

**`POST /invitations/{invitationId}/accept`** (§2.11), không cần `Idempotency-Key`. `200`: `{ tripId, role }`; dùng `tripId` để mở lịch.
**`POST /invitations/{invitationId}/decline`** (§2.11). `200`: `{ id }`, không đọc.

**Thông báo** (`notification-api` §1.1, §3.2), đã đọc qua RD-05. Đích mới:

| `type` | `target.kind` | App mở | Thiếu field hoặc `available = false` |
|---|---|---|---|
| `trip.invitation.received` | `trip_invitations` | Thẻ Lời mời, đọc lại danh sách | `available = false`: câu đích không còn như hiện có |
| `trip.join_request.received` | `trip_members` (`tripId`) | RD-13 của chuyến | Thiếu `tripId`: không mở gì |
| `trip.join_request.approved` | `trip` (`tripId`) | RD-63 của chuyến | Như trên |

Ba loại này có biểu tượng riêng; loại `trip.*` lạ hiện chuông và không mở gì.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package. Bỏ lời mời, yêu cầu mẫu khỏi `AppState`; phần này chỉ nằm trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

1. **Ô mã** tự viết hoa, bỏ ký tự ngoài chữ và số, giữ 6 ký tự đầu. Đủ 6 ký tự mới gửi được.
2. **"Dán mã"** lấy theo thứ tự: mã sau `/j/` trong link; cả đoạn chép chỉ gồm một mã; cụm đứng riêng cuối cùng có đúng 6 chữ và số, không phân biệt hoa thường. Không có cụm nào thì giữ ô như cũ, không điền chữ khác.
3. **Vào chuyến vẫn chờ Trưởng nhóm đồng ý.** Trước đó app chỉ có tên Trưởng nhóm, không có tên chuyến.
4. **`Idempotency-Key`** theo mã. Mất mạng, lỗi máy chủ, `COMMON_*` thì gửi lại giữ khoá; máy chủ đã trả lời dứt khoát thì lần sau dùng khoá mới.
5. **Quá 10 lần nhập trong 10 phút** máy chủ trả `429`. App hiện câu của máy chủ, giữ mã và khoá.
6. **Đang chờ từ trước** nhận ra bằng cách so mã yêu cầu trả về với danh sách đã đọc. Danh sách chưa đọc được thì coi là yêu cầu mới; danh sách không có dòng trùng.
7. **Nhận lời xong** thì đọc lại yêu cầu của tôi: máy chủ kết thúc luôn yêu cầu đang chờ của cùng chuyến (`collab-api` §2.2).
8. **Từ chối lời mời** chỉ gửi khi hết thời gian hoàn tác, theo TASK-232 §6 luật 5. Lời mời đã hết hạn hoặc không còn lúc gửi thì coi là xong, thẻ không hiện lại.
9. **Nhận lời** gặp lời mời hết hạn hoặc không còn thì báo câu của máy chủ và đọc lại danh sách. Bấm hai lần chỉ gửi một.
10. **Đổi tài khoản lúc đang gửi mã** thì kết quả không vào danh sách của người sau.
11. **Nhật ký gỡ lỗi** che tên Trưởng nhóm, tên chuyến trong lời mời, câu thông báo có tên người.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_JOIN_CODE_INVALID` | 404 | Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé. | No trip uses this code. | Dưới ô, giữ mã |
| `TRIP_MEMBER_ALREADY_EXISTS` | 409 | Người này đã ở trong chuyến. | This person is already in the trip. | Dưới ô: "Bạn đã ở trong chuyến này." theo design, không dùng câu của máy chủ |
| `TRIP_MEMBER_LIMIT_REACHED` | 409 | Chuyến này đã đủ người. | This trip is full. | Nhập mã: dưới ô. Nhận lời: thanh báo, giữ thẻ |
| `COMMON_RATE_LIMITED` | 429 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Dưới ô: câu của máy chủ, giữ mã |
| `TRIP_INVITATION_EXPIRED` | 410 | Lời mời đã hết hạn. | This invitation has expired. | Nhận lời: báo, đọc lại. Từ chối: coi là xong |
| `TRIP_INVITATION_NOT_FOUND` | 404 | Lời mời này không còn. | This invitation is no longer available. | Như trên |
| `TRIP_JOIN_REQUEST_NOT_FOUND` | 404 | Yêu cầu này không còn. | This request is no longer available. | Thu hồi: báo, đọc lại |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Dưới ô, gửi lại cùng khoá |
| Mất mạng, 5xx | — | — | — | Nhập mã: dưới ô. Hai thẻ: khối chung, "Thử lại". Thu hồi, nhận lời: thanh báo |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có; mã đang gõ bị xoá |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log mã, tên người, tên chuyến (§6 luật 11).
- Rule 04: đủ bốn trạng thái, giữ `Idempotency-Key` khi thử lại, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T233-1** WHEN chọn "Tham gia chuyến đi" ở nút giữa, "Nhập mã tham gia" ở RD-11 hoặc "Nhập mã chuyến đi" ở RD-05 THE SYSTEM SHALL mở màn nhập mã.
- **AC-T233-2** WHILE mã chưa đủ 6 ký tự THE SYSTEM SHALL không cho gửi; WHEN gửi xong THE SYSTEM SHALL về Chuyến đi của tôi và báo "Đã gửi yêu cầu tới {tên}" (AC-CD-45.4).
- **AC-T233-3** IF mã sai, đã ở trong chuyến, đang chờ từ trước, hoặc gửi lỗi THEN THE SYSTEM SHALL báo dưới ô theo §4 và giữ mã đã gõ.
- **AC-T233-4** WHEN bấm "Dán mã" THE SYSTEM SHALL lấy đúng mã trong link hoặc trong câu, viết hoa hay viết thường; IF không có mã THEN THE SYSTEM SHALL giữ ô như cũ.
- **AC-T233-5** WHILE có yêu cầu đang chờ THE SYSTEM SHALL hiện dòng chờ ở RD-11 (AC-CD-40.3) và ở thẻ Yêu cầu; WHEN thu hồi THE SYSTEM SHALL bỏ dòng đó.
- **AC-T233-6** WHEN mở thẻ Lời mời, Yêu cầu THE SYSTEM SHALL hiện đúng một trong bốn trạng thái ở §4 (AC-KP-76.2) và số đang chờ cạnh tên thẻ.
- **AC-T233-7** WHEN bấm "Tham gia" THE SYSTEM SHALL gửi một lần, báo "Bạn đã vào chuyến {tên}", mở lịch của chuyến và bỏ thẻ (AC-CD-45.8); THE SYSTEM SHALL đọc lại yêu cầu của tôi.
- **AC-T233-8** WHEN bấm "Từ chối" THE SYSTEM SHALL bỏ thẻ, báo "Đã từ chối lời mời của {tên}" kèm "Hoàn tác" (AC-CD-45.8) và chỉ gửi khi hết thời gian hoàn tác; IF lời mời đã hết hạn lúc gửi THEN THE SYSTEM SHALL coi là xong và không hiện lại thẻ.
- **AC-T233-9** WHEN chạm thông báo `trip.*` THE SYSTEM SHALL mở đúng đích ở §5; IF loại lạ hoặc thiếu field THEN THE SYSTEM SHALL không mở gì và không lỗi.
- **AC-T233-10** THE SYSTEM SHALL không ghi mã, tên người, tên chuyến của phiếu này vào nhật ký gỡ lỗi.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | Test trên nhánh |
|---|---|---|---|---|
| TC-01 | Kho: gửi mã, đọc yêu cầu, thu hồi, đọc lời mời, nhận, từ chối | Đường, thân, `Idempotency-Key` đúng §5; mã sai giữ mã lỗi và câu | 2, 3, 5, 6, 7, 8 | `remote_trip_members_repository_test.dart` |
| TC-02 | Nút giữa → "Tham gia chuyến đi"; RD-11 → nút cộng → "Nhập mã tham gia"; RD-05 → "Nhập mã chuyến đi" | Đều mở màn nhập mã; menu nút giữa còn một mục "Sắp có" | 1 | `quick_action_menu_test.dart`, `trips_collab_test.dart`, `trip_invites_test.dart` |
| TC-03 | Gõ "k7m-29", rồi "k7m 29qxx" | "K7M29", nút mờ; "K7M29Q", nút sáng | 2 | `join_trip_screen_test.dart` |
| TC-04 | Gửi K7M29Q, bấm hai lần | Gửi một lần, về Chuyến đi của tôi, "Đã gửi yêu cầu tới Minh Anh" | 2 | `join_trip_screen_test.dart` |
| TC-05 | Mã sai; sửa chữ; mã của chuyến đang ở; mã của chuyến đang chờ | Ba câu ở §4 dưới ô; sửa thì câu báo mất; ở lại màn | 3 | `join_trip_screen_test.dart` |
| TC-06 | Mất mạng rồi gửi lại; trả lời dứt khoát rồi gửi lại | Giữ khoá; khoá mới | 3 | `join_trip_screen_test.dart`, `trip_members_state_test.dart` |
| TC-07 | Gửi mã gặp `429 COMMON_RATE_LIMITED`, rồi gửi lại | Câu của máy chủ dưới ô, giữ mã, giữ khoá | 3 | `join_trip_screen_test.dart` (PR #376) |
| TC-08 | Dán " k7m29q "; "Mã tham gia chuyến đi: Q8R3TN"; link kết thúc bằng `/j/P4XW8H` | K7M29Q; Q8R3TN; P4XW8H | 4 | `join_trip_screen_test.dart` |
| TC-09 | Dán "mã tham gia: k7m29q"; dán "chào bạn nhé" | K7M29Q; ô giữ như cũ | 4 | `join_trip_screen_test.dart` (PR #376) |
| TC-10 | RD-11 có một yêu cầu: chạm, thu hồi; chưa có chuyến nào; đọc yêu cầu lỗi; yêu cầu vừa được đồng ý | Dòng "Chuyến của Minh Anh"; mất dòng, "Đã thu hồi yêu cầu"; vẫn thấy dòng chờ; danh sách chuyến vẫn hiện; "Yêu cầu này không còn." và đọc lại | 5 | `trips_collab_test.dart` |
| TC-11 | Hai thẻ RD-05: đang tải, mất mạng rồi "Thử lại", rỗng, có dữ liệu | Đúng §4, số cạnh tên thẻ | 6 | `trip_invites_test.dart` |
| TC-12 | Ngày đi: hai ngày cùng năm, một ngày, qua năm mới, ngày hỏng | "01/02 – 03/02/2027"; "01/02/2027"; "30/12/2026 – 02/01/2027"; "chưa xác định" | 6 | `trip_invites_test.dart` |
| TC-13 | "Tham gia"; bấm hai lần; lời mời hết hạn | Mở đúng chuyến, thẻ mất; gửi một lần; "Lời mời đã hết hạn." và đọc lại | 7 | `trip_invites_test.dart`, `trip_members_state_test.dart` |
| TC-14 | Đang có yêu cầu chờ của cùng chuyến, bấm "Tham gia" | Yêu cầu của tôi được đọc lại, số ở thẻ Yêu cầu giảm | 7 | `trip_members_state_test.dart` (PR #376) |
| TC-15 | "Từ chối" rồi "Hoàn tác"; "Từ chối" chờ hết giờ | Thẻ trở lại, không gửi; hết giờ mới gửi | 8 | `trip_invites_test.dart` |
| TC-16 | "Từ chối", lúc gửi máy chủ trả `TRIP_INVITATION_EXPIRED` | Thẻ không hiện lại, không có câu lỗi | 8 | `trip_members_state_test.dart` (PR #376) |
| TC-17 | Chạm ba loại thông báo; loại `trip.poll.created`; thiếu `tripId` | Đúng đích §5; không mở gì, không lỗi | 9 | `trip_invites_test.dart` |
| TC-18 | Đổi tài khoản lúc đang gửi mã | Yêu cầu không vào danh sách của người sau | 5 | `trip_members_state_test.dart` |
| TC-19 | Nhật ký gỡ lỗi: `ownerName`, `tripTitle`, câu thông báo | Bị che; tên nơi, tên phương án vẫn đọc được | 10 | `app_redaction_test.dart` |
| TC-20 | Chữ 130% ở khung 360×640: màn nhập mã, hai thẻ, dòng chờ | Không tràn; dòng chờ cao từ 48dp; ô đọc "Mã chuyến đi" | 1, 6 | `join_trip_screen_test.dart`, `trip_invites_test.dart`, `trips_collab_test.dart` |

- **Ca cũ đổi theo AC-T233-1:** `quick_action_menu_test.dart` AC3 và `tab_screens_quick_menu_test.dart` đang chờ hai mục "Sắp có"; nay còn một ("Thêm chi tiêu", TASK-229).
- **Ca cũ đổi theo FR-T233-6:** `notifications_screen_test.dart` bỏ các ca về lời mời, yêu cầu mẫu; thay bằng `trip_invites_test.dart`. `notification_inbox_screen_test.dart` TC-T149-15 thêm bước cuộn tới "Thử lại" vì hàng thẻ nay luôn hiện, kỳ vọng giữ nguyên.
- **Smoke:** SP-73 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

**Chỗ mã của PR #369 chưa đạt, đã sửa ở PR #376 (BUG-063)**; test đã viết, chưa chạy
- **M1.** Từ chối lời mời đã hết hạn: máy chủ trả `410` cho cả từ chối, app coi là lỗi nên thẻ cứ hiện lại kèm "Lời mời đã hết hạn." (`deferred_rejections.dart`, tập `_alreadyGone` thiếu `TRIP_INVITATION_EXPIRED`). → TC-16.
- **M2.** Dán câu có mã viết thường thì điền sai: "mã tham gia: k7m29q" ra "MTHAMG", nút gửi sáng và tốn một trong 10 lượt nhập (`join_trip_screen.dart`, hàm `_paste`). → TC-09.
- **M3.** Nhận lời xong không đọc lại yêu cầu của tôi, nên thẻ Yêu cầu còn "Chờ {tên} đồng ý" của chính chuyến vừa vào (`my_invitations_controller.dart`, hàm `accept`). → TC-14.

**Giả định**
- **A1 (Sang chốt 31/12/2026).** Cho vượt trần: 6 route mới, 40 file, ba màn. Màn nhập mã cần chỗ hiện yêu cầu đang chờ, và hai thẻ của RD-05 dùng chung một file.
- **A2.** Người nhận link mời vẫn phải nhập mã bằng tay tới khi có phiếu mở app bằng link. Trang web của link đã hiện sẵn mã.
- **A3.** Design vẽ mục "Chờ bạn đồng ý" ở thẻ Yêu cầu, gom người xin vào của mọi chuyến. Contract chỉ trả theo từng chuyến, nên Trưởng nhóm vào từ thông báo tới RD-13. Page spec RD-05 ghi rõ; muốn gom thì cần thêm route.
- **A4.** Thẻ lời mời không có ảnh điểm đến và số người như design vì `MyInvitation` không có hai field này. Vai trò được mời cũng chưa hiện vì design chưa vẽ. Page spec sửa cùng PR phiếu.
- **A5.** "Thu hồi yêu cầu" không có hoàn tác: contract không có route đặt lại yêu cầu.
- **A6.** Danh sách lấy 50 dòng đầu. Lời mời và yêu cầu còn chờ của một người khó tới mức đó.
- **A7.** Vào `main` thì B-32 chỉ còn "Thêm chi tiêu", B-19 bớt phần lời mời và yêu cầu.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_members/domain/trip_members.dart` — sửa (lời mời và yêu cầu của tôi)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.dart` — sửa (lời mời và yêu cầu của tôi)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_members/domain/trip_members_repository.dart` — sửa (lời mời và yêu cầu của tôi)
- `lib/core/shared/trip_members/data/trip_members_api.dart` — sửa
- `lib/core/shared/trip_members/data/remote_trip_members_repository.dart` — sửa
- `lib/core/shared/trip_members/state/my_invitations_controller.dart` — tạo mới
- `lib/core/shared/trip_members/state/my_join_requests_controller.dart` — tạo mới
- `lib/core/shared/trip_members/state/deferred_rejections.dart` — sửa (§11 M1)
- `lib/core/shared/trip_members/presentation/trip_member_actions.dart` — sửa (dòng và tấm yêu cầu)
- `lib/features/trip_collab/presentation/join_trip_screen.dart` — tạo mới
- `lib/core/widgets/app_widgets.dart` — sửa (ô nhập đọc tên một lần)
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (mở màn nhập mã)
- `lib/app/community_navigator.dart` — sửa
- `lib/app/shell/app_tab_bar.dart` — sửa
- `lib/app/shell/quick_action_menu.dart` — sửa
- `lib/app/app_state.dart` — sửa (bỏ dữ liệu mẫu)
- `lib/core/models/notice.dart` — sửa (bỏ dữ liệu mẫu)
- `lib/features/notifications/presentation/notifications_screen.dart` — sửa
- `lib/features/trips/presentation/trips_screen.dart` — sửa (dòng chờ, "Nhập mã tham gia")
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che tên Trưởng nhóm, tên chuyến, câu thông báo)
- `lib/core/l10n/strings.dart` — sửa (bỏ chữ của dữ liệu mẫu)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_members_repository.dart` — sửa
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/trip_collab/collab_rig.dart` — sửa
- `test/features/trip_collab/join_trip_screen_test.dart` — tạo mới
- `test/features/notifications/trip_invites_test.dart` — tạo mới
- `test/features/notifications/notification_inbox_screen_test.dart` — sửa (thêm bước cuộn)
- `test/notifications_screen_test.dart` — sửa (bỏ ca dữ liệu mẫu)
- `test/core/shared/trip_members/remote_trip_members_repository_test.dart` — sửa
- `test/core/shared/trip_members/trip_members_state_test.dart` — sửa
- `test/features/trips/presentation/trips_collab_test.dart` — sửa
- `test/app/quick_action_menu_test.dart` — sửa
- `test/app/tab_screens_quick_menu_test.dart` — sửa
- `test/app/community_navigator_test.dart` — sửa
- `test/core/debug_log/logger/app_redaction_test.dart` — sửa

Tổng 40 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`), `docs/progress/CHECKLIST-TINH-NANG.md` và `docs/progress/BLOCKERS.md` (B-19, B-32) sửa cùng PR theo rule 13, không tính vào số file trên.
