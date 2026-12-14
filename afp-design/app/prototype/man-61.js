/* RD-61 AI đang lên lịch trình. Rời màn thì AI vẫn làm tiếp, kết quả chờ ở Trang chủ. Mỗi lúc chỉ chạy một lượt */
STATE.jobs = () => [];
const PLACES = [['Đà Lạt', 'dalat'], ['Hội An', 'hoianst'], ['Vũng Tàu', 'vungtau'], ['Huế', 'hue'], ['Đà Nẵng', 'danang'], ['Nha Trang', 'nhatrang'], ['Hà Nội', 'hanoi'], ['Hà Tiên', 'hatien'], ['Hồ Chí Minh', 'hcm'], ['Sài Gòn', 'hcm']];
const where = q => PLACES.find(([n]) => q.toLowerCase().includes(n.toLowerCase()));
const jobName = j => [city11(j), j.d].filter(Boolean).join(', ');
const jobRow = (j, i) => `<button type="button" class="mini job ${j.done ? 'done' : ''}" ${a('seeJob', i)}><i ${j.done && where(j.q) ? IMG(where(j.q)[1]) : ''}>${j.done && where(j.q) ? '' : LaCa.dau('chibi')}</i><span><b>${jobName(j)}</b>${j.idle ? 'Chưa có lịch trình' : j.off && !j.fresh && j.done ? 'Lịch trình chưa khớp' : j.done && j.cur && !j.fresh ? 'Đã lưu lịch trình' : j.done ? 'Có 3 phương án, chọn một' : 'AI đang lên lịch trình'}</span>${I('caret-right')}</button>`;
/* Cảnh nền lặp sau mỗi 360px nên trôi liền mạch */
const hill = (c, d, more = '') => `<svg class="${c}" viewBox="0 0 720 300" aria-hidden="true">${[0, 360].map(x => `<g transform="translate(${x})"><path d="${d}"/>${more}</g>`).join('')}</svg>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-10" width="6" height="16" rx="2" fill="#7A4B25"/><circle cy="-26" r="19" fill="#1F7A55"/><circle cx="-6" cy="-32" r="9" fill="#45A673"/></g>`;
const CLOUD = '<svg class="cloud" viewBox="0 0 120 50" aria-hidden="true"><path d="M22 46A16 16 0 0 1 24 14A24 24 0 0 1 68 11A18 18 0 0 1 98 22A12 12 0 0 1 98 46Z"/></svg>';
/* Việc AI làm, La Cà kể lần lượt. Không phải tiến độ nên không ghi phần trăm */
const TELL = [['map-pin', 'Mình chọn nơi đáng ghé'], ['clock', 'Xếp giờ cho thong thả'], ['path', 'Tính đường đi lại'], ['fork-knife', 'Tìm quán ăn gần đó']];
const ORBIT = ['camera', 'bed', 'fork-knife', 'car', 'umbrella'];
const planBody = j => {
  const name = city11(j).split(/(, | và )/).map((x, i) => i % 2 ? x : x.replace(/ /g, '\u00a0')).join(''), p = where(city11(j))?.[1], size = name.length < 8 ? 68 : name.length < 12 ? 52 : 34, sub = [j.d, j.n].filter(Boolean).join(', ');
  return `<div class="say"><p>${j.done ? 'Lịch trình đã sẵn sàng' : 'AI đang lên lịch trình'}</p><h1 style="font-size:${size}px" data-t="${name}">${name}</h1>${sub ? `<small>${sub}</small>` : ''}</div>
${j.done ? `<button type="button" class="fan" aria-label="Xem 3 phương án" ${a('options')}>${[1, 2, 3].map(n => `<i ${p ? IMG(p) : ''}><b>${n}</b></i>`).join('')}</button>`
    : `<div class="globe" aria-hidden="true"><i ${p ? IMG(p) : ''}>${p ? '' : I('map-trifold', 2)}</i><div class="orbit">${ORBIT.map((k, i) => `<span style="--n:${i}"><em>${I(k)}</em></span>`).join('')}</div></div>`}
<div class="tell"${j.done ? '' : ' aria-hidden="true"'}>${j.done ? '<span>Mình có 3 phương án cho bạn!</span>' : TELL.map(([k, t], i) => `<span style="--n:${i}">${I(k)}${t}</span>`).join('')}</div>
<div class="walker">${j.done ? mascot('happy') + cheer() : LaCa.lc('bando', 'mc')}</div>
<div class="foot"><p>${j.done ? 'Đang mở các phương án' : '<b>Thường mất dưới một phút</b>Bạn cứ dùng app, xong mình báo'}</p></div>${j.done ? '' : ib('caret-down', 'Thu nhỏ, AI vẫn làm tiếp', a('min61'), 'min61')}`;
};
SCREEN.plan = S => {
  const j = S.jobs[S.job];
  return `<div class="trip61 ${j.done ? 'done' : ''}"><span class="sun"></span>${CLOUD + CLOUD}${hill('far', 'M0 300V150C50 150 70 60 120 60S190 130 230 130S290 90 310 100S340 150 360 150V300Z')}${hill('near', 'M0 300V120C60 120 80 170 150 160S240 70 290 80S330 120 360 120V300Z', tree(36, 126, .9) + tree(64, 138, .65) + tree(262, 92, .8) + tree(318, 96, 1))}<span class="ground"></span><span class="road"></span><div class="act" role="status">${planBody(j)}</div></div>`;
};
SCREEN.plan.after = app => app.el.classList.add('blue');
const finish = (app, j) => {
  const k = keys11(app.S).find(k => app.S.jobs[k] === j);
  /* Chuyến đã bị xoá trong lúc chờ */
  if (k == null) return;
  j.done = true;
  /* Giữ nguyên cảnh nền để không bị giật, chỉ thay phần phía trước */
  const now = app.top().n === 'plan' && app.S.jobs[app.S.job] === j && app.el.querySelector('.trip61');
  if (now) {
    now.classList.add('done'); now.querySelector('.act').innerHTML = planBody(j);
    /* Mừng một chút rồi tự mở màn chọn phương án, trừ khi người dùng đã sang màn khác */
    setTimeout(() => { if (app.el.querySelector('.trip61') === now) ACT.options(app); }, 2600);
    return;
  }
  /* Đang gõ ở Trang chủ thì chỉ thay đúng dòng này, không vẽ lại cả màn */
  const row = app.el.querySelector(`[data-a='${JSON.stringify(['seeJob', k])}']`);
  if (row) row.outerHTML = jobRow(j, k);
  app.toast(`${jobName(j)}: đã có 3 phương án`);
};
/* Đổi thông tin chuyến giữa chừng thì lượt cũ bị bỏ, kết quả của nó không tính nữa */
const runJob = (app, j) => { const run = j.run = (j.run || 0) + 1; if (!app.quiet) setTimeout(() => run === j.run && finish(app, j), 8000); };
Object.assign(ACT, {
  plan(app) {
    const { S } = app, { q, d, n, b } = S.home, run = keys11(S).find(k => !S.jobs[k].done);
    if (run != null) { ACT.seeJob(app, run); return app.toast('Chuyến này sắp xong. Bạn đợi một chút rồi lên chuyến tiếp nhé'); }
    const j = { q: q.trim(), d, n, b, done: false };
    S.jobs.push(j);
    Object.assign(S.home, { q: '', d: '', n: '', b: '' });
    ACT.seeJob(app, S.jobs.length - 1);
    runJob(app, j);
  },
  min61(app) { ACT.go(app, 'home'); app.toast('AI vẫn đang lên lịch trình, xong sẽ báo'); },
  seeJob(app, i) { const j = app.S.jobs[i]; app.S.job = i; if (j.idle) return ACT.info31(app); if (j.done && j.cur && !j.fresh) { app.S.day = today11(j) < j.cur.days.length ? Math.max(0, today11(j)) : 0; return ACT.go(app, 'itinerary', 'Lịch trình ' + jobName(j)); } if (j.done) return ACT.options(app); app.stack.push({ n: 'plan' }); app.draw(); },
});
const ask = app => { ACT.idea(app, 0); ACT.plan(app); };
MAN.push(['61', 'AI đang lên lịch trình', 'home', [
  ['', 'Đang lên lịch', ask],
  ['b', 'Thu nhỏ về Trang chủ', app => { ask(app); ACT.min61(app); }],
  ['c', 'Vừa xong, tự mở màn chọn phương án', app => { ask(app); app.S.jobs[0].done = true; app.draw(); }],
]]);
