/* RD-11 Chuyến đi của tôi: danh sách, quản lý, đổi ảnh bìa, xoá chuyến; hai tab Kỷ niệm và Ghi chú của một chuyến. Hôm nay trong bản mẫu là 09:30 ngày 13/12/2026 */
const NOW = new Date(2026, 11, 13);
Object.assign(LOCAL, { 'Đà Nẵng': { eat: [['Mì Quảng Cô Bảy', 50], ['Bún chả cá Ông Tư', 45], ['Bánh xèo Dì Lan', 80]], bed: [['Khách sạn Sông Xanh', 560], ['Homestay Gần Biển', 390], ['Căn hộ Mỹ Khê', 720]] } });
Object.assign(ADDR, { 'Mì Quảng Cô Bảy': '42 Hải Phòng, Hải Châu, Đà Nẵng', 'Bún chả cá Ông Tư': '109 Nguyễn Chí Thanh, Hải Châu, Đà Nẵng', 'Bánh xèo Dì Lan': '23 Hoàng Diệu, Hải Châu, Đà Nẵng', 'Khách sạn Sông Xanh': '88 Bạch Đằng, Hải Châu, Đà Nẵng', 'Homestay Gần Biển': '15 An Thượng 4, Ngũ Hành Sơn, Đà Nẵng', 'Căn hộ Mỹ Khê': '210 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng' });
SAMPLE['Đà Nẵng'] = [['danang', ['Biển Mỹ Khê, Cầu Rồng', 'Ngũ Hành Sơn, bảo tàng Chăm', 'Bán đảo Sơn Trà, chợ Hàn']], ['sontra', ['Bán đảo Sơn Trà, biển Mỹ Khê', 'Ngũ Hành Sơn, Cầu Rồng', 'Bảo tàng Chăm, chợ Hàn']], ['miquang', ['Chợ Hàn, Cầu Rồng', 'Món hải sản, biển Mỹ Khê', 'Bảo tàng Chăm, cà phê ven sông']]];
Object.assign(SPOT, { 'Cầu Rồng': 'danang', 'Bảo tàng Chăm': 'cham', 'Bán đảo Sơn Trà': 'sontra' });
/* Ba chuyến có sẵn mang khoá chữ, nằm cùng chỗ với chuyến người dùng tạo nên mọi màn khác mở được như nhau */
const had = (o, more) => { const j = { done: true, ...o }; j.picked = plans(j)[0].name; Object.assign(j.cur = makeTrip(j, plans(j)[0]), more); return j; };
/* Khoản chi có sẵn, chia đều cho n người */
const pay11 = n => ([v, t, g, d, by]) => ({ v, n: t, g, d, at: 0, pl: '', by, to: [...Array(n).keys()], how: 0, w: {}, img: 0 });
STATE.jobs = () => Object.assign([], {
  dn: had({ q: 'Đà Nẵng', d: '3 ngày', n: '2 người', at: new Date(2026, 11, 12), money: 3000000, mem: ['Bạn', 'Minh Anh'], acc: { 'Minh Anh': 'minhanh' }, req: [{ n: 'Thu Hà', u: 'thuha' }], inv: [{ n: 'Quốc Huy', st: 'sent' }, { n: 'Lan Chi', st: 'old' }], polls: [{ q: 'Tối nay ăn ở đâu?', d: 1, o: ['Bánh xèo Dì Lan', 'Bún chả cá Ông Tư', 'Mì Quảng Cô Bảy'], v: { 1: 1 } }], clash: { n: 'Chợ Hàn', d: 2, w: 1, t: 930 }, log: [{ w: 1, at: 'Hôm nay', h: '08:12', x: 'đã thêm Bán đảo Sơn Trà vào ngày 3', d: 2 }, { w: 1, at: 'Hôm nay', h: '07:50', x: 'đã tạo bình chọn Tối nay ăn ở đâu?', to: 'polls' }, { w: 1, at: 'Hôm qua', h: '21:05', x: 'đã đổi giờ Cầu Rồng', d: 0 }, { w: 1, at: 'Hôm qua', h: '10:20', x: 'đã ghi Taxi từ sân bay, 150.000 ₫', to: 'spend' }] }, { pay: [[1120000, 'Khách sạn Sông Xanh', 2, -1, 0], [150000, 'Taxi từ sân bay', 1, 0, 1], [120000, 'Vé Bảo tàng Chăm', 3, 0, 1], [100000, 'Mì Quảng Cô Bảy', 0, 0, 0], [70000, 'Cà phê sáng', 0, 1, 0]].map(pay11(2)), notes: [{ t: 'Mang áo khoác mỏng, tối ở Sơn Trà khá lạnh' }, { t: 'Thuê xe máy', task: 1, ok: 1 }, { t: 'Mua quà ở chợ Hàn', task: 1 }] }),
  hue: { q: 'Huế', d: '3 ngày', n: 'Nhóm bạn', done: true },
  vt: had({ q: 'Vũng Tàu', d: '2 ngày', n: 'Cả nhà', p: 4, at: new Date(2026, 10, 7), money: 2500000, mem: ['Bạn', 'Thu Hà', 'Quốc Huy', 'Lan Chi'], acc: { 'Thu Hà': 'thuha', 'Quốc Huy': 'quochuy' } }, { pay: [[1040000, 'Homestay Gió Biển', 2, -1, 0], [640000, 'Xe khách khứ hồi', 1, 0, 2], [480000, 'Lẩu cá đuối', 0, 0, 1], [40000, 'Vé hải đăng', 3, 1, 1]].map(pay11(4)), back: [{ f: 3, t: 0, v: 490000 }, { f: 3, t: 2, v: 60000 }, { f: 1, t: 2, v: 30000 }], pics: [{ p: 'baisau', n: 'Bãi Sau lúc sáu giờ', d: 'Cả nhà dậy sớm, nước rất êm.' }, { p: 'haidang', n: 'Lên hải đăng', d: '' }, { p: 'banhkhot', n: 'Bánh khọt nóng', d: '' }] }),
});
/* Cũ trước, mới sau: chuyến có sẵn rồi tới chuyến người dùng tạo */
const keys11 = S => { const l = Object.keys(S.jobs); return [...S.home.mine ? l.filter(isNaN) : [], ...l.filter(k => !isNaN(k)).map(Number)]; };
/* Ngày thứ mấy của chuyến: âm là chưa đi, quá số ngày là đã đi xong */
const today11 = j => j.cur ? Math.round((NOW - (j.at || D63)) / 864e5) : -1;
const cover11 = j => { const w = where(j.to?.[0] || j.q); return j.cover || COVER[w?.[0]] || w?.[1] || 'palms'; };
const city11 = j => j.to ? j.to.slice(0, 2).join(', ') + (j.to.length > 2 ? ` và ${j.to.length - 2} nơi` : '') : where(j.q)?.[0] || 'Chuyến mới';
/* Số ngày của chuyến: theo thông tin chuyến khi lịch trình chưa khớp, còn lại theo lịch trình */
const len31 = j => j.len || (j.cur ? j.cur.days.length : days62(j));
const when11 = j => { const s = j.at || D63, e = new Date(s); e.setDate(e.getDate() + len31(j) - 1); return `${dm(s)} – ${dm(e)}/${e.getFullYear()}`; };
/* Chuyến đang đi: ảnh lớn, việc kế tiếp trong hôm nay */
const now11 = (S, k, all) => {
  const j = S.jobs[k], d = today11(j), n = j.cur.days[d].find(s => s.t > 570);
  return `<button type="button" class="tk" ${a(all ? 'seeJob' : 'today66', k)}><span class="im" ${IMG(cover11(j))}></span><span class="bd"><em>Ngày ${d + 1}/${j.cur.days.length}</em><b>${city11(j)}</b>${n ? `${clock(n.t)} ${nameOf(n)}` : 'Hôm nay không còn hoạt động'}</span></button>`;
};
const live11 = S => keys11(S).filter(k => { const j = S.jobs[k], d = today11(j); return j.done && !j.fresh && d >= 0 && d < j.cur?.days.length; });
const gone11 = j => j.done && !j.fresh && j.cur && today11(j) >= j.cur.days.length;
const dots11 = (j, k) => ib('dots-three-vertical', `Tuỳ chọn chuyến ${city11(j)}`, a('menu11', k), 'dots');
const tix11 = (S, k) => {
  const j = S.jobs[k], p = ppl(j), far = far39(S, k), wait = far ? 'Chưa tải về máy' : j.idle ? 'Chưa có lịch trình' : !j.done ? 'AI đang lên lịch trình' : !j.cur ? 'Chờ chọn phương án' : j.fresh ? 'Có phương án mới' : j.off ? 'Lịch trình chưa khớp' : '';
  return `<article class="tix11"><button type="button" ${a('seeJob', k)}><span><b>${city11(j)}</b><span class="${j.off && !j.fresh ? 'off' : wait ? 'ai' : ''}">${wait ? I(far ? 'wifi-slash' : j.idle ? 'calendar-blank' : j.off && !j.fresh ? 'warning-circle' : 'sparkle', 1) + wait : when11(j)}</span><span class="nums"><span>Ngày<b>${len31(j)}</b></span>${p ? `<span>Người đi<b>${p}</b></span>` : ''}</span></span><i ${IMG(cover11(j))}></i></button>${dots11(j, k)}</article>`;
};
SCREEN.trips = S => {
  const ks = keys11(S).reverse(), on = live11(S), past = ks.filter(k => gone11(S.jobs[k])), next = ks.filter(k => !on.includes(k) && !past.includes(k));
  const group = (h, l, f) => l.length ? `<h2 class="sec">${h}</h2>${l.map(k => f(S, k)).join('')}` : '';
  return `<div class="c64 l11"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Chuyến đi của tôi</h1>${ks.some(k => S.jobs[k].cur) ? ib('wallet', 'Ví', a('wal22')) : ''}</header><div class="scroll" data-k="l11">${vf72(S)}${wait13(S)}${ks.length ? group('Đang đi', on, (S, k) => `<div class="big11">${now11(S, k, 1)}${dots11(S.jobs[k], k)}</div>`) + group('Sắp đi', next, tix11) + group('Đã đi', past, tix11) : `<div class="state">${mascot('hi', 'still')}<b>Bạn chưa có chuyến đi nào</b><p>Kể nơi bạn muốn đến, AI sẽ lên lịch.</p><button type="button" class="btn primary" ${a('new11')}>${I('sparkle', 1)}Lên lịch với AI</button><button type="button" class="btn text" ${a('blank31')}>Tự điền thông tin</button></div>`}</div>${ks.length ? `<button type="button" class="fab63" aria-label="Lên lịch chuyến mới" ${a('plus31')}>${I('plus')}</button>` : ''}</div>`;
};
OVER.menu11 = (S, at) => pop63([['sliders-horizontal', 'Quản lý chuyến đi', a('manage11')], ['image', 'Đổi ảnh bìa', a('cover11')], [job(S).own ? 'sign-out' : 'trash', `${job(S).own ? 'Rời' : 'Xoá'} chuyến đi`, a('del11'), 0, 1]], `right:${Math.min(at.r + 8, 130)}px;${near(at, 170)}`);

/* Quản lý: đúng thứ tự của bản gốc. Chuyến chưa có lịch trình thì chưa có gì để xuất hay xem lại */
SCREEN.manage = S => {
  const j = job(S), row = (ic, n, act, red) => `<button type="button" class="${red ? 'red' : ''}" ${act}>${I(ic)}<span>${n}</span>${red ? '' : I('caret-right')}</button>`, to = (ic, n, s) => row(ic, n, a('go', s, n));
  return `<div class="c64 m11 g13"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>${city11(j)}</h1></header><div class="scroll" data-k="m11">${nav13(j, 'manage')}
<div class="box11">${row('chat-circle', 'Trò chuyện', a('chat03'))}${row('share-network', `Chia sẻ chuyến đi${see14(j) === 'me' ? '' : `<small>${SEE14.find(x => x[0] === see14(j))[2]}</small>`}`, a('share14'))}${row('image', 'Đổi ảnh bìa', a('cover11'))}${row('calendar-blank', 'Điểm đến và ngày đi', a('info31'))}</div>
${j.cur ? `<h2 class="sec">Kể lại chuyến đi</h2><div class="box11">${to('film-slate', 'Nhìn lại chuyến đi', 'recap')}${row('file-arrow-down', 'Xuất lịch trình', a('exp16'))}</div>` : ''}
<div class="box11">${row(j.own ? 'sign-out' : 'trash', `${j.own ? 'Rời' : 'Xoá'} chuyến đi`, a('del11'), 1)}</div></div></div>`;
};
OVER.del11 = S => job(S).own ? dlg31(`Rời chuyến ${city11(job(S))}?`, 'Bạn sẽ không xem và sửa được lịch trình nữa. Muốn vào lại thì cần được mời.', 'Huỷ', ['delok11'], 'Rời chuyến') : `<section class="dialog dlg" role="alertdialog" aria-label="Xoá chuyến đi"><b>Xoá chuyến ${city11(job(S))}?</b><p>Chuyến đi, lịch trình và các phương án chờ chọn của chuyến đi này sẽ bị xoá và không khôi phục được.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Huỷ</button><button type="button" class="btn destructive" ${a('delok11')}>Xoá</button></div></section>`;
/* Ảnh trong máy, dùng chung cho ảnh bìa và kỷ niệm */
const ROLL = ['danang', 'hoianst', 'mykhe', 'hue', 'vungtau', 'dalat', 'sontra', 'baisau', 'haidang', 'miquang', 'cham', 'hoian'];
OVER.roll11 = (S, f) => {
  const cur = f === 'setcover11' && cover11(job(S));
  return sheet63(cur ? 'Đổi ảnh bìa' : 'Chọn ảnh', '', `<div class="roll11" data-k="roll">${ROLL.map((p, i) => `<button type="button" aria-label="Ảnh ${i + 1}" aria-pressed="${p === cur}" ${IMG(p)} ${a(f, p)}>${p === cur ? I('check-circle', 1) : ''}</button>`).join('')}</div>`);
};

/* Kỷ niệm */
const tab11 = (S, k, body, foot) => `<div class="d63 t11">${bar63(S)}<div class="scroll main" data-k="${k}">${cov63(S, k)}${body}</div>${foot}</div>`;
SCREEN.memory = S => {
  S.cur63 = true;
  const l = trip(S).pics || [];
  return tab11(S, 'memory', l.length ? `<div class="mem11">${l.map((x, i) => `<button type="button" aria-label="Mở kỷ niệm ${i + 1}" ${IMG(x.p)} ${a('mem11', i)}>${x.n ? `<b>${esc(x.n)}</b>` : ''}</button>`).join('')}</div>` : `<div class="shoot11"><div>${ib('images', 'Chọn ảnh từ máy', a('pick11'))}<button type="button" class="cam11" aria-label="Chụp ảnh" ${a('snap11')}>${I('camera', 1)}</button></div><b>Thêm ảnh cho chuyến đi</b><p>Chụp ngay hoặc chọn ảnh có sẵn. Mỗi ảnh có tiêu đề và lời kể riêng.</p></div>`,
    l.length ? `<button type="button" class="fab63" aria-label="Thêm ảnh" ${a('addmem11')}>${I('plus')}</button>` : '');
};
OVER.addmem11 = () => `<div class="pop m63 rev63 add63" style="right:16px;bottom:24px">${[['camera', 'Chụp ảnh', 'snap11'], ['images', 'Chọn ảnh từ máy', 'pick11']].map(([ic, n, f]) => `<button type="button" ${a(f)}><i>${I(ic)}</i>${n}</button>`).join('')}<button type="button" class="x63" aria-label="Đóng" ${a('close')}>${I('x')}</button></div>`;
const pair11 = (rm, ok) => `<div class="two">${rm ? `<button type="button" class="btn text red11" ${rm}>Xoá</button>` : ''}<button type="button" class="btn primary" ${ok}>Lưu</button></div>`;
OVER.mem11 = S => { const { x, i } = S.mem; return sheet63(i == null ? 'Kỷ niệm mới' : 'Kỷ niệm', '', `<div class="ph11" ${IMG(x.p)}></div><input class="what" aria-label="Tiêu đề" placeholder="Tiêu đề" value="${esc(x.n)}"><textarea rows="2" aria-label="Lời kể" placeholder="Kể lại khoảnh khắc này">${esc(x.d)}</textarea>${pair11(i == null ? '' : a('rmmem11'), a('savemem11'))}`, 'f57 e11'); };

/* Ghi chú và việc cần làm: một ô gõ, nút bên trái đổi giữa hai loại */
STATE.n11 = () => ({ v: '', task: 0 });
SCREEN.notes = S => {
  S.cur63 = true;
  const l = trip(S).notes || [], { v, task } = S.n11, pick = f => l.map((x, i) => [x, i]).filter(([x]) => f(x)), todo = pick(x => x.task), txt = pick(x => !x.task);
  return tab11(S, 'notes', `${todo.length ? `<h2 class="sec">Việc cần làm<small>Xong ${todo.filter(([x]) => x.ok).length}/${todo.length}</small></h2><div class="box11 do11">${todo.map(([x, i]) => `<div class="${x.ok ? 'ok' : ''}"><button type="button" class="iconbtn" role="checkbox" aria-checked="${!!x.ok}" aria-label="${esc(x.t)}" ${a('do11', i)}><u>${x.ok ? I('check') : ''}</u></button><button type="button" ${a('note11', i)}>${esc(x.t)}</button></div>`).join('')}</div>` : ''}${txt.length ? `<h2 class="sec">Ghi chú</h2>${txt.map(([x, i]) => `<button type="button" class="nt11" ${a('note11', i)}>${esc(x.t)}</button>`).join('')}` : ''}${l.length ? '' : `<div class="state">${mascot('hi', 'still')}<b>Chưa có ghi chú nào</b><p>Ghi điều cần nhớ, hoặc lập danh sách việc cần làm.</p></div>`}`,
    `<footer class="say11">${ib('list-checks', 'Thêm việc cần làm', `aria-pressed="${!!task}" ${a('kind11')}`)}<input aria-label="${task ? 'Việc cần làm' : 'Ghi chú'}" placeholder="${task ? 'Thêm việc cần làm' : 'Viết ghi chú'}" value="${esc(v)}">${ib('paper-plane-tilt', 'Thêm', `${v.trim() ? '' : 'disabled'} ${a('send11')}`, 'go11', 1)}</footer>`);
};
OVER.note11 = (S, i) => { const x = trip(S).notes[i]; return sheet63(x.task ? 'Việc cần làm' : 'Ghi chú', '', `<textarea class="req" rows="3" aria-label="Nội dung">${esc(x.t)}</textarea>${pair11(a('rmnote11', i), a('savenote11', i))}`, 'f57 e11'); };
SCREEN.memory.scroll = SCREEN.notes.scroll = SCREEN.itinerary.scroll;
SCREEN.notes.input = (app, e) => {
  if (e.closest('.say11')) { app.S.n11.v = e.value; app.el.querySelector('.go11').disabled = !e.value.trim(); }
  if (e.matches('.req')) app.el.querySelector('.osheet .primary').disabled = !e.value.trim();
};
Object.assign(ACT, {
  menu11(app, k, b) { app.S.job = k; app.open('menu11', spot(app, b)); },
  manage11(app) { app.close(); ACT.go(app, 'manage'); },
  cover11(app) { app.open('roll11', 'setcover11'); },
  setcover11(app, p) { const j = job(app.S), was = j.cover, same = p === cover11(j); app.close(); if (same) return; j.cover = p; app.draw(); app.toast('Đã đổi ảnh bìa', () => { j.cover = was; }); },
  del11(app) { app.open('del11'); },
  delok11(app) { const { own } = job(app.S); delete app.S.jobs[app.S.job]; app.close(); app.stack = [{ n: 'home' }, { n: 'trips' }]; app.draw(); app.toast(own ? 'Đã rời chuyến đi.' : 'Đã xoá chuyến đi.'); },
  new11(app) { app.close(); ACT.go(app, 'home'); if (!app.quiet) app.el.querySelector('.cmp textarea').focus(); },
  /* Đổi tab thì thay màn đang đứng, để nút quay lại vẫn ra khỏi chuyến đi */
  tab11(app, n, t) { if (!SCREEN[n]) return ACT.go(app, n, t); app.top().n = n; app.draw(); },
  pick11(app) { app.open('roll11', 'got11'); },
  snap11(app) { ACT.got11(app, where(job(app.S).q)?.[1] || 'palms'); },
  got11(app, p) { app.S.mem = { x: { p, n: '', d: '' } }; app.open('mem11'); },
  addmem11(app) { app.open('addmem11'); },
  mem11(app, i) { app.S.mem = { x: trip(app.S).pics[i], i }; app.open('mem11'); },
  savemem11(app) { const { x, i } = app.S.mem; Object.assign(x, { n: val(app, '.what'), d: val(app, 'textarea') }); if (i == null) (trip(app.S).pics ??= []).unshift(x); done57(app, 'Đã lưu kỷ niệm'); },
  rmmem11(app) { const l = trip(app.S).pics, { i } = app.S.mem, [x] = l.splice(i, 1); app.close(); app.draw(); app.toast('Đã xoá ảnh', () => l.splice(i, 0, x)); },
  kind11(app) { const n = app.S.n11; n.task = n.task ? 0 : 1; app.draw(); },
  send11(app) { const n = app.S.n11; (trip(app.S).notes ??= []).push({ t: n.v.trim(), task: n.task }); n.v = ''; app.draw(); [...app.el.querySelectorAll(n.task ? '.do11>div' : '.nt11')].at(-1).scrollIntoView({ block: 'nearest' }); app.el.querySelector('.say11 input').focus(); },
  do11(app, i) { const x = trip(app.S).notes[i]; x.ok = !x.ok; app.draw(); },
  note11(app, i) { app.open('note11', i); },
  savenote11(app, i) { trip(app.S).notes[i].t = val(app, '.req'); app.close(); app.draw(); },
  rmnote11(app, i) { const l = trip(app.S).notes, [x] = l.splice(i, 1); app.close(); app.draw(); app.toast('Đã xoá', () => l.splice(i, 0, x)); },
});
const open11 = (k, n) => app => { ACT.go(app, 'trips'); if (n === 'manage') { app.S.job = k; return ACT.go(app, n); } ACT.seeJob(app, k); ACT.tab11(app, n); };
const list11 = app => ACT.go(app, 'trips');
MAN.push(['11', 'Chuyến đi của tôi', 'home', [
  ['', 'Đang đi, sắp đi, đã đi', list11],
  ['b', 'Chưa có chuyến nào', app => { app.S.home.mine = false; list11(app); }],
  ['c', 'Tuỳ chọn của một chuyến', app => { list11(app); tap(app, '.tix11 .iconbtn'); }],
  ['d', 'Quản lý chuyến đi', open11('dn', 'manage')],
  ['e', 'Đổi ảnh bìa', app => { open11('dn', 'manage')(app); tap(app, '[data-a*=cover11]'); }],
  ['f', 'Xoá chuyến đi', app => { open11('dn', 'manage')(app); tap(app, '[data-a*=del11]'); }],
  ['g', 'Ghi chú và việc cần làm', open11('dn', 'notes')],
  ['h', 'Kỷ niệm, chưa có ảnh', open11('dn', 'memory')],
  ['i', 'Kỷ niệm', open11('vt', 'memory')],
  ['k', 'Một kỷ niệm', app => { open11('vt', 'memory')(app); tap(app, '[data-a*=mem11]'); }],
]]);
