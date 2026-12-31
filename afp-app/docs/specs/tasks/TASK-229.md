# TASK-229: Ghi chi tiêu nhanh từ menu nút giữa và nút cộng của lịch

**Complexity**: M (công ~5h; 1 tấm mới, không endpoint mới) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-226-chi-tieu (4/4) — TASK-226 xem tab, ghi khoản chi → TASK-227 sửa, xoá, gắn nơi trong lịch → TASK-228 đặt ngân sách, ẩn nút với Người xem → **TASK-229 ghi nhanh từ menu nút giữa và nút cộng của lịch**
**Dependencies**: TASK-227 (blocks) — biểu mẫu có dòng "Ở đâu" · TASK-228 (blocks) — vai trò, để ẩn mục ở lịch với Người xem · `expense-api.md` v0.1, `trip-api.md` v0.7 (contract, đã ký, staging có route)
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main` và TASK-045, 046 không triển khai nữa: cùng chuỗi, làm lần lượt với TASK-226, TASK-227 (`lib/features/expense/presentation/expense_form_screen.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`) và TASK-228 (`lib/features/itinerary/presentation/itinerary_screen.dart`, `docs/progress/BLOCKERS.md`); TASK-107 (`lib/features/itinerary/presentation/add_to_itinerary_sheet.dart`, `lib/features/itinerary/presentation/day_plan_view.dart`) và TASK-181 (`lib/features/itinerary/presentation/day_plan_view.dart`) làm được bất cứ lúc nào nên phiếu vào sau gộp `main`; TASK-034, TASK-039, TASK-040, TASK-048 chờ backend nên làm sau. Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt cách tách ngày 31/12/2026 (journal `2026-12-31-phieu-chi-tieu-rd-22.md`). Nhận phần "Thêm chi tiêu" của B-32 và mục (a) của B-10. `/task-review` 31/12/2026: PASS sau ba lượt soát. Sang duyệt 31/12/2026.

## 1. Mục đích & Phạm vi

Đang đi chơi mà muốn ghi khoản chi thì phải mở chuyến, sang tab Chi tiêu rồi mới bấm "+". Phiếu này cho ghi ngay từ hai nơi người dùng hay đứng: menu nút giữa thanh dưới, và nút cộng ở lịch từng ngày.

**Trong phạm vi**
- Bật mục "Thêm chi tiêu" ở menu nút giữa (đang ghi "Sắp có"), hỏi chi cho chuyến nào khi có nhiều chuyến.
- Thêm mục "Chi tiêu" vào menu nút cộng của RD-63.

**Ngoài phạm vi**
- Mục "Tham gia chuyến đi" ở menu nút giữa: vẫn "Sắp có", chờ RD-13 (B-32).
- "Ghi vào Chi tiêu" ở check-in (RD-50m): đi cùng phần gắn chuyến của check-in (B-10, B-43).
- Nút "+" của màn Ví (RD-22l): contract chưa có Ví.
- Tạo chuyến mới từ tấm chọn chuyến: chỉ dẫn sang màn tạo chuyến đã có.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-54: ghi khoản chi, AC-CD-54.1, 54.2, 54.4 |
| Feature List | F-54 |
| Userflow | UF-09 · UF-05 (RD-63l) |
| CR | CR-029 |
| Design | `specs/afp-design/app/pages/rd-22-chi-tieu.md` ("Đi vào và đi ra"; câu "Chi cho chuyến nào?") · `rd-63-lich-tung-ngay.md` khung RD-63l · menu nút giữa: Sang chốt 28/12/2026, journal `2026-12-28-menu-nut-giua-la-ca.md` |
| Contract | `afp-ecosystem/api-contracts/trip-api.md` v0.7 §2.3, §2.4, §3.4, §3.5 · `expense-api.md` v0.1 §2.3 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU): Trưởng nhóm, Người sửa |
| Chain | TASK-226, 227 dựng biểu mẫu mà phiếu này mở · TASK-228 cho biết vai trò |

## 3. Yêu cầu chức năng

- **FR-T229-1 — Menu nút giữa.** Mục "Thêm chi tiêu" bấm được. Có một chuyến thì mở thẳng biểu mẫu của chuyến đó; có từ hai chuyến thì hỏi trước.
- **FR-T229-2 — Tấm "Chi cho chuyến nào?".** Danh sách chuyến của tôi, chuyến đang đi ở trên cùng. Chọn xong mở biểu mẫu của chuyến đó.
- **FR-T229-3 — Nút cộng của lịch.** Menu RD-63l thêm mục "Chi tiêu", mở biểu mẫu với ngày đang xem.
- **FR-T229-4 — Sau khi lưu.** Về đúng màn đang đứng, báo như TASK-226. Từ menu nút giữa có thêm nút "Xem" mở chuyến đó.

## 4. Giao diện & Trạng thái

**Menu nút giữa:** "Thêm chi tiêu" sáng như "Check-in", "Tạo lịch trình"; chỉ còn "Tham gia chuyến đi" ghi "Sắp có".

**Tấm "Chi cho chuyến nào?"** (hiện sau khi bấm "Thêm chi tiêu"):

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Vòng chờ trong tấm | Đóng tấm |
| Có đúng một chuyến | Không dừng ở tấm, mở luôn biểu mẫu | — |
| Có từ hai chuyến | Mỗi dòng: tên chuyến, khoảng ngày; chuyến đang đi có nhãn "Đang đi" | Chọn một chuyến |
| Chưa có chuyến nào | "Bạn chưa có chuyến đi nào.", nút "Tạo lịch trình" | Mở màn tạo chuyến (RD-31) |
| Lỗi máy chủ | Câu lỗi chung | "Thử lại" |
| Mất mạng | Câu mất mạng chung | "Thử lại" |

Thứ tự: đang đi, sắp đi (gần ngày đi nhất trước), đã đi (mới về trước), như Chuyến đi của tôi (RD-11). Danh sách dài thì cuộn trong tấm.

**Menu nút cộng RD-63l:** thêm mục "Chi tiêu" ở cuối, biểu tượng đồng xu như menu nút giữa. Người xem không thấy mục này.

**Biểu mẫu:** màn Thêm chi tiêu của TASK-226, 227, khác ở giá trị điền sẵn. Nút của ngày trống ở RD-63 mở cùng menu với nút cộng nên cũng có mục "Chi tiêu".

| Mở từ | Ngày chi | Ở đâu |
|---|---|---|
| Menu nút giữa | Mặc định theo TASK-226 §4 | Ẩn, vì chưa đọc lịch của chuyến |
| Nút cộng của lịch | Ngày đang xem | Chọn được, như mở từ tab |

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn. Trình đọc màn hình đọc mỗi dòng chuyến thành một nút: tên, khoảng ngày, "Đang đi" nếu có.

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/trip/trips`** (`trip-api.md` §2.3): dùng lại phần đọc danh sách của RD-11, `limit = 50`, đọc tới khi đủ `pagination.total`. Các field dùng ở tấm, đều đã đọc từ trước:

| `TripSummary` §3.5 | Kiểu | Null | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Chuyến để ghi |
| `destinations[].name`, `order` | string, integer | — | Tên chuyến như RD-11 |
| `startDate`, `endDate` | `YYYY-MM-DD` | — | Khoảng ngày, nhóm Đang đi / Sắp đi / Đã đi, các ngày ở tấm "Ngày chi" |
| `hasItinerary` | boolean | — | Có nút "Xem" sau khi lưu hay không |

**`GET /api/app/v1/trip/trips/{tripId}`** (`trip-api.md` §2.4): đọc `myRole` qua nguồn vai trò của TASK-228 khi mở RD-63 của chuyến đã lưu trên máy chủ. Không chờ kết quả mới hiện lịch.

**`POST /api/app/v1/expense/trips/{tripId}/expenses`** (`expense-api.md` §2.3): như TASK-226 §5; từ nút cộng của lịch thì `activityId` như TASK-227 §5.

Không thêm endpoint hay field nào.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Hỏi chuyến khi có từ hai chuyến,** kể cả khi có đúng một chuyến đang đi: chi trước cho chuyến sắp tới là việc thường gặp.
2. **Ngày đi, ngày về** luôn có theo contract. Chuyến thiếu một trong hai thì không hiện trong tấm.
3. **Chuyến chưa có lịch** vẫn ghi được từ menu nút giữa. Tab Chi tiêu của chuyến đó hiện khi chuyến có lịch (TASK-226 §1), nên sau khi lưu nút "Xem" chỉ có với chuyến đã có lịch.
4. **"Xem"** mở Lịch trình chuyến ở tab Chi tiêu.
5. **Ghi từ nút cộng** khi đang ở tab Lịch trình; mở tab Chi tiêu sau đó thì đọc mới (TASK-226 §6 luật 8) nên thấy khoản vừa ghi.
6. **Người xem:** mục "Chi tiêu" ở nút cộng ẩn theo vai trò của TASK-228; chưa đọc được vai trò thì vẫn hiện, máy chủ từ chối thì báo. Tấm chọn chuyến chưa lọc theo vai trò vì danh sách chuyến của app chưa đọc `myRole`; máy chủ từ chối thì hiện dải lỗi trên biểu mẫu. Việc lọc đi cùng phần nối RD-13.
7. **Đóng tấm hoặc bỏ biểu mẫu** thì về màn cũ, không gửi gì.
8. **Không ghi log** tên chuyến, mô tả, số tiền.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| Đọc danh sách chuyến: mất mạng, 5xx, thân lạ | — | — | — | Trạng thái lỗi trong tấm, "Thử lại" |
| `TRIP_NOT_FOUND` | 404 | theo `trip-api.md` §4 | theo `trip-api.md` §4 | Như TASK-226 §7 |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. | Như TASK-226 §7 |
| Mã khác khi ghi | — | — | — | Như TASK-226 §7, TASK-227 §7 |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

## 8. NFR liên quan

- NFR-02: không ghi log dữ liệu chuyến và chi tiêu.
- Rule 04: tấm chọn chuyến đủ bốn trạng thái; vùng chạm từ 48dp; chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T229-1** WHEN mở menu nút giữa THE SYSTEM SHALL cho bấm "Thêm chi tiêu" và chỉ còn "Tham gia chuyến đi" ghi "Sắp có".
- **AC-T229-2** WHEN bấm "Thêm chi tiêu" mà có đúng một chuyến THE SYSTEM SHALL mở biểu mẫu của chuyến đó; WHEN có từ hai chuyến THE SYSTEM SHALL hiện "Chi cho chuyến nào?" với chuyến đang đi ở trên cùng.
- **AC-T229-3** WHEN chưa có chuyến nào THE SYSTEM SHALL báo và cho mở màn tạo chuyến.
- **AC-T229-4** WHILE đang tải, IF lỗi, IF mất mạng THEN THE SYSTEM SHALL hiện đúng trạng thái của tấm ở §4 và cho thử lại.
- **AC-T229-5** WHEN bấm nút cộng ở lịch rồi chọn "Chi tiêu" THE SYSTEM SHALL mở biểu mẫu với ngày đang xem; WHEN người xem là Người xem THE SYSTEM SHALL không hiện mục này.
- **AC-T229-6** WHEN lưu xong THE SYSTEM SHALL về màn đang đứng và báo như TASK-226; WHEN ghi từ menu nút giữa cho chuyến đã có lịch THE SYSTEM SHALL có nút "Xem" mở tab Chi tiêu của chuyến.

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC |
|---|---|---|---|
| TC-01 | Mở menu nút giữa ở Trang chủ, Khám phá, Tài khoản | "Thêm chi tiêu" bấm được; đúng một mục "Sắp có" | 1 |
| TC-02 | Một chuyến → "Thêm chi tiêu" | Mở thẳng biểu mẫu của chuyến đó, không có dòng "Ở đâu" | 2 |
| TC-03 | Bốn chuyến: đã đi, sắp đi 20/01, đang đi, sắp đi 05/01 | Thứ tự: đang đi, 05/01, 20/01, đã đi; dòng đầu có "Đang đi"; chọn dòng ba thì biểu mẫu đúng chuyến 20/01 | 2 |
| TC-04 | Không có chuyến; lỗi máy chủ rồi "Thử lại"; mất mạng | "Bạn chưa có chuyến đi nào." và mở được RD-31; đọc lại danh sách; câu mất mạng | 3, 4 |
| TC-05 | Lưu từ menu nút giữa cho chuyến có lịch, chuyến chưa có lịch | Về màn cũ, "Đã lưu"; có "Xem" mở đúng tab Chi tiêu; không có "Xem" | 6 |
| TC-06 | RD-63 chưa đọc được vai trò, bấm nút cộng rồi lưu, máy chủ trả `TRIP_NOT_EDITOR` | Lịch hiện ngay; menu có "Chi tiêu"; biểu mẫu có dải lỗi, nút "Đóng" | 5 |
| TC-07 | RD-63 đang xem ngày 2 → nút cộng → "Chi tiêu" → lưu → mở tab Chi tiêu | Biểu mẫu có ngày 2 và dòng "Ở đâu"; khoản mới nằm ở ngày 2 | 5, 6 |
| TC-08 | RD-63 với Người xem | Menu nút cộng không có "Chi tiêu"; bốn mục cũ giữ nguyên | 5 |
| TC-09 | Chữ 130% ở khung 360dp: tấm chọn chuyến có tên dài, menu nút cộng năm mục | Không tràn, cuộn được | 2, 5 |

- **Ca cũ đổi theo AC-T229-1:** `test/app/quick_action_menu_test.dart` (AC3) và `test/app/tab_screens_quick_menu_test.dart` đang chờ hai mục "Sắp có", nay còn một. Các kỳ vọng khác của hai file giữ nguyên.
- **Smoke:** SP-72 trong `TEST_PLAN.md`, phần ghi nhanh.
- Không có AI nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1.** Câu "Chi cho chuyến nào?" lấy từ page spec RD-22 (nút "+" của Ví, "khi có từ 2 chuyến"), dùng cho menu nút giữa vì cùng một việc.
- **A2.** Biểu mẫu mở từ menu nút giữa không có dòng "Ở đâu": muốn có phải đọc thêm lịch của chuyến, làm chậm lối ghi nhanh. Gắn nơi sau được ở màn Sửa (TASK-227).
- **A3.** Luồng ghi nhanh trả kết quả về `app_tab_bar.dart`, nơi báo và mở "Xem", như luồng Check-in đang làm, để `expense` không import `itinerary`.
- **A4.** Vào `main` thì B-32 chỉ còn "Tham gia chuyến đi", B-10 chỉ còn "Ghi vào Chi tiêu" ở check-in.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/app/shell/quick_action_menu.dart` — sửa (bật mục "Thêm chi tiêu")
- `lib/app/shell/app_tab_bar.dart` — sửa (mở luồng ghi nhanh, báo sau khi lưu, nút "Xem")
- `lib/features/expense/state/quick_expense_controller.dart` — tạo mới
- `lib/features/expense/presentation/quick_expense_flow.dart` — tạo mới (tấm chọn chuyến, mở biểu mẫu, trả kết quả)
- `lib/features/expense/presentation/expense_form_screen.dart` — sửa (ngày điền sẵn)
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa (mục "Chi tiêu" ở RD-63l)
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (mở biểu mẫu từ menu nút cộng)
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa (mở sẵn tab Chi tiêu; vai trò cho menu nút cộng)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/app/quick_action_menu_test.dart` — sửa
- `test/app/tab_screens_quick_menu_test.dart` — sửa
- `test/features/expense/quick_expense_flow_test.dart` — tạo mới
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa
- `docs/progress/BLOCKERS.md` — sửa (B-32, B-10)

Tổng 16 file, trong đó 2 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`) và `docs/progress/CHECKLIST-TINH-NANG.md` sửa cùng PR theo rule 13, không tính vào số file trên.
