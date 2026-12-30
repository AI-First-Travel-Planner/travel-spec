# TASK-195: RD-10 mở chuyến bằng nút "Mở app" của link chia sẻ

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì sửa `AndroidManifest.xml`, chạm luồng đăng nhập và nhật ký có thể chứa token) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-113 (blocks, đã vào `main`) — RD-10, `RemoteSharedTripRepository`, `SharedTripApi` · TASK-154 (blocks, đã vào `main`) — chỗ gắn màn chính ở `app.dart` · `community-api.md` v0.3 §2.6, §3.12 (contract, đã ký; Backend đã có route `by-link`)
**Parallel**: no — `task-collision.sh` ngày 30/12/2026, chỉ kể phiếu chưa có mã trong `main`: `AndroidManifest.xml` (TASK-035, 044), `MainActivity.kt` (TASK-044), `app.dart` (TASK-175), `community_repository.dart` và `mock_community_repository.dart` (TASK-162, 164), `debug_log_redactor.dart` (TASK-136), `debug_log_redactor_test.dart` (TASK-136, 162, 175), `app_vi.arb` và 2 tệp sinh (TASK-035 đến 039, 043, 044, 107, 136, 162, 164, 165, 184, 185, 186). Các phiếu này sửa phần khác của file; PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt 30/12/2026. `/task-review` lần 1 và lần 2 (30/12/2026): NEEDS-FIX, đã sửa. Lần 3 (31/12/2026, bản `6718a9e`): PASS, ba góp ý câu chữ đã sửa theo đúng cách bản soát nêu.

## 1. Mục đích & Phạm vi

Chủ chuyến đã chép, gửi được link ở RD-14, nhưng người nhận chưa mở được: Backend chưa có trang chờ, app chưa nhận link. Phiếu này làm phần app. Người nhận bấm "Mở app" trên trang chờ thì app mở đúng chuyến ở RD-10; chưa đăng nhập thì đăng nhập xong mới mở.

**Trong phạm vi**
- Nhận đường dẫn riêng `travelconnect://s/{linkToken}`, lúc app đã tắt và lúc app đang chạy.
- Giữ link qua bước hướng dẫn, đăng ký, đăng nhập.
- Đổi link thành chuyến bằng `by-link` rồi hiện RD-10 sẵn có.
- Che token trong nhật ký gỡ lỗi của bản dev, staging.

**Ngoài phạm vi**
- Trang chờ `{WEB_BASE_URL}/s/{linkToken}`: việc của Backend, `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-trang-cho-link.md`.
- App Links (bấm link vào thẳng app): Sang chốt không dùng (23/12/2026).
- Dán link trong app: phiếu riêng, xem §11 Q1.
- Link mời vào chuyến (`/j/{code}`, RD-13): chờ Backend có chuyến đi nhóm.
- Bật mức "Chỉ link" ở bản prod: chờ trang chờ chạy thật (`community-api.md` §1.3).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-48: AC-CD-48.2 (link cũ không mở được), AC-CD-48.6 (mở từ trang chờ, trong app mới xem được) · FR-KP-64: AC-KP-64.1 · R-08.3, R-08.4 |
| Feature List | F-48, F-64 |
| Userflow | UF-08 |
| Design | `afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md` (Đi vào, trạng thái "Mở từ link") · export `afp-design/app/exports/screens/rd-10-chuyen-duoc-chia-se.png` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.3 §2, §2.6, §3.4, §3.12, §4 · `registry.md`. Không đổi |
| ADR | ADR-E01 (không App Links) · ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T195-1 — Nhận link.** App khai một `intent-filter` cho `travelconnect://s/…`: action `VIEW`, category `DEFAULT` và `BROWSABLE` (thiếu `BROWSABLE` thì trình duyệt không mở được app), không `autoVerify`. `MainActivity` chuyển đường dẫn sang Dart qua một `MethodChannel` như các kênh đang có, không thêm package; phía native giữ đường dẫn tới khi Dart lấy, mỗi đường dẫn giao đúng một lần. Tắt cách tự điều hướng theo đường dẫn của Flutter (`flutter_deeplinking_enabled = false`), nếu không Flutter tự tìm route `/{linkToken}`, không thấy thì ghi token vào nhật ký lỗi.
- **FR-T195-2 — Kiểm link.** Chỉ nhận đúng scheme `travelconnect`, host `s`, một đoạn đường dẫn khớp `^[A-Za-z0-9_-]{1,128}$`. Sai thì bỏ qua: app mở như bình thường, không báo lỗi, không gọi máy chủ.
- **FR-T195-3 — Giữ tới khi vào được app.** Chưa ở màn chính thì giữ link gần nhất trong bộ nhớ; vào màn chính thì mở. Link mới thay link đang giữ. Mở lúc phiên đã hết hạn thì giữ lại, đăng nhập xong mở tiếp (§6 mục 4).
- **FR-T195-4 — Mở chuyến.** Đẩy một màn lên trên màn đang dừng, gọi `by-link` lấy `id`, rồi hiện RD-10 của `id` đó ngay trong màn này. Quay lại thì về màn trước đó. Chuyến của chính mình cũng mở RD-10 như bài của mình.
- **FR-T195-5 — Link hỏng.** Link đã đổi, chuyến về Riêng tư, chuyến đã xoá hoặc hai người chặn nhau đều hiện cùng một câu, để không lộ lý do.
- **FR-T195-6 — Che token.** Nhật ký gỡ lỗi thay token trong `…/by-link/{linkToken}` và `travelconnect://s/{linkToken}` bằng `***`, ở URL lẫn trong chữ tự do.

## 4. Giao diện & Trạng thái

Màn mở từ link, theo `rd-10-chuyen-duoc-chia-se.md`:

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Thanh trên có nút quay lại, phần dưới như lúc RD-10 đang tải | Quay lại |
| Có chuyến | RD-10 nguyên vẹn, không còn thanh trên của màn này | Như RD-10 |
| Rỗng (link không còn dùng được) | "Link cũ không mở được nữa", "Chuyến này đã đổi link hoặc không còn chia sẻ. Bạn xin người gửi link mới nhé." Dùng `StateView.empty`, thêm câu phụ tuỳ chọn `detail` | "Đóng" |
| Lỗi, gồm cả máy chủ báo hết phiên mà phiên không bị đóng (§6 mục 4) | `StateView.failure` | "Thử lại" |
| Mất mạng | `StateView.failure`, câu mất mạng | "Thử lại" |

- Rỗng, Lỗi, Mất mạng đều giữ thanh trên với nút quay lại như lúc Đang tải.
- Chuỗi "Link cũ không mở được nữa" dùng lại `L10n.shareLinkGone`; chuỗi mới qua `app_vi.arb`.
- Cỡ chữ 130% ở khung 360 không tràn. Vùng chạm ít nhất 48. Câu link hỏng được trình đọc màn hình đọc khi hiện ra.

## 5. Giao diện tích hợp & Dữ liệu

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/shared-trips/by-link/{linkToken}` | Path `linkToken`: string, bắt buộc. Bearer | `{ success, data: SharedTrip }` |

`SharedTrip` (§3.4): phiếu chỉ dùng `id` (UUIDv7, không null). Backend ghi quyền xem cho người gọi khi trả `200`, nên RD-10 đọc tiếp bằng `GET /community/shared-trips/{sharedTripId}` như đang làm. Đổi lại là đọc chuyến hai lần (§11 A3).

`SharedTripRepository` thêm `resolveLink(String linkToken)` trả `Result<String>` là `sharedTripId`.

Đường dẫn app nhận từ trang chờ: `travelconnect://s/{linkToken}`. Đây là giao ước giữa trang chờ và app, chưa có trong contract (§11 Q2).

## 5b. Data model & Migration

n/a: không lưu trên máy. Link chỉ giữ trong bộ nhớ, app bị tắt hẳn khi chưa đăng nhập thì mất.

## 6. Quy tắc nghiệp vụ & Biên

1. Token mang quyền xem chuyến: không ghi vào log, báo lỗi, bộ nhớ máy.
2. Android dựng lại app từ danh sách ứng dụng gần đây thì đưa lại đường dẫn cũ trong intent lúc `onCreate`. `MainActivity` bỏ qua đường dẫn **của intent đó** khi có `savedInstanceState` hoặc cờ `FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY`, để chuyến không tự mở lại. Đường dẫn tới qua `onNewIntent` thì luôn nhận, kể cả khi hệ thống đã tắt app ở nền và vừa dựng lại (có `savedInstanceState`) để giao link mới.
3. Bấm lại đúng link đang mở ở trên cùng thì không chồng thêm màn. Link khác thì đẩy màn mới.
4. Hết phiên. App không có chỗ xử lý chung: `app.dart` chỉ đóng phiên khi chính nó đọc `GET /account/me` (lúc mở app, quay lại app) hoặc gửi lại thư xác minh mà gặp lỗi. Lượt đọc đó thường chạy cùng lúc với `by-link` và có thể về trước.
   - `by-link` trả 401 hoặc `ACCOUNT_NOT_REGISTERED`: màn vẫn ở Đang tải và nhờ `app.dart` đọc lại tài khoản, có làm mới token. Đang có lượt đọc khác thì chờ lượt đó, không gọi chồng. Phiên đang đóng dở thì chờ đóng xong; nếu việc đóng bị huỷ thì xét theo lượt đọc ngay sau đó.
   - Phiên bị đóng vì hết hạn hoặc `ACCOUNT_NOT_REGISTERED`, do bất kỳ lượt đọc nào, khi màn mở link chưa ra được chuyến (Đang tải, Lỗi, Mất mạng), dù `by-link` đã trả lời hay chưa: giữ link, đăng nhập xong mở tiếp đúng một lần. Có link mới hơn thì dùng link mới hơn. Màn đã hiện RD-10 hoặc link hỏng thì không giữ.
   - Đọc xong mà phiên không bị đóng, vì bất cứ lý do gì: hiện Mất mạng nếu lượt đọc báo mất mạng, còn lại hiện Lỗi, đều có "Thử lại"; link chỉ còn ở màn này, về Trang chủ không tự mở thêm. Gồm cả hai chỗ `app.dart` nhận 401 mà cố ý không đóng phiên: lượt đọc ngay sau đăng nhập, và sau lần xoá tài khoản gặp lỗi. Chỉ gọi lại `by-link` khi người dùng bấm "Thử lại".
5. Bỏ link khi: người dùng tự đăng xuất hoặc xoá tài khoản xong; `GET /account/me` trả tài khoản có mã khác với phiên đang mở; người dùng bấm quay lại. Link tới sau khi phiên bắt đầu đóng thì giữ như thường. Phiên đã đóng thì không gọi lại `by-link`, kể cả khi cổng dữ liệu dựng lại vì `communitySessionProvider` được làm mới; kết quả về muộn của màn đã đóng bị bỏ và không trả link về chỗ giữ. Provider đổi link tắt tự thử lại, như `sharedTripProvider`.
6. Mở được hay không không phụ thuộc cờ `SHARE_LEVELS_ENABLED`; cờ này chỉ chặn phía người gửi.
7. Ba bản dev, staging, prod cài cùng máy đều nhận scheme này. Trang chờ ghi rõ tên gói nên chỉ đúng bản được mở.

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) · theo `community-api.md` §4 | Link đã đổi, sai, chuyến về Riêng tư, chuyến đã xoá, chặn nhau | Trạng thái Rỗng ở §4 |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · theo `account-api.md` §4.1 | Hết phiên, chưa hoàn tất đăng ký | Đọc lại tài khoản: phiên bị đóng thì về đăng nhập, giữ link; không bị đóng thì Lỗi hoặc Mất mạng, có "Thử lại" (§6 mục 4) |
| Lỗi khác: mất mạng, hết thời gian chờ, 5xx, 4xx còn lại, sai hình dạng dữ liệu | | Trạng thái Lỗi, Mất mạng ở §4; không báo link hỏng |

## 8. NFR liên quan

NFR-02 (không log token) · NFR-10 (đủ bốn trạng thái) · NFR-12 (chuỗi qua tệp ngôn ngữ). Không thêm quyền, không thêm package, không đổi Data safety.

## 9. Acceptance Criteria (EARS)

- **AC-T195-1** — WHEN người đã đăng nhập bấm "Mở app" với link còn dùng được, THE SYSTEM SHALL mở RD-10 của đúng chuyến đó, dù app đang tắt hay đang chạy.
- **AC-T195-2** — WHEN người chưa đăng nhập bấm "Mở app", THE SYSTEM SHALL đưa qua hướng dẫn và đăng nhập như thường, rồi mở chuyến khi vào được app.
- **AC-T195-3** — IF link không còn dùng được, THEN THE SYSTEM SHALL hiện "Link cũ không mở được nữa" và không nêu lý do cụ thể.
- **AC-T195-4** — IF gọi máy chủ lỗi hoặc mất mạng, THEN THE SYSTEM SHALL hiện trạng thái tương ứng có "Thử lại" và mở được chuyến khi thử lại thành công.
- **AC-T195-5** — IF đường dẫn sai dạng, THEN THE SYSTEM SHALL mở app như bình thường và không gọi máy chủ.
- **AC-T195-6** — WHEN nhật ký gỡ lỗi ghi một lượt gọi `by-link`, THE SYSTEM SHALL thay token bằng `***`.
- **AC-T195-7** — WHEN người dùng mở lại app từ danh sách ứng dụng gần đây, THE SYSTEM SHALL không tự mở lại chuyến của link cũ.
- **AC-T195-8** — IF máy chủ báo hết phiên khi mở link mà phiên không bị đóng, THEN THE SYSTEM SHALL ở lại màn mở link, hiện trạng thái Lỗi hoặc Mất mạng có "Thử lại", không đưa về đăng nhập.
- **AC-T195-9** — IF phiên bị đóng vì hết hạn hoặc chưa hoàn tất đăng ký khi link chưa ra được chuyến, THEN THE SYSTEM SHALL giữ link và mở chuyến đúng một lần sau khi đăng nhập lại.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T195-1 | Đọc đường dẫn: `travelconnect://s/AbC_12-xyz`; scheme `https`; host `j`; thiếu token; hai đoạn đường dẫn; token có dấu `.`; token 129 ký tự | Ra `AbC_12-xyz`; sáu ca còn lại ra "không có" |
| TC-T195-2 | Kênh native: có đường dẫn lúc khởi động; nhận thêm khi đang chạy; không có plugin | Trả đúng từng đường dẫn, mỗi cái một lần; không có plugin thì không lỗi |
| TC-T195-3 | Controller: nhận `tok-1` rồi `tok-2` khi chưa ở màn chính, sau đó vào màn chính | Chỉ mở `tok-2`, đúng một lần |
| TC-T195-4 | Controller: đang ở màn chính nhận `tok-1`; đóng phiên; nhận `tok-2`; vào lại màn chính | Mở `tok-1` ngay; `tok-2` chỉ mở sau khi vào lại |
| TC-T195-5 | Controller: `tok-1` bị trả lại vì hết phiên, khi đã có và khi chưa có `tok-2` đang giữ | Vào lại màn chính thì mở `tok-2`; mở `tok-1` |
| TC-T195-6 | Repository: `resolveLink('tok-1')`, máy chủ trả chuyến `c0001` | Gọi `GET /api/app/v1/community/shared-trips/by-link/tok-1`, trả `c0001`; không gọi API địa điểm |
| TC-T195-7 | Repository: 404 `COMMUNITY_SHARED_TRIP_NOT_FOUND`; 500; mất mạng; `data` thiếu `id` | Trả đúng loại lỗi, không ném ngoại lệ |
| TC-T195-8 | Widget: `by-link` thành công | Đang tải, rồi RD-10 của `c0001`; quay lại một lần là về màn trước |
| TC-T195-9 | Widget: 404 | "Link cũ không mở được nữa", câu phụ, "Đóng" về màn trước; không có "Thử lại" |
| TC-T195-10 | Widget: 500; mất mạng rồi "Thử lại" được | Đúng `StateView`, không có câu link hỏng; thử lại thì ra RD-10 |
| TC-T195-11 | App đã đăng nhập: nhận link; nhận lại đúng link đó khi màn còn trên cùng; nhận link khác | Mở một màn; không chồng thêm; đẩy thêm màn mới |
| TC-T195-12 | App chưa đăng nhập: nhận link rồi đăng nhập | Màn đăng nhập trước, `by-link` chưa bị gọi; đăng nhập xong thì mở chuyến |
| TC-T195-13 | App: `by-link` trả 401, đọc lại tài khoản cũng 401, về đăng nhập, đăng nhập lại | Chuyến mở sau khi đăng nhập lại |
| TC-T195-14 | App: đang tải thì tự đăng xuất, rồi đăng nhập tài khoản khác | Không mở chuyến của link đó |
| TC-T195-15 | Nhật ký: URL `…/shared-trips/by-link/tok-1`; chữ tự do có `travelconnect://s/tok-1` và đường dẫn `by-link` | Không còn `tok-1`, phần còn lại của đường dẫn giữ nguyên; `…/shared-trips/c0001` không bị che |
| TC-T195-16 | Widget: khung 360, cỡ chữ 130%, sáng và tối, trạng thái link hỏng | Không tràn khung; vùng chạm ít nhất 48; câu là vùng tự đọc |
| TC-T195-17 | Staging, không token đăng nhập; có `STAGING_ID_TOKEN` với link không có thật | Lỗi chưa đăng nhập; "không tìm thấy chuyến" |
| TC-T195-18 | Máy thật, dùng `adb shell am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "travelconnect://s/{linkToken}" -p vn.travelconnect.app.staging` (bỏ `-c …BROWSABLE` thì ca này vẫn đạt khi `intent-filter` thiếu category): app tắt; app đang mở; app ở nền bị tắt bằng `adb shell am kill vn.travelconnect.app.staging` rồi mở link mới; đang mở trình chọn ảnh; mở lại từ danh sách gần đây; hai bản app cài cùng máy | Mở đúng chuyến, chỉ có **một** bản app trong danh sách gần đây; mở lại từ danh sách không tự mở chuyến |
| TC-T195-19 | App: `by-link` trả 401, đọc lại tài khoản thành công; đọc lại tài khoản mất mạng. Sau đó `by-link` chạy được, bấm "Thử lại" | Lần lượt hiện Lỗi, Mất mạng, đều có "Thử lại"; không về đăng nhập; `by-link` chỉ được gọi lại khi bấm; thử lại thì ra RD-10, về Trang chủ không tự mở thêm màn |
| TC-T195-20 | Widget: `StateView.empty` có `detail`; không có `detail` | Câu phụ hiện dưới câu chính; không truyền thì như cũ |
| TC-T195-21 | App mở với cờ đã đăng nhập: `by-link` còn treo, lượt đọc tài khoản lúc khởi động trả 401; đăng nhập lại. Làm lại khi màn mở link đang ở Lỗi và lượt đọc lúc quay lại app trả 401 | Về đăng nhập, `by-link` không bị gọi thêm lần nào cho tới khi đăng nhập xong; sau đó chuyến mở đúng một lần; kết quả treo của lượt cũ bị bỏ. Cổng giả phải theo dõi `communitySessionProvider` như bản thật, nếu không ca này không bắt được lỗi tự gọi lại |
| TC-T195-22 | App: `by-link` còn treo, `GET /account/me` trả tài khoản có mã khác, đăng nhập lại; bấm quay lại khi đang tải, sau đó phiên hết hạn, đăng nhập lại | Cả hai lần đều không mở chuyến |
| TC-T195-23 | App: nhận link khi chưa đăng nhập, đăng nhập; lượt đọc tài khoản ngay sau đăng nhập còn treo khi `by-link` trả 401, rồi cũng trả 401 (lượt đọc đó xong trước thì app đọc lại như thường, có thể về đăng nhập và giữ link) | Hiện Lỗi có "Thử lại", không kẹt ở Đang tải, không về đăng nhập |
| TC-T195-24 | Máy thật, Chrome: bấm liên kết `intent://s/{linkToken}#Intent;scheme=travelconnect;package=vn.travelconnect.app.staging;end` trong một trang HTML thử trên máy tính (`adb reverse`); app tắt, app đang mở | Mở đúng chuyến; chỉ có **một** bản app trong danh sách gần đây |

Smoke: SP-53 (TEST_PLAN), hai tài khoản trên staging, cần trang chờ của Backend.

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 30/12/2026): dùng trang chờ, nút "Mở app" mở bằng đường dẫn riêng; không App Links. Chủ đường dẫn `travelconnect` là đề xuất của phiếu.
- A2: `launchMode="singleTop"` cùng `taskAffinity=""` có thể làm trình duyệt mở thêm một bản app thứ hai. Chưa thử; TC-T195-18 và 24 kiểm trên máy thật trước khi merge. Nếu xảy ra thì dừng, báo Sang trước khi đổi `launchMode`.
- A3: đọc chuyến hai lần (`by-link` rồi theo id) để RD-10, thích, lưu, bình luận giữ nguyên cách chạy theo id.
- A4: hai câu ở trạng thái link hỏng: câu đầu theo AC-CD-48.2, câu phụ là đề xuất.
- A5 (Sang chốt 31/12/2026): link giữ qua lần hết phiên thì mở cho tài khoản nào đăng nhập tiếp theo, giống link nhận lúc chưa đăng nhập. Máy chủ cấp quyền xem theo tài khoản gọi `by-link`.
- Q1 (đã chốt, Sang 30/12/2026): ô dán link đặt ở Chuyến đi của tôi (RD-11), phiếu riêng. Thay chỗ chốt trước đó là Tìm kiếm (RD-04), vì RD-04 ở prod còn là màn chờ.
- Q2 (chờ Backend và ecosystem, ESC-007): giao ước `travelconnect://s/{linkToken}` cần ghi vào `community-api.md` §3.12 hoặc contract trang web riêng (CQ-CM-04). App làm trước được, trang chờ thì cần chốt trước khi dựng.
- Q3 (đã chốt, Sang 30/12/2026): nút tải trên trang chờ đặt theo môi trường: staging dẫn tới Firebase App Distribution, prod dẫn tới Google Play khi đã phát hành. Việc của Backend, không chặn phiếu này.

## 12. Files to Create/Modify

- `android/app/src/main/AndroidManifest.xml` — sửa (`intent-filter`, tắt tự điều hướng)
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa (kênh nhận đường dẫn)
- `lib/core/links/incoming_link_source.dart` — tạo mới (kênh native, đọc đường dẫn)
- `lib/core/shared/community/state/trip_link_controller.dart` — tạo mới (giữ link, mở khi vào màn chính)
- `lib/core/shared/community/domain/community_repository.dart` — sửa (`resolveLink`)
- `lib/core/shared/community/data/shared_trip_api.dart` — sửa
- `lib/core/shared/community/data/remote_shared_trip_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa
- `lib/core/debug_log/logger/debug_log_redactor.dart` — sửa
- `lib/features/shared_trip/state/shared_trip_controller.dart` — sửa (provider đổi link thành id)
- `lib/features/shared_trip/presentation/shared_trip_link_screen.dart` — tạo mới
- `lib/app/app.dart` — sửa (gắn controller, đẩy màn, đọc lại tài khoản khi `by-link` báo hết phiên)
- `lib/core/widgets/state_view.dart` — sửa (`StateView.empty` nhận câu phụ `detail`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/core/links/incoming_link_source_test.dart` — tạo mới (TC-T195-1, 2)
- `test/core/shared/community/trip_link_controller_test.dart` — tạo mới (TC-T195-3 đến 5)
- `test/core/shared/community/remote_shared_trip_repository_test.dart` — sửa (TC-T195-6, 7)
- `test/features/shared_trip/shared_trip_link_screen_test.dart` — tạo mới (TC-T195-8 đến 10, 16)
- `test/app/trip_link_open_test.dart` — tạo mới (TC-T195-11 đến 14, 19, 21 đến 23)
- `test/core/widgets/state_view_test.dart` — sửa (TC-T195-20)
- `test/core/debug_log/logger/debug_log_redactor_test.dart` — sửa (TC-T195-15)
- `test/staging/community_shared_trip_staging_test.dart` — sửa (TC-T195-17)

Tài liệu và sổ cập nhật cùng PR, không tính vào 24 file: `.claude/rules/02-tech-stack.md` (dòng Routing: thêm đường dẫn riêng cho nút "Mở app"), `scripts/dashboard/data.mjs`, `docs/progress/CHECKLIST-TINH-NANG.md`, `docs/progress/checklist-noi-api-staging.html`, journal của phiếu (rule 13).
