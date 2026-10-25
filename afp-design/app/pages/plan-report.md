# Page: Báo phương án không phù hợp · `plan-report`

| | |
|---|---|
| Feature | F-GD1-40 · FL-07, FL-34 (Must · Must còn lại) `[AT-RISK — INT-01]` — chưa vào BRD (DECISIONS 24/10/2026) |
| Mã BRD | TR-ATP-01 · BRULE-ATP-01 · AC-F40.1, F40.2, F40.3 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — gửi báo cáo phương án |
| Export | `../exports/screens/plan-report.*` — chưa có |

## Mục đích
Người dùng báo một phương án do AI tạo là không phù hợp ngay trên màn so sánh; báo cáo lưu về máy chủ kèm chuyến đi và phương án để đội dự án xem lại (điều kiện xét duyệt nội dung AI của Google Play).

## Layout
`BottomSheet`:
1. Tiêu đề "Báo phương án không phù hợp".
2. Câu: "Báo cáo giúp chúng tôi cải thiện đề xuất của AI. Lịch trình và phương án của bạn không bị thay đổi."
3. Ô "Lý do (không bắt buộc)" — `TextField` nhiều dòng; dạng chữ tự do hay danh mục, độ dài tối đa: Chờ quyết (DQ-16).
4. Nút chính "Gửi báo cáo" · nút text "Huỷ".

## Components Used
`BottomSheet` · `TextField` · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Gửi báo cáo" đang xử lý | — |
| Rỗng | Ô lý do trống — vẫn gửi được | — |
| Lỗi | Trong sheet: "Chưa gửi được báo cáo. Vui lòng thử lại." | "Thử lại" |
| Mất mạng | Trong sheet: MSG-NET; không lưu để gửi sau (MASTER P6) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Phương án, chuyến đi | Gắn tự động | AC-F40.1 | ⏳ | — |
| Lý do | Tuỳ chọn | PRD §7.10 F-GD1-40 | ⏳ | Gửi không lý do |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Gửi báo cáo" | Lưu báo cáo → đóng sheet, snackbar "Cảm ơn bạn đã báo. Phương án và lịch trình của bạn không thay đổi."; nút trên thẻ thành "Đã báo" (vô hiệu) (AC-F40.1, F40.2) |
| Gửi lại cùng phương án (từ thiết bị khác) | Máy chủ không tạo báo cáo trùng; app hiện như đã gửi thành công (AC-F40.3) |
| "Huỷ" / vuốt đóng | Không gửi |

## Thông điệp (nguyên văn)
Ở Layout và States; snackbar "Cảm ơn bạn đã báo. Phương án và lịch trình của bạn không thay đổi."

## Quy tắc nghiệp vụ
BRULE-ATP-01 (báo không đổi phương án, lịch trình) · AC-F40.3 (không trùng). Chỉ áp cho **phương án** (đang chờ chọn); lịch trình đã lưu không có nút này (AC-F40.1 "đang xem phương án").

## Sự kiện / API (theo contract)
- Gửi báo cáo: chuyến đi, phương án, lý do (tuỳ chọn); idempotent theo (tài khoản, phương án).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → ở `plan-compare` bấm "Báo phương án không phù hợp", gửi → thấy cảm ơn, nút thành "Đã báo" (AC-F40.1).
- ND → sau khi báo → thứ tự và nội dung phương án không đổi (AC-F40.2).
