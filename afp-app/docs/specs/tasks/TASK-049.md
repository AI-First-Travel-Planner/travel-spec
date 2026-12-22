# TASK-049: RD-14 Chia sẻ chuyến đi: mức chia sẻ, phần người xem thấy, chép, gửi và đổi link qua backend staging

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-049-chia-se (1/2) — **TASK-049 nền dữ liệu, tấm Chia sẻ, tấm Người xem thấy gì** → TASK-050 đăng, sửa, gỡ bài trên Khám phá
**Dependencies**: TASK-019 (file) — đã vào; phiếu này thêm một override vào `lib/core/di/data_overrides.dart` và một dòng menu vào `lib/features/trips/presentation/trips_screen.dart` · TASK-041 (file, nhóm Hoàn thiện) — cùng seam `share_plus` `lib/core/export/file_export_service.dart`, cùng `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`, `trips_screen.dart` (enum kết quả của menu); phiếu nào vào trước tạo seam và ghim `share_plus`, phiếu sau chỉ thêm hàm · TASK-026, TASK-018, TASK-035, TASK-043 (file) — chưa code, cùng `trips_screen.dart`; chỉ thêm một giá trị vào enum menu và một `ListTile` · TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-028, TASK-030, TASK-040, TASK-041, TASK-042 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · TASK-004, TASK-014, TASK-016, TASK-019, TASK-020, TASK-025, TASK-026, TASK-028, TASK-030, TASK-035, TASK-040, TASK-043 (file) — cùng `lib/core/di/data_overrides.dart`, chỉ thêm một override · TASK-045 (file) — đầu chuỗi Chi tiêu RD-22, cùng `lib/core/di/data_overrides.dart`, `pubspec.yaml`, `lib/core/l10n/strings.dart`; TASK-046 → 048 (file) cùng `strings.dart`; mỗi phiếu chỉ thêm dòng riêng · `community-api.md` v0.1.3 §2.5, §3.3 (contract, đã pin, `signed`, `impl` trên staging, `registry.md` dòng 63–65) — test chạy bằng repository giả
**Parallel**: no — `task-collision.sh` trên thư mục thật (kết quả nguyên văn ở cuối phiếu) báo đụng: `lib/core/l10n/strings.dart` với TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-045 → 048, TASK-050 · `lib/core/di/data_overrides.dart` với TASK-004, TASK-014, TASK-016, TASK-019, TASK-020, TASK-025, TASK-026, TASK-045 · `lib/features/trips/presentation/trips_screen.dart` với TASK-004, TASK-012, TASK-018, TASK-019, TASK-026 · `test/core/di/data_overrides_test.dart` với TASK-019, TASK-020, TASK-025, TASK-026 · `pubspec.yaml` với TASK-004, TASK-045 · `lib/features/share/state/trip_share_controller.dart`, `lib/features/share/presentation/share_trip_sheet.dart` với TASK-050 (cùng chuỗi, TASK-050 làm sau). Dòng `task-collision.sh` trong kết quả là tên lệnh ở phần chữ cuối §12, không phải file code. Ngoài nhóm (Hoàn thiện, kiểm tay theo §12 của từng phiếu): `lib/core/export/file_export_service.dart`, `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`, `trips_screen.dart`, `strings.dart` với TASK-041; `pubspec.yaml`, `pubspec.lock`, `02-tech-stack.md`, `trips_screen.dart`, `data_overrides.dart` với TASK-035; `pubspec.yaml`, `pubspec.lock`, `02-tech-stack.md`, `data_overrides.dart`, `strings.dart` với TASK-040; `pubspec.yaml`, `data_overrides.dart`, `strings.dart` với TASK-028, TASK-030; `pubspec.yaml`, `data_overrides.dart`, `trips_screen.dart` với TASK-043; `pubspec.yaml`, `data_overrides.dart` với TASK-032 (RD-18); `pubspec.yaml` với TASK-044. Mọi chỗ đụng đều chỉ thêm dòng; làm lần lượt với phiếu chưa vào nhánh

## 1. Mục đích & Phạm vi

Sang chốt ngày 22/12/2026: tách RD-14 thành 2 phiếu theo backend thật, duyệt `share_plus` cho nút Gửi link (ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`).

Hiện chưa có cách nào để chủ chuyến cho người khác xem chuyến đi. Phiếu này làm tấm "Chia sẻ chuyến đi" mở từ menu của một chuyến ở Chuyến đi của tôi (RD-11). Chủ chuyến thấy chuyến đang ở mức nào, đổi giữa Riêng tư và Chỉ link, chọn người xem có thấy ngày đi và chi phí không, chép link, gửi link qua bảng chia sẻ của điện thoại, và đổi sang link khác khi lỡ gửi nhầm. Mọi thay đổi lưu lên máy chủ.

**Trong phạm vi**
- Dòng "Chia sẻ chuyến đi" trong menu ba chấm của chuyến mình làm chủ ở RD-11.
- Tấm Chia sẻ chuyến đi (RD-14, RD-14b, RD-14g): đọc trạng thái, đổi mức Riêng tư ↔ Chỉ link, từ Công khai về Riêng tư.
- Tấm "Người xem thấy gì?" (RD-14c): công tắc Ngày đi, Chi phí.
- Chép link, Gửi link (bảng chia sẻ Android qua `share_plus`), Đổi link khác.
- Thêm `share_plus` theo `00-authority` §C (Sang đã duyệt), nếu TASK-041 chưa thêm.
- Đủ trạng thái đang tải, lỗi, mất mạng.

**Ngoài phạm vi**
- Chọn mức Công khai, màn Đăng lên Khám phá, sửa bài, gỡ bài (Công khai → Chỉ link), dòng "Xem bài đăng": TASK-050. Ở phiếu này nút "Công khai" hiện nhưng khoá khi chuyến chưa công khai; chuyến đang Công khai thì nút "Chỉ link" khoá (FR-T049-2).
- Công tắc "Ảnh kỷ niệm": backend chưa có cờ (§11 Q2).
- Lối vào từ menu lịch trình (RD-63) và từ bài của mình ở Khám phá (RD-60): màn chưa có phiếu.
- Nhãn mức xem trên thẻ chuyến ở RD-36 (`PrivacySheet`, `TripPrivacy` ở `lib/core/models/models.dart:183`): thẻ đó dùng chuyến cục bộ (`Trip.id` kiểu `int`), không có mã chuyến của máy chủ. Giữ nguyên; nối bằng `GET /community/me/shares` ở phiếu sau (§11 A3).
- Trang web chờ `/s/{linkToken}` và xem chuyến được chia sẻ (RD-10): việc của Backend hoặc phiếu khác.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-CD-48 (dòng 751–761): AC-CD-48.1, 48.2, 48.3 (phần ngày đi, chi phí), 48.5. AC-CD-48.4 thuộc TASK-050; AC-CD-48.6 là trang web của Backend. Priority **Should**; "Must còn lại" là tên nhóm việc của master plan, không phải mức ưu tiên (như TASK-016) |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-08 (dòng 336–366): R-08.1, R-08.3, R-08.7 · `FEATURE-LIST.md` F-48 (dòng 226), SCR-EU-14 (dòng 91) |
| Design | `specs/afp-design/app/pages/rd-14-chia-se-chuyen-di.md` khung RD-14, RD-14b, RD-14c, RD-14g · export `exports/screens/rd-14-chia-se-chuyen-di.png`, `rd-14-chia-se-chuyen-di@states.png` · prototype `spikes/design/man-14.js` · trạng thái chung `MASTER.md` §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/community-api.md` **v0.1.3** (`signed`) §2.5, §3.3, §3.12 · `registry.md` dòng 63–65 (`impl`, travel-backend #90) |
| Backend thật | `travel-backend` `origin/main` **47385e4**: `community/api/TripShareController.java`, `api/dto/TripShareRequest.java`, `api/dto/TripShareResponse.java`, `application/TripShareService.java`, `domain/ShareLevel.java`, `common/api/ApiPaths.java:68-69`, `common/api/ErrorCode.java`. Sang chốt 22/12: khi lệch thì theo backend, không theo `docs/rd-spec/api-contracts/share.md` (§11 A1) |
| Consumer | `afp-app` (`registry.md` cột Màn: RD-14) |
| Kiến trúc | Rule 03 (presentation → state → domain → data; chỉ data gọi API; package ngoài import ở một file seam trong `core`) · khuôn `RemoteProfileRepository` + `CommunityProfileApi` của TASK-016 · điểm đổi duy nhất `lib/core/di/data_overrides.dart` · `ApiClient.get/put/post` có sẵn · seam `share_plus` dùng chung với TASK-041 |
| Dependency | `share_plus` — Sang duyệt 22/12 cho phiếu này (ledger trên) và cho TASK-041; treo hard rule #5 cho riêng package này (`00-authority` §C) |
| Chain | **TASK-049** (phiếu này): domain, repository, controller, tấm Chia sẻ, tấm Người xem thấy gì, hàm gửi chữ ở seam `share_plus` · **TASK-050**: màn Đăng lên Khám phá, sửa bài, gỡ bài; dùng lại repository và controller của phiếu này |

## 3. Yêu cầu chức năng

1. **FR-T049-1 · Mở và đọc trạng thái.** Menu ba chấm của chuyến ở RD-11 có dòng "Chia sẻ chuyến đi" khi chuyến là của mình (`myRole = owner`, thành viên đang hoạt động, tức `TripSummary.canDelete`). Chạm mở tấm Chia sẻ; app gọi `GET /community/trips/{tripId}/share` và hiện mức đang chọn. Chuyến chưa từng chia sẻ thì máy chủ trả `private` (R-08.1); app không tự giả định mức khác.
2. **FR-T049-2 · Đổi mức.** Ba nút chọn một: "Riêng tư", "Chỉ link", "Công khai", dưới là câu giải thích theo mức (đúng chữ page spec). Chạm mức khác gửi `PUT …/share` với `level` mới, `showDates`, `showCost` đang có, **không gửi khoá `caption`** (vắng = máy chủ giữ lời kể của bài). Chuyển được: Riêng tư → Chỉ link, Chỉ link → Riêng tư, Công khai → Riêng tư. Nút "Công khai" khoá khi mức hiện tại khác Công khai; chuyến đang Công khai thì nút "Chỉ link" khoá. TASK-050 mở khoá cả hai (đăng bài, gỡ bài). Ở phiếu này app không tự đưa chuyến lên Công khai; mức đó chỉ gặp khi đã đặt ở máy khác hoặc qua test staging. Trong lúc chờ: ba nút khoá, nút đang gửi có vòng chờ. Thành công: snackbar theo bảng §4 kèm "Hoàn tác". Lỗi: giữ mức cũ.
3. **FR-T049-3 · Người xem thấy gì.** Mức Chỉ link hoặc Công khai hiện dòng "Người xem thấy gì", dòng phụ liệt kê phần đang hiện ("Lịch trình" luôn có, thêm "ngày đi", "chi phí" theo công tắc). Chạm mở tấm RD-14c: công tắc "Ngày đi", "Chi phí", câu cố định "Ghi chú, tên thành viên và từng khoản chi không bao giờ hiện.", nút "Xong". Mỗi lần gạt gửi `PUT …/share` với `level` hiện tại và cả hai cờ; lỗi thì công tắc trả về vị trí cũ. Gạt liên tiếp: chỉ một PUT chạy một lúc, lần gạt sau gửi khi lần trước xong, kết quả cuối khớp vị trí công tắc cuối.
4. **FR-T049-4 · Chép link.** Nút "Chép link" (viền) chép `linkUrl` vào bộ nhớ tạm bằng `Clipboard.setData` của Flutter (không thêm package) và hiện "Đã chép link". `linkUrl` null thì không hiện nút.
5. **FR-T049-5 · Gửi link.** Nút "Gửi link" (chính) mở bảng chia sẻ của Android qua seam `share_plus`, nội dung là `linkUrl`, tiêu đề là tên chuyến. Người dùng đóng bảng chia sẻ thì không báo gì. Không gọi máy chủ.
6. **FR-T049-6 · Đổi link khác.** Nút chữ "Đổi link khác" gọi `POST …/share/link-rotation` kèm `Idempotency-Key` sinh một lần cho lần bấm đó (thử lại giữ key). Thành công: cập nhật link trên tấm, snackbar "Link cũ không mở được nữa". Không có "Hoàn tác" vì máy chủ không khôi phục được link cũ (§11 A4).

## 4. Giao diện & Trạng thái

Màn: tấm Chia sẻ chuyến đi (RD-14, RD-14b, RD-14g) và tấm Người xem thấy gì (RD-14c), mở bằng `showAppSheet` từ RD-11. Component theo page spec: `BottomSheet`, `Switch`, `ListRow`, `Button`, `Snackbar`. Nhóm ba nút chọn một có icon chưa có trong MASTER: dựng theo `PrivacySheet` hiện có (icon tròn nền `AppColors.surfaceVariant`, dấu chọn `Icons.check_circle`); màu, chữ, khoảng cách lấy từ `lib/core/design_system/tokens/`.

| Trạng thái | Tấm Chia sẻ | Tấm Người xem thấy gì |
|---|---|---|
| Đang tải | `StateView` đang tải theo MASTER §6 trong thân tấm | — (chỉ mở được khi đã có dữ liệu) |
| Rỗng / Riêng tư (RD-14) | Ba nút, Riêng tư sáng, câu "Chỉ thành viên chuyến đi xem được." Không có link, không có dòng Người xem thấy gì | — |
| Chỉ link (RD-14b) | Thêm dòng Người xem thấy gì, hai nút "Chép link", "Gửi link", nút chữ "Đổi link khác". Bật: snackbar "Đã bật link" + "Hoàn tác" | Hai công tắc theo `showDates`, `showCost`. Lần đầu bật link cả hai tắt (máy chủ trả `false`) |
| Công khai | Như Chỉ link, Công khai sáng | Như trên |
| Chưa có lịch trình (RD-14g) | "Chỉ link" và "Công khai" khoá; câu "Chọn xong lịch trình rồi mới chia sẻ được." Áp khi `scheduleStatus` của chuyến ở RD-11 là `none`, `planning`, `optionsReady` hoặc `failed`, hoặc khi PUT trả `409 COMMUNITY_TRIP_NOT_SHAREABLE` | — |
| Về Riêng tư | Snackbar "Link đã gửi không mở được nữa" + "Hoàn tác" | — |
| Từ Công khai về Chỉ link | Thuộc TASK-050 (gỡ bài); ở phiếu này nút "Chỉ link" khoá khi đang Công khai | — |
| Đổi link | Snackbar "Link cũ không mở được nữa", không có Hoàn tác | — |
| Chép link | Snackbar "Đã chép link" | — |
| Lỗi (có thử lại) | Đọc lỗi: `StateView` lỗi + "Thử lại" gọi lại GET. Ghi lỗi: giữ mức cũ, snackbar lỗi theo §7 | Công tắc trả về vị trí cũ, snackbar lỗi |
| Mất mạng | Đọc: `StateView` mất mạng + "Thử lại". Ghi: snackbar mất mạng, giữ mức cũ | Công tắc trả về, snackbar mất mạng |

Dòng phụ của công tắc: "Ngày đi" là khoảng ngày khi chuyến đã qua (`TripSummary.endDate` trước hôm nay), còn lại "Nên tắt tới khi bạn đi về". "Chi phí": RD-11 chưa có số ước tính của lịch trình và đọc thêm cần endpoint thứ tư, nên dòng phụ để trống, không hiện 0 (rule 04, §11 A5). Chuỗi qua `L10n` trong `lib/core/l10n/strings.dart` (rule 03 luật 5); dùng lại `mePrivate`, `meLinkOnly`, `mePublic`, `mePrivacyMeHint`, `mePrivacyLinkHint`, `mePrivacyAllHint`, `mePrivacyTitle` đã có.

## 5. Giao diện tích hợp & Dữ liệu

Base `/api/app/v1/community`. Mọi endpoint: Bearer ID token của phiên; envelope `{ success, data }` theo `_conventions.md`. Căn cứ backend: `travel-backend` 47385e4.

| # | Endpoint | Request | Response `data` | Căn cứ |
|---|---|---|---|---|
| E1 | `GET /community/trips/{tripId}/share` | Không body | `TripShare` | `TripShareController.java:39-42`, `TripShareService.java:48-53` |
| E2 | `PUT /community/trips/{tripId}/share` | Body bên dưới. Tự idempotent, không gửi `Idempotency-Key` | `TripShare` sau khi ghi | `TripShareController.java:44-50`, `TripShareService.java:59-113` |
| E3 | `POST /community/trips/{tripId}/share/link-rotation` | Không body. Header `Idempotency-Key` bắt buộc (UUIDv7, `generateUuidV7()`) | `TripShare` với `linkToken`, `linkUrl` mới | `TripShareController.java:67-73` (`@Idempotent`), `TripShareService.java:122-135` |

`tripId` là `TripSummary.id` (UUID của máy chủ), mã hoá URI trong path.

**E2 request** (`TripShareRequest.java:11-58`):

| Field | Kiểu | Bắt buộc | Ràng buộc · hành vi backend |
|---|---|---|---|
| `level` | string enum | ✔ | `private` · `link` · `public` (`ShareLevel.java:8-10`). Sai hoặc vắng ⇒ `422` lỗi tại `level` (`TripShareService.java:62-65`) |
| `showDates` | boolean | — | Vắng hoặc `null` ⇒ giữ giá trị cũ (`TripShareService.java:87`). App luôn gửi giá trị đang có |
| `showCost` | boolean | — | Như trên (`:88`) |
| `caption` | string \| null | — | **Phiếu này không gửi khoá này.** Vắng ⇒ giữ; có mà `null` ⇒ xoá (`TripShareRequest.java:48-53`, `TripShareService.java:89`). Dùng ở TASK-050 |

Sai kiểu JSON (vd `level` là số) ⇒ `400 COMMON_BAD_REQUEST` (`StrictString`, `TripShareRequest.java:23`). Repository nhận `caption` ba trạng thái (vắng · `null` · chuỗi) để TASK-050 dùng lại; phiếu này chỉ gọi với "vắng".

**`TripShare` — app đọc** (`TripShareResponse.java:9-11`; mọi khoá luôn có mặt, kể cả khi `null`):

| Field | Kiểu | Null | Dùng ở đâu |
|---|---|---|---|
| `tripId` | UUID | — | Khớp với chuyến đang mở |
| `sharedTripId` | UUID | ✔ | `null` khi chưa từng chia sẻ (`TripShareService.java:143-146`). Giữ trong model cho TASK-050 |
| `level` | `private` · `link` · `public` | — | Nút đang chọn. Giá trị lạ ⇒ coi như `private`, khoá đổi mức, hiện lỗi chung |
| `linkToken` | string | ✔ | Không hiện, không log, không đưa lên domain. Chỉ khác `null` khi `level` khác `private` |
| `linkUrl` | string | ✔ | Chép, gửi. `{WEB_BASE_URL}/s/{linkToken}` (`TripShareService.java:139`) |
| `showDates`, `showCost` | boolean | — | Hai công tắc |
| `caption` | string | ✔ | Giữ trong model cho TASK-050, phiếu này không hiện |
| `publishedAt` | ISO UTC | ✔ | Giữ trong model, phiếu này không dùng |
| `updatedAt` | ISO UTC | — | Giữ trong model, không hiện |

DTO viết bằng `freezed` + `json_serializable` như TASK-016. Field lạ bỏ qua (rule 04).

**Seam `share_plus`** (rule 03 luật 4): chỉ một file import `package:share_plus/share_plus.dart` là `lib/core/export/file_export_service.dart`, seam mà TASK-041 cũng dùng. Phiếu này thêm vào `FileExportService` hàm `Future<Result<void>> shareText(String text, {String? subject})`, bản thật gọi `SharePlus.instance.share(ShareParams(text: text, subject: subject))` theo API của bản đã ghim; lỗi plugin trả `Err`, không throw. TASK-041 chưa vào thì phiếu này tạo file với `FileExportService` chỉ có `shareText` và `fileExportServiceProvider` mặc định trỏ bản thật; TASK-041 thêm phần tệp sau. Test thay provider bằng bản giả ghi lại lời gọi.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Trạng thái chia sẻ giữ trong state Riverpod theo `tripId`, nguồn chân lý ở máy chủ. Không thêm khoá vào `LaunchStore` hay `shared_preferences`.

Domain mới trong `lib/features/share/domain/`: `ShareLevel { private, link, public }`, `TripShare` (`tripId`, `sharedTripId?`, `level`, `linkUrl?`, `showDates`, `showCost`, `caption?`, `publishedAt?`, `updatedAt`). Không đổi `TripPrivacy` và `Trip` trong `lib/core/models/models.dart`.

## 6. Quy tắc nghiệp vụ & Biên

- **Chỉ chủ chuyến (backend `TripService.java:75-82`, `:103-111`).** Người không phải chủ, kể cả thành viên chuyến chung, nhận `404 TRIP_NOT_FOUND`. App chỉ hiện dòng menu cho chủ chuyến; nếu vẫn nhận 404 thì báo "Không tìm thấy chuyến đi." và đóng tấm.
- **Chưa có lịch trình (AC-CD-48.5).** Backend chặn `link`, `public` khi chuyến chưa có lịch trình (`TripShareService.java:80-82`). Về `private` luôn được.
- **Link mới khi bật lại (R-08.3).** Từ `private` sang `link`/`public` backend sinh token mới (`:93-95`); về `private` xoá token và mọi quyền mở bằng link (`:91-92`, `:105-107`). App luôn hiện `linkUrl` trong response, không giữ link cũ.
- **Không gửi `caption` ở phiếu này,** để đổi mức hay gạt công tắc không xoá lời kể của bài trên Khám phá.
- **Ghi y hệt cũ** thì backend không đổi gì và trả trạng thái cũ (`:98-104`); app coi là thành công.
- **Hoàn tác** = gửi lại PUT với `level`, `showDates`, `showCost` trước khi đổi. Hoàn tác "Về Riêng tư" bật lại link nhưng là link **mới** (R-08.3); link đã gửi trước đó không mở lại được.
- **Một thao tác ghi một lúc.** Đang có PUT/POST chạy thì khoá các nút đổi mức, đổi link; công tắc xếp hàng như FR-T049-3.
- **Đổi phiên.** State gắn với phiên. Đăng xuất hoặc đổi tài khoản ⇒ bỏ state chia sẻ cũ (cách ly theo TASK-015 FR-T015-3).
- **Thử lại.** Không tự gọi lại, trừ một lần sau khi làm mới token theo `ApiClient` (rule 04). Thử lại E3 sau lỗi mạng giữ nguyên `Idempotency-Key`.
- **Quyền riêng tư.** Ngày đi mặc định tắt (máy chủ trả `false` lần đầu, `TripShareService.java:143-146`); app không tự bật.

## 7. Xử lý lỗi

messageVi/messageEn lấy nguyên từ `travel-backend` 47385e4 `common/api/ErrorCode.java` (số dòng trong ngoặc).

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` (`:127`) | 404 | Không tìm thấy chuyến đi. | Trip not found. | Snackbar, đóng tấm, làm mới danh sách RD-11 |
| `COMMUNITY_TRIP_NOT_SHAREABLE` (`:296`) | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | Chuyển tấm sang RD-14g, giữ mức `private` |
| `COMMUNITY_SHARE_PRIVATE` (`:299`) | 409 | Chuyến đang ở chế độ riêng tư. | This trip is private. | E3 khi chuyến đã về riêng tư ở máy khác: snackbar, gọi lại E1 |
| `COMMON_VALIDATION_FAILED` (`:30`) | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Snackbar lỗi chung, giữ mức cũ (app chỉ gửi enum hợp lệ nên chỉ gặp khi lệch phiên bản) |
| `COMMON_BAD_REQUEST` (`:27`) | 400 | Yêu cầu không hợp lệ. | Malformed request. | Như trên |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` (`:33`) | 400 | Thiếu mã chống gửi trùng. | Idempotency-Key header is required. | Lỗi lập trình; snackbar lỗi chung |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` (`:36`) | 422 | Mã chống gửi trùng đã dùng cho yêu cầu khác. | Idempotency-Key was used with a different request. | Snackbar lỗi chung; lần bấm sau sinh key mới |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` (`:39`) | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. | Hiện messageVi, mở lại nút cho người dùng bấm lại |
| `COMMON_RATE_LIMITED` (`:42`) | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Too many requests, please retry later. | Hiện messageVi |
| `ACCOUNT_NOT_REGISTERED` (`:24`) | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | Đi theo đường tài khoản chưa đăng ký đã có ở `auth` |
| `AUTH_TOKEN_EXPIRED` (`:18`) · `AUTH_SESSION_REVOKED` (`:21`) | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. · Bạn đã đăng xuất. Vui lòng đăng nhập lại. | Session expired. Please sign in again. · You have signed out. Please sign in again. | `ApiClient` làm mới token một lần; vẫn 401 ⇒ đường phiên hết hạn hiện có |
| `COMMON_INTERNAL_ERROR` (`:48`) · `COMMON_SERVICE_UNAVAILABLE` (`:51`) | 500 · 503 | Có lỗi xảy ra, vui lòng thử lại. · Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Something went wrong, please retry. · Service temporarily unavailable. | Đọc: `StateView` lỗi + Thử lại. Ghi: snackbar, giữ trạng thái cũ |
| Mất mạng (`OfflineFailure`, `NetworkFailure`) | — | — | — | Đọc: `StateView` mất mạng + Thử lại. Ghi: snackbar mất mạng, giữ trạng thái cũ |
| Bảng chia sẻ lỗi (`Err` từ seam) | — | — | — | Snackbar lỗi chung; link vẫn chép được |

`messageEn` null ⇒ dùng `messageVi`; không hiện chuỗi trống (rule 04). Mọi lỗi về dạng `Failure`, không throw xuyên lớp.

## 8. NFR liên quan

- **Quyền riêng tư:** không log `linkUrl`, `linkToken`, token đăng nhập (`00-authority` §D, rule 04). `linkToken` là khoá xem chuyến.
- **Google Play, Data safety:** `share_plus` không thu, không gửi dữ liệu; nội dung chỉ đi qua bảng chia sẻ khi người dùng chọn. Không cần quyền Android mới. Sau build debug chạy `bash scripts/ci/check-android.sh devDebug` soi merged manifest; có `uses-permission` ngoài `INTERNET`, `ACCESS_NETWORK_STATE` thì dừng, ghi `docs/progress/BLOCKERS.md`. Không có quyền mới ⇒ không đổi khai Data safety.
- **Accessibility:** vùng chạm ≥ 48dp; ba nút mức có `Semantics(selected:, button:)` như `PrivacySheet`; nút khoá có mô tả lý do; cỡ chữ 130% không vỡ hai tấm (rule 04).
- **Coverage:** ≥ 70% cho file mới của feature `share` (`02-tech-stack.md`).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN chủ chuyến chạm "Chia sẻ chuyến đi" trong menu của chuyến ở RD-11 THE SYSTEM SHALL mở tấm Chia sẻ và gọi `GET /community/trips/{tripId}/share`; WHEN chuyến không phải của mình THE SYSTEM SHALL không hiện dòng này.
- **AC-02** WHEN máy chủ trả `level = private` THE SYSTEM SHALL hiện "Riêng tư" đang chọn, không có link, không có dòng "Người xem thấy gì".
- **AC-03** WHEN chủ chuyến chọn "Chỉ link" từ Riêng tư THE SYSTEM SHALL gửi `PUT …/share` với `level = link` cùng `showDates`, `showCost` hiện có và không có khoá `caption`; WHEN máy chủ trả 200 THE SYSTEM SHALL hiện hai nút Chép, Gửi, nút "Đổi link khác" và snackbar "Đã bật link" kèm "Hoàn tác".
- **AC-04** WHEN chủ chuyến chọn "Riêng tư" từ Chỉ link hoặc Công khai THE SYSTEM SHALL gửi `PUT …/share` với `level = private` và hiện "Link đã gửi không mở được nữa"; WHEN mức đang khác Công khai THE SYSTEM SHALL khoá nút "Công khai"; WHEN mức đang là Công khai THE SYSTEM SHALL khoá nút "Chỉ link".
- **AC-05** WHEN chuyến chưa có lịch trình hoặc máy chủ trả `409 COMMUNITY_TRIP_NOT_SHAREABLE` THE SYSTEM SHALL khoá "Chỉ link" và "Công khai", hiện "Chọn xong lịch trình rồi mới chia sẻ được." và giữ mức Riêng tư.
- **AC-06** WHEN chủ chuyến gạt công tắc "Ngày đi" hoặc "Chi phí" THE SYSTEM SHALL gửi `PUT …/share` với `level` hiện tại và cả hai cờ; WHEN ghi lỗi THE SYSTEM SHALL trả công tắc về vị trí cũ.
- **AC-07** WHEN chủ chuyến chạm "Chép link" THE SYSTEM SHALL chép `linkUrl` vào bộ nhớ tạm và hiện "Đã chép link"; WHEN chạm "Gửi link" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với `linkUrl`.
- **AC-08** WHEN chủ chuyến chạm "Đổi link khác" THE SYSTEM SHALL gọi `POST …/share/link-rotation` kèm `Idempotency-Key`, hiện link mới và "Link cũ không mở được nữa"; WHEN thử lại sau lỗi mạng THE SYSTEM SHALL gửi lại đúng key cũ.
- **AC-09** WHEN đọc trạng thái lỗi hoặc mất mạng THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng kèm "Thử lại"; WHEN ghi lỗi THE SYSTEM SHALL giữ mức và công tắc như trước khi bấm.
- **AC-10** WHEN chủ chuyến chạm "Hoàn tác" sau khi đổi mức THE SYSTEM SHALL gửi lại `PUT …/share` với mức và hai cờ trước đó.

## 10. Test Cases

| # | Lớp | Ca | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-01 | data (unit) | `RemoteTripShareRepository.fetch` với JSON `TripShare` đủ khoá, `sharedTripId`/`linkToken`/`linkUrl`/`caption`/`publishedAt` null, kèm field lạ `foo` | Trả `TripShare` `level = private`, field null giữ null, field lạ bỏ qua | AC-02 |
| TC-02 | data (unit) | `update(level: link, showDates: false, showCost: true)` không truyền caption · truyền `caption: null` · truyền `caption: "Đi biển"` | Body lần 1 là `{"level":"link","showDates":false,"showCost":true}`, không có khoá `caption`; lần 2 có `"caption":null`; lần 3 có `"caption":"Đi biển"` | AC-03, AC-06 |
| TC-03 | data (unit) | `rotateLink` gửi hai lần với cùng key do controller giữ · E2 trả `409 COMMUNITY_TRIP_NOT_SHAREABLE` · E3 trả `409 COMMUNITY_SHARE_PRIVATE` | Header `Idempotency-Key` giống nhau ở hai lần; hai lỗi về `ApiFailure(code: …)` đúng mã | AC-05, AC-08 |
| TC-04 | state (unit) | Controller: đổi mức thành công rồi Hoàn tác · gạt công tắc ba lần liên tiếp khi repository giả trả chậm · ghi lỗi | Hoàn tác gửi PUT với mức và cờ cũ; chỉ một PUT chạy một lúc, PUT cuối mang vị trí cuối; ghi lỗi giữ state cũ | AC-06, AC-10 |
| TC-05 | widget | RD-11 với repository chuyến giả: một chuyến `myRole = owner`, một chuyến `editor`; mở menu từng chuyến | Chuyến của mình có "Chia sẻ chuyến đi", chuyến kia không | AC-01 |
| TC-06 | widget | **4 trạng thái** tấm Chia sẻ: đang tải (Completer chưa xong) · rỗng/riêng tư · lỗi 5xx · `OfflineFailure`; bấm Thử lại ở lỗi | Đúng `StateView` từng trạng thái; Riêng tư không có link; Thử lại gọi E1 lần hai | AC-02, AC-09 |
| TC-07 | widget | Riêng tư → chạm "Chỉ link" (giả trả `link`, `linkUrl` "https://x.test/s/abc") → "Chép link" (chặn `SystemChannels.platform`) → "Gửi link" (seam giả) | Thấy "Đã bật link"; bộ nhớ tạm nhận "https://x.test/s/abc" và thấy "Đã chép link"; seam nhận `shareText("https://x.test/s/abc", subject: tên chuyến)` | AC-03, AC-07 |
| TC-08 | widget | Chuyến `scheduleStatus = none` mở tấm · chuyến `saved` mà PUT trả `409 COMMUNITY_TRIP_NOT_SHAREABLE` | Cả hai: "Chỉ link", "Công khai" khoá, thấy "Chọn xong lịch trình rồi mới chia sẻ được.", mức vẫn Riêng tư | AC-05 |
| TC-09 | widget | Mức `link` → chọn Riêng tư · mức `public` → chọn Riêng tư · mức `link` → "Đổi link khác" (giả trả link mới) | Hai ca đầu thấy "Link đã gửi không mở được nữa"; ca ba thấy "Link cũ không mở được nữa" và link mới; ở mức `link` nút "Công khai" khoá, ở mức `public` nút "Chỉ link" khoá | AC-04, AC-08 |
| TC-10 | widget | Tấm Người xem thấy gì: gạt "Ngày đi" bật, repository giả trả lỗi mạng | Công tắc về tắt, thấy snackbar mất mạng; câu "Ghi chú, tên thành viên và từng khoản chi không bao giờ hiện." luôn có | AC-06, AC-09 |
| TC-11 | unit | `data_overrides_test`: `remoteOverrides` và `devOverrides` đều trỏ `tripShareRepositoryProvider` sang `RemoteTripShareRepository` | Provider đọc ra bản remote ở cả hai bản | AC-01 |
| TC-12 | staging | `test/staging/community_share_staging_test.dart`: một chuyến đã có lịch trình của tài khoản test; GET → PUT `link` → POST link-rotation → PUT `private` | 200 mỗi bước; link sau rotation khác link trước; sau `private` thì `linkUrl` null. Không truyền URL thì tự bỏ qua (`05-commands.md`) | AC-03, AC-04, AC-08 |

Map TEST_PLAN: chưa có SP cho chia sẻ ⇒ **SP mới đề xuất**: "RD-11 → Chia sẻ chuyến đi (staging) → Chỉ link → Chép link, Gửi link → Đổi link → Riêng tư → mở lại tấm", thêm vào `specs/afp-app/docs/specs/TEST_PLAN.md` mục (a) cùng commit `spec(TASK-049)` (§11 A6).

## 11. Giả định & Câu hỏi mở

- **🔴 Q1 · Điều kiện bật mức theo contract §1.3.** `community-api.md` §1.3: mức `link` chỉ mở cho người dùng khi đã có trang web chờ `/s/{linkToken}`; mức `public` khi đã có contract quản trị báo cáo. Backend 47385e4 chưa có cả hai (không route `/s/`, `WEB_BASE_URL` mặc định `http://localhost:8080` ở `application.yaml:66`). Hai đường: (a) làm đủ như phiếu, coi §1.3 là cổng **phát hành** chứ không chặn code, ghi `docs/progress/BLOCKERS.md` lúc code; (b) ẩn "Chỉ link" tới khi có trang web chờ, phiếu gần như không giao được gì. **Đề xuất (a)**: Sang chốt làm theo backend và backend đã `impl` cả ba endpoint. Chưa chốt thì làm (a). Cần kiểm staging đã đặt `WEB_BASE_URL` chưa; chưa đặt thì link chép ra trỏ localhost.
- **🔴 Q2 · Công tắc "Ảnh kỷ niệm".** Page spec có, `share.md` có `memories`, backend không có cờ (`TripShareRequest.java` chỉ có `level`, `showDates`, `showCost`, `caption`); contract ghi ảnh, kỷ niệm thuộc v0.2 (`community-api.md` §1.2). Hai đường: (a) ẩn công tắc, khớp điều kiện "chỉ khi chuyến có ảnh" của page spec vì chưa có ảnh; (b) hiện công tắc khoá kèm "chưa có". **Đề xuất (a)**. Không tự thêm field; không mở ESCALATION vì contract đã ghi là v0.2.
- **🔴 Q3 · Seam `share_plus` dùng chung với TASK-041.** TASK-041 (nhóm Hoàn thiện) cũng ghim `share_plus` 13.3.1 và đặt seam ở `lib/core/export/file_export_service.dart`. Rule 03 luật 4 chỉ cho một file seam. Hai đường: (a) phiếu này dùng chung file đó, thêm `shareText`; (b) tạo `lib/core/platform/share_sheet.dart` riêng rồi sửa TASK-041 cho gọi qua đó. **Đề xuất (a)**: không đụng phiếu khác, tên "xuất" vẫn hợp vì gửi link cũng là đưa dữ liệu ra ngoài app. Chưa chốt thì làm (a).
- **🟡 A1 · Lệch `docs/rd-spec/api-contracts/share.md` (Sang chốt theo backend).** Path `/trip/trips/{tripId}/share` → backend `/community/trips/{tripId}/share` · `link_only` → `link` · `shareUrl` → `linkUrl` (+ `linkToken`, `sharedTripId`) · `visibleParts[]` → hai cờ `showDates`, `showCost` · không có `canShare`, `cannotShareReason`, `tripEnded`, `warnings`, `version` · `422 SHARE_ITINERARY_REQUIRED` → `409 COMMUNITY_TRIP_NOT_SHAREABLE` · `403 TRIP_NOT_OWNER` → `404 TRIP_NOT_FOUND` · có endpoint đổi link riêng. `community-api.md` v0.1.3 khớp backend.
- **🟡 A2 · Page spec RD-14 cũ.** Dòng "Backend: Chưa có" và cột "Chưa có trong contract" đã lỗi thời; CR-007 đưa vào contract. Chỉ là dữ liệu ⇒ L4, không chặn. Đề xuất cập nhật bằng commit `design(rd-14)` riêng.
- **🟡 A3 · Thẻ chuyến ở RD-36.** `PrivacySheet` (`lib/features/profile/presentation/sheets/privacy_sheet.dart`) vẫn đổi `Trip.see` cục bộ. Không chuyển về `lib/core/shared/` vì tấm mới không dùng chung nó: tấm của feature `share` cần state và repository riêng. Nối RD-36 với `GET /community/me/shares` là phiếu sau.
- **🟡 A4 · Hoàn tác khi đổi link.** Page spec có "Hoàn tác" cho Đổi link; backend sinh token mới và xoá quyền theo link cũ (`TripShareService.java:128-129`), không lấy lại được link cũ. Phiếu bỏ "Hoàn tác" ở snackbar này. Lệch design có chủ ý, ghi journal khi code.
- **🟡 A5 · Dòng phụ "Chi phí".** Page spec: "Đã chi {x} ₫" hoặc "Ước tính {x} ₫". `TripSummary` không có số tiền; đọc `GET /itinerary/trips/{tripId}/itinerary` là endpoint thứ tư (vượt trần 3). Phiếu để trống dòng phụ, không hiện 0.
- **🟡 A6 · TEST_PLAN.** Thêm SP mới đề xuất ở §10 vào `TEST_PLAN.md` cùng commit spec, theo tiền lệ SP-09 của TASK-016. Mã SP lấy số kế tiếp lúc commit.
- **🟡 A7 · Lối vào từ RD-11.** Page spec ghi "Quản lý chuyến đi, dòng Chia sẻ chuyến đi (RD-11)". Phiếu đặt dòng trong `_menu` hiện có của `trips_screen.dart`, theo cách TASK-041 mô tả (kết quả menu là enum nội bộ; phiếu nào vào sau thêm giá trị "chia sẻ"). `trips_screen.dart` mở tấm qua hàm public của `lib/features/share/presentation/share_trip_sheet.dart`, theo tiền lệ màn này đã import màn của `itinerary`, `trip_create`.
- **🟡 A8 · Số phiếu.** Sang chốt 22/12: chuỗi RD-14 mang mã TASK-049, TASK-050 (dãy TASK-028 → 044 là sóng 3a nhóm Hoàn thiện, TASK-045 → 048 là chuỗi Chi tiêu RD-22).
- **EB · Không thiếu field cho phạm vi §1.** Mọi field app cần đã có trong backend và `community-api.md` v0.1.3, trừ ảnh kỷ niệm (Q2, đã ghi là v0.2). Không mở ESCALATION.

## 12. Files to Create/Modify

- lib/features/share/domain/trip_share.dart — tạo mới
- lib/features/share/domain/trip_share_repository.dart — tạo mới
- lib/features/share/data/trip_share_api.dart — tạo mới
- lib/features/share/data/dto/trip_share_dto.dart — tạo mới
- lib/features/share/data/dto/trip_share_dto.freezed.dart — tạo mới
- lib/features/share/data/dto/trip_share_dto.g.dart — tạo mới
- lib/features/share/data/remote_trip_share_repository.dart — tạo mới
- lib/features/share/data/fake_trip_share_repository.dart — tạo mới
- lib/features/share/state/trip_share_controller.dart — tạo mới
- lib/features/share/presentation/share_trip_sheet.dart — tạo mới
- lib/features/share/presentation/viewer_parts_sheet.dart — tạo mới
- lib/core/export/file_export_service.dart — sửa
- lib/features/trips/presentation/trips_screen.dart — sửa
- lib/core/di/data_overrides.dart — sửa
- lib/core/l10n/strings.dart — sửa
- pubspec.yaml — sửa
- pubspec.lock — sửa
- .claude/rules/02-tech-stack.md — sửa
- test/features/share/data/remote_trip_share_repository_test.dart — tạo mới
- test/features/share/state/trip_share_controller_test.dart — tạo mới
- test/features/share/presentation/share_trip_sheet_test.dart — tạo mới
- test/core/di/data_overrides_test.dart — sửa
- test/staging/community_share_staging_test.dart — tạo mới

Tổng 23 file, trong trần 24. Hai file sinh tự động từ `dart run build_runner build`. `lib/core/export/file_export_service.dart` là "sửa" khi TASK-041 đã vào, "tạo mới" khi chưa (Q3). `pubspec.yaml`, `pubspec.lock`, `02-tech-stack.md` không đổi nếu TASK-041 đã ghim `share_plus`.

**`share_plus` (Sang duyệt 22/12, `00-authority` §C):** ghim `share_plus: 13.3.1` (không `^`) trong `pubspec.yaml`. Đây là bản ổn định mới nhất trên pub.dev (phát hành 01/10/2026, yêu cầu Dart `>=3.10.0 <4.0.0`, Flutter `>=3.38.1`, hợp Flutter 3.47.9; tra `pub.dev/api/packages/share_plus` ngày 22/12/2026), cùng số TASK-041 đã ghim. Chạy `flutter pub get`, commit `pubspec.lock`. Thêm một dòng vào bảng "Dependency đã duyệt" của `.claude/rules/02-tech-stack.md`: `share_plus` · `13.3.1` · Gửi link chia sẻ chuyến (RD-14) và gửi tệp lịch trình (RD-16) · BSD-3-Clause (xác nhận LICENSE trong pub cache) · bảo trì: Flutter Community (`fluttercommunity/plus_plugins`), phát hành đều · Sang · 22/12/2026 (`00-authority` §C). Phiếu nào vào trước thêm dòng; phiếu sau chỉ bổ sung lý do. Sau build debug chạy `bash scripts/ci/check-android.sh devDebug` (§8).

**Kết quả `task-collision.sh "Must còn lại" TASK-049`** (22/12/2026, chạy trên thư mục thật với `TASKS_DIR=specs/afp-app/docs/specs/tasks`):

```
# File TASK-049 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- lib/core/di/data_overrides.dart → TASK-004 TASK-014 TASK-016 TASK-019 TASK-020 TASK-025 TASK-026 TASK-045 TASK-049
- task-collision.sh → TASK-012 TASK-014 TASK-015 TASK-016 TASK-027 TASK-049 TASK-050
- lib/features/trips/presentation/trips_screen.dart → TASK-004 TASK-012 TASK-018 TASK-019 TASK-026 TASK-049
- test/core/di/data_overrides_test.dart → TASK-019 TASK-020 TASK-025 TASK-026 TASK-049
- pubspec.yaml → TASK-004 TASK-045 TASK-049
- lib/features/share/state/trip_share_controller.dart → TASK-049 TASK-050
- lib/features/share/presentation/share_trip_sheet.dart → TASK-049 TASK-050
```
