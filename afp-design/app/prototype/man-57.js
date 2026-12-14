/* RD-57 Chi tiết hoạt động: mở từ thẻ trong lịch trình đã lưu. Bố cục theo OnDetour; thêm Cố định, cảnh báo giờ và liên kết nhà cung cấp của travel-connect */
/* Nơi có điểm đánh giá: ảnh, điểm, số lượt */
const RATE = Object.fromEntries([HOT, NEAR, EATS].flatMap(x => Object.values(x).flat()).map(x => [x[0], [x[1], x[2], x[3]]]));
const stop57 = S => list63(S).find(s => s.id === S.stop);
const kindOf = s => s.type ?? (s.opts || s.food ? 0 : /biển|bãi/i.test(s.name) ? 2 : 3);
const num57 = n => n.toLocaleString('vi-VN');
/* Khoản chi của một nơi lấy từ tab Chi tiêu của chuyến đi */
const paid57 = (S, s) => pays22(job(S)).filter(x => x.at === s.id);
/* Giờ gần nhất không trùng nơi khác và nằm trong giờ mở cửa; không có thì không gợi ý */
const free57 = (s, day) => {
  const fit = t => t >= 0 && t + s.len <= 1425 && !warn({ ...s, t }, day).some(w => !w.startsWith('Chưa'));
  for (let k = 15; k < 1440; k += 15) { if (fit(s.t + k)) return s.t + k; if (fit(s.t - k)) return s.t - k; }
};
const chip57 = (ic, t, act, label, more = 1) => `<button type="button" class="chip" aria-label="${label}: ${t}" ${act}>${I(ic)}${t}${more ? I('caret-down') : ''}</button>`;
const list57 = (h, l, none, k) => `<h2 class="sec">${h}</h2>${l?.length ? l.map((x, i) => `<div class="ln57"><span>${esc(x.n)}</span>${x.v ? `<b>${money(x.v)}</b>` : ''}${ib('x', `Xoá ${esc(x.n)}`, a('drop57', k, i))}</div>`).join('') : `<p>${none}</p>`}`;
STATE.stop = () => 0;
SCREEN.stop = S => {
  const s = stop57(S), day = list63(S), i = day.indexOf(s), pr = day[i - 1], leg = pr?.leg?.[0] === s.id ? pr.leg : null, n = nameOf(s);
  const r = RATE[n], img = s.img && !s.opts ? s.img : r?.[0], city = where(job(S).q)?.[0] || 'Chuyến mới', w = warn(s, day).filter(x => !x.startsWith('Chưa')), to = w.length && free57(s, day), x = date63(S, S.day);
  const plan = s.budget ?? (s.opts ? s.opts[s.o][1] * 1000 : PRICE19[n] ?? null);
  return `<div class="d57"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>${n}</h1>${ib('dots-three', 'Tuỳ chọn hoạt động', a('menu57'), 'dots')}</header>
<div class="scroll" data-k="s${s.id}"><div class="rail" data-k="chips">${chip57('calendar-blank', dayName(S, S.day), a('day57'), 'Ngày')}${chip57('clock', clock(s.t), a('time57'), 'Giờ bắt đầu', 0)}${chip57('hourglass', long(s.len), a('len57'), 'Ở lại', 0)}${pr ? chip57(leg ? LEG[leg[1]][0] : 'car', leg ? LEG[leg[1]][1] : 'Chọn phương tiện', a('legs63', pr.id), 'Phương tiện') : ''}</div>
<section class="tk57"><div><button type="button" ${TINFO[n] ? a('tour19', n) : s.own ? 'disabled' : a('place06', n)}><i ${img ? IMG(img) : ''}>${img ? '' : I(KIND[kindOf(s)][0])}</i><span><b>${n}</b><small>${full(ADDR[n] || city)}</small>${r ? star(r[1], r[2]) : '<small>Đánh giá: chưa xác định</small>'}</span></button>${s.opts ? ib('arrows-left-right', 'Đổi quán khác', a('swap63', s.id)) : ''}</div>
<p>${I('clock')}<span>${s.open ? `Giờ mở cửa · ${WD[x.getDay()]}` : 'Chưa có giờ mở cửa — hãy kiểm tra trước khi đi'}</span>${s.open ? `<b>${s.open.map(clock).join('–')}</b>` : ''}</p></section>
${w.length ? `<div class="wr57" role="status"><div>${warnBox(w)}</div>${to ? `<button type="button" class="btn tonal" ${a('at57', to)}>Đổi sang ${clock(to)}</button>` : ''}</div>` : ''}
<div class="tools63">${tool('navigation-arrow', 'Chỉ đường', a('dir57'))}${tool('note', 'Ghi chú', a('memo57'))}${tool('wallet', 'Chi tiêu', a('pay22', s.id))}</div>
<section class="ci57"><div><button type="button" class="alb" aria-label="Chọn ảnh có sẵn" ${a('cam50', 1)}>${I('images')}</button><button type="button" class="cam" aria-label="Chụp ảnh check-in" ${a('cam50')}>${I('camera')}</button></div><b>Check-in tại đây</b><p>Tới nơi rồi thì chụp một tấm nhé. Ảnh được giữ trong Kỷ niệm của chuyến đi.</p></section>
<h2 class="sec">Mô tả</h2><textarea class="mt57" rows="2" aria-label="Mô tả" placeholder="Thêm mô tả cho hoạt động này…">${esc(s.note || '')}</textarea>
${(s.back || []).map((b, k) => `<div class="bk57"><span><small>Dự phòng</small><b>${b}</b></span><button type="button" class="btn tonal" ${a('usebk57', k)}>Đổi sang</button>${ib('x', `Bỏ ${b}`, a('drop57', 'back', k))}</div>`).join('')}
<button type="button" class="chip ad57" ${a('back57')}>${I('plus')}Thêm dự phòng</button>
<label class="switchrow"><span><b>Cố định</b>AI sẽ không di chuyển hoặc xoá hoạt động này khi tạo lại lịch trình.</span><input type="checkbox" class="switch" role="switch" ${s.pin ? 'checked' : ''} ${a('pin57')}></label>
<div class="bg57"><span>Dự kiến <b>${plan == null ? 'chưa xác định' : money(plan)}</b><br>Đã chi <b>${money(paid57(S, s).reduce((n, x) => n + x.v, 0))}</b></span><button type="button" class="btn tonal" ${a('budget57')}>${s.budget == null ? 'Đặt ngân sách' : 'Sửa ngân sách'}</button></div>
${list57('Ghi chú', s.memo, 'Chưa có ghi chú', 'memo')}${paid57(S, s).length ? `<h2 class="sec">Chi tiêu</h2><div class="box11 bx57">${paid57(S, s).map(x => row22(S, x, when22(S, x.d))).join('')}</div>` : list57('Chi tiêu', null, 'Chưa có chi tiêu nào')}
${r && (!TINFO[n] || TINFO[n].web) ? `<button type="button" class="lk57" ${a('web57')}><span><b>Xem trên trang nhà cung cấp</b>Ứng dụng không đặt chỗ hay thanh toán.</span>${I('caret-right')}</button>` : ''}</div></div>`;
};
/* Số tiền gõ tới đâu chấm nghìn tới đó; chưa có số thì chưa lưu được */
SCREEN.stop.input = (app, e) => {
  if (e.matches('.mt57')) stop57(app.S).note = e.value;
  if (e.matches('.mn57')) { const v = +e.value.replace(/\D/g, '').slice(0, 10); e.value = v ? num57(v) : ''; }
  const sh = e.closest('.f57'); if (sh) sh.querySelector('.primary').disabled = !sh.querySelector('.req').value.trim();
};
OVER.menu57 = S => { const l = list63(S), i = l.findIndex(s => s.id === S.stop); return pop63([['caret-up', 'Đưa lên trước', a('mv57', -1), !i], ['caret-down', 'Đưa xuống sau', a('mv57', 1), i === l.length - 1], ['hourglass', 'Chuyển vào dự phòng', a('spare57')], ['trash', 'Xoá hoạt động', a('qdel63', S.stop), 0, 1]], 'right:12px;top:88px'); };
OVER.day57 = S => sheet63('Chuyển sang ngày khác', '', rows63(trip(S).days.map((_, i) => [`Ngày ${i + 1}`, dayLine(S, i), a('today57', i), i === S.day])));
OVER.len57 = S => { const s = stop57(S); return sheet63('Ở lại bao lâu?', '', `<div class="opt">${[30, 60, 90, 120, 150, 180, 240].map(m => `<button type="button" class="chip" aria-pressed="${m === s.len}" ${a('setlen57', m)}>${long(m)}</button>`).join('')}</div>`); };
OVER.dir57 = S => sheet63('Chỉ đường', nameOf(stop57(S)), rows63([['Google Maps', 'Rời ứng dụng để dẫn đường', a('map57')], ['Bản đồ chuyến đi', 'Xem nơi này cùng các nơi khác', a('map56', S.stop)]]));
const form57 = (h, sub, body, act, btn) => sheet63(h, sub, `${body}<button type="button" class="btn primary block" disabled ${a(act)}>${btn}</button>`, 'f57');
OVER.memo57 = () => form57('Thêm ghi chú', '', '<textarea class="req" rows="3" aria-label="Ghi chú" placeholder="Nhớ mang theo, số điện thoại, mã đặt chỗ…"></textarea>', 'savememo57', 'Lưu ghi chú');
const cash = v => `<div class="cash57"><input class="mn57 req" inputmode="numeric" aria-label="Số tiền" placeholder="0" value="${v ? num57(v) : ''}"><b>₫</b></div>`;
OVER.budget57 = S => form57('Ngân sách cho nơi này', '', cash(stop57(S).budget), 'savebudget57', 'Lưu ngân sách');
/* Quán thì lấy các quán còn lại, kể cả quán đã có ở bữa khác; nơi tham quan thì lấy nơi gần trước, bỏ nơi đã có trong chuyến */
const CLOSE = { 'Hội An': [['Làng gốm Thanh Hà', 'Cách 3 km'], ['Làng rau Trà Quế', 'Cách 3,5 km'], ['Biển An Bàng', 'Cách 5 km']] };
const alt57 = S => { const s = stop57(S), n = where(job(S).q)?.[0], used = [...(s.opts ? [nameOf(s)] : trip(S).days.flat().map(nameOf)), ...(s.back || [])]; return s.opts ? s.opts.map((x, k) => [x[0], `${AWAY[k]}, ${money(x[1] * 1000)}`]).filter(x => !used.includes(x[0])) : [...CLOSE[n] || [], ...[...HOT[n] || [], ...NEAR[n] || []].map(x => [x[0], `Cách ${x[4]}, ${x[2]} điểm`])].filter(x => !used.includes(x[0])); };
OVER.back57 = S => { const l = alt57(S).slice(0, 4); return sheet63('Thêm dự phòng', 'Để sẵn một nơi khác, phòng khi mưa hoặc hết chỗ.', l.length ? rows63(l.map(([n, t]) => [n, t, a('addbk57', n)])) : '<p class="no57">Chưa có nơi phù hợp quanh đây.</p>'); };
/* Đặt lại vào ngày theo đúng thứ tự giờ */
const place57 = (S, s, d) => { const l = list63(S); l.splice(l.indexOf(s), 1); const to = trip(S).days[d], at = to.findIndex(x => x.t > s.t); to.splice(at < 0 ? to.length : at, 0, s); S.day = d; s.mine = true; };
const at57 = (app, t) => { const { S } = app, s = stop57(S), old = s.t, l = list63(S), was = [...l]; s.t = Math.min(t, 1425 - s.len); place57(S, s, S.day); app.close(); app.draw(); app.toast(`Bắt đầu lúc ${clock(s.t)}`, () => { s.t = old; l.splice(0, l.length, ...was); }); };
const form = (app, n, f) => { app.open(n, f); if (!app.quiet) app.el.querySelector('.f57 .req').focus(); };
const val = (app, q) => app.el.querySelector('.f57 ' + q).value.trim();
const cash57 = app => +val(app, '.mn57').replace(/\D/g, '');
const done57 = (app, t) => { app.close(); app.draw(); app.toast(t); };
Object.assign(ACT, {
  stop57(app, id) { app.S.stop = id; app.stack.push({ n: 'stop' }); app.draw(); },
  menu57(app) { app.open('menu57'); },
  day57(app) { app.open('day57'); },
  today57(app, d) { const { S } = app, s = stop57(S), from = S.day, l = list63(S), was = [...l]; place57(S, s, d); app.close(); app.draw(); app.toast(`Đã chuyển sang ngày ${d + 1}`, () => { const to = trip(S).days[d]; to.splice(to.indexOf(s), 1); l.splice(0, l.length, ...was); S.day = from; }); },
  time57(app) { app.S.ed = { s: { ...stop57(app.S) } }; app.open('time63', ['settime57', 'close']); wheel63(app); },
  settime57(app) { at57(app, read63(app)); },
  at57(app, t) { at57(app, t); },
  len57(app) { app.open('len57'); },
  setlen57(app, m) { const s = stop57(app.S); s.len = m; s.mine = true; s.t = Math.min(s.t, 1425 - m); app.close(); app.draw(); },
  dir57(app) { app.open('dir57'); },
  map57(app) { app.close(); app.toast('Đang mở Google Maps'); },
  web57(app) { app.toast('Đang mở trang nhà cung cấp'); },
  memo57(app) { form(app, 'memo57'); },
  budget57(app) { form(app, 'budget57'); },
  savememo57(app) { (stop57(app.S).memo ??= []).push({ n: val(app, '.req') }); done57(app, 'Đã lưu ghi chú'); },
  savebudget57(app) { stop57(app.S).budget = cash57(app); done57(app, 'Đã lưu ngân sách'); },
  back57(app) { app.open('back57'); },
  addbk57(app, n) { (stop57(app.S).back ??= []).push(n); app.close(); app.draw(); },
  drop57(app, k, i) { const l = stop57(app.S)[k], [x] = l.splice(i, 1); app.draw(); app.toast('Đã xoá', () => l.splice(i, 0, x)); },
  /* Nơi cũ lui về dự phòng, giờ giữ nguyên. Nơi mới chưa biết giờ mở cửa thì để trống */
  usebk57(app, k) {
    const s = stop57(app.S), old = { ...s, back: [...s.back] }, n = s.back[k], o = s.opts ? s.opts.findIndex(x => x[0] === n) : -1;
    s.back[k] = nameOf(s); s.mine = true;
    if (s.opts) s.o = o; else Object.assign(s, { name: n, img: RATE[n]?.[0], open: null, food: undefined, type: undefined, budget: undefined });
    app.draw(); app.toast(`Đã đổi sang ${n}`, () => Object.assign(s, old));
  },
  pin57(app) { const s = stop57(app.S); s.pin = !s.pin; app.draw(); },
  mv57(app, by) { app.close(); shift(app, app.S.stop, by); },
  spare57(app) { const { S } = app, s = stop57(S), t = trip(S), l = list63(S), i = l.indexOf(s), n = nameOf(s); l.splice(i, 1); t.spare.push(n); app.close(); ACT.back(app); app.toast('Đã chuyển vào dự phòng', () => { t.spare.splice(t.spare.lastIndexOf(n), 1); l.splice(i, 0, s); }); },
});
const see57 = (k, f) => app => { kept63(app); f?.(app.S); app.draw(); app.el.querySelectorAll('.main63')[k].click(); };
MAN.push(['57', 'Chi tiết hoạt động', 'home', [
  ['', 'Một nơi trong lịch trình', see57(0)],
  ['b', 'Trùng giờ, gợi ý giờ khác', see57(1, S => { list63(S)[1].t = 540; })],
  ['c', 'Đã có dự phòng, ngân sách, ghi chú, chi tiêu', app => { see57(1, S => { const s = list63(S)[1]; trip(S).pay = [[120000, 'Hai tô cao lầu', 0, 0, 0], [20000, 'Nước mía', 0, 0, 0]].map(pay11(1)).map(x => ({ ...x, at: s.id })); Object.assign(s, { note: 'Ăn trưa, gọi thêm chè bắp.', back: ['Cơm gà Bà Lành'], budget: 150000, memo: [{ n: 'Quán đông lúc 12 giờ, nên tới sớm' }] }); })(app); app.el.querySelector('.d57 .scroll').scrollTop = 470; }],
  ['d', 'Chọn giờ', app => { see57(0)(app); tap(app, '[data-a*=time57]'); }],
  ['e', 'Chuyển sang ngày khác', app => { see57(0)(app); tap(app, '[data-a*=day57]'); }],
  ['f', 'Thêm dự phòng', app => { see57(0)(app); tap(app, '[data-a*=back57]'); }],
  ['g', 'Tuỳ chọn hoạt động', app => { see57(1)(app); tap(app, '[data-a*=menu57]'); }],
  ['h', 'Thêm chi tiêu', app => { see57(1)(app); tap(app, '[data-a*=pay22]'); }],
  ['i', 'Nơi còn thiếu thông tin', app => { see57(2, S => { list63(S)[2].open = null; })(app); }],
]]);
