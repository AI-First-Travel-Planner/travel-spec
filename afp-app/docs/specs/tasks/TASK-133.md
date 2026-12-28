# TASK-133: RD-02 Bản đồ khám phá: khung bản đồ, lớp Đề xuất, Tham quan, Ăn uống

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11: vượt trần 12 file của cỡ M; 1 màn, 2 endpoint, 24 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-133-ban-do-kham-pha (1/4). TASK-133 dựng màn và ba lớp có API. TASK-134 đổi thành phố, lưu nơi, lên lịch với AI. TASK-164 bốn lớp còn lại. TASK-165 tìm ở khu vực này, vị trí của tôi
**Dependencies**: TASK-031, TASK-143 (blocks, đã merge) — seam bản đồ `lib/core/map/` · `place-api.md` v0.6 §2.1, `trip-api.md` §2.1 (contract, đã ghim, staging có)
**Parallel**: no — chain CH-133 cùng sửa `features/explore_map`; TASK-107 cùng sửa `lib/core/map/map_types.dart`, `app_map.dart`; TASK-113, 135 cùng sửa `lib/app/community_navigator.dart`; còn lại là ba file l10n và `data_overrides.dart`, chỉ thêm dòng (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt 29/12/2026. `/task-review` độc lập 29/12: lượt hai PASS, các lỗi nhẹ còn lại đã sửa sau đó. Sang chốt cách chia bốn phiếu và nguồn dữ liệu từng lớp (journal `travel-connect/docs/progress/journal/2026-12-29-rd-02-ban-do-kham-pha.md`)

## 1. Mục đích & Phạm vi

Nút Bản đồ ở Khám phá đang mở màn chờ. Phiếu này thay bằng bản đồ thật của một thành phố: ghim nơi tham quan và quán ăn lấy từ máy chủ, tấm dưới liệt kê cùng các nơi đó, chạm vào thì mở chi tiết địa điểm. Màn dùng dữ liệu thật nên chạy ở cả ba bản dev, staging, prod.

**Trong phạm vi:** khung RD-02, 02e, 02f, 02i; 02l cho hai lớp Tham quan, Ăn uống; ghim có biểu tượng và tên trong seam bản đồ; ẩn tên ghim khi đè nhau.

**Ngoài phạm vi:**
- Đổi thành phố, nút lưu, thẻ "Đang đi", thẻ "Lên lịch … cùng AI": TASK-134. Ở phiếu này tên thành phố chỉ là chữ.
- Lớp Bạn bè, Sự kiện, Tour & vé, Lịch trình, chip "Sự kiện": TASK-164.
- "Tìm ở khu vực này", "Về vị trí của tôi", chip "Phổ biến", "Gần đây": TASK-165.
- Ảnh bìa địa điểm (`Place.coverPhoto`): thẻ tạm hiện khung biểu tượng theo loại tới khi TASK-138 có chỗ ghi công ảnh ở RD-06 (Sang chốt 29/12/2026).
- `GET /discover/map/pins` (`discover-map.md`, nháp): staging chưa có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-KP-66: AC-KP-66.4 và phần lớp Đề xuất, Tham quan, Ăn uống · BR-01 |
| FEATURE-LIST v1.6 | F-66 (Could, Cần CR: làm được, phiếu CR với khách đi riêng) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E05 (Vietmap) · ADR-E07 (đổi repository bằng override) · ADR-AP-01 (thư mục `explore_map`) |
| Design | `afp-design/app/pages/rd-02-ban-do-kham-pha.md`; export `rd-02-ban-do-kham-pha.png`, `@states.png`; prototype `man-02.js` |
| Contract CONSUME | `place-api.md` v0.6 §2.1, §3.1, §4 · `trip-api.md` §2.1 |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-31 (thêm ở PR spec này) |
| **Chain** | CH-133: **TASK-133** (phiếu này) → TASK-134 → TASK-164 → TASK-165 |

## 3. Yêu cầu chức năng

- **FR-T133-1 — Mở màn.** `openExploreMap` mở `ExploreMapScreen` thay `PlaceholderScreen('RD-02')`. Danh mục điểm đến đọc từ `destinationCatalogProvider`; thành phố đang xem là mục đầu danh mục. Màn mở ở lớp Đề xuất, tấm dưới thu gọn.
- **FR-T133-2 — Đọc nơi của thành phố.** `ExploreMapRepository.fetchPlaces(destinationId, ExplorePlaceKind, {offset = 0})` gọi §2.1 với `type`, `limit = 50`, trả danh sách nơi kèm `total`. Phiếu này chỉ gọi trang đầu; TASK-165 dùng `offset`. Lớp Đề xuất cần cả hai loại, gọi song song. Kết quả giữ theo (thành phố, loại) trong lúc màn mở, đổi lớp qua lại không gọi lại. Mục sai hình dạng thì bỏ riêng mục đó. Controller nhận thành phố đang xem từ ngoài; kết quả của thành phố cũ về muộn thì bỏ (kiểm ở TC-T134-14, khi đã đổi được thành phố).
- **FR-T133-3 — Hàng lớp.** Ba lớp Đề xuất, Tham quan, Ăn uống, mỗi lớp có icon. Đổi lớp thì ghim và tấm đổi theo, tấm về nấc thu gọn, lớp đang chọn cuộn vào giữa.
- **FR-T133-4 — Tấm dưới hai nấc.** Kéo tay nắm lên để mở rộng, xuống để thu; chạm tay nắm cũng đổi nấc. Nội dung theo lớp:
  - Đề xuất: "Sáng nay đi đâu?" với chip Cà phê, Ăn sáng (sang lớp Ăn uống), Tham quan (sang lớp Tham quan); rồi "Nổi bật quanh {thành phố}" (chạm thì sang lớp Tham quan) với dải tối đa 6 nơi tham quan.
  - Tham quan, Ăn uống: "{Tham quan|Ăn uống} quanh {thành phố}" và lưới thẻ hai cột: khung biểu tượng theo loại, tên, sao, địa chỉ. Xếp theo §6.1.
- **FR-T133-5 — Ghim.** Lớp Tham quan, Ăn uống: mọi nơi có toạ độ. Đề xuất: 4 nơi tham quan và 2 quán ăn đứng đầu có toạ độ. `MapPin` thêm `icon` (`IconData?`); ghim có `icon` vẽ biểu tượng thay số và có tên bên dưới. Tên đè lên ghim khác hoặc tên đã vẽ thì ẩn. Vùng chạm 48dp của các ghim chồng nhau thì chọn ghim có tâm gần điểm chạm nhất. Ghim có `icon` cuối cùng bắt đầu nảy không muộn hơn 300 ms, dù có 50 ghim. Ghim đánh số của RD-56 giữ nguyên cách chạm và thời gian nảy.
- **FR-T133-6 — Khung nhìn và mở chi tiết.** Có dữ liệu mới, đổi lớp, hoặc mỗi lần `onReady` (bản đồ xong sau dữ liệu, dựng lại khi thử lại hay đổi sáng tối) thì `fitAll` theo §6.3. Chạm ghim, thẻ nơi thì `openPlace`. Ô "Tìm địa điểm" gọi `openSearch`. Nút quay lại đóng màn.

## 4. Giao diện & Trạng thái

Page spec `rd-02-ban-do-kham-pha.md`. Màu, chữ, khoảng cách lấy từ token; icon từ `AppIcons`. Nền tối dùng `AppMap.dark` như RD-56.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương trong tấm; bản đồ vẫn kéo được |
| Rỗng (02l) | "Chưa có dữ liệu {nơi tham quan\|quán ăn} ở {thành phố}" và "Bạn vẫn có thể kể cho AI để được gợi ý nơi đi ở đây."; nút "Lên lịch với AI" ở TASK-134 |
| Đề xuất, cả hai loại rỗng | Như trên, với "nơi tham quan" |
| Đề xuất, không có nơi tham quan nhưng có quán ăn | Ẩn khối "Nổi bật quanh {thành phố}"; vẫn có ghim quán |
| Lỗi | `StateView` trong tấm, có Thử lại; hàng lớp vẫn bấm được |
| Mất mạng | `StateView` mất mạng trong tấm, có Thử lại |
| Danh mục điểm đến lỗi hoặc rỗng | `StateView` trong tấm, có Thử lại; không có hàng lớp, tên thành phố để trống |
| Bản đồ không tải được | `AppMap` tự báo (TASK-031); tấm dưới vẫn dùng được. Thử lại ở tấm cũng tăng `reloadCount` |

- `rating` null: "Đánh giá: chưa xác định". `address` null: "Địa chỉ chưa xác định". Chỗ ảnh của mọi thẻ là khung theo loại (MASTER §3.5).
- Màu ghim theo lớp: `colorIndex` 0 Đề xuất, 3 Tham quan, 4 Ăn uống, đúng thứ tự lớp trong prototype.
- Icon ghim theo loại nơi (`category`, `diningCategory`); thiếu hoặc lạ thì `bank`, `forkKnife`.
- Trình đọc màn hình: ghim đọc tên nơi kể cả khi tên bị ẩn; lớp đang chọn đọc là tab đang chọn; tay nắm đọc "Mở rộng" hoặc "Thu gọn". Vùng chạm ≥ 48dp, chữ 130% ở bề rộng 360 không tràn.

## 5. Giao diện tích hợp & Dữ liệu

| Endpoint | Dùng |
|---|---|
| `GET /api/app/v1/trip/destinations` | Có sẵn qua `destinationCatalogProvider`; dùng `id`, `name` |
| `GET /api/app/v1/place/destinations/{destinationId}/places` | Mới ở màn này |

Request §2.1: path `destinationId` UUID bắt buộc · `type` enum tuỳ chọn, phiếu gửi `attraction` hoặc `dining` · `limit` integer 1–50, gửi 50 · `offset` integer ≥ 0, phiếu này gửi 0.

```
{ success, data: Place[], pagination: { limit, offset, total } }
Place (phần dùng) { id: string, type: string, name: string, address: string|null, category: string|null,
                    diningCategory: string|null, coordinates: { lat: number, lng: number }|null,
                    rating: number|null, ratingCount: integer|null }
```

`ExplorePlaceDto` là DTO riêng của `explore_map`: `PlaceDto` nằm trong `features/place`, rule 03 luật 3 không cho import.

## 5b. Data model & Migration

n/a: không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Xếp theo `ratingCount` giảm dần, thiếu thì cuối; bằng nhau giữ thứ tự máy chủ (page spec, dòng Thứ tự "Phổ biến").
2. Nơi không có toạ độ: không có ghim, vẫn có thẻ (AC-F31.1).
3. Khung nhìn: lấy trung vị `lat`, trung vị `lng` của các ghim trong lớp, canh các ghim cách điểm đó không quá 15 km; không ghim nào đạt thì canh tất cả. Nhờ vậy một nơi rất xa không làm bản đồ thu nhỏ cả tỉnh. Lớp không có ghim thì giữ khung cũ.
4. Không đọc `coverPhoto` ở DTO (§11 A7).
5. `type` khác loại đã hỏi thì bỏ mục đó.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Điểm đến không còn | `PLACE_DESTINATION_NOT_FOUND` (404) | "Không tìm thấy điểm đến." · "Destination not found." | `StateView` lỗi trong tấm; Thử lại tải lại cả danh mục |
| Tham số sai | `PLACE_QUERY_INVALID` (422) | "Điều kiện tìm kiếm chưa hợp lệ." · "Invalid search parameters." | `StateView` lỗi, có Thử lại |
| Hết phiên | `AUTH_*` (401) | theo máy chủ | Theo xử lý chung của `ApiClient` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | `StateView` có Thử lại |
| Chưa đăng ký | `ACCOUNT_NOT_REGISTERED` (403) | theo máy chủ | Theo xử lý chung |
| Đề xuất: một loại lỗi, loại kia có nơi | — | — | Hiện loại có nơi, không báo lỗi |
| Đề xuất: cả hai lỗi, hoặc một loại lỗi và loại kia rỗng | — | — | `StateView` lỗi, có Thử lại; không ghi "Chưa có dữ liệu" |

## 8. NFR liên quan

- NFR-02: không gửi vị trí người dùng đi đâu. Vietmap chỉ nhận yêu cầu ô bản đồ (TASK-031).
- NFR-10: đủ 4 trạng thái. NFR-11 và rule 04: vùng chạm, chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T133-1** — WHEN người dùng chạm nút Bản đồ ở Khám phá, THE SYSTEM SHALL mở RD-02 ở lớp Đề xuất với dữ liệu máy chủ, ở cả bản dev, staging và prod.
- **AC-T133-2** — WHEN người dùng chạm lớp Ăn uống, THE SYSTEM SHALL chỉ hiện ghim và thẻ quán ăn, và đưa tấm dưới về nấc thu gọn.
- **AC-T133-3** — WHEN tên một ghim đè lên ghim hoặc tên khác, THE SYSTEM SHALL ẩn tên đó và vẫn cho bấm ghim.
- **AC-T133-4** — WHEN người dùng chạm ghim hoặc thẻ một nơi, THE SYSTEM SHALL mở chi tiết của đúng nơi đó.
- **AC-T133-5** — WHILE một nơi thiếu đánh giá, địa chỉ hoặc toạ độ, THE SYSTEM SHALL ghi "chưa xác định" ở thẻ, không hiện 0 và không đặt ghim đoán.
- **AC-T133-6** — WHEN lớp đang xem không có nơi nào, THE SYSTEM SHALL ghi rõ chưa có dữ liệu ở thành phố đó.
- **AC-T133-7** — IF tải nơi lỗi hoặc mất mạng, THEN THE SYSTEM SHALL báo trong tấm dưới, có Thử lại, và vẫn cho kéo bản đồ.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T133-1 | data | `fetchPlaces('d1', dining)`; rồi `offset: 50`; máy chủ trả `total` 120 | Đúng path, `type=dining`, `limit=50`, `offset=0`; rồi `offset=50`; `total` = 120 |
| TC-T133-2 | data | Ba mục, mục giữa thiếu `name`; một mục `coordinates`, `rating`, `address` null | Còn hai mục; ba field là `null` |
| TC-T133-3 | widget | Máy chủ trả nơi có `coverPhoto` | Đọc được nơi; thẻ hiện khung biểu tượng, không có `Image` mạng |
| TC-T133-4 | data | `404 PLACE_DESTINATION_NOT_FOUND`; `data` không phải danh sách | `ApiFailure` đúng mã; `ServerFailure` |
| TC-T133-5 | domain | `ratingCount` 10, null, 300, 10 | Thứ tự 300, 10 (trước), 10 (sau), null |
| TC-T133-6 | domain | Năm điểm quanh (16.06, 108.22), một điểm (15.12, 108.80) | Khung nhìn chỉ có năm điểm; một điểm duy nhất thì trả điểm đó |
| TC-T133-7 | core/map | Hai ghim có tên cách nhau 10dp; rồi 300dp | Một tên bị ẩn; chạm đúng tâm từng ghim thì mở đúng ghim đó; rồi hiện cả hai tên |
| TC-T133-8 | core/map | Ghim đánh số của RD-56 | Các test sẵn có của `pin_layer_test.dart` vẫn xanh, không sửa giá trị |
| TC-T133-9 | core/map | 50 ghim có icon | Ghim cuối bắt đầu nảy trong 300 ms; hiện đủ sau 300 ms cộng `AppMotion.slow` |
| TC-T133-10 | widget | Mở màn, 6 tham quan và 3 quán có toạ độ | Lớp Đề xuất được chọn; 6 ghim (4 và 2); "Nổi bật quanh {thành phố}" |
| TC-T133-11 | widget | Mở rộng tấm rồi chạm Ăn uống | Chỉ còn 3 ghim quán; tấm thu gọn; cổng gọi mỗi loại đúng một lần |
| TC-T133-12 | widget | Chạm ghim; chạm thẻ; chạm ô tìm | `openPlace` đúng `placeId` hai lần; `openSearch` |
| TC-T133-13 | widget | Nơi thiếu sao, địa chỉ, toạ độ | "Đánh giá: chưa xác định", "Địa chỉ chưa xác định"; không có ghim của nơi đó |
| TC-T133-14 | widget | Ăn uống rỗng | "Chưa có dữ liệu quán ăn ở {thành phố}" |
| TC-T133-15 | widget | Đang tải; mất mạng; lỗi máy chủ; Thử lại | Khung xương; hai `StateView`, vùng bản đồ vẫn còn trên màn; sau đó có dữ liệu |
| TC-T133-16 | widget | Đề xuất: tham quan đạt, ăn uống lỗi | Hiện nơi tham quan, không có `StateView` lỗi |
| TC-T133-21 | widget | Đề xuất: tham quan lỗi, ăn uống rỗng; tham quan rỗng, ăn uống có 2 quán | `StateView` lỗi, không có "Chưa có dữ liệu"; ẩn khối "Nổi bật", có 2 ghim |
| TC-T133-22 | widget | Dữ liệu về trước rồi bản đồ mới `styleLoaded()`; đổi sang giao diện tối | `fitAll` được gọi sau mỗi lần sẵn sàng |
| TC-T133-17 | widget | Danh mục điểm đến lỗi rồi Thử lại; danh mục rỗng | `StateView`, sau đó màn đủ nội dung; `StateView` có Thử lại |
| TC-T133-18 | widget | `openExploreMap` với `remoteOverrides` | Mở `ExploreMapScreen`, không phải `PlaceholderScreen` |
| TC-T133-19 | widget | Chữ 130%, rộng 360, sáng và tối | Không tràn |
| TC-T133-20 | staging | Thành phố đầu danh mục, hai loại | `Ok`; mọi nơi có `id`, `name`. Không có token thì bỏ qua |

Smoke: SP-31, thử trên máy thật bản staging. Ảnh khung 02, 02e, 02f, 02i đặt cạnh export trong PR (rule 08).

## 11. Giả định & Câu hỏi mở

- A1: danh mục điểm đến không có toạ độ, nên bản đồ canh theo ghim. Lúc chưa có dữ liệu, bản đồ ở khung mặc định của seam (cả nước).
- A2: chỉ lấy 50 nơi đầu mỗi loại, theo thứ tự đánh giá của máy chủ. Nhiều hơn 50 thì các nơi sau chưa có trên bản đồ tới TASK-165.
- A3: bán kính 15 km ở §6.3 là suy luận, chưa đo; chỉnh sau khi xem dữ liệu thật ở SP-31.
- A4: MASTER §1 không cho dùng icon lấp lánh, còn design và export của lớp Đề xuất vẽ icon này. Sang chốt theo export (duyệt phiếu 29/12/2026).
- A5: page spec đã sửa trong cùng PR spec: mã tính năng F-66, dòng Backend, dòng địa chỉ và ảnh, nguồn dữ liệu từng lớp. Dòng icon ghi theo A4.
- A6: `discover-map.md` (nháp) trả ghim theo khung nhìn. Khi Backend có route đó thì đổi ở `RemoteExploreMapRepository`.
- A7: Sang chốt 29/12/2026: tạm dùng khung biểu tượng thay ảnh bìa, vì tên tác giả và giấy phép ảnh chỉ hiện được ở RD-06 khi có TASK-138 (cùng lý do với thứ tự TASK-142 sau TASK-138). Bật ảnh là việc riêng sau khi TASK-138 merge.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- `lib/features/explore_map/domain/explore_place.dart` — tạo mới
- `lib/features/explore_map/domain/explore_map_repository.dart` — tạo mới
- `lib/features/explore_map/data/dto/explore_place_dto.dart` — tạo mới
- `lib/features/explore_map/data/dto/explore_place_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/features/explore_map/data/dto/explore_place_dto.g.dart` — tạo mới (sinh mã)
- `lib/features/explore_map/data/explore_map_api.dart` — tạo mới
- `lib/features/explore_map/data/remote_explore_map_repository.dart` — tạo mới
- `lib/features/explore_map/state/explore_map_controller.dart` — tạo mới
- `lib/features/explore_map/presentation/explore_map_screen.dart` — tạo mới
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` — tạo mới
- `lib/features/explore_map/presentation/widgets/explore_place_card.dart` — tạo mới
- `lib/core/map/map_types.dart` — sửa (`MapPin.icon`)
- `lib/core/map/app_map.dart` — sửa (`MapPinMarker` vẽ icon và tên)
- `lib/core/map/pin_layer.dart` — sửa (ẩn tên đè nhau, trần thời gian nảy)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/app/community_navigator.dart` — sửa (`openExploreMap`)
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (chú thích, bỏ RD-02 khỏi danh sách màn chờ)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/core/map/pin_layer_test.dart` — sửa (thêm ca)
- `test/features/explore_map/explore_map_data_test.dart` — tạo mới
- `test/features/explore_map/explore_map_screen_test.dart` — tạo mới
- `test/staging/explore_map_staging_test.dart` — tạo mới

## Kết quả `task-collision.sh`

`bash .claude/skills/_shared/task-collision.sh "Hoàn thiện"` chạy 29/12/2026 trên các phiếu cùng nhóm chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (`b1f3fb75`), chia ba phần rồi gộp; trích các dòng có TASK-133. TASK-163 (nhánh riêng, nhóm việc khác) đối chiếu §12 bằng tay: không đụng.

- `lib/core/l10n/gen/app_localizations_vi.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/core/l10n/gen/app_localizations.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/core/l10n/arb/app_vi.arb` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/core/di/data_overrides.dart` → TASK-034, TASK-035, TASK-037, TASK-038, TASK-039, TASK-040, TASK-043, TASK-094, TASK-112, TASK-113, TASK-151, TASK-152, TASK-153, TASK-160, TASK-161, TASK-162, TASK-164
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` → TASK-134, TASK-164, TASK-165
- `lib/features/explore_map/presentation/explore_map_screen.dart` → TASK-134, TASK-164, TASK-165
- `lib/features/explore_map/state/explore_map_controller.dart` → TASK-134, TASK-164, TASK-165
- `lib/features/explore_map/presentation/widgets/explore_place_card.dart` → TASK-134
- `lib/core/shared/community/domain/community_navigator.dart` → TASK-134, TASK-135
- `test/features/explore_map/explore_map_screen_test.dart` → TASK-134, TASK-165
- `lib/app/community_navigator.dart` → TASK-113, TASK-134, TASK-135
- `lib/core/map/map_types.dart` → TASK-107, TASK-165
- `lib/core/map/app_map.dart` → TASK-107, TASK-165
- `lib/core/map/pin_layer.dart` → TASK-165
