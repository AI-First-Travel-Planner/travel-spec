/* RD-64 Chi phí ước tính: tổng, so với ngân sách, từng nhóm chạm để xem cách tính và nguồn, phần chưa gồm. Số ở đây cũng là số hiện ở màn so sánh phương án */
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
/* Cách tính và nguồn theo nhóm. Máy chủ chưa trả từng khoản, nên nhóm mở ra không có danh sách khoản */
const SRC64 = '<p class="tp64">Nguồn: Nguồn dữ liệu địa điểm, cập nhật 20/10/2026</p>', TOP64 = '<p class="tp64">Tính theo lựa chọn dùng để tính chi phí</p>';
const HOW64 = ['<p class="tp64">Chưa tính đường từ nhà tới điểm đến và về.</p><p class="tp64">Nguồn: Dịch vụ tuyến đường</p>', TOP64 + SRC64, TOP64 + SRC64, SRC64, SRC64, '<p class="tp64">10% các khoản đã biết, làm tròn lên 1.000 ₫.</p>'];
/* Lịch đã lưu sửa ngân sách, số người ở RD-31; phương án đang xem thì chỉ xem */
SCREEN.cost = S => {
  const t = trip(S), { j } = t, c = cost64(t), b = j.money, over = b && c.total > b, max = Math.max(c.total, b || 0), w = v => `${(v / max * 100).toFixed(2)}%`, own = S.cur63, far = t.far64, less = c.miss.length || far;
  const row = (k, ic, n, sum, sub) => `<div class="g64 ${S.c64 === k ? 'on' : ''}" style="--c:${DC(k)}"><button type="button" aria-expanded="${S.c64 === k}" ${a('open64', k)}><i>${I(ic)}</i><span><b>${n}</b>${sub}</span><strong>${sum}</strong>${I('caret-down')}</button><div class="more" ${S.c64 === k ? '' : 'inert'}><div>${HOW64[k]}</div></div></div>`;
  const no = '<small class="far64">Chưa gồm chi phí di chuyển liên tỉnh</small>';
  return `<div class="c64"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Chi phí ước tính</h1></header><div class="scroll" data-k="c64">
${t.old64 ? `<div class="old64" role="status">${I('warning-circle', 1)}<span>Chi phí có thể đã cũ.</span><button type="button" class="btn text" ${a('again64')}>Thử lại</button></div>` : ''}<section class="sum64"><p>${c.n} người, ${t.days.length} ngày${less ? '<em>Ước tính chưa đủ</em>' : ''}</p><b>${money(c.total)}</b>${far ? no : ''}
<div class="bar64" aria-hidden="true">${c.rows.filter(r => r.sum).map(r => `<i style="width:${w(r.sum)};background:${DC(r.k)}"></i>`).join('')}<i style="width:${w(c.spare)};background:${DC(5)}"></i>${over ? `<u style="left:${w(b)}"></u>` : ''}</div>
${b ? `<div class="bd64 ${over ? 'over' : ''}"><span>${over ? I('warning-circle', 1) : I('check-circle', 1)}<b>${over ? `Vượt ngân sách ${money(c.total - b)}` : far ? 'Phần đã tính nằm trong ngân sách' : 'Trong ngân sách'}</b>${over ? `Ngân sách ${money(b)}` : `Còn ${money(b - c.total)}`}${far ? no : ''}</span>${own ? ib('pencil-simple', 'Sửa ngân sách', a('info64')) : ''}</div>` : ''}</section>
${ppl(j) ? '' : own ? `<button type="button" class="nt64" ${a('info64')}>${I('users')}<span><b>Tạm tính 1 người</b>Nhập số người để tính đúng hơn</span>${I('caret-right')}</button>` : `<div class="nt64">${I('users')}<span><b>Tạm tính 1 người</b></span></div>`}
<div class="gs64">${c.rows.map(r => row(r.k, GROUP64[r.k][0], GROUP64[r.k][1], r.sum || !r.miss ? money(r.sum) : 'chưa gồm', r.miss && r.sum ? 'Có khoản chưa gồm' : '')).join('')}${row(5, 'shield-check', 'Dự phòng', money(c.spare), '')}</div>
<p class="ft64">Chi phí ước tính, không phải giá đặt dịch vụ.</p></div></div>`;
};
/* Tấm ngân sách này RD-22 còn dùng; RD-64 không mở nữa */
OVER.money64 = S => form57('Ngân sách cả chuyến', '', cash(trip(S).j.money), 'set64', 'Lưu ngân sách');
SCREEN.cost.input = SCREEN.stop.input;
Object.assign(ACT, {
  /* Đổi lớp tại chỗ để nhóm mở ra mượt */
  open64(app, k) { const { S } = app; S.c64 = S.c64 === k ? -1 : k; app.el.querySelectorAll('.g64').forEach(g => { const b = g.firstChild, on = JSON.parse(b.dataset.a)[1] === S.c64; g.classList.toggle('on', on); b.setAttribute('aria-expanded', on); g.lastChild.inert = !on; }); },
  money64(app) { form(app, 'money64'); },
  set64(app) { trip(app.S).j.money = cash57(app); done57(app, 'Đã lưu ngân sách'); },
  info64(app) { ACT.info31(app); },
  again64(app) { trip(app.S).old64 = false; app.draw(); },
  cost64(app) { app.close(); app.S.c64 = -1; app.stack.push({ n: 'cost' }); app.draw(); },
});
const on64 = f => app => { kept63(app); const t = trip(app.S); t.j.money = 2000000; f?.(t, app); ACT.cost64(app); };
MAN.push(['64', 'Chi phí ước tính', 'home', [
  ['', 'Trong ngân sách', on64()],
  ['b', 'Mở một nhóm', app => { on64()(app); ACT.open64(app, 1); }],
  ['c', 'Vượt ngân sách', on64(t => { t.j.money = 1000000; })],
  ['d', 'Tạm tính 1 người, thiếu giá', on64(t => { t.j.n = 'Nhóm bạn'; t.days[1].push({ id: ++uid, kind: 'spot', name: 'Rừng dừa Bảy Mẫu', t: 1200, len: 60 }); })],
  ['g', 'Phương án đang xem, chỉ xem', app => { plan63(app); trip(app.S).j.money = 2000000; ACT.cost64(app); }],
  ['h', 'Chưa gồm di chuyển liên tỉnh', on64(t => { t.far64 = true; })],
  ['i', 'Đọc lại chi phí bị lỗi', on64(t => { t.old64 = true; })],
]]);
