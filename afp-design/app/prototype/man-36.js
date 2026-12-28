/* RD-36 Trang cá nhân. Bố cục theo OnDetour: tên, ảnh, giới thiệu, bản đồ nơi đã tới, bài và chuyến đi. Thêm Đã lưu, người theo dõi và mức riêng tư của từng chuyến */
/* Đường biên: Natural Earth 1:50m, phạm vi công cộng, đã rút gọn. Số đầu là Việt Nam, số sau là các nước lân cận. Hoàng Sa, Trường Sa ghi bằng nhãn */
const LAND36 = ['M87.8,284.2 87.5,290.8 86.9,291.4 85.6,287.1 83.6,284.6 86.2,283.5 87.8,284.2ZM162.9,61.8 159.7,62 152,66.3 151,70.9 147.3,73 145.6,72 142,73 138.1,72 139.5,77.3 135.6,81.5 136,84.2 135,86.2 128.2,92.2 124.6,93.2 121.4,100.2 121,106.1 117.7,112.7 122.8,121.9 134.5,133.1 134.2,137.6 131.8,136.7 146.5,150.9 147.7,154.1 158.1,162.3 160.2,165.5 164,165.4 167.4,170.2 168.5,170.2 174.5,180.3 179.2,184.4 184.3,197.7 184.3,201 188.5,214.9 188.2,216.7 187.4,214.9 187.8,226.4 190.8,232.9 191.2,240 189.1,237 186.9,239.1 188.5,244.2 186.6,243.7 187.6,252.9 187.4,253.8 186.8,251.8 185.8,253.8 186.4,257.5 185.2,260 183.4,260.2 182.4,265.3 179.2,265.7 168.7,273.3 165.3,274 163.5,277.6 160.4,278 149.2,284 145.9,282 144.3,278.8 143.2,284 140.6,283.3 139,281.3 136.6,282.7 139.2,283.1 139.5,286.1 133.9,286 139,288.1 140.1,289.7 136.4,294.8 127.6,287.6 134.7,295.6 136,299.2 134.3,300.8 132.3,300.9 121.7,292 128,300.1 128.9,302 128.2,304.1 115.4,310.1 111.9,316 108,319.4 101.3,320.1 103.7,317.1 102.2,316 102.8,299.9 103.9,295.7 107.5,294 107.3,292.1 101.9,287.9 99.2,288.6 94.7,283.8 97.4,281.7 102.8,281.3 106.6,278 106.6,273.8 111.8,275.1 113.6,273 120.3,272.2 122.2,274.7 123.7,274.3 128.1,276.1 128,271.3 122.2,266.1 122.1,259.3 125.1,256.8 132.7,258.3 132.9,253 138.4,252.4 139.7,251 142.8,250.4 148.2,245.9 150.5,245.6 151.8,246.8 153.9,244.7 154.9,241.2 153.3,231.4 155.9,223.3 150.5,209.5 151.2,204.6 154.5,199 153.4,192.4 156.8,186.9 155,184.2 149.6,179.6 147.4,176 151.7,173 151.8,171.1 142.8,164.9 141.3,161.7 139.2,162.9 137.6,162.1 135.4,159 134.6,152.9 119,137.3 114.5,128.9 108.9,125.2 107.4,123 108.6,119 100.3,115.9 84.4,105.9 87.8,102.4 87.1,98.5 97.8,99.6 104.4,91.6 102.8,88 99.9,87.9 98.4,84.5 93.6,83.2 97.7,79.1 88.4,73.1 79.5,78.1 69.3,74.2 64.4,66.7 66.3,58.4 63.7,55.9 62.3,58.4 60.8,58.5 59.2,53.9 50.5,44.4 57.1,37 64,40.2 66.9,43 69.9,41.1 73.6,36.6 76.7,40.2 79.2,36.4 85.4,41.2 87.5,36.9 89.3,36 90.6,35.8 93.6,37.9 96.6,35.9 99.7,35.6 101.8,33.8 103.1,29.3 111,25.1 114.2,27.3 116.3,30.6 121.9,33.5 127.8,32.6 130.3,34.9 135.4,33.8 139.9,36.4 135.6,42 135.6,45.2 137.5,47.2 137.7,52.4 143.6,53.5 145.4,56.1 149.4,57.8 150.9,59.8 158.8,58.9 162.9,61.8ZM155.8,67.7 152,70.1 152.9,67.3 153.4,66.6 155.8,67.7ZM144.8,77 142.5,75.5 143.3,74.7 145.1,75.3 144.8,77Z', 'M56.3,252.2 53.8,252.4 53.3,249.6 54.2,249.2 56.3,252.2ZM12,85.7 12.3,87.1 15.7,84.3 19.6,88.4 20.1,90.2 17.2,96.9 19.5,100.9 21.7,102 28.2,99.8 32.9,101 32.7,105.4 34.3,112.5 32,119.6 29.8,123.2 31.5,126.2 31.6,129.2 27.1,140.3 28,141.2 32,142 42.1,134.2 43.7,131.3 47.1,130.4 50,127.8 58.7,132.7 60.8,135.7 63.6,133.1 68.3,131.4 70.2,127.6 72.7,125.9 72.8,123.8 76.7,123.6 85.5,125.6 94.7,138 100.8,142.8 102.2,146 100.8,154.3 101,159.1 102.3,162.7 106.6,168.8 113.6,172.3 113.4,175.4 118.1,178.9 117.6,182.2 115.2,186.9 116.3,193.4 114.9,201.4 107.1,207.5 105.8,206.9 105.1,204.7 101.5,203.4 86.2,204.9 78.8,203.6 71.1,205.3 65.5,209.3 62.1,215.2 58.5,218.8 58.5,220.3 54.2,221.2 54.4,226.2 57,231.7 57.6,238.6 62.6,243.5 61.7,246.9 62.2,250.2 66,257.9 59.5,247.9 58.5,249.8 54.7,246.9 53.1,244.1 52.5,245.4 48.7,241.4 44.9,239.2 42.8,238.2 37.4,239.6 26.8,238.9 26.2,237.7 28.1,223.4 21.2,220.7 19.9,221.7 14.1,222.3 10,224.9 9.4,227.1 11.3,231.1 8.9,238.2 9.4,248.6 2.4,262.7 0,273 0,307.1 4.3,305.7 6.4,306.2 9.4,320.2 12.6,323.1 12.7,321.8 14,323.5 15,326.6 20.1,347.4 18.1,346.4 16.9,341.2 15.1,341 15.7,337.7 14.5,336.5 12.7,337.4 12.7,340 17.8,348.2 20.9,348.5 29.2,354.8 34.7,353.8 38.4,354.7 44.2,362.5 50,367.2 47.5,372 30.2,372 29.9,367.1 26.4,367.1 24.1,362.8 21.7,363 16.3,361 14.7,358.3 13,358.6 11.9,363.2 7.1,357 3.8,354.5 4.2,349.9 1,347.6 1.9,344.9 0,344.8 0,260 2.2,256.4 0,249.8 0,84.9 4.2,85.5 7.5,83.5 12,85.7ZM11,300.3 10.7,302.8 8.9,303.6 8.3,302.5 8.7,300.4 11,300.3ZM3.1,361.6 2.1,360.1 3,357.7 3.9,360.6 3.1,361.6ZM11.9,363.2 13,358.6 14.7,358.3 16.3,361 21.7,363 24.1,362.8 26.4,367.1 29.9,367.1 30.2,372 47.5,372 50,367.2 54.6,368.6 56.7,372 16,372 11.9,363.2ZM336.4,372 319.1,372 319.9,369.4 326.7,361.6 332.1,352.2 333.2,353 333.5,355.5 332.3,359.9 334.8,358.8 336.4,356.3ZM6.7,362.7 8,364.8 7.4,365.8 4.7,366.7 3.9,365.3 2.8,363.6 6.7,362.7ZM50.5,44.4 59.2,53.9 60.8,58.5 62.3,58.4 63.7,55.9 66.3,58.4 64.4,66.7 69.3,74.2 79.5,78.1 88.4,73.1 97.7,79.1 93.6,83.2 98.4,84.5 99.9,87.9 102.8,88 104.4,91.6 97.8,99.6 87.1,98.5 87.8,102.4 84.4,105.9 100.3,115.9 108.6,119 107.4,123 108.9,125.2 114.5,128.9 119,137.3 134.6,152.9 135.4,159 137.6,162.1 139.2,162.9 141.3,161.7 142.8,164.9 151.8,171.1 151.7,173 147.4,176 149.6,179.6 155,184.2 156.8,186.9 153.4,192.4 154.2,197.9 152.2,200.8 149.8,200.2 146.3,203.7 140.7,205.7 134.6,200.4 131.8,202.9 129.3,202.5 128.2,204.5 124.6,205.1 127.3,211 126.2,213.6 123.1,213.5 119.9,210.3 116,208.9 112.5,209.8 109.3,205.6 112.3,203.7 115.3,200.2 116.3,193.4 115.2,186.9 117.6,182.2 118.1,178.9 113.4,175.4 113.6,172.3 106.6,168.8 102.3,162.7 101,159.1 100.8,154.3 102.2,146 100.8,142.8 94.7,138 85.5,125.6 76.7,123.6 72.8,123.8 72.7,125.9 70.2,127.6 68.3,131.4 63.6,133.1 60.8,135.7 58.7,132.7 50,127.8 47.1,130.4 43.7,131.3 42.1,134.2 32,142 30.9,142.4 27.1,140.3 31.6,129.2 31.5,126.2 29.8,123.2 32,119.6 34.3,112.5 32.7,105.4 32.9,101 28.2,99.8 21.7,102 17.7,99.1 17.2,96.9 20,89.3 15.7,84.3 11.8,86.8 13.1,80.2 15.9,76.1 21.6,74.8 19.6,73.6 23.1,67 30.4,62.6 31.5,60.7 32.6,61.6 32.2,63.9 33.6,68.1 39.2,67.3 42.4,69 44.2,67.7 42.8,65.7 43,55.5 40.4,52.2 38.9,46.9 43,42.1 45,44.2 48.5,43.2 50.5,44.4ZM209.3,70.1 211.9,70.3 212.3,71.2 211.6,72.6 210,71.9 206.9,71.5 209.3,70.1ZM270.2,35.9 270.4,36.8 267.7,34.8 267.3,34 268.5,33.9 270.2,35.9ZM255.5,60 254,58.1 255.4,56.6 256.9,56.9 255.5,60ZM162.9,61.8 158.8,58.9 150.9,59.8 149.4,57.8 145.4,56.1 143.6,53.5 137.7,52.4 137.5,47.2 135.6,45.2 135.6,42 139.9,36.4 135.4,33.8 130.3,34.9 127.8,32.6 121.9,33.5 116.3,30.6 114.2,27.3 111,25.1 103.1,29.3 101.8,33.8 99.7,35.6 96.6,35.9 93.6,37.9 90.6,35.8 89.3,36 87.5,36.9 85.4,41.2 79.2,36.4 76.7,40.2 73.1,36.7 67.4,43 57.1,37 50.5,44.4 48.5,43.2 45,44.2 42.4,42.3 38.9,46.9 40.4,52.2 43,55.5 42.8,65.7 44.3,67.3 42.8,68.9 39.2,67.3 33.6,68.1 32.2,63.9 32.6,61.6 31.5,60.7 31.3,57.3 30.4,56.9 25.7,58.9 21.2,62.6 12.5,62.4 11.5,58.8 8.5,56.8 8,51.4 0,50 0,33 0.1,32.8 0,32.5 0,0 336.4,0 336.4,19.8 334.7,19.1 333.8,23 329.3,24.9 330.7,26.5 327.6,28.4 326.3,33.1 322,32.4 320.2,34.2 314.4,36 310.3,34.9 307.6,37.6 305.4,37.6 301.8,35.7 295.2,39.7 293.2,39.5 292.4,37.2 291.3,36.9 289.2,39.6 289.4,41.4 285.3,40.1 279.1,41.8 275.5,39.9 271.4,34.8 271.4,29.4 269.5,30 268.1,30.9 268,33.2 265.9,33.8 270.2,40.1 270.9,45 270.1,47.5 269,47.2 264.7,50.2 262.4,50.5 261.3,47.8 259.7,49.6 258.6,53.9 257.7,54.4 255.9,53.1 251.6,56.5 247.2,52.4 247.8,56 246.2,57.2 239.3,55 237.9,57.7 236,57.6 232.7,60.8 227.2,62.3 221.4,61.8 221.1,63.4 216.7,64.3 212.7,67.7 210.7,67.4 209.8,65.2 209.1,68.5 205.6,71.2 204.9,73.1 205.3,74.8 208.9,75.2 209.4,76.2 207.9,78.6 211.7,81.6 210.5,84.9 208.5,86.1 204.2,86.7 200.7,86.1 199.6,84.7 199.7,83.7 201.5,83.9 201.3,83 199.2,81.7 197.9,79.5 198.1,77.8 195.4,73.6 195.7,69.4 197.7,65.2 200.4,64.5 200.6,62.4 198.6,62.3 197.2,60.8 195.9,61.5 193.5,58.2 192.7,58.1 193.1,61.3 185.5,63.5 184.2,63.2 185.2,61.1 184.6,60.2 178.3,59.4 175.2,56.6 174.8,54 172.6,53.9 173.1,59.3 172,59.9 169.6,58.1 168.2,60.8 162.9,61.8ZM219,92.2 220.5,94.3 221.3,98.9 217.7,100.8 214.2,106.2 210.5,117 202.8,121.9 202.2,123.7 198.4,124.1 196.1,126.8 192.6,127.6 183.2,124.6 176.9,121.3 176.4,117 175.7,114.7 176.2,105.9 188,96.8 186,96.6 187.7,94.3 192.5,93.9 195.2,92.3 203.5,92.2 206,90.9 208.5,91.2 209.4,92.5 209.4,90.8 213.2,92.5 213.2,90.6 214.4,89.2 219,92.2ZM154.2,197.9 152.8,203 151.2,204.6 150.5,209.5 155.9,223.3 153.3,231.4 154.5,243.4 151.8,246.8 150.5,245.6 148.2,245.9 142.8,250.4 139.7,251 138.4,252.4 132.9,253 132.7,258.3 125.1,256.8 122.1,259.3 122.2,266.1 128,271.3 128.1,276.1 123.7,274.3 122.2,274.7 120.3,272.2 113.6,273 111.8,275.1 106.6,273.8 106.6,278 102.8,281.3 97.4,281.7 94.7,283.8 91.6,281.2 85.3,280.3 84,278.9 83.5,280.4 80,281.8 78.5,281 77.6,278.6 80.3,276.8 81.2,274.2 79.9,270.8 77.5,269 74.1,273.6 70.2,273.7 69.1,267.8 69.7,262.8 62.2,250.2 61.7,246.9 62.6,243.5 57.6,238.6 57,231.7 54.4,226.2 54.2,221.2 58.5,220.3 58.5,218.8 67.9,206.9 77.8,203.6 86.2,204.9 101.5,203.4 105.1,204.7 106.4,207.5 109.3,205.1 112.5,209.8 116,208.9 119.9,210.3 123.1,213.5 126.2,213.6 127.3,211 124.6,205.1 128.2,204.5 129.3,202.5 131.8,202.9 134.6,200.4 140.7,205.7 143,205.4 149.8,200.2 152.2,200.8 154.2,197.9ZM12,85.7 7.5,83.5 4.2,85.5 0,84.9 0,249.8 2.2,256.4 0,260 0,32.5 0.1,32.8 0,33 0,50.3 8,51.4 8.5,56.8 11.5,58.8 11.8,61.8 13.8,62.7 16.3,62 21.2,62.6 25.7,58.9 31.3,57.3 31.7,60.4 30.4,62.6 24.1,65.8 19.9,72.2 19.6,73.6 21.6,74.8 17.4,75.5 14.4,77.4 12,85.7Z'];
const XY36 = ([la, lo]) => [(lo - 99.5) * 19.2252, (24.6 - la) * 20];
const SEA36 = [['Hoàng Sa', 16.5, 112], ['Trường Sa', 10, 114]];

/* Hồ sơ của mình. ph null là hình mặc định. d36 giữ phần đang sửa dở, lỡ đóng tấm thì mở lại vẫn còn */
STATE.me36 = () => ({ n: 'Hoài An', u: 'hoaian', bio: '', ig: '', fb: '', ph: null });
STATE.d36 = () => null;
STATE.t36 = () => 0;
STATE.s36 = () => 0;
STATE.m36 = () => null;
const fan36 = S => S.home.mine ? ['Minh Anh', 'Quốc Huy'].filter(n => !S.blk.has(n)) : [];
const USED36 = new Set(['minhanh', 'quochuy', 'thuha', 'namphong', 'lanchi']);
const face36 = n => { const w = PAL09.find(p => p[2] === n) || [...POSTS, ...Object.values(SH10)].find(p => p.who[2] === n)?.who || [n.split(' ').slice(-2).map(x => x[0]).join(''), 'c']; return ava(w[0], w[1]); };
const pic36 = d => d.ph ? `<span class="ava" aria-hidden="true"><i ${IMG(d.ph)}></i></span>` : `<span class="ava" aria-hidden="true">${AVATAR}</span>`;

/* Thành phố đã tới: lấy từ chuyến đang đi, đã đi và từ check-in. Nơi tự đặt tên chưa có vị trí thì không lên bản đồ */
const city36 = at => Object.keys(MID06).sort((x, y) => far06(at, MID06[x]) - far06(at, MID06[y]))[0];
const been36 = (S, who) => {
  if (who) return been08(S, who);
  const m = {}, add = (n, ph) => MID06[n] && (m[n] ??= { n, at: MID06[n], ph, trips: [], ci: [] });
  mine50(S).forEach(p => { const at = at50(p.ck.pl); if (at) add(city36(at), p.ph)?.ci.push(p); });
  keys11(S).reverse().forEach(k => { const j = S.jobs[k]; if (j.cur && !j.fresh && today11(j) >= 0) (j.to || [where(j.q)?.[0]]).forEach(n => add(n, cover11(j))?.trips.push(k)); });
  return Object.values(m);
};
/* Hai thành phố sát nhau thì chung một ghim, chạm vào thấy cả hai */
const pins36 = (S, z, who) => been36(S, who).reduce((l, c) => { const p = XY36(c.at), g = l.find(g => Math.hypot(g.p[0] - p[0], g.p[1] - p[1]) * z < 64); if (g) g.l.push(c); else l.push({ p, l: [c] }); return l; }, []);
/* Ghim sát mép thì đẩy nhãn vào trong cho đọc đủ chữ */
const tag36 = (l, x) => { const t = `${l[0].n}${l.length > 1 ? ` và ${l.length - 1} nơi` : ''}`, h = t.length * 3.9 + 17; return x > -21 && x < 381 ? `<b style="margin-left:${Math.max(h, Math.min(360 - h, x)) - x}px">${t}</b>` : ''; };
const map36 = (S, { z, x, y, who }, big) => `<svg aria-hidden="true"><g transform="translate(${x} ${y}) scale(${z})"><path d="${LAND36[1]}"/><path class="vn" d="${LAND36[0]}"/></g></svg>${SEA36.map(([n, ...at]) => { const [u, v] = XY36(at); return `<span class="sea36" style="left:${x + u * z}px;top:${y + v * z}px">${n}<small>Việt Nam</small></span>`; }).join('')}${pins36(S, z, who).map(({ p: [u, v], l }) => `<button type="button" class="pin36" style="left:${x + u * z}px;top:${y + v * z}px" aria-label="${l.map(c => c.n).join(', ')}" ${a('pin36', l.map(c => c.n))}><i ${IMG(l[0].ph)}></i>${l.length > 1 ? `<u>${l.length}</u>` : ''}${big ? tag36(l, x + u * z) : ''}</button>`).join('')}`;

const trip36 = (S, k) => { const j = S.jobs[k], see = SEE14.find(x => x[0] === see14(j)); return `<article class="tr36"><div class="hd"><span class="who">${ava('me')}<span><b>Bạn</b><small>Chuyến đi · ${see[2]}</small></span></span>${ib(see[1], `Ai xem được chuyến ${city11(j)}`, a('see36', k))}</div>${tix11(S, k).replace(/<button type="button" class="iconbtn.*?<\/button>/s, '')}</article>`; };
const bio36 = m => m.bio || m.ig || m.fb ? `${m.bio ? `<p>${esc(m.bio)}</p>` : ''}${m.ig || m.fb ? `<div>${[['ig', 'instagram-logo', 'Instagram'], ['fb', 'facebook-logo', 'Facebook']].filter(([k]) => m[k]).map(([k, ic, t]) => ib(ic, `Mở ${t} của bạn`, a('web36', t))).join('')}</div>` : ''}` : `<button type="button" class="add36" ${a('edit36')}>Thêm vài dòng giới thiệu và liên kết mạng xã hội để mọi người biết thêm về bạn.</button>`;
SCREEN.me = S => {
  const m = S.me36, ci = mine50(S), ks = keys11(S).reverse(), been = been36(S), t = S.t36, body = [[...ci.map(p => card(S, p)), ...ks.map(k => trip36(S, k))], ci.map(p => card(S, p)), ks.map(k => trip36(S, k))][t];
  const none = [['Chưa có gì ở đây', 'Check-in một nơi hoặc lên lịch chuyến đầu tiên.'], ['Bạn chưa check-in nơi nào', 'Chụp một tấm ảnh ở nơi bạn đang đứng để bắt đầu.'], ['Bạn chưa có chuyến đi nào', 'Kể nơi bạn muốn đến, AI sẽ lên lịch.']][t];
  return `<div class="scroll p36" data-k="me"><header><div><h1>${esc(m.n)}</h1><small>@${esc(m.u)}</small></div>${ib('bookmark-simple', 'Đã lưu', a('go', 'saved', 'Đã lưu'))}${ib('wallet', 'Ví', a('wal22'))}${ib('gear', 'Cài đặt', a('go', 'settings', 'Cài đặt'))}</header>
<div class="id36"><button type="button" class="av36" aria-label="Đổi ảnh đại diện" ${a('pic36')}>${pic36(m)}<u>${I('camera')}</u></button><div>${bio36(m)}</div></div>
<div class="fo36"><button type="button" ${a('fans36', 0)}><b>${fan36(S).length}</b> người theo dõi</button><button type="button" ${a('fans36', 1)}><b>${S.fol.size}</b> đang theo dõi</button></div>
<button type="button" class="btn tonal ed36" ${a('edit36')}>${I('pencil-simple')}Sửa hồ sơ</button>
${been.length ? `<h2 class="sec">Đã tới ${been.length} thành phố</h2><div class="mp36">${map36(S, { z: 1, x: -4, y: -14 })}${ib('arrows-out', 'Mở bản đồ lớn', a('big36'))}</div>` : ''}
<div class="tb36" role="tablist">${['Tất cả', `Check-in${ci.length ? ` ${ci.length}` : ''}`, `Chuyến đi${ks.length ? ` ${ks.length}` : ''}`].map((n, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('t36', i)}>${n}</button>`).join('')}</div>
<div class="ls36" role="tabpanel">${body.length ? body.join('') : `<div class="state">${mascot('hi', 'still')}<b>${none[0]}</b><p>${none[1]}</p><button type="button" class="btn primary" ${a(t === 2 ? 'new11' : 'cam50')}>${t === 2 ? `${I('sparkle', 1)}Lên lịch với AI` : `${I('camera')}Check-in`}</button></div>`}</div></div>${NAV(4)}`;
};
SCREEN.me.scroll = (app, e) => SCREEN.explore.scroll(app, e);

/* Sửa hồ sơ: đúng các ô của bản gốc. Tên người dùng là thứ người khác gõ để mời bạn vào chuyến */
const bad36 = u => !/^\w*$/.test(u) ? 'Chỉ dùng chữ cái không dấu, số và dấu gạch dưới' : USED36.has(u.toLowerCase()) ? 'Tên này đã có người dùng' : u.length < 3 ? 'Cần ít nhất 3 ký tự' : '';
const ok36 = d => d.n.trim() && !bad36(d.u);
const tip36 = u => { const b = bad36(u); return [b, b || 'Bạn bè gõ tên này để mời bạn đi cùng']; };
OVER.edit36 = S => {
  const d = S.d36, [bad, tip] = tip36(d.u), one = (k, t, max, pre = '') => `<label><small>${t}</small><span>${pre}<input data-f="${k}" type="text" maxlength="${max}" autocomplete="off" ${k === 'u' ? 'autocapitalize="none" spellcheck="false" aria-describedby="tip36"' : ''} value="${esc(d[k])}"></span></label>`;
  return sheet63('Sửa hồ sơ', '', `<div class="fm36" data-k="fm36"><button type="button" class="av36" aria-label="Đổi ảnh đại diện" ${a('pic36')}>${pic36(d)}<u>${I('camera')}</u></button>
${one('n', 'Tên hiển thị', 50)}${one('u', 'Tên người dùng', 30, '<em>@</em>')}<p id="tip36" role="status" class="${bad ? 'bad' : ''}">${tip}</p>
<label><small>Giới thiệu ngắn</small><textarea data-f="bio" rows="2" maxlength="280" placeholder="Bạn thích đi đâu, ăn gì?">${esc(d.bio)}</textarea></label>
${one('ig', 'Instagram', 60, I('instagram-logo'))}${one('fb', 'Facebook', 60, I('facebook-logo'))}</div><button type="button" class="btn primary block" ${ok36(d) ? '' : 'disabled'} ${a('save36')}>Lưu</button>`, 's13 e36');
};
SCREEN.me.input = (app, e) => {
  const k = e.dataset.f, d = app.S.d36; if (!k) return type09(app, e);
  d[k] = e.value; const q = s => app.el.querySelector('.e36 ' + s);
  if (k === 'u') { const [bad, tip] = tip36(d.u); q('#tip36').textContent = tip; q('#tip36').className = bad ? 'bad' : ''; e.setAttribute('aria-invalid', !!bad); }
  q('.primary').disabled = !ok36(d);
};
OVER.pic36 = S => { const cur = (S.d36 || S.me36).ph; return sheet63('Ảnh đại diện', '', `<div class="roll11 ro36" data-k="roll"><button type="button" aria-label="Hình mặc định" aria-pressed="${!cur}" ${a('setpic36', 0)}>${AVATAR}${cur ? '' : I('check-circle', 1)}</button>${ROLL.map((p, i) => `<button type="button" aria-label="Ảnh ${i + 1}" aria-pressed="${p === cur}" ${IMG(p)} ${a('setpic36', p)}>${p === cur ? I('check-circle', 1) : ''}</button>`).join('')}</div>`); };
/* Ảnh mới hiện ở mọi chỗ có hình của mình */
const paint36 = app => { const { ph } = app.S.me36; app.el.classList.toggle('my36', !!ph); app.el.style.setProperty('--me36', ph ? `url(photos/${ph}.jpg)` : ''); };
/* Dán cả đường link thì chỉ giữ tên */
const nick36 = v => v.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().replace(/^@/, '');

/* Danh sách giữ nguyên dòng vừa bỏ theo dõi, để lỡ tay còn bấm lại được */
OVER.fans36 = (S, i) => sheet63(i ? 'Đang theo dõi' : 'Người theo dõi', '', S.f36.length ? `<div class="to09 fn36" data-k="fn36">${S.f36.map((n, x) => { const on = S.fol.has(n); return `<div><button type="button" ${a('user08', n)}>${face36(n)}<span><b>${n}</b></span></button><button type="button" class="btn ${on ? 'tonal' : 'primary'}" aria-label="${on ? 'Bỏ theo dõi' : 'Theo dõi'} ${n}" ${a('folw36', x, i)}>${on ? 'Đang theo dõi' : i ? 'Theo dõi' : 'Theo dõi lại'}</button></div>`; }).join('')}</div>` : `<p class="nt14">${i ? 'Bạn chưa theo dõi ai. Mở một bài ở Khám phá rồi chọn Theo dõi, bài của họ sẽ có ở tab Bạn bè.' : 'Chưa có ai theo dõi bạn. Check-in công khai sẽ giúp mọi người tìm thấy bạn.'}</p>`, 's13');

/* Bản đồ lớn: kéo để xem, phóng to thu nhỏ */
const Z36 = 2.1, TOP36 = 10;
const fit36 = v => { v.z = Math.min(TOP36, Math.max(Z36, v.z)); v.x = Math.min(0, Math.max(360 - 336 * v.z, v.x)); v.y = Math.min(0, Math.max(780 - 372 * v.z, v.y)); return v; };
const to36 = (l, z, who) => { const p = l.map(c => XY36(c.at)), m = i => p.reduce((s, q) => s + q[i], 0) / p.length; return fit36({ who, z, x: 180 - m(0) * z, y: 400 - m(1) * z }); };
SCREEN.map36 = S => `<div class="bg36"><div class="mv36">${map36(S, S.m36, 1)}</div><div class="top36">${ib('arrow-left', 'Quay lại', a('back'))}<b>${S.m36.who || 'Đã tới'} ${S.m36.who ? '· ' : ''}${been36(S, S.m36.who).length} thành phố</b></div><div class="zm36"><button type="button" aria-label="Phóng to" ${S.m36.z >= TOP36 ? 'disabled' : ''} ${a('zoom36', 1.7)}>${I('plus')}</button><button type="button" aria-label="Thu nhỏ" ${S.m36.z <= Z36 ? 'disabled' : ''} ${a('zoom36', 1 / 1.7)}><i></i></button></div></div>`;
SCREEN.map36.after = app => {
  const g = app.el.querySelector('.mv36'), { S } = app;
  g.onpointerdown = e => {
    const x = e.clientX, y = e.clientY, o = { ...S.m36 }; let on = 0;
    const move = m => { if (!on && Math.hypot(m.clientX - x, m.clientY - y) < 6) return; on = 1; Object.assign(S.m36, fit36({ z: o.z, x: o.x + m.clientX - x, y: o.y + m.clientY - y })); g.style.transform = `translate(${S.m36.x - o.x}px,${S.m36.y - o.y}px)`; };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!on) return; const no = c => c.stopPropagation(); addEventListener('click', no, { capture: true, once: true }); setTimeout(() => { removeEventListener('click', no, true); if (g.isConnected) app.draw(); }); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
};
const open36 = (app, m36) => { app.S.m36 = m36; app.stack.push({ n: 'map36', s: { m36 } }); app.draw(); };
const li36 = (act, img, t, s) => `<button type="button" ${act}><i ${IMG(img)}></i><span><b>${t}</b>${s}</span>${I('caret-right')}</button>`;
OVER.city36 = (S, l) => {
  const { who } = S.m36, c = been36(S, who).filter(c => l.includes(c.n)), ks = [...new Set(c.flatMap(c => c.trips))], ci = c.flatMap(c => c.ci);
  return sheet63(l.join(', '), [ks.length && `${ks.length} chuyến đi`, ci.length && `${ci.length} check-in`].filter(Boolean).join(' · '), `<div class="to09 tr06" data-k="ct36">${ks.map(k => who ? li36(a('see06', k), SH10[k].pics[0], SH10[k].title, SH10[k].when) : li36(a('open36', k), cover11(S.jobs[k]), 'Chuyến ' + city11(S.jobs[k]), when11(S.jobs[k]))).join('')}${ci.map(p => li36(a('see36x', p.id), p.phs?.[0] || p.ph, p.place, p.when)).join('')}</div>`);
};

/* Đã lưu: nơi (kèm ghi chú lúc lưu), bài check-in, lịch trình của mọi người */
const kept36 = S => { const l = [...S.feed.save].map(id => post(id) || mine14(S).find(p => p.id === id)).filter(Boolean).reverse(); return [[...S.keep06].reverse(), l.filter(p => !p.pics), l.filter(p => p.pics), [...new Set([...S.f04.ev, ...S.go25])].reverse()]; };
SCREEN.saved = S => {
  const l = kept36(S), t = S.s36, none = [['Chưa lưu nơi nào', 'Chạm dấu trang ở một địa điểm để giữ lại, kèm lý do bạn muốn tới.'], ['Chưa lưu bài nào', 'Chạm dấu trang dưới một bài ở Khám phá.'], ['Chưa lưu lịch trình nào', 'Lịch trình bạn lưu từ người khác sẽ nằm ở đây. Chuyến bạn tạo nằm ở Chuyến đi của tôi.'], ['Chưa lưu sự kiện nào', 'Sự kiện bạn lưu hoặc tham gia sẽ nằm ở đây.']][t];
  return `<div class="c64 sv36"><header>${ib('arrow-left', 'Quay lại', a('back'))}<h1>Đã lưu</h1></header><div class="tb36" role="tablist">${['Địa điểm', 'Bài viết', 'Lịch trình', 'Sự kiện'].map((n, i) => `<button type="button" role="tab" aria-selected="${i === t}" ${a('s36', i)}>${n}${l[i].length ? ` ${l[i].length}` : ''}</button>`).join('')}</div><div class="scroll" data-k="sv36${t}" role="tabpanel">${!l[t].length ? `<div class="state">${mascot('hi', 'still')}<b>${none[0]}</b><p>${none[1]}</p><button type="button" class="btn primary" ${a('go', 'explore', 'Khám phá')}>Mở Khám phá</button></div>` : t === 3 ? l[3].map(i => `<article class="pl36">${row25(i, S)}${S.f04.ev.has(i) ? ib('bookmark-simple', `Bỏ lưu ${EV04[i][0]}`, a('drop36', i), '', 1) : ''}</article>`).join('') : t ? `<div class="gr36">${l[t].map(p => `<article><button type="button" ${IMG(p.phs?.[0] || p.ph || p.pics[0])} ${a(t === 1 ? 'post09' : 'see10', p.id)}><span><b>${p.place || p.title}</b>${p.who[2]}</span></button>${ib('bookmark-simple', `Bỏ lưu ${p.place || p.title}`, a('drop36', p.id), '', 1)}</article>`).join('')}</div>` : l[0].map(n => { const p = photo06(n)[0]; return `<article class="pl36"><button type="button" ${a('place06', n)}><i ${p ? IMG(p) : ''}>${p ? '' : I(KIND[fact06(n).k][0])}</i><span><b>${n}</b>${ADDR[n] ? full(ADDR[n]) : 'Địa chỉ: chưa xác định'}${S.why06[n]?.trim() ? `<em>${esc(S.why06[n].trim())}</em>` : ''}</span></button>${ib('bookmark-simple', `Bỏ lưu ${n}`, a('drop36', n), '', 1)}</article>`; }).join('')}</div></div>`;
};

Object.assign(ACT, {
  t36(app, i) { app.S.t36 = i; app.draw(); const e = app.el.querySelector('.p36'), y = e.querySelector('.ls36').offsetTop - 96; if (e.scrollTop > y) e.scrollTop = y; },
  edit36(app) { const { S } = app; S.d36 ??= { ...S.me36 }; app.open('edit36'); },
  /* Mở từ tấm sửa hồ sơ thì chọn xong quay lại tấm đó, chưa lưu ngay */
  pic36(app) { const { S } = app; S.in36 = app.over?.n === 'edit36'; if (!S.in36) S.d36 = null; app.open('pic36'); },
  setpic36(app, p) {
    const { S } = app, was = S.me36.ph; if (S.in36) { S.d36.ph = p || null; return app.open('edit36'); }
    app.close(); if ((p || null) === was) return; S.me36.ph = p || null; paint36(app); app.draw(); app.toast('Đã đổi ảnh đại diện', () => { S.me36.ph = was; paint36(app); });
  },
  save36(app) { const { S } = app, d = S.d36; Object.assign(S.me36, { ...d, n: d.n.trim(), bio: d.bio.trim(), ig: nick36(d.ig), fb: nick36(d.fb) }); S.d36 = null; app.close(); paint36(app); app.draw(); app.toast('Đã lưu hồ sơ'); },
  web36(app, t) { app.toast(`Đang mở ${t}`); },
  fans36(app, i) { const { S } = app; S.f36 = i ? [...S.fol] : fan36(S); app.open('fans36', i); },
  folw36(app, x, i) { flip(app.S.fol, app.S.f36[x]); app.draw(); still58(app, 'fans36', i); app.el.querySelectorAll('.fn36 .btn')[x].focus({ preventScroll: true }); },
  see36(app, k) { app.S.job = k; ACT.share14(app); },
  /* Mở từ trang của ai thì là bản đồ của người đó */
  big36(app, who) { if (typeof who !== 'string') who = undefined; open36(app, to36(been36(app.S, who), Z36, who)); },
  pin36(app, l) { const { S } = app; if (app.top().n !== 'map36') { const who = app.top().n === 'user' ? S.us.n : undefined; open36(app, to36(been36(S, who).filter(c => l.includes(c.n)), 4, who)); } app.open('city36', l); },
  zoom36(app, f) { const m = app.S.m36, z = Math.min(TOP36, Math.max(Z36, m.z * f)), r = z / m.z; Object.assign(m, fit36({ z, x: 180 - (180 - m.x) * r, y: 390 - (390 - m.y) * r })); app.draw(); },
  open36(app, k) { app.close(); ACT.seeJob(app, k); },
  see36x(app, id) { app.close(); ACT.post09(app, id); },
  s36(app, i) { app.S.s36 = i; app.draw(); },
  drop36(app, id) { const { S } = app, s = [S.keep06, S.feed.save, S.feed.save, S.f04.ev][S.s36], was = [...s]; s.delete(id); app.draw(); app.toast('Đã bỏ lưu', () => { s.clear(); was.forEach(x => s.add(x)); }); },
});

/* Hai bài check-in mẫu, chỉ dùng cho các khung bên dưới */
const seed36 = app => {
  const { S } = app;
  [['Chùa Cầu', 'hoianst', 'Đứng ở đầu cầu phía đường Trần Phú chụp là đẹp nhất.', [0, 4, 5, 4], 4], ['Biển Mỹ Khê', 'mykhe', 'Ra sớm <b>trước sáu giờ</b> để đón bình minh.', [0, 5, 5, 4], 1]].forEach(([n, p, html, s, d]) => {
    start50(S, { pl: { n }, ph: [{ p, f: 0, k: 0, r: 0 }], html, s, d }); const id = `ci${uid + 1}`;
    MY50[id] = Object.defineProperty(make50(S, S.ck), 'id', { value: id, enumerable: true }); S.ci50.unshift(id);
  });
  S.fol.add('Minh Anh').add('Thu Hà');
};
const me36 = f => app => { seed36(app); Object.assign(app.S.me36, { bio: 'Thích biển, cà phê và những con đường vắng.', ig: 'hoaian', fb: 'hoaian' }); ACT.go(app, 'me'); f?.(app); };
const raw36 = f => app => { ACT.go(app, 'me'); f?.(app); };
const key36 = (app, f, v) => key18(app, `[data-f=${f}]`, v);
const keep36 = i => me36(app => { const { S } = app; ['Phố cổ', 'Mì Quảng Cô Bảy', 'Chùa Linh Ứng'].forEach(n => S.keep06.add(n)); S.why06['Mì Quảng Cô Bảy'] = 'Minh Anh giới thiệu, gọi tô đặc biệt'; ['p2', 'p6', 'p5', 't1', 't2'].forEach(x => S.feed.save.add(x)); S.s36 = i; ACT.go(app, 'saved'); });
MAN.push(['36', 'Trang cá nhân', 'home', [
  ['', 'Trang cá nhân', me36()],
  ['b', 'Bài của mình', me36(app => { app.el.querySelector('.p36').scrollTop = 690; })],
  ['c', 'Chuyến đi', me36(app => { ACT.t36(app, 2); app.el.querySelector('.p36').scrollTop = 690; })],
  ['d', 'Chưa có giới thiệu', raw36()],
  ['e', 'Tài khoản mới', app => { app.S.home.mine = false; raw36()(app); }],
  ['f', 'Sửa hồ sơ', me36(app => ACT.edit36(app))],
  ['g', 'Tên người dùng đã có người dùng', raw36(app => { ACT.edit36(app); key36(app, 'u', 'minhanh'); })],
  ['h', 'Chọn ảnh đại diện', me36(app => ACT.pic36(app))],
  ['i', 'Đang theo dõi', me36(app => ACT.fans36(app, 1))],
  ['k', 'Bản đồ lớn', me36(app => ACT.big36(app))],
  ['l', 'Chạm một thành phố', me36(app => tap(app, '.pin36'))],
  ['m', 'Địa điểm đã lưu', keep36(0)],
  ['n', 'Lịch trình đã lưu', keep36(2)],
]]);
