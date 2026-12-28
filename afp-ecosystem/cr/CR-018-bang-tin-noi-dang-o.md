# CR-018 · Bảng tin "nơi đang ở" theo vị trí ở Khám phá

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Sang chốt hướng 28/12/2026 (dùng vị trí máy, gồm cả chuyến chia sẻ); chờ Bình (Backend TL) xem phần contract.** Chưa có dòng nào của phiếu này có hiệu lực trước khi PR spec sửa contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 28/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 28/12/2026 (journal app `2026-12-28-rd-60-tab-noi-dang-o-gps.md`) |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng. F-61 là Should; tab đầu RD-60 đang ghi cố định "Đà Nẵng" và không có bài |
| **Nấc vào** (`WORKFLOW.md` §8) | L2 — có trạng thái màn mới chưa vẽ (nút "Bật vị trí", lời giải thích quyền; `rd-60-kham-pha.md:88` ghi "chưa chốt"), kéo theo contract chỉ thêm |
| **Hệ bị chạm** | design · app · backend · ecosystem (contract, ADR-E10) |
| **Contract đổi?** | có: `community-api.md` v0.1.3 (§2.7, §3.7, §3.8) và `trip-api.md` v0.2 (thêm 1 route); chỉ thêm, không đổi field cũ |
| **Feature / mã BRD liên quan** | F-61 · AC-KP-61.1 · NFR-02 · NFR-06 · AC-TK-10.2, 10.3 · ADR-AP-04 · TASK-035 |

## 1. Cần gì

Tab đầu của Khám phá hiện các bài quanh nơi người dùng đang đứng, trong 15 km, gần trước, và ghi tên nơi đó lên tab (AC-KP-61.1). Người dùng không cho vị trí thì tab theo thành phố của chuyến đang đi.

Hiện contract chỉ có hai tab `for_you`, `following` (`community-api.md` §2.7, §3.7) và travel-backend `main` cũng chỉ có hai giá trị này (`community/domain/FeedTab.java`). App không có cách lấy bài theo toạ độ, nên tên tab bị ghi cố định "Đà Nẵng".

Nhánh "hoặc thành phố đã chọn" của AC-KP-61.1 **để sau**: thiết kế đã có tấm "Đổi thành phố" RD-02j (`rd-02-ban-do-kham-pha.md:24, 50`) nhưng RD-02 chưa dựng.

## 2. Vì sao

- Làm: tab đầu đúng nghĩa "nơi đang ở", người đang đi chơi thấy bài quanh mình (F-61, OFL-22 trong `rd-60-kham-pha.md`).
- Không làm: tab đầu sai với mọi người không ở Đà Nẵng; hoặc phải ẩn tab, mất một trong ba tab của thiết kế.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Nhi (Mobile TL) |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Bình (Backend TL): xem phần contract, tính khoảng cách, che toạ độ trong log |
| **Ảnh hưởng cổng M1/M2/M3** | Không chặn cổng; F-61 là Should |
| **Ảnh hưởng contract / cascade** | Thêm, không breaking: `FeedTab.nearby`, query `lat`, `lng`, field `FeedItem.distanceMeters` (nullable), route tên nơi. Cần `CASC-E` khi sửa contract |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Quyền mới `ACCESS_COARSE_LOCATION`, chỉ khi đang dùng app; ADR-E10 sửa 28/12 cho phép và bắt gỡ service vị trí của `geolocator_android`. Data safety: "Vị trí gần đúng" (thêm "chính xác" khi TASK-035 lên), thu, không bắt buộc, "xử lý tạm thời" vì Backend không lưu toạ độ (NFR-02, §4.A mục 4). "Không chia sẻ" đúng cho RD-60; TASK-035 có thể đổi thành chia sẻ với bên cung cấp tuyến đường (`TASK-035.md:149`) |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (chọn) | App lấy vị trí gần đúng (ADR-AP-04, chung seam với TASK-035), gửi toạ độ làm tròn; Backend lọc bài trong 15 km và trả tên nơi. Không có vị trí ⇒ `for_you&destinationId` của chuyến đang đi | Theo lịch Backend | Backend: 1 giá trị tab, 1 route, 1 field. App: phiếu cỡ L | Toạ độ lọt vào log nếu không che |
| **B** | Không dùng GPS, tab luôn theo thành phố chọn hoặc của chuyến đang đi (`destinationId` có sẵn) | Ngay | Chỉ app | Không đạt "15 km, gần trước"; cần dựng RD-02j |
| **C** | Ẩn tab đầu tới giai đoạn sau | Ngay | Rất ít | Mất một tab của thiết kế |

### 4.A Chi tiết phương án A (đề xuất contract, chờ Bình xem)

1. **`GET /api/app/v1/community/feed?tab=nearby&lat=…&lng=…`** (`community-api.md` §2.7)
   - `FeedTab` thêm `nearby`. Với `nearby`: `lat`, `lng` bắt buộc; `destinationId` bị bỏ qua; `limit`, `offset` như cũ. Tab khác mà gửi `lat`, `lng` thì bỏ qua, không lỗi.
   - App gửi toạ độ làm tròn 2 chữ số thập phân (khoảng 1,1 km).
   - Bán kính cố định 15 km theo đường chim bay, cách tính như `place-api.md` §2.3. Gần trước; bằng khoảng cách thì theo thứ tự của `for_you` (mới đăng hoặc mới cập nhật trước), rồi theo `id`.
   - Bài được tính (Sang chốt 28/12): chuyến chia sẻ `public` có ít nhất một nơi trong lịch có toạ độ nằm trong 15 km, khoảng cách tới nơi gần nhất; bài check-in (khi có `check_in` ở v0.2) tính theo nơi check-in.
   - Lọc bỏ như `for_you`.
   - Lỗi: `422 COMMON_VALIDATION_FAILED`, `details.fieldErrors` tại `lat`, `lng`, khi thiếu hoặc ngoài khoảng −90…90, −180…180. Không có bài ⇒ `200`, danh sách rỗng.
   - Toạ độ nằm trong URL: chọn `GET` cho giống bảng tin hiện có; đổi lại phải che `lat`, `lng` ở mọi lớp log (mục 4). App đã che hai tham số này trong nhật ký mạng gỡ lỗi. Nếu Bình muốn `POST` như `ontrip` (TASK-035) thì đổi trước khi ký.
2. **`FeedItem.distanceMeters: integer | null`** (§3.8), cùng kiểu với `NearbyPlace.distanceMeters` (`place-api.md` §3.6); chỉ có ở tab `nearby`, tab khác `null`. Thẻ chuyến chia sẻ trên thiết kế không hiện khoảng cách (`rd-60-kham-pha.md:32`), nên trước mắt chỉ dùng để sắp.
3. **`GET /api/app/v1/trip/destinations/nearest?lat=…&lng=…`** (`trip-api.md`, cạnh §2.1 danh mục điểm đến): `Destination` (§3.1: `id`, `code`, `name`, `timezone`), cùng kiểu với `GET /trip/destinations`. `Destination` không có toạ độ (`trip-api.md` §3.1), nên đề xuất lấy điểm đến của nơi đang dùng có toạ độ gần nhất, trong 50 km (số đề xuất, chưa đo). Không có ⇒ `200`, `data = null`. Lỗi `422 COMMON_VALIDATION_FAILED` như mục 1. Tách route vì envelope danh sách chỉ có `data`, `pagination` (`_conventions.md`).
4. **Quyền riêng tư (NFR-02, yêu cầu cứng)**: Backend không lưu toạ độ, không gắn với tài khoản; che `lat`, `lng` trong access log, log gateway và trace. Không làm được thì là blocker trước khi ký, không phải chuyện khai lại Data safety.
5. **Mock**: một toạ độ ở Đà Nẵng có ≥2 chuyến trong 15 km, một toạ độ ngoài biển không có bài.

Phía app (ADR-AP-04): chỉ xin quyền khi người dùng bấm "Bật vị trí", không xin lúc vuốt sang tab; "Ngừng dùng vị trí" dùng cờ `locationOn` có sẵn, `request()` của seam tự bật cờ khi được cấp quyền; seam của TASK-035 thêm tham số độ chính xác để RD-60 đọc mức thấp. Điều kiện hiện nút "Bật vị trí" chốt ở design spec `rd-60-kham-pha.md` (Delta). Chọn điểm đến khi chuyến có nhiều thành phố hoặc có nhiều chuyến đang đi, cùng chữ trên màn (nút, câu rỗng, tên tab khi mục 3 trả `null`), chốt ở phiếu app.

Bản handoff đầy đủ cho Backend: travel-connect `docs/progress/cr-drafts/HANDOFF-backend-bang-tin-gan-ban.md` (PR travel-connect #178).

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | A — Sang chốt hướng 28/12/2026 ("3", rồi "duyệt geolocator, lấy cả chuyến chia sẻ, hiện nút Bật vị trí", rồi "Chung seam, RD-60 gần đúng"); chờ Bình xác nhận phần contract |
| **Người quyết · ngày** | Sang · 28/12/2026 |
| **Delta hồ sơ** | `rd-60-kham-pha.md` (dòng 26, 88, Ghi chú: trạng thái chưa có quyền, nút "Bật vị trí") · `community-api.md` v0.1.3 → v0.1.4 · `trip-api.md` v0.2 → v0.3 · `registry.md` · `CASC-E` · ADR-E10 sửa 28/12 (PR này) · ADR-AP-04 (PR này) · TASK app mới (cỡ L) · TASK backend mới |
| **Branch / PR** | `ecosystem/spec/cr-018-bang-tin-noi-dang-o` (phiếu nháp, ADR) · PR sửa design spec và contract sau khi Bình xem |
| **Đã ghi DECISIONS** | có (28/12/2026) |
