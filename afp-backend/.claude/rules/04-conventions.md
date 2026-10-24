# Conventions — afp-backend

> Shape API theo `../afp-ecosystem/api-contracts/_conventions.md` — **nguồn duy nhất**. File này chỉ thêm quy ước phía máy chủ.
> Cách hiện thực theo framework (interceptor, filter…) điền sau ADR-E02.

## Envelope và lỗi
- Mọi response đi qua **một** chỗ bọc envelope `{success, data}` / `{success:false, error}`. Không rải `{success: …}` trong handler.
- Nghiệp vụ báo lỗi bằng exception có `code` `{DOMAIN}_{REASON}`; một bộ xử lý chung map sang HTTP + envelope.
- Mã lỗi mới = sửa contract trước (rule 09), không tự chế.
- `X-Correlation-Id`: nhận hoặc sinh ở middleware → gắn mọi dòng log → trả header + `error.details.correlationId`.

## Dữ liệu
- JSON camelCase · cột lưu trữ snake_case · enum value snake_case · mã lỗi UPPER_SNAKE.
- Tiền là **VND số nguyên**. Thời điểm UTC; ngày/giờ địa phương kèm `timezone`.
- **Thiếu ≠ 0**: dữ liệu không biết lưu `null` + trạng thái rõ; không thay bằng 0 hoặc giá trị đoán (BRULE-ATP-13, 19, 33, 37).
- Enum-first: không so sánh chuỗi trần trong logic.

## Idempotency
- Mọi POST tạo dữ liệu hoặc gọi AI nhận `Idempotency-Key`; cùng key ⇒ cùng kết quả, không gọi AI lần hai.
- Ghi nhiều bảng trong một transaction.

## Bảo mật và quyền riêng tư (FL-31, TR-ATP-05)
- Mật khẩu băm bằng thuật toán chuyên dụng cho mật khẩu; không lưu dạng đọc được.
- Không log: mật khẩu, token, email, vị trí, prompt chứa dữ liệu người dùng.
- Dữ liệu gửi nhà cung cấp AI: chỉ thông tin chuyến đi cần cho lập lịch.
- Xoá tài khoản: xoá dữ liệu đang dùng ngay; bản sao lưu theo chu kỳ Q-25.
- Kiểm quyền theo đối tượng: người dùng chỉ đọc/sửa chuyến đi của mình.

## Commit và TDD
- Theo `06-commit-style.md`. `test(TASK-NNN)` đỏ trước `feat(TASK-NNN)` xanh (trừ khi `00-authority` §B).
- `spec(...)` commit riêng.

## Definition of Done
- [ ] Test của task xanh + toàn bộ suite xanh · lint + kiểm kiểu sạch · build sạch
- [ ] Migration chạy sạch từ đầu (nếu chạm lưu trữ)
- [ ] Task có AI: eval case liên quan đạt ngưỡng (rule 07)
- [ ] `registry.md` đổi status endpoint (nếu task đóng endpoint)
- [ ] Journal ghi · commit đúng tiền tố · agent `reviewer` APPROVE
