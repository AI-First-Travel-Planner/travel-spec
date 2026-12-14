/* RD-25 Sự kiện: trang một sự kiện và danh sách theo thời gian ở lớp Sự kiện của bản đồ. Bố cục theo OD-25 và OD-02; thêm vào chuyến đúng ngày diễn ra, nhãn "chưa xác định" và ai tham gia của travel-connect */
/* Chi tiết theo thứ tự của EV04. wd: thứ trong tuần; moon: các ngày âm lịch đã đổi sang dương; from, to: diễn ra liên tục; t: giờ bắt đầu, kết thúc; fee: 0 là miễn phí, null là chưa rõ */
const D25 = (d, m, y = 2026) => new Date(y, m - 1, d);
const EV25 = [
  { k: 'Biểu diễn', wd: [0, 6], rep: 'Thứ bảy và chủ nhật hằng tuần', t: [1260, 1275], fee: 0, pics: ['danang'], tip: 'Tới sớm 30 phút để có chỗ đứng gần đầu rồng', go: ['Thu Hà', 'Quốc Huy'], n: 128,
    sum: 'Đầu rồng phun lửa rồi phun nước, ngay trên sông Hàn.', txt: 'Mỗi lượt kéo dài khoảng 15 phút. Phần phun lửa diễn ra trước, sau đó là phun nước. Hai bờ sông và các quán có sân thượng đều nhìn rõ.\n\nCầu thường cấm xe trong lúc biểu diễn. Nếu đứng gần đầu rồng, bạn có thể bị ướt.' },
  { k: 'Lễ hội', moon: [D25(22, 12), D25(21, 1, 2027)], rep: 'Hằng tháng', lunar: 'Tối 14 âm lịch', t: [1080, 1290], fee: null, pics: ['hoianst', 'hoian'], tip: 'Đẹp nhất sau 19:00, khi phố tắt bớt đèn điện', go: ['Minh Anh'], n: 76,
    sum: 'Phố cổ tắt bớt đèn điện, thắp đèn lồng và thả hoa đăng trên sông Hoài.', txt: 'Khu phố cổ chỉ dành cho người đi bộ. Hoa đăng bán dọc bờ sông, giá tuỳ nơi.\n\nPhố đông nhất từ 19:00 đến 20:30. Muốn chụp ảnh vắng người, bạn nên tới trước khi trời tối.' },
  { k: 'Ngắm cảnh', wd: [0, 6], rep: 'Thứ bảy và chủ nhật hằng tuần', t: [330, 390], fee: null, pics: ['haidang', 'nhinhaidang'], tip: 'Đường lên dốc, nên mang nước và áo khoác mỏng', go: ['Lan Chi'], n: 19,
    sum: 'Cùng đi bộ lên Hải đăng đón mặt trời mọc.', txt: 'Đi bộ từ chân núi mất khoảng 30 phút. Trên đỉnh nhìn được cả Bãi Trước và Bãi Sau.' },
  { k: 'Ẩm thực', t: null, fee: null, pics: ['banhkhot', 'baisau'], go: [], n: 0,
    sum: 'Các quầy món biển và bánh khọt bên Bãi Sau.', txt: 'Ban tổ chức chưa công bố ngày, giờ và danh sách quầy.' },
  { k: 'Âm nhạc', t: null, fee: null, pics: ['hue'], go: ['Nam Phong'], n: 8,
    sum: 'Đêm nhạc ngoài trời bên sông Hương.', txt: 'Ban tổ chức chưa công bố ngày, giờ và chương trình.' },
  { k: 'Triển lãm', from: D25(7, 12), to: D25(20, 2, 2027), t: null, all: 1, lunar: 'Đến hết rằm tháng Giêng', fee: 0, pics: ['hoian', 'hoianst'], tip: 'Đẹp nhất sau khi lên đèn buổi tối', go: ['Thu Hà', 'Nam Phong'], n: 213,
    sum: 'Các cụm đèn lồng nghệ thuật đặt dọc bờ sông Hoài.', txt: 'Đèn đặt ngoài trời, xem tự do cả ngày. Lối đi bộ bắt đầu ở Chùa Cầu, dọc bờ sông tới chợ.\n\nCuối tuần khá đông. Nếu đi cùng trẻ nhỏ, bạn nên tới lúc chiều muộn.' },
];
/* Sự kiện nằm trong lịch trình hoặc tin nhắn dùng ảnh, địa chỉ của nơi tổ chức */
EV04.forEach(([n, img, , at], i) => { SPOT[n] = img; if (ADDR[at]) ADDR[n] = ADDR[at]; if (EV25[i].fee === 0) TICK[n] = 0; });
const WD25 = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const add25 = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const full25 = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
const on25 = (e, d) => !!(e.wd?.includes(d.getDay()) || e.moon?.some(m => +m === +d) || (e.from && d >= e.from && d <= e.to));
/* Còn diễn ra sau n ngày nữa không. Trong máy mẫu bây giờ là 9:30 ngày 13/12/2026: buổi đã xong hôm nay thì tính lần sau */
const left25 = (e, n) => n >= 0 && on25(e, add25(NOW, n)) && (n > 0 || !e.t || e.t[1] > 570);
const next25 = e => { for (let n = 0; n < 90; n++) if (left25(e, n)) return n; return null; };
const day25 = n => n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : WD25[add25(NOW, n).getDay()];
const hour25 = e => e.all ? 'Cả ngày' : e.t ? e.t.map(clock).join(' – ') : 'Giờ chưa xác định';
const when25 = e => { const n = next25(e); return e.from ? `${full25(e.from)} – ${full25(e.to)}` : n == null ? 'Ngày chưa xác định' : `${day25(n)}, ${full25(add25(NOW, n))}`; };
/* Nhãn trạng thái: đang diễn ra, sắp tới, chưa rõ ngày */
const tag25 = e => { const n = next25(e); return n == null ? ['info', 'Chưa rõ ngày', 'no'] : e.from && e.from <= NOW ? ['broadcast', 'Đang diễn ra', 'on'] : n === 0 ? ['clock', e.t?.[0] >= 1080 ? 'Tối nay' : 'Hôm nay', 'to'] : ['calendar-blank', `Còn ${n} ngày`, 'to']; };
const fee25 = e => e.fee === 0 ? 'Miễn phí' : e.fee ? money(e.fee) : 'Vé chưa xác định';

/* Danh sách theo thời gian, dùng ở lớp Sự kiện của bản đồ */
const row25 = (i, S) => { const [n, img, , at, c] = EV04[i], e = EV25[i]; return `<button type="button" class="rw18 rw25" ${a('open25', i)}><i ${IMG(img)}></i><span><b>${n}</b><small class="${e.fee === 0 ? 'fr25' : ''}">${fee25(e)} · ${e.k}</small><small>${when25(e).replace(/, (\d+\/\d+)\/\d+$/, ' $1')}${e.t ? `, ${clock(e.t[0])}` : ''}</small><small>${at}, ${c}</small>${S?.go25.has(i) ? '<em>Đang tham gia</em>' : ''}</span></button>`; };
const keep25 = (S, ids) => {
  const wd = NOW.getDay(), sat = 6 - wd, end = new Date(NOW.getFullYear(), NOW.getMonth() + 1, 0).getDate() - NOW.getDate();
  const ok = [() => true, e => left25(e, 0), e => [...wd ? [] : [0], sat, sat + 1].some(n => left25(e, n)), e => next25(e) != null && next25(e) <= end][S.m02.f];
  return ids.filter(i => ok(EV25[i])).sort((x, y) => (next25(EV25[x]) ?? 99) - (next25(EV25[y]) ?? 99));
};
const list25 = (S, ids) => {
  const l = keep25(S, ids), g = k => l.filter(i => tag25(EV25[i])[2] === k);
  return `<div class="opt so02">${['Tất cả', 'Hôm nay', 'Cuối tuần', 'Tháng này'].map((n, i) => `<button type="button" class="chip" aria-pressed="${i === S.m02.f}" ${a('f02', i)}>${n}</button>`).join('')}</div>`
    + (l.length ? [['Đang diễn ra', g('on')], ['Sắp tới', g('to')], ['Chưa rõ ngày', g('no')]].filter(x => x[1].length).map(([h, x]) => `<h3 class="h02">${h}</h3>${x.map(i => row25(i)).join('')}`).join('') : '<p class="nt02">Không có sự kiện nào trong thời gian này.</p>');
};

NET39.event = ['Sự kiện'];
STATE.go25 = () => new Set();
STATE.ev = () => ({ i: 0, more: false });
const trips25 = S => keys11(S).filter(k => S.jobs[k].cur && !gone11(S.jobs[k])).reverse();
const pals25 = (S, i) => EV25[i].go.filter(n => !S.blk.has(n));
SCREEN.event = S => {
  const { i, more } = S.ev, [n, , , at, c] = EV04[i], e = EV25[i], tag = tag25(e), sv = S.f04.ev.has(i), go = S.go25.has(i), pals = pals25(S, i), all = e.n + go, names = [...go ? ['Bạn'] : [], ...pals].slice(0, 2);
  const inn = trips25(S).some(k => there06(S.jobs[k], n));
  const li = (ic, b, s = '') => `<li>${I(ic)}<span>${b ? `<b>${b}</b>` : ''}${s}</span></li>`;
  const tool = (ic, t, act, on) => `<button type="button" ${on == null ? '' : `aria-pressed="${on}"`} ${act}><i>${I(ic, on ? 1 : 0)}</i>${t}</button>`;
  const say = e.txt.split('\n\n');
  return `<div class="sh10 p25"><div class="bar10">${ib('arrow-left', 'Quay lại', a('back'))}<b aria-hidden="true">${n}</b>${ib('paper-plane-tilt', 'Gửi cho bạn bè', a('send25'))}</div>
<div class="scroll main" data-k="p25${i}"><div class="ph25"><div class="pics" data-k="pc25${i}">${e.pics.map((p, x) => `<i role="img" aria-label="Ảnh ${x + 1} trên ${e.pics.length}" ${IMG(p)}></i>`).join('')}</div></div>
<div class="dt25" aria-hidden="true">${e.pics.length > 1 ? e.pics.map((_, x) => `<i class="${x ? '' : 'on'}"></i>`).join('') : ''}</div>
<h1>${n}</h1><div class="tg25"><span>${I('hash')}${e.k}</span><span class="${tag[2]}">${I(tag[0])}${tag[1]}</span></div>
<div class="tl25">${tool('bookmark-simple', sv ? 'Đã lưu' : 'Lưu', a('sv25'), sv)}${tool(inn ? 'check' : 'calendar-plus', inn ? 'Đã trong chuyến' : 'Thêm vào chuyến', a('to25'))}${tool('navigation-arrow', 'Chỉ đường', a('map57'))}</div>
<p class="su25">${e.sum}</p>
<h2>Thời gian</h2><ul>${next25(e) == null ? li('calendar-blank', 'Ngày chưa xác định', 'Hãy kiểm tra với ban tổ chức trước khi đi.') : li('calendar-blank', when25(e), e.rep)}${li('clock', '', hour25(e))}${e.lunar ? li('moon', '', e.lunar) : ''}${e.tip ? li('info', '', e.tip) : ''}</ul>
<h2>Địa điểm</h2><button type="button" class="at25" ${a('place06', at)}>${I('map-pin')}<span><b>${at}</b>${ADDR[at] ? full(ADDR[at]) : `${c}, Việt Nam`}</span>${I('caret-right')}</button>
${GEO06[at]?.at ? `<div class="mb06"><div class="map56" aria-hidden="true">${map06(at)}</div><span class="mk06" aria-hidden="true">${I('map-pin', 1)}</span><button type="button" class="btn tonal" ${a('map57')}>${I('navigation-arrow')}Chỉ đường</button></div>` : '<p class="nt25">Không định vị được trên bản đồ.</p>'}
<h2>Vé</h2><ul>${e.fee == null ? li('ticket', 'Chưa xác định', 'Giá vé chưa gồm trong chi phí chuyến đi.') : li('ticket', fee25(e))}</ul>
<h2>Giới thiệu</h2><div class="tx25">${say.slice(0, more ? say.length : 1).map(x => `<p>${x}</p>`).join('')}${say.length > 1 ? `<button type="button" class="btn text" aria-expanded="${more}" ${a('more25')}>${more ? 'Thu gọn' : 'Xem thêm'}</button>` : ''}</div>
<h2>Ai tham gia</h2>${all ? `<button type="button" class="wh25" ${a('who25')}><span class="fc25">${[...go ? [ava('me')] : [], ...pals.map(face36)].slice(0, 3).join('')}</span><span><b>${all} người</b>${names.join(', ')}${names.length && all > names.length ? ' và người khác' : ''}</span>${I('caret-right')}</button>` : '<p class="nt25">Chưa có ai. Bạn có thể là người đầu tiên.</p>'}
<p class="nt25 ft25">Thông tin có thể thay đổi. Cập nhật 10/12/2026.</p></div>
<footer><button type="button" class="btn tonal" aria-pressed="${go}" ${a('go25')}>${I(go ? 'check' : 'user-plus')}${go ? 'Đang tham gia' : 'Tham gia'}</button><button type="button" class="btn primary" ${a('ci25')}>${I('camera')}Check-in</button></footer></div>`;
};
const past25 = app => { const e = app.el.querySelector('.p25'); e.classList.toggle('past', e.querySelector('.main').scrollTop > 300); };
SCREEN.event.after = past25;
SCREEN.event.scroll = (app, e) => {
  if (e.matches('.main')) past25(app);
  if (e.matches('.pics')) app.el.querySelectorAll('.dt25 i').forEach((d, x) => d.classList.toggle('on', x === Math.round(e.scrollLeft / e.clientWidth)));
};
/* Ngày của chuyến trùng ngày diễn ra, -1 là không trùng. Sự kiện chưa rõ ngày thì để người dùng tự chọn */
const fit25 = (i, j) => { const e = EV25[i], d0 = today11(j); return next25(e) == null ? Math.min(Math.max(0, d0), j.cur.days.length - 1) : j.cur.days.findIndex((_, x) => left25(e, x - d0)); };
OVER.to25 = S => {
  const { i } = S.ev, [n, , , at] = EV04[i], e = EV25[i], pos = GEO06[at]?.at, l = trips25(S);
  return sheet63('Thêm vào chuyến nào?', n, l.length ? `<div class="rows63 to25">${l.map(k => {
    const j = S.jobs[k], on = there06(j, n), x = fit25(i, j), m = MID06[where(j.q)?.[0]], d = pos && m ? far06(pos, m) : 0, day = add25(j.at || D63, x);
    const s = on || (x < 0 ? `${when11(j)}<br>Sự kiện không diễn ra trong những ngày này` : (next25(e) == null ? `${when11(j)}<br>Sự kiện chưa rõ ngày, bạn tự chọn` : `Ngày ${x + 1}, ${WD25[day.getDay()].toLowerCase()} ${dm(day)}${e.t ? `, ${clock(e.t[0])}` : ''}`) + (d > 60 ? `<br>Nơi này cách ${city11(j)} ${km06(d)}` : ''));
    return `<button type="button" ${on || x < 0 ? 'disabled' : ''} ${on ? 'aria-current="true"' : ''} ${a('put25', k)}><span><b>${city11(j)}</b>${s}</span>${on ? I('check') : x < 0 ? '' : I('caret-right')}</button>`;
  }).join('')}</div>` : `<p class="nt14">Bạn chưa có chuyến nào sắp đi.</p><button type="button" class="btn primary block" ${a('new11')}>${I('sparkle', 1)}Lên lịch với AI</button>`, 's13');
};
OVER.who25 = S => { const { i } = S.ev, go = S.go25.has(i), l = pals25(S, i), rest = EV25[i].n - l.length; return sheet63('Ai tham gia', `${EV25[i].n + go} người`, `<div class="to09 fn36">${go ? `<div><button type="button" disabled>${ava('me')}<span><b>Bạn</b></span></button></div>` : ''}${l.map(n => { const f = S.fol.has(n); return `<div><button type="button" ${a('user08', n)}>${face36(n)}<span><b>${n}</b></span></button><button type="button" class="btn ${f ? 'tonal' : 'primary'}" aria-pressed="${f}" ${a('fol25', n)}>${f ? 'Đang theo dõi' : 'Theo dõi'}</button></div>`; }).join('')}</div>${rest ? `<p class="nt25 rs25">${l.length + go ? 'Và ' : ''}${rest} người khác chưa hiện tên.</p>` : ''}`, 's13'); };
Object.assign(ACT, {
  open25(app, i) {
    const { S } = app, s = { ev: { i, more: false } }, w = { job: S.job, cur63: S.cur63, day: S.day, stop: S.stop };
    Object.assign(S, s); app.close(); app.stack.push({ n: 'event', s, w }); app.draw();
  },
  sv25(app) { const { S } = app, { i } = S.ev; flip(S.f04.ev, i); app.draw(); app.toast(S.f04.ev.has(i) ? 'Đã lưu sự kiện' : 'Đã bỏ lưu', () => flip(S.f04.ev, i)); },
  more25(app) { app.S.ev.more = !app.S.ev.more; app.draw(); },
  go25(app) { const { S } = app, { i } = S.ev; flip(S.go25, i); app.draw(); app.toast(S.go25.has(i) ? 'Đã tham gia. Xem ở Đã lưu' : 'Đã huỷ tham gia', () => flip(S.go25, i)); },
  who25(app) { app.open('who25'); },
  fol25(app, n) { flip(app.S.fol, n); app.draw(); still58(app, 'who25'); },
  send25(app) { const { S } = app; S.it09 = { place: EV04[S.ev.i][0], sub: 'Sự kiện' }; S.sd09 = new Set(); app.open('send09'); },
  ci25(app) { const { S } = app, pl = { n: EV04[S.ev.i][3] }; start50(S, { base: app.stack.length, pl, job: trip50(S, pl) }); app.close(); app.stack.push({ n: 'cam50' }); app.draw(); },
  to25(app) { app.open('to25'); },
  put25(app, k) {
    const { S } = app, { i } = S.ev, [n, img] = EV04[i], e = EV25[i], d = fit25(i, S.jobs[k]), len = e.t ? Math.max(30, e.t[1] - e.t[0]) : null;
    Object.assign(S, { job: k, cur63: true, day: d }); new63(app, n, -1, img, 7);
    Object.assign(S.ed.s, { len, open: e.t ? [e.t[0], e.t[0] + len] : (e.all ? [0, 1440] : null), note: e.tip || '' }); if (e.t) S.ed.s.t = e.t[0];
    app.open('add63');
  },
});
/* Khung: mở từ lớp Sự kiện của bản đồ khám phá */
const at25 = (c, i, f) => app => { ACT.open02(app); ACT.to02(app, c); ACT.lay02(app, 2); if (i != null) ACT.open25(app, i); f?.(app); };
MAN.push(['25', 'Sự kiện', 'explore', [
  ['', 'Danh sách theo thời gian', at25('Hội An', null, app => ACT.up02(app))],
  ['b', 'Một sự kiện đang diễn ra', at25('Hội An', 5)],
  ['c', 'Đọc tiếp: địa điểm, vé, giới thiệu', at25('Hội An', 5, app => { app.el.querySelector('.p25 .main').scrollTop = 620; past25(app); })],
  ['d', 'Sự kiện tối nay, đã tham gia', at25('Đà Nẵng', 0, app => ACT.go25(app))],
  ['e', 'Chọn chuyến trùng ngày', at25('Đà Nẵng', 0, app => ACT.to25(app))],
  ['f', 'Thêm vào ngày của chuyến', at25('Đà Nẵng', 0, app => ACT.put25(app, 'dn'))],
  ['g', 'Chưa rõ ngày, giờ và vé', at25('Vũng Tàu', 3)],
  ['h', 'Ai tham gia', at25('Đà Nẵng', 0, app => ACT.who25(app))],
  ['i', 'Sự kiện đã lưu', app => { app.S.f04.ev = new Set([0, 3]); app.S.go25 = new Set([5]); app.S.s36 = 3; ACT.go(app, 'me'); ACT.go(app, 'saved'); }],
]]);
