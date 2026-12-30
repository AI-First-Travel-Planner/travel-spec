# TASK-172: RD-36: chuyến đi thật ở Trang cá nhân, bản đồ đã tới, mức ai xem được

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-019 (blocks, đã vào `main`) — `tripListControllerProvider`, `GET /trip/trips` · TASK-049 (blocks, đã vào `main`) — tấm Chia sẻ chuyến đi RD-14 · `trip-api.md` v0.5 §2.3, §3.5 (contract, backend đã chạy) · `community-api.md` v0.2 §2.5 `GET …/me/shares` (contract, `signed`, backend đã chạy)
**Parallel**: no — đụng `lib/features/profile/presentation/me_screen.dart` với TASK-048, TASK-171 · `test/me_screen_test.dart` với TASK-048 · `lib/app/app_state.dart`, `test/features/profile/presentation/me_screen_profile_test.dart` với TASK-171 · `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 152, 162, 164. Các phiếu khác mà `task-collision.sh` liệt kê đã vào `main` (kiểm 30/12)
**Trạng thái**: Sang duyệt phiếu 30/12/2026, kèm Q1 đến Q3 ở §11; Q4 chốt thêm cùng ngày, sau review mã (sửa §3, §5, §6 luật 4, AC-04, AC-05, TC-T172-1). Sang chốt giữ thẻ Check-in, chức năng làm sau. `/task-review`: PASS (tự chấm lúc viết phiếu); phần sửa theo Q4 chấm độc lập: PASS.

## 1. Mục đích & Phạm vi

Trang cá nhân có ba thẻ "Tất cả", "Check-in", "Chuyến đi" và bản đồ "Đã tới {n} thành phố". Cả bốn chỗ đang đọc danh sách giữ trong bộ nhớ của app, mà bản thật không ghi gì vào danh sách đó. Người đã có chuyến vẫn thấy "Bạn chưa có chuyến đi nào", và bản đồ không bao giờ hiện. Phiếu này đưa chuyến đi thật từ máy chủ vào các chỗ đó.

**Trong phạm vi**
1. Thẻ "Chuyến đi" và phần chuyến của thẻ "Tất cả" đọc danh sách chuyến từ máy chủ.
2. Bản đồ "Đã tới", bản đồ lớn và tấm thành phố dựng từ chuyến đang đi và đã đi.
3. Mức ai xem được của từng chuyến, và nút mở tấm Chia sẻ chuyến đi (RD-14) để đổi.
4. Thẻ "Check-in" giữ nguyên chỗ, ghi "Sắp có" tới khi có chức năng.

**Ngoài phạm vi**
- Đăng, xem, sửa bài check-in (F-62, RD-50): backend chưa có route, `community-api.md` §1.2 để bản sau.
- Danh sách người theo dõi (F-69), Ví (RD-22).
- Số chuyến ở màn Xoá tài khoản (`account_delete_screen.dart`) cũng đang đọc danh sách trong bộ nhớ: việc riêng, §11 A6.
- Trang của người khác (RD-08): đã nối ở TASK-111, TASK-168.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-KP-68: "bản đồ thành phố đã tới, bài và chuyến kèm mức xem"; AC-KP-68.3 (phần chuyến) · FR-CD-48: AC-CD-48.1 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.6 | F-68 (Should), F-48 |
| USERFLOW v1.2 | UF-12 |
| Design | `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md` (khung RD-36, 36c, 36e, 36k, 36l; sửa trong cùng PR với phiếu này) · `rd-14-chia-se-chuyen-di.md` · export `specs/afp-design/app/exports/screens/rd-36-trang-ca-nhan@states.png` · MASTER §4, §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.1 §2.3, §3.5 · `community-api.md` v0.2 §2.5, §3.7 · `registry.md` |
| Backend thật | `travel-backend` `cc1c870`: `TripShareController.mine` |
| ADR | ADR-E01 (Flutter), ADR-E07 (provider) |
| Consumer | Người dùng cuối (EU) |
| Phiếu trước | TASK-016 §1 để ba phần này ngoài phạm vi · TASK-168 (cùng bản đồ, ở RD-08) |

## 3. Yêu cầu chức năng

- **FR-T172-1 — Danh sách chuyến.** Thẻ "Chuyến đi" hiện mọi chuyến máy chủ trả, thứ tự như RD-11: đang đi, sắp đi, đã đi. Thẻ "Tất cả" hiện cùng danh sách đó (khi có check-in thì check-in đứng trước). Nhãn thẻ kèm số chuyến khi đọc được và lớn hơn 0; đang tải hoặc lỗi thì nhãn không có số.
- **FR-T172-2 — Nội dung một chuyến.** Tên chuyến, ảnh theo điểm đến đầu tiên, số ngày. Chuyến đã lưu lịch ghi "{ngày đi – ngày về} · Đang đi/Sắp đi/Đã đi". Chuyến ở trạng thái khác ghi câu trạng thái như RD-11 ("Chưa có lịch trình", "AI đang lên lịch trình", "Có 3 phương án, chọn một", "Chưa lên được lịch trình", "Lịch trình chưa khớp"). Không hiện "Người đi" vì danh sách không có số người. Chạm thẻ mở chuyến như ở Trang chủ: có lịch thì mở lịch, chưa có thì mở thông tin chuyến.
- **FR-T172-3 — Mức ai xem được.** Dòng dưới "Bạn" ghi "Chuyến đi · Riêng tư", "Chỉ link" hoặc "Công khai". Đã đọc đủ `me/shares` mà không có chuyến đó thì là Riêng tư. Chưa đọc được mức (đang tải, lỗi, đọc thiếu theo §6 luật 4, giá trị lạ) thì chỉ ghi "Chuyến đi" và ẩn nút, không đoán là Riêng tư. Nút mở tấm RD-14; đóng tấm thì đọc lại mức.
- **FR-T172-4 — Bản đồ đã tới.** Lấy điểm đến của chuyến đang đi và đã đi, không lấy chuyến sắp đi và chuyến chưa rõ ngày. Nơi không có toạ độ thì bỏ qua. Không có nơi nào, đang tải hoặc lỗi thì ẩn cả mục. Tấm thành phố liệt kê đúng các chuyến đang đi, đã đi có thành phố đó; chạm thì mở chuyến như FR-T172-2.
- **FR-T172-5 — Thẻ Check-in.** Thẻ vẫn ở giữa hai thẻ kia. Chưa có bài thì hiện icon máy ảnh, "Bạn chưa check-in nơi nào" và nhãn "Sắp có"; không có nút. Thẻ "Tất cả" khi rỗng mời lên lịch, không mời check-in.
- **FR-T172-6 — Làm mới.** Mở Trang cá nhân, quay về từ một chuyến, hoặc đóng tấm RD-14 vì chuyến không còn thì đọc lại danh sách chuyến. Trong lúc đọc lại vẫn giữ danh sách cũ trên màn. Đăng xuất rồi đăng nhập tài khoản khác thì không thấy chuyến của người trước.

## 4. Giao diện & Trạng thái

Page spec: `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md`. Dùng lại thẻ chuyến, tấm thành phố, bản đồ và chuỗi đang có; không có chuỗi mới.

| Trạng thái | Thẻ "Chuyến đi" | Thẻ "Tất cả" | Bản đồ |
|---|---|---|---|
| Đang tải lần đầu | `StateView` đang tải | Như bên | Ẩn |
| Có chuyến | Danh sách thẻ | Danh sách thẻ | Hiện khi có chuyến đang đi hoặc đã đi tới nơi có toạ độ |
| Rỗng (RD-36e) | "Bạn chưa có chuyến đi nào", "Kể nơi bạn muốn đến, AI sẽ lên lịch.", nút "Lên lịch với AI" | "Chưa có gì ở đây", "Kể nơi bạn muốn đến, AI sẽ lên lịch.", nút "Lên lịch với AI" | Ẩn |
| Lỗi máy chủ | Câu lỗi của MASTER §6 kèm "Thử lại" | Như bên | Ẩn |
| Mất mạng | Câu mất mạng của MASTER §6 kèm "Thử lại" | Như bên | Ẩn |
| Chưa đọc được mức xem | Thẻ chuyến vẫn đủ, không có mức và nút | Như bên | Không đổi |

- Lỗi đọc chuyến không ảnh hưởng phần hồ sơ ở đầu màn và ngược lại.
- Thẻ "Check-in" không phụ thuộc mạng: luôn là trạng thái ở FR-T172-5.
- Ngày thiếu thì ghi "chưa xác định". Số ngày thiếu thì ẩn ô "Ngày".

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/trip/trips` (`trip-api.md` §2.3) — dùng lại, không đổi client

- Request: `limit` integer, optional, 1–50 (app gửi 50) · `offset` integer, optional, ≥ 0. App đọc hết các trang.
- Response `200`: `{ success, data: TripSummary[], pagination: { limit, offset, total } }`.

| Field `TripSummary` dùng tới | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | UUIDv7 | — | Mở chuyến, ghép mức xem |
| `destinations[]` `{ destinationId, name, order }` | mảng | — | Tên chuyến, ảnh, bản đồ |
| `startDate`, `endDate` | ngày | — | Khoảng ngày, đang đi hay đã đi |
| `calendarDays` | integer | — | Ô "Ngày" |
| `hasItinerary`, `itineraryMismatch` | boolean | — | Câu trạng thái, màn mở ra |
| `planning` `{ jobId, jobStatus, optionsPending }` | object | ✔ | Câu trạng thái |

### `GET /api/app/v1/community/me/shares` (`community-api.md` §2.5) — mới gọi

- Request: `limit` integer, optional, 1–50 (app gửi 50) · `offset` integer, optional, ≥ 0. App đọc hết các trang. Backend mặc định 20.
- Response `200`: `{ success, data: [ … ], pagination: { limit, offset, total } }`, chỉ gồm chuyến của mình có mức khác `private`. Contract ghi mục đích của route là "nhãn mức xem cho từng chuyến ở RD-36 thẻ Chuyến đi". Danh sách chuyến cũng chỉ có chuyến của người gọi, nên khi đã đọc đủ (§6 luật 4) thì chuyến vắng mặt chắc chắn là Riêng tư.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `tripId` | UUIDv7 | — | Ghép với `TripSummary.id` |
| `sharedTripId` | UUIDv7 | — | Không dùng, bỏ qua |
| `level` | enum `link` · `public` | — | Nhãn mức xem. Giá trị khác: coi như chưa biết |

Đổi mức đi qua tấm RD-14 đã có (`GET`, `PUT …/trips/{tripId}/share`), phiếu này không gọi trực tiếp.

## 5b. Data model & Migration

n/a: không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Nguồn chuyến là `tripListControllerProvider` mà Trang chủ, RD-11, Khám phá đang dùng. Không đọc `AppState.trips` ở Trang cá nhân nữa.
2. Đang đi, sắp đi, đã đi tính theo giờ Việt Nam, đã có sẵn ở `TripSummary.phase`.
3. Đọc `me/shares` là phần phụ: chậm hoặc lỗi không chặn, không làm mất danh sách chuyến, không hiện câu lỗi riêng. Mở lại màn thì đọc lại.
4. Danh sách `me/shares` có thể đổi trong lúc app đang đọc nhiều trang, khi đó có chuyến bị sót. `total` khác nhau giữa các trang, hoặc đọc hết mà số chuyến khác nhau ít hơn `total`, thì coi là chưa đọc được (`ServerFailure`): ẩn mức và nút của mọi chuyến theo AC-05, không ghi "Riêng tư" cho chuyến bị sót. Trang rỗng thì dừng, không lặp. App không tự đọc lại; lần đọc sau theo luật 3 (Q4).
5. "TP.HCM" và "Hồ Chí Minh" là một nơi trên bản đồ, như RD-08 (TASK-168). Lọc chuyến ở tấm thành phố cũng theo cách so tên này.
6. Tấm RD-14 trả "chuyến không còn" thì báo "Không tìm thấy chuyến đi.", đọc lại danh sách, như RD-11.
7. Chuyến chưa có lịch trình thì máy chủ không cho đổi mức (`409 COMMUNITY_TRIP_NOT_SHAREABLE`, AC-CD-48.5). Tấm RD-14 đã xử lý; thẻ chuyến không chặn trước.
8. Mở chuyến qua `CommunityNavigator.openTripSummary`, không import màn của tính năng khác.
9. Không ghi log mã chuyến kèm mức xem.
10. Code chỉ còn phục vụ mức xem giả thì gỡ: `PrivacySheet`, `AppState.setTripPrivacy`, `Trip.see`, `TripPrivacy`. Thẻ `CheckinCard`, `AppState.checkins` giữ lại cho F-62 và TASK-171.

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Chỉ gặp khi mở RD-14: báo rồi đọc lại danh sách (§6 luật 6) |
| 5xx, quá giờ, sai hình dạng, `me/shares` đọc thiếu (§6 luật 4) | — | MASTER §6 | — | `GET trips`: câu lỗi kèm "Thử lại" · `me/shares`: ẩn mức và nút |
| Mất mạng | — | MASTER §6 | — | Như trên, câu mất mạng |

## 8. NFR liên quan

- NFR-10: đủ bốn trạng thái ở §4. NFR-02: lỗi không lộ chi tiết kỹ thuật, §6 luật 9.
- Vùng chạm ≥48dp. Chữ 130% ở khung 360dp không tràn. Nút mức xem đọc "Ai xem được chuyến {tên}" như hiện có.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng mở Trang cá nhân và máy chủ có chuyến THE SYSTEM SHALL hiện các chuyến đó ở thẻ "Chuyến đi" và thẻ "Tất cả", kèm số chuyến ở nhãn thẻ.
- AC-02: WHEN một chuyến chưa có lịch, đang được AI lên lịch, chờ chọn phương án, AI chưa lên được lịch hoặc lịch chưa khớp THE SYSTEM SHALL ghi câu trạng thái của RD-11 thay cho khoảng ngày.
- AC-03: WHEN người dùng chạm một chuyến ở thẻ hoặc ở tấm thành phố THE SYSTEM SHALL mở chuyến đó, và đọc lại danh sách khi quay về.
- AC-04: WHEN đọc đủ mức xem THE SYSTEM SHALL ghi "Chỉ link" hoặc "Công khai" cho chuyến có trong `me/shares`, và "Riêng tư" cho chuyến còn lại (AC-CD-48.1).
- AC-05: IF chưa đọc được hoặc đọc thiếu danh sách mức xem (§6 luật 4) THEN THE SYSTEM SHALL ẩn mức và nút của mọi chuyến; IF chỉ một chuyến có mức lạ THEN THE SYSTEM SHALL ẩn mức và nút của chuyến đó. Cả hai trường hợp không ghi "Riêng tư".
- AC-06: WHEN người dùng chạm nút mức xem THE SYSTEM SHALL mở tấm Chia sẻ chuyến đi của chuyến đó, và hiện mức mới sau khi đóng tấm.
- AC-07: WHEN có chuyến đang đi hoặc đã đi tới nơi có toạ độ THE SYSTEM SHALL hiện "Đã tới {n} thành phố" và bản đồ; chuyến sắp đi không được tính (AC-KP-68.3).
- AC-08: IF đọc danh sách chuyến lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện câu lỗi kèm "Thử lại" ở thẻ, ẩn bản đồ, và không hiện "Bạn chưa có chuyến đi nào".
- AC-09: WHEN máy chủ trả danh sách rỗng THE SYSTEM SHALL hiện trạng thái rỗng kèm nút "Lên lịch với AI" ở cả hai thẻ.
- AC-10: WHILE chức năng check-in chưa có THE SYSTEM SHALL giữ thẻ "Check-in" với nhãn "Sắp có" và không có nút check-in nào trên trang.
- AC-11: WHEN đăng xuất rồi đăng nhập tài khoản khác THE SYSTEM SHALL không hiện chuyến hay mức xem của tài khoản trước.

## 10. Test Cases

Viết test trước theo TDD. Dữ liệu giả chỉ ở `test/`.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-T172-1 | unit, data | `me/shares` 2 trang, `total` 51 · `total` từ 51 xuống 50, trang hai rỗng · `total` từ 51 lên 52, trang hai có dòng trùng · dòng trùng, `total` vẫn 51 · trang hai rỗng khi chưa đủ `total` | Gửi `limit=50`, `offset=0` rồi `50`; đủ 51 mức · bốn trường hợp sau: `ServerFailure`, không trả danh sách thiếu, không lặp vô hạn | AC-04, 05 |
| TC-T172-2 | unit, data | `level` là `link`, `public`, giá trị lạ · thân sai hình dạng · mất mạng | Chỉ link, Công khai, chưa biết · `ServerFailure` · `OfflineFailure` | AC-04, 05 |
| TC-T172-3 | widget | 3 chuyến: đang đi, sắp đi, đã đi | "Chuyến đi 3"; ba thẻ đúng thứ tự RD-11, mỗi thẻ ghi "Đang đi", "Sắp đi", "Đã đi"; thẻ "Tất cả" có cùng ba chuyến; không có "Người đi" | AC-01 |
| TC-T172-4 | widget | Năm chuyến: chưa có lịch · AI đang chạy · chờ chọn · AI lỗi · lịch chưa khớp | "Chưa có lịch trình" · "AI đang lên lịch trình" · "Có 3 phương án, chọn một" · "Chưa lên được lịch trình" · "Lịch trình chưa khớp" | AC-02 |
| TC-T172-5 | widget | Chạm thẻ chuyến · quay về | Gọi mở đúng `id`; `GET trips` thêm một lần, danh sách cũ vẫn trên màn trong lúc chờ | AC-03 |
| TC-T172-6 | widget | Ba chuyến: `link`, `public`, không có trong `me/shares` | "Chuyến đi · Chỉ link" · "Chuyến đi · Công khai" · "Chuyến đi · Riêng tư" | AC-04 |
| TC-T172-7 | widget | `me/shares` đang chờ · lỗi · một mức lạ | Chuyến vẫn hiện, không có mức, không có nút; mức lạ chỉ ẩn ở đúng chuyến đó; không có câu lỗi | AC-05 |
| TC-T172-8 | widget | Chạm nút mức xem, đóng tấm khi máy chủ đã đổi sang `public` · tấm trả "chuyến không còn" | Tấm RD-14 đúng chuyến, thẻ ghi "Công khai" · "Không tìm thấy chuyến đi." và đọc lại danh sách | AC-06 |
| TC-T172-9 | widget | Đã đi Huế, đang đi "TP.HCM", sắp đi Đà Lạt · chỉ có chuyến sắp đi · đã đi nơi không có toạ độ | "Đã tới 2 thành phố", không có Đà Lạt; tấm "TP.HCM" có đúng một chuyến · không có bản đồ · không có bản đồ | AC-07 |
| TC-T172-10 | widget | Đang tải · 500 · mất mạng, rồi chạm "Thử lại" | Đang tải ở thẻ · câu lỗi · câu mất mạng; không có "Bạn chưa có chuyến đi nào"; thử lại xong hiện danh sách; phần hồ sơ không đổi | AC-08 |
| TC-T172-11 | widget | Danh sách rỗng, xem cả ba thẻ | Hai thẻ có "Lên lịch với AI"; thẻ Check-in có "Sắp có"; cả trang không có nút "Check-in" | AC-09, 10 |
| TC-T172-12 | widget | Tài khoản A có 2 chuyến; đổi sang B rỗng khi lần đọc của A còn chờ | Không thấy chuyến, mức xem của A | AC-11 |
| TC-T172-13 | widget | Chữ 130%, khung 360×640, tên chuyến ba điểm đến dài | Không tràn; thẻ và nút ≥48dp; nút đọc "Ai xem được chuyến {tên}" | NFR-10 |
| TC-T172-14 | staging, tự bỏ qua khi thiếu biến | Tài khoản thử đọc `me/shares` · không token | Danh sách đọc được, mức chỉ là `link` hoặc `public` · lỗi chưa đăng nhập | AC-04 |

**10.1 Test cũ phải đổi giá trị mong đợi (Type B, Sang duyệt 30/12/2026, §11 Q3)**, đều ở `test/me_screen_test.dart`

| Test hiện có | Đang mong đợi | Đổi thành |
|---|---|---|
| "ba tab và trạng thái rỗng, tab chuyến đi có nút lên lịch" | Thẻ "Tất cả" ghi "Check-in một nơi hoặc lên lịch chuyến đầu tiên."; thẻ Check-in có nút "Check-in" | Thẻ "Tất cả" ghi "Kể nơi bạn muốn đến, AI sẽ lên lịch." và nút "Lên lịch với AI"; thẻ Check-in có "Sắp có", không có nút |
| "danh sách trống: bấm check-in đóng màn về Trang chủ" | Bấm nút "Check-in" không ném lỗi | Xoá ca: nút không còn |
| "có chuyến: tab chuyến đi liệt kê chuyến, mở xem nhanh" · "tấm thành phố: chạm chuyến trong thành phố mở chi tiết lịch trình" | Màn mới có `AppBar` | Gọi `openTripSummary` đúng chuyến; các bước trước giữ nguyên |
| "tấm riêng tư: đổi chuyến sang chỉ link rồi công khai" | Đổi `state.trips.last.see` trên máy | Xoá ca, thay bằng TC-T172-6 và TC-T172-8 |

Ca "có check-in: thẻ bài hiện ở tab Check-in và Tất cả" và các ca bản đồ giữ nguyên giá trị.

**Map TEST_PLAN:** SP-37 (thêm trong cùng PR với phiếu). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Q1 (đã chốt, Sang 30/12): thẻ Check-in hiện gì trong lúc chờ.** Giữ thẻ, ghi "Sắp có", bỏ nút "Check-in", vì nút đó hiện chỉ đóng màn. Cùng cách với ba thẻ ở RD-63 (B-35) và menu nút giữa (B-32).
- **Q2 (đã chốt, Sang 30/12): bản đồ chỉ tính chuyến đang đi và đã đi** theo AC-KP-68.3. Mã hiện tại tính cả chuyến sắp đi nhưng chưa ai thấy vì danh sách luôn rỗng.
- **Q3 (đã chốt, Sang 30/12): đổi, xoá các ca test ở §10.1.** Các ca đó ghi lại hành vi trên dữ liệu trong bộ nhớ.
- **Q4 (đã chốt, Sang 30/12): danh sách mức xem đổi trong lúc đọc thì ẩn mức**, không ghi "Riêng tư". Lần đầu phiếu cho dừng và dùng danh sách thiếu, nên chuyến đang công khai có thể bị ghi nhầm khi có trên 50 chuyến chia sẻ. Backend đếm lại `total` ở mỗi trang nên phải so `total` giữa các trang, chỉ xét trang rỗng là chưa đủ. Hai ca đã viết ở TC-T172-1 (dòng trùng, trang rỗng) đổi giá trị mong đợi theo quyết định này.
- **A1:** thứ tự chuyến theo RD-11; page spec RD-36 không nêu thứ tự.
- **A2:** chuyến chờ chọn phương án mở như Trang chủ (thông tin chuyến), không mở thẳng RD-62.
- **A3:** toạ độ và ảnh lấy từ danh mục đóng gói `DestinationCatalog` như RD-08; đủ sáu điểm đến máy chủ đang có. Khi máy chủ thêm điểm đến ngoài danh mục thì nơi đó chưa lên bản đồ.
- **A4:** `TripSummary` không có số người nên ô "Người đi" ở khung RD-36c chưa hiện được. Không xin thêm field ở phiếu này; chuỗi `meTripPeople` giữ lại.
- **A5:** bản phát hành tắt cờ `SHARE_LEVELS_ENABLED` thì mọi chuyến là Riêng tư và tấm RD-14 tự khoá mức như hiện có.
- **A6:** B-32 cần ghi thêm thẻ Check-in ở RD-36 trong PR code: có chức năng hoặc ẩn trước khi nộp Play. Số chuyến ở màn Xoá tài khoản cũng cần một việc riêng.

## 12. Files to Create/Modify

- `lib/features/share/domain/my_trip_shares.dart` — tạo mới (cổng đọc mức xem của mọi chuyến)
- `lib/features/share/data/dto/trip_share_dto.dart` — sửa (thêm một dòng của `me/shares`)
- `lib/features/share/data/dto/trip_share_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/share/data/dto/trip_share_dto.g.dart` — sửa (sinh mã)
- `lib/features/share/data/trip_share_api.dart` — sửa (`GET me/shares`)
- `lib/features/share/data/remote_my_trip_shares_repository.dart` — tạo mới
- `lib/features/share/state/my_trip_shares_provider.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (gắn cổng mới)
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/features/profile/presentation/widgets/trip_card.dart` — sửa (nhận `TripSummary` và mức xem)
- `lib/features/profile/presentation/sheets/city_sheet.dart` — sửa (nhận `TripSummary`)
- `lib/features/profile/presentation/sheets/privacy_sheet.dart` — xoá (§6 luật 10)
- `lib/core/models/models.dart` — sửa (bỏ `TripPrivacy`, `Trip.see`)
- `lib/app/app_state.dart` — sửa (bỏ `setTripPrivacy`)
- `test/features/share/data/remote_my_trip_shares_repository_test.dart` — tạo mới (TC-T172-1, 2)
- `test/features/profile/presentation/me_screen_trips_test.dart` — tạo mới (TC-T172-3 → 13)
- `test/me_screen_test.dart` — sửa (§10.1)
- `test/features/profile/presentation/me_screen_profile_test.dart` — sửa (gắn nguồn chuyến giả, giá trị giữ nguyên)
- `test/features/profile/presentation/me_screen_bio_test.dart` — sửa (như trên)
- `test/features/profile/presentation/edit_sheet_test.dart` — sửa (như trên)
- `test/features/profile/presentation/settings_account_card_test.dart` — sửa (như trên)
- `test/settings_screen_test.dart` — sửa (như trên)
- `test/app/bug_036_saved_open_explore_test.dart` — sửa (như trên)
- `test/staging/community_share_staging_test.dart` — sửa (TC-T172-14)

Tổng 24 file, đúng trần. Cần thêm file thứ 25 thì dừng, báo lại. Journal, checklist, dashboard, BLOCKERS không tính.
