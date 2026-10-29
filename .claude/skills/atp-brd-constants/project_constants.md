# project_constants — AI Travel Planner

## Bắt buộc

- **project:** AI Travel Planner (thư mục ai-first-planner) — không có mã hợp đồng
- **client:** Dự án sản phẩm — chủ dự án Sang là người ký duy nhất. Không có khách hàng ngoài, không đưa chi phí vào tài liệu.
- **source_priority:** `Docs-BA/feature-list.md` thắng requirements.md và research.md khi vênh; không truy cập Notion.

### modules

| Mã | Tên | Module page |
|---|---|---|
| ATP | AI Travel Planner (toàn sản phẩm) | Docs-BA/feature-list.md · Docs-BA/master-plan.md |

Dải số theo nhóm nghiệp vụ (FR/BR/SR/AC): 01–09 Tài khoản và hồ sơ · 10–19 Tạo chuyến đi · 20–29 Lập lịch trình AI · 30–39 Lưu và chỉnh sửa lịch trình · 40–49 Bản đồ, tuyến đường, thứ tự điểm đến · 50–59 Gợi ý thời gian thực · 60–69 Mạng xã hội · 70–79 Gợi ý RAG · 80–89 Chuyến đi nhóm · 90–99 Quản lý chi phí · 100–109 Thông báo · 110–119 Tuân thủ phát hành (Google Play).
Riêng NFR: 01–09 bảo mật và dữ liệu · 10–19 hiệu năng và sẵn sàng · 20–29 chất lượng AI.

### terminology_locked

| Thuật ngữ | Ghi chú |
|---|---|
| Chuyến đi | Thực thể gốc do người dùng tạo |
| Điểm đến | Địa danh du lịch tại Việt Nam, không theo đơn vị hành chính; không gọi là "thành phố" |
| Lịch trình | Kế hoạch theo ngày của một chuyến đi; là phương án người dùng đã chọn |
| Phương án | Một lịch trình do AI đề xuất (tối đa 3, kể cả phương án thay thế) |
| Gợi ý chưa xếp giờ | Địa điểm thiếu thời lượng, nằm ngoài lịch có giờ |
| Hoạt động | Một mục trong lịch trình (ngày, giờ, địa điểm) |
| Hoạt động cố định | Hoạt động người dùng đánh dấu, AI không di chuyển hoặc xoá |
| Hồ sơ du lịch | Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường tuỳ chọn |
| Chi phí ước tính | Mọi giá do hệ thống đưa ra đều là ước tính |

### terminology_banned

- đồ án, sinh viên, giảng viên, ngày bảo vệ, hội đồng, Sponsor — tài liệu viết như dự án sản phẩm thật
- "thành phố" khi nói về nơi người dùng đi — dùng "điểm đến"

### signers

| Vai | Họ tên | Chức vụ |
|---|---|---|
| BA, PM, Business owner | Sang | Chủ dự án |

## Tuỳ chọn

- **emoji_in_docs:** yes
- **pending_marker:** mã Q-xx, không dùng ❓ (chủ dự án yêu cầu 22/10/2026)
- **milestone:** ngày ra mắt N trên Google Play production; mốc ghi dạng "N − n tuần"
- **sow_ref:** SOW-xx (khi SOW có); trước đó dùng feature-list.md FL-xx
- **session_ref:** Phỏng vấn 15/10/2026 — research.md, chủ đề "<tên chủ đề>"
- **date_format:** dd/MM/yyyy
- **doc_language:** vi
- **brd_output:** Docs-BA/BRD-ai-travel-planner.md (Markdown, không dùng Notion)
- **voice:** câu ngắn; không viết tắt chưa giải thích; không dùng mã FR-xx của requirements.md trong thân văn, chỉ ở cột Nguồn
- **integrations:** Dịch vụ AI · Bản đồ và tuyến đường · Dữ liệu địa điểm, giờ mở cửa, thời lượng, giá, đánh giá · Gửi email · Đăng nhập Google · Google Play — nhà cung cấp chọn ở PRD
