# TASK-162: RD-60 tab đầu theo vị trí: bảng tin trong 15 km và tên nơi đang ở

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11: chạm contract (CR-018), vị trí, chỗ log có thể chứa vị trí; 1 màn, 2 endpoint mới, 22 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-160-noi-dang-o (3/3). TASK-160 làm nền vị trí. TASK-161 làm tab đầu khi chưa có vị trí. TASK-162 làm bảng tin theo toạ độ và tên nơi (phiếu này)
**Dependencies**: afp-backend CR-018 (contract) — `community-api.md` §2.7 `tab=nearby` và `trip-api.md` route `destinations/nearest` **chưa ghim** (CR-018 chờ Bình xem); rule 09 không cho code bằng mock khi contract chưa ghim · TASK-161 (blocks) — dùng `NearbyTarget`, tab đầu và nút "Bật vị trí" của TASK-161; cùng sửa các file explore và feed
**Parallel**: no — chờ CR-018 ghim và TASK-161 merge; đụng các file ở "Kết quả `task-collision.sh`"
**Trạng thái**: Nháp 29/12/2026. `/task-review` hai lượt: BLOCKED chỉ vì CR-018 chưa ghim (J, D), phần khác đã sửa theo review. **chưa đủ điều kiện `/implement-task`**: §5, §7 trích bản đề xuất của CR-018 §4.A. Khi contract ghim ở `specs/`: sửa §5, §7 theo bản ghim, chạy lại `/task-review`. Sang chốt tách ba phiếu (journal `travel-connect/docs/progress/journal/2026-12-29-phieu-noi-dang-o.md`)

## 1. Mục đích & Phạm vi

Người đã cho dùng vị trí thấy tab đầu của Khám phá mang tên nơi đang đứng và bảng tin các chuyến chia sẻ trong 15 km, gần trước. App đọc vị trí gần đúng một lần khi mở tab, làm tròn rồi gửi cho máy chủ, không giữ lại. Lấy vị trí không được thì tab quay về cách của TASK-161.

**In-scope:**
- Gọi `GET /community/feed?tab=nearby&lat&lng` và `GET /trip/destinations/nearest?lat&lng` theo CR-018 khi đã ghim.
- Nối hai route vào `NearbyTarget` của TASK-161: thêm trạng thái theo vị trí.
- Bỏ `UnsupportedFailure` của tab `nearby` và trạng thái tạm "Tính năng này sẽ có ở bản sau." ở tab đầu (TASK-161 FR-T161-4).
- Test che `lat`, `lng` trong nhật ký mạng gỡ lỗi cho hai route mới (ADR-AP-04 mục 4).

**Out-of-scope:**
- Hiện khoảng cách trên thẻ: design chỉ có "{n} km" ở bài check-in và bài địa điểm (`rd-60-kham-pha.md:32`); thẻ chuyến đi ghi "{n} ngày · {n} điểm dừng · {n} người", và app chỉ đọc `kind = shared_trip`. App không đọc `distanceMeters`.
- Bài check-in trong tab (chờ `kind = check_in` ở `community-api` v0.2).
- Bản đồ khám phá RD-02, "Đổi thành phố".

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:895-899`) | FR-KP-61: AC-KP-61.1 ("bài trong 15 km, gần trước") |
| PRD NFR | NFR-02 (không lưu toạ độ) · NFR-06 |
| FEATURE-LIST v1.6 | F-61 (Should) |
| ADR | ADR-AP-04 mục 3 (dòng "Đã có quyền"), 4 (làm tròn, không log), 5 (không geocoding trong app) |
| CR | `afp-ecosystem/cr/CR-018-bang-tin-noi-dang-o.md` §4.A mục 1-5 (bản đề xuất, chưa ký) · handoff travel-connect `docs/progress/cr-drafts/HANDOFF-backend-bang-tin-gan-ban.md` |
| Design | `afp-design/app/pages/rd-60-kham-pha.md` dòng 24, 53, 58, 68 (Δ 29/12 cùng PR spec) · export `rd-60-kham-pha.png`, `@states.png` |
| Contract CONSUME | **Chưa ghim.** Sẽ là `community-api.md` (bản sau v0.1.3) §2.7, §3.8 và `trip-api.md` (bản sau v0.2) route `destinations/nearest`, §3.1 |
| TEST_PLAN | SP của TASK-161 thêm bước "cho vị trí → tab đổi tên theo nơi đang ở" (§11 A3) |
| Consumer | Người dùng cuối (EU) |
| Rule | 03 · 04 (không log vị trí, 4 trạng thái) · 09 (không mock khi chưa ghim) · 00-authority §D |
| **Chain** | CH-160-noi-dang-o: TASK-160 nền vị trí → TASK-161 tab đầu khi chưa có vị trí → **TASK-162** bảng tin theo toạ độ (phiếu này) |

## 3. Yêu cầu chức năng

- **FR-T162-1 — Bảng tin theo toạ độ.** `FeedRepository.fetchFeed` thêm tham số tuỳ chọn `GeoPoint? near` (kiểu của TASK-160). `FeedTab.nearby` có `near` thì `FeedApi.list` gửi `tab=nearby`, `lat`, `lng`, `limit`, `offset`. `lat`, `lng` làm tròn 2 chữ số thập phân ngay trước khi gửi (ví dụ 16.0544 → 16.05). `FeedTab.nearby` thiếu `near` là lỗi lập trình: trả `ServerFailure()`, không gọi máy chủ (như `remote_trip_manage_repository.dart:18-19`). Bỏ `UnsupportedFailure` của `nearby` ở `remote_feed_repository.dart`. App không đọc `distanceMeters`; thứ tự giữ đúng như máy chủ trả.
- **FR-T162-2 — Tên nơi đang ở.** Cổng mới `NearestDestinationRepository.nearest(GeoPoint)` → `Result<Destination?>` ở `lib/core/shared/destinations/domain/nearest_destination_repository.dart`. Bản thật dùng `DestinationApi.nearest` gọi `GET /api/app/v1/trip/destinations/nearest` với `lat`, `lng` làm tròn như FR-T162-1. `data = null` thì trả `Ok(null)`. Tách cổng riêng để không phải sửa các bản giả `DestinationCatalogRepository` đang có ở test. `data_overrides.dart` gắn bản thật.
- **FR-T162-3 — Trạng thái theo vị trí của tab đầu.** `nearbyTargetProvider` thêm nhánh đầu tiên:
  - `check()` trả `granted`: gọi `current(precision: LocationPrecision.low)`.
  - Có điểm: gọi song song bảng tin `nearby` và `nearest`. Kết quả là `NearbyTarget.position(point, name)`, với `name` là `Destination.name` hoặc `null`.
  - `current()` trả `null` (lỗi, quá giờ, định vị tắt): đi tiếp cách của TASK-161 (chuyến đang đi, rồi `none`), không báo lỗi.
  - Chưa `granted`: như TASK-161.
- **FR-T162-4 — Hiển thị.**
  - Tên tab là `name`; `name = null` thì "Gần bạn". Không hiện dòng "Đang xem bài ở…" và nút "Bật vị trí".
  - Rỗng: "Hết bài để xem" và "Không còn bài nào quanh {name}."; `name = null` thì "Không còn bài nào quanh bạn.".
  - `nearest` lỗi mà bảng tin đạt: vẫn hiện bảng tin, tên tab "Gần bạn". Bảng tin lỗi: `StateView.failure`.
  - Bỏ trạng thái tạm "Tính năng này sẽ có ở bản sau." của TASK-161 ở tab đầu.
- **FR-T162-5 — Đọc lại vị trí.** Đọc vị trí lại khi tab đầu dựng lần đầu, khi kéo làm mới, và khi app quay lại trước mặt mà tab đầu đang mở. Tải thêm trang dùng lại điểm của lần đọc gần nhất. Rời màn, hoặc cờ "đã cho dùng vị trí" tắt, thì bỏ điểm khỏi bộ nhớ và quay về cách của TASK-161.
- **FR-T162-6 — Không lộ toạ độ.**
  - `GeoPoint` không vào khoá provider dạng chuỗi, log, `ProviderObserver`, Crashlytics, `FlagStore`.
  - `debug_log_redactor_test.dart` thêm hai URL mẫu: `/api/app/v1/community/feed?tab=nearby&lat=16.05&lng=108.2&limit=20&offset=0` và `/api/app/v1/trip/destinations/nearest?lat=16.05&lng=108.2`. Bản che không còn `16.05`, `108.2` (bộ che sẵn có, `debug_log_redactor.dart:44-45`).

## 4. Giao diện & Trạng thái

Design: `afp-design/app/pages/rd-60-kham-pha.md` (tab mang tên thành phố đang ở; rỗng "Hết bài để xem", "Không còn bài nào quanh {thành phố}."), export `rd-60-kham-pha.png`, `rd-60-kham-pha@states.png`. Không có component mới.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang đọc vị trí, chờ `nearest` hoặc trang đầu | Khung xương `_FeedSkeleton`, tên tab giữ "Gần bạn" tới khi có tên | Không |
| Rỗng | `nearby` trả danh sách rỗng | "Hết bài để xem", "Không còn bài nào quanh {name}." hoặc "…quanh bạn." | Kéo làm mới |
| Lỗi | Bảng tin 4xx, 5xx | `StateView.failure` (MASTER §6) | Thử lại (đọc lại vị trí) |
| Mất mạng | Không có mạng | Trạng thái mất mạng (MASTER §6) | Thử lại |

## 5. Giao diện tích hợp & Dữ liệu

⚠️ **Chưa ghim.** Bảng dưới trích CR-018 §4.A (bản đề xuất). Khi contract ghim ở `specs/`, thay bằng bản trích từ contract và chạy lại `/task-review`. Không code trước bước đó (rule 09).

**`GET /api/app/v1/community/feed`** (đề xuất cho `community-api.md` §2.7)

| Request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `tab` | string | ✔ | `nearby` |
| `lat` | number | ✔ với `nearby` | −90…90; app gửi 2 chữ số thập phân |
| `lng` | number | ✔ với `nearby` | −180…180; app gửi 2 chữ số thập phân |
| `limit`, `offset` | integer | — | như hiện có |

Response `200`: `FeedItem[]` (§3.8 `{ kind, sharedTrip }`, thêm `distanceMeters: integer | null` mà app không đọc) + `pagination`. Bán kính 15 km, gần trước. Không có bài thì danh sách rỗng.

**`GET /api/app/v1/trip/destinations/nearest`** (đề xuất cho `trip-api.md`)

| Request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `lat` | number | ✔ | −90…90 |
| `lng` | number | ✔ | −180…180 |

Response `200`: `data: Destination | null` (§3.1 `{ id: UUIDv7, code: string, name: string, timezone: string }`). App đọc `id`, `name`. Ngoài 50 km thì `data = null`.

## 5b. Data model & Migration

n/a: không lưu gì trên máy. Toạ độ chỉ ở bộ nhớ trong lượt gọi (ADR-AP-04 mục 4, NFR-02).

## 6. Quy tắc nghiệp vụ & Biên

- Làm tròn 2 chữ số trước khi gửi, ở tầng data (một chỗ cho cả hai route).
- Không có quyền, cờ tắt, hoặc không đọc được vị trí: hành vi đúng như TASK-161; không hiện lỗi vì vị trí.
- Không gọi dịch vụ đổi toạ độ ra tên nào ngoài Backend (ADR-AP-04 mục 5).
- Bài của chính mình, bài ẩn, người bị chặn: lọc như hai tab kia (`communityInteractionsProvider`), cộng với lọc của máy chủ.
- Người dùng di chuyển khi tab đang mở: không tự đọc lại vị trí theo thời gian; chỉ đọc lại theo FR-T162-5.
- Tên từ `nearest` khác thành phố của chuyến đang đi: dùng tên từ `nearest` (vị trí thắng chuyến, ADR-AP-04 mục 3).

## 7. Xử lý lỗi

Theo CR-018 §4.A (chưa ghim):

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` (`fieldErrors` tại `lat`, `lng`) | 422 | theo máy chủ | theo máy chủ | Bảng tin: `StateView.failure`, Thử lại. `nearest`: bỏ qua, tên tab "Gần bạn" |
| Lỗi 5xx | 5xx | — | — | Bảng tin: `StateView.failure`; `nearest`: bỏ qua |
| Mất mạng | — | — | — | Trạng thái mất mạng, Thử lại |
| Hết phiên | 401 | — | — | Theo luồng refresh token chung |

## 8. NFR liên quan

- NFR-02: không lưu, không log toạ độ (TC-T162-5, TC-T162-6).
- NFR-06: phiếu không gọi `request()`; xin quyền vẫn do nút của TASK-161.
- Thời gian: đọc vị trí mức thấp giới hạn 10 giây (TASK-160); quá giờ thì quay về cách của TASK-161, không giữ khung xương quá 10 giây vì vị trí.

## 9. Acceptance Criteria (EARS)

- **AC-T162-1** — WHILE người dùng đã cho dùng vị trí và app đọc được vị trí THE SYSTEM SHALL hiện bảng tin `tab=nearby` với toạ độ làm tròn 2 chữ số, đúng thứ tự máy chủ trả.
- **AC-T162-2** — WHEN `nearest` trả một điểm đến THE SYSTEM SHALL đặt tên tab đầu theo `name`; WHEN `data = null` hoặc lỗi THE SYSTEM SHALL đặt "Gần bạn".
- **AC-T162-3** — IF không đọc được vị trí THEN THE SYSTEM SHALL dùng cách của TASK-161 mà không báo lỗi.
- **AC-T162-4** — THE SYSTEM SHALL không ghi toạ độ vào log, khoá provider, Crashlytics hay bộ nhớ lâu dài; nhật ký mạng gỡ lỗi che `lat`, `lng` của hai route.
- **AC-T162-5** — THE SYSTEM SHALL không còn trả `UnsupportedFailure` cho `FeedTab.nearby` và không còn câu "Tính năng này sẽ có ở bản sau." ở tab đầu.

## 10. Test Cases

| ID | Loại | Mô tả | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T162-1 | Unit | `FeedApi.list` với `nearby`, `near = GeoPoint(16.05449, 108.20231)` (client giả ghi query); `nearby` thiếu `near` | Query `tab=nearby&lat=16.05&lng=108.2`; thiếu `near` → `ServerFailure`, không gọi | AC-T162-1 |
| TC-T162-2 | Unit | `RemoteNearestDestinationRepository` với `data` là `Destination` "Đà Nẵng", `data = null`, `422` | `Ok(Destination)`, `Ok(null)`, `Err` | AC-T162-2 |
| TC-T162-3 | Unit | `nearbyTarget`: `granted` + `current` có điểm + `nearest` "Đà Nẵng"; `granted` + `current = null` + có chuyến đang đi ở "Hội An"; `granted` + `nearest` lỗi; cờ tắt | `position("Đà Nẵng")`; `city("Hội An")`; `position(null)`; như TASK-161 | AC-T162-2, 3 |
| TC-T162-4 | Widget | Explore, `granted`, bảng tin giả 2 bài, `nearest` "Đà Nẵng"; rồi bảng tin rỗng với `nearest = null`; rồi bảng tin `500` | Tab "Đà Nẵng", 2 thẻ đúng thứ tự, không có nút "Bật vị trí"; "Gần bạn" + "Không còn bài nào quanh bạn."; `StateView.failure` có Thử lại | AC-T162-1, 2, 5 |
| TC-T162-5 | Unit | `debug_log_redactor` với hai URL ở FR-T162-6 | Chuỗi đã che không chứa `16.05`, `108.2` | AC-T162-4 |
| TC-T162-6 | Unit | `GeoPoint` trong `NearbyTarget.position(...).toString()`; quét `lib/features/explore` và `lib/core/shared/community` tìm `print(`, `debugPrint(`, `log(` có biến toạ độ | Không có số toạ độ; không có lời gọi log nào nhận toạ độ | AC-T162-4 |
| TC-T162-7 | Staging | Sau khi Backend lên: bảng tin `nearby` với toạ độ mock Đà Nẵng và toạ độ ngoài biển (CR-018 §4.A mục 5); `nearest` với hai toạ độ đó | Đà Nẵng: ≥2 bài, `nearest.name` có giá trị; ngoài biển: rỗng, `data = null` | AC-T162-1, 2 |
| TC-T162-8 | Thử tay, máy thật | Ở thành phố có bài (hoặc giả lập vị trí bằng cài đặt nhà phát triển) → Khám phá → tab đầu; tắt định vị máy rồi kéo làm mới | Tên nơi đúng, bài gần trước; tắt định vị → quay về theo chuyến hoặc rỗng có "Bật vị trí" | AC-T162-1, 3 |

## 11. Giả định & Câu hỏi mở

- **Q1 — Contract chưa ghim (chặn code).** CR-018 chờ Bình (Backend TL) xem; route `nearest` và bán kính 50 km là số đề xuất. Ghim xong: sửa §5, §7 theo bản ghim (tên field, mã lỗi), chạy lại `/task-review`. Phần app khác bản ghim thì ghi ESCALATION, không tự chế (rule 09).
- **A1 — Không đọc `distanceMeters`.** Thẻ chuyến đi trên design không hiện khoảng cách ("{n} km" chỉ ở bài check-in, `rd-60-kham-pha.md:32`); máy chủ đã sắp. Bỏ qua field là đúng rule 04 ("chỉ đọc field có trong contract", không bắt buộc đọc hết).
- **A2 — "Không còn bài nào quanh bạn."** là chữ mới khi không có tên nơi; Sang duyệt phiếu là chốt.
- **A3 — Smoke path**: thêm bước "đã cho vị trí → tab đầu mang tên nơi đang ở, bài gần trước" vào SP của TASK-161.
- **A3b — Type B.** `test/core/shared/community/remote_feed_repository_test.dart:117-122` (TC-T109-4) kỳ vọng `FeedTab.nearby` trả `UnsupportedFailure`; TC-T161-7 phần hai kỳ vọng "Tính năng này sẽ có ở bản sau.". Phiếu này thay cả hai theo AC-T162-5. Căn cứ: contract CR-018 khi ghim; ghi vào journal của phiếu khi code.
- **A4 — B-29** (dashboard `WAIT`): đóng khi staging có hai route và TC-T162-7 đạt.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/community_repository.dart` — sửa (`near`)
- `lib/core/shared/community/data/feed_api.dart` — sửa
- `lib/core/shared/community/data/remote_feed_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (nhận `near`)
- `lib/core/shared/destinations/domain/nearest_destination_repository.dart` — tạo mới
- `lib/core/shared/destinations/data/destination_api.dart` — sửa (`nearest`)
- `lib/core/shared/destinations/data/remote_nearest_destination_repository.dart` — tạo mới
- `lib/core/shared/destinations/state/nearest_destination_provider.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (gắn `RemoteNearestDestinationRepository`)
- `lib/features/explore/state/nearby_target.dart` — sửa
- `lib/features/explore/state/feed_controller.dart` — sửa
- `lib/features/explore/presentation/explore_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/core/shared/community/remote_feed_repository_test.dart` — sửa
- `test/core/shared/community/community_order_test.dart` — sửa (chữ ký `fetchFeed` mới)
- `test/core/shared/destinations/remote_nearest_destination_repository_test.dart` — tạo mới
- `test/features/explore/nearby_target_test.dart` — sửa
- `test/features/explore/explore_screen_test.dart` — sửa
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa
- `test/staging/community_feed_staging_test.dart` — sửa

## Kết quả `task-collision.sh`

`TASKS_DIR=<travel-spec>/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-162`, 29/12/2026, nhánh `app/spec/task-160-162-noi-dang-o`:

```
# File TASK-162 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/gen/app_localizations_vi.dart → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/l10n/gen/app_localizations.dart → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/l10n/arb/app_vi.arb → TASK-030 TASK-031 TASK-032 TASK-033 TASK-035 TASK-036 TASK-037 TASK-038 TASK-039 TASK-041 TASK-043 TASK-044 TASK-051 TASK-052 TASK-086 TASK-087 TASK-088 TASK-089 TASK-090 TASK-091 TASK-092 TASK-093 TASK-094 TASK-095 TASK-096 TASK-107 TASK-114 TASK-119 TASK-121 TASK-122 TASK-124 TASK-125 TASK-135 TASK-138 TASK-145 TASK-148 TASK-161 TASK-162
- lib/core/di/data_overrides.dart → TASK-028 TASK-029 TASK-032 TASK-033 TASK-034 TASK-035 TASK-037 TASK-038 TASK-039 TASK-040 TASK-043 TASK-051 TASK-083 TASK-086 TASK-089 TASK-094 TASK-101 TASK-102 TASK-103 TASK-108 TASK-109 TASK-110 TASK-111 TASK-112 TASK-113 TASK-114 TASK-121 TASK-123 TASK-145 TASK-148 TASK-149 TASK-151 TASK-152 TASK-153 TASK-160 TASK-161 TASK-162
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
- test/core/debug_log/logger/debug_log_redactor_test.dart → TASK-146 TASK-162
- lib/features/explore/state/nearby_target.dart → TASK-161 TASK-162
```

Phiếu chưa có mã ở `origin/main` (`bda29e1`, kiểm như TASK-160), có đụng file: như TASK-161 (TASK-030, 034, 035, 036, 037, 038, 039, 040, 043, 044, 087, 094, 107, 112, 113, 135, 138, 151, 152, 153; `app_vi.arb` và hai file sinh, `data_overrides.dart`), xung đột merge là cơ học. Mọi file explore, cộng đồng, `nearby_target*`, `community_order_test.dart` đụng TASK-161 (cùng chuỗi, làm trước). `debug_log_redactor_test.dart` đụng TASK-146 (đã có mã ở `main`).
