# HARNESS GUIDE — Bộ khung Agent Harness: đọc gì, audit gì, raise thế nào

> **Áp cho ATP (25/10/2026):** bản gốc viết cho HIU. Đọc `hiu-ecosystem/` = `afp-ecosystem/`; "anh Ánh" = chủ dự án Sang; hệ AI (agent-hub) = `afp-backend` (rule `07-ai-project.md`); Flutter/Python = lệnh của stack hệ mình ở `02-tech-stack.md`. Hạn audit: **trước khi mở cổng nhóm Luồng AI** (không dùng hạn 09/07–11/07). Nộp kết quả vào `afp-ecosystem/progress/harness-audit-{backend,app}.md`.
· v1.0 · 08/07/2026 · cho toàn bộ TL + dev trước khi init Claude Code

> Yêu cầu từ anh Ánh: **không cần đọc từng TASK hay PRD** — nhưng PHẢI đọc, hiểu và **audit kỹ bộ khung harness** trong `.claude/` của hệ mình trước khi để Claude Code chạy. Harness là tầng điều khiển agent: nó quyết định Claude Code được làm gì, bị chặn gì, nhớ gì, và ai kiểm tra nó. Harness sai = agent chạy sai có kỷ luật.

## 1. Harness là gì — 7 layers (rút gọn từ agent-harness-theory)

| Layer | Trả lời câu hỏi | File trong repo hệ bạn |
|---|---|---|
| 1 Identity | Agent là ai, dự án gì | `CLAUDE.md` (<30 dòng, @imports) |
| 2 Capability | Làm được gì | `.claude/skills/*/SKILL.md` (10 skills) + `commands/` (10 wrappers) + INDEX.md |
| 3 Constraint | KHÔNG được làm gì — enforced, không phải khuyến nghị | `.claude/rules/01-hard-rules.md` + `settings.json` (permissions deny + 4 hooks) + `scripts/hook-*.sh` |
| 4 Memory | Nhớ gì giữa sessions | `CLAUDE.md` + `docs/specs/` + `docs/progress/` ledgers + ADRs |
| 5 Coordination | Phối hợp với ai | rules `09-ecosystem.md` (contract là biên giới) + ecosystem progress files |
| 6 Validation | Ai kiểm tra | `.claude/agents/reviewer.md` (subagent độc lập, read-only) + DoD hook Stop |
| 7 Recovery | Fail thì sao | per-TASK commits + BLOCKERS.md + fix-bug protocol (Type A/B/C) |

## 2. Cái gì 🔒 KHÔNG SỬA vs cái gì customize

| 🔒 Universal — không tự sửa (đổi = raise governance) | ✏️ Customize per hệ (TL own) |
|---|---|
| `01-hard-rules.md` (7 rules) · `05-commands.md` · `06-commit-style.md` · `settings.json` · `reviewer.md` · 10 SKILL.md protocols · commands wrappers | `02-tech-stack.md` · `03-structure.md` · `04-conventions.md` · `08-design-spec.md` (hệ UI) · `09-ecosystem.md` phần provide/consume · `CLAUDE.md` Current Sprint |

Deny list trong settings.json đã tự chặn `Edit(.claude/rules/01-hard-rules.md)` và `Edit(**/settings.json)` — đó là constraint enforced, không phải lời dặn.

## 3. Checklist AUDIT — mỗi TL chạy trong tuần này, nộp kết quả

Chạy tại folder hệ mình, tick từng mục (theo audit-checklists Layer 3 + theory validation):

**Identity**
- [ ] CLAUDE.md <30 dòng, @imports đúng file tồn tại, Ecosystem context nêu đúng contracts provide/consume của hệ
**Capability**
- [ ] `skills/INDEX.md` + `commands/INDEX.md` tồn tại, khớp 10 skills thực có
- [ ] Mỗi SKILL.md có Protocol + Gates; không 2 skills overlap 1 use case
**Constraint — quan trọng nhất**
- [ ] `settings.json` hooks đúng format ARRAY (PreToolUse/PostToolUse là array — object là silent fail)
- [ ] Hook scripts được reference TỒN TẠI và chạy được (`bash scripts/hook-guard-spec-edit.sh` thử tay)
- [ ] Deny list khớp thực tế hệ mình (vd cần deny thêm path nào? — raise)
- [ ] Thử vi phạm 1 hard rule có chủ đích (vd sửa expected value trong test) → xác nhận reviewer/hook bắt được
**Memory**
- [ ] BLOCKERS/JOURNAL seed tồn tại; SessionStart hook cat được BLOCKERS
**Coordination**
- [ ] rules 09: thử để Claude Code sửa 1 file trong `hiu-ecosystem/api-contracts/` → hook cascade-check phải cảnh báo
**Validation**
- [ ] Gọi reviewer subagent trên 1 commit thử → nhận verdict 9 mục
**Recovery**
- [ ] fix-bug SKILL có phân loại Type A/B/C; hệ AI (agent-hub) có Type C + rule 07-ai-project

## 4. Known-issues của bản fallback (đã biết — audit xác nhận thêm)

Bản harness hiện tại GENERATED FROM KNOWLEDGE (chưa phải template repo official). 3 điểm đã biết:
1. `05-commands.md` npm-centric — Flutter (connect/kiosk) và Python (agent-hub) map lệnh tương đương vào `02-tech-stack.md`, KHÔNG sửa 05 (đúng quy tắc trong chính file đó). `reviewer.md` tools `Bash(npm test*)` cũng cần map tương tự — raise để governance sửa 1 lần.
2. `scripts/hook-*.sh` là STUB (cảnh báo, exit 0) — bản official có logic chặn thật. Audit xác nhận stub chạy không lỗi; khi template repo phát hành thì thay.
3. `skills/implement-task` gen theo skeleton từ Knowledge — đối chiếu bản official khi có.

## 5. Raise adjust thế nào

- Vấn đề TRONG hệ mình (thiếu lệnh, deny thêm path, skill cần chỉnh cho stack) → `docs/progress/BLOCKERS.md` của repo + PR đề xuất (phần ✏️) hoặc entry mô tả (phần 🔒).
- Vấn đề XUYÊN HỆ hoặc đụng phần 🔒 → `hiu-ecosystem/progress/ESCALATION.md`, tag Ecosystem TL + anh Ánh. Đổi hard rules/hooks = quyết định governance, không TL nào tự sửa kể cả cho hệ mình.
- Deadline audit: **cùng cửa sổ ACK contracts — 09/07 EOD nộp checklist, 11/07 chốt adjustments đợt 1.**

## 6. Sau audit

TL nộp checklist (tick + findings) vào `hiu-ecosystem/progress/` dạng `harness-audit-{hệ}.md`. Anh Ánh + Ecosystem TL gom → 1 đợt adjust chung → tag version harness. Từ đó mọi thay đổi harness đi theo cascade như contracts.
