# TASK-183: RD-36 danh sách người theo dõi, đang theo dõi

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 1 màn, 2 endpoint đọc mới, 2 endpoint ghi app đã gọi, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-016 (blocks, đã vào `main`) — hồ sơ và hai số ở Trang cá nhân · TASK-111 (blocks, đã vào `main`) — `PeopleApi`, theo dõi và bỏ theo dõi · TASK-170 (blocks, đã vào `main`) — ảnh đại diện trong `ProfileSummary` · `community-api.md` v0.2 §2.2, §3.2 (contract, backend đã chạy)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-183` (30/12), tính với phiếu chưa vào `main`: `lib/core/shared/community/domain/community_repository.dart`, `lib/core/shared/community/data/mock_community_repository.dart` với TASK-162, TASK-164; `test/me_screen_test.dart` với TASK-178; sổ `scripts/dashboard/data.mjs` với TASK-142. Phiếu chỉ thêm hàm mới và bỏ hai ca test nên làm trên worktree riêng được; ai merge sau thì gộp `main`. Các phiếu khác mà lệnh liệt kê đã vào `main`
**Trạng thái**: `/task-review` độc lập 30/12/2026: lần 1 NEEDS-FIX (10 điểm, đã sửa), lần 2 PASS. Sang duyệt phiếu và bảng test ở §11 A1 ngày 30/12/2026. Quy trình cỡ L (rule 11).

## 1. Mục đích & Phạm vi

Trang cá nhân hiện "{n} người theo dõi" và "{n} đang theo dõi" nhưng chạm vào không có gì xảy ra. Phiếu này mở danh sách thật từ máy chủ, cho theo dõi hoặc bỏ theo dõi ngay trong danh sách, và chạm một người thì mở trang của họ.

**Ngoài phạm vi:**
- Danh sách theo dõi của người khác: page spec RD-08 chỉ hiện số, không phải nút; `registry.md` ghi hai route này cho RD-36. Xem §11 Q1.
- Tìm người theo tên người dùng (`GET …/profiles/by-username/{username}`): phiếu khác.
- Gỡ một người khỏi danh sách người theo dõi mình: contract chưa có, design không vẽ.
- Dọn tên mẫu trong `MeProfile` và `AppState.toggleFollow`: sau phiếu này không màn nào còn dùng, chỉ một ca trong `me_screen_test.dart` còn gọi. PR của phiếu ghi thêm hai chỗ này vào B-16 (dọn dữ liệu giả).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-69: AC-KP-69.1 (bỏ theo dõi thì dòng vẫn giữ). AC-KP-69.2 (chặn thì bỏ theo dõi hai chiều) đã xong ở TASK-112, phiếu chỉ đọc lại số |
| Feature List | F-69 |
| Userflow | UF-12 |
| Design | `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md` (Tấm "Người theo dõi", "Đang theo dõi"; khung RD-36i) · export `rd-36-trang-ca-nhan@states.png` · prototype `man-36.js` (`OVER.fans36`), `man-08.js` (`user08`) |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.2 §2.1, §2.2, §3.2, §4 (signed). Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-12 |
| Consumer | Người dùng cuối (EU) |
| Phiếu trước | TASK-016 §11 Q2 (chạm hai số chưa mở danh sách cho tới phiếu này) · TASK-111 (AC-KP-69.1 để lại) |

## 3. Yêu cầu chức năng

- **FR-T183-1 — Mở danh sách.** Hai số ở Trang cá nhân là hai nút, vùng chạm ít nhất 48dp. Chạm "{n} người theo dõi" mở tấm "Người theo dõi", chạm "{n} đang theo dõi" mở tấm "Đang theo dõi". Số 0 vẫn mở được, để thấy câu hướng dẫn. Hồ sơ thiếu một trong hai số thì cả hai vẫn ẩn như hiện có.
- **FR-T183-2 — Nội dung.** Mỗi lần mở tấm là đọc lại từ máy chủ, 20 người một trang, giữ thứ tự máy chủ trả (mới theo dõi trước). Mỗi dòng có ảnh đại diện (chưa có ảnh thì chữ tắt của tên), tên, "@tên người dùng" (chưa đặt thì ẩn dòng này) và nút theo dõi. Tên trống thì ghi "Người dùng".
- **FR-T183-3 — Tải thêm.** Cuộn tới cuối thì tải trang sau. Mỗi người chỉ hiện một lần. Mình bỏ theo dõi vài người rồi cuộn tiếp ở tấm "Đang theo dõi" thì không được sót ai, dù danh sách trên máy chủ đã ngắn đi (§6 mục 3). Trang sau lỗi thì giữ phần đã có, cuối danh sách có câu lỗi và "Thử lại".
- **FR-T183-4 — Theo dõi, bỏ theo dõi trong danh sách.** Nút đổi ngay khi chạm; máy chủ báo lỗi thì trở về như cũ và hiện câu lỗi trên tấm. Dòng luôn giữ nguyên chỗ (AC-KP-69.1). Nhãn:

  | Tấm | Đang theo dõi người này | Chưa theo dõi |
  |---|---|---|
  | Người theo dõi | "Đang theo dõi" (nút nhạt) | "Theo dõi lại" (nút chính) |
  | Đang theo dõi | "Đang theo dõi" (nút nhạt) | "Theo dõi" (nút chính) |

  Dùng `communityInteractionsProvider.setFollowing`, nên Khám phá, bài đăng và trang người đó đổi theo.
- **FR-T183-5 — Mở trang một người.** Chạm phần ảnh và tên thì đóng tấm rồi mở RD-08 của người đó. Quay lại là về Trang cá nhân.
- **FR-T183-6 — Hai số ở Trang cá nhân theo kịp.** Kể từ lần đầu mở tấm, mỗi lần máy chủ nhận một lệnh theo dõi, bỏ theo dõi hoặc chặn thì app đọc lại hồ sơ và chỉ thay hai số. Lệnh gửi từ màn mở đè lên Trang cá nhân, như RD-08, cũng tính. Ngừng nghe khi màn Trang cá nhân bị gỡ. Dấu hiệu để nghe là `followRevision` của `communityInteractionsProvider`; không nghe ngay lúc dựng màn, vì các test cũ của Trang cá nhân chưa gắn cổng cộng đồng. Không hiện lại trạng thái đang tải, không đụng tên, giới thiệu, ảnh đang hiện. Đọc lại lỗi thì giữ số cũ, không báo.

## 4. Giao diện & Trạng thái

Tấm trượt trên RD-36, page spec `rd-36-trang-ca-nhan.md`, khung RD-36i. Tấm có khung báo ngắn riêng để câu lỗi hiện trên tấm, như tấm "Nhắn cho ai?" (`new_chat_sheet.dart`).

| Trạng thái | Hiển thị |
|---|---|
| Đang tải trang đầu | Tiêu đề tấm, `StateView.loading` |
| Có người | Danh sách; còn trang sau thì cuối danh sách có vòng chờ |
| Rỗng, tấm "Người theo dõi" | "Chưa có ai theo dõi bạn. Check-in công khai sẽ giúp mọi người tìm thấy bạn." |
| Rỗng, tấm "Đang theo dõi" | "Bạn chưa theo dõi ai. Mở một bài ở Khám phá rồi chọn Theo dõi, bài của họ sẽ có ở tab Bạn bè." |
| Lỗi trang đầu | `StateView.failure`, "Thử lại" đọc lại trang đầu |
| Mất mạng | `StateView.failure` với câu mất mạng, "Thử lại" |
| Lỗi trang sau | Giữ danh sách, cuối danh sách có câu lỗi và "Thử lại" |

- Tên và "@tên người dùng" dài thì cắt bằng dấu ba chấm. Cỡ chữ 130% ở khung 360 × 800 không tràn.
- Trình đọc màn hình đọc nút là nhãn kèm tên ("Theo dõi lại Minh Anh"), đọc phần ảnh và tên là một nút (§11 A6).
- Mọi chuỗi đã có sẵn trong app, phiếu không thêm khoá mới.

## 5. Giao diện tích hợp & Dữ liệu

Hai route đọc mới (`{accountId}` là `accountId` của hồ sơ đang mở):

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/profiles/{accountId}/followers` | Path `accountId`: uuid, bắt buộc · Query `limit`: int, tuỳ chọn, 1–50, mặc định 20 (gửi 20) · `offset`: int, tuỳ chọn, ≥ 0 | `{ success, data: ProfileSummary[], pagination: { limit, offset, total } }` |
| `GET /api/app/v1/community/profiles/{accountId}/following` | Như trên | Như trên |

`ProfileSummary` (§3.2), đọc bằng `ProfileSummaryDto` và `toAuthor` sẵn có:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `accountId` | uuid | — | Khoá dòng, theo dõi, mở RD-08 |
| `displayName` | string | ✔ | Tên; trống thì "Người dùng" |
| `username` | string | ✔ | "@…" |
| `avatar` | `MediaRef` | ✔ | Ảnh nhỏ (`thumbUrl`) |
| `isFollowing` | boolean | — | Nhãn nút |

Route app đã gọi, dùng lại nguyên:

| Method · Path | Phần đọc |
|---|---|
| `PUT` · `DELETE /api/app/v1/community/profiles/{accountId}/follow` | `isFollowing`. Tự idempotent, không gửi `Idempotency-Key` |
| `GET /api/app/v1/community/me/profile` | `followerCount`, `followingCount` (FR-T183-6) |

Đã đối chiếu mã backend `travel-backend` `origin/main` `cc1c870` (`CommunityFollowController`, `CommunityFollowService.list`): danh sách bỏ người chặn hai chiều, `total` đếm cùng điều kiện, thứ tự `created_at` giảm dần.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách chỉ sống khi tấm đang mở. `avatar` là URL ký: không lưu, không ghi log.

## 6. Quy tắc nghiệp vụ & Biên

1. Nhãn nút lấy theo thao tác trong phiên, chưa có thì theo `isFollowing` máy chủ trả.
2. Bỏ theo dõi rồi đóng tấm, mở lại "Đang theo dõi": người đó không còn, vì danh sách đọc lại từ máy chủ. Mở lại khi máy chủ chưa kịp nhận lệnh thì có thể còn thấy, với nút "Theo dõi".
3. Vị trí trang sau (`offset`):
   - Tấm "Người theo dõi": số người đã tải.
   - Tấm "Đang theo dõi": số người đã tải mà mình còn đang theo dõi. Máy chủ đã bỏ những người vừa bỏ theo dõi, nên tính theo số đã tải thì sót đúng bằng số người vừa bỏ.
   - Chỉ ở tấm "Đang theo dõi": trước khi tải trang sau, chờ các lệnh theo dõi đang gửi xong. Trong lúc đang tải mà có lệnh theo dõi hoặc bỏ theo dõi thì bỏ kết quả đó, tải lại với vị trí mới.
4. Hết danh sách khi `offset` cộng số người vừa nhận đã bằng hoặc hơn `total`, hoặc trang vừa nhận rỗng. Trang chỉ gồm người đã có thì tải tiếp ngay trang sau với `offset` cộng thêm số vừa nhận; khi đã nhận được người mới thì `offset` lại tính theo mục 3.
5. Danh sách trên máy chủ đổi do người khác, giữa hai lần tải:
   - Có người mới theo dõi mình: trang sau trùng vài dòng, bỏ dòng trùng.
   - Có người rời danh sách (bỏ theo dõi mình, xoá tài khoản, chặn mình): trang sau có thể sót đúng bằng số người vừa rời. Chấp nhận, vì contract phân trang theo vị trí; đóng rồi mở lại tấm là đủ (§11 A7).
6. Bấm dồn một nút khi lệnh trước chưa xong thì bỏ qua (cách hiện có của `setFollowing`).
7. Đóng tấm khi lệnh theo dõi còn chạy: lệnh vẫn hoàn tất, hai số vẫn được đọc lại. Lỗi thì báo ở màn đang xem.
8. Hai lần đọc lại hồ sơ về ngược thứ tự: chỉ lấy lần gửi sau cùng.
9. Hết phiên hoặc đổi tài khoản: kết quả về muộn không được ghi vào hồ sơ của tài khoản mới.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Theo dõi hoặc bỏ theo dõi người vừa xoá tài khoản hoặc vừa chặn mình | Nút về như cũ, câu của máy chủ hiện trên tấm; dòng giữ nguyên |
| `COMMUNITY_BLOCKED` (409) · Bạn đã chặn người này. Bỏ chặn để tiếp tục. · You have blocked this user. Unblock to continue. | Theo dõi người mình đã chặn ở máy khác | Như trên |
| `COMMUNITY_FOLLOW_SELF` (422) · Bạn không thể tự theo dõi mình. · You cannot follow yourself. | Không xảy ra từ danh sách của mình | Như trên |
| `COMMUNITY_PROFILE_PRIVATE` (403) · Tài khoản này đang riêng tư. · This account is private. | Không xảy ra với chủ hồ sơ | Lỗi chung có Thử lại |
| `COMMON_VALIDATION_FAILED` (422) · câu theo `account-api.md` §4.1 | `limit`, `offset` sai | Lỗi chung có Thử lại |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Theo cách chung của `ApiClient` |
| Mất mạng, 5xx, sai hình dạng dữ liệu | Đọc danh sách | Theo bảng §4 |

## 8. NFR liên quan

NFR-02 (không log tên, tên người dùng, URL ảnh) · NFR-10 (đủ bốn trạng thái) · NFR-12 (chuỗi qua tệp ngôn ngữ).

## 9. Acceptance Criteria (EARS)

- **AC-T183-1** — WHEN người dùng chạm "{n} người theo dõi" hoặc "{n} đang theo dõi", THE SYSTEM SHALL mở tấm cùng tên và hiện người thật từ máy chủ, theo thứ tự máy chủ trả.
- **AC-T183-2** — WHEN người dùng bỏ theo dõi một người trong danh sách, THE SYSTEM SHALL giữ nguyên dòng đó và đổi nút thành "Theo dõi" (tấm "Đang theo dõi") hoặc "Theo dõi lại" (tấm "Người theo dõi") (AC-KP-69.1).
- **AC-T183-3** — IF máy chủ từ chối lệnh theo dõi hoặc mất mạng, THEN THE SYSTEM SHALL trả nút về trạng thái trước đó và hiện câu lỗi trên tấm.
- **AC-T183-4** — WHEN người dùng cuộn tới cuối và còn người chưa tải, THE SYSTEM SHALL tải trang sau, không lặp ai và không sót ai do các lần theo dõi, bỏ theo dõi của chính người dùng trong tấm.
- **AC-T183-5** — WHEN người dùng chạm ảnh hoặc tên một người, THE SYSTEM SHALL đóng tấm và mở trang của người đó.
- **AC-T183-6** — WHEN máy chủ đã nhận một lệnh theo dõi, bỏ theo dõi hoặc chặn, gửi từ tấm hoặc từ màn mở sau tấm, THE SYSTEM SHALL cập nhật hai số ở Trang cá nhân mà không hiện lại trạng thái đang tải.
- **AC-T183-7** — IF danh sách rỗng, đọc lỗi hoặc mất mạng, THEN THE SYSTEM SHALL hiện đúng trạng thái ở §4, không hiện tên mẫu.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T183-1 | Repository: `followers` của `a1`, `limit` 20, `offset` 0, trả hai người và `total` 42 | Gọi `GET /api/app/v1/community/profiles/a1/followers?limit=20&offset=0`; hai `AuthorRef` đúng thứ tự, `total` 42. `following` gọi đúng đường dẫn `/following` |
| TC-T183-2 | Repository: `displayName` null, `username` null, `avatar` null; dòng khác có `avatar` | "Người dùng", `username` null, không ảnh; dòng kia dùng `thumbUrl` |
| TC-T183-3 | Repository: thiếu `pagination`; `data` không phải danh sách; mất mạng | `ServerFailure`, `ServerFailure`, `OfflineFailure` |
| TC-T183-4 | Widget: hồ sơ 3 và 5, chạm "3 người theo dõi" rồi đóng, chạm "5 đang theo dõi". Kho giả riêng của ca, người tên "Người 1", "Người 2"… | Tấm "Người theo dõi", rồi tấm "Đang theo dõi"; đúng người và thứ tự kho giả trả; không có "Minh Anh", "Quốc Huy" của `AppState` |
| TC-T183-5 | Widget: tấm "Đang theo dõi", chạm "Đang theo dõi" ở dòng đầu, chạm lại | Dòng vẫn ở chỗ cũ, nút thành "Theo dõi", rồi về "Đang theo dõi"; máy chủ nhận bỏ theo dõi rồi theo dõi đúng `accountId` |
| TC-T183-6 | Widget: tấm "Người theo dõi" có một người mình chưa theo dõi | Nút "Theo dõi lại"; chạm thì thành "Đang theo dõi" |
| TC-T183-7 | Widget: máy chủ trả 409 `COMMUNITY_BLOCKED`; rồi mất mạng | Nút về như cũ; câu "Bạn đã chặn người này. Bỏ chặn để tiếp tục." rồi câu mất mạng, nằm trong tấm |
| TC-T183-8 | Controller, 45 người, "Đang theo dõi": tải trang đầu, bỏ theo dõi 3 người, tải tới hết. Kho giả bỏ người khỏi danh sách như máy chủ | Đủ 45 người, không trùng; lần tải thứ hai có `offset` 17 |
| TC-T183-9 | Controller, "Đang theo dõi": đang tải trang sau thì bỏ theo dõi một người, máy chủ xử lý bỏ theo dõi trước | Kết quả cũ bị bỏ, tải lại với `offset` 19, đủ người |
| TC-T183-10 | Controller, "Người theo dõi", 45 người: theo dõi lại 3 người giữa chừng; một người mới theo dõi mình trước khi tải trang hai | `offset` vẫn là 20, dòng trùng bị bỏ, đủ 45 người đầu |
| TC-T183-11 | Widget: trang sau lỗi, bấm "Thử lại" | 20 người đầu còn nguyên, có câu lỗi; thử lại được thì hiện tiếp |
| TC-T183-12 | Widget: đang tải; rỗng ở từng tấm; lỗi máy chủ; mất mạng rồi "Thử lại" | Đúng từng dòng của bảng §4 |
| TC-T183-13 | Widget: chạm tên một người | Tấm đóng, navigator nhận `openPerson` đúng `accountId` |
| TC-T183-14 | Widget: 5 đang theo dõi, bỏ theo dõi một người, đóng tấm | "4 đang theo dõi"; không có `StateView` nào hiện giữa chừng; tên và giới thiệu giữ nguyên |
| TC-T183-15 | Widget: bỏ theo dõi rồi đóng tấm ngay, máy chủ trả lời sau; lần khác đọc lại hồ sơ lỗi | Số đổi sau khi máy chủ nhận; đọc lỗi thì giữ số cũ, không có câu báo |
| TC-T183-16 | `refreshCounts`: hai lần đọc về ngược thứ tự; hồ sơ trả về của tài khoản khác; ảnh vừa đổi trong lúc đọc | Lấy số của lần gửi sau; bỏ qua; ảnh đang hiện giữ nguyên |
| TC-T183-17 | Widget: cỡ chữ 130%, khung 360 × 800, tên và tên người dùng dài | Không lỗi tràn khung; nút theo dõi cao ít nhất 48 |
| TC-T183-18 | Trình đọc màn hình | Hai số là nút; nút trong dòng đọc "Theo dõi lại {tên}", "Đang theo dõi {tên}" |
| TC-T183-19 | Staging, không token: cả hai route | Lỗi chưa đăng nhập |
| TC-T183-20 | Staging, có `STAGING_ID_TOKEN`: hai danh sách của chính mình | Đọc được; `total` khớp `followerCount`, `followingCount` của hồ sơ |
| TC-T183-21 | Widget: bỏ theo dõi rồi đóng tấm ngay, máy chủ trả lỗi sau đó | Câu lỗi hiện ở Trang cá nhân; hai số giữ nguyên |
| TC-T183-22 | Widget: mở tấm, chạm một người để mở trang của họ, chặn người đó khi Trang cá nhân còn nằm dưới, quay lại | Hai số theo hồ sơ vừa đọc lại |
| TC-T183-23 | Widget: hồ sơ 0 và 0 | Hai nút cao ít nhất 48; chạm từng nút mở đúng tấm với câu rỗng ở §4 |

Smoke: SP-46 (TEST_PLAN), hai tài khoản trên staging.

## 11. Giả định & Câu hỏi mở

- **A1 — Type B, Sang cho đổi 30/12/2026** (treo hard rule #3 cho đúng các dòng dưới). Ca khác đỏ thì dừng, báo Sang.

  | File · ca | Cũ | Mới | Vì sao |
  |---|---|---|---|
  | `test/features/profile/presentation/me_screen_profile_test.dart` · "Q2 · chạm số người theo dõi không mở tấm tên mẫu" | Không có `BottomSheet`, không có chữ "Người theo dõi" | Tấm "Người theo dõi" mở, hiện người kho giả của ca trả ("Người 1"), không có "Minh Anh", "Quốc Huy" của `AppState` | TASK-016 §11 Q2 chỉ khoá nút cho tới phiếu này |
  | `test/me_screen_test.dart` · "người theo dõi: theo dõi lại và bỏ theo dõi" | Dựng thẳng tấm với tên mẫu trong `AppState` | Bỏ; thay bằng TC-T183-5, TC-T183-6 | Tấm không còn đọc tên mẫu |
  | `test/me_screen_test.dart` · "người theo dõi: nút trong tấm đổi nhãn ngay sau khi theo dõi" | Như trên | Bỏ; thay bằng TC-T183-6 | Như trên |

  Hàm dựng `_openFollowers` và import tấm trong `me_screen_test.dart` bỏ theo hai ca này. Hàm dựng `_pump` của `me_screen_profile_test.dart` gắn thêm cổng cộng đồng giả; việc này không đổi kỳ vọng ca nào.
- A2: mở RD-08 thì đóng tấm trước, theo prototype (`user08` gọi `app.close()`). Quay lại không tự mở lại tấm.
- A3: "@tên người dùng" trong dòng chưa có ở prototype RD-36i. Thêm vì hai người có thể trùng tên hiển thị, và RD-03, RD-47 đã hiện như vậy.
- A4: câu rỗng của "Người theo dõi" nhắc check-in, trong khi check-in còn "Sắp có" (B-32). Phiếu giữ đúng chữ trong page spec.
- A5: hai số ở RD-36 không tự đổi khi có người khác theo dõi mình lúc đang mở trang; mở lại trang mới thấy.
- A6: nhãn trình đọc màn hình là chữ trên nút kèm tên ("Đang theo dõi Minh Anh"). Prototype đọc theo việc sẽ làm ("Bỏ theo dõi Minh Anh"). Chọn chữ trên nút để người dùng điều khiển bằng giọng nói gọi đúng chữ họ thấy, và không thêm khoá chuỗi.
- A7: người khác rời danh sách đúng lúc mình đang cuộn thì có thể sót vài người tới khi mở lại tấm (§6 mục 5). Sửa hẳn cần Backend phân trang bằng con trỏ, tức là đổi contract; phiếu không làm.
- **Q1** (không chặn): có cho xem danh sách theo dõi của người khác ở RD-08 không? Backend đã cho phép với hồ sơ công khai, design và PRD chưa có. Đề xuất: chưa làm; muốn làm thì sửa page spec RD-08 trước.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_repository.dart` — sửa (`FollowListKind`, `fetchFollowList` ở `PeopleRepository`)
- `lib/core/shared/community/data/people_api.dart` — sửa (hai đường dẫn, `followList`)
- `lib/core/shared/community/data/remote_people_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (người theo dõi lấy theo `followsMe`, đang theo dõi lấy theo `_following`, thêm sau xếp trước, bỏ người đã chặn)
- `lib/features/profile/domain/my_profile.dart` — sửa (`withCounts`)
- `lib/features/profile/state/my_profile_controller.dart` — sửa (`refreshCounts`)
- `lib/features/profile/state/follow_list_controller.dart` — tạo mới
- `lib/features/profile/presentation/sheets/followers_sheet.dart` — sửa (viết lại, đọc máy chủ)
- `lib/features/profile/presentation/me_screen.dart` — sửa (hai nút số, mở tấm, đọc lại số)
- `test/core/shared/community/remote_people_repository_test.dart` — sửa (TC-T183-1 đến 3)
- `test/features/profile/state/follow_list_controller_test.dart` — tạo mới (TC-T183-8 đến 10)
- `test/features/profile/state/my_profile_controller_test.dart` — sửa (TC-T183-16)
- `test/features/profile/presentation/followers_sheet_test.dart` — tạo mới (TC-T183-4 đến 7, 11 đến 15, 17, 18, 21 đến 23)
- `test/features/profile/presentation/me_screen_profile_test.dart` — sửa (Type B §11 A1)
- `test/me_screen_test.dart` — sửa (Type B §11 A1)
- `test/staging/community_people_staging_test.dart` — sửa (TC-T183-19, 20)
- `test/support/fake_follow_repository.dart` — tạo mới (kho giả của hai danh sách, dùng chung cho ba file test)

Sổ cập nhật cùng PR theo rule 13, không tính vào 24 file: `scripts/dashboard/data.mjs` (việc J5 đang gộp hai việc: gỡ phần danh sách theo dõi, giữ phần tìm theo tên người dùng ở cột "Cần viết phiếu"), `docs/progress/CHECKLIST-TINH-NANG.md`, `docs/progress/BLOCKERS.md` (B-16, §1), journal của phiếu.
