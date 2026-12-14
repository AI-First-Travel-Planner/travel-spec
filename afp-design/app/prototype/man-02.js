/* RD-02 Bản đồ khám phá: bản đồ cả thành phố, bảy lớp đề xuất, bạn bè, sự kiện, tham quan, ăn uống, tour và vé, lịch trình; tấm dưới đổi theo lớp; đổi thành phố. Bố cục theo OD-02 và OD-24; thêm lối lên lịch với AI, xin quyền vị trí đúng lúc cần và nhãn "chưa xác định" của travel-connect */
const L02 = [['Đề xuất', 'sparkle'], ['Bạn bè', 'users-three'], ['Sự kiện', 'confetti'], ['Tham quan', 'bank'], ['Ăn uống', 'fork-knife'], ['Tour & vé', 'ticket'], ['Lịch trình', 'map-trifold']];
STATE.m02 = () => ({ c: 'Hội An', l: 0, up: false, f: 0, sv: new Set(), loc: null, old: ['Vũng Tàu'], q: '', was: null, moved: false });
const base02 = c => BASE[c] || PLAIN;
const in02 = (c, ...x) => x.some(v => v && bare18(String(v)).includes(bare18(c)));
const num02 = t => +String(t ?? '').replace(/\./g, '') || 0;
const km02 = t => { const v = parseFloat(String(t ?? '').replace(',', '.')); return isNaN(v) ? 1e9 : /km/.test(t) ? v * 1000 : v; };
/* Bản đồ nền và camera của RD-56 đọc thành phố từ chuyến đang chọn: cho mượn một bản sao chuyến, chỉ đổi thành phố, rời bản đồ thì trả lại */
const lend02 = S => {
  const ks = Object.keys(S.jobs), k = ks.find(i => where(S.jobs[i].q || '')?.[0] === S.m02.c) ?? ks[0];
  Object.defineProperty(S.jobs, 'map02', { value: { ...S.jobs[k], q: S.m02.c }, configurable: true, enumerable: false });
  if (S.job !== 'map02') { S.m02.was = S.job; S.job = 'map02'; }
};
const leave02 = S => { if (S.job === 'map02') S.job = S.m02.was; S.m02.was = null; };
/* Dữ liệu từng lớp của một thành phố, lấy từ các màn đã có */
const spot02 = (c, eat) => {
  const seen = new Set(), out = [], eats = new Set([...(EATS[c] || []).map(x => x[0]), ...(LOCAL[c]?.eat || []).map(x => x[0])]);
  const add = (n, img, r, cnt, km, ad) => { if (seen.has(n)) return; seen.add(n); const R = RATE[n]; out.push({ n, img: img || R?.[0] || null, r: r ?? R?.[1] ?? null, cnt: cnt ?? R?.[2] ?? null, km, ad: ad || ADDR[n] || null, ic: eat ? 'fork-knife' : 'bank' }); };
  if (eat) { (EATS[c] || []).forEach(x => add(...x)); (LOCAL[c]?.eat || []).forEach(([n]) => add(n)); }
  else { [...(HOT[c] || []), ...(NEAR[c] || [])].filter(x => !eats.has(x[0])).forEach(x => add(...x)); (SITE[c] || []).forEach(x => add(x[0], null, null, null, x[3])); }
  return out;
};
const ev02 = c => EV04.map((e, i) => ({ n: e[0], img: e[1], when: e[2], at: e[3], i, ic: 'confetti' })).filter(e => EV04[e.i][4] === c);
const tour02 = c => (TOUR[c] || []).map(([n, img, price, r, cnt]) => ({ n, img, price, r, cnt, ic: 'ticket' }));
const trip02 = c => Object.entries(SH10).filter(([, x]) => in02(c, x.title, x.q)).map(([id, x]) => ({ id, n: x.title, img: x.pics[0], x, ic: 'map-trifold' }));
const pal02 = (S, c) => POSTS.filter(p => p.place && S.fol.has(p.who[2]) && in02(c, p.ad));
/* Ghim của lớp đang xem: nơi có toạ độ mẫu thì đặt đúng chỗ, nơi khác rải trên các ngã tư */
const cross02 = b => b.h.flatMap(([y, x0, x1]) => b.v.filter(([x, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1).map(([x]) => [x, y]));
const pins02 = S => {
  const { c, l } = S.m02, b = base02(c), cx = cross02(b), used = new Set();
  const at = n => { let p = b.pos[n]; if (!p) { let h = [...n].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7) % cx.length; for (let k = 0; k < cx.length && used.has(cx[h] + ''); k++) h = (h + 1) % cx.length; p = cx[h]; } used.add(p.slice(0, 2) + ''); return p; };
  const pin = (x, act, face) => ({ n: x.n, ic: x.ic, act, face, p: at(x.n) });
  const sp = x => pin(x, a('go02', 'pl', x.n)), ev = x => pin(x, a('open25', x.i)), tr = x => pin(x, a('go02', 'tr', x.n));
  return [
    () => [...spot02(c).slice(0, 4).map(sp), ...spot02(c, 1).slice(0, 2).map(sp), ...ev02(c).map(ev), ...tour02(c).slice(0, 1).map(tr)],
    () => pal02(S, c).map(p => pin({ n: p.place }, a('go02', 'po', p.id), face36(p.who[2]))),
    /* Ở lớp Sự kiện, ghim nằm đúng nơi tổ chức */
    () => ev02(c).filter(x => keep25(S, [x.i]).length).map(x => b.pos[x.at] ? { ...ev(x), p: b.pos[x.at] } : ev(x)),
    () => spot02(c).map(sp),
    () => spot02(c, 1).map(sp),
    () => tour02(c).map(tr),
    () => trip02(c).map(x => pin(x, a('go02', 'sh', x.id))),
  ][l]();
};
/* Tên ghim đè lên tên hoặc ghim đã vẽ thì ẩn tên, ghim vẫn bấm được */
const mark02 = (S, l) => { const { z } = fit02({ S }), P = l.map(x => spin56(S, x.p).map(v => v * z)), W = l.map(x => x.n.length * 3.7 + 4), shown = []; return l.map((x, i) => {
  const [X, Y] = P[i], hit = shown.some(j => Math.abs(P[j][0] - X) < W[j] + W[i] && Math.abs(P[j][1] - Y) < 20) || P.some(([u, v], j) => j !== i && Math.abs(u - X) < W[i] + 17 && v > Y + 2 && v < Y + 54);
  if (!hit) shown.push(i);
  return `<button type="button" class="pm02 ${x.face ? 'fc' : ''} ${hit ? 'nl' : ''}" style="--c:${DC(S.m02.l)}" data-p="${x.p[0]},${x.p[1]}" aria-label="${esc(x.n)}" ${x.act}><i>${x.face || I(x.ic, 1)}</i><span>${esc(x.n)}</span></button>`; }).join(''); };
/* Thẻ ảnh của tấm dưới */
const save02 = (S, n) => { const on = S.m02.sv.has(n); return `<button type="button" class="sv02" aria-label="${on ? 'Bỏ lưu' : 'Lưu'} ${esc(n)}" aria-pressed="${on}" ${a('sv02', n)}>${I('bookmark-simple', on ? 1 : 0)}</button>`; };
const card02 = (S, x, act, ...l) => `<div class="cd02"><button type="button" ${act}><i ${x.img ? IMG(x.img) : ''}>${x.img ? '' : I(x.ic)}</i><b>${esc(x.n)}</b>${l.join('')}</button>${save02(S, x.n)}</div>`;
const rate02 = x => x.r ? `<small>${star(x.r, x.cnt)}</small>` : '<small>Đánh giá: chưa xác định</small>';
const none02 = (S, what) => `<div class="state">${mascot('think', 'still')}<b>Chưa có dữ liệu ${what} ở ${S.m02.c}</b><p>Bạn vẫn có thể kể cho AI để được gợi ý nơi đi ở đây.</p><button type="button" class="btn tonal" ${a('plan02')}>${I('sparkle')}Lên lịch với AI</button></div>`;
const sort02 = (S, l) => `<div class="opt so02">${l.map(([ic, n], i) => `<button type="button" class="chip" aria-pressed="${i === S.m02.f}" ${a('f02', i)}>${ic ? I(ic) : ''}${n}</button>`).join('')}</div>`;
const sheet02 = S => {
  const { c, l, f } = S.m02, h = t => `<h2 class="t02">${t}</h2>`;
  if (l === 0) {
    const k = Object.keys(S.jobs).find(i => S.jobs[i].cur && where(S.jobs[i].q || '')?.[0] === c), j = S.jobs[k], top = spot02(c).filter(x => x.img).slice(0, 6);
    return `${j ? `<button type="button" class="jb02" ${a('go02', 'jb', k)}><i ${IMG(where(j.q)[1])}></i><span><em>Đang đi</em><b>${city11(j)}</b>${when11(j)}</span>${I('caret-right')}</button>`
      : `<button type="button" class="ai02" ${a('plan02')}><i>${I('sparkle', 1)}</i><span><b>Lên lịch ở ${c} cùng AI</b>Kể ngày đi và sở thích, AI gợi ý tới 3 phương án.</span>${I('caret-right')}</button>`}
<h3 class="h02">Sáng nay đi đâu?</h3><div class="opt">${[['coffee', 'Cà phê', 4], ['fork-knife', 'Ăn sáng', 4], ['bank', 'Tham quan', 3], ['confetti', 'Sự kiện', 2]].map(([ic, n, i]) => `<button type="button" class="chip" ${a('lay02', i)}>${I(ic)}${n}</button>`).join('')}</div>
${top.length ? `<button type="button" class="h02 go" ${a('lay02', 3)}><b>Nổi bật quanh ${c}</b>${I('arrow-right')}</button><div class="rail hz02" data-k="hz02">${top.map(x => card02(S, x, a('go02', 'pl', x.n), rate02(x))).join('')}</div>` : ''}`;
  }
  if (l === 1) {
    const ps = pal02(S, c), find = `<button type="button" class="btn primary" ${a('pals02')}>${I('user-plus')}Tìm bạn bè</button>`;
    if (!S.fol.size) return `${h('Bạn bè')}<div class="state">${mascot('hi', 'still')}<b>Theo dõi bạn bè để xem họ đã đi đâu</b><p>Check-in và lịch trình công khai của người bạn theo dõi sẽ hiện trên bản đồ.</p>${find}</div>`;
    if (!ps.length) return `${h('Bạn bè')}<div class="state"><b>Bạn bè chưa check-in ở ${c}</b><p>Theo dõi thêm người để thấy nhiều nơi hơn.</p>${find}</div>`;
    return `${h(`Bạn bè ở ${c}<small>${ps.length} check-in</small>`)}${ps.map(p => `<button type="button" class="rw18 pl02" ${a('go02', 'po', p.id)}><i ${IMG(p.ph)}></i><span><b>${esc(p.place)}</b><small>${p.who[2]} · ${p.when}</small>${rate02({ r: p.r, cnt: p.n })}</span>${I('caret-right')}</button>`).join('')}`;
  }
  if (l === 2) {
    const all = ev02(c);
    return `${h(`Sự kiện tại ${c}${all.length ? `<small>${all.length} sự kiện</small>` : ''}`)}${all.length ? list25(S, all.map(e => e.i)) : none02(S, 'sự kiện')}`;
  }
  if (l === 3 || l === 4) {
    const eat = l === 4, all = spot02(c, eat), by = f ? (p, q) => km02(p.km) - km02(q.km) : (p, q) => num02(q.cnt) - num02(p.cnt);
    if (!all.length) return `${h(`${L02[l][0]} tại ${c}`)}${none02(S, eat ? 'quán ăn' : 'nơi tham quan')}`;
    return `${h(`${L02[l][0]} quanh ${c}`)}${sort02(S, [['trend-up', 'Phổ biến'], ['navigation-arrow', 'Gần đây']])}<div class="gd02">${[...all].sort(by).map(x => card02(S, x, a('go02', 'pl', x.n), rate02(x), `<small>${esc(x.ad || 'Địa chỉ chưa xác định')}</small>`)).join('')}</div>`;
  }
  if (l === 5) { const all = tour02(c); return `${h(`Tour & vé tại ${c}`)}${all.length ? `<div class="gd02">${all.map(x => card02(S, x, a('go02', 'tr', x.n), `<small><strong>${money(x.price)}</strong></small>`, rate02(x))).join('')}</div>` : none02(S, 'tour')}`; }
  const all = trip02(c);
  return `${h(`Lịch trình tại ${c}`)}${all.length ? `<div class="gd02">${all.map(x => card02(S, x, a('go02', 'sh', x.id), `<small>${x.x.q} · ${x.x.day.length} ngày${x.x.p ? ` · ${x.x.p} người` : ''}</small>`, `<small>${x.x.who[2]}</small>`)).join('')}</div>` : none02(S, 'lịch trình')}`;
};
SCREEN.map02 = S => {
  lend02(S);
  const { c, l, up, loc, moved } = S.m02, b = base02(c);
  return `<div class="m56 m02"><div class="map56" aria-label="Bản đồ ${c}, kéo để di chuyển">${svg56(S, '')}${mark02(S, pins02(S))}${loc ? `<i class="me02" data-p="980,${b.y}" aria-label="Bạn đang ở đây"></i>` : ''}</div>
<header class="hd2">${ib('arrow-left', 'Quay lại', a('back02'))}<button type="button" class="ct02" aria-haspopup="dialog" ${a('city02')}>${c}${I('caret-down')}</button><button type="button" class="se02" ${a('find02')}>${I('magnifying-glass')}<span>Tìm địa điểm</span></button></header>
<div class="rail ly02" role="tablist" aria-label="Lớp bản đồ" data-k="ly02">${L02.map(([n, ic], i) => `<button type="button" role="tab" aria-selected="${i === l}" ${a('lay02', i)}>${I(ic)}${n}</button>`).join('')}</div>
<button type="button" class="ar02" ${moved ? '' : 'hidden'} ${a('ar02')}>${I('magnifying-glass')}Tìm ở khu vực này</button>
<button type="button" class="iconbtn lc02 ${up ? 'off' : ''}" aria-label="Về vị trí của tôi" ${a('loc02')}>${I('crosshair')}</button>
<section class="sh02 ${up ? 'up' : ''}" aria-label="${L02[l][0]}"><button type="button" class="hd02" aria-expanded="${up}" aria-label="${up ? 'Thu gọn' : 'Mở rộng'}" ${a('up02')}></button><div class="scroll" data-k="sh02${l}">${sheet02(S)}</div></section></div>`;
};
/* Khung nhìn vừa các ghim trong thành phố, ở vùng giữa hàng lớp và tấm dưới; ghim ở xa thì kéo bản đồ mới thấy */
const fit02 = app => {
  const all = pins02(app.S).map(x => x.p), near = all.filter(([x, y]) => Math.hypot(x - 980, y - 1180) < 520), p = (near.length ? near : all).map(q => spin56(app.S, q)); if (!p.length) p.push(spin56(app.S, [980, base02(app.S.m02.c).y]));
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const z = Math.max(.3, Math.min((app.S.m02.l === 2 ? 150 : 280) / (x1 - x0 || 1), 190 / (y1 - y0 || 1), 1));
  return { z, x: 180 - z * (x0 + x1) / 2, y: 300 - z * (y0 + y1) / 2 };
};
SCREEN.map02.after = app => {
  const { S } = app, key = `m02 ${S.m02.c} ${S.m02.l} ${S.fol.size}`, m = app.el.querySelector('.map56');
  if (S.camk === key && S.cam) cam56(app, S.cam);
  else if (S.cam && S.camk?.startsWith(`m02 ${S.m02.c} `)) glide56(app, fit02(app));
  else cam56(app, fit02(app));
  S.camk = key; pan56(app, m);
  const tab = app.el.querySelector('.ly02 [aria-selected=true]'), rail = tab.parentNode;
  rail.scrollLeft = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
  /* Vuốt tay nắm lên để mở rộng tấm dưới, vuốt xuống để thu */
  app.el.querySelector('.hd02').addEventListener('pointerdown', e => { const y0 = e.clientY; addEventListener('pointerup', v => { const d = v.clientY - y0; if (Math.abs(d) > 24) { eat56(); if (d < 0 !== S.m02.up) ACT.up02(app); } }, { once: true }); });
  /* Kéo bản đồ đi xa thì hiện nút tìm lại ở khu vực đang xem */
  m.addEventListener('pointerdown', () => { const c0 = { ...S.cam }; addEventListener('pointerup', () => { const c = S.cam, b = app.el.querySelector('.ar02'); if (b && (Math.abs(c.x - c0.x) + Math.abs(c.y - c0.y) > 40 || Math.abs(c.z - c0.z) > .05)) { S.m02.moved = true; b.hidden = false; } }, { once: true }); });
};
/* Đổi thành phố: tìm, tìm gần đây, gần bạn, điểm đến gợi ý */
const city02 = S => {
  const { q, old, c } = S.m02, l = PLACES.filter(([n]) => n !== 'Sài Gòn').filter(([n]) => !q.trim() || bare18(n).includes(bare18(q)));
  const row = ([n, p]) => `<button type="button" class="rw18" ${n === c ? 'aria-current="true"' : ''} ${a('to02', n)}><i ${IMG(p)}></i><span><b>${n}</b><small>Việt Nam</small></span></button>`;
  if (q.trim()) return l.length ? l.map(row).join('') : `<p class="nt02">Chưa có “${esc(q.trim())}”. Ứng dụng đang có ${PLACES.length - 1} điểm đến trong nước.</p>`;
  return `${old.length ? `<div class="hd04"><h3>Tìm gần đây</h3><button type="button" class="btn text" ${a('wipe02')}>Xoá hết</button></div><div class="opt ol02">${old.map(n => `<button type="button" class="chip" ${a('to02', n)}>${I('clock')}${n}</button>`).join('')}</div>` : ''}
<button type="button" class="rw18 nb02" ${a('near02')}><i>${I('navigation-arrow')}</i><span><b>Gần bạn</b><small>${S.m02.loc ? 'Khám phá quanh vị trí của bạn' : 'Cần cho phép dùng vị trí'}</small></span></button>
<h3 class="h02">Điểm đến gợi ý</h3>${l.map(row).join('')}`;
};
OVER.city02 = S => `<section class="osheet a18 o02" role="dialog" aria-label="Đổi thành phố"><div class="sh"><b>Đổi thành phố</b>${ib('x', 'Đóng', a('close'))}</div><label class="se18">${I('magnifying-glass')}<input class="q02" type="text" maxlength="40" aria-label="Tìm tỉnh, thành phố" placeholder="Tìm tỉnh, thành phố" value="${esc(S.m02.q)}"></label><div class="rs18 cl02" data-k="cl02">${city02(S)}</div></section>`;
SCREEN.map02.input = (app, e) => { if (!e.matches('.q02')) return; app.S.m02.q = e.value; app.el.querySelector('.cl02').innerHTML = city02(app.S); };
/* Xin quyền vị trí lúc bấm nút, kèm lý do; từ chối thì bản đồ vẫn dùng được */
OVER.loc02 = () => `<section class="dialog dlg" role="alertdialog" aria-label="Dùng vị trí của bạn?"><b>Dùng vị trí của bạn?</b><p>Để đưa bản đồ về chỗ bạn đang đứng và gợi ý nơi gần. Không cho phép thì bản đồ vẫn dùng bình thường.</p><div class="acts"><button type="button" class="btn text" ${a('locno02')}>Để sau</button><button type="button" class="btn primary" ${a('locok02')}>Cho phép</button></div></section>`;
Object.assign(ACT, {
  open02(app) { Object.assign(app.S.m02, { l: 0, up: false, f: 0, moved: false }); ACT.go(app, 'map02', 'Bản đồ'); },
  back02(app) { leave02(app.S); ACT.back(app); },
  lay02(app, i) { Object.assign(app.S.m02, { l: i, f: 0, up: false, moved: false }); app.draw(); },
  f02(app, i) { app.S.m02.f = i; app.draw(); },
  up02(app) { app.S.m02.up = !app.S.m02.up; app.draw(); },
  sv02(app, n) { flip(app.S.m02.sv, n); app.draw(); app.toast(app.S.m02.sv.has(n) ? `Đã lưu ${n}.` : 'Đã bỏ lưu.'); },
  ar02(app) { app.S.m02.moved = false; app.el.querySelector('.ar02').hidden = true; app.toast('Đã tìm lại trong khu vực đang xem.'); },
  go02(app, k, v) { app.close(); ({ pl: () => ACT.place06(app, v), tr: () => ACT.tour19(app, v), sh: () => ACT.see10(app, v), po: () => ACT.post09(app, v), jb: () => { leave02(app.S); ACT.seeJob(app, v); } })[k](); },
  find02(app) { Object.assign(app.S.f04, { q: '', t: 0 }); ACT.go(app, 'find', 'Tìm'); },
  pals02(app) { ACT.find02(app); },
  plan02(app) { const { S } = app; leave02(S); S.home.q = `${S.m02.c}, `; app.close(); app.stack = [{ n: 'home' }]; app.draw(); if (!app.quiet) { const t = app.el.querySelector('.cmp textarea'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); } },
  city02(app) { app.S.m02.q = ''; app.open('city02'); },
  to02(app, n) { const m = app.S.m02; if (m.c !== n) m.old = [m.c, ...m.old.filter(x => x !== m.c && x !== n)].slice(0, 5); Object.assign(m, { c: n, f: 0, up: false, moved: false }); app.close(); app.draw(); },
  wipe02(app) { app.S.m02.old = []; app.open('city02'); },
  near02(app) { if (!app.S.m02.loc) return app.open('loc02'); ACT.to02(app, 'Hội An'); app.toast('Bạn đang ở gần Hội An.'); },
  loc02(app) { const { S } = app; if (!S.m02.loc) return app.open('loc02'); const [x, y] = spin56(S, [980, base02(S.m02.c).y]); glide56(app, { z: 1, x: 180 - x, y: 300 - y }); },
  locok02(app) { app.S.m02.loc = true; app.close(); app.draw(); ACT.loc02(app); },
  locno02(app) { app.S.m02.loc = false; app.close(); app.toast('Bản đồ vẫn dùng được khi không bật vị trí.'); },
});
/* Khung: mở từ nút Bản đồ ở Khám phá */
const on02 = (f, l = 0) => app => { ACT.open02(app); if (l) ACT.lay02(app, l); f?.(app); };
MAN.push(['02', 'Bản đồ khám phá', 'explore', [
  ['', 'Đề xuất', on02()],
  ['b', 'Bạn bè, chưa theo dõi ai', on02(null, 1)],
  ['c', 'Bạn bè đã check-in', on02(app => { app.S.fol.add('Thu Hà'); app.draw(); }, 1)],
  ['d', 'Sự kiện', on02(null, 2)],
  ['e', 'Tham quan', on02(null, 3)],
  ['f', 'Ăn uống', on02(null, 4)],
  ['g', 'Tour & vé', on02(null, 5)],
  ['h', 'Lịch trình', on02(null, 6)],
  ['i', 'Kéo tấm dưới lên', on02(app => ACT.up02(app), 3)],
  ['j', 'Đổi thành phố', on02(app => ACT.city02(app))],
  ['k', 'Xin quyền vị trí', on02(app => ACT.loc02(app))],
  ['l', 'Thành phố chưa có dữ liệu', on02(app => ACT.to02(app, 'Hà Tiên'), 2)],
]]);
