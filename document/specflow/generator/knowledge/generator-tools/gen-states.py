#!/usr/bin/env python3
"""GENERATED-TOOL — sinh specs/states/*.md từ specs/domain-model.md §4 (canonical).
Chạy lại mỗi khi §4 đổi (kèm cascade CASC-E). KHÔNG sửa tay states/*.md."""
import re, pathlib, sys

root = pathlib.Path(__file__).resolve().parents[1]   # specs/
src = (root / 'domain-model.md').read_text(encoding='utf-8')
m = re.search(r'## 4\. State Machines.*?(?=\n## 5\.)', src, re.S)
if not m:
    sys.exit("ERROR: không tìm thấy §4 trong domain-model.md")
blocks = re.findall(r'\*\*4\.(\d+) ([A-Za-z]+)\*\*(.*?)(?=\n\*\*4\.\d+ |\Z)', m.group(0), re.S)
if len(blocks) != 13:
    sys.exit(f"ERROR: kỳ vọng 13 SM, thấy {len(blocks)} — kiểm tra §4 trước khi regen")
out = root / 'states'; out.mkdir(exist_ok=True)
kebab = lambda n: re.sub(r'(?<!^)(?=[A-Z])', '-', n).lower()
index = []
for num, name, body in blocks:
    fn = f"{int(num):02d}-{kebab(name)}.md"
    (out / fn).write_text(
        f"<!-- GENERATED FROM ../domain-model.md §4.{num} — READ-ONLY.\n"
        f"     Sửa tại specs/domain-model.md (thay đổi = ecosystem cascade CASC-E) -->\n\n"
        f"# State Machine: {name} (§4.{num})\n\n**{name}**{body.strip()}\n",
        encoding='utf-8')
    index.append((num, name, fn))
idx = ("# specs/states/ — 13 State Machines (GENERATED)\n\n"
       "> Bản trích read-only từ `../domain-model.md` §4 (canonical). "
       "Regen: `python3 scripts/gen-states.py`. KHÔNG sửa tay các file này.\n\n| § | SM | File |\n|---|---|---|\n")
for num, name, fn in index:
    idx += f"| 4.{num} | {name} | `{fn}` |\n"
(out / 'README.md').write_text(idx, encoding='utf-8')
print(f"OK — regenerated {len(index)} SM files + README")
