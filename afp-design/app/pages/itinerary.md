# Page: Lịch trình đã lưu · `itinerary`

| | |
|---|---|
| Feature | F-GD1-26 (Must · Luồng AI) · F-GD1-27 · F-GD1-18 → 24 (hiển thị) · F-GD1-29 (Could) · F-GD1-30 (Could · Hoàn thiện) · F-GD1-17 (vi phạm giữ sau khi chọn) · FL-15, FL-16, FL-20 |
| Mã BRD | FR-ATP-34 · BRULE-ATP-01, 09, 15, 18, 36, 48 · AC-F26.1–F26.5 · AC-F27.4 · AC-F28.8 · AC-F30.1–F30.3 · AC-F33.5 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — lịch trình của chuyến đi; yêu cầu tạo lại |
| Export | `../exports/screens/itinerary.*` — chưa có |

## Mục đích
Mở lại lịch trình đã lưu trên mọi thiết bị; xem theo ngày, chuyển sang bản đồ và chi phí; vào chế độ sửa; tạo lại.

## Layout
1. `AppBar`: tên điểm đến · ngày · menu ⋮: "Sửa thông tin chuyến đi" · "Thứ tự điểm đến" (≥2 điểm đến) · "Tạo lại lịch trình" (F-GD1-30; ẩn nếu lùi GĐ — DQ-14) · "Xoá chuyến đi".
2. Tab cấp màn: **Lịch trình** (mặc định) · **Bản đồ** (`itinerary-map`).
3. Banner (theo thứ tự ưu tiên, có thể chồng):
   - Lịch trình lệch thông tin (AC-F27.4, F33.5): warning MSG-IT-MISMATCH + nút "Tạo lại lịch trình".
   - Có phương án mới chờ chọn (sau tạo lại): info "Có {n} phương án mới đang chờ bạn chọn. Lịch trình hiện tại vẫn được giữ." + nút "Xem phương án" → `plan-compare`.
   - Đang tạo lại: info "Đang tạo phương án mới…" + "Xem tiến trình".
4. `CostSummary` gọn (tổng ước tính · trong ngân sách / vượt · "ước tính chưa đủ") + liên kết "Xem chi phí" → `cost-breakdown`.
5. `DayTabs` + nội dung ngày: **như `plan-detail`** (dòng thời gian, chặng, Gợi ý chưa xếp giờ, ăn uống, lưu trú). Thêm:
   - `ActivityRow` cố định: icon ghim + chữ "Cố định" (F-GD1-29).
   - Hoạt động vi phạm từ phương án thay thế đã chọn: giữ cảnh báo vi phạm (lifecycle PRD §9).
   - Cảnh báo chồng giờ / ngoài giờ mở cửa do sửa tay: như `itinerary-edit`.
6. Nút nổi "Sửa" → `itinerary-edit`.

## Components Used
`AppBar` · tab · `Banner` · `CostSummary` · `DayTabs` · `ActivityRow` · `LegRow` · `UnscheduledList` · `OptionList` · `MissingDataLabel` · `EstimateTag` · `Button` · `Dialog` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton tóm tắt + dòng thời gian | — |
| Rỗng | Ngày không còn hoạt động nào sau khi người dùng xoá: "Ngày này chưa có hoạt động." | "Thêm hoạt động" → `activity-add` |
| Lỗi | ST-ERROR: "Không mở được lịch trình." | "Thử lại" |
| Mất mạng | ST-OFFLINE (không có bản xem offline ở GĐ1) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Lịch trình | = phương án đã chọn: ngày, hoạt động, gợi ý chưa xếp giờ, chặng, chi phí | Entity Lịch trình (PRD §9) | ⏳ | Trạng thái Rỗng / Lỗi |
| Cờ cố định, cờ đã sửa tay | Trên từng hoạt động | Entity Hoạt động | ⏳ | Không hiện |
| Cờ lệch thông tin | Chuyến đi đổi ngày / điểm đến / thứ tự sau khi có lịch trình | BRULE-ATP-48 | ⏳ | Không banner |
| Phương án mới chờ chọn | Số lượng | Lifecycle §9 | ⏳ | Không banner |
| Chi phí | Đã tính lại sau sửa tay, đổi ngân sách / số người | AC-F28.8 | ⏳ | |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Sửa" | → `itinerary-edit` |
| Tab "Bản đồ" | → `itinerary-map` |
| "Xem chi phí" | → `cost-breakdown` (lịch trình) |
| Chạm hoạt động / lựa chọn | → `place-detail` |
| "Tạo lại lịch trình" | Hộp thoại MSG-REGEN → "Tạo lại" ⇒ (số người trống ⇒ `people-count-prompt`) → `plan-generating` (chế độ tạo lại); lịch trình hiện có giữ nguyên tới khi chọn (AC-F30.1, F30.2) |
| "Sửa thông tin chuyến đi" | → `trip-form` (sửa) |
| "Thứ tự điểm đến" | → `destination-order` |
| "Xoá chuyến đi" | Như `trip-detail` |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-IT-MISMATCH | "Lịch trình này chưa khớp thông tin chuyến đi mới (ngày, điểm đến hoặc thứ tự). Lịch trình được giữ nguyên; bạn có thể tạo lại." |
| MSG-REGEN | Tiêu đề "Tạo lại lịch trình?" · thân "Hoạt động bạn đã sửa tay hoặc đánh dấu cố định được giữ nguyên; phần còn lại được AI tạo lại. Lịch trình hiện tại chỉ bị thay khi bạn chọn một phương án mới." · nút "Tạo lại" / "Huỷ" |
| Tạo lại thất bại | Banner: "Chưa tạo lại được lịch trình. Lịch trình hiện tại vẫn giữ nguyên." (AC-F30.3) |
| — | "Không mở được lịch trình." · "Ngày này chưa có hoạt động." |

## Quy tắc nghiệp vụ
BRULE-ATP-01 · BRULE-ATP-09, 36 (mọi thiết bị, máy chủ là nguồn) · BRULE-ATP-15 · BRULE-ATP-18 · BRULE-ATP-48 · R-03.

## Sự kiện / API (theo contract)
- Lấy lịch trình của chuyến đi (kèm phiên bản) · yêu cầu tạo lại (idempotency).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → chọn phương án 2 trong 3, đóng app, mở lại → thấy lịch trình = phương án 2 (AC-F26.1, F26.2).
- ND → đăng xuất, đăng nhập lại / đăng nhập trên thiết bị B → mở được lịch trình (AC-F26.3, F26.4).
- ND → đổi ngày đi trong `trip-form` → quay lại thấy MSG-IT-MISMATCH, hoạt động không đổi (AC-F27.4).
- ND → đổi ngân sách → tổng chi phí và số tiền vượt cập nhật, hoạt động không đổi (AC-F28.8).
- ND → tạo lại thất bại → lịch trình cũ còn, thấy thông báo (AC-F30.3).
