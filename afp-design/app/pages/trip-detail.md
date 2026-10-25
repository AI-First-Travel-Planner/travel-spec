# Page: Chi tiết chuyến đi · `trip-detail`

| | |
|---|---|
| Feature | F-GD1-27 (Must · Must còn lại) · F-GD1-26 · F-GD1-14 · F-GD1-30 (Could) · F-GD1-33 (Should) · FL-15 |
| Mã BRD | BRULE-ATP-01, 36, 48 · R-03 · AC-F27.2, F27.3, F27.4 · AC-F14.8 · AC-F16.5 · AC-F33.3 |
| Vai trò | ND |
| Contract | ⏳ theo contract `trip-api.md` (chi tiết, xoá chuyến đi) |
| Export | `../exports/screens/trip-detail.*` — chưa có |

## Mục đích
Trang của một chuyến đi khi **chưa có lịch trình**: xem thông tin, sửa, xoá, đổi thứ tự điểm đến, bấm tạo lịch trình. Chuyến đi đã có lịch trình mở thẳng `itinerary` (menu ở đó dẫn về các hành động này).

## Layout
1. `AppBar`: tên các điểm đến · menu ⋮: "Sửa chuyến đi" · "Thứ tự điểm đến" (chỉ khi ≥2 điểm đến — AC-F33.3) · "Xoá chuyến đi".
2. Thẻ thông tin: điểm đến (theo thứ tự) · ngày đi – ngày về · "{N} ngày" · tổng ngân sách · các trường tuỳ chọn đã nhập (giờ đi, giờ về, số người, sở thích, phương tiện); trường trống hiện "Không nhập".
3. `TripStatusChip`.
4. Khối hành động theo trạng thái:

| Trạng thái | Khối hiển thị | Nút |
|---|---|---|
| Chưa có lịch trình | "Chưa có lịch trình. AI sẽ đề xuất tối đa 3 phương án cho chuyến đi này." | Chính: "Tạo lịch trình" |
| Chưa có lịch trình (sau lượt tạo lỗi / không có phương án) | MSG-PLAN-NONE hoặc MSG-PLAN-FAIL (xem `plan-generating`) | Chính: "Tạo lịch trình" · phụ: "Sửa chuyến đi" |
| Đang tạo | "Đang tạo phương án…" | "Xem tiến trình" → `plan-generating` |
| Có phương án chờ chọn | "Có {n} phương án đang chờ bạn chọn." | Chính: "Xem phương án" → `plan-compare` |

## Components Used
`AppBar` · `TripStatusChip` · `Button` · `Dialog` (phá huỷ) · `Snackbar` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton thẻ thông tin + khối hành động | — |
| Rỗng | Không áp dụng (chuyến đi luôn có trường bắt buộc). Chuyến đi đã bị xoá ở thiết bị khác: "Chuyến đi này không còn." | "Về danh sách" |
| Lỗi | ST-ERROR | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Thông tin chuyến đi | Như `trip-form` | Entity Chuyến đi | ⏳ | Trường tuỳ chọn: "Không nhập" |
| Trạng thái | Lifecycle PRD §9 | PRD §9 | ⏳ | "Chưa có lịch trình" |
| Số phương án chờ chọn | 1–3 | AC-F14.1 | ⏳ | — |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tạo lịch trình" | Số người trống ⇒ `people-count-prompt`; có ⇒ gửi yêu cầu → `plan-generating` |
| "Sửa chuyến đi" | → `trip-form` (chế độ sửa) |
| "Thứ tự điểm đến" | → `destination-order` |
| "Xoá chuyến đi" | Hộp thoại MSG-TRIP-DELETE → "Xoá" ⇒ xoá (kể cả khi đang tạo phương án) → `trip-list` + snackbar "Đã xoá chuyến đi."; "Huỷ" ⇒ không xoá (AC-F27.3) |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-TRIP-DELETE | Tiêu đề "Xoá chuyến đi?" · thân "Chuyến đi, lịch trình và các phương án chờ chọn của chuyến đi này sẽ bị xoá và không khôi phục được." · nút "Xoá" (phá huỷ) / "Huỷ" |
| — | "Đã xoá chuyến đi." · "Chuyến đi này không còn." |
| Lỗi xoá | "Chưa xoá được chuyến đi. Chuyến đi vẫn còn nguyên." + "Thử lại" |

## Quy tắc nghiệp vụ
BRULE-ATP-36 · lifecycle "Bất kỳ → Đã xoá" · AC-F16.5 (phương án chờ chọn giữ trên máy chủ tới khi chọn, tạo lại hoặc xoá chuyến đi) · R-03.

## Sự kiện / API (theo contract)
- Lấy chi tiết chuyến đi + trạng thái · xoá chuyến đi · yêu cầu tạo phương án.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → xoá chuyến đi, bấm "Xoá" → chuyến đi biến khỏi `trip-list` (AC-F27.3).
- ND → bấm "Huỷ" ở hộp thoại → chuyến đi còn nguyên.
- ND → rời so sánh phương án không chọn, mở lại chuyến đi → thấy "Có {n} phương án đang chờ bạn chọn" (AC-F16.5).
- ND chuyến 1 điểm đến → menu không có "Thứ tự điểm đến" (AC-F33.3).
