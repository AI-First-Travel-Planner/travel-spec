# TASK-226: RD-22 Chi tiêu của chuyến, xem tab và ghi khoản chi

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-226-chi-tieu (1/4) — **TASK-226 xem tab, ghi khoản chi** → TASK-227 sửa, xoá, gắn nơi trong lịch → TASK-228 đặt ngân sách, ẩn nút với Người xem → TASK-229 ghi nhanh từ menu nút giữa và nút cộng của lịch
**Dependencies**: `expense-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) — gọi thẳng staging, không dùng bản giả trong `lib/`; ghim `specs/` ở bản có contract này trước khi code · TASK-029 (blocks, đã vào `main`) — kho `lib/core/shared/trip_expense/`, màn Thêm chi tiêu ở RD-57
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: đụng TASK-040 (`lib/core/shared/trip_expense/domain/trip_expense.dart`, `lib/features/expense/presentation/expense_form_screen.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`), TASK-039 (`lib/features/itinerary/presentation/itinerary_screen.dart`), TASK-047, TASK-048 (kho chi tiêu, tab, biểu mẫu); cả bốn chờ backend nên làm sau phiếu này. Cùng chuỗi, làm lần lượt với TASK-227, 228, 229 (thêm `docs/progress/BLOCKERS.md` trùng TASK-228, 229). `lib/core/di/data_overrides.dart` và ba file l10n trùng với mọi phiếu nối API hoặc thêm chữ chưa xong. PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt cách tách, thư mục `expense` ngày 31/12/2026 (journal `2026-12-31-phieu-chi-tieu-rd-22.md`). Thay TASK-045. `/task-review` 31/12/2026: PASS sau ba lượt soát. Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Tab Chi tiêu ở Lịch trình chuyến (RD-63) đang ghi "Sắp có". Phiếu này nối tab với máy chủ: xem tổng đã chi, ngân sách, danh sách khoản chi theo ngày hoặc theo nhóm, và ghi khoản chi mới. Màn Thêm chi tiêu đã có sẵn cho chi tiết hoạt động (RD-57h) nhưng đang ẩn vì chưa có kho thật; phiếu này bật luôn lối đó.

**Trong phạm vi**
- Kho chi tiêu nối máy chủ: tổng hợp, danh sách, ghi khoản chi.
- Tab Chi tiêu với đủ trạng thái, nút "+" mở Thêm chi tiêu.
- Thêm chi tiêu từ tab: số tiền, nhóm, mô tả, ngày chi.
- RD-57: mục "Chi tiêu" và nút ghi khoản chi chạy thật.

**Ngoài phạm vi**
- Sửa, xoá khoản chi, dòng "Ở đâu" khi ghi từ tab: TASK-227.
- Nút "Đặt ngân sách", "Sửa ngân sách", ẩn nút với Người xem: TASK-228.
- Mục "Thêm chi tiêu" ở menu nút giữa, mục "Chi tiêu" ở nút cộng của lịch: TASK-229.
- Người trả, chia tiền, "Bạn nhận lại", lọc "Chưa xong", ảnh hoá đơn, Ví: contract v0.1 chưa có. Không hiện chỗ trống hay nút chờ cho các phần này.
- Chuyến chỉ có trong máy (`_SpendTab` ở `itinerary_screen.dart`): giữ nguyên.
- Chuyến chưa có lịch: RD-63 chưa có hàng tab nên chưa có tab Chi tiêu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-54: AC-CD-54.1, 54.2, 54.4; phần "ghi khoản đầu" của AC-CD-54.3 (phần đặt ngân sách ở TASK-228) · R-09.5, R-09.8 |
| Feature List | F-54 |
| Userflow | UF-09 |
| CR | CR-029 |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` khung RD-22 đến RD-22g, trừ phần chia tiền và hoá đơn · `rd-57-chi-tiet-hoat-dong.md` · export `rd-22-chi-tieu@states.png` |
| Contract | `afp-ecosystem/api-contracts/expense-api.md` v0.1 §2.1, §2.2, §2.3, §3, §4 |
| ADR | ADR-E07 · ADR-AP-01 (thêm thư mục `expense`) |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU): Trưởng nhóm, Người sửa ghi được; Người xem chỉ xem |
| Chain | TASK-227 thêm sửa, xoá trên tab và biểu mẫu này · TASK-228 thêm ngân sách vào khối tổng · TASK-229 mở biểu mẫu này từ hai lối khác |

## 3. Yêu cầu chức năng

- **FR-T226-1 — Kho nối máy chủ.** `TripExpenseRepository` có bản gọi `expense-api` v0.1 và gắn ở mọi bản (dev, staging, prod). Thêm hai hàm đọc tổng hợp và đọc danh sách của chuyến; giữ nguyên `listForActivity`, `add`.
- **FR-T226-2 — Tab Chi tiêu.** Mở tab thì đọc tổng hợp và toàn bộ danh sách, hiện khối tổng và các khoản chi. Thay trạng thái "Sắp có" của riêng tab này, câu phụ lúc rỗng đổi thành câu của design (§4); Kỷ niệm và Ghi chú giữ như cũ.
- **FR-T226-3 — Xem theo ngày hoặc theo nhóm.** Mặc định theo ngày, đổi ở menu ba chấm. Lựa chọn giữ trong lúc tab còn mở.
- **FR-T226-4 — Thêm chi tiêu từ tab.** Nút "+" mở màn Thêm chi tiêu có chọn ngày. Đây cũng là màn RD-57h đang dùng, chuyển sang `lib/features/expense/`: mở từ hoạt động thì ngày và nơi điền sẵn, không đổi được như hiện nay.
- **FR-T226-5 — Sau khi ghi.** Đóng màn, khoản mới vào danh sách, khối tổng theo số máy chủ trả về, báo theo ngưỡng ngân sách.
- **FR-T226-6 — Ghi chi từ hoạt động.** RD-57 của chuyến trên máy chủ hiện mục "Chi tiêu", số đã chi và nút ghi khoản chi.

## 4. Giao diện & Trạng thái

**Tab Chi tiêu (RD-22)**, dưới ảnh bìa và hàng tab:

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung xương thay khối tổng và danh sách | Không |
| Chưa có khoản chi, chưa đặt ngân sách | "Đã chi", số `0 đ`; La Cà, "Chưa có chi tiêu nào", "Thêm khoản chi đầu tiên nhé." | "+" |
| Chưa có khoản chi, đã đặt ngân sách | "Đã chi", `0 đ`, "/ {ngân sách}", thanh trống, "Còn {ngân sách}"; bên dưới là khối La Cà như dòng trên | "+" |
| Có khoản chi, chưa đặt ngân sách | Số đã chi, không có thanh tiến độ và phần "/ ngân sách" | "+", ba chấm |
| Có ngân sách, dưới 80% | "{đã chi}" lớn, "/ {ngân sách}", thanh tiến độ, "Còn {x}" | "+", ba chấm |
| Từ 80%, chuyến chưa kết thúc | Thanh màu cảnh báo, dải "Sắp hết ngân sách, còn {x}" | "+", ba chấm |
| Từ 80%, chuyến đã kết thúc | Như dưới 80% | "+", ba chấm |
| Đúng 100% (`remainingVnd` bằng 0) | Thanh đầy, dải "Đã dùng 100% ngân sách" | "+", ba chấm |
| Vượt ngân sách (`remainingVnd` âm) | Thanh đầy màu lỗi, dải "Vượt ngân sách {x}" | "+", ba chấm |
| Lỗi máy chủ | Khối lỗi chung | "Thử lại" đọc lại cả hai |
| Mất mạng | Khối mất mạng chung | "Thử lại" |
| Chuyến không còn | "Không tìm thấy chuyến đi." như RD-63 | Không |

- **Danh sách theo ngày:** tiêu đề "{ngày} thg {tháng}", hôm nay thêm ", hôm nay"; ngày trước ngày đi gom vào "Trước chuyến đi", nằm cuối. Ngày mới ở trên. Bên phải tiêu đề là tổng của nhóm.
- **Danh sách theo nhóm:** sáu nhóm theo thứ tự Ăn uống, Di chuyển, Lưu trú, Vé, Mua sắm, Phát sinh; nhóm không có khoản thì ẩn.
- **Mỗi khoản:** biểu tượng nhóm, mô tả, dòng phụ, số tiền. Dòng phụ là tên nhóm; tên nơi đã gắn thêm ở TASK-227.
- **Menu ba chấm:** một mục "Xem theo nhóm" hoặc "Xem theo ngày". Chưa có khoản chi thì ẩn nút ba chấm.
- Nút "+" cùng chỗ, cùng kiểu với nút cộng của tab Lịch trình, đọc là "Thêm chi tiêu". Danh sách chừa chỗ cuối để nút không che khoản chi.
- Thân tab nằm trong vùng cuộn chung với ảnh bìa (`SliverFillRemaining` của `day_plan_view.dart`), nên tab là cột thường, không có vùng cuộn riêng. Nút "+" chồng lên lịch ở `itinerary_screen.dart` để đúng chỗ nút cộng, không dùng nút nổi của `Scaffold`.

**Màn Thêm chi tiêu (RD-22f, 22g, 57h):**

| Phần | Hiển thị |
|---|---|
| Số tiền | Ô lớn, tự chèn dấu chấm, đuôi "đ" |
| Nhóm chi phí | Sáu chip có biểu tượng và tên nhóm như màn đang có ở RD-57h; chip đã chọn có viền |
| Mô tả | "Chi cho việc gì?", tối đa 100 ký tự |
| Ngày chi | Mở từ tab: dòng bấm được, mở tấm chọn. Mở từ hoạt động: chỉ đọc |
| Ở đâu | Chỉ hiện khi mở từ hoạt động, chỉ đọc |
| Chân màn | "Còn thiếu: số tiền, nhóm chi phí"; nút "Thêm chi tiêu" mờ khi thiếu nhưng bấm được để hiện lỗi dưới ô |
| Đang lưu | Nút có vòng chờ, các ô khoá; bấm lại không gửi lần hai; nút đóng và nút Back không có tác dụng trong lúc gửi |
| Đóng khi đã nhập | Hộp "Bỏ thay đổi vừa nhập?", "Ở lại", "Bỏ" |
| Lưu lỗi | Dải lỗi trên đầu màn, có "Thử lại"; giữ nguyên phần đã nhập |

**Tấm "Ngày chi":** "Trước chuyến đi" (phụ "Đặt cọc, mua vé trước"), rồi từng ngày của lịch, hôm nay thêm ", hôm nay". Mặc định: hôm nay nếu nằm trong chuyến; chuyến chưa đi thì "Trước chuyến đi"; chuyến đã qua thì ngày cuối.

Màu: biểu tượng của cả sáu nhóm dùng `primaryContainer` và `primary`, vì MASTER chưa có màu riêng từng nhóm (§11 A3). Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Trình đọc màn hình đọc mỗi khoản thành một câu: mô tả, dòng phụ, số tiền; thanh tiến độ đọc "Đã dùng {p}% ngân sách".

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/trips/{tripId}`. Mọi lời gọi có `Authorization: Bearer`. Tiền là số nguyên VND.

**`GET …/summary`** (§2.1), không có tham số. `200`: `{ success, data: ExpenseSummary }`.

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `totalSpentVnd` | integer | — | Số đã chi; `0` là chưa chi |
| `expenseCount` | integer | — | Đối chiếu với số khoản đang giữ (§6 luật 5) |
| `budget` | object | ✔ | `null` thì không có thanh, không hiện 0 |
| `budget.spendingBudgetVnd` | integer | — | "/ {ngân sách}" |
| `budget.usedPercent` | integer | — | Thanh tiến độ, câu báo; có thể trên 100 |
| `budget.remainingVnd` | integer | — | "Còn {x}"; âm thì "Vượt ngân sách {trị tuyệt đối}" |
| `budget.threshold` | `none` · `reached_80` · `exceeded_100` | — | Trạng thái §4; giá trị lạ coi như `none` |

`tripId`, `byDay`, `byCategory` không đọc: app cộng tổng từng nhóm từ danh sách.

**`GET …/expenses`** (§2.2).

| Query | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `activityId` | UUIDv7 | — | Chỉ ở RD-57 |
| `limit` | integer 1–100 | — | `100` |
| `offset` | integer ≥ 0 | — | `0`, tăng tới khi đủ `pagination.total` |
| `date`, `category` | | — | Không gửi |

`200`: `{ success, data: Expense[], pagination: { limit, offset, total } }`, ngày mới trước, cùng ngày thì ghi sau trước.

| `Expense` §3.2 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Khoá dòng |
| `amountVnd` | integer | — | Số tiền |
| `category` | `food` · `transport` · `lodging` · `tickets` · `shopping` · `other` | — | Nhóm, biểu tượng; giá trị lạ coi như `other` |
| `description` | string | — | Dòng chính (§6 luật 2) |
| `date` | `YYYY-MM-DD` | — | Nhóm theo ngày |
| `activityId` | UUIDv7 | ✔ | RD-57 |
| `version` | integer | — | Giữ cho TASK-227 |
| `createdBy`, `createdAt` | | | Không đọc |

**`POST …/expenses`** (§2.3), bắt buộc `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `amountVnd` | integer 1 → 10.000.000.000 | ✔ | Số đã nhập |
| `category` | enum | ✔ | Nhóm đã chọn |
| `description` | string ≤ 100, null | — | Mô tả; trống thì không gửi |
| `date` | `YYYY-MM-DD` | — | Luôn gửi ngày đã chọn |
| `activityId` | UUIDv7, null | — | Chỉ khi mở từ hoạt động |

`201`: `{ expense: Expense, summary: ExpenseSummary, budgetAlert: { crossed: "reached_80" | "exceeded_100" | null } }`.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Không chặn khi vượt ngân sách** (R-09.5). Báo ngưỡng một lần theo `budgetAlert.crossed`: `reached_80` là "Đã lưu. Đã dùng {p}% ngân sách"; `exceeded_100` là "Đã lưu. Vượt ngân sách {x}", đúng 100% thì "Đã lưu. Đã dùng 100% ngân sách" (BUG-021); còn lại "Đã lưu".
2. **Mô tả trống:** app không gửi, máy chủ lưu tên nhóm theo chữ của contract ("Đi lại", "Chỗ ở", "Khác"). Khi `description` đúng bằng tên nhóm của contract thì app hiện tên nhóm theo design ("Di chuyển", "Lưu trú", "Phát sinh") để một màn không có hai cách gọi. Chỉ so với tên của chính nhóm khoản đó, và chỉ đổi lúc hiển thị, ở tab và ở mục "Chi tiêu" của RD-57; domain giữ chữ máy chủ trả. Bản giả trong test cũng trả tên theo contract.
3. **"Trước chuyến đi"** cần một ngày cụ thể để gửi: hôm nay nếu hôm nay trước ngày đi, không thì ngày liền trước ngày đi. Ngày đi, ngày về lấy theo ngày đầu, ngày cuối của lịch đang mở.
4. **Hôm nay** tính theo giờ Việt Nam. "Chuyến đã kết thúc" là ngày cuối của lịch trước hôm nay.
5. **Sau khi ghi**, khoản mới chèn vào đầu ngày của nó, khối tổng lấy `summary` trả về, không gọi lại. Nếu `summary.expenseCount` khác số khoản đang giữ (người khác vừa ghi, hoặc lần gửi trước đã vào máy chủ) thì đọc lại danh sách. Lần đọc lại này lỗi thì giữ danh sách đang có, không chuyển tab sang trạng thái lỗi.
6. **`Idempotency-Key`** sinh khi gửi lần đầu. Trong lúc màn còn mở, app nhớ khoá của từng thân đã gửi: gửi lại đúng thân nào thì dùng lại khoá của thân đó, kể cả khi người dùng đổi rồi đặt lại như cũ; thân chưa gửi bao giờ thì sinh khoá mới.
7. **Lúc mở tab,** tổng hợp và danh sách phải cùng về mới hiện. Một trong hai lỗi thì cả tab ở trạng thái lỗi; "Thử lại" đọc lại cả hai. Danh sách nhiều trang: bỏ khoản trùng `id`, dừng khi đủ `total` hoặc gặp trang rỗng.
8. **Đọc lại khi quay về tab:** rời tab rồi mở lại thì đọc mới, nên khoản ghi từ RD-57 hiện ở tab.
9. **Người xem** thấy nút "+", bấm lưu thì máy chủ từ chối. TASK-228 ẩn nút.
10. **Không ghi log** mô tả, số tiền, mã chuyến.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | theo `trip-api.md` §4 | theo `trip-api.md` §4 | Tab: "Không tìm thấy chuyến đi." Biểu mẫu: dải lỗi, nút "Đóng" |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. | Dải lỗi trên biểu mẫu, nút "Đóng", không có "Thử lại" |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldErrors) | Khoản chi chưa hợp lệ. | The expense is invalid. | `messageVi` của từng lỗi dưới ô tương ứng; lỗi không có ô thì lên dải lỗi |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Dải lỗi với nút "Đóng", chỉ khi mở từ hoạt động |
| `EXPENSE_QUERY_INVALID` | 422 | Bộ lọc chưa hợp lệ. | Invalid filter. | Như lỗi máy chủ; app không gửi bộ lọc sai |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Dải lỗi, "Thử lại" gửi cùng khoá |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Dải lỗi, "Thử lại" gửi khoá mới |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Không xảy ra vì app luôn gửi khoá; gặp thì như lỗi máy chủ |
| Mất mạng | — | — | — | Tab: khối mất mạng. Biểu mẫu: dải lỗi mất mạng, giữ khoá |
| 5xx, thân lạ | — | — | — | Khối lỗi hoặc dải lỗi chung, giữ khoá |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log dữ liệu chi tiêu, không lộ chi tiết lỗi máy chủ.
- Rule 04: đủ bốn trạng thái, tiền `1.250.000 đ`, thiếu ngân sách không hiện 0, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T226-1** WHEN mở tab Chi tiêu của chuyến trên máy chủ THE SYSTEM SHALL đọc tổng hợp và danh sách, hiện khối tổng và các khoản chi theo ngày, ngày mới trước, và không còn hiện "Sắp có".
- **AC-T226-2** WHILE đang tải, IF lỗi máy chủ, IF mất mạng THEN THE SYSTEM SHALL hiện đúng trạng thái ở §4; WHEN bấm "Thử lại" THE SYSTEM SHALL đọc lại cả tổng hợp và danh sách.
- **AC-T226-3** WHEN chuyến chưa có khoản chi THE SYSTEM SHALL hiện "Chưa có chi tiêu nào" và nút "+" (AC-CD-54.3); WHEN chưa đặt ngân sách THE SYSTEM SHALL không hiện thanh tiến độ và không hiện ngân sách bằng 0.
- **AC-T226-4** WHEN tổng chi từ 80% ngân sách mà chuyến chưa kết thúc, đúng 100%, hoặc vượt THE SYSTEM SHALL hiện đúng câu tương ứng ở §4 (AC-CD-54.2).
- **AC-T226-5** WHEN chọn "Xem theo nhóm" THE SYSTEM SHALL xếp khoản chi theo sáu nhóm có tổng từng nhóm; WHEN chọn "Xem theo ngày" THE SYSTEM SHALL xếp lại theo ngày.
- **AC-T226-6** WHEN bấm "Thêm chi tiêu" mà thiếu số tiền hoặc nhóm THE SYSTEM SHALL báo phần còn thiếu và không gửi (AC-CD-54.1).
- **AC-T226-7** WHEN lưu khoản chi hợp lệ từ tab THE SYSTEM SHALL đóng màn, thêm khoản vào danh sách, cập nhật khối tổng theo máy chủ và báo theo §6 luật 1.
- **AC-T226-8** IF lưu lỗi THEN THE SYSTEM SHALL giữ phần đã nhập; WHEN thử lại mà chưa đổi gì THE SYSTEM SHALL gửi cùng `Idempotency-Key`; WHEN gửi nội dung chưa gửi lần nào THE SYSTEM SHALL gửi khoá mới.
- **AC-T226-9** WHEN chọn "Trước chuyến đi" THE SYSTEM SHALL gửi ngày theo §6 luật 3 và xếp khoản đó vào nhóm "Trước chuyến đi".
- **AC-T226-10** WHEN ghi khoản chi từ chi tiết hoạt động THE SYSTEM SHALL gửi mã hoạt động, hiện khoản đó ở mục "Chi tiêu" của RD-57 và ở tab Chi tiêu (AC-CD-54.4).

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC |
|---|---|---|---|
| TC-01 | Kho nối máy chủ, client giả: đọc tổng hợp theo ví dụ §2.1; thêm `threshold` lạ; `budget = null` | 2.150.000, 6 khoản, ngân sách 5.000.000, còn 2.850.000; giá trị lạ thành `none`; `null` giữ `null` | 1, 3 |
| TC-02 | Kho: danh sách 130 khoản | Hai lời gọi `limit=100`, `offset` 0 và 100; đủ 130 khoản, đúng thứ tự máy chủ trả | 1 |
| TC-03 | Kho: `add` từ tab, từ hoạt động | Thân đúng §5: từ tab không có `activityId`, mô tả trống thì không có `description`; có header `Idempotency-Key` | 7, 10 |
| TC-04 | Kho: thân sai hình dạng, 5xx, mất mạng, `TRIP_NOT_EDITOR` | `ServerFailure`, `OfflineFailure`, `ApiFailure` có mã; không ném lỗi ra ngoài | 2, 8 |
| TC-05 | Tab: đang tải, rỗng (chưa đặt và đã đặt ngân sách 5.000.000), lỗi, mất mạng, chuyến không còn; bấm "Thử lại" | Đúng §4, có ngân sách thì "/ 5.000.000 đ" và "Còn 5.000.000 đ"; "Thử lại" gọi lại cả hai hàm | 2, 3 |
| TC-06 | Tab: `usedPercent` 43, 80 (chuyến chưa kết thúc và đã kết thúc), 100, 104; `budget = null` | "Còn 2.850.000 đ"; "Sắp hết ngân sách, còn …" và "Còn …"; "Đã dùng 100% ngân sách"; "Vượt ngân sách …"; không có thanh | 3, 4 |
| TC-07 | Tab: khoản trước ngày đi, trong chuyến, hôm nay; đổi sang xem theo nhóm rồi đổi lại | Tiêu đề, tổng từng nhóm, thứ tự đúng §4; mô tả "Đi lại" hiện "Di chuyển" | 1, 5 |
| TC-08 | "+" → bấm lưu khi trống → nhập 450.000, Ăn uống → lưu | Báo "Còn thiếu: số tiền, nhóm chi phí", không gọi máy chủ; rồi màn đóng, có khoản mới, khối tổng theo `summary`, "Đã lưu" | 6, 7 |
| TC-09 | Lưu với `crossed` là `reached_80`, `exceeded_100` (còn −60.000), `exceeded_100` (còn 0) | "Đã lưu. Đã dùng 82% ngân sách", "Đã lưu. Vượt ngân sách 60.000 đ", "Đã lưu. Đã dùng 100% ngân sách" | 4, 7 |
| TC-10 | Lưu 450.000 gặp mất mạng → "Thử lại"; đổi 500.000 → lưu, lỗi; đặt lại 450.000 → lưu; bấm Back khi đang gửi | Khoá A; khoá A; khoá B; khoá A; màn không đóng; phần đã nhập còn nguyên | 8 |
| TC-11 | Chọn "Trước chuyến đi" khi hôm nay trước ngày đi, và khi chuyến đang đi | Gửi hôm nay; gửi ngày liền trước ngày đi; cả hai nằm ở "Trước chuyến đi" | 9 |
| TC-12 | `summary.expenseCount` lớn hơn số khoản đang giữ sau khi ghi | Danh sách được đọc lại một lần; đọc lại lỗi thì tab vẫn hiện danh sách đang có | 7 |
| TC-13 | RD-57 có kho thật: ghi khoản chi, quay về RD-63, mở tab Chi tiêu | Khoản có ở RD-57 và ở tab; ca RD-57h cũ giữ nguyên kỳ vọng | 10 |
| TC-14 | Chữ 130% ở khung 360dp: tab và biểu mẫu; nhãn đọc của dòng khoản chi, thanh tiến độ | Không tràn; đúng câu ở §4 | 1 |
| TC-15 | Đọc `tripExpenseRepositoryProvider` ở bản dev và bản thật | Là kho nối máy chủ | 1, 10 |

- **Ca cũ đổi theo AC-T226-1:** hai ca "Bốn tab" ở `test/features/itinerary/presentation/itinerary_server_screen_test.dart` đang chờ chữ "Sắp có" ở tab Chi tiêu. Tab này nay có chức năng, nên bỏ tab Chi tiêu khỏi vòng lặp của hai ca và kiểm riêng ở TC-05. Kỳ vọng của Kỷ niệm, Ghi chú giữ nguyên.
- **Ca cũ đổi theo FR-T226-1:** ca "TC-14 · bản dev và bản thật chưa gắn kho chi tiêu" ở `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart` chờ `null`, vì Sang chốt 23/12 chưa gắn tới khi backend có chi tiêu. Điều kiện đó nay đã đủ, nên ca này thành TC-15.
- Thử với staging thật: `test/staging/trip_expense_staging_test.dart` tạo ở TASK-227, gồm cả phần đọc và ghi của phiếu này.
- **Smoke:** SP-71 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1 (Sang chốt 31/12/2026).** Tách bốn phiếu; mã nằm ở `lib/features/expense/`, thêm vào rule 03 và ADR-AP-01. TASK-045 và 046 không triển khai nữa.
- **A2.** Contract v0.1 chưa có người trả và cách chia, nên dòng phụ của khoản chi là tên nhóm, đúng cách design dùng cho người đi một mình. Khi có chia tiền thì đổi ở phiếu riêng.
- **A3.** Design vẽ sáu màu cho sáu nhóm, MASTER chưa có token. Phiếu dùng một màu chung (rule 08 luật 2) và giữ sáu chip đang có thay cho lưới sáu ô; có token thì đổi cả hai cùng lúc.
- **A4.** Câu "Đã dùng 100% ngân sách" không có trong page spec, lấy theo cách BUG-021 đã chốt cho RD-57. PR phiếu này bổ sung vào page spec.
- **A5.** Ngân sách chi tiêu (`spendingBudgetVnd`) khác ngân sách lên lịch (`budgetVnd`) ở RD-31. Trước TASK-228, chuyến nào cũng chưa có ngân sách chi tiêu trừ khi đặt từ chỗ khác; các trạng thái có ngân sách kiểm bằng test.
- **A6.** Màn Thêm chi tiêu nhận sẵn nhóm chi phí đã chọn, không nhận loại hoạt động: phần đổi loại hoạt động sang nhóm ở lại `itinerary`, để `expense` không import `itinerary` (rule 03 luật 3).
- **A7.** Vào `main` thì B-35 chỉ còn Kỷ niệm và Ghi chú.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (tổng hợp, ngân sách, ngưỡng, hai hàm đọc)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — sửa
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa
- `lib/core/shared/trip_expense/data/remote_trip_expense_repository.dart` — tạo mới (gọi thẳng `ApiClient`, như `remote_recap_repository.dart`)
- `lib/core/shared/trip_expense/presentation/expense_inputs.dart` — tạo mới (ô tiền, biểu tượng nhóm; chuyển từ `activity_extras_sheets.dart`)
- `lib/core/di/data_overrides.dart` — sửa (gắn kho thật)
- `lib/features/expense/state/expense_tab_controller.dart` — tạo mới
- `lib/features/expense/presentation/expense_tab.dart` — tạo mới
- `lib/features/expense/presentation/expense_form_screen.dart` — tạo mới (chuyển `AddExpenseScreen` sang, thêm chọn ngày)
- `lib/features/itinerary/presentation/activity_extras_sheets.dart` — sửa (bỏ phần đã chuyển)
- `lib/features/itinerary/presentation/activity_detail_screen.dart` — sửa (mở màn ở chỗ mới, tên nhóm ở mục "Chi tiêu")
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (gắn tab, nút "+")
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_expense_repository.dart` — sửa (hai hàm đọc mới)
- `test/core/shared/trip_expense/remote_trip_expense_repository_test.dart` — tạo mới
- `test/features/expense/expense_tab_test.dart` — tạo mới (tab và luồng ghi từ tab)
- `test/features/itinerary/activity_extras_test.dart` — sửa (đường import, TC-13)
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa (hai ca "Bốn tab")
- `test/core/shared/trip_expense/fake_trip_expense_repository_test.dart` — sửa (TC-15)
- `docs/progress/BLOCKERS.md` — sửa (B-35)

Tổng 24 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
