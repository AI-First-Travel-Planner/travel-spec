# Page: Đăng ký bằng email · `auth-register`

| | |
|---|---|
| Feature | F-GD1-01 · F-GD1-39 · FL-01, FL-31 (Must · Nền khung) |
| Mã BRD | FR-ATP-01 · NFR-ATP-01 · AC-F01.1–F01.6 · AC-F39.1–F39.4 |
| Vai trò | KH |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — đăng ký |
| Export | `../exports/screens/auth-register.*` — chưa có |

## Mục đích
Khách tạo tài khoản bằng email + mật khẩu, xác nhận đủ 18 tuổi và đồng ý điều khoản, xử lý dữ liệu cá nhân.

## Layout
1. `AppBar` "Đăng ký" + nút quay lại.
2. Trường **Email**.
3. Trường **Mật khẩu** (hiện/ẩn) + chữ hướng dẫn cố định dưới trường: "Tối thiểu 8 ký tự."
4. `ConsentCheckbox`: "Tôi xác nhận đã đủ 18 tuổi và đồng ý với [Điều khoản sử dụng] và việc xử lý dữ liệu cá nhân theo [Chính sách quyền riêng tư]." — hai cụm trong ngoặc là liên kết.
5. Nút chính "Tạo tài khoản".
6. Liên kết "Đã có tài khoản? Đăng nhập".

## Components Used
`AppBar` · `TextField` (email, mật khẩu) · `ConsentCheckbox` · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Tạo tài khoản" đang xử lý, vô hiệu (chặn gửi hai lần — AC-F01.6) | — |
| Rỗng | Form trống, ô đồng ý **chưa tick** (không tick sẵn) | — |
| Lỗi | Lỗi tại trường (bảng thông điệp) hoặc ST-ERROR dạng snackbar | "Thử lại" |
| Mất mạng | Snackbar MSG-NET; dữ liệu đã nhập giữ nguyên trên form (trừ mật khẩu nếu app bị đóng) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Bắt buộc; đúng định dạng email; chưa có tài khoản | AC-F01.1–F01.3 | ⏳ | Lỗi "Nhập email." |
| Mật khẩu | Bắt buộc; ≥ 8 ký tự. Không lưu, không ghi nhật ký dạng đọc được (kể cả log app) | AC-F01.4, F01.5 · NFR-ATP-01 | ⏳ | Lỗi "Nhập mật khẩu." |
| Đồng ý | Bắt buộc tick; máy chủ lưu thời điểm + phiên bản điều khoản | AC-F39.1, F39.2 | ⏳ | Lỗi đồng ý |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Tạo tài khoản" hợp lệ | Tài khoản tạo (trạng thái chưa xác minh), mở phiên → `auth-verify-email` (AC-F01.1, AC-F02.1) |
| Liên kết "Điều khoản sử dụng" | → `privacy-policy-viewer` mục điều khoản — Chờ quyết (DQ-03) (AC-F39.3) |
| Liên kết "Chính sách quyền riêng tư" | → `privacy-policy-viewer` (AC-F39.3) |
| "Đăng nhập" | → `auth-login` |
| Quay lại | → `auth-welcome`, không tạo gì |

## Thông điệp (nguyên văn)
| Tình huống | Chữ | Vị trí |
|---|---|---|
| Email trống | "Nhập email." | Dưới trường email |
| Email sai định dạng | "Email không đúng định dạng." | Dưới trường email (AC-F01.3) |
| Email đã có tài khoản | "Email này đã có tài khoản. Hãy đăng nhập hoặc dùng \"Quên mật khẩu\"." | Dưới trường email (AC-F01.2) |
| Mật khẩu trống | "Nhập mật khẩu." | Dưới trường mật khẩu |
| Mật khẩu < 8 ký tự | "Mật khẩu cần tối thiểu 8 ký tự." | Dưới trường mật khẩu (AC-F01.5) |
| Chưa tick đồng ý | "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." | Dưới ô đồng ý (AC-F39.1) |
| Lỗi khác | MSG-ERR | Snackbar |

## Quy tắc nghiệp vụ
BRULE-ATP-41 · AC-F01.2 (không tạo tài khoản thứ hai) · R-04 (gửi lại không tạo trùng) · F-GD1-39. Nội dung câu đồng ý đối chiếu Luật 91/2025/QH15: Chờ quyết (Q-19, AC-F39.4). Thông báo email đã tồn tại theo nguồn (AC-F01.2); nếu chủ dự án duyệt AC-F03.2 che cả bước đăng ký thì đổi câu này — Chờ quyết (AC-F03.2).

## Sự kiện / API (theo contract)
- Đăng ký: email, mật khẩu, cờ đồng ý + phiên bản điều khoản đang hiển thị; có khoá idempotency (`_conventions.md` §5). Máy chủ gửi email xác minh (F-GD1-02).

## AC hiển thị (WHO → ACTION → RESULT)
- KH → nhập email mới, mật khẩu 8 ký tự, tick đồng ý, bấm "Tạo tài khoản" → vào `auth-verify-email` (AC-F01.1).
- KH → không tick → bấm "Tạo tài khoản" → thấy lỗi dưới ô đồng ý, không có tài khoản (AC-F39.1).
- KH → nhập "abc@" → thấy "Email không đúng định dạng." (AC-F01.3).
- KH → bấm hai lần nhanh → chỉ một tài khoản (AC-F01.6).
