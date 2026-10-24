# SpecFlow Templates Bundle — Templates verbatim cho mọi artifact

> **Dùng cho**: SpecFlow Scaffold Generator — copy verbatim các templates này khi generate, chỉ thay nội dung placeholder. Format tuân thủ Handbook v1.2 + scaffold v1.7.

## Danh mục templates (T-number là ID ổn định — instructions ref theo ID)

| ID | Template | Thuộc artifact # (thứ tự generate) |
|---|---|---|
| T1 | PRD.md | #1 |
| T2 | architecture.md | #2 |
| T3 | ADR | (trong architecture) |
| T4 | TASK-NNN.md | #4 |
| T5 | CLAUDE.md | #5 |
| T6 | Rules 02/03/04 | #5 |
| T6b | Optional rules 07/08/09 | #5 (khi bật) |
| T7 | Design specs MASTER + pages | #3 |
| T8 | Progress seeds | #6 |
| T11 | TEST_PLAN.md | #8 — thêm ở v1.2, số lớn nhưng đặt theo nhóm specs (sau T8) |
| T9 | Handoff block | (block cuối) |
| T10 | setup-specflow.sh | #9 (script cuối) |

*Ghi chú: thứ tự trình bày dưới đây theo nhóm logic (specs → TEST_PLAN → handoff → script), không theo số T tăng dần, vì T11 được bổ sung sau khi T9/T10 đã tồn tại. Không renumber để giữ ổn định references trong Instructions.*

---

## T1 — PRD.md (7 sections STRICT)

```markdown
# {Project Name} — Product Requirements Document

> **Version**: 1.0 · **Ngày**: {date} · **Tier**: {Simple|Medium|Complex}
> {Client project: "⚠️ PRD cần client sign-off trước khi TechArch final (gate PH-1→PH-2)"}

## 1. Overview & Goals
{Problem statement: ai, gặp gì, cost của status quo}
{Goals đo được: 6 tháng sau thành công = con số nào thay đổi}

## 2. Users & Personas
| Persona | Primary? | Context sử dụng | Thiết bị | Tech-savvy |
|---|---|---|---|---|
| {role} | ✅/— | {khi nào, ở đâu, tần suất} | {device} | {low/mid/high} |

## 3. User Stories
### Must (MVP)
- US-001: As {persona}, I {action}, so that {outcome}
### Should (post-MVP)
- US-1xx: ...

## 4. Functional Requirements
- FR-001 ({US-xxx}): {mô tả}
  - AC: WHO: {ai} · ACTION: {làm gì cụ thể} · RESULT: {kết quả đo được, có con số/thời gian}

## 5. Non-Functional Requirements
- NFR-001 (Performance): {vd: LCP <3s trên 4G, p95 API <500ms}
- NFR-002 (Scale): {con số concurrent users peak}
- NFR-003 (Security): {RLS, auth method, data không được lộ}
- NFR-004 (Compliance): {BHYT/PDPL/KYC... + audit retention}
{AI project: NFR-AI-quality (eval metric + threshold) · NFR-AI-latency · NFR-AI-cost (token budget) · NFR-AI-privacy}

## 6. Out of Scope
- ❌ {explicit — tối thiểu 3 items, gồm những thứ client dễ hiểu nhầm là có}

## 7. Open Questions
- OQ-1: {câu hỏi} — Owner: {ai trả lời} — Impact nếu không trả lời: {gì}
```

**Quy tắc**: Không section nào rỗng. AC phải testable — cấm "hoạt động tốt", "nhanh", "user-friendly", "linh hoạt" không kèm con số.

---

## T2 — architecture.md

```markdown
# {Project Name} — Technical Architecture

## 1. Stack
| Layer | Choice | Lý do ngắn |
|---|---|---|
| Frontend | {} | {} |
| Backend/BaaS | {} | {} |
| Database | {} | {} |
| Hosting | {} | {region nếu có residency requirement} |
| Auth | {} | {} |

## 2. Folder Structure
{tree — khớp với rules/03-structure.md}

## 3. API Design
{endpoints chính hoặc convention: REST/tRPC/GraphQL, versioning, error format}

## 4. Data Models
{entities chính + quan hệ + fields quan trọng — đủ để viết TypeScript types}

## 5. ADRs
{mỗi quyết định lớn 1 ADR theo T3}

## 6. Cascade Dependencies
{spec file nào đổi thì ảnh hưởng gì: PRD FR-xxx → TASK-xxx → files}
```

---

## T3 — ADR

```markdown
## ADR-{NNN}: {Title}
**Status**: Accepted · **Date**: {date} · **Deciders**: {Tech Lead + ai}

### Context
{Vấn đề cần quyết, constraints}

### Decision
{Chọn gì}

### Alternatives Considered (BẮT BUỘC ≥2)
| Option | Pros | Cons | Tại sao không chọn |
|---|---|---|---|

### Consequences
{Trade-offs chấp nhận, điều gì trở nên khó/dễ hơn}
```

---

## T4 — TASK-NNN.md

```markdown
# TASK-{NNN}: {Task title}
**Complexity**: S | M · **Sprint**: {N} · **Dependencies**: none | TASK-{XXX}
**Parallel**: yes | no · **Estimate**: ~{N}h · **Session**: 1 Claude Code session

## Description
{What, why, expected outcome — 3-5 câu}

## Test Cases (≥3 required)
- [ ] Write test: {test gì, expected value từ spec}
- [ ] Write test: ...
- [ ] Write test: ...

## Acceptance Criteria (EARS)
- [ ] WHEN {trigger} THE SYSTEM SHALL {behavior đo được}
- [ ] WHEN {trigger} THE SYSTEM SHALL {behavior}

## Files to Create/Modify
- {path/to/file} — {tạo mới|sửa}
```

**Quy tắc**: S ≈ ≤4h, M ≈ ≤16h. Việc >16h → TÁCH. L bị cấm. Số lượng: Simple 3-8, Medium/Complex 10-30. TASK có AI component → ≥1 eval case trong Test Cases. `Parallel: yes` CHỈ khi không dependency VÀ không đụng chung file với TASK nào cùng sprint — phục vụ Agent Teams pilot + ecosystem wave planning.

---

## T5 — CLAUDE.md (slim <30 dòng)

```markdown
# {Project Name}

@.claude/rules/01-hard-rules.md
@.claude/rules/02-tech-stack.md
@.claude/rules/03-structure.md
@.claude/rules/04-conventions.md
@.claude/rules/05-commands.md
@.claude/rules/06-commit-style.md
{nếu AI: @.claude/rules/07-ai-project.md}
{nếu UI: @.claude/rules/08-design-spec.md}

## Current Sprint
Sprint {N}: {mục tiêu 1 dòng}
- [ ] TASK-{NNN}: {title}
- [ ] TASK-{NNN}: {title}

## Business Logic (tiebreaker khi spec conflict)
{3-7 quy tắc nghiệp vụ QUAN TRỌNG NHẤT không được vi phạm —
 chỉ những gì nếu CC không biết sẽ quyết định sai}

## Quick refs
Specs: docs/specs/ · Progress: docs/progress/ · Design: docs/design/
```

---

## T6 — Rules customize (02/03/04)

### 02-tech-stack.md
```markdown
# Tech Stack
{bảng stack từ architecture.md §1}
## Quy tắc
- KHÔNG thêm dependency ngoài danh sách này khi chưa có approval (ghi vào đây sau khi approve)
- {version pins quan trọng}
```

### 03-structure.md
```markdown
# Folder Structure
{tree từ architecture.md §2}
## Quy tắc đặt file
- {component ở đâu, util ở đâu, test đặt cạnh hay tách}
```

### 04-conventions.md
```markdown
# Team Conventions
- Naming: {convention}
- Error handling: {pattern}
- {Domain-specific: vd tiền tệ VND integer không float, ngày dd/MM/yyyy, diacritics handling}
```

---

## T6b — Optional rule modules (07/08/09)

### 07-ai-project.md (bật khi có AI component)
```markdown
# AI Project Rules
## Prompts & Evals
- Prompts sống trong `prompts/`, version-controlled. Đổi prompt = commit `spec(prompt): ...` + cascade check
- Eval harness trong `evals/`: golden dataset + script chạy được trong CI
- TDD-RED cho AI: eval FAIL trước khi prompt/pipeline implement
## Quy tắc CC
- TASK có AI component: chạy eval harness trước khi finish-task — eval FAIL = task chưa done
- KHÔNG đổi model/provider khi chưa có ADR update
- Model output degrade mà code + spec đúng → Type C bug: prompt patch hoặc pin model version, log BUGS.md type C
## Cost guard
- Token budget per request: {N} — vượt → escalate, không silent retry
```

### 08-design-spec.md (bật khi có UI)
```markdown
# Design Spec Rules
- TRƯỚC mọi UI task: đọc `docs/design/pages/{page}.md` + `docs/design/MASTER.md`
- Output PHẢI match spec: tokens, components, states (loading/empty/error/success)
- Spec thiếu hoặc mâu thuẫn → DỪNG, báo Designer qua BLOCKERS.md — KHÔNG tự chế UI
- Deviation nhỏ vì technical constraint → ghi chú trong PR để Designer verify
- Commit design spec changes với prefix `design({page})` TRƯỚC khi implement
```

### 09-ecosystem.md (bật cho system repo trong ecosystem)
```markdown
# Ecosystem Rules
- Hệ này thuộc ecosystem {tên} — context: ecosystem-repo/ECOSYSTEM-PRD.md
- TRƯỚC TASK đụng API: đọc contract pinned version từ ecosystem-repo/api-contracts/
- Contract không đủ/sai → DỪNG, tạo entry ecosystem ESCALATION.md — KHÔNG tự chế endpoint
- KHÔNG import types/code trực tiếp từ repo hệ khác — chỉ qua published contract/package
- KHÔNG sửa api-contracts từ repo này — thay đổi contract đi qua PR vào ecosystem repo (ecosystem cascade)
- Sprint-close: update dòng của hệ này trong ecosystem SYSTEM-STATUS.md
```

---

## T7 — Design specs (khi có UI)

### docs/design/MASTER.md
```markdown
# Design System — {Project}
## Tokens
- Colors: primary {hex}, semantic (success/warning/error/info), neutrals scale
- Typography: {font families} · scale h1→caption (size/weight/line-height)
- Spacing: base {N}px + scale · Radius · Shadows
## Component Inventory
| Component | Variants | States |
|---|---|---|
| Button | primary/secondary/ghost | default/hover/active/disabled/loading |
## Interaction Patterns
- Form validation: {hiển thị thế nào} · Toast: {vị trí, thời gian} · Modal · Loading states
## Responsive Rules
- Breakpoints: {} · Approach: {mobile-first?} · Layout shifts per breakpoint
```

### docs/design/pages/{page-slug}.md
```markdown
# Page: {Tên page}
**Route**: /{path} · **Story**: US-{xxx} · **Figma**: {link hoặc "chưa có — Designer verify"}
## Layout
{structure: zones, ASCII sketch nếu phức tạp}
## Components Used
{component từ MASTER.md + variant/props cụ thể}
## States
- Loading: {} · Empty: {} · Error: {} · Success: {}
## Data Bindings
| UI element | Nguồn data | Format hiển thị |
|---|---|---|
## AC hiển thị
- WHO→ACTION→RESULT cho UI behaviors quan trọng
```

**Test chất lượng**: "CC implement được page này KHÔNG cần hỏi thêm?" — chưa YES thì spec chưa xong.

---

## T8 — Progress seeds

### BLOCKERS.md seed
```markdown
# Blockers & Risks — đọc TRƯỚC mọi session
| ID | Loại | Mô tả | Impact | Owner | Status |
|---|---|---|---|---|---|
| RISK-001 | {tech/scope/external} | {từ clarify + Open Questions} | {TASK nào bị chặn} | {ai} | OPEN |
```

### JOURNAL.md seed
```markdown
# Project Journal (newest top)
## {date} — SPECFLOW-INIT
Scaffold khởi tạo từ SpecFlow Scaffold Generator. Tier: {tier}.
PRD v1.0 + architecture + {N} TASKs populated. Risks seeded vào BLOCKERS.
Next: verify-scaffold.sh → Phase D onboarding → TASK-001.
```

### sprints/SPRINT-1.md seed (Complex tier)
```markdown
# Sprint 1 — {mục tiêu}
**Thời gian**: {date range}
## Plan
| TASK | Size | Owner | Dependencies |
|---|---|---|---|
## Review (auto-fill lúc sprint-close)
## Retro (human-fill)
```

---

## T11 — TEST_PLAN.md (QA team own)

```markdown
# {Project Name} — Test Plan
> **Owner**: QA team (từ sau handoff) · **Version**: 1.0 · Sync với PRD v{x}
> Update khi: PRD version bump (M3 delta) · TASK mới done · bug Type B đổi spec

## 1. Manual Smoke — Happy Paths (per Must story)
### SMOKE-{US-xxx}: {Tên flow}
| Step | Hành động | Expected (từ AC) |
|---|---|---|
| 1 | {action} | {kết quả đo được — trích AC, không tự chế} |

## 2. Automation Test Map
| FR | Test layer | Status | Ghi chú |
|---|---|---|---|
| FR-001 | Unit (TDD trong TASK-xxx) | ✅ covered by dev | |
| FR-002 | Integration | 🤖 QA automation candidate | {API/service nào} |
| FR-003 | E2E | 🤖 QA automation candidate | {flow xuyên màn hình} |

## 3. Security Checklist (theo domain)
- [ ] Auth: mọi route yêu cầu auth đúng theo PRD §2 roles
- [ ] Authorization: per-role — {role A} KHÔNG thấy được {resource X} (từ PRD)
- [ ] RLS policies active + test bypass attempt
- [ ] Input validation: injection attempts trên forms chính
- [ ] Secrets: không key nào trong client bundle / git history
- [ ] Rate limiting trên endpoints nhạy cảm
{healthcare: + audit log 5 năm ghi đủ · consent flow · PII masking}
{fintech: + KYC flow · transaction reconciliation · idempotency}

## 4. Regression Set (chạy mỗi release)
- [ ] {flows critical — bắt đầu từ Must stories, thêm dần theo bugs đã fix}

## 5. UAT Script (cho client sign-off PH-6)
| # | Kịch bản nghiệp vụ | Bước thực hiện | Kết quả mong đợi | Pass/Fail |
```

**Quy tắc**: expected values LUÔN trích từ AC — TEST_PLAN không định nghĩa behavior mới. NFR không có con số → không viết test được → trả về PRD đánh 🔴.

---

## T9 — Handoff block (kết thúc mọi package)

```markdown
# HANDOFF
Cách A (1 lệnh): TEMPLATE_SOURCE=/path/to/template.zip bash setup-specflow.sh
Cách B (thủ công): clone + specflow-reset.sh → populate (C7) → commit → verify-scaffold.sh

## Manual steps còn lại (script không tự làm — Tech Lead, xem Handbook App B)
1. Secrets: .env.local từ .env.example + keys từ nguồn chính thức
2. GitHub repo dưới Nexlab org + push + add team
3. Supabase/hosting project + connect + RLS
4. Claude Code cài + auth trên máy chạy

## Handoff theo team
- Dev: Phase D → /implement-task TASK-001
- QA: nhận docs/specs/TEST_PLAN.md (QA own) → dựng automation suite từ
  automation map → security checklist chạy trước PH-6

⚠️ Nguồn chân lý: sau populate, SPEC TRONG REPO thắng. Chat = nơi soạn thảo.
Thay đổi requirements → quay lại Generator Mode M3, nhưng output chỉ có hiệu lực
sau Tech Lead review + commit spec: + resolve cascade.
Bug → /fix-bug (Type A/B{/C nếu AI}). Tweak → /tweak.
```

---

## T10 — setup-specflow.sh (script tự động Phase B + C7)

Generate CUỐI CÙNG sau khi mọi artifact approved. Nhúng artifacts thật vào các heredoc placeholder.

```bash
#!/usr/bin/env bash
# setup-specflow.sh — {Project Name} · generated by SpecFlow Scaffold Generator
# Usage: TEMPLATE_SOURCE=/path/to/specflow-template-v1.7.zip bash setup-specflow.sh
set -euo pipefail

PROJECT_NAME="{project-slug}"
TEMPLATE_SOURCE="${TEMPLATE_SOURCE:-}"
HAS_UI={true|false}
HAS_AI={true|false}

echo "=== SpecFlow Setup: $PROJECT_NAME ==="

# --- Phase B: template scaffold ---
if [ -n "$TEMPLATE_SOURCE" ]; then
  if [[ "$TEMPLATE_SOURCE" == *.zip ]]; then unzip -q "$TEMPLATE_SOURCE" -d "$PROJECT_NAME"
  else git clone --depth 1 "$TEMPLATE_SOURCE" "$PROJECT_NAME" && rm -rf "$PROJECT_NAME/.git"; fi
  cd "$PROJECT_NAME"
  [ -f scripts/specflow-reset.sh ] && bash scripts/specflow-reset.sh
else
  echo "⚠️  KHÔNG có TEMPLATE_SOURCE — tạo cấu trúc + artifacts, nhưng THIẾU thành phần 🔒"
  echo "⚠️  (skills/commands/hooks/settings.json). Repo CHƯA production-ready."
  mkdir -p "$PROJECT_NAME" && cd "$PROJECT_NAME"
fi

# --- Cấu trúc thư mục (idempotent) ---
mkdir -p docs/specs/tasks docs/progress/sprints .claude/rules
[ "$HAS_UI" = true ] && mkdir -p docs/design/pages docs/design/assets
[ "$HAS_AI" = true ] && mkdir -p prompts evals

# --- Helper: ghi file có backup ---
write_file() {  # $1=path ; nội dung từ stdin
  [ -f "$1" ] && cp "$1" "$1.bak"
  cat > "$1"
}

# --- Phase C7: populate artifacts (heredoc từng file đã approve) ---
write_file docs/specs/PRD.md << 'SPECEOF'
{PRD content đầy đủ}
SPECEOF

write_file docs/specs/architecture.md << 'SPECEOF'
{architecture content}
SPECEOF

write_file CLAUDE.md << 'SPECEOF'
{CLAUDE.md <30 dòng}
SPECEOF

write_file .claude/rules/02-tech-stack.md << 'SPECEOF'
{content}
SPECEOF
# ... tương tự 03/04 (+07/08/09 nếu bật), từng TASK-NNN.md,
#     design MASTER.md + pages/*.md, BLOCKERS.md, JOURNAL.md, SPRINT-1.md

# --- Commit + verify ---
if [ ! -d .git ]; then git init -q; fi
git add -A
git commit -q -m "spec: initial PRD + architecture + tasks (SpecFlow Scaffold Generator)" || true
if [ -f scripts/verify-scaffold.sh ]; then
  bash scripts/verify-scaffold.sh
else
  echo "⚠️  verify-scaffold.sh không có (thiếu template) — chạy verify sau khi merge template"
fi
echo "=== Done. Next: Phase D onboarding → /implement-task TASK-001 ==="
```

**Quy tắc generate script**: mọi artifact approved phải có heredoc tương ứng — không để placeholder sót. Delimiter dùng `'SPECEOF'` (có quote — không expand biến trong nội dung). Không tự chế nội dung cho các phần 🔒.

---
*SpecFlow Templates Bundle v1.2 · Nexlab · Companion doc cho SpecFlow Scaffold Generator — v1.2: +T11 TEST_PLAN (QA own), T9 update manual steps + handoff theo team*
