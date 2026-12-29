# CR-014 · Ảnh, số điện thoại và loại quán ăn cho địa điểm

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Đã duyệt phương án B 26/12/2026; contract `place-api.md` v0.3 và phiếu TASK chưa viết. Tiếp theo [CR-013](./CR-013-chi-tiet-dia-diem.md), phần API chi tiết làm ở TASK-106.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 25/12/2026 · sửa 26/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 25/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — số điện thoại và loại quán ngoài thiết kế RD-06 hiện tại |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có: `place-api.md` v0.2 → v0.3, chỉ thêm field. Không đổi `media-api.md` (§5.3) |
| **Feature / mã liên quan** | FR-KP-58 · BRULE-ATP-50 · ADR-E11 · màn RD-02, RD-06, RD-04, RD-18, RD-57 |

## 1. Cần gì

Người dùng mở bản đồ khám phá, thấy ghim có biểu tượng theo loại quán, chạm vào thì thấy trang chi tiết có ảnh và số điện thoại.

## 2. Vì sao

- **Ảnh:** RD-02, RD-04, RD-06, RD-18, RD-57 đều có chỗ cho ảnh nơi; CR-013 để sau.
- **Số điện thoại:** RD-06 chưa có chỗ hiện, App đang bổ sung thiết kế.
- **Loại quán:** `Place.category` chỉ dành cho điểm tham quan, nên mọi quán ăn trên bản đồ dùng chung một biểu tượng.
- Không làm: trang chi tiết hiện khung theo loại thay cho ảnh, không gọi được cho quán.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 25/12/2026 |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | Chỉ thêm ⇒ App ACK hậu kiểm, thêm một `CASC-E` |
| **Phát hành / quyền riêng tư** | Chỉ số công khai của cơ sở kinh doanh, không nhập số cá nhân. Ảnh phải có quyền dùng |
| **Nguồn dữ liệu** | Không lấy từ Google Maps (CR-013 §5.5). Ngoại lệ về ảnh quán ăn, chỗ ở cho bản demo nội bộ: [CR-020](./CR-020-anh-google-maps-demo.md) |
| **Kho ảnh** | ADR-E11 mới thiết kế cho ảnh người dùng tải lên: ảnh thuộc tài khoản, chưa gắn quá 24 giờ thì bị xoá. Ảnh địa điểm cần đường nạp riêng, xem §5.3 |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Loại quán và số điện thoại; ảnh để sau | 1 phiếu API, 1 phiếu dữ liệu | Trang chi tiết vẫn không có ảnh |
| **B** (đề xuất) | Cả ba; ảnh làm trước cho khoảng 60 nơi khách hay đi | Như A, thêm 1 phiếu lệnh nạp ảnh (§5.3) và việc chọn, chụp, ghi tác giả cho khoảng 60 nơi | Tối đa 45 điểm tham quan tìm được ảnh qua Wikidata, nên ít nhất khoảng 15 nơi phải có nguồn khác hoặc tự chụp. Nơi chưa có ảnh vẫn hiện khung theo loại |
| **C** | Như B, ảnh cho mọi nơi | Nhiều nhất | Nhiều quán không có ảnh dùng được |

## 5. Chi tiết phương án B

### 5.1 Field mới (tuỳ chọn, `null` hoặc rỗng khi chưa có)

| Chỗ | Field | Kiểu | Ghi chú |
|---|---|---|---|
| `Place` | `diningCategory` | enum | `restaurant`, `cafe`, `street_food`, `seafood`, `dessert_drinks`, `bar`. Chỉ cho `dining`, loại khác luôn `null`. Cách chọn ở §5.2. Field riêng để `category` ở v0.2 không đổi nghĩa. App gặp giá trị lạ thì dùng biểu tượng chung |
| `Place` | `coverPhoto` | `Photo` | Cho thẻ và danh sách |
| `PlaceDetail` | `photos` | `Photo[]` | Tối đa 5, ảnh đầu là `coverPhoto` |
| `PlaceDetail` | `phone` | string | Dạng quốc tế, ví dụ `+842838223652`. Tổng đài 1800, 1900 giữ nguyên dạng trong nước |

`Photo` = `{ url, width, height, author, license, licenseUrl, sourceUrl }`:

| Loại ảnh | `author` | `license` | `licenseUrl` | `sourceUrl` |
|---|---|---|---|---|
| Wikimedia Commons | Tác giả ghi ở trang ảnh | Tên giấy phép, ví dụ `CC BY-SA 4.0` | Trang giấy phép | Trang ảnh |
| Đội tự chụp | Tên người chụp hoặc tên đội | `null` | `null` | `null` |

- App hiện tác giả, giấy phép và liên kết ở trang chi tiết. Trường nào `null` thì ẩn.
- `url` là URL ký do Backend sinh mỗi lần trả dữ liệu (ADR-E11 Decision 5); App không lưu lâu dài. Lịch và phương án đã lưu chỉ giữ mã ảnh, không giữ URL.

### 5.2 Cách chọn `diningCategory`

- Mỗi quán đúng một loại, là loại khách tìm đến quán vì nó.
- Chuyên hải sản thì chọn `seafood`, không chọn `restaurant`. Bán cà phê là chính thì chọn `cafe`; kem, chè, trà sữa, nước ép thì chọn `dessert_drinks`.
- Đồ ăn nhanh trên OpenStreetMap: có chỗ ngồi trong nhà thì `restaurant`, bán ngoài vỉa hè hoặc xe đẩy thì `street_food`.
- Chưa đủ thông tin để xếp thì để `null`, không đoán.

### 5.3 Đường nạp ảnh địa điểm

- Đội nạp ảnh bằng lệnh vận hành, cùng cách với lệnh nạp địa điểm. Không có endpoint mới và không đi qua `media-api.md`.
- Ảnh địa điểm nằm ở thư mục riêng trong kho, không thuộc tài khoản nào, nên không bị dọn sau 24 giờ và không mất khi xoá tài khoản.
- Tệp dữ liệu địa điểm ghi nguồn, tác giả, giấy phép của từng ảnh. Thiếu tác giả hoặc giấy phép (trừ ảnh đội tự chụp) thì bộ kiểm báo lỗi, không nạp.
- App không lấy ảnh thẳng từ trang nguồn.
- ADR-E11 cần bổ sung loại ảnh này trước khi code.

### 5.4 Dữ liệu

Đếm trên `data/places` ngày 25/12/2026: 171 điểm tham quan, 160 quán ăn, 80 chỗ ở. Số liệu về thẻ loại quán, số điện thoại và mã Wikidata không có sẵn trong `data/places` và cách đo chưa được lưu lại, nên coi là ước lượng; phiếu dữ liệu đo lại trước khi làm.

| Field | Lấy từ đâu | Ước lượng |
|---|---|---|
| `diningCategory` | Thẻ OpenStreetMap rồi người xem lại theo §5.2 | 129/160 quán có thẻ loại; mới tách được quán cà phê (49), nhà hàng (74), đồ ăn nhanh (5), kem (1). Hải sản, quán vỉa hè và 31 quán không có thẻ phải phân tay |
| `phone` | OpenStreetMap, trang chính thức | Hà Nội mới có 5/60 nơi có số trên OpenStreetMap (4 điểm tham quan, 1 quán ăn); 5 điểm đến khác chưa đo. Phần lớn phải nhập tay từ trang chính thức |
| Ảnh | Wikimedia Commons (giấy phép CC, phải ghi tác giả) hoặc ảnh đội tự chụp | 45/171 điểm tham quan có mã Wikidata để tìm ảnh, có mã chưa chắc có ảnh; quán ăn 0/160, chỗ ở 1/80 nên phải tự chụp |

### 5.5 Chưa làm

Email, mạng xã hội, menu, đặt chỗ, đặt món, thẻ thanh toán, tiện ích, giờ đông khách; trạng thái "Tạm đóng cửa"; khoảng cách tới trung tâm; ảnh người dùng check-in.

## 6. Câu hỏi cho chủ dự án

- **Q1.** Chọn A, B hay C? Đề xuất B.
- **Q2.** Sáu loại quán ở §5.1 đã khớp biểu tượng ghim App định vẽ chưa?
- **Q3.** Có cần thêm field nào ngoài §5.1 không? Mỗi field cần có màn hiện nó.
- **Q4.** Ai chọn và chụp ảnh cho khoảng 60 nơi đợt đầu? Đề xuất chỉ lấy điểm tham quan trước, 10 nơi mỗi điểm đến; quán ăn và chỗ ở để đợt sau vì gần như phải tự chụp hết.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | B |
| **Người quyết · ngày** | Bình và Sang, 26/12/2026 (Bình báo lại). Q4 Bình chốt 26/12/2026. Q2, Q3 còn mở |
| **Delta hồ sơ** | BRD (BRULE-ATP-50 thêm ảnh, số điện thoại, loại quán) · `place-api.md` v0.3 + `CASC-E` · `registry.md` · PRD backend · ADR-E11 (ảnh địa điểm) · RD-06 và biểu tượng ghim RD-02 · 3 phiếu backend (API, lệnh nạp ảnh, dữ liệu) |
| **Branch / PR** | `ecosystem/spec/cr-014-anh-dien-thoai-loai-quan`, travel-spec #151 |
| **Đã ghi DECISIONS** | 26/12/2026 |
| **Chia đợt** | Đợt 1: loại quán ăn, số điện thoại (`place-api.md` v0.3, CASC-E-036, TASK-108). Đợt 2: ảnh, sau khi sửa ADR-E11 và chốt Q4; field ảnh vào bản contract sau v0.3. Q2 tạm dùng sáu loại ở §5.1. Đợt 2 làm ngày 26/12/2026: `place-api.md` v0.4, CASC-E-037, ADR-E11 mục 10, TASK-115; Q4 (Bình chốt 26/12/2026): chọn ảnh giấy phép tự do trên Wikimedia Commons cho 85 điểm tham quan (98 ảnh), Bình duyệt; quán ăn, chỗ ở để sau |
