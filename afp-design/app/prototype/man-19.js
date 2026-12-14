/* RD-19 Tour: danh sách quanh điểm đến và chi tiết một tour. Bố cục theo OnDetour; nút đặt qua đối tác thay bằng Thêm vào lịch và liên kết ra trang nhà cung cấp, vì app không đặt chỗ, không thanh toán */
/* Nội dung minh hoạ. len: phút, không có thì nguồn chưa ghi; web: có trang nhà cung cấp để mở */
const TINFO = {
  'Bán đảo Sơn Trà nửa ngày': { len: 240, web: 1, pics: ['sontra', 'mykhe', 'danang'], hi: ['Lên đỉnh Bàn Cờ nhìn toàn cảnh thành phố và vịnh', 'Ghé chùa Linh Ứng và tượng Phật Bà cao 67 m', 'Đi đường ven biển, dừng chụp ảnh ở ba điểm'], txt: 'Xe đón buổi sáng, chạy vòng quanh bán đảo rồi về lại trung tâm trước giờ trưa. Nhịp đi nhẹ, hợp với người lớn tuổi và trẻ nhỏ.', has: 'Xe đưa đón, hướng dẫn viên, nước uống', not: 'Bữa trưa' },
  'Phố cổ lúc lên đèn': { web: 1, pics: ['hoianst', 'hoian'], hi: ['Đi bộ qua các con phố treo đèn lồng', 'Ngồi thuyền và thả hoa đăng trên sông Hoài', 'Nếm thử ba món ăn vặt của Hội An'], txt: 'Buổi dạo phố bắt đầu lúc chập tối, khi đèn lồng vừa lên. Nhóm nhỏ, đi chậm, có nhiều chỗ dừng để chụp ảnh.', has: 'Hướng dẫn viên, vé thuyền, hoa đăng', not: 'Vé tham quan phố cổ' },
  'Đà Nẵng trong một ngày': { len: 480, web: 1, pics: ['danang', 'mykhe', 'cham'], hi: ['Ngắm Cầu Rồng và dạo bờ sông Hàn', 'Tắm biển Mỹ Khê', 'Xem tượng đá ở Bảo tàng Chăm'], txt: 'Một ngày đi qua các nơi quen thuộc nhất của Đà Nẵng, xe đón và trả tại chỗ ở.', has: 'Xe đưa đón, hướng dẫn viên, vé bảo tàng', not: 'Bữa trưa, đồ tắm' },
  'Hải đăng lúc mặt trời mọc': { len: 150, web: 1, pics: ['haidang', 'nhinhaidang'], hi: ['Đón mặt trời lên từ đỉnh Núi Nhỏ', 'Nghe chuyện ngọn hải đăng hơn trăm năm tuổi', 'Nhìn trọn Bãi Trước và Bãi Sau'], txt: 'Đi từ sáng sớm, leo dốc nhẹ khoảng 30 phút. Nên mang giày đế bám và áo khoác mỏng.', has: 'Hướng dẫn viên, cà phê sáng', not: 'Xe tới điểm hẹn' },
  'Chèo thuyền quanh Hòn Bà': { len: 180, pics: ['honba', 'baisau'], hi: ['Chèo thuyền quanh đảo nhỏ ngoài Bãi Sau', 'Ghé miếu Hòn Bà khi nước rút', 'Có người kèm, không cần biết chèo trước'], txt: 'Giờ đi phụ thuộc con nước nên có thể đổi theo ngày. Hợp với người thích vận động ngoài trời.', has: 'Thuyền, áo phao, người kèm', not: 'Đồ ăn, khăn tắm' },
};
/* Các màn khác tra điểm đánh giá và giá của tour theo tên */
const PRICE19 = {};
Object.values(TOUR).flat().forEach(([n, img, price, s5, cnt]) => { RATE[n] = [img, s5, cnt]; PRICE19[n] = price; });
const in19 = (S, n) => trip(S).days.findIndex(l => l.some(s => nameOf(s) === n));
const len19 = n => TINFO[n].len ? long(TINFO[n].len) : 'Chưa có thời lượng';
STATE.tour = () => ({ n: '', sheet: false });
SCREEN.tours = S => {
  const c = city18(S);
  return `<div class="l19"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Tour quanh ${c}</h1></header><div class="scroll" data-k="l19">${(TOUR[c] || []).map(([n, p, v, s5, cnt]) => { const d = in19(S, n); return `<article class="c19"><button type="button" ${a('tour19', n)}><i ${IMG(p)}></i><b>${n}</b><span>${star(s5, cnt)}<em>${I('clock')}${len19(n)}</em></span><strong>${money(v)}<small> mỗi khách</small></strong></button>${d < 0 ? ib('plus', `Thêm ${n} vào lịch`, a('hot63', n, p, 7)) : `<u>${I('check')}Ngày ${d + 1}</u>`}</article>`; }).join('')}</div></div>`;
};
SCREEN.tour = S => {
  const { n } = S.tour, t = TINFO[n], r = RATE[n], d = in19(S, n);
  return `<div class="t19"><div class="scroll" data-k="t${n}"><div class="ph19"><div class="pics" data-k="p${n}">${t.pics.map((p, i) => `<button type="button" tabindex="-1" aria-label="Ảnh ${i + 1} trên ${t.pics.length}" ${IMG(p)}></button>`).join('')}</div><div class="dots" aria-hidden="true">${t.pics.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>
<section class="bd19">${d < 0 ? '' : `<p class="in19">${I('check')}Đã có trong ngày ${d + 1}</p>`}<h1>${n}</h1>${star(r[1], `${r[2]} đánh giá`)}
<div class="ch19"><span>${I('clock')}${len19(n)}</span><span>${I('map-pin')}${city18(S)}</span></div>
<h2>Điểm nổi bật</h2><ul>${t.hi.map(x => `<li>${I('check-circle')}${x}</li>`).join('')}</ul>
<h2>Mô tả</h2><p>${t.txt}</p>
<h2>Giá gồm những gì?</h2><dl><dt>Đã gồm</dt><dd>${t.has}</dd><dt>Chưa gồm</dt><dd>${t.not}</dd></dl>
${t.web ? `<button type="button" class="lk57" ${a('web57')}><span><b>Xem trên trang nhà cung cấp</b>Ứng dụng không đặt chỗ hay thanh toán.</span>${I('caret-right')}</button>` : ''}</section></div>
${ib('arrow-left', 'Quay lại', a('back19'), 'bk19')}
<footer><span><b>${money(PRICE19[n])}</b>Ước tính mỗi khách</span>${d < 0 ? `<button type="button" class="btn primary" ${a('hot63', n, t.pics[0], 7)}>Thêm vào lịch</button>` : `<button type="button" class="btn tonal" ${a('day19', d)}>Xem trong lịch</button>`}</footer></div>`;
};
SCREEN.tour.scroll = (app, e) => {
  if (e.matches('.pics')) e.parentNode.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === Math.round(e.scrollLeft / e.clientWidth)));
  if (e.matches('.scroll')) app.el.querySelector('.t19').classList.toggle('past', e.scrollTop > 250);
};
SCREEN.tour.after = app => app.el.querySelectorAll('.t19 .scroll,.t19 .pics').forEach(e => SCREEN.tour.scroll(app, e));
Object.assign(ACT, {
  /* Mở từ tấm Thêm vào lịch thì quay lại mở đúng tấm đó, còn nguyên chữ đang tìm */
  tour19(app, n) { app.S.tour = { n, sheet: app.over?.n === 'add18' }; app.close(); app.stack.push({ n: 'tour' }); app.draw(); },
  back19(app) { ACT.back(app); if (app.S.tour.sheet) app.open('add18'); },
  day19(app, d) { while (app.stack.length > 1 && !['itinerary', 'detail'].includes(app.top().n)) app.stack.pop(); app.S.day = d; app.draw(); },
});
const one19 = f => app => { kept63(app); ACT.go(app, 'tours', 'Tour'); tap(app, '.c19 button'); f?.(app); };
MAN.push(['19', 'Tour', 'home', [
  ['', 'Tour quanh điểm đến', app => { kept63(app); tap(app, '[data-a*=tours]'); }],
  ['b', 'Một tour', one19()],
  ['c', 'Đọc tiếp, tới trang nhà cung cấp', one19(app => { const e = app.el.querySelector('.t19 .scroll'); e.scrollTop = 900; SCREEN.tour.scroll(app, e); })],
  ['d', 'Thêm vào lịch', one19(app => tap(app, '.t19 .primary'))],
  ['e', 'Đã có trong lịch', one19(app => { tap(app, '.t19 .primary'); tap(app, '[data-a*=save63]'); app.clear(); })],
]]);
