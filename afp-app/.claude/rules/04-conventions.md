# Conventions — afp-app

> Shape API theo `../afp-ecosystem/api-contracts/_conventions.md` — nguồn duy nhất. Cách hiện thực điền sau ADR-E01.

## Dữ liệu từ máy chủ
- Chỉ đọc field có trong contract; field lạ bỏ qua an toàn, không parse.
- `null` + trạng thái thiếu ⇒ hiển thị đúng nhãn BRD: "chưa xác định", "chưa gồm", "ước tính chưa đủ" — **không hiện 0** thay cho "không biết".
- Tiền VND số nguyên ⇒ định dạng `1.250.000 ₫` ở tầng hiển thị; không làm tròn lại.
- `messageEn` null ⇒ dùng `messageVi`; không hiện chuỗi trống.
- Lỗi về dạng một kiểu `Failure` (mạng, 4xx theo `code`, 5xx, chưa đăng nhập); không throw xuyên lớp.

## Trạng thái màn hình
Mọi màn có dữ liệu từ máy chủ hiện đủ **4 trạng thái**: đang tải · rỗng · lỗi (có thử lại) · mất mạng.
Màn chờ AI tạo lịch trình (tới 60s, NFR-ATP-11): có tiến trình, cho huỷ, không khoá cả app.

## Idempotency và thử lại
- POST tạo dữ liệu hoặc gọi AI gửi `Idempotency-Key`; thử lại **giữ nguyên key**.
- Thử lại tự động tối đa 1 lần sau refresh token; không vòng lặp.

## Bảo mật và quyền riêng tư (FL-31, TR-ATP-05)
- Token ở kho bảo mật hệ điều hành. Không log token, email, vị trí.
- Xin quyền **đúng lúc cần**, kèm giải thích; từ chối quyền thì tính năng khác vẫn chạy.
- Xoá tài khoản có trong app (FL-03), 2 bước xác nhận, đăng xuất sau khi xoá.

## Accessibility
- Vùng chạm ≥ 48dp · cỡ chữ hệ thống 130% không vỡ bố cục · nội dung có mô tả cho trình đọc màn hình.

## Commit và TDD
- Theo `06-commit-style.md`. `test(TASK-NNN)` đỏ trước `feat(TASK-NNN)` xanh (trừ khi `00-authority` §B).

## Definition of Done
- [ ] Test của task xanh + toàn bộ suite xanh · lint sạch · build debug + release sạch
- [ ] 4 trạng thái màn hình có test hoặc ảnh chụp
- [ ] Ảnh chụp **máy thật** cho thay đổi UI, đối chiếu design page (rule 08)
- [ ] Journal ghi · commit đúng tiền tố · agent `reviewer` APPROVE
