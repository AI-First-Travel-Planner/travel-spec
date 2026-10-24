# Phân tích SpecFlow của hiu-specs và cách áp cho ATP

> Nguồn đọc: `D:\NEXLAB\HIU-SPEC\hiu-specs` (repo spec chung của HIU AI-First Hospital) ngày 23/10/2026.
> Mục đích: ghi lại lấy gì, đổi gì, bỏ gì — để người sau không phải đọc lại 4.500 file.

## 1. hiu-specs là gì

Một **repo spec chung** (kiểu O4 Ecosystem-mono của SpecFlow) cho 7 hệ. Repo code của từng hệ mount nó làm submodule `specs/` **chỉ đọc**; muốn đổi tài liệu phải PR vào hiu-specs.

| Thành phần | Vai trò | File chính |
|---|---|---|
| `hiu-ecosystem/` | "Hiến pháp": PRD tổng + PRD theo cột mốc, 18 API contract + `registry.md`, ADR-E, phiếu CR, sổ xuyên hệ | `WORKFLOW.md` · `ONBOARDING-GUIDE.md` · `progress/{SYSTEM-STATUS,DECISIONS,ESCALATION,CASCADE-ALERTS}.md` |
| `hiu-{backend,connect,kiosk,operation,agent-hub}/` | Một hệ = một bộ scaffold chung cấu trúc | `CLAUDE.md` · `.claude/{rules,skills,commands,agents,settings.json}` · `docs/specs/{PRD,architecture,TEST_PLAN,tasks/}` · `docs/progress/` · `sprints/` · `scripts/hook-*.sh` |
| `hiu-design/` | Design spec + export theo màn | |
| `docs/specflow/` | Quy trình feature mới + bộ Generator (Claude Project sinh scaffold) | `NEW-FEATURE-WORKFLOW.md` · `generator/` |
| Gốc | Root guard, CODEOWNERS, CI kiểm contract | `CLAUDE.md` · `CODEOWNERS` · `.github/workflows/contracts.yml` |

## 2. Cơ chế cốt lõi (đã kiểm trong file)

1. **Harness 7 tầng** (`docs/HARNESS-GUIDE.md`): Identity (CLAUDE.md <30 dòng) · Capability (10–12 skill + command) · Constraint (hard rules + deny list + hook) · Memory (specs + progress) · Coordination (rule 09, contract là biên giới) · Validation (agent `reviewer` read-only) · Recovery (commit theo task, BLOCKERS, fix-bug A/B/C).
2. **Luồng chuẩn** (`hiu-ecosystem/WORKFLOW.md`): PRD tổng → PRD cột mốc (gồm feature list chi tiết) → design spec → design export → **cổng 3 điều kiện** → contract ‖ PRD hệ + task + test case → thi công → deploy → QC theo Done Feature.
3. **Thang thay đổi L1–L4**: vào nấc nào chạy lại từ nấc đó xuống; chọn nấc theo mức ảnh hưởng, không theo loại.
4. **Vòng task**: `/task-write` (ngân sách ≤8h, ≤24 file, ≤6 FR-T, ≤3 endpoint, ≤2 màn; header Chain/Dependencies/Parallel có bằng chứng `task-collision.sh`) → `/task-review` (checklist A–N, `BLOCKED` chặn thi công) → `/implement-task` (TDD-RED) → `reviewer` 9 mục → `/finish-task`.
5. **Phiếu task đã ship đóng băng** — đổi bằng phiếu mới + banner, `git diff` phiếu cũ 0 dòng xoá. PRD và contract là tài liệu sống.
6. **Contract là biên giới**: provider (backend) sửa contract cùng cặp PR spec + impl; consumer không parse field ngoài contract; mỗi lần đổi có `CASC-E` + ACK ≤24h.
7. **Mock-first** (ADR-E03): mọi tích hợp ngoài có contract trước, mock bằng magic value, bật thật bằng cờ cấu hình.
8. **Quyền chủ dự án có ghi vết** (`hiu-connect/.claude/rules/00-authority.md`): TL chốt tại chỗ ⇒ treo hiệu lực một số hard rule, đổi lại ledger-first mạnh hơn; luật gốc giữ nguyên văn để không trôi khỏi canonical.
9. **Ledger một file một entry** (bài học hiu-connect 28/07): `bugs/BUG-NNN.md`, `journal/YYYY-MM-DD-slug.md` — tránh conflict khi nhiều phiên song song.

## 3. Lỗi và nợ đã thấy trong hiu-specs (để ATP không lặp lại)

| Vấn đề | Bằng chứng | ATP làm khác |
|---|---|---|
| Harness là bản "GENERATED FROM KNOWLEDGE v1.7", hook là stub (cảnh báo, `exit 0`) | `hiu-backend/scripts/hook-*.sh` | Giữ stub nhưng ghi rõ; TL audit ở S0 |
| `05-commands.md` và `reviewer.md` gắn `npm`, sai với Flutter/pnpm | HARNESS-GUIDE §4 | Lệnh đặt ở `02-tech-stack.md` sau khi ADR stack chốt |
| Sổ xuyên hệ phình (CASCADE-ALERTS 388 dòng, mỗi dòng hàng nghìn ký tự) và tranh số mã | `ESCALATION.md`, `CASCADE-ALERTS.md` | Một dòng ≤ 300 ký tự, chi tiết để ở file riêng; cấp mã sau `git grep` |
| Nhiều rule viết riêng cho kiến trúc HIU (route ADR-B08, Prisma, NĐ13 y tế) chép sang `afp-backend` | `afp-backend/.claude/rules/03-structure.md` (bản cũ) | Viết lại, chỉ giữ phần dùng chung |
| `afp-backend/CLAUDE.md` mang ngữ cảnh HIU (NestJS, Cloud Run, CM1 01/08/2026) | bản cũ | Viết lại cho ATP |

## 4. Áp cho ATP — giữ, đổi, bỏ

| Hạng mục | Quyết định | Lý do |
|---|---|---|
| Cấu trúc O4 Ecosystem-mono | **Giữ** — `afp-ecosystem` + `afp-backend` + `afp-app` + `afp-design` | Chủ dự án chọn 23/10; tách contract app ↔ máy chủ |
| Tầng L0 `Docs-BA/` | **Thêm** (HIU không có) | BRD/FL/SOW đã có, là nguồn ký; PRD giai đoạn trace về đây |
| Cột mốc CM1/CM2/CM3 | **Đổi** thành GĐ1/GĐ2/GĐ3, cổng M1/M2/M3 | Khớp Master Plan v1.2 |
| Cổng 3 điều kiện theo cột mốc | **Đổi** thành cổng **theo feature** | Master Plan G3 làm design song song theo màn; 3 tuần không chờ đủ design |
| Hệ website, kiosk, operation, agent-hub | **Bỏ**; trang web xoá tài khoản vào lane backend; AI vào lane backend + rule 07 | Team 4 người, 5 tuần |
| Hard rules 8 điều | **Giữ nguyên văn** | Universal |
| `00-authority.md` | **Thêm** cho chủ dự án | Chủ dự án chọn 23/10 |
| Rule `07-ai-project.md` (prompts/, evals/, bug Type C) | **Bật** cho backend | AI tạo lịch trình là mục tiêu số một |
| Rule `08-design-spec.md` | **Bật** cho app | Có UI |
| Skill task-write/task-review | **Giữ**, gỡ ràng buộc riêng HIU (route ADR-B08, Prisma) | Kiến trúc ATP chưa chốt |
| Track Google Play | **Thêm** | Bắt buộc, có closed testing 12 người × 14 ngày |
| Generator (Claude Project) | **Tuỳ chọn** | Dùng `gen-dev-prd` và các skill `ba-*` sẵn có thay thế |
| Submodule `specs/` trong repo code | **Để sau** — quyết khi tạo repo code (ADR-E) | Chưa có repo code |
| CI `contracts.yml` | **Để sau** | Thêm khi có ≥3 contract |

## 5. Việc còn treo sau khi dựng scaffold

| # | Việc | Ai | Hạn |
|---|---|---|---|
| 1 | Điền tên người vào `CODEOWNERS` và `ROLES-AND-AGENTS.md` | Chủ dự án | 24/10 |
| 2 | ADR-E01…E06 (stack app, stack máy chủ, AI, bản đồ, dữ liệu địa điểm, email/đăng nhập) chuyển `Accepted` | Chủ dự án + Backend TL | 25/10 |
| 3 | Sau ADR stack: điền `02-tech-stack.md`, `03-structure.md`, lệnh build/test, phần mở rộng file trong `task-collision.sh` | TL hệ | 25/10 |
| 4 | Audit harness 2 hệ theo `document/HARNESS-GUIDE.md` §3 | TL hệ | 25/10 |
| 5 | Sinh `PRD-GD1.md` từ BRD v0.7 + FL v2.2 | BA/PM | 25/10 |
| 6 | Git: thư mục gốc repo đang là `D:/` (git báo *dubious ownership*). Khởi tạo repo riêng tại `ai-first-planner/` | Chủ dự án | 24/10 |
