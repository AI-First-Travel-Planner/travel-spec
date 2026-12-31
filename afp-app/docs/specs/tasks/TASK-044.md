# TASK-044: RD-15 — Nhìn lại chuyến đi: tuỳ chọn phim và xuất video trên máy

**Complexity**: M (công ~8h: bớt ffmpeg, PNG, `gal`, nghĩa vụ giấy phép; phần Kotlin và dựng khung đã chạy được ở bản đo thử; quy trình cỡ L theo rule 11: mã Android, `AndroidManifest.xml`, quyền máy, tệp tạm trên máy) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-043-nhin-lai-chuyen-di (2/2) — TASK-043 phim trên bản đồ, trạng thái rỗng → **TASK-044 tuỳ chọn phim, xuất video**
**Dependencies**: TASK-043 (blocks) — dùng `RecapScreen`, `buildFilmTimeline(dayNumber:)`, `frameAt`, lớp phim `film_frame.dart`, `MapViewport` · TASK-041 (blocks), đã vào `main`: `FileExportService.share` · các phiếu ở dòng Parallel (file): phiếu làm sau rebase
**Parallel**: no — đụng các phiếu cùng nhóm việc chưa có commit `feat` trên `main` ngày 30/12 (`task-collision.sh "Hoàn thiện" TASK-044`): `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 094, 107, 162, 164, 165 · `lib/core/l10n/gen/app_localizations.dart` với TASK-035, 036, 037, 038, 039, 043, 094, 107, 162, 164, 165 · `lib/core/l10n/arb/app_vi.arb` với TASK-035, 036, 037, 038, 039, 043, 094, 107, 162, 164, 165 · `lib/core/design_system/tokens/app_icons.dart` với TASK-043, 165 · `android/app/src/main/AndroidManifest.xml` với TASK-035 · `scripts/ci/check-android.sh` với TASK-035 · `lib/core/map/app_map.dart` với TASK-043, 107, 165 · `test/support/recording_app_map.dart` với TASK-043, 107, 165 · `lib/core/map/vietmap_app_map.dart` với TASK-043, 107, 165 · `lib/core/export/file_export_service.dart` với TASK-037, 042 · `lib/features/trip_recap/presentation/recap_screen.dart` với TASK-043
**Trạng thái**: viết lại 30/12/2026. Sang chốt 30/12/2026: "dùng MediaCodec cho TASK-044, làm tiếp luôn" (đường 4 ở §11 Q1 bản 22/12). Đã đo thử trên máy ảo cùng ngày (§8). Không thêm package. Chỗ đổi so với AC, TC cũ liệt kê ở §11.

> ⟨Δ 31/12⟩ TASK-222 thay ba mức tốc độ (FR-T044-3, AC-1) và cách dựng nền (FR-T044-2); TASK-223, 224 thay nội dung video (AC-3, AC-8, §6, TC-12): nay có địa chỉ, phương tiện, quãng đường, ảnh, tên và ảnh đại diện của mình. Sang chốt 31/12/2026.

## 1. Mục đích & Phạm vi

- Nút "Tuỳ chọn phim" ở thanh trên và tấm RD-15e: tốc độ (Chậm, Vừa, Nhanh), xem cả chuyến hoặc một ngày.
- Nút "Xuất video" ở chân màn và tấm RD-15f: khung dọc 9:16 hoặc vuông 1:1, câu nói rõ video gồm gì, nút "Tạo video".
- Dựng MP4 trên máy (AC-CD-51.3, R-10.3, NFR-04), có tiến trình, huỷ được (RD-15g).
- Lưu vào Thư viện ảnh, mở bảng chia sẻ của điện thoại (RD-15h).
- Kênh Kotlin mã hoá H.264 bằng `MediaCodec`, đóng gói bằng `MediaMuxer`, lưu bằng `MediaStore`.

**Ngoài phạm vi:** gửi video lên máy chủ, đăng lên Khám phá (R-10.3) · nhạc nền, chữ chạy, logo app trong video (design không có) · phim của chuyến người khác (RD-10).

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 (`docs/rd-spec/FEATURE-LIST.md`) | Could · Cần CR (TASK-043 §11 Q1) |
| PRD | FR-CD-51 (`docs/rd-spec/PRD.md`): chọn ngày, tốc độ, video dọc hoặc vuông; AC-CD-51.3 | |
| Userflow | UF-10 · R-10.3 | |
| NFR | NFR-04 (dựng trên máy) · rule 04 (xin quyền đúng lúc, từ chối thì phần khác vẫn chạy) | |
| ADR | ADR-E05 S8, S24 (ghi công), S21 (quyền) · ADR-E10 mục Kiểm manifest, sửa 30/12/2026 (cho phép `WRITE_EXTERNAL_STORAGE` với `maxSdkVersion="28"` ở bản có TASK-044) · `docs/rd-spec/TECH-ARCHITECTURE.md` §3.2 ("ghép phim nhìn lại bằng `MediaCodec` qua platform channel") | ADR-AP-05 (`architecture.md`), thêm cùng lượt spec này. Spike mà `TECH-ARCHITECTURE.md` đòi trước khi làm RD-15: đã chạy, số ở §8 |
| Contract | Không có API | Dữ liệu phim lấy từ TASK-043 |
| Design | `specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` (khung RD-15e → 15h) · export `rd-15-nhin-lai-chuyen-di@states.png` · prototype `spikes/design/man-15.js` | `MASTER.md`: `BottomSheet`, `ChipGroup`, `Button`, `Snackbar` |
| Consumer | `afp-app` | |
| Chain | TASK-043: dữ liệu, dòng thời gian, phim, rỗng, lối vào. TASK-044: tuỳ chọn, xuất video | |

## 3. Yêu cầu chức năng

- **FR-T044-1 — Kênh `vn.travelconnect.app/video` (Kotlin) và seam `lib/core/video/video_exporter.dart`.** `VideoExporter` (file Dart duy nhất gọi kênh):
  - `canSave()` → `bool`, chỉ đọc trạng thái: Android 10 trở lên luôn `true`; Android 8, 9 là đã có `WRITE_EXTERNAL_STORAGE` chưa. `requestSavePermission()` → `bool` mở hộp quyền của hệ thống, chỉ gọi sau tấm giải thích.
  - `start({width, height, fps})` mở `MediaCodec` H.264 (`video/avc`, `COLOR_FormatYUV420Flexible`) và `MediaMuxer` ghi vào thư mục tạm của app.
  - `addFrame(Uint8List rgba)` đổi sang YUV, đưa vào bộ mã hoá, trả về khi khung đã nhận. Mốc thời gian là `số khung ÷ fps`.
  - `finish(fileName)` đóng tệp, đổi tên tệp tạm thành đúng `Nhin-lai-{thành phố}.mp4` (người nhận chia sẻ thấy tên này), chép vào `MediaStore` (`Movies/`), trả **đường dẫn** tệp tạm để chia sẻ, không đưa cả MP4 qua kênh. Chép dở thì xoá luôn mục vừa tạo trong `MediaStore`. `cancel()` dừng và xoá tệp tạm.
  - Mã hoá chạy ở luồng nền của Android. Mọi lỗi về `Failure`, không throw qua lớp.
  - `AndroidManifest.xml`: `WRITE_EXTERNAL_STORAGE` với `maxSdkVersion="28"`. `scripts/ci/check-android.sh`: cho phép đúng quyền này và bắt buộc có `maxSdkVersion="28"`.
- **FR-T044-2 — Chụp nền bản đồ qua seam.** `AppMapController.capture(center, zoom)` → `MapSnapshot { jpeg, viewport }`: đặt camera, chờ bản đồ đứng yên (tối đa 2 giây) thêm 100 ms cho khung cuối lên hình, rồi chụp cả vùng bản đồ (`skipIfUnchanged: false`). `viewport` là `MapViewport` của ảnh, kích thước dp thật của vùng bản đồ, để nơi dùng tính đúng vị trí trên mọi máy.
  - Lúc dựng video, màn gắn **một bản đồ riêng** rộng gấp rưỡi khung hình, nằm dưới lớp che. Camera của bản đồ người dùng đang xem không bị dời, nên huỷ, lỗi hay xong thì phim trên màn giữ nguyên chỗ.
  - `AppMap` không báo ra ngoài khi nạp lỗi, nên lượt dựng chờ bản đồ riêng sẵn sàng tối đa 20 giây (hơn giờ chờ 15 giây của `AppMap`); quá thì báo lỗi như dòng "Chụp bản đồ lỗi" ở §7.
  - Một ảnh dùng cho nhiều khung: khung sau vẽ lại ảnh đã dịch và phóng theo camera, chụp ảnh mới khi ảnh cũ không còn phủ hết khung hoặc lệch quá khoảng nửa mức phóng.
- **FR-T044-3 — Tấm "Tuỳ chọn phim" (RD-15e).** Nút ở thanh trên, ẩn khi rỗng. Mở tấm thì phim dừng. "Tốc độ": "Chậm" (×0,6), "Vừa" (×1, mặc định), "Nhanh" (×1,6); đổi thì thời điểm phim giữ nguyên. "Xem": "Cả chuyến", "Ngày {n}" theo các ngày có nơi định vị được; đổi thì phim dựng lại, về đầu, dừng, đóng tấm. Rời màn là về mặc định.
- **FR-T044-4 — Tấm "Xuất video" (RD-15f).** Nút chính ở chân màn, ẩn khi rỗng, khoá khi bản đồ nền chưa sẵn sàng. Chạm thì phim dừng. Dòng phụ "{độ dài} · {Cả chuyến | Ngày n}", độ dài = `T ÷ tốc độ`. "Khung hình": "Dọc 9:16" (mặc định), "Vuông 1:1". Câu nội dung và nút "Tạo video" đúng chữ design.
- **FR-T044-5 — Dựng video (RD-15g).** Xin quyền lưu lúc này; từ chối thì không dựng, tấm vẫn mở. Android 8, 9: hiện tấm giải thích trước hộp quyền của hệ thống (rule 04; chữ ở §11 A4). Với mỗi khung `k` từ 0, thời điểm phim `k ÷ 24 × tốc độ` tới `T`: vẽ nền, lớp phim, thẻ và dòng ghi công ngoài màn hình ở khung 360×640 dp hoặc 360×360 dp, lấy điểm ảnh RGBA gấp đôi (720×1280, 720×720), đưa cho `addFrame`. Controller nhận hàm dựng khung từ ngoài vào, không import presentation. Tiến độ theo số khung. "Huỷ" hoặc nút quay lại của hệ thống: dừng, xoá tệp tạm, đóng tấm, "Đã huỷ tạo video.".
- **FR-T044-6 — Đã tạo video (RD-15h).** "Đã lưu "Nhin-lai-{thành phố}.mp4" vào Thư viện ảnh.", "Chia sẻ" (`FileExportService.shareFile(path, mimeType)`, hàm mới nhận đường dẫn, rồi snackbar "Đã mở bảng chia sẻ của điện thoại."), "Xong".

## 4. Giao diện & Trạng thái

Màn: RD-15, khung RD-15e, 15f, 15g, 15h. Token theo `MASTER.md`.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Tuỳ chọn phim (RD-15e) | Chạm icon "Tuỳ chọn phim" | Chip đang chọn có `selected` | Chọn tốc độ, chọn ngày |
| Xuất video (RD-15f) | Chạm "Xuất video" | Dòng phụ độ dài và phạm vi | Chọn khung, "Tạo video" |
| Đang xin quyền | Android 8, 9, lần đầu | Tấm giải thích (§11 A4), rồi hộp quyền của hệ thống | Tiếp tục · Để sau; Cho phép · Từ chối |
| Đang tạo video (RD-15g) | Đang dựng | Thanh tiến độ, "{p}%", "Giữ ứng dụng mở trong lúc tạo, khoảng {độ dài}." | "Huỷ" |
| Đã tạo video (RD-15h) | Lưu xong | Icon tích, tên tệp | "Chia sẻ" · "Xong" |
| Đã huỷ | Chạm "Huỷ" | Snackbar "Đã huỷ tạo video." | Không |
| Lỗi tạo hoặc lưu | Seam trả `Err` | Snackbar `l.stateErrorMessage` | "Xuất video" lại |
| Từ chối quyền | Người dùng từ chối | Snackbar §11 A4, tấm "Xuất video" vẫn mở | Phim vẫn xem được |

Đang tải, rỗng, lỗi tải, mất mạng của màn: ở TASK-043. Tấm "Đang tạo video" không đóng bằng vuốt hay chạm nền.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. Dữ liệu là `RecapFilm` của TASK-043. Nền bản đồ do SDK tải như khi xem phim; video không rời máy trừ khi người dùng tự chọn ứng dụng trong bảng chia sẻ.

## 5b. Data model & Migration

n/a. Không có CSDL. Tệp MP4 tạm nằm trong thư mục tạm của app, xoá khi huỷ, lỗi, rời màn; xong thì giữ tới lúc rời màn để chia sẻ. Mở lượt mới thì xoá tệp sót của lượt trước.

## 6. Quy tắc nghiệp vụ & Biên

- **Dựng trên máy** (R-10.3, NFR-04): không gửi khung, video, toạ độ đi đâu.
- **Nội dung video:** chỉ bản đồ, ngày và thành phố, tên các nơi, giờ đến, dòng ghi công. Không có địa chỉ, phương tiện, quãng đường, chi phí, người đi cùng, thanh điều khiển; lúc đang đi vẫn có nhãn "Đang đến", dưới chân La Cà là ghim chứ không phải biểu tượng phương tiện.
- **Ghi công:** ảnh chụp không kèm logo của SDK, nên mỗi khung có dòng chữ nhỏ ghi nguồn bản đồ (ADR-E05 S8, S24; chữ ở §11 A3).
- **Tên tệp:** `Nhin-lai-{thành phố}.mp4`; thành phố của ngày đầu trong phạm vi đang xem, không có thì tên chuyến, không có nữa thì `Nhin-lai.mp4`; bỏ dấu (gồm đ → d), ký tự khác chữ và số thành `-`, gộp `-` liền nhau. Trùng tên thì hệ thống tự thêm hậu tố, câu RD-15h hiện tên gốc.
- **Quyền:** chỉ xin lúc chạm "Tạo video". Không xin quyền đọc ảnh, vị trí.
- **App về nền khi đang dựng:** Flutter ngừng vẽ nên lượt dựng tạm dừng, quay lại thì chạy tiếp. Bị ẩn đúng lúc đang chụp nền thì bỏ ảnh đó, quay lại chụp lại. Hệ thống tắt app thì mất lượt dựng, tệp tạm được xoá ở lượt sau.
- **Màn hình luôn sáng** trong lúc dựng (`FLAG_KEEP_SCREEN_ON`, không cần quyền), xong, huỷ hay lỗi thì trả như cũ.
- **Đang lưu vào Thư viện ảnh** (đã dựng xong mọi khung): khoá nút "Huỷ", vì tệp đã hoặc sắp nằm trong Thư viện ảnh.
- **Một lượt mỗi lần.** Rời màn khi đang dựng là huỷ, không snackbar.
- **Bản đồ vẽ chậm hoặc mất mạng giữa chừng:** quá 2 giây thì chụp nền đang có, không dừng cả video; nền có thể thiếu chi tiết ở đoạn đó.
- **Hạn mức ô bản đồ** (ADR-E05 S23): dựng video dùng lại ô đã lưu đệm lúc xem phim, chỉ tải thêm phần rìa.
- **Số khung** = `ceil(T ÷ tốc độ × 24)`.
- **Không log** đường dẫn, tên tệp, toạ độ.

## 7. Xử lý lỗi

Không có mã lỗi máy chủ. Lỗi cục bộ về `Failure`:

| Điều kiện | Nguồn | App hiển thị |
|---|---|---|
| Từ chối quyền lưu | `requestSavePermission` | Snackbar §11 A4; không dựng |
| Máy không mở được bộ mã hoá, lỗi mã hoá, hết chỗ trống | `start`, `addFrame`, `finish` | Snackbar `l.stateErrorMessage`; xoá tệp tạm |
| Bản đồ riêng không sẵn sàng sau 20 giây, chụp bản đồ lỗi | `AppMap`, `capture` | Như trên |
| Người dùng huỷ | | Snackbar "Đã huỷ tạo video." |
| Chia sẻ lỗi | `FileExportService` | Snackbar `l.stateErrorMessage`; tấm RD-15h vẫn mở |

## 8. NFR liên quan

- NFR-04 / R-10.3: dựng trên máy.
- **Data safety:** không phát sinh loại dữ liệu thu thập mới. Manifest gộp có thêm đúng một quyền `WRITE_EXTERNAL_STORAGE`, `maxSdkVersion="28"`.
- Hiệu năng (đề xuất, chưa đo trên máy thật): phim 60 giây dựng xong ≤2 phút trên máy tầm trung; app vẫn nhận nút "Huỷ" trong lúc dựng.
- **Số đo thử 30/12/2026** (máy ảo Android 16, bản debug, 5 nơi, 2 ngày): 319 khung, phim 13,3 giây, dựng 111 giây (dựng khung 44, mã hoá 44, chờ và chụp nền 20 cho 13 ảnh), tệp 8,3 MB, đúng 720×1280, đúng độ dài. `MapViewport` lệch 0,00 dp so với SDK ở ba mức phóng. Số giây trên máy ảo không dùng để kết luận mục tiêu.
- Chip, nút ≥48dp; thanh tiến độ có nhãn và giá trị cho trình đọc màn hình; chữ 130% không vỡ tấm ở màn 360dp.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Tuỳ chọn phim" THE SYSTEM SHALL tạm dừng phim và hiện tấm có nhóm "Tốc độ" (Chậm, Vừa, Nhanh; mặc định Vừa) và "Xem" (Cả chuyến, Ngày 1…).
- AC-2: WHEN người dùng chọn "Ngày 2" THE SYSTEM SHALL chỉ còn các nơi của ngày 2 trong phim và đưa phim về đầu.
- AC-3: WHEN người dùng chạm "Xuất video" THE SYSTEM SHALL hiện tấm "Xuất video" với dòng "{độ dài} · {phạm vi}", chip "Dọc 9:16", "Vuông 1:1" và câu "Video gồm bản đồ, tên các nơi và giờ đến. Không gồm chi phí và người đi cùng."
- AC-4: WHEN người dùng chạm "Tạo video" THE SYSTEM SHALL dựng video trên máy, hiện tiến độ phần trăm và nút "Huỷ", không gửi dữ liệu lên máy chủ (AC-CD-51.3).
- AC-5: WHEN người dùng chạm "Huỷ" trong lúc tạo THE SYSTEM SHALL dừng dựng, xoá tệp tạm và báo "Đã huỷ tạo video." (AC-CD-51.3).
- AC-6: WHEN video tạo xong THE SYSTEM SHALL lưu vào Thư viện ảnh và hiện "Đã lưu "Nhin-lai-{thành phố}.mp4" vào Thư viện ảnh." kèm "Chia sẻ" và "Xong"; WHEN chạm "Chia sẻ" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với tệp video.
- AC-7: IF người dùng từ chối quyền lưu ảnh THEN THE SYSTEM SHALL không dựng video, báo chưa có quyền, và phim vẫn xem được.
- AC-8: THE SYSTEM SHALL chỉ đưa bản đồ, tên nơi và giờ đến vào khung video, không đưa chi phí hay người đi cùng.
- AC-9: WHEN video được tạo THE SYSTEM SHALL ghi công nguồn bản đồ trong mọi khung hình.
- AC-10: IF bản đồ nền chưa sẵn sàng THEN THE SYSTEM SHALL khoá nút "Xuất video", vì video phải có bản đồ.

## 10. Test Cases

TDD: `test(TASK-044)` đỏ trước `feat(TASK-044)`. `VideoExporter`, seam xuất tệp, seam bản đồ thay bằng bản giả trong `test/`.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Tên tệp: "Vũng Tàu" · "Đà Lạt" · "Huế / Hội An" | `Nhin-lai-Vung-Tau.mp4` · `Nhin-lai-Da-Lat.mp4` · `Nhin-lai-Hue-Hoi-An.mp4` | — |
| TC-02 | Thông số từ tuỳ chọn: `T = 30`, tốc độ Nhanh, dọc · vuông | 450 khung (30 ÷ 1,6 × 24, làm tròn lên), 720×1280 · 720×720 | — |
| TC-03 | Controller với bản giả chạy hết | Đang dựng (tiến độ tăng dần, tới 100) → đã tạo, tên tệp đúng; đủ số khung, `finish` gọi một lần | — |
| TC-04 | Controller: huỷ giữa lượt | Không gửi thêm khung, `finish` không được gọi, `cancel` gọi một lần; về trạng thái chờ | — |
| TC-05 | Controller: từ chối quyền · `addFrame` trả lỗi | Không gọi `start`; trạng thái từ chối quyền · trạng thái lỗi, `cancel` gọi một lần | — |
| TC-06 | Widget RD-15e: mở khi đang phát → "Nhanh" → "Ngày 2" | Phim dừng; "Vừa" chọn sẵn; chọn "Ngày 2" thì tấm đóng, thời gian `0:00`, tổng đổi theo ngày 2 | — |
| TC-07 | Widget RD-15f: chuyến 2 ngày, tốc độ Vừa | Dòng phụ "{m:ss} · Cả chuyến"; "Dọc 9:16" chọn sẵn; câu nội dung đúng chữ | — |
| TC-08 | Widget RD-15g → RD-15h | "0%" tới "100%"; câu "Giữ ứng dụng mở…"; "Đã lưu "Nhin-lai-…mp4" vào Thư viện ảnh."; "Chia sẻ" gọi `shareFile` với đường dẫn kết thúc bằng `Nhin-lai-…mp4`, `video/mp4` và snackbar "Đã mở bảng chia sẻ của điện thoại."; "Xong" đóng tấm | — |
| TC-09 | Widget: "Huỷ" · nút quay lại của hệ thống khi đang tạo | Snackbar "Đã huỷ tạo video." ở cả hai; vuốt tấm xuống không đóng tấm | — |
| TC-10 | Widget: từ chối quyền · mã hoá lỗi | Snackbar §11 A4, tấm "Xuất video" còn · snackbar `stateErrorMessage`; phim vẫn phát được | — |
| TC-11 | Widget: phim rỗng | Không có "Tuỳ chọn phim", "Xuất video" | — |
| TC-12 | Khung video dựng ngoài màn | Đúng 720×1280 điểm ảnh; không có thanh điều khiển, địa chỉ, chữ tiền "đ", tên thành viên; có dòng ghi công | — |
| TC-13 | `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug` | Đạt; manifest gộp có `WRITE_EXTERNAL_STORAGE` với `maxSdkVersion="28"`, không thêm quyền khác | — |
| TC-14 | Máy ảo hoặc máy thật Android 10+, và một máy Android 8, 9 nếu có | Video mở được trong Thư viện ảnh; dọc và vuông đúng tỉ lệ, đúng độ dài; thời gian dựng ghi journal | SP-52 |
| TC-15 | Widget: bản đồ nền chưa sẵn sàng | "Xuất video" khoá; "Tuỳ chọn phim" vẫn dùng được | — |
| TC-16 | Đoạn đứng yên dài 1,4 giây · đoạn đi 5 km | Chụp nền một lần cho cả đoạn · số lần chụp dưới một phần tư số khung; mọi khung đều được ảnh phủ kín | — |
| TC-18 | Vẽ ảnh nền chụp ở camera khác camera của khung | Một điểm trên ảnh nền rơi đúng chỗ `MapViewport.project` của điểm đó trong khung (lệch dưới 1 dp) | — |
| TC-19 | Huỷ, lỗi, xong | Bản đồ của phim trên màn không nhận thêm lệnh `moveTo` nào từ lượt dựng | — |
| TC-21 | Bản đồ riêng không sẵn sàng | Sau 20 giây trạng thái lỗi, `cancel` gọi một lần, không treo | — |
| TC-20 | `canSave()` là `false` (Android 8, 9): "Để sau" | Không mở hộp quyền, không dựng, tấm "Xuất video" còn | — |
| TC-17 | `VideoExporter` trên kênh giả: kênh báo lỗi, kênh vắng | `Err`, không throw | — |

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 30/12/2026):** dựng bằng `MediaCodec`, không thêm package, làm tiếp ngay sau TASK-043. "duyệt cả ba điểm, code TASK-044 luôn": duyệt chữ A3, A4 và bảng dưới đây.

**Đổi so với bản 22/12 (Sang đã duyệt 30/12/2026):**

| Mục | Bản 22/12 | Bản này | Vì sao |
|---|---|---|---|
| Package | `ffmpeg_kit_flutter_new_min`, `gal` | Không thêm | Lời chốt trên; `MediaStore` thay `gal` |
| FR-T044-2, 5, TC-03 → TC-05 | Ghi từng khung ra PNG rồi ffmpeg; tiến độ 0–80, 80–100 | Đưa thẳng RGBA vào bộ mã hoá; tiến độ theo số khung | Không tốn chỗ trên máy; không còn hai giai đoạn |
| TC-04 | Huỷ lúc dựng khung thì không gọi encoder | Huỷ thì không gọi `finish`, có gọi `cancel` | Bộ mã hoá chạy cùng lúc với dựng khung |
| TC-08 | "Chia sẻ" gọi `share` với tên tệp | Gọi `shareFile` với đường dẫn mang tên đó | Chia sẻ theo đường dẫn |
| TC-12 | Không nói tới địa chỉ, kích thước | Cấm địa chỉ; kiểm 720×1280 và dòng ghi công | Câu trên tấm nói video chỉ gồm bản đồ, tên nơi, giờ |
| TC-14, §8 | Đo kích thước AAB, mục tiêu tăng ≤20 MB mỗi ABI | Bỏ; thêm "đúng độ dài" | Không còn thư viện native thêm vào |
| Mất mạng | Không chặn xuất video | Không chặn, nhưng nền có thể thiếu chi tiết | Nền là bản đồ thật, tải theo ô |
| Xin quyền (Android 8, 9) | Mở thẳng hộp quyền | Có tấm giải thích trước | Rule 04 |
| `FileExportService` | Thêm `createTempDir`, `deleteTemp` | Thêm `shareFile` | Tệp tạm do kênh Kotlin giữ; chia sẻ theo đường dẫn để không đọc cả MP4 vào bộ nhớ |
| `lib/core/map/` | Không sửa | Thêm `capture` | Seam chưa chụp được bản đồ |
| TC-11 | Kịch bản `empty` | Repository giả trong `test/` | Không còn kịch bản giả |
| Thêm mới | — | AC-9, AC-10, TC-15 → TC-21 | Ghi công, bản đồ chưa sẵn sàng, dùng lại ảnh nền, lỗi kênh, vị trí ghim, camera của phim, giải thích quyền |

**Chữ đã chốt (Sang duyệt 30/12/2026):**
- **A3 (chữ ghi công trong video):** "© Vietmap · © OpenStreetMap contributors". ADR-E05 S8 yêu cầu ghi OpenStreetMap ở nơi hiện tuyến; yêu cầu riêng của Vietmap còn mở (OQ-VM3). Ảnh chụp không có logo Vietmap, và chưa rõ điều khoản Vietmap có cho đưa hình bản đồ vào video người dùng chia sẻ hay không: cần hỏi Vietmap trước khi phát hành bản có tính năng này.
- **A4 (chữ về quyền, chỉ Android 8, 9; design chưa có):** tấm giải thích "Cho phép lưu video" · "Travel Connect cần quyền này để lưu video vào Thư viện ảnh." · "Tiếp tục", "Để sau". Từ chối: "Chưa có quyền lưu video vào Thư viện ảnh."

**Giả định:**
- **A1:** 24 khung mỗi giây, 720×1280 và 720×720, khoảng 6 Mbit/giây.
- **A2:** `MediaCodec` với `COLOR_FormatYUV420Flexible` có trên mọi máy Android 8 trở lên (yêu cầu tương thích của Android cho bộ mã hoá H.264); máy không mở được thì báo lỗi chung.
- **A5:** thêm SP-52 vào `TEST_PLAN.md` trong cùng lượt.

## 12. Files to Create/Modify

- `android/app/src/main/kotlin/vn/travelconnect/app/VideoExportBridge.kt` — tạo mới
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa (gắn kênh, chuyển kết quả xin quyền)
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `docs/tech-stack-deps.md` — sửa (hạng mục "video trên máy")
- `lib/core/video/video_exporter.dart` — tạo mới
- `lib/core/export/file_export_service.dart` — sửa (`shareFile`)
- `lib/core/map/app_map.dart` — sửa (`capture`)
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/features/trip_recap/domain/video_export.dart` — tạo mới (tốc độ, khung hình, số khung, tên tệp)
- `lib/features/trip_recap/state/video_export_controller.dart` — tạo mới
- `lib/features/trip_recap/presentation/frame_renderer.dart` — tạo mới (dựng khung ngoài màn)
- `lib/features/trip_recap/presentation/film_frame.dart` — sửa (bản không có địa chỉ cho video)
- `lib/features/trip_recap/presentation/film_options_sheet.dart` — tạo mới
- `lib/features/trip_recap/presentation/video_export_sheet.dart` — tạo mới (RD-15f, 15g, 15h)
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/support/recording_app_map.dart` — sửa
- `test/core/video/video_exporter_test.dart` — tạo mới
- `test/features/trip_recap/video_export_test.dart` — tạo mới (thông số, tên tệp, controller, khung hình)
- `test/features/trip_recap/video_export_sheet_test.dart` — tạo mới (RD-15e → 15h)

Tổng 24 file, đúng trần. Bản đo thử nằm ngoài repo, không commit.
