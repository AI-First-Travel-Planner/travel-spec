/* RD-47 Quyền riêng tư. Nhóm và thứ tự theo OnDetour. Khác: chỉ gửi báo cáo lỗi, không gửi dữ liệu sử dụng (AC-F37.5). Thêm của travel-connect: quyền vị trí, chính sách mở như trang web trong ứng dụng */
STATE.pv = () => ({ bug: false, web: false, rd: new Set() });
const POL47 = [
  ['Ai dùng được ứng dụng', ['Ứng dụng dành cho người từ 18 tuổi.']],
  ['Dữ liệu chúng tôi thu thập', ['<b>Tài khoản:</b> email, cách đăng nhập, thời điểm và phiên bản điều khoản bạn đã đồng ý. Mật khẩu chỉ lưu ở dạng không đọc được.', '<b>Hồ sơ du lịch:</b> tuổi, sở thích, phong cách, ngân sách, phương tiện. Bạn bỏ trống được.', '<b>Chuyến đi:</b> điểm đến, ngày, ngân sách, số người, lịch trình và những gì bạn sửa.', '<b>Nội dung bạn đăng:</b> bài viết, ảnh, tin nhắn, chi tiêu chung.', '<b>Báo cáo lỗi:</b> chỉ khi bạn bật.']],
  ['Dữ liệu chúng tôi không thu thập', ['Chúng tôi không theo dõi cách bạn dùng ứng dụng và không có quảng cáo.']],
  ['Vị trí', ['Chỉ dùng khi bạn cho phép, để tính giờ tới nơi và gợi ý nơi gần bạn. Khi không mở ứng dụng, vị trí chỉ được dùng nếu bạn bật báo trễ, và tự tắt khi chuyến đi kết thúc.']],
  ['Dữ liệu được dùng làm gì', ['Đăng nhập, lập lịch trình, ước tính chi phí, lưu chuyến đi và sửa những phương án bạn báo là không phù hợp.']],
  ['Chia sẻ với bên cung cấp dịch vụ', ['Dịch vụ AI nhận thông tin chuyến đi để lập lịch, không nhận email và họ tên của bạn.', 'Chúng tôi cũng dùng dịch vụ bản đồ, gửi email và đăng nhập Google.']],
  ['Lưu giữ và bảo mật', ['Dữ liệu nằm trên máy chủ và được mã hoá khi truyền. Chuyến đi được giữ tới khi bạn xoá.']],
  ['Xoá tài khoản và dữ liệu', ['Trong ứng dụng, vào Cài đặt rồi chọn Xoá tài khoản. Bạn cũng xoá được trên trang web.', 'Dữ liệu đang dùng bị xoá ngay. Bản sao lưu và nhật ký bị xoá trong tối đa 30 ngày. Sau khi xoá thì không khôi phục được.']],
  ['Khi chính sách thay đổi', ['Mỗi bản đều ghi số phiên bản và ngày có hiệu lực ở đầu trang.']],
];
const TERM47 = [
  ['Điều kiện sử dụng', ['Bạn từ 18 tuổi và chịu trách nhiệm giữ mật khẩu của mình.']],
  ['Lịch trình do AI đề xuất', ['AI chỉ đề xuất, bạn là người quyết định. Hãy kiểm tra lại giờ mở cửa và giá trước khi đi.']],
  ['Giá và thời gian', ['Giá, đánh giá và thời gian di chuyển là số ước tính hoặc do bên cung cấp dữ liệu đưa ra, có thể khác thực tế.']],
  ['Nội dung bạn đăng', ['Bài và ảnh vẫn là của bạn. Không đăng nội dung xúc phạm, giả mạo hoặc quảng cáo làm phiền người khác. Bài vi phạm có thể bị gỡ.']],
  ['Đi cùng người khác', ['Người bạn mời vào chuyến xem và sửa được lịch trình. Bạn có thể đổi quyền hoặc đưa họ ra khỏi chuyến.']],
  ['Ngừng sử dụng', ['Bạn xoá tài khoản lúc nào cũng được trong Cài đặt.']],
];
const loc47 = S => !S.now.loc ? 'Đang tắt' : S.now.bg ? 'Cả khi không mở' : 'Khi dùng ứng dụng';
SCREEN.privacy = S => {
  const { pv, ai } = S;
  return `<div class="c64 m11 st39"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Quyền riêng tư</h1></header><div class="scroll" data-k="pv47">
<h2 class="sec">Lựa chọn của bạn</h2><div class="box11 ch47">${sw39('warning-circle', 'Gửi báo cáo lỗi', a('bug47'), pv.bug, 'Gửi chi tiết lỗi để chúng tôi sửa. Không gửi những gì bạn xem hay tìm.')}
${sw39('brain', 'La Cà nhớ sở thích', a('mem47'), ai.mem, 'Ăn kiêng, nhịp độ đi, thói quen. Tắt là xoá hết.')}${ai.mem ? row39('file-text', 'La Cà đang nhớ', a('notes47'), { val: ai.notes.length || 'Chưa có' }) : ''}
${sw39('magnifying-glass', 'Hiện trang cá nhân trên Google', a('web47'), pv.web, 'Trang của bạn trong ứng dụng vẫn công khai dù bật hay tắt.')}</div>
<h2 class="sec">Quyền trên điện thoại</h2><div class="box11">${row39('crosshair', 'Vị trí', a('loc47'), { val: loc47(S) })}${row39('bell', 'Thông báo', a('go', 'push39', 'Thông báo'), { val: on05(S) ? 'Đang bật' : 'Đang tắt' })}</div>
<h2 class="sec">Văn bản và tài khoản</h2><div class="box11">${row39('shield-check', 'Chính sách quyền riêng tư', a('go', 'policy', 'Chính sách quyền riêng tư'))}${row39('file-text', 'Điều khoản sử dụng', a('go', 'terms', 'Điều khoản sử dụng'))}${row39('trash', 'Xoá tài khoản', a('go', 'erase', 'Xoá tài khoản'), { red: 1 })}</div></div></div>`;
};
OVER.notes47 = S => sheet63('La Cà đang nhớ', '', S.ai.notes.length ? `<ul class="no47">${S.ai.notes.map((n, i) => `<li><span>${esc(n)}</span>${ib('trash', `Quên: ${esc(n)}`, a('forget47', i))}</li>`).join('')}</ul>` : '<p class="ht39">Chưa có gì. Khi trò chuyện, bạn cứ kể, ví dụ “mình ăn chay”.</p>', 's13');
OVER.loc47 = S => sheet63('Vị trí', '', `<p class="ht39">Dùng để tính giờ tới nơi, báo khi sắp trễ và gợi ý nơi gần bạn.</p>${S.now.loc ? `<div class="bg47">${sw39('', 'Báo trễ khi không mở ứng dụng', a('bg47'), S.now.bg, 'Chỉ trong những ngày đi, tự tắt khi chuyến đi kết thúc.')}</div><button type="button" class="btn tonal block" ${a('off47')}>Ngừng dùng vị trí</button>` : `<button type="button" class="btn primary block" ${a('loc66')}>Cho phép vị trí</button>`}`, 's13');

/* Người đã chặn */
SCREEN.blocked = S => `<div class="c64 m11 st39"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Người đã chặn</h1></header><div class="scroll" data-k="bl47">${S.blk.size ? `<div class="box11">${[...S.blk].map(n => `<div class="bl47"><button type="button" ${a('user08', n)}>${face36(n)}<span><b>${n}</b><small>@${USERS13[n]}</small></span></button><button type="button" class="btn" aria-label="Bỏ chặn ${n}" ${a('free47', n)}>Bỏ chặn</button></div>`).join('')}</div><p class="nt39">Bạn và người đã chặn không thấy trang, bài và không nhắn tin cho nhau.</p>` : `<div class="state">${mascot('hi', 'still')}<b>Bạn chưa chặn ai</b></div>`}</div></div>`;

/* Trang web mở trong ứng dụng, đóng thì về đúng màn vừa mở */
const web47 = (k, h, l) => S => `<div class="c64 w47"><header>${ib('x', 'Đóng', a('back'))}<div><b>${h}</b><small>example.com/${k}</small></div>${ib('arrow-square-out', 'Mở bằng trình duyệt', a('out47'))}</header><div class="scroll" data-k="${k}"><h1>${h}</h1><p>Phiên bản 1.0 · hiệu lực từ 01/12/2026</p>${l.map(([t, x], i) => { const on = S.pv.rd.has(k + i); return `<section><h2><button type="button" aria-expanded="${on}" ${a('rd47', k + i)}><span>${t}</span>${I(on ? 'caret-up' : 'caret-down')}</button></h2>${on ? x.map(y => `<p>${y}</p>`).join('') : ''}</section>`; }).join('')}<footer>Liên hệ về quyền riêng tư: hotro@example.com</footer></div></div>`;
SCREEN.policy = web47('quyen-rieng-tu', 'Chính sách quyền riêng tư', POL47);
SCREEN.terms = web47('dieu-khoan', 'Điều khoản sử dụng', TERM47);
Object.assign(NET39, { policy: ['Chính sách quyền riêng tư'], terms: ['Điều khoản sử dụng'] });
Object.assign(ACT, {
  bug47(app) { const { pv } = app.S; pv.bug = !pv.bug; app.draw(); app.toast(pv.bug ? 'Cảm ơn bạn. Lỗi sẽ được gửi khi ứng dụng gặp sự cố' : 'Không gửi báo cáo lỗi nữa'); },
  web47(app) { const { pv } = app.S; pv.web = !pv.web; app.draw(); app.toast(pv.web ? 'Trang của bạn có thể mất vài ngày mới hiện trên Google' : 'Google có thể mất vài ngày mới gỡ trang của bạn'); },
  mem47(app) { const { ai } = app.S, was = ai.notes; ai.mem = !ai.mem; if (!ai.mem) ai.notes = []; app.draw(); if (!ai.mem && was.length) app.toast('Đã tắt và xoá hết ghi nhớ', () => { ai.mem = true; ai.notes = was; }); },
  notes47(app) { app.open('notes47'); },
  forget47(app, i) { const { ai } = app.S, [n] = ai.notes.splice(i, 1); app.draw(); still58(app, 'notes47'); app.toast(`Đã quên: ${esc(n)}`, () => { ai.notes.splice(i, 0, n); app.close(); }); },
  loc47(app) { app.open('loc47'); },
  bg47(app) { const { now } = app.S; now.bg = !now.bg; app.draw(); still58(app, 'loc47'); },
  off47(app) { const { now } = app.S, was = now.bg; now.loc = 0; now.bg = false; done66(app, 'Đã ngừng dùng vị trí', () => { now.loc = 1; now.bg = was; }); },
  free47(app, n) { const { S } = app, mute = S.feed.mute.has(n); S.blk.delete(n); S.feed.mute.delete(n); app.draw(); app.toast(`Đã bỏ chặn ${n}`, () => { S.blk.add(n); if (mute) S.feed.mute.add(n); }); },
  rd47(app, k) { flip(app.S.pv.rd, k); app.draw(); },
  out47(app) { app.toast('Bản mẫu không mở trình duyệt bên ngoài'); },
});
const on47 = (f, n = 'privacy') => app => { ACT.go(app, 'me'); ACT.go(app, 'settings', ''); ACT.go(app, n, ''); f?.(app); };
const know47 = app => { Object.assign(app.S.ai, { mem: true, notes: ['Ăn chay', 'Đi chậm, không dồn lịch', 'Đi cùng hai bạn nhỏ'] }); app.draw(); };
MAN.push(['47', 'Quyền riêng tư', 'home', [
  ['', 'Quyền riêng tư', on47()],
  ['b', 'Đã bật ghi nhớ', on47(know47)],
  ['c', 'Những điều La Cà đang nhớ', on47(app => { know47(app); ACT.notes47(app); })],
  ['d', 'Quyền vị trí', on47(app => { app.S.now.loc = 1; app.draw(); ACT.loc47(app); })],
  ['e', 'Người đã chặn', app => { ['Nam Phong', 'Lan Chi'].forEach(n => { app.S.blk.add(n); app.S.feed.mute.add(n); }); on47(null, 'blocked')(app); }],
  ['f', 'Chưa chặn ai', on47(null, 'blocked')],
  ['g', 'Chính sách quyền riêng tư', on47(app => ACT.rd47(app, 'quyen-rieng-tu1'), 'policy')],
  ['h', 'Điều khoản sử dụng', on47(app => ACT.rd47(app, 'dieu-khoan1'), 'terms')],
]]);
