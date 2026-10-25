# Page: Thêm hoạt động · `activity-add`

| | |
|---|---|
| Feature | F-GD1-28 · FL-16 (Must · Must còn lại) |
| Mã BRD | BRULE-ATP-19, 35, 39 · R-01 · AC-F28.5, F28.7 |
| Vai trò | ND |
| Contract | ⏳ theo contract `place-api.md` (danh sách địa điểm của điểm đến) và `itinerary-api.md` (thêm hoạt động) — chưa có |
| Export | `../exports/screens/activity-add.*` — chưa có |

## Mục đích
Thêm hoạt động vào một ngày; địa điểm chỉ chọn từ **dữ liệu điểm đến** hoặc từ **"Gợi ý chưa xếp giờ"** (AC-F28.7).

## Layout
1. `AppBar` "Thêm hoạt động · Ngày {n}".
2. Ô tìm theo tên địa điểm.
3. Bộ lọc chip: Tất cả · Tham quan · Ăn uống · Lưu trú (loại địa điểm theo entity Địa điểm).
4. Nhóm "Gợi ý chưa xếp giờ của chuyến đi" (nếu có) ở đầu.
5. Danh sách địa điểm của điểm đến ứng với ngày đó (điểm đến khác của chuyến đi: chuyển bằng chip điểm đến). Mỗi dòng: tên · loại · thời lượng hoặc "Chưa có thời lượng" · giờ mở cửa hoặc "Chưa có giờ mở cửa".
6. Chạm một dòng → sheet nhập giờ:
   - Địa điểm **có** thời lượng: "Giờ bắt đầu" (giờ kết thúc gợi ý = bắt đầu + thời lượng, người dùng sửa được) → "Thêm".
   - Địa điểm **thiếu** thời lượng: như `activity-edit` biến thể B (bắt buộc nhập thời lượng).

Không có ô nhập địa điểm tự do (địa điểm ngoài dữ liệu không được dùng — R-01, AC-F28.7).

## Components Used
`AppBar` · ô tìm · `ChipGroup` · danh sách · `BottomSheet` · `TimeField` · `Button` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton danh sách | — |
| Rỗng | Tìm không thấy: "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." | Xoá ô tìm |
| Lỗi | ST-ERROR | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Địa điểm | Thuộc dữ liệu điểm đến của chuyến đi | AC-F28.7 · R-01 | ⏳ | — |
| Thời lượng | Từ nguồn dữ liệu (có thể là "nhập tay" của đội dự án — AC-F34.5) | BRULE-ATP-19 | ⏳ | "Chưa có thời lượng" ⇒ bắt buộc người dùng nhập |
| Giờ mở cửa | | BRULE-ATP-13 | ⏳ | "Chưa có giờ mở cửa" |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Chọn địa điểm + nhập giờ + "Thêm" | Thêm hoạt động có giờ → quay lại `itinerary-edit`; cảnh báo chồng giờ / ngoài giờ mở cửa nếu có (không chặn) |
| Bắt đầu sau kết thúc | Chặn (như `activity-edit`) |
| Quay lại | Không thêm gì |

## Thông điệp (nguyên văn)
"Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." · lỗi giờ / thời lượng như `activity-edit`.

## Quy tắc nghiệp vụ
AC-F28.7 · R-01 · BRULE-ATP-19, 39 · BRULE-ATP-35.

## Sự kiện / API (theo contract)
- Lấy địa điểm của điểm đến (lọc theo loại, tìm theo tên, phân trang) · thêm hoạt động (kèm phiên bản lịch trình).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → thêm hoạt động → chỉ chọn được địa điểm trong dữ liệu điểm đến hoặc gợi ý chưa xếp giờ (AC-F28.7).
- ND → chọn địa điểm thiếu thời lượng → phải nhập thời lượng mới thêm được (AC-F28.5).
