# CR-018 · Bảng tin "nơi đang ở" theo vị trí ở Khám phá

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Sang chốt hướng 28/12/2026 (dùng GPS, gồm cả chuyến chia sẻ); chờ Bình (Backend TL) xem phần contract.** Chưa có dòng nào của phiếu này có hiệu lực trước khi PR spec sửa contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 28/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 28/12/2026 (journal app `2026-12-28-rd-60-tab-noi-dang-o-gps.md`) |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng. F-61 là Should; tab đầu RD-60 đang ghi cố định "Đà Nẵng" và không có bài |
| **Nấc vào** (`WORKFLOW.md` §8) | L2 — thêm hành vi ở app và backend, contract chỉ thêm |
| **Hệ bị chạm** | app · backend · ecosystem (contract) |
| **Contract đổi?** | có: `community-api.md` v0.1.3 (§2.7, §3.7, §3.8) và `place-api.md` (thêm 1 route); chỉ thêm, không đổi field cũ |
| **Feature / mã BRD liên quan** | F-61 · AC-KP-61.1 · NFR-06 · AC-TK-10.2, 10.3 · ADR-AP-04 |

## 1. Cần gì

Tab đầu của Khám phá hiện các bài quanh nơi người dùng đang đứng, trong 15 km, gần trước, và ghi tên nơi đó lên tab (AC-KP-61.1). Người dùng không cho vị trí thì tab theo thành phố của chuyến đang đi.

Hiện contract chỉ có hai tab `for_you`, `following` (`community-api.md` §2.7, §3.7) và travel-backend `main` cũng chỉ có hai giá trị này (`community/domain/FeedTab.java`). App không có cách lấy bài theo toạ độ, nên tên tab bị ghi cố định "Đà Nẵng".

## 2. Vì sao

- Làm: tab đầu đúng nghĩa "nơi đang ở", người đang đi chơi thấy bài quanh mình (F-61, OFL-22 trong `rd-60-kham-pha.md`).
- Không làm: tab đầu sai với mọi người không ở Đà Nẵng; hoặc phải ẩn tab, mất một trong ba tab của thiết kế.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Nhi (Mobile TL) |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Bình (Backend TL): xem phần contract, tính khoảng cách, che toạ độ trong log |
| **Ảnh hưởng cổng M1/M2/M3** | Không chặn cổng; F-61 là Should |
| **Ảnh hưởng contract / cascade** | Thêm, không breaking: `FeedTab.nearby`, query `lat`, `lng`, field `FeedItem.distanceKm` (nullable), route tên nơi. Cần `CASC-E` khi sửa contract |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Quyền mới `ACCESS_COARSE_LOCATION`, chỉ khi đang dùng app (ADR-AP-04). Data safety khai "Vị trí gần đúng", không chia sẻ; là "xử lý tạm thời" chỉ khi Backend không lưu, không log toạ độ (§4.A, mục 4) |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (chọn) | App lấy vị trí gần đúng (ADR-AP-04), gửi toạ độ làm tròn; Backend lọc bài trong 15 km và trả tên nơi. Không có vị trí ⇒ `for_you&destinationId` của chuyến đang đi | Theo lịch Backend | Backend: 1 giá trị tab, 1 route, 1 field. App: phiếu cỡ L | Toạ độ lọt vào log nếu không che |
| **B** | Không dùng GPS, tab luôn theo thành phố chọn hoặc của chuyến đang đi (`destinationId` có sẵn) | Ngay | Chỉ app | Không đạt "15 km, gần trước"; cần màn chọn thành phố chưa vẽ |
| **C** | Ẩn tab đầu tới giai đoạn sau | Ngay | Rất ít | Mất một tab của thiết kế |

### 4.A Chi tiết phương án A (đề xuất contract, chờ Bình xem)

1. **`GET /api/app/v1/community/feed?tab=nearby&lat=…&lng=…`** (`community-api.md` §2.7)
   - `FeedTab` thêm `nearby`. Với `nearby`: `lat`, `lng` bắt buộc; `destinationId` bị bỏ qua; `limit`, `offset` như cũ.
   - App gửi toạ độ làm tròn 2 chữ số thập phân (khoảng 1,1 km).
   - Bán kính cố định 15 km theo đường chim bay, cách tính như `place-api.md` §2.3. Gần trước; bằng khoảng cách thì mới đăng trước, rồi theo `id`.
   - Bài được tính (Sang chốt 28/12): chuyến chia sẻ `public` có ít nhất một nơi trong lịch có toạ độ nằm trong 15 km, khoảng cách tới nơi gần nhất; bài check-in (khi có `check_in` ở v0.2) tính theo nơi check-in.
   - Lọc bỏ như `for_you`.
   - Lỗi: `422 COMMON_VALIDATION_FAILED` khi thiếu `lat` hoặc `lng`, hoặc ngoài khoảng −90…90, −180…180. Không có bài ⇒ `200`, danh sách rỗng.
2. **`FeedItem.distanceKm: number | null`** (§3.8), làm tròn 1 chữ số; chỉ có ở tab `nearby`, tab khác `null`.
3. **`GET /api/app/v1/place/areas/nearest?lat=…&lng=…`** (`place-api.md`): `{ destinationId, name }` của điểm đến gần nhất; không có điểm đến trong 50 km ⇒ `data = null` (số 50 km là đề xuất, chưa đo). Tách route vì envelope danh sách chỉ có `data`, `pagination` (`_conventions.md`).
4. **Quyền riêng tư**: Backend không lưu toạ độ, không gắn với tài khoản; che `lat`, `lng` trong access log, log gateway và trace.
5. **Mock**: một toạ độ ở Đà Nẵng có ≥2 chuyến trong 15 km, một toạ độ ngoài biển không có bài.

Bản handoff đầy đủ cho Backend: travel-connect `docs/progress/cr-drafts/HANDOFF-backend-bang-tin-gan-ban.md`.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A — Sang chốt hướng 28/12/2026 ("3", rồi "duyệt geolocator, lấy cả chuyến chia sẻ, hiện nút Bật vị trí"); chờ Bình xác nhận phần contract |
| **Người quyết · ngày** | Sang · 28/12/2026 |
| **Delta hồ sơ** | `community-api.md` v0.1.3 → v0.1.4 · `place-api.md` thêm route · `registry.md` · `CASC-E` · TASK app mới (cỡ L) · TASK backend mới |
| **Branch / PR** | `ecosystem/spec/cr-018-bang-tin-noi-dang-o` (phiếu nháp) · PR sửa contract sau khi Bình xem |
| **Đã ghi DECISIONS** | có (28/12/2026) |
