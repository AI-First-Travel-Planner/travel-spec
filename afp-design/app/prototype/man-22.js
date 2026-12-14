/* RD-22 Chi tiêu: tab của chuyến đi, ghi khoản chi, chia tiền, Ví gom các chuyến. Chỉ ghi lại, không chuyển tiền. Khoản chi nằm ở cur.pay: { v, n, g, d, at, pl, by, to, how, w, img } */
const G22 = [['fork-knife', 'Ăn uống', 2], ['taxi', 'Di chuyển', 0], ['bed', 'Lưu trú', 1], ['ticket', 'Vé', 3], ['shopping-bag', 'Mua sắm', 4], ['receipt', 'Phát sinh', 5]];
const CUT22 = ['Chia đều', 'Theo phần', 'Số tiền'];
/* Người trong chuyến để chia tiền; số 0 luôn là người dùng */
const mem22 = j => j.mem ??= ['Bạn'];
const name22 = (j, i, mid) => i ? esc(mem22(j)[i]) : mid ? 'bạn' : 'Bạn';
const ava22 = (j, i) => i ? USERS13[mem22(j)[i]] ? face36(mem22(j)[i]) : ava(esc(mem22(j)[i].trim().split(/\s+/).slice(-2).map(w => [...w][0].toUpperCase()).join('')), 'abc'[(i - 1) % 3]) : ava('me');
const pays22 = j => j.cur.pay ??= [];
const spent22 = j => pays22(j).reduce((n, x) => n + x.v, 0);
/* Phần của từng người. Phần dư khi chia cộng cho người trả, người trả không chia thì cộng cho người đầu */
const cut22 = x => {
  if (x.how === 2) return Object.fromEntries(x.to.map(i => [i, x.w[i] || 0]));
  const w = i => x.how ? x.w[i] || 1 : 1, all = x.to.reduce((n, i) => n + w(i), 0), r = Object.fromEntries(x.to.map(i => [i, Math.floor(x.v * w(i) / all)]));
  r[x.to.includes(x.by) ? x.by : x.to[0]] += x.v - Object.values(r).reduce((n, v) => n + v, 0);
  return r;
};
const shared22 = x => x.to.some(i => i !== x.by);
/* Số dương là được nhận lại, số âm là còn nợ */
const bal22 = j => {
  const b = mem22(j).map(() => 0);
  pays22(j).forEach(x => { b[x.by] += x.v; Object.entries(cut22(x)).forEach(([i, v]) => { b[i] -= v; }); });
  (j.cur.back || []).forEach(r => { b[r.f] += r.v; b[r.t] -= r.v; });
  return b;
};
/* Ghép người nợ nhiều nhất với người được nhận nhiều nhất để ít lần đưa tiền */
const due22 = j => {
  const b = bal22(j), l = [];
  for (;;) { const f = b.indexOf(Math.min(...b)), t = b.indexOf(Math.max(...b)), v = Math.min(-b[f], b[t]); if (v <= 0) return l; l.push({ f, t, v }); b[f] += v; b[t] -= v; }
};
const when22 = (S, d) => d < 0 ? 'Trước chuyến đi' : `${dayName(S, d)}${d === today11(job(S)) ? ', hôm nay' : ''}`;
const stopAt22 = (S, x) => { const s = x.at && trip(S).days.flat().find(s => s.id === x.at); return s ? nameOf(s) : x.pl || ''; };

STATE.v22 = () => ({ by: 'd', open: false });
const row22 = (S, x, sub) => `<button type="button" class="rw22" ${a('edit22', pays22(job(S)).indexOf(x))}><i style="--c:${DC(G22[x.g][2])}">${I(G22[x.g][0])}</i><span><b>${x.n ? esc(x.n) : G22[x.g][1]}</b>${sub}</span><strong>${money(x.v)}</strong></button>`;
SCREEN.spend = S => {
  S.cur63 = true;
  const j = job(S), b = j.money, sum = spent22(j), p = b ? sum / b : 0, st = p > 1 ? 'over' : p >= .8 && !gone11(j) ? 'warn' : '', v = S.v22, due = due22(j), many = mem22(j).length > 1, any = pays22(j).some(shared22), mine = bal22(j)[0];
  const l = pays22(j).filter(x => !v.open || !any || shared22(x) && !x.ok && due.length), keys = [...new Set(l.map(x => x[v.by]))].sort((x, y) => v.by === 'd' ? y - x : x - y);
  const sub = x => many ? `${name22(j, x.by)} trả${shared22(x) ? `, chia ${x.to.length}` : ''}` : stopAt22(S, x) || G22[x.g][1];
  return tab11(S, 'spend', `<section class="hd22 ${st}"><div><p>Đã chi</p>${ib('dots-three', 'Tuỳ chọn chi tiêu', a('menu22'), 'dots')}</div><h2>${money(sum)}${b ? `<small>/ ${money(b)}</small>` : ''}</h2>${b ? `<div class="bar22" aria-hidden="true"><i style="width:${Math.min(p * 100, 100).toFixed(1)}%"></i></div><p class="lf22" ${st ? 'role="status"' : ''}>${st ? I('warning-circle', 1) : ''}<span>${st === 'over' ? `<b>Vượt ngân sách ${money(sum - b)}</b>` : st ? `<b>Sắp hết ngân sách</b>, còn ${money(b - sum)}` : `Còn ${money(b - sum)}`}</span></p>` : `<button type="button" class="btn tonal" ${a('money64')}>Đặt ngân sách</button>`}</section>
${any ? `<button type="button" class="ow22" ${a('owe22')}>${I('users')}<span><b>${mine > 0 ? `Bạn nhận lại ${money(mine)}` : mine < 0 ? `Bạn còn nợ ${money(-mine)}` : due.length ? 'Bạn đã xong phần mình' : 'Không ai nợ ai'}</b></span>${I('caret-right')}</button><div class="opt fl22">${['Tất cả', 'Chưa xong'].map((t, k) => `<button type="button" class="chip" aria-pressed="${!!k === v.open}" ${a('fl22', k)}>${t}</button>`).join('')}</div>` : ''}
${keys.map(k => { const g = l.filter(x => x[v.by] === k).reverse(); return `<h2 class="dy22">${v.by === 'd' ? when22(S, k) : G22[k][1]}<b>${money(g.reduce((n, x) => n + x.v, 0))}</b></h2><div class="box11">${g.map(x => row22(S, x, sub(x))).join('')}</div>`; }).join('')}
${l.length ? '' : `<div class="state">${mascot(sum ? 'happy' : 'hi', 'still')}<b>${sum ? 'Không còn khoản nào chưa xong' : 'Chưa có chi tiêu nào'}</b>${sum ? '' : '<p>Thêm khoản chi đầu tiên nhé.</p>'}</div>`}`,
    `<button type="button" class="fab63" aria-label="Thêm chi tiêu" ${a('pay22')}>${I('plus')}</button>`);
};
SCREEN.spend.scroll = SCREEN.itinerary.scroll;
SCREEN.spend.input = SCREEN.stop.input;
OVER.menu22 = (S, at) => pop63([S.v22.by === 'd' ? ['chart-bar', 'Xem theo nhóm', a('by22', 'g')] : ['calendar-blank', 'Xem theo ngày', a('by22', 'd')], ['pencil-simple', job(S).money ? 'Sửa ngân sách' : 'Đặt ngân sách', a('money64')], ['wallet', 'Chi tiêu các chuyến', a('wal22')]], `right:12px;${near(at, 170)}`);

/* Ghi một khoản chi. Bắt buộc: số tiền, nhóm. Không có mô tả thì lấy tên nhóm */
const sumw22 = x => x.to.reduce((n, i) => n + (x.w[i] || 0), 0);
const lack22 = x => [!x.v && 'số tiền', x.g == null && 'nhóm chi phí', x.how === 2 && x.v && sumw22(x) !== x.v && 'cách chia'].filter(Boolean);
const foot22 = S => { const { x, i } = S.p22, m = lack22(x); return `${m.length ? `<p>Còn thiếu: ${m.join(', ')}</p>` : ''}<div>${i == null ? `<button type="button" class="btn tonal" ${a('scan54')}>${I('scan')}Quét hoá đơn</button>` : ''}<button type="button" class="btn primary" ${m.length ? 'disabled' : ''} ${a('save22')}>${i == null ? 'Thêm chi tiêu' : 'Lưu'}</button></div>`; };
const each22 = x => !x.how && x.v ? `Mỗi người ${money(Math.floor(x.v / x.to.length))}` : '';
SCREEN.pay = S => {
  const { x, i } = S.p22, j = job(S), m = mem22(j), pl = stopAt22(S, x);
  const who = (f, on) => m.map((_, k) => `<button type="button" class="chip" aria-pressed="${on(k)}" ${a(f, k)}>${ava22(j, k)}${name22(j, k)}</button>`).join('');
  return `<div class="c64 p22"><header>${ib('x', 'Đóng', a('shut22'))}<h1>${i == null ? 'Thêm chi tiêu' : 'Sửa chi tiêu'}</h1>${i == null ? '' : ib('trash', 'Xoá khoản chi', a('del22'))}</header><div class="scroll" data-k="p22">
<div class="nt54">${note54(S)}</div><label class="am22"><span>Số tiền</span><span><input class="v22" inputmode="numeric" aria-label="Số tiền" placeholder="0" value="${x.v ? num57(x.v) : ''}"><b>₫</b></span></label>
<h3>Nhóm chi phí</h3><div class="gr22">${G22.map(([ic, n, c], k) => `<button type="button" aria-pressed="${x.g === k}" style="--c:${DC(c)}" ${a('g22', k)}><i>${I(ic)}</i>${n}</button>`).join('')}</div>
<h3>Mô tả</h3><input class="n22" aria-label="Mô tả" placeholder="Chi cho việc gì?" value="${esc(x.n)}">
<div class="box11"><button type="button" ${a('date22')}>${I('calendar-blank')}<span><small>Ngày chi</small><b>${when22(S, x.d)}</b></span>${I('caret-right')}</button><button type="button" ${a('at22')}>${I('map-pin')}<span><small>Ở đâu</small><b class="${pl ? '' : 'no'}">${pl || 'Chọn một nơi trong lịch trình'}</b></span>${I('caret-right')}</button></div>
${m.length > 1 ? `<h3>Người trả</h3><div class="opt wh22">${who('payer22', k => k === x.by)}</div>` : ''}
<h3>Chia với</h3><div class="opt wh22">${who('to22', k => x.to.includes(k))}<button type="button" class="chip add" ${a('mem22')}>${I('user-plus')}Thêm người</button></div>
${x.to.length > 1 ? `<button type="button" class="ct22" ${a('cut22')}><span><b>${CUT22[x.how]}</b><small>${each22(x)}</small></span>${I('caret-right')}</button>` : ''}
<h3>Hoá đơn</h3>${x.img ? `<div class="im22"><button type="button" ${a('see54')}>${pic54(x.img)}Xem ảnh hoá đơn</button>${ib('x', 'Bỏ ảnh hoá đơn', a('noimg22'))}</div>` : `<button type="button" class="im22" ${a('ask22')}><i>${I('image')}</i>Thêm ảnh</button>`}</div><footer class="ft22">${foot22(S)}</footer></div>`;
};
SCREEN.pay.input = (app, e) => {
  SCREEN.stop.input(app, e);
  const { x, c } = app.S.p22, num = () => { const v = +e.value.replace(/\D/g, '').slice(0, 10); e.value = v ? num57(v) : ''; return v; };
  if (e.matches('.n22')) x.n = e.value;
  if (e.matches('.v22')) { x.v = num(); app.el.querySelector('.ft22').innerHTML = foot22(app.S); const l = app.el.querySelector('.ct22 small'); if (l) l.textContent = each22(x); app.el.querySelector('.nt54').innerHTML = note54(app.S); }
  if (e.matches('.w22')) { c.w[e.dataset.i] = num(); app.el.querySelector('.fc22').innerHTML = footc22(c); }
};
OVER.date22 = S => { const { x } = S.p22; return sheet63('Ngày chi', '', `<div class="long22" data-k="date22">${rows63([-1, ...trip(S).days.keys()].map(d => [when22(S, d), d < 0 ? 'Đặt cọc, mua vé trước' : `Ngày ${d + 1}`, a('setd22', d), d === x.d]))}</div>`); };
OVER.at22 = S => { const { x } = S.p22; return sheet63('Ở đâu', '', `<div class="long22" data-k="at22">${rows63([...x.at || x.pl ? [['Không gắn nơi nào', '', a('setat22', 0)]] : [], ...trip(S).days.flatMap((l, d) => l.map(s => [nameOf(s), `${dayName(S, d)}, ${clock(s.t)}`, a('setat22', s.id), s.id === x.at]))])}</div>`); };
OVER.mem22 = () => form57('Thêm người', 'Chỉ để chia tiền, người này chưa được mời vào chuyến đi.', '<input class="what req" aria-label="Tên" placeholder="Tên" maxlength="30">', 'savemem22', 'Thêm');
OVER.leave22 = () => dlg31('Bỏ thay đổi vừa nhập?', '', 'Ở lại', ['out22'], 'Bỏ');
/* Cách chia: sửa trên bản nháp, bấm Xong mới nhận */
const footc22 = c => { const left = c.v - sumw22(c); return `${c.how === 2 ? `<p class="${!c.v || left ? 'bad' : ''}" role="status">${!c.v ? 'Nhập số tiền của khoản chi trước' : left > 0 ? `Còn ${money(left)} chưa chia` : left ? `Quá ${money(-left)}` : 'Đã chia đủ'}</p>` : ''}<button type="button" class="btn primary block" ${c.how === 2 && (!c.v || left) ? 'disabled' : ''} ${a('okcut22')}>Xong</button>`; };
OVER.cut22 = S => {
  const { c } = S.p22, j = job(S), r = cut22(c), step = (i, by, t, off) => `<button type="button" class="iconbtn" aria-label="${t} phần của ${name22(j, i)}" ${off ? 'disabled' : ''} ${a('part22', i, by)}>${by > 0 ? '+' : '−'}</button>`;
  const side = i => [`<strong>${money(r[i])}</strong>`, `${step(i, -1, 'Bớt', (c.w[i] || 1) < 2)}<em aria-live="polite">${c.w[i] || 1}</em>${step(i, 1, 'Thêm', (c.w[i] || 1) > 8)}`, `<label><input class="w22" data-i="${i}" inputmode="numeric" aria-label="Số tiền của ${name22(j, i)}" placeholder="0" value="${c.w[i] ? num57(c.w[i]) : ''}">₫</label>`][c.how];
  return sheet63('Cách chia', c.v ? money(c.v) : '', `<div class="opt">${CUT22.map((t, k) => `<button type="button" class="chip" aria-pressed="${k === c.how}" ${a('how22', k)}>${t}</button>`).join('')}</div><div class="long22" data-k="cut22">${c.to.map(i => `<div class="pr22">${ava22(j, i)}<span><b>${name22(j, i)}</b>${c.how === 1 ? money(r[i]) : ''}</span>${side(i)}</div>`).join('')}</div><div class="fc22">${footc22(c)}</div>`, 'c22');
};

/* Chia tiền: ai đưa ai bao nhiêu, đã đưa rồi thì đánh dấu */
SCREEN.owe = S => {
  const j = job(S), due = due22(j), back = j.cur.back || [], m = mem22(j), paid = m.map((_, i) => pays22(j).filter(x => x.by === i).reduce((n, x) => n + x.v, 0)), part = m.map((_, i) => pays22(j).reduce((n, x) => n + (cut22(x)[i] || 0), 0));
  const pair = r => `<span class="av22">${ava22(j, r.f)}${I('arrow-right')}${ava22(j, r.t)}</span><span><b>${money(r.v)}</b>${name22(j, r.f)} đưa ${name22(j, r.t, 1)}</span>`;
  return `<div class="c64 o22"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Chia tiền</h1></header><div class="scroll" data-k="o22">${due.length ? due.map(r => `<div class="du22">${pair(r)}<button type="button" class="btn tonal" ${a('paid22', r.f, r.t, r.v)}>Đã đưa</button></div>`).join('') + '<p class="nt22">Ứng dụng chỉ ghi lại, không chuyển tiền.</p>' : `<div class="state">${mascot('happy', 'still')}<b>Không ai nợ ai</b></div>`}
<h2 class="sec">Từng người</h2><div class="box11">${m.map((_, i) => `<div class="pr22">${ava22(j, i)}<span><b>${name22(j, i)}</b>Đã trả ${money(paid[i])}<br>Phần chia ${money(part[i])}</span></div>`).join('')}</div>
${back.length ? `<h2 class="sec">Đã đưa</h2>${back.map((r, i) => `<div class="du22 ok">${pair(r)}${ib('x', `Bỏ đánh dấu ${money(r.v)}`, a('unpaid22', i))}</div>`).join('')}` : ''}</div></div>`;
};

/* Ví: chi tiêu của mọi chuyến */
const trips22 = S => keys11(S).filter(k => S.jobs[k].cur).sort((x, y) => (S.jobs[y].at || D63) - (S.jobs[x].at || D63));
SCREEN.wallet = S => {
  const ks = trips22(S).filter(k => spent22(S.jobs[k])), mine = j => pays22(j).reduce((n, x) => n + (cut22(x)[0] || 0), 0), sum = f => ks.reduce((n, k) => n + f(S.jobs[k]), 0), all = sum(spent22), me = sum(mine);
  const card = k => { const j = S.jobs[k], v = spent22(j), m = mine(j); return `<button type="button" class="tr22 ${j.money && v > j.money ? 'over' : ''}" ${a('trip22', k)}><i ${IMG(cover11(j))}></i><span><b>${city11(j)}</b>${when11(j)}<strong>${money(v)}${j.money ? `<small>/ ${money(j.money)}</small>` : ''}</strong>${j.money ? `<span class="bar22" aria-hidden="true"><i style="width:${Math.min(v / j.money * 100, 100).toFixed(1)}%"></i></span>` : ''}${m === v ? '' : `Phần của bạn ${money(m)}`}</span></button>`; };
  return `<div class="c64 w22s"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Ví</h1></header><div class="scroll" data-k="w22">${ks.length ? `<section class="tt22"><p>Đã chi trong ${ks.length} chuyến</p><h2>${money(all)}</h2>${me === all ? '' : `<p>Phần của bạn <b>${money(me)}</b></p>`}</section>${ks.map(card).join('')}` : `<div class="state">${mascot('hi', 'still')}<b>Chưa có chi tiêu</b><p>Khoản chi của mọi chuyến đi sẽ gom ở đây.</p></div>`}</div>${trips22(S).length ? `<button type="button" class="fab63" aria-label="Thêm chi tiêu" ${a('new22')}>${I('plus')}</button>` : ''}</div>`;
};
OVER.new22 = S => sheet63('Chi cho chuyến nào?', '', `<div class="long22" data-k="new22">${rows63(trips22(S).map(k => [city11(S.jobs[k]), when11(S.jobs[k]), a('into22', k)]))}</div>`);

/* Số người chia đổi thì số tiền từng người không còn đúng, trở về chia đều */
const who22 = x => { x.to.sort((p, q) => p - q); if (x.how === 2 || x.to.length < 2) { x.how = 0; x.w = {}; } };
const open22 = (app, x, i) => { app.S.cur63 = true; app.S.p22 = { x, i, was: JSON.stringify(x) }; app.close(); app.stack.push({ n: 'pay' }); app.draw(); if (i == null && !app.quiet) app.el.querySelector('.v22').focus(); };
const blank22 = (S, s) => { const j = job(S), d = today11(j); return { v: 0, n: '', g: s ? { 0: 0, 1: 2, 4: 4 }[kindOf(s)] ?? 3 : null, d: s ? S.day : d < 0 ? -1 : Math.min(d, j.cur.days.length - 1), at: s?.id || 0, pl: s ? nameOf(s) : '', by: 0, to: mem22(j).map((_, i) => i), how: 0, w: {}, img: 0 }; };
Object.assign(ACT, {
  menu22(app, b) { app.open('menu22', spot(app, b)); },
  by22(app, k) { app.S.v22.by = k; app.close(); app.draw(); },
  fl22(app, k) { app.S.v22.open = !!k; app.draw(); },
  wal22(app) { app.close(); ACT.go(app, 'wallet'); },
  owe22(app) { ACT.go(app, 'owe'); },
  pay22(app, id) { const { S } = app; S.cur63 = true; open22(app, blank22(S, typeof id === 'number' && list63(S).find(s => s.id === id))); },
  edit22(app, i) { const x = pays22(job(app.S))[i]; open22(app, { ...x, to: [...x.to], w: { ...x.w } }, i); },
  g22(app, k) { app.S.p22.x.g = k; app.draw(); },
  date22(app) { app.open('date22'); },
  setd22(app, d) { app.S.p22.x.d = d; app.close(); app.draw(); },
  at22(app) { app.open('at22'); },
  setat22(app, id) { const { x } = app.S.p22, s = trip(app.S).days.flat().find(s => s.id === id); x.at = id; x.pl = s ? nameOf(s) : ''; app.close(); app.draw(); },
  payer22(app, k) { app.S.p22.x.by = k; app.draw(); },
  to22(app, k) { const { x } = app.S.p22; if (x.to.includes(k)) { if (x.to.length < 2) return app.toast('Cần ít nhất một người'); x.to = x.to.filter(i => i !== k); } else x.to.push(k); who22(x); app.draw(); },
  mem22(app) { form(app, 'mem22'); },
  savemem22(app) { const m = mem22(job(app.S)), n = val(app, '.req'), { x } = app.S.p22; if (m.some(y => y.toLowerCase() === n.toLowerCase())) return app.toast('Đã có người tên này'); x.to.push(m.push(n) - 1); who22(x); app.close(); app.draw(); },
  noimg22(app) { app.S.p22.x.img = 0; app.draw(); },
  cut22(app) { const { p22 } = app.S, { x } = p22; p22.c = { ...x, w: { ...x.w } }; app.open('cut22'); },
  /* Sang nhập số tiền thì điền sẵn phần đang chia để chỉ phải sửa chỗ khác */
  how22(app, k) { const { c } = app.S.p22; if (k === c.how) return; c.w = k === 2 ? cut22(c) : {}; c.how = k; still58(app, 'cut22'); },
  part22(app, i, by) { const { c } = app.S.p22; c.w[i] = (c.w[i] || 1) + by; still58(app, 'cut22'); },
  okcut22(app) { const { x, c } = app.S.p22; x.how = c.how; x.w = c.w; app.close(); app.draw(); },
  shut22(app) { const { x, was } = app.S.p22; if (JSON.stringify(x) === was) return ACT.back(app); app.open('leave22'); },
  out22(app) { app.close(); ACT.back(app); },
  save22(app) {
    const { S } = app, { x, i } = S.p22, j = job(S), l = pays22(j);
    x.n = x.n.trim(); x.ok = false;
    if (i == null) l.push(x); else l[i] = x;
    ACT.back(app);
    const sum = spent22(j), p = j.money ? sum / j.money : 0;
    app.toast(p > 1 ? `Đã lưu. Vượt ngân sách ${money(sum - j.money)}` : p >= .8 ? `Đã lưu. Đã dùng ${Math.floor(p * 100)}% ngân sách` : 'Đã lưu khoản chi');
  },
  del22(app) { const l = pays22(job(app.S)), { i } = app.S.p22, [x] = l.splice(i, 1); ACT.back(app); app.toast('Đã xoá khoản chi', () => l.splice(i, 0, x)); },
  /* Đã đưa hết thì các khoản tới lúc này coi như xong */
  paid22(app, f, t, v) { const j = job(app.S), l = j.cur.back ??= [], r = { f, t, v }, was = pays22(j).map(x => x.ok); l.push(r); if (!due22(j).length) pays22(j).forEach(x => { x.ok = true; }); app.draw(); app.toast(`Đã ghi: ${name22(j, f, 1)} đưa ${name22(j, t, 1)} ${money(v)}`, () => { l.splice(l.indexOf(r), 1); pays22(j).forEach((x, i) => { x.ok = was[i]; }); }); },
  unpaid22(app, i) { const j = job(app.S); j.cur.back.splice(i, 1); pays22(j).forEach(x => { x.ok = false; }); app.draw(); },
  trip22(app, k) { app.S.job = k; app.S.day = 0; ACT.go(app, 'spend'); },
  new22(app) { const l = trips22(app.S); if (l.length < 2) return ACT.into22(app, l[0]); app.open('new22'); },
  into22(app, k) { app.S.job = k; app.S.day = 0; ACT.pay22(app); },
});
const on22 = f => app => { f?.(app.S.jobs.dn); ACT.trip22(app, 'dn'); };
const type22 = (app, q, v) => { const e = app.el.querySelector(q); e.value = v; SCREEN.pay.input(app, e); };
const form22 = app => { on22()(app); ACT.pay22(app); type22(app, '.v22', '350000'); ACT.g22(app, 0); type22(app, '.n22', 'Hải sản tối'); };
const by22f = k => app => { form22(app); ACT.cut22(app); ACT.how22(app, k); };
MAN.push(['22', 'Chi tiêu', 'home', [
  ['', 'Đang đi, hai người cùng chia', on22()],
  ['b', 'Chưa có chi tiêu, chưa đặt ngân sách', on22(j => { j.cur.pay = []; j.money = 0; })],
  ['c', 'Đã dùng 80% ngân sách', on22(j => { j.money = 1800000; })],
  ['d', 'Vượt ngân sách', on22(j => { j.money = 1500000; })],
  ['e', 'Xem theo nhóm', app => { app.S.v22.by = 'g'; on22()(app); }],
  ['f', 'Thêm chi tiêu, còn trống', app => { on22()(app); ACT.pay22(app); }],
  ['g', 'Thêm chi tiêu, đã điền', form22],
  ['h', 'Chia theo phần', app => { by22f(1)(app); ACT.part22(app, 0, 1); }],
  ['i', 'Chia theo số tiền, chưa đủ', app => { by22f(2)(app); type22(app, '.w22', '145000'); }],
  ['k', 'Chia tiền, ai đưa ai', app => { on22()(app); ACT.owe22(app); }],
  ['l', 'Ví, chi tiêu các chuyến', app => { ACT.go(app, 'trips'); ACT.wal22(app); }],
]]);
