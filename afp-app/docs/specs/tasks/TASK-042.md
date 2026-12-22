# TASK-042: RD-16 — Lịch trình xin visa tiếng Anh, thông tin hộ chiếu chỉ ở máy

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-041-xuat-lich-trinh (2/2) — TASK-041 bảng lịch trình (RD-16, 16b, 16c) + seam `lib/core/export/` → **TASK-042 lịch trình xin visa (RD-16d, 16e, 16f)**
**Dependencies**: TASK-041 (blocks) — dùng `buildA4Pdf`, `PdfFonts`, `FileExportService`, tấm `export_sheet.dart`, `A4Preview`, phông `assets/fonts/` · TASK-041 và các phiếu nhóm Chuyến đi khác (file) — cùng sửa `lib/core/l10n/strings.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 032, 034, 035, 037, 038, 039, 040, 041, 043, 044) · `lib/core/l10n/strings.dart` (028, 029, 030, 031, 032, 033, 034, 040, 041) · `lib/core/export/file_export_service.dart` (037, 041, 044) · `lib/features/trip_export/presentation/export_sheet.dart` (041). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Du khách nước ngoài xin visa Việt Nam cần một bản lịch trình tiếng Anh. Phiếu này:

- Tấm "Xuất lịch trình" (TASK-041) thêm dòng "Lịch trình xin visa".
- Màn "Lịch trình xin visa" (RD-16d): bốn ô thông tin hộ chiếu, chip mục đích, khối quyền riêng tư, khối lưu ý, ba nút tải.
- Kiểm thông tin trước khi tạo tệp (RD-16e, AC-CD-50.1).
- Tạo tệp "Schedule of Stay" bằng tiếng Anh trên máy, PDF hoặc ảnh PNG, rồi mở màn xem tệp (RD-16f) có nút gửi.
- Thông tin hộ chiếu chỉ ở bộ nhớ của màn, **không lưu lại, không gửi máy chủ**, xoá khi rời màn (AC-CD-50.2, NFR-04).

**Ngoài phạm vi:**
- Xuất Word (`.docx`): không có package đã duyệt để tạo tệp Word. Xem §11 Q1.
- Lưu thông tin hộ chiếu để lần sau điền sẵn: trái AC-CD-50.2 và design. Xem §11 A1.
- Đọc lịch trình, nơi ở từ máy chủ: dùng `Trip` trong bộ nhớ như TASK-041.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-50 (`PRD.md:776`): AC-CD-50.1 (thiếu thông tin thì báo, chưa tạo tệp), AC-CD-50.2 (rời màn thì xoá thông tin hộ chiếu khỏi máy; không bao giờ gửi máy chủ). R-10.2, R-10.3. NFR-04 (`PRD.md:1242`: thông tin hộ chiếu không rời máy). FR-CD-41 AC-CD-41.1 |
| Feature List v1.6 | F-50 · **Could · Cần CR** (`FEATURE-LIST.md:228`); SCR-EU-16 khung 16d, 16e, 16f |
| Design | `specs/afp-design/app/pages/rd-16-xuat-lich-trinh.md`: "Bố cục" (tấm, màn Lịch trình xin visa, màn xem tệp), bảng Trạng thái (dòng "Đang tạo", "Đã lưu", "Thiếu thông tin hộ chiếu"), bảng Dữ liệu (dòng "Nơi ở từng đêm", "Thông tin hộ chiếu, mục đích"), "Tiêu chí hiển thị", "Ghi chú" (hộ chiếu là dữ liệu cá nhân, Luật 91/2025), khung RD-16d, 16e, 16f. Export `specs/afp-design/app/exports/screens/rd-16-xuat-lich-trinh.png`, `rd-16-xuat-lich-trinh@states.png`. Prototype `spikes/design/man-16.js` (`SCREEN.visa16`, `save16`, `SCREEN.doc16`, `WHY16`, `clear16`). `MASTER.md` §5 "Biểu mẫu thiếu ô", §8 |
| Rule | 00-authority §D (quyền riêng tư không nới), 03 luật 4, 04 (không log dữ liệu cá nhân), 08 |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-041: seam, phông, tấm, Bảng lịch trình. TASK-042: mẫu xin visa, kiểm hộ chiếu, raster ảnh, màn xem tệp |

## 3. Yêu cầu chức năng

- **FR-T042-1 — Lối vào.** `export_sheet.dart` thêm dòng thứ hai: icon con dấu, "Lịch trình xin visa", phụ "Mẫu tiếng Anh nộp đại sứ quán, có thông tin hộ chiếu. Xuất PDF, Word hoặc ảnh." (đúng chữ design; Word xem §11 Q1), mũi tên. Chạm thì đóng tấm, mở `VisaFormScreen(trip)`.
- **FR-T042-2 — Màn "Lịch trình xin visa" (RD-16d).** `visa_form_screen.dart`, theo "Bố cục" của design:
  - Câu mở đầu "Bản lịch trình khổ A4 bằng tiếng Anh theo mẫu "Schedule of Stay", để in nộp đại sứ quán hoặc mang theo khi xuất nhập cảnh."
  - Bốn ô:
    - "Họ tên (như trong hộ chiếu)", tự viết hoa (`TextCapitalization.characters`), câu dưới "Nhập đúng tên in trên hộ chiếu. Có thể nhập cho người khác đi cùng chuyến.";
    - "Quốc tịch (tiếng Anh)", gợi ý "Ví dụ: Korean";
    - "Số hộ chiếu", tự viết hoa;
    - "Điện thoại hoặc email liên hệ" (bàn phím email).
  - Mọi ô: `autocorrect: false`, `enableSuggestions: false`, `enableIMEPersonalizedLearning: false` (bàn phím không học dữ liệu hộ chiếu), không `autofillHints`.
  - "Mục đích chuyến đi": ba chip chọn một "Du lịch", "Công tác", "Thăm thân", mặc định "Du lịch".
  - Khối icon khiên: "Thông tin hộ chiếu chỉ dùng để tạo tệp ngay trên máy này: không gửi lên máy chủ và không được lưu lại."
  - Khối thông tin: "Đây là kế hoạch do bạn tự lập, không phải xác nhận đặt chỗ. Đại sứ quán có thể yêu cầu vé máy bay, đặt phòng và giấy tờ khác, hãy xem danh mục hồ sơ chính thức."
  - Chân màn: nhãn "Tải xuống", nút chính "PDF", nút viền "Ảnh" (§11 Q1 về "Word").
- **FR-T042-3 — Kiểm thông tin (RD-16e).** Hàm thuần `validatePassport(PassportForm f)` trong `schedule_of_stay.dart`, đúng `save16` của prototype:
  - Họ tên trống → "Nhập họ tên như trong hộ chiếu.";
  - Quốc tịch trống → "Nhập quốc tịch bằng tiếng Anh.";
  - Số hộ chiếu trống → "Nhập số hộ chiếu."; có nhưng không khớp `^[A-Za-z0-9]{6,9}$` (sau khi bỏ khoảng trắng hai đầu) → "Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số.";
  - Ô liên hệ không bắt buộc.
  - Chạm "PDF" hoặc "Ảnh" khi có lỗi: không tạo tệp; lỗi hiện dưới từng ô; con trỏ về ô lỗi đầu tiên (MASTER §5). Gõ vào ô nào thì lỗi ô đó mất.
- **FR-T042-4 — Dữ liệu mẫu Schedule of Stay.** Hàm thuần `scheduleOfStayFrom(Trip trip, PassportForm f, VisaPurpose p)`:
  - Tiêu đề "SCHEDULE OF STAY"; dòng "Viet Nam · {dd/mm ngày đầu} – {dd/mm ngày cuối}/{năm}".
  - Các dòng Full name (viết hoa), Nationality, Passport No. (viết hoa), Purpose (`Tourism` · `Business` · `Visiting relatives`), Contact (trống thì "—").
  - Bảng Date (`dd/mm`) · City · Accommodation · Plan mỗi ngày một dòng:
    - City: chuyến một điểm đến thì tên điểm đến; nhiều điểm đến thì tên các điểm đến nối bằng ", " (§11 Q3);
    - Accommodation: tên điểm dừng loại `StopKind.bed` của ngày đó; không có thì "—"; đêm cuối luôn "—";
    - Plan: tên các điểm dừng khác `bed`, nối ", "; không có thì "—".
  - Câu cuối "This is a self-made travel plan, not a booking confirmation."
  - Tên tệp `Schedule-of-Stay.pdf` hoặc `Schedule-of-Stay.png`.
  - `toPdfSpec()` dựng `PdfPageSpec` cho seam của TASK-041 (`fields` cho năm dòng thông tin, `table` cho bảng).
- **FR-T042-5 — Tạo tệp và màn xem tệp (RD-16f).**
  - Controller (`visa_form_controller.dart`) dựng spec → `buildA4Pdf`.
  - "Ảnh" thì thêm bước raster trang đầu thành PNG bằng hàm mới `rasterFirstPageToPng(Uint8List pdf, {double dpi = 150})` trong `lib/core/export/file_export_service.dart` (chỉ file này import `printing`, dùng `Printing.raster`).
  - Lưu bằng `saveToDownloads` của TASK-041.
  - Đang tạo: nút đã bấm đổi thành "Đang tạo…", cả hai nút khoá.
  - Xong: snackbar "Đã lưu "{tên tệp}" vào Tải xuống." rồi mở `VisaFileScreen`:
    - thanh trên có nút đóng, tên tệp, nút "Gửi tệp" (icon chia sẻ);
    - thân là trang A4 tiếng Anh (`A4Preview` của TASK-041, nền trắng, `Semantics` ngôn ngữ `en`).
  - "Gửi tệp" gọi `share(fileName, bytes, mime)`, báo "Đã mở bảng chia sẻ của điện thoại."
  - Lỗi dựng, raster, ghi tệp: snackbar `l.stateErrorMessage`, nút mở lại, các ô giữ nguyên.
- **FR-T042-6 — Thông tin hộ chiếu chỉ ở máy, xoá khi rời màn.**
  - `PassportForm` chỉ sống trong một `NotifierProvider.autoDispose` gắn với màn visa và các `TextEditingController` của màn. Không ghi vào `shared_preferences`, `flutter_secure_storage`, tệp, `AppState`, hay bất kỳ provider sống lâu nào.
  - Rời màn (nút quay lại, cử chỉ hệ thống, đóng màn xem tệp về RD-11) thì controller và text controller bị huỷ; mở lại màn thì bốn ô trống, chip về "Du lịch".
  - `VisaFileScreen` nhận bytes tệp và `ScheduleOfStay` đã dựng qua tham số, không đọc lại form.
  - Bytes tệp gửi đi ghi tạm rồi xoá (TASK-041 `share`).
  - Không đưa giá trị ô vào log, `debugPrint`, thông báo lỗi, Crashlytics, hay `toString()` của lớp dữ liệu (`PassportForm.toString()` không in giá trị).

## 4. Giao diện & Trạng thái

Màn: Lịch trình xin visa (RD-16d, 16e) và màn xem tệp (RD-16f); thêm một dòng vào tấm RD-16. Design: `rd-16-xuat-lich-trinh.md` + export `rd-16-xuat-lich-trinh.png`, `rd-16-xuat-lich-trinh@states.png`; prototype `man-16.js`. Component có sẵn: `AppButton(busy:)`, chip chọn một Material 3, `TextField` theo theme, khối thông tin như `AppBanner`; trang A4 dùng lại `A4Preview` (TASK-041). Token từ `lib/core/design_system/tokens/`.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-16 | Chọn kiểu xuất | Tấm có thêm "Lịch trình xin visa" | Chạm dòng |
| RD-16d | Trống | Bốn ô trống, chip "Du lịch", hai khối, nút "PDF", "Ảnh" | Nhập |
| RD-16e | Thiếu thông tin | Lỗi dưới từng ô, con trỏ ở ô lỗi đầu | Sửa ô, lỗi mất khi gõ |
| RD-16d | Đang tạo | Nút đã bấm "Đang tạo…", các nút tải khoá | Chờ |
| RD-16d | Đã lưu | Snackbar "Đã lưu "Schedule-of-Stay.pdf" vào Tải xuống." rồi mở RD-16f | — |
| RD-16f | Tệp đã tạo | Trang SCHEDULE OF STAY, thanh trên có tên tệp và nút gửi | "Gửi tệp" · đóng |
| — | Đã gửi | Snackbar "Đã mở bảng chia sẻ của điện thoại." | — |
| — | Lỗi tạo hoặc lưu | Snackbar `l.stateErrorMessage`, ô giữ nguyên | Bấm lại |

**4 trạng thái chuẩn không áp:** màn không đọc dữ liệu máy chủ (lịch trình từ `Trip` trong bộ nhớ, thông tin hộ chiếu do người dùng nhập); tạo tệp không cần mạng (design bảng Trạng thái).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi máy chủ, không repository, không fixture. Thông tin hộ chiếu **không bao giờ** đi vào request nào (AC-CD-50.2).

| Vùng (design, bảng Dữ liệu) | Field contract (tương lai) | Nguồn ở phiếu này | Khi thiếu |
|---|---|---|---|
| Ngày, thành phố | `Trip.startDate`, `endDate`, `destinations[].name` | `Trip.start`, `end`, `destinations` | Không xảy ra |
| Nơi ở từng đêm | `lodgingOptions[].choices[]` có `isUsedForCost = true` (`itinerary.md`) | Điểm dừng `StopKind.bed` của ngày | "—" |
| Hoạt động | `days[].activities[].place.name` | `PlanDay.stops[].name` | "—" |
| Thông tin hộ chiếu, mục đích | Không có, chỉ trên máy | `PassportForm` trong bộ nhớ của màn | Bắt buộc trừ ô liên hệ |

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration. Thông tin hộ chiếu chỉ ở bộ nhớ của màn. Tệp người dùng chủ động tải về là tệp của người dùng (§6).

## 6. Quy tắc nghiệp vụ & Biên

- **Không rời máy** (NFR-04, R-10.2): không có lời gọi mạng nào trong luồng; phông, dựng PDF, raster đều cục bộ.
- **Không lưu lại** (AC-CD-50.2; khối khiên trên màn nói đúng điều này): rời màn là mất. Lần sau người dùng nhập lại.
- **Tệp đã tải**: khi người dùng chạm "PDF" hoặc "Ảnh", tệp chứa thông tin hộ chiếu được ghi vào thư mục Tải xuống của app theo đúng design ("Đã lưu … vào Tải xuống"). Đây là tệp người dùng chủ động tạo; app không đọc lại, không gửi. Xem §11 A2.
- **Nhập cho người khác**: được (câu dưới ô Họ tên); app không so với tên tài khoản.
- **Viết hoa**: Họ tên và Số hộ chiếu in hoa trong tệp, kể cả khi người dùng gõ chữ thường.
- **Kiểm số hộ chiếu**: chỉ kiểm độ dài 6–9 và chữ cái, chữ số; không kiểm theo quốc gia.
- **Chữ tiếng Việt trong tệp tiếng Anh**: tên nơi giữ nguyên tiếng Việt có dấu (phông Be Vietnam Pro đủ dấu).
- **Trợ năng**: ô lỗi có `errorText` để trình đọc màn hình đọc lỗi; chip có trạng thái chọn; vùng chạm ≥48dp; cỡ chữ 130% không vỡ chân màn (hai nút xuống dòng nếu cần).

## 7. Xử lý lỗi

| Điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| Thiếu hoặc sai thông tin hộ chiếu | — | bốn câu của FR-T042-3 (design bảng Trạng thái) | — | Lỗi dưới ô, con trỏ về ô lỗi đầu |
| Dựng PDF lỗi | — | — | — | Snackbar `l.stateErrorMessage` |
| Raster ảnh lỗi | — | — | — | Snackbar `l.stateErrorMessage` |
| Ghi tệp, chia sẻ lỗi | — | — | — | Snackbar `l.stateErrorMessage` |

Không có mã lỗi contract: phiếu không gọi máy chủ. Thông báo lỗi không chứa giá trị ô.

## 8. NFR liên quan

- NFR-04: thông tin hộ chiếu không rời máy; tệp dựng trên máy.
- Quyền riêng tư (`00-authority` §D, Luật 91/2025): không log dữ liệu cá nhân; không lưu; bàn phím không học (`enableIMEPersonalizedLearning: false`).
- **Data safety:** không thu, không gửi dữ liệu mới; thông tin hộ chiếu xử lý trên máy, không truyền đi, nên không phải khai là "thu thập" (định nghĩa của Google Play). Ghi rõ điểm này vào checklist phát hành.
- Mục tiêu đề xuất, chưa có nguồn PRD: tạo PDF ≤2 giây, PNG ≤3 giây trên máy tầm trung. Số đo ghi journal.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Lịch trình xin visa" ở tấm Xuất lịch trình THE SYSTEM SHALL mở màn có bốn ô trống, chip "Du lịch" đang chọn và khối "Thông tin hộ chiếu chỉ dùng để tạo tệp ngay trên máy này: không gửi lên máy chủ và không được lưu lại."
- AC-2: IF người dùng chạm "PDF" khi thiếu họ tên, quốc tịch hoặc số hộ chiếu THEN THE SYSTEM SHALL không tạo tệp, hiện lỗi dưới từng ô thiếu và đưa con trỏ về ô lỗi đầu tiên.
- AC-3: IF số hộ chiếu chỉ có 3 ký tự THEN THE SYSTEM SHALL báo "Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số." và không tạo tệp.
- AC-4: WHEN thông tin hợp lệ và người dùng chạm "PDF" hoặc "Ảnh" THE SYSTEM SHALL hiện "Đang tạo…", dựng tệp trên máy không gọi mạng, báo "Đã lưu "Schedule-of-Stay.pdf" vào Tải xuống." (hoặc `.png`) và mở màn xem tệp có trang SCHEDULE OF STAY.
- AC-5: WHEN người dùng rời màn Lịch trình xin visa THE SYSTEM SHALL xoá họ tên, quốc tịch, số hộ chiếu, liên hệ khỏi bộ nhớ; WHEN mở lại màn THE SYSTEM SHALL hiện bốn ô trống.
- AC-6: THE SYSTEM SHALL NOT gửi thông tin hộ chiếu lên máy chủ, ghi vào kho lưu trên máy, hay ghi vào log ở bất kỳ bước nào.
- AC-7: WHEN người dùng chạm "Gửi tệp" ở màn xem tệp THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với tệp vừa tạo.

## 10. Test Cases

Test mới theo TDD (`test(TASK-042)` đỏ trước `feat(TASK-042)`, trừ khi `00-authority` §B). Test widget thay `fileExportServiceProvider` bằng bản giả. Test của TASK-041 phải xanh, không sửa expected (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `validatePassport`: tất cả trống · chỉ họ tên và số `M12` (khung RD-16e của prototype) · đủ, số ` m1234567 ` | Ba lỗi đúng chữ · lỗi quốc tịch và "Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số." · không lỗi | — |
| TC-02 | `validatePassport`: số 10 ký tự · có dấu "-" · ô liên hệ trống | Lỗi độ dài · lỗi · không lỗi | — |
| TC-03 | `scheduleOfStayFrom`: chuyến Đà Nẵng 3 ngày, ngày 1 và 2 có điểm dừng `bed`, mục đích "Công tác", họ tên "kim min ji" | Full name `KIM MIN JI`, Purpose `Business`, Contact "—"; Accommodation ngày 1, 2 là tên nơi ở, ngày 3 "—"; Plan không có tên nơi ở | — |
| TC-04 | `scheduleOfStayFrom`: chuyến hai điểm đến · ngày không có điểm dừng nào | City nối ", " · Plan "—" | — |
| TC-05 | `PassportForm.toString()` có số hộ chiếu `M12345678` | Chuỗi không chứa `M12345678` | — |
| TC-06 | Widget: tấm → "Lịch trình xin visa" | Màn đủ câu mở đầu, bốn ô, chip "Du lịch" chọn, hai khối, "PDF", "Ảnh" | — |
| TC-07 | Widget: chạm "PDF" khi trống → gõ vào ô Họ tên | Ba lỗi hiện, ô Họ tên có focus, bản giả không nhận `saveToDownloads` · lỗi ô Họ tên mất, lỗi hai ô kia còn | — |
| TC-08 | Widget: điền đủ → "PDF" (bản giả trả sau một nhịp) | "Đang tạo…", hai nút khoá; bản giả nhận `Schedule-of-Stay.pdf`, bytes bắt đầu `%PDF`; snackbar "Đã lưu "Schedule-of-Stay.pdf" vào Tải xuống."; màn xem tệp có "SCHEDULE OF STAY" và `KIM MIN JI` | — |
| TC-09 | Widget: điền đủ → "Ảnh" (thay `rasterFirstPageToPng` bằng bản giả) | Bản giả nhận `Schedule-of-Stay.png`, mime `image/png` | — |
| TC-10 | Widget: điền đủ → quay lại RD-11 → mở lại màn visa | Bốn ô trống, chip "Du lịch"; provider của form đã bị huỷ (kiểm `ProviderContainer` không còn giữ state) | — |
| TC-11 | Widget: màn xem tệp → "Gửi tệp" | Bản giả nhận `share` với tên tệp và mime đúng; snackbar "Đã mở bảng chia sẻ của điện thoại." | — |
| TC-12 | Widget: bản giả `saveToDownloads` trả `Err` | Snackbar `stateErrorMessage`, không mở màn xem tệp, ô giữ nguyên | — |
| TC-13 | `rasterFirstPageToPng` với PDF một trang dựng từ `buildA4Pdf` (chỉ chạy khi môi trường test có PDFium; không có thì `skip` kèm lý do) | Bytes bắt đầu bằng chữ ký PNG `89 50 4E 47` | — |

Màn không có dữ liệu máy chủ, nên không có case 4 trạng thái; lý do ở §4. Không gọi AI, không cần eval case.

**Ảnh máy thật** (rule 08): RD-16d, 16e, 16f; mở tệp PDF và PNG đã lưu trên máy, kiểm chữ; so với `rd-16-xuat-lich-trinh@states.png`, ghi journal.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** chỉ UI + dữ liệu giả; package của chain gật ở TASK-041 (`printing` dùng ở phiếu này cho ảnh PNG).

**Cần Sang xác nhận khi duyệt:**
- **A0 (CR):** F-50 là **Could · Cần CR** (`FEATURE-LIST.md:228`). Phiếu coi lần chốt 22/12 là quyết định dựng; cần CR riêng thì dừng trước `/implement-task`.
- **A1 (không dùng `flutter_secure_storage`):** hướng dẫn giao phiếu đề xuất lưu thông tin hộ chiếu bằng `flutter_secure_storage`. Phiếu **không** làm vậy, vì PRD AC-CD-50.2 ("rời màn Then thông tin hộ chiếu bị xoá khỏi máy"), design ("không được lưu lại", tiêu chí "rời màn … bị xoá khỏi máy") và khối khiên trên màn đều nói không lưu; CLAUDE.md: vênh nhau thì theo PRD. `flutter_secure_storage` cũng chưa có trong `pubspec.yaml`. Nếu Sang muốn điền sẵn lần sau thì phải sửa PRD AC-CD-50.2, sửa câu trên màn, rồi thêm FR lưu bằng `flutter_secure_storage` (đã duyệt ở rule 02, cần ghim), có nút xoá dữ liệu đã lưu.
- **A2 (tệp chứa hộ chiếu):** tệp PDF/PNG người dùng tải về có thông tin hộ chiếu và nằm lại trong thư mục Tải xuống của app (gỡ app thì mất). Design và PRD cho phép ("Tệp lưu vào thư mục Tải xuống"). Không tự xoá tệp người dùng đã tải.

**Câu hỏi mở:**
- **Q1 (Word):** design có nút "Word" và câu "Xuất PDF, Word hoặc ảnh". Chưa có package đã duyệt tạo `.docx` (tệp Word là gói zip XML, cần ít nhất một thư viện zip như `archive`). Phiếu chỉ làm "PDF" và "Ảnh", bỏ nút "Word"; câu phụ ở tấm giữ nguyên chữ design tới khi Sang quyết. Hai đường: (a) gật thêm package (vd `archive`, MIT) và làm phiếu Word riêng; (b) bỏ Word khỏi design và PRD mô tả (sửa câu phụ ở tấm và design page). Đề xuất (b), vì PDF và ảnh đủ để in nộp.
- **Q2 (thư mục Tải xuống):** như TASK-041 §11 Q2.
- **Q3 (City):** `Trip` trong bộ nhớ không biết ngày nào ở điểm đến nào. Chuyến nhiều điểm đến tạm ghi mọi điểm đến ở mỗi ngày. Khi lịch trình đọc từ máy chủ, lấy theo ngày.
- **Q4 (ảnh nhiều trang):** "Ảnh" chỉ raster trang đầu (prototype một trang). Chuyến dài hơn một trang A4 thì ảnh thiếu phần sau; khi đó đề xuất người dùng dùng PDF. Cần Sang chốt có báo câu gì không (design chưa có chữ).
- **Rủi ro package:** `printing` 6.0.0 (Apache-2.0, DavBfr) dùng PDFium native cho `Printing.raster`; test raster trên máy CI có thể không chạy được (TC-13 có `skip`). Ghim ở TASK-041.

## 12. Files to Create/Modify

- `lib/core/export/file_export_service.dart` — sửa (thêm `rasterFirstPageToPng`)
- `lib/features/trip_export/domain/schedule_of_stay.dart` — tạo mới (`PassportForm`, `VisaPurpose`, `validatePassport`, `scheduleOfStayFrom`, `toPdfSpec`)
- `lib/features/trip_export/state/visa_form_controller.dart` — tạo mới
- `lib/features/trip_export/presentation/export_sheet.dart` — sửa
- `lib/features/trip_export/presentation/visa_form_screen.dart` — tạo mới
- `lib/features/trip_export/presentation/visa_file_screen.dart` — tạo mới
- `lib/core/l10n/strings.dart` — sửa
- `test/features/trip_export/schedule_of_stay_test.dart` — tạo mới
- `test/features/trip_export/visa_form_screen_test.dart` — tạo mới
- `test/core/export/file_export_service_test.dart` — tạo mới (TC-13)

Tổng 10 file, trong trần 24. Không thêm package, không sửa `pubspec.yaml`, `AndroidManifest.xml`.
