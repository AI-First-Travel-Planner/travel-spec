#!/bin/bash
# STUB — cảnh báo, không chặn (exit 0). Theo bản fallback SpecFlow v1.7 của hiu-specs; thay khi có bản official.
# Cảnh báo khi Edit/Write đụng docs/specs/ ngoài flow spec.
if echo "$CLAUDE_FILE_PATHS" | grep -q "docs/specs/"; then
  echo "⚠️ Đang sửa file spec — chỉ hợp lệ qua /task-write, /new-spec hoặc fix Type B (commit spec( riêng). Phiếu task đã ship: tạo phiếu mới (NEW-FEATURE-WORKFLOW §2.1)."
fi
exit 0
