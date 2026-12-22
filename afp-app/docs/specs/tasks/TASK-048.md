# TASK-048: RD-22l Ví — chi tiêu gom mọi chuyến, mở từ Trang cá nhân (dữ liệu giả)

**Complexity**: S · **Nhóm việc**: Must còn lại · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-045-chi-tieu (4/4) — TASK-045 danh sách, ghi khoản chi, ba cách chia → TASK-046 sửa, xoá → TASK-047 ai đưa ai, đã đưa → **TASK-048 Ví**
**Dependencies**: TASK-045, TASK-046, TASK-047 (blocks) — cùng `ExpenseRepository`, bản giả và `expense_tab.dart`; chạy cuối chuỗi · TASK-016 (file) — cùng sửa `lib/features/profile/presentation/me_screen.dart` và `test/me_screen_test.dart`; phiếu này chỉ đổi một callback, rebase sau TASK-016 · `expense.md` v0.1-draft (contract, nháp, backend chưa có module chi tiêu) — chạy bằng bản giả
**Parallel**: no — kết quả `task-collision.sh "Must còn lại" TASK-048` ở cuối §12: `lib/features/profile/presentation/me_screen.dart`, `test/me_screen_test.dart` trùng TASK-016 · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 · `test/fixtures_contract_test.dart` trùng TASK-004 (đã xong), TASK-045, TASK-047 · `lib/features/expense/**` trùng TASK-045, TASK-046, TASK-047 (cùng chuỗi, tuần tự) · ngoài nhóm việc: TASK-040 sóng 3a (RD-54) cùng `expense_repository.dart`, `expense_mapper.dart`, `fake_expense_repository.dart`, `strings.dart`. Không sửa `lib/core/di/data_overrides.dart`
**Trạng thái**: Nháp, chờ Sang duyệt. Ledger: `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`

## 1. Mục đích & Phạm vi

Nút "Ví" ở Trang cá nhân hiện chỉ báo "màn chưa xây". Phiếu này dựng màn Ví: gom chi tiêu của mọi chuyến người dùng là thành viên, mỗi chuyến một thẻ, chuyến mới nhất đứng đầu; bấm một chuyến mở chi tiêu của chuyến đó. Ví mở từ Trang cá nhân (RD-36) và từ mục menu "Chi tiêu các chuyến" của tab Chi tiêu.

**Trong phạm vi**
- Màn Ví (RD-22l): khối "Đã chi trong {n} chuyến", tổng, "Phần của bạn {x}" khi khác tổng; mỗi chuyến một thẻ (ảnh, tên, khoảng ngày, đã chi, "Phần của bạn {x}"); trạng thái rỗng "Chưa có chi tiêu", "Khoản chi của mọi chuyến đi sẽ gom ở đây.".
- Đọc `GET /expense/wallet`.
- Lối vào: nút Ví ở `me_screen.dart` và mục menu "Chi tiêu các chuyến" của tab Chi tiêu.
- Bấm một thẻ mở chi tiêu của chuyến đó (tab Chi tiêu của TASK-045 trong một màn có tên chuyến).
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
| Kiến trúc | `_MASTER-PLAN.md` §2 · rule 03, 04, 08 · feature `lib/features/expense/` của TASK-045 |
| Quyết định | `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md` |
| Chain | TASK-045: nền, danh sách, ghi. TASK-046: sửa, xoá. TASK-047: ai đưa ai. **TASK-048 (phiếu này): Ví, lối vào từ RD-36 và menu tab** |

## 3. Yêu cầu chức năng

- **FR-T031-1 — Model, DTO, fixture.** Domain `WalletTrip` (`tripId`, `title`, `startDate`, `endDate`, `totalSpentVnd`, `myPaidVnd`, `myShareVnd`, `myNetVnd`, `expenseCount`). DTO `freezed` đúng §3.4; `endDate` (và `startDate`, xem §11 Q2) null giữ null; field lạ bỏ qua. Fixture `assets/fixtures/expense/wallet.json` chép nguyên ví dụ §2.9.
- **FR-T031-2 — Bản giả.** `FakeExpenseRepository.fetchWallet({limit, offset})` đọc `wallet.json`. Chuyến đã có sổ trong bộ nhớ (đã mở tab ở TASK-045) mà trùng `tripId` thì tính lại `totalSpentVnd`, `expenseCount` từ sổ; các field `my*` giữ như fixture (bản giả không biết người gọi là ai, xem TASK-045 §11 Q1). Chuyến có `expenseCount = 0` không có dòng (contract §2.9 luật 3). `MockScenario.empty` ⇒ `data = []` (mock §5 "người dùng mới"); `error`, `offline` ⇒ `Failure`.
- **FR-T031-3 — Màn Ví.** `WalletScreen` gọi theo trang `limit=50` tới đủ `pagination.total`, giữ thứ tự máy chủ (mới nhất trước). Khối đầu: "Đã chi trong {n} chuyến" với `n` = số chuyến; số lớn = tổng `totalSpentVnd`; dòng "Phần của bạn {tổng myShareVnd}" chỉ khi khác tổng. Mỗi thẻ: ảnh bìa, `title`, khoảng ngày `startDate`–`endDate` (`endDate` null ⇒ chỉ ngày đi; cả hai null ⇒ "chưa xác định"), "{totalSpentVnd}", "Phần của bạn {myShareVnd}". Ảnh bìa: ảnh điểm đến đóng gói theo tên đầu của `title` (`DestinationCatalog.coverFor`), không khớp thì ô icon ghim như `TripCard` hiện có.
- **FR-T031-4 — Mở chi tiêu một chuyến.** Bấm thẻ ⇒ `ExpenseTripScreen(tripId, title, startDate, endDate)`: thanh trên có tên chuyến, thân là `ExpenseTab` của TASK-045. Quay lại ⇒ Ví đọc lại để số khớp sau khi ghi, sửa, xoá.
- **FR-T031-5 — Nút "+".** Ví có từ 2 chuyến ⇒ tấm "Chi cho chuyến nào?" liệt kê các chuyến theo thứ tự Ví; chọn một ⇒ mở màn Thêm chi tiêu (TASK-045) của chuyến đó. Đúng 1 chuyến ⇒ mở thẳng. Ví rỗng ⇒ không có nút "+" (không có chuyến để ghi).
- **FR-T031-6 — Lối vào.** `me_screen.dart`: `onWallet` mở `WalletScreen` thay cho `_notBuilt`. `expense_tab.dart`: thêm mục menu ba chấm "Chi tiêu các chuyến" mở `WalletScreen`. `me_screen.dart` chỉ import `WalletScreen` (màn công khai của feature expense), như cách nó đang import `itinerary_screen.dart` để mở màn.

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
| TC-10 | Bản giả: phân trang 55 chuyến (50 + 5) | Hai lần gọi, đủ 55 thẻ đúng thứ tự | AC-02 | — |

Không có AI nên không cần eval case. Không có SP Ví trong `TEST_PLAN.md`: đề xuất một SP mới (Trang cá nhân → Ví → bấm chuyến → thêm khoản → quay lại thấy tổng đổi), mã do người duyệt cấp.

## 11. Giả định & Câu hỏi mở

- **Q1 (ngân sách trên thẻ, lệch design).** Design thẻ chuyến có "{đã chi} / {ngân sách}" và thanh tiến độ; `WalletTrip` (§3.4) không có `spendingBudgetVnd`. Không tự thêm field (rule 09). Đề xuất: thẻ chỉ hiện "{đã chi}" và "Phần của bạn {x}", không vẽ thanh; nếu cần ngân sách thì đề nghị backend thêm `spendingBudgetVnd` (nullable) vào `WalletTrip` khi làm module chi tiêu. Ghi ESCALATION khi lập phiếu nối backend.
- **Q2 (`startDate` có null không).** §3.4 chỉ ghi `endDate` "`null` nếu chưa có ngày". Giả định `startDate` cũng có thể null cùng lúc (chuyến chưa có ngày); app xử lý cả hai null ⇒ "chưa xác định", và màn chi tiêu một chuyến gom mọi khoản vào nhóm ngày bình thường, không có nhóm "Trước chuyến đi".
- **Q3 (lối Ví ở RD-11).** Design có nút Ví ở thanh trên "Chuyến đi của tôi" khi có ít nhất một chuyến đã chọn lịch. Đụng `lib/features/trips/presentation/trips_screen.dart` (TASK-018, TASK-019). Đề xuất làm ở phiếu riêng hoặc gộp vào phiếu RD-11 kế tiếp.
- **Q4 (Type B test cũ).** `test/me_screen_test.dart` dòng 362–364 kiểm Ví báo "màn chưa xây" (`L10n.meNotBuilt`). Phiếu này thay hành vi đó. Hard rule #3: cần Sang phán Type B để đổi kỳ vọng thành "mở màn Ví".
- **A1** Bấm thẻ mở một màn riêng chứa tab Chi tiêu (không phải trang chuyến đầy đủ RD-63), vì Ví chỉ có `tripId` của máy chủ còn trang chuyến trong app cần `Trip` cục bộ. Khi trang chuyến đọc từ máy chủ, đổi lối này sang mở trang chuyến ở tab Chi tiêu.
- **A2** "Phần của bạn" ở bản giả lấy theo fixture, không tính lại khi ghi khoản mới (TASK-045 §11 Q1: bản giả không biết người gọi là ai).
- Carry từ TASK-045: §11 A5 (vị trí code, import màn công khai từ feature khác).

## 12. Files to Create/Modify

- `lib/features/expense/domain/wallet.dart` — tạo mới
- `lib/features/expense/domain/expense_repository.dart` — sửa (thêm `fetchWallet`)
- `lib/features/expense/data/dto/wallet_dto.dart` — tạo mới
- `lib/features/expense/data/dto/wallet_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/features/expense/data/dto/wallet_dto.g.dart` — tạo mới (sinh tự động)
- `lib/features/expense/data/expense_mapper.dart` — sửa (mapper `WalletTrip`)
- `lib/features/expense/data/fake_expense_repository.dart` — sửa
- `lib/features/expense/state/wallet_controller.dart` — tạo mới
- `lib/features/expense/presentation/wallet_screen.dart` — tạo mới (gồm tấm "Chi cho chuyến nào?")
- `lib/features/expense/presentation/expense_trip_screen.dart` — tạo mới
- `lib/features/expense/presentation/expense_tab.dart` — sửa (mục menu "Chi tiêu các chuyến")
- `lib/features/profile/presentation/me_screen.dart` — sửa (`onWallet` mở `WalletScreen`)
- `assets/fixtures/expense/wallet.json` — tạo mới
- `lib/core/l10n/strings.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa (thêm case `wallet.json`)
- `test/features/expense/data/fake_wallet_test.dart` — tạo mới
- `test/features/expense/presentation/wallet_screen_test.dart` — tạo mới
- `test/me_screen_test.dart` — sửa (chỉ sau khi Sang phán Type B, §11 Q4)

Tổng 18 file (2 sinh tự động). Ledger ghi vào `docs/progress/journal/2026-12-22-phieu-rd22-rd14.md`.

**Kết quả `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-048`:**

```
# File TASK-048 đụng chung với task khác (nhóm việc Must còn lại)
- lib/core/l10n/strings.dart → TASK-012 TASK-015 TASK-016 TASK-025 TASK-026 TASK-045 TASK-046 TASK-047 TASK-048
- .claude/skills/_shared/task-collision.sh → TASK-004 TASK-014 TASK-027 TASK-045 TASK-046 TASK-047 TASK-048
- test/fixtures_contract_test.dart → TASK-004 TASK-045 TASK-047 TASK-048
- lib/features/expense/presentation/expense_tab.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/domain/expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/data/fake_expense_repository.dart → TASK-045 TASK-046 TASK-047 TASK-048
- lib/features/expense/data/expense_mapper.dart → TASK-045 TASK-046 TASK-047 TASK-048
- test/me_screen_test.dart → TASK-016 TASK-048
- lib/features/profile/presentation/me_screen.dart → TASK-016 TASK-048
```

Dòng `.claude/skills/_shared/task-collision.sh` là tên lệnh trong khối kết quả này, không phải file của phiếu (như TASK-014). Lệnh chạy với `TASKS_DIR` trỏ bản chép của thư mục phiếu cộng 4 phiếu chuỗi này, ngày 22/12.
