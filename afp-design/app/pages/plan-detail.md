# Page: Chi tiết phương án · `plan-detail`

| | |
|---|---|
| Feature | F-GD1-16 (Must · Luồng AI) · F-GD1-17 · F-GD1-18 · F-GD1-19 · F-GD1-20 · F-GD1-21 · F-GD1-22, 23 (Should · Hoàn thiện App) · F-GD1-24 · F-GD1-26 · F-GD1-40 · FL-07 → FL-14 |
| Mã BRD | BRULE-ATP-03, 04, 13, 18, 19, 28, 32, 33, 37, 39, 45 · AC-F14.2, F14.7, F14.9 · AC-F16.2–F16.4 · AC-F17.3 · AC-F18.2 · AC-F19.1 · AC-F20.1–F20.4 · AC-F21.1 · AC-F22.1–F22.4 · AC-F23.1–F23.4 · AC-F24.x · AC-F40.1 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — chi tiết một phương án chờ chọn, chọn phương án |
| Export | `../exports/screens/plan-detail.*` — chưa có |

## Mục đích
Xem đầy đủ một phương án trước khi chọn: các ngày, hoạt động có giờ, chặng, gợi ý chưa xếp giờ, lựa chọn lưu trú và ăn uống, chi phí ước tính, vi phạm (nếu là phương án thay thế).

## Layout
Cùng bố cục nội dung với `itinerary` (chế độ xem) để người dùng thấy đúng cái sẽ được lưu; khác ở thanh hành động.

1. `AppBar`: "Phương án {thứ hạng}" · menu ⋮: "Báo phương án không phù hợp".
2. Thẻ tóm tắt: `CostSummary` (như `PlanCard`) · nút "Xem chi phí" → `cost-breakdown`.
3. Phương án thay thế: `Banner` warning "Phương án thay thế — có {k} vi phạm" + `ViolationList` đầy đủ (hoạt động · loại vi phạm · ngày, giờ).
4. `DayTabs`: "Ngày 1 · T7 01/12 · Đà Nẵng" … (điểm đến của từng ngày do hệ thống chia — BRULE-ATP-44).
5. Nội dung một ngày (cuộn):
   - Dòng thời gian: `ActivityRow` (giờ bắt đầu – giờ kết thúc · tên địa điểm · loại · thời lượng · cảnh báo nếu có) xen `LegRow` (phương tiện · thời gian · khoảng cách · chi phí; trường thiếu "chưa xác định"; `EstimateTag`/nguồn).
   - Ngày không có hoạt động có giờ (ngày di chuyển liên tỉnh, hoặc ngày 1 tạo sau 20:00, sau 21:00 khi máy chủ bật lịch trải cả ngày — AC-F14.7, F14.9): câu "Ngày di chuyển liên tỉnh." hoặc "Ngày này chỉ có gợi ý chưa xếp giờ." theo cờ của contract.
   - Mục gập "Gợi ý chưa xếp giờ ({n})": `UnscheduledList` — tên địa điểm + câu "Chưa có thời lượng tham quan nên chưa xếp vào lịch." (AC-F19.1).
   - Mục "Ăn uống trong ngày": `OptionList` 1–3 lựa chọn (món · chi phí ước tính · đánh giá · vị trí); lựa chọn 1 gắn "tính theo lựa chọn 1" (AC-F23.1, F23.4).
   - Mục "Lưu trú tại {điểm đến}" (ở ngày đầu tiên của mỗi điểm đến): `OptionList` 1–3 lựa chọn (chi phí ước tính · vị trí · đánh giá · khoảng cách); lựa chọn 1 gắn "tính theo lựa chọn 1" (AC-F22.1, F22.4).
   - Bố trí lưu trú / ăn uống so với dòng thời gian: Chờ quyết (DQ-08).
6. Thanh hành động cố định đáy: nút chính "Chọn phương án này".

`ActivityRow` cảnh báo:
- Thiếu giờ mở cửa: icon cảnh báo + "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" (AC-F18.2).
- Vi phạm (chỉ phương án thay thế): icon + "Ngoài giờ mở cửa ({giờ mở cửa})" hoặc "Trùng giờ với {tên hoạt động}".

## Components Used
`AppBar` · `CostSummary` · `Banner` · `ViolationList` · `DayTabs` · `ActivityRow` · `LegRow` · `UnscheduledList` · `OptionList` · `MissingDataLabel` · `EstimateTag` + `SourceNote` · `Button` · `Dialog` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton tóm tắt + dòng thời gian | — |
| Rỗng | Phương án không còn (đã chọn ở thiết bị khác / chuyến đi đã đổi): "Phương án này không còn." | "Về chuyến đi" |
| Lỗi | ST-ERROR · lỗi chọn như `plan-compare` | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Ngày | Đúng số ngày lịch; ngày, thứ, điểm đến | BRULE-ATP-03, 44 · AC-F14.2 | ⏳ | — |
| Hoạt động có giờ | Giờ bắt đầu, kết thúc (giờ địa phương), địa điểm, loại, thời lượng (từ nguồn) | BRULE-ATP-04, 19 · AC-F19.2 | ⏳ | — (hoạt động có giờ luôn đủ) |
| Giờ mở cửa | Có hoặc thiếu | BRULE-ATP-13 | ⏳ | Cảnh báo thiếu giờ mở cửa |
| Chặng | Phương tiện (1, thuộc BRULE-ATP-32), thời gian, khoảng cách, chi phí, nguồn | AC-F20.1–F20.4 | ⏳ | Từng trường: "chưa xác định" |
| Gợi ý chưa xếp giờ | Địa điểm thiếu thời lượng | BRULE-ATP-39 | ⏳ | Ẩn mục khi rỗng |
| Ăn uống | 0–3 lựa chọn/ngày: món, chi phí, đánh giá, vị trí | BRULE-ATP-28 · AC-F23.x | ⏳ | Trường: "chưa xác định" (DQ-02); không hiện `0 đ`. Ít hơn 3 ⇒ chỉ hiện số có |
| Lưu trú | 0–3 lựa chọn/điểm đến: chi phí, vị trí, đánh giá, khoảng cách | AC-F22.x | ⏳ | Trường: "chưa xác định" (DQ-02). Ít hơn 3 ⇒ chỉ hiện số có |
| Đánh giá | Điểm + số lượt, có nguồn | NFR-ATP-05 | ⏳ | "chưa xác định" |
| Vi phạm | (hoạt động, loại) | AC-F17.3 | ⏳ | Ẩn |
| Chi phí | Như `plan-compare` | AC-F24.x | ⏳ | |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Chọn phương án này" | Như `plan-compare` (MSG-SELECT / MSG-SELECT-REPLACE) → `itinerary` |
| "Xem chi phí" | → `cost-breakdown` (phương án) |
| Chạm một lựa chọn / hoạt động | → `place-detail` |
| Menu "Báo phương án không phù hợp" | → `plan-report` (vị trí thêm, ngoài vị trí bắt buộc ở `plan-compare`) |
| Quay lại | → `plan-compare`, không lưu gì (AC-F16.5) |

## Thông điệp (nguyên văn)
Ở Layout. Thêm "Phương án này không còn."

## Quy tắc nghiệp vụ
BRULE-ATP-19 (không ước tính thời lượng) · BRULE-ATP-33 · BRULE-ATP-37 · BRULE-ATP-28 · BRULE-ATP-45 (khung giờ) · BRULE-ATP-18.

## Sự kiện / API (theo contract)
- Lấy chi tiết phương án · chọn phương án.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → mở chi tiết → thấy đúng số ngày lịch; mọi giờ là giờ địa phương (AC-F14.2).
- ND → địa điểm thiếu thời lượng → nằm trong "Gợi ý chưa xếp giờ", không có trong dòng thời gian (AC-F19.1).
- ND → chặng thiếu khoảng cách → trường ghi "chưa xác định" (AC-F20.2).
- ND → lựa chọn ăn uống thiếu giá → thấy "chưa xác định", không thấy "0 đ" (AC-F23.2).
- ND → lưu trú có 3 lựa chọn → lựa chọn 1 ghi "tính theo lựa chọn 1" (AC-F22.4).
