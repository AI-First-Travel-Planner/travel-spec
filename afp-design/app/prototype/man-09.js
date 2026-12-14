/* RD-09 Bài đăng và bình luận. Bình luận mở thành tấm trượt ngay trên bảng tin; chạm ảnh thì vào bài đầy đủ. Danh sách và ô viết dùng chung với RD-10 */
/* Chữ tắt, màu, tên, lúc, lời, số thích, trả lời bình luận thứ mấy */
const CM09 = {
  p1: [['TH', 'c', 'Thu Hà', '12 thg 12', 'Chiều tầm năm giờ ngồi đây đẹp nhất.', 3]],
  p2: [['QH', 'a', 'Quốc Huy', '10 thg 12', 'Quán có chỗ để ô tô không bạn?', 1], ['MA', 'b', 'Minh Anh', '10 thg 12', 'Có, nhưng chỉ ba bốn xe. Đi xe máy tiện hơn.', 2, 0], ['NP', 'c', 'Nam Phong', '11 thg 12', 'Gọi thêm bánh tráng nướng nhé, ngon lắm.', 5], ['TH', 'c', 'Thu Hà', '11 thg 12', 'Mình đi lúc 10 giờ vẫn phải chờ một chút.', 0]],
  p3: [['MA', 'b', 'Minh Anh', '08:15, 13 thg 12', 'Nhìn thèm quá!', 2], ['QH', 'a', 'Quốc Huy', '08:40, 13 thg 12', 'Một phần có mấy cái vậy bạn?', 0]],
  p5: [['TH', 'c', 'Thu Hà', '9 thg 12', 'Cầu Rồng phun lửa thứ bảy, chủ nhật đúng không?', 1], ['MA', 'b', 'Minh Anh', '9 thg 12', 'Đúng rồi, khoảng chín giờ tối.', 4, 0], ['QH', 'a', 'Quốc Huy', '10 thg 12', 'Lên sớm mới có bàn ngoài trời.', 1]],
  p6: [['NP', 'c', 'Nam Phong', '10 thg 12', 'Gửi xe bao nhiêu vậy bạn?', 0], ['QH', 'a', 'Quốc Huy', '10 thg 12', '5.000 ₫ một xe máy.', 3, 0], ['TH', 'c', 'Thu Hà', '11 thg 12', 'Sáng sớm còn mua được hải sản tươi nữa.', 6], ['MA', 'b', 'Minh Anh', '11 thg 12', 'Mùa này sóng có lớn không?', 0], ['QH', 'a', 'Quốc Huy', '11 thg 12', 'Buổi chiều hơi lớn, có trẻ nhỏ thì tắm buổi sáng.', 2, 3]],
  p8: [['MA', 'b', 'Minh Anh', '8 thg 12', 'Phòng có nhìn ra biển không bạn?', 1]],
};
STATE.say = () => ({});
/* Bản đang viết dở của từng bài, và trả lời ai; những bình luận đã thích; đã xoá hoặc đã báo cáo */
STATE.cw = () => ({});
STATE.clk = () => new Set();
STATE.cut = () => new Set();
const cw09 = (S, id) => S.cw[id] ??= { v: '', re: null, to: '' };
/* Câu trả lời đứng ngay dưới câu được trả lời */
const cms09 = (S, id) => {
  const l = [...(SH10[id]?.say || CM09[id] || []).map((c, i) => ({ k: id + '.' + i, who: c, at: c[3], txt: c[4], l: c[5] || 0, re: c[6] == null ? null : id + '.' + c[6] })), ...S.say[id] || []].filter(c => !S.cut.has(c.k) && !S.feed.mute.has(c.who[2]));
  return l.filter(c => !c.re).flatMap(c => [c, ...l.filter(x => x.re === c.k)]);
};
const list09 = (S, id) => cms09(S, id).map(c => {
  const on = S.clk.has(c.k);
  return `<article class="${c.re ? 're' : ''}">${ava(c.who[0], c.who[1])}<div><b>${c.who[2]}</b><small>${c.at}</small><p>${c.me ? esc(c.txt) : c.txt}</p><button type="button" ${a('re09', c.k)}>Trả lời</button>${c.me ? `<button type="button" ${a('rm09', c.k)}>Xoá</button>` : `<button type="button" ${a('bad09', c.k)}>Báo cáo</button>`}</div><button type="button" class="lk" aria-label="Thích bình luận của ${c.who[2]}" aria-pressed="${on}" ${a('clk09', c.k)}>${I('heart', on ? 1 : 0)}${c.l + on || ''}</button></article>`;
}).join('');
const bar09 = (S, id) => {
  const { v, to } = cw09(S, id);
  return `<footer class="sy10" data-id="${id}">${to ? `<p>Trả lời ${to}${ib('x', 'Thôi trả lời', a('re09'))}</p>` : ''}${ava('me')}<input aria-label="Viết bình luận" placeholder="Viết bình luận" maxlength="300" value="${esc(v)}">${ib('paper-plane-tilt', 'Gửi', `${v.trim() ? '' : 'disabled'} ${a('say09', id)}`, '', 1)}</footer>`;
};
const type09 = (app, e) => { const f = e.closest('.sy10'); if (!f) return; cw09(app.S, f.dataset.id).v = e.value; f.querySelector('[data-a*=say09]').disabled = !e.value.trim(); };

OVER.say09 = (S, id) => {
  const n = cms09(S, id).length, x = post(id) || mine14(S).find(p => p.id === id), on = S.feed.like.has(id);
  return `<section class="osheet s09" role="dialog" aria-label="Bình luận"><button type="button" class="hd56" aria-label="Đóng" ${a('close')}></button><div class="ac10"><button type="button" class="lk" aria-label="Thích bài" aria-pressed="${on}" ${a('like09', id)}>${I('heart', on ? 1 : 0)}${x.l + on}</button><b>${n ? n + ' bình luận' : 'Bình luận'}</b>${x.me == null && !x.mine ? ib('flag', 'Báo cáo bài', a('report', id)) : ''}</div>
<div class="cm10" data-k="cm09">${n ? list09(S, id) : `<div class="state">${mascot('hi', 'still')}<b>Chưa có bình luận nào</b></div>`}</div>${bar09(S, id)}</section>`;
};

/* Bài check-in đầy đủ */
const MARK09 = ['Đồ ăn', 'Giá cả', 'Không gian', 'Dịch vụ'];
STATE.po = () => 'p2';
SCREEN.post = S => {
  const id = S.po, p = post(id), on = S.feed.like.has(id), sv = S.feed.save.has(id), fol = S.fol.has(p.who[2]), n = cms09(S, id).length;
  return `<div class="sh10 p09"><div class="bar10">${ib('arrow-left', 'Quay lại', a('back'))}<b aria-hidden="true">${p.place}</b>${ib('dots-three', 'Tuỳ chọn', p.mine ? a('menu50', id) : a('menu09'), 'dots')}</div>
<div class="scroll main" data-k="p09">${p.mine ? `<div class="ph10 my50"><div class="pics" data-k="my${id}">${p.phs.map(x => shot50(x, p.place, date50(p.ck.d))).join('')}</div>${p.phs.length > 1 ? `<span class="dots" aria-hidden="true">${p.phs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}${S.st50 === id ? `<span class="st50 ${S.new50 ? 'go' : ''}" aria-hidden="true"><b>Đã tới</b>${date50(p.ck.d)}</span>` : ''}</div>` : `<div class="ph10" role="img" aria-label="Ảnh chụp tại ${p.place}" ${IMG(p.ph)}></div>`}
<div class="tk10"><div><button type="button" class="pl09" ${p.own ? 'disabled' : a('place06', p.place)}><h1>${p.place}</h1><p>${[p.r && star(p.r, p.n), p.mine ? p.dist : p.km + ' km'].filter(Boolean).join('<u></u>')}</p><p>${p.ad}</p></button>
<dl aria-label="Điểm ${p.who[2]} chấm">${marks50(p).map(([t, v]) => `<div><dt>${t}</dt><dd>${v}${I('star', 1)}</dd></div>`).join('')}</dl>
<div class="by10"><button type="button" ${p.mine ? a('go', 'me', 'Tài khoản') : a('user08', p.who[2])}>${ava(p.who[0], p.who[1])}<span><b>${p.who[2]}</b>${p.when}</span></button>${p.mine ? '' : `<button type="button" class="btn tonal" aria-pressed="${fol}" ${a('fol10', p.who[2])}>${fol ? 'Đang theo dõi' : 'Theo dõi'}</button>`}</div></div></div>
<div class="ac10"><button type="button" class="lk" aria-label="Thích" aria-pressed="${on}" ${a('like', id)}>${I('heart', on ? 1 : 0)}${p.l + on}</button><button type="button" aria-label="Bình luận, ${n}" ${a('says10')}>${I('chat-circle')}${n}</button><button type="button" aria-label="Gửi cho bạn bè" ${a('send09', id)}>${I('paper-plane-tilt')}</button><button type="button" class="sv" aria-label="Lưu" aria-pressed="${sv}" ${a('save', id)}>${I('bookmark-simple', sv ? 1 : 0)}</button></div>
${p.txt ? p.mine ? `<div class="tx10">${p.txt}</div>` : `<p class="tx10">${p.txt}</p>` : ''}${cost50(p)}
${p.mine ? '' : `<div class="go10"><button type="button" class="btn primary" ${a('add09')}>${I('plus')}Thêm vào chuyến đi</button></div>`}
<section class="cm10"><h2>Bình luận</h2>${n ? list09(S, id) : '<p>Chưa có bình luận nào.</p>'}</section></div>${bar09(S, id)}</div>`;
};
SCREEN.post.after = app => past10(app);
SCREEN.post.scroll = (app, e) => { if (e.matches('.main')) past10(app); SCREEN.explore.scroll(app, e); };
SCREEN.post.input = type09;
OVER.menu09 = (S, { at }) => pop63([['eye-slash', 'Ẩn bài này', a('hide09', 'hide')], ['user-minus', 'Ẩn bài của ' + post(S.po).who[2], a('hide09', 'mute')], ['flag', 'Báo cáo', a('report', S.po)]], `right:${at.r}px;top:${at.b}px`);
OVER.bad09 = () => `<section class="dialog dlg" role="alertdialog" aria-label="Báo cáo bình luận"><b>Báo cáo bình luận này?</b><p>Bình luận sẽ được gửi đi kiểm duyệt và ẩn khỏi máy bạn. Người viết không biết ai báo cáo.</p><div class="acts"><button type="button" class="btn text" ${a('back09')}>Huỷ</button><button type="button" class="btn destructive" ${a('badok09')}>Báo cáo</button></div></section>`;

/* Đưa nơi trong bài vào phần chưa xếp giờ của một chuyến chưa đi xong */
OVER.add09 = S => {
  const { place } = post(S.po), l = keys11(S).filter(k => S.jobs[k].cur && !gone11(S.jobs[k])).reverse();
  return sheet63('Thêm vào chuyến nào?', place, l.length ? rows63(l.map(k => { const j = S.jobs[k], on = has09(j, place); return [city11(j), on ? 'Đã có nơi này' : when11(j), a('put09', k), on]; })) : `<p class="nt14">Bạn chưa có chuyến nào sắp đi.</p><button type="button" class="btn primary block" ${a('new11')}>${I('sparkle', 1)}Lên lịch với AI</button>`, 's13');
};
const has09 = (j, n) => [...j.cur.ideas, ...j.cur.days.flat().map(raw58)].some(x => x === n);

/* Gửi cho bạn bè hoặc nhóm của chuyến đi, chọn được nhiều nơi nhận */
const PAL09 = [['MA', 'b', 'Minh Anh'], ['QH', 'a', 'Quốc Huy'], ['TH', 'c', 'Thu Hà'], ['NP', 'c', 'Nam Phong']];
const to09 = S => [...keys11(S).filter(k => S.jobs[k].cur && mem22(S.jobs[k]).length > 1).reverse().map(k => [city11(S.jobs[k]), `Nhóm ${mem22(S.jobs[k]).length} người`, `<i ${IMG(cover11(S.jobs[k]))}></i>`, 'g:' + k]), ...PAL09.filter(p => !S.blk.has(p[2])).map(p => [p[2], 'Bạn bè', ava(p[0], p[1]), 'd:' + p[2]])];
OVER.send09 = S => {
  const on = S.sd09;
  return sheet63('Gửi cho ai?', '', `<div class="to09" data-k="to09">${to09(S).map(([n, t, im], i) => `<button type="button" role="checkbox" aria-checked="${on.has(i)}" ${a('to09', i)}>${im}<span><b>${n}</b>${t}</span><u>${on.has(i) ? I('check') : ''}</u></button>`).join('')}</div><div class="two"><button type="button" class="btn tonal" ${a('copy14')}>${I('copy')}Chép link</button><button type="button" class="btn primary" ${on.size ? a('sent09') : a('link13')}>${on.size ? `${I('paper-plane-tilt')}Gửi${on.size > 1 ? ` ${on.size} nơi` : ''}` : `${I('share-network')}Gửi cách khác`}</button></div>`, 's13');
};

/* Vẽ lại cả màn lẫn tấm bình luận đang mở */
const draw09 = app => { app.draw(); if (app.over?.n === 'say09') still58(app, 'say09', app.S.cid); };
const find09 = (app, k) => cms09(app.S, app.S.cid).find(c => c.k === k);
const focus09 = app => { if (!app.quiet) app.el.querySelector(`${app.over ? '.lov ' : ''}.sy10 input`)?.focus({ preventScroll: true }); };
STATE.cid = () => '';
Object.assign(ACT, {
  post09(app, id) { const { S } = app; S.po = S.cid = id; app.stack.push({ n: 'post', s: { po: id, cid: id } }); app.draw(); app.el.querySelector('.p09 .main').scrollTop = 0; past10(app); },
  says09(app, id) { app.S.cid = id; app.open('say09', id); },
  like09(app, id) { flip(app.S.feed.like, id); draw09(app); },
  says10(app) { app.el.querySelector('.cm10').scrollIntoView({ block: 'end', behavior: app.quiet ? 'instant' : 'smooth' }); focus09(app); },
  say09(app, id) {
    const { S } = app, w = cw09(S, id), k = `${id}.m${++uid}`;
    (S.say[id] ??= []).push({ k, who: ['me', '', 'Bạn'], at: 'Vừa xong', txt: w.v.trim(), l: 0, re: w.re, me: 1 });
    S.cw[id] = undefined; draw09(app);
    const e = app.el.querySelector(`${app.over ? '.lov ' : ''}.cm10 [data-a*="rm09"][data-a*="${k}"]`)?.closest('article'); e?.scrollIntoView({ block: 'nearest', behavior: app.quiet ? 'instant' : 'smooth' }); focus09(app);
  },
  re09(app, k) { const { S } = app, w = cw09(S, S.cid), c = typeof k === 'string' && find09(app, k); Object.assign(w, c ? { re: c.re || c.k, to: c.me ? 'bình luận của bạn' : c.who[2] } : { re: null, to: '' }); draw09(app); focus09(app); },
  clk09(app, k) { flip(app.S.clk, k); draw09(app); },
  /* Xoá một câu thì các câu trả lời của nó cũng không hiện */
  rm09(app, k) { const { S } = app, w = cw09(S, S.cid); S.cut.add(k); if (w.re === k) Object.assign(w, { re: null, to: '' }); draw09(app); app.toast('Đã xoá bình luận', () => { S.cut.delete(k); draw09(app); }); },
  bad09(app, k) { const { S } = app; S.bad = { k, sheet: app.over?.n === 'say09' }; app.open('bad09'); },
  back09(app) { const { S } = app; app.close(); if (S.bad.sheet) app.open('say09', S.cid); },
  badok09(app) { const { S } = app; S.cut.add(S.bad.k); app.draw(); ACT.back09(app); app.toast('Đã gửi báo cáo'); },
  menu09(app, b) { app.open('menu09', { at: spot(app, b) }); },
  hide09(app, f) { app.stack.pop(); ACT[f](app, app.S.po); },
  add09(app) { app.open('add09'); },
  put09(app, k) { const { S } = app, j = S.jobs[k], { place } = post(S.po), { ideas } = j.cur; ideas.push(place); app.close(); app.toast(`Đã thêm vào chuyến ${city11(j)}, phần Chưa xếp giờ`, () => ideas.splice(ideas.lastIndexOf(place), 1)); },
  /* Mở từ một bài, một chuyến được chia sẻ hoặc một địa điểm */
  send09(app, id) { const { S } = app; S.it09 = typeof id === 'string' ? { post: id } : app.top().n === 'place' ? { place: S.pl.n } : { post: S.sh.id }; S.sd09 = new Set(); app.open('send09'); },
  to09(app, i) { flip(app.S.sd09, i); still58(app, 'send09'); app.el.querySelectorAll('.to09 button')[i].focus({ preventScroll: true }); },
  sent09(app) { const { S } = app, l = [...S.sd09].map(i => to09(S)[i]).map(x => { put03(S, x[3], { ...S.it09 }); return x[0]; }); app.close(); app.toast(l.length > 1 ? `Đã gửi tới ${l.length} nơi` : `Đã gửi cho ${l[0]}`); },
});
const at09 = (id, f) => app => { ACT.post09(app, id); f?.(app); };
MAN.push(['09', 'Bài đăng và bình luận', 'explore', [
  ['', 'Bình luận ngay trên bảng tin', app => ACT.says09(app, 'p3')],
  ['b', 'Chưa có bình luận', app => ACT.says09(app, 'p4')],
  ['c', 'Trả lời một bình luận', app => { ACT.says09(app, 'p6'); ACT.re09(app, 'p6.3'); const i = app.el.querySelector('.lov .sy10 input'); i.value = 'Mình cũng đang định hỏi câu này'; type09(app, i); }],
  ['d', 'Bài đầy đủ', at09('p2')],
  ['e', 'Bình luận trong bài', at09('p2', app => ACT.says10(app))],
  ['f', 'Gửi cho bạn bè', at09('p2', app => { ACT.send09(app, 'p2'); ACT.to09(app, 1); ACT.to09(app, 2); })],
  ['g', 'Thêm nơi này vào chuyến đi', at09('p2', app => ACT.add09(app))],
  ['h', 'Báo cáo bình luận', app => { ACT.says09(app, 'p6'); ACT.bad09(app, 'p6.0'); }],
]]);
