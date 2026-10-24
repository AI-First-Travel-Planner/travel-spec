# Sổ Tay SpecFlow — Nexlab SDD Handbook

> **Tài liệu tổng hợp chính thức**: Giới thiệu SDD/SpecFlow + Hướng dẫn setup dự án theo SpecFlow cho mọi quy mô dự án tại Nexlab.
> **Version**: 1.2 · **Ngày**: 2026-07-06
> **Nguồn**: SDD Team Playbook v2.0 · SDD Methodology Reference v1.5 (Gold Standard) · SpecFlow Replication Playbook v1.6 · Workshop Handbook Deck · Executive Overview · Idea-to-Spec Analysis · Product Strategy v1 · Claude Code official docs (Agent Teams, subagents, Remote Control) · Community best practices 2026
> **Changelog v1.0 → v1.1**: Thêm Design Flow (§12) · Idea-to-Spec 3 entry points (§9) · Hai hệ sinh thái SpecFlow (§15) · Pre-Contract Protocol (§20) · SDD Metrics Framework (§25) · Phần VII Infrastructure & Scale · Type C bug taxonomy cho AI projects · Gates 24→27 · Rule modules 07/08 · Appendices A-C
> **Changelog v1.1 → v1.2** (sau benchmark verified với Spec Kit/Anthropic docs): Context Management (§16.1) · Rationale 2 tầng AC (Glossary) · Constitution mapping + compaction-survival note (§6.1) · Differentiator "Master spec + cascade" trong bảng so sánh (§2) · Số liệu 33% unguided success (§1) · Platform features review vào quarterly health check (§25)

---

## Mục lục

**PHẦN I — NỀN TẢNG**
1. SDD là gì và tại sao Nexlab áp dụng
2. SpecFlow là gì — 3 trụ cột
3. 10 Nguyên tắc SDD (P1-P10)
4. Glossary hợp nhất

**PHẦN II — KIẾN TRÚC**
5. Cấu trúc scaffold chuẩn
6. Agent Harness cho Claude Code
7. 3-Tier Complexity Routing

**PHẦN III — SETUP DỰ ÁN MỚI**
8. Quyết định: Dùng SpecFlow hay không
9. Idea-to-Spec — 3 entry points thu thập requirements
10. Kickoff 4 Phases (A→D)
11. Mapping với Project Lifecycle PH-0→PH-6
12. Design Flow (PH-3)
13. 27 Verification Gates
14. Hướng dẫn setup theo từng Tier
15. Hai hệ sinh thái SpecFlow: Package Generation ↔ Scaffold Execution

**PHẦN IV — VẬN HÀNH**
16. Implement Loop — Protocol 8 bước
17. Operational Skills — 6 kịch bản vận hành + Bug taxonomy
18. Vai trò, Gates và Escalation
19. Tiêu chuẩn chất lượng & Delivery Checklist

**PHẦN V — TÌNH HUỐNG ĐẶC BIỆT**
20. Pre-Contract Protocol — PH-(-1)
21. Migration dự án Legacy
22. Emergency Procedures
23. Client Engagement & Change Request

**PHẦN VI — GOVERNANCE & METRICS**
24. Governance & Version Management
25. SDD Metrics Framework
26. Đánh giá tổng hợp: Conflicts & Resolutions
27. Quick Reference

**PHẦN VII — INFRASTRUCTURE & SCALE** *(dành cho Tech Lead / infra owner)*
28. Ba cấp độ orchestration trong Claude Code
29. Remote Machine Setup — chạy SpecFlow trên máy tại office
30. Fleet Architecture & Lộ trình triển khai

**APPENDICES**
- A. Agent Teams — Experimental (pilot only)
- B. Accounts & Environment Checklist
- C. Training Quiz & Per-role Deliverables

---
---

# PHẦN I — NỀN TẢNG

## 1. SDD là gì và tại sao Nexlab áp dụng

### 1.1. Định nghĩa

**Spec-Driven Development (SDD)** là phương pháp engineering của Nexlab, trong đó **spec (markdown files) là nguồn chân lý duy nhất** — code chỉ là implementation detail có thể thực thi được bởi máy. Khi spec và code mâu thuẫn, một trong hai sai — và methodology cho biết cái nào sai (qua bug taxonomy Type A/B/C) và cách reconcile (qua cascade alerts + fix-bug flow).

SDD **đảo ngược vibe coding**: thay vì code-first-spec-later, SDD ép spec-first-code-second. AI agents đọc spec → implement → verify against spec → audit trail tự động.

### 1.2. Bài học thực tế trước SDD

| Trước SDD | Với SDD |
|---|---|
| ClaudeCode tự quyết kiến trúc → refactor toàn bộ sau demo client | ClaudeCode chỉ implement theo spec — không tự quyết kiến trúc |
| Mỗi dev hiểu yêu cầu một kiểu → 30-50% effort là rework | Spec là nguồn sự thật duy nhất: CLAUDE.md, PRD, design spec |
| Không có test bảo vệ business logic → bug sau deploy khó tìm | Test seeds bảo vệ business logic — commit sai là biết ngay |
| Onboard thành viên mới mất 2-4 tuần chỉ để hiểu context | CLAUDE.md + JOURNAL.md → onboard trong 30 phút |
| Client đổi yêu cầu → không đánh giá được impact → slip deadline | Change Request process → mọi change có impact assessment |

> Số liệu ngành (Anthropic internal, verified 2026): unguided AI coding attempts chỉ thành công ~33%. Khoảng cách giữa 33% và production-ready chính là phần methodology — spec, test, gate — đảm nhiệm.

### 1.3. Ba lớp bảo vệ chất lượng Nexlab

| Lớp | Tên | Nội dung bắt buộc |
|---|---|---|
| Lớp 1 | **Spec** | CLAUDE.md + PRD + design spec là nguồn sự thật. Không implement nếu chưa có spec. Không thay đổi spec mà không commit. |
| Lớp 2 | **Test** | Unit tests cover business logic critical. Test seeds phải FAIL trước khi implement (TDD-RED). Không deploy khi test có FAIL. |
| Lớp 3 | **Gate** | Gate approval tại mỗi phase. Không pass gate không sang phase tiếp. Product Lead hoặc Tech Lead approve tùy gate. |

> **NGUYÊN TẮC CỐT LÕI**: Khi có pressure "code nhanh đi, spec sau" — đó là lúc SDD quan trọng nhất. Escalate với Product Lead. Không bao giờ tự quyết bỏ qua gate vì "lần này đặc biệt".

### 1.4. Mức độ tự động hóa đạt được

Với SpecFlow, ~**85% công việc engineering được automate**:

| Giai đoạn | Tự động hóa | Phần human |
|---|---|---|
| Brain Dump / Discovery | 70% | 30% — content quality |
| Spec generation | 90% | 10% — review + approve |
| Implementation TDD | 95% | 5% — approval gates |
| Operational events | 85% | 15% — Type B/C confirm, CONFIRM PROD |
| Audit/ledger | 100% | 0% (auto) |
| Sprint retro | 60% | 40% (team reflection) |

---

## 2. SpecFlow là gì — 3 trụ cột

> **SpecFlow** là phương pháp luận + bộ công cụ giúp tự động hóa quy trình phát triển phần mềm theo nguyên tắc SDD, encode kỷ luật engineering vào AI coding agents để output luôn production-ready, không phụ thuộc vào skill level của user.

### Trụ cột 1: SDD Methodology
Spec là nguồn chân lý, code là implementation detail. Inspire từ cộng đồng (Spec Kit, Kiro, cc-sdd, Superpowers) nhưng extended với Nexlab-specific innovations cho complex, long-running projects.

### Trụ cột 2: Agent Harness (Claude Code orchestration)
- **Skills** (10): encode workflow protocol cho mỗi loại task
- **Slash commands** (10): user-friendly invocation
- **Reviewer agent**: subagent độc lập, 9-section quality checklist
- **Hooks** (5 events): auto-enforce kỷ luật ở filesystem/git events

Kết quả: gõ `/implement-task TASK-005` → AI tự chạy TDD red-green-refactor → reviewer audit → completion record → ledger entry. **Không có khoảng trống cho vibe coding.**

### Trụ cột 3: Progress Layer (innovation độc nhất)

| File | Vai trò |
|---|---|
| `JOURNAL.md` | Narrative log cross-session, giải quyết Agent Amnesia |
| `BLOCKERS.md` | Risks active, dev đọc TRƯỚC mọi session |
| `CASCADE-ALERTS.md` | Phát hiện spec drift khi spec file edit |
| `BUGS.md` | Bug ledger với Type A/B/C classification |
| `DEPLOYS.md` | Deploy ledger với rollback SHA capture |
| `DECISIONS.md` | Tactical decisions log (non-ADR) |

**Tại sao quan trọng**: Long-running projects (8+ sprints) cần memory ngoài context window của AI. Filesystem-as-memory cho phép AI và human cùng tham chiếu, audit-able, version-able qua git.

### Differentiators so với cộng đồng

| Capability | Spec Kit | Kiro | Superpowers | **SpecFlow v1.7** |
|---|---|---|---|---|
| Slash commands | ✅ | ✅ | ✅ | ✅ |
| EARS notation | Optional | ✅ | ❌ | ✅ |
| Modular rules | Implicit | ✅ | Embedded | ✅ |
| **Progress layer 6-file** | ❌ | ❌ | ❌ | ✅ **độc nhất** |
| **Cascade alerts** | ❌ | ❌ | ❌ | ✅ **độc nhất** |
| **Bug taxonomy A/B/C** | ❌ | ❌ | ❌ | ✅ **độc nhất** |
| **Deploy skill với ledger** | ❌ | ❌ | ❌ | ✅ |
| **Sprint-close auto-fill** | ❌ | ❌ | ❌ | ✅ |
| **Master spec sống lâu + cascade** (Spec Kit bị phàn nàn chính thức về branch-per-feature làm spec phân mảnh) | ❌ | ❌ | ❌ | ✅ **độc nhất** |
| **Vietnamese-first** | ❌ | ❌ | ❌ | ✅ |

### Lộ trình SpecFlow → AI Project OS

- **Tier 1 (Q2 2026 — hiện tại)**: Manual SpecFlow — Claude Chat + scaffold. *Sổ tay này là blueprint cho Tier 1.*
- **Tier 2 (Q3-Q4 2026)**: SpecFlow SaaS MVP — web app, non-dev users
- **Tier 3 (2027+)**: AI Project OS — SpecFlow là module cốt lõi

> Methodology hôm nay **không đổi** khi product ra mắt — team migration zero-cost.

---

## 3. 10 Nguyên tắc SDD (P1-P10)

| # | Nguyên tắc | Nội dung |
|---|---|---|
| **P1** | **Spec is the source of truth** | Markdown trong `docs/specs/` declare hệ thống làm gì. Code là implementation. Disagree → spec thắng (trừ khi spec sai → Type B flow). |
| **P2** | **Failing tests before implementation (TDD-RED)** | Commit đầu per TASK: `test(TASK-NNN): failing tests`. Commit hai: `feat(TASK-NNN): impl`. CI enforce thứ tự. |
| **P3** | **One session, one task** | Mỗi Claude Code session thực thi đúng 1 TASK. Context không reuse across tasks. |
| **P4** | **Human approval for irreversible decisions** | AI proposes, human approves: new-spec trước write, deploy production + CONFIRM PROD, refactor plan, breaking changes, DB migrations. |
| **P5** | **Ledger-first for events** | Bugs, deploys, decisions log vào ledgers NHƯ MỘT PHẦN của action — không "document later". |
| **P6** | **Cascade detection on spec edits** | Spec file edited → explicit cascade alert identify downstream impact. Verification required trước resolve. |
| **P7** | **Reviewer agent is independent** | Code review = separate subagent, different model, read-only tools. Implementer không review chính mình. |
| **P8** | **Progress layer mandatory for Medium+** | Complex projects require full progress layer. Simple opt-out. Không middle ground. |
| **P9** | **Filesystem-as-memory, not vector DB** | Toàn bộ project state trong git-tracked markdown. |
| **P10** | **Evidence over assertion** | Claims ("done", "tests pass") require verifiable artifacts: commit, test output, reviewer verdict. |

**Meta-principle**: **Kỷ luật qua automation.** Human discipline fails at scale. Encode correct behavior thành path of least resistance.

---

## 4. Glossary hợp nhất

| Thuật ngữ | Định nghĩa |
|---|---|
| SDD | Spec-Driven Development — spec trước, code sau |
| SpecFlow | Methodology + scaffold + tooling implement SDD tại Nexlab; tương lai là SaaS product |
| CC / CCh | ClaudeCode (terminal) / ClaudeChat (claude.ai) |
| PRD | Product Requirements Document — 7 sections strict |
| AC | Acceptance Criteria — 2 tầng có chủ đích: **WHO→ACTION→RESULT** ở PRD (business-facing — client đọc hiểu và ký được) và **EARS** ở TASK ("WHEN {trigger} THE SYSTEM SHALL {behavior}" — machine-facing, CC parse và viết test trực tiếp). Kiro dùng EARS cả 2 tầng và bị phàn nàn client không đọc nổi requirements — SpecFlow tách 2 tầng để phục vụ đúng 2 audience |
| ADR | Architecture Decision Record |
| OOS | Out of Scope |
| CLAUDE.md | Project constitution — slim <30 dòng dùng @imports (chuẩn v1.7) |
| Progress layer | 6 ledger files: JOURNAL, DECISIONS, BLOCKERS, CASCADE-ALERTS, BUGS, DEPLOYS |
| Gate | Điểm kiểm tra cuối phase — pass mới sang phase tiếp |
| TDD-RED | Test viết trước implement, phải FAIL khi chưa có code (tên legacy: "test seed") |
| **Type A bug** | Code sai, spec đúng → fix code (~85% cases) |
| **Type B bug** | Spec sai/thiếu → fix spec TRƯỚC, code SAU (~15%) |
| **Type C bug** | Model behavior bug (AI projects only) — code đúng, spec đúng, nhưng model output degrade → fix = prompt patch / model pin / provider switch. Chỉ active khi project bật rule module `07-ai-project.md` |
| Cascade alert | Cảnh báo khi spec edit — identify downstream impact |
| Tweak | Thay đổi minor, hard-gated bởi banlist + cap (<10/dev/sprint) |
| CR | Change Request |
| Spec debt | Tích lũy Type B bugs — signal spec quality kém |
| Agent Amnesia | AI mất context giữa sessions — giải quyết bằng progress layer |
| Vibe coding / Spec theater | AP-1: implement không spec / AP-2: AC mơ hồ để pass gate |
| Subagent | Agent con trong 1 CC session, report-back-only (vd: reviewer) |
| Agent Teams | Nhiều CC instances phối hợp qua shared task list — experimental, xem Appendix A |
| Worktree | Git worktree — nhiều working copies cùng repo, isolation giữa sessions |
| Tailscale | Mesh VPN — kết nối máy office + laptop dev không mở port public |
| Coordinator | Node điều phối fleet (Agent Hub) — 2 lớp: deterministic + LLM |
| specs-repo | Repo coordination trung tâm cho fleet — GATE_STATUS.md, ESCALATION.md... |

---
---

# PHẦN II — KIẾN TRÚC

## 5. Cấu trúc scaffold chuẩn

SpecFlow v1.7 scaffold tổ chức theo **3-document + design + progress layer + agent harness**:

### 5.1. Specs layer — "WHAT"

```
docs/specs/
├── PRD.md                  # 7 sections STRICT:
│                           # 1. Overview & Goals  2. Users & Personas
│                           # 3. User Stories      4. Functional Requirements
│                           # 5. Non-Functional Requirements
│                           # 6. Out of Scope      7. Open Questions
├── architecture.md         # Stack + Folders + API + Data Models + ADRs + Cascade deps
└── tasks/
    └── TASK-NNN.md         # S/M sizing ONLY (L forbidden)
```

**TASK file format**:
```markdown
# TASK-001: [Task title]
**Complexity**: S | M · **Sprint**: 1 · **Dependencies**: none
**Estimate**: ~Nh · **Session**: 1 Claude Code session

## Description
[What, why, expected outcome]
## Test Cases (≥3 required)
- [ ] Write test: ...
## Acceptance Criteria (EARS)
- [ ] WHEN <trigger> THE SYSTEM SHALL <behavior>
## Files to Create/Modify
- path/to/file1
```

### 5.2. Design layer — "LOOK & FEEL" 【bổ sung v1.1 — bắt buộc khi có UI, Medium+】

```
docs/design/
├── MASTER.md            # Design system: tokens (color, typography, spacing),
│                        # component inventory, interaction patterns, responsive rules
├── pages/
│   └── {page-slug}.md   # Per-page spec: layout, components, states,
│                        # data bindings, error/empty/loading states
└── assets/              # Exported tokens, reference screenshots
```

Chi tiết workflow: xem §12 Design Flow.

### 5.3. Skills layer — "HOW"

| Nhóm | Skills | Tier |
|---|---|---|
| **Core 4** | implement-task, spec-check, finish-task, research | Simple+ |
| **Operational 4** | fix-bug, tweak, new-spec, deploy | Medium+ |
| **Advanced 2** | refactor, sprint-close | Complex only |

### 5.4. Progress layer — "MEMORY"

```
docs/progress/
├── JOURNAL.md · DECISIONS.md · BLOCKERS.md
├── CASCADE-ALERTS.md · BUGS.md · DEPLOYS.md
└── sprints/SPRINT-N.md
```

### 5.5. Agent harness

```
CLAUDE.md               # Slim <30 dòng, dùng @imports
.claude/
├── rules/
│   ├── 01-hard-rules.md      # 🔒 KHÔNG SỬA — 7 Hard Rules universal
│   ├── 02-tech-stack.md      # 🔧 CUSTOMIZE
│   ├── 03-structure.md       # 🔧 CUSTOMIZE
│   ├── 04-conventions.md     # 🔧 CUSTOMIZE
│   ├── 05-commands.md        # 🔒 KHÔNG SỬA
│   ├── 06-commit-style.md    # 🔒 KHÔNG SỬA
│   ├── 07-ai-project.md      # 🔶 OPTIONAL — bật khi có AI component (v1.1, xem §5.7)
│   └── 08-design-spec.md     # 🔶 OPTIONAL — bật khi có UI (v1.1, xem §12)
├── skills/   (10 SKILL.md) 🔒
├── commands/ (10 wrappers) 🔒
├── agents/reviewer.md 🔒
└── settings.json (5 hook events) 🔒
```

### 5.6. Methodology + support docs

```
docs/methodology/  🔒  RATIONALE.md · DECISION-TREES.md · SDD-PRINCIPLES.md
                       ANTI-PATTERNS-EXPLAINED.md · SKILL-CHAINING.md · specflow-schemas.json
docs/examples/     🔒  10+ sample session transcripts
docs/runbook/      🔒  SDD-CHEAT-SHEET.md · SDD-QUICKSTART.md · SDD-OPERATIONAL-RUNBOOK.md
```

### 5.7. AI-project additions 【v1.1 — khi bật rule module 07-ai-project.md】

Projects có AI component (LLM features, ML models) thêm:

```
prompts/            # Prompt files version-controlled — đổi prompt = commit spec(prompt): + cascade check
evals/              # Golden dataset + eval scripts chạy được trong CI
```

**PRD additions bắt buộc**:
- FR-AI-xxx: model/provider + fallback · input/output contract (schema) · failure behavior khi AI fail/hallucinate/timeout
- NFR-AI-quality: eval metric + threshold · NFR-AI-latency: p95 + streaming · NFR-AI-cost: token budget/request + monthly cap · NFR-AI-privacy: PII redaction, data residency

**Architecture additions**: ADR bắt buộc cho model selection (so sánh ≥2 providers).
**TASK additions**: TASK có AI component → Test Cases gồm ≥1 eval case. TDD-RED áp dụng cho eval: eval FAIL trước khi prompt/pipeline implement.
**Bug taxonomy**: kích hoạt Type C (xem §17.2).

### 5.8. Commit conventions (bộ hợp nhất 9 prefixes)

| Prefix | Dùng cho | PR | Reviewer |
|---|---|---|---|
| `feat(TASK-NNN)` | Implementation | ✅ | ✅ |
| `fix(BUG-NNN)` | Bug fix | ✅ | ✅ |
| `test(TASK\|BUG-NNN)` | Failing tests (before impl) | Part of PR | — |
| `spec(TASK-NNN)` | Spec file changes | ✅ | Cascade required |
| `design({page})` | Design spec changes — TRƯỚC khi CC implement UI | ✅ | — |
| `refactor({area})` | Structural, no behavior | ✅ | ✅ |
| `tweak({scope})` | Minor | Direct OK | — |
| `docs({scope})` | Tài liệu, journal, README | Direct OK | — |
| `chore({scope})` | Meta (npm, env, CI) | Conditional | — |

`sprint-close(SPRINT-N)` dùng riêng cho auto-fill retro.

---

## 6. Agent Harness cho Claude Code

### 6.1. CLAUDE.md — chuẩn modular (v1.7)

CLAUDE.md **slim <30 dòng, dùng `@imports`** load 6-8 modular rules. (Chuẩn cũ ≤150 dòng monolithic đã deprecated — mỗi dòng CLAUDE.md chiếm context window mỗi session; modular cho phép tách universal khỏi project-specific, update independent, governance rõ.)

**Bất tử qua compaction** (verified từ Claude Code docs): project-root CLAUDE.md + unscoped rules được **re-inject từ disk sau mỗi lần compaction**, trong khi nội dung chỉ nằm trong conversation bị summarize mất. Kiến trúc slim + @imports vì vậy không chỉ tiết kiệm context mà còn đảm bảo rules sống sót qua session dài — thêm một lý do kỹ thuật cho chuẩn này.

**Mapping với "Constitution" (Spec Kit)**: Spec Kit có `constitution.md` — nguyên tắc bất biến per-project. SpecFlow có tương đương 2 tầng: `01-hard-rules.md` (bất biến universal, mọi project) + CLAUDE.md section **Business Logic** (bất biến per-project, đồng thời là spec-conflict tiebreaker). Team member quen Spec Kit hỏi "constitution đâu" → chỉ vào 2 chỗ này.

### 6.2. 7 Decision Trees

| DT | Tên | Quyết định |
|---|---|---|
| DT-1 | Main router | User intent → Skill classification |
| DT-2 | Bug classification | Type A vs B (vs C nếu AI project) |
| DT-3 | Tweak gate | Allowlist + banlist + aggregate cap |
| DT-4 | Complexity sizing | S vs M (L forbidden) |
| DT-5 | Deploy gate | Env-scaled strictness |
| DT-6 | Research routing | ADR vs DEC vs INFO-only |
| DT-7 | Sprint-close split | Auto-fill vs human-fill |

### 6.3. 10 Anti-patterns (AP-1 → AP-10)

1. **AP-1 Vibe coding** — implement without spec
2. **AP-2 Spec theater** — vague AC to pass gates
3. **AP-3 Shortcut finish-task** — manual checkbox flip
4. **AP-4 Hidden deploy** — bypass ledger
5. **AP-5 Convenience bug log** — no BUG-NNN
6. **AP-6 Cascading tweaks** — split-attack
7. **AP-7 Context cramming** — 2 tasks in 1 session
8. **AP-8 Refactor smuggling** — hidden behavior change
9. **AP-9 Skipping reviewer**
10. **AP-10 Stale spec acceptance**

### 6.4. ClaudeCode rules — Không bao giờ vi phạm

| ✓ Luôn làm | ✗ Không bao giờ làm |
|---|---|
| `/clear` khi mở session mới hoặc sau spec change | Sửa expected values trong test để pass |
| Sau mỗi task: test → build → commit → update progress → chờ confirm | Thêm dependency chưa có trong CLAUDE.md |
| Bị stuck: DỪNG + 2 options + chờ confirm | Tự thay đổi kiến trúc khi gặp vấn đề |
| Đọc CLAUDE.md + BLOCKERS.md trước mọi việc | Implement khi chưa có spec committed |

### 6.5. Phân định quyền của ClaudeCode

**Domain = theo spec. Technical detail = CC có thể đề xuất.**
- Technical implementation detail (useMemo, tổ chức helpers) → Tech Lead xem xét accept
- Business logic, kiến trúc, mâu thuẫn ADR → Escape ngay, báo PM/Tech Lead

---

## 7. 3-Tier Complexity Routing

| | 🟢 **Simple** | 🟡 **Medium** | 🔴 **Complex** |
|---|---|---|---|
| **Tiêu chí** | ≤5 features, 1 dev, ≤1 tuần | 6-15 features, 1-3 devs, 2-8 tuần | >15 features, team 4+, >2 tháng |
| **Skills** | Core 4 | Core 4 + Op 4 | Tất cả 10 |
| **Progress layer** | Skip | JOURNAL + BLOCKERS + BUGS + DEPLOYS | Full 6-file + sprints/ |
| **Design layer** | Optional (inline TASK nếu ≤3 screens) | Bắt buộc khi có UI | Bắt buộc khi có UI |
| **Min files** | ~10 | ~23 | 40+ |
| **Setup time** | ~10 phút | ~30 phút | ~45 phút |
| **Ví dụ** | Internal tool nhỏ, demo | MVP client, tool team | clinic-agent, PHR, XCore |

---
---

# PHẦN III — SETUP DỰ ÁN MỚI

## 8. Quyết định: Dùng SpecFlow hay không

| Scenario | SpecFlow? | Tier | Ghi chú |
|---|---|---|---|
| Dự án sản phẩm thật (client/internal) | ✅ Yes | Medium/Complex | Full scaffold |
| PoC / Demo < 1 tuần | ⚠️ Optional | Simple | CLAUDE.md + core 4 skills |
| Hackathon / 1-day prototype | ❌ No | — | Overhead quá lớn |
| Script automation nhỏ lẻ | ❌ No | — | Không phải product |
| Research spike (timeboxed) | ⚠️ Partial | Simple | Chỉ TASK template |
| Migration legacy sang SDD | ✅ Yes | Complex | Xem §21 |

---

## 9. Idea-to-Spec — 3 entry points thu thập requirements 【mới v1.1】

Trước khi Brain Dump có nội dung tốt, requirements phải được thu thập đúng cách. Nexlab có 3 modality — chọn theo scenario:

| | **Form** (đang có) | **Survey Agent** (Q3 2026) | **Observer Agent** (Q4 2026) |
|---|---|---|---|
| Cách hoạt động | Điền form 8 câu hỏi | AI interviewer 1-on-1, adaptive, push back vague terms | AI listener trong meeting, diarization, extract realtime |
| User effort | Cao (mental load) | Trung bình (30-60' focused) | Thấp (họp bình thường) |
| Số người | 1 | 1 (đôi khi 2) | 2-10+ |
| Điểm mạnh | Nhanh cho power user | Ép specificity, chống spec theater | Capture group dynamics, decisions, disagreements |
| Fit nhất | PM/Dev đã có spec rõ | Solo founder, BS, async work | Workshop stakeholders, discovery call |
| Fit tệ nhất | Non-dev users | Multi-stakeholder enterprise | Solo ideation |

**Hybrid flow cho enterprise project** (chuẩn tương lai): Observer capture **breadth** trong workshop (90') → Survey Agent fill **depth** với từng stakeholder về open questions còn lại (15'/người) → combined Brain Dump → PRD generation.

### Interim protocol (cho đến khi 2 agents ship): "BA-mediated Brain Dump"

1. **BA/PM đóng vai Survey Agent** — dùng question flow chuẩn làm interview guide: vòng mở ("kể em nghe về dự án...") → constraint discovery → stakeholder + explicit out-of-scope → compliance theo domain (healthcare→BHYT/PDPL, fintech→KYC) → recap + confirm
2. **Push back vague terms**: "realtime" → bao nhiêu ms? "scale tốt" → bao nhiêu concurrent users? Surface contradictions (budget thấp + HA 99.9%?)
3. **Recording meeting** (với consent) — transcript + Claude Chat summarize thủ công
4. BA điền Brain Dump form từ notes → feed vào SpecFlow Chat skill
5. **Mom Test compliance**: hỏi behavioral past-tense, không hypothetical

> Interview notes của giai đoạn này chính là training data + validation cho Survey Agent — BA ghi lại patterns nào work/không work.

---

## 10. Kickoff 4 Phases (A→D)

**Từ zero đến productive team: ~2 giờ scaffold + 30-45 phút mỗi dev mới.**

```
Phase A (10')     Phase B (10')      Phase C (45'+)              Phase D (15'/dev)
Project intake → Scaffold setup  → Brain Dump + Specs        →  Team onboarding
                                    (+ C.5 Design nếu có UI)
```

### Phase A — Project intake (10')
- [ ] **A1**. Xác định tier (matrix §8)
- [ ] **A2**. Gather 4 inputs: project name + description · personas · stack constraints · timeline + team size
- [ ] **A3**. Identify Tech Lead + contributors
- [ ] **A4**. Tạo Notion page dưới teamspace phù hợp

### Phase B — Scaffold setup (10')
- [ ] **B1**. Clone template:
```bash
unzip specflow-template-v1.7.zip -d my-new-project
cd my-new-project && rm -rf .git && git init
```
- [ ] **B2**. Reset: `bash scripts/specflow-reset.sh`
- [ ] **B3**. Customize 3 rules: `02-tech-stack.md` · `03-structure.md` · `04-conventions.md` (KHÔNG sửa 01/05/06). Bật optional modules nếu cần: `07-ai-project.md` (AI component) · `08-design-spec.md` (có UI)
- [ ] **B4**. `./setup.sh`
- [ ] **B5**. `git commit -m "chore: initial SpecFlow v1.7 scaffold"`

### Phase C — Brain Dump + Specs (45'+)
- [ ] **C1**. Claude Chat → invoke SpecFlow Chat skill (hoặc dùng SpecFlow Package đã generate — xem §15)
- [ ] **C2**. Hoàn thành 8-question Brain Dump (input từ entry point đã chọn ở §9)
- [ ] **C3**. Review + approve **PRD** — đủ 7 sections
- [ ] **C4**. Review + approve **architecture** — ADRs + stack align
- [ ] **C5**. 【nếu có UI】**Design Flow** — xem §12. Với client project, đây là PH-3 đầy đủ; với internal nhanh, tối thiểu MASTER.md + pages cho Must stories
- [ ] **C6**. Review + approve **task breakdown** — S/M only, KHÔNG L
- [ ] **C7**. Populate scaffold: PRD, architecture, TASK-001→NN, design specs, seed BLOCKERS.md → commit `spec: initial PRD + architecture + tasks`

### Phase D — Team onboarding (15'/dev)
- [ ] **D1**. Share Notion page + sổ tay này
- [ ] **D2**. Mỗi dev đọc `docs/runbook/SDD-QUICKSTART.md` (~20')
- [ ] **D3**. Senior shadow 1 session với mỗi junior (~30')
- [ ] **D4**. Junior chạy 1 TASK size S solo → senior review PR
- [ ] **D5**. Team sync: cam kết **1 session = 1 task**

---

## 11. Mapping với Project Lifecycle PH-0→PH-6

Kickoff A→D là quy trình *setup scaffold kỹ thuật*. Với **dự án client**, scaffold nằm trong lifecycle tổ chức 7 phases — hai hệ thống lồng vào nhau:

| Phase | Tên | Chủ trì | Client | Deliverable | Mapping A→D |
|---|---|---|---|---|---|
| **PH-(-1)** | Pre-Contract 【v1.1】 | Account + PM + Tech Lead | Cao | Quotation + assumptions log | Trước mọi thứ — xem §20 |
| **PH-0** | Problem Discovery | Account + PM | Cao — phỏng vấn | PROBLEM.md (client confirm) | Input cho A + C (dùng entry points §9) |
| **PH-1** | Product Spec (PRD) | PM + SpecFlow/CCh | Cao — ký duyệt | PRD_v1.md (ký trước PH-2) | ≈ C2-C3 + client sign-off |
| **PH-2** | Technical Architecture | Tech Lead | Thấp | TechArch + ADRs | ≈ C4 |
| **PH-3** | Design & UI System | Designer | Trung bình | Figma + docs/design/ | ≈ C5 — xem §12 |
| **PH-4** | SDD Setup | Tech Lead + PM | Không | Scaffold committed | ≈ B + C7 + gates §13 |
| **PH-5** | Sprint Implementation | Dev + PM | Demo mỗi 1-2 tuần | Working demo URL/sprint | Sau D — Phần IV |
| **PH-6** | Deploy & Go-live | Tech Lead + PM | UAT sign-off | Production URL + Handover | `/deploy production` + §19 |

**Quy tắc bất biến**:
- Thứ tự 7 phases không đổi, timeline co dãn được
- **PH-2 phải TRƯỚC PH-3** — designer cần biết stack để chọn component library
- PH-4 không được bỏ kể cả cấp bách. Minimum viable spec ≠ không có spec.

**Gate approval matrix (client projects)**:

| Gate | Approve | Review time |
|---|---|---|
| PH-0 → PH-1 | Product Lead | Cuối ngày |
| PH-1 → PH-2 | Product Lead + Client sign-off | 2 ngày |
| PH-2 → PH-3 | Tech Lead | Cuối ngày |
| PH-3 → PH-4 | Tech Lead + Product Lead | 1 ngày |
| PH-4 → PH-5 | Tech Lead (critical) | Half-day |
| Cuối Sprint | Product Lead | Sprint review |
| PH-6 Go-live | Product Lead + Client UAT | 1 ngày |

> **GATE TRÌ HOÃN**: approver không available quá hạn → escalate Product Lead → 1 ngày không resolve → CEO. Gate không bỏ vì lý do lịch.

**Dự án internal**: dùng trực tiếp A→D, PH-0/1 rút gọn thành Brain Dump, không cần client gates.

---

## 12. Design Flow (PH-3) 【mới v1.1】

### 12.1. Nguyên tắc nền tảng

> **ClaudeCode không đọc được Figma — chỉ đọc được markdown.** Figma là công cụ của Designer; text spec là contract với AI. Designer KHÔNG BAO GIỜ chỉ giao Figma file mà không có text spec.

**Thứ tự bắt buộc**: PH-3 chạy SAU PH-2 (TechArch) — không thể đảo, vì component library, styling approach, responsive strategy phụ thuộc stack.

### 12.2. Workflow 4 bước

| Bước | Hoạt động | Output |
|---|---|---|
| **1** | **Design system tokens** trong Figma: color palette, typography scale, spacing system, component variants | Figma library |
| **2** | **Wireframes theo Must stories** từ PRD — chỉ Must, không design Should/Could ở MVP | Figma wireframes |
| **3** | **Generate component code gốc** bằng Stitch (hoặc tool tương đương) từ high-fidelity designs | Component code reference |
| **4** | **Viết text spec**: `docs/design/MASTER.md` + `pages/*.md` cho từng screen | Markdown specs — nguồn chân lý cho CC |

### 12.3. Format spec files

**`MASTER.md`** — design system tổng:
```markdown
# Design System — {Project}
## Tokens
- Colors: primary #xxx, semantic (success/warning/error/info), neutrals scale
- Typography: font families, scale (h1→caption với size/weight/line-height)
- Spacing: base unit + scale · Radius · Shadows
## Component Inventory
- Từng component: variants, sizes, states (default/hover/active/disabled/loading)
## Interaction Patterns
- Form validation display, toast/notification, modal behavior, loading states
## Responsive Rules
- Breakpoints, mobile-first hay desktop-first, layout shifts per breakpoint
```

**`pages/{page-slug}.md`** — per-screen spec:
```markdown
# Page: {Tên page}
**Route**: /path · **Story**: US-xxx · **Figma**: [link]
## Layout
[Mô tả structure: header/sidebar/content zones — ASCII sketch nếu cần]
## Components Used
[Component từ MASTER.md + props/variant cụ thể]
## States
- Loading / Empty / Error / Success — hiển thị gì ở mỗi state
## Data Bindings
- Field nào từ API/table nào, format hiển thị
## AC hiển thị (WHO→ACTION→RESULT cho UI behaviors)
```

**Test chất lượng spec**: *"ClaudeCode có thể implement page này mà KHÔNG cần hỏi thêm câu nào không?"* — nếu không → spec chưa đủ.

### 12.4. Gates & rules

- **Gate PH-3→PH-4**: ≥80% screens (theo Must stories) có `pages/*.md` · Tech Lead + Product Lead approve
- Commit prefix `design({page})` — commit TRƯỚC khi CC implement UI task
- Rule module `08-design-spec.md` (bật khi có UI): CC phải đọc `docs/design/pages/{page}.md` trước mọi UI task; output phải match spec; deviation → escape và báo Designer
- Designer verify CC output match design spec — là một phần của Definition of Done cho UI tasks

### 12.5. Tier applicability

- **Simple** (≤3 screens): design spec inline trong TASK file được — không cần docs/design/ riêng
- **Medium/Complex có UI**: bắt buộc đầy đủ theo workflow trên

---

## 13. 27 Verification Gates 【24 gates v1.6 + 3 design gates v1.1】

Sau Phase B + C, verify pass TRƯỚC KHI onboard team:

```bash
bash scripts/verify-scaffold.sh
# Expected: ✅ 27/27 gates passed (24/24 nếu project không có UI)
```

### Infrastructure (6)
- [ ] `.claude-plugin/plugin.json` valid JSON
- [ ] `.github/workflows/sdd-compliance.yml` present
- [ ] `.github/pull_request_template.md` present
- [ ] `docker-compose.yml` configured
- [ ] `scripts/validate-schemas.py` runs + passes
- [ ] `setup.sh` executable + installs deps

### Agent harness (6)
- [ ] `CLAUDE.md` slim (<30 lines), dùng `@imports`
- [ ] `.claude/rules/` có 6 files core (01-06) + optional 07/08 nếu bật
- [ ] `.claude/skills/` 10 SKILL.md
- [ ] `.claude/commands/` 10 files
- [ ] `.claude/agents/reviewer.md` present
- [ ] `.claude/settings.json` valid + 5 hook events

### Specs (3)
- [ ] PRD đủ 7 sections
- [ ] architecture.md có Stack + Folders + ADRs
- [ ] ≥5 tasks, tất cả S/M (không L)

### Design (3) 【v1.1 — khi project có UI】
- [ ] `docs/design/MASTER.md` present với tokens + component inventory
- [ ] ≥80% screens (Must stories) có `pages/*.md`
- [ ] Mỗi pages/*.md pass CC-readable test (implement không cần hỏi thêm)

### Progress layer (6)
- [ ] JOURNAL.md với initial SPECFLOW-INIT entry
- [ ] DECISIONS.md · CASCADE-ALERTS.md (empty OK)
- [ ] BLOCKERS.md seeded với risks từ Brain Dump
- [ ] BUGS.md + DEPLOYS.md với schema headers
- [ ] sprints/SPRINT-1.md với Plan filled

### Methodology + examples (3)
- [ ] methodology ≥5 files · examples ≥10 sessions · runbook 3 files

> **Bất kỳ gate fail → FIX trước khi proceed. Không onboard team vào broken scaffold.**

---

## 14. Hướng dẫn setup theo từng Tier

### 14.1. Tier Simple (~10 phút)
1. Clone scaffold, `specflow-reset.sh`
2. Giữ: CLAUDE.md + rules + core 4 skills + docs/specs/
3. Skip: operational skills, progress layer (hoặc 1 JOURNAL.md tối giản), sprints/, docs/design/ (inline vào TASK)
4. Brain Dump rút gọn 4 câu · TASK 3-8 cái size S
5. Verify: Infrastructure + Agent harness + Specs gates
6. `/implement-task TASK-001`

**KHÔNG được skip kể cả Simple**: spec trước code (P1), TDD-RED (P2), 1 session 1 task (P3), reviewer (P7).

### 14.2. Tier Medium (~30 phút)
1. Full A→D (§10)
2. Core 4 + 4 operational skills
3. Progress: JOURNAL + BLOCKERS + BUGS + DEPLOYS
4. Design layer nếu có UI (§12)
5. Verify gates + configure `scripts/deploy_*.sh`, `smoke_*.sh`

### 14.3. Tier Complex (~45 phút)
1. Full A→D + PH-(-1)→PH-6 lifecycle nếu client project
2. Tất cả 12 skills (chuẩn v1.1: thêm task-write, task-review) + full 6-file progress + sprints/
3. Nhiều ADRs · Sprint planning với dependency graph
4. Compliance: PRD §5 NFRs (BHYT/PDPL/HIPAA-like) + ADRs data residency/encryption/audit retention
5. Success indicators 2 tuần đầu: Tech Lead sign-off 27 gates · ≥5 TASKs shipped · mỗi dev ≥1 task solo · zero commits bypass TDD-red · JOURNAL entry hàng ngày · sprint-close đầu chạy được. FAIL bất kỳ → escalate SpecFlow team.

### 14.4. Customization rules (mọi tier)

**🔧 MUST customize**: CLAUDE.md Current Sprint · rules 02/03/04 · docs/specs/* · docs/design/* · README · package.json · scripts/deploy_*, smoke_* · docker-compose.yml

**🔒 DO NOT modify**: rules 01/05/06 · skills · commands · reviewer · settings.json · docs/methodology/* · docs/examples/* · docs/runbook/* · validate-schemas.py

**4 nguyên tắc**: (1) Additive not destructive — cần rule riêng → THÊM `09-mydomain.md`; (2) project conventions sống trong 04; (3) skill improvements → đề xuất upstream, không fork; (4) progress schemas universal.

---

## 15. Hai hệ sinh thái SpecFlow: Package Generation ↔ Scaffold Execution 【mới v1.1】

Nexlab hiện có **2 bộ công cụ SpecFlow bổ trợ nhau** — cần phân biệt rõ để không nhầm lẫn:

```
┌─ HỆ 1: SPECFLOW PACKAGE GENERATION ──────────────────┐
│  Môi trường: Claude Chat project                      │
│  (Project Instructions v1.2.1 + 5 companion docs)     │
│  Input:  BRD / idea / interview notes                 │
│  Quy trình: Mode detection → Input analysis →         │
│    Clarification/Drill → Architecture → Harness →     │
│    Task breakdown → Critical audit → Survey           │
│  Output: SpecFlow Package — bộ hồ sơ phân tích        │
│    thiết kế đầy đủ (PRD, TechArch, ADRs, TASKs,       │
│    CLAUDE.md, skills, test plan...)                   │
└──────────────────────┬────────────────────────────────┘
                       │ HANDOFF: Package output
                       │ = input populate scaffold (Phase C7)
                       ▼
┌─ HỆ 2: SPECFLOW SCAFFOLD EXECUTION ──────────────────┐
│  Môi trường: Claude Code + scaffold v1.7              │
│  Input:  Package artifacts đã populate                │
│  Quy trình: 27 gates verify → /implement-task loop →  │
│    reviewer → operational skills → deploy             │
│  Output: Working software + audit trail               │
└───────────────────────────────────────────────────────┘
```

**Quy tắc handoff**: Package generation làm việc phân tích/thiết kế NẶNG (PH-0→PH-3 tương đương); scaffold execution làm PH-4→PH-6. Artifacts từ Package thay thế bước C2-C6 trong Kickoff — Phase C chỉ còn việc populate (C7) + verify gates. Spec version trong repo (đã commit) luôn thắng bản trong Package nếu có divergence sau này — repo là nguồn chân lý vận hành.

---
---

# PHẦN IV — VẬN HÀNH

## 16. Implement Loop — Protocol 8 bước

`/implement-task TASK-NNN`:

| STEP | Hành động | Nguyên tắc |
|---|---|---|
| **0** | Đọc `BLOCKERS.md`, check task có blocker | Progress layer first |
| **1** | Load `CLAUDE.md` + TASK spec (+ design spec nếu UI task), summarize AC + Test Cases | P1 |
| **2** | Viết failing tests theo AC (**RED**) | P2 |
| **3** | Commit: `test(TASK-NNN): failing tests per spec` | P10 |
| **4** | Implement code | Theo spec |
| **5** | Run tests, verify **GREEN** | |
| **6** | Commit: `feat(TASK-NNN): per spec` | |
| **7** | Cascade check (spec edit → raise alert) | P6 |

Sau đó: **Reviewer agent** (subagent độc lập, read-only, different model) audit 9-section checklist → **APPROVE / REQUEST CHANGES / BLOCK**.

**Tại sao test phải FAIL trước?** Test expected values đến từ SPEC, không từ code. PASS ngay = test sai logic hoặc đã có implementation — không validate được spec.

### 16.1. Context Management trong thi công 【mới v1.2】

Context window là tài nguyên số 1 của CC — hết context giữa TASK là nguồn lỗi phổ biến nhất (theo Anthropic: "context fills up fast, performance degrades as it fills"). Quy tắc:

| Tình huống | Hành động |
|---|---|
| Chuyển giữa 2 việc không liên quan | `/clear` — luôn luôn. Không "tiện thể làm tiếp" |
| Session dài, context sắp đầy giữa TASK | Commit checkpoint → ghi note vào JOURNAL (đang ở đâu, next step) → `/clear` → resume từ TASK spec + JOURNAL note. KHÔNG cố nhồi |
| Cần research/đọc nhiều files trước khi sửa | Fan-out qua **subagent** — subagent đọc trong context riêng, trả về summary (vd đọc 6,100 tokens trả về 420) — main context giữ sạch cho implementation |
| Muốn compact có kiểm soát | `/compact <hướng dẫn>` (vd "focus on API changes") thay vì để auto-compact tự đoán |
| Câu hỏi nhanh không cần lưu | `/btw` — trả lời không vào history |

**Nguyên tắc**: progress layer chính là bảo hiểm context — mọi thứ quan trọng nằm trong files (JOURNAL/BLOCKERS/spec), nên session luôn disposable. Đây cũng đúng kỹ thuật "structured note-taking" mà Anthropic chính thức khuyến nghị cho long-horizon tasks.

---

## 17. Operational Skills — 6 kịch bản vận hành + Bug taxonomy

### 17.1. Routing table

| Kịch bản | Skill | Thời gian | Gate quan trọng nhất |
|---|---|---|---|
| Bug báo về | `/fix-bug` | 1-8h | Type A/B/C classify đúng · test PASS sau fix |
| Change nhỏ | `/tweak` | <1h | Banlist + cap check |
| Feature mới chưa trong PRD | `/new-spec` → `/implement-task` | 2-10 ngày | Spec committed trước · TDD-RED |
| Đổi kiến trúc, schema DB | `/refactor` | 3-14 ngày | Freeze+Tag trước · E2E verify sau merge |
| Deploy | `/deploy local\|staging\|production` | 30-60' | CONFIRM PROD (P4) |
| Cuối sprint | `/sprint-close SPRINT-N` | 1.5-2h | Auto-fill từ ledgers + human retro |

> **ROUTING NHANH**: yêu cầu mới sau MVP → check DT-1 trước. Không đoán process.

### 17.2. Bug taxonomy — Type A/B/C 【Type C mới v1.1】

```
Bug báo về → /fix-bug → classify:

Type A — CODE SAI, spec đúng (~85%):
  → Fix code → test PASS → RCA log vào BUGS.md

Type B — SPEC SAI/THIẾU (~15%):
  → Fix SPEC trước (commit spec + cascade alert)
  → Rồi fix code theo spec mới → RCA log

Type C — MODEL BEHAVIOR (chỉ AI projects, bật 07-ai-project.md):
  Code đúng + spec đúng + model output degrade
  (hallucination mới, provider update model, prompt drift)
  → Fix = prompt patch (commit spec(prompt):) HOẶC pin model version
    HOẶC switch provider → chạy lại eval harness → PASS → log BUGS.md với type C
```

**Phân biệt Type B vs Type C**: Type B = spec nghiệp vụ/kỹ thuật sai do team viết thiếu. Type C = ngoại cảnh (model) thay đổi, không phải lỗi quy trình team. Tách riêng để: (1) Type B ratio giữ nguyên ý nghĩa spec debt signal, (2) Type C ratio đo "AI stability" — cao bất thường → cần eval harness dày hơn hoặc đổi provider.

**Health ratios**: A/B ≈ 85/15 (project thường) · Type C track riêng, threshold đề xuất <10% tổng bugs cho AI projects.

### 17.3. Tweak — hard-gated
- **Banlist**: không đụng business logic, schema, API contract, auth
- **Cap**: <10 tweaks/dev/sprint — vượt = signal lách process (AP-6)
- Fail gate → redirect `/new-spec`

### 17.4. Universal Definition of Done

| Item | Yêu cầu |
|---|---|
| npm test | ALL PASS — không skip |
| npm run build | 0 TS errors · 0 lint errors |
| Progress update | JOURNAL: task, date, next |
| Commit prefix | Đúng convention §5.8 |
| TEST_PLAN | Updated nếu feature/bug fix |
| Eval harness | PASS (AI projects) |
| git tag | Phase milestone / major feature |
| CLAUDE.md | Update CHỈ khi architecture change |

---

## 18. Vai trò, Gates và Escalation

### 18.1. 4 vai trò (1 người có thể kiêm nhiều vai — nhưng phải biết ranh giới)

**Product Lead / PM** — Spec owner · Gate approver · Client bridge
- ✅ Viết/review PRD · Phỏng vấn user (không delegate AI) · Verify + commit SDD Setup · Approve gates · Quyết định cuối khi CC stuck · Phase Journal
- ❌ Viết code · Sửa test expected values · Tự approve scope change chưa có impact assessment

**Tech Lead / Developer** — Architecture · CC supervisor · Deploy
- ✅ Quyết stack, viết ADR · Types + test seeds · Giám sát CC · Quality Gate trước deploy · Deploy + monitor
- ❌ Implement chưa có spec · Override test · Merge chưa E2E verify

**Designer / UI Lead** — Design system · Text spec · UX verify
- ✅ Tokens Figma · Wireframes theo Must stories · MASTER.md + pages/*.md · Verify CC output match spec
- ❌ Design trước TechArch · Chỉ giao Figma không text spec

**Account / Client Lead** — Client interface · Scope guardian · CR
- ✅ Phỏng vấn stakeholder (PH-0) · Present PRD/wireframes · Ghi mọi CR · Communicate gates · Collect feedback
- ❌ Tự approve scope change · Nhận requirement lời nói không ghi · Bypass gate vì client pressure

### 18.2. Escalation path

| Tình huống | Xử lý | Trong vòng |
|---|---|---|
| CC stuck, đề xuất đổi kiến trúc | Tech Lead | Ngay — không tự quyết |
| Client đổi yêu cầu | Account CR → PM đánh giá → Tech Lead impact | CR trong ngày · Assessment 1 ngày |
| Gate trì hoãn >2 ngày | Product Lead / CEO | Cuối ngày thứ 2 |
| Security issue | Tech Lead + CEO | Ngay lập tức |
| Production down | Tech Lead → §22 | Ngay lập tức |
| Bất đồng hiểu spec | PM quyết — CLAUDE.md Business Logic là tiebreaker | Trong ngày |

**Spec conflict tiebreaker**: (1) CLAUDE.md Business Logic → (2) PRD AC → (3) PM quyết + update ngay. *Không để ambiguity qua ngày. Không bao giờ để CC tự chọn khi ambiguous.*

### 18.3. Daily standup — 15 phút

| Câu hỏi | Format |
|---|---|
| Hôm qua? | [T-XX] tên task — kết quả cụ thể |
| Hôm nay? | [T-XX] tên task — expected output |
| Blocker? | Mô tả + cần hỗ trợ gì |

### 18.4. Training path — 3 tuần (chi tiết quiz + deliverables: Appendix C)

- **W1 Nền tảng**: đọc docs, setup env (Appendix B), thực hành mock, quiz cuối tuần
- **W2 Internal Project**: làm project nội bộ theo SDD, mentor review từng gate
- **W3 Shadow Client**: quan sát full sprint + 1 task S độc lập

**Ready to solo**: (1) không implement chưa có spec, (2) biết khi nào escalate, (3) phân biệt technical vs domain decision. Thành viên mới KHÔNG dùng CC trước khi hoàn thành onboarding.

---

## 19. Tiêu chuẩn chất lượng & Delivery Checklist

### 19.1. Delivery checklist — trước handover (không ngoại lệ)

| Item | Yêu cầu |
|---|---|
| npm test | ALL PASS, không skip, critical logic có coverage |
| npm run build | 0 TS errors · 0 ESLint errors |
| Manual smoke | Happy Paths trong TEST_PLAN chạy đúng trên production URL |
| Mobile | Chrome mobile 375px + Safari iOS 390px |
| Error handling | API down/timeout → hiển thị đúng, không crash, không lộ stack trace |
| Security | Không API key client-side · .env không commit · RLS active |
| Performance | LCP <3s trên 4G · không console errors · không 401/403 ẩn |
| README | Setup + env vars + deploy + Figma link — clone và chạy trong 1 giờ |
| Phase Journal | Committed trong 48h sau go-live |

### 19.2. KHÔNG SHIP khi
npm test FAIL · critical logic chưa test · CC implement không spec · không có rollback plan · chưa pass smoke trên production URL

### 19.3. KHÔNG COMMIT/DEPLOY khi
Sửa spec rồi implement không `/clear` · override test values · API key trong git history · merge chưa E2E · working tree dirty khi deploy

---
---

# PHẦN V — TÌNH HUỐNG ĐẶC BIỆT

## 20. Pre-Contract Protocol — PH-(-1) 【mới v1.1】

**Bài toán**: Account/PM cần estimate + quotation TRƯỚC khi ký contract — giai đoạn này trước đây làm ad-hoc, gây estimate lệch và scope mơ hồ từ hợp đồng.

**Timeline: 2-5 ngày làm việc.**

| Bước | Hoạt động | Output | Thời gian |
|---|---|---|---|
| 1 | **Mini Brain Dump** với client — 4 câu rút gọn: problem, users, must-haves, constraints (dùng SpecFlow Chat skill mode rút gọn hoặc BA-mediated §9) | `pre-contract/DISCOVERY-NOTES.md` | 1 buổi 60-90' |
| 2 | **Feature inventory + T-shirt sizing** — XS/S/M/L/XL, KHÔNG estimate giờ chi tiết | `pre-contract/FEATURE-SIZING.md` | 0.5 ngày |
| 3 | **Tier classification + range estimate** — map Simple/Medium/Complex, estimate range min-max, risk buffer 20-30% | `pre-contract/ESTIMATE.md` | 0.5 ngày |
| 4 | **Quotation + assumptions log** — kèm EXPLICIT assumptions ("giá đúng nếu...") + out-of-scope sơ bộ | Quotation document | 0.5 ngày |
| 5 | Client ký → assumptions log = input đầu tiên của PH-0 | Contract + handoff | — |

**Nguyên tắc**:
- Estimate pre-contract là **range, không phải con số** — con số chính xác chỉ có sau PH-1 (PRD ký)
- Contract có điều khoản "detailed scope confirmed at PRD sign-off"
- Mọi deviation từ assumptions → tự động trigger CR process

**Gate**: Tech Lead review estimate TRƯỚC khi Account gửi quotation.

---

## 21. Migration dự án Legacy

**Chiến lược: Gradual adoption — KHÔNG rewrite.**

- **Week 1 — Methodology only**: scaffold side-by-side, reverse-engineer PRD/architecture, team onboarding. KHÔNG chạy skills trên code cũ.
- **Week 2-3 — Skills cho new work only**: task MỚI qua `/new-spec` → `/implement-task`; bug code cũ dùng `/fix-bug` (audit trail cả legacy bugs). Measure velocity vs sprint trước.
- **Week 4+ — Retroactive specs cho hot modules**: 3-5 modules critical (high change/high bug) → reverse-engineer spec; changes vào đó require spec first. Low-touch modules để nguyên.

**Migration gates**: team onboarded (W1) · 1 feature shipped qua SDD (W2) · Type A/B classification hoạt động (W3) · sprint-close chạy với mixed data (W4) · BUGS.md ≥3 entries thật (W4) · **Retrospective: team VOTE commit full adoption**. Vote FAIL → gather feedback, adjust, re-pilot. Không ép.

---

## 22. Emergency Procedures

**Ưu tiên**: (1) Khôi phục service, (2) Thông báo đúng người, (3) Fix đúng cách, (4) Post-mortem.

| Thời điểm | Hành động |
|---|---|
| **0:00** | Tech Lead xác nhận scope + severity qua monitoring. Down toàn bộ hay 1 tính năng? Bao nhiêu users? Từ khi nào? |
| **0:05** | Ping PM + Account: `🔴 [Dự án] down · Phát hiện [giờ] · Ảnh hưởng: [mô tả] · Đang xử lý`. PM quyết thông báo client |
| **0:10** | Check deploy gần nhất (`vercel ls`, `railway logs --tail 100`) |
| **0:20** | **Rollback** bằng platform tool (`vercel rollback`, Railway Dashboard, Cloud Run redeploy image cũ). KHÔNG git checkout. Service trước, root cause sau |
| **0:30** | Update: `🟡 Đã khôi phục / đang investigate · ETA fix: [giờ]`. Fix đúng SDD: test → spec → implement → commit → deploy |

**Sau khôi phục**: Incident report trong 24h → `docs/incidents/INC-[ngày].md` (timeline, root cause, fix, preventive).

> **KHÔNG LÀM KHI EMERGENCY**: hotfix vẫn phải có ≥1 test trước merge. Không thêm code chưa review. Rollback trước, fix đúng sau.

---

## 23. Client Engagement & Change Request

### 23.1. Project kickoff checklist (ngày 1)
Repo GitHub dưới Nexlab org · Supabase project + invites · Figma + invites · SpecFlow accounts · họp kickoff ≥30' align scope/timeline/channels · kênh nội bộ + client · PM gửi Project Brief 1 trang · mỗi thành viên chạy 3 lệnh verify (Appendix B)

### 23.2. Change Request — 4 bước bắt buộc

> Không nhận scope change bằng lời nói/chat/email không formal. Không có "chỉ thêm nhỏ thôi" — mọi change có cost.

1. **Account ghi CR**: `docs/cr/CR-[số]-[ngày].md` — mô tả, lý do, impact sơ bộ. Gửi PM trong ngày.
2. **PM + Tech Lead đánh giá impact (1 ngày)**: spec files ảnh hưởng? tasks đổi? timeline? cost? → CR assessment.
3. **Present client** với con số cụ thể → approve hoặc defer.
4. **Nếu approved**: spec TRƯỚC, code SAU. Escape CC → sửa spec → commit → `/clear` → resume. Route: nhỏ → `/tweak`/`/fix-bug`; mới → `/new-spec`; kiến trúc → `/refactor`.

---
---

# PHẦN VI — GOVERNANCE & METRICS

## 24. Governance & Version Management

**Nexlab SpecFlow team** (owner: Thi + contributors): own upstream plugin · publish versions · accept PRs · maintain methodology docs · quarterly anti-pattern review.

**Mỗi project team**: follow không modify · report issues · contribute shareable rules `09+.md` · KHÔNG fork skills/hooks/commands.

**Version migration**: CHANGELOG + migration guide → mỗi project migrate trong 30 ngày → re-run verify-scaffold.sh pass 27 gates.

---

## 25. SDD Metrics Framework 【mới v1.1】

**Nguyên tắc**: metrics thu thập TỰ ĐỘNG từ ledgers + git — zero manual work (meta-principle: kỷ luật qua automation; và P10: evidence over assertion). Script `scripts/metrics-report.sh` aggregate thành `docs/progress/METRICS.md` mỗi sprint-close.

### Nhóm 1 — Velocity & Flow (từ git + sprints/)

| Metric | Cách đo | Healthy |
|---|---|---|
| Cycle time per TASK | commit `test(TASK-NNN)` → merge PR | S <4h · M <16h |
| Sprint velocity | planned vs completed (SPRINT-N.md) | ≥80% |
| First-pass reviewer approval | % APPROVE ngay không REQUEST CHANGES | ≥70% |

### Nhóm 2 — Quality & Spec Health (từ ledgers)

| Metric | Cách đo | Healthy |
|---|---|---|
| Type A/B ratio | BUGS.md | ~85/15 |
| Type C ratio (AI projects) | BUGS.md | <10% tổng bugs |
| Bug density | bugs per 10 TASKs shipped | <2 |
| Cascade resolution time | CASCADE-ALERTS.md aging | <48h |
| Tweak rate | tweaks/dev/sprint | <10 |
| Rework rate | % commits fix TASK "done" trong 2 sprints gần | <15% |

### Nhóm 3 — Business ROI (per project, quarterly aggregate)

| Metric | Cách đo |
|---|---|
| Time-to-first-demo | kickoff → first working demo URL |
| Onboarding time | dev mới → first solo TASK merged (target ≤3 ngày) |
| Estimate accuracy | actual vs pre-contract range (§20) |
| CR count + turnaround | số CR + thời gian CR → decision |

### Quarterly health check (Tech Lead, mỗi 3 tháng, across projects)

Đọc METRICS.md các projects → aggregate: Type B nhiều → spec debt, review PH-1/Phase C quality · Tweak vượt cap → AP-6 · Cascade aging → review failure · Team survey: SpecFlow helping? → feedback vào methodology PRs.

**Platform features review** (thêm v1.2): mỗi quý, SpecFlow team review các managed features mới của Claude Code platform (vd Dreaming — managed memory, Outcomes — quality verification, dynamic workflows) và đánh giá: giữ infra tự build (lợi thế: git-tracked, auditable, compliance) hay adopt managed (lợi thế: không maintain). Nguyên tắc quyết: progress layer git-tracked giữ nguyên khi audit trail là yêu cầu client/compliance.

---

## 26. Đánh giá tổng hợp: Conflicts & Resolutions

*Audit khi tổng hợp 7 nguồn — 7 conflicts giữa 2 thế hệ tài liệu, đã RESOLVED trong v1.1:*

| # | Chủ đề | Playbook v2.0 | SpecFlow v1.6 | Resolution (đã áp dụng) |
|---|---|---|---|---|
| 1 | CLAUDE.md | ≤150 dòng | <30 dòng + @imports | ✅ Theo v1.6 (§6.1) |
| 2 | Phase model | PH-0→6 | Kickoff A→D | ✅ Lồng nhau (§11) |
| 3 | Test terminology | "Test seeds FAIL" | "TDD-RED" | ✅ Hợp nhất tên TDD-RED |
| 4 | Post-MVP | P0-P5b playbooks | 6 operational skills | ✅ Skills là executable version: P1≈fix-bug+tweak · P2≈deploy gates · P3≈new-spec chain · P4≈refactor · P5b+P5≈sprint-close |
| 5 | Setup artifacts | "8 files" | 10/23/40+ theo tier | ✅ Theo tier-based |
| 6 | Commit prefixes | 7 prefixes | 8 prefixes khác | ✅ Bộ hợp nhất 9 (§5.8) — phục hồi design: và docs: |
| 7 | Progress file | PROGRESS.md | 6-file layer | ✅ Theo v1.6; Simple tier dùng 1 JOURNAL tối giản |

**6 gaps từ v1.0 — trạng thái v1.1**: Gap 1 Design → §12 ✅ · Gap 2 Pre-Contract → §20 ✅ · Gap 3 AI-project → §5.7 + §17.2 ✅ · Gap 4 Multi-agent → Phần VII ✅ · Gap 5 Idea-to-Spec → §9 interim ✅ (Survey/Observer Agent chờ build Q3-Q4 2026) · Gap 6 Metrics → §25 ✅

**Điểm mạnh giữ nguyên và nhấn mạnh**: Progress layer 6-file · Type A/B/C taxonomy · Tweak hard-gating · 3-tier routing · Kỷ luật qua automation · Rationale layer R1-R10 · Governance additive-not-destructive.

---

## 27. Quick Reference

### Setup dự án mới — 5 lệnh
```bash
unzip specflow-template-v1.7.zip -d my-new-project
cd my-new-project && rm -rf .git && git init
bash scripts/specflow-reset.sh
$EDITOR .claude/rules/{02-tech-stack,03-structure,04-conventions}.md
./setup.sh
bash scripts/verify-scaffold.sh   # → 27/27 gates passed
```

### Tier cheat sheet
| | Simple | Medium | Complex |
|---|---|---|---|
| Skills | Core 4 | +Op 4 | All 10 |
| Progress | Skip | 4 ledgers | Full 6 + sprints |
| Design | Inline | docs/design/ nếu UI | docs/design/ nếu UI |
| Files | ~10 | ~23 | 40+ |

### 10 nguyên tắc — 1 dòng
P1 Spec là chân lý · P2 Test FAIL trước · P3 1 session 1 task · P4 Human approve irreversible · P5 Ledger-first · P6 Cascade detect · P7 Reviewer độc lập · P8 Progress cho Medium+ · P9 Filesystem-as-memory · P10 Evidence over assertion

### Routing sau MVP
Bug → `/fix-bug` (A/B/C) · Nhỏ → `/tweak` · Feature mới → `/new-spec` · Kiến trúc → `/refactor` · Deploy → `/deploy` (CONFIRM PROD) · Sprint → `/sprint-close`

### Văn hóa Nexlab
> **Spec trước · Code sau · Gate không thỏa hiệp**
> Khi bị pressure "code nhanh đi, spec sau" — đó là lúc SDD quan trọng nhất.

---
---

# PHẦN VII — INFRASTRUCTURE & SCALE

*Dành cho Tech Lead / infra owner. Dev thường không cần đọc phần này.*

## 28. Ba cấp độ orchestration trong Claude Code

| Cơ chế | Scope | Communication | Token cost | Fit trong SpecFlow |
|---|---|---|---|---|
| **Subagents** | Trong 1 session | Report-back-only, không nói chuyện với nhau | Thấp | Reviewer (P7), spec-validator, research — vai read-only, focused |
| **Agent Teams** | Nhiều CC instances / 1 máy | Peer-to-peer + shared task list + file locking | Cao | **Experimental — pilot only, xem Appendix A** |
| **Git-as-coordination-bus** | Nhiều máy | Committed files trong specs-repo, không real-time | — | Fleet tại office (§30) |

### Subagents — đang dùng, giữ nguyên
Reviewer agent (có từ v1.6) là subagent pattern chuẩn: read-only tools, model riêng, report verdict. Lưu ý từ docs: **subagent không hỏi user được mid-task** → investigation thuộc subagents, approval-gated edits thuộc parent session. Đây là lý do reviewer read-only là đúng thiết kế.

**Khi nào thêm subagent mới**: vai trò read-only, focused, không cần user interaction — vd `spec-validator` (check PRD consistency), `security-auditor` (scan trước deploy). Mỗi subagent mới cần Agent Contract: inputs / outputs / tools allowed-denied / handoff — đề xuất lên SpecFlow team, không tự thêm per-project.

### Agent Teams — trạng thái: EXPERIMENTAL, chưa vào methodology
Theo quyết định governance: Agent Teams để ở **Appendix A (pilot only)** cho đến khi Anthropic promote lên stable + pilot nội bộ pass. Chỉ SpecFlow team + senior được chỉ định pilot. Lý do: feature experimental có thể đổi behavior bất kỳ lúc nào; token cost đáng kể; team chưa vững SDD dùng sai sẽ vỡ P3.

---

## 29. Remote Machine Setup — chạy SpecFlow trên máy tại office

### 29.1. Bài toán
Thay vì chạy CC trên laptop cá nhân (session chết khi đóng máy, resource giới hạn), Nexlab đặt **fleet máy tại office** chạy SpecFlow executions 24/7 — dev/PM connect từ bất kỳ đâu để giao task, theo dõi, can thiệp.

### 29.2. Stack chuẩn

```
[Dev laptop / phone]
   │  SSH (key-based) qua Tailscale mesh — không mở port public
   ▼
[Office machine N]  Ubuntu 22.04/24.04 LTS
   │  tmux: session = project, window = TASK-ID (map 1:1 với P3)
   ▼
[Claude Code instance(s)]  1 tmux window = 1 CC session = 1 TASK
   │  git worktree per session — isolation giữa tasks cùng repo
   ▼
[specs-repo · GitHub]  = coordination bus giữa các máy
```

**1. Networking — Tailscale mesh**: mọi máy office + laptop join cùng tailnet, SSH qua Tailscale IP. Zero-config, WireGuard-based. UFW mỗi máy: chỉ allow SSH.

**2. Session persistence — tmux (bắt buộc)**: `tmux new -s {project}` → chạy `claude` → detach `Ctrl+B, D` → session sống khi disconnect. Reattach từ device bất kỳ: `tmux attach -t {project}`.

**3. Isolation — git worktrees**: nhiều CC sessions cùng repo trên 1 máy → mỗi session 1 worktree (`git worktree add ../proj-task-012 -b feature/TASK-012`).

**4. Headless auth**: lần đầu chạy `claude` → nhận URL → paste vào browser laptop → OAuth xong, credentials lưu trên máy remote. Automation thuần: API key qua env var — không commit key, không để trong repo.

**5. Điều khiển từ xa — 3 chế độ**:

| Chế độ | Cách dùng | Fit |
|---|---|---|
| SSH + tmux attach | Full control | Dev làm việc chính |
| **Remote Control** (CC v2.1.52+, chính thức từ 02/2026) | claude.ai/code hoặc mobile app connect vào session đang chạy — theo dõi + trả lời prompt từ điện thoại. Confirmed hoạt động trên headless Linux qua SSH+tmux | PM/Lead monitor + approve gates từ xa. Lưu ý: session expire khi inactive lâu — long-running vẫn cần tmux |
| Headless `claude -p "..."` | Non-interactive, chạy 1 task rồi exit | Cron/CI/Coordinator deterministic layer |

**6. Sizing**: RAM 4GB baseline/session + medium codebase; multi-agent tốn RAM per agent — máy chạy nhiều sessions/teams nên 16GB+ và swap 4GB. CC là API-bound — CPU không phải bottleneck; NVMe SSD giúp git/build.

**7. Security hardening (bắt buộc)**:
- Dedicated user `claude-runner`, KHÔNG root, key-based auth only, disable password auth
- settings.json permissions: deny `rm -rf`, deny edit `.env*`, deny push main (hooks BLOCK có sẵn từ v1.6)
- Secrets: inject qua env, không trong repo; audit log access
- **Không dùng `--dangerously-skip-permissions` trên máy có credentials thật** — dùng pre-approved allowlist trong settings.json

---

## 30. Fleet Architecture & Lộ trình triển khai

### 30.1. Kiến trúc fleet (Agent Hub)

```
┌─ COORDINATOR (2 lớp) ─────────────────────────────────────┐
│  Lớp deterministic: cron/workflow — assign TASK,          │
│    kiểm gate, chạy claude -p headless cho routine ops     │
│  Lớp LLM: reporting, gate preparation, escalation summary │
└──────────────┬────────────────────────────────────────────┘
               │ đọc/ghi specs-repo (git coordination bus)
   ┌───────────┼───────────┬───────────────┐
   ▼           ▼           ▼               ▼
[Machine 1] [Machine 2] [Machine 3]   [Machine N]
 Project A   Project B   Project A     Shared pool
 tmux+CC     tmux+CC     (pilot Agent
 1 session   1 session    Teams — App.A)
 = 1 TASK    = 1 TASK
   └───────────┴─────┬─────┴───────────────┘
                     ▼
          [specs-repo · GitHub]
   CURRENT_CONTEXT.md / GATE_STATUS.md / ESCALATION.md
   + per-project progress ledgers
```

### 30.2. Nguyên tắc vận hành fleet

1. **Máy không nói chuyện trực tiếp với máy** — mọi coordination qua committed files trong specs-repo (nhất quán P9, mở rộng scope từ 1 repo sang mesh)
2. **Trong 1 máy**: Agent Teams được phép khi pilot pass (Appendix A); **giữa các máy**: chỉ git — không message queue/RPC giữa agents (giữ deterministic + auditable)
3. **Human intervention 2 seams**: business gates (PH-0→1, PH-1→2, PH-6) + ESCALATION.md — Remote Control là kênh trả lời escalation từ mobile
4. **1 máy chết không mất gì** — mọi state trong git; máy mới clone specs-repo + project repo là resume (Recovery scale lên fleet level)

### 30.3. Lộ trình 3 bước

| Bước | Scope | Điều kiện lên bước sau |
|---|---|---|
| **1. Pilot 1 máy** (2 tuần) | 1 máy office, 1 project Medium, SSH+Tailscale+tmux, single session + subagents | Session persistence ổn · ≥5 TASKs shipped remote · security checklist pass |
| **2. Agent Teams 1 máy** (2-4 tuần) | Pilot theo Appendix A trên 1 sprint Complex có ≥3 TASKs độc lập | Token cost/velocity chấp nhận được · ledger merge protocol hoạt động · không vi phạm P3 |
| **3. Fleet + Coordinator** | 3+ máy, specs-repo coordination, Coordinator deterministic trước, LLM layer sau | Resolve OQ account model + billing · quarterly health check mở rộng cho fleet |

**Open questions cần resolve trước khi mua máy** (từ Agent Hub design): account model (mỗi máy 1 account hay share — đụng usage limits), Coordinator billing, repo structure cho multi-project, mức intervention của Coordinator, leadership reporting channel.

---
---

# APPENDICES

## Appendix A — Agent Teams: Experimental (pilot only)

> **Trạng thái governance**: KHÔNG thuộc methodology chính thức. Chỉ SpecFlow team + senior được chỉ định pilot. Promote vào methodology khi: (1) Anthropic đưa lên stable, (2) pilot nội bộ pass gates bên dưới.

### A.1. Agent Teams là gì
- Nhiều CC instances phối hợp: 1 session làm **team lead** (coordinate, assign qua **shared task list** có dependency tracking + file locking), teammates chạy độc lập với context window riêng, nhắn tin trực tiếp (SendMessage)
- Enable: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` (CC v2.1.32+)
- Teammate spawn được từ subagent definitions có sẵn (reviewer, tester) — định nghĩa 1 lần dùng 2 chế độ
- Với tmux: mỗi teammate 1 split pane — quan sát + can thiệp từng agent
- Known limitations: session resumption, task coordination, shutdown

### A.2. Tương thích với 10 principles

| Principle | Đánh giá |
|---|---|
| P3 (1 session 1 task) | KHÔNG vi phạm nếu mỗi teammate own đúng 1 TASK; lead không implement, chỉ coordinate. RULE PILOT: cấm teammate ôm >1 TASK |
| P7 (Reviewer độc lập) | Giữ nguyên — reviewer là subagent trong session teammate, hoặc 1 teammate chuyên review |
| P2 (TDD-RED) | Per-teammate, không đổi |
| P5/P10 (Ledger, Evidence) | RISK: nhiều teammates cùng ghi ledgers → conflict. PILOT PROTOCOL: teammates ghi entry có prefix TASK-ID, lead merge lúc synthesize |

### A.3. Khi nào dùng (trong pilot)
- CHỈ Complex tier, sprint có **≥3 TASKs độc lập** (không dependency, không same-file)
- Pattern: lead đọc `sprints/SPRINT-N.md` → spawn teammates theo TASK → mỗi teammate chạy protocol 8 bước → lead thu verdicts + merge ledger entries
- KHÔNG dùng cho: sequential tasks, same-file edits (single session hiệu quả hơn — theo chính docs Anthropic), Simple/Medium tier (coordination overhead + token cost không đáng)

### A.4. Pilot gates (pass mới đề xuất promote)
- [ ] Token cost đo được, trade-off vs velocity gain chấp nhận được (đo trên ≥1 sprint thật)
- [ ] Ledger merge protocol chạy ổn, không mất entry
- [ ] Zero vi phạm P3 trong pilot
- [ ] Session resumption/shutdown issues có workaround documented
- [ ] Retro với SpecFlow team → GO/NO-GO promote vào methodology version sau

## Appendix B — Accounts & Environment Checklist

Áp dụng cho thành viên mới VÀ mỗi dự án mới. Hoàn thành TRƯỚC buổi làm việc đầu — không làm giữa sprint.

| Tài khoản / Công cụ | Yêu cầu |
|---|---|
| Claude.ai | Pro plan — liên hệ Product Lead để được cấp |
| ClaudeCode | Cài theo docs.anthropic.com/claude-code. Verify: gõ `claude` trong terminal |
| GitHub | Account + add vào Nexlab org. Clone repo dự án thành công |
| Figma | Designer: account + invite workspace. Dev/PM: view access |
| Supabase | Dev, Tech Lead: add vào project. Verify: truy cập Dashboard |
| .env.local | Nhận từ Tech Lead. `npm install && npm run dev` → app chạy localhost |
| SpecFlow | Account SpecFlow by Nexlab (nếu dùng) — liên hệ Product Lead |
| Đọc spec | CLAUDE.md + JOURNAL/BLOCKERS + Tasks của dự án TRƯỚC buổi đầu |

**Verify môi trường — 3 lệnh, tất cả phải pass** (fail bất kỳ → không nhận task, liên hệ Tech Lead):

1. **App chạy**: `npm install && npm run dev` → `Local: http://localhost:5173`
2. **Tests đúng trạng thái**: `npm test` → PH-4: phải có FAIL (TDD-RED chưa implement) · PH-5+: ALL PASS
3. **ClaudeCode kết nối**: `claude` → prompt "How can I help you?"

## Appendix C — Training Quiz & Per-role Deliverables

### Quiz cuối Tuần 1 (mentor chấm)

| Câu hỏi | Đáp án chuẩn |
|---|---|
| Tại sao npm test phải FAIL trước khi implement? | Test expected values từ spec, không từ code. PASS ngay = test sai logic hoặc đã có impl — không validate được spec. |
| Viết 1 AC đúng và 1 AC sai cho "user đăng nhập" | Sai: "form login hoạt động tốt" — thiếu WHO/ACTION/RESULT. Đúng: "WHO: Sale đã login · ACTION: nhập email không tồn tại, bấm Đăng nhập · RESULT: toast 'Email không đúng' đỏ trong 200ms, ô email border đỏ" |
| 3 thứ ClaudeCode KHÔNG được tự quyết | (1) Đổi kiến trúc/stack (2) Sửa expected values trong test (3) Thêm dependency chưa có trong CLAUDE.md |
| CLAUDE.md nên bao nhiêu dòng, tại sao? | <30 dòng với @imports. CC đọc mỗi session — mỗi dòng thừa chiếm context window, ít không gian cho task thực tế. |

### Deliverables Tuần 2 (mentor sign-off)

| Role | Deliverable |
|---|---|
| PM / Product Lead | ☐ PROBLEM.md committed + ≥3 interview notes thực tế ☐ PRD với tất cả Must AC đúng format |
| Developer / Tech Lead | ☐ TechArch với lý do chọn stack + ≥1 ADR ☐ npm test FAIL với TDD-RED mới → mentor confirm |
| Designer | ☐ docs/design/MASTER.md + ≥2 pages/*.md — mentor verify CC implement được không cần hỏi |

### Tuần 3 + quy tắc nâng role
Shadow full sprint · tham gia sprint review (quan sát) · thực hành sprint-close · 1 task S độc lập với mentor review · cuối W3: evaluation 30' → ready to solo hoặc kéo dài W4 (shadow thêm 1 sprint + task M độc lập). **Không có W5** — chưa ready sau W4 → thảo luận Product Lead về fit. Nâng Junior → Solo: sau 3 dự án client có mentor review → đánh giá → assign dự án solo với remote mentor.

---

*Sổ tay SpecFlow — Nexlab SDD Handbook v1.2 · 2026-07-06 · Internal use only*
*Nguồn: SDD Team Playbook v2.0 + SpecFlow v1.5/v1.6 ecosystem (Notion) + Claude Code official docs + community best practices 2026*
*Quyết định governance v1.1: Type C bug (AI projects, conditional) · Agent Teams = Appendix experimental · Infrastructure & Scale = Phần VII riêng*
*v1.2 (benchmark verified): Context Management §16.1 · AC 2 tầng rationale · Constitution mapping + compaction survival §6.1 · Master-spec differentiator §2 · 33% unguided §1 · Platform review §25*
