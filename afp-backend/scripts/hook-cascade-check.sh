#!/bin/bash
# STUB — cảnh báo, không chặn (exit 0). Theo bản fallback SpecFlow v1.7 của hiu-specs; thay khi có bản official.
# Nhắc cascade khi đụng contract, PRD giai đoạn hoặc prompt AI.
if echo "$CLAUDE_FILE_PATHS" | grep -qE "afp-ecosystem/api-contracts/|afp-ecosystem/prd/"; then
  echo "🔁 Đổi contract/PRD giai đoạn: bump version + changelog + dòng CASC-E trong afp-ecosystem/progress/CASCADE-ALERTS.md (rule 09)."
fi
if echo "$CLAUDE_FILE_PATHS" | grep -q "prompts/"; then
  echo "🧪 Đổi prompt: commit spec(prompt) + chạy lại eval liên quan (rule 07)."
fi
exit 0
