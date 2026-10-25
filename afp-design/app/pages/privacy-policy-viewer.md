# Page: Xem chính sách / điều khoản · `privacy-policy-viewer`

| | |
|---|---|
| Feature | F-GD1-36 · FL-34 (Must · Nền) · F-GD1-39 (AC-F39.3) |
| Mã BRD | TR-ATP-04, 05 · AC-F36.1 · AC-F39.3 |
| Vai trò | KH, ND |
| Contract | Không gọi API — mở URL công khai của `../../web/pages/privacy-policy.md` |
| Export | `../exports/screens/privacy-policy-viewer.*` — chưa có |

## Mục đích
Mở chính sách quyền riêng tư (và điều khoản sử dụng — DQ-03) từ trong app bằng **đúng đường dẫn công khai** khai trên Google Play, để nội dung luôn một nguồn.

## Layout
Trình duyệt trong app (Custom Tab của Android) mở URL chính sách; thanh trên có nút đóng, tiêu đề trang và nút "Mở bằng trình duyệt".

Điểm vào: `auth-welcome` (chân màn) · `auth-register` / `auth-google-consent` (liên kết trong câu đồng ý) · `settings`.

## Components Used
Custom Tab (thành phần hệ thống) · `StateView` (khi không mở được).

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Thanh tiến trình của trình duyệt | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Không có trình duyệt hỗ trợ / trang lỗi: "Không mở được trang chính sách. Bạn có thể mở {URL} bằng trình duyệt." | "Sao chép đường dẫn" |
| Mất mạng | Trang lỗi của trình duyệt; quay lại app không mất dữ liệu đang nhập ở màn đăng ký | — |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| URL chính sách | Cấu hình app = URL khai ở Play Console | AC-F36.1 | — | — |
| URL / neo điều khoản | DQ-03 | AC-F39.3 | — | Dùng URL chính sách |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Đóng | Về đúng màn đã mở (form đăng ký giữ nguyên giá trị đã nhập và trạng thái ô đồng ý) |
| "Mở bằng trình duyệt" | Mở trình duyệt ngoài |

## Thông điệp (nguyên văn)
"Không mở được trang chính sách. Bạn có thể mở {URL} bằng trình duyệt."

## Quy tắc nghiệp vụ
AC-F36.1 (mở được từ Google Play và từ trong app) · AC-F39.3.

## Sự kiện / API (theo contract)
Không có.

## AC hiển thị (WHO → ACTION → RESULT)
- KH → ở `auth-register` chạm "Chính sách quyền riêng tư" → thấy trang chính sách; đóng lại → form còn nguyên (AC-F39.3).
- ND → `settings` → "Chính sách quyền riêng tư" → mở cùng trang công khai (AC-F36.1).
