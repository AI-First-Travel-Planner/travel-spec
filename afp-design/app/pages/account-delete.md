# Page: Xoá tài khoản · `account-delete`

| | |
|---|---|
| Feature | F-GD1-08 · FL-03 (Must · Luồng AI) |
| Mã BRD | FR-ATP-09 · BRULE-ATP-42 · NFR-GD1-02, 05 · AC-F08.1–F08.5 |
| Vai trò | ND |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — xoá tài khoản |
| Export | `../exports/screens/account-delete.*` — chưa có |

## Mục đích
Người dùng xoá vĩnh viễn tài khoản cùng hồ sơ, chuyến đi, lịch trình ngay trong app sau khi xác nhận; **trước khi xác nhận** app nói rõ dữ liệu xoá ngay và dữ liệu xoá theo chu kỳ (BRULE-ATP-42).

## Layout
**Bước 1 — Màn thông tin**
1. `AppBar` "Xoá tài khoản" + quay lại.
2. Tiêu đề: "Xoá vĩnh viễn tài khoản {email}"
3. Khối "Dữ liệu bị xoá ngay": "Tài khoản, Hồ sơ du lịch, mọi chuyến đi, lịch trình và phương án chờ chọn."
4. Khối "Dữ liệu xoá theo chu kỳ": "Bản sao lưu và nhật ký hệ thống được xoá trong tối đa 30 ngày. Bản sao lưu chỉ dùng để phục hồi khi hệ thống gặp sự cố, không dùng để khôi phục tài khoản."
5. Khối "Dữ liệu đã gửi cho nhà cung cấp xử lý (AI, email)": nội dung Chờ quyết (OQ-27) — giữ chỗ trong bố cục.
6. Cảnh báo: "Không thể khôi phục tài khoản sau khi xoá. Đăng ký lại cùng email sẽ là tài khoản mới, không có dữ liệu cũ."
7. Nút destructive "Xoá tài khoản" · nút text "Giữ tài khoản".

**Bước 2 — Hộp thoại xác nhận** (MSG-DELETE-CONFIRM).

**Bước 3 — Kết quả**: sau khi máy chủ xác nhận xoá xong, chấm dứt phiên → `auth-welcome` với snackbar "Tài khoản của bạn đã được xoá."

Không yêu cầu nhập lại mật khẩu hay gõ chữ xác nhận (không có trong PRD — MASTER M5).

## Components Used
`AppBar` · khối thông tin · `Button` (destructive, text) · `Dialog` (phá huỷ) · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Xoá" trong hộp thoại đang xử lý; không đóng phiên trước khi máy chủ xác nhận | — |
| Rỗng | Không áp dụng | — |
| Lỗi | MSG-DELETE-FAIL; phiên giữ nguyên | "Thử lại" |
| Mất mạng | MSG-NET; không xoá gì | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Email tài khoản | Entity Tài khoản | ⏳ | Bỏ "{email}" khỏi tiêu đề |
| Chu kỳ 30 ngày | Chữ cố định | BRULE-ATP-42 · Q-25 | — | — |
| Dữ liệu ở nhà cung cấp | | OQ-27 | — | Khối giữ chỗ |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Xoá tài khoản" | Mở hộp thoại bước 2 |
| Hộp thoại "Xoá vĩnh viễn" | Xoá → bước 3 (AC-F08.1) |
| "Giữ tài khoản" / "Huỷ" / Back | Không dữ liệu nào bị xoá (AC-F08.3) → `settings` |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-DELETE-CONFIRM | Tiêu đề "Xoá vĩnh viễn tài khoản?" · thân "Mọi chuyến đi và lịch trình sẽ bị xoá ngay và không khôi phục được." · nút "Xoá vĩnh viễn" (phá huỷ) / "Huỷ" |
| MSG-DELETE-DONE | "Tài khoản của bạn đã được xoá." |
| MSG-DELETE-FAIL | "Chưa xoá được tài khoản. Dữ liệu của bạn vẫn còn nguyên. Vui lòng thử lại." |
| Khối nội dung | Nguyên văn ở Layout bước 1 |

## Quy tắc nghiệp vụ
BRULE-ATP-42 · AC-F08.5 (không khôi phục theo yêu cầu; OQ-11) · AC-F08.4 (đăng ký lại = tài khoản mới) · NFR-GD1-02 (xoá có trong app **và** qua web — liên kết web không bắt buộc trên màn này).

## Sự kiện / API (theo contract)
- Xoá tài khoản (cần phiên hợp lệ); máy chủ xoá dữ liệu đang dùng ngay, vô hiệu mọi phiên. Ghi dấu thao tác: Chờ quyết (OQ-16, NFR-GD1-04).

## AC hiển thị (WHO → ACTION → RESULT)
- ND có 2 chuyến đi → xác nhận xoá → về `auth-welcome`; đăng nhập lại bằng tài khoản đó không được; không còn thấy 2 chuyến đi (AC-F08.1).
- ND → mở màn xoá → thấy rõ dữ liệu xoá ngay và "tối đa 30 ngày" cho sao lưu, nhật ký trước khi bấm xoá (AC-F08.2).
- ND → bấm "Huỷ" ở hộp thoại → không mất gì (AC-F08.3).
