/* Chọn ngày đi và ngày về trên một lịch. mountDates(el, { host, from, to })
 * host có: lịch mở dạng tấm trượt trong host. Không có host: lịch nằm ngay dưới hai ô. */
const mountDates = (() => {
  const TODAY = new Date(2026, 11, 12); // ngày cố định cho bản mẫu
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const p2 = n => String(n).padStart(2, '0');
  const dmy = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
  const full = d => `${WD[d.getDay()]}, ${dmy(d)}`;
  const same = (a, b) => a && b && a.getTime() === b.getTime();
  const days = (a, b) => Math.round((b - a) / 864e5) + 1;
  const MAX = 14; // theo backend: tối đa 14 ngày, tính cả ngày đi và ngày về

  return (el, { host = null, from = null, to = null } = {}) => {
    let a = from, b = to, side = 'from', month = null, panel = null, opener = null;
    const fields = () => {
      const f = (k, t, v) => `<div><span class="dr-l">${t}</span><button type="button" class="dr-f" data-side="${k}" aria-label="${t}: ${v ? full(v) : 'chưa chọn'}" ${panel && side === k ? 'data-on' : ''}>${icon('calendar')}<span${v ? '' : ' class="ph"'}>${v ? dmy(v) : 'Chọn ngày'}</span></button></div>`;
      el.querySelector('.dr-fs').innerHTML = f('from', 'Ngày đi', a) + f('to', 'Ngày về', b);
      if (a && b) el.querySelector('.dr-e').textContent = '';
      el.dispatchEvent(new Event('dates', { bubbles: true }));
    };
    const cal = () => {
      const y = month.getFullYear(), m = month.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
      const first = y === TODAY.getFullYear() && m === TODAY.getMonth();
      const cells = Array.from({ length: n }, (_, i) => {
        const d = new Date(y, m, i + 1), s = same(d, a), e = same(d, b), mid = a && b && d > a && d < b;
        const c = [s && 's', e && 'e', mid && 'mid', same(d, TODAY) && 'today', s && b && !e && 'open'].filter(Boolean).join(' ');
        const say = full(d) + (s ? ', ngày đi' : '') + (e ? ', ngày về' : '') + (same(d, TODAY) ? ', hôm nay' : '');
        return `<button type="button" class="${c}" data-d="${d.getTime()}" ${i ? '' : `style="grid-column:${lead + 1}"`} aria-label="${say}" aria-pressed="${!!(s || e)}" ${d < TODAY || side === 'to' && a && days(a, d) > MAX ? 'disabled' : ''}><span>${i + 1}</span></button>`;
      }).join('');
      const sum = a && b ? `<b>${days(a, b)} ngày</b>${host ? '' : ` ${full(a)} đến ${full(b)}`}` : a ? 'Chọn ngày về' : 'Chọn ngày đi';
      const seg = (k, t, v) => `<button type="button" data-seg="${k}" aria-pressed="${side === k}"><span>${t}</span><b>${v ? full(v) : 'Chọn ngày'}</b></button>`;
      panel.querySelector('.dr-c').innerHTML = `${host ? `<div class="dr-t">${seg('from', 'Ngày đi', a)}${seg('to', 'Ngày về', b)}</div>` : ''}<div class="dr-h"><button type="button" data-m="-1" aria-label="Tháng trước" ${first ? 'disabled' : ''}>${icon('arrowRight', 'b', 'flip')}</button><b aria-live="polite">Tháng ${m + 1}, ${y}</b><button type="button" data-m="1" aria-label="Tháng sau">${icon('arrowRight', 'b')}</button></div><div class="dr-w" aria-hidden="true">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span>${x}</span>`).join('')}</div><div class="dr-d">${cells}</div><p class="dr-s" aria-live="polite">${sum}${side === 'to' ? '<br>Chuyến đi tối đa 14 ngày.' : ''}</p>${host ? `<button type="button" class="dr-ok" data-ok ${a && b ? '' : 'disabled'}>Xong</button>` : ''}`;
    };
    const close = () => { if (!host || !panel) return; const old = panel; panel = null; fields(); old.classList.add('out'); setTimeout(() => old.remove(), matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200); el.querySelector(`[data-side="${opener}"]`).focus({ preventScroll: true }); };
    const pick = d => {
      if (side === 'to' && a && d >= a) b = d;
      else { a = d; if (b && (b < a || days(a, b) > MAX) || side === 'to') b = null; side = 'to'; }
    };
    const onPanel = e => {
      if (e.target === panel) return close();
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.m) { month = new Date(month.getFullYear(), month.getMonth() + +t.dataset.m, 1); cal(); const k = panel.querySelector(`[data-m="${t.dataset.m}"]`); if (!k.disabled) k.focus(); return; }
      if (t.dataset.d) { pick(new Date(+t.dataset.d)); fields(); cal(); panel.querySelector(`[data-d="${t.dataset.d}"]`).focus({ preventScroll: true }); return; }
      if (t.dataset.seg) { if (t.dataset.seg === 'to' && !a) return; side = t.dataset.seg; const at = side === 'to' ? b || a : a; if (at) month = new Date(at.getFullYear(), at.getMonth(), 1); fields(); cal(); panel.querySelector(`[data-seg="${side}"]`).focus(); return; }
      if ('ok' in t.dataset) close();
    };
    const open = k => {
      side = k === 'to' && a ? 'to' : 'from'; opener = k;
      const at = (side === 'to' && b) || a || TODAY; month = new Date(at.getFullYear(), at.getMonth(), 1);
      if (!panel) {
        panel = document.createElement('div'); panel.className = host ? 'dr-sheet' : 'dr-in';
        panel.innerHTML = `<div class="dr-c" ${host ? 'role="dialog" aria-modal="true" aria-label="Chọn ngày đi và ngày về"' : ''}></div>`;
        (host || el).append(panel); panel.addEventListener('click', onPanel);
        if (host) panel.addEventListener('keydown', e => {
          if (e.key === 'Escape') return close();
          if (e.key !== 'Tab') return;
          const f = [...panel.querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement);
          if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
        });
      }
      el.querySelector('.dr-e').textContent = ''; fields(); cal();
      if (host) (panel.querySelector('.dr-d [aria-pressed=true]') || panel.querySelector('.dr-d button:not(:disabled)')).focus({ preventScroll: true });
    };
    el.classList.add('dr'); el.innerHTML = '<div class="dr-fs"></div><p class="dr-e" role="alert"></p>';
    el.addEventListener('click', e => { const t = e.target.closest('[data-side]'); if (t) open(t.dataset.side); });
    fields(); if (!host) open(a ? 'to' : 'from');
    return { days: () => a && b ? days(a, b) : 0, valid: () => { const ok = !!(a && b); el.querySelector('.dr-e').textContent = ok ? '' : a ? 'Chọn ngày về.' : 'Chọn ngày đi và ngày về.'; return ok; } };
  };
})();
