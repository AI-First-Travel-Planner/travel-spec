# TASK-181: RD-62, RD-63 ảnh điểm đến từ máy chủ (F-20, F-24, CASC-E-046)

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-180-anh-diem-den (2/3)
**Dependencies**: TASK-180 (blocks) — `DestinationPhotoLoader`, `PhotoInfoButton`, tấm "Thông tin ảnh" · `trip-api.md` v0.5 (contract, đã ghim, staging có)
**Parallel**: no — `blocks` bởi TASK-180; trùng `lib/features/itinerary/presentation/day_plan_view.dart` với TASK-034, 039, 107 (đã kiểm bằng `task-collision.sh` 30/12/2026, chỉ kể phiếu chưa có mã ở `main`). Làm song song được với TASK-182
**Trạng thái**: `/task-review` 30/12/2026: PASS (lần 2). Sang duyệt 30/12/2026. Quy trình như cỡ L theo chain.

## 1. Mục đích & Phạm vi

So sánh phương án (RD-62) và Lịch từng ngày (RD-63) vẽ ảnh đóng gói; nơi chưa có ảnh riêng thì hiện ảnh hàng dừa chung. Phiếu này thay bằng ảnh điểm đến của máy chủ và ghi công bằng nút ⓘ.

**Trong phạm vi**
- Ba thẻ phương án ở RD-62.
- Ảnh bìa RD-63: lịch đã lưu và phương án đang xem (RD-63e).

**Ngoài phạm vi**
- Đổi ảnh bìa theo ngày đang chọn: giữ ảnh của điểm đến đầu như hiện tại.
- Dải "Lịch trình đi {điểm đến}" và ảnh địa điểm trong thẻ hoạt động (B-06).
- RD-61 (TASK-182).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-20, F-24 (Must) |
| PRD | `docs/rd-spec/PRD.md` FR-AI-20 (AC-AI-20.1), FR-AI-21 (AC-AI-21.1: nút cờ), FR-LT-24 (AC-LT-24.2: cuộn qua ảnh bìa) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-03, UF-05 |
| NFR | NFR-02 · NFR-07 |
| Contract | `afp-ecosystem/api-contracts/trip-api.md` v0.5 §2.1, §3.1 · `place-api.md` §3.7 · CASC-E-046 |
| ADR | ADR-E11 mục 5, mục 11 |
| Design | `afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md`, `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (sửa 30/12/2026) · MASTER §3.5, §4 `IconButton` · export `afp-design/app/exports/screens/rd-62-so-sanh-3-phuong-an.png`, `rd-63-lich-tung-ngay-tuy-chinh.png` (chưa vẽ nút ⓘ) |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-180 nền và RD-31 · TASK-181 RD-62, RD-63 · TASK-182 RD-61 |

## 3. Yêu cầu chức năng

- **FR-T181-1 — `PlaceImage` nhận ảnh máy chủ.** Thêm tham số tuỳ chọn `image` (`ImageProvider?`). Có thì vẽ ảnh đó với cùng cách cắt, bo góc, lớp tối; `null` thì như cũ. Vẫn có `errorBuilder`.
- **FR-T181-2 — RD-62.** Ba thẻ dùng `photos[0]` của điểm đến đầu, giữ ba góc cắt hiện có. Danh sách bọc một `DestinationPhotoLoader`, không mỗi thẻ một bộ tải. Cỡ giải mã tính theo thẻ mở (rộng thẻ × cao 208dp), không đổi theo hiệu ứng mở, thu thẻ.
- **FR-T181-3 — Nút ⓘ ở RD-62.** Mỗi thẻ có nút ở góc trên phải, cách mép `AppSpace.s2`. Thẻ đang mở có nút cờ ở đó thì ⓘ nằm ngay bên trái nút cờ, hai vùng chạm không chồng nhau. Bấm ⓘ không mở, không thu thẻ.
- **FR-T181-4 — RD-63.** Ảnh bìa dùng `photos[0]` của điểm đến có tên `city`. `destinationId` lấy từ `cityNames` (mục có giá trị bằng `city`); không có thì tra theo tên. Chuyến mở không kèm tên điểm đến thì giữ ảnh mặc định.
- **FR-T181-5 — Nút ⓘ ở RD-63.** Nằm sát mép phải, ngay dưới thanh trên. Mờ dần khi cuộn, mờ hết và ngừng nhận chạm từ `t ≥ 0.25` (cuộn 36dp), sớm hơn tên điểm đến. Lý do: nút "Xem đường đi trên bản đồ" đi lên khi cuộn và chạm vùng của ⓘ từ 40dp.

## 4. Giao diện & Trạng thái

- Nút, tấm: đúng TASK-180 §4, không thêm chữ mới.
- RD-62: chữ trên thẻ giữ lề phải 56dp; thẻ thu (cao 104dp) có nút ⓘ và không tràn ở chữ 130%.
- RD-63: nút không chồng nút ba chấm, nút "Xem đường đi trên bản đồ", tên điểm đến ở 360dp, chữ 130%, ở mọi mức cuộn mà ⓘ còn nhận chạm.
- Trong lúc đang chọn phương án, nút ⓘ vẫn bấm được vì chỉ mở tấm xem.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải ảnh | Ảnh đóng gói hoặc ảnh mặc định, không có nút ⓘ |
| Có ảnh | Ảnh máy chủ, nút ⓘ |
| Rỗng, lỗi máy chủ, ảnh tải lỗi, mất mạng khi chưa có ảnh | Như đang tải, không báo. Trạng thái của phần lịch, phương án giữ nguyên |
| Mất mạng, ảnh còn trong bộ đệm | Vẫn hiện ảnh máy chủ, nút ⓘ (TASK-180 §4) |

## 5. Giao diện tích hợp & Dữ liệu

Không thêm lượt gọi riêng: đọc `destinationPhotosProvider` của TASK-180, tức `GET /api/app/v1/trip/destinations` (`limit` integer optional, `offset` integer optional; phản hồi `{success, data: Destination[], pagination}`).

Field dùng: `Destination.id` UUIDv7, `name` string, `photos` `Photo[]` (chỉ phần tử đầu) với `url` string, `width`, `height` integer, `author` string, `license`, `licenseUrl`, `sourceUrl` string?. Ghép theo `destinationId` (contract §3.1).

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Luật kiểm ảnh, cỡ giải mã, không log: TASK-180 §6.1 đến §6.3, §6.6.
2. RD-63 tính cỡ giải mã theo khung đầy đủ (rộng màn × chiều cao ảnh bìa lúc chưa cuộn), không đổi theo lúc cuộn, để không giải mã lại khi cuộn.
3. `_CoverHeader.shouldRebuild` luôn `true`: bộ tải phải giữ trạng thái qua các lần dựng, không tải lại khi cuộn.
4. Chuyến nhiều điểm đến: chỉ dùng ảnh của điểm đến đầu, khớp tên đang hiện trên ảnh bìa.
5. Chuyến chỉ có trong máy (không có `id`): tra theo tên, luật TASK-180 §6.7.
6. Hai màn gọi `dropFailedDestinationPhotos` (TASK-180 FR-T180-2) một lần sau khung hình đầu khi mở, để lượt đọc lỗi trước đó được gọi lại.
7. Test giả ảnh mạng theo TASK-180 TC-T180-7 (`debugNetworkImageHttpClientProvider`, xoá `imageCache` sau mỗi ca), không dùng `HttpOverrides`.

## 7. Xử lý lỗi

Không thêm mã lỗi. Lỗi đọc danh mục (401 `AUTH_*`, 403 `ACCOUNT_NOT_REGISTERED`, mạng, 5xx): dùng ảnh đóng gói, không báo. Không mở được liên kết: snackbar "Không mở được trang này.".

## 8. NFR liên quan

- NFR-02, NFR-07. Vùng chạm ≥ 48dp, chữ 130%, có nhãn đọc (rule 04).
- Cuộn RD-63 không giải mã lại ảnh (§6.2).

## 9. Acceptance Criteria (EARS)

- **AC-T181-1** — WHEN mở RD-62 và ảnh điểm đến đầu đã tải xong, THE SYSTEM SHALL hiện ảnh đó trên cả ba thẻ, mỗi thẻ một góc cắt, kèm nút ⓘ trên từng thẻ.
- **AC-T181-2** — WHEN bấm ⓘ trên một thẻ, THE SYSTEM SHALL mở tấm "Thông tin ảnh" và giữ nguyên thẻ đang mở.
- **AC-T181-3** — WHEN mở RD-63 (lịch đã lưu hoặc phương án đang xem) và ảnh đã tải xong, THE SYSTEM SHALL hiện ảnh máy chủ ở ảnh bìa kèm nút ⓘ.
- **AC-T181-4** — WHILE ảnh bìa đã cuộn từ một phần tư quãng thu gọn trở lên, THE SYSTEM SHALL ẩn nút ⓘ và không nhận chạm ở vị trí đó.
- **AC-T181-5** — IF không có ảnh dùng được (máy chủ không trả, tải lỗi, hoặc mất mạng khi chưa tải), THEN THE SYSTEM SHALL giữ ảnh đóng gói, không hiện nút ⓘ, và mọi thao tác khác của hai màn chạy như cũ.

## 10. Test Cases

| ID | Lớp | Ca | Kỳ vọng |
|---|---|---|---|
| TC-T181-1 | widget | `PlaceImage` có `image`, `overlay: true`, `alignment` lệch | Vẽ đúng `image`, giữ lớp tối và `alignment`; `image == null` vẽ `assets/photos/{name}.jpg` |
| TC-T181-2 | widget | RD-62 ba phương án, ảnh tải xong (cách giả mạng ở §6.7) | Ba ảnh máy chủ, ba `alignment` khác nhau, ba nút ⓘ (AC-1) |
| TC-T181-3 | widget | RD-62: bấm ⓘ ở thẻ thu thứ hai, đóng tấm; bấm nút cờ ở thẻ mở | Tấm mở, thẻ đầu vẫn mở; nút cờ vẫn mở "Phương án này chưa ổn?" (AC-2) |
| TC-T181-4 | widget | RD-63 lịch đã lưu, `cityNames` có `destinationId`; ca hai phương án đang xem | Ảnh máy chủ và nút ⓘ ở cả hai (AC-3) |
| TC-T181-5 | widget | RD-63 không có tên điểm đến | Ảnh mặc định, không nút ⓘ |
| TC-T181-6 | widget | RD-63 cuộn tới khi thu gọn rồi chạm vị trí cũ của nút; cuộn về | Không mở tấm; về đầu thì nút lại bấm được (AC-4) |
| TC-T181-7 | widget | RD-63 cuộn lên xuống năm lần | Số yêu cầu tải ảnh vẫn là 1 |
| TC-T181-8 | widget | Hai màn, chưa có ảnh: đang tải, `photos` rỗng, 500, mất mạng; ca năm lượt đọc trước lỗi, có mạng rồi mở màn | Bốn ca đầu: ảnh đóng gói, không nút ⓘ, nội dung khác vẫn hiện (AC-5); ca năm: gọi lại một lần, có ảnh |
| TC-T181-9 | widget | 360dp, chữ 130%, tên phương án dài; RD-63 ở các mức cuộn 0, 30, 36, 40, 60, 72dp | Không tràn; ⓘ không giao nút cờ, nút ba chấm. Mức 0, 30: ⓘ nhận chạm, không giao nút bản đồ; từ 36: ⓘ không nhận chạm, nút bản đồ bấm được |
| TC-T181-10 | widget | Ca có sẵn: `options_artboard_test.dart`, `day_plan_artboard_test.dart`, `place_image_test.dart` | Vẫn xanh, không sửa giá trị kỳ vọng |

Smoke: SP-44 (`TEST_PLAN.md`), phần RD-62, RD-63.

## 11. Giả định & Câu hỏi mở

- 🟡 **A1** — Ba thẻ RD-62 chung một ảnh nên ba nút ⓘ mở cùng một tấm. Làm vậy theo chốt "nút trên từng ảnh" (Sang, 30/12/2026).
- 🟡 **A2** — Nút ⓘ nền trắng cạnh nút cờ nền tối ở RD-62; đổi nút cờ là việc khác.
- 🟡 **A3** — RD-63 mở từ thông báo, từ Quản lý chuyến có thể chưa biết tên điểm đến; phiếu không gọi thêm API để lấy tên.

## 12. Files to Create/Modify

- `lib/core/widgets/place_image.dart` — sửa
- `lib/features/itinerary_options/presentation/options_screen.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `test/core/widgets/place_image_test.dart` — sửa (thêm ca)
- `test/features/itinerary_options/options_photos_test.dart` — tạo mới
- `test/features/itinerary/presentation/day_plan_cover_photo_test.dart` — tạo mới
