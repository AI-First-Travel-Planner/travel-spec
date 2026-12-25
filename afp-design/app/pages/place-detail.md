# Page: Chi tiết địa điểm / lựa chọn · `place-detail`

| | |
|---|---|
| Feature | F-GD1-21 (Must) · F-GD1-22, 23 (Should · Hoàn thiện App) · F-GD1-25 (Could · Hoàn thiện) · F-GD1-18, 19 · FL-10, FL-11, FL-12, FL-14, FL-30 |
| Mã BRD | FR-ATP-22, 23, 24, 27 · BRULE-ATP-13, 14, 19, 28 · NFR-ATP-05 · AC-F22.2 · AC-F23.2 · AC-F25.1–F25.3 · AC-F18.2 · AC-F19.1 |
| Vai trò | ND |
| Contract | ⏳ theo contract `place-api.md` (chưa có) — chi tiết địa điểm |
| Export | `../exports/screens/place-detail.*` — chưa có |

## Mục đích
Xem thông tin một địa điểm (tham quan, lưu trú, ăn uống) trong phương án / lịch trình, với trường thiếu ghi rõ và liên kết tới trang nhà cung cấp.

## Layout
`BottomSheet` cao (kéo lên toàn màn):
1. Tên địa điểm · loại (Tham quan / Lưu trú / Ăn uống) · điểm đến.
2. Bảng thông tin (chỉ trường áp cho loại):

| Trường | Tham quan | Lưu trú | Ăn uống |
|---|---|---|---|
| Giờ mở cửa | ✔ | — | ✔ |
| Thời lượng tham quan | ✔ | — | — |
| Chi phí ước tính (vé / phòng mỗi đêm / mỗi người) | ✔ | ✔ | ✔ |
| Món | — | — | ✔ |
| Đánh giá (điểm + số lượt) | ✔ | ✔ | ✔ |
| Vị trí (địa chỉ / toạ độ) | ✔ | ✔ | ✔ |
| Khoảng cách | — | ✔ | — |

   Mỗi giá trị từ nguồn ngoài có `EstimateTag` / `SourceNote`.
3. Trong phương án / lịch trình: "Lựa chọn {k} trong {n}" và "tính theo lựa chọn 1" nếu là lựa chọn 1 (lưu trú, ăn uống).
4. `ExternalLinkRow` "Xem trên trang nhà cung cấp" + chữ phụ "Ứng dụng không đặt chỗ hay thanh toán." — **chỉ khi** có đường dẫn (AC-F25.3).

## Components Used
`BottomSheet` · `MissingDataLabel` · `EstimateTag` + `SourceNote` · `ExternalLinkRow` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton bảng thông tin | — |
| Rỗng | Không áp dụng | — |
| Lỗi | ST-ERROR trong sheet | "Thử lại" |
| Mất mạng | ST-OFFLINE trong sheet | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Giờ mở cửa | | BRULE-ATP-13 | ⏳ | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" |
| Thời lượng | Từ nguồn (có thể "nhập tay" hoặc "ước tính theo loại địa điểm" — AC-F34.5, hiện nguồn) | BRULE-ATP-19 | ⏳ | "Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ" |
| Chi phí ước tính | VND số nguyên | AC-F23.2 | ⏳ | "chưa xác định" (DQ-02); **không** hiện `0 đ` |
| Món, đánh giá, vị trí, khoảng cách | | AC-F22.2 | ⏳ | "chưa xác định" (DQ-02) |
| Đường dẫn nhà cung cấp | Liên kết tĩnh đi kèm dữ liệu địa điểm | AC-F25.1, F25.3 | ⏳ | Ẩn liên kết |
| Nguồn, thời điểm cập nhật | | NFR-ATP-05 | ⏳ | Chỉ hiện nguồn |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Xem trên trang nhà cung cấp" | Mở trình duyệt ngoài; app không ghi lượt bấm, không gắn tham số affiliate (AC-F25.2) |
| Vuốt đóng | Về màn trước |

## Thông điệp (nguyên văn)
"Xem trên trang nhà cung cấp" · "Ứng dụng không đặt chỗ hay thanh toán." · nhãn thiếu ở Data Bindings.

## Quy tắc nghiệp vụ
BRULE-ATP-14 · BRULE-ATP-19 · BRULE-ATP-28 · AC-F25.2 (không affiliate, không theo dõi) · PRD §5 (không đặt dịch vụ, thanh toán).

## Sự kiện / API (theo contract)
- Lấy chi tiết địa điểm (hoặc dùng dữ liệu đã có trong phương án / lịch trình).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → mở lựa chọn lưu trú thiếu đánh giá → thấy "chưa xác định" ở đánh giá (AC-F22.2).
- ND → lựa chọn ăn uống thiếu giá → thấy "chưa xác định", không thấy 0 (AC-F23.2).
- ND → bấm "Xem trên trang nhà cung cấp" → trình duyệt mở trang nhà cung cấp (AC-F25.1).
- ND → địa điểm không có đường dẫn → không thấy liên kết (AC-F25.3).
