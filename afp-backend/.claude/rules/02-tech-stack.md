# Tech Stack Rules — afp-backend

> ⏳ **CHƯA CHỐT** — chờ ADR-E02 (stack máy chủ), ADR-E03 (AI), ADR-E04 (dữ liệu địa điểm), ADR-E06 (xác thực, email), hạn 25/10/2026.
> Trong lúc chờ: **không thêm package nào** (hard rule #5), không dựng framework. Được làm: spike có nhãn `spike` trong thư mục `spikes/`, không merge vào code chính.
> TL sở hữu file này. Điền ngay sau khi ADR `Accepted`, cùng PR với ADR.

## Nền tảng
- Ngôn ngữ + phiên bản (ghim): `<điền>`
- Framework: `<điền>`
- Lưu trữ chính: `<điền>` · migration: `<điền>` (forward-only)
- Hạ tầng triển khai: `<điền>` · môi trường: `dev` · `staging` · `prod`

## Validation, log, cấu hình
- Validation request: `<điền>`
- Log có `correlationId`; **không log** mật khẩu, token, email, vị trí, nội dung prompt có dữ liệu người dùng
- Cấu hình qua biến môi trường; bí mật qua kho bí mật, không commit `.env`

## AI và dịch vụ ngoài (rule 07 + ADR-E07 mock-first)
| Dịch vụ | Nhà cung cấp | Gói/SDK (ghim) | Mock | ADR |
|---|---|---|---|---|
| AI sinh phương án | `<điền>` | | ✅ | E03 |
| Dữ liệu địa điểm | `<điền>` | | ✅ | E04 |
| Bản đồ / tuyến | `<điền>` | | ✅ | E05 |
| Email | `<điền>` | | ✅ | E06 |
| Đăng nhập Google | `<điền>` | | — | E06 |

## Test
- Unit + integration: `<điền>` · coverage tối thiểu: `<điền>`
- Eval AI: `evals/` (rule 07)

## Dependency đã duyệt
| Package | Pin | Vì sao (1 dòng) | License | Duyệt (ai · ngày) |
|---|---|---|---|---|
