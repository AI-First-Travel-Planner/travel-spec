# TASK-179: RD-14, RD-60: mở bài đã đăng từ tấm Chia sẻ, menu trên bài của mình

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-049, TASK-050 (blocks, đã vào `main`) — tấm Chia sẻ, màn Đăng / Sửa bài · TASK-109 (blocks, đã vào `main`) — bảng tin nối staging · TASK-172 (blocks, đã vào `main`) — `GET …/me/shares` · `community-api.md` v0.2 §2.5, §2.7 và `trip-api.md` §2.4 (contract, backend đã chạy)
**Parallel**: no — đụng `lib/core/l10n/strings.dart` với TASK-034, 040, 042, 152, 174, và TASK-045 đến 048 (nhóm Must còn lại) · `lib/features/explore/state/feed_controller.dart`, `test/features/explore/explore_screen_test.dart` với TASK-162 · `test/features/explore/explore_screen_test.dart` với TASK-164. Các phiếu khác mà `task-collision.sh` liệt kê đã vào `main` (kiểm 30/12)
**Trạng thái**: Sang duyệt phiếu 30/12/2026. Q1 đến Q3 ở §11 Sang đã chốt 30/12/2026. `/task-review` độc lập: lần 1 NEEDS-FIX (13 điểm, đã sửa), lần 2 PASS.

## 1. Mục đích & Phạm vi

Đăng chuyến lên Khám phá xong, người dùng không có lối nào từ tấm Chia sẻ để xem bài vừa đăng. Gặp bài của mình ở Khám phá thì cũng không sửa hay đổi mức xem được tại chỗ, phải quay về danh sách chuyến. Phiếu này nối hai chiều đó, là phần TASK-050 §11 Q2 để lại.

**Trong phạm vi**
1. Dòng "Xem bài đăng" trong tấm Chia sẻ chuyến đi (RD-14) khi chuyến đang Công khai, mở đúng bài đó ở RD-10.
2. Nút ba chấm trên bài chuyến đi của mình ở bảng tin (RD-60), menu "Sửa bài đăng" và "Ai xem được".
3. Bảng tin tự đọc lại sau khi bài của mình đổi.

**Ngoài phạm vi**
- Nút "Chia sẻ", ba chấm và "Mở lịch trình" trên bài của mình ở RD-10 (khung RD-10k): cũng cần tra mã chuyến, làm phiếu sau, dùng lại phần tra ở phiếu này (§11 A1).
- Menu bài check-in của mình (RD-50): backend chưa có bài check-in.
- Bật mức Công khai ở bản phát hành: vẫn theo điều kiện `community-api.md` §1.3.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.10 (`docs/rd-spec/PRD.md`) | FR-CD-48 ("Đăng lên Khám phá, sửa và gỡ bài"), AC-CD-48.4 · FR-KP-61 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.8 | F-48 (Should), F-61 |
| USERFLOW v1.2 | UF-08: RD-14d → RD-14f; R-08.2, R-08.3 |
| Design | `specs/afp-design/app/pages/rd-14-chia-se-chuyen-di.md` (khung RD-14e, RD-14f) · `rd-60-kham-pha.md` (cả hai sửa trong cùng PR với phiếu này) · export `specs/afp-design/app/exports/screens/rd-14-chia-se-chuyen-di@states.png` · prototype `specs/afp-design/app/prototype/man-14.js` (`OVER.mine14`) · MASTER §4, §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/community-api.md` v0.2 §2.5, §2.7, §3.3 · `trip-api.md` §2.4 · `registry.md` |
| Backend thật | staging `/v3/api-docs` đọc 30/12/2026: `MyShare` có `tripId`, `sharedTripId`, `level`; `TripShareResponse` có `sharedTripId`; `SharedTripSummaryResponse` có `isMine` |
| ADR | ADR-E01 (Flutter), ADR-E07 (provider) |
| Consumer | Người dùng cuối (EU), là Chủ chuyến |

## 3. Yêu cầu chức năng

- **FR-T179-1 — Xem bài đăng.** Tấm Chia sẻ ở mức Công khai có dòng "Xem bài đăng", dòng phụ "Trong Khám phá", đứng ngay trên dòng "Sửa bài đăng" (dòng này giữ nguyên). Chạm thì mở RD-10 của đúng bài đó; quay lại thì về tấm Chia sẻ.
- **FR-T179-2 — Menu trên bài của mình.** Bài chuyến đi của mình trong bảng tin có nút ba chấm như bài người khác. Menu có hai mục: "Sửa bài đăng", "Ai xem được". Không có Ẩn, Báo cáo.
- **FR-T179-3 — Ai xem được.** Mở tấm Chia sẻ chuyến đi của chuyến đó, đủ chức năng như khi mở từ RD-11.
- **FR-T179-4 — Sửa bài đăng.** Mở thẳng màn "Sửa bài đăng" điền sẵn lời kể và hai công tắc. Lưu xong quay về bảng tin, báo "Đã lưu bài đăng" kèm "Hoàn tác".
- **FR-T179-5 — Tìm chuyến của bài.** Bài chỉ có mã bài, nên app tra mã chuyến trong danh sách chuyến đang chia sẻ của mình, rồi đọc chuyến đó. Trong lúc tra có trạng thái đang tải; lỗi thì có "Thử lại".
- **FR-T179-6 — Bảng tin theo kịp.** Sau mỗi lần máy chủ ghi xong thay đổi của một bài Công khai (đăng, sửa, gỡ, hoàn tác, đổi phần người xem thấy), kể cả khi người dùng đã đóng tấm, bảng tin đang mở đọc lại. Đổi link không làm bài đổi nên không tính. Bài đã gỡ thì biến khỏi bảng tin.

## 4. Giao diện & Trạng thái

Dùng lại menu của `PostCard` (`_OptionsMenu`), tấm và màn của TASK-049, TASK-050. Icon có sẵn trong `AppIcons`: `notePencil` cho "Sửa bài đăng", `eye` cho "Ai xem được". Nút ba chấm đọc "Tuỳ chọn bài của {tên}" như hiện có.

Mở từ menu, trong lúc tra chuyến (FR-T179-5):

| Trạng thái | "Ai xem được" (trong khung tấm) | "Sửa bài đăng" (trong khung màn) |
|---|---|---|
| Đang tải | `StateView` đang tải; đóng được | Như bên, có nút đóng |
| Có dữ liệu | Tấm Chia sẻ của TASK-049 | Màn Sửa bài đăng của TASK-050 |
| Rỗng: không còn chuyến ứng với bài | Đóng khung, báo "Không tìm thấy chuyến đi.", bảng tin đọc lại | Như bên |
| Lỗi máy chủ | Câu lỗi MASTER §6 kèm "Thử lại" | Như bên |
| Mất mạng | Câu mất mạng MASTER §6 kèm "Thử lại" | Như bên |

Trạng thái của dòng, nút:

| Điều kiện | Tấm Chia sẻ | Bài của mình ở bảng tin |
|---|---|---|
| Cờ `SHARE_LEVELS_ENABLED` bật, mức Công khai | Có "Xem bài đăng" và "Sửa bài đăng" | Menu hai mục |
| Cờ tắt (bản phát hành) | Không có cả hai dòng (như TASK-050 AC-09) | Menu chỉ có "Ai xem được", để vẫn đưa bài về Riêng tư được |
| Mức Riêng tư, Chỉ link | Không có dòng nào trong hai dòng | — |
| Công khai nhưng chuyến không còn lịch trình | Không có cả hai dòng (TASK-049 AC-16) | Menu như thường |
| Công khai mà máy chủ không trả mã bài | Ẩn riêng "Xem bài đăng" | — |
| Đang ghi | Dòng "Xem bài đăng" khoá như "Sửa bài đăng" | — |
| Bài check-in của mình | — | Không có nút |

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới so với contract. Phiếu gọi trực tiếp `me/shares`, `trips/{tripId}` và `GET …/share`; `PUT …/share` đi qua controller hiện có. Cả bốn đã có client.

### `GET /api/app/v1/community/me/shares` (`community-api.md` §2.5)

- Request: `limit` integer, optional, 1–50 (app gửi 50) · `offset` integer, optional, ≥ 0.
- Response `200`: `{ success, data: [ … ], pagination: { limit, offset, total } }`.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `tripId` | UUIDv7 | — | Mã chuyến cần tìm |
| `sharedTripId` | UUIDv7 | — | So với mã bài. App hiện bỏ qua field này, phiếu thêm vào DTO |
| `level` | enum `link` · `public` | — | Không dùng ở phiếu này |

### `GET /api/app/v1/trip/trips/{tripId}` (`trip-api.md` §2.4) — dùng lại `TripManageRepository.fetchTrip`

- Request: `tripId` UUIDv7, path, required.
- Response `200`: `{ success, data }`; app đổi sang `TripSummary` bằng mapper hiện có. Tấm và màn sửa dùng `id`, `destinations[]`, `startDate`, `endDate`, `calendarDays`, và `scheduleStatus` mà mapper suy từ `planning`, `hasItinerary`, `itineraryMismatch`.

### `GET` · `PUT /api/app/v1/community/trips/{tripId}/share` (`community-api.md` §2.5, §3.3) — qua `TripShareController` hiện có

- PUT request: `level` enum, required · `showDates`, `showCost` boolean, optional · `caption` string ≤ 300, optional, `null` là xoá. Cách gửi không đổi so với TASK-050 §5.
- Response `200`: `{ success, data: TripShare }`. Field phiếu này dùng thêm: `sharedTripId` UUIDv7, nullable (`null` khi chưa từng chia sẻ), đã có trong `TripShare` của app.

### Trong app

- `CommunityNavigator` thêm: mở "Ai xem được" theo mã bài, mở "Sửa bài đăng" theo mã bài, và hỏi bản này có cho sửa bài không (cờ ở FR-T179-2). `PostCard` nằm ở `core` nên chỉ gọi qua cổng này, không import `features/share` (rule 03 luật 3).
- "Xem bài đăng" dùng `openSharedTrip` sẵn có.
- `tripManageRepositoryProvider` là family theo nguồn chuyến cục bộ, nên `lib/app/community_navigator.dart` truyền `AppTripSource` xuống như đường mở bản đồ khám phá.
- Một bộ đếm ở `lib/core/shared/community/state/` báo "bài của mình vừa đổi". Tầng state của `share` tăng số sau khi ghi xong; `FeedController` nghe để đọc lại. Không đặt vào `communityInteractionsProvider`, vì provider đó đòi mọi cổng cộng đồng.

## 5b. Data model & Migration

n/a: không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Tra mã chuyến mỗi lần bấm, không giữ lại: mức xem có thể vừa đổi ở máy khác. Đọc từng trang 50 dòng, thấy bài thì dừng ngay.
2. Đọc hết mà không thấy: `total` đổi giữa các trang hoặc số chuyến khác nhau ít hơn `total` thì coi là đọc lỗi, cho Thử lại (cùng cách TASK-172 §6 luật 4). Đọc đủ mà không có thì là không còn chuyến. Trang rỗng thì dừng, không lặp.
3. Bấm "Sửa bài đăng" mà máy khác đã đưa chuyến về Chỉ link: màn mở theo mức hiện tại, tức là "Đăng lên Khám phá" với nút "Đăng". Báo theo mức trước khi ghi như tấm Chia sẻ: "Đã đăng lên Khám phá".
4. Sửa từ bảng tin không có tấm Chia sẻ ở dưới, nên màn mở ra phải tự giữ `tripShareControllerProvider` sống tới khi snackbar "Hoàn tác" đóng và lượt hoàn tác xong. Hoàn tác gửi lại mức, hai công tắc và lời kể cũ.
5. Đóng màn sửa giữa lúc đang lưu thì vẫn báo kết quả trên bảng tin, như TASK-050 làm trên tấm.
6. Thẻ bài có thể đã rời cây khi máy chủ trả lời: báo qua context của `Navigator`, như `PostCard` đang làm với Ẩn bài.
7. Bộ đếm tăng khi: (a) máy chủ ghi thành công và mức trước hoặc sau là Công khai; hoặc (b) tra ra bài không còn chuyến, hay nhận `TRIP_NOT_FOUND` khi mở từ bảng tin. Đổi giữa Riêng tư và Chỉ link, đổi link, ghi lỗi khác với (b) thì không tăng.
   Tấm có thể đã đóng khi máy chủ trả lời, lúc đó `TripShareController` đã bị bỏ: lấy bộ đếm trước khi gửi và vẫn tăng.
8. Bảng tin đọc lại nhưng giữ bài đang hiện trong lúc chờ. Đọc lại lỗi thì giữ danh sách cũ, không báo thêm. Đang tải lần đầu thì tải lại từ đầu, để kết quả cũ không đè lên. Đọc lại đưa danh sách về trang đầu. Nhiều lượt đọc lại chồng nhau (Lưu rồi Hoàn tác ngay) thì chỉ nhận kết quả của lượt gửi sau cùng.
9. Hết phiên trong lúc đang tra: app đã gỡ mọi khung đang mở. Kết quả về sau thì bỏ, không hiện nội dung, không báo.
10. Bấm hai lần liên tiếp vào nút hoặc dòng chỉ mở một màn.
11. Không ghi log mã chuyến, mã bài, lời kể.
12. Máy chủ trả mức app chưa biết (`levelKnown = false`): "Sửa bài đăng" không mở màn sửa, hiện câu lỗi chung kèm "Thử lại", vì bấm Đăng sẽ ghi đè mức đó. "Ai xem được" xử lý như TASK-049.

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng khung đang mở, báo trên bảng tin, bảng tin đọc lại |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | "Ai xem được": như TASK-049. "Sửa bài đăng": đóng màn, báo câu này trên bảng tin |
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Theo máy chủ | Theo máy chủ | "Xem bài đăng": RD-10 đã có trạng thái này, quay lại là về tấm |
| `COMMON_VALIDATION_FAILED` | 422 | Theo `fieldErrors` | Theo `fieldErrors` | Dưới ô lời kể, như TASK-050 |
| 5xx, quá giờ, sai hình dạng, đọc thiếu (§6 luật 2) | — | MASTER §6 | — | Trong khung: câu lỗi kèm "Thử lại". Khi lưu: như TASK-050 §7 |
| Mất mạng | — | MASTER §6 | — | Như trên, câu mất mạng |
| "Hoàn tác" từ bảng tin gặp lỗi | — | Theo mã lỗi | — | Báo trên bảng tin bằng câu của TASK-050 §7; bài giữ như máy chủ đang có |

## 8. NFR liên quan

- NFR-10: đủ bốn trạng thái ở §4. NFR-02: lỗi không lộ chi tiết kỹ thuật, §6 luật 11.
- Vùng chạm ≥ 48dp cho nút ba chấm, mục menu, dòng mới. Chữ 130% ở khung 360dp không tràn.

## 9. Acceptance Criteria (EARS)

- AC-01: WHILE chuyến ở mức Công khai, còn lịch trình và cờ `SHARE_LEVELS_ENABLED` bật THE SYSTEM SHALL hiện dòng "Xem bài đăng", dòng phụ "Trong Khám phá", cùng dòng "Sửa bài đăng" trong tấm Chia sẻ; ở mức khác, khi chuyến không còn lịch trình hoặc khi cờ tắt THE SYSTEM SHALL không hiện hai dòng này; IF máy chủ không trả mã bài THEN THE SYSTEM SHALL chỉ ẩn "Xem bài đăng".
- AC-02: WHEN người dùng chạm "Xem bài đăng" THE SYSTEM SHALL mở RD-10 đúng bài của chuyến đó, và quay lại thì về tấm Chia sẻ.
- AC-03: WHEN bảng tin hiện bài chuyến đi của chính người dùng THE SYSTEM SHALL có nút "Tuỳ chọn bài của {tên}" mở menu "Sửa bài đăng", "Ai xem được", không có mục Ẩn và Báo cáo.
- AC-04: WHERE cờ `SHARE_LEVELS_ENABLED` tắt THE SYSTEM SHALL chỉ hiện "Ai xem được" trong menu đó.
- AC-05: WHEN người dùng chọn "Ai xem được" THE SYSTEM SHALL mở tấm Chia sẻ của đúng chuyến ứng với bài.
- AC-06: WHEN người dùng chọn "Sửa bài đăng", sửa rồi bấm "Lưu" và máy chủ ghi xong THE SYSTEM SHALL quay về bảng tin, hiện "Đã lưu bài đăng" kèm "Hoàn tác"; WHEN người dùng chạm "Hoàn tác" THE SYSTEM SHALL gửi lại lời kể, hai công tắc và mức trước đó.
- AC-07: WHEN máy chủ ghi xong thay đổi của bài đang hoặc vừa Công khai, kể cả khi tấm hay màn sửa đã đóng, THE SYSTEM SHALL đọc lại bảng tin đang mở, giữ bài đang hiện trong lúc chờ, và hiện kết quả của lượt đọc gửi sau cùng (AC-CD-48.4).
- AC-08: IF tra chuyến gặp lỗi, mất mạng hoặc đọc thiếu THEN THE SYSTEM SHALL hiện câu lỗi kèm "Thử lại" trong khung đang mở, và không báo là chuyến không còn.
- AC-09: IF bài không còn chuyến ứng với nó hoặc máy chủ trả `TRIP_NOT_FOUND` THEN THE SYSTEM SHALL đóng khung, hiện "Không tìm thấy chuyến đi." và đọc lại bảng tin.
- AC-10: IF hết phiên trong lúc đang tra THEN THE SYSTEM SHALL bỏ kết quả, không hiện nội dung tấm, màn sửa hay snackbar.
- AC-11: IF lưu từ "Sửa bài đăng" nhận `409 COMMUNITY_TRIP_NOT_SHAREABLE` THEN THE SYSTEM SHALL đóng màn và hiện "Chọn xong lịch trình rồi mới chia sẻ được." trên bảng tin.
- AC-12: IF chuyến đã về Chỉ link ở máy khác khi người dùng chọn "Sửa bài đăng" THEN THE SYSTEM SHALL mở màn "Đăng lên Khám phá", và báo "Đã đăng lên Khám phá" khi đăng xong; IF mức trả về là mức app chưa biết THEN THE SYSTEM SHALL hiện câu lỗi, không mở màn.

## 10. Test Cases

Viết test trước theo TDD. Dữ liệu giả chỉ ở `test/`. Test widget đặt cờ bằng `shareLevelsEnabledProvider`, vì `flutter test` không truyền define.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-T179-1 | unit, data | Tra mã bài: có ở trang đầu · có ở trang hai (`total` 51) · đọc đủ mà không có | Mã chuyến, một lời gọi · mã chuyến, `offset` 0 rồi 50 · không có chuyến, không phải lỗi | AC-05, 09 |
| TC-T179-2 | unit, data | Không thấy bài và `total` đổi giữa hai trang · trang hai rỗng khi chưa đủ · thân thiếu `sharedTripId` · mất mạng | `ServerFailure` · `ServerFailure`, không lặp · `ServerFailure` · `OfflineFailure` | AC-08 |
| TC-T179-3 | widget | Tấm Chia sẻ, `sharedTripId` = `s1`: mức Công khai · Chỉ link · Riêng tư · Công khai mà cờ tắt · Công khai mà `scheduleStatus = none` · Công khai mà `sharedTripId` null | Có "Xem bài đăng", "Trong Khám phá", "Sửa bài đăng" · bốn ca sau không có hai dòng · ca cuối chỉ có "Sửa bài đăng" | AC-01 |
| TC-T179-4 | widget | Chạm "Xem bài đăng" | Gọi `openSharedTrip` với `s1` đúng một lần, kể cả khi chạm hai lần liền (bản giả giữ lời gọi chưa xong, như `_HangingNavigator` ở `use_trip_sheets_test.dart`) | AC-02 |
| TC-T179-5 | widget | `PostCard`: bài chuyến đi của mình · cờ tắt · bài check-in của mình | Menu có đúng "Sửa bài đăng", "Ai xem được" · chỉ "Ai xem được" · không có nút | AC-03, 04 |
| TC-T179-6 | widget | Chọn từng mục trong menu | Gọi đúng đường mở, kèm đúng mã bài, mỗi lần chọn một lần gọi | AC-05, 06 |
| TC-T179-7 | widget | Mở "Ai xem được" theo mã bài: đang chờ · xong · 500 rồi "Thử lại" · mất mạng | Đang tải · tấm có "Ai xem được chuyến đi này?" của đúng `tripId` · câu lỗi, thử lại xong hiện tấm · câu mất mạng | AC-05, 08 |
| TC-T179-8 | widget | Mở "Sửa bài đăng", lời kể "Đi biển", bật Chi phí; sửa thành "Đi núi", Lưu, Hoàn tác | Màn điền sẵn đúng; PUT một là `public`, "Đi núi"; về chỗ mở, thấy "Đã lưu bài đăng"; PUT hai là `public`, "Đi biển", Chi phí bật | AC-06 |
| TC-T179-9 | widget | Đóng màn sửa khi PUT còn chờ, rồi PUT xong · PUT lỗi | Báo "Đã lưu bài đăng" kèm "Hoàn tác", bộ đếm tăng một · báo câu lỗi, bộ đếm không tăng | AC-06, 07 |
| TC-T179-9b | widget | "Sửa bài đăng": Lưu nhận 409 · mức hiện tại là Chỉ link, rồi Đăng · `levelKnown = false` · Hoàn tác mất mạng | Màn đóng, "Chọn xong lịch trình rồi mới chia sẻ được." · tiêu đề "Đăng lên Khám phá", xong báo "Đã đăng lên Khám phá" · câu lỗi, không có ô lời kể, không PUT · câu mất mạng trên bảng tin | AC-06, 11, 12 |
| TC-T179-10 | widget | Bài không có trong `me/shares` · `GET trips/{id}` trả `404 TRIP_NOT_FOUND` | Cả hai: khung đóng, "Không tìm thấy chuyến đi.", bộ đếm tăng | AC-09 |
| TC-T179-11 | widget | Bộ đếm tăng khi bảng tin đang mở: đọc lại xong thiếu bài vừa gỡ · đọc lại lỗi · tăng hai lần, lượt đầu trả lời sau lượt hai | Bài cũ vẫn trên màn trong lúc chờ, rồi bài gỡ biến mất · danh sách cũ còn nguyên · hiện kết quả lượt hai | AC-07 |
| TC-T179-12 | widget | Tấm Chia sẻ: Công khai → Chỉ link · Riêng tư → Chỉ link · Công khai → Chỉ link mà PUT lỗi · Công khai → Chỉ link, đóng tấm khi PUT còn chờ rồi PUT xong · Đổi link khác ở mức Công khai | Bộ đếm tăng một · không tăng · không tăng · tăng một · không tăng | AC-07 |
| TC-T179-13 | widget | Hết phiên khi đang tra: gỡ khung, đổi phiên, rồi mới trả kết quả (cách làm như nhóm "hết phiên" ở `test/app/bug_037_fail_after_leaving_test.dart`) | Không có nội dung tấm, màn sửa hay snackbar | AC-10 |
| TC-T179-14 | widget | Chữ 130%, khung 360×640: menu bài của mình, tấm ở mức Công khai | Không tràn; nút và mục ≥ 48dp | §8 |
| TC-T179-15 | staging, tự bỏ qua khi thiếu biến hoặc tài khoản thử chưa chia sẻ chuyến nào | Lấy `sharedTripId` của một chuyến đang chia sẻ, tra ngược | Ra đúng `tripId` | AC-05 |
| TC-T179-16 | widget, `AppCommunityNavigator` thật | Từ tấm Chia sẻ mở "Xem bài đăng" rồi quay lại · gọi hai đường mở theo mã bài · hỏi cho sửa khi cờ bật, tắt | RD-10 đúng mã bài, quay lại thấy lại tấm · "Ai xem được" ra tấm, "Sửa bài đăng" ra màn sửa · có, không | AC-02, 04, 05, 06 |

**10.1 Test cũ đổi giá trị mong đợi (Type B, Sang duyệt 30/12/2026, §11 Q3)**

| Test hiện có | Đang mong đợi | Đổi thành |
|---|---|---|
| `test/core/shared/community/post_card_test.dart` · "FR-T090-4: bài của mình không có menu ẩn, báo cáo" | Không có nút "Tuỳ chọn bài của Bạn" | Có nút; menu không có "Ẩn bài này", "Ẩn bài của Bạn", "Báo cáo". Vế chạm tên mở Trang cá nhân giữ nguyên |

Các ca khác của TASK-049, 050, 090, 109, 172 giữ nguyên giá trị.

**Map TEST_PLAN:** SP-43 (thêm trong cùng PR với phiếu). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Q1 (đã chốt, Sang 30/12): "Xem bài đăng" mở thẳng bài ở RD-10**, không mở tab "Dành cho bạn". Bảng tin xếp bài mới đăng, mới cập nhật trước và gồm bài của mọi người (`community-api.md` §2.7), nên bài đăng đã lâu sẽ nằm sâu. Page spec RD-14 sửa theo.
- **Q2 (đã chốt, Sang 30/12): giữ cả "Xem bài đăng" và "Sửa bài đăng"** trong tấm. Dòng "Sửa bài đăng" từ chỗ tạm (TASK-050 §11 Q2) thành chính thức, ghi vào page spec RD-14; rule 08 luật 1 không còn phải treo cho dòng này.
- **Q3 (đã chốt, Sang 30/12): đổi kỳ vọng ca ở §10.1.**
- **A1:** RD-10k còn ba chỗ lệch page spec: "Mở lịch trình" đang mở danh sách chuyến, nút chia sẻ mở "Gửi cho ai?", chưa có ba chấm. Cùng cần mã chuyến, đề xuất một phiếu nhỏ sau phiếu này.
- **A2:** prototype vẽ icon bút chì (`pencil-simple`). App chưa khai icon đó nên dùng `notePencil` có sẵn.
- **A3:** prototype cho nút "Gửi" trên bài của mình mở tấm Chia sẻ. Page spec RD-60 ghi nút gửi mở "Gửi cho ai?" cho mọi bài, nên phiếu giữ như hiện có.
- **A4:** số TASK-179 trong CR-019 là phiếu của backend, dãy số riêng.
- **A5:** máy khác đưa chuyến về Riêng tư thì `me/shares` không còn chuyến đó, app báo "Không tìm thấy chuyến đi." dù chuyến vẫn còn. Hiếm gặp, bảng tin đọc lại ngay sau đó và bài biến mất. Phiếu dùng câu có sẵn, không đặt câu mới.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_navigator.dart` — sửa (ba đường mới, §5)
- `lib/core/shared/community/state/shared_post_revision.dart` — tạo mới (bộ đếm bài của mình vừa đổi)
- `lib/core/shared/community/presentation/post_card.dart` — sửa (nút và menu bài của mình)
- `lib/core/l10n/strings.dart` — sửa ("Xem bài đăng", "Trong Khám phá", "Ai xem được")
- `lib/app/community_navigator.dart` — sửa (nối sang `features/share`)
- `lib/features/explore/state/feed_controller.dart` — sửa (nghe bộ đếm)
- `lib/features/share/domain/my_trip_shares.dart` — sửa (tra mã chuyến theo mã bài)
- `lib/features/share/data/dto/trip_share_dto.dart` — sửa (thêm `sharedTripId`)
- `lib/features/share/data/dto/trip_share_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/share/data/dto/trip_share_dto.g.dart` — sửa (sinh mã)
- `lib/features/share/data/remote_my_trip_shares_repository.dart` — sửa
- `lib/features/share/state/my_post_provider.dart` — tạo mới (mã bài → chuyến và trạng thái chia sẻ)
- `lib/features/share/state/trip_share_controller.dart` — sửa (tăng bộ đếm sau khi ghi)
- `lib/features/share/presentation/my_post_actions.dart` — tạo mới (khung tải, mở tấm, mở màn sửa, báo kết quả)
- `lib/features/share/presentation/share_trip_sheet.dart` — sửa (dòng "Xem bài đăng", khung tấm dùng chung)
- `test/support/fake_community_navigator.dart` — sửa
- `test/core/shared/community/post_card_test.dart` — sửa (TC-T179-5, 6, 14; §10.1)
- `test/app/community_navigator_test.dart` — sửa (TC-T179-16)
- `test/features/explore/explore_screen_test.dart` — sửa (TC-T179-11)
- `test/features/share/data/remote_my_trip_shares_repository_test.dart` — sửa (TC-T179-1, 2)
- `test/features/share/presentation/share_trip_sheet_public_test.dart` — sửa (TC-T179-3, 4, 12, 14)
- `test/features/share/presentation/my_post_actions_test.dart` — tạo mới (TC-T179-7 → 10, 9b, 13)
- `test/features/profile/presentation/me_screen_trips_test.dart` — sửa (bản giả thêm hàm mới của cổng, giá trị giữ nguyên)
- `test/staging/community_share_staging_test.dart` — sửa (TC-T179-15)

Tổng 24 file, đúng trần. Cần thêm file thứ 25 thì dừng, báo lại. Journal, checklist, dashboard không tính.
