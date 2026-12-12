# CR-006 · Điểm đến bất kỳ ở Việt Nam

> Phiếu Change Request. Quy trình: `docs/specflow/NEW-FEATURE-WORKFLOW.md` Lối A.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 12/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án (Sang) |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn |
| **Nấc vào** (`WORKFLOW.md` §8) | L1: đổi phạm vi đã ký và rule R-05 |
| **Hệ bị chạm** | backend · app · design |
| **Contract đổi?** | Có: `trip-api.md` §2.1 và §3.1, `place-api.md` §2.1 |
| **Feature / mã BRD liên quan** | FL-04, FL-35 · F-GD1-10 (AC-F10.6), F-GD1-34 · R-05 · TR-ATP-02 · BRULE-ATP-19 · FR-BE-14, 40, 44 · ADR-E03, ADR-E04 |

## 1. Cần gì

Khi tạo chuyến, người dùng tìm và chọn được địa danh du lịch bất kỳ ở Việt Nam, vd Phú Quốc, Sa Pa, Côn Đảo. Hiện chỉ chọn được trong 6 nơi: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu.

Giữ nguyên: 1 đến 5 điểm đến, không nhiều hơn số ngày, tối đa 14 ngày; điểm đến là địa danh du lịch, không theo đơn vị hành chính (BRULE-ATP-08); điểm đến ngoài Việt Nam vẫn ngoài phạm vi.

**Đã chốt:** Sang, 12/12/2026, "tôi có thể chọn đi ở đâu trên Việt Nam không chỉ ở 6 điểm này sửa luôn spec". **Chưa chốt:** lấy dữ liệu địa điểm bằng cách nào (§4).

## 2. Vì sao

- **Nếu làm:** người dùng có nơi muốn đi ngoài 6 điểm đến vẫn dùng được app.
- **Nếu không làm:** người muốn đi Phú Quốc hay Sa Pa dừng ngay ở bước đầu tiên.
- **Chỗ khó:** AI chỉ xếp lịch từ địa điểm có trong kho của máy chủ (ADR-E03, ADR-E04). Cho chọn nơi chưa có dữ liệu thì không tạo được lịch trình. Kho hiện có: Hà Nội 38, Đà Nẵng 59, Hội An 56, Đà Lạt 60, TP.HCM 59, Vũng Tàu 100 địa điểm, có phần bổ sung bằng tay.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | |
| **Ảnh hưởng cổng M1/M2/M3** | F-GD1-34 là Must của GĐ1. Mở rộng dữ liệu không nên làm lùi phần đã xong của 6 nơi |
| **Ảnh hưởng contract / cascade** | Danh sách ở §3.1. Cấp mã `CASC-E` khi phương án được chọn |
| **Ảnh hưởng Google Play** (Data safety, quyền mới, chính sách) | Không xin thêm quyền, không thu thêm dữ liệu cá nhân |

### 3.1 Hồ sơ phải sửa

| Hồ sơ | Hiện tại | Sau khi đổi |
|---|---|---|
| BRD, TR-ATP-02 | Chuẩn bị dữ liệu cho 6 điểm đến | Danh mục điểm đến toàn Việt Nam; 6 nơi là nhóm dữ liệu đầy đủ |
| BRD, BRULE-ATP-19 | Thiếu thời lượng thì không xếp vào lịch có giờ, hệ thống không tự ước tính | Chỉ đổi ở phương án A: được dùng bảng thời lượng theo loại, ghi "ước tính" |
| BRD v1.3 (bản nháp), FR-ATP2-13, FR-ATP2-70, BRULE-ATP2-64 | Một danh sách 6 nơi khác: Vũng Tàu, Hà Tiên, Nha Trang, TP.HCM, Đà Nẵng, Huế | Theo phiếu này trước khi ký |
| PRD-GD1, AC-F10.6 và R-05 | Chỉ chọn được trong 6 điểm đến lúc ra mắt | Chọn được điểm đến bất kỳ trong danh mục toàn Việt Nam |
| PRD-GD1 §5 | "ngoài 6 điểm đến lúc ra mắt" ngoài phạm vi | Bỏ vế này, giữ "ngoài Việt Nam" |
| PRD-GD1, F-GD1-34 (AC-F34.1, F34.4, F34.5) | Mỗi nơi trong 6 nơi tạo được ít nhất 1 phương án; từ 80% điểm tham quan có thời lượng | Giữ cho 6 nơi; đặt mức riêng cho các nơi còn lại |
| Backend PRD, AC-BE-14.1 | Trả đúng 6 bản ghi, `total = 6` | Trả danh mục có phân trang và tìm kiếm |
| Backend PRD, AC-BE-40.4 | `destinationId` ngoài 6 nơi thì 404 | Ngoài danh mục thì 404 |
| `trip-api.md` §2.1 | Query `limit`, `offset`; "chỉ 6 điểm đến lúc ra mắt" | Đề xuất thêm query `q`, `region` và các trường ở §3.2. 6 `id` cũ giữ nguyên |
| `place-api.md` §2.1 | `destinationId` là một trong 6 id | Một id trong danh mục |
| ADR-E04 | Nguồn và cách kiểm dữ liệu cho 6 nơi | Thêm cách nạp cho cả nước |
| Bộ 20 chuyến mẫu (AC-ATP-25) | Rải trên 6 điểm đến | Thêm chuyến tới nơi ngoài 6 nơi |
| Chặng giữa các điểm đến (FR-BE-29, 43, 44) | Bảng `intercity_leg` theo từng cặp điểm đến | Cần cách tính cho cặp bất kỳ; chưa tính được thì "chưa xác định" |

### 3.2 Trường đề xuất cho `Destination`

Đề xuất để Backend thẩm định, chưa phải contract.

| Trường | Kiểu | App dùng để |
|---|---|---|
| `provinceName` | string | Ghi dưới tên, vd "Phú Quốc, An Giang" (tên tỉnh từ 01/7/2025) |
| `region` | enum: `north`, `central`, `highlands`, `south` | Lọc theo vùng |
| `aliases` | string[] | Tìm theo tên tỉnh cũ và tên quen gọi, vd "Kiên Giang", "Sài Gòn" |
| `featured` | boolean | Danh sách gợi ý khi chưa gõ |
| `dataLevel` | enum: `full`, `basic` | Báo trước nơi có dữ liệu còn ít |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** (đề xuất) | Danh mục toàn Việt Nam. Địa điểm nạp tự động từ dữ liệu mở (OSM, ADR-E04). Thiếu thời lượng hoặc giá thì dùng bảng theo loại địa điểm, ghi "ước tính". 6 nơi hiện có giữ dữ liệu đã bổ sung tay. Nơi không đủ địa điểm thì báo trước khi tạo lịch | Chưa ước tính | Backend: nạp dữ liệu, bảng theo loại, tìm kiếm. App: Tìm nơi đến | Giờ mở cửa trong OSM thiếu nhiều: đo ở Hà Nội chỉ 12% nơi tham quan, 19% chỗ ăn uống, 5% nơi ở có giờ (ADR-E04); nơi nhỏ chưa đo. Phải đổi BRULE-ATP-19 đã ký |
| **B** | Mở dần: bổ sung tay từng đợt khoảng 24 nơi du lịch phổ biến. Nơi chưa có thì hiện "Sắp có" và không chọn được | Chưa ước tính | Nhập tay như 6 nơi đầu | Dữ liệu chắc hơn, nhưng chưa đúng yêu cầu "bất kỳ" và tốn công người |
| **C** | AI tự xếp lịch bằng kiến thức của mô hình khi kho chưa có nơi đó | Chưa ước tính | Ít nhất | Có thể bịa địa điểm, giờ, giá; trái ADR-E03. Không đề xuất |

Lý do đề xuất A: là phương án duy nhất đúng yêu cầu mà địa điểm vẫn có nguồn. Bản nháp BRD v1.3 cũng đã có bảng giá và thời lượng theo loại (BRULE-ATP2-69).

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | Để sau. Sang, 12/12/2026: đang làm mockup giao diện nên chưa xét phần dữ liệu; giao diện không giới hạn điểm đến |
| **Người quyết · ngày** | |
| **Delta hồ sơ** | Đã sửa: design spec (`MASTER.md` v1.4, SCR-APP-12, 42, 52). Chờ phương án: các dòng còn lại ở §3.1 |
| **Branch / PR** | `design/app-toan-bo-m1-m3`, chưa có PR |
| **Đã ghi DECISIONS** | Có, 12/12/2026 |
