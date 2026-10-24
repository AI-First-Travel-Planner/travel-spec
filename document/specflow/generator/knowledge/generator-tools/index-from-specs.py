#!/usr/bin/env python3
"""INDEX generator (tool #4): trích danh mục màn từ design-export specs/*.md → bảng map.
Dùng: python3 index-from-specs.py <specs_dir> <out_INDEX.md> [rules.tsv: keyword<TAB>FE-map]"""
import re, sys, pathlib
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
rules = []
if len(sys.argv) > 3:
    rules = [l.split('\t') for l in pathlib.Path(sys.argv[3]).read_text(encoding='utf-8').splitlines() if '\t' in l]
rows = []
for f in sorted(src.glob('*.md')):
    for line in f.read_text(encoding='utf-8').splitlines():
        m = re.match(r'^\d+\.\s+\*\*(.+?)\*\*\s*(?:\(`(.+?)`\))?\s*(?:—\s*(.*))?$', line.strip())
        if not m: continue
        title = m.group(1); scr = '—'
        ms = re.match(r'(SCR-[A-Z0-9/\-]+)\s+(.*)', title)
        if ms: scr, title = ms.group(1), ms.group(2)
        rows.append((f.stem.upper(), scr, title, m.group(2) or ''))
def femap(t):
    for k, v in rules:
        if k.lower() in t.lower(): return v
    return '🟡 chưa map'
L = ['# INDEX — design export ↔ PRD (GENERATED)', '',
     '| Phân hệ | SCR | Tên màn | Key | Map |', '|---|---|---|---|---|']
L += [f"| {a} | {b} | {c} | `{d}` | {femap(c)} |" for a, b, c, d in rows]
L += ['', f'**Tổng {len(rows)} màn**']
out.write_text('\n'.join(L), encoding='utf-8')
print(f"INDEX: {len(rows)} màn → {out}")
