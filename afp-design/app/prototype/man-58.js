/* RD-58 Di chuyển giữa hai nơi: xem một chặng, đổi phương tiện, và thêm chuyến đi lại có giờ đi, giờ tới. Bố cục theo OnDetour; thêm thời gian, quãng đường, chi phí, hai nhóm phương tiện và cảnh báo trễ của travel-connect */
const HUB = { 'Hội An': ['Sân bay Đà Nẵng', 'Ga Đà Nẵng', 'Bến xe Đà Nẵng', 'Bến tàu Cửa Đại'], 'Vũng Tàu': ['Bến xe Vũng Tàu', 'Bến tàu Cầu Đá', 'Sân bay Tân Sơn Nhất'] };
const CITYGO = [0, 1, 7, 2], FARGO = [3, 4, 5, 6];
const moves58 = day => day.moves ??= [];
const raw58 = s => s.opts ? s.opts[s.o][0] : s.name;
/* t2 tính tiếp từ ngày đi, nên quá 1440 phút là tới nơi vào hôm sau */
const warn58 = (m, day) => day.filter(s => clash(s, { t: m.t, len: m.t2 - m.t })).map(s => `Trùng giờ với ${nameOf(s)}`);
const move58 = (m, day) => `<div class="mv58"><div class="ax63"><time>${clock(m.t)}</time></div><button type="button" class="st63" ${a('edit58', m.id)}><i>${I(LEG[m.k][0])}</i><span><b>${esc(m.from)}</b><b>${I('arrow-right')}${esc(m.to)}</b><small>${LEG[m.k][1]} · tới ${clock(m.t2 % 1440)}${m.t2 >= 2880 ? ` sau ${Math.floor(m.t2 / 1440)} ngày` : m.t2 >= 1440 ? ' hôm sau' : ''}</small>${warnBox(warn58(m, day))}</span></button></div>`;
/* Chuyến đi lại nằm trước nơi bắt đầu sau nó; còn lại nằm cuối ngày */
const before58 = (day, s) => moves58(day).filter(m => day.find(x => x.t >= m.t) === s).map(m => move58(m, day)).join('');
const after58 = day => { const l = moves58(day).filter(m => !day.some(x => x.t >= m.t)); return l.length ? `<div class="mvs58">${l.map(m => move58(m, day)).join('')}</div>` : ''; };

/* Một chặng giữa hai nơi liền nhau */
OVER.leg58 = (S, id) => {
  const day = list63(S), i = day.findIndex(s => s.id === id), s = day[i], n = day[i + 1], l = s.leg?.[0] === n.id ? s.leg : null, km = parseFloat(l?.[2]), m = l && mins56(l), late = m ? s.t + s.len + m - n.t : 0, no = 'chưa xác định';
  const row = k => { const t = mins56([0, k, l?.[2]]); return `<button type="button" aria-pressed="${l?.[1] === k}" ${a('veh58', id, k)}><i>${I(LEG[k][0])}</i><b>${LEG[k][1]}</b><span>${t ? long(t) : no}</span></button>`; };
  return `<section class="osheet l58" role="dialog" aria-label="Di chuyển"><div class="sh"><b>Di chuyển</b>${ib('x', 'Đóng', a('close'))}</div><div class="in63" data-k="l58">
<ol class="ft58"><li><b>${nameOf(s)}</b>Xong lúc ${clock(s.t + s.len)}</li><li><b>${nameOf(n)}</b>Bắt đầu ${clock(n.t)}</li></ol>
${late > 0 ? `<div class="ws63" role="status">${warnBox([`Tới nơi lúc ${clock(s.t + s.len + m)}, trễ ${long(late)}`])}</div>` : ''}
<dl class="fx58"><div><dt>Thời gian</dt><dd>${m ? long(m) : no}</dd></div><div><dt>Quãng đường</dt><dd>${km ? l[2] : no}</dd></div><div><dt>Chi phí</dt><dd>${fee58(l) == null ? no : fee58(l) ? money(fee58(l)) : 'Miễn phí'}</dd></div></dl>
${m ? '<p class="es58">Ước tính theo dữ liệu bản đồ</p>' : ''}
<h3>Trong thành phố</h3><div class="vh58">${CITYGO.map(row).join('')}</div>
<h3>Đi xa</h3><div class="vh58">${FARGO.map(row).join('')}</div></div>
<footer><button type="button" class="btn tonal" ${a('plan58', id)}>Đặt giờ đi</button><button type="button" class="btn primary" ${a('map57')}>${I('navigation-arrow')}Chỉ đường</button></footer></section>`;
};

/* Thêm hoặc sửa một chuyến đi lại */
OVER.move58 = S => {
  const { m, d, old } = S.mv, bad = m.t2 <= m.t, w = bad ? ['Giờ tới phải sau giờ đi'] : warn58(m, trip(S).days[d]);
  const end = (k, ic, h, v, p) => `<button type="button" class="pr18" ${a('pick58', k)}><i>${I(ic)}</i><span>${h}<b class="${v ? '' : 'no'}">${v ? esc(v) : p}</b></span>${I('caret-right')}</button>`;
  const when = (k, h, t) => `<button type="button" class="pr18" ${a('when58', k)}><i>${I('clock')}</i><span>${h}<b>${clock(t % 1440)}</b></span><em>Ngày ${d + 1 + Math.floor(t / 1440)}</em>${I('caret-right')}</button>`;
  return `<section class="osheet a18 m58" role="dialog" aria-label="${old ? 'Sửa di chuyển' : 'Thêm di chuyển'}"><div class="sh"><b>${old ? 'Sửa di chuyển' : 'Thêm di chuyển'}</b>${old ? ib('trash', 'Xoá chuyến đi lại này', a('del58')) : ''}${ib('x', 'Đóng', a('close'))}</div><div class="rs18" data-k="m58">
${end('from', 'crosshair', 'Đi từ', m.from, 'Chọn điểm xuất phát')}${end('to', 'map-pin', 'Đến', m.to, 'Chọn điểm đến')}
<h3>Phương tiện</h3><div class="opt" data-k="vk58">${[...CITYGO, ...FARGO].map(k => `<button type="button" class="chip" aria-pressed="${k === m.k}" ${a('mk58', k)}>${I(LEG[k][0])}${LEG[k][1]}</button>`).join('')}</div>
${when('t', 'Khởi hành', m.t)}${when('t2', 'Tới nơi', m.t2)}${w.length ? `<div class="ws63" role="status">${warnBox(w)}</div>` : ''}
<textarea class="nt58" rows="2" maxlength="200" aria-label="Ghi chú" placeholder="Ghi chú: số xe, số ghế…">${esc(m.note)}</textarea></div>
<footer><button type="button" class="btn primary block" ${m.from && m.to && !bad ? '' : 'disabled'} ${a('save58')}>Lưu lại</button></footer></section>`;
};
/* Chọn điểm đầu hoặc cuối: nơi trong lịch, bến xe, nhà ga, sân bay, hoặc tên tự gõ */
const spots58 = S => {
  const t = trip(S), { m, d, pick } = S.mv, other = m[pick === 'from' ? 'to' : 'from'], seen = new Set([other]), q = bare18(S.mv.q), hit = l => l.filter(n => n && !seen.has(n) && seen.add(n) && bare18(n).includes(q));
  return [['Trong ngày ' + (d + 1), hit([...t.days[d].map(raw58), t.bed.opts[t.bed.o][0]])], ['Bến xe, nhà ga, sân bay', hit(HUB[city18(S)] || ['Sân bay', 'Nhà ga', 'Bến xe'])], ['Các ngày khác', hit(t.days.flat().map(raw58))]].filter(([, l]) => l.length);
};
const res58 = S => {
  const q = S.mv.q.trim(), g = spots58(S), all = g.flatMap(x => x[1]); let i = 0;
  return `${q && !all.some(n => bare18(n) === bare18(q)) ? `<button type="button" class="rw58" ${a('own58')}><i>${I('plus')}</i><span><b>Dùng “${esc(q)}”</b></span></button>` : ''}${g.map(([h, l]) => `<h3>${h}</h3>${l.map(n => `<button type="button" class="rw58" ${a('set58', i++)}><i>${I(/^sân bay/i.test(n) ? 'airplane' : /^(nhà )?ga\b/i.test(n) ? 'train' : /^bến tàu/i.test(n) ? 'boat' : /^bến xe/i.test(n) ? 'bus' : 'map-pin')}</i><span><b>${esc(n)}</b>${ADDR[n] ? `<small>${full(ADDR[n])}</small>` : ''}</span></button>`).join('')}`).join('')}`;
};
OVER.pick58 = S => `<section class="osheet a18" role="dialog" aria-label="${S.mv.pick === 'from' ? 'Đi từ' : 'Đến'}"><div class="sh"><b>${S.mv.pick === 'from' ? 'Đi từ đâu?' : 'Đến đâu?'}</b>${ib('x', 'Quay lại', a('back58'))}</div>
<label class="se18">${I('magnifying-glass')}<input class="q58" type="text" maxlength="60" aria-label="Tìm hoặc gõ tên nơi" placeholder="Tìm hoặc gõ tên nơi" value="${esc(S.mv.q)}"></label><div class="rs18 ps58" data-k="p58">${res58(S)}</div></section>`;
/* Giờ kèm ngày, vì xe đêm và tàu đêm tới nơi vào hôm sau */
OVER.when58 = S => {
  const { m, d, when, day, v } = S.mv, n = trip(S).days.length, from = when === 't' ? 0 : d;
  S.ed = { s: { t: v } };
  return OVER.time63(S, ['ok58', 'back58']).replaceAll('Chọn giờ hoạt động', when === 't' ? 'Khởi hành' : 'Tới nơi').replace('<div class="ws2">', `${n > 1 ? `<div class="pd63">${Array.from({ length: Math.max(n, day + 1) - from }, (_, i) => `<button type="button" aria-pressed="${i + from === day}" aria-label="Ngày ${i + from + 1}" ${a('wd58', i + from)}>Ngày<b>${i + from + 1}</b></button>`).join('')}</div>` : ''}<div class="ws2">`);
};
for (const n of ['itinerary', 'detail', 'stop']) {
  const f = SCREEN[n].input;
  SCREEN[n].input = (app, e) => {
    f(app, e);
    if (e.matches('.q58')) { app.S.mv.q = e.value; app.el.querySelector('.ps58').innerHTML = res58(app.S); }
    if (e.matches('.nt58')) app.S.mv.m.note = e.value;
  };
}
/* Phương tiện đang chọn luôn thấy trọn trong hàng */
const show58 = app => { const r = app.el.querySelector('[data-k=vk58]'), x = r.querySelector('[aria-pressed=true]'), l = x.offsetLeft - r.offsetLeft; if (l < r.scrollLeft || l + x.offsetWidth > r.scrollLeft + 340) r.scrollLeft = l - 20; };
/* Vẽ lại tấm đang mở tại chỗ, giữ chỗ cuộn */
const still58 = (app, n, p) => {
  const at = Object.fromEntries([...app.el.querySelectorAll('.lov [data-k]')].map(e => [e.dataset.k, [e.scrollLeft, e.scrollTop]]));
  app.open(n, p); app.el.querySelector('.lov section').style.animation = 'none';
  app.el.querySelectorAll('.lov [data-k]').forEach(e => { if (at[e.dataset.k]) [e.scrollLeft, e.scrollTop] = at[e.dataset.k]; });
  if (n === 'move58') show58(app);
};
const done58 = (app, n) => { app.S.mv.m[app.S.mv.pick] = n; still58(app, 'move58'); };
const new58 = (app, m) => { app.S.mv = { d: app.S.day, q: '', m: { id: ++uid, from: '', to: '', k: 2, note: '', ...m } }; app.close(); app.open('move58'); show58(app); };
Object.assign(ACT, {
  see58(app, id) { app.open('leg58', id); },
  veh58(app, id, k) { const l = list63(app.S), i = l.findIndex(s => s.id === id), s = l[i], n = l[i + 1]; s.leg = [n.id, k, s.leg?.[0] === n.id ? s.leg[2] : 'chưa xác định']; app.draw(); still58(app, 'leg58', id); },
  plan58(app, id) { const l = list63(app.S), i = l.findIndex(s => s.id === id), s = l[i], g = s.leg?.[0] === l[i + 1].id ? s.leg : null, t = s.t + s.len; new58(app, { from: raw58(s), to: raw58(l[i + 1]), k: g?.[1] ?? 2, t, t2: t + (g && mins56(g) || 60) }); },
  add58(app) { const z = list63(app.S).at(-1), t = z ? Math.min(z.t + z.len, 1320) : 480; new58(app, { t, t2: t + 60 }); },
  edit58(app, id) { const { S } = app, m = moves58(list63(S)).find(x => x.id === id); S.mv = { d: S.day, q: '', old: m, m: { ...m } }; app.open('move58'); show58(app); },
  mk58(app, k) { app.S.mv.m.k = k; still58(app, 'move58'); },
  pick58(app, k) { Object.assign(app.S.mv, { pick: k, q: '' }); still58(app, 'pick58'); },
  set58(app, i) { done58(app, spots58(app.S).flatMap(x => x[1])[i]); },
  own58(app) { done58(app, app.S.mv.q.trim()); },
  back58(app) { still58(app, 'move58'); },
  when58(app, k) { const { mv } = app.S, t = mv.m[k]; Object.assign(mv, { when: k, day: mv.d + Math.floor(t / 1440), v: t % 1440 }); app.open('when58'); wheel63(app); },
  wd58(app, i) { Object.assign(app.S.mv, { day: i, v: read63(app) }); still58(app, 'when58'); wheel63(app); },
  /* Dời giờ đi thì giờ tới dời theo; sửa giờ tới thì giờ đi đứng yên */
  ok58(app) { const { mv } = app.S, v = read63(app), { m } = mv; if (mv.when === 't') { m.t2 += v - m.t; m.t = v; mv.d = mv.day; } else m.t2 = v + (mv.day - mv.d) * 1440; still58(app, 'move58'); },
  save58(app) {
    const { S } = app, { m, d, old } = S.mv, days = trip(S).days; m.note = m.note.trim();
    if (old) { const l = moves58(list63(S)); l.splice(l.indexOf(old), 1); }
    moves58(days[d]).push(m); days[d].moves.sort((x, y) => x.t - y.t);
    S.day = d; app.close(); if (app.top().n === 'stop') app.stack.pop(); app.draw(); app.toast(old ? 'Đã lưu di chuyển' : `Đã thêm di chuyển vào ngày ${d + 1}`);
  },
  del58(app) { const { old } = app.S.mv, l = moves58(list63(app.S)), i = l.indexOf(old); l.splice(i, 1); app.close(); app.draw(); app.toast('Đã xoá di chuyển', () => l.splice(i, 0, old)); },
});
const leg1 = app => { kept63(app); tap(app, '.leg63'); tap(app, '[data-a*=see58]'); };
const add1 = app => { kept63(app); tap(app, '.fab63'); tap(app, '[data-a*=add58]'); };
const fly1 = app => { add1(app); Object.assign(app.S.mv.m, { from: 'Sân bay Đà Nẵng', to: 'Nhà vườn An Nhiên', k: 7, t: 390, t2: 450 }); still58(app, 'move58'); };
MAN.push(['58', 'Di chuyển giữa hai nơi', 'home', [
  ['', 'Một chặng', leg1],
  ['b', 'Thêm di chuyển', add1],
  ['c', 'Chọn điểm xuất phát', app => { add1(app); tap(app, '[data-a*=pick58]'); }],
  ['d', 'Đã điền đủ', fly1],
  ['e', 'Chọn giờ tới và ngày tới', app => { fly1(app); tap(app, '[data-a*=\'"t2"\']'); }],
  ['f', 'Nằm trong lịch', app => { fly1(app); tap(app, '[data-a*=save58]'); app.clear(); }],
]]);
