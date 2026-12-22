# TASK-003: Trạng thái chung SCR-EU-S02 (`StateView` nối `Failure`) và ARB tiếng Việt
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: none (master plan `_MASTER-PLAN.md` sóng 0; làm tuần tự theo Sang chốt 20/12)
**Dependencies**: TASK-002 (blocks) — `StateView` phân nhánh theo `sealed class Failure` và đọc `correlationId` mà TASK-002 dựng (đã code, đã push, chưa merge)
**Parallel**: no — đụng `pubspec.yaml`, `analysis_options.yaml`, `.claude/rules/02-tech-stack.md` với TASK-002 (đã kiểm bằng `task-collision.sh "Nền" TASK-003` ngày 20/12/2026, kết quả cuối phiếu); TASK-002 vốn là phụ thuộc `blocks` và đã code xong, nên làm nối tiếp, không mất gì

> Ledger: `travel-connect/docs/progress/journal/2026-12-20-task-003-state-view-arb.md` (Sang chốt thêm `intl`, giữ `L10n` tạm có test khoá).

## 1. Mục đích & Phạm vi

Mọi màn lấy dữ liệu từ máy chủ phải hiện đủ 4 trạng thái: đang tải, rỗng, lỗi có Thử lại, mất mạng (NFR-10). Phiếu này làm **một khối dùng chung** cho cả 4 trạng thái, để các phiếu màn sau (TASK-004 trở đi) chỉ việc gắn vào, không tự vẽ lại. Cùng lúc dựng tệp chuỗi tiếng Việt (ARB) theo chuẩn Flutter, chuyển chuỗi của thanh điều hướng và của khối trạng thái sang đó.

Người dùng thấy gì sau phiếu này: thanh điều hướng và màn "chưa làm" giữ nguyên chữ; các nút, hộp chọn ngày, chú thích mặc định của Android hiện tiếng Việt thay vì tiếng Anh. Khối trạng thái chưa gắn vào màn nào (màn đầu tiên dùng là RD-11 ở TASK-004).

**In-scope:**
- `StateView`: 4 trạng thái theo DESIGN.md mục "States", nhận `Failure` của TASK-002 để chọn lỗi hay mất mạng.
- `AsyncStateView<T>`: đọc `AsyncValue<T>` của Riverpod rồi giao cho `StateView` hoặc dựng nội dung; khuôn chung cho controller các phiếu sau.
- Khung xương đang tải (`Skeleton`) có lấp lánh, tự viết, không thêm gói.
- ARB `vi` + `flutter_localizations` + `flutter gen-l10n`; ghim `intl` (Sang chốt 20/12); `MaterialApp` chạy locale `vi`.
- Chuyển chuỗi của `lib/app/shell/` và chuỗi của `StateView` sang ARB.

**Out-of-scope:**
- Gắn `StateView` vào màn cụ thể (mỗi phiếu màn tự gắn, từ TASK-004).
- Nhánh "mất mạng nhưng chuyến đã tải trước" (R-00.4, RD-39g) và "Phần cần có mạng" (RD-39k): cần kho lưu trên máy, đang chờ ADR-AP (rule 02).
- Hộp thoại phiên hết hạn ST-SESSION / RD-71f (TASK-011) và xung đột ST-CONFLICT.
- Hết lượt AI (R-00.3): mỗi màn AI tự xử lý mã `PLANNER_QUOTA_EXCEEDED` (TASK-005, 007).
- Chuyển các chuỗi còn lại trong `lib/core/l10n/strings.dart` (mỗi phiếu feature chuyển phần của mình).
- Phát hiện mất mạng chủ động (`connectivity_plus` chưa duyệt): mất mạng chỉ biết qua `OfflineFailure` khi gọi API.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature / màn | SCR-EU-S02 (`FEATURE-LIST.md:128`) | Panel `StateView` ở mọi màn, `[HỆ THỐNG]` |
| USERFLOW | UF-00 · R-00.1 | Lỗi ⇒ Thử lại ⇒ tải lại. Phần tự thử lại sau làm mới phiên để TASK-011 |
| USERFLOW | UF-00 · R-00.4 | Chỉ nhánh "không có chuyến đã tải" (hiện mất mạng); nhánh dùng dữ liệu đã tải ngoài phạm vi |
| PRD FR | FR-TK-13 | Báo mất mạng; phần tải trước, hàng đợi chờ ADR-AP |
| PRD FR | FR-TK-11 · AC-TK-11.3 | Mọi chuỗi giao diện là tiếng Việt (OQ-08 Sang chốt 15/12) |
| PRD NFR | NFR-10 | 4 trạng thái: đang tải, rỗng, lỗi có Thử lại, mất mạng |
| PRD NFR | NFR-11 | Vùng chạm ≥48dp, cỡ chữ 130% không vỡ, có mô tả cho trình đọc màn hình |
| Kiến trúc | TECH-ARCHITECTURE v0.3 §3.1 | Riverpod (`AsyncValue`), l10n bằng ARB |
| Contract | `docs/rd-spec/api-contracts/README.md` v0.1-draft §1.1 (envelope lỗi) | `error.details.correlationId` ⇒ dòng "Mã tham chiếu" |
| ADR | không căn cứ (Sang chốt 20/12) | Journal `2026-12-20-master-plan-ui-mock.md` |
| Design | `DESIGN.md` mục "States", "Năm tâm trạng", "Kích thước" · `specs/afp-design/app/MASTER-v0.3.md` §6 (ST-LOADING, ST-EMPTY, ST-ERROR, ST-OFFLINE, MSG-NET, MSG-ERR) | Không có page spec riêng: SCR-EU-S02 là component, đặc tả nằm ở DESIGN/MASTER (xem §11 A1) |
| Rule | 02 (flutter_localizations + ARB, dependency), 03 (luật 5: chuỗi qua l10n), 04 (4 trạng thái, a11y), 08 (dùng token, mascot có sẵn), 00 §C (ghim `intl`) | |
| Consumer | TASK-004 → 017 | Mọi phiếu màn có dữ liệu máy chủ |
| Nguồn ghim | repo `travel-connect` nhánh `app/feat/ui-nen-mock` sau `df71a0a` | |

## 3. Yêu cầu chức năng

- **FR-T003-1 — ARB và locale `vi`.** Thêm `flutter_localizations` (SDK) và `intl` ghim `0.20.3` (bản `flutter_localizations` của Flutter 3.47.9 đang giải; Sang chốt 20/12) vào `pubspec.yaml`, bật `flutter: generate: true`. `l10n.yaml`: `arb-dir: lib/core/l10n/arb`, `template-arb-file: app_vi.arb`, `output-dir: lib/core/l10n/gen`, `output-localization-file: app_localizations.dart`, `output-class: AppLocalizations`, giữ getter nullable (mặc định). Một tệp `app_vi.arb` duy nhất, mỗi khoá có `@khoá.description` tiếng Việt. `MaterialApp` trong `lib/app/app.dart` đặt `locale: Locale('vi')`, `supportedLocales: AppLocalizations.supportedLocales`, `localizationsDelegates: AppLocalizations.localizationsDelegates`. File sinh được commit (CI không chạy `gen-l10n` riêng; nhất quán với TASK-002 A5). Rule 02: thêm dòng `intl` vào bảng "Dependency đã duyệt" (pin, license, bảo trì), điền cột Pin của dòng `flutter_localizations` = "theo Flutter SDK 3.47.9".
- **FR-T003-2 — Đọc chuỗi an toàn và giữ `L10n` tạm.** `lib/core/l10n/l10n_context.dart` có extension `context.l10n` trả `AppLocalizations`: lấy từ `AppLocalizations.of(context)`, nếu `null` (widget được dựng ngoài `MaterialApp` có delegate, như test cũ) thì dùng `lookupAppLocalizations(const Locale('vi'))`. Hằng trong `L10n` (`strings.dart`) **giữ nguyên**; khoá ARB nào trùng nghĩa với hằng `L10n` phải trùng chữ từng ký tự, có test khoá (Sang chốt 20/12).
- **FR-T003-3 — Chuỗi của shell sang ARB.** `AppBottomNav` lấy 5 nhãn từ ARB (`navHome` "Trang chủ", `navExplore` "Khám phá", `navNew` "Tạo mới", `navSocial` "Cộng đồng", `navMe` "Tài khoản"); `PlaceholderScreen` lấy dòng "chưa làm" từ khoá `notBuilt` (cùng chữ với `L10n.notBuilt`). Chữ hiện ra không đổi. Không còn tham chiếu `L10n.` trong `lib/app/shell/`.
- **FR-T003-4 — `StateView` đang tải và rỗng.**
  - Đang tải: 300 ms đầu không hiện gì (giữ chỗ trống, tránh nháy với dữ liệu về nhanh); sau 300 ms hiện khung xương; sau 10 giây hiện thêm dòng "Đang tải, vui lòng chờ…" (ST-LOADING). Màn truyền khung xương đúng hình khối của mình qua tham số `skeleton`; không truyền thì dùng khung mặc định (3 dải bo 8dp, màu `AppColors.surfaceVariant`, lấp lánh). Khi hệ thống tắt hiệu ứng (`MediaQuery.disableAnimations`) thì khung đứng yên. Hẹn giờ huỷ khi widget bị gỡ.
  - Rỗng: La Cà `MascotMood.hi` 132dp (hoặc `happy` khi màn truyền cờ "hết việc") + một câu do màn truyền vào (không truyền thì "Chưa có gì ở đây", trùng `L10n.empty`) + **tối đa một** nút chính (`AppButton` primary) khi màn truyền nhãn và hành động (ST-EMPTY).
- **FR-T003-5 — `StateView` lỗi và mất mạng từ `Failure`.** Nhận `Object failure` (thường là `Failure`) và `VoidCallback onRetry`:
  - `OfflineFailure` ⇒ mất mạng: La Cà `sleep` 132dp + MSG-NET "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." + nút "Thử lại". Không hiện dữ liệu cũ.
  - `NetworkFailure`, `ServerFailure`, `ApiFailure`, `UnauthenticatedFailure`, hoặc đối tượng không phải `Failure` ⇒ lỗi: La Cà `oops` 132dp + MSG-ERR "Đã có lỗi xảy ra. Vui lòng thử lại." + nút "Thử lại"; nếu `correlationId` khác `null` và khác rỗng thì thêm dòng nhỏ "Mã tham chiếu: {correlationId}" màu `AppColors.textSecondary`. Câu chính luôn là MSG-ERR, không dùng `displayMessage` của máy chủ (DESIGN.md "States").
  - Bấm "Thử lại" gọi `onRetry` đúng một lần mỗi lần bấm. `StateView` không tự gọi API.
- **FR-T003-6 — `AsyncStateView<T>`.** Tham số: `AsyncValue<T> value`, `Widget Function(T) data`, `bool Function(T) isEmpty`, `VoidCallback onRetry`, cùng các tham số rỗng/khung xương truyền thẳng cho `StateView`. Quy tắc: `AsyncLoading` chưa có dữ liệu ⇒ đang tải; `AsyncError` ⇒ lỗi/mất mạng theo FR-T003-5 với `error` làm `failure`; `AsyncData` mà `isEmpty` đúng ⇒ rỗng; còn lại ⇒ `data(value)`. Khi đang tải lại mà đã có dữ liệu cũ (`isRefreshing`/`isReloading` có `hasValue`) ⇒ giữ `data(value)` cũ, không nhảy về khung xương. Khi `AsyncValue.retrying` đúng mà chưa có dữ liệu ⇒ hiện lỗi/mất mạng ngay, không hiện khung xương. `lib/bootstrap.dart` đặt `ProviderScope(retry: (_, _) => null)`: tắt tự thử lại mặc định của Riverpod 3 (10 lần, khoảng 38 giây) theo rule 04 "không vòng lặp" (bổ sung sau review, Sang chốt 20/12).

## 4. Giao diện & Trạng thái

Khối dùng chung, không có màn riêng. Đặc tả hiển thị lấy nguyên từ `DESIGN.md` mục "States" và `MASTER-v0.3.md` §6:

| Trạng thái | Mã | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | ST-LOADING | Trống 300 ms → khung xương (dải `surfaceVariant` lấp lánh, bo 8dp) → sau 10 giây thêm "Đang tải, vui lòng chờ…" | — |
| Rỗng | ST-EMPTY | La Cà `hi` 132dp (hết việc: `happy`) + một câu + tối đa một nút chính | Theo màn truyền vào |
| Lỗi | ST-ERROR | La Cà `oops` 132dp + "Đã có lỗi xảy ra. Vui lòng thử lại." + "Mã tham chiếu: {correlationId}" (khi có) | "Thử lại" |
| Mất mạng | ST-OFFLINE | La Cà `sleep` 132dp + "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | "Thử lại" |

- Bố cục: cột canh giữa, cuộn được (để cỡ chữ 130% không tràn), khoảng cách `AppSpace` có sẵn, chữ `AppTypography` có sẵn; không chép mã màu (rule 08).
- Trình đọc màn hình: La Cà có nhãn theo tâm trạng hoặc loại khỏi cây ngữ nghĩa; câu thông báo đặt trong vùng `liveRegion` để được đọc khi trạng thái đổi; khung xương có nhãn "Đang tải" (trùng `L10n.loading`).
- Ảnh máy thật (rule 08): xem §11 A2.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint. Dữ liệu duy nhất đọc từ máy chủ là `correlationId`, đã được TASK-002 lấy từ `error.details.correlationId` (README §1.1) và giữ trong `ServerFailure`, `ApiFailure`, `UnauthenticatedFailure`. `OfflineFailure`, `NetworkFailure` không có `correlationId`.

**Khoá ARB của phiếu này** (`lib/core/l10n/arb/app_vi.arb`):

| Khoá | Chữ | Trùng hằng `L10n` |
|---|---|---|
| `navHome` | Trang chủ | `navHome` |
| `navExplore` | Khám phá | `navExplore` |
| `navNew` | Tạo mới | `navNew` |
| `navSocial` | Cộng đồng | `navSocial` |
| `navMe` | Tài khoản | `navMe` |
| `notBuilt` | Màn này chưa được xây dựng | `notBuilt` |
| `stateLoading` | Đang tải | `loading` |
| `stateLoadingLong` | Đang tải, vui lòng chờ… | — |
| `stateEmptyDefault` | Chưa có gì ở đây | `empty` |
| `stateErrorMessage` | Đã có lỗi xảy ra. Vui lòng thử lại. | — |
| `stateErrorReference` | Mã tham chiếu: {correlationId} (placeholder `String correlationId`) | — |
| `stateOfflineMessage` | Không có kết nối mạng. Kiểm tra kết nối rồi thử lại. | — |
| `stateRetry` | Thử lại | `retry` |

**Package ghim:**

| Package | Loại | Pin | License | Bảo trì |
|---|---|---|---|---|
| `flutter_localizations` | dependency (SDK) | theo Flutter SDK 3.47.9 | BSD-3-Clause (Flutter) | Nhóm Flutter |
| `intl` | dependency | 0.20.3 | BSD-3-Clause (xác nhận trong LICENSE ở pub cache khi ghim) | Nhóm Dart (dart.dev), phát hành đều |

## 5b. Data model & Migration

n/a — không lưu gì trên máy, không có bảng hay CSDL cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

- **Không hiện 0 hay dữ liệu cũ khi mất mạng** (P6, rule 04): mất mạng là màn trạng thái, không phải danh sách cũ có thể sửa.
- **Một nút chính ở trạng thái rỗng**: tham số chỉ nhận một cặp nhãn + hành động.
- **Câu lỗi cố định**: không hiện `messageVi` của máy chủ ở `StateView`; lỗi nghiệp vụ theo `code` (vd sai ô nhập) do màn tự hiện tại chỗ, không đi qua `StateView`.
- **Phiên hết hạn tạm hiện như lỗi**: `UnauthenticatedFailure` hiện ST-ERROR cho tới khi TASK-011 nối hộp thoại RD-71f; TASK-011 đổi nhánh này, không sửa chữ.
- **Đổi locale sang `vi` ảnh hưởng widget Material**: chú thích nút quay lại, hộp chọn ngày, `MaterialLocalizations` đổi sang tiếng Việt. Test cũ tìm chữ tiếng Anh của Material (nếu có) mà đỏ ⇒ dừng, báo Sang, không sửa giá trị kỳ vọng (hard rule #3).
- **ARB là nguồn của chuỗi mới**: chuỗi mới từ phiếu này trở đi thêm vào ARB, không thêm hằng mới vào `L10n`.
- **Hẹn giờ**: hai mốc 300 ms và 10 giây khai hằng tên rõ một chỗ trong `state_view.dart`, dẫn ST-LOADING.

## 7. Xử lý lỗi

| Đầu vào `failure` | Trạng thái | Câu | "Mã tham chiếu" |
|---|---|---|---|
| `OfflineFailure` | ST-OFFLINE | MSG-NET | Không |
| `NetworkFailure` | ST-ERROR | MSG-ERR | Không (không có) |
| `ServerFailure(correlationId: x)` | ST-ERROR | MSG-ERR | Có khi `x` khác rỗng |
| `ApiFailure(correlationId: x)` | ST-ERROR | MSG-ERR | Có khi `x` khác rỗng |
| `UnauthenticatedFailure(correlationId: x)` | ST-ERROR (tạm, xem §6) | MSG-ERR | Có khi `x` khác rỗng |
| Đối tượng khác (`Exception`, `Error`) | ST-ERROR | MSG-ERR | Không |

Không có mã lỗi mới; không log `failure` hay `correlationId` (NFR-02).

## 8. NFR liên quan

- **NFR-10**: 4 trạng thái có test (TC-01 → TC-05).
- **NFR-11**: nút "Thử lại" và nút chính ở trạng thái rỗng cao ≥48dp; với `textScaler` 1.3 trên khung 360×640 không có lỗi tràn ở cả 4 trạng thái; câu thông báo đọc được bằng trình đọc màn hình (TC-07).
- **AC-TK-11.3**: `MaterialApp` locale `vi`, chỉ một locale.
- **Coverage** (rule 02): file mới trong `lib/core/widgets/` và `lib/core/l10n/l10n_context.dart` đạt ≥85% dòng (file sinh `lib/core/l10n/gen/` không tính).

## 9. Acceptance Criteria (EARS)

- [ ] **AC-1** — WHEN `StateView` ở trạng thái đang tải THE SYSTEM SHALL không hiện khung xương trong 300 ms đầu, hiện khung xương từ 300 ms, và hiện thêm "Đang tải, vui lòng chờ…" từ 10 giây; WHEN widget bị gỡ trước các mốc đó THE SYSTEM SHALL không để lại hẹn giờ chạy.
- [ ] **AC-2** — WHEN `StateView` ở trạng thái rỗng có câu và một hành động THE SYSTEM SHALL hiện La Cà `hi` 132dp, đúng câu đó và đúng một nút chính gọi hành động khi bấm; WHEN không truyền câu và hành động THE SYSTEM SHALL hiện "Chưa có gì ở đây" và không có nút.
- [ ] **AC-3** — WHEN `failure` là `OfflineFailure` THE SYSTEM SHALL hiện La Cà `sleep`, "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." và nút "Thử lại"; WHEN bấm "Thử lại" THE SYSTEM SHALL gọi `onRetry` đúng một lần.
- [ ] **AC-4** — WHEN `failure` là `ServerFailure` có `correlationId = "abc"` THE SYSTEM SHALL hiện La Cà `oops`, "Đã có lỗi xảy ra. Vui lòng thử lại.", "Mã tham chiếu: abc" và nút "Thử lại"; WHEN `failure` là `NetworkFailure`, `ApiFailure` không có `correlationId`, `UnauthenticatedFailure`, hoặc một `Exception` THE SYSTEM SHALL hiện cùng câu lỗi, và chỉ hiện "Mã tham chiếu" khi có `correlationId` khác rỗng.
- [ ] **AC-5** — WHEN `AsyncStateView` nhận `AsyncLoading` THE SYSTEM SHALL hiện trạng thái đang tải; WHEN nhận `AsyncError(OfflineFailure)` THE SYSTEM SHALL hiện mất mạng; WHEN nhận `AsyncData` mà `isEmpty` đúng THE SYSTEM SHALL hiện rỗng; WHEN nhận `AsyncData` có phần tử THE SYSTEM SHALL dựng `data(value)`; WHEN đang tải lại mà đã có dữ liệu THE SYSTEM SHALL giữ nội dung cũ.
- [ ] **AC-6** — WHEN app khởi động THE SYSTEM SHALL dùng locale `vi` duy nhất và thanh điều hướng hiện "Trang chủ", "Khám phá", "Tạo mới", "Cộng đồng", "Tài khoản" lấy từ ARB; WHEN một widget đọc `context.l10n` mà không có delegate THE SYSTEM SHALL trả bản tiếng Việt, không ném lỗi; WHEN so khoá ARB với hằng `L10n` cùng nghĩa (bảng §5) THE SYSTEM SHALL thấy trùng từng ký tự.
- [ ] **AC-7** — WHEN cỡ chữ hệ thống 130% trên khung 360×640 THE SYSTEM SHALL dựng 4 trạng thái không lỗi tràn, nút cao ≥48dp, và câu thông báo có trong cây ngữ nghĩa.
- [ ] **AC-8** — WHEN chạy toàn bộ suite THE SYSTEM SHALL giữ mọi test cũ (295 tại `df71a0a`) xanh mà không sửa giá trị kỳ vọng; `flutter analyze` sạch; `flutter build apk --flavor dev --debug` thành công.

## 10. Test Cases (≥3)

`flutter_test`; dựng widget trong `MaterialApp` có `AppLocalizations.localizationsDelegates`, trừ ca kiểm fallback. Hẹn giờ kiểm bằng `tester.pump(Duration)`.

- [ ] **TC-01** (AC-1) `test/core/widgets/state_view_test.dart`: `StateView.loading()` ⇒ ở 0 ms và 299 ms không thấy `Skeleton`; ở 300 ms thấy `Skeleton`; ở 9.999 ms không thấy "Đang tải, vui lòng chờ…"; ở 10.000 ms thấy. Gỡ widget ở 100 ms rồi `pump(11 s)` ⇒ không lỗi "Timer is still pending". Có `MediaQuery(disableAnimations: true)` ⇒ khung xương không có animation đang chạy (`tester.hasRunningAnimations == false`).
- [ ] **TC-02** (AC-2) `state_view_test.dart`: `StateView.empty(message: 'Bạn chưa có chuyến đi nào', actionLabel: 'Lên lịch với AI', onAction: f)` ⇒ thấy `AppMascot` mood `hi` size 132, đúng câu, đúng một `AppButton`; bấm ⇒ `f` gọi 1 lần. `StateView.empty()` ⇒ thấy "Chưa có gì ở đây", không có `AppButton`.
- [ ] **TC-03** (AC-3) `state_view_test.dart`: `StateView.failure(const OfflineFailure(), onRetry: r)` ⇒ mood `sleep`, thấy "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.", không thấy chữ bắt đầu "Mã tham chiếu"; bấm "Thử lại" ⇒ `r` gọi 1 lần.
- [ ] **TC-04** (AC-4) `state_view_test.dart`: `ServerFailure(correlationId: 'abc')` ⇒ mood `oops`, "Đã có lỗi xảy ra. Vui lòng thử lại.", "Mã tham chiếu: abc". `ApiFailure(code: 'X')` ⇒ câu lỗi, không có "Mã tham chiếu". `ServerFailure(correlationId: '')` ⇒ không có "Mã tham chiếu". `NetworkFailure()`, `UnauthenticatedFailure(code: 'AUTH_TOKEN_EXPIRED')`, `Exception('x')` ⇒ đều hiện câu lỗi và nút "Thử lại".
- [ ] **TC-05** (AC-5) `test/core/widgets/async_state_view_test.dart`: `AsyncLoading<List<int>>()` ⇒ sau 300 ms thấy `Skeleton`; `AsyncError(OfflineFailure(), StackTrace.empty)` ⇒ thấy MSG-NET; `AsyncData(<int>[])` với `isEmpty: (l) => l.isEmpty` ⇒ thấy "Chưa có gì ở đây"; `AsyncData([1, 2])` ⇒ thấy nội dung `data` dựng ("2 mục"); `AsyncLoading<List<int>>().copyWithPrevious(AsyncData([1]))` ⇒ vẫn thấy nội dung cũ, không thấy `Skeleton`.
- [ ] **TC-06** (AC-6) `test/core/l10n/l10n_test.dart`: `lookupAppLocalizations(Locale('vi'))` có `navHome == L10n.navHome`, `navExplore == L10n.navExplore`, `navNew == L10n.navNew`, `navSocial == L10n.navSocial`, `navMe == L10n.navMe`, `notBuilt == L10n.notBuilt`, `stateLoading == L10n.loading`, `stateEmptyDefault == L10n.empty`, `stateRetry == L10n.retry`; `AppLocalizations.supportedLocales == [Locale('vi')]`; widget dựng trong `MaterialApp` **không** có delegate đọc `context.l10n.navHome` ⇒ "Trang chủ", không ném lỗi; `AppBottomNav` trong `MaterialApp` có delegate ⇒ thấy đủ 5 nhãn; `stateErrorReference('abc') == 'Mã tham chiếu: abc'`.
- [ ] **TC-07** (AC-7) `state_view_test.dart`: khung 360×640, `textScaler: TextScaler.linear(1.3)`, dựng lần lượt loading (sau 10 s), empty có nút, lỗi có mã tham chiếu, mất mạng ⇒ `tester.takeException() == null`; kích thước nút "Thử lại" và nút chính có chiều cao ≥48; `find.bySemanticsLabel` thấy MSG-ERR và MSG-NET.
- [ ] **TC-08** (AC-8) Chạy `flutter test --coverage && bash scripts/ci/check-coverage.sh` ⇒ toàn bộ xanh (test cũ + mới); `flutter analyze` sạch; `flutter build apk --flavor dev --debug` thành công; `grep -rn "L10n\." lib/app/shell` rỗng.

**Map TEST_PLAN:** không căn cứ TEST_PLAN của travel-spec (Sang chốt 20/12).
**Eval AI:** n/a — phiếu không gọi AI.

## 11. Giả định & Câu hỏi mở

- 🟡 **A1 — Không có page spec riêng cho SCR-EU-S02.** Rule 08 luật 1 đòi page spec trước khi dựng. SCR-EU-S02 là component dùng chung, đặc tả đầy đủ ở `DESIGN.md` "States" và `MASTER-v0.3.md` §6 (chữ nguyên văn, mascot, cỡ, hành động); phiếu coi đó là design spec. Nếu Sang muốn page spec riêng thì thêm `specs/afp-design/app/pages/scr-eu-s02-trang-thai-chung.md` bằng commit `design(...)` trước khi code.
- 🟡 **A2 — Ảnh máy thật.** Phiếu không gắn `StateView` vào màn nào, chữ shell không đổi; chỉ widget Material đổi sang tiếng Việt. Đề xuất: chụp màn Trang chủ (thanh điều hướng) ở phiếu này; ảnh 4 trạng thái chụp ở TASK-004 khi RD-11 gắn `StateView` với kịch bản giả `empty`, `error`, `offline`. Chưa có điện thoại USB thì ghi "chưa chụp" trong journal, không chặn merge phiếu nền.
- 🟡 **A3 — Câu lỗi cố định.** DESIGN.md chỉ định MSG-ERR cho ST-ERROR nên `StateView` không hiện `messageVi` máy chủ. Nếu muốn hiện câu máy chủ (vd "Dịch vụ tạm thời gián đoạn…") thì đổi design trước.
- 🟡 **A4 — `MASTER-v0.3.md` P6 ("không offline ở GĐ1") vênh PRD v0.8 FR-TK-13 (offline trong phạm vi).** Phiếu chỉ làm phần cả hai nguồn đều đúng: mất mạng hiện ST-OFFLINE, không hiện dữ liệu cũ. Nhánh dùng chuyến đã tải chờ ADR-AP kho lưu trên máy.
- 🟡 **A5 — Chữ hiện thanh điều hướng có thể xuống dòng ở 130%.** Không đổi bố cục shell ở phiếu này; nếu TC-07 hay ảnh máy thật lộ lỗi tràn ở shell thì mở BUG riêng.
- 🔴 **Q1 — Cổng ADR treo** như TASK-002 (journal 20/12).

## 12. Files to Create/Modify

- l10n.yaml — tạo mới
- pubspec.yaml — sửa
- pubspec.lock — sửa
- analysis_options.yaml — sửa
- lib/core/l10n/arb/app_vi.arb — tạo mới
- lib/core/l10n/gen/app_localizations.dart — tạo mới (sinh bởi flutter gen-l10n)
- lib/core/l10n/gen/app_localizations_vi.dart — tạo mới (sinh bởi flutter gen-l10n)
- lib/core/l10n/l10n_context.dart — tạo mới
- lib/app/app.dart — sửa
- lib/app/shell/app_bottom_nav.dart — sửa
- lib/app/shell/placeholder_screen.dart — sửa
- lib/bootstrap.dart — sửa (bổ sung sau review 20/12)
- lib/core/widgets/state_view.dart — tạo mới
- lib/core/widgets/async_state_view.dart — tạo mới
- lib/core/widgets/skeleton.dart — tạo mới
- test/core/widgets/state_view_test.dart — tạo mới
- test/core/widgets/async_state_view_test.dart — tạo mới
- test/core/l10n/l10n_test.dart — tạo mới
- test/bootstrap_test.dart — tạo mới (bổ sung sau review 20/12: test `appRoot` tắt tự thử lại)
- .claude/rules/02-tech-stack.md — sửa
- docs/progress/journal/2026-12-20-task-003-state-view-arb.md — sửa

---

**Bằng chứng `Parallel`** (`TASKS_DIR=…/travel-spec-task-002/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Nền" TASK-003`, 20/12/2026):

```
# File TASK-003 đụng chung với task khác (nhóm việc Nền)
- pubspec.yaml → TASK-002 TASK-003
- analysis_options.yaml → TASK-002 TASK-003
- .claude/rules/02-tech-stack.md → TASK-002 TASK-003
```
