# TASK-125: RD-04 — Tìm tổng hợp (giao diện trên dữ liệu mẫu)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-089, TASK-094 (blocks, đã merge) — `CommunityNavigator`, `communityInteractionsProvider`, `CommunityAvatar`, dữ liệu mẫu cộng đồng · `docs/rd-spec/api-contracts/search.md` v0.1-draft (contract, chưa ký, staging chưa có) — chạy bằng dữ liệu mẫu
**Parallel**: no — đụng ba file l10n (`app_vi.arb`, `app_localizations.dart`, `app_localizations_vi.dart`) với TASK-121, 122, 124 và các phiếu có chuỗi mới; `app_icons.dart` với TASK-052, 086, 089, 099, 119; `lib/app/community_navigator.dart` với TASK-089, 113, 114; `lib/core/shared/community/domain/community_navigator.dart` với TASK-089; `fake_community_navigator.dart` với TASK-089, 108 (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt 27/12/2026 bản `9d4444f`. Sửa sau khi duyệt cùng ngày: lọc hai chiều chặn, nguồn trạng thái theo dõi, thêm TC-20 đến 24, A8 đến A10; `/task-review` chấm lại PASS, Sang duyệt phần sửa 27/12/2026. Quy trình cỡ L (rule 11): vượt trần 12 file của cỡ M. Ledger: `travel-connect/docs/progress/journal/2026-12-27-plan-6-man-rd.md`.

## 1. Mục đích & Phạm vi

Nút Tìm ở Khám phá mở màn RD-04 thật thay cho màn chờ: một ô tìm cho người, bài check-in, lịch trình chia sẻ, địa điểm, chỗ ở, tour, sự kiện. Gõ không dấu được, có Tìm gần đây.

Staging chưa có API tìm. Màn chạy trên dữ liệu mẫu ở bản dev và staging. **Bản prod vẫn mở màn chờ**, không chứa dữ liệu mẫu.

**Trong phạm vi:** khung 04, 04b, 04c, 04d, 04e, 04f, 04h; điểm gắn dữ liệu mẫu chỉ có ở dev và staging, dùng lại cho các phiếu sau của kế hoạch 6 màn.

**Ngoài phạm vi:**
- Trang sự kiện (khung 04g, TASK-126), Tour (RD-19, TASK-034), Đóng góp địa điểm (RD-42): mở màn chờ.
- Bản nối API `Remote…`, DTO: phiếu nối backend, khi contract được ký.
- Lọc theo điểm đến (`destinationId` của §2.2): page spec không có bộ lọc này.
- Xoá từng lời tìm (contract §2.4): page spec chỉ có "Xoá hết".

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-65: AC-KP-65.1, 65.2, 65.3, 65.4 · FR-KP-69 (nút Theo dõi) · BR-01 |
| FEATURE-LIST | F-65 (Should, Cần CR: làm được, phiếu CR với khách đi riêng) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, R-12.1 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 (đổi repository bằng override) · ADR-AP-01 (bảng feature, có `search`) |
| Design | `specs/afp-design/app/pages/rd-04-tim.md`; export `rd-04-tim.png`, `rd-04-tim@states.png`; prototype `spikes/design/man-04.js` |
| Contract CONSUME | `docs/rd-spec/api-contracts/search.md` v0.1-draft §1.2, §2.1, §2.2, §2.3, §2.5, §3.1, §3.2, §4 (nháp, chưa có trong `registry.md`) |
| Consumer | Người dùng cuối (EU) |
| Chain | none |

## 3. Yêu cầu chức năng

- **FR-T125-1 — Mở màn và chưa gõ.** Con trỏ nằm sẵn trong ô tìm. Có lời tìm cũ thì hiện "Tìm gần đây" (chip có icon đồng hồ) kèm "Xoá hết". Luôn hiện "Đi đâu, ăn gì?" với các chip gợi ý. Chưa có lời tìm cũ thì thêm khối nhân vật chào. Chạm chip là điền vào ô và tìm luôn.
- **FR-T125-2 — Gõ để tìm.** Ngừng gõ 300 ms mới tìm. Dưới 2 ký tự (đã bỏ khoảng trắng hai đầu) thì không gọi, giữ phần chưa gõ. Tối đa 80 ký tự. Không phân biệt dấu, hoa thường, `d` với `đ`. Kết quả của lời tìm cũ về muộn thì bỏ. Nút x "Xoá chữ đang tìm" chỉ hiện khi có chữ.
- **FR-T125-3 — Kết quả.** Hàng thẻ "Tất cả" rồi các loại có kết quả. Thẻ "Tất cả" chia nhóm, mỗi nhóm tối đa 3 dòng, chạm tiêu đề thì sang thẻ của loại đó. Thẻ một loại hiện danh sách của loại, cuộn gần cuối thì tải tiếp, hết thì ghi "Đã hiện hết kết quả". Gõ chữ mới thì về "Tất cả". Đổi thẻ thì thẻ đang chọn cuộn vào giữa.
- **FR-T125-4 — Theo dõi tại chỗ.** Dòng người dùng có nút "Theo dõi" hoặc "Đang theo dõi", đổi ngay không rời màn, dùng `communityInteractionsProvider` nên RD-08, RD-60 đổi theo. Lỗi thì trả lại như cũ và báo snackbar. Trạng thái lúc mới hiện lấy từ `author.isFollowing`; `communityInteractionsProvider` đè lên khi đã đổi trong phiên.
- **FR-T125-5 — Mở kết quả và Tìm gần đây.** Mở một kết quả thì lưu chữ đang gõ vào đầu Tìm gần đây rồi mở màn của loại đó. Lời trùng khi bỏ dấu không lặp lại. Chỉ gõ hoặc đổi thẻ thì không lưu. Lưu lỗi thì vẫn mở kết quả, không báo.
- **FR-T125-6 — Dữ liệu mẫu chỉ ở dev và staging.** `searchRepositoryProvider` mặc định là `null`. `sampleOverrides` ở `lib/core/di/sample_overrides.dart` gắn bản mẫu, chỉ `main_dev.dart` và `main_staging.dart` import. Chưa gắn thì `openSearch` mở màn chờ như hiện nay.

## 4. Giao diện & Trạng thái

Page spec `rd-04-tim.md`. Màu, chữ, khoảng cách lấy từ token; icon từ `AppIcons`.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương dạng dòng kết quả; ô tìm vẫn gõ được |
| Rỗng, lần đầu (04) | Gợi ý và khối nhân vật "Tìm mọi thứ cho chuyến đi" |
| Rỗng, không thấy (04h) | "Không thấy kết quả cho “{lời tìm}”", "Thử tên thành phố, tên quán hoặc tên người.", ba chip gợi ý, nút chữ "Đóng góp địa điểm" |
| Lỗi | `StateView` có Thử lại, giữ chữ đang gõ |
| Mất mạng | `StateView` mất mạng có Thử lại, giữ chữ đang gõ |
| Tải trang tiếp lỗi | Dòng Thử lại ở cuối, giữ kết quả đã có |

- Thứ tự nhóm theo page spec: Địa điểm, Lịch trình, Bài viết, Người dùng, Lưu trú, Tour, Sự kiện. Contract §2.2 quy tắc 1 cho app đổi thứ tự.
- Nhãn thẻ và tiêu đề nhóm: "{Loại} · {số}"; số trên 99 ghi "99+". Nhóm có `hasMore = true` ghi "{Loại} · 3+" (§11 A2).
- Một dòng: ảnh hoặc icon theo loại, `title`, `subtitle`. `subtitle` null thì ẩn dòng phụ, không hiện 0 (§11 A1).
- Sự kiện chưa rõ ngày: bản mẫu trả `subtitle` "Thời gian chưa xác định" (§11 A9).
- Vùng chạm ≥ 48dp; cỡ chữ 130% ở bề rộng 360 không tràn; thẻ đọc được là tab đang chọn; nút Theo dõi đọc kèm tên người.

## 5. Giao diện tích hợp & Dữ liệu

Phiếu **không gọi API**. Cổng `SearchRepository` theo contract nháp để sau này chỉ viết bản `Remote…`:

| Hàm | Contract | Trả về |
|---|---|---|
| `fetchHome()` | §2.1 `GET /search/home` | `recent: List<SearchRecent>`, `suggestions: List<{label, type}>` |
| `searchAll(q)` | §2.2 `POST /search/results`, `type` null | `groups: List<{type, hits, hasMore}>` |
| `searchType(q, type, limit, offset)` | §2.2 có `type`; `limit` 1–30, mặc định 15 | `hits: List<SearchHit>`, `total` (`pagination`, `api-contracts/README.md` §1.5) |
| `saveRecent(q)` | §2.3 `POST /search/recent` | `SearchRecent` |
| `clearRecent()` | §2.5 `DELETE /search/recent` | không có |

Request §2.2: `q` string bắt buộc, 2–80 ký tự · `type` enum tuỳ chọn · `limit`, `offset` integer tuỳ chọn, chỉ dùng khi có `type`.

```
SearchHit    { type: person|post|trip_post|place|lodging|tour|event, id: string, title: string,
               subtitle: string|null, image: ảnh|null, author: ProfileSummary|null (chỉ person) }
SearchRecent { id: string, q: string, createdAt: ISO UTC }
```

`type` lạ thì bỏ nhóm đó (contract §3.3). `ProfileSummary` là `{ accountId, displayName, username, isFollowing }` (`profile.md` §3.3; §11 A8), ở app là lớp `AuthorRef` đã có trong `community_models.dart`.

Dữ liệu mẫu: dựng từ `mockPeople`, `mockCheckins`, `mockTrips` để mở đúng RD-08, RD-09, RD-10; địa điểm lấy từ nơi trong `mockCheckins` (trừ chỗ ở), phụ đề "{thành phố} · {loại}"; chỗ ở, tour, sự kiện lấy từ prototype. Bản mẫu khớp chữ tìm với tên, thành phố, địa chỉ và tên người đăng.

Bản mẫu nhận hai tham số để lọc người chặn: `isBlocked(accountId)`, `sample_overrides.dart` nối vào `communityInteractionsProvider` (đọc lúc gọi, không `watch`); và `blockedMeIds`, mặc định rỗng, cho chiều người khác chặn mình.

## 5b. Data model & Migration

n/a: không lưu trên máy. Tìm gần đây lưu ở máy chủ theo CQ-E19 (Sang chốt 17/12/2026); bản mẫu giữ trong bộ nhớ, mất khi tắt app hoặc hết phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Người mình đã chặn và người đã chặn mình, cùng bài và lịch trình của họ, không có trong kết quả (AC-KP-65.4). Cổng lọc, màn không tự lọc, vì `SearchHit` của bài và lịch trình không có người đăng. Màn nghe `hideRevision` của `communityInteractionsProvider`: chặn hoặc bỏ chặn xong thì tải lại từ trang đầu với chữ và thẻ đang chọn. Tải lại lỗi thì hiện trạng thái lỗi, không giữ kết quả cũ.
2. Nhóm không còn dòng nào thì mất cả thẻ. Đang đứng ở thẻ đó thì về "Tất cả".
3. Tìm gần đây tối đa 20, mới trước (contract §1.2).
4. Hết phiên đăng nhập thì bỏ Tìm gần đây và kết quả của người trước (`communitySessionProvider`).
5. Trang sau có dòng trùng `id` thì bỏ dòng trùng.
6. Chính mình có trong kết quả thì không có nút Theo dõi; chạm mở Trang cá nhân.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Lời tìm quá ngắn, quá dài | `SEARCH_QUERY_INVALID` (422) | "Bạn nhập ít nhất 2 ký tự để tìm nhé." · "Enter at least 2 characters to search." | App chặn trước nên không gọi; nếu máy chủ vẫn trả thì hiện `messageVi` trong `StateView` |
| Quá 60 lần mỗi phút | `COMMON_RATE_LIMITED` (429) | theo máy chủ | `StateView` lỗi, có Thử lại |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | `StateView` có Thử lại |
| Theo dõi lỗi | mọi `Failure` | theo máy chủ | Trả lại nút cũ, snackbar `communityFailureText` |
| Xoá hết lỗi | mọi `Failure` | theo máy chủ | Các chip trở lại, snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: chữ tìm có thể là tên người, không ghi vào log.
- NFR-10: đủ 4 trạng thái màn hình.
- NFR-11 và rule 04: vùng chạm, cỡ chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T125-1** — WHEN mở Tìm mà chưa có lời tìm cũ, THE SYSTEM SHALL hiện gợi ý và khối chào, không hiện "Tìm gần đây".
- **AC-T125-2** — WHEN gõ "da nang", THE SYSTEM SHALL trả kết quả có chữ "Đà Nẵng".
- **AC-T125-3** — WHEN mở một kết quả, THE SYSTEM SHALL đưa chữ đang gõ lên đầu Tìm gần đây, không lặp lời trùng khi bỏ dấu.
- **AC-T125-4** — WHEN một loại không có kết quả, THE SYSTEM SHALL không hiện thẻ và nhóm của loại đó.
- **AC-T125-5** — WHEN chạm "Theo dõi", THE SYSTEM SHALL đổi thành "Đang theo dõi" mà không rời màn.
- **AC-T125-6** — WHILE một người đang bị mình chặn hoặc đang chặn mình, THE SYSTEM SHALL không hiện người đó, bài và lịch trình của họ trong kết quả.
- **AC-T125-7** — WHERE bản chạy là prod, THE SYSTEM SHALL mở màn chờ RD-04 và không gắn dữ liệu mẫu.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T125-1 | Mở màn, chưa có lời tìm cũ | Có "Đi đâu, ăn gì?", "Tìm mọi thứ cho chuyến đi"; không có "Tìm gần đây"; ô tìm đang nhận chữ |
| TC-T125-2 | Gõ "minh anh" | Nhóm "Người dùng" có "Minh Anh" |
| TC-T125-3 | Gõ "a" rồi chờ 300 ms | Cổng không được gọi, vẫn là phần chưa gõ |
| TC-T125-4 | Gõ "mi q", rồi "mi quang" trong vòng 300 ms | Cổng được gọi đúng một lần, với "mi quang" |
| TC-T125-5 | Kết quả của "da" về sau kết quả của "da nang" | Màn giữ kết quả của "da nang" |
| TC-T125-6 | Mở kết quả khi gõ "Da Nang", đã có lời cũ "Đà Nẵng" | Tìm gần đây có một dòng, là "Da Nang", ở đầu |
| TC-T125-7 | Gõ rồi quay lại, không mở kết quả | Tìm gần đây không đổi |
| TC-T125-8 | "Xoá hết"; lần sau cổng trả lỗi | Lần đầu khối biến mất; lần sau chip trở lại và có snackbar |
| TC-T125-9 | Gõ "zzzz" | "Không thấy kết quả cho “zzzz”", có "Đóng góp địa điểm" |
| TC-T125-10 | Theo dõi Quốc Huy ngay trên dòng; lần sau cổng trả lỗi | Thành "Đang theo dõi", vẫn ở RD-04; lần sau trả lại "Theo dõi" và có snackbar |
| TC-T125-11 | Đang ở kết quả "minh anh" thì chặn Minh Anh; rồi tìm "da nang" ở thẻ Bài viết và thẻ Lịch trình | Màn tự tải lại, không còn Minh Anh; không có bài `p2`, `p5` và lịch trình `t1` của Minh Anh, vẫn có bài `p1` của Quốc Huy |
| TC-T125-12 | Một loại có 20 kết quả, cuộn tới cuối | Trang đầu 15 dòng, tải thêm 5, rồi "Đã hiện hết kết quả", không dòng trùng |
| TC-T125-13 | Tải trang hai lỗi rồi Thử lại | 15 dòng đầu còn nguyên, sau đó đủ 20 |
| TC-T125-14 | Đang tải, mất mạng, lỗi máy chủ, Thử lại | Khung xương; câu mất mạng; câu lỗi; sau đó có kết quả, chữ đang gõ còn nguyên |
| TC-T125-15 | Chạm từng loại kết quả | Đường đi đúng: người, bài, lịch trình, nơi, chỗ ở, tour, sự kiện |
| TC-T125-16 | `openSearch` với `remoteOverrides`; rồi thêm `sampleOverrides` | Màn chờ `RD-04`; rồi `SearchScreen` |
| TC-T125-17 | Đọc mã `lib/main.dart` và `lib/core/di/data_overrides.dart` | Không import `sample_overrides.dart` |
| TC-T125-18 | Cỡ chữ 130%, rộng 360, cả hai chế độ sáng tối | Không tràn |
| TC-T125-19 | Hết phiên đăng nhập | Tìm gần đây rỗng |
| TC-T125-20 | Gõ "da nang", "DA NANG", "đà nẵng" | Ba lần ra cùng kết quả; nhóm "Địa điểm" có dòng phụ đề chứa "Đà Nẵng" |
| TC-T125-21 | Gõ "dem pho co" | Chỉ có thẻ "Tất cả" và "Sự kiện · 1", chỉ có nhóm "Sự kiện" với "Đêm phố cổ thả đèn hoa đăng" |
| TC-T125-22 | Cổng trả người có `isFollowing = true` | Nút hiện "Đang theo dõi" ngay lúc đầu |
| TC-T125-23 | `blockedMeIds` có Quốc Huy, tìm "quoc huy" rồi "da nang" ở thẻ Bài viết | Không có Quốc Huy và bài `p1`, `p6` |
| TC-T125-24 | Một loại có `total` = 120 | Thẻ ghi "99+" |

Lớp test: unit và widget, `flutter_test`. TEST_PLAN chưa có SP-* cho RD-04; thêm khi nối backend. Ảnh máy thật các khung 04, 04b, 04c, 04d, 04h đặt cạnh export trong PR (rule 08).

## 11. Giả định & Câu hỏi mở

**Lệch giữa page spec và contract nháp. Phiếu theo contract và PRD; page spec cần sửa theo:**

- A1: page spec vẽ sao, giá, địa chỉ, số người theo dõi, số thích trên từng dòng. `SearchHit` chỉ có `title`, `subtitle`, `image`, `author`. Phiếu hiện `title` và `subtitle`, **không tự thêm field**. Muốn đủ như design thì bổ sung `search.md` trước khi ký.
- A2: §2.2 không trả tổng số của từng nhóm, nên nhóm còn nữa ghi "3+" thay cho số đúng. Vào thẻ riêng thì dùng `total`. Muốn có số ngay thì contract cần thêm số đếm.
- A3: page spec ghi Tìm gần đây lưu trên máy, tối đa 6. CQ-E19 (Sang chốt 17/12/2026) là lưu ở máy chủ, tối đa 20.
- A4: page spec cho tối đa 60 ký tự, contract 2–80.
- A5: prototype lưu lời tìm cả khi đổi thẻ. AC-KP-65.3 chỉ lưu khi mở kết quả.
- A6: `search.md` §2.2 ghi `page` cho danh sách một loại, còn `api-contracts/README.md` §1.5 đã đổi sang `pagination {limit, offset, total}`. Phiếu theo README.
- A7: khung mẫu trong contract §5 có `q = "da nang"`; dữ liệu mẫu của app dùng tên khác nên kỳ vọng test theo dữ liệu mẫu của app.
- A8: `search.md` §3.1 ghi `author` kiểu `AuthorRef`, nhưng `profile.md` §3.1 đã bỏ kiểu đó và thay bằng `ProfileSummary` có `isFollowing`. Phiếu theo `ProfileSummary`; `search.md` cần sửa trước khi ký.
- A9: sự kiện thiếu ngày, `search.md` §2.2 quy tắc 4 ghi "Chưa rõ ngày", page spec ghi "Thời gian chưa xác định". Phiếu theo page spec vì đúng nhãn "chưa xác định" của BR-01; `search.md` cần sửa theo.
- A10: page spec còn ghi "Không có FL" và "cần phiếu CR trước khi dựng". Nay đã có F-65; Sang chốt 27/12/2026 làm màn này, phiếu CR với khách đi riêng (journal kế hoạch 6 màn).

**Giới hạn đã biết:**

- G1: chi tiết địa điểm (RD-06) đọc staging thật. Mã nơi mẫu không có trên máy chủ nên mở ra sẽ báo không tìm thấy. Hết khi nối API.
- G2: `search.md` chưa ký, chưa có trong `registry.md`. Khi nối cần CR contract; gom chung handoff backend của 6 màn.

## 12. Files to Create/Modify

- `lib/features/search/domain/search_models.dart` — tạo mới
- `lib/features/search/domain/search_repository.dart` — tạo mới
- `lib/features/search/data/sample_search_repository.dart` — tạo mới
- `lib/features/search/state/search_controller.dart` — tạo mới (gồm `searchRepositoryProvider`)
- `lib/features/search/presentation/search_screen.dart` — tạo mới
- `lib/features/search/presentation/widgets/search_hit_row.dart` — tạo mới
- `lib/core/di/sample_overrides.dart` — tạo mới
- `lib/main_dev.dart` — sửa
- `lib/main_staging.dart` — sửa
- `lib/app/community_navigator.dart` — sửa
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (thêm `openCheckin`, `openTour`, `openEvent`, `openContribution`)
- `lib/core/design_system/tokens/app_icons.dart` — sửa (icon loại kết quả còn thiếu)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/search/sample_search_repository_test.dart` — tạo mới
- `test/features/search/search_controller_test.dart` — tạo mới
- `test/features/search/search_screen_test.dart` — tạo mới
- `test/app/sample_overrides_test.dart` — tạo mới
