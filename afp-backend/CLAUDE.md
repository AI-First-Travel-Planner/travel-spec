# afp-backend — Claude Code context

## Project
- AI Travel Planner — máy chủ: tài khoản, chuyến đi, lập lịch AI, xếp hạng, chi phí, dữ liệu 6 điểm đến, xoá dữ liệu + trang web xoá tài khoản/chính sách quyền riêng tư
- Giai đoạn: GĐ1 (cổng M1) · GĐ2 (M2) · GĐ3 (M3), không chia lịch theo ngày · mục tiêu số một GĐ1: AI tạo được lịch trình (FL-07)
- Specs: `docs/specs/PRD.md` · `architecture.md` · `TEST_PLAN.md` · `tasks/` · evals AI: `evals/` · prompts: `prompts/`
- Nguyên tắc: AI đề xuất, người dùng quyết định · không đoán dữ liệu thiếu · ràng buộc lịch kiểm bằng code tất định, không giao cho AI

## Ecosystem
- Thuộc `../afp-ecosystem` — toàn cảnh `prd/ECOSYSTEM-PRD.md`, PRD giai đoạn `prd/PRD-GDn.md`, nghiệp vụ gốc `../Docs-BA/`
- PROVIDER mọi contract trong `../afp-ecosystem/api-contracts/` · consumer: afp-app, trang web
- Đổi contract: theo `09-ecosystem.md` (cặp PR spec + impl, `CASC-E`)

## Rules — tự nạp từ `.claude/rules/`, KHÔNG `@import`
- 🔴 `00-authority.md` thắng khi xung đột — chủ dự án chốt tại chỗ = đã duyệt, agent ghi vết rồi làm tiếp
- `01` hard rules · `02` stack (⏳ chờ ADR-E02) · `03` cấu trúc · `04` quy ước · `05` lệnh · `06` commit · `07` AI · `09` ecosystem · `10` không ghi AI/agent là người làm

## Quy trình
- `/task-write` → `/task-review` (PASS) → `/implement-task` → agent `reviewer` → `/finish-task` · bug: `/fix-bug` (A/B/C)
- Quy trình đầy đủ: `../docs/specflow/WORKFLOW.md` · thay đổi: `../docs/specflow/NEW-FEATURE-WORKFLOW.md`

## Nhóm việc hiện tại
- Nền (GĐ1): ADR-E02/E03/E04/E06/E07 · audit harness · dữ liệu mẫu 1 điểm đến · seed evals
- Blockers: `docs/progress/BLOCKERS.md`
