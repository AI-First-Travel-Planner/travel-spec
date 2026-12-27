/* RD-56 Bản đồ chuyến đi: ghim đánh số theo thứ tự trong ngày, tuyến giữa hai nơi liền nhau, tấm dưới cho từng nơi. Bố cục theo OnDetour; thêm chọn ngày, danh sách chặng và nơi không định vị được của travel-connect */
/* Bản đồ nền vẽ minh hoạ, không đúng tỉ lệ. h, v: phố nhỏ [vị trí, từ, tới]; main: đường lớn; y: trục ngang chính; pos: [x, y, trục dọc phải đi qua, 1 là ghi tên phía trên ghim] */
const BASE = {
  'Hội An': {
    turn: -9, y: 1110, sea: 'M-1500 -2500V-1100L-400 -290L250 100C330 150 250 -120 420 -170C600 -210 610 90 440 220L980 610L1500 900C1620 970 1650 1000 1650 1080V3500H4000V-2500Z',
    river: ['M-1500 1620C-500 1500 100 1380 420 1430S900 1440 1100 1425S1500 1300 1800 1180', 'M560 1440C700 1640 1000 1660 1240 1560S1500 1380 1800 1180'],
    green: 'M640 720C760 690 900 740 890 860S740 990 640 930S540 750 640 720ZM320 -120C400 -170 520 -120 500 -20S360 40 330 -10ZM1250 1180C1360 1150 1450 1180 1420 1260S1270 1290 1250 1180Z',
    h: [[1040, 780, 1300], [1180, 780, 1300], [1250, 780, 1300], [1310, 780, 1300], [1360, 780, 1300], [850, 860, 980]],
    v: [[820, 1040, 1360], [900, 1040, 1360], [1060, 1040, 1360], [1140, 1040, 1620], [1230, 1040, 1360]],
    main: 'M-1500 1110H1560M980 640V1360M420 -90V1110M1300 1040V1360M-900 -550L420 270L980 640L1480 930L1560 1110M260 270H420',
    text: [['An Hội', 900, 1530, 0], ['Sông Thu Bồn', 480, 1440, 0], ['Cẩm Châu', 1420, 1070, 0], ['Cẩm Hà', 600, 1010, 0], ['Biển Đông', 1400, 660, 0], ['Trần Phú', 1230, 1250, 1], ['Thái Phiên', 1180, 1040, 1]],
    pos: { 'Phố cổ': [1060, 1250], 'Chùa Cầu': [820, 1250], 'Cao lầu Cô Sáu': [980, 1040], 'Cơm gà Bà Lành': [1140, 1180, 0, 1], 'Mì Quảng Chú Năm': [900, 1110], 'Cà phê Góc Phố': [900, 1310], 'Chợ Hội An': [1230, 1310], 'Làng rau Trà Quế': [860, 850, 980], 'Biển An Bàng': [980, 640, 980], 'Làng gốm Thanh Hà': [420, 1110], 'Ngũ Hành Sơn': [420, 660, 420], 'Biển Mỹ Khê': [420, 270, 420], 'Bảo tàng Chăm': [260, 270, 420], 'Cầu Rồng': [340, 270, 420], 'Bán đảo Sơn Trà': [420, -50, 420] },
  },
  'Vũng Tàu': {
    turn: 0, y: 800, all: 'sea', land: 'M-2500 -2500H4500V100H1600C1350 150 1260 500 1240 900C1230 1200 1130 1330 980 1430C930 1560 820 1580 800 1440C780 1250 640 1150 640 1000C560 820 430 720 460 520C480 300 300 160 -2500 120ZM1000 1470C1030 1440 1070 1470 1050 1500S990 1510 1000 1470Z',
    green: 'M500 440C580 360 680 420 660 540S540 700 500 600ZM740 1090C840 1060 930 1140 920 1280S830 1400 780 1300Z',
    h: [[620, 700, 1180], [710, 700, 1180], [900, 700, 1180], [1000, 700, 1180], [520, 620, 700]],
    v: [[780, 620, 1000], [940, 620, 1000], [1020, 620, 1000], [1100, 620, 1000]],
    main: 'M700 800H1180M1180 -600V1060C1170 1240 1060 1340 940 1380M860 -600V1480M700 520V1000C700 1100 760 1200 860 1260M860 1380H940M860 1480H1020',
    text: [['Núi Lớn', 570, 610, 0], ['Núi Nhỏ', 800, 1330, 0], ['Bãi Sau', 1320, 980, 0], ['Bãi Trước', 600, 960, 0], ['Biển Đông', 1400, 1400, 0]],
    pos: { 'Bãi Sau': [1180, 1000], 'Bãi Trước': [700, 900], 'Hải đăng': [860, 1200, 860], 'Tượng Chúa Kitô': [940, 1380, 860], 'Mũi Nghinh Phong': [860, 1480, 860], 'Hòn Bà': [1020, 1480, 860], 'Bạch Dinh': [700, 620], 'Hồ Mây': [620, 520, 700], 'Chợ Xóm Lưới': [780, 620], 'Bánh khọt Dì Tư': [940, 710], 'Lẩu cá đuối Hai Lúa': [860, 620], 'Bún riêu Cô Út': [1020, 800] },
  },
};
/* Thành phố chưa có bản đồ mẫu: quán ăn rải trên các ngã tư, nơi chỉ có tên chung thì không định vị được */
const PLAIN = {
  turn: -6, y: 1110, river: ['M-1500 1500C0 1380 700 1560 1200 1480S2400 1200 3500 1300'], green: 'M560 620C700 560 860 640 820 780S620 900 560 800Z',
  h: [[930, 700, 1340], [1020, 700, 1340], [1200, 700, 1340], [1290, 700, 1340]], v: [[760, 930, 1290], [860, 930, 1290], [1080, 930, 1290], [1180, 930, 1290], [1280, 930, 1290]],
  main: 'M-1500 1110H3500M980 -1500V2600M-1500 560C200 700 700 400 3500 620', text: [['Trung tâm', 1030, 1155, 1]], pos: { 'Quán cơm Mẹ Nấu': [860, 1020], 'Bếp Nhà Quê': [1180, 1200], 'Bún Cô Hạnh': [1080, 930] },
};
const base56 = S => BASE[where(job(S).q)?.[0]] || PLAIN;
const pos56 = (S, s) => s.at || (s.own ? null : base56(S).pos[nameOf(s)]);
/* Đi theo đường: nơi ở xa thì qua trục dọc của nó rồi mới rẽ vào trục ngang chính */
const way56 = ({ y }, A, B) => {
  const out = ([x, v, s]) => s ? [[x, v], [s, v], [s, y]] : [[x, v]];
  if (A[2] && A[2] === B[2]) return [A, [A[2], A[1]], [A[2], B[1]], B];
  if (A[2] || B[2]) { const p = out(A), q = out(B).reverse(), e = p.at(-1), f = q[0]; return [...p, ...(A[2] ? [] : [[e[0], y]]), ...(B[2] ? [] : [[f[0], y]]), ...q]; }
  return [A, A[1] === y ? [B[0], y] : B[1] === y ? [A[0], y] : [A[0], B[1]], B];
};
const DC = d => `var(--color-map-day-${d % 7 + 1})`;
/* Các nơi đang xem: của một ngày, hoặc cả chuyến khi d là -1. Nơi không có toạ độ vẫn giữ số thứ tự của nó */
const all56 = S => trip(S).days.flatMap((l, d) => S.m.d < 0 || S.m.d === d ? l.map((s, i) => ({ s, d, i, p: s.lost ? null : pos56(S, s) })) : []);
const no56 = (S, x) => S.m.d < 0 ? `${x.d + 1}·${x.i + 1}` : x.i + 1;
/* Phút cho mỗi km; xe khách, tàu, máy bay chạy theo lịch riêng nên không ước tính */
const MIN = [12, 3, 2.3, 0, 0, 0, 0, 2.3];
const mins56 = l => { const n = parseFloat(l[2]) * MIN[l[1]]; return n ? Math.max(1, Math.round(n)) : 0; };
const seg56 = (x, y) => { const l = x.s.leg; return x.p && y.p && x.d === y.d && l?.[0] === y.s.id && parseFloat(l[2]) ? l : null; };
const line56 = l => l ? `${I(LEG[l[1]][0])}${LEG[l[1]][1]} · ${mins56(l) ? mins56(l) + ' phút' : 'thời gian chưa xác định'} · ${l[2]}` : 'Không có dữ liệu tuyến đường';
const PICS = { 'Phố cổ': ['hoianst', 'hoian'] };
const num56 = (S, x) => `<em style="background:${DC(x.d)}">${no56(S, x)}</em>`;
STATE.m = () => ({ d: 0, id: 0, up: false });
const card56 = (S, x, k, n) => {
  const s = x.s, nm = nameOf(s), r = RATE[nm], pics = PICS[nm] || [!s.opts && s.img || r?.[0]].filter(Boolean), city = where(job(S).q)?.[0] || 'Chuyến mới';
  return `<div class="nv56"><span>${k + 1}/${n} · Lịch trình</span>${ib('caret-left', 'Nơi trước', a('step56', -1)).replace('<button', `<button ${k ? '' : 'disabled'}`)}${ib('caret-right', 'Nơi sau', a('step56', 1)).replace('<button', `<button ${k < n - 1 ? '' : 'disabled'}`)}</div>
<div class="cd56"><h2>${num56(S, x)}<span>${nm}<small>Ngày ${x.d + 1}${S.cur63 ? ` · ${dayLine(S, x.d)}` : ''} · ${clock(s.t)}</small></span></h2>
<p>${r ? star(r[1], r[2]) : 'Đánh giá: chưa xác định'}<i>•</i>${KIND[kindOf(s)][1]}</p><p>${I('map-pin')}<span>${x.p ? full(ADDR[nm] || city) : 'Không định vị được trên bản đồ'}</span></p>
${pics.length ? `<div class="ph56 n${pics.length}">${pics.map(p => `<i ${IMG(p)}></i>`).join('')}</div>` : ''}
<div class="two"><button type="button" class="btn secondary" ${a('see56', s.id, x.d)}>${S.cur63 ? `${I('arrow-square-out')}Xem chi tiết` : 'Sửa nơi này'}</button><button type="button" class="btn secondary" ${x.p ? '' : 'disabled'} ${a('map57')}>${I('navigation-arrow')}Chỉ đường</button></div></div>`;
};
const list56 = (S, l) => {
  const lost = l.filter(x => !x.p), row = (x, w) => `<button type="button" class="rw56" ${a(x.p ? 'pick56' : 'see56', x.s.id, x.d)}>${num56(S, x)}<span><b>${nameOf(x.s)}</b>${w !== 1 ? '' : `Nơi thứ ${x.i + 1} của ngày ${x.d + 1}`}</span><time>${clock(x.s.t)}</time></button>`;
  return `<div class="ls56" data-k="list56">${l.map((x, i) => `${S.m.d < 0 && !x.i ? `<h3>${dayName(S, x.d)}</h3>` : ''}${x.i ? `<p>${line56(seg56(l[i - 1], x))}</p>` : ''}${row(x)}`).join('')}${lost.length ? `<h3>Không định vị được (${lost.length})</h3>${lost.map(x => row(x, 1)).join('')}` : ''}</div>`;
};
/* Bản đồ nền và tên khu; RD-18 dùng lại để ghim vị trí */
const svg56 = (S, routes) => {
  const b = base56(S), road = (c, d) => `<path class="${c}" d="${d}"/>`, small = b.h.map(([y, x, z]) => `M${x} ${y}H${z}`).join('') + b.v.map(([x, y, z]) => `M${x} ${y}V${z}`).join('');
  return `<svg width="360" height="780" aria-hidden="true" class="${b.all || ''}"><g class="cam"><g transform="rotate(${b.turn} 980 1180)">${b.land ? road('land', b.land) : ''}${b.green ? road('green', b.green) : ''}${(b.river || []).map(d => road('river', d)).join('')}${b.sea ? road('seaf', b.sea) : ''}${road('st', small)}${road('mn', b.main)}${routes}</g></g></svg>${b.text.map(([n, x, y, z]) => `<span class="tx56 ${z ? 'near' : ''}" data-p="${x},${y}">${n}</span>`).join('')}`;
};
SCREEN.tripmap = S => {
  const b = base56(S), t = trip(S), l = all56(S), on = l.filter(x => x.p), k = Math.max(0, l.findIndex(x => x.s.id === S.m.id)), sel = l[k], seen = {}, city = where(job(S).q)?.[0] || 'Chuyến mới';
  return `<div class="m56"><div class="map56" aria-label="Bản đồ, kéo để di chuyển">${svg56(S, l.map((x, i) => { const q = l[i + 1], g = q && seg56(x, q), w = g && way56(b, x.p, q.p).map(p => p.slice(0, 2)).join('L'); return g ? `<path class="rt0" d="M${w}"/><path class="rt" style="stroke:${DC(x.d)}" d="M${w}"/>` : ''; }).join(''))}
${on.map(x => { const c = seen[x.p] = (seen[x.p] || 0) + 1; return `<button type="button" class="pn56 ${S.m.d < 0 ? 'all' : ''} ${x.p[3] ? 'over' : ''}" style="--c:${DC(x.d)};--k:${c - 1}" data-p="${x.p[0]},${x.p[1]}" ${x === sel ? 'aria-current="true"' : ''} aria-label="Nơi ${x.i + 1}, ngày ${x.d + 1}: ${nameOf(x.s)}" ${a('pick56', x.s.id)}><i>${no56(S, x)}</i><span>${x === sel ? `<s>${nameOf(x.s)}<small>${full(ADDR[nameOf(x.s)] || city).split(', ').slice(0, 2).join(', ')}</small><small>Ngày ${x.d + 1}${S.cur63 ? ` · ${dayLine(S, x.d)}` : ''}</small></s>` : nameOf(x.s)}</span></button>`; }).join('')}</div>
<header>${ib('arrow-left', 'Quay lại', a('back'))}<b>${city}</b>${ib('crosshair', 'Thấy hết các nơi', a('fit56'))}</header>
<div class="rail dy56" role="tablist" aria-label="Các ngày" data-k="days56">${[-1, ...t.days.keys()].map(d => `<button type="button" role="tab" aria-selected="${d === S.m.d}" ${a('mday56', d)}>${d < 0 ? 'Tất cả' : dayName(S, d)}</button>`).join('')}</div>
<section class="sh56 ${S.m.up ? 'up' : ''}" aria-label="${S.m.up ? 'Danh sách chặng' : 'Nơi đang xem'}"><button type="button" class="hd56" aria-expanded="${S.m.up}" aria-label="${S.m.up ? 'Thu gọn' : 'Xem danh sách chặng'}" ${a('up56')}></button>
${!l.length ? `<div class="state"><b>Ngày này chưa có hoạt động.</b></div>` : !on.length ? `<div class="state"><b>Chưa có địa điểm nào định vị được trên bản đồ.</b></div>${list56(S, l)}<button type="button" class="btn tonal block" ${a('back')}>Xem dạng danh sách</button>` : S.m.up ? list56(S, l) : card56(S, sel, k, l.length)}</section></div>`;
};
/* Khung nhìn: điểm trên bản đồ ra màn hình bằng x + z * điểm đã xoay */
const spin56 = (S, [x, y]) => { const r = base56(S).turn * Math.PI / 180, u = x - 980, v = y - 1180; return [980 + u * Math.cos(r) - v * Math.sin(r), 1180 + u * Math.sin(r) + v * Math.cos(r)]; };
const fit56 = S => {
  const p = all56(S).filter(x => x.p).map(x => spin56(S, x.p));
  if (!p.length) p.push([980, 1180]);
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  /* Vùng thấy được nằm giữa hàng chọn ngày và tấm dưới lúc cao nhất, chừa chỗ cho thẻ nổi trên ghim */
  const z = Math.min(250 / (x1 - x0 || 1), 130 / (y1 - y0 || 1), 1);
  return { z, x: 180 - z * (x0 + x1) / 2, y: 285 - z * (y0 + y1) / 2 };
};
const cam56 = (app, c) => {
  const m = app.el.querySelector('.map56'); if (!m) return;
  app.S.cam = c; m.classList.toggle('far', c.z < .6);
  m.querySelector('.cam').setAttribute('transform', `translate(${c.x} ${c.y}) scale(${c.z})`);
  m.querySelectorAll('[data-p]').forEach(e => { const [x, y] = spin56(app.S, e.dataset.p.split(',').map(Number)); e.style.transform = `translate(${c.x + c.z * x}px,${c.y + c.z * y}px)`; });
};
/* Lướt tới khung nhìn mới. Vẽ từng nhịp để tuyến và ghim luôn khớp nhau */
const glide56 = (app, to) => {
  const { S } = app, from = S.cam, t0 = performance.now(), run = S.run = {};
  if (app.quiet || matchMedia('(prefers-reduced-motion:reduce)').matches) return cam56(app, to);
  const tick = now => { if (S.run !== run) return; const k = Math.min(1, Math.max(0, now - t0) / 320), e = 1 - (1 - k) ** 3; cam56(app, { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z: from.z + (to.z - from.z) * e }); if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
const at56 = (app, e) => { const r = app.el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const eat56 = () => { const stop = c => c.stopPropagation(); addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 80); };
const pan56 = (app, m) => {
  const { S } = app;
  const zoom = (f, x, y) => { const c = S.cam, z = Math.min(2.4, Math.max(.12, c.z * f)), g = z / c.z; cam56(app, { z, x: x - (x - c.x) * g, y: y - (y - c.y) * g }); };
  /* Một ngón kéo, hai ngón phóng to thu nhỏ, bánh xe chuột cũng phóng */
  const on = new Map(); let moved = false;
  m.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, ...at56(app, e)); }, { passive: false });
  m.addEventListener('pointerdown', e => {
    S.run = null; if (!on.size) moved = false;
    on.set(e.pointerId, at56(app, e));
    if (on.size > 1) return;
    const move = v => {
      const p = on.get(v.pointerId); if (!p) return;
      const q = at56(app, v), o = [...on].find(([id]) => id !== v.pointerId)?.[1], c = S.cam;
      if (!moved && !o && Math.hypot(q[0] - p[0], q[1] - p[1]) < 6) return;
      moved = true; on.set(v.pointerId, q);
      if (o) zoom(Math.hypot(q[0] - o[0], q[1] - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1), (q[0] + o[0]) / 2, (q[1] + o[1]) / 2);
      else cam56(app, { z: c.z, x: c.x + q[0] - p[0], y: c.y + q[1] - p[1] });
    };
    const up = v => { on.delete(v.pointerId); if (on.size) return; ['pointerup', 'pointercancel'].forEach(n => removeEventListener(n, up)); removeEventListener('pointermove', move); if (moved) eat56(app, ); };
    addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, up));
  });
};
SCREEN.tripmap.after = app => {
  const { S } = app, key = S.m.d + ' ' + S.job + ' ' + S.cur63, m = app.el.querySelector('.map56'), sh = app.el.querySelector('.sh56'), old = S.cam;
  const to = old && S.camk === key ? old : fit56(S);
  cam56(app, old || to); if (to !== old && old) glide56(app, to);
  S.camk = key;
  const tab = app.el.querySelector('.dy56 [aria-selected=true]'), rail = tab.parentNode;
  if (tab.offsetLeft + tab.offsetWidth > rail.scrollLeft + 350 || tab.offsetLeft < rail.scrollLeft) rail.scrollLeft = tab.offsetLeft - 16;
  pan56(app, m);
  /* Tấm dưới: vuốt ngang đổi nơi, kéo tay nắm lên xuống để mở hoặc thu danh sách */
  sh.addEventListener('pointerdown', e => {
    if (e.target.closest('.ph56')) return;
    const [x, y] = at56(app, e), grip = e.target.closest('.hd56,.nv56') || !S.m.up;
    const end = v => {
      ['pointerup', 'pointercancel'].forEach(n => removeEventListener(n, end));
      const [p, q] = at56(app, v), dx = p - x, dy = q - y;
      if (v.type !== 'pointerup' || Math.max(Math.abs(dx), Math.abs(dy)) < 40 || !sh.isConnected) return;
      if (Math.abs(dx) > Math.abs(dy)) { if (!S.m.up) { eat56(); ACT.step56(app, dx < 0 ? 1 : -1); } } else if (grip && (dy < 0) !== S.m.up) { eat56(); ACT.up56(app); }
    };
    ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, end));
  });
};
/* Chọn một nơi: bản đồ đứng yên nếu ghim đã thấy rõ, bị che hoặc ra ngoài thì dời tới */
const pick56 = (app, id) => {
  const { S } = app; S.m.id = id; S.m.up = false; app.draw();
  const x = all56(S).find(x => x.s.id === id); if (!x?.p) return;
  const [u, v] = spin56(S, x.p), c = S.cam, X = c.x + c.z * u, Y = c.y + c.z * v, low = 780 - app.el.querySelector('.sh56').offsetHeight - 40;
  if (X < 30 || X > 330 || Y < 235 || Y > low) glide56(app, { z: c.z, x: c.x + 180 - X, y: c.y + (235 + low) / 2 - Y });
};
Object.assign(ACT, {
  map56(app, id) { const { S } = app; app.close(); S.run = null; S.m = { d: S.day, id: typeof id === 'number' ? id : 0, up: false }; S.cam = null; app.stack.push({ n: 'tripmap' }); app.draw(); },
  pick56(app, id) { pick56(app, id); },
  step56(app, by) { const l = all56(app.S), k = Math.max(0, l.findIndex(x => x.s.id === app.S.m.id)) + by; if (l[k]) pick56(app, l[k].s.id); },
  mday56(app, d) { Object.assign(app.S.m, { d, id: 0 }); app.draw(); },
  up56(app) { app.S.m.up = !app.S.m.up; app.draw(); },
  fit56(app) { glide56(app, fit56(app.S)); },
  /* Mở từ chi tiết hoạt động thì quay lại chính màn đó, không chồng thêm */
  see56(app, id, d) { if (app.S.job === 'xem') return ACT.place06(app, nameOf(trip(app.S).days[d].find(s => s.id === id))); app.S.day = d; if (!app.S.cur63) return ACT.edit63(app, id); if (app.stack.at(-2)?.n === 'stop') app.stack.pop(), app.stack.pop(); ACT.stop57(app, id); },
});
const on56 = (f, g) => app => { kept63(app); f?.(app); tap(app, '[data-a*=map56]'); g?.(app); };
MAN.push(['56', 'Bản đồ chuyến đi', 'home', [
  ['', 'Các nơi trong ngày', on56()],
  ['b', 'Một nơi khác được chọn', on56(null, app => { tap(app, '[data-a*=step56][aria-label="Nơi sau"]'); })],
  ['c', 'Danh sách chặng', on56(null, app => tap(app, '.hd56'))],
  ['d', 'Cả chuyến', on56(null, app => tap(app, '.dy56 button'))],
  ['e', 'Có nơi không định vị được', on56(app => { list63(app.S)[2].lost = true; }, app => tap(app, '.hd56'))],
  ['f', 'Giao diện tối', on56(app => ACT.dark39(app))],
]]);
