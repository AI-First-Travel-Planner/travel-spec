/* RD-04 Tìm: một ô tìm cho người, bài check-in, lịch trình chia sẻ, địa điểm, chỗ ở, tour và sự kiện. Bố cục theo OD-04 và OD-27; thêm tìm không dấu, gợi ý điểm đến và nhãn "chưa xác định" của travel-connect */
/* Sự kiện minh hoạ: tên, ảnh, thời gian (null là nguồn chưa có), nơi tổ chức, thành phố */
const EV04 = [
  ['Cầu Rồng phun lửa', 'danang', '21:00 thứ bảy và chủ nhật', 'Cầu Rồng', 'Đà Nẵng'],
  ['Đêm phố cổ thả đèn hoa đăng', 'hoianst', 'Tối 14 âm lịch hằng tháng', 'Phố cổ', 'Hội An'],
  ['Ngắm bình minh trên Hải đăng', 'haidang', '5:30 sáng cuối tuần', 'Hải đăng', 'Vũng Tàu'],
  ['Tuần lễ ẩm thực biển', 'banhkhot', null, 'Bãi Sau', 'Vũng Tàu'],
  ['Đêm nhạc bên sông Hương', 'hue', null, 'Đại Nội', 'Huế'],
  ['Không gian đèn lồng sông Hoài', 'hoian', '07/12/2026 – 20/02/2027', 'Chùa Cầu', 'Hội An'],
];
const TAB04 = ['Người dùng', 'Bài viết', 'Lịch trình', 'Địa điểm', 'Lưu trú', 'Tour', 'Sự kiện'];
const HINT04 = ['Đà Nẵng', 'Hội An', 'Vũng Tàu', 'Cà phê', 'Bánh khọt', 'Biển'];
STATE.f04 = () => ({ q: '', t: 0, old: ['da nang', 'Bánh khọt'], ev: new Set() });
const has04 = (q, ...x) => x.some(v => v && bare18(String(v)).includes(q));
/* Gom dữ liệu đã có ở các màn khác, mỗi loại một danh sách */
const all04 = S => {
  const q = bare18(S.f04.q); if (!q) return TAB04.map(() => []);
  const seen = new Set(), once = n => !seen.has(n) && seen.add(n);
  const ppl = [...new Set([...Object.keys(USERS13), ...PAL09.map(p => p[2])])];
  const spots = [HOT, NEAR, EATS].flatMap(x => Object.values(x).flat()).filter(x => once(x[0]));
  const site = Object.entries(SITE).flatMap(([c, l]) => l.map(x => [x[0], c])).filter(([n]) => once(n));
  const beds = [...Object.entries(LOCAL).flatMap(([c, l]) => l.bed.map(b => [...b, c])), ...ANY.bed.map(b => [...b, ''])];
  const tours = Object.entries(TOUR).flatMap(([c, l]) => l.map(x => [...x, c])).filter(x => once('tour ' + x[0]));
  return [
    ppl.filter(n => has04(q, n, USERS13[n], BIO08[n]?.[1])),
    POSTS.filter(p => p.place && has04(q, p.place, p.ad, p.txt, p.who[2])),
    Object.entries(SH10).filter(([, x]) => has04(q, x.title, x.q, x.who[2], ...x.day)),
    [...spots.filter(x => has04(q, x[0], x[5], ADDR[x[0]])), ...site.filter(([n, c]) => has04(q, n, c, ADDR[n])).map(([n, c]) => [n, null, null, null, null, ADDR[n] || c])],
    beds.filter(b => has04(q, b[0], b[2])),
    tours.filter(x => has04(q, x[0], x[5])),
    EV04.map((e, i) => [...e, i]).filter(e => has04(q, e[0], e[3], e[4])),
  ];
};
const n04 = n => n > 99 ? '99+' : n;
const star04 = (r, c) => r ? `<em><span class="star">${I('star', 1)}${r}${c ? ` (${c})` : ''}</span></em>` : '<em>Đánh giá: chưa xác định</em>';
/* Một dòng kết quả cho từng loại */
const row04 = (S, k, x) => {
  if (k === 0) { const fol = S.fol.has(x), bio = BIO08[x]; return `<div class="us04"><button type="button" ${a('go04', 0, x)}>${face36(x)}<span><b>${esc(x)}</b><small>@${USERS13[x] || bare18(x).replace(/\s/g, '')}${bio ? ` · ${bio[0]} theo dõi` : ''}</small></span></button><button type="button" class="btn ${fol ? 'tonal' : 'primary'}" aria-pressed="${fol}" ${a('fol10', x)}>${fol ? 'Đang theo dõi' : 'Theo dõi'}</button></div>`; }
  const id = k === 1 ? x.id : k === 6 ? x[5] : x[0];
  const r = (img, ic, b, ...l) => `<button type="button" class="rw18" ${a('go04', k, id)}><i ${img ? IMG(img) : ''}>${img ? '' : I(ic)}</i><span><b>${esc(b)}</b>${l.join('')}</span>${I('caret-right')}</button>`;
  if (k === 1) return r(x.ph, 'camera', x.place, `<small>${x.who[2]} · ${x.when}</small>`, star04(x.r, x.n));
  if (k === 2) { const t = x[1]; return r(t.pics[0], 'map-trifold', t.title, `<small>${t.day.length} ngày · ${t.who[2]}</small>`, `<em class="lv04">${I('heart', 1)}${t.l} · Dùng ${t.use || 0} lần</em>`); }
  if (k === 3) return r(x[1], 'map-pin', x[0], star04(x[2], x[3]), `<small>${esc(x[5] || 'Địa chỉ chưa xác định')}</small>`);
  if (k === 4) return r(null, 'bed', x[0], `<em><strong>${money(x[1] * 1000)}</strong> một đêm</em>`, `<small>${x[2] || 'Nơi chưa xác định'}</small>`);
  if (k === 5) return r(x[1], 'ticket', x[0], star04(x[3], x[4]), `<em><strong>${money(x[2])}</strong> một người</em>`);
  return r(x[1], 'calendar-blank', x[0], `<small>${x[2] || 'Thời gian chưa xác định'}</small>`, `<small>${x[3]}, ${x[4]}</small>`);
};
const ask04 = (h, l, act) => `<div class="hd04"><h3>${h}</h3>${act ? `<button type="button" class="btn text" ${a(act)}>Xoá hết</button>` : ''}</div><div class="opt">${l}</div>`;
/* Phần dưới ô tìm: chưa gõ thì gợi ý, gõ rồi thì thẻ và kết quả */
const body04 = S => {
  const { q, t, old } = S.f04;
  if (!q.trim()) return `<div class="scroll e04" data-k="e04">${old.length ? ask04('Tìm gần đây', old.map((x, i) => `<button type="button" class="chip" ${a('old04', i)}>${I('clock')}${esc(x)}</button>`).join(''), 'wipe04') : ''}
${ask04('Đi đâu, ăn gì?', HINT04.map(x => `<button type="button" class="chip" ${a('hint04', x)}>${esc(x)}</button>`).join(''))}
${old.length ? '' : `<div class="state">${mascot('hi', 'still')}<b>Tìm mọi thứ cho chuyến đi</b><p>Người để theo dõi, địa điểm, chỗ ở, tour, sự kiện, bài check-in và lịch trình được chia sẻ công khai. Gõ không dấu cũng được.</p></div>`}</div>`;
  const all = all04(S), tabs = [0, ...TAB04.map((_, i) => i + 1).filter(i => all[i - 1].length)];
  if (tabs.length < 2) return `<div class="scroll"><div class="state">${mascot('oops', 'still')}<b>Không thấy kết quả cho <span class="nw04">“${esc(q.trim())}”</span></b><p>Thử tên thành phố, tên quán hoặc tên người.</p><div class="opt">${HINT04.slice(0, 3).map(x => `<button type="button" class="chip" ${a('hint04', x)}>${x}</button>`).join('')}</div><button type="button" class="btn text" ${a('add42')}>${I('map-pin-plus')}Đóng góp địa điểm</button></div></div>`;
  const on = tabs.includes(t) ? t : 0;
  const bar = `<div class="tb04" role="tablist" data-k="tb04">${tabs.map(i => `<button type="button" role="tab" aria-selected="${i === on}" ${a('tab04', i)}>${i ? `${TAB04[i - 1]} · ${n04(all[i - 1].length)}` : 'Tất cả'}</button>`).join('')}</div>`;
  const list = on ? `<div class="ls04">${all[on - 1].map(x => row04(S, on - 1, x)).join('')}</div><p class="end04">Đã hiện hết kết quả</p>`
    : [3, 2, 1, 0, 4, 5, 6].filter(k => all[k].length).map(k => `<section class="gp04"><button type="button" class="hg04" ${a('tab04', k + 1)}><b>${TAB04[k]} · ${n04(all[k].length)}</b>${I('arrow-right')}</button><div class="ls04">${all[k].slice(0, 3).map(x => row04(S, k, x)).join('')}</div></section>`).join('');
  return `${bar}<div class="scroll r04" data-k="r04${on}">${list}</div>`;
};
SCREEN.find = S => `<div class="c64 f04"><header class="lk03">${ib('arrow-left', 'Quay lại', a('back'))}<label>${I('magnifying-glass')}<input class="q04" type="search" enterkeyhint="search" maxlength="60" aria-label="Tìm người, địa điểm, tour, sự kiện" placeholder="Tìm người, nơi, tour, sự kiện" value="${esc(S.f04.q)}"><button type="button" class="iconbtn" aria-label="Xoá chữ đang tìm" ${S.f04.q ? '' : 'hidden'} ${a('x04')}>${I('x')}</button></label></header><div class="bd04">${body04(S)}</div></div>`;
SCREEN.find.input = (app, e) => {
  if (!e.matches('.q04')) return;
  app.S.f04.q = e.value; app.S.f04.t = 0;
  app.el.querySelector('.f04 label .iconbtn').hidden = !e.value;
  app.el.querySelector('.bd04').innerHTML = body04(app.S);
};
const sel04 = app => { const b = app.el.querySelector('.tb04 [aria-selected=true]'); if (b) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2; };
SCREEN.find.after = app => { sel04(app); if (!app.quiet && !app.S.f04.q) app.el.querySelector('.q04')?.focus(); };
/* Mở một kết quả thì lưu lời tìm, như OnDetour giữ "da nang" ở Tìm gần đây */
const keep04 = S => { const q = S.f04.q.trim(); if (q) S.f04.old = [q, ...S.f04.old.filter(x => bare18(x) !== bare18(q))].slice(0, 6); };
Object.assign(ACT, {
  go04(app, k, v) {
    keep04(app.S); app.close();
    if (k === 6) return ACT.open25(app, v);
    if (k === 5 && !job(app.S)) { const c = Object.keys(TOUR).find(c => TOUR[c].some(x => x[0] === v)), ks = Object.keys(app.S.jobs), j = ks.find(i => where(app.S.jobs[i].q || '')?.[0] === c) ?? ks[0]; Object.assign(app.S, { job: j, cur63: !!app.S.jobs[j].cur }); }
    [() => ACT.user08(app, v), () => ACT.post09(app, v), () => ACT.see10(app, v), () => ACT.place06(app, v), () => ACT.place06(app, v), () => ACT.tour19(app, v)][k]();
  },
  tab04(app, i) { keep04(app.S); app.S.f04.t = i; app.el.querySelector('.bd04').innerHTML = body04(app.S); sel04(app); },
  x04(app) { app.S.f04.q = ''; app.draw(); if (!app.quiet) app.el.querySelector('.q04').focus(); },
  old04(app, i) { Object.assign(app.S.f04, { q: app.S.f04.old[i], t: 0 }); app.draw(); },
  hint04(app, x) { Object.assign(app.S.f04, { q: x, t: 0 }); app.draw(); },
  wipe04(app) { app.S.f04.old = []; app.draw(); },
});
/* Khung: mở từ nút Tìm ở Khám phá */
const on04 = (q, t = 0, f) => app => { Object.assign(app.S.f04, { q, t }); ACT.go(app, 'find', 'Tìm'); f?.(app); };
MAN.push(['04', 'Tìm', 'explore', [
  ['', 'Lần đầu tìm', app => { app.S.f04.old = []; on04('')(app); }],
  ['b', 'Có tìm gần đây', on04('')],
  ['c', 'Kết quả, tất cả', on04('da nang')],
  ['d', 'Người dùng', on04('da nang', 1)],
  ['e', 'Lịch trình', on04('da nang', 3)],
  ['f', 'Sự kiện', on04('vung tau', 7)],
  ['g', 'Xem sự kiện', on04('vung tau', 7, app => ACT.open25(app, 3))],
  ['h', 'Không thấy kết quả', on04('Phú Quốc')],
]]);
