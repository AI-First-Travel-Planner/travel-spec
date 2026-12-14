/* RD-50 Check-in: chụp, chọn nơi, viết bài rồi đăng. Bố cục theo OnDetour; thêm ai xem được, gắn chuyến đi (ảnh vào Kỷ niệm) và chi phí vào Chi tiêu của travel-connect */
/* Chỗ người dùng đang đứng trong bản mẫu: cạnh Bảo tàng Chăm, Đà Nẵng */
const HERE50 = [16.0608, 108.2238], MAX50 = 6;
const CAT50 = ['Du lịch', 'Tông màu', 'Phim', 'Đen trắng'];
/* Bộ lọc: nhóm, tên, biểu tượng, cách chỉnh ảnh. Số 0 là ảnh gốc, có ở mọi nhóm */
const FX50 = [
  [-1, 'Gốc', 'prohibit', ''],
  [0, 'Biển', 'waves', 'saturate(1.35) hue-rotate(-8deg) brightness(1.05)'], [0, 'Đà Lạt', 'mountains', 'saturate(.8) hue-rotate(10deg) brightness(1.08)'], [0, 'Phố cổ', 'bank', 'sepia(.3) saturate(1.45) contrast(1.05)'], [0, 'Món ngon', 'fork-knife', 'saturate(1.5) brightness(1.08) contrast(1.06)'],
  [1, 'Ấm', '', 'sepia(.28) saturate(1.25)'], [1, 'Lạnh', '', 'hue-rotate(12deg) saturate(.85) brightness(1.04)'], [1, 'Tươi', '', 'saturate(1.7) contrast(1.06)'], [1, 'Trong', '', 'brightness(1.14) contrast(.94)'],
  [2, 'Phim cũ', '', 'sepia(.45) contrast(.92) brightness(1.06)'], [2, 'Phai màu', '', 'saturate(.55) contrast(.86) brightness(1.12)'], [2, 'Đêm', '', 'contrast(1.25) brightness(.82) saturate(1.2)'],
  [3, 'Đen trắng', '', 'grayscale(1)'], [3, 'Tương phản', '', 'grayscale(1) contrast(1.4)'], [3, 'Nâu xưa', '', 'grayscale(1) sepia(.5)'],
];
const FRAME50 = ['Không khung', 'Ảnh lấy liền', 'Thẻ địa điểm', 'Cuộn phim'];
const RT50 = ['3:2', '4:3', '1:1'];
const SEE50 = [['all', 'Công khai', 'Mọi người xem được ở Khám phá', 'globe-hemisphere-west'], ['fr', 'Bạn bè', 'Chỉ bạn bè của bạn xem được', 'users'], ['me', 'Chỉ mình tôi', 'Không ai khác thấy bài này', 'lock-simple']];
const ROW50 = [['fork-knife', 2], ['coins', 3], ['armchair', 4], ['call-bell', 0]];
const day50 = d => { const x = new Date(NOW); x.setDate(x.getDate() - d); return x; };
const date50 = d => { const x = day50(d); return `${x.getDate()} thg ${x.getMonth() + 1}`; };
const name50 = d => ['Hôm nay', 'Hôm qua'][d] || date50(d);

/* Một tấm ảnh: p ảnh, f bộ lọc, k khung, m lật ngang. Khung hiện ở mọi chỗ xem ảnh lớn */
const shot50 = (x, n, d) => `<span class="fr50 k${x.k} ${x.m ? 'm' : ''}">${x.k ? `<s ${IMG(x.p)}></s>` : ''}<i ${IMG(x)}></i>${x.k === 1 || x.k === 2 ? `<b>${x.k === 2 ? I('map-pin', 1) : ''}<span>${n}</span><small>${d}</small></b>` : ''}</span>`;
/* Bài của mình. id là khoá chung, danh sách theo từng app nằm ở S.ci50 */
const MY50 = {};
STATE.ci50 = () => [];
STATE.may50 = () => 0;
STATE.old50 = () => ['Cầu Rồng', 'cà phê'];
const mine50 = S => S.ci50.map(id => MY50[id]);
const at50 = pl => pl.at || GEO06[pl.n]?.at;
const addr50 = pl => pl.own ? pl.ad || 'Địa chỉ: chưa xác định' : ADDR[pl.n] ? full(ADDR[pl.n]) : 'Địa chỉ: chưa xác định';
/* Ở trong vòng 1 km và đăng ngay hôm nay thì mới coi là đã xác thực */
const real50 = c => at50(c.pl) && far06(HERE50, at50(c.pl)) < 1 && !c.d;
const marks50 = p => MARK09.map((t, i) => p.s[i] ? [t, p.s[i]] : 0).filter(Boolean);
const cost50 = p => p.cost ? `<p class="co50">${I('coins')}Đã chi ${money(p.cost)}</p>` : '';
const bare50 = html => { const t = document.createElement('template'); t.innerHTML = html.replace(/<(br|\/div|\/li)[^>]*>/g, ' '); return t.content.textContent.trim(); };
/* Chữ người dùng gõ chỉ giữ in đậm, in nghiêng, danh sách và xuống dòng */
const clean50 = html => {
  const t = document.createElement('template'), walk = n => [...n.childNodes].map(x => x.nodeType === 3 ? esc(x.data) : x.nodeType !== 1 ? '' : /^(B|I|UL|OL|LI|DIV|BR)$/.test(x.tagName) ? x.tagName === 'BR' ? '<br>' : `<${x.tagName}>${walk(x)}</${x.tagName}>` : walk(x)).join('');
  t.innerHTML = html; return bare50(html) ? walk(t.content) : '';
};
const start50 = (S, more) => { S.ck = { ph: [], cur: null, n: 0, f: 0, cat: 0, k: 0, r: 0, fl: 0, front: 0, pl: null, q: '', html: '', s: [0, 0, 0, 0], d: 0, see: 'all', pay: null, job: null, ...more }; S.ck.was = kept50(S.ck); };
const kept50 = c => JSON.stringify([c.ph, c.html, c.s, c.pay, c.see, c.d, c.job, c.pl]);
/* Đang đi chuyến nào và nơi này nằm trong vùng của chuyến thì gắn sẵn */
const trip50 = (S, pl) => { const k = live11(S)[0], m = k != null && MID06[where(S.jobs[k].q)?.[0]], at = pl && at50(pl); return k != null && (!at || !m || far06(at, m) < 60) ? k : null; };
const scene50 = c => { const l = [...new Set([...c.pl && !c.pl.own ? photo06(c.pl.n) : [], 'cham', 'danang', 'miquang', 'sontra', 'mykhe', ...ROLL])]; return l[(c.n + c.front * 3) % l.length]; };
const ths50 = c => c.ph.map(x => `<i ${IMG(x)}></i>`).join('');

/* Bước 1: máy ảnh. Chụp được một tấm thì khung ngắm nhỏ lại, nhường chỗ cho hàng ảnh */
SCREEN.cam50 = S => {
  const c = S.ck, l = c.ph, on = c.cur != null, v = on ? l[c.cur] : { p: scene50(c), f: c.f, k: c.k, m: c.front }, ok = S.may50 || on, flip = (cls = '') => ib('camera-rotate', 'Đổi máy ảnh trước, sau', `${ok && !on ? '' : 'disabled'} ${a('flip50')}`, cls);
  return `<div class="cm50 ${l.length ? 'more' : ''}"><header>${ib('x', 'Đóng', a('shut50'))}<span></span>${ok && !on ? `${l.length ? flip() : ''}<button type="button" class="rt50" aria-label="Tỉ lệ ảnh ${RT50[c.r]}" ${a('ratio50')}>${RT50[c.r]}</button>${ib(c.fl ? 'lightning' : 'lightning-slash', c.fl ? 'Tắt đèn chớp' : 'Bật đèn chớp', `aria-pressed="${!!c.fl}" ${a('flash50')}`, '', c.fl)}` : ''}</header>
<div class="vw50">${ok ? `<div class="bx50 r${on ? v.r || 0 : c.r}" role="img" aria-label="${on ? `Ảnh ${c.cur + 1}` : 'Khung ngắm'}">${shot50(v, c.pl ? esc(c.pl.n) : 'Tên nơi', date50(c.d))}</div>` : `<div class="ask50"><i>${I('camera')}</i><b>Cho phép dùng máy ảnh?</b><p>Để chụp check-in ngay trong ứng dụng. Không cho phép thì bạn vẫn chọn được ảnh có sẵn.</p><button type="button" class="btn primary" ${a('may50')}>Cho phép</button></div>`}</div>
${l.length ? `<p class="hn50" role="status">${on ? `Ảnh ${c.cur + 1}/${l.length}` : l.length < MAX50 ? 'Chụp thêm toàn cảnh, món ngon, người đi cùng' : `Đủ ${MAX50} ảnh cho một bài`}</p><div class="rail th50" data-k="th50">${l.map((x, i) => `<button type="button" aria-label="Xem ảnh ${i + 1}" aria-pressed="${i === c.cur}" ${a('sel50', i)}><i ${IMG(x)}></i></button>`).join('')}${l.length < MAX50 ? `<button type="button" class="pl50" aria-label="Chụp thêm" ${a('live50')}>${I('plus')}</button>` : ''}</div>` : ''}
${ok ? `<div class="ct50"><button type="button" class="chip" ${a('frame50')}>${I('image')}Khung ảnh${I('caret-up')}</button><div class="rail" role="tablist" data-k="ct50">${CAT50.map((t, i) => `<button type="button" role="tab" aria-selected="${i === c.cat}" ${a('cat50', i)}>${t}</button>`).join('')}</div></div>
<div class="rail fx50" data-k="fx50">${FX50.map(([g, t, ic], i) => g < 0 || g === c.cat ? `<button type="button" class="chip" aria-pressed="${i === v.f}" ${a('fx50', i)}>${ic ? I(ic) : ''}${t}</button>` : '').join('')}</div>` : ''}
<footer>${on ? ib('trash', 'Xoá ảnh này', a('del50'), 'lf50') : ib('images', 'Chọn ảnh có sẵn', `${l.length < MAX50 ? '' : 'disabled'} ${a('roll50')}`, 'lf50')}<button type="button" class="sh50" aria-label="${on ? 'Trở lại chụp' : 'Chụp'}" ${S.may50 && (on || l.length < MAX50) ? '' : 'disabled'} ${a(on ? 'live50' : 'snap50')}></button>${l.length ? `<button type="button" class="btn primary" ${a('next50')}>Tiếp (${l.length})${I('arrow-right')}</button>` : flip('lf50')}</footer></div>`;
};
OVER.frame50 = S => {
  const c = S.ck, v = c.cur == null ? { p: scene50(c), f: c.f, k: c.k } : c.ph[c.cur];
  return sheet63('Khung ảnh', '', `<div class="rail ks50" data-k="ks50">${FRAME50.map((t, k) => `<button type="button" aria-pressed="${k === v.k}" ${a('setk50', k)}>${shot50({ ...v, k }, c.pl ? esc(c.pl.n) : 'Tên nơi', date50(c.d))}<b>${t}</b></button>`).join('')}</div>`, 'kf50');
};
OVER.roll50 = S => {
  const n = S.rl50.length;
  return sheet63('Chọn ảnh', `Còn chọn được ${MAX50 - S.ck.ph.length - n} ảnh`, `<div class="roll11" data-k="rl50">${ROLL.map((p, i) => { const k = S.rl50.indexOf(p); return `<button type="button" aria-label="Ảnh ${i + 1}" aria-pressed="${k >= 0}" ${IMG(p)} ${a('tick50', p)}>${k < 0 ? '' : `<em>${k + 1}</em>`}</button>`; }).join('')}</div><button type="button" class="btn primary block" ${n ? '' : 'disabled'} ${a('take50')}>${n ? `Thêm ${n} ảnh` : 'Thêm ảnh'}</button>`, 's13 rl50');
};

/* Bước 2: chọn nơi. Thêm các nơi trong lịch trình hôm nay và nơi gần chỗ đang đứng */
const row50 = n => { const p = photo06(n)[0]; return `<button type="button" class="rw58 pk50" ${a('put50', n)}><i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[fact06(n).k][0])}</i><span><b>${n}</b><small>${full(ADDR[n])}</small></span><em>${km06(far06(HERE50, GEO06[n].at))}</em></button>`; };
const res50 = S => {
  const { q } = S.ck, t = bare18(q), near = Object.keys(GEO06).sort((x, y) => far06(HERE50, GEO06[x].at) - far06(HERE50, GEO06[y].at)), k = live11(S)[0], j = S.jobs[k];
  if (t) { const l = near.filter(n => bare18(`${n} ${ADDR[n]}`).includes(t)).slice(0, 8); return `${l.map(row50).join('')}${l.some(n => bare18(n) === t) ? '' : `<button type="button" class="rw58" ${a('own50')}><i>${I('plus')}</i><span><b>Dùng “${esc(q.trim())}”</b><small>Nơi này chưa có trong ứng dụng</small></span></button>`}`; }
  const today = j ? [...new Set(j.cur.days[today11(j)].map(raw58).filter(n => GEO06[n]))] : [];
  return `<div class="opt go50"><button type="button" class="chip" ${a('here50')}>${I('crosshair')}Vị trí hiện tại</button><button type="button" class="chip" ${a('pin50')}>${I('map-pin-plus')}Ghim bản đồ</button></div>
${S.old50.length ? `<div class="od50"><span>Tìm kiếm gần đây</span><button type="button" class="btn text" ${a('wipe50')}>Xoá hết</button></div><div class="opt">${S.old50.map((x, i) => `<button type="button" class="chip" ${a('old50', i)}>${I('clock')}${esc(x)}</button>`).join('')}</div>` : ''}
${today.length ? `<h2 class="sec">Lịch trình hôm nay</h2>${today.map(row50).join('')}` : ''}<h2 class="sec">Gần bạn</h2>${near.filter(n => !today.includes(n) && !CLOSED06.has(n)).slice(0, 6).map(row50).join('')}`;
};
SCREEN.pick50 = S => `<div class="c64 p50"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Bạn đang ở đâu?</h1></header><div class="ths50">${ths50(S.ck)}</div>
<label class="se18">${I('magnifying-glass')}<input class="q50" type="text" aria-label="Tìm nơi check-in" placeholder="Tìm quán, địa danh, địa chỉ" value="${esc(S.ck.q)}"><button type="button" class="iconbtn" aria-label="Xoá chữ đang tìm" ${S.ck.q ? '' : 'hidden'} ${a('noq50')}>${I('x')}</button></label>
<div class="scroll" data-k="p50">${res50(S)}</div></div>`;
SCREEN.pick50.input = (app, e) => {
  if (e.matches('.q50')) { app.S.ck.q = e.value; const r = app.el.querySelector('.p50 .scroll'); r.innerHTML = res50(app.S); r.scrollTop = 0; app.el.querySelector('.p50 .se18 .iconbtn').hidden = !e.value; }
  if (e.closest('.f57')) SCREEN.stop.input(app, e);
};
/* Bản đồ riêng, không đụng tới chuyến đang mở */
const F50 = { jobs: [{ q: 'Đà Nẵng' }], job: 0 };
OVER.pin50 = () => `<section class="pin18" role="dialog" aria-label="Ghim bản đồ"><div class="map56" aria-label="Bản đồ, kéo để chọn chỗ">${svg56(F50, '')}</div><div class="mk18" aria-hidden="true">${I('map-pin', 1)}</div><header>${ib('arrow-left', 'Quay lại', a('close'))}<b>Đà Nẵng</b></header><footer><p>Kéo bản đồ để đưa ghim tới đúng chỗ</p><button type="button" class="btn primary block" ${a('pinned50')}>Ghim ở đây</button></footer></section>`;
OVER.name50 = () => form57('Nơi này tên là gì?', '', '<input class="what req" aria-label="Tên nơi" placeholder="Ví dụ: Quán nước đầu ngõ" maxlength="60">', 'named50', 'Dùng nơi này');

/* Bước 3: viết và chấm. Mọi phần đều bỏ trống được, chỉ cần ảnh và nơi */
const star50 = (c, k) => `<div class="sr50"><span style="--c:${DC(ROW50[k][1])}">${I(ROW50[k][0])}${MARK09[k]}</span><div role="radiogroup" aria-label="${MARK09[k]}">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${i === c.s[k]}" class="${i <= c.s[k] ? 'on' : ''}" aria-label="${i} sao" ${a('star50', k, i)}>${I('star', i <= c.s[k] ? 1 : 0)}</button>`).join('')}</div></div>`;
const where50 = c => {
  const at = at50(c.pl), d = at ? far06(HERE50, at) : 0;
  return real50(c) ? `<p class="at50 ok">${I('check-circle', 1)}Bạn đang ở đây</p>` : `<p class="at50">${I('crosshair')}<span>${!at ? 'Nơi này chưa có vị trí trên bản đồ.' : d >= 1 ? `Bạn đang cách địa điểm này ${km06(d)}.` : 'Check-in cho ngày đã qua.'} Bài sẽ ghi “Chưa xác thực vị trí”.</span></p>`;
};
SCREEN.write50 = S => {
  const c = S.ck, { pl } = c, see = SEE50.find(x => x[0] === c.see), p = !pl.own && photo06(pl.n)[0], sc = !pl.own && score06(S, pl.n), chip = (ic, t, act, label) => `<button type="button" class="chip" aria-label="${label}: ${t}" ${act}>${I(ic)}${t}</button>`, tool = (ic, n, cmd) => `<button type="button" class="iconbtn" aria-label="${n}" onpointerdown="event.preventDefault()" onmousedown="event.preventDefault()" ${a('fmt50', cmd)}>${I(ic)}</button>`;
  return `<div class="c64 w50 ${c.big ? 'big50' : ''}"><header>${ib('x', 'Đóng', a('shut50'))}<h1>${c.id ? 'Sửa bài' : 'Check-in'}</h1></header><div class="scroll" data-k="w50">
<button type="button" class="tk50" aria-label="Đổi nơi check-in" ${a('goto50', 'pick50')}><i ${p ? IMG(p) : ''}>${p ? '' : I(pl.own ? 'map-pin' : KIND[fact06(pl.n).k][0])}</i><span><b>${esc(pl.n)}</b><small>${addr50(pl)}</small>${sc ? star(...sc) : ''}</span>${I('pencil-simple')}</button>${where50(c)}
<div class="ths50">${ths50(c)}<button type="button" class="btn text" ${a('goto50', 'cam50')}>${I('pencil-simple')}Sửa ảnh</button></div>
<h2 class="sec">Đánh giá trải nghiệm</h2><div class="bx50e"><div class="ed50 ${bare50(c.html) ? '' : 'no'}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Cảm nghĩ" data-ph="Cảm nghĩ của bạn thế nào về địa điểm này?">${clean50(c.html)}</div>
<div class="tb50">${tool('text-b', 'In đậm', 'bold')}${tool('text-italic', 'In nghiêng', 'italic')}${tool('list-bullets', 'Danh sách', 'insertUnorderedList')}${tool('list-numbers', 'Danh sách đánh số', 'insertOrderedList')}<button type="button" class="btn text" aria-pressed="${!!c.big}" ${a('big50')}>${c.big ? 'Thu nhỏ' : `${I('arrows-out')}Mở rộng`}</button></div></div>
<div class="srs50">${c.s.map((_, k) => star50(c, k)).join('')}</div>
<div class="opt cp50">${chip('calendar-blank', name50(c.d), a('day50'), 'Ngày check-in')}${chip('wallet', c.pay ? money(c.pay.v) : 'Ghi chi phí', a('pay50'), 'Chi phí')}${chip('suitcase', c.job == null ? 'Không gắn chuyến' : city11(S.jobs[c.job]), a('trip50'), 'Chuyến đi')}${chip(see[3], see[1], a('see50'), 'Ai xem được')}</div></div>
<footer class="ft50">${ib('arrow-left', 'Quay lại', a('prev50'))}<button type="button" class="btn primary" ${a('send50')}>${c.id ? 'Lưu bài' : c.see === 'me' ? 'Lưu check-in' : 'Đăng check-in'}</button></footer></div>`;
};
SCREEN.write50.input = (app, e) => {
  if (e.matches('.ed50')) { app.S.ck.html = e.innerHTML; e.classList.toggle('no', !e.textContent.trim() && !e.querySelector('li')); }
  else if (e.closest('.f57')) SCREEN.stop.input(app, e);
};
OVER.day50 = S => sheet63('Check-in ngày nào?', '', rows63([0, 1, 2, 3, 4, 5, 6].map(d => [name50(d), d < 2 ? date50(d) : WD[day50(d).getDay()], a('setd50', d), d === S.ck.d])));
/* Chỉ chuyến đã bắt đầu mới có kỷ niệm để giữ */
const trips50 = S => keys11(S).filter(k => S.jobs[k].cur && (today11(S.jobs[k]) >= 0 || k === S.ck.job)).reverse();
OVER.trip50 = S => sheet63('Gắn với chuyến nào?', 'Ảnh sẽ được giữ trong Kỷ niệm của chuyến.', rows63([...trips50(S).map(k => [city11(S.jobs[k]), when11(S.jobs[k]), a('sett50', k), k === S.ck.job]), ['Không gắn chuyến', '', a('sett50', null), S.ck.job == null]]));
OVER.see50 = (S, id) => sheet63('Ai xem được bài này?', '', rows63(SEE50.map(([k, t, s]) => [t, s, a('sets50', k, id || 0), k === (id ? MY50[id] : S.ck).see])));
OVER.pay50 = S => {
  const { pay, job: k } = S.ck, j = S.jobs[k], n = j && mem22(j).length, sw = (c, t, s, on) => `<label class="switchrow"><span><b>${t}</b>${s}</span><input type="checkbox" class="switch ${c}" role="switch" ${on ? 'checked' : ''}></label>`;
  return form57('Bạn đã chi bao nhiêu?', '', `${cash(pay?.v)}<div class="sw50">${j ? sw('in50', 'Ghi vào Chi tiêu', `Chuyến ${city11(j)}${n > 1 ? `, bạn trả, chia đều ${n} người` : ''}`, pay ? pay.in : 1) : ''}${sw('sh50x', 'Hiện trong bài', 'Người xem biết chỗ này tốn bao nhiêu', pay?.show)}</div>`, 'savep50', 'Lưu').replace(/<\/section>$/, pay ? `<button type="button" class="btn text block red11" ${a('nop50')}>Bỏ chi phí</button></section>` : '</section>').replace('class="btn primary block" disabled', `class="btn primary block" ${pay ? '' : 'disabled'}`);
};
OVER.leave50 = S => dlg31(S.ck.id ? 'Bỏ các thay đổi?' : 'Bỏ những gì bạn đã nhập?', 'Những gì bạn vừa nhập sẽ không lấy lại được.', 'Ở lại', ['out50'], 'Bỏ');
OVER.menu50 = (S, { id, at }) => pop63([['pencil-simple', 'Sửa bài', a('edit50', id)], ['eye', 'Ai xem được', a('eye50', id)], ['trash', 'Xoá bài', a('rm50', id), 0, 1]], `right:${at.r}px;${at.b + 180 > 690 ? `bottom:${Math.max(780 - at.t, 96)}px` : `top:${at.b}px`}`);

/* Ảnh vào Kỷ niệm, tiền vào Chi tiêu của chuyến đã gắn. off gỡ đúng những gì đã thêm */
const on50 = (S, p) => {
  const c = p.ck, j = S.jobs[c.job]; if (!j) return;
  const d = Math.min(today11(j) - c.d, j.cur.days.length - 1), s = j.cur.days.flat().find(s => raw58(s) === c.pl.n);
  p.mem = c.ph.map(x => ({ p: x, n: c.pl.n, d: bare50(c.html) })); (j.cur.pics ??= []).unshift(...p.mem);
  if (c.pay?.in) pays22(j).push(p.paid = { v: c.pay.v, n: c.pl.n, g: { 0: 0, 1: 2, 4: 4 }[fact06(c.pl.n).k] ?? 3, d: d < 0 ? -1 : d, at: s?.id || 0, pl: c.pl.n, by: 0, to: mem22(j).map((_, i) => i), how: 0, w: {}, img: 0 });
};
const off50 = (S, p) => { const t = S.jobs[p.ck.job]?.cur; if (!t) return; t.pics = (t.pics || []).filter(x => !p.mem?.includes(x)); t.pay = (t.pay || []).filter(x => x !== p.paid); p.mem = p.paid = null; };
const make50 = (S, c) => {
  const at = at50(c.pl), r = !c.pl.own && score06(S, c.pl.n);
  return { mine: 1, ck: c, t: -++uid, see: c.see, who: ['me', '', 'Bạn'], place: esc(c.pl.n), own: c.pl.own, r: r?.[0], n: r?.[1], km: at ? far06(HERE50, at) : 999, dist: at ? km06(far06(HERE50, at)) : '', ad: addr50(c.pl).replace(/, Việt Nam$/, ''), txt: clean50(c.html), s: c.s, ph: c.ph[0].p, phs: c.ph, cost: c.pay?.show ? c.pay.v : 0, ok: real50(c), l: 0, get when() { const s = SEE50.find(x => x[0] === this.see); return (c.d ? date50(c.d) : 'Vừa xong') + (s[0] === 'all' ? '' : ` · ${s[1]}`); } };
};
const back50 = app => { const { S } = app; app.close(); app.stack.length = S.ck.base; Object.assign(S, app.top().s); app.draw(); };
const ed50 = (app, i) => app.S.ck.cur == null ? app.S.ck : app.S.ck.ph[app.S.ck.cur];
const use50 = (app, pl) => {
  const { S } = app, c = S.ck, q = c.q.trim(); if (q && !pl.own) S.old50 = [q, ...S.old50.filter(x => x !== q)].slice(0, 4);
  if (!c.pl || c.auto) { c.job = trip50(S, pl); c.auto = 1; }
  c.pl = pl; c.q = ''; app.close(); ACT.goto50(app, 'write50');
};
Object.assign(ACT, {
  /* Mở từ trang địa điểm hoặc từ một hoạt động thì nơi và chuyến đã biết sẵn */
  cam50(app, album) {
    const { S } = app, n = app.top().n, s = n === 'stop' ? stop57(S) : null, pl = s ? s.own ? { n: raw58(s), own: 1 } : { n: name06(raw58(s)) } : n === 'place' ? { n: S.pl.n } : null;
    start50(S, { base: app.stack.length, pl, job: s ? S.job : pl ? trip50(S, pl) : null }); app.close(); app.stack.push({ n: 'cam50' }); app.draw();
    if (album === 1) ACT.roll50(app);
  },
  may50(app) { app.S.may50 = 1; app.draw(); },
  snap50(app) { const c = app.S.ck; c.ph.push({ p: scene50(c), f: c.f, k: c.k, m: c.front, r: c.r }); c.n++; app.draw(); const r = app.el.querySelector('.th50'); r.scrollLeft = r.scrollWidth; app.el.querySelector('.vw50').classList.add('snap'); },
  live50(app) { app.S.ck.cur = null; app.draw(); },
  sel50(app, i) { const c = app.S.ck; c.cur = c.cur === i ? null : i; app.draw(); },
  del50(app) { const c = app.S.ck, i = c.cur, [x] = c.ph.splice(i, 1); c.cur = null; app.draw(); app.toast('Đã xoá ảnh', () => c.ph.splice(i, 0, x)); },
  ratio50(app) { const c = app.S.ck; c.r = (c.r + 1) % 3; app.draw(); },
  flash50(app) { const c = app.S.ck; c.fl = c.fl ? 0 : 1; app.draw(); },
  flip50(app) { const c = app.S.ck; c.front = c.front ? 0 : 1; app.draw(); },
  cat50(app, i) { app.S.ck.cat = i; app.draw(); },
  fx50(app, i) { ed50(app).f = i; app.draw(); },
  frame50(app) { app.open('frame50'); },
  setk50(app, k) { ed50(app).k = k; app.close(); app.draw(); },
  roll50(app) { app.S.rl50 = []; app.open('roll50'); },
  tick50(app, p) { const { S } = app, i = S.rl50.indexOf(p); if (i < 0 && S.ck.ph.length + S.rl50.length >= MAX50) return app.toast(`Mỗi bài tối đa ${MAX50} ảnh`); if (i < 0) S.rl50.push(p); else S.rl50.splice(i, 1); still58(app, 'roll50'); app.el.querySelectorAll('.lov .roll11 button')[ROLL.indexOf(p)].focus({ preventScroll: true }); },
  take50(app) { const { S } = app; S.ck.ph.push(...S.rl50.map(p => ({ p, f: 0, k: 0, r: 0 }))); app.close(); app.draw(); },
  next50(app) { app.S.ck.cur = null; ACT.goto50(app, app.S.ck.pl ? 'write50' : 'pick50'); },
  /* Bước đã mở bên dưới thì quay về đúng nó, không chồng thêm */
  goto50(app, n) { const i = app.stack.findIndex((x, i) => i >= app.S.ck.base && x.n === n); if (i < 0) app.stack.push({ n }); else app.stack.length = i + 1; app.draw(); },
  put50(app, n) { use50(app, { n }); },
  own50(app) { use50(app, { n: app.S.ck.q.trim().slice(0, 60), own: 1 }); },
  here50(app) { use50(app, { n: 'Đường 2 Tháng 9', own: 1, at: HERE50, ad: 'Hải Châu, Đà Nẵng, Việt Nam' }); },
  noq50(app) { app.S.ck.q = ''; app.draw(); app.el.querySelector('.q50').focus(); },
  old50(app, i) { app.S.ck.q = app.S.old50[i]; app.draw(); },
  wipe50(app) { app.S.old50 = []; app.draw(); },
  pin50(app) { app.open('pin50'); const f = { el: app.el, S: F50, quiet: app.quiet }, [x, y] = spin56(F50, [980, 1180]); cam56(f, { z: .8, x: 180 - .8 * x, y: 360 - .8 * y }); pan56(f, app.el.querySelector('.map56')); },
  pinned50(app) { form(app, 'name50'); },
  named50(app) { use50(app, { n: val(app, '.req'), own: 1, at: HERE50, ad: 'Đã ghim trên bản đồ' }); },
  star50(app, k, i) { const { s } = app.S.ck; s[k] = s[k] === i ? 0 : i; app.draw(); },
  fmt50(app, cmd, b) { const e = app.el.querySelector('.ed50'); e.focus({ preventScroll: true }); document.execCommand(cmd); app.el.querySelectorAll('.tb50 .iconbtn').forEach(x => x.setAttribute('aria-pressed', document.queryCommandState(JSON.parse(x.dataset.a)[1]))); SCREEN.write50.input(app, e); },
  big50(app) { const c = app.S.ck; c.big = !c.big; app.draw(); if (!app.quiet) app.el.querySelector('.ed50').focus(); },
  day50(app) { app.open('day50'); },
  setd50(app, d) { app.S.ck.d = d; app.close(); app.draw(); },
  trip50(app) { app.open('trip50'); },
  sett50(app, k) { Object.assign(app.S.ck, { job: k, auto: 0 }); app.close(); app.draw(); },
  see50(app) { app.open('see50'); },
  sets50(app, k, id) { (id ? MY50[id] : app.S.ck).see = k; if (id) MY50[id].ck.see = k; app.close(); app.draw(); },
  pay50(app) { form(app, 'pay50'); },
  savep50(app) { const q = s => app.el.querySelector('.f57 ' + s); app.S.ck.pay = { v: cash57(app), in: q('.in50') ? +q('.in50').checked : 0, show: +q('.sh50x').checked }; app.close(); app.draw(); },
  nop50(app) { app.S.ck.pay = null; app.close(); app.draw(); },
  shut50(app) { if (kept50(app.S.ck) === app.S.ck.was) return back50(app); app.open('leave50'); },
  /* Bước đầu tiên thì lùi lại cũng là thoát */
  prev50(app) { if (app.stack.length - 1 === app.S.ck.base) ACT.shut50(app); else ACT.back(app); },
  out50(app) { back50(app); },
  /* Đăng xong mở luôn bài vừa đăng, quay lại là về đúng chỗ lúc bắt đầu */
  send50(app) {
    const { S } = app, c = S.ck, old = c.id && MY50[c.id], id = c.id || `ci${uid + 1}`, p = make50(S, c);
    if (old) { off50(S, old); p.t = old.t; p.l = old.l; } else S.ci50.unshift(id);
    MY50[id] = Object.defineProperty(p, 'id', { value: id, enumerable: true }); on50(S, p); c.big = 0;
    app.stack.length = c.base; Object.assign(S, app.top().s);
    if (old) { app.draw(); return app.toast('Đã lưu bài'); }
    S.st50 = S.new50 = id; S.feed.tab = 1; ACT.post09(app, id); S.new50 = '';
    app.toast(c.see === 'me' ? 'Đã lưu check-in' : 'Đã đăng check-in', () => { off50(S, p); S.ci50 = S.ci50.filter(x => x !== id); if (app.top().n === 'post' && S.po === id) { app.stack.pop(); Object.assign(S, app.top().s); } });
  },
  menu50(app, id, b) { app.open('menu50', { id, at: spot(app, b) }); },
  edit50(app, id) { const { S } = app, c = MY50[id].ck; app.close(); start50(S, { ...c, ph: c.ph.map(x => ({ ...x })), s: [...c.s], id, base: app.stack.length, cur: null, auto: 0, q: '' }); app.stack.push({ n: 'write50' }); app.draw(); },
  eye50(app, id) { app.open('see50', id); },
  /* Xoá bài thì ảnh vẫn ở Kỷ niệm, khoản chi vẫn ở Chi tiêu */
  rm50(app, id) { const { S } = app, at = S.ci50.indexOf(id), top = app.top(), onit = top.n === 'post' && S.po === id; app.close(); S.ci50.splice(at, 1); if (onit) { app.stack.pop(); Object.assign(S, app.top().s); } app.draw(); app.toast('Đã xoá bài', () => S.ci50.splice(at, 0, id)); },
});

const go50 = (f, n = 'home') => app => { app.S.may50 = 1; if (n !== 'home') ACT.place06(app, n); ACT.cam50(app); f?.(app); };
const three50 = app => { ACT.snap50(app); ACT.snap50(app); app.S.ck.f = 3; ACT.snap50(app); app.S.ck.f = 0; app.draw(); };
const write50 = (n, f) => go50(app => { three50(app); ACT.next50(app); f?.(app); }, n);
const full50 = app => { const c = app.S.ck; Object.assign(c, { html: 'Tượng đá cổ rất đẹp, đi <b>buổi sáng</b> vắng khách.', s: [0, 4, 5, 4], pay: { v: 120000, in: 1, show: 1 } }); c.ph[0].k = 1; app.draw(); };
MAN.push(['50', 'Check-in', 'home', [
  ['', 'Chụp ảnh', go50()],
  ['b', 'Xin quyền dùng máy ảnh', app => ACT.cam50(app)],
  ['c', 'Chọn khung ảnh', go50(app => ACT.frame50(app))],
  ['d', 'Đã chụp vài tấm', go50(three50)],
  ['e', 'Sửa một tấm, thẻ địa điểm', go50(app => { three50(app); app.S.ck.ph[1].k = 2; ACT.sel50(app, 1); }, 'Bảo tàng Chăm')],
  ['f', 'Chọn ảnh có sẵn', go50(app => { ACT.roll50(app); ACT.tick50(app, 'mykhe'); ACT.tick50(app, 'sontra'); })],
  ['g', 'Chọn nơi', go50(app => { three50(app); ACT.next50(app); })],
  ['h', 'Gõ để tìm', go50(app => { three50(app); ACT.next50(app); key18(app, '.q50', 'mì quảng'); })],
  ['i', 'Viết bài, còn trống', write50('Bảo tàng Chăm')],
  ['k', 'Viết bài, đã điền', write50('Bảo tàng Chăm', full50)],
  ['l', 'Đang ở xa nơi này', write50('Bãi Sau')],
  ['m', 'Ghi chi phí', write50('Bảo tàng Chăm', app => { ACT.pay50(app); const e = app.el.querySelector('.mn57'); e.value = '120000'; SCREEN.stop.input(app, e); })],
  ['n', 'Bỏ những gì đã nhập', write50('Bảo tàng Chăm', app => ACT.shut50(app))],
  ['o', 'Vừa đăng xong', write50('Bảo tàng Chăm', app => { full50(app); ACT.send50(app); })],
  ['p', 'Tuỳ chọn bài của mình', write50('Bảo tàng Chăm', app => { full50(app); ACT.send50(app); app.clear(); tap(app, '.p09 .dots'); })],
]]);
