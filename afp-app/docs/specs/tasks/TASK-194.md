# TASK-194: Bộ lọc và khung ảnh ở RD-50

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn, 0 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-188-check-in (7/7)
**Dependencies**: TASK-190 (blocks) — màn ảnh, luồng tải · TASK-192 (blocks) — tên nơi và ngày để in lên khung
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-194` (31/12/2026), tính với phiếu chưa có mã trong `main`: `lib/features/checkin/domain/checkin_photo.dart`, `lib/features/checkin/presentation/checkin_photos_screen.dart`, `lib/features/checkin/presentation/widgets/checkin_photo_strip.dart`, `lib/features/checkin/state/checkin_photos_controller.dart`, `test/features/checkin/checkin_photos_controller_test.dart`, `test/features/checkin/checkin_photos_screen_test.dart`, `test/support/fake_image_source.dart` với TASK-190; `lib/features/checkin/presentation/checkin_flow.dart`, `lib/features/checkin/state/checkin_form_controller.dart` với TASK-192, 193; `test/features/checkin/checkin_flow_test.dart` với TASK-192; `docs/progress/CHECKLIST-TINH-NANG.md` với TASK-136, 184, 185, 186, 188, 189, 190, 192, 193, 195; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 136, 162, 164, 165, 184, 185, 186, 188, 190, 191, 192, 193, 195; `scripts/dashboard/data.mjs` với TASK-136, 184, 185, 186, 188, 189, 190, 191, 192, 193, 195. Làm sau TASK-190, 192; hai phiếu 193 và 194 làm lần lượt, ai sau thì gộp `main`. Với các phiếu ngoài chuỗi, mỗi phiếu sửa phần khác của tệp: làm trên worktree riêng được, PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang duyệt phiếu và §11 A1, A2 ngày 31/12/2026. `/task-review` độc lập 31/12/2026: PASS. Tách chuỗi bảy phiếu Sang chốt 30/12/2026.

## 1. Mục đích & Phạm vi

Bước 1 của check-in có bộ lọc và khung ảnh (FR-KP-62). Phiếu này cho người dùng chọn cho từng ảnh, dựng ảnh ngay trên máy rồi mới tải.

**Trong phạm vi:**
- 14 bộ lọc trong bốn nhóm và "Gốc".
- Bốn mẫu khung: "Không khung", "Ảnh lấy liền", "Thẻ địa điểm", "Cuộn phim".
- Dựng ảnh cuối cùng trên máy, tải bản đã dựng.

**Ngoài phạm vi:**
- Chỉnh tay độ sáng, cắt, xoay, chữ, nhãn dán: PRD không có.
- Bộ lọc cho ảnh của bài đã đăng, ảnh đại diện, ảnh trò chuyện.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-62, phần mô tả "chụp hoặc chọn ảnh (bộ lọc, khung)"; bảng dữ liệu Bài check-in · AC-NN-87.1, 87.2 |
| FEATURE-LIST | F-62 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-09, màn RD-50c, 50e |
| NFR | NFR-03, NFR-10, NFR-11 |
| ADR | ADR-AP-03 (nén, bỏ EXIF qua một seam) |
| Design | `afp-design/app/pages/rd-50-check-in.md` bước 1, tấm Khung ảnh · export `rd-50-check-in@states.png` khung RD-50c, 50d, 50e · công thức màu `afp-design/app/prototype/man-50.js` |
| Contract CONSUME | Không gọi thêm endpoint; ảnh dựng xong đi qua `media-api.md` v0.1.2 như TASK-190 |
| Backend thật | Không đổi: máy chủ chỉ nhận ảnh JPEG, không biết bộ lọc hay khung |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J19 "Check-in" |
| Chain | TASK-188 đọc bài ở RD-60, RD-09, lưu bài · TASK-189 thẻ Check-in ở RD-08, RD-36 · TASK-190 chụp, chọn, tải ảnh · TASK-191 chọn nơi · TASK-192 viết và đăng · TASK-193 sửa, xoá, đổi người xem · **TASK-194 bộ lọc, khung ảnh** |

## 3. Yêu cầu chức năng

- **FR-T194-1 — Bộ lọc.** Dưới ảnh lớn có bốn nhóm "Du lịch", "Tông màu", "Phim", "Đen trắng" và dải bộ lọc của nhóm, đầu dải là "Gốc". Bấm thì ảnh đang xem đổi ngay. Mỗi ảnh một bộ lọc.
- **FR-T194-2 — Khung.** Chip "Khung ảnh" mở tấm bốn mẫu, xem trước bằng chính ảnh đó. Mỗi ảnh một khung.
- **FR-T194-3 — Tên nơi và ngày.** "Ảnh lấy liền", "Thẻ địa điểm" in tên nơi và ngày đi. Chưa chọn nơi thì xem trước ghi "Tên nơi"; đổi nơi hoặc ngày thì chữ đổi theo.
- **FR-T194-4 — Dựng và tải.** Ảnh gửi lên là ảnh đã có bộ lọc và khung, giống bản xem trước. Đổi bộ lọc hay khung của ảnh đã tải thì ảnh đó được dựng và tải lại.
- **FR-T194-5 — Khi không dựng được.** Báo rõ ảnh nào, giữ ảnh gốc, cho thử lại hoặc bỏ bộ lọc và khung.

## 4. Giao diện & Trạng thái

Theo `rd-50-check-in.md` bước 1 và tấm "Khung ảnh".

| Trạng thái | Hiển thị |
|---|---|
| Chưa có ảnh | Không hiện bộ lọc, khung |
| Đang xem một ảnh | Dải nhóm, dải bộ lọc, mục đang chọn có viền; chip "Khung ảnh" |
| Đang tải (đang dựng ảnh) | Vòng quay trên ảnh nhỏ như lúc tải; nhãn đọc "Ảnh {i}, đang chuẩn bị" |
| Lỗi | Dưới ảnh: "Không áp được bộ lọc hoặc khung cho ảnh này." · "Thử lại" · "Dùng ảnh gốc" |
| Mất mạng | Chọn bộ lọc, khung vẫn dùng được; tải thì theo TASK-190 |

Trợ năng: mỗi bộ lọc, khung là nút có tên và "đang chọn"; vùng chạm ≥ 48dp; cỡ chữ 130% thì dải vẫn cuộn ngang, không cắt chữ. Chữ in trong khung là một phần của ảnh, không đổi theo cỡ chữ hệ thống.

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới. Ảnh dựng xong là JPEG, cạnh dài không quá 2.048 px, không quá 10 MB, không có EXIF, tải với `kind = checkin` như TASK-190 §5.

Công thức bộ lọc, theo thứ tự áp dụng (nghĩa của từng phép như CSS filter):

| Nhóm | Bộ lọc |
|---|---|
| Du lịch | Biển: `saturate 1.35, hue-rotate -8°, brightness 1.05` · Đà Lạt: `saturate .8, hue-rotate 10°, brightness 1.08` · Phố cổ: `sepia .3, saturate 1.45, contrast 1.05` · Món ngon: `saturate 1.5, brightness 1.08, contrast 1.06` |
| Tông màu | Ấm: `sepia .28, saturate 1.25` · Lạnh: `hue-rotate 12°, saturate .85, brightness 1.04` · Tươi: `saturate 1.7, contrast 1.06` · Trong: `brightness 1.14, contrast .94` |
| Phim | Phim cũ: `sepia .45, contrast .92, brightness 1.06` · Phai màu: `saturate .55, contrast .86, brightness 1.12` · Đêm: `contrast 1.25, brightness .82, saturate 1.2` |
| Đen trắng | Đen trắng: `grayscale 1` · Tương phản: `grayscale 1, contrast 1.4` · Nâu xưa: `grayscale 1, sepia .5` |

## 5b. Data model & Migration

n/a: không lưu cục bộ. Lựa chọn bộ lọc, khung nằm cùng ảnh trong bộ nhớ của luồng.

## 6. Quy tắc nghiệp vụ & Biên

1. Luôn dựng từ ảnh gốc đã làm sạch, không dựng chồng lên bản đã dựng. "Gốc" và "Không khung" thì tải thẳng ảnh đã làm sạch, không nén thêm.
2. Bản xem trước và bản tải dùng chung một phép màu và một cách vẽ khung.
3. Ảnh có khung in tên nơi, ngày chỉ dựng và tải khi đã chọn nơi. Ở bước 1, các ảnh khác vẫn tải ngay khi bấm "Tiếp".
4. Đổi nơi hoặc ngày thì chỉ ảnh có khung in tên nơi, ngày phải dựng và tải lại.
5. Ngày in dạng "30/12/2026"; tên nơi dài thì tối đa hai dòng, cuối có dấu ba chấm.
6. Mỗi lần dựng một ảnh, để không giữ nhiều ảnh lớn trong bộ nhớ. Dựng xong mới vào hàng tải.
7. Đổi bộ lọc liên tiếp trong lúc đang dựng thì chỉ giữ lựa chọn cuối; bản cũ về muộn thì bỏ.
8. Bấm đăng khi còn ảnh đang dựng thì chờ như chờ tải (TASK-192 §4).
9. Ảnh đã có trên máy chủ (TASK-190 §6.10, gặp khi sửa bài) không có dải bộ lọc, khung: app chỉ có URL đã ký, không có ảnh gốc.
10. Ảnh dựng xong đi lại qua seam nén có sẵn; không có file nào khác import plugin nén ảnh (rule 03 luật 4).
11. Cách vẽ khung và phép màu nằm ở `domain`, dùng chung cho bản xem trước và bản tải. Lớp dựng ảnh ở `data`, provider của lớp này đặt ngay trong `photo_renderer.dart` và trả bản thật, state gọi qua provider nên test thay được bằng bản giả; state không gọi lên `presentation`.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Không dựng được ảnh (thiếu bộ nhớ, ảnh hỏng) | — | "Không áp được bộ lọc hoặc khung cho ảnh này." | "Thử lại", "Dùng ảnh gốc" |
| Ảnh dựng xong quá 10 MB | máy tự chặn | "Ảnh quá 10 MB. Hãy chọn ảnh nhỏ hơn." (câu có sẵn) | Như TASK-190 §7 |
| Lỗi khi tải | như TASK-190 §7 | như TASK-190 §7 | như TASK-190 §7 |

## 8. NFR liên quan

- NFR-03 và AC-NN-87.1: bản dựng không mang EXIF của ảnh gốc.
- NFR-10, NFR-11: theo §4.
- Hiệu năng: PRD không đặt ngưỡng cho việc dựng ảnh. Đo trên máy thử, ảnh 2.048 px có bộ lọc và khung, ghi số vào journal; quá 2 giây một ảnh thì báo lại trước khi merge.

## 9. Acceptance Criteria (EARS)

- **AC-T194-1** — WHEN người dùng chọn một bộ lọc hoặc khung, THE SYSTEM SHALL đổi ngay ảnh đang xem và không đổi ảnh khác.
- **AC-T194-2** — WHEN tải ảnh lên, THE SYSTEM SHALL gửi bản đã có bộ lọc và khung mà người dùng thấy.
- **AC-T194-3** — WHEN khung có in tên nơi, ngày, THE SYSTEM SHALL in đúng nơi và ngày của bài lúc đăng.
- **AC-T194-4** — IF không dựng được ảnh, THEN THE SYSTEM SHALL giữ ảnh gốc và cho người dùng chọn thử lại hoặc dùng ảnh gốc.
- **AC-T194-5** — THE SYSTEM SHALL không gửi vị trí nằm trong ảnh, kể cả khi ảnh có bộ lọc hoặc khung (AC-NN-87.1).

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T194-1 | unit | "Đen trắng" trên điểm màu (200, 100, 50) | Ba kênh bằng nhau, giá trị 118 (0,2126·200 + 0,7152·100 + 0,0722·50 = 117,65, làm tròn; cho lệch 1) |
| TC-T194-2 | unit | "Gốc" | Không đổi điểm màu nào; không gọi bước dựng |
| TC-T194-3 | unit | Đủ danh sách | 14 bộ lọc, đúng nhóm, đúng thứ tự ở §5 |
| TC-T194-4 | unit | Dựng ảnh 40×30 với "Cuộn phim" | Ảnh ra được, tỉ lệ ảnh bên trong không méo |
| TC-T194-5 | unit | Khung in tên nơi 80 ký tự | Tối đa hai dòng, không tràn khung |
| TC-T194-6 | seam | Nén ảnh đã dựng: bình thường; quá 10 MB; plugin lỗi | JPEG không EXIF; báo quá lớn; báo không dùng được, không ném lỗi |
| TC-T194-7 | state | Đổi bộ lọc của ảnh 2 đã tải | Chỉ ảnh 2 dựng và tải lại, `mediaId` mới |
| TC-T194-8 | state | Bấm Biển, Ấm, Phim cũ liền nhau | Bản cuối là Phim cũ; đúng một lượt tải |
| TC-T194-9 | state | Ảnh 1 không khung, ảnh 2 "Thẻ địa điểm"; bấm Tiếp; rồi chọn nơi | Ảnh 1 tải ngay; ảnh 2 chỉ tải sau khi có nơi |
| TC-T194-10 | state | Đổi ngày ở bước 3 | Chỉ ảnh có khung in ngày dựng và tải lại |
| TC-T194-11 | state | Dựng lỗi; "Thử lại"; "Dùng ảnh gốc" | Giữ ảnh; dựng lại; tải ảnh gốc |
| TC-T194-12 | widget | Chọn nhóm Phim, bấm Đêm ở ảnh 1, xem ảnh 2 | Ảnh 2 vẫn "Gốc"; quay lại ảnh 1 thì Đêm đang chọn |
| TC-T194-13 | widget | Tấm Khung ảnh khi chưa chọn nơi, khi đã chọn | "Tên nơi"; tên nơi thật và ngày đi |
| TC-T194-14 | widget | Mở màn ảnh với một ảnh đã có trên máy chủ và một ảnh mới thêm | Ảnh trên máy chủ không có dải bộ lọc; ảnh mới có |
| TC-T194-15 | widget | Đang dựng; dựng lỗi; chưa có ảnh; mất mạng | Theo §4 |
| TC-T194-16 | widget | 360×640, cỡ chữ 130% | `tester.takeException()` là `null` |

SP: SP-58 (`TEST_PLAN.md`, cùng PR spec).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:** tách chuỗi bảy phiếu.

**Giả định:**
- **A1** — Công thức màu lấy từ bản chạy thử `man-50.js`, vì trang design chỉ ghi tên bộ lọc. Nhân gộp các phép màu có thể lệch rất nhẹ so với trình duyệt ở vùng cháy sáng; bản xem trước và bản tải luôn giống nhau.
- **A2** — Phiếu này phải làm sau TASK-192, khác bảng tách đã trình (lúc đó ghi sau TASK-190), vì hai khung cần nơi và ngày của bài.
- **A3** — Chưa có phiếu này thì check-in vẫn dùng đủ, chỉ không có bộ lọc và khung.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/checkin/domain/photo_look.dart` — tạo mới (bộ lọc, khung)
- `lib/features/checkin/domain/photo_painter.dart` — tạo mới (phép màu, cách vẽ khung, dùng chung)
- `lib/features/checkin/data/photo_renderer.dart` — tạo mới (dựng bản tải)
- `lib/features/checkin/presentation/widgets/photo_look_bar.dart` — tạo mới (dải bộ lọc, tấm khung)
- `lib/features/checkin/domain/checkin_photo.dart` — sửa
- `lib/features/checkin/state/checkin_photos_controller.dart` — sửa
- `lib/features/checkin/state/checkin_form_controller.dart` — sửa (báo nơi, ngày đổi)
- `lib/features/checkin/presentation/checkin_photos_screen.dart` — sửa
- `lib/features/checkin/presentation/widgets/checkin_photo_strip.dart` — sửa
- `lib/features/checkin/presentation/checkin_flow.dart` — sửa
- `lib/core/media/image_sanitizer.dart` — sửa (nén ảnh đã dựng)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh)
- `test/support/fake_image_source.dart` — sửa
- `test/core/media/image_sanitizer_test.dart` — sửa (thêm ca)
- `test/features/checkin/photo_look_test.dart` — tạo mới
- `test/features/checkin/photo_renderer_test.dart` — tạo mới
- `test/features/checkin/checkin_photos_controller_test.dart` — sửa (thêm ca)
- `test/features/checkin/checkin_photos_screen_test.dart` — sửa (thêm ca)
- `test/features/checkin/checkin_flow_test.dart` — sửa (thêm ca)
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
