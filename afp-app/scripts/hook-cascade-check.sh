#!/bin/bash
# STUB — cảnh báo, không chặn (exit 0). Theo bản fallback SpecFlow v1.7 của hiu-specs; thay khi có bản official.
# App là CONSUMER: không sửa contract từ đây.
if echo "$CLAUDE_FILE_PATHS" | grep -qE "afp-ecosystem/api-contracts/"; then
  echo "🛑 App không sửa contract. Thiếu field ⇒ ghi afp-ecosystem/progress/ESCALATION.md, Backend TL sửa (rule 09)."
fi
if echo "$CLAUDE_FILE_PATHS" | grep -q "afp-design/"; then
  echo "🎨 Đổi design: sửa page spec trước (commit design({page})), rồi mới task (rule 08)."
fi
exit 0
