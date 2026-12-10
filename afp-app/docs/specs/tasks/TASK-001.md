# TASK-001: Design system nền — token, theme và định dạng hiển thị
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-001-design-system (1/6) — 1/6 token + theme + định dạng (task này) · 2/6 nút và trường nhập · 3/6 chọn lựa · 4/6 khung và phản hồi · 5/6 nhãn và chi phí · 6/6 khối lịch trình (2/6–6/6 chưa viết phiếu)
**Dependencies**: none
**Parallel**: yes — §12 rời hoàn toàn mọi task cùng nhóm việc `Nền` (đã kiểm bằng task-collision.sh, 10/12/2026: chưa có task app nào khác). Các task 2/6–6/6 của chain sẽ ghi `TASK-001 (blocks)` vì cần token.

## 1. Mục đích & Phạm vi

Dựng lớp nền giao diện mà mọi component và mọi màn sau này dùng chung: token theo `MASTER.md` §3, theme Material 3 lấy từ token, và hàm định dạng tiền, ngày, giờ theo `MASTER.md` §8. Sau task này, component chỉ lấy màu, chữ và khoảng cách qua token, không viết giá trị cứng.

**In-scope:**
- Token màu (§3.1) theo tên vai trò. Giá trị là **màu trung tính tạm**, gom ở một file, mỗi dòng ghi `⏳ chờ brand`. Khi có brand thì chỉ sửa file đó.
- Token chữ (§3.2), khoảng cách, bo góc, độ nổi, vùng chạm, lề (§3.3) với giá trị đề xuất của MASTER.
- `ThemeData` Material 3 lấy từ token, cộng một `ThemeExtension` cho các vai trò Material không có sẵn (warning, success, info, text.muted, focus, map.day.1…14).
- Hàm định dạng thuần (không phụ thuộc widget): tiền VND, ngày lịch, ngày kèm thứ, giờ địa phương, số ngày.
- Gắn theme vào `MaterialApp` trong `lib/main.dart`.

**Out-of-scope:**
- Mọi component của MASTER §4 (task 2/6–6/6 của chain).
- Màn gallery để xem component: cần flavor `dev`, mà app chưa có flavor (xem §11 Q-03).
- Phông chữ riêng: `type.family` chờ brand, nên tạm dùng phông mặc định của hệ thống (Roboto trên Android, đủ dấu tiếng Việt). Không thêm tệp phông.
- Chế độ tối (MASTER §3.1: GĐ1 chưa yêu cầu).
- l10n/ARB: task này không có chuỗi hiển thị nào ngoài hậu tố tiền và viết tắt thứ trong ngày, vốn là quy ước định dạng chứ không phải câu chữ (xem §6).
- Package mới: không thêm. Không dùng `intl` vì `intl` không có trong `02-tech-stack.md`.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | Nền cho mọi F-GD1 có màn (MASTER §10) | Task nền của chain; giá trị người dùng thấy được qua định dạng tiền và ngày ở F-GD1-24, 26 |
| BRD / PRD-GD1 | AC-F24.5 (VND số nguyên) · BRULE-ATP-02, 14 · BRULE-ATP-03 (số ngày tính cả ngày đi và về) · BRULE-ATP-04 (giờ địa phương tại điểm đến) | FR-T001-4, 5 |
| NFR | NFR-AP-04 (vùng chạm ≥48dp, cỡ chữ 130% không vỡ) · NFR-GD1-09 (tiếng Việt) · MASTER §9 (tương phản WCAG 2.1 AA) | FR-T001-1, 2, 3 |
| ADR | ADR-E01 (Flutter, Material 3) | |
| Contract | `_conventions.md` §2: tiền VND số nguyên (`…Vnd`); ngày `YYYY-MM-DD`; giờ `HH:mm` kèm `timezone` IANA | Chỉ định dạng đầu vào, không gọi API |
| Design | `afp-design/app/MASTER.md` **v0.3** §3 token · §8 định dạng · §9 trợ năng · export: chưa có (token không có export riêng) | |
| Chain | CH-001-design-system | Task này là đầu chain, chặn 2/6–6/6 |

## 3. Yêu cầu chức năng

- **FR-T001-1 — Token màu.** Có đủ 17 token màu của MASTER §3.1 v0.3 (gồm `warning`, `on-warning-container`, `warning-container`; `color.map.day.1…14` tính là một token). Mỗi token có một giá trị tạm, ghi nhãn `⏳ chờ brand` ngay trên dòng khai báo. Giá trị tạm phải đạt các ràng buộc tương phản trong cột "Ràng buộc" của MASTER §3.1 và §9.
- **FR-T001-2 — Token chữ và kích thước.** `type.title.lg` 22sp/28 · `type.title.md` 16sp/24 đậm · `type.body` 16sp/24 · `type.body.sm` 14sp/20 · `type.label` 14sp/20 đậm vừa · `type.money` 18sp/24 đậm, số đều độ rộng (tabular figures). `space.1…6` = 4·8·12·16·24·32 dp; `radius.sm/md/lg` = 4·8·16 dp; `elevation.card/sheet/dialog` = 1·3·6; `size.touch.min` = 48 dp; `layout.gutter` = 16 dp.
- **FR-T001-3 — Theme.** `AppTheme.light()` trả `ThemeData` Material 3. `ColorScheme` và `TextTheme` lấy từ token, và gắn `ThemeExtension` cho các vai trò ngoài `ColorScheme`. Vùng chạm tối thiểu của nút là 48 dp (`materialTapTargetSize: padded`). `lib/main.dart` dùng `AppTheme.light()`.
- **FR-T001-4 — Định dạng tiền.** `formatVnd(int)`: số nguyên ≥0 → dấu chấm phân nghìn + hậu tố theo MASTER §8 (`7.000.000 đ`). Không làm tròn thành "triệu". Số âm → `ArgumentError`. Không nhận `null`: dữ liệu thiếu thì component hiện nhãn (MASTER §7), không gọi hàm này.
- **FR-T001-5 — Định dạng ngày giờ.** Đầu vào là chuỗi đúng dạng contract:
  - `formatCalendarDate('YYYY-MM-DD')` → `dd/MM/yyyy`.
  - `formatCalendarDateWithWeekday('YYYY-MM-DD')` → `T2…T7` hoặc `CN`, theo sau là `, dd/MM/yyyy`.
  - `formatLocalTime('HH:mm')` → `HH:mm` 24 giờ.
  - `formatDayCount(int)` → `{N} ngày`.
  - Không đổi múi giờ: giờ hiển thị đúng như máy chủ trả, vì đó đã là giờ địa phương tại điểm đến.
  - Chuỗi sai dạng → `FormatException`.
- **FR-T001-6 — Một nguồn duy nhất.** Giá trị token chỉ khai ở `lib/core/design_system/tokens/`. Ngoài thư mục đó, mã giao diện không được viết mã màu hay cỡ chữ cứng. Kiểm bằng test quét mã (TC-08).

## 4. Giao diện & Trạng thái

Không có màn. 4 trạng thái màn (rule 04) thuộc `StateView` ở task 4/6. Task này chỉ kiểm theme ở cỡ chữ 130% bằng widget test (TC-06).

## 5. Giao diện tích hợp & Dữ liệu

n/a — không gọi API. Chỉ dùng **dạng** dữ liệu trong `_conventions.md` §2 làm đầu vào cho hàm định dạng: tiền `int` VND; ngày `YYYY-MM-DD`; giờ `HH:mm`.

## 5b. Data model & Migration

n/a — không lưu cục bộ (GĐ1 không có CSDL cục bộ, rule 02).

## 6. Quy tắc nghiệp vụ & Biên

- **Tiền:** chỉ định dạng, không làm tròn lại (rule 04, MASTER §8). Làm tròn dự phòng (AC-F24.6) là việc của máy chủ.
- **Số ngày:** hàm nhận số ngày máy chủ đã tính (cả ngày đi và ngày về, BRULE-ATP-03), không tự tính lại từ khoảng ngày.
- **Giờ:** không dùng `DateTime.toLocal()`. Giờ theo múi giờ điểm đến (BRULE-ATP-04), nên máy đặt múi giờ khác vẫn hiện đúng giờ máy chủ trả.
- **Thứ trong ngày:** T2 là thứ Hai, …, T7 là thứ Bảy, CN là Chủ nhật. Tính từ ngày lịch, không phụ thuộc múi giờ của máy.
- **Màu tạm:** không phải màu thương hiệu, không được dùng làm căn cứ duyệt thiết kế. Có brand thì thay trong một file, rồi chạy lại TC-01.
- **Hậu tố tiền và viết tắt thứ:** đây là quy ước định dạng (MASTER §8), giữ trong hàm định dạng, không đưa vào ARB. Khi thêm ngôn ngữ thứ hai (ngoài GĐ1) thì xem lại.

## 7. Xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| `formatVnd` nhận số âm | `ArgumentError`: lỗi lập trình, không hiện cho người dùng |
| Ngày/giờ sai dạng contract | `FormatException`: tầng data bắt và chuyển thành `Failure` (rule 04), không để lọt lên view |

Không có `error_code` máy chủ.

## 8. NFR liên quan

- NFR-AP-04: vùng chạm ≥48 dp; cỡ chữ 130% không vỡ bố cục.
- MASTER §9: chữ ≥4.5:1 (chữ ≥18sp đậm: ≥3:1); viền trường, icon trạng thái, focus ≥3:1.
- NFR-GD1-09: định dạng tiếng Việt.

## 9. Acceptance Criteria (EARS)

- [ ] WHEN theme được dựng THE SYSTEM SHALL lấy mọi màu, cỡ chữ, khoảng cách từ token ở `lib/core/design_system/tokens/`, và mọi giá trị màu tạm có nhãn `⏳ chờ brand`.
- [ ] WHEN kiểm tương phản các cặp màu trong MASTER §3.1 THE SYSTEM SHALL đạt ≥4.5:1 cho chữ (`text.primary`, `text.secondary`, `text.muted`, `on-primary`, `on-warning-container`) trên nền tương ứng, và ≥3:1 cho `border`, `focus`, `warning`, `error`.
- [ ] WHEN định dạng số tiền nguyên ≥0 THE SYSTEM SHALL hiện dấu chấm phân nghìn và hậu tố theo MASTER §8, không làm tròn.
- [ ] WHEN định dạng ngày `YYYY-MM-DD` THE SYSTEM SHALL hiện `dd/MM/yyyy`, và khi cần kèm thứ thì có tiền tố `T2…T7` hoặc `CN` đúng với ngày lịch.
- [ ] WHEN định dạng giờ `HH:mm` trên máy đặt múi giờ khác điểm đến THE SYSTEM SHALL hiện đúng giờ máy chủ trả, không quy đổi.
- [ ] WHEN cỡ chữ hệ thống 130% THE SYSTEM SHALL hiện các kiểu chữ token trong khung rộng 360 dp mà không tràn bố cục.

## 10. Test Cases (≥3)

- [ ] **TC-01** Tương phản: tính tỉ lệ WCAG cho từng cặp trong AC 2. Chữ ≥4.5:1: `text.primary`/`background`, `text.secondary`/`background`, `text.muted`/`surface`, `on-primary`/`primary`, `on-warning-container`/`warning-container`. Viền và icon ≥3:1: `border`/`background`, `focus`/`background`, `warning`/`background`, `error`/`background`. Mỗi cặp đạt ngưỡng của mình.
- [ ] **TC-02** `formatVnd`: `0` → `0 đ` · `999` → `999 đ` · `1000` → `1.000 đ` · `7000000` → `7.000.000 đ` · `2400000` → `2.400.000 đ` (AC-F24.8) · `1250000` → `1.250.000 đ` · `-1` → `ArgumentError`.
- [ ] **TC-03** Ngày: `2026-12-01` → `01/12/2026` · kèm thứ `2026-12-01` → `T3, 01/12/2026` · `2026-12-05` → `T7, 05/12/2026` · `2026-12-06` → `CN, 06/12/2026` · `2026-13-01` → `FormatException` · `01/12/2026` (sai dạng) → `FormatException`.
- [ ] **TC-04** Giờ: `08:00` → `08:00` · `21:30` → `21:30` · `00:00` → `00:00` · `8:00` → `FormatException` · `24:00` → `FormatException` · `12:60` → `FormatException`. Không phụ thuộc múi giờ: quét mã `lib/core/format/date_time_format.dart` không có `DateTime.now`, `toLocal`, `toUtc` (biến `TZ` không có tác dụng với `flutter test` trên Windows nên không dùng cách đổi múi giờ máy).
- [ ] **TC-05** Theme: `useMaterial3 == true` · cỡ chữ `TextTheme` khớp FR-T001-2 · `materialTapTargetSize == padded` · có `ThemeExtension` chứa đủ các vai trò ngoài `ColorScheme` · `formatDayCount(3)` → `3 ngày`.
- [ ] **TC-06** Cỡ chữ 130%: widget test dựng một cột mẫu gồm cả 6 kiểu chữ token, nội dung tiếng Việt có dấu, trong khung 360×640 dp, `textScaler` 1.3. Không có lỗi tràn bố cục.
- [ ] **TC-07** `lib/main.dart`: `MaterialApp.theme` là `AppTheme.light()`.
- [ ] **TC-08** Quét mã: ngoài `lib/core/design_system/tokens/` không có `Color(0x`, `Colors.` hay `fontSize:` trong `lib/`.
- [ ] **TC-09** Nhãn chờ brand: trong `lib/core/design_system/tokens/app_colors.dart`, mỗi dòng khai báo `Color(0x…)` có chú thích `⏳ chờ brand` trên cùng dòng; có đủ 17 token màu (FR-T001-1), trong đó `map.day` là một danh sách đúng 14 màu.
- [ ] UI: không có màn. Ảnh chụp máy thật của theme để ở task 4/6 hoặc khi có màn gallery (§11 Q-03).

**Map TEST_PLAN:** gián tiếp SP-02 (tiền và nhãn hiện đúng ở màn phương án). Task này kiểm phần định dạng.

## 11. Giả định & Câu hỏi mở

- ✅ **Q-01 — Hậu tố tiền (đã đóng 10/12/2026).** MASTER §8 ghi `7.000.000 đ`, `04-conventions.md` (afp-app) ghi `1.250.000 ₫`. Chủ dự án chốt tại phiên: dùng ` đ` theo MASTER. Rule 04 sửa cho khớp. Vết: journal travel-connect `docs/progress/journal/2026-12-10-design-system-chain.md`.
- ✅ **Q-02 — Ví dụ sai trong MASTER §8 (đã đóng 10/12/2026).** `T7, 01/12/2026` sai thứ (01/12/2026 là thứ Ba). Đã sửa thành `T3, 01/12/2026` trong MASTER v0.3.
- ✅ **Q-04 — Nền khối cảnh báo (đã đóng 10/12/2026).** MASTER v0.2 có `on-warning-container` mà không có nền container. Chủ dự án chốt thêm token `color.warning-container` (MASTER v0.3, chỉ thêm tên, không phát sinh `CASC-E`).
- 🟡 **Q-03 — Màn gallery.** Đã thống nhất gallery chỉ có ở flavor `dev`, nhưng app chưa có flavor `dev`/`staging`/`prod` (rule 02; blocker B-04, B-05). Gallery dời sang sau task dựng flavor. Không đặt gallery sau `kDebugMode` để lách.
- 🟡 **A-01 — Giá trị màu tạm.** Bảng màu trung tính có đủ sắc để phân biệt warning, error, success và info. Vẫn đúng nguyên tắc MASTER "không bịa mã màu" vì đây là giá trị tạm có nhãn, không phải nhận diện thương hiệu (chốt tại phiên 10/12/2026, đường Q4).
- 🟡 **A-02 — Cây `lib/`.** Rule 03 chưa điền cây thư mục (B-04). Task đặt mã ở `lib/core/design_system/` và `lib/core/format/`, theo bảng feature "core: … design system, l10n" của rule 03. Mobile TL xác nhận khi điền rule 03.
- 🟡 **A-03 — Không dùng golden test ở task này.** Ảnh golden render khác nhau giữa Windows và Linux (CI), nên task chỉ dùng widget test và test tính toán. Golden cho component quyết ở task 2/6.

## 12. Files to Create/Modify

- lib/core/design_system/tokens/app_colors.dart — tạo mới
- lib/core/design_system/tokens/app_typography.dart — tạo mới
- lib/core/design_system/tokens/app_dimens.dart — tạo mới
- lib/core/design_system/tokens/app_theme_extension.dart — tạo mới
- lib/core/design_system/app_theme.dart — tạo mới
- lib/core/format/money_format.dart — tạo mới
- lib/core/format/date_time_format.dart — tạo mới
- lib/main.dart — sửa
- test/core/design_system/contrast_test.dart — tạo mới
- test/core/design_system/app_theme_test.dart — tạo mới
- test/core/design_system/text_scale_test.dart — tạo mới
- test/core/design_system/no_hardcoded_style_test.dart — tạo mới
- test/core/format/money_format_test.dart — tạo mới
- test/core/format/date_time_format_test.dart — tạo mới
- test/core/design_system/brand_pending_label_test.dart — tạo mới
- test/widget_test.dart — sửa
- docs/progress/journal/2026-12-10-task-001-design-tokens.md — tạo mới
