# TASK-165: RD-02 Bản đồ khám phá: tìm ở khu vực này, về vị trí của tôi, xếp Gần đây

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11: quyền vị trí; 1 màn, 1 endpoint, 23 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-133-ban-do-kham-pha (4/4). TASK-133 dựng màn và ba lớp có API. TASK-134 đổi thành phố, lưu nơi, lên lịch với AI. TASK-164 bốn lớp còn lại. TASK-165 tìm ở khu vực này, vị trí của tôi
**Dependencies**: TASK-133, TASK-134, TASK-164 (blocks) — màn, tấm Đổi thành phố, hàng lớp · TASK-160 (blocks) — `LocationService`, quyền vị trí, manifest · TASK-225 (file) — widget chấm vị trí `location_dot.dart`, cùng sửa `app_map.dart` · `place-api.md` v0.6 §2.1 (contract, đã ghim, staging có)
**Parallel**: no — chờ TASK-133, 134, 164 và TASK-160; TASK-107 cùng sửa `lib/core/map/` và `test/support/recording_app_map.dart`; còn lại là ba file l10n và `app_icons.dart`, chỉ thêm dòng (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt 29/12/2026. `/task-review` độc lập 29/12: lượt hai PASS, các lỗi nhẹ còn lại đã sửa sau đó. Sang chốt giữ nút "Về vị trí của tôi" (§11 Q1). Chưa code được tới khi TASK-160 merge (journal `travel-connect/docs/progress/journal/2026-12-29-rd-02-ban-do-kham-pha.md`)

## 1. Mục đích & Phạm vi

Người dùng kéo bản đồ đi chỗ khác rồi tìm lại ngay ở vùng đang xem, và đưa bản đồ về chỗ mình đang đứng. Quyền vị trí chỉ hỏi khi bấm; từ chối thì bản đồ vẫn dùng bình thường.

**Trong phạm vi:** khung 02k; nút "Tìm ở khu vực này"; nút "Về vị trí của tôi" và chấm vị trí; chip "Phổ biến", "Gần đây"; dòng "Gần bạn" trong tấm Đổi thành phố.

**Ngoài phạm vi:** gửi vị trí hoặc khung nhìn cho máy chủ · vị trí nền · vị trí chính xác (`ACCESS_FINE_LOCATION`, TASK-035) · tự đổi thành phố theo vị trí (cần `destinations/nearest`, CR-018).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-66: AC-KP-66.1, AC-KP-66.2 |
| FEATURE-LIST v1.6 | F-66 (Could, Cần CR) |
| User flow | UF-11, R-09.1, M05 |
| NFR | NFR-02, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-AP-04 mục 1, 4, 7, 8 · ADR-E05 |
| Design | `rd-02-ban-do-kham-pha.md` (RD-02e, 02j, 02k); prototype `man-02.js` |
| Contract CONSUME | `place-api.md` v0.6 §2.1 (`offset`, `pagination.total`) |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-31 thêm bước kéo bản đồ, tìm lại, cho và không cho vị trí |
| **Chain** | CH-133: TASK-133 → TASK-134 → TASK-164 → **TASK-165** (phiếu này) |

## 3. Yêu cầu chức năng

- **FR-T165-1 — Biết bản đồ đã bị kéo.** `AppMap` thêm `onUserMoved` (gọi khi người dùng kéo hoặc phóng xong, không gọi khi app tự dời). SDK không báo cho Dart biết ai dời bản đồ, nên seam tự phân biệt bằng lớp Dart thuần `CameraGestureTracker`: `Listener` quanh bản đồ báo ngón tay chạm và di, `_move()` báo app bắt đầu và xong, `onCameraIdle` chốt; là người dùng khi ngón tay có di trong lượt đó (kể cả khi app đang lướt dở), hoặc khi có chạm và khung nhìn đổi mà `_move()` không chạy (chạm đúp để phóng). App bắt đầu dời mà không còn ngón tay nào trên màn thì xoá dấu của lượt trước. `AppMap` cũng thêm `AppMapController.visibleBounds(insets)`, trả khung không bị che (đổi hai góc bằng `toLatLng`). Tâm dời quá một phần tư bề rộng khung, hoặc bề rộng khung đổi quá 30% so với lần canh cuối, thì hiện nút "Tìm ở khu vực này". Sau khi app lướt tới vị trí của tôi cũng so ngưỡng này. Đổi lớp hoặc đổi thành phố thì ẩn nút. Nút chỉ có ở lớp Đề xuất, Tham quan, Ăn uống.
- **FR-T165-2 — Tìm ở khu vực này.** Bấm thì tải nốt các trang còn lại của loại nơi đang xem (`limit = 50`, tối đa 300 nơi mỗi loại), rồi ghim và tấm chỉ còn nơi nằm trong khung; bản đồ đứng yên. Lớp Đề xuất tải hai loại song song, rồi chọn lại 4 nơi tham quan và 2 quán đứng đầu trong khung. Báo "Đã tìm lại trong khu vực đang xem.", nút ẩn. Đổi lớp hoặc thành phố thì bỏ lọc.
- **FR-T165-3 — Về vị trí của tôi.** Gọi `check()` trước. `denied`, `deniedForever` thì hiện hộp 02k; "Cho phép" gọi `request()`. `serviceDisabled` thì hiện thẳng câu của §7, không hỏi quyền. `granted` thì không hỏi, gọi `current(precision: low)`, lướt tới bằng `ensureVisible` (giữ mức phóng), có chấm vị trí. Nút ẩn khi tấm dưới mở rộng.
- **FR-T165-4 — Từ chối và không lấy được.** "Để sau" hoặc `denied`: snackbar "Bản đồ vẫn dùng được khi không bật vị trí." `deniedForever`: thêm nút "Mở Cài đặt" trong snackbar, gọi `openAppSettings()`. `serviceDisabled` hoặc `current()` trả `null`: snackbar của §7.
- **FR-T165-5 — Phổ biến, Gần đây.** Lớp Tham quan, Ăn uống có hai chip. "Phổ biến" là mặc định. "Gần đây" xếp theo khoảng cách chim bay từ vị trí; chưa có vị trí mà `check()` là `granted` thì gọi `current(precision: low)` rồi xếp. Chưa có quyền thì không hỏi, giữ thứ tự "Phổ biến" và báo "Bật vị trí để xếp nơi gần trước."
- **FR-T165-6 — Gần bạn.** Dòng "Gần bạn" ở tấm Đổi thành phố: phụ đề "Khám phá quanh vị trí của bạn" khi đã có quyền, "Cần cho phép dùng vị trí" khi chưa. Chạm thì đóng tấm và làm như FR-T165-3; thành phố đang chọn không đổi.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Hộp 02k | "Dùng vị trí của bạn?" và câu giải thích của page spec; "Để sau", "Cho phép" |
| Đang tìm lại | Nút "Tìm ở khu vực này" có vòng chờ, khoá bấm; ghim cũ giữ nguyên |
| Vùng không có nơi nào (rỗng) | "Không có {nơi tham quan\|quán ăn} nào trong khu vực này." (lớp Đề xuất dùng "nơi tham quan") và nút "Xem cả thành phố" (bỏ lọc, canh lại) |
| Tìm lại lỗi, mất mạng | Giữ ghim và nút, snackbar lỗi; bấm lại để thử lại |
| Đang lấy vị trí | Nút vị trí có vòng chờ, tối đa 10 giây (giới hạn của TASK-160) |

Chấm vị trí đọc "Bạn đang ở đây", không nhận chạm. Vùng chạm ≥ 48dp, chữ 130% không tràn.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/place/destinations/{destinationId}/places` như TASK-133 §5, dùng `offset` 50, 100… và `total` mà `fetchPlaces` của TASK-133 đã có. Không endpoint nào nhận toạ độ hay khung nhìn.

Seam vị trí theo TASK-160: `check()`, `request()`, `current(precision:)`, `openAppSettings()`.

## 5b. Data model & Migration

n/a: vị trí chỉ ở bộ nhớ của màn, đóng màn là mất; không lưu, không đưa vào provider sống lâu.

## 6. Quy tắc nghiệp vụ & Biên

1. Chỉ gọi `request()` sau khi người dùng bấm "Cho phép" (NFR-06). Mở màn chỉ gọi `check()`.
2. Toạ độ người dùng và khung nhìn không vào log, thông báo lỗi, `toString()` hay lời gọi máy chủ (NFR-02).
3. Nơi không có toạ độ không có trong kết quả tìm ở khu vực này. Khi xếp "Gần đây", nơi đó ở cuối.
4. Chỉ có quyền gần đúng nên chấm vị trí và "Gần đây" có thể lệch vài km; không hiện con số khoảng cách.
5. Vị trí ở xa thành phố đang xem: bản đồ vẫn tới chỗ đứng, ghim giữ theo thành phố, nút "Tìm ở khu vực này" hiện vì đã vượt ngưỡng; người dùng bấm "Tìm ở khu vực này" thì gặp trạng thái rỗng.
6. Đang tải nốt mà đổi lớp hoặc thành phố thì bỏ kết quả.
7. Người dùng "Ngừng dùng vị trí" ở RD-47 rồi quay lại: màn nghe `locationConsentProvider` và gọi lại `check()` khi app trở lại trước mặt; không còn `granted` thì bỏ vị trí khỏi bộ nhớ, chấm mất, "Gần đây" về "Phổ biến".
8. Chấm vị trí vẽ cả khi lớp không có ghim nào (`PinLayer` hiện bỏ qua bước chiếu khi danh sách ghim rỗng).

## 7. Xử lý lỗi

| Tình huống | Mã | UX |
|---|---|---|
| Từ chối quyền | `denied` | "Bản đồ vẫn dùng được khi không bật vị trí." |
| Từ chối hẳn | `deniedForever` | Câu trên, kèm "Mở Cài đặt" |
| Định vị của máy tắt | `serviceDisabled` | "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại." (hằng của TASK-160) |
| Không lấy được vị trí | `null` | "Chưa lấy được vị trí. Hãy thử lại." |
| Tải trang tiếp lỗi | `PLACE_DESTINATION_NOT_FOUND` (404, "Không tìm thấy điểm đến." · "Destination not found."), `PLACE_QUERY_INVALID` (422, "Điều kiện tìm kiếm chưa hợp lệ." · "Invalid search parameters."), mất mạng | Snackbar, giữ ghim và nút |

## 8. NFR liên quan

- NFR-02: không lưu, không log, không gửi vị trí tới máy chủ của app. **Vietmap** nhận yêu cầu ô bản đồ của vùng đang hiện, nên khi bản đồ lướt tới chỗ người dùng thì Vietmap suy ra được vùng họ đang đứng (§11 A6). NFR-06: xin quyền đúng lúc bấm, kèm lý do. NFR-10, NFR-11: trạng thái, vùng chạm, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T165-1** — WHEN người dùng kéo bản đồ đi xa, THE SYSTEM SHALL hiện nút "Tìm ở khu vực này"; WHEN bấm nút và tải xong, THE SYSTEM SHALL chỉ hiện nơi trong khung và báo "Đã tìm lại trong khu vực đang xem."
- **AC-T165-2** — WHEN người dùng bấm "Về vị trí của tôi" mà chưa cho quyền, THE SYSTEM SHALL giải thích lý do trước khi mở hộp quyền của hệ điều hành.
- **AC-T165-3** — IF người dùng từ chối vị trí, THEN THE SYSTEM SHALL báo "Bản đồ vẫn dùng được khi không bật vị trí." và giữ nguyên bản đồ.
- **AC-T165-4** — THE SYSTEM SHALL không gửi vị trí người dùng hoặc khung nhìn tới máy chủ của app và không ghi chúng vào log.
- **AC-T165-5** — WHEN người dùng chọn "Gần đây" và app đã có vị trí, THE SYSTEM SHALL xếp nơi gần trước.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T165-1 | domain | Tâm dời 10%, 30% bề rộng; bề rộng đổi 20%, 40% | Không, có; không, có |
| TC-T165-2 | domain | Lọc theo khung; nơi không toạ độ | Chỉ nơi trong khung; nơi không toạ độ bị loại |
| TC-T165-3 | domain | Xếp Gần đây: 1 km, 3 km, không toạ độ; không có vị trí | Đúng thứ tự, thiếu ở cuối; như Phổ biến |
| TC-T165-4 | core/map | `CameraGestureTracker`: app tự dời rồi đứng yên; ngón tay di rồi đứng yên; ngón tay di khi app đang lướt; chạm đúp làm khung nhìn đổi; chỉ chạm, khung nhìn không đổi; ngón tay di rất ngắn mà bản đồ không dời, rồi app `fitAll` | Không; có, một lần; có; có; không; không |
| TC-T165-5 | widget | Kéo xa, bấm nút, `total` 120 | Gọi `offset` 50 và 100; ghim trong khung; snackbar; nút ẩn; không có `fitAll` mới. Lớp Đề xuất: tối đa 6 ghim, đều trong khung |
| TC-T165-6 | widget | `total` 1000 | Dừng ở 300 nơi |
| TC-T165-7 | widget | Tải trang hai lỗi | Ghim cũ còn, nút còn, có snackbar |
| TC-T165-8 | widget | Khung không có nơi nào, bấm "Xem cả thành phố" | Câu rỗng; rồi đủ ghim và `fitAll` |
| TC-T165-9 | widget | Mở màn chưa có quyền; bấm nút vị trí; "Để sau" | `request()` không được gọi; snackbar đúng câu |
| TC-T165-10 | widget | "Cho phép" với `granted`, `denied`, `deniedForever`, `serviceDisabled`; `current()` null | Lướt tới, có chấm "Bạn đang ở đây" không nhận chạm; bốn câu đúng §7 |
| TC-T165-16 | widget | `check()` là `serviceDisabled` khi bấm nút vị trí | Câu của §7, không có hộp 02k |
| TC-T165-17 | widget | Chip "Gần đây": có quyền; chưa có quyền | `current(low)` được gọi, thẻ gần đứng đầu; giữ thứ tự, có câu báo, `request()` không được gọi |
| TC-T165-18 | widget | Đang có chấm, cờ vị trí tắt; ca khác: `check()` thành `denied` rồi app trở lại trước mặt | Chấm mất, "Gần đây" về "Phổ biến" |
| TC-T165-19 | widget | Vị trí cách thành phố 50 km, lớp không có ghim | Nút "Tìm ở khu vực này" hiện; chấm vẫn được vẽ |
| TC-T165-11 | widget | Đã có quyền, bấm nút | Không có hộp 02k, `current` nhận `low` |
| TC-T165-12 | widget | "Gần bạn" khi có và chưa có quyền | Hai phụ đề đúng; thành phố không đổi |
| TC-T165-13 | widget | Tấm dưới mở rộng | Nút vị trí ẩn |
| TC-T165-14 | widget | Ghi lại mọi lời gọi máy chủ sau khi có vị trí (16.05, 108.2) | Không đường dẫn, query nào chứa toạ độ |
| TC-T165-15 | widget | Đổi lớp khi đang tải nốt | Kết quả cũ bị bỏ, không có snackbar |

Smoke: SP-31 trên máy thật Android 13+, thêm bước kéo bản đồ khi nó đang lướt (SDK thật, test giả không phủ). Ảnh khung 02k đặt cạnh export trong PR.

## 11. Giả định & Câu hỏi mở

- A1: staging chưa có tìm theo khung (`discover-map.md` §2.1), nên app tải hết nơi của thành phố rồi lọc trên máy. Vùng ngoài thành phố đang chọn sẽ rỗng. Có route thì đổi ở repository.
- A2: trần 300 nơi lấy theo trần của `discover-map.md` §1.2; số nơi thật mỗi thành phố chưa đo.
- A3: ngưỡng 25% và 30% ở FR-T165-1 là suy luận, chỉnh sau khi thử máy thật.
- A4: chữ mới ở §4 và §7 ("Không có … nào trong khu vực này.", "Xem cả thành phố", "Chưa lấy được vị trí. Hãy thử lại.", "Bật vị trí để xếp nơi gần trước."): đã chốt khi Sang duyệt phiếu 29/12/2026.
- A5: page spec cho "Gần bạn" đổi sang thành phố gần nhất. Việc đó cần `destinations/nearest` (CR-018, chưa ký), nên phiếu này chỉ dời bản đồ.
- A6: ADR-AP-04 cho dùng vị trí ở RD-60 và RD-66. Phiếu này là chỗ dùng thứ ba, cùng seam, cùng quyền.
- A7 (thêm 31/12/2026): TASK-225 tạo widget chấm vị trí `lib/core/map/location_dot.dart` và làm trước. `PinLayer` của phiếu này dùng lại widget đó, không vẽ vòng sai số.
- **Q1, Sang chốt 29/12/2026 "giữ nút vị trí":** bản đồ lướt tới chỗ người dùng thì Vietmap biết vùng họ đang đứng qua các ô bản đồ được tải. Giữ nút vì AC-KP-66.2 yêu cầu "gần bạn". ADR-AP-04 (`architecture.md` §6) và dòng Data safety ở `RELEASE-GOOGLE-PLAY.md` đã sửa trong cùng PR spec. Bản có phiếu này chưa lên track production tới khi khai xong trên Play Console.

## 12. Files to Create/Modify

- `lib/core/map/map_types.dart` — sửa (`MapBounds`)
- `lib/core/map/app_map.dart` — sửa (`onUserMoved`, `visibleBounds`, chấm vị trí)
- `lib/core/map/camera_gesture_tracker.dart` — tạo mới
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/core/map/pin_layer.dart` — sửa (chấm vị trí)
- `lib/features/explore_map/domain/explore_area.dart` — tạo mới
- `lib/features/explore_map/state/explore_map_controller.dart` — sửa
- `lib/features/explore_map/presentation/explore_map_screen.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_city_sheet.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_location_dialog.dart` — tạo mới
- `lib/core/design_system/tokens/app_icons.dart` — sửa (`crosshair`, `trendUp`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/recording_app_map.dart` — sửa
- `test/core/map/app_map_test.dart` — sửa (thêm ca)
- `test/features/explore_map/explore_area_test.dart` — tạo mới
- `test/core/map/camera_gesture_tracker_test.dart` — tạo mới
- `test/features/explore_map/explore_map_screen_test.dart` — sửa (gắn `FakeLocationService`)
- `test/features/explore_map/explore_layers_test.dart` — sửa (gắn `FakeLocationService`)
- `test/features/explore_map/explore_city_sheet_test.dart` — sửa (gắn `FakeLocationService`)
- `test/features/explore_map/explore_map_location_test.dart` — tạo mới

## Kết quả `task-collision.sh`

`bash .claude/skills/_shared/task-collision.sh "Hoàn thiện"` chạy 29/12/2026 trên các phiếu cùng nhóm chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (`b1f3fb75`), chia ba phần rồi gộp; trích các dòng có TASK-165. TASK-163 (nhánh riêng, nhóm việc khác) đối chiếu §12 bằng tay: không đụng.

- `lib/core/l10n/gen/app_localizations_vi.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164
- `lib/core/l10n/gen/app_localizations.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164
- `lib/core/l10n/arb/app_vi.arb` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-164
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` → TASK-133, TASK-134, TASK-164
- `lib/features/explore_map/presentation/explore_map_screen.dart` → TASK-133, TASK-134, TASK-164
- `lib/features/explore_map/state/explore_map_controller.dart` → TASK-133, TASK-134, TASK-164
- `lib/features/explore_map/presentation/widgets/explore_city_sheet.dart` → TASK-134
- `test/features/explore_map/explore_map_screen_test.dart` → TASK-133, TASK-134
- `lib/core/design_system/tokens/app_icons.dart` → TASK-134, TASK-135, TASK-138
- `test/features/explore_map/explore_city_sheet_test.dart` → TASK-134
- `test/features/explore_map/explore_layers_test.dart` → TASK-164
- `lib/core/map/map_types.dart` → TASK-107, TASK-133
- `lib/core/map/app_map.dart` → TASK-107, TASK-133
- `test/support/recording_app_map.dart` → TASK-107
- `lib/core/map/vietmap_app_map.dart` → TASK-107
- `test/core/map/app_map_test.dart` → TASK-107
- `lib/core/map/pin_layer.dart` → TASK-133
