# TASK-047: RD-22k Chia tiền — ai đưa ai bao nhiêu, đánh dấu đã đưa (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (3/4) — TASK-045 danh sách, ghi khoản chi, ba cách chia → TASK-046 sửa, xoá → **TASK-047 ai đưa ai, đã đưa** → TASK-048 Ví
**Dependencies**: TASK-045, TASK-046 (blocks) — dùng lại kho chung đã mở rộng, tab và bản giả; xoá khoản chi ở TASK-046 phải làm bảng ai đưa ai tính lại · TASK-029 (blocks, qua TASK-045, nhóm Hoàn thiện) — chủ kho `lib/core/shared/trip_expense/`; phiếu này thêm hàm vào `TripExpenseRepository`, mapper và `FakeTripExpenseRepository` của kho đó (Sang chốt 22/12 lượt 3) · phiếu này chặn TASK-048 (blocks, chiều 047 → 048) — phiếu sau sửa tiếp cùng kho chung, bản giả, tab · TASK-040 (file, nhóm Hoàn thiện) — chỉ cùng `trip_expense.dart`, `fake_trip_expense_repository.dart` (TASK-040 thêm `receiptMediaId`) và `strings.dart`; phiếu này không sửa biểu mẫu Thêm chi tiêu nên không đụng hai file biểu mẫu của TASK-040 · TASK-049, TASK-050, TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy bằng bản giả
**Parallel**: no — `blocks` sau TASK-046. `TASKS_DIR=<thư mục gộp> bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-047` (kết quả nguyên văn cuối §12): `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-049, TASK-050 · `test/fixtures_contract_test.dart` trùng TASK-004 (đã xong), TASK-045, TASK-048 · file kho chung, tab và test trùng TASK-045, TASK-046, TASK-048 (cùng chuỗi, tuần tự). **Nhóm Hoàn thiện (cùng lệnh trên thư mục gộp, bản chép phiếu này đổi nhãn nhóm, 22/12):** `lib/core/shared/trip_expense/domain/trip_expense.dart`, `fake_trip_expense_repository.dart` trùng TASK-029, TASK-040 · `expense_mapper.dart` trùng TASK-029 · `test/fixtures_contract_test.dart` trùng TASK-028 → 032, TASK-034, TASK-037, TASK-038, TASK-039 · `strings.dart` trùng TASK-028 → 034, TASK-040 → 042. Không đụng hai file biểu mẫu của TASK-040. Không sửa `lib/core/di/data_overrides.dart`, `pubspec.yaml` (thư mục `assets/fixtures/expense/` đã khai ở TASK-029)
**Trạng thái**: Từ 31/12/2026 kho và màn Chi tiêu do TASK-226 đến 229 dựng (thay TASK-045, 046): soát lại phụ thuộc và §12 trước khi làm. Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Chuyến đi nhiều người thì sau vài khoản chi ai cũng muốn biết mình còn nợ ai bao nhiêu. Phiếu này thêm màn "Chia tiền": bảng ai đưa ai để cả nhóm huề với ít lần đưa tiền nhất, nút "Đã đưa" để ghi lại một lần đưa tiền (đưa ngoài app), và bỏ đánh dấu khi ghi nhầm. Tab Chi tiêu có thêm dòng mở màn này và hai chip lọc "Tất cả", "Chưa xong".

App **chỉ ghi lại, không chuyển tiền** (R-09.8): không có thanh toán, không có ngân hàng.

**Trong phạm vi**
- Màn "Chia tiền" (RD-22k): từng lần đưa cần làm, "Đã đưa", câu "Ứng dụng chỉ ghi lại, không chuyển tiền.", mục "Từng người" (đã trả, phần chia), mục "Đã đưa" có bỏ đánh dấu.
- Đọc bảng `GET …/settlement`; ghi `POST …/payments`; bỏ ghi `DELETE …/payments/{paymentId}`.
- Snackbar "Đã ghi: {A} đưa {B} {x}" có "Hoàn tác" (bỏ ghi vừa làm).
- Tab Chi tiêu: dòng mở màn Chia tiền và chip "Tất cả" / "Chưa xong" khi có khoản chia với người khác.
- Bản giả tính số dư và ghép người nợ với người nhận theo đúng luật contract, từ sổ chi trong bộ nhớ.

**Ngoài phạm vi**
- Chuyển tiền, mã QR ngân hàng, nhắc nợ: không có trong PRD.
- Câu "Bạn nhận lại {x}", "Bạn còn nợ {x}", "Bạn đã xong phần mình": cần biết người dùng là thành viên nào trong chuyến, contract `expense.md` không cho biết. Xem §11 Q1.
- Thêm người chỉ có tên để chia (`collab.md` §2.5): RD-13.
- Ví: TASK-048.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-CD-55 (dòng 835–845): **AC-CD-55.4** (ghép người nợ nhiều nhất với người được nhận nhiều nhất; đánh dấu đã đưa báo "Đã ghi: A đưa B <số tiền>"). FR-CD-54 mô tả "Chỉ ghi lại, không chuyển tiền". Business rules R-09.8, R-07.1. Priority FR-CD-55 **Could** |
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-55 (dòng 233: "ai đưa ai; đánh dấu đã đưa") |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-09: `RD-22 → "Chia tiền · R-09.8" → RD-22k Ai đưa ai`; bảng quy tắc R-09.8 (dòng 409) |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md`: khung **RD-22k** (Chia tiền, ai đưa ai), RD-22 (dòng "Bạn nhận lại…" và hai chip lọc), bảng Trạng thái dòng "Lọc Chưa xong hết khoản", "Đã đưa", "Không ai nợ ai"; Tiêu chí hiển thị dòng 3, 4 · export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png` · prototype `spikes/design/man-22.js` (`bal22`, `due22`) · `MASTER.md` §5, §6 |
| Contract CONSUME | `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.2 (luật chia tiền, ai đưa ai), §1.3, §2.6, §2.7, §2.8, §3.3, §4, §5 dòng settlement và payments |
| Kiến trúc | `_MASTER-PLAN.md` §2 (luật 5) · rule 03, 04, 08 · kho `lib/core/shared/trip_expense/` (TASK-029, mở rộng ở TASK-045, 046) và feature `lib/features/expense/` (state, presentation) |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` (lượt 3: dùng kho của TASK-029) |
| Chain | TASK-045: nền, danh sách, ghi. TASK-046: sửa, xoá. **TASK-047 (phiếu này): ai đưa ai, đã đưa, bỏ đánh dấu, dòng mở Chia tiền, chip lọc.** TASK-048: Ví |

## 3. Yêu cầu chức năng

- **FR-T047-1 — Model, DTO, fixture.** Domain `Settlement` (`balances`, `transfers`, `allSettled`), `MemberBalance` (`memberId`, `displayName`, `netVnd`), `Transfer` (`fromMemberId`, `toMemberId`, `amountVnd`, `paid`, `paymentId`), `Payment` (`id`, `fromMemberId`, `toMemberId`, `amountVnd`, `createdBy`, `createdAt`). DTO `freezed` đúng §3.3; field lạ bỏ qua. Fixture `assets/fixtures/expense/settlement_trip_b0001.json` chép nguyên ví dụ §2.6, dùng cho test DTO.
- **FR-T047-2 — Bản giả tính bảng.** `TripExpenseRepository` (kho chung) thêm `fetchSettlement`, `recordPayment`, `deletePayment`; `FakeTripExpenseRepository` giữ danh sách lần đưa tiền theo chuyến trong bộ nhớ, cùng sổ chi. Tính theo cách hiểu contract §2.6 luật 3 (§11 A3):
  1. **Số dư ròng** mỗi người = đã trả − phần phải chịu (từ `split.parts[].amountVnd`) + tiền đã đưa − tiền đã nhận (từ mọi lần đưa đã ghi). Đây là `balances[].netVnd`; tổng bằng 0.
  2. **Dòng chưa đưa** (`paid = false`, `paymentId = null`): ghép từ số dư ở bước 1, lặp lấy người âm nhất đưa cho người dương nhất số nhỏ hơn trong hai trị tuyệt đối, tới khi hết; cùng số dư thì mã thành viên nhỏ hơn đứng trước (contract §2.6 luật 2).
  3. **Dòng đã đưa** (`paid = true`): mỗi lần đưa đã ghi thành đúng một dòng, `fromMemberId`, `toMemberId`, `amountVnd` của lần đưa đó và `paymentId` = `Payment.id`. Nối sau các dòng chưa đưa, theo `createdAt` tăng dần.
  4. **Đưa một phần** (vd Minh nợ Lan 150.000, đã ghi Minh đưa Lan 100.000): bảng có dòng chưa đưa Minh → Lan 50.000 và dòng đã đưa Minh → Lan 100.000.
  5. **Đưa thừa sau khi xoá hoặc sửa khoản** (vd đã ghi Minh đưa Lan 150.000, rồi xoá khoản chi): Minh dương 150.000, Lan âm 150.000 ⇒ dòng chưa đưa Lan → Minh 150.000 (khoản phải đưa lại, contract §2.5), dòng đã đưa Minh → Lan 150.000 vẫn nằm ở mục "Đã đưa" và bỏ đánh dấu được.
  6. `allSettled = true` khi mọi `netVnd = 0` (lúc đó chỉ còn dòng đã đưa). Chuyến chưa có khoản **và** chưa có lần đưa nào: mọi `netVnd = 0`, `transfers = []`. Chưa có khoản mà còn lần đưa (xoá hết khoản sau khi đã ghi đưa) thì tính như bước 5: số dư khác 0, có dòng chưa đưa ngược chiều và dòng đã đưa.

  `recordPayment` kiểm hai người khác nhau, số tiền ≥1 (`EXPENSE_PAYMENT_INVALID`), người phải có trong sổ (`EXPENSE_MEMBER_INVALID`); cùng `Idempotency-Key` ⇒ cùng lần đưa. `deletePayment` không thấy ⇒ `404 EXPENSE_PAYMENT_NOT_FOUND`. Xoá khoản chi (TASK-046) không xoá lần đưa tiền.
- **FR-T047-3 — Màn Chia tiền.** `SettlementScreen(tripId)` mở từ tab. Mỗi dòng `transfers` có `paid = false`: ảnh người đưa (chữ cái đầu của tên), mũi tên, ảnh người nhận, "{amountVnd}", "{A} đưa {B}", nút "Đã đưa". Tên lấy từ `balances[].displayName` theo `memberId`. Dưới bảng: câu "Ứng dụng chỉ ghi lại, không chuyển tiền.". Mục "Từng người": mỗi người một dòng "Đã trả {x}", "Phần chia {x}", tính từ danh sách khoản chi đã tải ở tab (tổng `amountVnd` của khoản người đó trả; tổng `parts[].amountVnd` của người đó). Mục "Đã đưa": các dòng `paid = true`, mỗi dòng có nút bỏ đánh dấu. Màn hiện theo dữ liệu thật: không có dòng `paid = false` (`allSettled = true`) ⇒ thay bảng chính bằng "Không ai nợ ai", mục "Đã đưa" vẫn hiện nếu còn dòng `paid = true`. Mục "Từng người" liệt kê người trong `balances`; người chưa trả hoặc chưa có phần thì "Đã trả 0 đ", "Phần chia 0 đ" (0 ở đây là số thật, không phải thiếu dữ liệu).
- **FR-T047-4 — Đánh dấu đã đưa, bỏ đánh dấu.** "Đã đưa" gửi `POST …/payments` với đúng `fromMemberId`, `toMemberId`, `amountVnd` của dòng. **Khoá `Idempotency-Key` gắn theo dòng**: `SettlementController` giữ bảng `(fromMemberId, toMemberId, amountVnd) → khoá`, sinh khoá lần bấm đầu của bộ ba đó. Giữ khoá khi thử lại sau mất mạng, 5xx, `409 COMMON_IDEMPOTENCY_IN_PROGRESS`. Bỏ khoá khi: ghi thành công; `422 COMMON_IDEMPOTENCY_KEY_MISMATCH`; `422 EXPENSE_PAYMENT_INVALID`, `EXPENSE_MEMBER_INVALID` (bảng đọc lại, dòng có thể đã khác); bảng tải lại mà không còn dòng chưa đưa có đúng bộ ba đó (vd cùng hai người nhưng số tiền đổi sau khi sửa khoản chi). Lần bấm sau khi bỏ khoá sinh khoá mới (§7). Thành công: thay bảng bằng `settlement` trả về; snackbar "Đã ghi: {A} đưa {B} {x}" có "Hoàn tác". "Hoàn tác" và nút bỏ đánh dấu ở mục "Đã đưa" cùng gửi `DELETE …/payments/{paymentId}`, thay bảng bằng `settlement` trả về. `DELETE` trả `404` ⇒ coi là đã gỡ, đọc lại `GET …/settlement`. Trong lúc gửi, nút của dòng có vòng chờ, bấm lại không gửi lần hai.
- **FR-T047-5 — Dòng mở Chia tiền và chip lọc ở tab.** Tab hiện một dòng bấm được mở màn Chia tiền khi **một trong ba**: có ít nhất một khoản chia với người khác (`split.parts` có người khác `paidBy`); hoặc `allSettled = false`; hoặc `transfers` còn dòng `paid = true`. Nhờ vậy xoá khoản duy nhất sau khi đã ghi đưa vẫn mở được màn để thấy khoản phải đưa lại và bỏ đánh dấu (AC-09). Hai chip "Tất cả", "Chưa xong" chỉ hiện khi có khoản chia với người khác (chip lọc khoản chi; không có khoản thì không có gì để lọc). Chữ của dòng: `allSettled = true` ⇒ "Không ai nợ ai"; còn lại ⇒ "Chia tiền" (tên màn, xem §11 Q1). Chip "Chưa xong" lọc các khoản chia với người khác khi `allSettled = false`; `allSettled = true` ⇒ không còn khoản nào, hiện "Không còn khoản nào chưa xong" với lối chọn "Tất cả". Tab đọc `GET …/settlement` cùng lúc với tổng hợp và danh sách, và đọc lại sau khi ghi, sửa, xoá khoản chi hoặc quay về từ màn Chia tiền.
- **FR-T047-6 — Trạng thái màn.** Màn Chia tiền đủ đang tải, lỗi có "Thử lại", mất mạng có "Thử lại". Không có trạng thái rỗng riêng: màn hiện theo `Settlement` thật (FR-T047-3). Không có dòng nào cả (`transfers = []`, mọi `netVnd = 0`) ⇒ "Không ai nợ ai"; có dòng chưa đưa dù chuyến không còn khoản chi ⇒ hiện dòng đó như mọi khi. Ghi hoặc bỏ ghi lỗi: snackbar theo §7, bảng giữ nguyên.

## 4. Giao diện & Trạng thái

Màn: "Chia tiền" (RD-22k) và phần thêm vào tab Chi tiêu (RD-22). Page `specs/afp-design/app/pages/rd-22-chi-tieu.md`, export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png`. Component MASTER: `Avatar`, `Members`, `ListRow`, `ChipGroup`, `Button`, `Snackbar`, `StateView`, `Mascot`. Dòng "ai đưa ai" có hai ảnh và mũi tên chưa có trong MASTER: dựng từ `Avatar` + icon mũi tên, token sẵn có.

| Mã | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| — | Đang tải | `StateView.loading` | Không |
| — | Lỗi | "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| — | Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| RD-22k | Còn người nợ | Các dòng ai đưa ai + "Đã đưa"; câu "Ứng dụng chỉ ghi lại, không chuyển tiền."; "Từng người"; "Đã đưa" (nếu có) | "Đã đưa", bỏ đánh dấu |
| — | Không ai nợ ai | "Không ai nợ ai" (page bảng Trạng thái) | Không |
| — | Vừa đánh dấu | Snackbar "Đã ghi: {A} đưa {B} {x}" + "Hoàn tác"; đưa hết thì bảng thành "Không ai nợ ai" và mọi khoản thành đã xong | "Hoàn tác" |
| — | Ghi, bỏ ghi lỗi | Snackbar theo §7 | Bấm lại |
| RD-22 | Tab có khoản chia | Dòng "Chia tiền" hoặc "Không ai nợ ai" mở màn; chip "Tất cả", "Chưa xong" | Chạm dòng, chạm chip |
| — | Lọc "Chưa xong" hết khoản | Mascot "Không còn khoản nào chưa xong" | Chọn "Tất cả" |

Trạng thái đang tải, lỗi, mất mạng của tab giữ như TASK-045 §4; nếu riêng `GET …/settlement` lỗi thì tab vẫn hiện khối tổng và danh sách, chỉ ẩn dòng Chia tiền và chip lọc.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/`, header theo `trip.md` §1.2.

**`GET /expense/trips/{tripId}/settlement`** (§2.6) — không có tham số. Response `200` `{ success: true, data: Settlement }`:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `balances[].memberId` | UUIDv7 | không | Khoá người |
| `balances[].displayName` | string | không | Tên trên dòng, mục "Từng người" |
| `balances[].netVnd` | int | không | Dương được nhận, âm còn nợ; không hiện trực tiếp ở phiếu này |
| `transfers[].fromMemberId` | UUIDv7 | không | Người đưa |
| `transfers[].toMemberId` | UUIDv7 | không | Người nhận |
| `transfers[].amountVnd` | int | không | Số tiền dòng |
| `transfers[].paid` | bool | không | `false` ⇒ bảng chính; `true` ⇒ mục "Đã đưa" |
| `transfers[].paymentId` | UUIDv7 | **có** (chưa ghi) | `DELETE` khi bỏ đánh dấu |
| `allSettled` | bool | không | "Không ai nợ ai", chip "Chưa xong" |

**`POST /expense/trips/{tripId}/payments`** (§2.7) — `Idempotency-Key` bắt buộc. Body:

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `fromMemberId` | UUIDv7 | required | thành viên trong chuyến | `transfers[].fromMemberId` của dòng |
| `toMemberId` | UUIDv7 | required | khác `fromMemberId` | `transfers[].toMemberId` của dòng |
| `amountVnd` | int | required | ≥1 | `transfers[].amountVnd` của dòng |

Response `201` `{ success: true, data: { payment: Payment, settlement: Settlement } }`. `Payment` (§3.3): `id` UUIDv7, `fromMemberId`, `toMemberId`, `amountVnd` int, `createdBy` `{accountId, displayName}`, `createdAt` ISO UTC; app chỉ dùng `id` (để hoàn tác).

**`DELETE /expense/trips/{tripId}/payments/{paymentId}`** (§2.8) — không có body. Response `200` `{ success: true, data: { id: UUIDv7, deletedAt: ISO UTC, settlement: Settlement } }`.

Mục "Từng người" dùng `Expense.paidBy`, `Expense.amountVnd`, `Expense.split.parts[]` đã đọc ở `GET …/expenses` (TASK-045 §5), không gọi thêm endpoint.

## 5b. Data model & Migration

n/a — không lưu cục bộ; lần đưa tiền của bản giả nằm trong bộ nhớ cùng sổ chi (TASK-045 §5b).

## 6. Quy tắc nghiệp vụ & Biên

- **Chỉ ghi lại, không chuyển tiền** (R-09.8, contract đầu file). Câu "Ứng dụng chỉ ghi lại, không chuyển tiền." luôn hiện trên màn.
- **Ít lần đưa tiền nhất:** ghép người nợ nhiều nhất với người được nhận nhiều nhất, lặp tới hết (AC-CD-55.4). App hiện đúng thứ tự `transfers` máy chủ trả, không tự tính lại.
- **Cùng số dư xếp theo mã thành viên tăng dần** để mọi máy thấy giống nhau (contract §1.2).
- **Tổng mọi `netVnd` bằng 0** (contract §2.6 luật 1); bản giả có test giữ luật này.
- **Ai ghi giúp được:** Chủ chuyến và Người sửa ghi "đã đưa" giúp người khác (CQ-D17); không kiểm người bấm có phải người đưa.
- **Đưa một phần:** contract cho phép, nhưng màn chỉ gửi đúng số của dòng (không có ô nhập số tiền khác).
- **Thành viên đã rời** vẫn hiện trong bảng nếu còn nợ hoặc được nhận (contract §1.2).
- **Xoá khoản chi làm đưa thừa:** người nhận có số dư âm và hiện như một khoản phải đưa lại (contract §2.5).
- **Người chỉ có tên** (R-07.1) hiện như mọi người trong bảng.
- **Không log** tên, số tiền ai nợ ai (contract §2.6 "Dữ liệu và quyền riêng tư").

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | theo `trip.md` §4 | theo `trip.md` §4 | Màn: `StateView.failure` có "Thử lại" |
| `TRIP_NOT_EDITOR` | 403 | theo `itinerary.md` §4 | theo `itinerary.md` §4 | Snackbar `messageVi`; bảng giữ nguyên |
| `EXPENSE_PAYMENT_INVALID` | 422 (fieldError) | Lần đưa tiền chưa hợp lệ. | The payment is invalid. | Snackbar `messageVi` (màn không có ô nhập để gắn lỗi), **bỏ khoá** của dòng, đọc lại bảng |
| `EXPENSE_MEMBER_INVALID` | 422 | Người này không còn trong chuyến. | This person isn't in the trip. | Snackbar `messageVi`, **bỏ khoá** của dòng, đọc lại bảng |
| `EXPENSE_PAYMENT_NOT_FOUND` | 404 | Không tìm thấy lần đưa tiền này. | Payment not found. | Bỏ đánh dấu, hoàn tác: coi như đã gỡ, đọc lại `GET …/settlement` (contract "App làm gì: Tải lại §2.6") |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. | Snackbar `messageVi`; **giữ khoá** của dòng, bấm lại gửi cùng khoá |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | Mã chống gửi trùng đã dùng cho yêu cầu khác. | Idempotency-Key was used with a different request. | Snackbar lỗi chung; **bỏ khoá** của dòng, bấm "Đã đưa" lại sinh khoá mới |
| 5xx, body lạ | — | — | — | `ServerFailure`: màn lỗi có "Thử lại" (tải) hoặc snackbar (ghi, bỏ ghi); bấm "Đã đưa" lại **giữ khoá cũ** của dòng, để máy chủ không ghi hai lần nếu lần trước đã tới |
| Mất mạng | — | — | — | `OfflineFailure`: câu mất mạng có "Thử lại" (tải) hoặc snackbar (ghi, bỏ ghi); bấm "Đã đưa" lại **giữ khoá cũ** |

## 8. NFR liên quan

- Rule 04: tiền theo `formatVnd`; không log; vùng chạm nút "Đã đưa", bỏ đánh dấu ≥48dp; ảnh người có nhãn tên cho trình đọc màn hình; chữ 130% ở 360×800 không tràn dòng "{A} đưa {B}".
- Không thêm package. Thuật toán ghép của bản giả ≥85% dòng.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng mở màn Chia tiền THE SYSTEM SHALL đọc bảng ai đưa ai và hiện mỗi lần đưa chưa ghi một dòng "{A} đưa {B}" với số tiền và nút "Đã đưa", theo đúng thứ tự máy chủ trả.
- **AC-02** WHEN bảng được tính THE SYSTEM SHALL ghép người nợ nhiều nhất với người được nhận nhiều nhất cho tới khi hết, cùng số dư thì theo mã thành viên tăng dần (AC-CD-55.4).
- **AC-03** WHEN người dùng bấm "Đã đưa" THE SYSTEM SHALL gửi `POST …/payments` đúng người đưa, người nhận, số tiền của dòng kèm `Idempotency-Key`, rồi báo "Đã ghi: {A} đưa {B} {x}" kèm "Hoàn tác" (AC-CD-55.4).
- **AC-04** WHEN người dùng bấm "Hoàn tác" hoặc bỏ đánh dấu một dòng ở mục "Đã đưa" THE SYSTEM SHALL gửi `DELETE …/payments/{paymentId}` và hiện bảng tính lại.
- **AC-05** WHEN mọi người đã huề THE SYSTEM SHALL hiện "Không ai nợ ai" ở màn Chia tiền và ở dòng mở màn trên tab.
- **AC-06** WHEN tab có khoản chia với người khác, hoặc bảng còn người nợ, hoặc còn lần đưa đã ghi THE SYSTEM SHALL hiện dòng mở màn Chia tiền; WHEN có khoản chia với người khác THE SYSTEM SHALL hiện thêm hai chip "Tất cả", "Chưa xong"; WHEN chọn "Chưa xong" mà không còn khoản nào THE SYSTEM SHALL hiện "Không còn khoản nào chưa xong".
- **AC-07** WHILE đang tải bảng THE SYSTEM SHALL hiện trạng thái đang tải; IF lỗi THEN THE SYSTEM SHALL hiện câu lỗi chung với "Thử lại"; IF mất mạng THEN THE SYSTEM SHALL hiện câu mất mạng với "Thử lại".
- **AC-08** THE SYSTEM SHALL luôn hiện câu "Ứng dụng chỉ ghi lại, không chuyển tiền." trên màn Chia tiền và không có thao tác chuyển tiền nào (R-09.8).
- **AC-09** WHEN đã ghi lần đưa lệch với dòng cần đưa (đưa một phần, hoặc đưa thừa sau khi khoản chi bị xoá, sửa) THE SYSTEM SHALL hiện phần còn phải đưa thành dòng chưa đưa, kể cả chiều ngược lại, và giữ lần đưa đã ghi ở mục "Đã đưa" để bỏ đánh dấu được (contract §2.5, §2.6).

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Parse `settlement_trip_b0001.json` qua DTO + mapper (thêm vào `test/fixtures_contract_test.dart`); thêm field lạ, `paymentId` null | 3 `balances`, 2 `transfers` mỗi dòng 150.000, `allSettled = false`; không lỗi | AC-01 | — |
| TC-02 | Bản giả: sổ chỉ có khoản 450.000 chia đều Lan, Minh, Bà ngoại, Lan trả (ví dụ §2.2) | `netVnd`: Lan 300.000, Minh −150.000, Bà ngoại −150.000; 2 `transfers` Minh → Lan, Bà ngoại → Lan, mỗi dòng 150.000 (khớp mock §5) | AC-02 | — |
| TC-03 | Bản giả: hai người cùng −150.000 | Dòng của mã thành viên nhỏ hơn (`…c0002` Minh) đứng trước | AC-02 | — |
| TC-04 | Bản giả: sổ 6 khoản fixture, chưa ghi lần đưa · rồi ghi một lần đưa | Tổng `netVnd` = 0; số dòng **chưa đưa** (`paid = false`) ≤ số người − 1 (cả hai lần) | AC-02 | — |
| TC-05 | Bản giả: `recordPayment` đúng một dòng rồi `fetchSettlement` (mock §5) | Dòng đó `paid = true`, có `paymentId`; người còn lại vẫn `paid = false` | AC-03 | — |
| TC-06 | Bản giả: hai lần `recordPayment` cùng khoá · `fromMemberId = toMemberId` · `amountVnd = 0` · `deletePayment` hai lần | Một lần đưa · `EXPENSE_PAYMENT_INVALID` × 2 · lần 2 `404 EXPENSE_PAYMENT_NOT_FOUND` | AC-03, AC-04 | — |
| TC-07 | Bản giả: ghi đủ hai dòng | `allSettled = true`, `transfers` chỉ còn dòng `paid = true` | AC-05 | — |
| TC-08 | Widget màn Chia tiền: đang tải, lỗi + Thử lại, mất mạng + Thử lại | Đúng chữ MASTER §6; "Thử lại" gọi lại `fetchSettlement` | AC-07 | SP mới đề xuất (chưa có mã) |
| TC-09 | Widget: sổ một khoản như TC-02 | "Minh đưa Lan", "150.000 đ", nút "Đã đưa" × 2; câu "Ứng dụng chỉ ghi lại, không chuyển tiền."; "Từng người": Lan "Đã trả 450.000 đ", "Phần chia 150.000 đ" | AC-01, AC-08 | SP mới đề xuất |
| TC-10 | Widget: bấm "Đã đưa" dòng Minh → Lan, rồi "Hoàn tác" | Snackbar "Đã ghi: Minh đưa Lan 150.000 đ"; dòng sang mục "Đã đưa"; sau "Hoàn tác" repository nhận `deletePayment` với đúng `paymentId`, dòng về bảng chính | AC-03, AC-04 | SP mới đề xuất |
| TC-11 | Widget: bấm "Đã đưa" gặp `OfflineFailure` | Snackbar mất mạng; bảng giữ nguyên; bấm lại gửi cùng khoá | AC-03 | — |
| TC-12 | Widget: `allSettled = true` | Màn hiện "Không ai nợ ai"; dòng trên tab ghi "Không ai nợ ai" | AC-05 | — |
| TC-13 | Widget tab: có khoản chia · chọn "Chưa xong" khi `allSettled = true` · chuyến chỉ có khoản một người | Dòng "Chia tiền" + hai chip · "Không còn khoản nào chưa xong" · không có dòng, không có chip | AC-06 | — |
| TC-14 | Bản giả: sổ như TC-02, ghi Minh đưa Lan 100.000 (đưa một phần) · sổ như TC-02, ghi Minh đưa Lan 150.000 rồi xoá khoản 450.000 | `transfers` đúng thứ tự: chưa đưa Bà ngoại → Lan 150.000, chưa đưa Minh → Lan 50.000 (Bà ngoại −150.000 âm hơn Minh −50.000 nên đứng trước), rồi đã đưa Minh → Lan 100.000 có `paymentId` · `netVnd` Minh 150.000, Lan −150.000; dòng chưa đưa Lan → Minh 150.000 và dòng đã đưa Minh → Lan 150.000; tổng `netVnd` = 0 | AC-09 | — |
| TC-15 | State `SettlementController` với repository stub ghi khoá (đặt trong `settlement_screen_test.dart`, không thêm file): "Đã đưa" gặp `422 COMMON_IDEMPOTENCY_KEY_MISMATCH` rồi bấm lại · gặp `409 COMMON_IDEMPOTENCY_IN_PROGRESS` rồi bấm lại · gặp `ServerFailure` rồi bấm lại · gặp `422 EXPENSE_PAYMENT_INVALID` rồi bấm lại · gặp `OfflineFailure`, bảng tải lại có Minh → Lan đổi 150.000 thành 200.000, bấm dòng mới | Khoá mới · cùng khoá · cùng khoá · khoá mới · khoá mới (bộ ba khác) | AC-03 | — |
| TC-16 | Widget tab và màn: sổ như TC-02, đã ghi Minh đưa Lan 150.000, xoá khoản 450.000 (khoản duy nhất); mở tab rồi chạm dòng Chia tiền | Tab không còn khoản, không có chip, vẫn có dòng "Chia tiền"; màn có dòng chưa đưa "Lan đưa Minh" 150.000 đ và mục "Đã đưa" có Minh → Lan 150.000 đ với nút bỏ đánh dấu | AC-06, AC-09 | — |

Không có AI nên không cần eval case. Không có SP Chia tiền trong `TEST_PLAN.md`: đề xuất một SP mới (mở Chia tiền → "Đã đưa" → "Hoàn tác" → đưa hết thấy "Không ai nợ ai"), mã do người duyệt cấp.

## 11. Giả định & Câu hỏi mở

- **Q1 (dòng "Bạn…", lệch design).** Design RD-22 ghi dòng "Bạn nhận lại {x}", "Bạn còn nợ {x}", "Bạn đã xong phần mình" hoặc "Không ai nợ ai". Cần biết người dùng là `memberId` nào; `expense.md` không trả, danh sách thành viên có `accountId` nằm ở `collab.md` §2.1 (RD-13). Đề xuất: tạm ghi "Chia tiền" (tên màn) khi còn người nợ, "Không ai nợ ai" khi đã huề; đổi sang câu "Bạn…" khi phiếu RD-13 có provider thành viên. Phương án khác: lấy số dư của mình từ `myNetVnd` ở `GET /expense/wallet` (TASK-048), nhưng thêm endpoint thứ tư cho phiếu này và đọc Ví chỉ để lấy một số. Cần Sang chọn.
- **Q2 (chip "Chưa xong").** Contract không có cờ "đã xong" cho từng khoản chi; prototype đánh dấu từng khoản. Đề xuất: "Chưa xong" = các khoản chia với người khác khi `allSettled = false`; `allSettled = true` thì mọi khoản là đã xong (page bảng Trạng thái: "đưa hết thì mọi khoản thành đã xong"). Cái giá: chưa huề thì "Chưa xong" gồm cả khoản người dùng đã trả đủ phần mình.
- **A1** "Từng người" tính từ danh sách khoản chi đã tải ở tab, vì `balances` chỉ có `netVnd`. Số này không trừ lần đưa tiền (đúng nghĩa "Đã trả", "Phần chia" của design).
- **A2** Ảnh người dùng chữ cái đầu của `displayName`, vì contract không có ảnh đại diện.
- **A3 (cách hiểu contract §2.6 luật 3).** Contract ghi "lần đưa tiền đã ghi được trừ vào số dư trước khi ghép; `paid = true` chỉ ở dòng khớp đúng một lần đã ghi", và mock §5 "`POST …/payments` đúng một dòng rồi `GET …/settlement` ⇒ dòng đó `paid = true`". Phiếu hiểu: dòng chưa đưa ghép từ số dư đã trừ lần đưa; mỗi lần đưa đã ghi thành một dòng `paid = true` riêng mang `paymentId`, nối sau (FR-T047-2 bước 3). Cách hiểu này cho đúng mock §5 (ghi đủ hai dòng thì `allSettled = true` và chỉ còn hai dòng `paid = true`, TC-07) và có `paymentId` để bỏ đánh dấu. Contract không nói thứ tự dòng đã đưa; phiếu chọn `createdAt` tăng dần. Khi có backend, nếu máy chủ trả khác (vd gộp lần đưa vào dòng ghép) thì app vẫn đúng vì chỉ đọc `paid`, `paymentId` và giữ thứ tự máy chủ; cần hỏi lại Backend để chốt vào contract (chưa phải ESCALATION vì không thiếu field).
- **A4 (kho chung).** Theo Sang chốt 22/12 lượt 3, `Settlement`, `Payment` và ba hàm mới nằm ở `lib/core/shared/trip_expense/`, vì bảng tính từ cùng sổ chi trong `FakeTripExpenseRepository`; màn và state ở `lib/features/expense/`.
- Carry từ TASK-045: §11 Q1 (danh sách người), A5 (vị trí code). Carry từ TASK-046: §11 Q2 (Người xem thấy nút "Đã đưa", máy chủ từ chối `403`).

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/settlement.dart` — tạo mới (`Settlement`, `MemberBalance`, `Transfer`, `Payment`)
- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (TASK-029 tạo; `TripExpenseRepository` thêm `fetchSettlement`, `recordPayment`, `deletePayment`)
- `lib/core/shared/trip_expense/data/dto/settlement_dto.dart` — tạo mới
- `lib/core/shared/trip_expense/data/dto/settlement_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/settlement_dto.g.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa (mapper `Settlement`)
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — sửa (số dư, ghép, lần đưa tiền)
- `lib/features/expense/state/settlement_controller.dart` — tạo mới
- `lib/features/expense/state/expense_controller.dart` — sửa (đọc settlement, chip lọc)
- `lib/features/expense/presentation/settlement_screen.dart` — tạo mới
- `lib/features/expense/presentation/expense_tab.dart` — sửa (dòng mở Chia tiền, chip lọc)
- `assets/fixtures/expense/settlement_trip_b0001.json` — tạo mới (ví dụ §2.6, chỉ dùng cho test DTO)
- `lib/core/l10n/strings.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa (thêm case `settlement_trip_b0001.json`)
- `test/core/shared/trip_expense/fake_settlement_test.dart` — tạo mới
- `test/features/expense/presentation/settlement_screen_test.dart` — tạo mới (TC-08 → TC-12, TC-15, TC-16)
- `test/features/expense/presentation/expense_tab_test.dart` — sửa (thêm case dòng và chip)

Tổng 17 file (2 sinh tự động). Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`.

**Kết quả lệnh kiểm va chạm nhóm "Must còn lại" cho TASK-047** (lệnh ở dòng Parallel của header, chạy với `TASKS_DIR` trỏ thư mục gộp) (thư mục gộp: phiếu thật + sóng 3a TASK-028 → 044 + TASK-045 → 050 bản này, 22/12):

```
# File TASK-047 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- test/fixtures_contract_test.dart → TASK-004 TASK-045 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- test/features/expense/presentation/expense_tab_test.dart → TASK-045 TASK-047
```

**Kiểm thêm nhóm Hoàn thiện** (cùng lệnh, nhóm "Hoàn thiện"; thư mục gồm 17 phiếu sóng 3a nhóm Hoàn thiện TASK-028 → 044 và bản chép TASK-045 → 048 đổi nhãn nhóm thành Hoàn thiện để lệnh so được, 22/12):

```
# File TASK-047 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-033 TASK-034 TASK-040 TASK-041 TASK-042 TASK-045 TASK-046 TASK-047 TASK-048
- test/fixtures_contract_test.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-034 TASK-037 TASK-038 TASK-039 TASK-045 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-029 TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- test/features/expense/presentation/expense_tab_test.dart → TASK-045 TASK-047
```
