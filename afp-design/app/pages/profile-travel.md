# Page: Hồ sơ du lịch · `profile-travel`

| | |
|---|---|
| Feature | F-GD1-07 · FL-02 (Must · Luồng AI Backend · Must còn lại App) |
| Mã BRD | BR-ATP-01 · SR-ATP-01 · FR-ATP-04, 05 · BRULE-ATP-27, 32 · R-03 · AC-F07.1–F07.6 |
| Vai trò | ND |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — đọc, lưu hồ sơ du lịch |
| Export | `../exports/screens/profile-travel.*` — chưa có |

## Mục đích
Lập và cập nhật hồ sơ: tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích. **Mọi trường tuỳ chọn**; hồ sơ trống không chặn tạo chuyến đi (AC-F07.2).

## Layout
1. `AppBar` "Hồ sơ du lịch" + quay lại.
2. Câu đầu: "Mọi thông tin đều không bắt buộc. Hồ sơ được dùng khi chuyến đi không nhập sở thích hoặc phương tiện."
3. **Tuổi** — `TextField` số (kiểu và giới hạn: Chờ quyết DQ-05).
4. **Sở thích** — `ChipGroup` chọn nhiều: ẩm thực · thiên nhiên · biển · văn hoá – lịch sử · mua sắm · vui chơi giải trí · chụp ảnh · nghỉ dưỡng.
5. **Phong cách** — `ChipGroup`: tiết kiệm · cân bằng · thoải mái (chọn một — tạm, DQ-05).
6. **Ngân sách thường dùng** — `MoneyField` (tạm: > 0 nếu nhập, DQ-05).
7. **Phương tiện yêu thích** — `ChipGroup` hai nhóm Liên tỉnh / Nội thành theo BRULE-ATP-32 (chọn nhiều — tạm, DQ-05).
8. Mỗi trường có nút "Xoá" để trở về trống.
9. Nút chính đáy "Lưu hồ sơ".

## Components Used
`AppBar` · `TextField` · `ChipGroup` · `MoneyField` · `Button` · `Snackbar` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton form; nút "Lưu hồ sơ" đang xử lý khi gửi | — |
| Rỗng | Hồ sơ chưa có gì: form trống, không có thông báo lỗi | — |
| Lỗi | Tải lỗi: ST-ERROR · lưu lỗi: snackbar MSG-SAVE-FAIL | "Thử lại" |
| Mất mạng | ST-OFFLINE / snackbar MSG-NET | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Tuổi | Tuỳ chọn · PII | Entity Hồ sơ du lịch | ⏳ | Trống |
| Sở thích | Tuỳ chọn; 8 giá trị | AC-F07.6 | ⏳ | Trống — hệ thống không gán sở thích (AC-F07.5) |
| Phong cách | Tuỳ chọn; 3 giá trị | AC-F07.6 | ⏳ | Trống |
| Ngân sách thường dùng | Tuỳ chọn; VND | Entity Hồ sơ du lịch | ⏳ | Trống |
| Phương tiện yêu thích | Tuỳ chọn; BRULE-ATP-32 | AC-F07.6 | ⏳ | Trống |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Lưu hồ sơ" | Lưu → snackbar "Đã lưu hồ sơ du lịch." → giữ màn; mở lại thấy giá trị đã lưu (AC-F07.1) |
| Quay lại khi có thay đổi chưa lưu | Hộp thoại "Bỏ thay đổi chưa lưu?" — "Bỏ" / "Ở lại" |

## Thông điệp (nguyên văn)
| Tình huống | Chữ |
|---|---|
| Lưu thành công | "Đã lưu hồ sơ du lịch." |
| Tuổi không hợp lệ (khi DQ-05 chốt giới hạn) | "Tuổi không hợp lệ." |
| Ngân sách ≤ 0 | "Ngân sách thường dùng phải lớn hơn 0 đ." |

## Quy tắc nghiệp vụ
BRULE-ATP-27 (hồ sơ không bắt buộc ở bước nào; chuyến đi thắng hồ sơ) · AC-F07.3, F07.4 (sở thích mới dùng cho đề xuất kế tiếp — Backend) · R-03. Ngân sách thường dùng **không** điền sẵn vào `trip-form` (nguồn không có quy tắc này).

## Sự kiện / API (theo contract)
- Đọc hồ sơ · lưu hồ sơ (toàn bộ trường).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → lưu sở thích "ẩm thực", mở lại → vẫn chọn "ẩm thực" (AC-F07.1).
- ND hồ sơ trống → bấm "Tạo chuyến đi" → không bị chặn (AC-F07.2).
- ND → thấy đúng 8 sở thích, 3 phong cách (AC-F07.6).
