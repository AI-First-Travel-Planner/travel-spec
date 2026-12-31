# TASK-046: RD-22 Chi tiêu — sửa và xoá khoản chi (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (2/4) — TASK-045 danh sách, ghi khoản chi, ba cách chia → **TASK-046 sửa, xoá** → TASK-047 ai đưa ai, đã đưa → TASK-048 Ví
**Dependencies**: TASK-045 (blocks) — dùng lại phần mở rộng kho chung `lib/core/shared/trip_expense/` (tổng hợp, danh sách, ghi có chia), tab và màn Thêm chi tiêu do TASK-045 dựng · TASK-029 (blocks, qua TASK-045, nhóm Hoàn thiện) — chủ kho chung; phiếu này sửa tiếp `trip_expense.dart`, DTO, mapper, `fake_trip_expense_repository.dart` của TASK-029 (Sang chốt 22/12 lượt 3) · phiếu này chặn TASK-047, TASK-048 (blocks, chiều 046 → 047, 048) — hai phiếu sau sửa tiếp cùng kho chung và tab, làm sau phiếu này · TASK-040 (file, nhóm Hoàn thiện) — điểm đụng thật chỉ là hai file biểu mẫu `lib/features/expense/state/expense_form_controller.dart`, `lib/features/expense/presentation/expense_form_screen.dart` (TASK-045 tạo, TASK-040 thêm ảnh hoá đơn) cùng `trip_expense.dart`, `fake_trip_expense_repository.dart` (TASK-040 thêm `receiptMediaId`); phiếu nào vào sau rebase · TASK-049, TASK-050, TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy bằng bản giả
**Parallel**: no — `blocks` sau TASK-045. `TASKS_DIR=<thư mục gộp> bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-046` (kết quả nguyên văn cuối §12): `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-049, TASK-050 · file kho chung, tab, biểu mẫu và test trùng TASK-045, TASK-047, TASK-048 (cùng chuỗi, tuần tự). **Nhóm Hoàn thiện (cùng lệnh trên thư mục gộp, bản chép phiếu này đổi nhãn nhóm, 22/12):** `lib/core/shared/trip_expense/domain/trip_expense.dart`, `fake_trip_expense_repository.dart` trùng TASK-029, TASK-040 · `expense_mapper.dart` và 3 file `expense_dto*` trùng TASK-029 · `lib/features/expense/state/expense_form_controller.dart`, `lib/features/expense/presentation/expense_form_screen.dart` trùng TASK-040 · `strings.dart` trùng TASK-028 → 034, TASK-040 → 042. Làm sau TASK-029 (qua TASK-045); TASK-040 và phiếu này phiếu nào vào sau thì rebase. Không sửa `lib/core/di/data_overrides.dart`, `pubspec.yaml`, `itinerary_screen.dart`
**Trạng thái**: **Không triển khai.** Thay bằng TASK-227 (Sang chốt 31/12/2026). Bản cũ: Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Sau TASK-045, người dùng ghi được khoản chi nhưng ghi nhầm thì không sửa được. Phiếu này cho chạm một khoản để mở "Sửa chi tiêu" (cùng màn Thêm chi tiêu, điền sẵn), lưu thay đổi, hoặc xoá khoản đó kèm "Hoàn tác" trong 6 giây. Hai người sửa cùng một khoản thì không ghi đè: báo khoản vừa được người khác sửa và cho tải lại.

**Trong phạm vi**
- Chạm một dòng khoản chi ở tab ⇒ màn "Sửa chi tiêu", điền sẵn số tiền, nhóm, mô tả, ngày, người trả, người chia, cách chia (kể cả số phần hoặc số tiền từng người).
- "Lưu" gửi `PATCH …/expenses/{expenseId}` chỉ với field đã đổi và `version`.
- Nút xoá ở góc phải màn Sửa ⇒ xoá, snackbar "Đã xoá khoản chi" có "Hoàn tác" 6 giây (`DELETE …/expenses/{expenseId}`).
- Kho chung (`FakeTripExpenseRepository`): sửa theo `version`, chia lại khi đổi số tiền, `409` khi `version` cũ, xoá, `404` khi xoá lại.

**Ngoài phạm vi**
- Ảnh hoá đơn (thêm, xem, bỏ ảnh): thuộc TASK-040 (RD-54, sửa biểu mẫu của TASK-045); màn Sửa của phiếu này không hiện mục "Hoá đơn".
- Sửa "Ở đâu" (`activityId`): như TASK-045 §11 Q4.
- Ẩn nút sửa, xoá cho Người xem (`viewer`): app chưa có vai trò của người dùng trong chuyến đang mở. Xem §11 Q2.
- Bảng ai đưa ai tính lại sau khi sửa, xoá: TASK-047 (máy chủ tự tính, phiếu này không hiện bảng).

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-CD-54 (dòng 822–833): mô tả "ghi, sửa, xoá khoản chi", AC-CD-54.1 (sửa vẫn bắt buộc số tiền và nhóm), AC-CD-54.2 (sửa làm vượt ngưỡng vẫn báo, không chặn), **AC-CD-54.5** (xoá báo "Đã xoá khoản chi"). FR-CD-55 (dòng 835–845): AC-CD-55.1, 55.2, 55.3 khi sửa cách chia. Priority: FR-CD-54 **Should**, FR-CD-55 **Could** |
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-54 (dòng 232: "ghi, sửa, xoá khoản chi"), F-55 |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md`: màn "Sửa chi tiêu" (nút xoá ở góc phải, nút chính "Lưu"), bảng Trạng thái dòng "Xoá khoản chi" (snackbar "Đã xoá khoản chi", "Hoàn tác" 6 giây), "Bỏ dở", "Đang tải, lỗi, mất mạng … Lưu lỗi thì giữ dữ liệu đã nhập" · export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png` · `MASTER.md` §5 dòng "Xoá một hoạt động, một khoản chi" và "Sửa từ hai máy" |
| Contract CONSUME | `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.2 (sửa theo `version`, CQ-D17), §2.4, §2.5, §3.1, §3.2, §4, §5 dòng "PATCH với version cũ" |
| Kiến trúc | `_MASTER-PLAN.md` §2 (luật 5: dùng chung ở `lib/core/shared/`) · rule 03, 04, 08 · kho `lib/core/shared/trip_expense/` (TASK-029, mở rộng ở TASK-045) và feature `lib/features/expense/` (state, presentation) của TASK-045 |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` (lượt 3: dùng kho của TASK-029) |
| Chain | TASK-045: nền, danh sách, ghi. **TASK-046 (phiếu này): sửa, xoá, hoàn tác, 409.** TASK-047: ai đưa ai. TASK-048: Ví |

## 3. Yêu cầu chức năng

- **FR-T046-1 — Mở Sửa chi tiêu.** Chạm một dòng ở tab ⇒ `ExpenseFormScreen` chế độ sửa: tiêu đề "Sửa chi tiêu", nút chính "Lưu", nút xoá ở góc phải thanh trên. Điền sẵn từ `Expense` đã tải: `amountVnd`, `category`, `description`, `date`, `paidBy`, `split.mode`, `split.parts[]` (`shares` khi `mode = shares`, `amountVnd` khi `mode = amounts`). Mô tả trùng đúng nhãn nhóm (máy chủ tự điền khi ghi) thì ô Mô tả để trống, để đổi nhóm không giữ chữ nhóm cũ.
- **FR-T046-2 — Lưu thay đổi.** "Lưu" mờ khi chưa đổi gì hoặc còn thiếu (như TASK-045). Gửi `PATCH` với `version` và chỉ các field đã khác bản gốc. Đổi người chia, người trả, cách chia hoặc phần từng người ⇒ gửi cả `split` (contract: gửi `split` là thay cả cách chia). Chỉ đổi `amountVnd` mà cách chia là `equal` hoặc `shares` ⇒ không gửi `split`, máy chủ chia lại theo cách cũ; cách chia là `amounts` ⇒ gửi `split` mới, vì máy chủ từ chối nếu không gửi. Ô Mô tả bị xoá trắng ⇒ gửi `description: null`. Thành công: đóng màn, thay dòng trong danh sách bằng `expense` trả về, khối tổng theo `summary`, snackbar theo `budgetAlert.crossed` như TASK-045 FR-T045-6.
- **FR-T046-3 — Xung đột phiên bản.** Nhận `409 EXPENSE_VERSION_CONFLICT`: giữ nguyên phần đang gõ, hiện thanh báo `messageVi` "Khoản chi vừa được người khác sửa." kèm nút "Tải lại". "Tải lại" đọc lại danh sách (§2.2 của TASK-045), lấy bản mới của khoản (dùng `details.currentExpense` nếu có) làm bản gốc mới và `version` mới; phần người dùng đã đổi vẫn giữ trên màn để lưu lại. Không tự gửi lại.
- **FR-T046-4 — Xoá có hoàn tác.** Bấm nút xoá ⇒ đóng màn, dòng biến mất ngay khỏi danh sách, khối tổng trừ số tiền khoản đó ở phía app, snackbar "Đã xoá khoản chi" với "Hoàn tác" trong 6 giây (MASTER §5). Hết 6 giây không hoàn tác ⇒ gửi `DELETE`, cập nhật khối tổng theo `summary` trả về. "Hoàn tác" ⇒ không gửi gì, dòng hiện lại đúng chỗ. Rời tab hoặc đóng chuyến trước khi hết 6 giây ⇒ gửi `DELETE` ngay, đúng một lần (huỷ hẹn giờ, không gửi lại khi hẹn giờ cũ chạy); snackbar đóng theo. Trong 6 giây mà người dùng ghi khoản mới hoặc lưu sửa khoản khác ⇒ gửi `DELETE` đang chờ trước, chờ xong rồi mới gửi `POST`/`PATCH`, để `summary` trả về không còn tính khoản chờ xoá; "Hoàn tác" mất theo (§6). `ExpenseController` giữ hàm `flushPendingDelete()` dùng chung cho ba lối này. Lý do không xoá rồi ghi lại khi hoàn tác: contract không có endpoint khôi phục, ghi lại sẽ đổi `id`, `createdBy`, `createdAt`.
- **FR-T046-5 — Lỗi khi xoá.** `DELETE` trả `404 EXPENSE_NOT_FOUND` ⇒ coi như đã xoá (contract §2.5). Lỗi khác hoặc mất mạng ⇒ dòng hiện lại, snackbar lỗi có "Thử lại" gửi lại `DELETE`.
- **FR-T046-6 — Bản giả.** `TripExpenseRepository` (kho chung) thêm `updateExpense(tripId, expenseId, ExpensePatch)` và `deleteExpense(tripId, expenseId)`; `FakeTripExpenseRepository` cài hai hàm: `version` khác bản đang giữ ⇒ `409` kèm `details.currentExpense`; đổi `amountVnd` không kèm `split` ⇒ chia lại theo cách cũ với `equal`/`shares`, từ chối `EXPENSE_SPLIT_AMOUNTS_MISMATCH` với `amounts`; cùng kiểm tra như `createExpense`; `version` tăng 1; `budgetAlert` tính như khi ghi. `deleteExpense` xoá khỏi sổ, trả `{id, deletedAt, summary}`; xoá lại ⇒ `404 EXPENSE_NOT_FOUND`. Không xoá lần đưa tiền đã ghi (luật §2.5, dùng ở TASK-047). Sửa khoản ghi từ RD-57h không đụng `activityId` (vắng là giữ), nên mục "Chi tiêu" ở RD-57 của TASK-029 vẫn thấy khoản đó.

## 4. Giao diện & Trạng thái

Màn: "Sửa chi tiêu" (cùng `ExpenseFormScreen` của TASK-045) và tab Chi tiêu. Page `specs/afp-design/app/pages/rd-22-chi-tieu.md`, export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png`. Không có mã khung riêng cho màn Sửa trong bảng "Mã khung"; bố cục như RD-22g, đổi tiêu đề và nút theo mục Bố cục của page.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mở sửa | Màn điền sẵn, "Lưu" mờ khi chưa đổi | Sửa ô |
| Còn thiếu | "Còn thiếu: …" như RD-22f, "Lưu" mờ | Điền ô |
| Đang lưu | "Lưu" có vòng chờ, bấm lại không gửi lần hai | Không |
| Lưu xong | Màn đóng; dòng đổi; snackbar "Đã lưu" (hoặc theo ngưỡng) | Không |
| Lưu lỗi, mất mạng | Snackbar theo §7; dữ liệu đã nhập giữ nguyên | Lưu lại |
| Bị người khác sửa (409) | Thanh báo "Khoản chi vừa được người khác sửa." + "Tải lại"; phần đang gõ giữ nguyên | "Tải lại" |
| Bỏ dở | Hộp "Bỏ thay đổi vừa nhập?" | "Ở lại", "Bỏ" |
| Vừa xoá | Dòng biến mất; snackbar "Đã xoá khoản chi" + "Hoàn tác" 6 giây | "Hoàn tác" |
| Xoá lỗi, mất mạng | Dòng hiện lại; snackbar lỗi + "Thử lại" | "Thử lại" |
| Xoá hết khoản | Tab về trạng thái rỗng của TASK-045 ("Chưa có chi tiêu nào") | "+" |

Đang tải, lỗi tải, mất mạng khi mở tab: giữ như TASK-045 §4 (màn Sửa mở từ dữ liệu đã tải, không gọi thêm GET).

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/`, header theo `trip.md` §1.2.

**`PATCH /expense/trips/{tripId}/expenses/{expenseId}`** (§2.4) — header `Content-Type: application/merge-patch+json`. Body: `version` cùng field nào của §2.3 muốn đổi.

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `version` | int | required | đúng `version` đang giữ | Luôn gửi |
| `amountVnd` | int | optional | 1 đến 10.000.000.000 | Khi đổi |
| `category` | enum `food` · `transport` · `lodging` · `tickets` · `shopping` · `other` | optional | | Khi đổi |
| `description` | string \| null | optional | ≤100 ký tự | Khi đổi; xoá trắng ⇒ `null` |
| `date` | `YYYY-MM-DD` | optional | | Khi đổi |
| `paidByMemberId` | UUIDv7 | optional | thành viên đang trong chuyến | Khi đổi |
| `split` | object | optional | như §2.3: `mode`, `parts[]` (`memberId`, `shares` hoặc `amountVnd`); gửi là thay cả cách chia | Theo FR-T046-2 |
| `activityId`, `receiptMediaId` | UUIDv7 \| null | optional | | Không gửi (ngoài phạm vi) |

Response `200` `{ success: true, data: { expense: Expense, summary: ExpenseSummary, budgetAlert: { crossed: "reached_80" | "exceeded_100" | null } } }`; `expense.version` tăng 1. `Expense`, `ExpenseSummary` như TASK-045 §5 (contract §3.1, §3.2).

**`DELETE /expense/trips/{tripId}/expenses/{expenseId}`** (§2.5) — không có body.

Response `200` `{ success: true, data: { id: UUIDv7, deletedAt: ISO UTC, summary: ExpenseSummary } }`.

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | Khớp dòng đã ẩn |
| `deletedAt` | ISO UTC | không | Không hiện |
| `summary` | `ExpenseSummary` | không | Khối tổng |

## 5b. Data model & Migration

n/a — không lưu cục bộ; sổ chi của bản giả nằm trong bộ nhớ của `FakeTripExpenseRepository` (TASK-029, TASK-045 §5b). Việc chờ 6 giây trước khi gửi `DELETE` chỉ giữ trong state, không ghi xuống máy.

## 6. Quy tắc nghiệp vụ & Biên

- **Ai sửa, xoá được:** Chủ chuyến và Người sửa, kể cả khoản người khác ghi (CQ-D17). Người xem bị máy chủ từ chối `403 TRIP_NOT_EDITOR`.
- **Không ghi đè** (contract §1.2, MASTER §5): `409` thì tải lại, không tự gửi lại với `version` mới.
- **Gửi lại cùng thân với `version` cũ ⇒ `409`** (contract §2.4): app không tự thử lại `PATCH`.
- **Đổi số tiền khi chia theo số tiền:** app bắt người dùng chia lại (nút "Lưu" mờ, dòng "Còn {x} chưa chia" như TASK-045), vì máy chủ không tự chia lại cách `amounts`.
- **Hoàn tác 6 giây** (MASTER §5, page RD-22). Trong 6 giây đó khối tổng hiện số đã trừ tạm; nếu `DELETE` lỗi thì cộng lại.
- **Ghi hoặc sửa khác trong 6 giây chờ xoá.** Máy chủ chưa nhận `DELETE` nên `summary` của `POST`/`PATCH` vẫn tính khoản chờ xoá; lấy `summary` đó thì khối tổng cộng lại số đã trừ, và `budgetAlert` có thể báo sai ngưỡng. Chọn: gửi `DELETE` ngay khi có lần ghi mới, chờ xong rồi gửi lần ghi (FR-T046-4). Cái giá: mất "Hoàn tác" sớm hơn 6 giây. Phương án bỏ: tự trừ khoản chờ xoá khỏi `summary` ở app (phải tính lại `usedPercent`, `threshold`, dễ lệch máy chủ). `DELETE` lỗi lúc này ⇒ dòng hiện lại như FR-T046-5, lần ghi vẫn gửi.
- **Rời tab, đóng chuyến trong 6 giây** ⇒ gửi `DELETE` ngay, đúng một lần (FR-T046-4).
- **Xoá không xoá lần đưa tiền đã ghi** (contract §2.5); bảng ai đưa ai tự tính lại ở TASK-047.
- **Gọi `DELETE` lại ⇒ `404` ⇒ coi là đã xoá** (contract §2.5).
- **Đổi người chia khi đang chia theo số tiền ⇒ về chia đều** (AC-CD-55.3), như TASK-045.
- **Không log** mô tả, tên người, số tiền.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `EXPENSE_NOT_FOUND` | 404 | Không tìm thấy khoản chi này. | Expense not found. | `PATCH`: snackbar `messageVi`, đóng màn, đọc lại danh sách. `DELETE`: coi như đã xoá, không báo |
| `EXPENSE_VERSION_CONFLICT` | 409 | Khoản chi vừa được người khác sửa. | The expense was changed by someone else. | Thanh báo + "Tải lại", giữ phần đang gõ (FR-T046-3) |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldError) | Khoản chi chưa hợp lệ. | The expense is invalid. | Câu dưới đúng ô như TASK-045 §7 |
| `EXPENSE_SPLIT_NO_PARTICIPANT` | 422 | Cần ít nhất một người. | At least one person is required. | Câu dưới "Chia với" |
| `EXPENSE_SPLIT_AMOUNTS_MISMATCH` | 422 | Tổng chia chưa khớp. Còn thiếu {missingVnd}. | The split doesn't add up. | Câu dưới dòng cách chia với `details.missingVnd` |
| `EXPENSE_MEMBER_INVALID` | 422 | Người này không còn trong chuyến. | This person isn't in the trip. | Câu dưới "Người trả"/"Chia với" |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Không xảy ra (không gửi `activityId`) |
| `TRIP_NOT_EDITOR` | 403 | theo `itinerary.md` §4 | theo `itinerary.md` §4 | Snackbar `messageVi`; xoá thì dòng hiện lại |
| `COMMON_IDEMPOTENCY_*` | theo README §1.3 | theo README | theo README | Không xảy ra: `PATCH`, `DELETE` không gửi `Idempotency-Key` (contract §2.4, §2.5) |
| 5xx, body lạ | — | — | — | `ServerFailure`: snackbar lỗi chung; xoá thì dòng hiện lại, có "Thử lại" |
| Mất mạng | — | — | — | `OfflineFailure`: snackbar mất mạng; sửa giữ dữ liệu, xoá hiện lại dòng, có "Thử lại" |

## 8. NFR liên quan

- Rule 04: không log PII; tiền theo `formatVnd`; vùng chạm nút xoá ≥48dp, có nhãn cho trình đọc màn hình ("Xoá khoản chi").
- Snackbar "Hoàn tác" giữ đúng 6 giây (MASTER §5).
- Không thêm package. Logic dựng thân `PATCH` (chọn field đã đổi) và bản giả ≥85% dòng.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng chạm một khoản chi ở tab THE SYSTEM SHALL mở "Sửa chi tiêu" điền sẵn số tiền, nhóm, mô tả, ngày, người trả, người chia và cách chia của khoản đó.
- **AC-02** WHEN người dùng bấm "Lưu" THE SYSTEM SHALL gửi `PATCH` có `version` và chỉ các field đã đổi, rồi thay dòng trong danh sách và khối tổng bằng dữ liệu trả về.
- **AC-03** WHEN chỉ số tiền đổi và cách chia là chia đều hoặc theo phần THE SYSTEM SHALL không gửi `split`; WHEN cách chia là theo số tiền THE SYSTEM SHALL bắt người dùng chia lại cho đủ trước khi lưu.
- **AC-04** IF máy chủ trả `409 EXPENSE_VERSION_CONFLICT` THEN THE SYSTEM SHALL báo "Khoản chi vừa được người khác sửa." kèm "Tải lại", giữ phần đang gõ và không tự gửi lại.
- **AC-05** WHEN người dùng xoá một khoản chi THE SYSTEM SHALL bỏ dòng khỏi danh sách và báo "Đã xoá khoản chi" kèm "Hoàn tác" trong 6 giây (AC-CD-54.5).
- **AC-06** WHEN người dùng bấm "Hoàn tác" trong 6 giây THE SYSTEM SHALL hiện lại khoản chi và không gửi `DELETE`; WHEN hết 6 giây THE SYSTEM SHALL gửi `DELETE` và cập nhật khối tổng theo `summary` trả về.
- **AC-07** IF `DELETE` trả `404` THEN THE SYSTEM SHALL coi khoản đã xoá; IF lỗi khác hoặc mất mạng THEN THE SYSTEM SHALL hiện lại dòng và báo lỗi có "Thử lại".
- **AC-08** IF lưu lỗi hoặc mất mạng THEN THE SYSTEM SHALL giữ nguyên dữ liệu đã nhập trên màn Sửa.
- **AC-09** WHEN người dùng rời tab Chi tiêu hoặc đóng chuyến trong 6 giây chờ xoá THE SYSTEM SHALL gửi `DELETE` ngay, đúng một lần, và không gửi lại khi hết 6 giây.
- **AC-10** WHEN người dùng ghi khoản mới hoặc lưu sửa khoản khác trong 6 giây chờ xoá THE SYSTEM SHALL gửi `DELETE` đang chờ trước, rồi mới gửi lần ghi, để khối tổng theo `summary` trả về không còn tính khoản đã xoá.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Bản giả: sửa `amountVnd` 450.000 → 600.000 khoản chia đều 3 người, không gửi `split` | `parts` 200.000 × 3; `version` 1 → 2 | AC-03 | — |
| TC-02 | Bản giả: sửa `amountVnd` khoản `amounts` không gửi `split` | `EXPENSE_SPLIT_AMOUNTS_MISMATCH` | AC-03 | — |
| TC-03 | Bản giả: `PATCH` với `version` cũ (mock §5) | `409 EXPENSE_VERSION_CONFLICT`, `details.currentExpense` là bản đang giữ | AC-04 | — |
| TC-04 | Bản giả: xoá rồi xoá lại · sau xoá đọc tổng hợp | Lần 2 `404 EXPENSE_NOT_FOUND` · `totalSpentVnd` giảm đúng số, `expenseCount` giảm 1 | AC-06, AC-07 | — |
| TC-05 | State dựng thân `PATCH`: đổi mỗi mô tả · xoá trắng mô tả · đổi một người chia | `{version, description}` · `{version, description: null}` · `{version, split}` | AC-02 | — |
| TC-06 | Widget: chạm khoản "Bữa tối Quán Bà Dưỡng" | Màn "Sửa chi tiêu" có 450.000, "Ăn uống", ngày 2027-01-10, Lan trả, chia 3; "Lưu" mờ | AC-01 | SP mới đề xuất |
| TC-07 | Widget: đổi nhóm rồi "Lưu" | Màn đóng; dòng hiện nhóm mới; snackbar "Đã lưu" | AC-02 | SP mới đề xuất |
| TC-08 | Widget: repository giả trả `409` khi lưu, rồi bấm "Tải lại" | Thanh báo đúng chữ; phần đang gõ còn; sau "Tải lại" `version` mới được dùng ở lần lưu sau | AC-04 | — |
| TC-09 | Widget: lưu gặp `OfflineFailure` · `ServerFailure` | Snackbar mất mạng · lỗi chung; dữ liệu đã nhập còn | AC-08 | — |
| TC-10 | Widget: xoá, bấm "Hoàn tác" trong 6 giây · xoá, chờ 6 giây (`tester.pump(Duration(seconds: 6))`) | Không gọi `deleteExpense`, dòng còn · gọi đúng một lần, dòng mất | AC-05, AC-06 | SP mới đề xuất |
| TC-11 | Widget: xoá, hết 6 giây, repository trả `OfflineFailure` · trả `404` | Dòng hiện lại + snackbar có "Thử lại" · dòng mất, không báo lỗi | AC-07 | — |
| TC-12 | Widget: 4 trạng thái của tab (đang tải, rỗng sau khi xoá hết, lỗi, mất mạng) | Như TASK-045 TC-08; xoá khoản cuối thì về "Chưa có chi tiêu nào" | AC-05 | SP mới đề xuất |
| TC-13 | Widget: sửa rồi bấm quay lại | Hộp "Bỏ thay đổi vừa nhập?" | — | — |
| TC-14 | Widget (`expense_edit_test.dart`): xoá một khoản, sau 2 giây rời tab Chi tiêu sang tab khác · xoá, sau 2 giây đóng màn chuyến; rồi `tester.pump(Duration(seconds: 6))` | Cả hai ca: `deleteExpense` gọi ngay lúc rời, đúng một lần; sau 6 giây không gọi thêm | AC-09 | — |
| TC-15 | Widget: fixture mặc định (tổng 2.150.000), xoá khoản 450.000, sau 2 giây mở "+" ghi khoản 100.000 | Repository giả ghi thứ tự gọi `deleteExpense` rồi `add`; khối tổng sau lưu "1.800.000 đ" (theo `summary` của `add`, không còn 450.000); khoản đã xoá không hiện lại | AC-10 | — |

Không có AI nên không cần eval case. Không có SP Chi tiêu trong `TEST_PLAN.md`: dùng chung SP mới đề xuất ở TASK-045 §10, thêm bước sửa và xoá có hoàn tác.

## 11. Giả định & Câu hỏi mở

- **Q1 (cách hoàn tác xoá).** Đề xuất chờ 6 giây rồi mới gửi `DELETE` (FR-T046-4). Cái giá: tắt app ngay trong 6 giây thì khoản chưa bị xoá trên máy chủ. Phương án khác: gửi `DELETE` ngay, "Hoàn tác" ghi lại bằng `POST` (đổi `id`, người ghi, giờ ghi; với chuyến chung là ghi giúp người khác). Cần Sang chọn; mặc định theo đề xuất.
- **Q2 (Người xem).** Design và PRD (FR-CD-54 Actor: NX chỉ xem) muốn Người xem không có nút sửa, xoá. Màn tab mở từ `Trip` trong app, không có `myRole`. Tạm thời mọi người thấy nút; máy chủ từ chối `403`. Vai trò nằm ở `collab.md` §2.1, do **TASK-037** (RD-13) đọc trong feature `trip_collab`; rule 03 luật 3 cấm feature `expense` import `trip_collab`. Đề xuất ẩn nút khi vai trò thành viên được chuyển lên `lib/core/shared/` (cùng việc ở TASK-045 §11 Q1, cấp số khi viết).
- **Q3 (`details.currentExpense`).** Contract nêu tên field nhưng không mô tả shape; giả định đúng shape `Expense` §3.2. Không có thì "Tải lại" đọc lại danh sách.
- **Q4 (vênh chữ 409).** MASTER §5 dòng "Sửa từ hai máy" ghi "vừa được sửa ở thiết bị khác"; `expense.md` §4 `EXPENSE_VERSION_CONFLICT` có `messageVi` "Khoản chi vừa được người khác sửa.". App hiện `messageVi` của máy chủ (rule 04, contract là nguồn), bản giả trả đúng chữ contract. Ghi để người viết MASTER chỉnh cho khớp nếu cần; không chặn phiếu.
- **A1** Màn Sửa không có khung riêng trong bảng "Mã khung" của page; dựa mục Bố cục ("Sửa chi tiêu", có nút xoá ở góc phải, nút chính "Lưu").
- **A2 (kho chung).** Theo Sang chốt 22/12 lượt 3, mọi hàm mới của phiếu này nằm trong `TripExpenseRepository` của `lib/core/shared/trip_expense/`; màn và state ở `lib/features/expense/`. Khoản gắn hoạt động (RD-57h, TASK-029) sửa, xoá được ở tab như mọi khoản; xoá thì mục "Chi tiêu" ở RD-57 cũng mất khoản đó khi đọc lại.
- **A3 (ô Mô tả trùng nhãn nhóm).** FR-T046-1 để trống ô Mô tả khi `description` trùng đúng nhãn nhóm. Cách so dựa vào việc bản giả điền nhãn design ("Di chuyển", "Lưu trú", "Phát sinh", TASK-045 §11 A1). Backend thật có thể điền chữ contract §1.3 ("đi lại", "chỗ ở", "khác"): khi đó ô Mô tả hiện chữ đó, không sai dữ liệu, chỉ chưa để trống. Khi nối backend, so thêm với chữ contract.
- Carry từ TASK-045: §11 Q1 (danh sách người), Q4 (gắn hoạt động), A5 (vị trí code), A6 (hai biểu mẫu).

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (TASK-029 tạo; thêm `ExpensePatch`, `ExpenseDeleted`; `TripExpenseRepository` thêm `updateExpense`, `deleteExpense`)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — sửa (DTO thân `PATCH`, response xoá)
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — sửa
- `lib/features/expense/state/expense_controller.dart` — sửa (sửa dòng, xoá chờ 6 giây, hoàn tác, `flushPendingDelete` khi rời tab, đóng chuyến, ghi mới)
- `lib/features/expense/state/expense_form_controller.dart` — sửa (chế độ sửa, so bản gốc, dựng thân `PATCH`, 409)
- `lib/features/expense/presentation/expense_tab.dart` — sửa (chạm dòng mở Sửa, snackbar hoàn tác, gửi xoá đang chờ khi tab bị huỷ)
- `lib/features/expense/presentation/expense_form_screen.dart` — sửa (tiêu đề, nút xoá, thanh báo 409)
- `lib/core/l10n/strings.dart` — sửa
- `test/core/shared/trip_expense/fake_expense_edit_test.dart` — tạo mới (TC-01 → TC-04)
- `test/features/expense/state/expense_form_controller_test.dart` — sửa (thêm case dựng thân `PATCH`)
- `test/features/expense/presentation/expense_edit_test.dart` — tạo mới

Tổng 14 file (2 sinh tự động). Test bản giả để ở file mới, không sửa test kho chung của TASK-029 và TASK-045. Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`.

**Kết quả lệnh kiểm va chạm nhóm "Must còn lại" cho TASK-046** (lệnh ở dòng Parallel của header, chạy với `TASKS_DIR` trỏ thư mục gộp) (thư mục gộp `review-tasks`: phiếu thật + sóng 3a TASK-028 → 044 + TASK-045 → 050 bản này; chạy lại 22/12 lượt 4 sau khi TASK-048 thêm màn biểu mẫu vào §12):

```
# File TASK-046 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/state/expense_controller.dart → TASK-045 TASK-046 TASK-047
- lib/features/expense/presentation/expense_form_screen.dart → TASK-045 TASK-046 TASK-048
- test/features/expense/state/expense_form_controller_test.dart → TASK-045 TASK-046
- lib/features/expense/state/expense_form_controller.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.g.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart → TASK-045 TASK-046
- lib/core/shared/trip_expense/data/dto/expense_dto.dart → TASK-045 TASK-046
```

**Kiểm thêm nhóm Hoàn thiện** (cùng lệnh, nhóm "Hoàn thiện"; thư mục gồm 17 phiếu sóng 3a nhóm Hoàn thiện TASK-028 → 044 và bản chép TASK-045 → 048 đổi nhãn nhóm thành Hoàn thiện để lệnh so được, 22/12; lượt 4 cập nhật dòng màn biểu mẫu bằng grep §12 các phiếu TASK-028 → 044 — chỉ TASK-040 có file này):

```
# File TASK-046 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-033 TASK-034 TASK-040 TASK-041 TASK-042 TASK-045 TASK-046 TASK-047 TASK-048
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
```
