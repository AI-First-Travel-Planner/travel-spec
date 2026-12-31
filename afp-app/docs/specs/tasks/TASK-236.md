# TASK-236: RD-10 bài của mình: mở đúng lịch trình, chia sẻ, ba chấm

**Complexity**: S (công ~4h; quy trình cỡ M theo rule 11: 1 màn, 9 file mã và test, không chạm contract, không có dấu hiệu L) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-179 (blocks, đã vào `main`) — tra chuyến theo mã bài, tấm "Ai xem được", màn "Sửa bài đăng" · TASK-113 (blocks, đã vào `main`) — RD-10 nối máy chủ · `community-api.md` v0.6 §2.5, §2.6 và `trip-api.md` v0.7 §2.4 (contract, backend đã chạy)
**Parallel**: no — kiểm bằng `task-collision.sh` 01/01/2027, trừ các phiếu đã vào `main`: đụng PR travel-connect #396 (TASK-187, tìm theo một phần tên) ở `lib/core/shared/community/domain/community_navigator.dart` và nhánh `app/feat/noi-tour-rd-19` (TASK-034), TASK-201 (chờ ký contract, chưa có nhánh) ở `lib/app/community_navigator.dart`. Phiếu này chỉ thêm một hàm mới vào mỗi file; PR vào sau thì gộp `main`
**Trạng thái**: Sang giao việc 01/01/2027 (J45 trên dashboard, TASK-179 §11 A1). `/task-review` ngày 01/01/2027: lượt 1 NEEDS-FIX 7 điểm, lượt 2 NEEDS-FIX 2 điểm (phiên bản `trip-api.md` và `myRole` ở §5; ca đóng tấm khi còn đang ghi, §11 A7), lượt 3 **PASS**. Được triển khai sau khi PR spec merge và `specs/` đã ghim.

## 1. Mục đích & Phạm vi

Mở Chuyến được chia sẻ (RD-10) mà là bài của chính mình thì ba chỗ đang khác page spec: "Mở lịch trình" ra danh sách chuyến, nút chia sẻ ra tấm "Gửi cho ai?", và không có nút ba chấm. Người đăng phải tự quay về tìm chuyến để sửa lịch hay đổi mức xem. Phiếu này sửa cả ba chỗ.

**Trong phạm vi** (khung RD-10k, chỉ bài của mình)
1. "Mở lịch trình" mở thẳng lịch của đúng chuyến đó.
2. Nút chia sẻ trên thanh trên mở tấm Chia sẻ chuyến đi (RD-14).
3. Nút ba chấm với "Sửa bài đăng", "Ai xem được".
4. RD-10 đang mở đọc lại sau khi bài đổi.

**Ngoài phạm vi**
- RD-10 của người khác: nút chia sẻ, menu Ẩn và Báo cáo, "Dùng lịch này" giữ nguyên.
- Nút Video, Bản đồ (TASK-221); thích, bình luận.
- Nút "Gửi" trên bài của mình ở bảng tin: vẫn mở "Gửi cho ai?" theo page spec RD-60 (TASK-179 §11 A3).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`travel-connect/docs/rd-spec/PRD.md`) | FR-KP-64, AC-KP-64.1 · FR-CD-48, AC-CD-48.4 |
| NFR | NFR-02, NFR-10 |
| Feature List | F-64 (Should), F-48 |
| USERFLOW | UF-08; R-08.2, R-08.3, R-08.7 |
| Design | `specs/afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md` ("Đi vào và đi ra", khung RD-10k; sửa trong cùng PR với phiếu này) · `rd-14-chia-se-chuyen-di.md` · export `specs/afp-design/app/exports/screens/rd-10-chuyen-duoc-chia-se@states.png` · prototype `specs/afp-design/app/prototype/man-10.js` (`send10`, `menu10`, `mine10`), `man-14.js` (`OVER.mine14`) · MASTER §4, §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/community-api.md` v0.6 §2.5, §2.6, §3.4 · `trip-api.md` v0.7 §2.4 · `registry.md` (cả ba route `impl`) |
| Backend thật | `travel-backend` `main` 0e4e8de, đọc 01/01/2027: chủ chuyến xem được bài ở mọi mức, kể cả Riêng tư (`SharedTripAccess.canView`); `me/shares` bỏ chuyến Riêng tư; `sharedTripId` không đổi khi đổi mức (`TripShareService`) |
| ADR | ADR-E01 (Flutter), ADR-E07 (provider) |
| Consumer | Người dùng cuối (EU), là Chủ chuyến |

## 3. Yêu cầu chức năng

- **FR-T236-1 — Mở lịch trình.** Trên bài của mình, "Mở lịch trình" tra ra chuyến ứng với bài rồi mở chuyến đó như khi chạm chuyến ở Trang chủ và Trang cá nhân: có lịch thì vào lịch trình (RD-63), không còn lịch thì vào thông tin chuyến. Quay lại thì về RD-10.
- **FR-T236-2 — Chia sẻ.** Nút chia sẻ trên thanh trên của bài của mình mở tấm Chia sẻ chuyến đi (RD-14) của chuyến đó. Bài người khác vẫn mở "Gửi cho ai?".
- **FR-T236-3 — Ba chấm.** Bài của mình có nút ba chấm "Tuỳ chọn", menu "Sửa bài đăng" và "Ai xem được", không có Ẩn, Báo cáo. Hai mục chạy như menu trên bảng tin (TASK-179 FR-3, FR-4).
- **FR-T236-4 — Nhớ chuyến đã tra.** Đã tra ra chuyến của một bài thì trong phiên đăng nhập đó vẫn mở được chuyến, kể cả khi bài vừa về Riêng tư.
- **FR-T236-5 — RD-10 theo kịp.** Bài của mình đổi (sửa, đổi mức, đổi phần người xem thấy, hoàn tác), hoặc người dùng vừa đóng lịch trình, tấm Chia sẻ hay màn sửa bài mở từ RD-10, thì RD-10 đọc lại và giữ nội dung đang hiện trong lúc chờ. Máy chủ báo không còn bài thì hiện trạng thái không còn chuyến.

## 4. Giao diện & Trạng thái

Dùng lại thanh trên, `PopupMenuButton` và dòng menu của RD-10. Icon có sẵn: `AppIcons.notePencil` cho "Sửa bài đăng", `AppIcons.eye` cho "Ai xem được". Chuỗi dùng lại, không thêm chuỗi mới: `L10n.sharePostEditTitle`, `L10n.shareAudience`, `L10n.tabsItinerary`, `communityOptions`, `tripNotFound`.

Khung mở từ RD-10 trong lúc tra chuyến:

| Trạng thái | "Mở lịch trình" (khung màn, tiêu đề "Lịch trình", có nút quay lại) | "Chia sẻ", "Ai xem được", "Sửa bài đăng" |
|---|---|---|
| Đang tải | `StateView` đang tải; quay lại được | Như TASK-179 §4 |
| Có dữ liệu | Màn của chuyến hiện ngay trong khung đó, không mở thêm màn | Như trên |
| Rỗng: không còn chuyến ứng với bài | Đóng khung, báo "Không tìm thấy chuyến đi.", RD-10 đọc lại | Như trên |
| Lỗi máy chủ | Câu lỗi MASTER §6 kèm "Thử lại" | Như trên |
| Mất mạng | Câu mất mạng MASTER §6 kèm "Thử lại" | Như trên |

Bản thân RD-10 của bài mình:

| Trạng thái | Hiển thị |
|---|---|
| Đang tải lần đầu, lỗi, mất mạng | Như hiện có |
| Đang đọc lại, hoặc đọc lại gặp lỗi khác 404 | Giữ nội dung đang hiện |
| Đọc lại nhận `COMMUNITY_SHARED_TRIP_NOT_FOUND` | Trạng thái không còn chuyến đang có của RD-10, nút "Quay lại" |
| Cờ `SHARE_LEVELS_ENABLED` tắt (bản phát hành) | Menu chỉ có "Ai xem được", như TASK-179 AC-04 |

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới. Ba route dưới đây đã có client; `GET` · `PUT …/community/trips/{tripId}/share` chạy trong tấm và màn của TASK-179, không đổi.

### `GET /api/app/v1/community/me/shares` (`community-api.md` §2.5)

- Request: `limit` integer, optional, 1–50 (app gửi 50) · `offset` integer, optional, ≥ 0.
- Response `200`: `{ success, data: [ … ], pagination: { limit, offset, total } }`. Chỉ có chuyến khác `private`.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `tripId` | UUIDv7 | — | Mã chuyến cần tìm |
| `sharedTripId` | UUIDv7 | — | So với mã bài |

### `GET /api/app/v1/trip/trips/{tripId}` (`trip-api.md` §2.4) — dùng lại `TripManageRepository.fetchTrip`

- Request: `tripId` UUIDv7, path, required.
- Response `200`: `{ success, data }`; app đổi sang `TripSummary` bằng mapper hiện có. Phiếu dùng `id`, `scheduleStatus` (mapper suy từ `planning`, `hasItinerary`, `itineraryMismatch`) và `myRole` (enum, không null, từ v0.6) để chọn màn: `tripSummaryScreen` chỉ mở thông tin chuyến khi không còn lịch và người dùng là Trưởng nhóm, còn lại vào lịch trình.

### `GET /api/app/v1/community/shared-trips/{sharedTripId}` (`community-api.md` §2.6) — `sharedTripProvider` hiện có

- Request: `sharedTripId` UUIDv7, path, required. Response `200`: `{ success, data: SharedTrip }`, đọc như hiện có. Field quyết định ở phiếu này: `isMine` boolean, không null.

### Trong app

- `CommunityNavigator` thêm một đường: mở lịch trình của chuyến mình theo mã bài. `features/shared_trip` không import `features/share` hay `features/itinerary` (rule 03 luật 3). Hai đường "Ai xem được", "Sửa bài đăng" và câu hỏi cờ đã có.
- `lib/features/share/presentation/my_post_actions.dart` thêm khung tra chuyến; màn sẽ mở do `lib/app/community_navigator.dart` truyền vào, dùng `tripSummaryScreen`.
- RD-10 nghe `sharedPostRevisionProvider`, cùng cách với RD-09.

## 5b. Data model & Migration

n/a: không lưu gì trên máy. Phần nhớ ở FR-T236-4 chỉ nằm trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

1. Mỗi lần bấm vẫn đọc `me/shares` trước (TASK-179 §6 luật 1). Chỉ khi đọc đủ mà không thấy bài thì mới dùng mã chuyến đã nhớ, rồi đọc chuyến đó; máy chủ trả `TRIP_NOT_FOUND` thì là không còn chuyến.
2. Phần nhớ gắn với phiên đăng nhập: hết phiên hoặc đổi tài khoản là bỏ. Đọc `me/shares` lỗi thì báo lỗi kèm "Thử lại", không lấy phần nhớ thay.
3. Phần nhớ nằm trong hàm tra dùng chung, nên menu trên bảng tin cũng được hưởng: bài vừa về Riêng tư mà thẻ chưa kịp biến mất thì vẫn mở được tấm.
4. "Sửa bài đăng" khi bài đã về Chỉ link: mở màn "Đăng lên Khám phá", như TASK-179 §6 luật 3. Bài đã về Riêng tư cũng vậy; ca này mới có ở phiếu này, nhờ luật 1.
5. Chỉ bài của mình mới đọc lại khi bộ đếm tăng. Đang tải lần đầu mà bộ đếm tăng thì đọc lại từ đầu, để bản cũ không đè lên.
6. Đóng lịch trình, tấm Chia sẻ hoặc màn sửa bài mở từ RD-10 thì RD-10 đọc lại một lần, kể cả khi không có gì đổi. Không dựa riêng vào bộ đếm: lịch vừa sửa (R-08.2) và mọi lượt ghi trên bài Chỉ link, Riêng tư đều không làm bộ đếm tăng (TASK-179 §6 luật 7 chỉ đếm bài Công khai).
7. Chạm hai lần liền vào "Mở lịch trình", nút chia sẻ hoặc một mục menu chỉ mở một màn.
8. Hết phiên hoặc đóng khung khi đang tra: bỏ kết quả, không hiện nội dung, không báo, không đóng nhầm màn dưới (TASK-179 §6 luật 9). Lịch trình, tấm hoặc màn sửa đóng vì hết phiên thì không tính là người dùng đóng: luật 6 không chạy (cùng cách BUG-041).
9. Không ghi log mã chuyến, mã bài.

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Đóng khung, báo trên RD-10, RD-10 đọc lại |
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | RD-10 hiện trạng thái không còn chuyến |
| 5xx, quá giờ, sai hình dạng, đọc thiếu | — | MASTER §6 | — | Trong khung: câu lỗi kèm "Thử lại". RD-10 đang đọc lại: giữ nội dung, không báo |
| Mất mạng | — | MASTER §6 | — | Như trên, câu mất mạng |

Lỗi khi lưu bài, đổi mức, hoàn tác: như TASK-179 §7, báo trên RD-10.

## 8. NFR liên quan

- NFR-10: đủ bốn trạng thái ở §4. NFR-02: lỗi không lộ chi tiết kỹ thuật, §6 luật 9.
- Vùng chạm ≥ 48dp cho nút ba chấm và mục menu. Chữ 130% ở khung 360dp không tràn.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng chạm "Mở lịch trình" trên bài của mình THE SYSTEM SHALL mở lịch trình của đúng chuyến ứng với bài, không mở danh sách chuyến; IF chuyến không còn lịch THEN THE SYSTEM SHALL mở thông tin chuyến đó.
- AC-02: WHEN người dùng chạm nút chia sẻ ở RD-10 THE SYSTEM SHALL mở tấm Chia sẻ chuyến đi nếu là bài của mình, và mở "Gửi cho ai?" nếu là bài của người khác.
- AC-03: WHILE RD-10 hiện bài của mình THE SYSTEM SHALL có nút "Tuỳ chọn" mở menu "Sửa bài đăng", "Ai xem được", không có Ẩn và Báo cáo; WHERE cờ `SHARE_LEVELS_ENABLED` tắt THE SYSTEM SHALL chỉ hiện "Ai xem được".
- AC-04: WHEN người dùng chọn "Sửa bài đăng" hoặc "Ai xem được" THE SYSTEM SHALL mở đúng màn sửa hoặc tấm Chia sẻ của chuyến ứng với bài.
- AC-05: IF tra chuyến gặp lỗi, mất mạng hoặc đọc thiếu THEN THE SYSTEM SHALL hiện câu lỗi kèm "Thử lại" trong khung đang mở, và không báo là chuyến không còn.
- AC-06: IF bài không còn chuyến ứng với nó hoặc máy chủ trả `TRIP_NOT_FOUND` THEN THE SYSTEM SHALL đóng khung, hiện "Không tìm thấy chuyến đi." và đọc lại RD-10.
- AC-07: WHEN người dùng đã mở được chuyến của bài rồi đưa bài về Riêng tư THE SYSTEM SHALL vẫn mở được lịch trình, tấm Chia sẻ và màn đăng của chuyến đó từ RD-10 trong cùng phiên đăng nhập.
- AC-08: WHEN app vừa ghi một thay đổi trên bài Công khai của mình, hoặc người dùng đóng lịch trình, tấm Chia sẻ, màn sửa bài mở từ RD-10, THE SYSTEM SHALL đọc lại RD-10 và giữ nội dung đang hiện trong lúc chờ hoặc khi đọc lại gặp lỗi khác 404; IF máy chủ trả `COMMUNITY_SHARED_TRIP_NOT_FOUND` THEN THE SYSTEM SHALL hiện trạng thái không còn chuyến.
- AC-09: IF hết phiên trong lúc đang tra THEN THE SYSTEM SHALL bỏ kết quả và phần đã nhớ, không mở màn, không báo; IF hết phiên khi đang ở lịch trình, tấm Chia sẻ hoặc màn sửa bài mở từ RD-10 THEN THE SYSTEM SHALL không đọc lại RD-10 theo §6 luật 6.

## 10. Test Cases

Dữ liệu giả chỉ ở `test/`. Cờ đặt bằng `shareLevelsEnabledProvider` hoặc `FakeCommunityNavigator.canEdit`.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-T236-1 | widget, RD-10 | Bài `mine`: chạm "Mở lịch trình" · chạm nút chia sẻ | Gọi đường mở lịch trình với `mine` · gọi đường "Ai xem được" với `mine`; không gọi danh sách chuyến, không gọi "Gửi cho ai?" | AC-01, 02 |
| TC-T236-2 | widget, RD-10 | Bài `mine` mở ba chấm: cờ bật · cờ tắt | Đúng "Sửa bài đăng", "Ai xem được", không có "Ẩn chuyến này", "Báo cáo" · chỉ "Ai xem được" | AC-03 |
| TC-T236-3 | widget, RD-10 | Chọn từng mục trong menu | Gọi đúng đường mở với `mine`, mỗi lần chọn một lần gọi | AC-04 |
| TC-T236-4 | widget, RD-10 | Bộ đếm tăng: bài `mine` có lời kể mới · bài `t1` của người khác | Lời kể cũ còn trong lúc chờ, rồi đổi sang lời kể mới · không đọc thêm lần nào | AC-08 |
| TC-T236-5 | widget, RD-10 | Bộ đếm tăng, đọc lại bài `mine`: mất mạng · `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` | Nội dung còn nguyên · "Không tìm thấy chuyến đi được chia sẻ." và "Quay lại" | AC-08 |
| TC-T236-6 | widget, RD-10 | Bộ đếm đứng yên; mở rồi đóng: lịch trình · tấm Chia sẻ (bài Chỉ link, vừa bật Chi phí) · màn sửa bài | Mỗi ca: chưa đóng thì không đọc, đóng xong đọc lại đúng một lần; ca tấm: chi phí hiện ra | AC-08, §6 luật 6 |
| TC-T236-7 | widget, khung tra chuyến | Mở lịch trình theo mã bài `s1`: đang chờ · xong · 500 rồi "Thử lại" · mất mạng | Đang tải, tiêu đề "Lịch trình", quay lại được · màn của `t1` · câu lỗi, thử lại xong ra màn · câu mất mạng kèm "Thử lại", bộ đếm không tăng | AC-01, 05 |
| TC-T236-8 | widget, khung tra chuyến | Bài không có trong `me/shares` và chưa từng tra · `GET trips/{id}` trả `404 TRIP_NOT_FOUND` | Cả hai: khung đóng, "Không tìm thấy chuyến đi.", bộ đếm tăng một | AC-06 |
| TC-T236-9 | widget, khung tra chuyến | Đã mở tấm của `s1` một lần, bài về Riêng tư nên `me/shares` bỏ `s1`, rồi: mở lịch trình · mở lại tấm · "Sửa bài đăng" · chuyến trả 404 · đổi phiên rồi mở · `me/shares` lỗi 500 | Màn của `t1` · tấm của `t1` · màn "Đăng lên Khám phá" của `t1` · "Không tìm thấy chuyến đi." · "Không tìm thấy chuyến đi.", không đọc chuyến · câu lỗi kèm "Thử lại", không đọc chuyến | AC-07, 09, §6 luật 2, 4 |
| TC-T236-10 | widget, khung tra chuyến | Hết phiên khi đang tra, kết quả về lúc khung còn trượt ra · sau khi khung đã gỡ | Không có màn của chuyến, không có snackbar, không tra lại | AC-09 |
| TC-T236-11 | widget, `AppCommunityNavigator` thật | Từ RD-10 bài của mình chạm hai lần liền: "Mở lịch trình", chuyến có lịch · "Mở lịch trình", chuyến không còn lịch · nút chia sẻ | Một `ItineraryScreen` của `trip-9`, quay lại một lần là về RD-10 · một `TripInfoScreen` · một tấm Chia sẻ của `trip-9`, đóng một lần là về RD-10 | AC-01, 02, §6 luật 7 |
| TC-T236-12 | widget, RD-10 | Chữ 130%, khung 360×640, mở menu bài của mình | Không tràn; nút và mục ≥ 48dp | §8 |
| TC-T236-13 | widget, RD-10 | Đang ở lịch trình mở từ RD-10 thì hết phiên: mọi màn cùng đóng, RD-10 còn trượt ra | Không đọc bài thêm lần nào | AC-09, §6 luật 8 |
| TC-T236-14 | widget, RD-10 | Bộ đếm tăng khi RD-10 đang tải lần đầu; lượt đọc đầu về sau lượt đọc lại | Đọc lại một lần; hiện bản của lượt đọc lại, bản cũ không đè | §6 luật 5 |

**10.1 Test cũ đổi giá trị mong đợi (Type B)**

Ca này khoá đúng hai hành vi Sang nêu là sai khi giao việc 01/01/2027 (§11 Q1).

| Test hiện có | Đang mong đợi | Đổi thành |
|---|---|---|
| `test/features/shared_trip/shared_trip_screen_test.dart` · "TC-T093-6: bài của mình đổi nút, ngày trống báo chưa có hoạt động" | Không có icon ba chấm; "Mở lịch trình" gọi `my-trips` | Có một icon ba chấm; "Mở lịch trình" gọi `itinerary:mine`. Các vế khác giữ nguyên |

**Map TEST_PLAN:** SP-78 (thêm trong cùng PR với phiếu; SP-76 của TASK-197, SP-77 của TASK-235). Không gọi AI, không cần eval case.

**Cách kiểm trên máy:** Sang giao việc 01/01/2027 chỉ yêu cầu `flutter analyze`, build debug dev, `dashboard --check`, không chạy `flutter test`. Test vẫn viết đủ; PR ghi rõ chưa chạy.

## 11. Giả định & Câu hỏi mở

- **Q1 (đã chốt, Sang 01/01/2027):** lời giao việc nêu "Mở lịch trình … phải mở đúng lịch của chuyến đó" và "Chưa có menu ba chấm cho bài của mình", nên hai giá trị ở §10.1 đổi theo.
- **A1:** RD-10 không biết mã chuyến, vì `SharedTrip` (§3.4) không có `tripId`. Bài đã Riêng tư từ trước mà trong phiên này chưa từng tra (vd mở từ một thông báo cũ) thì app vẫn báo "Không tìm thấy chuyến đi." dù chuyến còn. Hết hẳn thì cần contract trả `tripId` khi `isMine`; phiếu không tự thêm field (rule 09), chờ Sang quyết có mở CR hay không. Không chặn phiếu này.
- **A2:** page spec ghi "Chia sẻ" và ba chấm đều ra RD-14. Menu lấy hai mục của prototype `mine14`, giống menu ở bảng tin.
- **A3:** prototype vẽ icon bút chì (`pencil-simple`); app dùng `notePencil` như TASK-179 A2.
- **A4:** chuyến không còn lịch thì "Mở lịch trình" vào thông tin chuyến, như ở Trang chủ và Trang cá nhân (`tripSummaryScreen`). Chuyến đi của tôi có thêm nhánh đang tạo, chờ chọn phương án; bài đã đăng thì chuyến đã có lịch nên phiếu không lấy các nhánh đó. Page spec không nói riêng ca này.
- **A5:** tấm Chia sẻ mở từ RD-10 của bài Công khai vẫn có dòng "Xem bài đăng", chạm vào thì mở thêm một RD-10 của cùng bài. Chấp nhận: quay lại là về tấm; ẩn riêng dòng này cần sửa tấm RD-14 dùng chung.
- **A6:** có sẵn từ trước, ngoài phiếu: `sharedTripProvider` nghe cổng dữ liệu theo phiên, nên hết phiên khi RD-10 (của bất kỳ ai) còn trượt ra thì màn có thể đọc lại một lần (đọc mã, chưa đo). Cùng loại BUG-041, cần việc riêng.
- **A7:** bài Chỉ link hoặc Riêng tư, đóng tấm khi lượt ghi (công tắc, mức xem) còn chờ máy chủ: RD-10 đọc lại lúc đóng tấm nên có thể ra bản trước khi ghi, và bộ đếm không tăng ở hai mức này. Chấp nhận: lần đọc sau (mở lại màn, đóng tấm hoặc lịch trình lần nữa) là đúng. Bài Công khai không bị, vì bộ đếm tăng khi ghi xong. Sửa hẳn cần đổi luật 7 của TASK-179 (TC-T179-12 đang khoá).

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_navigator.dart` — sửa (đường mở lịch trình theo mã bài)
- `lib/app/community_navigator.dart` — sửa (nối đường đó)
- `lib/features/share/state/my_post_provider.dart` — sửa (nhớ chuyến đã tra)
- `lib/features/share/presentation/my_post_actions.dart` — sửa (khung tra chuyến rồi hiện màn)
- `lib/features/shared_trip/presentation/shared_trip_screen.dart` — sửa (ba nút, đọc lại)
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/shared_trip/shared_trip_screen_test.dart` — sửa (TC-T236-1 đến 6, 12 đến 14; §10.1)
- `test/features/share/presentation/my_post_actions_test.dart` — sửa (TC-T236-7 đến 10)
- `test/app/community_navigator_test.dart` — sửa (TC-T236-11)

Tổng 9 file. Journal, checklist, dashboard không tính.
