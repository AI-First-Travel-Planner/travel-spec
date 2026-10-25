# Tech Stack Rules — afp-app (Android)

> ⏳ **CHƯA CHỐT** — chờ ADR-E01 (stack app), ADR-E05 (bản đồ), ADR-E06 (đăng nhập Google), trước khi dựng khung app.
> Trong lúc chờ: **không thêm package nào** (hard rule #5). Spike có nhãn đặt ở `spikes/`, không merge.
> Mobile TL sở hữu file này. Điền ngay sau khi ADR `Accepted`, cùng PR với ADR.

## Nền tảng
- Hướng: native Android hay đa nền tảng: `<điền>` · ngôn ngữ + phiên bản (ghim): `<điền>`
- minSdk: `<điền>` · **targetSdk: theo yêu cầu Google Play hiện hành tại thời điểm nộp** (kiểm lại trước khi nộp xin production)
- Đóng gói: **AAB** · ký bằng Play App Signing

## Kiến trúc
- State: `<điền>` · Routing/deep link: `<điền>` · DI: `<điền>`
- Gọi API: một client typed theo contract; interceptor gắn `Authorization`, `X-Correlation-Id`, `Accept-Language`, `Idempotency-Key`; chuẩn hoá lỗi envelope
- **Không gọi API trong widget/view** — qua repository → state

## Lưu trữ và bảo mật
- Token chỉ ở kho bảo mật của hệ điều hành (Keystore-backed). **Cấm** lưu token ở preferences thường
- Cache lịch trình offline (FL-22, GĐ2): mã hoá; nguồn chân lý ở máy chủ

## Dịch vụ phía app
| Dịch vụ | SDK (ghim) | Vì sao | ADR |
|---|---|---|---|
| Đăng nhập Google | `<điền>` | FL-01 | E06 |
| Bản đồ hiển thị | `<điền>` | FL-17 | E05 |
| Crash / analytics | `<điền>` | Vận hành; **phải khai Data safety** | E01 |

## Test
- Unit + widget/UI test: `<điền>` · ảnh chụp máy thật cho mọi thay đổi UI (rule 08)
- Coverage dòng tối thiểu: **≥70% toàn hệ · ≥85% cho luồng tạo chuyến đi và xoá tài khoản** (DECISIONS 25/10), đo ở CI

## Dependency đã duyệt
| Package | Pin | Vì sao (1 dòng) | License | Duyệt (ai · ngày) |
|---|---|---|---|---|
