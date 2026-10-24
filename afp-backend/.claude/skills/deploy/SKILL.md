---
name: deploy
description: Dùng khi user gõ /deploy.
---
<!-- GENERATED FROM KNOWLEDGE v1.7 — thuộc governance SpecFlow team; replace bằng bản official từ template repo khi có -->
# Skill: deploy
> Bản fallback gen theo spec H5 — đối chiếu template repo official khi có.
## Protocol
Quality gate theo env (local: test · staging: +build+smoke · production: +full checklist) → production: hỏi CONFIRM PROD chờ gõ đúng → deploy → ghi docs/progress/DEPLOYS.md với rollback SHA.
## Gate chính
CONFIRM PROD bắt buộc (P4)
