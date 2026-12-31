# TASK-221: Bản đồ và video ở chuyến được chia sẻ

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file và sửa hai màn; không endpoint mới) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-113 (blocks, đã vào `main`) — đọc chuyến chia sẻ · TASK-086, TASK-087 (blocks, đã vào `main`) — RD-56 · TASK-043, TASK-044 (blocks, đã vào `main`) — RD-15 · `community-api.md` v0.6, `place-api.md` v0.11 (contract, signed)
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: đụng TASK-193 và TASK-201 (`lib/app/community_navigator.dart`). PR travel-connect #334 (TASK-193) và #343 (TASK-194) đang mở cũng sửa file này. Phiếu này chỉ đổi hai hàm `openTripVideo`, `openTripMap`; PR vào sau thì gộp `main`. Đụng thêm ba phiếu phim theo video mẫu, viết cùng ngày: TASK-222 (`film_timeline.dart`, `recap_screen.dart`), TASK-223 (`recap_film.dart`, `recap_screen.dart`), TASK-224 (`film_timeline.dart`, `recap_screen.dart`), đều trong `lib/features/trip_recap/`; phiếu vào sau thì gộp `main` và làm theo §11 A7. `scripts/dashboard/data.mjs` đụng TASK-193, 194, 199, 200, 201, 225: mỗi phiếu chỉ sửa dòng của mình, gộp `main` rồi chạy lại lệnh kiểm của rule 13
**Trạng thái**: Sang chốt cách làm và duyệt phiếu ngày 31/12/2026 (§11 A1). `/task-review` 31/12/2026: NEEDS-FIX ở mục C, F, H. Đã bổ sung §7, §9 (AC-T221-12), §10 (dữ liệu mẫu, TC-T221-19 đến 21), §11 (A6, A7); Sang duyệt phần bổ sung 31/12/2026. Lượt hai, soát độc lập 31/12/2026: NEEDS-FIX ở mục F, G. Đã bổ sung §4, §6 luật 1, §10 (cách chạy, TC-T221-22 đến 27), §11 (A7, A8), §12. Soát lại mục F, G 31/12/2026: PASS. Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Ở RD-10, hai nút "Video" và "Bản đồ" đang mở màn giữ chỗ. Phiếu này cho hai nút mở phim Nhìn lại chuyến đi (RD-15) và bản đồ chuyến đi (RD-56) theo lịch đang xem, để người xem hình dung chuyến trước khi bấm "Dùng lịch này".

Máy chủ trả cho người xem tên, giờ, toạ độ từng nơi nhưng không trả đường đi giữa các nơi. Vì vậy bản đồ có ghim, phim có La Cà đi qua từng nơi, chưa có nét vẽ tuyến.

**Ngoài phạm vi:**
- Tuyến đường, phương tiện, thời gian và quãng đường giữa các nơi: chờ Backend (§11 Q1).
- "Xuất video" chuyến của người khác (§11 A2).
- Nút "Chỉ đường" ở RD-56: giữ như hiện nay.
- "Mở lịch trình", "Chia sẻ", ba chấm ở bài của mình.
- Bố cục RD-10.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-64 (AC-KP-64.1) · FR-LT-35 (AC-LT-35.1 đến 35.4; nguồn có RD-10e) · FR-CD-51 (AC-CD-51.1, 51.2) · R-08.7. Hai chỗ làm khác PRD: §11 A6 |
| Feature List | F-64 · F-35 · F-51 |
| Userflow | UF-08 |
| Design | `afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md`, `rd-56-ban-do-chuyen-di.md`, `rd-15-nhin-lai-chuyen-di.md` (cả ba có dòng ⟨Δ 31/12 TASK-221⟩) · export `rd-10-chuyen-duoc-chia-se@states.png` (khung 10e), `rd-56-ban-do-chuyen-di.png`, `rd-15-nhin-lai-chuyen-di.png` |
| Contract | `community-api.md` v0.6 §2.6, §3.4 · `place-api.md` v0.11 §2.2, §3.1. Không đổi |
| ADR | ADR-E05 · ADR-E07 |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T221-1 — Đọc thêm dữ liệu nơi.** Từ chuyến chia sẻ, app đọc thêm toạ độ, địa chỉ, điểm đánh giá, số lượt đánh giá của từng nơi và điểm đến của từng ngày (§5).
- **FR-T221-2 — Bản đồ.** Bấm "Bản đồ" ở RD-10 thì mở RD-56 với lịch đang xem: ghim đánh số, chọn từng ngày hoặc "Tất cả", thẻ nơi, danh sách nơi. "Xem chi tiết" mở RD-06.
- **FR-T221-3 — Ngày đi bị ẩn.** Người đăng không cho xem ngày đi thì RD-56 ghi "Ngày 1", "Ngày 2" ở mọi chỗ có ngày.
- **FR-T221-4 — Video.** Bấm "Video" ở RD-10 thì mở RD-15 với lịch đang xem: tự phát, tạm dừng, kéo thanh thời gian, chọn tốc độ và ngày. Không có "Xuất video".
- **FR-T221-5 — Phần thiếu.** Không vẽ tuyến giả. Không nơi nào có vị trí thì báo rõ và không mời sửa lịch, vì đây là lịch của người khác.
- **FR-T221-6 — Chuyến không còn xem được.** Đóng màn, về RD-10 và báo.

## 4. Giao diện & Trạng thái

**RD-56 mở từ RD-10**

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Bản đồ nền, tấm dưới ở trạng thái đang tải. Thanh trên ghi "Chuyến được chia sẻ" |
| Có dữ liệu | Thanh trên ghi tên chuyến như RD-10. Mở ngày đầu tiên có nơi, chọn nơi đầu |
| Hàng ngày | Có ngày đi: "Tất cả", "10 thg 1"… Ẩn ngày đi: "Tất cả", "Ngày 1", "Ngày 2"… |
| Thẻ nơi, thẻ nổi, tiêu đề ngày trong danh sách | Có ngày đi: như RD-56. Ẩn ngày đi: "Ngày {n}", bỏ thứ và ngày; thẻ nơi vẫn kèm giờ như RD-56 ("Ngày 1 · 08:00") |
| Giữa hai nơi trong danh sách | "Không có dữ liệu tuyến đường" |
| Có nơi không định vị được | Như RD-56e. Chạm dòng thì mở RD-06 |
| Ngày không có hoạt động | "Ngày này chưa có hoạt động." |
| Rỗng: phần đang xem (một ngày hoặc cả chuyến) không nơi nào có vị trí | "Chưa có địa điểm nào định vị được trên bản đồ.", danh sách, "Xem dạng danh sách" (về RD-10) |
| Rỗng: chuyến không còn lịch trình | Câu trên và "Xem dạng danh sách", không có hàng ngày |
| Lỗi · mất mạng | Như RD-56, có "Thử lại" |

**RD-15 mở từ RD-10**

| Trạng thái | Hiển thị |
|---|---|
| Đang tải · lỗi · mất mạng | Như RD-15, có "Thử lại" khi lỗi và mất mạng |
| Có dữ liệu | Như RD-15, bỏ nút "Xuất video". Thẻ góc trên: "Ngày {n}" và tên điểm đến của ngày |
| Đang đi giữa hai nơi | Nhãn "Di chuyển" và "Đang đến", không có nét tuyến |
| Rỗng: không nơi nào có vị trí, hoặc chuyến không còn lịch trình | La Cà suy nghĩ, "Chưa có gì để nhìn lại", "Chưa có địa điểm nào định vị được trên bản đồ." Không có nút "Mở lịch trình", "Tuỳ chọn phim", thanh điều khiển |
| Giảm chuyển động | Không tự phát, chờ bấm "Phát" |
| Bản đồ nền lỗi | Như TASK-043 AC-9 |

Mọi chữ trên đã có trong app, không thêm chuỗi mới.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/community/shared-trips/{sharedTripId}` (đã dùng ở TASK-113), response `{ success, data: SharedTrip }`. Request không có query, không có body.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `destinations[]` | `{ id, name }` | — | Tên chuyến; tên điểm đến của ngày (đã đọc) |
| `itinerary` | object | ✔ | `null` là chuyến không còn lịch trình (đã đọc) |
| `itinerary.days[].date` | `YYYY-MM-DD` | ✔ | `null` khi người đăng ẩn ngày đi (đã đọc) |
| `itinerary.days[].destinationId` | UUID | — | **Đọc thêm.** Tên điểm đến trong phim |
| `…activities[].startTime`, `endTime` | `HH:mm` | — | Giờ (đã đọc) |
| `…activities[].place.id`, `name`, `type`, `category` | | `category` ✔ | Mã nơi, tên, loại (đã đọc) |
| `…activities[].place.coordinates` | `{ lat, lng }` | ✔ | **Đọc thêm.** Ghim; `null` là không định vị được |
| `…activities[].place.address` | string | ✔ | **Đọc thêm.** Thiếu thì "Địa chỉ: chưa xác định" |
| `…activities[].place.rating`, `ratingCount` | number, integer | ✔ | **Đọc thêm.** Thiếu thì "Đánh giá: chưa xác định" |

`GET /api/app/v1/place/places/{placeId}`: dải ảnh ở thẻ nơi của RD-56, dùng nguyên phần của TASK-145.

Không gọi `GET /routing/trips/{tripId}/itinerary/map` và `GET /itinerary/trips/{tripId}/itinerary`: hai route này chỉ trả chuyến mà tài khoản có quyền đọc, và người xem không có `tripId`.

## 5b. Data model & Migration

n/a: không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. **Số thứ tự** theo đúng thứ tự RD-10 đang hiện, đánh lại từ 1 mỗi ngày, tính cả nơi không có vị trí. Một nơi có mặt hai lần trong chuyến là hai điểm dừng, mỗi điểm một ghim. Contract không có mã cho từng hoạt động, nên app tự ghép mã điểm dừng từ số ngày và thứ tự trong ngày, không dùng mã nơi.
2. **Vị trí dùng được** khi có đủ `lat` và `lng` là số, `lat` từ −90 tới 90, `lng` từ −180 tới 180. Không đạt thì coi là không định vị được. `address`, `rating`, `ratingCount` sai kiểu thì coi là thiếu. Một field sai không được làm hỏng cả chuyến, kể cả RD-10.
3. **Không có tuyến:** không nối đường thẳng, không tự tính phút hay quãng đường. Trong phim, camera và La Cà vẫn chuyển từ nơi này sang nơi kia như TASK-043 làm với đoạn thiếu tuyến.
4. **Đồng hồ trong phim khi đang đi:** chạy từ giờ kết thúc nơi trước (thiếu thì giờ bắt đầu) tới giờ bắt đầu nơi sau, vì hai giờ này có thật trong lịch. Nơi sau bắt đầu sớm hơn hoặc thiếu giờ thì đứng ở giờ rời nơi trước. Luật này chỉ cho phim của chuyến chia sẻ; phim của chuyến mình giữ như TASK-043.
5. **Loại nơi ở RD-56:** `dining` là "Ăn uống", `lodging` là "Chỗ ở", `attraction` là "Điểm đến", giá trị khác là "chưa xác định".
6. **Tên điểm đến trong phim:** theo `destinationId` của ngày; không khớp thì tên chuyến; không có nữa thì "chưa xác định".
7. **Mỗi lần mở thì tải lại chuyến,** không dùng bản RD-10 đang giữ, vì người đăng có thể vừa đổi lịch hoặc ngừng chia sẻ.
8. **Bài của mình** đi cùng đường, nên thấy đúng những gì người khác thấy (page spec RD-10).
9. **Nơi tự thêm** không có trong dữ liệu máy chủ trả (`community-api.md` §3.4), app không suy ra và không nhắc tới.
10. **Điều hướng:** quay lại từ RD-06 về đúng bản đồ, giữ ngày và nơi đang chọn. Quay lại từ RD-56, RD-15 về RD-10, giữ vị trí cuộn.
11. **Quyền riêng tư:** không xin quyền vị trí; không log toạ độ, tên nơi (NFR-02).

## 7. Xử lý lỗi

| Mã | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Đóng màn, về RD-10, snackbar câu của máy chủ; không có câu thì "Chuyến này không còn được chia sẻ" |
| `PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Ẩn dải ảnh như TASK-145, không báo |
| Lỗi 5xx, thân sai dạng | — | — | — | Trạng thái lỗi, "Thử lại" |
| Mất mạng | — | — | — | Trạng thái mất mạng, "Thử lại" |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Như dưới bảng |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. | Như dưới bảng |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. | Như dưới bảng |
| `AUTH_SESSION_REVOKED` | 401 | Bạn đã đăng xuất. Vui lòng đăng nhập lại. | You have signed out. Please sign in again. | Như dưới bảng |
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | Như dưới bảng |

Lỗi phiên (năm mã cuối, `account-api.md` §4.1): khi đọc chuyến thì hiện trạng thái lỗi có "Thử lại" như RD-56, RD-15 hiện nay; màn không tự đóng, không báo chuyến ngừng chia sẻ. Đưa về đăng nhập do `app.dart` lo ở lần đọc lại tài khoản. Khi đọc ảnh nơi thì ẩn dải ảnh như TASK-145.

## 8. NFR liên quan

NFR-02 · NFR-10 (đủ 4 trạng thái) · NFR-11 (vùng chạm 48dp, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T221-1** — WHEN người dùng bấm "Bản đồ" ở RD-10, THE SYSTEM SHALL mở RD-56 với ghim của mọi nơi có vị trí trong ngày đầu tiên có nơi, đánh số theo thứ tự của RD-10.
- **AC-T221-2** — WHERE người đăng ẩn ngày đi, THE SYSTEM SHALL ghi "Ngày {n}" ở hàng ngày, thẻ nơi, thẻ nổi và danh sách, và không hiện ngày tháng nào.
- **AC-T221-3** — THE SYSTEM SHALL không vẽ đường nối giữa các nơi, và ghi "Không có dữ liệu tuyến đường" giữa hai nơi trong danh sách của RD-56.
- **AC-T221-4** — WHEN người dùng bấm "Xem chi tiết", hoặc chạm một dòng ở mục "Không định vị được", THE SYSTEM SHALL mở RD-06 của nơi đó; quay lại thì về đúng bản đồ đang xem.
- **AC-T221-5** — WHEN người dùng bấm "Video" ở RD-10, THE SYSTEM SHALL mở RD-15 và tự phát phim đi qua các nơi có vị trí theo thứ tự lịch, trừ khi máy bật giảm chuyển động.
- **AC-T221-6** — WHILE RD-15 mở từ RD-10, THE SYSTEM SHALL không hiện nút "Xuất video", kể cả với bài của mình.
- **AC-T221-7** — IF không nơi nào có vị trí, hoặc chuyến không còn lịch trình, THEN THE SYSTEM SHALL hiện trạng thái rỗng ở §4 và không hiện nút "Mở lịch trình".
- **AC-T221-8** — IF máy chủ trả `COMMUNITY_SHARED_TRIP_NOT_FOUND`, THEN THE SYSTEM SHALL đóng RD-56 hoặc RD-15 và báo theo §7.
- **AC-T221-9** — IF tải lỗi hoặc mất mạng, THEN THE SYSTEM SHALL hiện trạng thái tương ứng có "Thử lại"; WHEN bấm "Thử lại", THE SYSTEM SHALL tải lại chuyến.
- **AC-T221-10** — THE SYSTEM SHALL giữ nguyên RD-56 và RD-15 của chuyến mình: tuyến, ngày tháng, "Xuất video", "Mở lịch trình".
- **AC-T221-11** — IF vị trí, địa chỉ hoặc điểm đánh giá của một nơi sai dạng, THEN THE SYSTEM SHALL coi phần đó là thiếu và vẫn hiện cả chuyến.
- **AC-T221-12** — IF máy chủ trả lỗi phiên (`AUTH_*`, `ACCOUNT_NOT_REGISTERED`) khi đọc chuyến, THEN THE SYSTEM SHALL hiện trạng thái lỗi có "Thử lại", không đóng màn và không báo chuyến ngừng chia sẻ.

## 10. Test Cases

Bản đồ thay bằng `test/support/recording_app_map.dart`; repository giả chỉ nằm trong `test/`.

**Dữ liệu của TC-T221-3 và TC-T221-5.** Chuyến có hai điểm đến: `d1` "Đà Nẵng", `d2` "Hội An", nên tên chuyến là "Đà Nẵng, Hội An", khác tên điểm đến của từng ngày.

| Ngày | `destinationId` | Nơi, theo thứ tự |
|---|---|---|
| 1 | `d1` | 1: `type` `attraction`, `category` `beach`, có vị trí · 2: `type` `dining`, không có vị trí · 3: `type` `lodging`, có vị trí |
| 2 (chỉ TC-T221-5) | `d2` | Một nơi, không có vị trí |
| 3 (chỉ TC-T221-5) | `d9`, không có trong `destinations` | Một nơi, có vị trí |

"Loại lạ" ở TC-T221-3 là lượt kiểm thứ hai: cùng chuyến, đổi `type` của nơi 3 thành `spa`.

**Dữ liệu của TC-T221-9.** Trước khi mở RD-06, chọn ngày 2 và một nơi không phải nơi đầu, để thấy được lựa chọn có giữ hay không.

**Dữ liệu của TC-T221-15 và TC-T221-22.** Dùng repository giả trong `test/` có toạ độ. Không dùng `MockCommunityRepository`: dữ liệu ở đó không có toạ độ nên phim luôn rỗng, "Xuất video" vắng dù mã sai.

**Cách chạy TC-T221-18.** Đọc bảng tin `for_you` với `limit` 20 (`community-api.md` §2.7), chỉ lấy mục có `kind` là `shared_trip`, mở lần lượt và dừng ở chuyến đầu tiên có nơi có vị trí. "Trong Việt Nam" là `lat` từ 6 tới 24, `lng` từ 102 tới 118. Không chuyến nào còn hoạt động trong lịch thì bỏ qua; có chuyến còn hoạt động mà không nơi nào có vị trí thì đỏ. TC-T113-12 trong cùng file đang lấy mục đầu của bảng tin, gặp bài check-in thì lỗi: đổi sang lấy mục `shared_trip` đầu tiên, không có thì bỏ qua, giữ nguyên kỳ vọng.

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T221-1 | Repository: nơi có `coordinates` 16.118, 108.278, `address` "Sơn Trà, Đà Nẵng", `rating` 4.6, `ratingCount` 120; ngày có `destinationId` `d1` | Đọc đúng từng giá trị |
| TC-T221-2 | Repository: `coordinates` `null`; thiếu `lng`; `lat` là chuỗi; `lat` 95; `address` toàn khoảng trắng; `rating` là chuỗi | Phần đó là thiếu; chuyến vẫn tải được, đủ số nơi và tên |
| TC-T221-3 | Dữ liệu bản đồ: ngày 1 có 3 nơi, nơi thứ hai không có vị trí; loại `beach`, `dining`, `lodging`, loại lạ | Số 1, 2, 3; nơi 2 không có vị trí; không có chặng; "Điểm đến", "Ăn uống", "Chỗ ở", "chưa xác định" |
| TC-T221-4 | Dữ liệu bản đồ: cùng một nơi ở ngày 1 và ngày 2, và hai lần trong ngày 1 | Ba điểm dừng riêng, chọn điểm này không chọn điểm kia |
| TC-T221-5 | Dữ liệu phim: chuyến của TC-T221-3, thêm ngày 2 không nơi nào có vị trí, ngày 3 có `destinationId` lạ | Ngày 1 còn nơi 1 và 3; không có ngày 2; không có tuyến, phương tiện, quãng đường; tên ngày 1 là "Đà Nẵng", ngày 3 là tên chuyến |
| TC-T221-6 | Đồng hồ phim ở giữa đoạn đi: rời 10:00, tới 11:00; rời 10:00, tới 09:50; nơi trước chỉ có giờ bắt đầu 09:00, tới 11:00 | 10:30; 10:00; 10:00 |
| TC-T221-7 | Widget RD-56: chuyến 2 ngày có ngày đi 10/01/2027 | Đang tải rồi có ghim "1", "2"; không có tuyến; thanh trên "Đà Nẵng"; hàng ngày "Tất cả", "10 thg 1", "11 thg 1"; danh sách có "Không có dữ liệu tuyến đường" |
| TC-T221-8 | Widget RD-56: cùng chuyến, `date` `null` | "Tất cả", "Ngày 1", "Ngày 2"; thẻ nơi "Ngày 1 · 08:00"; chọn "Ngày 2" thì ghim đổi sang ngày 2; "Tất cả" có số "2·1" |
| TC-T221-9 | Widget RD-56: bấm "Xem chi tiết"; chạm dòng "Không định vị được" | Mở RD-06 đúng `placeId`, tên; quay lại còn ngày và nơi đang chọn |
| TC-T221-10 | Widget RD-56: lỗi 500 rồi "Thử lại"; mất mạng rồi "Thử lại"; không nơi nào có vị trí; `itinerary` `null` | Hai lần tải lại; hai trạng thái rỗng đúng §4, "Xem dạng danh sách" về màn trước |
| TC-T221-11 | Widget RD-56 và RD-15: 404 có `messageVi`; 404 không có `messageVi` | Đóng màn; "Không tìm thấy chuyến đi được chia sẻ."; "Chuyến này không còn được chia sẻ" |
| TC-T221-12 | Widget RD-15: có dữ liệu; máy bật giảm chuyển động | Tự phát, "Ngày 1", "Đà Nẵng", không có "Xuất video", "Tuỳ chọn phim" có tốc độ và từng ngày; không tự phát |
| TC-T221-13 | Widget RD-15: giữa đoạn đi | "Di chuyển", "Đang đến"; lớp phim không có tuyến để vẽ |
| TC-T221-14 | Widget RD-15: đang tải; lỗi; mất mạng; không nơi nào có vị trí; `itinerary` `null` | Đủ trạng thái; hai ca rỗng không có "Mở lịch trình", "Tuỳ chọn phim", thanh điều khiển |
| TC-T221-15 | Đường đi thật của app: từ RD-10 bấm "Bản đồ", quay lại, bấm "Video"; làm lại với `isMine = true` | Mở RD-56, RD-15, không còn màn giữ chỗ; không gọi `/routing/trips/…`, `/itinerary/trips/…`; bài của mình cũng không có "Xuất video" |
| TC-T221-16 | Khung 360×640, chữ 130%, ẩn ngày đi, cả hai màn | Không tràn; nút cao từ 48 |
| TC-T221-17 | Test cũ của RD-56, RD-15, RD-10 | Xanh, không đổi giá trị kỳ vọng nào |
| TC-T221-18 | Staging thật: mở một chuyến từ bảng tin | Có ít nhất một nơi có vị trí nằm trong Việt Nam. Thiếu token thì tự bỏ qua |
| TC-T221-19 | Widget RD-56: chuyến 2 ngày, `date` `null`; xem thẻ nổi của nơi đang chọn; chọn "Tất cả" rồi mở danh sách | Dòng ngày của thẻ nổi là "Ngày 1"; danh sách có tiêu đề "Ngày 1", "Ngày 2"; cả màn không có chữ nào chứa "thg" hay tên thứ ("Th 2" đến "Th 7", "CN") |
| TC-T221-20 | Widget RD-15: lỗi 500 rồi "Thử lại"; mất mạng rồi "Thử lại"; lần tải sau thành công | Mỗi lần bấm tải lại chuyến đúng một lần; phim hiện ra |
| TC-T221-21 | Widget RD-56 và RD-15: 401 `AUTH_TOKEN_EXPIRED`; 403 `ACCOUNT_NOT_REGISTERED` | Trạng thái lỗi có "Thử lại"; màn còn mở; không có snackbar |
| TC-T221-22 | Như TC-T221-15, bản đồ đã sẵn sàng, chuyến có hai nơi có vị trí trong một ngày; một lượt `isMine = false`, một lượt `isMine = true` | Cả hai lượt: phim đang phát, có nút "Tạm dừng", không có "Xuất video"; bấm "Bản đồ" và bấm "Video" mỗi lần đọc chuyến thêm đúng một lượt |
| TC-T221-23 | Widget RD-56: `date` `null`, hai ngày đều có nơi; lúc mở màn; chọn "Ngày 2"; chọn "Tất cả" | Mỗi lúc đúng một tab được chọn, lần lượt "Ngày 1", "Ngày 2", "Tất cả" |
| TC-T221-24 | Widget RD-56: `date` `null`, ngày 1 không có hoạt động, ngày 2 có một nơi có vị trí; mở màn; chạm "Ngày 1" | Mở ở "Ngày 2", có ghim "1"; sau khi chạm thì hiện "Ngày này chưa có hoạt động.", không có ghim |
| TC-T221-25 | Widget RD-15: không nơi nào có vị trí; `itinerary` `null` | Cả hai có "Chưa có gì để nhìn lại", "Chưa có địa điểm nào định vị được trên bản đồ."; không có "Thêm vài địa điểm có vị trí vào lịch trình để La Cà cùng bạn đi lại chuyến này nhé." |
| TC-T221-26 | Widget RD-15: có nơi có vị trí, `destinations` rỗng | Thẻ góc trên ghi "chưa xác định", không để trống |
| TC-T221-27 | Widget RD-56 đang tải; widget RD-15 khi khoá bản đồ bị từ chối | RD-56: thanh trên "Chuyến được chia sẻ", không có hàng ngày. RD-15: "Không tải được bản đồ.", không có lớp phim, không tự phát; bấm "Phát" thì thẻ nơi vẫn đổi theo phim |

Không gọi AI, không cần eval case. **Map TEST_PLAN:** SP-66.

## 11. Giả định & Câu hỏi mở

- A1: Sang chốt 31/12/2026 "đồng ý, làm ngay chưa cần đường đi, viết phiếu đi", gồm cả bản mô tả đi kèm: ghim không có tuyến, "Ngày 1" khi ẩn ngày đi, "Xem chi tiết" mở RD-06, không có "Xuất video", rỗng không mời "Mở lịch trình", bài của mình thấy như người khác.
- A2: không có "Xuất video" vì đây là chuyến của người khác, và điều khoản Vietmap về hình bản đồ trong video chia sẻ còn mở (B-44).
- A3: chỗ thiếu tuyến ghi "Không có dữ liệu tuyến đường", đúng chữ của page spec RD-56 và app, thay cho "chưa xác định" trong bản mô tả đã chốt.
- A4: toạ độ có trong contract và trong mã Backend trên `main` ngày 31/12/2026. Chưa gọi thử staging; TC-T221-18 kiểm việc này.
- A5: camera đi theo đường thẳng giữa hai nơi là chuyển cảnh, không phải tuyến, nên không vẽ (như TASK-043 AC-5).
- A6: hai chỗ làm khác PRD v0.10, theo A1, chỉ áp cho chuyến được chia sẻ; chuyến của mình vẫn đúng PRD. (1) AC-LT-35.1 có "tuyến nối hai nơi liền nhau": ở đây chưa có tuyến, chờ Q1. (2) AC-CD-51.1 báo "Mở tab Lịch trình để thêm địa điểm có vị trí.": ở đây ghi "Chưa có địa điểm nào định vị được trên bản đồ.". PRD cần thêm hai ngoại lệ này, chờ Sang duyệt câu chữ; không chặn phiếu.
- A7: TASK-222, 223, 224 vào `main` trước thì phiếu này làm thêm khi gộp: ẩn tên và ảnh của người đang xem trong phim (TASK-224 A2); đọc thêm `coverPhoto` của nơi (`place-api.md` §3.1) và dùng luật ảnh của TASK-223 §6 (TASK-223 A4); bìa phim lấy tên chuyến, ngày đi, ngày về, số ngày, điểm đến đầu tiên từ `SharedTrip` vì không có `TripSummary`. Phiếu này vào trước thì TASK-223, 224 làm các việc đó; riêng phần bìa TASK-224 chưa ghi, cần bổ sung vào phiếu đó.
- A8: chú thích ở `lib/core/shared/community/domain/community_navigator.dart` còn ghi RD-15, RD-56 là màn chờ. Chỉ là chú thích, không ảnh hưởng hành vi; phiếu này không sửa vì §12 đã đủ 24 file. Phiếu sau nào chạm file đó thì sửa luôn.
- Q1 (Backend): cần tuyến, phương tiện, thời gian, quãng đường giữa các nơi trong `SharedTrip`. Handoff ở travel-connect `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`, chờ Sang duyệt. Khi có thì nối bằng phiếu riêng, không chặn phiếu này.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/dto/community_dto.dart` — sửa
- `lib/core/shared/community/data/dto/community_dto.freezed.dart` — sửa (sinh ra)
- `lib/core/shared/community/data/dto/community_dto.g.dart` — sửa (sinh ra)
- `lib/core/shared/community/domain/community_models.dart` — sửa
- `lib/core/shared/community/data/remote_shared_trip_repository.dart` — sửa
- `lib/app/community_navigator.dart` — sửa (hai nút mở màn thật)
- `lib/features/map/domain/trip_map.dart` — sửa (ngày đi có thể vắng)
- `lib/features/map/data/shared_trip_map_repository.dart` — tạo mới (dựng từ cổng chuyến chia sẻ ở `core`)
- `lib/features/map/data/trip_map_repository_provider.dart` — sửa
- `lib/features/map/state/trip_map_controller.dart` — sửa
- `lib/features/map/presentation/trip_map_screen.dart` — sửa
- `lib/features/map/presentation/trip_map_sheet.dart` — sửa (nhãn ngày)
- `lib/features/trip_recap/domain/recap_film.dart` — sửa
- `lib/features/trip_recap/domain/film_timeline.dart` — sửa (đồng hồ, §6 luật 4)
- `lib/features/trip_recap/data/shared_trip_recap_repository.dart` — tạo mới
- `lib/features/trip_recap/state/recap_controller.dart` — sửa
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa
- `test/core/shared/community/remote_shared_trip_repository_test.dart` — sửa
- `test/features/map/shared_trip_map_test.dart` — tạo mới
- `test/features/trip_recap/shared_trip_recap_test.dart` — tạo mới
- `test/app/community_navigator_test.dart` — sửa
- `test/staging/community_shared_trip_staging_test.dart` — sửa
- `scripts/dashboard/data.mjs` — sửa (rule 13: RD-10, RD-15, RD-56)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13: F-64, F-35, F-51)
