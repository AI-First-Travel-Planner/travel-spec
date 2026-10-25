# Page (web): Đặt mật khẩu mới · `web/password-reset`

| | |
|---|---|
| Feature | F-GD1-05 · FL-01 (Must · Must còn lại) `[AT-RISK — INT-04]` — bề mặt Backend (trang đặt mật khẩu mới) |
| Mã BRD | FR-ATP-08 · NFR-ATP-01 · AC-F05.2, F05.4, F05.6 · AC-F01.5 |
| Quyết định | DECISIONS 23/10/2026 (PRD-GD1 v1.3): liên kết email do Backend xử lý |
| Vai trò | KH (người quên mật khẩu, mở liên kết trong email) |
| Contract | ⏳ theo contract `account-api.md` surface `web` (chưa có) — kiểm liên kết, đặt mật khẩu mới |
| Export | Chưa có |

## Mục đích
Trang đích của liên kết đặt lại mật khẩu: đặt mật khẩu mới kể cả trên máy không cài app (AC-F05.6). Trên máy có cài app: Chờ quyết (DQ-11) — tạm luôn mở trang này.

## Layout
Một cột, rộng tối đa ~480px:
1. Tên ứng dụng · H1 "Đặt mật khẩu mới".
2. Câu "Cho tài khoản {email che một phần}."
3. Ô "Mật khẩu mới" (hiện/ẩn) + chữ hướng dẫn "Tối thiểu 8 ký tự."
4. Ô "Nhập lại mật khẩu mới".
5. Nút "Lưu mật khẩu mới".
6. Sau khi lưu: khối thành công thay form.

## Components Used
HTML ngữ nghĩa: `form`, `label`, `input type=password` (`autocomplete=new-password`), nút hiện/ẩn có nhãn, `role="alert"` cho lỗi.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Mở trang: "Đang kiểm tra liên kết…"; lưu: nút vô hiệu "Đang lưu…" | — |
| Rỗng | Hai ô trống | — |
| Lỗi | Liên kết hết hạn / đã dùng: MSG-RESET-LINK-INVALID thay form (AC-F05.4) · lỗi tại trường · lỗi máy chủ: "Đã có lỗi xảy ra. Vui lòng thử lại." | "Thử lại" |
| Mất mạng | "Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại." | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Liên kết | Còn hạn, chưa dùng (thời hạn OQ-20) | AC-F05.4 | ⏳ | MSG-RESET-LINK-INVALID |
| Mật khẩu mới | ≥ 8 ký tự; không ghi nhật ký dạng đọc được | AC-F01.5 · NFR-ATP-01 | ⏳ | "Nhập mật khẩu mới." |
| Nhập lại | Trùng mật khẩu mới (kiểm tại trang) | Đề xuất UX | — | "Nhập lại mật khẩu mới." |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Lưu mật khẩu mới" hợp lệ | Lưu; mật khẩu cũ hết hiệu lực; khối MSG-RESET-DONE (AC-F05.2) |
| Lỗi tại trường | Không gửi |

## Thông điệp (nguyên văn)
| Mã | Chữ | Vị trí |
|---|---|---|
| — | "Nhập mật khẩu mới." · "Mật khẩu cần tối thiểu 8 ký tự." | Dưới ô mật khẩu mới |
| — | "Nhập lại mật khẩu mới." · "Hai mật khẩu chưa giống nhau." | Dưới ô nhập lại |
| MSG-RESET-DONE | "Đã đặt mật khẩu mới. Mở ứng dụng và đăng nhập bằng mật khẩu mới." | Khối kết quả |
| MSG-RESET-LINK-INVALID | "Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Mở ứng dụng, chọn \"Quên mật khẩu?\" để nhận liên kết mới." | Thay form |

## Quy tắc nghiệp vụ
AC-F05.2 (mật khẩu cũ không còn dùng được) · AC-F05.4 · AC-F01.5 · NFR-ATP-01 · NFR-GD1-10 (HTTPS). Đăng xuất các phiên khác sau khi đặt lại: nguồn im lặng — không thêm.

## Sự kiện / API (theo contract)
- Kiểm liên kết · đặt mật khẩu mới.

## AC hiển thị (WHO → ACTION → RESULT)
- KH → mở liên kết trên máy không cài app, đặt mật khẩu 8 ký tự → thấy MSG-RESET-DONE; đăng nhập app bằng mật khẩu mới được, mật khẩu cũ không được (AC-F05.2, F05.6).
- KH → mở liên kết đã dùng → thấy MSG-RESET-LINK-INVALID, không đặt được (AC-F05.4).
