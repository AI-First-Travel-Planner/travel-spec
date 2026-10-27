# ai-first-planner — root guard

Repo spec chung của AI Travel Planner (SpecFlow, Ecosystem-mono, mức Complex). Quy trình: `docs/specflow/WORKFLOW.md` (mục lục: `docs/specflow/README.md`).

- ⚠️ **Thi công code KHÔNG làm ở gốc.** Mở Claude Code tại thư mục hệ: `cd afp-backend && claude` hoặc `cd afp-app && claude` — CLAUDE.md + `.claude/` của hệ tự nạp.
- Việc hợp lệ ở gốc: hồ sơ `Docs-BA/` (BRD, Feature List, SOW, Master Plan) · `afp-ecosystem/` (PRD giai đoạn, contract, ADR-E, CR, progress) · `afp-design/` · `docs/` · review và phản biện bằng agent trong `.claude/agents/`.
- Thứ tự nguồn khi mâu thuẫn: `afp-ecosystem/progress/DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK.
- `afp-ecosystem/api-contracts/` là governance zone: đổi = bump version + changelog + `CASC-E` (`_conventions.md` §7).
- ⛔ Phiếu task **đã ship thì đóng băng** — đổi bằng phiếu mới + banner con trỏ (`docs/specflow/NEW-FEATURE-WORKFLOW.md` §2.1).
- Dự án sản phẩm thật · bắt buộc phát hành Google Play · không đưa chi phí dự án (báo giá, công tiền) vào tài liệu — chi phí chuyến đi của du khách (FL-13) thì có · 6 điểm đến.
- PR: tiêu đề bắt đầu bằng `(backend)` · `(app)` · `(ecosystem)` · `(design)` · `(ba)`; không push thẳng `main`.
- 🔴 Không ghi Claude/agent/AI là người làm hay đồng tác giả ở bất kỳ đâu (commit, PR, journal/ledger, spec, code). Không `Co-Authored-By: Claude`, không "Generated with Claude Code". Chi tiết: `10-no-ai-attribution.md` trong `.claude/rules/` của từng hệ.
