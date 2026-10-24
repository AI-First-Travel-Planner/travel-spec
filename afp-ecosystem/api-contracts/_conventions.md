---
version: v0.1
status: signed
date: 2026-10-23
---
# _conventions.md — Quy ước chung mọi API contract · afp-ecosystem

> Áp dụng cho MỌI contract trong thư mục này. Đổi file này = cascade tới cả App và Backend (`CASC-E` bắt buộc).
> Quy ước dưới đây **không phụ thuộc stack**; cách hiện thực ghi ở `afp-backend/.claude/rules/04-conventions.md` sau ADR-E02.

## 1. Cấu trúc một file contract

```markdown
---
version: vX.Y
status: signed | pinned
provider: afp-backend
consumers: [afp-app]            # thêm "web" nếu trang web dùng
---
# <domain>-api.md
## 1. Phạm vi                   — feature F-GDn-xx / FL-xx phục vụ
## 2. Endpoint                  — mỗi endpoint một khối: method · path · auth · request · response · lỗi · idempotency
## 3. Mô hình dữ liệu            — kiểu dùng chung trong domain
## 4. Mã lỗi                     — bảng code · HTTP · messageVi · messageEn
## 5. Mock                       — magic value cho môi trường thử
## 6. Changelog                  — version · ngày · thay đổi · CASC-E
```

Mỗi endpoint mới phải có **một dòng** trong [`registry.md`](./registry.md).

## 2. Đường dẫn

`/api/{surface}/v1/{domain}/{resource}` — `{surface}` ∈ `app` · `web`; `{domain}` là domain sở hữu (`account`, `trip`, `itinerary`, `place`…). Máy gọi máy nội bộ: `/internal/**`. Kiểm tra sức khoẻ: `/healthz`.
⏳ quyết-định-tạm — chốt chính thức trong ADR-E02 (stack máy chủ). Đổi = bump file này.

## 3. Envelope

```jsonc
// thành công — một đối tượng
{ "success": true, "data": { "id": "018f…", "name": "Đà Nẵng" } }
// thành công — danh sách (phân trang bắt buộc)
{ "success": true, "data": [ /* … */ ], "pagination": { "limit": 20, "offset": 0, "total": 6 } }
// lỗi
{ "success": false, "error": { "code": "TRIP_DATE_RANGE_INVALID", "messageVi": "…", "messageEn": "…", "details": { "correlationId": "c-018f…" } } }
```

- Mã lỗi `{DOMAIN}_{REASON}` UPPER_SNAKE. Mã mới = sửa contract, không tự chế trong code.
- `messageEn` được `null` ⇒ client dùng `messageVi`, không hiển thị trống.
- Gợi ý thử lại suy từ HTTP 5xx + idempotency, không có field `retriable`.

## 4. Kiểu nguyên thuỷ

| Kiểu | Quy ước |
|---|---|
| ID | UUIDv7, chuỗi |
| Tiền | **VND số nguyên**, field hậu tố `Vnd` (vd `totalVnd`) |
| Thời điểm | ISO 8601 UTC (`2026-11-02T01:30:00Z`) |
| Ngày lịch / giờ địa phương | `YYYY-MM-DD` · `HH:mm` + `timezone` IANA (`Asia/Ho_Chi_Minh`) |
| Toạ độ | `{ "lat": number, "lng": number }` |
| Field JSON | camelCase; giá trị enum snake_case |
| Dữ liệu thiếu | `null` + cờ trạng thái rõ (vd `durationStatus: "unknown"`), **không** dùng `0` thay cho "không biết" (BRULE-ATP-13, 19, 33, 37) |
| Dữ liệu ước tính | field `isEstimate: true` hoặc nhãn nguồn (`source`) — FL-31 |

## 5. Header

| Header | Bắt buộc | Ghi chú |
|---|---|---|
| `Authorization: Bearer <token>` | Endpoint cần đăng nhập | |
| `X-Correlation-Id` | Client gửi; thiếu thì server sinh | Trả lại trong header + `error.details` |
| `Accept-Language: vi\|en` | Không | Mặc định `vi` |
| `Idempotency-Key` | Mọi POST tạo dữ liệu hoặc gọi AI | UUIDv7 do client sinh; thử lại giữ nguyên key |

## 6. Thao tác chạy lâu (tạo lịch trình)

Tạo lịch trình có thể tới 60 giây (NFR-ATP-11). Mặc định ⏳: `POST` trả `202` + `jobId`, client hỏi trạng thái hoặc nhận đẩy. Chốt trong `itinerary-api.md` sau ADR-E03 (AI).

## 7. Trạng thái và version

- `status: signed` — merge PR là ký. `pinned` — đóng băng ở mốc, Ecosystem TL đặt.
- Version `vX.Y`, không hậu tố `-draft`. Mỗi bump: dòng changelog + `CASC-E-NNN` trong `progress/CASCADE-ALERTS.md`.
- **Additive** (thêm field optional, thêm endpoint) ⇒ minor. **Breaking** (đổi tên, xoá, đổi kiểu, đổi nghĩa) ⇒ consumer ACK trước merge.

## 8. Quyền riêng tư

- Không trả mật khẩu, token, dữ liệu nhạy cảm trong response hoặc log.
- Dữ liệu gửi cho nhà cung cấp AI chỉ gồm thông tin chuyến đi cần cho lập lịch; không gửi email, họ tên. Ghi rõ trong contract nào có gọi AI (phục vụ khai Data safety).

## Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 23/10/2026 | Seed | — |
