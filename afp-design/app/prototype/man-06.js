/* RD-06 Chi tiết địa điểm. Bố cục theo OnDetour; thêm giờ mở cửa, thời lượng, chi phí, món, trang nhà cung cấp và chấm sao của travel-connect. Thiếu dữ liệu thì ghi rõ là thiếu */
/* Nơi minh hoạ: tên / số của loại trong KIND, vĩ độ, kinh độ (gần đúng, để tính khoảng cách), địa chỉ khi bảng ADDR chưa có */
const GEO06 = Object.fromEntries(`Phố cổ/3 15.8773 108.3290
Chùa Cầu/3 15.8771 108.3260
Chợ Hội An/4 15.8768 108.3315
Làng gốm Thanh Hà/3 15.8775 108.3005
Làng rau Trà Quế/3 15.9010 108.3385
Biển An Bàng/2 15.9135 108.3410
Cao lầu Cô Sáu/0 15.8802 108.3285
Cơm gà Bà Lành/0 15.8790 108.3295
Mì Quảng Chú Năm/0 15.8805 108.3215
Cà phê Góc Phố/0 15.8770 108.3275
Café Phố Hội/0 15.8774 108.3270 62 Trần Phú, Minh An, Hội An
Chè bắp Cẩm Nam/0 15.8715 108.3345 Đường Cẩm Nam, Cẩm Nam, Hội An
Phố đèn lồng/7 15.8752 108.3262 Nguyễn Hoàng, Minh An, Hội An
Lớp nấu ăn Trà Quế/7 15.9005 108.3380 Thôn Trà Quế, Cẩm Hà, Hội An
Nhà vườn An Nhiên/1 15.8790 108.3420
Khách sạn Phố Hoài/1 15.8820 108.3240
Homestay Lá Dừa/1 15.8740 108.3480
Ngũ Hành Sơn/6 16.0040 108.2635
Biển Mỹ Khê/2 16.0610 108.2470
Bảo tàng Chăm/3 16.0605 108.2233
Cầu Rồng/3 16.0612 108.2275
Bán đảo Sơn Trà/6 16.1200 108.2770
Chùa Linh Ứng/5 16.1003 108.2777 Hoàng Sa, Thọ Quang, Sơn Trà, Đà Nẵng
Chợ Hàn/4 16.0682 108.2245 119 Trần Phú, Hải Châu, Đà Nẵng
Mì Quảng Cô Bảy/0 16.0655 108.2200 32 Hoàng Văn Thụ, Hải Châu, Đà Nẵng
Mì Quảng Bà Mua/0 16.0592 108.2195 19 Trần Bình Trọng, Hải Châu, Đà Nẵng
Bún chả cá Ông Tư/0 16.0700 108.2160 113 Nguyễn Chí Thanh, Hải Châu, Đà Nẵng
Bánh xèo Dì Lan/0 16.0580 108.2165 23 Hoàng Diệu, Hải Châu, Đà Nẵng
Bánh mì Cô Tư/0 16.0560 108.2420 47 Phan Tứ, Ngũ Hành Sơn, Đà Nẵng
Hải sản Cô Năm/0 16.0750 108.2465 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng
Cà phê Sân Thượng/0 16.0690 108.2252 88 Bạch Đằng, Hải Châu, Đà Nẵng
Sơn Trà Marina/0 16.1080 108.2560 Hồ Xanh, Thọ Quang, Sơn Trà, Đà Nẵng
Khu nghỉ Hàng Dừa/1 16.0100 108.2650 Trường Sa, Ngũ Hành Sơn, Đà Nẵng
Khách sạn Sông Xanh/1 16.0675 108.2250 96 Bạch Đằng, Hải Châu, Đà Nẵng
Homestay Gần Biển/1 16.0590 108.2440 12 An Thượng 4, Ngũ Hành Sơn, Đà Nẵng
Căn hộ Mỹ Khê/1 16.0635 108.2455 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng
Ngọ Môn/3 16.4675 107.5790 Đường 23 Tháng 8, Phú Hậu, Huế
Đại Nội/3 16.4698 107.5774 Đường 23 Tháng 8, Phú Hậu, Huế
Chùa Thiên Mụ/5 16.4533 107.5448 Nguyễn Phúc Nguyên, Hương Long, Huế
Lăng Khải Định/3 16.3990 107.5903 Khải Định, Thuỷ Bằng, Huế
Bãi Sau/2 10.3380 107.0930
Bãi Trước/2 10.3445 107.0725
Hải đăng/3 10.3343 107.0778
Tượng Chúa Kitô/5 10.3265 107.0845
Mũi Nghinh Phong/6 10.3215 107.0830
Hòn Bà/6 10.3222 107.0890
Bạch Dinh/3 10.3505 107.0690
Chợ Xóm Lưới/4 10.3470 107.0780
Bánh khọt Dì Tư/0 10.3450 107.0830
Bánh khọt Gốc Vú Sữa/0 10.3435 107.0790 14 Nguyễn Trường Tộ, Phường 2, Vũng Tàu
Lẩu cá đuối Hai Lúa/0 10.3490 107.0800
Bún riêu Cô Út/0 10.3520 107.0850
Khách sạn Sóng Xanh/1 10.3400 107.0935
Homestay Gió Biển/1 10.3460 107.0800
Căn hộ Bãi Sau/1 10.3360 107.0915
Bãi biển Trần Phú/2 12.2400 109.1970 Trần Phú, Lộc Thọ, Nha Trang
Bún cá Cô Ba/0 12.2460 109.1920 15 Yersin, Lộc Thọ, Nha Trang
Tháp Bà Ponagar/5 12.2654 109.1954 2 Tháng 4, Vĩnh Phước, Nha Trang
Hải sản Chú Sáu/0 12.2700 109.2010 Phạm Văn Đồng, Vĩnh Hải, Nha Trang
Hòn Mun/6 12.1680 109.3050 Vịnh Nha Trang, Nha Trang
Cơm trưa trên đảo/0 12.1690 109.3040 Hòn Mun, Vịnh Nha Trang, Nha Trang
Hòn Tằm/2 12.1780 109.2420 Vĩnh Nguyên, Nha Trang
Chợ đêm Nha Trang/4 12.2405 109.1955 Trần Phú, Lộc Thọ, Nha Trang
Viện Hải dương học/3 12.2070 109.2140 1 Cầu Đá, Vĩnh Nguyên, Nha Trang
Nem nướng Dì Hoa/0 12.2490 109.1905 16 Lê Lợi, Xương Huân, Nha Trang
Tắm bùn khoáng/7 12.2730 109.1780 Ngọc Sơn, Ngọc Hiệp, Nha Trang
Quảng trường 2 Tháng 4/3 12.2395 109.1965 Trần Phú, Lộc Thọ, Nha Trang
Hòn Chồng/6 12.2740 109.2060 Phạm Văn Đồng, Vĩnh Phước, Nha Trang
Cà phê Sóng/0 12.2720 109.2040 Phạm Văn Đồng, Vĩnh Phước, Nha Trang
Chợ Đầm/4 12.2545 109.1915 Vạn Hoà, Vạn Thạnh, Nha Trang
Bún sứa Cô Tám/0 12.2510 109.1930 87 Yersin, Phương Sài, Nha Trang
Phở Cụ Tùng/0 21.0330 105.8460 49 Bát Đàn, Hoàn Kiếm, Hà Nội
Hồ Hoàn Kiếm/3 21.0287 105.8523 Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội
Phố cổ Hà Nội/3 21.0340 105.8500 Hàng Ngang, Hoàn Kiếm, Hà Nội
Bún chả Cô Hiền/0 21.0310 105.8480 1 Hàng Mành, Hoàn Kiếm, Hà Nội
Văn Miếu/3 21.0293 105.8355 58 Quốc Tử Giám, Đống Đa, Hà Nội
Cà phê trứng Ngõ Nhỏ/0 21.0335 105.8515 39 Nguyễn Hữu Huân, Hoàn Kiếm, Hà Nội
Hồ Tây/6 21.0530 105.8260 Thanh Niên, Tây Hồ, Hà Nội
Chùa Trấn Quốc/5 21.0479 105.8368 46 Thanh Niên, Tây Hồ, Hà Nội
Lăng Chủ tịch Hồ Chí Minh/3 21.0368 105.8346 2 Hùng Vương, Ba Đình, Hà Nội
Chả cá Phố Cũ/0 21.0350 105.8485 21 Đường Thành, Hoàn Kiếm, Hà Nội
Bảo tàng Dân tộc học/3 21.0404 105.7986 Nguyễn Văn Huyên, Cầu Giấy, Hà Nội
Chợ Đồng Xuân/4 21.0382 105.8495 Đồng Xuân, Hoàn Kiếm, Hà Nội
Hồ Xuân Hương/6 11.9420 108.4460 Trần Quốc Toản, Phường 1, Đà Lạt
Chợ Đà Lạt/4 11.9430 108.4370 Nguyễn Thị Minh Khai, Phường 1, Đà Lạt
Thác Datanla/6 11.9030 108.4490 Đèo Prenn, Phường 3, Đà Lạt
Thạch Động/6 10.4120 104.4730 Quốc lộ 80, Mỹ Đức, Hà Tiên
Mũi Nai/2 10.3800 104.4490 Phường Pháo Đài, Hà Tiên
Chợ Hà Tiên/4 10.3830 104.4880 Trần Hầu, Bình San, Hà Tiên
Chợ Bến Thành/4 10.7725 106.6980 Lê Lợi, Quận 1, Hồ Chí Minh
Dinh Độc Lập/3 10.7770 106.6953 135 Nam Kỳ Khởi Nghĩa, Quận 1, Hồ Chí Minh
Bưu điện Thành phố/3 10.7799 106.7000 2 Công xã Paris, Quận 1, Hồ Chí Minh`.split('\n').map(l => { const [, n, k, x, y, ad] = l.match(/^(.+)\/(\d) (\S+) (\S+) ?(.*)$/); if (ad) ADDR[n] ??= ad; return [n, { k: +k, at: [+x, +y] }]; }));
/* Trung tâm các thành phố, để biết chuyến nào ở xa nơi đang xem */
const MID06 = { 'Hội An': [15.8794, 108.328], 'Đà Nẵng': [16.0612, 108.2275], 'Huế': [16.4637, 107.5909], 'Vũng Tàu': [10.346, 107.0843], 'Nha Trang': [12.2388, 109.1967], 'Hà Nội': [21.0285, 105.8542], 'Đà Lạt': [11.9404, 108.4583], 'Hà Tiên': [10.383, 104.4875], 'Hồ Chí Minh': [10.7769, 106.7009], 'Sài Gòn': [10.7769, 106.7009] };
const far06 = ([x, y], [u, v]) => Math.hypot((x - u) * 111.2, (y - v) * 111.2 * Math.cos(x * Math.PI / 180));
const km06 = d => d < 1 ? `${Math.max(10, Math.round(d * 100) * 10)} m` : `${(d < 10 ? Math.round(d * 10) / 10 : Math.round(d)).toLocaleString('vi-VN')} km`;
const CLOSED06 = new Set(['Chè bắp Cẩm Nam']);
const DISH06 = /^(cao lầu|cơm gà|mì quảng|bánh khọt|bánh xèo|bánh mì|bún chả cá|bún chả|bún cá|bún riêu|bún sứa|lẩu cá đuối|nem nướng|chả cá|chè bắp|phở|hải sản|cà phê trứng|cà phê|café)/i;
/* Một nơi có thể được người đăng ghi tên hơi khác */
const name06 = n => ({ 'Bãi biển Mỹ Khê': 'Biển Mỹ Khê' })[n] || n;
const posts06 = (S, n) => [...mine50(S), ...POSTS].filter(p => p.place && !p.own && name06(p.place) === n && !S.feed.hide.has(p.id) && !S.feed.mute.has(p.who[2]));
const num06 = t => +String(t).replace(/\./g, '');
/* Điểm chung cộng với lần chấm của mình; chưa ai chấm thì null */
const score06 = (S, n) => {
  const r = RATE[n], p = POSTS.find(p => name06(p.place || '') === n), me = S.rate06[n]?.v, [v, c] = r ? [r[1], num06(r[2])] : p ? [+p.r, num06(p.n)] : [0, 0];
  return c + !!me ? [((v * c + (me || 0)) / (c + !!me)).toFixed(1), (c + !!me).toLocaleString('vi-VN')] : null;
};
const stars06 = (S, n) => { const r = score06(S, n); return r ? star(...r) : 'Đánh giá: chưa xác định'; };
const photo06 = n => { const p = POSTS.filter(p => name06(p.place || '') === n).map(p => p.ph); return [...new Set([...PICS[n] || [], im13(n), ...p])].filter(Boolean); };
const fact06 = n => {
  const g = GEO06[n], eats = [...Object.values(LOCAL), ANY].flatMap(l => l.eat), beds = [...Object.values(LOCAL), ANY].flatMap(l => l.bed), eat = eats.find(x => x[0] === n), bed = beds.find(x => x[0] === n), site = Object.values(SITE).flat().find(x => x[0] === n);
  const k = g ? g.k : eat ? 0 : bed ? 1 : kindOf({ name: n }), price = eat || bed ? (eat || bed)[1] * 1000 : PRICE19[n] ?? TICK[n] ?? (k > 1 && FREE64.test(n) ? 0 : null);
  return { k, at: g?.at, open: eat || (!k && RATE[n]) ? [390, 1260] : site?.[1] || null, len: k > 1 ? site?.[2] || null : 60, price, dish: !k && cap((n.match(DISH06)?.[0] || '').toLowerCase().replace('café', 'cà phê') || 'chưa xác định') };
};
/* Chuyến công khai có ghé nơi này: của mọi người, và của mình nếu đã đăng công khai */
const trips06 = (S, n) => [
  ...mine14(S).filter(p => S.jobs[p.me].cur?.days.flat().some(s => raw58(s) === n)).map(p => ({ id: p.id, title: p.title, img: p.pics[0], sub: 'Chuyến của bạn' })),
  ...Object.entries(SH10).filter(([id, x]) => ok10(S, id) && x.day.some(d => d.split(', ').some(s => s.replace(/^\S+ |\/\d$/g, '') === n))).map(([id, x]) => ({ id, title: x.title, img: x.pics[0], sub: `${x.who[2]} · ${x.day.length} ngày` })),
];
/* Nơi trong bán kính 15 km, gần trước */
const near06 = (S, n, eat) => { const me = GEO06[n]; return me ? Object.entries(GEO06).filter(([x, g]) => x !== n && g.k !== 1 && !g.k === eat).map(([x, g]) => [x, far06(me.at, g.at)]).filter(x => x[1] <= 15).sort((x, y) => x[1] - y[1]).slice(0, 6) : []; };

STATE.pl = () => ({ n: 'Phố cổ', map: 0 });
STATE.keep06 = () => new Set();
STATE.why06 = () => ({});
STATE.rate06 = () => ({});
STATE.bad06 = () => ({});
const keep06 = (S, n) => ib('bookmark-simple', `${S.keep06.has(n) ? 'Bỏ lưu' : 'Lưu'} ${n}`, `aria-pressed="${S.keep06.has(n)}" ${a('keep06', n)}`, 'kp06', S.keep06.has(n) ? 1 : 0);
const rail06 = (S, h, l, k) => l.length ? `<h2 class="sec">${h}</h2><div class="rail" data-k="${k}${S.pl.n}">${l.map(([n, d]) => { const p = photo06(n)[0]; return `<article class="hot63"><button type="button" ${a('place06', n)}><i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[GEO06[n].k][0])}</i><b>${n}</b>${CLOSED06.has(n) ? '<em>Tạm đóng cửa</em>' : ''}<span>${score06(S, n) ? stars06(S, n) + ' · ' : ''}${km06(d)}</span><small>${full(ADDR[n])}</small></button>${keep06(S, n)}</article>`; }).join('')}</div>` : '';
/* Bản đồ nhỏ, đứng yên, ghim ở giữa */
const map06 = n => {
  const c = Object.keys(BASE).find(c => BASE[c].pos[n]) || '', F = { jobs: [{ q: c }], job: 0 }, p = c ? BASE[c].pos[n] : [1080, 1110], [u, v] = spin56(F, p), x = 164 - u, y = 116 - v;
  return svg56(F, '').replace('class="cam"', `class="cam" transform="translate(${x} ${y})"`).replace(/data-p="([^"]*)"/g, (_, q) => { const [i, j] = spin56(F, q.split(',').map(Number)); return `style="transform:translate(${x + i}px,${y + j}px)"`; });
};
const row5 = (v, act) => `<div class="rt06" role="radiogroup" aria-label="Số sao">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${i === v}" class="${i <= v ? 'on' : ''}" aria-label="${i} sao" ${a(act, i)}>${I('star', 1)}</button>`).join('')}</div>`;
SCREEN.place = S => {
  const { n, map } = S.pl, f = fact06(n), pics = photo06(n), all = trips06(S, n).length, posts = posts06(S, n), me = S.rate06[n], ad = ADDR[n] ? full(ADDR[n]) : S.pl.c ? `${S.pl.c}, Việt Nam` : 'Địa chỉ: chưa xác định', bad = S.bad06[n];
  const fact = [
    f.k !== 1 && ['clock', 'Giờ mở cửa', f.open ? f.open.map(clock).join(' – ') : 0, 'Chưa có giờ mở cửa — hãy kiểm tra trước khi đi'],
    f.k > 1 && ['hourglass', 'Thời lượng tham quan', f.len ? long(f.len) : 0, 'Chưa có thời lượng — nằm trong Gợi ý chưa xếp giờ'],
    !f.k && ['fork-knife', 'Món', f.dish],
    [f.k > 1 ? 'ticket' : 'coins', ['Chi phí mỗi người', 'Phòng mỗi đêm'][f.k] || 'Vé tham quan', f.price == null ? 'chưa xác định' : f.price ? money(f.price) : 'Miễn phí'],
    f.k === 1 && ['map-pin', 'Cách trung tâm', f.at ? km06(Math.min(...Object.values(MID06).map(m => far06(f.at, m)))) : 'chưa xác định'],
  ].filter(Boolean);
  return `<div class="sh10 p06"><div class="bar10">${ib('arrow-left', 'Quay lại', a('back'))}<b aria-hidden="true">${n}</b>${ib('paper-plane-tilt', 'Gửi cho bạn bè', a('send09'))}${ib('navigation-arrow', 'Chỉ đường bằng Google Maps', a('map57'))}${ib('dots-three', 'Tuỳ chọn', a('menu06'), 'dots')}</div>
<div class="scroll main" data-k="p06${n}"><header class="hd06"><h1>${n}</h1><p>${I('map-pin')}<span>${ad}</span></p><div>${stars06(S, n)}<span class="kd06">${I(KIND[f.k][0])}${KIND[f.k][1]}</span></div>${all ? `<button type="button" class="in06" ${a('trips06')}>${I('path')}<u>Có trong ${all} lịch trình</u>${I('caret-right')}</button>` : ''}</header>
${CLOSED06.has(n) || bad ? `<p class="cl06" role="status">${I('warning-circle', 1)}<span>${bad ? `Bạn đã báo: ${bad}. Đang chờ kiểm tra.` : 'Nơi này đang tạm đóng cửa.'}</span></p>` : ''}
${pics.length ? `<div class="rail ph06 ${pics.length > 1 ? '' : 'one'}" data-k="ph06${n}">${pics.map(p => `<i role="img" aria-label="Ảnh ${n}" ${IMG(p)}></i>`).join('')}</div>` : ''}
<dl class="ft06">${fact.map(([ic, t, v, none]) => `<div>${I(ic)}<dt>${t}${v ? '' : `<small>${none}</small>`}</dt>${v ? `<dd class="${v === 'chưa xác định' ? 'no' : ''}">${v}</dd>` : ''}</div>`).join('')}</dl>
<p class="sc06">Chi phí là ước tính. Cập nhật 10/12/2026.</p>
<button type="button" class="mp06" aria-expanded="${!!map}" ${a('mapon06')}>${I('map-trifold')}<b>Bản đồ</b>${I('caret-down')}</button>${map ? f.at ? `<div class="mb06"><div class="map56" aria-hidden="true">${map06(n)}</div><span class="mk06" aria-hidden="true">${I('map-pin', 1)}</span><button type="button" class="btn tonal" ${a('map57')}>${I('navigation-arrow')}Chỉ đường</button></div>` : '<p class="sc06">Không định vị được trên bản đồ.</p>' : ''}
${RATE[n] ? `<button type="button" class="lk57" ${a('web57')}><span><b>Xem trên trang nhà cung cấp</b>Ứng dụng không đặt chỗ hay thanh toán.</span>${I('caret-right')}</button>` : ''}
<section class="me06">${me ? `<div class="my06">${ava('me')}<span><b>Đánh giá của bạn</b><em role="img" aria-label="${me.v} sao">${I('star', 1).repeat(me.v)}</em></span>${ib('pencil-simple', 'Sửa đánh giá', a('star06', me.v))}</div>${me.txt ? `<p>${esc(me.txt)}</p>` : ''}` : `<b>Bạn đã tới đây chưa?</b>${row5(0, 'star06')}`}</section>
<div class="ci06"><h2 class="sec">Check-in tại đây</h2><button type="button" ${a('cam50')}>${I('camera')}Check-in</button></div>
${posts.length ? `<div class="po06">${posts.map(p => card(S, p).replace('<div class="pic">', `<dl class="mk09">${marks50(p).map(([t, v]) => `<div><dt>${t}</dt><dd>${I('star', 1)}${v}</dd></div>`).join('')}</dl><div class="pic">`)).join('')}</div>` : '<p class="sc06">Chưa có ai check-in ở đây.</p>'}
${rail06(S, 'Tham quan gần đây', near06(S, n, false), 'go06')}${rail06(S, 'Ăn uống gần đây', near06(S, n, true), 'ea06')}</div>
<button type="button" class="fab63" aria-label="Lưu hoặc thêm vào chuyến đi" ${a('more06')}>${I('plus')}</button></div>`;
};
const past06 = app => { const e = app.el.querySelector('.p06'); e.classList.toggle('past', e.querySelector('.main').scrollTop > 44); };
SCREEN.place.after = past06;
SCREEN.place.scroll = (app, e) => { if (e.matches('.main')) past06(app); };
SCREEN.place.input = (app, e) => {
  const { S } = app;
  if (e.matches('.why06')) S.why06[S.pl.n] = e.value;
  else if (e.matches('.tx06')) S.rt06.txt = e.value;
  else if (e.closest('.f57')) SCREEN.stop.input(app, e); else type09(app, e);
};

OVER.trips06 = S => sheet63('Lịch trình công khai', 'Chỉ hiện các lịch trình được chia sẻ công khai.', `<div class="to09 tr06">${trips06(S, S.pl.n).map(x => `<button type="button" ${a('see06', x.id)}><i ${IMG(x.img)}></i><span><b>${x.title}</b>${x.sub}</span>${I('caret-right')}</button>`).join('')}</div>`);
OVER.more06 = S => {
  const { n } = S.pl, p = photo06(n)[0], on = S.keep06.has(n);
  return sheet63('Lưu hoặc thêm', '', `<div class="it06"><i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[fact06(n).k][0])}</i><span><b>${n}</b>${ADDR[n] ? full(ADDR[n]) : S.pl.c || ''}</span></div>
<textarea class="why06" rows="2" maxlength="300" aria-label="Ghi chú cho nơi này" placeholder="Vì sao bạn lưu nơi này? Món nên thử, ai giới thiệu…">${esc(S.why06[n] || '')}</textarea>
<div class="us10">${[['suitcase', 'Thêm vào chuyến đi', 'Chọn chuyến, ngày và giờ', a('to06')], ['bookmark-simple', on ? 'Đã lưu' : 'Lưu lại', on ? 'Chạm để bỏ lưu' : 'Giữ lại để xem sau', a('save06')]].map(([ic, t, s, act], i) => `<button type="button" ${act}><i>${I(ic, i && on ? 1 : 0)}</i><span><b>${t}</b>${s}</span>${I('caret-right')}</button>`).join('')}</div>`, 'm06');
};
/* Chuyến chưa đi xong; chuyến ở xa nơi này thì nói trước */
const there06 = (j, n) => { const d = j.cur.days.findIndex(l => l.some(s => raw58(s) === n)); return j.cur.bed.opts[j.cur.bed.o][0] === n ? 'Đang là chỗ ở của chuyến' : d >= 0 ? `Đã có trong ngày ${d + 1}` : has09(j, n) ? 'Đã có, chưa xếp giờ' : ''; };
OVER.to06 = S => {
  const { n } = S.pl, at = GEO06[n]?.at, l = keys11(S).filter(k => S.jobs[k].cur && !gone11(S.jobs[k])).reverse();
  return sheet63('Thêm vào chuyến nào?', n, l.length ? rows63(l.map(k => { const j = S.jobs[k], on = there06(j, n), m = MID06[where(j.q)?.[0]], d = at && m ? far06(at, m) : 0; return [city11(j), on || when11(j) + (d > 60 ? `<br>Nơi này cách ${city11(j)} ${km06(d)}` : ''), a('put06', k), !!on]; })) : `<p class="nt14">Bạn chưa có chuyến nào sắp đi.</p><button type="button" class="btn primary block" ${a('new11')}>${I('sparkle', 1)}Lên lịch với AI</button>`, 's13');
};
const FEEL06 = ['Tệ', 'Chưa ổn', 'Tạm được', 'Thích', 'Rất thích'];
OVER.rate06 = S => sheet63('Đánh giá của bạn', S.pl.n, `<div class="rs06">${row5(S.rt06.v, 'star06')}<b role="status">${FEEL06[S.rt06.v - 1]}</b></div><textarea class="tx06" rows="3" maxlength="500" aria-label="Lời đánh giá" placeholder="Kể thêm nếu bạn muốn">${esc(S.rt06.txt)}</textarea><button type="button" class="btn primary block" ${a('rated06')}>${S.rate06[S.pl.n] ? 'Lưu' : 'Gửi đánh giá'}</button>${S.rate06[S.pl.n] ? `<button type="button" class="btn text block red11" ${a('unrate06')}>Xoá đánh giá</button>` : ''}`, 's13 m06');
OVER.menu06 = (S, at) => pop63([['pencil-simple', 'Đề xuất chỉnh sửa', a('fix06')], ['warning-circle', 'Báo đóng cửa hoặc không tồn tại', a('gone06'), !!S.bad06[S.pl.n]]], `right:12px;top:${at.b}px`);
const FIX06 = ['Tên', 'Địa chỉ', 'Giờ mở cửa', 'Giá', 'Loại', 'Ảnh'];
OVER.fix06 = S => form57('Đề xuất chỉnh sửa', S.pl.n, `<div class="opt">${FIX06.map((t, i) => `<button type="button" class="chip" aria-pressed="${i === S.fx06}" ${a('fx06', i)}>${t}</button>`).join('')}</div><textarea class="req" rows="3" maxlength="500" aria-label="Thông tin đúng là gì" placeholder="${FIX06[S.fx06]} đúng là gì?"></textarea>`, 'sent06', 'Gửi đề xuất');
const GONE06 = ['Tạm đóng cửa', 'Đóng cửa hẳn', 'Không có nơi này', 'Trùng với nơi khác'];
OVER.gone06 = S => sheet63('Nơi này thế nào?', S.pl.n, rows63(GONE06.map((t, i) => [t, '', a('bad06', i)])));

const redo06 = (app, n) => { const f = app.el.querySelector('.f57 textarea').value; still58(app, n); const e = app.el.querySelector('.f57 textarea'); e.value = f; SCREEN.stop.input(app, e); };
Object.assign(ACT, {
  /* Nhớ chuyến đang mở bên dưới, vì ở đây có thể thêm vào một chuyến khác */
  place06(app, n) {
    const { S } = app; n = name06(n);
    if (TINFO[n]) return ACT.tour19(app, n);
    const ev = EV04.findIndex(e => e[0] === n); if (ev >= 0) return ACT.open25(app, ev);
    const s = { pl: { n, map: 0, c: where(job(S)?.q || '')?.[0] } }, w = { job: S.job, cur63: S.cur63, day: S.day, stop: S.stop };
    Object.assign(S, s); app.close(); app.stack.push({ n: 'place', s, w }); app.draw();
  },
  mapon06(app) { const { pl } = app.S; pl.map = !pl.map; app.draw(); },
  trips06(app) { app.open('trips06'); },
  see06(app, id) { app.close(); ACT.see10(app, id); },
  more06(app) { app.open('more06'); },
  keep06(app, n) { flip(app.S.keep06, n); app.hit = JSON.stringify(['keep06', n]); app.draw(); },
  save06(app) { const { S } = app, { n } = S.pl, on = flip(S.keep06, n); app.close(); app.draw(); app.toast(on ? 'Đã lưu nơi này' : 'Đã bỏ lưu', () => flip(S.keep06, n)); },
  to06(app) { app.open('to06'); },
  /* Chỗ ở thì thành chỗ nghỉ của chuyến; nơi khác thì chọn ngày, giờ như khi thêm trong lịch trình */
  put06(app, k) {
    const { S } = app, { n } = S.pl, f = fact06(n), j = S.jobs[k], { bed } = j.cur;
    if (f.k === 1 && f.price) {
      const { opts, o } = bed, i = opts.findIndex(x => x[0] === n);
      if (i < 0) bed.opts = [...opts, [n, f.price / 1000]];
      bed.o = i < 0 ? opts.length : i; app.close(); app.draw();
      return app.toast(`Đã đổi chỗ ở của chuyến ${city11(j)}`, () => Object.assign(bed, { opts, o }));
    }
    Object.assign(S, { job: k, cur63: true, day: Math.min(Math.max(0, today11(j)), j.cur.days.length - 1) });
    new63(app, n, -1, photo06(n)[0], f.k); Object.assign(S.ed.s, { len: f.len, open: f.open, note: S.why06[n] }); app.open('add63');
  },
  star06(app, v) { const { S } = app; if (app.over?.n === 'rate06') { S.rt06.v = v; still58(app, 'rate06'); return app.el.querySelectorAll('.lov .rt06 button')[v - 1].focus({ preventScroll: true }); } S.rt06 = { txt: S.rate06[S.pl.n]?.txt || '', v }; app.open('rate06'); },
  rated06(app) { const { S } = app, { n } = S.pl, old = S.rate06[n]; S.rate06[n] = { v: S.rt06.v, txt: S.rt06.txt.trim() }; app.close(); app.draw(); app.toast(old ? 'Đã lưu đánh giá' : 'Cảm ơn bạn đã đánh giá'); },
  unrate06(app) { const { S } = app, { n } = S.pl, old = S.rate06[n]; delete S.rate06[n]; app.close(); app.draw(); app.toast('Đã xoá đánh giá', () => { S.rate06[n] = old; }); },
  menu06(app, b) { app.open('menu06', spot(app, b)); },
  fix06(app) { app.S.fx06 = 2; form(app, 'fix06'); },
  fx06(app, i) { app.S.fx06 = i; redo06(app, 'fix06'); },
  sent06(app) { const { S } = app; fix42(S, S.pl.n, `Đề xuất sửa: ${FIX06[S.fx06]}`, app.el.querySelector('.f57 textarea').value); app.close(); app.toast('Đã gửi đề xuất. Cảm ơn bạn'); },
  gone06(app) { app.open('gone06'); },
  bad06(app, i) { const { S } = app, { n } = S.pl; S.bad06[n] = GONE06[i].toLowerCase(); const x = fix42(S, n, `Báo: ${GONE06[i]}`, '', true); app.close(); app.draw(); app.toast('Đã gửi báo cáo', () => { delete S.bad06[n]; S.gv.fix.splice(S.gv.fix.indexOf(x), 1); }); },
});
const on06 = (n, f) => app => { ACT.place06(app, n); f?.(app); };
const down06 = (app, q) => { const e = app.el.querySelector('.p06 .main'); e.scrollTop += app.el.querySelector(q).getBoundingClientRect().top - app.el.getBoundingClientRect().top - 110; past06(app); };
MAN.push(['06', 'Chi tiết địa điểm', 'explore', [
  ['', 'Một nơi tham quan', on06('Biển Mỹ Khê')],
  ['b', 'Bản đồ, đánh giá', on06('Phố cổ', app => { ACT.mapon06(app); down06(app, '.mp06'); })],
  ['c', 'Check-in của mọi người', on06('Biển Mỹ Khê', app => down06(app, '.ci06'))],
  ['d', 'Gần đây', on06('Phố cổ', app => down06(app, '.p06 .main>.sec'))],
  ['e', 'Quán ăn', on06('Mì Quảng Chú Năm')],
  ['f', 'Chỗ ở', on06('Nhà vườn An Nhiên')],
  ['g', 'Nơi còn thiếu thông tin', on06('Chùa Linh Ứng')],
  ['h', 'Lưu hoặc thêm', on06('Biển Mỹ Khê', app => ACT.more06(app))],
  ['i', 'Chọn chuyến để thêm', on06('Chùa Linh Ứng', app => ACT.to06(app))],
  ['k', 'Chấm sao', on06('Biển Mỹ Khê', app => ACT.star06(app, 4))],
  ['l', 'Có trong lịch trình của ai', on06('Biển Mỹ Khê', app => ACT.trips06(app))],
  ['m', 'Báo đóng cửa', on06('Biển Mỹ Khê', app => ACT.gone06(app))],
  ['n', 'Đề xuất chỉnh sửa', on06('Biển Mỹ Khê', app => ACT.fix06(app))],
]]);
