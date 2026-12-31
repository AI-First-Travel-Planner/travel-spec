# TASK-040: RD-54 — Quét hoá đơn điền vào biểu mẫu Thêm chi tiêu (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-029 (blocks) — dùng kho chi tiêu dùng chung `lib/core/shared/trip_expense/` (`TripExpenseRepository.add`, `ExpenseDraft`, `ExpenseCategory`, bản giả, provider, dòng asset `assets/fixtures/expense/` trong `pubspec.yaml`) · TASK-029 (file) — phiếu này sửa `lib/core/shared/trip_expense/domain/trip_expense.dart` và `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` để thêm `receiptMediaId` (thêm field nullable, không đổi hành vi hay giá trị test của TASK-029) · `receipt.md`, `expense.md`, `media.md` v0.1-draft (contract nháp, chưa có backend → chạy bằng repository giả) · TASK-041, TASK-042 và các phiếu nhóm Chuyến đi khác (file) — cùng sửa `pubspec.yaml`, `pubspec.lock`, `.claude/rules/02-tech-stack.md`, `lib/core/l10n/strings.dart`; cùng thêm override vào `lib/core/di/data_overrides.dart`; phiếu RD-22 sau này (file) — `lib/features/itinerary/presentation/itinerary_screen.dart`
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 037, 038, 039, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 035, 037, 038, 039, 043) · `lib/core/l10n/strings.dart` (028, 029, 030, 031, 032, 033, 034, 041, 042) · `.claude/rules/02-tech-stack.md` (031, 034, 035, 041, 044) · `lib/features/itinerary/presentation/itinerary_screen.dart` (028, 030, 031, 039) · `lib/core/shared/trip_expense/domain/trip_expense.dart` (029) · `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` (029). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Từ 31/12/2026 kho và màn Chi tiêu do TASK-226 đến 229 dựng (thay TASK-045, 046): soát lại phụ thuộc và §12 trước khi làm. Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

App chưa có chỗ ghi khoản chi. Tab Chi tiêu của chuyến (`_SpendTab` trong `itinerary_screen.dart`) chỉ hiện tổng ước tính và câu "…sẽ làm ở RD-22 đầy đủ." Phiếu này:

- Thêm package `image_picker` 1.2.4 và seam ảnh `lib/core/media/`.
- Dựng luồng RD-54: tấm "Chọn ảnh hoá đơn" → máy ảnh của điện thoại hoặc trình chọn ảnh → màn "Đang đọc hoá đơn" → kết quả trên đầu biểu mẫu Thêm chi tiêu (RD-54d, 54e, 54f), ảnh không có hoá đơn (RD-54g), hết lượt quét (RD-54h).
- Dựng biểu mẫu Thêm chi tiêu **tối giản** (một phần RD-22f, 22g) làm chỗ nhận kết quả quét: Số tiền, Nhóm chi phí, Mô tả, Ngày chi, Hoá đơn, nút "Quét hoá đơn" và "Thêm chi tiêu". Lưu qua `TripExpenseRepository.add` của kho dùng chung TASK-029.
- Lối vào: tab Chi tiêu (`_SpendTab`) có nút "Thêm chi tiêu" (mở biểu mẫu) và "Quét hoá đơn" (mở biểu mẫu rồi mở ngay tấm chọn ảnh, như RD-63l). Thay câu "sẽ làm ở RD-22 đầy đủ".
- Feature `expense` chỉ giữ phần quét hoá đơn theo khuôn master plan §2 (entity, repository trả `Result<T>`, DTO `freezed` đúng field `receipt.md`, mapper, repository giả đọc fixture, provider), state và presentation của biểu mẫu. Domain khoản chi (entity, DTO, mapper, bản giả) **không** dựng lại: dùng `lib/core/shared/trip_expense/` (TASK-029), chỉ thêm `receiptMediaId`.

**Ngoài phạm vi:**
- RD-22 đầy đủ: danh sách khoản chi, sửa, xoá, chia tiền, "Ở đâu", "Trước chuyến đi", Ví, thanh báo ngân sách sau khi lưu. Thuộc phiếu RD-22 (Sang chốt 22/12 chỉ làm 10 màn). Phiếu RD-22 sẽ mở rộng biểu mẫu này, không dựng lại.
- Gọi backend thật (`remote_*`), tải ảnh lên kho ảnh (`media.md` cần ADR ngoại lệ, hard rule #6), bỏ GPS và EXIF trên máy (CQ-M02).
- Khung ngắm có bốn góc trong app (RD-54b) và lưới ảnh trong máy ở tấm chọn ảnh (RD-54): `image_picker` không làm được, xem §11 Q1, Q2.
- Tổng "Đã chi (ước tính)" ở `_SpendTab` chưa cộng khoản chi vừa lưu (thuộc RD-22).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-57 (`PRD.md:854`): AC-CD-57.1 → 57.5. FR-CD-54 AC-CD-54.1 (bắt buộc số tiền và nhóm; không mô tả thì lấy tên nhóm). R-09.4 (AI chỉ đọc, không tự lưu), R-00.3 (hạn mức, trả lượt). NFR-03 (ảnh ≤10 MB, bỏ GPS) |
| Feature List v1.6 | F-57 "Quét hoá đơn" · **Could · Cần CR** (`FEATURE-LIST.md:235`); SCR-EU-54 (`FEATURE-LIST.md:96`), lối vào 22f, 63l |
| Design | `specs/afp-design/app/pages/rd-54-quet-hoa-don.md`: "Đi vào và đi ra", "Bố cục", bảng Trạng thái, "Tiêu chí hiển thị", khung RD-54, 54b → 54g. `rd-22-chi-tieu.md` dòng 29–38 (màn Thêm chi tiêu, sáu nhóm), dòng 61 ("Còn thiếu"). `rd-63-lich-tung-ngay-tuy-chinh.md` dòng 48 (nút cộng có Quét hoá đơn). Export `specs/afp-design/app/exports/screens/rd-54-quet-hoa-don.png`, `rd-54-quet-hoa-don@states.png`. Prototype `spikes/design/man-54.js` (luật điền ô ở `fill54`, khung 54h ở `OVER.pick54`). `MASTER.md` §1 nguyên tắc 2 (không icon lấp lánh), §5 "Xin quyền", §6, §8 |
| Contract (nháp, `docs/rd-spec/api-contracts/`) | `receipt.md` v0.1-draft §1.2, §2.1 → §2.3, §3.1, §3.2, §4, §5. `expense.md` v0.1-draft §2.3, §3.2, §4. `media.md` v0.1-draft §1.2 (giới hạn 10 MB, định dạng), §1.4 dòng "Chụp hoá đơn", "Đính kèm ảnh hoá đơn khi hết lượt" |
| Rule | 02 (thêm package, seam), 03 luật 4 (package ngoài ở một file seam), 04 (4 trạng thái, không hiện 0, xin quyền đúng lúc), 08 (nhãn đúng chữ), 00-authority §C |
| Kiến trúc | Master plan §2 (khuôn dữ liệu giả), TASK-002 (`Result`, `Failure`), `lib/core/mock/fixture_loader.dart`, `lib/core/mock/mock_scenario.dart`, TASK-029 FR-T029-2 (kho `lib/core/shared/trip_expense/`), TASK-029 §11 Q5 |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |

## 3. Yêu cầu chức năng

- **FR-T040-1 — Thêm package và seam ảnh.** Ghim `image_picker: 1.2.4` (không `^`). Chỉ `lib/core/media/image_picker_seam.dart` import `image_picker` (rule 03 luật 4). File này có: lớp `PickedImage { path, sizeBytes, mimeType }`; abstract `ImageSourcePicker` với `Future<Result<PickedImage?>> takePhoto()` và `pickFromGallery()` (người dùng huỷ thì `Ok(null)`); bản thật `PluginImageSourcePicker` gọi `ImagePicker().pickImage(source: camera|gallery, maxWidth: 2048, maxHeight: 2048)`; `imageSourcePickerProvider` mặc định trỏ bản thật. Không mở được máy ảnh (`PlatformException`, máy không có ứng dụng máy ảnh) thì trả `Err` để màn báo và vẫn cho chọn ảnh có sẵn. Thêm dòng vào bảng "Dependency đã duyệt" ở `02-tech-stack.md`: `image_picker` · `1.2.4` · chụp hoặc chọn ảnh hoá đơn (F-57) · Apache-2.0 và BSD-3-Clause · nhóm Flutter (flutter.dev), phát hành đều · `Sang · 22/12/2026 (00-authority §C)`. Dòng "Camera, chọn ảnh, vị trí" ở "Hạng mục cần ADR-AP" ghi thêm "chọn ảnh, chụp ảnh: `image_picker` đã duyệt (TASK-040)"; phần vị trí giữ nguyên.
- **FR-T040-2 — Domain và dữ liệu giả quét hoá đơn; `receiptMediaId` cho kho chi tiêu.**
  - Entity và repository (`lib/features/expense/domain/receipt_scan.dart`): `ReceiptScanStatus` (`queued` · `running` · `succeeded` · `unreadable` · `notAReceipt` · `failed`); `ReceiptResult { int? amountVnd, String? description, ExpenseCategory? category, DateTime? date }` (`ExpenseCategory` lấy từ `lib/core/shared/trip_expense/domain/trip_expense.dart`, không khai lại); `ReceiptScan { scanId, status, result?, quotaRefunded }`; `ReceiptQuota { dailyLimit, used, remaining, resetsAt }`; abstract `ReceiptScanRepository` có `quota()`, `start(tripId, PickedImage)` → `Result<ReceiptScanTicket { scanId, mediaId }>`, `poll(scanId)` → `Result<ReceiptScan>`, `attach(PickedImage)` → `Result<String mediaId>` (chỉ đính kèm, không đọc).
  - DTO `freezed` (`receipt_dto.dart`) chỉ có field `receipt.md`: `ReceiptScanDto`, `ReceiptResultDto`, `ReceiptQuotaDto`, `CreateReceiptScanResponseDto { scanId, status, quota }`. Mapper (`receipt_mapper.dart`) giữ `null` là `null`, không thành `0` (BR-01); `result.category` lạ thành `null` (không đoán được, `receipt.md` §2.2 quy tắc 5).
  - Repository giả (`fake_receipt_scan_repository.dart`): đọc `assets/fixtures/expense/receipt.json` qua `FixtureLoader`, parse **cùng DTO** rồi mapper. Giữ `remaining` trong bộ nhớ: `start` trừ 1; lượt kết thúc `unreadable`, `not_a_receipt`, `failed` thì cộng lại (R-00.3). `remaining = 0` thì `start` trả `ApiFailure RECEIPT_QUOTA_EXCEEDED`. Kết quả lần quét lấy theo `FakeReceiptOutcome` truyền vào constructor; mặc định xoay vòng theo thứ tự mock của `receipt.md` §5 (`succeeded` → `unreadable` → `not_a_receipt` → `failed` → `succeeded` không có số tiền) để chạy tay thấy đủ khung. `poll` lần đầu trả `running`, lần sau trả kết quả. `MockScenario.error` → `ServerFailure`, `offline` → `OfflineFailure` (dùng `scenarioFailure`), `quotaExceeded` → `ApiFailure RECEIPT_QUOTA_EXCEEDED` (không sửa `mock_scenario.dart`). `attach` sinh `mediaId` UUIDv7 giả.
  - Provider (`receipt_scan_repository_provider.dart`): `receiptScanRepositoryProvider`, mặc định ném `UnimplementedError`. `lib/core/di/data_overrides.dart`: cả `devOverridesWith` và `remoteOverridesWith` trỏ bản giả (dựng `FixtureLoader(rootBundle, 600ms)` ngay trong override), comment `// chưa có backend`.
  - Sửa kho của TASK-029 (additive): `ExpenseDraft` thêm `String? receiptMediaId` (mặc định `null`); nếu `activityId` của `ExpenseDraft` đang bắt buộc thì đổi thành nullable (TASK-029 vẫn truyền giá trị như cũ). `FakeTripExpenseRepository.add` nhận và giữ `receiptMediaId` cùng khoản chi trong bộ nhớ, không đổi cách tính `description`, `budgetAlert`, idempotency của TASK-029. DTO request và mapper của TASK-029 không sửa ở phiếu này (chưa có bản `remote`); phiếu nối backend thêm `receiptMediaId` vào body (§11 Q9).
- **FR-T040-3 — Biểu mẫu Thêm chi tiêu tối giản.** `ExpenseFormScreen(trip)` theo `rd-22-chi-tieu.md` dòng 29–38, chỉ các phần: ô "Số tiền" cỡ lớn có đuôi "₫", tự chèn dấu chấm; "Nhóm chi phí" sáu ô "Ăn uống", "Di chuyển", "Lưu trú", "Vé", "Mua sắm", "Phát sinh" (đúng thứ tự enum `food` → `other`); "Mô tả" gợi ý "Chi cho việc gì?"; dòng "Ngày chi" mở tấm chọn một ngày của chuyến (mặc định hôm nay nếu nằm trong chuyến, không thì ngày đầu); mục "Hoá đơn" có "Thêm ảnh", khi có ảnh thì "Xem ảnh hoá đơn" và nút bỏ ảnh. Chân: dòng "Còn thiếu: số tiền, nhóm chi phí" khi thiếu; nút "Quét hoá đơn" (viền) và nút chính "Thêm chi tiêu", mờ nhưng bấm được khi thiếu (MASTER §5: bấm thì cuộn tới ô thiếu đầu tiên). "Thêm chi tiêu" gọi `TripExpenseRepository.add(tripId, ExpenseDraft(amountVnd, category, description (trống thì không gửi), date, activityId: null, receiptMediaId), idempotencyKey)`; `idempotencyKey` sinh khi mở biểu mẫu, giữ nguyên khi "Thử lại". Xong thì đóng màn, snackbar theo `budgetAlert` cùng chữ với TASK-029 FR-T029-5: `reached_80` → "Đã lưu. Đã dùng {p}% ngân sách", `exceeded_100` → "Đã lưu. Vượt ngân sách {x} đ", không có → "Đã lưu" (dùng lại chuỗi TASK-029 đã thêm vào `strings.dart`). Lỗi, mất mạng khi lưu: `AppBanner` lỗi có "Thử lại", giữ mọi ô (MASTER §1 nguyên tắc 6). State ở `expense_form_controller.dart`.
- **FR-T040-4 — Chọn ảnh, chụp, đọc.** "Quét hoá đơn" gọi `quota()` rồi mở tấm "Chọn ảnh hoá đơn" có hai dòng "Chụp ảnh" và "Chọn ảnh từ máy" (§11 Q2). Còn lượt: chọn xong một ảnh thì kiểm cỡ (quá 10.485.760 byte → snackbar "Ảnh quá 10 MB", không gửi; `media.md` §1.1), rồi `start` và mở màn "Đang đọc": ảnh lớn trong khung, vệt quét chạy qua (tắt khi máy bật giảm chuyển động), dòng "Đang đọc hoá đơn", nút chữ "Huỷ". Controller hỏi `poll` 2 giây một lần (`receipt.md` §1.2) tới khi ra trạng thái cuối. "Huỷ" ngừng hỏi, bỏ kết quả, về biểu mẫu, các ô giữ nguyên. Hết lượt (`quota.remaining = 0` hoặc `start` trả `RECEIPT_QUOTA_EXCEEDED`): tấm chọn ảnh có khối cảnh báo "Hết lượt quét hôm nay" kèm câu "Ảnh vẫn được đính kèm, bạn tự nhập số tiền nhé. Ngày mai quét tiếp được." (khung RD-54h, `man-54.js`); chọn ảnh thì chỉ `attach`, không đọc (AC-CD-57.4). "Thêm ảnh" trong mục Hoá đơn cũng mở tấm này ở chế độ chỉ đính kèm. Máy ảnh không mở được: snackbar §11 Q3, tấm vẫn còn để chọn ảnh có sẵn.
- **FR-T040-5 — Điền kết quả vào biểu mẫu.** Hàm thuần `applyReceipt(FormValues current, ReceiptResult result, {ReceiptResult? previous, required DateTimeRange tripDays})` (`receipt_fill.dart`), đúng luật `fill54` của prototype và R-09.4:
  - Mỗi ô (số tiền, mô tả, nhóm) chỉ điền khi đang trống, hoặc đang bằng giá trị lần quét trước điền mà chưa ai sửa.
  - Ngày chi chỉ đổi khi người dùng chưa đổi ngày và ngày trên hoá đơn nằm trong chuyến.
  - Không bao giờ tự lưu khoản chi.
  - `succeeded` có `amountVnd`, ô Số tiền đang trống hoặc bằng số đó: khối kết quả "Đã điền từ hoá đơn", phụ "Kiểm tra lại trước khi lưu." (RD-54d).
  - `succeeded`, ô Số tiền đã có số khác do người dùng gõ: giữ số đã gõ; khối "Hoá đơn ghi {x}", phụ "Số bạn nhập đang được giữ.", nút "Dùng số này" thay số (RD-54f, AC-CD-57.2). `{x}` định dạng bằng `money()`.
  - `unreadable`, hoặc `succeeded` mà `amountVnd = null` (hoá đơn ngoại tệ, CQ-D19): ô Số tiền giữ nguyên (trống thì để trống, không điền 0); khối cảnh báo "Chưa đọc được số tiền", phụ "Bạn nhập giúp nhé."; con trỏ vào ô Số tiền (RD-54e). Các ô khác vẫn điền nếu đọc được.
  - Ảnh được gắn vào mục Hoá đơn trong mọi trường hợp trên.
  - Icon khối kết quả: icon hoá đơn hoặc dấu tích, **không** icon lấp lánh (MASTER §1 nguyên tắc 2).
- **FR-T040-6 — Ảnh không có hoá đơn, lỗi đọc.** `not_a_receipt`: màn đọc tắt vệt quét, hiện "Không thấy hoá đơn trong ảnh", nút chính "Chọn ảnh khác" (mở lại tấm chọn ảnh) và nút chữ "Tự nhập" (về biểu mẫu, các ô giữ nguyên) (RD-54g). `failed`, lỗi hoặc mất mạng khi `start`, `poll`: màn đọc hiện `StateView` lỗi hoặc mất mạng của MASTER §6, nút "Thử lại" (gửi lại đúng ảnh đó với `Idempotency-Key` mới ở bản thật; bản giả gọi lại `start`) và nút chữ "Tự nhập"; ảnh vẫn gắn vào mục Hoá đơn (bảng Trạng thái của `rd-54-quet-hoa-don.md`). Không tự gửi lại (`receipt.md` §2.2 quy tắc 4).

## 4. Giao diện & Trạng thái

Màn: biểu mẫu Thêm chi tiêu (một phần RD-22f, 22g) và màn "Đang đọc" (RD-54c, 54g); tấm "Chọn ảnh hoá đơn" (RD-54, 54h), tấm "Ảnh hoá đơn", tấm "Ngày chi". RD-54b dùng máy ảnh của điện thoại (§11 Q1). Design: `rd-54-quet-hoa-don.md` + export `rd-54-quet-hoa-don.png`, `rd-54-quet-hoa-don@states.png`; `rd-22-chi-tieu.md`. Component có sẵn: `showAppSheet`, `AppButton`, `AppBanner`, `StateView`, `AsyncStateView`; token từ `lib/core/design_system/tokens/`. Màn máy ảnh, đang đọc dùng nền xanh đậm toàn màn theo design (token `AppColors`, không chép mã màu từ ảnh).

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-22f | Biểu mẫu trống | Các ô trống, "Còn thiếu: số tiền, nhóm chi phí", "Thêm chi tiêu" mờ | Nhập · "Quét hoá đơn" |
| RD-54 | Chọn ảnh | Tấm "Chọn ảnh hoá đơn": "Chụp ảnh", "Chọn ảnh từ máy" | Chụp hoặc chọn |
| RD-54b | Chụp | Máy ảnh của điện thoại | Chụp · quay lại về tấm |
| RD-54c | Đang đọc | Ảnh lớn, vệt quét, "Đang đọc hoá đơn" | "Huỷ" |
| RD-54d | Đã điền | Khối "Đã điền từ hoá đơn" · "Kiểm tra lại trước khi lưu." trên ô Số tiền | Sửa ô · "Thêm chi tiêu" |
| RD-54e | Chưa đọc được số tiền | Khối cảnh báo "Chưa đọc được số tiền" · "Bạn nhập giúp nhé."; ô Số tiền trống, có con trỏ | Gõ số tiền |
| RD-54f | Số đã gõ khác | "Hoá đơn ghi {x}" · "Số bạn nhập đang được giữ." | "Dùng số này" |
| RD-54g | Ảnh không có hoá đơn | "Không thấy hoá đơn trong ảnh" | "Chọn ảnh khác" · "Tự nhập" |
| RD-54h | Hết lượt quét | Khối "Hết lượt quét hôm nay" trên đầu tấm chọn ảnh | Chọn ảnh để đính kèm |
| — | Đang tải lượt quét | Nút "Quét hoá đơn" `AppButton(busy: true)` khi chờ `quota()` | Không |
| — | Lỗi, mất mạng khi đọc | Màn đọc: `StateView` lỗi hoặc mất mạng (MASTER §6) | "Thử lại" · "Tự nhập" |
| — | Lỗi, mất mạng khi lấy lượt quét | Snackbar `stateErrorMessage` / `stateOfflineMessage`; vẫn mở tấm ở chế độ chỉ đính kèm | Chọn ảnh |
| — | Đang lưu | "Thêm chi tiêu" `busy`, các nút khác tắt | Không |
| — | Lỗi, mất mạng khi lưu | `AppBanner` lỗi + "Thử lại", các ô giữ nguyên | "Thử lại" |
| — | Ảnh quá 10 MB | Snackbar "Ảnh quá 10 MB" | Chọn ảnh khác |

Trạng thái "rỗng" không áp: biểu mẫu là màn nhập, không tải danh sách.

## 5. Giao diện tích hợp & Dữ liệu

Không có bản `remote`. Repository giả **mô phỏng** các endpoint sau (trích contract nháp). Tiền tố `/api/app/v1/`.

**`GET /expense/receipt-quota`** (`receipt.md` §2.3) → `PlanQuota`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `kind` | `receipt_scan` | không | Kiểm đúng loại |
| `dailyLimit`, `used`, `remaining` | integer | không | `remaining = 0` → RD-54h |
| `resetsAt` | ISO UTC | không | Giữ trong entity; màn chưa hiện giờ |

**`POST /expense/trips/{tripId}/receipt-scans`** (§2.1). Header `Idempotency-Key`. Request: `mediaId` (UUIDv7, bắt buộc). Response `202`: `scanId`, `status = queued`, `quota`. Lỗi: `429 RECEIPT_QUOTA_EXCEEDED`, `422 RECEIPT_MEDIA_INVALID`, `404 TRIP_NOT_FOUND`, `403 TRIP_NOT_EDITOR`.

**`GET /expense/receipt-scans/{scanId}`** (§2.2) → `ReceiptScan`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `scanId`, `tripId` | UUIDv7 | không | Khoá |
| `status` | enum §3.1 | không | Chọn khung 54c/d/e/g |
| `result.amountVnd` | integer | có | Số tiền; `null` → RD-54e |
| `result.description` | string ≤100 | có | Mô tả |
| `result.category` | enum `expense.md` §3.2 | có | Nhóm chi phí |
| `result.date` | `YYYY-MM-DD` | có | Ngày chi nếu nằm trong chuyến |
| `quotaRefunded` | boolean | không | Bản giả cộng lại lượt |

Không đọc: `createdAt`, `finishedAt`.

**`POST /media/uploads` → tải lên → `POST /media/uploads/{mediaId}/complete`** (`media.md` §2.1, §2.2, `kind = receipt`): bản giả không tải gì, chỉ sinh một `mediaId` UUIDv7 giả (dùng `lib/core/network/uuid_v7.dart`). Phía app chỉ kiểm trước `sizeBytes ≤ 10.485.760`.

**`POST /expense/trips/{tripId}/expenses`** (`expense.md` §2.3). Header `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `amountVnd` | integer 1 → 10.000.000.000 | ✔ | Ô Số tiền |
| `category` | enum | ✔ | Nhóm chi phí |
| `description` | string ≤100 \| null | — | Ô Mô tả, trống thì `null` |
| `date` | `YYYY-MM-DD` | — | Ngày chi |
| `receiptMediaId` | UUIDv7 \| null | — | Ảnh đang gắn |

Không gửi ở phiếu này: `paidByMemberId`, `split` (máy chủ mặc định người gọi trả, chia đều), `activityId`.

Response `201`: `{ expense, summary, budgetAlert }`; đọc qua `ExpenseAdded` của kho TASK-029 (`expense`, `budgetAlert.crossed`, và hai field `summary.budget` mà TASK-029 dùng cho chữ snackbar). Endpoint này do bản giả `FakeTripExpenseRepository` của TASK-029 mô phỏng; phiếu này chỉ thêm `receiptMediaId` vào `ExpenseDraft` và bản giả (FR-T040-2).

**Fixture** (chép từ ví dụ JSON trong contract, `tripId` theo ví dụ contract):
- `assets/fixtures/expense/receipt.json`: `{ "quota": <§2.3>, "created": <§2.1 202>, "scans": { "succeeded": <§2.2>, "unreadable": …, "not_a_receipt": …, "failed": …, "succeeded_no_amount": … } }`. Bốn bản sau dựng theo bảng Mock §5 (`result = null`, `quotaRefunded = true`; bản ngoại tệ `amountVnd = null`).
- Khoản chi: không thêm fixture; kho TASK-029 đã có `assets/fixtures/expense/expenses_trip_b0001.json`, chuyến cục bộ bắt đầu rỗng. Thư mục `assets/fixtures/expense/` đã được TASK-029 khai trong `pubspec.yaml`.

Không thêm field, không đổi contract.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration. Ảnh chỉ là đường dẫn tệp tạm do `image_picker` trả, sống trong state của biểu mẫu; rời biểu mẫu là bỏ (đúng `rd-54-quet-hoa-don.md` bảng Dữ liệu: "Chỉ giữ trên máy tới khi lưu khoản chi"). Khoản chi giả (kèm `receiptMediaId`) giữ trong bộ nhớ của `FakeTripExpenseRepository` (TASK-029).

## 6. Quy tắc nghiệp vụ & Biên

- **AI chỉ đọc, người dùng tự lưu** (R-09.4, AC-CD-57.1): không có đường nào tạo khoản chi ngoài nút "Thêm chi tiêu".
- **Luật điền ô** (FR-T040-5): ô có chữ do người dùng gõ không bao giờ bị ghi đè. Quét lần hai thay được ô do lần quét trước điền nếu chưa ai sửa. Hàm thuần, test được không cần widget.
- **Hạn mức** (R-00.3, AC-CD-57.3, 57.4): mỗi lần đọc trừ một lượt; `unreadable`, `not_a_receipt`, `failed` trả lượt (bản giả mô phỏng). Màn không hiện số lượt còn (MASTER §5 "Lượt tạo AI": không hiện số lượt còn lại); chỉ báo khi hết.
- **Huỷ khi đang đọc**: contract không có endpoint huỷ; lượt đã trừ vẫn trừ nếu máy chủ đọc xong (§11 Q4). App bỏ kết quả, không điền.
- **Ngày trên hoá đơn ngoài chuyến**: không đổi Ngày chi (`receipt.md` §2.2 quy tắc 6: app tự quyết).
- **Nhóm lạ**: `category` không thuộc sáu giá trị thì coi như không đoán được, không điền (với kết quả quét); với khoản chi trả về thì kho TASK-029 đọc thành `other` (`expense.md` §3).
- **Xin quyền** (rule 04, MASTER §5): `image_picker` dùng ứng dụng máy ảnh và Android Photo Picker, không cần quyền `CAMERA` hay đọc bộ nhớ, nên không có hộp xin quyền. Không thêm quyền vào `AndroidManifest.xml`. Lượt implement chạy `bash scripts/ci/check-android.sh devDebug` để chắc plugin không kéo quyền mới vào merged manifest.
- **Quyền riêng tư**: không log đường dẫn ảnh, nội dung kết quả đọc, số tiền (`receipt.md` §2.1 "ảnh và kết quả đọc là PII").
- **Trợ năng**: vùng chạm ≥48dp; khối kết quả có `Semantics(liveRegion: true)` như `role="status"` của prototype; vệt quét tắt khi `MediaQuery.disableAnimations`.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract) | messageEn (contract) | App hiển thị |
|---|---|---|---|---|
| `RECEIPT_QUOTA_EXCEEDED` | 429 | Hôm nay bạn đã hết lượt quét hoá đơn. | You've used all receipt scans for today. | RD-54h: khối "Hết lượt quét hôm nay", ảnh chỉ đính kèm |
| `RECEIPT_MEDIA_INVALID` | 422 | Ảnh chưa dùng được. Hãy chọn lại ảnh khác. | This photo can't be used. | Snackbar `messageVi`, mở lại tấm chọn ảnh |
| `RECEIPT_SCAN_NOT_FOUND` | 404 | Không tìm thấy lượt quét này. | Scan not found. | Snackbar `messageVi`, về biểu mẫu |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. (`trip.md` §4) | Trip not found. | Snackbar `messageVi`, đóng biểu mẫu |
| `TRIP_NOT_EDITOR` | 403 | theo `itinerary.md` §4 | theo `itinerary.md` §4 | Snackbar `messageVi` (chuyến cục bộ luôn là Chủ chuyến nên chưa xảy ra) |
| `EXPENSE_VALIDATION_FAILED` + fieldErrors | 422 | Khoản chi chưa hợp lệ. | The expense is invalid. | `fieldErrors[].messageVi` dưới đúng ô (`amountVnd`, `category`, `date`, `description`) |
| `MEDIA_TOO_LARGE` (kiểm trước ở app) | 422 | — (`media.md` §2.1 ghi "Ảnh quá 10 MB") | — | Snackbar "Ảnh quá 10 MB" |
| Trạng thái `failed` | — | — | — | Màn đọc: `stateErrorMessage` + "Thử lại" · "Tự nhập" |
| Mất mạng | — | — | — | Đọc: `stateOfflineMessage` + "Thử lại" · "Tự nhập". Lưu: banner + "Thử lại", giữ ô |
| 5xx | 5xx | — | — | Như `failed`; không lộ body thô |

`messageEn` null thì dùng `messageVi` (rule 04). Bản giả trả được: `RECEIPT_QUOTA_EXCEEDED` (kịch bản `quotaExceeded` hoặc hết lượt trong bộ nhớ), `ServerFailure` (kịch bản `error`), `OfflineFailure` (kịch bản `offline`), trạng thái `failed` (theo `FakeReceiptOutcome`).

## 8. NFR liên quan

- NFR-03: ảnh hoá đơn ≤10 MB; cạnh dài thu nhỏ còn 2.048 px khi chọn (`maxWidth`, `maxHeight`), khớp `media.md` §1.2.
- Rule 04: 4 trạng thái cho phần có dữ liệu máy chủ (lượt quét, đọc, lưu); "rỗng" không áp (ghi ở §4).
- **Data safety:** phiếu này chưa gửi ảnh đi đâu (dữ liệu giả). Khi nối backend: khai "Ảnh" được thu thập, gửi Backend và nhà cung cấp AI để đọc hoá đơn (`receipt.md` §3.5), không dùng cho quảng cáo. Ghi vào checklist phát hành, không làm ở phiếu này.
- Rule 02: `image_picker` không thu analytics; lượt implement soi merged manifest (ADR-E10).
- Mục tiêu đề xuất, chưa có nguồn PRD: từ lúc chọn ảnh tới khi hiện màn đọc ≤1 giây trên máy tầm trung.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chạm "Quét hoá đơn" ở tab Chi tiêu THE SYSTEM SHALL mở biểu mẫu Thêm chi tiêu rồi mở tấm "Chọn ảnh hoá đơn" có "Chụp ảnh" và "Chọn ảnh từ máy".
- AC-2: WHEN người dùng chọn một ảnh khi còn lượt quét THE SYSTEM SHALL hiện màn "Đang đọc hoá đơn" có nút "Huỷ" và hỏi kết quả 2 giây một lần.
- AC-3: WHEN đọc xong mà các ô còn trống THE SYSTEM SHALL điền số tiền, mô tả, nhóm, và ngày (nếu nằm trong chuyến), hiện "Đã điền từ hoá đơn" · "Kiểm tra lại trước khi lưu.", và SHALL NOT tự lưu khoản chi.
- AC-4: IF người dùng đã gõ 300.000 ₫ và hoá đơn ghi 345.000 ₫ THEN THE SYSTEM SHALL giữ 300.000 ₫ và hiện "Hoá đơn ghi 345.000 ₫" · "Số bạn nhập đang được giữ." kèm "Dùng số này"; WHEN chạm "Dùng số này" THE SYSTEM SHALL đổi ô thành 345.000 ₫.
- AC-5: IF không đọc được số tiền THEN THE SYSTEM SHALL để trống ô Số tiền (không hiện 0), đặt con trỏ vào ô đó và hiện "Chưa đọc được số tiền" · "Bạn nhập giúp nhé."
- AC-6: IF ảnh không có hoá đơn THEN THE SYSTEM SHALL hiện "Không thấy hoá đơn trong ảnh" với "Chọn ảnh khác" và "Tự nhập".
- AC-7: WHEN người dùng chạm "Huỷ" khi đang đọc THE SYSTEM SHALL về biểu mẫu với các ô giữ nguyên.
- AC-8: IF hết lượt quét hôm nay THEN THE SYSTEM SHALL hiện "Hết lượt quét hôm nay" trên tấm chọn ảnh và ảnh chọn sau đó chỉ được đính kèm, không đọc.
- AC-9: IF ảnh lớn hơn 10 MB THEN THE SYSTEM SHALL báo "Ảnh quá 10 MB" và không gửi đọc.
- AC-10: WHEN người dùng chạm "Thêm chi tiêu" khi đủ số tiền và nhóm THE SYSTEM SHALL lưu khoản chi kèm ảnh đang gắn và báo "Đã lưu"; IF lưu lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện lỗi kèm "Thử lại" và giữ các ô.

## 10. Test Cases

Test mới theo TDD (`test(TASK-040)` đỏ trước `feat(TASK-040)`, trừ khi `00-authority` §B). Test widget thay `imageSourcePickerProvider` bằng bản giả trả `PickedImage` cố định, không cần máy thật. Test cũ của `itinerary_screen.dart` (`test/itinerary_flow_test.dart`) phải xanh, không sửa expected (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `applyReceipt`: các ô trống, kết quả đủ (345.000, "Hải sản Cô Ba", `food`, ngày trong chuyến) | Điền cả bốn ô; khối "Đã điền từ hoá đơn" | — |
| TC-02 | `applyReceipt`: ô Số tiền 300.000 do người dùng gõ, hoá đơn 345.000 | Giữ 300.000; khối "Hoá đơn ghi 345.000 ₫"; mô tả, nhóm vẫn điền nếu trống | — |
| TC-03 | `applyReceipt`: `amountVnd = null` (ngoại tệ) · `unreadable` | Ô Số tiền trống, không phải 0; khối "Chưa đọc được số tiền"; ô khác điền nếu có | — |
| TC-04 | `applyReceipt`: quét lần hai, ô do lần một điền chưa sửa · ô do lần một điền đã sửa | Thay bằng kết quả mới · giữ chữ người dùng | — |
| TC-05 | `applyReceipt`: ngày hoá đơn ngoài chuyến · người dùng đã đổi ngày | Ngày chi không đổi trong cả hai trường hợp | — |
| TC-06 | Fixture `receipt.json` qua `receipt_dto` + mapper; `result.category` lạ | Parse không lỗi; `null` giữ `null`; category lạ thành `null` | — |
| TC-06b | `FakeTripExpenseRepository.add` với `ExpenseDraft(receiptMediaId: …, activityId: null)` | Khoản chi được ghi, giữ `receiptMediaId`; test của TASK-029 vẫn xanh, không sửa expected | — |
| TC-07 | `FakeReceiptScanRepository`: quota 10 → `start` → `poll` hai lần · outcome `unreadable` · `remaining = 0` · kịch bản `offline`, `error` | `remaining` 9 rồi `running` → `succeeded` · lượt được trả về 10 · `ApiFailure RECEIPT_QUOTA_EXCEEDED` · `OfflineFailure`, `ServerFailure` | — |
| TC-08 | Widget: tab Chi tiêu → "Quét hoá đơn" → chọn ảnh (outcome `succeeded`) | Biểu mẫu mở, tấm chọn ảnh mở; màn "Đang đọc hoá đơn"; sau 2 giây (fake async) về biểu mẫu với ô đã điền và khối "Đã điền từ hoá đơn"; chưa có khoản chi nào được lưu | — |
| TC-09 | Widget 4 trạng thái màn đọc: đang đọc · `failed` · mất mạng · `not_a_receipt` | Vệt quét + "Huỷ" · `stateErrorMessage` + "Thử lại" + "Tự nhập" · `stateOfflineMessage` + "Thử lại" · "Không thấy hoá đơn trong ảnh" + "Chọn ảnh khác" + "Tự nhập" | — |
| TC-10 | Widget: gõ 300.000 → quét → "Dùng số này" | Khối RD-54f hiện; sau khi chạm ô là 345.000 | — |
| TC-11 | Widget: đang đọc → "Huỷ" | Về biểu mẫu, ô giữ nguyên, không điền khi `poll` kế tiếp trả kết quả | — |
| TC-12 | Widget: hết lượt → tấm chọn ảnh → chọn ảnh | Khối "Hết lượt quét hôm nay"; không có màn đọc; mục Hoá đơn có "Xem ảnh hoá đơn" | — |
| TC-13 | Widget: ảnh `sizeBytes = 10.485.761` | Snackbar "Ảnh quá 10 MB", không gọi `start` | — |
| TC-14 | Widget: "Thêm chi tiêu" khi thiếu · đủ → lưu thành công · kịch bản `offline` khi lưu → "Thử lại" | "Còn thiếu: số tiền, nhóm chi phí", không gọi `add` · snackbar "Đã lưu", màn đóng, `add` nhận đúng `receiptMediaId` và `idempotencyKey`; "Thử lại" giữ nguyên `idempotencyKey` · banner mất mạng, ô giữ nguyên, lần hai lưu được | — |
| TC-15 | Widget: bản giả picker trả `Err` khi chụp | Snackbar §11 Q3, tấm chọn ảnh vẫn mở | — |
| TC-16 | `devOverrides`, `remoteOverrides` resolve `receiptScanRepositoryProvider` | Cả hai là `FakeReceiptScanRepository` | — |

Có gọi AI ở bản thật (đọc ảnh) nhưng phiếu này chạy bản giả, không có prompt hay mô hình trong app; eval case thuộc Backend (`receipt.md` `calls_ai: yes`).

**Ảnh máy thật** (rule 08): chụp RD-54d, 54e, 54f, 54g, 54h, so với `rd-54-quet-hoa-don@states.png`, ghi journal.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** chỉ UI + dữ liệu giả; gật `image_picker` 1.2.4 trong phiếu (treo hard rule #5, `00-authority` §C); seam `lib/core/media/`.

**Cần Sang xác nhận khi duyệt:**
- **A0 (CR):** F-57 là **Could · Cần CR** (`FEATURE-LIST.md:235`); design page ghi "cần phiếu CR trước khi dựng" và rule 08 "màn ngoài phạm vi ⇒ phiếu CR". Phiếu này coi lần chốt 22/12 ("Chỉ 10 màn chưa code", có RD-54) là quyết định dựng. Nếu vẫn cần phiếu CR riêng thì dừng trước `/implement-task`.
- **A1:** biểu mẫu Thêm chi tiêu tối giản (một phần RD-22) nằm trong phiếu này vì kết quả quét phải có chỗ hiện (design RD-54 "kết quả nằm trên đầu biểu mẫu Thêm chi tiêu"). Phiếu RD-22 sau mở rộng biểu mẫu này.
- **A2:** dùng `money()` (`lib/core/utils/format.dart`, đuôi "₫") như các màn đã có và như design RD-54, RD-22. MASTER §8 và rule 04 ghi đuôi "đ". Chưa đổi ở phiếu này.
- **A3:** khung RD-54h (hết lượt) không có trong bảng mã khung của design page nhưng có trong PRD AC-CD-57.4, contract `receipt.md` §1.4 và prototype `man-54.js`. Câu chữ lấy nguyên văn prototype.
- **A4:** icon khối kết quả không dùng lấp lánh, theo MASTER §1 nguyên tắc 2 (trả lời ghi chú cuối design page).

**Câu hỏi mở:**
- **Q1 (RD-54b):** khung ngắm có bốn góc và câu "Đặt trọn hoá đơn vào khung" cần package `camera` (chưa duyệt). Phiếu dùng máy ảnh của điện thoại qua `image_picker`. Muốn đúng design thì cần gật `camera` ở phiếu sau.
- **Q2 (RD-54):** lưới ảnh trong máy ngay trong tấm cần package đọc thư viện ảnh (vd `photo_manager`) và quyền đọc ảnh. Phiếu dùng hai dòng "Chụp ảnh", "Chọn ảnh từ máy" (Android Photo Picker, không cần quyền). Đổi bố cục này cần sửa design page (rule 08 "Đổi design").
- **Q3 (chữ mới):** máy ảnh không mở được: design chưa có câu. Đề xuất "Chưa mở được máy ảnh. Bạn chọn ảnh có sẵn nhé." Sang duyệt chữ trước khi implement; không duyệt thì dùng `l.stateErrorMessage`.
- **Q4 (huỷ lượt):** contract không có endpoint huỷ lượt quét; "Huỷ" ở app chỉ ngừng hỏi. Lượt vẫn bị trừ nếu máy chủ đọc xong. Cần Backend xác nhận có muốn thêm huỷ không.
- **Q5 (tải ảnh):** `media.md` cần ADR ngoại lệ "app tải thẳng lên kho ảnh" (hard rule #6) và chọn cách bỏ GPS, EXIF trên máy (CQ-M02). `image_picker` khi thu nhỏ ảnh có thể chép lại một số thẻ EXIF. Phải giải xong trước phiếu nối backend; phiếu này không tải gì.
- **Q6 (`tripId`):** chuyến có lịch hiện là chuyến cục bộ (`Trip.id` kiểu `int`). Bản giả dùng `'${trip.id}'` làm `tripId`. Khi lịch trình lên máy chủ, `tripId` đổi sang UUIDv7 của máy chủ.
- **Q8 (hai biểu mẫu Thêm chi tiêu):** TASK-029 dựng biểu mẫu "Thêm chi tiêu" cho RD-57h trong feature `itinerary` (`activity_extras_sheets.dart`: ngày và nơi chỉ đọc, có `activityId`); phiếu này dựng biểu mẫu cho tab Chi tiêu và quét hoá đơn trong feature `expense` (chọn ngày, mục Hoá đơn, khối kết quả quét). Hai biểu mẫu cùng ghi qua `TripExpenseRepository.add`, cùng chữ, nhưng là hai widget. Đề xuất: khi làm RD-22 đầy đủ, gộp về **một** biểu mẫu đặt ở `lib/core/shared/trip_expense/presentation/expense_form.dart`, nhận tham số tuỳ chọn (`activityId` + ngày, nơi cố định cho RD-57h; bật mục Hoá đơn và nút "Quét hoá đơn" qua một callback do feature `expense` truyền vào, để `core` không phụ thuộc `image_picker` hay feature). Phiếu RD-22 xoá hai bản riêng. Chưa gộp ở phiếu này để không sửa màn của TASK-029 và giữ trần 24 file.
- **Q9 (`receiptMediaId` khi nối backend):** phiếu này chỉ thêm field vào `ExpenseDraft` và bản giả. Phiếu `remote` của chi tiêu phải gửi `receiptMediaId` trong body `POST /expense/trips/{tripId}/expenses` (DTO request, mapper của TASK-029).
- **Q7 (rule 03 luật 3):** `itinerary_screen.dart` import `ExpenseFormScreen` của feature `expense` để mở màn, giống cách đang import `trip_create/presentation/trip_info_screen.dart`. Nếu muốn tách hẳn thì cần một router chung ở `core`, ngoài phạm vi phiếu.
- **Rủi ro package:** `image_picker` 1.2.4 nhóm Flutter bảo trì, Apache-2.0 và BSD-3-Clause, không thu analytics; kéo `image_picker_android` (dùng Android Photo Picker trên Android 11+ có bản cập nhật Google Play system, máy cũ hơn rơi về trình chọn tệp).

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa (thêm `image_picker: 1.2.4`; asset `assets/fixtures/expense/` đã có từ TASK-029)
- `pubspec.lock` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `lib/core/media/image_picker_seam.dart` — tạo mới
- `lib/features/expense/domain/receipt_scan.dart` — tạo mới (entity + `ReceiptScanRepository`)
- `lib/features/expense/domain/receipt_fill.dart` — tạo mới
- `lib/features/expense/data/dto/receipt_dto.dart` — tạo mới
- `lib/features/expense/data/dto/receipt_dto.freezed.dart` — tạo mới
- `lib/features/expense/data/dto/receipt_dto.g.dart` — tạo mới
- `lib/features/expense/data/receipt_mapper.dart` — tạo mới
- `lib/features/expense/data/fake_receipt_scan_repository.dart` — tạo mới
- `lib/features/expense/data/receipt_scan_repository_provider.dart` — tạo mới
- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (TASK-029; `ExpenseDraft.receiptMediaId`)
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — sửa (TASK-029; giữ `receiptMediaId`)
- `lib/features/expense/state/expense_form_controller.dart` — tạo mới
- `lib/features/expense/presentation/expense_form_screen.dart` — tạo mới (biểu mẫu, tấm chọn ảnh, tấm ảnh hoá đơn, tấm ngày chi)
- `lib/features/expense/presentation/receipt_scan_screen.dart` — tạo mới (màn đang đọc, RD-54c, 54g, lỗi)
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (lối vào ở `_SpendTab`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `assets/fixtures/expense/receipt.json` — tạo mới
- `test/features/expense/receipt_fill_test.dart` — tạo mới
- `test/features/expense/receipt_data_test.dart` — tạo mới (TC-06, TC-06b, TC-07, TC-16)
- `test/features/expense/expense_form_scan_test.dart` — tạo mới

Tổng 24 file, đúng trần (bỏ 6 file domain, DTO, mapper, bản giả, provider, fixture chi tiêu trùng với TASK-029; thêm 2 file sửa của TASK-029). Hai file sinh tự động ra từ một lệnh `dart run build_runner build`. Không sửa `AndroidManifest.xml` (§6 "Xin quyền"); nếu `check-android.sh` báo quyền mới từ plugin thì dừng và hỏi, không tự thêm file.
