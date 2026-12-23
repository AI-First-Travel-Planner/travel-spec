# TASK-029: RD-57 — Chi tiết hoạt động: dự phòng, ngân sách, ghi chú, thêm chi tiêu (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-028-chi-tiet-hoat-dong (2/2) — TASK-028 khung RD-57, 57b, 57d, 57e, 57g, 57i + repository lịch trình giả → **TASK-029 khung RD-57c, 57f, 57h**
**Dependencies**: BUG-020 (afp-app) (blocks) — `money()` đổi hậu tố sang "đ" theo MASTER §8 (PR #43); TC-07, 09, 11 kỳ vọng "đ" · TASK-028 (blocks) — dùng lại `ItineraryRepository`, `FakeItineraryRepository`, DTO, fixture, `ActivityDetailScreen` và controller · `itinerary.md`, `expense.md` v0.1-draft (contract, nháp) — chạy bằng repository giả, chưa có `remote_` · TASK-030, TASK-031, TASK-032, TASK-033, TASK-034, TASK-035, TASK-037, TASK-038, TASK-039, TASK-041, TASK-042, TASK-043, TASK-044 (file) — cùng sửa `pubspec.yaml`, `lib/core/di/data_overrides.dart`, `lib/core/l10n/strings.dart`, `test/fixtures_contract_test.dart` hoặc các file `lib/features/itinerary/`; từng file và phiếu ở dòng Parallel · TASK-040 (file) — RD-54 sửa `lib/core/shared/trip_expense/domain/trip_expense.dart` và `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` để thêm `receiptMediaId`; chạy sau phiếu này (TASK-040 ghi TASK-029 blocks, §11 Q5)
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 030, 031, 034, 035, 037, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 030, 031, 034, 035, 037, 038, 039, 040, 043) · `lib/core/l10n/strings.dart` (028, 030, 031, 032, 033, 034, 040, 041, 042) · `test/fixtures_contract_test.dart` (028, 032, 034, 037, 038, 039) · `lib/features/itinerary/data/fake_itinerary_repository.dart` (028, 032, 033) · `lib/features/itinerary/domain/itinerary_repository.dart` (028, 032) · `lib/features/itinerary/data/itinerary_mapper.dart` (028, 032) · `lib/features/itinerary/data/dto/itinerary_dto.g.dart` (028, 032) · `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` (028, 032) · `lib/features/itinerary/data/dto/itinerary_dto.dart` (028, 032) · `lib/features/itinerary/state/activity_detail_controller.dart` (028) · `lib/features/itinerary/presentation/activity_detail_screen.dart` (028) · `lib/core/shared/trip_expense/domain/trip_expense.dart` (040) · `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` (040) · `assets/fixtures/itinerary/places_trip_b0001.json` (032). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`). Task-review lần 1 (22/12): BLOCKED vì 6 endpoint; Sang chốt ngoại lệ 6 endpoint cho bản giả (tách theo endpoint ở phiếu nối backend), mục F, K đã sửa. Task-review lần 3 (22/12, spec `e6d4bb9`): NEEDS-FIX (mục F hậu tố tiền và dựng dữ liệu TC-07, mục H thiếu hai mã 404); Sang chốt A1–A5 theo đề xuất, hậu tố tiền sửa ở BUG-020 (ledger app `docs/progress/journal/2026-12-22-task-029-chot.md`).

## 1. Mục đích & Phạm vi

TASK-028 dựng RD-57 với phần xem, đổi giờ, ngày, thứ tự, cố định. Phiếu này thêm phần còn lại của màn theo design page, vẫn chạy bằng dữ liệu giả:

- Dự phòng (RD-57c, RD-57f): tấm "Thêm dự phòng" chọn một nơi cùng loại, cùng điểm đến; dòng "Dự phòng" có "Đổi sang" và nút bỏ.
- Ngân sách từng nơi (RD-57c): khối "Dự kiến" và "Đã chi", tấm "Ngân sách cho nơi này".
- Ghi chú (RD-57c): nút "Ghi chú" trong hàng nút, tấm "Thêm ghi chú", mục "Ghi chú".
- Chi tiêu gắn hoạt động (RD-57c, RD-57h): nút "Chi tiêu" mở màn "Thêm chi tiêu" rút gọn; mục "Chi tiêu" liệt kê các khoản chi của nơi này.
- Kho chi tiêu dùng chung `lib/core/shared/trip_expense/` (domain, DTO, mapper, bản giả) theo khuôn master plan §2, vì chi tiêu còn dùng ở RD-22 và RD-54 (rule 03 luật 3, master plan §2 luật 5).

**Ngoài phạm vi:**
- Màn RD-22 Chi tiêu đầy đủ: người trả, chia tiền, thêm người, ảnh hoá đơn, sửa và xoá khoản chi, xem theo ngày hoặc nhóm, Ví (FR-CD-54 phần còn lại, FR-CD-55, FR-CD-56). "Thêm chi tiêu" ở phiếu này chỉ có số tiền, nhóm chi phí, mô tả; ngày chi và nơi cố định theo hoạt động; chia theo mặc định của máy chủ.
- Nút "Quét hoá đơn" ở chân "Thêm chi tiêu": phiếu RD-54. Không hiện.
- Nút "Chỉ đường", "Xem trên trang nhà cung cấp", khối check-in: như TASK-028 §1. Hàng nút chỉ có "Ghi chú" và "Chi tiêu".
- Ô "Mô tả" của hoạt động: contract chỉ có một trường `note` (§11 A1). Không hiện ô "Mô tả".
- Nhiều nơi dự phòng: contract cho một `backup` mỗi hoạt động (§11 A2).
- Bản `remote_` cho `itinerary` và `expense`.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-LT-28 (`PRD.md:488`): AC-LT-28.1 (thêm dự phòng; đổi sang thì nơi cũ lui về dự phòng, giờ giữ, "Đã đổi sang <tên>" + Hoàn tác), AC-LT-28.2 (ngân sách chấm nghìn, chưa có số thì chưa lưu, thay giá ước tính). FR-CD-54 (`PRD.md:822`): AC-CD-54.1 (bắt buộc số tiền và nhóm; không mô tả thì lấy tên nhóm), 54.2 (báo 80%, 100%, không chặn), 54.4 (thêm từ hoạt động thì gắn hoạt động, hiện ở chi tiết hoạt động). R-09.5, BR-01 |
| FEATURE-LIST v1.6 | F-28 (Could · Cần CR, `PRD.md:496`): EU-57 57c, 57f · F-54 (Should · SOW): EU-57 57h |
| USERFLOW v1.1 | UF-05 sửa lịch trình · UF-09 chi tiêu |
| Design | `specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`: "Bố cục" (ba nút, dự phòng, ngân sách, ghi chú, chi tiêu), "Tấm và menu" ("Thêm dự phòng", "Thêm ghi chú", "Ngân sách cho nơi này"), bảng Trạng thái (RD-57c, "Đổi sang dự phòng", "Xoá ghi chú, xoá dự phòng"), "Dữ liệu hiển thị", khung RD-57c, 57f, 57h. `specs/afp-design/app/pages/rd-22-chi-tieu.md`: màn "Thêm chi tiêu", bảng Trạng thái (thiếu ô, bỏ dở, 80%, vượt). Export `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong@states.png`; prototype `spikes/design/man-57.js`. `MASTER.md` §5, §6, §7 |
| Contract | `docs/rd-spec/api-contracts/itinerary.md` v0.1-draft §2.2, §2.4, §2.8, §2.19, §3.3, §3.4, §4 · `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.2, §1.4 (dòng RD-57h), §2.2, §2.3, §3.1, §3.2, §4, §5 |
| Kiến trúc | Master plan §2 (khuôn, luật 5 dùng chung qua `core/shared`), §3. TASK-028 (repository lịch trình giả) |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-028: repository lịch trình, phần xem và sửa giờ, ngày, thứ tự, cố định, xoá. TASK-029: dự phòng, ngân sách, ghi chú, chi tiêu gắn hoạt động, kho chi tiêu dùng chung |

## 3. Yêu cầu chức năng

- **FR-T029-1 — Bổ sung repository lịch trình.** `ItineraryRepository` thêm `searchPlaces(tripId, {kind, destinationId})` → `Result<List<PlaceCandidate>>` (mô phỏng §2.2) và `swapBackup(tripId, activityId, version)` → `Result<ItineraryEdit>` (§2.8). `ActivityPatch` thêm `note`, `budgetVnd`, `backupPlaceId` (gửi `null` là xoá). `FakeItineraryRepository`: chuyến `…0b0001` đọc nơi từ `assets/fixtures/itinerary/places_trip_b0001.json`; chuyến cục bộ trả danh sách rỗng (§11 Q3). Kiểm như contract: `note` quá 500 ký tự → `ITINERARY_NOTE_TOO_LONG`; `budgetVnd` ≤ 0 → `ITINERARY_BUDGET_NOT_POSITIVE`; `backupPlaceId` không cùng điểm đến hoặc khác loại → `ITINERARY_BACKUP_NOT_ALLOWED`; đổi khi chưa có dự phòng → `422 ITINERARY_NO_BACKUP`. Đổi dự phòng: `place` và `backup.place` đổi chỗ, giờ và thời lượng giữ, `version` +1, có `undoToken`; tính lại `warnings` như TASK-028 (nơi mới thiếu giờ mở cửa thì có `opening_hours_unknown`).
- **FR-T029-2 — Kho chi tiêu dùng chung.** `lib/core/shared/trip_expense/`: `domain/trip_expense.dart` (`TripExpense`, `ExpenseCategory` 6 giá trị, `ExpenseDraft`, `ExpenseAdded` gồm `expense` và `budgetAlert`, `TripExpenseRepository` với `listForActivity(tripId, activityId)` mô phỏng §2.2 và `add(tripId, ExpenseDraft, idempotencyKey)` mô phỏng §2.3); `data/dto/expense_dto.dart` đúng field §5; `data/expense_mapper.dart`; `data/fake_trip_expense_repository.dart` (chuyến `…0b0001` đọc `assets/fixtures/expense/expenses_trip_b0001.json` chép ví dụ §2.2, ngân sách chi tiêu 5.000.000 theo mock §5; chuyến cục bộ bắt đầu rỗng, không ngân sách; cùng `idempotencyKey` trả đúng khoản đã ghi, không ghi lần hai; không mô tả thì `description` = tên nhóm; tính `budgetAlert.crossed` khi tổng chi vừa vượt 80% hoặc 100%; `MockScenario` `error`, `offline` như TASK-028; một hàm chỉ dùng trong test đặt sẵn các khoản chi của một chuyến để dựng tổng chi bất kỳ); `data/trip_expense_repository_provider.dart`. `lib/core/di/data_overrides.dart`: `devOverridesWith`, `remoteOverridesWith` cùng gắn bản giả, comment `// chưa có backend`. Category lạ hiện như `other` (contract §3.2 Enum).
- **FR-T029-3 — Dự phòng (RD-57c, RD-57f).** Dưới hàng nút: có `backup` thì một dòng: nhãn "Dự phòng", tên nơi, nút "Đổi sang", nút bỏ (nhãn đọc màn hình "Bỏ {tên}"). Chưa có thì chip "Thêm dự phòng" mở tấm "Thêm dự phòng", phụ "Để sẵn một nơi khác, phòng khi mưa hoặc hết chỗ.": tối đa bốn nơi từ `searchPlaces` cùng `kind` và cùng `destinationId` của ngày, bỏ nơi đã có trong lịch; mỗi dòng tên và "{rating} điểm" (`rating = null` thì không có dòng phụ). Không có nơi nào: "Chưa có nơi phù hợp quanh đây.". Chọn một nơi: `updateActivity` với `backupPlaceId`. "Đổi sang": `swapBackup`; snackbar "Đã đổi sang {tên}" + "Hoàn tác" (AC-LT-28.1). Nút bỏ: `backupPlaceId = null`; snackbar "Đã xoá" + "Hoàn tác".
- **FR-T029-4 — Hàng nút, ghi chú, ngân sách (RD-57c).** Hàng nút ngang dưới hộp cảnh báo: "Ghi chú", "Chi tiêu".
  - "Ghi chú" mở tấm "Thêm ghi chú": ô chữ, gợi ý "Nhớ mang theo, số điện thoại, mã đặt chỗ…", tối đa 500 ký tự, nút "Lưu ghi chú" khoá tới khi có chữ; đã có ghi chú thì ô điền sẵn. Lưu gửi `note`; snackbar "Đã lưu ghi chú". Mục "Ghi chú": một dòng nội dung `note` với nút xoá; trống thì "Chưa có ghi chú". Xoá gửi `note = null`; snackbar "Đã xoá" + "Hoàn tác".
  - Khối ngân sách: "Dự kiến {số tiền}" = `budgetVnd`, không có thì `place.price.amountVnd` khi `price.status` biết; không có cả hai thì "Dự kiến chưa xác định", không ghi 0. "Đã chi {số tiền}" = tổng các khoản chi gắn hoạt động; chưa có khoản nào là "0 đ" (đã biết là chưa chi, `expense.md` §3.1); chưa đọc được chi tiêu thì "Đã chi chưa xác định". Nút "Đặt ngân sách" (khi `budgetVnd = null`) hoặc "Sửa ngân sách" mở tấm "Ngân sách cho nơi này": ô tiền chấm nghìn khi gõ, hậu tố tiền theo MASTER §8, nút "Lưu ngân sách" khoá tới khi có số > 0 (AC-LT-28.2). Lưu gửi `budgetVnd`; snackbar "Đã lưu ngân sách".
- **FR-T029-5 — Thêm chi tiêu từ hoạt động (RD-57h).** Nút "Chi tiêu" mở màn "Thêm chi tiêu" (nút đóng ×): ô "Số tiền" cỡ lớn chấm nghìn, giới hạn 1 đến 10.000.000.000 (contract §2.3); "Nhóm chi phí" sáu ô "Ăn uống", "Di chuyển", "Lưu trú", "Vé", "Mua sắm", "Phát sinh" (`food`, `transport`, `lodging`, `tickets`, `shopping`, `other`), chọn sẵn theo loại nơi: quán ăn → Ăn uống, chỗ ở → Lưu trú, tham quan và tour → Vé (như quy tắc check-in `checkin.md` §2); ô "Mô tả" gợi ý "Chi cho việc gì?", ≤100 ký tự; dòng "Ngày chi" = ngày của hoạt động và "Ở đâu" = tên nơi (chỉ đọc). Chân: "Còn thiếu: {số tiền, nhóm chi phí}" khi thiếu; nút "Thêm chi tiêu" mờ khi thiếu, vẫn bấm được: bấm thì hiện lỗi dưới ô thiếu (MASTER §5). Gửi `add` với `amountVnd`, `category`, `description` (trống thì không gửi), `date`, `activityId`; một `idempotencyKey` sinh khi mở màn, giữ nguyên khi "Thử lại". Thành công: đóng màn; snackbar theo `budgetAlert`: `reached_80` → "Đã lưu. Đã dùng {p}% ngân sách", `exceeded_100` → "Đã lưu. Vượt ngân sách {x}" ({x} định dạng bằng `money()`, hậu tố theo MASTER §8, không viết cứng), không có → "Đã lưu"; mục "Chi tiêu" và "Đã chi" cập nhật. Đóng khi đã nhập: hỏi "Bỏ thay đổi vừa nhập?", "Ở lại" · "Bỏ".
- **FR-T029-6 — Mục "Chi tiêu" và trạng thái.** Mục "Chi tiêu" đọc `listForActivity` khi mở màn: mỗi khoản một dòng (icon theo nhóm, mô tả, ngày "25 thg 12", số tiền). Bốn trạng thái của riêng mục này: đang tải (khung xương một dòng), rỗng "Chưa có chi tiêu nào", lỗi "Đã có lỗi xảy ra. Vui lòng thử lại." + "Thử lại", mất mạng "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." + "Thử lại"; lỗi mục này không chặn phần còn lại của màn. Lưu dự phòng, ghi chú, ngân sách lỗi (mất mạng, 5xx): trả về như cũ, snackbar kèm "Thử lại" (MASTER §5). Lưu chi tiêu lỗi: giữ nguyên dữ liệu đã nhập, banner lỗi kèm "Thử lại" (rd-22 page "Lưu lỗi thì giữ dữ liệu đã nhập").

## 4. Giao diện & Trạng thái

Màn: RD-57 khung RD-57c, 57f, 57h (`specs/afp-design/app/pages/rd-57-chi-tiet-hoat-dong.md`; export `specs/afp-design/app/exports/screens/rd-57-chi-tiet-hoat-dong@states.png`; prototype `spikes/design/man-57.js`). Màn "Thêm chi tiêu" theo `specs/afp-design/app/pages/rd-22-chi-tieu.md` (phần "Thêm chi tiêu"), rút gọn như §1. Component `MASTER.md` §4: `MoneyField`, `TextField`, `ListRow`, `ExpenseRow`, `BottomSheet`, `Dialog`, `Snackbar`, `Button`, `ChipGroup`, `Banner`. Dòng dự phòng có "Đổi sang", khối ngân sách dự kiến và đã chi, lưới sáu nhóm chi có icon màu chưa có trong MASTER: dựng trong `presentation/` của feature, màu lấy token (rule 08).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đã có dự phòng, ngân sách, ghi chú, chi tiêu (RD-57c) | Có dữ liệu | Từng mục có nội dung | Đổi sang, xoá, sửa |
| Chưa có gì | Không dự phòng, ghi chú, chi tiêu, ngân sách | Chip "Thêm dự phòng"; "Dự kiến chưa xác định" hoặc giá nơi; "Chưa có ghi chú"; "Chưa có chi tiêu nào" | Thêm |
| Thêm dự phòng (RD-57f) | Chạm chip | Tấm tối đa bốn nơi; không có thì "Chưa có nơi phù hợp quanh đây." | Chọn nơi |
| Đổi sang dự phòng | Chạm "Đổi sang" | Nơi cũ lui về dự phòng, giờ giữ; snackbar "Đã đổi sang {tên}" | "Hoàn tác" |
| Xoá ghi chú, xoá dự phòng | Chạm nút xoá | Snackbar "Đã xoá" | "Hoàn tác" |
| Thêm chi tiêu (RD-57h) | Chạm "Chi tiêu" | Màn "Thêm chi tiêu" | Lưu, đóng |
| Thiếu ô bắt buộc | Chưa có số tiền hoặc nhóm | "Còn thiếu: số tiền, nhóm chi phí"; nút mờ | Điền ô |
| Bỏ dở | Đóng khi đã nhập | Hộp "Bỏ thay đổi vừa nhập?" | "Ở lại" · "Bỏ" |
| Lưu chi tiêu chạm ngưỡng | `budgetAlert` | Snackbar "Đã lưu. Đã dùng {p}% ngân sách" hoặc "Đã lưu. Vượt ngân sách {x}" ({x} qua `money()`) | Không chặn |
| Mục Chi tiêu đang tải | Đang `listForActivity` | Khung xương một dòng | Không |
| Mục Chi tiêu rỗng | Danh sách rỗng | "Chưa có chi tiêu nào" | Nút "Chi tiêu" |
| Mục Chi tiêu lỗi | `ServerFailure` | "Đã có lỗi xảy ra. Vui lòng thử lại."; "Đã chi chưa xác định" | "Thử lại" |
| Mục Chi tiêu mất mạng | `OfflineFailure` | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| Lưu lỗi (dự phòng, ghi chú, ngân sách) | Mất mạng, 5xx | Trả về như cũ, snackbar lỗi | "Thử lại" |
| Lưu chi tiêu lỗi | Mất mạng, 5xx | Banner lỗi, dữ liệu đã nhập giữ nguyên | "Thử lại" (cùng `Idempotency-Key`) |

Đang tải, lỗi, mất mạng của cả màn: như TASK-028 §4. Chữ 130% không vỡ bố cục; lưới sáu nhóm xuống hàng; vùng chạm ≥48dp.

## 5. Giao diện tích hợp & Dữ liệu

Chưa có `remote_`. Bản giả **mô phỏng** các endpoint dưới đây; DTO đọc đúng field để `remote_` dùng lại.

**`GET /api/app/v1/place/trips/{tripId}/places`** (`itinerary.md` §2.2). Query: `kind` (`attraction` · `dining` · `lodging` · `tour`, tuỳ chọn), `destinationId` (UUIDv7, tuỳ chọn), `limit` (1–50), `offset`; app gửi `kind`, `destinationId`, `limit = 20` (mặc định contract), `offset = 0`, rồi bỏ nơi đã có trong lịch và lấy tối đa bốn dòng đầu. Response: `PlaceSearchResult[]` (§3.4) `{ kind, place, tour }` + `pagination`. App đọc `kind`, `place.id`, `place.name`, `place.type`, `place.destinationId`, `place.rating`; bỏ dòng `tour` (dự phòng là nơi, contract §2.4 quy tắc 4).

**`PATCH …/itinerary/activities/{activityId}`** (§2.4), `application/merge-patch+json`. Body thêm so với TASK-028: `note` (string ≤ 500 \| null), `budgetVnd` (integer > 0 \| null), `backupPlaceId` (UUIDv7 \| null). Response `ItineraryResult`.

**`POST …/itinerary/activities/{activityId}/backup-swap`** (§2.8). Body `version` (✔). Response `ItineraryResult`: `place` và `backup.place` đổi chỗ; `startTime`, `durationMinutes` giữ.

**`POST …/itinerary/undo`** (§2.19): như TASK-028.

`Activity` đọc thêm (TASK-028 đã có trong DTO): `backup: { place: Place } | null`, `note: string | null`, `budgetVnd: integer | null`, `place.price: { amountVnd, status }`.

**`GET /api/app/v1/expense/trips/{tripId}/expenses?activityId=`** (`expense.md` §2.2). Response `Expense[]` + `pagination`. App đọc:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá |
| `amountVnd` | integer | không | Số tiền, cộng "Đã chi" |
| `category` | enum 6 giá trị | không | Icon, nhãn; lạ ⇒ `other` |
| `description` | string | không | Dòng chính |
| `date` | `YYYY-MM-DD` | không | Dòng phụ |
| `activityId` | UUIDv7 | có | Lọc |
| `version` | integer | không | Giữ |

Không đọc: `paidBy`, `split`, `receiptUrl`, `createdBy`, `createdAt` (RD-22).

**`POST /api/app/v1/expense/trips/{tripId}/expenses`** (§2.3), `Idempotency-Key` bắt buộc. Body app gửi: `amountVnd` (✔, 1 → 10.000.000.000), `category` (✔), `description` (≤100, bỏ khi trống), `date` (ngày hoạt động), `activityId`. Không gửi `paidByMemberId`, `split` (mặc định người gọi trả, chia đều mọi thành viên), `receiptMediaId`. Response `201`: `{ expense: Expense, summary: ExpenseSummary, budgetAlert: { crossed: "reached_80" | "exceeded_100" | null } }`; app đọc `expense`, `budgetAlert.crossed`, `summary.budget.usedPercent`, `summary.budget.remainingVnd` (cho chữ snackbar).

Fixture:
- `assets/fixtures/itinerary/places_trip_b0001.json`: dòng ví dụ §2.2 (ví dụ chỉ có `id`, `origin`, `type`, `name`; bổ sung các field không null của `Place` theo GĐ1 `place-api.md` §3.1, trong đó có `destinationId`, `openingHours`, `visitDuration`, `price`, `interestTags`, giá trị theo khuôn fixture TASK-028), cộng các nơi cùng `destinationId` với ngày 1 của fixture TASK-028 sao cho có ≥4 nơi `attraction`, ≥2 nơi `dining`, một nơi `rating = null`. Không field ngoài contract.
- `assets/fixtures/expense/expenses_trip_b0001.json`: chép nguyên ví dụ `expense.md` §2.2 (khoản `…0e1001` gắn hoạt động `…0a1004`, có trong fixture TASK-028).

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không CSDL, không migration, không thêm package. Khoản chi và dự phòng của bản giả sống trong bộ nhớ, tắt app là mất.

## 6. Quy tắc nghiệp vụ & Biên

- **Một dự phòng mỗi hoạt động** (contract §3.3 `backup` là một object): có dự phòng thì ẩn chip "Thêm dự phòng"; muốn đổi nơi dự phòng thì bỏ rồi thêm.
- **Dự phòng cùng loại, cùng điểm đến, không giờ riêng** (§2.4 quy tắc 4). Đổi sang giữ giờ, thời lượng; nơi mới thiếu giờ mở cửa thì màn hiện câu thiếu giờ như RD-57i.
- **Ngân sách hoạt động** thay giá ước tính của nơi ở chi phí (AC-LT-28.2); khác ngân sách chi tiêu cả chuyến (`expense.md` §1.1, CQ-D14). Không đổi `spendingBudgetVnd`.
- **Không hiện 0 cho thứ chưa biết**: "Dự kiến chưa xác định" khi thiếu giá; "Đã chi 0 đ" chỉ khi đã đọc được danh sách và danh sách rỗng.
- **Tiền**: số nguyên VND, chấm nghìn khi gõ, định dạng hiển thị theo `money()` hiện có (hậu tố MASTER §8); không làm tròn lại.
- **Chi tiêu không chặn khi vượt ngân sách** (R-09.5): luôn lưu, chỉ báo.
- **Idempotency** (rule 04, `expense.md` §2.3): một `Idempotency-Key` cho mỗi lần mở màn "Thêm chi tiêu"; "Thử lại" dùng lại key; bản giả trả đúng khoản đã ghi nếu key trùng.
- **Ghi chú** là PII: không log nội dung (contract §2.4). Tối đa 500 ký tự, ô chặn gõ thêm.
- **Hoàn tác** 5 giây như TASK-028 §6.
- **Vai trò**: như TASK-028 §11 Q3.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract §4) | messageEn | Hành vi |
|---|---|---|---|---|
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. (GĐ1 `itinerary-api.md` §4.1) | Invalid itinerary changes. | Mã ngoài của PATCH §2.4; ba mã `ITINERARY_NOTE_TOO_LONG`, `ITINERARY_BUDGET_NOT_POSITIVE`, `ITINERARY_BACKUP_NOT_ALLOWED` dưới đây nằm trong `fieldErrors` của nó (`itinerary.md` §2.4, khuôn `trip.md` §3); mapper đọc `fieldErrors[].code` để đặt lỗi dưới ô |
| `ITINERARY_NO_BACKUP` | 422 | Hoạt động này chưa có nơi dự phòng. | This activity has no backup place. | Snackbar, đọc lại lịch, ẩn "Đổi sang" |
| `ITINERARY_BACKUP_NOT_ALLOWED` | 422 (fieldError) | Nơi dự phòng không hợp lệ. | Invalid backup place. | Snackbar, tấm giữ mở |
| `ITINERARY_NOTE_TOO_LONG` | 422 (fieldError) | Ghi chú quá dài. | Note is too long. | Dưới ô ghi chú |
| `ITINERARY_BUDGET_NOT_POSITIVE` | 422 (fieldError) | Ngân sách hoạt động phải lớn hơn 0. | Activity budget must be greater than 0. | Dưới ô tiền |
| `ITINERARY_ACTIVITY_VERSION_CONFLICT` | 409 | Hoạt động này vừa được người khác sửa. | This activity was just changed by someone else. | Như TASK-028 |
| `ITINERARY_UNDO_CONFLICT`, `ITINERARY_UNDO_EXPIRED` | 409, 410 | như TASK-028 §7 | | Snackbar |
| `PLACE_QUERY_INVALID` | 422 | Từ khoá tìm chưa hợp lệ. | Invalid search query. | Tấm dự phòng hiện trạng thái lỗi + "Thử lại" |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldError) | Khoản chi chưa hợp lệ. | The expense is invalid. | Dưới ô theo `field` |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Banner, đóng màn "Thêm chi tiêu" khi chạm "Đóng"; không tự gửi lại khi bỏ `activityId` (lệch "Bỏ gắn hoạt động" của contract, lý do ở §11 Q7) |
| `EXPENSE_QUERY_INVALID` | 422 | Bộ lọc chưa hợp lệ. | Invalid filter. | Mục Chi tiêu: trạng thái lỗi |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Snackbar (bản giả không trả) |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | như TASK-028 §7 | | Như TASK-028: snackbar "Hoạt động này không còn trong lịch.", đóng màn (`swapBackup`, `PATCH`) |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. (`trip.md` §4) | Trip not found. | Tấm dự phòng, mục Chi tiêu: trạng thái lỗi + "Thử lại" |
| `COMMON_IDEMPOTENCY_*` | 409/422 | theo README §1.3 | | Banner lỗi + "Thử lại" |
| Mất mạng | — | — | — | Như §3 FR-T029-6 |
| 5xx | 5xx | — | — | Như §3 FR-T029-6 |

Bản giả trả các mã trên qua kịch bản và dữ liệu đầu vào (ghi chú 501 ký tự, `budgetVnd = 0`, `backupPlaceId` khác điểm đến, `swapBackup` khi chưa có dự phòng, `MockScenario.error`/`.offline`). `messageEn` null thì dùng `messageVi`.

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho mục Chi tiêu (đọc dữ liệu từ máy chủ) và cho cả màn (TASK-028); không log `note`, `description`; vùng chạm ≥48dp; chữ 130%.
- Coverage ≥70% toàn hệ; `FakeTripExpenseRepository` (ngưỡng ngân sách, idempotency) ≥85% dòng (đề xuất).
- `flutter analyze` sạch; toàn bộ suite xanh. Không thêm package, không quyền máy, không đổi Data safety.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chọn một nơi ở tấm "Thêm dự phòng" THE SYSTEM SHALL gắn nơi đó làm dự phòng và hiện dòng "Dự phòng {tên}" có "Đổi sang" và nút bỏ.
- AC-2: WHEN người dùng chạm "Đổi sang" THE SYSTEM SHALL đổi hoạt động sang nơi dự phòng, đưa nơi cũ về dự phòng, giữ nguyên giờ, và báo "Đã đổi sang {tên}" kèm "Hoàn tác" (AC-LT-28.1).
- AC-3: IF không có nơi cùng loại, cùng điểm đến để làm dự phòng THEN THE SYSTEM SHALL hiện "Chưa có nơi phù hợp quanh đây.".
- AC-4: WHEN người dùng gõ ngân sách THE SYSTEM SHALL chấm nghìn khi gõ và khoá "Lưu ngân sách" tới khi có số lớn hơn 0; WHEN lưu xong THE SYSTEM SHALL hiện "Dự kiến {số tiền}" theo số mới (AC-LT-28.2).
- AC-5: IF hoạt động chưa có ngân sách và nơi chưa có giá THEN THE SYSTEM SHALL hiện "Dự kiến chưa xác định", không hiện 0.
- AC-6: WHEN người dùng lưu ghi chú THE SYSTEM SHALL hiện ghi chú ở mục "Ghi chú" và báo "Đã lưu ghi chú"; WHEN xoá ghi chú THE SYSTEM SHALL báo "Đã xoá" kèm "Hoàn tác".
- AC-7: WHILE "Thêm chi tiêu" thiếu số tiền hoặc nhóm chi phí THE SYSTEM SHALL hiện "Còn thiếu: …" và làm mờ "Thêm chi tiêu"; WHEN người dùng lưu đủ THE SYSTEM SHALL ghi khoản chi gắn hoạt động, đóng màn và hiện khoản đó ở mục "Chi tiêu" của RD-57 (AC-CD-54.1, 54.4).
- AC-8: IF khoản chi vừa ghi làm tổng chi chạm 80% hoặc vượt 100% ngân sách chi tiêu THEN THE SYSTEM SHALL báo "Đã lưu. Đã dùng {p}% ngân sách" hoặc "Đã lưu. Vượt ngân sách {x}" (số tiền định dạng theo MASTER §8) và vẫn lưu (AC-CD-54.2).
- AC-9: IF lưu khoản chi lỗi vì mất mạng hoặc lỗi máy chủ THEN THE SYSTEM SHALL giữ dữ liệu đã nhập và cho "Thử lại" với cùng `Idempotency-Key`, không ghi trùng.
- AC-10: WHILE mục "Chi tiêu" đang tải, rỗng, lỗi hoặc mất mạng THE SYSTEM SHALL hiện trạng thái tương ứng trong mục, kèm "Thử lại" khi lỗi hoặc mất mạng, và phần còn lại của màn vẫn dùng được.

## 10. Test Cases

Test mới theo TDD (`test(TASK-029)` đỏ trước `feat(TASK-029)`, trừ khi `00-authority` §B). Giữ nguyên kỳ vọng test cũ và test của TASK-028 (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `fixtures_contract_test`: `places_trip_b0001.json`, `expenses_trip_b0001.json` qua DTO + mapper; bản sao có field lạ, `category` lạ | Parse không lỗi; field lạ bỏ; `category` lạ thành `other` | — |
| TC-02 | `FakeItineraryRepository`: đặt `backupPlaceId` hợp lệ → `swapBackup` → `undo` | `backup` gắn; sau đổi `place` và `backup.place` đổi chỗ, `startTime` giữ, `version` +1; hoàn tác về như trước | — |
| TC-03 | Bản giả lịch trình: `swapBackup` khi chưa có dự phòng · `backupPlaceId` khác điểm đến · `note` 501 ký tự · `budgetVnd = 0` | `ITINERARY_NO_BACKUP` · `ITINERARY_BACKUP_NOT_ALLOWED` · `ITINERARY_NOTE_TOO_LONG` · `ITINERARY_BUDGET_NOT_POSITIVE` | — |
| TC-04 | `FakeTripExpenseRepository.add` hai lần cùng `idempotencyKey`; không mô tả, `category = food` | Một khoản duy nhất, cùng `id`; `description` = "Ăn uống" | — |
| TC-05 | Bản giả chi tiêu chuyến `…0b0001` (ngân sách 5.000.000), test dùng hàm đặt sẵn khoản chi để tổng đang là 3.900.000 như mock §5: tổng 3.900.000 → thêm 150.000; rồi thêm khoản làm tổng vượt 5.000.000 | `budgetAlert.crossed = reached_80` · `exceeded_100`; cả hai vẫn lưu (mock §5) | — |
| TC-06 | Bản giả chi tiêu: `listForActivity` với `activityId` `…0a1004` · `MockScenario.offline` · `.error` | Một khoản 450.000 · `Err(OfflineFailure)` · `Err(ServerFailure)` | — |
| TC-07 | Widget RD-57c: hoạt động `…0a1004` có ghi chú, `budgetVnd`, dự phòng, một khoản chi (fixture lịch không có ba thứ đầu: test gắn qua `updateActivity` của `FakeItineraryRepository` trước khi dựng màn; khoản chi lấy từ `expenses_trip_b0001.json`) | Thấy dòng "Dự phòng {tên}" + "Đổi sang"; "Dự kiến {số}", "Đã chi 450.000 đ"; mục Ghi chú có nội dung; mục Chi tiêu có "Bữa tối Quán Bà Dưỡng" | — |
| TC-08 | Widget RD-57f: chạm "Thêm dự phòng" → chọn nơi → "Đổi sang" → "Hoàn tác"; chuyến cục bộ chạm "Thêm dự phòng" | Tấm ≤4 nơi; snackbar "Đã đổi sang {tên}", tên màn đổi; Hoàn tác trả tên cũ · "Chưa có nơi phù hợp quanh đây." | — |
| TC-09 | Widget ngân sách: chưa có giá nơi; mở tấm, gõ "150000" → "Lưu ngân sách" | "Dự kiến chưa xác định" trước; ô hiện "150.000"; nút khoá khi ô trống; sau lưu "Dự kiến 150.000 đ" | — |
| TC-10 | Widget ghi chú: lưu rồi xoá rồi "Hoàn tác" | "Đã lưu ghi chú"; "Chưa có ghi chú" sau xoá; nội dung trở lại sau Hoàn tác | — |
| TC-11 | Widget RD-57h: mở từ quán ăn → nhóm "Ăn uống" chọn sẵn → chưa nhập tiền chạm "Thêm chi tiêu" → nhập 120000 → lưu | "Còn thiếu: số tiền", lỗi dưới ô tiền; sau lưu màn đóng, mục Chi tiêu có khoản mới 120.000 đ, "Đã chi" tăng | — |
| TC-12 | Widget RD-57h: `offline` khi lưu → "Thử lại" (đã về `normal`); đóng khi đã nhập | Banner lỗi, số tiền còn nguyên; lần hai gửi cùng `Idempotency-Key`, chỉ một khoản · hộp "Bỏ thay đổi vừa nhập?" | — |
| TC-13 | Widget mục Chi tiêu: đang tải · rỗng · lỗi + "Thử lại" · mất mạng + "Thử lại" | Đủ bốn trạng thái đúng chữ; công tắc "Cố định" vẫn bấm được khi mục lỗi | — |
| TC-14 | `data_overrides`: dev và remote resolve `tripExpenseRepositoryProvider` thành `FakeTripExpenseRepository` | Đúng | — |
| TC-15 | Widget 130% chữ, màn 360dp, màn "Thêm chi tiêu" và RD-57c | Không overflow; lưới sáu nhóm xuống hàng | — |

Không gọi AI, không cần eval case (rule 07). Ảnh máy thật đối chiếu export RD-57c, 57f, 57h theo rule 08 khi có máy.

**Map TEST_PLAN:** không có SP khớp (SP-04 chỉ đổi giờ). Đề xuất thêm khi có chi tiêu thật ở RD-22.

## 11. Giả định & Câu hỏi mở

**Sang chốt 22/12 (sau task-review lần 3): A1–A5 theo đề xuất dưới đây.**
- **A1 (Mô tả và Ghi chú):** ✅ Chốt theo đề xuất. design có hai khối "Mô tả" (một ô chữ) và "Ghi chú" (danh sách), contract chỉ có một `note` (≤500 ký tự). Đề xuất: `note` là "Ghi chú" (đúng tên FR-LT-28 và contract §2.4), mục Ghi chú có tối đa một dòng, sửa bằng tấm "Thêm ghi chú"; ẩn ô "Mô tả". Cách khác: `note` là "Mô tả", ẩn mục Ghi chú.
- **A2 (một dự phòng):** ✅ Chốt theo đề xuất. design và prototype cho nhiều dự phòng; contract chỉ một `backup`. Đề xuất theo contract.
- **A3 ("Thêm chi tiêu" rút gọn):** ✅ Chốt theo đề xuất. chỉ số tiền, nhóm, mô tả; ngày và nơi theo hoạt động; chia mặc định của máy chủ; không người trả, không chia, không ảnh, không "Quét hoá đơn". Phần đủ đi cùng phiếu RD-22 sau. Chọn sẵn nhóm theo loại nơi là đề xuất (lấy theo quy tắc gắn chuyến của `checkin.md` §2), design chưa nói.
- **A4 (chữ):** ✅ Chốt theo đề xuất. "Đã lưu ghi chú", "Đã lưu ngân sách" lấy từ prototype `man-57.js` (design page không ghi). "Đã chi chưa xác định" khi chưa đọc được chi tiêu là đề xuất theo nhãn MASTER §7.

- **A5 (F-28 Cần CR):** ✅ Chốt theo đề xuất. khung RD-57c, 57f thuộc F-28, FEATURE-LIST và PRD ghi "Could · Cần CR". Phiếu dựng theo lời chốt 22/12 (ledger), chưa có phiếu CR; Sang xác nhận lời chốt thay cho CR hoặc mở CR (như TASK-028 §11 A6).

**Còn mở (không chặn phiếu này):**
- **Q6 (fixture và mock §5):** fixture `expenses_trip_b0001.json` chép ví dụ §2.2 (một khoản 450.000); mock §5 tả chuyến có 6 khoản, tổng 2.150.000, nhưng contract không liệt kê 5 khoản còn lại. Không tự chế khoản chi: fixture giữ một khoản, test ngưỡng tự đặt tổng chi bằng hàm chỉ dùng trong test (TC-05).
- **Q1 (khoảng cách):** design ghi "Cách 3 km" ở tấm dự phòng; `PlaceSearchResult` không có khoảng cách. Chỉ hiện điểm đánh giá. Không tự thêm field.
- **Q2 (khoản chi theo hoạt động):** `expense.md` §1.4 ghi RD-57h "chi tiết hoạt động đọc §2.2 `activityId`"; dùng đúng vậy. Không có tổng "Đã chi" theo hoạt động ở `summary`, app tự cộng các dòng của trang đầu (`limit` 100). Hoạt động có hơn 100 khoản thì tổng thiếu; ghi nhận, chưa xử lý.
- **Q3 (chuyến cục bộ):** RD-63 vẫn là chuyến trong bộ nhớ, không có `destinationId`, nên tấm dự phòng của chuyến cục bộ luôn rỗng; ngân sách chi tiêu cả chuyến cục bộ là `null` nên không có snackbar ngưỡng. Hết khi lịch trình lên máy chủ.
- **Q4 (thành viên):** chuyến cục bộ chỉ có một người; chuyến `…0b0001` có ba thành viên và bản giả chia đều theo mặc định contract. Phần người trả, chia tiền thuộc RD-22 và RD-13.
- **Q5 (kho chi tiêu dùng chung):** phiếu này đặt domain chi tiêu ở `lib/core/shared/trip_expense/` vì RD-57h, RD-22, RD-54 cùng dùng và feature không import chéo (rule 03 luật 3). TASK-040 (RD-54, feature `expense`) đã nhận dùng lại kho này: dep TASK-029 (blocks), chỉ thêm `receiptMediaId` nullable vào `trip_expense.dart` và `fake_trip_expense_repository.dart`, không đổi hành vi hay giá trị test của phiếu này (TASK-040 Dependencies, §11 Q8).
- **Q7 (`EXPENSE_ACTIVITY_INVALID`):** contract `expense.md` §4 gợi ý app "Bỏ gắn hoạt động". Màn "Thêm chi tiêu" của phiếu này chỉ mở từ một hoạt động; nếu tự gửi lại không có `activityId` thì khoản chi không hiện ở đâu trong phạm vi phiếu (RD-22 chưa có) và người dùng không biết đã ghi. Phiếu hiện banner `messageVi` rồi đóng màn, không ghi. Khi có RD-22 đầy đủ thì xét cho chọn "Ghi không gắn hoạt động".

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary_repository.dart` — sửa (`searchPlaces`, `swapBackup`, `PlaceCandidate`, field mới của `ActivityPatch`)
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa (`PlaceSearchResultDto`)
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa (sinh mã)
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/fake_itinerary_repository.dart` — sửa
- `lib/features/itinerary/state/activity_detail_controller.dart` — sửa
- `lib/features/itinerary/presentation/activity_detail_screen.dart` — sửa
- `lib/features/itinerary/presentation/activity_extras_sheets.dart` — tạo mới (tấm dự phòng, ghi chú, ngân sách; màn "Thêm chi tiêu")
- `lib/core/shared/trip_expense/domain/trip_expense.dart` — tạo mới (entity + `TripExpenseRepository`)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — tạo mới
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — tạo mới (sinh mã)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — tạo mới (sinh mã)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — tạo mới
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — tạo mới
- `lib/core/shared/trip_expense/data/trip_expense_repository_provider.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `assets/fixtures/itinerary/places_trip_b0001.json` — tạo mới
- `assets/fixtures/expense/expenses_trip_b0001.json` — tạo mới
- `pubspec.yaml` — sửa (thêm `assets/fixtures/expense/`)
- `test/fixtures_contract_test.dart` — sửa
- `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart` — tạo mới (gồm TC-14)
- `test/features/itinerary/activity_extras_test.dart` — tạo mới (TC-02, TC-03 và test widget)

Tổng 24 file, đúng trần. Bốn file sinh ra từ `dart run build_runner build`. Chữ mới trong file chuỗi ở `core/l10n` (đúng chữ design page, rd-22 page, PRD): "Ghi chú", "Chi tiêu", "Dự phòng", "Đổi sang", "Thêm dự phòng", "Để sẵn một nơi khác, phòng khi mưa hoặc hết chỗ.", "Chưa có nơi phù hợp quanh đây.", "Đã đổi sang", "Dự kiến", "Đã chi", "Đặt ngân sách", "Sửa ngân sách", "Ngân sách cho nơi này", "Lưu ngân sách", "Đã lưu ngân sách", "Thêm ghi chú", "Nhớ mang theo, số điện thoại, mã đặt chỗ…", "Lưu ghi chú", "Đã lưu ghi chú", "Chưa có ghi chú", "Chưa có chi tiêu nào", "Thêm chi tiêu", "Số tiền", "Nhóm chi phí", sáu tên nhóm, "Chi cho việc gì?", "Ngày chi", "Ở đâu", "Còn thiếu:", "Bỏ thay đổi vừa nhập?", "Ở lại", "Bỏ", "Đã lưu. Đã dùng {p}% ngân sách", "Đã lưu. Vượt ngân sách {x}" ({x} qua `money()`).
