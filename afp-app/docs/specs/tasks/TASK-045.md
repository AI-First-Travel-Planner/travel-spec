# TASK-045: RD-22 Chi tiêu — danh sách khoản chi và ghi khoản chi mới (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (1/4) — **TASK-045 danh sách, ghi khoản chi, ba cách chia** → TASK-046 sửa, xoá → TASK-047 ai đưa ai, đã đưa → TASK-048 Ví
**Dependencies**: TASK-029 (blocks, nhóm Hoàn thiện) — kho chi tiêu dùng chung `lib/core/shared/trip_expense/` (domain, DTO, mapper, bản giả, provider, fixture `assets/fixtures/expense/expenses_trip_b0001.json`, dòng asset trong `pubspec.yaml`, override trong `lib/core/di/data_overrides.dart`) phải có trước; phiếu này mở rộng kho đó (Sang chốt 22/12 lượt 3, §11 Q5) · phiếu này chặn TASK-046, TASK-047, TASK-048 (blocks, chiều 045 → 046, 047, 048) — ba phiếu sau sửa tiếp kho chung, tab và biểu mẫu do phiếu này dựng · TASK-040 (file, nhóm Hoàn thiện) — TASK-040 sửa `lib/features/expense/state/expense_form_controller.dart`, `lib/features/expense/presentation/expense_form_screen.dart` do phiếu này tạo, và lối vào "Quét hoá đơn" ở `itinerary_screen.dart` chuyển sang `ExpenseTab`; TASK-040 vào sau phiếu này (người viết sóng 3a cần sửa TASK-040) · TASK-049, TASK-050 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi; phiếu này không còn sửa `data_overrides.dart`, `pubspec.yaml` nên không đụng TASK-049 ở hai file đó · TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 (file) — cùng `strings.dart`, chỉ thêm chuỗi · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy hoàn toàn bằng bản giả theo quyết định Sang 22/12
**Parallel**: no — `TASKS_DIR=<thư mục gộp> bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-045` (kết quả nguyên văn cuối §12): `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-049, TASK-050 · `test/fixtures_contract_test.dart`, `test/itinerary_flow_test.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart` trùng TASK-004 (đã xong) · file kho chung, tab, biểu mẫu và test trùng TASK-046, TASK-047, TASK-048 (cùng chuỗi, tuần tự). **Nhóm Hoàn thiện (kiểm bằng cùng lệnh trên thư mục gộp, bản chép phiếu này đổi nhãn nhóm, 22/12):** 6 file kho `lib/core/shared/trip_expense/**`, `assets/fixtures/expense/expenses_trip_b0001.json`, `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart` trùng TASK-029 (blocks) · `trip_expense.dart`, `fake_trip_expense_repository.dart`, `expense_form_controller.dart`, `expense_form_screen.dart` trùng TASK-040 · `itinerary_screen.dart` trùng TASK-028, TASK-030, TASK-031, TASK-039, TASK-040 · `test/fixtures_contract_test.dart` trùng TASK-028 → 032, TASK-034, TASK-037, TASK-038, TASK-039 · `strings.dart` trùng TASK-028 → 034, TASK-040 → 042. Làm sau TASK-029; các phiếu khác cùng sửa `itinerary_screen.dart`, `strings.dart`, `fixtures_contract_test.dart` thì phiếu vào sau rebase
**Trạng thái**: **Không triển khai.** Thay bằng TASK-226 (Sang chốt 31/12/2026); phần chia tiền chờ contract. Bản cũ: Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Tab Chi tiêu của chuyến hiện chỉ là bản rút gọn: số "Đã chi (ước tính)" cộng từ giá vé trong lịch, không có khoản chi thật. Phiếu này thay tab đó bằng RD-22 thật: xem các khoản đã ghi theo ngày hoặc theo nhóm, và ghi khoản chi mới kèm người trả và cách chia (chia đều, theo phần, theo số tiền).

Backend chưa có module chi tiêu. Sang chốt 22/12: làm bằng dữ liệu giả. Kho chi tiêu dùng chung `lib/core/shared/trip_expense/` do TASK-029 dựng (RD-57h ghi khoản chi từ chi tiết hoạt động). Sang chốt 22/12 lượt 3: chuỗi RD-22 dựng trên kho đó, không dựng kho riêng. Nhờ vậy khoản ghi ở RD-57h hiện ngay ở tab RD-22 và ngược lại (rule 03 luật 3).

**Trong phạm vi**
- Mở rộng kho chung của TASK-029: tổng hợp (§2.1), danh sách theo trang (§2.2), ghi khoản chi có người trả và cách chia (§2.3).
- Feature `lib/features/expense/` chỉ gồm state và presentation của RD-22, đọc kho qua `lib/core/shared/trip_expense/`.
- Khối tổng: "Đã chi", ngân sách chi tiêu, thanh tiến độ, "Còn …", cảnh báo 80% và vượt 100%.
- Danh sách khoản chi nhóm theo ngày hoặc theo nhóm chi, đổi bằng menu ba chấm.
- Màn Thêm chi tiêu: số tiền, sáu nhóm, mô tả, ngày chi, người trả, chia với ai, cách chia; "Còn thiếu: …"; hộp "Bỏ thay đổi vừa nhập?".
- Tấm Cách chia: chia đều, theo phần (1 đến 9 phần mỗi người), theo số tiền; báo còn thiếu hoặc quá bao nhiêu.
- Đủ 4 trạng thái màn: đang tải, rỗng, lỗi có thử lại, mất mạng.

**Ngoài phạm vi**
- Ảnh hoá đơn ("Thêm ảnh", "Xem ảnh hoá đơn", `receiptMediaId`) và nút "Quét hoá đơn": RD-54 thuộc TASK-040 (sửa biểu mẫu của phiếu này sau khi phiếu này xong). Màn Thêm chi tiêu của phiếu này không hiện hai mục đó.
- Sửa, xoá khoản chi: TASK-046. Ai đưa ai, chip "Tất cả / Chưa xong": TASK-047. Ví và mục menu "Chi tiêu các chuyến": TASK-048.
- Đặt hoặc sửa ngân sách chi tiêu (tấm "Ngân sách cả chuyến", phần "lối đặt ngân sách" của AC-CD-54.3): gọi `PATCH /trip/trips/{tripId}` với `spendingBudgetVnd` (`trip.md` §2.5), ngoài `expense.md` và ngoài chuỗi này. Cần một phiếu riêng, cấp số khi viết; đã ghi `docs/progress/BLOCKERS.md` B-09 (Sang chốt 22/12 lượt 4). Nút hiện theo design, chưa mở tấm (§11 Q3).
- Mục "Chi tiêu" trong menu nút cộng của lịch đã lưu (RD-63l): TASK-032 sở hữu menu này (`lib/features/itinerary/presentation/day_plan_view.dart`, FR-T032-2) và ghi "Chi tiêu" cho phiếu RD-22 (TASK-032 §1 Ngoài phạm vi). Chuỗi RD-22 không nhận: `day_plan_view.dart` đang được TASK-028, 030, 031, 032, 034, 039 sửa, thêm vào đây là thêm một đụng file nữa. Cần một phiếu nhỏ sau TASK-032 và TASK-045, cấp số khi viết: thêm mục thứ năm vào menu, mở `ExpenseFormScreen` với ngày đang xem. Xem §11 Q6.
- "Ghi vào Chi tiêu" ở check-in (RD-50m, `specs/afp-design/app/pages/rd-50-check-in.md`): thuộc phiếu RD-50, chưa có; RD-50 chờ duyệt package camera, chọn ảnh, vị trí (rule 02, bảng "Hạng mục cần ADR-AP"; master plan). Phiếu RD-50 khi viết sẽ mở `ExpenseFormScreen` của phiếu này. Xem §11 Q6.
- Dòng "Ở đâu" (chọn hoạt động trong màn Thêm chi tiêu của RD-22): cần đọc lịch trình qua `core/shared`, hiện lịch trình nằm trong `lib/features/itinerary/`. AC-CD-54.4 (thêm từ hoạt động thì gắn hoạt động) do TASK-029 nhận ở RD-57h. Xem §11 Q4.
- Chip "Thêm người" (người chỉ có tên, `collab.md` §2.5) và danh sách thành viên chuyến (`collab.md` §2.1): thuộc RD-13. Xem §11 Q1.
- Nối backend thật (`remote_trip_expense_repository.dart`): phiếu riêng khi backend có module chi tiêu.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-CD-54 (dòng 822–833): AC-CD-54.1, 54.2, 54.3 (phần ghi khoản đầu; phần đặt ngân sách cần phiếu riêng, §11 Q3). FR-CD-55 (dòng 835–845): AC-CD-55.1, 55.2, 55.3. AC-CD-54.4 thuộc TASK-029; phiếu này chỉ bảo đảm khoản gắn hoạt động hiện ở tab (AC-13). AC-CD-54.5 thuộc TASK-046. Business rules R-09.5, R-09.8, R-07.1. Priority: FR-CD-54 **Should**, FR-CD-55 **Could** |
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-54, F-55 (dòng 232–233), SCR-EU-22 (dòng 95) |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-09 (dòng 370–392): RD-22 → RD-22f → RD-22g, RD-22c/22d khi chạm 80% hoặc 100% |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` khung RD-22, RD-22b, RD-22c, RD-22d, RD-22e, RD-22f, RD-22g, RD-22h, RD-22i · export `specs/afp-design/app/exports/screens/rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png` · prototype `spikes/design/man-22.js` · `specs/afp-design/app/MASTER.md` §5, §6, §7 |
| Contract CONSUME | `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.2, §2.1, §2.2, §2.3, §3.1, §3.2, Enum, §4, §5 (mock) |
| Kiến trúc | `specs/afp-app/docs/specs/tasks/_MASTER-PLAN.md` §2 (khuôn fake → remote; luật 1: domain chưa có backend thì `remoteOverrides` trỏ bản giả; luật 5: dùng chung giữa feature đặt ở `lib/core/shared/<x>/`), §3 (comment) · rule 03 (luật 3), 04, 08 · TASK-029 FR-T029-2 (kho `lib/core/shared/trip_expense/`), §11 Q5 |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`: dữ liệu giả, tách 4 phiếu, ảnh hoá đơn ngoài phạm vi, số phiếu 045 → 048, dùng kho của TASK-029 (lượt 3) |
| Chain | **TASK-045 (phiếu này): mở rộng kho chung (tổng hợp, danh sách, ghi có chia), tab, biểu mẫu, ba cách chia.** TASK-046: sửa, xoá, hoàn tác. TASK-047: ai đưa ai, đã đưa, bỏ đánh dấu, dòng mở Chia tiền và chip lọc. TASK-048: Ví từ Trang cá nhân và menu tab |

## 3. Yêu cầu chức năng

- **FR-T045-1 — Mở rộng model, DTO, fixture của kho chung.** Trong `lib/core/shared/trip_expense/` (TASK-029 tạo): domain thêm `ExpenseMember` (`memberId`, `displayName`), `ExpenseSplit` (`mode`, `parts`), `ExpenseSplitPart` (`memberId`, `displayName`, `amountVnd`, `shares?`), `ExpenseSummary`, `ExpenseBudget`, enum `SplitMode` (`equal`, `shares`, `amounts`), `BudgetThreshold` (`none`, `reached80`, `exceeded100`), `ExpensePage` (`items`, `total`). `TripExpense` thêm `paidBy`, `split`, `createdBy`, `createdAt`, `version` (TASK-029 chưa đọc các field này). Để không phá test của TASK-029 đang dựng `TripExpense(...)` thiếu các field đó, cả năm field thêm đều là tham số có tên, không bắt buộc: `paidBy`, `split`, `createdBy`, `createdAt` kiểu nullable (`ExpenseMember?`, `ExpenseSplit?`, `ExpenseMember?`, `DateTime?`), `version` kiểu `int` mặc định `0`. Contract ghi các field này luôn có; DTO đọc đủ, chỉ domain cho null để giữ hàm dựng cũ. UI gặp `paidBy` hoặc `split` null thì dòng phụ hiện tên nhóm như khi dưới 2 người; `createdAt` null xếp sau cùng trong ngày. `ExpenseDraft` thêm `paidByMemberId?`, `split?`. `ExpenseAdded` có `summary` (thêm nếu TASK-029 chưa có). `TripExpenseRepository` thêm `fetchSummary(tripId)` (§2.1) và `fetchPage(tripId, {limit, offset})` (§2.2); giữ nguyên `listForActivity`, `add` của TASK-029. DTO `freezed` + `json_serializable` đúng field §3.1, §3.2; mapper DTO → domain. `category` lạ đọc thành `other` (đã có ở TASK-029); `threshold` lạ đọc thành `none`; field lạ bỏ qua. `budget = null` giữ null, không thành 0. Fixture: `assets/fixtures/expense/summary_trip_b0001.json` (ví dụ §2.1 nguyên văn, chỉ dùng cho test DTO); `assets/fixtures/expense/expenses_trip_b0001.json` (TASK-029 tạo, một khoản ví dụ §2.2) thêm 5 khoản cùng dạng, `activityId: null`, để khớp mock §5: 6 khoản, tổng 2.150.000, ngày 2027-01-10 cộng 1.200.000, ngày 2027-01-11 cộng 950.000, người trong chuyến Lan, Minh, Bà ngoại. Khoản đầu giữ nguyên văn.
- **FR-T045-2 — Mở rộng bản giả có trạng thái.** `FakeTripExpenseRepository` (TASK-029 tạo) giữ cách nạp của TASK-029: chuyến `…0b0001` đọc fixture, ngân sách chi tiêu 5.000.000; chuyến cục bộ bắt đầu rỗng, không ngân sách. Thêm `fetchSummary`: tổng hợp tính lại từ sổ mỗi lần đọc. Thêm `fetchPage`: ngày giảm dần rồi `createdAt` giảm dần, cắt theo `limit`, `offset`, trả `total`. `add` làm đủ luật contract §1.2, §2.3: kiểm số tiền 1 đến 10.000.000.000; có `split` thì chia phần dư cho người trả (người trả không chia thì người đầu danh sách), trả `parts[].amountVnd` đã chia sẵn, từ chối `split.parts` rỗng, từ chối tổng `amounts` lệch kèm `missingVnd`; không có `split` (lối RD-57h của TASK-029) thì người gọi trả, chia đều cho mọi người đã có trong sổ của chuyến, chuyến chưa có ai thì một người là người gọi (§11 A5). `description` trống điền tên nhóm; `budgetAlert.crossed` chỉ khi khoản này làm tổng vừa vượt ngưỡng; response có `summary` mới. Cùng `Idempotency-Key` trả lại đúng khoản đã ghi. Theo `MockScenario`: `empty` ⇒ sổ rỗng và `budget = null` (khung RD-22b); `error`, `offline` ⇒ `Failure` như TASK-029. Không đổi kết quả `listForActivity` và test của TASK-029.
- **FR-T045-3 — Tab Chi tiêu.** `ExpenseTab(tripId, startDate, endDate)` ở `lib/features/expense/presentation/` thay `_SpendTab` trong `itinerary_screen.dart`, đọc `tripExpenseRepositoryProvider` (TASK-029) qua `ExpenseController`. Khối tổng theo §2.1: "Đã chi", số lớn `totalSpentVnd`, "/ {spendingBudgetVnd}", thanh tiến độ, dòng dưới theo `threshold`: `none` ⇒ "Còn {remainingVnd}"; `reached_80` ⇒ "Sắp hết ngân sách, còn {remainingVnd}" kèm icon cảnh báo, chỉ khi chuyến chưa kết thúc; `exceeded_100` ⇒ "Vượt ngân sách {−remainingVnd}" màu cảnh báo. `budget = null` ⇒ không có thanh, có nút "Đặt ngân sách". Danh sách khoản (gọi `fetchPage` với `limit=100` tới đủ `total`) nhóm theo ngày (mặc định, ngày mới trước; ngày trước `startDate` gom vào "Trước chuyến đi"; hôm nay thêm ", hôm nay") hoặc theo nhóm chi (theo thứ tự sáu nhóm ở FR-T045-4). Tiêu đề nhóm có tổng tiền bên phải. Menu ba chấm: "Xem theo nhóm" / "Xem theo ngày", "Sửa ngân sách" ("Đặt ngân sách" khi chưa có). Nút nổi "+" mở Thêm chi tiêu. Khoản ghi từ RD-57h (có `activityId`) hiện như mọi khoản.
- **FR-T045-4 — Màn Thêm chi tiêu.** `ExpenseFormScreen(tripId, startDate, endDate)` ở `lib/features/expense/presentation/`, mở từ nút "+" của tab (TASK-048 mở thêm từ Ví). Ô "Số tiền" cỡ lớn, đuôi theo MASTER §8, tự chèn dấu chấm (`MoneyField`). "Nhóm chi phí": sáu ô có icon và màu, nhãn theo design: `food` "Ăn uống", `transport` "Di chuyển", `lodging` "Lưu trú", `tickets` "Vé", `shopping` "Mua sắm", `other` "Phát sinh" (dùng lại chuỗi TASK-029 đã thêm). "Mô tả" (≤100 ký tự, gợi ý "Chi cho việc gì?"). "Ngày chi" mở tấm: "Trước chuyến đi" (phụ "Đặt cọc, mua vé trước") rồi từng ngày của chuyến; mặc định hôm nay nếu nằm trong chuyến, ngược lại ngày đầu chuyến. Chân màn: "Còn thiếu: {số tiền, nhóm chi phí, cách chia}" và nút "Thêm chi tiêu", mờ khi còn thiếu nhưng vẫn bấm được (MASTER §5: bấm thì cuộn tới ô thiếu đầu tiên). Bấm quay lại khi đã nhập ⇒ hộp "Bỏ thay đổi vừa nhập?" với "Ở lại", "Bỏ".
- **FR-T045-5 — Người trả, chia với, cách chia.** Danh sách người lấy từ các khoản đã tải trong state `ExpenseController(tripId)` (`paidBy` và `split.parts[]`: `memberId`, `displayName`), giữ thứ tự xuất hiện đầu tiên (xem §11 Q1); state chưa có dữ liệu hoặc lỗi thì coi như dưới 2 người. Từ 2 người trở lên: dòng "Người trả" (chip từng người, chọn đúng một) và "Chia với" (chip từng người, mặc định chọn hết), thêm dòng cách chia "Chia đều" / "Theo phần" / "Số tiền", phụ "Mỗi người {x}" khi chia đều. Tấm "Cách chia" (phụ là số tiền) có ba chip; Chia đều hiện số tiền từng người; Theo phần có nút trừ, số phần 1 đến 9, nút cộng và số tiền; Số tiền có ô nhập từng người. Dòng dưới tấm: "Còn {x} chưa chia", "Quá {x}", "Đã chia đủ" hoặc "Nhập số tiền của khoản chi trước"; nút "Xong" mờ khi chưa đủ. Số tiền xem trước tính bằng đúng luật phần dư của contract (cộng cho người trả, người trả không chia thì người đầu). Đổi người chia khi đang ở "Số tiền" ⇒ về "Chia đều" (AC-CD-55.3). Bỏ người cuối ⇒ snackbar "Cần ít nhất một người", không bỏ. Dưới 2 người: ẩn cả ba dòng, gửi không có `paidByMemberId` và `split` (máy chủ mặc định người gọi trả, chia đều cho mọi thành viên).
- **FR-T045-6 — Lưu và nối.** "Thêm chi tiêu" gọi `add` qua state, `Idempotency-Key` sinh một lần khi bấm lưu lần đầu và giữ nguyên khi thử lại; đổi dữ liệu nhập thì sinh khoá mới. Thành công: đóng màn, tab cập nhật khối tổng từ `summary` trong response (không gọi lại `fetchSummary`), danh sách thêm khoản mới; snackbar theo `budgetAlert.crossed`: `null` ⇒ "Đã lưu"; `reached_80` ⇒ "Đã lưu. Đã dùng {usedPercent}% ngân sách"; `exceeded_100` ⇒ "Đã lưu. Vượt ngân sách {−remainingVnd}". Lỗi: giữ nguyên dữ liệu đã nhập, hiện theo §7. Không sửa `lib/core/di/data_overrides.dart`: TASK-029 đã gắn `FakeTripExpenseRepository` cho `tripExpenseRepositoryProvider` ở cả `devOverridesWith` lẫn `remoteOverridesWith` kèm `// chưa có backend`; phiếu này chỉ thêm hàm vào cùng lớp.

## 4. Giao diện & Trạng thái

Màn: tab Chi tiêu (RD-22, 22b, 22c, 22d, 22e) và màn Thêm chi tiêu kèm tấm Ngày chi, tấm Cách chia (RD-22f, 22g, 22h, 22i). Page `specs/afp-design/app/pages/rd-22-chi-tieu.md`, export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png`. Component theo MASTER: `ExpenseRow`, `Banner`, `MoneyField`, `ChipGroup`, `ListRow`, `NumberStepper`, `BottomSheet`, `Dialog`, `Snackbar`, `Button`, `TextField`, `StateView`, `Mascot`. Khối tổng có thanh tiến độ, lưới sáu nhóm có icon màu và nút nổi "+" chưa có trong MASTER: dựng bằng token sẵn có (màu, cỡ chữ, khoảng cách), không chép mã màu từ export. Icon sáu nhóm: dùng icon Material gần nghĩa với bộ Phosphor của prototype (`fork-knife`, `taxi`, `bed`, `ticket`, `shopping-bag`, `receipt`), màu lấy từ token. TASK-029 có lưới sáu nhóm riêng trong `activity_extras_sheets.dart` (feature `itinerary`); hai nơi dùng cùng chuỗi, cùng token (§11 A6).

| Mã | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| — | Đang tải | `StateView.loading` (khung xương sau 300 ms, MASTER §6) thay phần khối tổng và danh sách | Không |
| RD-22b | Rỗng, chưa có ngân sách | "Đã chi" và số 0 (0 ở đây là chưa chi gì, contract §2.1 luật 4), nút "Đặt ngân sách"; mascot "Chưa có chi tiêu nào", "Thêm khoản chi đầu tiên nhé." | "+", "Đặt ngân sách" |
| — | Rỗng, đã có ngân sách | Khối tổng đủ thanh; mascot và hai câu như RD-22b | "+" |
| — | Lỗi | `StateView.failure`: "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" gọi lại cả hai lời đọc |
| — | Mất mạng | `StateView.failure(OfflineFailure)`: "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| RD-22 | Có khoản chi, nhiều người | Nhóm theo ngày; dòng phụ "{người} trả, chia {n}" | Chạm khoản: chưa làm ở phiếu này (TASK-046) |
| RD-22c | Dùng từ 80% | "Sắp hết ngân sách, còn {x}" | Không |
| RD-22d | Vượt ngân sách | "Vượt ngân sách {x}", màu cảnh báo | Không chặn |
| RD-22e | Xem theo nhóm | Nhóm theo sáu nhóm chi, tổng từng nhóm | Menu đổi lại "Xem theo ngày" |
| RD-22f | Thêm chi tiêu, còn trống | "Còn thiếu: số tiền, nhóm chi phí"; nút mờ | Điền ô |
| RD-22g | Thêm chi tiêu, đã điền | Nút "Thêm chi tiêu" sáng | Lưu |
| RD-22h | Chia theo phần | Mỗi người: trừ, số phần, cộng, số tiền | "Xong" |
| RD-22i | Chia theo số tiền, chưa đủ | "Còn {x} chưa chia" hoặc "Quá {x}"; "Xong" mờ | Nhập tiếp |
| — | Bỏ dở | Hộp "Bỏ thay đổi vừa nhập?" | "Ở lại", "Bỏ" |
| — | Bỏ người cuối | Snackbar "Cần ít nhất một người" | Không |
| — | Đang lưu | Nút "Thêm chi tiêu" có vòng chờ, bấm lại không gửi lần hai | Không |
| — | Lưu lỗi, mất mạng khi lưu | Snackbar theo §7; dữ liệu đã nhập giữ nguyên (page RD-22 bảng Trạng thái) | Lưu lại |
| — | "Đặt ngân sách", "Sửa ngân sách" | Snackbar "chưa làm" như lối Ví hiện nay ở `me_screen.dart` (§11 Q3) | Không |

Dòng phụ mỗi khoản: có từ 2 người ⇒ "{displayName người trả} trả, chia {số người chia}" (chỉ thêm ", chia {n}" khi có người chia khác người trả); dưới 2 người ⇒ tên nhóm. Mô tả: `description` máy chủ trả (không bao giờ rỗng, contract §3.2).

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/`. Header theo `trip.md` §1.2: `Authorization: Bearer`; POST thêm `Idempotency-Key` (UUIDv7). Mọi số tiền là VND số nguyên. Phiếu này chỉ gọi qua `TripExpenseRepository` của kho chung; bản giả trả đúng shape dưới đây. Cột "Kho" ghi field nào TASK-029 đã đọc, field nào phiếu này thêm.

**`GET /expense/trips/{tripId}/summary`** (§2.1) — request không có tham số. Response `200` `{ success: true, data: ExpenseSummary }`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | không | So với chuyến đang mở |
| `totalSpentVnd` | int | không | Số lớn "Đã chi"; 0 là chưa chi |
| `expenseCount` | int | không | 0 ⇒ trạng thái rỗng |
| `budget` | object | **có** (chưa đặt ngân sách) | null ⇒ nút "Đặt ngân sách" |
| `budget.spendingBudgetVnd` | int | không | "/ {x}" |
| `budget.usedPercent` | int | không | Làm tròn xuống, có thể >100; snackbar "Đã dùng {p}%" |
| `budget.remainingVnd` | int | không | Có thể âm; âm ⇒ "Vượt ngân sách {trị tuyệt đối}" |
| `budget.threshold` | enum `none` · `reached_80` · `exceeded_100` | không | Dòng dưới thanh |
| `byDay[]` | `{date, spentVnd}` | không | Không dùng: app tự cộng tổng từng nhóm từ danh sách (cùng số) |
| `byCategory[]` | `{category, spentVnd}` | không | Không dùng, lý do như trên |

**`GET /expense/trips/{tripId}/expenses`** (§2.2) — request query:

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `date` | `YYYY-MM-DD` | optional | | Không gửi |
| `category` | enum | optional | §3.2 | Không gửi |
| `activityId` | UUIDv7 | optional | | Không gửi ở tab (TASK-029 gửi ở RD-57h) |
| `limit` | int | optional | 1–100, mặc định 50 | `100` |
| `offset` | int | optional | ≥0 | `0`, tăng theo trang tới đủ `total` |

Response `200` `{ success: true, data: Expense[], pagination: {limit, offset, total} }`, ngày giảm dần rồi lúc ghi giảm dần. `Expense` (§3.2):

| Field | Kiểu | Nullable | App dùng | Kho |
|---|---|---|---|---|
| `id` | UUIDv7 | không | Khoá dòng | TASK-029 |
| `amountVnd` | int | không | Số tiền dòng | TASK-029 |
| `category` | enum `food` · `transport` · `lodging` · `tickets` · `shopping` · `other` | không | Icon, màu, nhóm; lạ ⇒ `other` | TASK-029 |
| `description` | string | không | Chữ chính của dòng | TASK-029 |
| `date` | `YYYY-MM-DD` | không | Nhóm theo ngày | TASK-029 |
| `paidBy` | `{memberId, displayName}` | không | Dòng phụ; nguồn danh sách người | thêm |
| `split.mode` | enum `equal` · `shares` · `amounts` | không | Giữ cho TASK-046 | thêm |
| `split.parts[]` | `{memberId, displayName, amountVnd, shares?}` | không (`shares` chỉ khi `mode = shares`) | Số người chia; nguồn danh sách người | thêm |
| `activityId` | UUIDv7 | có (không gắn hoạt động) | Đọc, không hiện ở tab | TASK-029 |
| `receiptUrl` | string | có (không có ảnh) | Không đọc (TASK-040) | — |
| `createdBy` | `{accountId, displayName}` | không | Đọc, không hiện | thêm |
| `createdAt` | ISO UTC | không | Thứ tự trong ngày | thêm |
| `version` | int | không | Giữ cho TASK-046 | thêm |

**`POST /expense/trips/{tripId}/expenses`** (§2.3) — `Idempotency-Key` bắt buộc. Body:

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `amountVnd` | int | required | 1 đến 10.000.000.000 | Số đã nhập |
| `category` | enum | required | §3.2 | Nhóm đã chọn |
| `description` | string \| null | optional | ≤100 ký tự | Mô tả, trống ⇒ `null` |
| `date` | `YYYY-MM-DD` | optional | mặc định hôm nay `Asia/Ho_Chi_Minh` | Luôn gửi ngày đã chọn |
| `paidByMemberId` | UUIDv7 | optional | thành viên đang trong chuyến | Khi có từ 2 người |
| `split` | object | optional | `mode` ∈ `equal` · `shares` · `amounts`; `parts[]`: `memberId`, và `shares` (khi `shares`) hoặc `amountVnd` (khi `amounts`) | Khi có từ 2 người |
| `activityId` | UUIDv7 \| null | optional | | Không gửi từ tab (TASK-029 gửi từ RD-57h) |
| `receiptMediaId` | UUIDv7 \| null | optional | | Không gửi (TASK-040) |

Response `201` `{ success: true, data: { expense: Expense, summary: ExpenseSummary, budgetAlert: { crossed: "reached_80" | "exceeded_100" | null } } }`.

**Vênh contract ↔ design:** design ghi đuôi "₫", rule 04 và MASTER §8 ghi `1.250.000 đ`; app theo MASTER (`formatVnd`, rule 08 luật 2). Design ghi ngân sách đọc từ `Trip.budgetVnd`; contract đã chốt dùng `spendingBudgetVnd` riêng (CQ-D14) qua `summary.budget`; app theo contract.

## 5b. Data model & Migration

n/a — không lưu cục bộ. Sổ chi của bản giả chỉ nằm trong bộ nhớ của `FakeTripExpenseRepository`, mất khi tắt app; không thêm package, không migration. Thư mục asset `assets/fixtures/expense/` đã khai trong `pubspec.yaml` ở TASK-029, phiếu này không sửa `pubspec.yaml`.

## 6. Quy tắc nghiệp vụ & Biên

- **Chỉ ghi lại, không chuyển tiền** (R-09.8). Không có nút thanh toán.
- **Bắt buộc số tiền và nhóm** (AC-CD-54.1); mô tả trống thì máy chủ (bản giả) điền tên nhóm.
- **Không chặn khi vượt ngân sách** (R-09.5, AC-CD-54.2): lưu luôn được, chỉ báo ngưỡng. Báo đúng một lần lúc vừa vượt (theo `budgetAlert.crossed`); khối tổng thì luôn hiện theo `threshold`.
- **"Sắp hết ngân sách" chỉ khi chuyến chưa kết thúc** (page RD-22, Bố cục): chuyến có `endDate` trước hôm nay thì `reached_80` hiện như `none`. "Vượt ngân sách" vẫn hiện.
- **Số tiền:** 1 đến 10.000.000.000 đ (CQ-D16). App chặn ngoài khoảng trước khi gửi, câu dưới ô theo `EXPENSE_VALIDATION_FAILED`. Hiển thị qua `formatVnd`; số âm (`remainingVnd`) đổi sang trị tuyệt đối trước khi định dạng vì `formatVnd` không nhận số âm.
- **Phần dư khi chia** cộng cho người trả; người trả không nằm trong người chia thì cộng cho người đầu danh sách chia (R-09.8, AC-CD-55.1). Ví dụ mock §5: 100.000 chia đều 3 người, Lan trả ⇒ Lan 33.334, Minh 33.333, Bà ngoại 33.333.
- **Theo phần:** mỗi người 1 đến 9 phần (design), số nguyên ≥1 (contract).
- **Theo số tiền:** tổng phải bằng khoản chi; chưa bằng thì "Xong" mờ; máy chủ vẫn từ chối kèm `missingVnd` nếu lọt (AC-CD-55.2).
- **Đổi người chia khi đang theo số tiền ⇒ về chia đều** (AC-CD-55.3, ghi chú page RD-22).
- **Ít nhất một người chia** (AC-CD-55.1).
- **Ngày "Trước chuyến đi":** contract cần một ngày cụ thể. App gửi hôm nay nếu hôm nay trước `startDate`, ngược lại gửi ngày liền trước `startDate`. Khi hiển thị, mọi ngày trước `startDate` gom vào "Trước chuyến đi". Xem §11 A2.
- **Một sổ cho cả hai lối ghi:** khoản ghi ở RD-57h (TASK-029) và ở tab RD-22 nằm cùng sổ của `FakeTripExpenseRepository`; tab đọc lại khi mở nên thấy khoản ghi từ hoạt động. Lịch đọc theo hoạt động (`listForActivity`) cũng thấy khoản ghi từ tab nếu sau này tab gửi `activityId`.
- **Bản giả theo chuyến** (giữ cách của TASK-029): chuyến `…0b0001` có 3 người, 6 khoản, ngân sách 5.000.000; chuyến tạo trong app bắt đầu rỗng, chưa có ngân sách (thấy ngay khung RD-22b). Kịch bản `empty` cho mọi chuyến về RD-22b. Dữ liệu giả mất khi tắt app.
- **Không phá test của TASK-029:** thêm 5 khoản vào `expenses_trip_b0001.json` đều có `activityId: null`, nên `listForActivity` và các số theo hoạt động của TASK-029 không đổi. Nếu khi code có test TASK-029 đỏ vì tổng của sổ đổi (vd dựng tổng 3.900.000 từ tổng cũ 450.000) thì dừng, hỏi Sang phán Type B; không tự sửa kỳ vọng (hard rule #3).
- **Fixture trong bản thật:** master plan §2 luật 3 ("`main.dart` không đọc fixture") nhường cho quyết định Sang 22/12 (ledger): `remoteOverrides` tạm trỏ bản giả tới khi có backend (TASK-029 đã gắn).
- **Không log** mô tả, tên người, số tiền (contract §2.2 "Dữ liệu và quyền riêng tư", rule 04).

## 7. Xử lý lỗi

Mã từ `expense.md` §4, `TRIP_NOT_FOUND` theo `trip.md` §4, `TRIP_NOT_EDITOR` theo `itinerary.md` §4, mã chung `docs/rd-spec/api-contracts/README.md` §1.3 (chữ theo `account-api.md` §4.1).

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | theo `trip.md` §4 | theo `trip.md` §4 | Tải tab: `StateView.failure` có "Thử lại"; lưu: snackbar `messageVi` |
| `TRIP_NOT_EDITOR` | 403 | theo `itinerary.md` §4 | theo `itinerary.md` §4 | Snackbar `messageVi`, giữ dữ liệu đã nhập |
| `EXPENSE_QUERY_INVALID` | 422 | Bộ lọc chưa hợp lệ. | Invalid filter. | Không xảy ra (tab không gửi bộ lọc); gặp thì như lỗi chung có "Thử lại" |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldError) | Khoản chi chưa hợp lệ. | The expense is invalid. | `messageVi` của fieldError dưới ô: `amountVnd` ⇒ Số tiền, `category` ⇒ Nhóm chi phí, `date` ⇒ Ngày chi, `description` ⇒ Mô tả; không khớp ô nào ⇒ snackbar |
| `EXPENSE_SPLIT_NO_PARTICIPANT` | 422 | Cần ít nhất một người. | At least one person is required. | Câu dưới dòng "Chia với" |
| `EXPENSE_SPLIT_AMOUNTS_MISMATCH` | 422 | Tổng chia chưa khớp. Còn thiếu {missingVnd}. | The split doesn't add up. | Câu dưới dòng cách chia, thay `{missingVnd}` bằng `details.missingVnd` đã định dạng (âm ⇒ "Quá {x}") |
| `EXPENSE_MEMBER_INVALID` | 422 | Người này không còn trong chuyến. | This person isn't in the trip. | Câu dưới dòng "Người trả"/"Chia với", người dùng chọn lại |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Không xảy ra ở tab (không gửi `activityId`) |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. | Snackbar `messageVi`; **giữ khoá**, giữ dữ liệu; bấm lưu lại gửi cùng khoá (lần trước có thể đã ghi) |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | Mã chống gửi trùng đã dùng cho yêu cầu khác. | Idempotency-Key was used with a different request. | Snackbar lỗi chung; **bỏ khoá**, bấm lưu lại sinh khoá mới |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Không xảy ra (state luôn gửi khoá); gặp thì như `KEY_MISMATCH` |
| 5xx, body lạ | — | — | — | `ServerFailure`: lỗi chung có "Thử lại" (tải) hoặc snackbar (lưu); lưu lại giữ khoá |
| Mất mạng | — | — | — | `OfflineFailure`: câu mất mạng có "Thử lại" (tải) hoặc snackbar (lưu), giữ dữ liệu và khoá |
| 401 | 401 | — | — | Theo luồng phiên hết hạn sẵn có (`ApiClient`); bản giả không phát sinh |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái có test; tiền `1.250.000 đ`, không làm tròn; null không hiện 0; không log PII (contract §2.2).
- Accessibility (rule 04): vùng chạm ≥48dp cho sáu ô nhóm, chip người, nút trừ/cộng; chữ 130% ở 360×800 không tràn ở khối tổng và dòng khoản chi; icon nhóm có nhãn cho trình đọc màn hình.
- Bản giả có độ trễ như `FixtureLoader` hiện có, để thấy trạng thái đang tải. Không có mục tiêu thời gian từ PRD cho tab này.
- Không thêm package. Coverage ≥70% toàn hệ (rule 02); logic chia tiền và phần bản giả thêm ở phiếu này ≥85% dòng.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng mở tab Chi tiêu THE SYSTEM SHALL đọc tổng hợp và danh sách khoản chi của chuyến rồi hiện khối tổng và các khoản nhóm theo ngày, ngày mới trước, khoản trước ngày đi gom vào "Trước chuyến đi".
- **AC-02** WHILE đang tải THE SYSTEM SHALL hiện trạng thái đang tải; IF tải lỗi THEN THE SYSTEM SHALL hiện "Đã có lỗi xảy ra. Vui lòng thử lại." với "Thử lại"; IF mất mạng THEN THE SYSTEM SHALL hiện câu mất mạng với "Thử lại"; WHEN bấm "Thử lại" THE SYSTEM SHALL đọc lại.
- **AC-03** WHEN chuyến chưa có khoản chi và chưa đặt ngân sách THE SYSTEM SHALL hiện "Chưa có chi tiêu nào", "Thêm khoản chi đầu tiên nhé.", nút "Đặt ngân sách" và nút "+" (AC-CD-54.3), không hiện thanh tiến độ.
- **AC-04** WHEN `threshold` là `reached_80` và chuyến chưa kết thúc THE SYSTEM SHALL hiện "Sắp hết ngân sách, còn {x}"; WHEN `threshold` là `exceeded_100` THE SYSTEM SHALL hiện "Vượt ngân sách {x}" màu cảnh báo.
- **AC-05** WHEN người dùng chọn "Xem theo nhóm" THE SYSTEM SHALL nhóm khoản chi theo sáu nhóm, mỗi tiêu đề có tổng tiền của nhóm; WHEN chọn "Xem theo ngày" THE SYSTEM SHALL nhóm lại theo ngày.
- **AC-06** WHEN màn Thêm chi tiêu chưa có số tiền hoặc nhóm chi phí THE SYSTEM SHALL hiện "Còn thiếu: …" đúng các mục thiếu và làm mờ nút "Thêm chi tiêu" (AC-CD-54.1).
- **AC-07** WHEN người dùng lưu khoản chi hợp lệ THE SYSTEM SHALL gửi `POST …/expenses` kèm `Idempotency-Key`, đóng màn, thêm khoản vào danh sách và cập nhật khối tổng theo `summary` trả về.
- **AC-08** WHEN lưu làm tổng chi vừa vượt 80% THE SYSTEM SHALL báo "Đã lưu. Đã dùng {p}% ngân sách"; WHEN vừa vượt 100% THE SYSTEM SHALL báo "Đã lưu. Vượt ngân sách {x}" và vẫn lưu (R-09.5).
- **AC-09** WHEN chia đều hoặc theo phần không hết THE SYSTEM SHALL cộng phần dư cho người trả, hoặc cho người đầu danh sách chia khi người trả không chia (R-09.8).
- **AC-10** WHEN chia theo số tiền mà tổng phần chưa bằng khoản chi THE SYSTEM SHALL hiện "Còn {x} chưa chia" hoặc "Quá {x}" và làm mờ "Xong" (AC-CD-55.2).
- **AC-11** WHEN người dùng đổi người chia lúc đang chia theo số tiền THE SYSTEM SHALL đưa cách chia về chia đều (AC-CD-55.3); WHEN bỏ người chia cuối cùng THE SYSTEM SHALL báo "Cần ít nhất một người" và không bỏ (AC-CD-55.1).
- **AC-12** IF lưu lỗi hoặc mất mạng THEN THE SYSTEM SHALL giữ nguyên dữ liệu đã nhập và báo lỗi; WHEN người dùng lưu lại THE SYSTEM SHALL gửi cùng `Idempotency-Key` nếu dữ liệu chưa đổi.
- **AC-13** WHEN một khoản chi được ghi từ chi tiết hoạt động (RD-57h, TASK-029) THE SYSTEM SHALL hiện khoản đó ở tab Chi tiêu của cùng chuyến, có người trả và cách chia mặc định.

## 10. Test Cases

Test mới theo TDD (`test(TASK-045)` đỏ trước `feat(TASK-045)`, trừ khi người quyết treo theo `00-authority` §B). Giữ nguyên kỳ vọng test của TASK-029 (hard rule #3). Không có AI nên không cần eval case.

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Parse `summary_trip_b0001.json` và `expenses_trip_b0001.json` qua DTO + mapper (thêm vào `test/fixtures_contract_test.dart`); thêm một field lạ, `category: "spa"`, `threshold: "weird"`, `budget: null` | Không lỗi; 6 khoản; `category` lạ ⇒ `other`; `threshold` lạ ⇒ `none`; `budget` null giữ null | AC-01 | — |
| TC-02 | Bản giả: POST 100.000 chia đều Lan, Minh, Bà ngoại, Lan trả | `parts` = 33.334 / 33.333 / 33.333 | AC-09 | — |
| TC-03 | Bản giả: POST 100.000 chia đều Minh, Bà ngoại, Lan trả (không chia) | Minh 50.000, Bà ngoại 50.000; với 100.001 thì Minh 50.001 | AC-09 | — |
| TC-04 | Bản giả: tổng 3.900.000, ngân sách 5.000.000, POST 150.000 · rồi POST 1.000.000 | Lần 1 `crossed = reached_80`; lần 2 `crossed = exceeded_100`; cả hai `201` | AC-08 | — |
| TC-05 | Bản giả: `split.parts = []` · `amounts` thiếu 20.000 · `amountVnd = 0` | `EXPENSE_SPLIT_NO_PARTICIPANT` · `EXPENSE_SPLIT_AMOUNTS_MISMATCH` với `missingVnd = 20000` · `EXPENSE_VALIDATION_FAILED` fieldError `amountVnd` | AC-10 | — |
| TC-06 | Bản giả: hai lần POST cùng `Idempotency-Key` | Một khoản chi, cùng `id`; `expenseCount` tăng 1 | AC-12 | — |
| TC-07 | Logic chia xem trước (state): theo phần 2/1 cho 90.001, Lan trả · đổi người khi đang `amounts` | 60.001 / 30.000 · mode về `equal` | AC-09, AC-11 | — |
| TC-08 | Widget tab: 4 trạng thái (đang tải, rỗng RD-22b, lỗi + Thử lại, mất mạng + Thử lại) bằng `MockScenario` | Đúng chữ ở §4; "Thử lại" gọi lại repository | AC-02, AC-03 | SP mới đề xuất (chưa có mã) |
| TC-09 | Widget tab: fixture mặc định | Hai nhóm ngày, tổng nhóm khớp; dòng phụ "{người} trả, chia 3"; khối tổng "2.150.000 đ", "/ 5.000.000 đ", "Còn 2.850.000 đ" | AC-01 | SP mới đề xuất |
| TC-10 | Widget tab: summary `reached_80` (chuyến chưa kết thúc) · `exceeded_100` · menu "Xem theo nhóm" | "Sắp hết ngân sách, còn …" · "Vượt ngân sách …" · nhóm theo sáu nhóm | AC-04, AC-05 | — |
| TC-11 | Widget Thêm chi tiêu: mở trống · nhập số tiền · chọn nhóm · lưu | "Còn thiếu: số tiền, nhóm chi phí" rồi "Còn thiếu: nhóm chi phí"; lưu xong màn đóng, tab có khoản mới, snackbar "Đã lưu" | AC-06, AC-07 | SP mới đề xuất |
| TC-12 | Widget tấm Cách chia: Số tiền thiếu · thừa · đủ; bỏ người cuối | "Còn … chưa chia" / "Quá …" / "Đã chia đủ"; "Xong" mờ ở hai trường hợp đầu; snackbar "Cần ít nhất một người" | AC-10, AC-11 | — |
| TC-13 | Widget Thêm chi tiêu: lưu gặp `OfflineFailure` rồi lưu lại | Snackbar mất mạng; dữ liệu còn; lần hai gửi cùng khoá (repository giả ghi khoá) | AC-12 | — |
| TC-14 | Widget: nhập rồi bấm quay lại | Hộp "Bỏ thay đổi vừa nhập?"; "Ở lại" giữ màn, "Bỏ" đóng | — | — |
| TC-15 | `data_overrides`: `devOverridesWith`, `remoteOverridesWith` resolve `tripExpenseRepositoryProvider` thành `FakeTripExpenseRepository` có `fetchSummary`, `fetchPage` (thêm vào `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart`, cạnh TC-14 của TASK-029) | Đúng; `fetchSummary` chuyến `…0b0001` trả `totalSpentVnd = 2150000` | — | — |
| TC-16 | Chữ 130% ở 360×800: tab và màn Thêm chi tiêu | Không tràn | — | — |
| TC-17 | Test cũ `test/itinerary_flow_test.dart` (dòng 290–341: "Đã chi (ước tính)", "Chưa có ngân sách cho chuyến này", "Đã hết ngân sách", "Đã dùng hết ngân sách của chuyến đi.") | Chờ Sang phán Type B (§11 Q2). Chưa phán thì không sửa kỳ vọng; phiếu dừng ở bước nối tab | — | — |
| TC-18 | Bản giả: `add` không `split`, có `activityId` `…0a1004` (lối RD-57h) vào chuyến `…0b0001` · chuyến cục bộ rỗng; rồi `fetchPage` | Khoản có `paidBy` Lan, `split.mode = equal`, 3 `parts`; có trong `fetchPage`; `listForActivity(…0a1004)` có 2 khoản · chuyến cục bộ: 1 `parts`, người gọi | AC-13 | — |
| TC-19 | Bản giả: `fetchPage` 6 khoản với `limit = 4` rồi `offset = 4` · chuyến cục bộ mới | Trang 1 có 4 khoản, trang 2 có 2, `total = 6`, đúng thứ tự ngày giảm dần · `total = 0`, `fetchSummary.budget = null` | AC-01, AC-03 | — |
| TC-20 | State biểu mẫu (`expense_form_controller_test.dart`): lưu gặp `409 COMMON_IDEMPOTENCY_IN_PROGRESS` rồi lưu lại · lưu gặp `422 COMMON_IDEMPOTENCY_KEY_MISMATCH` rồi lưu lại · dựng `TripExpense` theo hàm dựng của TASK-029 (thiếu `paidBy`, `split`, `createdBy`, `createdAt`, `version`) | Lần hai gửi cùng khoá · lần hai gửi khoá mới · dựng được, `version = 0`, các field kia null | AC-12 | — |

Không có SP nào trong `specs/afp-app/docs/specs/TEST_PLAN.md` phủ Chi tiêu. Đề xuất một SP mới khi duyệt chuỗi: mở chuyến → tab Chi tiêu → thêm khoản chia đều 3 người → thấy khoản và khối tổng đổi; chạm 80% thì có báo. Mã SP do người duyệt cấp (phiếu RD-14 cũng có thể thêm SP cùng lúc).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12, ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`):** dữ liệu giả; tách 4 phiếu; ảnh hoá đơn ngoài phạm vi; số phiếu 045 → 048; dùng kho chi tiêu của TASK-029 (Q5).

**Câu hỏi cần Sang trả lời khi duyệt:**
- **Q1 (danh sách người, chặn một phần FR-T045-5).** `expense.md` không có endpoint thành viên; danh sách người nằm ở `collab.md` §2.1 (RD-13, phiếu khác). Tạm lấy người từ các khoản đã tải. Cái giá: chuyến có người nhưng chưa có khoản nào thì khoản đầu không chọn được người trả và người chia (máy chủ mặc định chia đều cho mọi thành viên); và app chưa biết ai là "Bạn" nên chip hiện tên, không hiện chữ "Bạn". Phiếu RD-13 là **TASK-037** (sóng 3a). TASK-037 đặt thành viên trong feature `trip_collab` (`lib/features/trip_collab/domain/trip_members.dart`, `collab_repository.dart`), không ở `lib/core/shared/`; rule 03 luật 3 cấm feature `expense` import `trip_collab`. Đề xuất: giữ cách tạm. **Việc cần làm** (chưa phiếu nào nhận, cấp số khi viết): chuyển model và repository thành viên của TASK-037 lên `lib/core/shared/trip_members/` rồi đổi nguồn người của phiếu này sang `collab.md` §2.1 (có `accountId` để nhận ra "Bạn"). Phương án khác: thêm `collab.md` §2.1 vào phiếu này, nhưng phiếu sẽ có 4 endpoint, vượt trần, và trùng DTO với TASK-037.
- **Q2 (Type B test cũ, chặn bước nối tab).** `test/itinerary_flow_test.dart` dòng 305–306 và 339–340 kiểm chữ của tab rút gọn ("Đã chi (ước tính)", "Chưa có ngân sách cho chuyến này", "Đã hết ngân sách · vượt …", "Đã dùng hết ngân sách của chuyến đi."). Tab mới theo design không còn các chữ này. Hard rule #3: chỉ sửa khi người quyết phán Type B. Đề xuất: Sang phán Type B cho hai test này, thay bằng kỳ vọng theo design ("Đã chi", "Chưa có chi tiêu nào", "Vượt ngân sách …").
- **Q3 (đặt ngân sách, phần còn lại của AC-CD-54.3).** Nút "Đặt ngân sách" và "Sửa ngân sách" cần tấm "Ngân sách cả chuyến" gọi `PATCH /api/app/v1/trip/trips/{tripId}` với `version` và `spendingBudgetVnd` (integer > 0 hoặc `null`, `trip.md` §2.5, CQ-D14), ngoài `expense.md`. **Phiếu nhận: một phiếu riêng, cấp số khi viết; ghi `docs/progress/BLOCKERS.md` B-09, Sang chốt 22/12 lượt 4 ("Ghi BLOCKERS + §11 (Đề xuất)")** (gợi ý tên "RD-22 tấm Ngân sách cả chuyến"; cần `version` của chuyến từ repository chuyến, kho `trip` chưa có lời gọi §2.5). Tới khi có phiếu đó, phiếu này hiện nút theo design, chạm báo "chưa làm" như lối Ví hiện nay ở `me_screen.dart`. Phương án khác: ẩn nút tới khi có phiếu đó (lệch design RD-22b). Bản giả của phiếu đó đổi ngân sách trong `FakeTripExpenseRepository` để khối tổng thấy ngay.
- **Q4 (gắn hoạt động).** AC-CD-54.4 do **TASK-029** nhận: nút "Chi tiêu" ở RD-57 mở màn rút gọn, gửi `activityId` (mã hoạt động ổn định do TASK-028 dựng: chuyến `…0b0001` từ fixture lịch trình, chuyến cục bộ qua `LocalItinerarySource`), khoản hiện ở mục "Chi tiêu" của RD-57. Phiếu này bảo đảm khoản đó hiện ở tab (AC-13, TC-18). Còn lại ở RD-22: dòng "Ở đâu" và tấm "Ở đâu" (chọn một nơi trong lịch trình) cần đọc lịch trình từ feature `expense`; `ItineraryRepository` đang ở `lib/features/itinerary/`, rule 03 luật 3 cấm import. Đề xuất: làm ở phiếu riêng khi lịch trình có kho dùng chung trong `lib/core/shared/` (cùng lúc nối lịch trình với backend). TASK-046 sửa khoản không gửi `activityId` nên khoản gắn hoạt động giữ nguyên gắn (merge patch: vắng là giữ).
- **Q6 (hai lối vào khác của RD-22f).** (a) Mục "Chi tiêu" ở menu nút cộng RD-63l: TASK-032 sở hữu menu, đẩy mục này cho phiếu RD-22; chuỗi 045 → 048 không nhận vì `day_plan_view.dart` đụng 6 phiếu sóng 3a. Đề xuất: một phiếu nhỏ sau TASK-032 và TASK-045, cấp số khi viết. Cái giá nếu bỏ: người dùng chỉ thêm chi tiêu từ tab và từ RD-57h. (b) "Ghi vào Chi tiêu" ở RD-50m: theo phiếu RD-50, chờ package camera (rule 02). Hai việc cần ghi vào BLOCKERS khi duyệt chuỗi để khỏi rơi; `ExpenseFormScreen(tripId, startDate, endDate)` là màn công khai nên phiếu sau chỉ cần mở màn.

**Đã chốt, ghi lại để phiên sau không làm ngược:**
- **Q5 (phần nền chi tiêu).** Lượt 2 (22/12) Sang chốt phiếu này sở hữu phần nền `lib/features/expense/`. Sau `/task-review`, lượt 3 (22/12) Sang chốt **thay** quyết định đó: dùng kho `lib/core/shared/trip_expense/` của TASK-029 cho TASK-045 → 048, mở rộng summary, chia tiền, sửa, xoá, ai đưa ai, Ví trên cùng kho; TASK-045 thêm `TASK-029 (blocks)`; TASK-040 phụ thuộc TASK-045 cho hai file biểu mẫu `lib/features/expense/state/expense_form_controller.dart`, `lib/features/expense/presentation/expense_form_screen.dart`. Không treo luật (giữ rule 03 luật 3). Câu chốt: "Dùng kho của TASK-029 (Đề xuất)". Việc sửa TASK-040 thuộc người viết sóng 3a; phiên này không sửa phiếu của họ.

**Giả định:**
- **A1** Nhãn sáu nhóm theo design ("Di chuyển", "Lưu trú", "Phát sinh"), khác chữ ở contract §1.3 ("đi lại", "chỗ ở", "khác"). `description` mặc định do máy chủ điền; bản giả điền nhãn design (như TASK-029 TC-04).
- **A2** Ngày gửi cho "Trước chuyến đi" theo §6. Contract không có giá trị riêng cho "trước chuyến đi".
- **A3** Ví dụ §2.1 có `byCategory` cộng 1.700.000, khác `totalSpentVnd` 2.150.000. Bản giả tính lại tổng hợp từ sổ nên số trên màn luôn khớp danh sách; `summary_trip_b0001.json` chỉ dùng cho test DTO.
- **A4** Phiếu theo `Nhóm việc: Must còn lại` như yêu cầu chuỗi, dù FR-CD-54 là Should và FR-CD-55 là Could trong PRD v0.8.
- **A5 (vị trí code, thay A5 cũ).** Domain, DTO, mapper, bản giả, provider ở kho chung `lib/core/shared/trip_expense/` (TASK-029), vì RD-57h, RD-22, RD-54 cùng đọc ghi một sổ (master plan §2 luật 5). Feature `lib/features/expense/` chỉ có state và presentation của RD-22, đọc kho qua `core/shared`. `itinerary_screen.dart` import màn công khai `ExpenseTab`, không chạm state của feature `expense`; cùng kiểu với `me_screen.dart` dòng 18 import `itinerary_screen.dart`. Người gọi trong bản giả: chuyến `…0b0001` là Lan (`…c0001`, `createdBy.accountId …0a01` trong ví dụ §2.2, `mock:user-a` Chủ chuyến); chuyến cục bộ là một thành viên giả duy nhất. Nếu TASK-029 đã dựng mặc định khác thì giữ của TASK-029.
- **A6 (hai biểu mẫu).** TASK-029 có màn "Thêm chi tiêu" rút gọn trong `lib/features/itinerary/presentation/activity_extras_sheets.dart` (số tiền, nhóm, mô tả; ngày và nơi theo hoạt động). Phiếu này có biểu mẫu đủ ở feature `expense`. Rule 03 luật 3 không cho `itinerary` dùng widget nội bộ của `expense`, nên hai nơi tạm tách, dùng chung chuỗi và token. Gộp về một biểu mẫu (đưa lên `lib/core/shared/` hoặc mở qua route) là việc sau, không thuộc chuỗi này.

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (TASK-029 tạo; thêm `ExpenseMember`, `ExpenseSplit`, `ExpenseSplitPart`, `ExpenseSummary`, `ExpenseBudget`, `SplitMode`, `BudgetThreshold`, `ExpensePage`; `TripExpenseRepository` thêm `fetchSummary`, `fetchPage`)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — sửa (TASK-029 tạo; thêm `paidBy`, `split`, `createdBy`, `createdAt`, `version`, `ExpenseSummaryDto`, `pagination`)
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa (TASK-029 tạo)
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — sửa (TASK-029 tạo; tổng hợp, theo trang, chia tiền, `empty`)
- `lib/features/expense/state/expense_controller.dart` — tạo mới (controller tab)
- `lib/features/expense/state/expense_form_controller.dart` — tạo mới (nháp khoản chi, còn thiếu, chia xem trước)
- `lib/features/expense/presentation/expense_tab.dart` — tạo mới
- `lib/features/expense/presentation/expense_form_screen.dart` — tạo mới (gồm tấm Ngày chi)
- `lib/features/expense/presentation/split_sheet.dart` — tạo mới
- `assets/fixtures/expense/summary_trip_b0001.json` — tạo mới
- `assets/fixtures/expense/expenses_trip_b0001.json` — sửa (TASK-029 tạo; thêm 5 khoản, `activityId: null`)
- `lib/core/l10n/strings.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (thay `_SpendTab` bằng `ExpenseTab`)
- `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart` — sửa (TASK-029 tạo; thêm TC-02 → TC-06, TC-15, TC-18, TC-19)
- `test/features/expense/state/expense_form_controller_test.dart` — tạo mới
- `test/features/expense/presentation/expense_tab_test.dart` — tạo mới
- `test/features/expense/presentation/expense_form_screen_test.dart` — tạo mới
- `test/fixtures_contract_test.dart` — sửa (thêm case fixture chi tiêu)
- `test/itinerary_flow_test.dart` — sửa (chỉ sau khi Sang phán Type B, §11 Q2)

Tổng 21 file (2 sinh tự động bằng `dart run build_runner build`), dưới trần 24. So với bản trước: bỏ 6 file domain, DTO, mapper, bản giả tạo mới trong feature `expense`; bỏ file khai asset và file gắn override (TASK-029 đã làm hai việc đó); TC-15 nằm trong test kho chung nên không cần file test override riêng. Chuỗi mới trong file chuỗi l10n dùng lại khoá TASK-029 đã thêm cho sáu nhóm, "Thêm chi tiêu", "Còn thiếu:", "Bỏ thay đổi vừa nhập?". Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` (sổ ghi nối tiếp, không tính vào trần). Không có test staging vì backend chưa có module chi tiêu.

**Kết quả lệnh kiểm va chạm nhóm "Must còn lại" cho TASK-045** (lệnh ở dòng Parallel của header, chạy với `TASKS_DIR` trỏ thư mục gộp) (thư mục gộp `review-tasks`: phiếu thật + sóng 3a TASK-028 → 044 + TASK-045 → 050 bản này; chạy lại 22/12 lượt 4 sau khi TASK-048 thêm màn biểu mẫu vào §12):

```
# File TASK-045 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- test/fixtures_contract_test.dart → TASK-004 TASK-045 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- lib/features/expense/presentation/expense_form_screen.dart → TASK-045 TASK-046 TASK-048
- test/itinerary_flow_test.dart → TASK-004 TASK-045
- test/features/expense/state/expense_form_controller_test.dart → TASK-045 TASK-046
- test/features/expense/presentation/expense_tab_test.dart → TASK-045 TASK-047
- lib/features/itinerary/presentation/itinerary_screen.dart → TASK-004 TASK-045
- lib/features/expense/state/expense_form_controller.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.g.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.dart → TASK-045 TASK-046
```

**Kiểm thêm nhóm Hoàn thiện** (cùng lệnh, nhóm "Hoàn thiện"; thư mục gồm 17 phiếu sóng 3a nhóm Hoàn thiện TASK-028 → 044 và bản chép TASK-045 → 048 đổi nhãn nhóm thành Hoàn thiện để lệnh so được, 22/12; lượt 4 cập nhật dòng màn biểu mẫu bằng grep §12 các phiếu TASK-028 → 044 — chỉ TASK-040 có file này):

```
# File TASK-045 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-033 TASK-034 TASK-040 TASK-041 TASK-042 TASK-045 TASK-046 TASK-047 TASK-048
- test/fixtures_contract_test.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-034 TASK-037 TASK-038 TASK-039 TASK-045 TASK-047 TASK-048
- lib/features/itinerary/presentation/itinerary_screen.dart → TASK-028 TASK-030 TASK-031 TASK-039 TASK-040 TASK-045
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-029 TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_form_controller.dart → TASK-040 TASK-045 TASK-046
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- lib/features/expense/presentation/expense_form_screen.dart → TASK-040 TASK-045 TASK-046 TASK-048
- lib/core/shared/trip_expense/data/dto/expense_dto.g.dart → TASK-029 TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart → TASK-029 TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.dart → TASK-029 TASK-045 TASK-046
- test/features/expense/state/expense_form_controller_test.dart → TASK-045 TASK-046
- test/features/expense/presentation/expense_tab_test.dart → TASK-045 TASK-047
- test/core/shared/trip_expense/fake_trip_expense_repository_test.dart → TASK-029 TASK-045
- assets/fixtures/expense/expenses_trip_b0001.json → TASK-029 TASK-045
```
