/* RD-15 Nhìn lại chuyến đi. Theo OD-15: phim ngắn trên bản đồ, La Cà đi lần lượt qua các nơi có toạ độ, thẻ nơi đang đến, thanh thời gian, nút Xuất video. Chuyến không có nơi nào định vị được thì hiện trạng thái rỗng như OD-15 */
STATE.r15 = () => ({ t: 0, on: false, sp: 1, d: -1, vx: 0, pct: 0, fm: 0, si: -1, auto: true, k: null });
const SP15 = [['Chậm', .6], ['Vừa', 1], ['Nhanh', 1.6]], FM15 = ['Dọc 9:16', 'Vuông 1:1'];
/* Dòng thời gian: dừng ở mỗi nơi, đi theo đường tới nơi kế trong cùng ngày, sang ngày mới thì chuyển cảnh */
const tl15 = S => {
  const t = job(S).cur, b = base56(S), l = t.days.flatMap((day, d) => S.r15.d < 0 || S.r15.d === d ? day.map((s, i) => ({ s, d, i, p: s.lost ? null : pos56(S, s) })) : []).filter(x => x.p), g = [];
  l.forEach((x, k) => {
    g.push({ k: 'stay', x, y: x, dur: 1.4 });
    const y = l[k + 1]; if (!y) return;
    if (y.d !== x.d) return g.push({ k: 'day', x, y, dur: 1.2 });
    const pts = way56(b, x.p, y.p).map(p => p.slice(0, 2)), len = pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
    g.push({ k: 'go', x, y, pts, len, dur: Math.min(3.2, Math.max(1.6, len / 260)), leg: x.s.leg?.[0] === y.s.id ? x.s.leg : null });
  });
  let at = 0; g.forEach(s => { s.at = at; at += s.dur; });
  return { l, g, T: at };
};
const mmss15 = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
const ease15 = f => f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
/* Điểm trên đường gấp khúc ở tỉ lệ f của chiều dài */
const along15 = (pts, len, f) => { let r = f * len; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0); if (r <= d || i === pts.length - 1) { const k = d ? Math.min(1, r / d) : 1; return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]; } r -= d; } return pts[0]; };
const place15 = x => { const n = nameOf(x.s), p = photo06(n)[0] || x.s.img; return `<div class="pc15"><i ${p ? IMG(p) : ''}>${p ? '' : I('map-pin')}</i><span><b>${n}</b><small>${I('map-pin')}${ADDR[n] ? full(ADDR[n]) : 'Địa chỉ: chưa xác định'}</small></span></div>`; };
const dayCity15 = S => where(job(S).q)?.[0] || city11(job(S));
SCREEN.recap = S => {
  /* Mở phim của chuyến khác thì bắt đầu lại từ đầu */
  const k = S.job === 'xem' ? 'xem' + S.sh.id : S.job; if (S.r15.k !== k) Object.assign(S.r15, STATE.r15(), { k });
  const { l, g, T } = tl15(S), r = S.r15, top = `<header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Nhìn lại chuyến đi</h1>${l.length ? ib('sliders-horizontal', 'Tuỳ chọn phim', a('set15')) : ''}</header>`;
  if (!l.length) return `<div class="c64 r15">${top}<div class="state e15">${mascot('think', 'still')}<b>Chưa có gì để nhìn lại</b><p>Thêm vài địa điểm có vị trí vào lịch trình để La Cà cùng bạn đi lại chuyến này nhé.</p><button type="button" class="btn tonal" ${a('plan15')}>Mở lịch trình</button></div></div>`;
  const pins = l.map((x, k) => `<span class="pt15" data-p="${x.p[0]},${x.p[1]}" style="--c:${DC(x.d)}"><i>${x.i + 1}</i></span>`).join('');
  const trail = g.map((s, k) => s.k === 'go' ? `<path class="rt0" d="M${s.pts.join('L')}"/><path class="tr15" data-k="${k}" pathLength="1" style="stroke:${DC(s.x.d)}" d="M${s.pts.join('L')}"/>` : '').join('');
  return `<div class="c64 r15">${top}<div class="cd15"><div class="map56 mp15" aria-hidden="true">${svg56(S, trail)}${pins}<span class="me15" data-p="${l[0].p[0]},${l[0].p[1]}">${mascot('happy', 'still')}<i>${I('map-pin', 1)}</i></span></div>
<div class="tp15"><span class="dy15"><b>Ngày 1</b>${dayCity15(S)}</span><span class="tm15">${I('sun', 1)}<b>${clock(l[0].s.t)}</b></span></div><div class="nd15" aria-hidden="true"></div><div class="bt15" aria-live="polite"></div></div>
<div class="pl15">${ib(r.on ? 'pause' : 'play', r.on ? 'Tạm dừng' : 'Phát', a('play15'))}<input type="range" class="sk15" min="0" max="${Math.round(T * 10)}" value="${Math.round(r.t * 10)}" aria-label="Thời điểm trong phim"><span class="ti15">${mmss15(r.t)} / ${mmss15(T)}</span></div>
<footer class="ft31"><button type="button" class="btn primary block" ${a('vid15')}>${I('film-slate')}Xuất video</button></footer></div>`;
};
/* Vẽ một khung hình: camera theo La Cà, tuyến đã đi hiện dần, thẻ nơi và đồng hồ đổi theo */
const frame15 = app => {
  const { S } = app, el = app.el.querySelector('.r15 .cd15'); if (!el) return;
  const { g, T } = tl15(S), r = S.r15; r.t = Math.min(Math.max(r.t, 0), T);
  const si = Math.max(0, g.findIndex(s => r.t < s.at + s.dur)) || (r.t >= T ? g.length - 1 : 0), s = g[si], f = Math.min(1, (r.t - s.at) / s.dur);
  const at = s.k === 'go' ? along15(s.pts, s.len, ease15(f)) : s.k === 'day' && f > .5 ? s.y.p : s.x.p;
  const me = el.querySelector('.me15'); me.dataset.p = at.join(',');
  g.forEach((x, k) => { if (x.k !== 'go') return; const p = el.querySelector(`.tr15[data-k="${k}"]`); p.style.strokeDashoffset = k < si ? 0 : k > si ? 1 : 1 - ease15(f); });
  const [X, Y] = spin56(S, at), w = el.clientWidth, h = el.clientHeight, z = s.k === 'day' ? .55 + Math.abs(f - .5) * .9 : 1;
  cam56(app, { z, x: w / 2 - z * X, y: h * .5 - z * Y });
  const x = s.k === 'go' ? s.y : s.k === 'day' && f > .5 ? s.y : s.x, mins = s.leg ? mins56(s.leg) || 20 : 20;
  el.querySelector('.tm15 b').textContent = clock(s.k === 'go' ? Math.round(s.x.s.t + s.x.s.len + f * mins) : x.s.t);
  el.querySelector('.nd15').innerHTML = s.k === 'day' ? `<b>Ngày ${s.y.d + 1}</b>` : '';
  el.querySelector('.nd15').classList.toggle('on', s.k === 'day');
  if (r.si !== si) {
    r.si = si; el.querySelector('.dy15 b').textContent = `Ngày ${x.d + 1}`;
    const mode = s.leg ? `${I(LEG[s.leg[1]][0])}${LEG[s.leg[1]][1]} · ${s.leg[2]}` : `${I('path')}Di chuyển`;
    el.querySelector('.bt15').innerHTML = s.k === 'day' ? '' : `<div class="cp15"><span>${I('calendar-blank')}Ngày ${x.d + 1}</span>${s.k === 'go' ? `<span class="go">${mode}</span><span class="to">${I('navigation-arrow')}Đang đến</span>` : `<span class="ok">${I('check-circle', 1)}Đã đến</span>`}</div>${place15(x)}`;
    me.querySelector('i').innerHTML = I(s.k === 'go' && s.leg ? LEG[s.leg[1]][0] : 'map-pin', 1);
  }
  const k = app.el.querySelector('.sk15'); if (k && document.activeElement !== k) k.value = Math.round(r.t * 10);
  const ti = app.el.querySelector('.ti15'); if (ti) ti.textContent = `${mmss15(r.t)} / ${mmss15(T)}`;
};
const btn15 = app => { const b = app.el.querySelector('.pl15 .iconbtn'); if (!b) return; const on = app.S.r15.on, T = tl15(app.S).T, end = !on && app.S.r15.t >= T; b.setAttribute('aria-label', on ? 'Tạm dừng' : end ? 'Xem lại' : 'Phát'); b.innerHTML = I(on ? 'pause' : end ? 'arrow-counter-clockwise' : 'play'); };
/* Chạy theo nhịp màn hình. Mỗi lần vẽ lại chỉ giữ một vòng chạy */
const loop15 = app => {
  const { S } = app, r = S.r15, run = r.run = {}; let t0 = performance.now();
  const tick = now => { if (r.run !== run || !r.on || app.top().n !== 'recap') return; r.t += (now - t0) / 1000 * r.sp; t0 = now; const T = tl15(S).T; if (r.t >= T) { r.t = T; r.on = false; btn15(app); } frame15(app); if (r.on) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
SCREEN.recap.after = app => {
  const r = app.S.r15; r.si = -1;
  /* Tự phát khi mới mở, trừ khi máy bật giảm chuyển động */
  if (r.auto && !app.quiet && app.el.querySelector('.cd15') && !matchMedia('(prefers-reduced-motion:reduce)').matches) { r.auto = false; r.on = true; }
  frame15(app); btn15(app); if (app.S.r15.on) loop15(app); };
SCREEN.recap.input = (app, e) => { if (!e.matches('.sk15')) return; const r = app.S.r15; r.on = false; r.t = +e.value >= +e.max ? tl15(app.S).T : e.value / 10; btn15(app); frame15(app); };
OVER.set15 = S => sheet63('Tuỳ chọn phim', '', `<h3>Tốc độ</h3><div class="opt">${SP15.map(([n, v]) => `<button type="button" class="chip" aria-pressed="${S.r15.sp === v}" ${a('sp15', v)}>${n}</button>`).join('')}</div>
<h3>Xem</h3><div class="opt">${[-1, ...job(S).cur.days.keys()].map(d => `<button type="button" class="chip" aria-pressed="${S.r15.d === d}" ${a('day15', d)}>${d < 0 ? 'Cả chuyến' : `Ngày ${d + 1}`}</button>`).join('')}</div>`, 'o15');
OVER.vid15 = S => {
  const r = S.r15;
  if (r.vx === 2) return sheet63('Đã tạo video', '', `<div class="dn15">${I('check-circle', 1)}<p>Đã lưu "Nhin-lai-${dayCity15(S).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-')}.mp4" vào Thư viện ảnh.</p></div><div class="two"><button type="button" class="btn tonal" ${a('share15')}>${I('share-network')}Chia sẻ</button><button type="button" class="btn primary" ${a('close')}>Xong</button></div>`, 'o15');
  if (r.vx === 1) return sheet63('Đang tạo video', '', `<div class="pg15" role="progressbar" aria-label="Tiến độ tạo video" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.pct}"><i style="width:${r.pct}%"></i></div><p class="pn15"><b>${r.pct}%</b>Giữ ứng dụng mở trong lúc tạo, khoảng ${mmss15(tl15(S).T)}.</p><button type="button" class="btn text block" ${a('stop15')}>Huỷ</button>`, 'o15');
  return sheet63('Xuất video', `${mmss15(tl15(S).T)} · ${S.r15.d < 0 ? 'Cả chuyến' : `Ngày ${S.r15.d + 1}`}`, `<h3>Khung hình</h3><div class="opt">${FM15.map((n, i) => `<button type="button" class="chip" aria-pressed="${r.fm === i}" ${a('fm15', i)}>${n}</button>`).join('')}</div><p class="pn15">Video gồm bản đồ, tên các nơi và giờ đến. Không gồm chi phí và người đi cùng.</p><button type="button" class="btn primary block" ${a('make15')}>${I('film-slate')}Tạo video</button>`, 'o15');
};
const re15 = (app, f) => { const r = app.S.r15; f(r); r.t = 0; r.on = false; app.close(); app.draw(); };
Object.assign(ACT, {
  play15(app) { const r = app.S.r15, T = tl15(app.S).T; if (!r.on && r.t >= T) r.t = 0; r.on = !r.on; btn15(app); if (r.on) loop15(app); },
  set15(app) { app.S.r15.on = false; btn15(app); app.open('set15'); },
  sp15(app, v) { app.S.r15.sp = +v; app.close(); app.open('set15'); },
  day15(app, d) { re15(app, r => { r.d = +d; }); },
  plan15(app) { ACT.back(app); app.toast('Mở tab Lịch trình để thêm địa điểm có vị trí.'); },
  vid15(app) { const r = app.S.r15; r.on = false; btn15(app); r.vx = 0; app.open('vid15'); },
  fm15(app, i) { app.S.r15.fm = +i; app.close(); app.open('vid15'); },
  make15(app) {
    const r = app.S.r15, job = r.job = {}; r.vx = 1; r.pct = 0; app.close(); app.open('vid15');
    const step = () => { if (r.job !== job) return; r.pct = Math.min(100, r.pct + 20); if (r.pct >= 100) { r.vx = 2; app.close(); app.open('vid15'); return; } app.close(); app.open('vid15'); setTimeout(step, 450); };
    setTimeout(step, app.quiet ? 0 : 450);
  },
  stop15(app) { app.S.r15.job = null; app.S.r15.vx = 0; app.close(); app.toast('Đã huỷ tạo video.'); },
  share15(app) { app.close(); app.toast('Đã mở bảng chia sẻ của điện thoại.'); },
});
/* Khung: phim của chuyến Vũng Tàu ở các thời điểm khác nhau */
const on15 = (k, f) => app => { open11(k, 'manage')(app); ACT.go(app, 'recap'); f?.(app); };
const at15 = v => app => { app.S.r15.t = v; app.draw(); };
MAN.push(['15', 'Nhìn lại chuyến đi', 'home', [
  ['', 'Bắt đầu phim', on15('vt')],
  ['b', 'Đang đi tới nơi kế', on15('vt', at15(2.6))],
  ['c', 'Sang ngày mới', on15('vt', app => { const g = tl15(app.S).g.find(s => s.k === 'day'); at15(g ? g.at + g.dur * .5 : 0)(app); })],
  ['d', 'Hết phim', on15('vt', app => at15(tl15(app.S).T)(app))],
  ['e', 'Tuỳ chọn phim', on15('vt', app => ACT.set15(app))],
  ['f', 'Xuất video', on15('vt', app => ACT.vid15(app))],
  ['g', 'Đang tạo video', on15('vt', app => { app.S.r15.vx = 1; app.S.r15.pct = 60; app.open('vid15'); })],
  ['h', 'Đã tạo video', on15('vt', app => { app.S.r15.vx = 2; app.open('vid15'); })],
  ['i', 'Chưa có gì để nhìn lại', on15('dn')],
]]);
