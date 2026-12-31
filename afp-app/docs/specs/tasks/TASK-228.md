# TASK-228: RD-22 Đặt ngân sách chi tiêu, ẩn nút với Người xem

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-226-chi-tieu (3/4) — TASK-226 xem tab, ghi khoản chi → TASK-227 sửa, xoá, gắn nơi trong lịch → **TASK-228 đặt ngân sách, ẩn nút với Người xem** → TASK-229 ghi nhanh từ menu nút giữa và nút cộng của lịch
**Dependencies**: TASK-227 (blocks) — ẩn lối sửa, xoá mà phiếu đó thêm · `trip-api.md` v0.7 (contract, đã ký, staging nhận `spendingBudgetVnd` từ 31/12/2026) · `collab-api.md` v0.1 §1.2 (contract, đã ký) — quyền theo vai trò
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main` và TASK-045, 046 không triển khai nữa: cùng chuỗi, làm lần lượt với TASK-226, TASK-227 (các file `lib/core/shared/trip_expense/` và `lib/features/expense/` ở §12, `lib/features/itinerary/presentation/itinerary_screen.dart`) và TASK-229 (`lib/features/itinerary/presentation/itinerary_screen.dart`, `docs/progress/BLOCKERS.md`); TASK-040, TASK-047, TASK-048 (kho chi tiêu, tab), TASK-039 (`lib/features/itinerary/presentation/itinerary_screen.dart`) chờ backend nên làm sau. Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt cách tách ngày 31/12/2026 (journal `2026-12-31-phieu-chi-tieu-rd-22.md`). Nhận phần B-09 đang chờ. `/task-review` 31/12/2026: PASS sau ba lượt soát. Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Khối tổng của tab Chi tiêu biết hiện ngân sách và cảnh báo từ TASK-226, nhưng app chưa có chỗ đặt ngân sách. Phiếu này thêm tấm "Ngân sách cả chuyến". Cùng lúc app đọc vai trò của người đang xem để không hiện nút mà máy chủ sẽ từ chối.

**Trong phạm vi**
- Đặt và sửa ngân sách chi tiêu của chuyến.
- Tab Chi tiêu theo vai trò: Trưởng nhóm, Người sửa, Người xem.

**Ngoài phạm vi**
- Ngân sách để lên lịch (`budgetVnd`) ở RD-31: hai số riêng, phiếu này không đụng.
- Bỏ hẳn ngân sách đã đặt: design chưa có lối này (§11 A2).
- Ẩn nút theo vai trò ở RD-57, RD-63, RD-11: đi cùng phần nối "Đi cùng nhau" (RD-13).
- Ngân sách từng nơi trong lịch (RD-57g).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-54: đặt ngân sách, AC-CD-54.2, 54.3; Actor (Trưởng nhóm, Người sửa ghi; Người xem chỉ xem) · R-09.5 |
| Feature List | F-54 |
| Userflow | UF-09 |
| CR | CR-029 · CR-027 (vai trò) |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` khung RD-22b, menu ba chấm, tấm ngân sách · export `rd-22-chi-tieu@states.png` |
| Contract | `afp-ecosystem/api-contracts/trip-api.md` v0.7 §2.4, §2.5, §3.4, §4 · `expense-api.md` v0.1 §2.1 · `collab-api.md` v0.1 §1.2, §3.6 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-226 hiện ngân sách và cảnh báo · TASK-227 thêm lối sửa, xoá mà phiếu này ẩn theo vai trò · TASK-229 thêm hai lối ghi |

## 3. Yêu cầu chức năng

- **FR-T228-1 — Lối đặt ngân sách.** Chưa có ngân sách thì khối tổng có nút "Đặt ngân sách"; menu ba chấm có "Đặt ngân sách" hoặc "Sửa ngân sách".
- **FR-T228-2 — Tấm Ngân sách cả chuyến.** Nhập số tiền, lưu lên chuyến, rồi khối tổng đọc lại theo ngân sách mới.
- **FR-T228-3 — Chuyến vừa bị sửa ở nơi khác.** Giữ số đã nhập, cho tải lại rồi lưu, không tự ghi đè.
- **FR-T228-4 — Theo vai trò.** Trưởng nhóm làm được mọi việc. Người sửa không thấy lối ngân sách. Người xem không thấy nút "+", lối ngân sách và không mở được màn Sửa.

## 4. Giao diện & Trạng thái

**Tab Chi tiêu theo vai trò:**

| | Trưởng nhóm | Người sửa | Người xem | Chưa biết vai trò |
|---|---|---|---|---|
| Nút "+" | Có | Có | Không | Có |
| Bấm một khoản để sửa | Có | Có | Không | Có |
| "Đặt ngân sách", "Sửa ngân sách" | Có | Không | Không | Không |
| "Thêm khoản chi đầu tiên nhé." khi rỗng | Có | Có | Không | Có |
| Xem tổng, ngân sách, đổi cách xem | Có | Có | Có | Có |

- Menu ba chấm hiện khi có ít nhất một mục. Trưởng nhóm luôn thấy; người khác chỉ thấy khi đã có khoản chi, như TASK-226.
- Nút "Đặt ngân sách" nằm dưới số đã chi, kiểu nút phụ, đúng khung RD-22b.

**Tấm "Ngân sách cả chuyến":**

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Chưa có ngân sách | Ô "Số tiền" trống, "Lưu ngân sách" mờ | Nhập |
| Sửa ngân sách | Ô điền sẵn ngay số đang có trên khối tổng; đọc lại chuyến xong mà số khác thì theo số mới nếu người dùng chưa gõ, đã gõ thì giữ; "Lưu ngân sách" mờ tới khi đổi | Nhập |
| Vừa mở, đang đọc lại chuyến | Nhập được, "Lưu ngân sách" mờ tới khi đọc xong; đọc lỗi thì câu lỗi và "Thử lại" | Nhập, "Thử lại" |
| Đang lưu | Nút có vòng chờ, ô khoá | Không |
| Số tiền sai theo máy chủ | Câu lỗi dưới ô | Sửa số |
| Chuyến vừa được sửa ở nơi khác | Câu của máy chủ, nút "Tải lại"; số đã nhập giữ nguyên | "Tải lại" |
| Lỗi, mất mạng | Câu lỗi dưới ô, nút lưu bấm lại được | Lưu lại |
| Xong | Tấm đóng, snackbar "Đã lưu ngân sách" | Không |

Tab không đổi trạng thái đang tải, rỗng, lỗi, mất mạng của TASK-226. Đọc vai trò lỗi thì tab vẫn hiện, theo cột "Chưa biết vai trò".

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn; bàn phím mở không che ô nhập và nút lưu.

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/trip/trips/{tripId}`** (`trip-api.md` §2.4), không có tham số. `200`: `Trip` §3.4, app đọc:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | Gửi khi lưu ngân sách |
| `myRole` | `owner` · `editor` · `viewer` | — | Vai trò; thiếu hoặc lạ thì coi là chưa biết |
| `spendingBudgetVnd` | integer > 0 | ✔ | Số điền sẵn trong tấm; `null` là chưa đặt |

Đọc khi mở tab (lấy vai trò) và đọc lại mỗi lần mở tấm ngân sách (lấy `version`, số đang có), vì từ tab này vẫn vào được Quản lý chuyến đi và sửa chuyến.

**`PATCH /api/app/v1/trip/trips/{tripId}`** (§2.5), `Content-Type: application/merge-patch+json`, không có `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `version` | integer | ✔ | Bản vừa đọc |
| `spendingBudgetVnd` | integer > 0 | — | Số đã nhập |

`200`: `Trip` sau khi sửa, app đọc lại ba field trên. Không gửi field nào khác của chuyến.

**`GET /api/app/v1/expense/trips/{tripId}/summary`** như TASK-226 §5: gọi lại sau khi lưu ngân sách, vì `Trip` không có số đã dùng và ngưỡng.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Hai ngân sách riêng** (CQ-D14): `spendingBudgetVnd` để so với chi tiêu thật, `budgetVnd` để AI lên lịch. Tấm không điền sẵn từ `budgetVnd`, không sửa `budgetVnd`.
2. **Đặt ngân sách không đổi lịch,** không huỷ lượt AI đang chạy (`trip-api.md` §2.5).
3. **Số tiền** từ 1 đ đến 10.000.000.000 đ như khoản chi. Contract chỉ đòi lớn hơn 0, giới hạn trên là của app để ô nhập không tràn. Trống hoặc 0 thì nút lưu mờ.
4. **Ngân sách thấp hơn số đã chi** vẫn lưu được (R-09.5); khối tổng chuyển sang "Vượt ngân sách {x}" ngay sau khi lưu.
5. **Đọc vai trò** cùng lúc mở tab, không chờ nó mới hiện tab. Vai trò có nguồn riêng, tách khỏi tổng hợp và danh sách, để RD-63 dùng được ở TASK-229 mà không phải đọc chi tiêu. Vai trò về sau thì ẩn hoặc hiện nút tại chỗ. Mỗi lần mở tab thì đọc lại; trong lúc đọc và khi đọc lỗi thì giữ vai trò đã biết, chưa từng đọc được mới là chưa biết. Chưa gắn kho chi tiêu (trong test) thì cũng là chưa biết, không ném lỗi.
6. **Xung đột (409):** "Tải lại" đọc lại chuyến, giữ số đang nhập, lần lưu sau gửi `version` mới. Nếu ngân sách trên máy chủ đã đúng bằng số đang nhập thì đóng tấm, báo "Đã lưu ngân sách" và đọc lại tổng hợp như khi lưu xong.
7. **Lưu xong mà đọc lại tổng hợp lỗi:** ngân sách đã lưu, tấm vẫn đóng và báo "Đã lưu ngân sách"; tab chuyển sang trạng thái lỗi có "Thử lại".
8. **Máy chủ vẫn là nơi quyết định quyền.** Nhận `403` thì báo theo §7 rồi đọc lại vai trò.
9. **Không ghi log** số tiền, vai trò, mã chuyến.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_BUDGET_NOT_POSITIVE` | 422 (fieldError của `TRIP_VALIDATION_FAILED`) | Ngân sách phải lớn hơn 0. | Budget must be greater than 0. | Dưới ô số tiền |
| `TRIP_VALIDATION_FAILED` với lỗi ở phần khác của chuyến | 422 (fieldErrors) | theo `trip-api.md` §4 | theo `trip-api.md` §4 | `messageVi` của lỗi đó dưới ô số tiền, vì máy chủ kiểm lại cả chuyến |
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | Trong tấm, nút "Tải lại" (§6 luật 6) |
| `TRIP_NOT_OWNER` | 403 | Chỉ trưởng nhóm làm được việc này. | Only the trip owner can do this. | Đóng tấm, snackbar, đọc lại vai trò |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. | Như TASK-226, 227; thêm đọc lại vai trò |
| `TRIP_NOT_FOUND` | 404 | theo `trip-api.md` §4 | theo `trip-api.md` §4 | Đóng tấm, tab hiện "Không tìm thấy chuyến đi." |
| Mất mạng, 5xx, thân lạ | — | — | — | Câu lỗi chung trong tấm; lưu lại được |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log dữ liệu chi tiêu và vai trò.
- Rule 04: chưa đặt ngân sách không hiện 0, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T228-1** WHEN Trưởng nhóm mở tab Chi tiêu của chuyến chưa đặt ngân sách THE SYSTEM SHALL hiện nút "Đặt ngân sách" và nút "+" (AC-CD-54.3).
- **AC-T228-2** WHEN lưu ngân sách hợp lệ THE SYSTEM SHALL gửi `version` và `spendingBudgetVnd`, đóng tấm, báo "Đã lưu ngân sách" và hiện khối tổng theo ngân sách mới.
- **AC-T228-3** WHEN ngân sách mới thấp hơn số đã chi THE SYSTEM SHALL vẫn lưu và hiện "Vượt ngân sách {x}".
- **AC-T228-4** IF chuyến vừa được sửa ở nơi khác THEN THE SYSTEM SHALL giữ số đã nhập và hiện "Tải lại"; WHEN bấm "Tải lại" THE SYSTEM SHALL đọc lại chuyến và không tự gửi lại.
- **AC-T228-5** WHEN người mở tab là Người sửa THE SYSTEM SHALL không hiện lối đặt ngân sách; WHEN là Người xem THE SYSTEM SHALL không hiện nút "+", lối đặt ngân sách và không mở màn Sửa khi bấm khoản chi.
- **AC-T228-6** IF không đọc được vai trò THEN THE SYSTEM SHALL vẫn hiện tab theo cột "Chưa biết vai trò" ở §4.
- **AC-T228-7** IF lưu lỗi hoặc mất mạng THEN THE SYSTEM SHALL giữ tấm và số đã nhập để lưu lại.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC |
|---|---|---|---|
| TC-01 | Kho: đọc chuyến có `myRole` là `owner`, `viewer`, giá trị lạ, vắng; `spendingBudgetVnd` là `null` | Vai trò đúng, hai trường hợp sau là chưa biết; `null` giữ `null` | 5, 6 |
| TC-02 | Kho: đặt ngân sách 5.000.000 với `version` 3 | Thân chỉ có `version: 3`, `spendingBudgetVnd: 5000000`; đúng kiểu `application/merge-patch+json`; không có `budgetVnd` | 2 |
| TC-03 | Trưởng nhóm, chưa có ngân sách, chưa có khoản chi | Có "Đặt ngân sách", "+", ba chấm; không có thanh tiến độ | 1 |
| TC-04 | Mở tấm: trống, nhập 0, nhập 5.000.000, lưu | Nút mờ, mờ, sáng; tấm đóng, "Đã lưu ngân sách", khối tổng `0 đ`, "/ 5.000.000 đ", "Còn 5.000.000 đ", vẫn có khối "Chưa có chi tiêu nào" | 2 |
| TC-05 | Đã chi 1.560.000, sửa ngân sách từ 3.000.000 xuống 1.500.000 | Ô điền sẵn 3.000.000; sau khi lưu hiện "Vượt ngân sách 60.000 đ" | 3 |
| TC-06 | Lưu gặp 409 → "Tải lại" → lưu; và trường hợp máy chủ đã có đúng số đang nhập | Số đã nhập còn; lần sau gửi `version` mới. Trường hợp sau: tấm đóng, không gửi thêm, khối tổng theo ngân sách mới | 4 |
| TC-07 | Tab với bốn cột vai trò ở §4, có và chưa có khoản chi | Nút, menu, bấm khoản đúng bảng §4 | 1, 5, 6 |
| TC-08 | Đọc vai trò về sau danh sách 2 giây, kết quả là Người xem; rời tab rồi mở lại; mở lại lần nữa mà đọc vai trò lỗi | Tab hiện ngay, vai trò về thì nút "+" ẩn; hai lần sau nút "+" không hiện lại | 5, 6 |
| TC-09 | Lưu gặp mất mạng, 5xx, `TRIP_BUDGET_NOT_POSITIVE`, `TRIP_NOT_OWNER` | Giữ tấm và số ở ba trường hợp đầu; trường hợp cuối đóng tấm, báo, đọc lại vai trò và ẩn lối ngân sách | 5, 7 |
| TC-10 | Lưu được nhưng đọc lại tổng hợp lỗi | "Đã lưu ngân sách", tab có "Thử lại" | 2 |
| TC-11 | Chữ 130% ở khung 360dp, bàn phím mở | Tấm không tràn, thấy ô nhập và nút lưu | 2 |
| TC-12 | Mở tab, vào Quản lý chuyến đi đổi số người, quay lại, mở tấm và lưu; tấm đọc lại chuyến bị lỗi | Gửi `version` mới, không gặp 409; có "Thử lại", chưa lưu được | 2, 7 |
| TC-13 | Staging thật: chuyến do ca test tự tạo, đặt ngân sách, đọc tổng hợp, gửi lại `version` cũ; xong xoá chuyến | `myRole = owner`; `budget.spendingBudgetVnd` đúng số vừa đặt; `409` | 2, 4 |

- **Smoke:** SP-71 trong `TEST_PLAN.md`, phần đặt ngân sách.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1.** Hàm đọc vai trò và đặt ngân sách nằm trong kho `lib/core/shared/trip_expense/`, gọi route của `trip-api`. Kho chuyến dùng chung vẫn coi người dùng là Trưởng nhóm (`trip_summary_mapper.dart`); đổi chỗ đó ảnh hưởng RD-11 và RD-63 nên để cho phần nối RD-13.
- **A2.** Contract nhận `spendingBudgetVnd = null` để bỏ ngân sách, nhưng design chỉ có "Lưu ngân sách". Phiếu không thêm lối bỏ; cần thì đổi page spec trước.
- **A3.** App chưa nhận được lời mời vào chuyến (RD-13 chưa nối), nên hiện mọi người dùng app đều là Trưởng nhóm. Vai trò kiểm bằng test, thử máy thật khi có RD-13.
- **A4.** Vào `main` thì đóng B-09.
- **A5.** PRD FR-CD-54 gộp đặt ngân sách vào phần Trưởng nhóm và Người sửa đều làm được. Contract chỉ cho Trưởng nhóm sửa chuyến (`collab-api.md` §1.2), nên phiếu theo contract và page spec ghi rõ. Muốn Người sửa đặt được thì phải đổi contract.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (vai trò, bản đọc ngân sách, hai hàm mới)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — sửa (ba field của `Trip`)
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa
- `lib/core/shared/trip_expense/state/expense_access_provider.dart` — tạo mới (vai trò của người xem)
- `lib/core/shared/trip_expense/data/remote_trip_expense_repository.dart` — sửa
- `lib/features/expense/state/expense_tab_controller.dart` — sửa
- `lib/features/expense/presentation/expense_tab.dart` — sửa
- `lib/features/expense/presentation/budget_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (nút "+" theo vai trò)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_expense_repository.dart` — sửa
- `test/core/shared/trip_expense/remote_trip_expense_repository_test.dart` — sửa
- `test/features/expense/expense_tab_test.dart` — sửa
- `test/features/expense/budget_sheet_test.dart` — tạo mới
- `test/staging/trip_expense_staging_test.dart` — sửa
- `docs/progress/BLOCKERS.md` — sửa (đóng B-09)

Tổng 20 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
