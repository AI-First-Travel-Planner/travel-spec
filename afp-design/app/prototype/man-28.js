/* RD-28 Trợ lý AI: hỏi đáp với La Cà, sửa lịch trình bằng câu nói, gửi ảnh, số lượt còn lại, ghi nhớ sở thích. La Cà chỉ đề xuất, lịch trình đổi khi người dùng đồng ý; không hiểu hoặc không làm được thì giữ nguyên và nói rõ. Câu trả lời là dữ liệu minh hoạ */
const MAX28 = 20;
/* trip là chuyến đang nói tới, null là hỏi chung. m: {me, pic} của người dùng, {say, …} của La Cà */
STATE.ai = () => ({ l: [], on: 0, left: MAX28, mem: false, notes: [], txt: '', pic: null, wait: 0 });
const chat28 = S => S.ai.l[S.ai.on];
const trip28 = S => S.jobs[chat28(S).trip]?.cur;
/* Câu có dấu thì so đúng dấu (muộn khác muốn, tối khác tôi); câu gõ không dấu thì so không dấu */
const has28 = (raw, ...l) => { const s = raw.toLowerCase().normalize('NFC').trim(), no = bare18(s) === s; return l.some(x => new RegExp(`(^|[^\\p{L}\\d])${no ? bare18(x) : x}($|[^\\p{L}\\d])`, 'u').test(s)); };

/* Nơi nên đi: tên, ảnh, vì sao */
const GO28 = {
  any: ['Cuối năm hợp đi ba nơi này. Bạn thích nơi nào?', [['Đà Lạt', 'dalat', 'Se lạnh, hợp cà phê và đi bộ'], ['Vũng Tàu', 'vungtau', 'Biển gần, hợp đi cuối tuần'], ['Hà Nội', 'hanoi', 'Trời lạnh, nhiều món nóng']]],
  sea: ['Tháng này biển phía Nam đang mùa khô. Mình gợi ý hai nơi.', [['Vũng Tàu', 'vungtau', 'Biển gần, hợp đi cuối tuần'], ['Hà Tiên', 'hatien', 'Biển êm, ít đông']]],
  cool: ['Muốn se lạnh thì bạn xem hai nơi này.', [['Đà Lạt', 'dalat', 'Mát quanh năm, nhiều rừng thông'], ['Hà Nội', 'hanoi', 'Đang mùa đông, hợp dạo phố cổ']]],
};
/* Ảnh mẫu trong máy: ảnh, tên nơi, thành phố */
const PIC28 = [['haidang', 'Hải đăng', 'Vũng Tàu'], ['hoianst', 'Phố cổ', 'Hội An'], ['sontra', 'Bán đảo Sơn Trà', 'Đà Nẵng'], ['tuongchua', 'Tượng Chúa Kitô', 'Vũng Tàu'], ['cham', 'Bảo tàng Chăm', 'Đà Nẵng']];
const START28 = { home: [['compass', 'Gợi ý nơi đi cuối tuần'], ['umbrella', 'Tháng này đi biển ở đâu?'], ['images', 'Ảnh này chụp ở đâu?']], trip: [['clock', 'Ngày 2 bắt đầu muộn hơn'], ['fork-knife', 'Đổi quán ăn ngày 1'], ['coffee', 'Ngày 2 đi nhẹ hơn']] };

/* Mỗi cách sửa nhận lịch trình hiện tại, trả về bản mới, hoặc null khi không làm được */
const copy28 = t => ({ ...t, days: t.days.map(copy65), bed: { ...t.bed }, spare: [...t.spare] });
/* Tính lại quãng đường của ngày vừa sửa, giữ phương tiện đang chọn; nơi mới đi cùng phương tiện với nơi trước nó. Đang đi bộ mà thành xa hơn 1 km thì đổi theo quãng đường */
const road28 = (S, x, d, t) => {
  const day = x.days[d], was = new Map(t.days.flat().filter(s => s.leg).map(s => [s.id, s.leg[1]]));
  day.forEach((s, i) => { if (s.leg && s.leg[0] !== day[i + 1]?.id) s.leg = null; });
  const r = day65(S, seed65(t), day); if (!r) return;
  fill65(day, r); let k;
  day.forEach(s => { if (!s.leg) return; k = was.get(s.id) ?? k; if (k != null && (k || parseFloat(s.leg[2]) <= 1)) s.leg = [s.leg[0], k, s.leg[2]]; });
};
const edit28 = (S, ds, f) => t => { const x = copy28(t); if (f(x) === false) return null; ds.forEach(d => road28(S, x, d, t)); return x; };
const put28at = (day, s) => { const at = day.findIndex(x => x.t > s.t); day.splice(at < 0 ? day.length : at, 0, s); };
/* Giờ cũ dùng được thì giữ, không thì tìm giờ trống gần nhất */
const fit28 = (s, day) => warn(s, day).some(w => !w.startsWith('Chưa')) ? free57(s, day) : s.t;
/* So hai bản: [tên, trước, sau] */
const diff28 = (p, q) => {
  const at = t => new Map(t.days.flatMap((l, d) => l.map(s => [s.id, { s, d }]))), A = at(p), B = at(q), l = [];
  A.forEach(({ s, d }, id) => {
    const y = B.get(id);
    if (!y) l.push([nameOf(s), `Ngày ${d + 1}`, q.spare.length > p.spare.length ? 'Để dự phòng' : 'Bỏ']);
    else if (y.s.o !== s.o) l.push([`Bữa ${s.t < 900 ? 'trưa' : 'tối'}`, nameOf(s), nameOf(y.s)]);
    else if (y.d !== d) l.push([nameOf(s), `Ngày ${d + 1}, ${clock(s.t)}`, `Ngày ${y.d + 1}, ${clock(y.s.t)}`]);
    else if (y.s.t !== s.t) l.push([nameOf(s), clock(s.t), clock(y.s.t)]);
  });
  B.forEach(({ s, d }, id) => { if (!A.has(id)) l.push([nameOf(s), '', `Ngày ${d + 1}, ${clock(s.t)}`]); });
  if (p.bed.o !== q.bed.o) l.push(['Chỗ ở', p.bed.opts[p.bed.o][0], q.bed.opts[q.bed.o][0]]);
  return l;
};
/* Số chặng chưa có quãng đường. Nhiều hơn trước thì tiền đi lại bị thiếu, không so được là bớt hay thêm */
const gap28 = t => t.days.reduce((r, day) => r + day.slice(1).filter((s, i) => day[i].leg?.[0] !== s.id || !parseFloat(day[i].leg[2])).length, 0);
/* Không làm được thì không tính lượt */
const keep28 = say => ({ say, free: 1 });

/* Câu hỏi về một chuyến đã có lịch trình */
const onTrip28 = (S, raw) => {
  const t = trip28(S), q = bare18(raw), n = q.match(/ngay (\d+)/), last = t.days.length - 1, now = today11(S.jobs[chat28(S).trip]), is = (...l) => has28(raw, ...l);
  const d = n ? n[1] - 1 : is('ngày đầu') ? 0 : is('ngày cuối') ? last : Math.min(S.day, last), day = t.days[d];
  if (!day) return keep28(`Chuyến này có ${last + 1} ngày, chưa có ngày ${d + 1}. Lịch trình giữ nguyên.`);
  const offer = (say, ds, f) => {
    if (ds.some(k => k < now)) return keep28('Ngày này đã qua nên mình không sửa được. Lịch trình giữ nguyên.');
    const run = edit28(S, ds, f), x = run(t), k = ds.at(-1);
    if (!x) return keep28('Mình chưa tìm được cách xếp hợp giờ. Lịch trình giữ nguyên.');
    const w = x.days[k].flatMap(s => { const y = t.days[k].find(z => z.id === s.id), old = y ? warn(y, t.days[k]) : []; return warn(s, x.days[k]).filter(v => !v.startsWith('Chưa') && !old.includes(v)).map(v => `${nameOf(s)}: ${v[0].toLowerCase() + v.slice(1)}`); });
    return { say, run, l: diff28(t, x), d: k, cost: gap28(x) > gap28(t) ? null : total(x) - total(t), w };
  };
  if (is('chi phí', 'ngân sách', 'bao nhiêu tiền', 'hết bao nhiêu')) return { say: `Chuyến này ước tính ${money(total(t))}${t.j.money ? `, ngân sách của bạn là ${money(t.j.money)}` : ''}.`, go: ['cost64', 'Xem chi phí'] };
  const hit = t.days.flatMap((l, k) => l.map(s => ({ s, k }))).filter(x => q.includes(bare18(raw58(x.s)))).sort((x, y) => raw58(y.s).length - raw58(x.s).length)[0];
  if (hit) {
    const { s, k } = hit, nm = nameOf(s), off = is('bỏ', 'xoá', 'xóa', 'không đi', 'thôi'), mv = n && d !== k && is('sang', 'qua', 'chuyển', 'dời', 'đổi');
    if (s.pin && (off || mv)) return keep28(`Bạn đã cố định ${nm} nên mình giữ nguyên. Bỏ cố định trước rồi nhờ mình đổi nhé.`);
    if (off) return offer(`Bỏ ${nm} khỏi ngày ${k + 1} nhé?`, [k], x => { x.days[k].splice(x.days[k].findIndex(y => y.id === s.id), 1); });
    if (mv) return offer(`Chuyển ${nm} sang ngày ${d + 1} nhé?`, [k, d], x => { const [y] = x.days[k].splice(x.days[k].findIndex(z => z.id === s.id), 1), at = fit28(y, x.days[d]); if (at == null) return false; y.t = at; y.leg = null; put28at(x.days[d], y); });
  }
  if (is('muộn', 'muộn hơn', 'trễ hơn', 'sớm', 'sớm hơn')) {
    const by = (is('sớm', 'sớm hơn') ? -1 : 1) * (+q.match(/(\d+) phut/)?.[1] || 60 * (+q.match(/(\d+) (tieng|gio)/)?.[1] || 1)), pin = day.filter(s => s.pin);
    return offer(`Dời ngày ${d + 1} ${by > 0 ? 'muộn' : 'sớm'} hơn ${long(Math.abs(by))} nhé?${pin.length ? ` ${pin.map(nameOf).join(', ')} đã cố định nên giữ giờ cũ.` : ''}`, [d], x => {
      const l = x.days[d].filter(s => !s.pin); l.forEach(s => { s.t += by; }); x.days[d].sort((p, r) => p.t - r.t);
      return l.length > 0 && l.every(s => s.t >= 300 && s.t + s.len <= 1410);
    });
  }
  if (is('chỗ ở', 'khách sạn', 'chỗ ngủ') && is('đổi', 'rẻ', 'khác')) {
    const { opts, o } = t.bed, k = opts.reduce((b, x, i) => x[1] < opts[b][1] ? i : b, 0);
    return k === o ? keep28('Chỗ ở này đang rẻ nhất trong các lựa chọn. Lịch trình giữ nguyên.') : offer('Mình tìm được chỗ ở rẻ hơn.', [0], x => { x.bed.o = k; });
  }
  if (is('quán', 'quán ăn', 'ăn trưa', 'ăn tối', 'bữa trưa', 'bữa tối', 'món')) {
    const l = day.filter(s => s.opts && !s.pin), s = is('tối') ? l.at(-1) : l[0], i = day.indexOf(s);
    const o = s && s.opts.map((x, k) => [x[1], k]).filter(([, k]) => k !== s.o && !used65(day, s, k)).sort((x, y) => x[0] - y[0])[0]?.[1];
    return o == null ? keep28(`Ngày ${d + 1} chưa có quán nào khác để đổi. Lịch trình giữ nguyên.`) : offer(`Đổi sang ${s.opts[o][0]} nhé?`, [d], x => { x.days[d] = eat65(x.days[d], i, o); });
  }
  if (is('nhẹ', 'thoải mái', 'đỡ mệt', 'thong thả', 'ít nơi')) {
    const s = day.filter(x => !x.opts && !x.pin).at(-1);
    return s ? offer(`Để ngày ${d + 1} thong thả hơn, mình chuyển ${nameOf(s)} sang mục dự phòng nhé?`, [d], x => { x.days[d].splice(x.days[d].findIndex(y => y.id === s.id), 1); x.spare.push(raw58(s)); }) : keep28(`Ngày ${d + 1} không còn nơi nào bớt được. Lịch trình giữ nguyên.`);
  }
  if (is('gần hơn', 'đỡ đi', 'ít đi đường')) return { say: 'Mình so các cách đi gần hơn cho cả chuyến nhé. Bạn xem trước rồi mới áp dụng.', go: ['run65', 'Tìm cách gần hơn', 'near'] };
  if (is('rẻ hơn', 'tiết kiệm', 'bớt tiền')) return { say: 'Mình tìm cách rẻ hơn cho cả chuyến nhé. Bạn xem trước rồi mới áp dụng.', go: ['run65', 'Tìm cách rẻ hơn', 'cheap'] };
  if (hit) return is('thêm', 'ghé') ? keep28(`${nameOf(hit.s)} đã có ở ngày ${hit.k + 1}. Lịch trình giữ nguyên.`) : null;
  const site = data18(S).filter(x => x.k < 2 && q.includes(bare18(x.n))).sort((x, y) => y.n.length - x.n.length)[0];
  if (!site) return null;
  const id = ++uid;
  return offer(`Thêm ${site.n} vào ngày ${d + 1} nhé?`, [d], x => { const s = { id, kind: 'spot', name: site.n, img: SPOT[site.n], type: site.type, t: 840, len: site.len || 60, open: site.open, mine: true }, at = fit28(s, x.days[d]); if (at == null) return false; s.t = at; put28at(x.days[d], s); });
};
const answer28 = (S, raw, pic) => {
  const t = trip28(S), is = (...l) => has28(raw, ...l);
  if (pic) {
    const [, n, c] = pic, mine = t && where(S.jobs[chat28(S).trip].q)?.[0] === c, say = `Trông giống ${n} ở ${c}. Mình đoán từ ảnh nên bạn kiểm tra lại nhé.`;
    return mine ? { say, ask: [`Thêm ${n} vào ngày 1`, `Thêm ${n} vào ngày 2`] } : { say, cards: [[c, PLACES.find(x => x[0] === c)[1], `Có ${n}`]] };
  }
  const r = t && onTrip28(S, raw), like = ['Ăn chay', 'Không ăn cay', 'Đi chậm', 'Hay dậy muộn'].find(x => is(x.toLowerCase()));
  if (r) return r;
  if (like && S.ai.mem) { if (!S.ai.notes.includes(like)) S.ai.notes.push(like); return { say: 'Mình nhớ rồi, lần sau bạn không cần nhắc lại.' }; }
  if (like) return { say: 'Mình ghi nhận cho cuộc trò chuyện này. Bạn có muốn mình nhớ cho lần sau không?', note: like };
  const w = where(raw), n = raw.match(/(\d+) ngày/i);
  if (w && !t) return n ? { say: `${w[0]} ${n[0]}, mình lên lịch cho bạn nhé?`, cards: [[w[0], w[1], n[0], n[0]]] } : { say: `Bạn định đi ${w[0]} mấy ngày?`, ask: ['2 ngày', '3 ngày', '4 ngày'].map(x => `${w[0]} ${x}`) };
  const k = is('biển') ? 'sea' : is('lạnh', 'se lạnh', 'mát', 'núi') ? 'cool' : is('đi đâu', 'gợi ý', 'nơi nào', 'chỗ nào', 'cuối tuần', 'nên đi') ? 'any' : '';
  if (k && !t) return { say: GO28[k][0], cards: GO28[k][1], ask: GO28[k][1].slice(0, 2).map(x => `${x[0]} 3 ngày`) };
  return t ? { ...keep28('Mình chưa làm được việc này nên lịch trình vẫn giữ nguyên. Bạn thử nhờ mình như bên dưới nhé.'), ask: START28.trip.map(x => x[1]) } : { ...keep28('Mình chưa trả lời được câu này. Bạn thử hỏi như bên dưới nhé.'), ask: START28.home.slice(0, 2).map(x => x[1]) };
};

const card28 = (m, i) => `<article class="pr28 ${m.st || ''}"><h3>${m.st === 'ok' ? `${I('check-circle', 1)}Đã đổi lịch trình` : m.st === 'no' ? 'Lịch trình giữ nguyên' : 'Đề xuất thay đổi'}</h3><ul>${m.l.map(([n, p, q]) => `<li><b>${n}</b><span>${p ? `<s>${p}</s>${I('arrow-right')}` : ''}<em>${q}</em></span></li>`).join('')}</ul>${m.cost === null && m.st !== 'no' ? '<p>Tiền đi lại: chưa xác định</p>' : m.cost && m.st !== 'no' ? `<p>${m.cost < 0 ? 'Bớt' : 'Thêm'} ${money(Math.abs(m.cost))}, ước tính</p>` : ''}${m.st ? '' : warnBox(m.w)}
${m.st === 'ok' ? `<button type="button" class="btn tonal block" ${a('view28', i)}>Xem lịch trình</button>` : m.st ? '' : `<div class="two"><button type="button" class="btn tonal" ${a('no28', i)}>Giữ nguyên</button><button type="button" class="btn primary" ${a('ok28', i)}>Đồng ý</button></div>`}</article>`;
const msg28 = (S, m, i, l) => {
  if (m.say == null) return `<div class="me28">${m.pic ? `<i ${IMG(m.pic[0])} role="img" aria-label="Ảnh đã gửi"></i>` : ''}${m.me ? `<p>${esc(m.me)}</p>` : ''}</div>`;
  const last = i === l.length - 1;
  return `<div class="la28"><p>${m.say}</p>${m.l ? card28(m, i) : ''}${m.cards ? `<div class="rail" data-k="c${i}">${m.cards.map(([n, p, why, d]) => `<article class="go28"><i ${IMG(p)}></i><b>${n}</b><span>${why}</span><button type="button" class="btn tonal block" aria-label="Lên lịch ${n}" ${a('plan28', n, d || '')}>${I('sparkle', 1)}Lên lịch</button></article>`).join('')}</div>` : ''}
${m.go ? `<button type="button" class="btn tonal" ${a('go28', i)}>${m.go[1]}</button>` : ''}${m.note && last ? `<button type="button" class="btn tonal" ${a('note28', m.note)}>${I('brain')}Nhớ cho lần sau</button>` : ''}${m.ask && last && S.ai.left ? `<div class="sg28">${m.ask.map(x => `<button type="button" ${a('say28', x)}>${x}</button>`).join('')}</div>` : ''}</div>`;
};
SCREEN.ask = S => {
  const { ai } = S, c = chat28(S), t = trip28(S), l = c.m;
  return `<div class="c64 k28"><header>${ib('arrow-left', 'Quay lại', a('back'))}<button type="button" class="who28" aria-haspopup="dialog" aria-label="La Cà, còn ${ai.left} lượt hôm nay. Mở cài đặt trợ lý" ${a('set28')}><i>${LaCa.dau('chibi')}</i><span><b>La Cà${I('caret-down')}</b>${ai.left ? `Còn ${ai.left} lượt` : 'Hết lượt'} hôm nay</span></button>${ib('chats-circle', 'Các cuộc trò chuyện', a('list28'))}</header>
<div class="scroll" data-k="ai${ai.on}" role="log">${l.length ? l.map((m, i) => msg28(S, m, i, l)).join('') : `<div class="hi28">${LaCa.lc(t ? 'bando' : 'vali', 'mc')}<h1>${t ? `Chuyến ${city11(S.jobs[c.trip])},<br>bạn muốn đổi gì?` : 'Mình là La Cà,<br>bạn cần gì nào?'}</h1>${START28[t ? 'trip' : 'home'].map(([ic, x]) => `<button type="button" ${ic === 'images' ? a('pic28') : a('say28', x)} ${ai.left ? '' : 'disabled'}>${I(ic)}${x}</button>`).join('')}</div>`}
${ai.wait ? `<div class="la28 wt28" role="status">${mascot('think')}<span>${t ? 'La Cà đang xem lịch trình' : 'La Cà đang nghĩ'}<u><i></i><i></i><i></i></u></span></div>` : ''}</div>
${ai.left || ai.wait ? `<form class="say28" onsubmit="return false">${ai.pic ? `<div class="pv28"><i ${IMG(ai.pic[0])}></i>${ib('x', 'Bỏ ảnh', a('drop28'))}</div>` : ''}<div>${ib('image', 'Gửi ảnh', a('pic28'))}<input aria-label="Nhắn cho La Cà" autocomplete="off" enterkeyhint="send" placeholder="${ai.pic ? 'Hỏi về ảnh này' : t ? 'Nhờ La Cà sửa lịch' : 'Hỏi La Cà'}" value="${esc(ai.txt)}"><button type="submit" class="send28" aria-label="Gửi" ${(ai.txt.trim() || ai.pic) && !ai.wait ? '' : 'disabled'} ${a('send28')}>${I('paper-plane-tilt', 1)}</button></div></form>` : `<div class="out28">${mascot('sleep')}<span><b>Hết lượt hôm nay</b>Ngày mai bạn hỏi tiếp nhé. Bạn vẫn tự sửa lịch trình được.</span></div>`}</div>`;
};
/* Có tin mới thì câu vừa hỏi nằm trên cùng, phần trả lời hiện trọn bên dưới */
SCREEN.ask.after = app => { if (!app.S.ai.go) return; app.S.ai.go = 0; const e = app.el.querySelector('.k28 .scroll'), m = [...e.querySelectorAll('.me28')].at(-1); if (m) e.scrollTop = m.offsetTop - 8; };
SCREEN.ask.input = (app, e) => { const { ai } = app.S; if (!e.closest('.say28')) return; ai.txt = e.value; app.el.querySelector('.send28').disabled = !(ai.txt.trim() || ai.pic) || !!ai.wait; };

OVER.set28 = ({ ai }) => sheet63('Trợ lý La Cà', '', `<div class="st28"><p><b>${ai.left}</b>trên ${MAX28} lượt hỏi còn lại hôm nay</p><i><u style="width:${ai.left / MAX28 * 100}%"></u></i>
<label class="switchrow"><span><b>Nhớ sở thích của bạn</b>Ăn kiêng, nhịp độ đi, thói quen. Tắt là xoá hết.</span><input type="checkbox" class="switch" role="switch" ${ai.mem ? 'checked' : ''} ${a('mem28')}></label>
${!ai.mem ? '' : ai.notes.length ? `<ul>${ai.notes.map((n, i) => `<li>${n}${ib('x', `Quên: ${n}`, a('forget28', i))}</li>`).join('')}</ul>` : '<p class="no28">Chưa có gì. Bạn cứ kể, ví dụ “mình ăn chay”.</p>'}</div>`);
OVER.list28 = S => sheet63('Các cuộc trò chuyện', '', `<div class="ls28" data-k="ls28">${S.ai.l.map((c, i) => [c, i]).filter(([c]) => c.m.length).reverse().map(([c, i]) => `<div><button type="button" ${i === S.ai.on ? 'aria-current="true"' : ''} ${a('open28', i)}><i>${I(S.jobs[c.trip] ? 'suitcase' : 'chat-circle')}</i><span><b>${esc(c.m[0].me || 'Ảnh đã gửi')}</b>${S.jobs[c.trip] ? `Chuyến ${city11(S.jobs[c.trip])}` : 'Hỏi chung'}</span></button>${ib('trash', 'Xoá cuộc này', a('rm28', i))}</div>`).join('') || '<p class="no28">Chưa có cuộc trò chuyện nào.</p>'}</div><button type="button" class="btn primary block big54" ${a('new28')}>${I('note-pencil')}Cuộc mới</button>`);
OVER.pic28 = () => sheet63('Gửi ảnh cho La Cà', '', `<div class="gl54" data-k="gl28"><button type="button" class="cm54" aria-label="Chụp ảnh" ${a('got28', 0)}>${I('camera')}</button>${PIC28.map(([p], i) => `<button type="button" aria-label="Ảnh ${i + 1}" ${a('got28', i)}><span class="pt54" ${IMG(p)}></span></button>`).join('')}</div>`);

/* Cuộc chưa hỏi gì thì không giữ lại */
const fresh28 = (S, trip) => { const { ai } = S; ai.l = ai.l.filter(c => c.m.length); ai.l.push({ trip, m: [] }); ai.on = ai.l.length - 1; ai.txt = ''; ai.pic = null; };
/* Vẽ lại tấm cài đặt đang mở tại chỗ */
const still28 = app => { const x = document.createElement('div'); x.innerHTML = OVER.set28(app.S); x.firstChild.style.animation = 'none'; app.el.querySelector('.osheet').replaceWith(x.firstChild); app.el.querySelector('.osheet .switch').focus(); };
Object.assign(ACT, {
  /* Mở từ một chuyến thì nói tiếp cuộc gần nhất về chuyến đó */
  ask28(app, on) {
    const { S } = app, i = on === 1 ? S.ai.l.findLastIndex(c => c.trip === S.job) : -1;
    if (!S.ai.wait) { if (i >= 0) S.ai.on = i; else fresh28(S, on === 1 ? S.job : null); }
    app.stack.push({ n: 'ask' }); app.draw();
  },
  say28(app, x) { app.S.ai.txt = x; ACT.send28(app); },
  send28(app) {
    const { S } = app, { ai } = S, c = chat28(S), txt = ai.txt.trim(), { pic } = ai;
    if (ai.wait || !ai.left || !(txt || pic)) return;
    c.m.push({ me: txt, pic }); Object.assign(ai, { txt: '', pic: null, wait: 1, go: 1 }); app.draw();
    const done = () => {
      const was = S.job; if (c.trip != null) S.job = c.trip;
      const r = answer28(S, txt, pic); S.job = was;
      c.m.push(r); ai.wait = 0; ai.go = 1; if (!r.free) ai.left--;
      if (app.top().n === 'ask') app.draw();
    };
    if (app.quiet) done(); else setTimeout(done, 1300);
  },
  ok28(app, i) {
    const { S } = app, m = chat28(S).m[i], j = S.jobs[chat28(S).trip], old = j.cur, x = m.run(old);
    const l = x && diff28(old, x);
    /* Lịch trình đã được sửa tay sau lúc đề xuất thì không áp dụng đè lên */
    if (!x || JSON.stringify(l) !== JSON.stringify(m.l)) return app.toast('Lịch trình đã khác lúc đề xuất. Bạn nhờ La Cà lại nhé');
    j.cur = x; m.st = 'ok'; app.draw();
    app.toast('Đã đổi lịch trình', () => { j.cur = old; m.st = ''; });
  },
  no28(app, i) { chat28(app.S).m[i].st = 'no'; app.draw(); },
  view28(app, i) { const { S } = app; S.job = chat28(S).trip; S.day = Math.min(chat28(S).m[i].d, trip28(S).days.length - 1); app.clear(); app.stack = [{ n: 'home' }, { n: 'itinerary' }]; app.draw(); },
  go28(app, i) { const { S } = app, [f, , x] = chat28(S).m[i].go; S.job = chat28(S).trip; S.cur63 = true; ACT[f](app, x); },
  plan28(app, n, d) { Object.assign(app.S.home, { q: n, d, n: '', b: '' }); app.stack = [{ n: 'home' }]; ACT.plan(app); },
  note28(app, n) { const { ai } = app.S; ai.mem = true; if (!ai.notes.includes(n)) ai.notes.push(n); chat28(app.S).m.at(-1).note = null; app.draw(); app.toast(`La Cà sẽ nhớ: ${n}`); },
  set28(app) { app.open('set28'); },
  mem28(app) { const { ai } = app.S, old = ai.notes; ai.mem = !ai.mem; if (!ai.mem) ai.notes = []; still28(app); if (!ai.mem && old.length) app.toast('Đã tắt và xoá hết ghi nhớ', () => { ai.mem = true; ai.notes = old; app.close(); }); },
  forget28(app, i) { app.S.ai.notes.splice(i, 1); still28(app); },
  list28(app) { app.open('list28'); },
  open28(app, i) { const { S } = app; if (!S.ai.wait) { S.ai.on = i; if (trip28(S)) S.job = chat28(S).trip; } app.close(); app.draw(); },
  new28(app) { if (!app.S.ai.wait) fresh28(app.S, chat28(app.S).trip); app.close(); app.draw(); },
  rm28(app, i) {
    const { S } = app, { ai } = S, old = [ai.l, ai.on], c = chat28(S);
    if (ai.wait) return;
    ai.l = ai.l.filter((_, k) => k !== i);
    if (i === ai.on) fresh28(S, c.trip); else ai.on = ai.l.indexOf(c);
    app.close(); app.draw(); app.toast('Đã xoá cuộc trò chuyện', () => { [ai.l, ai.on] = old; });
  },
  pic28(app) { app.open('pic28'); },
  got28(app, i) { app.S.ai.pic = PIC28[i]; app.close(); app.draw(); },
  drop28(app) { app.S.ai.pic = null; app.draw(); },
});

const on28 = (...l) => app => { kept63(app); tap(app, '.bar63 .ask28'); l.forEach(x => ACT.say28(app, x)); };
const at28 = (...l) => app => { tap(app, '.top .ask28'); l.forEach(x => ACT.say28(app, x)); };
MAN.push(['28', 'Trợ lý AI', 'home', [
  ['', 'Mở từ Trang chủ', at28()],
  ['b', 'Hỏi nơi nên đi', at28('Gợi ý nơi đi cuối tuần')],
  ['c', 'Gửi ảnh để hỏi', app => { at28()(app); ACT.got28(app, 0); ACT.say28(app, 'Ảnh này chụp ở đâu?'); }],
  ['d', 'Mở từ một chuyến', on28()],
  ['e', 'Nhờ sửa lịch trình', on28('Ngày 2 bắt đầu muộn hơn')],
  ['f', 'Đã đồng ý', app => { on28('Đổi quán ăn ngày 1')(app); tap(app, '.pr28 .primary'); }],
  ['g', 'Không làm được, lịch giữ nguyên', on28('Đặt vé máy bay giúp mình')],
  ['h', 'Số lượt và ghi nhớ', app => { at28('Mình ăn chay')(app); ACT.note28(app, 'Ăn chay'); app.clear(); app.S.ai.notes.push('Đi chậm'); tap(app, '.who28'); }],
  ['i', 'Các cuộc trò chuyện', app => { on28('Đổi quán ăn ngày 1')(app); app.stack = [{ n: 'home' }]; app.draw(); at28('Tháng này đi biển ở đâu?')(app); ACT.list28(app); }],
  ['k', 'Hết lượt', app => { app.S.ai.left = 1; at28('Gợi ý nơi đi cuối tuần')(app); }],
]]);
