# Page: Chào — chọn cách vào · `auth-welcome`

| | |
|---|---|
| Feature | F-GD1-01, 03, 04, 36 · FL-01, FL-34 |
| Mã BRD | FR-ATP-01, 02, 03 · BRULE-ATP-41 · AC-F04.1, F04.2, F04.3, F04.4, F04.5 · AC-F36.1 |
| Vai trò | KH |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — đăng nhập Google |
| Export | `../exports/screens/auth-welcome.*` — chưa có |

## Mục đích
Điểm vào cho khách: chọn đăng nhập Google, đăng ký bằng email hoặc đăng nhập. Khách không tạo hay xem được chuyến đi (PRD §6).

## Layout
1. Logo + tên ứng dụng (chờ brand) + một câu giới thiệu: "Lập lịch trình du lịch trong nước với AI."
2. Nút "Tiếp tục với Google" (secondary, icon Google theo hướng dẫn thương hiệu Google).
3. Nút "Đăng ký bằng email" (primary).
4. Liên kết "Đã có tài khoản? Đăng nhập".
5. Chân màn: "Chính sách quyền riêng tư" (liên kết → `privacy-policy-viewer`).

## Components Used
`Button` (primary, secondary, text) · `ExternalLinkRow` · `Snackbar` · `StateView` (offline).

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút Google chuyển "đang xử lý", các nút khác vô hiệu | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Dịch vụ Google lỗi: snackbar MSG-GOOGLE-FAIL; nút email vẫn dùng được (AC-F04.4) | "Thử lại" |
| Mất mạng | Bấm nút bất kỳ cần mạng ⇒ snackbar MSG-NET | "Thử lại" |

## Data Bindings
Không hiển thị dữ liệu máy chủ.

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tiếp tục với Google" → xác minh danh tính thành công, tài khoản đã có | Mở phiên → `trip-list` (AC-F04.1) |
| … tài khoản chưa có (lần đầu) | → `auth-google-consent`; chỉ tạo tài khoản sau khi đồng ý (AC-F04.3, F-GD1-39) |
| … email Google trùng tài khoản email **đã xác minh** | Vào cùng tài khoản đó → `trip-list` (AC-F04.5) |
| … email Google trùng tài khoản email **chưa xác minh** | Không mở phiên; hiện MSG-GOOGLE-UNVERIFIED; chuyển `auth-login` với email điền sẵn (AC-F04.5) |
| Người dùng huỷ ở bước Google | Quay lại màn này, không mở phiên, **không** báo lỗi (AC-F04.2) |
| "Đăng ký bằng email" | → `auth-register` |
| "Đăng nhập" | → `auth-login` |
| "Chính sách quyền riêng tư" | → `privacy-policy-viewer` (AC-F36.1) |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-GOOGLE-FAIL | "Chưa đăng nhập được bằng Google. Bạn có thể thử lại hoặc dùng email." |
| MSG-GOOGLE-UNVERIFIED | "Email này đã đăng ký bằng mật khẩu nhưng chưa xác minh. Hãy đăng nhập bằng email và mật khẩu trước." |
| MSG-NET | Xem MASTER §6 |

## Quy tắc nghiệp vụ
BRULE-ATP-41 (tài khoản Google không cần xác minh email) · AC-F04.5 (gộp khi email đã xác minh) · F-GD1-39 (đồng ý trước khi tạo tài khoản).

## Sự kiện / API (theo contract)
- Gửi danh tính Google đã xác minh lên máy chủ; máy chủ trả một trong: phiên mới · cần đồng ý (tài khoản mới) · trùng tài khoản chưa xác minh. Tên trường, mã lỗi: theo contract.

## AC hiển thị (WHO → ACTION → RESULT)
- KH → đăng nhập Google, danh tính xác minh được, đã có tài khoản → vào `trip-list` (AC-F04.1).
- KH → huỷ ở hộp chọn tài khoản Google → vẫn ở màn này, không phiên (AC-F04.2).
- KH → Google lỗi → thấy MSG-GOOGLE-FAIL, nút "Đăng ký bằng email" và "Đăng nhập" vẫn dùng được (AC-F04.4).
