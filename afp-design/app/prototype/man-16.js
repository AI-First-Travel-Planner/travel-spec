/* RD-16 Xuất lịch trình. Lối vào và hai kiểu xuất theo OD-12c, mẫu xin visa theo OD-16. Bảng lịch trình ghi rõ chỗ thiếu giá như màn chi phí */
STATE.x16 = () => ({ f: { n: '', c: '', p: '', m: '' }, why: 0, er: {}, busy: '', fee: true });
const WHY16 = [['Du lịch', 'Tourism'], ['Công tác', 'Business'], ['Thăm thân', 'Visiting relatives']];
const day16 = (j, d) => { const x = new Date(j.at || D63); x.setDate(x.getDate() + d); return x; };
const fname16 = (j, en) => en ? 'Schedule-of-Stay.pdf' : `Lich-trinh-${city11(j).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '-')}.pdf`;
/* Giá một điểm dừng cho cả nhóm: bữa ăn theo món đã chọn, nơi tham quan theo giá vé; không có giá thì ghi "chưa gồm" như màn chi phí */
const fee16 = (t, s) => {
  const n = ppl(t.j) || 1;
  if (s.opts) return s.opts[s.o][1] * 1000 * n;
  if (s.food) return null;
  const p = s.budget ?? PRICE19[s.name] ?? TICK[s.name] ?? (FREE64.test(s.name) ? 0 : null);
  return p == null ? null : s.budget ?? p * n;
};
const val16 = v => v == null ? '<em>chưa gồm</em>' : v ? money(v) : 'Miễn phí';
/* Trang A4 thu nhỏ để xem trước. Giấy luôn trắng, kể cả khi máy để nền tối */
const paper16 = (S, t) => {
  const { j } = t, c = cost64(t), fee = S.x16.fee;
  return `<article class="pp16" aria-label="Xem trước bảng lịch trình"><header><b>Lịch trình ${city11(j)}</b><span>${when11(j)} · ${ppl(j) || 1} người</span></header>
<table><thead><tr><th>Giờ</th><th>Điểm dừng</th>${fee ? '<th>Chi phí ước tính</th>' : ''}</tr></thead>${t.days.map((l, d) => `<tbody><tr class="dh16"><th colspan="${fee ? 3 : 2}">Ngày ${d + 1} · ${dm(day16(j, d))}</th></tr>${l.map(s => `<tr><td>${clock(s.t)}</td><td>${nameOf(s)}</td>${fee ? `<td>${val16(fee16(t, s))}</td>` : ''}</tr>`).join('')}</tbody>`).join('')}</table>
${fee ? `<div class="sm16"><span>Tổng ước tính<b>${money(c.total)}</b></span>${c.miss.length ? '<em>Ước tính chưa đủ</em>' : ''}${c.miss.length ? '<p>Khoản ghi "chưa gồm" chưa có giá nên chưa cộng vào tổng.</p>' : ''}<p>Đã cộng ${money(c.spare)} dự phòng.</p></div>` : ''}</article>`;
};
OVER.exp16 = () => sheet63('Xuất lịch trình', '', `<div class="ch16">${[['table', 'Bảng lịch trình', 'PDF như bảng tính: từng ngày, giờ, điểm dừng, chi phí. Để xem lại hoặc gửi cho bạn đồng hành.', 'table16'], ['stamp', 'Lịch trình xin visa', 'Mẫu tiếng Anh nộp đại sứ quán, có thông tin hộ chiếu. Xuất PDF, Word hoặc ảnh.', 'visa16']].map(([ic, n, s, k]) => `<button type="button" ${a('to16', k)}><i>${I(ic)}</i><span><b>${n}</b>${s}</span>${I('caret-right')}</button>`).join('')}</div>`);
SCREEN.table16 = S => {
  const t = job(S).cur, { busy } = S.x16;
  return `<div class="c64 m11 st39 t16"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Bảng lịch trình</h1></header><div class="scroll" data-k="t16">
<div class="box11">${sw39('coins', 'Gồm chi phí ước tính', a('fee16'), S.x16.fee, 'Tắt nếu chỉ cần ngày giờ và điểm dừng')}</div>${paper16(S, t)}</div>
<footer class="ft31 two16"><button type="button" class="btn tonal" ${a('send16')}>${I('share-network')}Gửi</button><button type="button" class="btn primary" ${busy ? 'disabled' : ''} ${a('save16', 'pdf')}>${busy ? 'Đang tạo PDF…' : `${I('file-pdf')}Tải PDF`}</button></footer></div>`;
};
OVER.send16 = S => sheet63('Gửi bảng lịch trình', fname16(job(S).cur.j), `<div class="ch16">${[['chat-circle', 'Trò chuyện của chuyến', `Gửi cho ${mem22(job(S)).length - 1 || 'những'} người đi cùng`, a('sent16')], ['share-network', 'Ứng dụng khác', 'Mở bảng chia sẻ của điện thoại', a('os16')]].map(([ic, n, s, act]) => `<button type="button" ${act}><i>${I(ic)}</i><span><b>${n}</b>${s}</span>${I('caret-right')}</button>`).join('')}</div>`);
/* Thông tin hộ chiếu chỉ ở trong máy để tạo tệp; rời màn là xoá */
const fv16 = (S, k, t, more = '') => { const e = S.x16.er[k]; return `<label><small>${t}</small><span><input class="i16" data-f="${k}" value="${esc(S.x16.f[k])}" aria-invalid="${!!e}" ${e ? `aria-describedby="e16${k}"` : ''} ${more}></span></label>${e ? `<p class="bad" id="e16${k}">${e}</p>` : ''}`; };
SCREEN.visa16 = S => {
  const x = S.x16, b = (k, ic, n, c) => `<button type="button" class="btn ${c}" ${x.busy ? 'disabled' : ''} ${a('save16', k)}>${x.busy === k ? 'Đang tạo…' : `${I(ic)}${n}`}</button>`;
  return `<div class="c64 m11 st39 v16"><header>${ib('arrow-left', 'Quay lại', a('bk16'))}<h1>Lịch trình xin visa</h1></header><div class="scroll" data-k="v16">
<p class="to16">Bản lịch trình khổ A4 bằng tiếng Anh theo mẫu "Schedule of Stay", để in nộp đại sứ quán hoặc mang theo khi xuất nhập cảnh.</p>
<div class="fm36">${fv16(S, 'n', 'Họ tên (như trong hộ chiếu)', 'autocomplete="name" autocapitalize="characters" spellcheck="false"')}<p class="hn16">Nhập đúng tên in trên hộ chiếu. Có thể nhập cho người khác đi cùng chuyến.</p>${fv16(S, 'c', 'Quốc tịch (tiếng Anh)', 'placeholder="Ví dụ: Korean" spellcheck="false"')}${fv16(S, 'p', 'Số hộ chiếu', 'autocapitalize="characters" spellcheck="false"')}${fv16(S, 'm', 'Điện thoại hoặc email liên hệ', 'inputmode="email" spellcheck="false"')}</div>
<h2 class="sec">Mục đích chuyến đi</h2><div class="opt">${WHY16.map(([n], i) => `<button type="button" class="chip" aria-pressed="${x.why === i}" ${a('why16', i)}>${n}</button>`).join('')}</div>
<section class="nt16">${I('shield-check')}<p>Thông tin hộ chiếu chỉ dùng để tạo tệp ngay trên máy này: không gửi lên máy chủ và không được lưu lại.</p></section>
<section class="vf39">${I('info', 1)}<p>Đây là kế hoạch do bạn tự lập, không phải xác nhận đặt chỗ. Đại sứ quán có thể yêu cầu vé máy bay, đặt phòng và giấy tờ khác, hãy xem danh mục hồ sơ chính thức.</p></section></div>
<footer class="ft31"><small class="lb16">Tải xuống</small><div class="dl16">${b('pdf', 'file-pdf', 'PDF', 'primary')}${b('img', 'image', 'Ảnh', 'tonal')}${b('doc', 'file-doc', 'Word', 'tonal')}</div></footer></div>`;
};
SCREEN.visa16.input = (app, e) => {
  if (!e.matches('.i16')) return; const x = app.S.x16, k = e.dataset.f; x.f[k] = e.value;
  if (x.er[k]) { x.er[k] = ''; e.setAttribute('aria-invalid', 'false'); app.el.querySelector(`#e16${k}`)?.remove(); }
};
/* Tệp đã tạo: trang tiếng Anh theo mẫu Schedule of Stay */
SCREEN.doc16 = S => {
  const t = job(S).cur, { j } = t, x = S.x16, bed = t.bed.opts[t.bed.o][0], f = x.f;
  return `<div class="c64 m11 d16"><header>${ib('x', 'Đóng', a('back'))}<h1>${fname16(j, 1)}</h1>${ib('share-network', 'Gửi tệp', a('os16'))}</header><div class="scroll" data-k="d16"><article class="pp16 en16" lang="en" aria-label="Schedule of Stay">
<header><b>SCHEDULE OF STAY</b><span>Viet Nam · ${dm(day16(j, 0))} – ${dm(day16(j, t.days.length - 1))}/${day16(j, 0).getFullYear()}</span></header>
<dl>${[['Full name', esc(f.n.toUpperCase())], ['Nationality', esc(f.c)], ['Passport No.', esc(f.p.toUpperCase())], ['Purpose', WHY16[x.why][1]], ['Contact', esc(f.m) || '—']].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
<table><thead><tr><th>Date</th><th>City</th><th>Accommodation</th><th>Plan</th></tr></thead><tbody>${t.days.map((l, d) => `<tr><td>${dm(day16(j, d))}</td><td>${where(j.q)?.[0] || city11(j)}</td><td>${d < t.days.length - 1 ? bed : '—'}</td><td>${l.filter(s => !s.opts).map(nameOf).join(', ') || '—'}</td></tr>`).join('')}</tbody></table>
<p>This is a self-made travel plan, not a booking confirmation.</p></article></div></div>`;
};
const go16 = (app, n) => { app.stack.push({ n }); app.draw(); };
const clear16 = S => { S.x16 = STATE.x16(); };
DO39.add('save16'); DO39.add('sent16');
Object.assign(ACT, {
  exp16(app) { app.open('exp16'); },
  to16(app, k) { app.close(); clear16(app.S); go16(app, k); },
  fee16(app) { app.S.x16.fee = !app.S.x16.fee; app.draw(); },
  send16(app) { app.open('send16'); },
  sent16(app) { app.close(); app.toast('Đã gửi bảng lịch trình vào trò chuyện của chuyến.'); },
  os16(app) { app.close(); app.toast('Đã mở bảng chia sẻ của điện thoại.'); },
  why16(app, i) { app.S.x16.why = +i; app.draw(); },
  bk16(app) { clear16(app.S); ACT.back(app); },
  save16(app, k) {
    const x = app.S.x16, visa = app.top().n === 'visa16';
    if (visa) {
      const f = x.f, er = {};
      if (!f.n.trim()) er.n = 'Nhập họ tên như trong hộ chiếu.';
      if (!f.c.trim()) er.c = 'Nhập quốc tịch bằng tiếng Anh.';
      if (!f.p.trim()) er.p = 'Nhập số hộ chiếu.'; else if (!/^[A-Za-z0-9]{6,9}$/.test(f.p.trim())) er.p = 'Số hộ chiếu gồm 6 đến 9 chữ cái hoặc chữ số.';
      x.er = er; if (Object.keys(er).length) { app.draw(); app.el.querySelector('.v16 [aria-invalid=true]')?.focus(); return; }
    }
    x.busy = k; app.draw();
    const name = visa ? fname16(null, 1).replace('.pdf', { pdf: '.pdf', img: '.png', doc: '.docx' }[k]) : fname16(job(app.S).cur.j);
    setTimeout(() => { x.busy = ''; if (visa) go16(app, 'doc16'); else app.draw(); app.toast(`Đã lưu "${name}" vào Tải xuống.`); }, app.quiet ? 0 : 900);
  },
});
/* Mẫu điền sẵn cho các khung */
const fill16 = app => Object.assign(app.S.x16.f, { n: 'Kim Min Ji', c: 'Korean', p: 'M12345678', m: 'minji@example.com' });
const on16 = f => app => { open11('dn', 'manage')(app); ACT.exp16(app); f?.(app); };
MAN.push(['16', 'Xuất lịch trình', 'home', [
  ['', 'Chọn kiểu xuất', on16()],
  ['b', 'Bảng lịch trình', on16(app => ACT.to16(app, 'table16'))],
  ['c', 'Gửi bảng lịch trình', on16(app => { ACT.to16(app, 'table16'); ACT.send16(app); })],
  ['d', 'Lịch trình xin visa', on16(app => ACT.to16(app, 'visa16'))],
  ['e', 'Thiếu thông tin hộ chiếu', on16(app => { ACT.to16(app, 'visa16'); app.S.x16.f.n = 'Kim Min Ji'; app.S.x16.f.p = 'M12'; ACT.save16(app, 'pdf'); })],
  ['f', 'Tệp xin visa đã tạo', on16(app => { ACT.to16(app, 'visa16'); fill16(app); ACT.save16(app, 'pdf'); })],
]]);
