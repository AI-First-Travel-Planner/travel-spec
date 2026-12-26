# TASK-044: RD-15 — Nhìn lại chuyến đi: tuỳ chọn phim và xuất video trên máy

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-043-nhin-lai-chuyen-di (2/2) — TASK-043 phim trên bản đồ, trạng thái rỗng → **TASK-044 tuỳ chọn phim, xuất video**
**Dependencies**: TASK-043 (blocks) — dùng `RecapScreen`, `buildFilmTimeline(dayIndex:)`, `frameAt`, khung phim `film_frame.dart` · TASK-041 (blocks) — dùng `FileExportService` ở `lib/core/export/file_export_service.dart` (`share(fileName, bytes, mimeType)`) và bản ghim `share_plus` 13.3.1, `path_provider` 2.1.7; phiếu này không import hai package đó · TASK-041 (file) — cùng sửa `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`; phiếu này thêm một hàm thư mục tạm vào `lib/core/export/file_export_service.dart` · TASK-031 (blocks, qua TASK-043) — chụp khung bản đồ qua seam `lib/core/map/` · TASK-035, TASK-040 (file) — cùng sửa `android/app/src/main/AndroidManifest.xml`, `scripts/ci/check-android.sh` (thêm quyền) · các phiếu nhóm Chuyến đi (file) — cùng sửa `lib/core/l10n/arb/app_vi.arb` và hai file sinh
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 037, 038, 039, 040, 041, 042, 043) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 037, 038, 039, 043) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 037, 038, 039, 043) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 037, 038, 039, 043) · `.claude/rules/02-tech-stack.md` (031, 034, 035, 040, 041) · `lib/core/export/file_export_service.dart` (037, 041, 042) · `scripts/ci/check-android.sh` (035) · `lib/features/trip_recap/state/recap_controller.dart` (043) · `lib/features/trip_recap/presentation/recap_screen.dart` (043) · `android/app/src/main/AndroidManifest.xml` (035). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`). ⚠️ Chưa implement được tới khi Sang chọn biến thể ffmpeg ở §11 Q1 (bản ghim trong brief là bản Full GPL).

## 1. Mục đích & Phạm vi

Phiếu này hoàn thiện RD-15 sau TASK-043:

- Nút "Tuỳ chọn phim" ở thanh trên và tấm RD-15e: tốc độ (Chậm, Vừa, Nhanh), xem cả chuyến hoặc một ngày.
- Nút "Xuất video" ở chân màn và tấm RD-15f: khung dọc 9:16 hoặc vuông 1:1, câu nói rõ video gồm gì, nút "Tạo video".
- Dựng video MP4 trên máy (AC-CD-51.3, R-10.3, NFR-04), có tiến trình, huỷ được (RD-15g).
- Lưu vào Thư viện ảnh, mở bảng chia sẻ của điện thoại (RD-15h).
- Thêm package dựng video và lưu vào Thư viện ảnh, seam `lib/core/video/`.

**Ngoài phạm vi:**
- Gửi video lên máy chủ hay đăng lên Khám phá: không có (R-10.3).
- Nhạc nền, chữ chạy, logo trong video: design không có.
- Phim của chuyến người khác (RD-10): RD-10 chưa có.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 (`docs/rd-spec/FEATURE-LIST.md:229`) | Could · **Cần CR** (TASK-043 §11 Q1) |
| PRD | FR-CD-51 (`docs/rd-spec/PRD.md:785`): mô tả "chọn ngày, tốc độ, xuất video dọc hoặc vuông trên máy"; AC-CD-51.3 (dựng trên máy, có tiến trình, huỷ được "Đã huỷ tạo video.", không gửi lên máy chủ) | |
| Userflow | UF-10 · `USERFLOW.md:428` (Xuất video · R-10.3) · R-10.3 (`USERFLOW.md:436`) | |
| NFR | NFR-04 (`PRD.md:1242`: PDF, Word, video dựng trên máy) · rule 04 (xin quyền đúng lúc, từ chối thì phần khác vẫn chạy) | |
| Rule | `00-authority` §C (gật package, treo hard rule #5) · rule 02 mục "Hạng mục cần ADR-AP" dòng "Dựng PDF, Word, video trên máy" · rule 03 luật 4 (một file seam mỗi package) | |
| Contract | Không có API: `docs/rd-spec/api-contracts/README.md:188`, `share.md:13` | Dữ liệu phim lấy từ TASK-043 |
| Design | `specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` (Bố cục: tấm "Tuỳ chọn phim", "Xuất video", "Đang tạo video", "Đã tạo video"; Trạng thái; Tiêu chí hiển thị; Ghi chú quyền ghi ảnh; Mã khung RD-15e, 15f, 15g, 15h) · export `specs/afp-design/app/exports/screens/rd-15-nhin-lai-chuyen-di@states.png` · prototype `spikes/design/man-15.js` (`OVER.set15`, `OVER.vid15`, `make15`, `stop15`, `share15`) | `MASTER.md`: `BottomSheet`, `ChipGroup`, `Button`, `Snackbar` |
| Chain | TASK-043: dữ liệu, dòng thời gian, phim, rỗng, lối vào. TASK-044: tuỳ chọn, xuất video, seam video | |

## 3. Yêu cầu chức năng

- **FR-T044-1 — Thêm package (treo hard rule #5, `00-authority` §C).**
  - Dựng video: biến thể `ffmpeg_kit_flutter_new*` theo §11 Q1, ghim đúng số (không `^`). Đề xuất `ffmpeg_kit_flutter_new_min` 5.0.0 (LGPL-3.0, không có thành phần GPL). Bản `ffmpeg_kit_flutter_new` 6.0.0 trong brief là bản Full GPL.
  - Lưu vào Thư viện ảnh: `gal` 3.0.2 (BSD-3-Clause, publisher midoridesign.studio, phát hành gần nhất tháng 12/2026). Tự xin quyền, không cần `permission_handler`.
  - `share_plus`, `path_provider`: không thêm ở phiếu này; dùng qua seam TASK-041.
  - `.claude/rules/02-tech-stack.md`: thêm hai dòng vào bảng "Dependency đã duyệt" (pin, vì sao, license, bảo trì, `Sang · 22/12/2026 (00-authority §C)`); dòng "Dựng PDF, Word, video trên máy" ở "Hạng mục cần ADR-AP" ghi phần video đã duyệt kèm mã phiếu.
  - `android/app/src/main/AndroidManifest.xml`: `<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />` (Android 8–9 mới cần; Android 10 trở lên ghi qua MediaStore không cần quyền). `scripts/ci/check-android.sh`: cho phép đúng quyền này.
- **FR-T044-2 — Seam `lib/core/video/`.**
  - `video_encoder.dart` (file duy nhất import ffmpeg): `abstract class VideoEncoder { Future<Result<String>> encode(VideoJob job, {void Function(double) onProgress, CancelToken cancel}); }` và bản thật dùng ffmpeg: ghép chuỗi ảnh PNG trong thư mục tạm thành MP4, 24 khung/giây, mã hoá `h264_mediacodec` nếu bản build có, không thì `mpeg4`; `-pix_fmt yuv420p`. Huỷ thì gọi huỷ phiên ffmpeg.
  - `gallery_saver.dart` (file duy nhất import `gal`): `abstract class GallerySaver { Future<Result<void>> saveVideo(String path); }`. Bản thật gọi `Gal.hasAccess`/`Gal.requestAccess` rồi `Gal.putVideo`. Từ chối quyền ⇒ `Err` loại quyền.
  - `video_providers.dart`: provider của hai seam, mặc định bản thật; test override bằng bản giả. Không đụng `lib/core/di/data_overrides.dart` (không phải dữ liệu máy chủ).
  - `lib/core/export/file_export_service.dart` (seam của TASK-041, file duy nhất import `path_provider`): thêm `Future<Result<String>> createTempDir(String prefix)` (thư mục con mới trong `getTemporaryDirectory()`) và `Future<Result<void>> deleteTemp(String path)`. Bản giả của TASK-041 thêm hai hàm tương ứng. Không đổi hàm có sẵn.
- **FR-T044-3 — Tấm "Tuỳ chọn phim" (RD-15e).** Nút "Tuỳ chọn phim" (icon thanh trượt) ở thanh trên, ẩn khi rỗng. Mở tấm thì phim tạm dừng. Nhóm "Tốc độ": chip "Chậm" (×0,6), "Vừa" (×1, mặc định), "Nhanh" (×1,6). Nhóm "Xem": chip "Cả chuyến", "Ngày 1", "Ngày 2"… theo các ngày có nơi định vị được. Đổi tốc độ: thời điểm phim giữ nguyên, phim chạy nhanh hoặc chậm theo hệ số. Đổi ngày: phim dựng lại với `buildFilmTimeline(dayIndex:)`, về đầu, dừng, đóng tấm. Lựa chọn sống trong `RecapController`, rời màn là về mặc định.
- **FR-T044-4 — Tấm "Xuất video" (RD-15f).** Nút chính "Xuất video" có icon cuộn phim ở chân màn, ẩn khi rỗng. Chạm thì phim dừng, mở tấm: tiêu đề "Xuất video", dòng phụ "{độ dài} · {Cả chuyến | Ngày n}" (độ dài = `T ÷ tốc độ`, dạng m:ss); nhóm "Khung hình" chip "Dọc 9:16" (mặc định), "Vuông 1:1"; câu "Video gồm bản đồ, tên các nơi và giờ đến. Không gồm chi phí và người đi cùng."; nút "Tạo video" có icon cuộn phim.
- **FR-T044-5 — Dựng video (RD-15g).** "Tạo video":
  1. Xin quyền lưu ảnh lúc này, qua `GallerySaver` (Android 8–9). Từ chối ⇒ không dựng, snackbar báo chưa có quyền (chữ ở §11 Q4), tấm vẫn mở.
  2. Tấm "Đang tạo video": thanh tiến độ (`progressbar`, nhãn "Tiến độ tạo video"), "{p}%", "Giữ ứng dụng mở trong lúc tạo, khoảng {độ dài}.", nút chữ "Huỷ".
  3. Dựng khung: với mỗi thời điểm `k ÷ 24 × tốc độ` từ 0 tới `T`, dựng `film_frame.dart` ngoài màn hình ở kích thước 720×1280 (dọc) hoặc 720×720 (vuông) qua `RepaintBoundary` + `toImage`, ghép ảnh bản đồ chụp qua seam bản đồ của TASK-031, ghi PNG vào thư mục tạo bằng `FileExportService.createTempDir`. Khung video chỉ gồm bản đồ, ghim, tuyến, La Cà, thẻ ngày, đồng hồ, thẻ nơi; không gồm thanh điều khiển, nút.
  4. Tiến độ: 0–80% theo số khung đã dựng, 80–100% theo tiến độ ffmpeg.
  5. Xong: lưu vào Thư viện ảnh với tên `Nhin-lai-{thành phố}.mp4`; xoá thư mục ảnh tạm, giữ tệp MP4 tạm tới khi rời màn để chia sẻ.
  - "Huỷ": dừng dựng khung, huỷ ffmpeg, xoá tệp tạm, đóng tấm, snackbar "Đã huỷ tạo video." (AC-CD-51.3).
  - Lỗi dựng hoặc lưu: đóng tấm, snackbar `l.stateErrorMessage`, xoá tệp tạm.
- **FR-T044-6 — Đã tạo video (RD-15h).** Tấm "Đã tạo video": icon tích, câu "Đã lưu "Nhin-lai-{thành phố}.mp4" vào Thư viện ảnh.", nút "Chia sẻ" (đọc tệp MP4 tạm, gọi `FileExportService.share("Nhin-lai-{thành phố}.mp4", bytes, "video/mp4")` để mở bảng chia sẻ của điện thoại, rồi snackbar "Đã mở bảng chia sẻ của điện thoại.") và "Xong" (đóng tấm).

## 4. Giao diện & Trạng thái

Màn: RD-15, khung RD-15e, 15f, 15g, 15h (`specs/afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md` + export `rd-15-nhin-lai-chuyen-di@states.png`; đối chiếu prototype `spikes/design/man-15.js`). Tấm dùng `BottomSheet`, chip dùng `ChipGroup` theo `MASTER.md`; token, màu không chép từ ảnh.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Tuỳ chọn phim (RD-15e) | Chạm icon "Tuỳ chọn phim" | Tấm "Tuỳ chọn phim", chip đang chọn có `aria-pressed`/`selected` | Chọn tốc độ, chọn ngày |
| Xuất video (RD-15f) | Chạm "Xuất video" | Tấm "Xuất video", dòng phụ độ dài và phạm vi | Chọn khung, "Tạo video" |
| Đang xin quyền | Android 8–9, lần đầu | Hộp quyền của hệ thống | Cho phép · Từ chối |
| Đang tạo video (RD-15g) | Đang dựng | Thanh tiến độ, "{p}%", câu giữ app mở | "Huỷ" |
| Đã tạo video (RD-15h) | Lưu xong | Icon tích, tên tệp đã lưu | "Chia sẻ" · "Xong" |
| Đã huỷ | Chạm "Huỷ" | Snackbar "Đã huỷ tạo video." | Không |
| Lỗi tạo hoặc lưu | Encoder, lưu trả `Err` | Snackbar `l.stateErrorMessage` | Thử lại bằng "Xuất video" |
| Từ chối quyền | Người dùng từ chối | Snackbar §11 Q4, tấm "Xuất video" vẫn mở | Xem phim vẫn chạy |

Đang tải, rỗng, lỗi tải, mất mạng của màn: đã có ở TASK-043. Dựng video không cần mạng, nên mất mạng không chặn xuất video. Rỗng thì không có hai nút của phiếu này.

Tấm "Đang tạo video" không đóng bằng vuốt xuống hay chạm nền (chỉ "Huỷ"), để không có lượt dựng mồ côi. Nút quay lại của hệ thống khi đang dựng = "Huỷ".

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. FR-CD-51 không có endpoint (`api-contracts/README.md:188`). Dữ liệu phim là `RecapFilm` của TASK-043 (đã đọc từ bản giả mô phỏng `itinerary.md` §2.1, §2.18). Video không rời máy, trừ khi người dùng tự chọn ứng dụng trong bảng chia sẻ.

Giao diện seam (trong app, không phải API máy chủ):

| Seam | Hàm | Vào | Ra |
|---|---|---|---|
| `VideoEncoder` | `encode` | `VideoJob { framesDir, frameCount, fps = 24, width, height, outputPath }`, `onProgress(0..1)`, `CancelToken` | `Result<String>` đường dẫn MP4 |
| `GallerySaver` | `saveVideo` | đường dẫn MP4 | `Result<void>`; từ chối quyền là `Err` riêng |
| `FileExportService` (TASK-041, phiếu này thêm hai hàm) | `createTempDir`, `deleteTemp`, `share` | tiền tố thư mục · đường dẫn · tên tệp, bytes, `video/mp4` | `Result<String>` · `Result<void>` · `Result<void>` |

## 5b. Data model & Migration

n/a. Không có CSDL. Tệp tạm (PNG, MP4) nằm trong thư mục tạm của app, xoá khi xong, huỷ, lỗi hoặc rời màn. Video đã lưu nằm trong Thư viện ảnh của người dùng, app không giữ danh sách.

## 6. Quy tắc nghiệp vụ & Biên

- **Dựng trên máy** (R-10.3, NFR-04): không gửi khung, video, toạ độ lên máy chủ hay dịch vụ ngoài. ffmpeg chạy cục bộ.
- **Nội dung video** (tiêu chí hiển thị của design): chỉ bản đồ, tên các nơi, giờ đến. Không có chi phí, người đi cùng, ghi chú.
- **Tên tệp:** `Nhin-lai-{thành phố}.mp4`; thành phố như TASK-043 §6 (tên điểm đến của ngày đầu trong phạm vi đang xem, không có thì tên chuyến); bỏ dấu tiếng Việt (gồm đ → d), ký tự không phải chữ, số thay bằng `-`, gộp `-` liền nhau. Trùng tên trong Thư viện ảnh: để hệ thống tự đặt hậu tố, câu RD-15h vẫn hiện tên gốc (§11 A2).
- **Quyền:** chỉ xin lúc chạm "Tạo video" (page spec, ghi chú; rule 04). Từ chối thì phim vẫn xem được, các phần khác của app vẫn chạy. Không xin quyền đọc ảnh, không xin vị trí.
- **Ứng dụng về nền khi đang dựng:** dựng khung cần Flutter vẽ, nên tạm dừng khi app ở nền và chạy tiếp khi quay lại; ffmpeg đang chạy thì để chạy tiếp. Câu "Giữ ứng dụng mở trong lúc tạo" đã báo trước.
- **Một lượt mỗi lần:** đang dựng thì không mở lượt thứ hai; rời màn khi đang dựng ⇒ huỷ như "Huỷ" (không snackbar).
- **Độ dài:** dòng phụ RD-15f và câu RD-15g dùng `T ÷ tốc độ`, dạng m:ss.
- **Không log** đường dẫn tệp có tên thành phố, toạ độ (rule 04).

## 7. Xử lý lỗi

Không có mã lỗi máy chủ. Lỗi cục bộ về `Failure` (rule 04), không throw xuyên lớp:

| Điều kiện | Nguồn | App hiển thị |
|---|---|---|
| Từ chối quyền lưu ảnh | `GallerySaver` | Snackbar §11 Q4; không dựng |
| ffmpeg trả mã lỗi | `VideoEncoder` | Snackbar `l.stateErrorMessage`; xoá tệp tạm |
| Hết chỗ trống khi ghi khung hoặc lưu | ghi tệp, `GallerySaver` | Snackbar `l.stateErrorMessage`; xoá tệp tạm |
| Người dùng huỷ | `CancelToken` | Snackbar "Đã huỷ tạo video." |
| Chụp khung bản đồ lỗi | seam bản đồ | Như ffmpeg lỗi |
| Chia sẻ lỗi | seam TASK-041 | Snackbar `l.stateErrorMessage`; tấm RD-15h vẫn mở |

## 8. NFR liên quan

- NFR-04 / R-10.3: video dựng trên máy.
- **Data safety** (rule 02, `00-authority` §D): `gal` và ffmpeg không thu, không gửi dữ liệu; video chỉ nằm trên máy. Khai Data safety: không phát sinh loại dữ liệu thu thập mới. Bước soi merged manifest (`check-android.sh devDebug`) phải thấy đúng một quyền mới `WRITE_EXTERNAL_STORAGE` có `maxSdkVersion="28"`, không có quyền đọc ảnh, mạng mới hay SDK quảng cáo.
- Kích thước: đo AAB trước và sau khi thêm package (`flutter build appbundle --flavor prod --release ...`), ghi journal. Mục tiêu đề xuất, chưa có nguồn: tăng ≤20 MB mỗi ABI trên bản tải về từ Play.
- Hiệu năng (đề xuất, chưa đo): phim 60 giây dựng xong ≤2 phút trên máy tầm trung; app không treo (dựng khung theo lượt, nhường khung hình giữa các lượt).
- Accessibility: chip, nút ≥48dp; thanh tiến độ có nhãn và giá trị cho trình đọc màn hình; chữ 130% không vỡ tấm ở màn 360dp.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Tuỳ chọn phim" THE SYSTEM SHALL tạm dừng phim và hiện tấm có nhóm "Tốc độ" (Chậm, Vừa, Nhanh; mặc định Vừa) và "Xem" (Cả chuyến, Ngày 1…).
- AC-2: WHEN người dùng chọn "Ngày 2" THE SYSTEM SHALL chỉ còn các nơi của ngày 2 trong phim và đưa phim về đầu.
- AC-3: WHEN người dùng chạm "Xuất video" THE SYSTEM SHALL hiện tấm "Xuất video" với dòng "{độ dài} · {phạm vi}", chip "Dọc 9:16", "Vuông 1:1" và câu "Video gồm bản đồ, tên các nơi và giờ đến. Không gồm chi phí và người đi cùng."
- AC-4: WHEN người dùng chạm "Tạo video" THE SYSTEM SHALL dựng video trên máy, hiện tiến độ phần trăm và nút "Huỷ", không gửi dữ liệu lên máy chủ (AC-CD-51.3).
- AC-5: WHEN người dùng chạm "Huỷ" trong lúc tạo THE SYSTEM SHALL dừng dựng, xoá tệp tạm và báo "Đã huỷ tạo video." (AC-CD-51.3).
- AC-6: WHEN video tạo xong THE SYSTEM SHALL lưu vào Thư viện ảnh và hiện "Đã lưu "Nhin-lai-{thành phố}.mp4" vào Thư viện ảnh." kèm "Chia sẻ" và "Xong"; WHEN chạm "Chia sẻ" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với tệp video.
- AC-7: IF người dùng từ chối quyền lưu ảnh THEN THE SYSTEM SHALL không dựng video, báo chưa có quyền, và phim vẫn xem được.
- AC-8: THE SYSTEM SHALL chỉ đưa bản đồ, tên nơi và giờ đến vào khung video, không đưa chi phí hay người đi cùng.

## 10. Test Cases

Test mới theo TDD (`test(TASK-044)` đỏ trước `feat(TASK-044)`, trừ khi `00-authority` §B). `VideoEncoder`, `GallerySaver`, seam xuất tệp, seam bản đồ thay bằng bản giả; không cần máy thật. Suite cũ và test của TASK-043 phải xanh.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Tên tệp: "Vũng Tàu" · "Đà Lạt" · "Huế / Hội An" | `Nhin-lai-Vung-Tau.mp4` · `Nhin-lai-Da-Lat.mp4` · `Nhin-lai-Hue-Hoi-An.mp4` | — |
| TC-02 | `VideoJob` từ tuỳ chọn: `T = 30`, tốc độ Nhanh, dọc · vuông | 450 khung (30 ÷ 1,6 × 24, làm tròn lên), 720×1280 · 720×720 | — |
| TC-03 | `VideoExportController` với encoder giả báo 0,5 rồi xong, saver giả `Ok` | Trạng thái: đang dựng (tiến độ tăng dần, tới 100) → đã tạo, tên tệp đúng; thư mục ảnh tạm bị xoá | — |
| TC-04 | Controller: huỷ giữa lượt dựng khung · huỷ khi ffmpeg đang chạy | Encoder không được gọi · `CancelToken` báo huỷ; tệp tạm bị xoá; về trạng thái chờ | — |
| TC-05 | Controller: saver giả trả từ chối quyền · encoder giả trả lỗi | Không gọi encoder; trạng thái từ chối quyền · trạng thái lỗi; tệp tạm bị xoá | — |
| TC-06 | Widget RD-15e: chạm "Tuỳ chọn phim" khi đang phát → "Nhanh" → "Ngày 2" | Phim dừng; chip "Vừa" chọn sẵn; chọn "Ngày 2" thì tấm đóng, thời gian `0:00`, tổng đổi theo ngày 2 | — |
| TC-07 | Widget RD-15f: mở "Xuất video" chuyến 2 ngày, tốc độ Vừa | Dòng phụ "{m:ss} · Cả chuyến"; chip "Dọc 9:16" chọn sẵn; câu nội dung đúng chữ | — |
| TC-08 | Widget RD-15g → RD-15h với encoder, saver giả | "0%" tới "100%"; câu "Giữ ứng dụng mở…"; xong thì "Đã lưu "Nhin-lai-…mp4" vào Thư viện ảnh."; "Chia sẻ" gọi `FileExportService.share` giả với tên `Nhin-lai-…mp4`, mime `video/mp4`, và snackbar "Đã mở bảng chia sẻ của điện thoại."; "Xong" đóng tấm | — |
| TC-09 | Widget: "Huỷ" khi đang tạo · nút quay lại của hệ thống khi đang tạo | Snackbar "Đã huỷ tạo video." ở cả hai; vuốt tấm xuống không đóng tấm | — |
| TC-10 | Widget: từ chối quyền · encoder lỗi | Snackbar §11 Q4, tấm "Xuất video" còn · snackbar `stateErrorMessage`; phim vẫn phát được | — |
| TC-11 | Widget: phim rỗng (kịch bản `empty`) | Không có "Tuỳ chọn phim", "Xuất video" (trạng thái rỗng, lỗi, mất mạng, đang tải của màn đã kiểm ở TASK-043 TC-08) | — |
| TC-12 | Khung video dựng ngoài màn | Cây widget không có thanh điều khiển, không có chữ tiền "đ", không có tên thành viên | — |
| TC-13 | `bash scripts/ci/check-android.sh devDebug` sau `flutter build apk --flavor dev --debug` | Qua; manifest gộp có `WRITE_EXTERNAL_STORAGE` với `maxSdkVersion="28"`, không thêm quyền khác | — |
| TC-14 | Máy thật (Android 10+ và một máy Android 8–9 nếu có) | Video mở được trong Thư viện ảnh; dọc và vuông đúng tỉ lệ; số đo thời gian dựng, kích thước AAB ghi journal | SP-xx (§11 A3) |

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** gật package trong phiếu (treo hard rule #5 theo `00-authority` §C); phiếu UI dữ liệu giả; viết xong commit luôn.

**🔴 Chặn implement — cần Sang chọn trước khi `/implement-task`:**
- **Q1 (biến thể ffmpeg và license):** trang pub.dev của `ffmpeg_kit_flutter_new` 6.0.0 (tra 22/12/2026) ghi license LGPL-3.0 ở ô license, nhưng nói rõ đây là biến thể "Full GPL", gồm x264, x265, xvidcore, vid.stab (GPL-3.0), nên app dùng nó phải phân phối theo GPL-3.0. Với app đóng mã nguồn trên Google Play, điều này nghĩa là phải công bố mã nguồn của cả app. Các đường:
  1. `ffmpeg_kit_flutter_new_min` 5.0.0: LGPL-3.0, trang ghi "không có thành phần GPL", chỉ có lõi FFmpeg, zlib, MediaCodec. Gói nhỏ nhất. Mã hoá H.264 qua `h264_mediacodec` chưa được trang xác nhận; dự phòng là bộ mã hoá `mpeg4` có sẵn trong lõi FFmpeg (MP4 phát được trên Android và phần lớn ứng dụng, chất lượng kém H.264 ở cùng dung lượng). **Đề xuất đường này**, vì không kéo GPL vào app và đủ cho chuỗi ảnh sang MP4.
  2. `ffmpeg_kit_flutter_new_full`: không có codec GPL, có openh264 (H.264 phần mềm, BSD-2), nặng hơn nhiều.
  3. `ffmpeg_kit_flutter_new` 6.0.0 như brief: GPL-3.0 thực tế. Không đề xuất.
  4. Không dùng ffmpeg: viết kênh Kotlin nhỏ gọi `MediaCodec` + `MediaMuxer` của Android, không thêm package, không có nghĩa vụ LGPL, APK không tăng đáng kể; tốn thêm khoảng 4h và có mã native cần bảo trì.
  Nếu chọn 1 hoặc 2, implement phải kiểm lại trong `pubspec.lock` và merged manifest rằng không có thư viện GPL kéo theo.
- **Nghĩa vụ LGPL-3.0 khi phát hành trên Google Play (đường 1, 2):** giữ FFmpeg ở dạng thư viện liên kết động (`.so`, plugin đã làm vậy); ghi thông báo license và đường dẫn tới mã nguồn FFmpeg đúng bản dùng trong màn giấy phép của app; không cấm người dùng thay thư viện (không dùng điều khoản chống dịch ngược với phần LGPL); giữ sẵn mã nguồn FFmpeg tương ứng (hoặc lời đề nghị cung cấp). Màn giấy phép: `showLicensePage` của Flutter cần có mục FFmpeg; việc này chưa có phiếu (§11 Q5).
- **Một người bảo trì:** fork `ffmpeg_kit_flutter_*_new` do một publisher (antonkarpenko.com) duy trì sau khi bản gốc `ffmpeg_kit_flutter` bị ngừng (đầu 2025). Rủi ro: bỏ dở, chậm vá lỗi bảo mật FFmpeg, chậm theo targetSdk mới. Giảm rủi ro: chỉ dùng qua `lib/core/video/video_encoder.dart` (đổi sang đường 4 chỉ sửa một file); ghim đúng bản; kiểm lại mỗi lần nâng targetSdk.
- **Kích thước APK/AAB:** FFmpeg kèm `.so` cho từng ABI. Bản min nhỏ nhất, bản full lớn hơn nhiều; trang pub.dev không nêu số. Play chia theo ABI nên người dùng chỉ tải một ABI. Đo trước và sau ở TC-14, ghi journal; vượt mục tiêu ở §8 thì cân nhắc đường 4.

**Cần Sang xác nhận khi duyệt:**
- **A1:** thông số video đề xuất, chưa có nguồn: 24 khung/giây, 720×1280 (dọc) và 720×720 (vuông), video chạy theo tốc độ đã chọn (độ dài `T ÷ tốc độ`). Prototype hiện `T` không chia tốc độ ở dòng phụ RD-15f; phiếu chia để số khớp độ dài video thật.
- **A2:** trùng tên tệp trong Thư viện ảnh: để hệ thống tự đặt hậu tố; câu RD-15h hiện tên gốc.
- **A3:** thêm SP cho xuất video vào `TEST_PLAN.md` ở lượt `spec(TASK-044)`: "RD-15 → Tuỳ chọn phim → Ngày 2 → Xuất video → Vuông → Tạo video → Huỷ; tạo lại tới xong → Chia sẻ; máy Android 9 từ chối quyền".
- **A4 (package `gal`):** brief chỉ nêu `share_plus`, `path_provider` cho phần lưu. Hai package đó không ghi được vào Thư viện ảnh (MediaStore). Phiếu thêm `gal` 3.0.2 (BSD-3-Clause, publisher đã xác minh, phát hành tháng 12/2026, tự xin quyền). Cách khác là kênh Kotlin gọi MediaStore (không package, thêm mã native).

**Còn mở (không chặn phiếu này):**
- **Q2 (chụp khung bản đồ):** bản đồ Vietmap là view gốc của SDK (platform view), `RepaintBoundary.toImage` không chụp được phần đó. Phiếu cần seam TASK-031 có hàm chụp ảnh bản đồ ở camera hiện tại (plugin `vietmap_flutter_gl` 4.1.3 có `takeSnapshot` và `captureMapView`, chưa kiểm trên máy thật; TASK-031 không làm hàm này). Seam thiếu thì DỪNG và báo, không sửa `lib/core/map/` trong phiếu này. Cách khác nếu chụp quá chậm: video vẽ nền bản đồ đơn giản bằng `CustomPainter` (tuyến, ghim, không ô bản đồ), cần Sang và design đồng ý vì design ghi "Video gồm bản đồ".
- **Q3 (seam TASK-041):** `FileExportService.share` của TASK-041 nhận bytes, nên chia sẻ phải đọc cả MP4 vào bộ nhớ (phim 60 giây 720p khoảng 10–30 MB, ước tính chưa đo). Thư mục tạm cho khung PNG chưa có trong seam, nên phiếu thêm `createTempDir`, `deleteTemp` vào chính file seam (rule 03 luật 4: `path_provider` chỉ import một chỗ). Nếu đo thấy MP4 quá lớn để đọc vào bộ nhớ, thêm `shareFile(path, mimeType)` vào seam ở phiếu sau.
- **Q4 (chữ mới chưa có trong design):** từ chối quyền lưu ảnh chưa có câu trong page spec. Đề xuất "Cần quyền lưu ảnh để lưu video vào Thư viện ảnh." Cần thêm vào design page (`design(rd-15)`) trước hoặc cùng lượt; rule 08 cấm tự diễn đạt.
- **Q5 (màn giấy phép):** app chưa có lối vào `showLicensePage`. Dùng FFmpeg LGPL thì cần mục này trước khi phát hành; đề xuất một phiếu nhỏ ở RD-39 Cài đặt.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa (thêm biến thể ffmpeg theo Q1 và `gal` 3.0.2, ghim đúng số)
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `lib/core/video/video_encoder.dart` — tạo mới
- `lib/core/video/gallery_saver.dart` — tạo mới
- `lib/core/video/video_providers.dart` — tạo mới
- `lib/core/export/file_export_service.dart` — sửa (thêm `createTempDir`, `deleteTemp`)
- `lib/features/trip_recap/domain/video_export.dart` — tạo mới (tuỳ chọn xuất, `VideoJob`, tên tệp)
- `lib/features/trip_recap/state/recap_controller.dart` — sửa (tốc độ, ngày đang xem)
- `lib/features/trip_recap/state/video_export_controller.dart` — tạo mới
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa (nút "Tuỳ chọn phim", "Xuất video", hệ số tốc độ)
- `lib/features/trip_recap/presentation/film_options_sheet.dart` — tạo mới
- `lib/features/trip_recap/presentation/video_export_sheet.dart` — tạo mới (RD-15f, 15g, 15h)
- `lib/features/trip_recap/presentation/frame_renderer.dart` — tạo mới (dựng khung ngoài màn, ghép ảnh bản đồ, ghi PNG)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/features/trip_recap/video_export_test.dart` — tạo mới
- `test/features/trip_recap/video_export_controller_test.dart` — tạo mới
- `test/features/trip_recap/film_options_sheet_test.dart` — tạo mới
- `test/features/trip_recap/video_export_sheet_test.dart` — tạo mới

Tổng 23 file, trong trần 24. Chữ mới trong ARB: `recapOptions` "Tuỳ chọn phim", `recapSpeed` "Tốc độ", `recapSpeedSlow` "Chậm", `recapSpeedNormal` "Vừa", `recapSpeedFast` "Nhanh", `recapScope` "Xem", `recapWholeTrip` "Cả chuyến", `recapExport` "Xuất video", `recapExportSubtitle` "{length} · {scope}", `recapFrame` "Khung hình", `recapPortrait` "Dọc 9:16", `recapSquare` "Vuông 1:1", `recapExportNote`, `recapMake` "Tạo video", `recapMaking` "Đang tạo video", `recapProgressLabel` "Tiến độ tạo video", `recapMakingHint` "Giữ ứng dụng mở trong lúc tạo, khoảng {length}.", `recapCancelled` "Đã huỷ tạo video.", `recapMade` "Đã tạo video", `recapSaved` "Đã lưu "{file}" vào Thư viện ảnh.", `recapShare` "Chia sẻ", `recapShared` "Đã mở bảng chia sẻ của điện thoại.", `recapNoGalleryPermission` (chữ chờ Q4). "Huỷ", "Xong" dùng chữ chung có sẵn.
