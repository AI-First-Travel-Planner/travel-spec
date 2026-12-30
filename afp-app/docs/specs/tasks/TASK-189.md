# TASK-189: Thẻ Check-in ở trang người khác RD-08 và trang của mình RD-36

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 2 màn, 1 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (2/7)
**Dependencies**: TASK-188 (blocks) — model và cách đọc bài check-in, thẻ bài thật · TASK-111, TASK-172 (blocks, đã vào `main`) — RD-08, RD-36 đang có · `community-api.md` v0.3 §2.12, §3.14 (contract, đã ký; staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-189` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/core/l10n/strings.dart` với TASK-034, 040, 042, 045, 046, 047, 048, 175; `lib/core/shared/community/data/mock_community_repository.dart`, `lib/core/shared/community/domain/community_repository.dart` với TASK-162, 164, 188, 195; `test/features/profile/presentation/me_screen_trips_test.dart` với TASK-192; `lib/features/profile/presentation/me_screen.dart`, `test/me_screen_test.dart` với TASK-048, 192; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 188, 190, 192, 193, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 190, 191, 192, 193, 194, 195. Làm sau TASK-188, trước TASK-192. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Tách chuỗi bảy phiếu Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

RD-08 chưa có thẻ Check-in, còn thẻ Check-in ở RD-36 luôn trống vì đọc danh sách trong bộ nhớ của bản giao diện cũ. Phiếu này cho hai màn đọc bài check-in thật của từng người.

**Trong phạm vi:**
- RD-08: thẻ "Check-in {n}", bài check-in xen trong thẻ Tất cả, thành phố đã tới tính cả nơi check-in.
- RD-36: thẻ "Check-in {n}", thẻ Tất cả và tấm thành phố dùng bài thật của mình.
- Bỏ lớp `Checkin`, `CheckinCard` và danh sách `checkins` trong `AppState`.

**Ngoài phạm vi:**
- Nút tạo check-in ở thẻ trống của RD-36: TASK-192. Tới lúc đó thẻ trống vẫn ghi "Sắp có".
- Sửa, xoá từ thẻ bài: TASK-193.
- Đọc quá 50 bài mỗi người (§11 A3).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-70: AC-KP-70.1 · FR-KP-68: AC-KP-68.3 · FR-KP-62: AC-KP-62.3 (phần hiện) |
| FEATURE-LIST | F-62, F-68, F-70 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09; xem trang một người |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 · ADR-AP-01 (`people`, `profile`) |
| Design | `afp-design/app/pages/rd-08-trang-nguoi-khac.md`, `rd-36-trang-ca-nhan.md` (phần check-in sửa cùng PR spec) · export `rd-08-trang-nguoi-khac.png`, `rd-36-trang-ca-nhan.png` và `@states` của hai trang |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.3 (signed) §2.12 `GET profiles/{accountId}/check-ins`, §3.14, §4 |
| Backend thật | `travel-backend` `origin/main`: `CheckInController`, `CheckInQueryService` (mới trước; bài của mình có cả mức riêng tư) |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · **TASK-189 thẻ Check-in ở RD-08, RD-36** · TASK-190 chụp, chọn, tải ảnh · TASK-191 chọn nơi · TASK-192 viết và đăng · TASK-193 sửa, xoá, đổi người xem · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T189-1 — Đọc bài check-in của một người.** Lấy 50 bài mới nhất bằng `GET …/profiles/{accountId}/check-ins`, dùng chung cho hai màn. Đăng, sửa, gỡ bài ở nơi khác trong app thì danh sách đang mở đọc lại.
- **FR-T189-2 — RD-08.** Ba thẻ "Tất cả", "Check-in {n}", "Chuyến đi {n}". Thẻ Tất cả xếp hai loại theo lúc đăng, mới trước. Thẻ Check-in trống ghi "{tên} chưa chia sẻ check-in nào.".
- **FR-T189-3 — RD-36.** Thẻ Check-in và phần đầu thẻ Tất cả hiện bài thật bằng cùng thẻ bài với RD-60; chạm thì mở RD-09. Thẻ trống giữ như hiện nay.
- **FR-T189-4 — Thành phố đã tới.** Bản đồ và tấm thành phố ở RD-08, RD-36 tính cả thành phố của nơi check-in (AC-KP-68.3). Tấm thành phố ghi "{n} chuyến đi · {m} check-in", loại nào không có thì bỏ, chạm một check-in thì mở RD-09. Ở RD-08 chỉ gồm bài người xem thấy được.
- **FR-T189-5 — Mỗi phần tự báo lỗi.** Bài check-in lỗi thì chuyến đi vẫn hiện, và ngược lại; Thử lại chỉ đọc lại phần lỗi.

## 4. Giao diện & Trạng thái

Theo `rd-08-trang-nguoi-khac.md`, `rd-36-trang-ca-nhan.md`. Thẻ bài là `PostCard` có sẵn.

| Trạng thái | RD-08 | RD-36 |
|---|---|---|
| Đang tải | Vùng bài: `StateView.loading` tới khi cả hai phần có kết quả | Thẻ Check-in: `StateView.loading`; thẻ Tất cả: khung chờ ở phần chưa xong |
| Rỗng | Cả hai phần trống: như hiện nay; một phần trống: câu của thẻ đó | Thẻ Check-in: "Bạn chưa check-in nơi nào" và "Sắp có" như hiện nay |
| Lỗi | Phần lỗi hiện `StateView` có Thử lại ở đầu thẻ Tất cả và trong thẻ của nó; phần kia vẫn hiện | Như RD-08. Check-in lỗi mà chưa có chuyến nào thì thẻ Tất cả vẫn còn lời mời "Lên lịch với AI" |
| Mất mạng | `StateView` mất mạng, Thử lại | Như RD-08 |
| Hồ sơ riêng tư | Một câu của máy chủ cho cả vùng bài, không có Thử lại, không lặp hai lần | — |
| Chưa đọc được hồ sơ của mình | — | Phần check-in chờ theo hồ sơ lần đầu; sau đó chỉ đọc lại khi đổi mã tài khoản hoặc bài thay đổi, hồ sơ đọc lại thì giữ danh sách đang có; hồ sơ lỗi thì lỗi báo ở đầu trang như hiện nay, thẻ Check-in hiện cùng lỗi có Thử lại |

Số trên thẻ: tổng của máy chủ trừ số bài đã ẩn trong phiên; bằng 0 hoặc chưa đọc được thì chỉ ghi "Check-in".

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/community/profiles/{accountId}/check-ins`** (`community-api.md` v0.3 §2.12) — Bearer.

Request query:

| Tham số | Kiểu | Bắt buộc | Giá trị app gửi |
|---|---|---|---|
| `limit` | integer 1–50 | không | `50` |
| `offset` | integer ≥ 0 | không | `0` |

Response `200`: `{ success, data: CheckIn[], pagination: { total, limit, offset } }`. `CheckIn` như TASK-188 §5; app dùng thêm `pagination.total`. Mới trước; bài của mình gồm cả "Chỉ mình tôi".

## 5b. Data model & Migration

n/a: không lưu cục bộ. `AppState.checkins` chỉ nằm trong bộ nhớ, bỏ đi không mất dữ liệu của ai.

## 6. Quy tắc nghiệp vụ & Biên

1. Một bài sai hình dạng thì bỏ riêng bài đó, như TASK-188 §6.1.
2. `403 COMMUNITY_PROFILE_PRIVATE` ở phần nào cũng tính là hồ sơ riêng tư: hiện một câu cho cả vùng.
3. Bài đã ẩn riêng lẻ không hiện, không tính thành phố, không tính vào số trên thẻ. Ẩn cả người chỉ tác động bảng tin như hiện nay.
4. Thành phố lấy từ `place.destinationName`, tra trong danh mục nơi đến của app; không có toạ độ thì bỏ qua. "TP.HCM" và "Hồ Chí Minh" là một.
5. Tổng lượt thích ở RD-08 cộng thêm phần vừa thích, bỏ thích trong phiên của cả bài check-in.
6. RD-08 bỏ chặn xong thì đọc lại cả bài check-in.
7. RD-36 đổi tài khoản thì không giữ bài của người trước.
8. Nút Lưu trên bài của mình giữ như RD-60: máy chủ trả "Đây là bài của bạn.", nút trở về như cũ (TASK-188 §6.7).
9. RD-08 không import `features/profile` (giữ TC-T168-12); phần dùng chung nằm ở `lib/core/shared/community/`.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Hồ sơ riêng tư | `COMMUNITY_PROFILE_PRIVATE` (403) | "Tài khoản này đang riêng tư." · "This account is private." | Một câu, không Thử lại |
| Không có người này, đã chặn nhau | `COMMUNITY_PROFILE_NOT_FOUND` (404) | "Không tìm thấy người dùng." · "User not found." | Như phần chuyến hiện nay |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Theo §4 |
| Phiên hết | `AUTH_*` (401) | theo máy chủ | Xử lý chung của `ApiClient` |

## 8. NFR liên quan

- NFR-02: app không tự ghi log bài, tên nơi, mã tài khoản. Nhật ký gỡ lỗi của bản dev, staging vẫn có đường dẫn API kèm mã tài khoản và tên nơi như các route hiện nay; bản prod không có nhật ký này.
- NFR-10: đủ bốn trạng thái cho mỗi phần.
- NFR-11: ba thẻ cuộn ngang được ở 360dp, cỡ chữ 130%; vùng chạm ≥ 48dp.

## 9. Acceptance Criteria (EARS)

- **AC-T189-1** — WHEN mở trang của một người, THE SYSTEM SHALL hiện các bài check-in mà người xem được phép thấy, kèm số bài trên thẻ (AC-KP-70.1).
- **AC-T189-2** — WHEN mở thẻ Check-in ở trang của mình, THE SYSTEM SHALL hiện tối đa 50 bài check-in mới nhất của mình, kể cả bài "Chỉ mình tôi".
- **AC-T189-3** — WHEN một người đã check-in ở một thành phố có toạ độ, THE SYSTEM SHALL đưa thành phố đó lên bản đồ đã tới (AC-KP-68.3).
- **AC-T189-4** — IF đọc bài check-in lỗi, THEN THE SYSTEM SHALL vẫn hiện chuyến đi và cho thử lại riêng phần check-in.
- **AC-T189-5** — IF hồ sơ riêng tư, THEN THE SYSTEM SHALL hiện đúng một câu báo và không hiện số 0.
- **AC-T189-6** — WHEN người đó chưa có check-in, THE SYSTEM SHALL ghi rõ là chưa có, không hiện bài mẫu.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T189-1 | data | Đọc bài của `a1`, máy chủ trả 2 bài, `total` 73 | `GET community/profiles/a1/check-ins?limit=50&offset=0`; 2 bài đúng thứ tự; tổng 73 |
| TC-T189-2 | data | Một bài thiếu `place` trong ba bài | Còn 2 bài, không lỗi |
| TC-T189-3 | data | `403 COMMUNITY_PROFILE_PRIVATE` | Giữ mã và câu "Tài khoản này đang riêng tư." |
| TC-T189-4 | state | Đang xem, một bài của mình đổi ở nơi khác | Danh sách đọc lại đúng một lần |
| TC-T189-5 | unit | Chuyến đi Hội An, check-in ở Đà Nẵng và ở nơi ngoài danh mục | Hai thành phố: Hội An, Đà Nẵng |
| TC-T189-6 | widget | RD-08: 2 check-in, 1 chuyến | "Tất cả", "Check-in 2", "Chuyến đi 1"; thẻ Tất cả có ba bài, mới trước |
| TC-T189-7 | widget | RD-08: bấm thẻ Check-in | Hai `PostCard`, không có `SharedTripTile` |
| TC-T189-8 | widget | RD-08: không có check-in, có một chuyến; bấm thẻ Check-in | "{tên} chưa chia sẻ check-in nào." |
| TC-T189-9 | widget | RD-08: check-in lỗi máy chủ, chuyến đọc được; bấm Thử lại | Chuyến vẫn hiện; chỉ phần check-in đọc lại |
| TC-T189-10 | widget | RD-08: cả hai phần trả `COMMUNITY_PROFILE_PRIVATE` | Câu của máy chủ hiện đúng một lần, không có nút Thử lại |
| TC-T189-11 | widget | RD-36: hai bài thật, một bài mức `private` | "Check-in 2"; chạm bài thì mở RD-09 của bài đó |
| TC-T189-12 | widget | RD-36: đang tải; mất mạng; rỗng | Khung chờ; câu mất mạng và Thử lại; "Sắp có" |
| TC-T189-13 | widget | RD-36: check-in ở Huế, bấm Huế trên bản đồ | Tấm thành phố có tên nơi check-in và "1 check-in" |
| TC-T189-17 | widget | RD-08: có check-in ở Huế, không có chuyến nào tới Huế; chạm ghim Huế, chạm check-in | Tấm ghi "1 check-in", không ghi "0 chuyến đi"; mở RD-09 của bài đó |
| TC-T189-18 | widget | RD-36: check-in lỗi, chưa có chuyến | Khối lỗi có Thử lại và nút "Lên lịch với AI" |
| TC-T189-14 | widget | RD-36: đổi tài khoản khi lần đọc trước còn chờ | Không thấy bài của tài khoản trước |
| TC-T189-15 | widget | RD-08, RD-36 ở 360×640, cỡ chữ 130% | `tester.takeException()` là `null` |
| TC-T189-16 | staging | Tài khoản thử đọc bài check-in của mình và của một người khác | Không lỗi; `total` ≥ số bài nhận được |

SP: SP-55 (`TEST_PLAN.md`, cùng PR spec).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:** tách chuỗi bảy phiếu.

**Sang duyệt 31/12/2026:**
- **A1 — Đổi kỳ vọng của test cũ** (hard rule #3). Các ca này ghi nhận việc "chưa có check-in" hoặc dựng bài từ `AppState`.

| File · ca | Đang kiểm | Đổi thành |
|---|---|---|
| `person_screen_test.dart` · "FR-T092-3, FR-T111-6 …" | `Check-in 2` không có | Có đúng một |
| `person_screen_test.dart` · "bài đã ẩn riêng lẻ không hiện …" | Không có chữ "Check-in" | Có "Check-in 1" |
| `person_screen_test.dart` · "TC-T111-14 … hai thẻ" | Không có thẻ Check-in | Ba thẻ, có "Check-in 2" |
| `person_screen_test.dart` · "phần phụ lỗi thì ẩn mục đó; bài lỗi có Thử lại riêng" | Chuyến lỗi thì không có "Đã tới" | Có "Đã tới 1 thành phố", lấy từ check-in; phần còn lại giữ nguyên |
| `person_visited_cities_test.dart` · "TC-T168-4: bài check-in không tính" | Danh sách trống; bài lấy từ `fetchPosts` | Có Đà Nẵng, nơi của hai bài mẫu; bài lấy từ `fetchCheckins` |
| `me_screen_test.dart` · "có check-in: thẻ bài hiện … thích và lưu được" | Bài từ `AppState`; có nút lưu | Bài từ máy chủ giả; thích được; bấm Lưu thì báo "Đây là bài của bạn." và nút về như cũ |
| `me_screen_test.dart` · "cỡ máy nhỏ và chữ 130% …" | Bài từ `AppState` | Bài từ máy chủ giả, kỳ vọng giữ nguyên |
| `me_screen_profile_test.dart` · TC-T171-4 | Ảnh đại diện trên `CheckinCard` lấy từ hồ sơ | Ảnh đại diện trên `PostCard` lấy từ `author` của bài; chưa có ảnh thì chữ tắt |

Các ca sau **giữ nguyên kỳ vọng**, chỉ đổi dữ liệu giả thành "người này chưa có check-in" vì chúng kiểm riêng phần chuyến: `person_screen_test.dart` TC-T168-6 "chuyến lỗi mạng …", TC-T168-8, TC-T168-9, TC-T168-13 và "§6.2: ẩn bài khi bản đồ lớn đang mở …". Bản giả hồ sơ riêng tư trả cùng mã `COMMUNITY_PROFILE_PRIVATE` cho phần check-in. Ba file dựng `MeScreen` mà chưa gắn kho người dùng (`me_screen_trips_test.dart`, `me_screen_test.dart` hàm `_openAvatarPage`, `bug_041_session_end_trip_reads_test.dart`) được gắn bản giả trả danh sách rỗng, không đổi kỳ vọng.

**Giả định:**
- **A2** — RD-36 xếp bài check-in trước, chuyến sau trong thẻ Tất cả như hiện nay, vì danh sách chuyến không có lúc đăng.
- **A3** — Đọc 50 bài mới nhất, giống phần chuyến ở RD-08 (TASK-111 A1). Người có hơn 50 bài thì số trên thẻ vẫn đúng, bài cũ hơn chưa xem được. Đọc thêm khi cuộn cần đổi cả hai phần, làm phiếu riêng khi có người vượt mức.
- **A4** — Đổi ảnh đại diện xong, thẻ bài của mình hiện ảnh mới từ lần đọc bài kế tiếp.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/core/shared/community/data/people_api.dart` — sửa
- `lib/core/shared/community/data/remote_people_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (bản giả: `fetchCheckins` trả check-in, `fetchPosts` chỉ còn trả chuyến, để RD-08 không hiện một bài hai lần)
- `lib/core/shared/community/domain/community_repository.dart` — sửa (`PeopleRepository.fetchCheckins`)
- `lib/core/shared/community/state/person_checkins.dart` — tạo mới
- `lib/features/people/state/person_controller.dart` — sửa
- `lib/features/people/presentation/person_screen.dart` — sửa
- `lib/features/people/presentation/widgets/person_city_sheet.dart` — sửa
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/features/profile/presentation/sheets/city_sheet.dart` — sửa
- `lib/features/profile/presentation/widgets/checkin_card.dart` — xoá
- `lib/core/models/me_content.dart` — xoá
- `lib/app/app_state.dart` — sửa (bỏ `checkins`)
- `lib/core/l10n/strings.dart` — sửa (bỏ chuỗi chỉ `CheckinCard` dùng)
- `test/core/shared/community/remote_people_repository_test.dart` — sửa (thêm ca)
- `test/features/people/person_screen_test.dart` — sửa (§11 A1, thêm ca, gồm ca `state`)
- `test/features/people/person_visited_cities_test.dart` — sửa (§11 A1, thêm ca)
- `test/me_screen_test.dart` — sửa (§11 A1)
- `test/features/profile/presentation/me_screen_profile_test.dart` — sửa (§11 A1)
- `test/features/profile/presentation/me_screen_trips_test.dart` — sửa (gắn bản giả, thêm ca check-in)
- `test/app/bug_041_session_end_trip_reads_test.dart` — sửa (gắn bản giả)
- `test/staging/community_people_staging_test.dart` — sửa (thêm ca)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
