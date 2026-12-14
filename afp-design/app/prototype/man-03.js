/* RD-03 Trò chuyện. Bố cục theo OnDetour: danh sách có tab, mỗi chuyến đi một nhóm chat, gọi @La Cà để hỏi. Thêm của travel-connect: bình chọn của nhóm bầu ngay trong chat, bài và nơi gửi từ màn khác hiện thành thẻ. La Cà trong nhóm chỉ trả lời từ lịch trình và sổ chi của chuyến, không tự sửa gì */
const BOT03 = '@La Cà';
const HELLO03 = j => [{ sys: 'Đã tạo nhóm chat cho chuyến đi' }, { w: 'ai', t: `Chào cả nhóm, mình là La Cà. Gọi ${BOT03} để hỏi về lịch trình, quán ăn hay chi tiêu của chuyến ${city11(j)} nhé.` }];
/* Khoá: g:mã chuyến là nhóm, d:tên là nhắn riêng. m: w là tên người gửi, 0 là mình; at là ngày, h là giờ; n để xếp cuộc mới lên trên */
STATE.ct = () => ({
  t: 0, q: null, tx: {}, re: {}, off: new Set(), l: {
    'g:dn': { seed: 1, n: -2, un: 2, m: [
      { sys: 'Đã tạo nhóm chat cho chuyến đi', at: '10 thg 12' }, { w: 'ai', at: '10 thg 12', h: '20:15', t: `Chào cả nhóm, mình là La Cà. Gọi ${BOT03} để hỏi về lịch trình, quán ăn hay chi tiêu của chuyến Đà Nẵng nhé.` },
      { w: 'Minh Anh', at: 'Hôm qua', h: '21:05', t: 'Mình đổi giờ Cầu Rồng một chút cho kịp bữa tối nhé' }, { w: 0, at: 'Hôm qua', h: '21:08', t: 'Được đó, đi sau bữa tối cho đỡ vội', lk: ['Minh Anh'] },
      { w: 'Minh Anh', at: 'Hôm nay', h: '07:50', poll: 'Tối nay ăn ở đâu?' }, { w: 'Minh Anh', at: 'Hôm nay', h: '08:12', t: 'Ngày cuối mình ghé Sơn Trà nhé, đường đẹp lắm' }] },
    'd:Quốc Huy': { seed: 1, n: -1, un: 1, m: [{ w: 'Quốc Huy', at: 'Hôm nay', h: '08:30', t: 'Mình thấy lời mời đi Đà Nẵng rồi, để xem lịch làm rồi trả lời nhé' }] },
    'd:Minh Anh': { seed: 1, n: -3, un: 0, m: [{ w: 'Minh Anh', at: '10 thg 12', h: '12:40', post: 'p2' }, { w: 'Minh Anh', at: '10 thg 12', h: '12:41', t: 'Quán này ngon, hôm nào mình dẫn bạn đi' }, { w: 0, at: '10 thg 12', h: '13:02', t: 'Nhìn ngon quá, đi sớm cho khỏi chờ nhé' }] },
    'g:vt': { seed: 1, n: -4, un: 0, m: [{ w: 'Quốc Huy', at: '8 thg 11', h: '19:20', pic: 'haidang' }, { w: 'Quốc Huy', at: '8 thg 11', h: '19:20', t: 'Gửi cả nhà ảnh trên hải đăng' }, { w: 'Thu Hà', at: '8 thg 11', h: '20:01', t: 'Chuyến sau rủ thêm Minh Anh nhé', lk: ['Quốc Huy'] }, { w: 0, at: '8 thg 11', h: '20:05', t: 'Nhất trí' }] },
  },
});
STATE.on03 = () => '';
STATE.f03 = () => null;

const k03 = key => key.slice(2);
const job03 = (S, key) => key[0] === 'g' ? S.jobs[k03(key)] : null;
const name03 = (S, key) => { const j = job03(S, key); return j ? city11(j) : k03(key); };
const face03 = (S, key) => { const j = job03(S, key); return j ? `<i ${IMG(cover11(j))}></i>` : face36(k03(key)); };
const with03 = j => mem22(j).filter((n, i) => !i || acc13(j)[n]);
/* Chuyến có người đi cùng thì luôn có nhóm; chuyến đi một mình chỉ hiện khi đã mở chat */
const all03 = S => {
  keys11(S).forEach(k => { const j = S.jobs[k]; if (j.cur && with03(j).length > 1) S.ct.l['g:' + k] ??= { n: -9, un: 0, m: HELLO03(j) }; });
  return Object.entries(S.ct.l).filter(([k, c]) => c.m.length && (S.home.mine || !c.seed) && (k[0] === 'g' ? job03(S, k) : !S.blk.has(k03(k)))).sort((x, y) => y[1].n - x[1].n);
};
const unread03 = S => all03(S).some(([k, c]) => c.un && !S.ct.off.has(k));
const word03 = (S, m) => m.sys || (m.gone ? 'Tin nhắn đã thu hồi' : m.poll ? `Bình chọn: ${esc(m.poll.q || m.poll)}` : m.pic ? 'Đã gửi một ảnh' : m.place ? `Đã gửi ${esc(m.place)}` : m.post ? `Đã gửi ${post(m.post)?.place ? 'bài ở ' + post(m.post).place : 'một chuyến đi'}` : m.w === 'ai' ? m.t : esc(m.t));
const who03 = w => w === 'ai' ? 'La Cà' : w || 'Bạn';
const av03 = w => w === 'ai' ? `<span class="ava bot03">${LaCa.dau('chibi')}</span>` : w ? face36(w) : ava('me');

const row03 = (S, key, c) => {
  const m = c.m.at(-1), un = c.un;
  return `<button type="button" class="rw03 ${un ? 'un' : ''}" ${a('chat03', key)}>${face03(S, key)}<span><b>${name03(S, key)}</b><small>${m.sys || (key[0] === 'd' && m.w) ? '' : who03(m.w) + ': '}${word03(S, m)}</small></span><span class="rt03"><time>${!m.at ? '' : m.at === 'Hôm nay' ? m.h : m.at}</time>${un ? `<em aria-label="${un} tin chưa đọc">${un}</em>` : S.ct.off.has(key) ? I('moon', 1) : ''}</span></button>`;
};
/* Tìm theo tên cuộc trò chuyện và theo lời nhắn */
const find03 = S => {
  const q = bare18(S.ct.q || ''), l = all03(S);
  if (!q) return '';
  const n = l.filter(([k]) => bare18(name03(S, k)).includes(q)), m = l.flatMap(([k, c]) => hit03(S, c, q).map(([x, i]) => `<button type="button" class="rw03" ${a('at03', k, i)}>${face03(S, k)}<span><b>${name03(S, k)}</b><small>${who03(x.w)}: ${word03(S, x)}</small></span><span class="rt03"><time>${x.at || ''}</time></span></button>`));
  return n.length || m.length ? `${n.length ? `<h2 class="sec">Cuộc trò chuyện</h2>${n.map(([k, c]) => row03(S, k, c)).join('')}` : ''}${m.length ? `<h2 class="sec">Tin nhắn</h2>${m.join('')}` : ''}` : `<div class="state">${mascot('oops', 'still')}<b>Không tìm thấy</b><p>Thử một tên hoặc từ khác nhé.</p></div>`;
};
const hit03 = (S, c, q) => c.m.map((m, i) => [m, i]).filter(([m]) => !m.sys && !m.gone && bare18(m.t || m.poll?.q || (typeof m.poll === 'string' && m.poll) || m.place || '').includes(q)).reverse();
const look03 = (q, label, off) => `<header class="lk03">${ib('arrow-left', 'Thôi tìm', a(off))}<label>${I('magnifying-glass')}<input class="qq03" type="text" maxlength="40" aria-label="${label}" placeholder="${label}" value="${esc(q)}"></label></header>`;
SCREEN.social = S => {
  const { t, q } = S.ct, all = all03(S), l = [() => 1, ([, c]) => c.un, ([k]) => k[0] === 'g', ([k]) => k[0] === 'd'].map(f => all.filter(f));
  const none = [['Chưa có cuộc trò chuyện nào', 'Mỗi chuyến đi chung có một nhóm chat. Mời người đi cùng để bắt đầu.'], ['Bạn đã đọc hết', ''], ['Chưa có nhóm nào', 'Mời người đi cùng, chuyến đó sẽ có nhóm chat.'], ['Chưa có tin nhắn riêng', 'Chạm nút viết ở trên để nhắn cho một người.']][t];
  if (q != null) return `<div class="c64 l03">${look03(q, 'Tìm tên hoặc tin nhắn', 'shut03')}<div class="scroll fd03" data-k="fd03">${find03(S)}</div></div>`;
  return `<div class="c64 l03"><header><h1>Trò chuyện</h1>${ib('magnifying-glass', 'Tìm trong trò chuyện', a('look03'))}${ib('note-pencil', 'Nhắn tin mới', a('new03'))}</header>
<div class="tb36" role="tablist">${['Tất cả', 'Chưa đọc', 'Nhóm', 'Tin nhắn'].map((n, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('t03', i)}>${n}</button>`).join('')}</div>
<div class="scroll" data-k="l03${t}" role="tabpanel">${!t && ACT.ask28 ? `<button type="button" class="rw03" ${a('ask28')}>${av03('ai')}<span><b>La Cà</b><small>Trợ lý AI của riêng bạn</small></span></button>` : ''}${l[t].map(([k, c]) => row03(S, k, c)).join('') || `<div class="state">${mascot('hi', 'still')}<b>${none[0]}</b>${none[1] ? `<p>${none[1]}</p>` : ''}</div>`}</div></div>${NAV(3)}`;
};
SCREEN.social.input = (app, e) => { if (e.matches('.qq03')) { app.S.ct.q = e.value; app.el.querySelector('.fd03').innerHTML = find03(app.S); } };
OVER.new03 = S => sheet63('Nhắn cho ai?', '', `<div class="to09" data-k="new03">${[...new Set([...S.fol, ...PAL09.map(p => p[2])])].filter(n => !S.blk.has(n)).map(n => `<button type="button" ${a('chat03', 'd:' + n)}>${face36(n)}<span><b>${n}</b>@${USERS13[n]}</span>${I('caret-right')}</button>`).join('')}</div>`, 's13');

/* Trong một cuộc trò chuyện */
const ASK03 = ['Hôm nay đi đâu?', 'Bữa tới ăn ở đâu?', 'Cả nhóm đã chi bao nhiêu?'];
const card03 = (S, m) => {
  if (m.poll) { const i = poll13(S).findIndex(p => p === m.poll || p.q === m.poll); return i < 0 ? '<p class="bb03 off">Bình chọn đã bị xoá</p>' : card13(S, poll13(S)[i], i); }
  if (m.pic) return `<button type="button" class="im03" aria-label="Mở ảnh" ${IMG(m.pic)} ${a('pic03', S.ct.l[S.on03].m.indexOf(m))}></button>`;
  const p = m.post && post(m.post), n = m.place ? esc(m.place) : p.place || p.title, im = p ? p.phs?.[0] || p.ph || p.pics[0] : im13(m.place);
  return `<button type="button" class="cd03 ${im ? '' : 'nt03'}" ${m.own ? 'disabled' : m.place ? a('place06', m.place) : p.place ? a('post09', m.post) : a('see10', m.post)}><i ${im ? IMG(im) : ''}>${im ? '' : I('map-pin')}</i><b>${n}</b><span>${p ? `${p.place ? 'Check-in' : 'Chuyến đi'} của ${p.who[2]}` : m.sub || 'Địa điểm'}</span></button>`;
};
const say03 = (S, m, i, l) => {
  if (m.sys) return `<p class="sy03">${m.sys}</p>`;
  const me = !m.w, g = S.on03[0] === 'g', same = x => x && !x.sys && x.w === m.w && x.at === m.at, first = !same(l[i - 1]), last = !same(l[i + 1]), lk = m.lk || [];
  const q = m.re != null && l[m.re], body = m.gone ? '<p class="bb03 off">Tin nhắn đã thu hồi</p>' : m.t ? `<button type="button" class="bb03" aria-haspopup="menu" ${a('tap03', i)}>${q ? `<q>${who03(q.w)}: ${word03(S, q)}</q>` : ''}<span>${m.w === 'ai' ? m.t : esc(m.t).replace(BOT03, `<b>${BOT03}</b>`)}</span>${m.ls ? `<ul>${m.ls.map(([h, n]) => `<li><time>${h}</time>${n}</li>`).join('')}</ul>` : ''}</button>` : card03(S, m);
  return `<div class="ms03 ${me ? 'mi03' : ''} ${last ? 'la03' : ''}" id="ms03-${i}">${me || !g && m.w !== 'ai' ? '' : last ? av03(m.w) : '<span class="sp03"></span>'}<div>${first && !me && g ? `<small>${who03(m.w)}</small>` : ''}${body}${lk.length ? `<em aria-label="${lk.length} lượt thả tim">${I('heart', 1)}${lk.length > 1 ? lk.length : ''}</em>` : ''}${m.go ? `<button type="button" class="btn tonal" ${a('go03', m.go[0])}>${m.go[1]}</button>` : ''}</div></div>`;
};
/* Gõ @ thì hiện người để gọi; đã gọi La Cà thì hiện câu hỏi mẫu */
const tip03 = S => {
  const key = S.on03, v = S.ct.tx[key] || '', j = job03(S, key), c = S.ct.l[key], at = v.match(/(^|\s)@([^@]*)$/);
  if (!j || c.wait) return '';
  if (v.trim() === BOT03 || !v && c.m.at(-1)?.w === 'ai') return ASK03.map(x => `<button type="button" class="chip" ${a('ask03', x)}>${I('sparkle')}${x}</button>`).join('');
  return at ? ['La Cà', ...Object.keys(acc13(j)).filter(n => mem22(j).includes(n))].filter(n => bare18(n).startsWith(bare18(at[2]))).map(n => `<button type="button" class="chip" ${a('tag03', n)}>@${n}</button>`).join('') : '';
};
SCREEN.chat = S => {
  const key = S.on03, j = job03(S, key), c = S.ct.l[key], n = name03(S, key), v = S.ct.tx[key] || '', re = S.ct.re[key], no = !j && S.blk.has(n); if (j) S.cur63 = true;
  if (S.f03 != null) return `<div class="c64 c03">${look03(S.f03, 'Tìm trong cuộc này', 'shutin03')}<div class="scroll fd03" data-k="fi03">${in03(S)}</div></div>`;
  let day = '';
  return `<div class="c64 c03"><header>${ib('arrow-left', 'Quay lại', a('back'))}<button type="button" class="wh03" aria-haspopup="dialog" ${a('info03')}>${face03(S, key)}<span><b>${n}</b>${j ? `${with03(j).length} thành viên` : '@' + USERS13[n]}</span></button>${ib('magnifying-glass', 'Tìm trong cuộc này', a('lookin03'))}${ib('info', 'Thông tin', a('info03'))}</header>
<div class="scroll" data-k="c03${key}" role="log">${c.m.length ? c.m.map((m, i) => `${m.at && m.at !== day ? `<h2 class="dy03">${day = m.at}</h2>` : ''}${say03(S, m, i, c.m)}`).join('') : `<div class="state">${face03(S, key)}<b>${n}</b><p>Gửi lời chào để bắt đầu.</p></div>`}${c.wait ? `<div class="ms03 la03">${av03('ai')}<div><p class="bb03 ty03" role="status" aria-label="La Cà đang trả lời"><i></i><i></i><i></i></p></div></div>` : ''}</div>
${no ? `<footer class="no03"><span>Bạn đã chặn ${n}</span><button type="button" class="btn tonal" ${a('free03')}>Bỏ chặn</button></footer>` : `<div class="rail tp03">${tip03(S)}</div>${re != null && c.m[re] ? `<div class="re03"><span><b>Trả lời ${who03(c.m[re].w)}</b>${word03(S, c.m[re])}</span>${ib('x', 'Thôi trả lời', a('unre03'))}</div>` : ''}
<form class="sn03" onsubmit="return false">${ib('paperclip', 'Gửi kèm', a('clip03'))}<input aria-label="Nhắn tin" placeholder="Nhắn tin" autocomplete="off" enterkeyhint="send" maxlength="500" value="${esc(v)}"><button type="submit" class="go03" aria-label="Gửi" ${v.trim() ? '' : 'disabled'} ${a('send03')}>${I('paper-plane-tilt', 1)}</button></form>`}</div>`;
};
const in03 = S => { const q = bare18(S.f03); if (!q) return ''; const l = hit03(S, S.ct.l[S.on03], q); return l.map(([m, i]) => `<button type="button" class="rw03" ${a('at03', S.on03, i)}>${av03(m.w)}<span><b>${who03(m.w)}</b><small>${word03(S, m)}</small></span><span class="rt03"><time>${m.at || ''}</time></span></button>`).join('') || `<div class="state">${mascot('oops', 'still')}<b>Không tìm thấy</b><p>Thử một từ khác nhé.</p></div>`; };
/* Có tin mới hoặc vừa mở thì về cuối; mở từ kết quả tìm thì tới đúng tin đó */
SCREEN.chat.after = app => {
  const { S } = app, e = app.el.querySelector('.c03 .scroll'); if (S.go03 == null || S.f03 != null) return;
  if (S.go03 < 0) { e.scrollTop = e.scrollHeight; document.fonts.ready.then(() => { e.scrollTop = e.scrollHeight; }); } else { const m = e.querySelector('#ms03-' + S.go03); e.scrollTop = m.offsetTop - 240; m.classList.add('now'); }
  S.go03 = null;
};
SCREEN.chat.input = (app, e) => {
  const { S } = app;
  if (e.matches('.qq03')) { S.f03 = e.value; app.el.querySelector('.fd03').innerHTML = in03(S); return; }
  if (!e.closest('.sn03')) return;
  S.ct.tx[S.on03] = e.value; app.el.querySelector('.go03').disabled = !e.value.trim(); const low = low03(app), l = app.el.querySelector('.c03 .scroll'); app.el.querySelector('.tp03').innerHTML = tip03(S); if (low) l.scrollTop = l.scrollHeight;
};

/* La Cà trong nhóm: chỉ đọc dữ liệu của chuyến. Điều không có trong chuyến thì nói là chưa xác định */
const bot03 = (S, raw) => {
  const j = job(S), q = bare18(raw), is = r => r.test(q);
  if (!j.cur) return { t: 'Chuyến này chưa có lịch trình nên mình chưa trả lời được.' };
  const d = today11(j), l = j.cur.days, left = l[d]?.filter(s => s.t > 570), noon = /trua/.test(q), eve = /tối/i.test(raw.normalize('NFC')) || /toi nay/.test(q), eat = [...left || [], ...l.slice(Math.max(0, d + 1)).flat()].find(s => s.opts && (!noon || s.t < 900) && (!eve || s.t >= 900)), k = l.findIndex(x => x.includes(eat));
  if (is(/thoi tiet|mua khong|co mua|nang khong/)) return { t: 'Thời tiết mấy ngày này chưa xác định. Cả nhóm xem dự báo trước khi đi nhé.' };
  if (is(/da chi|chi tieu|bao nhieu|het tien|ngan sach/)) { const v = (j.cur.pay || []).reduce((s, x) => s + x.v, 0); return v ? { t: `Cả nhóm đã ghi ${money(v)} tiền chi.`, go: ['spend', 'Xem chi tiêu'] } : { t: 'Chuyến này chưa ghi khoản chi nào.', go: ['spend', 'Mở chi tiêu'] }; }
  if (is(/\b(doi|bo|them|doi gio|chuyen|xoa|sua)\b/)) return { t: 'Lịch trình chỉ đổi khi có người trong nhóm sửa. Bạn mở lịch trình để đổi nhé.', go: ['itinerary', 'Mở lịch trình'] };
  if (gone11(j)) return { t: 'Chuyến này đã đi xong nên không còn hoạt động nào.', go: ['itinerary', 'Xem lại lịch trình'] };
  if (is(/\b(quan|mon|bua|an (gi|o|toi|trua|sang))\b/)) return eat ? { t: `${noon ? 'Bữa trưa' : eve ? 'Bữa tối' : 'Bữa tới'} ở ${nameOf(eat)}, ${k === d ? 'hôm nay' : `ngày ${k + 1}`} lúc ${clock(eat.t)}.`, place: nameOf(eat), sub: ADDR[nameOf(eat)] } : { t: 'Lịch trình không còn bữa ăn nào.' };
  if (is(/di dau|hom nay|lich|tiep theo|ke tiep|may gio/)) return d < 0 ? { t: `Chuyến đi bắt đầu ngày ${dm(j.at || D63)}.`, go: ['itinerary', 'Mở lịch trình'] } : left.length ? { t: `Hôm nay còn ${left.length} nơi:`, ls: left.map(s => [clock(s.t), nameOf(s)]), go: ['itinerary', 'Mở lịch trình'] } : { t: 'Hôm nay không còn hoạt động nào.' };
  return { t: 'Mình chưa trả lời được câu này. Mình biết về lịch trình, bữa ăn và chi tiêu của chuyến.' };
};
/* Thêm một tin vào cuộc trò chuyện, dùng cho cả việc gửi từ màn khác */
const put03 = (S, key, m) => { const c = S.ct.l[key] ??= { n: 0, un: 0, m: key[0] === 'g' ? HELLO03(job03(S, key)) : [] }; c.m.push({ w: 0, at: 'Hôm nay', h: '09:30', ...m }); c.n = ++uid; c.seed = 0; if (S.on03 === key) S.go03 = -1; return c; };
/* Đang đọc ở cuối thì vẫn ở cuối khi ô bên dưới cao lên */
const low03 = app => { const e = app.el.querySelector('.c03 .scroll'); return e.scrollHeight - e.scrollTop - e.clientHeight < 24; };
const end03 = app => { if (!app.quiet) app.el.querySelector('.sn03 input')?.focus({ preventScroll: true }); };

OVER.tap03 = (S, { i, at }) => {
  const m = S.ct.l[S.on03].m[i], on = m.lk?.includes('Bạn');
  return pop63([['heart', on ? 'Bỏ tim' : 'Thả tim', a('love03', i)], ['quotes', 'Trả lời', a('reply03', i)], ['copy', 'Sao chép', a('copy03')], ...m.w === 'ai' ? [] : [m.w ? ['flag', 'Báo cáo', a('bad03', i), 0, 1] : ['trash', 'Thu hồi', a('undo03', i), 0, 1]]], `${m.w ? 'left:16px;justify-items:start' : 'right:16px'};${near(at, 230)}`);
};
OVER.bad03 = (S, i) => dlg31('Báo cáo tin nhắn này?', `Tin nhắn sẽ được gửi đi kiểm duyệt và ẩn khỏi máy bạn. ${S.ct.l[S.on03].m[i].w} không biết ai báo cáo.`, 'Huỷ', ['badok03', i], 'Báo cáo');
OVER.clip03 = S => pop63([['image', 'Ảnh', a('roll03')], ...job03(S, S.on03) ? [...job(S).cur ? [['map-pin', 'Nơi trong lịch trình', a('stops03')], ['chart-bar', 'Bình chọn', a('poll03')]] : [], ['sparkle', 'Hỏi La Cà', a('tag03', 'La Cà')]] : [['map-pin', 'Nơi đã lưu', a('stops03')]]], 'left:12px;bottom:88px;justify-items:start');
/* Nhóm thì gửi nơi trong lịch trình của chuyến, nhắn riêng thì gửi nơi mình đã lưu */
const spots03 = S => job03(S, S.on03) ? trip(S).days.map((l, d) => [`Ngày ${d + 1}`, l]).flatMap(([t, l]) => l.map(s => [raw58(s), `${t}, ${clock(s.t)}`, s.own])) : [...S.keep06].reverse().map(n => [n, full(n)]);
OVER.stops03 = S => { const l = spots03(S); return sheet63('Gửi nơi nào?', '', l.length ? `<div class="to09 tr06 st03" data-k="st03">${l.map(([n, t], i) => `<button type="button" ${a('place03', i)}>${pic13(S, n)}<span><b>${esc(n)}</b>${t}</span></button>`).join('')}</div>` : '<p class="nt14">Bạn chưa lưu nơi nào. Lưu một nơi ở Khám phá rồi gửi từ đây.</p>', 's13'); };
OVER.pic03 = (S, i) => { const m = S.ct.l[S.on03].m[i]; return `<div class="vw03" role="dialog" aria-label="Ảnh của ${who03(m.w)}">${ib('x', 'Đóng', a('close'))}<i ${IMG(m.pic)}></i><p>${who03(m.w)}, ${m.h} ${m.at}</p>${m.w ? '' : ib('trash', 'Thu hồi ảnh', a('undo03', i), 'rm03')}</div>`; };
OVER.info03 = S => {
  const key = S.on03, j = job03(S, key), n = name03(S, key), off = S.ct.off.has(key), row = (t, s, act) => [t, s, act];
  return sheet63(j ? `Nhóm ${n}` : n, j ? when11(j) : '@' + USERS13[n], `${rows63(j ? [...j.cur ? [row('Mở lịch trình', '', a('go03', 'itinerary'))] : [], row('Thành viên', `${with03(j).length} người trong nhóm`, a('go03', 'members'))] : [row('Xem trang cá nhân', '', a('user08', n))])}
<label class="switchrow sw03"><span><b>Tắt thông báo</b>Tin mới vẫn vào, không rung máy</span><input type="checkbox" class="switch" role="switch" ${off ? 'checked' : ''} ${a('off03')}></label>
${j ? '' : `<button type="button" class="btn text block red11" ${a('rm03')}>Xoá cuộc trò chuyện</button>${S.blk.has(n) ? '' : `<button type="button" class="btn text block red11" ${a('ban03')}>Chặn ${n}</button>`}`}`, 's13');
};

Object.assign(ACT, {
  t03(app, i) { app.S.ct.t = i; app.draw(); },
  look03(app) { app.S.ct.q = ''; app.draw(); if (!app.quiet) app.el.querySelector('.qq03').focus(); },
  shut03(app) { app.S.ct.q = null; app.draw(); },
  new03(app) { app.open('new03'); },
  /* key trống là nhóm của chuyến đang mở. Cuộc này đã mở ở dưới thì quay về đó, không chồng thêm */
  chat03(app, key, i) {
    const { S } = app; if (typeof key !== 'string') key = 'g:' + S.job;
    app.close(); S.f03 = null;
    const c = S.ct.l[key] ??= { n: -9, un: 0, m: key[0] === 'g' ? HELLO03(job03(S, key)) : [] }, k = k03(key), at = app.stack.findLastIndex(x => x.n === 'chat' && x.s.on03 === key);
    c.un = 0; S.go03 = typeof i === 'number' ? i : -1;
    if (at >= 0) { while (app.stack.length - 1 > at) Object.assign(S, app.stack.pop().w); Object.assign(S, app.stack[at].s); return app.draw(); }
    const was = { job: S.job, on03: S.on03 }, s = { on03: key, ...key[0] === 'g' ? { job: isNaN(k) ? k : +k } : {} };
    Object.assign(S, s); app.stack.push({ n: 'chat', s, w: was }); app.draw();
  },
  at03(app, key, i) { ACT.chat03(app, key, i); },
  lookin03(app) { app.S.f03 = ''; app.draw(); if (!app.quiet) app.el.querySelector('.qq03').focus(); },
  shutin03(app) { app.S.f03 = null; app.draw(); },
  send03(app) {
    const { S } = app, key = S.on03, { tx, re } = S.ct, t = (tx[key] || '').trim(); if (!t) return;
    const c = put03(S, key, { t, re: re[key] }); tx[key] = ''; delete re[key];
    const ask = key[0] === 'g' && bare18(t).includes('@la ca') && !c.wait; if (ask) c.wait = 1;
    app.draw(); end03(app); if (!ask) return;
    const done = () => { const was = S.job, k = k03(key); S.job = isNaN(k) ? k : +k; const { place, sub, ...r } = bot03(S, t.replace(/@la c[àa]/i, '')); S.job = was; c.wait = 0; put03(S, key, { w: 'ai', ...r }); if (place) put03(S, key, { w: 'ai', place, sub }); if (app.top().n === 'chat' && S.on03 === key) app.draw(); else c.un++; };
    if (app.quiet) done(); else setTimeout(done, 1200);
  },
  ask03(app, x) { app.S.ct.tx[app.S.on03] = `${BOT03} ${x}`; ACT.send03(app); },
  tag03(app, n) { const { S } = app, { tx } = S.ct, v = tx[S.on03] || ''; if (low03(app)) S.go03 = -1; app.close(); tx[S.on03] = (/(^|\s)@[^@]*$/.test(v) ? v.replace(/@[^@]*$/, '') : v && v.trimEnd() + ' ') + `@${n} `; app.draw(); end03(app); },
  tap03(app, i, b) { app.open('tap03', { i, at: spot(app, b) }); },
  love03(app, i) { const m = app.S.ct.l[app.S.on03].m[i], l = m.lk || []; m.lk = l.includes('Bạn') ? l.filter(x => x !== 'Bạn') : [...l, 'Bạn']; app.close(); app.draw(); },
  reply03(app, i) { if (low03(app)) app.S.go03 = -1; app.S.ct.re[app.S.on03] = i; app.close(); app.draw(); end03(app); },
  unre03(app) { delete app.S.ct.re[app.S.on03]; app.draw(); end03(app); },
  copy03(app) { app.close(); app.toast('Đã sao chép'); },
  undo03(app, i) { const m = app.S.ct.l[app.S.on03].m[i]; app.close(); m.gone = 1; app.draw(); app.toast('Đã thu hồi tin nhắn', () => { m.gone = 0; }); },
  bad03(app, i) { app.close(); app.open('bad03', i); },
  badok03(app, i) { const { S } = app, m = S.ct.l[S.on03].m[i]; Object.assign(m, { sys: 'Bạn đã báo cáo một tin nhắn' }); app.close(); app.draw(); app.toast('Đã gửi báo cáo'); },
  clip03(app) { app.open('clip03'); },
  roll03(app) { app.open('roll11', 'photo03'); },
  photo03(app, p) { put03(app.S, app.S.on03, { pic: p }); app.close(); app.draw(); },
  pic03(app, i) { app.open('pic03', i); },
  stops03(app) { app.open('stops03'); },
  place03(app, i) { const { S } = app; const [n, t, own] = spots03(S)[i]; put03(S, S.on03, { place: n, own, sub: job03(S, S.on03) ? t : '' }); app.close(); app.draw(); },
  poll03(app) { app.close(); ACT.new13p(app); },
  info03(app) { app.open('info03'); },
  go03(app, n) { const { S } = app; app.close(); S.cur63 = true; if (n === 'itinerary') return ACT.seeJob(app, S.job); ACT.go(app, n, ''); },
  off03(app) { flip(app.S.ct.off, app.S.on03); },
  free03(app) { const { S } = app, n = k03(S.on03); S.blk.delete(n); S.feed.mute.delete(n); app.draw(); app.toast(`Đã bỏ chặn ${n}`); },
  ban03(app) { app.S.us = { n: k03(app.S.on03), t: 0 }; app.open('block08'); },
  rm03(app) { const { S } = app, key = S.on03, c = S.ct.l[key]; app.close(); ACT.back(app); delete S.ct.l[key]; app.draw(); app.toast('Đã xoá cuộc trò chuyện', () => { S.ct.l[key] = c; }); },
});

const on03 = (key, f) => app => { ACT.go(app, 'social'); ACT.chat03(app, key); f?.(app); };
const type03 = (app, v) => key18(app, '.sn03 input', v);
MAN.push(['03', 'Trò chuyện', 'home', [
  ['', 'Danh sách', app => ACT.go(app, 'social')],
  ['b', 'Nhóm chat của chuyến, bình chọn', on03('g:dn')],
  ['c', 'Hỏi La Cà trong nhóm', on03('g:dn', app => ACT.ask03(app, ASK03[0]))],
  ['d', 'Gõ @ để gọi', on03('g:dn', app => type03(app, '@'))],
  ['e', 'Gửi kèm', on03('g:dn', app => ACT.clip03(app))],
  ['f', 'Gửi nơi trong lịch trình', on03('g:dn', app => ACT.stops03(app))],
  ['g', 'Nhắn riêng, bài được gửi', on03('d:Minh Anh')],
  ['h', 'Chạm một tin nhắn', on03('g:vt', app => tap(app, '[data-a*=tap03][data-a*=",2"]'))],
  ['i', 'Trả lời một tin', on03('g:vt', app => { ACT.reply03(app, 2); type03(app, 'Mình rủ bạn ấy rồi'); })],
  ['k', 'Thông tin nhóm', on03('g:dn', app => ACT.info03(app))],
  ['l', 'Nhắn tin mới', app => { ACT.go(app, 'social'); ACT.new03(app); }],
  ['m', 'Tìm tin nhắn', app => { ACT.go(app, 'social'); ACT.look03(app); key18(app, '.qq03', 'minh anh'); }],
  ['n', 'Tài khoản mới', app => { app.S.home.mine = false; ACT.go(app, 'social'); }],
]]);
