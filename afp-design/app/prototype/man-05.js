/* RD-05 Thông báo. Bố cục theo OnDetour: Tất cả, Lời mời, Yêu cầu. Thêm của travel-connect: nhắc lịch 30 phút trước hoạt động, hai người cùng sửa, phương án AI đã xong. Danh sách dựng từ chính dữ liệu của các màn khác, nên mỗi việc chỉ có một dòng và việc đã xong thì tự hết */
STATE.nt = () => ({ t: 0, on: null, rd: new Set(), inv: [{ n: 'Quốc Huy', q: 'Hội An', d: '2 ngày', at: new Date(2026, 11, 19), p: 3, mem: ['Bạn', 'Quốc Huy', 'Nam Phong'], acc: { 'Quốc Huy': 'quochuy', 'Nam Phong': 'namphong' }, h: '08:45' }] });
/* Chưa có chuyến nào thì chưa từng xin quyền gửi thông báo */
const on05 = S => S.nt.on ?? S.home.mine;
const inv05 = S => S.home.mine ? S.nt.inv.filter(x => !S.blk.has(x.n)) : [];
const req05 = S => keys11(S).flatMap(k => (S.jobs[k].req || []).filter(x => !S.blk.has(x.n)).map(x => [x, k]));
const span05 = x => { const e = new Date(x.at); e.setDate(e.getDate() + parseInt(x.d) - 1); return `${x.at.getDate()}\u2060–\u2060${dm(e)}`; };
const way05 = (l, i) => { const g = l[i - 1]?.leg, m = g?.[0] === l[i].id && mins56(g); return m ? `${LEG[g[1]][1]} khoảng ${long(m)}` : 'Thời gian đi chưa xác định'; };
const day05 = at => at === 'Hôm nay' ? 13 : at === 'Hôm qua' ? 12 : parseInt(at);
/* d là ngày trong tháng 12, 13 là hôm nay; un là chưa đọc lúc mới mở bản mẫu */
const list05 = S => {
  const l = [], add = (k, d, h, ic, b, t, go, un) => l.push({ k, d, h, ic, b, t, go, un: un && !S.nt.rd.has(k) }), icon = (n, c = '') => `<i class="${c}">${I(n, 1)}</i>`;
  inv05(S).forEach(x => add('v' + x.n, 13, x.h, face36(x.n), x.n, `mời bạn đi ${x.q}, ${span05(x)}`, ['t05', 1], 1));
  req05(S).forEach(([x, k]) => add('q' + k + x.n, 13, '09:10', face36(x.n), x.n, `muốn tham gia chuyến ${city11(S.jobs[k])}`, ['t05', 2], 1));
  keys11(S).forEach(k => {
    const j = S.jobs[k], c = city11(j);
    if (j.done && (!j.cur || j.fresh)) add('a' + k, isNaN(k) ? 12 : 13, isNaN(k) ? '17:40' : '09:30', icon('sparkle'), j.fresh ? 'Có phương án mới' : 'Đã có 3 phương án', `Chuyến ${c}, chọn một để lưu`, ['seeJob', k], !isNaN(k));
    if (!j.cur) return;
    const s = j.clash && j.cur.days[j.clash.d]?.find(x => raw58(x) === j.clash.n);
    if (s) add('c' + k, 13, '08:20', icon('warning-circle', 'wa05'), 'Hai người cùng sửa', `Giờ ở ${nameOf(s)}, giữ bản nào?`, ['in05', k, 'log'], 1);
    (j.log || []).forEach((x, i) => add(`l${k}${x.at}${x.h}`, day05(x.at), x.h, USERS13[j.mem[x.w]] ? face36(j.mem[x.w]) : ava('?'), `${name22(j, x.w)} <small>${c}</small>`, x.x.replace(' ₫', '\u00a0₫'), ['log05', k, i], x.h === '08:12'));
    const on = live11(S).includes(k), w = on && rain66(S, k), g = on && go66(S, k);
    if (w) add('w' + w.s.id, 13, '09:00', icon('cloud-rain'), `${w.when} có thể mưa`, `${nameOf(w.s)}, xem cách đổi`, ['today66', k], 1);
    if (g?.late) add('t' + g.s.id, 13, clock(S.now.t), icon('warning-circle', 'wa05'), `Có thể trễ ${long(g.late)}`, `${nameOf(g.s)}, xem cách điều chỉnh`, ['today66', k], 1);
    const day = on && on05(S) && j.cur.days[today11(j)];
    (day || []).forEach((x, i) => { const im = im13(raw58(x)); if (x.t <= 600) add('r' + x.id, 13, clock(x.t - 30), im ? `<i ${IMG(im)}></i>` : icon('clock'), nameOf(x), `Lúc ${clock(x.t)}${i ? '. ' + way05(day, i) : ', hoạt động đầu tiên'}`, ['stop05', k, x.id]); });
  });
  all03(S).forEach(([key, c]) => { const m = c.m.findLast(x => x.w && x.w !== 'ai'); if (key[0] === 'd' && m && (c.un || m.at === 'Hôm nay')) add('m' + key, day05(m.at), m.h || '12:00', face36(m.w), m.w, 'đã nhắn tin cho bạn', ['chat03', key], c.un); });
  fan36(S).forEach((n, i) => add('f' + n, 11 - i, '20:00', face36(n), n, 'đã theo dõi bạn', ['user08', n]));
  /* Người mình theo dõi vừa đăng gì trong mấy ngày gần đây */
  POSTS.filter(p => S.fol.has(p.who[2]) && !S.feed.hide.has(p.id) && !S.feed.mute.has(p.who[2])).forEach(p => { const d = +p.when.match(/(\d+)(?: thg 12|\/12\/)/)?.[1]; if (d > 9) add('p' + p.id, d, p.when.match(/\d\d:\d\d/)?.[0] || '12:00', face36(p.who[2]), p.who[2], p.place ? `đã check-in ở ${p.place}` : `đã chia sẻ chuyến ${p.title}`, [p.place ? 'post09' : 'see10', p.id]); });
  return l.sort((x, y) => y.d - x.d || y.h.localeCompare(x.h));
};
const unread05 = S => list05(S).some(x => x.un);
const row05 = x => `<button type="button" class="nr05 ${x.un ? 'un' : ''}" ${a('nt05', x.k)}>${x.ic}<span><b>${x.b}</b>${x.t}</span><time>${x.d === 13 ? x.h : x.d === 12 ? 'Hôm qua' : x.d + ' thg 12'}${x.un ? '<u aria-label="Chưa đọc"></u>' : ''}</time></button>`;
const none05 = [['Chưa có thông báo', 'Lời mời, nhắc lịch và việc của nhóm sẽ hiện ở đây.'], ['Chưa có lời mời nào', 'Khi có người mời bạn vào chuyến đi, lời mời sẽ hiện ở đây.'], ['Không có yêu cầu đang chờ', 'Có mã của bạn bè? Nhập mã để xin vào chuyến đi của họ.']];
const pane05 = [
  S => { const l = list05(S), g = (h, f) => { const x = l.filter(f); return x.length ? `<h2 class="sec">${h}</h2>${x.map(row05).join('')}` : ''; }; return g('Hôm nay', x => x.d === 13) + g('Trước đó', x => x.d < 13); },
  S => inv05(S).map(x => `<article class="iv05"><i ${IMG(where(x.q)[1])}></i><div><p>${face36(x.n)}<span><b>${x.n}</b>mời bạn đi cùng</span></p><h2>${x.q}</h2><small>${span05(x)}, ${x.p} người</small><div class="two"><button type="button" class="btn tonal" ${a('no05', x.n)}>Từ chối</button><button type="button" class="btn primary" ${a('yes05', x.n)}>Tham gia</button></div></div></article>`).join(''),
  S => { const l = req05(S); return `${l.length ? `<h2 class="sec">Chờ bạn đồng ý</h2>${l.map(([x, k]) => `<section class="rq13">${face36(x.n)}<span><b>${x.n}</b>muốn tham gia chuyến ${city11(S.jobs[k])}</span><div class="two"><button type="button" class="btn tonal" ${a('req05', k, x.n, 0)}>Từ chối</button><button type="button" class="btn primary" ${a('req05', k, x.n, 1)}>Đồng ý</button></div></section>`).join('')}` : ''}${S.ask13.length ? `<h2 class="sec">Bạn đã gửi</h2>${wait13(S)}` : ''}`; },
];
SCREEN.noti = S => {
  const { t } = S.nt, body = pane05[t](S), n = [0, inv05(S).length, req05(S).length];
  return `<div class="c64 n05"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Thông báo</h1>${!t && unread05(S) ? `<button type="button" class="btn text" ${a('read05')}>Đọc hết</button>` : ''}</header>
<div class="tb36" role="tablist">${['Tất cả', 'Lời mời', 'Yêu cầu'].map((x, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('t05', i)}>${x}${n[i] ? `<em>${n[i]}</em>` : ''}</button>`).join('')}</div>
<div class="scroll" data-k="n05${t}" role="tabpanel">${!t && !on05(S) ? `<section class="of05">${mascot('hi', 'still')}<div><b>Nhắc trước 30 phút</b><p>Bật thông báo để không lỡ giờ đi.</p><button type="button" class="btn primary" ${a('may05')}>Bật thông báo</button></div></section>` : ''}${body || `<div class="state">${!t && !on05(S) ? '' : mascot('hi', 'still')}<b>${none05[t][0]}</b><p>${none05[t][1]}</p>${t === 2 ? `<button type="button" class="btn tonal" ${a('join13')}>Nhập mã chuyến đi</button>` : ''}</div>`}</div></div>`;
};
/* Hộp hỏi quyền của điện thoại, chỉ mở khi người dùng bấm bật */
OVER.may05 = () => `<section class="dialog dlg py05" role="alertdialog" aria-label="Quyền gửi thông báo">${I('bell')}<b>Cho phép ứng dụng gửi thông báo cho bạn?</b><button type="button" class="btn tonal block" ${a('ok05', 1)}>Cho phép</button><button type="button" class="btn tonal block" ${a('ok05', 0)}>Không cho phép</button></section>`;
/* Lời nhắc trên màn khoá: nơi kế tiếp của chuyến đang đi, đúng 30 phút trước giờ bắt đầu */
const next05 = S => { const k = live11(S)[0], l = S.jobs[k].cur.days[today11(S.jobs[k])], i = l.findIndex(s => s.t > 600); return { k, l, i, s: l[i] }; };
SCREEN.lock05 = S => {
  const { k, l, i, s } = next05(S);
  return `<div class="lk05" ${IMG('danang')}><p>Chủ nhật, 13 tháng 12</p><strong>${clock(s.t - 30)}</strong><article><button type="button" ${a('stop05', k, s.id)}><span>${I('bell', 1)}Nhắc lịch<time>bây giờ</time></span><b>30 phút nữa: ${nameOf(s)}</b>${ADDR[nameOf(s)] || 'Địa chỉ chưa xác định'}<br>${way05(l, i)}</button><div><button type="button" ${a('map57')}>Chỉ đường</button><button type="button" ${a('seeJob', k)}>Xem lịch hôm nay</button></div></article></div>`;
};
SCREEN.lock05.after = app => { app.el.classList.add('blue'); app.el.querySelector('.sys').firstChild.data = clock(next05(app.S).s.t - 30); };
Object.assign(ACT, {
  t05(app, i) { app.S.nt.t = i; app.draw(); },
  nt05(app, k) { const { S } = app, x = list05(S).find(y => y.k === k); S.nt.rd.add(k); ACT[x.go[0]](app, ...x.go.slice(1)); },
  read05(app) { const { nt } = app.S, was = nt.rd; nt.rd = new Set([...was, ...list05(app.S).map(x => x.k)]); app.draw(); app.toast('Đã đọc hết', () => { nt.rd = was; }); },
  in05(app, k, n) { Object.assign(app.S, { job: k, cur63: true }); ACT.go(app, n, ''); },
  log05(app, k, i) { Object.assign(app.S, { job: k, cur63: true }); ACT.log13(app, i); },
  stop05(app, k, id) { const { S } = app; if (app.top().n === 'lock05') { app.stack = [{ n: 'home' }]; ACT.seeJob(app, k); } Object.assign(S, { job: k, cur63: true, day: today11(S.jobs[k]) }); ACT.stop57(app, id); },
  req05(app, k, n, ok) { const j = app.S.jobs[app.S.job = k]; ACT.req13(app, j.req.findIndex(x => x.n === n), ok); },
  no05(app, n) { const { nt } = app.S, was = nt.inv; nt.inv = was.filter(x => x.n !== n); app.draw(); app.toast(`Đã từ chối lời mời của ${n}`, () => { nt.inv = was; }); },
  /* Nhận lời thì chuyến của người mời nằm cùng chỗ với chuyến của mình; j.own là trưởng nhóm */
  yes05(app, n) {
    const { S } = app, { h, ...x } = S.nt.inv.find(y => y.n === n), k = S.jobs.push(had({ ...x, n: 'Nhóm bạn', own: n }, {})) - 1;
    S.nt.inv = S.nt.inv.filter(y => y.n !== n); ACT.seeJob(app, k); app.toast(`Bạn đã vào chuyến ${x.q}`);
  },
  may05(app) { app.open('may05'); },
  ok05(app, v) { app.S.nt.on = !!v; app.close(); app.draw(); app.toast(v ? 'Sẽ nhắc bạn 30 phút trước mỗi hoạt động' : 'Lịch trình vẫn dùng được như thường'); },
});
const on05n = f => app => { ACT.go(app, 'noti'); f?.(app); };
MAN.push(['05', 'Thông báo', 'home', [
  ['', 'Tất cả', on05n()],
  ['b', 'Lời mời', on05n(app => ACT.t05(app, 1))],
  ['c', 'Yêu cầu', on05n(app => { app.S.ask13.push('NT8Q2M'); ACT.t05(app, 2); })],
  ['d', 'Không có yêu cầu', on05n(app => { app.S.jobs.dn.req = []; ACT.t05(app, 2); })],
  ['e', 'Người mới, chưa bật thông báo', app => { app.S.home.mine = false; ACT.go(app, 'noti'); }],
  ['f', 'Xin quyền gửi thông báo', app => { app.S.home.mine = false; ACT.go(app, 'noti'); ACT.may05(app); }],
  ['g', 'Nhắc lịch trên màn khoá', app => { app.stack = [{ n: 'lock05' }]; app.draw(); }],
  ['h', 'Đã nhận lời, vào chuyến của bạn bè', on05n(app => { ACT.yes05(app, 'Quốc Huy'); app.clear(); ACT.in05(app, app.S.job, 'members'); })],
]]);
