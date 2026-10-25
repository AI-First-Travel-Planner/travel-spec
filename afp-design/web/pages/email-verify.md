# Page (web): Kết quả xác minh email · `web/email-verify`

| | |
|---|---|
| Feature | F-GD1-02 · FL-01 (Should · Hoàn thiện) `[AT-RISK — INT-04]` — bề mặt Backend (trang web mở từ liên kết) |
| Mã BRD | FR-ATP-07 · BRULE-ATP-41 · AC-F02.2, F02.5, F02.7 |
| Quyết định | DECISIONS 23/10/2026 (PRD-GD1 v1.3): liên kết email do Backend xử lý |
| Vai trò | ND (tài khoản email chưa xác minh) |
| Contract | ⏳ theo contract `account-api.md` surface `web` (chưa có) — xác minh theo liên kết |
| Export | `../../app/exports/` không áp; export web: chưa có |

## Mục đích
Trang đích của liên kết trong email xác minh: xác minh địa chỉ email kể cả trên máy không cài app (AC-F02.7). Trên máy có cài app: Chờ quyết (DQ-11) — tạm luôn mở trang này.

## Layout
Một cột, căn giữa: tên ứng dụng · icon trạng thái · tiêu đề · một câu · (tuỳ trạng thái) nút.

| Kết quả | Tiêu đề | Câu | Nút |
|---|---|---|---|
| Thành công | "Đã xác minh email" | "Email {email} đã được xác minh. Bạn có thể quay lại ứng dụng." | — |
| Đã xác minh từ trước | "Email đã được xác minh" | "Email này đã được xác minh trước đó." | — |
| Liên kết hết hạn hoặc đã dùng | "Liên kết không còn hiệu lực" | "Liên kết xác minh đã hết hạn hoặc đã được dùng. Mở ứng dụng và chọn \"Gửi lại email\" để nhận liên kết mới." | — |
| Liên kết sai | "Liên kết không hợp lệ" | "Không xác minh được bằng liên kết này. Mở ứng dụng và chọn \"Gửi lại email\"." | — |

Gửi lại email thực hiện trong app (`auth-verify-email`) vì trang không có phiên đăng nhập — AC-F02.5 "cho gửi lại".

## Components Used
HTML ngữ nghĩa; khối trạng thái `role="status"`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | "Đang xác minh…" | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Bảng Layout (hết hạn / sai) · lỗi máy chủ: "Đã có lỗi xảy ra. Vui lòng mở lại liên kết sau ít phút." | Tải lại |
| Mất mạng | Trình duyệt xử lý | — |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Kết quả xác minh | thành công · đã xác minh · hết hạn/đã dùng · sai | AC-F02.2, F02.5 | ⏳ | Lỗi chung |
| Email | Che một phần (vd "ng***@gmail.com") | Đề xuất bảo mật | ⏳ | Bỏ khỏi câu |

## Hành động và điều hướng
Không có hành động ngoài đóng trang.

## Thông điệp (nguyên văn)
Ở bảng Layout và States.

## Quy tắc nghiệp vụ
BRULE-ATP-41 · AC-F02.5 (hết hạn / đã dùng: không đổi trạng thái) · thời hạn liên kết: Chờ quyết (OQ-20).

## Sự kiện / API (theo contract)
- Xác minh bằng mã trong liên kết; trả kết quả.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → mở liên kết hợp lệ trên máy tính không cài app → thấy "Đã xác minh email"; app không còn banner nhắc (AC-F02.2, F02.7).
- ND → mở liên kết đã dùng → thấy "Liên kết không còn hiệu lực", trạng thái không đổi (AC-F02.5).
