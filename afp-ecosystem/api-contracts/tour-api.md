---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# tour-api.md

> Contract cho **tour quanh điểm đến**: danh sách và chi tiết. App không bán, không đặt chỗ, không thanh toán.
> Phiếu: [CR-028](../cr/CR-028-tour-quanh-diem-den.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. `PlacePrice`, `Photo`: [`place-api.md`](./place-api.md) §3.4, §3.7. Mã lỗi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> Nguồn: RD PRD FR-LT-36, màn RD-19, 19b; travel-backend issue 117 mục 4. Chuyển từ nháp `travel-connect/docs/rd-spec/api-contracts/tour.md` v0.1-draft; chỗ khác nháp ghi ở §1.2.
> Hiệu lực sau khi PR spec được duyệt và merge. **Không gọi AI.** Không có dữ liệu cá nhân.

## 1. Phạm vi

### 1.1 Có trong v0.1

Danh sách tour của một điểm đến (§2.1), chi tiết một tour (§2.2), và bộ tour mẫu cho 6 điểm đến (§3.3).

**Chưa có:** thêm tour vào lịch (`source = tour`), chấm điểm tour, màn quản trị nhập tour (AD-06).

### 1.2 Khác nháp RD

| Nháp RD | v0.1 | Lý do |
|---|---|---|
| `coverImage`, `images` là `{ url }` | Kiểu `Photo` của `place-api.md` §3.7, vẫn có `url` | Ảnh lấy từ địa điểm trong tour, phải ghi tác giả và giấy phép |
| Không có | `isSample` | App biết đó là tour mẫu, không phải tour đang bán |
| `isInItinerary` | Có, luôn `false` khi gửi `tripId` | Chưa thêm được tour vào lịch |

## 2. Endpoint

Tiền tố: `/api/app/v1/tour`. Mọi endpoint cần `Authorization: Bearer`.

### 2.1 `GET /api/app/v1/tour/tours` — danh sách tour

| Query | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destinationId` | UUIDv7 | ✔ | Có trong danh mục điểm đến |
| `q` | string | — | 1–100 ký tự; tìm theo tên, không phân biệt hoa thường và dấu |
| `limit`, `offset` | integer | — | 1–50 (mặc định 20), ≥ 0 |

- **Response `200`:** `TourSummary[]` (§3.1) kèm `pagination`, theo thứ tự đội dự án đặt.
- **Lỗi:** `422 TOUR_QUERY_INVALID` (fieldErrors tại `destinationId`, `q`, `limit`, `offset`) · `404 TRIP_DESTINATION_NOT_FOUND`.

```json
{ "success": true, "data": [
  { "id": "01900000-0000-7000-8000-0000000d0401", "destinationId": "01900000-0000-7000-8000-000000000004",
    "name": "Thác Datanla và hồ Tuyền Lâm nửa ngày", "providerName": "Nhà cung cấp mẫu",
    "coverImage": { "url": "https://…", "width": 400, "height": 400, "author": "…", "license": "CC BY-SA 4.0", "licenseUrl": "https://…", "sourceUrl": "https://…" },
    "price": { "amountVnd": 390000, "status": "known", "unit": "per_person", "isEstimate": true, "source": "dữ liệu mẫu", "updatedAt": "2026-12-31T00:00:00Z" },
    "duration": { "minutes": 240, "status": "known" },
    "rating": null, "ratingCount": null, "isSample": true }
], "pagination": { "limit": 20, "offset": 0, "total": 4 } }
```

### 2.2 `GET /api/app/v1/tour/tours/{tourId}` — chi tiết tour

- **Query:** `tripId` (UUIDv7, tuỳ chọn): chuyến người gọi đang tham gia.
- **Response `200`:** `Tour` (§3.2).
- **Lỗi:** `404 TOUR_NOT_FOUND` (không có, đã ẩn, hoặc id sai dạng) · `404 TRIP_NOT_FOUND` (không phải thành viên của `tripId`).

## 3. Mô hình dữ liệu

### 3.1 `TourSummary`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id`, `destinationId` | UUIDv7 | — | |
| `name` | string | — | |
| `providerName` | string | ✔ | Chưa rõ nhà cung cấp |
| `coverImage` | `Photo` | ✔ | Bản thu nhỏ; chưa có ảnh |
| `price` | `PlacePrice` | — | `unit = per_person`. Thiếu giá: `status = unknown`, `amountVnd = null`; App ghi "chưa xác định", không hiện 0 |
| `duration` | `{ minutes, status }` | — | Thiếu: `minutes = null`, `status = unknown` |
| `rating`, `ratingCount` | number, integer | ✔ | Chưa có cách chấm nên luôn `null` |
| `isSample` | boolean | — | `true`: dữ liệu mẫu. App ghi "Dữ liệu mẫu" cạnh tên nhà cung cấp |

### 3.2 `Tour`

`TourSummary` bỏ `coverImage`, thêm:

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `images` | `Photo[]` | — | Bản lớn, tối đa 5; rỗng khi chưa có ảnh |
| `providerUrl` | string (https) | ✔ | `null` thì App không hiện nút. Tour mẫu luôn `null` |
| `includes`, `excludes` | string[] | — | Rỗng là chưa xác định, không phải "không gồm gì" |
| `isInItinerary` | boolean | ✔ | `null` khi không gửi `tripId` |

### 3.3 Dữ liệu mẫu

4 tour mỗi điểm đến, 24 tour. Tên nơi trong tour là nơi có thật trong danh mục; giá, thời lượng, phần gồm và không gồm là số minh hoạ. Nhà cung cấp ghi "Nhà cung cấp mẫu", không gán cho công ty nào. Thay bằng dữ liệu thật thì xoá các dòng `is_sample`, không đổi contract.

## 4. Mã lỗi

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `TOUR_NOT_FOUND` | 404 | Tour này không còn. | This tour is no longer available. |
| `TOUR_QUERY_INVALID` | 422 (fieldErrors) | Từ khoá tìm chưa hợp lệ. | Invalid search query. |
| `TRIP_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. |

## 5. Mock

Bộ tour mẫu nằm sẵn trong CSDL ở mọi môi trường. Khi `INTEGRATION_PLACES=mock` thì không có ảnh.

## 6. Changelog

| Phiên bản | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 31/12/2026 | Khởi tạo: danh sách, chi tiết, bộ tour mẫu (CR-028, TASK-218). Bình chọn 31/12/2026; Sang đồng ý 31/12/2026 (Bình báo lại) | CASC-E-065 |
