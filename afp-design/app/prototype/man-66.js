/* RD-66 Hôm nay trên đường đi: nơi kế tiếp, giờ nên đi, cảnh báo trễ từ 15 phút, thời tiết theo giờ, cách đổi khi mưa từ 60%, nơi gần theo thời gian đi. OnDetour không có màn này. Mọi gợi ý chỉ đổi lịch khi người dùng bấm chọn */
/* t là phút trong ngày; loc là đã cho dùng vị trí; min là số phút đi đo từ chỗ đang đứng, chưa đo thì lấy theo chặng trong lịch; v là phương tiện */
STATE.now = () => ({ t: 570, loc: 0, bg: 0, min: null, v: 1, done: new Set(), keep: new Set() });
/* Dự báo minh hoạ từ 6 giờ tới 21 giờ: nhiệt độ và xác suất mưa; dòng đầu là hôm nay */
const FC66 = { 'Đà Nẵng': { at: 'Hải Châu', days: [
  [[24, 5], [25, 5], [26, 5], [27, 5], [28, 10], [29, 10], [30, 20], [30, 30], [29, 70], [28, 70], [27, 40], [27, 20], [26, 10], [26, 5], [25, 5], [25, 5]],
  [[23, 70], [23, 80], [23, 80], [24, 80], [25, 60], [26, 40], [27, 20], [28, 10], [29, 5], [29, 5], [28, 5], [27, 5], [26, 5], [25, 5], [25, 5], [24, 5]],
] } };
const IN66 = { 'Đà Nẵng': [['Bảo tàng Mỹ thuật Đà Nẵng', '78 Lê Duẩn, Hải Châu, Đà Nẵng', [480, 1020], 90]] };
Object.values(IN66).flat().forEach(([n, ad]) => { ADDR[n] = ad; });
const OUT66 = /biển|bãi|bán đảo|ngũ hành sơn|núi|thác|hồ |cầu|đồi|làng|phố cổ|mũi |suối|đảo/i;
const PH66 = p => p >= 60 ? 'cloud-rain' : p >= 30 ? 'cloud' : p >= 10 ? 'cloud-sun' : 'sun';
const town66 = j => where(j.q)?.[0];
/* Xác suất mưa cao nhất trong khung giờ; không có dự báo thì là null */
const wet66 = (j, d, t, len) => { const f = FC66[town66(j)]?.days[d - today11(j)]; return f ? Math.max(...f.filter((_, i) => (i + 6) * 60 < t + len && (i + 7) * 60 > t).map(x => x[1]), 0) : null; };
const part66 = (t, off) => `${t < 660 ? 'Sáng' : t < 840 ? 'Trưa' : t < 1080 ? 'Chiều' : 'Tối'} ${off ? 'mai' : 'nay'}`;
/* Nơi ngoài trời đầu tiên sắp gặp mưa, trong hôm nay và ngày mai */
const rain66 = (S, k) => {
  const j = S.jobs[k], D = today11(j);
  for (const d of [D, D + 1]) for (const s of j.cur.days[d] || []) {
    if (s.opts || !OUT66.test(s.name) || S.now.keep.has(s.id) || d === D && (s.t <= S.now.t || S.now.done.has(s.id))) continue;
    const p = wet66(j, d, s.t, s.len); if (p >= 60) return { s, d, p, when: part66(s.t, d - D) };
  }
  return null;
};
const go66 = (S, k) => {
  const j = S.jobs[k], l = j.cur.days[today11(j)], i = l.findIndex(s => s.t > S.now.t && !S.now.done.has(s.id)), s = l[i];
  if (!s) return { l, i: l.length };
  const g = l[i - 1]?.leg, leg = g?.[0] === s.id ? g : null, min = (S.now.loc && S.now.min) || (leg && mins56(leg)) || 0, at = S.now.t + min, late = S.now.loc && min ? at - s.t : 0;
  return { l, i, s, leg, min, at, late: late >= 15 ? late : 0, from: S.now.loc ? 'chỗ bạn' : l[i - 1] && nameOf(l[i - 1]) };
};
const ceil66 = t => Math.ceil(t / 5) * 5;
/* Nơi gần: xếp theo số phút đi bằng phương tiện đang chọn, không theo bán kính */
const near66 = S => {
  const j = job(S), had = new Set(j.cur.days.flat().map(nameOf)), seen = new Set();
  return POSTS.filter(p => { const n = p.place && name06(p.place); return n && p.ad.includes(town66(j)) && !/Hội An/.test(p.ad) && p.km && !had.has(n) && !seen.has(n) && seen.add(n); }).map(p => ({ p, n: name06(p.place), m: mins56([0, S.now.v, `${p.km} km`]) })).sort((x, y) => x.m - y.m);
};
const next66 = (S, g) => {
  const { s, min, late, at, leg, from } = g, n = nameOf(s), im = im13(raw58(s)), wait = s.t - S.now.t, v = S.now.min ? 2 : leg?.[1] ?? 1;
  return `<article class="nx66 ${late ? 'late' : ''}">${im ? `<i ${IMG(im)}></i>` : ''}<div>
<p>${late ? `${I('warning-circle', 1)}Có thể trễ ${long(late)}` : `Tiếp theo, còn ${long(wait)}`}</p>
<button type="button" class="pl66" ${a('stop05', S.job, s.id)}><strong>${clock(s.t)}</strong><b>${n}</b>${ADDR[n] || 'Địa chỉ chưa xác định'}</button>
<div class="ln66"><i>${I('crosshair')}</i><s></s><span>${I(LEG[v][0])}${min ? long(min) : 'chưa xác định'}</span><s></s><i>${I('map-pin', 1)}</i></div>
<p class="gt66">${late ? `Đi ngay thì tới lúc <b>${clock(at)}</b>` : min ? `Từ ${from}, nên đi lúc <b>${clock(Math.floor((s.t - min) / 5) * 5)}</b>` : 'Thời gian đi chưa xác định'}</p>
<div class="two"><button type="button" class="btn tonal" ${late ? a('fix66') : a('here66', s.id)}>${late ? 'Điều chỉnh lịch' : 'Đã tới nơi'}</button><button type="button" class="btn primary" ${a('map57')}>${I('navigation-arrow')}Chỉ đường</button></div></div></article>`;
};
const sky66 = S => {
  const f = FC66[town66(job(S))], h = Math.floor(S.now.t / 60);
  return `<h2 class="sec">Thời tiết hôm nay${f ? `<small>${f.at}, dự báo lúc ${clock(h * 60)}</small>` : ''}</h2>${f ? `<div class="rail wx66" data-k="wx66">${f.days[0].map(([c, p], i) => [i + 6, c, p]).filter(([x]) => x >= h).map(([x, c, p]) => `<div class="${p >= 60 ? 'wet' : ''}"><span>${x === h ? 'Bây giờ' : x + ' giờ'}</span>${I(x > 17 && p < 30 ? 'moon' : PH66(p), 1)}<b>${c}°C</b><small>${I('cloud-rain')}${p}%</small></div>`).join('')}</div>` : `<div class="nw66"><span>Chưa lấy được dự báo cho ${city11(job(S))}.</span><button type="button" class="btn tonal" ${a('wx66')}>Thử lại</button></div>`}`;
};
SCREEN.today = S => {
  S.cur63 = true;
  const j = job(S), D = S.day = today11(j), g = go66(S, S.job), r = rain66(S, S.job), rest = g.l.slice(g.i + 1), mai = j.cur.days[D + 1]?.[0], near = S.now.loc ? near66(S) : [];
  return `<div class="c64 d66"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Hôm nay<small>${city11(j)}, ngày ${D + 1}/${j.cur.days.length}</small></h1>${ib('calendar-blank', 'Xem cả lịch trình', a('seeJob', S.job))}</header><div class="scroll" data-k="d66">
${g.s ? next66(S, g) : `<div class="state">${mascot('happy', 'still')}<b>Hôm nay đi xong rồi</b><p>${mai ? `Mai bắt đầu lúc ${clock(mai.t)} ở ${nameOf(mai)}.` : 'Chuyến đi đã tới nơi cuối cùng.'}</p></div>`}
${S.now.loc || !g.s ? '' : `<section class="lo66"><i>${I('crosshair')}</i><div><b>Báo khi sắp trễ giờ</b><p>Ứng dụng cần vị trí của bạn để tính giờ tới nơi.</p><button type="button" class="btn tonal" ${a('loc66')}>Cho phép vị trí</button></div></section>`}
${r ? `<section class="rn66"><i>${I('cloud-rain', 1)}</i><div><b>${r.when} có thể mưa</b><p>${nameOf(r.s)} ở ngoài trời. Khả năng mưa ${r.p}% trong khoảng ${clock(r.s.t)}–${clock(r.s.t + r.s.len)}.</p><button type="button" class="btn primary" ${a('rain66')}>Xem cách đổi</button></div></section>` : ''}
${rest.length ? `<h2 class="sec">Sau đó</h2><div class="af66">${rest.map(s => `<button type="button" ${a('stop05', S.job, s.id)}><time>${clock(s.t)}</time><span><b>${nameOf(s)}</b>${way05(g.l, g.l.indexOf(s))}</span>${I('caret-right')}</button>`).join('')}</div>` : ''}
${sky66(S)}
${near.length ? `<div class="hd66"><h2 class="sec">Gần bạn<small>Nhanh nhất xếp trước</small></h2><button type="button" class="chip" aria-haspopup="dialog" aria-label="Phương tiện: ${LEG[S.now.v][1]}" ${a('by66')}>${I(LEG[S.now.v][0])}${LEG[S.now.v][1]}${I('caret-down')}</button></div><div class="rail" data-k="nr66">${near.map(({ p, n, m }) => `<article class="hot63"><button type="button" ${a('place06', n)}><i ${IMG(p.ph)}></i><b>${n}</b><span>${star(p.r, p.n)} · ${long(m)}</span><small>${full(p.ad)}</small></button>${ib('plus', `Thêm ${n} vào hôm nay`, a('hot63', n, p.ph))}</article>`).join('')}</div>` : ''}
${S.now.loc ? `<label class="switchrow sw66"><span><b>Báo trễ khi không mở ứng dụng</b>Chỉ lấy vị trí trong những ngày đi chuyến này.</span><input type="checkbox" class="switch" role="switch" ${S.now.bg ? 'checked' : ''} ${a('bg66')}></label>` : ''}</div></div>`;
};
SCREEN.today.after = app => { if (app.S.now.t !== 570) app.el.querySelector('.sys').firstChild.data = clock(app.S.now.t); };
OVER.loc66 = () => `<section class="dialog dlg py05" role="alertdialog" aria-label="Quyền vị trí">${I('crosshair')}<b>Cho phép ứng dụng dùng vị trí của thiết bị này?</b>${[['Khi dùng ứng dụng', 1], ['Chỉ lần này', 1], ['Không cho phép', 0]].map(([t, v]) => `<button type="button" class="btn tonal block" ${a('lok66', v, t)}>${t}</button>`).join('')}</section>`;
OVER.by66 = S => sheet63('Đi bằng gì?', '', rows63([0, 1, 2].map(v => [LEG[v][1], '', a('v66', v), v === S.now.v])));

/* Trễ: lùi giờ nơi này, nơi sau chỉ lùi theo khi bị đè giờ; hoặc bỏ qua để đi thẳng tới nơi sau */
const push66 = S => { const g = go66(S, S.job), out = []; let t = ceil66(g.at); g.l.slice(g.i).forEach(s => { if (s.t < t) out.push([s, t]); t = Math.max(s.t, t) + s.len; }); return out; };
const opt66 = (ic, h, p, act) => `<button type="button" ${act}><i>${I(ic)}</i><span><b>${h}</b>${p}</span>${I('caret-right')}</button>`;
OVER.fix66 = S => {
  const g = go66(S, S.job), l = push66(S), y = g.l[g.i + 1];
  return sheet63('Điều chỉnh lịch', `Tới ${nameOf(g.s)} lúc ${clock(g.at)}, trễ ${long(g.late)}`, `<div class="go65">${opt66('clock', `Lùi sang ${clock(l[0][1])}`, l.length > 1 ? l.slice(1).map(([s, t]) => `${nameOf(s)} lùi sang ${clock(t)}`).join(', ') : 'Các nơi sau giữ nguyên giờ', a('push66'))}${y ? opt66('arrow-right', `Đi thẳng tới ${nameOf(y)}`, `${nameOf(g.s)} chuyển vào dự phòng`, a('skip66')) : ''}${opt66('check', 'Giữ nguyên lịch', 'Bạn tự sắp xếp trên đường', a('close'))}</div>`);
};
/* Mưa: đổi giờ với một nơi trong nhà cùng ngày, hoặc thay bằng nơi trong nhà khác */
const dry66 = S => {
  const r = rain66(S, S.job); if (!r) return null;
  const j = job(S), l = j.cur.days[r.d], ok = (s, t, rest) => !warn({ ...s, t }, rest).some(w => !w.startsWith('Chưa'));
  const sw = l.filter(y => y !== r.s && !y.opts && !y.pin && !OUT66.test(y.name) && wet66(j, r.d, y.t, r.s.len) < 60).filter(y => { const rest = l.filter(x => x !== y && x !== r.s); return ok(r.s, y.t, [...rest, { ...y, t: r.s.t }]) && ok(y, r.s.t, [...rest, { ...r.s, t: y.t }]); });
  const inn = (IN66[town66(j)] || []).filter(([n, , o, len]) => !j.cur.days.flat().some(s => nameOf(s) === n) && r.s.t >= o[0] && r.s.t + len <= o[1]);
  return { r, l, sw, inn };
};
OVER.rain66 = S => {
  const { r, sw, inn } = dry66(S), n = nameOf(r.s);
  return sheet63(`${r.when} mưa ${r.p}%`, `${n}, ${clock(r.s.t)}–${clock(r.s.t + r.s.len)}`, `<div class="go65">${sw.map(y => opt66('arrows-left-right', `Đổi giờ với ${nameOf(y)}`, `${n} sang ${clock(y.t)}, lúc đó mưa ${wet66(job(S), r.d, y.t, r.s.len)}%. ${nameOf(y)} lên ${clock(r.s.t)}`, a('swap66', y.id))).join('')}${inn.map(([x, , o], i) => opt66('bank', `Thay bằng ${x}`, `Ở trong nhà, mở cửa ${o.map(clock).join('–')}. ${n} chuyển vào dự phòng`, a('in66', i))).join('')}${sw.length || inn.length ? '' : '<p class="no57">Chưa tìm được nơi trong nhà phù hợp.</p>'}${opt66('check', 'Giữ nguyên lịch', 'Không nhắc lại nơi này', a('keep66', r.s.id))}</div>`);
};
/* Chụp lại một ngày để hoàn tác */
const snap66 = l => { const r = [...l], c = l.map(s => ({ leg: null, ...s })); return () => { l.splice(0, l.length, ...r); r.forEach((s, i) => Object.assign(s, c[i])); }; };
const done66 = (app, t, undo) => { app.close(); app.draw(); app.toast(t, undo); };
/* Báo ngay trên lịch trình của chuyến đang đi */
const strip66 = S => { const k = S.job; if (!S.cur63 || !live11(S).includes(k) || S.day !== today11(job(S)) || job(S).off) return ''; const g = go66(S, k); return `<button type="button" class="st66" ${a('today66', k)}><i>${I('navigation-arrow', 1)}</i><span><b>Hôm nay trên đường đi</b>${g.s ? `Tiếp theo ${clock(g.s.t)} ${nameOf(g.s)}` : 'Đã đi xong'}</span>${I('caret-right')}</button>`; };
Object.assign(ACT, {
  today66(app, k) { const { S } = app; Object.assign(S, { job: k, cur63: true, day: today11(S.jobs[k]) }); if (app.stack.at(-2)?.n === 'today') app.stack.pop(); else app.stack.push({ n: 'today' }); app.draw(); },
  loc66(app) { app.open('loc66'); },
  lok66(app, v) { app.S.now.loc = v; done66(app, v ? 'Sẽ báo khi bạn có thể trễ từ 15 phút' : 'Lịch trình và chỉ đường vẫn dùng được'); },
  bg66(app) { const { now } = app.S; now.bg = !now.bg; app.draw(); app.toast(now.bg ? 'Tự tắt khi chuyến đi kết thúc' : 'Chỉ báo trễ khi bạn mở ứng dụng'); },
  here66(app, id) { const { now } = app.S, s = list63(app.S).find(x => x.id === id), was = now.min; now.done.add(id); now.min = null; done66(app, `Đã tới ${nameOf(s)}`, () => { now.done.delete(id); now.min = was; }); },
  by66(app) { app.open('by66'); },
  v66(app, v) { app.S.now.v = v; app.close(); app.draw(); app.el.querySelector('[data-k=nr66]').scrollLeft = 0; },
  wx66(app) { app.toast('Vẫn chưa có dự báo. Thử lại sau nhé'); },
  fix66(app) { app.open('fix66'); },
  push66(app) { const { S } = app, u = snap66(list63(S)), l = push66(S), n = nameOf(l[0][0]); l.forEach(([s, t]) => { s.t = t; s.mine = true; }); done66(app, `${n} lùi sang ${clock(l[0][1])}`, u); },
  skip66(app) { const { S } = app, g = go66(S, S.job), { spare } = trip(S), u = snap66(g.l), n = nameOf(g.s); if (g.l[g.i - 1]) g.l[g.i - 1].leg = null; g.l.splice(g.i, 1); spare.push(n); done66(app, `Đã bỏ qua ${n}`, () => { spare.splice(spare.lastIndexOf(n), 1); u(); }); },
  rain66(app) { app.open('rain66'); },
  keep66(app, id) { const { keep } = app.S.now; keep.add(id); done66(app, 'Giữ nguyên lịch trình', () => keep.delete(id)); },
  swap66(app, id) { const { r, l } = dry66(app.S), y = l.find(s => s.id === id), u = snap66(l); [r.s.t, y.t] = [y.t, r.s.t]; r.s.mine = y.mine = true; l.sort((x, z) => x.t - z.t).forEach(s => { s.leg = null; }); done66(app, `${nameOf(r.s)} sang ${clock(r.s.t)}`, u); },
  in66(app, i) { const { r, l, inn } = dry66(app.S), [n, , open, len] = inn[i], { spare } = trip(app.S), u = snap66(l), at = l.indexOf(r.s); l.splice(at, 1, { id: ++uid, kind: 'spot', name: n, t: r.s.t, len, open, type: 3, mine: true }); if (l[at - 1]) l[at - 1].leg = null; spare.push(raw58(r.s)); done66(app, `Đã thay bằng ${n}`, () => { spare.pop(); u(); }); },
});
const on66 = (f, loc = 1) => app => { app.S.now.loc = loc; ACT.today66(app, 'dn'); f?.(app); };
const late66 = f => on66(app => { Object.assign(app.S.now, { t: 680, min: 30 }); app.draw(); f?.(app); });
MAN.push(['66', 'Hôm nay trên đường đi', 'home', [
  ['', 'Nơi kế tiếp, thời tiết, gần bạn', on66()],
  ['b', 'Chưa cho phép vị trí', on66(null, 0)],
  ['c', 'Xin quyền vị trí', on66(app => ACT.loc66(app), 0)],
  ['d', 'Sắp trễ giờ', late66()],
  ['e', 'Điều chỉnh khi trễ', late66(app => ACT.fix66(app))],
  ['f', 'Cách đổi khi mưa', on66(app => ACT.rain66(app))],
  ['g', 'Hôm nay đi xong', on66(app => { app.S.now.t = 1260; app.draw(); })],
]]);
