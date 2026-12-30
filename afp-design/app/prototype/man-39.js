/* RD-39 Cài đặt. Nhóm và thứ tự theo OnDetour. Thêm của travel-connect: khối tài khoản, loại thông báo, tải trước từng chuyến, thay đổi chờ gửi, xoá tài khoản ngay trong một lần chạm */
STATE.st = () => ({ open: '', lang: 'Tiếng Việt', cur: 'VND', auto: false, dark: false, push: new Set(['r', 'l', 'i', 'g', 'm']), code: '', in: '', fb: { k: 0, v: '' } });
/* on: đang tắt mạng; dl: các chuyến đã tải và lúc tải; was: bản chụp lúc mất mạng, để biết chuyến nào đã sửa; q: các chuyến đang gửi lên */
STATE.of = () => ({ on: false, dl: new Map([['dn', '08:40 hôm nay']]), load: null, was: {}, q: [] });
/* Tài khoản số điện thoại: ph là số đăng nhập, rỗng là tài khoản email hoặc Google. m: email liên hệ; ok: đã xác minh; no: đã lưu mà chưa gửi được thư; v, er: ô đang nhập và lỗi của ô */
STATE.ce = () => ({ ph: '', m: '', ok: false, no: false, v: '', er: '', busy: false });
const LANG39 = ['Tiếng Việt', 'English', 'ไทย', '日本語', '繁體中文', '简体中文', 'Русский', 'हिन्दी', '한국어', 'Français', 'Deutsch', 'Español'];
/* Tỷ giá minh hoạ: một đơn vị đổi được bao nhiêu đồng */
const CUR39 = { VND: ['₫', 'Việt Nam Đồng', 1], USD: ['$', 'Đô la Mỹ', 26300], EUR: ['€', 'Euro', 30500], GBP: ['£', 'Bảng Anh', 35000], JPY: ['¥', 'Yên Nhật', 168], KRW: ['₩', 'Won Hàn Quốc', 18], THB: ['฿', 'Baht Thái Lan', 810], SGD: ['S$', 'Đô la Singapore', 20300], AUD: ['A$', 'Đô la Úc', 17300], CAD: ['C$', 'Đô la Canada', 18900], TWD: ['NT$', 'Đô la Đài Loan', 850], RUB: ['₽', 'Rúp Nga', 330], INR: ['₹', 'Rupee Ấn Độ', 295] };
const conv39 = (c, vnd) => { const [s, , r] = CUR39[c], v = vnd / r; return `≈ ${s}${v.toLocaleString('vi-VN', { maximumFractionDigits: v < 10 ? 1 : 0 })}`; };
/* Đổi tiền ở lớp hiển thị, chạy sau mỗi lần vẽ. Dữ liệu và ô nhập vẫn là đồng */
const paint39 = (app, root) => {
  const { st, of } = app.S; app.el.classList.toggle('dark', st.dark); app.el.classList.toggle('of39', of.on);
  if (st.cur === 'VND') return;
  const w = document.createTreeWalker(root, 4); for (let t; t = w.nextNode();) t.data = t.data.replace(/(\d{1,3}(?:\.\d{3})+|\d+)[  ]₫/g, (_, n) => conv39(st.cur, +n.replace(/\./g, '')));
};

/* Những màn và việc phải có mạng mới làm được. Còn lại dùng dữ liệu đã tải */
const NET39 = { explore: ['Khám phá', 1], social: ['Cộng đồng', 3], chat: ['Trò chuyện'], user: ['Trang cá nhân'], post: ['Bài viết'], shared: ['Lịch trình được chia sẻ'], place: ['Địa điểm'], tours: ['Tour'], tour: ['Tour'] };
const DO39 = new Set(['plan', 'start31', 'go31', 'redo', 'redo2', 'goal65', 'run65', 'ask28', 'add18', 'send50', 'yes05', 'req05', 'join13', 'dl39', 'mail39', 'send39', 'okcode39', 'save39', 'resend39', 'drop39']);
const need39 = (S, n) => S.of.on && NET39[n] && `<div class="c64"><header class="nh39">${NET39[n][1] ? '' : ib('arrow-left', 'Quay lại', a('back'))}<h1>${NET39[n][0]}</h1></header><div class="scroll"><div class="state">${mascot('hi', 'still')}<b>Phần này cần có mạng</b><p>Các chuyến đi đã tải vẫn xem và sửa được.</p><button type="button" class="btn primary" ${a('net39')}>Dùng mạng trở lại</button><button type="button" class="btn text" ${a('go', 'trips', 'Chuyến đi')}>Xem chuyến đã tải</button></div></div></div>${NET39[n][1] ? NAV(NET39[n][1]) : ''}`;
const stop39 = (app, f) => app.S.of.on && DO39.has(f) && (app.toast('Việc này cần có mạng. Bạn đang tắt mạng trong Cài đặt'), true);
const far39 = (S, k) => S.of.on && !S.of.dl.has(k);
const snap39 = j => JSON.stringify({ ...j, run: 0, sel: 0 }, (k, v) => k === 'j' ? undefined : v);
/* Các chuyến đã sửa trong lúc không có mạng */
const pend39 = S => S.of.on ? keys11(S).filter(k => S.of.was[k] !== undefined && S.of.was[k] !== snap39(S.jobs[k])) : [];

const row39 = (ic, n, act, { sub, val, red, go = 'caret-right', more = '' } = {}) => `<button type="button" class="${red ? 'red' : ''}" ${act} ${more}>${I(ic)}<span>${n}${sub ? `<small>${sub}</small>` : ''}</span>${val ? `<em>${val}</em>` : ''}${go ? I(go) : ''}</button>`;
const sw39 = (ic, n, act, on, sub, off) => `<label class="switchrow">${ic ? I(ic) : ''}<span>${n}${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" class="switch" role="switch" ${on ? 'checked' : ''} ${off ? 'disabled' : ''} ${act}></label>`;
const pick39 = (S, k, l, note) => S.st.open === k ? `<div class="pk39"><div>${l.map(([v, t]) => `<button type="button" aria-pressed="${S.st[k] === v}" ${a('set39', k, v)}>${t}</button>`).join('')}</div>${note ? `<p>${note}</p>` : ''}</div>` : '';
const tog39 = (S, ic, n, k, val) => row39(ic, n, a('open39', k), { val, go: S.st.open === k ? 'caret-up' : 'caret-down', more: `aria-expanded="${S.st.open === k}"` });
const MAIL39 = 'hoaian@example.com';
/* Email liên hệ, chỉ có ở tài khoản số điện thoại */
const mask39 = ph => `${ph.slice(0, 3)}•••${ph.slice(-4)}`;
const tag39 = ok => `<i class="${ok ? 'ok' : ''}">${I(ok ? 'check-circle' : 'warning-circle', 1)}${ok ? 'Đã xác minh' : 'Chưa xác minh'}</i>`;
const ce39 = ({ ce }) => !ce.ph ? '' : ce.m ? row39('envelope-simple', 'Email liên hệ', a('ce39'), { sub: `<u>${esc(ce.m)}</u>${tag39(ce.ok)}` }) : row39('envelope-simple', 'Email liên hệ', a('edit39'), { sub: 'Chưa có' });
SCREEN.settings = S => {
  const { st, of } = S, old = S.home.mine, ok = S.au.ok ?? old, inv = inv05(S).length, rq = req05(S).length;
  return `<div class="c64 m11 st39"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Cài đặt</h1></header><div class="scroll" data-k="st39">
<section class="ac39">${pic36(S.me36)}<div><b>${esc(S.me36.n)}</b><span>${S.ce.ph ? mask39(S.ce.ph) : S.au.mail}</span><small>Đăng nhập bằng ${S.ce.ph ? 'số điện thoại' : S.au.g ? 'Google' : 'email'}${ok && !S.ce.ph ? `<i>${I('check-circle', 1)}Đã xác minh</i>` : ''}</small></div></section>
${S.ce.ph ? '' : vf72(S)}
<div class="box11">${row39('suitcase', 'Hồ sơ du lịch', a('go', 'profile', 'Hồ sơ du lịch'), { sub: 'Sở thích và cách đi của bạn' })}${ce39(S)}</div>
<h2 class="sec">Tuỳ chọn</h2><div class="box11">${tog39(S, 'translate', 'Ngôn ngữ', 'lang', st.lang)}${pick39(S, 'lang', LANG39.map(x => [x, x]))}
${sw39('translate', 'Tự động dịch bài viết', a('auto39'), st.auto)}
${tog39(S, 'coins', 'Tiền tệ', 'cur', st.cur)}${pick39(S, 'cur', Object.entries(CUR39).map(([k, c]) => [k, `${c[0]} ${c[1]}`]), 'Giá gốc là đồng Việt Nam. Tiền khác là số quy đổi ước tính.')}
${old ? '' : st.code ? row39('gift', 'Đã nhập mã giới thiệu', 'disabled', { sub: st.code, go: '' }) : row39('gift', 'Nhập mã giới thiệu', a('code39'), { sub: 'Bạn còn 3 ngày để nhập mã' })}
${sw39('moon', 'Giao diện tối', a('dark39'), st.dark)}
${row39('bell', 'Thông báo', a('go', 'push39', 'Thông báo'), { val: on05(S) ? '' : 'Đang tắt' })}
${row39('wifi-slash', 'Dùng khi mất mạng', a('go', 'off39', 'Dùng khi mất mạng'), { val: of.on ? 'Đang bật' : '' })}</div>
<h2 class="sec">Hoạt động của bạn</h2><div class="box11">${row39('map-pin-plus', 'Đóng góp địa điểm', a('go', 'give', 'Đóng góp địa điểm'))}${row39('file-text', 'Đóng góp của tôi', a('go', 'given', 'Đóng góp của tôi'))}${row39('envelope-simple', 'Lời mời', a('nt39', 1), { val: inv || '' })}${row39('hourglass', 'Yêu cầu', a('nt39', 2), { val: rq || '' })}</div>
<h2 class="sec">Hỗ trợ và quyền riêng tư</h2><div class="box11">${row39('compass', 'Xem lại hướng dẫn', a('go', 'guide', 'Hướng dẫn'))}${row39('chat-text', 'Góp ý và báo lỗi', a('fb39'))}${row39('lock-simple', 'Quyền riêng tư', a('go', 'privacy', 'Quyền riêng tư'))}${row39('prohibit', 'Người đã chặn', a('go', 'blocked', 'Người đã chặn'), { val: S.blk.size || '' })}</div>
<h2 class="sec">Tài khoản</h2><div class="box11">${row39('sign-out', 'Đăng xuất', a('out39'), { go: '' })}${row39('trash', 'Xoá tài khoản', a('go', 'erase', 'Xoá tài khoản'), { red: 1 })}</div>
<footer><button type="button" ${a('go', 'policy', 'Chính sách quyền riêng tư')}>Chính sách quyền riêng tư</button><button type="button" ${a('go', 'terms', 'Điều khoản sử dụng')}>Điều khoản sử dụng</button><p>Phiên bản 1.0.0</p></footer></div></div>`;
};

/* Chọn loại thông báo hiện trên điện thoại */
const PUSH39 = [['Trên đường đi', [['r', 'Nhắc lịch', '30 phút trước mỗi hoạt động'], ['l', 'Trễ giờ và thời tiết', 'Khi có thể trễ hoặc sắp mưa']]], ['Đi cùng nhau', [['i', 'Lời mời và yêu cầu', 'Ai mời bạn, ai xin vào chuyến'], ['g', 'Thay đổi trong chuyến', 'Khi có người sửa lịch, ghi chi tiêu'], ['m', 'Tin nhắn', '']]], ['Cộng đồng', [['f', 'Người theo dõi và bài mới', '']]]];
SCREEN.push39 = S => {
  const on = on05(S);
  return `<div class="c64 m11 st39"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Thông báo</h1></header><div class="scroll" data-k="pu39">${on ? '' : `<section class="of05">${mascot('hi', 'still')}<div><b>Thông báo đang tắt</b><p>Bật để không lỡ giờ đi.</p><button type="button" class="btn primary" ${a('may05')}>Bật thông báo</button></div></section>`}
${PUSH39.map(([h, l]) => `<h2 class="sec">${h}</h2><div class="box11">${l.map(([k, n, s]) => sw39('', n, a('push39', k), S.st.push.has(k), s)).join('')}</div>`).join('')}
<p class="nt39">Loại đã tắt vẫn có trong mục Thông báo của ứng dụng.</p></div></div>`;
};

/* Dùng khi mất mạng: tải trước từng chuyến, sửa khi không có mạng, gửi lên khi có lại */
const trip39 = (S, k) => {
  const { of } = S, at = of.dl.get(k), ld = of.load === k, n = city11(S.jobs[k]);
  return `<div class="tr39 ${far39(S, k) ? 'no' : ''}"><i ${IMG(cover11(S.jobs[k]))}></i><span><b>${n}</b>${ld ? 'Đang tải…' : at ? `${I('check-circle', 1)}Đã tải ${at}` : 'Chưa tải về máy'}</span>${ld ? '<u class="ld39" aria-hidden="true"></u>' : at ? ib('trash', `Xoá bản đã tải của chuyến ${n}`, a('undl39', k)) : of.on ? '' : `<button type="button" class="btn" aria-label="Tải chuyến ${n}" ${a('dl39', k)}>Tải về</button>`}</div>`;
};
const sync39 = S => {
  const { of } = S, p = pend39(S);
  if (p.length) return `<h2 class="sec">Chờ gửi</h2><div class="box11">${p.map(k => `<div class="sy39">${I('clock')}<span><b>${city11(S.jobs[k])}</b>Thay đổi đang giữ trên máy</span></div>`).join('')}</div>`;
  return of.q.length ? `<h2 class="sec">Thay đổi của bạn</h2><div class="box11">${of.q.filter(x => S.jobs[x.k]).map(({ k, s }) => { const j = S.jobs[k], c = s === 'ask' && j.clash; return `<div class="sy39 ${c ? 'wa' : ''}">${I(s === 'send' ? 'clock' : c ? 'warning-circle' : 'check-circle', s === 'send' ? 0 : 1)}<span><b>${city11(j)}</b>${s === 'send' ? 'Đang gửi…' : c ? `${name22(j, j.clash.w)} cũng sửa ${j.clash.n}` : 'Đã gửi xong'}</span>${c ? `<button type="button" class="btn" ${a('in05', k, 'log')}>Chọn bản</button>` : ''}</div>`; }).join('')}</div>` : '';
};
SCREEN.off39 = S => {
  const ks = keys11(S).filter(k => S.jobs[k].cur).reverse().sort((x, y) => gone11(S.jobs[x]) - gone11(S.jobs[y]));
  return `<div class="c64 m11 st39"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Dùng khi mất mạng</h1></header><div class="scroll" data-k="of39"><div class="box11">${sw39('wifi-slash', 'Không dùng mạng', a('net39'), S.of.on, 'Chỉ dùng dữ liệu đã tải. Thay đổi được gửi khi bạn dùng mạng lại.')}</div>${sync39(S)}
<h2 class="sec">Chuyến đi trên máy</h2>${ks.length ? `<div class="box11">${ks.map(k => trip39(S, k)).join('')}</div><p class="nt39">Chuyến đã tải xem và sửa được khi không có mạng.</p>` : '<p class="nt39">Chuyến đi có lịch trình sẽ hiện ở đây để bạn tải về trước khi đi.</p>'}</div></div>`;
};
OVER.far39 = (S, k) => `<section class="dialog dlg" role="alertdialog" aria-label="Chuyến đi chưa tải"><b>Chuyến ${city11(S.jobs[k])} chưa tải về máy</b><p>Cần có mạng để mở chuyến đi này.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Đóng</button><button type="button" class="btn primary" ${a('net39')}>Dùng mạng trở lại</button></div></section>`;

OVER.code39 = S => sheet63('Nhập mã giới thiệu', '', `<p class="ht39">Nhập mã của người đã giới thiệu ứng dụng cho bạn. Mã chỉ dùng được trong 3 ngày sau khi đăng ký.</p><div class="fm36"><label><small>Mã giới thiệu</small><span><input class="cd39" type="text" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="INV-tennguoidung" aria-describedby="er39" value="${esc(S.st.in)}"></span></label><p id="er39" role="status"></p></div><button type="button" class="btn primary block" ${S.st.in.trim() ? '' : 'disabled'} ${a('okcode39')}>Nhập mã</button>`, 's13 e36 f39');
OVER.fb39 = S => { const { k, v } = S.st.fb; return sheet63('Góp ý và báo lỗi', '', `<div class="opt">${['Góp ý', 'Báo lỗi'].map((t, i) => `<button type="button" class="chip" aria-pressed="${i === k}" ${a('kind39', i)}>${t}</button>`).join('')}</div><div class="fm36"><label><small>Nội dung</small><textarea class="tx39" rows="4" maxlength="1000" placeholder="${k ? 'Bạn đang làm gì thì gặp lỗi?' : 'Bạn muốn ứng dụng tốt hơn ở chỗ nào?'}">${esc(v)}</textarea></label></div><button type="button" class="btn primary block" ${v.trim() ? '' : 'disabled'} ${a('send39')}>Gửi</button>`, 's13 e36 f39'); };
/* Thêm hoặc đổi email liên hệ. Đang lưu thì khoá ô và nút, vì phiên đang được mở lại */
const far39c = `<p class="fr39">${I('info')}<span>Máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.</span></p>`;
/* Đang chờ máy chủ thì khoá mọi nút trong tấm, cả nút X */
const lk39 = (ce, m) => ce.busy ? m.replace(/<button /g, '<button disabled ') : m;
OVER.edit39 = ({ ce }) => lk39(ce, sheet63(ce.m ? 'Đổi email liên hệ' : 'Thêm email liên hệ', '', `<p class="ht39">Email này không dùng để đăng nhập hay đặt lại mật khẩu.</p><div class="fm36"><label><small>Email</small><span>${I('envelope-simple')}<input class="ce39" type="email" maxlength="254" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="ten@example.com" aria-invalid="${!!ce.er}" aria-describedby="ec39" ${ce.busy ? 'disabled' : ''} value="${esc(ce.v)}"></span></label><p id="ec39" role="status" class="${ce.er ? 'bad' : ''}">${ce.er}</p></div>${far39c}<button type="button" class="btn primary block" ${lock39(ce) ? 'disabled' : ''} ${a('save39')}>${ce.busy ? 'Đang lưu…' : 'Lưu email'}</button>`, 's13 e36 f39'));
const lock39 = ce => ce.busy || !ce.v.trim() || ce.v.trim().toLowerCase() === ce.m.toLowerCase();
OVER.ce39 = ({ ce }) => lk39(ce, sheet63('Email liên hệ', '', `<div class="ce39"><b>${esc(ce.m)}</b>${tag39(ce.ok)}${ce.ok ? '' : `<p class="${ce.no ? 'no' : ''}">${ce.no ? 'Đã lưu email nhưng chưa gửi được email xác minh.' : 'Bấm liên kết trong email xác minh để hoàn tất. Không thấy email thì xem trong thư rác hoặc gửi lại.'}</p><button type="button" class="btn primary block" ${a('resend39')}>${ce.busy ? 'Đang gửi…' : 'Gửi lại email xác minh'}</button>`}</div><div class="rw39"><button type="button" ${a('edit39')}>${I('pencil-simple')}Đổi email</button><button type="button" class="red" ${a('askdrop39')}>${I('trash')}Gỡ email</button></div>`, 's13'));
OVER.drop39 = ({ ce }) => lk39(ce, dlg31('Gỡ email liên hệ?', `${esc(ce.m)} sẽ không còn trong tài khoản. Máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.`, 'Huỷ', ['drop39'], ce.busy ? 'Đang gỡ…' : 'Gỡ'));
SCREEN.settings.input = (app, e) => {
  const { st } = app.S, btn = app.el.querySelector('.f39 .primary'); if (!btn) return;
  if (e.matches('.cd39')) { st.in = e.value; const t = app.el.querySelector('#er39'); t.textContent = t.className = ''; } else if (e.matches('.tx39')) st.fb.v = e.value;
  else if (e.matches('.ce39')) { const { ce } = app.S, t = app.el.querySelector('#ec39'); ce.v = e.value; ce.er = t.textContent = t.className = ''; e.setAttribute('aria-invalid', 'false'); btn.disabled = lock39(ce); return; } else return;
  btn.disabled = !e.value.trim();
};
/* Chữ theo MSG-LOGOUT. Còn thay đổi chưa gửi thì phải nói trước, không để mất */
OVER.out39 = S => pend39(S).length ? `<section class="dialog dlg" role="alertdialog" aria-label="Còn thay đổi chưa gửi"><b>Còn thay đổi chưa gửi</b><p>Thay đổi ở chuyến ${pend39(S).map(k => city11(S.jobs[k])).join(', ')} mới chỉ có trên máy này. Dùng mạng để gửi rồi hãy đăng xuất.</p><div class="acts"><button type="button" class="btn text" ${a('close')}>Đóng</button><button type="button" class="btn primary" ${a('net39')}>Dùng mạng và gửi</button></div></section>` : dlg31('Đăng xuất?', 'Chuyến đi đã lưu vẫn còn khi bạn đăng nhập lại.', 'Huỷ', ['bye39'], 'Đăng xuất');

/* Giả lập chờ máy chủ; trong lúc chờ không đóng được lớp phủ bằng nút X, chạm nền hay phím Escape */
const wait39 = (app, n, f) => {
  const { ce } = app.S; if (app.quiet) return f(ce);
  const shut = app.close; ce.busy = true; app.open(n); app.close = () => {};
  setTimeout(() => { app.close = shut; ce.busy = false; f(ce); }, 1200);
};
const open39 = ACT.seeJob, today39 = ACT.today66;
Object.assign(ACT, {
  seeJob(app, k) { return far39(app.S, k) ? app.open('far39', k) : open39(app, k); },
  today66(app, k) { return far39(app.S, k) ? app.open('far39', k) : today39(app, k); },
  open39(app, k) { const { st } = app.S; st.open = st.open === k ? '' : k; app.draw(); },
  set39(app, k, v) {
    const { st } = app.S, was = st[k]; if (v === was) return; st[k] = v; app.draw();
    app.toast(k === 'lang' ? 'Bản mẫu này chỉ có chữ tiếng Việt' : v === 'VND' ? 'Giá hiện bằng đồng Việt Nam' : `Giá hiện bằng ${CUR39[v][1]}, số ước tính`, () => { st[k] = was; });
  },
  auto39(app) { const { st, feed } = app.S; st.auto = !st.auto; POSTS.filter(p => p.vi).forEach(p => feed.tr[st.auto ? 'add' : 'delete'](p.id)); app.draw(); app.toast(st.auto ? 'Bài tiếng nước ngoài sẽ hiện bằng tiếng Việt' : 'Bài viết hiện bằng tiếng gốc'); },
  dark39(app) { const { st } = app.S; st.dark = !st.dark; app.draw(); },
  /* Công tắc luôn lưu; bật lần đầu khi chưa từng hỏi quyền thì mở hộp quyền một lần, đã từ chối thì không hỏi lại */
  push39(app, k) { const { S } = app; flip(S.st.push, k); app.draw(); if (S.st.push.has(k) && !on05(S) && S.nt.on == null) ACT.may05(app); },
  nt39(app, i) { app.S.nt.t = i; ACT.go(app, 'noti', 'Thông báo'); },
  mail39(app) { app.toast(`Đã gửi lại email xác minh tới ${app.S.au.mail}.`); },
  ce39(app) { app.clear(); app.open('ce39'); },
  edit39(app) { const { ce } = app.S; Object.assign(ce, { v: ce.m, er: '', busy: false }); app.clear(); app.open('edit39'); },
  /* Email mẫu an.nguyen@example.com đã thuộc tài khoản khác; đuôi @loi.example là đã lưu mà chưa gửi được thư */
  save39(app) {
    const { ce } = app.S, v = ce.v.trim();
    ce.er = !MAIL71.test(v) ? 'Email không đúng định dạng.' : v === GG71[1][0] ? 'Email này đã được dùng cho tài khoản khác.' : '';
    if (ce.er) { app.open('edit39'); if (!app.quiet) app.el.querySelector('input.ce39')?.focus(); return; }
    wait39(app, 'edit39', () => { Object.assign(ce, { m: v, ok: false, no: v.endsWith('@loi.example') }); app.close(); app.draw(); if (ce.no) app.open('ce39'); else app.toast(`Đã gửi email xác minh tới ${esc(v)}.`); });
  },
  resend39(app) { wait39(app, 'ce39', ce => { ce.no = false; app.close(); app.draw(); app.toast(`Đã gửi lại email xác minh tới ${esc(ce.m)}.`); }); },
  askdrop39(app) { app.open('drop39'); },
  drop39(app) { wait39(app, 'drop39', ce => { Object.assign(ce, { m: '', ok: false, no: false }); app.close(); app.draw(); app.toast('Đã gỡ email liên hệ'); }); },
  code39(app) { app.open('code39'); },
  okcode39(app) {
    const { st } = app.S, u = st.in.trim().replace(/^inv-/i, '').toLowerCase(), t = app.el.querySelector('#er39');
    if (!USED36.has(u)) { t.textContent = 'Không tìm thấy mã này. Bạn kiểm tra lại giúp nhé.'; t.className = 'bad'; return; }
    st.code = `INV-${u}`; st.in = ''; app.close(); app.draw(); app.toast('Đã nhập mã giới thiệu');
  },
  fb39(app) { app.open('fb39'); },
  kind39(app, i) { app.S.st.fb.k = i; still58(app, 'fb39'); },
  send39(app) { app.S.st.fb.v = ''; app.close(); app.toast('Đã gửi. Cảm ơn bạn đã góp ý'); },
  /* Dùng mạng lại thì gửi các chuyến đã sửa. Chỗ nào người khác cũng sửa thì hỏi, không tự chọn */
  net39(app) {
    const { S } = app, { of } = S, p = pend39(S); app.close();
    if (!of.on) { Object.assign(of, { on: true, q: [], was: Object.fromEntries([...of.dl.keys()].filter(k => S.jobs[k]).map(k => [k, snap39(S.jobs[k])])) }); app.draw(); return app.toast('Đang dùng dữ liệu đã tải'); }
    of.on = false; of.q = p.map(k => ({ k, s: 'send' })); app.draw();
    if (!p.length) return app.toast('Đã dùng mạng trở lại');
    app.toast('Đang gửi thay đổi của bạn…');
    const done = () => { of.q.forEach(x => { x.s = S.jobs[x.k]?.clash ? 'ask' : 'ok'; }); if (app.top().n === 'off39' && !app.over) app.draw(); app.toast(of.q.some(x => x.s === 'ask') ? 'Có chỗ hai người cùng sửa, bạn chọn bản giữ lại nhé' : 'Đã gửi xong thay đổi của bạn'); };
    if (app.quiet) done(); else setTimeout(done, 1600);
  },
  dl39(app, k) {
    const { of } = app.S; if (of.load != null) return app.toast('Đang tải một chuyến khác'); of.load = k; app.draw();
    setTimeout(() => { of.load = null; if (!app.S.jobs[k]) return; of.dl.set(k, '09:30 hôm nay'); if (app.top().n === 'off39' && !app.over) app.draw(); app.toast(`Đã tải chuyến ${city11(app.S.jobs[k])}`); }, 1400);
  },
  undl39(app, k) {
    const { S } = app, { of } = S, at = of.dl.get(k); if (pend39(S).includes(k)) return app.toast('Chuyến này còn thay đổi chưa gửi, chưa xoá được');
    of.dl.delete(k); app.draw(); app.toast('Đã xoá bản trên máy, chuyến đi vẫn còn', () => { of.dl.set(k, at); });
  },
  out39(app) { app.open('out39'); },
  /* Về màn chào ở RD-71. Đăng nhập lại thì chuyến đi vẫn còn */
  bye39(app) { app.close(); app.stack = [{ n: 'welcome' }]; app.draw(); },
});

const on39 = (f, n) => app => { ACT.go(app, 'me'); ACT.go(app, 'settings', ''); if (n) ACT.go(app, n, ''); f?.(app); };
/* Tài khoản số điện thoại, đã có hoặc chưa có email liên hệ */
const ph39 = (ce, f) => app => { Object.assign(app.S.ce, { ph: '0901234567' }, ce); on39(f)(app); };
const CE39 = 'hoaian.lienhe@example.com';
/* Sửa giờ một hoạt động trong lúc không có mạng */
const edit39 = app => { ACT.net39(app); app.S.jobs.dn.cur.days[1].at(-1).t += 30; app.draw(); app.clear(); };
MAN.push(['39', 'Cài đặt', 'home', [
  ['', 'Cài đặt', on39()],
  ['b', 'Chọn ngôn ngữ', on39(app => ACT.open39(app, 'lang'))],
  ['c', 'Chọn tiền tệ', on39(app => ACT.open39(app, 'cur'))],
  ['d', 'Giao diện tối', on39(app => ACT.dark39(app))],
  ['e', 'Chọn loại thông báo', on39(null, 'push39')],
  ['f', 'Dùng khi mất mạng', on39(null, 'off39')],
  ['g', 'Không dùng mạng, có thay đổi chờ gửi', on39(edit39, 'off39')],
  ['h', 'Có mạng lại, hai người cùng sửa', on39(app => { edit39(app); ACT.net39(app); app.clear(); }, 'off39')],
  ['i', 'Danh sách chuyến khi không có mạng', app => { ACT.net39(app); app.clear(); ACT.go(app, 'trips'); }],
  ['k', 'Phần cần có mạng', app => { ACT.net39(app); app.clear(); ACT.go(app, 'explore'); }],
  ['l', 'Người mới, chưa xác minh email', app => { app.S.home.mine = false; on39()(app); }],
  ['m', 'Nhập mã giới thiệu', app => { app.S.home.mine = false; on39(app => ACT.code39(app))(app); }],
  ['n', 'Góp ý và báo lỗi', on39(app => ACT.fb39(app))],
  ['o', 'Đăng xuất', on39(app => ACT.out39(app))],
  ['p', 'Đã đăng xuất', on39(app => ACT.bye39(app))],
  ['q', 'Tài khoản số điện thoại, chưa có email liên hệ', ph39()],
  ['r', 'Thêm email liên hệ', ph39({}, app => { ACT.edit39(app); app.S.ce.v = CE39; app.open('edit39'); })],
  ['s', 'Email đã dùng cho tài khoản khác', ph39({}, app => { app.S.ce.v = GG71[1][0]; ACT.save39(app); })],
  ['t', 'Đã lưu email, chờ xác minh', ph39({}, app => { app.S.ce.v = CE39; ACT.save39(app); })],
  ['u', 'Xem email liên hệ chưa xác minh', ph39({ m: CE39 }, app => ACT.ce39(app))],
  ['v', 'Đã lưu nhưng chưa gửi được email xác minh', ph39({ m: CE39, no: true }, app => ACT.ce39(app))],
  ['x', 'Email liên hệ đã xác minh', ph39({ m: CE39, ok: true })],
  ['y', 'Gỡ email liên hệ', ph39({ m: CE39, ok: true }, app => ACT.askdrop39(app))],
]]);
