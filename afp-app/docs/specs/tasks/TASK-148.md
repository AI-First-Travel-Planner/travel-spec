# TASK-148: RD-36m, 36n Đã lưu và lưu địa điểm ở RD-06 — nối staging

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-109 (blocks, đã merge) — `communityInteractionsProvider.toggleSave`, `SharedTripSummaryDto`, `toFeedPost` · TASK-114 (blocks, đã merge) — màn RD-06, `NearbyPlaceStrip` · `community-api.md` v0.1.3 §2.10 (contract, đã ký; staging có đủ 3 route, `travel-backend` `SavedListController`, `SavedPlaceController`)
**Parallel**: no — đụng `lib/features/place/presentation/place_detail_screen.dart`, `lib/features/place/presentation/widgets/nearby_place_strip.dart`, `test/features/place/presentation/place_detail_screen_test.dart` với TASK-138 (chưa làm; làm sau thì gộp phần nút "+" và dấu trang); ba file l10n và `lib/core/di/data_overrides.dart` với các phiếu còn mở TASK-112, 113, 135, 138, 145 (thêm khối mới, ít khả năng đè nhau); `lib/app/app_state.dart` với TASK-085 (đã merge) (đã kiểm bằng `task-collision.sh`, `TASKS_DIR=specs/afp-app/docs/specs/tasks`)
**Trạng thái**: Sang duyệt 28/12/2026. `/task-review` lần 1 NEEDS-FIX (E: AC-T148-2; F: thiếu ca thẻ Lịch trình và `404`), đã sửa, thêm TC-23 đến 25; chấm lại PASS. Sang chốt phạm vi 28/12/2026 (§11 D1 đến D4). Quy trình cỡ L (rule 11): vượt trần 12 file của cỡ M. Ledger: `travel-connect/docs/progress/journal/2026-12-28-task-148-da-luu.md`.

## 1. Mục đích & Phạm vi

Màn Đã lưu ở trang cá nhân đang đọc một danh sách trống trên máy (`AppState.saved`), và RD-06 chưa có chỗ lưu. Phiếu này nối cả hai với máy chủ: lưu một nơi kèm ghi chú, bỏ lưu, xem lại địa điểm và lịch trình đã lưu.

**Trong phạm vi:**
- RD-36m (thẻ Địa điểm) và RD-36n (thẻ Lịch trình) đọc `GET community/me/saved`; bỏ lưu có Hoàn tác.
- RD-06h: nút tròn "+" mở tấm "Lưu hoặc thêm", có ô ghi chú và dòng "Lưu lại" hoặc "Đã lưu".
- RD-06 dải "Tham quan gần đây", "Ăn uống gần đây": nút dấu trang trên từng thẻ, lưu không kèm ghi chú.
- Trạng thái đã lưu của mọi nơi dùng chung một chỗ trong phiên, nên RD-06 và Đã lưu luôn khớp nhau.
- Bỏ danh sách đã lưu giả trên máy (`AppState.saved`, `SavedItem`, `SavedKind` trong `me_content.dart`).

**Ngoài phạm vi:**
- Dòng "Thêm vào chuyến đi" trong tấm RD-06h (AC-KP-58.3, RD-06i): ẩn, để phiếu thêm vào chuyến (TASK-114 §11 Q1).
- Thẻ Bài viết, Sự kiện: giữ thẻ, luôn hiện trạng thái rỗng (§11 D2). Contract v0.1 chưa có kind `check_in` và sự kiện.
- Ảnh nơi (`Place.coverPhoto`) ở dòng đã lưu và ở tấm RD-06h: hiện khung theo loại nơi. Ảnh đi theo các phiếu ảnh (TASK-138, 146).
- Lưu, bỏ lưu chuyến ở bảng tin và RD-09: đã có ở TASK-109, không đổi.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-59: AC-KP-59.1, 59.2, 59.3 |
| FEATURE-LIST | F-59 (Should, SOW): EU-06 06h · EU-36 36m, 36n |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 · SCR-EU-06, SCR-EU-36 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 (đổi repository bằng override) · ADR-AP-01 (bảng feature) |
| Design | `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md` (RD-36m, 36n; dòng "Đã lưu rỗng") · `specs/afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (RD-06h, 06d); export `rd-36-trang-ca-nhan@states.png`, `rd-06-chi-tiet-dia-diem@states.png`; prototype `spikes/design/man-36.js`, `man-06.js` |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed) §2 đầu mục, §2.10, §3.5, §3.9, §4 · `place-api.md` v0.5 §3.1 `Place` (chỉ các field ở §5) · `registry.md` dòng 81 đến 85 (`impl`) |
| Backend thật | `travel-backend` origin/main: `SavedListController`, `SavedPlaceController`, `SavedPlaceService` (`NOTE_MAX = 200`), `SavedItemResponse` (DELETE trả `{ isSaved: false }`) |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J9 "Đã lưu, lưu địa điểm" |
| Chain | none |

## 3. Yêu cầu chức năng

- **FR-T148-1 — Danh sách nơi đã lưu dùng chung.** Lần đầu cần tới (mở Đã lưu, mở RD-06) thì tải `GET /me/saved?kind=place` với `limit = 50`, lật `offset` tới khi đủ `pagination.total` hoặc trang về rỗng. Giữ theo `placeId`: nơi, ghi chú, `savedAt`. Lưu, bỏ lưu ở bất cứ đâu đều sửa chỗ này, nên mọi màn đang mở đổi theo, không tải lại. Đổi tài khoản thì bỏ hết (`communitySessionProvider`).
- **FR-T148-2 — Thẻ Địa điểm (RD-36m).** Mỗi dòng có khung icon theo loại nơi (`type`; `dining` theo `diningCategory`, `attraction` theo `category`, chưa biết thì icon chung của `type`), tên, địa chỉ (`null` ⇒ "Địa chỉ: chưa xác định"), ghi chú lúc lưu nếu có. Lưu gần nhất trước. Chạm dòng mở RD-06 của nơi đó. Nút dấu trang đặc bên phải bỏ lưu.
- **FR-T148-3 — Thẻ Lịch trình (RD-36n).** Tải `GET /me/saved?kind=shared_trip`, 20 mục một lần, cuộn gần cuối thì tải tiếp. Lưới hai cột: tên các điểm đến nối bằng dấu phẩy, tên người đăng (`author.displayName`), nền khung trống vì `SharedTripSummary` không có ảnh. Chạm ô mở RD-10 (`CommunityNavigator.openSharedTrip`). Nút dấu trang ở góc bỏ lưu qua `communityInteractionsProvider.toggleSave`, nên bảng tin và RD-09 đổi theo. Mục mà `isSaved` trong phiên là `false` thì không hiện.
- **FR-T148-4 — Thẻ và số trên thẻ.** Bốn thẻ "Địa điểm", "Bài viết", "Lịch trình", "Sự kiện". "Địa điểm" kèm số nơi đang lưu, "Lịch trình" kèm `pagination.total` trừ số mục vừa bỏ lưu trong phiên; số bằng 0 hoặc chưa tải xong thì chỉ hiện chữ. "Bài viết", "Sự kiện" không có số và luôn hiện trạng thái rỗng của thẻ đó.
- **FR-T148-5 — Lưu từ tấm RD-06h.** Nút tròn "+" ở RD-06 mở tấm "Lưu hoặc thêm": khung icon theo loại, tên, địa chỉ; ô ghi chú gợi ý "Vì sao bạn lưu nơi này? Món nên thử, ai giới thiệu…", tối đa 200 ký tự, điền sẵn ghi chú đã lưu; một dòng hành động:
  - Chưa lưu: "Lưu lại" · "Giữ lại để xem sau" ⇒ `PUT` kèm `note` (đã cắt khoảng trắng hai đầu; rỗng thì không gửi `note`). Xong thì đóng tấm, snackbar "Đã lưu nơi này" có Hoàn tác (`DELETE`).
  - Đã lưu, ô ghi chú giữ như cũ: "Đã lưu" · "Chạm để bỏ lưu" ⇒ `DELETE`. Xong thì đóng tấm, snackbar "Đã bỏ lưu" có Hoàn tác (`PUT` kèm ghi chú cũ).
  - Đã lưu, ô ghi chú đã sửa: dòng trở lại "Lưu lại" · "Giữ lại để xem sau" ⇒ `PUT` ghi chú mới (contract: PUT lại thì thay ghi chú). Snackbar "Đã lưu nơi này", không có Hoàn tác.
  - Đang gửi: dòng hành động khoá, có vòng xoay. Lỗi thì tấm vẫn mở, giữ chữ đã gõ, snackbar lỗi (§7).
- **FR-T148-6 — Lưu từ thẻ nơi gần đó.** Mỗi thẻ ở dải "gần đây" có nút dấu trang ở góc trên phải (vùng chạm 48dp): rỗng khi chưa lưu, đặc khi đã lưu. Chạm thì đổi ngay trên màn rồi gọi `PUT` không kèm `note` hoặc `DELETE`; lỗi thì trả lại như cũ. Snackbar "Đã lưu nơi này" hoặc "Đã bỏ lưu", có Hoàn tác; Hoàn tác sau khi bỏ lưu gửi lại ghi chú cũ. Chưa biết trạng thái lưu (đang tải, lỗi) thì nút khoá.

## 4. Giao diện & Trạng thái

Theo export `rd-36-trang-ca-nhan@states.png` (khung RD-36m, 36n) và `rd-06-chi-tiet-dia-diem@states.png` (khung RD-06h, 06d). Token, component lấy theo MASTER (rule 08).

**Màn Đã lưu** (`lib/features/profile/presentation/saved_screen.dart`, giữ khung hiện có: thanh trên "Đã lưu", hàng thẻ gạch chân):

| Trạng thái | Thẻ Địa điểm | Thẻ Lịch trình | Thẻ Bài viết, Sự kiện |
|---|---|---|---|
| Đang tải | `StateView` đang tải | `StateView` đang tải; tải trang sau thì vòng xoay cuối lưới | — |
| Rỗng | "Chưa lưu nơi nào" + câu hướng dẫn + "Mở Khám phá" (chuỗi đã có) | "Chưa lưu lịch trình nào" + câu hướng dẫn + "Mở Khám phá" | Luôn rỗng: "Chưa lưu bài nào", "Chưa lưu sự kiện nào" + câu hướng dẫn + "Mở Khám phá" |
| Lỗi | `StateView` lỗi có "Thử lại" | `StateView` lỗi có "Thử lại"; lỗi ở trang sau thì dòng "Thử lại" cuối lưới, giữ các mục đã có | — |
| Mất mạng | `StateView` mất mạng có "Thử lại" | Như lỗi, chữ mất mạng | — |
| Có dữ liệu | Dòng `.pl36` (khung icon 84×84, tên, địa chỉ, ghi chú, dấu trang đặc) | Ô `.gr36` (lưới 2 cột, tên điểm đến, tên người đăng, dấu trang ở góc) | — |

**RD-06** (`lib/features/place/presentation/place_detail_screen.dart`):
- Nút tròn "+" nổi góc dưới phải, chỉ hiện khi chi tiết nơi đã tải xong. Nhãn cho trình đọc màn hình: "Lưu hoặc thêm vào chuyến đi" (chữ page spec).
- Tấm RD-06h (`save_place_sheet.dart`): tiêu đề "Lưu hoặc thêm", nút đóng; dòng nơi; ô ghi chú có bộ đếm 200; dòng hành động. Trạng thái lưu đang tải ⇒ dòng hành động khoá, có vòng xoay. Lỗi tải trạng thái lưu ⇒ thay dòng hành động bằng "Chưa tải được trạng thái lưu." và nút "Thử lại".
- Thẻ nơi gần đó: thêm nút dấu trang ở góc trên phải khung ảnh, như khung RD-06d.

## 5. Giao diện tích hợp & Dữ liệu

Trích `community-api.md` v0.1.3. Mọi route: Bearer; bọc envelope `{ success, data, pagination? }` (`_conventions.md`).

**`GET /api/app/v1/community/me/saved`** (§2.10)

| Query | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `kind` | enum `SavedKind` | có | `place` · `shared_trip` |
| `limit` | integer | không | 1–50, mặc định 20. App gửi 50 với `place`, 20 với `shared_trip` |
| `offset` | integer | không | ≥ 0 |

Response `200`: `data: SavedItem[]` (lưu gần nhất trước) + `pagination { limit, offset, total }`.

**`PUT /api/app/v1/community/me/saved/places/{placeId}`** (§2.10)

| Body | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `note` | string | không | ≤ 200 ký tự. App cắt khoảng trắng hai đầu; rỗng thì không gửi field |

Response `200`: `SavedItem`.

**`DELETE /api/app/v1/community/me/saved/places/{placeId}`** (§2.10) · Response `200`: `{ isSaved: false }` (Backend thật; contract không ghi rõ cho nơi, xem §11 A3). App không đọc body, chỉ xem `success`.

**`SavedItem`** (§3.9) — App đọc:

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `kind` | `place` · `shared_trip` | — | Chọn nhánh; giá trị lạ ⇒ bỏ mục |
| `savedAt` | ISO UTC | — | Thứ tự |
| `note` | string | ✔ | Chỉ với `place` |
| `place` | `Place` | ✔ | Khác `null` khi `kind = place` |
| `sharedTrip` | `SharedTripSummary` | ✔ | Khác `null` khi `kind = shared_trip`; đọc bằng `SharedTripSummaryDto` có sẵn (TASK-109) |

**`Place`** (`place-api.md` v0.5 §3.1) — App chỉ đọc: `id` (UUIDv7), `type` (enum), `name` (string), `address` (string, null), `category` (enum, null), `diningCategory` (enum, null). Field khác bỏ qua.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách đã lưu nằm trong state của phiên, đóng app là bỏ; nguồn chân lý ở máy chủ.

## 6. Quy tắc nghiệp vụ & Biên

- Máy chủ đã lọc nơi ngừng dùng, chuyến đã về riêng tư, bị gỡ, người đăng chặn mình (AC-KP-59.3). App hiện đúng những gì máy chủ trả.
- `PUT` nơi đã lưu chỉ thay ghi chú; `PUT` không `note` sẽ xoá ghi chú cũ. Vì vậy thẻ nơi gần đó chỉ gọi `PUT` khi nơi chưa lưu; khi chưa biết trạng thái thì khoá nút (FR-T148-6).
- Một nơi chỉ có một lệnh lưu hoặc bỏ lưu đang chạy; chạm thêm trong lúc chờ thì bỏ qua.
- Hoàn tác bỏ lưu gửi lại ghi chú cũ; `savedAt` mới do máy chủ trả, mục có thể lên đầu danh sách.
- Danh sách nơi lật trang tới hết `total`. Không có trần số trang trong v0.1 (§11 A2).
- `PUT`, `DELETE` là thao tác idempotent theo contract nên không gửi `Idempotency-Key` (`_conventions.md` chỉ bắt với POST tạo dữ liệu).
- Ghi chú có thể chứa tên người ("Minh Anh giới thiệu"): không ghi vào log (NFR-02).

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không còn | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Snackbar `messageVi`; bỏ nơi đó khỏi danh sách đã lưu |
| Chuyến không còn hoặc mất quyền | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) | "Không tìm thấy chuyến đi được chia sẻ." · "Shared trip not found." | Theo `toggleSave` của TASK-109: trả lại như cũ, snackbar `communityFailureText` |
| Ghi chú sai (máy chủ vẫn chặn dù App đã giới hạn) | `COMMON_VALIDATION_FAILED` (422) + `fieldErrors.note` | theo máy chủ | Tấm vẫn mở, hiện `messageVi` dưới ô ghi chú |
| `kind`, `limit`, `offset` sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | `StateView` lỗi có Thử lại |
| Chưa đăng ký, phiên hết | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | theo máy chủ | Xử lý chung của `ApiClient` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Danh sách: `StateView` có Thử lại. Lưu, bỏ lưu: trả lại như cũ, snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: không log ghi chú, `placeId` kèm tên nơi.
- NFR-10: đủ 4 trạng thái cho hai thẻ có dữ liệu máy chủ.
- NFR-11 và rule 04: vùng chạm ≥ 48dp cho mọi nút dấu trang, cỡ chữ 130% không vỡ dòng và ô lưới, nhãn cho trình đọc màn hình ("Bỏ lưu {tên}", "Lưu {tên}").

## 9. Acceptance Criteria (EARS)

- **AC-T148-1** — WHEN mở Đã lưu ở thẻ Địa điểm, THE SYSTEM SHALL hiện các nơi máy chủ trả, lưu gần nhất trước, mỗi dòng có tên, địa chỉ hoặc "Địa chỉ: chưa xác định", và ghi chú nếu có (AC-KP-59.1).
- **AC-T148-2** — WHEN chạm dấu trang để bỏ lưu một nơi hay một lịch trình, THE SYSTEM SHALL bỏ mục khỏi danh sách và báo "Đã bỏ lưu" có Hoàn tác; Hoàn tác đưa mục trở lại, với nơi thì kèm ghi chú cũ (AC-KP-59.2).
- **AC-T148-3** — WHEN lưu một nơi từ tấm RD-06h kèm ghi chú, THE SYSTEM SHALL gửi ghi chú đó, báo "Đã lưu nơi này", và nơi hiện ở thẻ Địa điểm với ghi chú (AC-KP-59.1).
- **AC-T148-4** — WHILE nơi đang xem ở RD-06 đã có trong danh sách đã lưu, THE SYSTEM SHALL hiện "Đã lưu" · "Chạm để bỏ lưu" trong tấm RD-06h và dấu trang đặc trên thẻ nơi gần đó trùng nơi.
- **AC-T148-5** — WHEN mở Đã lưu ở thẻ Lịch trình, THE SYSTEM SHALL hiện các lịch trình máy chủ trả; chạm một ô mở RD-10 của chuyến đó.
- **AC-T148-6** — WHEN lưu hoặc bỏ lưu gặp lỗi, THE SYSTEM SHALL trả trạng thái như trước khi chạm và báo lỗi, không mất chữ ghi chú đã gõ.
- **AC-T148-7** — WHEN chọn thẻ Bài viết hoặc Sự kiện, THE SYSTEM SHALL hiện trạng thái rỗng của thẻ đó, không gọi máy chủ.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T148-1 | Repository đọc trang `kind=place` có một mục `address: null`, `note: "Đi buổi sáng"` | Gọi `GET community/me/saved?kind=place&limit=50&offset=0`; mục có tên, địa chỉ `null`, ghi chú "Đi buổi sáng" |
| TC-T148-2 | `total = 60`: trang 1 trả 50 mục, trang 2 trả 10 | Gọi hai lần, `offset` 0 rồi 50; danh sách có 60 nơi |
| TC-T148-3 | Mục `kind` lạ hoặc `place: null` với `kind = place` | Bỏ mục đó, không ném lỗi |
| TC-T148-4 | `savePlace("p1", "  Món nên thử  ")` | Gọi `PUT …/saved/places/p1` body `{ "note": "Món nên thử" }` |
| TC-T148-5 | `savePlace("p1", "   ")` | Body không có field `note` |
| TC-T148-6 | Đã lưu: thẻ Địa điểm có 2 nơi, một nơi `address: null` | Hai dòng; dòng thiếu địa chỉ ghi "Địa chỉ: chưa xác định"; thẻ ghi "Địa điểm 2" |
| TC-T148-7 | Thẻ Địa điểm: máy chủ trả rỗng | "Chưa lưu nơi nào", nút "Mở Khám phá" |
| TC-T148-8 | Thẻ Địa điểm: lỗi máy chủ, chạm "Thử lại", lần sau thành công | Có `StateView` lỗi; sau Thử lại hiện danh sách |
| TC-T148-9 | Thẻ Địa điểm: mất mạng | `StateView` mất mạng có "Thử lại" |
| TC-T148-10 | Bỏ lưu một nơi có ghi chú "A", rồi chạm Hoàn tác | `DELETE` rồi `PUT` body `{ "note": "A" }`; dòng trở lại với ghi chú "A" |
| TC-T148-11 | Bỏ lưu một nơi, `DELETE` trả `NetworkFailure` | Dòng trở lại; snackbar lỗi |
| TC-T148-12 | Thẻ Lịch trình có 1 chuyến "Hội An, Đà Nẵng" của "Thu Hà"; chạm ô | Ô có hai chữ đó; `openSharedTrip` nhận đúng `sharedTripId` |
| TC-T148-13 | Thẻ Lịch trình: bỏ lưu một chuyến | Gọi `toggleSave` của `communityInteractionsProvider`; ô biến mất; snackbar "Đã bỏ lưu" |
| TC-T148-14 | Chọn thẻ Bài viết rồi Sự kiện | "Chưa lưu bài nào", "Chưa lưu sự kiện nào"; repository không nhận lời gọi nào cho hai thẻ này |
| TC-T148-15 | RD-06, nơi chưa lưu: mở tấm, gõ "Ai giới thiệu", chạm "Lưu lại" | `PUT` có `note`; tấm đóng; snackbar "Đã lưu nơi này"; chạm Hoàn tác thì gọi `DELETE` |
| TC-T148-16 | RD-06, nơi đã lưu với ghi chú "A": mở tấm | Ô ghi chú có "A"; dòng "Đã lưu" · "Chạm để bỏ lưu"; sửa thành "B" thì dòng thành "Lưu lại" |
| TC-T148-17 | RD-06 tấm: `PUT` trả `NetworkFailure` | Tấm vẫn mở, ô ghi chú giữ chữ, snackbar lỗi |
| TC-T148-18 | RD-06 tấm: trạng thái lưu tải lỗi | "Chưa tải được trạng thái lưu." và "Thử lại"; không có dòng "Lưu lại" |
| TC-T148-19 | RD-06 thẻ nơi gần đó: chạm dấu trang của nơi chưa lưu | Dấu trang đặc ngay; `PUT` không có `note`; snackbar "Đã lưu nơi này" |
| TC-T148-20 | Lưu nơi ở RD-06 rồi mở Đã lưu trong cùng phiên | Nơi có ở thẻ Địa điểm; không có thêm lời gọi `GET kind=place` |
| TC-T148-21 | Ô ghi chú: dán 250 ký tự | Ô chỉ giữ 200 ký tự |
| TC-T148-22 | Cỡ chữ 130%, thẻ Địa điểm và tấm RD-06h | Không tràn (`tester.takeException()` là `null`) |
| TC-T148-23 | Thẻ Lịch trình: máy chủ trả rỗng | "Chưa lưu lịch trình nào", nút "Mở Khám phá" |
| TC-T148-24 | Thẻ Lịch trình: `total = 25`, trang 1 có 20 mục, trang 2 lỗi mạng; chạm "Thử lại" cuối lưới | Giữ 20 ô; có "Thử lại" cuối lưới; lần sau thành công thì đủ 25 ô |
| TC-T148-25 | RD-06 tấm, nơi chưa lưu: `PUT` trả `404 COMMUNITY_PLACE_NOT_FOUND` | Snackbar "Không tìm thấy địa điểm."; nơi không có trong danh sách đã lưu |

Lớp test: unit và widget, `flutter_test` + `mocktail`. TEST_PLAN chưa có SP-* cho Đã lưu; thêm ca staging khi có tài khoản thử. Ảnh máy thật khung RD-36m, 36n, 06h đặt cạnh export trong PR (rule 08).

## 11. Giả định & Câu hỏi mở

**Sang chốt 28/12/2026** (ghi ở journal):
- **D1** — RD-06 biết nơi đã lưu bằng cách đọc `GET /me/saved?kind=place` vào một provider dùng chung, không xin thêm `isSaved` vào `Place`.
- **D2** — Giữ thẻ Bài viết, Sự kiện, luôn hiện trạng thái rỗng. Khác dòng "chưa có trong contract ⇒ ẩn" ở page spec RD-36 mục dữ liệu thiếu.
- **D3** — Nối cả thẻ Lịch trình trong phiếu này.
- **D4** — Lưu được ở cả tấm RD-06h và nút dấu trang trên thẻ nơi gần đó.

**Giả định:**
- **A1** — Ghi chú tối đa **200** ký tự theo contract §2.10 và Backend (`SavedPlaceService.NOTE_MAX`). Page spec RD-06h ghi 300; cần sửa design spec về 200 (`design(rd-06)`), không chặn phiếu này.
- **A2** — Người dùng lưu không quá vài trăm nơi; lật hết trang khi mở RD-06 lần đầu là chấp nhận được. Nếu thực tế dài hơn thì xin Backend thêm `isSaved` vào `Place` (ESCALATION, chạm contract).
- **A3** — `DELETE …/saved/places/{placeId}` trả `{ isSaved: false }` như Backend thật; contract chỉ ghi rõ cho chuyến. App không đọc body nên không vướng; đề nghị Backend ghi thêm vào contract ở lần bump sau.
- **A4** — Khi nơi đã lưu mà người dùng sửa ghi chú, dòng hành động trở lại "Lưu lại" · "Giữ lại để xem sau" (FR-T148-5). Page spec không tả trường hợp này; chữ dùng lại chữ có sẵn, không đặt chữ mới.
- **A5** — Ô lịch trình không có ảnh vì `SharedTripSummary` không có field ảnh; export RD-36n có ảnh. Có ảnh khi contract có (cùng nhóm B-06).

## 12. Files to Create/Modify

- `lib/core/shared/saved/domain/saved_models.dart` — tạo mới
- `lib/core/shared/saved/domain/saved_repository.dart` — tạo mới
- `lib/core/shared/saved/data/dto/saved_dto.dart` — tạo mới
- `lib/core/shared/saved/data/dto/saved_dto.freezed.dart` — tạo mới (sinh)
- `lib/core/shared/saved/data/dto/saved_dto.g.dart` — tạo mới (sinh)
- `lib/core/shared/saved/data/saved_api.dart` — tạo mới
- `lib/core/shared/saved/data/remote_saved_repository.dart` — tạo mới (gồm mapper)
- `lib/core/shared/saved/state/saved_controller.dart` — tạo mới (gồm `savedRepositoryProvider`, nơi đã lưu, lịch trình đã lưu)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/profile/presentation/saved_screen.dart` — sửa
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/features/place/presentation/widgets/save_place_sheet.dart` — tạo mới
- `lib/features/place/presentation/widgets/nearby_place_strip.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `lib/app/app_state.dart` — sửa (bỏ `saved`, `removeSaved`, `restoreSaved`)
- `lib/core/models/me_content.dart` — sửa (bỏ `SavedKind`, `SavedItem`)
- `test/support/fake_saved_repository.dart` — tạo mới
- `test/core/shared/saved/remote_saved_repository_test.dart` — tạo mới
- `test/core/shared/saved/saved_controller_test.dart` — tạo mới
- `test/features/profile/presentation/saved_screen_test.dart` — tạo mới
- `test/features/place/presentation/save_place_test.dart` — tạo mới
- `test/features/place/presentation/place_detail_screen_test.dart` — sửa (override `savedRepositoryProvider`)
