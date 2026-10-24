# afp-app — Claude Code context

## Project
- AI Travel Planner — ứng dụng Android cho du khách lập lịch trình trong nước, 6 điểm đến · bắt buộc phát hành Google Play
- Lịch: GĐ1 23/10→12/11/2026 (cổng M1) · closed testing 26/10→09/11 · xin production 09/11 · công khai trước 19/11 · GĐ2 →19/11 · GĐ3 →26/11
- Specs: `docs/specs/PRD.md` · `architecture.md` · `TEST_PLAN.md` · `RELEASE-GOOGLE-PLAY.md` · `tasks/` · design: `../afp-design/app/`
- Nguyên tắc: AI đề xuất, người dùng quyết định · hiện rõ dữ liệu thiếu ("chưa xác định", "chưa gồm", "ước tính chưa đủ") · không tự đổi lịch trình

## Ecosystem
- Thuộc `../afp-ecosystem` — toàn cảnh `prd/ECOSYSTEM-PRD.md`, PRD giai đoạn `prd/PRD-GDn.md`, nghiệp vụ gốc `../Docs-BA/`
- CONSUMER contract trong `../afp-ecosystem/api-contracts/` — không parse field ngoài contract, thiếu field ⇒ ESCALATION, không tự chế
- Không gọi thẳng dịch vụ AI, dữ liệu địa điểm, email — chỉ qua Backend (ngoại lệ chốt ở ADR-E05/E06: bản đồ hiển thị, đăng nhập Google)

## Rules — tự nạp từ `.claude/rules/`, KHÔNG `@import`
- 🔴 `00-authority.md` thắng khi xung đột — chủ dự án chốt tại chỗ = đã duyệt, agent ghi vết rồi làm tiếp
- `01` hard rules · `02` stack (⏳ chờ ADR-E01) · `03` cấu trúc · `04` quy ước · `05` lệnh · `06` commit · `08` design · `09` ecosystem

## Quy trình
- `/task-write` → `/task-review` (PASS) → `/implement-task` → agent `reviewer` → `/finish-task` · bug: `/fix-bug` · bản build: `/deploy`
- Quy trình đầy đủ: `../docs/specflow/WORKFLOW.md` · thay đổi: `../docs/specflow/NEW-FEATURE-WORKFLOW.md`

## Current Sprint
- S0 (23–25/10): ADR-E01/E05/E08 · tài khoản Play + ≥12 người thử · khung app đăng nhập + tạo chuyến đi · audit harness
- Blockers: `docs/progress/BLOCKERS.md`
