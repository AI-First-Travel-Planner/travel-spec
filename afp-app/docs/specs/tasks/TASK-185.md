# TASK-185: RD-06 "Có trong {n} lịch trình" và tấm Lịch trình công khai

**Complexity**: S (công ~4h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn, 1 endpoint đọc, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-184-danh-gia-dia-diem (2/3)
**Dependencies**: TASK-184 (file) — cùng sửa `place_detail_screen.dart` và ba test của RD-06; làm sau khi 184 vào `main` · TASK-113 (blocks, đã vào `main`) — màn RD-10 mở từ tấm · TASK-109 (blocks, đã vào `main`) — `SharedTripSummaryDto`, `toSummary` · TASK-112 (blocks, đã vào `main`) — ẩn, chặn nối máy chủ; `hideRevision` có từ TASK-089 · `community-api.md` v0.2 §2.11, §3.5 (contract, đã ký; `registry.md` ghi `impl`, staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-185` (30/12), tính với phiếu chưa vào `main`: `lib/features/place/presentation/place_detail_screen.dart`, `test/features/place/presentation/place_detail_screen_test.dart`, `test/features/place/presentation/place_photo_gallery_test.dart`, `test/features/place/presentation/save_place_test.dart`, `scripts/dashboard/data.mjs` với TASK-184; `lib/features/place/presentation/place_detail_screen.dart`, `scripts/dashboard/data.mjs` với TASK-186; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 162, 164, 165, 184, 186, 187; `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 162, 164, 184. Làm sau TASK-184; TASK-186 làm sau phiếu này. Với các phiếu còn lại chỉ thêm khối mới, ai merge sau thì gộp `main`
**Trạng thái**: Sang duyệt phiếu 30/12/2026. `/task-review` độc lập 30/12/2026: lượt một NEEDS-FIX (chín điểm). Sang duyệt cách sửa cùng ngày (D1, D2 ở §11); đã sửa. Lượt hai NEEDS-FIX, còn hai điểm nhỏ về tải tiếp và năm góp ý. Lượt ba PASS; ba góp ý chữ đã sửa.

## 1. Mục đích & Phạm vi

Ở trang một địa điểm, người dùng thấy nơi này nằm trong bao nhiêu lịch trình đã chia sẻ công khai, mở danh sách đó và xem từng lịch trình để tham khảo.

**Trong phạm vi:**
- Dòng "Có trong {n} lịch trình" dưới điểm đánh giá ở đầu trang RD-06.
- Tấm "Lịch trình công khai" (RD-06l), tải thêm khi cuộn; chạm một dòng mở RD-10.

**Ngoài phạm vi:**
- Chấm sao: TASK-184. Đánh giá của mọi người: TASK-186.
- Ảnh thật trên từng dòng: `SharedTripSummary` không có field ảnh, dòng hiện khung biểu tượng (§11 A1).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-60: AC-KP-60.3 |
| FEATURE-LIST | F-60 (Could, SOW), EU-06 khung 06l |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 · ADR-AP-01 (`place`) |
| Design | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (đầu trang, RD-06l) · export `rd-06-chi-tiet-dia-diem@states.png` |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.2 (signed) §2.11, §3.4, §3.5, §4 · `place-api.md` v0.9 §2.2 (lỗi thì ẩn) |
| Backend thật | `travel-backend` `origin/main`: `PlaceReviewController.sharedTrips`, `PlaceSharedTripService` |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J10 "Chấm sao, lịch trình công khai có ghé nơi này" |
| Chain | TASK-184 chấm sao · TASK-185 (phiếu này) · TASK-186 đánh giá của mọi người (mockup đã duyệt 30/12/2026) |

## 3. Yêu cầu chức năng

- **FR-T185-1 — Đếm lịch trình.** Mở RD-06 thì gọi `GET …/shared-trips?limit=20&offset=0` cùng lúc với các phần khác. `pagination.total` lớn hơn 0 thì hiện dòng gạch chân "Có trong {n} lịch trình", có icon đường đi và mũi tên. Bằng 0, đang tải lần đầu hoặc lỗi thì ẩn dòng. Chi tiết nơi lỗi mà người dùng chạm Thử lại thì đọc lại cả danh sách này.
- **FR-T185-2 — Tấm "Lịch trình công khai".** Chạm dòng đó mở tấm: tiêu đề, câu "Chỉ hiện các lịch trình được chia sẻ công khai.", nút đóng, danh sách theo thứ tự máy chủ trả. Mỗi dòng có khung biểu tượng 48dp (`AppIcons.path`), tên các điểm đến nối bằng dấu phẩy, dòng phụ "{tên người đăng} · {n} ngày"; chuyến của mình thì dòng phụ là "Chuyến của bạn". Không có điểm đến nào thì tên dòng ghi "chưa xác định".
- **FR-T185-3 — Tải tiếp.** Tấm dùng lại trang đầu đã có, không gọi lại. Còn cách cuối danh sách dưới 400dp thì tải trang kế, 20 mục một lần, tới khi hết (§6 luật 3, 5). Danh sách còn dài hơn mức đó mà người dùng chưa cuộn thì không tải. Bỏ mục trùng `id`. Lỗi ở trang sau thì hiện "Thử lại" cuối danh sách, giữ các dòng đã có.
- **FR-T185-4 — Mở lịch trình.** Chạm một dòng thì đóng tấm và mở RD-10 của chuyến đó (`CommunityNavigator.openSharedTrip`).
- **FR-T185-5 — Giữ danh sách đúng.** Ẩn bài, ẩn người đăng, chặn, hoặc bỏ các việc đó trong phiên thì đọc lại từ trang đầu; bài chuyến đi của mình đổi (đăng, sửa mức, gỡ) cũng vậy (§6 luật 6).

## 4. Giao diện & Trạng thái

Theo export `rd-06-chi-tiet-dia-diem@states.png`, khung RD-06 (dòng ở đầu trang) và RD-06l (tấm). Token lấy theo MASTER. Tấm và dòng tự dựng trong `place_shared_trips_sheet.dart`:
- Khung tấm theo mẫu `followers_sheet.dart` (`ListView.builder`, cao tối đa tới vùng an toàn của màn hình), thêm câu phụ dưới tiêu đề. Không dùng `CommunitySheet` vì nó dựng hết mọi dòng cùng lúc; không dùng `CommunitySheetRow` vì không có chỗ cho khung biểu tượng đầu dòng.
- Không chép cách tải tiếp của `followers_sheet.dart`: mẫu đó tải khi vòng xoay được dựng, nên có thể tải ngay lúc mở tấm. Tải tiếp theo mẫu `_tripGrid` ở `lib/features/profile/presentation/saved_screen.dart`: nghe cả `ScrollNotification` và `ScrollMetricsNotification`, tải khi `extentAfter` dưới 400dp và trang sau không đang lỗi. State theo mẫu `SavedTripsController`, thêm điều kiện dừng khi trang trả về rỗng (§6 luật 3) vì mẫu chưa có.

| Trạng thái | Dòng ở đầu trang | Tấm |
|---|---|---|
| Đang tải | Ẩn | Tải trang sau: vòng xoay cuối danh sách |
| Rỗng (`total = 0`) | Ẩn | Không mở được |
| Lỗi, mất mạng ở trang đầu | Ẩn, trang vẫn mở | Không mở được |
| Đang đọc lại sau khi ẩn, chặn | Giữ dòng cũ tới khi có kết quả | Đang mở thì vòng xoay giữa tấm |
| Đọc lại bị lỗi | Ẩn | Đang mở thì câu lỗi hoặc câu mất mạng, và "Thử lại" |
| Đọc lại thấy rỗng | Ẩn | Đang mở thì tự đóng |
| Chi tiết nơi lỗi hoặc mất mạng | Không có; Thử lại của trang đọc lại cả phần này | Không mở được |
| Lỗi, mất mạng ở trang sau | Giữ nguyên | "Thử lại" cuối danh sách, kèm câu mất mạng hoặc câu lỗi |
| Có dữ liệu | "Có trong {n} lịch trình" | Danh sách |

Trợ năng: dòng ở đầu trang và mỗi dòng trong tấm cao ít nhất 48dp, là nút với trình đọc màn hình. Cỡ chữ 130% không tràn.

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/community/places/{placeId}/shared-trips`** (`community-api.md` v0.2 §2.11) · Bearer

| Query | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `limit` | integer | không | 1–50, mặc định 20. App gửi 20 |
| `offset` | integer | không | ≥ 0 |

Response `200`: `{ success, data: SharedTripSummary[], pagination { limit, offset, total } }`.

**`SharedTripSummary`** (§3.5) — đọc bằng `SharedTripSummaryDto` có sẵn (TASK-109); phiếu này dùng:

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Mở RD-10, bỏ trùng |
| `author` | `ProfileSummary` | — | `displayName`; trống thì "Người dùng" như `toAuthor` |
| `isMine` | boolean | — | "Chuyến của bạn" |
| `destinations` | `{ id, name }[]` | — | Tên dòng |
| `dayCount` | integer | — | "{n} ngày" |

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Máy chủ đã lọc: chỉ chuyến `public` có hoạt động ở nơi này; chuyến của mình chỉ khi đã `public`; bỏ người chặn nhau, bài và người đã ẩn. App hiện đúng danh sách máy chủ trả, không tự lọc `level`.
2. {n} là `pagination.total`, không phải số dòng đã tải.
3. `offset` tính theo máy chủ (0, 20, 40…), không theo số dòng còn lại sau khi bỏ trùng. Hết khi `offset` vừa gọi cộng 20 bằng hoặc lớn hơn `total`, hoặc trang trả về rỗng; không so số dòng đang hiện với `total`.
4. Đổi tài khoản thì bỏ kết quả cũ (`communitySessionProvider`) và ẩn dòng ngay, không giữ số cũ trong lúc đọc lại. Khác với ẩn, chặn (luật 6), là lúc giữ số cũ.
5. Mỗi lúc chỉ một lượt tải trang sau. Trang sau lỗi thì cuộn không tự gọi lại, chờ người dùng chạm "Thử lại" (rule 04). Danh sách ngắn hơn tấm, không cuộn được, mà còn trang sau thì tải tiếp ngay, tới khi đủ dài hoặc hết. Danh sách đọc lại từ đầu hoặc đổi tài khoản thì bỏ kết quả của lượt đang chạy.
6. Đọc lại khi `communityInteractionsProvider` đổi `hideRevision` (ẩn, chặn và bỏ các việc đó, sau khi máy chủ xác nhận) hoặc `sharedPostRevisionProvider` đổi. RD-10 mở từ tấm này có mục ẩn bài, ẩn người đăng rồi quay về RD-06, nên không đọc lại thì trang còn số cũ và chuyến vừa ẩn.
7. Một mục sai hình dạng thì bỏ riêng mục đó, danh sách vẫn hiện. Thiếu `pagination` thì cả trang là lỗi.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không có hoặc đã ngừng dùng | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Trang đầu: ẩn dòng. Trang sau: "Thử lại" |
| `limit`, `offset` sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | Trang đầu: ẩn dòng. Trang sau: "Thử lại" |
| Chưa đăng ký, phiên hết | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | theo máy chủ | Trang đầu: ẩn dòng. Trang sau: "Thử lại" |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Trang đầu: ẩn dòng. Trang sau: "Thử lại" |

Chuyến vừa bị gỡ hoặc về riêng tư mà người dùng chạm vào: RD-10 tự báo như hiện nay.

## 8. NFR liên quan

- NFR-02: không log tên người đăng.
- NFR-10: các trạng thái ở §4; lỗi ở trang đầu thì ẩn theo `place-api.md` §2.2, không chặn trang.
- NFR-11: vùng chạm ≥ 48dp, cỡ chữ 130%, nhãn cho trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T185-1** — WHEN nơi có n lịch trình công khai và n lớn hơn 0, THE SYSTEM SHALL hiện "Có trong {n} lịch trình" ở đầu trang (AC-KP-60.3).
- **AC-T185-2** — IF không có lịch trình công khai nào, hoặc đọc danh sách gặp lỗi, THEN THE SYSTEM SHALL ẩn dòng này và các phần khác của trang vẫn hiện.
- **AC-T185-3** — WHEN chạm dòng đó, THE SYSTEM SHALL mở tấm "Lịch trình công khai" với đúng các chuyến máy chủ trả; chuyến của mình ghi "Chuyến của bạn" (AC-KP-60.3).
- **AC-T185-4** — WHEN chạm một chuyến trong tấm, THE SYSTEM SHALL mở RD-10 của chuyến đó.
- **AC-T185-5** — IF tải trang sau gặp lỗi, THEN THE SYSTEM SHALL giữ các dòng đã có và hiện "Thử lại".
- **AC-T185-6** — WHEN vừa ẩn bài, ẩn hoặc chặn người đăng của một chuyến có trong danh sách, THE SYSTEM SHALL đọc lại, không còn hiện chuyến đó và đổi số ở đầu trang (R-12.1).
- **AC-T185-7** — WHILE danh sách còn cách cuối từ 400dp trở lên, THE SYSTEM SHALL không tải trang sau.
- **AC-T185-9** — IF tải trang sau gặp lỗi, THEN THE SYSTEM SHALL không tự gọi lại khi người dùng cuộn, chỉ gọi lại khi chạm "Thử lại".
- **AC-T185-8** — WHEN chạm Thử lại sau khi chi tiết nơi lỗi, THE SYSTEM SHALL đọc lại cả danh sách lịch trình.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T185-1 | data | Trang đầu có 2 chuyến, `total: 2` | Gọi `GET community/places/p1/shared-trips?limit=20&offset=0`; đủ 2 chuyến, `total` 2 |
| TC-T185-2 | data | Phản hồi thiếu `pagination` | Lỗi `ServerFailure`, không ném ngoại lệ |
| TC-T185-3 | state | `total: 25`; trang 1 có 20, trang 2 có 5 | Gọi `offset` 0 rồi 20; đủ 25; không gọi thêm |
| TC-T185-4 | state | `total: 25`; trang 2 có 5 chuyến, một chuyến trùng `id` với trang 1; gọi tải tiếp thêm lần nữa | 24 dòng; không gọi `offset=40` |
| TC-T185-5 | state | Gọi tải tiếp hai lần liền | Một lời gọi trang 2 |
| TC-T185-6 | widget | `total: 2` | "Có trong 2 lịch trình" |
| TC-T185-7 | widget | `total: 0`; ca khác: lỗi mạng; ca khác: đang tải | Không có chữ "Có trong"; tên nơi và bảng thông tin vẫn hiện |
| TC-T185-8 | widget | Chạm dòng; chuyến "Đà Nẵng", "Hội An" của "Minh Anh", 3 ngày | Tấm có "Lịch trình công khai", "Chỉ hiện các lịch trình được chia sẻ công khai.", "Đà Nẵng, Hội An", "Minh Anh · 3 ngày"; không gọi lại trang đầu |
| TC-T185-9 | widget | Chuyến có `isMine: true` | Dòng phụ "Chuyến của bạn" |
| TC-T185-10 | widget | Chạm một chuyến | Tấm đóng; `openSharedTrip` nhận đúng `id` |
| TC-T185-11 | widget | `total: 25`; trang 2 mất mạng; cuộn lên xuống thêm; rồi "Thử lại" thành công | Giữ 20 dòng, có "Thử lại"; cuộn thêm không có lời gọi mới; sau Thử lại đủ 25 |
| TC-T185-12 | widget | Cỡ chữ 130%, bốn điểm đến | `tester.takeException()` là `null`; dòng cao ít nhất 48dp |
| TC-T185-14 | state | `total: 45`; trang 2 trả về rỗng | Coi là hết, không gọi `offset=40` |
| TC-T185-15 | state | Đổi `communitySessionProvider` trong lúc trang 2 đang tải | Kết quả cũ không ghi vào; không còn số cũ trong lúc chờ; danh sách đọc lại từ `offset=0` |
| TC-T185-16 | data | Một mục thiếu `dayCount`, một mục đúng, `total: 2` | Giữ mục đúng, `total` 2, không ném lỗi |
| TC-T185-17 | widget | Màn 400×800, `total: 25`: mở tấm, chưa cuộn; rồi cuộn tới cuối | Lúc đầu chỉ có lời gọi `offset=0`; sau khi cuộn thêm đúng một lời gọi `offset=20` |
| TC-T185-18 | widget | `total: 2`; ẩn bài của một chuyến trong phiên, máy chủ trả `total: 1` | Đọc lại từ `offset=0`; đầu trang "Có trong 1 lịch trình"; mở tấm không còn chuyến đó. Hoàn tác ẩn thì đọc lại và về 2 |
| TC-T185-19 | widget | `total: 1`; chặn người đăng, máy chủ trả `total: 0`; ca khác: đọc lại lỗi mạng | Cả hai ca: dòng ẩn, phần khác của trang vẫn hiện |
| TC-T185-20 | widget | Mở trang lúc mất mạng, có mạng lại rồi chạm Thử lại | Dòng "Có trong {n} lịch trình" hiện |
| TC-T185-21 | widget | Chuyến có `destinations: []` | Tên dòng "chưa xác định" |
| TC-T185-22 | widget | Màn 400×2400, `total: 25`: mở tấm, không cuộn | 20 dòng đầu không lấp đầy tấm nên tự gọi `offset=20` đúng một lần; đủ 25 dòng |
| TC-T185-23 | widget | Tấm đang mở trong lúc đọc lại: ca đầu về rỗng, ca sau lỗi mạng rồi "Thử lại" thành công | Lúc chờ có vòng xoay. Ca đầu tấm tự đóng; ca sau có câu mất mạng và "Thử lại", rồi hiện danh sách |
| TC-T185-24 | state | `sharedPostRevisionProvider` tăng | Đọc lại từ `offset=0` |
| TC-T185-13 | staging | Tài khoản thử, một nơi có trong chuyến công khai lấy từ bảng tin | `total` từ 1 trở lên và có chuyến đó. Bảng tin trống thì ca tự bỏ qua, ghi lý do |

SP: SP-48 (đã có trong `TEST_PLAN.md`).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:**
- **D1** — Ẩn, chặn hoặc bỏ các việc đó thì đọc lại danh sách từ đầu (FR-T185-5, §6 luật 6).
- **D2** — Tự dựng danh sách trong tấm theo mẫu tấm người theo dõi, chỉ tải tiếp khi cuộn (§4). Ngoại lệ là lúc mở tấm đã còn cách cuối dưới 400dp, gồm cả danh sách ngắn không cuộn được (§6 luật 5).

**Giả định:**
- **A1** — Export RD-06l có ảnh ở từng dòng nhưng `SharedTripSummary` không có field ảnh. Dòng hiện khung biểu tượng 48dp với `AppIcons.path`.
- **A2** — Backend sắp theo lần đổi gần nhất trước; contract không ghi thứ tự. App giữ thứ tự máy chủ trả nên không vướng.
- **A3** — Lúc đang đọc lại thì giữ số cũ ở đầu trang để không nhấp nháy; export không vẽ lúc này.

**Câu hỏi mở:** không có.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào số file. `communityOverrides` có sẵn trong `test/support`: trạng thái ẩn, chặn cần các cổng feed, people, safety.

- `lib/features/place/domain/place_shared_trips.dart` — tạo mới (giao diện `PlaceSharedTripRepository`)
- `lib/features/place/data/place_shared_trip_api.dart` — tạo mới
- `lib/features/place/data/remote_place_shared_trip_repository.dart` — tạo mới
- `lib/features/place/state/place_shared_trips_controller.dart` — tạo mới
- `lib/features/place/presentation/widgets/place_shared_trips_sheet.dart` — tạo mới (dòng ở đầu trang và tấm)
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_place_shared_trip_repository.dart` — tạo mới
- `test/features/place/data/remote_place_shared_trip_repository_test.dart` — tạo mới
- `test/features/place/state/place_shared_trips_controller_test.dart` — tạo mới
- `test/features/place/presentation/place_shared_trips_test.dart` — tạo mới
- `test/features/place/presentation/place_detail_screen_test.dart` — sửa (gắn bản giả và `communityOverrides`)
- `test/features/place/presentation/place_photo_gallery_test.dart` — sửa (gắn bản giả và `communityOverrides`)
- `test/features/place/presentation/save_place_test.dart` — sửa (gắn bản giả và `communityOverrides`)
- `test/staging/place_shared_trips_staging_test.dart` — tạo mới
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
