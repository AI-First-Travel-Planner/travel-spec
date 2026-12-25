/* RD-31 Thông tin chuyến: điểm đến theo thứ tự, ngày đi và về, ngân sách; phần không bắt buộc để riêng. Dùng cho cả chuyến tự điền và chuyến đã có. Sửa xong không tự đổi lịch trình */
/* Nơi chọn được: tên, tỉnh thành, vĩ độ, kinh độ. Không có toạ độ là nguồn chưa có thời gian di chuyển */
const SPOT31 = [['Đà Nẵng', 'Đà Nẵng', 16.05, 108.2], ['Hội An', 'Đà Nẵng', 15.88, 108.33], ['Huế', 'Huế', 16.46, 107.59], ['Đà Lạt', 'Lâm Đồng', 11.94, 108.44], ['Nha Trang', 'Khánh Hoà', 12.24, 109.19], ['Hà Nội', 'Hà Nội', 21.03, 105.85], ['Vũng Tàu', 'TP. Hồ Chí Minh', 10.35, 107.08], ['Hồ Chí Minh', 'TP. Hồ Chí Minh', 10.78, 106.7], ['Hà Tiên', 'An Giang', 10.38, 104.49], ['Sa Pa', 'Lào Cai', 22.34, 103.84], ['Ninh Bình', 'Ninh Bình', 20.25, 105.97], ['Hạ Long', 'Quảng Ninh', 20.95, 107.07], ['Quy Nhơn', 'Gia Lai', 13.78, 109.22], ['Phan Thiết', 'Lâm Đồng', 10.93, 108.1], ['Cần Thơ', 'Cần Thơ', 10.04, 105.78], ['Phú Quốc', 'An Giang'], ['Lý Sơn', 'Quảng Ngãi']];
/* Nơi chưa có ảnh riêng thì dùng ảnh chung ở bìa, còn ở màn này hiện biểu tượng */
PLACES.push(...SPOT31.filter(([n]) => !PLACES.some(([x]) => x === n)).map(([n]) => [n, 'palms']));
const pic31 = n => { const p = where(n)[1]; return p === 'palms' ? '' : p; };
const im31 = n => pic31(n) ? IMG(pic31(n)) : '';
const LIKE31 = ['Ẩm thực', 'Thiên nhiên', 'Biển', 'Văn hoá – lịch sử', 'Mua sắm', 'Vui chơi giải trí', 'Chụp ảnh', 'Nghỉ dưỡng'];
const MOVE31 = { far: ['Đi giữa các thành phố', ['Máy bay', 'Tàu hoả', 'Xe khách', 'Ô tô cá nhân']], near: ['Đi trong thành phố', ['Đi bộ', 'Xe máy', 'Taxi, xe công nghệ', 'Ô tô cá nhân']] };
const DAY31 = 864e5, days31 = v => v.at ? Math.round((v.end - v.at) / DAY31) + 1 : 0, add31 = (t, n) => { const x = new Date(t); x.setDate(x.getDate() + n); return +x; };
const when31 = v => { const s = new Date(v.at), e = new Date(v.end); return `${days31(v) > 1 ? dm(s) + ' – ' : ''}${dm(e)}/${e.getFullYear()}`; };
/* Giờ di chuyển ước tính theo đường bộ giữa hai nơi, làm tròn 15 phút */
const ride31 = (x, y) => { const [p, q] = [x, y].map(n => SPOT31.find(s => s[0] === n)); if (!p?.[2] || !q?.[2]) return null; const r = Math.PI / 180, d = 12742 * Math.asin(Math.sqrt(Math.sin((q[2] - p[2]) * r / 2) ** 2 + Math.cos(p[2] * r) * Math.cos(q[2] * r) * Math.sin((q[3] - p[3]) * r / 2) ** 2)); return Math.max(15, Math.round(d * 1.3 / 45 * 4) * 15); };
const sum31 = l => l.slice(1).reduce((t, n, i) => { const m = ride31(l[i], n); return t == null || m == null ? null : t + m; }, 0);
const time31 = m => m == null ? 'chưa xác định' : long(m);
const perm31 = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm31([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]));
/* Đi ngược lại thì tổng giờ như nhau, nên giữ thứ tự đang có khi nó đã ngắn nhất */
const best31 = l => sum31(l) == null ? null : perm31(l).reduce((b, x) => sum31(x) < sum31(b) ? x : b, l);
const key31 = v => JSON.stringify([v.to, v.at, v.end]);

STATE.f31 = () => null;
const load31 = (S, k) => {
  const j = k == null ? null : S.jobs[k], at = j && +(j.at || D63);
  const v = j ? { to: j.to || SPOT31.map(([n]) => [j.q.toLowerCase().indexOf(n.toLowerCase()), n]).filter(x => x[0] >= 0).sort((x, y) => x[0] - y[0]).map(x => x[1]), at, end: add31(at, len31(j) - 1), money: j.money, p: ppl(j), go: j.go, back: j.back, like: j.like || [], far: j.far || [], near: j.near || [] } : { to: [], like: [], far: [], near: [], p: 0 };
  S.f31 = { k, v, was: JSON.stringify(v), key: key31(v) };
};
const dirty31 = f => JSON.stringify(f.v) !== f.was;
const fresh31 = S => { const { k } = S.f31; return k == null || S.jobs[k].idle; };
const err31 = v => { const n = days31(v); return n && v.to.length > n ? `Số điểm đến không được nhiều hơn số ngày của chuyến đi (${n} ngày).` : ''; };
SCREEN.info = S => {
  const f = S.f31, { v } = f, j = f.k == null ? null : S.jobs[f.k], n = days31(v), one = v.to.length < 2, err = err31(v), make = fresh31(S), ok = v.to.length && n && !err && (j || v.money);
  const row = (ic, t, x, act, none) => `<button type="button" ${a(...act)}>${I(ic)}<span><small>${t}</small><b class="${x ? '' : 'no'}">${x || none}</b></span>${I('caret-right')}</button>`;
  const some = (l, names) => l.length ? l.slice(0, 2).map(i => names[i]).join(', ') + (l.length > 2 ? ` và ${l.length - 2} mục khác` : '') : '';
  return `<div class="c64 i31"><header>${ib('arrow-left', 'Quay lại', a('back31'))}<h1>${j ? 'Thông tin chuyến' : 'Chuyến đi mới'}</h1></header><div class="scroll" data-k="i31">
<div class="rail to31 ${one ? 'one' : ''}" data-k="to31">${v.to.map((x, i) => `<button type="button" aria-label="Điểm đến ${i + 1}: ${x}" ${im31(x) || 'class="np"'} ${a('where31')}>${im31(x) ? '' : I('map-pin')}${one ? '' : `<em>${i + 1}</em>`}<b>${x}</b></button>`).join('')}${v.to.length < 5 ? `<button type="button" class="add" ${a('where31')}>${I('plus')}${v.to.length ? 'Thêm' : 'Chọn điểm đến'}</button>` : ''}</div>
${err ? `<p class="er31" role="alert">${I('warning-circle', 1)}${err}</p>` : ''}
${j?.cur && key31(v) !== (j.base || f.key) ? `<p class="er31">${I('warning-circle', 1)}Chuyến đi đã có lịch trình. Lịch trình hiện tại được giữ nguyên nhưng sẽ không khớp thông tin mới; bạn có thể tạo lại lịch trình sau.</p>` : ''}
<div class="box11">${one ? '' : row('path', 'Thứ tự điểm đến', `Di chuyển ${time31(sum31(v.to))}`, ['order31'])}${row('calendar-blank', 'Ngày đi và về', n ? `${when31(v)}<i>${n} ngày</i>` : '', ['date31'], 'Chọn ngày')}${row('coins', 'Ngân sách cả chuyến', v.money ? money(v.money) : j?.b, ['money31'], 'Nhập số tiền')}</div>
<h2 class="sec">Không bắt buộc</h2><div class="box11 op31">${row('users', 'Số người', v.p ? `${v.p} người` : j?.n, ['ppl31'], 'Chưa chọn')}${row('clock', 'Giờ đi và về', [v.go != null && `Đi ${clock(v.go)}`, v.back != null && `Về ${clock(v.back)}`].filter(Boolean).join(', '), ['show31', 'time31'], 'Chưa chọn')}${row('heart', 'Sở thích', some(v.like, LIKE31), ['show31', 'like31'], make ? from73(S, 'like') : 'Chưa chọn')}${row('bus', 'Phương tiện', some([...v.far, ...v.near.map(x => x + 4)], [...MOVE31.far[1], ...MOVE31.near[1]]), ['show31', 'move31'], make ? from73(S, 'move') : 'Chưa chọn')}</div></div>
<footer class="ft31">${make ? `<button type="button" class="btn primary block" ${ok ? '' : 'disabled'} ${a('start31')}>${I('sparkle', 1)}Lên lịch với AI</button>${ok && (!j || dirty31(f)) ? `<button type="button" class="btn text block" ${a('save31')}>${j ? 'Lưu thay đổi' : 'Lưu, lên lịch sau'}</button>` : ''}` : `<button type="button" class="btn primary block" ${ok && dirty31(f) ? '' : 'disabled'} ${a('save31')}>Lưu thay đổi</button>`}</footer></div>`;
};
SCREEN.info.input = SCREEN.stop.input;

/* Chọn điểm đến: số trên thẻ là thứ tự sẽ đi */
STATE.q31 = () => '';
const list31 = S => {
  const q = bare18(S.q31), { to } = S.f31.v, l = SPOT31.filter(([n, r]) => bare18(`${n} ${r}`).includes(q));
  return l.length ? l.map(([n, r]) => { const i = to.indexOf(n), p = im31(n); return `<button type="button" aria-pressed="${i >= 0}" ${a('pick31', n)}><i ${p}>${p ? '' : I('map-pin')}</i><span><b>${n}</b>${r === n ? 'Việt Nam' : r}</span>${i < 0 ? '' : `<em>${i + 1}</em>`}</button>`; }).join('') : `<div class="state">${mascot('think', 'still')}<b>Chưa tìm thấy nơi này</b><p>Thử tên thành phố hoặc tỉnh gần đó.</p></div>`;
};
SCREEN.where31 = S => {
  const { to } = S.f31.v;
  return `<div class="c64 w31"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Bạn đi đâu?</h1></header>
<label class="se18">${I('magnifying-glass')}<input type="text" maxlength="60" aria-label="Tìm điểm đến" placeholder="Tìm thành phố, tỉnh" value="${esc(S.q31)}"></label>
${to.length ? `<div class="rail ch31" data-k="ch31">${to.map((n, i) => `<button type="button" class="chip" aria-label="Bỏ ${n}" ${a('pick31', n)}><em>${i + 1}</em>${n}${I('x')}</button>`).join('')}</div>` : '<p class="hint31">Chọn theo thứ tự bạn sẽ đi, nhiều nhất 5 nơi.</p>'}
<div class="scroll ls31" data-k="ls31">${list31(S)}</div><footer class="ft31"><button type="button" class="btn primary block" ${to.length ? '' : 'disabled'} ${a('back')}>${to.length > 1 ? `Chọn ${to.length} nơi` : 'Xong'}</button></footer></div>`;
};
SCREEN.where31.input = (app, e) => { app.S.q31 = e.value; app.el.querySelector('.ls31').innerHTML = list31(app.S); };

/* Thứ tự điểm đến: so thứ tự đang có với đề xuất, người dùng chọn hoặc tự xếp */
SCREEN.order31 = S => {
  const { l, ai } = S.o31, b = best31(l), show = ai && b ? b : l, same = b && b.join() === l.join();
  return `<div class="c64 o31"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Thứ tự điểm đến</h1></header>
<div class="sg31" role="tablist">${[['Thứ tự hiện tại', sum31(l)], ['AI đề xuất', b && sum31(b)]].map(([t, m], i) => `<button type="button" role="tab" aria-selected="${i === +ai}" ${a('ai31', i)}>${t}<b>${time31(m)}</b></button>`).join('')}</div>
<div class="scroll" data-k="o31">${ai && !b ? `<div class="state">${mascot('think', 'still')}<b>Chưa đủ dữ liệu để đề xuất</b><p>Có chặng chưa xác định thời gian di chuyển. Bạn tự xếp ở Thứ tự hiện tại.</p></div>` : `${ai && same ? `<p class="sm31">${I('check-circle', 1)}Thứ tự hiện tại đã là thứ tự AI đề xuất.</p>` : ''}<ol>${show.map((n, i) => `${i ? `<li class="lg31"><span>${time31(ride31(show[i - 1], n))}</span></li>` : ''}<li><em>${i + 1}</em><i ${im31(n)}>${im31(n) ? '' : I('map-pin')}</i><b>${n}</b>${ai ? '' : ib('caret-up', `Đưa ${n} lên`, `${i ? '' : 'disabled'} ${a('mv31', i, -1)}`) + ib('caret-down', `Đưa ${n} xuống`, `${i < l.length - 1 ? '' : 'disabled'} ${a('mv31', i, 1)}`)}</li>`).join('')}</ol><p class="nt31">Thời gian di chuyển là ước tính theo đường bộ.</p>`}</div>
<footer class="ft31"><button type="button" class="btn primary block" ${show.join() === S.f31.v.to.join() ? 'disabled' : ''} ${a('use31')}>Dùng thứ tự này</button></footer></div>`;
};

/* Lịch tháng: chạm ngày đi rồi chạm ngày về */
OVER.date31 = S => {
  const { m, s, e, bad } = S.cal31, y = new Date(m), lead = (y.getDay() + 6) % 7, last = new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate(), n = s && e ? Math.round((e - s) / DAY31) + 1 : 0;
  return sheet63('Ngày đi và về', s && !e ? 'Chạm ngày về. Đi trong ngày thì chạm lại ngày này.' : 'Chạm ngày đi, rồi chạm ngày về', `<div class="mo31">${ib('caret-left', 'Tháng trước', `${m <= +new Date(NOW.getFullYear(), NOW.getMonth(), 1) ? 'disabled' : ''} ${a('mon31', -1)}`)}<b>Tháng ${y.getMonth() + 1}, ${y.getFullYear()}</b>${ib('caret-right', 'Tháng sau', a('mon31', 1))}</div>
<div class="cal31">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<small>${x}</small>`).join('')}${Array.from({ length: last }, (_, i) => { const t = add31(m, i), end = t === s || t === e; return `<button type="button" ${i ? '' : `style="grid-column:${lead + 1}"`} class="${[end ? 'end' : s && e && t > s && t < e ? 'in' : '', t === s && e > s ? 'l' : '', t === e && e > s ? 'r' : '', t === +NOW ? 'now' : ''].filter(Boolean).join(' ')}" aria-label="${dm(new Date(t))}/${y.getFullYear()}" aria-pressed="${!!(end || s && e && t > s && t < e)}" ${t < +NOW ? 'disabled' : ''} ${a('d31', t)}><u>${i + 1}</u></button>`; }).join('')}</div>
${bad ? `<p class="er31" role="alert">${I('warning-circle', 1)}Chuyến đi tối đa 14 ngày, tính cả ngày đi và ngày về.</p>` : ''}<button type="button" class="btn primary block" ${n ? '' : 'disabled'} ${a('okdate31')}>${n ? `Chọn ${n} ngày` : 'Chọn ngày'}</button>`, 's31');
};
OVER.money31 = S => form57('Ngân sách cả chuyến', '', cash(S.f31.v.money) + `<div class="opt">${[1, 3, 5, 10, 20].map(n => `<button type="button" class="chip" ${a('cash31', n * 1e6)}>${n} triệu</button>`).join('')}</div>`, 'set31', 'Xong');
/* Bảng số người; hỏi thêm một lần trước khi lên lịch nếu chưa có */
OVER.ppl31 = (S, ask) => { const n = S.p31; return sheet63(ask ? 'Chuyến đi có bao nhiêu người?' : 'Số người', ask ? 'Bỏ qua thì tạm tính chi phí cho 1 người.' : '', `<div class="step63"><span>Số người</span><button type="button" class="iconbtn" aria-label="Bớt một người" ${n < 2 ? 'disabled' : ''} ${a('step31', -1, !!ask)}>−</button><b aria-live="polite">${n}</b><button type="button" class="iconbtn" aria-label="Thêm một người" ${n > 19 ? 'disabled' : ''} ${a('step31', 1, !!ask)}>+</button></div><button type="button" class="btn primary block" ${a('okppl31', !!ask)}>${ask ? 'Lên lịch' : 'Xong'}</button>${ask ? `<button type="button" class="btn text block" ${a('go31')}>Bỏ qua</button>` : ''}`, 's31'); };
OVER.time31 = S => sheet63('Giờ đi và về', '', `${[['go', 'Giờ đi'], ['back', 'Giờ về']].map(([k, t]) => { const x = S.f31.v[k]; return `<div class="tm31"><button type="button" ${a('wheel31', k)}><span>${t}</span><b class="${x == null ? 'no' : ''}">${x == null ? 'Chưa chọn' : clock(x)}</b></button>${x == null ? '' : ib('x', `Xoá ${t.toLowerCase()}`, a('noclock31', k))}</div>`; }).join('')}<button type="button" class="btn primary block" ${a('done31')}>Xong</button>`, 's31');
const chips31 = (S, k, l) => `<div class="opt">${l.map((t, i) => `<button type="button" class="chip" aria-pressed="${S.f31.v[k].includes(i)}" ${a('tog31', k, i)}>${t}</button>`).join('')}</div>`;
OVER.like31 = S => sheet63('Bạn thích gì?', '', `${chips31(S, 'like', LIKE31)}<button type="button" class="btn primary block" ${a('done31')}>Xong</button>`, 's31');
OVER.move31 = S => sheet63('Phương tiện', '', `${Object.entries(MOVE31).map(([k, [t, l]]) => `<h3>${t}</h3>${chips31(S, k, l)}`).join('')}<button type="button" class="btn primary block" ${a('done31')}>Xong</button>`, 's31');
const dlg31 = (h, p, no, act, yes) => `<section class="dialog dlg" role="alertdialog" aria-label="${h}"><b>${h}</b>${p ? `<p>${p}</p>` : ''}<div class="acts"><button type="button" class="btn text" ${a('close')}>${no}</button><button type="button" class="btn destructive" ${a(...act)}>${yes}</button></div></section>`;
OVER.drop31 = () => dlg31('Bỏ phương án đang có?', 'Đổi ngày, điểm đến, ngân sách hoặc số người sẽ dừng lượt tạo đang chạy và bỏ các phương án chờ chọn.', 'Không lưu', ['save31', 1], 'Lưu và bỏ phương án');
OVER.leave31 = () => dlg31('Bỏ thông tin vừa nhập?', '', 'Ở lại', ['out31'], 'Bỏ');
OVER.new31 = () => `<div class="pop m63 rev63 add63" style="right:16px;bottom:24px">${[['sparkle', 'Kể cho AI', 'new11'], ['pencil-simple', 'Tự điền thông tin', 'blank31'], ['key', 'Nhập mã tham gia', 'join13']].map(([ic, n, f]) => `<button type="button" ${a(f)}><i>${I(ic)}</i>${n}</button>`).join('')}<button type="button" class="x63" aria-label="Đóng" ${a('close')}>${I('x')}</button></div>`;

/* Ghi bản đang sửa vào chuyến. Đổi điểm đến hoặc ngày khi đã có lịch trình thì giữ lịch trình và báo chưa khớp */
const put31 = (S, drop) => {
  const f = S.f31, { v } = f, n = days31(v);
  if (f.k == null) { S.jobs.push({ q: v.to[0], n: '', b: '', done: true, idle: true }); f.k = S.jobs.length - 1; }
  const j = S.jobs[f.k];
  if (drop) { j.run = (j.run || 0) + 1; Object.assign(j, { done: true, fresh: false, drafts: {}, sel: 0, idle: !j.cur }); }
  Object.assign(j, { to: v.to, at: new Date(v.at), d: `${n} ngày`, money: v.money, p: v.p, go: v.go, back: v.back, like: v.like, far: v.far, near: v.near });
  if (j.cur) { j.base ??= f.key; j.off = key31(v) !== j.base; j.len = j.off ? n : 0; } else j.q = v.to[0];
  load31(S, f.k);
  return j;
};
const again31 = (app, n, p, b) => { still58(app, n, p); const e = [...app.el.querySelectorAll('.lov [data-a]')].find(x => x.dataset.a === b.dataset.a); (e?.disabled ? app.el.querySelector('.osheet .primary') : e)?.focus({ preventScroll: true }); };
Object.assign(ACT, {
  info31(app) { load31(app.S, app.S.job); app.stack.push({ n: 'info' }); app.draw(); },
  plus31(app) { app.open('new31'); },
  blank31(app) { load31(app.S, null); app.close(); app.stack.push({ n: 'info' }); app.draw(); },
  back31(app) { if (dirty31(app.S.f31)) return app.open('leave31'); ACT.back(app); },
  out31(app) { app.close(); ACT.back(app); },
  where31(app) { app.S.q31 = ''; app.stack.push({ n: 'where31' }); app.draw(); },
  pick31(app, n) { const { v } = app.S.f31, i = v.to.indexOf(n); if (i < 0 && v.to.length > 4) return app.toast('Chọn tối đa 5 điểm đến.'); v.to = i < 0 ? [...v.to, n] : v.to.filter(x => x !== n); app.draw(); const r = app.el.querySelector('.ch31'); if (r && i < 0) r.scrollLeft = 1e4; },
  order31(app) { app.S.o31 = { l: [...app.S.f31.v.to], ai: false }; app.stack.push({ n: 'order31' }); app.draw(); },
  ai31(app, i) { app.S.o31.ai = !!i; app.draw(); },
  mv31(app, i, by) { const { l } = app.S.o31, [x] = l.splice(i, 1); l.splice(i + by, 0, x); app.draw(); },
  use31(app) { const { l, ai } = app.S.o31; app.S.f31.v.to = ai ? best31(l) : l; ACT.back(app); },
  date31(app) { const { v } = app.S.f31, x = new Date(Math.max(v.at || 0, +NOW)); app.S.cal31 = { m: +new Date(x.getFullYear(), x.getMonth(), 1), s: v.at, e: v.end }; app.open('date31'); },
  mon31(app, by, b) { const c = app.S.cal31, x = new Date(c.m); c.m = +new Date(x.getFullYear(), x.getMonth() + by, 1); again31(app, 'date31', 0, b); },
  d31(app, t, b) { const c = app.S.cal31; c.bad = false; if (!c.s || c.e || t < c.s) { c.s = t; c.e = null; } else if (Math.round((t - c.s) / DAY31) > 13) c.bad = true; else c.e = t; again31(app, 'date31', 0, b); },
  okdate31(app) { const { s, e } = app.S.cal31; Object.assign(app.S.f31.v, { at: s, end: e }); ACT.done31(app); },
  money31(app) { form(app, 'money31'); app.el.querySelector('.f57 .primary').disabled = !app.S.f31.v.money; },
  cash31(app, n) { const e = app.el.querySelector('.mn57'); e.value = n; SCREEN.info.input(app, e); },
  set31(app) { app.S.f31.v.money = cash57(app); ACT.done31(app); },
  ppl31(app) { app.S.p31 = app.S.f31.v.p || 2; app.open('ppl31'); },
  step31(app, by, ask, b) { app.S.p31 += by; again31(app, 'ppl31', ask, b); },
  okppl31(app, ask) { app.S.f31.v.p = app.S.p31; if (ask) return ACT.go31(app); ACT.done31(app); },
  show31(app, n) { app.open(n); },
  done31(app) { app.close(); app.draw(); },
  tog31(app, k, i, b) { const { v } = app.S.f31; v[k] = v[k].includes(i) ? v[k].filter(x => x !== i) : [...v[k], i].sort((x, y) => x - y); b.setAttribute('aria-pressed', v[k].includes(i)); },
  wheel31(app, k) { app.S.w31 = k; app.S.ed = { s: { t: app.S.f31.v[k] ?? (k === 'go' ? 480 : 1080) } }; app.open('time63', ['okclock31', 'noclock31']); wheel63(app); },
  okclock31(app) {
    const { v } = app.S.f31, x = { go: v.go, back: v.back, [app.S.w31]: read63(app) };
    if (days31(v) === 1 && x.go != null && x.back != null && x.back <= x.go) return app.toast('Đi trong ngày thì giờ về phải sau giờ đi.');
    Object.assign(v, x); app.open('time31');
  },
  /* Không kèm tên giờ là bấm Huỷ ở bảng chọn giờ */
  noclock31(app, k) { if (typeof k === 'string') app.S.f31.v[k] = undefined; app.open('time31'); },
  save31(app, drop) {
    const { S } = app, f = S.f31, j = S.jobs[f.k], was = JSON.parse(f.was), hit = key31(f.v) !== f.key || f.v.money !== was.money || f.v.p !== was.p;
    if (drop !== 1 && j && !j.idle && (!j.done || j.fresh || !j.cur) && hit) return app.open('drop31');
    const isNew = !j; put31(S, drop === 1); app.close();
    if (isNew) app.stack = [{ n: 'home' }, { n: 'trips' }]; else if (!S.jobs[f.k].idle) app.stack.pop();
    app.draw(); app.toast(isNew ? 'Đã lưu chuyến đi' : 'Đã lưu');
  },
  start31(app) {
    const { S } = app;
    if (keys11(S).some(k => !S.jobs[k].done)) return app.toast('AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé');
    if (S.f31.v.p || S.jobs[S.f31.k]?.n) return ACT.go31(app);
    S.p31 = 2; app.open('ppl31', true);
  },
  go31(app) { const { S } = app, j = put31(S); Object.assign(j, { idle: false, done: false, drafts: {}, sel: 0 }); app.close(); app.stack = [{ n: 'home' }]; ACT.seeJob(app, S.f31.k); runJob(app, j); },
});
const at31 = k => app => { ACT.go(app, 'trips'); app.S.job = k; ACT.go(app, 'manage'); ACT.info31(app); };
const full31 = app => { ACT.go(app, 'trips'); ACT.blank31(app); Object.assign(app.S.f31.v, { to: ['Huế', 'Nha Trang', 'Đà Nẵng', 'Hội An'], at: +new Date(2026, 11, 24), end: +new Date(2026, 11, 29), money: 12000000, p: 2, go: 450, like: [0, 2, 6], near: [1] }); app.draw(); };
MAN.push(['31', 'Thông tin chuyến', 'home', [
  ['', 'Nhiều điểm đến, đã điền đủ', full31],
  ['b', 'Chuyến mới, chưa điền', app => { ACT.go(app, 'trips'); ACT.blank31(app); }],
  ['c', 'Chọn điểm đến', app => { full31(app); ACT.where31(app); }],
  ['d', 'Chọn ngày đi và về', app => { full31(app); ACT.date31(app); }],
  ['e', 'Ngân sách', app => { full31(app); ACT.money31(app); }],
  ['f', 'Thứ tự hiện tại', app => { full31(app); ACT.order31(app); }],
  ['g', 'Thứ tự AI đề xuất', app => { full31(app); ACT.order31(app); ACT.ai31(app, 1); }],
  ['h', 'Phương tiện', app => { full31(app); ACT.show31(app, 'move31'); }],
  ['i', 'Sửa chuyến đã có lịch trình', app => { at31('dn')(app); app.S.f31.v.to = ['Đà Nẵng', 'Hội An']; app.draw(); }],
  ['k', 'Lịch trình chưa khớp', app => { at31('dn')(app); app.S.f31.v.to = ['Đà Nẵng', 'Hội An']; ACT.save31(app); app.clear(); ACT.back(app); ACT.seeJob(app, 'dn'); }],
  ['l', 'Đổi khi còn phương án chờ chọn', app => { at31('hue')(app); app.S.f31.v.money = 5000000; app.draw(); ACT.save31(app); }],
  ['m', 'Hỏi số người trước khi lên lịch', app => { full31(app); app.S.f31.v.p = 0; ACT.start31(app); }],
  ['n', 'Tạo chuyến: kể hoặc tự điền', app => { ACT.go(app, 'trips'); ACT.plus31(app); }],
  ['o', 'Nơi chưa có ảnh, còn thiếu ngày và ngân sách', app => { ACT.go(app, 'trips'); ACT.blank31(app); app.S.f31.v.to = ['Sa Pa', 'Ninh Bình']; app.draw(); }],
]]);
