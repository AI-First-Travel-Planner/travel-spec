/* RD-14 Chia sẻ chuyến đi: ba mức xem, chọn phần nào hiện với người xem, đăng lên Khám phá. Chuyến mới luôn là riêng tư */
const SEE14 = [['me', 'lock-simple', 'Riêng tư', 'Chỉ thành viên chuyến đi xem được.'], ['link', 'link-simple', 'Chỉ link', 'Ai có link đều xem được.'], ['all', 'globe-hemisphere-west', 'Công khai', 'Hiện ở Khám phá, mọi người xem và lưu được.']];
const see14 = j => j.see || 'me';
const show14 = j => j.show ??= { at: false, cost: false, pic: false };
/* Đã ghi chi tiêu thì lấy số đã chi, chưa thì lấy số ước tính */
const cost14 = j => spent22(j) ? `Đã chi ${money(spent22(j))}` : `Ước tính ${money(total(j.cur))}`;
const pics14 = (j, show) => [...new Set([cover11(j), ...(show.pic ? (j.cur.pics || []).map(x => x.p) : []), ...j.cur.days.flat().map(s => im13(raw58(s))).filter(Boolean)])].slice(0, 5);
const line14 = (j, show) => `${j.cur.days.length} ngày · ${j.cur.days.flat().length} điểm dừng${ppl(j) ? ` · ${ppl(j)} người` : ''}${show.at ? `<br>${when11(j)}` : ''}${show.cost ? `<br>${cost14(j)}` : ''}`;
/* Bài của mình trong bảng tin dựng thẳng từ chuyến đi, nên luôn khớp lịch trình và mức xem hiện tại */
const mine14 = S => keys11(S).filter(k => see14(S.jobs[k]) === 'all').map(k => { const j = S.jobs[k], show = show14(j); return { id: 'me-' + k, me: k, t: 0, km: city11(j) === S.feed.at ? 0 : 999, who: ['me', '', 'Bạn'], when: 'Vừa xong', title: city11(j), line: line14(j, show), txt: esc(j.txt || ''), pics: pics14(j, show), l: 0 }; });
OVER.mine14 = (S, { at }) => pop63([['pencil-simple', 'Sửa bài đăng', a('post14')], ['eye', 'Ai xem được', a('share14')]], `right:${at.r}px;${at.b + 120 > 690 ? `bottom:${Math.max(780 - at.t, 96)}px` : `top:${at.b}px`}`);

const what14 = show => ['Lịch trình', ...[['at', 'ngày đi'], ['cost', 'chi phí'], ['pic', 'ảnh kỷ niệm']].filter(([k]) => show[k]).map(x => x[1])].join(', ');
OVER.share14 = S => {
  const j = job(S), on = see14(j), can = !!j.cur;
  return sheet63('Chia sẻ chuyến đi', 'Ai xem được chuyến đi này?', `<div class="se14" role="radiogroup" aria-label="Ai xem được">${SEE14.map(([k, ic, n]) => `<button type="button" role="radio" aria-checked="${k === on}" ${can || k === 'me' ? '' : 'disabled'} ${a('see14', k)}>${I(ic, k === on && k !== 'link' ? 1 : 0)}${n}</button>`).join('')}</div>
<p class="nt14" role="status">${can ? SEE14.find(x => x[0] === on)[3] : 'Chọn xong lịch trình rồi mới chia sẻ được.'}</p>
${on === 'me' ? '' : `${rows63([['Người xem thấy gì', what14(show14(j)), a('what14')], ...(on === 'all' ? [['Xem bài đăng', 'Trong Khám phá', a('feed14')]] : [])])}<div class="two"><button type="button" class="btn tonal" ${a('copy14')}>${I('copy')}Chép link</button><button type="button" class="btn primary" ${a('link13')}>${I('share-network')}Gửi link</button></div><button type="button" class="btn text block" ${a('new14')}>Đổi link khác</button>`}`, 's13 s14');
};
/* Chuyến chưa kết thúc thì nhắc, vì ngày đi cho người lạ biết bạn đang ở đâu */
const tog14 = (j, show, f) => `<div class="tg14">${[['at', 'Ngày đi', gone11(j) ? when11(j) : 'Nên tắt tới khi bạn đi về'], ['cost', 'Chi phí', cost14(j)], ...(j.cur.pics?.length ? [['pic', 'Ảnh kỷ niệm', `${j.cur.pics.length} ảnh`]] : [])].map(([k, n, s]) => `<label class="switchrow"><span><b>${n}</b>${s}</span><input type="checkbox" class="switch" role="switch" ${show[k] ? 'checked' : ''} ${a(f, k)}></label>`).join('')}</div><p class="nt14">Ghi chú, tên thành viên và từng khoản chi không bao giờ hiện.</p>`;
OVER.what14 = S => sheet63('Người xem thấy gì?', 'Lịch trình luôn hiện', `${tog14(job(S), show14(job(S)), 'show14')}<button type="button" class="btn primary block" ${a('share14')}>Xong</button>`, 's13 s14');

SCREEN.post14 = S => {
  const j = job(S), { txt, show, edit } = S.p14, l = pics14(j, show);
  return `<div class="c64 p14"><header>${ib('x', 'Đóng', a('back'))}<h1>${edit ? 'Sửa bài đăng' : 'Đăng lên Khám phá'}</h1></header><div class="scroll" data-k="p14">
<div class="pic"><div class="pics" data-k="pics14">${l.map(p => `<i ${IMG(p)}></i>`).join('')}</div><div class="cap"><div><b>${city11(j)}</b>${line14(j, show)}</div>${l.length > 1 ? `<span class="dots" aria-hidden="true">${l.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : ''}</div></div>
<textarea rows="2" maxlength="300" aria-label="Lời kể" placeholder="Kể một câu về chuyến đi">${esc(txt)}</textarea>
<h2 class="sec">Người xem thấy gì?</h2>${tog14(j, show, 'draft14')}</div><footer class="ft31"><button type="button" class="btn primary block" ${a('send14')}>${edit ? 'Lưu' : 'Đăng'}</button></footer></div>`;
};
SCREEN.post14.input = (app, e) => { if (e.matches('textarea')) app.S.p14.txt = e.value; };
SCREEN.post14.scroll = (app, e) => { if (e.matches('.pics')) e.parentNode.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === Math.round(e.scrollLeft / e.clientWidth))); };

Object.assign(ACT, {
  share14(app) { app.close(); app.open('share14'); },
  see14(app, k) {
    const j = job(app.S), was = see14(j), lk = j.lk;
    if (k === was) return;
    if (k === 'all') return ACT.post14(app);
    j.see = k;
    /* Về riêng tư thì link đã gửi hết dùng được; bật lại là link mới */
    if (k === 'me') j.lk = (lk || 0) + 1;
    app.draw(); still58(app, 'share14');
    app.toast(k === 'me' ? 'Link đã gửi không mở được nữa' : was === 'all' ? 'Đã gỡ khỏi Khám phá' : 'Đã bật link', () => { j.see = was; j.lk = lk; if (app.over?.n === 'share14') still58(app, 'share14'); });
  },
  copy14(app) { app.toast('Đã chép link'); },
  new14(app) { const j = job(app.S), lk = j.lk; j.lk = (lk || 0) + 1; app.toast('Link cũ không mở được nữa', () => { j.lk = lk; }); },
  what14(app) { app.close(); app.open('what14'); },
  show14(app, k) { const s = show14(job(app.S)); s[k] = !s[k]; still58(app, 'what14'); app.el.querySelector(`.lov [data-a*='"${k}"']`).focus(); },
  post14(app) { const { S } = app, j = job(S); S.p14 = { txt: j.txt || '', show: { ...show14(j) }, edit: see14(j) === 'all' }; app.close(); app.stack.push({ n: 'post14' }); app.draw(); },
  draft14(app, k) { const { show } = app.S.p14; show[k] = !show[k]; app.draw(); },
  send14(app) {
    const { S } = app, j = job(S), { txt, show, edit } = S.p14, was = { see: j.see, show: j.show, txt: j.txt };
    Object.assign(j, { see: 'all', show, txt: txt.trim() }); ACT.back(app);
    app.toast(edit ? 'Đã lưu bài đăng' : 'Đã đăng lên Khám phá', () => Object.assign(j, was));
  },
  feed14(app) { app.close(); app.S.feed.tab = 1; ACT.go(app, 'explore'); pager(app).children[1].scrollTop = 0; },
  mine14s(app, k) { app.S.job = k; ACT.share14(app); },
  mine14(app, k, b) { app.S.job = k; app.open('mine14', { at: spot(app, b) }); },
});
const on14 = (k, f) => app => { open11(k, 'manage')(app); ACT.share14(app); f?.(app); };
const all14 = app => { ACT.see14(app, 'all'); app.S.p14.txt = 'Đi vừa đủ, sáng ra biển, chiều lên Sơn Trà.'; };
MAN.push(['14', 'Chia sẻ chuyến đi', 'home', [
  ['', 'Riêng tư', on14('dn')],
  ['b', 'Chỉ link', on14('dn', app => { ACT.see14(app, 'link'); app.clear(); })],
  ['c', 'Người xem thấy gì', on14('vt', app => { ACT.see14(app, 'link'); ACT.what14(app); app.clear(); })],
  ['d', 'Đăng lên Khám phá', on14('dn', app => { all14(app); ACT.draft14(app, 'cost'); })],
  ['e', 'Công khai', on14('dn', app => { all14(app); ACT.send14(app); ACT.share14(app); app.clear(); })],
  ['f', 'Bài của bạn trong Khám phá', on14('dn', app => { all14(app); ACT.draft14(app, 'cost'); ACT.send14(app); ACT.feed14(app); app.clear(); })],
  ['g', 'Chưa có lịch trình', on14('hue')],
]]);
