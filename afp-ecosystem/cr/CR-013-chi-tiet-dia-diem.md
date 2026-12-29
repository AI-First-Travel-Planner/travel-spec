# CR-013 · API chi tiết địa điểm cho màn RD-06

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Đã duyệt 25/12/2026, contract ở `place-api.md` v0.2; chưa có phiếu TASK. Dựa trên bản nháp `docs/rd-spec/api-contracts/place.md` v0.3 ở repo App (chỉ tham khảo) và thiết kế [`rd-06-chi-tiet-dia-diem.md`](../../afp-design/app/pages/rd-06-chi-tiet-dia-diem.md).

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 25/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 25/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — thêm bài giới thiệu ngoài thiết kế RD-06 và BRD |
| **Hệ bị chạm** | backend · app · design (chỗ đặt bài giới thiệu) |
| **Contract đổi?** | Có: `place-api.md` v0.1 → v0.2, thêm 2 endpoint và field mới. Không đổi field cũ |
| **Feature / mã liên quan** | FR-KP-58 (AC-KP-58.1, 58.2) · FL-10, 11, 12 · màn RD-06, RD-57, RD-18 |

## 1. Cần gì

Người dùng bấm vào một địa điểm thì thấy trang chi tiết đủ để quyết định có đi hay không: địa chỉ, loại nơi, bài giới thiệu ngắn, giờ mở cửa, giá, thời lượng, điểm đánh giá, và các nơi gần đó.

## 2. Vì sao

- Màn RD-06 đã có thiết kế nhưng App chưa làm; backend chưa có endpoint lấy một nơi theo `id`.
- Thẻ địa điểm ở RD-57 và dòng tìm kiếm ở RD-18 cũng cần địa chỉ đầy đủ. App hiện thay bằng tên thành phố.
- Không làm: App chỉ mở được trang chi tiết bằng dữ liệu `Place` có sẵn từ lịch trình hoặc kết quả tìm kiếm, và luôn ghi "Địa chỉ: chưa xác định".

**Đã có và còn thiếu** (`travel-backend` `main` `a683067`, 373 địa điểm):

| Phần trên RD-06 | Hiện nay |
|---|---|
| Tên, toạ độ | 373/373 |
| Giờ mở cửa | 232/373 |
| Giá | 147/373 |
| Thời lượng | 116/180 điểm tham quan |
| Trang nhà cung cấp | 136/373 |
| Điểm đánh giá, "Có trong {n} lịch trình" | Có endpoint riêng: `community-api.md` §2.11 |
| Địa chỉ | Chưa có |
| Loại nơi (Bãi biển, Tâm linh…) | Chưa có, chỉ có `attraction`, `dining`, `lodging` |
| Bài giới thiệu | Chưa có; RD-06 cũng chưa có chỗ hiện |
| Ảnh | Chưa có |
| Nơi gần đây | Chưa có endpoint |

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 25/12/2026. Module `community` đang dùng `place`, nên `place` không được gọi ngược lại `community`. Vì vậy endpoint chi tiết không gộp điểm đánh giá, trạng thái đã lưu và số lịch trình như bản nháp ở repo App; App gọi thêm `community-api.md` §2.11 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | Chỉ thêm ⇒ App ACK hậu kiểm, thêm một `CASC-E` |
| **Phát hành / quyền riêng tư** | Không có dữ liệu cá nhân. "Nơi gần" tính giữa hai địa điểm, không dùng vị trí thiết bị |
| **Nguồn dữ liệu** | Không cào dữ liệu. OpenStreetMap phải ghi công theo giấy phép ODbL như hiện nay |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Chỉ thêm `address` vào `Place`. Không có endpoint mới | Nhỏ nhất | Trang chi tiết vẫn thiếu loại nơi, bài giới thiệu, nơi gần |
| **B** (đề xuất) | `address` và `category` vào `Place`; endpoint chi tiết có thêm `introduction`; endpoint nơi gần. Ảnh để sau | 2 phiếu backend (API, dữ liệu); App làm màn RD-06 | Bài giới thiệu phải viết và kiểm từng nơi |
| **C** | Như B, thêm ảnh ngay | Thêm việc tìm ảnh có giấy phép, tải lên, ghi tác giả | Tốn công nhất. Bản nháp ở repo App ghi giai đoạn đầu chưa có ảnh nơi (CQ-E11) |

## 5. Chi tiết phương án B

### 5.1 Field mới trong `Place` (tuỳ chọn, `null` khi chưa có)

| Field | Kiểu | Ghi chú |
|---|---|---|
| `address` | string | Địa chỉ một dòng. `null` ⇒ App ghi "Địa chỉ: chưa xác định" |
| `category` | enum | Loại nơi để hiện nhãn. Danh sách đề xuất: `beach`, `museum`, `temple_church`, `park_nature`, `market_shopping`, `bridge`, `entertainment`, `landmark`. Chỉ cho `attraction`; loại khác luôn `null`. App gặp giá trị lạ thì hiện nhãn chung theo `type` |

`category` dùng được cho cả mức thời lượng theo loại ở CR-012, nên chỉ phải phân loại một lần.

### 5.2 `GET /api/app/v1/place/places/{placeId}`

- **Auth:** Bearer.
- **Response `200`:** `PlaceDetail` = `{ "place": Place, "introduction": { "text", "sourceUrl" } | null }`.
- **Lỗi:** `404 PLACE_NOT_FOUND` khi không có nơi này hoặc nơi đã ngừng dùng.
- App gọi song song `GET /community/places/{placeId}/review-summary` và `…/shared-trips`. Hai phần đó lỗi thì ẩn khối tương ứng, trang vẫn mở được.

### 5.3 `GET /api/app/v1/place/places/{placeId}/nearby`

- **Query:** `type` (không bắt buộc), `limit` 1–30, mặc định 10, `offset`.
- **Response `200`:** danh sách `{ place: Place, distanceMeters }` trong 15 km, gần trước, và `pagination`. Khoảng cách tính theo đường chim bay.
- Nơi không có toạ độ không nằm trong danh sách. Nơi đang mở không có toạ độ ⇒ danh sách rỗng.
- **Lỗi:** `404 PLACE_NOT_FOUND` · `422 PLACE_QUERY_INVALID`.

### 5.4 Dữ liệu

| Field | Lấy từ đâu | Ước lượng |
|---|---|---|
| `address` | OpenStreetMap có sẵn số nhà và tên đường; quán nhập tay đang để địa chỉ trong tên; còn lại nhập tay từ trang chính thức | OSM: 202/373. Trong tên: khoảng 29. Còn khoảng 140 nơi |
| `category` | Đội phân loại, có người xem lại | 180 điểm tham quan |
| `introduction` | Tự viết 2–4 câu bằng lời của mình từ nguồn có đường dẫn, không chép nguyên văn. AI có thể soạn nháp, người duyệt trước khi nạp | Đợt đầu khoảng 60 nơi khách hay đi, 10 nơi mỗi điểm đến |

`PlaceFileValidator` kiểm: `address` ≤ 255 ký tự, `introduction.text` ≤ 1000 ký tự và phải có `sourceUrl`, `category` nằm trong danh sách.

### 5.5 Chưa làm

- Ảnh địa điểm: App hiện khung theo loại như RD-06 đã quy định.
- Điện thoại: RD-06 không có chỗ hiện.
- Đề xuất sửa, báo đóng cửa, danh sách chuyến thêm được, trạng thái đã lưu trên trang chi tiết: phiếu khác.
- Dữ liệu lấy từ Google Maps (điểm sao, giờ đông khách, đánh giá): không dùng. Ảnh quán ăn, chỗ ở cho bản demo nội bộ: xem [CR-020](./CR-020-anh-google-maps-demo.md).

## 6. Câu hỏi cho chủ dự án

- **Q1.** Chọn A, B hay C? Đề xuất B.
- **Q2.** Có thêm bài giới thiệu không? RD-06 và BRD chưa có phần này. Đề xuất có, đặt dưới dải ảnh.
- **Q3.** Danh sách `category` ở §5.1 đã đủ chưa? RD-06 có tám nhãn: Ăn uống, Chỗ ở, Bãi biển, Điểm đến, Mua sắm, Tâm linh, Thiên nhiên, Giải trí. Hai nhãn đầu lấy từ `type`. Đề xuất thêm `museum` và `bridge` để dùng chung với CR-012.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | B |
| **Người quyết · ngày** | Bình và Sang, 25/12/2026 (Bình báo lại). Q2, Q3 theo đề xuất |
| **Delta hồ sơ** | Nếu chọn B: BRD (bài giới thiệu) · `place-api.md` v0.2 + `CASC-E` · `registry.md` · PRD backend · RD-06 · 2 phiếu backend |
| **Branch / PR** | `ecosystem/spec/cr-013-chi-tiet-dia-diem` |
| **Đã ghi DECISIONS** | 25/12/2026 |
