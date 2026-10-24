---
name: implement-task
description: Dùng khi user gõ /implement-task TASK-NNN.
---
<!-- GENERATED FROM KNOWLEDGE v1.7 — thuộc governance SpecFlow team; replace bằng bản official từ template repo khi có -->
# Skill: implement-task
> ⚠️ Bản fallback gen theo skeleton H3 + hard rules — đối chiếu template repo official khi có.
## Protocol
1. Đọc docs/specs/tasks/TASK-NNN.md + contract/design pages liên quan (rule 09: pin version từ ecosystem)
2. Verify preconditions: dependencies done, spec đủ, **task-review verdict = PASS** — thiếu spec / verdict `NEEDS-FIX` hoặc `BLOCKED` (gap route/contract/FE) → **DỪNG**, không implement, ghi BLOCKERS.md + chạy `/task-write` sửa gap trước
3. TDD-RED: viết test theo AC (EARS + Test Cases của TASK) → chạy FAIL → commit test(TASK-NNN):
4. Implement TỐI THIỂU để test PASS — chỉ đụng Files to Create/Modify
5. Full suite GREEN + lint + build → self-review theo 04-conventions
6. Ghi docs/progress/journal/YYYY-MM-DD-<slug>.md (việc làm, quyết định nhỏ, thời gian)
7. Commit feat(TASK-NNN): {mô tả} → gọi reviewer subagent → xử lý verdict
## Gates
- Hard rules 1-7 · test( trước feat( · không ôm task 2 · scope discipline
## Outputs
- Commits test( + feat( · JOURNAL entry · reviewer verdict
