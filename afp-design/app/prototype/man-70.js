/* RD-70 Hướng dẫn lần đầu. OnDetour không có ảnh màn này; ba trang và câu chữ theo page spec onboarding. Mở lại được từ Cài đặt như OnDetour */
STATE.ob = () => ({ seen: false, i: 0 });
/* Mỗi trang: ảnh, nơi chụp, nhãn, tiêu đề [phần thường, phần tô vàng], đoạn giải thích */
const OB70 = [
  ['sontra', 'Đà Nẵng', 'Lên kế hoạch', ['Tạo chuyến đi trong', 'vài bước'], 'Chọn điểm đến, ngày đi, ngày về và tổng ngân sách. Các thông tin khác có thể bỏ trống.'],
  ['hoianst', 'Hội An', 'So sánh', ['AI đề xuất tối đa', '3 phương án'], 'So sánh chi phí ước tính rồi chọn một phương án làm lịch trình. Bạn sửa được lịch trình bất cứ lúc nào.'],
  ['haidang', 'Vũng Tàu', 'Minh bạch', ['Thông tin thiếu được', 'ghi rõ'], 'Mọi số tiền là chi phí ước tính. Chỗ thiếu dữ liệu sẽ ghi "chưa xác định", "chưa gồm" hoặc nằm trong "Gợi ý chưa xếp giờ".'],
];
/* Phong cách hành trình: đường bay nét đứt qua 3 điểm đến, máy bay bay tới điểm của trang; ảnh mới mở ra theo vòng tròn từ đúng điểm đó; tiêu đề hiện từng chữ */
const R70 = 'M12 46 Q84 -4 156 30 T300 14', P70 = [[12, 46], [156, 30], [300, 14]];
const words70 = ([t, hi]) => { let d = 0; const w = (x, c) => x.split(' ').map(v => `<span class="w70${c}"><span style="--d:${d++}">${v}</span></span>`).join(' '); return `${w(t, '')} ${w(hi, ' hi')}`; };
const route70 = i => `<div class="rt70" aria-hidden="true"><svg viewBox="0 0 312 72"><path class="tk70" d="${R70}"/><path class="dn70" d="${R70}" pathLength="100" style="stroke-dashoffset:${100 - i * 50}"/>${P70.map(([x, y], k) => `<circle class="pn70${k <= i ? ' on' : ''}" cx="${x}" cy="${y}" r="6"/>`).join('')}</svg>${OB70.map(([, at], k) => `<b class="lb70${k <= i ? ' on' : ''}" style="left:${P70[k][0]}px;top:${P70[k][1] + 16}px">${at}</b>`).join('')}<span class="pf70" style="offset-path:path('${R70}');offset-distance:${i * 50}%">${I('airplane', 1)}</span></div>`;
const intro70 = S => `<div class="c64 ob70"><div class="ph70">${OB70.map(([ph], k) => `<div class="im70${k <= S.ob.i ? ' on' : ''}${k === S.ob.i ? ' cur' : ''}" style="--x:${24 + P70[k][0]}px;--y:${92 + P70[k][1]}px;${IMG(ph).slice(7, -1)}"></div>`).join('')}</div>${route70(S.ob.i)}<div class="pager pg70" data-k="pg70">${OB70.map(([, , k, h, p], i) => `<section class="scroll sc70${i === S.ob.i ? ' on' : ''}" aria-label="Trang ${i + 1} trên 3"><div class="tx70"><small>${k}</small><h1 aria-label="${h.join(' ')}">${words70(h)}</h1><p>${p}</p></div></section>`).join('')}</div>
<header><button type="button" class="btn sk70" ${a('skip70')}>Bỏ qua</button></header>
<footer class="nv70"><span class="ct70" role="img" aria-label="Trang ${S.ob.i + 1} trên 3"><b>0${S.ob.i + 1}</b> / 03</span><button type="button" class="btn primary nx70${S.ob.i > 1 ? ' go' : ''}" aria-label="${S.ob.i > 1 ? 'Bắt đầu' : 'Tiếp'}" ${a('next70')}><span>Bắt đầu</span>${I('arrow-right', 1)}</button></footer></div>`;
SCREEN.intro = SCREEN.guide = intro70;
/* Vuốt sang trang khác thì chỉ đổi chấm và chữ trên nút, không vẽ lại */
const at70 = (app, i) => { app.S.ob.i = i; const q = x => app.el.querySelector(x), all = (x, f) => app.el.querySelectorAll(x).forEach(f), b = q('.nx70'), c = q('.ct70');
  c.setAttribute('aria-label', `Trang ${i + 1} trên 3`); c.firstChild.textContent = `0${i + 1}`;
  all('.sc70', (x, k) => x.classList.toggle('on', k === i)); all('.im70', (x, k) => { x.classList.toggle('on', k <= i); x.classList.toggle('cur', k === i); });
  all('.pn70', (x, k) => x.classList.toggle('on', k <= i)); all('.lb70', (x, k) => x.classList.toggle('on', k <= i));
  q('.dn70').style.strokeDashoffset = 100 - i * 50; q('.pf70').style.offsetDistance = `${i * 50}%`;
  b.classList.toggle('go', i > 1); b.setAttribute('aria-label', i > 1 ? 'Bắt đầu' : 'Tiếp'); };
SCREEN.intro.scroll = SCREEN.guide.scroll = (app, e) => { if (!e.matches('.pg70')) return; const i = Math.round(e.scrollLeft / e.clientWidth); if (i !== app.S.ob.i) at70(app, i); };
SCREEN.intro.after = SCREEN.guide.after = app => { const e = app.el.querySelector('.pg70'); e.scrollLeft = app.S.ob.i * e.clientWidth; };
Object.assign(ACT, {
  next70(app) { const { ob } = app.S; if (ob.i >= 2) return ACT.skip70(app); const e = app.el.querySelector('.pg70'); at70(app, ob.i + 1); e.scrollTo({ left: ob.i * e.clientWidth, behavior: app.quiet || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  /* Đã xem hoặc bỏ qua thì không tự hiện lại. Mở từ Cài đặt thì quay về Cài đặt */
  skip70(app) { const { ob } = app.S; ob.seen = true; ob.i = 0; if (app.top().n === 'guide') return ACT.back(app); app.stack = [{ n: 'welcome' }]; app.draw(); },
});
MAN.push(['70', 'Hướng dẫn lần đầu', 'intro', [
  ['', 'Tạo chuyến đi', null],
  ['b', 'Ba phương án', app => ACT.next70(app)],
  ['c', 'Thông tin thiếu', app => { ACT.next70(app); ACT.next70(app); }],
  ['d', 'Xem lại từ Cài đặt', app => { app.stack = [{ n: 'home' }]; ACT.go(app, 'me'); ACT.go(app, 'settings', ''); ACT.go(app, 'guide', ''); }],
]]);
