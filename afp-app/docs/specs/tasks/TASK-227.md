# TASK-227: RD-22 Sửa, xoá khoản chi, gắn nơi trong lịch

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-226-chi-tieu (2/4) — TASK-226 xem tab, ghi khoản chi → **TASK-227 sửa, xoá, gắn nơi trong lịch** → TASK-228 đặt ngân sách, ẩn nút với Người xem → TASK-229 ghi nhanh từ menu nút giữa và nút cộng của lịch
**Dependencies**: TASK-226 (blocks) — tab, biểu mẫu, kho nối máy chủ mà phiếu này sửa tiếp · `expense-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) — gọi thẳng staging
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main` và TASK-045, 046 không triển khai nữa: cùng chuỗi, làm lần lượt với TASK-226, TASK-228 (các file `lib/core/shared/trip_expense/` và `lib/features/expense/` ở §12, `lib/features/itinerary/presentation/itinerary_screen.dart`) và TASK-229 (`lib/features/expense/presentation/expense_form_screen.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`); TASK-040 (`lib/features/expense/presentation/expense_form_screen.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`, `lib/core/shared/trip_expense/domain/trip_expense.dart`), TASK-047, TASK-048 (kho chi tiêu, tab, biểu mẫu), TASK-039 (`lib/features/itinerary/presentation/itinerary_screen.dart`) chờ backend nên làm sau. Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt cách tách và cách xoá ngày 31/12/2026 (journal `2026-12-31-phieu-chi-tieu-rd-22.md`). Thay TASK-046. `/task-review` 31/12/2026: PASS sau ba lượt soát. Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Sau TASK-226 người dùng ghi được khoản chi nhưng ghi sai thì chưa sửa được. Phiếu này cho bấm vào một khoản để sửa hoặc xoá, và cho gắn khoản chi với một nơi trong lịch ngay từ tab Chi tiêu.

**Trong phạm vi**
- Màn "Sửa chi tiêu": đổi số tiền, nhóm, mô tả, ngày chi, nơi.
- Xoá khoản chi, có hỏi xác nhận.
- Dòng "Ở đâu" ở cả thêm (mở từ tab) và sửa.

**Ngoài phạm vi**
- Hoàn tác sau khi xoá: Sang chốt không làm (§11 A1).
- Sửa, xoá ngay tại mục "Chi tiêu" của RD-57: vẫn chỉ xem và thêm; sửa ở tab Chi tiêu.
- Ẩn nút với Người xem: TASK-228. Ghi nhanh từ menu: TASK-229.
- Người trả, chia tiền, ảnh hoá đơn: contract v0.1 chưa có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-54: phần sửa, xoá; AC-CD-54.1, 54.2, 54.4, 54.5 · R-09.5, R-09.8 |
| Feature List | F-54 |
| Userflow | UF-09 |
| CR | CR-029 |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` (màn Sửa chi tiêu, tấm "Ở đâu", xoá khoản chi; page spec sửa cùng PR này) · export `rd-22-chi-tieu@states.png` khung RD-22g |
| Contract | `afp-ecosystem/api-contracts/expense-api.md` v0.1 §2.4, §2.5, §3, §4 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU): Trưởng nhóm, Người sửa |
| Chain | TASK-226 dựng tab và biểu mẫu · TASK-228 ẩn lối sửa, xoá với Người xem · TASK-229 mở biểu mẫu thêm từ hai lối khác |

## 3. Yêu cầu chức năng

- **FR-T227-1 — Mở sửa.** Bấm một khoản ở tab thì mở màn "Sửa chi tiêu" điền sẵn từ khoản đó, không gọi thêm máy chủ.
- **FR-T227-2 — Lưu thay đổi.** Gửi phần đã đổi kèm `version`. Xong thì đóng màn, khoản trên tab và khối tổng theo máy chủ, báo như khi ghi mới.
- **FR-T227-3 — Người khác vừa sửa.** Máy chủ báo xung đột thì giữ phần đang nhập, cho tải bản mới rồi lưu lại. Không tự ghi đè.
- **FR-T227-4 — Xoá.** Nút xoá trên màn Sửa hỏi xác nhận; đồng ý thì xoá trên máy chủ, đóng màn và báo "Đã xoá khoản chi".
- **FR-T227-5 — Gắn nơi.** Dòng "Ở đâu" mở tấm chọn một hoạt động trong lịch của chuyến, hoặc "Không gắn nơi nào".

## 4. Giao diện & Trạng thái

**Màn "Sửa chi tiêu"** cùng bố cục với Thêm chi tiêu của TASK-226, khác ở tiêu đề, nút "Lưu" và nút xoá ở góc phải trên.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Vừa mở | Điền sẵn; "Lưu" mờ | Sửa ô, xoá |
| Đã đổi | "Lưu" sáng | Lưu |
| Còn thiếu | "Còn thiếu: …" như TASK-226, "Lưu" mờ | Điền ô |
| Đang lưu, đang xoá | Vòng chờ ở nút "Lưu"; mọi ô và nút xoá khoá; nút đóng và nút Back không có tác dụng trong lúc gửi | Không |
| Người khác vừa sửa | Dải "Khoản chi vừa được người khác sửa." | "Tải lại" |
| Đang tải lại | Vòng chờ trong dải | Không |
| Tải lại lỗi, mất mạng | Dải đổi sang câu lỗi; phần đang nhập và tab giữ nguyên | "Tải lại" |
| Khoản đã bị người khác xoá | Màn đóng, snackbar "Không tìm thấy khoản chi này." | Không |
| Lưu lỗi, mất mạng | Dải lỗi, "Thử lại"; giữ phần đã nhập | "Thử lại" |
| Hỏi xoá | Hộp "Xoá khoản chi này?", "{mô tả}, {số tiền}. Xoá rồi không lấy lại được." | "Huỷ", "Xoá" |
| Xoá lỗi, mất mạng | Ở lại màn, dải lỗi | "Thử lại" gửi lại lệnh xoá |
| Xoá xong | Màn đóng, snackbar "Đã xoá khoản chi" | Không |
| Đóng khi đã đổi | Hộp "Bỏ thay đổi vừa nhập?" | "Ở lại", "Bỏ" |

Tab không có trạng thái mới: đang tải, rỗng, lỗi, mất mạng như TASK-226 §4. Xoá khoản cuối cùng thì tab về "Chưa có chi tiêu nào".

**Dòng "Ở đâu":** tên nơi đã gắn, chưa gắn thì "Chọn một nơi trong lịch trình". Mở biểu mẫu từ một hoạt động (RD-57h) thì vẫn chỉ đọc như TASK-226.

**Tấm "Ở đâu":** các hoạt động trong lịch theo ngày rồi theo giờ, mỗi dòng có tên nơi, phụ "{ngày} thg {tháng}, {giờ}"; trên cùng là "Không gắn nơi nào"; dòng đang chọn có dấu chọn. Tấm mở ra cuộn tới ngày đang chọn ở "Ngày chi".

Dòng phụ của khoản chi trên tab: có gắn nơi thì là tên nơi, không thì tên nhóm; dài quá thì cắt một dòng.

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Nút xoá đọc là "Xoá khoản chi". Dòng khoản chi trên tab đọc thêm là nút.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/expense/trips/{tripId}`, có `Authorization: Bearer`.

**`PATCH …/expenses/{expenseId}`** (§2.4), `Content-Type: application/merge-patch+json`, không có `Idempotency-Key`.

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `version` | integer ≥ 1 | ✔ | `version` của bản đang sửa |
| `amountVnd` | integer 1 → 10.000.000.000 | — | Khi đã đổi |
| `category` | enum §3.3 | — | Khi đã đổi |
| `description` | string ≤ 100, null | — | Khi đã đổi; xoá trắng thì gửi `null` |
| `date` | `YYYY-MM-DD` | — | Khi đã đổi |
| `activityId` | UUIDv7, null | — | Khi đã đổi; "Không gắn nơi nào" thì gửi `null` |

`200`: `ExpenseSaved` §3.4, như phản hồi ghi mới ở TASK-226 §5; `version` tăng 1.

**`DELETE …/expenses/{expenseId}`** (§2.5), không có thân. `200`:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Bỏ khoản khỏi danh sách |
| `deletedAt` | ISO UTC | — | Không đọc |
| `summary` | `ExpenseSummary` §3.1 | — | Khối tổng |

**`POST …/expenses`** (§2.3): như TASK-226, thêm `activityId` khi người dùng chọn nơi ở biểu mẫu mở từ tab.

Danh sách nơi lấy từ lịch RD-63 đang mở, không gọi thêm: mã hoạt động, tên nơi, ngày, giờ bắt đầu của mọi hoạt động trong các ngày.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Ai sửa, xoá được:** Trưởng nhóm và Người sửa, kể cả khoản người khác ghi (CQ-D17). Người xem bị máy chủ từ chối; TASK-228 ẩn lối.
2. **Chỉ gửi phần đã đổi.** Đổi rồi đặt lại như cũ thì coi là chưa đổi. Riêng ngày chi: khoản đang ở "Trước chuyến đi" mà chọn lại "Trước chuyến đi" thì giữ ngày gốc; khoản có ngày sau ngày cuối của lịch (từ check-in, hoặc lịch đã rút ngắn) hiện đúng ngày đó và giữ nguyên tới khi chọn ngày khác; tấm "Ngày chi" có thêm một dòng cuối cho ngày gốc này, đang được chọn, để đổi nhầm thì chọn lại được.
3. **Mô tả đang là tên nhóm** của chính khoản đó theo chữ contract (máy chủ tự điền, TASK-226 §6 luật 2): ô Mô tả để trống, hộp xoá hiện tên nhóm theo design. Không gõ gì mà đổi nhóm thì không gửi `description`, máy chủ tự đổi theo nhóm mới.
4. **Xung đột (409):** "Tải lại" đọc lại cả tổng hợp và danh sách, lấy bản mới theo mã khoản chi; tab bên dưới theo bản mới dù người dùng không lưu nữa. Ô người dùng chưa đụng thì theo bản mới, ô đã đổi thì giữ; lần lưu sau dùng `version` mới. Nếu bản mới đã giống hết phần người dùng đã đổi (lần gửi trước đã vào máy chủ) thì đóng màn, báo "Đã lưu".
5. **Khoản không còn:** `PATCH` trả `404 EXPENSE_NOT_FOUND`, hoặc "Tải lại" không thấy khoản, thì đóng màn, báo và đọc lại tab. Đọc lại lỗi thì tab ở trạng thái lỗi có "Thử lại", vì không còn số tổng nào đúng để giữ; luật 6 cũng vậy.
6. **Xoá lần nữa:** `DELETE` trả `404 EXPENSE_NOT_FOUND` thì coi là đã xoá, báo "Đã xoá khoản chi" và đọc lại tab.
7. **Đổi ngày chi** thì đọc lại danh sách để đúng thứ tự của máy chủ. Đọc lại lỗi thì giữ danh sách đang có, khoản vừa sửa cập nhật tại chỗ. Các thay đổi khác cũng cập nhật tại chỗ. So `expenseCount` như TASK-226 §6 luật 5.
8. **Chọn nơi chỉ gắn nơi,** không tự đổi ngày hay nhóm người dùng đã chọn.
9. **Nơi đã bị xoá khỏi lịch:** máy chủ trả `activityId = null`, dòng "Ở đâu" về chưa chọn. Lưu gặp `EXPENSE_ACTIVITY_INVALID` thì dòng "Ở đâu" về chưa chọn, giữ các ô khác để người dùng lưu lại.
10. **Khoản do bài check-in tạo** sửa, xoá như khoản khác; bài check-in giữ nguyên.
11. **Ngân sách:** báo ngưỡng theo `budgetAlert.crossed` như TASK-226 §6 luật 1; xoá thì không báo ngưỡng.
12. **Không ghi log** mô tả, số tiền, tên nơi.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `EXPENSE_VERSION_CONFLICT` | 409 | Khoản chi vừa được người khác sửa. | The expense was changed by someone else. | Dải lỗi, "Tải lại" (§6 luật 4) |
| `EXPENSE_NOT_FOUND` | 404 | Không tìm thấy khoản chi này. | Expense not found. | Sửa: §6 luật 5. Xoá: §6 luật 6 |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldErrors) | Khoản chi chưa hợp lệ. | The expense is invalid. | Như TASK-226 §7 |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. | Lỗi dưới dòng "Ở đâu" (§6 luật 9) |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. | Như TASK-226 §7 |
| `TRIP_NOT_FOUND` | 404 | theo `trip-api.md` §4 | theo `trip-api.md` §4 | Như TASK-226 §7; đóng màn thì tab đọc lại |
| Mất mạng, 5xx, thân lạ | — | — | — | Dải lỗi chung, "Thử lại"; giữ phần đã nhập |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log dữ liệu chi tiêu.
- Rule 04: vùng chạm từ 48dp, chữ 130%, tiền `1.250.000 đ`.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T227-1** WHEN bấm một khoản chi ở tab THE SYSTEM SHALL mở "Sửa chi tiêu" điền sẵn đúng số tiền, nhóm, mô tả, ngày, nơi của khoản đó, nút "Lưu" mờ.
- **AC-T227-2** WHEN lưu thay đổi hợp lệ THE SYSTEM SHALL gửi `version` và chỉ các phần đã đổi, đóng màn, cập nhật khoản và khối tổng theo máy chủ, báo theo ngưỡng ngân sách.
- **AC-T227-3** IF máy chủ báo người khác vừa sửa THEN THE SYSTEM SHALL giữ phần đang nhập và hiện "Tải lại"; WHEN bấm "Tải lại" THE SYSTEM SHALL lấy bản mới, giữ các ô người dùng đã đổi và không tự gửi lại.
- **AC-T227-4** WHEN bấm xoá THE SYSTEM SHALL hỏi xác nhận; WHEN đồng ý THE SYSTEM SHALL xoá trên máy chủ, bỏ khoản khỏi danh sách, cập nhật khối tổng và báo "Đã xoá khoản chi" (AC-CD-54.5); WHEN chọn "Huỷ" THE SYSTEM SHALL không gửi gì.
- **AC-T227-5** IF xoá lỗi hoặc mất mạng THEN THE SYSTEM SHALL giữ khoản chi, ở lại màn và cho thử lại.
- **AC-T227-6** WHEN chọn một nơi ở tấm "Ở đâu" rồi lưu THE SYSTEM SHALL gắn khoản chi với hoạt động đó và hiện khoản ở mục "Chi tiêu" của RD-57 (AC-CD-54.4); WHEN chọn "Không gắn nơi nào" THE SYSTEM SHALL bỏ gắn.
- **AC-T227-7** IF khoản chi đã bị người khác xoá THEN THE SYSTEM SHALL đóng màn, báo và đọc lại tab.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC |
|---|---|---|---|
| TC-01 | Kho: sửa số tiền; sửa nhóm khi mô tả là tên nhóm; xoá trắng mô tả; bỏ gắn nơi | Thân lần lượt chỉ có `version` và `amountVnd`; `category`; `description: null`; `activityId: null`. Đúng kiểu `application/merge-patch+json` | 2, 6 |
| TC-02 | Kho: xoá trả `200`, `404 EXPENSE_NOT_FOUND`, mất mạng, 5xx | Đọc được `summary`; `ApiFailure` có mã; `OfflineFailure`; `ServerFailure` | 4, 5 |
| TC-03 | Bấm khoản "Bữa tối" 450.000 | Màn điền sẵn đủ năm phần; "Lưu" mờ; đổi rồi đặt lại như cũ thì "Lưu" lại mờ | 1 |
| TC-04 | Bấm khoản có mô tả "Đi lại", nhóm `transport` | Ô Mô tả trống; đổi sang Vé rồi lưu thì không gửi `description` | 1, 2 |
| TC-05 | Đổi 450.000 thành 500.000, lưu; đổi ngày, lưu | Lần đầu: khoản và khối tổng đổi, không đọc lại danh sách, "Đã lưu". Lần sau: đọc lại danh sách một lần | 2 |
| TC-06 | Lưu gặp 409; "Tải lại" mất mạng, bấm lần nữa thì trả bản có số tiền khác, người dùng chỉ đổi mô tả | Lần đầu dải đổi sang câu mất mạng, vẫn có "Tải lại". Lần sau mô tả người dùng còn, số tiền và khối tổng theo bản mới; lần lưu sau gửi `version` mới | 3 |
| TC-07 | Lưu mất mạng → "Thử lại" gặp 409 → "Tải lại" trả bản đã giống phần đã đổi | Màn đóng, "Đã lưu", không gửi thêm `PATCH` | 3 |
| TC-08 | Xoá: "Huỷ"; đồng ý; đồng ý gặp `404`; đồng ý gặp mất mạng rồi "Thử lại" | Không gửi; khoản biến mất, tổng theo `summary`, "Đã xoá khoản chi"; coi là đã xoá và đọc lại tab; ở lại màn rồi xoá được | 4, 5 |
| TC-09 | Xoá khoản duy nhất | Tab hiện "Chưa có chi tiêu nào" | 4 |
| TC-10 | Thêm từ tab, chọn nơi ở ngày 2; sửa khoản khác sang "Không gắn nơi nào" | `POST` có `activityId`; `PATCH` có `activityId: null`; ngày và nhóm giữ nguyên; dòng phụ trên tab đổi theo | 6 |
| TC-11 | Lưu gặp `EXPENSE_ACTIVITY_INVALID`; `EXPENSE_NOT_FOUND`; `TRIP_NOT_EDITOR` | Dòng "Ở đâu" về chưa chọn, có lỗi dưới dòng; màn đóng và đọc lại tab; dải lỗi không có "Thử lại" | 6, 7 |
| TC-12 | Chữ 130% ở khung 360dp: màn Sửa, tấm "Ở đâu" có tên nơi dài; nhãn đọc của nút xoá | Không tràn; "Xoá khoản chi" | 1 |
| TC-13 | Khoản ngày 01/12 của chuyến đi 12/12 đến 14/12: mở tấm "Ngày chi", chọn lại "Trước chuyến đi"; khoản ngày 16/12: mở màn Sửa, chọn 13/12 rồi chọn lại 16/12, đổi số tiền, lưu | Vẫn coi là chưa đổi ngày, "Lưu" mờ; tấm có dòng "16 thg 12" ở cuối, `PATCH` không có `date` | 1, 2 |
| TC-14 | Staging thật: trong chuyến do ca test tự tạo, đọc tổng hợp, ghi 1.000 đ, gửi lại cùng khoá, đọc danh sách, sửa, gửi lại `version` cũ, xoá, xoá lần nữa; xong xoá chuyến | Tổng tăng 1.000 và chỉ một khoản; sửa `200`; `409`; xoá `200`; `404` | 2, 3, 4 |

- **Smoke:** SP-72 trong `TEST_PLAN.md`.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1 (Sang chốt 31/12/2026).** Hỏi xác nhận rồi xoá, không có "Hoàn tác". Design RD-22 trước đó ghi snackbar "Hoàn tác" 6 giây; page spec và MASTER §5 sửa cùng PR này. Lý do: máy chủ xoá hẳn, không có route khôi phục.
- **A2.** Contract có `details.currentExpense` khi xung đột, nhưng tầng mạng chung của app chưa đọc phần này. Phiếu đọc lại từ máy chủ thay vì sửa tầng mạng, tốn thêm lời gọi ở trường hợp hiếm.
- **A3.** Hoạt động ở "gợi ý chưa xếp giờ" không có trong tấm "Ở đâu", vì contract chỉ nhận hoạt động đang có trong lịch.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_expense/domain/trip_expense.dart` — sửa (phần thay đổi, hai hàm sửa và xoá)
- `lib/core/shared/trip_expense/data/dto/expense_dto.dart` — sửa (phản hồi xoá)
- `lib/core/shared/trip_expense/data/dto/expense_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/dto/expense_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_expense/data/expense_mapper.dart` — sửa
- `lib/core/shared/trip_expense/data/remote_trip_expense_repository.dart` — sửa
- `lib/features/expense/state/expense_tab_controller.dart` — sửa
- `lib/features/expense/presentation/expense_tab.dart` — sửa (bấm khoản chi, dòng phụ có nơi)
- `lib/features/expense/presentation/expense_form_screen.dart` — sửa (chế độ sửa, xoá, dòng "Ở đâu")
- `lib/features/expense/presentation/expense_place_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (đưa danh sách nơi của lịch vào tab)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_expense_repository.dart` — sửa
- `test/core/shared/trip_expense/remote_trip_expense_repository_test.dart` — sửa
- `test/features/expense/expense_tab_test.dart` — sửa
- `test/features/expense/expense_form_screen_test.dart` — tạo mới
- `test/staging/trip_expense_staging_test.dart` — tạo mới

Tổng 19 file, trong đó 4 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
