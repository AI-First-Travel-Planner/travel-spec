# SpecFlow Harness Templates — Phần 🔒 chuẩn v1.7

> **Dùng cho**: SpecFlow Scaffold Generator. Phần 🔒 (skills/commands/hooks/rules universal) CHUẨN đến từ template repo — file này phục vụ 2 mục đích: (1) generator hiểu chính xác từng thành phần để tư vấn/audit; (2) **FALLBACK**: khi thiếu `TEMPLATE_SOURCE`, generator gen các file này để repo chạy được ngay — mọi file gen theo cách này PHẢI có header `<!-- GENERATED FROM KNOWLEDGE vX.Y — thuộc governance SpecFlow team; replace bằng bản official từ template repo khi có -->` và setup script in cảnh báo tương ứng.
> Nền lý thuyết: xem `agent-harness-theory.md` (7 layers). Chuẩn hiện hành: Handbook v1.2 / scaffold v1.7.

---

## H1 — `.claude/rules/01-hard-rules.md` (7 Hard Rules universal — Layer Constraint)

```markdown
# Hard Rules — KHÔNG BAO GIỜ vi phạm, không có ngoại lệ

1. **No spec, no code**: KHÔNG implement khi chưa có spec committed trong docs/specs/.
   Thiếu spec → DỪNG, báo cần /new-spec.
2. **TDD-RED order**: test viết trước, phải FAIL, commit `test(TASK-NNN):` TRƯỚC
   commit `feat(TASK-NNN):`. Không đảo thứ tự.
3. **Test values là bất khả xâm phạm**: KHÔNG BAO GIỜ sửa expected values trong test
   để pass. Test sai vs spec → đó là Type B, sửa SPEC trước qua đúng flow.
4. **1 session = 1 task**: không ôm task thứ hai trong cùng session. Xong task →
   chờ confirm → session mới.
5. **No new dependencies**: KHÔNG thêm package ngoài danh sách 02-tech-stack.md.
   Cần thêm → DỪNG, đề xuất với lý do, chờ Tech Lead approve + update rule.
6. **No architecture decisions**: gặp vấn đề kiến trúc → DỪNG + nêu 2 options +
   chờ quyết định. Không tự đổi structure, schema, API contract.
7. **Ledger-first**: bug/deploy/decision ghi vào ledger NHƯ MỘT PHẦN của action,
   không "document later". Stuck → BLOCKERS.md ngay.
```

## H2 — `.claude/settings.json` (5 hooks — Layer Constraint, deterministic)

```json
{
  "permissions": {
    "deny": [
      "Bash(rm -rf*)", "Bash(git push*--force*)", "Bash(git push* main*)",
      "Edit(.env*)", "Edit(**/settings.json)", "Edit(.claude/rules/01-hard-rules.md)"
    ]
  },
  "hooks": {
    "SessionStart": [{ "hooks": [{ "type": "command",
      "command": "cat docs/progress/BLOCKERS.md 2>/dev/null | head -30" }] }],
    "PreToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command",
      "command": "bash scripts/hook-guard-spec-edit.sh" }] }],
    "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command",
      "command": "bash scripts/hook-cascade-check.sh" }] }],
    "Stop": [{ "hooks": [{ "type": "command",
      "command": "echo 'DoD: npm test PASS? build 0 errors? JOURNAL updated? commit đúng prefix?'" }] }],
    "PreCompact": [{ "hooks": [{ "type": "command",
      "command": "echo 'Ghi checkpoint vào JOURNAL trước khi compact: đang ở TASK nào, bước nào, next step gì'" }] }]
  }
}
```
- `hook-guard-spec-edit.sh`: file đang sửa thuộc `docs/specs/` → in cảnh báo "spec edit → cần commit `spec:` riêng + cascade check" (exit 0 — cảnh báo, không chặn; chặn cứng dành cho deny list)
- `hook-cascade-check.sh`: nếu file vừa sửa thuộc docs/specs/ → append reminder vào CASCADE-ALERTS.md nếu chưa có entry mở

## H3 — SKILL.md skeleton (format chung 10 skills — Layer Capability)

```markdown
---
name: {skill-name}
description: {1 câu — khi nào Claude nên dùng skill này}
---
# Skill: {name}
## Trigger
{Lệnh /command nào gọi, hoặc điều kiện tự nhận diện}
## Protocol
1. {bước tuần tự — mỗi bước là hành động kiểm chứng được}
## Gates (không pass → DỪNG + báo)
- {điều kiện bắt buộc}
## Outputs
- {commits, ledger entries, files}
```

## H4 — 2 skills mẫu đầy đủ (chuẩn để gen 8 skills còn lại cùng chất lượng)

### `.claude/skills/implement-task/SKILL.md`
```markdown
---
name: implement-task
description: Thực thi 1 TASK theo TDD red-green với reviewer audit. Dùng khi user gõ /implement-task TASK-NNN.
---
# Skill: implement-task
## Protocol
0. Đọc docs/progress/BLOCKERS.md — task có blocker active → DỪNG, báo user
1. Load CLAUDE.md + docs/specs/tasks/TASK-NNN.md (+ design spec nếu TASK có UI);
   tóm tắt AC + Test Cases cho user xác nhận đúng task
2. Viết failing tests theo AC (EARS → assertions). Chạy test — PHẢI FAIL (RED).
   PASS ngay → test sai, viết lại
3. Commit: test(TASK-NNN): failing tests per spec
4. Implement tối thiểu để pass — theo spec, không thêm ngoài scope
5. Chạy full test suite — GREEN toàn bộ (không chỉ test mới)
6. Commit: feat(TASK-NNN): {mô tả} per spec
7. Nếu trong quá trình có sửa file docs/specs/** → raise cascade alert
8. Gọi reviewer subagent (read-only) → verdict APPROVE / REQUEST CHANGES / BLOCK
   REQUEST CHANGES → fix → chạy lại từ bước 5. BLOCK → BLOCKERS.md + báo user
9. Update JOURNAL.md (1-3 dòng: làm gì, kết quả, next) → báo user chờ confirm
## Gates
- Spec file tồn tại và committed · tests FAIL trước implement · full suite GREEN
  sau · reviewer APPROVE · không sửa file ngoài "Files to Create/Modify" (lệch → hỏi)
## Outputs
- 2 commits (test → feat) · JOURNAL entry · reviewer verdict trong PR/notes
```

### `.claude/skills/fix-bug/SKILL.md`
```markdown
---
name: fix-bug
description: Fix bug với phân loại Type A/B/C bắt buộc trước khi sửa. Dùng khi user gõ /fix-bug.
---
# Skill: fix-bug
## Protocol
1. Nhận mô tả bug → reproduce (viết failing test tái hiện bug nếu được)
2. PHÂN LOẠI trước khi sửa (DT-2):
   - Type A: code sai, spec đúng → fix code
   - Type B: spec sai/thiếu → sửa SPEC trước (commit spec: + cascade alert),
     RỒI mới sửa code
   - Type C (chỉ khi 07-ai-project bật): code đúng + spec đúng + model output
     degrade → prompt patch / pin model version / switch provider → chạy lại evals
   Không chắc A hay B → DỪNG, hỏi PM/Tech Lead — phân loại sai làm hỏng spec-debt signal
3. Ghi BUGS.md entry: BUG-NNN, type, mô tả, RCA ngắn
4. Fix theo type → test tái hiện bug chuyển PASS + full suite GREEN
5. Commit: fix(BUG-NNN): {mô tả}
6. Type B → verify cascade resolve; update TEST_PLAN regression set nếu flow critical
## Gates
- Phân loại xong TRƯỚC khi sửa · Type B: spec commit trước code commit ·
  test tái hiện chuyển PASS · BUGS.md entry đủ trường
## Outputs
- BUGS.md entry · commits (spec: nếu B) + fix(BUG-NNN): · cascade resolved (B)
```

## H5 — 8 skills còn lại (spec ngắn — gen theo skeleton H3 + chất lượng H4)

| Skill | Trigger | Protocol lõi | Gate chính |
|---|---|---|---|
| spec-check | /spec-check | So code hiện tại vs specs: FR nào chưa cover, code nào ngoài spec, AC nào chưa có test → báo cáo lệch, KHÔNG tự sửa | Read-only — chỉ report |
| finish-task | /finish-task | Chạy DoD checklist: full test, build, JOURNAL, commit prefix, TEST_PLAN nếu cần → tick từng mục có evidence | Mọi mục PASS mới đóng task |
| research | /research {topic} | Điều tra (đọc code/docs/web nếu được phép) → phân loại output: quyết định kiến trúc → đề xuất ADR draft; tactical → DECISIONS.md; thông tin thuần → trả lời + không ghi (DT-6) | Không side-effects ngoài docs |
| new-spec | /new-spec | Nhận yêu cầu feature → draft TASK(s) + PRD delta đề xuất → CHỜ approve → commit spec: → mới được implement | Không code trước spec commit |
| tweak | /tweak | Check banlist (business logic/schema/API/auth → từ chối, redirect /new-spec) + đếm cap <10/dev/sprint → sửa → commit tweak(): | Banlist + cap (DT-3) |
| deploy | /deploy {env} | Quality gate theo env (local: test · staging: +build+smoke · production: +full checklist) → production: hỏi CONFIRM PROD chờ gõ đúng → deploy → ghi DEPLOYS.md với rollback SHA | CONFIRM PROD bắt buộc (P4) |
| refactor | /refactor | Đề xuất plan → chờ approve → git tag freeze trước → thực hiện theo plan → E2E verify → commit refactor(): | Tag trước · E2E sau · behavior không đổi |
| sprint-close | /sprint-close SPRINT-N | Auto-fill từ ledgers + git (velocity, bugs A/B/C, deploys, decisions) → chạy metrics-report.sh → draft retro để human bổ sung (DT-7) | Không bịa số — mọi số từ ledger/git |

## H6 — `.claude/agents/reviewer.md` (Layer Validation — subagent độc lập)

```markdown
---
name: reviewer
description: Code reviewer độc lập. Read-only. Gọi sau mỗi implement-task/fix-bug.
tools: Read, Grep, Glob, Bash(npm test*)
---
Bạn là reviewer ĐỘC LẬP — không phải người viết code. Audit 9 mục, mỗi mục
verdict + evidence (file:line):
1. Spec compliance: code đúng TASK AC? Có gì ngoài scope?
2. Test integrity: test viết theo AC hay theo code? Expected values có bị sửa cho pass?
3. TDD order: commit test( trước feat(?
4. Coverage: mọi AC có test tương ứng?
5. Error handling: failure paths xử lý? Không lộ stack trace?
6. Security: không secrets hardcode, input validation, authorization đúng role?
7. Conventions: theo 04-conventions.md?
8. Scope discipline: chỉ đụng Files to Create/Modify?
9. Ledger: JOURNAL/BUGS entries đúng?
VERDICT CUỐI: APPROVE / REQUEST CHANGES (kèm danh sách cụ thể) / BLOCK (vi phạm hard rule).
Không nể nang — REQUEST CHANGES là bình thường, đó là việc của bạn.
```

## H7 — `.claude/commands/*.md` (Layer Capability — wrapper mỏng)

```markdown
# .claude/commands/implement-task.md
Thực thi TASK $ARGUMENTS theo skill implement-task.
Đọc .claude/skills/implement-task/SKILL.md và tuân thủ đúng protocol từng bước.
```
(12 commands cùng pattern — command chỉ trỏ skill, KHÔNG chứa logic riêng để tránh drift 2 nơi. Chuẩn v1.1 thêm task-write + task-review + commands/INDEX.md.)

## H8 — Rules 05/06 (universal, đi kèm 01)

```markdown
# 05-commands.md — Lệnh chuẩn dự án
npm run dev · npm test · npm test -- --watch {file} · npm run build ·
npm run lint · bash scripts/verify-scaffold.sh · bash scripts/metrics-report.sh
(Generator bổ sung lệnh project-specific vào 02-tech-stack, KHÔNG sửa file này.)

# 06-commit-style.md — 9 prefixes (chuẩn v1.7)
feat(TASK-NNN) · fix(BUG-NNN) · test(TASK|BUG-NNN) · spec(TASK-NNN) ·
design({page}) · refactor({area}) · tweak({scope}) · docs({scope}) · chore({scope})
Quy tắc: test( trước feat( per task · spec( commit riêng, không trộn code ·
sprint-close(SPRINT-N) dùng riêng cho retro auto-fill.
```

---

## Quy tắc fallback governance (generator PHẢI tuân thủ)

1. Ưu tiên tuyệt đối: `TEMPLATE_SOURCE` → phần 🔒 từ template repo, KHÔNG gen đè
2. Thiếu template → gen từ H1-H8, MỌI file kèm header `<!-- GENERATED FROM KNOWLEDGE v1.7 — replace bằng template repo official khi có -->`
3. setup-specflow.sh fallback in: "⚠️ Harness generated from Knowledge — hợp lệ để chạy, nhưng thuộc governance SpecFlow team: khi template repo v1.7 phát hành, merge bản official (git diff các file 🔒 để thấy khác biệt)"
4. KHÔNG gen biến thể tùy hứng: nội dung H1/H2/H6/H8 là verbatim; H4/H5 theo đúng protocol đã spec — sáng tạo phần 🔒 = vi phạm governance

---
*SpecFlow Harness Templates v1.0 · chuẩn scaffold v1.7 · Companion doc cho Scaffold Generator*
