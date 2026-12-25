# TASK-041: RD-16 — Xuất bảng lịch trình PDF trên máy, bật tắt chi phí, gửi qua ứng dụng khác

**Complexity**: M (ngân sách task-write) · quy trình cỡ L (rule 11: thêm package, mã Android) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-041-xuat-lich-trinh (1/2) — **TASK-041 bảng lịch trình (RD-16, 16b, 16c) + seam `lib/core/export/`** → TASK-042 lịch trình xin visa (RD-16d, 16e, 16f)
**Dependencies**: `itinerary-api.md` §2.7 (contract, đã ký, `impl`) — đọc qua `savedItineraryProvider` đã có trên `main` · các phiếu ở dòng Parallel (file) — cùng sửa tệp dùng chung, xếp lượt
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-041` (25/12) ra: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (TASK-031, 032, 035, 036, 037, 038, 039, 043, 044, 051, 052, 086–096) · `pubspec.yaml` (TASK-028, 029, 030, 031, 034, 035, 037, 038, 039, 040, 042, 043, 044, 052, 082) · `lib/features/itinerary/presentation/day_plan_view.dart` (TASK-028, 030, 032, 034, 039, 051, 052, 086, 088, 095, 096, 097) · `lib/core/export/file_export_service.dart` (TASK-037, 042, 044) · `docs/tech-stack-deps.md` (TASK-031, 082) · `lib/features/trip_export/presentation/export_sheet.dart` (TASK-042) · `lib/bootstrap.dart` (TASK-082) · `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` (TASK-031)
**Trạng thái**: Viết lại 25/12/2026 theo quyết định của Sang (ledger `docs/progress/journal/2026-12-25-task-041-xuat-lich-trinh.md`). Thay bản 22/12 dùng dữ liệu trong bộ nhớ. `/task-review` PASS, Sang duyệt phiếu 25/12.

## 1. Mục đích & Phạm vi

Người dùng chưa đưa được lịch trình ra khỏi app. Phiếu này:

- Thêm mục "Xuất lịch trình" vào menu "Tuỳ chọn chuyến đi" của RD-63, chỉ với lịch đã lưu trên máy chủ.
- Tấm "Xuất lịch trình" (RD-16) có dòng "Bảng lịch trình".
- Màn "Bảng lịch trình" (RD-16b): công tắc "Gồm chi phí ước tính", trang A4 xem trước nền trắng, nút "Gửi" và "Tải PDF".
- Lưu PDF vào nơi người dùng chọn trong hộp thoại hệ thống Android.
- Tấm "Gửi bảng lịch trình" (RD-16c): dòng "Ứng dụng khác" mở bảng chia sẻ của điện thoại.
- Dựng seam `lib/core/export/` (dựng PDF, lưu, chia sẻ). TASK-042 dùng lại.

**Ngoài phạm vi:**
- Lối vào từ Quản lý chuyến đi (RD-11d) và gửi vào trò chuyện của chuyến (RD-03): phần tiếp nối.
- Lịch trình xin visa, ảnh PNG, package `printing`: TASK-042.
- Lịch cục bộ chưa lưu trên máy chủ, phương án chưa chọn.
- Quán ăn, chỗ ở gợi ý (`diningOptions`, `lodgingOptions`): bảng chỉ gồm các hoạt động của từng ngày.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-CD-49: AC-CD-49.1 (A4 nền trắng, thiếu giá ghi "chưa gồm"), AC-CD-49.2 (câu báo lưu, xem §11 A1), AC-CD-49.3 (dựng trên máy) · AC-CD-41.1, R-10.1 (chưa có lịch thì không mở được mục xuất) · R-10.3 · NFR-04 |
| Feature List v1.6 | F-49 (Could · Cần CR, xem §11 A0) · SCR-EU-16 |
| Design | `specs/afp-design/app/pages/rd-16-xuat-lich-trinh.md`, khung RD-16, 16b, 16c · export `specs/afp-design/app/exports/screens/rd-16-xuat-lich-trinh.png`, `rd-16-xuat-lich-trinh@states.png` · `MASTER.md` §6, §7, §8 |
| Contract | `itinerary-api.md` §2.7, §3.4, §3.8, §3.9 (`impl` trong `registry.md`) · `place-api.md` (`price.unit`) |
| Rule | 02, 03 luật 1–5, 04, 08, 00-authority §A, §C |
| Consumer | App (`afp-app`) |
| Chain | TASK-041: seam, phông, tấm chọn kiểu, Bảng lịch trình, Gửi. TASK-042: mẫu xin visa, kiểm thông tin hộ chiếu, raster ảnh, màn xem tệp |

## 3. Yêu cầu chức năng

- **FR-T041-1 — Package, phông và seam xuất tệp.**
  - Ghim, không `^`: `pdf: 3.14.0`, `share_plus: 13.3.1`, `path_provider: 2.1.7`. Thêm ba dòng vào "Dependency đã duyệt" ở `docs/tech-stack-deps.md`; sửa dòng "Dựng PDF, Word, video trên máy": PDF đã duyệt, Word và video còn chờ.
  - `lib/core/export/pdf_document_builder.dart`, tệp duy nhất import `pdf`. Nhận mô hình trung tính `PdfPageSpec` (dòng đầu, bảng, dòng cuối; ô thường hoặc nghiêng; dòng tiêu đề ngày trải hết cột), trả `Future<Uint8List> buildA4Pdf(PdfPageSpec spec, PdfFonts fonts)`. Khổ A4, nền trắng, tự sang trang, lặp lại hàng tiêu đề cột.
  - Phông Be Vietnam Pro Regular, Bold, Italic trong `assets/fonts/be_vietnam_pro/`, nạp bằng `rootBundle`. Cấm tải phông qua mạng. Đăng ký `OFL.txt` vào trang Giấy phép như phông Phudu. Giao diện app không đổi phông.
  - `lib/core/export/file_export_service.dart`, tệp duy nhất import `share_plus`, `path_provider` và gọi kênh `vn.travelconnect.app/files`:
    - `Future<SaveOutcome> save(String fileName, Uint8List bytes, String mimeType)`; `SaveOutcome` là `Saved(fileName)`, `SaveCancelled` hoặc `SaveFailed`.
    - `Future<Result<void>> share(String fileName, Uint8List bytes, String mimeType)`: ghi vào thư mục con riêng của `getTemporaryDirectory()`, mở bảng chia sẻ. Dọn thư mục con này ở lần chia sẻ kế tiếp, không xoá ngay khi bảng đóng vì ứng dụng nhận có thể còn đang đọc.
    - Lỗi trả về qua kiểu kết quả, không throw. Có `fileExportServiceProvider` để test thay bằng bản giả.
- **FR-T041-2 — Lưu qua hộp thoại hệ thống.** `MainActivity.kt` thêm kênh `vn.travelconnect.app/files`, hàm `save`:
  - Mở `Intent.ACTION_CREATE_DOCUMENT` (`CATEGORY_OPENABLE`, đúng MIME, `EXTRA_TITLE` là tên gợi ý).
  - Có địa chỉ trả về thì ghi bytes ngoài luồng giao diện, đóng luồng ghi, rồi trả tên thật của tệp đọc từ `OpenableColumns.DISPLAY_NAME`; không đọc được tên thì trả tên gợi ý.
  - Người dùng thoát hộp thoại thì trả trạng thái huỷ. Ghi lỗi thì xoá tệp dở nếu được và trả lỗi. Không có ứng dụng xử lý thì trả lỗi.
  - Mỗi lúc chỉ một yêu cầu; yêu cầu thứ hai trả lỗi ngay. Không xin quyền, không sửa manifest, không log địa chỉ hay tên tệp.
- **FR-T041-3 — Dữ liệu bảng.** `lib/core/shared/trip_export/domain/itinerary_sheet.dart` khai `ItinerarySheet` bất biến, dùng chung cho hai feature (rule 03 luật 3, như `lib/core/shared/trip_cost/`), và `toPdfSpec({required bool includeCost, required ItinerarySheetLabels labels})`. `ItinerarySheetLabels` là bộ nhãn do tầng presentation dựng từ `AppLocalizations` (rule 03 luật 5); domain không chứa chữ hiển thị. `lib/features/itinerary/domain/itinerary_sheet_mapper.dart` có hàm thuần `itinerarySheetFrom(Itinerary itinerary, {String? title, String? city})`:
  - Tên: `title`, thiếu thì `city`, thiếu cả hai thì `null`, bộ nhãn hiện "chưa xác định". Đầu trang "Lịch trình {tên}".
  - Khoảng ngày theo ngày đầu và ngày cuối của lịch. Số người là `costEstimate.travelerCountUsed`; `costEstimate = null` thì bỏ phần số người. `isTravelerCountAssumed` mà đang tắt chi phí cũng bỏ, vì không còn dòng "Tạm tính 1 người" để giải thích.
  - Mỗi ngày một nhóm "Ngày {dayIndex} · {ngày/tháng}", hoạt động giữ thứ tự của lịch: giờ bắt đầu, tên nơi. Ngày không có hoạt động vẫn có dòng tiêu đề.
  - Ô chi phí của từng hoạt động theo bảng ở §6. Tổng, dự phòng và các cờ chép nguyên từ `costEstimate`; app không cộng lại.
  - Tên tệp `Lich-trinh-{nơi đến}.pdf`: `city` bỏ dấu, giữ hoa thường, chuỗi ký tự khác chữ và số thành một "-" (`bare()` trong `format.dart` đổi hết sang chữ thường nên không dùng thẳng). Không có `city` thì `Lich-trinh.pdf`.
- **FR-T041-4 — Lối vào và tấm "Xuất lịch trình".** `_openTripMenu` của `day_plan_view.dart` thêm "Xuất lịch trình" khi `serverBacked`, có `tripId` và lịch có ngày. Bốn mục cũ giữ nguyên nhãn, thứ tự và hành vi. Chạm thì đọc giá trị hiện có của `savedItineraryProvider(tripId)`, dựng `ItinerarySheet` một lần rồi mở tấm; không gọi thêm API. RD-63 truyền `city` là nhãn "chưa xác định" khi thiếu nơi đến; lối vào đổi nhãn này về `null` trước khi gọi mapper. Không còn giá trị thì báo `stateErrorMessage`. Tấm có dòng "Bảng lịch trình", phụ "PDF như bảng tính: từng ngày, giờ, điểm dừng, chi phí. Để xem lại hoặc gửi cho bạn đồng hành." Chạm thì đóng tấm và mở RD-16b với đúng `ItinerarySheet` đó.
- **FR-T041-5 — Màn "Bảng lịch trình" và "Tải PDF".**
  - Công tắc "Gồm chi phí ước tính", phụ "Tắt nếu chỉ cần ngày giờ và điểm dừng", mặc định bật.
  - Trang xem trước (`a4_preview.dart`) dựng từ cùng `PdfPageSpec` với tệp PDF, giấy trắng chữ đen ở mọi giao diện. Giấy rộng theo màn, cao tối thiểu theo tỉ lệ 210:297 và dài thêm theo nội dung; cả màn cuộn dọc, hai nút ở chân màn đứng yên. Không cắt nội dung, không vẽ chỗ ngắt trang của PDF.
  - Cuối trang khi bật chi phí theo §6. Tắt thì mất cột chi phí và toàn bộ phần cuối, ở cả xem trước và PDF.
  - "Tải PDF": nút đổi thành "Đang tạo PDF…", khoá công tắc và "Gửi" cho tới khi có kết quả. `Saved` báo "Đã lưu "{tên tệp}"."; `SaveCancelled` không báo gì; lỗi dựng hoặc ghi báo `stateErrorMessage`. Cả ba đều mở lại nút.
- **FR-T041-6 — "Gửi" (RD-16c).** Mở tấm "Gửi bảng lịch trình", phụ là tên tệp, một dòng "Ứng dụng khác", phụ "Mở bảng chia sẻ của điện thoại". Chạm thì đóng tấm, dựng PDF từ cùng bản chụp và công tắc hiện tại, gọi `share` với `application/pdf`. Dùng chung trạng thái bận với "Tải PDF": đang dựng thì công tắc và cả hai nút khoá, chạm lần hai không tạo thêm lượt. Chữ "Đang tạo PDF…" hiện ở nút "Tải PDF" trong cả hai trường hợp. Mở được thì báo "Đã mở bảng chia sẻ của điện thoại."; không nói là đã gửi. Lỗi báo `stateErrorMessage`.

## 4. Giao diện & Trạng thái

Một màn (RD-16b) và hai tấm (RD-16, RD-16c). Dùng `showAppSheet`, `AppButton`, `Switch`, token của `lib/core/design_system/tokens/`. Trang A4 là component mới, design đã ghi "Chưa có trong MASTER"; trắng và đen là màu giấy in, không lấy từ theme.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-16 | Chọn kiểu xuất | Dòng "Bảng lịch trình" | Chạm dòng |
| RD-16b | Bật chi phí | Ba cột, phần tổng | Tắt công tắc · "Gửi" · "Tải PDF" |
| RD-16b | Tắt chi phí | Hai cột, không phần tổng | Bật lại |
| RD-16b | Thiếu giá | Ô "chưa gồm" chữ nghiêng, câu về giá chi tiết | Không |
| RD-16b | Đang tạo | "Đang tạo PDF…", nút và công tắc khoá | Chờ |
| RD-16b | Đã lưu | "Đã lưu "Lich-trinh-Da-Nang.pdf"." | Không |
| RD-16b | Huỷ lưu | Màn như trước khi bấm | Bấm lại |
| RD-16c | Gửi | Tên tệp, dòng "Ứng dụng khác" | Chạm dòng |
| RD-16c | Đã mở chia sẻ | "Đã mở bảng chia sẻ của điện thoại." | Không |
| RD-16b, 16c | Lỗi tạo, lưu, chia sẻ | `stateErrorMessage` | Bấm lại |

**4 trạng thái chuẩn** (đang tải, rỗng, lỗi, mất mạng) thuộc RD-63, nơi đọc lịch: khi chưa có lịch, RD-63 không hiện menu nên không có lối vào. RD-16b mở với bản chụp có sẵn, không đọc máy chủ; mất mạng vẫn xem, lưu và mở chia sẻ được.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/itinerary/trips/{tripId}/itinerary` đã được `savedItineraryProvider` gọi. Request: `tripId` (UUIDv7, path, bắt buộc). Phiếu không thêm lời gọi, không đổi DTO, mapper dữ liệu hay contract. Phần response đang dùng, trong envelope `{ success, data }`:

| Field contract | Kiểu | Null | Model app | Dùng cho |
|---|---|---|---|---|
| `days[].date`, `dayIndex` | `YYYY-MM-DD`, integer | — | `ItineraryDay` | Dòng ngày, khoảng ngày |
| `days[].activities[].startTime` | `HH:mm` | — | `ItineraryActivity.startTime` | Cột Giờ |
| `…activities[].place.name`, `type` | string, enum | — | `ActivityPlace` | Cột Điểm dừng, luật ô chi phí |
| `…place.price.amountVnd`, `status` | integer, enum | `amountVnd` ✔ | `PlacePrice` | Ô chi phí |
| `costEstimate.totalVnd` | integer | — | `CostEstimate` | Tổng ước tính |
| `costEstimate.isIncomplete`, `excludesIntercityTransport` | boolean | — | `CostEstimate` | Nhãn cuối trang |
| `costEstimate.travelerCountUsed`, `isTravelerCountAssumed` | integer, boolean | — | `CostEstimate` | Số người, nhân giá |
| `costEstimate.categories[]` nhóm `contingency` | `amountVnd` integer | ✔ | `CostGroup` | Dòng dự phòng |

Tên chuyến và nơi đến là `title`, `city` RD-63 đang hiện.

## 5b. Data model & Migration

n/a: không lưu cục bộ trong app. Tệp tạm khi chia sẻ nằm trong vùng cache riêng của app, dọn theo FR-T041-1.

## 6. Quy tắc nghiệp vụ & Biên

**Ô chi phí của hoạt động** (`place-api.md`: vé tham quan và bữa ăn tính `per_person`, lưu trú tính `per_room_night`):

| Điều kiện, xét từ trên xuống | Ô ghi |
|---|---|
| `amountVnd = null` hoặc `status` khác `known` | "chưa gồm" (nghiêng) |
| `amountVnd = 0` | "Miễn phí" |
| `type` là `attraction` hoặc `dining`, có `costEstimate` | `amountVnd × travelerCountUsed` |
| Còn lại: đơn vị khác theo người, hoặc không có `costEstimate` | "chưa xác định" (nghiêng) |

**Cuối trang khi bật chi phí**, theo thứ tự, mỗi dòng chỉ hiện khi đúng điều kiện:

| Điều kiện | Dòng |
|---|---|
| Có `costEstimate` | "Tổng ước tính {totalVnd}" |
| Không có `costEstimate` | "Chi phí ước tính: chưa xác định" |
| `isIncomplete` | "Ước tính chưa đủ" |
| Có ô "chưa gồm" | "Một số điểm dừng chưa có giá chi tiết." |
| `contingency.amountVnd` lớn hơn 0 | "Đã cộng {x} dự phòng." |
| `excludesIntercityTransport` | "Chưa gồm chi phí di chuyển liên tỉnh" |
| `isTravelerCountAssumed` | "Tạm tính 1 người" |

- "Ước tính chưa đủ" theo cờ máy chủ; câu về giá chi tiết theo ô trong bảng. Hai điều kiện độc lập. Tổng có thể khác tổng các ô, vì gồm cả đi lại, lưu trú, dự phòng.
- Một bản chụp cho cả xem trước, lưu và chia sẻ. Lịch đổi trong lúc RD-16b mở thì bản chụp giữ nguyên; mở lại từ RD-63 để lấy bản mới.
- Rời màn khi đang tạo: việc xong thì không cập nhật màn đã đóng và không báo lỗi khung.
- Android kết thúc app khi hộp thoại lưu đang mở: kết quả mất, tệp có thể rỗng; app mở lại không báo đã lưu.
- Tiền dùng `money()`. Không log nội dung lịch, tên tệp, đường dẫn.
- Trợ năng: trang xem trước có nhãn "Xem trước bảng lịch trình"; vùng chạm ≥48dp; cỡ chữ 130% không vỡ phần ngoài trang giấy. Chữ trong trang giấy theo tỉ lệ trang.

## 7. Xử lý lỗi

| Điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND` | 404 | theo contract | theo contract | RD-63 xử lý như hiện có, không có lối vào xuất |
| Dựng PDF lỗi | — | — | — | `stateErrorMessage`, nút mở lại |
| Ghi tệp lỗi, không có ứng dụng xử lý hộp thoại lưu | — | — | — | `stateErrorMessage`, nút mở lại |
| Người dùng huỷ hộp thoại lưu | — | — | — | Không báo, nút mở lại |
| Không mở được bảng chia sẻ | — | — | — | `stateErrorMessage`, nút mở lại |

## 8. NFR liên quan

- NFR-04: dựng PDF trên máy, không gửi lên máy chủ.
- Data safety: không thu dữ liệu mới. Sau build chạy `bash scripts/ci/check-android.sh devDebug`; có quyền mới thì dừng và hỏi Sang.
- Đo và ghi journal: kích thước bản build trước và sau; thời gian dựng lịch 5 ngày, 30 hoạt động trên máy thật. Mục tiêu đề xuất ≤2 giây, chưa có nguồn PRD.

## 9. Acceptance Criteria (EARS)

Đổi AC-1, 3, 6 theo quyết định của Sang ngày 25/12 (`00-authority` §A); AC-8, 9, 10 là bổ sung.

- AC-1: WHEN người dùng mở "Tuỳ chọn chuyến đi" ở RD-63 của lịch đã lưu trên máy chủ THE SYSTEM SHALL có mục "Xuất lịch trình"; IF chuyến chưa có lịch trình THEN THE SYSTEM SHALL không có lối vào đó.
- AC-2: WHEN người dùng chạm "Xuất lịch trình" rồi "Bảng lịch trình" THE SYSTEM SHALL mở màn Bảng lịch trình với công tắc "Gồm chi phí ước tính" đang bật và trang A4 xem trước.
- AC-3: IF một điểm dừng chưa có giá THEN THE SYSTEM SHALL ghi "chưa gồm" ở ô đó và hiện "Một số điểm dừng chưa có giá chi tiết."; WHEN `isIncomplete` là `true` THE SYSTEM SHALL hiện "Ước tính chưa đủ"; tổng luôn là `totalVnd` của máy chủ.
- AC-4: WHEN người dùng tắt "Gồm chi phí ước tính" THE SYSTEM SHALL bỏ cột "Chi phí ước tính" và phần tổng ở cả bản xem trước và tệp PDF.
- AC-5: WHILE máy để giao diện tối THE SYSTEM SHALL vẫn hiện trang xem trước nền trắng.
- AC-6: WHEN người dùng chạm "Tải PDF" THE SYSTEM SHALL hiện "Đang tạo PDF…", dựng tệp trên máy không gọi mạng, mở hộp thoại lưu của hệ thống, và chỉ sau khi ghi xong mới báo "Đã lưu "{tên tệp}"."
- AC-7: WHEN người dùng chạm "Gửi" rồi "Ứng dụng khác" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với tệp PDF và báo "Đã mở bảng chia sẻ của điện thoại."
- AC-8: IF người dùng huỷ hộp thoại lưu THEN THE SYSTEM SHALL mở lại các nút, không báo đã lưu và không báo lỗi.
- AC-9: IF dựng, ghi hoặc mở chia sẻ lỗi THEN THE SYSTEM SHALL báo lỗi, mở lại các nút và không báo đã lưu.
- AC-10: WHILE màn Bảng lịch trình đang mở THE SYSTEM SHALL dùng cùng một bản chụp lịch cho xem trước, lưu và chia sẻ.

## 10. Test Cases

Commit `test(TASK-041)` đỏ trước `feat(TASK-041)`. Đổi TC-01, 02, 06, 10 theo cùng quyết định; TC-12 trở đi là bổ sung. Expected của test đang có trong repo giữ nguyên.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `itinerarySheetFrom`: 2 người; tham quan 50.000 `known`, tham quan 0 `known`, bữa ăn `null`; `totalVnd` 700.000, `isIncomplete` true | 100.000 · "Miễn phí" · "chưa gồm"; tổng 700.000, không phải 100.000; có "Ước tính chưa đủ" và câu giá chi tiết | — |
| TC-02 | `travelerCountUsed` 1, `isTravelerCountAssumed` true | Ô tính theo 1 người; có "Tạm tính 1 người" | — |
| TC-03 | Tên tệp: "Đà Nẵng" · "Hồ Chí Minh" · không có điểm đến | `Lich-trinh-Da-Nang.pdf` · `Lich-trinh-Ho-Chi-Minh.pdf` · `Lich-trinh.pdf` | — |
| TC-04 | `toPdfSpec(includeCost: true)` · `(false)` | `isIncomplete` true: ba cột + phần cuối có "Tổng ước tính", "Ước tính chưa đủ" · hai cột, không phần cuối | — |
| TC-05 | `buildA4Pdf` với 5 ngày, 30 dòng tiếng Việt và với bảng dài; phông thật từ asset | Bắt đầu bằng `%PDF`, không ném lỗi; bảng dài có hơn một trang | — |
| TC-06 | Menu RD-63: lịch máy chủ · lịch cục bộ · chuyến chưa có lịch | Có "Xuất lịch trình" · không có · không có menu; bốn mục cũ còn nguyên | SP-22 |
| TC-07 | "Xuất lịch trình" → "Bảng lịch trình" | Tiêu đề, công tắc bật, bảng có "Ngày 1 · {ngày/tháng}", ô "chưa gồm", "Ước tính chưa đủ" (`isIncomplete` true); không có lời gọi API mới | SP-22 |
| TC-08 | Tắt công tắc | Trang không còn cột "Chi phí ước tính" và "Tổng ước tính" | SP-22 |
| TC-09 | Giao diện tối | Nền trang xem trước là `Colors.white` | — |
| TC-10 | "Tải PDF": trả `Saved` sau một nhịp · `SaveFailed` | Khoá rồi báo "Đã lưu "Lich-trinh-Da-Nang.pdf"."; bytes `%PDF` · báo lỗi, nút mở lại | SP-22 |
| TC-11 | "Gửi" → "Ứng dụng khác" | Có tên tệp; `share` nhận `application/pdf`; báo "Đã mở bảng chia sẻ của điện thoại." | SP-22 |
| TC-12 | "Tải PDF" trả `SaveCancelled` | Không có thông báo, nút mở lại | SP-22 |
| TC-13 | `costEstimate = null` · chỗ ở có giá · `isIncomplete` true mà mọi ô đủ giá | "Chi phí ước tính: chưa xác định", bỏ số người · ô "chưa xác định", không có câu giá chi tiết · có "Ước tính chưa đủ", không có câu giá chi tiết | — |
| TC-14 | Có dự phòng 63.000 và `excludesIntercityTransport` · dự phòng `null` | "Đã cộng 63.000 đ dự phòng." và "Chưa gồm chi phí di chuyển liên tỉnh" · không có dòng dự phòng | — |
| TC-15 | Lịch đổi khi RD-16b đang mở rồi lưu, chia sẻ | Hai tệp dựng từ bản chụp lúc mở | — |
| TC-16 | `save` qua kênh giả: có tên đổi bởi hệ thống · huỷ · `PlatformException` · `MissingPluginException` | `Saved` với tên thật · `SaveCancelled` · `SaveFailed` · `SaveFailed` | — |
| TC-17 | Rời RD-16b khi đang tạo; cỡ chữ 130% ở 360dp | Không có ngoại lệ, không tràn | — |
| TC-18 | RD-16b với 5 ngày, 30 hoạt động ở 360dp | Không tràn; cuộn tới được "Tổng ước tính" và "Ước tính chưa đủ" | — |
| TC-19 | Mở xuất từ RD-63 khi thiếu nơi đến, rồi "Gửi" | Phụ đề tấm là `Lich-trinh.pdf` | — |
| TC-20 | Chạm "Ứng dụng khác" rồi chạm "Tải PDF" khi đang dựng · tắt chi phí khi `isTravelerCountAssumed` | Chỉ một lượt chia sẻ, không có lượt lưu · đầu trang không ghi số người | — |

**Máy thật hoặc máy ảo Android** (bắt buộc, vì phần Kotlin không có test tự động): lưu vào Tải xuống và vào nơi khác, trùng tên, huỷ, xoay máy khi hộp thoại mở, chia sẻ sang ứng dụng khác khi mất mạng; mở PDF kiểm dấu tiếng Việt; so RD-16, 16b, 16c với export. Ghi journal.

## 11. Giả định & Câu hỏi mở

**Sang đã chốt 25/12:** lối vào tạm ở RD-63; nguồn là lịch đã lưu; tổng theo máy chủ; lưu qua hộp thoại hệ thống; câu "Đã lưu "{tên tệp}"."; `printing` chuyển sang TASK-042.

- **A0 (CR):** F-49 ghi "Could · Cần CR". Phiếu coi quyết định 22/12 và 25/12 là quyết định dựng màn, không chờ CR riêng.
- **A1 (câu báo lưu):** AC-CD-49.2 và design ghi "vào Tải xuống". Người dùng nay tự chọn nơi lưu nên phiếu theo câu Sang chốt. PRD và design cần sửa theo ở lượt riêng.
- **A2 (giá lưu trú, Sang duyệt 25/12):** model lịch của app không có `price.unit` và không biết số phòng, nên hoạt động lưu trú có giá ghi "chưa xác định" thay vì tự nhân. Design chưa có trường hợp này.
- **A3 (lối vào RD-11d):** design đặt lối vào ở Quản lý chuyến đi. Lối ở RD-63 là tạm, bỏ hay giữ khi làm RD-11d.
- **A4 (phông):** Be Vietnam Pro, SIL OFL 1.1, chỉ dùng trong PDF; phông mặc định của `pdf` thiếu dấu tiếng Việt. Nguồn và commit của tệp phông ghi vào `docs/tech-stack-deps.md` khi chép.
- **A5 (TASK-042):** phiếu đó còn ghi `printing` ghim ở TASK-041, gọi `saveToDownloads` và đọc `Trip` trong bộ nhớ. Phải viết lại theo seam mới trước khi triển khai. TASK-037, 044, 049 dùng `share_plus` qua seam này: chữ ký `share` giữ nguyên.
- **A6 (số người tạm tính, Sang duyệt 25/12):** design ghi "1 người" cả khi tắt chi phí; phiếu bỏ số người ở trường hợp này để không hiện số đoán như số thật.
- **A7 (lịch có thể đã cũ):** RD-63 giữ lịch đang xem khi đọc lại lỗi mạng. Xuất lúc đó dùng bản đang xem; RD-63 đã báo lỗi mạng, PDF không ghi thêm dấu hiệu.
- **Package** (kiểm pub.dev 25/12, không bản nào bị rút): `pdf` 3.14.0 Apache-2.0, DavBfr · `share_plus` 13.3.1 BSD-3-Clause, Flutter Community · `path_provider` 2.1.7 BSD-3-Clause, nhóm Flutter. Không gói nào thu analytics.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `docs/tech-stack-deps.md` — sửa
- `assets/fonts/be_vietnam_pro/BeVietnamPro-Regular.ttf` — tạo mới
- `assets/fonts/be_vietnam_pro/BeVietnamPro-Bold.ttf` — tạo mới
- `assets/fonts/be_vietnam_pro/BeVietnamPro-Italic.ttf` — tạo mới
- `assets/fonts/be_vietnam_pro/OFL.txt` — tạo mới
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa
- `lib/bootstrap.dart` — sửa
- `lib/core/export/pdf_document_builder.dart` — tạo mới
- `lib/core/export/file_export_service.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `lib/features/itinerary/domain/itinerary_sheet_mapper.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/core/shared/trip_export/domain/itinerary_sheet.dart` — tạo mới
- `lib/features/trip_export/state/itinerary_table_controller.dart` — tạo mới
- `lib/features/trip_export/presentation/export_sheet.dart` — tạo mới
- `lib/features/trip_export/presentation/itinerary_table_screen.dart` — tạo mới
- `lib/features/trip_export/presentation/a4_preview.dart` — tạo mới
- `test/core/export/export_test.dart` — tạo mới
- `test/features/trip_export/itinerary_sheet_test.dart` — tạo mới
- `test/features/trip_export/itinerary_table_screen_test.dart` — tạo mới (gồm lối vào RD-63)

Tổng 24 tệp, đúng trần 24.
