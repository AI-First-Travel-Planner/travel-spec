# Audit Checklists — Companion Doc #2

> ⚠️ **GUARD NOTE (đọc kỹ — file này thuộc hệ Package Generation thế hệ trước)**: Giá trị dùng được là *audit philosophy, source verification, Vietnamese/compliance checks, harness 7-layer, anti-patterns, best practices*. NHƯNG nhiều chi tiết mâu thuẫn chuẩn v1.7 — khi áp dụng PHẢI đối chiếu Handbook v1.2 (Handbook luôn thắng). Các mâu thuẫn CỤ THỂ cần bỏ qua / thay bằng chuẩn v1.7:
> - **CLAUDE.md**: mục 5.1 ghi "target < 500 lines" + sections monolithic (Project Overview/Tech Stack/Conventions/Personas) → chuẩn v1.7 là **<30 dòng dùng @imports** (Handbook §6.1). BỎ QUA con số 500.
> - **Folder structure**: các tham chiếu `00-context/` … `06-validation/` là workspace hệ cũ → scaffold v1.7 dùng `docs/specs/`, `docs/design/`, `docs/progress/`, `.claude/` (Handbook §5). Đối chiếu tương ứng, không tạo folder 00-06.
> - **Modes**: "Mode 1"≈M1, "Mode 2"≈M2, nhưng "Mode 3 (Add Feature)" và "Mode 4 (Iterate)" KHÔNG khớp — chuẩn v1.7 là **M3 = PRD Evolution, M4 = Review/audit, M5 = Brownfield**. Dùng nghĩa v1.7.
> - **steering.md**: khái niệm hệ cũ (Kiro-style) — scaffold v1.7 KHÔNG có; tương đương gần nhất là CLAUDE.md Business Logic + methodology docs.
> - **Stack defaults** liệt kê (Firebase/Hasura/Vertex) là ví dụ hệ cũ — theo Stack Advisory Protocol (không áp mặc định), stack thực tế do dự án quyết.
> Mapping mode gốc→v1.7 và mọi conflict: Handbook v1.2 thắng tuyệt đối.

> **Mục đích**: Cung cấp checklist đầy đủ cho Phase 6 (Critical Audit) — không skip được.
> **Reference từ**: `instructions.md` Section 4 Phase 6
> **Output sau audit**: `05-quality/audit-report.md` + `05-quality/harness-audit.md`

---

## 1. Audit Philosophy

**3 nguyên tắc bất biến**:

1. **Audit là gate, không phải khuyến nghị** — fail audit = không deliver, không có exception
2. **Fix > Polish** — phát hiện issue → fix trước, refine visual sau
3. **Transparent reporting** — mọi finding ghi vào audit-report, kể cả minor

**Audit gồm 4 layers**:
- Layer 1: **Universal** — áp dụng mọi package (correctness, completeness)
- Layer 2: **Nexlab-specific** — branding, Vietnamese, stack defaults
- Layer 3: **Harness** — Agent Harness 7-layer compliance (riêng `harness-audit.md`)
- Layer 4: **Mode-specific** — checks bonus theo mode (M1/M2/M3/M4)

---

## 2. Pre-Audit Setup

Trước khi chạy audit, verify đã có đủ artifacts:

```
□ 00-context/ có ít nhất: BRD-summary.md, stakeholders.md
□ 01-product/ có ít nhất: PRD.md, user-stories.md
□ 02-architecture/ có ít nhất: system-overview.md, 1+ ADR
□ 03-claude-code/ có ít nhất: CLAUDE.md, .claude/settings.json
□ 04-tasks/ có ít nhất: README.md, 1+ phase folder với 1+ TASK
□ 05-quality/ có ít nhất: test-strategy.md, definition-of-done.md
□ 06-validation/ có ít nhất: stakeholder-survey.md (sẽ generate trong Phase 7)
□ Root: CHANGELOG.md, README.md
```

Nếu thiếu file critical → audit cannot proceed, return to phase tương ứng để fix.

---

## 3. Layer 1 — Universal Audit Checklist

### 3.1. Correctness Checks

```
□ Mọi URL trong package verified working (HTTP 200)
□ Mọi installation command tested ít nhất 1 lần
□ Mọi version number reference current (npm package version, framework version)
□ Mọi external API reference đúng endpoint, đúng auth method
□ Mọi code snippet syntactically valid (ngôn ngữ tag đúng, indent đúng)
□ Mọi file path reference tồn tại trong package
□ Mọi cross-reference link giữa files không broken
```

**Common issues**:
- URL stale (vd: docs đã move sang URL khác)
- npm package version đã deprecated
- API endpoint changed (vd: v1 → v2)
- File path reference sai folder

### 3.2. Completeness Checks

```
□ PRD có đủ 6 buckets (Business Goal, Stakeholders, User+JTBD, Scope, Constraints, Success Criteria)
□ Mọi user story có acceptance criteria (testable)
□ Mọi ADR có sections: Context, Decision, Consequences, Alternatives Considered
□ Mọi TASK có: Phase/Sprint, Estimate, Depends on, Acceptance Criteria, Files to Touch, Validation Steps
□ Mọi persona có: name, role, goals, pain points, behaviors
□ data-model.md có ERD + schema definitions
□ api-contracts.md có request/response examples cho mọi endpoint
□ integration-map.md cover mọi external system mentioned trong PRD
```

### 3.3. Consistency Checks

```
□ Terminology consistent giữa các docs (vd: "user" vs "customer" — pick one)
□ Persona names dùng nhất quán xuyên suốt user-stories, PRD, TASK files
□ ADR numbering sequential, không gap (ADR-001, 002, 003...)
□ TASK numbering sequential trong từng phase
□ File naming convention nhất quán (kebab-case, không lẫn camelCase)
□ Date format nhất quán (YYYY-MM-DD ưu tiên)
□ Currency format nhất quán (VND vs USD declared rõ)
```

### 3.4. Source Verification

```
□ Mọi claim có data support có source ghi rõ
□ Mọi case study reference có URL hoặc citation
□ Mọi statistic có nguồn (không bịa số)
□ Mọi quote có attribution
□ Khi reference best practice/methodology, có cite source
□ Không có placeholder TODO, FIXME, [insert source here]
□ Không có lorem ipsum hoặc placeholder text
```

**Red flag patterns**:
- "Theo nghiên cứu cho thấy..." mà không có nguồn → REMOVE hoặc add source
- "Theo industry standard..." mà không nói industry nào → specify
- Số liệu "70%", "3x faster" mà không có study → REMOVE hoặc add source
- "Companies like X, Y, Z đã làm..." mà không có proof → REMOVE

### 3.5. Structural Checks

```
□ Folder structure khớp với skeleton trong instructions §4.5
□ Critical files đầy đủ (xem instructions §4.5 list)
□ Không có duplicate files (vd: 2 files cùng nội dung khác tên)
□ Không có truncated files (mọi file end naturally, không cut giữa chừng)
□ Không có empty files (file < 100 chars phải justify)
□ Mọi file có content thực, không phải template chưa fill
□ CHANGELOG.md có entry cho version hiện tại
□ README.md là package manifest đầy đủ
```

### 3.6. Traceability Checks

```
□ Mỗi TASK trace ngược về user story (link rõ)
□ Mỗi user story trace ngược về business goal trong PRD
□ Mỗi ADR trace ngược về requirement (functional hoặc non-functional)
□ Mỗi API endpoint trace ngược về user story consumer
□ Mỗi integration trace ngược về business need
□ Phase ordering có dependency graph clear
□ Sprint within phase có ordering rationale
```

---

## 4. Layer 2 — Nexlab-Specific Audit Checklist

### 4.1. Vietnamese Language & Localization

```
□ Vietnamese text dùng diacritics đúng (không bị mất dấu)
□ Vietnamese encoding UTF-8, không có mojibake characters
□ Date format dùng dd/mm/yyyy hoặc YYYY-MM-DD (consistent)
□ Currency dùng VND format (1.000.000 ₫ hoặc 1,000,000 VND)
□ Vietnamese name handling: ho/dem/ten parsing nếu có
□ Vietnamese address: 3 levels (tỉnh/quận/phường) hoặc mới nhất theo cải cách hành chính
□ Phone number format: +84 hoặc 0xxx
□ Vietnamese-specific UX terms dùng đúng (vd: "Đăng nhập" không phải "Đăng ký")
□ Font Be Vietnam Pro được declare cho Vietnamese text trong design specs
□ Code comment có thể English; UI text phải Vietnamese
```

### 4.2. Nexlab Stack Compliance

```
□ Stack default được dùng trừ khi có ADR justify deviation:
  - Frontend: Next.js (App Router), Tailwind, shadcn, Zustand
  - Backend: Node.js (Express/Fastify) hoặc Python (FastAPI)
  - Infra: GCP/VNG, Cloud Run, Vercel, Supabase
  - Auth: Firebase
  - Data: Hasura/GraphQL, PostgreSQL
  - AI: Vertex AI
□ Nếu deviate, có ADR documenting: alternatives considered, decision rationale, trade-offs
□ Integration với A3 Retail: API contract follow A3 docs
□ Hasura permission rules có defined per role
□ Firebase security rules có defined nếu dùng Firestore/Storage
```

### 4.3. Nexlab Branding & Output Format

```
□ HTML/PPT outputs dùng Nexlab dark theme
□ Fonts: Be Vietnam Pro cho Vietnamese, Space Mono cho code
□ Color palette nhất quán theo Nexlab Brand Guidelines
□ Logo Nexlab placement đúng (theo brand guidelines)
□ File naming: kebab-case
□ ZIP scaffold final có folder structure đầy đủ
```

### 4.4. Compliance & Security (Vietnam context)

```
□ PII handling tuân thủ PDPL (Vietnam Personal Data Protection Law)
□ Data residency: declared rõ (Vietnam-only? Cross-border?)
□ Audit log requirements documented
□ Consent management flow defined nếu collect PII
□ Healthcare data (PHR): tuân thủ regulation y tế Việt Nam
□ Financial data: tuân thủ State Bank of Vietnam regulations
□ Retail customer data: tuân thủ consumer protection law
```

---

## 5. Layer 3 — Harness Audit (output: `harness-audit.md`)

Verify Agent Harness 7-layer compliance. Detail theory: xem `agent-harness-theory.md`.

### 5.1. Layer 1 — Identity

```
□ CLAUDE.md tồn tại trong 03-claude-code/
□ CLAUDE.md có sections: Project Overview, Tech Stack, Conventions, Personas (cho Claude Code)
□ CLAUDE.md không quá dài (target < 500 lines, focus operational)
□ Sub-agents (nếu có) mỗi agent có persona/role declaration
□ Identity declarations consistent với PRD persona definitions
```

### 5.2. Layer 2 — Capability

```
□ skills/ folder tồn tại trong 03-claude-code/
□ skills/INDEX.md tồn tại với table of contents
□ Mỗi skill có frontmatter: name, version, category, applies_to, trigger_when, inputs, outputs
□ Mỗi skill có sections: When to use, Procedure, Examples, Anti-patterns, Validation
□ Slash commands (nếu có) trong commands/ folder với INDEX.md
□ MCP servers (nếu có) declared trong .claude/settings.json
□ Capabilities không overlap (mỗi skill có scope rõ ràng)
```

### 5.3. Layer 3 — Constraint

```
□ .claude/settings.json tồn tại
□ Hooks JSON đúng format: arrays PreToolUse + PostToolUse
□ Mỗi hook có matcher pattern + command
□ Hook command paths reference tồn tại
□ rules/ folder có INDEX.md
□ Mọi rule với enforcement: hook → có hook file tương ứng
□ Denied tools (nếu có) declared rõ
□ File permissions/access rules declared
```

**Critical check — Hooks JSON format**:
```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "..."
          }
        ]
      }
    ],
    "PostToolUse": [...]
  }
}
```
❌ Sai format: PreToolUse là object thay vì array → audit FAIL.

### 5.4. Layer 4 — Memory

```
□ CLAUDE.md có project context (memory dài hạn)
□ steering.md tồn tại với long-term direction (principles, vision, không thay đổi thường xuyên)
□ ADRs trong 02-architecture/ làm decision memory
□ CHANGELOG.md track package evolution
□ Distinction CLAUDE.md vs steering.md vs ADR rõ ràng:
  - CLAUDE.md: operational context cho Claude Code (cập nhật khi onboard)
  - steering.md: vision, principles (cập nhật rất ít)
  - ADR: discrete decisions với rationale (append-only)
```

### 5.5. Layer 5 — Coordination

```
□ Sub-agents (nếu có) trong agents/ folder với INDEX.md
□ Mỗi sub-agent có agent contract: inputs, outputs, tools allowed, tools denied, handoff
□ Sub-agent boundaries không overlap
□ Handoff patterns rõ ràng (file-based, message-based, hoặc tool-based)
□ Main agent vs sub-agent responsibility tách biệt
□ Task tool usage patterns documented
```

### 5.6. Layer 6 — Validation

```
□ Reviewer sub-agent (nếu có) với contract clear
□ test-strategy.md trong 05-quality/ định nghĩa test approach
□ PostToolUse hooks (nếu có) cho automated validation
□ Definition of Done rõ ràng cho mỗi artifact type
□ Validation steps có trong mỗi TASK file
□ Test coverage targets declared (unit, integration, E2E)
```

### 5.7. Layer 7 — Recovery

```
□ Error patterns documented (common errors + recovery steps)
□ Rollback strategy declared (git checkpoint cadence, vd: per TASK completion)
□ Failure modes của AI declared (hallucination, context drift, agent amnesia)
□ Mitigation cho mỗi failure mode
□ Disaster recovery: nếu Claude Code session crash, làm gì để resume
```

### 5.8. Cross-Layer Checks

```
□ Mọi 7 layers tồn tại (không skip layer nào)
□ Layers không trộn lẫn:
  - Rules KHÔNG nằm trong skills/ → must be trong rules/
  - Identity KHÔNG nằm trong skills → must be trong CLAUDE.md
  - Capability KHÔNG nằm trong constraints → tách bạch
□ Mọi import (nếu có _library) resolved (không broken refs)
□ Version conflicts giữa imported skills/agents resolved
□ Skill versions pinned trong INDEX.md
```

---

## 6. Layer 4 — Mode-Specific Audit Checks

### 6.1. Mode 1 (Full BRD) Bonus Checks

```
□ BRD source documented trong 00-context/
□ Original BRD vs synthesized PRD có diff clear (nếu có thay đổi)
□ Stakeholder approval trail captured
```

### 6.2. Mode 2 (Sparse Idea) Bonus Checks

```
□ Drill Protocol output captured (Problem Statement v1.0, Solution Hypothesis v1.0)
□ Validation status declared (interviewed N users, evidence summarized)
□ Red flags từ Vòng 3 Validation surfaced trong PRD risks section
□ Solution alternatives explored (3-Solution Comparison Matrix trong 02-architecture/)
□ Pivot signals declared trong success-metrics.md
□ Clarification Log saved trong 00-context/clarification-log.md
```

**Critical for Mode 2**: Nếu validation status có red flags ("solution looking for problem"), audit phải SURFACE rõ trong audit-report. Không silent pass.

### 6.3. Mode 3 (Add Feature) Bonus Checks

```
□ Reference parent package version rõ ràng
□ Scope boundary mới features vs existing features clear
□ Impact analysis trên existing TASKs
□ Dependency từ feature mới đến existing modules documented
□ Migration path nếu break existing data model
```

### 6.4. Mode 4 (Iterate) Bonus Checks

```
□ Feedback từ stakeholder/tech review captured
□ Decision per feedback item: accepted / rejected / deferred (với rationale)
□ Diff giữa version trước và version mới rõ
□ CHANGELOG entry detailed cho version bump
□ Impact analysis: feedback nào affect existing TASKs đã done?
```

---

## 7. Audit Report Template

Output của audit lưu vào `05-quality/audit-report.md` theo template sau:

```markdown
# Audit Report — Package {name} v{X.Y.Z}

## Audit Metadata
- **Date**: {YYYY-MM-DD}
- **Auditor**: Claude (Project: Nexlab SpecFlow)
- **Mode**: M1 | M2 | M3 | M4
- **Audit version**: instructions v{X.Y.Z} + audit-checklists v{X.Y.Z}

## Summary
- **Total checks**: {N}
- **Passed**: {N}
- **Failed (blockers)**: {N}
- **Warnings**: {N}
- **Overall status**: ✅ PASS | ❌ FAIL | ⚠️ PASS WITH WARNINGS

## Failures (Blockers — must fix before deliver)

### Failure 1: {Title}
- **Layer**: Universal | Nexlab | Harness | Mode-specific
- **Check ID**: {ref to checklist section}
- **Finding**: {Mô tả vấn đề cụ thể}
- **Location**: {file path / section}
- **Impact**: {Tại sao đây là blocker}
- **Fix applied**: {Đã fix chưa? Mô tả fix}
- **Verification**: {Sau fix, check lại bằng cách nào}

### Failure 2: ...

## Warnings (Should fix nhưng không block deliver)

### Warning 1: {Title}
- **Layer**: ...
- **Finding**: ...
- **Recommendation**: ...
- **Action**: Fix in this version | Defer to next version (with rationale)

## Passed Checks Summary

| Layer | Section | Checks | Status |
|---|---|---|---|
| Universal | Correctness | 7/7 | ✅ |
| Universal | Completeness | 8/8 | ✅ |
| Universal | Consistency | 7/7 | ✅ |
| Universal | Source Verification | 7/7 | ✅ |
| Universal | Structural | 8/8 | ✅ |
| Universal | Traceability | 7/7 | ✅ |
| Nexlab | Vietnamese | 10/10 | ✅ |
| Nexlab | Stack Compliance | 5/5 | ✅ |
| Nexlab | Branding | 6/6 | ✅ |
| Nexlab | Compliance | 7/7 | ✅ |
| Mode-specific | M2 bonus | 6/6 | ✅ |

## Source Verification Details

| Claim | Source | Status |
|---|---|---|
| "Next.js App Router pattern X" | Next.js docs URL | ✅ Verified |
| "Hasura permission JSON format" | Hasura docs URL | ✅ Verified |
| ... |

## Files Modified During Audit

| File | Reason | Version Before → After |
|---|---|---|
| 02-architecture/ADR-003.md | Removed unverified case study | v1.0 → v1.1 |
| 03-claude-code/.claude/settings.json | Fixed hooks JSON format | v1.0 → v1.1 |
| ... |

## Next Actions
- [ ] {Action 1 if any blockers remain}
- [ ] Generate harness-audit.md (separate file)
- [ ] Update CHANGELOG.md với audit findings
- [ ] Bump package version sau fix
- [ ] Proceed to Phase 7 (Survey & Validation)
```

---

## 8. Harness Audit Report Template

Output của harness audit lưu vào `05-quality/harness-audit.md`:

```markdown
# Harness Audit Report — Package {name} v{X.Y.Z}

## Audit Metadata
- **Date**: {YYYY-MM-DD}
- **Reference**: agent-harness-theory.md v{X.Y.Z}

## 7-Layer Compliance Summary

| # | Layer | Checks | Pass | Fail | Status |
|---|---|---|---|---|---|
| 1 | Identity | 5 | 5 | 0 | ✅ |
| 2 | Capability | 7 | 7 | 0 | ✅ |
| 3 | Constraint | 8 | 7 | 1 | ❌ |
| 4 | Memory | 5 | 5 | 0 | ✅ |
| 5 | Coordination | 6 | 6 | 0 | ✅ |
| 6 | Validation | 6 | 6 | 0 | ✅ |
| 7 | Recovery | 5 | 4 | 1 | ❌ |

**Overall**: 2 layers fail → harness incomplete.

## Failure Details

### Layer 3 — Constraint Failure
- **Check**: Hooks JSON format
- **Finding**: PostToolUse declared as object instead of array in `.claude/settings.json`
- **Fix applied**: Restructured to array format. See diff below.
- **Status after fix**: ✅ Resolved

### Layer 7 — Recovery Failure
- **Check**: Error patterns documented
- **Finding**: No error pattern documentation, no rollback strategy declared
- **Fix applied**: Added `03-claude-code/recovery-playbook.md` documenting error patterns + git checkpoint strategy
- **Status after fix**: ✅ Resolved

## Cross-Layer Issues

### Issue: Layer Mixing
- **Finding**: 2 rules accidentally placed in skills/ folder
- **Files**: skills/code-quality.md, skills/security.md
- **Fix**: Moved to rules/ folder, updated skills/INDEX.md and rules/INDEX.md
- **Status**: ✅ Resolved

## Final Verdict
- ✅ All 7 layers compliant after fixes
- ✅ No layer mixing
- ✅ All imports resolved
- ✅ Harness ready for Claude Code execution
```

---

## 9. Audit Workflow

### Step 1: Pre-Audit Inventory
```
1. List all files in package
2. Check critical files exist (instructions §4.5)
3. If missing files → STOP, return to phase tương ứng
```

### Step 2: Run Layer 1 (Universal)
```
1. Run all 6 sections of Universal checklist
2. Record findings (pass/fail/warning) per check
3. For each failure → attempt fix immediately
4. After fixes → re-run check to verify
```

### Step 3: Run Layer 2 (Nexlab-Specific)
```
1. Run all 4 sections of Nexlab checklist
2. Same record + fix + verify pattern
```

### Step 4: Run Layer 3 (Harness)
```
1. Run all 7 sub-sections (per layer) + cross-layer check
2. Generate separate harness-audit.md report
```

### Step 5: Run Layer 4 (Mode-specific)
```
1. Identify mode (M1/M2/M3/M4) from package metadata
2. Run mode-specific checks
3. Append to audit-report
```

### Step 6: Generate Reports
```
1. Write 05-quality/audit-report.md (Layer 1+2+4 results)
2. Write 05-quality/harness-audit.md (Layer 3 results)
3. Update CHANGELOG.md với audit findings
4. List files modified during audit
```

### Step 7: Verdict Decision
```
IF blockers remain:
  → Status: FAIL
  → Cannot proceed to Phase 7
  → Return findings to user, request approval for next steps

ELIF warnings only:
  → Status: PASS WITH WARNINGS
  → Surface warnings prominently
  → User decide: fix now or defer

ELSE:
  → Status: PASS
  → Proceed to Phase 7 (Survey & Validation)
```

---

## 10. Common Audit Failures & Quick Fixes

| Failure | Quick Fix | Prevention |
|---|---|---|
| Hooks JSON sai format | Restructure thành PreToolUse/PostToolUse arrays | Use template trong `templates/settings.json.tmpl` |
| URL stale (404) | Find current URL hoặc REMOVE reference | Verify URL khi generate, không assume |
| Unverified case study | REMOVE hoặc add credible source | Default REMOVE nếu không có source |
| Persona inconsistency | Pick canonical name, find-replace toàn bộ | Define personas đầu tiên, lock names |
| Truncated file | Re-generate file complete | Check file end với "End of {filename}" marker |
| Vietnamese diacritics broken | Re-encode UTF-8, check font declaration | Use Be Vietnam Pro consistently |
| TASK thiếu acceptance criteria | Add criteria từ user story | Use TASK template |
| ADR thiếu Alternatives Considered | Add section với 2-3 alternatives | Use ADR template |
| Layer mixing (rule trong skills/) | Move file, update INDEX | Categorize trước khi tạo |
| Missing CHANGELOG entry | Add entry cho version hiện tại | Update CHANGELOG mỗi version bump |

---

## 11. Audit Anti-patterns

❌ **Audit cho có** — chỉ list checks không thực sự verify
❌ **Skip Vietnamese checks** vì "code English chắc OK" — UX là Vietnamese
❌ **Pass dù có warnings critical** — warnings security/compliance phải treat như blockers
❌ **Fix silently không log** — mọi fix phải vào audit-report
❌ **Polish trong audit phase** — audit chỉ verify correctness, polish ở phase trước
❌ **Skip harness audit** vì "Layer 1+2 pass đủ rồi" — Layer 3 critical
❌ **Audit sau khi đã deliver** — audit là gate trước deliver, không phải after-the-fact
❌ **Single-pass audit** — sau fix phải re-run check để verify

---

## 12. Audit Best Practices

✅ **Audit incrementally** — sau mỗi phase mini-audit, không đợi cuối
✅ **Document everything** — kể cả checks pass, để có audit trail
✅ **Source > opinion** — khi có question, link to source thay vì argue
✅ **Fix root cause** — không chỉ fix symptom (vd: 1 broken link → check tất cả links)
✅ **Verify after fix** — re-run check sau fix, không assume
✅ **Surface warnings to user** — đừng hide warnings trong fine print
✅ **Time-box audit** — nếu audit quá 2-3 hours, scope quá lớn → split package

---

**End of Audit Checklists** · v1 (companion hệ cũ, dùng với GUARD NOTE) · Nexlab

**Cross-references**:
- Trigger từ: `instructions.md` §4 Phase 6
- Output feeds vào: `instructions.md` §4 Phase 7 (Survey & Validation)
- Templates kết nối: `templates/audit-report.md.tmpl`, `templates/harness-audit.md.tmpl`
- Theory reference: `agent-harness-theory.md` (cho Layer 3)
