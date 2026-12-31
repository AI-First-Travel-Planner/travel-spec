---
version: v0.7
status: signed
provider: afp-backend
consumers: [afp-app]
---
# trip-api.md

> Contract L3a cho danh mục điểm đến và chuyến đi (tạo, xem, danh sách, sửa, xoá).
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi, enum, `fieldErrors` dùng chung: [`account-api.md`](./account-api.md) §3.3, §3.4, §4.1.

## 1. Phạm vi

| Feature | Tên | Phủ trong contract này |
|---|---|---|
| F-GD1-10 | Tạo chuyến đi: thông tin bắt buộc | `POST /trips`, `GET /destinations` · AC-F10.1 → F10.6, F10.8 |
| F-GD1-11 | Thông tin tuỳ chọn | Field tuỳ chọn của `Trip` · AC-F11.1 → F11.3 |
| F-GD1-13 | Lập lịch khi thiếu thông tin tuỳ chọn | App sửa `travelerCount` trước khi tạo phương án (AC-F13.1) qua `PATCH /trips/{id}` |
| F-GD1-26 | Lưu và mở lại | `GET /trips`, `GET /trips/{id}` trên mọi thiết bị · AC-F26.2 → F26.5 |
| F-GD1-27 | Danh sách, sửa, xoá chuyến đi | `GET /trips`, `PATCH`, `DELETE` · AC-F27.1 → F27.4 |
| F-GD1-33 | Thứ tự điểm đến | Lưu thứ tự người dùng chọn qua `PATCH` (AC-F33.2, F33.5); đề xuất thứ tự ở [`route-api.md`](./route-api.md) |
| F-GD1-34 | Dữ liệu 6 điểm đến | Danh mục 6 điểm đến (R-05, AC-F34.2) |

F-GD1-12 (phân tích yêu cầu) là xử lý nội bộ Backend khi tạo phương án — không có endpoint; quy tắc lấy giá trị hiệu lực ở §3.3.

## 2. Endpoint

Tiền tố: `/api/app/v1/trip`. Mọi endpoint cần `Authorization: Bearer` (Khách không tạo hay xem chuyến đi — PRD-GD1 §6).

**Chuyến có nhiều người (từ v0.6, CR-027):** §2.3 trả cả chuyến mình tạo và chuyến mình đang là thành viên; §2.4 mọi thành viên xem được; §2.5, §2.6 chỉ Trưởng nhóm, thành viên khác nhận `403 TRIP_NOT_OWNER`. Vai trò và mã lỗi ở [`collab-api.md`](./collab-api.md) §1.2, §4. Xoá chuyến thì cả nhóm mất chuyến và nhóm chat.

### 2.1 `GET /api/app/v1/trip/destinations` — danh mục điểm đến

- **Phủ:** F-GD1-10 (AC-F10.6) · F-GD1-34 (AC-F34.2) · R-05 · TR-ATP-02.
- **Query:** `limit` (1–50, mặc định 20), `offset` (≥ 0, mặc định 0).
- **Response `200`:** danh sách `Destination` (§3.1), thứ tự cố định, kèm `pagination`. Ví dụ dưới lược bớt `photos`, `coverPhoto`; hai field này luôn có trong response, mẫu ở §3.1.

```json
{ "success": true, "data": [
  { "id": "01900000-0000-7000-8000-000000000001", "code": "ha_noi",   "name": "Hà Nội",   "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 21.0285, "lng": 105.8542 } },
  { "id": "01900000-0000-7000-8000-000000000002", "code": "da_nang",  "name": "Đà Nẵng",  "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 16.0544, "lng": 108.2022 } },
  { "id": "01900000-0000-7000-8000-000000000003", "code": "hoi_an",   "name": "Hội An",   "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 15.8801, "lng": 108.3380 } },
  { "id": "01900000-0000-7000-8000-000000000004", "code": "da_lat",   "name": "Đà Lạt",   "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 11.9404, "lng": 108.4583 } },
  { "id": "01900000-0000-7000-8000-000000000005", "code": "tp_hcm",   "name": "TP.HCM",   "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 10.7769, "lng": 106.7009 } },
  { "id": "01900000-0000-7000-8000-000000000006", "code": "vung_tau", "name": "Vũng Tàu", "timezone": "Asia/Ho_Chi_Minh", "coordinates": { "lat": 10.3460, "lng": 107.0843 } }
], "pagination": { "limit": 20, "offset": 0, "total": 6 } }
```

- **Quy tắc:** chỉ 6 điểm đến lúc ra mắt; Vũng Tàu tách khỏi TP.HCM (BRULE-ATP-08). App chỉ cho chọn trong danh sách này.
- `coordinates` là toạ độ trung tâm để bản đồ ghim vị trí mở đúng nơi (từ v0.4). Số trong ví dụ là gần đúng, giá trị thật chốt khi nạp dữ liệu.
- **Lỗi:** `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`.

### 2.2 `POST /api/app/v1/trip/trips` — tạo chuyến đi

- **Phủ:** F-GD1-10 (AC-F10.1 → F10.6, F10.8) · F-GD1-11 (AC-F11.1 → F11.3) · FR-ATP-10, 11 · BRULE-ATP-03, 08, 24, 25, 26 · R-04, R-05.
- **Header:** `Idempotency-Key` bắt buộc.
- **Request body:** `TripInput` (§3.2).

```json
{
  "destinationIds": ["01900000-0000-7000-8000-000000000002", "01900000-0000-7000-8000-000000000003"],
  "startDate": "2026-12-01",
  "endDate": "2026-12-03",
  "budgetVnd": 10000000,
  "departureTime": null,
  "returnTime": "18:00",
  "travelerCount": null,
  "interests": ["food", "culture_history"],
  "preferredTransport": null
}
```

- **Response `201`:** `Trip` (§3.4) — chuyến đi có 2 điểm đến, `calendarDays = 3` (AC-F10.1), `hasItinerary = false`, `planning = null`.
- **Kiểm hợp lệ** (mọi lỗi trả cùng lúc trong `fieldErrors`, không tạo chuyến đi):

| Điều kiện | fieldError `code` | `field` | Nguồn |
|---|---|---|---|
| Thiếu trường bắt buộc | `TRIP_FIELD_REQUIRED` | trường thiếu | AC-F10.2 |
| Sai định dạng ngày/giờ | `TRIP_FIELD_FORMAT_INVALID` | trường sai | — |
| `startDate` trước hôm nay (giờ `Asia/Ho_Chi_Minh`) | `TRIP_START_DATE_IN_PAST` | `startDate` | AC-F10.4 · BRULE-ATP-25 |
| `endDate` trước `startDate` | `TRIP_END_BEFORE_START` | `endDate` | AC-F10.4 · BRULE-ATP-25 |
| Quá 14 ngày lịch (tính cả ngày đi và ngày về) | `TRIP_TOO_MANY_DAYS` | `endDate` | AC-F10.3 · BRULE-ATP-24 |
| Ít hơn 1 hoặc hơn 5 điểm đến | `TRIP_DESTINATION_COUNT_INVALID` | `destinationIds` | AC-F10.5 · BRULE-ATP-24 |
| Điểm đến ngoài danh mục §2.1 | `TRIP_DESTINATION_NOT_SUPPORTED` | `destinationIds[i]` | AC-F10.6 · R-05 |
| Số điểm đến > số ngày lịch | `TRIP_DESTINATIONS_EXCEED_DAYS` | `destinationIds` | AC-F10.8 (OQ-26) |
| Một điểm đến xuất hiện hai lần | `TRIP_DESTINATION_DUPLICATED` | `destinationIds[i]` | ⏳ CQ-TR-01 |
| `budgetVnd` ≤ 0 | `TRIP_BUDGET_NOT_POSITIVE` | `budgetVnd` | AC-F10.5 · BRULE-ATP-26 |
| `travelerCount` ngoài 1–20 | `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` | `travelerCount` | AC-F11.3 · BRULE-ATP-26 |
| `interests` là mảng rỗng | `TRIP_INTERESTS_EMPTY` | `interests` | — (để trống gửi `null`) |
| Giá trị enum lạ | `TRIP_ENUM_INVALID` | trường sai | AC-F07.6 · BRULE-ATP-32 |

- **Lỗi:** `422 TRIP_VALIDATION_FAILED` + `details.fieldErrors` · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.
- **Idempotency:** cùng key ⇒ trả lại chuyến đi đã tạo, không tạo bản thứ hai (R-04, NFR-GD1-06).
- Hồ sơ du lịch trống không chặn tạo chuyến đi (AC-F07.2); mọi trường tuỳ chọn để `null` vẫn tạo được (AC-F11.2).

### 2.3 `GET /api/app/v1/trip/trips` — danh sách chuyến đi của tôi

- **Phủ:** F-GD1-27 (AC-F27.1) · F-GD1-26 (AC-F26.4, F26.5) · BRULE-ATP-36.
- **Query:** `limit` (1–50, mặc định 20), `offset` (≥ 0).
- **Thứ tự:** ⏳ `updatedAt` giảm dần (PRD không nêu — CQ-TR-02).
- **Response `200`:** danh sách `TripSummary` (§3.5) + `pagination`. Chỉ chuyến đi của người gọi; còn tới khi người dùng xoá.

```json
{ "success": true, "data": [ {
  "id": "01900000-0000-7000-8000-0000000b0001",
  "destinations": [ { "destinationId": "01900000-0000-7000-8000-000000000002", "name": "Đà Nẵng", "order": 1 },
                    { "destinationId": "01900000-0000-7000-8000-000000000003", "name": "Hội An", "order": 2 } ],
  "startDate": "2026-12-01", "endDate": "2026-12-03", "calendarDays": 3,
  "budgetVnd": 10000000,
  "hasItinerary": true, "itineraryMismatch": false,
  "planning": null,
  "updatedAt": "2026-10-26T08:00:00Z"
} ], "pagination": { "limit": 20, "offset": 0, "total": 1 } }
```

### 2.4 `GET /api/app/v1/trip/trips/{tripId}` — chi tiết chuyến đi

- **Phủ:** F-GD1-26 (AC-F26.2 → F26.5) · F-GD1-14 (AC-F14.8 — mở lại khi đang tạo thấy `planning`).
- **Response `200`:** `Trip` (§3.4).
- **Lỗi:** `404 TRIP_NOT_FOUND` (không có, hoặc người gọi không phải thành viên — R-03, từ v0.6 theo [`collab-api.md`](./collab-api.md) §1.2).

### 2.5 `PATCH /api/app/v1/trip/trips/{tripId}` — sửa chuyến đi

- **Phủ:** F-GD1-27 (AC-F27.2, F27.4) · F-GD1-33 (AC-F33.2, F33.5) · F-GD1-28 (AC-F28.8) · F-GD1-13 (AC-F13.1) · NFR-GD1-06 · BRULE-ATP-01, 48.
- **Content-Type:** `application/merge-patch+json`.
- **Request body:** `version` (bắt buộc) + bất kỳ field nào của `TripInput`, từ v0.7 thêm `spendingBudgetVnd` (§3.4). Field vắng = giữ nguyên; field tuỳ chọn gửi `null` = xoá giá trị. `destinationIds` thay cả mảng (đổi thứ tự = gửi mảng theo thứ tự mới).

```json
{ "version": 3, "travelerCount": 3 }
```

- **Response `200`:** `Trip` sau khi sửa, `version` tăng 1.
- **Kiểm hợp lệ:** như §2.2 trên chuyến đi **sau khi sửa** (AC-F27.2). ⏳ `TRIP_START_DATE_IN_PAST` chỉ kiểm khi request có `startDate` — để chuyến đi đã bắt đầu vẫn sửa được ngân sách, số người (CQ-TR-03).
- **Hiệu ứng (Backend thực hiện trong cùng giao dịch):**

| Thay đổi | Chuyến đi đã có lịch trình | Đang tạo phương án hoặc có phương án chờ chọn | Nguồn |
|---|---|---|---|
| `startDate`, `endDate`, `destinationIds` (gồm đổi thứ tự) | Lịch trình giữ nguyên; `itineraryMismatch = true`, ghi lý do; App gợi ý tạo lại. Hệ thống **không** tự sửa lịch trình | Lượt tạo đang chạy bị huỷ (`cancelReason = trip_changed`), phương án chờ chọn bị bỏ | AC-F27.4, F33.5 · lifecycle §9 |
| `budgetVnd`, `travelerCount` | Hoạt động giữ nguyên; chi phí ước tính và số tiền vượt tính lại khi đọc lịch trình | Như trên | AC-F28.8 · lifecycle §9 |
| `spendingBudgetVnd` (từ v0.7) | Không đổi lịch trình, chi phí ước tính | Không huỷ | CQ-D14 (RD) |
| `departureTime`, `returnTime`, `interests`, `preferredTransport`, `intercityTransport` | Không đổi lịch trình | Không huỷ lượt đang chạy (lifecycle §9 không liệt kê) — CQ-TR-04 | — |

- **Lỗi:** `422 TRIP_VALIDATION_FAILED` · `404 TRIP_NOT_FOUND` · `409 TRIP_VERSION_CONFLICT` (`details.currentVersion` — sửa từ hai thiết bị: App tải lại, không ghi đè — OQ-25) · `422 COMMON_VALIDATION_FAILED` (thiếu `version`).
- **Idempotency:** gửi lại cùng body với `version` cũ ⇒ `409 TRIP_VERSION_CONFLICT`; App `GET` lại và so — không cần `Idempotency-Key`.

### 2.6 `DELETE /api/app/v1/trip/trips/{tripId}` — xoá chuyến đi

- **Phủ:** F-GD1-27 (AC-F27.3) · lifecycle §9 ("Bất kỳ → Đã xoá", kể cả khi đang tạo phương án).
- **Request:** không có body. App gọi sau khi người dùng xác nhận.
- **Response `200`:** `{ "id": "<tripId>", "deletedAt": "<ISO UTC>" }`.
- **Quy tắc:** huỷ lượt tạo phương án đang chạy; xoá chuyến đi, lịch trình, phương án chờ chọn. Báo cáo phương án (F-GD1-40) của chuyến đi: ⏳ xoá cùng chuyến đi (CQ-TR-05).
- **Nơi tự thêm** (từ v0.4, CR-019): cùng giao dịch, xoá thật nơi tự thêm của chuyến và mọi kết quả đã lưu theo `Idempotency-Key` của chủ chuyến có đường dẫn chứa `tripId` này, vì kết quả đó có tên và toạ độ nơi tự thêm. Sau đó gửi lại cùng key ⇒ `404 TRIP_NOT_FOUND`.
- **Lỗi:** `404 TRIP_NOT_FOUND`.
- **Idempotency:** gọi lại ⇒ `404 TRIP_NOT_FOUND`; App coi là đã xoá.

## 3. Mô hình dữ liệu

### 3.1 `Destination`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `id` | UUIDv7 | Ổn định giữa các môi trường (giá trị ở §2.1) |
| `code` | enum | `ha_noi` · `da_nang` · `hoi_an` · `da_lat` · `tp_hcm` · `vung_tau` — khoá kỹ thuật |
| `name` | string | Tên hiển thị |
| `timezone` | IANA | `Asia/Ho_Chi_Minh` |
| `coordinates` | `{ lat, lng }` \| null | Từ v0.4. Toạ độ trung tâm. Sáu điểm đến hiện có đều có giá trị |
| `photos` | `Photo[]` | Từ v0.5. Tối đa 4 ảnh ngang, ảnh đại diện đứng đầu. Bản lớn, rộng từ 1.200 đến 2.048 px. Rỗng khi chưa có ảnh ⇒ App dùng ảnh đóng gói hoặc cảnh vẽ |
| `coverPhoto` | `Photo` \| null | Từ v0.5. Bản thu nhỏ 320×320, cắt giữa, của `photos[0]`, cùng tác giả và giấy phép. `null` khi `photos` rỗng |

`Photo` là kiểu ở [`place-api.md`](./place-api.md) §3.7 (`url`, `width`, `height`, `author`, `license`, `licenseUrl`, `sourceUrl`).

```json
"photos": [ {
  "url": "https://res.cloudinary.com/<cloud>/image/authenticated/s--<chữ ký>--/<mã ảnh>",
  "width": 1920, "height": 1280,
  "author": "Nguyễn Văn A", "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vi_du.jpg"
} ]
```

- `url` là URL ký, Backend sinh lại mỗi lần trả; App không lưu lâu dài và không dùng `url` để nhận biết ảnh.
- Màn nào hiện ảnh điểm đến thì **phải** cho người dùng thấy `author`, `license` và mở được `licenseUrl`, `sourceUrl`, ngay trên màn hoặc sau một lần chạm (điều kiện của giấy phép CC). Trường `null` thì ẩn.
- Muốn khung dọc thì App cắt giữa từ `photos[].url`; ảnh được chọn để cắt dọc ở giữa vẫn rõ chủ thể.
- `Trip.destinations` (§3.4), `TripSummary.destinations` (§3.5) không có ảnh: App ghép theo `destinationId`.

### 3.2 `TripInput`

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destinationIds` | UUIDv7[] | ✔ | 1–5, có thứ tự (thứ tự người dùng nhập), ≤ số ngày lịch |
| `startDate` | `YYYY-MM-DD` | ✔ | Không trước hôm nay |
| `endDate` | `YYYY-MM-DD` | ✔ | ≥ `startDate`; ngày lịch = `endDate − startDate + 1` ≤ 14 |
| `budgetVnd` | integer | ✔ | > 0, không trần |
| `departureTime` | `HH:mm` \| null | — | Giờ đi, giờ địa phương. Dùng để cắt lịch ngày đầu. **Từ v0.3**, khi Backend bật lịch trải cả ngày (mặc định tắt): chỉ cắt lịch của chuyến trong ngày; chuyến từ 2 ngày vẫn lưu và trả về như cũ nhưng không cắt ngày 1 (`itinerary-api.md` §3.2) |
| `returnTime` | `HH:mm` \| null | — | Giờ về, giờ địa phương. Chuyến 1 ngày có `returnTime` trước `departureTime`: CQ-TR-06 |
| `travelerCount` | integer \| null | — | 1–20 |
| `interests` | `Interest[]` \| null | — | 1–8, không trùng (`account-api.md` §3.3) |
| `preferredTransport` | `TransportMode` \| null | — | Phương tiện mong muốn, một giá trị (CQ-TR-07) |
| `intercityTransport` | `TransportMode` \| null | — | Phương tiện đi giữa các điểm đến, chọn riêng với `preferredTransport`: chỉ `plane` · `train` · `coach` · `private_car` (BRULE-ATP-32), giá trị khác ⇒ `TRIP_ENUM_INVALID`. `null` ⇒ chặng liên tỉnh "chưa xác định". Từ v0.2 |

### 3.3 Giá trị hiệu lực khi tạo phương án (F-GD1-12, F-GD1-13 — xử lý ở Backend, không có field riêng)

| Đầu vào | Chuyến đi có | Chuyến đi trống | Nguồn |
|---|---|---|---|
| Sở thích | Dùng của chuyến đi | Dùng hồ sơ; hồ sơ trống ⇒ không gán sở thích, dùng địa điểm phổ biến | BRULE-ATP-27, 06, 29 · AC-F13.2 |
| Phương tiện | Dùng của chuyến đi | Dùng hồ sơ; hồ sơ trống ⇒ hệ thống đề xuất | BRULE-ATP-07 · AC-F13.3, F13.4 |
| Số người | Dùng của chuyến đi | Tạm tính 1 người, chi phí ghi "tạm tính" | BRULE-ATP-05 · AC-F13.1 |

### 3.4 `Trip`

`TripInput` (trừ `destinationIds`) cộng:

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `version` | integer | — | ≥ 1, tăng mỗi lần sửa (OQ-25) |
| `destinations` | `{ destinationId, name, order }[]` | — | `order` 1..5 theo thứ tự người dùng |
| `calendarDays` | integer | — | 1–14 |
| `timezone` | IANA | — | `Asia/Ho_Chi_Minh` |
| `hasItinerary` | boolean | — | Đã chọn phương án |
| `itineraryMismatch` | boolean | — | Lịch trình lệch thông tin chuyến đi (AC-F27.4) |
| `itineraryMismatchReasons` | enum[] | — | `dates_changed` · `destinations_changed` · `destination_order_changed`; rỗng khi không lệch |
| `planning` | `PlanningSummary` \| null | ✔ | Lượt tạo phương án gần nhất **chưa kết thúc vòng đời**: đang chạy, hoặc xong và còn phương án chờ chọn. `null` khi không có |
| `myRole` | enum | — | Từ v0.6. `owner` · `editor` · `viewer` (`collab-api.md` §3.6) |
| `memberCount` | integer | — | Từ v0.6. Số thành viên, tính cả Trưởng nhóm và người chỉ có tên; đi một mình ⇒ 1 |
| `spendingBudgetVnd` | integer | ✔ | Từ v0.7. Ngân sách chi tiêu thực tế, > 0 (≤ 0 ⇒ `TRIP_BUDGET_NOT_POSITIVE`), chỉ đặt qua §2.5. `null`: chưa đặt. Không liên quan `budgetVnd` ([`expense-api.md`](./expense-api.md) §1) |
| `createdAt`, `updatedAt` | ISO UTC | — | |

`PlanningSummary`: `{ "jobId": UUIDv7, "jobStatus": "queued" | "running" | "succeeded", "optionsPending": boolean }` — chi tiết qua [`itinerary-api.md`](./itinerary-api.md) §2.2.

Ví dụ `Trip` (đã có lịch trình, đang tạo lại):

```json
{ "success": true, "data": {
  "id": "01900000-0000-7000-8000-0000000b0001",
  "version": 4,
  "destinations": [ { "destinationId": "01900000-0000-7000-8000-000000000002", "name": "Đà Nẵng", "order": 1 },
                    { "destinationId": "01900000-0000-7000-8000-000000000003", "name": "Hội An", "order": 2 } ],
  "startDate": "2026-12-01", "endDate": "2026-12-04", "calendarDays": 4, "timezone": "Asia/Ho_Chi_Minh",
  "budgetVnd": 10000000, "departureTime": null, "returnTime": "18:00",
  "travelerCount": 3, "interests": ["food", "culture_history"], "preferredTransport": null,
  "hasItinerary": true, "itineraryMismatch": true, "itineraryMismatchReasons": ["dates_changed"],
  "planning": { "jobId": "01900000-0000-7000-8000-0000000c0002", "jobStatus": "running", "optionsPending": false },
  "createdAt": "2026-10-26T07:00:00Z", "updatedAt": "2026-10-27T09:12:00Z"
} }
```

### 3.5 `TripSummary`

`id`, `destinations`, `startDate`, `endDate`, `calendarDays`, `budgetVnd`, `hasItinerary`, `itineraryMismatch`, `planning`, `updatedAt`, từ v0.6 thêm `myRole`, `memberCount` — cùng kiểu với `Trip`.

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. |
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. |
| `TRIP_FIELD_REQUIRED` | 422 (fieldError) | Vui lòng nhập trường này. | This field is required. |
| `TRIP_FIELD_FORMAT_INVALID` | 422 (fieldError) | Định dạng chưa đúng. | Invalid format. |
| `TRIP_START_DATE_IN_PAST` | 422 (fieldError) | Ngày đi không được trước hôm nay. | Start date cannot be in the past. |
| `TRIP_END_BEFORE_START` | 422 (fieldError) | Ngày về không được trước ngày đi. | End date cannot be before start date. |
| `TRIP_TOO_MANY_DAYS` | 422 (fieldError) | Chuyến đi tối đa 14 ngày. | A trip can last at most 14 days. |
| `TRIP_DESTINATION_COUNT_INVALID` | 422 (fieldError) | Chọn từ 1 đến 5 điểm đến. | Choose 1 to 5 destinations. |
| `TRIP_DESTINATION_NOT_SUPPORTED` | 422 (fieldError) | Điểm đến chưa được hỗ trợ. | Destination not supported. |
| `TRIP_DESTINATIONS_EXCEED_DAYS` | 422 (fieldError) | Số điểm đến không được nhiều hơn số ngày của chuyến đi. | Number of destinations cannot exceed trip days. |
| `TRIP_DESTINATION_DUPLICATED` | 422 (fieldError) | Điểm đến bị chọn trùng. | Duplicate destination. |
| `TRIP_BUDGET_NOT_POSITIVE` | 422 (fieldError) | Ngân sách phải lớn hơn 0. | Budget must be greater than 0. |
| `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` | 422 (fieldError) | Số người từ 1 đến 20. | Travelers must be between 1 and 20. |
| `TRIP_INTERESTS_EMPTY` | 422 (fieldError) | Danh sách sở thích trống — để trống thì bỏ chọn tất cả. | Empty interests — send null to clear. |
| `TRIP_ENUM_INVALID` | 422 (fieldError) | Giá trị không có trong danh sách. | Value is not in the allowed list. |

## 5. Mock

| Đầu vào | Kết quả |
|---|---|
| `GET /destinations` | Đúng 6 bản ghi ở §2.1 (id cố định). Chưa nạp ảnh ⇒ `photos` rỗng, `coverPhoto = null` |
| `POST /trips` hợp lệ | `201`, `id` sinh mới, `version = 1`; mock giữ trong bộ nhớ theo tài khoản mock |
| `POST /trips` với `startDate` = hôm qua và `endDate` trống | `422` với 2 fieldError: `TRIP_START_DATE_IN_PAST`, `TRIP_FIELD_REQUIRED` |
| `POST /trips` với 3 điểm đến, 2 ngày | `422` fieldError `TRIP_DESTINATIONS_EXCEED_DAYS` |
| `GET /trips/01900000-0000-7000-8000-0000000b0001` (Bearer `mock:user-a`) | Chuyến Đà Nẵng – Hội An 3 ngày, đã có lịch trình (dùng chung với mock `itinerary-api.md`) |
| Cùng id với Bearer `mock:user-b` | `404 TRIP_NOT_FOUND` |
| `PATCH` với `version` khác version hiện tại | `409 TRIP_VERSION_CONFLICT` |
| `budgetVnd` = giá trị magic ở `itinerary-api.md` §5 | Lượt tạo phương án của chuyến đi đó chạy theo kịch bản tương ứng |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.7 | 31/12/2026 | `Trip` và §2.5 thêm `spendingBudgetVnd` (nullable). `TripSummary`, `POST` không đổi. Không đổi hay bỏ field cũ (CR-029, TASK-219) | CASC-E-066 |
| v0.6 | 31/12/2026 | Chuyến có nhiều người: danh sách và chi tiết gồm chuyến mình là thành viên; `Trip`, `TripSummary` thêm `myRole`, `memberCount`; sửa, xoá chỉ Trưởng nhóm (`403 TRIP_NOT_OWNER`). Không đổi hay bỏ field cũ (CR-027, TASK-213) | CASC-E-061 |
| v0.5 | 29/12/2026 | §3.1 thêm `Destination.photos`, `Destination.coverPhoto`, dùng kiểu `Photo` của `place-api.md` §3.7. Không đổi hay bỏ field cũ (TASK-174, travel-backend issue 119; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-046 |
| v0.4 | 29/12/2026 | §3.1 thêm `Destination.coordinates`. §2.6 xoá chuyến xoá luôn nơi tự thêm và kết quả lưu theo `Idempotency-Key` của chuyến. Không đổi hay bỏ field cũ (CR-019; Bình chốt; Sang đồng ý, Bình báo lại 29/12/2026) | CASC-E-044 |
| v0.3 | 29/12/2026 | §3.2 `departureTime`: khi Backend bật lịch trải cả ngày (mặc định tắt) thì chỉ cắt lịch của chuyến trong ngày. Không đổi field, kiểu, kiểm tra, mã lỗi, nhưng **đổi nghĩa**: App ACK trước khi merge (CR-016, TASK-162; Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)) | CASC-E-043 |
| v0.2 | 09/12/2026 | §3.2: thêm `intercityTransport` (nullable) — phương tiện liên tỉnh chọn riêng với `preferredTransport`; §2.5 sửa không đổi lịch trình. Đóng CQ-TR-07. Thêm field optional, App cũ bỏ qua được | CASC-E-015 |
| v0.1 | 24/10/2026 | Khởi tạo: 6 endpoint (danh mục điểm đến, tạo, danh sách, chi tiết, sửa có `version`, xoá); bảng hiệu ứng sửa chuyến đi theo lifecycle PRD-GD1 §9. Nguồn: PRD-GD1 v2.0 | CASC-E-003 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| CQ-TR-01 | Một chuyến đi được có cùng điểm đến hai lần không (vd Đà Nẵng → Hội An → Đà Nẵng)? Tạm chặn | §2.2 | Chủ dự án |
| CQ-TR-02 | Thứ tự danh sách chuyến đi (tạm: sửa gần nhất trước) | §2.3 | Designer / chủ dự án |
| CQ-TR-03 | Sửa chuyến đi đã bắt đầu (ngày đi < hôm nay): chỉ chặn khi đổi `startDate`? | §2.5 | Chủ dự án |
| CQ-TR-04 | Đổi giờ đi/giờ về, sở thích, phương tiện khi đang tạo phương án có huỷ lượt đang chạy không? Lifecycle §9 chỉ nêu ngày, điểm đến, ngân sách, số người | §2.5 | Chủ dự án |
| CQ-TR-05 | Xoá chuyến đi có xoá báo cáo phương án không phù hợp (F-GD1-40) của chuyến đó? Tạm xoá (tối thiểu dữ liệu) | §2.6 · F-GD1-40 | Chủ dự án |
| CQ-TR-06 | Chuyến đi trong ngày có giờ về trước giờ đi: chặn hay cho qua? | §3.2 | Chủ dự án |
| ~~CQ-TR-07~~ | "Phương tiện mong muốn" là một giá trị hay một danh sách (liên tỉnh và nội thành khác nhau — BRULE-ATP-32)? Tạm một giá trị, giống hồ sơ — **đóng 09/12/2026:** `preferredTransport` giữ một giá trị; thêm `intercityTransport` riêng cho chặng liên tỉnh (v0.2) | §3.2 · F-GD1-20 | Chủ dự án |
