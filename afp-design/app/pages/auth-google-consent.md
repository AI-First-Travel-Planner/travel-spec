# Page: Đồng ý khi đăng ký bằng Google · `auth-google-consent`

| | |
|---|---|
| Feature | F-GD1-39 (Must) · F-GD1-04 (Should · Hoàn thiện) · FL-01, FL-31 |
| Mã BRD | FR-ATP-03 · BRULE-ATP-41 · AC-F04.3 · AC-F39.1–F39.4 |
| Vai trò | KH (đã xác minh danh tính Google, chưa có tài khoản) |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — hoàn tất tạo tài khoản Google |
| Export | `../exports/screens/auth-google-consent.*` — chưa có |

## Mục đích
F-GD1-39 áp cho cả "Google lần đầu": trước khi tạo tài khoản từ danh tính Google, người dùng xác nhận đủ 18 tuổi và đồng ý điều khoản, xử lý dữ liệu.

## Layout
1. `AppBar` "Hoàn tất đăng ký" + nút đóng.
2. Dòng: "Bạn đang đăng ký bằng tài khoản Google {email}."
3. `ConsentCheckbox` — cùng câu chữ với `auth-register`.
4. Nút chính "Tạo tài khoản".
5. Nút text "Huỷ".

## Components Used
`AppBar` · `ConsentCheckbox` · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Tạo tài khoản" đang xử lý | — |
| Rỗng | Ô đồng ý chưa tick | — |
| Lỗi | MSG-ERR (snackbar); không tạo tài khoản | "Thử lại" |
| Mất mạng | MSG-NET | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email Google | Email từ danh tính Google đã xác minh | AC-F04.3 | ⏳ | Ẩn dòng email |
| Đồng ý | Bắt buộc tick; lưu thời điểm + phiên bản điều khoản | AC-F39.1, F39.2 | ⏳ | — |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Tick + "Tạo tài khoản" | Tài khoản tạo ở trạng thái Hoạt động, không bước xác minh email → `trip-list` (AC-F04.3, BRULE-ATP-41) |
| "Tạo tài khoản" khi chưa tick | Lỗi dưới ô đồng ý, không tạo (AC-F39.1) |
| "Huỷ" / đóng / Back | Không tạo tài khoản, không mở phiên → `auth-welcome` |
| Liên kết điều khoản / chính sách | → `privacy-policy-viewer` (AC-F39.3; điều khoản: DQ-03) |

## Thông điệp (nguyên văn)
| Tình huống | Chữ |
|---|---|
| Chưa tick | "Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản." |

## Quy tắc nghiệp vụ
F-GD1-39 · BRULE-ATP-41 · nội dung đồng ý: Chờ quyết (Q-19).

## Sự kiện / API (theo contract)
- Hoàn tất tạo tài khoản Google kèm cờ đồng ý + phiên bản điều khoản.

## AC hiển thị (WHO → ACTION → RESULT)
- KH → Google lần đầu, tick, bấm "Tạo tài khoản" → vào `trip-list`, không có màn xác minh email (AC-F04.3).
- KH → bấm "Huỷ" → về `auth-welcome`; đăng nhập Google lại vẫn tới màn này (chưa có tài khoản) (AC-F39.1).
