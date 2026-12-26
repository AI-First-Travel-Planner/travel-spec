# TASK-114: RD-06 chi tiết địa điểm và nơi gần đó (F-58)

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none. Phiếu sau, chưa cấp số: liên kết ngoài (`url_launcher`, cần Sang duyệt package), bản đồ nhỏ (ghim `mapbox_maps_flutter`, ADR-E05), thêm vào chuyến (AC-KP-58.3), lưu (F-59), chấm sao và "Có trong {n} lịch trình" (F-60, `community-api.md` §2.11)
**Dependencies**: TASK-109 (data) — code song song được, chỉ merge sau 109. Trước 109, bảng tin chạy dữ liệu mẫu, `placeId` dạng `place-…` (`mock_community_repository.dart:80, 117`), mở RD-06 sẽ luôn ra "Không tìm thấy địa điểm." (cùng lý do TASK-110 đến 113 ghi dep này, Sang chốt 26/12) · `place-api.md` v0.3 (contract, signed; `registry.md`: impl; OpenAPI staging 26/12 có cả hai route, schema khớp phần v0.2 của §3.1, §3.5, §3.6; hai field v0.3 chưa lên staging, §11 A9)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-114` (26/12). Trùng với phiếu chưa merge:
- `lib/core/di/data_overrides.dart`: TASK-030, 034, 035, 037–040, 043, 086, 094, 108–113. Phiếu này chỉ thêm một override mới, không sửa dòng của phiếu khác.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã `lib/core/l10n/gen/`: TASK-031, 035–039, 043, 044, 086–088, 094, 107. Phiếu này chỉ thêm khoá tiền tố `placeDetail`.
- `lib/app/community_navigator.dart`: TASK-113 sửa `openMyTrip`, phiếu này sửa `openPlace`, hai dòng khác nhau.

Không có dep `blocks`. Dep `data` với TASK-109 chỉ chặn thứ tự merge, không chặn lúc code. Chạy cùng lúc trên worktree riêng được; ai merge sau thì rebase, giữ cả hai phần.
**Trạng thái**: Nháp, chờ Sang duyệt. `/task-review` 26/12: vòng 1 NEEDS-FIX (thiếu dep 109, TC múi giờ sai lịch, thiếu TC `closedDates`, cách hiện thời lượng lệch MASTER, `Complexity`), đã sửa; vòng 2 **PASS**, ba lệch nhẹ còn lại đã sửa cùng lượt. Quy trình cỡ L (rule 11): 1 màn, 2 route, 22 file, vượt trần 12 file của cỡ M (cùng cách tính với TASK-108). Không chạm contract, không thêm package. Sang chốt 26/12/2026 tách liên kết ngoài và bản đồ nhỏ ra phiếu sau (journal `2026-12-26-task-114-chi-tiet-dia-diem.md`).

## 1. Mục đích & Phạm vi

Chạm tên một nơi ở bảng tin (RD-60), bài đăng (RD-09) hay chuyến được chia sẻ (RD-10) thì mở trang chi tiết địa điểm thật (RD-06) thay cho màn chờ. Trang hiện thông tin từ dữ liệu địa điểm của Backend, ghi rõ phần còn thiếu, và hai dải "Tham quan gần đây", "Ăn uống gần đây" trong 15 km. Chạm một nơi gần đó thì mở RD-06 của nơi đó.

**Trong phạm vi:**
- Đầu trang: tên, địa chỉ, điểm và số lượt đánh giá của nguồn, nhãn loại.
- Khung ảnh theo loại (contract chưa có ảnh, BLOCKERS B-06).
- Bài giới thiệu, chỉ phần chữ.
- Bảng thông tin theo loại: giờ mở cửa, thời lượng, món, chi phí. Kèm dòng "Chi phí là ước tính. Cập nhật {ngày}."
- Mục "Bản đồ" mở gập: hiện toạ độ hoặc "Không định vị được trên bản đồ."
- Hai dải nơi gần đó.
- Bốn trạng thái của màn.

**Ngoài phạm vi** (các phần này ẩn, không hiện nút chết):
- Ba liên kết ra ngoài app: "Chỉ đường bằng Google Maps", "Xem trên trang nhà cung cấp" (`providerUrl`) và trang nguồn của bài giới thiệu (`introduction.sourceUrl`). App chưa có gói mở liên kết; Sang chốt 26/12 làm ở phiếu sau.
- Bản đồ nhỏ: chờ phiếu ghim Mapbox (ADR-E05).
- Nút "+" "Lưu hoặc thêm vào chuyến đi" (RD-06h, 06i, AC-KP-58.3), nút lưu trên thẻ nơi gần.
- Khối chấm sao (RD-06k), "Có trong {n} lịch trình" (RD-06l), check-in (RD-06c), "Gửi cho bạn bè".
- Menu "Tuỳ chọn" (báo đóng cửa RD-06m, đề xuất sửa RD-06n): chưa có trong contract.
- "Cách trung tâm" của chỗ ở: chưa có trong contract.
- Mở RD-06 từ lịch trình của mình (`day_plan_view.dart`, TASK-032 sở hữu), từ RD-02, RD-04: phiếu của các màn đó gọi cùng cổng `openPlace`.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-58 (Must, SCR-EU-06: 06, 06b, 06d–06g) |
| PRD | `docs/rd-spec/PRD.md` FR-KP-58: AC-KP-58.1, 58.2. AC-KP-58.3 và 58.4 ngoài phạm vi (§11 Q1, Q2) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 (Khám phá: địa điểm) |
| Business rule | BR-01 (thiếu thì "chưa xác định", không hiện 0) · R-11.1 |
| NFR | NFR-02 (không log nội dung, id) · NFR-10 (4 trạng thái) |
| ADR | ADR-E05 (bản đồ, phiếu sau) · ADR-E07 (repository đổi bằng override provider) |
| Design | `specs/afp-design/app/pages/rd-06-chi-tiet-dia-diem.md`; export `specs/afp-design/app/exports/screens/rd-06-chi-tiet-dia-diem.png`, `rd-06-chi-tiet-dia-diem@states.png`; khung RD-06, 06b, 06d, 06e, 06f, 06g. MASTER §4 (`PlaceDetail`, `ListRow`, `StateView`), §6, §7 |
| Contract | `specs/afp-ecosystem/api-contracts/place-api.md` v0.3 (signed; `registry.md`: impl; CASC-E-036 additive) §2.2, §2.3, §3.1–§3.6, §4. OpenAPI staging đọc 26/12 (`PlaceDetailResponse`, `NearbyPlaceResponse`, `PlaceResponse`) |
| Consumer | Người dùng cuối (EU) |
| Chain | Không. Liên quan: TASK-113 tra `GET /place/places/{id}` chỉ để lấy tên và loại (`lib/core/shared/community/data/place_name_api.dart`); phiếu này đọc đủ `PlaceDetail` ở feature riêng (§11 A3) |

## 3. Yêu cầu chức năng

- **FR-T114-1 — Đọc chi tiết.** `PlaceRepository.fetchDetail(placeId)` gọi `GET /api/app/v1/place/places/{placeId}`.
  - Trả `PlaceDetail { place, introduction? }` ở tầng domain, đọc đúng field §3.1, §3.5; field lạ bỏ qua.
  - Sai hình dạng contract thì trả `ServerFailure`.
- **FR-T114-2 — Đọc nơi gần.** `PlaceRepository.fetchNearby(placeId, type)` gọi `GET /api/app/v1/place/places/{placeId}/nearby?type={type}&limit=10&offset=0`.
  - Màn gọi hai lần: `type=attraction` cho "Tham quan gần đây", `type=dining` cho "Ăn uống gần đây".
  - Giữ thứ tự máy chủ trả (gần trước, AC-KP-58.2). App không tự lọc 15 km.
- **FR-T114-3 — Đầu trang và bảng thông tin.** Theo `place.type`, đúng chữ ở §4:
  - **Đầu trang:** tên lớn; địa chỉ (`null` ⇒ "Địa chỉ: chưa xác định"); sao, điểm, số lượt (`rating` `null` ⇒ "Đánh giá: chưa xác định"); nhãn loại theo §6.3.
  - **Giờ mở cửa** (tham quan, ăn uống): giờ của hôm nay theo §6.1.
  - **Thời lượng tham quan** (tham quan): `visitDuration.source` là "ước tính theo loại địa điểm" thì hiện nhãn đó cạnh thời lượng (cách hiện theo §4).
  - **Món** (ăn uống).
  - **Chi phí:** nhãn theo loại, giá trị theo §6.2.
  - Dòng "Chi phí là ước tính. Cập nhật {ngày}." dưới bảng.
- **FR-T114-4 — Bài giới thiệu và mục Bản đồ.**
  - `introduction` khác `null` ⇒ hiện `text` dưới khung ảnh; `null` ⇒ ẩn cả phần. Không hiện liên kết `sourceUrl` (ngoài phạm vi).
  - Mục "Bản đồ" mở gập, mặc định đóng. Mở ra: có `coordinates` thì hiện `"{lat}, {lng}"` (4 chữ số thập phân); `null` thì "Không định vị được trên bản đồ."
- **FR-T114-5 — Dải nơi gần đó.**
  - Mỗi thẻ có khung ảnh theo loại, tên, sao và khoảng cách, địa chỉ. Không có nút lưu.
  - Dải rỗng hoặc lỗi ⇒ ẩn dải đó, trang vẫn hiện.
  - Chạm thẻ ⇒ đẩy thêm một RD-06 của nơi đó lên ngăn xếp. Bấm quay lại thì về nơi trước.
- **FR-T114-6 — Gắn vào app.**
  - `AppCommunityNavigator.openPlace` mở `PlaceDetailScreen(placeId: placeId, initialName: name)` thay cho `PlaceholderScreen(code: 'RD-06', …)`.
  - `data_overrides.dart` thêm `placeRepositoryProvider.overrideWith((ref) => RemotePlaceRepository(api: PlaceApi(ref.watch(apiClientProvider))))` vào cả `devOverridesWith` và `remoteOverridesWith`, theo mẫu `_blockedPeopleOverride`.
  - `lib/` không có bản giả: bản giả chỉ ở `test/support/`.

## 4. Giao diện & Trạng thái

Màn `PlaceDetailScreen` (RD-06), theo `rd-06-chi-tiet-dia-diem.md` và export gốc.

- **Thanh trên:** nút quay lại. Tên nơi chỉ hiện sau khi cuộn qua tên lớn (`SliverAppBar`). Không có nút "Gửi cho bạn bè", "Chỉ đường", ba chấm (§1 ngoài phạm vi).
- **Lúc đang tải:** tiêu đề tạm dùng `initialName` từ nơi mở, để màn không trống chữ.
- **Thứ tự khối:** đầu trang → khung ảnh theo loại → bài giới thiệu → bảng thông tin → dòng chi phí ước tính → mục "Bản đồ" → "Tham quan gần đây" → "Ăn uống gần đây".
- **Token:** màu, chữ, khoảng cách lấy ở `lib/core/design_system/tokens/` (rule 08 luật 2). Vùng chạm ≥ 48dp; cỡ chữ 130% không vỡ bố cục.
- **Trình đọc màn hình:** mỗi thẻ nơi gần đọc thành một câu "{tên}, cách {khoảng cách}" (khoá `placeDetailNearbySemantics`).

Chữ trên màn (khoá ARB mới, tiền tố `placeDetail`):

| Chỗ | Chữ |
|---|---|
| Nhãn dòng | "Giờ mở cửa" · "Thời lượng tham quan" · "Món" · "Vé tham quan" (tham quan) · "Chi phí mỗi người" (ăn uống) · "Phòng mỗi đêm" (chỗ ở) |
| Thiếu giờ mở cửa | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" (dùng lại chữ `scheduleMissingHours`, §11 A1) |
| Hôm nay đóng cửa | "Hôm nay đóng cửa" (§11 A2) |
| Thiếu thời lượng | "Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ" |
| Thiếu giá, thiếu món | "chưa xác định" |
| Miễn phí | "Miễn phí" |
| Thiếu địa chỉ, thiếu đánh giá | "Địa chỉ: chưa xác định" · "Đánh giá: chưa xác định" |
| Chi phí ước tính | "Chi phí là ước tính. Cập nhật {ngày}." · không có ngày: "Chi phí là ước tính." |
| Bản đồ | "Bản đồ" · "Không định vị được trên bản đồ." |
| Đánh giá | "{điểm} ({số lượt})": điểm một chữ số thập phân, dấu chấm; số lượt có dấu chấm ngăn nghìn. Ví dụ "4.7 (4.699)" như export |
| Thời lượng | MASTER §8: dưới 60 phút "{m} phút"; từ 60 phút "{h} giờ", còn lẻ thì "{h} giờ {m}" ("45 phút", "1 giờ", "1 giờ 35") |
| Dải gần | "Tham quan gần đây" · "Ăn uống gần đây" · khoảng cách "{n} m" dưới 1.000 m, "{x,y} km" từ 1.000 m (§6.4) |

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | `StateView.loading` với khung xương đầu trang và bảng thông tin | — |
| Rỗng | Không áp dụng cho chi tiết (có `200` là có nơi). Dải nơi gần rỗng ⇒ ẩn dải | — |
| Lỗi | `StateView.failure`; `PLACE_NOT_FOUND` hiện `messageVi` "Không tìm thấy địa điểm." | Thử lại |
| Mất mạng | `StateView.failure` với `OfflineFailure` | Thử lại |
| Nơi tham quan (RD-06) | Giờ mở cửa, thời lượng, vé | — |
| Quán ăn (RD-06e), chỗ ở (RD-06f) | Dòng theo loại như bảng chữ trên | — |
| Thiếu thông tin (RD-06g) | Các nhãn thiếu ở bảng chữ trên, không hiện 0 | — |
| Không có toạ độ | Mở "Bản đồ" thấy "Không định vị được trên bản đồ."; hai dải nơi gần ẩn (máy chủ trả rỗng) | — |

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer cho cả hai route (`ApiClient` tự gắn). GET nên không gửi `Idempotency-Key`. Ghép `placeId` vào đường dẫn bằng `Uri.encodeComponent`. Đường dẫn gom ở `PlacePaths`, theo mẫu `BlockedPeoplePaths`.

| Method · Path | Request | Response `200` `{ success, data, pagination? }` |
|---|---|---|
| `GET /api/app/v1/place/places/{placeId}` | Path `placeId` string (UUID). Không query, không body | `data: PlaceDetail` |
| `GET /api/app/v1/place/places/{placeId}/nearby` | Path `placeId` · query `type` enum, tuỳ chọn, `attraction` \| `lodging` \| `dining` (phiếu này gửi `attraction`, `dining`) · `limit` int, tuỳ chọn, 1–30 (gửi 10) · `offset` int, tuỳ chọn, ≥ 0 (gửi 0) | `data: NearbyPlace[]` · `pagination: { limit, offset, total }` (đọc bằng `getEnvelope`; phiếu này không dùng `total`) |

Field app đọc (trích §3; không thêm field):

| Kiểu | Field · kiểu · null |
|---|---|
| `PlaceDetail` | `place: Place` · `introduction: { text: string, sourceUrl: string }?` (phiếu này chỉ đọc `text`) |
| `NearbyPlace` | `place: Place` · `distanceMeters: int` |
| `Place` | `id` uuid · `type` `attraction` \| `lodging` \| `dining` · `name` string · `address` string? · `category` string? (`beach` · `museum` · `temple_church` · `park_nature` · `market_shopping` · `bridge` · `entertainment` · `landmark`; giá trị lạ coi như `null`) · `coordinates { lat: number, lng: number }?` · `dishes` string[]? · `openingHours: OpeningHours` · `visitDuration: VisitDuration` · `price: PlacePrice` · `rating` number? · `ratingCount` int? · `updatedAt` ISO? |
| `OpeningHours` | `status` `known` \| `unknown` · `weekly { dayOfWeek: int 1–7, isClosed: bool, periods: { open: "HH:mm", close: "HH:mm" }[] }[]?` · `closedDates` `YYYY-MM-DD[]` |
| `VisitDuration` | `minutes` int? · `status` `known` \| `unknown` · `source` string? |
| `PlacePrice` | `amountVnd` int? · `status` `known` \| `unknown` · `unit` `per_person` \| `per_room_night` · `updatedAt` ISO? |

Không đọc: `destinationId`, `interestTags`, `providerUrl`, `source` của bản ghi, `isEstimate` (luôn `true`), `introduction.sourceUrl`, và hai field v0.3 `Place.diningCategory`, `PlaceDetail.phone` (§11 A9). Ba field liên kết để phiếu `url_launcher` đọc sau.

Enum `type`, `status`, `unit` lạ ⇒ `ServerFailure` cho chi tiết. Ở nơi gần, chỉ mục đó bị bỏ, dải vẫn hiện (§6.6).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Dữ liệu sống trong state của màn, đóng màn là bỏ.

## 6. Quy tắc nghiệp vụ & Biên

1. **Giờ mở cửa hôm nay.** Lấy ngày hôm nay theo giờ Việt Nam (UTC+7, `place-api.md` §3.2), không theo múi giờ máy.
   - Đồng hồ tiêm được: `placeUtcNowProvider = Provider<DateTime Function()>((_) => () => DateTime.now().toUtc())` ở `place_detail_controller.dart`. Logic lấy giờ UTC rồi cộng 7 giờ để ra thứ và ngày. Test override provider này.
   - `status = unknown` hoặc `weekly == null` ⇒ dòng thiếu giờ.
   - Hôm nay nằm trong `closedDates`, hoặc mục `dayOfWeek` của hôm nay có `isClosed = true` ⇒ "Hôm nay đóng cửa".
   - Không có mục cho hôm nay ⇒ dòng thiếu giờ.
   - Nhiều ca thì nối bằng ", ": "07:00 – 11:00, 13:30 – 17:00".
   - Không đoán giờ (tiêu chí hiển thị RD-06).
2. **Chi phí.**
   - `amountVnd == null` (hoặc `status = unknown`) ⇒ "chưa xác định".
   - `amountVnd == 0` và `status = known` ⇒ "Miễn phí".
   - Còn lại ⇒ `formatVnd` (`1.250.000 đ`), không làm tròn.
   - Không bao giờ hiện "0 đ" (BR-01, AC-KP-58.1).
3. **Nhãn loại.** `lodging` ⇒ "Chỗ ở" · `dining` ⇒ "Ăn uống" · `attraction` theo `category`: `beach` "Bãi biển", `temple_church` "Tâm linh", `park_nature` "Thiên nhiên", `market_shopping` "Mua sắm", `entertainment` "Giải trí"; `museum`, `bridge`, `landmark`, `null` hoặc lạ ⇒ "Điểm đến" (§11 A4).
4. **Khoảng cách.**
   - Dưới 1.000 m ⇒ "{n} m", `n` đúng số máy chủ trả.
   - Từ 1.000 m ⇒ km, luôn một chữ số thập phân, dấu phẩy, làm tròn nửa lên: 1000 → "1,0 km", 1250 → "1,3 km" (MASTER §8 "2,1 km").
   - Không dùng lại `km()` ở `lib/core/utils/format.dart:26`: hàm đó dùng dấu chấm theo artboard RD-63 (TASK-052 §11 Q3).
5. **Ngày cập nhật.**
   - Dùng `price.updatedAt`, không có thì `place.updatedAt`.
   - Đây là thời điểm ISO UTC: đổi sang giờ Việt Nam (cộng 7 giờ), lấy phần `YYYY-MM-DD`, rồi mới đưa vào `formatCalendarDate`. Hàm này chỉ nhận `YYYY-MM-DD` (`date_time_format.dart:13–15`).
   - Cả hai `null`, hoặc chuỗi không đọc được ⇒ bỏ chữ "Cập nhật", không báo lỗi.
6. **Lỗi từng phần.**
   - Chi tiết lỗi ⇒ cả màn lỗi.
   - Chỉ nơi gần lỗi ⇒ ẩn dải đó, không báo lỗi, không tự thử lại. Bấm Thử lại của màn thì tải lại cả ba lời gọi.
   - Mục nơi gần sai hình dạng ⇒ bỏ mục đó.
7. **Gọi song song.** Chi tiết và hai lời nơi gần bắt đầu cùng lúc. Màn hiện ngay khi chi tiết về; dải nào về sau thì hiện sau, không đẩy lệch phần trên (khung dải đặt sẵn chiều cao khi đang chờ).
8. **Thiếu toạ độ.** Không gửi điều kiện gì riêng: máy chủ trả rỗng, app ẩn dải (§2.3).
9. **Không log** tên nơi, `placeId`, toạ độ (NFR-02; toạ độ là vị trí nơi, không phải vị trí người dùng, nhưng vẫn không log).
10. **Mở lại cùng nơi.** Controller là family theo `placeId`, `autoDispose`: hai trang của hai nơi khác nhau trên ngăn xếp không dùng chung state.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Không có nơi, id sai dạng, nơi đã ngừng dùng | `PLACE_NOT_FOUND` (404) · Không tìm thấy địa điểm. · Place not found. | Chi tiết: `StateView` lỗi hiện `messageVi`, có Thử lại. Nơi gần: ẩn dải |
| Tham số nơi gần sai | `PLACE_QUERY_INVALID` (422) · Điều kiện tìm kiếm chưa hợp lệ. · Invalid search parameters. | Ẩn dải (không xảy ra với tham số cố định của phiếu này) |
| Chưa đăng ký | `ACCOUNT_NOT_REGISTERED` (403) | `ApiFailure`; `StateView` lỗi có Thử lại |
| Hết phiên | `AUTH_*` (401) | `ApiClient` trả `UnauthenticatedFailure`, không tự làm mới token; `StateView` lỗi |
| Mất mạng | `OfflineFailure` | `StateView` mất mạng, Thử lại |
| Lỗi máy chủ, sai hình dạng | `ServerFailure`, `NetworkFailure` | `StateView` lỗi, Thử lại |

`messageVi` `null` thì dùng `messageEn` (`ApiFailure.displayMessage`), không hiện chuỗi trống.

## 8. NFR liên quan

- NFR-02: không log tên, id, toạ độ.
- NFR-10: 4 trạng thái.
- Rule 04: field lạ bỏ qua; không hiện 0 thay cho "không biết"; tiền `1.250.000 đ`.
- Accessibility: vùng chạm ≥ 48dp, chữ 130%.
- Coverage ≥ 70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-T114-1** — WHEN mở RD-06 của nơi `p1`, THE SYSTEM SHALL gọi đúng một lần `GET /place/places/p1` và đúng một lần mỗi lời `GET /place/places/p1/nearby?type=attraction&limit=10&offset=0`, `…type=dining&limit=10&offset=0`.
- **AC-T114-2** — WHEN nơi thiếu giờ mở cửa, giá, thời lượng, địa chỉ hoặc đánh giá, THE SYSTEM SHALL hiện nhãn thiếu của từng phần theo §4 và không hiện "0 đ", "0 phút", "0.0" (AC-KP-58.1).
- **AC-T114-3** — WHEN `price.amountVnd == 0` và `price.status = known`, THE SYSTEM SHALL hiện "Miễn phí".
- **AC-T114-4** — WHEN máy chủ trả nơi gần theo thứ tự d1 < d2 < d3, THE SYSTEM SHALL hiện thẻ đúng thứ tự đó (AC-KP-58.2).
- **AC-T114-5** — WHEN một lời nơi gần lỗi hoặc rỗng, THE SYSTEM SHALL ẩn dải đó và vẫn hiện phần còn lại của trang.
- **AC-T114-6** — WHEN chi tiết trả `404 PLACE_NOT_FOUND`, THE SYSTEM SHALL hiện `StateView` lỗi với "Không tìm thấy địa điểm." và nút Thử lại.
- **AC-T114-7** — WHEN chạm tên nơi ở RD-60, RD-09 hoặc RD-10, THE SYSTEM SHALL mở `PlaceDetailScreen` của nơi đó thay cho màn chờ RD-06.
- **AC-T114-8** — WHEN hôm nay (giờ Việt Nam) nằm trong `closedDates` hoặc có `isClosed = true`, THE SYSTEM SHALL hiện "Hôm nay đóng cửa" ở dòng Giờ mở cửa.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T114-1 | data | `fetchDetail("p1")`, máy chủ trả mẫu `…e0101` (§2.2, đủ dữ liệu) | Đúng 1 request `GET /api/app/v1/place/places/p1`; `name == "Chùa Cầu"`, `address == "Nguyễn Thị Minh Khai, Hội An"`, `introduction.text` khớp, `price.amountVnd == 120000`, `visitDuration.minutes == 45` |
| TC-T114-2 | data | `fetchNearby("p1", attraction)`, máy chủ trả 3 mục `distanceMeters` 180, 950, 4200 | Query `type=attraction&limit=10&offset=0`; danh sách giữ thứ tự 180, 950, 4200 |
| TC-T114-3 | data | Phản hồi chi tiết có `type: "spaceship"` | `Err(ServerFailure())` |
| TC-T114-4 | data | Phản hồi nơi gần có 1 mục thiếu `distanceMeters` và 2 mục đúng | Còn 2 mục, không lỗi |
| TC-T114-5 | data | Máy chủ trả `404 PLACE_NOT_FOUND` | `Err(ApiFailure(code: "PLACE_NOT_FOUND"))`, `displayMessage == "Không tìm thấy địa điểm."` |
| TC-T114-6 | data | `placeId` có ký tự `/` | Đường dẫn được mã hoá bằng `Uri.encodeComponent` |
| TC-T114-7 | widget | Nơi tham quan `openingHours.status = unknown`, `visitDuration.minutes = null`, `price.amountVnd = null`, `address = null`, `rating = null` (giống `…e0102`–`…e0104` gộp) | Thấy "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi", "Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ", "chưa xác định", "Địa chỉ: chưa xác định", "Đánh giá: chưa xác định"; không có chữ "0 đ", "0 phút", "0.0" |
| TC-T114-8 | widget | Nơi tham quan `price.amountVnd = 0`, `status = known` | Thấy "Miễn phí" |
| TC-T114-9 | widget | Quán ăn `dishes: ["Cao lầu", "Mì Quảng"]`, `price 45000 per_person` | Thấy "Món", "Cao lầu, Mì Quảng", "Chi phí mỗi người", "45.000 đ"; không có dòng "Thời lượng tham quan" |
| TC-T114-10 | widget | Chỗ ở `price 850000 per_room_night` | Thấy "Phòng mỗi đêm", "850.000 đ"; không có dòng "Giờ mở cửa" |
| TC-T114-11 | widget | `placeUtcNowProvider` trả `2027-01-03T23:00:00Z` (Chủ nhật theo UTC, là thứ Hai 04/01/2027 06:00 giờ Việt Nam). `weekly`: thứ Hai (`dayOfWeek 1`) `isClosed = true`; Chủ nhật (`dayOfWeek 7`) mở 08:00–17:00 | Thấy "Hôm nay đóng cửa", không thấy "08:00 – 17:00" (lấy ngày theo UTC thì sẽ ra giờ của Chủ nhật) |
| TC-T114-11b | widget | `placeUtcNowProvider` trả `2027-01-04T03:00:00Z` (thứ Hai 04/01/2027 10:00 giờ Việt Nam). `weekly` thứ Hai mở 08:00–17:00, `closedDates: ["2027-01-04"]` | Thấy "Hôm nay đóng cửa" (AC-T114-8, nhánh `closedDates`) |
| TC-T114-12 | widget | `weekly` hôm nay có 2 ca 07:00–11:00, 13:30–17:00 | Thấy "07:00 – 11:00, 13:30 – 17:00" |
| TC-T114-13 | widget | `visitDuration { minutes: 60, source: "ước tính theo loại địa điểm" }`; ca thứ hai `minutes: 95`, `source: "nhập tay"` | Ca một: thấy "1 giờ" và nhãn "ước tính theo loại địa điểm". Ca hai: thấy "1 giờ 35", không có nhãn ước tính |
| TC-T114-13b | widget | `rating: 4.7`, `ratingCount: 4699` | Thấy "4.7 (4.699)" |
| TC-T114-14 | widget | Trạng thái: repository giả treo chi tiết; rồi trả `OfflineFailure`; rồi trả `ServerFailure` | Lần lượt: khung xương; `StateView` mất mạng có Thử lại; `StateView` lỗi có Thử lại. Bấm Thử lại gọi lại `fetchDetail` và cả hai `fetchNearby` |
| TC-T114-15 | widget | Chi tiết ổn, nơi gần `attraction` trả `ServerFailure`, `dining` trả rỗng | Không thấy "Tham quan gần đây", "Ăn uống gần đây"; bảng thông tin vẫn hiện; không có `StateView` lỗi |
| TC-T114-16 | widget | Nơi gần `distanceMeters` 180, 1000 và 1250 | Thấy "180 m", "1,0 km" và "1,3 km"; thẻ đầu có nhãn trình đọc "{tên}, cách 180 m" |
| TC-T114-16b | widget | `price.updatedAt: "2026-12-24T18:30:00Z"` (25/12/2026 01:30 giờ Việt Nam); ca thứ hai cả `price.updatedAt` và `place.updatedAt` đều `null` | Ca một: thấy "Cập nhật" kèm ngày 25/12/2026 theo `formatCalendarDate`. Ca hai: thấy "Chi phí là ước tính.", không có chữ "Cập nhật" |
| TC-T114-17 | widget | Chạm thẻ nơi gần `p2` | Có thêm một route; repository giả nhận `fetchDetail("p2")`; bấm quay lại thấy lại tên nơi `p1` |
| TC-T114-18 | widget | `coordinates = null`, mở mục "Bản đồ" | Thấy "Không định vị được trên bản đồ." |
| TC-T114-19 | widget | `introduction = null` | Không có khối bài giới thiệu; có `introduction` thì thấy `text` và không có liên kết nào |
| TC-T114-20 | widget | `AppCommunityNavigator().openPlace(context, placeId: "p1", name: "Chùa Cầu")` | Màn trên cùng là `PlaceDetailScreen`, không phải `PlaceholderScreen` |
| TC-T114-21 | widget | Chữ hệ thống 130%, màn 360dp, nơi tên dài 60 ký tự | Không tràn (`tester.takeException() == null`) |
| TC-T114-22 | staging | `flutter test test/staging --dart-define-from-file=config/staging.json`. Trong test, gọi bằng `ApiClient` trần: `GET /api/app/v1/trip/destinations` lấy `id` của điểm đến đầu, rồi `GET /api/app/v1/place/destinations/{id}/places?type=attraction&limit=1` lấy một `placeId`. Sau đó gọi `RemotePlaceRepository.fetchDetail` và `fetchNearby(attraction)` | `fetchDetail` trả `Ok`, `name` khác rỗng; `fetchNearby` trả `Ok`, danh sách gần trước (`distanceMeters` không giảm). Không truyền URL thì tự bỏ qua |

TEST_PLAN: phiếu này chưa có SP-* riêng; TC-T114-22 là ca nối staging theo `05-commands.md`. Không có AI ⇒ không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

- **A1 — Chữ thiếu giờ mở cửa.** Page spec RD-06 ghi mockup ("Chưa có giờ mở cửa — hãy kiểm tra trước khi đi") khác MASTER §7 ("chưa rõ giờ mở cửa, kiểm trước khi đi"), cần chốt một chữ. App đã dùng chữ của mockup ở RD-63m (`scheduleMissingHours`). Phiếu dùng chữ đó cho thống nhất. Sang đổi thì đổi một khoá ARB.
- **A2 — "Hôm nay đóng cửa"** không có trong page spec. Đây là chữ đề xuất cho ca `isClosed`, `closedDates` (AC-F18.4). Có sẵn `placeClosedOnDay` "Đóng cửa ngày {n}" của RD-18, nhưng chữ đó theo ngày của chuyến, không theo hôm nay.
- **A3 — Hai chỗ đọc cùng endpoint.** TASK-113 đọc `GET /place/places/{id}` ở `core/shared/community` chỉ để lấy tên và loại. Phiếu này đọc đủ `PlaceDetail` ở `lib/features/place/`. Chưa gộp vì 113 sẽ bỏ bước tra khi backend trả kèm `place { name, type }` (TASK-113 §11 A1).
- **A4 — `museum`, `bridge`, `landmark` ⇒ "Điểm đến".** Page spec liệt kê 8 nhãn, không có Bảo tàng, Cầu. Ánh xạ này là cách hiện của app, contract không quy định (`place-api.md` §3.1).
- **A5 — Thư mục feature mới `lib/features/place/`.** Bảng feature ở rule 03 là đề xuất, chưa có dòng `place`. Các feature mới gần đây (`people`, `post`, `shared_trip`) cũng thêm cùng cách. Mobile TL xác nhận khi audit harness.
- **A6 — Ẩn ba liên kết, chưa có bản đồ nhỏ.** Sang chốt 26/12. Thêm dòng BLOCKERS khi phiếu merge (§1). Phiếu `url_launcher` phải soi merged manifest (`<queries>` cho intent `VIEW` trên Android 11 trở lên) và khai Data safety nếu cần (dấu hiệu L).
- **A7 — Không hiện `source`.** MASTER §4 `PlaceDetail` ghi "Luôn ghi nguồn và ngày cập nhật". Page spec RD-06 chỉ có dòng "Chi phí là ước tính. Cập nhật {ngày}.", không có tên nguồn. Phiếu theo page spec (rule 08 luật 3). Sang muốn hiện nguồn thì thêm một dòng đọc `place.source` ở phiếu sau.
- **A8 — Cách hiện số.** Thời lượng theo MASTER §8 ("1 giờ 35"), không dùng `long()` ở `lib/core/utils/format.dart:22` vì hàm đó ra "1 giờ 35 phút". Điểm đánh giá theo export ("4.7 (4.699)"): điểm `toStringAsFixed(1)`; có `rating` mà `ratingCount` `null` thì chỉ hiện điểm, không có ngoặc. Các hàm định dạng (thời lượng, điểm, khoảng cách) đặt ở `place_info_table.dart` dạng hàm cấp file công khai; `place_detail_screen.dart` và `nearby_place_strip.dart` import từ đó, cùng feature, không thêm file.
- **A9 — Field v0.3 chưa đọc.** `place-api.md` v0.3 (CR-014, CASC-E-036, 26/12) thêm `Place.diningCategory` và `PlaceDetail.phone`. OpenAPI staging 26/12 chưa có cả hai, `registry.md` ghi số điện thoại "chưa lên". Theo cách bám staging, phiếu này bỏ qua hai field. Quán ăn hiện nhãn "Ăn uống", đúng ca `diningCategory` null ở page spec RD-06. Gọi số bằng `tel:` cần `url_launcher`, nên nằm cùng phiếu liên kết ngoài. Nhãn từng loại quán chưa có chữ trong page spec. Phiếu sau đọc hai field khi staging có.
- **Q1 — AC-KP-58.3 thêm vào chuyến** (RD-06h, 06i): cần chọn chuyến, ngày, giờ qua `PUT …/itinerary/activities` và đổi chỗ ở. Còn vướng BLOCKERS B-13, B-20. Phiếu riêng, chưa cấp số.
- **Q2 — AC-KP-58.4 "chưa hỗ trợ"**: `place-api.md` không có tín hiệu "thành phố chưa có dữ liệu". Màn chi tiết luôn mở theo `placeId` có thật nên không gặp ca này. Ca này thuộc RD-02, RD-04 (tìm theo thành phố). Không mở ESCALATION ở phiếu này.
- **Q3 — Ảnh địa điểm** chưa có trong contract (BLOCKERS B-06). Khung ảnh theo loại, không có dải vuốt.
- **Q4 — "Cách trung tâm"** của chỗ ở chưa có trong contract. Ẩn dòng. Muốn có thì cần CR `place-api.md`.

## 12. Files to Create/Modify

- `lib/features/place/domain/place_detail.dart` — tạo mới
- `lib/features/place/domain/place_repository.dart` — tạo mới
- `lib/features/place/data/dto/place_dto.dart` — tạo mới
- `lib/features/place/data/dto/place_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/features/place/data/dto/place_dto.g.dart` — tạo mới (sinh mã)
- `lib/features/place/data/place_api.dart` — tạo mới
- `lib/features/place/data/place_mapper.dart` — tạo mới
- `lib/features/place/data/remote_place_repository.dart` — tạo mới
- `lib/features/place/state/place_detail_controller.dart` — tạo mới
- `lib/features/place/presentation/place_detail_screen.dart` — tạo mới
- `lib/features/place/presentation/widgets/place_info_table.dart` — tạo mới
- `lib/features/place/presentation/widgets/nearby_place_strip.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/app/community_navigator.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/place/data/remote_place_repository_test.dart` — tạo mới
- `test/features/place/state/place_detail_controller_test.dart` — tạo mới
- `test/features/place/presentation/place_detail_screen_test.dart` — tạo mới
- `test/support/fake_place_repository.dart` — tạo mới
- `test/staging/place_staging_test.dart` — tạo mới
