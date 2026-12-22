# TASK-041: RD-16 — Xuất bảng lịch trình PDF trên máy, bật tắt chi phí, gửi qua ứng dụng khác

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-041-xuat-lich-trinh (1/2) — **TASK-041 bảng lịch trình (RD-16, 16b, 16c) + seam `lib/core/export/`** → TASK-042 lịch trình xin visa (RD-16d, 16e, 16f)
**Dependencies**: none (blocks) · không gọi máy chủ (lịch trình đọc từ bộ nhớ, xem §5) · TASK-040 và các phiếu nhóm Chuyến đi khác (file) — cùng sửa `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`, `lib/core/l10n/strings.dart` · phiếu RD-15 Nhìn lại chuyến đi, RD-13 (file) — cùng thêm mục vào menu của `lib/features/trips/presentation/trips_screen.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 032, 034, 035, 037, 038, 039, 040, 042, 043, 044) · `lib/core/l10n/strings.dart` (028, 029, 030, 031, 032, 033, 034, 040, 042) · `.claude/rules/02-tech-stack.md` (031, 034, 035, 040, 044) · `lib/features/trips/presentation/trips_screen.dart` (035, 037, 043) · `lib/core/export/file_export_service.dart` (037, 042, 044) · `lib/features/trip_export/presentation/export_sheet.dart` (042). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

Chưa có cách nào đưa lịch trình ra khỏi app. Phiếu này:

- Thêm và ghim `pdf` 3.14.0, `printing` 6.0.0, `share_plus` 13.3.1, `path_provider` 2.1.7; dựng seam `lib/core/export/` (dựng PDF, lưu tệp, mở bảng chia sẻ). TASK-042 dùng lại seam này.
- Gói phông Be Vietnam Pro (OFL) vào `assets/fonts/` để PDF hiện đủ dấu tiếng Việt khi không có mạng.
- Lối vào: menu của một chuyến ở RD-11 thêm dòng "Xuất lịch trình", chỉ khi chuyến đã có lịch trình (AC-CD-41.1, R-10.1).
- Tấm "Xuất lịch trình" (RD-16) với dòng "Bảng lịch trình". Dòng "Lịch trình xin visa" do TASK-042 thêm.
- Màn "Bảng lịch trình" (RD-16b): công tắc "Gồm chi phí ước tính", trang A4 xem trước nền trắng, nút "Gửi" và "Tải PDF".
- Tấm "Gửi bảng lịch trình" (RD-16c): dòng "Ứng dụng khác" mở bảng chia sẻ của điện thoại.
- Dựng PDF hoàn toàn trên máy, không gửi lên máy chủ (AC-CD-49.3, NFR-04).

**Ngoài phạm vi:**
- Lịch trình xin visa, ảnh PNG, mẫu tiếng Anh: TASK-042. Word: §11 Q4 của TASK-042.
- Dòng "Trò chuyện của chuyến" trong RD-16c: RD-03 chưa có (FL-27). Xem §11 Q1.
- Đọc lịch trình từ máy chủ (`GET /itinerary/trips/{tripId}/itinerary`): lịch trình trong app hiện là bản trong bộ nhớ (`Trip.days`). Khi phiếu lịch trình đưa lên máy chủ, chỉ hàm dựng `ItinerarySheet` đổi nguồn (§5).
- Khối "Kể lại chuyến đi" của màn Quản lý chuyến đi (RD-11d): màn này chưa dựng; phiếu này chỉ thêm một dòng vào menu đang có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-49 (`PRD.md:766`): AC-CD-49.1 (A4 nền trắng kể cả nền tối; thiếu giá ghi "chưa gồm"), 49.2 ("Đã lưu "<tên tệp>" vào Tải xuống."), 49.3 (dựng trên máy). FR-CD-41 AC-CD-41.1 (chưa có lịch trình thì không mở được mục xuất). R-10.1, R-10.3. NFR-04 (`PRD.md:1242`) |
| Feature List v1.6 | F-49 · **Could · Cần CR** (`FEATURE-LIST.md:227`); SCR-EU-16 (`FEATURE-LIST.md:92`), lối vào 11d |
| Design | `specs/afp-design/app/pages/rd-16-xuat-lich-trinh.md`: "Đi vào và đi ra", "Bố cục" (tấm, màn Bảng lịch trình, tấm Gửi), bảng Trạng thái (dòng "Tắt chi phí", "Thiếu giá", "Đang tạo", "Đã lưu", "Đã gửi"), bảng Dữ liệu, "Tiêu chí hiển thị", khung RD-16, 16b, 16c. Export `specs/afp-design/app/exports/screens/rd-16-xuat-lich-trinh.png`, `rd-16-xuat-lich-trinh@states.png`. Prototype `spikes/design/man-16.js` (`paper16`, `fee16`, `fname16`, `OVER.send16`). `rd-11-chuyen-di-cua-toi.md` dòng 35, 91 (chỉ khi đã có lịch trình). `MASTER.md` §7 (nhãn "chưa gồm", "Ước tính chưa đủ", "Tạm tính 1 người"), §8 |
| Rule | 02 ("Dựng PDF, Word, video trên máy" chờ ADR-AP → gật trong phiếu), 03 luật 4, 04, 08, 00-authority §C |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-041: seam xuất tệp, phông, tấm chọn kiểu, Bảng lịch trình, Gửi. TASK-042: mẫu xin visa, kiểm thông tin hộ chiếu, ảnh PNG, màn xem tệp |

## 3. Yêu cầu chức năng

- **FR-T041-1 — Thêm package, phông và seam xuất tệp.** Ghim (không `^`): `pdf: 3.14.0`, `printing: 6.0.0`, `share_plus: 13.3.1`, `path_provider: 2.1.7`. Mỗi package chỉ import ở một file trong `lib/core/export/` (rule 03 luật 4):
  - `lib/core/export/pdf_document_builder.dart` (chỉ file này import `pdf`): mô hình trung tính `PdfPageSpec { List<String> headerLines; List<(String, String)> fields; PdfTableSpec? table; List<PdfNote> footer; }` và `PdfTableSpec { columns, rows }` (dòng thường, dòng tiêu đề ngày trải hết cột, ô chữ nghiêng). `Future<Uint8List> buildA4Pdf(PdfPageSpec spec, PdfFonts fonts)`: khổ A4, nền trắng, nhiều trang khi bảng dài (`MultiPage`). `PdfFonts.load()` đọc `assets/fonts/BeVietnamPro-Regular.ttf`, `-Bold.ttf`, `-Italic.ttf` qua `rootBundle`. Không tải phông qua mạng (`PdfGoogleFonts` cấm dùng).
  - `lib/core/export/file_export_service.dart` (chỉ file này import `path_provider`, `share_plus`, và `printing` ở TASK-042): abstract `FileExportService` với `Future<Result<SavedFile>> saveToDownloads(String fileName, Uint8List bytes)` và `Future<Result<void>> share(String fileName, Uint8List bytes, String mimeType)`. Bản thật `DeviceFileExportService`: lưu vào `getDownloadsDirectory()` (§11 Q2), trùng tên thì thêm hậu tố ` (2)`; chia sẻ ghi tệp vào `getTemporaryDirectory()`, gọi `SharePlus.instance.share(ShareParams(files: [XFile(path, mimeType: …)]))`, xong thì xoá tệp tạm. Lỗi ghi tệp trả `Err`, không throw. `fileExportServiceProvider` mặc định trỏ bản thật; test thay bằng bản giả ghi nhận lời gọi.
  - Thêm bốn dòng vào bảng "Dependency đã duyệt" ở `02-tech-stack.md` (§11 "Rủi ro package" có license và bảo trì), duyệt `Sang · 22/12/2026 (00-authority §C)`. Dòng "Dựng PDF, Word, video trên máy" ở "Hạng mục cần ADR-AP" ghi thêm "PDF, ảnh: `pdf`, `printing` đã duyệt (TASK-041, 042); Word, video còn chờ".
  - Phông: thêm `assets/fonts/BeVietnamPro-Regular.ttf`, `BeVietnamPro-Bold.ttf`, `BeVietnamPro-Italic.ttf` và `assets/fonts/OFL.txt` (giấy phép SIL Open Font License 1.1, chép nguyên văn từ bản phát hành chính thức của Be Vietnam Pro); khai `assets/fonts/` trong `pubspec.yaml`. Chỉ dùng cho PDF; giao diện app không đổi phông.
- **FR-T041-2 — Dữ liệu bảng lịch trình.** `lib/features/trip_export/domain/itinerary_sheet.dart`: hàm thuần `ItinerarySheet itinerarySheetFrom(Trip trip)` dựng từ `Trip` trong bộ nhớ (`lib/core/models/models.dart`):
  - Tiêu đề "Lịch trình {trip.title}"; dòng phụ "{khoảng ngày} · {n} người".
  - Số người: `trip.people`; `null` thì 1 và cờ `travelerCountAssumed`.
  - Mỗi ngày một nhóm "Ngày {n} · {dd/mm}" (`dm()`), các dòng theo giờ bắt đầu: giờ (`clock(stop.time)`), tên điểm dừng.
  - Ô chi phí `CostCell`: `amount(entryFee × số người)` khi `entryFee > 0`; `free` khi `entryFee == 0`; `notIncluded` khi `entryFee == null` (gồm bữa ăn chưa có giá).
  - Tổng = cộng các ô `amount`; `incomplete = true` khi có ô `notIncluded`.
  - Tên tệp `Lich-trinh-{điểm đến đầu, bỏ dấu, đ→d, ký tự khác chữ số thành "-"}.pdf` (vd `Lich-trinh-Da-Nang.pdf`, theo `fname16`). Chuyến không có điểm đến thì `Lich-trinh.pdf`.
  - Thêm `PdfPageSpec toPdfSpec({required bool includeCost})` dựng mô hình cho seam: bật chi phí thì ba cột "Giờ", "Điểm dừng", "Chi phí ước tính" và phần cuối; tắt thì hai cột, không có phần cuối.
- **FR-T041-3 — Lối vào và tấm "Xuất lịch trình".** Trong `_menu` của `trips_screen.dart`: chuyến có bản cục bộ (`source.resolve(row.id)`) và `trip.hasPlan` thì thêm `ListTile` "Xuất lịch trình". Chuyến chưa có lịch trình thì không có dòng này (AC-CD-41.1). Đổi kiểu trả của tấm menu từ `bool` sang một enum nội bộ (sửa, xuất, xoá hoặc rời) cho đủ ba lối; hành vi "Sửa thông tin" và "Xoá chuyến" giữ nguyên. Chạm "Xuất lịch trình" mở tấm "Xuất lịch trình" (`export_sheet.dart`, `showAppSheet`) có một dòng lớn: icon bảng, "Bảng lịch trình", phụ "PDF như bảng tính: từng ngày, giờ, điểm dừng, chi phí. Để xem lại hoặc gửi cho bạn đồng hành.", mũi tên. Chạm thì đóng tấm, mở màn Bảng lịch trình.
- **FR-T041-4 — Màn "Bảng lịch trình" (RD-16b).** `itinerary_table_screen.dart`:
  - Thanh trên: quay lại, tiêu đề "Bảng lịch trình".
  - Công tắc "Gồm chi phí ước tính", dòng phụ "Tắt nếu chỉ cần ngày giờ và điểm dừng", mặc định bật.
  - Trang A4 thu nhỏ (`a4_preview.dart`, widget Flutter dựng từ cùng `ItinerarySheet`, tỉ lệ 210:297, nền `Colors.white` và chữ đen cố định không theo theme, để nền tối vẫn trắng, AC-CD-49.1): đầu trang, bảng, ô chi phí ghi số tiền (`money()`), "Miễn phí", hoặc chữ nghiêng "chưa gồm". Bật chi phí thì cuối trang "Tổng ước tính {x}"; `incomplete` thì thêm nhãn "Ước tính chưa đủ" và câu "Khoản ghi "chưa gồm" chưa có giá nên chưa cộng vào tổng."; `travelerCountAssumed` thì thêm "Tạm tính 1 người" (MASTER §7). Tắt chi phí thì mất cột cuối và phần tổng, ở cả bản xem trước và tệp PDF.
  - Chân màn: nút viền "Gửi" và nút chính "Tải PDF".
- **FR-T041-5 — "Tải PDF".** Controller (`itinerary_table_controller.dart`, giữ `includeCost`, `busy`) dựng `toPdfSpec` → `buildA4Pdf` → `saveToDownloads(fileName)`. Đang tạo: nút đổi thành "Đang tạo PDF…", "Gửi" và công tắc khoá. Xong: snackbar "Đã lưu "{tên tệp}" vào Tải xuống." (AC-CD-49.2; tên tệp lấy từ `SavedFile` nếu có hậu tố). Lỗi dựng hoặc ghi tệp: snackbar `l.stateErrorMessage`, nút mở lại. Không cần mạng.
- **FR-T041-6 — "Gửi" (RD-16c).** Mở tấm "Gửi bảng lịch trình", câu phụ là tên tệp, một dòng "Ứng dụng khác", phụ "Mở bảng chia sẻ của điện thoại". Chạm thì đóng tấm, dựng PDF (như FR-T041-5), gọi `share(fileName, bytes, 'application/pdf')`; bảng chia sẻ mở được thì snackbar "Đã mở bảng chia sẻ của điện thoại." Lỗi: snackbar `l.stateErrorMessage`.

## 4. Giao diện & Trạng thái

Màn: màn Bảng lịch trình (RD-16b); tấm Xuất lịch trình (RD-16), tấm Gửi bảng lịch trình (RD-16c). Design: `rd-16-xuat-lich-trinh.md` + export `rd-16-xuat-lich-trinh.png`, `rd-16-xuat-lich-trinh@states.png`; prototype `man-16.js`. Component có sẵn: `showAppSheet`, `AppButton(busy:)`, `Switch` Material 3; token từ `lib/core/design_system/tokens/`. Trang A4 là component mới (design ghi "Chưa có trong MASTER"); màu giấy trắng, chữ đen là màu của tài liệu in, không lấy từ theme.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-16 | Chọn kiểu xuất | Tấm "Xuất lịch trình", dòng "Bảng lịch trình" | Chạm dòng |
| RD-16b | Bật chi phí | Bảng ba cột, phần tổng | Tắt công tắc · "Gửi" · "Tải PDF" |
| RD-16b | Tắt chi phí | Bảng hai cột, không phần tổng | Bật lại |
| RD-16b | Thiếu giá | Ô "chưa gồm" chữ nghiêng; cuối trang "Ước tính chưa đủ" + câu giải thích | Không |
| RD-16b | Đang tạo | "Đang tạo PDF…", các nút khoá | Chờ |
| RD-16b | Đã lưu | Snackbar "Đã lưu "Lich-trinh-Da-Nang.pdf" vào Tải xuống." | Không |
| RD-16c | Gửi | Tấm "Gửi bảng lịch trình", phụ tên tệp, dòng "Ứng dụng khác" | Chạm dòng |
| RD-16c | Đã gửi | Snackbar "Đã mở bảng chia sẻ của điện thoại." | Không |
| — | Lỗi tạo hoặc lưu tệp | Snackbar `l.stateErrorMessage` | Bấm lại |

**4 trạng thái chuẩn không áp ở phiếu này:** màn không đọc dữ liệu máy chủ; lịch trình lấy từ `Trip` trong bộ nhớ, đã có sẵn khi mở. Chuyến chưa có lịch trình không có lối vào (FR-T041-3), nên không có trạng thái rỗng. Tạo tệp không cần mạng (design bảng Trạng thái). Khi lịch trình đọc từ máy chủ, phiếu nối backend thêm đang tải, lỗi, mất mạng theo MASTER §6.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi máy chủ, không repository, không fixture. Design ghi nguồn tương lai là `GET /api/app/v1/itinerary/trips/{tripId}/itinerary` và `GET /api/app/v1/trip/trips/{tripId}` (`docs/rd-spec/api-contracts/itinerary.md`, `trip.md`); phiếu này dùng bản trong bộ nhớ có cùng ý nghĩa:

| Vùng (design, bảng Dữ liệu) | Field contract (tương lai) | Nguồn ở phiếu này | Khi thiếu |
|---|---|---|---|
| Tên chuyến, khoảng ngày | `Trip.destinations[].name`, `startDate`, `endDate` | `Trip.title`, `start`, `end` | Không xảy ra |
| Số người | `Trip.travelerCount` | `Trip.people` | `null` → "1 người", "Tạm tính 1 người" |
| Giờ, điểm dừng | `days[].activities[].startTime`, `place.name` | `PlanDay.stops[].time`, `name` | Không xảy ra |
| Chi phí từng dòng | `place.price.amountVnd` × `travelerCountUsed` | `Stop.entryFee` × số người | `null` → "chưa gồm", không hiện 0 |
| Tổng, dự phòng | `costEstimate.totalVnd`, nhóm `contingency` | Cộng các ô có giá; **không có dự phòng** | Xem §11 Q3 |
| Chi phí liên tỉnh | `costEstimate.excludesIntercityTransport` | Không có trong bộ nhớ | Xem §11 Q3 |

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ trong app, không migration. Tệp PDF người dùng chủ động tải được ghi vào thư mục Tải xuống của app (§11 Q2); tệp gửi đi ghi vào thư mục tạm rồi xoá sau khi bảng chia sẻ đóng.

## 6. Quy tắc nghiệp vụ & Biên

- **Dựng trên máy** (AC-CD-49.3, R-10.3, NFR-04): không gọi mạng ở bất kỳ bước nào, kể cả phông chữ.
- **Chỉ khi có lịch trình** (AC-CD-41.1, R-10.1): dòng "Xuất lịch trình" chỉ có khi `trip.hasPlan`.
- **Không hiện 0 cho "không biết"** (BR-01, rule 04): `entryFee == null` → "chưa gồm"; "Miễn phí" chỉ khi `entryFee == 0` (MASTER §8: 0 đ chỉ khi nguồn xác nhận miễn phí). Tổng không cộng ô "chưa gồm".
- **Số người chưa nhập**: tính 1 người và ghi "Tạm tính 1 người" (MASTER §7).
- **Nền trắng**: trang xem trước và PDF luôn trắng, chữ đen, không theo `ThemeMode.dark`.
- **Tên tệp**: chỉ chữ không dấu, số, "-"; không chứa ký tự cấm của hệ thống tệp.
- **Không log** nội dung lịch trình, đường dẫn tệp.
- **Trợ năng**: trang xem trước có `Semantics(label: "Xem trước bảng lịch trình")` (theo `aria-label` của prototype); vùng chạm ≥48dp; chữ trong trang xem trước thu nhỏ theo tỉ lệ trang, không theo cỡ chữ hệ thống (là ảnh thu nhỏ của tờ giấy), còn các phần khác của màn theo cỡ chữ hệ thống 130% không vỡ.

## 7. Xử lý lỗi

| Điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| Dựng PDF lỗi (phông không đọc được, dữ liệu lạ) | — | — | — | Snackbar `l.stateErrorMessage`, nút mở lại |
| Ghi tệp lỗi (hết bộ nhớ, thư mục không có) | — | — | — | Snackbar `l.stateErrorMessage` |
| Không mở được bảng chia sẻ | — | — | — | Snackbar `l.stateErrorMessage` |

Không có mã lỗi contract: phiếu không gọi máy chủ.

## 8. NFR liên quan

- NFR-04: PDF dựng trên máy, không gửi máy chủ.
- **Data safety:** không thu, không gửi dữ liệu mới. Chia sẻ tệp do người dùng chủ động qua bảng chia sẻ của hệ thống, không phải app gửi đi. `share_plus` dùng `FileProvider` của chính plugin; lượt implement chạy `bash scripts/ci/check-android.sh devDebug` sau build để soát merged manifest (không quyền mới, không SDK analytics).
- Kích thước: ba tệp phông khoảng 0,5 MB thêm vào APK (§11 "Rủi ro package"). `printing` kéo thư viện native PDFium cho TASK-042 (raster ảnh); đo kích thước AAB trước và sau, ghi journal.
- Mục tiêu đề xuất, chưa có nguồn PRD: lịch trình 5 ngày, 30 điểm dừng, dựng PDF ≤2 giây trên máy tầm trung. Số đo ghi journal.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng mở menu của một chuyến đã có lịch trình ở RD-11 THE SYSTEM SHALL có dòng "Xuất lịch trình"; IF chuyến chưa có lịch trình THEN THE SYSTEM SHALL không có dòng đó.
- AC-2: WHEN người dùng chạm "Xuất lịch trình" rồi "Bảng lịch trình" THE SYSTEM SHALL mở màn Bảng lịch trình với công tắc "Gồm chi phí ước tính" đang bật và trang A4 xem trước.
- AC-3: IF một điểm dừng chưa có giá THEN THE SYSTEM SHALL ghi "chưa gồm" ở ô đó, không cộng vào tổng, và hiện "Ước tính chưa đủ" cùng câu "Khoản ghi "chưa gồm" chưa có giá nên chưa cộng vào tổng." ở cuối trang.
- AC-4: WHEN người dùng tắt "Gồm chi phí ước tính" THE SYSTEM SHALL bỏ cột "Chi phí ước tính" và phần tổng ở cả bản xem trước và tệp PDF.
- AC-5: WHILE máy để giao diện tối THE SYSTEM SHALL vẫn hiện trang xem trước nền trắng.
- AC-6: WHEN người dùng chạm "Tải PDF" THE SYSTEM SHALL hiện "Đang tạo PDF…", dựng tệp trên máy không gọi mạng, lưu tệp và báo "Đã lưu "{tên tệp}" vào Tải xuống."
- AC-7: WHEN người dùng chạm "Gửi" rồi "Ứng dụng khác" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với tệp PDF và báo "Đã mở bảng chia sẻ của điện thoại."

## 10. Test Cases

Test mới theo TDD (`test(TASK-041)` đỏ trước `feat(TASK-041)`, trừ khi `00-authority` §B). Test widget thay `fileExportServiceProvider` bằng bản giả. Test cũ của RD-11 (`test/trips_screen_today_test.dart`, `test/features/trips/`) phải xanh, không sửa expected (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `itinerarySheetFrom`: chuyến Đà Nẵng 2 ngày, 2 người; một nơi `entryFee 50000`, một nơi `0`, một bữa ăn `null` | Ô `amount(100000)`, `free`, `notIncluded`; tổng 100.000; `incomplete = true` | — |
| TC-02 | `itinerarySheetFrom`: `people = null` | Số người 1, `travelerCountAssumed = true`, ô tính theo 1 người | — |
| TC-03 | Tên tệp: "Đà Nẵng" · "Hồ Chí Minh" · không có điểm đến | `Lich-trinh-Da-Nang.pdf` · `Lich-trinh-Ho-Chi-Minh.pdf` · `Lich-trinh.pdf` | — |
| TC-04 | `toPdfSpec(includeCost: true)` · `(false)` | Ba cột + phần cuối có "Tổng ước tính", "Ước tính chưa đủ" · hai cột, không phần cuối | — |
| TC-05 | `buildA4Pdf` với spec 5 ngày, 30 dòng có chữ tiếng Việt, phông thật từ `assets/fonts/` | Bytes bắt đầu bằng `%PDF`; không ném lỗi; nhiều hơn một trang khi dài | — |
| TC-06 | Widget RD-11: chuyến cục bộ có lịch · chưa có lịch | Menu có "Xuất lịch trình" · không có | — |
| TC-07 | Widget: "Xuất lịch trình" → "Bảng lịch trình" | Màn có tiêu đề, công tắc bật, bảng có "Ngày 1 · {dd/mm}", ô "chưa gồm", "Ước tính chưa đủ" | — |
| TC-08 | Widget: tắt công tắc | Không còn chữ "Chi phí ước tính" và "Tổng ước tính" trong trang | — |
| TC-09 | Widget: `ThemeMode.dark` | Nền của trang xem trước là `Colors.white` | — |
| TC-10 | Widget: "Tải PDF" (bản giả trả sau một nhịp) · bản giả trả `Err` | "Đang tạo PDF…" và nút khoá, rồi snackbar "Đã lưu "Lich-trinh-Da-Nang.pdf" vào Tải xuống.", bản giả nhận đúng tên tệp và bytes `%PDF` · snackbar `stateErrorMessage` | — |
| TC-11 | Widget: "Gửi" → "Ứng dụng khác" | Tấm có phụ đề tên tệp; bản giả nhận `share` với `application/pdf`; snackbar "Đã mở bảng chia sẻ của điện thoại." | — |

Màn không có dữ liệu máy chủ, nên không có case 4 trạng thái; lý do ở §4. Không gọi AI, không cần eval case.

**Ảnh máy thật** (rule 08): RD-16, 16b (bật, tắt chi phí, nền tối), 16c; mở tệp PDF đã lưu trong trình xem PDF của máy, kiểm dấu tiếng Việt; so với `rd-16-xuat-lich-trinh@states.png`, ghi journal.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** chỉ UI + dữ liệu giả; gật `pdf` 3.14.0, `printing` 6.0.0, `share_plus` 13.3.1, `path_provider` 2.1.7 trong phiếu (treo hard rule #5, `00-authority` §C); seam `lib/core/export/`.

**Cần Sang xác nhận khi duyệt:**
- **A0 (CR):** F-49 là **Could · Cần CR** (`FEATURE-LIST.md:227`); design page ghi "Màn ngoài Feature List. Rule 08 áp khi viết task: cần phiếu CR trước khi dựng" (FL v1.6 nay đã có F-49). Phiếu coi lần chốt 22/12 là quyết định dựng; cần CR riêng thì dừng trước `/implement-task`.
- **A1 (phông):** thêm ba tệp phông Be Vietnam Pro (OFL 1.1, cùng phông DESIGN.md chọn) làm asset, chỉ dùng cho PDF. Phông mặc định của gói `pdf` không có dấu tiếng Việt; tải phông qua mạng trái AC-CD-49.3.

**Câu hỏi mở:**
- **Q1 (trò chuyện):** dòng "Trò chuyện của chuyến" cần RD-03 (FL-27) và danh sách người đi cùng (design: "chưa có trong contract"). Phiếu bỏ dòng này, tấm chỉ còn "Ứng dụng khác". Khi có RD-03 thì thêm lại, kèm snackbar "Đã gửi bảng lịch trình vào trò chuyện của chuyến." (AC-CD-49.2).
- **Q2 (thư mục Tải xuống):** `getDownloadsDirectory()` trên Android trả thư mục Tải xuống **riêng của app** (`Android/data/<gói>/files/Download`), không phải thư mục Tải xuống chung mà ứng dụng Tệp hiện ngay. Câu "Đã lưu … vào Tải xuống." vì thế chưa thật đúng. Ghi vào thư mục chung cần MediaStore (mã Kotlin hoặc package mới) và trên Android 8, 9 cần quyền ghi bộ nhớ. Đề xuất: giữ thư mục riêng ở phiếu này, người dùng lấy tệp qua "Gửi"; Sang quyết có làm phiếu MediaStore không.
- **Q3 (dự phòng, liên tỉnh):** `Trip` trong bộ nhớ không có nhóm `contingency` và `excludesIntercityTransport`. Phiếu không hiện dòng "Đã cộng {x} dự phòng." và "Chưa gồm chi phí di chuyển liên tỉnh", không tự tính. Thêm khi lịch trình đọc từ máy chủ (`itinerary.md`).
- **Q4 (cột chi phí):** bữa ăn trong prototype lấy giá theo món đã chọn (`s.opts`); bản trong bộ nhớ chỉ có `Stop.entryFee`, nên bữa ăn chưa có giá đều ghi "chưa gồm".
- **Rủi ro package:**
  - `pdf` 3.14.0 và `printing` 6.0.0: Apache-2.0, DavBfr (một nhóm nhỏ bảo trì, phát hành đều nhiều năm). `printing` có thư viện native (PDFium) làm tăng kích thước APK; phiếu này chỉ cần `printing` cho TASK-042, nhưng ghim cùng lượt cho đồng bộ phiên bản với `pdf`.
  - `share_plus` 13.3.1: BSD-3-Clause, Flutter Community (fluttercommunity.dev), phát hành đều.
  - `path_provider` 2.1.7: BSD-3-Clause, nhóm Flutter (flutter.dev), phát hành đều.
  - Không gói nào thu analytics.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa (bốn package; asset `assets/fonts/`)
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `assets/fonts/BeVietnamPro-Regular.ttf` — tạo mới
- `assets/fonts/BeVietnamPro-Bold.ttf` — tạo mới
- `assets/fonts/BeVietnamPro-Italic.ttf` — tạo mới
- `assets/fonts/OFL.txt` — tạo mới
- `lib/core/export/pdf_document_builder.dart` — tạo mới
- `lib/core/export/file_export_service.dart` — tạo mới
- `lib/features/trip_export/domain/itinerary_sheet.dart` — tạo mới
- `lib/features/trip_export/state/itinerary_table_controller.dart` — tạo mới
- `lib/features/trip_export/presentation/export_sheet.dart` — tạo mới
- `lib/features/trip_export/presentation/itinerary_table_screen.dart` — tạo mới (màn RD-16b, tấm RD-16c)
- `lib/features/trip_export/presentation/a4_preview.dart` — tạo mới
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/core/export/pdf_document_builder_test.dart` — tạo mới
- `test/features/trip_export/itinerary_sheet_test.dart` — tạo mới
- `test/features/trip_export/itinerary_table_screen_test.dart` — tạo mới
- `test/features/trips/trips_screen_export_entry_test.dart` — tạo mới

Tổng 20 file, trong trần 24. Không sửa `AndroidManifest.xml`; nếu `check-android.sh` báo quyền mới thì dừng và hỏi.
