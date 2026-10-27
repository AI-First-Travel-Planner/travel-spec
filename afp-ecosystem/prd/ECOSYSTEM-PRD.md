# ECOSYSTEM-PRD — AI Travel Planner · v1.1 · 26/10/2026

> **Tầng ecosystem — bản toàn cảnh** (nấc L1, `docs/specflow/WORKFLOW.md` §3, §8). Không lặp lại BRD. Nội dung nghiệp vụ, quy tắc và tiêu chí nghiệm thu nằm ở `Docs-BA/`:
> [BRD v0.9](../../Docs-BA/BRD-ai-travel-planner.md) · [Feature List v2.2](../../Docs-BA/feature-list.md) · [SOW](../../Docs-BA/SOW-ai-travel-planner.md) · [Master Plan v1.2](../../Docs-BA/master-plan.md).
> File này trả lời: **hệ nào làm phần nào** của mỗi feature, và **PRD giai đoạn** nằm ở đâu.

## 1. Hệ trong ecosystem

| Hệ | Thư mục | Bề mặt | Người dùng | Vai trò |
|---|---|---|---|---|
| **App** | `afp-app/` | Ứng dụng Android | Du khách | Giao diện, phiên đăng nhập, bản đồ, lưu cục bộ (GĐ2) |
| **Backend** | `afp-backend/` | API máy chủ · điều phối AI · trang web | Du khách (qua app), người muốn xoá tài khoản (qua web) | Tài khoản, chuyến đi, lập lịch, xếp hạng, chi phí, dữ liệu địa điểm, xoá dữ liệu |
| **Design** | `afp-design/` | — | — | Design spec + export cho App và trang web |

Dịch vụ ngoài (AI, bản đồ, dữ liệu địa điểm, email, đăng nhập Google, thông báo đẩy, thời tiết, lưu trữ ảnh) **chỉ được gọi từ Backend**, trừ đăng nhập Google và bản đồ hiển thị phía App — chốt ở ADR-E.

## 2. Phân bổ feature theo hệ

`●` hệ chủ (build) · `○` hệ tiêu thụ hoặc phần phụ · `—` không chạm

| FL | Tính năng | GĐ | MoSCoW | App | Backend | Ghi chú phân bổ |
|---|---|---|---|---|---|---|
| FL-01 | Tài khoản và đăng nhập | 1 | Must | ● | ● | Email/mật khẩu, Google, xác minh email, đặt lại mật khẩu |
| FL-02 | Hồ sơ du lịch | 1 | Must | ● | ● | |
| FL-03 | Xoá tài khoản | 1 | Must | ● | ● | Tách 2 feature chi tiết: xoá trong app · xoá qua trang web (Backend) |
| FL-04 | Thông tin chuyến đi bắt buộc | 1 | Must | ● | ● | Danh mục điểm đến lấy từ FL-35 |
| FL-05 | Thông tin tuỳ chọn, dữ liệu thiếu | 1 | Must | ● | ● | |
| FL-06 | Phân tích yêu cầu | 1 | Must | — | ● | Không UI |
| FL-07 | Sinh và so sánh phương án | 1 | Must | ● | ● AI | **Mục tiêu số một GĐ1** |
| FL-08 | Phương án thay thế | 1 | Should | ○ | ● AI | |
| FL-09 | Phương tiện và chặng | 1 | Must | ○ | ● | |
| FL-10 | Gợi ý lưu trú | 1 | Should | ○ | ● AI | |
| FL-11 | Gợi ý điểm tham quan | 1 | Must | ○ | ● AI | |
| FL-12 | Gợi ý ăn uống | 1 | Should | ○ | ● AI | |
| FL-13 | Ước tính chi phí | 1 | Must | ○ | ● | |
| FL-14 | Giờ mở cửa, thời lượng | 1 | Must | ○ | ● | Bộ kiểm ràng buộc tất định, không để AI tự kiểm; App hiển thị cảnh báo và "gợi ý chưa xếp giờ" |
| FL-15 | Lưu, mở lại, chọn lịch trình | 1 | Must | ● | ● | |
| FL-16 | Chỉnh sửa thủ công | 1 | Must | ● | ● | |
| FL-17 | Bản đồ và tuyến | 1 | Must | ● | ○ | |
| FL-18 | Thứ tự điểm đến | 1 | Should | ● | ● | |
| FL-20 | Tạo lại lịch trình | 1 | Could | ○ | ● AI | |
| FL-30 | Liên kết nhà cung cấp | 1 | Could | ● | ○ | |
| FL-31 | Bảo mật, quyền riêng tư | 1 | Must | ● | ● | NFR — gắn vào mọi task liên quan |
| FL-32 | Hiệu năng, sẵn sàng | 1 | Must | ○ | ● | NFR — đo trước cổng M1 |
| FL-33 | Đánh giá chất lượng | 1 | Must | — | ● | Bộ 20 chuyến = `afp-backend/evals/` |
| FL-34 | Phát hành Google Play | 1 | Must | ● | ○ | Trang chính sách thuộc Backend |
| FL-35 | Dữ liệu 6 điểm đến | 1 | Must | — | ● | |
| FL-36 | Hướng dẫn người dùng mới | 1 | Should | ● | — | |
| FL-19 | Tối ưu theo yêu cầu | 2 | Should | ○ | ● AI | |
| FL-21 | Chatbot chỉnh lịch | 2 | Must | ● | ● AI | |
| FL-22 | Offline | 2 | Should | ● | ○ | |
| FL-28 | Chi tiêu thực tế | 2 | Should | ● | ● | |
| FL-29 | Nhắc lịch trình | 2 | Should | ● | ● | Thông báo đẩy |
| FL-37 | Tối ưu mọi điểm dừng | 2 | Should | ○ | ● | |
| FL-23 | GPS, cảnh báo trễ | 3 | Should | ● | ● | Chờ Q-07 |
| FL-24 | Thời tiết | 3 | Should | ○ | ● | |
| FL-25 | Cộng đồng | 3 | Should | ● | ● | Chờ Q-08 |
| FL-26 | Gợi ý cộng đồng | 3 | Should | ○ | ● AI | Chờ Q-30 |
| FL-27 | Chuyến đi nhóm | 3 | Could | ● | ● | Chờ Q-09 |

## 3. PRD giai đoạn (L1 chi tiết)

| Giai đoạn | File | Trạng thái | Cổng |
|---|---|---|---|
| GĐ1 | `PRD-GD1.md` | v2.2 (mẫu PRD-GD-TEMPLATE, 26/10) — chủ dự án duyệt checkpoint 23/10; hiệu lực khi PR merge | M1 |
| GĐ2 | `PRD-GD2.md` | Chưa tạo | M2 |
| GĐ3 | `PRD-GD3.md` | Chưa tạo (sau khi Q-07/08/09/30 chốt) | M3 |

Chuẩn PRD giai đoạn: [`PRD-GD-TEMPLATE.md`](./PRD-GD-TEMPLATE.md).

## 4. Luồng chính GĐ1 (walking skeleton)

```mermaid
sequenceDiagram
    actor U as Du khách
    participant A as App
    participant B as Backend
    participant AI as Dịch vụ AI
    participant D as Dữ liệu địa điểm
    U->>A: Nhập chuyến đi (FL-04, 05)
    A->>B: Tạo chuyến đi
    B->>B: Phân tích yêu cầu (FL-06)
    B->>D: Lấy địa điểm, giờ mở cửa, thời lượng, giá (FL-14, 35)
    B->>AI: Sinh ứng viên phương án (FL-07)
    B->>B: Kiểm ràng buộc tất định + ước tính chi phí + xếp hạng (FL-13, 14)
    B-->>A: ≤3 phương án
    U->>A: Chọn và lưu (FL-15)
    A->>B: Lưu phương án đã chọn
```

## 5. Changelog

| Phiên bản | Ngày | Thay đổi | Nguồn |
|---|---|---|---|
| v1.1 | 26/10/2026 | Đồng bộ phiên bản tham chiếu (BRD v0.9, PRD-GD1 v2.2); bỏ liên kết `README.md` không tồn tại. Không đổi phân bổ | BRD v0.9 · PRD-GD1 v2.2 |
| v1.0 | 23/10/2026 | Tạo — phân bổ 37 feature theo hệ | FL v2.2 · Master Plan v1.2 |
