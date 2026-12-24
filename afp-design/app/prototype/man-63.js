/* RD-63 Lịch từng ngày, tùy chỉnh. Một màn cho hai lúc: phương án đang xem (detail) và lịch trình đã lưu (itinerary). Sửa tay không tự đổi phần khác; cảnh báo không chặn */
const SPOT = { 'Phố cổ': 'hoianst', 'Biển Mỹ Khê': 'mykhe', 'Mì Quảng': 'miquang', 'Bãi Sau': 'baisau', 'Hải đăng': 'haidang', 'Tượng Chúa Kitô': 'tuongchua', 'Hòn Bà': 'honba', 'Bánh khọt': 'banhkhot' };
/* Quán ăn, chỗ ở: tên minh hoạ. Mỗi lựa chọn: tên, cách bao xa, giá */
const LOCAL = {
  'Hội An': { eat: [['Cao lầu Cô Sáu', 60], ['Cơm gà Bà Lành', 70], ['Mì Quảng Chú Năm', 55]], bed: [['Nhà vườn An Nhiên', 450], ['Khách sạn Phố Hoài', 620], ['Homestay Lá Dừa', 380]] },
  'Vũng Tàu': { eat: [['Bánh khọt Dì Tư', 80], ['Lẩu cá đuối Hai Lúa', 120], ['Bún riêu Cô Út', 50]], bed: [['Khách sạn Sóng Xanh', 520], ['Homestay Gió Biển', 350], ['Căn hộ Bãi Sau', 680]] },
};
const ANY = { eat: [['Quán cơm Mẹ Nấu', 60], ['Bếp Nhà Quê', 75], ['Bún Cô Hạnh', 50]], bed: [['Khách sạn trung tâm', 480], ['Nhà nghỉ gần chợ', 320], ['Homestay Yên', 390]] };
/* Ảnh bìa, và nơi mọi người hay đến: tên, ảnh, điểm, số đánh giá, cách bao xa */
const COVER = { 'Hội An': 'hoian' };
const HOT = {
  'Hội An': [['Biển Mỹ Khê', 'mykhe', 4.7, '4.699', '25 km', 'Võ Nguyên Giáp, Sơn Trà, Đà Nẵng'], ['Bảo tàng Chăm', 'cham', 4.3, '5.118', '28 km', '02 Đường 2 Tháng 9, Hải Châu, Đà Nẵng'], ['Phố cổ', 'hoianst', 4.7, '29.436', '300 m', 'Trần Phú, Minh An, Hội An']],
  'Vũng Tàu': [['Tượng Chúa Kitô', 'tuongchua', 4.6, '9.210', '3 km', 'Đường Hạ Long, Phường 2, Vũng Tàu'], ['Hải đăng', 'haidang', 4.5, '6.034', '2 km', 'Hải Đăng, Phường 2, Vũng Tàu'], ['Bánh khọt Dì Tư', 'banhkhot', 4.2, '3.580', '871 m', '14 Hoàng Hoa Thám, Phường 2, Vũng Tàu']],
};
const NEAR = {
  'Hội An': [['Cầu Rồng', 'danang', 4.6, '20.320', '29 km', 'Nguyễn Văn Linh, Hải Châu, Đà Nẵng'], ['Bán đảo Sơn Trà', 'sontra', 4.8, '1.276', '34 km', 'Thọ Quang, Sơn Trà, Đà Nẵng']],
  'Vũng Tàu': [['Hòn Bà', 'honba', 4.4, '2.118', '4 km', 'Đường Hạ Long, Phường 2, Vũng Tàu'], ['Bãi Sau', 'baisau', 4.3, '22.448', '1 km', 'Thuỳ Vân, Thắng Tam, Vũng Tàu']],
};
const EATS = {
  'Hội An': [['Mì Quảng Chú Năm', 'miquang', 4.4, '1.785', '900 m', '115 Trần Cao Vân, Cẩm Phô, Hội An'], ['Cà phê Góc Phố', 'hoian', 4.1, '4.014', '450 m', '130 Trần Phú, Minh An, Hội An']],
  'Vũng Tàu': [['Bánh khọt Dì Tư', 'banhkhot', 4.2, '3.580', '871 m', '14 Hoàng Hoa Thám, Phường 2, Vũng Tàu']],
};
/* Tour: tên, ảnh, giá, điểm, số đánh giá. Chỉ để xem, không đặt trong app */
const TOUR = {
  'Hội An': [['Bán đảo Sơn Trà nửa ngày', 'sontra', 455000, 4.7, '543'], ['Phố cổ lúc lên đèn', 'hoianst', 135000, 4.7, '1.000'], ['Đà Nẵng trong một ngày', 'danang', 425000, 4.6, '812']],
  'Vũng Tàu': [['Hải đăng lúc mặt trời mọc', 'haidang', 180000, 4.6, '312'], ['Chèo thuyền quanh Hòn Bà', 'honba', 350000, 4.5, '204']],
};
/* Chuyến người khác chia sẻ, xem SH10 ở RD-10 */
const TRIPS = { 'Hội An': ['t1', 's4'], 'Vũng Tàu': ['s5'] };
const AWAY = ['Cách 300 m', 'Cách 650 m', 'Cách 1,2 km'];
const LEG = [['person-simple-walk', 'Đi bộ'], ['motorcycle', 'Xe máy'], ['car', 'Ô tô'], ['bus', 'Xe khách'], ['train', 'Tàu hoả'], ['boat', 'Tàu thuỷ'], ['airplane', 'Máy bay'], ['taxi', 'Taxi, xe công nghệ']];
const KM = ['0.6 km', '3.1 km', '4.8 km'];
const KIND = [['fork-knife', 'Ăn uống'], ['bed', 'Chỗ ở'], ['umbrella', 'Bãi biển'], ['bank', 'Điểm đến'], ['shopping-bag', 'Mua sắm'], ['church', 'Tâm linh'], ['tree', 'Thiên nhiên'], ['mask-happy', 'Giải trí']];
const FOOD = /cao lầu|mì quảng|cơm gà|bánh|lẩu|món|ăn |quán/i;
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const long = m => [m >= 60 ? `${Math.floor(m / 60)} giờ` : '', m % 60 ? `${m % 60} phút` : ''].filter(Boolean).join(' ');
const cap = t => t[0].toUpperCase() + t.slice(1);
const money = n => n.toLocaleString('vi-VN') + ' ₫';
let uid = 0;
/* Dựng lịch của một phương án từ đúng các nơi đã ghi ở màn so sánh; nơi người dùng giữ thì đặt lại đúng chỗ */
const makeTrip = (j, p) => {
  const L = LOCAL[where(j.q)?.[0]] || ANY;
  const eat = (t, k, L) => ({ id: ++uid, kind: 'eat', t, len: 60, opts: L.eat.map((_, x) => L.eat[(x + k) % 3]), o: 0, open: [390, 1260] });
  const days = p.list0.map((txt, d) => {
    const E = LOCAL[p.at?.[d]] || ANY, [one, two] = txt.split(', ').map(cap), spot = (name, t, open) => ({ id: ++uid, kind: 'spot', food: FOOD.test(name), name, t, len: FOOD.test(name) ? 60 : 120, img: SPOT[name], open });
    const day = [spot(one, 480, [420, 1050]), eat(690, d * 2, E), two && spot(two, 840, d === 1 ? null : [420, 1050]), eat(1110, d * 2 + 1, E)].filter(Boolean);
    day.forEach((s, i) => { if (day[i + 1]) s.leg = [day[i + 1].id, (i + d) % 3, KM[(i + d) % 3]]; });
    return day;
  });
  const t = { name: p.name, j, days, bed: { opts: L.bed, o: 0 }, ideas: [], spare: [] };
  /* Nơi đã giữ chỉ thay chỗ nơi AI xếp, không thay chỗ nhau */
  (j.keep || []).forEach(({ d, s }) => { while (days.length <= d) days.push([]); days[d] = [...days[d].filter(x => x.kept || (x.kind !== 'spot' || x.name !== s.name) && !clash(x, s)), { ...s, kept: true }].sort((x, y) => x.t - y.t); });
  (j.moves || []).forEach((l, d) => { if (l?.length) { while (days.length <= d) days.push([]); days[d].moves = l.map(m => ({ ...m, id: ++uid })); } });
  return t;
};
const clash = (x, y) => x.t < y.t + y.len && y.t < x.t + x.len;
const nameOf = s => s.opts ? s.opts[s.o][0] : s.own ? esc(s.name) : s.name;
const keeps = t => t.days.flatMap((l, d) => l.filter(s => s.pin || s.mine).map(s => ({ d, s })));
const job = S => S.jobs[S.job];
const draft = (j, i) => (j.drafts ??= {})[i] ??= makeTrip(j, plans(j)[i]);
const trip = S => S.cur63 ? job(S).cur : draft(job(S), job(S).sel || 0);
/* Đúng câu chữ của bản mô tả màn sửa lịch */
const warn = (s, day) => [
  ...day.filter(x => x.id !== s.id && clash(x, s)).map(x => `Trùng giờ với ${nameOf(x)}`),
  !s.open ? 'Chưa có giờ mở cửa — hãy kiểm tra trước khi đi' : s.t < s.open[0] || s.t + s.len > s.open[1] ? `Ngoài giờ mở cửa (${clock(s.open[0])} – ${clock(s.open[1])})` : '',
].filter(Boolean);
const warnBox = w => w.map(x => `<span class="w63">${I('warning-circle', 1)}${x}</span>`).join('');
/* Địa chỉ đầy đủ ghi dưới tên: số nhà, đường, phường, thành phố, tỉnh, nước. Quán và chỗ ở là địa chỉ minh hoạ; nơi chưa có trong bảng thì ghi tên thành phố */
const full = x => x.replace(/Hội An$/, 'Hội An, Đà Nẵng').replace(/Vũng Tàu$/, 'Vũng Tàu, TP. Hồ Chí Minh') + ', Việt Nam';
const ADDR = {
  'Chùa Cầu': '186 Trần Phú, Minh An, Hội An', 'Làng rau Trà Quế': 'Thôn Trà Quế, Cẩm Hà, Hội An', 'Biển An Bàng': 'Đường Nguyễn Phan Vinh, Cẩm An, Hội An', 'Làng gốm Thanh Hà': 'Phạm Phán, Thanh Hà, Hội An',
  'Cao lầu Cô Sáu': '26 Thái Phiên, Minh An, Hội An', 'Cơm gà Bà Lành': '22 Phan Châu Trinh, Minh An, Hội An', 'Nhà vườn An Nhiên': '48 Trần Nhân Tông, Cẩm Thanh, Hội An', 'Khách sạn Phố Hoài': '75 Hùng Vương, Cẩm Phô, Hội An', 'Homestay Lá Dừa': '12 Tống Văn Sương, Cẩm Thanh, Hội An',
  'Lẩu cá đuối Hai Lúa': '40 Trương Công Định, Phường 3, Vũng Tàu', 'Bún riêu Cô Út': '18 Lê Lợi, Phường 4, Vũng Tàu', 'Khách sạn Sóng Xanh': '151 Thuỳ Vân, Thắng Tam, Vũng Tàu', 'Homestay Gió Biển': '33 Phan Chu Trinh, Phường 2, Vũng Tàu', 'Căn hộ Bãi Sau': '89 Thuỳ Vân, Thắng Tam, Vũng Tàu',
  ...Object.fromEntries([HOT, NEAR, EATS].flatMap(x => Object.values(x).flat()).map(x => [x[0], x[5]])),
};
/* Một dòng: cột trái có quãng đường từ nơi trước và giờ, nằm trên cùng một trục; bên phải là thẻ. Giữ rồi kéo để đổi thứ tự, chạm để xem chi tiết (lịch đã lưu) hoặc sửa nhanh (phương án đang xem) */
const stop63 = (s, i, day, city, cur) => {
  const pr = day[i - 1], leg = pr?.leg?.[0] === s.id ? pr.leg : null, w = warn(s, day);
  return `<li data-id="${s.id}">${before58(day, s)}<div class="ax63">${pr ? `<button type="button" class="leg63" aria-label="${leg ? `${LEG[leg[1]][1]}, ${leg[2]}` : 'Quãng đường chưa xác định'}. Đổi phương tiện" ${a('legs63', pr.id)}>${leg ? leg[2] + I(LEG[leg[1]][0]) : 'chưa xác định'}</button>` : ''}<time>${clock(s.t)}</time></div><article class="st63"><button type="button" class="main63" ${a(cur ? 'stop57' : 'edit63', s.id)}><span><b>${nameOf(s)}${s.pin ? I('push-pin', 1) : ''}</b><small>${full(ADDR[nameOf(s)] || city)}</small>${w.length ? warnBox(w) : ''}</span></button>${s.opts ? ib('arrows-left-right', 'Đổi quán khác', a('swap63', s.id), 'alt63') : ''}</article></li>`;
};
/* Trang chủ chưa hỏi ngày đi, nên lịch đã lưu dùng ngày minh hoạ bắt đầu 25/12/2026 */
const D63 = new Date(2026, 11, 25);
const date63 = (S, i) => { const x = new Date(job(S).at || D63); x.setDate(x.getDate() + i); return x; };
const dm = x => `${x.getDate()}/${x.getMonth() + 1}`;
const dayName = (S, i) => { const x = date63(S, i); return S.cur63 && !job(S).hid ? `${x.getDate()} thg ${x.getMonth() + 1}` : `Ngày ${i + 1}`; };
const rail63 = (h, sub, l, d, k) => l ? `<h2 class="sec">${h}<small>${sub}</small></h2><div class="rail" data-k="${k}">${l.map(([n, p, s5, c, km, ad]) => `<article class="hot63"><button type="button" ${a('place06', n)}><i ${IMG(p)}></i><b>${n}</b><span>${star(s5, c)} · ${km}</span><small>${full(ad)}</small></button>${ib('plus', `Thêm ${n} vào ngày ${d + 1}`, a('hot63', n, p))}</article>`).join('')}</div>` : '';
const head63 = (h, sub, to, label) => `<div class="hd63"><h2 class="sec">${h}${sub ? `<small>${sub}</small>` : ''}</h2>${ib('arrow-right', 'Xem tất cả ' + label, a('go', to, label))}</div>`;
const loose63 = (h, l, f) => l.length ? `<h2 class="sec">${h}</h2>${l.map((n, i) => `<div class="idea63"><b>${n}</b><button type="button" class="btn tonal" ${a(f, i)}>Đưa vào lịch</button></div>`).join('')}` : '';
/* Thanh trên và ảnh bìa, dùng chung cho các tab của chuyến đi */
const TABS63 = [['itinerary', 'Lịch trình'], ['spend', 'Chi tiêu'], ['memory', 'Kỷ niệm'], ['notes', 'Ghi chú']];
const bar63 = S => `<div class="bar63">${ib('arrow-left', 'Quay lại', a('back'))}<b aria-hidden="true">${city11(job(S))}</b>${S.cur63 ? `<button type="button" class="ask28" aria-label="Nhờ La Cà sửa lịch trình" ${a('ask28', 1)}><i>${LaCa.dau('chibi')}</i></button>` + ib('dots-three-vertical', 'Tuỳ chọn chuyến đi', a('menu63'), 'dots') : ib('coins', 'Chi phí ước tính', a('cost64'))}</div>`;
const cov63 = (S, on) => {
  const t = trip(S), j = job(S), cur = S.cur63, end = date63(S, (cur ? len31(j) : t.days.length) - 1);
  return `<header class="cov63 ${cur ? '' : 'no63'}" ${IMG(cover11(j))}><div><div class="ttl63"><div><h1>${city11(j)} <small>${t.name}</small></h1><p>${I('calendar-blank')}${cur ? `${dm(date63(S, 0))} – ${dm(end)}/${end.getFullYear()}` : `${t.days.length} ngày`}<i>•</i>${I('users')}${ppl(j) || j.n || 1}<i>•</i>${t.days.flat().length} hoạt động</p></div>${on === 'itinerary' ? ib('path', 'Xem đường đi trên bản đồ', a('map56')) : ''}</div>
${cur ? `<nav class="tabs63" aria-label="Các phần của chuyến đi">${TABS63.map(([n, t]) => `<button type="button" ${n === on ? `aria-current="page" ${a('top63')}` : a('tab11', n, t)}>${t}</button>`).join('')}</nav>` : ''}</div></header>`;
};
/* Quán gợi ý của ngày: hiện quán dùng để tính chi phí, chạm để xem đủ danh sách. Chỉ xem, không đổi */
const per63 = (p, eat) => money(p * 1000) + (eat ? '/người' : '/phòng/đêm');
const eat63 = day => { const s = day.find(x => x.opts); return s ? `<h2 class="sec">Ăn uống trong ngày</h2><button type="button" class="st63 eat63" ${a('see63', s.id)}><i>${I('fork-knife', 1)}</i><span><b>${s.opts[s.o][0]}</b><small>${per63(s.opts[s.o][1], 1)}</small><em>Dùng để tính chi phí</em><u>Xem ${s.opts.length} quán gợi ý</u></span>${I('caret-right')}</button>` : ''; };
const RATE63 = [['4.6', '1.284'], ['4.4', '862'], null];
const day63 = S => {
  const t = trip(S), d = Math.min(S.day, t.days.length - 1), day = t.days[d], last = d === t.days.length - 1, bed = t.bed.opts[t.bed.o];
  const j = job(S), w = where(j.q), name = w?.[0] || 'Chuyến mới', cur = S.cur63;
  return `<div class="d63">${bar63(S)}
<div class="scroll main" data-k="d${d}">${cov63(S, 'itinerary')}
${cur && j.off ? `<section class="off31" role="status">${I('warning-circle', 1)}<span><b>Lịch trình chưa khớp</b>Ngày hoặc điểm đến đã đổi. Lịch trình được giữ nguyên, bạn có thể tạo lại.</span><button type="button" class="btn tonal" ${a('redo')}>${I('sparkle', 1)}Lên lịch lại</button></section>` : ''}
${note13(S)}${cur ? `<input class="desc63" aria-label="Mô tả chuyến đi" placeholder="Thêm mô tả" value="${esc(t.desc || '')}">${by10(t)}` : ''}
<div class="rail days63" role="tablist" aria-label="Các ngày" data-k="days">${t.days.map((_, i) => `<button type="button" role="tab" aria-selected="${i === d}" ${a('day63', i)}>${dayName(S, i)}</button>${i === d ? ib('dots-three-vertical', `Tuỳ chọn ${dayName(S, i)}`, a('daymenu63'), 'dm63 dots') : ''}`).join('')}<button type="button" class="add" ${a('more63')}>${I('plus')}Thêm ngày</button></div>
${day.length ? `<ol>${day.map((s, i) => stop63(s, i, day, name, cur)).join('')}</ol>${after58(day)}` : after58(day) + (cur ? `<button type="button" class="state" ${a('fab63')}>${mascot('hi', 'still')}<b>Thêm hoạt động vào ngày ${d + 1}</b><p>Nhấn để chọn mục muốn thêm</p></button>` : `<div class="state">${mascot('hi', 'still')}<b>Ngày này chưa có hoạt động.</b></div><div class="plus63"><button type="button" class="btn text" ${a('less63')}>Bỏ ngày này</button></div>`)}
${eat63(day)}${last ? '' : `<div class="night63"><div class="ax63"><time>Đêm</time></div><button type="button" class="st63 bed63" ${a('see63', 0)}><span><b>${bed[0]}</b><small>${per63(bed[1], 0)}</small></span>${I('caret-right')}</button></div>`}
${cur && !j.off ? `<footer class="one63">${today11(j) < t.days.length - 1 ? `<button type="button" class="btn tonal block" ${a('goal65')}>${I('path')}Tối ưu</button>` : ''}<button type="button" class="btn tonal block" ${a('redo')}>${I('sparkle', 1)}Lên lịch lại</button></footer>` : ''}
${loose63('Chưa xếp giờ', t.ideas, 'put63')}${loose63('Dự phòng', t.spare, 'use63')}
${rail63('Mọi người hay đến', 'Được thêm và check-in nhiều nhất quanh đây', HOT[name], d, 'hot')}
${rail63('Điểm đến quanh ' + name, 'Các điểm tham quan gần trung tâm', NEAR[name], d, 'near')}
${rail63('Quán ăn quanh ' + name, 'Gần các nơi trong ngày của bạn', EATS[name], d, 'eats')}
${TOUR[name] ? `${head63('Hoạt động quanh ' + name, '', 'tours', 'Tour')}<div class="rail" data-k="tour">${TOUR[name].map(([n, p, c, s5, k]) => `<article class="hot63 tour63"><button type="button" ${a('tour19', n)}><i ${IMG(p)}></i><b>${n}</b><span>${money(c)} · ${star(s5, k)}</span></button>${ib('plus', `Thêm ${n} vào ngày ${d + 1}`, a('hot63', n, p, 7))}</article>`).join('')}</div>` : ''}
${TRIPS[name] ? `${head63('Lịch trình đi ' + name, 'Chuyến đi công khai của người khác', 'explore', 'Lịch trình mọi người đã đi')}<div class="rail" data-k="trips">${TRIPS[name].filter(id => ok10(S, id)).map(id => { const x = SH10[id], p = x.pics.slice(0, 3), more = x.pics.length - 3; return `<article class="trip63"><button type="button" ${a('see10', id)}><span class="mos63">${p.map((y, i) => `<i ${IMG(y)}>${i === 2 && more > 0 ? `<em>+${more}</em>` : ''}</i>`).join('')}</span><b>${x.title}</b><span class="inf63">${I('calendar-blank')}${x.day.length} ngày<span>•</span>${I('users')}${x.p} người</span><span class="by63">${ava(x.who[0], x.who[1])}<span><b>${x.who[2]}</b>đã chia sẻ • ${x.when}</span></span></button></article>`; }).join('')}</div>` : ''}</div>
<button type="button" class="fab63 ${cur ? '' : 'hi'}" aria-label="Thêm vào ngày ${d + 1}" ${a('fab63')}>${I('plus')}</button>
${cur ? '' : `<footer class="two"><button type="button" class="btn tonal" ${a('redo')}>${I('sparkle', 1)}Lên lịch lại</button><button type="button" class="btn primary" ${a('ask62', j.sel || 0)}>Chọn lịch này</button></footer>`}</div>`;
};
STATE.day = () => 0;
STATE.cur63 = () => false;
SCREEN.detail = S => { S.cur63 = false; return day63(S); };
SCREEN.itinerary = S => { S.cur63 = true; return day63(S); };
/* Cuộn qua ảnh bìa thì thanh trên thành nền sáng, có tên chuyến */
SCREEN.detail.scroll = SCREEN.itinerary.scroll = (app, e) => { if (e.matches('.main')) app.el.querySelector('.d63').classList.toggle('past', e.scrollTop > 96); };
SCREEN.itinerary.input = (app, e) => { if (e.matches('.desc63')) trip(app.S).desc = e.value; };
const pop63 = (l, st) => `<div class="pop m63" style="${st}">${l.map(([ic, n, act, off, red]) => `<button type="button" class="${red ? 'red' : ''}" ${off ? 'disabled' : ''} ${act}><i>${I(ic)}</i>${n}</button>`).join('')}</div>`;
OVER.menu63 = () => pop63([['coins', 'Chi phí ước tính', 'cost'], ['share-network', 'Chia sẻ chuyến đi', 'share'], ['users', 'Thành viên', 'members'], ['sliders-horizontal', 'Quản lý chuyến đi', 'manage']].map(([ic, n, to]) => [ic, n, to === 'cost' ? a('cost64') : to === 'share' ? a('share14') : a('menugo63', to, n)]), 'right:12px;top:84px');
OVER.daymenu63 = (S, at) => { const one = trip(S).days.length < 2; return pop63([['arrow-line-left', 'Thêm ngày trước', a('ins63', 0)], ['arrow-line-right', 'Thêm ngày sau', a('ins63', 1)], ['arrows-left-right', 'Chuyển ngày này tới…', a('goto63'), one], ['list-numbers', 'Sắp xếp các ngày', a('sort63'), one], ['trash', 'Xoá ngày này', a('rm63'), one, 1]], `right:${Math.min(Math.max(at.r - 130, 12), 130)}px;${at.b + 290 > 780 ? `bottom:${780 - at.t}px` : `top:${at.b}px`}`); };
const WD = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
const dayLine = (S, i) => S.cur63 && !job(S).hid ? `${WD[date63(S, i).getDay()]}, ${dayName(S, i)}` : `${trip(S).days[i].length} hoạt động`;
const sheet63 = (h, sub, body, c = '') => `<section class="osheet ${c}" role="dialog" aria-label="${h}"><div class="sh"><b>${h}${sub ? `<small>${sub}</small>` : ''}</b>${ib('x', 'Đóng', a('close'))}</div>${body}</section>`;
const rows63 = l => `<div class="rows63">${l.map(([n, s, act, on]) => `<button type="button" ${on ? 'aria-current="true" disabled' : ''} ${act}><span><b>${n}</b>${s}</span>${I(on ? 'check' : 'caret-right')}</button>`).join('')}</div>`;
OVER.goto63 = S => sheet63(`Chuyển ngày ${S.day + 1}`, 'Chọn vị trí mới. Các ngày ở giữa dồn lại, ngày tháng giữ nguyên.', rows63(trip(S).days.map((_, i) => [`Thành ngày ${i + 1}`, dayLine(S, i), a('mv63', S.day, i)]).filter((_, i) => i !== S.day)));
OVER.sort63 = S => { const l = trip(S).days; return sheet63('Các ngày của chuyến đi', '', `${l.map((x, i) => `<div class="dr63"><span><b>Ngày ${i + 1}</b>${S.cur63 ? dayLine(S, i) + ' · ' : ''}${x.length} hoạt động</span><button type="button" class="iconbtn" aria-label="Đưa ngày ${i + 1} lên" ${i ? '' : 'disabled'} ${a('mv63', i, i - 1, 1)}>${I('caret-up')}</button><button type="button" class="iconbtn" aria-label="Đưa ngày ${i + 1} xuống" ${i < l.length - 1 ? '' : 'disabled'} ${a('mv63', i, i + 1, 1)}>${I('caret-down')}</button></div>`).join('')}<div class="two"><button type="button" class="btn secondary" ${a('end63', 0)}>Thêm ngày đầu</button><button type="button" class="btn secondary" ${a('end63', 1)}>Thêm ngày cuối</button></div>`, 'so63'); };
OVER.shift63 = (S, id) => sheet63('Chuyển sang ngày khác', nameOf(list63(S).find(s => s.id === id)), rows63(trip(S).days.map((_, i) => [`Ngày ${i + 1}`, dayLine(S, i), a('to63', id, i), i === S.day])));
/* Menu nổi cạnh chỗ vừa chạm */
const near = (at, h) => at.b + h > 770 ? `bottom:${Math.max(780 - at.t, 16)}px` : `top:${at.b}px`;
OVER.hold63 = (S, { id, at }) => { const s = list63(S).find(x => x.id === id); return pop63([['navigation-arrow', 'Chỉ đường', a('menugo63', 'route', 'Chỉ đường')], ['calendar-blank', 'Chuyển', a('shift63', id), trip(S).days.length < 2], ['push-pin', s.pin ? 'Bỏ cố định' : 'Cố định', a('qpin63', id)], ['trash', 'Xoá', a('qdel63', id), 0, 1]], `right:12px;${near(at, 225)}`); };
OVER.legs63 = (S, { id, at }) => `<div class="pop m63 rev63" style="left:54px;${at.t > 340 ? 'bottom:40px' : `top:${Math.max(at.t - 60, 90)}px`}">${[...CITYGO, ...FARGO].map(k => [...LEG[k], k]).map(([ic, n, k]) => `<button type="button" aria-pressed="${list63(S).find(s => s.id === id).leg?.[1] === k}" ${a('leg63', id, k)}><i>${I(ic)}</i>${n}</button>`).join('')}<button type="button" ${a('see58', id)}><i>${I('path')}</i>Xem chặng</button></div>`;
OVER.fab63 = S => `<div class="pop m63 rev63 add63" style="right:16px;bottom:${S.cur63 ? 24 : 100}px">${[['map-pin', 'Địa điểm tham quan', 0], ['mask-happy', 'Tìm tour', 3], ['bed', 'Khách sạn, nơi lưu trú', 2], ['fork-knife', 'Nhà hàng', 1], ['bus', 'Di chuyển', 'leg'], ...(S.cur63 ? [['wallet', 'Chi tiêu', 'pay'], ['scan', 'Quét hoá đơn', 'bill']] : [])].map(([ic, n, to]) => `<button type="button" ${typeof to === 'number' ? a('add18', to) : to === 'leg' ? a('add58') : to === 'pay' ? a('pay22') : to === 'bill' ? a('scan54') : a('menugo63', to, n)}><i>${I(ic)}</i>${n}</button>`).join('')}${S.cur63 ? `<button type="button" class="ci63" ${a('menugo63', 'checkin', 'Check-in')}>${I('map-pin-plus')}Check-in</button>` : ''}<button type="button" class="x63" aria-label="Đóng" ${a('close')}>${I('x')}</button></div>`;
OVER.add63 = S => {
  const { s, d, as = 0 } = S.ed, j = job(S), t = trip(S), name = where(j.q)?.[0] || 'Chuyến mới', w = as ? [] : warn(s, t.days[d]), to = as ? 0 : free57(s, t.days[d]);
  return `<section class="osheet e63 a63" role="dialog" aria-label="Thêm vào chuyến đi"><div class="sh"><b>Thêm vào chuyến đi<small>${esc(s.name)}</small></b>${ib('x', 'Đóng', a('close'))}</div><div class="in63" data-k="add">
<div class="tc63">${I('suitcase')}<span>Chuyến đi<b>${name}</b>${S.cur63 ? `${dm(date63(S, 0))} – ${dm(date63(S, t.days.length - 1))}/2026` : `${t.days.length} ngày`}</span></div>
<h3>Thêm thành</h3><div class="opt">${['Xếp vào ngày', 'Chưa xác định ngày giờ', 'Dự phòng'].map((n, k) => `<button type="button" class="chip" aria-pressed="${k === as}" ${a('as63', k)}>${n}</button>`).join('')}</div>
${as ? '' : `<h3>Chọn ngày</h3><div class="pd63">${t.days.map((_, i) => `<button type="button" aria-pressed="${i === d}" aria-label="Ngày ${i + 1}" ${a('pd63', i)}>Ngày<b>${i + 1}</b></button>`).join('')}</div>
<h3>Giờ bắt đầu</h3><button type="button" class="tm63" ${a('time63')}>${I('clock')}<b>${clock(s.t)}</b>${I('caret-right')}</button>${w.length ? `<div class="ws63" role="status">${warnBox(w)}</div>` : ''}${w.some(x => !x.startsWith('Chưa')) && to ? `<button type="button" class="btn tonal sg18" ${a('sug18', to)}>Đổi sang ${clock(to)}</button>` : ''}
<h3>Ở lại bao lâu?</h3>${s.len ? '' : '<p class="nt18">Chưa có thời lượng tham quan, bạn chọn giúp nhé.</p>'}<div class="pd63 ln18" data-k="len">${[30, 60, 90, 120, 180, 240].map(m => `<button type="button" aria-pressed="${m === s.len}" ${a('len18', m)}>${long(m)}</button>`).join('')}</div>`}
<h3>Loại địa điểm</h3><div class="kd63">${KIND.map(([ic, n], k) => `<button type="button" aria-pressed="${k === (s.type ?? 3)}" ${a('kd63', k)}>${I(ic)}${n}</button>`).join('')}</div>
<h3>Bạn sẽ làm gì ở đây?</h3><textarea rows="2" aria-label="Bạn sẽ làm gì ở đây" placeholder="Tham quan, chụp ảnh, ngắm hoàng hôn…">${esc(s.note || '')}</textarea></div>
<button type="button" class="btn primary block" ${s.len || as ? '' : 'disabled'} ${a('save63')}>Thêm vào chuyến đi</button></section>`;
};
/* Hai cột số cuộn, dừng ở giữa là số được chọn; mỗi nấc 48px */
OVER.time63 = (S, [ok, no] = ['set63t', 'back63']) => { const m = S.ed.s.t, col = (n, step, v, l) => `<div class="wh63" tabindex="0" role="listbox" aria-label="${l}" data-v="${v}">${Array.from({ length: n }, (_, i) => `<span>${String(i * step).padStart(2, '0')}</span>`).join('')}</div>`;
  return `<section class="dialog dlg t63" role="dialog" aria-label="Chọn giờ hoạt động"><b>Chọn giờ hoạt động</b><div class="ws2">${col(24, 1, Math.floor(m / 60), 'Giờ')}<b>:</b>${col(12, 5, Math.round(m % 60 / 5) % 12, 'Phút')}</div><div class="acts"><button type="button" class="btn text" ${a(no)}>Huỷ</button><button type="button" class="btn primary" ${a(ok)}>Xong</button></div></section>`; };
OVER.rm63 = S => `<section class="dialog dlg" role="alertdialog" aria-label="Xoá ngày"><b>Xoá ${dayName(S, S.day)}?</b><p>${[list63(S).length && `${list63(S).length} hoạt động`, moves58(list63(S)).length && `${moves58(list63(S)).length} chuyến di chuyển`].filter(Boolean).join(' và ')} trong ngày cũng bị xoá.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Huỷ</button><button type="button" class="btn destructive" ${a('rmok63')}>Xoá</button></div></section>`;
/* Giữ thẻ rồi kéo lên xuống; chuột thì kéo luôn. Chỉ dời thẻ khác để không mất thao tác đang kéo */
SCREEN.detail.after = SCREEN.itinerary.after = app => {
  const tabs = app.el.querySelector('.days63'), on = tabs.querySelector('[aria-selected=true]');
  if (on.offsetLeft + on.offsetWidth > tabs.scrollLeft + 300 || on.offsetLeft < tabs.scrollLeft) tabs.scrollLeft = on.offsetLeft - 16;
  app.el.querySelectorAll('.d63 li').forEach(li => {
    const g = li.querySelector('.main63'); let live = false;
    g.addEventListener('touchmove', e => { if (live) e.preventDefault(); }, { passive: false });
    g.addEventListener('contextmenu', e => e.preventDefault());
    g.addEventListener('pointerdown', e => {
      const ol = li.parentNode, from = [...ol.children].indexOf(li), mouse = e.pointerType === 'mouse'; let y = e.clientY, moved = false;
      const lift = () => { live = true; g.setPointerCapture(e.pointerId); ol.classList.add('drag'); li.classList.add('up'); };
      const hold = setTimeout(lift, 400);
      const move = m => {
        const far = Math.abs(m.clientY - y) > 6;
        if (!live) { if (!far) return; if (!mouse) return end(); lift(); }
        moved ||= far;
        const pr = li.previousElementSibling, nx = li.nextElementSibling, dy = m.clientY - y;
        if (nx && dy > nx.offsetHeight / 2) { y += nx.offsetHeight; ol.insertBefore(nx, li); } else if (pr && -dy > pr.offsetHeight / 2) { y -= pr.offsetHeight; li.after(pr); }
        li.style.transform = `translateY(${m.clientY - y}px)`;
      };
      const end = () => { clearTimeout(hold); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      const up = () => {
        end();
        if (!live) return;
        live = false; ol.classList.remove('drag'); li.classList.remove('up'); li.style.transform = '';
        /* Vừa kéo hoặc vừa giữ xong thì không tính là chạm để sửa */
        const stop = c => c.stopPropagation();
        addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 300);
        if (!moved) { const r = g.getBoundingClientRect(), f = app.el.getBoundingClientRect(); app.from = g.dataset.a; return app.open('hold63', { id: +li.dataset.id, at: { t: r.top - f.top, b: r.bottom - f.top } }); }
        const to = [...ol.children].indexOf(li);
        if (to !== from) shift(app, +li.dataset.id, to - from);
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  });
};
const list63 = S => trip(S).days[S.day];
/* Đổi thứ tự không đổi giờ của nơi nào, nên nói rõ để người dùng tự chỉnh */
const shift = (app, id, by) => {
  const day = list63(app.S), old = [...day], i = day.findIndex(s => s.id === id), [s] = day.splice(i, 1);
  day.splice(i + by, 0, s); app.draw();
  app.toast('Đã đổi thứ tự. Giờ từng nơi giữ nguyên', () => day.splice(0, day.length, ...old));
};
const stepper = (label, v, k, lo, hi) => `<div class="step63"><span>${label}</span><button type="button" class="iconbtn" aria-label="Giảm ${label}" ${lo ? 'disabled' : ''} ${a('step63', k, -1)}>−</button><b aria-live="polite">${v}</b><button type="button" class="iconbtn" aria-label="Tăng ${label}" ${hi ? 'disabled' : ''} ${a('step63', k, 1)}>+</button></div>`;
const tool = (ic, t, act, on, off) => `<button type="button" ${on == null ? '' : `aria-pressed="${on}"`} ${off ? 'disabled' : ''} ${act}>${I(ic, on ? 1 : 0)}${t}</button>`;
OVER.edit63 = S => {
  const { s, d, idea } = S.ed, t = trip(S), day = t.days[S.day], i = day.findIndex(x => x.id === s.id), w = warn(s, t.days[d]);
  return `<section class="osheet e63" role="dialog" aria-label="${nameOf(s)}"><div class="sh"><b>${nameOf(s)}</b>${ib('x', 'Đóng, không đổi', a('close'))}</div>
${t.days.length > 1 ? stepper('Ngày', dayName(S, d), 'd', !d, d === t.days.length - 1) : ''}${stepper('Bắt đầu', clock(s.t), 't', s.t <= 0, s.t + s.len >= 1425)}${stepper('Ở lại', long(s.len), 'len', s.len <= 15, s.t + s.len >= 1425)}<div class="ws63" role="status">${warnBox(w)}</div>
${idea == null ? `<div class="tools63">${tool('push-pin', 'Cố định', a('pin63'), !!s.pin)}${tool('caret-up', 'Lên', a('move63', -1), null, i < 1)}${tool('caret-down', 'Xuống', a('move63', 1), null, i === day.length - 1)}${tool('trash', 'Xoá', a('del63'))}</div>` : ''}
<button type="button" class="btn primary block" ${a('save63')}>${idea == null ? 'Xong' : 'Đưa vào lịch'}</button></section>`;
};
OVER.swap63 = (S, id) => {
  const s = list63(S).find(x => x.id === id);
  return `<section class="osheet s63" role="dialog" aria-label="Lựa chọn khác"><div class="sh"><b>Ăn ở đâu?</b>${ib('x', 'Đóng', a('close'))}</div>${s.opts.map(([n, p], k) => `<button type="button" aria-pressed="${k === s.o}" ${a('set63', id, k)}><i>${I('fork-knife', 1)}</i><span><b>${n}</b>${AWAY[k] ? AWAY[k] + ', ' : ''}${money(p * 1000)}</span>${k === s.o ? I('check-circle', 1) : ''}</button>`).join('')}</section>`;
};
OVER.see63 = (S, id) => {
  const s = id ? list63(S).find(x => x.id === id) : trip(S).bed, h = id ? 'Quán ăn gợi ý' : 'Chỗ ở gợi ý';
  return `<section class="osheet s63 v63" role="dialog" aria-label="${h}"><div class="sh"><b>${h}</b>${ib('x', 'Đóng', a('close'))}</div><ul>${s.opts.map(([n, p], k) => `<li><i>${I(id ? 'fork-knife' : 'bed', 1)}</i><span><b>${n}</b><small>${per63(p, id)}</small><small>${RATE63[k] ? star(...RATE63[k]) : 'Đánh giá: chưa xác định'}</small>${id ? '' : '<small>Khoảng cách: chưa xác định</small>'}${k === s.o ? '<em>Dùng để tính chi phí</em>' : ''}</span></li>`).join('')}</ul></section>`;
};
OVER.del63 = S => `<section class="dialog dlg" role="alertdialog" aria-label="Xoá hoạt động"><b>Xoá hoạt động ${nameOf(S.ed.s)}?</b><p>Các nơi khác giữ nguyên giờ.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Huỷ</button><button type="button" class="btn destructive" ${a('del63ok')}>Xoá</button></div></section>`;
/* Vẽ lại bảng đang mở tại chỗ, không chạy lại hiệu ứng trượt lên */
const again63 = (app, b) => {
  const x = document.createElement('div'); x.innerHTML = OVER.edit63(app.S); x.firstChild.style.animation = 'none';
  app.el.querySelector('.osheet').replaceWith(x.firstChild);
  const n = [...app.el.querySelectorAll('.osheet [data-a]')].find(e => e.dataset.a === b.dataset.a); (n?.disabled ? app.el.querySelector('.osheet .primary') : n)?.focus();
};
/* i là vị trí trong gợi ý chưa xếp giờ, -1 là nơi lấy từ chỗ khác */
const new63 = (app, name, i, img, type, from) => { const z = list63(app.S).at(-1), k = info18(app.S, name); app.S.ed = { idea: i, from, d: app.S.day, s: { id: ++uid, kind: 'spot', name, img, type, t: z ? Math.min(z.t + z.len + 30, 1320) : 540, len: k?.len || null, open: k?.open || null } }; app.open('add63'); };
const rest63 = (app, b) => { const e = app.el.querySelector('.a63'), y = e.querySelector('.in63').scrollTop; app.S.ed.s.note = e.querySelector('textarea').value; const x = document.createElement('div'); x.innerHTML = OVER.add63(app.S); x.firstChild.style.animation = 'none'; e.replaceWith(x.firstChild); app.el.querySelector('.in63').scrollTop = y; [...app.el.querySelectorAll('.a63 [data-a]')].find(n => n.dataset.a === b.dataset.a)?.focus({ preventScroll: true }); };
const wheel63 = app => app.el.querySelectorAll('.wh63').forEach(e => { e.scrollTop = e.dataset.v * 48; });
const read63 = app => { const [h, m] = [...app.el.querySelectorAll('.wh63')].map(e => Math.round(e.scrollTop / 48)); return h * 60 + m * 5; };
Object.assign(ACT, {
  menu63(app) { app.open('menu63'); },
  menugo63(app, n, t) { app.close(); ACT.go(app, n, t); },
  top63(app) { app.el.querySelector('.d63 .main').scrollTo({ top: 0, behavior: 'smooth' }); },
  day63(app, i) { app.S.day = i; app.draw(); },
  more63(app) { const t = trip(app.S); t.days.push([]); app.S.day = t.days.length - 1; app.draw(); },
  less63(app) { const t = trip(app.S); t.days.splice(app.S.day, 1); app.S.day = Math.max(0, app.S.day - 1); app.draw(); },
  edit63(app, id) { app.S.ed = { s: { ...list63(app.S).find(s => s.id === id) }, d: app.S.day }; app.open('edit63'); },
  put63(app, i) { new63(app, trip(app.S).ideas[i], i); },
  use63(app, i) { new63(app, trip(app.S).spare[i], i, 0, undefined, 'spare'); },
  hot63(app, n, p, k) { new63(app, n, -1, p, typeof k === 'number' ? k : /biển|bãi/i.test(n) ? 2 : /mì|bánh|cà phê/i.test(n) ? 0 : 3); },
  as63(app, k, b) { app.S.ed.as = k; rest63(app, b); },
  pd63(app, i, b) { app.S.ed.d = i; rest63(app, b); },
  kd63(app, k, b) { app.S.ed.s.type = k; rest63(app, b); },
  time63(app) { app.S.ed.s.note = app.el.querySelector('.a63 textarea').value; app.open('time63'); wheel63(app); },
  back63(app) { app.open('add63'); },
  set63t(app) { app.S.ed.s.t = read63(app); app.open('add63'); },
  fab63(app) { app.open('fab63'); },
  legs63(app, id, b) { app.open('legs63', { id, at: spot(app, b) }); },
  leg63(app, id, k) { const l = list63(app.S), i = l.findIndex(s => s.id === id), s = l[i]; s.leg = [l[i + 1].id, k, s.leg?.[0] === l[i + 1].id ? s.leg[2] : 'chưa xác định']; app.close(); app.draw(); },
  shift63(app, id) { app.open('shift63', id); },
  to63(app, id, d) { const l = list63(app.S), i = l.findIndex(s => s.id === id), [s] = l.splice(i, 1), to = trip(app.S).days[d], at = to.findIndex(x => x.t > s.t); s.mine = true; to.splice(at < 0 ? to.length : at, 0, s); app.close(); app.draw(); app.toast(`Đã chuyển sang ngày ${d + 1}`, () => { to.splice(to.indexOf(s), 1); l.splice(i, 0, s); }); },
  qpin63(app, id) { const s = list63(app.S).find(x => x.id === id); s.pin = !s.pin; app.close(); app.draw(); },
  qdel63(app, id) { app.S.ed = { s: list63(app.S).find(s => s.id === id) }; app.open('del63'); },
  end63(app, last) { const l = trip(app.S).days; if (last) l.push([]); else { l.unshift([]); app.S.day++; } app.draw(); app.open('sort63'); },
  daymenu63(app, b) { app.open('daymenu63', spot(app, b)); },
  ins63(app, by) { app.S.day += by; trip(app.S).days.splice(app.S.day, 0, []); app.close(); app.draw(); },
  goto63(app) { app.open('goto63'); },
  sort63(app) { app.open('sort63'); },
  /* Cả ngày đổi chỗ, giờ trong ngày giữ nguyên */
  mv63(app, i, to, stay) { const l = trip(app.S).days, [x] = l.splice(i, 1); l.splice(to, 0, x); app.S.day = to; app.close(); app.draw(); if (stay === 1) app.open('sort63'); else app.toast(`Đã chuyển tới ${dayName(app.S, to)}`); },
  rm63(app) { if (list63(app.S).length || moves58(list63(app.S)).length) return app.open('rm63'); app.close(); ACT.less63(app); },
  rmok63(app) { app.close(); ACT.less63(app); },
  step63(app, k, by, b) { const e = app.S.ed; if (k === 'd') e.d += by; else e.s[k] += by * 15; again63(app, b); },
  pin63(app, b) { app.S.ed.s.pin = !app.S.ed.s.pin; again63(app, b); },
  move63(app, by) { const { id } = app.S.ed.s; app.close(); shift(app, id, by); },
  del63(app) { app.open('del63'); },
  del63ok(app) { const l = list63(app.S); l.splice(l.findIndex(s => s.id === app.S.ed.s.id), 1); app.close(); if (app.top().n === 'stop') app.stack.pop(); app.draw(); app.toast('Đã xoá'); },
  save63(app) {
    const { S } = app, { s, d, idea, as, from } = S.ed, t = trip(S), note = app.el.querySelector('.a63 textarea');
    if (note) s.note = note.value;
    if (idea >= 0) t[from || 'ideas'].splice(idea, 1);
    if (as) { t[as === 1 ? 'ideas' : 'spare'].push(s.name); app.close(); app.draw(); return app.toast(as === 1 ? 'Đã để ở mục chưa xếp giờ' : 'Đã để ở mục dự phòng'); }
    if (idea != null && s.type === 0) s.food = true;
    const l = t.days[S.day], i = l.findIndex(x => x.id === s.id), old = l[i];
    const moved = !old || old.t !== s.t || old.len !== s.len || d !== S.day;
    if (moved) s.mine = true;
    /* Đổi giờ hoặc đổi ngày thì nằm đúng chỗ theo giờ mới; chỉ ghim thì đứng yên */
    if (moved) { if (old) l.splice(i, 1); const to = t.days[d], at = to.findIndex(x => x.t > s.t); to.splice(at < 0 ? to.length : at, 0, s); } else l[i] = s;
    S.day = d; app.close(); app.draw();
    if (idea != null) app.toast(`Đã thêm vào ${S.cur63 ? dayName(S, d) : `ngày ${d + 1}`}`);
  },
  swap63(app, id) { app.open('swap63', id); },
  see63(app, id) { app.open('see63', id); },
  set63(app, id, k) { const s = list63(app.S).find(x => x.id === id); if (s.o !== k) s.mine = true; s.o = k; app.close(); app.draw(); },
  /* Không chọn phương án mới thì lịch đang dùng còn nguyên */
  keepOld(app) { const j = job(app.S); j.fresh = false; app.S.day = 0; app.stack = [{ n: 'home' }, { n: 'itinerary' }]; app.draw(); app.toast('Vẫn dùng lịch cũ', () => { j.fresh = true; app.stack = [{ n: 'home' }, { n: 'options' }]; }); },
});
const plan63 = app => { ready(app); tap(app, '.on .btn.tonal'); };
const pin1 = app => { plan63(app); tap(app, '.main63'); tap(app, '[data-a*=pin63]'); tap(app, '.osheet .primary'); };
const kept63 = app => { pin1(app); tap(app, '[data-a*=ask62]'); tap(app, '[data-a*=save62]'); app.clear(); tap(app, '.job'); };
MAN.push(['63', 'Lịch từng ngày, tùy chỉnh', 'home', [
  ['', 'Lịch trình của chuyến đi', kept63],
  ['b', 'Sửa một nơi, bị trùng giờ', app => { plan63(app); tap(app, '.main63'); for (let k = 0; k < 8; k++) tap(app, '[data-a*=\'"t",1\']'); }],
  ['c', 'Đổi quán ăn', app => { kept63(app); tap(app, '.alt63'); }],
  ['d', 'Lên lịch lại, giữ nơi đã cố định', app => { kept63(app); tap(app, '[data-a*=redo]'); }],
  ['e', 'Xem và chỉnh trước khi chọn', plan63],
  ['h', 'Cuộn xuống, bốn tab ở lại trên đầu', app => { kept63(app); const e = app.el.querySelector('.d63 .main'); e.scrollTop = 780; SCREEN.itinerary.scroll(app, e); }],
  ['i', 'Giữ lâu một nơi', app => { kept63(app); app.open('hold63', { id: list63(app.S)[1].id, at: { t: 440, b: 506 } }); }],
  ['k', 'Đổi phương tiện', app => { kept63(app); tap(app, '.leg63'); }],
  ['l', 'Nút cộng', app => { kept63(app); tap(app, '.fab63'); }],
  ['m', 'Thêm một nơi vào chuyến đi', app => { kept63(app); tap(app, '[data-a*=hot63]'); }],
  ['n', 'Chọn giờ', app => { kept63(app); tap(app, '[data-a*=hot63]'); tap(app, '[data-a*=time63]'); }],
  ['f', 'Tuỳ chọn của một ngày', app => { kept63(app); tap(app, '.dm63'); }],
  ['o', 'Ăn uống trong ngày và dòng Đêm', app => { kept63(app); const e = app.el.querySelector('.d63 .main'); e.scrollTop = 520; SCREEN.itinerary.scroll(app, e); }],
  ['p', 'Quán ăn gợi ý, chỉ xem', app => { kept63(app); tap(app, '.eat63'); }],
  ['q', 'Chỗ ở gợi ý, chỉ xem', app => { kept63(app); tap(app, '.bed63'); }],
  ['g', 'Ngày còn trống', app => { kept63(app); tap(app, '.days63 .add'); }],
]]);
