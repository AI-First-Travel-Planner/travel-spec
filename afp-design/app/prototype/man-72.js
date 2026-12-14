/* RD-72 Xác minh email, đặt lại mật khẩu. Câu chữ theo page spec auth-verify-email, auth-forgot-password, web/email-verify, web/password-reset. Liên kết trong email mở trang web, nên bản mẫu có hộp thư và trang web giả để bấm hết luồng */
STATE.rs = () => ({ sent: false, msg: '', g: false, used: false, w: null });
const ok72 = S => !!(S.au.g || (S.au.ok ?? S.home.mine));
/* Dòng nhắc ở đầu danh sách chuyến đi và Cài đặt. Không đóng hẳn được, xác minh xong thì tự mất */
const vf72 = S => ok72(S) ? '' : `<section class="vf39"><p>Email của bạn chưa được xác minh. Chưa xác minh thì không đặt lại mật khẩu được.</p><button type="button" class="btn tonal" ${a('mail39')}>Gửi lại email</button></section>`;
const mailbtn72 = k => `<button type="button" class="btn text block" ${a('box72', k)}>${I('envelope-simple')}Mở ứng dụng email</button>`;
const sent72 = (h, p, btns) => `<div class="c64 v72"><div class="scroll"><div class="state"><i class="ic72">${I('paper-plane-tilt', 1)}</i><b>${h}</b><p>${p}</p></div></div><footer class="ft31">${btns}</footer></div>`;
SCREEN.verify = S => sent72('Kiểm tra hộp thư của bạn', `Chúng tôi đã gửi email xác minh tới <b>${esc(S.au.mail)}</b>. Bạn vẫn dùng đầy đủ ứng dụng trong lúc chưa xác minh.`, `<button type="button" class="btn primary block" ${a('next72')}>Tiếp tục</button><button type="button" class="btn text block" ${a('mail39')}>Gửi lại email xác minh</button>${mailbtn72('v')}`);
SCREEN.forgot = S => {
  const { rs, au } = S, e = au.f.e.trim();
  if (rs.sent) return sent72('Đã gửi liên kết', `Đã gửi liên kết đặt lại mật khẩu tới <b>${esc(e)}</b>. Mở email và làm theo hướng dẫn.`, `<button type="button" class="btn primary block" ${a('login72')}>Về đăng nhập</button><button type="button" class="btn text block" ${a('again72')}>Gửi lại</button>${mailbtn72('r')}`);
  return page71('Quên mật khẩu', `<p class="gm71">Nhập email đã đăng ký. Chúng tôi sẽ gửi liên kết đặt lại mật khẩu.</p>${fd71(S, 'e', 'Email', 'email')}${rs.msg ? `<p class="bad" role="alert">${rs.msg}</p>` : ''}${rs.g ? `<div class="go72">${gbtn71}</div>` : ''}`, `<button type="button" class="btn primary block" ${a('send72')}>Gửi liên kết</button>`);
};
SCREEN.forgot.input = (app, e) => { SCREEN.login.input(app, e); const { rs } = app.S; if (rs.msg) { rs.msg = ''; rs.g = false; app.el.querySelector('.f71 p.bad[role=alert]')?.remove(); app.el.querySelector('.go72')?.remove(); } };

/* Hộp thư giả: một email mới nhất */
OVER.box72 = (S, k) => { const v = k === 'v'; return sheet63('Hộp thư', '', `<article class="em72"><small>Lịch trình AI · 09:30</small><b>${v ? 'Xác minh email của bạn' : 'Đặt lại mật khẩu'}</b><p>${v ? 'Bấm nút bên dưới để xác minh email cho tài khoản của bạn.' : 'Bạn vừa yêu cầu đặt lại mật khẩu. Nếu không phải bạn, hãy bỏ qua email này.'}</p><button type="button" class="btn primary block" ${a('link72', k)}>${v ? 'Xác minh email' : 'Đặt mật khẩu mới'}</button></article>`, 's13'); };
/* Trang web mở từ email */
const hide72 = m => m.replace(/^(.{2})[^@]*/, (_, x) => x + '•••');
SCREEN.web72 = S => {
  const { w } = S.rs, path = w.k === 'v' ? 'xac-minh' : 'dat-lai-mat-khau', box = (ic, h, p) => `<div class="state">${I(ic, 1, 'ok72')}<b>${h}</b><p>${p}</p></div>`;
  const body = w.k === 'v' ? (w.st === 'ok' ? box('check-circle', 'Đã xác minh email', `Email ${esc(w.m)} đã được xác minh. Bạn có thể quay lại ứng dụng.`) : box('check-circle', 'Email đã được xác minh', 'Email này đã được xác minh trước đó.'))
    : w.st === 'bad' ? box('warning-circle', 'Liên kết không còn hiệu lực', 'Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được dùng. Mở ứng dụng, chọn "Quên mật khẩu?" để nhận liên kết mới.')
    : w.st === 'ok' ? box('check-circle', 'Đã đặt mật khẩu mới', 'Đã đặt mật khẩu mới. Mở ứng dụng và đăng nhập bằng mật khẩu mới.')
    : `<h1>Đặt mật khẩu mới</h1><p>Cho tài khoản ${esc(hide72(w.m))}.</p><div class="fm36 f71">${pw72(w, 'a', 'Mật khẩu mới', 'Tối thiểu 8 ký tự.')}${pw72(w, 'b', 'Nhập lại mật khẩu mới')}</div><button type="button" class="btn primary block" ${a('save72')}>Lưu mật khẩu mới</button>`;
  return `<div class="c64 w47 w72"><header>${ib('x', 'Đóng', a('back'))}<div><b>${w.k === 'v' ? 'Xác minh email' : 'Đặt mật khẩu mới'}</b><small>example.com/${path}</small></div></header><div class="scroll" data-k="w72">${body}</div></div>`;
};
const pw72 = (w, k, t, hint = '') => { const e = w.er[k]; return `<label><small>${t}</small><span><input class="i72" data-f="${k}" type="${w.show ? 'text' : 'password'}" autocomplete="new-password" value="${esc(w[k])}" aria-invalid="${!!e}" aria-describedby="e72${k}">${k === 'a' ? ib(w.show ? 'eye-slash' : 'eye', w.show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu', a('eye72')) : ''}</span></label>${e ? `<p class="bad" id="e72${k}">${e}</p>` : hint ? `<p id="e72${k}">${hint}</p>` : ''}`; };
SCREEN.web72.input = (app, e) => { if (!e.matches('.i72')) return; const { w } = app.S.rs, k = e.dataset.f; w[k] = e.value; if (w.er[k]) { w.er[k] = ''; e.setAttribute('aria-invalid', 'false'); const p = app.el.querySelector(`#e72${k}`); if (k === 'a') { p.className = ''; p.textContent = 'Tối thiểu 8 ký tự.'; } else p.remove(); } };

DO39.add('send72').add('again72');
Object.assign(ACT, {
  next72(app) { app.stack = [{ n: 'home' }]; app.draw(); },
  login72(app) { app.S.rs.sent = false; app.top().n = 'login'; app.draw(); },
  send72(app) {
    const { au, rs } = app.S, e = au.f.e.trim(), ac = au.acc.find(x => x.m === e);
    Object.assign(rs, { msg: '', g: false }); au.er = { e: !e ? 'Nhập email.' : !MAIL71.test(e) ? 'Email không đúng định dạng.' : '' };
    if (au.er.e) return bad71(app);
    if (!ac) rs.msg = 'Email này chưa có tài khoản.';
    else if (ac.g && !ac.p) { rs.msg = 'Tài khoản này đăng nhập bằng Google nên không có mật khẩu. Hãy chọn "Tiếp tục với Google".'; rs.g = true; }
    else if (!ac.ok) rs.msg = 'Email này chưa được xác minh nên chưa đặt lại mật khẩu được. Hãy mở email xác minh chúng tôi đã gửi khi bạn đăng ký.';
    else { rs.sent = true; rs.used = false; }
    app.draw();
  },
  again72(app) { app.S.rs.used = false; app.toast(`Đã gửi lại liên kết tới ${app.S.au.f.e.trim()}`); },
  box72(app, k) { app.open('box72', k); },
  link72(app, k) {
    const { au, rs } = app.S; app.close();
    if (k === 'v') { const ac = au.acc.find(x => x.m === au.mail), was = ac?.ok; if (ac) ac.ok = true; au.ok = true; rs.w = { k, m: au.mail, st: was ? 'old' : 'ok' }; }
    else rs.w = { k, m: au.f.e.trim(), st: rs.used ? 'bad' : '', a: '', b: '', er: {}, show: false };
    app.stack.push({ n: 'web72' }); app.draw();
  },
  eye72(app) { const { w } = app.S.rs; w.show = !w.show; app.draw(); },
  save72(app) {
    const { au, rs } = app.S, { w } = rs;
    w.er = { a: !w.a ? 'Nhập mật khẩu mới.' : w.a.length < 8 ? 'Mật khẩu cần tối thiểu 8 ký tự.' : '', b: !w.b ? 'Nhập lại mật khẩu mới.' : w.b !== w.a ? 'Hai mật khẩu chưa giống nhau.' : '' };
    if (w.er.a || w.er.b) { app.draw(); if (!app.quiet) app.el.querySelector('[aria-invalid=true]')?.focus(); return; }
    au.acc.find(x => x.m === w.m).p = w.a; Object.assign(au, { bad: 0, msg: '' }); rs.used = true; w.st = 'ok'; app.draw();
  },
});
/* Đăng ký xong thì sang màn kiểm tra hộp thư */
const make72 = ACT.make71;
ACT.make71 = app => { const n = app.S.au.acc.length; make72(app); if (app.S.au.acc.length > n) { app.clear(); app.stack = [{ n: 'verify' }]; app.draw(); } };
const fg72 = (e, f) => app => { ACT.to71(app, 'login'); app.S.au.f.e = e; ACT.go(app, 'forgot', ''); f?.(app); };
const new72 = app => { ACT.to71(app, 'signup'); Object.assign(app.S.au.f, { e: 'minh@example.com', p: '12345678', ck: true }); ACT.make71(app); };
MAN.push(['72', 'Xác minh email, đặt lại mật khẩu', 'welcome', [
  ['', 'Kiểm tra hộp thư', new72],
  ['b', 'Email xác minh', app => { new72(app); ACT.box72(app, 'v'); }],
  ['c', 'Đã xác minh email', app => { new72(app); ACT.link72(app, 'v'); }],
  ['d', 'Nhắc xác minh ở danh sách chuyến đi', app => { new72(app); ACT.next72(app); ACT.go(app, 'trips'); }],
  ['e', 'Quên mật khẩu', fg72(MAIL39)],
  ['f', 'Tài khoản Google không có mật khẩu', app => { app.S.au.acc.push({ m: 'an.nguyen@example.com', ok: true, g: true }); fg72('an.nguyen@example.com', ACT.send72)(app); }],
  ['g', 'Đã gửi liên kết', fg72(MAIL39, ACT.send72)],
  ['h', 'Đặt mật khẩu mới', fg72(MAIL39, app => { ACT.send72(app); ACT.link72(app, 'r'); })],
  ['i', 'Đã đặt mật khẩu mới', fg72(MAIL39, app => { ACT.send72(app); ACT.link72(app, 'r'); Object.assign(app.S.rs.w, { a: 'dalat2027', b: 'dalat2027' }); ACT.save72(app); })],
]]);
