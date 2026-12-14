/* RD-65 Tối ưu lịch trình: chọn mục tiêu, xem trước và sau, bỏ từng thay đổi không muốn rồi mới áp dụng. Không tìm được cách tốt hơn thì nói thẳng. Nơi đã cố định, ngày đã qua và hôm nay giữ nguyên */
const GOAL65 = {
  near: ['path', 'Gần hơn', 'Đổi thứ tự và quán để bớt đi đường'],
  cheap: ['coins', 'Rẻ hơn', 'Đổi quán, chỗ ở, cách đi. Giữ nơi tham quan'],
  sort: ['list-numbers', 'Sắp lại điểm dừng', 'Giữ mọi nơi, chỉ đổi thứ tự trong ngày'],
};
OVER.goal65 = () => sheet63('Bạn muốn lịch thế nào?', '', `<div class="go65">${Object.entries(GOAL65).map(([k, [ic, n, p]]) => `<button type="button" ${a('run65', k)}><i>${I(ic)}</i><span><b>${n}</b>${p}</span>${I('caret-right')}</button>`).join('')}</div>`);

/* Quãng đường giữa hai nơi: lấy chặng đã có trong lịch; chưa có thì đo trên bản đồ; không có vị trí là chưa xác định */
const key65 = (x, y) => [raw58(x), raw58(y)].sort().join('|');
const seed65 = t => { const m = { ...t.km65 }, l = t.days.flat(); l.forEach(s => { const y = s.leg && l.find(x => x.id === s.leg[0]), n = y && parseFloat(s.leg[2]); if (n) m[key65(s, y)] = [s.leg[1], n]; }); return m; };
const leg65 = (S, m, x, y) => {
  if (x.leg?.[0] === y.id && parseFloat(x.leg[2])) return x.leg;
  let v = m[key65(x, y)];
  if (!v) {
    const p = pos56(S, x), q = pos56(S, y);
    if (!p || !q) return null;
    const w = way56(base56(S), p, q), n = Math.max(.2, w.slice(1).reduce((s, c, i) => s + Math.hypot(c[0] - w[i][0], c[1] - w[i][1]), 0) * .0035);
    v = [n <= 1 ? 0 : 1, n];
  }
  return [y.id, v[0], `${v[1].toFixed(1)} km`];
};
const PARK65 = { 1: 5000, 2: 20000 };
/* Phút và tiền đi lại của một ngày; thiếu một chặng thì cả ngày là chưa đủ dữ liệu */
const day65 = (S, m, day) => day.slice(1).reduce((r, y, i) => {
  const l = r && leg65(S, m, day[i], y), t = l && mins56(l), f = l && fee58(l);
  return t && f != null ? { legs: [...r.legs, l], min: r.min + t, fee: r.fee + f + (PARK65[l[1]] || 0) } : null;
}, { legs: [], min: 0, fee: 0 });
const copy65 = day => Object.assign(day.map(s => ({ ...s })), { moves: day.moves });
const fill65 = (day, r) => { day.forEach((s, i) => { if (r.legs[i]) s.leg = r.legs[i]; }); return day; };
const bad65 = day => day.flatMap(s => warn(s, day)).filter(w => !w.startsWith('Chưa')).length;
/* Một quán không xếp hai bữa trong cùng ngày */
const used65 = (day, x, o) => day.some(s => s !== x && raw58(s) === x.opts[o][0]);
/* Đổi quán thì hai chặng nối với quán cũ không còn đúng */
const eat65 = (day, i, o) => { const n = copy65(day); n[i].o = o; n[i].leg = null; if (n[i - 1]) n[i - 1].leg = null; return n; };
/* Đổi chỗ từng cặp, đổi quán, giữ lại cách tốt nhất tới khi không bớt được nữa. Không sinh thêm trùng giờ hay ngoài giờ mở cửa */
const best65 = (S, m, day, by, eats) => {
  const score = r => r[by] + r[by === 'min' ? 'fee' : 'min'] / 1e7, lim = bad65(day), free = s => !s.pin && !s.opts;
  let cur = copy65(day), at = day65(S, m, cur);
  for (let go = true; go;) {
    go = false; let top = null;
    const look = n => { const r = day65(S, m, n); if (r && r[by] < at[by] && bad65(n) <= lim && (!top || score(r) < score(top.r))) top = { n, r }; };
    cur.forEach((x, i) => {
      if (free(x)) cur.forEach((y, k) => { if (k > i && free(y)) { const n = copy65(cur); n[i] = { ...y, t: x.t }; n[k] = { ...x, t: y.t }; look(n); } });
      if (eats && x.opts && !x.pin && !x.mine) x.opts.forEach((_, o) => { if (o !== x.o && !used65(cur, x, o)) look(eat65(cur, i, o)); });
    });
    if (top) { cur = top.n; at = top.r; go = true; }
  }
  return { day: fill65(cur, at), r: at };
};

/* Mỗi thay đổi: d là ngày, do(bản) sửa bản sao của lịch trình. Áp dụng theo đúng thứ tự trong danh sách */
const make65 = (S, g, by) => {
  const t = trip(S), m = seed65(t), now = today11(job(S)), l = [], skip = [];
  t.days.forEach((day, d) => {
    if (d <= now || !day.length) return;
    if (g === 'cheap') {
      const i = day.findIndex(s => s.opts), e = day[i], o = e ? e.opts.reduce((b, x, k) => x[1] < e.opts[b][1] && !used65(day, e, k) ? k : b, e.o) : 0;
      if (e && !e.pin && o !== e.o) l.push({ d, ic: 'fork-knife', h: `Quán ăn ngày ${d + 1}`, from: e.opts[e.o][0], to: e.opts[o][0], do: x => { const n = eat65(x.days[d], i, o), q = day65(S, m, n), z = copy65(x.days[d]); z[i].o = o; x.days[d] = q ? fill65(n, q) : z; } });
      /* Chỉ đổi cách đi ở chặng đã có trong lịch: từ 1 km trở xuống thì đi bộ, xa hơn thì xe máy */
      const k = s => parseFloat(s.leg[2]) <= 1 ? 0 : 1, c = day.filter((s, i) => s.leg && day[i + 1]?.id === s.leg[0] && parseFloat(s.leg[2]) && [1, 2, 7].includes(s.leg[1]) && s.leg[1] !== k(s)), names = f => [...new Set(c.map(f))].map(k => LEG[k][1]).join(', ');
      if (c.length) l.push({ d, ic: LEG[k(c[0])][0], h: `Đi lại ngày ${d + 1}`, from: names(s => s.leg[1]), to: names(k), do: x => { const n = copy65(x.days[d]); n.forEach(s => { if (s.leg && c.some(y => y.id === s.id)) s.leg = [s.leg[0], k(s), s.leg[2]]; }); x.days[d] = n; } });
      return;
    }
    if (day.length < 2) return;
    if (day.moves?.length) return skip.push([d, 'có chuyến đi lại đã đặt giờ']);
    const r = day65(S, m, day);
    if (!r) return skip.push([d, 'chưa đủ dữ liệu đường đi']);
    const b = best65(S, m, day, by, g === 'near');
    if (b.r[by] < r[by]) l.push({ d, was: r, r: b.r, old: day, day: b.day, do: x => { x.days[d] = b.day; } });
  });
  if (g === 'cheap' && t.days.length > 1 && now < 0) {
    const { opts, o } = t.bed, k = opts.reduce((b, x, i) => x[1] < opts[b][1] ? i : b, o);
    if (k !== o) l.unshift({ d: -1, ic: 'bed', h: 'Chỗ ở', from: opts[o][0], to: opts[k][0], do: x => { x.bed = { ...x.bed, o: k }; } });
  }
  /* Rẻ hơn: thay đổi nào không thật sự bớt tiền thì bỏ */
  return { l: g === 'cheap' ? l.filter(c => total(put65(t, [c])) < total(t)) : l, skip, m, past: now >= t.days.length - 1 };
};
const put65 = (t, l) => { const x = { ...t, days: [...t.days] }; l.forEach(c => c.do(x)); return x; };
/* Cộng các ngày có đủ dữ liệu ở cả hai bản */
const sum65 = (S, m, t, x) => t.days.reduce((r, day, d) => { const p = day65(S, m, day), q = day65(S, m, x.days[d]); if (p && q) ['min', 'fee'].forEach(k => { r[k][0] += p[k]; r[k][1] += q[k]; }); return r; }, { min: [0, 0], fee: [0, 0] });

STATE.o65 = () => null;
const word65 = { min: ['Thời gian trên đường', v => v ? long(v) : '0 phút'], fee: ['Tiền đi lại', money], all: ['Chi phí ước tính', money] };
const side65 = (k, [p, q]) => `<p>${word65[k][0]} ${q === p ? 'không đổi' : `${q < p ? 'giảm' : 'tăng'} ${word65[k][1](Math.abs(q - p))}`}</p>`;
/* Một ngày theo thứ tự mới; nơi nào đổi thì ghi giờ cũ hoặc quán cũ */
const list65 = c => `<ol>${c.day.map((s, i) => { const o = c.old.find(x => x.id === s.id), sw = o.o !== s.o, mv = o.t !== s.t; return `<li class="${sw || mv ? 'new' : ''}"><em>${i + 1}</em><span><b>${nameOf(s)}</b>${mv ? `<small>Trước ở ${clock(o.t)}</small>` : sw ? `<small>Thay ${nameOf(o)}</small>` : ''}</span><time>${clock(s.t)}</time></li>`; }).join('')}</ol>`;
const none65 = (S, o) => {
  const no = o.skip.length && !o.past, h = o.past ? 'Không còn ngày nào để tối ưu' : no ? 'Chưa đủ dữ liệu để so sánh' : { near: 'Chưa tìm được cách đi gần hơn', cheap: 'Chưa tìm được cách rẻ hơn', sort: 'Chưa tìm được thứ tự tốt hơn' }[o.g];
  return `<div class="state">${mascot(no ? 'think' : 'hi', 'still')}<b>${h}</b><p>${no ? `${o.skip.map(([d, w]) => `Ngày ${d + 1} ${w}`).join('. ')}. ` : ''}Lịch trình của bạn giữ nguyên.</p></div>`;
};
SCREEN.opt65 = S => {
  const o = S.o65, t = trip(S), top = `<header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>${GOAL65[o.g][1]}</h1></header>`;
  if (o.wait) return `<div class="c64 o65">${top}<div class="scroll"><div class="state" role="status">${mascot('think')}<b>AI đang so các cách đi</b><p>Lịch trình chỉ đổi khi bạn áp dụng.</p></div></div><footer class="ft31"><button type="button" class="btn text block" ${a('back')}>Huỷ</button></footer></div>`;
  const on = o.l.filter((_, i) => !o.off.has(i)), x = put65(t, on), s = sum65(S, o.m, t, x), cost = [total(t), total(x)], k = o.g === 'cheap' ? 'all' : o.by, [p, q] = k === 'all' ? cost : s[k], [lab, f] = word65[k], better = q < p, b = t.j.money;
  const tabs = o.g === 'sort' ? `<div class="sg31" role="tablist">${[['min', 'Ít thời gian'], ['fee', 'Ít tiền đi lại']].map(([n, h]) => `<button type="button" role="tab" aria-selected="${n === o.by}" ${a('by65', n)}>${h}</button>`).join('')}</div>` : '';
  let left = cost[0]; const run = [];
  const card = (c, i) => {
    const yes = !o.off.has(i), hd = (h, sub) => `<button type="button" class="tg65" role="switch" aria-checked="${yes}" ${a('tog65', i)}>${c.ic ? `<i>${I(c.ic)}</i>` : ''}<span><b>${h}</b>${sub}</span><u>${yes ? I('check') : ''}</u></button>`;
    let body;
    if (c.day) body = hd(dayName(S, c.d), `${f(c.was[o.by])} còn ${f(c.r[o.by])}`) + list65(c);
    else { const v = yes ? total(put65(t, [...run, c])) : left; if (yes) run.push(c); body = hd(c.h, `<s>${c.from}</s><em>${c.to}</em>${yes ? `<small>Bớt ${money(left - v)}</small>` : ''}`); left = v; }
    return `<article class="ch65 ${yes ? '' : 'off'}">${body}</article>`;
  };
  return `<div class="c64 o65">${top}${tabs}<div class="scroll" data-k="o65">${!o.l.length ? none65(S, o) : `<section class="sum65" aria-live="polite"><p>${lab}</p><strong class="${better ? '' : 'no'}">${better ? `Bớt ${f(p - q)}` : 'Không đổi'}</strong>
${[['Hiện tại', p, ''], ['Sau khi đổi', q, 'new']].map(([n, v, c]) => `<div class="br65 ${c}"><span>${n}<b>${f(v)}</b></span><i style="width:${(v / Math.max(p, q) * 100).toFixed(1)}%"></i></div>`).join('')}
${on.length ? (k === 'all' ? '' : side65('all', cost)) + (k === 'min' ? '' : side65('min', s.min)) : ''}${k === 'all' && b ? `<p class="${q > b ? 'over' : ''}">${q > b ? `Vẫn vượt ngân sách ${money(q - b)}` : 'Trong ngân sách'}</p>` : ''}</section>
${o.l.map(card).join('')}
<p class="nt65">${o.g === 'cheap' ? 'Ngày đi và các nơi tham quan giữ nguyên. ' : ''}${o.skip.map(([d, w]) => `${dayName(S, d)} ${w} nên giữ nguyên. `).join('')}Số liệu là ước tính.</p>`}</div>
<footer class="ft31">${o.l.length ? `<button type="button" class="btn primary block" ${better ? '' : 'disabled'} ${a('use65')}>Áp dụng</button>` : `<button type="button" class="btn tonal block" ${a('goal65')}>Chọn mục tiêu khác</button>`}</footer></div>`;
};
const calc65 = S => { const o = S.o65; Object.assign(o, make65(S, o.g, o.by), { wait: false, off: new Set() }); };
Object.assign(ACT, {
  goal65(app) { app.open('goal65'); },
  run65(app, g) {
    const { S } = app, o = S.o65 = { g, by: 'min', wait: true };
    app.close(); if (app.top().n !== 'opt65') app.stack.push({ n: 'opt65' }); app.draw();
    if (!app.quiet) setTimeout(() => { if (S.o65 === o && o.wait && app.top().n === 'opt65') { calc65(S); app.draw(); } }, 1600);
  },
  by65(app, by) { app.S.o65.by = by; calc65(app.S); app.draw(); },
  tog65(app, i) { flip(app.S.o65.off, i); app.draw(); },
  use65(app) {
    const { S } = app, o = S.o65, j = job(S), old = j.cur, on = o.l.filter((_, i) => !o.off.has(i));
    j.cur = Object.assign(put65(old, on), { km65: o.m });
    S.day = Math.max(0, on[0].d); app.stack = [{ n: 'home' }, { n: 'itinerary' }]; app.draw();
    app.toast(`Đã đổi lịch: ${GOAL65[o.g][1].toLowerCase()}`, () => { j.cur = old; });
  },
});
const on65 = (g, f, h) => app => { kept63(app); list63(app.S)[0].pin = false; f?.(trip(app.S)); app.draw(); ACT.run65(app, g); calc65(app.S); app.draw(); h?.(app); };
/* Lịch mẫu cho mục tiêu rẻ hơn: đang chọn chỗ ở và quán giá cao hơn, có chặng đi taxi */
const rich65 = t => { t.bed.o = 1; t.days[0].find(s => s.opts).o = 1; t.days[1][0].leg[1] = 7; };
MAN.push(['65', 'Tối ưu lịch trình', 'home', [
  ['', 'Chọn mục tiêu', app => { kept63(app); ACT.goal65(app); }],
  ['b', 'Đang tính', app => { kept63(app); ACT.run65(app, 'near'); }],
  ['c', 'Gần hơn', on65('near')],
  ['d', 'Rẻ hơn', on65('cheap', rich65)],
  ['e', 'Bỏ một thay đổi', on65('cheap', rich65, app => ACT.tog65(app, 0))],
  ['f', 'Sắp lại điểm dừng', on65('sort')],
  ['g', 'Không tìm được cách tốt hơn', on65('sort', t => t.days.flat().forEach(s => { s.pin = true; }))],
  ['h', 'Đã áp dụng', on65('near', null, app => tap(app, '[data-a*=use65]'))],
]]);
