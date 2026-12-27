# TASK-138: RD-06 ảnh thật, ghi công ảnh và ba liên kết ngoài (F-58, CR-014 đợt 2, B-23)

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none. Nối tiếp TASK-114 (PR #120) và TASK-119, cả hai đã merge; phiếu này gỡ TASK-119 §11 A5 (ảnh) và B-23 (liên kết ngoài). Bản đồ nhỏ của B-23 vẫn thuộc phiếu ghim bản đồ
**Dependencies**: none. `place-api.md` v0.4 (contract, signed; CASC-E-037). OpenAPI staging đọc 27/12 có `PhotoResponse {url, width, height, author, license, licenseUrl, sourceUrl}`, `PlaceResponse.coverPhoto`, `PlaceDetailResponse.photos`. Dữ liệu ảnh thật chưa chắc đã có (`registry.md`: ảnh "TASK-115, chưa lên"): code và test bằng dữ liệu giả theo contract, không chờ backend
**Parallel**: no — đụng `pubspec.yaml` (TASK-030, 034, 035, 037–040, 042–044) và `lib/core/l10n/arb/app_vi.arb` cùng hai file sinh mã `lib/core/l10n/gen/` (TASK-035–039, 043, 044, 087, 088, 094, 107, 121, 122, 124), các phiếu này chưa vào `main`. Phiếu này chỉ thêm dòng vào các file đó; ai merge sau thì rebase, chạy lại `flutter pub get` và sinh lại mã l10n. Kiểm bằng `TASKS_DIR=<thư mục phiếu travel-spec, nhánh app/spec/task-138-rd-06-anh> task-collision.sh "Hoàn thiện" TASK-138` (27/12), đối chiếu `git log origin/main` cùng ngày. Từng chỗ trùng:
- Mười file của `lib/features/place/` và `test/` (gồm `test/staging/place_staging_test.dart`): chỉ trùng TASK-114, TASK-119, đều đã vào `main`.
- `lib/core/design_system/tokens/app_icons.dart`, `docs/tech-stack-deps.md`: các phiếu trùng (TASK-031, 041, 052, 082, 086, 089, 099, 119, 125) đều đã vào `main`. Phiếu này chỉ thêm hai hằng icon ở cuối nhóm và một dòng bảng.
- `pubspec.yaml`: trùng TASK-030, 034, 035, 037, 038, 039, 040, 042, 043, 044, chưa vào `main`. Phiếu này chỉ thêm một dòng `url_launcher` vào `dependencies`; ai merge sau thì rebase rồi chạy lại `flutter pub get`. `pubspec.lock` sinh lại theo.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã `lib/core/l10n/gen/`: trùng TASK-035–039, 043, 044, 087, 088, 094, 107, 121, 122, 124, chưa vào `main`. Phiếu này chỉ thêm khoá tiền tố `placeDetail`; ai merge sau thì rebase rồi sinh lại mã l10n.
**Trạng thái**: Nháp 27/12, `/task-review` vòng 2 **PASS**, chờ Sang duyệt. Quy trình cỡ L (rule 11): thêm package `url_launcher`, 23 file. `/task-review` 27/12 vòng 1: NEEDS-FIX (dải ảnh lệch prototype chưa ghi lý do, icon dòng nhà cung cấp, hai ca test ảnh thiếu `runAsync`, URL ký có thể vào nhật ký gỡ lỗi, phạm vi B-06, dòng `Parallel`), đã sửa cả sáu; vòng 2 **PASS**, một ghi chú nhỏ về cách tìm icon ở TC-T138-15 đã sửa cùng lượt. Lời chốt của Sang 27/12 ở journal `docs/progress/journal/2026-12-27-task-138-anh-dia-diem.md` (travel-connect): thêm `url_launcher` (giữ sau khi biết đã có kênh `vn.travelconnect.app/legal`), bố cục ghi công ảnh, làm luôn ba liên kết của B-23.

## 1. Mục đích & Phạm vi

Trang chi tiết địa điểm (RD-06) đang luôn hiện khung biểu tượng thay cho ảnh, và ẩn ba liên kết ngoài (B-23), vì contract chưa có ảnh và app chưa mở được trang ngoài. `place-api.md` v0.4 đã có ảnh. Ảnh lấy từ Wikimedia Commons theo giấy phép CC, nên contract §3.7 buộc app hiện tác giả, giấy phép và mở được trang giấy phép, trang ảnh gốc. Phiếu này:

- Hiện tối đa 5 ảnh thật ở đầu trang chi tiết, vuốt ngang; ảnh bìa nhỏ trên thẻ nơi gần đó.
- Ghi công ảnh: một dòng dưới ảnh đang xem, bấm vào mở tấm "Thông tin ảnh" có hai liên kết.
- Thêm `url_launcher` và một seam mở liên kết ngoài ở `lib/core/links/`.
- Mở ba liên kết đang ẩn: nguồn bài giới thiệu, trang nhà cung cấp, Chỉ đường bằng Google Maps.

**Trong phạm vi:**
- Đọc `Place.coverPhoto`, `PlaceDetail.photos`, kiểu `Photo` (v0.4); `Place.providerUrl` (v0.1); `introduction.sourceUrl` (v0.2).
- Dải ảnh ở trang chi tiết, ảnh bìa ở thẻ nơi gần đó, dòng ghi công, tấm "Thông tin ảnh".
- Seam `ExternalLinkOpener`, chỉ file này import `url_launcher`.
- Dòng liên kết nguồn dưới bài giới thiệu; dòng "Xem trên trang nhà cung cấp"; nút Chỉ đường ở thanh trên và trong phần Bản đồ.

**Ngoài phạm vi:**
- Bản đồ nhỏ trong phần Bản đồ (B-23, phiếu ghim bản đồ). Phần Bản đồ vẫn hiện toạ độ như TASK-114, thêm nút Chỉ đường.
- Nút "Gửi cho bạn bè", "Tuỳ chọn" ở thanh trên, nút "+" nổi: thuộc phiếu Lưu, Đánh giá, Đề xuất sửa.
- Bấm số để gọi (`tel:`, TASK-119 §11 A7): làm được khi có seam này nhưng không nằm trong lời chốt; để phiếu sau.
- Ghi công trên thẻ nơi gần đó: contract §3.7 chỉ buộc ở trang chi tiết (§11 A4).
- Ảnh ở danh sách khác (RD-02, RD-04, RD-18, RD-57): thuộc phiếu của từng màn.
- Gộp kênh `vn.travelconnect.app/legal` (Auth, Cài đặt) vào seam mới: việc dọn sau (§11 A1).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-58 (Must, SCR-EU-06: 06, 06b, 06d–06g): "Chi tiết địa điểm: ảnh, … bản đồ nhỏ, nơi gần trong 15 km" |
| PRD | `docs/rd-spec/PRD.md` FR-KP-58 (ảnh, liên kết nhà cung cấp), AC-KP-58.1 (thiếu không hiện 0) · PRD-GD1 F-GD1-25 AC-F25.1 → F25.3 (liên kết nhà cung cấp: mở trang, không ghi lượt bấm, không gắn tham số, không có thì ẩn), AC-F34.8 (bài giới thiệu có đường dẫn nguồn) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 (Khám phá: địa điểm) |
| Business rule | BR-01 · BRULE-ATP-50 (CR-014: ảnh có tác giả, giấy phép) |
| NFR | NFR-02 (không log nội dung, URL) · NFR-07 (không thu analytics, không đo lượt bấm) |
| CR | `afp-ecosystem/cr/CR-014-anh-dien-thoai-loai-quan.md` đợt 2 (§5 field ảnh, bảng ghi công Wikimedia, "App hiện tác giả, giấy phép và liên kết ở trang chi tiết", "App không lấy ảnh thẳng từ trang nguồn") |
| ADR | ADR-E11 mục 5 (URL ký, không lưu lâu dài), mục 10 (ảnh địa điểm do đội nạp; "chờ Sang duyệt", §11 A6) |
| Design | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md`: Bố cục ("Dải ảnh vuốt ngang", "Bài giới thiệu … kèm liên kết tới trang nguồn", "Chỉ đường bằng Google Maps", "Xem trên trang nhà cung cấp"), Đi vào và đi ra ("Chỉ đường mở Google Maps ngoài app"), Dữ liệu hiển thị (Ảnh; "Tác giả, giấy phép ảnh (bố cục chưa vẽ, CR-014)"; Trang nhà cung cấp). Export `afp-design/app/exports/screens/rd-06-chi-tiet-dia-diem.png`, `rd-06-chi-tiet-dia-diem@states.png` (RD-06, 06b, 06d). Prototype `afp-design/app/prototype/man-06.js` (chữ nút). MASTER §3.5 (ảnh thật có tác giả, giấy phép; chưa có ảnh thì khung theo loại), §4 (`IconButton` trên ảnh nền trắng, `PlaceDetail`, `BottomSheet`, `ListRow`, `Snackbar`) |
| Contract | `afp-ecosystem/api-contracts/place-api.md` v0.4 (signed) §2.2, §3.1 `coverPhoto`, `providerUrl`, §3.5 `introduction`, `photos`, §3.7 `Photo`, §5 mẫu `…e0101` (có ảnh), `…e0107`–`…e0108` (có `providerUrl`). `registry.md` dòng chi tiết, nơi gần: `impl`, ảnh "TASK-115, chưa lên" |
| Consumer | Người dùng cuối (EU) |
| Chain | Không. Mở rộng TASK-114, TASK-119 cùng `lib/features/place/`; không đổi hành vi đã nghiệm thu |

## 3. Yêu cầu chức năng

- **FR-T138-1 — Đọc field ảnh và liên kết.**
  - `PlaceDto` thêm `coverPhoto` (`PhotoDto?`), `providerUrl` (`String?`). `PlaceDetailDto` thêm `photos` (`List<PhotoDto>`, mặc định rỗng). `IntroductionDto` thêm `sourceUrl` (`String?`).
  - `PhotoDto {url, width, height, author, license?, licenseUrl?, sourceUrl?}` theo §3.7.
  - Một ảnh sai hình dạng (thiếu trường bắt buộc, sai kiểu) chỉ bỏ riêng ảnh đó: `coverPhoto` thành `null`, phần tử `photos` bị loại. Không trả `ServerFailure` cho cả trang (cùng cách §6.6 của TASK-114 với nơi gần). Cách làm: hàm `fromJson` riêng qua `@JsonKey`, bắt lỗi từng ảnh.
  - Mapper đổi sang domain `PlaceImage {url, width, height, author, license?, licenseUrl?, sourceUrl?}`, theo luật kiểm ở §6.1. Mọi URL đọc bằng `Uri.tryParse`, không dùng `Uri.parse`: chuỗi URL hỏng chỉ làm mất ảnh hoặc liên kết đó, không làm cả trang thành `ServerFailure`. Mapper (tầng data) import `isOpenableLink` từ seam `lib/core/links/` để dùng chung một luật; đó là hàm thuần, không gọi `url_launcher`. `PlaceInfo` thêm `coverPhoto` (`PlaceImage?`), `providerUrl` (`Uri?`); `PlaceDetail` thêm `photos` (`List<PlaceImage>`, mặc định rỗng), `introductionSourceUrl` (`Uri?`). `PlaceDetail.introduction` giữ kiểu `String?` như TASK-114.
- **FR-T138-2 — Seam mở liên kết ngoài.**
  - Tạo `lib/core/links/external_link_opener.dart`: `abstract interface class ExternalLinkOpener { Future<bool> open(Uri uri); }`, bản thật `UrlLauncherLinkOpener`, provider `externalLinkOpenerProvider`. Đây là file duy nhất import `url_launcher` (rule 03 luật 4).
  - `open` chỉ nhận liên kết qua được `isOpenableLink` (§6.2); liên kết khác trả `false`, không gọi `url_launcher`.
  - Gọi `launchUrl(uri, mode: LaunchMode.externalApplication)`: mở bằng trình duyệt hoặc app ngoài (Google Maps tự bắt liên kết của nó). Trả kết quả của `launchUrl`; ném lỗi thì trả `false`.
  - `UrlLauncherLinkOpener` nhận hàm mở qua tham số hàm dựng, mặc định là `launchUrl`, để test thay được mà không cần kênh nền tảng.
  - Không dùng `canLaunchUrl`, không thêm `<queries>`, không sửa `AndroidManifest.xml` (§6.5).
- **FR-T138-3 — Dải ảnh ở trang chi tiết.**
  - `PlaceDetail.photos` có phần tử: khung ảnh đầu trang (cùng vị trí, tỉ lệ 16:9, bo góc `AppRadius.md` như TASK-114) thành `PageView` vuốt ngang, mỗi trang một ảnh `Image.network` với `BoxFit.cover`.
  - Có từ 2 ảnh: nhãn đếm "{i}/{n}" ở góc dưới phải của ảnh, nền `AppColors.surface` (MASTER §4: trên ảnh luôn có nền trắng).
  - Đang tải và tải lỗi: trang đó hiện khung theo loại như TASK-119 (`placeKindIcon`, cỡ 48), không văng lỗi, không chặn phần dưới. Mọi `Image.network` của phiếu (ở đây và FR-T138-5) **bắt buộc** có `errorBuilder` và `frameBuilder` (hoặc `loadingBuilder`). Thiếu `errorBuilder` thì `NetworkImageLoadException`, có chứa URL ký, rơi vào `FlutterError.onError`, và bản dev, staging sẽ ghi URL đó vào nhật ký gỡ lỗi (`lib/core/debug_log/capture/error_capture.dart`), trái §6.4.
  - `photos` rỗng: giữ nguyên khung theo loại như hiện tại, không có dòng ghi công.
  - Trang chi tiết chỉ dùng `photos`, không dùng `place.coverPhoto` (bản thu nhỏ 320×320).
- **FR-T138-4 — Ghi công ảnh.**
  - Ngay dưới dải ảnh là dòng ghi công của ảnh đang xem: "Ảnh: {author} · {license}"; `license == null` thì "Ảnh: {author}". Vuốt sang ảnh khác thì dòng đổi theo.
  - Ảnh có `licenseUrl` hoặc `sourceUrl`: cả dòng bấm được (cao ≥ 48dp), cuối dòng có `AppIcons.caretRight`. Bấm thì mở tấm "Thông tin ảnh". Ảnh không có cả hai: dòng chỉ là chữ, không có mũi tên, không bấm được.
  - Tấm "Thông tin ảnh" (mở bằng `showAppSheet` ở `lib/core/widgets/app_widgets.dart`, kiểu `BottomSheet` MASTER §4): tiêu đề "Thông tin ảnh", nút đóng; dòng "Tác giả" với `author`; dòng "Giấy phép" với `license` (chỉ khi `license != null`), có `AppIcons.arrowSquareOut` và bấm được khi có `licenseUrl`; dòng "Xem ảnh gốc" với `AppIcons.arrowSquareOut` (chỉ khi có `sourceUrl`).
  - Bấm một dòng liên kết: đóng tấm, rồi gọi `ExternalLinkOpener.open` với đúng URL đó.
- **FR-T138-5 — Ảnh bìa trên thẻ nơi gần đó.**
  - `place.coverPhoto != null`: vùng ảnh 168×88 của thẻ hiện `Image.network` (`BoxFit.cover`, có `errorBuilder` và `frameBuilder` như FR-T138-3). Đang tải hoặc lỗi thì hiện khung theo loại như TASK-119 (icon cỡ 32).
  - `coverPhoto == null`: giữ nguyên khung theo loại.
  - Thẻ không có dòng ghi công. Nhãn trình đọc của thẻ giữ nguyên "{tên}, cách {khoảng cách}" (TC-T114-16).
- **FR-T138-6 — Ba liên kết ngoài (B-23).**
  - **Nguồn bài giới thiệu:** có `introduction` và `introductionSourceUrl` thì dưới đoạn giới thiệu có dòng "Xem nguồn bài viết" (cao ≥ 48dp, `AppIcons.arrowSquareOut`), bấm thì mở URL đó. Không có URL hợp lệ thì chỉ hiện chữ bài, như TASK-114.
  - **Trang nhà cung cấp:** `providerUrl` hợp lệ thì có dòng hai tầng "Xem trên trang nhà cung cấp" / "Ứng dụng không đặt chỗ hay thanh toán." với `AppIcons.arrowSquareOut` (chữ theo prototype `man-06.js`; icon theo MASTER `ListRow`: "Mở ra ngoài app thì có icon mũi tên ra", thay cho `caret-right` của prototype, cùng icon với hai dòng liên kết ngoài khác trên màn), ngay sau phần Bản đồ, trước dải "Tham quan gần đây". Bấm thì mở đúng `providerUrl`, không gắn tham số, không ghi lượt bấm (AC-F25.2). `null` hoặc không hợp lệ thì không có dòng (AC-F25.3).
  - **Chỉ đường:** `place.coordinates != null` thì thanh trên (`AppHeader.trailing`) có `IconButton` icon `AppIcons.navigationArrow`, tooltip và nhãn đọc "Chỉ đường bằng Google Maps"; phần Bản đồ khi mở có thêm nút tonal "Chỉ đường" dưới dòng toạ độ. Cả hai mở `https://www.google.com/maps/dir/?api=1&destination={lat},{lng}` (§6.3). `coordinates == null` thì không có cả hai; trang đang tải hoặc lỗi thì thanh trên không có nút.
  - `ExternalLinkOpener.open` trả `false` ở bất kỳ liên kết nào của trang thì hiện snackbar "Không mở được trang này." (§7).

## 4. Giao diện & Trạng thái

Màn `PlaceDetailScreen` (RD-06). Giữ bố cục TASK-114, TASK-119; đổi và thêm như sau, mọi màu, khoảng cách, chữ lấy từ `lib/core/design_system/tokens/` (rule 08 luật 2):

- **Dải ảnh** thay khung ảnh đầu trang khi có ảnh (FR-T138-3). Trình đọc: mỗi ảnh một nút ngữ nghĩa `image: true`; 1 ảnh đọc "Ảnh {tên nơi}" (theo `aria-label` của prototype), từ 2 ảnh đọc "Ảnh {i} trên {n}, {tên nơi}". Nhãn đếm "{i}/{n}" bỏ khỏi cây ngữ nghĩa vì câu đọc đã có số.
- **Dòng ghi công** (FR-T138-4): chữ `AppTypography.caption`, màu `AppColors.textSecondary`, sát dưới ảnh. Chữ 130% thì xuống dòng, không cắt. Khi bấm được thì là một nút ngữ nghĩa đọc nguyên câu ghi công.
  - Page spec ghi "bố cục chưa vẽ, CR-014". Sang chốt 27/12 dựng theo kiểu "Dòng dưới ảnh + tấm" (rule 08 luật 1, có ghi vết). Design vẽ lại thì chỉ sửa `place_photo_gallery.dart`.
- **Tấm "Thông tin ảnh"**: dòng theo kiểu `ListRow` (MASTER §4), mỗi dòng bấm được ≥ 48dp.
- **Dòng "Xem nguồn bài viết"**, **dòng nhà cung cấp**, **nút Chỉ đường** (FR-T138-6). Nút ở thanh trên ≥ 48dp. Nút "Chỉ đường" trong phần Bản đồ dùng `FilledButton.tonal` với icon `navigationArrow`, theo export RD-06b.
- **Màn 360dp, chữ 130%**: tác giả, giấy phép dài, ba dòng liên kết và thanh trên có nút Chỉ đường đều không tràn.

Chữ mới (khoá ARB, tiền tố `placeDetail`):

| Chỗ | Chữ |
|---|---|
| Dòng ghi công | "Ảnh: {author} · {license}" · "Ảnh: {author}" |
| Nhãn đọc của ảnh | "Ảnh {name}" · "Ảnh {index} trên {count}, {name}" |
| Nhãn đếm | "{index}/{count}" |
| Tấm | "Thông tin ảnh" · "Tác giả" · "Giấy phép" · "Xem ảnh gốc" · nút đóng "Đóng" |
| Bài giới thiệu | "Xem nguồn bài viết" |
| Nhà cung cấp | "Xem trên trang nhà cung cấp" · "Ứng dụng không đặt chỗ hay thanh toán." |
| Chỉ đường | "Chỉ đường bằng Google Maps" (thanh trên) · "Chỉ đường" (phần Bản đồ) |
| Snackbar | "Không mở được trang này." |

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | Như TASK-114. Thanh trên không có nút Chỉ đường |
| Rỗng | Không áp dụng (như TASK-114) |
| `photos` rỗng | Khung theo loại, không có dòng ghi công |
| 1 ảnh | Ảnh, không có nhãn đếm, có dòng ghi công |
| 2–5 ảnh | Vuốt ngang, nhãn "{i}/{n}", dòng ghi công theo ảnh đang xem |
| Ảnh đang tải, tải lỗi | Khung theo loại ở đúng trang đó |
| Ảnh đội tự chụp (`license`, `licenseUrl`, `sourceUrl` đều `null`) | "Ảnh: {author}", không bấm được |
| Thẻ nơi gần có, không có `coverPhoto` | Ảnh bìa · khung theo loại |
| Có, không có `providerUrl`, `introductionSourceUrl`, `coordinates` | Có, không có dòng hoặc nút tương ứng |
| Mở liên kết không được | Snackbar "Không mở được trang này." |

## 5. Giao diện tích hợp & Dữ liệu

Không thêm route. Hai route của TASK-114 giữ nguyên request: `GET /api/app/v1/place/places/{placeId}`, `GET /api/app/v1/place/places/{placeId}/nearby?type&limit=10&offset=0`. Phản hồi bọc envelope `{success, data}` như cũ.

Field đọc thêm (trích `place-api.md` v0.4; không thêm field):

| Kiểu | Field · kiểu · null | Ràng buộc trong contract |
|---|---|---|
| `Place` | `coverPhoto` `Photo`? | Từ v0.4. Bản thu nhỏ 320×320 của ảnh đầu, cho thẻ và danh sách. `null` ⇒ khung theo loại |
| `Place` | `providerUrl` string (URL)? | Đường dẫn tĩnh tới nhà cung cấp; `null` thì không hiện liên kết (AC-F25.3) |
| `PlaceDetail` | `photos` `Photo[]` | Từ v0.4. Tối đa 5, bản lớn; phần tử đầu cùng ảnh với `coverPhoto` nhưng khác `url`, `width`, `height`; rỗng ⇒ khung theo loại |
| `PlaceDetail` | `introduction.sourceUrl` string (URL) | `introduction` có thì `sourceUrl` luôn có; App mở trang ngoài (AC-F34.8) |
| `Photo` | `url` string `https` | URL ký do Backend sinh mỗi lần trả; App không lưu lâu dài |
| `Photo` | `width`, `height` integer | px. `coverPhoto` 320×320 cắt giữa; `photos` cạnh dài tối đa 2048 |
| `Photo` | `author` string | Tác giả ảnh hoặc tên đội |
| `Photo` | `license` string? | Ví dụ `CC BY-SA 4.0`; `null` = ảnh đội tự chụp |
| `Photo` | `licenseUrl` string (URL)? | `null` khi giấy phép không có trang |
| `Photo` | `sourceUrl` string (URL)? | Trang ảnh gốc; `null` = ảnh đội tự chụp |

Contract §3.7: "App **phải** hiện `author`, `license` và mở được `licenseUrl`, `sourceUrl` ở trang chi tiết. Trường `null` thì ẩn."

Vẫn không đọc: `destinationId`, `interestTags`, `source`, `isEstimate`.

Mẫu contract §5: `…e0101` có `coverPhoto` và một phần tử `photos` (URL mẫu, không mở được ảnh), có `introduction`; `…e0107`–`…e0108` có `providerUrl`. Các nơi mẫu khác `coverPhoto = null`, `photos` rỗng.

**Liên kết ra ngoài app (không phải API):** trang giấy phép, trang ảnh gốc, nguồn bài, trang nhà cung cấp, Google Maps. App chỉ chuyển URL cho trình duyệt hoặc app ngoài, không gọi, không đọc nội dung các trang đó (rule 09; page spec "Chỉ đường mở Google Maps ngoài app").

## 5b. Data model & Migration

n/a: không lưu cục bộ. URL ảnh chỉ nằm trong state của màn và trong bộ nhớ đệm ảnh (`ImageCache`, chỉ trong RAM) của Flutter; không ghi xuống đĩa (ADR-E11 mục 5, CR-014 §5: "App không lưu lâu dài").

## 6. Quy tắc nghiệp vụ & Biên

1. **Kiểm ảnh ở mapper** (xét theo thứ tự, trượt một luật thì bỏ ảnh đó):
   - `url` phải là URL tuyệt đối `https` có tên máy chủ (contract: "string `https`"). Sai ⇒ bỏ ảnh; không tải ảnh qua `http`.
   - `author` sau khi cắt khoảng trắng hai đầu phải khác rỗng. Rỗng ⇒ bỏ ảnh, vì ảnh CC không ghi được tác giả thì không được hiện (§3.7, CR-014 §5.3).
   - `width`, `height` phải > 0. Sai ⇒ bỏ ảnh.
   - `license` cắt khoảng trắng; rỗng thì coi như `null`.
   - `licenseUrl`, `sourceUrl` không qua `isOpenableLink` (§6.2) thì coi như `null` (ẩn liên kết, ảnh vẫn hiện).
   - Sau khi lọc, `photos` giữ thứ tự máy chủ trả, lấy tối đa 5 phần tử đầu.
2. **`isOpenableLink(Uri)`** (hàm công khai ở seam, mapper và seam cùng dùng): đúng khi `scheme == 'https'`, `host` khác rỗng và `userInfo` rỗng. Cùng luật với `openLegalDocument` trong `MainActivity.kt`. `providerUrl`, `introduction.sourceUrl` không qua luật này thì coi như `null`.
3. **Liên kết Chỉ đường:** `Uri.https('www.google.com', '/maps/dir/', {'api': '1', 'destination': '$lat,$lng'})`, `lat`, `lng` lấy nguyên giá trị `double` máy chủ trả (`toString()`), không làm tròn. Đây là dạng Maps URLs công khai của Google, không cần khoá; chỉ chuyển toạ độ của nơi đến, không chuyển vị trí người dùng. Máy có Google Maps thì app Maps mở; không có thì trình duyệt mở.
4. **Không log** URL ảnh (URL ký), URL liên kết, toạ độ, tên nơi, `placeId`, tác giả (NFR-02). Không đếm, không ghi lượt bấm liên kết (AC-F25.2, NFR-07).
5. **Android:** `launchUrl` chế độ `externalApplication` mở intent `VIEW` cho `https`; `url_launcher_android` tự bắt `ActivityNotFoundException`. Không dùng `canLaunchUrl` nên không cần khai `<queries>`. Plugin gộp thêm một activity nội bộ (`WebViewActivity`, `exported=false`) vào manifest gộp, không thêm quyền. Sau khi build phải chạy `bash scripts/ci/check-android.sh devDebug` và lệnh phải qua: quyền trong manifest gộp không khác danh sách lệnh cho phép (`INTERNET`, `ACCESS_NETWORK_STATE`, `…DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`). Thử máy thật mà không mở được trang thì dừng, báo lại; thêm `<queries>` là đổi phạm vi, phải review lại.
6. **Dependency** (hard rule #5 treo theo `00-authority` §C, Sang chốt 27/12): `url_launcher` ghim đúng `6.3.3` (pub.dev, phát hành 02/10/2026, Flutter ≥ 3.41, tương thích Flutter 3.47.9 đang ghim). License BSD-3-Clause, nhà phát hành `flutter.dev`; kiểm lại bằng LICENSE trong pub cache khi ghim. Cùng lượt thêm một dòng vào `docs/tech-stack-deps.md`, theo khuôn các dòng `share_plus`, `path_provider`, ghi cả các gói `url_launcher_*` bị kéo theo. Data safety: `url_launcher` không thu dữ liệu, không đổi khai báo.
7. **Không đổi hành vi TASK-114, TASK-119.** Mọi TC-T114-*, TC-T119-* vẫn xanh, không sửa giá trị kỳ vọng nào. Fake mặc định `photos` rỗng, `coverPhoto`, `providerUrl`, `introductionSourceUrl` `null`, nên mọi ca cũ vẫn thấy khung theo loại. Fake `placeInfo()` có toạ độ mặc định, nên từ nay các ca cũ có thêm nút Chỉ đường ở thanh trên; đã soát 27/12: không ca TC-T114-*, TC-T119-* nào đếm `IconButton` hay đo bố cục thanh trên.

## 7. Xử lý lỗi

Không thêm mã lỗi. Bảng lỗi của TASK-114 §7 (`PLACE_NOT_FOUND` 404 "Không tìm thấy địa điểm." / "Place not found.", lỗi mạng, 5xx) giữ nguyên.

| Tình huống | Xử lý |
|---|---|
| `coverPhoto` sai hình dạng | `coverPhoto = null`, nơi vẫn hiện, thẻ hiện khung theo loại |
| Một phần tử `photos` sai hình dạng hoặc trượt §6.1 | Bỏ riêng ảnh đó; còn ảnh khác thì hiện; hết ảnh thì khung theo loại |
| `photos` vắng hẳn (phản hồi dạng v0.3) | Coi như rỗng, không lỗi |
| Tải ảnh lỗi (mạng, 403, URL mẫu không mở được) | Khung theo loại ở đúng trang đó, không snackbar, không văng lỗi |
| `licenseUrl`, `sourceUrl`, `providerUrl`, `introduction.sourceUrl` không hợp lệ | Coi như `null`, ẩn liên kết |
| `ExternalLinkOpener.open` trả `false` hoặc `launchUrl` ném lỗi | Snackbar "Không mở được trang này.", không có nút Thử lại; trang giữ nguyên |
| Bấm liên kết liên tiếp hai lần | Mỗi lần gọi `open` một lần; không chặn, không văng lỗi |

## 8. NFR liên quan

- NFR-02: không log URL, toạ độ, tên, id, tác giả.
- NFR-07, AC-F25.2: không analytics, không đếm lượt bấm, không gắn tham số vào `providerUrl`.
- Accessibility: mọi dòng, nút bấm được ≥ 48dp; ảnh có nhãn đọc; chữ 130% không vỡ.
- Rule 04: field lạ bỏ qua; thiếu thì ẩn, không hiện chuỗi rỗng.
- Hiệu năng: ảnh tải lười theo trang (`PageView` chỉ dựng trang đang xem và trang kề), tải lỗi không chặn phần dưới.
- Coverage ≥ 70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-T138-1** — WHEN `PlaceDetail.photos` có ảnh hợp lệ, THE SYSTEM SHALL hiện các ảnh đó ở đầu trang, vuốt ngang được, có nhãn "{i}/{n}" khi từ 2 ảnh.
- **AC-T138-2** — WHEN trang đang hiện một ảnh, THE SYSTEM SHALL hiện ngay dưới ảnh dòng "Ảnh: {tác giả} · {giấy phép}" của chính ảnh đó (bỏ phần giấy phép khi `license` là `null`).
- **AC-T138-3** — WHEN người dùng bấm dòng ghi công của ảnh có `licenseUrl` hoặc `sourceUrl`, THE SYSTEM SHALL mở tấm "Thông tin ảnh"; WHEN bấm dòng giấy phép hoặc "Xem ảnh gốc" trong tấm, THE SYSTEM SHALL đóng tấm và mở đúng `licenseUrl` hoặc `sourceUrl` ngoài app.
- **AC-T138-4** — WHEN `photos` rỗng, hoặc một ảnh đang tải hay tải lỗi, THE SYSTEM SHALL hiện khung theo loại ở chỗ đó, không báo lỗi cho cả trang.
- **AC-T138-5** — WHEN thẻ nơi gần đó có `coverPhoto`, THE SYSTEM SHALL hiện ảnh bìa trong vùng ảnh của thẻ, giữ nguyên nhãn trình đọc của thẻ.
- **AC-T138-6** — WHEN nơi có `introduction.sourceUrl`, `providerUrl` hoặc `coordinates` hợp lệ, THE SYSTEM SHALL hiện tương ứng dòng "Xem nguồn bài viết", dòng "Xem trên trang nhà cung cấp", nút Chỉ đường; bấm thì mở đúng URL ngoài app (Chỉ đường theo §6.3); WHEN giá trị là `null` hoặc không hợp lệ, THE SYSTEM SHALL không hiện chỗ đó.
- **AC-T138-7** — WHEN mở liên kết không được, THE SYSTEM SHALL hiện snackbar "Không mở được trang này." và giữ nguyên trang.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T138-1 | data | `fetchDetail`, máy chủ trả nơi có `coverPhoto`, `providerUrl: "https://booking.example.test/p1"`, `introduction {text, sourceUrl: "https://example.org/chua-cau"}`, hai `photos` đủ trường (ảnh 2 `license`, `licenseUrl`, `sourceUrl` đều `null`) | `place.coverPhoto` có `url`, `width: 320`; `place.providerUrl` đúng URI; `introductionSourceUrl` đúng URI; `photos.length == 2`, đúng thứ tự, ảnh 2 có `license`, `licenseUrl`, `sourceUrl` `null` |
| TC-T138-2 | data | `photos` gồm năm ảnh: hợp lệ; `url: "http://…"`; `author: "  "`; `width: "1200"` (sai kiểu); hợp lệ | `Ok`, còn hai ảnh hợp lệ, đúng thứ tự (§6.1, §7) |
| TC-T138-3 | data | `coverPhoto` thiếu `author`; ca thứ hai `photos` có 7 ảnh hợp lệ | Ca một `Ok`, `coverPhoto == null`, các field khác của nơi đúng; ca hai `photos.length == 5`, là 5 ảnh đầu |
| TC-T138-4 | data | `providerUrl` lần lượt `"http://a.test"`, `"javascript:alert(1)"`, `"https://u@a.test"`, `"not a url"`, `"https://["` (`Uri.parse` sẽ ném lỗi); một ảnh có `licenseUrl: "http://cc.test"`, `license: "  "`; ảnh thứ hai có `url: "https://["` | `Ok` mọi ca; `providerUrl == null` cả năm ca; ảnh một vẫn giữ, `licenseUrl == null`, `license == null`; ảnh thứ hai bị bỏ |
| TC-T138-5 | data | Phản hồi chi tiết và nơi gần không có `coverPhoto`, `photos`, `providerUrl`, `introduction.sourceUrl` (dạng TASK-119) | `Ok`, `photos` rỗng, ba field kia `null` |
| TC-T138-6 | data | Nơi gần có một mục có `coverPhoto` hợp lệ | Mục đó `place.coverPhoto` khác `null`, đúng `url` |
| TC-T138-7 | unit | `isOpenableLink` với `https://a.test/x`, `https://a.test`, `http://a.test`, `https://`, `https://u:p@a.test`, `mailto:a@b.test`, `geo:1,2` | Lần lượt `true`, `true`, `false`, `false`, `false`, `false`, `false` |
| TC-T138-8 | unit | `UrlLauncherLinkOpener` với hàm mở giả: (a) `https://a.test` hàm giả trả `true`; (b) hàm giả trả `false`; (c) hàm giả ném lỗi; (d) `http://a.test` | (a) `true`, hàm giả nhận đúng URI và `LaunchMode.externalApplication`; (b) `false`; (c) `false`; (d) `false`, hàm giả không được gọi |
| TC-T138-9 | widget | Ba ảnh: (A, `CC BY-SA 4.0`), (B, `CC BY 4.0`), (C, `null`); `HttpOverrides` trả ảnh 1×1 | Thấy "1/3", "Ảnh: A · CC BY-SA 4.0"; vuốt trái một lần thấy "2/3", "Ảnh: B · CC BY 4.0"; lần nữa "3/3", "Ảnh: C"; có ba nút ngữ nghĩa ảnh, nút đầu đọc "Ảnh 1 trên 3, {tên}" (AC-T138-1, 2) |
| TC-T138-10 | widget | Một ảnh | Không có chữ "1/1"; nút ngữ nghĩa ảnh đọc "Ảnh {tên}"; có dòng ghi công |
| TC-T138-11 | widget | `photos` rỗng | Khung ảnh có icon `placeKindIcon(place)` (tìm trong khung như TC-T119-9); không có chữ bắt đầu bằng "Ảnh:" (AC-T138-4) |
| TC-T138-12 | widget | Hai ảnh, không `HttpOverrides` (ảnh mạng trả lỗi 400 trong môi trường test); chờ lỗi về bằng `tester.runAsync` rồi `pump` | Trang đầu có icon `placeKindIcon(place)` (nhánh `errorBuilder`, không phải đang tải); vẫn thấy "1/2" và dòng ghi công; `tester.takeException() == null` (AC-T138-4) |
| TC-T138-13 | widget | Ảnh có `licenseUrl`, `sourceUrl`; bấm dòng ghi công, rồi bấm "Giấy phép"; mở lại tấm, bấm "Xem ảnh gốc" | Tấm có "Thông tin ảnh", "Tác giả", tên tác giả, "Giấy phép", "Xem ảnh gốc"; sau mỗi lần bấm liên kết, tấm đóng và opener giả lần lượt nhận `licenseUrl`, `sourceUrl` (AC-T138-3) |
| TC-T138-14 | widget | Ảnh đội tự chụp (`license`, `licenseUrl`, `sourceUrl` đều `null`) | Thấy "Ảnh: {author}"; không có `caretRight` trên dòng; bấm dòng không mở tấm; dòng không có cờ ngữ nghĩa nút |
| TC-T138-15 | widget | Ảnh có `license` nhưng `licenseUrl == null`, có `sourceUrl`; mở tấm | Dòng "Giấy phép" có chữ giấy phép, không có `arrowSquareOut` (tìm bằng `find.descendant` trong dòng đó, vì dòng nguồn bài và dòng nhà cung cấp cũng dùng icon này), bấm không gọi opener; "Xem ảnh gốc" vẫn mở `sourceUrl` |
| TC-T138-16 | widget | Dải "Tham quan gần đây": thẻ có `coverPhoto` (với `HttpOverrides`) và thẻ không có; chờ ảnh giải mã xong bằng `tester.runAsync` rồi `pump` | Thẻ đầu có `Image` mạng với đúng `url`, không còn icon loại (đã qua trạng thái đang tải); thẻ sau có icon loại; nhãn đọc hai thẻ vẫn "{tên}, cách {khoảng cách}" (AC-T138-5) |
| TC-T138-17 | widget | Có `introduction` và `introductionSourceUrl`; bấm "Xem nguồn bài viết"; ca hai không có URL | Opener nhận đúng URI; ca hai không có chữ "Xem nguồn bài viết", chữ bài vẫn hiện |
| TC-T138-18 | widget | Chỗ ở có `providerUrl: "https://booking.example.test/p1?ref=x"`; bấm dòng; ca hai `providerUrl == null` | Thấy "Xem trên trang nhà cung cấp", "Ứng dụng không đặt chỗ hay thanh toán."; dòng nằm sau "Bản đồ", trước "Tham quan gần đây"; opener nhận đúng `https://booking.example.test/p1?ref=x`, không thêm, bớt tham số; ca hai không có dòng (AC-T138-6) |
| TC-T138-19 | widget | `coordinates (15.877, 108.326)`; bấm nút thanh trên; mở "Bản đồ", bấm "Chỉ đường"; ca hai `coordinates == null` | Nút thanh trên có tooltip "Chỉ đường bằng Google Maps", ≥ 48×48; cả hai lần opener nhận `Uri.https('www.google.com', '/maps/dir/', {'api': '1', 'destination': '15.877,108.326'})` (so sánh bằng `Uri`, không so chuỗi); ca hai không có nút ở thanh trên, mở "Bản đồ" chỉ thấy "Không định vị được trên bản đồ.", không có "Chỉ đường" |
| TC-T138-20 | widget | Opener giả trả `false`, bấm "Xem trên trang nhà cung cấp" | Thấy snackbar "Không mở được trang này.", trang vẫn hiện tên nơi (AC-T138-7) |
| TC-T138-21 | widget | Đang tải chi tiết (repo chưa trả) | Thanh trên không có nút Chỉ đường |
| TC-T138-22 | widget | Chữ 130%, màn 360dp, ba ảnh, tác giả 60 ký tự, `license` "CC BY-SA 4.0", có `introductionSourceUrl`, `providerUrl`, `coordinates`; mở tấm "Thông tin ảnh" | `tester.takeException() == null` trước và sau khi mở tấm |
| TC-T138-23 | widget | Chạy lại toàn bộ `test/features/place/` | Mọi TC-T114-*, TC-T119-* xanh, không sửa giá trị kỳ vọng (§6.7) |
| TC-T138-24 | staging | Mở rộng TC-T114-22 (có token): đọc chi tiết và nơi gần của một nơi thật | `Ok`; mọi ảnh trong `photos` và `coverPhoto` (nếu có) có `url.scheme == 'https'`, `author` khác rỗng, `photos.length <= 5`. Không có ảnh thì ca vẫn xanh (dữ liệu ảnh chưa chắc đã nạp, §11 A6) |

TEST_PLAN: chưa có SP-* riêng cho RD-06. Không có AI nên không cần eval case (rule 07). `HttpOverrides` trong test widget trả một ảnh PNG 1×1 dựng sẵn trong file test, không đọc mạng. Ca nào kiểm ảnh đã hiện, hoặc kiểm nhánh lỗi, phải chờ bằng `tester.runAsync` (ảnh tải trong vùng async thật), không chỉ `pumpAndSettle`. Opener giả ghi lại các URI nhận được và override `externalLinkOpenerProvider`.

Kiểm tay trên máy thật (bản dev, staging) trước khi mở PR: ảnh hiện và vuốt được; bấm giấy phép, ảnh gốc, nguồn bài, nhà cung cấp mở trình duyệt; Chỉ đường mở Google Maps. Sau `flutter build apk --flavor dev --debug`, `bash scripts/ci/check-android.sh devDebug` qua (§6.5).

## 11. Giả định & Câu hỏi mở

- **A1 — `url_launcher` thay cho kênh `legal`.** App đã mở được trang `https` bằng kênh `vn.travelconnect.app/legal` (`MainActivity.kt` `openLegalDocument`, dùng ở Auth, Cài đặt). Sang biết điều này và vẫn chốt 27/12 thêm `url_launcher`. Phiếu này không đụng kênh `legal`; từ đây app có hai cách mở link. Gộp về một seam là việc dọn sau, cần phiếu riêng (chạm Auth, Cài đặt, Kotlin).
- **A2 — Bố cục ghi công và dải ảnh.** Page spec chưa vẽ phần ghi công. Sang chốt 27/12 kiểu "Dòng dưới ảnh + tấm" (§4), tức dòng ghi công theo **ảnh đang xem**. Muốn có "ảnh đang xem" thì dải ảnh phải lật từng trang, nên phiếu chọn `PageView`, khác prototype: `.ph06` (`app.css:1402-1403`, `man-06.js:150`) là dải thẻ 272×224, bo 24, nhiều ảnh cùng lộ ra; export RD-06 vẽ một ảnh rộng hết khung. Các chi tiết sau do phiếu đề xuất, không có nguồn design; Sang duyệt phiếu là chốt:
  - Giữ khung TASK-114 (rộng hết lề, 16:9, `AppRadius.md`), để ca có ảnh và ca không có ảnh cùng kích thước.
  - Nhãn đếm "{i}/{n}" trên ảnh.
  - Nhãn đọc "Ảnh {i} trên {n}, {tên}" khi từ 2 ảnh; prototype chỉ có `aria-label="Ảnh {tên}"` (dùng cho 1 ảnh).
  - Chữ trong tấm ("Thông tin ảnh", "Tác giả", "Giấy phép", "Xem ảnh gốc", "Đóng") và "Xem nguồn bài viết".

  Design nên vẽ lại hoặc ghi các chi tiết này vào page spec RD-06. Đổi bố cục thì sửa design spec trước (rule 08); chỉ đổi chữ là L4.
- **A3 — Chỉ chấp nhận `https`.** `providerUrl`, `licenseUrl`, `sourceUrl`, `introduction.sourceUrl` không phải `https` thì ẩn liên kết (§6.2). Contract ghi "string (URL)", không nói `https`. Trang giấy phép CC, Wikimedia, Google Maps đều `https`. Nếu đội dữ liệu có `providerUrl` dạng `http` thì liên kết đó sẽ bị ẩn; khi cần mở thì đổi luật ở `isOpenableLink`.
- **A4 — Không ghi công trên thẻ nơi gần.** Contract §3.7 chỉ buộc ghi công "ở trang chi tiết"; CR-014 §5 cũng ghi "ở trang chi tiết". Thẻ dùng bản thu nhỏ 320×320, bấm vào là tới trang chi tiết có ghi công. Nếu cần ghi công ngay trên thẻ thì phải sửa contract hoặc CR.
- **A5 — Bỏ ảnh thiếu tác giả.** Contract để `author` không null; ảnh thiếu tác giả là sai contract. Phiếu chọn bỏ hẳn ảnh đó thay vì hiện ảnh không ghi công, vì giấy phép CC buộc ghi công (§6.1).
- **A6 — Dữ liệu ảnh trên staging.** OpenAPI staging 27/12 đã có các field ảnh, nhưng `registry.md` ghi ảnh "TASK-115, chưa lên", và ADR-E11 mục 10 (ảnh địa điểm do đội nạp) còn ghi "chờ Sang duyệt". Chưa xem được dữ liệu thật vì route cần token. App code theo contract; ca staging TC-T138-24 không đòi phải có ảnh. Khi backend nạp ảnh thì kiểm tay lại trên máy thật.
- **A7 — ACK CASC-E-037.** Phiếu này dùng `place-api.md` v0.4 (CASC-E-037, additive). ACK ở `afp-ecosystem/progress/CASCADE-ALERTS.md` dòng CASC-E-037 trong cùng PR spec với phiếu này, theo cách TASK-119 ACK CASC-E-036.
- **A8 — BLOCKERS và dashboard.** B-06 là ảnh trong lịch trình (mockup SCR-16), còn dòng WAIT "Ảnh địa điểm" (`scripts/dashboard/data.mjs`) phủ "RD-63, 06". Xong phiếu thì: B-06 ghi thêm "RD-06 đã hiện ảnh (TASK-138); contract đã có field, còn lịch trình RD-63 chưa dùng", không đóng; dòng WAIT bỏ RD-06, giữ RD-63. B-23 đổi thành chỉ còn bản đồ nhỏ (ba liên kết đã mở). Dòng JOBS J23 chuyển trạng thái theo rule 13.
- **A9 — Bấm gọi `tel:`.** Có seam rồi thì làm được nút gọi (TASK-119 §11 A7), nhưng lời chốt 27/12 chỉ gồm ảnh và ba liên kết. Để phiếu sau.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `docs/tech-stack-deps.md` — sửa
- `lib/core/links/external_link_opener.dart` — tạo mới
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `lib/features/place/domain/place_detail.dart` — sửa
- `lib/features/place/data/dto/place_dto.dart` — sửa
- `lib/features/place/data/dto/place_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/place/data/dto/place_dto.g.dart` — sửa (sinh mã)
- `lib/features/place/data/place_mapper.dart` — sửa
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/features/place/presentation/widgets/nearby_place_strip.dart` — sửa
- `lib/features/place/presentation/widgets/place_photo_gallery.dart` — tạo mới
- `test/support/fake_place_repository.dart` — sửa
- `test/core/links/external_link_opener_test.dart` — tạo mới
- `test/features/place/data/remote_place_repository_test.dart` — sửa
- `test/features/place/presentation/place_detail_screen_test.dart` — sửa
- `test/features/place/presentation/place_photo_gallery_test.dart` — tạo mới
- `test/staging/place_staging_test.dart` — sửa
- `scripts/dashboard/data.mjs` — sửa

Mã icon thêm vào `app_icons.dart` (nét Regular, lấy từ `phosphor_flutter` 2.1.0 `phosphor_icons_regular.dart`, cùng nguồn TASK-119; font đã có đủ bộ ở `assets/fonts/phosphor/`): `navigationArrow` 0xeade, `arrowSquareOut` 0xe5de. Tên glyph trong font không đọc được, nên lúc implement phải so hình bằng mắt với icon `navigation-arrow`, `arrow-square-out` của prototype.
