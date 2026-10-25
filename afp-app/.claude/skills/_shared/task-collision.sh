#!/usr/bin/env bash
# task-collision.sh — tính giao file giữa các TASK cùng nhóm việc (dữ liệu cho trường **Parallel**).
# Dùng bởi skill task-write (bước N) + task-review (mục M). Read-only, không sửa gì.
#
# Cách dùng (chạy tại thư mục gốc của hệ):
#   bash .claude/skills/_shared/task-collision.sh <NHOM_VIEC>         # ma trận trùng toàn nhóm việc
#   bash .claude/skills/_shared/task-collision.sh <NHOM_VIEC> TASK-030   # chỉ file mà TASK-030 đụng ai
#
# <NHOM_VIEC> khớp theo TIỀN TỐ giá trị trường **Nhóm việc** (vd `Nền`, `Luồng AI`); nhớ đặt trong dấu nháy.
# Nguồn dữ liệu = mục "Files to Create/Modify" (## 12. … hoặc ## Files…) của từng task.
#
# ⚠️ So khớp theo CHUỖI đường dẫn nguyên văn: `app_en.arb` và `lib/core/l10n/arb/app_en.arb`
# bị coi là 2 file khác nhau. Vì vậy §12 BẮT BUỘC ghi đường dẫn đầy đủ từ gốc repo —
# ghi tắt = collision lọt lưới. Kết quả script là BẰNG CHỨNG cho trường **Parallel**,
# không phải gợi ý; đọc xong vẫn phải mắt người xác nhận trùng thật.

set -uo pipefail

NHOM="${1:-}"
FOCUS="${2:-}"
TASKS_DIR="${TASKS_DIR:-docs/specs/tasks}"

if [ -z "$NHOM" ]; then
  echo "usage: task-collision.sh <NHOM_VIEC> [TASK-NNN]" >&2
  exit 2
fi

pairs() {
  for f in "$TASKS_DIR"/TASK-*.md; do
    [ -e "$f" ] || continue
    grep -q "\*\*Nhóm việc\*\*: $NHOM" "$f" || continue
    id=$(basename "$f" .md)
    awk '
      /^##[[:space:]]*(12\.|Files)/ { inblock=1; next }
      inblock && /^##[[:space:]]/   { inblock=0 }
      inblock                      { print }
    ' "$f" \
    | grep -oE '[A-Za-z0-9_@./-]+\.(ts|tsx|js|jsx|mjs|dart|kt|kts|java|gradle|xml|py|go|prisma|sql|json|toml|arb|yaml|yml|css|html|md|sh)' \
    | sed 's|^\./||' \
    | sort -u \
    | while IFS= read -r p; do printf '%s\t%s\n' "$p" "$id"; done
  done
}

ALL=$(pairs)
[ -n "$ALL" ] || { echo "(không có task nào ở nhóm việc '$NHOM', hoặc mục Files rỗng)"; exit 0; }

COLLIDING=$(printf '%s\n' "$ALL" | sort -u | awk -F'\t' '{c[$1]=c[$1]" "$2; n[$1]++} END {for (p in n) if (n[p]>1) printf "%d\t%s\t%s\n", n[p], p, c[p]}' | sort -rn)

# Sổ ghi append-only (JOURNAL/BLOCKERS/DECISIONS/ledger…) LUÔN bị nhiều task chạm —
# đó là thiết kế, không phải đụng độ. Tách riêng để không làm nhiễu tín hiệu thật.
LEDGER_RE='^(docs/progress/|.*/progress/|CHANGELOG)'
HARD=$(printf '%s\n' "$COLLIDING" | awk -F'\t' -v re="$LEDGER_RE" '$2 !~ re')
SOFT=$(printf '%s\n' "$COLLIDING" | awk -F'\t' -v re="$LEDGER_RE" '$2 ~ re')

if [ -n "$FOCUS" ]; then
  echo "# File $FOCUS đụng chung với task khác (nhóm việc $NHOM)"
  HIT=$(printf '%s\n' "$HARD" | grep -E "[[:space:]]$FOCUS([[:space:]]|$)" || true)
  if [ -z "$HIT" ]; then
    echo "(không có — §12 rời hoàn toàn ⇒ đủ điều kiện Parallel: yes về mặt file)"
  else
    printf '%s\n' "$HIT" | awk -F'\t' '{printf "- %s →%s\n", $2, $3}'
  fi
  exit 0
fi

echo "# Ma trận file trùng — nhóm việc $NHOM"
if [ -z "$HARD" ]; then
  echo "(không file nào bị ≥2 task khai ⇒ nhóm việc này song song an toàn về mặt file)"
else
  printf '%s\n' "$HARD" | awk -F'\t' '{printf "- [%s task] %s →%s\n", $1, $2, $3}'
fi
if [ -n "$SOFT" ]; then
  echo
  echo "# Sổ append-only (không tính là đụng độ)"
  printf '%s\n' "$SOFT" | awk -F'\t' '{printf "- [%s task] %s\n", $1, $2}'
fi
