/* RD-71 Đăng ký, đăng nhập. OnDetour không có ảnh các màn này; bố cục và câu chữ theo page spec auth-welcome, auth-register, auth-login, auth-google-consent */
/* acc: các tài khoản có trong bản mẫu; ok false là email chưa xác minh. Mật khẩu của tài khoản có sẵn: dulich2026 */
STATE.au = () => ({ mail: MAIL39, ok: null, g: false, bad: 0, exp: false, gm: '', msg: '', f: { e: '', p: '', ck: false, show: false }, er: {}, acc: [{ m: MAIL39, p: 'dulich2026', ok: true, old: true }] });
const GG71 = [[MAIL39, 'Hoài An'], ['an.nguyen@example.com', 'Nguyễn An']];
const MAIL71 = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fd71 = (S, k, t, type, more = '', hint = '') => {
  const { f, er } = S.au, e = er[k];
  return `<label><small>${t}</small><span>${I(k === 'e' ? 'envelope-simple' : 'lock-simple')}<input class="i71" data-f="${k}" type="${type}" value="${esc(f[k])}" aria-invalid="${!!e}" ${e || hint ? `aria-describedby="e71${k}"` : ''} ${k === 'e' ? 'autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false"' : 'autocomplete="current-password"'}>${more}</span></label>${e ? `<p class="bad" id="e71${k}">${e}</p>` : hint ? `<p id="e71${k}">${hint}</p>` : ''}`;
};
const pw71 = (S, hint) => fd71(S, 'p', 'Mật khẩu', S.au.f.show ? 'text' : 'password', ib(S.au.f.show ? 'eye-slash' : 'eye', S.au.f.show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu', a('eye71')), hint);
const ck71 = S => `<div class="ck71"><button type="button" role="checkbox" aria-checked="${S.au.f.ck}" aria-label="Xác nhận đủ 18 tuổi và đồng ý điều khoản" aria-invalid="${!!S.au.er.ck}" ${a('ck71')}><u>${S.au.f.ck ? I('check', 1) : ''}</u></button><p>Tôi xác nhận đã đủ 18 tuổi và đồng ý với <button type="button" class="lk71" ${a('go', 'terms', 'Điều khoản sử dụng')}>Điều khoản sử dụng</button> và việc xử lý dữ liệu cá nhân theo <button type="button" class="lk71" ${a('go', 'policy', 'Chính sách quyền riêng tư')}>Chính sách quyền riêng tư</button>.</p></div>${S.au.er.ck ? '<p class="bad ce71" role="alert">Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản.</p>' : ''}`;
/* Chữ G bốn màu theo hướng dẫn thương hiệu của Google */
const G71 = '<svg class="g71" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9H4.4v5.7A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.7 28.2a13 13 0 0 1 0-8.4v-5.7H4.4a22 22 0 0 0 0 19.8z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.4 14.1l7.3 5.7c1.7-5.1 6.6-9 12.3-9z"/></svg>';
const gbtn71 = `<button type="button" class="btn block gg71" ${a('gg71')}>${G71}Tiếp tục với Google</button>`;
/* Đầu trang là trời sáng có đường đi chấm và La Cà; nút nằm ngay dưới ô nhập, dòng chuyển sang đăng ký hoặc đăng nhập nằm ở đáy */
const SUB71 = { 'Đăng nhập': 'Chào mừng bạn quay lại.', 'Đăng ký': 'Tạo tài khoản để lưu lịch trình của bạn.' };
const page71 = (h, body, foot, back = 1) => `<div class="c64 a71"><header>${back ? ib(back === 'x' ? 'x' : 'arrow-left', back === 'x' ? 'Đóng' : 'Quay lại', a('back71')) : ''}</header><div class="scroll" data-k="a71"><div class="hi71"><svg class="way" viewBox="0 0 360 200" aria-hidden="true"><path d="M-10 26C70 -4 140 58 210 36S300 -4 372 12"/></svg><div><h1>${h}</h1>${SUB71[h] ? `<p>${SUB71[h]}</p>` : ''}</div>${mascot(h === 'Đăng nhập' ? 'happy' : 'hi', 'still')}</div><div class="fm36 f71">${body}</div><div class="go71">${foot}</div></div></div>`;
const swap71 = (t, n, w) => `<p class="sw71">${t} <button type="button" ${a('to71', n)}>${w}</button></p>`;

SCREEN.welcome = () => `<div class="c64 w71"><div class="hr71" ${IMG('hoian')}><span>${mascot('hi', 'still')}</span></div><div class="bd71"><h1>Lập lịch trình du lịch trong nước với AI.</h1>${gbtn71}<button type="button" class="btn primary block" ${a('to71', 'signup')}>Đăng ký bằng email</button>${swap71('Đã có tài khoản?', 'login', 'Đăng nhập')}</div><footer><button type="button" ${a('go', 'policy', 'Chính sách quyền riêng tư')}>Chính sách quyền riêng tư</button></footer></div>`;
SCREEN.signup = S => page71('Đăng ký', `${fd71(S, 'e', 'Email', 'email')}${pw71(S, 'Tối thiểu 8 ký tự.')}${ck71(S)}`, `<button type="button" class="btn primary block" ${a('make71')}>Tạo tài khoản</button>${swap71('Đã có tài khoản?', 'login', 'Đăng nhập')}`);
SCREEN.login = S => page71('Đăng nhập', `${S.au.exp ? `<section class="vf39 ex71">${I('clock', 1)}<p>Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</p></section>` : ''}${fd71(S, 'e', 'Email', 'email')}${pw71(S)}<div class="fg71"><button type="button" ${a('go', 'forgot', 'Quên mật khẩu')}>Quên mật khẩu?</button></div>`,
  `<button type="button" class="btn primary block" ${a('in71')}>Đăng nhập</button>${S.au.msg ? `<p class="er71" role="alert">${I('warning-circle', 1)}<span>${S.au.msg}</span></p>` : ''}<p class="or71"><span>hoặc</span></p>${gbtn71}${swap71('Chưa có tài khoản?', 'signup', 'Đăng ký')}`, !S.au.exp);
SCREEN.gconsent = S => page71('Hoàn tất đăng ký', `<p class="gm71">Bạn đang đăng ký bằng tài khoản Google <b>${S.au.gm}</b>.</p>${ck71(S)}`, `<button type="button" class="btn primary block" ${a('gc71')}>Tạo tài khoản</button><button type="button" class="btn text block" ${a('back71')}>Huỷ</button>`, 'x');
OVER.gg71 = () => sheet63('Chọn tài khoản Google', '', `<div class="to09">${GG71.map(([m, n]) => `<button type="button" ${a('pick71', m)}>${face36(n)}<span><b>${n}</b>${m}</span></button>`).join('')}</div>`, 's13');
SCREEN.signup.input = SCREEN.login.input = (app, e) => {
  if (!e.matches('.i71')) return; const { au } = app.S, k = e.dataset.f; au.f[k] = e.value;
  if (au.er[k]) { au.er[k] = ''; e.setAttribute('aria-invalid', 'false'); const p = app.el.querySelector(`#e71${k}.bad`); if (p) k === 'p' && app.top().n === 'signup' ? (p.className = '', p.textContent = 'Tối thiểu 8 ký tự.') : p.remove(); }
};

/* Mở phiên cho một tài khoản. Tài khoản khác lúc trước thì dữ liệu cũng khác */
const enter71 = (app, ac, patch = {}) => {
  const { S } = app, same = ac.m === S.au.mail, { acc, exp } = S.au;
  if (!same) { for (const k in S) delete S[k]; for (const k in STATE) S[k] = STATE[k](); S.home.mine = !!ac.old; S.au.acc = acc; }
  Object.assign(S.au, { mail: ac.m, ok: ac.ok, g: !!ac.g, bad: 0, exp: false, msg: '', f: STATE.au().f, er: {} }, patch);
  app.close(); if (exp && same) { ACT.back(app); return; } app.stack = [{ n: 'home' }]; app.draw();
};
const check71 = (S, mail) => {
  const { f } = S.au, er = {}, e = f.e.trim();
  if (mail) er.e = !e ? 'Nhập email.' : !MAIL71.test(e) ? 'Email không đúng định dạng.' : S.au.acc.some(x => x.m === e) ? 'Email này đã có tài khoản. Hãy đăng nhập hoặc dùng "Quên mật khẩu".' : '';
  if (mail) er.p = !f.p ? 'Nhập mật khẩu.' : f.p.length < 8 ? 'Mật khẩu cần tối thiểu 8 ký tự.' : '';
  er.ck = !f.ck; S.au.er = er; return !Object.values(er).some(Boolean);
};
const bad71 = app => { app.draw(); if (!app.quiet) app.el.querySelector('[aria-invalid=true]')?.focus(); };
DO39.add('make71').add('in71').add('gg71').add('gc71');
Object.assign(ACT, {
  to71(app, n) { const { au } = app.S; Object.assign(au, { er: {}, msg: '' }); au.f.p = ''; au.f.show = false; if (app.top().n === 'welcome') ACT.go(app, n, ''); else { app.top().n = n; app.draw(); } },
  back71(app) { const { au } = app.S; Object.assign(au, { er: {}, msg: '', f: { ...STATE.au().f, e: au.f.e } }); if (app.stack.length > 1) return ACT.back(app); app.stack = [{ n: 'welcome' }]; app.draw(); },
  eye71(app) { const { f } = app.S.au; f.show = !f.show; app.draw(); app.el.querySelector('.i71[data-f=p]').focus({ preventScroll: true }); },
  ck71(app) { const { au } = app.S; au.f.ck = !au.f.ck; au.er.ck = false; app.draw(); },
  make71(app) {
    const { S } = app, e = S.au.f.e.trim(); if (!check71(S, 1)) return bad71(app);
    const ac = { m: e, p: S.au.f.p, ok: false }; S.au.acc.push(ac); enter71(app, ac); app.toast(`Đã gửi email xác minh tới ${e}`);
  },
  in71(app) {
    const { au } = app.S, { e, p } = au.f, er = { e: e.trim() ? '' : 'Nhập email.', p: p ? '' : 'Nhập mật khẩu.' };
    au.msg = ''; au.er = er; if (er.e || er.p) return bad71(app);
    if (au.bad >= 5) { au.msg = 'Bạn đã nhập sai mật khẩu 5 lần. Đăng nhập bằng mật khẩu tạm khoá 15 phút. Vui lòng thử lại sau.'; return app.draw(); }
    const ac = au.acc.find(x => x.m === e.trim() && x.p === p);
    if (ac) return enter71(app, ac);
    au.bad++; au.msg = au.bad >= 5 ? 'Bạn đã nhập sai mật khẩu 5 lần. Đăng nhập bằng mật khẩu tạm khoá 15 phút. Vui lòng thử lại sau.' : 'Email hoặc mật khẩu không đúng.'; app.draw();
  },
  gg71(app) { app.open('gg71'); },
  /* Huỷ ở bước Google thì chỉ đóng, không báo lỗi */
  pick71(app, m) {
    const { au } = app.S, ac = au.acc.find(x => x.m === m); app.close();
    if (!ac) { au.gm = m; au.f.ck = false; au.er = {}; return ACT.go(app, 'gconsent', ''); }
    if (ac.ok === false) { Object.assign(au, { er: {}, msg: '', f: { ...STATE.au().f, e: m } }); if (app.top().n !== 'login') ACT.to71(app, 'login'); else app.draw(); return app.toast('Email này đã đăng ký bằng mật khẩu nhưng chưa xác minh. Hãy đăng nhập bằng email và mật khẩu trước.'); }
    enter71(app, ac, { g: true });
  },
  gc71(app) { const { S } = app; if (!check71(S)) return bad71(app); const ac = { m: S.au.gm, ok: true, g: true }; S.au.acc.push(ac); enter71(app, ac); },
});
const fill71 = (e, p) => app => { Object.assign(app.S.au.f, { e, p }); app.draw(); };
MAN.push(['71', 'Đăng ký, đăng nhập', 'welcome', [
  ['', 'Màn chào', null],
  ['b', 'Đăng ký bằng email', app => ACT.to71(app, 'signup')],
  ['c', 'Thiếu thông tin', app => { ACT.to71(app, 'signup'); fill71('hoaian@', '1234')(app); ACT.make71(app); }],
  ['d', 'Đăng nhập', app => { ACT.to71(app, 'login'); fill71(MAIL39, '')(app); }],
  ['e', 'Sai mật khẩu 5 lần', app => { ACT.to71(app, 'login'); for (let i = 0; i < 5; i++) { fill71(MAIL39, 'matkhau123')(app); ACT.in71(app); } }],
  ['f', 'Phiên đăng nhập hết hạn', app => { app.stack = [{ n: 'home' }, { n: 'trips' }]; app.S.au.exp = true; app.S.au.f.e = MAIL39; ACT.go(app, 'login', ''); }],
  ['g', 'Chọn tài khoản Google', app => ACT.gg71(app)],
  ['h', 'Hoàn tất đăng ký bằng Google', app => ACT.pick71(app, 'an.nguyen@example.com')],
]]);
