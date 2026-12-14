/* RD-08 Trang người khác. Bố cục theo OnDetour: người theo dõi, lượt thích, nhắn tin, bản đồ nơi đã tới, bài. Thêm lịch trình công khai, mời vào chuyến đi và chặn của travel-connect. Chỉ dựng từ bài họ để công khai */
const BIO08 = {
  'Minh Anh': [128, 'Ăn là chính, đi là phụ. Đà Nẵng và quanh đó.'],
  'Quốc Huy': [64, 'Đi biển quanh năm, thích chỗ vắng.'],
  'Thu Hà': [212, 'Hay đi cùng cả nhà, có hai bạn nhỏ.'],
  'Nam Phong': [37, ''],
  'Lan Chi': [5, ''],
};
STATE.us = () => ({ n: 'Minh Anh', t: 0 });
STATE.blk = () => new Set();
/* Bài ghi ngày theo hai kiểu, quy về một số để xếp mới trước */
const day08 = w => { const x = w.match(/(\d+)\/(\d+)\/(\d+)/), y = w.match(/(\d+) thg (\d+)/); return x ? +new Date(x[3], x[2] - 1, x[1]) : +new Date(2026, y[2] - 1, y[1]); };
const post08 = (S, n) => POSTS.filter(p => p.place && p.who[2] === n && !S.feed.hide.has(p.id)).sort((x, y) => day08(y.when) - day08(x.when));
const trips08 = (S, n) => Object.values(SH10).filter(x => x.who[2] === n && !S.feed.hide.has(x.id)).sort((x, y) => day08(y.when) - day08(x.when));
const been08 = (S, n) => {
  const m = {}, add = (c, ph) => MID06[c] && (m[c] ??= { n: c, at: MID06[c], ph, trips: [], ci: [] });
  post08(S, n).forEach(p => { const at = GEO06[name06(p.place)]?.at; if (at) add(city36(at), p.ph)?.ci.push(p); });
  trips08(S, n).forEach(x => { const l = x.title.split(', ').filter(c => MID06[c]); (l.length ? l : [x.q]).forEach(c => add(c, x.pics[0])?.trips.push(x.id)); });
  return Object.values(m);
};
/* Chuyến có cả hai người, gần đây trước */
const both08 = (S, n) => keys11(S).filter(k => acc13(S.jobs[k])[n]).sort((x, y) => (S.jobs[y].at || D63) - (S.jobs[x].at || D63));
const tik08 = x => `<article class="tr36"><div class="hd"><span class="who">${ava(x.who[0], x.who[1])}<span><b>${x.who[2]}</b><small>Chia sẻ chuyến đi · ${x.when}</small></span></span></div><article class="tix11"><button type="button" ${a('see10', x.id)}><span><b>${x.title}</b><span class="nums"><span>Ngày<b>${x.day.length}</b></span><span>Điểm dừng<b>${num10(x)[1]}</b></span><span>Người<b>${x.p}</b></span></span></span><i ${IMG(x.pics[0])}></i></button></article></article>`;
SCREEN.user = S => {
  const { n, t } = S.us, [fans, bio] = BIO08[n], fol = S.fol.has(n), ci = post08(S, n), tr = trips08(S, n), been = been08(S, n), likes = [...ci, ...tr].reduce((s, p) => s + p.l + S.feed.like.has(p.id), 0), both = both08(S, n);
  const body = [[...ci.map(p => [day08(p.when), card(S, p)]), ...tr.map(x => [day08(x.when), tik08(x)])].sort((x, y) => y[0] - x[0]).map(x => x[1]), ci.map(p => card(S, p)), tr.map(tik08)][t];
  const top = `<header>${ib('arrow-left', 'Quay lại', a('back'))}<div><h1>${n}</h1><small>@${USERS13[n]}</small></div>${ib('dots-three', 'Tuỳ chọn', a('menu08'), 'dots')}</header>`, pic = face36(n);
  if (S.blk.has(n)) return `<div class="scroll p36 u08" data-k="u08${n}">${top}<div class="state">${pic}<b>Bạn đã chặn ${n}</b><p>Hai bạn không thấy bài của nhau.</p><button type="button" class="btn tonal" ${a('free08')}>Bỏ chặn</button></div></div>`;
  return `<div class="scroll p36 u08" data-k="u08${n}">${top}
<div class="id36"><span class="av36">${pic}</span><div>${bio ? `<p>${bio}</p>` : ''}${fan36(S).includes(n) ? '<em>Đang theo dõi bạn</em>' : ''}</div></div>
<p class="fo08"><span><b>${fans + fol}</b> người theo dõi</span><span>${I('heart')}<b>${likes}</b> lượt thích</span></p>
<div class="go08"><button type="button" class="btn ${fol ? 'tonal' : 'primary'}" aria-pressed="${fol}" ${a('fol10', n)}>${I(fol ? 'check' : 'user-plus')}${fol ? 'Đang theo dõi' : 'Theo dõi'}</button><button type="button" class="btn tonal" ${a('chat03', 'd:' + n)}>${I('chat-circle')}Nhắn tin</button></div>
${both.length ? `<button type="button" class="bo08" ${a('open36', both[0])}><i ${IMG(cover11(S.jobs[both[0]]))}></i><span><b>${gone11(S.jobs[both[0]]) ? 'Từng đi' : 'Đi'} cùng bạn</b>${both.length > 1 ? `${both.length} chuyến, gần nhất là ` : 'Chuyến '}${city11(S.jobs[both[0]])}</span>${I('caret-right')}</button>` : ''}
${been.length ? `<h2 class="sec">Đã tới ${been.length} thành phố</h2><div class="mp36">${map36(S, { z: 1, x: -4, y: -14, who: n })}${ib('arrows-out', 'Mở bản đồ lớn', a('big36', n))}</div>` : ''}
${ci.length + tr.length ? `<div class="tb36" role="tablist">${['Tất cả', `Check-in${ci.length ? ` ${ci.length}` : ''}`, `Chuyến đi${tr.length ? ` ${tr.length}` : ''}`].map((x, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('t08', i)}>${x}</button>`).join('')}</div><div class="ls36" role="tabpanel">${body.length ? body.join('') : `<div class="state"><p>${n} chưa chia sẻ ${t === 1 ? 'check-in nào' : 'chuyến đi nào'}.</p></div>`}</div>` : `<div class="state">${mascot('hi', 'still')}<b>Chưa có bài công khai</b><p>${fol ? `Khi ${n} đăng bài, bạn sẽ thấy ở tab Bạn bè.` : `Theo dõi để thấy bài mới của ${n}.`}</p></div>`}</div>`;
};
SCREEN.user.scroll = (app, e) => SCREEN.explore.scroll(app, e);
SCREEN.user.input = (app, e) => type09(app, e);

OVER.menu08 = (S, at) => {
  const { n } = S.us, off = S.feed.mute.has(n);
  return pop63([...S.blk.has(n) ? [] : [['suitcase', 'Mời vào chuyến đi', a('trip08')], [off ? 'eye' : 'eye-slash', off ? `Hiện lại bài của ${n}` : `Ẩn bài của ${n}`, a('mute08')], ['prohibit', `Chặn ${n}`, a('block08')]], ['flag', 'Báo cáo', a('bad08'), 0, 1]], `right:12px;top:${at.b}px`);
};
OVER.trip08 = S => {
  const { n } = S.us, l = keys11(S).filter(k => S.jobs[k].cur && !gone11(S.jobs[k])).reverse();
  return sheet63(`Mời ${n} đi cùng`, 'Đồng ý rồi mới xem và sửa được lịch trình', l.length ? rows63(l.map(k => { const j = S.jobs[k], inn = acc13(j)[n], out = (j.inv || []).some(x => x.n === n && x.st === 'sent'); return [city11(j), inn ? 'Đã tham gia' : out ? 'Đã mời, đang chờ trả lời' : when11(j), a('ask08', k), inn || out]; })) : `<p class="nt14">Bạn chưa có chuyến nào sắp đi.</p><button type="button" class="btn primary block" ${a('new11')}>${I('sparkle', 1)}Lên lịch với AI</button>`, 's13');
};
OVER.block08 = S => { const { n } = S.us; return dlg31(`Chặn ${n}?`, `Hai bạn sẽ không thấy trang, bài và không nhắn tin cho nhau. ${n} không được báo.${both08(S, n).some(k => !gone11(S.jobs[k])) ? ' Chuyến đang đi chung vẫn giữ nguyên.' : ''}`, 'Huỷ', ['blockok08'], 'Chặn'); };
const WHY08 = ['Giả làm người khác', 'Nội dung xúc phạm hoặc phản cảm', 'Quảng cáo, làm phiền', 'Thông tin sai về địa điểm'];
OVER.bad08 = S => sheet63(`Báo cáo ${S.us.n}`, 'Người này không biết ai báo cáo', rows63(WHY08.map(t => [t, '', a('sent08')])));

Object.assign(ACT, {
  /* Mỗi lần mở là một người, quay lại thì trả về người trước đó */
  user08(app, n) { const { S } = app; app.close(); if (app.top().n === 'user' && S.us.n === n) return app.el.querySelector('.u08').scrollTo({ top: 0, behavior: 'smooth' }); const s = { us: { n, t: 0 } }; Object.assign(S, s); app.stack.push({ n: 'user', s }); app.draw(); app.el.querySelector('.u08').scrollTop = 0; },
  t08(app, i) { app.S.us.t = i; app.draw(); const e = app.el.querySelector('.u08'), y = e.querySelector('.ls36').offsetTop - 96; if (e.scrollTop > y) e.scrollTop = y; },
  menu08(app, b) { app.open('menu08', spot(app, b)); },
  mute08(app) { const { S } = app, { n } = S.us, on = flip(S.feed.mute, n); app.close(); app.draw(); app.toast(on ? `Đã ẩn bài của ${n} khỏi bảng tin` : `Bài của ${n} sẽ hiện lại ở bảng tin`, () => flip(S.feed.mute, n)); },
  trip08(app) { app.open('trip08'); },
  ask08(app, k) { const { S } = app, { n } = S.us, j = S.jobs[k], was = j.inv; j.inv = [...(was || []).filter(x => x.n !== n), { n, st: 'sent' }]; app.close(); app.draw(); app.toast(`Đã mời ${n} vào chuyến ${city11(j)}`, () => { j.inv = was; }); },
  block08(app) { app.open('block08'); },
  /* Chặn thì bỏ theo dõi luôn; bỏ chặn không tự theo dõi lại */
  blockok08(app) { const { S } = app, { n } = S.us; S.blk.add(n); S.feed.mute.add(n); S.fol.delete(n); app.close(); app.draw(); app.toast(`Đã chặn ${n}`); },
  free08(app) { const { S } = app, { n } = S.us; S.blk.delete(n); S.feed.mute.delete(n); app.draw(); app.toast(`Đã bỏ chặn ${n}`); },
  bad08(app) { app.open('bad08'); },
  sent08(app) { app.close(); app.toast('Đã gửi báo cáo'); },
});

const on08 = (n, f) => app => { ACT.user08(app, n); f?.(app); };
const menu08 = app => tap(app, '.u08 .dots');
MAN.push(['08', 'Trang người khác', 'explore', [
  ['', 'Trang người khác', on08('Quốc Huy')],
  ['b', 'Đang đi cùng bạn', on08('Minh Anh', app => ACT.fol10(app, 'Minh Anh'))],
  ['c', 'Bài của người này', on08('Quốc Huy', app => { app.el.querySelector('.u08').scrollTop = 700; })],
  ['d', 'Chuyến đi', on08('Thu Hà', app => { ACT.t08(app, 2); app.el.querySelector('.u08').scrollTop = 700; })],
  ['e', 'Chưa có bài công khai', on08('Lan Chi')],
  ['f', 'Bản đồ, chạm một thành phố', on08('Thu Hà', app => tap(app, '.pin36'))],
  ['g', 'Tuỳ chọn', on08('Quốc Huy', menu08)],
  ['h', 'Mời vào chuyến đi', on08('Nam Phong', app => ACT.trip08(app))],
  ['i', 'Chặn', on08('Minh Anh', app => ACT.block08(app))],
  ['k', 'Đã chặn', on08('Quốc Huy', app => { ACT.blockok08(app); app.clear(); })],
  ['l', 'Báo cáo', on08('Quốc Huy', app => ACT.bad08(app))],
]]);
