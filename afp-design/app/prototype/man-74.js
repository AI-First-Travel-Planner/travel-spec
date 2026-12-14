/* RD-74 Xoá tài khoản. OnDetour chỉ thấy lối vào, không mở. Hai bước và câu chữ theo page spec account-delete; không hỏi mật khẩu, không bắt gõ chữ xác nhận */
STATE.del74 = () => false;
/* Chuyến mình là trưởng nhóm mà có người đi cùng: xoá là mất với cả nhóm */
const lead74 = S => keys11(S).filter(k => !S.jobs[k].own && mem22(S.jobs[k]).length > 1);
SCREEN.erase = S => {
  const ks = keys11(S), row = (ic, t, x) => `<div>${I(ic)}<span><b>${t}</b>${x}</span></div>`;
  return `<div class="c64 m11 st39 x74"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Xoá tài khoản</h1></header><div class="scroll" data-k="x74">
<p class="to74">Xoá vĩnh viễn tài khoản <b>${S.au.mail}</b></p>
<h2 class="sec">Dữ liệu bị xoá ngay</h2><div class="box11 li74">${row('user', 'Tài khoản và Hồ sơ du lịch', 'Đăng xuất khỏi mọi thiết bị')}${row('suitcase', ks.length ? `${ks.length} chuyến đi` : 'Mọi chuyến đi', `Cả lịch trình và phương án chờ chọn${lead74(S).length ? '. Người đi cùng cũng mất chuyến đó' : ''}`)}${row('camera', 'Bài viết và ảnh', 'Những gì bạn đã đăng')}</div>
<h2 class="sec">Dữ liệu xoá theo chu kỳ</h2><p class="nt39">Bản sao lưu và nhật ký hệ thống được xoá trong tối đa 30 ngày. Bản sao lưu chỉ dùng để phục hồi khi hệ thống gặp sự cố, không dùng để khôi phục tài khoản.</p>
<section class="vf39 wa74">${I('warning-circle', 1)}<p>Không thể khôi phục tài khoản sau khi xoá. Đăng ký lại cùng email sẽ là tài khoản mới, không có dữ liệu cũ.</p></section></div>
<footer class="ft31"><button type="button" class="btn destructive block" ${a('ask74')}>Xoá tài khoản</button><button type="button" class="btn text block" ${a('back')}>Giữ tài khoản</button></footer></div>`;
};
OVER.ask74 = S => `<section class="dialog dlg" role="alertdialog" aria-label="Xoá vĩnh viễn tài khoản?"><b>Xoá vĩnh viễn tài khoản?</b><p>Mọi chuyến đi và lịch trình sẽ bị xoá ngay và không khôi phục được.</p><div class="acts"><button type="button" class="btn text" ${S.del74 ? 'disabled' : ''} ${a('close')}>Huỷ</button><button type="button" class="btn destructive" ${S.del74 ? 'disabled' : ''} ${a('ok74')}>${S.del74 ? 'Đang xoá…' : 'Xoá vĩnh viễn'}</button></div></section>`;
/* Xoá xong: đóng phiên, về màn chào. Email này đăng ký lại được, là tài khoản mới */
const wipe74 = app => { const { S } = app, acc = S.au.acc.filter(x => x.m !== S.au.mail); for (const k in S) delete S[k]; for (const k in STATE) S[k] = STATE[k](); Object.assign(S.au, { acc, mail: '' }); app.close(); app.stack = [{ n: 'welcome' }]; app.draw(); app.toast('Tài khoản của bạn đã được xoá.'); };
DO39.add('ok74');
Object.assign(ACT, {
  ask74(app) { app.open('ask74'); },
  /* Máy chủ xoá xong mới đóng phiên. Trong lúc chờ không đóng được hộp thoại */
  ok74(app) {
    const { S } = app; S.del74 = true; still58(app, 'ask74'); app.el.querySelector('.scrim').removeAttribute('data-a');
    setTimeout(() => wipe74(app), 1400);
  },
});
const on74 = f => app => { ACT.go(app, 'me'); ACT.go(app, 'settings', ''); ACT.go(app, 'erase', ''); f?.(app); };
MAN.push(['74', 'Xoá tài khoản', 'home', [
  ['', 'Dữ liệu nào bị xoá', on74()],
  ['b', 'Xác nhận lần hai', on74(app => ACT.ask74(app))],
  ['c', 'Đang xoá', on74(app => { app.S.del74 = true; ACT.ask74(app); })],
  ['d', 'Đã xoá', on74(wipe74)],
]]);
