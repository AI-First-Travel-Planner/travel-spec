# Agent Harness Theory — Companion Doc #5

> ⚠️ **GUARD NOTE (đọc kỹ — file hệ Package Generation thế hệ trước)**: Lý thuyết 7 layers là nền tảng BỀN VỮNG — dùng để tư vấn thiết kế harness, viết Agent Contract, giải thích "tại sao". NHƯNG các chi tiết implementation là chuẩn cũ, khi áp dụng PHẢI thay bằng chuẩn v1.7 (Handbook v1.2 thắng):
> - **"CLAUDE.md < 500 lines"** (§5.6, §5.8) → chuẩn v1.7 là **<30 dòng @imports** (Handbook §6.1). BỎ QUA con số 500/1000.
> - **steering.md** (Layer 4 Memory) → scaffold v1.7 KHÔNG có file này; vai trò "strategic memory" do CLAUDE.md Business Logic + docs/methodology/ đảm nhiệm.
> - **INDEX.md pattern** (skills/commands/agents INDEX) → v1.7 không dùng INDEX.md; skills tự discover qua frontmatter `description`, commands là wrapper mỏng.
> - **Folder `03-claude-code/`, `02-architecture/`, `05-quality/`** → workspace hệ cũ; v1.7 dùng `.claude/`, `docs/specs/`, `docs/progress/` (Handbook §5).
> - **§15 References** trỏ `workspace-structure.md` — file này KHÔNG có trong Project Knowledge hiện hành (đã loại vì mâu thuẫn scaffold v1.7). Bỏ qua reference đó.
> Template phần 🔒 hiện hành: specflow-harness-templates.md. Ví dụ trong file này chỉ minh họa NGUYÊN LÝ layer — không copy làm template.

> **Mục đích**: Constitutional document cho cách hiểu Agent Harness — framework 7 layers chi phối toàn bộ thiết kế SpecFlow Package.
> **Reference từ**: `instructions.md` Section 3 (Agent Harness Architecture overview), Phase 4 (Harness Composition)
> **Đọc khi**: Designing harness mới, debug harness behavior, train team mới về SDD methodology
> **Reading time**: 30-45 phút (đọc 1 lần đầu, sau đó skim khi cần ref)

---

## 1. Tại sao cần Agent Harness?

### 1.1. Vấn đề cốt lõi của agentic coding

Khi Claude Code (hoặc bất kỳ AI agent nào) work trên codebase, có 5 failure modes phổ biến:

1. **Context drift** — Agent quên context theo thời gian, làm sai pattern đã established
2. **Capability sprawl** — Agent có quá nhiều tools, không biết khi nào dùng cái gì
3. **Constraint violation** — Agent làm những thứ KHÔNG được phép (vd: edit secret files)
4. **Coordination chaos** — Multiple agents (sub-agents) overlap, conflict, hoặc orphan
5. **Recovery paralysis** — Khi gặp lỗi, agent không biết cách rollback hoặc resume

Without harness → mỗi project tự implement giải pháp ad-hoc → không reproducible, không transferable, không scalable.

### 1.2. Harness là gì?

**Định nghĩa**: Agent Harness là **structured scaffolding** xung quanh AI agent, gồm 7 layers, đảm bảo agent hoạt động:
- **Predictably** (có thể dự đoán được behavior)
- **Observably** (có thể quan sát được hoạt động)
- **Recoverably** (có thể recover khi fail)
- **Composably** (có thể combine với agents khác)

**Analogy**: Giống như astronaut suit (thực sự gọi là "EVA harness") — không phải bản thân astronaut, mà là **infrastructure** giúp astronaut survive và work effectively trong môi trường khắc nghiệt.

### 1.3. Tại sao 7 layers?

Số 7 không phải arbitrary. Mỗi layer trả lời 1 câu hỏi căn bản về agent:

| # | Layer | Câu hỏi |
|---|---|---|
| 1 | Identity | "Tôi là ai?" |
| 2 | Capability | "Tôi làm được gì?" |
| 3 | Constraint | "Tôi KHÔNG được làm gì?" |
| 4 | Memory | "Tôi nhớ gì?" |
| 5 | Coordination | "Tôi cộng tác với ai?" |
| 6 | Validation | "Tôi kiểm chứng thế nào?" |
| 7 | Recovery | "Tôi xử lý lỗi thế nào?" |

Bỏ bất kỳ layer nào → agent có gap → predictable failure mode tương ứng.

---

## 2. Layer 1: Identity

### 2.1. Định nghĩa
Identity layer trả lời câu hỏi "Agent này là ai trong context này?" — bao gồm role, persona, và mission.

### 2.2. Primitives trong Claude Code

**Primary**:
- **`CLAUDE.md`**: File trong root của codebase, define project context + agent role + working patterns
- **Sub-agent persona declarations**: Mỗi sub-agent file có frontmatter định nghĩa role

**Secondary**:
- **System prompt** (managed by Anthropic, agent không control)
- **User context** (project knowledge, custom instructions)

### 2.3. Anatomy của Identity layer

```markdown
# Project: {Name}

## Mission
{1 sentence: agent's purpose in this codebase}

## Role
{Implementer | Reviewer | Architect | Tester}

## Persona traits
- Senior engineer mindset
- Vietnamese-first communication
- Direct, no hedging when confident
- Push back when seeing anti-patterns

## Authority
- Can: implement features, refactor code, write tests
- Cannot: change architecture, modify ADRs, deploy to prod
```

### 2.4. Examples

**Strong identity**:
```markdown
You are the implementer agent for the PHR healthcare project at Nexlab.
You write production-grade Vietnamese-localized code following PDPL compliance.
You push back on architectural changes — those go through ADR process.
```

**Weak identity**:
```markdown
You are a helpful assistant.
```
→ Too generic. Agent will try to be everything, do nothing well.

### 2.5. Anti-patterns
- ❌ **Multiple identities trong cùng CLAUDE.md** — agent confused về role
- ❌ **Identity mâu thuẫn với capability** (vd: claim "Senior architect" nhưng denied edit ADRs)
- ❌ **Persona generic** ("helpful assistant", "AI engineer") — không actionable
- ❌ **No explicit "DO NOT" list** — agent assume hơi nhiều quyền

### 2.6. Validation
- [ ] Identity declared trong file persistent (CLAUDE.md hoặc sub-agent file)
- [ ] Role specific to project context (không generic)
- [ ] Authority boundaries explicit (Can / Cannot)
- [ ] Persona traits actionable (không buzzword)

---

## 3. Layer 2: Capability

### 3.1. Định nghĩa
Capability layer trả lời "Agent làm được những gì?" — gồm tools, skills, commands, và external integrations.

### 3.2. Primitives trong Claude Code

**Primary**:
- **Built-in tools**: Read, Write, Edit, Bash, Grep, Glob, WebFetch
- **Skills (`SKILL.md` library)**: Procedural playbooks
- **Slash commands**: Custom user commands
- **MCP servers**: External integrations

**Secondary**:
- **Sub-agents** (cũng là capability của main agent — khả năng delegate)

### 3.3. Capability Discovery

Agent phải **discoverable** capabilities — biết mình có gì để dùng. Implementation:

```
03-claude-code/
├── skills/
│   └── INDEX.md       # Catalog of all skills with trigger summaries
├── commands/
│   └── INDEX.md       # Catalog of slash commands
└── agents/
    └── INDEX.md       # Catalog of sub-agents
```

INDEX.md là critical — without it, capabilities effectively don't exist (agent không biết để dùng).

### 3.4. Skill design principles

**Atomic**: Mỗi skill làm 1 việc tốt, không sprawl
- ✅ `app-router-patterns/` — Next.js App Router patterns
- ❌ `nextjs-everything/` — too broad

**Discoverable**: Trigger conditions clear trong frontmatter
```yaml
trigger_when:
  - "user yêu cầu tạo new page trong Next.js App Router"
  - "convert pages router code sang app router"
```

**Composable**: Skills có thể chain
```yaml
# Skill A
depends_on: [skill-B, skill-C]
```

**Versioned**: SemVer cho skill evolution
```yaml
version: 1.2.0
```

### 3.5. Anti-patterns
- ❌ **Capability sprawl** — 50+ skills không categorized → agent overwhelm
- ❌ **Overlapping skills** — 2 skills cùng cover 1 use case → ambiguity
- ❌ **No INDEX** — capabilities exist but not discoverable
- ❌ **Skills là rules in disguise** — "you must do X" thay vì procedure
- ❌ **Skills with side effects** không declared (vd: skill ngầm modify global state)

### 3.6. Validation
- [ ] Mỗi capability có discovery mechanism (INDEX.md)
- [ ] Capabilities atomic (1 skill = 1 concern)
- [ ] No overlap (mỗi use case có 1 canonical skill)
- [ ] Triggers clear (agent biết khi nào invoke)
- [ ] Side effects declared

---

## 4. Layer 3: Constraint

### 4.1. Định nghĩa
Constraint layer trả lời "Agent KHÔNG được làm gì?" — guardrails được enforced, không phải khuyến nghị.

### 4.2. Critical principle: Enforceable, not advisory

Constraints phải có **enforcement mechanism**:
- ❌ "Please don't commit secrets" trong CLAUDE.md → advisory only
- ✅ Hook check `git diff` trước commit, block if secrets detected → enforced

### 4.3. Primitives trong Claude Code

**Primary**:
- **Hooks** (`.claude/settings.json`): PreToolUse + PostToolUse
- **Permissions allow/deny lists**: Tool + path patterns
- **Denied tools**: Hard block at tool level

**Secondary**:
- **Rule catalog** (`rules/*.md`): Documented rules với enforcement mapping
- **CLAUDE.md "DO NOT" section**: Reinforcement (but not primary enforcement)

### 4.4. Hook anatomy

**Critical format** (sai = audit fail):
```json
{
  "hooks": {
    "PreToolUse": [        // ARRAY, not object
      {
        "matcher": "Edit|Write",
        "hooks": [          // ARRAY of hook actions
          {
            "type": "command",
            "command": "node check-secrets.js \"$CLAUDE_FILE_PATHS\""
          }
        ]
      }
    ],
    "PostToolUse": [...]    // ARRAY
  }
}
```

**Hook lifecycle**:
- **PreToolUse**: Run BEFORE tool executes. Can BLOCK by exit non-zero.
- **PostToolUse**: Run AFTER tool executes. Cannot block, but can trigger side effects (lint, format, test).

### 4.5. Permissions vs Hooks

| Mechanism | Use case | Speed |
|---|---|---|
| Permissions allow/deny | Static path/tool patterns | Instant |
| PreToolUse hook | Dynamic checks (content-based) | Slower (run script) |
| PostToolUse hook | Side effects (format, test) | After action |

**Best practice**: Use permissions for known-static rules, hooks for dynamic checks.

### 4.6. Rule → Enforcement mapping

Mỗi rule trong `rules/{name}.md` PHẢI declare enforcement:

```yaml
---
name: code-quality
enforcement: hook        # hook | review | manual
severity: error          # error | warning | info
---
```

| Enforcement | Mechanism | Example |
|---|---|---|
| `hook` | Automated via .claude/settings.json | "lint-on-edit" |
| `review` | Reviewer sub-agent checks | "no business logic in components" |
| `manual` | Human review only | "pricing logic correctness" |

Rule với `enforcement: hook` MUST có hook file tương ứng — audit fails otherwise.

### 4.7. Anti-patterns
- ❌ **Constraint without enforcement** — "please don't" without check
- ❌ **Hook JSON sai format** (object instead of array) — silent fail
- ❌ **Over-permission** — `allow: ["**/*"]` defeats the purpose
- ❌ **Under-permission** — too restrictive, agent can't function
- ❌ **Constraints scattered** across multiple files without rule catalog

### 4.8. Validation
- [ ] Hooks JSON đúng format (arrays)
- [ ] Hook scripts referenced tồn tại
- [ ] Permissions allow/deny match working scope
- [ ] Mọi rule với enforcement: hook có hook file
- [ ] Critical secrets/files protected (PreToolUse blocks)

---

## 5. Layer 4: Memory

### 5.1. Định nghĩa
Memory layer trả lời "Agent nhớ gì giữa các sessions?" — persistent context không bị lose khi conversation reset.

### 5.2. Critical insight: Agent có short-term + long-term memory

**Short-term** (within session): Conversation history
- Tự động managed bởi Claude Code
- Reset khi session end

**Long-term** (across sessions): Files trong codebase
- Phải explicitly write/read
- Persistent

Agent Harness focus vào **long-term memory** — short-term self-managed.

### 5.3. Primitives trong Claude Code

**Primary**:
- **`CLAUDE.md`** — Operational memory (project context, conventions, patterns)
- **`steering.md`** — Strategic memory (vision, principles, North Star)
- **ADRs (`02-architecture/ADR-*.md`)** — Decision memory (why we chose X)
- **`CHANGELOG.md`** — Evolution memory (what changed, when, why)

**Secondary**:
- Code comments (micro-memory)
- Commit messages (granular history)
- TASK files với "Notes" section (per-task memory)

### 5.4. Memory hierarchy (Critical to understand)

```
steering.md         — North Star, principles, vision
   ↓ (informs)
CLAUDE.md           — Operational context, current state
   ↓ (informs)
ADRs                — Specific decisions with rationale
   ↓ (informs)
Code + Comments     — Implementation memory
```

**Direction matters**:
- Higher level (steering) updates RARELY
- Lower level (code) updates frequently
- Higher informs lower, not reverse

### 5.5. CLAUDE.md vs steering.md vs ADR (common confusion)

| File | Scope | Update frequency | Content |
|---|---|---|---|
| `CLAUDE.md` | Operational context cho Claude Code | When onboarding new modules/patterns | Tech stack, conventions, working patterns, DO NOT |
| `steering.md` | Strategic vision của project | 1-2x per year | North Star, immutable principles, anti-goals |
| `ADR-XXX.md` | Specific decision với rationale | Append-only (1 per decision) | Context, decision, alternatives, consequences |

**Trộn lẫn → audit fail**:
- ❌ Vision trong CLAUDE.md → sai chỗ (should be steering)
- ❌ Implementation detail trong steering.md → sai chỗ (should be CLAUDE)
- ❌ Decision rationale trong CLAUDE.md → sai chỗ (should be ADR)

### 5.6. Memory hygiene principles

**1. Append-only for decisions** (ADRs, CHANGELOG)
- Don't delete deprecated ADRs — mark "Superseded by ADR-YYY"
- Don't rewrite history — add new entries

**2. Compaction for operational context**
- CLAUDE.md should be compact (< 500 lines)
- If grows too large → split into modular files referenced from CLAUDE.md

**3. Explicit over implicit**
- Don't assume agent will infer from code patterns alone
- Document patterns in CLAUDE.md or skills

**4. Versioned for traceability**
- Memory files có version trong frontmatter hoặc filename
- Bump version khi material change

### 5.7. Anti-patterns
- ❌ **No CLAUDE.md** — agent has to re-discover project mỗi session
- ❌ **Mixing memory types** (vision in operational file, etc.)
- ❌ **Stale memory** — CLAUDE.md outdated, agent works on wrong assumption
- ❌ **Memory bloat** — CLAUDE.md > 1000 lines, too much to load each session
- ❌ **Decisions without ADRs** — "we chose X" with no rationale recorded

### 5.8. Validation
- [ ] CLAUDE.md tồn tại, < 500 lines, focuses operational
- [ ] steering.md tồn tại, focuses vision/principles
- [ ] ADRs cho mọi major decision
- [ ] CHANGELOG updated với mỗi version
- [ ] Memory files distinct (no content overlap)

---

## 6. Layer 5: Coordination

### 6.1. Định nghĩa
Coordination layer trả lời "Agent cộng tác với ai và như thế nào?" — patterns cho multi-agent work.

### 6.2. Khi nào cần Coordination layer?

**Single-agent project**: Coordination layer minimal (just main agent)
**Multi-agent project**: Coordination critical

**Khi nào dùng sub-agents**:
- Task có clear sub-tasks với different concerns (vd: implementer + reviewer)
- Need read-only context (vd: spec-validator chỉ read, không edit)
- Parallel work possible (vd: tester + implementer cùng lúc)
- Specialized expertise (vd: security-auditor focus security)

**Khi nào KHÔNG cần sub-agents**:
- Task linear, single concern
- Sub-agent overhead > task complexity
- Context không meaningfully different

### 6.3. Primitives trong Claude Code

**Primary**:
- **Sub-agent files** (`agents/{name}.md`)
- **Task tool** (delegate to sub-agent)
- **File-based handoff** (write to file, sub-agent reads)

**Secondary**:
- **Slash commands** (could trigger agent workflows)
- **Message-based handoff** (return to main agent với output)

### 6.4. Agent Contract (Critical concept)

Mỗi sub-agent có **explicit contract**:

```markdown
---
name: reviewer
role: Code reviewer (read-only)
---

## Inputs (contract)
- file_paths: list of files to review
- review_type: "code" | "spec" | "ADR"
- ruleset: list of rule names to apply

## Outputs (contract)
- review-report.md với fields:
  - findings: [{severity, location, issue, suggestion}]
  - passed: boolean
  - blockers: integer count

## Tools allowed
- Read, Grep, Glob

## Tools denied
- Edit, Write, Bash, WebFetch
- (read-only agent)

## Handoff
- If passed=true → main agent continues
- If passed=false, blockers>0 → main agent stops, surface findings
- If passed=false, only warnings → main agent surfaces but continues
```

**Why contracts matter**:
- Main agent biết exactly what to expect
- Sub-agent boundaries explicit (no scope creep)
- Composable (swap sub-agents nếu contract match)

### 6.5. Coordination patterns

**Pattern 1: Sequential delegation**
```
Main → Implementer → Reviewer → Tester → Main
```
Each agent finishes before next.

**Pattern 2: Parallel work**
```
Main spawns: Implementer + Documenter (parallel)
   ↓
Main waits both done → Reviewer
```

**Pattern 3: Validation gate**
```
Main → Implementer → Reviewer
                       ↓
                If fail → back to Implementer
                If pass → continue
```

**Pattern 4: Specialized routing**
```
Main inspects task → routes to:
  - Frontend dev sub-agent (UI tasks)
  - Backend dev sub-agent (API tasks)
  - DevOps sub-agent (infra tasks)
```

### 6.6. Handoff mechanics

**File-based** (preferred for SDD):
```
Implementer writes: src/feature.ts
                    ↓
Reviewer reads: src/feature.ts
              writes: review-report.md
                    ↓
Main reads: review-report.md → decides next
```

**Message-based** (lighter):
```
Main delegates with prompt → Sub-agent processes → returns text
Main reads return value → decides
```

**Trade-offs**:
- File-based: persistent, auditable, but slower
- Message-based: fast, but ephemeral

### 6.7. Anti-patterns
- ❌ **No contract** — sub-agent does whatever, main can't predict
- ❌ **Overlapping responsibilities** — 2 sub-agents both edit same file
- ❌ **Sub-agent over-permissioned** — reviewer with Edit tool defeats purpose
- ❌ **No handoff signal** — main doesn't know when sub-agent done
- ❌ **Sub-agent recursion** — sub-agent spawns sub-agent spawns... infinite

### 6.8. Validation
- [ ] Mỗi sub-agent có contract (inputs/outputs/tools)
- [ ] Tools allowed/denied appropriate to role
- [ ] Handoff mechanism explicit
- [ ] No overlapping responsibilities
- [ ] No recursive sub-agent spawning

---

## 7. Layer 6: Validation

### 7.1. Định nghĩa
Validation layer trả lời "Agent kiểm chứng output thế nào?" — quality gates trước khi commit/deliver.

### 7.2. Validation hierarchy

```
Implementation (agent writes code)
   ↓
Self-validation (agent checks own work)
   ↓
Automated validation (linter, formatter, tests)
   ↓
Sub-agent validation (reviewer agent)
   ↓
Human validation (PR review)
```

Each layer catches different issues. Cumulative > any single layer.

### 7.3. Primitives trong Claude Code

**Primary**:
- **PostToolUse hooks** — automated lint/format/test sau edit
- **Reviewer sub-agent** — structural review
- **`test-strategy.md`** + test files — test coverage
- **`definition-of-done.md`** — checklist gating

**Secondary**:
- **TASK file "Validation Steps"** — per-task validation
- **`audit-checklist.md`** — package-level audit

### 7.4. Validation per artifact type

**Code**:
- Lint passes (ESLint, Pylint)
- Format correct (Prettier, Black)
- Tests pass (unit + integration)
- Type check passes (TypeScript, mypy)
- Coverage meets target

**Specs (PRD, ADR)**:
- Sections complete (no missing required fields)
- Cross-references valid
- Persona names consistent
- Source verified (no unverified claims)

**Configs (settings.json)**:
- JSON valid syntax
- Schema compliance (hooks format)
- Referenced files exist

**Documentation**:
- No broken links
- Code samples runnable
- Examples cover edge cases

### 7.5. Definition of Done (DoD) levels

```
TASK DoD:        Code + tests + reviewer pass
Sprint DoD:      All TASKs done + demo + retrospective
Phase DoD:       All sprints done + phase metrics achieved
Package DoD:     All phases done + audit pass + sign-off
```

Each level has explicit DoD checklist trong `definition-of-done.md`.

### 7.6. Validation timing

| Validation | Timing | Mechanism |
|---|---|---|
| Lint | After every Edit | PostToolUse hook |
| Format | After every Edit | PostToolUse hook |
| Affected tests | After Edit code files | PostToolUse hook |
| Full test suite | Before commit | Git pre-commit hook |
| Code review | Before merge | Reviewer sub-agent |
| Audit | End of Phase 6 | Manual + checklists |

**Principle**: Validate as early as possible. Cost of fix grows exponentially with delay.

### 7.7. Anti-patterns
- ❌ **No automated validation** — relying purely on human review
- ❌ **Validation only at end** — issues discovered too late
- ❌ **Reviewer with edit tools** — review compromised
- ❌ **DoD vague** ("looks good", "works fine") — not measurable
- ❌ **Skip validation for "trivial" changes** — most prod bugs from "trivial" changes

### 7.8. Validation
- [ ] PostToolUse hooks setup cho lint/format/test
- [ ] Reviewer sub-agent với clear contract
- [ ] DoD explicit per level (TASK/Sprint/Phase/Package)
- [ ] Validation steps trong mỗi TASK file
- [ ] Test coverage targets declared

---

## 8. Layer 7: Recovery

### 8.1. Định nghĩa
Recovery layer trả lời "Agent xử lý lỗi và rollback thế nào?" — resilience khi things go wrong.

### 8.2. Recovery scenarios

**Scenario 1: Tool failure**
- Bash command exits non-zero
- File write fails
- Network error in WebFetch

**Scenario 2: Validation failure**
- Tests fail after change
- Linter errors after edit
- Reviewer rejects code

**Scenario 3: Mid-task interruption**
- Session crash
- User interrupts
- Context limit hit

**Scenario 4: Wrong path taken**
- Implemented wrong feature
- Modified wrong file
- Made architecturally bad choice

**Scenario 5: AI failure modes**
- Hallucination (made up API)
- Context drift (forgot pattern)
- Agent amnesia (lost context mid-task)

Each scenario needs explicit recovery strategy.

### 8.3. Primitives trong Claude Code

**Primary**:
- **Git checkpoints** (commit per TASK or per sub-task)
- **Git stash** (uncommitted work safety)
- **TASK file "Notes"** (resume context)
- **Recovery skills** (`skills/.../recovery/`)

**Secondary**:
- **CHANGELOG** (track what changed for rollback)
- **Backup snapshots** (per phase completion)

### 8.4. Recovery patterns

**Pattern 1: Per-TASK checkpoint**
```
Start TASK → Create branch / commit checkpoint
Work on TASK
If success → commit, mark TASK done
If failure → reset to checkpoint, retry or abandon
```

**Pattern 2: Atomic file changes**
```
Edit multiple files for 1 logical change
If validation fails after all edits → revert ALL files
```

**Pattern 3: Session resume**
```
Session crashes mid-TASK
New session: Read TASK file "Notes" + CLAUDE.md + recent commits
Resume from last known good state
```

**Pattern 4: Hallucination detection**
```
Agent claims to use library X
Recovery: Check package.json — does X exist?
If no → flag, install or alternative approach
```

**Pattern 5: Context drift correction**
```
Agent makes change inconsistent với established pattern
Reviewer sub-agent catches drift
Recovery: Refactor to align với pattern (reference CLAUDE.md)
```

### 8.5. Recovery playbook structure

`03-claude-code/recovery-playbook.md` (recommended):

```markdown
# Recovery Playbook

## Common failure: Test suite failure after edit

### Detection
PostToolUse hook reports failed tests

### Recovery steps
1. Read failing test output
2. Determine if test correct và code wrong, OR vice versa
3. If code wrong: revert edit, re-attempt with insight from test
4. If test wrong (unlikely): update test, re-run
5. If still fails after 2 attempts: surface to user

## Common failure: Lint errors

### Recovery
PostToolUse hook auto-fixes via ESLint --fix
If unfixable: surface to user with specific lint rule violated

## Common failure: Hallucinated API
...

## Disaster recovery: Session crash mid-TASK

### Recovery
1. Open new session
2. Read CLAUDE.md (current project state)
3. Read most recent TASK file (in-progress section)
4. Read git log (last 5 commits)
5. Read git diff (uncommitted changes)
6. Determine last known good state
7. Resume from there
```

### 8.6. Rollback strategies

**Granularity options**:
- File-level: `git checkout HEAD -- path/to/file`
- Commit-level: `git revert {commit}` or `git reset --hard {commit}`
- Branch-level: `git branch -D feature-branch`
- Package version: bump back, mark version deprecated

**When to use which**:
- Minor mistake → file-level
- Bad commit → commit-level
- Whole feature wrong → branch-level
- Architectural mistake → package version (with ADR explaining)

### 8.7. Failure mode declaration

Trong CLAUDE.md hoặc recovery-playbook.md, declare known failure modes:

```markdown
## Known AI failure modes in this project

### Hallucination of A3 Retail API endpoints
- Detection: Check against `02-architecture/api-contracts.md`
- Mitigation: Always verify endpoint exists in contract before calling

### Context drift in Vietnamese localization
- Detection: Reviewer agent checks UI text trong PRs
- Mitigation: Reference `i18n-vietnamese` skill before adding text

### Agent amnesia trong long TASKs
- Detection: TASK estimate > 8h, agent re-asks established context
- Mitigation: Split TASK into <4h chunks, persist context in TASK Notes
```

### 8.8. Anti-patterns
- ❌ **No checkpoints** — can't rollback granularly
- ❌ **No recovery playbook** — agent improvises (badly) when fails
- ❌ **No failure mode awareness** — same mistakes repeat
- ❌ **Auto-retry without insight** — same fail repeats infinitely
- ❌ **Silent recovery** — agent fixes silently, user doesn't learn

### 8.9. Validation
- [ ] Checkpoint strategy declared (per-TASK commits typical)
- [ ] Recovery playbook exists
- [ ] Failure modes documented
- [ ] Rollback commands referenced
- [ ] Disaster recovery (session crash) playbook exists

---

## 9. Cross-Layer Interactions

### 9.1. Layer interdependencies

Layers không độc lập — chúng influence lẫn nhau:

```
Identity ──┬── shapes ──> Capability (what role can do)
           └── shapes ──> Constraint (what role cannot do)

Capability ──── enabled by ──> Memory (knows what to use)
            ──── checked by ──> Validation (verifies usage correct)

Constraint ──── enforced via ──> Hooks (Validation layer)
            ──── recovered from ──> Recovery (when violated)

Memory ──── influences ──> Coordination (sub-agents share memory?)
       ──── trail for ──> Recovery (audit trail)

Coordination ──── needs ──> Validation (sub-agent contracts)
             ──── recovered via ──> Recovery (sub-agent failures)
```

### 9.2. Common layer mixing mistakes (audit fails)

| Mistake | Should be |
|---|---|
| Rule trong skills/ | Rule trong rules/ (Constraint layer) |
| Identity trong skills/ | Identity trong CLAUDE.md (Identity layer) |
| Decision rationale trong CLAUDE.md | Decision trong ADR (Memory layer) |
| Vision trong operational doc | Vision trong steering.md (Memory layer) |
| Hook config trong skill | Hook config trong .claude/settings.json (Constraint layer) |
| Sub-agent definition mixed với skill | Sub-agent trong agents/ (Coordination layer) |
| Validation logic trong implementer | Validation trong reviewer sub-agent (Validation layer) |

### 9.3. Layer balance principles

**No skipped layers**: Mọi 7 layers phải tồn tại, even if minimal.

Example minimal harness (small project):
- Identity: CLAUDE.md với 1 paragraph mission
- Capability: 2-3 skills
- Constraint: Basic permissions, 1-2 hooks
- Memory: CLAUDE.md + steering.md + 1-2 ADRs
- Coordination: Single agent (no sub-agents needed)
- Validation: Lint + format hooks + simple DoD
- Recovery: Per-TASK git commits

**No over-engineering**: Don't add layers complexity beyond project needs.
- Solo MVP project: minimal harness OK
- Enterprise multi-team: full harness needed

---

## 10. Composition Patterns

### 10.1. Single-agent composition (most common)

```
Main agent (Implementer)
├── Identity: Implementer role
├── Capability: Full skill library
├── Constraint: Standard permissions + hooks
├── Memory: CLAUDE.md + steering.md + ADRs
├── Coordination: None (single agent)
├── Validation: Hooks + self-review
└── Recovery: Per-TASK commits
```

**When**: MVP, small team, single concern

### 10.2. Implementer + Reviewer composition

```
Main (Implementer)
   ↓ (after each TASK done)
Reviewer (read-only sub-agent)
   ↓ (passes back review-report)
Main (decides: continue or fix)
```

**When**: Quality gates important, small overhead acceptable

### 10.3. Multi-specialist composition

```
Main (Orchestrator)
├── Routes to: Frontend Dev sub-agent (UI tasks)
├── Routes to: Backend Dev sub-agent (API tasks)
├── Routes to: DevOps sub-agent (infra tasks)
└── Routes to: Reviewer sub-agent (validation)
```

**When**: Large project, parallel work, distinct domain expertise

### 10.4. Pipeline composition

```
Spec Validator → Implementer → Reviewer → Tester → Documenter
   (gate)         (build)       (review)   (test)   (document)
```

**When**: Strict quality pipeline, enterprise compliance

### 10.5. Composition selection guide

| Project size | Team size | Recommended composition |
|---|---|---|
| MVP solo | 1 | Single-agent |
| Small product | 2-3 | Implementer + Reviewer |
| Medium product | 4-8 | Multi-specialist (3-4 sub-agents) |
| Enterprise | 10+ | Pipeline composition |

---

## 11. Maturity Model

Harness maturity grows over time. 5 levels:

### Level 1: Ad-hoc
- No CLAUDE.md
- No skills/ folder
- No hooks
- Agent improvises everything
- **Risk**: High, unpredictable

### Level 2: Documented
- CLAUDE.md với basic context
- Skills informally documented
- Some manual constraints
- **Risk**: Medium, knowledge in heads

### Level 3: Structured
- CLAUDE.md + steering.md
- Skills with INDEX
- Hooks for critical constraints
- **Risk**: Low, knowledge in code

### Level 4: Composable
- All 7 layers explicit
- Sub-agents với contracts
- Library `_library/` populated với reusable patterns
- **Risk**: Very low, scalable

### Level 5: Optimized
- All Level 4 +
- Cross-package learning (library evolution)
- Failure modes documented và mitigated
- Maturity model self-improvement
- **Risk**: Minimal, organizational learning baked in

**Target for Nexlab**: Start Level 2 (current state), aim Level 4 within 3 packages.

---

## 12. Harness Design Principles

### Principle 1: Make implicit explicit
- Don't assume agent will infer
- Document patterns, decisions, constraints

### Principle 2: Layers separate, never mix
- Identity ≠ Capability ≠ Constraint
- Mixing creates ambiguity

### Principle 3: Enforce, don't advise
- "Please don't" → too weak
- Hook + denied tool → enforced

### Principle 4: Discoverable capabilities
- Without INDEX, capability doesn't exist
- Catalog everything

### Principle 5: Recoverable by default
- Always have rollback path
- Checkpoint frequently

### Principle 6: Observable behavior
- Audit trail in CHANGELOG, commits, decisions
- Future self (or other agent) can understand history

### Principle 7: Composable agents
- Contracts make sub-agents swappable
- Avoid tight coupling

### Principle 8: Iterate the harness
- Harness itself evolves
- Treat harness as code (version, audit, refactor)

---

## 13. Common Harness Failure Modes

### Failure 1: Capability sprawl without discovery
- 50+ skills, no INDEX
- Agent overwhelm, picks randomly
- **Fix**: Categorize, INDEX, retire unused

### Failure 2: Constraints documented but not enforced
- "DO NOT" sections in CLAUDE.md
- No hooks backing them
- **Fix**: Move to rules/ với enforcement: hook

### Failure 3: Memory bloat
- CLAUDE.md grows to 2000 lines
- Each session loads tons of context
- **Fix**: Modular files, link from CLAUDE.md

### Failure 4: Sub-agent without contract
- Reviewer sub-agent has Edit tool
- Reviewer modifies code while reviewing
- **Fix**: Strict tools allowed/denied per agent

### Failure 5: No recovery playbook
- Agent fails, improvises, makes worse
- **Fix**: Document common failures + recovery

### Failure 6: Stale memory
- CLAUDE.md outdated, refers to old patterns
- Agent works on wrong assumptions
- **Fix**: Audit CLAUDE.md per package version

### Failure 7: Layers mixed
- Rule in skills/, identity in capability
- Audit fails, agent confused
- **Fix**: Migrate to correct layer

### Failure 8: No checkpoints
- Agent works for hours, can't rollback granular
- **Fix**: Per-TASK commits, frequent checkpoints

---

## 14. Glossary

- **Agent**: AI system làm work autonomously (Claude Code is the agent here)
- **Sub-agent**: Specialized agent invoked by main agent for specific tasks
- **Harness**: Structured scaffolding around agent (this whole document)
- **Layer**: One of 7 conceptual planes of harness
- **Primitive**: Concrete implementation of a layer (vd: CLAUDE.md is Identity primitive)
- **Skill**: Procedural playbook (Capability layer)
- **Rule**: Constraint statement với enforcement (Constraint layer)
- **Hook**: Script triggered before/after tool use (Constraint enforcement)
- **Contract**: Explicit input/output spec for sub-agent (Coordination layer)
- **Checkpoint**: Snapshot enabling rollback (Recovery primitive)
- **Failure mode**: Predictable way agent fails
- **Composition**: How agents combine (single, multi-specialist, pipeline)

---

## 15. References

- **Claude Code official docs**: https://docs.claude.com/claude-code
- **MCP (Model Context Protocol)**: https://modelcontextprotocol.io
- **Cross-references trong workspace**:
  - Operational: `instructions.md`
  - Workflow: `instructions.md` Phase 4 (Harness Composition)
  - Audit: `audit-checklists.md` Section 5 (Harness Audit)
  - Templates: `templates-bundle.md` Templates 1, 4, 5
  - Structure: `workspace-structure.md` Section 3 (`03-claude-code/`)

---

**End of Agent Harness Theory**

This document is constitutional — changes here ripple to all packages. Treat with care. Update version + log to CHANGELOG khi material change.

**Version**: 1.0.0
**Last updated**: 2026-04-21
**Reading time**: 30-45 minutes
