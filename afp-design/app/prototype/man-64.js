/* RD-64 Chi phí ước tính: tổng, so với ngân sách, từng nhóm chạm để xem chi tiết, phần chưa gồm. Số ở đây cũng là số hiện ở màn so sánh phương án */
/* Giá vé minh hoạ mỗi người; 0 là vào cửa tự do, không có trong bảng là nguồn chưa có giá */
const TICK = { 'Phố cổ': 120000, 'Chùa Cầu': 0, 'Làng rau Trà Quế': 35000, 'Làng gốm Thanh Hà': 50000, 'Bảo tàng Chăm': 60000, 'Lớp nấu ăn Trà Quế': 350000, 'Cầu Rồng': 0, 'Bán đảo Sơn Trà': 0, 'Hải đăng': 10000, 'Tượng Chúa Kitô': 0, 'Bạch Dinh': 15000, 'Mũi Nghinh Phong': 0 };
const FREE64 = /^(dạo|cà phê|chợ|mua|về|nghỉ|biển|bãi|đi dạo|một điểm ngắm|gặp|cẩm nam|chè)/i;
/* Tiền đi một chặng: xe máy và ô tô tính xăng, taxi có giá mở cửa. Phương tiện khác chưa có giá */
const fee58 = l => { const km = parseFloat(l?.[2]), r = { 0: 0, 1: 3000, 2: 5000, 7: 15000 }[l?.[1]]; return r == null || !km ? null : Math.ceil(Math.max(km * r, l[1] === 7 ? 30000 : 0) / 1000) * 1000; };
const ppl = j => j.p || { 'Một mình': 1, '2 người': 2 }[j.n] || 0;
const GROUP64 = [['bus', 'Di chuyển'], ['bed', 'Lưu trú'], ['fork-knife', 'Ăn uống'], ['ticket', 'Vé tham quan'], ['motorcycle', 'Gửi xe']];
const cost64 = t => {
  const n = ppl(t.j) || 1, days = t.days, nights = days.length - 1, rooms = Math.ceil(n / 2), bed = t.bed.opts[t.bed.o], park = { 1: 0, 2: 0 }, go = [], eat = [], see = [];
  days.forEach((day, d) => {
    day.forEach((s, i) => {
      const x = day[i + 1], l = x && s.leg?.[0] === x.id ? s.leg : null, f = fee58(l), p = s.opts || s.food || s.type === 0 ? 0 : s.budget ?? (PRICE19[s.name] ?? TICK[s.name] ?? (FREE64.test(s.name) ? 0 : null));
      if (x && f !== 0) go.push([`${nameOf(s)} – ${nameOf(x)}`, f, l ? LEG[l[1]][1] : '']);
      if (l && park[l[1]] != null) park[l[1]]++;
      if (p !== 0) see.push([nameOf(s), s.budget ?? (p && p * n), s.budget == null && p ? `${n} người × ${money(p)}` : '']);
    });
    moves58(day).forEach(m => go.push([`${esc(m.from)} – ${esc(m.to)}`, null, LEG[m.k][1]]));
    const e = day.find(s => s.opts), v = e && e.opts[e.o][1] * 1000;
    eat.push([`Ngày ${d + 1}`, v ? v * n * 3 : null, v ? `${n} người × 3 bữa × ${money(v)}` : '']);
  });
  const items = [go, nights ? [[bed[0], bed[1] * 1000 * rooms * nights, `${rooms} phòng × ${nights} đêm`]] : [], eat, see, [park[1] && ['Xe máy', park[1] * 5000, `${park[1]} lần`], park[2] && ['Ô tô', park[2] * 20000, `${park[2]} lần`]].filter(Boolean)];
  const rows = items.map((l, k) => ({ k, l, sum: l.reduce((a, x) => a + (x[1] || 0), 0), miss: l.filter(x => x[1] == null).length })).filter(r => r.l.length);
  const known = rows.reduce((a, r) => a + r.sum, 0), spare = Math.ceil(known / 10000) * 1000;
  return { n, rows, spare, total: known + spare, miss: rows.filter(r => r.miss).map(r => GROUP64[r.k][1].toLowerCase()) };
};
const total = t => cost64(t).total;
STATE.c64 = () => -1;
SCREEN.cost = S => {
  const t = trip(S), { j } = t, c = cost64(t), b = j.money, over = b && c.total > b, max = Math.max(c.total, b || 0), w = v => `${(v / max * 100).toFixed(2)}%`;
  const row = (k, ic, n, sum, sub, body) => `<div class="g64 ${S.c64 === k ? 'on' : ''}" style="--c:${DC(k)}"><button type="button" aria-expanded="${S.c64 === k}" ${a('open64', k)}><i>${I(ic)}</i><span><b>${n}</b>${sub}</span><strong>${sum}</strong>${I('caret-down')}</button><div class="more" ${S.c64 === k ? '' : 'inert'}><div>${body}</div></div></div>`;
  return `<div class="c64"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Chi phí ước tính</h1></header><div class="scroll" data-k="c64">
<section class="sum64"><p>${c.n} người, ${t.days.length} ngày${c.miss.length ? '<em>Ước tính chưa đủ</em>' : ''}</p><b>${money(c.total)}</b>
<div class="bar64" aria-hidden="true">${c.rows.map(r => `<i style="width:${w(r.sum)};background:${DC(r.k)}"></i>`).join('')}<i style="width:${w(c.spare)};background:${DC(5)}"></i>${over ? `<u style="left:${w(b)}"></u>` : ''}</div>
${b ? `<div class="bd64 ${over ? 'over' : ''}"><span>${over ? I('warning-circle', 1) : I('check-circle', 1)}<b>${over ? `Vượt ngân sách ${money(c.total - b)}` : 'Trong ngân sách'}</b>${over ? `Ngân sách ${money(b)}` : `Còn ${money(b - c.total)}`}</span>${ib('pencil-simple', 'Sửa ngân sách', a('money64'))}</div>${over ? `<button type="button" class="btn tonal block" ${a('save64')}>${I('sparkle', 1)}Nhờ AI tiết kiệm hơn</button>` : ''}` : `<button type="button" class="btn tonal block" ${a('money64')}>Đặt ngân sách</button>`}</section>
${ppl(j) ? '' : `<button type="button" class="nt64" ${a('ppl64')}>${I('users')}<span><b>Tạm tính 1 người</b>Nhập số người để tính đúng hơn</span>${I('caret-right')}</button>`}
<div class="gs64">${c.rows.map(r => row(r.k, GROUP64[r.k][0], GROUP64[r.k][1], r.sum || !r.miss ? money(r.sum) : 'chưa gồm', r.miss && r.sum ? `${r.miss} khoản chưa gồm` : '', r.l.map(([n, v, s]) => `<p><span>${n}${s ? `<small>${s}</small>` : ''}</span><b>${v == null ? 'chưa gồm' : money(v)}</b></p>`).join('') + (r.k ? '' : '<p class="tp64">Chưa tính đường từ nhà tới điểm đến và về.</p>'))).join('')}${row(5, 'shield-check', 'Dự phòng', money(c.spare), '', '<p class="tp64">10% các khoản đã biết, làm tròn lên 1.000 ₫.</p>')}</div>
<p class="ft64">Chi phí ước tính, không phải giá đặt dịch vụ.<br>Nguồn: dữ liệu tham khảo, cập nhật 10/12/2026</p></div></div>`;
};
OVER.money64 = S => form57('Ngân sách cả chuyến', '', cash(trip(S).j.money), 'set64', 'Lưu ngân sách');
OVER.ppl64 = S => { const n = S.p64; return sheet63('Chuyến này mấy người?', '', `<div class="step63"><span>Số người</span><button type="button" class="iconbtn" aria-label="Bớt một người" ${n < 2 ? 'disabled' : ''} ${a('step64', -1)}>−</button><b aria-live="polite">${n}</b><button type="button" class="iconbtn" aria-label="Thêm một người" ${n > 19 ? 'disabled' : ''} ${a('step64', 1)}>+</button></div><button type="button" class="btn primary block" ${a('okppl64')}>Xong</button>`, 'p64'); };
SCREEN.cost.input = SCREEN.stop.input;
Object.assign(ACT, {
  /* Đổi lớp tại chỗ để nhóm mở ra mượt */
  open64(app, k) { const { S } = app; S.c64 = S.c64 === k ? -1 : k; app.el.querySelectorAll('.g64').forEach(g => { const b = g.firstChild, on = JSON.parse(b.dataset.a)[1] === S.c64; g.classList.toggle('on', on); b.setAttribute('aria-expanded', on); g.lastChild.inert = !on; }); },
  money64(app) { form(app, 'money64'); },
  set64(app) { trip(app.S).j.money = cash57(app); done57(app, 'Đã lưu ngân sách'); },
  ppl64(app) { app.S.p64 = ppl(trip(app.S).j) || 2; app.open('ppl64'); },
  step64(app, by) { app.S.p64 += by; still58(app, 'ppl64'); },
  okppl64(app) { trip(app.S).j.p = app.S.p64; app.close(); app.draw(); },
  /* Lịch đã lưu thì tìm cách rẻ hơn ngay trên lịch đó; phương án đang xem thì lên lịch lại */
  save64(app) { if (app.S.cur63) return ACT.run65(app, 'cheap'); app.open('redo'); [...app.el.querySelectorAll('.osheet .chip')].find(x => x.textContent === 'Tiết kiệm hơn').setAttribute('aria-pressed', true); },
  cost64(app) { app.close(); app.S.c64 = -1; app.stack.push({ n: 'cost' }); app.draw(); },
});
const on64 = f => app => { kept63(app); f?.(trip(app.S), app); ACT.cost64(app); };
MAN.push(['64', 'Chi phí ước tính', 'home', [
  ['', 'Chưa đặt ngân sách', on64()],
  ['b', 'Trong ngân sách, mở một nhóm', app => { on64(t => { t.j.money = 2000000; })(app); ACT.open64(app, 1); }],
  ['c', 'Vượt ngân sách', on64(t => { t.j.money = 1000000; })],
  ['d', 'Thiếu số người và giá vé', app => { ready(app); const j = app.S.jobs[0]; j.n = 'Nhóm bạn'; j.sel = 1; ACT.go(app, 'detail'); ACT.cost64(app); ACT.open64(app, 3); }],
  ['e', 'Đặt ngân sách', app => { on64()(app); tap(app, '[data-a*=money64]'); const e = app.el.querySelector('.mn57'); e.value = '2000000'; SCREEN.cost.input(app, e); }],
  ['f', 'Nhập số người', app => { on64(t => { t.j.n = 'Cả nhà'; })(app); tap(app, '[data-a*=ppl64]'); }],
]]);
