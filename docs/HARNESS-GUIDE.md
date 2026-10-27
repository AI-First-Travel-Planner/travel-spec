# HARNESS GUIDE — Bộ khung agent của ATP: đọc gì, audit gì, raise thế nào

> v2.0 · 27/10/2026 · thay v1.0: viết lại theo hiện trạng `.claude/` của `afp-backend` và `afp-app` (16 skill, 15 lệnh, 4 hook, agent `reviewer`); số mục giữ nguyên (§3, §6 được nhiều file khác trích dẫn)
> **Hạn audit:** trước khi mở cổng nhóm Luồng AI (`specflow/WORKFLOW.md` §5, §16); DECISIONS 25/10 gộp audit vào task khung backend. **Nộp kết quả:** `afp-ecosystem/progress/harness-audit-{backend,app}.md`.

Mỗi TL phải đọc, hiểu và **audit kỹ bộ khung harness** trong `.claude/` của hệ mình trước khi để Claude Code chạy — không cần đọc từng TASK hay PRD để làm việc này. Harness là tầng điều khiển agent: nó quyết định Claude Code được làm gì, bị chặn gì, nhớ gì, và ai kiểm tra nó. Harness sai = agent chạy sai có kỷ luật.

## 1. Harness là gì — 7 layers

| Layer | Trả lời câu hỏi | File trong thư mục hệ (`afp-backend`, `afp-app`) |
|---|---|---|
| 1 Identity | Agent là ai, dự án gì | `CLAUDE.md` (<30 dòng; rules tự nạp từ `.claude/rules/`, không `@import`) |
| 2 Capability | Làm được gì | `.claude/skills/*/SKILL.md` (16 skill: 12 thi công + 4 hội thoại) + `commands/` (15 lệnh, mỗi lệnh gọi skill cùng tên) + `skills/INDEX.md` · `commands/INDEX.md` |
| 3 Constraint | KHÔNG được làm gì — enforced, không phải khuyến nghị | `rules/01-hard-rules.md` (8 hard rule) + `rules/00-authority.md` + `settings.json` (deny list + 4 hook) + `scripts/hook-*.sh` |
| 4 Memory | Nhớ gì giữa các phiên | `CLAUDE.md` + `docs/specs/` + `docs/progress/` (journal, `BLOCKERS.md`, `bugs/`, `DEPLOYS.md`) + ADR ở `afp-ecosystem/ecosystem-adrs/` |
| 5 Coordination | Phối hợp với ai | `rules/09-ecosystem.md` (contract là biên giới) + `afp-ecosystem/progress/` (`CASCADE-ALERTS.md`, `ESCALATION.md`) |
| 6 Validation | Ai kiểm tra | `.claude/agents/reviewer.md` (subagent độc lập, read-only) + hook Stop nhắc DoD |
| 7 Recovery | Fail thì sao | Commit theo từng TASK + `BLOCKERS.md` + `/fix-bug` (phân loại Type A/B/C) |

Bốn hook trong `settings.json`: `SessionStart` (in `BLOCKERS.md`) · `PreToolUse` Edit|Write (`hook-guard-spec-edit.sh`) · `PostToolUse` Edit|Write (`hook-cascade-check.sh`) · `Stop` (nhắc DoD).

## 2. Cái gì 🔒 KHÔNG SỬA vs cái gì tuỳ biến

| 🔒 Universal — không tự sửa (đổi = raise governance) | ✏️ Tuỳ biến theo hệ (TL sở hữu) |
|---|---|
| `01-hard-rules.md` (8 rule) · `06-commit-style.md` · `settings.json` · `agents/reviewer.md` · protocol trong các `SKILL.md` · wrapper trong `commands/` | `02-tech-stack.md` · `03-structure.md` · `04-conventions.md` · `05-commands.md` (điền các ô `<điền>` theo ADR, không đổi cấu trúc bảng) · `07-ai-project.md` (afp-backend) · `08-design-spec.md` (afp-app) · `09-ecosystem.md` phần provide/consume · `CLAUDE.md` mục "Nhóm việc hiện tại" |

`00-authority.md` thuộc chủ dự án: chỉ Sang sửa, thắng mọi rule khi xung đột, chỉ treo hiệu lực hard rule #1–#5 có ghi vết (`specflow/WORKFLOW.md` §14 D6).

Deny list trong `settings.json` đã tự chặn `Edit(.claude/rules/01-hard-rules.md)` và `Edit(**/settings.json)` — đó là constraint enforced, không phải lời dặn.

## 3. Checklist AUDIT — mỗi TL chạy cho hệ mình, nộp kết quả

Chạy tại thư mục hệ mình (và lặp lại ở repo code sau khi chép harness sang — `specflow/WORKFLOW.md` §11), tick từng mục:

**Identity**
- [ ] `CLAUDE.md` <30 dòng; rules tự nạp từ `.claude/rules/`; mục Ecosystem nêu đúng contract provide/consume của hệ (afp-backend: provider mọi contract; afp-app: consumer)

**Capability**
- [ ] `skills/INDEX.md` + `commands/INDEX.md` tồn tại, khớp skill/lệnh thực có (16 skill, 15 lệnh)
- [ ] Mỗi `SKILL.md` thi công có Protocol + Gates + Outputs (4 skill hội thoại `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling` là ngoại lệ có chủ đích); không 2 skill overlap 1 use case — TL xác nhận ranh giới `grilling` / `grill-me` / `grill-with-docs`

**Constraint — quan trọng nhất**
- [ ] `settings.json` hooks đúng format ARRAY (`PreToolUse`/`PostToolUse` là array — object là silent fail)
- [ ] Hook script được reference TỒN TẠI và chạy được (`bash scripts/hook-guard-spec-edit.sh`, `bash scripts/hook-cascade-check.sh` thử tay)
- [ ] Deny list khớp thực tế hệ mình (vd repo code cần deny `Edit(specs/**)` vì spec chỉ đọc — nếu thiếu thì raise)
- [ ] Thử vi phạm 1 hard rule có chủ đích (vd sửa expected value trong test) → xác nhận `reviewer`/hook bắt được

**Memory**
- [ ] `docs/progress/` có `BLOCKERS.md`, `journal/`, `bugs/`, `DEPLOYS.md`; hook SessionStart in được `BLOCKERS.md`

**Coordination**
- [ ] Rule `09-ecosystem.md`: thử để Claude Code sửa 1 file trong `afp-ecosystem/api-contracts/` → `hook-cascade-check.sh` phải nhắc `CASC-E`

**Validation**
- [ ] Gọi `reviewer` trên 1 commit thử → nhận verdict 9 mục (afp-backend: thêm mục AI theo rule `07-ai-project.md`)

**Recovery**
- [ ] `fix-bug` có phân loại Type A/B/C; afp-backend có Type C + rule `07-ai-project.md`

## 4. Giới hạn đã biết của harness hiện tại

Harness dựng ngày 23/10/2026, đã chép sang repo code ngày 25/10 (ESC-002). Những điểm đã thấy — audit xác nhận thêm hoặc đóng lại:

1. **Hook là stub:** `hook-guard-spec-edit.sh` và `hook-cascade-check.sh` chỉ in cảnh báo rồi `exit 0`, chưa chặn thật. Đổi sang hook chặn là quyết định governance (§5).
2. **Một số skill còn rút gọn:** vd `new-spec` mới có Protocol 3 dòng. Chạy thử trọn vòng 1 task `foundation` (DECISIONS 25/10) để lộ chỗ thiếu rồi sửa gộp một đợt.
3. **Rule 02/03/04/05 còn ô `<điền>`:** chờ ADR `Accepted`. ADR-E01, E02, E05, E08, E09, E10 đã `Accepted` (26/10); E03, E04, E06, E07 còn `Proposed` (27/10). Lệnh build/test theo stack: backend Java/Spring Boot (Gradle), app Flutter/Dart.
4. **Ranh giới 4 skill hội thoại chưa rõ** (xem checklist Capability).
5. **Repo code chưa deny `Edit(specs/**)`** dù spec chỉ đọc; `specs/` chưa gắn submodule nên chưa thử được hook cascade ở đó (`harness-audit-backend.md`, 25/10).

## 5. Raise adjust thế nào

- Vấn đề TRONG hệ mình (thiếu lệnh, deny thêm path, skill cần chỉnh cho stack) → `docs/progress/BLOCKERS.md` của hệ + PR đề xuất (phần ✏️) hoặc entry mô tả (phần 🔒).
- Vấn đề XUYÊN HỆ hoặc đụng phần 🔒 → `afp-ecosystem/progress/ESCALATION.md`, tag TL hệ kia + Sang. Đổi hard rules/hooks = quyết định governance, không TL nào tự sửa kể cả cho hệ mình.
- **Hạn:** nộp checklist trước khi mở cổng nhóm Luồng AI; đợt chỉnh chung gộp cả hai hệ.

## 6. Sau audit

TL nộp checklist (tick + findings) vào `afp-ecosystem/progress/harness-audit-{backend,app}.md` — bản nháp 25/10 đã có, do Claude chạy hộ theo lệnh của Sang; các mục ⬜ cần người thử tay. Sang + hai TL gom thành **một đợt chỉnh chung**, ghi `DECISIONS.md`. Từ đó mọi thay đổi harness đi theo cascade như contract (PR `(ecosystem)` + dòng `CASC-E`).
