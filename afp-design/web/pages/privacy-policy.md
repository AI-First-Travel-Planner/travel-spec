# Page (web): Chính sách quyền riêng tư · `web/privacy-policy`

| | |
|---|---|
| Feature | F-GD1-36 · FL-34 (Must · S0 bản đầu) — lane backend, giao Bichla · liên quan F-GD1-39 (AC-F39.3), F-GD1-37 (Data safety) |
| Mã BRD | TR-ATP-04, 05 · BRULE-ATP-42 · BG-06 · NFR-GD1-01, 10 · AC-F36.1, F36.2, F36.3 · AC-F37.2, F37.5, F37.8 |
| Vai trò | KH, ND, công chúng (người duyệt Google Play) |
| Contract | Không gọi API — trang tĩnh, URL công khai |
| Gate | PRD §7.10: "trang mẫu tối giản, miễn điều kiện 3+4 của cổng design" — spec quy định **cấu trúc và mục bắt buộc**, không thay nội dung pháp lý do chủ dự án duyệt |
| Export | Không yêu cầu |

## Mục đích
Công bố chính sách quyền riêng tư bằng một đường dẫn công khai, mở được từ trang Google Play và từ trong app; nội dung **khớp dữ liệu app thu thập và cách xoá** (AC-F36.2).

## Layout
Trang đọc, một cột, rộng tối đa ~720px; mục lục neo ở đầu; tiếng Việt.

1. H1 "Chính sách quyền riêng tư" · tên ứng dụng `{TÊN ỨNG DỤNG}` · tên nhà phát triển (DQ-18) · **"Phiên bản {x.y} · hiệu lực từ {dd/MM/yyyy}"** (phiên bản dùng cho bản ghi đồng ý — AC-F39.2).
2. Mục lục.
3. Các mục bắt buộc (bảng dưới).
4. Chân: "Liên hệ về quyền riêng tư: {EMAIL LIÊN HỆ}" · liên kết `web/account-deletion`.

| # | Mục | Nội dung tối thiểu (từ nguồn) | Nguồn |
|---|---|---|---|
| 1 | Đối tượng sử dụng | Ứng dụng dành cho người từ 18 tuổi | AC-F37.8 · F-GD1-39 |
| 2 | Dữ liệu chúng tôi thu thập | Email; phương thức đăng nhập (email / Google); mật khẩu chỉ lưu ở dạng không đọc được; Hồ sơ du lịch (tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích — đều tuỳ chọn); chuyến đi (điểm đến, ngày, ngân sách, giờ đi/về, số người, sở thích, phương tiện); lịch trình và chỉnh sửa; báo cáo phương án không phù hợp (F-GD1-40); thời điểm và phiên bản điều khoản đã đồng ý; nhật ký lỗi | PRD §9 · AC-F37.2, F37.5 · AC-F39.2 |
| 3 | Dữ liệu không thu thập | GĐ1 không thu dữ liệu phân tích sử dụng; không thu vị trí thiết bị | AC-F37.5 (OQ-17) · PRD §5 |
| 4 | Mục đích sử dụng | Đăng nhập, lập lịch trình, ước tính chi phí, lưu chuyến đi, cải thiện đề xuất từ báo cáo phương án | PRD §7 |
| 5 | Chia sẻ với nhà cung cấp xử lý | Dịch vụ AI (thông tin chuyến đi cần cho lập lịch — không gửi email, họ tên), bản đồ và tuyến đường, gửi email, đăng nhập Google. Tên nhà cung cấp: chờ ADR-E03 → E06 | AC-F37.5 · `_conventions.md` §8 · INT-01 → 05 |
| 6 | Thời gian dữ liệu ở nhà cung cấp | Chờ quyết (OQ-27) | OQ-27 |
| 7 | Lưu trữ và bảo mật | Dữ liệu lưu trên máy chủ; truyền qua HTTPS; mật khẩu không lưu dạng đọc được | NFR-GD1-10 · NFR-ATP-01 |
| 8 | Thời gian lưu và xoá | Chuyến đi lưu tới khi người dùng xoá. Xoá tài khoản: dữ liệu đang dùng xoá ngay; bản sao lưu và nhật ký xoá trong tối đa 30 ngày; không khôi phục theo yêu cầu | BRULE-ATP-36, 42 · AC-F08.5 |
| 9 | Cách xoá tài khoản | Trong app: Tài khoản → Xoá tài khoản. Qua web: liên kết `web/account-deletion` (nhập email + mã xác minh; hoàn tất trong tối đa 7 ngày) | F-GD1-08, 09 · BRULE-ATP-49 |
| 10 | Quyền của người dùng | Theo Luật 91/2025/QH15 và nghị định hướng dẫn — Chờ quyết (Q-19) | AC-F36.3 · NFR-GD1-01 |
| 11 | Điều khoản sử dụng | Vị trí (mục trong trang này hay trang riêng): Chờ quyết (DQ-03) — tạm đặt neo `#dieu-khoan` | AC-F39.3 |
| 12 | Thay đổi chính sách | Ghi phiên bản, ngày hiệu lực; cách báo người dùng: chờ chủ dự án | AC-F39.2 |

## Components Used
HTML ngữ nghĩa: `header`, `nav` (mục lục), `main`, `section` + `h2` có `id` neo, `footer`. Token tên theo `MASTER.md` §3.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Trang tĩnh — không có | — |
| Rỗng | Không áp dụng | — |
| Lỗi | Trang lỗi máy chủ chung: "Trang tạm thời không mở được. Vui lòng thử lại sau." | Tải lại |
| Mất mạng | Trình duyệt xử lý | — |

## Data Bindings
Nội dung tĩnh; phiên bản và ngày hiệu lực khớp phiên bản điều khoản Backend lưu khi người dùng đồng ý (AC-F39.2).

## Hành động và điều hướng
Neo mục lục · liên kết `web/account-deletion` · liên kết email liên hệ (`mailto:`).

## Thông điệp (nguyên văn)
"Trang tạm thời không mở được. Vui lòng thử lại sau." — nội dung chính sách do chủ dự án duyệt.

## Quy tắc nghiệp vụ
AC-F36.2 (khớp dữ liệu thu thập và cách xoá) · nội dung phải trùng khai báo Data safety (AC-F37.2, F37.5) · xem lại trước mỗi lần nộp Google Play (AC-F37.4).

## Sự kiện / API (theo contract)
Không có.

## AC hiển thị (WHO → ACTION → RESULT)
- Công chúng → mở URL từ trang Google Play, không đăng nhập → đọc được chính sách (AC-F36.1).
- Người duyệt → so mục 2, 5 với Data safety → khớp từng loại dữ liệu (AC-F36.2, F37.5).
- ND → từ mục 9 → tới trang xoá tài khoản qua web.
