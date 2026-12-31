# TASK-235: Dán link chia sẻ để mở chuyến, gộp với ô nhập mã tham gia (RD-11, RD-13k)

**Complexity**: S (công ~5h; quy trình cỡ L theo rule 11 vì ô nhập và nhật ký gỡ lỗi có thể chứa token của link) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-195 (blocks, đã vào `main`) — khung app mở chuyến từ token, màn mở link, `resolveLink` · TASK-233 (blocks, đã vào `main`) — màn nhập mã RD-13k · `community-api.md` v0.6 §2.6, §3.12 (contract, đã ký, staging có route)
**Parallel**: no — `task-collision.sh` ngày 01/01/2027, chỉ kể phiếu chưa có mã trong `main`: `lib/features/trips/presentation/trips_screen.dart` (TASK-035), `lib/core/debug_log/logger/debug_log_redactor.dart` (TASK-175, bản ở travel-spec #315), `test/core/debug_log/logger/debug_log_redactor_test.dart` (TASK-162, TASK-175; PR travel-connect #396, #397 đang mở), `lib/core/l10n/arb/app_vi.arb` và 2 file sinh (TASK-035, 036, 038, 039, 107, 162, 165, 197; PR #396 đang mở). Không phiếu nào trong số này sửa màn nhập mã hay phần mở link. PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang chốt bố cục trên hình phác 01/01/2027 (§11 A1). `/task-review` ngày 01/01/2027: lượt 1 NEEDS-FIX, đã sửa; lượt 2 (bản `367ffbc`) PASS, bốn góp ý không chặn đã sửa vào phiếu.

## 1. Mục đích & Phạm vi

Người nhận link chia sẻ mở chuyến bằng nút "Mở app" trên trang chờ (TASK-195). Trình duyệt nằm trong Zalo, Messenger có thể chặn nút này. Phiếu này cho lối dự phòng: sao chép link, vào Chuyến đi của tôi, dán vào app. Chỗ dán là chính ô nhập mã tham gia đã có, để không thêm màn và không thêm dòng menu.

**Trong phạm vi**
- Màn nhập mã (RD-13k) nhận cả mã tham gia và link chia sẻ chuyến, tự nhận ra loại nào.
- Mở chuyến bằng đúng luồng của TASK-195.
- Lối vào ở RD-11: đổi chữ trong menu nút cộng, thêm một nút chữ khi chưa có chuyến nào.
- Che link chia sẻ trong nhật ký gỡ lỗi khi link nằm trong chữ tự do.

**Ngoài phạm vi**
- Gõ tay cả link: ô chỉ nhận link khi dán (§6 luật 5).
- Tự đọc bộ nhớ tạm khi mở app hoặc mở màn: app chỉ đọc khi người dùng bấm "Dán".
- Mở app bằng link mời `/j/{mã}`: chưa có phiếu (TASK-233 §1). Dán link mời thì vẫn lấy ra mã như hiện nay.
- Trang chờ, tên miền prod của link: việc của Backend và Sang (B-42).
- Chữ ở nút giữa ("Tham gia chuyến đi") và ở RD-05 ("Nhập mã chuyến đi"): giữ nguyên, vẫn mở màn này.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-48: AC-CD-48.2 (link cũ không mở được), AC-CD-48.6 (trong app mới xem được chuyến) · FR-KP-64: AC-KP-64.1 · FR-CD-45: AC-CD-45.4 (nhập mã, giữ nguyên) · R-08.3, R-08.4 |
| Feature List | F-48, F-64 |
| Userflow | UF-08 |
| Quyết định | Sang chốt 30/12/2026: ô dán link đặt ở RD-11 (TASK-195 §11 Q1) · Sang chốt 01/01/2027: gộp một ô, thêm nút chữ ở màn rỗng |
| Design | `afp-design/app/pages/rd-13-di-cung-nhau.md` khung RD-13k · `rd-11-chuyen-di-cua-toi.md` menu nút cộng, RD-11b · `rd-10-chuyen-duoc-chia-se.md` trạng thái "Mở từ link" · `rd-31-thong-tin-chuyen.md` khung RD-31n (bốn trang sửa cùng PR phiếu) · export `rd-13-di-cung-nhau@states.png`, `rd-11-chuyen-di-cua-toi@states.png` (chữ còn theo bản cũ, §11 A3) |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.6 §2.6, §3.12, §4 · `registry.md`. Không đổi |
| ADR | ADR-E01 (không App Links) · ADR-E07 |
| NFR | NFR-02 · NFR-10 · NFR-12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T235-1 — Một ô, hai loại.** Ô ở RD-13k nhận mã tham gia 6 ký tự hoặc link chia sẻ chuyến. Nút dưới ô đổi theo nội dung: "Gửi yêu cầu" cho mã, "Mở chuyến" cho link.
- **FR-T235-2 — Lấy link trong phần dán.** Nút "Dán" và lệnh dán của bàn phím đều nhận link nằm giữa một tin nhắn, chỉ giữ lại link. Có link chuyến thì ưu tiên link. Không có thì nút "Dán" tìm mã theo §6 luật 3, lệnh dán của bàn phím theo §6 luật 6.
- **FR-T235-3 — Mở chuyến.** "Mở chuyến" giao token cho khung app mở như khi bấm "Mở app" ở trang chờ: cùng màn đang tải, link hỏng, lỗi, mất mạng, cùng cách giữ link khi hết phiên. Không gọi API ở màn dán.
- **FR-T235-4 — Dán không ra gì.** Bấm "Dán" mà phần vừa sao chép không có mã và không có link chuyến thì báo dưới ô, giữ nguyên nội dung đang có. Chữ trong một link khác không được coi là mã.
- **FR-T235-5 — Lối vào ở RD-11.** Dòng "Nhập mã tham gia" ở menu nút cộng đổi thành "Nhập mã hoặc dán link". Khi chưa có chuyến nào, thêm nút chữ cùng tên dưới "Tự điền thông tin". Quay lại RD-11 thì đọc lại danh sách chuyến và yêu cầu đang chờ.
- **FR-T235-6 — Che link trong nhật ký.** Nhật ký gỡ lỗi thay token sau `/s/` bằng `***` ở mọi dạng: `https://…/s/{linkToken}`, `travelconnect://s/{linkToken}`, `intent://s/{linkToken}`.

## 4. Giao diện & Trạng thái

**Màn "Mở bằng mã hoặc link" (RD-13k)**: thanh trên có nút quay lại; "Nhập mã tham gia, hoặc dán link chuyến đi bạn được gửi."; ô "Mã hoặc link" (gợi ý "Mã 6 ký tự hoặc link"), nút biểu tượng "Dán" trong ô; một nút chính.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Ô trống | "Tiếp tục" mờ | Gõ mã, "Dán" |
| Đang gõ mã, chưa đủ 6 ký tự | "Gửi yêu cầu" mờ | Gõ tiếp |
| Đủ mã | "Gửi yêu cầu" sáng, phần sau như TASK-233 §4 | "Gửi yêu cầu" |
| Có link chuyến | Link một dòng, chữ cỡ thường, giữ nguyên hoa thường; "Mở chuyến" sáng | "Mở chuyến" |
| Dán không ra gì | Dưới ô: "Không thấy mã hoặc link chuyến đi trong phần vừa dán." | Sao chép lại, "Dán"; sửa ô thì câu báo mất |

Bấm "Mở chuyến" thì màn của TASK-195 hiện lên trên, đủ bốn trạng thái ở `rd-10-chuyen-duoc-chia-se.md`: đang tải; rỗng là "Link cũ không mở được nữa" kèm "Đóng"; lỗi và mất mạng có "Thử lại". Quay lại hoặc "Đóng" thì về ô dán, link còn nguyên để dán link khác đè lên.

**RD-11**
- Menu nút cộng vẫn ba dòng: "Kể cho AI", "Tự điền thông tin", "Nhập mã hoặc dán link".
- Chưa có chuyến nào (RD-11b): "Lên lịch với AI", "Tự điền thông tin", "Nhập mã hoặc dán link".
- Đang tải, lỗi, mất mạng của RD-11 không đổi.

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Trình đọc màn hình đọc tên ô "Mã hoặc link" một lần.

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới. Lượt gọi do màn của TASK-195 thực hiện:

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/shared-trips/by-link/{linkToken}` | Path `linkToken`: string, bắt buộc. Bearer | `{ success, data: SharedTrip }`, chỉ dùng `id` (string, không null) như TASK-195 §5 |

Gửi mã tham gia vẫn là `POST /api/app/v1/trip/join-requests` theo TASK-233 §5, không đổi.

**Dạng link nhận được** (`community-api.md` §3.12):

| Dạng | Nguồn |
|---|---|
| `{WEB_BASE_URL}/s/{linkToken}`, scheme `https` hoặc `http` | `linkUrl` người gửi chép hoặc gửi ở RD-14 |
| `travelconnect://s/{linkToken}` | Đường dẫn mở app |

`linkToken` khớp `^[A-Za-z0-9_-]{1,128}$` và là đoạn cuối của đường dẫn. Sau token có thể là khoảng trắng, dấu câu, `?…` hoặc `#…` (ứng dụng nhắn tin hay gắn thêm), phần đó bị bỏ; một dấu `/` ngay sau token cũng bỏ, còn thêm đoạn đường dẫn nữa hoặc ký tự `%` thì không phải link chuyến. App không so tên miền (§11 A2).

## 5b. Data model & Migration

n/a: không lưu trên máy. Link chỉ nằm trong ô nhập và trong bộ nhớ của khung app.

## 6. Quy tắc nghiệp vụ & Biên

1. Token mang quyền xem chuyến: không ghi vào nhật ký, báo lỗi hay bộ nhớ máy. Màn dán không tự ghi gì.
2. App chỉ đọc bộ nhớ tạm khi người dùng bấm "Dán", không đọc lúc mở app hay mở màn.
3. Thứ tự khi bấm "Dán": link chuyến; mã sau `/j/` trong link mời; cả đoạn là một mã; cụm 6 chữ và số đứng riêng cuối cùng **sau khi bỏ mọi đường link**. Đường link là cụm liền không có khoảng trắng, ở bất kỳ chỗ nào trong cụm có `://`, hoặc có tên miền rồi tới `/` (`travel.test/s/tok-1`, `(travel.test/s/tok-1)`). Có dấu chấm mà không có `/` thì không tính: "K7M29Q.Nhập nhé" vẫn ra mã. Link chuyến thiếu `https://` không mở được, nhưng cũng không được đọc thành mã. Trước đây link chuyến của staging bị đọc thành mã, vì tên miền có chữ `travel` đủ 6 ký tự, và bấm gửi thì tốn một trong 10 lượt nhập.
4. Nhiều link chuyến trong một đoạn: lấy link cuối. Dán link mới vào ngay sau link cũ thì link mới thay link cũ. Token dừng trước `http://`, `https://`, `travelconnect://` dính liền sau nó.
5. Mã gõ tay vẫn tự viết hoa, bỏ ký tự ngoài chữ và số, tối đa 6 ký tự. Vì vậy gõ tay cả link không dùng được: chữ trong ô thành mã.
6. Dán bằng lệnh của bàn phím: có link chuyến thì ô chỉ còn link; có đường link khác thì tìm mã theo luật 3, không ra mã thì ô giữ như cũ và không báo gì; không có đường link nào thì lọc như mã gõ tay (luật 5), đúng cách chạy của TASK-233.
7. Đang có link mà xoá hoặc sửa một phần làm link không còn đúng dạng thì ô về trống, dù phần còn lại dài hay ngắn: mảnh link 6 ký tự cũng không được thành mã. Luật này xét trước luật 6. Chọn hết link rồi gõ hoặc dán chữ khác thì chữ mới tính như mã.
8. "Mở chuyến" bấm hai lần, hoặc bấm lại khi màn của đúng link đó đang ở trên cùng: không chồng thêm màn (TASK-195 §6 luật 3).
9. Hết phiên khi link chưa ra được chuyến: giữ link, đăng nhập xong mở tiếp đúng một lần (TASK-195 §6 luật 4). Ô dán bị xoá khi đổi phiên, như mã đang gõ.
10. Chuyến của chính mình cũng mở RD-10 như bài của mình (TASK-195 FR-T195-4).
11. Mở link không phụ thuộc cờ `SHARE_LEVELS_ENABLED`; chạy ở cả ba bản.
12. Quay lại RD-11 vì hết phiên hoặc đăng xuất thì không đọc lại danh sách chuyến và yêu cầu (BUG-041).
13. Phím Xong trên bàn phím chạy như nút chính: có link thì "Mở chuyến", đủ mã thì "Gửi yêu cầu", còn lại không làm gì.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) · "Không tìm thấy chuyến đi được chia sẻ." · "Shared trip not found." | Link đã đổi, sai, chuyến về Riêng tư, đã xoá, chặn nhau | Màn của TASK-195: "Link cũ không mở được nữa", "Đóng" |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · theo `account-api.md` §4.1 | Hết phiên | Theo TASK-195 §7 |
| Mất mạng, hết thời gian chờ, 5xx | | Màn của TASK-195, có "Thử lại" |
| Lỗi khi gửi mã | | Theo TASK-233 §7, không đổi |

## 8. NFR liên quan

NFR-02 (không ghi token) · NFR-10 (đủ bốn trạng thái, dùng lại màn của TASK-195) · NFR-12 (chuỗi qua tệp ngôn ngữ). Không thêm quyền, không thêm package, không đổi Data safety. Coverage phần mã của phiếu từ 70% dòng, đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T235-1** — WHEN người dùng dán một đoạn có link chia sẻ chuyến, bằng nút "Dán" hoặc lệnh dán của bàn phím, THE SYSTEM SHALL chỉ giữ link trong ô, nguyên chữ hoa chữ thường, và hiện nút "Mở chuyến".
- **AC-T235-2** — WHEN bấm "Mở chuyến", THE SYSTEM SHALL mở chuyến bằng luồng của nút "Mở app" (TASK-195), và quay lại thì về ô dán.
- **AC-T235-3** — WHEN ô có mã tham gia, THE SYSTEM SHALL giữ cách chạy của TASK-233: đủ 6 ký tự mới gửi được, nút "Gửi yêu cầu".
- **AC-T235-4** — IF bấm "Dán" mà phần vừa sao chép không có mã và không có link chuyến, THEN THE SYSTEM SHALL báo "Không thấy mã hoặc link chuyến đi trong phần vừa dán." và giữ nguyên ô; chữ nằm trong link khác không được lấy làm mã.
- **AC-T235-5** — WHEN người dùng mở menu nút cộng ở RD-11, hoặc RD-11 chưa có chuyến nào, THE SYSTEM SHALL có "Nhập mã hoặc dán link" mở màn này.
- **AC-T235-6** — WHEN nhật ký gỡ lỗi ghi chữ có link chia sẻ chuyến, THE SYSTEM SHALL thay token bằng `***`.
- **AC-T235-7** — IF sửa ô làm link không còn đúng dạng, THEN THE SYSTEM SHALL không để mảnh link thành mã gửi được.
- **AC-T235-8** — WHEN người dùng quay lại RD-11 từ màn này, THE SYSTEM SHALL đọc lại danh sách chuyến, để chuyến vừa chép hiện ra; IF màn đóng vì hết phiên, THEN THE SYSTEM SHALL không gọi máy chủ.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-T235-1 | Tìm link trong chữ: `https://a.test/s/AbC_12-xyz`; tin "Xem chuyến này nhé: https://a.test/s/AbC_12-xyz?fbclid=1 hay lắm"; có dấu chấm sau link; có cổng `http://10.0.2.2:3000/s/tok-1`; `travelconnect://s/tok-1`; `https://a.test/s/tok-1/`; hai link chuyến liền nhau không cách; `https://a.test/s/tok-1` dính liền `https://a.test/abc` | Ra đúng link và token, giữ hoa thường; hai link chuyến thì lấy link sau; ca cuối ra `tok-1` | 1 |
| TC-T235-2 | Không phải link chuyến: `https://a.test/j/K7M29Q`; `https://a.test/s/`; token 129 ký tự; `https://a.test/s/tok/khac`; token có `%2F`; chữ `/s/tok-1` không có scheme | Không ra link | 4 |
| TC-T235-3 | Widget: bộ nhớ tạm có tin nhắn kèm link, bấm "Dán", bấm "Mở chuyến"; làm lại với phím Xong | Ô chỉ còn link; nút "Mở chuyến"; khung app nhận đúng token, một lần; không gửi yêu cầu vào chuyến | 1, 2 |
| TC-T235-4 | Widget: dán bằng bàn phím tin có link vào ô trống; dán link thứ hai ngay sau link thứ nhất | Ô còn link; ô còn link thứ hai | 1 |
| TC-T235-5 | Widget: ô trống; "K7M29"; "K7M29Q" | "Tiếp tục" mờ; "Gửi yêu cầu" mờ; "Gửi yêu cầu" sáng, gửi như cũ | 3 |
| TC-T235-6 | Widget: ô có "K7M29Q", bấm "Dán" khi bộ nhớ tạm là "chào bạn nhé", là `https://travel.test/abc`, là `travel.test/s/tok-1`, là `(travel.test/s/tok-1)`, hoặc trống | Báo dưới ô, ô vẫn "K7M29Q"; gõ sửa thì hết báo | 4 |
| TC-T235-7 | Widget: bấm "Dán" với "Mã tham gia: K7M29Q, tải app ở https://google.test/travel" | Ô là "K7M29Q" | 4 |
| TC-T235-8 | Widget: ô có link, xoá dần tới mất token; xoá một lần chỉ còn 6 ký tự cuối "abc123"; chọn hết rồi gõ "k" | Ô trống, nút "Tiếp tục" mờ; ô trống; ô là "K" | 7 |
| TC-T235-9 | Widget: dán bằng bàn phím `https://a.test/j/k7m29q`; dán `https://a.test/abc` khi ô có "K7M"; dán "Mã: K7M29Q, tải app ở https://google.test/travel" vào ô trống; dán "k7m 29q" vào ô trống | "K7M29Q"; vẫn "K7M", không báo; "K7M29Q"; "K7M29Q" | 3, 4 |
| TC-T235-10 | Controller: `open('tok-1')` khi ở màn chính; khi phiên đang đóng rồi vào lại | Mở ngay; giữ, vào lại thì mở đúng một lần | 2 |
| TC-T235-11 | App đã đăng nhập: khung app nhận token từ `open`; gọi lại khi màn đang ở trên cùng | Mở một màn của link, ra RD-10; không chồng thêm | 2 |
| TC-T235-12 | RD-11: menu nút cộng; danh sách rỗng | Cả hai có "Nhập mã hoặc dán link", bấm thì mở màn này; không còn "Nhập mã tham gia" | 5 |
| TC-T235-13 | RD-11: mở màn dán, quay lại; mở màn dán rồi hết phiên | Danh sách chuyến và yêu cầu đang chờ được đọc lại; không đọc lại | 8 |
| TC-T235-14 | Nhật ký: chữ tự do có `https://a.test/s/tok-1?x=1`, `intent://s/tok-1#Intent`, `travelconnect://s/tok-1` | Không còn `tok-1`, phần còn lại giữ nguyên | 6 |
| TC-T235-15 | Khung 360×640, chữ 130%: màn dán có link dài; RD-11 rỗng | Không tràn; ô đọc "Mã hoặc link" | 1, 5 |

- **Ca cũ đổi theo phiếu này** (chữ trên màn đổi theo §4, Sang chốt 01/01/2027; giá trị mã không đổi): `join_trip_screen_test.dart` ("Tham gia chuyến đi" thành "Mở bằng mã hoặc link"; "Nhập mã do người tạo chuyến gửi cho bạn." thành câu mới; "Dán mã" thành "Dán"; tên ô "Mã chuyến đi" thành "Mã hoặc link"; nút lúc ô trống là "Tiếp tục") · `trips_collab_test.dart` ("Nhập mã tham gia" thành "Nhập mã hoặc dán link").
- **Smoke:** SP-77 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1 (Sang chốt 01/01/2027, trên hình phác hai phương án).** Gộp link vào ô nhập mã, không thêm dòng menu riêng "Mở link đã sao chép". Thêm nút chữ ở màn rỗng, vì nút cộng ẩn khi chưa có chuyến và người vừa cài app để xem link thường chưa có chuyến nào.
- **A2.** Không so tên miền của link: tên miền prod chưa chốt (B-42). App chỉ lấy token rồi hỏi Backend của mình, không mở địa chỉ trong link, nên link lạ có đoạn `/s/…` chỉ ra câu "Link cũ không mở được nữa".
- **A3.** Export của RD-11, RD-13 chưa vẽ lại; chữ mới ghi ở page spec, đánh dấu ⟨Δ 01/01⟩.
- **A4.** Android 13 trở lên tự hiện thông báo app vừa đọc bộ nhớ tạm khi bấm "Dán". Đúng ý người dùng, không cần xử lý.
- **A5.** Tên ô "Mã hoặc link" là chuỗi mới trong `app_vi.arb`. `L10n.noticeCodeLabel` ("Mã chuyến đi") giữ nguyên vì tấm mã mời (`join_code_sheet.dart`) dùng chung.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/links/incoming_link_source.dart` — sửa (tìm link chuyến trong chữ)
- `lib/core/shared/community/state/trip_link_controller.dart` — sửa (`open`)
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa (che sau `/s/`)
- `lib/features/trip_collab/presentation/join_trip_screen.dart` — sửa
- `lib/features/trips/presentation/trips_screen.dart` — sửa (menu, màn rỗng, đọc lại khi quay về)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/core/links/incoming_link_source_test.dart` — sửa (TC-T235-1, 2)
- `test/core/shared/community/trip_link_controller_test.dart` — sửa (TC-T235-10)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa (TC-T235-14)
- `test/features/trip_collab/join_trip_screen_test.dart` — sửa (TC-T235-3 đến 9, 15)
- `test/features/trips/presentation/trips_collab_test.dart` — sửa (TC-T235-12, 13, 15)
- `test/app/trip_link_open_test.dart` — sửa (TC-T235-11)

Tổng 14 file, trong đó 2 file sinh tự động. `scripts/dashboard/data.mjs`, `docs/progress/CHECKLIST-TINH-NANG.md` và journal sửa cùng PR theo rule 13, không tính vào số file trên.
