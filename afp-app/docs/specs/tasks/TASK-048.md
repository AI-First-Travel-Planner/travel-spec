# TASK-048: RD-22l Ví — chi tiêu gom mọi chuyến, mở từ Trang cá nhân (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (4/4) — TASK-045 danh sách, ghi khoản chi, ba cách chia → TASK-046 sửa, xoá → TASK-047 ai đưa ai, đã đưa → **TASK-048 Ví**
**Dependencies**: TASK-045, TASK-046, TASK-047 (blocks) — cùng kho chung đã mở rộng, bản giả và `expense_tab.dart`; chạy cuối chuỗi · TASK-029 (blocks, qua TASK-045, nhóm Hoàn thiện) — chủ kho `lib/core/shared/trip_expense/`; phiếu này thêm `fetchWallet` vào `TripExpenseRepository`, mapper và `FakeTripExpenseRepository` của kho đó (Sang chốt 22/12 lượt 3) · TASK-016 (file) — cùng sửa `lib/features/profile/presentation/me_screen.dart` và `test/me_screen_test.dart`; phiếu này chỉ đổi một callback, rebase sau TASK-016 · TASK-045, TASK-046 (file, trong nhóm) — cùng sửa `lib/features/expense/presentation/expense_form_screen.dart` (phiếu này thêm nhánh `startDate` null cho tấm Ngày chi, Sang chốt 22/12 lượt 4); tuần tự theo chuỗi · TASK-040 (file, nhóm Hoàn thiện) — cùng `trip_expense.dart`, `fake_trip_expense_repository.dart` (TASK-040 thêm `receiptMediaId`), `expense_form_screen.dart` (TASK-040 thêm ảnh hoá đơn) và `strings.dart`; phiếu nào vào sau thì rebase · TASK-049, TASK-050, TASK-012, TASK-015, TASK-025, TASK-026 (file) — cùng `lib/core/l10n/strings.dart`, chỉ thêm chuỗi · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy bằng bản giả
**Parallel**: no — `blocks` sau TASK-047. `TASKS_DIR=<thư mục gộp> bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-048` (kết quả nguyên văn cuối §12): `lib/features/profile/presentation/me_screen.dart`, `test/me_screen_test.dart` trùng TASK-016 · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026, TASK-049, TASK-050 · `test/fixtures_contract_test.dart` trùng TASK-004 (đã xong), TASK-045, TASK-047 · file kho chung và `expense_tab.dart` trùng TASK-045, TASK-046, TASK-047 · `expense_form_screen.dart` trùng TASK-045, TASK-046 (cùng chuỗi, tuần tự). **Nhóm Hoàn thiện (cùng lệnh trên thư mục gộp, bản chép phiếu này đổi nhãn nhóm, 22/12):** `lib/core/shared/trip_expense/domain/trip_expense.dart`, `fake_trip_expense_repository.dart` trùng TASK-029, TASK-040 · `expense_mapper.dart` trùng TASK-029 · `test/fixtures_contract_test.dart` trùng TASK-028 → 032, TASK-034, TASK-037, TASK-038, TASK-039 · `strings.dart` trùng TASK-028 → 034, TASK-040 → 042 · `expense_form_screen.dart` trùng TASK-040 (grep §12 các phiếu TASK-028 → 044, 22/12). `me_screen.dart` không trùng phiếu nào nhóm Hoàn thiện; không sửa `expense_form_controller.dart`. Không sửa `lib/core/di/data_overrides.dart`, `pubspec.yaml`
**Trạng thái**: Từ 31/12/2026 kho và màn Chi tiêu do TASK-226 đến 229 dựng (thay TASK-045, 046): soát lại phụ thuộc và §12 trước khi làm. Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Nút "Ví" ở Trang cá nhân hiện chỉ báo "màn chưa xây". Phiếu này dựng màn Ví: gom chi tiêu của mọi chuyến người dùng là thành viên, mỗi chuyến một thẻ, chuyến mới nhất đứng đầu; bấm một chuyến mở chi tiêu của chuyến đó. Ví mở từ Trang cá nhân (RD-36) và từ mục menu "Chi tiêu các chuyến" của tab Chi tiêu.

**Trong phạm vi**
- Màn Ví (RD-22l): khối "Đã chi trong {n} chuyến", tổng, "Phần của bạn {x}" khi khác tổng; mỗi chuyến một thẻ (ảnh, tên, khoảng ngày, đã chi, "Phần của bạn {x}"); trạng thái rỗng "Chưa có chi tiêu", "Khoản chi của mọi chuyến đi sẽ gom ở đây.".
- Đọc `GET /expense/wallet`.
- Lối vào: nút Ví ở `me_screen.dart` và mục menu "Chi tiêu các chuyến" của tab Chi tiêu.
- Bấm một thẻ mở chi tiêu của chuyến đó (tab Chi tiêu của TASK-045 trong một màn có tên chuyến).
- Chuyến có `startDate` null (Sang chốt 22/12 lượt 4: phiếu này tự xử lý): tấm Ngày chi của màn Thêm chi tiêu chỉ có "hôm nay"; tab không có nhóm "Trước chuyến đi".
- Nút "+" ở Ví: từ 2 chuyến hỏi "Chi cho chuyến nào?" rồi mở Thêm chi tiêu của chuyến đã chọn; 1 chuyến thì mở thẳng.

**Ngoài phạm vi**
- Nút Ví ở Chuyến đi của tôi (RD-11, `trips_screen.dart`): design có lối này nhưng đụng file của TASK-018, TASK-019; làm ở phiếu sau. Xem §11 Q3.
- "/ {ngân sách}" và thanh tiến độ trên thẻ chuyến: `WalletTrip` không có ngân sách. Xem §11 Q1.
- Lọc `scope = mine`: design không có công tắc; app dùng mặc định `all`.
- Đổi tiền hiển thị sang ngoại tệ (FR-TK-11, `account.md` §2.17).

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| PRD | `docs/rd-spec/PRD.md` FR-CD-56 (dòng 847–852): **AC-CD-56.1** (gom chi tiêu mọi chuyến mình là thành viên; rỗng ghi "Chưa có chi tiêu" và "Khoản chi của mọi chuyến đi sẽ gom ở đây."). Priority **Could** |
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-56 (dòng 234: "EU-22: 22l · EU-36"), SCR-EU-36 (dòng 70: "Trang cá nhân, lối vào Cài đặt và Ví") |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md`: khung **RD-22l** (Ví, chi tiêu các chuyến), mục Bố cục "Màn Ví", menu ba chấm "Chi tiêu các chuyến", Đi vào và đi ra (Ví từ RD-11, RD-36, menu tab; bấm một chuyến mở tab Chi tiêu của chuyến đó), bảng Trạng thái dòng "Ví rỗng", Tiêu chí hiển thị dòng 5 (chuyến mới nhất đứng đầu) · `specs/afp-design/app/pages/rd-36-trang-ca-nhan.md` dòng 15, 18 (nút "Ví" thuộc RD-22) · export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png` · `MASTER.md` `TripCard`, §6 |
| Contract CONSUME | `docs/rd-spec/api-contracts/expense.md` v0.1-draft §1.4 dòng Ví, §2.9, §3.4, §4, §5 dòng "GET /expense/wallet người dùng mới" |
| Kiến trúc | `_MASTER-PLAN.md` §2 (luật 5) · rule 03, 04, 08 · kho `lib/core/shared/trip_expense/` (TASK-029, mở rộng ở TASK-045 → 047) và feature `lib/features/expense/` (state, presentation) |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` (lượt 3: dùng kho của TASK-029) |
| Chain | TASK-045: nền, danh sách, ghi. TASK-046: sửa, xoá. TASK-047: ai đưa ai. **TASK-048 (phiếu này): Ví, lối vào từ RD-36 và menu tab** |

## 3. Yêu cầu chức năng

- **FR-T048-1 — Model, DTO, fixture.** Domain `WalletTrip` (`tripId`, `title`, `startDate`, `endDate`, `totalSpentVnd`, `myPaidVnd`, `myShareVnd`, `myNetVnd`, `expenseCount`). DTO `freezed` đúng §3.4; `endDate` (và `startDate`, xem §11 Q2) null giữ null; field lạ bỏ qua. Fixture `assets/fixtures/expense/wallet.json` chép nguyên ví dụ §2.9.
- **FR-T048-2 — Bản giả.** `TripExpenseRepository` (kho chung) thêm `fetchWallet({limit, offset})`; `FakeTripExpenseRepository` đọc `wallet.json`. Chuyến trong `wallet.json` mà kho đã có sổ (chuyến `…0b0001`, nạp từ fixture lần đầu chạm như TASK-029) thì tính lại `totalSpentVnd`, `expenseCount` từ sổ; nếu sổ chưa nạp thì nạp trước khi trả để số khớp tab. Các field `my*` giữ như fixture (bản giả không biết người gọi là ai, xem TASK-045 §11 Q1). Chuyến có `expenseCount = 0` không có dòng (contract §2.9 luật 3). **Chuyến tạo trong app không hiện ở Ví của bản giả**, kể cả khi đã có khoản chi trong sổ: bản giả không có tên, ngày, phần của người gọi cho chuyến cục bộ; máy chủ thật trả đủ (§11 Q5). `MockScenario.empty` ⇒ `data = []` (mock §5 "người dùng mới"); `error`, `offline` ⇒ `Failure`.
- **FR-T048-3 — Màn Ví.** `WalletScreen` gọi theo trang `limit=50` tới đủ `pagination.total`, giữ thứ tự máy chủ (mới nhất trước). Khối đầu: "Đã chi trong {n} chuyến" với `n` = số chuyến; số lớn = tổng `totalSpentVnd`; dòng "Phần của bạn {tổng myShareVnd}" chỉ khi khác tổng. Mỗi thẻ: ảnh bìa, `title`, khoảng ngày `startDate`–`endDate` (`endDate` null ⇒ chỉ ngày đi; cả hai null ⇒ "chưa xác định"), "{totalSpentVnd}", "Phần của bạn {myShareVnd}". Ảnh bìa: ảnh điểm đến đóng gói theo tên đầu của `title` (`DestinationCatalog.coverFor`), không khớp thì ô icon ghim như `TripCard` hiện có.
- **FR-T048-4 — Mở chi tiêu một chuyến.** Bấm thẻ ⇒ `ExpenseTripScreen(tripId, title, startDate, endDate)`: thanh trên có tên chuyến, thân là `ExpenseTab` của TASK-045. Quay lại ⇒ Ví đọc lại `fetchWallet` để số khớp sau khi ghi, sửa, xoá.
- **FR-T048-5 — Nút "+".** Ví có từ 2 chuyến ⇒ tấm "Chi cho chuyến nào?" liệt kê các chuyến theo thứ tự Ví; chọn một ⇒ mở màn Thêm chi tiêu (`ExpenseFormScreen` của TASK-045) của chuyến đó với `tripId`, `startDate`, `endDate` của `WalletTrip`. Đúng 1 chuyến ⇒ mở thẳng. Ví rỗng ⇒ không có nút "+" (không có chuyến để ghi). Biên:
  - **Danh sách người:** Ví chưa đọc khoản chi của chuyến (contract §2.9), mà biểu mẫu lấy người từ state `ExpenseController(tripId)` (TASK-045 FR-T045-5). Nên Ví gọi controller đó đọc trang khoản chi của chuyến **trước khi** mở biểu mẫu: nút "+" (hoặc dòng chuyến trong tấm) có vòng chờ, bấm lại không gọi lần hai. Đọc xong có từ 2 người: biểu mẫu có ba dòng "Người trả", "Chia với", cách chia như TASK-045. Dưới 2 người, đọc lỗi hoặc mất mạng: vẫn mở biểu mẫu, ba dòng ẩn, gửi không `paidByMemberId` và `split` (máy chủ mặc định người gọi trả, chia đều mọi thành viên); không chặn việc ghi.
  - **Ngày chi:** `startDate` null (§11 Q2) ⇒ tấm Ngày chi không có "Trước chuyến đi" và không có ngày của chuyến, chỉ có hôm nay, mặc định hôm nay. Phiếu này sửa `expense_form_screen.dart` của TASK-045: tham số `startDate` thành nullable (người gọi cũ truyền ngày vẫn chạy), tấm Ngày chi rẽ nhánh khi null, ngày mặc định đưa vào controller là hôm nay. Không sửa `expense_form_controller.dart`.
  - **Tab khi `startDate` null:** `ExpenseTab` (và `ExpenseTripScreen`) nhận `startDate` nullable; null ⇒ không có nhóm "Trước chuyến đi", mọi khoản nhóm theo đúng ngày của nó (sửa `expense_tab.dart`, đã có ở §12).
  - **Quay về:** lưu xong hoặc bấm "Bỏ" ⇒ về Ví, Ví đọc lại `fetchWallet` (chuyến mới có khoản đầu tiên thì xuất hiện, tổng đổi).
- **FR-T048-6 — Lối vào.** `me_screen.dart`: `onWallet` mở `WalletScreen` thay cho `_notBuilt`. `expense_tab.dart`: thêm mục menu ba chấm "Chi tiêu các chuyến" mở `WalletScreen`. `me_screen.dart` chỉ import `WalletScreen` (màn công khai của feature expense), như cách nó đang import `itinerary_screen.dart` để mở màn.

## 4. Giao diện & Trạng thái

Màn: Ví (RD-22l) và màn chi tiêu một chuyến (khung tab Chi tiêu của TASK-045 trong thanh trên có tên chuyến). Page `specs/afp-design/app/pages/rd-22-chi-tieu.md`, export `rd-22-chi-tieu.png`, `rd-22-chi-tieu@states.png`. Component MASTER: `TripCard` (thẻ chuyến; phần thanh tiến độ của design chưa có trong MASTER và không dựng, §11 Q1), `BottomSheet`, `ListRow`, `StateView`, `Mascot`, `Button`.

| Mã | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| — | Đang tải | `StateView.loading` (khung xương sau 300 ms) | Không |
| — | Ví rỗng | Mascot, "Chưa có chi tiêu", "Khoản chi của mọi chuyến đi sẽ gom ở đây." (AC-CD-56.1, page bảng Trạng thái) | Không |
| — | Lỗi | "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| — | Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |
| RD-22l | Có chuyến | Khối "Đã chi trong {n} chuyến", tổng, "Phần của bạn" khi khác; thẻ từng chuyến, mới nhất trước | Bấm thẻ, "+" |
| — | Chọn chuyến để ghi | Tấm "Chi cho chuyến nào?" | Chọn chuyến |

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/expense/wallet`** (§2.9) — header `Authorization: Bearer`. Request query:

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `limit` | int | optional | 1–50, mặc định 20 | `50` |
| `offset` | int | optional | ≥0 | `0`, tăng theo trang tới đủ `total` |
| `scope` | enum `all` · `mine` | optional | mặc định `all` | Không gửi |

Response `200` `{ success: true, data: WalletTrip[], pagination: {limit, offset, total} }`, mới nhất trước. `WalletTrip` (§3.4):

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `tripId` | UUIDv7 | không | Mở chi tiêu chuyến |
| `title` | string | không | Tên thẻ, tên thanh trên |
| `startDate` | `YYYY-MM-DD` | không ghi rõ (xem §11 Q2) | Khoảng ngày; mốc "Trước chuyến đi" |
| `endDate` | `YYYY-MM-DD` | **có** (chưa có ngày) | Khoảng ngày |
| `totalSpentVnd` | int | không | Số trên thẻ; cộng vào tổng |
| `myPaidVnd` | int | không | Đọc, không hiện (design không có) |
| `myShareVnd` | int | không | "Phần của bạn {x}" |
| `myNetVnd` | int | không | Đọc, không hiện |
| `expenseCount` | int | không | Đọc, không hiện |

## 5b. Data model & Migration

n/a — không lưu cục bộ; Ví của bản giả đọc fixture và sổ trong bộ nhớ (TASK-045 §5b).

## 6. Quy tắc nghiệp vụ & Biên

- **Chỉ chuyến mình đang là thành viên có tài khoản**; chuyến đã rời không hiện (contract §2.9 luật 1). App hiện đúng danh sách máy chủ trả.
- **Chuyến chưa có khoản chi không có thẻ** (contract §2.9 luật 3).
- **Chuyến mới nhất đứng đầu** (page Tiêu chí hiển thị dòng 5): giữ thứ tự máy chủ.
- **"Phần của bạn"** là `myShareVnd` đã gồm phần dư theo R-09.8. Khối đầu chỉ hiện dòng này khi tổng `myShareVnd` khác tổng `totalSpentVnd` (page Bố cục "khi khác tổng").
- **Không hiện 0 thay cho không biết** (rule 04): không có ngân sách thì bỏ "/ {ngân sách}" và thanh, không vẽ thanh 0%.
- **Ví chỉ có số của mình và tổng chuyến** (contract §2.9): không đọc khoản chi chi tiết của chuyến khác cho tới khi người dùng mở chuyến đó.
- **Không log** số tiền.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | theo README §1.3 | theo README §1.3 | Không xảy ra (app luôn gửi `limit` 1–50); gặp thì lỗi chung có "Thử lại" |
| 401 | 401 | — | — | Luồng phiên hết hạn sẵn có; bản giả không phát sinh |
| 5xx, body lạ, phân trang không nhất quán (`total` đổi giữa hai trang, trùng `tripId`) | — | — | — | `ServerFailure`: "Đã có lỗi xảy ra. Vui lòng thử lại." có "Thử lại" |
| Mất mạng | — | — | — | `OfflineFailure`: câu mất mạng có "Thử lại" |

## 8. NFR liên quan

- Rule 04: 4 trạng thái có test; tiền theo `formatVnd`; vùng chạm thẻ và nút "+" ≥48dp; chữ 130% ở 360×800 không tràn thẻ chuyến; ảnh bìa có mô tả cho trình đọc màn hình (tên chuyến).
- Không thêm package. Coverage ≥70% toàn hệ.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng bấm "Ví" ở Trang cá nhân hoặc "Chi tiêu các chuyến" ở menu tab Chi tiêu THE SYSTEM SHALL mở màn Ví và đọc `GET /expense/wallet`.
- **AC-02** WHEN Ví có dữ liệu THE SYSTEM SHALL hiện "Đã chi trong {n} chuyến", tổng đã chi, và mỗi chuyến một thẻ theo thứ tự máy chủ trả, chuyến mới nhất đứng đầu.
- **AC-03** WHEN tổng phần của người dùng khác tổng đã chi THE SYSTEM SHALL hiện "Phần của bạn {x}" ở khối đầu; WHEN bằng THE SYSTEM SHALL ẩn dòng đó.
- **AC-04** WHEN Ví không có chuyến nào THE SYSTEM SHALL hiện "Chưa có chi tiêu" và "Khoản chi của mọi chuyến đi sẽ gom ở đây." (AC-CD-56.1).
- **AC-05** WHILE đang tải THE SYSTEM SHALL hiện trạng thái đang tải; IF lỗi THEN THE SYSTEM SHALL hiện câu lỗi chung với "Thử lại"; IF mất mạng THEN THE SYSTEM SHALL hiện câu mất mạng với "Thử lại".
- **AC-06** WHEN người dùng bấm một thẻ chuyến THE SYSTEM SHALL mở chi tiêu của chuyến đó với tên chuyến ở thanh trên.
- **AC-07** WHEN Ví có từ 2 chuyến và người dùng bấm "+" THE SYSTEM SHALL hỏi "Chi cho chuyến nào?" rồi mở Thêm chi tiêu của chuyến đã chọn.
- **AC-08** WHEN `endDate` là null THE SYSTEM SHALL chỉ hiện ngày đi trên thẻ, không hiện chuỗi trống.
- **AC-09** WHEN người dùng mở Thêm chi tiêu từ Ví THE SYSTEM SHALL đọc khoản chi của chuyến để có danh sách người, IF dưới 2 người hoặc đọc lỗi THEN THE SYSTEM SHALL ẩn phần người trả và cách chia mà vẫn cho lưu; WHEN quay về Ví THE SYSTEM SHALL đọc lại Ví.
- **AC-10** WHEN chuyến có `startDate` null THE SYSTEM SHALL chỉ cho chọn hôm nay ở tấm Ngày chi (mặc định hôm nay) và không hiện nhóm "Trước chuyến đi" ở tab Chi tiêu của chuyến đó.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Parse `wallet.json` qua DTO + mapper (thêm vào `test/fixtures_contract_test.dart`); thêm field lạ, `endDate: null` | 1 chuyến "Đà Nẵng · Hội An", `totalSpentVnd` 2.150.000, `myShareVnd` 716.667; `endDate` null giữ null | AC-02, AC-08 | — |
| TC-02 | Bản giả: `MockScenario.empty` · sau khi ghi một khoản 100.000 vào chuyến `…0b0001` | `[]` · `totalSpentVnd` 2.250.000, `expenseCount` 7 | AC-04 | — |
| TC-03 | Widget Ví: 4 trạng thái (đang tải, rỗng, lỗi + Thử lại, mất mạng + Thử lại) | Đúng chữ ở §4; "Thử lại" gọi lại `fetchWallet` | AC-04, AC-05 | SP mới đề xuất (chưa có mã) |
| TC-04 | Widget Ví: fixture | "Đã chi trong 1 chuyến", "2.150.000 đ", "Phần của bạn 716.667 đ"; thẻ có "10/01/2027 – 12/01/2027" | AC-02, AC-03 | SP mới đề xuất |
| TC-05 | Widget Ví: hai chuyến có `myShareVnd` cộng bằng tổng | Không có dòng "Phần của bạn" ở khối đầu; thẻ vẫn có "Phần của bạn" từng chuyến | AC-03 | — |
| TC-06 | Widget Ví: bấm thẻ | Mở màn có tiêu đề "Đà Nẵng · Hội An" và tab Chi tiêu của chuyến `…0b0001` | AC-06 | SP mới đề xuất |
| TC-07 | Widget Ví: hai chuyến, bấm "+" · một chuyến, bấm "+" | Tấm "Chi cho chuyến nào?" rồi màn Thêm chi tiêu · mở thẳng Thêm chi tiêu | AC-07 | — |
| TC-08 | Widget Trang cá nhân: bấm icon Ví · tab Chi tiêu: menu "Chi tiêu các chuyến" | Cả hai mở `WalletScreen` | AC-01 | SP mới đề xuất |
| TC-09 | Test cũ `test/me_screen_test.dart` dòng 362 "Ví báo màn chưa xây, Cài đặt mở màn Cài đặt" | Chờ Sang phán Type B (§11 Q4): kỳ vọng `L10n.meNotBuilt` không còn đúng. Chưa phán thì không sửa kỳ vọng, dừng ở bước đổi `onWallet` | — | — |
| TC-10 | State `WalletController` với repository stub (không phải bản giả) trả 55 chuyến theo trang: `offset 0` 50 dòng, `offset 50` 5 dòng, `total = 55` | Hai lần gọi `fetchWallet` (`limit 50`, `offset 0` rồi `50`), state có đủ 55 chuyến đúng thứ tự | AC-02 | — |
| TC-11 | Bản giả: ghi một khoản vào một chuyến tạo trong app rồi `fetchWallet` | Chỉ có chuyến `…0b0001`; không có dòng cho chuyến cục bộ (giới hạn Sang chốt, §11 Q5) | AC-02 | — |
| TC-12 | Widget: Ví một chuyến, bấm "+" khi đọc khoản chi của chuyến gặp `OfflineFailure` · khi đọc xong (3 người) · lưu khoản 100.000 rồi về Ví | Nút "+" có vòng chờ rồi biểu mẫu mở, không có ba dòng người, lưu được · biểu mẫu có "Người trả", "Chia với" · Ví đọc lại, thẻ "2.250.000 đ" | AC-07, AC-09 | — |
| TC-13 | Widget `ExpenseFormScreen` với `startDate = null`, `endDate = null`: mở tấm Ngày chi · widget `ExpenseTab` với `startDate = null`, sổ có khoản ngày 2027-01-05 và 2027-01-10 | Tấm chỉ có một dòng hôm nay (có ", hôm nay"), không có "Trước chuyến đi", ngày mặc định hôm nay · tab có hai nhóm ngày, không có "Trước chuyến đi" | AC-10 | — |
| TC-14 | Widget Ví: thẻ chuyến có `startDate = null`, `endDate = null` · bấm "+" ở Ví một chuyến đó | Thẻ hiện "chưa xác định" · biểu mẫu mở, tấm Ngày chi chỉ có hôm nay | AC-08, AC-10 | — |

Không có AI nên không cần eval case. Không có SP Ví trong `TEST_PLAN.md`: đề xuất một SP mới (Trang cá nhân → Ví → bấm chuyến → thêm khoản → quay lại thấy tổng đổi), mã do người duyệt cấp.

## 11. Giả định & Câu hỏi mở

- **Q1 (ngân sách trên thẻ, lệch design) — ESCALATION B-08.** Design thẻ chuyến có "{đã chi} / {ngân sách}" và thanh tiến độ; `WalletTrip` (§3.4) không có ngân sách chi tiêu. Không tự thêm field (rule 09). Phiếu này: thẻ chỉ hiện "{đã chi}" và "Phần của bạn {x}", không vẽ thanh. **ESCALATION đã ghi: `docs/progress/BLOCKERS.md` B-08** (Sang + Backend, cần CR contract). Nội dung:
  - Hệ: `afp-app` (consumer) → `afp-backend` (provider), contract `expense.md` v0.1-draft §2.9, §3.4.
  - Thiếu: `WalletTrip.spendingBudgetVnd` (integer > 0, **nullable**, null = chuyến chưa đặt ngân sách chi tiêu; cùng nghĩa `ExpenseSummary.budget.spendingBudgetVnd` §3.1, CQ-D14).
  - Vì sao: RD-22l vẽ "/ {ngân sách}" và thanh tiến độ trên từng thẻ; không có field thì app phải gọi §2.1 cho từng chuyến (N lời gọi) hoặc bỏ phần design.
  - Không chặn phiếu này: thẻ bỏ phần ngân sách tới khi contract có field; thêm field là thay đổi cộng thêm, không phá app cũ.
- **Q2 (`startDate` có null không) — đã chốt.** §3.4 chỉ ghi `endDate` "`null` nếu chưa có ngày"; contract không nói `startDate` null. Phòng khi backend trả null (chuyến chưa có ngày), DTO đọc `startDate` nullable (đọc rộng không trái contract). Sang chốt 22/12 lượt 4 ("Thêm biểu mẫu vào §12"): **phiếu này tự xử lý** — thẻ "chưa xác định" khi cả hai null; tab không có nhóm "Trước chuyến đi"; tấm Ngày chi chỉ có "hôm nay". Sửa `expense_form_screen.dart` (TASK-045 tạo) và `expense_tab.dart`; không treo luật. Ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` mục "Quyết định lượt 4".
- **Q3 (lối Ví ở RD-11).** Design có nút Ví ở thanh trên "Chuyến đi của tôi" khi có ít nhất một chuyến đã chọn lịch. Đụng `lib/features/trips/presentation/trips_screen.dart` (TASK-018, TASK-019). Đề xuất làm ở phiếu riêng hoặc gộp vào phiếu RD-11 kế tiếp.
- **Q4 (Type B test cũ).** `test/me_screen_test.dart` dòng 362–364 kiểm Ví báo "màn chưa xây" (`L10n.meNotBuilt`). Phiếu này thay hành vi đó. Hard rule #3: cần Sang phán Type B để đổi kỳ vọng thành "mở màn Ví".
- **A1** Bấm thẻ mở một màn riêng chứa tab Chi tiêu (không phải trang chuyến đầy đủ RD-63), vì Ví chỉ có `tripId` của máy chủ còn trang chuyến trong app cần `Trip` cục bộ. Khi trang chuyến đọc từ máy chủ, đổi lối này sang mở trang chuyến ở tab Chi tiêu.
- **A2** "Phần của bạn" ở bản giả lấy theo fixture, không tính lại khi ghi khoản mới (TASK-045 §11 Q1: bản giả không biết người gọi là ai).
- **Q5 (chuyến tạo trong app ở Ví, giới hạn bản giả).** Bản giả chỉ liệt kê chuyến có trong `wallet.json` (chuyến `…0b0001`). Chuyến tạo trong app có khoản chi (ghi ở tab hoặc RD-57h) không hiện ở Ví, vì kho chi tiêu không biết `title`, `startDate`, `endDate` và phần của người gọi cho chuyến cục bộ. Phương án khác: kho chi tiêu đọc danh sách chuyến từ `lib/core/shared/trip_list/` để ghép tên, ngày; cái giá là kho chi tiêu phụ thuộc kho chuyến và `my*` vẫn phải đoán. **Sang chốt 22/12 lượt 4: chấp nhận giới hạn** ("Chấp nhận giới hạn"): Ví bản giả chỉ hiện chuyến mẫu trong `wallet.json` tới khi có backend; chuyến thật (bản dev, staging đọc chuyến từ staging) ghi chi xong không hiện ở Ví bản giả. Lệch AC-CD-56.1 ("mọi chuyến mình là thành viên") chỉ ở bản giả, hết khi nối backend. Không treo luật. TC-11 khoá hành vi này. Ledger `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` mục "Quyết định lượt 4".
- **A3 (kho chung).** Theo Sang chốt 22/12 lượt 3, `WalletTrip` và `fetchWallet` nằm ở `lib/core/shared/trip_expense/`, vì Ví tính lại từ cùng sổ chi; màn và state ở `lib/features/expense/`.
- Carry từ TASK-045: §11 A5 (vị trí code, import màn công khai từ feature khác), Q1 (danh sách người).

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/wallet.dart` — tạo mới (`WalletTrip`, `WalletPage`)
- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (TASK-029 tạo; `TripExpenseRepository` thêm `fetchWallet`)
- `lib/core/shared/trip_expense/data/dto/wallet_dto.dart` — tạo mới
- `lib/core/shared/trip_expense/data/dto/wallet_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/wallet_dto.g.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa (mapper `WalletTrip`)
- `lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart` — sửa
- `lib/features/expense/state/wallet_controller.dart` — tạo mới
- `lib/features/expense/presentation/wallet_screen.dart` — tạo mới (gồm tấm "Chi cho chuyến nào?")
- `lib/features/expense/presentation/expense_trip_screen.dart` — tạo mới
- `lib/features/expense/presentation/expense_tab.dart` — sửa (mục menu "Chi tiêu các chuyến"; `startDate` nullable, không nhóm "Trước chuyến đi" khi null)
- `lib/features/expense/presentation/expense_form_screen.dart` — sửa (TASK-045 tạo; `startDate` nullable, tấm Ngày chi chỉ có hôm nay khi null)
- `lib/features/profile/presentation/me_screen.dart` — sửa (`onWallet` mở `WalletScreen`)
- `assets/fixtures/expense/wallet.json` — tạo mới
- `lib/core/l10n/strings.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa (thêm case `wallet.json`)
- `test/core/shared/trip_expense/fake_wallet_test.dart` — tạo mới
- `test/features/expense/presentation/wallet_screen_test.dart` — tạo mới (TC-03 → TC-08, TC-10, TC-12 → TC-14)
- `test/me_screen_test.dart` — sửa (chỉ sau khi Sang phán Type B, §11 Q4)

Tổng 19 file (2 sinh tự động), dưới trần 24. Biểu mẫu mở từ Ví dùng `ExpenseFormScreen` và controller tab của TASK-045 (truyền `tripId`, ngày); phiếu này chỉ sửa màn biểu mẫu cho nhánh `startDate` null (Sang chốt 22/12 lượt 4), không sửa controller biểu mẫu. TC-13, TC-14 để trong `wallet_screen_test.dart` để không thêm file test. Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`.

**Kết quả lệnh kiểm va chạm nhóm "Must còn lại" cho TASK-048** (lệnh ở dòng Parallel của header, chạy với `TASKS_DIR` trỏ thư mục gộp) (thư mục gộp `review-tasks`: phiếu thật + sóng 3a TASK-028 → 044 + TASK-045 → 050 bản này; chạy lại 22/12 lượt 4 sau khi TASK-048 thêm màn biểu mẫu vào §12):

```
# File TASK-048 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048 TASK-049 TASK-050
- test/fixtures_contract_test.dart → TASK-004 TASK-045 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/presentation/expense_form_screen.dart → TASK-045 TASK-046 TASK-048
- test/me_screen_test.dart → TASK-016 TASK-048
- lib/features/profile/presentation/me_screen.dart → TASK-016 TASK-048
```

**Kiểm thêm nhóm Hoàn thiện** (cùng lệnh, nhóm "Hoàn thiện"; thư mục gồm 17 phiếu sóng 3a nhóm Hoàn thiện TASK-028 → 044 và bản chép TASK-045 → 048 đổi nhãn nhóm thành Hoàn thiện để lệnh so được, 22/12; lượt 4 cập nhật dòng màn biểu mẫu bằng grep §12 các phiếu TASK-028 → 044 — chỉ TASK-040 có file này):

```
# File TASK-048 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-033 TASK-034 TASK-040 TASK-041 TASK-042 TASK-045 TASK-046 TASK-047 TASK-048
- test/fixtures_contract_test.dart → TASK-028 TASK-029 TASK-030 TASK-031 TASK-032 TASK-034 TASK-037 TASK-038 TASK-039 TASK-045 TASK-047 TASK-048
- lib/core/shared/trip_expense/domain/trip_expense.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/fake_trip_expense_repository.dart → TASK-029 TASK-040 TASK-045 TASK-046 TASK-047 TASK-048
- lib/core/shared/trip_expense/data/expense_mapper.dart → TASK-029 TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/presentation/expense_form_screen.dart → TASK-040 TASK-045 TASK-046 TASK-048
```
