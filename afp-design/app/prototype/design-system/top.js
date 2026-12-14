/* Bốn màn cấp đầu: Trang chủ, Khám phá, Hành trình, Tài khoản. Dùng chung cho trang design system và điện thoại chạy thử.
 * Cần nạp sau icons.js và mascot.js. Tên quán, giờ, số chuyến là dữ liệu minh hoạ.
 * Nơi chưa có ảnh thì nền xanh và nhân vật; địa điểm hiện khung theo loại vì backend chưa có ảnh. */
const AVATAR = '<svg viewBox="0 0 96 96" aria-hidden="true"><path fill="#BFDDFF" d="M0 0h96v96H0z"/><path fill="#0B2E5E" d="M27 40h42v24a8 8 0 0 1-8 8H35a8 8 0 0 1-8-8z"/><path fill="#0862D2" d="M12 96c2-18 16-25 36-25s34 7 36 25z"/><path fill="#F2BC92" d="M41 58h14v13a7 7 0 0 1-14 0z"/><ellipse cx="48" cy="48" rx="17" ry="18" fill="#FFD5B2"/><path fill="#FFC22E" d="M48 7c9 14 24 24 38 29 3 2 2 6-2 6H12c-4 0-5-4-2-6C24 31 39 21 48 7z"/><g fill="#0B2E5E"><circle cx="41" cy="50" r="2.300"/><circle cx="55" cy="50" r="2.300"/></g><path fill="none" stroke="#0B2E5E" stroke-width="2.400" stroke-linecap="round" d="M42 57c3 4 9 4 12 0"/></svg>';
const topScreens = base => {
  const bg = p => `style="background-image:url(${base}${p}.jpg)"`;
  const duo = n => icon(n, 'd', 'duo');
  const avatar = (c = '') => `<span class="tl-avatar ${c}">${AVATAR}</span>`;
  const bar = (t = '') => `<div class="tl-bar"><button type="button" data-go="4" aria-label="Mở tài khoản">${avatar()}</button><b aria-hidden="true">${t}</b><button type="button" class="tl-bell" aria-label="Thông báo">${icon('bell', 'r')}</button></div>`;
  const head = (t, s, n = '') => `${bar(t)}<div class="tl-head"><p><span>${s}</span>${n && `<b>${n}</b>`}</p><h3>${t}</h3></div>`;
  const ask = `<button type="button" class="tl-ask" data-go="2"><span class="tl-disc">${mascot('hi', 'inv still')}</span><span><b>Bạn muốn đi đâu tiếp?</b>AI gợi ý tối đa ba phương án</span></button>`;
  const hero = (foot = '') => `<button type="button" class="tl-trip" data-open="vungtau|Vũng Tàu"><span class="tl-ph" ${bg('vungtau')}><em>Còn 6 ngày</em><span class="tl-cap"><b>Vũng Tàu</b>T6, 18/12/2026 đến CN, 20/12/2026</span></span>${foot}</button>`;
  const first = `<span class="tl-next"><i>${duo('landscape')}</i><span><small>Điểm đầu tiên, 08:30</small><b>Hải đăng Vũng Tàu</b></span></span>`;
  const row = (p, t, s, act = '') => `<${act ? 'button type="button" ' + act : 'div'} class="tl-row"><i ${bg(p)}></i><span><b>${t}</b>${s}</span>${act ? icon('arrowRight', 'r') : ''}</${act ? 'button' : 'div'}>`;
  const tile = ([g, p, t]) => `<article class="tl-tile no" data-g="${g}">${duo(p)}<span class="tl-cap"><b>${t}</b>${g}</span></article>`;
  const PLACE = [['Tham quan', 'landscape', 'Công viên Bãi Trước'], ['Tham quan', 'landscape', 'Tượng Chúa Kitô Vua'], ['Tham quan', 'landscape', 'Hải đăng Vũng Tàu'], ['Ăn uống', 'restaurant', 'Quán bánh khọt'], ['Tham quan', 'landscape', 'Bãi Sau'], ['Nơi ở', 'hotel', 'Khách sạn gần biển']];
  const sec = (t, go = '') => `<div class="tl-sec"><h4>${t}</h4>${go ? `<button type="button" data-go="${go}">Xem tất cả</button>` : ''}</div>`;
  const CAT = [['', 'explore', 'Tất cả'], ['Tham quan', 'landscape', 'Tham quan'], ['Ăn uống', 'restaurant', 'Ăn uống'], ['Nơi ở', 'hotel', 'Nơi ở']];
  const DEST = [['vungtau', 'Vũng Tàu'], ['hanoi', 'Hà Nội'], ['danang', 'Đà Nẵng'], ['hoian', 'Hội An'], ['dalat', 'Đà Lạt'], ['hcm', 'TP.HCM']];
  /* Ba nơi tham quan đầu tiên của phương án 1, 2, 3 */
  const SPOT = [['Hải đăng Vũng Tàu', 'Tượng Chúa Kitô Vua', 'Công viên Bãi Trước'], ['Công viên Bãi Trước', 'Bãi Sau', 'Hải đăng Vũng Tàu'], ['Bãi Sau', 'Hòn Bà', 'Tượng Chúa Kitô Vua']];
  const strip = n => `<span class="tl-spots">${SPOT[n.slice(-1) - 1].map(x => `<span>${duo('landscape')}${x}</span>`).join('')}</span>`;
  const ideas = () => `${sec('Nơi tham quan ở Vũng Tàu', '1')}<div class="tl-rail">${PLACE.filter(p => p[0] === 'Tham quan').map(tile).join('')}</div>`;
  /* Đang đi: điểm kế tiếp lấy theo giờ trong lịch, quãng đường tính từ điểm liền trước, không dùng vị trí điện thoại (GPS là M3) */
  const LATER = [['10:30', 'Tượng Chúa Kitô Vua', 'Tham quan'], ['15:30', 'Công viên Bãi Trước', 'Tham quan']];
  const now = () => head('Ngày 2 ở Vũng Tàu', 'T7, 19/12/2026') + `<div class="tl-pad"><article class="tl-trip"><span class="tl-ph" ${bg('vungtau')}><em>Tiếp theo, 08:30</em><span class="tl-cap"><b>Hải đăng Vũng Tàu</b>08:30 đến 10:00</span></span><div class="tl-go"><p>${icon('walk', 'r')}<span>12 phút đi bộ từ nơi ở, ước tính</span></p><p class="warn">${icon('warning', 'f')}<span>Chưa rõ giờ mở cửa, kiểm trước khi đi</span></p><div><button type="button" class="btn primary">Xem bản đồ</button><button type="button" class="btn tonal">Lịch hôm nay</button></div></div></article></div>${sec('Sau đó')}<div class="tl-pad"><ol class="tl-later">${LATER.map(([h, n, d]) => `<li><time>${h}</time><span><b>${n}</b>${d}</span></li>`).join('')}</ol></div>`;
  const fresh = () => head('Đi đâu đầu tiên?', 'Chào buổi sáng') + `<div class="tl-pad"><article class="tl-trip tl-new"><span class="tl-ph" ${bg('vungtau')}><span class="tl-cap"><b>Vũng Tàu</b>Biển, nghỉ dưỡng</span></span><div class="tl-go"><p>${mascot('hi', 'still')}<span>Cho biết điểm đến, ngày đi và ngân sách. AI gợi ý tối đa ba phương án để bạn chọn.</span></p><button type="button" class="btn primary" data-go="2">Tạo chuyến đầu tiên</button></div></article></div>${ideas()}`;
  return {
    strip, now, fresh,
    avatar, bar, head, ask, hero, first, row, tile: i => tile(PLACE[i]),
    home: () => head('Sắp đi Vũng Tàu rồi!', 'Chào buổi sáng', 'Minh Anh') + `<div class="tl-pad">${ask}${hero(first)}</div>${ideas()}`,
    find: () => head('Khám phá', 'Tìm nơi muốn ghé') + `<div class="tl-pad"><label class="tl-search">${icon('search', 'r')}<input type="search" aria-label="Tìm địa điểm" placeholder="Tìm ở Vũng Tàu"></label></div><div class="tl-rail tl-dest">${DEST.map(([p, t], k) => `<span ${k ? '' : 'aria-current="true"'}><i ${bg(p)}></i>${t}</span>`).join('')}</div><div class="tl-rail tl-cats">${CAT.map(([f, i, t], k) => `<button type="button" data-f="${f}" aria-pressed="${!k}"><i>${duo(i)}</i>${t}</button>`).join('')}</div><div class="tl-pad"><div class="tl-grid">${PLACE.map(tile).join('')}</div><p class="tl-none" role="status" hidden>Chưa có địa điểm nào khớp. Thử từ khác hoặc chọn Tất cả.</p></div>`,
    trips: () => head('Hành trình', '1 chuyến sắp đi') + `<div class="tl-pad">${hero()}</div>${sec('Bản nháp')}<div class="tl-pad">${row('danang', 'Đà Nẵng, Hội An', 'Có phương án, chưa chọn', 'data-plans')}</div>${sec('Đã qua')}<div class="tl-pad">${row('dalat', 'Đà Lạt', 'T7, 12/09/2026 đến CN, 13/09/2026')}</div>`,
    me: () => `<div class="tl-cover" ${bg('vungtau')}></div><div class="tl-me">${avatar('lg')}<h3>ban@vidu.vn</h3><p>Đã lập 3 chuyến</p></div><div class="tl-pad">${[['person', 'Hồ sơ du lịch', 'Sở thích, phương tiện hay dùng'], ['edit', 'Cách đăng nhập', 'Email, Google'], ['warning', 'Quyền riêng tư', 'Đồng ý, xoá tài khoản'], ['info', 'Thông tin ứng dụng', 'Phiên bản, nguồn dữ liệu, tác giả ảnh']].map(([i, t, s]) => `<button type="button" class="tl-row"><i>${duo(i)}</i><span><b>${t}</b>${s}</span>${icon('arrowRight', 'r')}</button>`).join('')}<button type="button" class="tl-out">Đăng xuất</button></div>`
  };
};
/* Cuộn thì thu tên màn vào thanh nhỏ */
document.addEventListener('scroll', e => e.target.querySelector(':scope > .tl-bar')?.classList.toggle('on', e.target.scrollTop > 40), true);
/* Lọc Khám phá theo nhóm và từ khoá, gõ không dấu cũng tìm được */
const plain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const tlFilter = el => {
  const r = el.closest('.scr,.view'), f = r.querySelector('.tl-cats [aria-pressed=true]').dataset.f, q = plain(r.querySelector('.tl-search input').value.trim()); let n = 0;
  r.querySelectorAll('.tl-grid .tl-tile').forEach(x => { const on = (!f || x.dataset.g === f) && plain(x.textContent).includes(q); x.hidden = !on; n += on; });
  r.querySelector('.tl-none').hidden = n > 0;
};
document.addEventListener('input', e => { if (e.target.closest('.tl-search')) tlFilter(e.target); });
document.addEventListener('click', e => { const b = e.target.closest('.tl-cats button'); if (!b) return; [...b.parentElement.children].forEach(x => x.setAttribute('aria-pressed', x === b)); tlFilter(b); });
