/* RD-62 Chọn một phương án: ba phương án trên cùng một màn, theo đúng thứ tự máy chủ trả về. Chạm để mở, hai cái còn lại vẫn thấy tên và chi phí */
const STYLES = ['Thong thả', 'Đi được nhiều nơi', 'Ăn là chính'];
/* Bộ mẫu thứ hai, để thấy kết quả khác đi sau khi lên lịch lại */
const AGAIN = ['Sáng đi, chiều nghỉ', 'Ít di chuyển', 'Theo người địa phương'];
const WISH = ['Thong thả hơn', 'Ít di chuyển', 'Tiết kiệm hơn', 'Nhiều món ngon', 'Nhiều nơi ngoài trời'];
/* Nơi có sẵn ảnh thì có lịch mẫu riêng, nơi khác dùng lịch mẫu chung */
const SAMPLE = {
  'Hội An': [['hoianst', ['Phố cổ, Chùa Cầu', 'Làng rau Trà Quế, biển An Bàng', 'Làng gốm Thanh Hà']], ['mykhe', ['Phố cổ, làng gốm Thanh Hà', 'Ngũ Hành Sơn, biển Mỹ Khê', 'Cù Lao Chàm']], ['miquang', ['Cao lầu, chợ Hội An', 'Mì Quảng, lớp nấu ăn Trà Quế', 'Cơm gà, chè bắp Cẩm Nam']]],
  'Vũng Tàu': [['baisau', ['Bãi Sau, cà phê ven biển', 'Mũi Nghinh Phong, Bãi Trước', 'Hồ Cốc']], ['haidang', ['Hải đăng, tượng Chúa Kitô', 'Bạch Dinh, Hòn Bà', 'Hồ Mây, Bãi Trước']], ['banhkhot', ['Bánh khọt, Bãi Sau', 'Chợ Xóm Lưới, lẩu cá đuối', 'Bánh bông lan, Bãi Trước']]],
};
const COMMON = [['Dạo trung tâm, cà phê', 'Một điểm ngắm cảnh, nghỉ trưa dài', 'Mua quà, về sớm'], ['Bốn điểm trong trung tâm', 'Ba điểm ngoại thành', 'Bảo tàng, chợ'], ['Món đặc sản, chợ đêm', 'Quán lâu năm, lớp nấu ăn', 'Ăn sáng ở chợ, mua quà']];
const days62 = j => ({ '1 tuần': 7 }[j.d] || parseInt(j.d) || 2);
/* Chuyến dài hơn lịch mẫu thì các ngày sau lấy ở đây */
const MORE62 = ['Chợ sáng, cà phê ven sông', 'Dạo phố, quán quen', 'Nghỉ ngơi, mua quà', 'Đi dạo công viên, chợ đêm', 'Cà phê sáng, món địa phương', 'Mua đặc sản, dạo chiều'];
/* Ngày thứ d ở nơi nào, và là ngày thứ mấy ở nơi đó: chia đều các ngày theo thứ tự điểm đến */
const city62 = (j, d, days) => { const l = j.to?.length > 1 ? j.to : [where(j.q)?.[0]], k = Math.floor(d * l.length / days); return [l[k], d - Math.ceil(k * days / l.length)]; };
const plans = j => {
  const w = where(j.q), own = SAMPLE[w?.[0]], days = days62(j), n = ppl(j);
  const alt = (j.again || 0) % 2;
  return (!j.again && j.names || (alt ? AGAIN : STYLES)).map((name, k) => [name, (k + alt) % 3]).map(([name, i]) => ({
    name, days,
    img: own ? IMG(own[i][0]) : `style="background-image:url(photos/${w?.[1] || 'palms'}.jpg);background-size:auto 420px;background-position:${['20% 90%', '85% 85%', '50% 70%'][i]}"`,
    who: n > 1 ? `cho ${n} người` : n ? '' : 'mỗi người',
    at: Array.from({ length: days }, (_, d) => city62(j, d, days)[0]),
    list0: Array.from({ length: days }, (_, d) => { const [c, x] = city62(j, d, days); return (SAMPLE[c]?.[i][1] || COMMON[i])[x] || MORE62[(d + i * 2) % 6]; }),
  })).map((p, i) => {
    /* Đã chỉnh ở màn lịch từng ngày thì hiện đúng theo bản đã chỉnh */
    const t = j.drafts?.[i], c = cost64(t || makeTrip(j, p));
    return { ...p, src: t?.src, miss: c.miss.join(', '), not: [t?.note, j.money && c.total > j.money ? `Vượt ngân sách của bạn ${money(c.total - j.money)}` : ''].filter(Boolean), name: p.name, days: t ? t.days.length : days, cost: money(c.total), list: t ? t.days.slice(0, 3).map(l => l.filter(s => s.name).map((s, k) => k && !t.src ? s.name[0].toLowerCase() + s.name.slice(1) : s.name).join(', ') || 'Chưa có hoạt động') : p.list0 };
  });
};
const flag62 = (j, i) => `<button type="button" class="iconbtn flag" ${j.bad?.[i] ? 'disabled aria-label="Đã báo phương án này"' : 'aria-label="Báo phương án không phù hợp"'} ${a('flag62', i)}>${I('flag', j.bad?.[i] ? 1 : 0)}</button>`;
SCREEN.options = S => {
  S.cur63 = false; S.day = 0;
  const j = S.jobs[S.job], on = j.sel || 0;
  return `<div class="cmp62"><header><h1>Bạn thích lịch nào?<small>${!j.again && j.names ? `3 phương án từ lịch của ${SH10[j.src].who[2]}` : `3 phương án cho ${j.to ? city11(j) : where(j.q)?.[0] || 'chuyến mới'}`}</small></h1>${j.cur ? ib('x', 'Đóng, giữ lịch đang dùng', a('keepOld')) : ib('x', 'Đóng, về Trang chủ', a('go', 'home', 'Trang chủ'))}</header>
${plans(j).map((p, i) => `<article class="opt62 ${i === on ? 'on' : ''}"><button type="button" class="ph" aria-expanded="${i === on}" ${a('openOpt', i)} ${p.img}><span><b>${p.name}</b>Ước tính ${p.cost} ${p.who}</span></button>${flag62(j, i)}
<div class="more" ${i === on ? '' : 'inert'}><div><ul${p.src ? ' class="ln62"' : ''}>${p.list.map((t, k) => `<li><em>Ngày ${k + 1}</em>${t}</li>`).join('')}</ul>${p.not.map(t => `<p class="not10">${I('warning-circle', 1)}${t}</p>`).join('')}${p.days > 3 || p.miss ? `<p>${[p.days > 3 ? `Còn ${p.days - 3} ngày nữa` : '', p.miss ? `Ước tính chưa gồm ${p.miss}` : ''].filter(Boolean).join('. ')}</p>` : ''}
<div class="two"><button type="button" class="btn tonal" ${a('go', 'detail', 'Lịch từng ngày')}>Xem và chỉnh</button><button type="button" class="btn primary" ${a('ask62', i)}>Chọn</button></div></div></div></article>`).join('')}
<button type="button" class="btn text redo" ${a('redo')}>${I('sparkle', 1)}Chưa ưng? Lên lịch lại</button></div>`;
};
OVER.pick62 = (S, i) => `<section class="dialog dlg" role="alertdialog" aria-label="Chọn phương án"><b>Chọn “${plans(S.jobs[S.job])[i].name}”?</b><p>Phương án này sẽ thành lịch trình của chuyến đi. Hai phương án còn lại sẽ không được lưu.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Xem lại</button><button type="button" class="btn primary" ${a('save62', i)}>Chọn</button></div></section>`;
const redoNote = S => {
  const k = keeps(trip(S)), n = k.map(x => nameOf(x.s));
  return (k.length ? `Giữ nguyên ${n.slice(0, 2).join(', ')}${n.length > 2 ? ` và ${n.length - 2} nơi khác` : ''}. ` : '') + (S.cur63 ? 'Lịch đang dùng chỉ đổi khi bạn chọn phương án mới.' : 'Kết quả mới sẽ thay ba phương án này.');
};
OVER.redo = S => `<section class="osheet bad62" role="dialog" aria-label="Lên lịch lại"><div class="sh"><b>Bạn muốn đổi gì?</b>${ib('x', 'Đóng', a('close'))}</div><div class="opt">${WISH.map((t, k) => `<button type="button" class="chip" aria-pressed="false" ${a('wish', k)}>${t}</button>`).join('')}</div><textarea rows="2" aria-label="Điều khác bạn muốn đổi" placeholder="Hoặc kể thêm cho AI"></textarea><p class="note">${redoNote(S)}</p><button type="button" class="btn primary block" ${a('redo2')}>${I('sparkle', 1)}Lên lịch lại</button></section>`;
OVER.bad62 = (S, i) => `<section class="osheet bad62" role="dialog" aria-label="Báo phương án không phù hợp"><div class="sh"><b>Phương án này chưa ổn?</b>${ib('x', 'Đóng', a('close'))}</div><p>Báo để AI đề xuất tốt hơn. Phương án và lịch trình của bạn không bị thay đổi.</p><textarea rows="3" aria-label="Lý do, không bắt buộc" placeholder="Lý do (không bắt buộc)"></textarea><button type="button" class="btn primary block" ${a('sent62', i)}>Gửi báo cáo</button></section>`;
Object.assign(ACT, {
  redo(app) { app.open('redo'); },
  wish(app, k, b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
  redo2(app) {
    const { S } = app, j = S.jobs[S.job];
    app.close();
    if (keys11(S).some(k => !S.jobs[k].done)) return app.toast('AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé');
    /* Từ đây AI lên lịch theo điểm đến mới */
    const keep = keeps(trip(S)), moves = trip(S).days.map(l => l.moves), end = j.off ? days62(j) : 1 / 0;
    if (j.to) j.q = j.to[0];
    Object.assign(j, { again: (j.again || 0) + 1, done: false, sel: 0, bad: {}, keep: keep.map(x => ({ ...x, d: Math.min(x.d, end - 1) })), moves: moves.slice(0, end), drafts: {}, fresh: true });
    ACT.seeJob(app, S.job);
    runJob(app, j);
  },
  flag62(app, i) { app.open('bad62', i); },
  sent62(app, i) { const j = app.S.jobs[app.S.job]; (j.bad ??= {})[i] = true; app.close(); app.draw(); app.toast('Cảm ơn bạn đã báo. Phương án và lịch trình của bạn không thay đổi.'); },
  /* Đổi lớp tại chỗ để thẻ co giãn mượt, không vẽ lại màn */
  openOpt(app, i) {
    /* Chạm vào ảnh của phương án đang mở thì xem lịch */
    if (i === (app.S.jobs[app.S.job].sel || 0)) return ACT.go(app, 'detail', 'Lịch từng ngày');
    app.S.jobs[app.S.job].sel = i;
    app.el.querySelectorAll('.opt62').forEach((e, k) => {
      e.classList.toggle('on', k === i);
      e.querySelector('.ph').setAttribute('aria-expanded', k === i);
      e.querySelector('.more').inert = k !== i;
    });
  },
  ask62(app, i) { app.open('pick62', i); },
  save62(app, i) { const j = app.S.jobs[app.S.job]; const { notes, pics, pay, back, desc } = j.cur || {}; j.picked = plans(j)[i].name; j.cur = Object.assign(draft(j, i), { notes, pics, pay, back, desc }); j.drafts = {}; j.fresh = j.off = false; j.base = null; j.len = 0; app.close(); ACT.go(app, 'home'); app.toast('Đã thêm vào Chuyến đi của tôi.'); },
  /* Xem phương án thì bỏ màn chờ khỏi đường quay lại */
  options(app) { app.stack = [{ n: 'home' }, { n: 'options' }]; app.draw(); },
});
const ready = app => { ACT.idea(app, 1); ACT.plan(app); app.S.jobs[0].done = true; ACT.options(app); };
MAN.push(['62', 'So sánh 3 phương án', 'home', [
  ['', 'Chạm để mở từng phương án', ready],
  ['b', 'Hỏi lại trước khi chọn', app => { ready(app); tap(app, '[data-a*=ask62]'); }],
  ['c', 'Báo phương án không phù hợp', app => { ready(app); tap(app, '[data-a*=flag62]'); }],
  ['d', 'Lên lịch lại', app => { ready(app); tap(app, '[data-a*=redo]'); app.el.querySelector('.osheet .chip').setAttribute('aria-pressed', true); }],
]]);
