# afp-app — Claude Code context

## Project
- AI Travel Planner — ứng dụng Android cho du khách lập lịch trình trong nước, 6 điểm đến · bắt buộc phát hành Google Play
- Giai đoạn: GĐ1 (cổng M1; gồm closed testing rồi xin production) · công khai Google Play trước M2 · GĐ2 (M2) · GĐ3 (M3), không chia lịch theo ngày
- Specs: `docs/specs/PRD.md` · `architecture.md` · `TEST_PLAN.md` · `RELEASE-GOOGLE-PLAY.md` · `tasks/` · design: `../afp-design/app/`
- Nguyên tắc: AI đề xuất, người dùng quyết định · hiện rõ dữ liệu thiếu ("chưa xác định", "chưa gồm", "ước tính chưa đủ") · không tự đổi lịch trình

## Ecosystem
- Thuộc `../afp-ecosystem` — toàn cảnh `prd/ECOSYSTEM-PRD.md`, PRD giai đoạn `prd/PRD-GDn.md`, nghiệp vụ gốc `../Docs-BA/`
- CONSUMER contract trong `../afp-ecosystem/api-contracts/` — không parse field ngoài contract, thiếu field ⇒ ESCALATION, không tự chế
- Không gọi thẳng dịch vụ AI, dữ liệu địa điểm, email — chỉ qua Backend (ngoại lệ chốt ở ADR-E05/E06: bản đồ hiển thị, đăng nhập Google)

## Rules — tự nạp từ `.claude/rules/`, KHÔNG `@import`
- 🔴 `00-authority.md` thắng khi xung đột — chủ dự án chốt tại chỗ = đã duyệt, agent ghi vết rồi làm tiếp
- `01` hard rules · `02` stack (⏳ chờ ADR-E01) · `03` cấu trúc · `04` quy ước · `05` lệnh · `06` commit · `08` design · `09` ecosystem · `10` không ghi AI/agent là người làm

## Quy trình
- `/task-write` → `/task-review` (PASS) → `/implement-task` → agent `reviewer` → `/finish-task` · bug: `/fix-bug` · bản build: `/deploy`
- Quy trình đầy đủ: `../docs/specflow/WORKFLOW.md` · thay đổi: `../docs/specflow/NEW-FEATURE-WORKFLOW.md`

## Nhóm việc hiện tại
- Nền (GĐ1): ADR-E01/E05/E08 · tài khoản Play + ≥12 người thử · khung app đăng nhập + tạo chuyến đi · audit harness
- Blockers: `docs/progress/BLOCKERS.md`
