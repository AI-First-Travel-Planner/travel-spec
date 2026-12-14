/* RD-54 Quét hoá đơn: chụp hoặc chọn ảnh, đọc rồi điền vào biểu mẫu chi tiêu. Chỉ điền ô còn trống, không tự lưu. Hoá đơn minh hoạ: { n: nơi bán, at: ngày, l: các dòng, v: tổng (null là không đọc được), g: nhóm, t: mô tả } */
const BILL54 = [
  { n: 'HẢI SẢN CÔ BA', at: new Date(2026, 11, 12), l: [['Nghêu hấp sả', 85000], ['Mực nướng', 160000], ['Cơm chiên', 70000], ['Nước suối', 30000]], v: 345000, g: 0, t: 'Hải sản Cô Ba' },
  { n: 'TAXI SÔNG HÀN', at: new Date(2026, 11, 13), l: [['Cước 6,1 km', 92000]], v: 92000, g: 1, t: 'Taxi Sông Hàn' },
  { n: 'QUÀ CHỢ HÀN', at: new Date(2026, 11, 13), l: [['Bánh dừa nướng', null], ['Rong biển', null]], v: null, g: 4, t: 'Quà chợ Hàn' },
];
/* Ảnh trong máy: số là hoá đơn, chữ là ảnh thường. Khoản chi giữ img là vị trí trong bảng này cộng 1 */
const SHOT54 = [0, 1, 2, 'miquang', 'danang'];
const paper54 = b => { const c = v => v == null ? '<u></u>' : v.toLocaleString('vi-VN'); return `<span class="rc54"><b>${b.n}</b><small>${dm(b.at)}/2026</small>${b.l.map(([n, v]) => `<span>${n}<i>${c(v)}</i></span>`).join('')}<strong>TỔNG<i>${c(b.v)}</i></strong></span>`; };
const pic54 = (img, c = '') => { const s = SHOT54[img - 1]; return typeof s === 'string' ? `<span class="pt54 ${c}" ${IMG(s)}></span>` : `<span class="pt54 ${c}">${paper54(BILL54[s])}</span>`; };
OVER.pick54 = () => sheet63('Chọn ảnh hoá đơn', '', `<div class="gl54" data-k="gl54"><button type="button" class="cm54" aria-label="Chụp ảnh" ${a('cam54')}>${I('camera')}</button>${SHOT54.map((_, k) => `<button type="button" aria-label="Ảnh ${k + 1}" ${a('got54', k + 1)}>${pic54(k + 1)}</button>`).join('')}</div>`);
OVER.see54 = S => sheet63('Ảnh hoá đơn', '', pic54(S.p22.x.img, 'big54'));

SCREEN.cam54 = () => `<div class="vf54"><header>${ib('x', 'Đóng', a('back'))}</header><div class="fr54">${paper54(BILL54[0])}<i></i><i></i><i></i><i></i></div><p>Đặt trọn hoá đơn vào khung</p><footer>${ib('images', 'Chọn ảnh từ máy', a('roll54'))}<button type="button" class="sh54" aria-label="Chụp" ${a('got54', 1)}></button><span></span></footer></div>`;
SCREEN.read54 = S => {
  const { img, no } = S.s54;
  return `<div class="vf54 rd54"><header>${ib('x', 'Đóng', a('back'))}</header><div class="fr54">${pic54(img, 'big54')}${no ? '' : '<em aria-hidden="true"></em>'}</div><div class="st54" role="status"><b>${no ? 'Không thấy hoá đơn trong ảnh' : 'Đang đọc hoá đơn'}</b>${no ? `<button type="button" class="btn primary block" ${a('roll54')}>Chọn ảnh khác</button><button type="button" class="btn text block" ${a('back')}>Tự nhập</button>` : `<button type="button" class="btn text block" ${a('back')}>Huỷ</button>`}</div></div>`;
};
SCREEN.cam54.after = SCREEN.read54.after = app => app.el.classList.add('blue');

/* Kết quả nằm trên đầu biểu mẫu. Số người dùng đã gõ thì giữ, chỉ báo số trên hoá đơn */
const note54 = S => {
  const { x, scan: p } = S.p22;
  if (!p) return '';
  const alt = p.v && x.v !== p.v, ask = !p.v && !x.v;
  return `<div class="ok54" role="status">${I(ask ? 'warning-circle' : 'sparkle', 1)}<span><b>${ask ? 'Chưa đọc được số tiền' : alt ? `Hoá đơn ghi ${money(p.v)}` : 'Đã điền từ hoá đơn'}</b>${ask ? 'Bạn nhập giúp nhé.' : alt ? 'Số bạn nhập đang được giữ.' : 'Kiểm tra lại trước khi lưu.'}</span>${alt ? `<button type="button" class="btn tonal" ${a('use54')}>Dùng số này</button>` : ''}</div>`;
};
const fill54 = (S, img) => {
  const { p22 } = S, { x, scan = {} } = p22, b = BILL54[SHOT54[img - 1]], d = Math.round((b.at - (job(S).at || D63)) / 864e5), was = scan.d ?? JSON.parse(p22.was).d;
  /* Ô trống, hoặc ô do lần quét trước điền mà chưa ai sửa */
  if (!x.v || x.v === scan.v) x.v = b.v || 0;
  if (!x.n || x.n === scan.n) x.n = b.t;
  if (x.g == null || x.g === scan.g) x.g = b.g;
  if (x.d === was && d < trip(S).days.length) x.d = Math.max(d, -1);
  x.img = img;
  p22.scan = { v: b.v, n: b.t, g: b.g, d: x.d };
};
Object.assign(ACT, {
  /* Từ lịch trình thì mở biểu mẫu trước, đóng bảng chọn vẫn còn biểu mẫu để tự nhập */
  scan54(app) { if (app.top().n !== 'pay') ACT.pay22(app); app.S.s54 = { read: 1 }; app.open('pick54'); },
  ask22(app) { app.S.s54 = { read: 0 }; app.open('pick54'); },
  cam54(app) { app.close(); app.stack.push({ n: 'cam54' }); app.draw(); },
  roll54(app) { app.open('pick54'); },
  see54(app) { app.open('see54'); },
  use54(app) { const { x, scan } = app.S.p22; x.v = scan.v; app.draw(); },
  got54(app, img) {
    const { S } = app, s = S.s54;
    app.close();
    while (app.top().n !== 'pay') app.stack.pop();
    if (!s.read) { S.p22.x.img = img; return app.draw(); }
    const run = s.run = {};
    Object.assign(s, { img, no: false });
    app.stack.push({ n: 'read54' }); app.draw();
    if (!app.quiet) setTimeout(() => { if (S.s54 === s && s.run === run && app.top().n === 'read54') ACT.done54(app); }, 2200);
  },
  done54(app) {
    const { S } = app, { s54 } = S;
    if (typeof SHOT54[s54.img - 1] === 'string') { s54.no = true; return app.draw(); }
    fill54(S, s54.img); app.stack.pop(); app.draw();
    if (!S.p22.x.v && !app.quiet) app.el.querySelector('.v22').focus();
  },
});
const scan54f = (img, f) => app => { on22()(app); ACT.pay22(app); f?.(app); ACT.scan54(app); if (img) { ACT.got54(app, img); ACT.done54(app); } };
MAN.push(['54', 'Quét hoá đơn', 'home', [
  ['', 'Chụp hoặc chọn ảnh', scan54f()],
  ['b', 'Chụp hoá đơn', app => { scan54f()(app); ACT.cam54(app); }],
  ['c', 'Đang đọc', app => { scan54f()(app); ACT.got54(app, 1); }],
  ['d', 'Đã điền, chờ kiểm tra', scan54f(1)],
  ['e', 'Chưa đọc được số tiền', scan54f(3)],
  ['f', 'Số đã gõ khác số trên hoá đơn', scan54f(1, app => type22(app, '.v22', '300000'))],
  ['g', 'Ảnh không có hoá đơn', scan54f(4)],
]]);
