# AGENTS.md

Repo theo SpecFlow — quy trình ở `docs/specflow/WORKFLOW.md`. Các vị trí dưới đây **thay** mặc định chung trong `docs/agents/*.md`.

## Agent skills

### Issue tracker

Không dùng `.scratch/`. Việc và lỗi sống trong ledger của từng hệ:
- Việc thi công: `afp-{backend,app}/docs/specs/tasks/TASK-NNN.md` (`/task-write`, `/task-review`).
- Đang chặn: `afp-{backend,app}/docs/progress/BLOCKERS.md`; xuyên hệ: `afp-ecosystem/progress/ESCALATION.md`.
- Lỗi: `afp-{backend,app}/docs/progress/bugs/BUG-NNN.md` (`/fix-bug`).
- Câu hỏi mở: `afp-ecosystem/OPEN-QUESTIONS-TRACKER.md`.

### Domain docs

- Thuật ngữ: `Docs-BA/BRD-ai-travel-planner.md` §18 + `afp-ecosystem/prd/PRD-GDn.md` §2 (bảng "Thuật ngữ khoá") + `afp-{backend,app}/docs/specs/PRD.md` (bảng "Thuật ngữ tầng hệ", bổ sung không thay; afp-app chưa có bảng). Tên tiếng Anh trong code theo `afp-ecosystem/api-contracts/`. Không có `GLOSSARY.md` riêng.
- Quyết định: ADR xuyên hệ ở `afp-ecosystem/ecosystem-adrs/`; ADR riêng hệ ở `afp-{backend,app}/docs/specs/architecture.md` §ADR. Không dùng `docs/adr/`.
- Mã định danh và truy vết: `docs/specflow/TRACEABILITY.md`.
