/* RD-13 Đi cùng nhau: thành viên và lời mời, bình chọn, nhật ký thay đổi, xin vào chuyến bằng mã. Người trong chuyến là j.mem (dùng chung với chia tiền); j.acc là tên đăng nhập của ai đã tham gia, không có thì chỉ để ghi tên */
const USERS13 = { 'Minh Anh': 'minhanh', 'Quốc Huy': 'quochuy', 'Thu Hà': 'thuha', 'Nam Phong': 'namphong', 'Lan Chi': 'lanchi' };
const JOIN13 = { NT8Q2M: 'Nam Phong' };
const acc13 = j => j.acc ??= {};
const av13 = (n, k = 0) => USERS13[n] ? face36(n) : ava(esc(n.trim().split(/\s+/).slice(-2).map(w => [...w][0].toUpperCase()).join('')), 'abc'[k % 3]);
const CODES13 = ['7K2M', '4Q9T', '8HX3'];
const code13 = j => (bare18(city11(j)).replace(/[^a-z]/g, '').slice(0, 2) + CODES13[(j.code || 0) % 3]).toUpperCase();
const same13 = (l, n) => l.some(x => x.toLowerCase() === n.toLowerCase());
const paid13 = (j, i) => (j.cur?.pay || []).some(x => x.by === i || x.to.includes(i)) || (j.cur?.back || []).some(r => r.f === i || r.t === i);
/* Bỏ một người: các số thứ tự phía sau lùi một bậc ở khoản chi và phiếu bầu */
const cut13 = (j, i) => {
  const f = k => k > i ? k - 1 : k, o = m => Object.fromEntries(Object.entries(m).filter(([k]) => +k !== i).map(([k, v]) => [f(+k), v]));
  delete acc13(j)[j.mem[i]]; j.mem.splice(i, 1);
  (j.cur?.pay || []).forEach(x => { x.by = f(x.by); x.to = x.to.map(f); if (x.w) x.w = o(x.w); });
  (j.cur?.back || []).forEach(r => { r.f = f(r.f); r.t = f(r.t); });
  (j.polls || []).forEach(p => { p.v = o(p.v); });
  if (j.clash?.w === i) j.clash = null;
  if (j.log) j.log = j.log.filter(x => x.w !== i);
  [...(j.log || []), ...(j.clash ? [j.clash] : [])].forEach(x => { x.w = f(x.w); });
};

/* Bốn phần của một chuyến dùng chung một hàng tab */
const nav13 = (j, on) => `<nav class="sub11" aria-label="Quản lý chuyến đi">${[['members', 'Thành viên'], ...(j.cur ? [['polls', 'Bình chọn']] : []), ['log', 'Hoạt động'], ['manage', 'Quản lý']].map(([n, t]) => `<button type="button" ${n === on ? 'aria-current="page"' : ''} ${a('tab11', n, t)}>${t}${n === 'log' && j.clash ? '<u aria-label="Có việc cần xem"></u>' : ''}</button>`).join('')}</nav>`;
const page13 = (j, on, body, foot = '') => `<div class="c64 m11 g13"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>${city11(j)}</h1></header><div class="scroll" data-k="${on}">${nav13(j, on)}${body}</div>${foot}</div>`;
const st13 = { sent: 'Chờ trả lời', no: 'Đã từ chối', old: 'Lời mời đã hết hạn' };
SCREEN.members = S => {
  const j = job(S), m = mem22(j), req = j.req || [], inv = j.inv || [], p = ppl(j) || 1;
  return page13(j, 'members', `${req.map((x, i) => `<section class="rq13">${av13(x.n, 2)}<span><b>${x.n}</b>muốn tham gia chuyến đi</span><div class="two"><button type="button" class="btn tonal" ${a('req13', i, 0)}>Từ chối</button><button type="button" class="btn primary" ${a('req13', i, 1)}>Đồng ý</button></div></section>`).join('')}
<div class="box11">${m.map((n, i) => i ? `<button type="button" class="pe13" ${a('one13', i)}>${ava22(j, i)}<span><b>${esc(n)}</b>${acc13(j)[n] ? `${n === j.own ? 'Trưởng nhóm, ' : ''}@${acc13(j)[n]}` : 'Chưa có tài khoản'}</span>${I('caret-right')}</button>` : `<div class="pe13">${ava22(j, 0)}<span><b>Bạn</b>${j.own ? 'Thành viên' : 'Trưởng nhóm'}</span></div>`).join('')}</div>
${m.length > p ? `<section class="pp13">${I('users')}<span>Chi phí đang tính cho ${p} người</span><button type="button" class="btn tonal" ${a('ppl13')}>Tính cho ${m.length} người</button></section>` : ''}
${inv.length ? `<h2 class="sec">Đã mời<small>Chưa nhận lời thì chưa xem được lịch trình</small></h2><div class="box11">${inv.map((x, i) => `<button type="button" class="pe13" ${a('inv13', i)}>${av13(x.n, i)}<span><b>${x.n}</b><em class="${x.st}">${st13[x.st]}</em></span>${I('caret-right')}</button>`).join('')}</div>` : ''}
${m.length < 2 && !inv.length && !req.length ? `<div class="state">${mascot('hi', 'still')}<b>Rủ thêm người đi cùng</b><p>Mọi người cùng sửa lịch, bình chọn và chia tiền.</p></div>` : ''}`,
    j.own ? '' : `<button type="button" class="fab63" aria-label="Thêm người" ${a('add13')}>${I('user-plus')}</button>`);
};
OVER.add13 = () => `<div class="pop m63 rev63 add63" style="right:16px;bottom:24px">${[['user-plus', 'Người chưa có tài khoản', 'guest13'], ['envelope-simple', 'Mời bằng tên người dùng', 'user13'], ['hash', 'Mời bằng mã', 'code13']].map(([ic, n, f]) => `<button type="button" ${a(f)}><i>${I(ic)}</i>${n}</button>`).join('')}<button type="button" class="x63" aria-label="Đóng" ${a('close')}>${I('x')}</button></div>`;
OVER.guest13 = () => form57('Thêm người chưa có tài khoản', 'Để chia tiền và tính số người. Người này không xem được chuyến đi.', '<input class="what req" aria-label="Tên" placeholder="Tên" maxlength="30">', 'saveguest13', 'Thêm');
STATE.q13 = () => '';
const find13 = S => {
  const j = job(S), q = bare18(S.q13).replace(/^@/, ''), l = Object.entries(USERS13).filter(([n, u]) => bare18(n).includes(q) || u.includes(q));
  return l.length ? l.map(([n, u], k) => { const inn = acc13(j)[n], out = (j.inv || []).some(x => x.n === n && x.st === 'sent'); return `<div class="pe13">${av13(n, k)}<span><b>${n}</b>@${u}</span>${inn || out ? `<em>${inn ? 'Đã tham gia' : 'Đã mời'}</em>` : `<button type="button" class="btn tonal" aria-label="Mời ${n}" ${a('send13', n)}>Mời</button>`}</div>`; }).join('') : `<div class="state">${mascot('oops', 'still')}<b>Không tìm thấy người này</b><p>Kiểm tra lại tên người dùng, hoặc mời bằng mã.</p></div>`;
};
OVER.user13 = S => `<section class="osheet a18 u13" role="dialog" aria-label="Mời bằng tên người dùng"><div class="sh"><b>Mời ai đi cùng?</b>${ib('x', 'Đóng', a('close'))}</div><label class="se18">${I('magnifying-glass')}<input class="q13" type="text" maxlength="40" aria-label="Tìm tên người dùng" placeholder="Tên hoặc tên người dùng" value="${esc(S.q13)}"></label><div class="rs18 ls13" data-k="u13">${find13(S)}</div></section>`;
OVER.code13 = S => sheet63('Mời bằng mã', 'Ai nhập mã này cũng cần bạn đồng ý mới vào được', `<div class="cd13"><strong>${code13(job(S))}</strong><span>Dùng được trong 7 ngày</span></div><div class="two"><button type="button" class="btn tonal" ${a('copy13')}>${I('copy')}Sao chép</button><button type="button" class="btn primary" ${a('link13')}>${I('share-network')}Gửi mã</button></div><button type="button" class="btn text block" ${a('new13')}>Đổi mã khác</button>`, 's13');
OVER.one13 = (S, i) => {
  const j = job(S), n = j.mem[i], u = acc13(j)[n], stay = paid13(j, i);
  return sheet63(esc(n), u ? `@${u}` : 'Chưa có tài khoản', `${u ? rows63([['Xem trang cá nhân', '', a('user08', n)]]) : `<button type="button" class="btn tonal block" ${a('user13')}>Mời vào chuyến đi</button>`}${j.own ? '' : !u && stay ? '<p class="nt13">Đang có tên trong khoản chi nên chưa bỏ được.</p>' : `<button type="button" class="btn text block red11" ${a('out13', i)}>${u ? 'Đưa ra khỏi chuyến' : 'Bỏ khỏi chuyến'}</button>`}`, 's13');
};
OVER.out13 = (S, i) => { const j = job(S), n = esc(j.mem[i]), u = acc13(j)[j.mem[i]]; return dlg31(u ? `Đưa ${n} ra khỏi chuyến?` : `Bỏ ${n}?`, u ? `${n} sẽ không xem và sửa được lịch trình nữa.${paid13(j, i) ? ' Tên vẫn còn trong các khoản chi.' : ''}` : 'Tên này sẽ không còn trong chuyến đi.', 'Huỷ', ['outok13', i], u ? 'Đưa ra' : 'Bỏ'); };
OVER.inv13 = (S, i) => { const x = job(S).inv[i]; return sheet63(x.n, st13[x.st], `<button type="button" class="btn tonal block" ${a('resend13', i)}>${x.st === 'sent' ? 'Nhắc lại' : 'Mời lại'}</button><button type="button" class="btn text block red11" ${a('recall13', i)}>${x.st === 'sent' ? 'Thu hồi lời mời' : 'Xoá khỏi danh sách'}</button>`, 's13'); };

/* Bình chọn: mỗi người một phiếu, đổi được tới khi trưởng nhóm đóng; hoà thì trưởng nhóm chọn */
const im13 = n => RATE[n]?.[0] || SPOT[n] || (/^Mì Quảng/.test(n) ? 'miquang' : '');
/* Ảnh của nơi, chưa có ảnh thì biểu tượng theo loại */
const pic13 = (S, n) => { const im = im13(n), x = info18(S, n); return `<i ${im ? IMG(im) : ''}>${im ? '' : I(x ? KIND[x.type][0] : 'map-pin')}</i>`; };
const poll13 = S => job(S).polls ??= [];
const count13 = p => p.o.map((_, k) => Object.values(p.v).filter(x => x === k).length);
const top13 = p => { const c = count13(p), m = Math.max(...c); return c.flatMap((x, k) => x === m ? [k] : []); };
/* Bình chọn bữa ăn của một ngày thì nơi thắng thay vào đúng bữa tối ngày đó */
const meal13 = (S, p) => p.d == null ? null : trip(S).days[p.d]?.filter(s => s.opts?.some(([n]) => n === p.o[p.win])).at(-1);
const card13 = (S, p, i) => {
  const j = job(S), c = count13(p), all = j.mem.filter((n, k) => !k || acc13(j)[n]).length, sum = Object.keys(p.v).length, done = p.win != null;
  const meal = done && meal13(S, p), has = s => raw58(s) === p.o[p.win], d = !done ? -1 : meal ? (has(meal) ? p.d : -1) : trip(S).days.findIndex(l => l.some(has)), { opts, o } = trip(S).bed, bed = done && opts[o][0] === p.o[p.win];
  return `<article class="po13"><h2>${esc(p.q)}</h2><p>${done ? 'Đã đóng' : sum < all ? `${sum}/${all} người đã bầu` : 'Mọi người đã bầu'}</p>
${p.o.map((n, k) => { const me = p.v[0] === k; return `<button type="button" class="${done && k === p.win ? 'win' : ''}" aria-pressed="${me}" ${done ? 'disabled' : ''} ${a('vote13', i, k)}><s style="width:${sum ? c[k] / sum * 100 : 0}%"></s>${pic13(S, n)}<span><b>${esc(n)}</b>${done && k === p.win ? 'Được chọn' : me ? 'Bạn chọn' : ''}</span><span class="vs13">${Object.entries(p.v).filter(([, x]) => x === k).map(([m]) => ava22(j, +m)).join('')}</span><strong>${c[k]}</strong></button>`; }).join('')}
${!done ? `<button type="button" class="btn tonal block" ${sum ? '' : 'disabled'} ${a('end13', i)}>Đóng bình chọn</button>` : d >= 0 || bed ? `<p class="in13">${I('check-circle', 1)}${bed ? 'Đã chọn làm nơi ở' : `Đã có trong ngày ${d + 1}`}</p>` : `<button type="button" class="btn primary block" ${a('put13', i)}>Đưa vào lịch</button>`}</article>`;
};
SCREEN.polls = S => {
  S.cur63 = true;
  const j = job(S); mem22(j);
  const l = poll13(S).map((p, i) => [p, i]);
  return page13(j, 'polls', l.length ? [...l.filter(([p]) => p.win == null), ...l.filter(([p]) => p.win != null)].map(([p, i]) => card13(S, p, i)).join('') : `<div class="state">${mascot('hi', 'still')}<b>Chưa có bình chọn nào</b><p>Đưa vài nơi lên để cả nhóm cùng chọn.</p></div>`,
    `<button type="button" class="fab63" aria-label="Tạo bình chọn" ${a('new13p')}>${I('plus')}</button>`);
};
OVER.tie13 = (S, i) => { const p = poll13(S)[i]; return sheet63('Đang hoà phiếu', 'Trưởng nhóm chọn giúp nhé', `<div class="ti13">${top13(p).map(k => { return `<button type="button" ${a('win13', i, k)}>${pic13(S, p.o[k])}<b>${esc(p.o[k])}</b></button>`; }).join('')}</div>`, 's13'); };
const ASK13 = ['Mình đi đâu?', 'Mình ăn ở đâu?', 'Mình ở đâu?'];
const opts13 = S => {
  const { o, s, k } = S.n13, q = bare18(s), l = data18(S).filter(x => x.k < 3 && (q ? bare18(x.n).includes(q) : x.k === k)), own = s.trim();
  return `${own && !l.some(x => bare18(x.n) === q) ? `<button type="button" class="rw58" ${a('own13')}><i>${I('plus')}</i><span><b>Dùng “${esc(own)}”</b></span></button>` : ''}${l.map(x => { const on = o.includes(x.n); return `<button type="button" class="rw13" aria-pressed="${on}" ${a('opt13', x.n)}>${pic13(S, x.n)}<span><b>${x.n}</b>${KINDS[x.k][0]}</span><u>${on ? I('check') : ''}</u></button>`; }).join('')}`;
};
const foot13 = S => { const n = S.n13.o.length; return `<button type="button" class="btn primary block" ${n < 2 ? 'disabled' : ''} ${a('savepoll13')}>${n < 2 ? 'Chọn ít nhất 2 nơi' : `Gửi bình chọn, ${n} nơi`}</button>`; };
SCREEN.newpoll = S => {
  const { q, o, s, k } = S.n13;
  return `<div class="c64 n13"><header>${ib('x', 'Đóng', a('back'))}<h1>Bình chọn mới</h1></header>
<input class="qs13" aria-label="Câu hỏi" maxlength="80" placeholder="${ASK13[k]}" value="${esc(q)}">
<div class="opt kd13">${KINDS.slice(0, 3).map(([n], i) => `<button type="button" class="chip" aria-pressed="${i === k}" ${a('kind13', i)}>${n}</button>`).join('')}</div>
<label class="se18">${I('magnifying-glass')}<input class="s13" type="text" maxlength="60" aria-label="Tìm hoặc gõ tên nơi" placeholder="Tìm hoặc gõ tên nơi" value="${esc(s)}"></label>
${o.length ? `<div class="rail ch31" data-k="ch13">${o.map((n, i) => `<button type="button" class="chip" aria-label="Bỏ ${esc(n)}" ${a('rm13', i)}>${esc(n)}${I('x')}</button>`).join('')}</div>` : ''}
<div class="scroll ls13" data-k="ls13">${opts13(S)}</div><footer class="ft31">${foot13(S)}</footer></div>`;
};
SCREEN.newpoll.input = (app, e) => {
  const { n13 } = app.S;
  if (e.matches('.qs13')) n13.q = e.value;
  if (e.matches('.s13')) { n13.s = e.value; app.el.querySelector('.ls13').innerHTML = opts13(app.S); }
};

/* Hoạt động: việc người khác làm trong chuyến. Hai người sửa cùng một nơi thì để người dùng chọn bản giữ lại */
const stop13 = (S, c) => c && trip(S).days[c.d]?.find(s => raw58(s) === c.n);
SCREEN.log = S => {
  const j = job(S), l = j.log || []; S.cur63 = !!j.cur; mem22(j);
  const c = j.cur && j.clash, s = stop13(S, c), ver = (k, who, t) => `<button type="button" ${a('fix13', k)}>${who}<b>${clock(t)}</b><small>tới ${clock(t + s.len)}</small></button>`;
  return page13(j, 'log', `${s ? `<section class="cl13"><h2>Hai người cùng sửa giờ</h2><p>${nameOf(s)}, ngày ${c.d + 1}. Bạn giữ bản nào?</p><div>${ver(0, 'Của bạn', s.t)}${ver(1, `Của ${name22(j, c.w)}`, c.t)}</div></section>` : ''}
${l.length ? [...new Set(l.map(x => x.at))].map(at => `<h2 class="sec">${at}</h2><div class="box11">${l.filter(x => x.at === at).map(x => `<button type="button" class="pe13 lg13" ${a('log13', l.indexOf(x))}>${ava22(j, x.w)}<span><b>${name22(j, x.w)}</b>${x.x}</span><time>${x.h}</time></button>`).join('')}</div>`).join('') : s ? '' : `<div class="state">${mascot('hi', 'still')}<b>Chưa có hoạt động</b><p>Những gì người khác thêm hoặc sửa trong chuyến sẽ hiện ở đây.</p></div>`}`);
};
/* Báo ngay trên lịch trình, để không ai mất phần mình sửa mà không biết */
const note13 = S => { const s = S.cur63 && stop13(S, job(S).clash); return strip66(S) + (s ? `<button type="button" class="nc13" ${a('tab13')}>${I('warning-circle', 1)}<span><b>${nameOf(s)}: hai người cùng sửa</b>Chọn bản muốn giữ</span>${I('caret-right')}</button>` : ''); };

/* Xin vào chuyến của người khác. Chưa được đồng ý thì chỉ biết tên người tạo chuyến */
STATE.j13 = () => ({ v: '', err: '' });
STATE.ask13 = () => [];
SCREEN.join = S => {
  const { v, err } = S.j13;
  return `<div class="c64 jo13"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Tham gia chuyến đi</h1></header><div class="scroll"><p>Nhập mã do người tạo chuyến gửi cho bạn.</p>
<label class="${err ? 'bad' : ''}"><input class="c13" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Mã chuyến đi" placeholder="Mã 6 ký tự" value="${esc(v)}">${ib('clipboard-text', 'Dán mã', a('paste13'))}</label><p class="er13" role="alert">${err}</p></div>
<footer class="ft31"><button type="button" class="btn primary block" ${v.length === 6 ? '' : 'disabled'} ${a('ask13')}>Gửi yêu cầu</button></footer></div>`;
};
SCREEN.join.input = (app, e) => { if (!e.matches('.c13')) return; e.value = e.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); Object.assign(app.S.j13, { v: e.value, err: '' }); app.el.querySelector('.er13').textContent = ''; app.el.querySelector('.jo13 label').className = ''; app.el.querySelector('.ft31 .btn').disabled = e.value.length < 6; };
const wait13 = S => S.ask13.map((c, i) => `<button type="button" class="wt13" ${a('wait13', i)}>${av13(JOIN13[c], 1)}<span><b>Chuyến của ${JOIN13[c]}</b>Chờ ${JOIN13[c]} đồng ý</span>${I('caret-right')}</button>`).join('');
OVER.wait13 = (S, i) => sheet63(`Chuyến của ${JOIN13[S.ask13[i]]}`, 'Được đồng ý thì chuyến đi hiện ở Chuyến đi của tôi', `<button type="button" class="btn text block red11" ${a('unask13', i)}>Thu hồi yêu cầu</button>`, 's13');

SCREEN.members.input = (app, e) => { if (e.matches('.q13')) { app.S.q13 = e.value; app.el.querySelector('.ls13').innerHTML = find13(app.S); return; } SCREEN.stop.input(app, e); };
const undo13 = (app, t, f) => { app.close(); app.draw(); app.toast(t, f); };
Object.assign(ACT, {
  add13(app) { app.open('add13'); },
  guest13(app) { form(app, 'guest13'); },
  saveguest13(app) { const j = job(app.S), n = val(app, '.req'); if (same13(mem22(j), n)) return app.toast('Đã có người tên này'); j.mem.push(n); done57(app, `Đã thêm ${esc(n)}`); },
  user13(app) { app.S.q13 = ''; app.open('user13'); if (!app.quiet) app.el.querySelector('.q13').focus(); },
  send13(app, n) { const j = job(app.S); j.inv = [...(j.inv || []).filter(x => x.n !== n), { n, st: 'sent' }]; app.draw(); still58(app, 'user13'); },
  code13(app) { app.open('code13'); },
  copy13(app) { app.toast('Đã sao chép mã'); },
  link13(app) { app.toast('Đang mở bảng chia sẻ của điện thoại'); },
  new13(app) { const j = job(app.S); j.code = (j.code || 0) + 1; still58(app, 'code13'); app.toast('Mã cũ không dùng được nữa'); },
  one13(app, i) { app.open('one13', i); },
  out13(app, i) { app.open('out13', i); },
  /* Còn trong khoản chi thì giữ tên để sổ chi không lệch, chỉ mất quyền vào chuyến */
  outok13(app, i) { const j = job(app.S), n = j.mem[i]; if (paid13(j, i)) { delete acc13(j)[n]; (j.polls || []).forEach(p => { if (p.win == null) delete p.v[i]; }); } else cut13(j, i); undo13(app, `Đã bỏ ${esc(n)} khỏi chuyến`); },
  ppl13(app) { const j = job(app.S), was = j.p; j.p = j.mem.length; undo13(app, `Chi phí tính cho ${j.p} người`, () => { j.p = was; }); },
  req13(app, i, ok) {
    const j = job(app.S), [x] = j.req.splice(i, 1);
    if (!ok) return undo13(app, `Đã từ chối ${x.n}`, () => j.req.splice(i, 0, x));
    /* Đã ghi tên để chia tiền từ trước thì vẫn là người đó */
    if (!j.mem.includes(x.n)) j.mem.push(x.n);
    acc13(j)[x.n] = x.u; j.inv = (j.inv || []).filter(y => y.n !== x.n); undo13(app, `${x.n} đã vào chuyến`);
  },
  inv13(app, i) { app.open('inv13', i); },
  resend13(app, i) { const x = job(app.S).inv[i], old = x.st; x.st = 'sent'; undo13(app, old === 'sent' ? `Đã nhắc ${x.n}` : `Đã mời lại ${x.n}`); },
  recall13(app, i) { const l = job(app.S).inv, [x] = l.splice(i, 1); undo13(app, x.st === 'sent' ? 'Đã thu hồi lời mời' : 'Đã xoá', () => l.splice(i, 0, x)); },
  vote13(app, i, k) { const { v } = poll13(app.S)[i]; if (v[0] === k) delete v[0]; else v[0] = k; app.draw(); },
  end13(app, i) { const l = top13(poll13(app.S)[i]); if (l.length > 1) return app.open('tie13', i); ACT.win13(app, i, l[0]); },
  win13(app, i, k) { const p = poll13(app.S)[i]; p.win = k; undo13(app, 'Đã đóng bình chọn', () => { p.win = null; }); },
  put13(app, i) { const { S } = app, p = poll13(S)[i], n = p.o[p.win], x = data18(S).find(y => y.n === n); if (x?.k === 2) return ACT.bed18(app, x.o); const s = meal13(S, p), was = s?.o; if (s) { s.o = s.opts.findIndex(y => y[0] === n); s.mine = true; app.draw(); return app.toast(`Bữa tối ngày ${p.d + 1}: ${n}`, () => { s.o = was; }); } S.day = Math.min(p.d ?? Math.max(0, today11(job(S))), trip(S).days.length - 1); new63(app, n, -1, im13(n), x?.type ?? 3); if (!x) app.S.ed.s.own = true; },
  new13p(app) { app.S.n13 = { q: '', o: [], s: '', k: 0 }; app.stack.push({ n: 'newpoll' }); app.draw(); },
  kind13(app, k) { Object.assign(app.S.n13, { k, s: '' }); app.draw(); app.el.querySelector('.ls13').scrollTop = 0; },
  opt13(app, n) { const { o } = app.S.n13, i = o.indexOf(n); if (i < 0 && o.length > 4) return app.toast('Chọn nhiều nhất 5 nơi'); if (i < 0) o.push(n); else o.splice(i, 1); app.draw(); },
  own13(app) { const { n13 } = app.S, n = n13.s.trim(); if (same13(n13.o, n)) return app.toast('Nơi này đã có trong bình chọn'); if (n13.o.length > 4) return app.toast('Chọn nhiều nhất 5 nơi'); n13.o.push(n); n13.s = ''; app.draw(); },
  rm13(app, i) { app.S.n13.o.splice(i, 1); app.draw(); },
  savepoll13(app) { const { S } = app, { q, o, k } = S.n13; const p = { q: q.trim() || ASK13[k], o, v: {} }; poll13(S).unshift(p); put03(S, 'g:' + S.job, { poll: p }); ACT.back(app); if (app.top().n === 'chat') return; app.el.querySelector('.scroll').scrollTop = 0; app.toast('Đã gửi cho cả nhóm'); },
  log13(app, i) { const { S } = app, x = job(S).log[i]; if (x.to) return ACT.go(app, x.to, ''); S.day = x.d; ACT.go(app, 'itinerary', ''); },
  tab13(app) { ACT.go(app, 'log', 'Hoạt động'); },
  fix13(app, k) { const { S } = app, j = job(S), c = j.clash, s = stop13(S, c), was = s.t; if (k) s.t = c.t; j.clash = null; undo13(app, k ? `Đã dùng bản của ${name22(j, c.w)}` : 'Đã giữ bản của bạn', () => { s.t = was; j.clash = c; }); },
  join13(app) { app.close(); app.S.j13 = { v: '', err: '' }; app.stack.push({ n: 'join' }); app.draw(); if (!app.quiet) app.el.querySelector('.c13').focus(); },
  /* Bộ nhớ tạm của máy, trong bản mẫu là mã của Nam Phong */
  paste13(app) { app.S.j13 = { v: 'NT8Q2M', err: '' }; app.draw(); },
  ask13(app) {
    const { S } = app, { v } = S.j13, mine = keys11(S).some(k => code13(S.jobs[k]) === v);
    S.j13.err = mine ? 'Bạn đã ở trong chuyến này.' : !JOIN13[v] ? 'Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé.' : S.ask13.includes(v) ? `Bạn đã gửi yêu cầu, đang chờ ${JOIN13[v]}.` : '';
    if (S.j13.err) return app.draw();
    S.ask13.push(v); app.stack = [{ n: 'home' }, { n: 'trips' }]; app.draw(); app.toast(`Đã gửi yêu cầu tới ${JOIN13[v]}`);
  },
  wait13(app, i) { app.open('wait13', i); },
  unask13(app, i) { const l = app.S.ask13, [x] = l.splice(i, 1); undo13(app, 'Đã thu hồi yêu cầu', () => l.splice(i, 0, x)); },
});
const on13 = (n, f) => app => { open11('dn', 'manage')(app); ACT.tab11(app, n); f?.(app); };
MAN.push(['13', 'Đi cùng nhau', 'home', [
  ['', 'Thành viên và lời mời', on13('members')],
  ['b', 'Ba cách thêm người', on13('members', app => ACT.add13(app))],
  ['c', 'Mời bằng tên người dùng', on13('members', app => ACT.user13(app))],
  ['d', 'Mời bằng mã', on13('members', app => ACT.code13(app))],
  ['e', 'Bình chọn', on13('polls')],
  ['f', 'Hoà phiếu', on13('polls', app => { ACT.vote13(app, 0, 0); ACT.end13(app, 0); })],
  ['g', 'Đã đóng, đưa vào lịch', on13('polls', app => { ACT.vote13(app, 0, 1); ACT.end13(app, 0); app.clear(); })],
  ['h', 'Tạo bình chọn', on13('polls', app => { ACT.new13p(app); ACT.kind13(app, 1); ACT.opt13(app, 'Bánh xèo Dì Lan'); ACT.opt13(app, 'Mì Quảng Cô Bảy'); })],
  ['i', 'Hoạt động, hai người cùng sửa', on13('log')],
  ['k', 'Xin vào chuyến bằng mã', app => { list11(app); ACT.join13(app); ACT.paste13(app); }],
  ['l', 'Chờ được đồng ý', app => { list11(app); ACT.join13(app); ACT.paste13(app); ACT.ask13(app); app.clear(); }],
  ['m', 'Lịch trình báo hai người cùng sửa', open11('dn', 'itinerary')],
]]);
