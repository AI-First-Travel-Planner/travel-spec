# TASK-225: RD-50 bước 2, bản đồ nhỏ có chấm vị trí của bạn

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11: vị trí người dùng, sửa ADR-E05, khai lại Data safety; 1 màn, không thêm endpoint, không chạm contract, không thêm package, không đổi `AndroidManifest.xml`) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-191, TASK-192 (blocks, đã vào `main`) — màn chọn nơi, luồng check-in · TASK-031, TASK-043 (blocks, đã vào `main`) — `AppMap`, `AppMapController.moveTo`, `MapViewport` · BUG-059 của travel-connect (file) — cùng sửa `checkin_place_screen.dart` và test của màn, phải vào `main` trước · TASK-193 (PR #334), TASK-194 (PR #343) (file) — cùng sửa test của màn chọn nơi và của luồng, vào `main` trước · TASK-222 (file) — thêm độ nghiêng, hướng cho `MapViewport` và camera; phiếu vào sau thì gộp `main` và gọi `moveTo` theo chữ ký mới, phiếu này luôn để nghiêng 0, hướng 0
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-225` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/core/location/location_service.dart`, `lib/core/location/geolocator_location_service.dart` với TASK-035; `lib/core/map/app_map.dart` với TASK-107, 165, 222 (phiếu này chỉ thêm một tham số); `test/core/map/app_map_test.dart` với TASK-107, 165; `lib/core/map/map_viewport.dart`, `test/core/map/map_viewport_test.dart` với TASK-222; `lib/core/design_system/tokens/app_icons.dart` với TASK-165 (cùng thêm `crosshair`); `test/features/checkin/remote_checkin_repository_test.dart` với TASK-193; `test/features/checkin/checkin_flow_test.dart` với TASK-194; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 094, 107, 162, 164, 165, 193, 194, 222, 223, 224; `scripts/dashboard/data.mjs` với TASK-193, 194, 199, 200, 201.
**Trạng thái**: Sang duyệt phiếu, §11 A1 đến A3 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: lượt một NEEDS-FIX, lượt hai PASS; các góp ý nhỏ đã sửa sau đó. Mockup Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Ở bước chọn nơi check-in, app đọc được vị trí nhưng không cho người dùng thấy, nên khi quanh đó không có nơi nào thì trông như chưa lấy được GPS (BUG-059). Phiếu này thêm một bản đồ nhỏ có chấm ở chỗ máy đang đứng và ghi sai số, để người dùng tự thấy app nhận đúng chỗ.

**Trong phạm vi:**
- Bản đồ nhỏ, chấm vị trí, vòng sai số và dòng sai số ở màn "Bạn đang ở đâu?".
- Nút đọc lại vị trí trên bản đồ.
- Khung chờ, lỗi bản đồ, vị trí gần đúng, nền tối.
- Câu giải thích trước khi xin quyền nói thêm về Vietmap (§11 A1).

**Ngoài phạm vi:**
- Check-in ở chỗ đang đứng mà nơi đó chưa có trong dữ liệu: CR-025, chờ Backend.
- Ghim các nơi "Gần bạn" lên bản đồ: `PlaceSuggestion` không có toạ độ.
- Hiện địa chỉ đang đứng: Backend chưa có route đổi toạ độ ra địa chỉ.
- Kéo, phóng, mở bản đồ to.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62: AC-KP-62.2 (chọn nơi, dùng vị trí khi được phép) |
| FEATURE-LIST | F-62 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09; R-09.1, R-09.6 |
| NFR | NFR-02, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-E05 S19 đến S25, **S26 đến S29 (sửa 31/12/2026 lần 4, cùng PR spec)** · ADR-AP-04 (thêm bản đồ nhỏ ở RD-50, cùng PR spec) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 2 (sửa cùng PR spec) · mockup travel-connect `spikes/design/rd-50-ban-do-vi-tri.html`, Sang duyệt 31/12/2026 |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.6 §2.12 `checkin/place-suggestions`, dùng như TASK-191, không đổi |
| Consumer | Người dùng cuối |
| Dashboard | Dòng RD-50 "Check-in" |
| Liên quan | TASK-165 (RD-02) cũng có chấm vị trí, dùng lại `LocationDot` của phiếu này (TASK-165 §11 A7) |

## 3. Yêu cầu chức năng

- **FR-T225-1 — Bản đồ và chấm.** Khi đã có toạ độ, trên cùng danh sách gợi ý có bản đồ cao 144dp, tâm là toạ độ vừa đọc, chấm ở giữa, vòng nhạt quanh chấm là phần có thể lệch. Dưới bản đồ ghi "Vị trí của bạn, sai số khoảng {x}". Bản đồ không kéo, không phóng được.
- **FR-T225-2 — Mức phóng theo sai số.** Sai số nhỏ thì xem ở mức đường phố; sai số lớn thì thu nhỏ để cả vòng nằm trong khung (§6 mục 2).
- **FR-T225-3 — Đọc lại vị trí.** Nút "Đọc lại vị trí" ở góc trên bên phải bản đồ. Bấm thì đọc lại một lần, danh sách và bản đồ đang hiện giữ nguyên trong lúc đọc, có toạ độ mới thì bản đồ dời theo và gợi ý tải lại như TASK-191. App tự đọc lại (khi quay lại sau 2 phút) thì không hiện vòng chờ trên nút.
- **FR-T225-4 — Không có vị trí.** Chưa cho vị trí, hoặc không đọc được, thì không có bản đồ; các câu và nút của TASK-191 giữ nguyên. Ngừng dùng vị trí ở Quyền riêng tư thì bản đồ mất ngay.
- **FR-T225-5 — Bản đồ lỗi không chặn check-in.** Bản đồ chưa tải, lỗi hoặc hết hạn mức thì vẫn có dòng sai số, khoảng cách, "Gần bạn" và vẫn chọn được nơi.
- **FR-T225-6 — Tiết kiệm lượt tải bản đồ.** Mỗi lần mở bước 2 chỉ dựng bản đồ một lần, và chỉ dựng khi đã có toạ độ và màn đang hiện trước mặt (§6 mục 5).

## 4. Giao diện & Trạng thái

Theo mockup đã duyệt và `rd-50-check-in.md` bước 2. Thứ tự từ trên xuống: ô tìm, bản đồ, dòng sai số (hoặc dòng vị trí gần đúng), "Lịch trình hôm nay", "Gần bạn". Bản đồ cách mép 16dp, bo góc `radius.md` 16dp. Đang gõ tìm thì chỉ hiện kết quả, không có bản đồ.

| Trạng thái | Hiển thị |
|---|---|
| Đang đọc vị trí lần đầu (đang tải) | Khung cao bằng bản đồ cộng dòng sai số, chữ "Đang tìm vị trí của bạn"; bên dưới là khung chờ gợi ý của TASK-191, không nhảy khi bản đồ hiện ra. Ô tìm vẫn dùng được |
| Đang nạp bản đồ | Khung nền trơn của `AppMap`, đã có dòng sai số |
| Vị trí chính xác | Bản đồ, "Vị trí của bạn, sai số khoảng 12 m" |
| Máy không báo sai số | Bản đồ, chấm không có vòng, dòng chỉ ghi "Vị trí của bạn" |
| Chỉ có vị trí gần đúng | Bản đồ thu nhỏ, dòng "Đang dùng vị trí gần đúng nên bài có thể không được xác thực." và nút như TASK-191 thay cho dòng sai số |
| Bấm "Đọc lại vị trí" | Nút thành vòng chờ, không bấm được; bản đồ, dòng sai số và danh sách cũ giữ nguyên |
| Vừa nâng từ gần đúng lên chính xác, hoặc ngược lại | Bản đồ cũ giữ nguyên, dưới bản đồ ghi "Đang tìm vị trí của bạn"; đọc xong thì dời và phóng theo số mới. Gợi ý tải lại như TASK-191 |
| Bản đồ lỗi, mất mạng | "Không tải được bản đồ." và "Thử lại" có sẵn của `AppMap`, trong đúng khung đó |
| Gợi ý rỗng | Bản đồ vẫn hiện, bên dưới là câu của BUG-059 |
| Chưa cho vị trí, không đọc được | Như TASK-191, không có khung bản đồ |

Khác mockup hai chỗ:
- Mockup vẽ chữ "© Vietmap · © OpenStreetMap contributors"; app dùng logo Vietmap và nút ghi công do SDK vẽ, như RD-02 và RD-56. Hai thứ này không bị chấm, vòng hay nút che (ADR-E05 S24).
- Mockup vẽ sẵn "Lịch trình hôm nay" lúc đang đọc vị trí lần đầu; app hiện khung chờ, vì TASK-191 chỉ hỏi gợi ý sau khi đọc xong vị trí (§11 A3).

Trợ năng: bản đồ đọc một nhãn "Bản đồ quanh vị trí của bạn", không dùng nhãn "Bản đồ, kéo để di chuyển" có sẵn vì bản đồ này không kéo được (`AppMap` thêm tham số nhãn, §5); lúc lỗi vẫn đọc và bấm được "Thử lại". Nút đọc lại có nhãn "Đọc lại vị trí", vùng chạm 48dp. Cỡ chữ 130% trên màn 360×640 không tràn.

## 5. Giao diện tích hợp & Dữ liệu

Không có lời gọi máy chủ mới. `POST /api/app/v1/community/checkin/place-suggestions` giữ đúng như TASK-191 §5; sai số không nằm trong contract nên **không gửi**.

Bản đồ nền gọi thẳng Vietmap qua `AppMap` (ngoại lệ ADR-E05).

Giao diện trong app:

| Chỗ | Đổi |
|---|---|
| `GeoPoint` (`core/location`) | Thêm `accuracyMeters`, kiểu `double?`; `null` khi máy không báo (`Position.hasAccuracy` là `false`). `toString()` vẫn không in gì |
| `MapViewport` (`core/map`) | Thêm hàm đổi mét ra dp theo vĩ độ và mức phóng, cùng phép chiếu 512dp đang có |
| `AppMap` (`core/map`) | Thêm tham số nhãn cho trình đọc màn hình; không truyền thì giữ nhãn cũ. Không đổi gì khác |
| `LocationDot` (`core/map`, mới) | Chấm và vòng sai số, là widget Flutter, không nhận chạm |
| `CheckinPlacesController` | Thêm hàm đọc lại vị trí mà giữ danh sách đang hiện, cờ đang đọc lại do người dùng bấm, và phân biệt "chưa biết có quyền không" với "đang đọc" (nay cùng là `checking`) |

## 5b. Data model & Migration

n/a: app không lưu gì. Toạ độ và sai số chỉ ở bộ nhớ của màn, đóng màn là mất. SDK Vietmap có bộ nhớ đệm ô bản đồ, nên ô quanh chỗ đứng có thể còn trên máy sau khi đóng màn; chưa xác nhận SDK có ghi đĩa không, kiểm ở SP-70.

## 6. Quy tắc nghiệp vụ & Biên

1. Chấm và vòng do app vẽ đè lên giữa bản đồ. Không bật lớp vị trí của SDK Vietmap, `myLocationEnabled` giữ `false` (ADR-E05 S21, S26).
2. Mức phóng là số nhỏ hơn trong hai số: 16,5 và mức làm vòng sai số rộng bán kính đúng 58dp. Vòng vẽ theo tỉ lệ thật, nhỏ hơn 24dp thì vẽ 24dp để còn thấy quanh chấm. Máy không báo sai số: quyền chính xác thì 16,5, quyền gần đúng thì phóng như sai số 2000 m, cả hai không vẽ vòng.
3. Dòng sai số làm tròn lên mét rồi dùng `formatCheckinDistance`: "12 m", "350 m", "1,2 km".
4. Toạ độ hoặc mức phóng đổi thì dời bản đồ bằng `moveTo`, không dựng lại. Cả hai không đổi thì không dời.
5. Dựng bản đồ một lần cho mỗi lần mở bước 2: cuộn danh sách, gõ tìm rồi xoá chữ, sang bước 3 rồi quay lại đều không dựng lại. Mở lại luồng khi đã chọn nơi thì app đẩy bước 2 và bước 3 cùng lúc; bước 2 bị che nên chưa dựng, quay lại bước 2 mới dựng. Đổi mức gần đúng, chính xác cũng không dựng lại. Vị trí mất (mục 8, hoặc ngừng dùng vị trí) rồi có lại thì được dựng lại. App tự đọc lại vị trí lúc đang ở bước 3 thì chưa dời bản đồ, quay lại bước 2 mới dời tới toạ độ mới nhất.
6. Mới vào màn, chưa biết có quyền hay không thì chưa hiện khung chờ, để người chưa cho vị trí không thấy khung hiện rồi mất.
7. Mỗi lần dựng, kể cả sau "Thử lại", bản đồ che bằng khung nền tới khi `moveTo` đầu tiên của lần đó xong, để không thấy cả nước Việt Nam lóe lên. Chấm và vòng cũng chỉ hiện từ lúc đó. `moveTo` lỗi (bản đồ đang nạp lại kiểu) thì gọi lại một lần; vẫn lỗi thì bỏ khung nền và hiện "Không tải được bản đồ.", không để khung che mãi.
8. Đọc lại mà không có toạ độ: về trạng thái "Chưa đọc được vị trí của bạn." của TASK-191, bản đồ mất. Máy đã tắt định vị hoặc quyền đã bị thu hồi thì bản đồ mất và báo bằng snackbar của §7.
9. App không tự thử lại khi bản đồ lỗi; chỉ thử khi người dùng bấm (hạn mức, ADR-E05 S28).

## 7. Xử lý lỗi

| Tình huống | Nguồn | UX |
|---|---|---|
| Khoá bản đồ trống hoặc bị từ chối | `AppMap` | "Không tải được bản đồ.", không có "Thử lại" |
| Mất mạng hoặc hết hạn mức lúc kiểm khoá, quá 15 giây | `AppMap` | "Không tải được bản đồ." và "Thử lại" |
| Hết hạn mức hoặc mất mạng sau khi khoá đã kiểm trong phiên | SDK không báo lỗi (ADR-E05 S22) | Giới hạn đã biết: chấm hiện trên nền trống. Dòng sai số, khoảng cách và chọn nơi vẫn dùng được |
| Đọc lại không được | `current()` trả `null` | §6 mục 8 |
| Bấm đọc lại khi máy đã tắt định vị | `serviceDisabled` | "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại." (câu có sẵn), chip hiện lại |
| Bấm đọc lại khi quyền đã bị thu hồi | `denied` | "Chưa bật được vị trí. Các phần khác vẫn dùng được." (câu có sẵn), chip hiện lại |
| Gợi ý lỗi | như TASK-191 §7 | `StateView` có Thử lại nằm dưới bản đồ; bản đồ giữ nguyên |

Không có mã lỗi máy chủ mới.

## 8. NFR liên quan

- NFR-02: toạ độ, sai số không vào log, `toString()`, báo lỗi. Không gửi toạ độ cho Vietmap, nhưng Vietmap nhận yêu cầu ô bản đồ quanh chỗ đứng nên suy ra được khu vực. Ở mức phóng 16,5 khung bản đồ rộng khoảng 270 × 120 m, một ô rộng khoảng 600 m, nhỏ hơn ngưỡng 3 km² của Google Play, nên tính là **vị trí chính xác** (ADR-E05 S29).
- NFR-06: không thêm lần xin quyền nào; chỉ tải bản đồ khi người dùng đã cho vị trí.
- NFR-10, NFR-11: theo §4.
- Hạn mức Vietmap (ADR-E05 S23, S28): đo ở SP-70.

## 9. Acceptance Criteria (EARS)

- **AC-T225-1** — WHEN app có toạ độ ở bước chọn nơi, THE SYSTEM SHALL hiện bản đồ nhỏ có chấm ở toạ độ đó và ghi sai số khi máy có báo.
- **AC-T225-2** — WHILE chỉ được cấp vị trí gần đúng, THE SYSTEM SHALL thu nhỏ bản đồ để thấy trọn vòng sai số và giữ dòng báo của AC-T191-5.
- **AC-T225-3** — WHEN người dùng bấm "Đọc lại vị trí", THE SYSTEM SHALL đọc vị trí một lần và giữ danh sách đang hiện cho tới khi có kết quả.
- **AC-T225-4** — IF người dùng chưa cho hoặc đã ngừng dùng vị trí, THEN THE SYSTEM SHALL không dựng bản đồ và không gọi Vietmap.
- **AC-T225-5** — IF bản đồ không tải được, THEN THE SYSTEM SHALL vẫn cho xem khoảng cách và chọn nơi.
- **AC-T225-6** — THE SYSTEM SHALL dựng bản đồ không quá một lần cho mỗi lần mở bước chọn nơi, trừ khi người dùng bấm "Thử lại" hoặc vị trí mất rồi có lại.
- **AC-T225-7** — THE SYSTEM SHALL không gửi toạ độ, sai số cho Vietmap, không gửi sai số cho máy chủ và không ghi chúng vào log.

## 10. Test Cases

Bản đồ trong test thay bằng `RecordingAppMap` (có sẵn). Vĩ độ 16,0544 trừ khi ghi khác.

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T225-1 | seam | Plugin trả `accuracy = 12.026`, `hasAccuracy = true`; ca khác `hasAccuracy = false` | `accuracyMeters` là 12.026; là `null` |
| TC-T225-2 | seam | `GeoPoint(16.05, 108.2, accuracyMeters: 12).toString()` | Không có số nào |
| TC-T225-3 | unit | Mét trên 1dp ở vĩ độ 16,0544, phóng 16,5; vĩ độ 0, phóng 0 | 0,8116 (±0,001); 78271,5 (±1) |
| TC-T225-4 | unit | Mức phóng và bán kính vòng với sai số 12; 40; 100; 2000 m; `null` | 16,50 và 24dp; 16,50 và 49,3dp; 15,41 và 58dp; 11,09 và 58dp; 16,50 và không có vòng (±0,05) |
| TC-T225-5 | widget | Có toạ độ, sai số 12 m, bản đồ nạp xong | Một lần `moveTo` tới đúng toạ độ, phóng 16,5; có chấm ở giữa khung; có "Vị trí của bạn, sai số khoảng 12 m"; `interactive` là `false`; không có ghim, tuyến |
| TC-T225-6 | widget | Sai số 11,2 m; 1.150 m; `null` | "12 m"; "1,2 km"; dòng chỉ có "Vị trí của bạn" |
| TC-T225-7 | widget | Vị trí gần đúng, sai số 2000 m | Phóng 11,09; có dòng gần đúng và nút của TASK-191; không có dòng sai số |
| TC-T225-8 | widget | Chưa cho vị trí; từ khung hình đầu tới khi xong | Không lúc nào có khung chờ hay bản đồ; `mounts` là 0; có chip "Dùng vị trí hiện tại" |
| TC-T225-9 | widget | Đã cho, đang đọc lần đầu, rồi đọc xong | Có "Đang tìm vị trí của bạn" và khung chờ gợi ý (`Skeleton`); mép trên phần gợi ý không đổi vị trí dọc khi bản đồ và dòng sai số thay khung chờ |
| TC-T225-10 | widget | Đã cho mà không đọc được | Không có bản đồ; "Chưa đọc được vị trí của bạn." và chip |
| TC-T225-11 | widget | Bấm "Đọc lại vị trí", toạ độ mới khác | Danh sách cũ còn trong lúc đọc, bấm nút lần nữa không đọc thêm; xong thì `moveTo` toạ độ mới, `mounts` vẫn là 1, gợi ý tải lại một lần |
| TC-T225-12 | widget | Bấm "Đọc lại vị trí" mà không đọc được | Bản đồ mất, như TC-T225-10; không có snackbar |
| TC-T225-13 | widget | Cuộn danh sách dài xuống cuối rồi lên; gõ "mì" rồi xoá; chọn nơi rồi quay lại | `mounts` vẫn là 1 ở cả ba |
| TC-T225-14 | widget | Luồng đã chọn nơi, từ bước 1 bấm "Tiếp" (đẩy cả bước 2 và 3); rồi quay lại bước 2 | `mounts` là 0 khi ở bước 3; là 1 sau khi quay lại |
| TC-T225-20 | widget | Đang gần đúng, sai số 2000 m; nâng lên chính xác, cùng toạ độ, sai số 12 m | Trong lúc đọc: bản đồ còn, dưới bản đồ là "Đang tìm vị trí của bạn"; xong: `moveTo` cùng toạ độ, phóng 16,5; `mounts` vẫn là 1 |
| TC-T225-21 | widget | Đọc lại, toạ độ và sai số không đổi | Không có `moveTo` thêm |
| TC-T225-22 | widget | Đang ở bước 3, app hiện lại sau 3 phút, toạ độ mới; rồi quay lại bước 2 | Chưa `moveTo` khi ở bước 3; quay lại thì `moveTo` một lần tới toạ độ mới |
| TC-T225-23 | widget | Bấm "Đọc lại vị trí" khi máy đã tắt định vị; ca khác: quyền bị thu hồi | Bản đồ mất, đúng câu của §7, có chip |
| TC-T225-24 | widget | Quá giờ nạp, bấm "Thử lại", nạp xong | Khung nền che tới khi `moveTo` xong; sau đó có chấm |
| TC-T225-25 | widget | Quyền gần đúng, máy không báo sai số | Phóng 11,09, không có vòng |
| TC-T225-27 | widget | Đọc lại không được, bấm chip, đọc được | Bản đồ hiện lại, `mounts` là 2 |
| TC-T225-28 | widget | `moveTo` ném lỗi một lần; ném lỗi hai lần | Có bản đồ và chấm; "Không tải được bản đồ.", vẫn chọn được nơi |
| TC-T225-26 | core/map | `AppMap` không truyền nhãn; truyền nhãn riêng | Nhãn cũ; nhãn riêng |
| TC-T225-15 | widget | Ngừng dùng vị trí khi bản đồ đang hiện | Bản đồ và dòng sai số mất ngay, có chip |
| TC-T225-16 | widget | Khoá bị từ chối; mất mạng | "Không tải được bản đồ."; vẫn chọn được nơi, bài mang đúng toạ độ; ca mất mạng có "Thử lại", bấm thì kiểm khoá lại |
| TC-T225-17 | widget | Trình đọc màn hình khi bản đồ chưa nạp xong, đã nạp xong, và lỗi | Không lúc nào có nhãn "Bản đồ, kéo để di chuyển"; có "Bản đồ quanh vị trí của bạn"; nút "Đọc lại vị trí" 48dp; lúc lỗi có nút "Thử lại" bấm được |
| TC-T225-18 | widget | 360×640, chữ 130%, nền tối, bản đồ lỗi | `tester.takeException()` là `null`; `AppMap.dark` là `true` |
| TC-T225-19 | data | Có vị trí kèm sai số, tải gợi ý và đăng bài | Body `location` chỉ có `lat`, `lng` như TC-T191-1 |

Test cũ của màn và luồng phải đạt mà không đổi giá trị kỳ vọng, trừ câu ở §11 A1.

SP: **SP-70** (`TEST_PLAN.md`, cùng PR spec), máy thật: chấm đúng chỗ đứng, cuộn danh sách khi ngón tay đặt lên bản đồ, và số yêu cầu Vietmap Console tăng sau 10 lần mở.

## 11. Giả định & Câu hỏi mở

**Sang chốt 31/12/2026:**
- **D1** — duyệt mockup bản đồ nhỏ ở bước 2 và cho app tải bản đồ Vietmap quanh vị trí người dùng: "duyệt mockup, soạn sửa ADR-E05 và viết phiếu đi". Mức phóng đường phố theo mockup.

**Sang duyệt cùng phiếu 31/12/2026 ("duyệt phiếu, mở cả hai PR đi"):**
- **A1 — Đổi câu giải thích trước khi xin quyền**, để người dùng biết trước về Vietmap. Câu mới: "Travel Connect dùng vị trí để gợi ý nơi gần bạn và xác nhận bạn đang ở đó. Vị trí gửi lên máy chủ lúc bạn chọn nơi và đăng bài, không được lưu lại. Bản đồ do Vietmap cung cấp nên Vietmap biết khu vực bạn đang đứng." Kéo theo đổi kỳ vọng câu này ở ca mở tấm giải thích trong `test/features/checkin/checkin_place_screen_test.dart` (hard rule #3).
- **A2 — Dùng logo và nút ghi công của SDK** thay cho dòng chữ trong mockup (§4).
- **A3 — Lúc đọc vị trí lần đầu hiện khung chờ** thay cho "Lịch trình hôm nay" như mockup. Muốn có danh sách ngay thì phải hỏi máy chủ hai lần (trước và sau khi có vị trí) và đổi kỳ vọng ít nhất 9 ca cũ ở `checkin_place_screen_test.dart`; lượt đọc trên máy thật 31/12 mất dưới 2,4 giây nên chưa đáng.

**Giả định:**
- **A4** — sai số máy báo là bán kính của vùng mà vị trí thật nằm trong đó với xác suất 68% (định nghĩa của Android), nên ghi "khoảng", không ghi "tối đa".
- **A5** — người đã cho vị trí ở RD-60 hoặc RD-47 không thấy tấm giải thích của check-in. Họ biết về Vietmap qua chính sách quyền riêng tư; dòng này phải có trước khi lên Google Play (`RELEASE-GOOGLE-PLAY.md`, cùng PR spec).
- **A6** — SDK nạp khung cả nước trước khi `moveTo`, tốn thêm vài ô. Muốn bỏ thì phải thêm vị trí ban đầu cho `AppMap`, đụng TASK-107 và TASK-165; để sau khi có số đo ở SP-70.

**Cần Sang làm, không chặn code:** xem "Per-API Limits" của Tilemap trong Vietmap Console (OQ-VM1). Bản có phiếu này chưa gửi nhóm thử khi chưa có số này: hết hạn mức thì mọi bản đồ trong app cùng lỗi.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/core/location/location_service.dart` — sửa (`accuracyMeters`)
- `lib/core/location/geolocator_location_service.dart` — sửa
- `lib/core/map/map_viewport.dart` — sửa (mét ra dp)
- `lib/core/map/location_dot.dart` — tạo mới
- `lib/core/map/app_map.dart` — sửa (tham số nhãn)
- `lib/core/design_system/tokens/app_icons.dart` — sửa (`crosshair`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `lib/features/checkin/presentation/checkin_place_screen.dart` — sửa
- `lib/features/checkin/presentation/widgets/checkin_here_map.dart` — tạo mới
- `lib/features/checkin/state/checkin_places_controller.dart` — sửa
- `test/core/location/geolocator_location_service_test.dart` — sửa (thêm ca)
- `test/core/map/map_viewport_test.dart` — sửa (thêm ca)
- `test/core/map/location_dot_test.dart` — tạo mới
- `test/core/map/app_map_test.dart` — sửa (TC-T225-26)
- `test/features/checkin/checkin_place_screen_test.dart` — sửa (gắn `RecordingAppMap`, thêm ca, §11 A1)
- `test/features/checkin/checkin_here_map_test.dart` — tạo mới
- `test/features/checkin/checkin_flow_test.dart` — sửa (gắn `RecordingAppMap`, TC-T225-14)
- `test/features/checkin/remote_checkin_repository_test.dart` — sửa (TC-T225-19)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
