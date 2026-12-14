/* RD-60 Khám phá: bảng tin check-in, vẽ lại theo OD-01 */
STATE.feed = () => ({ tab: 1, at: 'Đà Nẵng', like: new Set(), save: new Set(), hide: new Set(), mute: new Set(), tr: new Set() });

/* t: thứ tự thời gian, số nhỏ là mới hơn · s: điểm đồ ăn, giá cả, không gian, dịch vụ, hiện ở trang chi tiết */
const POSTS = [
  { id: 'p1', t: 3, who: ['QH', 'a', 'Quốc Huy'], when: '12 thg 12', place: 'Sơn Trà Marina', r: '4.0', n: '3.732', km: 12, ad: 'Hồ Xanh, Sơn Trà, Đà Nẵng', txt: 'Quán nhìn thẳng ra vịnh, đứng vào là có ảnh đẹp nhưng đồ uống ở mức bình thường. Tổng thể vẫn nên ghé khi đến Đà Nẵng.', s: [3, 3, 5, 3], ph: 'sontra', l: 7 },
  { id: 'p2', t: 5, who: ['MA', 'b', 'Minh Anh'], when: '10 thg 12', place: 'Mì Quảng Bà Mua', r: '4.3', n: '5.118', km: 2, ad: 'Trần Bình Trọng, Hải Châu, Đà Nẵng', txt: 'Tô đầy thịt, rau tươi. Đi trước 11 giờ để khỏi chờ bàn.', s: [5, 4, 3, 4], ph: 'miquang', l: 19 },
  { id: 'p3', t: 1, who: ['NP', 'c', 'Nam Phong'], when: '07:40, 13 thg 12', place: 'Bánh khọt Gốc Vú Sữa', r: '4.2', n: '8.640', km: 594, ad: 'Nguyễn Trường Tộ, Vũng Tàu', txt: '', s: [5, 4, 3, 3], ph: 'banhkhot', l: 23 },
  { id: 'p4', t: 4, who: ['TH', 'c', 'Thu Hà'], when: '18:12, 11 thg 12', place: 'Café Phố Hội', r: '5.0', n: '6', km: 23, ad: 'Trần Phú, Hội An, Đà Nẵng', txt: '', s: [5, 4, 5, 4], ph: 'hoianst', l: 5 },
  { id: 'p5', t: 7, who: ['MA', 'b', 'Minh Anh'], when: '9 thg 12', place: 'Cà phê Sân Thượng', r: '4.5', n: '904', km: 1, ad: 'Bạch Đằng, Hải Châu, Đà Nẵng', txt: 'Ngồi tầng trên cùng thấy trọn cầu Rồng. Tối cuối tuần rất đông.', s: [4, 4, 5, 4], ph: 'danang', l: 14 },
  { id: 'p6', t: 6, who: ['QH', 'a', 'Quốc Huy'], when: '10 thg 12', place: 'Bãi biển Mỹ Khê', r: '4.7', n: '4.699', km: 3, ad: 'Võ Nguyên Giáp, Sơn Trà, Đà Nẵng', txt: 'Sáng sớm nước êm, có chỗ gửi xe ngay lối xuống.', s: [4, 5, 5, 4], ph: 'mykhe', l: 31 },
  { id: 'p7', t: 2, who: ['NP', 'c', 'Nam Phong'], when: '12 thg 12', place: 'Ngọ Môn', r: '4.6', n: '12.480', km: 98, ad: 'Phú Hậu, Huế', txt: '', s: [4, 4, 5, 4], ph: 'hue', l: 12 },
  { id: 'p8', t: 8, who: ['TH', 'c', 'Thu Hà'], when: '8 thg 12', place: 'Khu nghỉ Hàng Dừa', r: '4.8', n: '1.276', km: 6, ad: 'Trường Sa, Ngũ Hành Sơn, Đà Nẵng', txt: 'Hồ bơi sát bãi biển, phòng sạch. Nên đặt phòng tầng cao.', s: [4, 3, 5, 5], ph: 'palms', l: 9 },
  { id: 't1', t: 1.5, who: ['MA', 'b', 'Minh Anh'], when: '12 thg 12', title: SH10.t1.title, at: 'Đà Nẵng', num: num10(SH10.t1), txt: SH10.t1.txt, vi: SH10.t1.vi, ph: 'danang', pics: SH10.t1.pics, l: 11 },
  { id: 't2', t: 10, who: ['TH', 'c', 'Thu Hà'], when: '02/07/2026', title: SH10.t2.title, at: 'Đà Nẵng', num: num10(SH10.t2), ph: 'hoian', pics: SH10.t2.pics, l: 8 },
];
const post = id => POSTS.find(p => p.id === id) || SH10[id] || MY50[id];
/* near: tab nơi đang ở, bài trong 15 km, gần trước */
const listOf = (S, near) => [...mine14(S), ...mine50(S).filter(p => p.see !== 'me'), ...POSTS].filter(p => (!near || p.km <= 15) && !S.feed.hide.has(p.id) && !S.feed.mute.has(p.who[2])).sort((x, y) => near ? x.km - y.km : x.t - y.t);
const acts = (S, p) => {
  const on = S.feed.like.has(p.id), sv = S.feed.save.has(p.id), c = cms09(S, p.id).length;
  return `<div class="acts"><button type="button" class="lk" aria-label="Thích" aria-pressed="${on}" ${a('like', p.id)}>${I('heart', on ? 1 : 0)}${p.l + on}</button><button type="button" aria-label="Bình luận, ${c}" ${a('says09', p.id)}>${I('chat-circle')}${c}</button><button type="button" aria-label="Gửi cho bạn bè" ${p.me == null ? a('send09', p.id) : a('mine14s', p.me)}>${I('paper-plane-tilt')}</button><span class="sp"></span><button type="button" class="sv" aria-label="Lưu" aria-pressed="${sv}" ${a('save', p.id)}>${I('bookmark-simple', sv ? 1 : 0)}</button></div>`;
};
/* Mọi bài chung một khuôn: người đăng, ảnh có tên nơi đè lên, hàng nút, lời kể */
const card = (S, p) => {
  const t = p.pics, vi = S.feed.tr.has(p.id), l = t || p.phs || [p.ph];
  return `<article class="post"><div class="hd"><button type="button" class="who" ${p.me == null && !p.mine ? a('user08', p.who[2]) : a('go', 'me', 'Tài khoản')}>${ava(p.who[0], p.who[1])}<span><b>${p.who[2]}</b><small>${t ? 'Chia sẻ chuyến đi · ' : ''}${p.when}</small></span></button>${ib('dots-three', 'Tuỳ chọn bài của ' + p.who[2], p.mine ? a('menu50', p.id) : p.me == null ? a('menu', p.id) : a('mine14', p.me))}</div>
<div class="pic"><div class="pics" data-k="pics-${p.id}">${l.map((x, i) => `<button type="button" aria-label="Mở ảnh ${i + 1} của ${p.place || p.title}" ${p.phs ? '' : IMG(x)} ${t ? a('see10', p.id) : a('post09', p.id)}>${p.phs ? shot50(x, p.place, date50(p.ck.d)) : ''}</button>`).join('')}</div>
<div class="cap"><button type="button" ${t ? a('see10', p.id) : p.own ? 'disabled' : a('place06', p.place)}><b>${p.place || p.title}</b><span>${p.line ? `<span style="display:block">${p.line}</span>` : t ? `${p.num[0]} ngày · ${p.num[1]} điểm dừng · ${p.num[2]} người` : `${p.r ? star(p.r, p.n) : ''}${p.mine ? p.dist : p.km + ' km'}`}</span></button>${l.length > 1 ? `<span class="dots" aria-hidden="true">${l.map((x, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}${t ? '' : ib('info', 'Vị trí của bài', a('tip', p.id))}</div></div>
${acts(S, p)}${p.txt ? p.mine ? `<div class="tx">${p.txt}</div>` : `<p class="tx">${vi ? p.vi : p.txt}</p>` : ''}${cost50(p)}${p.vi ? `<button type="button" class="dich" ${a('tr', p.id)}>${vi ? 'Xem bản gốc' : 'Dịch sang tiếng Việt'}</button>` : ''}</article>`;
};
const feed = (S, l) => `<div class="feed">${l.map(p => card(S, p)).join('')}<p class="end">Bạn đã xem hết bài</p></div>`;
/* Ba bảng tin nằm cạnh nhau, vuốt ngang để đổi; vạch dưới tab chạy theo tay */
SCREEN.explore = S => {
  const h = S.feed, l = listOf(S), n = listOf(S, 1), f = l.filter(p => S.fol.has(p.who[2]));
  return `<header class="home-t">${ib('map-trifold', 'Bản đồ', a('open02'))}<div class="htabs" role="tablist">${[h.at, 'Dành cho bạn', 'Bạn bè'].map((t, i) => `<button type="button" role="tab" aria-selected="${i === h.tab}" ${a('tab', i)}>${t}</button>`).join('')}<i></i></div>${ib('magnifying-glass', 'Tìm', a('go', 'find', 'Tìm'))}</header>
<div class="pager" data-k="pager"><div class="scroll" data-k="feed0" role="tabpanel" aria-label="${h.at}">${n.length ? feed(S, n) : empty('Hết bài để xem', `Không còn bài nào quanh ${h.at}.`)}</div>
<div class="scroll" data-k="feed1" role="tabpanel" aria-label="Dành cho bạn">${l.length ? feed(S, l) : empty('Hết bài để xem', 'Check-in và chuyến đi công khai của mọi người sẽ hiện ở đây.')}</div>
<div class="scroll" data-k="feed2" role="tabpanel" aria-label="Bạn bè">${f.length ? feed(S, f) : empty('Bạn bè chưa có bài nào', 'Những người bạn theo dõi chưa chia sẻ check-in hay lịch trình công khai. Theo dõi thêm người để tab này có nội dung.')}</div></div>${NAV(1)}`;
};
const pager = app => app.el.querySelector('[data-k=pager]');
/* Đặt vạch và tab đang chọn theo vị trí vuốt */
const line = app => {
  const g = pager(app), p = g.scrollLeft / g.clientWidth, t = [...app.el.querySelectorAll('.htabs button')], c = t.map(b => b.offsetLeft + b.offsetWidth / 2), k = Math.min(Math.floor(p), c.length - 2);
  app.el.querySelector('.htabs i').style.transform = `translateX(${c[k] + (c[k + 1] - c[k]) * (p - k) - 14}px)`;
  app.S.feed.tab = Math.round(p);
  t.forEach((b, i) => b.setAttribute('aria-selected', i === app.S.feed.tab));
  [...g.children].forEach((x, i) => { x.inert = i !== app.S.feed.tab; });
};
SCREEN.explore.after = app => { const g = pager(app); g.scrollLeft = app.S.feed.tab * g.clientWidth; line(app); };
SCREEN.explore.input = type09;
SCREEN.explore.scroll = (app, e) => {
  if (e === pager(app)) line(app);
  if (e.matches('.pics')) e.parentNode.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === Math.round(e.scrollLeft / e.clientWidth)));
};
OVER.menu = (S, { p, at }) => `<div class="pop" role="menu" aria-label="Tuỳ chọn bài" style="right:${at.r}px;${at.b + 160 > 690 ? `bottom:${Math.max(780 - at.t, 96)}px` : `top:${at.b}px`}">${[['eye-slash', 'Ẩn bài này', 'hide'], ['user-minus', 'Ẩn bài của ' + p.who[2], 'mute'], ['flag', 'Báo cáo', 'report']].map(([ic, t, f]) => `<button type="button" role="menuitem" ${a(f, p.id)}><i>${I(ic)}</i>${t}</button>`).join('')}</div>`;
OVER.tip = (S, { at, p }) => `<div class="tip" role="tooltip" style="right:${at.r + 8}px;bottom:${780 - at.t - 4}px">${p.ok ? 'Đã' : 'Chưa'} xác thực vị trí</div>`;
OVER.report = (S, { p }) => `<div class="dialog dlg" role="alertdialog" aria-label="Báo cáo bài này?"><b>Báo cáo bài này?</b><p>Bài của ${p.who[2]} sẽ được gửi đi kiểm duyệt. Người đăng không biết ai báo cáo.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Huỷ</button><button type="button" class="btn destructive" ${a('sent')}>Báo cáo</button></div></div>`;

const flip = (s, k) => { s.has(k) ? s.delete(k) : s.add(k); return s.has(k); };
Object.assign(ACT, {
  tab(app, i) { const g = pager(app); if (app.S.feed.tab === i) return g.children[i].scrollTo({ top: 0, behavior: 'smooth' }); g.scrollTo({ left: i * g.clientWidth, behavior: app.quiet ? 'instant' : 'smooth' }); if (app.quiet) line(app); },
  like(app, id) { if (flip(app.S.feed.like, id)) app.hit = JSON.stringify(['like', id]); app.draw(); },
  save(app, id) { const on = flip(app.S.feed.save, id); if (on) app.hit = JSON.stringify(['save', id]); app.draw(); },
  tr(app, id) { flip(app.S.feed.tr, id); app.draw(); },
  tip(app, id, b) { app.open('tip', { at: spot(app, b), p: post(id) }, 0); },
  menu(app, id, b) { app.open('menu', { p: post(id), at: spot(app, b) }); },
  hide(app, id) { const s = app.S.feed.hide; s.add(id); app.close(); app.draw(); app.toast('Đã ẩn bài này', () => s.delete(id)); },
  mute(app, id) { const s = app.S.feed.mute, n = post(id).who[2]; s.add(n); app.close(); app.draw(); app.toast(`Đã ẩn mọi bài của ${n}`, () => s.delete(n)); },
  report(app, id) { const from = app.over.from; app.close(); app.from = from; app.open('report', { p: post(id) }); },
  sent(app) { app.close(); app.toast('Đã gửi báo cáo'); },
});

MAN.push(['60', 'Khám phá', 'explore', [
  ['', 'Dành cho bạn'],
  ['b', 'Bạn bè, chưa có bài', app => ACT.tab(app, 2)],
  ['g', 'Tuỳ chọn của bài', app => tap(app, '[data-k=feed1] [data-a*=menu]')],
]]);
