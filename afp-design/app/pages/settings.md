# Page: Tài khoản và cài đặt · `settings`

| | |
|---|---|
| Feature | F-GD1-06 (Must · Nền) · F-GD1-02 (trạng thái xác minh) · F-GD1-07 (lối vào) · F-GD1-08 (lối vào) · F-GD1-36 · FL-01, FL-02, FL-03, FL-34 |
| Mã BRD | FR-ATP-06 · BRULE-ATP-36, 41 · AC-F06.1–F06.3 · AC-F02.6 · AC-F36.1 |
| Vai trò | ND |
| Contract | ⏳ theo contract `account-api.md` (chưa có) — thông tin tài khoản, đăng xuất |
| Export | `../exports/screens/settings.*` — chưa có |

## Mục đích
Tab "Tài khoản": xem tài khoản, mở Hồ sơ du lịch, xem chính sách, đăng xuất, xoá tài khoản (Google Play yêu cầu tìm được xoá tài khoản trong app).

## Layout
1. Tiêu đề "Tài khoản".
2. Khối tài khoản: email · phương thức đăng nhập ("Email" / "Google") · với tài khoản email: "Đã xác minh" (icon tích) hoặc `VerifyEmailBanner` (xem `auth-verify-email`).
3. Danh sách mục:
   - "Hồ sơ du lịch" → `profile-travel`.
   - "Chính sách quyền riêng tư" → `privacy-policy-viewer`.
   - "Điều khoản sử dụng" → `privacy-policy-viewer` (DQ-03).
4. Nút "Đăng xuất" (secondary).
5. Mục "Xoá tài khoản" (chữ `color.error`, tách nhóm cuối) → `account-delete`.
6. Dòng phiên bản ứng dụng (nhỏ, cuối).
7. `BottomNav`: Chuyến đi · **Tài khoản** (đang chọn).

## Components Used
`BottomNav` · `VerifyEmailBanner` · danh sách mục · `ExternalLinkRow` · `Button` · `Dialog` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton khối tài khoản (danh sách mục hiện ngay) | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Khối tài khoản: "Không tải được thông tin tài khoản." Các mục khác vẫn dùng được | "Thử lại" |
| Mất mạng | Khối tài khoản ST-OFFLINE; đăng xuất vẫn xoá phiên trên máy (gọi máy chủ khi có mạng — theo contract) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | PII | Entity Tài khoản | ⏳ | Ẩn |
| Phương thức | email · Google | Entity Tài khoản | ⏳ | Ẩn |
| Trạng thái xác minh | Chỉ áp tài khoản email | BRULE-ATP-41 | ⏳ | Ẩn |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Đăng xuất" | Hộp thoại MSG-LOGOUT → "Đăng xuất" ⇒ chấm dứt phiên, xoá thông tin phiên trên máy → `auth-welcome` (AC-F06.1, F06.2) |
| "Xoá tài khoản" | → `account-delete` |
| "Hồ sơ du lịch" | → `profile-travel` |
| Chính sách / điều khoản | → `privacy-policy-viewer` (AC-F36.1) |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-LOGOUT | Tiêu đề "Đăng xuất?" · thân "Chuyến đi đã lưu vẫn còn khi bạn đăng nhập lại." · nút "Đăng xuất" / "Huỷ" |
| — | "Không tải được thông tin tài khoản." |

## Quy tắc nghiệp vụ
BRULE-ATP-36 (đăng nhập lại vẫn mở được chuyến đi — AC-F06.3) · NFR-ATP-03 (xoá thông tin phiên khỏi kho bảo mật khi đăng xuất).

## Sự kiện / API (theo contract)
- Lấy thông tin tài khoản · đăng xuất (vô hiệu phiên phía máy chủ — AC-F06.2).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → đăng xuất → về `auth-welcome`; Back không quay lại được nội dung cần đăng nhập (AC-F06.1).
- ND → đăng nhập lại cùng tài khoản → thấy chuyến đi cũ (AC-F06.3).
- ND → từ tab Tài khoản tới màn xoá tài khoản trong 1 chạm.
