# TASK-180: RD-31 ảnh điểm đến từ máy chủ, tấm "Thông tin ảnh" dùng chung (F-17, CASC-E-046)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-180-anh-diem-den (1/3)
**Dependencies**: none. `trip-api.md` v0.5 (contract, đã ghim, staging có field từ 30/12/2026) · TASK-138 (blocks, đã merge) — tấm "Thông tin ảnh", seam `external_link_opener.dart`
**Parallel**: no — trùng `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 162, 164, 165, 178; `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 152, 162, 164, 178 (đã kiểm bằng `task-collision.sh` 30/12/2026, chỉ kể phiếu chưa có mã ở `main`). Phiếu này chỉ thêm một khoá và một dòng gắn; ai merge sau thì rebase, sinh lại mã l10n
**Trạng thái**: `/task-review` 30/12/2026: PASS (lần 2). Sang duyệt 30/12/2026. Sang chốt 30/12/2026: tách J34 thành ba phiếu, có RD-61; ghi công bằng nút ⓘ trên từng ảnh. Quy trình cỡ L (rule 11): chạm luồng tạo chuyến đi.

## 1. Mục đích & Phạm vi

Thông tin chuyến (RD-31) đang vẽ ảnh điểm đến từ bộ ảnh đóng gói cho chín nơi. Backend đã trả ảnh có tác giả, giấy phép ở `GET /trip/destinations`. Phiếu này đọc ảnh đó, đưa lên RD-31 và làm phần dùng chung cho TASK-181, TASK-182.

**Trong phạm vi**
- Đọc `photos`, `coverPhoto` của `Destination`; bộ nhớ ảnh theo phiên.
- Phần dùng chung: bộ tải ảnh điểm đến, nút ⓘ, tấm "Thông tin ảnh" (chuyển từ RD-06 lên `core`).
- Ba chỗ của RD-31: thẻ điểm đến, danh sách Chọn điểm đến, dòng Thứ tự điểm đến.

**Ngoài phạm vi**
- RD-62, RD-63 (TASK-181), RD-61 (TASK-182).
- Trang chủ, Chuyến đi của tôi, Trang cá nhân, Trò chuyện, Thông báo và các màn khác đang dùng ảnh đóng gói: giữ nguyên, chưa có phiếu.
- `Destination.coordinates` (CASC-E-044, dashboard J33). Bỏ ảnh đóng gói khỏi app: vẫn cần khi mất mạng.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-17 (Must), F-18 (Should) |
| PRD | `docs/rd-spec/PRD.md` FR-AI-17, FR-AI-18 (AC-AI-18.1: một nơi thì không đánh số) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-04 |
| NFR | NFR-02 (không log URL, nội dung) · NFR-07 (không thu analytics) |
| Contract | `afp-ecosystem/api-contracts/trip-api.md` v0.5 §2.1, §3.1 · `place-api.md` §3.7 `Photo` · CASC-E-046 |
| ADR | ADR-E11 mục 5 (URL ký, không lưu lâu dài), mục 11 (ảnh điểm đến) |
| Design | `afp-design/app/pages/rd-31-thong-tin-chuyen.md` (Bố cục, Dữ liệu hiển thị, sửa 30/12/2026) · MASTER §3.5, §4 `IconButton` (trên ảnh nền trắng), `BottomSheet` · export `afp-design/app/exports/screens/rd-31-thong-tin-chuyen.png` (chưa vẽ nút ⓘ) |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-180 nền và RD-31 · TASK-181 RD-62, RD-63 · TASK-182 RD-61 |

## 3. Yêu cầu chức năng

- **FR-T180-1 — Đọc ảnh.** `DestinationDto` thêm `photos` và `coverPhoto`, mỗi ảnh là `DestinationPhotoDto` đủ bảy trường của `Photo`. Ảnh sai hình dạng chỉ mất ảnh đó, danh mục vẫn đọc được. Mapper kiểm theo §6.1 rồi gán vào `Destination.photos` (`List<DestinationPhoto>`, mặc định rỗng) và `Destination.coverPhoto` (`DestinationPhoto?`). `==` của `Destination` không đổi.
- **FR-T180-2 — Bộ nhớ ảnh theo phiên.** `destinationPhotosProvider` (`FutureProvider.autoDispose`) gọi danh mục một lần, giữ kết quả đọc được tới khi đóng app (`ref.keepAlive()`); lỗi thì coi như chưa có ảnh. Provider đặt `retry: (_, _) => null` như các provider khác, để `Failure` không tự gọi lại. Lần mở màn sau một lượt lỗi thì gọi lại: RD-31 nằm dưới vẫn lắng nghe nên lỗi không tự mất, vì vậy có hàm `dropFailedDestinationPhotos(container)` cùng cách với `dropFailedCatalog` (chỉ `invalidate` khi provider đang có lỗi và không đang tải). RD-31 gọi hàm này một lần sau khung hình đầu khi mở (có thể đang nằm trên RD-63 cũng nghe provider), và ngay trước khi mở Chọn điểm đến, Thứ tự điểm đến; RD-61, 62, 63 gọi khi mở màn (TASK-181, 182). Bộ tải ảnh không tự gọi hàm này: cuộn danh sách lúc mất mạng sẽ gọi dồn. Provider đọc `destinationPhotosRepositoryProvider`, một provider riêng cùng kiểu `DestinationCatalogRepository`, gắn ở `data_overrides.dart` với cùng lớp `RemoteDestinationCatalogRepository`. Không đọc qua `destinationCatalogProvider` (§6.4). Tra ảnh theo `destinationId`; nơi không có `id` thì theo tên trùng khớp hoàn toàn.
- **FR-T180-3 — Bộ tải ảnh.** `DestinationPhotoLoader` nhận `destinationId`, `name`, loại ảnh (lớn `photos[0]` hoặc nhỏ `coverPhoto`), cỡ khung và `builder(context, loaded)`. `loaded` là `null` cho tới khi ảnh tải và giải mã xong; tải lỗi thì vẫn `null`. Ảnh còn trong bộ đệm thì `loaded` có ngay ở khung hình đầu, không nháy ảnh đóng gói khi mở lại màn hay cuộn thẻ. Nơi gọi vẽ ảnh đóng gói như hiện tại khi `null`, vẽ ảnh máy chủ kèm nút ⓘ khi khác `null`. Nhờ vậy nút ⓘ không bao giờ ghi công nhầm cho ảnh đóng gói.
- **FR-T180-4 — Nút ⓘ và tấm "Thông tin ảnh".** Chuyển tấm của RD-06 lên `core`, giữ nguyên chữ và bố cục (TASK-138 FR-T138-4). `PhotoInfoButton` mở tấm; bấm một liên kết thì đóng tấm và mở bằng `externalLinkOpenerProvider`; không mở được thì snackbar "Không mở được trang này.". Tấm luôn có tác giả; dòng giấy phép, ảnh gốc ẩn khi trường là `null`. Tên nơi là tham số tuỳ chọn: ảnh điểm đến luôn truyền, RD-06 không truyền nên giữ nguyên như hiện tại.
- **FR-T180-5 — Thẻ điểm đến.** `_DestinationCard` hiện `photos[0]`. Nút ⓘ ở góc trên phải. Bấm nút mở tấm, không mở Chọn điểm đến; bấm chỗ khác của thẻ như cũ.
- **FR-T180-6 — Ảnh nhỏ.** `_PlaceThumb` hiện `coverPhoto`. Ở Chọn điểm đến, nút ⓘ nằm cuối dòng, trước số thứ tự; bấm nút không chọn, không bỏ chọn nơi. Ở Thứ tự điểm đến, dấu ⓘ nằm ở góc ảnh và chính ảnh 56dp là nút, vì cuối dòng đã có hai nút lên, xuống.

## 4. Giao diện & Trạng thái

- **Nút ⓘ:** vùng chạm 48×48dp, hình tròn 32dp nền `AppOverlay.photoWhite`, `AppIcons.info` cỡ 18 màu `AppOverlay.photoInk`. Tooltip và nhãn đọc "Thông tin ảnh {tên nơi}", là nút ngữ nghĩa riêng, không nhập vào nhãn của thẻ.
- **Cuối dòng ở Chọn điểm đến:** cùng nút, không nền tròn, icon màu `AppColors.textSecondary`.
- **Dấu trên ảnh 56dp:** hình tròn 20dp ở góc dưới phải, icon cỡ 14; vùng chạm là cả ảnh.
- **Trên thẻ:** cách mép trên và mép phải `AppSpace.s1`. Số thứ tự ở góc trên trái giữ nguyên.
- Khoá ARB mới: `destinationPhotoInfo` "Thông tin ảnh {name}". Các khoá `placeDetailPhoto*`, `placeDetailLinkFailed`, `communityClose` dùng lại, không đổi tên.
- 360dp, chữ 130%: thẻ 148dp, dòng Chọn điểm đến và dòng Thứ tự điểm đến không tràn.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải danh mục hoặc ảnh | Ảnh đóng gói như hiện tại; không có thì nền nhạt và icon ghim. Không có nút ⓘ |
| Có ảnh | Ảnh máy chủ, nút ⓘ |
| Rỗng (`photos` rỗng, `coverPhoto = null`) | Như đang tải, không báo lỗi |
| Lỗi máy chủ, ảnh tải lỗi | Như đang tải, không snackbar. Danh sách ở Chọn điểm đến vẫn theo trạng thái lỗi của TASK-020 |
| Mất mạng, phiên này chưa đọc được ảnh | Như đang tải. Có mạng lại, mở màn tiếp theo thì gọi lại (FR-T180-2) |
| Mất mạng, phiên này đã tải ảnh | Ảnh còn trong bộ đệm thì vẫn hiện, kèm nút ⓘ; ảnh chưa tải thì như đang tải |

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/trip/destinations` · query `limit` integer, optional, 1–50 (app gửi 50) · `offset` integer, optional, ≥ 0. Cần `Authorization: Bearer`. Phản hồi `200`: `{success, data: Destination[], pagination: {limit, offset, total}}`.

| Kiểu | Field · kiểu · null | Ghi chú contract |
|---|---|---|
| `Destination` | `id` UUIDv7 · `code` string · `name` string · `timezone` string | Đã đọc |
| `Destination` | `photos` `Photo[]` | Tối đa 4 ảnh ngang, rộng 1.200 đến 2.048 px, ảnh đại diện đứng đầu; rỗng khi chưa có |
| `Destination` | `coverPhoto` `Photo`? | 320×320, cắt giữa, của `photos[0]`; `null` khi `photos` rỗng |
| `Photo` | `url` string `https` · `width`, `height` integer · `author` string | `url` là URL ký |
| `Photo` | `license`, `licenseUrl`, `sourceUrl` string? | `null` thì ẩn |

Contract §3.1: màn hiện ảnh điểm đến phải cho thấy `author`, `license` và mở được `licenseUrl`, `sourceUrl`, ngay trên màn hoặc sau một lần chạm. `Trip.destinations` không có ảnh, app ghép theo `destinationId`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. URL ảnh chỉ nằm trong bộ nhớ của app, mất khi đóng app (ADR-E11 mục 5).

## 6. Quy tắc nghiệp vụ & Biên

1. **Kiểm ảnh**, cùng luật TASK-138 §6.1: `url` là `https` có tên máy chủ; `author` bỏ khoảng trắng còn khác rỗng; `width`, `height` > 0. Trượt một luật thì bỏ ảnh. `license` rỗng coi như `null`. `licenseUrl`, `sourceUrl` không qua `isOpenableLink` coi như `null`. `photos` giữ thứ tự máy chủ, tối đa 4. Trường `photos` vắng hẳn coi như rỗng.
2. **Tải ảnh:** bộ tải nghe `ImageStream` của ảnh bằng `ImageStreamListener` có `onError`, nhận lời gọi đồng bộ khi ảnh đã trong bộ đệm, `dispose()` các `ImageInfo` nhận được, gỡ khi huỷ; `Image` vẽ ra vẫn phải có `errorBuilder`. Thiếu một trong hai thì lỗi tải, có chứa URL ký, rơi vào nhật ký gỡ lỗi. Ảnh bị đẩy khỏi bộ đệm rồi tải lại lỗi thì `errorBuilder` hiện nền `AppColors.surfaceVariant`, không hiện ảnh đóng gói vì nút ⓘ đang ghi công ảnh máy chủ.
3. **Cỡ giải mã:** ảnh rộng tới 2.048 px, năm thẻ cùng lúc. Giải mã theo khung bằng `ResizeImage`: chiều rộng = `max(rộng khung, cao khung × width / height) × devicePixelRatio`, làm tròn lên, làm tròn tiếp lên bội của 640, không vượt `width` của ảnh. Mỗi cỡ là một khoá bộ đệm và một lần tải riêng, nên chia nấc để các màn dùng chung được ảnh đã tải.
4. **Vì sao provider riêng:** `destinationCatalogProvider` tự huỷ để mở lại màn là gọi lại (TASK-020), và bộ điều khiển thứ tự dựa vào việc nó có đang tồn tại hay không (TASK-083). `destination_order_screen_test.dart` khoá số lượt gọi danh mục là 0, 1, 2. RD-31 đọc ảnh qua đó sẽ đổi các con số này. Test không gắn `destinationPhotosRepositoryProvider` thì provider ở trạng thái lỗi, màn vẽ như trước. Test bọc `appRoot(remoteOverrides…)` thì khác: repository thật đã được gắn nên màn gọi `Dio`. Chạy thử 30/12/2026: `test/trip_create_widget_test.dart` đỏ một ca ("nhiều điểm đến hơn số ngày") vì còn timer chờ. Sửa ở `_host` của file đó: gắn thẳng `destinationPhotosProvider` trả danh sách rỗng, vì gắn lại repository ở scope con không có tác dụng (chú thích có sẵn trên `_host`). Không đổi giá trị kỳ vọng nào.
5. **Đổi tài khoản:** ảnh điểm đến là dữ liệu chung, không xoá khi đăng xuất.
6. **Không log** URL ảnh, liên kết, tác giả, tên nơi. Không đếm lượt bấm.
7. Tra theo tên chỉ khi nơi không có `id` (nháp từ Trang chủ). Không tìm gần đúng, không mượn ảnh nơi khác.
8. Tấm mở từ ảnh đang hiện; ảnh đổi khi tấm đang mở thì tấm giữ nội dung lúc mở.
9. Từ phiếu này thẻ điểm đến luôn đọc provider, nên chú thích "dưới đó màn dựng được cả khi không có ProviderScope" ở chỗ dựng `_OrderRow` trong `trip_info_screen.dart` không còn đúng; sửa chú thích cùng lúc.

## 7. Xử lý lỗi

Không thêm mã lỗi.

| `error_code` | HTTP | messageVi · messageEn | UX |
|---|---|---|---|
| `AUTH_*` | 401 | Theo `_conventions.md` | Luồng phiên hiện có; ảnh dùng bản đóng gói |
| `ACCOUNT_NOT_REGISTERED` | 403 | Theo `account-api.md` | Như trên |
| Mạng, 5xx, sai hình dạng danh mục | — | — | Ảnh dùng bản đóng gói, không báo |
| Không mở được liên kết | — | "Không mở được trang này." | Snackbar, màn giữ nguyên |

## 8. NFR liên quan

- NFR-02, NFR-07 như §6.6.
- Vùng chạm ≥ 48dp, chữ 130% không vỡ bố cục, có nhãn đọc (rule 04).
- Luồng tạo chuyến đi: coverage dòng ≥ 85% (đo ở CI).

## 9. Acceptance Criteria (EARS)

- **AC-T180-1** — WHEN RD-31 có điểm đến mà máy chủ trả `photos` hợp lệ và ảnh đã tải xong, THE SYSTEM SHALL hiện `photos[0]` trên thẻ kèm nút ⓘ.
- **AC-T180-2** — WHILE ảnh máy chủ chưa tải xong, không có hoặc tải lỗi, THE SYSTEM SHALL giữ ảnh đóng gói (hoặc nền nhạt và icon ghim) và không hiện nút ⓘ.
- **AC-T180-3** — WHEN người dùng bấm nút ⓘ, THE SYSTEM SHALL mở tấm "Thông tin ảnh" có tên nơi, tác giả, giấy phép của đúng ảnh đó, không mở Chọn điểm đến và không đổi nơi đang chọn.
- **AC-T180-4** — WHEN người dùng bấm "Giấy phép" hoặc "Xem ảnh gốc", THE SYSTEM SHALL đóng tấm và mở đúng `licenseUrl` hoặc `sourceUrl` ngoài app; IF không mở được, THEN THE SYSTEM SHALL báo "Không mở được trang này.".
- **AC-T180-5** — THE SYSTEM SHALL hiện `coverPhoto` ở danh sách Chọn điểm đến và dòng Thứ tự điểm đến, mỗi ảnh có cách mở tấm sau một lần chạm.
- **AC-T180-6** — IF một ảnh sai hình dạng hoặc thiếu tác giả, THEN THE SYSTEM SHALL bỏ riêng ảnh đó và vẫn hiện đủ danh mục điểm đến.
- **AC-T180-7** — WHEN mở lại RD-31 trong cùng phiên sau khi đã đọc được ảnh, THE SYSTEM SHALL không gọi lại máy chủ để lấy danh mục ảnh; IF lượt trước lỗi, THEN THE SYSTEM SHALL gọi lại một lần khi mở RD-31, Chọn điểm đến hoặc Thứ tự điểm đến.

## 10. Test Cases

| ID | Lớp | Ca | Kỳ vọng |
|---|---|---|---|
| TC-T180-1 | data | Danh mục có `photos` 2 ảnh, `coverPhoto` đủ trường | `Destination.photos.length == 2`, đúng thứ tự; `coverPhoto.width == 320` (AC-1) |
| TC-T180-2 | data | `photos` có ảnh thiếu `author`, ảnh `http`, ảnh `width: 0`, một ảnh đúng; ca hai 5 ảnh đúng | Ca một còn 1 ảnh, danh mục vẫn `Ok`; ca hai còn 4 (AC-6) |
| TC-T180-3 | data | Không có `photos`, `coverPhoto` (dạng v0.4) | `Ok`, `photos` rỗng, `coverPhoto == null` |
| TC-T180-4 | data | `licenseUrl` là `http`, `license` là chuỗi trắng | Ảnh vẫn có; `licenseUrl == null`, `license == null` |
| TC-T180-5 | state | Đọc provider, bỏ theo dõi, đọc lại; ca hai lượt đầu lỗi | Ca một gọi 1 lần; ca hai gọi 2 lần, lần hai có ảnh (AC-7) |
| TC-T180-5b | widget | RD-31 đang mở, lượt đầu lỗi; có mạng lại, mở Chọn điểm đến; ca hai vẫn mất mạng, cuộn hết danh sách | Ca một gọi lần 2, thẻ RD-31 và danh sách có ảnh; ca hai chỉ thêm đúng 1 lượt gọi (AC-7) |
| TC-T180-6 | state | Tra nơi có `id` khớp; không `id`, tên "Đà Lạt"; `id` lạ, tên khớp | Có ảnh; có ảnh; không có ảnh |
| TC-T180-7 | widget | Bộ tải: ảnh tải được; ca hai ảnh lỗi 400; ca ba gỡ rồi dựng lại khi ảnh còn trong bộ đệm. Giả mạng bằng `debugNetworkImageHttpClientProvider` và xoá `imageCache` sau mỗi ca, theo `_testPhotos` ở `place_photo_gallery_test.dart`; không dùng `HttpOverrides` vì `NetworkImage` giữ một client cho cả file test | Ca một `loaded` từ `null` thành khác `null`; ca hai luôn `null`, `takeException() == null`; ca ba khác `null` ngay khung đầu (AC-2) |
| TC-T180-8 | widget | Cỡ giải mã: khung 148×184, ảnh 1920×1280, DPR 2; ca hai ảnh rộng 1200, khung 800×600, DPR 3 | `ResizeImage.width == 640` (552 làm tròn lên nấc 640); `== 1200` (chặn ở bề rộng ảnh) |
| TC-T180-9 | widget | RD-31 hai nơi, ảnh tải xong; bấm ⓘ của nơi thứ hai | Tấm có tên nơi thứ hai và tác giả của nó; không mở Chọn điểm đến (AC-1, 3) |
| TC-T180-10 | widget | Trong tấm bấm "Giấy phép"; mở lại, bấm "Xem ảnh gốc"; ca hai opener trả `false` | Opener nhận đúng hai địa chỉ, tấm đóng; ca hai có "Không mở được trang này." (AC-4) |
| TC-T180-11 | widget | Ảnh `license`, `licenseUrl`, `sourceUrl` đều `null` | Tấm chỉ có tên nơi và "Tác giả" |
| TC-T180-12 | widget | Chọn điểm đến: bấm ⓘ ở dòng chưa chọn | Tấm mở, chip nơi đã chọn không đổi (AC-3, 5) |
| TC-T180-13 | widget | Thứ tự điểm đến: chạm ảnh nhỏ ở dòng hai | Tấm của nơi đó; thứ tự không đổi (AC-5) |
| TC-T180-14 | widget | Bốn trạng thái khi phiên chưa có ảnh: đang tải, `photos` rỗng, 500, mất mạng; ca năm đã tải ảnh rồi mới mất mạng, mở lại màn | Bốn ca đầu: ảnh đóng gói, không nút ⓘ, không snackbar; ca năm: vẫn ảnh máy chủ và nút ⓘ (AC-2) |
| TC-T180-15 | widget | 360dp, chữ 130%, năm nơi, tác giả 60 ký tự; mở tấm | Không tràn; nút ⓘ ≥ 48×48dp, nhãn "Thông tin ảnh Đà Nẵng" |
| TC-T180-16 | widget | Ca có sẵn của RD-06 (`place_photo_gallery_test.dart`) và RD-31, gồm `trip_create_widget_test.dart` | Vẫn xanh, không sửa giá trị kỳ vọng |
| TC-T180-17 | staging | Có token: `fetchAll` | `Ok`; mọi ảnh có `https`, `author` khác rỗng. Không token thì bỏ qua |

Smoke: SP-44 (`TEST_PLAN.md`), phần RD-31.

## 11. Giả định & Câu hỏi mở

- ✅ **A1** (Sang duyệt 30/12/2026) — Sang chốt nút ⓘ trên từng ảnh. Hai chỗ ảnh 56dp không đủ chỗ cho nút 48dp nên phiếu đặt nút cuối dòng (Chọn điểm đến) và dùng cả ảnh làm nút (Thứ tự điểm đến). Chọn điểm đến không dùng cách sau vì người dùng hay chạm ảnh để chọn nơi.
- 🟡 **A2** — Nút nền trắng theo MASTER §4 `IconButton`. Nút cờ của RD-62 và nút trên RD-63 đang nền tối, không đổi trong chain này.
- 🟡 **A3** — Lần đầu trong phiên, ảnh đóng gói hiện trước rồi đổi sang ảnh máy chủ, không có hiệu ứng.
- 🟡 **A4** — Export chưa vẽ nút ⓘ; page spec đã ghi. Design vẽ lại thì chỉ sửa `PhotoInfoButton`.
- 🟡 **A5** — Backend ghi đã nạp 21/21 ảnh lên staging (`travel-backend/docs/progress/journal/2026-12-29-task-174-anh-diem-den.md`), nhưng chưa ai gọi route bằng tài khoản. TC-T180-17 và SP-44 kiểm việc này.

## 12. Files to Create/Modify

- `lib/core/models/models.dart` — sửa (`DestinationPhoto`; `Destination.photos`, `coverPhoto`)
- `lib/core/shared/destinations/data/dto/destination_dto.dart` — sửa
- `lib/core/shared/destinations/data/dto/destination_dto.freezed.dart` — sinh lại
- `lib/core/shared/destinations/data/dto/destination_dto.g.dart` — sinh lại
- `lib/core/shared/destinations/state/destination_photos_provider.dart` — tạo mới
- `lib/core/shared/destinations/presentation/destination_photo_loader.dart` — tạo mới
- `lib/core/shared/photos/photo_info_sheet.dart` — tạo mới (tấm, `PlaceLinkRow`, `PhotoInfoButton`)
- `lib/core/di/data_overrides.dart` — sửa (gắn `destinationPhotosRepositoryProvider`)
- `lib/features/place/presentation/widgets/place_photo_gallery.dart` — sửa (dùng tấm chung; `export` `PlaceLinkRow` để nơi khác không phải đổi import)
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sinh lại
- `lib/core/l10n/gen/app_localizations_vi.dart` — sinh lại
- `test/core/shared/destinations/remote_destination_catalog_repository_test.dart` — sửa (thêm ca)
- `test/core/shared/destinations/destination_photos_provider_test.dart` — tạo mới
- `test/core/shared/destinations/destination_photo_loader_test.dart` — tạo mới
- `test/core/shared/photos/photo_info_sheet_test.dart` — tạo mới
- `test/core/di/data_overrides_test.dart` — sửa (thêm ca)
- `test/features/trip_create/trip_info_photos_test.dart` — tạo mới
- `test/trip_create_widget_test.dart` — sửa (`_host` gắn `destinationPhotosProvider` rỗng, §6.4)
- `test/staging/destinations_staging_test.dart` — sửa (thêm ca)
