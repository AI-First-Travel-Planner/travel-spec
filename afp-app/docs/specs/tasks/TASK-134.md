# TASK-134: RD-02 Bản đồ khám phá: đổi thành phố, lưu nơi, thẻ Đang đi, lên lịch với AI

**Complexity**: M (công ~7,5h; quy trình cỡ L theo rule 11: vượt trần 12 file của cỡ M; 1 màn và 1 tấm, 23 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7,5h · **Session**: 1 Claude Code session
**Chain**: CH-133-ban-do-kham-pha (2/4). TASK-133 dựng màn và ba lớp có API. TASK-134 đổi thành phố, lưu nơi, lên lịch với AI. TASK-164 bốn lớp còn lại. TASK-165 tìm ở khu vực này, vị trí của tôi
**Dependencies**: TASK-133 (blocks) — màn, tấm dưới, thẻ nơi · TASK-148 (blocks, đã merge) — `savedPlacesProvider` · `community-api.md` §2.10, `trip-api.md` §2.1, `place-api.md` v0.6 §2.1, §3.7 (contract, đã ghim, staging có) · TASK-138 (blocks, đã merge) — chỗ ghi công ảnh ở RD-06
**Parallel**: no — chờ TASK-133; TASK-135, 150 cùng sửa `lib/features/trip_create/presentation/home_screen.dart`; TASK-113, 135 cùng sửa `lib/app/community_navigator.dart`; còn lại là ba file l10n và `app_icons.dart`, chỉ thêm dòng (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt 29/12/2026. `/task-review` độc lập 29/12: lượt hai PASS, các lỗi nhẹ còn lại đã sửa sau đó; phần ảnh bìa soát riêng cùng ngày, lượt hai PASS. Phần ảnh bìa (FR-T134-7) thêm sau, Sang chốt 29/12/2026: "bật ảnh bìa cùng TASK-134"; vì gộp nên phiếu có 7 FR, hơn trần 6 của `/task-write` một FR. (Journal `travel-connect/docs/progress/journal/2026-12-29-rd-02-ban-do-kham-pha.md`)

## 1. Mục đích & Phạm vi

Người dùng đổi bản đồ sang thành phố khác, thấy ảnh bìa và lưu một nơi ngay trên thẻ, và từ thành phố đang xem đi thẳng tới việc lên lịch với AI hoặc về chuyến đang đi.

**Trong phạm vi:** khung 02j; thẻ "Đang đi" hoặc "Lên lịch ở {thành phố} cùng AI" ở lớp Đề xuất; nút "Lên lịch với AI" ở 02l; nút dấu trang và ảnh bìa trên thẻ nơi.

**Ngoài phạm vi:** dòng "Gần bạn" trong tấm Đổi thành phố (TASK-165) · ghi chú khi lưu (tấm của RD-06) · tạo chuyến từ câu kể ở máy chủ (B-14).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-66: phần "đổi thành phố" · BR-01 |
| FEATURE-LIST v1.6 | F-66 (Could, Cần CR) |
| User flow | UF-11, R-11.1 (thành phố chưa có dữ liệu) |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 · ADR-AP-01 |
| Ảnh nơi | CR-014 · TASK-138 §6.1, §6.4 |
| Design | `rd-02-ban-do-kham-pha.md` (RD-02, 02j, 02l); prototype `man-02.js` |
| Contract CONSUME | `trip-api.md` §2.1, danh sách chuyến · `community-api.md` v0.1.3 §2.10, §3.9 · `place-api.md` v0.6 §3.1 `coverPhoto`, §3.7 |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-31 thêm bước đổi thành phố, lưu nơi, ảnh bìa (khi B-36 đóng) |
| **Chain** | CH-133: TASK-133 → **TASK-134** (phiếu này) → TASK-164 → TASK-165 |

## 3. Yêu cầu chức năng

- **FR-T134-1 — Thành phố lúc mở.** Có chuyến đang đi thì mở ở điểm đến `order = 1` của chuyến đó, nếu điểm đến có trong danh mục. Không có, hoặc danh sách chuyến lỗi, thì mở mục đầu danh mục như TASK-133. Danh sách chuyến lấy từ `tripListControllerProvider(source)`, `source` do `AppCommunityNavigator` truyền vào màn. Chờ danh sách chuyến tối đa 2 giây; về muộn hơn thì không đổi thành phố đang xem.
- **FR-T134-2 — Tấm "Đổi thành phố" (02j).** Nút tên thành phố có mũi tên xuống. Tấm có ô "Tìm tỉnh, thành phố" (tối đa 40 ký tự, không phân biệt dấu và hoa thường, lọc trên danh mục đã tải), "Tìm gần đây" kèm "Xoá hết", "Điểm đến gợi ý" là cả danh mục, mỗi dòng có tên và "Việt Nam". Chọn thì đóng tấm, giữ lớp đang xem, tấm dưới về nấc thu gọn, bản đồ canh lại theo ghim mới.
- **FR-T134-3 — Tìm gần đây.** Đổi thành phố thì thành phố vừa rời vào đầu danh sách, không trùng, không gồm thành phố đang xem, tối đa 5. Giữ trong bộ nhớ, xoá khi `communitySessionProvider` đổi (đăng xuất, đổi tài khoản).
- **FR-T134-4 — Lưu nơi.** Thẻ nơi có nút dấu trang "Lưu {tên}" hoặc "Bỏ lưu {tên}", đọc và ghi qua `savedPlacesProvider` nên RD-06 và Đã lưu đổi theo. Snackbar "Đã lưu {tên}." hoặc "Đã bỏ lưu.", cả hai có Hoàn tác. Hoàn tác bỏ lưu thì lưu lại kèm ghi chú cũ, như RD-06 và Đã lưu (TASK-148). Chưa biết trạng thái lưu hoặc đang gửi thì nút khoá.
- **FR-T134-5 — Thẻ đầu lớp Đề xuất.** Thành phố đang xem là điểm đến của một chuyến đang đi thì hiện thẻ "Đang đi": thành phố, khoảng ngày; chạm thì mở chuyến qua `openTripSummary`. Không thì hiện "Lên lịch ở {thành phố} cùng AI" với dòng phụ của page spec.
- **FR-T134-6 — Lên lịch với AI.** Thẻ trên và nút "Lên lịch với AI" ở 02l gọi `openHomeWithPrompt('{thành phố}, ')`: về Trang chủ, danh sách cuộn lên đầu, ô kể có đúng chữ đó, nhận con trỏ ở cuối chữ. Chữ đang có bị thay, ba chip ngày, số người, ngân sách bị xoá, để lựa chọn cũ không đi vào chuyến mới.
- **FR-T134-7 — Ảnh bìa trên thẻ nơi.** Thẻ ở cả ba lớp hiện `coverPhoto` của nơi, cắt vừa khung. Không có ảnh, đang tải hoặc tải lỗi thì hiện khung theo loại như TASK-133. Tác giả, giấy phép hiện ở RD-06 (TASK-138), thẻ không ghi.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Tấm Đổi thành phố, đang tải danh mục | Khung xương dạng dòng |
| Lỗi, mất mạng | `StateView` trong tấm, có Thử lại |
| Không thấy (rỗng) | "Chưa có “{lời tìm}”. Ứng dụng đang có {n} điểm đến trong nước.", `n` là số mục danh mục |
| Chưa có Tìm gần đây | Ẩn cả khối |
| Danh sách chuyến đang tải hoặc lỗi | Thẻ "Lên lịch … cùng AI", không báo lỗi |
| Danh sách đã lưu lỗi | Nút dấu trang khoá, phần khác vẫn dùng được. Mở màn khi `savedPlacesProvider` đang lỗi, hoặc bấm Thử lại ở tấm, thì tải lại danh sách đó |

- Ảnh nơi là trang trí, trình đọc màn hình bỏ qua; dấu trang có nền để đọc được trên ảnh.
- Thẻ đầu lớp Đề xuất nằm ngoài dải tay nắm của tấm dưới nhận chạm: chạm mép trên của thẻ là mở thẻ, không mở rộng tấm.
- Ảnh thành phố: contract không có, dùng khung có icon `mapPin`.
- Dòng thành phố đang xem đọc là "đang chọn". Vùng chạm ≥ 48dp; chữ 130% không tràn; bàn phím mở không che kết quả.

## 5. Giao diện tích hợp & Dữ liệu

Phiếu **không thêm lời gọi mới**: ba cổng đã có ở `core`, và lời gọi nơi của TASK-133 đọc thêm một field.

| Endpoint | Qua | Field dùng |
|---|---|---|
| `GET /api/app/v1/trip/destinations` | `destinationCatalogProvider` | `id`, `name` |
| `GET /api/app/v1/trip/trips` | `tripListControllerProvider` | `id`, `destinations[].destinationId`, `name`, `order`, `startDate`, `endDate`, `hasItinerary` |
| `GET /community/me/saved`, `PUT`, `DELETE /community/me/saved/places/{placeId}` | `savedPlacesProvider` | Theo TASK-148 §5; `note` chỉ gửi khi Hoàn tác bỏ lưu một nơi có ghi chú |
| `GET /api/app/v1/place/destinations/{destinationId}/places` | `ExploreMapRepository` (TASK-133) | thêm `coverPhoto.url`, `coverPhoto.author`, `coverPhoto.width`, `coverPhoto.height` |

## 5b. Data model & Migration

n/a: không lưu trên máy. Tìm gần đây chỉ ở bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

1. Chuyến đang đi: `phase == ongoing`, không `isPending`, có `destinations`. Nhiều chuyến thì lấy `startDate` sớm nhất, bằng nhau thì theo `id` (cùng luật TASK-161 FR-T161-2).
2. Người dùng đã tự đổi thành phố thì danh sách chuyến về muộn không đổi lại.
3. Đổi thành phố khi đang tải: kết quả của thành phố cũ bị bỏ (TASK-133 FR-T133-2).
4. `openTripSummary` có lịch thì mở lịch trình, chưa có thì mở thông tin chuyến, cùng cách với Trang chủ (`home_screen.dart`, `_openDetail`).
5. Chữ điền sẵn chỉ dùng một lần: Trang chủ nhận xong thì xoá.
6. Ảnh bìa theo đúng luật TASK-138 §6.1, để một ảnh hiện hay không hiện như nhau ở RD-02 và RD-06: `url` là `https` có tên máy chủ, `author` khác rỗng sau khi cắt khoảng trắng, `width` và `height` lớn hơn 0. Trượt một luật hoặc sai hình dạng thì bỏ riêng ảnh, nơi vẫn hiện. Mục này và FR-T134-7 thay TASK-133 §6.4, §11 A7 và phần ảnh của TC-T133-3 (Sang chốt 29/12/2026).
7. `coverPhoto.url` là URL ký: không lưu xuống máy, không ghi nhật ký, kể cả khi tải lỗi: `Image.network` bắt buộc có `errorBuilder` và `frameBuilder` (TASK-138 §6.4).
8. Đổi sang thành phố mà lớp đang xem không có ghim thì bản đồ canh theo nơi của loại kia, để không đứng ở thành phố cũ (export 02l). Không loại nào có toạ độ thì giữ khung cũ. Đổi lớp trong cùng thành phố vẫn theo TASK-133.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không còn khi lưu hoặc bỏ lưu | `COMMUNITY_PLACE_NOT_FOUND` (404) | theo contract §4 | Dấu trang về chưa lưu (`SavedPlacesController` bỏ nơi khỏi danh sách), snackbar `messageVi` |
| Lưu, bỏ lưu lỗi khác hoặc mất mạng | mọi `Failure` | theo máy chủ | Trả dấu trang như cũ, snackbar `communityFailureText` |
| Danh mục lỗi | mọi `Failure` | — | `StateView` trong tấm, Thử lại |

## 8. NFR liên quan

- NFR-02: không log lời tìm, URL ảnh. NFR-10: đủ 4 trạng thái của tấm. NFR-11 và rule 04: vùng chạm, chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T134-1** — WHEN người dùng chọn thành phố khác, THE SYSTEM SHALL đổi ghim, tấm dưới và tên thành phố sang thành phố đó, giữ lớp đang xem.
- **AC-T134-2** — WHEN người dùng gõ "da nang" trong tấm Đổi thành phố, THE SYSTEM SHALL hiện "Đà Nẵng".
- **AC-T134-3** — WHEN người dùng chạm "Lên lịch ở {thành phố} cùng AI", THE SYSTEM SHALL về Trang chủ với ô kể có "{thành phố}, ".
- **AC-T134-4** — WHEN người dùng lưu một nơi trên bản đồ, THE SYSTEM SHALL hiện nơi đó là đã lưu ở cả RD-06 và Đã lưu.
- **AC-T134-5** — IF lưu hoặc bỏ lưu lỗi vì lý do khác nơi không còn, THEN THE SYSTEM SHALL trả dấu trang về như cũ và báo lỗi.
- **AC-T134-6** — WHILE có chuyến đang đi ở thành phố đang xem, THE SYSTEM SHALL hiện thẻ "Đang đi" thay cho thẻ lên lịch.
- **AC-T134-7** — WHERE nơi có ảnh bìa ghi công được, THE SYSTEM SHALL hiện ảnh đó trên thẻ; IF nơi không có ảnh dùng được, ảnh đang tải hoặc tải lỗi, THEN THE SYSTEM SHALL hiện khung theo loại.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T134-1 | state | Chuyến đang đi có điểm đến `order = 1` là mục thứ ba danh mục | Mở ở mục thứ ba |
| TC-T134-2 | state | Không có chuyến đang đi; danh sách chuyến lỗi; về sau 3 giây | Cả ba đều mở mục đầu, không đổi về sau |
| TC-T134-3 | state | Đổi A → B → C → B, rồi qua 6 thành phố khác | Sau bước ba: C, A; cuối cùng tối đa 5, không trùng |
| TC-T134-4 | widget | Đang ở Ăn uống, đổi thành phố | Vẫn Ăn uống, cổng gọi với `destinationId` mới, `fitAll` được gọi lại |
| TC-T134-5 | widget | Gõ "da nang", "DA NANG"; gõ "Tokyo" | Có "Đà Nẵng"; "Chưa có “Tokyo”. Ứng dụng đang có {n} điểm đến trong nước." |
| TC-T134-6 | widget | "Xoá hết" | Khối Tìm gần đây biến mất |
| TC-T134-7 | widget | Chạm dấu trang; chạm lại; lần sau máy chủ lỗi | "Đã lưu {tên}." và `savedPlacesProvider` có nơi đó, Hoàn tác thì về chưa lưu; "Đã bỏ lưu."; dấu trang trở lại và có snackbar |
| TC-T134-15 | widget | Nơi đã lưu có ghi chú "A": bỏ lưu rồi Hoàn tác; bỏ lưu gặp 404 | Nơi được lưu lại với ghi chú "A"; dấu trang về chưa lưu, có snackbar |
| TC-T134-8 | widget | Danh sách đã lưu đang tải hoặc lỗi | Nút dấu trang khoá, thẻ vẫn mở được nơi; đóng rồi mở lại màn thì danh sách được tải lại |
| TC-T134-9 | widget | Chuyến đang đi ở thành phố đang xem; rồi đổi thành phố | Thẻ "Đang đi", chạm gọi `openTripSummary`; rồi thành thẻ lên lịch |
| TC-T134-10 | widget | Thẻ lên lịch ở Hội An; nút ở 02l | `openHomeWithPrompt` nhận "Hội An, " cả hai lần |
| TC-T134-16 | widget | `AppCommunityNavigator` thật: `openHomeWithPrompt` từ màn chồng hai lớp; `openTripSummary` với chuyến có lịch, chưa có lịch | Về Trang chủ, ô kể có chữ; mở `ItineraryScreen`; mở `TripInfoScreen` |
| TC-T134-11 | widget | Trang chủ đang có chữ, đang chọn chip "2 người", đã cuộn xuống; nhận chữ điền sẵn | Ô kể là "Hội An, ", con trỏ ở cuối, đang nhận chữ và thấy được trên màn; không chip nào được chọn; rời rồi quay lại Trang chủ không điền lần nữa |
| TC-T134-12 | widget | Tấm: đang tải, lỗi, mất mạng, Thử lại | Đủ trạng thái, sau đó có danh mục |
| TC-T134-13 | widget | Chữ 130%, rộng 360, bàn phím mở | Không tràn, thấy kết quả |
| TC-T134-14 | widget | Đang tải A thì đổi sang B; B về trước, A về sau | Màn vẫn là ghim và thẻ của B |
| TC-T134-17 | state | Có Tìm gần đây rồi đổi tài khoản | Danh sách rỗng |
| TC-T134-18 | data | `coverPhoto` hợp lệ; vắng; `null`; `http`; `author` rỗng; `width` hoặc `height` là 0; sai hình dạng | Ca đầu có ảnh; các ca sau không có ảnh, nơi vẫn có trong danh sách |
| TC-T134-19 | widget | Nơi có ảnh, nơi không có ảnh; ảnh đang tải; ảnh tải lỗi | Thẻ đầu tải đúng `url`; thẻ sau là khung theo loại; đang tải và lỗi tải đều hiện khung, lỗi không ném ra nhật ký |
| TC-T134-20 | widget | Chạm mép trên của thẻ đầu lớp Đề xuất | Mở thẻ, tấm dưới giữ nguyên nấc |

Smoke: SP-31. Ảnh khung 02, 02j, 02l đặt cạnh export trong PR.

## 11. Giả định & Câu hỏi mở

- A1: page spec vẽ ảnh từng thành phố; `Destination` không có ảnh. Hiện khung icon, không tự thêm field.
- A2: Tìm gần đây chỉ giữ trong phiên. Muốn giữ qua lần mở sau thì phải lưu trên máy, là việc khác.
- A3: `openMyTrip` hiện mở danh sách chuyến vì dữ liệu mẫu cộng đồng không có mã thật. Phiếu thêm cổng riêng `openTripSummary`, không đổi `openMyTrip`.
- A4: chuyến qua nhiều thành phố thì bản đồ mở ở điểm đến đầu. Khi TASK-161 vào `main`, tab đầu của Khám phá theo thành phố của ngày hôm nay nên có thể khác bản đồ. Đổi RD-02 sang `dayDestinationLookupProvider` cho cùng luật là việc cỡ S, làm sau khi cả hai phiếu đã merge.
- A5: staging chưa có ảnh địa điểm nào (B-36), nên tới khi Backend nạp ảnh thì mọi thẻ vẫn hiện khung theo loại. Kiểm ảnh thật là một bước của SP-31 sau khi B-36 đóng.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- `lib/features/explore_map/state/explore_city_controller.dart` — tạo mới
- `lib/features/explore_map/state/explore_map_controller.dart` — sửa (thành phố lấy từ `explore_city_controller`)
- `lib/features/explore_map/domain/explore_place.dart` — sửa (`photoUrl`)
- `lib/features/explore_map/data/explore_map_api.dart` — sửa (đọc `coverPhoto` cùng cách với `itinerary_api.dart`, kiểm thêm kích thước theo §6.6)
- `lib/features/explore_map/data/dto/explore_place_dto.dart` — sửa chú thích (không sinh mã lại)
- `lib/features/explore_map/presentation/widgets/explore_city_sheet.dart` — tạo mới
- `lib/features/explore_map/presentation/explore_map_screen.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_place_card.dart` — sửa
- `lib/core/shared/home_prompt/home_prompt_provider.dart` — tạo mới
- `lib/features/trip_create/presentation/home_screen.dart` — sửa (nhận chữ điền sẵn)
- `lib/app/community_navigator.dart` — sửa
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (`openTripSummary`, `openHomeWithPrompt`)
- `lib/core/design_system/tokens/app_icons.dart` — sửa (`caretDown`; thêm sẵn `confetti`, `usersThree` cho TASK-164)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/explore_map/explore_city_controller_test.dart` — tạo mới
- `test/features/explore_map/explore_city_sheet_test.dart` — tạo mới
- `test/features/explore_map/explore_map_data_test.dart` — sửa
- `test/features/explore_map/explore_map_screen_test.dart` — sửa
- `test/features/trip_create/home_prompt_test.dart` — tạo mới

## Kết quả `task-collision.sh`

`bash .claude/skills/_shared/task-collision.sh "Hoàn thiện"` chạy 29/12/2026 trên các phiếu cùng nhóm chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (`b1f3fb75`), chia ba phần rồi gộp; trích các dòng có TASK-134. TASK-163 (nhánh riêng, nhóm việc khác) đối chiếu §12 bằng tay: không đụng.

- `lib/core/l10n/gen/app_localizations_vi.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/core/l10n/gen/app_localizations.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/core/l10n/arb/app_vi.arb` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164, TASK-165
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` → TASK-133, TASK-164, TASK-165
- `lib/features/explore_map/presentation/explore_map_screen.dart` → TASK-133, TASK-164, TASK-165
- `lib/features/explore_map/state/explore_map_controller.dart` → TASK-133, TASK-164, TASK-165
- `lib/features/explore_map/presentation/widgets/explore_place_card.dart` → TASK-133
- `lib/features/explore_map/presentation/widgets/explore_city_sheet.dart` → TASK-165
- `lib/core/shared/community/domain/community_navigator.dart` → TASK-133, TASK-135
- `test/features/explore_map/explore_map_screen_test.dart` → TASK-133, TASK-165
- `lib/core/design_system/tokens/app_icons.dart` → TASK-135, TASK-138, TASK-165
- `lib/features/trip_create/presentation/home_screen.dart` → TASK-135, TASK-150
- `test/features/explore_map/explore_city_sheet_test.dart` → TASK-165
- `lib/app/community_navigator.dart` → TASK-113, TASK-133, TASK-135
- `test/support/fake_community_navigator.dart` → TASK-135
- `lib/features/explore_map/domain/explore_place.dart` → TASK-133
- `lib/features/explore_map/data/explore_map_api.dart` → TASK-133
- `lib/features/explore_map/data/dto/explore_place_dto.dart` → TASK-133
- `test/features/explore_map/explore_map_data_test.dart` → TASK-133
