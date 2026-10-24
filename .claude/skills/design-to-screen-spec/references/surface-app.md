# Surface module — APP MOBILE (Flutter, iOS + Android)

## Bối cảnh cố định
- Canvas dp (ví dụ 390×844) — **layout linh hoạt theo MediaQuery, KHÔNG scale cứng theo tỉ lệ như kiosk** (app chạy trên trăm loại màn).
- Persona đại diện + hàm ý ergonomics (thao tác một tay, chữ rõ, luồng ngắn). Touch target ≥ 48dp (chuẩn Material).
- Nguyên tắc theo vùng nếu design system có (ví dụ: vùng AI chủ động vs vùng dữ liệu y tế + disclaimer bắt buộc) — token tách theo vùng trong DESIGN-TOKENS.
- Phiên cá nhân: điều kiện truy cập per màn (public / đã đăng nhập); guard `PII-EXPOSED` cho copy demo lộ định danh nguyên vẹn (app qua store review + máy thật người dùng).

## Mục riêng trong tech spec từng màn
- Điều kiện truy cập + hành vi khi chưa đăng nhập.
- **Deep link**: màn là đích của push notification/link ngoài → route + tham số nhận vào.
- Form validate rule đọc được từ design; màn realtime ghi rõ dữ liệu nào cập nhật trực tiếp.
- Font scale hệ thống không vỡ layout ở màn dữ liệu quan trọng — đưa vào checklist nghiệm thu.

## MOTION-SPEC riêng app
- **Page transition giữa màn là hạng mục bắt buộc** (design có → trích; không có → `TODO-MOTION`, mặc định transition hệ thống). Reduce motion: tắt trang trí, giữ chức năng (đếm ngược OTP/giữ chỗ).

## Phase 5 riêng app
- Gallery preview responsive; mỗi screen widget nhận `MediaQuery` thật, không fix kích thước.
- Ảnh export ×2/×3 cho mật độ mobile.
