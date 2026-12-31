# TASK-191: RD-50 bước 2, chọn nơi check-in và vị trí chính xác

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11: thêm quyền vị trí chính xác, đổi `AndroidManifest.xml` và Data safety; 1 màn, 1 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (4/7)
**Dependencies**: TASK-190 (blocks) — dải ảnh ở đầu màn, thư mục `checkin` · TASK-188 (file) — tạo `test/staging/community_checkin_staging_test.dart` · TASK-160 (blocks, đã vào `main`) — seam vị trí, cờ "cho dùng vị trí" · `community-api.md` v0.3 §2.12 (contract, đã ký; staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-191` (31/12/2026), tính với phiếu chưa có mã trong `main`: `android/app/src/main/AndroidManifest.xml` với TASK-035, 044, 195; `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 162, 164, 184, 185, 188; `lib/core/location/geolocator_location_service.dart`, `lib/core/location/location_service.dart` với TASK-035; `lib/features/checkin/data/checkin_api.dart`, `lib/features/checkin/data/remote_checkin_repository.dart`, `lib/features/checkin/domain/checkin_repository.dart`, `test/features/checkin/remote_checkin_repository_test.dart`, `test/support/fake_checkin_repository.dart` với TASK-192, 193; `scripts/ci/check-android.sh` với TASK-035, 044, 118 (118 thuộc nhóm Nền, đối chiếu tay); `test/staging/community_checkin_staging_test.dart` với TASK-188, 192, 193; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 188, 190, 192, 193, 194, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 189, 190, 192, 193, 194, 195. Làm sau TASK-188 (tệp test staging), TASK-190, trước TASK-192. `AndroidManifest.xml` và `scripts/ci/check-android.sh` có phiếu khác sửa phần khác của tệp: ai merge sau thì gộp `main` rồi build và chạy lại `check-android.sh`. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1, A2 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Mức vị trí Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Bài check-in phải gắn với một nơi có trong dữ liệu địa điểm. Màn này gợi ý nơi trong lịch hôm nay, nơi quanh chỗ đang đứng và cho tìm theo tên. App hiện chỉ xin vị trí gần đúng, lệch tới vài km, nên không đủ để xét "trong vòng 1 km" (R-09.6); phiếu này thêm vị trí chính xác.

**Trong phạm vi:**
- Màn "Bạn đang ở đâu?": gợi ý khi chưa gõ, kết quả khi gõ.
- Xin vị trí khi người dùng bấm, có giải thích; người dùng vẫn chọn được mức gần đúng hoặc không cho.
- Quyền `ACCESS_FINE_LOCATION` trong manifest và bước kiểm quyền của CI.

**Ngoài phạm vi:**
- "Ghim bản đồ", "Dùng “{chữ đã gõ}”": máy chủ chỉ nhận nơi có trong dữ liệu địa điểm (`placeId` bắt buộc).
- "Tìm kiếm gần đây": PRD không đòi, muốn giữ phải lưu trên máy.
- Lối vào màn và việc đăng: TASK-192.
- Nút "Check-in tại đây" ở RD-06, RD-57: việc riêng sau TASK-192.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62: AC-KP-62.2, 62.3 (phần đo khoảng cách) |
| FEATURE-LIST | F-62 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09; R-09.1, R-09.6 |
| NFR | NFR-02, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-AP-04 (sửa 30/12/2026: vị trí chính xác cho check-in, cùng PR spec) · ADR-AP-01 (`checkin`) · ADR-E10 (soi manifest gộp) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 2 (sửa cùng PR spec) · export `rd-50-check-in@states.png` khung RD-50g, RD-50h |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.3 (signed) §2.12 `checkin/place-suggestions`, §3.16, §4 |
| Backend thật | `travel-backend` `origin/main`: `CheckInPlaceSuggestionService` (gần: trong 2 km; tìm không phân biệt hoa thường, dấu; không lưu, không log toạ độ) |
| Consumer | TASK-192 (`placeId`, loại nơi, khoảng cách, toạ độ đã đọc) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · TASK-189 thẻ Check-in ở RD-08, RD-36 · TASK-190 chụp, chọn, tải ảnh · **TASK-191 chọn nơi** · TASK-192 viết và đăng · TASK-193 sửa, xoá, đổi người xem · TASK-194 bộ lọc, khung ảnh |

## 3. Yêu cầu chức năng

- **FR-T191-1 — Gợi ý khi mở.** Hiện "Lịch trình hôm nay" và "Gần bạn" theo máy chủ trả; mục trống thì ẩn. Chưa cho vị trí thì chỉ có lịch hôm nay.
- **FR-T191-2 — Tìm.** Ô tìm nhận tối đa 100 ký tự. Gõ 1 ký tự thì vẫn hiện gợi ý. Gõ từ 2 ký tự, ngừng 300 ms thì tìm; tối đa 8 kết quả. Xoá hết chữ thì về gợi ý. Kết quả của chữ cũ về muộn thì bỏ.
- **FR-T191-3 — Vị trí.** Chưa được dùng vị trí thì có chip "Dùng vị trí hiện tại". Bấm thì mở tấm giải thích, "Tiếp tục" mới mở hộp của Android. Được cấp thì đọc vị trí và tải lại gợi ý.
- **FR-T191-4 — Chỉ có vị trí gần đúng.** Vẫn hiện "Gần bạn", kèm dòng "Đang dùng vị trí gần đúng nên bài có thể không được xác thực." và nút "Dùng vị trí chính xác". Bấm mà mức vẫn gần đúng thì nút đổi thành "Mở Cài đặt".
- **FR-T191-5 — Chọn nơi.** Bấm một nơi thì sang bước 3 với nơi đó, khoảng cách và toạ độ vừa đọc. Quay lại thì chữ đang tìm và danh sách còn nguyên.
- **FR-T191-6 — Quyền ở bản build.** Manifest có cả hai quyền vị trí lúc dùng, vẫn cấm vị trí nền; bước kiểm manifest của CI nhận quyền mới.

## 4. Giao diện & Trạng thái

Theo `rd-50-check-in.md` bước 2: thanh trên có nút quay lại và "Bạn đang ở đâu?", dải ảnh nhỏ của bước 1, ô "Tìm quán, địa danh, địa chỉ" có nút xoá chữ. Mỗi dòng nơi: icon loại, tên, địa chỉ, khoảng cách.

| Trạng thái | Chưa gõ | Đang tìm |
|---|---|---|
| Đang tải | Khung chờ ba dòng | Khung chờ ba dòng, ô tìm vẫn gõ được |
| Rỗng | "Chưa có gợi ý. Hãy tìm theo tên nơi." | "Không tìm thấy nơi nào tên “{chữ}”." và "Chỉ check-in được nơi đã có trong ứng dụng." |
| Lỗi | `StateView` có Thử lại, ô tìm vẫn dùng được | `StateView` có Thử lại |
| Mất mạng | `StateView` mất mạng, Thử lại | Như bên |
| Thiếu dữ liệu | Không có địa chỉ: tên thành phố; không có khoảng cách: ẩn, không hiện 0 | Như bên |

⟨Sửa 31/12/2026, BUG-059, Sang chốt "App nói rõ"⟩ Đã có toạ độ mà quanh đó không có nơi nào trong 2 km: có lịch hôm nay thì vẫn hiện mục "Gần bạn" với câu "Không có nơi nào trong 2 km quanh bạn. Hãy tìm theo tên nơi."; không có lịch hôm nay thì câu này thay cho "Chưa có gợi ý. Hãy tìm theo tên nơi.". Nơi gần đã nằm trong lịch hôm nay, hoặc chưa hỏi lại được khoảng cách theo toạ độ mới, thì không hiện câu này.

Kết quả từ chối hoặc máy tắt định vị dùng câu có sẵn: "Chưa bật được vị trí. Các phần khác vẫn dùng được.", "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại."; từ chối hẳn thì kèm "Mở Cài đặt".

Tấm giải thích: tiêu đề "Cho phép dùng vị trí", nội dung "Travel Connect dùng vị trí để gợi ý nơi gần bạn và xác nhận bạn đang ở đó. Vị trí gửi lên máy chủ lúc bạn chọn nơi và đăng bài, không được lưu lại.", nút "Tiếp tục", "Để sau". ⟨TASK-225 §11 A1 thêm một câu về Vietmap⟩

Trợ năng: dòng nơi đọc liền tên, địa chỉ, "cách {x}"; đổi từ gợi ý sang kết quả thì đọc số kết quả. Vùng chạm ≥ 48dp; cỡ chữ 130% không cắt tên nơi quá hai dòng.

## 5. Giao diện tích hợp & Dữ liệu

**`POST /api/app/v1/community/checkin/place-suggestions`** (`community-api.md` v0.3 §2.12) — Bearer, không có `Idempotency-Key` (chỉ đọc).

Request:

| Field | Kiểu | Bắt buộc | Giá trị app gửi |
|---|---|---|---|
| `location` | `{ lat, lng }` | không | Có vị trí thì gửi, làm tròn 4 chữ số thập phân; không có thì bỏ field |
| `q` | string 2–100 | không | Chữ đang tìm, đã bỏ khoảng trắng hai đầu; chưa gõ thì bỏ field |
| `limit` | integer 1–30 | không | `6` khi chưa gõ, `8` khi tìm |

Response `200`: `{ success, data: { todayPlaces, nearbyPlaces, searchResults } }`, mỗi danh sách là `PlaceSuggestion[]`:

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `placeId` | string | — | Gửi khi đăng |
| `name` | string | — | Tên |
| `type` | string | — | Icon; bước 3 dùng để hỏi mặt đồ ăn |
| `address` | string | ✔ | Dòng phụ |
| `destinationName` | string | — | Dòng phụ khi không có địa chỉ |
| `distanceMeters` | integer | ✔ | Khoảng cách; `null` khi không gửi vị trí hoặc nơi thiếu toạ độ |

`destinationId`, `tripId`, `activityId` không dùng.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Toạ độ và chữ đã tìm chỉ ở bộ nhớ, mất khi đóng luồng.

## 6. Quy tắc nghiệp vụ & Biên

1. Chỉ mở hộp xin quyền khi người dùng bấm (R-09.1). Vào màn mà đã được dùng vị trí thì đọc luôn, không hỏi.
2. "Ngừng dùng vị trí" ở Quyền riêng tư có hiệu lực ở đây như ở RD-60: coi như chưa cho.
3. Toạ độ làm tròn 4 chữ số (sai số khoảng 11 m), đủ để máy chủ xét 1 km. RD-60 vẫn theo mức riêng của ADR-AP-04.
4. Không đọc được vị trí trong 10 giây thì tải gợi ý không kèm vị trí, báo "Chưa đọc được vị trí của bạn." và chip vẫn còn để bấm lại.
5. Nơi đã có ở "Lịch trình hôm nay" thì không lặp lại ở "Gần bạn".
6. Khoảng cách: dưới 1.000 m ghi "180 m"; từ 1.000 m ghi km với một chữ số thập phân, dấu phẩy, làm tròn nửa lên ("1,2 km"). Viết hàm riêng trong `checkin_repository.dart`: `formatDistance` hiện có nằm trong feature `place`, không import chéo được (rule 03). TASK-192 dùng lại hàm này.
7. Loại nơi lạ thì dùng icon loại khác.
8. Android 12 trở lên hiện hộp chọn "Chính xác" hoặc "Gần đúng". Đã cấp gần đúng thì "Dùng vị trí chính xác" mở lại hộp để nâng mức; người dùng từ chối nâng thì vẫn giữ mức gần đúng. Từ chối nhiều lần thì Android không mở hộp nữa và plugin vẫn báo "đã cho", nên app phải đọc lại mức sau mỗi lần xin; quay lại từ Cài đặt cũng đọc lại mức.
9. Vì quyền khai ở manifest chung, hộp xin quyền ở RD-60 và Quyền riêng tư (RD-47) cũng có lựa chọn "Chính xác"; RD-02 cũng vậy khi TASK-165 vào. Các màn đó vẫn chỉ đọc mức gần đúng.
10. Không gửi toạ độ cho dịch vụ nào khác Backend.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| `q`, `limit`, `location` sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | `StateView` có Thử lại; app chặn trước nên không gặp khi dùng đúng |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Theo §4 |
| Phiên hết, chưa đăng ký | `AUTH_*` (401) · `ACCOUNT_NOT_REGISTERED` (403) | theo máy chủ | Xử lý chung của `ApiClient` |

## 8. NFR liên quan

- NFR-02: không log toạ độ. Nhật ký gỡ lỗi của bản dev, staging đã che `location`, `lat`, `lng`, `address`; `distanceMeters` che ở TASK-190, vì khoảng cách tới ba nơi là đủ tính ra chỗ đứng. Bản prod không có nhật ký này.
- NFR-06: xin đúng lúc, có giải thích, từ chối vẫn tìm được nơi.
- Google Play: khai "Vị trí chính xác" ở Data safety trước khi bản có phiếu này lên track production (`RELEASE-GOOGLE-PLAY.md`, sửa cùng PR spec).
- NFR-10, NFR-11: theo §4.

## 9. Acceptance Criteria (EARS)

- **AC-T191-1** — WHEN mở bước chọn nơi, THE SYSTEM SHALL gợi ý nơi trong lịch trình hôm nay và, khi được dùng vị trí, nơi gần chỗ đang đứng (AC-KP-62.2).
- **AC-T191-2** — IF người dùng không cho dùng vị trí, THEN THE SYSTEM SHALL vẫn cho tìm và chọn nơi (AC-KP-62.2).
- **AC-T191-3** — WHEN người dùng chưa bấm gì về vị trí, THE SYSTEM SHALL không mở hộp xin quyền.
- **AC-T191-4** — WHEN người dùng gõ từ 2 ký tự, THE SYSTEM SHALL tìm nơi theo tên, không phân biệt hoa thường và dấu.
- **AC-T191-5** — IF chỉ có vị trí gần đúng, THEN THE SYSTEM SHALL báo bài có thể không được xác thực và cho nâng mức.
- **AC-T191-6** — THE SYSTEM SHALL không lưu và không ghi log toạ độ.
- **AC-T191-7** — THE SYSTEM SHALL không khai quyền vị trí nền ở mọi bản build.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T191-1 | data | Tải gợi ý với vị trí 16.054407, 108.202167 | Body `location = {16.0544, 108.2022}`, `limit = 6`, không có `q`, không có `Idempotency-Key` |
| TC-T191-2 | data | Tìm " mì quảng " khi không có vị trí | Body `q = "mì quảng"`, `limit = 8`, không có `location` |
| TC-T191-3 | data | `address`, `distanceMeters` là `null` | Đọc được, giữ `null` |
| TC-T191-4 | data | Trả lời thiếu `nearbyPlaces` | Lỗi máy chủ, không vỡ app |
| TC-T191-5 | state | Gõ "m", "mì", "mì q" liền nhau; ca khác chỉ gõ "m" | Đúng một lần tìm, `q = "mì q"`; ca sau không tìm, vẫn hiện gợi ý |
| TC-T191-6 | state | Lần tìm "mì" trả sau lần tìm "bún" | Hiện kết quả của "bún" |
| TC-T191-7 | state | Một nơi có ở cả hôm nay và gần bạn | Chỉ hiện ở hôm nay |
| TC-T191-8 | state | Vị trí không đọc được | Gợi ý vẫn tải, không có `location`; có câu báo |
| TC-T191-22 | unit | Khoảng cách 180; 990; 1000; 1250 | "180 m"; "990 m"; "1,0 km"; "1,3 km" |
| TC-T191-9 | seam | Quyền gần đúng; quyền chính xác; plugin ném lỗi | Không chính xác; chính xác; không chính xác, không ném lỗi |
| TC-T191-10 | widget | Mở màn khi chưa cho vị trí | Không có lần xin quyền nào; có chip "Dùng vị trí hiện tại"; "Gần bạn" ẩn |
| TC-T191-11 | widget | Bấm chip, "Tiếp tục", được cấp chính xác | Xin quyền một lần; tải lại; có "Gần bạn", "180 m" |
| TC-T191-12 | widget | Được cấp gần đúng; bấm "Dùng vị trí chính xác", được cấp | Dòng báo hiện rồi mất; tải lại lần nữa |
| TC-T191-20 | widget | Đang gần đúng; bấm "Dùng vị trí chính xác" mà mức vẫn gần đúng; bấm "Mở Cài đặt", đổi mức rồi quay lại app | Dòng báo còn, nút thành "Mở Cài đặt"; quay lại thì dòng báo mất và gợi ý tải lại |
| TC-T191-13 | widget | Từ chối; từ chối hẳn; máy tắt định vị | Đúng câu của từng ca; ô tìm vẫn dùng được |
| TC-T191-14 | widget | Đang tải; rỗng; lỗi máy chủ; mất mạng, ở cả hai chế độ | Theo §4 |
| TC-T191-15 | widget | Tìm "zzz" không có kết quả | Hai câu ở §4; không có dòng "Dùng …" |
| TC-T191-16 | widget | Chọn nơi rồi quay lại | Chữ đang tìm và kết quả còn nguyên, không tải lại |
| TC-T191-17 | widget | 360×640, cỡ chữ 130%, tên nơi dài | `tester.takeException()` là `null` |
| TC-T191-18 | android | Đọc `AndroidManifest.xml` | Có hai quyền vị trí lúc dùng; quyền nền và service nền vẫn bị gỡ |
| TC-T191-21 | android | Build dev debug rồi chạy `bash scripts/ci/check-android.sh devDebug` | Đạt, manifest gộp có quyền chính xác, không có quyền nền |
| TC-T191-19 | staging | Tài khoản thử: gợi ý quanh trung tâm Đà Nẵng, rồi tìm "bao tang" | Không lỗi; nơi gần cách không quá 2000 m; có kết quả tìm |

SP: SP-56 (`TEST_PLAN.md`, cùng PR spec). Trên máy thật Android 12 trở lên phải thử đủ: chọn Gần đúng rồi nâng lên Chính xác, từ chối nâng tới khi Android không hỏi nữa, tắt "Độ chính xác vị trí của Google" rồi mở màn (AC-T191-3: không được tự hiện hộp nào), và hộp quyền ở RD-60, RD-47 sau khi manifest đổi.

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:**
- **D1** — tách chuỗi bảy phiếu.
- **D2** — xin vị trí chính xác, sửa ADR-AP-04, khai lại Data safety.

**Sang duyệt 31/12/2026:**
- **A1 — Đổi kỳ vọng của test cũ** (hard rule #3): `test/android/vietmap_config_test.dart`, TC-49 đang đòi `ACCESS_FINE_LOCATION` bị gỡ khỏi manifest. Đổi thành quyền này có trong manifest; phần quyền nền, Wi-Fi giữ nguyên. Hệ quả trực tiếp của D2; căn cứ là AC-25 của TASK-031 (sửa cùng PR spec: phiếu nào dùng vị trí chính xác trước thì bỏ dòng gỡ, trước đây giao cho TASK-035).
- **A2 — Bỏ ba phần trong design:** ghim bản đồ, "Dùng “{chữ đã gõ}”", tìm kiếm gần đây (§1). Nơi ghim, nơi tự gõ tên và ảnh của nơi đã gửi Backend: `docs/progress/cr-drafts/HANDOFF-backend-check-in.md` (travel-backend #191).

**Giả định:**
- **A3** — PRD AC-KP-62.3 ghi chờ OQ-28 về nơi tính khoảng cách, nhưng OQ-28 trong PRD hiện nói về tên hiển thị. Contract đã ký: máy chủ tính, `isVerified` do máy chủ quyết. App chỉ hiện.

**Tài liệu đi kèm:** danh sách package đã duyệt và dòng RD-50 ở checklist tính năng cập nhật cùng PR ghi quyết định 30/12, không nằm trong phiếu này.

**Cần người làm phát hành biết:** bản có phiếu này mà chưa có TASK-192 không lên track production, vì đã xin vị trí chính xác mà chưa có chức năng dùng.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/checkin/domain/checkin_repository.dart` — tạo mới (nơi gợi ý và giao diện repository)
- `lib/features/checkin/data/checkin_api.dart` — tạo mới
- `lib/features/checkin/data/dto/checkin_place_dto.dart` — tạo mới
- `lib/features/checkin/data/dto/checkin_place_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/checkin/data/dto/checkin_place_dto.g.dart` — tạo mới (sinh)
- `lib/features/checkin/data/remote_checkin_repository.dart` — tạo mới
- `lib/features/checkin/state/checkin_places_controller.dart` — tạo mới
- `lib/features/checkin/presentation/checkin_place_screen.dart` — tạo mới
- `lib/core/location/location_service.dart` — sửa (đọc mức đang được cấp)
- `lib/core/location/geolocator_location_service.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `test/support/fake_location_service.dart` — sửa
- `test/support/fake_checkin_repository.dart` — tạo mới
- `test/core/location/geolocator_location_service_test.dart` — sửa (thêm ca)
- `test/android/vietmap_config_test.dart` — sửa (§11 A1)
- `test/features/checkin/remote_checkin_repository_test.dart` — tạo mới
- `test/features/checkin/checkin_place_screen_test.dart` — tạo mới (gồm ca `state`)
- `test/staging/community_checkin_staging_test.dart` — sửa (thêm ca)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
