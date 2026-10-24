---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# place-api.md

> Contract L3a cho dữ liệu địa điểm của 6 điểm đến: kiểu `Place` dùng trong phương án và lịch trình, và tìm địa điểm để thêm hoạt động khi sửa tay.
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và enum dùng chung: [`account-api.md`](./account-api.md) §3.3, §4.1.

## 1. Phạm vi

| Feature | Tên | Phủ trong contract này |
|---|---|---|
| F-GD1-28 | Chỉnh sửa thủ công | Tìm địa điểm từ dữ liệu điểm đến để thêm hoạt động (AC-F28.7) |
| F-GD1-18 | Giờ mở cửa | `Place.openingHours` — có / thiếu (AC-F18.2, F18.4) |
| F-GD1-19 | Thời lượng tham quan | `Place.visitDuration` — không có giá trị mặc định (AC-F19.2, F19.3) |
| F-GD1-21, 22, 23 | Gợi ý tham quan, lưu trú, ăn uống | Thông tin hiển thị của địa điểm: giá, vị trí, đánh giá, món, nhãn sở thích (AC-F22.2, F23.2) |
| F-GD1-25 | Liên kết nhà cung cấp | `Place.providerUrl` — App mở trang ngoài, không ghi lượt bấm, không gắn tham số (AC-F25.1 → F25.3) |
| F-GD1-31 | Bản đồ | `Place.coordinates` — thiếu thì `null` (AC-F31.1) |
| F-GD1-34 | Dữ liệu 6 điểm đến | Nguồn và thời điểm cập nhật của mỗi số liệu (AC-F34.3, NFR-ATP-05) |

Nạp dữ liệu (AC-F34.7) là lệnh vận hành của Backend, không có endpoint. Danh mục điểm đến ở [`trip-api.md`](./trip-api.md) §2.1.

## 2. Endpoint

### 2.1 `GET /api/app/v1/place/destinations/{destinationId}/places` — tìm địa điểm của một điểm đến

- **Mục đích:** khi người dùng thêm hoạt động vào lịch trình đã lưu, App cho chọn địa điểm từ dữ liệu điểm đến (AC-F28.7). Địa điểm trong "gợi ý chưa xếp giờ" đã có sẵn trong lịch trình, không cần gọi endpoint này.
- **Phủ:** F-GD1-28 (AC-F28.7) · F-GD1-34.
- **Auth:** Bearer.
- **Path:** `destinationId` — một trong 6 id của `trip-api.md` §2.1.
- **Query:**

| Tham số | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `type` | enum | — | `attraction` · `lodging` · `dining`; vắng = mọi loại |
| `q` | string | — | 2–100 ký tự; khớp một phần tên, ⏳ không phân biệt hoa thường và dấu |
| `limit` | integer | — | 1–50, mặc định 20 |
| `offset` | integer | — | ≥ 0, mặc định 0 |

- **Thứ tự:** ⏳ điểm đánh giá giảm dần rồi số lượt đánh giá giảm dần (cùng cách xếp địa điểm phổ biến — BRULE-ATP-29); địa điểm thiếu đánh giá xếp cuối. PRD không nêu thứ tự cho tìm kiếm — CQ-PL-01.
- **Response `200`:** danh sách `Place` (§3.1) + `pagination`.

```json
{ "success": true, "data": [ {
  "id": "01900000-0000-7000-8000-0000000e0101",
  "destinationId": "01900000-0000-7000-8000-000000000003",
  "type": "attraction",
  "name": "Chùa Cầu",
  "coordinates": { "lat": 15.8770, "lng": 108.3260 },
  "interestTags": ["culture_history", "photography"],
  "dishes": null,
  "openingHours": {
    "status": "known",
    "weekly": [
      { "dayOfWeek": 1, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 2, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 3, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 4, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 5, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 6, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] },
      { "dayOfWeek": 7, "isClosed": false, "periods": [ { "open": "08:00", "close": "17:00" } ] }
    ],
    "closedDates": [],
    "source": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-20T00:00:00Z"
  },
  "visitDuration": { "minutes": 45, "status": "known", "source": "nhập tay", "updatedAt": "2026-10-22T00:00:00Z" },
  "price": { "amountVnd": 120000, "status": "known", "unit": "per_person", "isEstimate": true,
             "source": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-20T00:00:00Z" },
  "rating": 4.6, "ratingCount": 12850,
  "providerUrl": null,
  "source": "Nguồn dữ liệu địa điểm", "updatedAt": "2026-10-22T00:00:00Z"
} ], "pagination": { "limit": 20, "offset": 0, "total": 1 } }
```

- **Lỗi:** `404 PLACE_DESTINATION_NOT_FOUND` · `422 PLACE_QUERY_INVALID` (fieldError tại `type`, `q`, `limit`, `offset`) · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`.
- **Idempotency:** GET.

## 3. Mô hình dữ liệu

### 3.1 `Place`

Quy tắc chung: **thiếu ≠ 0** — dữ liệu không biết là `null` kèm `status` (BRULE-ATP-13, 19, 33, 37; `_conventions.md` §4). Mọi số liệu từ nguồn ngoài có `source` và `updatedAt` khi nguồn cung cấp (NFR-ATP-05, AC-F34.3).

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `destinationId` | UUIDv7 | — | |
| `type` | enum | — | `attraction` tham quan · `lodging` lưu trú · `dining` ăn uống |
| `name` | string | — | |
| `coordinates` | `{ lat, lng }` | ✔ | `null` = không định vị được (AC-F31.1) |
| `interestTags` | `Interest[]` | — | Có thể rỗng; rỗng thì không dùng tính mức phù hợp (AC-F34.6) |
| `dishes` | string[] | ✔ | Món — chỉ `dining`; loại khác luôn `null` |
| `openingHours` | `OpeningHours` | — | §3.2 |
| `visitDuration` | `VisitDuration` | — | §3.3 |
| `price` | `PlacePrice` | — | §3.4 |
| `rating` | number | ✔ | ⏳ thang 0–5 (theo nguồn — ADR-E04) |
| `ratingCount` | integer | ✔ | |
| `providerUrl` | string (URL) | ✔ | Đường dẫn tĩnh tới nhà cung cấp; `null` thì App không hiện liên kết (AC-F25.3) |
| `source` | string | — | Nhãn nguồn của bản ghi |
| `updatedAt` | ISO UTC | ✔ | Thời điểm cập nhật nếu nguồn có |

### 3.2 `OpeningHours`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `status` | enum | — | `known` · `unknown`. `unknown` ⇒ địa điểm vẫn được xếp kèm cảnh báo `opening_hours_unknown` (AC-F18.2) |
| `weekly` | `{ dayOfWeek, isClosed, periods[] }[]` | ✔ | `null` khi `unknown`. `dayOfWeek` 1 (thứ Hai) → 7 (Chủ nhật), ISO 8601. `periods[]` = `{ open: "HH:mm", close: "HH:mm" }`, nhiều ca được (nghỉ trưa); `isClosed = true` ⇒ đóng cả ngày (AC-F18.4) |
| `closedDates` | `YYYY-MM-DD[]` | — | ⏳ ngày đóng cửa cụ thể (entity Địa điểm có "ngày đóng cửa"); rỗng nếu nguồn không có — CQ-PL-02 |
| `source`, `updatedAt` | string, ISO UTC | ✔ | |

Giờ là giờ địa phương của điểm đến (`Asia/Ho_Chi_Minh`, BRULE-ATP-04).

### 3.3 `VisitDuration`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `minutes` | integer | ✔ | `null` khi thiếu — **không** có giá trị mặc định hay ước tính (BRULE-ATP-19, AC-F19.3) |
| `status` | enum | — | `known` · `unknown`. `unknown` ⇒ địa điểm chỉ nằm ở "gợi ý chưa xếp giờ" (AC-F19.1) |
| `source` | string | ✔ | Nhãn nguồn; thời lượng do đội dự án bổ sung ghi `"nhập tay"` (AC-F34.5) |
| `updatedAt` | ISO UTC | ✔ | |

### 3.4 `PlacePrice`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `amountVnd` | integer | ✔ | VND số nguyên; `null` = thiếu giá, **không hiển thị 0** (AC-F23.2) |
| `status` | enum | — | `known` · `unknown` |
| `unit` | enum | — | `per_person` (vé tham quan, một bữa ăn) · `per_room_night` (lưu trú) — đơn vị dùng trong công thức AC-F24.7 |
| `isEstimate` | boolean | — | Luôn `true` — mọi số tiền là chi phí ước tính (BRULE-ATP-14) |
| `source`, `updatedAt` | string, ISO UTC | ✔ | |

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. |
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. |

## 5. Mock

Mỗi điểm đến trả 10 địa điểm mẫu cố định (`id` dạng `01900000-0000-7000-8000-0000000e{2 số điểm đến}{2 số thứ tự}`), luôn gồm các ca dữ liệu thiếu:

| Địa điểm mẫu | Đặc điểm |
|---|---|
| `…e0101` | Đủ dữ liệu (ví dụ §2.1) |
| `…e0102` | `openingHours.status = unknown` |
| `…e0103` | `visitDuration.status = unknown`, `minutes = null` |
| `…e0104` | `price.status = unknown`, `amountVnd = null` |
| `…e0105` | `coordinates = null` |
| `…e0106` | Đóng cả ngày thứ Hai (`isClosed = true`) |
| `…e0107`–`…e0108` | `lodging`, `unit = per_room_night`, có `providerUrl` |
| `…e0109`–`…e0110` | `dining`, có `dishes`, một quán thiếu giá |

`q = "zzz"` ⇒ danh sách rỗng, `total = 0`. `destinationId` ngoài 6 id ⇒ `404 PLACE_DESTINATION_NOT_FOUND`.

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 24/10/2026 | Khởi tạo: 1 endpoint tìm địa điểm theo điểm đến; kiểu `Place`, `OpeningHours`, `VisitDuration`, `PlacePrice` dùng chung cho `itinerary-api.md`, `route-api.md`. Nguồn: PRD-GD1 v2.0 | CASC-E-004 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-PL-01 | Thứ tự kết quả tìm địa điểm khi thêm hoạt động (tạm theo đánh giá) | §2.1 | Designer / chủ dự án |
| CQ-PL-02 | "Ngày đóng cửa" trong dữ liệu là theo thứ trong tuần, theo ngày cụ thể hay cả hai — tuỳ nguồn ADR-E04 | §3.2 · F-GD1-18 | Backend TL + Data (ADR-E04) |
