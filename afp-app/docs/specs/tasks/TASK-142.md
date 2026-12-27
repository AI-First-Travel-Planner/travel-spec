# TASK-142: RD-57 hiện ảnh bìa ở thẻ địa điểm (F-25, CR-014 đợt 2)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none. Nối tiếp TASK-028 (khung RD-57), TASK-120 (lịch thật) và việc cỡ S "chạm thẻ địa điểm mở RD-06" (PR #154), đều đã merge
**Dependencies**: TASK-138 (blocks) — chỉ là thứ tự merge (Sang chốt 27/12): PR mã của phiếu này merge sau khi TASK-138 đã vào `main`, để ảnh giấy phép CC luôn có chỗ ghi công ở RD-06 (`place-api.md` §3.7). Code và test không dùng mã nào của TASK-138, viết được ngay · `itinerary-api.md` v0.13 (contract, signed; CASC-E-034) + `place-api.md` v0.4 (contract, signed; CASC-E-037)
**Parallel**: no — `TASKS_DIR=<thư mục phiếu travel-spec, nhánh app/spec/task-142-rd-57-anh> task-collision.sh "Hoàn thiện" TASK-142` (27/12), đối chiếu `git log origin/main` cùng ngày. Chỉ tính phiếu chưa vào `main`:
- `lib/features/itinerary/data/dto/itinerary_dto.dart` cùng hai file sinh mã, `lib/features/itinerary/domain/itinerary.dart`: trùng TASK-088, 123, 124. Phiếu này chỉ thêm một lớp `CoverPhotoDto`, một trường của `PlaceDto` và một trường của `ActivityPlace`; ai merge sau thì rebase rồi chạy lại `build_runner`.
- `lib/features/itinerary/data/itinerary_mapper.dart`: trùng TASK-088, 107, 122, 123, 124. Chỉ thêm một dòng gán và một hàm kiểm ảnh.
- `test/features/itinerary/data/remote_itinerary_repository_test.dart`: trùng TASK-123, 124. `test/staging/itinerary_staging_test.dart`: trùng TASK-107. Chỉ thêm ca mới ở cuối file.
- `scripts/dashboard/data.mjs`: trùng TASK-138, một dòng JOBS mỗi phiếu.
- `lib/features/itinerary/presentation/activity_detail_screen.dart`, `test/features/itinerary/activity_detail_screen_test.dart`: các phiếu trùng (TASK-028, 029, 051, 120) đều đã vào `main`.
**Trạng thái**: Nháp 27/12. `/task-review` vòng 1 NEEDS-FIX (8 lệch), vòng 2 NEEDS-FIX một chỗ (TC-T142-14 dùng `HttpOverrides`), người soát ghi "sửa xong chỗ này thì phiếu đạt PASS"; đã sửa đúng cách người soát nêu; vòng 3 **PASS** (27/12), đủ điều kiện `/implement-task` theo quy trình cỡ L. Quy trình **cỡ L** (rule 11): §12 có 13 file, vượt trần ≤12 file của cỡ M; Sang chốt 27/12 "Nâng lên cỡ L". Hard rule #1, #2, #4 giữ nguyên văn: commit `test(TASK-142)` đỏ đứng riêng trước `feat(TASK-142)`. `Complexity` ở trên là ngân sách công (~4h), không phải cỡ quy trình. Lời chốt ở journal `docs/progress/journal/2026-12-27-task-142-anh-the-rd57.md`

## 1. Mục đích & Phạm vi

Thẻ địa điểm ở RD-57 Chi tiết hoạt động đang luôn hiện ô biểu tượng theo loại. Backend đã trả `place.coverPhoto` (ảnh vuông 320×320) trong lịch trình. Phiếu này đọc trường đó và hiện ảnh ở ô 64×64 của thẻ; nơi chưa có ảnh, ảnh hỏng hoặc đang tải thì giữ ô biểu tượng như hiện nay.

**Trong phạm vi:**
- Tầng data `itinerary`: đọc `place.coverPhoto` (chỉ `url`, `width`, `height`, `author`), dễ dãi từng ảnh: ảnh sai hình dạng chỉ mất ảnh đó, không làm hỏng cả lịch.
- Domain: `ActivityPlace.coverPhotoUrl` (`Uri?`).
- RD-57, thẻ địa điểm (`_PlaceCard`): ảnh thay ô biểu tượng khi có.
- Một ca staging đọc lịch thật, kiểm ảnh bìa đọc được.

**Ngoài phạm vi:**
- Ghi công ảnh (tác giả, giấy phép) ở RD-57: `place-api.md` §3.7 chỉ bắt ghi công ở trang chi tiết; thẻ mở được RD-06 (PR #154), nơi TASK-138 hiện ghi công.
- Ảnh ở các chỗ khác cũng dùng `ActivityPlace`: dòng hoạt động RD-63 (B-06), tấm thêm vào lịch RD-18, dòng nơi dự phòng. Mapper vẫn đọc `coverPhotoUrl` cho mọi nơi, nhưng chỉ thẻ RD-57 hiện.
- Địa chỉ đầy đủ, nút "Chỉ đường", ô ảnh to như mockup (khoảng 72dp): giữ ô 64×64 hiện có.
- Đổi chỗ khác của RD-57 (chip, cố định, menu, ghi chú, chi tiêu).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| FEATURE-LIST v1.6 (`docs/rd-spec/FEATURE-LIST.md:198`) | F-25 (Must), màn EU-57 |
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-25 Sửa hoạt động (dòng 447, F-25, RD-57) · liên quan: FR-KP-58 Chi tiết địa điểm (dòng 863, RD-06 nơi thẻ mở tới) |
| BRD | BRULE-ATP-50 (ảnh địa điểm) |
| CR-014 (`afp-ecosystem/cr/CR-014-anh-dien-thoai-loai-quan.md`) | §1, §2: RD-57 nằm trong các màn có chỗ cho ảnh nơi · §5: `Place.coverPhoto` "cho thẻ và danh sách" |
| ADR | ADR-E11 mục 5 (URL ký, App không lưu lâu dài) |
| Design | `afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md:25` ("Thẻ địa điểm: ảnh hoặc icon theo loại") · export `afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong.png` · `afp-design/app/MASTER.md:158` (`radius.md` 16, "ảnh nhỏ") |
| Contract CONSUME | `itinerary-api.md` v0.13 §2.7, §2.8, §2.9, §3.4 · `place-api.md` v0.4 §3.1 `coverPhoto`, §3.7 `Photo` |
| Consumer | `afp-app` (RD-57) |
| TEST_PLAN | Chưa có smoke path riêng cho RD-57; ca staging TC-T142-12 |
| Phiếu liên quan | TASK-138 (RD-06, cùng luật kiểm ảnh §6.1 của phiếu đó) · TASK-028, TASK-120 (RD-57) |

## 3. Yêu cầu chức năng

- **FR-T142-1 — Đọc ảnh bìa trong lịch trình.**
  - `PlaceDto` của `lib/features/itinerary/data/dto/itinerary_dto.dart` thêm `coverPhoto` (`CoverPhotoDto?`). `CoverPhotoDto {url: String, width: int, height: int, author: String}`: chỉ bốn trường thẻ cần; `license`, `licenseUrl`, `sourceUrl` không khai (rule 04, thẻ không ghi công).
  - Đọc qua `@JsonKey(fromJson: …, includeToJson: false)`: hàm đọc riêng bắt lỗi của riêng ảnh đó. Hàm đọc **nhận tham số `Object?`**, tự kiểm `is Map<String, dynamic>` bên trong; khai `Map<String, dynamic>?` thì mã sinh ép kiểu `as Map<String, dynamic>?` bên ngoài hàm, `coverPhoto` là chuỗi sẽ làm cả lịch thành `ServerFailure` (TC-T142-3 bắt lỗi này). `coverPhoto` không phải object, thiếu trường bắt buộc hoặc sai kiểu ⇒ `null`; các trường khác của nơi và cả lịch vẫn đọc bình thường, không thành `ServerFailure`.
  - `includeToJson: false`: `PlaceDto.toJson()` không bao giờ chứa `coverPhoto`, nên URL ký không đi vào bất kỳ chỗ nào ghi JSON (§6.4).
- **FR-T142-2 — Luật kiểm ở mapper.** `PlaceDtoMapper.toDomain` gán `ActivityPlace.coverPhotoUrl` (`Uri?`, tham số tuỳ chọn mới của hàm dựng) theo §6.1; trượt một luật thì `null`. URL đọc bằng `Uri.tryParse`, không dùng `Uri.parse`.
- **FR-T142-3 — Ảnh trên thẻ RD-57.**
  - `coverPhotoUrl != null`: ô 64×64 của `_PlaceCard` hiện `Image.network` (`BoxFit.cover`, cắt bo góc `AppRadius.md`, `excludeFromSemantics: true`).
  - `Image.network` **bắt buộc** có `errorBuilder` và `frameBuilder`. Đang tải (chưa có khung hình đầu) và tải lỗi ⇒ hiện đúng ô biểu tượng theo loại hiện nay (`_kindIcon`, nền `AppColors.primaryContainer`, icon cỡ 28). Thiếu `errorBuilder` thì lỗi tải ảnh, có chứa URL ký, rơi vào `FlutterError.onError` và bị ghi lại (`lib/core/debug_log/capture/error_capture.dart`), trái §6.4. Có `errorBuilder` thì Flutter không báo lỗi lên `FlutterError.onError`, kể cả khi widget đã bị gỡ (`image.dart` `reportErrors: widget.errorBuilder == null`, đã kiểm ở SDK 3.47.9).
  - `coverPhotoUrl == null`: giữ nguyên ô biểu tượng, không dựng `Image`.
  - Ô biểu tượng tách thành một widget riêng trong cùng file để ba trường hợp dùng chung, không đổi hình.
- **FR-T142-4 — Giữ nguyên hành vi cũ của thẻ.** Chạm thẻ vẫn theo luật của PR #154 (journal `2026-12-27-rd57-cham-the-mo-rd06.md`): chỉ nơi `origin = catalog`, không phải tour, mới mở RD-06. Tên, thành phố, dòng đánh giá, dòng giờ mở cửa không đổi.

## 4. Giao diện & Trạng thái

Màn RD-57 (`afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`, khung RD-57; export `rd-57-chi-tiet-hoat-dong.png`). Chỉ đổi ô ảnh của thẻ địa điểm.

| Trạng thái ô ảnh | Hiển thị |
|---|---|
| Có `coverPhotoUrl`, đang tải | Ô biểu tượng theo loại |
| Có `coverPhotoUrl`, tải xong | Ảnh 64×64, `BoxFit.cover`, bo góc 16 |
| Có `coverPhotoUrl`, tải lỗi hoặc mất mạng | Ô biểu tượng theo loại; không snackbar, không văng lỗi |
| Không có ảnh (`null`, hỏng, trượt §6.1) | Ô biểu tượng theo loại, như hiện nay |
| Lịch được trả lại sau khi sửa | URL ký không đổi (§6.3), ảnh lấy từ bộ nhớ đệm, không tải lại |

Bốn trạng thái của cả màn (đang tải, rỗng, lỗi có Thử lại, mất mạng) không đổi; TC-07 của TASK-028 vẫn phải xanh. Ảnh không có nhãn đọc riêng vì tên nơi đứng ngay cạnh; thẻ chạm được vẫn được đọc là nút như PR #154.

Bảng "Dữ liệu hiển thị" của design (dòng 74, "Ảnh | Chưa có trong contract | Icon theo loại") đã cũ; xem §11 A3.

## 5. Giao diện tích hợp & Dữ liệu

Không thêm endpoint, không đổi request. Ảnh đến cùng `Itinerary` (§3.9) ở mọi response đang dùng:

| Method · path | Mục | Dùng |
|---|---|---|
| `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` | §2.7 | Đọc lịch khi mở RD-63, RD-57 |
| `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` | §2.8 | Response `Itinerary` sau khi đổi giờ, ngày, xoá |
| `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` | §2.9 | Response `Itinerary` sau khi cố định |

Request của cả ba giữ nguyên; PUT chỉ gửi `placeId` trong `days[].activities[]`, không gửi `place`.

**Response — field mới đọc** (bọc envelope `{success, data}`; `Itinerary.days[].activities[].place`, `itinerary-api.md` §3.4 → `place-api.md` §3.1):

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `place.coverPhoto` | `Photo` | ✔ | v0.4. Bản thu nhỏ 320×320 của ảnh đầu, "cho thẻ và danh sách". `null` ⇒ khung theo loại |
| `coverPhoto.url` | string `https` | — | URL ký do Backend sinh khi trả, không có hạn (ADR-E11 mục 5); App không lưu lâu dài |
| `coverPhoto.width`, `coverPhoto.height` | integer | — | px; `coverPhoto` là 320×320 |
| `coverPhoto.author` | string | — | Chỉ dùng để kiểm §6.1, không hiện |

`coverPhoto.license`, `licenseUrl`, `sourceUrl` có trong contract nhưng thẻ không dùng, không khai.

**Các đường đọc khác dùng chung `PlaceDto`** (từ nay cũng đọc `coverPhoto`, không có UI, không đổi hành vi nhờ đọc dễ dãi và `toJson` bỏ trường): `searchPlaces` (`itinerary_api.dart`, `place-api.md` §2.1, tấm RD-18, qua `PlaceSearchResultDto`) · `ActivityBackupDto.place` (Backend điền `coverPhoto` cho mọi `place` ở mọi độ sâu, `CoverPhotos.fill`) · `postActivity` (`itinerary.md` §2.3 trả lịch).

## 5b. Data model & Migration

n/a: không lưu cục bộ. Lịch trình máy chủ chỉ ở bộ nhớ; kho khởi động (`lib/app/launch_persistence.dart`) chỉ giữ cờ, không chứa lịch trình.

## 6. Quy tắc nghiệp vụ & Biên

1. **Luật kiểm ảnh bìa** (đúng luật ảnh của TASK-138 §6.1, phần áp cho ảnh, để cùng một ảnh hiện hay không hiện như nhau ở RD-57 và RD-06; Sang chốt 27/12; xét theo thứ tự, trượt một luật thì `coverPhotoUrl = null`):
   - `url` đọc nguyên chuỗi, **không cắt khoảng trắng**, bằng `Uri.tryParse`; phải là URL tuyệt đối `scheme == 'https'`, `host` khác rỗng. Không tải ảnh qua `http`.
   - `author` sau khi cắt khoảng trắng khác rỗng: ảnh CC không ghi được tác giả thì không hiện (§3.7, CR-014 §5.3).
   - `width > 0` và `height > 0`.
2. **Dễ dãi theo từng ảnh:** lỗi đọc `coverPhoto` của một nơi không ảnh hưởng nơi khác, không ảnh hưởng `Itinerary`. Phản hồi dạng cũ (không có `coverPhoto`) ⇒ `null`, không lỗi.
3. **URL ký ổn định:** Backend sinh URL ở mỗi lần trả nhưng bằng hàm thuần (`CloudinarySigning.deliveryUrl`, `travel-backend` `origin/main` 27/12: chữ ký tính từ `publicId` và khoá bí mật, không có thời điểm hay số ngẫu nhiên), không có hạn (ADR-E11 mục 5). Sau PUT, PATCH, GET lại, `url` giống cũ nên ảnh lấy từ bộ nhớ đệm ảnh, thẻ không về ô biểu tượng. Phiếu không dựa vào `gaplessPlayback`: ở Flutter 3.47.9, đổi nguồn ảnh đặt lại số khung hình về `null` nên `frameBuilder` vẫn hiện ô biểu tượng trong lúc tải.
4. **Không lưu, không gửi lại URL ảnh; mã của phiếu không tự log URL** (ADR-E11 mục 5, NFR-02): mã thêm mới không ghi `url` vào log, snackbar, chuỗi lỗi; lỗi tải ảnh không vào `FlutterError.onError` (FR-T142-3); `PlaceDto.toJson()` bỏ `coverPhoto` (FR-T142-1). Nhật ký mạng của bản dev, staging đã ghi body phản hồi có `url` từ trước phiếu này (§11 A5), không thuộc phạm vi. Kho giả `FakeItineraryRepository` (chỉ test dùng) có ghi `itineraryToDto(...).toJson()` vào nguồn cục bộ; đường đổi ngược domain → DTO không mang ảnh và `toJson` cũng bỏ trường này, nên không lọt.
5. **Nơi tự nhập, tự ghim, lịch cục bộ:** máy chủ không có ảnh cho những nơi này (hoặc `coverPhoto = null`) ⇒ ô biểu tượng. Lịch cục bộ (`AppItinerarySource`) không có ảnh.
6. **Không đổi hành vi cũ:** mọi test hiện có của `test/features/itinerary/` và `test/app_itinerary_source_test.dart` giữ nguyên giá trị kỳ vọng. Dữ liệu giả mặc định `coverPhotoUrl = null`, nên mọi ca cũ vẫn thấy ô biểu tượng.

## 7. Xử lý lỗi

Không thêm mã lỗi. Lỗi của §2.7, §2.8, §2.9 (`ITINERARY_NOT_FOUND`, `ITINERARY_VERSION_CONFLICT`…, `itinerary-api.md` §4.1) giữ cách xử lý của TASK-120.

| Tình huống | Xử lý |
|---|---|
| `coverPhoto` sai hình dạng | `coverPhotoUrl = null`, nơi vẫn hiện, ô biểu tượng |
| `coverPhoto` trượt §6.1 | Như trên |
| Tải ảnh lỗi (mạng, ảnh bị thu hồi 401/404) | Ô biểu tượng ở thẻ, không snackbar; lỗi không vào `FlutterError.onError` |

## 8. NFR liên quan

- NFR-02: mã của phiếu không log URL ảnh, tác giả, `placeId`; nhật ký mạng dev, staging xem §11 A5.
- Rule 04: thiếu dữ liệu thì giữ ô biểu tượng, không hiện ô trống.
- Accessibility: ảnh là trang trí (`excludeFromSemantics`), tên nơi đọc được; chữ 130% không vỡ bố cục; vùng chạm của thẻ không đổi.
- Hiệu năng: ảnh 320×320 hiện ở 64×64; không thêm bộ nhớ đệm ngoài bộ nhớ đệm ảnh mặc định của Flutter.
- Coverage ≥ 70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-T142-1:** WHEN lịch trình trả `place.coverPhoto` hợp lệ theo §6.1 THE SYSTEM SHALL hiện ảnh đó ở ô 64×64 của thẻ địa điểm RD-57.
- **AC-T142-2:** WHEN `coverPhoto` là `null`, vắng, sai hình dạng hoặc trượt §6.1 THE SYSTEM SHALL hiện ô biểu tượng theo loại như hiện nay, và mọi phần khác của lịch trình vẫn đọc được.
- **AC-T142-3:** WHILE ảnh đang tải, hoặc WHEN tải ảnh lỗi, THE SYSTEM SHALL hiện ô biểu tượng theo loại, không báo lỗi lên màn và không đưa lỗi tải ảnh vào `FlutterError.onError`.
- **AC-T142-4:** THE SYSTEM SHALL không đưa `coverPhoto` vào JSON mà app ghi ra (`PlaceDto.toJson`).
- **AC-T142-5:** WHEN người dùng chạm thẻ có ảnh của một nơi trong kho THE SYSTEM SHALL vẫn mở RD-06 như PR #154.

## 10. Test Cases

| Mã | Lớp | Ca | Kỳ vọng |
|---|---|---|---|
| TC-T142-1 | unit, `remote_itinerary_repository_test.dart` | Lịch có `place.coverPhoto {url: 'https://media.example/p1.jpg', width: 320, height: 320, author: 'Chainwit.', license: 'CC BY 4.0'}` | `coverPhotoUrl == Uri.parse('https://media.example/p1.jpg')`; `Ok` |
| TC-T142-2 | unit, `remote_itinerary_repository_test.dart` | `coverPhoto: null`; và một nơi không có khoá `coverPhoto` | Cả hai `coverPhotoUrl == null`; `Ok` |
| TC-T142-3 | unit, `remote_itinerary_repository_test.dart` | `coverPhoto` là chuỗi; thiếu `url`; `width: '320'`; thiếu `author` | Từng ca `coverPhotoUrl == null`; tên, giờ mở cửa của nơi vẫn đúng; lịch `Ok`, không `ServerFailure` |
| TC-T142-4 | unit, `remote_itinerary_repository_test.dart` | `url` là `http://media.example/p.jpg`, `https:///p.jpg`, `https://[`, `'  '`; `author: '  '`; `width: 0`; `height: -1` | Từng ca `coverPhotoUrl == null` |
| TC-T142-5 | unit, `remote_itinerary_repository_test.dart` | `url: '  https://media.example/p.jpg '` (có khoảng trắng hai đầu) | `coverPhotoUrl == null` (không cắt, cùng luật TASK-138 §6.1) |
| TC-T142-6 | unit, `remote_itinerary_repository_test.dart` | `PlaceDto.fromJson(...)` có `coverPhoto` rồi `toJson()` | Kết quả không có khoá `coverPhoto` |
| TC-T142-7 | widget, `activity_detail_screen_test.dart` | Lịch máy chủ, nơi `b` có `coverPhotoUrl` | Trong `_PlaceCard` có đúng một `Image` với `NetworkImage` đúng URL, `excludeFromSemantics == true`; tên "Chợ Hàn" vẫn hiện |
| TC-T142-8 | widget, `tester.runAsync` | Như TC-T142-7, để ảnh tải lỗi: không đặt `debugNetworkImageHttpClientProvider`, HTTP giả của `flutter_test` trả 400 | Thẻ hiện icon theo loại; `tester.takeException() == null`; `FlutterError.onError` (ghi đè trong ca) không nhận lỗi nào |
| TC-T142-9 | widget | Nơi `b` có `coverPhotoUrl == null` | Không có `Image` trong `_PlaceCard`; icon theo loại hiện |
| TC-T142-10 | widget | Có ảnh, chữ 130%, màn 1080×2340 | `tester.takeException() == null` (không tràn) |
| TC-T142-11 | widget | Có ảnh, nơi `origin = catalog`, chạm thẻ | `FakeCommunityNavigator.placeIds == ['p-b']` (giữ AC-1 của PR #154) |
| TC-T142-12 | staging, `test/staging/itinerary_staging_test.dart` | Cần `API_BASE_URL`, `STAGING_ID_TOKEN`, `STAGING_TRIP_ID`; thiếu một trong ba thì bỏ qua | `GET` lịch thật trả `Ok`; mọi `coverPhotoUrl` khác `null` có `scheme == 'https'` và `host` khác rỗng. Chỉ in số nơi có ảnh trên tổng số nơi, **không in URL** |
| TC-T142-14 | widget, `activity_detail_screen_test.dart` | Có `coverPhotoUrl`; trong ca đặt `debugNetworkImageHttpClientProvider` trả một `HttpClient` giả (viết trong file test) phục vụ PNG 1×1 dựng sẵn, và trả lại `null` trong `try/finally` trước khi ca kết thúc. **Không dùng `HttpOverrides`**: `NetworkImage` giữ `static final _sharedHttpClient` tạo ở lần tải đầu trong isolate (`painting/_network_image_io.dart:97-107`, SDK 3.47.9), nên `HttpOverrides` làm kết quả phụ thuộc thứ tự chạy các ca trong file. (a) Ngay sau `pump`, chưa giải mã; (b) chờ giải mã bằng `tester.runAsync` rồi `pump` | (a) `_PlaceCard` hiện icon theo loại (nhánh `frameBuilder`, `frame == null`); (b) ảnh đã hiện, không còn icon theo loại (AC-T142-1) |
| TC-T142-13 | hồi quy | Toàn bộ `flutter test`, gồm TC-07 của TASK-028 (bốn trạng thái RD-57) | Xanh, không sửa giá trị kỳ vọng nào |

## 11. Giả định & Câu hỏi mở

- 🟡 **A1** — Backend đã điền `coverPhoto` cho mọi `Place` trong lịch trình (`ItineraryService` → `CoverPhotos.fill`, `travel-backend` `origin/main` 27/12). Dữ liệu ảnh hiện có cho 85/515 nơi (`data/places/photos`, 27/12); staging chỉ có ảnh khi đã chạy lệnh nạp ảnh. Chưa kiểm được trên staging vì cần token tài khoản; TC-T142-12 kiểm khi có.
- 🟡 **A2** — Thẻ không ghi công: `place-api.md` §3.7 chỉ bắt ghi công ở trang chi tiết. Ghi công nằm ở RD-06 (TASK-138); vì vậy phiếu này chỉ merge sau TASK-138 (Dependencies).
- 🟡 **A3** — Bảng "Dữ liệu hiển thị" của `rd-57-chi-tiet-hoat-dong.md` (dòng 74) còn ghi ảnh "Chưa có trong contract". Phần bố cục (dòng 25) đã có "ảnh hoặc icon theo loại", nên phiếu không đổi bố cục; sửa dòng bảng là việc đổi chữ nhỏ của design (rule 08), không chặn phiếu này.
- 🟡 **A4** — Giữ ô 64×64 hiện có; export vẽ ô ảnh to hơn (khoảng 72dp). Đổi cỡ ô là việc khác.
- 🟡 **A5** — Bản dev, staging cài `DebugLogInterceptor`, ghi body phản hồi qua `DebugLogRedactor`; bộ che không che khoá `url` (`lib/core/debug_log/logger/debug_log_redactor.dart`, kiểm 27/12), nên `coverPhoto.url` đã nằm trong nhật ký gỡ lỗi (bộ đệm trong bộ nhớ) ngay khi GET lịch trả về, kể cả trước phiếu này và ở TASK-138. Bản prod không có nhật ký này. Sang chốt 27/12: phiếu không xử lý; che `url` ảnh trong nhật ký là một việc cỡ S riêng.

## 12. Files to Create/Modify

- lib/features/itinerary/data/dto/itinerary_dto.dart — sửa
- lib/features/itinerary/data/dto/itinerary_dto.freezed.dart — sửa (sinh lại)
- lib/features/itinerary/data/dto/itinerary_dto.g.dart — sửa (sinh lại)
- lib/features/itinerary/domain/itinerary.dart — sửa
- lib/features/itinerary/data/itinerary_mapper.dart — sửa
- lib/features/itinerary/presentation/activity_detail_screen.dart — sửa
- test/features/itinerary/data/remote_itinerary_repository_test.dart — sửa
- test/features/itinerary/activity_detail_screen_test.dart — sửa
- test/support/fake_server_itinerary.dart — sửa
- test/staging/itinerary_staging_test.dart — sửa
- scripts/dashboard/data.mjs — sửa
- docs/progress/CHECKLIST-TINH-NANG.md — sửa
- docs/progress/journal/2026-12-27-task-142-anh-the-rd57.md — tạo mới
