#!/usr/bin/env bash
# Structural gates scan (tool #3). Dùng: bash package-audit.sh <package_dir>
set -uo pipefail; P="${1:-.}"; cd "$P"; F=0
say(){ echo "  ✗ $1"; F=$((F+1)); }
echo "== package-audit: $P =="
grep -rn 'hoạt động tốt\|nhanh chóng\|thân thiện\|user-friendly\|scale tốt' --include='*.md' */docs/specs 2>/dev/null | grep -v 'không\|tránh' | head -3 && say "vague terms trong specs"
for f in $(ls -d backend frontend */ 2>/dev/null | grep -v specs | grep -v harness); do :; done
for sys in $(ls -d */ | tr -d '/' | grep -vE 'specs|harness'); do
  [ -f "$sys/CLAUDE.md" ] || continue
  [ $(wc -l < "$sys/CLAUDE.md") -lt 30 ] || say "$sys CLAUDE.md ≥30 dòng"
  grep -l 'Complexity\*\*: L' "$sys"/docs/specs/tasks/TASK-*.md 2>/dev/null | head -1 | grep -q . && say "$sys có TASK size L"
  for t in "$sys"/docs/specs/tasks/TASK-*.md; do
    [ $(grep -c '^- \[ \] Write test' "$t") -ge 3 ] || say "$(basename $t) <3 tests"
    grep -q 'THE SYSTEM SHALL' "$t" || say "$(basename $t) thiếu EARS"
  done
done
grep -rn '🔴' --include='*.md' . 2>/dev/null | grep -v 'RESOLVED\|Resolved\|Q-[A-Z0-9]\|BLK-\|RISK-\|CR-\|alert\|Alert\|assets/' | head -3 && say "🔴 chưa gắn tracker-id"
grep -rn '{{' --include='*.md' --include='*.yaml' . 2>/dev/null | grep -v template | head -3 && say "placeholder {{ còn sót"
echo "== kết quả: $([ $F -eq 0 ] && echo 'PASS ✓' || echo "FAIL $F")"; exit $F
