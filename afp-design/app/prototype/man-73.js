/* RD-73 Hồ sơ du lịch. OnDetour không có màn này; nội dung theo profile-travel của travel-connect. Trường nào cũng bỏ trống được, chuyến đi có chọn riêng thì theo chuyến đi */
STATE.pf = () => ({ like: [], style: null, far: [], near: [], money: 0, age: 0 });
/* Bản đang sửa; null là chưa mở */
STATE.d73 = () => null;
const copy73 = p => JSON.parse(JSON.stringify(p));
const dirty73 = S => S.d73 && JSON.stringify(S.d73) !== JSON.stringify(S.pf);
const PIC73 = ['miquang', 'dalat', 'mykhe', 'hue', 'hoianst', 'hcm', 'haidang', 'palms'];
const STYLE73 = ['Tiết kiệm', 'Cân bằng', 'Thoải mái'];
const some73 = (l, names) => l.slice(0, 2).map(i => names[i]).join(', ') + (l.length > 2 ? ` và ${l.length - 2} mục khác` : '');
/* Ô tô cá nhân có ở cả hai nhóm, chỉ kể một lần */
const move73 = p => { const l = [...new Set([...p.far.map(i => MOVE31.far[1][i]), ...p.near.map(i => MOVE31.near[1][i])])]; return some73(l.map((_, i) => i), l); };
/* Chuyến mới không chọn riêng thì dùng hồ sơ, và nói rõ là lấy từ hồ sơ */
const from73 = (S, k) => { const t = k === 'like' ? some73(S.pf.like, LIKE31) : move73(S.pf); return t ? `Theo hồ sơ: ${t}` : 'Chưa chọn'; };
SCREEN.profile = S => {
  const p = S.d73 ??= copy73(S.pf), head = (t, k, on) => `<div class="hd73"><h2 class="sec">${t}</h2>${on ? `<button type="button" class="btn text" aria-label="Xoá ${t.toLowerCase()}" ${a('wipe73', k)}>Xoá</button>` : ''}</div>`;
  const row = (ic, t, x, n) => `<button type="button" ${a('open73', n)}>${I(ic)}<span><small>${t}</small><b class="${x ? '' : 'no'}">${x || 'Chưa chọn'}</b></span>${I('caret-right')}</button>`;
  return `<div class="c64 i31 p73"><header>${ib('arrow-left', 'Quay lại', a('back73'))}<h1>Hồ sơ du lịch</h1></header><div class="scroll" data-k="p73">
<p class="in73">Mọi thông tin đều không bắt buộc. Hồ sơ được dùng khi chuyến đi không nhập sở thích hoặc phương tiện.</p>
${head('Sở thích', 'like', p.like.length)}<div class="gr73">${LIKE31.map((t, i) => `<button type="button" aria-pressed="${p.like.includes(i)}" ${IMG(PIC73[i])} ${a('like73', i)}><b>${t}</b>${p.like.includes(i) ? I('check-circle', 1) : ''}</button>`).join('')}</div>
${head('Phong cách', 'style', p.style != null)}<div class="sg73">${STYLE73.map((t, i) => `<button type="button" aria-pressed="${p.style === i}" ${a('style73', i)}>${t}</button>`).join('')}</div>
<h2 class="sec">Thông tin khác</h2><div class="box11">${row('bus', 'Phương tiện yêu thích', move73(p), 'move73')}${row('coins', 'Ngân sách thường dùng', p.money && money(p.money), 'money73')}${row('user', 'Tuổi', p.age && `${p.age} tuổi`, 'age73')}</div></div>
<footer class="ft31"><button type="button" class="btn primary block" ${dirty73(S) ? '' : 'disabled'} ${a('save73')}>Lưu hồ sơ</button></footer></div>`;
};
SCREEN.profile.input = (app, e) => { SCREEN.stop.input(app, e); const r = app.el.querySelector('.er73'); if (r) r.textContent = ''; };
const clear73 = (k, on) => `<p class="er73" role="alert"></p>${on ? `<button type="button" class="btn text block" ${a('wipe73', k)}>Xoá</button>` : ''}`;
OVER.move73 = S => sheet63('Phương tiện yêu thích', '', `${Object.entries(MOVE31).map(([k, [t, l]]) => `<h3>${t}</h3><div class="opt">${l.map((x, i) => `<button type="button" class="chip" aria-pressed="${S.d73[k].includes(i)}" ${a('tog73', k, i)}>${x}</button>`).join('')}</div>`).join('')}<button type="button" class="btn primary block" ${a('done31')}>Xong</button>${S.d73.far.length + S.d73.near.length ? `<button type="button" class="btn text block" ${a('wipe73', 'move')}>Xoá</button>` : ''}`, 's31');
OVER.money73 = S => form57('Ngân sách thường dùng', 'Cho một chuyến đi', `${cash(S.d73.money)}<div class="opt">${[1, 3, 5, 10, 20].map(n => `<button type="button" class="chip" ${a('cash73', n * 1e6)}>${n} triệu</button>`).join('')}</div>`, 'setm73', 'Xong').replace('</section>', clear73('money', S.d73.money) + '</section>');
OVER.age73 = S => form57('Tuổi', '', `<div class="cash57"><input class="mn57 req" inputmode="numeric" maxlength="3" aria-label="Tuổi" placeholder="0" value="${S.d73.age || ''}"><b>tuổi</b></div>`, 'seta73', 'Xong').replace('</section>', clear73('age', S.d73.age) + '</section>');
OVER.leave73 = () => dlg31('Bỏ thay đổi chưa lưu?', '', 'Ở lại', ['drop73'], 'Bỏ');
DO39.add('save73');
const bad73 = (app, t) => { app.el.querySelector('.er73').textContent = t; };
Object.assign(ACT, {
  like73(app, i) { const p = app.S.d73; p.like = p.like.includes(i) ? p.like.filter(x => x !== i) : [...p.like, i].sort((x, y) => x - y); app.draw(); },
  style73(app, i) { const p = app.S.d73; p.style = p.style === i ? null : i; app.draw(); },
  open73(app, n) { if (n === 'move73') return app.open(n); form(app, n); app.el.querySelector('.f57 .primary').disabled = !app.S.d73[n.slice(0, -2)]; },
  tog73(app, k, i) { const p = app.S.d73; p[k] = p[k].includes(i) ? p[k].filter(x => x !== i) : [...p[k], i].sort((x, y) => x - y); still58(app, 'move73'); app.el.querySelector(`.lov [data-a='${JSON.stringify(['tog73', k, i])}']`).focus({ preventScroll: true }); },
  cash73(app, n) { const e = app.el.querySelector('.mn57'); e.value = n; SCREEN.profile.input(app, e); },
  setm73(app) { const n = cash57(app); if (!n) return bad73(app, 'Ngân sách thường dùng phải lớn hơn 0 đ.'); app.S.d73.money = n; ACT.done31(app); },
  /* Mức dưới theo điều kiện 18+ lúc đăng ký; giới hạn chính thức chờ DQ-05 */
  seta73(app) { const n = cash57(app); if (n < 18 || n > 120) return bad73(app, 'Tuổi không hợp lệ.'); app.S.d73.age = n; ACT.done31(app); },
  wipe73(app, k) { const p = app.S.d73; if (k === 'move') p.far = [], p.near = []; else p[k] = STATE.pf()[k]; ACT.done31(app); },
  save73(app) { const { S } = app; S.pf = copy73(S.d73); app.draw(); app.toast('Đã lưu hồ sơ du lịch.'); },
  back73(app) { if (dirty73(app.S)) return app.open('leave73'); app.S.d73 = null; ACT.back(app); },
  drop73(app) { app.S.d73 = null; app.close(); ACT.back(app); },
});
const FULL73 = { like: [0, 2, 6], style: 1, far: [0, 1], near: [1], money: 5000000, age: 28 };
const on73 = (p, f) => app => { if (p) app.S.pf = copy73(p); ACT.go(app, 'me'); ACT.go(app, 'settings', ''); ACT.go(app, 'profile', ''); f?.(app); };
MAN.push(['73', 'Hồ sơ du lịch', 'home', [
  ['', 'Chưa điền', on73()],
  ['b', 'Đã điền', on73(FULL73)],
  ['c', 'Phương tiện yêu thích', on73(FULL73, app => ACT.open73(app, 'move73'))],
  ['d', 'Ngân sách thường dùng', on73(FULL73, app => ACT.open73(app, 'money73'))],
  ['e', 'Tuổi', on73(FULL73, app => ACT.open73(app, 'age73'))],
  ['f', 'Quay lại khi chưa lưu', on73(null, app => { ACT.like73(app, 0); ACT.back73(app); })],
  ['g', 'Chuyến mới dùng hồ sơ', app => { app.S.pf = copy73(FULL73); ACT.go(app, 'trips'); ACT.blank31(app); }],
]]);
