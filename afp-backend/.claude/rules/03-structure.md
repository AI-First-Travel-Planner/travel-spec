# Structure Rules — afp-backend

> Cây thư mục mã nguồn chi tiết điền sau ADR-E02. Các ranh giới dưới đây **không phụ thuộc stack**.
> ⏳ Bảng module là **đề xuất lúc dựng scaffold (23/10)** — Backend TL xác nhận hoặc sửa khi audit harness ở nhóm Nền; sau đó đổi = ADR-BE.

## Ranh giới domain (module)

| Module | Sở hữu | Feature |
|---|---|---|
| `account` | Người dùng, đăng nhập, hồ sơ, xoá tài khoản | FL-01, 02, 03 |
| `trip` | Chuyến đi, danh mục điểm đến, phân tích yêu cầu | FL-04, 05, 06 |
| `planner` | Sinh ứng viên (gọi AI), **bộ kiểm ràng buộc tất định**, xếp hạng, phương án thay thế, tạo lại | FL-07, 08, 14, 20 |
| `costing` | Ước tính chi phí, dự phòng, phần vượt ngân sách | FL-13 |
| `place` | Dữ liệu địa điểm 6 điểm đến, giờ mở cửa, thời lượng, giá, liên kết nhà cung cấp | FL-10, 11, 12, 30, 35 |
| `routing` | Tuyến, thời gian, khoảng cách, thứ tự điểm đến | FL-09, 17, 18 |
| `itinerary` | Lưu, mở lại, chỉnh sửa thủ công | FL-15, 16 |
| `web` | Trang xoá tài khoản + chính sách quyền riêng tư | FL-03, 34 |
| `community` | Trang cá nhân cộng đồng, theo dõi, chặn, ẩn, báo cáo, chia sẻ chuyến, bảng tin, thích, bình luận, chép chuyến, đã lưu, chấm sao địa điểm; đọc Trip, Itinerary, Place qua service (CR-007, Bình chốt 17/12/2026) | FL-25 |
| `integrations` | Adapter duy nhất tới dịch vụ ngoài (AI, dữ liệu, bản đồ, email) | — |

## Luật lớp (bắt buộc)

1. **Chỉ `integrations/` gọi dịch vụ ngoài.** Module nghiệp vụ gọi qua interface; mỗi adapter có bản thật + bản mock (ADR-E07).
2. **Logic quyết định là hàm thuần**: kiểm ràng buộc lịch, tính chi phí, xếp hạng — không I/O, test được bằng dữ liệu cố định.
3. **AI chỉ chọn từ dữ liệu đã cấp.** Đầu ra AI luôn qua bộ kiểm ràng buộc trước khi tới người dùng; địa điểm không có trong dữ liệu ⇒ loại.
4. Module không đọc thẳng bảng của module khác — gọi qua service của module đó.
5. Controller/handler không chứa nghiệp vụ; chỉ map request ↔ DTO và gọi service.
6. Đường dẫn API theo `afp-ecosystem/api-contracts/_conventions.md` §2; không hardcode chuỗi path rải rác — gom một chỗ.

## Thư mục ngoài mã nguồn

```
afp-backend/
├── docs/specs/{PRD.md, architecture.md, TEST_PLAN.md, tasks/}
├── docs/progress/{BLOCKERS.md, DEPLOYS.md, bugs/, journal/}
├── prompts/        prompt có version — đổi = commit spec(prompt)
├── evals/          bộ đánh giá AI, gồm bộ 20 chuyến FL-33
├── spikes/         thử nghiệm có nhãn, không merge vào mã chính
├── scripts/        hook-*.sh
└── sprints/
```
