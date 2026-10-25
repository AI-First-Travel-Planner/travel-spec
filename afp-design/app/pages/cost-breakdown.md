# Page: Chi phí ước tính · `cost-breakdown`

| | |
|---|---|
| Feature | F-GD1-24 · FL-13 (Must · Luồng AI) `[AT-RISK — INT-02]` · F-GD1-13 · F-GD1-22, 23 (lựa chọn 1) |
| Mã BRD | FR-ATP-25 · BRULE-ATP-02, 05, 11, 14, 37, 38, 46, 47 · NFR-ATP-05 · AC-F24.1–F24.9 · AC-F13.1 · AC-F22.4 · AC-F23.4 · AC-F28.8 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — ước tính chi phí của phương án / lịch trình |
| Export | `../exports/screens/cost-breakdown.*` — chưa có |

## Mục đích
Hiện chi phí ước tính theo nhóm của một phương án (trước khi chọn) hoặc lịch trình (sau khi chọn): tổng đã biết, từng nhóm, dự phòng 10%, phần vượt ngân sách, khoản "chưa gồm", nhãn, nguồn.

> App **chỉ hiển thị** số máy chủ tính; không tự cộng, không tự làm tròn (công thức BRULE-ATP-46, 47 ở Backend).

## Layout
1. `AppBar` "Chi phí ước tính" · phụ đề "Phương án {thứ hạng}" hoặc "Lịch trình".
2. Khối tổng:
   - "Tổng chi phí ước tính" · số tiền (`type.money`) · `EstimateTag`.
   - "Ngân sách: {số tiền}" · "Trong ngân sách" **hoặc** "Vượt ngân sách {số tiền vượt}" (icon cảnh báo, chữ `color.warning`) (AC-F24.3).
   - Nếu có khoản thiếu: nhãn "ước tính chưa đủ" + dòng "chưa gồm: {khoản 1}, {khoản 2}" (AC-F24.1).
   - Nếu thiếu số người: "tạm tính 1 người" + nút "Nhập số người" → `trip-form` (sửa) (AC-F24.4, F13.1).
3. `CostBreakdownTable` — mỗi nhóm một dòng, chỉ nhóm **có dữ liệu** hoặc nhóm "chưa gồm":

| Nhóm | Nội dung dòng | Ghi chú hiển thị |
|---|---|---|
| Di chuyển | Số tiền | Nội thành tính theo xe (AC-F24.7) |
| Lưu trú | Số tiền | "tính theo lựa chọn 1" · công thức ngắn: "{số phòng} phòng × {số đêm} đêm" (AC-F22.4, F24.7) |
| Ăn uống | Số tiền | "tính theo lựa chọn 1" · "{số người} người × 3 bữa/ngày" (AC-F23.4, F24.7) |
| Vé tham quan | Số tiền | "{số người} người" |
| Gửi xe | Số tiền | Chỉ khi phương án dùng xe máy / ô tô cá nhân; không thì **không có dòng** và không tính "chưa gồm" (AC-F24.9) |
| Dự phòng | Số tiền | "10% các khoản đã biết, làm tròn lên 1.000 đ" (AC-F24.2, F24.6) |

   Nhóm thiếu giá: dòng hiện tên nhóm + "chưa gồm" thay cho số tiền (không hiện `0 đ`).
4. Mỗi dòng mở rộng được: chi tiết khoản (nếu contract có) + `SourceNote` "Nguồn: {nguồn} · cập nhật {dd/MM/yyyy}".
5. Chân: MSG-ESTIMATE.

## Components Used
`AppBar` · `CostSummary` · `CostBreakdownTable` · `MissingDataLabel` · `EstimateTag` + `SourceNote` · `Button` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton khối tổng + 6 dòng | — |
| Rỗng | Không khoản nào có giá: tổng "chưa xác định" + "ước tính chưa đủ" + "chưa gồm: …" mọi nhóm | — |
| Lỗi | ST-ERROR | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Tổng đã biết | VND số nguyên | AC-F24.1, F24.5 | ⏳ | "chưa xác định" |
| Từng nhóm | VND số nguyên hoặc thiếu | AC-F24.7 | ⏳ | "chưa gồm" |
| Dự phòng | 10% tổng đã biết, tròn lên 1.000 | BRULE-ATP-38, 47 | ⏳ | Ẩn khi tổng đã biết không có |
| Số tiền vượt | | BRULE-ATP-11 | ⏳ | "Trong ngân sách" |
| Danh sách chưa gồm, nhãn chưa đủ | | BRULE-ATP-37 | ⏳ | Ẩn |
| Cờ tạm tính số người | | AC-F24.4 | ⏳ | Ẩn |
| Nguồn, thời điểm cập nhật | | BRULE-ATP-14 · NFR-ATP-05 | ⏳ | Không có thời điểm ⇒ chỉ hiện nguồn |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Mở rộng dòng | Hiện chi tiết + nguồn |
| "Nhập số người" | → `trip-form` (sửa); sau khi lưu, chi phí tính lại (AC-F28.8) |
| Quay lại | Màn trước |

## Thông điệp (nguyên văn)
"Tổng chi phí ước tính" · "Trong ngân sách" · "Vượt ngân sách {số tiền}" · "ước tính chưa đủ" · "chưa gồm: {khoản}" · "tạm tính 1 người" · "tính theo lựa chọn 1" · "10% các khoản đã biết, làm tròn lên 1.000 đ" · MSG-ESTIMATE.

## Quy tắc nghiệp vụ
BRULE-ATP-02, 11, 14, 37, 38, 46, 47 · BRULE-ATP-05.

## Sự kiện / API (theo contract)
- Lấy ước tính chi phí (cùng dữ liệu phương án / lịch trình).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → phương án có vé chưa có giá → tổng chỉ gồm khoản có giá, thấy "chưa gồm: vé tham quan" và "ước tính chưa đủ" (AC-F24.1).
- ND → 3 người, 3 ngày, phòng 600.000 đ/đêm → dòng Lưu trú 2.400.000 đ, ghi "2 phòng × 2 đêm" (AC-F24.8).
- ND → tổng vượt → thấy "Vượt ngân sách {số tiền}" (AC-F24.3).
- ND → phương án không dùng xe cá nhân → không có dòng Gửi xe (AC-F24.9).
