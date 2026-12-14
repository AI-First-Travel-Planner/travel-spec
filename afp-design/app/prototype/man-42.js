/* RD-42 Đóng góp địa điểm và Đóng góp của tôi. Bố cục theo OD-42 và OD-43; thêm ghim trên bản đồ khi không có link, báo nơi đã có trong ứng dụng, sửa và rút lại khi đang chờ; đề xuất sửa và báo đóng cửa ở trang địa điểm cũng nằm ở đây */
/* Nơi minh hoạ đọc được từ link rút gọn */
const LINK42 = { OcBaBay: { n: 'Ốc Bà Bảy', ad: '45 Nguyễn Văn Thoại, Sơn Trà, Đà Nẵng', k: 0 }, CauRong: { n: 'Cầu Rồng' } };
const SAMPLE42 = 'https://maps.app.goo.gl/OcBaBay';
const new42 = () => ({ id: 0, link: '', st: '', pl: null, n: '', k: null, txt: '', s: [0, 0, 0, 0], ph: [] });
STATE.gv = () => ({ d: new42(), l: [], fix: [], t: 0 });
Object.assign(NET39, { give: ['Đóng góp địa điểm'], given: ['Đóng góp của tôi'] });
/* Link Google Maps: link rút gọn, hoặc link đầy đủ có tên nơi trong đường dẫn */
const read42 = t => {
  const m = t.trim().match(/^(?:https?:\/\/)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.|maps\.)?google\.[a-z.]+\/maps)\/(\S+)$/i); if (!m) return null;
  let n = m[1].match(/^place\/([^/@?]+)/)?.[1] || ''; try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch { n = ''; }
  return LINK42[m[1].split(/[/?]/)[0]] || { n };
};
const ok42 = d => ['ok', 'pin'].includes(d.st) && !!d.n.trim();

/* Kết quả kiểm tra link, nằm ngay dưới ô link */
const look42 = S => {
  const { st, pl } = S.gv.d, note = (c, ic, t) => `<p class="er42 ${c}" role="status">${I(ic, 1)}<span>${t}</span></p>`;
  if (st === 'run') return '<p class="er42" role="status"><span>Đang kiểm tra link…</span></p>';
  if (st === 'bad') return note('bad', 'warning-circle', 'Đây không phải link địa điểm của Google Maps. Trong Google Maps, mở địa điểm, chọn Chia sẻ rồi Sao chép.');
  if (st === 'sent') return note('', 'info', `Bạn đã gửi ${esc(pl.n)}, đang chờ xác minh.`);
  if (st === 'has') { const p = photo06(pl.n)[0]; return `${note('', 'info', 'Nơi này đã có trong ứng dụng.')}<button type="button" class="fd42" ${a('place06', pl.n)}><i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[fact06(pl.n).k][0])}</i><span><b>${pl.n}</b>${ADDR[pl.n] ? full(ADDR[pl.n]) : 'Địa chỉ: chưa xác định'}</span>${I('caret-right')}</button><p class="ht42">Thông tin chưa đúng? Mở địa điểm, chạm dấu ba chấm để đề xuất sửa.</p>`; }
  if (st === 'ok' || st === 'pin') return `${note('ok', 'check-circle', st === 'pin' ? 'Đã ghim vị trí.' : pl.n ? 'Đã tìm thấy địa điểm.' : 'Link dùng được, nhưng chưa đọc được tên. Bạn điền giúp nhé.')}<div class="mb06"><div class="map56" aria-hidden="true">${map06(pl.n)}</div><span class="mk06" aria-hidden="true">${I('map-pin', 1)}</span></div><p class="ht42">${pl.ad ? full(pl.ad) : 'Địa chỉ: chưa xác định'}</p>`;
  return '';
};
/* Nơi không bán đồ ăn thì không hỏi sao Đồ ăn */
const stars42 = d => [0, 1, 2, 3].filter(k => k || !d.k).map(k => star50(d, k).replaceAll('"star50"', '"star42"')).join('');
SCREEN.give = S => {
  const { d } = S.gv;
  return `<div class="c64 g42"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>${d.id ? 'Sửa đóng góp' : 'Đóng góp địa điểm'}</h1></header><div class="scroll" data-k="g42">
${d.id ? '' : `<section class="in42"><p>Biết một nơi hay mà ứng dụng chưa có? Thêm vào để mọi người cùng tới.</p><ul><li>${I('link-simple')}Dán link Google Maps của địa điểm</li><li>${I('pencil-simple')}Viết đánh giá và thêm ảnh</li><li>${I('seal-check')}Được ghi tên người đóng góp</li></ul></section>`}
<label class="lb42" for="lk42">Link Google Maps</label><div class="ip42">${I('link-simple')}<input id="lk42" class="lk42" type="url" inputmode="url" maxlength="400" autocapitalize="none" spellcheck="false" placeholder="https://maps.app.goo.gl/…" value="${esc(d.link)}"><button type="button" class="btn text" ${a('paste42')}>Dán</button></div>
<div class="tw42"><button type="button" class="btn tonal ck42" ${d.link.trim() ? '' : 'disabled'} ${a('check42')}>${I('magnifying-glass')}Kiểm tra link</button><button type="button" class="btn text" ${a('pin42')}>${I('map-pin-plus')}Ghim bản đồ</button></div>
<div class="lo42">${look42(S)}</div>
<label class="lb42" for="nm42">Tên địa điểm</label><div class="ip42"><input id="nm42" class="nm42" type="text" maxlength="80" placeholder="Ví dụ: Phở Cô Mai" value="${esc(d.n)}"></div>
<h2 class="lb42">Loại <small>không bắt buộc</small></h2><div class="rail kd42" data-k="kd42">${KIND.map(([ic, t], k) => `<button type="button" class="chip" aria-pressed="${k === d.k}" ${a('kind42', k)}>${I(ic)}${t}</button>`).join('')}</div>
<label class="lb42" for="tx42">Đánh giá của bạn <small>không bắt buộc</small></label><textarea id="tx42" class="tx42" rows="4" maxlength="1000" placeholder="Nơi này có gì hay? Nên đi giờ nào?">${esc(d.txt)}</textarea>
<div class="srs50">${stars42(d)}</div>
<h2 class="lb42">Ảnh <small>tối đa 3 ảnh</small></h2><div class="ph42">${d.ph.map((p, i) => `<span ${IMG(p)}>${ib('x', `Bỏ ảnh ${i + 1}`, a('unpic42', i))}</span>`).join('')}${d.ph.length < 3 ? `<button type="button" ${a('roll42')}>${I('camera')}Thêm ảnh</button>` : ''}</div>
<p class="ht42">Đánh giá và ảnh chỉ hiện công khai sau khi địa điểm được xác minh.</p></div>
<footer><button type="button" class="btn primary block" ${ok42(d) ? '' : 'disabled'} ${a('send42')}>${d.id ? 'Lưu thay đổi' : 'Gửi đóng góp'}</button></footer></div>`;
};
SCREEN.give.input = (app, e) => {
  const { d } = app.S.gv;
  if (e.matches('.lk42')) { Object.assign(d, { link: e.value, st: '', pl: null }); app.el.querySelector('.lo42').innerHTML = ''; app.el.querySelector('.ck42').disabled = !e.value.trim(); }
  else if (e.matches('.nm42')) d.n = e.value;
  else if (e.matches('.tx42')) d.txt = e.value;
  app.el.querySelector('.g42 footer .btn').disabled = !ok42(d);
};
OVER.pin42 = () => `<section class="pin18" role="dialog" aria-label="Ghim bản đồ"><div class="map56" aria-label="Bản đồ, kéo để chọn chỗ">${svg56(F50, '')}</div><div class="mk18" aria-hidden="true">${I('map-pin', 1)}</div><header>${ib('arrow-left', 'Quay lại', a('close'))}<b>Đà Nẵng</b></header><footer><p>Kéo bản đồ để đưa ghim tới đúng chỗ</p><button type="button" class="btn primary block" ${a('pinned42')}>Ghim ở đây</button></footer></section>`;
OVER.roll42 = S => sheet63('Chọn ảnh', `Còn chọn được ${3 - S.gv.d.ph.length} ảnh`, `<div class="roll11" data-k="rl42">${ROLL.map((p, i) => `<button type="button" aria-label="Ảnh ${i + 1}" ${S.gv.d.ph.includes(p) ? 'disabled' : ''} ${IMG(p)} ${a('pic42', p)}></button>`).join('')}</div>`, 's13 rl50');

/* Trạng thái: đang chờ, đã nhận, chưa nhận kèm lý do */
const ST42 = { wait: ['hourglass', 'Đang chờ xác minh', 'no'], ok: ['check-circle', 'Đã lên ứng dụng', 'on'], no: ['warning-circle', 'Chưa nhận', 'er'] };
const tag42 = x => { const [ic, t, c] = ST42[x.st]; return `<em class="tg42 ${c}">${I(ic, 1)}${x.st === 'ok' && x.what ? 'Đã cập nhật' : t}</em>`; };
const pic42 = x => { const p = x.what ? photo06(x.n)[0] : x.ph[0]; return `<i ${p ? IMG(p) : ''}>${p ? '' : I(x.what ? KIND[fact06(x.n).k][0] : x.k == null ? 'map-pin' : KIND[x.k][0])}</i>`; };
SCREEN.given = S => {
  const { t } = S.gv, two = [S.gv.l, S.gv.fix], l = two[t];
  return `<div class="c64 v42"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Đóng góp của tôi</h1>${ib('plus', 'Đóng góp địa điểm', a('add42'))}</header>
<div class="tb36" role="tablist">${['Địa điểm mới', 'Chỉnh sửa'].map((n, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('t42', i)}>${n}${two[i].length ? ` ${two[i].length}` : ''}</button>`).join('')}</div>
<div class="scroll" data-k="v42${t}" role="tabpanel">${l.length ? l.map(x => `<button type="button" class="rw18" ${a('one42', x.id)}>${pic42(x)}<span><b>${esc(x.n)}</b><small>${x.what || (x.ad ? full(x.ad) : 'Địa chỉ: chưa xác định')}</small>${tag42(x)}</span>${I('caret-right')}</button>`).join('')
    : `<div class="state">${mascot('hi', 'still')}<b>${t ? 'Chưa có chỉnh sửa nào' : 'Chưa có đóng góp nào'}</b><p>${t ? 'Thấy giờ mở cửa hay địa chỉ chưa đúng? Mở địa điểm, chạm dấu ba chấm để đề xuất sửa.' : 'Dán link Google Maps của một nơi bạn thích để bắt đầu.'}</p><button type="button" class="btn primary" ${t ? a('go', 'find', 'Tìm') : a('add42')}>${t ? 'Tìm địa điểm' : 'Đóng góp địa điểm'}</button></div>`}</div></div>`;
};
const get42 = (S, id) => [...S.gv.l, ...S.gv.fix].find(x => x.id === id);
OVER.one42 = (S, id) => {
  const x = get42(S, id), wait = x.st === 'wait', rate = x.s?.map((v, k) => v && (k || !x.k) ? `<div><dt>${MARK09[k]}</dt><dd>${I('star', 1)}${v}</dd></div>` : '').join('');
  return sheet63(esc(x.n), `Gửi ${x.at.toLowerCase()}`, `<div class="dt42">${tag42(x)}${x.why ? `<p>${x.why}</p>` : ''}${x.what ? `<b>${x.what}</b>` : ''}${x.txt.trim() ? `<p class="qt42">${esc(x.txt.trim())}</p>` : ''}${rate ? `<dl class="mk09">${rate}</dl>` : ''}${x.ph?.length ? `<div class="ph42">${x.ph.map(p => `<span ${IMG(p)}></span>`).join('')}</div>` : ''}</div>
<div class="two">${wait ? `<button type="button" class="btn text red11" ${a('drop42', id)}>Rút lại</button>` : ''}${x.what || x.st === 'ok' ? `<button type="button" class="btn primary" ${a('place06', x.n)}>Mở địa điểm</button>` : wait ? `<button type="button" class="btn primary" ${a('edit42', id)}>${I('pencil-simple')}Sửa</button>` : `<button type="button" class="btn primary" ${a('add42')}>Đóng góp nơi khác</button>`}</div>`, 's13 o42');
};
let id42 = 0;
/* Ghi một đề xuất sửa hoặc báo cáo gửi từ trang địa điểm */
const fix42 = (S, n, what, txt, bad) => { const x = { id: 'f' + ++id42, n, what, txt, bad, st: 'wait', at: 'Vừa xong' }; S.gv.fix.unshift(x); return x; };
const give42 = app => { app.close(); const i = app.stack.findIndex(x => x.n === 'give'); if (i < 0) app.stack.push({ n: 'give' }); else app.stack.length = i + 1; app.draw(); };
Object.assign(ACT, {
  add42(app) { if (app.S.gv.d.id) app.S.gv.d = new42(); give42(app); },
  paste42(app) { Object.assign(app.S.gv.d, { link: SAMPLE42, st: '', pl: null }); ACT.check42(app); },
  check42(app) {
    const { S } = app, { d } = S.gv, { link } = d;
    d.st = 'run'; app.draw();
    const done = () => {
      if (S.gv.d !== d || d.link !== link || d.st !== 'run') return;
      const pl = read42(link), is = n => bare18(n) === bare18(pl.n), has = pl?.n && Object.keys(GEO06).find(is), same = pl?.n && S.gv.l.some(x => x.id !== d.id && x.st === 'wait' && is(x.n));
      Object.assign(d, { pl: has ? { n: has } : pl, st: !pl ? 'bad' : has ? 'has' : same ? 'sent' : 'ok' });
      if (d.st === 'ok') { if (pl.n) d.n = pl.n; d.k ??= pl.k ?? null; }
      if (app.top().n === 'give') app.draw();
    };
    if (app.quiet) done(); else setTimeout(done, 700);
  },
  pin42(app) { app.open('pin42'); const f = { el: app.el, S: F50, quiet: app.quiet }, [x, y] = spin56(F50, [980, 1270]); cam56(f, { z: .8, x: 180 - .8 * x, y: 360 - .8 * y }); pan56(f, app.el.querySelector('.map56')); },
  pinned42(app) { Object.assign(app.S.gv.d, { link: '', st: 'pin', pl: { n: '' } }); app.close(); app.draw(); },
  kind42(app, k) { const { d } = app.S.gv; d.k = d.k === k ? null : k; app.draw(); },
  star42(app, k, i) { const { s } = app.S.gv.d; s[k] = s[k] === i ? 0 : i; app.draw(); },
  roll42(app) { app.open('roll42'); },
  pic42(app, p) { app.S.gv.d.ph.push(p); app.close(); app.draw(); },
  unpic42(app, i) { app.S.gv.d.ph.splice(i, 1); app.draw(); },
  send42(app) {
    const { S } = app, { d } = S.gv, i = S.gv.l.findIndex(y => y.id === d.id), x = { id: d.id || 'g' + ++id42, n: d.n.trim(), ad: d.pl.ad, link: d.link, pl: d.pl, how: d.st, k: d.k, txt: d.txt, s: d.s, ph: d.ph, st: 'wait', at: 'Vừa xong' };
    if (i < 0) S.gv.l.unshift(x); else S.gv.l[i] = x;
    Object.assign(S.gv, { d: new42(), t: 0 }); app.stack = [...app.stack.filter(y => !['give', 'given'].includes(y.n)), { n: 'given' }]; app.draw();
    app.toast(i < 0 ? 'Đã gửi. Cảm ơn bạn' : 'Đã lưu thay đổi');
  },
  t42(app, i) { app.S.gv.t = i; app.draw(); },
  one42(app, id) { app.open('one42', id); },
  edit42(app, id) { const x = get42(app.S, id); app.S.gv.d = { id, link: x.link, st: x.how, pl: x.pl, n: x.n, k: x.k, txt: x.txt, s: [...x.s], ph: [...x.ph] }; give42(app); },
  drop42(app, id) {
    const { S } = app, x = get42(S, id), l = x.what ? S.gv.fix : S.gv.l, i = l.indexOf(x), was = x.bad && S.bad06[x.n];
    l.splice(i, 1); if (x.bad) delete S.bad06[x.n];
    app.close(); app.draw(); app.toast('Đã rút lại', () => { l.splice(i, 0, x); if (was) S.bad06[x.n] = was; });
  },
});
/* Khung: mở từ Cài đặt */
const on42 = f => app => { ACT.go(app, 'me'); ACT.go(app, 'settings', ''); f(app); };
const do42 = (link, f) => on42(app => { ACT.go(app, 'give', ''); app.S.gv.d.link = link; ACT.check42(app); f?.(app); });
const full42 = on42(app => {
  const { S } = app, row = (n, ad, k, ph, st, at, more = {}) => ({ id: 'g' + ++id42, n, ad, k, link: SAMPLE42, pl: { n, ad }, how: 'ok', txt: '', s: [0, 0, 0, 0], ph, st, at, ...more });
  S.gv.l = [row('Ốc Bà Bảy', '45 Nguyễn Văn Thoại, Sơn Trà, Đà Nẵng', 0, ['banhkhot'], 'wait', 'Hôm nay', { txt: 'Ốc tươi, nước chấm ngon. Nên tới trước 18 giờ.', s: [5, 4, 3, 4] }), row('Sơn Trà Marina', 'Hồ Xanh, Thọ Quang, Sơn Trà, Đà Nẵng', 0, ['sontra'], 'ok', '2 tháng 12'), row('Quán nước đầu hẻm', null, 0, [], 'no', '28 tháng 11', { why: 'Link không còn mở được nên chưa xác minh được nơi này.' })];
  S.gv.fix = [{ id: 'f' + ++id42, n: 'Chợ Hàn', what: 'Đề xuất sửa: Giờ mở cửa', txt: 'Chợ mở từ 6:00 đến 19:00', st: 'ok', at: '5 tháng 12' }];
  S.bad06['Chè bắp Cẩm Nam'] = 'đóng cửa hẳn'; Object.assign(fix42(S, 'Chè bắp Cẩm Nam', 'Báo: Đóng cửa hẳn', '', true), { at: 'Hôm nay' });
  ACT.go(app, 'given', '');
});
MAN.push(['42', 'Đóng góp địa điểm', 'home', [
  ['', 'Mở lần đầu', on42(app => ACT.go(app, 'give', ''))],
  ['b', 'Đã tìm thấy địa điểm', do42(SAMPLE42)],
  ['c', 'Viết đánh giá, sẵn sàng gửi', do42(SAMPLE42, app => { Object.assign(app.S.gv.d, { txt: 'Ốc tươi, nước chấm ngon. Nên tới trước 18 giờ.', s: [5, 4, 3, 4], ph: ['banhkhot'] }); app.draw(); app.el.querySelector('.g42 .scroll').scrollTop = 9999; })],
  ['d', 'Link không đúng', do42('https://example.com/quan-oc')],
  ['e', 'Nơi đã có trong ứng dụng', do42('https://www.google.com/maps/place/Cầu+Rồng')],
  ['f', 'Ghim trên bản đồ', on42(app => { ACT.go(app, 'give', ''); ACT.pin42(app); })],
  ['g', 'Đóng góp của tôi, chưa có gì', on42(app => ACT.go(app, 'given', ''))],
  ['h', 'Đóng góp của tôi', full42],
  ['i', 'Chỉnh sửa đã gửi', app => { full42(app); ACT.t42(app, 1); }],
  ['j', 'Một đóng góp đang chờ', app => { full42(app); ACT.one42(app, app.S.gv.l[0].id); }],
]]);
