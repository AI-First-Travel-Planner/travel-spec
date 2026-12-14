/* Component dùng chung cho trang design system và các màn mockup. Nạp sau icons.js, mascot.js, calendar.js, top.js. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const FILL = new Set(['error', 'warning', 'info', 'star']), BOLD = new Set(['check', 'back', 'close', 'add', 'remove', 'more']);
/* Icon thao tác chỉ dùng nét, bản hai màu thành ô vàng khó đọc */
const LINE = new Set([...BOLD, 'arrowUp', 'arrowDown', 'arrowRight', 'refresh', 'openInNew', 'copy']);
const I = (n, c = '') => icon(n, FILL.has(n) ? 'f' : BOLD.has(n) || c === 's' ? 'b' : 'r', c), DUO = n => icon(n, 'd', 'duo');
const HATD = 'M54 20C62 35 74 44 87 49C90 50.500 89 54 86 54H22C19 54 18 50.500 21 49C34 44 46 35 54 20Z';
const HAT = `<svg class="hat" viewBox="17 18 74 38" aria-hidden="true"><path d="${HATD}"/></svg>`;
const ph = n => `background-image:url(../photos/${n}.jpg)`;
const est = '<span class="est">ước tính</span>';
const aimark = (t = 'AI đề xuất') => `<span class="aimark"><i>${HAT}</i>${t}</span>`;
const chosen = `<span class="aimark">${I('check')}Bạn đã chọn</span>`;
const btn = (t, v = 'primary', o = '') => `<button type="button" class="btn ${v}" ${o}>${t}</button>`;

/* ---------- Component ---------- */
const NI = [['Trang chủ', 'home'], ['Khám phá', 'explore'], 0, ['Hành trình', 'luggage'], ['Tài khoản', 'person']];
const nav = (k = 0) => `<nav class="bottomnav" style="--i:${k}" aria-label="Điều hướng chính"><span class="bg" aria-hidden="true"><i></i><span><svg viewBox="0 0 120 60"><path d="M0 0H11.16A12 12 0 0 1 23.12 11.02A37 37 0 0 0 96.88 11.02A12 12 0 0 1 108.84 0H120V60H0Z"/></svg><i></i></span><i></i></span><span class="ind"></span>${NI.map((x, i) => x ? `<button type="button" ${i === k ? 'aria-current="page"' : ''}>${navIcon(x[1])}${x[0]}</button>` : `<button type="button" class="ai" aria-label="Tạo với AI"><span class="aidisc">${mascot('hi', 'inv still')}</span></button>`).join('')}</nav>`;
/* Ba kiểu AppBar: appbar cho màn con, TOP.head cho màn cấp đầu (top.js), photobar cho màn của một chuyến đi */
const ttl = (t, s = '') => `<div class="ttl"><b>${t}</b>${s && `<small>${s}</small>`}</div>`;
const backBtn = `<button type="button" class="iconbtn" aria-label="Quay lại">${I('back')}</button>`, moreBtn = `<button type="button" class="iconbtn" aria-label="Thêm thao tác">${I('more')}</button>`;
const appbar = (t, sub = '', right = '') => `<div class="appbar" data-at="4">${backBtn}${ttl(t, sub)}${right}</div>`;
const TOP = topScreens('../photos/');
const photobar = (p, t, s, right = '') => `<div class="appbar photo" data-at="130">${backBtn}<div class="ttl" aria-hidden="true"><b>${t}</b></div>${right}</div><div class="photohead" style="${ph(p)}"><div><h3>${t}</h3><p>${s}</p></div></div>`;
document.addEventListener('scroll', e => {
  const b = e.target.querySelector(':scope > .appbar'); if (!b) return;
  const on = e.target.scrollTop > +b.dataset.at; b.classList.toggle('on', on);
  if (b.matches('.photo')) e.target.parentNode.querySelector(':scope > .sbar')?.classList.toggle('w', !on);
}, true);
const st = { draft: ['', 'edit', 'Nháp'], planned: ['planned', 'check', 'Đã có lịch'], going: ['going', 'pin', 'Đang đi'], past: ['', 'schedule', 'Đã qua'], gen: ['planned', 'refresh', 'Đang tạo'], fail: ['fail', 'error', 'Tạo chưa thành công'] };
const status = k => `<span class="status ${st[k][0]}">${I(st[k][1])}${st[k][2]}</span>`;
const act = (n, a, b, name, desc, thumb, extra = '', ai = '') => `<div class="act ${ai}"><div class="tm">${a}<small>${b}</small></div><div class="ln"><b>${n}</b></div><div class="bx"><div><h4 class="t-title-md">${name}</h4><p class="t-body-sm sec">${desc}</p>${extra}</div>${thumb}</div></div>`;
const th = p => `<span class="thumb" style="${ph(p)}"></span>`, thi = i => `<span class="thumb">${DUO(i)}</span>`;
const leg = (i, t, ai = '') => `<div class="leg ${ai}"><span></span><span class="ln"></span><span>${I(i, 's')}${t}</span></div>`;
const warn = t => `<p class="warnline">${I('warning')}<span>${t}</span></p>`;
const dayList = (ai = '') => `<div class="day">${act(1, '08:30', '10:00', 'Hải đăng Vũng Tàu', 'Tham quan', thi('landscape'), warn('Chưa rõ giờ mở cửa, kiểm trước khi đi'), ai)}${leg('walk', '12 phút ' + est, ai)}${act(2, '10:30', '11:30', 'Tượng Chúa Kitô Vua', 'Tham quan', thi('landscape'), '', ai)}${leg('car', '9 phút, 2,1 km', ai)}${act(3, '15:30', '17:30', 'Công viên Bãi Trước', 'Tham quan, giá chưa xác định', thi('landscape'), '', ai)}</div><h4 class="t-title-md" style="margin:16px 0 8px">Ăn ở đâu trong ngày</h4><div class="place">${thi('restaurant')}<div><h4 class="t-title-md">Quán bánh khọt</h4><p class="t-body-sm sec">Dùng để tính chi phí</p></div></div>`;
const plan = (n, m, r, w, sel, over) => `<article class="${sel ? 'decided' : 'proposal'} plan ${over ? 'over' : ''}"><div class="row">${sel ? chosen : aimark()}<span class="t-body-sm sec">${n}</span></div>${TOP.strip(n)}<p class="t-money">${m} đ ${est}</p><div class="budget ${over ? 'over' : ''}" role="img" aria-label="${over ? 'Vượt ngân sách' : 'Dùng ' + w + '% ngân sách'}"><i style="width:${Math.min(w, 100)}%"></i></div>${over ? warn('Vượt ngân sách 350.000 đ') : ''}<p class="reason">${r}</p></article>`;
const less = '<br><span class="est">Ước tính chưa đủ</span> Chưa gồm: vé tham quan';
const P = [['Phương án 1', '3.960.000', 'Nơi ở: khách sạn gần Bãi Sau' + less, 79], ['Phương án 2', '2.850.000', 'Nơi ở: nhà nghỉ ở trung tâm' + less, 57], ['Phương án 3', '4.760.000', 'Nơi ở: khách sạn sát biển', 95]];
const msgs = `<div class="gap"><p class="msg me">Mình đi Vũng Tàu 3 ngày, hai người, khoảng 5 triệu.</p><div class="msg ai">${aimark('AI')}<p style="margin-top:8px">Mình cần thêm ngày đi. Bạn muốn đi ngày nào?</p></div><div class="chips"><button type="button" class="chip">Cuối tuần này</button><button type="button" class="chip">${I('calendar', 's')}Chọn ngày</button></div></div>`;
const composer = `<div class="composer"><div class="fbox"><textarea rows="1" aria-label="Nhập yêu cầu" placeholder="Bạn muốn đi đâu?"></textarea></div><button type="button" class="iconbtn" aria-label="Gửi">${I('send')}</button></div>`;
const ROUTE = 'M20 80C70 10 110 110 160 60S250 20 280 50';
const gen = `<div class="gen"><svg class="route" viewBox="0 0 300 110" aria-hidden="true"><path d="${ROUTE}" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="20" cy="80" r="7" fill="var(--color-primary)"/><circle cx="280" cy="50" r="7" fill="#fff" stroke="var(--color-primary)" stroke-width="3"/><g class="walk">${mascot('think', '', 'x="-27" y="-52" width="54" height="54"')}</g></svg><h3 class="t-title-lg">AI đang xếp lịch trình</h3><p class="t-body-sm sec">Thường xong trong 60 giây. Bạn có thể rời màn này, lịch vẫn được tạo tiếp.</p><div class="progress" role="progressbar" aria-label="Tiến độ" aria-valuenow="55" aria-valuemin="0" aria-valuemax="100"><i style="width:55%"></i></div></div>`;
const COST = [['hotel', 'Nơi ở', '1.600.000', '', 1, 40, 'Tính theo lựa chọn 1'], ['restaurant', 'Ăn uống', '1.500.000', '', 3, 38, 'Tính theo lựa chọn 1'], ['car', 'Di chuyển', '360.000', '', 4, 9], ['ticket', 'Vé tham quan', '100.000', '<span class="est">chưa đủ</span>', 5, 3], ['pin', 'Gửi xe', '40.000', '', 6, 1], ['wallet', 'Dự phòng', '360.000', '', 2, 9, '10% các khoản đã biết']];
const cost = `<div class="cost"><p class="t-body-sm sec">Chi phí cả chuyến</p><p class="t-money">3.960.000 đ ${est}</p><p class="t-body-sm sec">Còn lại 1.040.000 đ <span class="est">Ước tính chưa đủ</span></p><div class="stack" style="margin:8px 0" aria-hidden="true">${COST.map(r => `<i style="width:${r[5]}%;background:var(--color-map-day-${r[4]})"></i>`).join('')}</div>${COST.map(r => `<div class="r"><span style="color:var(--color-map-day-${r[4]})">${I(r[0], 's')}<span style="color:var(--color-text-primary)">${r[1]}${r[6] ? `<small class="sec" style="display:block">${r[6]}</small>` : ''}</span>${r[3]}</span><b>${r[2]} đ</b></div>`).join('')}<p class="t-body-sm" style="margin:8px 0 0">Chưa gồm: vé tham quan còn thiếu giá</p></div>`;
const map = h => `<div class="mapbox" style="height:${h}px"><svg class="m" viewBox="0 0 400 260" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Bản đồ mẫu: ba điểm đánh số, nối bằng đường tuyến"><path fill="#F7F9FB" d="M70 0C60 50 120 70 110 120S60 190 120 220S230 230 240 260H400V0Z"/><path fill="#DDF0E0" d="M130 110C160 80 200 110 190 150S130 170 130 110Z"/><g fill="none" stroke="#DCE4EC" stroke-width="7"><path d="M400 60C300 70 210 60 130 30M260 0C250 90 290 160 270 260M400 170C320 180 240 170 170 200"/></g><path fill="none" stroke="var(--color-map-day-1)" stroke-width="5" stroke-linecap="round" d="M138 34C170 50 200 62 262 62C254 100 270 130 274 176"/>${[[138, 34], [262, 62], [274, 176]].map((p, i) => `<g transform="translate(${p})"><circle r="15" fill="var(--color-map-day-1)" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${i + 1}</text></g>`).join('')}</svg></div>`;
const state = k => ({
  loading: `<div class="gap" style="padding:16px" role="img" aria-label="Đang tải"><div class="skel" style="height:110px;border-radius:20px"></div><div class="skel" style="width:70%"></div><div class="skel" style="width:45%"></div></div>`,
  empty: `<div class="state">${mascot('hi')}<h3 class="t-title-md">Bạn chưa có chuyến đi nào</h3>${btn('Tạo chuyến đi')}</div>`,
  error: `<div class="state">${mascot('oops')}<p>Đã có lỗi xảy ra. Vui lòng thử lại.</p><p class="src">Mã tham chiếu: {correlationId}</p>${btn('Thử lại', 'secondary')}</div>`,
  offline: `<div class="state">${mascot('sleep')}<p>Không có kết nối mạng. Kiểm tra kết nối rồi thử lại.</p>${btn('Thử lại', 'secondary')}</div>`
})[k];
const tf = (l, v, c, h, u, id) => `<div class="field ${c}"><label for="${id}">${l}</label><div class="fbox"><input id="${id}" value="${v}" ${c === 'disabled' ? 'disabled' : ''} ${c === 'error' ? 'aria-invalid="true"' : ''}>${u ? `<span class="unit">${u}</span>` : ''}</div>${h ? `<p class="help">${c === 'error' ? I('error', 's') : ''}${h}</p>` : ''}</div>`;
const dayTabs = `<div class="daytabs" data-tabs role="tablist" aria-label="Ngày">${['T6, 18/12', 'T7, 19/12', 'CN, 20/12'].map((x, i) => `<button type="button" role="tab" aria-selected="${!i}">Ngày ${i + 1}<small>${x}</small></button>`).join('')}</div>`;
const tabs = `<div class="tabs" data-tabs role="tablist" aria-label="Phần của lịch trình">${['Theo ngày', 'Bản đồ', 'Chi phí'].map((x, i) => `<button type="button" role="tab" aria-selected="${!i}">${x}</button>`).join('')}</div>`;

/* Bấm thử: thanh đáy, bước số, nhóm chọn, tab, chấm sao */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const bn = b.closest('.bottomnav'); if (bn) { const all = [...bn.querySelectorAll('button')], k = all.indexOf(b); bn.style.setProperty('--i', k); bn.querySelector('.ind').style.opacity = k === 2 ? 0 : 1; all.forEach(x => { x.classList.remove('go'); x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'page'); void b.offsetWidth; b.classList.add('go'); if (k === 2) replayMascot(b.querySelector('.mc')); }
  if (b.dataset.step) { const o = b.parentElement.querySelector('output'); o.textContent = Math.max(1, Math.min(20, +o.textContent + +b.dataset.step)); }
  if (b.closest('[data-toggle]')) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); const c = b.querySelector('svg'); if (on) b.insertAdjacentHTML('afterbegin', I('check', 's')); else if (c) c.remove(); }
  const rd = b.closest('[data-radio]'); if (rd) [...rd.children].forEach(x => x.setAttribute('aria-pressed', x === b));
  const tb = b.closest('[data-tabs]'); if (tb) [...tb.children].forEach(x => x.setAttribute('aria-selected', x === b));
  const sr = b.closest('[data-stars]'); if (sr) { const k = [...sr.children].indexOf(b); [...sr.children].forEach((x, i) => x.classList.toggle('on', i <= k)); }
});
