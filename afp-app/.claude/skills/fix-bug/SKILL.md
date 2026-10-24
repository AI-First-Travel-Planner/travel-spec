---
name: fix-bug
description: Dùng khi user gõ /fix-bug.
---
<!-- GENERATED FROM KNOWLEDGE v1.7 — thuộc governance SpecFlow team; replace bằng bản official từ template repo khi có -->
# Skill: fix-bug
## Protocol
1. Nhận mô tả bug → reproduce (viết failing test tái hiện bug nếu được)
2. PHÂN LOẠI trước khi sửa (DT-2):
   - Type A: code sai, spec đúng → fix code
   - Type B: spec sai/thiếu → sửa SPEC trước (commit spec: + cascade alert), RỒI mới sửa code
   - Type C (chỉ khi 07-ai-project bật): code đúng + spec đúng + model output degrade → prompt patch / pin model version / switch provider → chạy lại evals
   Không chắc A hay B → DỪNG, hỏi PM/Tech Lead — phân loại sai làm hỏng spec-debt signal
3. Tạo docs/progress/bugs/BUG-NNN.md theo _TEMPLATE.md: type, mô tả, RCA ngắn
4. Fix theo type → test tái hiện bug chuyển PASS + full suite GREEN
5. Commit: fix(BUG-NNN): {mô tả}
6. Type B → verify cascade resolve; update TEST_PLAN regression set nếu flow critical
## Gates
- Phân loại xong TRƯỚC khi sửa · Type B: spec commit trước code commit · test tái hiện chuyển PASS · file bugs/BUG-NNN.md đủ trường
## Outputs
- bugs/BUG-NNN.md · commits (spec: nếu B) + fix(BUG-NNN): · cascade resolved (B)
