/* Bộ chạy chung. Mỗi khung là một app riêng: trạng thái S, chồng màn, lớp phủ. Dữ liệu là dữ liệu minh hoạ, nằm trong bộ nhớ. */
const I = (n, w = 0, c = '') => { if (!PH[n]) throw new Error('Thiếu biểu tượng ' + n); return `<svg class="i ${c}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PH[n][w]}</svg>`; };
/* Hai ảnh có chủ thể lệch phải. Ảnh check-in là { p, f }, f là bộ lọc đã chọn */
const IMG = x => { const p = x?.p || x; return `style="background-image:url(photos/${p}.jpg)${{ danang: ';background-position:82% 50%', dalat: ';background-position:72% 50%' }[p] || ''}${x?.f ? `;filter:${FX50[x.f][3]}` : ''}"`; };
/* Hành động gắn vào phần tử: a('tên', tham số…) */
const a = (...x) => `data-a='${JSON.stringify(x)}'`;
const ib = (n, label, act, c = '', w = 0) => `<button type="button" class="iconbtn ${c}" aria-label="${label}" ${act}>${I(n, w)}</button>`;
const ava = (t, c = '') => `<span class="ava ${t === 'me' ? 'own' : c}" aria-hidden="true">${t === 'me' ? AVATAR : t}</span>`;
const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const star = (r, n = '') => `<span class="star">${I('star', 1)}${r}${n ? `<i>(${n})</i>` : ''}</span>`;
const empty = (t, p) => `<div class="state">${mascot('hi', 'still')}<b>${t}</b><p>${p}</p></div>`;
const NAVS = [['home', 'Trang chủ', 'house'], ['explore', 'Khám phá', 'compass'], ['new', 'Tạo mới', 'camera'], ['social', 'Cộng đồng', 'users-three'], ['me', 'Tài khoản', 'user']];
const NAV = k => `<nav class="bottomnav" style="--i:${k}" aria-label="Điều hướng chính"><span class="bg" aria-hidden="true"><i></i><span><svg viewBox="0 0 120 60"><path d="M0 0H11.16A12 12 0 0 1 23.12 11.02A37 37 0 0 0 96.88 11.02A12 12 0 0 1 108.84 0H120V60H0Z"/></svg><i></i></span><i></i></span><span class="ind"></span>${NAVS.map(([n, t, ic], i) => `<button type="button" ${i === 2 ? a('cam50') : a('go', n, t)} ${i === k ? 'aria-current="page"' : ''} ${i === 2 ? `aria-label="${t}"><span class="aidisc">${I(ic, 1)}</span>` : `>${I(ic, i === k ? 1 : 0)}${t}`}</button>`).join('')}</nav>`;

const SCREEN = {}, OVER = {}, STATE = {}, MAN = [];
const ACT = {
  /* Màn chưa vẽ thì nói rõ, không để nút im lặng */
  go(app, n, label) { if (n === app.top().n) { [...app.el.querySelectorAll('.scroll')].find(x => !x.inert)?.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (!SCREEN[n]) return app.toast(`${label}: màn này chưa vẽ`); if (NAVS.some(x => x[0] === n)) app.stack = []; app.stack.push({ n }); app.draw(); },
  /* Màn nào mở chồng lên chính nó thì mang theo s, là dữ liệu của lần mở đó; w là dữ liệu của màn bên dưới cần trả lại */
  back(app) { if (app.stack.length > 1) Object.assign(app.S, app.stack.pop().w, app.top().s); app.draw(); },
  close(app) { app.close(); },
};

function App(el, first) {
  const app = { el, S: {}, stack: [{ n: first }], over: null, from: null, quiet: true };
  for (const k in STATE) app.S[k] = STATE[k]();
  el.innerHTML = '<span class="sys" aria-hidden="true">09:30<i></i></span><div class="lay"></div><div class="lov"></div><div class="lto" role="status"></div>';
  const [, lay, lov, lto] = el.children;
  const find = k => [...el.querySelectorAll('[data-a]')].find(x => x.dataset.a === k && !x.closest('[inert]'));
  let timer;
  app.top = () => app.stack.at(-1);
  app.draw = () => {
    const at = {}, focus = !app.quiet && document.activeElement?.dataset?.a;
    lay.querySelectorAll('[data-k]').forEach(e => { at[e.dataset.k] = [e.scrollLeft, e.scrollTop]; });
    const need = need39(app.S, app.top().n); lay.innerHTML = need || SCREEN[app.top().n](app.S);
    lay.querySelectorAll('[data-k]').forEach(e => { const p = at[e.dataset.k]; if (p) { e.scrollLeft = p[0]; e.scrollTop = p[1]; } });
    el.classList.remove('blue'); el.classList.toggle('new03', unread03(app.S)); el.classList.toggle('new05', unread05(app.S));
    if (!need) SCREEN[app.top().n].after?.(app);
    paint39(app, lay);
    moveNav(app);
    if (app.hit) find(app.hit)?.classList.add('hit');
    app.hit = null;
    if (focus) find(focus)?.focus({ preventScroll: true });
  };
  app.open = (n, p, modal = 1) => {
    app.over = { n, modal, from: app.from };
    lov.innerHTML = (modal ? `<div class="scrim" ${a('close')}></div>` : '') + OVER[n](app.S, p); paint39(app, lov);
    lay.inert = !!modal;
    if (modal && !app.quiet) lov.querySelector('button')?.focus({ preventScroll: true });
  };
  app.close = () => {
    if (!app.over) return;
    const { from, modal } = app.over;
    app.over = null; lov.innerHTML = ''; lay.inert = false;
    if (modal && from && !app.quiet) find(from)?.focus({ preventScroll: true });
  };
  app.toast = (t, undo) => {
    clearTimeout(timer); app.undo = undo;
    lto.innerHTML = `<div class="snackbar"><span>${t}</span>${undo ? `<button type="button" ${a('undo')}>Hoàn tác</button>` : ''}</div>`;
    timer = setTimeout(() => { lto.innerHTML = ''; }, undo ? 5000 : 2800);
  };
  app.clear = () => { clearTimeout(timer); lto.innerHTML = ''; };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (app.over && !app.over.modal && !b?.closest('.lov')) { const same = b && b.dataset.a === app.over.from; app.close(); if (same) return; }
    if (!b) return;
    const [f, ...x] = JSON.parse(b.dataset.a);
    if (!b.closest('.lov')) app.from = b.dataset.a;
    if (!stop39(app, f)) ACT[f](app, ...x, b);
  });
  el.addEventListener('scroll', e => !need39(app.S, app.top().n) && SCREEN[app.top().n].scroll?.(app, e.target), true);
  /* Trên máy tính: giữ chuột kéo ngang thay cho vuốt tay */
  el.addEventListener('pointerdown', e => {
    const g = e.pointerType === 'mouse' && e.target.closest('.rail,.pics,.pager');
    if (!g) return;
    const x = e.clientX, at = g.scrollLeft; let on = false;
    const move = m => { if (!on && Math.abs(m.clientX - x) < 8) return; on = true; g.style.scrollSnapType = 'none'; g.scrollLeft = at + x - m.clientX; };
    const up = m => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      if (!on) return;
      addEventListener('click', c => c.stopPropagation(), { capture: true, once: true });
      const w = g.clientWidth, d = x - m.clientX;
      if (g.matches('.pager')) g.scrollTo({ left: (Math.round(at / w) + (Math.abs(d) > 60 ? Math.sign(d) : 0)) * w, behavior: 'smooth' });
      setTimeout(() => { g.style.scrollSnapType = ''; }, 500);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  el.addEventListener('input', e => SCREEN[app.top().n].input?.(app, e.target));
  el.addEventListener('keydown', e => { if (e.key === 'Escape') app.close(); });
  app.draw();
  return app;
}
ACT.undo = app => { app.undo?.(); app.clear(); app.draw(); };
/* Vị trí của nút trong khung, để đặt bảng chọn cạnh nút vừa bấm */
const spot = (app, b) => { const r = b.getBoundingClientRect(), f = app.el.getBoundingClientRect(); return { r: f.right - r.right, t: r.top - f.top, b: r.bottom - f.top }; };

/* Tám cụm theo đường đi của người dùng, từ lúc mở app lần đầu tới lúc quản lý tài khoản. Màn chưa có trong cụm nào thì nằm ở cuối bảng */
const CUM = [
  ['Bắt đầu', ['70', '71', '72', '73']],
  ['Lên lịch bằng AI', ['01', '31', '61', '62', '28']],
  ['Chỉnh lịch trình', ['63', '57', '58', '18', '19', '56', '64', '65']],
  ['Chuyến đi và nhóm', ['11', '13', '14', '16']],
  ['Trên đường và nhìn lại', ['66', '50', '22', '54', '15']],
  ['Khám phá', ['60', '04', '02', '06', '25', '42']],
  ['Cộng đồng', ['09', '10', '08', '03']],
  ['Cá nhân', ['36', '05', '39', '47', '74']]];
/* MAN: [mã, tên màn, màn đầu, [[hậu tố, trạng thái, hàm đưa app tới trạng thái đó]]]. Thêm ?man=01c để chỉ mở một khung. */
const start = () => document.fonts.ready.then(() => {
  const only = new URLSearchParams(location.search).get('man'), board = document.getElementById('board');
  const shots = MAN.flatMap(([c, n, s, l]) => l.map(([x, t, f]) => ({ c: c + x, n, s, t, f })));
  const run = (el, { s, f }) => { const app = App(el, s); f?.(app); app.quiet = false; return app; };
  const one = shots.find(s => s.c === only);
  if (one) { document.body.className = 'solo'; board.innerHTML = '<div class="view ui"></div>'; run(board.firstChild, one); return; }
  const man = ([c, n, , l]) => `<section class="man" id="man-${c}"><h2><small>RD-${c}</small>${n}</h2><div>${l.map(([x, t]) => `<figure id="RD-${c}${x}"><figcaption><a href="?man=${c}${x}">RD-${c}${x}</a>${t}</figcaption><div class="view ui"></div></figure>`).join('')}</div></section>`;
  const rest = MAN.map(m => m[0]).filter(c => !CUM.some(k => k[1].includes(c)));
  const cum = [...CUM, ...rest.length ? [['Chưa xếp cụm', rest]] : []].map(([t, l]) => [t, l.map(c => MAN.find(m => m[0] === c)).filter(Boolean)]);
  board.innerHTML = `<nav class="cums" aria-label="Các cụm">${cum.map(([t], i) => `<a href="#cum-${i + 1}"><b>${i + 1}</b>${t}</a>`).join('')}</nav>` + cum.map(([t, l], i) => `<section class="cum" id="cum-${i + 1}"><header><b>${i + 1}</b><h1>${t}</h1><p>${l.map(m => `<a href="#man-${m[0]}">${m[1]}</a>`).join(I('arrow-right'))}</p></header>${l.map(man).join('')}</section>`).join('');
  shots.forEach(s => run(document.querySelector(`#RD-${s.c} .view`), s));
  /* Khung có ô nhập tự kéo trang xuống, nên đưa về đầu bảng hoặc về cụm ghi trong địa chỉ */
  const to = location.hash && document.getElementById(location.hash.slice(1));
  if (to) to.scrollIntoView(); else scrollTo(0, 0);
});
