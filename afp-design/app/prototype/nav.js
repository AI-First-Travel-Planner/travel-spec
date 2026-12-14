/* Chuyển động của thanh dưới. Đổi tab thì cả màn được vẽ lại, nên ở đây nhớ tab cũ rồi cho chạy từ đó tới tab mới */
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const moveNav = app => {
  const nav = app.el.querySelector('.lay .bottomnav'), was = app.nav, still = app.quiet || calm.matches;
  const iris = !still && app.navOn && !nav && /^\["(cam50|go","new)"/.test(app.from);
  app.navOn = !!nav;
  if (iris) {
    const c = document.createElement('i'); c.className = 'iris-nav'; app.el.append(c);
    c.animate([{ scale: 1, opacity: 1 }, { scale: 28, opacity: 1, offset: .6 }, { scale: 28, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => c.remove();
  }
  if (!nav) return;
  /* Mốc để biết đang cuộn lên hay xuống */
  nav.closest('.lay').querySelectorAll('.scroll').forEach(s => { s.navY = s.scrollTop; });
  const to = app.nav = +nav.style.getPropertyValue('--i');
  if (still || was == null || was === to) return;
  const dir = Math.sign(to - was), n = Math.abs(to - was), tab = nav.querySelector('[aria-current]'), ease = 'cubic-bezier(.3,1.25,.5,1)', time = 320 + n * 60;
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);

  /* Vệt chọn trượt sang, giãn ra giữa đường */
  nav.querySelector('.ind').animate([{ transform: `translateX(${was * 100}%)` }, { transform: `translateX(${to * 100}%)` }], { duration: time, easing: ease });
  nav.querySelector('.ind').animate([{ scale: '1 1' }, { scale: '1.45 .72', offset: .4 }, { scale: '1 1' }], { duration: time, easing: 'ease-out', pseudoElement: '::before' });
  tab.classList.add('now', 'k' + to);
  /* Nội dung tab mới lướt vào từ phía vừa chọn */
  [...nav.parentNode.children].forEach(x => x !== nav && x.animate([{ opacity: 0, translate: `${dir * 22}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }));

  /* La Cà nhảy từng tab một, qua nút máy ảnh thì nhảy cao hơn, tới nơi thì đứng cười rồi nấp xuống */
  const c = document.createElement('span'), w = (nav.clientWidth - 8) / 5, x = i => 4 + w * (i + .5) - 24;
  c.className = 'hop-nav'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = LaCa.nv('chibi', 'happy', 'mc still'); nav.append(c);
  const f = [], add = (t, i, y, s = '1 1', easing = 'ease-out') => f.push([t, { translate: `${x(i)}px ${y}px`, scale: s, easing }]);
  let t = 0; add(0, was, 62); t += 170; add(t, was, 6, '1 1', 'ease-in');
  for (let k = 0; k < n; k++) {
    const i = was + dir * k, cam = i === 2 || i + dir === 2, foot = j => j === 2 ? -24 : 6;
    t += 50; add(t, i, foot(i) + 4, '1.14 .84');
    t += 120; add(t, i + dir / 2, cam ? -50 : -26, '.94 1.08', 'ease-in');
    t += 120; add(t, i + dir, foot(i + dir), '1 1');
  }
  t += 60; add(t, to, 10, '1.16 .82'); t += 110; add(t, to, 2); t += 480; add(t, to, 4, '1 1', 'ease-in'); t += 190; add(t, to, 62);
  c.style.transformOrigin = '50% 100%';
  c.animate(f.map(([o, k]) => ({ ...k, offset: o / t })), { duration: t }).onfinish = () => c.remove();
};
/* Cuộn xuống quá một đoạn thì cất thanh, cuộn ngược lên là hiện lại ngay. */
document.addEventListener('scroll', e => {
  const s = e.target, nav = s.matches?.('.scroll') && s.closest('.lay')?.querySelector('.bottomnav');
  if (!nav || s.scrollHeight - s.clientHeight < 160) return;
  const y = s.scrollTop, at = s.navY ?? 0, end = y + s.clientHeight > s.scrollHeight - 24;
  if (y < 40 || end || y < at - 6) nav.classList.remove('away'); else if (y > at + 10) nav.classList.add('away');
  if (Math.abs(y - at) > 6) s.navY = y;
}, true);
