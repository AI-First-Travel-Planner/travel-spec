# Page (web): Yêu cầu xoá tài khoản · `web/account-deletion`

| | |
|---|---|
| Feature | F-GD1-09 · FL-03 (Must · Nền) — lane backend, giao Bichla |
| Mã BRD | FR-ATP-110 · BRULE-ATP-42, 49 · BG-06 · NFR-GD1-02, 05, 08, 10 · AC-F09.1–F09.5 |
| Quyết định | DECISIONS 23/10/2026 (PRD-GD1 v1.3): xoá qua web = form + mã email, xử lý tay ≤7 ngày (OQ-10) |
| Vai trò | CTK (chủ tài khoản qua web, không mở app) |
| Contract | ⏳ theo contract `account-api.md` surface `web` (chưa có) — gửi mã xác minh, ghi nhận yêu cầu xoá |
| Gate | PRD §7.10: "mẫu tối giản, miễn điều kiện 1+2 của cổng" — spec này thống nhất câu chữ, **không chặn** thi công nhóm việc Nền |
| Export | Không yêu cầu (miễn điều kiện 2) |

## Mục đích
Trang công khai, liên kết từ trang Google Play, cho chủ tài khoản gửi yêu cầu xoá tài khoản **của chính mình** mà không cần mở app: nhập email → nhận mã xác minh qua email → nhập mã → yêu cầu được ghi nhận → đội vận hành xử lý thủ công, hoàn tất trong tối đa 7 ngày, báo kết quả qua email. Áp cho cả tài khoản Google (không có mật khẩu).

## Layout
Một trang, một cột, rộng tối đa ~640px, lề 16px trên điện thoại; tiếng Việt.

1. **Đầu trang:** tên ứng dụng như trên Google Play `{TÊN ỨNG DỤNG}` + tên nhà phát triển (DQ-18) · tiêu đề H1 "Yêu cầu xoá tài khoản".
2. **Cách xoá** (đoạn ngắn): "Bạn có thể xoá tài khoản ngay trong ứng dụng: Tài khoản → Xoá tài khoản. Nếu không mở được ứng dụng, gửi yêu cầu tại trang này."
3. **Các bước** (danh sách đánh số): "1. Nhập email của tài khoản. 2. Nhập mã xác minh chúng tôi gửi tới email đó. 3. Chúng tôi xoá tài khoản trong tối đa 7 ngày và báo kết quả qua email."
4. **Form bước 1:** nhãn "Email tài khoản" · ô email · nút "Gửi mã xác minh".
5. **Form bước 2** (hiện sau bước 1, bước 1 thu gọn còn email + liên kết "Đổi email"): nhãn "Mã xác minh" · ô mã · liên kết "Gửi lại mã" · nút "Gửi yêu cầu xoá".
6. **Kết quả:** khối xác nhận MSG-WEB-DEL-DONE thay form.
7. **Dữ liệu bị xoá và thời hạn** (luôn hiện, AC-F09.4):
   - "Khi yêu cầu được xử lý, dữ liệu đang dùng bị xoá ngay: tài khoản, email, Hồ sơ du lịch, mọi chuyến đi, lịch trình."
   - "Bản sao lưu và nhật ký hệ thống được xoá trong tối đa 30 ngày sau đó. Bản sao lưu chỉ dùng để phục hồi khi hệ thống gặp sự cố."
   - "Tài khoản đã xoá không khôi phục được."
   - Dữ liệu ở nhà cung cấp xử lý (AI, email): Chờ quyết (OQ-27) — giữ chỗ.
8. **Chân trang:** liên kết "Chính sách quyền riêng tư" (`web/privacy-policy`) · "Liên hệ: {EMAIL LIÊN HỆ}" (DQ-18).

## Components Used
Thành phần HTML ngữ nghĩa: `form`, `label`, `input type=email`, `input` mã (`inputmode=numeric` nếu mã là số — theo contract), `button`; khối thông báo `role="alert"` cho lỗi, `role="status"` cho thành công. Token: dùng chung tên token `MASTER.md` §3 (giá trị chờ brand).

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút đang bấm vô hiệu + chữ "Đang gửi…" | — |
| Rỗng | Form bước 1 trống | — |
| Lỗi | Lỗi tại trường (bảng thông điệp) · lỗi máy chủ: "Đã có lỗi xảy ra. Vui lòng thử lại." + mã tham chiếu | "Thử lại" |
| Mất mạng | "Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại." | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Email | Bắt buộc, đúng định dạng | AC-F09.3 | ⏳ | "Nhập email." |
| Mã xác minh | Bắt buộc; độ dài, thời hạn, số lần sai tối đa: Chờ quyết (DQ-10, OQ-16) | AC-F09.3 · lifecycle "Đã nhận → Hết hạn" | ⏳ | "Nhập mã xác minh." |
| Trạng thái yêu cầu | Đã nhận → Đã xác minh → Đã xoá · Đã nhận → Hết hạn | PRD §9 | ⏳ | — |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Gửi mã xác minh" | Máy chủ gửi mã tới email → hiện bước 2 với MSG-WEB-CODE-SENT (AC-F09.3) |
| … email không có tài khoản | MSG-WEB-EMAIL-NOT-FOUND, không gửi mã (AC-F09.3; DQ-04 đã đóng 26/10/2026) |
| "Gửi lại mã" | Gửi mã mới (giới hạn tần suất OQ-16) |
| "Gửi yêu cầu xoá" — mã đúng | Yêu cầu chuyển "Đã xác minh" → khối MSG-WEB-DEL-DONE (AC-F09.3, F09.5) |
| … mã sai | MSG-WEB-CODE-WRONG, không ghi nhận |
| … mã hết hạn | MSG-WEB-CODE-EXPIRED, cho "Gửi lại mã" |
| "Đổi email" | Về bước 1 |

## Thông điệp (nguyên văn)
| Mã | Chữ | Vị trí |
|---|---|---|
| — | "Nhập email." / "Email không đúng định dạng." | Dưới ô email |
| — | "Nhập mã xác minh." | Dưới ô mã |
| MSG-WEB-CODE-SENT | "Chúng tôi đã gửi mã xác minh tới {email}. Mở email và nhập mã vào ô bên dưới." | Trên ô mã |
| MSG-WEB-EMAIL-NOT-FOUND | "Email này chưa có tài khoản." | Dưới ô email |
| MSG-WEB-CODE-WRONG | "Mã xác minh không đúng. Kiểm tra lại email mới nhất." | Dưới ô mã |
| MSG-WEB-CODE-EXPIRED | "Mã xác minh đã hết hạn. Bấm \"Gửi lại mã\" để nhận mã mới." | Dưới ô mã |
| MSG-WEB-DEL-DONE | "Đã ghi nhận yêu cầu xoá tài khoản {email}. Chúng tôi sẽ hoàn tất trong tối đa 7 ngày và báo kết quả qua email này." | Khối kết quả |
| Lỗi chung | "Đã có lỗi xảy ra. Vui lòng thử lại." · "Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại." | Khối thông báo |

## Quy tắc nghiệp vụ
BRULE-ATP-49 · BRULE-ATP-42 · AC-F09.1 (kết quả giống xoá trong app) · AC-F09.5 (Sang hoặc Bichla xử lý thủ công ≤7 ngày, báo qua email) · NFR-GD1-08 / OQ-16 (chống lạm dụng) · NFR-GD1-10 (HTTPS). Yêu cầu chỉ được ghi nhận khi mã đúng. Quy trình vận hành xử lý yêu cầu: tài liệu vận hành (BG-05), ngoài design.

## Sự kiện / API (theo contract)
- Gửi mã xác minh tới email · xác nhận mã và ghi nhận yêu cầu xoá · (vận hành) đánh dấu đã xoá và gửi email kết quả.

## AC hiển thị (WHO → ACTION → RESULT)
- CTK → mở trang từ liên kết trên Google Play, không đăng nhập → thấy form và phần dữ liệu bị xoá (AC-F09.2, F09.4).
- CTK tài khoản Google → nhập email, nhận mã, nhập đúng → thấy MSG-WEB-DEL-DONE (AC-F09.3).
- CTK → nhập mã sai → không ghi nhận (AC-F09.3).
- CTK → sau ≤7 ngày nhận email kết quả; đăng nhập app không được, không còn dữ liệu (AC-F09.1, F09.5).
