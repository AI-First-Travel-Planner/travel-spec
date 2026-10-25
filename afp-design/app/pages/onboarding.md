# Page: Hướng dẫn lần đầu · `onboarding`

| | |
|---|---|
| Feature | F-GD1-35 · FL-36 (Should · Hoàn thiện) |
| Mã BRD | TR-ATP-03 · AC-F35.1, F35.2, F35.3 |
| Vai trò | KH (chưa đăng nhập) |
| Contract | Không gọi máy chủ — cờ "đã xem hướng dẫn" lưu trên thiết bị |
| Export | `../exports/screens/onboarding.*` — chưa có (điều kiện 2 của cổng, cần công cụ thiết kế) |

## Mục đích
Giới thiệu ngắn cách dùng app ngay lần đầu mở, để người dùng mới tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài (AC-F35.2).

## Layout
Pager 3 trang, chấm chỉ vị trí ở đáy; nút "Bỏ qua" góc trên phải ở mọi trang; nút chính ở đáy.

| Trang | Tiêu đề (đề xuất) | Câu mô tả (đề xuất) | Nút chính |
|---|---|---|---|
| 1 | "Tạo chuyến đi trong vài bước" | "Chọn điểm đến, ngày đi, ngày về và tổng ngân sách. Các thông tin khác có thể bỏ trống." | "Tiếp" |
| 2 | "AI đề xuất tối đa 3 phương án" | "So sánh chi phí ước tính rồi chọn một phương án làm lịch trình. Bạn sửa được lịch trình bất cứ lúc nào." | "Tiếp" |
| 3 | "Thông tin thiếu được ghi rõ" | "Mọi số tiền là chi phí ước tính. Chỗ thiếu dữ liệu sẽ ghi \"chưa xác định\", \"chưa gồm\" hoặc nằm trong \"Gợi ý chưa xếp giờ\"." | "Bắt đầu" |

Câu chữ là **đề xuất**, chủ dự án duyệt; nội dung chỉ mô tả hành vi đã có trong PRD (F-GD1-10, 16, 24, 28, BRULE-ATP-37, 39). Không xin quyền hệ thống (vị trí, thông báo) — GPS, thông báo ngoài GĐ1.

## Components Used
`Button` (primary, text) · pager + chỉ báo vị trí · minh hoạ tĩnh (chờ brand).

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Không có (nội dung tĩnh) | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Không áp dụng | — |
| Mất mạng | Vẫn hiển thị đủ (không cần mạng) | — |

## Data Bindings
| Vùng hiển thị | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Quyết định có hiện màn | Cờ "đã xem hoặc bỏ qua hướng dẫn" trên thiết bị | AC-F35.1, F35.3 | — (cục bộ) | Chưa có cờ ⇒ hiện hướng dẫn |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tiếp" / vuốt ngang | Sang trang kế |
| "Bỏ qua" (mọi trang) hoặc "Bắt đầu" (trang 3) | Ghi cờ đã xem → `auth-welcome` (chưa có phiên) |
| Back Android ở trang 1 | Thoát app, **không** ghi cờ |

## Thông điệp (nguyên văn)
Chỉ các câu ở bảng Layout.

## Quy tắc nghiệp vụ
AC-F35.3: đã xem hoặc bỏ qua thì không tự hiện lại. Xem lại từ cài đặt: Chờ quyết (DQ-15) — chưa đặt.

## Sự kiện / API (theo contract)
Không có. GĐ1 không thu dữ liệu phân tích sử dụng (OQ-17) — không gửi sự kiện "đã xem".

## AC hiển thị (WHO → ACTION → RESULT)
- KH → mở app lần đầu → thấy trang 1 hướng dẫn ngay (AC-F35.1).
- KH → bấm "Bỏ qua" ở trang 2 → tới `auth-welcome`; mở lại app → không thấy hướng dẫn (AC-F35.3).
- KH chưa từng dùng → làm theo hướng dẫn → tạo được chuyến đi đầu tiên không cần hỏi (AC-F35.2, đo trên ≥3 người thử).
