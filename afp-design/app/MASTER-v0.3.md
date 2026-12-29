# Design System — AI Travel Planner (app) · v0.3 · 10/12/2026

> Nguồn token, component, mẫu tương tác và sitemap cho `afp-app` (tầng L2, `docs/specflow/WORKFLOW.md`).
> Đổi **giá trị** token = `CASC-E` (ảnh hưởng mọi màn). v0.2 chỉ thêm tên token, component, sitemap, trạng thái chung; chưa có giá trị màu nào nên chưa phát sinh cascade.
> Nguồn nghiệp vụ: `afp-ecosystem/prd/PRD-GD1.md` v2.0 (AC §7.9, rule §11, lifecycle §9) · `afp-ecosystem/progress/DECISIONS.md` (thắng khi mâu thuẫn) · BRD v0.8 (`BRULE-ATP-xx`). Tham khảo, chưa phải nguồn: `.scratch/sprint-plan/03-ux-flows.md` (mã S01–S29 ghi ở cột "Nháp" để đối chiếu).

**Change log**

| Ngày | Version | Thay đổi |
|---|---|---|
| 10/12/2026 | v0.3 | §3.1 thêm tên token `color.warning-container` (nền khối cảnh báo; chưa có giá trị ⇒ không phát sinh `CASC-E`). §8 sửa ví dụ ngày `T7, 01/12/2026` → `T3, 01/12/2026` (01/12/2026 là thứ Ba). Nguồn: chốt tại phiên 10/12/2026 khi review TASK-001 (afp-app) |
| 24/10/2026 | v0.2 | Thêm §1 nguyên tắc, §2 điều hướng + sitemap GĐ1 (27 màn app, 4 trang web), §3 token có tên (giá trị màu chờ brand), §4 component, §5 mẫu tương tác, §6 trạng thái chung, §7 nhãn cố định, §8 ngôn ngữ và định dạng, §9 trợ năng, §10 truy vết F-GD1 → màn, §11 câu hỏi mở, §12 mâu thuẫn nguồn. Bỏ "huỷ" khỏi mẫu chờ AI (DX-03 chưa duyệt — DQ-01) |
| 23/10/2026 | v0.1 | Khung |

> **Phạm vi việc này:** design spec (điều kiện 1 của cổng, `WORKFLOW.md` §5). **Export thiết kế (điều kiện 2 — screen board + từng màn vào `exports/`) cần công cụ thiết kế (Figma hoặc tương đương) và không thuộc phạm vi bản spec này** — mọi dòng `Export` trong page spec đang để "chưa có".

---

## 1. Nguyên tắc

| # | Nguyên tắc | Hệ quả trên giao diện | Nguồn |
|---|---|---|---|
| P1 | **AI đề xuất, người dùng quyết định** | Không màn nào tự thay lịch trình. Phương án chỉ thành lịch trình khi người dùng bấm chọn. Tạo lại, đổi thông tin, báo phương án không bao giờ sửa lịch trình đang có | BRULE-ATP-01, 18 |
| P2 | **Không đoán khi thiếu dữ liệu** | Trường thiếu hiện nhãn cố định (§7), không để trống im lặng, không hiện `0` thay cho "không biết" | BRULE-ATP-13, 19, 33, 37 · AC-F23.2 |
| P3 | **Mọi số tiền là chi phí ước tính** | Số tiền luôn kèm nhãn "Ước tính"; có nguồn và thời điểm cập nhật khi nguồn cung cấp. Không dùng chữ "giá", "báo giá" cho số tiền hệ thống đưa ra | BRULE-ATP-02, 14 · AC-F24.5 · NFR-ATP-05 |
| P4 | **Cảnh báo không chặn, lỗi nhập thì chặn tại trường** | Chồng giờ, ngoài giờ mở cửa, vượt ngân sách, lịch trình lệch thông tin: hiện rõ, vẫn cho tiếp tục. Trường sai: báo lỗi ngay dưới trường, không gửi | BRULE-ATP-11, 35 · AC-F10.x · AC-F27.4 |
| P5 | **Chỉ dữ liệu của chính mình** | Không màn nào hiện dữ liệu người dùng khác | R-03 · NFR-GD1-03 |
| P6 | **Máy chủ là nguồn dữ liệu** | Không chế độ offline ở GĐ1; mất mạng hiện trạng thái mất mạng, không hiện bản lưu cục bộ để sửa | OQ-05 · PRD §5 ngoài phạm vi |
| P7 | **Tiếng Việt, thuật ngữ khoá** | Chuyến đi · Điểm đến · Lịch trình · Phương án · Hoạt động · Hoạt động cố định · Hồ sơ du lịch · Chi phí ước tính. Cấm "thành phố" | NFR-GD1-09 · PRD §2 |
| P8 | **Ngoài phạm vi GĐ1 không vẽ** | Không chatbot, offline, GPS, thời tiết, nhắc lịch, cộng đồng, nhóm, đặt chỗ, thanh toán | PRD §5 |

## 2. Điều hướng và sitemap GĐ1

**Mã màn = `page-slug`** (quy ước `_TEMPLATE.md` và `README.md`: một màn một file, tên file export = page-slug). Màn web nằm ở `../web/pages/`, mã có tiền tố `web/`.

### 2.1 Khởi động và khung điều hướng

| Tình huống khi mở app | Đi tới |
|---|---|
| Lần đầu mở, chưa xem hoặc bỏ qua hướng dẫn | `onboarding` (AC-F35.1) |
| Đã xem hướng dẫn, chưa có phiên | `auth-welcome` |
| Có phiên hợp lệ | `trip-list` |
| Phiên hết hạn khi đang thao tác | Hộp thoại phiên hết hạn (§6) → `auth-login`; xong quay lại màn cũ (AC-F03.5) |

Sau đăng nhập: **thanh điều hướng đáy 2 mục** — `Chuyến đi` (`trip-list`) · `Tài khoản` (`settings`). Màn con mở chồng lên (nút quay lại ở thanh trên, nút Back của Android cùng hành vi). Khách (KH) chỉ thấy nhóm màn xác thực, hướng dẫn và chính sách (PRD §6).

### 2.2 Sitemap

```mermaid
flowchart TD
  OB[onboarding] --> AW[auth-welcome]
  AW --> AR[auth-register] --> AV[auth-verify-email] --> TL
  AW --> AL[auth-login] --> TL
  AW -->|Google lần đầu| AG[auth-google-consent] --> TL
  AL --> AF[auth-forgot-password] -.liên kết email.-> WPR[web/password-reset]
  AV -.liên kết email.-> WEV[web/email-verify]
  AR --> PPV[privacy-policy-viewer]
  TL[trip-list] --> TF[trip-form]
  TF --> PC[people-count-prompt] --> PG[plan-generating]
  TL --> TD[trip-detail]
  TD --> DO[destination-order]
  TD --> PG
  PG --> CMP[plan-compare] --> PD[plan-detail]
  CMP --> PR[plan-report]
  PD -->|Chọn phương án này| IT[itinerary]
  TD --> IT
  IT --> IE[itinerary-edit] --> AE[activity-edit]
  IE --> AA[activity-add]
  IT --> MAP[itinerary-map]
  IT --> CB[cost-breakdown]
  PD --> CB
  IT --> PLD[place-detail]
  PD --> PLD
  IT -->|Tạo lại| PG
  ST[settings] --> PT[profile-travel]
  ST --> AD[account-delete]
  ST --> PPV
  PPV -.mở.-> WPP[web/privacy-policy]
  AD -.cùng nội dung.-> WAD[web/account-deletion]
```

### 2.3 Danh sách màn

| # | Mã màn | Tên | Loại | Vai | F-GD1 chính | MoSCoW · Nhóm việc | Nháp |
|---|---|---|---|---|---|---|---|
| 1 | `onboarding` | Hướng dẫn lần đầu | Màn | KH | 35 | Should · Hoàn thiện | S02–S04 |
| 2 | `auth-welcome` | Chào — chọn cách vào | Màn | KH | 01, 03, 04, 36 | Must · Nền | S05 |
| 3 | `auth-register` | Đăng ký bằng email | Màn | KH | 01, 39 | Must · Nền | S06 |
| 4 | `auth-google-consent` | Đồng ý khi đăng ký bằng Google | Màn | KH | 04, 39 | Should · Hoàn thiện (đồng ý: Must) | — |
| 5 | `auth-login` | Đăng nhập | Màn | KH | 03, 04 | Must · Nền | S08 |
| 6 | `auth-forgot-password` | Quên mật khẩu | Màn | KH | 05 | Must · Must còn lại | S09 |
| 7 | `auth-verify-email` | Xác minh email (trong app) | Màn + banner | ND | 02 | Should · Hoàn thiện | S07 |
| 8 | `trip-list` | Chuyến đi của tôi | Màn (tab) | ND | 26, 27, 14 | Must · Luồng AI → Must còn lại | S10 |
| 9 | `trip-form` | Tạo / sửa chuyến đi | Màn | ND | 10, 11, 27 | Must · Nền → Must còn lại | S11–S14 |
| 10 | `people-count-prompt` | Hỏi số người trước khi tạo lịch trình | Hộp thoại | ND | 13 | Must · Luồng AI | — |
| 11 | `trip-detail` | Chi tiết chuyến đi | Màn | ND | 26, 27, 14 | Must · Luồng AI → Must còn lại | — |
| 12 | `destination-order` | Thứ tự điểm đến | Màn | ND | 33 | Should · Hoàn thiện | S19 |
| 13 | `plan-generating` | Đang tạo phương án | Màn | ND | 14, 30 | Must · Luồng AI | S15 |
| 14 | `plan-compare` | So sánh phương án | Màn | ND | 16, 15, 17, 24, 40 | Must · Luồng AI | S16 |
| 15 | `plan-detail` | Chi tiết phương án | Màn | ND | 16, 17–23, 26 | Must · Luồng AI | S17 |
| 16 | `plan-report` | Báo phương án không phù hợp | Bottom sheet | ND | 40 | Must · Must còn lại | — |
| 17 | `itinerary` | Lịch trình đã lưu | Màn | ND | 26, 18–23, 27, 30 | Must · Luồng AI | S20 |
| 18 | `itinerary-edit` | Chỉnh sửa lịch trình | Màn (chế độ) | ND | 28, 29 | Must · Must còn lại | S20 |
| 19 | `activity-edit` | Sửa hoạt động | Bottom sheet | ND | 28, 29 | Must · Must còn lại | S21 |
| 20 | `activity-add` | Thêm hoạt động | Màn | ND | 28 | Must · Must còn lại | S22 |
| 21 | `itinerary-map` | Bản đồ lịch trình | Màn (tab) | ND | 31, 32 | Must · Must còn lại | S18 |
| 22 | `cost-breakdown` | Chi phí ước tính | Màn | ND | 24, 13, 22, 23 | Must · Luồng AI | — |
| 23 | `place-detail` | Chi tiết địa điểm / lựa chọn | Bottom sheet | ND | 21, 22, 23, 25, 18, 19 | Must/Should/Could · Must còn lại → Hoàn thiện | S24 |
| 24 | `profile-travel` | Hồ sơ du lịch | Màn | ND | 07 | Must · Must còn lại | S27 |
| 25 | `settings` | Tài khoản và cài đặt | Màn (tab) | ND | 06, 02, 08, 36 | Must · Nền → Luồng AI | S26 |
| 26 | `account-delete` | Xoá tài khoản | Màn + hộp thoại | ND | 08 | Must · Luồng AI | S28–S29 |
| 27 | `privacy-policy-viewer` | Xem chính sách / điều khoản | Trình duyệt trong app | KH, ND | 36, 39 | Must · Nền | — |
| W1 | `web/account-deletion` | Yêu cầu xoá tài khoản qua web | Trang web | CTK | 09 | Must · Nền | — |
| W2 | `web/privacy-policy` | Chính sách quyền riêng tư | Trang web | KH, ND | 36 | Must · Nền | — |
| W3 | `web/email-verify` | Kết quả xác minh email | Trang web | ND | 02 | Should · Hoàn thiện | — |
| W4 | `web/password-reset` | Đặt mật khẩu mới | Trang web | KH | 05 | Must · Must còn lại | — |

> F-GD1-09 và F-GD1-36 ghi trong PRD §7.10 là "trang mẫu tối giản, **miễn điều kiện 1+2 của cổng** (đánh số theo WORKFLOW v2.0)". Spec W1, W2 vẫn viết để thống nhất câu chữ và cấu trúc; không chặn nhóm việc Nền.

## 3. Tokens

> **Chờ brand:** chưa có nhận diện thương hiệu. Không bịa mã màu. Token màu và họ phông chữ để trống, đánh dấu `⏳ chờ brand`. Khoảng cách, bo góc, cỡ chữ không phải nhận diện thương hiệu nên ghi giá trị **đề xuất** để dựng khung; chốt cùng brand.

### 3.1 Màu (vai trò ngữ nghĩa)

| Token | Giá trị | Dùng cho | Ràng buộc |
|---|---|---|---|
| `color.primary` | ⏳ chờ brand | Nút chính, mục đang chọn | Chữ trên nền đạt 4.5:1 |
| `color.on-primary` | ⏳ chờ brand | Chữ, icon trên `primary` | |
| `color.background` | ⏳ chờ brand | Nền màn | |
| `color.surface` | ⏳ chờ brand | Thẻ, sheet, hộp thoại | |
| `color.surface.variant` | ⏳ chờ brand | Khối phụ (gợi ý chưa xếp giờ, chặng) | |
| `color.border` | ⏳ chờ brand | Viền trường, đường chia | ≥3:1 với nền cho viền trường |
| `color.text.primary` | ⏳ chờ brand | Chữ chính | ≥4.5:1 |
| `color.text.secondary` | ⏳ chờ brand | Chữ phụ, nhãn trường | ≥4.5:1 |
| `color.text.muted` | ⏳ chờ brand | Nhãn dữ liệu thiếu (§7) | **≥4.5:1** — nhãn thiếu là thông tin, không được mờ quá |
| `color.warning` / `color.on-warning-container` | ⏳ chờ brand | Chồng giờ, ngoài giờ mở cửa, thiếu giờ mở cửa, vượt ngân sách, lịch trình lệch, phương án thay thế | Luôn kèm icon + chữ |
| `color.warning-container` | ⏳ chờ brand | Nền khối cảnh báo (dòng hoạt động, banner warning) chứa chữ `on-warning-container` | `on-warning-container` trên nền này ≥4.5:1 |
| `color.error` | ⏳ chờ brand | Lỗi tại trường, hành động xoá | Luôn kèm icon + chữ |
| `color.success` | ⏳ chờ brand | Đã lưu, đã xác minh | |
| `color.info` | ⏳ chờ brand | Nhãn "Ước tính", banner nhắc xác minh | |
| `color.focus` | ⏳ chờ brand | Viền focus bàn phím / trình đọc màn hình | ≥3:1 |
| `color.map.day.1…14` | ⏳ chờ brand | Màu ghim theo ngày trên bản đồ | Luôn kèm số thứ tự, không dựa màu một mình |

Chế độ tối: chưa yêu cầu ở GĐ1 (nguồn im lặng) — token đặt theo vai trò để thêm sau không đổi màn.

### 3.2 Chữ

| Token | Giá trị đề xuất | Dùng cho |
|---|---|---|
| `type.family` | ⏳ chờ brand (phông hỗ trợ đủ dấu tiếng Việt) | Toàn app |
| `type.title.lg` | 22sp / 28 | Tiêu đề màn |
| `type.title.md` | 16sp / 24, đậm | Tiêu đề thẻ, ngày |
| `type.body` | 16sp / 24 | Nội dung |
| `type.body.sm` | 14sp / 20 | Chữ phụ, nguồn dữ liệu |
| `type.label` | 14sp / 20, đậm vừa | Nút, nhãn trường, chip |
| `type.money` | 18sp / 24, đậm, số đều độ rộng | Tổng chi phí ước tính |

Đơn vị `sp` để theo cỡ chữ hệ thống; **cỡ chữ 130% không vỡ bố cục** (MASTER v0.1, NFR-AP-04).

### 3.3 Khoảng cách, bo góc, độ nổi

| Token | Giá trị đề xuất |
|---|---|
| `space.1…6` | 4 · 8 · 12 · 16 · 24 · 32 dp |
| `radius.sm / md / lg` | 4 · 8 · 16 dp |
| `elevation.card / sheet / dialog` | 1 · 3 · 6 (theo nền tảng) |
| `size.touch.min` | 48 dp |
| `layout.gutter` | 16 dp hai bên |

## 4. Component Inventory

> Component mới ⇒ thêm vào bảng này trước khi dùng trong page spec (`_TEMPLATE.md`).

| Component | Dùng ở | Biến thể | Trạng thái |
|---|---|---|---|
| `StateView` | Mọi màn có dữ liệu | loading (skeleton) · empty · error · offline | §6 |
| `AppBar` | Mọi màn con | tiêu đề · nút quay lại · menu ⋮ | |
| `BottomNav` | `trip-list`, `settings` | 2 mục: Chuyến đi · Tài khoản | chọn · không chọn |
| `Button` | Mọi màn | primary · secondary · text · destructive | thường · nhấn · đang xử lý (vô hiệu, có vòng tải) · vô hiệu |
| `TextField` | Form | email · mật khẩu (hiện/ẩn) · số · chữ nhiều dòng | thường · focus · lỗi (chữ lỗi dưới trường) · vô hiệu |
| `MoneyField` | Ngân sách | VND số nguyên, tự chèn dấu chấm phân nghìn | như `TextField` |
| `DateField` / `TimeField` | `trip-form`, `activity-edit` | ngày `dd/MM/yyyy` · giờ `HH:mm` 24 giờ | như `TextField` |
| `NumberStepper` | Số người | 1–20, cho để trống | |
| `ChipGroup` | Điểm đến, sở thích, phong cách, phương tiện | chọn một · chọn nhiều · có thứ tự (điểm đến) | chọn · không chọn · lỗi nhóm |
| `ConsentCheckbox` | `auth-register`, `auth-google-consent` | ô tick + chữ có liên kết | chưa tick · đã tick · lỗi |
| `Dialog` | Xác nhận | thường · phá huỷ (nút đỏ) · thông tin | |
| `BottomSheet` | `activity-edit`, `plan-report`, `place-detail` | | |
| `Banner` | Đầu màn | info (nhắc xác minh email) · warning (lịch trình lệch, phương án mới chờ chọn) | có / không nút hành động |
| `Snackbar` | Phản hồi ngắn | thành công · lỗi có "Thử lại" | |
| `TripStatusChip` | `trip-list`, `trip-detail` | Chưa có lịch trình · Đang tạo · Chờ chọn phương án · Có lịch trình · Lịch trình chưa khớp | theo lifecycle PRD §9 |
| `TripCard` | `trip-list` | | thường · đang tải |
| `PlanCard` (phương án) | `plan-compare` | đầu bảng · thường · thay thế (FL-08) | đã báo không phù hợp |
| `CostSummary` | `PlanCard`, `itinerary`, `plan-detail` | trong ngân sách · vượt (nêu số tiền vượt) · có nhãn "ước tính chưa đủ" | |
| `CostBreakdownTable` | `cost-breakdown` | theo nhóm: di chuyển · lưu trú · ăn uống · vé tham quan · gửi xe · dự phòng | |
| `MissingDataLabel` | Mọi nơi hiện dữ liệu ngoài | chưa xác định · chưa gồm · ước tính chưa đủ · gợi ý chưa xếp giờ · tạm tính 1 người · tính theo lựa chọn 1 | chữ cố định §7 |
| `EstimateTag` + `SourceNote` | Mọi số tiền, đánh giá, thời gian di chuyển | "Ước tính" · "Nguồn: {nguồn} · cập nhật {dd/MM/yyyy}" | không có thời điểm ⇒ chỉ hiện nguồn |
| `DayTabs` | `plan-detail`, `itinerary`, `itinerary-map` | Ngày 1…N | |
| `ActivityRow` | Lịch trình, phương án | thường · cố định · cảnh báo chồng giờ · cảnh báo ngoài giờ mở cửa · cảnh báo thiếu giờ mở cửa · vi phạm (phương án thay thế) | chế độ xem · chế độ sửa (tay kéo, xoá) |
| `LegRow` (chặng) | Giữa hai `ActivityRow` | liên tỉnh · nội thành | đủ dữ liệu · có trường "chưa xác định" |
| `UnscheduledList` | Cuối mỗi ngày | danh sách "Gợi ý chưa xếp giờ" | xem · sửa (nút "Đưa vào lịch") |
| `OptionList` | Lưu trú (mỗi điểm đến), ăn uống (mỗi ngày) | 1–3 lựa chọn, lựa chọn 1 gắn "tính theo lựa chọn 1" | |
| `ViolationList` | Phương án thay thế | dòng: hoạt động · loại vi phạm | |
| `MapView` + `MapPin` + `UnlocatedList` + `RouteSegment` | `itinerary-map` | ghim đánh số · đoạn có tuyến · đoạn "Không có dữ liệu tuyến đường" (không vẽ) | đang tải · lỗi |
| `GeneratingProgress` | `plan-generating` | | đang chạy · lâu hơn dự kiến · lỗi |
| `VerifyEmailBanner` | `trip-list`, `settings` | | chưa xác minh · đã gửi lại · lỗi gửi |
| `ReportPlanButton` | `PlanCard`, `plan-detail` | "Báo phương án không phù hợp" · "Đã báo" (vô hiệu) | |
| `ExternalLinkRow` | `place-detail`, `settings` | mở trang ngoài (icon mũi tên ra ngoài) | |
| `ConflictDialog` · `SessionExpiredDialog` | Toàn app | §6 | |

## 5. Interaction Patterns

| Mẫu | Hành vi | Nguồn |
|---|---|---|
| Chờ AI tạo phương án (p95 < 60 giây) | Tiến trình không xác định + chữ giải thích; **không khoá app** — người dùng rời màn được, mở lại chuyến đi thấy "Đang tạo" hoặc phương án đã có. **Không có nút Huỷ** (DX-03 chốt không làm ở GĐ1, 18/12/2026 — DQ-01). Bấm tạo lại khi lượt trước chưa xong không sinh lượt mới | NFR-ATP-11 · AC-F14.6, F14.8 |
| Xoá (tài khoản, chuyến đi) | 2 bước: bấm xoá → hộp thoại xác nhận nêu hậu quả. Huỷ ở bất kỳ bước nào thì không xoá gì | AC-F08.3, F27.3 |
| Cảnh báo không chặn | Hiện tại chỗ (dòng hoạt động, đầu màn); lưu vẫn thành công | BRULE-ATP-35 · AC-F28.2, F28.3 |
| Lỗi tại trường | Kiểm khi rời trường và khi bấm gửi; chữ lỗi dưới trường + icon; focus nhảy tới trường lỗi đầu tiên; không gửi | AC-F10.x · AC-F01.3 |
| Gửi một lần | Nút chính chuyển "đang xử lý" và vô hiệu tới khi có phản hồi (đăng ký, tạo chuyến đi, tạo phương án, báo phương án) | R-04 · NFR-GD1-06 · AC-F01.6 |
| Lưu chỉnh sửa | Mỗi thao tác sửa gửi lên máy chủ; hiện "Đang lưu…" → "Đã lưu". Lỗi lưu ⇒ snackbar "Chưa lưu được thay đổi." + Thử lại; không giữ bản cục bộ lâu dài (P6) | AC-F28.1 · OQ-05 |
| Xung đột hai thiết bị | Máy chủ báo bản đã cũ ⇒ `ConflictDialog`, bấm "Tải lại"; không ghi đè | AC-F28.9 · NFR-GD1-06 |
| Chọn phương án | Hộp thoại xác nhận nêu "các phương án còn lại sẽ không được lưu"; khi đã có lịch trình (tạo lại) nêu thêm lịch trình hiện tại sẽ được thay | BRULE-ATP-18 · AC-F16.4, F30.2 |
| Mở trang ngoài | Liên kết nhà cung cấp, chính sách: mở trình duyệt; app không ghi lượt bấm, không gắn tham số affiliate | AC-F25.2 · AC-F36.1 |

## 6. Trạng thái chung

Mỗi page spec dùng 4 trạng thái của `_TEMPLATE.md` và chỉ ghi phần **khác** mặc định dưới đây.

| Mã | Trạng thái | Hiển thị mặc định | Hành động |
|---|---|---|---|
| ST-LOADING | Đang tải | Skeleton đúng hình khối của màn khi >300 ms; tải >10 giây thêm chữ "Đang tải, vui lòng chờ…" | — |
| ST-EMPTY | Rỗng | Minh hoạ nhẹ + 1 câu nói rõ chưa có gì + đúng một nút chính (nếu có hành động) | Theo màn |
| ST-ERROR | Lỗi máy chủ / không rõ | MSG-ERR + dòng nhỏ "Mã tham chiếu: {correlationId}" (từ `error.details`, `_conventions.md` §3) | "Thử lại" |
| ST-OFFLINE | Mất mạng | MSG-NET; không hiện dữ liệu cũ để sửa (P6) | "Thử lại" |
| ST-SESSION | Phiên hết hạn | `SessionExpiredDialog` với MSG-SESSION; dữ liệu đã lưu không mất | "Đăng nhập" → `auth-login` → quay lại màn cũ |
| ST-CONFLICT | Xung đột hai thiết bị | `ConflictDialog` với MSG-CONFLICT | "Tải lại" |

**Thông điệp dùng chung (nguyên văn):**

| Mã | Chữ hiển thị |
|---|---|
| MSG-NET | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." |
| MSG-ERR | "Đã có lỗi xảy ra. Vui lòng thử lại." |
| MSG-SESSION | "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. Dữ liệu đã lưu của bạn vẫn còn." |
| MSG-CONFLICT | "Dữ liệu này vừa được thay đổi trên thiết bị khác. Tải lại để xem bản mới nhất rồi sửa tiếp." |
| MSG-SAVING / MSG-SAVED | "Đang lưu…" / "Đã lưu" |
| MSG-SAVE-FAIL | "Chưa lưu được thay đổi." (nút "Thử lại") |
| MSG-ESTIMATE | "Chi phí ước tính, không phải giá đặt dịch vụ." |

> Chữ lỗi do máy chủ trả (`messageVi`) phải trùng chữ trong page spec cho cùng mã lỗi — chỗ nào là nguồn chuẩn: DQ-12.

## 7. Nhãn cố định (chữ theo BRD/PRD — không diễn đạt lại)

| Tình huống | Nhãn | Nguồn |
|---|---|---|
| Chặng di chuyển thiếu thời gian / khoảng cách / chi phí | "chưa xác định" | BRULE-ATP-33 · AC-F20.2 |
| Khoản chi chưa có giá (trong tổng) | "chưa gồm: {tên khoản}" (vd "chưa gồm: vé tham quan") | BRULE-ATP-37 · AC-F24.1 |
| Phương án / tổng có khoản thiếu | "ước tính chưa đủ" | BRULE-ATP-37 · AC-F16.2 |
| Địa điểm thiếu thời lượng | Mục "Gợi ý chưa xếp giờ" | BRULE-ATP-39 · AC-F19.1 |
| Khoản theo đầu người khi thiếu số người | "tạm tính 1 người" | AC-F13.1 · AC-F24.4 |
| Lưu trú, ăn uống trong tổng | "tính theo lựa chọn 1" | AC-F22.4 · AC-F23.4 |
| Chuyến đi đang sinh phương án | "Đang tạo" | AC-F14.8 |
| Địa điểm thiếu toạ độ trên bản đồ | "Không định vị được" | AC-F31.1 |
| Đoạn không lấy được tuyến | "Không có dữ liệu tuyến đường" (không vẽ đường) | AC-F32.2 |
| Mọi số tiền, đánh giá, thời gian di chuyển từ nguồn ngoài | "Ước tính" + "Nguồn: {nguồn} · cập nhật {dd/MM/yyyy}" | AC-F24.5 · NFR-ATP-05 |
| Phương án vượt ngân sách | "Vượt ngân sách {số tiền}" | BRULE-ATP-11 · AC-F24.3 |
| Phương án thay thế | "Phương án thay thế" + danh sách vi phạm | AC-F16.3 · AC-F17.3 |
| Địa điểm thiếu giờ mở cửa | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" (chữ đề xuất; vế "cảnh báo" là nguồn) | BRULE-ATP-13 · AC-F18.2 |
| Trường thiếu của lưu trú / ăn uống / địa điểm (giá, vị trí, đánh giá, khoảng cách) | "chưa xác định" — **chờ duyệt mở rộng** | AC-F22.2, F23.2 · DQ-02 |
| Nút báo | "Báo phương án không phù hợp" | AC-F40.1 |

Quy tắc chữ: giữ nguyên từ; chỉ viết hoa chữ cái đầu khi nhãn đứng đầu dòng hoặc nằm một mình trong chip. Không thay "chưa gồm" bằng "chưa có giá", không hiện `0 đ` cho giá thiếu (AC-F23.2).

## 8. Ngôn ngữ và định dạng

| Mục | Quy ước |
|---|---|
| Ngôn ngữ | Tiếng Việt toàn bộ giao diện GĐ1 (NFR-GD1-09) |
| Số tiền | VND số nguyên, dấu chấm phân nghìn, hậu tố " đ": `7.000.000 đ`. Không làm tròn thành "triệu" để tránh lệch với số máy chủ |
| Ngày | `dd/MM/yyyy`; trong lịch trình kèm thứ: `T3, 01/12/2026` |
| Giờ | `HH:mm` 24 giờ, giờ địa phương tại điểm đến (BRULE-ATP-04) |
| Số ngày | "{N} ngày" tính cả ngày đi và ngày về (BRULE-ATP-03) |
| Xưng hô | "bạn"; câu ngắn; không thuật ngữ kỹ thuật, không mã lỗi ở nội dung chính |
| Câu chữ về AI | "AI đề xuất"; không dùng "chính xác", "đảm bảo", "tốt nhất" |

## 9. Trợ năng (WCAG 2.1 AA)

- Vùng chạm ≥ 48 dp; khoảng cách giữa hai vùng chạm ≥ 8 dp.
- Tương phản chữ ≥ 4.5:1 (chữ ≥ 18sp đậm: ≥ 3:1); viền trường, icon trạng thái ≥ 3:1.
- Mọi trạng thái (lỗi, cảnh báo, nhãn dữ liệu thiếu, phương án thay thế, ghim bản đồ theo ngày) có **icon + chữ**, không dựa màu một mình.
- TalkBack: mọi icon nút có nhãn; `PlanCard` đọc thành một câu: "Phương án 1. Tổng chi phí ước tính 7.000.000 đồng. Trong ngân sách." ; lỗi trường được thông báo khi xuất hiện; snackbar được đọc.
- Kéo thả (đổi thứ tự hoạt động, điểm đến) luôn có cách thay thế bằng nút "Lên" / "Xuống".
- Cỡ chữ hệ thống 130% không cắt chữ, không chồng khối; nội dung dài thì cuộn.
- Tôn trọng tuỳ chọn giảm chuyển động của hệ thống (tiến trình chờ AI không dùng hiệu ứng nhấp nháy).
- Trang web: dùng thẻ ngữ nghĩa, nhãn `label` cho mọi trường, điều hướng được bằng bàn phím, viền focus rõ.

## 10. Truy vết F-GD1 → mã màn

| F-GD1 | Tên | Có UI? | Mã màn | Ghi chú |
|---|---|---|---|---|
| 01 | Đăng ký bằng email | Có | `auth-welcome`, `auth-register` | |
| 02 | Xác minh email | Có | `auth-verify-email`, `trip-list` (banner), `settings`, `web/email-verify` | |
| 03 | Đăng nhập email | Có | `auth-login` · ST-SESSION | |
| 04 | Đăng nhập Google | Có | `auth-welcome`, `auth-login`, `auth-google-consent` | |
| 05 | Đặt lại mật khẩu | Có | `auth-forgot-password`, `web/password-reset` | |
| 06 | Đăng xuất | Có | `settings` | |
| 07 | Hồ sơ du lịch | Có | `profile-travel` | |
| 08 | Xoá tài khoản trong app | Có | `settings`, `account-delete` | |
| 09 | Xoá tài khoản qua web | Có (web) | `web/account-deletion` | Miễn điều kiện 1+2 (PRD §7.10) |
| 10 | Tạo chuyến đi — bắt buộc | Có | `trip-form` | |
| 11 | Thông tin tuỳ chọn | Có | `trip-form` | |
| 12 | Phân tích yêu cầu | **Không** | — | Backend; giao diện chỉ thấy kết quả qua phương án |
| 13 | Lập lịch khi thiếu tuỳ chọn | Có (một phần) | `people-count-prompt`, `cost-breakdown`, `plan-detail` | Phần sở thích/phương tiện thiếu là Backend |
| 14 | Sinh phương án | Có | `plan-generating`, `plan-compare`, `trip-list`, `trip-detail` | |
| 15 | Xếp hạng | **Không có màn riêng** | thể hiện bằng thứ tự ở `plan-compare` | Backend xếp; app không tự sắp lại |
| 16 | So sánh và chọn | Có | `plan-compare`, `plan-detail` | |
| 17 | Phương án thay thế | Có | `plan-compare`, `plan-detail`, `itinerary` | |
| 18 | Giờ mở cửa | Có (hiển thị) | `plan-detail`, `itinerary`, `place-detail` | Ràng buộc ở Backend |
| 19 | Thời lượng, gợi ý chưa xếp giờ | Có (hiển thị) | `plan-detail`, `itinerary`, `itinerary-edit` | |
| 20 | Phương tiện, chặng | Có (hiển thị) | `plan-detail`, `itinerary` | |
| 21 | Gợi ý điểm tham quan | Có (hiển thị) | `plan-detail`, `itinerary`, `place-detail` | |
| 22 | Gợi ý lưu trú | Có (hiển thị) | `plan-detail`, `itinerary`, `place-detail` | |
| 23 | Gợi ý ăn uống | Có (hiển thị) | `plan-detail`, `itinerary`, `place-detail` | |
| 24 | Ước tính chi phí | Có | `plan-compare`, `plan-detail`, `itinerary`, `cost-breakdown` | |
| 25 | Liên kết nhà cung cấp | Có | `place-detail` | Could |
| 26 | Lưu và mở lại | Có | `plan-detail`, `itinerary`, `trip-list`, `trip-detail` | |
| 27 | Danh sách, sửa, xoá chuyến đi | Có | `trip-list`, `trip-detail`, `trip-form` | |
| 28 | Chỉnh sửa thủ công | Có | `itinerary-edit`, `activity-edit`, `activity-add` | |
| 29 | Hoạt động cố định | Có | `itinerary-edit`, `activity-edit`, `itinerary` | Could |
| 30 | Tạo lại lịch trình | Có | `itinerary`, `trip-detail`, `plan-generating`, `plan-compare` | Could |
| 31 | Bản đồ | Có | `itinerary-map` | |
| 32 | Tuyến đường | Có | `itinerary-map` | |
| 33 | Thứ tự điểm đến | Có | `destination-order`, `trip-detail` | Should; thời điểm đề xuất: DQ-09 |
| 34 | Dữ liệu 6 điểm đến | **Không** | (danh sách 6 điểm đến hiện ở `trip-form`) | Backend + vận hành |
| 35 | Hướng dẫn người dùng mới | Có | `onboarding` | |
| 36 | Chính sách quyền riêng tư | Có | `privacy-policy-viewer`, `web/privacy-policy`, liên kết ở `auth-welcome`, `auth-register`, `settings` | Miễn điều kiện 1+2 (PRD §7.10) |
| 37 | Phát hành Google Play | **Không** | — | Vận hành Play Console (khai Data safety, App access, đối tượng 18+) |
| 38 | Bộ kiểm thử 20 chuyến | **Không** | — | `afp-backend/evals/` + phiếu chấm, không có màn trong app |
| 39 | Đồng ý 18+ khi đăng ký | Có | `auth-register`, `auth-google-consent` | Chưa vào BRD (DECISIONS 24/10) |
| 40 | Báo phương án không phù hợp | Có | `plan-compare`, `plan-report`, `plan-detail` | Chưa vào BRD (DECISIONS 24/10) |

**Feature không có màn:** F-GD1-12, 15, 34, 37, 38 — Backend hoặc vận hành, PRD §7.10 ghi bề mặt không có App hiển thị riêng. Mọi F-GD1 có bề mặt App hoặc Web đều có ít nhất một màn.

## 11. Câu hỏi mở (design — mã `DQ-xx`)

> Agent không tự trả lời. Page spec trỏ về mã ở đây bằng "Chờ quyết (DQ-xx)"; câu đã có mã OQ/Q trong PRD thì trỏ "Chờ quyết (OQ-xx)".

| Mã | Câu hỏi | Ảnh hưởng | Spec đang làm tạm |
|---|---|---|---|
| DQ-01 | **Đã chốt 18/12/2026 (DX-03): không có nút Huỷ ở GĐ1.** Câu hỏi gốc: Có nút "Huỷ" lượt tạo phương án không? DX-03 (PRD §16) chưa duyệt; MASTER v0.1 và `afp-app` PRD NFR-AP-02 ghi "huỷ được" | `plan-generating` | Không đặt nút Huỷ; cho rời màn (AC-F14.8). Lượt tạo chỉ bị huỷ khi người dùng sửa ngày/điểm đến/ngân sách/số người hoặc xoá chuyến đi (lifecycle §9) |
| DQ-02 | Trường thiếu của lưu trú, ăn uống, địa điểm (giá, vị trí, đánh giá, khoảng cách) ghi chữ gì? BRD chỉ quy định "chưa xác định" cho chặng | `place-detail`, `OptionList` | Dùng "chưa xác định" |
| DQ-03 | "Điều khoản sử dụng" (F-GD1-39) nằm ở trang nào? `web/pages/README.md` chỉ có chính sách quyền riêng tư | `auth-register`, `auth-google-consent`, `privacy-policy-viewer`, `web/privacy-policy` | Liên kết "Điều khoản sử dụng" trỏ tới mục riêng trong trang chính sách cho tới khi có quyết định |
| DQ-04 | AC-F05.3 (phản hồi giống nhau, không lộ email) mâu thuẫn AC-F05.5 (hướng dẫn riêng cho tài khoản chỉ Google hoặc chưa xác minh — lộ là email có tài khoản). Áp dụng cho cả phản hồi khi nhập email ở `web/account-deletion` | `auth-forgot-password`, `web/account-deletion` | **Đã đóng 26/10/2026:** bỏ AC-F05.3, theo AC-F05.5 (nguồn chủ dự án); form xoá qua web báo MSG-WEB-EMAIL-NOT-FOUND |
| DQ-05 | Hồ sơ du lịch: tuổi nhập dạng gì, giới hạn nào, có ràng buộc với xác nhận 18+ không; phong cách chọn một hay nhiều; ngân sách thường dùng có ràng buộc gì; phương tiện yêu thích chọn một hay nhiều | `profile-travel` | Tuổi: số nguyên, để trống được; phong cách: chọn một; phương tiện: chọn nhiều; ngân sách: > 0 nếu nhập |
| DQ-06 | Phương tiện mong muốn của chuyến đi chọn được bao nhiêu (một liên tỉnh + một nội thành? nhiều?) | `trip-form` | Chọn nhiều, chia 2 nhóm liên tỉnh / nội thành |
| DQ-07 | Ràng buộc giờ đi / giờ về: chuyến 1 ngày có chặn giờ về trước giờ đi không; giờ ngoài 08:00–21:00 (07:00–22:00 khi máy chủ bật lịch trải cả ngày, CR-016) thì sao | `trip-form` | Chuyến 1 ngày: báo lỗi nếu giờ về không sau giờ đi (đề xuất) — chờ duyệt |
| DQ-08 | Lưu trú và ăn uống có nằm trong dòng thời gian như hoạt động có giờ không; bản đồ hiện lựa chọn nào (AC-F31 nói "điểm tham quan, lưu trú, ăn uống theo đúng thứ tự lịch trình") | `plan-detail`, `itinerary`, `itinerary-map` | Dòng thời gian hiện mọi hoạt động contract trả (mọi loại); `OptionList` riêng cho lưu trú/ăn uống; bản đồ ghim theo hoạt động |
| DQ-09 | F-GD1-33: hệ thống đề xuất thứ tự điểm đến **lúc nào** (khi lưu chuyến đi, trước khi tạo lịch trình, hay khi người dùng mở màn)? Cộng OQ-12 (thiếu thời gian di chuyển) | `destination-order`, `trip-detail` | Màn riêng mở từ `trip-detail` khi chuyến có ≥2 điểm đến |
| DQ-10 | Mã xác minh xoá qua web: độ dài, thời hạn hiệu lực (lifecycle có trạng thái "Hết hạn" nhưng chưa có thời gian), số lần nhập sai tối đa (OQ-16) | `web/account-deletion` | Ghi "theo contract" |
| DQ-11 | Liên kết xác minh / đặt lại mật khẩu mở trên máy **có** cài app: mở app hay luôn mở trang web? | `web/email-verify`, `web/password-reset` | Luôn mở trang web do Backend phục vụ (DECISIONS 23/10 v1.3) |
| DQ-12 | Nguồn chuẩn của câu chữ lỗi: page spec hay `messageVi` trong contract? | Mọi màn | Page spec là chữ đề xuất; contract dùng cùng câu khi viết |
| DQ-13 | Giờ bắt đầu **bằng** giờ kết thúc có bị chặn không? AC-F28.4 chỉ chặn "sau" | `activity-edit` | Chặn khi bắt đầu sau kết thúc; bằng nhau cho lưu — chờ duyệt |
| DQ-14 | F-GD1-30 (Could) nếu lùi sang GĐ2: cảnh báo lịch trình lệch (AC-F27.4) "gợi ý tạo lại" hiển thị gì khi không có nút tạo lại? | `itinerary`, `trip-detail` | Giữ cảnh báo, ẩn nút "Tạo lại lịch trình"; không để nút chết |
| DQ-15 | Có cho xem lại hướng dẫn từ cài đặt không? AC-F35.3 chỉ nói không tự hiện lại | `onboarding`, `settings` | Không đặt mục xem lại |
| DQ-16 | Lý do báo phương án không phù hợp (PRD §7.10 "lý do (tuỳ chọn)"): chữ tự do hay danh mục; độ dài tối đa | `plan-report` | Chữ tự do, tuỳ chọn; độ dài theo contract |
| DQ-17 | Trong 15 phút tạm khoá (AC-F03.4): có cho đặt lại mật khẩu, có cho đăng nhập Google không? | `auth-login` | Vẫn hiện "Quên mật khẩu?" và nút Google; hành vi máy chủ theo contract |
| DQ-18 | Tên ứng dụng hiển thị, tên nhà phát triển, email liên hệ trên trang web (Google Play yêu cầu trang xoá nêu tên ứng dụng/nhà phát triển) | `web/account-deletion`, `web/privacy-policy` | Placeholder `{TÊN ỨNG DỤNG}`, `{EMAIL LIÊN HỆ}` |
| DQ-19 | Sau khi rời `plan-generating`, app biết kết quả bằng cách nào (hỏi trạng thái khi mở lại, hay đẩy)? GĐ1 không có thông báo đẩy trong phạm vi | `plan-generating`, `trip-list` | Trạng thái cập nhật khi người dùng mở/kéo làm mới danh sách hoặc chuyến đi (`_conventions.md` §6 chờ chốt) |

Câu hỏi đã có mã ở PRD mà spec chạm: **OQ-12** (thứ tự khi thiếu dữ liệu) · **OQ-16** (giới hạn tải, số lần gửi lại) · **OQ-20** (thời hạn liên kết) · **OQ-22** (ngưỡng dừng chờ AI) · **OQ-27** (dữ liệu ở nhà cung cấp — màn xoá, chính sách) · **Q-19** (nội dung đồng ý, chính sách theo Luật 91/2025/QH15).

## 12. Mâu thuẫn nguồn phát hiện khi viết spec

| # | Chỗ vênh | Spec chọn | Lý do |
|---|---|---|---|
| M1 | MASTER v0.1 "Chờ AI: tiến trình + huỷ" và `afp-app/docs/specs/PRD.md` NFR-AP-02 "huỷ được" ↔ PRD-GD1 §16 DX-03 "Huỷ lượt tạo" (chốt 18/12/2026: không làm ở GĐ1) | Không có nút Huỷ (DQ-01) | PRD giai đoạn > PRD hệ; không thêm nghiệp vụ chưa duyệt |
| M2 | `03-ux-flows` huy hiệu "Gần ngân sách nhất", "phương án gần ngân sách nhất đứng đầu" ↔ BRULE-ATP-17 (trong ngân sách, tổng cao nhất đứng đầu; vd AC-F15.1: phương án 7 triệu đứng trước phương án vượt 0,5 triệu dù xa ngân sách hơn) | Không gắn huy hiệu; chỉ đánh số "Phương án 1/2/3" theo thứ tự máy chủ | Huy hiệu sai nghĩa với quy tắc xếp hạng. ⟨Δ 27/12 CR-015, chờ Sang duyệt⟩: thẻ mang tên nhịp theo `PlanOption.pace`; vẫn không gắn huy hiệu ngân sách |
| M3 | `03-ux-flows` vẽ nét đứt "Chưa có tuyến" ↔ AC-F32.2 "không vẽ đường thẳng hay tuyến giả" | Không vẽ gì giữa hai ghim; ghi "Không có dữ liệu tuyến đường" ở danh sách đoạn | AC PRD |
| M4 | `03-ux-flows` nút "Báo sai thông tin", nhãn "Đã kiểm chứng" ↔ không có trong PRD-GD1 (PRD có F-GD1-40 báo **phương án**) | Không thiết kế | Không thêm nghiệp vụ |
| M5 | `03-ux-flows` xoá tài khoản bắt nhập lại mật khẩu + gõ "XOÁ"; lưu nháp cục bộ; hiện dữ liệu đã tải khi mất mạng; gửi báo cáo khi có mạng ↔ PRD không có (offline là GĐ2) | 2 bước xác nhận theo MASTER; không lưu cục bộ | Không thêm nghiệp vụ, không chạm GĐ2 |
| M6 | `OPEN-QUESTIONS-TRACKER.md` OQ-21 "người dùng sửa sau" (chia ngày) ↔ PRD v1.2 đã bỏ vế "sửa được sau" khỏi AC-F10.7 | Không có giao diện sửa chia ngày | PRD mới hơn, AC là nguồn |
| M7 | `OPEN-QUESTIONS-TRACKER.md` OQ-07 "hôm nay thì từ lúc tạo + di chuyển" ↔ AC-F14.7 / DECISIONS v1.4 "giờ tạo làm tròn lên mốc 30 phút" | Theo AC-F14.7 (chỉ ảnh hưởng hiển thị giờ) | DECISIONS thắng |
| M8 | `03-ux-flows` cỡ chữ 200% ↔ MASTER v0.1 và NFR-AP-04 130% | 130% | Nháp không phải nguồn |
| M9 | AC-F05.3 ↔ AC-F05.5 (cùng PRD) | DQ-04 | Đã đóng 26/10/2026 |
| M10 | F-GD1-09, 36 "miễn điều kiện 1+2 của cổng" (PRD §7.10) ↔ `web/pages/README.md` liệt kê là trang design | Viết spec nhưng ghi rõ không chặn cổng | |
| M11 | `03-ux-flows` S07 "không chặn dùng app cho tới khi PRD quyết" — đã quyết (OQ-09, AC-F02.6) | Theo AC-F02.6 | |
