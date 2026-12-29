---
version: v0.3
status: signed
provider: afp-backend
consumers: [afp-app]
---
# route-api.md

> Contract L3a cho dữ liệu bản đồ và tuyến đường của lịch trình đã lưu, và đề xuất thứ tự điểm đến.
> Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Mã lỗi dùng chung: [`account-api.md`](./account-api.md) §4.1. Chặng (`Leg`): [`itinerary-api.md`](./itinerary-api.md) §3.6.

## 1. Phạm vi

| Feature | Tên | Phủ trong contract này |
|---|---|---|
| F-GD1-31 | Bản đồ địa điểm | Điểm theo thứ tự lịch trình + danh sách không định vị được · AC-F31.1, F31.2 |
| F-GD1-32 | Tuyến đường | Đường vẽ từng đoạn hoặc "không có dữ liệu" · AC-F32.1 → F32.4 |
| F-GD1-33 | Thứ tự điểm đến | Đề xuất thứ tự · AC-F33.1, F33.3, F33.4 (lưu thứ tự: `trip-api.md` §2.5) |

- **Ranh giới hệ (AC-F32.4, DECISIONS 23/10/2026):** đường vẽ tuyến và thời gian, khoảng cách của chặng (F-GD1-20) lấy từ **cùng một lần gọi INT-03 ở Backend**; App **không giữ khoá dịch vụ tuyến đường**. App chỉ dùng SDK bản đồ để **hiển thị** (ngoại lệ ADR-E05, *Proposed*).
- Backend lấy tuyến khi tạo phương án, khi chọn phương án và khi lưu sửa tay; endpoint §2.1 chỉ đọc dữ liệu đã có — mở bản đồ không gọi INT-03 thêm.
- Dịch vụ bản đồ lỗi trên App ⇒ App báo lỗi, lịch trình vẫn xem được dạng danh sách (AC-F31.3) — không cần endpoint.

## 2. Endpoint

### 2.1 `GET /api/app/v1/routing/trips/{tripId}/itinerary/map` — dữ liệu bản đồ của lịch trình

- **Phủ:** F-GD1-31 (AC-F31.1, F31.2) · F-GD1-32 (AC-F32.1 → F32.4) · FR-ATP-40, 41 · BR-ATP-40.
- **Auth:** Bearer.
- **Query:** `date` (`YYYY-MM-DD`, tuỳ chọn) — chỉ lấy một ngày; vắng = mọi ngày.
- **Response `200`:** `ItineraryMap` (§3.1).

```json
{ "success": true, "data": {
  "tripId": "01900000-0000-7000-8000-0000000b0001",
  "itineraryVersion": 2,
  "polylineEncoding": "polyline5",
  "days": [ {
    "date": "2026-12-01",
    "points": [
      { "order": 1, "activityId": "01900000-0000-7000-8000-0000000a1001", "placeId": "01900000-0000-7000-8000-0000000e0201",
        "name": "Bán đảo Sơn Trà", "type": "attraction", "coordinates": { "lat": 16.1180, "lng": 108.2780 } },
      { "order": 2, "activityId": "01900000-0000-7000-8000-0000000a1002", "placeId": "01900000-0000-7000-8000-0000000e0202",
        "name": "Bảo tàng Điêu khắc Chăm", "type": "attraction", "coordinates": { "lat": 16.0610, "lng": 108.2230 } }
    ],
    "unlocatable": [
      { "order": 3, "activityId": "01900000-0000-7000-8000-0000000a1003", "placeId": "01900000-0000-7000-8000-0000000e0205",
        "name": "Quán D", "type": "dining" }
    ],
    "segments": [
      { "legId": "01900000-0000-7000-8000-0000000a2001",
        "fromActivityId": "01900000-0000-7000-8000-0000000a1001", "toActivityId": "01900000-0000-7000-8000-0000000a1002",
        "status": "available", "encodedPolyline": "_p~iF~ps|U_ulLnnqC_mqNvxq`@" },
      { "legId": "01900000-0000-7000-8000-0000000a2002",
        "fromActivityId": "01900000-0000-7000-8000-0000000a1002", "toActivityId": "01900000-0000-7000-8000-0000000a1003",
        "status": "unavailable", "encodedPolyline": null }
    ]
  } ]
} }
```

- **Quy tắc:**
  - `points` theo đúng thứ tự hoạt động trong lịch trình (AC-F31.1, F31.2). `order` đánh chung cho `points` và `unlocatable` để App biết vị trí của địa điểm không định vị được trong chuỗi.
  - Địa điểm thiếu toạ độ chỉ nằm trong `unlocatable` (AC-F31.1).
  - Đoạn không lấy được tuyến ⇒ `status = unavailable`, `encodedPolyline = null`; App ghi "không có dữ liệu" cho đoạn đó, **không vẽ đường thẳng hay tuyến giả** (AC-F32.2); các đoạn khác vẫn hiện (AC-F32.3).
  - `itineraryVersion` khác `Itinerary.version` App đang giữ ⇒ App tải lại lịch trình.
  - Điểm lưu trú, ăn uống có trên bản đồ khi chúng là hoạt động của lịch trình; lựa chọn lưu trú/ăn uống chưa xếp vào lịch: CQ-RT-01.
- **Lỗi:** `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `422 ROUTING_DATE_NOT_IN_ITINERARY` (fieldError tại `date`) · `401 AUTH_*`.
- **Idempotency:** GET.

### 2.2 `GET /api/app/v1/routing/destination-order` — đề xuất thứ tự điểm đến

- **Mục đích:** với chuyến nhiều điểm đến, đề xuất thứ tự có tổng thời gian di chuyển **bằng phương tiện liên tỉnh người dùng chọn** không dài hơn thứ tự người dùng nhập. Dùng được trước khi lưu chuyến đi (màn tạo) và khi sửa. Người dùng tự quyết có đổi không — đổi thì App gửi `PATCH /trip/trips/{id}` (`trip-api.md` §2.5); đề xuất không tự đổi chuyến đi (BRULE-ATP-01).
- **Phủ:** F-GD1-33 (AC-F33.1, F33.3, F33.4) · FR-ATP-45.
- **Auth:** Bearer.
- **Query:**

| Tham số | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destinationIds` | UUIDv7, phân tách bằng dấu phẩy | ✔ | 2–5 id trong danh mục `trip-api.md` §2.1, không trùng, theo thứ tự người dùng nhập |
| `intercityTransport` | enum | ✔ | `plane` · `train` · `coach` · `private_car` — phương tiện đi giữa các điểm đến (BRULE-ATP-32), chọn riêng với phương tiện trong thành phố (từ v0.2) |

- **Response `200`:** `DestinationOrderSuggestion` (§3.2).

```json
{ "success": true, "data": {
  "status": "suggested",
  "intercityTransport": "plane",
  "inputOrder": ["01900000-0000-7000-8000-000000000001", "01900000-0000-7000-8000-000000000005", "01900000-0000-7000-8000-000000000002"],
  "suggestedOrder": ["01900000-0000-7000-8000-000000000001", "01900000-0000-7000-8000-000000000002", "01900000-0000-7000-8000-000000000005"],
  "inputTotalTravelMinutes": 300,
  "suggestedTotalTravelMinutes": 215,
  "inputLegs": [
    { "fromDestinationId": "01900000-0000-7000-8000-000000000001", "toDestinationId": "01900000-0000-7000-8000-000000000005", "travelMinutes": 175 },
    { "fromDestinationId": "01900000-0000-7000-8000-000000000005", "toDestinationId": "01900000-0000-7000-8000-000000000002", "travelMinutes": 125 }
  ],
  "suggestedLegs": [
    { "fromDestinationId": "01900000-0000-7000-8000-000000000001", "toDestinationId": "01900000-0000-7000-8000-000000000002", "travelMinutes": 90 },
    { "fromDestinationId": "01900000-0000-7000-8000-000000000002", "toDestinationId": "01900000-0000-7000-8000-000000000005", "travelMinutes": 125 }
  ],
  "source": { "name": "Bảng chặng liên tỉnh", "isEstimate": true, "updatedAt": "2026-12-09T00:00:00Z" }
} }
```

- **Quy tắc:**
  - `suggestedTotalTravelMinutes ≤ inputTotalTravelMinutes` (AC-F33.1). Thứ tự người dùng đã tối ưu ⇒ `suggestedOrder` = `inputOrder`.
  - Một điểm đến ⇒ không có bước đề xuất (AC-F33.3): App không gọi; gọi thì trả `422`.
  - Thời gian mỗi cặp lấy từ bảng chặng liên tỉnh theo chiều đi và đúng `intercityTransport`, cùng nguồn với chặng `intercity` của lịch trình (ADR-E05 sửa 09/12/2026 lần 2 S15). Tổng = cộng các cặp liên tiếp, không tính chặng quay về.
  - Vét cạn mọi thứ tự, không cố định điểm đầu. Chỉ đề xuất thứ tự khác khi tổng ngắn hơn hẳn; nhiều thứ tự cùng tổng nhỏ nhất ⇒ lấy thứ tự gặp trước khi liệt kê hoán vị theo thứ tự nhập (S18).
  - Thứ tự nhập thiếu thời gian của bất kỳ cặp nào với phương tiện đã chọn ⇒ `status = insufficient_data`, `suggestedOrder = null`, hai tổng thời gian `null`. Backend không lấy giờ phương tiện khác để thay. App giữ thứ tự người dùng nhập, tổng thời gian hiện "chưa xác định" (OQ-12 đóng 09/12/2026).
  - `inputLegs` luôn có, kể cả khi `insufficient_data`: chặng thiếu thời gian với phương tiện đã chọn có `travelMinutes = null`, chặng khác vẫn có số phút. App ghi "chưa xác định" đúng chặng `null`, không cộng các chặng còn lại thành tổng (từ v0.3).
  - Đủ dữ liệu ⇒ tổng `travelMinutes` của `inputLegs` = `inputTotalTravelMinutes`, của `suggestedLegs` = `suggestedTotalTravelMinutes`. Số phút trả nguyên như trong bảng, App tự làm tròn khi hiện (từ v0.3).
  - Không gọi AI, không gọi dịch vụ tuyến đường lúc xử lý request: giờ ô tô được lấy từ Vietmap một lần khi nạp bảng. Không gửi dữ liệu tài khoản ra ngoài.
- **Lỗi:** `422 ROUTING_ORDER_NOT_APPLICABLE` (ít hơn 2 điểm đến) · `422 ROUTING_QUERY_INVALID` (fieldError: id lạ, trùng, quá 5; thiếu hoặc sai `intercityTransport`) · `401 AUTH_*`.
- **Idempotency:** GET.

## 3. Mô hình dữ liệu

### 3.1 `ItineraryMap`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `tripId` | UUIDv7 | — | |
| `itineraryVersion` | integer | — | Phiên bản lịch trình mà dữ liệu bản đồ khớp |
| `polylineEncoding` | enum | — | ⏳ `polyline5` (Encoded Polyline Algorithm, độ chính xác 1e-5 — đa số SDK bản đồ giải được). Đường 2: `geojson` (mảng toạ độ). Chốt theo ADR-E05 — CQ-RT-02 |
| `days[].date` | `YYYY-MM-DD` | — | |
| `days[].points[]` | `{ order, activityId, placeId, name, type, coordinates }` | — | `type` = `Place.type`; `coordinates` luôn có |
| `days[].unlocatable[]` | `{ order, activityId, placeId, name, type }` | — | Không định vị được |
| `days[].segments[]` | `{ legId, fromActivityId, toActivityId, status, encodedPolyline }` | — | Mỗi `Leg` có `routeStatus` một đoạn; `status` ∈ `available` · `unavailable`; `encodedPolyline` `null` khi `unavailable`. Thời gian, khoảng cách của đoạn đọc ở `Leg` (cùng nguồn — AC-F32.4) |

### 3.2 `DestinationOrderSuggestion`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `status` | enum | — | `suggested` · `insufficient_data` |
| `intercityTransport` | enum | — | Như request (từ v0.2) |
| `inputOrder` | UUIDv7[] | — | Như request |
| `suggestedOrder` | UUIDv7[] | ✔ | `null` khi `insufficient_data` |
| `inputTotalTravelMinutes` | integer | ✔ | Tổng thời gian di chuyển giữa các điểm đến theo thứ tự nhập |
| `suggestedTotalTravelMinutes` | integer | ✔ | ≤ `inputTotalTravelMinutes` |
| `inputLegs` | `DestinationLeg[]` | — | Các chặng liền nhau của `inputOrder`, đúng thứ tự, số phần tử = số điểm đến − 1; không có chặng quay về (từ v0.3) |
| `suggestedLegs` | `DestinationLeg[]` | ✔ | Như trên cho `suggestedOrder`; `null` khi `insufficient_data` (từ v0.3) |
| `source` | `{ name, isEstimate, updatedAt }` | — | NFR-ATP-05. `isEstimate` luôn `true`; `updatedAt` mới nhất trong các dòng bảng đã dùng, `null` khi `insufficient_data` |

`DestinationLeg` (từ v0.3):

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `fromDestinationId` | UUIDv7 | — | |
| `toDestinationId` | UUIDv7 | — | |
| `travelMinutes` | integer | ✔ | Số phút theo chiều đi và đúng `intercityTransport`; `null` = bảng không có dòng, không thay bằng 0 hay phương tiện khác. Chỉ `null` trong `inputLegs` khi `insufficient_data` |

## 4. Mã lỗi

Mã chung: `account-api.md` §4.1. `TRIP_NOT_FOUND`: `trip-api.md` §4. `ITINERARY_NOT_FOUND`: `itinerary-api.md` §4.1.

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `ROUTING_DATE_NOT_IN_ITINERARY` | 422 | Ngày này không có trong lịch trình. | This date is not in the itinerary. |
| `ROUTING_ORDER_NOT_APPLICABLE` | 422 | Cần ít nhất 2 điểm đến để đề xuất thứ tự. | At least 2 destinations are required. |
| `ROUTING_QUERY_INVALID` | 422 | Danh sách điểm đến chưa hợp lệ. | Invalid destination list. |

## 5. Mock

| Đầu vào | Kết quả |
|---|---|
| `GET …/map` cho chuyến đi mock `…b0001` | 3 ngày; mỗi ngày mọi điểm có toạ độ, mọi đoạn `available` |
| `GET …/map` cho chuyến đi tạo với `budgetVnd = 1000007` (sau khi chọn phương án) | Ngày 1 có 4 `points` + 1 `unlocatable`; 1 đoạn `unavailable` (AC-F31.1, F32.2) |
| `destinationIds` = Hà Nội, TP.HCM, Đà Nẵng · `intercityTransport=plane` | `suggested`: Hà Nội → Đà Nẵng → TP.HCM, 300 → 215 phút |
| `destinationIds` có Đà Lạt · `intercityTransport=train` | `insufficient_data`; `inputLegs` vẫn có, chặng tới hoặc từ Đà Lạt `travelMinutes = null`; `suggestedLegs = null` |
| `destinationIds` = Đà Nẵng, Hội An · `intercityTransport=private_car` | `suggested`, `suggestedOrder` = `inputOrder` |
| Một `destinationId` | `422 ROUTING_ORDER_NOT_APPLICABLE` |
| Thiếu `intercityTransport` hoặc giá trị nội thành (`walking`, `motorbike`, `taxi_ride_hailing`) | `422 ROUTING_QUERY_INVALID` |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.3 | 29/12/2026 | §2.2, §3.2: thêm `inputLegs`, `suggestedLegs` (số phút từng chặng liền nhau); chặng thiếu dữ liệu `null` kể cả khi `insufficient_data`. Chỉ thêm field, field cũ giữ nguyên (TASK-173, travel-backend issue 115) | CASC-E-045 |
| v0.2 | 09/12/2026 | §2.2: thêm tham số bắt buộc `intercityTransport`; thời gian theo bảng chặng liên tỉnh của phương tiện đã chọn; thiếu dữ liệu ⇒ `insufficient_data`, không thay phương tiện (OQ-12 đóng); cách chọn khi bằng tổng; không gọi AI, dịch vụ tuyến lúc request. §3.2 thêm `intercityTransport`. Mock theo phương tiện | CASC-E-014 |
| v0.1 | 24/10/2026 | Khởi tạo: 2 endpoint — dữ liệu bản đồ + đường vẽ tuyến của lịch trình, đề xuất thứ tự điểm đến. Nguồn: PRD-GD1 v2.0 | CASC-E-006 |

## 7. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Đề xuất người quyết |
|---|---|---|---|
| ~~OQ-12~~ | ~~Thứ tự điểm đến khi thiếu thời gian di chuyển liên tỉnh~~ — đóng 09/12/2026: `insufficient_data`, không thay phương tiện (v0.2) | §2.2 | Bình chốt · Sang duyệt |
| CQ-RT-01 | Bản đồ có hiện lựa chọn lưu trú/ăn uống chưa xếp vào lịch có giờ không (F-GD1-31 nêu "điểm tham quan, lưu trú, ăn uống theo đúng thứ tự lịch trình")? | §2.1 | Chủ dự án + designer |
| CQ-RT-02 | Định dạng đường vẽ tuyến: encoded polyline hay GeoJSON — theo nhà cung cấp ADR-E05 | §3.1 | App TL + Backend TL |
