# TASK-231: RD-13 Thành viên của chuyến, đổi vai trò, đưa ra, chuyển quyền

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-230-di-cung-nhau (2/5) — TASK-230 vai trò trong chuyến, rời chuyến → **TASK-231 thành viên của chuyến (RD-13)** → TASK-232 mời và duyệt người vào → TASK-233 tham gia bằng mã, lời mời của tôi → TASK-234 nhóm trò chuyện của chuyến
**Dependencies**: TASK-230 (blocks) — bảng quyền, kho `lib/core/shared/trip_members/`, hộp rời chuyến · `collab-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) · `trip-api.md` v0.7 §2.4, §2.5 (contract, đã ký) — số người đang tính chi phí
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: mã của cả chuỗi nằm ở một nhánh, vào `main` cùng lúc, nên năm phiếu cùng sửa kho `lib/core/shared/trip_members/`, màn RD-13 và cổng điều hướng (TASK-230, 232, 233, 234). Ngoài chuỗi: TASK-226, TASK-227, TASK-228 (`lib/features/itinerary/presentation/itinerary_screen.dart`), TASK-229 (`lib/features/itinerary/presentation/itinerary_screen.dart`, `lib/features/itinerary/presentation/day_plan_view.dart`), TASK-034, TASK-039, TASK-040, TASK-107, TASK-181 (lịch trình), TASK-201, TASK-221 (`lib/app/community_navigator.dart`), TASK-223 (`test/features/trips/presentation/trip_manage_screen_test.dart`). Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt 31/12/2026: năm phiếu theo luồng, cho vượt trần endpoint và file, viết khớp với mã đã có, chỗ mã chưa đạt thì ghi ở §11 để sửa trước khi merge (journal `2026-12-31-phieu-di-cung-nhau-rd-13.md`). Cả chuỗi thay TASK-037. Mã đã có ở nhánh `app/feat/noi-di-cung-nhau-rd-13`, đối chiếu ở commit `f45b5c95`; commit và chú thích trong mã mang số TASK-037. Mã ở travel-connect PR #369; phần sửa ở mục 11 (BUG-063) ở PR #376, xếp chồng lên #369. `/task-review`: chưa chạy, Sang chốt 31/12/2026 mở PR luôn. Chờ Sang duyệt.

## 1. Mục đích & Phạm vi

Mục "Thành viên" ở menu lịch trình đang mở màn chờ. Phiếu này dựng màn RD-13: xem ai trong chuyến, vai trò của từng người, và để Trưởng nhóm quyết ai được sửa. Người mới vào chỉ được xem, nên không có màn này thì ngoài Trưởng nhóm không ai sửa được lịch.

**Trong phạm vi**
- Màn Thành viên, mở từ RD-11d, menu chuyến ở RD-63 và thông báo.
- Trưởng nhóm đổi vai trò, đưa một người ra, bỏ người chỉ có tên, chuyển quyền Trưởng nhóm.
- Tính lại chi phí theo số thành viên.
- Rời chuyến ngay trong màn.

**Ngoài phạm vi**
- Nút "Thêm người", mục "Đã mời", khối người xin vào: TASK-232.
- Tab "Bình chọn", "Hoạt động" và chọn bản khi hai người cùng sửa: contract v0.1 chưa có (B-27), TASK-038, TASK-039. Chưa có hai tab đó thì màn không có hàng tab; "Quản lý" vào từ RD-11d.
- Câu "Đang có tên trong khoản chi nên chưa bỏ được." và "Tên vẫn còn trong các khoản chi.": §11 A3.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-45: AC-CD-45.6, 45.7 · R-07.1, R-07.4, R-07.7 |
| Feature List | F-45 |
| Userflow | UF-07 |
| CR | CR-027 |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md` khung RD-13, tấm một thành viên, mục "Vai trò" (sửa cùng PR phiếu) · export `rd-13-di-cung-nhau.png`, `rd-13-di-cung-nhau@states.png` |
| Contract | `afp-ecosystem/api-contracts/collab-api.md` v0.1 §1.2, §2.1, §2.6, §2.7, §2.9, §3.1, §3.2, §4 · `trip-api.md` v0.7 §2.4, §2.5, §3.4 · `community-api.md` §3.2 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU): mọi thành viên xem; chỉ Trưởng nhóm quản lý |
| Chain | TASK-230 cho bảng quyền và hộp rời chuyến · TASK-232 thêm lối mời, lời mời đã gửi, người xin vào vào màn này · TASK-233 mở màn này từ thông báo |

## 3. Yêu cầu chức năng

- **FR-T231-1 — Màn Thành viên.** Đọc danh sách thành viên, "Bạn" đứng đầu, người khác theo thứ tự máy chủ trả, kèm vai trò.
- **FR-T231-2 — Lối vào.** Mục "Thành viên" ở RD-11d và ở menu chuyến của RD-63, cho mọi vai trò. Quay về thì nơi mở đọc lại chuyến, vì vai trò có thể vừa đổi.
- **FR-T231-3 — Đổi vai trò.** Trưởng nhóm đổi một người giữa Người sửa và Người xem, có hoàn tác.
- **FR-T231-4 — Đưa ra khỏi chuyến.** Trưởng nhóm đưa một thành viên ra, hoặc bỏ người chỉ có tên, có hỏi trước.
- **FR-T231-5 — Chuyển quyền Trưởng nhóm.** Trưởng nhóm chuyển quyền cho một người có tài khoản, có hỏi trước; mình thành Người sửa.
- **FR-T231-6 — Tính chi phí theo số thành viên.** Số thành viên nhiều hơn số người đang tính thì Trưởng nhóm tính lại được, có hoàn tác.

## 4. Giao diện & Trạng thái

**Màn Thành viên (RD-13)**, từ trên xuống:
- Thanh trên: nút quay lại, tên chuyến. Nơi mở không đưa tên thì lấy từ máy chủ; chưa có thì ghi "Thành viên".
- Danh sách trong một khung:
  - "Bạn", dòng phụ là vai trò của mình.
  - Người khác: tên, dòng phụ "{vai trò}, @{tên người dùng}"; chưa đặt tên người dùng thì chỉ có vai trò.
  - Người chỉ có tên: dòng phụ "Chưa có tài khoản".
- Khối "Chi phí đang tính cho {n} người", nút "Tính cho {m} người": chỉ Trưởng nhóm thấy, khi số thành viên lớn hơn số người đang tính. `m` là số thành viên, tính cả người chỉ có tên.
- "Rời chuyến đi", chữ đỏ, cuối danh sách: Người sửa, Người xem.

Vai trò hiện là "Trưởng nhóm", "Người sửa", "Người xem"; giá trị lạ ghi "chưa xác định".

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khối đang tải chung | Không |
| Chỉ có mình | "Bạn", hình La Cà, "Rủ thêm người đi cùng", "Mọi người cùng sửa lịch, bình chọn và chia tiền." | Nút thêm người ở TASK-232 |
| Lỗi máy chủ | Khối lỗi chung | "Thử lại" |
| Mất mạng | Khối mất mạng chung | "Thử lại" |
| Không còn trong chuyến | "Không tìm thấy chuyến đi." | Không có "Thử lại" |
| Đọc lại lỗi khi đang có danh sách | Giữ danh sách, báo câu lỗi | Không |
| Một dòng đang gửi | Vòng chờ ở dòng đó, dòng khoá | Bấm lại không gửi lần hai |
| Không đọc được số người | Ẩn khối chi phí, danh sách dùng như thường | Không |

**Tấm một thành viên.** Tiêu đề là tên; dòng phụ "@{tên người dùng}" hoặc "Chưa có tài khoản".

| Mục | Khi nào có |
|---|---|
| "Xem trang cá nhân" | Người có tài khoản; mọi vai trò mở được |
| "Vai trò": "Người xem" · "Chỉ xem lịch trình", "Người sửa" · "Sửa được lịch trình"; vai trò đang có được đánh dấu | Trưởng nhóm xem Người sửa, Người xem |
| "Chuyển quyền trưởng nhóm" | Như dòng trên |
| "Mời vào chuyến đi" | Trưởng nhóm xem người chỉ có tên; mở tấm mời của TASK-232 |
| "Đưa ra khỏi chuyến" hoặc "Bỏ khỏi chuyến", chữ đỏ | Trưởng nhóm; "Bỏ khỏi chuyến" với người chỉ có tên |

Dòng "Bạn" không bấm được. Người không phải Trưởng nhóm không bấm được dòng người chỉ có tên.

**Hộp hỏi và câu báo:**

| Việc | Hộp hỏi | Xong |
|---|---|---|
| Đổi vai trò | Không hỏi | "{tên} giờ là {vai trò}", "Hoàn tác" |
| Đưa ra | "Đưa {tên} ra khỏi chuyến?", "{tên} sẽ không xem và sửa được lịch trình nữa.", "Huỷ", "Đưa ra" | "Đã bỏ {tên} khỏi chuyến" |
| Bỏ người chỉ có tên | "Bỏ {tên}?", "Tên này sẽ không còn trong chuyến đi.", "Huỷ", "Bỏ" | "Đã bỏ {tên} khỏi chuyến" |
| Chuyển quyền | "Chuyển quyền trưởng nhóm cho {tên}?", "{tên} sẽ quyết định ai được vào và sửa chuyến. Bạn thành Người sửa. Bài chia sẻ của chuyến chuyển về Riêng tư.", "Huỷ", "Chuyển quyền" | "{tên} giờ là Trưởng nhóm" |
| Tính lại chi phí khi còn phương án đang tạo hoặc chờ chọn | "Tính lại cho {m} người?", "Phương án đang tạo hoặc đang chờ chọn sẽ bị bỏ.", "Huỷ", "Tính lại" | "Chi phí tính cho {m} người", "Hoàn tác" |
| Tính lại chi phí, không có phương án chờ | Không hỏi | Như dòng trên |
| Rời chuyến | Như TASK-230 §4 | Đóng mọi màn của chuyến, về Chuyến đi của tôi, "Đã rời chuyến đi." |

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Trình đọc màn hình đọc mỗi dòng thành một câu: tên, dòng phụ.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip/trips/{tripId}`. Mọi lời gọi có `Authorization: Bearer`. Phản hồi bọc `{ success, data }`.

**`GET …/members`** (§2.1). `200`: `TripMembers`.

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `myRole` | `owner` · `editor` · `viewer` | — | Quyền của người đang xem |
| `members` | `Member[]` | — | Danh sách |
| `invitations`, `joinRequests` | mảng | — | TASK-232; rỗng với người không phải Trưởng nhóm |
| `memberLimit` | integer | — | Không đọc |

| `Member` §3.2 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUID | — | Khoá dòng, `{memberId}`; đổi khi chuyển quyền nên không giữ lại sau đó |
| `role` | `owner` · `editor` · `viewer` · `named_only` | — | Dòng phụ, mục trong tấm |
| `name` | string | — | Tên hiện ra |
| `profile` | `ProfileSummary` | ✔ | `null` là người chỉ có tên. Dùng `accountId`, `username`, `avatar` |
| `isMe` | boolean | — | Dòng "Bạn" |
| `joinedAt` | ISO UTC | — | Không đọc |

**`PATCH …/members/{memberId}`** (§2.6). Thân `{ "role": "editor" | "viewer" }`, bắt buộc. `200`: `Member`.

**`DELETE …/members/{memberId}`** (§2.7). `200`: `{ id }`, không đọc.

**`POST …/ownership-transfer`** (§2.9). Thân `{ "memberId": "…" }`, bắt buộc. Không cần `Idempotency-Key`. `200`: `TripMembers` như người gọi thấy sau khi chuyển, dùng thay cả danh sách.

**`GET /trips/{tripId}`** (`trip-api` §2.4), đọc riêng, lỗi thì chỉ ẩn khối chi phí.

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | Gửi kèm khi đổi số người |
| `travelerCount` | integer 1–20 | ✔ | Số người đang tính; `null` thì coi là 1 (design RD-13) |
| `planning` | object | ✔ | `jobStatus` là `queued`, `running` hoặc `optionsPending = true` thì hỏi trước |
| `destinations[].name`, `.order` | string, integer | — | Tên chuyến khi nơi mở không đưa |

**`PATCH /trips/{tripId}`** (`trip-api` §2.5), `Content-Type: application/merge-patch+json`. Thân chỉ có `{ version, travelerCount }`; hoàn tác về "chưa xác định" thì gửi `travelerCount: null`. `200`: `Trip`.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **"Bạn" lên đầu.** Máy chủ xếp Trưởng nhóm đầu, app đưa dòng của mình lên trước.
2. **Chọn lại vai trò đang có** thì không gửi. Vai trò mới có hiệu lực từ lời gọi kế tiếp của người đó (AC-CD-45.6).
3. **Sau mỗi việc**, danh sách đổi theo phản hồi của máy chủ, không đọc lại cả danh sách.
4. **Gặp lỗi cho biết danh sách đã cũ** (§7) thì báo câu của máy chủ rồi đọc lại.
5. **Chuyển quyền xong** mình là Người sửa: các mục quản lý mất ngay, có "Rời chuyến đi". Quay về RD-11d, RD-63 thì các nút ở đó theo vai trò mới. Mất phản hồi mà bấm lại thì máy chủ trả `403 TRIP_NOT_OWNER`: app báo câu đó và đọc lại, màn hiện đúng vai trò mới.
6. **Đổi số người** làm mất phương án đang tạo hoặc chờ chọn, nên hỏi trước khi có một trong hai. "Hoàn tác" chỉ trả lại số người, không trả lại phương án đã bỏ.
7. **Chuyến vừa bị sửa ở máy khác** (`TRIP_VERSION_CONFLICT`): báo, đọc lại số người, không ghi đè.
8. **Hoàn tác sau khi đã rời màn** vẫn chạy: đọc lại chuyến lấy `version` rồi gửi.
9. **Nhật ký gỡ lỗi** che tên thành viên, tên người dùng, tên chuyến. `name` chỉ che khi thuộc về một thành viên; tên nơi, tên phương án vẫn đọc được.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Cả màn: "Không tìm thấy chuyến đi.", không có "Thử lại" |
| `TRIP_NOT_OWNER` | 403 | Chỉ trưởng nhóm làm được việc này. | Only the trip owner can do this. | Báo câu của máy chủ, đọc lại danh sách |
| `TRIP_MEMBER_NOT_FOUND` | 404 | Không tìm thấy thành viên này. | Member not found. | Như trên |
| `TRIP_MEMBER_ROLE_FIXED` | 409 | Không đổi được vai trò của người này. | This person's role can't be changed. | Như trên |
| `PLANNER_JOB_ALREADY_RUNNING` khi chuyển quyền | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. | Báo câu của máy chủ, chưa chuyển |
| `TRIP_VERSION_CONFLICT` khi đổi số người | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | Báo, đọc lại số người |
| `TRIP_VALIDATION_FAILED` khi đổi số người | 422 | theo `trip-api.md` §4 | theo `trip-api.md` §4 | Báo câu của máy chủ. App không gửi số ngoài 1–20 vì chuyến tối đa 10 người |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Không xảy ra vì app chỉ gửi hai vai trò; gặp thì báo câu của máy chủ |
| Mất mạng, 5xx | — | — | — | Báo câu chung, danh sách giữ nguyên |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

Lỗi khi rời chuyến theo TASK-230 §7. `messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log tên người, tên người dùng, tên chuyến (§6 luật 9).
- Rule 04: đủ bốn trạng thái, thiếu số người không hiện 0, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T231-1** WHEN mở "Thành viên" từ RD-11d hoặc menu chuyến ở RD-63 THE SYSTEM SHALL đọc danh sách và hiện "Bạn" ở dòng đầu, người khác kèm vai trò và "@tên người dùng" hoặc "Chưa có tài khoản".
- **AC-T231-2** WHILE đang tải, IF lỗi máy chủ, IF mất mạng, IF không còn trong chuyến THEN THE SYSTEM SHALL hiện đúng trạng thái ở §4.
- **AC-T231-3** WHILE người dùng không phải Trưởng nhóm THE SYSTEM SHALL không hiện đổi vai trò, chuyển quyền, đưa ra, khối chi phí, và hiện "Rời chuyến đi".
- **AC-T231-4** WHEN Trưởng nhóm chọn vai trò khác cho một người THE SYSTEM SHALL gửi vai trò đó, đổi dòng và báo kèm "Hoàn tác" (AC-CD-45.6); WHEN chọn lại vai trò đang có THE SYSTEM SHALL không gửi.
- **AC-T231-5** WHEN Trưởng nhóm đồng ý đưa một người ra hoặc bỏ người chỉ có tên THE SYSTEM SHALL gửi và bỏ dòng đó khỏi danh sách (AC-CD-45.7); WHEN bấm "Huỷ" THE SYSTEM SHALL không gửi.
- **AC-T231-6** WHEN Trưởng nhóm đồng ý chuyển quyền THE SYSTEM SHALL gửi, hiện người kia là Trưởng nhóm, mình là Người sửa và bỏ các mục quản lý.
- **AC-T231-7** IF máy chủ báo người dùng không còn quyền hoặc người kia không còn trong chuyến THEN THE SYSTEM SHALL báo câu của máy chủ và đọc lại danh sách.
- **AC-T231-8** WHILE số thành viên lớn hơn số người đang tính THE SYSTEM SHALL cho Trưởng nhóm tính lại, có "Hoàn tác" kể cả sau khi rời màn; IF còn phương án đang tạo hoặc chờ chọn THEN THE SYSTEM SHALL hỏi trước khi gửi.
- **AC-T231-9** WHEN quay về RD-11d hoặc RD-63 sau khi vai trò đổi THE SYSTEM SHALL hiện các nút theo vai trò mới.
- **AC-T231-10** WHEN rời chuyến từ RD-13 THE SYSTEM SHALL đóng mọi màn của chuyến, mở Chuyến đi của tôi và danh sách không còn chuyến vừa rời.
- **AC-T231-11** THE SYSTEM SHALL không ghi tên thành viên, tên người dùng, tên chuyến vào nhật ký gỡ lỗi.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | Test trên nhánh |
|---|---|---|---|---|
| TC-01 | Kho: đọc danh sách có đủ bốn vai trò và một vai trò lạ; phản hồi sai hình dạng | Vai trò lạ là chưa rõ, không hỏng cả danh sách; sai hình dạng là lỗi máy chủ | 1, 2 | `remote_trip_members_repository_test.dart` |
| TC-02 | Kho: đổi vai trò, đưa ra, chuyển quyền | Đường và thân đúng §5; chuyển quyền trả danh sách mới | 4, 5, 6 | `remote_trip_members_repository_test.dart` |
| TC-03 | Kho: `travelerCount` `null`; đổi số người | `null` giữ `null`; thân chỉ có `version`, `travelerCount`, kiểu merge-patch | 8 | `remote_trip_members_repository_test.dart` |
| TC-04 | Trưởng nhóm mở màn có Minh Anh (Người xem), Hà Trần (Người sửa), Bà ngoại | "Bạn" trên "Minh Anh"; "Người xem, @minhanh"; "Người sửa, @ha_tran"; "Chưa có tài khoản" | 1 | `trip_members_screen_test.dart` |
| TC-05 | Không có tên chuyến từ nơi mở | Tiêu đề "Đà Nẵng, Hội An" | 1 | `trip_members_screen_test.dart` |
| TC-06 | Chỉ có mình; đang tải; mất mạng rồi "Thử lại"; `TRIP_NOT_FOUND` | Đúng §4 | 2 | `trip_members_screen_test.dart` |
| TC-07 | Người xem mở màn, chạm Trưởng nhóm | Không có mục quản lý và khối chi phí; "Xem trang cá nhân" mở RD-08 | 3 | `trip_members_screen_test.dart` |
| TC-08 | Đổi Minh Anh sang Người sửa → "Hoàn tác"; chọn lại Người xem | Gửi `editor` rồi `viewer`; "Minh Anh giờ là Người sửa"; chọn lại thì không gửi | 4 | `trip_members_screen_test.dart` |
| TC-09 | Đưa Minh Anh ra: Huỷ, rồi đồng ý; bỏ Bà ngoại | Huỷ thì không gửi; dòng biến mất, "Đã bỏ Minh Anh khỏi chuyến"; Bà ngoại không có vai trò, chuyển quyền | 5 | `trip_members_screen_test.dart` |
| TC-10 | Chuyển quyền cho Minh Anh | Gửi đúng người; "Trưởng nhóm, @minhanh", mình là "Người sửa", hết mục quản lý | 6 | `trip_members_screen_test.dart` |
| TC-11 | Đổi vai trò gặp `TRIP_NOT_OWNER` | Câu của máy chủ, danh sách đọc lại, hết mục quản lý | 7 | `trip_members_screen_test.dart` |
| TC-12 | 3 thành viên, đang tính 1 người: tính lại → "Hoàn tác"; làm lại, rời màn rồi "Hoàn tác" | Gửi `version` 4 với 3, rồi `version` 5 với 1; rời màn vẫn gửi | 8 | `trip_members_screen_test.dart` |
| TC-13 | Còn phương án chờ: tính lại, Huỷ, rồi "Tính lại" | Hỏi trước; Huỷ thì không gửi | 8 | `trip_members_screen_test.dart` |
| TC-14 | Chưa có số người; số người đã đủ; đọc số người lỗi | "Chi phí đang tính cho 1 người"; không có khối; không có khối, danh sách còn dùng được | 8 | `trip_members_screen_test.dart` |
| TC-15 | Mở RD-13 từ RD-11d và từ RD-63, vai trò đổi rồi quay lại | Mở đúng chuyến; các dòng, nút sửa theo vai trò mới | 1, 9 | `trips_collab_test.dart`, `itinerary_role_test.dart` |
| TC-16 | Rời chuyến trong RD-13 | Hỏi trước, gửi `leave`, màn đóng, mở Chuyến đi của tôi | 10 | `trip_members_screen_test.dart` |
| TC-17 | Vào RD-13 từ Trang chủ → lịch trình → Thành viên, rời chuyến | Chuyến đi của tôi đọc lại danh sách, không còn chuyến đó | 10 | Chưa có, thử trên staging (§11 M1) |
| TC-18 | Nhật ký gỡ lỗi của phản hồi thành viên | Tên, tên người dùng bị che; mã lỗi, tên nơi vẫn đọc được | 11 | `app_redaction_test.dart` |
| TC-19 | Chữ 130% ở khung 360×640: màn và tấm một thành viên | Không tràn, vùng chạm từ 48dp | 1 | `trip_members_screen_test.dart` |

- **Ca cũ đổi theo AC-T231-1:** `trip_manage_screen_test.dart` TC-03 đang chờ năm dòng và không có "Thành viên"; nay có sáu dòng, "Thành viên" nằm dưới "Chia sẻ chuyến đi". `itinerary_server_screen_test.dart` ca "có chuyến cục bộ: bốn mục" đang chờ màn chờ RD-13; nay mở RD-13 và đọc lại chuyến khi quay về.
- **Smoke:** SP-73, SP-74 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

**Chỗ mã của PR #369 chưa đạt, đã sửa ở PR #376 (BUG-063)**
- **M1.** Rời chuyến từ RD-13 không báo danh sách chuyến đọc lại (`trip_members_screen.dart`, hàm `_leave`). Vào từ RD-11 thì RD-11 tự đọc lại; vào từ Trang chủ qua lịch trình thì danh sách đang giữ có thể còn chuyến vừa rời. Suy từ mã, chưa thấy trên máy. Đã cho đọc lại danh sách khi rời; TC-17 chưa có test tự động, thử trên staging.

**Giả định**
- **A1 (Sang chốt 31/12/2026).** Cho vượt trần: 4 route của `collab-api`, 2 route của `trip-api` đã có, 31 file. Cả bốn việc nằm trên một màn, tách ra thì các phiếu cùng sửa một file.
- **A2.** Page spec RD-13 cũ chỉ có "Trưởng nhóm" và "Thành viên", không vẽ chỗ đổi vai trò và chuyển quyền. PR phiếu này thêm vào page spec đúng chữ app đang dùng (CQ-CL-01).
- **A3.** Contract cho bỏ mọi người và không báo ai có tên trong khoản chi, nên app không có hai câu về khoản chi của design. Khoản chi v0.1 cũng chưa ghi người trả.
- **A4.** Câu "Mọi người cùng sửa lịch, bình chọn và chia tiền." giữ theo design dù vào chuyến thì mặc định chỉ xem, và chưa có bình chọn, chia tiền. Đổi câu này là đổi design, làm riêng.
- **A5.** Người chỉ có tên được mời rồi nhận lời thì thành một dòng mới; tên cũ còn lại, Trưởng nhóm tự bỏ. Contract chưa có cách nối hai dòng.
- **A6.** Không có thông báo khi bị đổi vai trò hoặc bị đưa ra. Người đó biết ở lần đọc kế tiếp.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_members/domain/trip_members.dart` — tạo mới (thành viên, số người đang tính)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.dart` — tạo mới (thành viên, số người)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_members/data/dto/trip_members_dto.g.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_members/domain/trip_members_repository.dart` — sửa (đọc, đổi vai trò, đưa ra, chuyển quyền, số người)
- `lib/core/shared/trip_members/data/trip_members_api.dart` — sửa
- `lib/core/shared/trip_members/data/remote_trip_members_repository.dart` — sửa
- `lib/features/trip_collab/state/trip_members_controller.dart` — tạo mới
- `lib/features/trip_collab/presentation/trip_members_screen.dart` — tạo mới
- `lib/features/trip_collab/presentation/widgets/member_sheets.dart` — tạo mới (tấm một thành viên)
- `lib/core/shared/community/presentation/community_sheets.dart` — sửa (câu phụ của tấm không bắt buộc)
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (mở RD-13)
- `lib/app/community_navigator.dart` — sửa
- `lib/features/trips/presentation/trip_manage_screen.dart` — sửa (dòng "Thành viên")
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (mở RD-13, đọc lại khi quay về)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (mục "Thành viên" ở menu chuyến)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che tên thành viên)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_members_repository.dart` — sửa
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/trip_collab/collab_rig.dart` — tạo mới
- `test/features/trip_collab/trip_members_screen_test.dart` — tạo mới
- `test/core/shared/trip_members/remote_trip_members_repository_test.dart` — sửa
- `test/core/debug_log/logger/app_redaction_test.dart` — sửa
- `test/app/community_navigator_test.dart` — sửa
- `test/features/trips/presentation/trips_collab_test.dart` — sửa
- `test/features/trips/presentation/trip_manage_screen_test.dart` — sửa (TC-03 cũ)
- `test/features/itinerary/presentation/itinerary_role_test.dart` — sửa
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa (ca menu chuyến cũ)

Tổng 31 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
