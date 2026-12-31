---
version: v0.11
status: signed
provider: afp-backend
consumers: [afp-app]
---
# place-api.md

> Contract L3a cho dữ liệu địa điểm của 6 điểm đến: kiểu `Place` dùng trong phương án và lịch trình, tìm địa điểm để thêm hoạt động khi sửa tay, chi tiết một địa điểm và các nơi gần đó.
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi và enum dùng chung: [`account-api.md`](./account-api.md) §3.3, §4.1.

## 1. Phạm vi

| Feature | Tên | Phủ trong contract này |
|---|---|---|
| F-GD1-28 | Chỉnh sửa thủ công | Tìm địa điểm từ dữ liệu điểm đến để thêm hoạt động (AC-F28.7) |
| F-GD1-18 | Giờ mở cửa | `Place.openingHours` — có / thiếu (AC-F18.2, F18.4) |
| F-GD1-19 | Thời lượng tham quan | `Place.visitDuration` — hệ thống không tự gán; mức đặt sẵn theo loại có nhãn ở `source` (AC-F19.2, F19.3) |
| F-GD1-21, 22, 23 | Gợi ý tham quan, lưu trú, ăn uống | Thông tin hiển thị của địa điểm: giá, vị trí, đánh giá, món, nhãn sở thích (AC-F22.2, F23.2); trang chi tiết và nơi gần đó (AC-F21.5, F21.6) |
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

- **Thứ tự** (từ v0.9): số lượt đánh giá giảm dần, rồi điểm đánh giá giảm dần, rồi `id` tăng dần; thiếu số lượt xếp cuối, cùng số lượt mà thiếu điểm thì xếp sau. Có hay không có `type`, `q` đều theo thứ tự này. Chỉ áp cho endpoint này, không đổi BRULE-ATP-29 (CQ-PL-01).
- **Response `200`:** danh sách `Place` (§3.1) + `pagination`.

```json
{ "success": true, "data": [ {
  "id": "01900000-0000-7000-8000-0000000e0101",
  "destinationId": "01900000-0000-7000-8000-000000000003",
  "origin": "catalog",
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

### 2.2 `GET /api/app/v1/place/places/{placeId}` — chi tiết một địa điểm

- **Mục đích:** App mở trang chi tiết (màn RD-06) của một nơi bất kỳ theo `id`.
- **Phủ:** F-GD1-21, 22, 23 (AC-F21.5) · BRULE-ATP-50 · CR-013.
- **Auth:** Bearer.
- **Path:** `placeId` — UUID.
- **Response `200`:** `PlaceDetail` (§3.5).

```json
{ "success": true, "data": {
  "place": { "id": "01900000-0000-7000-8000-0000000e0101", "name": "Chùa Cầu", "type": "attraction",
             "address": "Nguyễn Thị Minh Khai, Hội An", "category": "landmark", "…": "đủ field như §3.1" },
  "introduction": { "text": "Cây cầu có mái che bắc qua con lạch nhỏ trong phố cổ.", "sourceUrl": "https://example.org/chua-cau" }
} }
```

- App gọi song song `GET /api/app/v1/community/places/{placeId}/review-summary` và `…/shared-trips` (`community-api.md` §2.11) cho điểm đánh giá của người dùng và "Có trong {n} lịch trình". Hai lời gọi đó lỗi thì ẩn khối tương ứng, trang vẫn mở.
- **Lỗi:** `404 PLACE_NOT_FOUND` khi không có nơi này, `placeId` sai dạng, hoặc nơi đã ngừng dùng · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`. Nơi đã ngừng dùng vẫn có thể nằm trong lịch trình đã lưu: gặp `404` thì App hiện bằng `Place` có sẵn trong lịch trình, ẩn bài giới thiệu và nơi gần đó.
- **Idempotency:** GET.

### 2.3 `GET /api/app/v1/place/places/{placeId}/nearby` — các nơi gần đó

- **Mục đích:** dải "Tham quan gần đây", "Ăn uống gần đây" ở màn RD-06.
- **Phủ:** F-GD1-21, 22, 23 (AC-F21.6) · BRULE-ATP-50 · CR-013.
- **Auth:** Bearer.
- **Query:**

| Tham số | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `type` | enum | — | `attraction` · `lodging` · `dining`; vắng = mọi loại |
| `limit` | integer | — | 1–30, mặc định 10 |
| `offset` | integer | — | ≥ 0, mặc định 0 |

- **Response `200`:** danh sách `NearbyPlace` (§3.6) + `pagination`. Gồm các nơi đang dùng trong 15 km theo đường chim bay, kể cả thuộc điểm đến khác, không gồm chính nơi đang mở. Gần trước; bằng khoảng cách thì theo `id`.
- Nơi không có toạ độ không nằm trong danh sách. Nơi đang mở không có toạ độ ⇒ danh sách rỗng, `total = 0`.
- **Lỗi:** `404 PLACE_NOT_FOUND` như §2.2 · `422 PLACE_QUERY_INVALID` (fieldError tại `type`, `limit`, `offset`) · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`.
- **Idempotency:** GET.

## 3. Mô hình dữ liệu

### 3.1 `Place`

Quy tắc chung: **thiếu ≠ 0** — dữ liệu không biết là `null` kèm `status` (BRULE-ATP-13, 19, 33, 37; `_conventions.md` §4). Mọi số liệu từ nguồn ngoài có `source` và `updatedAt` khi nguồn cung cấp (NFR-ATP-05, AC-F34.3).

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `destinationId` | UUIDv7 | — | |
| `origin` | enum | — | Từ v0.7. `catalog` có trong dữ liệu · `user_manual` người dùng tự gõ tên · `user_pinned` người dùng ghim trên bản đồ. Hai giá trị sau là **nơi tự thêm**, xem §3.8. Mọi response của contract này luôn `catalog` |
| `type` | enum | — | `attraction` tham quan · `lodging` lưu trú · `dining` ăn uống |
| `name` | string | — | |
| `address` | string | ✔ | Từ v0.2. Địa chỉ một dòng, tối đa 255 ký tự. `null` ⇒ App ghi "Địa chỉ: chưa xác định" |
| `category` | enum | ✔ | Từ v0.2. Loại nơi để hiện nhãn: `beach` · `museum` · `temple_church` · `park_nature` · `market_shopping` · `bridge` · `entertainment` · `landmark`. Chỉ cho `attraction`; loại khác luôn `null`. `null` hoặc giá trị App chưa biết ⇒ hiện nhãn chung theo `type` |
| `diningCategory` | enum | ✔ | Từ v0.3. Loại quán để chọn biểu tượng và nhãn: `restaurant` quán ăn, nhà hàng · `cafe` cà phê · `street_food` quán vỉa hè, xe đẩy · `seafood` chuyên hải sản, ốc · `dessert_drinks` kem, chè, trà sữa, nước ép · `bar`. Chỉ cho `dining`; loại khác luôn `null`. Mỗi quán đúng một loại. `null` hoặc giá trị App chưa biết ⇒ dùng biểu tượng và nhãn chung của `dining`. Backend dùng loại quán để chia quán vào bữa: trưa, tối không lấy `cafe`, `dessert_drinks`, `bar`; chỗ cà phê lấy `cafe`, `dessert_drinks`; `null` thì nhận theo tên (CR-014, TASK-141) |
| `coverPhoto` | `Photo` | ✔ | Từ v0.4, §3.7. Bản thu nhỏ 320×320 của ảnh đầu, cho thẻ và danh sách. `null` ⇒ App hiện khung theo loại (CR-014) |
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
| `minutes` | integer | ✔ | `null` khi thiếu — hệ thống **không** tự gán hay ước tính lúc tạo lịch trình (BRULE-ATP-19, AC-F19.3) |
| `status` | enum | — | `known` · `unknown`. `unknown` ⇒ địa điểm chỉ nằm ở "gợi ý chưa xếp giờ" (AC-F19.1) |
| `source` | string | ✔ | Nhãn nguồn; thời lượng do đội dự án bổ sung ghi `"nhập tay"`. Từ v0.2 có thể là `"ước tính theo loại địa điểm"` (mức đặt sẵn theo loại, CR-012): App hiện nhãn này cạnh thời lượng (AC-F19.2, F34.5). Từ v0.11 `dining`, `lodging` cũng có mức này (CR-012 §5.4); với `lodging` là thời gian nhận phòng, không phải thời gian ở |
| `updatedAt` | ISO UTC | ✔ | |

### 3.4 `PlacePrice`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `amountVnd` | integer | ✔ | VND số nguyên; `null` = thiếu giá, **không hiển thị 0** (AC-F23.2) |
| `status` | enum | — | `known` · `unknown` |
| `unit` | enum | — | `per_person` (vé tham quan, một bữa ăn) · `per_room_night` (lưu trú) — đơn vị dùng trong công thức AC-F24.7 |
| `isEstimate` | boolean | — | Luôn `true` — mọi số tiền là chi phí ước tính (BRULE-ATP-14) |
| `source`, `updatedAt` | string, ISO UTC | ✔ | `source` có thể là `"ước tính theo loại địa điểm"` (mức đặt sẵn theo loại); khi chọn quán ăn, Backend xếp giá này sau giá từ nguồn khác |

### 3.5 `PlaceDetail`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `place` | `Place` | — | §3.1 |
| `introduction` | `{ text, sourceUrl }` | ✔ | `null` khi chưa có bài ⇒ App ẩn phần này. `text` tối đa 1000 ký tự, do đội dự án viết; `sourceUrl` luôn có, App mở trang ngoài (AC-F34.8) |
| `phone` | string | ✔ | Từ v0.3. Số liên hệ công khai của cơ sở, chỉ có chữ số và dấu `+`: `+84…` hoặc tổng đài `1800…`, `1900…`. App gọi bằng `tel:`. `null` ⇒ App ẩn dòng này (CR-014) |
| `photos` | `Photo[]` | — | Từ v0.4, §3.7. Tối đa 5, bản lớn; phần tử đầu cùng ảnh với `place.coverPhoto` nhưng khác `url`, `width`, `height`; rỗng khi chưa có ảnh ⇒ App hiện khung theo loại (CR-014) |

### 3.6 `NearbyPlace`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `place` | `Place` | — | §3.1 |
| `distanceMeters` | integer | — | Khoảng cách đường chim bay tới nơi đang mở, làm tròn tới mét; không phải quãng đường đi |

### 3.7 `Photo`

Từ v0.4 (CR-014). Ảnh do đội dự án chọn và nạp, không phải ảnh người dùng.

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `url` | string `https` | — | URL ký do Backend sinh mỗi lần trả dữ liệu; App không lưu lâu dài (`media-api.md` §1, ADR-E11 mục 5). Ảnh ngoài (dưới) là link của máy chủ ảnh Google, cũng không lưu lâu dài |
| `width`, `height` | integer | — | Kích thước ảnh ở `url`, px. `coverPhoto`: 320×320, cắt giữa. `photos`: cạnh dài tối đa 2048 |
| `author` | string | — | Tác giả ảnh hoặc tên đội. Ảnh ngoài: tên nguồn, "Google Maps" |
| `license` | string | ✔ | Tên giấy phép, ví dụ `CC BY-SA 4.0`. `null` = ảnh đội tự chụp, hoặc ảnh ngoài chưa có giấy phép |
| `licenseUrl` | string (URL) | ✔ | Trang giấy phép; `null` khi giấy phép không có trang |
| `sourceUrl` | string (URL) | ✔ | Trang ảnh gốc; `null` = ảnh đội tự chụp. Ảnh ngoài: trang của nơi đó trên Google Maps, luôn có |

App **phải** hiện `author`, `license` và mở được `licenseUrl`, `sourceUrl` ở trang chi tiết (điều kiện của giấy phép CC). Trường `null` thì ẩn.

**Ảnh ngoài** (từ v0.8, CR-020): chỉ có ở bản demo nội bộ, khi Backend bật cờ; cho mọi địa điểm chưa có ảnh ở kho (trước v0.10 chỉ `dining`, `lodging`). Nhận biết: `license = null` và `sourceUrl` khác `null`. Mỗi nơi một ảnh. Ảnh ngoài có thể mất bất cứ lúc nào ⇒ tải lỗi thì App hiện khung theo loại, như khi không có ảnh.

### 3.8 Nơi tự thêm

Từ v0.7 (CR-019). Nơi người dùng thêm qua `itinerary-api.md` §2.11, chỉ có trong lịch trình của chính chuyến đó.

| Field | Giá trị |
|---|---|
| `id` | Tạo một lần, không đổi qua các lần đọc |
| `name`, `type`, `address`, `coordinates` | Theo `custom` đã gửi; `user_manual` có `coordinates = null` |
| `destinationId` | Điểm đến của ngày mà nơi đó đang nằm, không cố định lúc thêm. Chưa xếp giờ ⇒ điểm đến của ngày `date` |
| `openingHours`, `visitDuration`, `price` | `status = unknown` |
| `source` | "Người dùng thêm" |
| Còn lại | `null` hoặc rỗng |

- Không có cảnh báo `opening_hours_unknown`, vì nhà riêng không có giờ mở cửa.
- Thiếu giá nên tổng chi phí có `isIncomplete = true`, không tính thành 0.
- `type = dining`, `lodging` chỉ là nhãn: không thay quán trong `diningOptions`, không thay chỗ ở trong `lodgingOptions`.
- Không có trong tìm kiếm (§2.1), nơi gần đó (§2.3), đánh giá, lưu địa điểm. §2.2 trả `404 PLACE_NOT_FOUND`; App không mở trang chi tiết cho nơi này.
- Chặng nối nơi không có toạ độ ghi `unknown`, nơi đó nằm trong danh sách không định vị được của bản đồ (`route-api.md` §2.1). Nơi ghim dùng đúng toạ độ đã ghim.

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. |
| `PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. |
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

`…e0101` có `address`, `category`, `introduction`; các nơi mẫu khác để `null` cả ba. `nearby` tính từ toạ độ mẫu; `…e0105` (không toạ độ) ⇒ danh sách rỗng. `placeId` ngoài danh sách mẫu ⇒ `404 PLACE_NOT_FOUND`.

`…e0109` có `diningCategory = restaurant`, `phone = "+842412345678"`; các nơi mẫu khác để `null` cả hai.

`…e0101` có `coverPhoto` và một phần tử `photos`; `url` là địa chỉ mẫu, không mở được ảnh. Các nơi mẫu khác có `coverPhoto = null`, `photos` rỗng.

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 24/10/2026 | Khởi tạo: 1 endpoint tìm địa điểm theo điểm đến; kiểu `Place`, `OpeningHours`, `VisitDuration`, `PlacePrice` dùng chung cho `itinerary-api.md`, `route-api.md`. Nguồn: PRD-GD1 v2.0 | CASC-E-004 |
| v0.2 | 25/12/2026 | Thêm `Place.address`, `Place.category`; §2.2 chi tiết địa điểm, §2.3 nơi gần đó; `PlaceDetail`, `NearbyPlace`; mã `PLACE_NOT_FOUND` (CR-013). §3.3 `source` có thể là "ước tính theo loại địa điểm" (CR-012). Không đổi hay bỏ field cũ | CASC-E-035 |
| v0.3 | 26/12/2026 | Thêm `Place.diningCategory`, `PlaceDetail.phone` (CR-014, đợt 1). Ảnh (`coverPhoto`, `photos`) để bản sau, khi ADR-E11 có đường nạp ảnh địa điểm. Không đổi hay bỏ field cũ | CASC-E-036 |
| v0.4 | 26/12/2026 | Thêm `Place.coverPhoto`, `PlaceDetail.photos`, kiểu `Photo` §3.7 (CR-014, đợt 2). Không đổi hay bỏ field cũ | CASC-E-037 |
| v0.5 | 28/12/2026 | §3.1 `diningCategory`: Backend dùng để chia quán vào bữa, thay câu "Không dùng để xếp bữa". Không đổi field, kiểu, giá trị (TASK-141; Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171) | CASC-E-039 |
| v0.6 | 28/12/2026 | §3.4 `source`: ghi nhãn "ước tính theo loại địa điểm" cho giá. Không đổi field, kiểu, giá trị khác (TASK-159; Sang đồng ý, Bình báo lại 28/12/2026) | CASC-E-041 |
| v0.7 | 29/12/2026 | Thêm `Place.origin`, §3.8 nơi tự thêm. Không đổi hay bỏ field cũ (CR-019; Bình chốt; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-044 |
| v0.8 | 30/12/2026 | §3.7 thêm loại "ảnh ngoài": `license = null` kèm `sourceUrl` khác `null`. Không đổi field, kiểu (CR-020; Bình chọn 30/12/2026; Sang đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR) | CASC-E-048 |
| v0.9 | 30/12/2026 | §2.1: xếp theo số lượt đánh giá trước, điểm đánh giá sau; trước đây ngược lại. Không đổi field, kiểu, tham số (TASK-186; Bình chọn 30/12/2026, chờ Sang duyệt trên PR) | CASC-E-052 |
| v0.10 | 31/12/2026 | §3.7: ảnh ngoài áp dụng cho cả `attraction`. Không đổi field, kiểu (CR-020 §8; Bình chọn 31/12/2026; chờ Sang duyệt trên PR) | CASC-E-060 |
| v0.11 | 31/12/2026 | §3.3: quán ăn, chỗ ở có thời lượng ước tính theo loại. Không đổi field, kiểu (CR-012 §5.4, TASK-217; Bình chọn 31/12/2026; Sang đồng ý 31/12/2026 (Bình báo lại)) | CASC-E-064 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-PL-01 | Thứ tự kết quả tìm địa điểm. Bình chọn 30/12/2026: theo số lượt đánh giá (v0.9), chờ Sang duyệt trên PR | §2.1 | Designer / chủ dự án |
| CQ-PL-02 | "Ngày đóng cửa" trong dữ liệu là theo thứ trong tuần, theo ngày cụ thể hay cả hai — tuỳ nguồn ADR-E04 | §3.2 · F-GD1-18 | Backend TL + Data (ADR-E04) |
