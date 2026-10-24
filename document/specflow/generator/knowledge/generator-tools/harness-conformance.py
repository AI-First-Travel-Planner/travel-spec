#!/usr/bin/env python3
"""Conformance suite harness 🔒 (tool #2). Dùng: python3 harness-conformance.py <dir1> [dir2 ...]
Kiểm: 10 skills (frontmatter name=folder, trigger, 3 sections, disable×8, allowed-tools×2) · 10 commands+$ARGUMENTS · reviewer · settings 5 events+deny · 0-drift md5 giữa các dir."""
import re, sys, json, hashlib, pathlib
def audit(base):
    d = pathlib.Path(base); errs = []
    sk = sorted(p.parent.name for p in d.glob('skills/*/SKILL.md'))
    if len(sk) != 10: errs.append(f"skills {len(sk)}/10")
    dm = ro = 0
    for s in sk:
        t = (d/f'skills/{s}/SKILL.md').read_text(encoding='utf-8')
        m = re.search(r'^---\n(.*?)\n---', t, re.S|re.M)
        if not m: errs.append(f"{s}: no frontmatter"); continue
        fm = m.group(1)
        if f'name: {s}' not in fm: errs.append(f"{s}: name≠folder")
        if 'Dùng khi' not in fm and 'Use when' not in fm: errs.append(f"{s}: desc thiếu trigger")
        for sec in ['## Protocol','## Gates','## Outputs']:
            if sec not in t: errs.append(f"{s}: thiếu {sec}")
        dm += 'disable-model-invocation: true' in fm; ro += 'allowed-tools:' in fm
    if dm != 8: errs.append(f"disable-model-invocation {dm}/8")
    if ro != 2: errs.append(f"allowed-tools {ro}/2")
    cmds = [p for p in d.glob('commands/*.md')]
    if len(cmds) != 10: errs.append(f"commands {len(cmds)}/10 (INDEX phải ở skills/)")
    for c in cmds:
        if '$ARGUMENTS' not in c.read_text(): errs.append(f"{c.name}: thiếu $ARGUMENTS")
    if not (d/'agents/reviewer.md').exists(): errs.append("thiếu reviewer")
    st = json.loads((d/'settings.json').read_text())
    for ev in ['SessionStart','PreToolUse','PostToolUse','Stop','PreCompact']:
        if ev not in st['hooks']: errs.append(f"thiếu hook {ev}")
    if len(st.get('permissions',{}).get('deny',[])) < 6: errs.append("deny <6")
    return errs
def fset(b):
    d = pathlib.Path(b)
    return {str(p.relative_to(d)): hashlib.md5(p.read_bytes()).hexdigest()
            for p in d.rglob('*') if p.is_file() and p.name != '.fallback-generated'
            and not (str(p.relative_to(d)).startswith('rules/') and not re.match(r'rules/0[156]-', str(p.relative_to(d))))}
if __name__ == '__main__':
    dirs = sys.argv[1:] or ['.claude']; bad = 0
    for x in dirs:
        e = audit(x); print(f"{x}: {'PASS ✓' if not e else e}"); bad += bool(e)
    if len(dirs) > 1:
        base = fset(dirs[0])
        drift = [k for d2 in dirs[1:] for k in base if fset(d2).get(k) != base[k]]
        print("drift:", "0 ✓" if not drift else sorted(set(drift))); bad += bool(drift)
    sys.exit(bad)
