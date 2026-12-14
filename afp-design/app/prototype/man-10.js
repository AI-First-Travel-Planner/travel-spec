/* RD-10 Chuyến được chia sẻ: xem chuyến của người khác theo kiểu câu chuyện hoặc gọn, rồi chép nguyên hoặc nhờ AI chỉnh. Chỉ hiện những phần người đăng đã cho xem */
/* Mỗi ngày một dòng: giờ, tên, số của loại nơi trong KIND. at, cost chỉ có khi người đăng cho xem */
const SH10 = {
  t1: { q: 'Đà Nẵng', title: 'Đà Nẵng, Hội An', who: ['MA', 'b', 'Minh Anh'], when: '12/12/2026', p: 2, at: new Date(2026, 11, 9), cost: 3200000, pics: ['mykhe', 'miquang', 'hoian', 'danang'], l: 11, use: 3, see: 189,
    txt: 'A 3 days 2 nights trip explore Da Nang & Hoi An for 2 people by motobike', vi: 'Chuyến 3 ngày 2 đêm khám phá Đà Nẵng và Hội An cho 2 người, đi bằng xe máy',
    day: ['7:30 Mì Quảng Cô Bảy/0, 9:00 Bảo tàng Chăm/3, 11:30 Bún chả cá Ông Tư/0, 14:00 Bán đảo Sơn Trà/6, 16:30 Biển Mỹ Khê/2, 18:30 Bánh xèo Dì Lan/0, 20:30 Cầu Rồng/3', '7:30 Bánh mì Cô Tư/0, 9:00 Ngũ Hành Sơn/6, 11:00 Làng rau Trà Quế/3, 12:30 Cơm gà Bà Lành/0, 14:30 Chùa Cầu/3, 16:00 Phố cổ/3, 19:00 Cao lầu Cô Sáu/0', '6:00 Biển An Bàng/2, 8:00 Cà phê Góc Phố/0, 9:30 Làng gốm Thanh Hà/3, 11:30 Mì Quảng Chú Năm/0, 14:00 Chợ Hàn/4, 15:30 Cà phê Sân Thượng/0, 17:00 Chùa Linh Ứng/5'] },
  t2: { q: 'Đà Nẵng', title: 'Hội An, Đà Nẵng', who: ['TH', 'c', 'Thu Hà'], when: '02/07/2026', p: 2, pics: ['hoian', 'hoianst', 'cham', 'sontra'], l: 8, use: 12, see: 640, txt: '',
    say: [['QH', 'a', 'Quốc Huy', '3 thg 7', 'Ngày ba có mệt quá không bạn?'], ['TH', 'c', 'Thu Hà', '3 thg 7', 'Hơi dày, bỏ bớt chợ Hàn là vừa.']],
    day: ['9:00 Chùa Cầu/3, 10:30 Phố cổ/3, 12:00 Cao lầu Cô Sáu/0, 14:30 Chợ Hội An/4, 16:00 Cà phê Góc Phố/0, 19:00 Phố đèn lồng/7', '6:00 Làng rau Trà Quế/3, 8:30 Lớp nấu ăn Trà Quế/7, 12:00 Cơm gà Bà Lành/0, 15:00 Biển An Bàng/2, 18:00 Mì Quảng Chú Năm/0, 20:00 Chè bắp Cẩm Nam/0', '8:00 Mì Quảng Cô Bảy/0, 9:30 Bảo tàng Chăm/3, 12:00 Bánh xèo Dì Lan/0, 14:30 Biển Mỹ Khê/2, 18:00 Bún chả cá Ông Tư/0, 21:00 Cầu Rồng/3', '7:00 Bán đảo Sơn Trà/6, 9:00 Chùa Linh Ứng/5, 11:30 Hải sản Cô Năm/0, 14:00 Ngũ Hành Sơn/6, 16:00 Chợ Hàn/4, 17:30 Cà phê Sân Thượng/0'] },
  s1: { q: 'Nha Trang', title: 'Nha Trang nghỉ biển', who: ['QH', 'a', 'Quốc Huy'], when: '20/08/2026', p: 4, at: new Date(2026, 7, 14), pics: ['nhatrang', 'palms'], l: 27, use: 8, see: 412, txt: 'Một ngày ngoài đảo, còn lại thong thả trong phố. Đi tàu sớm thì nước êm.',
    say: [['TH', 'c', 'Thu Hà', '21 thg 8', 'Tắm bùn có hợp với trẻ nhỏ không bạn?']],
    day: ['9:00 Bãi biển Trần Phú/2, 12:00 Bún cá Cô Ba/0, 15:00 Tháp Bà Ponagar/5, 18:30 Hải sản Chú Sáu/0', '8:00 Hòn Mun/6, 12:30 Cơm trưa trên đảo/0, 15:30 Hòn Tằm/2, 19:00 Chợ đêm Nha Trang/4', '8:30 Viện Hải dương học/3, 11:30 Nem nướng Dì Hoa/0, 15:00 Tắm bùn khoáng/7, 18:30 Quảng trường 2 Tháng 4/3', '7:00 Hòn Chồng/6, 9:00 Cà phê Sóng/0, 10:30 Chợ Đầm/4, 12:00 Bún sứa Cô Tám/0'] },
  s2: { q: 'Hà Nội', title: 'Hà Nội cuối tuần', who: ['TH', 'c', 'Thu Hà'], when: '05/10/2026', p: 2, pics: ['hanoi'], l: 15, use: 5, see: 230, txt: 'Đi bộ là chính, hai ngày vừa đủ.',
    day: ['7:30 Phở Cụ Tùng/0, 9:00 Hồ Hoàn Kiếm/3, 10:30 Phố cổ Hà Nội/3, 12:00 Bún chả Cô Hiền/0, 14:30 Văn Miếu/3, 19:00 Cà phê trứng Ngõ Nhỏ/0', '7:00 Hồ Tây/6, 8:30 Chùa Trấn Quốc/5, 10:00 Lăng Chủ tịch Hồ Chí Minh/3, 12:00 Chả cá Phố Cũ/0, 14:00 Bảo tàng Dân tộc học/3, 17:00 Chợ Đồng Xuân/4'] },
  s4: { q: 'Hội An', title: 'Hội An đi chậm', who: ['QH', 'a', 'Quốc Huy'], when: '16/11/2026', p: 1, pics: ['hoian', 'miquang', 'hoianst'], l: 6, use: 1, see: 74, txt: 'Mỗi buổi một nơi, còn lại ngồi cà phê.',
    day: ['8:30 Phố cổ/3, 11:30 Cao lầu Cô Sáu/0, 15:00 Làng gốm Thanh Hà/3, 18:30 Cơm gà Bà Lành/0', '7:00 Làng rau Trà Quế/3, 10:00 Cà phê Góc Phố/0, 12:00 Mì Quảng Chú Năm/0, 15:30 Biển An Bàng/2'] },
  s5: { q: 'Vũng Tàu', title: 'Vũng Tàu cuối tuần', who: ['TH', 'c', 'Thu Hà'], when: '02/11/2026', p: 4, at: new Date(2026, 9, 31), cost: 2850000, pics: ['vungtau', 'baisau', 'banhkhot', 'haidang'], l: 9, use: 4, see: 118, txt: 'Nhớ lên hải đăng sớm, đứng trên đó thấy trọn hai bãi.',
    day: ['9:00 Bãi Sau/2, 12:00 Bánh khọt Dì Tư/0, 14:30 Bạch Dinh/3, 16:30 Mũi Nghinh Phong/6, 18:30 Lẩu cá đuối Hai Lúa/0', '5:30 Hải đăng/3, 8:00 Tượng Chúa Kitô/5, 10:00 Hòn Bà/6, 12:00 Bún riêu Cô Út/0, 14:00 Chợ Xóm Lưới/4'] },
};
for (const k in SH10) SH10[k].id = k;
const num10 = x => [x.day.length, x.day.join().split(',').length, x.p];
const ok10 = (S, id) => !S.feed.hide.has(id) && !S.feed.mute.has(SH10[id].who[2]);
STATE.fol = () => new Set();

/* Nối quãng đường cho hai nơi liền nhau sau khi bớt hoặc thêm nơi */
const link10 = t => { t.days.forEach((l, d) => l.forEach((s, i) => { const n = l[i + 1]; if (!n) delete s.leg; else if (s.leg?.[0] !== n.id) s.leg = [n.id, (i + d) % 3, KM[(i + d) % 3]]; })); return t; };
/* Nơi ở thành phố chưa có bản đồ mẫu được rải lên các ngã tư của bản đồ chung */
const CROSS10 = [930, 1020, 1200, 1290].flatMap(y => [760, 860, 1080, 1180, 1280].map(x => [x, y]));
const make10 = j => {
  const x = SH10[j.src], bed = (LOCAL[x.q] || ANY).bed; let n = 0;
  return link10({ name: x.title, j, src: j.src, ideas: [], spare: [], bed: { opts: bed, o: 0 }, days: x.day.map(l => l.split(', ').map(v => {
    const [, h, m, name, k] = v.match(/^(\d+):(\d+) (.+)\/(\d)$/), o = { id: ++uid, t: h * 60 + +m, len: +k ? 90 : 60, open: [300, 1380] }, E = k === '0' && Object.values(LOCAL).map(y => y.eat).find(e => e.some(y => y[0] === name));
    if (!BASE[x.q]) o.at = CROSS10[n++ * 7 % 20];
    return E ? { ...o, kind: 'eat', opts: E, o: E.findIndex(y => y[0] === name) } : { ...o, kind: 'spot', name, type: +k, food: k === '0', img: im13(name) };
  })) });
};
const N10 = { 1: 'Một mình', 2: '2 người' };
const job10 = id => { const x = SH10[id], j = { q: x.q, d: `${x.day.length} ngày`, n: N10[x.p] || 'Nhóm bạn', p: x.p, src: id, cover: x.pics[0], done: true }; j.picked = x.title; j.cur = make10(j); return j; };
/* Chuyến đang xem: của người khác lấy từ bảng trên, của mình dựng từ lịch trình hiện tại */
const src10 = (S, id) => {
  const x = SH10[id];
  if (x) { const t = (x.job ??= Object.assign(job10(id), { at: x.at, hid: !x.at })).cur; return { ...x, t, go: x.at && `${dm(x.at)} – ${dm(new Date(+x.at + (x.day.length - 1) * 864e5))}/${x.at.getFullYear()}`, pay: x.cost && `Đã chi ${money(x.cost)}` }; }
  const k = id.slice(3), j = S.jobs[k], show = show14(j);
  return { id, me: k, title: city11(j), who: ['me', '', 'Bạn'], when: 'Vừa xong', p: ppl(j), t: j.cur, at: show.at && (j.at || D63), go: show.at && when11(j), pay: show.cost && cost14(j), pics: pics14(j, show), txt: esc(j.txt || ''), l: 0, use: 0, see: 1 };
};
const copy10 = (S, id) => keys11(S).find(k => S.jobs[k].src === id && S.jobs[k].same);

const WEEK10 = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const pic10 = s => { const p = im13(raw58(s)); return `<i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[kindOf(s)][0])}</i>`; };
const path10 = (x, y, h = 44) => `<svg viewBox="0 0 328 ${h}" height="${h}" aria-hidden="true"><path d="M${x} 2C${x} ${h * .7} ${y} ${h * .3} ${y} ${h - 2}"/></svg>`;
/* Câu chuyện: các nơi nằm so le hai bên, nối bằng một đường chấm. Gọn: mỗi ngày một bảng giờ và tên */
const story10 = l => l.map((s, i) => `${path10(i ? (i % 2 ? 90 : 238) : 170, i % 2 ? 238 : 90)}<button type="button" class="sp10 ${i % 2 ? 'r' : ''}" ${a('place06', nameOf(s))}>${pic10(s)}<span><b>${nameOf(s)}</b>${clock(s.t)}</span></button>`).join('');
const brief10 = l => `<div class="box11">${l.map(s => `<button type="button" ${a('place06', nameOf(s))}><time>${clock(s.t)}</time><span>${nameOf(s)}</span>${I(KIND[kindOf(s)][0])}</button>`).join('')}</div>`;
const day10 = (x, l, d, short) => {
  const at = x.at && new Date(+x.at + d * 864e5), bed = x.t.bed.opts[x.t.bed.o][0];
  return `<section class="dy10"><header><div><h2>Ngày ${d + 1}</h2><p>${at ? `${WEEK10[at.getDay()]}, ${dm(at)}<br>` : ''}${l.length ? `${l.length} điểm dừng, ${clock(l[0].t)} – ${clock(l.at(-1).t)}` : 'Chưa có hoạt động'}</p></div><em aria-hidden="true">NGÀY<b>${String(d + 1).padStart(2, '0')}</b></em></header>
${l.length ? (short ? brief10 : story10)(l) : ''}${d < x.t.days.length - 1 ? `<p class="bd10">${I('bed')}Nghỉ đêm: ${bed}</p>` : ''}</section>`;
};
STATE.sh = () => ({ id: 't1', short: 0 });
SCREEN.shared = S => {
  /* Mở bản đồ thì mượn chỗ của chuyến đang xem, quay lại thì trả về như cũ */
  if (S.sh.was) { [S.job, S.cur63, S.day] = S.sh.was; S.sh.was = null; }
  const { id, short } = S.sh, x = src10(S, id), n = x.t.days.flat(), on = S.feed.like.has(id), sv = S.feed.save.has(id), fol = S.fol.has(x.who[2]), vi = S.feed.tr.has(id), says = cms09(S, id).length, got = !x.me && copy10(S, id) != null;
  const kinds = KIND.map(([ic, t], k) => [ic, t, n.filter(s => kindOf(s) === k).length]).filter(k => k[2]).sort((p, q) => q[2] - p[2]);
  return `<div class="sh10"><div class="bar10">${ib('arrow-left', 'Quay lại', a('back'))}<b aria-hidden="true">${x.title}</b>${ib('share-network', 'Chia sẻ', a('send10'))}${ib('dots-three', 'Tuỳ chọn', a('menu10'), 'dots')}</div>
<div class="scroll main" data-k="sh10"><div class="ph10"><div class="pics" data-k="pics10">${x.pics.map(p => `<i ${IMG(p)}></i>`).join('')}</div>${x.pics.length > 1 ? `<span class="dots" aria-hidden="true">${x.pics.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}</div>
<div class="tk10"><div><h1>${x.title}</h1>${x.go || x.pay ? `<p>${[x.go, x.pay].filter(Boolean).join('<u></u>')}</p>` : ''}<dl><div><dt>Ngày</dt><dd>${x.t.days.length}</dd></div><div><dt>Điểm dừng</dt><dd>${n.length}</dd></div>${x.p ? `<div><dt>Người</dt><dd>${x.p}</dd></div>` : ''}</dl>
<div class="by10"><button type="button" ${x.me ? a('go', 'me', 'Tài khoản') : a('user08', x.who[2])}>${ava(x.who[0], x.who[1])}<span><b>${x.who[2]}</b>${x.when}</span></button>${x.me ? '' : `<button type="button" class="btn tonal" aria-pressed="${fol}" ${a('fol10', x.who[2])}>${fol ? 'Đang theo dõi' : 'Theo dõi'}</button>`}</div></div></div>
<div class="ac10"><button type="button" class="lk" aria-label="Thích" aria-pressed="${on}" ${a('like', id)}>${I('heart', on ? 1 : 0)}${x.l + on}</button><button type="button" aria-label="Bình luận, ${says}" ${a('says10')}>${I('chat-circle')}${says}</button>${x.me ? '' : `<button type="button" class="sv" aria-label="Lưu" aria-pressed="${sv}" ${a('save', id)}>${I('bookmark-simple', sv ? 1 : 0)}</button>`}<span>${x.use + got} lượt dùng<br>${x.see} lượt xem</span></div>
${x.txt ? `<p class="tx10">${vi ? x.vi : x.txt}</p>${x.vi ? `<button type="button" class="dich" ${a('tr', id)}>${vi ? 'Xem bản gốc' : 'Dịch sang tiếng Việt'}</button>` : ''}` : ''}
<div class="go10"><button type="button" class="btn tonal" ${a('rec10')}>${I('film-slate')}Video</button><button type="button" class="btn tonal" ${a('map10')}>${I('map-trifold')}Bản đồ</button>${x.me ? `<button type="button" class="btn primary" ${a('mine10')}>Mở lịch trình</button>` : `<button type="button" class="btn primary" ${a('use10', id)}>Dùng lịch này</button>`}</div>
<ul class="kd10" aria-label="${n.length} điểm dừng theo loại">${kinds.map(([ic, t, c]) => `<li>${I(ic)}<b>${c}</b>${t}</li>`).join('')}</ul>
<div class="sg10" role="tablist" aria-label="Kiểu xem">${['Câu chuyện', 'Lịch trình gọn'].map((t, i) => `<button type="button" role="tab" aria-selected="${i === short}" ${a('mode10', i)}>${t}</button>`).join('')}</div>
${x.t.days.map((l, d) => day10(x, l, d, short)).join('')}
<section class="cm10"><h2>Bình luận</h2>${says ? list09(S, id) : '<p>Chưa có bình luận nào.</p>'}</section></div>
${bar09(S, id)}</div>`;
};
const past10 = app => { const e = app.el.querySelector('.sh10'); e.classList.toggle('past', e.querySelector('.main').scrollTop > 196); };
SCREEN.shared.after = past10;
SCREEN.shared.scroll = (app, e) => { if (e.matches('.main')) past10(app); if (e.matches('.pics')) e.parentNode.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === Math.round(e.scrollLeft / e.clientWidth))); };
SCREEN.shared.input = (app, e) => type09(app, e);

OVER.menu10 = (S, { at }) => pop63([['eye-slash', 'Ẩn chuyến này', a('hide10', 0)], ['user-minus', 'Ẩn bài của ' + SH10[S.sh.id].who[2], a('hide10', 1)], ['flag', 'Báo cáo', a('report', S.sh.id)]], `right:${at.r}px;top:${at.b}px`);
/* Đã chép rồi thì mở lại bản đã chép, không tạo thêm bản trùng */
OVER.use10 = (S, id) => sheet63('Dùng lịch này', SH10[id].title, `<div class="us10">${[copy10(S, id) == null ? ['copy', 'Chép nguyên lịch', 'Thành chuyến của bạn, sửa thoải mái', a('copy10', id)] : ['check-circle', 'Mở chuyến đã chép', 'Bạn đã chép lịch này', a('open10', id)], ['sparkle', 'Nhờ AI chỉnh', 'Theo số ngày, số người và ngân sách', a('tune10', id)]].map(([ic, t, s, act], i) => `<button type="button" ${act}><i>${I(ic, i)}</i><span><b>${t}</b>${s}</span>${I('caret-right')}</button>`).join('')}</div>`);

/* Nhờ AI chỉnh: mở ra đã chọn sẵn theo chuyến gốc, chỉ đổi điều khác mình */
const WISH10 = ['Thong thả hơn', 'Tiết kiệm hơn', 'Thêm món ngon', 'Ít di chuyển'];
SCREEN.tune = S => {
  const { id, d, n, v, wish, more } = S.tn10, x = SH10[id], row = (h, k, l, f) => `<h2>${h}</h2><div class="chips">${l.map((t, i) => `<button type="button" class="chip" aria-pressed="${f(t, i)}" ${a('tn10', k, i)}>${t}</button>`).join('')}</div>`;
  return `<div class="c64 tn10"><header>${ib('x', 'Đóng', a('back'))}<h1>Nhờ AI chỉnh</h1></header><div class="scroll" data-k="tn10"><div class="fr10"><i ${IMG(x.pics[0])}></i><span><b>${x.title}</b>Lịch của ${x.who[2]}</span></div>
<h2>Mấy ngày?</h2><div class="st10"><button type="button" class="iconbtn" aria-label="Bớt một ngày" ${d > 1 ? '' : 'disabled'} ${a('tn10', 'd', -1)}>−</button><b role="status">${d} ngày</b><button type="button" class="iconbtn" aria-label="Thêm một ngày" ${d < 14 ? '' : 'disabled'} ${a('tn10', 'd', 1)}>+</button></div>
${row('Đi với ai?', 'n', PICK.n[1], t => t === n)}
<h2>Ngân sách cả chuyến</h2><label class="mo10"><input inputmode="numeric" aria-label="Ngân sách cả chuyến" placeholder="Không bắt buộc" value="${v ? v.toLocaleString('vi-VN') : ''}">₫</label>
${row('Bạn muốn đổi gì?', 'w', WISH10, (t, i) => wish.has(i))}<textarea rows="2" maxlength="300" aria-label="Kể thêm cho AI" placeholder="Hoặc kể thêm cho AI">${esc(more)}</textarea></div>
<footer class="ft31"><button type="button" class="btn primary block" ${a('ai10')}>${I('sparkle', 1)}Lên lịch với AI</button></footer></div>`;
};
SCREEN.tune.input = (app, e) => {
  const x = app.S.tn10;
  if (e.matches('textarea')) return void (x.more = e.value);
  x.v = Math.min(+e.value.replace(/\D/g, ''), 999999999); e.value = x.v ? x.v.toLocaleString('vi-VN') : '';
};
const NAMES10 = ['Gần với bản gốc', 'Thong thả', 'Tiết kiệm'];
/* Ba bản chỉnh đều dựng từ lịch gốc. Không giữ được hết thì ghi rõ đã bỏ gì */
const fit10 = (j, k, wish) => {
  const t = make10(j), want = days62(j), cut = t.days.splice(want).flat().length;
  if (t.days.length < want) { const l = Array.from({ length: want - t.days.length }, (_, i) => MORE62[i % 6]); t.days.push(...makeTrip({ q: j.q }, { list0: l }).days); }
  /* Bớt nơi cho thong thả: bớt quán phụ trước, rồi tới điểm tham quan, giữ bữa chính */
  const worth = s => s.opts ? 3 : kindOf(s) ? 2 : 1, drop = (l, max) => { while (l.length > max) { const low = Math.min(...l.map(worth)); l.splice(l.findLastIndex(s => worth(s) === low), 1); } };
  t.days.forEach((l, d) => {
    if (wish.has(3) && l.length > 3) { const i = l.findLastIndex(s => !s.opts && kindOf(s)); if (i >= 0) l.splice(i, 1); }
    if (k === 1 || wish.has(0)) drop(l, 4);
    /* Tiết kiệm: bớt nơi có vé */
    if (k === 2 || wish.has(1)) for (let i = l.length; i-- && l.length > 3;) if (TICK[l[i].name] > 0) l.splice(i, 1);
    if (wish.has(2) && !l.some(s => clash(s, { t: 930, len: 60 }))) { const E = (LOCAL[j.q] || ANY).eat; l.push({ id: ++uid, kind: 'eat', t: 930, len: 60, opts: E, o: d % E.length, open: [390, 1260] }); l.sort((x, y) => x.t - y.t); }
  });
  if (k === 2 || wish.has(1)) { const low = o => o.reduce((m, y, i) => y[1] < o[m][1] ? i : m, 0); t.bed.o = low(t.bed.opts); t.days.flat().forEach(s => { if (s.opts) s.o = low(s.opts); }); }
  return Object.assign(link10(t), { name: NAMES10[k], note: cut ? `Bỏ ${cut} điểm dừng vì chỉ đi ${want} ngày` : '' });
};
/* Dòng nhỏ dẫn về lịch gốc */
const by10 = t => SH10[t.src] ? `<button type="button" class="ln10" ${a('see10', t.src)}>${ava(SH10[t.src].who[0], SH10[t.src].who[1])}<span>Từ lịch của <b>${SH10[t.src].who[2]}</b></span>${I('caret-right')}</button>` : '';

Object.assign(ACT, {
  see10(app, id) {
    const { S } = app;
    if (!SH10[id]) S.job = id.slice(3);
    S.cid = id; S.sh = { id, short: 0 }; app.stack.push({ n: 'shared', s: { cid: id, sh: S.sh } }); app.draw(); app.el.querySelector('.sh10 .main').scrollTop = 0; past10(app);
  },
  mode10(app, i) { app.S.sh.short = i; app.draw(); },
  fol10(app, n) { flip(app.S.fol, n); app.draw(); },
  send10(app) { if (!SH10[app.S.sh.id]) return ACT.share14(app); ACT.send09(app); },
  menu10(app, b) { app.open(SH10[app.S.sh.id] ? 'menu10' : 'mine14', { at: spot(app, b) }); },
  hide10(app, all) {
    const { feed, sh } = app.S, n = SH10[sh.id].who[2], s = all ? feed.mute : feed.hide, x = all ? n : sh.id;
    s.add(x); app.close(); ACT.back(app); app.toast(all ? `Đã ẩn mọi bài của ${n}` : 'Đã ẩn chuyến này', () => s.delete(x));
  },
  /* Chuyến của người khác nằm tạm cạnh các chuyến của mình dưới một khoá ẩn, không lọt vào danh sách nào */
  map10(app) { ACT.lend10(app); ACT.map56(app); },
  rec10(app) { ACT.lend10(app); ACT.go(app, 'recap', 'Nhìn lại chuyến đi'); },
  lend10(app) {
    const { S } = app, { id } = S.sh, x = src10(S, id);
    S.sh.was = [S.job, S.cur63, S.day];
    if (!x.me) Object.defineProperty(S.jobs, 'xem', { value: SH10[id].job, configurable: true, enumerable: false });
    Object.assign(S, { job: x.me || 'xem', cur63: true, day: 0 });
  },
  mine10(app) { const k = app.S.sh.id.slice(3); app.stack = [{ n: 'home' }]; ACT.seeJob(app, isNaN(k) ? k : +k); },
  use10(app, id) { app.open('use10', id); },
  open10(app, id) { app.close(); app.stack = [{ n: 'home' }]; ACT.seeJob(app, copy10(app.S, id)); },
  copy10(app, id) {
    const { S } = app, was = app.stack, k = S.jobs.push(Object.assign(job10(id), { same: 1 })) - 1;
    app.close(); app.stack = [{ n: 'home' }]; ACT.seeJob(app, k);
    app.toast('Đã chép vào Chuyến đi của tôi', () => { delete S.jobs[k]; app.stack = was; });
  },
  tune10(app, id) { const x = SH10[id]; app.S.tn10 = { id, d: x.day.length, n: N10[x.p] || 'Nhóm bạn', v: 0, wish: new Set(), more: '' }; app.close(); app.stack.push({ n: 'tune' }); app.draw(); },
  tn10(app, k, i) { const x = app.S.tn10; if (k === 'd') x.d += i; else if (k === 'n') x.n = PICK.n[1][i]; else flip(x.wish, i); app.draw(); },
  ai10(app) {
    const { S } = app, { id, d, n, v, wish } = S.tn10, x = SH10[id];
    if (keys11(S).some(k => !S.jobs[k].done)) return app.toast('AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé');
    const j = { q: x.q, d: `${d} ngày`, n, p: n === (N10[x.p] || 'Nhóm bạn') ? x.p : 0, money: v, src: id, cover: x.pics[0], names: NAMES10, done: false };
    j.drafts = Object.fromEntries([0, 1, 2].map(k => [k, fit10(j, k, wish)]));
    const k = S.jobs.push(j) - 1; app.stack = [{ n: 'home' }]; ACT.seeJob(app, k); runJob(app, j);
  },
});
const on10 = (id, f) => app => { ACT.see10(app, id); f?.(app); };
const at10 = (app, s) => { const m = app.el.querySelector('.sh10 .main'); m.scrollTop = m.querySelector(s).offsetTop - 110; past10(app); };
const tune10 = f => on10('t1', app => { ACT.tune10(app, 't1'); Object.assign(app.S.tn10, { d: 2, v: 2000000 }); app.draw(); f?.(app); });
MAN.push(['10', 'Chuyến được chia sẻ', 'home', [
  ['', 'Chuyến của người khác', on10('t1')],
  ['b', 'Kiểu câu chuyện', on10('t1', app => at10(app, '.sg10'))],
  ['c', 'Lịch trình gọn', on10('t1', app => { ACT.mode10(app, 1); at10(app, '.sg10'); })],
  ['d', 'Bình luận', on10('t2', app => ACT.says10(app))],
  ['e', 'Bản đồ', on10('s5', app => ACT.map10(app))],
  ['f', 'Dùng lịch này', on10('t1', app => ACT.use10(app, 't1'))],
  ['g', 'Đã chép thành chuyến của bạn', on10('t1', app => ACT.copy10(app, 't1'))],
  ['h', 'Nhờ AI chỉnh', tune10()],
  ['i', 'AI chỉnh xong, có điều không đáp ứng được', tune10(app => { ACT.ai10(app); job(app.S).done = true; ACT.options(app); })],
  ['k', 'Bài của bạn, như người khác thấy', on14('dn', app => { all14(app); ACT.draft14(app, 'cost'); ACT.send14(app); app.clear(); ACT.see10(app, 'me-dn'); })],
]]);
