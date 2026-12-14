/* RD-18 Thêm vào lịch: tấm trượt mở từ nút cộng, chọn nơi tham quan, quán ăn, chỗ ở hoặc tour rồi xếp vào ngày. Bố cục theo OnDetour; thêm giờ mở cửa, thời lượng và mục chưa xếp giờ của travel-connect */
/* Dữ liệu địa điểm minh hoạ: tên, giờ mở cửa, thời lượng (phút), cách bao xa. null là nguồn không có */
const SITE = {
  'Hội An': [['Phố cổ', [420, 1050], 120, '300 m'], ['Chùa Cầu', [420, 1050], 60, '650 m'], ['Chợ Hội An', [360, 1080], 60, '500 m'], ['Làng gốm Thanh Hà', [480, 1050], 90, '3 km'], ['Làng rau Trà Quế', [420, 1080], 120, '3,5 km'], ['Biển An Bàng', null, 120, '5 km'], ['Ngũ Hành Sơn', [420, 1050], 120, '20 km'], ['Biển Mỹ Khê', null, 120, '25 km'], ['Bảo tàng Chăm', [450, 1020], 90, '28 km'], ['Cầu Rồng', null, null, '29 km'], ['Bán đảo Sơn Trà', null, 180, '34 km']],
  'Vũng Tàu': [['Bãi Sau', null, 120, '1 km'], ['Bãi Trước', null, 90, '1,5 km'], ['Hải đăng', [420, 1020], 60, '2 km'], ['Tượng Chúa Kitô', [435, 1005], 90, '3 km'], ['Mũi Nghinh Phong', null, null, '3,5 km'], ['Hòn Bà', null, null, '4 km'], ['Bạch Dinh', [450, 1020], 60, '2 km'], ['Chợ Xóm Lưới', [360, 1140], 60, '900 m']],
  'Đà Nẵng': [['Biển Mỹ Khê', null, 120, '3 km'], ['Cầu Rồng', null, null, '1 km'], ['Bảo tàng Chăm', [450, 1020], 90, '800 m'], ['Bán đảo Sơn Trà', null, 180, '10 km']],
  ...Object.fromEntries(Object.entries({ 'Huế': ['Đại Nội', 'Chùa Thiên Mụ', 'Lăng Khải Định'], 'Đà Lạt': ['Hồ Xuân Hương', 'Chợ Đà Lạt', 'Thác Datanla'], 'Nha Trang': ['Tháp Bà Ponagar', 'Hòn Chồng', 'Chợ Đầm'], 'Hà Nội': ['Hồ Hoàn Kiếm', 'Văn Miếu', 'Chợ Đồng Xuân'], 'Hà Tiên': ['Thạch Động', 'Mũi Nai', 'Chợ Hà Tiên'], 'Hồ Chí Minh': ['Chợ Bến Thành', 'Dinh Độc Lập', 'Bưu điện Thành phố'], 'Sài Gòn': ['Chợ Bến Thành', 'Dinh Độc Lập', 'Bưu điện Thành phố'] }).map(([c, l]) => [c, l.map(n => [n, null, null, ''])])),
};
Object.assign(ADDR, { 'Chợ Hội An': 'Trần Quý Cáp, Minh An, Hội An', 'Ngũ Hành Sơn': '81 Huyền Trân Công Chúa, Ngũ Hành Sơn, Đà Nẵng', 'Bãi Trước': 'Quang Trung, Phường 1, Vũng Tàu', 'Mũi Nghinh Phong': 'Đường Hạ Long, Phường 2, Vũng Tàu', 'Bạch Dinh': '4 Trần Phú, Phường 1, Vũng Tàu', 'Chợ Xóm Lưới': 'Nguyễn Công Trứ, Phường 1, Vũng Tàu' });
const city18 = S => where(job(S).q)?.[0] || 'Chuyến mới';
const KINDS = [['Tham quan', 'Địa điểm'], ['Ăn uống', 'Quán ăn'], ['Chỗ ở', 'Chỗ ở'], ['Tour', 'Tour']];
/* Mọi nơi của điểm đến, cùng một dạng: k là loại theo KINDS, type là loại theo KIND */
const data18 = S => {
  const c = city18(S), L = LOCAL[c] || ANY, seen = {};
  return [
    ...(SITE[c] || []).map(([n, open, len, km]) => ({ n, k: 0, type: kindOf({ name: n }), open, len, km })),
    ...[...L.eat.map(([n], i) => [n, AWAY[i].slice(5)]), ...(EATS[c] || []).map(x => [x[0], x[4]])].filter(([n]) => !seen[n] && (seen[n] = 1)).map(([n, km]) => ({ n, k: 1, type: 0, open: [390, 1260], len: 60, km })),
    ...L.bed.map(([n, p], i) => ({ n, k: 2, type: 1, price: p * 1000, km: AWAY[i].slice(5), o: i })),
    ...(TOUR[c] || []).map(([n, img, price, s5, cnt]) => ({ n, k: 3, type: 7, img, price, r: [img, s5, cnt], open: null, len: TINFO[n].len || null })),
  ];
};
const info18 = (S, n) => data18(S).find(x => x.n === n);
const bare18 = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim();
STATE.add = () => ({ k: 0, q: '', name: '', at: null, old: [] });
const row18 = (S, x) => {
  const r = x.r || RATE[x.n], img = x.img || r?.[0], t = trip(S), bed = x.k === 2 && t.bed.opts[t.bed.o][0] === x.n, d = x.k === 2 ? -1 : t.days.findIndex(l => l.some(s => nameOf(s) === x.n));
  const open = x.k > 1 ? `${money(x.price)}${x.k === 2 ? ' một đêm' : ''}` : x.open ? `Mở cửa ${x.open.map(clock).join('–')}` : 'Chưa có giờ mở cửa';
  return `<button type="button" class="rw18" ${bed ? 'aria-current="true" disabled' : ''} ${a(x.k === 2 ? 'bed18' : x.k === 3 ? 'tour18' : 'pick18', x.k === 2 ? x.o : x.n)}><i ${img ? IMG(img) : ''}>${img ? '' : I(KIND[x.type][0])}</i><span><b>${x.n}</b>${x.k === 3 ? '' : `<small>${full(ADDR[x.n] || city18(S))}</small>`}<em>${r ? star(r[1], r[2]) : ''}${x.km ? `<u>${x.km}</u>` : ''}</em>${open}${x.len === null ? '<br>Chưa có thời lượng' : x.k === 3 ? ` · ${long(x.len)}` : ''}${d >= 0 ? `<strong>${I('check')}Đã có trong ngày ${d + 1}</strong>` : bed ? `<strong>${I('check')}Đang chọn</strong>` : ''}</span>${I('caret-right')}</button>`;
};
/* Đang gõ thì tìm trong mọi loại; chưa gõ thì theo loại đang chọn */
const res18 = S => {
  const { k, q, old } = S.add, c = city18(S), t = trip(S), all = data18(S), l = q.trim() ? all.filter(x => bare18(x.n).includes(bare18(q))) : all.filter(x => x.k === k);
  if (q.trim()) return l.length ? l.map(x => row18(S, x)).join('') : `<div class="state">${mascot('oops', 'still')}<b>Không tìm thấy địa điểm phù hợp trong dữ liệu của ${c}.</b></div>`;
  return `<div class="opt kd18">${KINDS.map(([n], i) => `<button type="button" class="chip" aria-pressed="${i === k}" ${a('kind18', i)}>${n}</button>`).join('')}</div>
${old.length ? `<div class="od18"><h3>Tìm gần đây</h3><button type="button" class="btn text" ${a('wipe18')}>Xoá hết</button></div><div class="opt">${old.map((x, i) => `<button type="button" class="chip" ${a('old18', i)}>${I('clock')}${esc(x)}</button>`).join('')}</div>` : ''}
${t.ideas.length && k < 2 ? `<h3>Chưa xếp giờ</h3>${t.ideas.map((n, i) => `<button type="button" class="rw18" ${a('put63', i)}><i>${I('hourglass')}</i><span><b>${esc(n)}</b>Chọn ngày và giờ để đưa vào lịch</span>${I('caret-right')}</button>`).join('')}` : ''}
<h3>${['Nơi gợi ý', 'Quán ăn gợi ý', 'Chỗ ở gợi ý', 'Tour gợi ý'][k]}</h3>${l.length ? l.map(x => row18(S, x)).join('') : `<p>Chưa có dữ liệu của ${c}. Bạn có thể nhập thủ công.</p>`}`;
};
const head18 = (S, h) => `<div class="sh"><b>${h}<small>Thêm vào ngày ${S.day + 1}</small></b>${ib('x', 'Đóng', a('close'))}</div>`;
OVER.add18 = S => `<section class="osheet a18" role="dialog" aria-label="Thêm vào lịch">${head18(S, `${KINDS[S.add.k][1]} tại ${city18(S)}`)}
<label class="se18">${I('magnifying-glass')}<input class="q18" type="text" aria-label="Tìm địa điểm" placeholder="Nhập tên địa điểm" value="${esc(S.add.q)}"><button type="button" class="iconbtn" aria-label="Xoá chữ đang tìm" ${S.add.q ? '' : 'hidden'} ${a('clear18')}>${I('x')}</button></label>
<div class="rs18" data-k="rs18">${res18(S)}</div>
<footer class="two"><button type="button" class="btn secondary" ${a('pin18')}>${I('map-pin-plus')}Ghim vị trí</button><button type="button" class="btn secondary" ${a('hand18')}>${I('note-pencil')}Nhập thủ công</button></footer></section>`;
OVER.hand18 = S => `<section class="osheet a18" role="dialog" aria-label="Nhập thủ công">${head18(S, 'Nhập thủ công')}
<button type="button" class="btn text bk18" ${a('find18')}>${I('arrow-left')}Quay lại tìm kiếm</button>
<div class="rs18"><h3>Tên hoạt động</h3><input class="nm18" aria-label="Tên hoạt động" maxlength="60" placeholder="Nhập tên hoạt động" value="${esc(S.add.name)}"><div class="opt">${['Đi dạo', 'Mua sắm', 'Gặp bạn bè'].map(n => `<button type="button" class="chip" ${a('name18', n)}>${n}</button>`).join('')}</div>
<button type="button" class="pr18" ${a('pin18')}><i>${I(S.add.at ? 'check' : 'map-pin-plus')}</i><span><b>${S.add.at ? 'Đã ghim vị trí' : 'Ghim vị trí trên bản đồ'}</b>${S.add.at ? 'Chạm để ghim lại' : 'Chưa ghim thì nơi này không hiện trên bản đồ'}</span>${I('caret-right')}</button></div>
<footer><button type="button" class="btn primary block" ${S.add.name.trim() ? '' : 'disabled'} ${a('next18')}>Chọn ngày và giờ</button></footer></section>`;
/* Ghim đứng giữa, kéo bản đồ bên dưới */
OVER.pin18 = S => `<section class="pin18" role="dialog" aria-label="Ghim vị trí"><div class="map56" aria-label="Bản đồ, kéo để chọn chỗ">${svg56(S, '')}</div><div class="mk18" aria-hidden="true">${I('map-pin', 1)}</div>
<header>${ib('arrow-left', 'Quay lại', a('unpin18'))}<b>${city18(S)}</b></header><footer><p>Kéo bản đồ để đưa ghim tới đúng chỗ</p><button type="button" class="btn primary block" ${a('set18')}>Ghim ở đây</button></footer></section>`;
const type18 = SCREEN.itinerary.input;
SCREEN.itinerary.input = SCREEN.detail.input = (app, e) => {
  type18(app, e);
  const { S } = app;
  if (e.matches('.q18')) { S.add.q = e.value; app.el.querySelector('.rs18').innerHTML = res18(S); app.el.querySelector('.se18 .iconbtn').hidden = !e.value; }
  if (e.matches('.nm18')) { S.add.name = e.value; app.el.querySelector('.a18 footer .btn').disabled = !e.value.trim(); }
};
/* Chỉ nhớ chữ đã tìm ra nơi người dùng chọn */
const keep18 = S => { const q = S.add.q.trim(); if (q) S.add.old = [q, ...S.add.old.filter(o => o !== q)].slice(0, 4); };
const show18 = (app, n) => { app.open(n); const x = app.el.querySelector('.a18'); if (x) x.style.animation = 'none'; };
Object.assign(ACT, {
  add18(app, k) { app.close(); Object.assign(app.S.add, { k, q: '', name: '', at: null }); app.open('add18'); },
  kind18(app, k) { app.S.add.k = k; show18(app, 'add18'); },
  clear18(app) { app.S.add.q = ''; show18(app, 'add18'); app.el.querySelector('.q18').focus(); },
  old18(app, i) { app.S.add.q = app.S.add.old[i]; show18(app, 'add18'); },
  wipe18(app) { app.S.add.old = []; show18(app, 'add18'); },
  pick18(app, n) { const { S } = app, x = info18(S, n); keep18(S); new63(app, n, -1, x.img || RATE[n]?.[0], x.type); },
  tour18(app, n) { keep18(app.S); ACT.tour19(app, n); },
  bed18(app, o) { const b = trip(app.S).bed, old = b.o; b.o = o; app.close(); app.draw(); app.toast(`Đã đổi chỗ ở sang ${b.opts[o][0]}`, () => { b.o = old; }); },
  hand18(app) { if (app.S.add.q.trim() && !info18(app.S, app.S.add.q)) app.S.add.name ||= app.S.add.q.trim(); show18(app, 'hand18'); },
  find18(app) { show18(app, 'add18'); },
  name18(app, n) { app.S.add.name = n; show18(app, 'hand18'); },
  next18(app) { const { name, at } = app.S.add; new63(app, name.trim(), -1, 0, undefined); Object.assign(app.S.ed.s, { at, own: true }); },
  pin18(app) { app.S.run = null; app.open('pin18'); const p = spin56(app.S, app.S.add.at || [980, 1180]), z = .8; cam56(app, { z, x: 180 - z * p[0], y: 360 - z * p[1] }); pan56(app, app.el.querySelector('.map56')); },
  unpin18(app) { show18(app, 'hand18'); },
  set18(app) { const { S } = app, c = S.cam, r = -base56(S).turn * Math.PI / 180, u = (180 - c.x) / c.z - 980, v = (360 - c.y) / c.z - 1180; S.add.at = [980 + u * Math.cos(r) - v * Math.sin(r), 1180 + u * Math.sin(r) + v * Math.cos(r)]; show18(app, 'hand18'); },
  len18(app, m, b) { app.S.ed.s.len = m; rest63(app, b); },
  sug18(app, t, b) { app.S.ed.s.t = t; rest63(app, b); },
});
const on18 = (k, f) => app => { kept63(app); tap(app, '.fab63'); tap(app, `[data-a='["add18",${k}]']`); f?.(app); };
const key18 = (app, q, v) => { const e = app.el.querySelector(q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
MAN.push(['18', 'Thêm vào lịch', 'home', [
  ['', 'Nơi tham quan', on18(0)],
  ['b', 'Quán ăn', on18(1)],
  ['c', 'Chỗ ở', on18(2)],
  ['d', 'Tour', on18(3)],
  ['e', 'Gõ để tìm', on18(0, app => key18(app, '.q18', 'bien'))],
  ['f', 'Nơi chưa có thời lượng', on18(3, app => { app.el.querySelectorAll('.rw18')[1].click(); tap(app, '.t19 .primary'); })],
  ['g', 'Nhập thủ công', on18(0, app => { tap(app, '[data-a*=hand18]'); key18(app, '.nm18', 'Thăm nhà cô Ba'); })],
  ['h', 'Ghim vị trí', on18(0, app => tap(app, '[data-a*=pin18]'))],
]]);
