# Page: Chuyến đi của tôi · `trip-list`

| | |
|---|---|
| Feature | F-GD1-27 (Must · Must còn lại) · F-GD1-26 (Must · Luồng AI) · F-GD1-14 (trạng thái "Đang tạo") · F-GD1-02 (banner) · FL-15 |
| Mã BRD | BRULE-ATP-09, 36 · R-03 · AC-F27.1 · AC-F26.2, F26.3, F26.4, F26.5 · AC-F14.8 · AC-F07.2 |
| Vai trò | ND |
| Contract | ⏳ theo contract `trip-api.md` (chưa có) — danh sách chuyến đi (phân trang, `_conventions.md` §3) |
| Export | `../exports/screens/trip-list.*` — chưa có |

## Mục đích
Màn chính sau đăng nhập: mọi chuyến đi của người dùng, trạng thái từng chuyến, điểm vào tạo chuyến đi mới.

## Layout
1. Thanh trên: tiêu đề "Chuyến đi của tôi".
2. `VerifyEmailBanner` (chỉ tài khoản email chưa xác minh — xem `auth-verify-email`).
3. Danh sách `TripCard`, mới tạo trước (thứ tự sắp: theo contract). Kéo xuống để làm mới.
4. Nút nổi / nút chính đáy "Tạo chuyến đi".
5. `BottomNav`: **Chuyến đi** (đang chọn) · Tài khoản.

**`TripCard`** gồm:
- Dòng 1: tên các điểm đến theo thứ tự, nối bằng " · " (vd "Đà Nẵng · Hội An"). Chuyến đi không có trường tên riêng.
- Dòng 2: "{ngày đi} – {ngày về} · {N} ngày".
- Dòng 3: "Ngân sách {số tiền}".
- `TripStatusChip` (bảng dưới).

| Trạng thái chuyến đi (lifecycle PRD §9) | Chip | Bấm thẻ → |
|---|---|---|
| Chưa có lịch trình | "Chưa có lịch trình" | `trip-detail` |
| Đang tạo phương án | "Đang tạo" (AC-F14.8) | `plan-generating` |
| Có phương án chờ chọn (chưa có lịch trình) | "Chờ chọn phương án" | `plan-compare` |
| Có lịch trình | "Có lịch trình" | `itinerary` |
| Có lịch trình lệch thông tin | "Lịch trình chưa khớp" (icon cảnh báo) | `itinerary` |
| Có lịch trình + có phương án mới chờ chọn (tạo lại) | "Có lịch trình" + chấm "Có phương án mới" | `itinerary` (banner dẫn tới so sánh) |

## Components Used
`BottomNav` · `TripCard` · `TripStatusChip` · `VerifyEmailBanner` · `Button` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton 3 thẻ | — |
| Rỗng | "Bạn chưa có chuyến đi nào. Tạo chuyến đi đầu tiên để AI đề xuất lịch trình." | Nút "Tạo chuyến đi" |
| Lỗi | ST-ERROR: "Không tải được danh sách chuyến đi." + mã tham chiếu | "Thử lại" |
| Mất mạng | ST-OFFLINE (MSG-NET), không hiện danh sách cũ (MASTER P6) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Điểm đến | 1–5 điểm đến, có thứ tự | Entity Chuyến đi (PRD §9) | ⏳ | — (bắt buộc) |
| Ngày đi, ngày về, số ngày | `dd/MM/yyyy`; số ngày lịch tính cả hai đầu | BRULE-ATP-03 | ⏳ | — |
| Ngân sách | VND số nguyên | BRULE-ATP-02 | ⏳ | — |
| Trạng thái | Theo lifecycle Chuyến đi | PRD §9 | ⏳ | Coi như "Chưa có lịch trình" |
| Danh sách | Chỉ chuyến đi của tài khoản đang đăng nhập, mọi thiết bị | R-03 · AC-F26.4 | ⏳ | Rỗng |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tạo chuyến đi" | → `trip-form` (chế độ tạo). Hồ sơ trống không chặn (AC-F07.2) |
| Bấm `TripCard` | Theo bảng trạng thái |
| Kéo làm mới | Tải lại danh sách và trạng thái (DQ-19) |
| `BottomNav` "Tài khoản" | → `settings` |

## Thông điệp (nguyên văn)
Ở States. Thêm khi xoá chuyến đi xong (từ `trip-detail`): snackbar "Đã xoá chuyến đi."

## Quy tắc nghiệp vụ
BRULE-ATP-36 (lưu tới khi người dùng xoá; đăng nhập lại trên bất kỳ thiết bị nào vẫn mở được) · BRULE-ATP-09 (máy chủ là nguồn, không đồng bộ offline) · R-03.

## Sự kiện / API (theo contract)
- Lấy danh sách chuyến đi của tài khoản (phân trang) gồm trạng thái lifecycle.

## AC hiển thị (WHO → ACTION → RESULT)
- ND có 2 chuyến đi → mở app → thấy 2 thẻ (AC-F27.1, F26.2).
- ND → đăng nhập cùng tài khoản trên thiết bị B → thấy cùng chuyến đi (AC-F26.4).
- ND → rời `plan-generating` khi đang tạo → thẻ hiện "Đang tạo" (AC-F14.8).
- ND A → không bao giờ thấy chuyến đi của ND B (AC-F26.5).
