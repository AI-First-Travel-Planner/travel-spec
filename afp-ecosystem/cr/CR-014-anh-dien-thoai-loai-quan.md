# CR-014 · Ảnh, số điện thoại và loại quán ăn cho địa điểm

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Chờ duyệt. Tiếp theo [CR-013](./CR-013-chi-tiet-dia-diem.md), phần API chi tiết làm ở TASK-106.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 25/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 25/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — số điện thoại và loại quán ngoài thiết kế RD-06 hiện tại |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có: `place-api.md` v0.2 → v0.3, chỉ thêm field |
| **Feature / mã liên quan** | FR-KP-58 · BRULE-ATP-50 · màn RD-02, RD-06, RD-04, RD-18, RD-57 |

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
| **Nguồn dữ liệu** | Không lấy từ Google Maps (CR-013 §5.5) |

## 4. Phương án
| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** | Loại quán và số điện thoại; ảnh để sau | 1 phiếu API, 1 phiếu dữ liệu | Trang chi tiết vẫn không có ảnh |
| **B** (đề xuất) | Cả ba; ảnh làm trước cho khoảng 60 nơi khách hay đi | Như A, thêm việc chọn ảnh và ghi tác giả | Nơi chưa có ảnh vẫn hiện khung theo loại |
| **C** | Như B, ảnh cho mọi nơi | Nhiều nhất | Nhiều quán không có ảnh dùng được |

## 5. Chi tiết phương án B

### 5.1 Field mới (tuỳ chọn, `null` hoặc rỗng khi chưa có)
| Chỗ | Field | Kiểu | Ghi chú |
|---|---|---|---|
| `Place` | `diningCategory` | enum | `restaurant`, `cafe`, `street_food`, `seafood`, `dessert_drinks`, `bar`. Chỉ cho `dining`. Field riêng để `category` ở v0.2 không đổi nghĩa |
| `Place` | `coverPhoto` | `Photo` | Cho thẻ và danh sách |
| `PlaceDetail` | `photos` | `Photo[]` | Tối đa 5, ảnh đầu là `coverPhoto` |
| `PlaceDetail` | `phone` | string | Dạng quốc tế, ví dụ `+842838223652` |

`Photo` = `{ url, width, height, author, license, sourceUrl }`. App phải hiện tác giả và giấy phép ở trang chi tiết.

### 5.2 Dữ liệu
Đo trên `data/places` ngày 25/12/2026: 171 điểm tham quan, 160 quán ăn, 80 chỗ ở.

| Field | Lấy từ đâu | Ước lượng |
|---|---|---|
| `diningCategory` | Thẻ OpenStreetMap rồi người xem lại | 129/160 quán có thẻ loại; mới tách được quán cà phê (49), nhà hàng (74), đồ ăn nhanh (5), kem (1). Hải sản, quán vỉa hè phải phân tay |
| `phone` | OpenStreetMap, trang chính thức | Hà Nội mới có 5/60 nơi có số trên OpenStreetMap (4 điểm tham quan, 1 quán ăn); 5 điểm đến khác chưa đo. Phần lớn phải nhập tay từ trang chính thức |
| Ảnh | Wikimedia Commons (giấy phép CC, phải ghi tác giả) hoặc ảnh đội tự chụp | 45/171 điểm tham quan có mã Wikidata để tìm ảnh; quán ăn 0/160, chỗ ở 1/80 nên phải tự chụp |

Ảnh tải lên kho ảnh đang dùng (ADR-E11), App không lấy thẳng từ trang nguồn.

### 5.3 Chưa làm
Email, mạng xã hội, menu, đặt chỗ, đặt món, thẻ thanh toán, tiện ích, giờ đông khách; trạng thái "Tạm đóng cửa"; khoảng cách tới trung tâm; ảnh người dùng check-in.

## 6. Câu hỏi cho chủ dự án
- **Q1.** Chọn A, B hay C? Đề xuất B.
- **Q2.** Sáu loại quán ở §5.1 đã khớp biểu tượng ghim App định vẽ chưa?
- **Q3.** Có cần thêm field nào trong bảng owner gửi không? Mỗi field cần có màn hiện nó.

## 7. Kết cục
| | |
|---|---|
| **Phương án chọn** | |
| **Người quyết · ngày** | |
| **Delta hồ sơ** | |
| **Branch / PR** | `ecosystem/spec/cr-014-anh-dien-thoai-loai-quan` |
| **Đã ghi DECISIONS** | |
