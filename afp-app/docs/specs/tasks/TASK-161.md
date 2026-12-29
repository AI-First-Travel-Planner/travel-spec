# TASK-161: RD-60 tab đầu khi chưa có vị trí: bảng tin theo thành phố của chuyến đang đi, nút "Bật vị trí"

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11: quyền máy (vị trí); 1 màn, 3 endpoint có sẵn, không chạm contract, 22 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-160-noi-dang-o (2/3). TASK-160 làm nền vị trí. TASK-161 làm tab đầu khi chưa có vị trí (phiếu này). TASK-162 làm bảng tin theo toạ độ và tên nơi, chờ ghim contract CR-018
**Dependencies**: TASK-160 (blocks) — cần seam `lib/core/location/` và `locationConsentProvider`; cùng sửa `lib/core/di/data_overrides.dart`
**Parallel**: no — chờ TASK-160 merge; đụng `lib/core/di/data_overrides.dart` với TASK-160 và các file ở "Kết quả `task-collision.sh`"
**Trạng thái**: Nháp 29/12/2026. `/task-review` (review độc lập): lượt một NEEDS-FIX, đã sửa; lượt hai còn dòng 147 ở Type B, đã sửa; lượt ba NEEDS-FIX (TC-T161-1, tên tab lúc tải/lỗi, SP cho F-61), đã sửa; lượt bốn NEEDS-FIX (ca bấm "Bật vị trí" nhiều lần, tên tab lúc mất mạng, câu trích SP-30), đã sửa; lượt năm PASS. Sau đó sửa nhánh `request()` trả `deniedForever` ở FR-T161-5, AC-T161-5, TC-T161-6 theo TASK-160 §11 A7 và bỏ nhánh `check()` trả `deniedForever` theo A7 của phiếu này (Sang chốt 29/12). Spec ghim `49d136d` (travel-connect PR #199); bản sửa ở travel-spec PR #205, ghim lại sau khi PR đó merge, trước `/implement-task`. Chỉ đạt điều kiện `/implement-task` khi có lượt PASS; chạy sau TASK-160. Sang chốt dự phòng theo ADR-AP-04 mục 6; 29/12 chốt thêm tên tab lúc tải/lỗi, snackbar khi không mở được Cài đặt, SP-30 (journal `travel-connect/docs/progress/journal/2026-12-29-phieu-noi-dang-o.md`). Phần đổi ngày 29/12 về từ chối hẳn quyền vị trí (travel-spec PR #213): soát lượt đầu FAIL, đã sửa, lượt hai PASS (`358c220`)

## 1. Mục đích & Phạm vi

Tab đầu của Khám phá thôi ghi cố định "Đà Nẵng". Khi người dùng chưa cho dùng vị trí mà đang có chuyến đi, tab mang tên thành phố của chuyến và hiện bài ở thành phố đó. Khi không có chuyến đang đi, tab hiện trạng thái rỗng kèm nút "Bật vị trí". Nút chỉ xin quyền khi người dùng bấm, có lời giải thích trước hộp quyền.

**In-scope:**
- Chọn điểm đến dự phòng theo ADR-AP-04 mục 6: chuyến đang đi bắt đầu sớm nhất → điểm đến của ngày hôm nay theo lịch → không có thì điểm đến `order = 1`.
- Bảng tin tab đầu qua `GET /community/feed?tab=for_you&destinationId=…` (route có sẵn, contract §2.7).
- Tên tab theo điểm đến; nút "Bật vị trí", lời giải thích, nút "Mở Cài đặt" trong snackbar khi từ chối hẳn.
- Bỏ chuỗi `exploreNearbyCity` ("Đà Nẵng").

**Out-of-scope:**
- Bảng tin theo toạ độ (`tab=nearby`) và tên nơi theo toạ độ: TASK-162. Trước khi TASK-162 lên, người đã cho vị trí vẫn thấy bảng tin theo chuyến đang đi (FR-T161-4).
- Nhánh "thành phố đã chọn" của AC-KP-61.1 (tấm "Đổi thành phố" RD-02j): RD-02 chưa dựng (ADR-AP-04 mục 6).
- Thay đổi ở tab "Dành cho bạn", "Bạn bè".

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:895-899`) | FR-KP-61: AC-KP-61.1 ("chưa cho vị trí thì theo thành phố của chuyến đang đi") |
| PRD NFR | NFR-06 (xin quyền khi người dùng bấm, kèm lý do) · NFR-02 |
| FEATURE-LIST v1.6 | F-61 (Should) |
| ADR | ADR-AP-04 mục 3 (bảng tình trạng tab đầu), mục 6 (chọn điểm đến), mục 7 (cờ) |
| CR | `afp-ecosystem/cr/CR-018-bang-tin-noi-dang-o.md` (phần app; phiếu này không cần phần contract) |
| Design | `afp-design/app/pages/rd-60-kham-pha.md` dòng 24, 53-58 (dòng Δ), 68 (Dữ liệu hiển thị), 93 (Ghi chú) (Δ 29/12 cùng PR spec: trạng thái "Chưa có vị trí", nút "Bật vị trí") · export `rd-60-kham-pha.png`, `@states.png` |
| Contract CONSUME | `community-api.md` v0.1.3 §2.7, §3.8 · `trip-api.md` v0.2 §2.3, §3.5 · `itinerary-api.md` v0.17 §2.7, §3.9 (ghim `specs/` `49d136d`) |
| TEST_PLAN | SP-30 (thêm cùng PR spec, §11 A4) |
| Consumer | Người dùng cuối (EU) |
| Rule | 03 luật 1-3 (không import feature khác) · 04 (4 trạng thái) · 08 (luật 1 treo cho nút "Bật vị trí", Sang chốt 28/12) · 09 |
| **Chain** | CH-160-noi-dang-o: TASK-160 nền vị trí → **TASK-161** tab đầu khi chưa có vị trí (phiếu này) → TASK-162 bảng tin theo toạ độ (chờ CR-018) |

## 3. Yêu cầu chức năng

- **FR-T161-1 — Tra điểm đến của một ngày (cổng ở `core`).** `lib/core/shared/trip_list/domain/day_destination_lookup.dart`: `abstract interface class DayDestinationLookup { Future<Result<String?>> destinationOn(String tripId, DateTime day); }` trả `destinationId` của ngày `day` trong lịch trình của chuyến, `null` khi lịch không có ngày đó. `dayDestinationLookupProvider` ở `lib/core/shared/trip_list/state/day_destination_provider.dart` mặc định ném `UnimplementedError`. Bản thật `lib/features/itinerary/data/itinerary_day_destination_lookup.dart` đọc `ItineraryRepository.load(tripId)` rồi tìm `ItineraryDay` có `date` cùng ngày. `data_overrides.dart` gắn bản thật cho cả hai danh sách. Nhờ vậy `explore` không import `itinerary` (rule 03 luật 3).
- **FR-T161-2 — Chọn điểm đến dự phòng.** `lib/features/explore/state/nearby_target.dart`: `nearbyTargetProvider` là family theo `LocalTripSource` (kiểu ở `core`), tự huỷ khi rời màn, trả `NearbyTarget`. Màn truyền `AppTripSource.of(AppScope.read(context))` như Trang chủ (`home_screen.dart:48`); tầng `state` không import `lib/app/`.
  - Lấy danh sách chuyến qua `tripListControllerProvider(source)`. Lọc `phase == ongoing`, bỏ chuyến mình còn chờ duyệt tham gia (`isPending`, `trip_manage.dart:74`) và chuyến không có `destinations`.
  - Nhiều chuyến thì lấy chuyến có `startDate` sớm nhất; bằng nhau thì theo `id`.
  - Gọi `destinationOn(tripId, hôm nay theo giờ Việt Nam)` (`vietnamTime()`). Có `destinationId` và id đó có trong `TripSummary.destinations` thì dùng điểm đến đó. Không có, lỗi, `404 ITINERARY_NOT_FOUND` hay id lạ thì dùng điểm đến `order = 1`. Không coi những trường hợp này là lỗi màn.
  - Kết quả: `NearbyTarget.city(destinationId, name)` hoặc `NearbyTarget.none`. Danh sách chuyến lỗi hoặc mất mạng thì báo lỗi, để màn hiện trạng thái lỗi hoặc mất mạng.
- **FR-T161-3 — Bảng tin theo thành phố.** `FeedRepository.fetchFeed` thêm tham số tuỳ chọn `String? destinationId`. `FeedApi.list` gửi `destinationId` khi khác `null`. Tab đầu ở trạng thái `city` gọi `fetchFeed(FeedTab.forYou, destinationId: id)` với cùng `limit`, `offset`, tải thêm, kéo làm mới như hai tab kia. Khoá của provider bảng tin gồm `destinationId`, nên đổi điểm đến thì tải lại từ đầu. `RemoteFeedRepository` giữ `FeedTab.nearby` → `UnsupportedFailure` tới TASK-162. `MockCommunityRepository` nhận tham số mới và bỏ qua nó.
- **FR-T161-4 — Tên tab và các trạng thái của tab đầu (ADR-AP-04 mục 3).** Mở tab hoặc app quay lại trước mặt thì gọi `check()` của seam, không gọi `request()` (vuốt sang tab không tính là bấm):
  - `city`: tên tab là `name`. Trên đầu danh sách có một dòng "Đang xem bài ở {thành phố} theo chuyến đang đi." và nút chữ "Bật vị trí". Khi đã `granted`, dòng và nút ẩn. Rỗng: "Hết bài để xem", "Không còn bài nào quanh {thành phố}." (`exploreEmptyNearby` sẵn có).
  - `none` và chưa `granted`: tên tab "Gần bạn". `StateView.empty` "Bật vị trí để xem bài quanh bạn. Khi có chuyến đang đi, tab này hiện bài ở thành phố của chuyến.", nút "Bật vị trí".
  - `none` và đã `granted`: tên tab "Gần bạn", "Tính năng này sẽ có ở bản sau." (`communityUnsupported`) tới khi TASK-162 lên.
  - `nearbyTargetProvider` đang tải hoặc lỗi: tên tab "Gần bạn"; nội dung tab theo §4 (Sang chốt 29/12).
  - Chiều rộng ô tab đầu (`_cityWidth = 82`) không cắt tên: tên dài thì co chữ hoặc rút gọn có "…", trình đọc màn hình đọc đủ tên.
- **FR-T161-5 — Nút "Bật vị trí".** Bấm nút:
  - Kết quả `check()` khác `granted` (gồm `deniedForever`, §11 A7): hiện tấm giải thích "Dùng vị trí để xem bài quanh bạn" và câu "App đọc vị trí gần đúng một lần khi bạn mở tab này, không lưu lại. Bạn tắt được ở Quyền riêng tư." cùng hai nút "Tiếp tục", "Để sau". "Tiếp tục" gọi `request()`:
    - `granted`: dòng và nút ẩn, nạp lại tab.
    - `denied`: snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." (dùng lại hằng `L10n.*` của TASK-160 ở `strings.dart`, không chép sang arb).
    - `serviceDisabled`: snackbar "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại." (như trên).
    - `deniedForever`: snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." kèm nút "Mở Cài đặt", bấm nút mới gọi `openAppSettings()` (như TASK-160 FR-T160-4, §11 A7, sửa 29/12): plugin trả giá trị này ngay lúc người dùng vừa từ chối lần hai.
  - Từ Cài đặt quay lại app thì `check()` lại (FR-T161-4).
  - `openAppSettings()` trả `false`: snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", không kèm nút (như TASK-160 FR-T160-4, Sang chốt 29/12).
  - Bấm "Bật vị trí" hoặc "Tiếp tục" nhiều lần khi `check()` hay `request()` chưa xong: chỉ gọi một lần.
  - Bảng tin đang hiện giữ nguyên trong mọi trường hợp từ chối.
- **FR-T161-6 — Bỏ chuỗi cố định.** Xoá `exploreNearbyCity` ở `app_vi.arb` và mã sinh. `_emptyFor` dùng tên của `NearbyTarget`. Thêm vào `app_vi.arb` các chuỗi mới của FR-T161-4 và tấm giải thích ở FR-T161-5; hai câu snackbar và nhãn nút "Mở Cài đặt" (`L10n.privacyLocationOpenSettings`) dùng lại `L10n.*` của TASK-160.

## 4. Giao diện & Trạng thái

Design: `afp-design/app/pages/rd-60-kham-pha.md` (Δ 29/12: tab đầu khi chưa có vị trí), export `rd-60-kham-pha.png`, `rd-60-kham-pha@states.png`. `StateView`, `AsyncStateView`, `AppButton` (nút chữ), tấm `showAppSheet` theo `MASTER.md` §6. Nhân vật ở trạng thái rỗng giống rỗng của hai tab kia.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Chờ danh sách chuyến, lịch trình hoặc trang bảng tin đầu | Khung xương `_FeedSkeleton` như hai tab kia | Không |
| Rỗng (có thành phố) | `city`, bảng tin rỗng | "Hết bài để xem", "Không còn bài nào quanh {thành phố}." | Kéo làm mới |
| Rỗng (không có chuyến) | `none`, chưa `granted` | Câu ở FR-T161-4, nút "Bật vị trí" | Bật vị trí |
| Lỗi | Danh sách chuyến hoặc bảng tin lỗi 5xx | `StateView.failure` (MASTER §6) | Thử lại |
| Mất mạng | Không có mạng | `StateView.failure` dạng mất mạng (MASTER §6) | Thử lại |

## 5. Giao diện tích hợp & Dữ liệu

Envelope `{ success, data, pagination }` theo `_conventions.md`.

**`GET /api/app/v1/trip/trips`** (`trip-api.md` §2.3), qua `loadTrips` sẵn có, không đổi.

| Request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `limit` | integer | — | 1–50 |
| `offset` | integer | — | ≥0 |

Response dùng: `TripSummary.id` (string), `destinations[]` (`{ destinationId: string, name: string, order: integer }`), `startDate`, `endDate` (`YYYY-MM-DD`, nullable). `phase` do app tính từ ngày (`trip_summary_mapper.dart:18`).

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (`itinerary-api.md` §2.7), qua `ItineraryRepository.load` sẵn có.

| Request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `tripId` (path) | UUIDv7 | ✔ | — |

Response dùng: `Itinerary.days[].date` (`YYYY-MM-DD`), `days[].destinationId` (string).

**`GET /api/app/v1/community/feed`** (`community-api.md` §2.7).

| Request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `tab` | string | ✔ | `for_you` (phiếu này) |
| `destinationId` | UUIDv7 | — | Gửi khi tab đầu ở trạng thái `city` |
| `limit`, `offset` | integer | — | như hiện có |

Response: `FeedItem[]` (§3.8 `{ kind, sharedTrip: SharedTripSummary }`) + `pagination.total`; app chỉ đọc `kind = shared_trip` như hiện có (`feed_api.dart`).

`GET /api/app/v1/trip/destinations` (`trip-api.md` §2.1, registry có): chỉ TC-T161-10 gọi để lấy một `destinationId` thật; mã app của phiếu không gọi, không tính vào ngân sách endpoint.

## 5b. Data model & Migration

n/a: phiếu không lưu gì trên máy. Điểm đến dự phòng chỉ ở bộ nhớ của provider, mất khi rời màn.

## 6. Quy tắc nghiệp vụ & Biên

- Không gọi `request()` khi mở tab, vuốt sang tab, quay lại app (NFR-06).
- Hôm nay tính theo giờ Việt Nam (UTC+7), cùng cách `phase` được tính.
- Chuyến đang đi nhiều thành phố, hôm nay là ngày di chuyển giữa hai thành phố: dùng `destinationId` của ngày đó trong lịch.
- `destinationId` của ngày không có trong `TripSummary.destinations` (lệch dữ liệu): dùng `order = 1`, không báo lỗi.
- Lịch trình lỗi mạng nhưng danh sách chuyến đã có: dùng `order = 1`. Chỉ lỗi ở danh sách chuyến mới làm tab lỗi.
- Đổi tài khoản: provider theo phiên, phiên mới tính lại (như Trang chủ).
- Bảng tin theo thành phố vẫn áp lọc ẩn bài, ẩn người, chặn như hai tab kia (`communityInteractionsProvider`).
- `destinationId` sai dạng: máy chủ trả `422` (travel-backend `CommunityFeedService.java:45-63`); app chỉ gửi id lấy từ `TripSummary`, nên coi là lỗi chung (§7).
- Test tự dựng `ProviderScope` mà có `ExploreScreen` phải gắn `FakeLocationService` và `DayDestinationLookup` giả (provider mặc định ném `UnimplementedError`; bản thật gọi `ItineraryApi`): `test/app/tab_screens_quick_menu_test.dart`, `test/trip_create_widget_test.dart` ở §12. Chỉ thêm override, không đổi giá trị kỳ vọng.
- `test/features/explore/explore_screen_test.dart` dựng `MaterialApp(home: ExploreScreen())` không có `AppScope` (dòng 62-74, 287-289), trong khi màn đọc `AppScope.read(context)` (FR-T161-2) và `tripManageRepositoryProvider` mặc định ném `UnimplementedError`. Harness bọc `AppScope(state: AppState(), child: …)` và gắn `tripManageRepositoryProvider` giả. Đây là đổi harness; giá trị kỳ vọng chỉ đổi ở các dòng A2b.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | theo máy chủ | theo máy chủ | Từ lịch trình: dùng `order = 1`, không báo |
| `ITINERARY_NOT_FOUND` | 404 | theo máy chủ | theo máy chủ | Dùng `order = 1`, không báo |
| `COMMON_VALIDATION_FAILED` | 422 | theo máy chủ | theo máy chủ | Bảng tin: `StateView.failure`, Thử lại |
| Lỗi 5xx | 5xx | — | — | `StateView.failure`, Thử lại |
| Mất mạng | — | — | — | Trạng thái mất mạng, Thử lại |
| Hết phiên | 401 | — | — | Theo luồng refresh token chung (rule 04) |

## 8. NFR liên quan

- NFR-06: hộp quyền chỉ sau khi bấm "Bật vị trí" và "Tiếp tục" (TC-T161-5).
- NFR-02: phiếu này không đọc toạ độ, chỉ gọi `check()`, `request()`.
- Trợ năng: nút ≥48dp; chữ 130% không vỡ dòng "Đang xem bài ở…" và trạng thái rỗng; tên tab đọc đủ (rule 04).

## 9. Acceptance Criteria (EARS)

- **AC-T161-1** — WHILE người dùng chưa cho dùng vị trí và có chuyến đang đi THE SYSTEM SHALL đặt tên tab đầu theo điểm đến chọn ở FR-T161-2 và hiện bảng tin `for_you` lọc theo `destinationId` đó.
- **AC-T161-2** — WHEN có nhiều chuyến đang đi THE SYSTEM SHALL chọn chuyến bắt đầu sớm nhất, lấy điểm đến của ngày hôm nay theo lịch, không có thì điểm đến `order = 1`.
- **AC-T161-3** — WHILE không có chuyến đang đi và chưa cho dùng vị trí THE SYSTEM SHALL hiện trạng thái rỗng có nút "Bật vị trí", tên tab "Gần bạn".
- **AC-T161-4** — WHEN người dùng mở tab đầu hoặc vuốt sang tab đầu THE SYSTEM SHALL không mở hộp xin quyền.
- **AC-T161-5** — WHEN người dùng bấm "Bật vị trí" rồi "Tiếp tục" THE SYSTEM SHALL gọi `request()` của seam; WHEN `request()` trả từ chối hẳn THE SYSTEM SHALL hiện snackbar có nút "Mở Cài đặt" và chỉ mở Cài đặt của app khi người dùng bấm nút đó.
- **AC-T161-6** — THE SYSTEM SHALL không còn chữ "Đà Nẵng" cố định ở tab đầu.

## 10. Test Cases

| ID | Loại | Mô tả | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T161-1 | Unit | `nearbyTarget` với: một chuyến đang đi 2 thành phố, lịch hôm nay ở thành phố thứ hai; hai chuyến đang đi khác `startDate`; lịch không có hôm nay; lịch `404 ITINERARY_NOT_FOUND`; `destinationId` hôm nay lạ; chỉ có chuyến sắp đi; chuyến đang đi mà mình còn chờ duyệt tham gia (`isPending`); chuyến đang đi không có `destinations` | Lần lượt: thành phố thứ hai; chuyến sớm hơn; `order = 1`; `order = 1`; `order = 1`; `none`; `none`; `none` | AC-T161-2 |
| TC-T161-2 | Unit | `ItineraryDayDestinationLookup` với lịch giả 3 ngày, tra ngày 2 và một ngày ngoài lịch | `destinationId` của ngày 2; `Ok(null)` | AC-T161-2 |
| TC-T161-3 | Unit | `FeedApi.list` có và không có `destinationId` (client giả ghi query) | Query có `destinationId` khi truyền, không có khi `null`; `tab=for_you` | AC-T161-1 |
| TC-T161-4 | Widget | Explore, `FakeLocationService.check = denied`, có chuyến đang đi ở "Hội An", `FeedRepository` giả ghi tham số | Tab đầu "Hội An"; `fetchFeed(forYou, destinationId: id Hội An)`; thấy dòng "Đang xem bài ở Hội An theo chuyến đang đi." và "Bật vị trí"; không thấy "Đà Nẵng" | AC-T161-1, 6 |
| TC-T161-5 | Widget | Explore, `check = denied`, mở màn rồi vuốt sang tab đầu; bấm "Bật vị trí" → "Để sau"; bấm lại → "Tiếp tục" với `request = granted`, rồi lần khác `denied` | Lúc mở và vuốt: `request()` không được gọi; "Để sau": không gọi; "Tiếp tục": gọi đúng một lần; `granted` ẩn dòng; `denied` hiện snackbar của TASK-160. Thêm: bấm "Tiếp tục" hai lần khi `request()` chưa trả thì `request()` chỉ được gọi 1 lần; bấm "Bật vị trí" hai lần khi `check()` chưa trả thì tấm giải thích chỉ hiện một lần | AC-T161-4, 5 |
| TC-T161-6 | Widget | Chạy với `check = denied` và `check = deniedForever`: bấm "Bật vị trí" → "Tiếp tục" với `request = deniedForever` → bấm "Mở Cài đặt", `openAppSettings()` trả `true` rồi lần khác `false` | Cả hai giá trị `check`: hiện tấm giải thích; sau "Tiếp tục" có snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." kèm nút "Mở Cài đặt", `openAppSettings()` chưa được gọi; bấm nút thì gọi đúng 1 lần; trả `false` thì hiện lại câu đó, không kèm nút | AC-T161-5 |
| TC-T161-7 | Widget | Không chuyến đang đi: `check = denied`; rồi `check = granted` | "Gần bạn" + câu rỗng + nút "Bật vị trí"; rồi "Gần bạn" + "Tính năng này sẽ có ở bản sau." không có nút | AC-T161-3 |
| TC-T161-8 | Widget | 4 trạng thái tab đầu: danh sách chuyến đang tải; bảng tin rỗng; danh sách chuyến lỗi 5xx; mất mạng | Khung xương; "Không còn bài nào quanh Hội An."; `StateView.failure` có Thử lại; trạng thái mất mạng có Thử lại. Lúc đang tải, lúc lỗi và lúc mất mạng, tên tab đầu là "Gần bạn" | §4 |
| TC-T161-9 | Widget | Tên thành phố dài ("Thành phố Hồ Chí Minh"), chữ 130% | Ô tab không tràn; `Semantics` đọc đủ tên | §8 |
| TC-T161-10 | Staging | `flutter test test/staging --dart-define-from-file=config/staging.json`: lấy `id` của một điểm đến bất kỳ từ `GET /trip/destinations` rồi gọi bảng tin `for_you` kèm `destinationId` đó (không cần chuyến đang đi: ca chỉ kiểm route nhận tham số) | `200`, danh sách đọc được (có thể rỗng) | AC-T161-1 |

Smoke path: SP-30 (`TEST_PLAN.md`, thêm cùng PR spec) phủ TC-T161-4, 5, 7, 10; kết quả thử tay SP-30 ghi vào PR code.

## 11. Giả định & Câu hỏi mở

- **A1 — Tên tab khi không có thành phố**: "Gần bạn". Design chỉ vẽ tên thành phố; Sang duyệt phiếu là chốt.
- **A2 — Chữ mới** (FR-T161-4, FR-T161-5; hai trạng thái tạm khi đã `granted` cũng ghi ở design Δ): dòng "Đang xem bài ở {thành phố} theo chuyến đang đi.", câu rỗng khi không có chuyến, tấm giải thích. Rule 08 luật 1 treo cho trạng thái nút "Bật vị trí" (Sang chốt 28/12, journal `2026-12-28-rd-60-tab-noi-dang-o-gps.md:25`); design Δ trong cùng PR spec ghi đúng các chữ này.
- **A2b — Type B ở test TASK-090.** `test/features/explore/explore_screen_test.dart` đang khẳng định tab "Đà Nẵng" (dòng 107, 114, 125, 142, 198, 225, 353) và thứ tự bài của nhánh `nearby` mẫu (dòng 147 và 196-202, `['p5','p2','p6','p8','p1']`). Sau phiếu này tab đầu mang tên thành phố của chuyến và đọc `for_you` kèm `destinationId`. Các ca đó đổi sang dùng chuyến đang đi giả và `FeedRepository` giả của phiếu. Căn cứ: Sang chốt 29/12 bỏ "Đà Nẵng" cố định và dự phòng theo ADR-AP-04 mục 6 (AC-KP-61.1); ghi ở journal của phiếu.
- **A3 — Cổng `DayDestinationLookup`** đặt ở `core/shared/trip_list`, bản thật ở `features/itinerary/data`, gắn ở `data_overrides.dart`, theo cách các repository khác đang gắn. Không phải kiến trúc mới.
- **A4 — Smoke path**: SP-30 ở `TEST_PLAN.md` (Sang chốt 29/12): "Khám phá (staging), tài khoản có chuyến đang đi, chưa cho vị trí → tab đầu mang tên thành phố của chuyến → Bật vị trí → Để sau → Bật vị trí → Tiếp tục → Không cho phép; tài khoản không có chuyến đang đi", F-61.
- **Giới hạn tạm**: người đã cho vị trí mà không có chuyến đang đi thấy "Tính năng này sẽ có ở bản sau." tới khi TASK-162 lên (B-29, dashboard `WAIT`).
- **A6 — Làm trước CR-018, chưa lên production một mình.** Như TASK-160 §11 A6 (Sang chốt 29/12).
- **A7 — Bỏ nhánh "đã từ chối hẳn từ trước thì mở thẳng Cài đặt" (Sang chốt 29/12).** `geolocator_android` 5.3.1 chỉ trả `denied`, `whileInUse`, `always` ở `check()` (`PermissionManager.checkPermissionStatus`); `deniedForever` chỉ có trong kết quả `request()`. Người đã từ chối hẳn đi cùng một đường: tấm giải thích → "Tiếp tục" → snackbar có nút "Mở Cài đặt", như RD-47. Thay dòng "Đã từ chối hẳn" ở ADR-AP-04 mục 3.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- `lib/core/shared/trip_list/domain/day_destination_lookup.dart` — tạo mới
- `lib/core/shared/trip_list/state/day_destination_provider.dart` — tạo mới
- `lib/features/itinerary/data/itinerary_day_destination_lookup.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (gắn `ItineraryDayDestinationLookup`)
- `lib/core/shared/community/domain/community_repository.dart` — sửa (`destinationId`)
- `lib/core/shared/community/data/feed_api.dart` — sửa
- `lib/core/shared/community/data/remote_feed_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (nhận tham số mới)
- `lib/features/explore/state/nearby_target.dart` — tạo mới
- `lib/features/explore/state/feed_controller.dart` — sửa
- `lib/features/explore/presentation/explore_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/features/explore/nearby_target_test.dart` — tạo mới
- `test/features/explore/explore_screen_test.dart` — sửa
- `test/features/itinerary/itinerary_day_destination_lookup_test.dart` — tạo mới
- `test/core/shared/community/remote_feed_repository_test.dart` — sửa
- `test/core/shared/community/community_order_test.dart` — sửa (chữ ký `fetchFeed` mới)
- `test/app/tab_screens_quick_menu_test.dart` — sửa (gắn override)
- `test/trip_create_widget_test.dart` — sửa (gắn override)
- `test/staging/community_feed_staging_test.dart` — sửa

## Kết quả `task-collision.sh`

`TASKS_DIR=<travel-spec>/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-161`, 29/12/2026, nhánh `app/spec/task-160-162-noi-dang-o`:

```
# File TASK-161 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/gen/app_localizations_vi.dart → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/l10n/gen/app_localizations.dart → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/l10n/arb/app_vi.arb → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/di/data_overrides.dart → TASK-028 TASK-029 TASK-032 TASK-033 TASK-034 TASK-035 TASK-037 TASK-038 TASK-039 TASK-040 TASK-043 TASK-051 TASK-083 TASK-086 TASK-089 TASK-094 TASK-101 TASK-102 TASK-103 TASK-108 TASK-109 TASK-110 TASK-111 TASK-112 TASK-113 TASK-114 TASK-121 TASK-123 TASK-145 TASK-148 TASK-149 TASK-151 TASK-152 TASK-153 TASK-160 TASK-161 TASK-162
- test/trip_create_widget_test.dart → TASK-083 TASK-084 TASK-090 TASK-100 TASK-109 TASK-150 TASK-161
- test/core/shared/community/community_order_test.dart → TASK-090 TASK-091 TASK-094 TASK-161 TASK-162
- lib/features/explore/presentation/explore_screen.dart → TASK-089 TASK-090 TASK-161 TASK-162
- lib/core/shared/community/domain/community_repository.dart → TASK-089 TASK-108 TASK-161 TASK-162
- lib/core/shared/community/data/mock_community_repository.dart → TASK-089 TASK-108 TASK-161 TASK-162
- test/staging/community_feed_staging_test.dart → TASK-109 TASK-161 TASK-162
- test/features/explore/explore_screen_test.dart → TASK-090 TASK-161 TASK-162
- test/core/shared/community/remote_feed_repository_test.dart → TASK-109 TASK-161 TASK-162
- lib/features/explore/state/feed_controller.dart → TASK-090 TASK-161 TASK-162
- lib/core/shared/community/data/remote_feed_repository.dart → TASK-109 TASK-161 TASK-162
- lib/core/shared/community/data/feed_api.dart → TASK-109 TASK-161 TASK-162
- test/features/explore/nearby_target_test.dart → TASK-161 TASK-162
- lib/features/explore/state/nearby_target.dart → TASK-161 TASK-162
```

Phiếu chưa có mã ở `origin/main` (`bda29e1`, kiểm lại ở `b1f3fb7`, kiểm như TASK-160), có đụng file: TASK-030, 034, 035, 036, 037, 038, 039, 040, 043, 044, 087, 094, 107, 112, 113, 135, 138, 150, 151, 152, 153 (`app_vi.arb` và hai file sinh, `data_overrides.dart`): thêm khoá chuỗi, thêm override; TASK-150 chỉ đụng `test/trip_create_widget_test.dart`; xung đột merge là cơ học. Các file explore và cộng đồng chỉ đụng TASK-162 (cùng chuỗi, làm sau) và phiếu đã có mã ở `main` (TASK-089, 090, 108, 109). Phụ thuộc thật là TASK-160 (`blocks`).
