# TASK-045: RD-22 Chi tiêu — danh sách khoản chi và ghi khoản chi mới (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (1/4) — TASK-045 danh sách, ghi khoản chi, ba cách chia → TASK-046 sửa, xoá → TASK-047 ai đưa ai, đã đưa → TASK-048 Ví
**Dependencies**: phiếu này chặn TASK-046, TASK-047, TASK-048 (blocks, chiều 045 → sau) — ba phiếu sau mở rộng `ExpenseRepository`, bản giả và tab do phiếu này dựng · TASK-014, TASK-016, TASK-019, TASK-020, TASK-025, TASK-026 (file) — cùng thêm override vào `lib/core/di/data_overrides.dart`; làm nối tiếp, không chạy song song · TASK-040 sóng 3a, nhóm việc Hoàn thiện (file) — phiếu này sở hữu phần nền `lib/features/expense/`, TASK-040 phụ thuộc vào phiếu này (Sang chốt 22/12, §11 Q5) · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy hoàn toàn bằng bản giả theo quyết định Sang 22/12
**Parallel**: no — kết quả `task-collision.sh "Must còn lại" TASK-045` ở cuối §12: `lib/core/di/data_overrides.dart` trùng TASK-004, TASK-014, TASK-016, TASK-019, TASK-020, TASK-025, TASK-026 · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 · `pubspec.yaml`, `lib/features/itinerary/presentation/itinerary_screen.dart`, `test/itinerary_flow_test.dart`, `test/fixtures_contract_test.dart` trùng TASK-004 (đã xong) · `lib/features/expense/**` và test feature expense trùng TASK-046, TASK-047, TASK-048 (cùng chuỗi, tuần tự) · **Ngoài nhóm việc (kiểm tay, 22/12):** phiếu sóng 3a nhóm việc `Hoàn thiện` đang viết song song dùng lại số TASK-045 → 044 (master plan §4 sóng 3a); TASK-040 (RD-54 quét hoá đơn) khai **tạo mới** cùng `lib/features/expense/domain/expense.dart`, `expense_repository.dart`, `data/dto/expense_dto*.dart`, `expense_mapper.dart`, `fake_expense_repository.dart`, `state/expense_form_controller.dart`, `presentation/expense_form_screen.dart`, cùng `data_overrides.dart`, `itinerary_screen.dart`, `pubspec.yaml`, `strings.dart`: hai phiếu không chạy song song được, phải gộp phần nền expense về một phiếu (xem §11 Q5). Phiếu RD-14 viết song song cũng có thể sửa `data_overrides.dart`: phiếu nào vào sau thì rebase
**Trạng thái**: Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Tab Chi tiêu của chuyến hiện chỉ là bản rút gọn: số "Đã chi (ước tính)" cộng từ giá vé trong lịch, không có khoản chi thật. Phiếu này thay tab đó bằng RD-22 thật: xem các khoản đã ghi theo ngày hoặc theo nhóm, và ghi khoản chi mới kèm người trả và cách chia (chia đều, theo phần, theo số tiền).

Backend chưa có module chi tiêu. Sang chốt 22/12: làm bằng dữ liệu giả. Bản giả đọc fixture chép từ ví dụ trong `docs/rd-spec/api-contracts/expense.md`, giữ trạng thái trong bộ nhớ nên ghi xong thấy ngay. Cả bản dev lẫn bản thật tạm trỏ bản giả, kèm comment `// chưa có backend`.

**Trong phạm vi**
- Feature mới `lib/features/expense/` (domain, data, state, presentation) theo khuôn master plan §2.
- Khối tổng: "Đã chi", ngân sách chi tiêu, thanh tiến độ, "Còn …", cảnh báo 80% và vượt 100% (đọc `GET …/summary`).
- Danh sách khoản chi nhóm theo ngày hoặc theo nhóm chi, đổi bằng menu ba chấm (đọc `GET …/expenses`).
- Màn Thêm chi tiêu: số tiền, sáu nhóm, mô tả, ngày chi, người trả, chia với ai, cách chia; "Còn thiếu: …"; hộp "Bỏ thay đổi vừa nhập?" (gửi `POST …/expenses`).
- Tấm Cách chia: chia đều, theo phần (1 đến 9 phần mỗi người), theo số tiền; báo còn thiếu hoặc quá bao nhiêu.
- Đủ 4 trạng thái màn: đang tải, rỗng, lỗi có thử lại, mất mạng.

**Ngoài phạm vi**
- Ảnh hoá đơn ("Thêm ảnh", "Xem ảnh hoá đơn", `receiptMediaId`) và nút "Quét hoá đơn" (RD-54): cần camera và chọn ảnh, chờ ADR-AP theo `.claude/rules/02-tech-stack.md` mục "Hạng mục cần ADR-AP". Màn Thêm chi tiêu không hiện hai mục này.
- Sửa, xoá khoản chi: TASK-046. Ai đưa ai, dòng "Bạn nhận lại…", chip "Tất cả / Chưa xong": TASK-047. Ví và mục menu "Chi tiêu các chuyến": TASK-048.
- Đặt hoặc sửa ngân sách chi tiêu (tấm "Ngân sách cả chuyến"): dùng `PATCH /trip/trips/{tripId}` với `spendingBudgetVnd` ở `trip.md` §2.5, ngoài contract `expense.md`. Nút "Đặt ngân sách" và mục menu "Sửa ngân sách" hiện theo design nhưng chưa mở tấm (xem §11 Q3).
- Dòng "Ở đâu" (gắn hoạt động, `activityId`, AC-CD-54.4) và lối vào từ Chi tiết hoạt động RD-57h: lịch trong app chưa mang mã hoạt động của máy chủ. Xem §11 Q4.
- Chip "Thêm người" (người chỉ có tên, `collab.md` §2.5) và danh sách thành viên chuyến (`collab.md` §2.1): thuộc RD-13. Xem §11 Q1.
- Nối backend thật (`remote_expense_repository.dart`): phiếu riêng khi backend có module chi tiêu.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-CD-54 (dòng 822–833): AC-CD-54.1, 54.2, 54.3 (phần hiện lối đặt ngân sách và ghi khoản đầu). FR-CD-55 (dòng 835–845): AC-CD-55.1, 55.2, 55.3. AC-CD-54.4 (gắn hoạt động) và 54.5 (xoá) không thuộc phiếu này. Business rules R-09.5, R-09.8, R-07.1. Priority: FR-CD-54 **Should**, FR-CD-55 **Could** |
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-54, F-55 (dòng 232–233), SCR-EU-22 (dòng 95) |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-09 (dòng 370–392): RD-22 → RD-22f → RD-22g, RD-22c/22d khi chạm 80% hoặc 100% |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` khung RD-22, RD-22b, RD-22c, RD-22d, RD-22e, RD-22f, RD-22g, RD-22h, RD-22i · export `specs/afp-design/app/exports/screens/rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png` · prototype `spikes/design/man-22.js` · `specs/afp-design/app/MASTER.md` §5, §6, §7 |
| Contract CONSUME | `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.2, §2.1, §2.2, §2.3, §3.1, §3.2, Enum, §4, §5 (mock) |
| Kiến trúc | `specs/afp-app/docs/specs/tasks/_MASTER-PLAN.md` §2 (khuôn fake → remote, luật 1: domain chưa có backend thì `remoteOverrides` trỏ bản giả), §3 (comment) · rule 03, 04, 08 |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`: dữ liệu giả, tách 4 phiếu, ảnh hoá đơn ngoài phạm vi |
| Chain | TASK-045 (phiếu này): nền feature `expense`, danh sách, ghi, ba cách chia. TASK-046: sửa, xoá, hoàn tác. TASK-047: ai đưa ai, đã đưa, bỏ đánh dấu, dòng "Bạn…" và chip lọc. TASK-048: Ví từ Trang cá nhân và menu tab |

## 3. Yêu cầu chức năng

- **FR-T028-1 — Model, DTO, fixture.** Domain `Expense`, `ExpenseSplit`, `ExpenseSplitPart`, `ExpenseSummary`, `ExpenseBudget`, enum `ExpenseCategory` (6 giá trị contract), `SplitMode` (`equal`, `shares`, `amounts`), `BudgetThreshold` (`none`, `reached80`, `exceeded100`). DTO `freezed` + `json_serializable` đúng field §3.1, §3.2; mapper DTO → domain. `category` lạ đọc thành `other` (contract mục Enum); `threshold` lạ đọc thành `none`; field lạ bỏ qua. `budget = null` giữ null (chưa đặt ngân sách), không thành 0. Fixture `assets/fixtures/expense/summary.json` (ví dụ §2.1 nguyên văn) và `assets/fixtures/expense/expenses.json` (envelope §2.2: khoản đầu là ví dụ contract nguyên văn, thêm 5 khoản cùng dạng để khớp mock §5: 6 khoản, tổng 2.150.000, ngày 2027-01-10 cộng 1.200.000, ngày 2027-01-11 cộng 950.000, người trong chuyến Lan, Minh, Bà ngoại).
- **FR-T028-2 — Bản giả có trạng thái.** `FakeExpenseRepository` cài `ExpenseRepository` (`fetchSummary`, `fetchExpenses`, `createExpense`). Lần đầu chạm một `tripId` thì chép fixture thành sổ riêng của chuyến đó trong bộ nhớ. Tổng hợp tính lại từ sổ mỗi lần đọc (không đọc lại `summary.json` sau lần đầu, chỉ lấy `spendingBudgetVnd`). `createExpense` làm đúng luật contract §1.2, §2.3: kiểm số tiền 1 đến 10.000.000.000, chia phần dư cho người trả (người trả không chia thì người đầu danh sách), trả `parts[].amountVnd` đã chia sẵn, từ chối `split.parts` rỗng, từ chối tổng `amounts` lệch kèm `missingVnd`, điền `description` bằng tên nhóm khi trống, tính `budgetAlert.crossed` chỉ khi khoản này làm tổng vừa vượt ngưỡng. Cùng `Idempotency-Key` trả lại đúng khoản đã ghi, không ghi hai lần. Theo `MockScenario`: `empty` ⇒ sổ rỗng và `budget = null` (khung RD-22b), `error`, `offline` ⇒ `Failure` tương ứng.
- **FR-T028-3 — Tab Chi tiêu.** `ExpenseTab(tripId, startDate, endDate)` thay `_SpendTab` trong `itinerary_screen.dart`. Khối tổng theo §2.1: "Đã chi", số lớn `totalSpentVnd`, "/ {spendingBudgetVnd}", thanh tiến độ, dòng dưới theo `threshold`: `none` ⇒ "Còn {remainingVnd}"; `reached_80` ⇒ "Sắp hết ngân sách, còn {remainingVnd}" kèm icon cảnh báo, chỉ khi chuyến chưa kết thúc; `exceeded_100` ⇒ "Vượt ngân sách {−remainingVnd}" màu cảnh báo. `budget = null` ⇒ không có thanh, có nút "Đặt ngân sách". Danh sách khoản (§2.2, gọi theo trang `limit=100` tới đủ `pagination.total`) nhóm theo ngày (mặc định, ngày mới trước; ngày trước `startDate` gom vào "Trước chuyến đi"; hôm nay thêm ", hôm nay") hoặc theo nhóm chi (theo thứ tự sáu nhóm ở FR-T028-4). Tiêu đề nhóm có tổng tiền bên phải. Menu ba chấm: "Xem theo nhóm" / "Xem theo ngày", "Sửa ngân sách" ("Đặt ngân sách" khi chưa có). Nút nổi "+" mở Thêm chi tiêu.
- **FR-T028-4 — Màn Thêm chi tiêu.** Ô "Số tiền" cỡ lớn, đuôi theo MASTER §8, tự chèn dấu chấm (`MoneyField`). "Nhóm chi phí": sáu ô có icon và màu, nhãn theo design: `food` "Ăn uống", `transport` "Di chuyển", `lodging` "Lưu trú", `tickets` "Vé", `shopping` "Mua sắm", `other` "Phát sinh". "Mô tả" (≤100 ký tự, gợi ý "Chi cho việc gì?"). "Ngày chi" mở tấm: "Trước chuyến đi" (phụ "Đặt cọc, mua vé trước") rồi từng ngày của chuyến; mặc định hôm nay nếu nằm trong chuyến, ngược lại ngày đầu chuyến. Chân màn: "Còn thiếu: {số tiền, nhóm chi phí, cách chia}" và nút "Thêm chi tiêu", mờ khi còn thiếu nhưng vẫn bấm được (MASTER §5: bấm thì cuộn tới ô thiếu đầu tiên). Bấm quay lại khi đã nhập ⇒ hộp "Bỏ thay đổi vừa nhập?" với "Ở lại", "Bỏ".
- **FR-T028-5 — Người trả, chia với, cách chia.** Danh sách người lấy từ các khoản đã tải (`paidBy` và `split.parts[]`: `memberId`, `displayName`), giữ thứ tự xuất hiện đầu tiên (xem §11 Q1). Từ 2 người trở lên: dòng "Người trả" (chip từng người, chọn đúng một) và "Chia với" (chip từng người, mặc định chọn hết), thêm dòng cách chia "Chia đều" / "Theo phần" / "Số tiền", phụ "Mỗi người {x}" khi chia đều. Tấm "Cách chia" (phụ là số tiền) có ba chip; Chia đều hiện số tiền từng người; Theo phần có nút trừ, số phần 1 đến 9, nút cộng và số tiền; Số tiền có ô nhập từng người. Dòng dưới tấm: "Còn {x} chưa chia", "Quá {x}", "Đã chia đủ" hoặc "Nhập số tiền của khoản chi trước"; nút "Xong" mờ khi chưa đủ. Số tiền xem trước tính bằng đúng luật phần dư của contract (cộng cho người trả, người trả không chia thì người đầu). Đổi người chia khi đang ở "Số tiền" ⇒ về "Chia đều" (AC-CD-55.3). Bỏ người cuối ⇒ snackbar "Cần ít nhất một người", không bỏ. Dưới 2 người: ẩn cả ba dòng, gửi không có `paidByMemberId` và `split` (máy chủ mặc định người gọi trả, chia đều cho mọi thành viên).
- **FR-T028-6 — Lưu và nối.** "Thêm chi tiêu" gửi `POST …/expenses` qua state, `Idempotency-Key` sinh một lần khi bấm lưu lần đầu và giữ nguyên khi thử lại; đổi dữ liệu nhập thì sinh khoá mới. Thành công: đóng màn, tab cập nhật từ `summary` trong response (không gọi lại `GET …/summary`), danh sách thêm khoản mới; snackbar theo `budgetAlert.crossed`: `null` ⇒ "Đã lưu"; `reached_80` ⇒ "Đã lưu. Đã dùng {usedPercent}% ngân sách"; `exceeded_100` ⇒ "Đã lưu. Vượt ngân sách {−remainingVnd}". Lỗi: giữ nguyên dữ liệu đã nhập, hiện theo §7. `lib/core/di/data_overrides.dart`: `devOverridesWith` và `remoteOverridesWith` cùng gắn `FakeExpenseRepository` (đọc fixture qua `FixtureLoader(rootBundle, …)`) cho `expenseRepositoryProvider`, kèm `// chưa có backend`.

## 4. Giao diện & Trạng thái

Màn: tab Chi tiêu (RD-22, 22b, 22c, 22d, 22e) và màn Thêm chi tiêu kèm tấm Ngày chi, tấm Cách chia (RD-22f, 22g, 22h, 22i). Page `specs/afp-design/app/pages/rd-22-chi-tieu.md`, export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png`. Component theo MASTER: `ExpenseRow`, `Banner`, `MoneyField`, `ChipGroup`, `ListRow`, `NumberStepper`, `BottomSheet`, `Dialog`, `Snackbar`, `Button`, `TextField`, `StateView`, `Mascot`. Khối tổng có thanh tiến độ, lưới sáu nhóm có icon màu và nút nổi "+" chưa có trong MASTER: dựng bằng token sẵn có (màu, cỡ chữ, khoảng cách), không chép mã màu từ export. Icon sáu nhóm: dùng icon Material gần nghĩa với bộ Phosphor của prototype (`fork-knife`, `taxi`, `bed`, `ticket`, `shopping-bag`, `receipt`), màu lấy từ token.

| Mã | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| — | Đang tải | `StateView.loading` (khung xương sau 300 ms, MASTER §6) thay phần khối tổng và danh sách | Không |
| RD-22b | Rỗng, chưa có ngân sách | "Đã chi" và số 0 (0 ở đây là chưa chi gì, contract §2.1 luật 4), nút "Đặt ngân sách"; mascot "Chưa có chi tiêu nào", "Thêm khoản chi đầu tiên nhé." | "+", "Đặt ngân sách" |
| — | Rỗng, đã có ngân sách | Khối tổng đủ thanh; mascot và hai câu như RD-22b | "+" |
| — | Lỗi | `StateView.failure`: "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" gọi lại cả hai GET |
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

Dòng phụ mỗi khoản: có từ 2 người ⇒ "{displayName người trả} trả, chia {số người chia}" (chỉ thêm ", chia {n}" khi có người chia khác người trả); dưới 2 người ⇒ tên nhóm. Mô tả: `description` máy chủ trả (không bao giờ rỗng, contract §3.2).

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/`. Header theo `trip.md` §1.2: `Authorization: Bearer`; POST thêm `Idempotency-Key` (UUIDv7). Mọi số tiền là VND số nguyên. Phiếu này chỉ gọi qua `ExpenseRepository`; bản giả trả đúng shape dưới đây.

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
| `activityId` | UUIDv7 | optional | | Không gửi |
| `limit` | int | optional | 1–100, mặc định 50 | `100` |
| `offset` | int | optional | ≥0 | `0`, tăng theo trang tới đủ `total` |

Response `200` `{ success: true, data: Expense[], pagination: {limit, offset, total} }`, ngày giảm dần rồi lúc ghi giảm dần. `Expense` (§3.2):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khoá dòng |
| `amountVnd` | int | không | Số tiền dòng |
| `category` | enum `food` · `transport` · `lodging` · `tickets` · `shopping` · `other` | không | Icon, màu, nhóm; lạ ⇒ `other` |
| `description` | string | không | Chữ chính của dòng |
| `date` | `YYYY-MM-DD` | không | Nhóm theo ngày |
| `paidBy` | `{memberId, displayName}` | không | Dòng phụ; nguồn danh sách người |
| `split.mode` | enum `equal` · `shares` · `amounts` | không | Giữ cho TASK-046 |
| `split.parts[]` | `{memberId, displayName, amountVnd, shares?}` | không (`shares` chỉ khi `mode = shares`) | Số người chia; nguồn danh sách người |
| `activityId` | UUIDv7 | có (không gắn hoạt động) | Đọc, không hiện ở phiếu này |
| `receiptUrl` | string | có (không có ảnh) | Không đọc (ảnh hoá đơn ngoài phạm vi) |
| `createdBy` | `{accountId, displayName}` | không | Đọc, không hiện |
| `createdAt` | ISO UTC | không | Thứ tự trong ngày |
| `version` | int | không | Giữ cho TASK-046 |

**`POST /expense/trips/{tripId}/expenses`** (§2.3) — `Idempotency-Key` bắt buộc. Body:

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `amountVnd` | int | required | 1 đến 10.000.000.000 | Số đã nhập |
| `category` | enum | required | §3.2 | Nhóm đã chọn |
| `description` | string \| null | optional | ≤100 ký tự | Mô tả, trống ⇒ `null` |
| `date` | `YYYY-MM-DD` | optional | mặc định hôm nay `Asia/Ho_Chi_Minh` | Luôn gửi ngày đã chọn |
| `paidByMemberId` | UUIDv7 | optional | thành viên đang trong chuyến | Khi có từ 2 người |
| `split` | object | optional | `mode` ∈ `equal` · `shares` · `amounts`; `parts[]`: `memberId`, và `shares` (khi `shares`) hoặc `amountVnd` (khi `amounts`) | Khi có từ 2 người |
| `activityId` | UUIDv7 \| null | optional | | Không gửi (§1 ngoài phạm vi) |
| `receiptMediaId` | UUIDv7 \| null | optional | | Không gửi (§1 ngoài phạm vi) |

Response `201` `{ success: true, data: { expense: Expense, summary: ExpenseSummary, budgetAlert: { crossed: "reached_80" | "exceeded_100" | null } } }`.

**Vênh contract ↔ design:** design ghi đuôi "₫", rule 04 và MASTER §8 ghi `1.250.000 đ`; app theo MASTER (`formatVnd`, rule 08 luật 2). Design ghi ngân sách đọc từ `Trip.budgetVnd`; contract đã chốt dùng `spendingBudgetVnd` riêng (CQ-D14) qua `summary.budget`; app theo contract.

## 5b. Data model & Migration

n/a — không lưu cục bộ. Sổ chi của bản giả chỉ nằm trong bộ nhớ của `FakeExpenseRepository`, mất khi tắt app; không thêm package, không migration. Thêm thư mục asset `assets/fixtures/expense/` vào `pubspec.yaml`.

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
- **Bản giả cho mọi chuyến:** chuyến nào mở tab lần đầu cũng nhận một bản chép riêng của fixture (3 người, 6 khoản, ngân sách 5.000.000). Muốn xem RD-22b thì chọn kịch bản `empty`. Dữ liệu giả mất khi tắt app.
- **Fixture trong bản thật:** master plan §2 luật 3 ("`main.dart` không đọc fixture") nhường cho quyết định Sang 22/12 (ledger): `remoteOverrides` tạm trỏ bản giả tới khi có backend.
- **Không log** mô tả, tên người, số tiền (contract §2.2 "Dữ liệu và quyền riêng tư", rule 04).

## 7. Xử lý lỗi

Mã từ `expense.md` §4, `TRIP_NOT_FOUND` theo `trip.md` §4, `TRIP_NOT_EDITOR` theo `itinerary.md` §4, mã chung README §1.3.

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | theo `trip.md` §4 | theo `trip.md` §4 | Tải tab: `StateView.failure` có "Thử lại"; lưu: snackbar `messageVi` |
| `TRIP_NOT_EDITOR` | 403 | theo `itinerary.md` §4 | theo `itinerary.md` §4 | Snackbar `messageVi`, giữ dữ liệu đã nhập |
| `EXPENSE_QUERY_INVALID` | 422 | Bộ lọc chưa hợp lệ. | Invalid filter. | Không xảy ra (app không gửi bộ lọc); gặp thì như lỗi chung có "Thử lại" |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldError) | Khoản chi chưa hợp lệ. | The expense is invalid. | `messageVi` của fieldError dưới ô: `amountVnd` ⇒ Số tiền, `category` ⇒ Nhóm chi phí, `date` ⇒ Ngày chi, `description` ⇒ Mô tả; không khớp ô nào ⇒ snackbar |
| `EXPENSE_SPLIT_NO_PARTICIPANT` | 422 | Cần ít nhất một người. | At least one person is required. | Câu dưới dòng "Chia với" |
| `EXPENSE_SPLIT_AMOUNTS_MISMATCH` | 422 | Tổng chia chưa khớp. Còn thiếu {missingVnd}. | The split doesn't add up. | Câu dưới dòng cách chia, thay `{missingVnd}` bằng `details.missingVnd` đã định dạng (âm ⇒ "Quá {x}") |
| `EXPENSE_MEMBER_INVALID` | 422 | Người này không còn trong chuyến. | This person isn't in the trip. | Câu dưới dòng "Người trả"/"Chia với", người dùng chọn lại |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Không xảy ra (phiếu này không gửi `activityId`) |
| `COMMON_IDEMPOTENCY_*` | theo README §1.3 | theo README | theo README | Snackbar lỗi chung; bấm lưu lại sinh khoá mới |
| 5xx, body lạ | — | — | — | `ServerFailure`: lỗi chung có "Thử lại" (tải) hoặc snackbar (lưu) |
| Mất mạng | — | — | — | `OfflineFailure`: câu mất mạng có "Thử lại" (tải) hoặc snackbar (lưu), giữ dữ liệu |
| 401 | 401 | — | — | Theo luồng phiên hết hạn sẵn có (`ApiClient`); bản giả không phát sinh |

`messageEn` null thì dùng `messageVi` (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái có test; tiền `1.250.000 đ`, không làm tròn; null không hiện 0; không log PII (contract §2.2).
- Accessibility (rule 04): vùng chạm ≥48dp cho sáu ô nhóm, chip người, nút trừ/cộng; chữ 130% ở 360×800 không tràn ở khối tổng và dòng khoản chi; icon nhóm có nhãn cho trình đọc màn hình.
- Bản giả có độ trễ như `FixtureLoader` hiện có, để thấy trạng thái đang tải. Không có mục tiêu thời gian từ PRD cho tab này.
- Không thêm package. Coverage ≥70% toàn hệ (rule 02); logic chia tiền và bản giả ≥85% dòng.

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

## 10. Test Cases

Test mới theo TDD (`test(TASK-045)` đỏ trước `feat(TASK-045)`, trừ khi người quyết treo theo `00-authority` §B). Không có AI nên không cần eval case.

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Parse `summary.json` và `expenses.json` qua DTO + mapper (thêm vào `test/fixtures_contract_test.dart`); thêm một field lạ, `category: "spa"`, `threshold: "weird"`, `budget: null` | Không lỗi; 6 khoản; `category` lạ ⇒ `other`; `threshold` lạ ⇒ `none`; `budget` null giữ null | AC-01 | — |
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
| TC-15 | `data_overrides`: `devOverridesWith`, `remoteOverridesWith` resolve `expenseRepositoryProvider` thành `FakeExpenseRepository` | Đúng | — | — |
| TC-16 | Chữ 130% ở 360×800: tab và màn Thêm chi tiêu | Không tràn | — | — |
| TC-17 | Test cũ `test/itinerary_flow_test.dart` (dòng 290–341: "Đã chi (ước tính)", "Chưa có ngân sách cho chuyến này", "Đã hết ngân sách", "Đã dùng hết ngân sách của chuyến đi.") | Chờ Sang phán Type B (§11 Q2). Chưa phán thì không sửa kỳ vọng; phiếu dừng ở bước nối tab | — | — |

Không có SP nào trong `specs/afp-app/docs/specs/TEST_PLAN.md` phủ Chi tiêu. Đề xuất một SP mới khi duyệt chuỗi: mở chuyến → tab Chi tiêu → thêm khoản chia đều 3 người → thấy khoản và khối tổng đổi; chạm 80% thì có báo. Mã SP do người duyệt cấp (phiếu RD-14 cũng có thể thêm SP cùng lúc).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12, ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`):** dữ liệu giả; tách 4 phiếu; ảnh hoá đơn ngoài phạm vi.

**Câu hỏi cần Sang trả lời khi duyệt:**
- **Q1 (danh sách người, chặn một phần FR-T028-5).** `expense.md` không có endpoint thành viên; danh sách người nằm ở `collab.md` §2.1 (RD-13, phiếu khác). Tạm lấy người từ các khoản đã tải. Cái giá: chuyến có người nhưng chưa có khoản nào thì khoản đầu không chọn được người trả và người chia (máy chủ mặc định chia đều cho mọi thành viên); và app chưa biết ai là "Bạn" nên chip hiện tên, không hiện chữ "Bạn". Đề xuất: giữ cách tạm, đổi nguồn sang `collab.md` §2.1 (có `accountId` để nhận ra "Bạn") khi phiếu RD-13 có provider thành viên dùng chung trong `lib/core/shared/`. Phương án khác: thêm `collab.md` §2.1 vào phiếu này, nhưng phiếu sẽ có 4 endpoint, vượt trần.
- **Q2 (Type B test cũ, chặn bước nối tab).** `test/itinerary_flow_test.dart` dòng 305–306 và 339–340 kiểm chữ của tab rút gọn ("Đã chi (ước tính)", "Chưa có ngân sách cho chuyến này", "Đã hết ngân sách · vượt …", "Đã dùng hết ngân sách của chuyến đi."). Tab mới theo design không còn các chữ này. Hard rule #3: chỉ sửa khi người quyết phán Type B. Đề xuất: Sang phán Type B cho hai test này, thay bằng kỳ vọng theo design ("Đã chi", "Chưa có chi tiêu nào", "Vượt ngân sách …").
- **Q3 (đặt ngân sách).** Nút "Đặt ngân sách" và "Sửa ngân sách" cần `PATCH /trip/trips/{tripId}` với `spendingBudgetVnd` (`trip.md` §2.5), ngoài `expense.md` và ngoài chuỗi này. Đề xuất: phiếu này hiện nút theo design, chạm báo "chưa làm" như lối Ví hiện nay ở `me_screen.dart`; mở phiếu riêng cho tấm ngân sách. Phương án khác: ẩn nút tới khi có phiếu đó (lệch design RD-22b).
- **Q4 (gắn hoạt động).** Lịch trong app (`Trip.days[].stops[]`) chưa mang mã hoạt động của máy chủ, nên `activityId` gửi đi sẽ không hợp lệ khi có backend. Đề xuất: ẩn "Ở đâu" ở phiếu này; làm cùng lúc nối lịch trình với backend (RD-63) và lối vào RD-57h.

- **Q5 (đã chốt 22/12, Sang).** Sóng 3a nhóm Chuyến đi dùng TASK-028 → 044, nên chuỗi Chi tiêu lấy TASK-045 → 048. TASK-040 (RD-54 quét hoá đơn) cũng khai tạo mới phần nền `lib/features/expense/` (domain, DTO, mapper, bản giả, màn Thêm chi tiêu) và sửa `_SpendTab` ở `itinerary_screen.dart`. Sang chốt: **phiếu này sở hữu phần nền expense**; TASK-040 đổi các file đó thành "sửa" và thêm `TASK-045 (blocks)`. Việc sửa TASK-040 thuộc người viết sóng 3a, ghi ở ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`.

**Giả định:**
- **A1** Nhãn sáu nhóm theo design ("Di chuyển", "Lưu trú", "Phát sinh"), khác chữ ở contract §1.3 ("đi lại", "chỗ ở", "khác"). `description` mặc định do máy chủ điền; bản giả điền nhãn design.
- **A2** Ngày gửi cho "Trước chuyến đi" theo §6. Contract không có giá trị riêng cho "trước chuyến đi".
- **A3** Ví dụ §2.1 có `byCategory` cộng 1.700.000, khác `totalSpentVnd` 2.150.000. Bản giả tính lại tổng hợp từ sổ nên số trên màn luôn khớp danh sách; `summary.json` chỉ dùng cho test DTO và lấy `spendingBudgetVnd`.
- **A4** Phiếu theo `Nhóm việc: Must còn lại` như yêu cầu chuỗi, dù FR-CD-54 là Should và FR-CD-55 là Could trong PRD v0.8.
- **A5** Vị trí code: `lib/features/expense/`. `itinerary_screen.dart` chỉ import widget `ExpenseTab` (màn công khai), không chạm data hay state của feature expense. Đây cùng kiểu với `me_screen.dart` dòng 18 import `itinerary_screen.dart` để mở màn. Rule 03 luật 3 cấm import "nội bộ" (data, state); dữ liệu chi tiêu chưa có feature thứ hai đọc nên chưa cần `lib/core/shared/expense/` như tiền lệ `trip_list` của TASK-004 (nơi hai feature cùng đọc danh sách chuyến). Khi RD-57h cần đọc khoản chi theo hoạt động thì chuyển domain, data, state sang `lib/core/shared/expense/`.

## 12. Files to Create/Modify

- `lib/features/expense/domain/expense.dart` — tạo mới
- `lib/features/expense/domain/expense_repository.dart` — tạo mới
- `lib/features/expense/data/dto/expense_dto.dart` — tạo mới
- `lib/features/expense/data/dto/expense_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/features/expense/data/dto/expense_dto.g.dart` — tạo mới (sinh tự động)
- `lib/features/expense/data/expense_mapper.dart` — tạo mới
- `lib/features/expense/data/fake_expense_repository.dart` — tạo mới
- `lib/features/expense/state/expense_controller.dart` — tạo mới (provider repository, controller tab)
- `lib/features/expense/state/expense_form_controller.dart` — tạo mới (nháp khoản chi, còn thiếu, chia xem trước)
- `lib/features/expense/presentation/expense_tab.dart` — tạo mới
- `lib/features/expense/presentation/expense_form_screen.dart` — tạo mới (gồm tấm Ngày chi)
- `lib/features/expense/presentation/split_sheet.dart` — tạo mới
- `assets/fixtures/expense/summary.json` — tạo mới
- `assets/fixtures/expense/expenses.json` — tạo mới
- `pubspec.yaml` — sửa (thêm `assets/fixtures/expense/`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (thay `_SpendTab` bằng `ExpenseTab`)
- `test/features/expense/data/fake_expense_repository_test.dart` — tạo mới
- `test/features/expense/state/expense_form_controller_test.dart` — tạo mới
- `test/features/expense/presentation/expense_tab_test.dart` — tạo mới
- `test/features/expense/presentation/expense_form_screen_test.dart` — tạo mới
- `test/fixtures_contract_test.dart` — sửa (thêm case fixture expense)
- `test/itinerary_flow_test.dart` — sửa (chỉ sau khi Sang phán Type B, §11 Q2)

Tổng 24 file (2 sinh tự động bằng `dart run build_runner build`), đúng trần. Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` (sổ ghi nối tiếp, không tính vào trần). Không có test staging vì backend chưa có module chi tiêu.

**Kết quả `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-045`:**

```
# File TASK-045 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/di/data_overrides.dart → TASK-004 TASK-014 TASK-016 TASK-019 TASK-020 TASK-025 TASK-026 TASK-045
- .claude/skills/_shared/task-collision.sh → TASK-004 TASK-014 TASK-027 TASK-045 TASK-046 TASK-047 TASK-048
- test/fixtures_contract_test.dart → TASK-004 TASK-045 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/domain/expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/data/fake_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- test/itinerary_flow_test.dart → TASK-004 TASK-045
- test/features/expense/state/expense_form_controller_test.dart → TASK-045 TASK-046
- test/features/expense/presentation/expense_tab_test.dart → TASK-045 TASK-047
- test/features/expense/data/fake_expense_repository_test.dart → TASK-045 TASK-046
- pubspec.yaml → TASK-004 TASK-045
- lib/features/itinerary/presentation/itinerary_screen.dart → TASK-004 TASK-045
- lib/features/expense/state/expense_form_controller.dart → TASK-045 TASK-046
- lib/features/expense/presentation/expense_form_screen.dart → TASK-045 TASK-046
- lib/features/expense/domain/expense.dart → TASK-045 TASK-046
- lib/features/expense/data/dto/expense_dto.g.dart → TASK-045 TASK-046
- lib/features/expense/data/dto/expense_dto.freezed.dart → TASK-045 TASK-046
- lib/features/expense/data/dto/expense_dto.dart → TASK-045 TASK-046
```

Dòng `.claude/skills/_shared/task-collision.sh` là tên lệnh trong khối kết quả này, không phải file của phiếu (như TASK-014). Lệnh chạy với `TASKS_DIR` trỏ bản chép của thư mục phiếu cộng 4 phiếu chuỗi này, ngày 22/12.
