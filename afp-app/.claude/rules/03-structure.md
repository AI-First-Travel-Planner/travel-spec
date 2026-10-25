# Structure Rules — afp-app

> Cây thư mục chi tiết điền sau ADR-E01. Các ranh giới dưới đây không phụ thuộc stack.
> ⏳ Bảng feature là **đề xuất lúc dựng scaffold (23/10)** — Mobile TL xác nhận khi audit harness ở nhóm Nền; sau đó đổi = ADR-AP.

## Feature-first

| Feature (thư mục) | Màn / luồng | FL |
|---|---|---|
| `auth` | Đăng ký, đăng nhập, Google, xác minh email, đặt lại mật khẩu | FL-01 |
| `profile` | Hồ sơ du lịch, xoá tài khoản | FL-02, 03 |
| `trip_create` | Nhập chuyến đi bắt buộc + tuỳ chọn | FL-04, 05 |
| `itinerary_options` | Chờ AI, so sánh ≤3 phương án, chi phí, phần "chưa gồm" | FL-07, 08, 10–13 |
| `itinerary` | Lưu, mở lại, sửa tay | FL-15, 16, 20 |
| `map` | Bản đồ, tuyến, thứ tự điểm đến | FL-17, 18 |
| `onboarding` | Hướng dẫn lần đầu | FL-36 |
| `core` | Network client, lỗi, token, design system, l10n | — |

## Luật lớp (bắt buộc)

1. Mỗi feature chia **presentation → state → domain → data**; phụ thuộc một chiều, không import ngược.
2. **Chỉ tầng data gọi API**, qua client typed của `core`. View không gọi API, không parse JSON.
3. Feature không import nội bộ feature khác — dùng chung qua `core`.
4. Package ngoài import ở **đúng một file seam** trong `core` (vd bản đồ, đăng nhập Google) — đổi nhà cung cấp chỉ sửa một chỗ.
5. Chuỗi hiển thị qua l10n, không hardcode trong view.

## Thư mục ngoài mã nguồn

```
afp-app/
├── docs/specs/{PRD.md, architecture.md, TEST_PLAN.md, RELEASE-GOOGLE-PLAY.md, tasks/}
├── docs/progress/{BLOCKERS.md, DEPLOYS.md, bugs/, journal/}
├── spikes/
├── scripts/
└── sprints/
```
